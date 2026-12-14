#!/usr/bin/env python3
"""Lokalny serwer centrum nauki: pliki statyczne, odczyt Anki, dziennik błędów, Gemini i Notion.

Tylko biblioteka standardowa. Uruchom: python3 server.py
"""
import datetime
import glob
import html
import json
import os
import re
import sqlite3
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
USER_DIR = os.environ.get("A1_USER_DIR") or os.path.join(ROOT, "data", "user")
EVENTS_FILE = os.path.join(USER_DIR, "events.jsonl")
SESSIONS_FILE = os.path.join(USER_DIR, "sessions.json")
NOTION_FILE = os.path.join(USER_DIR, "notion.json")
ENV_FILE = os.path.join(ROOT, ".env")
NOTES_FILE = os.path.join(ROOT, "data", "notes.json")

IDLE_MS = 30 * 60 * 1000
PROBLEM_MIN = 2
ANKI_AGAIN_MIN = 2
MASTERY_STREAK = 3
MASTERY_DAYS = 2

LOCK = threading.RLock()
NOTION_LOCK = threading.Lock()


def load_env():
    if not os.path.exists(ENV_FILE):
        return
    with open(ENV_FILE, encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            value = value.strip().strip('"').strip("'")
            os.environ[key.strip()] = value


def env(name, default=""):
    return os.environ.get(name, default).strip()


def write_env_value(name, value):
    lines = []
    if os.path.exists(ENV_FILE):
        with open(ENV_FILE, encoding="utf-8") as handle:
            lines = handle.read().splitlines()
    replaced = False
    for index, line in enumerate(lines):
        if line.split("=", 1)[0].strip() == name:
            lines[index] = name + "=" + value
            replaced = True
    if not replaced:
        lines.append(name + "=" + value)
    with open(ENV_FILE, "w", encoding="utf-8") as handle:
        handle.write("\n".join(lines) + "\n")
    os.environ[name] = value


def read_json(path, default):
    try:
        with open(path, encoding="utf-8") as handle:
            return json.load(handle)
    except (OSError, ValueError):
        return default


def write_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


def now_ms():
    return int(time.time() * 1000)


def iso(ms):
    return datetime.datetime.fromtimestamp(ms / 1000).astimezone().isoformat(timespec="minutes")


def day_of(ms):
    return datetime.datetime.fromtimestamp(ms / 1000).strftime("%Y-%m-%d")


# ---------------------------------------------------------------- notatki

_notes_cache = {"mtime": None, "data": {}}


def notes():
    try:
        mtime = os.path.getmtime(NOTES_FILE)
    except OSError:
        return {"errorTypes": {}}
    if _notes_cache["mtime"] != mtime:
        _notes_cache["data"] = read_json(NOTES_FILE, {"errorTypes": {}})
        _notes_cache["mtime"] = mtime
    return _notes_cache["data"]


def error_label(error_type):
    entry = notes().get("errorTypes", {}).get(error_type)
    return entry["label"] if entry else error_type


def error_note(error_type):
    entry = notes().get("errorTypes", {}).get(error_type)
    return entry.get("note", "") if entry else ""


MODULE_LABELS = {
    "vocab": "Słownictwo",
    "verbs": "Czasowniki",
    "grammar": "Gramatyka",
    "listening": "Słuchanie",
    "reading": "Czytanie",
    "writing": "Pisanie",
    "speaking": "Mówienie",
}


# ---------------------------------------------------------------- Anki

_anki_cache = {"key": None, "data": None}


def anki_collection_path():
    custom = env("ANKI_COLLECTION")
    if custom:
        return os.path.expanduser(custom)
    bases = [
        os.path.expanduser("~/Library/Application Support/Anki2"),
        os.path.expanduser("~/.local/share/Anki2"),
        os.path.join(os.environ.get("APPDATA", ""), "Anki2"),
    ]
    found = []
    for base in bases:
        found.extend(glob.glob(os.path.join(base, "*", "collection.anki2")))
    if not found:
        return ""
    return max(found, key=os.path.getmtime)


def _unicase(left, right):
    a, b = left.lower(), right.lower()
    return (a > b) - (a < b)


def open_anki(path):
    quoted = urllib.parse.quote(path)
    try:
        con = sqlite3.connect("file:" + quoted + "?mode=ro", uri=True, timeout=1)
        con.create_collation("unicase", _unicase)
        con.execute("select count(*) from notes").fetchone()
        return con, False
    except sqlite3.Error:
        con = sqlite3.connect("file:" + quoted + "?mode=ro&immutable=1", uri=True)
        con.create_collation("unicase", _unicase)
        return con, True


def strip_html(value):
    value = re.sub(r"<br\s*/?>", " ", value or "", flags=re.I)
    value = re.sub(r"<[^>]+>", "", value)
    return re.sub(r"\s+", " ", html.unescape(value).replace("\xa0", " ")).strip()


def sound_file(value):
    match = re.search(r"\[sound:([^\]]+)\]", value or "")
    return match.group(1) if match else None


def anki_decks(con):
    try:
        rows = con.execute("select id, name from decks").fetchall()
        return {row[0]: row[1].replace("\x1f", "::") for row in rows}
    except sqlite3.Error:
        raw = con.execute("select decks from col").fetchone()[0]
        return {int(k): v["name"] for k, v in json.loads(raw).items()}


def anki_fields(con):
    try:
        rows = con.execute("select ntid, ord, name from fields order by ntid, ord").fetchall()
        out = {}
        for ntid, _, name in rows:
            out.setdefault(ntid, []).append(name)
        return out
    except sqlite3.Error:
        raw = con.execute("select models from col").fetchone()[0]
        return {int(k): [f["name"] for f in v["flds"]] for k, v in json.loads(raw).items()}


def load_anki():
    path = anki_collection_path()
    if not path or not os.path.exists(path):
        return {"available": False, "reason": "Nie znalazłem kolekcji Anki. Ustaw ANKI_COLLECTION w .env.", "words": []}
    wal = path + "-wal"
    key = (path, os.path.getmtime(path), os.path.getmtime(wal) if os.path.exists(wal) else 0)
    if _anki_cache["key"] == key:
        return _anki_cache["data"]
    con, stale = open_anki(path)
    try:
        prefix = env("ANKI_DECK_PREFIX", "Włoski")
        decks = anki_decks(con)
        wanted = {did: name for did, name in decks.items() if name == prefix or name.startswith(prefix + "::")}
        fields = anki_fields(con)
        if not wanted:
            return {"available": False, "reason": "Brak talii zaczynającej się od „" + prefix + "”.", "words": []}
        marks = ",".join("?" * len(wanted))
        cards = con.execute(
            "select id, nid, did, ord, lapses, reps, ivl from cards where did in (" + marks + ")",
            list(wanted.keys()),
        ).fetchall()
        card_note = {}
        per_note = {}
        for cid, nid, did, ordinal, lapses, reps, ivl in cards:
            card_note[cid] = (nid, ordinal)
            entry = per_note.setdefault(nid, {"deck": wanted[did], "lapses": 0, "reps": 0, "ivl": 0,
                                               "again": 0, "againPlIt": 0, "last": 0})
            entry["lapses"] += lapses
            entry["reps"] += reps
            entry["ivl"] = max(entry["ivl"], ivl)
        if card_note:
            cids = list(card_note.keys())
            for start in range(0, len(cids), 500):
                chunk = cids[start:start + 500]
                rows = con.execute(
                    "select cid, ease, max(id), count(*) from revlog where cid in (" + ",".join("?" * len(chunk)) +
                    ") group by cid, ease",
                    chunk,
                ).fetchall()
                for cid, ease, last, count in rows:
                    nid, ordinal = card_note[cid]
                    entry = per_note[nid]
                    entry["last"] = max(entry["last"], last)
                    if ease == 1:
                        entry["again"] += count
                        if ordinal == 0:
                            entry["againPlIt"] += count
        notes_rows = con.execute(
            "select id, mid, flds, tags from notes where id in (" + ",".join("?" * len(per_note)) + ")",
            list(per_note.keys()),
        ).fetchall() if per_note else []
        words = []
        for nid, mid, flds, tags in notes_rows:
            values = flds.split("\x1f")
            names = fields.get(mid, [])
            named = {names[i]: values[i] for i in range(min(len(names), len(values)))}
            pl = named.get("Polish", values[0] if values else "")
            it = named.get("Italian", values[1] if len(values) > 1 else "")
            stats = per_note[nid]
            word = {
                "id": str(nid),
                "deck": stats["deck"],
                "pl": strip_html(pl),
                "it": strip_html(it),
                "grammar": strip_html(named.get("Grammar", "")),
                "example": strip_html(named.get("Example", "")),
                "examplePl": strip_html(named.get("ExamplePL", "")),
                "note": strip_html(named.get("Note", "")),
                "audio": sound_file(named.get("Audio", "")),
                "exampleAudio": sound_file(named.get("ExampleAudio", "")),
                "tags": [tag for tag in tags.split() if tag],
                "anki": {
                    "again": stats["again"],
                    "againPlIt": stats["againPlIt"],
                    "lapses": stats["lapses"],
                    "reps": stats["reps"],
                    "ivl": stats["ivl"],
                    "last": stats["last"],
                },
            }
            if word["pl"] and word["it"]:
                words.append(word)
        data = {
            "available": True,
            "stale": stale,
            "path": path,
            "readAt": now_ms(),
            "media": os.path.join(os.path.dirname(path), "collection.media"),
            "words": words,
        }
        _anki_cache["key"] = key
        _anki_cache["data"] = data
        return data
    finally:
        con.close()


def anki_words_safe():
    try:
        return load_anki()
    except Exception as error:  # noqa: BLE001
        return {"available": False, "reason": "Błąd odczytu Anki: " + str(error), "words": []}


# ---------------------------------------------------------------- zdarzenia

_seen_ids = None


def read_events():
    events = []
    if not os.path.exists(EVENTS_FILE):
        return events
    with open(EVENTS_FILE, encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            try:
                events.append(json.loads(line))
            except ValueError:
                continue
    events.sort(key=lambda item: item.get("ts", 0))
    return events


def append_events(items):
    global _seen_ids
    with LOCK:
        if _seen_ids is None:
            _seen_ids = {event.get("id") for event in read_events()}
        os.makedirs(USER_DIR, exist_ok=True)
        added = 0
        with open(EVENTS_FILE, "a", encoding="utf-8") as handle:
            for item in items:
                if not isinstance(item, dict) or not item.get("id") or item["id"] in _seen_ids:
                    continue
                clean = {key: item[key] for key in item if key in EVENT_KEYS}
                for key in ("typed", "expected", "prompt", "label", "topicLabel"):
                    if key in clean:
                        clean[key] = str(clean[key])[:400]
                clean["tags"] = [str(tag)[:120] for tag in clean.get("tags", [])][:12]
                handle.write(json.dumps(clean, ensure_ascii=False) + "\n")
                _seen_ids.add(item["id"])
                added += 1
        return added


EVENT_KEYS = {
    "id", "ts", "sessionId", "module", "mode", "itemId", "ok", "typed", "expected", "prompt",
    "errorType", "topic", "topicLabel", "tags", "detail", "practice",
}


# ---------------------------------------------------------------- problemy

def compute_problems(events=None, anki=None):
    events = read_events() if events is None else events
    anki = anki_words_safe() if anki is None else anki
    problems = {}
    by_tag = {}
    for event in events:
        tags = set(event.get("tags") or [])
        if event.get("topic"):
            tags.add(event["topic"])
        for tag in tags:
            by_tag.setdefault(tag, []).append(event)
        if event.get("ok") or not event.get("errorType") or not event.get("topic"):
            continue
        key = event["errorType"] + "|" + event["topic"]
        problem = problems.get(key)
        if not problem:
            problem = problems[key] = {
                "key": key,
                "errorType": event["errorType"],
                "topic": event["topic"],
                "label": event.get("topicLabel") or event["topic"],
                "modules": [],
                "count": 0,
                "ankiAgain": 0,
                "first": event["ts"],
                "last": event["ts"],
                "items": [],
                "examples": [],
                "sessions": [],
            }
        problem["count"] += 1
        problem["last"] = event["ts"]
        if event.get("topicLabel"):
            problem["label"] = event["topicLabel"]
        if event.get("module") and event["module"] not in problem["modules"]:
            problem["modules"].append(event["module"])
        if event.get("itemId") and event["itemId"] not in problem["items"]:
            problem["items"].append(event["itemId"])
        if event.get("sessionId") and event["sessionId"] not in problem["sessions"]:
            problem["sessions"].append(event["sessionId"])
        problem["examples"].append({
            "prompt": event.get("prompt", ""),
            "typed": event.get("typed", ""),
            "expected": event.get("expected", ""),
            "ts": event["ts"],
        })
        problem["examples"] = problem["examples"][-6:]

    for word in anki.get("words", []):
        again = word["anki"]["again"]
        if again < ANKI_AGAIN_MIN:
            continue
        topic = "word:" + word["id"]
        key = "nie_znam_slowa|" + topic
        problem = problems.get(key)
        if not problem:
            problem = problems[key] = {
                "key": key,
                "errorType": "nie_znam_slowa",
                "topic": topic,
                "label": word["it"] + " (" + word["pl"] + ")",
                "modules": [],
                "count": 0,
                "ankiAgain": 0,
                "first": word["anki"]["last"] or 0,
                "last": word["anki"]["last"] or 0,
                "items": [],
                "examples": [],
                "sessions": [],
            }
        problem["ankiAgain"] = again
        problem["label"] = word["it"] + " (" + word["pl"] + ")"
        if "vocab" not in problem["modules"]:
            problem["modules"].append("vocab")
        if word["id"] not in problem["items"]:
            problem["items"].append(word["id"])

    out = []
    for problem in problems.values():
        if problem["count"] < PROBLEM_MIN and problem["ankiAgain"] < ANKI_AGAIN_MIN:
            continue
        related = by_tag.get(problem["topic"], [])
        last_error = max(
            [e["ts"] for e in related if not e.get("ok")] + [problem["last"] if problem["count"] else 0]
        )
        after = [e for e in related if e["ts"] > last_error]
        practiced_since_first = [e for e in related if e["ts"] > problem["first"] and e.get("ok")]
        streak_days = {day_of(e["ts"]) for e in after}
        if len(after) >= MASTERY_STREAK and all(e.get("ok") for e in after) and len(streak_days) >= MASTERY_DAYS:
            status = "Opanowany"
        elif practiced_since_first or any(e.get("practice") == problem["key"] for e in related):
            status = "Powtarzam"
        else:
            status = "Nowy"
        problem["status"] = status
        problem["streak"] = len(after)
        problem["streakDays"] = len(streak_days)
        problem["typeLabel"] = error_label(problem["errorType"])
        problem["weight"] = problem["count"] + problem["ankiAgain"]
        out.append(problem)
    order = {"Nowy": 0, "Powtarzam": 1, "Opanowany": 2}
    out.sort(key=lambda p: (order[p["status"]], -p["weight"], -p["last"]))
    return out


# ---------------------------------------------------------------- sesje

def load_sessions():
    return read_json(SESSIONS_FILE, [])


def save_sessions(sessions):
    write_json(SESSIONS_FILE, sessions[-400:])


def summarize_session(session_id, started_at=None, ended_at=None):
    events = read_events()
    mine = [e for e in events if e.get("sessionId") == session_id]
    problems = compute_problems(events)
    modules = {}
    groups = {}
    words = []
    for event in mine:
        module = event.get("module", "inne")
        stats = modules.setdefault(module, {"total": 0, "ok": 0})
        stats["total"] += 1
        if event.get("ok"):
            stats["ok"] += 1
            continue
        error_type = event.get("errorType") or "inne"
        group = groups.setdefault(error_type, {
            "errorType": error_type,
            "label": error_label(error_type),
            "note": error_note(error_type),
            "items": [],
        })
        group["items"].append({
            "prompt": event.get("prompt", ""),
            "typed": event.get("typed", ""),
            "expected": event.get("expected", ""),
            "topicLabel": event.get("topicLabel", ""),
            "module": module,
        })
        if module == "vocab" and event.get("expected"):
            label = event.get("expected") + (" (" + event.get("prompt") + ")" if event.get("prompt") else "")
            if label not in words:
                words.append(label)
    total = sum(m["total"] for m in modules.values())
    ok = sum(m["ok"] for m in modules.values())
    first = mine[0]["ts"] if mine else (started_at or now_ms())
    last = mine[-1]["ts"] if mine else (ended_at or now_ms())
    session_keys = {e["errorType"] + "|" + e["topic"] for e in mine if not e.get("ok") and e.get("errorType") and e.get("topic")}
    session_topics = set()
    for e in mine:
        session_topics.update(e.get("tags") or [])
        if e.get("topic"):
            session_topics.add(e["topic"])
    touched = []
    for problem in problems:
        if problem["key"] in session_keys or problem["topic"] in session_topics:
            is_new = problem["count"] > 0 and problem["first"] >= first
            touched.append({
                "key": problem["key"],
                "label": problem["label"],
                "typeLabel": problem["typeLabel"],
                "status": problem["status"],
                "count": problem["count"],
                "new": is_new,
                "erredNow": problem["key"] in session_keys,
            })
    ordered_groups = sorted(groups.values(), key=lambda g: -len(g["items"]))
    return {
        "id": session_id,
        "startedAt": started_at or first,
        "endedAt": ended_at or last,
        "durationMin": max(1, round((last - first) / 60000)) if mine else 0,
        "total": total,
        "ok": ok,
        "accuracy": round(100 * ok / total) if total else 0,
        "modules": [
            {"id": key, "label": MODULE_LABELS.get(key, key), "total": value["total"], "ok": value["ok"]}
            for key, value in modules.items()
        ],
        "groups": ordered_groups,
        "words": words[:40],
        "problems": touched,
    }


def end_session(payload):
    session_id = str(payload.get("sessionId") or "")
    if not session_id:
        raise ValueError("Brak sessionId")
    if payload.get("events"):
        append_events(payload["events"])
    summary = summarize_session(session_id, payload.get("startedAt"), payload.get("endedAt"))
    with LOCK:
        sessions = load_sessions()
        existing = next((s for s in sessions if s["id"] == session_id), None)
        if existing:
            existing["summary"] = summary
            record = existing
        else:
            record = {"id": session_id, "summary": summary, "note": "", "notion": {"state": "idle"}}
            sessions.append(record)
        if summary["total"] == 0:
            record["notion"] = {"state": "skipped", "message": "Pusta sesja, nic nie wysyłam."}
        elif notion_configured():
            record["notion"] = {"state": "sending", "pageId": record.get("notion", {}).get("pageId")}
        else:
            record["notion"] = {"state": "off", "message": "Notion nie jest skonfigurowany (.env)."}
        save_sessions(sessions)
    if record["notion"]["state"] == "sending":
        threading.Thread(target=notion_sync, args=(session_id,), daemon=True).start()
    return record


def session_record(session_id):
    return next((s for s in load_sessions() if s["id"] == session_id), None)


def update_session(session_id, **changes):
    with LOCK:
        sessions = load_sessions()
        for record in sessions:
            if record["id"] == session_id:
                record.update(changes)
                save_sessions(sessions)
                return record
    return None


# ---------------------------------------------------------------- Gemini

class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


def gemini_model(kind):
    if kind == "note":
        return env("GEMINI_MODEL_NOTE", "gemini-3.8-flash")
    return env("GEMINI_MODEL_GRADE", "gemini-3.5-flash-lite")


def gemini(kind, prompt, schema):
    key = env("GEMINI_API_KEY")
    if not key:
        raise ApiError(401, "Brak GEMINI_API_KEY w .env.")
    model = gemini_model(kind)
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2 if kind == "note" else 0,
            "responseMimeType": "application/json",
            "responseSchema": schema,
        },
    }
    request = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            raw = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = ""
        try:
            detail = json.loads(error.read().decode("utf-8")).get("error", {}).get("message", "")
        except ValueError:
            pass
        raise ApiError(error.code, detail.replace(key, "…")[:300])
    except (urllib.error.URLError, TimeoutError) as error:
        raise ApiError(502, "Brak połączenia z Gemini: " + str(error)[:120])
    parts = (((raw.get("candidates") or [{}])[0].get("content") or {}).get("parts")) or []
    texts = [part.get("text", "") for part in parts if part.get("text")]
    text = next((t for t in reversed(texts) if t.strip().startswith(("{", "["))), texts[-1] if texts else "")
    text = re.sub(r"^```(?:json)?|```$", "", text.strip()).strip()
    try:
        return {"model": model, "data": json.loads(text)}
    except ValueError:
        raise ApiError(502, "Gemini odesłał nieczytelną odpowiedź.")


