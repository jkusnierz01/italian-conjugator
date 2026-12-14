/* Wspólne narzędzia modułów: tekst, serwer, sesja, audio, Gemini. */
(function () {
  const IDLE_MS = 30 * 60 * 1000;
  const SESSION_KEY = "a1-session";
  const OUTBOX_KEY = "a1-outbox";
  const LAST_KEY = "a1-last-session";
  const ACCENTS = ["è", "à", "ò", "ù", "ì", "é"];

  const A1 = {
    modules: {},
    notes: { errorTypes: {} },
    status: null,
    practice: null,
    go: function () {},
  };
  const listeners = [];

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalize(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[’ʼ`]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/[.?!]+$/g, "");
  }

  function foldAccents(value) {
    return String(value)
      .replace(/[èé]/g, "e")
      .replace(/[àá]/g, "a")
      .replace(/[òó]/g, "o")
      .replace(/[ùú]/g, "u")
      .replace(/[ìí]/g, "i");
  }

  function withTypedAccent(value) {
    return String(value)
      .replace(/e'(?=\s|$|[.,;:!?])/g, "è")
      .replace(/a'(?=\s|$|[.,;:!?])/g, "à")
      .replace(/o'(?=\s|$|[.,;:!?])/g, "ò")
      .replace(/u'(?=\s|$|[.,;:!?])/g, "ù")
      .replace(/i'(?=\s|$|[.,;:!?])/g, "ì");
  }

  function prepared(value) {
    return withTypedAccent(normalize(value));
  }

  function loose(value) {
    return prepared(value)
      .replace(/[.,;:!?…"\u2013\u2014\u00ab\u00bb\u201c\u201d\u201e\u2018\u2026()-]/g, " ")
      .replace(/\s+/g, " ")
      .replace(/' /g, "'")
      .trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = [];
    for (let j = 0; j <= b.length; j += 1) prev[j] = j;
    for (let i = 1; i <= a.length; i += 1) {
      const cur = [i];
      for (let j = 1; j <= b.length; j += 1) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function plural(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (n === 1) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function accentBar() {
    return (
      "<div class=\"accents\">" +
      ACCENTS.map(function (character) {
        return "<button type=\"button\" data-accent=\"" + character + "\">" + character + "</button>";
      }).join("") +
      "</div>"
    );
  }

  function daysFromNow(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(5, 0, 0, 0);
    return date.getTime();
  }

  /* Leitner jak w czasownikach: pudełka 1–5, odstępy w dniach. */
  const INTERVAL_DAYS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 21 };

  function scheduleItem(store, id, ok) {
    const prev = store[id] || { box: 0, lapses: 0, correct: 0 };
    if (ok) {
      const box = Math.min(5, Math.max(1, prev.box) + 1);
      store[id] = { box: box, due: daysFromNow(INTERVAL_DAYS[box]), lapses: prev.lapses, correct: prev.correct + 1 };
    } else {
      store[id] = { box: 1, due: Date.now(), lapses: prev.lapses + 1, correct: prev.correct };
    }
    return store[id];
  }

  function localStore(key) {
    let data;
    try {
      data = JSON.parse(localStorage.getItem(key) || "{}") || {};
    } catch (error) {
      data = {};
    }
    return {
      data: data,
      save: function () {
        localStorage.setItem(key, JSON.stringify(data));
      },
    };
  }

  /* ---------------------------------------------------------- serwer */

  function api(path, body) {
    const options = body === undefined
      ? {}
      : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
    return fetch(path, options).then(
      function (response) {
        return response.text().then(function (text) {
          let data = {};
          try {
            data = text ? JSON.parse(text) : {};
          } catch (error) {
            data = { error: "Nieczytelna odpowiedź serwera." };
          }
          if (!response.ok) {
            const error = new Error(data.error || "Błąd serwera (" + response.status + ").");
            error.status = data.status || response.status;
            throw error;
          }
          return data;
        });
      },
      function () {
        const error = new Error("Serwer nie odpowiada. Uruchom ./serve.sh i odśwież stronę.");
        error.status = 0;
        throw error;
      }
    );
  }

  function loadStatus() {
    return api("/api/status").then(
      function (status) {
        A1.status = status;
        return status;
      },
      function () {
        A1.status = null;
        return null;
      }
    );
  }

  function loadNotes() {
    return fetch("data/notes.json")
      .then(function (response) { return response.json(); })
      .then(function (data) {
        A1.notes = data;
        return data;
      })
      .catch(function () { return A1.notes; });
  }

  function errorLabel(type) {
    const entry = A1.notes.errorTypes[type];
    return entry ? entry.label : type;
  }

  function errorNote(type) {
    const entry = A1.notes.errorTypes[type];
    return entry ? entry.note : "";
  }

  /* ---------------------------------------------------------- sesja */

  function readJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function current() {
    return readJson(SESSION_KEY, null);
  }

  function saveCurrent(session) {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
    listeners.forEach(function (fn) { fn(session); });
  }

  function outbox() {
    return readJson(OUTBOX_KEY, []);
  }

  let flushing = null;

  function flush() {
    if (flushing) return flushing;
    const pending = outbox();
    if (!pending.length) return Promise.resolve();
    flushing = api("/api/events", { events: pending })
      .then(function () {
        const sent = {};
        pending.forEach(function (event) { sent[event.id] = true; });
        const left = outbox().filter(function (event) { return !sent[event.id]; });
        localStorage.setItem(OUTBOX_KEY, JSON.stringify(left));
      })
      .catch(function () {})
      .then(function () { flushing = null; });
    return flushing;
  }

  function startSession() {
    const session = {
      id: new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "") + "-" + Math.random().toString(36).slice(2, 6),
      startedAt: Date.now(),
      lastAt: Date.now(),
      total: 0,
      ok: 0,
      modules: {},
      errors: [],
    };
    saveCurrent(session);
    return session;
  }

  /* Każda odpowiedź z dowolnego modułu. Sesja zaczyna się przy pierwszej. */
  function log(event) {
    let session = current();
    if (session && Date.now() - session.lastAt > IDLE_MS) {
      endSession("idle");
      session = null;
    }
    if (!session) session = startSession();
    const full = Object.assign(
      { id: uid(), ts: Date.now(), sessionId: session.id, tags: [] },
      event,
      { ok: Boolean(event.ok) }
    );
    if (full.ok) {
      delete full.errorType;
    } else if (!full.errorType) {
      full.errorType = "inne";
    }
    const box = outbox();
    box.push(full);
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(box));
    session.lastAt = full.ts;
    session.total += 1;
    if (full.ok) session.ok += 1;
    const stats = session.modules[full.module] || { total: 0, ok: 0 };
    stats.total += 1;
    if (full.ok) stats.ok += 1;
    session.modules[full.module] = stats;
    if (!full.ok) {
      session.errors.push({ type: full.errorType, typed: full.typed || "", expected: full.expected || "" });
      session.errors = session.errors.slice(-60);
    }
    saveCurrent(session);
    flush();
    return full;
  }

  let ending = null;

  function endSession(reason) {
    const session = current();
    if (!session) return Promise.resolve(null);
    saveCurrent(null);
    const payload = {
      sessionId: session.id,
      startedAt: session.startedAt,
      endedAt: session.lastAt,
      reason: reason || "manual",
      events: outbox().filter(function (event) { return event.sessionId === session.id; }),
    };
    localStorage.setItem(LAST_KEY, JSON.stringify({ id: session.id, endedAt: session.lastAt, pending: true, payload: payload }));
    ending = api("/api/session/end", payload)
      .then(function (record) {
        const left = outbox().filter(function (event) { return event.sessionId !== session.id; });
        localStorage.setItem(OUTBOX_KEY, JSON.stringify(left));
        localStorage.setItem(LAST_KEY, JSON.stringify({ id: session.id, endedAt: session.lastAt, pending: false }));
        return record;
      })
      .finally(function () { ending = null; });
    return ending;
  }

  function retryPendingEnd() {
    const last = readJson(LAST_KEY, null);
    if (!last || !last.pending || !last.payload) return;
    api("/api/session/end", last.payload).then(function () {
      const left = outbox().filter(function (event) { return event.sessionId !== last.id; });
      localStorage.setItem(OUTBOX_KEY, JSON.stringify(left));
      localStorage.setItem(LAST_KEY, JSON.stringify({ id: last.id, endedAt: last.endedAt, pending: false }));
    }, function () {});
  }

  function checkIdle() {
    const session = current();
    if (session && Date.now() - session.lastAt > IDLE_MS) {
      endSession("idle").catch(function () {});
    }
  }

  function lastSessionId() {
    const last = readJson(LAST_KEY, null);
    return last ? last.id : "";
  }

  function onSessionChange(fn) {
    listeners.push(fn);
  }

  function renderSessionBar() {
    const bar = document.querySelector("#session-bar");
    if (!bar) return;
    const session = current();
    if (!session) {
      bar.innerHTML = "<span class=\"session-idle\">Sesja zacznie się przy pierwszej odpowiedzi.</span>";
      return;
    }
    const pct = session.total ? Math.round((100 * session.ok) / session.total) : 0;
    const modules = Object.keys(session.modules).map(function (id) {
      return (A1.modules[id] && A1.modules[id].title) || moduleLabel(id);
    });
    bar.innerHTML =
      "<span><strong>Sesja</strong> · " + session.total + " " + plural(session.total, "odpowiedź", "odpowiedzi", "odpowiedzi") +
      " · " + pct + "% · " + esc(modules.join(", ")) + "</span>" +
      "<button type=\"button\" class=\"secondary small\" data-end-session>Zakończ sesję</button>";
  }

  function moduleLabel(id) {
    return {
      vocab: "Słownictwo",
      verbs: "Czasowniki",
      grammar: "Gramatyka",
      listening: "Słuchanie",
      reading: "Czytanie",
      writing: "Pisanie",
      speaking: "Mówienie",
    }[id] || id;
  }

  /* ---------------------------------------------------------- Anki i audio */

  let ankiPromise = null;

  function anki(refresh) {
    if (!ankiPromise || refresh) {
      ankiPromise = api("/api/anki" + (refresh ? "?refresh=1" : "")).catch(function (error) {
        ankiPromise = null;
        return { available: false, reason: error.message, words: [] };
      });
    }
    return ankiPromise;
  }

  let player = null;

  function audio(name, rate) {
    if (!name) return Promise.resolve(false);
    if (player) player.pause();
    player = new Audio("/anki-media/" + encodeURIComponent(name));
    player.playbackRate = rate || 1;
    player.preservesPitch = true;
    return player.play().then(function () { return true; }, function () { return false; });
  }

  const ROBOTIC = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/;

  function italianVoices() {
    if (!window.speechSynthesis) return [];
    const all = window.speechSynthesis.getVoices().filter(function (voice) {
      return /^it(-|_|$)/i.test(voice.lang);
    });
    const natural = all.filter(function (voice) { return !ROBOTIC.test(voice.name); });
    return natural.length ? natural : all;
  }

  function speak(text, options) {
    options = options || {};
    if (!window.speechSynthesis) return Promise.resolve(false);
    return new Promise(function (resolve) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "it-IT";
      const voices = italianVoices();
      if (voices.length) utterance.voice = voices[(options.voice || 0) % voices.length];
      utterance.rate = options.rate || 0.92;
      utterance.pitch = options.pitch || 1;
      utterance.onend = function () { resolve(true); };
      utterance.onerror = function () { resolve(false); };
      window.speechSynthesis.speak(utterance);
    });
  }

  function stopSpeaking() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (player) player.pause();
  }

  if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = function () {};

  /* ---------------------------------------------------------- Gemini */

  function gemini(kind, prompt, schema) {
    return api("/api/gemini", { kind: kind, prompt: prompt, schema: schema }).then(
      function (result) { return result.data; },
      function (error) {
        let message = error.message;
        if (error.status === 429) {
          message = "Dzienny limit Gemini się skończył. Zdania zgodne ze wzorcem są zaliczone, reszta czeka bez kary.";
        } else if (error.status === 401 || error.status === 403) {
          message = "Gemini odrzucił klucz albo go brak. Sprawdź GEMINI_API_KEY w pliku .env.";
        } else if (error.status === 404) {
          message = "Model Gemini niedostępny. Zmień GEMINI_MODEL_GRADE w .env.";
        }
        const wrapped = new Error(message);
        wrapped.status = error.status;
        throw wrapped;
      }
    );
  }

  /* Wspólna lista typów błędów dla odpowiedzi Gemini. */
  const ERROR_TYPES = [
    "akcent", "osoba", "bezokolicznik", "inny_czasownik", "koncowka", "czas", "ausiliare", "imieslow",
    "rodzajnik", "rodzaj_zgoda", "liczba_mnoga", "przyimek", "pisownia", "nie_znam_slowa", "szyk", "inne",
  ];

  const ERRORS_SCHEMA = {
    type: "ARRAY",
    items: {
      type: "OBJECT",
      properties: {
        type: { type: "STRING", enum: ERROR_TYPES },
        wrong: { type: "STRING" },
        fix: { type: "STRING" },
      },
      required: ["type", "wrong", "fix"],
    },
  };

  /* ---------------------------------------------------------- problemy */

  function problems() {
    return api("/api/problems").then(function (data) { return data.problems || []; });
  }

  function register(id, module) {
    module.id = id;
    A1.modules[id] = module;
  }

  function takePractice(moduleId) {
    if (A1.practice && A1.practice.module === moduleId) {
      const practice = A1.practice;
      A1.practice = null;
      return practice;
    }
    return null;
  }

  function errorList(items) {
    return items.map(function (item) {
      return (
        "<li><span class=\"err-type\">" + esc(errorLabel(item.type)) + "</span> " +
        "<span class=\"strike\" lang=\"it\">" + esc(item.wrong) + "</span> → <span lang=\"it\">" + esc(item.fix) + "</span></li>"
      );
    }).join("");
  }

  Object.assign(A1, {
    IDLE_MS: IDLE_MS,
    ERROR_TYPES: ERROR_TYPES,
    ERRORS_SCHEMA: ERRORS_SCHEMA,
    esc: esc,
    normalize: normalize,
    foldAccents: foldAccents,
    withTypedAccent: withTypedAccent,
    prepared: prepared,
    loose: loose,
    levenshtein: levenshtein,
    plural: plural,
    shuffle: shuffle,
    uid: uid,
    accentBar: accentBar,
    scheduleItem: scheduleItem,
    localStore: localStore,
    api: api,
    loadStatus: loadStatus,
    loadNotes: loadNotes,
    errorLabel: errorLabel,
    errorNote: errorNote,
    session: current,
    log: log,
    flush: flush,
    endSession: endSession,
    retryPendingEnd: retryPendingEnd,
    checkIdle: checkIdle,
    lastSessionId: lastSessionId,
    onSessionChange: onSessionChange,
    renderSessionBar: renderSessionBar,
    moduleLabel: moduleLabel,
    anki: anki,
    audio: audio,
    speak: speak,
    stopSpeaking: stopSpeaking,
    italianVoices: italianVoices,
    gemini: gemini,
    problems: problems,
    register: register,
    takePractice: takePractice,
    errorList: errorList,
  });

  window.A1 = A1;
})();
