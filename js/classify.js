/* Deterministyczne rozpoznawanie typu błędu. Gemini tylko dla wolnego tekstu. */
(function (A1) {
  const ARTICLE_RE = /^(il|lo|la|i|gli|le|un|uno|una)\s+(.+)$/;
  const ELIDED_RE = /^(l'|un')\s*(.+)$/;

  function splitArticle(value) {
    const elided = value.match(ELIDED_RE);
    if (elided) return { art: elided[1], rest: elided[2] };
    const full = value.match(ARTICLE_RE);
    if (full) return { art: full[1], rest: full[2] };
    return { art: "", rest: value };
  }

  /* "il / la cantante" → il cantante, la cantante; "sono polacco / polacca" → sono polacca; "tornare (a casa)" → tornare, tornare a casa. */
  function expandAnswers(raw) {
    const out = [];
    function add(value) {
      const clean = A1.loose(value);
      if (clean && out.indexOf(clean) === -1) out.push(clean);
    }
    String(raw || "").split(/\s*;\s*/).forEach(function (chunk) {
      const variants = [];
      const parens = chunk.match(/\(([^)]*)\)/);
      if (parens) {
        variants.push(chunk.replace(/\s*\([^)]*\)\s*/g, " ").trim());
        if (!/[+,]/.test(parens[1])) variants.push(chunk.replace(/[()]/g, ""));
      } else {
        variants.push(chunk);
      }
      variants.forEach(function (variant) {
        const parts = variant.split(/\s*\/\s*/).filter(Boolean);
        if (parts.length < 2) {
          add(variant);
          return;
        }
        const firstWords = parts[0].split(" ");
        const lastWords = parts[parts.length - 1].split(" ");
        parts.forEach(function (part) {
          const words = part.split(" ");
          if (words.length === 1 && /^(il|lo|la|i|gli|le|un|uno|una|l'|un')$/.test(words[0]) && lastWords.length > 1) {
            add(words[0] + " " + lastWords.slice(1).join(" "));
          } else if (words.length < firstWords.length) {
            add(firstWords.slice(0, firstWords.length - words.length).concat(words).join(" "));
          } else {
            add(part);
          }
        });
      });
    });
    return out;
  }

  function closeEnough(a, b) {
    const distance = A1.levenshtein(a, b);
    const limit = Math.min(2, Math.max(1, Math.floor(b.length / 5)));
    return distance > 0 && distance <= limit;
  }

  /* Słówko PL → IT. Wynik: kind = ok | akcent | rodzajnik | pisownia | nie_znam_slowa. */
  function word(typed, raw) {
    const given = A1.loose(typed);
    const accepted = expandAnswers(raw);
    if (!given) return { kind: "empty", accepted: accepted };
    if (accepted.indexOf(given) !== -1) return { kind: "ok", accepted: accepted };
    const folded = A1.foldAccents(given);
    if (accepted.some(function (a) { return A1.foldAccents(a) === folded; })) {
      return { kind: "akcent", accepted: accepted };
    }
    const mine = splitArticle(given);
    for (let i = 0; i < accepted.length; i += 1) {
      const target = splitArticle(accepted[i]);
      if (!target.art) continue;
      const sameWord = A1.foldAccents(mine.rest) === A1.foldAccents(target.rest);
      if (sameWord && mine.art !== target.art) {
        return {
          kind: "rodzajnik",
          accepted: accepted,
          article: target.art,
          given: mine.art,
          why: mine.art
            ? "Słowo dobre, rodzajnik nie: " + target.art + " " + target.rest + ", nie " + mine.art + "."
            : "Brakuje rodzajnika: " + target.art + (target.art.slice(-1) === "'" ? "" : " ") + target.rest + ".",
        };
      }
    }
    for (let i = 0; i < accepted.length; i += 1) {
      const target = splitArticle(accepted[i]);
      if (closeEnough(given, accepted[i]) || (mine.art === target.art && closeEnough(mine.rest, target.rest))) {
        return { kind: "pisownia", accepted: accepted, why: "Prawie: sprawdź litery, zwłaszcza podwójne." };
      }
    }
    return { kind: "nie_znam_slowa", accepted: accepted };
  }

  /* Krótka luka (gramatyka). Typ błędu pochodzi z zadania, akcent i literówka są rozpoznawane osobno. */
  function gap(typed, answers, type) {
    const given = A1.loose(typed);
    const accepted = answers.map(A1.loose);
    if (!given) return { kind: "empty" };
    if (accepted.indexOf(given) !== -1) return { kind: "ok" };
    const folded = A1.foldAccents(given);
    if (accepted.some(function (a) { return A1.foldAccents(a) === folded; })) return { kind: "akcent" };
    const long = accepted.some(function (a) { return a.length >= 6 && closeEnough(given, a); });
    if (long && type !== "rodzajnik" && type !== "przyimek") return { kind: "pisownia" };
    return { kind: type || "inne" };
  }

  function words(value) {
    return A1.loose(value).split(" ").filter(Boolean);
  }

  /* Dyktando: wyrównanie słów (LCS), pierwszy błąd wyznacza typ. */
  function dictation(typed, expected) {
    const a = words(typed);
    const b = words(expected);
    const fa = a.map(A1.foldAccents);
    const fb = b.map(A1.foldAccents);
    const dp = [];
    for (let i = 0; i <= a.length; i += 1) {
      dp[i] = [];
      for (let j = 0; j <= b.length; j += 1) {
        if (!i || !j) dp[i][j] = 0;
        else if (fa[i - 1] === fb[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
        else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
    const pairs = [];
    let i = a.length;
    let j = b.length;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && fa[i - 1] === fb[j - 1]) {
        pairs.unshift({ typed: a[i - 1], expected: b[j - 1] });
        i -= 1;
        j -= 1;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        pairs.unshift({ typed: "", expected: b[j - 1] });
        j -= 1;
      } else {
        pairs.unshift({ typed: a[i - 1], expected: "" });
        i -= 1;
      }
    }
    const merged = [];
    for (let k = 0; k < pairs.length; k += 1) {
      const pair = pairs[k];
      const next = pairs[k + 1];
      if (next && !pair.typed && pair.expected && next.typed && !next.expected) {
        merged.push({ typed: next.typed, expected: pair.expected });
        k += 1;
      } else if (next && pair.typed && !pair.expected && !next.typed && next.expected) {
        merged.push({ typed: pair.typed, expected: next.expected });
        k += 1;
      } else {
        merged.push(pair);
      }
    }
    const errors = [];
    merged.forEach(function (pair) {
      if (pair.typed === pair.expected) return;
      let type = "nie_znam_slowa";
      if (pair.typed && pair.expected && A1.foldAccents(pair.typed) === A1.foldAccents(pair.expected)) type = "akcent";
      else if (pair.typed && pair.expected && closeEnough(pair.typed, pair.expected)) type = "pisownia";
      else if (!pair.expected) type = "inne";
      errors.push({ type: type, typed: pair.typed, expected: pair.expected });
    });
    const good = merged.filter(function (pair) { return pair.typed === pair.expected; }).length;
    return {
      ok: errors.length === 0,
      pairs: merged,
      errors: errors,
      score: b.length ? Math.round((100 * good) / b.length) : 0,
    };
  }

  const VERB_TYPES = ["osoba", "bezokolicznik", "inny_czasownik", "koncowka", "czas", "ausiliare", "imieslow"];

  /* Temat problemu z błędu Gemini: czasownik, rodzajnik, przyimek albo ogólny typ w danym module. */
  function topicFromError(error, context, contextLabel) {
    const fix = A1.loose(error.fix || "");
    const data = window.VERB_DATA;
    if (VERB_TYPES.indexOf(error.type) !== -1 && data) {
      let hit = null;
      data.CARDS.forEach(function (card) {
        card.answers.forEach(function (answer) {
          const form = A1.loose(answer);
          if ((" " + fix + " ").indexOf(" " + form + " ") !== -1 && (!hit || form.length > hit.len)) {
            hit = { card: card, len: form.length };
          }
        });
      });
      if (hit) {
        const verb = data.VERBS.find(function (item) { return item.id === hit.card.verbId; });
        return { topic: "verb:" + verb.id, label: verb.infinitive + (verb.tense === "passato" ? " (passato prossimo)" : "") };
      }
    }
    if (error.type === "rodzajnik") {
      const split = splitArticle(fix);
      if (split.art) return { topic: "art:" + split.art, label: "rodzajnik " + split.art };
    }
    if (error.type === "przyimek") {
      const first = fix.split(" ")[0] || "";
      const prep = first.indexOf("'") !== -1 ? first.slice(0, first.indexOf("'") + 1) : first;
      if (prep) return { topic: "prep:" + prep, label: "przyimek " + prep };
    }
    return {
      topic: (context || "write") + ":" + error.type,
      label: A1.errorLabel(error.type) + " (" + (contextLabel || "pisanie") + ")",
    };
  }

  A1.classify = {
    topicFromError: topicFromError,
    splitArticle: splitArticle,
    expandAnswers: expandAnswers,
    closeEnough: closeEnough,
    word: word,
    gap: gap,
    dictation: dictation,
  };
})(window.A1);