NOTE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "summary": {"type": "STRING"},
        "points": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "topic": {"type": "STRING"},
                    "rule": {"type": "STRING"},
                    "examples": {"type": "ARRAY", "items": {"type": "STRING"}},
                },
                "required": ["topic", "rule", "examples"],
            },
        },
    },
    "required": ["summary", "points"],
}


def session_note(session_id):
    record = session_record(session_id)
    if not record:
        raise ApiError(404, "Nie ma takiej sesji.")
    summary = record["summary"]
    lines = [
        "Jesteś nauczycielem włoskiego. Uczeń przygotowuje się do egzaminu A1. Odpowiadasz po polsku, bez markdownu.",
        "Na podstawie błędów z jednej sesji napisz notatkę do powtórki.",
        "summary: 1–2 zdania, co było głównym problemem.",
        "points: najwyżej 4 tematy. topic to krótka nazwa, rule to reguła w 1–3 prostych zdaniach,",
        "examples to 2–3 krótkie poprawne przykłady po włosku (możesz dodać tłumaczenie w nawiasie).",
        "Nie wymyślaj tematów, których nie ma w błędach.",
        "",
        "Błędy (typ: wpisane → poprawne):",
    ]
    count = 0
    for group in summary.get("groups", []):
        for item in group["items"][:8]:
            lines.append("- " + group["label"] + ": " + item.get("typed", "") + " → " + item.get("expected", "") +
                         ((" [" + item["prompt"] + "]") if item.get("prompt") else ""))
            count += 1
    if not count:
        raise ApiError(400, "W tej sesji nie było błędów.")
    result = gemini("note", "\n".join(lines), NOTE_SCHEMA)
    note = result["data"]
    update_session(session_id, note=note)
    if notion_configured():
        record = session_record(session_id)
        page_id = (record.get("notion") or {}).get("pageId")
        if page_id:
            try:
                with NOTION_LOCK:
                    Notion().append(page_id, note_blocks(note))
            except ApiError as error:
                note["notionError"] = error.message
    return note


