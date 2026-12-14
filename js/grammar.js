/* Gramatyka: krótkie luki według tematów A1. */
(function () {
  const A1 = window.A1;
  const G = window.GRAMMAR_DATA;
  const esc = A1.esc;
  const SIZE = 10;
  const store = A1.localStore("a1-grammar");
  store.data.items = store.data.items || {};
  store.data.stats = store.data.stats || {};

  const KIND_TITLE = {
    ok: "Dobrze",
    akcent: "Akcent",
    pisownia: "Literówka",
    rodzajnik: "Rodzajnik",
    przyimek: "Przyimek",
    liczba_mnoga: "Liczba",
    rodzaj_zgoda: "Zgoda",
    nie_znam_slowa: "Poprawnie",
    inne: "Poprawnie",
  };
  const TIME_TAIL = /\s+(di|del)\s+(mattina|pomeriggio|sera|notte)$/;

  const s = { phase: "topics", topic: "", queue: [], done: 0, total: 0, ok: 0, current: null, result: null, typed: "", practice: null, error: "" };
  let root = null;

  function topicById(id) {
    return G.TOPICS.find(function (topic) { return topic.id === id; });
  }

  function itemsOf(topicId) {
    return G.ITEMS.filter(function (item) { return item.topic === topicId; });
  }

  function pick(pool, count) {
    const now = Date.now();
    const saved = store.data.items;
    const due = pool.filter(function (item) { return saved[item.id] && saved[item.id].due <= now; });
    const fresh = pool.filter(function (item) { return !saved[item.id]; });
    const rest = pool.filter(function (item) { return saved[item.id] && saved[item.id].due > now; });
    due.sort(function (a, b) { return saved[a.id].box - saved[b.id].box; });
    return due.concat(A1.shuffle(fresh), A1.shuffle(rest)).slice(0, count);
  }

  function queueFor(topicId) {
    const topic = topicById(topicId);
    if (topic.generated) return G.generate(topicId, SIZE);
    return A1.shuffle(pick(itemsOf(topicId), SIZE));
  }

  function accuracy(topicId) {
    const stat = store.data.stats[topicId];
    return stat && stat.total ? Math.round((100 * stat.ok) / stat.total) : null;
  }

  function mixedQueue() {
    const ranked = G.TOPICS.map(function (topic) {
      const acc = accuracy(topic.id);
      return { id: topic.id, score: (acc === null ? 70 : acc) + Math.random() * 25 };
    }).sort(function (a, b) { return a.score - b.score; }).slice(0, 4);
    let out = [];
    ranked.forEach(function (entry) {
      const topic = topicById(entry.id);
      out = out.concat(topic.generated ? G.generate(entry.id, 3) : pick(itemsOf(entry.id), 3));
    });
    return A1.shuffle(out);
  }

  function practiceQueue(practice) {
    const topic = String(practice.topic || "");
    let pool = [];
    if (/^art:/.test(topic)) {
      const art = topic.slice(4);
      pool = G.ITEMS.filter(function (item) { return item.art === art; });
    } else if (/^prep:/.test(topic)) {
      const prep = topic.slice(5);
      pool = G.ITEMS.filter(function (item) { return item.type === "przyimek" && item.answers[0] === prep; });
      pool = pool.concat(A1.shuffle(G.ITEMS.filter(function (item) { return item.topic === "prep-articolate"; })).slice(0, 6));
    } else if (/^gram:/.test(topic)) {
      const id = topic.slice(5);
      if (topicById(id)) return queueFor(id);
    }
    if (!pool.length) pool = G.ITEMS.filter(function (item) { return item.type === practice.errorType; });
    const unique = [];
    pool.forEach(function (item) { if (unique.indexOf(item) === -1) unique.push(item); });
    return A1.shuffle(pick(unique, SIZE));
  }

  function begin(queue, topicId, practice) {
    s.queue = queue.map(function (item) { return { item: item, practice: practice ? practice.key : undefined }; });
    s.topic = topicId;
    s.total = queue.length;
    s.done = 0;
    s.ok = 0;
    s.practice = practice || null;
    s.error = "";
    s.phase = queue.length ? "question" : "topics";
    draw();
  }

  /* ------------------------------------------------------------ ocena */

  function noArticle(value) {
    return value.replace(/^(il|lo|la|i|gli|le|l')\s*/, "");
  }

  function grade(item, typed) {
    let given = A1.loose(typed);
    if (!given) return { kind: "empty" };
    if (item.topic === "orari") given = given.replace(TIME_TAIL, "");
    const answers = item.answers.map(A1.loose);
    if (item.plural) {
      if (answers.indexOf(given) !== -1) return { kind: "ok" };
      const mine = A1.classify.splitArticle(given);
      const target = A1.classify.splitArticle(answers[0]);
      if (A1.foldAccents(mine.rest) === A1.foldAccents(target.rest)) {
        if (mine.art !== target.art) {
          return { kind: "rodzajnik", why: "Końcówka dobra, rodzajnik w liczbie mnogiej to " + target.art + "." };
        }
        return { kind: "akcent" };
      }
      if (mine.art === target.art && A1.classify.closeEnough(mine.rest, target.rest)) return { kind: "pisownia" };
      return { kind: "liczba_mnoga" };
    }
    const result = A1.classify.gap(given, answers, item.type);
    if (result.kind === "ok" || result.kind === "akcent") return result;
    if (item.possessive) {
      const bare = answers.map(noArticle);
      if (bare.indexOf(noArticle(given)) !== -1) {
        return {
          kind: "rodzajnik",
          why: answers[0] === bare[0]
            ? "Tu bez rodzajnika: członek rodziny w liczbie pojedynczej."
            : "Tu potrzebny rodzajnik: " + item.answers[0] + ".",
        };
      }
    }
    if (item.topic === "prep-articolate" && given === A1.loose(item.hint)) {
      return { kind: "przyimek", why: "Przed rzeczownikiem z rodzajnikiem przyimek łączy się z nim: " + item.answers[0] + "." };
    }
    if (item.topic === "ce-ci-sono" && /^(c'e|ce|ci e)$/.test(A1.foldAccents(given))) return { kind: "akcent" };
    return result;
  }

  function topicFor(item, result) {
    const topic = topicById(item.topic);
    if (result.kind === "rodzajnik" && item.art && !item.possessive) {
      return { topic: "art:" + item.art, label: "rodzajnik " + item.art };
    }
    if (result.kind === "przyimek") {
      return { topic: "prep:" + item.answers[0], label: "przyimek " + item.answers[0] };
    }
    return { topic: "gram:" + item.topic, label: topic.title };
  }

  function filled(item) {
    let answer = item.answers[0];
    if (item.text.indexOf("___") === -1) return answer;
    if (item.text.indexOf("___") === 0 && /[.?!]$/.test(item.text)) answer = answer.charAt(0).toUpperCase() + answer.slice(1);
    return item.text.replace("___", answer).replace(/'\s+/, "'");
  }

  function submit(typed, dontKnow) {
    const entry = s.queue[0];
    const item = entry.item;
    const result = dontKnow ? { kind: item.type } : grade(item, typed);
    if (result.kind === "empty") {
      s.error = "Wpisz odpowiedź albo kliknij „Nie wiem”.";
      draw();
      return;
    }
    s.error = "";
    const ok = result.kind === "ok";
    s.queue.shift();
    if (!entry.retry) {
      s.done += 1;
      if (ok) s.ok += 1;
      if (!G.TOPICS.find(function (t) { return t.id === item.topic; }).generated) {
        A1.scheduleItem(store.data.items, item.id, ok);
      }
      const stat = store.data.stats[item.topic] || { ok: 0, total: 0 };
      stat.total += 1;
      if (ok) stat.ok += 1;
      store.data.stats[item.topic] = stat;
      store.save();
      const topic = topicFor(item, result);
      const tags = ["gram:" + item.topic];
      if (item.art) tags.push("art:" + item.art);
      if (item.type === "przyimek") tags.push("prep:" + item.answers[0]);
      A1.log({
        module: "grammar",
        mode: item.topic,
        itemId: item.id,
        ok: ok,
        typed: typed,
        expected: filled(item),
        prompt: item.text + (item.hint ? " (" + item.hint + ")" : "") + (item.pl ? " — " + item.pl : ""),
        errorType: ok ? undefined : result.kind,
        topic: topic.topic,
        topicLabel: topic.label,
        tags: tags,
        practice: entry.practice,
      });
    }
    if (!ok && !entry.retry) s.queue.splice(Math.min(s.queue.length, 3), 0, { item: item, retry: true });
    s.current = item;
    s.result = result;
    s.typed = typed;
    s.phase = "feedback";
    draw();
  }

  /* ------------------------------------------------------------ widoki */

  function topicsHtml() {
    const cards = G.TOPICS.map(function (topic) {
      const acc = accuracy(topic.id);
      const count = topic.generated ? "bez limitu" : itemsOf(topic.id).length + " zadań";
      return (
        "<button type=\"button\" class=\"topic-card" + (acc !== null && acc < 70 ? " weak" : "") + "\" data-m=\"topic\" data-topic=\"" + topic.id + "\">" +
        "<strong>" + esc(topic.title) + "</strong>" +
        "<span>" + count + (acc !== null ? " · skuteczność " + acc + "%" : " · jeszcze nie ćwiczone") + "</span>" +
        "</button>"
      );
    }).join("");
    return (
      "<section class=\"panel\">" +
      "<p class=\"kicker\">Krótkie luki z gramatyki A1. Polskie zdanie pod spodem mówi, o co chodzi.</p>" +
      "<h2>Gramatyka</h2>" +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"mixed\">Mieszanka najsłabszych tematów</button></div>" +
      "<div class=\"topic-grid\">" + cards + "</div>" +
      "</section>"
    );
  }

  function gapText(item) {
    const parts = esc(item.text).split("___");
    return parts.length > 1 ? parts.join("<span class=\"gap\">___</span>") : esc(item.text);
  }

  function questionHtml() {
    const entry = s.queue[0];
    const item = entry.item;
    const topic = topicById(item.topic);
    const label = entry.retry
      ? "<p class=\"retry-flag\">Jeszcze raz, z tej serii</p>"
      : "<p class=\"kicker\">" + esc(topic.title) + " · " + (s.done + 1) + " z " + s.total + "</p>";
    return (
      "<section class=\"panel narrow\">" +
      (s.practice ? "<p class=\"intro\">Powtórka: " + esc(s.practice.label) + "</p>" : "") +
      label +
      "<h2 class=\"it-sentence\" lang=\"it\">" + gapText(item) + (item.hint ? " <span class=\"muted\">(" + esc(item.hint) + ")</span>" : "") + "</h2>" +
      (item.pl ? "<p class=\"gloss\">" + esc(item.pl) + "</p>" : "") +
      "<form data-m-form=\"answer\">" +
      "<input id=\"grammar-answer\" class=\"answer\" lang=\"it\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" />" +
      A1.accentBar() +
      "<p class=\"empty-msg\">" + esc(s.error) + "</p>" +
      "<div class=\"actions\"><button type=\"submit\" class=\"primary\">Sprawdź</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"dont-know\">Nie wiem</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"abort\">Przerwij</button></div>" +
      "</form></section>"
    );
  }

  function feedbackHtml() {
    const item = s.current;
    const result = s.result;
    const topic = topicById(item.topic);
    const ok = result.kind === "ok";
    const tone = ok ? "ok" : result.kind === "akcent" || result.kind === "pisownia" ? "accent" : "wrong";
    const why = result.why || item.why || "";
    const others = item.answers.length > 1 && item.topic !== "orari"
      ? "<p class=\"muted\">Też dobrze: " + esc(item.answers.slice(1).join(", ")) + "</p>"
      : item.topic === "orari"
        ? "<p class=\"muted\">Też dobrze: " + esc(item.answers.filter(function (a) { return /^(sono|è)/.test(a); }).slice(1, 4).join(" · ")) + "</p>"
        : "";
    return (
      "<section class=\"panel narrow\"><div class=\"feedback " + tone + "\">" +
      "<h2>" + esc(KIND_TITLE[result.kind] || "Poprawnie") + "</h2>" +
      "<p class=\"big-form\" lang=\"it\" style=\"font-size:1.7rem\">" + esc(filled(item)) + "</p>" +
      (item.pl ? "<p class=\"gloss\">" + esc(item.pl) + "</p>" : "") +
      others +
      (!ok ? "<p class=\"typed\">Wpisałeś: <span lang=\"it\">" + esc(s.typed || "—") + "</span></p>" : "") +
      (why ? "<p class=\"why\">" + esc(why) + "</p>" : "") +
      (!ok ? "<p class=\"callout\">" + esc(topic.intro) + "</p>" : "") +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"next\" id=\"grammar-next\">Dalej</button></div>" +
      "</div></section>"
    );
  }

  function doneHtml() {
    const topic = topicById(s.topic);
    return (
      "<section class=\"panel narrow\"><h2>Koniec serii</h2>" +
      "<p>Za pierwszym razem: <strong>" + s.ok + " / " + s.total + "</strong>.</p>" +
      (topic ? "<p class=\"callout\">" + esc(topic.intro) + "</p>" : "") +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"again\">Jeszcze raz</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"abort\">Tematy</button>" +
      "<button type=\"button\" class=\"secondary\" data-end-session>Zakończ sesję i pokaż błędy</button></div>" +
      "</section>"
    );
  }

  function draw() {
    if (!root || !document.body.contains(root)) return;
    if (s.phase === "question") {
      root.innerHTML = questionHtml();
      const input = root.querySelector("#grammar-answer");
      if (input) input.focus();
    } else if (s.phase === "feedback") {
      root.innerHTML = feedbackHtml();
      const button = root.querySelector("#grammar-next");
      if (button) button.focus();
    } else if (s.phase === "done") {
      root.innerHTML = doneHtml();
    } else {
      root.innerHTML = topicsHtml();
    }
  }

  function onClick(event) {
    const button = event.target.closest("[data-m]");
    if (!button || !root.contains(button)) return;
    const action = button.dataset.m;
    if (action === "topic") begin(queueFor(button.dataset.topic), button.dataset.topic);
    else if (action === "mixed") begin(mixedQueue(), "");
    else if (action === "again") {
      if (s.practice) begin(practiceQueue(s.practice), s.topic, s.practice);
      else begin(s.topic ? queueFor(s.topic) : mixedQueue(), s.topic);
    } else if (action === "dont-know") submit("", true);
    else if (action === "next") {
      s.phase = s.queue.length ? "question" : "done";
      draw();
    } else if (action === "abort") {
      s.phase = "topics";
      s.practice = null;
      draw();
    }
  }

  function onSubmit(event) {
    if (event.target.dataset.mForm !== "answer") return;
    event.preventDefault();
    const input = root.querySelector("#grammar-answer");
    submit(input ? input.value : "", false);
  }

  A1.register("grammar", {
    title: "Gramatyka",
    mount: function (el) {
      root = el;
      root.addEventListener("click", onClick);
      root.addEventListener("submit", onSubmit);
      const practice = A1.takePractice("grammar");
      if (practice) {
        const topic = /^gram:/.test(practice.topic) ? practice.topic.slice(5) : "";
        begin(practiceQueue(practice), topicById(topic) ? topic : "", practice);
      } else {
        draw();
      }
    },
  });
})();
