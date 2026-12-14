/* Słownictwo z Anki: polskie słowo → włoskie z rodzajnikiem. Anki zostaje do powtórek, tu tylko czytamy. */
(function () {
  const A1 = window.A1;
  const esc = A1.esc;
  const SIZE = 15;
  const store = A1.localStore("a1-vocab");
  store.data.cards = store.data.cards || {};
  store.data.deck = store.data.deck || "all";
  store.data.onlySeen = store.data.onlySeen !== false;

  const GRAMMAR = {
    m: "rzeczownik męski",
    f: "rzeczownik żeński",
    "m pl": "rzeczownik męski, l. mnoga",
    "f pl": "rzeczownik żeński, l. mnoga",
    "m/f": "rzeczownik męski / żeński",
    "przym.": "przymiotnik",
    "czas.": "czasownik (bezokolicznik)",
    "przysł.": "przysłówek",
    "liczb.": "liczebnik",
    "przyim.": "przyimek",
    zaimek: "zaimek",
    zwrot: "zwrot",
    "spójnik": "spójnik",
  };
  const KIND_LABEL = {
    ok: "Dobrze",
    akcent: "Akcent",
    rodzajnik: "Rodzajnik",
    pisownia: "Literówka",
    nie_znam_slowa: "Poprawnie",
  };

  const s = {
    phase: "loading",
    anki: null,
    problems: {},
    queue: [],
    done: 0,
    total: 0,
    ok: 0,
    missed: [],
    current: null,
    result: null,
    typed: "",
    practice: null,
    error: "",
  };
  let root = null;
  let words = [];
  let byId = {};

  function save() {
    store.save();
  }

  function load(refresh) {
    s.phase = "loading";
    draw();
    Promise.all([A1.anki(refresh), A1.problems().catch(function () { return []; })]).then(function (results) {
      s.anki = results[0];
      words = (s.anki.words || []).filter(function (word) { return word.it && word.pl; });
      byId = {};
      words.forEach(function (word) { byId[word.id] = word; });
      s.problems = {};
      results[1].forEach(function (problem) {
        if (/^word:/.test(problem.topic) && problem.status !== "Opanowany") s.problems[problem.topic.slice(5)] = problem;
      });
      s.phase = s.anki.available ? "setup" : "error";
      s.error = s.anki.available ? "" : s.anki.reason || "Anki niedostępne.";
      const practice = A1.takePractice("vocab");
      if (practice && s.phase === "setup") startPractice(practice);
      else draw();
    });
  }

  function decks() {
    const out = [];
    words.forEach(function (word) {
      if (out.indexOf(word.deck) === -1) out.push(word.deck);
    });
    return out;
  }

  function pool() {
    return words.filter(function (word) {
      if (store.data.deck !== "all" && word.deck !== store.data.deck) return false;
      return true;
    });
  }

  function isHard(word) {
    return Boolean(s.problems[word.id]) || word.anki.again >= 2;
  }

  function counts() {
    const now = Date.now();
    const list = pool();
    const cards = store.data.cards;
    return {
      all: list.length,
      due: list.filter(function (word) { return cards[word.id] && cards[word.id].due <= now; }).length,
      hard: list.filter(isHard).length,
      fresh: list.filter(function (word) {
        return !cards[word.id] && (!store.data.onlySeen || word.anki.reps > 0);
      }).length,
    };
  }

  /* Kolejność: zaległe stąd, potem trudne (problemy, Again w Anki), potem nowe – najpierw te już widziane w Anki. */
  function buildQueue(onlyHard) {
    const now = Date.now();
    const cards = store.data.cards;
    const scored = pool().map(function (word) {
      const own = cards[word.id];
      let score = Math.random() * 3;
      if (own && own.due <= now) score += 60 - own.box * 8 + own.lapses * 4;
      else if (own) score -= 80;
      if (s.problems[word.id]) score += 45;
      score += Math.min(word.anki.again, 6) * 6 + Math.min(word.anki.lapses, 4) * 3;
      if (!own) score += word.anki.reps > 0 ? 15 : store.data.onlySeen ? -200 : 0;
      return { word: word, score: score };
    }).filter(function (item) {
      if (onlyHard) return isHard(item.word);
      return item.score > -60;
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, SIZE).map(function (item) { return { word: item.word }; });
  }

  function begin(queue, practice) {
    s.queue = A1.shuffle(queue);
    s.total = queue.length;
    s.done = 0;
    s.ok = 0;
    s.missed = [];
    s.practice = practice || null;
    s.phase = queue.length ? "question" : "empty";
    draw();
  }

  function startPractice(practice) {
    const id = String(practice.topic || "").replace(/^word:/, "");
    const target = byId[id];
    const rest = buildQueue(true).filter(function (item) { return item.word.id !== id; }).slice(0, 7);
    const queue = target ? [{ word: target, practice: practice.key }].concat(rest) : rest;
    begin(queue, practice);
    if (target) {
      s.queue = [queue[0]].concat(A1.shuffle(queue.slice(1)));
      draw();
    }
  }

  function articleOf(word) {
    const accepted = A1.classify.expandAnswers(word.it);
    for (let i = 0; i < accepted.length; i += 1) {
      const split = A1.classify.splitArticle(accepted[i]);
      if (split.art) return split.art;
    }
    return "";
  }

  function submit(typed) {
    const item = s.queue[0];
    const word = item.word;
    const result = A1.classify.word(typed, word.it);
    if (result.kind === "empty") {
      s.error = "Wpisz słowo albo kliknij „Nie wiem”.";
      draw();
      return;
    }
    s.error = "";
    finish(item, result, typed);
  }

  function finish(item, result, typed) {
    const word = item.word;
    const ok = result.kind === "ok";
    s.queue.shift();
    if (!item.retry) {
      s.done += 1;
      if (ok) s.ok += 1;
      else s.missed.push(word);
      A1.scheduleItem(store.data.cards, word.id, ok);
      save();
      const art = articleOf(word);
      const tags = ["word:" + word.id, "deck:" + word.deck];
      if (art) tags.push("art:" + art);
      let topic = "word:" + word.id;
      let topicLabel = word.it + " (" + word.pl + ")";
      if (result.kind === "rodzajnik") {
        topic = "art:" + result.article;
        topicLabel = "rodzajnik " + result.article;
      }
      A1.log({
        module: "vocab",
        mode: "pl-it",
        itemId: "word:" + word.id,
        ok: ok,
        typed: typed,
        expected: word.it,
        prompt: word.pl,
        errorType: ok ? undefined : result.kind,
        topic: topic,
        topicLabel: topicLabel,
        tags: tags,
        practice: item.practice,
      });
    }
    if (!ok && !item.retry) {
      const at = Math.min(s.queue.length, 3);
      s.queue.splice(at, 0, { word: word, retry: true });
    }
    s.current = word;
    s.result = result;
    s.typed = typed;
    s.phase = "feedback";
    draw();
    if (word.audio) A1.audio(word.audio);
  }

  function next() {
    s.phase = s.queue.length ? "question" : "done";
    draw();
  }

  /* ------------------------------------------------------------ widoki */

  function setupHtml() {
    const c = counts();
    const anki = s.anki;
    const deckButtons = [["all", "Wszystkie talie"]].concat(decks().map(function (deck) {
      return [deck, deck.replace(/^.*::/, "")];
    })).map(function (item) {
      return "<button type=\"button\" data-m=\"deck\" data-deck=\"" + esc(item[0]) + "\"" +
        (store.data.deck === item[0] ? " aria-current=\"page\"" : "") + ">" + esc(item[1]) + "</button>";
    }).join("");
    return (
      "<section class=\"panel narrow\">" +
      "<p class=\"kicker\">Słowa z Twoich talii Anki. Widzisz polskie słowo, wpisujesz włoskie – rzeczowniki z rodzajnikiem.</p>" +
      "<h2>Słownictwo</h2>" +
      "<div class=\"modes\">" + deckButtons + "</div>" +
      "<p>W talii: <strong>" + c.all + "</strong> słów. Do powtórki tutaj: <strong>" + c.due + "</strong>, trudne: <strong>" +
      c.hard + "</strong>, nowe: <strong>" + c.fresh + "</strong>.</p>" +
      "<label class=\"hint\"><input type=\"checkbox\" data-m=\"only-seen\"" + (store.data.onlySeen ? " checked" : "") +
      " /> Nowe tylko spośród słów, które już widziałeś w Anki</label>" +
      (anki.stale ? "<p class=\"intro warn\">Anki jest otwarte, więc czytam kopię z ostatniego zapisu. Po zamknięciu Anki kliknij „Odśwież”.</p>" : "") +
      "<p class=\"intro\">Trudne = słowo jest w Problemach albo w Anki dostało „Again” co najmniej dwa razy. Po odpowiedzi usłyszysz nagranie z karty i zobaczysz przykład.</p>" +
      "<div class=\"actions\">" +
      "<button type=\"button\" class=\"primary\" data-m=\"start\">Zacznij (" + SIZE + " słów)</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"hard\"" + (c.hard ? "" : " disabled") + ">Tylko trudne</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"refresh\">Odśwież z Anki</button>" +
      "</div></section>"
    );
  }

  function questionHtml() {
    const item = s.queue[0];
    const word = item.word;
    const grammar = GRAMMAR[word.grammar] || word.grammar;
    const art = articleOf(word);
    const label = item.retry
      ? "<p class=\"retry-flag\">Jeszcze raz, z tej sesji</p>"
      : "<p class=\"kicker\">Słowo " + (s.done + 1) + " z " + s.total + "</p>";
    return (
      "<section class=\"panel narrow\">" +
      (s.practice ? "<p class=\"intro\">Powtórka: " + esc(s.practice.label) + "</p>" : "") +
      label +
      "<h2 class=\"word-prompt\">" + esc(word.pl) + "</h2>" +
      (grammar ? "<p class=\"gloss\">" + esc(grammar) + "</p>" : "") +
      (art ? "<p class=\"hint\">Wpisz z rodzajnikiem.</p>" : "") +
      "<form data-m-form=\"answer\">" +
      "<input id=\"vocab-answer\" class=\"answer\" lang=\"it\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" />" +
      A1.accentBar() +
      "<p class=\"empty-msg\">" + esc(s.error) + "</p>" +
      "<div class=\"actions\"><button type=\"submit\" class=\"primary\">Sprawdź</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"dont-know\">Nie wiem</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"abort\">Przerwij</button></div>" +
      "</form></section>"
    );
  }

  function feedbackHtml() {
    const word = s.current;
    const result = s.result;
    const tone = result.kind === "ok" ? "ok" : result.kind === "akcent" || result.kind === "pisownia" ? "accent" : "wrong";
    const why = result.why || (result.kind === "akcent" ? "Różnica tylko w akcencie – na egzaminie to błąd ortograficzny." : "");
    return (
      "<section class=\"panel narrow\"><div class=\"feedback " + tone + "\">" +
      "<h2>" + esc(KIND_LABEL[result.kind] || "Poprawnie") + "</h2>" +
      "<p class=\"big-form\" lang=\"it\">" + esc(word.it) + "</p>" +
      "<p class=\"gloss\">" + esc(word.pl) + "</p>" +
      (why ? "<p class=\"why\">" + esc(why) + "</p>" : "") +
      (result.kind !== "ok" ? "<p class=\"typed\">Wpisałeś: <span lang=\"it\">" + esc(s.typed || "—") + "</span></p>" : "") +
      (word.example
        ? "<p class=\"example\" lang=\"it\">" + esc(word.example) + "</p>" +
          (word.examplePl ? "<p class=\"muted\">" + esc(word.examplePl) + "</p>" : "")
        : "") +
      (word.note ? "<p class=\"callout\">" + esc(word.note) + "</p>" : "") +
      "<div class=\"actions\">" +
      "<button type=\"button\" class=\"primary\" data-m=\"next\" id=\"vocab-next\">Dalej</button>" +
      (word.audio ? "<button type=\"button\" class=\"secondary\" data-m=\"play\">▶ Słowo</button>" : "") +
      (word.exampleAudio ? "<button type=\"button\" class=\"secondary\" data-m=\"play-example\">▶ Przykład</button>" : "") +
      "</div></div></section>"
    );
  }

  function doneHtml() {
    const missed = s.missed.map(function (word) {
      return "<li><span lang=\"it\">" + esc(word.it) + "</span> — " + esc(word.pl) + "</li>";
    }).join("");
    return (
      "<section class=\"panel narrow\"><h2>Koniec serii</h2>" +
      "<p>Za pierwszym razem: <strong>" + s.ok + " / " + s.total + "</strong>.</p>" +
      (missed ? "<h3>Do powtórki</h3><ul class=\"verb-list\">" + missed + "</ul>" : "") +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"start\">Kolejna seria</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"abort\">Wróć</button>" +
      "<button type=\"button\" class=\"secondary\" data-end-session>Zakończ sesję i pokaż błędy</button></div>" +
      "</section>"
    );
  }

  function draw() {
    if (!root || !document.body.contains(root)) return;
    if (s.phase === "loading") {
      root.innerHTML = "<section class=\"panel narrow\"><h2>Słownictwo</h2><p class=\"muted\">Czytam talie Anki…</p></section>";
    } else if (s.phase === "error") {
      root.innerHTML = "<section class=\"panel narrow\"><h2>Słownictwo</h2><p class=\"empty-msg\">" + esc(s.error) +
        "</p><div class=\"actions\"><button type=\"button\" class=\"secondary\" data-m=\"refresh\">Spróbuj ponownie</button></div></section>";
    } else if (s.phase === "setup") {
      root.innerHTML = setupHtml();
    } else if (s.phase === "empty") {
      root.innerHTML = "<section class=\"panel narrow\"><h2>Nic do powtórki</h2><p>Zmień talię albo odznacz „tylko słowa z Anki”.</p>" +
        "<div class=\"actions\"><button type=\"button\" class=\"secondary\" data-m=\"abort\">Wróć</button></div></section>";
    } else if (s.phase === "question") {
      root.innerHTML = questionHtml();
      const input = root.querySelector("#vocab-answer");
      if (input) input.focus();
    } else if (s.phase === "feedback") {
      root.innerHTML = feedbackHtml();
      const button = root.querySelector("#vocab-next");
      if (button) button.focus();
    } else if (s.phase === "done") {
      root.innerHTML = doneHtml();
    }
  }

  function onClick(event) {
    const button = event.target.closest("[data-m]");
    if (!button || !root.contains(button)) return;
    const action = button.dataset.m;
    if (action === "start") begin(buildQueue(false));
    else if (action === "hard") begin(buildQueue(true));
    else if (action === "refresh") load(true);
    else if (action === "deck") {
      store.data.deck = button.dataset.deck;
      save();
      draw();
    } else if (action === "dont-know") {
      finish(s.queue[0], { kind: "nie_znam_slowa" }, "");
    } else if (action === "next") next();
    else if (action === "abort") {
      s.phase = "setup";
      s.error = "";
      draw();
    } else if (action === "play") A1.audio(s.current.audio);
    else if (action === "play-example") A1.audio(s.current.exampleAudio);
  }

  function onChange(event) {
    if (event.target.dataset && event.target.dataset.m === "only-seen") {
      store.data.onlySeen = event.target.checked;
      save();
      draw();
    }
  }

  function onSubmit(event) {
    if (event.target.dataset.mForm !== "answer") return;
    event.preventDefault();
    const input = root.querySelector("#vocab-answer");
    submit(input ? input.value : "");
  }

  A1.register("vocab", {
    title: "Słownictwo",
    mount: function (el) {
      root = el;
      root.addEventListener("click", onClick);
      root.addEventListener("change", onChange);
      root.addEventListener("submit", onSubmit);
      if (!s.anki || s.phase === "loading" || s.phase === "error") {
        load(false);
        return;
      }
      const practice = A1.takePractice("vocab");
      if (practice) startPractice(practice);
      else draw();
    },
  });
})();