# ---------------------------------------------------------------- Notion

def notion_configured():
    return bool(env("NOTION_TOKEN") and env("NOTION_PAGE_ID"))


def notion_page_id():
    raw = env("NOTION_PAGE_ID")
    match = re.findall(r"[0-9a-fA-F]{32}", raw.replace("-", ""))
    return match[-1] if match else raw


def rt(text, bold=False, code=False):
    text = str(text or "")
    out = []
    for start in range(0, max(len(text), 1), 1900):
        chunk = text[start:start + 1900]
        item = {"type": "text", "text": {"content": chunk}}
        if bold or code:
            item["annotations"] = {"bold": bold, "code": code}
        out.append(item)
    return out


def block(kind, text="", **extra):
    content = {"rich_text": rt(text) if isinstance(text, str) else text}
    content.update(extra)
    return {"object": "block", "type": kind, kind: content}


def note_blocks(note):
    blocks = [block("heading_2", "Notatka do powtórki"), block("paragraph", note.get("summary", ""))]
    for point in note.get("points", []):
        blocks.append(block("heading_3", point.get("topic", "")))
        blocks.append(block("paragraph", point.get("rule", "")))
        for example in point.get("examples", []):
            blocks.append(block("bulleted_list_item", example))
    return blocks


class Notion:
    def __init__(self):
        self.token = env("NOTION_TOKEN")
        self.version = env("NOTION_VERSION", "2026-03-11")

    def req(self, method, path, body=None):
        for attempt in range(4):
            request = urllib.request.Request(
                env("NOTION_API", "https://api.notion.com/v1/") + path,
                data=json.dumps(body).encode("utf-8") if body is not None else None,
                headers={
                    "Authorization": "Bearer " + self.token,
                    "Notion-Version": self.version,
                    "Content-Type": "application/json",
                },
                method=method,
            )
            try:
                with urllib.request.urlopen(request, timeout=30) as response:
                    time.sleep(0.34)
                    text = response.read().decode("utf-8")
                    return json.loads(text) if text else {}
            except urllib.error.HTTPError as error:
                if error.code == 429 and attempt < 3:
                    time.sleep(float(error.headers.get("Retry-After", "1")) + 0.2)
                    continue
                detail = ""
                try:
                    detail = json.loads(error.read().decode("utf-8")).get("message", "")
                except ValueError:
                    pass
                raise ApiError(error.code, "Notion: " + (detail or str(error.code)))
            except (urllib.error.URLError, TimeoutError) as error:
                if attempt < 2:
                    time.sleep(1)
                    continue
                raise ApiError(502, "Brak połączenia z Notion: " + str(error)[:120])
        raise ApiError(429, "Notion: za dużo zapytań.")

    def append(self, page_id, blocks):
        for start in range(0, len(blocks), 90):
            self.req("PATCH", "blocks/" + page_id + "/children", {"children": blocks[start:start + 90]})

    def replace_children(self, page_id, blocks):
        cursor = None
        while True:
            path = "blocks/" + page_id + "/children?page_size=100" + ("&start_cursor=" + cursor if cursor else "")
            listing = self.req("GET", path)
            for child in listing.get("results", []):
                self.req("DELETE", "blocks/" + child["id"])
            if not listing.get("has_more"):
                break
            cursor = listing.get("next_cursor")
        self.append(page_id, blocks)

    def ensure_schema(self, state):
        if state.get("problemsDs") and state.get("sessionsDs") and state.get("checked"):
            return state
        if state.get("problemsDs") and state.get("sessionsDs"):
            try:
                self.req("GET", "data_sources/" + state["problemsDs"])
                self.req("GET", "data_sources/" + state["sessionsDs"])
                state["checked"] = True
                return state
            except ApiError as error:
                if error.status not in (400, 404):
                    raise
                state = {}
        parent = {"type": "page_id", "page_id": notion_page_id()}
        type_options = [{"name": entry["label"]} for entry in notes().get("errorTypes", {}).values()]
        problems_db = self.req("POST", "databases", {
            "parent": parent,
            "title": rt("Problemy"),
            "initial_data_source": {"properties": {
                "Nazwa": {"title": {}},
                "Typ błędu": {"select": {"options": type_options[:100]}},
                "Moduł": {"multi_select": {"options": [{"name": label} for label in MODULE_LABELS.values()]}},
                "Wystąpienia": {"number": {"format": "number"}},
                "Anki Again": {"number": {"format": "number"}},
                "Ostatnio": {"date": {}},
                "Status": {"select": {"options": [
                    {"name": "Nowy", "color": "red"},
                    {"name": "Powtarzam", "color": "yellow"},
                    {"name": "Opanowany", "color": "green"},
                ]}},
                "Klucz": {"rich_text": {}},
            }},
        })
        problems_ds = problems_db["data_sources"][0]["id"]
        sessions_db = self.req("POST", "databases", {
            "parent": parent,
            "title": rt("Dziennik sesji"),
            "initial_data_source": {"properties": {
                "Sesja": {"title": {}},
                "Data": {"date": {}},
                "Moduły": {"multi_select": {"options": [{"name": label} for label in MODULE_LABELS.values()]}},
                "Czas trwania (min)": {"number": {"format": "number"}},
                "Odpowiedzi": {"number": {"format": "number"}},
                "Skuteczność %": {"number": {"format": "number"}},
                "Problemy": {"relation": {
                    "data_source_id": problems_ds,
                    "type": "dual_property",
                    "dual_property": {},
                }},
            }},
        })
        sessions_ds = sessions_db["data_sources"][0]["id"]
        try:
            source = self.req("GET", "data_sources/" + problems_ds)
            for name, prop in source.get("properties", {}).items():
                relation = prop.get("relation") or {}
                if prop.get("type") == "relation" and relation.get("data_source_id") == sessions_ds and name != "Sesje":
                    self.req("PATCH", "data_sources/" + problems_ds, {"properties": {name: {"name": "Sesje"}}})
        except ApiError:
            pass
        state = {
            "problemsDb": problems_db["id"],
            "problemsDs": problems_ds,
            "sessionsDb": sessions_db["id"],
            "sessionsDs": sessions_ds,
            "problemPages": {},
            "problemSig": {},
            "checked": True,
        }
        return state

    def problem_props(self, problem):
        modules = [MODULE_LABELS.get(m, m) for m in problem["modules"]] or ["Słownictwo"]
        props = {
            "Nazwa": {"title": rt(problem["typeLabel"] + ": " + problem["label"])},
            "Typ błędu": {"select": {"name": problem["typeLabel"][:100]}},
            "Moduł": {"multi_select": [{"name": m} for m in modules]},
            "Wystąpienia": {"number": problem["count"]},
            "Anki Again": {"number": problem["ankiAgain"]},
            "Status": {"select": {"name": problem["status"]}},
            "Klucz": {"rich_text": rt(problem["key"])},
        }
        if problem["last"]:
            props["Ostatnio"] = {"date": {"start": iso(problem["last"])}}
        return props

    def problem_blocks(self, problem):
        blocks = [block("heading_3", "Notatka")]
        note = error_note(problem["errorType"])
        if note:
            blocks.append(block("paragraph", note))
        if problem["ankiAgain"]:
            blocks.append(block("paragraph", "W Anki kliknięte „Again”: " + str(problem["ankiAgain"]) + " razy."))
        if problem["examples"]:
            blocks.append(block("heading_3", "Ostatnie błędy"))
            for example in reversed(problem["examples"]):
                line = (example.get("prompt") + " — " if example.get("prompt") else "") + \
                    "wpisałem: " + (example.get("typed") or "—") + " → poprawnie: " + example.get("expected", "")
                blocks.append(block("bulleted_list_item", line))
        blocks.append(block("paragraph", "Status: " + problem["status"] + ". Opanowany = 3 poprawne z rzędu w co najmniej 2 różne dni."))
        return blocks

    def sync_problems(self, state, problems):
        pages = state.setdefault("problemPages", {})
        sigs = state.setdefault("problemSig", {})
        for problem in problems:
            sig = "|".join(str(x) for x in (problem["count"], problem["ankiAgain"], problem["status"], problem["last"]))
            page_id = pages.get(problem["key"])
            if page_id and sigs.get(problem["key"]) == sig:
                continue
            if page_id:
                try:
                    self.req("PATCH", "pages/" + page_id, {"properties": self.problem_props(problem)})
                    self.replace_children(page_id, self.problem_blocks(problem))
                except ApiError as error:
                    if error.status != 404:
                        raise
                    page_id = None
            if not page_id:
                page = self.req("POST", "pages", {
                    "parent": {"type": "data_source_id", "data_source_id": state["problemsDs"]},
                    "properties": self.problem_props(problem),
                    "children": self.problem_blocks(problem),
                })
                page_id = page["id"]
                pages[problem["key"]] = page_id
            sigs[problem["key"]] = sig
            write_json(NOTION_FILE, state)
        return pages

    def session_blocks(self, summary, note):
        blocks = [block("heading_2", "Wynik")]
        for module in summary["modules"]:
            pct = round(100 * module["ok"] / module["total"]) if module["total"] else 0
            blocks.append(block("bulleted_list_item", module["label"] + ": " + str(module["ok"]) + "/" +
                                str(module["total"]) + " (" + str(pct) + "%)"))
        if summary["groups"]:
            blocks.append(block("heading_2", "Błędy według typu"))
            for group in summary["groups"]:
                blocks.append(block("heading_3", group["label"] + " (" + str(len(group["items"])) + ")"))
                if group.get("note"):
                    blocks.append(block("callout", group["note"], icon={"type": "emoji", "emoji": "💡"}))
                for item in group["items"][:12]:
                    line = (item.get("prompt") + " — " if item.get("prompt") else "") + \
                        "wpisałem: " + (item.get("typed") or "—") + " → poprawnie: " + item.get("expected", "")
                    blocks.append(block("bulleted_list_item", line))
        if summary["words"]:
            blocks.append(block("heading_2", "Słówka do douczenia"))
            for word in summary["words"]:
                blocks.append(block("to_do", word, checked=False))
        if summary["problems"]:
            blocks.append(block("heading_2", "Problemy z tej sesji"))
            for problem in summary["problems"]:
                flag = "nowy" if problem["new"] else problem["status"].lower()
                blocks.append(block("bulleted_list_item", problem["typeLabel"] + ": " + problem["label"] + " — " + flag +
                                    ", wystąpienia: " + str(problem["count"])))
        if note:
            blocks.extend(note_blocks(note))
        return blocks


