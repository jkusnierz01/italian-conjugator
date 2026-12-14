/* Gramatyka A1: luki z jednym poprawnym wypełnieniem. Polskie tłumaczenie usuwa dwuznaczności. */
(function () {
  /* rzeczownik: liczba pojedyncza z rodzajnikiem, mnoga z rodzajnikiem, znaczenie, rodzaj */
  const NOUNS = [
    ["il libro", "i libri", "książka", "m"],
    ["il ragazzo", "i ragazzi", "chłopak", "m"],
    ["la ragazza", "le ragazze", "dziewczyna", "f"],
    ["lo studente", "gli studenti", "student", "m"],
    ["lo zaino", "gli zaini", "plecak", "m"],
    ["lo zio", "gli zii", "wujek", "m"],
    ["lo sport", "gli sport", "sport", "m"],
    ["lo psicologo", "gli psicologi", "psycholog", "m"],
    ["lo yogurt", "gli yogurt", "jogurt", "m"],
    ["lo specchio", "gli specchi", "lustro", "m"],
    ["lo scontrino", "gli scontrini", "paragon", "m"],
    ["lo stadio", "gli stadi", "stadion", "m"],
    ["l'amico", "gli amici", "przyjaciel", "m"],
    ["l'albero", "gli alberi", "drzewo", "m"],
    ["l'ufficio", "gli uffici", "biuro", "m"],
    ["l'ospedale", "gli ospedali", "szpital", "m"],
    ["l'aereo", "gli aerei", "samolot", "m"],
    ["l'orologio", "gli orologi", "zegarek", "m"],
    ["l'uomo", "gli uomini", "mężczyzna", "m"],
    ["l'uovo", "le uova", "jajko", "m"],
    ["l'amica", "le amiche", "przyjaciółka", "f"],
    ["l'isola", "le isole", "wyspa", "f"],
    ["l'università", "le università", "uniwersytet", "f"],
    ["l'insegnante", "le insegnanti", "nauczycielka", "f"],
    ["la casa", "le case", "dom", "f"],
    ["la città", "le città", "miasto", "f"],
    ["la mela", "le mele", "jabłko", "f"],
    ["la chiave", "le chiavi", "klucz", "f"],
    ["la stazione", "le stazioni", "dworzec", "f"],
    ["la lezione", "le lezioni", "lekcja", "f"],
    ["la banca", "le banche", "bank", "f"],
    ["la sedia", "le sedie", "krzesło", "f"],
    ["la mano", "le mani", "ręka", "f"],
    ["la foto", "le foto", "zdjęcie", "f"],
    ["la madre", "le madri", "matka", "f"],
    ["il fratello", "i fratelli", "brat", "m"],
    ["il cane", "i cani", "pies", "m"],
    ["il treno", "i treni", "pociąg", "m"],
    ["il caffè", "i caffè", "kawa", "m"],
    ["il bar", "i bar", "bar", "m"],
    ["il film", "i film", "film", "m"],
    ["il giorno", "i giorni", "dzień", "m"],
    ["il problema", "i problemi", "problem", "m"],
    ["il medico", "i medici", "lekarz", "m"],
    ["il dentista", "i dentisti", "dentysta", "m"],
    ["il tavolo", "i tavoli", "stół", "m"],
    ["il giornale", "i giornali", "gazeta", "m"],
    ["il pesce", "i pesci", "ryba", "m"],
    ["il padre", "i padri", "ojciec", "m"],
  ];

  function split(phrase) {
    const elided = phrase.match(/^(l')(.+)$/);
    if (elided) return { art: "l'", noun: elided[2] };
    const parts = phrase.split(" ");
    return { art: parts[0], noun: parts.slice(1).join(" ") };
  }

  function indefinite(art, gender) {
    if (art === "il") return "un";
    if (art === "lo") return "uno";
    if (art === "la") return "una";
    return gender === "f" ? "un'" : "un";
  }

  function gapJoin(art, noun) {
    return art.slice(-1) === "'" ? art + noun : art + " " + noun;
  }

  const ITEMS = [];

  NOUNS.forEach(function (row, index) {
    const sg = split(row[0]);
    const pl = split(row[1]);
    ITEMS.push({
      id: "art-det:" + index,
      topic: "art-det",
      text: "___" + (sg.art === "l'" ? "" : " ") + sg.noun,
      pl: row[2],
      answers: [sg.art, row[0]],
      type: "rodzajnik",
      art: sg.art,
    });
    ITEMS.push({
      id: "art-det:pl:" + index,
      topic: "art-det",
      text: "___ " + pl.noun,
      pl: row[2] + " (l. mnoga)",
      answers: [pl.art, row[1]],
      type: "rodzajnik",
      art: pl.art,
    });
    if (row[0] !== "l'uovo" && row[0] !== "l'uomo") {
      const ind = indefinite(sg.art, row[3]);
      ITEMS.push({
        id: "art-indet:" + index,
        topic: "art-indet",
        text: "___" + (ind.slice(-1) === "'" ? "" : " ") + sg.noun,
        pl: "jakiś / jeden: " + row[2],
        answers: [ind, gapJoin(ind, sg.noun)],
        type: "rodzajnik",
        art: ind,
      });
    }
    if (row[0] !== row[1].replace(/^(i|gli|le) /, "")) {
      ITEMS.push({
        id: "plurale:" + index,
        topic: "plurale",
        text: row[0] + " → ___",
        pl: row[2] + " – liczba mnoga z rodzajnikiem",
        answers: [row[1]],
        type: "liczba_mnoga",
        plural: true,
        art: pl.art,
      });
    }
  });

  function add(topic, type, rows, extra) {
    rows.forEach(function (row, index) {
      const item = {
        id: topic + ":" + index,
        topic: topic,
        text: row[0],
        hint: row[1] || "",
        pl: row[2],
        answers: row[3],
        type: type,
        why: row[4] || "",
      };
      ITEMS.push(Object.assign(item, extra ? extra(item) : {}));
    });
  }

  add("accordo", "rodzaj_zgoda", [
    ["La casa è ___.", "bianco", "Dom jest biały.", ["bianca"]],
    ["I ragazzi sono ___.", "stanco", "Chłopcy są zmęczeni.", ["stanchi"], "-co → -chi, gdy akcent pada przed końcówką: stanco → stanchi."],
    ["Le ragazze sono ___.", "simpatico", "Dziewczyny są sympatyczne.", ["simpatiche"]],
    ["Anna è ___.", "polacco", "Anna jest Polką.", ["polacca"]],
    ["Le scarpe sono ___.", "nuovo", "Buty są nowe.", ["nuove"]],
    ["Il libro è ___.", "interessante", "Książka jest ciekawa.", ["interessante"], "Przymiotniki na -e mają jedną formę dla obu rodzajów."],
    ["Le lezioni sono ___.", "interessante", "Lekcje są ciekawe.", ["interessanti"], "-e → -i w liczbie mnogiej, w obu rodzajach."],
    ["Gli amici di Luca sono ___.", "simpatico", "Przyjaciele Luki są sympatyczni.", ["simpatici"], "simpatico → simpatici (akcent na „pa”, więc -ci)."],
    ["Questa pizza è ___.", "buono", "Ta pizza jest dobra.", ["buona"]],
    ["I miei genitori sono ___.", "gentile", "Moi rodzice są mili.", ["gentili"]],
    ["Le case sono ___.", "piccolo", "Domy są małe.", ["piccole"]],
    ["Sara e Giulia sono ___.", "contento", "Sara i Giulia są zadowolone.", ["contente"]],
    ["Paolo e Anna sono ___.", "stanco", "Paolo i Anna są zmęczeni.", ["stanchi"], "Mieszana grupa (on + ona) → rodzaj męski."],
    ["Ho due gatti ___.", "nero", "Mam dwa czarne koty.", ["neri"]],
    ["Ho una macchina ___.", "rosso", "Mam czerwony samochód.", ["rossa"]],
    ["I pantaloni sono ___.", "lungo", "Spodnie są długie.", ["lunghi"], "-go → -ghi: lungo → lunghi."],
    ["Le strade sono ___.", "largo", "Ulice są szerokie.", ["larghe"], "-ga → -ghe: larga → larghe."],
    ["Le birre sono ___.", "freddo", "Piwa są zimne.", ["fredde"]],
    ["Mia sorella è ___.", "alto", "Moja siostra jest wysoka.", ["alta"]],
    ["Gli esercizi sono ___.", "facile", "Ćwiczenia są łatwe.", ["facili"]],
    ["Le domande sono ___.", "difficile", "Pytania są trudne.", ["difficili"]],
    ["La città è molto ___.", "bello", "Miasto jest bardzo piękne.", ["bella"]],
    ["(mówi kobieta) Sono ___.", "polacco", "Jestem Polką.", ["polacca"]],
    ["Le camere sono ___.", "grande", "Pokoje są duże.", ["grandi"]],
    ["Marco e Luca sono ___.", "italiano", "Marco i Luca są Włochami.", ["italiani"]],
  ]);

  add("possessivi", "rodzaj_zgoda", [
    ["___ casa è grande.", "mój", "Mój dom jest duży.", ["la mia"]],
    ["___ libri sono sul tavolo.", "twój", "Twoje książki są na stole.", ["i tuoi"]],
    ["___ madre si chiama Anna.", "mój", "Moja mama ma na imię Anna.", ["mia"], "Członek rodziny w liczbie pojedynczej: bez rodzajnika (mia madre)."],
    ["___ fratelli abitano a Roma.", "mój", "Moi bracia mieszkają w Rzymie.", ["i miei"], "Rodzina w liczbie mnogiej: z rodzajnikiem (i miei fratelli)."],
    ["Dov'è ___ macchina?", "twój", "Gdzie jest twój samochód?", ["la tua"]],
    ["___ padre è medico.", "jej", "Jej ojciec jest lekarzem.", ["suo"], "suo/sua zgadza się z rzeczą posiadaną, nie z osobą: suo padre = jego albo jej ojciec."],
    ["___ sorella studia a Milano.", "jego", "Jego siostra studiuje w Mediolanie.", ["sua"], "sorella jest rodzaju żeńskiego, więc sua – nawet gdy to „jego”."],
    ["___ amici sono simpatici.", "nasz", "Nasi przyjaciele są sympatyczni.", ["i nostri"]],
    ["___ città è bellissima.", "wasz", "Wasze miasto jest przepiękne.", ["la vostra"]],
    ["___ genitori sono in vacanza.", "ich", "Ich rodzice są na wakacjach.", ["i loro"], "loro zawsze z rodzajnikiem, także przy rodzinie: i loro genitori, il loro padre."],
    ["È ___ zaino?", "twój", "Czy to twój plecak?", ["il tuo"]],
    ["___ casa è vicino alla stazione.", "ich", "Ich dom jest blisko dworca.", ["la loro"]],
    ["___ marito lavora in banca.", "mój", "Mój mąż pracuje w banku.", ["mio"]],
    ["Questa è ___ amica Giulia.", "mój", "To moja przyjaciółka Giulia.", ["la mia"], "amica to nie rodzina, więc z rodzajnikiem."],
    ["___ insegnante è molto brava.", "nasz", "Nasza nauczycielka jest bardzo dobra.", ["la nostra"]],
    ["___ nonni abitano in campagna.", "twój", "Twoi dziadkowie mieszkają na wsi.", ["i tuoi"]],
    ["___ mamma cucina benissimo.", "mój", "Moja mama świetnie gotuje.", ["la mia"], "mamma i papà (zdrobnienia) zwykle mają rodzajnik: la mia mamma."],
    ["___ cugine sono simpatiche.", "jej", "Jej kuzynki są sympatyczne.", ["le sue"]],
    ["Come si chiama ___ cane?", "twój", "Jak się nazywa twój pies?", ["il tuo"]],
    ["___ figlio ha dieci anni.", "jej", "Jej syn ma dziesięć lat.", ["suo"]],
  ], function () { return { possessive: true }; });

  add("prep-articolate", "przyimek", [
    ["Vado ___ cinema.", "a", "Idę do kina.", ["al"], "a + il = al"],
    ["Il libro è ___ tavolo.", "su", "Książka jest na stole.", ["sul"], "su + il = sul"],
    ["Torno ___ ufficio alle sei.", "da", "Wracam z biura o szóstej.", ["dall'"], "da + l' = dall'"],
    ["Le chiavi sono ___ borsa.", "in", "Klucze są w torebce.", ["nella"], "in + la = nella"],
    ["Il treno parte ___ otto.", "a", "Pociąg odjeżdża o ósmej.", ["alle"], "Godzina: a + le = alle (alle otto). Wyjątek: all'una."],
    ["È il libro ___ studente.", "di", "To książka studenta.", ["dello"], "di + lo = dello"],
    ["Vado ___ dentista.", "da", "Idę do dentysty.", ["dal"], "Do osoby: da. da + il = dal"],
    ["Ci vediamo ___ stazione.", "a", "Widzimy się na dworcu.", ["alla"], "a + la = alla"],
    ["La finestra ___ cucina è aperta.", "di", "Okno kuchni jest otwarte.", ["della"], "di + la = della"],
    ["Metto il latte ___ frigorifero.", "in", "Wkładam mleko do lodówki.", ["nel"], "in + il = nel"],
    ["I bambini giocano ___ parco.", "in", "Dzieci bawią się w parku.", ["nel"], "in + il = nel"],
    ["Il gatto dorme ___ letto.", "su", "Kot śpi na łóżku.", ["sul"], "su + il = sul"],
    ["Vengo ___ Stati Uniti.", "da", "Pochodzę ze Stanów Zjednoczonych.", ["dagli"], "da + gli = dagli"],
    ["Studio ___ università di Bologna.", "a", "Studiuję na uniwersytecie w Bolonii.", ["all'"], "a + l' = all'"],
    ["Il prezzo ___ biglietti è alto.", "di", "Cena biletów jest wysoka.", ["dei"], "di + i = dei"],
    ["Vado ___ medico.", "da", "Idę do lekarza.", ["dal"], "da + il = dal"],
    ["Le foto sono ___ zaino.", "in", "Zdjęcia są w plecaku.", ["nello"], "in + lo = nello"],
    ["Il negozio è aperto ___ dieci.", "da", "Sklep jest otwarty od dziesiątej.", ["dalle"], "da + le = dalle (od godziny)."],
    ["Telefono ___ mamma.", "a", "Dzwonię do mamy.", ["alla"], "telefonare a qualcuno: a + la = alla"],
    ["È la casa ___ nonni.", "di", "To dom dziadków.", ["dei"], "di + i = dei"],
    ["Il quaderno è ___ sedia.", "su", "Zeszyt jest na krześle.", ["sulla"], "su + la = sulla"],
    ["Andiamo ___ mare.", "a", "Jedziemy nad morze.", ["al"], "andare al mare – stałe wyrażenie."],
    ["Arrivo ___ aeroporto alle nove.", "a", "Przyjeżdżam na lotnisko o dziewiątej.", ["all'"], "a + l' = all'"],
    ["La lezione finisce ___ una.", "a", "Lekcja kończy się o pierwszej.", ["all'"], "all'una – jedyna godzina w liczbie pojedynczej."],
    ["Lavoro ___ nove alle cinque.", "da", "Pracuję od dziewiątej do piątej.", ["dalle"], "dalle … alle … = od … do … (godziny)."],
  ]);

  add("prep-semplici", "przyimek", [
    ["Abito ___ Roma.", "", "Mieszkam w Rzymie.", ["a"], "Miasto: a (abito a Roma)."],
    ["Abito ___ Italia.", "", "Mieszkam we Włoszech.", ["in"], "Kraj, region: in (in Italia, in Toscana)."],
    ["Domani vado ___ Milano.", "", "Jutro jadę do Mediolanu.", ["a"]],
    ["In estate vado ___ Spagna.", "", "Latem jadę do Hiszpanii.", ["in"]],
    ["Sono ___ Varsavia, e tu?", "", "Jestem z Warszawy, a ty?", ["di"], "Pochodzenie z miasta: essere di (sono di Varsavia)."],
    ["Vengo ___ Cracovia.", "", "Przyjeżdżam z Krakowa.", ["da"], "venire da = przybywać skądś."],
    ["Vado al lavoro ___ macchina.", "", "Jeżdżę do pracy samochodem.", ["in"], "Środek transportu: in (in macchina, in treno, in autobus). Wyjątek: a piedi."],
    ["Vado a scuola ___ piedi.", "", "Chodzę do szkoły pieszo.", ["a"]],
    ["Vado ___ Firenze in treno.", "", "Jadę do Florencji pociągiem.", ["a"]],
    ["Esco ___ i miei amici.", "", "Wychodzę z przyjaciółmi.", ["con"]],
    ["Questo regalo è ___ te.", "", "Ten prezent jest dla ciebie.", ["per"]],
    ["Studio italiano ___ due anni.", "", "Uczę się włoskiego od dwóch lat.", ["da"], "Od jakiegoś czasu (i nadal): da + czas teraźniejszy."],
    ["Stasera resto ___ casa.", "", "Dziś wieczorem zostaję w domu.", ["a"], "a casa = w domu / do domu."],
    ["Lavoro ___ banca.", "", "Pracuję w banku.", ["in"]],
    ["Vado ___ farmacia.", "", "Idę do apteki.", ["in"], "Sklepy i miejsca na -ia: in farmacia, in pizzeria, in libreria."],
    ["Il libro è ___ Marco.", "", "Książka jest Marka.", ["di"]],
    ["A dicembre andiamo ___ montagna.", "", "W grudniu jedziemy w góry.", ["in"]],
    ["Vado ___ letto alle undici.", "", "Idę spać o jedenastej.", ["a"]],
    ["Ad agosto andiamo ___ vacanza.", "", "W sierpniu jedziemy na wakacje.", ["in"]],
    ["Stasera vado ___ Maria.", "", "Dziś wieczorem idę do Marii.", ["da"], "Do kogoś (do jego domu): da + osoba."],
    ["Sono ___ ufficio fino alle sei.", "", "Jestem w biurze do szóstej.", ["in"]],
    ["Ho comprato un regalo ___ mia madre.", "", "Kupiłem prezent dla mamy.", ["per"]],
    ["Parlo ___ Luca al telefono.", "", "Rozmawiam z Lucą przez telefon.", ["con"]],
    ["Il treno ___ Napoli parte alle otto.", "", "Pociąg do Neapolu odjeżdża o ósmej.", ["per"], "Kierunek pociągu, samolotu: per (il treno per Napoli)."],
    ["Parto ___ due giorni.", "", "Wyjeżdżam za dwa dni.", ["tra", "fra"], "tra / fra + czas = za (w przyszłości)."],
  ]);

  add("ce-ci-sono", "liczba_mnoga", [
    ["___ un bar qui vicino?", "", "Czy jest tu w pobliżu jakiś bar?", ["c'è"]],
    ["___ molte persone in piazza.", "", "Na placu jest dużo ludzi.", ["ci sono"]],
    ["In frigo ___ due bottiglie d'acqua.", "", "W lodówce są dwie butelki wody.", ["ci sono"]],
    ["Non ___ latte.", "", "Nie ma mleka.", ["c'è"]],
    ["___ un problema.", "", "Jest problem.", ["c'è"]],
    ["In classe ___ venti studenti.", "", "W klasie jest dwudziestu studentów.", ["ci sono"], "Polskie „jest dwudziestu” → po włosku liczba mnoga: ci sono."],
    ["Scusi, ___ una farmacia qui vicino?", "", "Przepraszam, czy jest tu w pobliżu apteka?", ["c'è"]],
    ["Nel mio quartiere ___ due supermercati.", "", "W mojej dzielnicy są dwa supermarkety.", ["ci sono"]],
    ["Oggi non ___ lezione.", "", "Dziś nie ma lekcji.", ["c'è"]],
    ["A Roma ___ tanti turisti.", "", "W Rzymie jest wielu turystów.", ["ci sono"]],
    ["Sul tavolo ___ le chiavi.", "", "Na stole są klucze.", ["ci sono"]],
    ["Al primo piano ___ il bagno.", "", "Na pierwszym piętrze jest łazienka.", ["c'è"]],
    ["___ qualcuno a casa?", "", "Czy ktoś jest w domu?", ["c'è"]],
    ["Quante persone ___ nella tua famiglia?", "", "Ile osób jest w twojej rodzinie?", ["ci sono"]],
    ["Nella mia città non ___ la metropolitana.", "", "W moim mieście nie ma metra.", ["c'è"]],
  ]);

  add("interrogativi", "nie_znam_slowa", [
    ["___ ti chiami?", "", "Jak się nazywasz?", ["come"]],
    ["___ abiti?", "", "Gdzie mieszkasz?", ["dove"]],
    ["___ anni hai?", "", "Ile masz lat?", ["quanti"], "quanti/quante zgadza się z rzeczownikiem: quanti anni, quante sorelle."],
    ["___ è quella ragazza?", "", "Kim jest ta dziewczyna?", ["chi"]],
    ["___ fai stasera?", "", "Co robisz dziś wieczorem?", ["che cosa", "cosa", "che"]],
    ["___ arrivi a Roma?", "", "Kiedy przyjeżdżasz do Rzymu?", ["quando"]],
    ["___ studi l'italiano?", "", "Dlaczego uczysz się włoskiego?", ["perché"], "perché = dlaczego i ponieważ. Akcent é."],
    ["___ costa questo libro?", "", "Ile kosztuje ta książka?", ["quanto"]],
    ["___ è il tuo colore preferito?", "", "Jaki jest twój ulubiony kolor?", ["qual"], "qual è – bez apostrofu."],
    ["Di ___ sei?", "", "Skąd jesteś?", ["dove"]],
    ["A ___ ora comincia il film?", "", "O której zaczyna się film?", ["che"]],
    ["___ stai?", "", "Jak się masz?", ["come"]],
    ["___ sorelle hai?", "", "Ile masz sióstr?", ["quante"]],
    ["___ lavori?", "", "Gdzie pracujesz?", ["dove"]],
    ["Con ___ vai al cinema?", "", "Z kim idziesz do kina?", ["chi"]],
    ["___ giorno è oggi?", "", "Jaki dziś dzień?", ["che"]],
    ["___ sono le tue scarpe?", "", "Które są twoje buty?", ["quali"]],
    ["___ ore sono?", "", "Która godzina?", ["che"]],
  ]);

  /* ------------------------------------------------------------ liczby */

  const UNITS = ["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci",
    "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove"];
  const TENS = ["", "", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"];

  function under100(n, compound) {
    if (n === 3 && compound) return "tré";
    if (n < 20) return UNITS[n];
    const ten = TENS[Math.floor(n / 10)];
    const unit = n % 10;
    if (!unit) return ten;
    if (unit === 1 || unit === 8) return ten.slice(0, -1) + UNITS[unit];
    if (unit === 3) return ten + "tré";
    return ten + UNITS[unit];
  }

  function under1000(n, compound) {
    if (n < 100) return under100(n, compound);
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    const head = hundreds === 1 ? "cento" : UNITS[hundreds] + "cento";
    if (!rest) return head;
    const tail = under100(rest, true);
    return /^(otto|ottanta)/.test(tail) && Math.floor(rest / 10) === 8 ? head.slice(0, -1) + tail : head + tail;
  }

  function numberWord(n) {
    if (n < 1000) return under1000(n, false);
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    const head = thousands === 1 ? "mille" : under1000(thousands, false) + "mila";
    return rest ? head + under1000(rest, true) : head;
  }

  function numberAnswers(n) {
    const main = numberWord(n);
    const out = [main];
    const alt = main.replace(/cent(?=ottanta)/g, "cento").replace(/centootto/g, "centotto");
    if (alt !== main) out.push(alt);
    return out;
  }

  /* ------------------------------------------------------------ godziny */

  function hour12(h) {
    const value = h % 12 === 0 ? 12 : h % 12;
    return value === 1 ? "una" : numberWord(value);
  }

  function timeAnswers(h, m) {
    const out = [];
    /* „meno”, „un quarto”, „mezza” tylko z zegarem 12-godzinnym; 24-godzinny tylko z minutami. */
    function head12(hour) {
      const value = hour % 24;
      if (value === 0) return ["è mezzanotte"];
      if (value === 12) return ["è mezzogiorno", "sono le dodici"];
      if (value % 12 === 1) return ["è l'una"];
      return ["sono le " + hour12(value)];
    }
    function head24(hour) {
      return hour > 12 ? ["sono le " + numberWord(hour)] : [];
    }
    function push(list, tail) {
      list.forEach(function (phrase) { out.push(tail ? phrase + " " + tail : phrase); });
    }
    const current = head12(h);
    const all = current.concat(head24(h));
    const next = head12(h + 1);
    if (m === 0) push(all, "");
    else if (m === 15) {
      push(current, "e un quarto");
      push(all, "e quindici");
    } else if (m === 30) {
      push(current, "e mezza");
      push(current, "e mezzo");
      push(all, "e trenta");
    } else if (m === 45) {
      push(next, "meno un quarto");
      push(all, "e quarantacinque");
      push(current, "e tre quarti");
    } else if (m >= 40) {
      push(next, "meno " + numberWord(60 - m));
      push(all, "e " + numberWord(m));
    } else {
      push(all, "e " + numberWord(m));
    }
    out.slice().forEach(function (phrase) {
      out.push(phrase.replace(/^(sono|è) /, ""));
    });
    return out;
  }

  const TOPICS = [
    {
      id: "art-det",
      title: "Rodzajnik określony",
      intro: "il przed spółgłoską, lo przed s + spółgłoska, z, ps, gn, y; l' przed samogłoską; la dla żeńskich. Liczba mnoga: il → i, lo/l' (m) → gli, la/l' (f) → le.",
    },
    {
      id: "art-indet",
      title: "Rodzajnik nieokreślony",
      intro: "un (męski, także przed samogłoską: un amico), uno (tam gdzie lo: uno studente), una (żeński), un' (żeński przed samogłoską: un'amica).",
    },
    {
      id: "plurale",
      title: "Liczba mnoga",
      intro: "-o → -i, -a → -e, -e → -i. Razem zmienia się rodzajnik. Wyrazy z akcentem na końcu i obce się nie zmieniają: la città → le città, il bar → i bar.",
    },
    {
      id: "accordo",
      title: "Zgoda przymiotnika",
      intro: "Przymiotnik ma rodzaj i liczbę rzeczownika: -o/-a/-i/-e. Przymiotniki na -e: jedna forma dla rodzajów, w mnogiej -i.",
    },
    {
      id: "possessivi",
      title: "Zaimki dzierżawcze",
      intro: "Zwykle z rodzajnikiem: la mia casa, i tuoi amici. Bez rodzajnika przy członku rodziny w liczbie pojedynczej: mia madre, suo padre (ale: i miei fratelli, il loro padre, la mia mamma).",
    },
    {
      id: "prep-articolate",
      title: "Przyimki ściągnięte",
      intro: "a, di, da, in, su łączą się z rodzajnikiem: al, allo, alla, all', ai, agli, alle; del…; dal…; nel…; sul… W nawiasie podany jest przyimek – dobierz rodzajnik.",
    },
    {
      id: "prep-semplici",
      title: "Przyimki proste",
      intro: "a + miasto, in + kraj; di = pochodzenie (sono di…), da = skąd / do kogoś / od kiedy; in + środek transportu; con = z kimś; per = dla, w kierunku; tra/fra = za (czas).",
    },
    {
      id: "ce-ci-sono",
      title: "C'è / ci sono",
      intro: "c'è + liczba pojedyncza (c'è un bar), ci sono + liczba mnoga (ci sono due bar). Przeczenie: non c'è, non ci sono.",
    },
    {
      id: "interrogativi",
      title: "Słowa pytające",
      intro: "chi (kto), che cosa / cosa (co), dove (gdzie), quando (kiedy), come (jak), perché (dlaczego), quanto/quanta/quanti/quante (ile), quale/quali (który), qual è.",
    },
    {
      id: "numeri",
      title: "Liczby słownie",
      intro: "ventuno, ventotto (bez samogłoski przed uno i otto), ventitré (akcent), cento, duecento, mille, duemila. Wszystko pisane razem.",
      generated: true,
    },
    {
      id: "orari",
      title: "Godziny",
      intro: "Che ore sono? – Sono le tre (e un quarto / e mezza / meno dieci). Jedna, południe, północ w liczbie pojedynczej: è l'una, è mezzogiorno, è mezzanotte.",
      generated: true,
    },
  ];

  const NUMBER_POOL = [];
  for (let n = 0; n <= 100; n += 1) NUMBER_POOL.push(n);
  [101, 103, 108, 110, 118, 150, 180, 200, 250, 333, 480, 500, 999, 1000, 1200, 1500, 1990, 2000, 2008, 2025, 2026, 2030].forEach(function (n) {
    NUMBER_POOL.push(n);
  });

  function generate(topic, count) {
    const out = [];
    const used = {};
    while (out.length < count) {
      if (topic === "numeri") {
        const n = NUMBER_POOL[Math.floor(Math.random() * NUMBER_POOL.length)];
        if (used[n]) continue;
        used[n] = true;
        out.push({
          id: "numeri:" + n,
          topic: "numeri",
          text: String(n),
          pl: "Napisz słownie po włosku.",
          answers: numberAnswers(n),
          type: "nie_znam_slowa",
        });
      } else {
        const h = Math.floor(Math.random() * 24);
        const m = [0, 0, 5, 10, 15, 20, 30, 30, 40, 45, 50][Math.floor(Math.random() * 11)];
        const key = h + ":" + m;
        if (used[key]) continue;
        used[key] = true;
        out.push({
          id: "orari:" + key,
          topic: "orari",
          text: "Che ore sono? " + h + ":" + (m < 10 ? "0" : "") + m,
          pl: "Odpowiedz pełnym zdaniem (sono le… / è l'una…).",
          answers: timeAnswers(h, m),
          type: "inne",
        });
      }
    }
    return out;
  }

  /* Samosprawdzenie: każda pozycja ma odpowiedź, liczby i godziny dają się wygenerować. */
  (function verify() {
    const ids = {};
    ITEMS.forEach(function (item) {
      if (ids[item.id]) throw new Error("Powtórzone id gramatyki: " + item.id);
      ids[item.id] = true;
      if (!item.answers.length || !item.text) throw new Error("Pusta pozycja: " + item.id);
    });
    const checks = { 21: "ventuno", 28: "ventotto", 33: "trentatré", 100: "cento", 108: "centootto", 180: "centottanta", 1990: "millenovecentonovanta", 2026: "duemilaventisei", 0: "zero", 17: "diciassette" };
    Object.keys(checks).forEach(function (n) {
      if (numberWord(Number(n)) !== checks[n]) throw new Error("Liczba " + n + ": " + numberWord(Number(n)));
    });
    if (timeAnswers(15, 30)[0] !== "sono le tre e mezza") throw new Error("Godzina 15:30: " + timeAnswers(15, 30)[0]);
    if (timeAnswers(13, 45)[0] !== "sono le due meno un quarto") throw new Error("Godzina 13:45");
    if (timeAnswers(1, 0)[0] !== "è l'una") throw new Error("Godzina 1:00");
  })();

  const api = { TOPICS: TOPICS, ITEMS: ITEMS, NOUNS: NOUNS, generate: generate, numberWord: numberWord, timeAnswers: timeAnswers };
  if (typeof window !== "undefined") window.GRAMMAR_DATA = api;
  if (typeof module !== "undefined") module.exports = api;
})();
