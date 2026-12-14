/* Czytanie: krótkie teksty A1 z pytaniami wyboru i prawda/fałsz. */
(function () {
  const A1 = window.A1;
  const R = window.READING_DATA;
  const esc = A1.esc;
  const store = A1.localStore("a1-reading");
  store.data.best = store.data.best || {};

  const s = { text: null, order: [], answers: {}, practice: null };
  let root = null;

  function open(text, practice) {
    s.text = text;
    s.answers = {};
    s.practice = practice || null;
    s.order = text.q.map(function (question) {
      return question[1].length === 2
        ? [0, 1]
        : A1.shuffle(question[1].map(function (_, index) { return index; }));
    });
    draw();
    window.scrollTo(0, 0);
  }

  function answer(qi, option) {
    const text = s.text;
    if (s.answers[qi] !== undefined) return;
    const question = text.q[qi];
    const ok = option === question[2];
    s.answers[qi] = option;
    A1.log({
      module: "reading",
      mode: text.kind,
      itemId: "read:" + text.id + ":" + qi,
      ok: ok,
      typed: question[1][option],
      expected: question[1][question[2]],
      prompt: text.title + ": " + question[0],
      errorType: ok ? undefined : "zrozumienie",
      topic: "read:" + question[3],
      topicLabel: "Czytanie: " + R.SKILLS[question[3]],
      tags: ["read:" + text.kind, "read:" + question[3]],
      practice: s.practice ? s.practice.key : undefined,
    });
    if (Object.keys(s.answers).length === text.q.length) {
      const score = text.q.filter(function (q, index) { return s.answers[index] === q[2]; }).length;
      store.data.best[text.id] = Math.max(store.data.best[text.id] || 0, score);
      store.save();
    }
    draw();
  }

  function listHtml() {
    const cards = R.TEXTS.map(function (text) {
      const best = store.data.best[text.id];
      return (
        "<button type=\"button\" class=\"topic-card\" data-m=\"open\" data-id=\"" + text.id + "\">" +
        "<strong lang=\"it\">" + esc(text.title) + "</strong>" +
        "<span>" + esc(text.kind) + " · " + text.q.length + " pytania" +
        (best !== undefined ? " · najlepiej " + best + "/" + text.q.length : "") + "</span></button>"
      );
    }).join("");
    return (
      "<section class=\"panel\">" +
      "<p class=\"kicker\">Teksty użytkowe jak na egzaminie A1: maile, ogłoszenia, menu, wiadomości. Najpierw przeczytaj pytania, potem szukaj odpowiedzi w tekście.</p>" +
      "<h2>Czytanie</h2>" +
      "<div class=\"topic-grid\">" + cards + "</div></section>"
    );
  }

  function textHtml() {
    const text = s.text;
    const all = Object.keys(s.answers).length === text.q.length;
    const questions = text.q.map(function (question, qi) {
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
    const score = text.q.filter(function (q, index) { return s.answers[index] === q[2]; }).length;
    return (
      "<section class=\"panel narrow\">" +
      (s.practice ? "<p class=\"intro\">Powtórka: " + esc(s.practice.label) + "</p>" : "") +
      "<p class=\"kicker\">" + esc(text.kind) + "</p><h2 lang=\"it\">" + esc(text.title) + "</h2>" +
      "<div class=\"reading-text\" lang=\"it\">" + esc(text.text) + "</div>" +
      questions +
      (all ? "<p class=\"tally\" style=\"margin-top:1rem\"><strong>" + score + " / " + text.q.length + "</strong> poprawnie</p>" : "") +
      "<div class=\"actions\"><button type=\"button\" class=\"secondary\" data-m=\"list\">Inne teksty</button>" +
      (all ? "<button type=\"button\" class=\"secondary\" data-end-session>Zakończ sesję i pokaż błędy</button>" : "") +
      "</div></section>"
    );
  }

  function draw() {
    if (!root || !document.body.contains(root)) return;
    root.innerHTML = s.text ? textHtml() : listHtml();
  }

  function startPractice(practice) {
    const skill = String(practice.topic || "").replace(/^read:/, "");
    const candidates = R.TEXTS.filter(function (text) {
      return text.q.some(function (q) { return q[3] === skill; });
    });
    candidates.sort(function (a, b) { return (store.data.best[a.id] || 0) - (store.data.best[b.id] || 0); });
    open(candidates[0] || R.TEXTS[0], practice);
  }

  function onClick(event) {
    const button = event.target.closest("[data-m]");
    if (!button || !root.contains(button)) return;
    const action = button.dataset.m;
    if (action === "open") {
      const text = R.TEXTS.find(function (item) { return item.id === button.dataset.id; });
      if (text) open(text);
    } else if (action === "answer") answer(Number(button.dataset.q), Number(button.dataset.o));
    else if (action === "list") {
      s.text = null;
      s.practice = null;
      draw();
    }
  }

  A1.register("reading", {
    title: "Czytanie",
    mount: function (el) {
      root = el;
      root.addEventListener("click", onClick);
      const practice = A1.takePractice("reading");
      if (practice) startPractice(practice);
      else draw();
    },
  });
})();