def notion_sync(session_id):
    with NOTION_LOCK:
        try:
            client = Notion()
            state = client.ensure_schema(read_json(NOTION_FILE, {}))
            write_json(NOTION_FILE, state)
            problems = compute_problems()
            pages = client.sync_problems(state, problems)
            pending = [s for s in load_sessions() if (s.get("notion") or {}).get("state") in ("sending", "error")
                       and s["summary"]["total"] > 0]
            pending.sort(key=lambda s: s["id"] != session_id)
            for record in pending[:5]:
                summary = record["summary"]
                if (record.get("notion") or {}).get("pageId"):
                    update_session(record["id"], notion={"state": "sent", "pageId": record["notion"]["pageId"]})
                    continue
                date = datetime.datetime.fromtimestamp(summary["startedAt"] / 1000)
                title = date.strftime("%Y-%m-%d %H:%M") + " · " + ", ".join(m["label"] for m in summary["modules"])
                relations = [{"id": pages[p["key"]]} for p in summary["problems"] if p["key"] in pages][:90]
                page = client.req("POST", "pages", {
                    "parent": {"type": "data_source_id", "data_source_id": state["sessionsDs"]},
                    "properties": {
                        "Sesja": {"title": rt(title)},
                        "Data": {"date": {"start": iso(summary["startedAt"])}},
                        "Moduły": {"multi_select": [{"name": m["label"]} for m in summary["modules"]]},
                        "Czas trwania (min)": {"number": summary["durationMin"]},
                        "Odpowiedzi": {"number": summary["total"]},
                        "Skuteczność %": {"number": summary["accuracy"]},
                        "Problemy": {"relation": relations},
                    },
                })
                blocks = client.session_blocks(summary, record.get("note") or None)
                client.append(page["id"], blocks)
                update_session(record["id"], notion={"state": "sent", "pageId": page["id"], "url": page.get("url", "")})
        except ApiError as error:
            update_session(session_id, notion={"state": "error", "message": error.message})
        except Exception as error:  # noqa: BLE001
            update_session(session_id, notion={"state": "error", "message": "Błąd: " + str(error)[:200]})


