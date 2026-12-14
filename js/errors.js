/* Zakładka Błędy: problemy z całej historii, podsumowanie sesji, notatka Gemini, stan Notion. */
(function () {
  const A1 = window.A1;
  const esc = A1.esc;
  const STATUS_FILTERS = [["aktywne", "Do pracy"], ["Opanowany", "Opanowane"], ["wszystkie", "Wszystkie"]];

  const view = {
    mode: "list",
    filter: "aktywne",
    problems: null,
    sessions: [],
    error: "",
    sessionId: "",
    record: null,
    sessionError: "",
    noteBusy: false,
    noteError: "",
  };
  let root = null;
  let poll = 0;

  function fmtDate(ms) {
    if (!ms) return "";
    const date = new Date(ms);
    return date.toLocaleDateString("pl-PL", { day: "numeric", month: "short" }) + " " +
      date.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
  }

  function statusBadge(status) {
    return "<span class=\"status " + esc(String(status).toLowerCase()) + "\">" + esc(status) + "</span>";
  }

  /* Gdzie ćwiczyć dany problem. Temat ma pierwszeństwo przed modułem, w którym padł błąd. */
  function practiceTarget(problem) {
    const topic = problem.topic || "";
    if (/^verb:/.test(topic)) return "verbs";
    if (/^word:/.test(topic)) return "vocab";
    if (/^(art|gram|prep):/.test(topic)) return "grammar";
    if (/^listen:/.test(topic)) return "listening";
    if (/^read:/.test(topic)) return "reading";
    if (/^speak:/.test(topic)) return "speaking";
    if (/^(write|theme):/.test(topic)) return "writing";
    return (problem.modules && problem.modules[0]) || "";
  }

  function stopPoll() {
    if (poll) clearTimeout(poll);
    poll = 0;
  }

  function loadList() {
    view.error = "";
    Promise.all([A1.problems(), A1.api("/api/sessions")]).then(function (results) {
      view.problems = results[0];
      view.sessions = (results[1].sessions || []).slice().reverse();
    }, function (error) {
      view.problems = view.problems || [];
      view.error = error.message;
    }).then(draw);
  }

  function openSession(id, pending) {
    stopPoll();
    view.mode = "session";
    view.sessionId = id;
    view.record = null;
    view.sessionError = "";
    view.noteError = "";
    const promise = pending || A1.api("/api/session?id=" + encodeURIComponent(id));
    promise.then(function (record) {
      if (view.sessionId !== id) return;
      view.record = record;
      schedulePoll();
    }, function (error) {
      if (view.sessionId !== id) return;
      view.sessionError = error.message;
    }).then(draw);
  }

  function schedulePoll() {
    stopPoll();
    const record = view.record;
    if (!record || !record.notion || record.notion.state !== "sending") return;
    poll = setTimeout(function () {
      A1.api("/api/session?id=" + encodeURIComponent(record.id)).then(function (fresh) {
        if (view.sessionId !== record.id) return;
        view.record = fresh;
        draw();
        schedulePoll();
      }, function () {
        poll = setTimeout(schedulePoll, 4000);
      });
    }, 2000);
  }

  /* ------------------------------------------------------------ lista */

  function problemCard(problem) {
    const meta = [];
    if (problem.count) meta.push(problem.count + " " + A1.plural(problem.count, "raz", "razy", "razy"));
    if (problem.ankiAgain) meta.push("Anki „Again”: " + problem.ankiAgain);
    if (problem.last) meta.push("ostatnio " + fmtDate(problem.last));
    if (problem.modules && problem.modules.length) meta.push(problem.modules.map(A1.moduleLabel).join(", "));
    if (problem.status !== "Nowy" && problem.streak) {
      meta.push("seria poprawnych: " + problem.streak + " (dni: " + problem.streakDays + ")");
    }
    const examples = (problem.examples || []).slice().reverse().map(function (example) {
      return (
        "<li><span class=\"strike\" lang=\"it\">" + esc(example.typed || "—") + "</span> → " +
        "<span class=\"fix\" lang=\"it\">" + esc(example.expected) + "</span>" +
        (example.prompt ? " <span class=\"src\">" + esc(example.prompt) + "</span>" : "") +
        "</li>"
      );
    }).join("");
    const note = A1.errorNote(problem.errorType);
    const target = practiceTarget(problem);
    return (
      "<article class=\"problem\">" +
      "<header><h3 lang=\"it\">" + esc(problem.label) + "</h3>" + statusBadge(problem.status) + "</header>" +
      "<p class=\"meta\">" + esc(problem.typeLabel) + " · " + esc(meta.join(" · ")) + "</p>" +
      (note || examples
        ? "<details><summary>Reguła i przykłady</summary>" +
          (note ? "<p class=\"note\">" + esc(note) + "</p>" : "") +
          (examples ? "<ul class=\"examples\">" + examples + "</ul>" : "") +
          "</details>"
        : "") +
      (target && problem.status !== "Opanowany"
        ? "<div class=\"actions\"><button type=\"button\" class=\"secondary small\" data-m=\"practice\" data-key=\"" +
          esc(problem.key) + "\">Powtórz ten problem</button></div>"
        : "") +
      "</article>"
    );
  }

  function drawList() {
    if (!view.problems) {
      root.innerHTML = "<section class=\"panel narrow\"><h2>Błędy</h2><p class=\"muted\">Wczytuję…</p></section>";
      return;
    }
    const list = view.problems.filter(function (problem) {
      if (view.filter === "wszystkie") return true;
      if (view.filter === "Opanowany") return problem.status === "Opanowany";
      return problem.status !== "Opanowany";
    });
    const counts = { Nowy: 0, Powtarzam: 0, Opanowany: 0 };
    view.problems.forEach(function (problem) { counts[problem.status] += 1; });
    const filters = "<div class=\"filters\">" + STATUS_FILTERS.map(function (item) {
      return "<button type=\"button\" class=\"secondary small\" data-m=\"filter\" data-filter=\"" + item[0] + "\"" +
        (view.filter === item[0] ? " aria-current=\"page\"" : "") + ">" + item[1] + "</button>";
    }).join("") + "</div>";
    const current = A1.session();
    const sessions = view.sessions.slice(0, 12).map(function (session) {
      const summary = session.summary || {};
      const modules = (summary.modules || []).map(function (m) { return m.label; }).join(", ");
      const notion = session.notion || {};
      const flag = notion.state === "sent" ? " · Notion ✓" : notion.state === "error" ? " · Notion: błąd" : "";
      return (
        "<li><button type=\"button\" data-m=\"session\" data-id=\"" + esc(session.id) + "\">" +
        esc(fmtDate(summary.startedAt)) + " · " + esc(modules || "pusta") + "</button>" +
        "<span class=\"muted\">" + (summary.total || 0) + " odp. · " + (summary.accuracy || 0) + "%" + flag + "</span></li>"
      );
    }).join("");
    root.innerHTML =
      "<section class=\"panel\">" +
      "<h2>Błędy i problemy</h2>" +
      "<p class=\"intro\">Problem to ten sam typ błędu w tym samym temacie co najmniej dwa razy (albo słowo, które w Anki dostało „Again” co najmniej dwa razy). " +
      "<strong>Nowy</strong> → <strong>Powtarzam</strong> po pierwszej poprawnej odpowiedzi → <strong>Opanowany</strong> po trzech poprawnych z rzędu w co najmniej dwóch różnych dniach.</p>" +
      "<p class=\"meta\">Nowe: " + counts.Nowy + " · Powtarzam: " + counts.Powtarzam + " · Opanowane: " + counts.Opanowany + "</p>" +
      (current
        ? "<p class=\"intro\">Trwa sesja (" + current.total + " odp.). <button type=\"button\" class=\"secondary small\" data-end-session>Zakończ i podsumuj</button></p>"
        : "") +
      (view.error ? "<p class=\"empty-msg\">" + esc(view.error) + "</p>" : "") +
      filters +
      (list.length
        ? "<div class=\"stack-sm\">" + list.map(problemCard).join("") + "</div>"
        : "<p class=\"muted\">" + (view.problems.length ? "Nic w tym filtrze." : "Jeszcze nie ma powtarzających się błędów. Ćwicz, a pojawią się tutaj.") + "</p>") +
      "</section>" +
      (sessions
        ? "<section class=\"panel\" style=\"margin-top:1rem\"><h2>Ostatnie sesje</h2><ul class=\"history\">" + sessions + "</ul></section>"
        : "");
  }

  /* ------------------------------------------------------------ sesja */

  function notionLine(record) {
    const notion = record.notion || {};
    if (notion.state === "sending") return "<p class=\"muted\">Notion: wysyłam…</p>";
    if (notion.state === "sent") {
      return "<p class=\"muted\">Notion: zapisane w „Dzienniku sesji”." +
        (notion.url ? " <a href=\"" + esc(notion.url) + "\" target=\"_blank\" rel=\"noopener\">Otwórz stronę</a>" : "") + "</p>";
    }
    if (notion.state === "error") {
      return "<p class=\"warn\">Notion: " + esc(notion.message || "błąd") + "</p>" +
        "<div class=\"actions\"><button type=\"button\" class=\"secondary small\" data-m=\"notion-retry\">Wyślij ponownie</button></div>";
    }
    if (notion.state === "off") return "<p class=\"muted\">Notion nie jest skonfigurowany (NOTION_TOKEN i NOTION_PAGE_ID w .env).</p>";
    if (notion.state === "skipped") return "<p class=\"muted\">" + esc(notion.message || "") + "</p>";
    return "";
  }

  function noteHtml(note) {
    const points = (note.points || []).map(function (point) {
      return (
        "<h3>" + esc(point.topic) + "</h3><p>" + esc(point.rule) + "</p>" +
        (point.examples && point.examples.length
          ? "<ul>" + point.examples.map(function (example) { return "<li lang=\"it\">" + esc(example) + "</li>"; }).join("") + "</ul>"
          : "")
      );
    }).join("");
    return (
      "<div class=\"note-box\"><p class=\"kicker\">Notatka do powtórki (Gemini)</p>" +
      "<p>" + esc(note.summary) + "</p>" + points +
      (note.notionError ? "<p class=\"warn\">Do Notion nie dopisałem: " + esc(note.notionError) + "</p>" : "") +
      "</div>"
    );
  }

  function drawSession() {
    const back = "<div class=\"actions\"><button type=\"button\" class=\"secondary\" data-m=\"back\">Wszystkie problemy</button></div>";
    if (view.sessionError) {
      root.innerHTML =
        "<section class=\"panel narrow\"><h2>Podsumowanie sesji</h2>" +
        "<p class=\"empty-msg\">" + esc(view.sessionError) + "</p>" +
        "<p class=\"intro\">Odpowiedzi są zapisane w przeglądarce i trafią na serwer przy następnym uruchomieniu.</p>" +
        back + "</section>";
      return;
    }
    const record = view.record;
    if (!record) {
      root.innerHTML = "<section class=\"panel narrow\"><h2>Podsumowanie sesji</h2><p class=\"muted\">Zapisuję i liczę…</p></section>";
      return;
    }
    const summary = record.summary;
    if (!summary.total) {
      root.innerHTML = "<section class=\"panel narrow\"><h2>Pusta sesja</h2><p>Nie było odpowiedzi.</p>" + back + "</section>";
      return;
    }
    const modules = summary.modules.map(function (m) {
      return "<div><strong>" + m.ok + "/" + m.total + "</strong>" + esc(m.label) + "</div>";
    }).join("");
    const groups = summary.groups.map(function (group) {
      const items = group.items.map(function (item) {
        return (
          "<li><span class=\"strike\" lang=\"it\">" + esc(item.typed || "—") + "</span> → " +
          "<span class=\"fix\" lang=\"it\">" + esc(item.expected) + "</span>" +
          (item.prompt ? " <span class=\"src\">" + esc(item.prompt) + "</span>" : "") +
          "</li>"
        );
      }).join("");
      return (
        "<div class=\"group-block\"><h3>" + esc(group.label) + " <span class=\"muted\">(" + group.items.length + ")</span></h3>" +
        (group.note ? "<p class=\"note\">" + esc(group.note) + "</p>" : "") +
        "<ul class=\"examples\">" + items + "</ul></div>"
      );
    }).join("");
    const problems = summary.problems.map(function (problem) {
      const flag = problem.new ? "nowy problem" : problem.erredNow ? "znowu błąd" : "ćwiczony";
      return (
        "<li>" + statusBadge(problem.status) + " <span lang=\"it\">" + esc(problem.label) + "</span> " +
        "<span class=\"src\">" + esc(problem.typeLabel) + " · " + flag + "</span></li>"
      );
    }).join("");
    const words = summary.words && summary.words.length
      ? "<h3>Słowa do powtórki</h3><p class=\"chips\">" + summary.words.map(function (word) {
          return "<span class=\"chip\" lang=\"it\">" + esc(word) + "</span>";
        }).join("") + "</p>"
      : "";
    const hasErrors = summary.groups.length > 0;
    const noteBlock = record.note
      ? noteHtml(record.note)
      : hasErrors
        ? "<div class=\"actions\"><button type=\"button\" class=\"primary\" data-m=\"note\"" + (view.noteBusy ? " disabled" : "") + ">" +
          (view.noteBusy ? "Gemini pisze notatkę…" : "Notatka gramatyczna (Gemini)") + "</button></div>" +
          (view.noteError ? "<p class=\"empty-msg\">" + esc(view.noteError) + "</p>" : "")
        : "";
    root.innerHTML =
      "<section class=\"panel\">" +
      "<p class=\"kicker\">" + esc(fmtDate(summary.startedAt)) + " · " + summary.durationMin + " min</p>" +
      "<h2>Podsumowanie sesji</h2>" +
      "<div class=\"summary\"><div><strong>" + summary.accuracy + "%</strong>" + summary.ok + " z " + summary.total + " dobrze</div>" +
      modules + "</div>" +
      (hasErrors ? "<h3>Błędy według typu</h3>" + groups : "<p>Bez błędów. Brawo!</p>") +
      (problems ? "<h3 style=\"margin-top:1.2rem\">Problemy, których dotyczyła sesja</h3><ul class=\"examples\">" + problems + "</ul>" : "") +
      words +
      noteBlock +
      notionLine(record) +
      back +
      "</section>";
  }

  function draw() {
    if (!root || !document.body.contains(root)) return;
    if (view.mode === "session") drawSession();
    else drawList();
  }

  function onClick(event) {
    const button = event.target.closest("[data-m]");
    if (!button || !root.contains(button)) return;
    const action = button.dataset.m;
    if (action === "filter") {
      view.filter = button.dataset.filter;
      draw();
    } else if (action === "session") {
      openSession(button.dataset.id);
      draw();
    } else if (action === "back") {
      stopPoll();
      view.mode = "list";
      view.problems = null;
      draw();
      loadList();
    } else if (action === "practice") {
      const problem = (view.problems || []).find(function (item) { return item.key === button.dataset.key; });
      if (!problem) return;
      const target = practiceTarget(problem);
      A1.practice = {
        module: target,
        key: problem.key,
        topic: problem.topic,
        errorType: problem.errorType,
        label: problem.label,
        items: problem.items || [],
      };
      A1.go(target);
    } else if (action === "note") {
      view.noteBusy = true;
      view.noteError = "";
      draw();
      A1.api("/api/session/note", { sessionId: view.sessionId }).then(function (data) {
        view.record.note = data.note;
      }, function (error) {
        view.noteError = error.status === 429
          ? "Dzienny limit Gemini dla notatek się skończył. Spróbuj jutro."
          : error.message;
      }).then(function () {
        view.noteBusy = false;
        draw();
      });
    } else if (action === "notion-retry") {
      A1.api("/api/notion/retry", { sessionId: view.sessionId }).then(function () {
        view.record.notion = { state: "sending" };
        draw();
        schedulePoll();
      }, function (error) {
        view.record.notion = { state: "error", message: error.message };
        draw();
      });
    }
  }

  A1.register("errors", {
    title: "Błędy",
    mount: function (el) {
      if (root) root.removeEventListener("click", onClick);
      root = el;
      root.addEventListener("click", onClick);
      draw();
      if (view.mode === "list") loadList();
      else if (view.record) schedulePoll();
    },
    unmount: function () {
      stopPoll();
      if (view.mode === "session" && view.record) view.mode = "list";
    },
    openSession: openSession,
  });
})();
