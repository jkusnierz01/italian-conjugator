/* Słuchanie: dyktando z nagrań przykładów z Anki i dialogi czytane przez syntezę mowy. */
(function () {
  const A1 = window.A1;
  const L = window.LISTENING_DATA;
  const esc = A1.esc;
  const SIZE = 8;
  const store = A1.localStore("a1-listening");
  store.data.dialogues = store.data.dialogues || {};
  store.data.slow = Boolean(store.data.slow);

  const s = {
    view: "home",
    words: null,
    error: "",
    queue: [],
    done: 0,
    total: 0,
    ok: 0,
    current: null,
    result: null,
    typed: "",
    dialogue: null,
    order: [],
    answers: {},
    playing: false,
    showText: false,
    practice: null,
  };
  let root = null;
  let playToken = 0;

  /* ------------------------------------------------------------ dyktando */

  function loadWords() {
    if (s.words) return Promise.resolve(s.words);
    return A1.anki().then(function (data) {
      if (!data.available) throw new Error(data.reason || "Anki niedostępne.");
      s.words = data.words.filter(function (word) {
        return word.exampleAudio && word.example && word.example.split(/\s+/).length <= 14;
      });
      return s.words;
    });
  }

  function startDictation(practice) {
    s.view = "loading";
    draw();
    loadWords().then(function (words) {
      const seen = words.filter(function (word) { return word.anki.reps > 0; });
      const pool = seen.length >= SIZE ? seen : words;
      s.queue = A1.shuffle(pool).slice(0, SIZE).map(function (word) {
        return { word: word, practice: practice ? practice.key : undefined };
      });
      s.total = s.queue.length;
      s.done = 0;
      s.ok = 0;
      s.practice = practice || null;
      s.view = s.queue.length ? "dictation" : "home";
      s.error = s.queue.length ? "" : "Brak przykładów z nagraniem w taliach Anki.";
      draw();
      playCurrent();
    }, function (error) {
      s.error = error.message;
      s.view = "home";
      draw();
    });
  }

  function playCurrent(slow) {
    const entry = s.view === "dictation" ? s.queue[0] : s.view === "dictation-feedback" ? { word: s.current } : null;
    if (entry) A1.audio(entry.word.exampleAudio, slow ? 0.75 : 1);
  }

  function checkDictation(typed, giveUp) {
    const entry = s.queue[0];
    const word = entry.word;
    if (!giveUp && !A1.loose(typed)) {
      s.error = "Wpisz, co słyszysz – nawet kilka słów.";
      draw();
      return;
    }
    s.error = "";
    const result = A1.classify.dictation(giveUp ? "" : typed, word.example);
    s.queue.shift();
    s.done += 1;
    if (result.ok) s.ok += 1;
    const first = result.errors[0];
    const type = first ? (first.type === "inne" ? "inne" : first.type) : undefined;
    A1.log({
      module: "listening",
      mode: "dyktando",
      itemId: "dict:" + word.id,
      ok: result.ok,
      typed: typed,
      expected: word.example,
      prompt: "Dyktando (" + word.it + ")",
      errorType: type,
      topic: "listen:" + (type || "dyktando"),
      topicLabel: "Dyktando: " + (type ? A1.errorLabel(type).toLowerCase() : "zapis ze słuchu"),
      tags: ["listen:dyktando", "word:" + word.id],
      practice: entry.practice,
    });
    s.current = word;
    s.result = result;
    s.typed = typed;
    s.view = "dictation-feedback";
    draw();
  }

  function diffHtml(result) {
    return result.pairs.map(function (pair) {
      if (pair.typed === pair.expected) return "<span class=\"w-ok\">" + esc(pair.expected) + "</span>";
      if (pair.typed && pair.expected) {
        return "<span class=\"w-bad\">" + esc(pair.typed) + "</span> <span class=\"w-miss\">" + esc(pair.expected) + "</span>";
      }
      if (pair.expected) return "<span class=\"w-miss\">" + esc(pair.expected) + "</span>";
      return "<span class=\"w-extra\">" + esc(pair.typed) + "</span>";
    }).join(" ");
  }

  /* ------------------------------------------------------------ dialogi */

  function openDialogue(dialogue, practice) {
    A1.stopSpeaking();
    playToken += 1;
    s.dialogue = dialogue;
    s.answers = {};
    s.showText = false;
    s.playing = false;
    s.practice = practice || null;
    s.order = dialogue.q.map(function (question) {
      return A1.shuffle(question[1].map(function (_, index) { return index; }));
    });
    s.view = "dialogue";
    draw();
  }

  function play() {
    const dialogue = s.dialogue;
    if (!dialogue) return;
    if (s.playing) {
      playToken += 1;
      A1.stopSpeaking();
      s.playing = false;
      draw();
      return;
    }
    if (!window.speechSynthesis) {
      s.error = "Ta przeglądarka nie ma syntezy mowy.";
      draw();
      return;
    }
    const token = ++playToken;
    s.playing = true;
    draw();
    const rate = store.data.slow ? 0.75 : 0.95;
    let chain = Promise.resolve();
    dialogue.lines.forEach(function (line) {
      chain = chain.then(function () {
        if (token !== playToken) return null;
        return A1.speak(line[1], { voice: line[0] === "A" ? 0 : 1, rate: rate, pitch: line[0] === "A" ? 1 : 0.8 });
      });
    });
    chain.then(function () {
      if (token !== playToken) return;
      s.playing = false;
      draw();
    });
  }

  function answer(qi, option) {
    const dialogue = s.dialogue;
    if (s.answers[qi] !== undefined) return;
    const question = dialogue.q[qi];
    const ok = option === question[2];
    s.answers[qi] = option;
    const skill = question[3];
    A1.log({
      module: "listening",
      mode: "dialog",
      itemId: "dlg:" + dialogue.id + ":" + qi,
      ok: ok,
      typed: question[1][option],
      expected: question[1][question[2]],
      prompt: dialogue.title + ": " + question[0],
      errorType: ok ? undefined : "zrozumienie",
      topic: "listen:" + skill,
      topicLabel: "Słuchanie: " + L.SKILLS[skill],
      tags: ["listen:dialog", "listen:" + skill],
      practice: s.practice ? s.practice.key : undefined,
    });
    if (Object.keys(s.answers).length === dialogue.q.length) {
      const score = dialogue.q.filter(function (q, index) { return s.answers[index] === q[2]; }).length;
      const best = store.data.dialogues[dialogue.id] || 0;
      store.data.dialogues[dialogue.id] = Math.max(best, score);
      store.save();
    }
    draw();
  }

  function startPractice(practice) {
    const skill = String(practice.topic || "").replace(/^listen:/, "");
    if (L.SKILLS[skill]) {
      const candidates = L.DIALOGUES.filter(function (dialogue) {
        return dialogue.q.some(function (q) { return q[3] === skill; });
      });
      candidates.sort(function (a, b) {
        return (store.data.dialogues[a.id] || 0) - (store.data.dialogues[b.id] || 0);
      });
      openDialogue(candidates[0] || L.DIALOGUES[0], practice);
    } else {
      startDictation(practice);
    }
  }

  /* ------------------------------------------------------------ widoki */

  function homeHtml() {
    const list = L.DIALOGUES.map(function (dialogue) {
      const best = store.data.dialogues[dialogue.id];
      return (
        "<button type=\"button\" class=\"topic-card\" data-m=\"dialogue\" data-id=\"" + dialogue.id + "\">" +
        "<strong lang=\"it\">" + esc(dialogue.title) + "</strong>" +
        "<span>" + dialogue.q.length + " pytania" + (best !== undefined ? " · najlepiej " + best + "/" + dialogue.q.length : "") + "</span>" +
        "</button>"
      );
    }).join("");
    const voices = A1.italianVoices().length;
    return (
      "<section class=\"panel\">" +
      "<p class=\"kicker\">Dwa rodzaje ćwiczeń: dyktando z nagraniami z Twoich kart Anki i krótkie dialogi z pytaniami jak na egzaminie.</p>" +
      "<h2>Słuchanie</h2>" +
      (s.error ? "<p class=\"empty-msg\">" + esc(s.error) + "</p>" : "") +
      "<h3>Dyktando</h3>" +
      "<p class=\"intro\">Słyszysz zdanie przykładowe z karty, zapisujesz je. Porównanie słowo po słowie pokaże brakujące słowa, akcenty i literówki.</p>" +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"dictation\">Zacznij dyktando (" + SIZE + " zdań)</button></div>" +
      "<h3 style=\"margin-top:1.4rem\">Dialogi</h3>" +
      "<p class=\"intro\">Najpierw przeczytaj pytania, potem posłuchaj. Tekst zobaczysz po odpowiedzi na wszystkie pytania." +
      (voices ? "" : " <span class=\"warn\">Nie widzę włoskiego głosu w systemie – dodaj go w Ustawieniach (Dostępność → Mowa).</span>") + "</p>" +
      "<label class=\"hint\"><input type=\"checkbox\" data-m=\"slow\"" + (store.data.slow ? " checked" : "") + " /> Wolniejsze tempo</label>" +
      "<div class=\"topic-grid\">" + list + "</div>" +
      "</section>"
    );
  }

  function dictationHtml() {
    const entry = s.queue[0];
    return (
      "<section class=\"panel narrow\">" +
      (s.practice ? "<p class=\"intro\">Powtórka: " + esc(s.practice.label) + "</p>" : "") +
      "<p class=\"kicker\">Dyktando · " + (s.done + 1) + " z " + s.total + "</p>" +
      "<h2>Zapisz, co słyszysz</h2>" +
      "<div class=\"actions\"><button type=\"button\" class=\"secondary\" data-m=\"play\">▶ Odtwórz</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"play-slow\">▶ Wolniej</button></div>" +
      "<form data-m-form=\"dictation\">" +
      "<textarea id=\"dict-answer\" class=\"answer\" lang=\"it\" rows=\"3\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\"></textarea>" +
      A1.accentBar() +
      "<p class=\"empty-msg\">" + esc(s.error) + "</p>" +
      "<div class=\"actions\"><button type=\"submit\" class=\"primary\">Sprawdź</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"give-up\">Pokaż tekst</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"home\">Przerwij</button></div>" +
      "</form>" +
      "<p class=\"hint\">Słowo kluczowe tej karty: <span lang=\"it\">" + esc(entry.word.it) + "</span></p>" +
      "</section>"
    );
  }

  function dictationFeedbackHtml() {
    const word = s.current;
    const result = s.result;
    return (
      "<section class=\"panel narrow\"><div class=\"feedback " + (result.ok ? "ok" : result.score >= 70 ? "accent" : "wrong") + "\">" +
      "<h2>" + (result.ok ? "Bezbłędnie" : "Trafione słowa: " + result.score + "%") + "</h2>" +
      "<p class=\"diff\" lang=\"it\">" + diffHtml(result) + "</p>" +
      "<p class=\"example\" lang=\"it\">" + esc(word.example) + "</p>" +
      (word.examplePl ? "<p class=\"muted\">" + esc(word.examplePl) + "</p>" : "") +
      (result.errors.length
        ? "<ul class=\"err-list\">" + result.errors.slice(0, 5).map(function (error) {
            return "<li><span class=\"err-type\">" + esc(A1.errorLabel(error.type)) + "</span> " +
              (error.typed ? "<span class=\"strike\" lang=\"it\">" + esc(error.typed) + "</span> → " : "") +
              "<span class=\"fix\" lang=\"it\">" + esc(error.expected || "(zbędne)") + "</span></li>";
          }).join("") + "</ul>"
        : "") +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"next\" id=\"listen-next\">Dalej</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"play\">▶ Jeszcze raz</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"home\">Przerwij</button></div>" +
      "</div></section>"
    );
  }

  function dictationDoneHtml() {
    return (
      "<section class=\"panel narrow\"><h2>Koniec dyktanda</h2>" +
      "<p>Bezbłędnie: <strong>" + s.ok + " / " + s.total + "</strong>.</p>" +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"dictation\">Kolejne dyktando</button>" +
      "<button type=\"button\" class=\"secondary\" data-m=\"home\">Słuchanie</button>" +
      "<button type=\"button\" class=\"secondary\" data-end-session>Zakończ sesję i pokaż błędy</button></div></section>"
    );
  }

  function dialogueHtml() {
    const dialogue = s.dialogue;
    const answered = Object.keys(s.answers).length;
    const all = answered === dialogue.q.length;
    const questions = dialogue.q.map(function (question, qi) {
      const chosen = s.answers[qi];
      const options = s.order[qi].map(function (index) {
        let cls = "option-btn";
        if (chosen !== undefined && index === question[2]) cls += " correct";
        else if (chosen === index) cls += " wrong";
        return "<button type=\"button\" class=\"" + cls + "\" data-m=\"answer\" data-q=\"" + qi + "\" data-o=\"" + index + "\"" +
          (chosen !== undefined ? " disabled" : "") + " lang=\"it\">" + esc(question[1][index]) + "</button>";
      }).join("");
      return "<div class=\"question\"><h3 lang=\"it\">" + (qi + 1) + ". " + esc(question[0]) + "</h3><div class=\"option-list\">" + options + "</div></div>";
    }).join("");
    const score = dialogue.q.filter(function (q, index) { return s.answers[index] === q[2]; }).length;
    const text = s.showText
      ? "<ul class=\"dialog-lines\">" + dialogue.lines.map(function (line) {
          return "<li lang=\"it\"><b>" + esc(line[0]) + "</b>" + esc(line[1]) + "</li>";
        }).join("") + "</ul>"
      : "";
    return (
      "<section class=\"panel narrow\">" +
      (s.practice ? "<p class=\"intro\">Powtórka: " + esc(s.practice.label) + "</p>" : "") +
      "<p class=\"kicker\">Dialog</p><h2 lang=\"it\">" + esc(dialogue.title) + "</h2>" +
      "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"play-dialogue\">" + (s.playing ? "■ Zatrzymaj" : "▶ Odtwórz") + "</button>" +
      "<label class=\"hint\"><input type=\"checkbox\" data-m=\"slow\"" + (store.data.slow ? " checked" : "") + " /> wolniej</label></div>" +
      (s.error ? "<p class=\"empty-msg\">" + esc(s.error) + "</p>" : "") +
      questions +
      (all
        ? "<p class=\"tally\" style=\"margin-top:1rem\"><strong>" + score + " / " + dialogue.q.length + "</strong> poprawnie</p>" +
          "<div class=\"actions\"><button type=\"button\" class=\"secondary\" data-m=\"toggle-text\">" + (s.showText ? "Ukryj tekst" : "Pokaż tekst") + "</button>" +
          "<button type=\"button\" class=\"secondary\" data-m=\"home\">Inne dialogi</button>" +
          "<button type=\"button\" class=\"secondary\" data-end-session>Zakończ sesję i pokaż błędy</button></div>" + text
        : "<div class=\"actions\"><button type=\"button\" class=\"secondary\" data-m=\"home\">Wróć</button></div>") +
      "</section>"
    );
  }

  function draw() {
    if (!root || !document.body.contains(root)) return;
    if (s.view === "loading") root.innerHTML = "<section class=\"panel narrow\"><p class=\"muted\">Czytam nagrania z Anki…</p></section>";
    else if (s.view === "dictation") {
      root.innerHTML = dictationHtml();
      const area = root.querySelector("#dict-answer");
      if (area) area.focus();
    } else if (s.view === "dictation-feedback") {
      root.innerHTML = dictationFeedbackHtml();
      const next = root.querySelector("#listen-next");
      if (next) next.focus();
    } else if (s.view === "dictation-done") root.innerHTML = dictationDoneHtml();
    else if (s.view === "dialogue") root.innerHTML = dialogueHtml();
    else root.innerHTML = homeHtml();
  }

  function onClick(event) {
    const button = event.target.closest("[data-m]");
    if (!button || !root.contains(button) || button.tagName === "INPUT") return;
    const action = button.dataset.m;
    if (action === "dictation") startDictation();
    else if (action === "play") playCurrent(false);
    else if (action === "play-slow") playCurrent(true);
    else if (action === "give-up") checkDictation("", true);
    else if (action === "next") {
      s.view = s.queue.length ? "dictation" : "dictation-done";
      draw();
      if (s.view === "dictation") playCurrent();
    } else if (action === "home") {
      playToken += 1;
      A1.stopSpeaking();
      s.view = "home";
      s.error = "";
      s.practice = null;
      draw();
    } else if (action === "dialogue") {
      const dialogue = L.DIALOGUES.find(function (item) { return item.id === button.dataset.id; });
      if (dialogue) openDialogue(dialogue);
    } else if (action === "play-dialogue") play();
    else if (action === "answer") answer(Number(button.dataset.q), Number(button.dataset.o));
    else if (action === "toggle-text") {
      s.showText = !s.showText;
      draw();
    }
  }

  function onChange(event) {
    if (event.target.dataset && event.target.dataset.m === "slow") {
      store.data.slow = event.target.checked;
      store.save();
    }
  }

  function onSubmit(event) {
    if (event.target.dataset.mForm !== "dictation") return;
    event.preventDefault();
    const area = root.querySelector("#dict-answer");
    checkDictation(area ? area.value : "", false);
  }

  function onKey(event) {
    if (event.key === "Enter" && !event.shiftKey && event.target.id === "dict-answer") {
      event.preventDefault();
      event.target.form.requestSubmit();
    }
  }

  A1.register("listening", {
    title: "Słuchanie",
    mount: function (el) {
      root = el;
      root.addEventListener("click", onClick);
      root.addEventListener("change", onChange);
      root.addEventListener("submit", onSubmit);
      root.addEventListener("keydown", onKey);
      s.playing = false;
      const practice = A1.takePractice("listening");
      if (practice) startPractice(practice);
      else draw();
    },
    unmount: function () {
      playToken += 1;
      s.playing = false;
    },
  });
})();