# ---------------------------------------------------------------- HTTP

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, fmt, *args):
        if "/api/" in (self.path or "") and not self.path.startswith("/api/events"):
            super().log_message(fmt, *args)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_body(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length > 5_000_000:
            raise ValueError("Za duże zapytanie")
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw.decode("utf-8") or "{}")

    def blocked(self, path):
        parts = path.strip("/").split("/")
        return parts[0] in (".env", ".git") or path.startswith("/data/user") or path.endswith(".py")

    def do_GET(self):
        url = urllib.parse.urlparse(self.path)
        path = url.path
        query = urllib.parse.parse_qs(url.query)
        try:
            if path == "/api/status":
                anki = anki_words_safe()
                return self.send_json({
                    "anki": {"available": anki["available"], "stale": anki.get("stale", False),
                             "reason": anki.get("reason", ""), "count": len(anki["words"])},
                    "gemini": {"configured": bool(env("GEMINI_API_KEY")),
                               "grade": gemini_model("grade"), "note": gemini_model("note")},
                    "notion": {"configured": notion_configured()},
                })
            if path == "/api/anki":
                if query.get("refresh"):
                    _anki_cache["key"] = None
                anki = anki_words_safe()
                return self.send_json({key: anki[key] for key in anki if key not in ("media", "path")})
            if path.startswith("/anki-media/"):
                return self.send_media(urllib.parse.unquote(path[len("/anki-media/"):]))
            if path == "/api/problems":
                return self.send_json({"problems": compute_problems()})
            if path == "/api/events":
                limit = int((query.get("limit") or ["2000"])[0])
                return self.send_json({"events": read_events()[-limit:]})
            if path == "/api/session":
                record = session_record((query.get("id") or [""])[0])
                return self.send_json(record or {}, 200 if record else 404)
            if path == "/api/sessions":
                return self.send_json({"sessions": [
                    {"id": s["id"], "summary": {k: s["summary"][k] for k in ("startedAt", "total", "accuracy", "modules")},
                     "notion": s.get("notion")}
                    for s in load_sessions()[-30:]
                ]})
            if self.blocked(path):
                return self.send_error(404)
            return super().do_GET()
        except Exception as error:  # noqa: BLE001
            return self.send_json({"error": str(error)}, 500)

    def send_media(self, name):
        name = os.path.basename(name)
        anki = anki_words_safe()
        media = anki.get("media") or ""
        target = os.path.join(media, name)
        if not media or not name or not os.path.isfile(target):
            return self.send_error(404)
        with open(target, "rb") as handle:
            data = handle.read()
        self.send_response(200)
        self.send_header("Content-Type", "audio/mpeg" if name.endswith(".mp3") else "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        path = urllib.parse.urlparse(self.path).path
        try:
            body = self.read_body()
            if path == "/api/events":
                added = append_events(body.get("events") or [])
                return self.send_json({"added": added})
            if path == "/api/session/end":
                return self.send_json(end_session(body))
            if path == "/api/session/note":
                return self.send_json({"note": session_note(str(body.get("sessionId") or ""))})
            if path == "/api/notion/retry":
                if not notion_configured():
                    return self.send_json({"error": "Notion nie jest skonfigurowany."}, 400)
                session_id = str(body.get("sessionId") or "")
                update_session(session_id, notion={"state": "sending"})
                threading.Thread(target=notion_sync, args=(session_id,), daemon=True).start()
                return self.send_json({"ok": True})
            if path == "/api/gemini":
                result = gemini(body.get("kind", "grade"), str(body.get("prompt") or ""), body.get("schema") or {})
                return self.send_json(result)
            if path == "/api/config/gemini-key":
                key = str(body.get("key") or "").strip()
                if not re.fullmatch(r"[A-Za-z0-9_\-]{20,80}", key):
                    return self.send_json({"error": "To nie wygląda na klucz Gemini."}, 400)
                write_env_value("GEMINI_API_KEY", key)
                return self.send_json({"ok": True})
            return self.send_json({"error": "Nieznany adres"}, 404)
        except ApiError as error:
            return self.send_json({"error": error.message, "status": error.status}, error.status if error.status >= 400 else 500)
        except ValueError as error:
            return self.send_json({"error": str(error)}, 400)
        except Exception as error:  # noqa: BLE001
            return self.send_json({"error": "Błąd serwera: " + str(error)[:200]}, 500)


def main():
    load_env()
    host = env("HOST", "127.0.0.1")
    port = int(env("PORT", "8765"))
    os.makedirs(USER_DIR, exist_ok=True)
    print("Centrum nauki: http://" + host + ":" + str(port))
    anki = anki_words_safe()
    if anki["available"]:
        print("Anki: " + str(len(anki["words"])) + " słów" + (" (kopia sprzed otwarcia Anki)" if anki.get("stale") else ""))
    else:
        print("Anki: " + anki.get("reason", "niedostępne"))
    print("Gemini: " + ("klucz jest" if env("GEMINI_API_KEY") else "brak klucza w .env"))
    print("Notion: " + ("skonfigurowany" if notion_configured() else "brak NOTION_TOKEN / NOTION_PAGE_ID w .env"))
    ThreadingHTTPServer((host, port), Handler).serve_forever()


if __name__ == "__main__":
    main()
