/* Czytanie A1 (krótkie teksty użytkowe) i zadania pisemne jak na egzaminie. q: [pytanie, opcje, indeks poprawnej, umiejętność]. */
(function () {
  const VF = ["vero", "falso"];

  const SKILLS = {
    miejsca: "miejsca",
    liczby: "liczby i ceny",
    czas: "daty i godziny",
    szczegoly: "szczegóły w tekście",
    cel: "cel tekstu",
    osoby: "informacje o osobach",
  };

  const TEXTS = [
    {
      id: "mail-lucia",
      title: "Una mail da Lucia",
      kind: "mail",
      text:
        "Ciao Kasia!\nCome stai? Io sto bene. Sono a Napoli da due settimane con la mia famiglia. Abitiamo in un piccolo appartamento vicino al mare. " +
        "La mattina vado in spiaggia con mio fratello Paolo, il pomeriggio visitiamo la città. Ieri abbiamo mangiato la pizza più buona del mondo! " +
        "Torniamo a Milano sabato prossimo. Vuoi venire a cena da noi domenica sera?\nUn abbraccio,\nLucia",
      q: [
        ["Dov'è Lucia adesso?", ["a Milano", "a Napoli", "a Roma", "a Cracovia"], 1, "miejsca"],
        ["Da quanto tempo è lì?", ["da due giorni", "da una settimana", "da due settimane", "da un mese"], 2, "czas"],
        ["Lucia va in spiaggia con suo fratello.", VF, 0, "szczegoly"],
        ["Perché Lucia scrive a Kasia?", ["per invitarla a cena", "per chiederle un favore", "per dire che è malata", "perché cerca casa"], 0, "cel"],
      ],
    },
    {
      id: "affittasi",
      title: "Affittasi",
      kind: "annuncio",
      text:
        "AFFITTASI a Bologna, zona università.\nAppartamento al secondo piano: due camere da letto, soggiorno, cucina e bagno. Balcone. Non c'è l'ascensore.\n" +
        "Ideale per studenti. 700 euro al mese + spese. Libero dal 1° settembre. Niente animali.\nTelefonare a Marta: 333 456 7890 (dopo le 18).",
      q: [
        ["Quante camere da letto ci sono?", ["una", "due", "tre", "quattro"], 1, "liczby"],
        ["L'appartamento ha l'ascensore.", VF, 1, "szczegoly"],
        ["Da quando è libero?", ["da luglio", "da agosto", "da settembre", "da ottobre"], 2, "czas"],
        ["Quando si può telefonare a Marta?", ["la mattina", "a pranzo", "dopo le sei di sera", "solo il sabato"], 2, "czas"],
      ],
    },
    {
      id: "museo",
      title: "Museo Civico",
      kind: "avviso",
      text:
        "MUSEO CIVICO\nOrario: dal martedì alla domenica, 9:00–19:00. Lunedì chiuso.\n" +
        "Biglietto intero: 10 €. Ridotto (studenti e over 65): 6 €. Bambini sotto i 6 anni: gratis.\n" +
        "La prima domenica del mese l'ingresso è gratuito per tutti.\nNon è permesso fare foto con il flash.",
      q: [
        ["Il museo è aperto il lunedì.", VF, 1, "czas"],
        ["Quanto paga uno studente?", ["niente", "6 €", "10 €", "16 €"], 1, "liczby"],
        ["Quando l'ingresso è gratis per tutti?", ["ogni domenica", "la prima domenica del mese", "il martedì", "mai"], 1, "czas"],
        ["Che cosa non si può fare?", ["entrare con lo zaino", "fare foto con il flash", "parlare", "mangiare al bar"], 1, "szczegoly"],
      ],
    },
    {
      id: "pizzeria",
      title: "Pizzeria Da Gino",
      kind: "menù",
      text:
        "PIZZERIA DA GINO – Menù\nPizze: Margherita 7 € · Marinara 6 € · Diavola (salame piccante) 8,50 € · Quattro formaggi 9 €\n" +
        "Bevande: acqua 2 € · birra 4 € · Coca-Cola 3 €\nDolci: tiramisù 5 €\n" +
        "Aperto tutti i giorni dalle 19 alle 24, chiuso il mercoledì. Pizza anche da asporto!",
      q: [
        ["Quanto costa la pizza Diavola?", ["7 €", "8,50 €", "9 €", "6 €"], 1, "liczby"],
        ["Che cosa c'è sulla pizza Diavola?", ["funghi", "salame piccante", "pesce", "verdure"], 1, "szczegoly"],
        ["La pizzeria è aperta a pranzo.", VF, 1, "czas"],
        ["In quale giorno è chiusa?", ["lunedì", "mercoledì", "venerdì", "domenica"], 1, "czas"],
      ],
    },
    {
      id: "messaggio",
      title: "Un messaggio di Paolo",
      kind: "SMS",
      text:
        "Ciao Giulia, scusa ma oggi non posso venire alla lezione di yoga alle sei: devo lavorare fino a tardi. " +
        "Possiamo andare domani alla stessa ora? Dopo la lezione ti offro un aperitivo al bar in piazza. Rispondimi quando puoi! Paolo",
      q: [
        ["Perché Paolo non va a yoga oggi?", ["è malato", "deve lavorare", "è in vacanza", "non ha soldi"], 1, "szczegoly"],
        ["Quando vuole andare?", ["stasera alle otto", "domani alle sei", "sabato mattina", "la settimana prossima"], 1, "czas"],
        ["Dopo la lezione Paolo vuole andare al cinema.", VF, 1, "szczegoly"],
        ["Perché Paolo scrive?", ["per cambiare appuntamento", "per chiedere scusa a un collega", "per prenotare un tavolo", "per salutare"], 0, "cel"],
      ],
    },
    {
      id: "famiglia",
      title: "La famiglia di Marco",
      kind: "presentazione",
      text:
        "Mi chiamo Marco e ho trentaquattro anni. Sono di Torino, ma abito a Verona con mia moglie Elena e i nostri due figli, Luca e Sofia. " +
        "Luca ha otto anni e va a scuola; Sofia ha tre anni. Io faccio il cuoco in un ristorante del centro, Elena è insegnante di inglese. " +
        "Nel tempo libero andiamo in montagna o in bicicletta al lago di Garda.",
      q: [
        ["Dove abita Marco?", ["a Torino", "a Verona", "a Venezia", "sul lago di Garda"], 1, "miejsca"],
        ["Quanti figli ha?", ["uno", "due", "tre", "nessuno"], 1, "osoby"],
        ["Che lavoro fa Marco?", ["insegnante", "medico", "cuoco", "cameriere"], 2, "osoby"],
        ["Elena insegna italiano.", VF, 1, "osoby"],
      ],
    },
    {
      id: "cartolina",
      title: "Cartolina dalla Sicilia",
      kind: "cartolina",
      text:
        "Cari nonni,\nsaluti da Palermo! Qui fa molto caldo: ci sono trentatré gradi e il cielo è sempre azzurro. " +
        "Il nostro albergo è piccolo ma molto carino, a cinque minuti dal mare. Oggi abbiamo visitato il mercato e domani prendiamo il treno per Cefalù. " +
        "Il cibo è fantastico: ho già mangiato dieci arancini!\nBaci, Anna e Piotr",
      q: [
        ["Che tempo fa a Palermo?", ["piove", "fa freddo", "fa molto caldo", "c'è vento"], 2, "szczegoly"],
        ["Quanto è lontano il mare dall'albergo?", ["5 minuti", "15 minuti", "mezz'ora", "un'ora"], 0, "liczby"],
        ["Come vanno a Cefalù?", ["in macchina", "in autobus", "in treno", "in nave"], 2, "szczegoly"],
        ["Anna e Piotr scrivono ai genitori.", VF, 1, "osoby"],
      ],
    },
    {
      id: "corso",
      title: "Corso di italiano",
      kind: "annuncio",
      text:
        "SCUOLA LINGUA VIVA – Corsi di italiano per stranieri\nLivello A1: lunedì e giovedì, dalle 18:30 alle 20:00. Inizio: 7 ottobre. Durata: 10 settimane.\n" +
        "Prezzo: 280 € (libro compreso). Massimo 12 studenti per classe.\n" +
        "Iscrizioni in segreteria, dal lunedì al venerdì, 10:00–13:00, o sul sito della scuola.",
      q: [
        ["In quali giorni ci sono le lezioni A1?", ["martedì e venerdì", "lunedì e giovedì", "solo il sabato", "tutti i giorni"], 1, "czas"],
        ["Quanto dura il corso?", ["7 settimane", "10 settimane", "12 settimane", "un anno"], 1, "czas"],
        ["Il libro costa in più.", VF, 1, "liczby"],
        ["Quanti studenti al massimo ci sono in una classe?", ["10", "12", "18", "20"], 1, "liczby"],
      ],
    },
    {
      id: "sciopero",
      title: "Avviso ai viaggiatori",
      kind: "avviso",
      text:
        "AVVISO AI VIAGGIATORI\nVenerdì 15 novembre, dalle 9:00 alle 17:00, c'è uno sciopero dei treni regionali. I treni Frecciarossa viaggiano regolarmente. " +
        "Per i treni regionali delle 6:00 e delle 7:30 non ci sono cambiamenti.\nPer informazioni: biglietteria o numero verde 800 892 021. Ci scusiamo per il disagio.",
      q: [
        ["Che cosa succede venerdì?", ["una festa", "uno sciopero", "un concerto", "lavori in stazione"], 1, "cel"],
        ["Il treno regionale delle 7:30 parte normalmente.", VF, 0, "czas"],
        ["Quali treni viaggiano regolarmente tutto il giorno?", ["i regionali", "i Frecciarossa", "nessuno", "solo i treni della sera"], 1, "szczegoly"],
      ],
    },
    {
      id: "siena",
      title: "La mia città",
      kind: "blog",
      text:
        "Abito a Siena, una città piccola ma molto bella in Toscana. Nel centro storico non ci sono macchine, quindi vado dappertutto a piedi. " +
        "La mia piazza preferita è Piazza del Campo: lì, d'estate, c'è il Palio, una famosa corsa di cavalli. " +
        "Siena è vicina a Firenze: in autobus ci vuole un'ora e un quarto. L'unico problema? Gli affitti sono cari e ci sono molti turisti.",
      q: [
        ["In quale regione è Siena?", ["Lombardia", "Toscana", "Sicilia", "Veneto"], 1, "miejsca"],
        ["Come si muove l'autore nel centro?", ["in macchina", "in autobus", "a piedi", "in bicicletta"], 2, "szczegoly"],
        ["Che cos'è il Palio?", ["un piatto tipico", "una corsa di cavalli", "un museo", "una chiesa"], 1, "szczegoly"],
        ["Quanto tempo ci vuole in autobus per Firenze?", ["30 minuti", "45 minuti", "un'ora e un quarto", "due ore"], 2, "czas"],
      ],
    },
  ];

  const TASKS = [
    {
      id: "presentati",
      title: "Mail do nowej koleżanki",
      prompt: "Twoja nowa koleżanka z Włoch, Chiara, napisała do Ciebie. Odpisz jej (40–60 słów).",
      points: ["przedstaw się (imię, wiek, skąd jesteś)", "opisz krótko swoją rodzinę", "zapytaj o jej hobby"],
      register: "nieformalny",
    },
    {
      id: "festa",
      title: "Zaproszenie na urodziny",
      prompt: "Zaproś przyjaciela na swoje urodziny (40–60 słów).",
      points: ["napisz, kiedy jest impreza (dzień i godzina)", "napisz, gdzie", "poproś, żeby coś przyniósł"],
      register: "nieformalny",
    },
    {
      id: "giornata",
      title: "Mój dzień",
      prompt: "Opisz swój typowy dzień w tygodniu (40–60 słów).",
      points: ["o której wstajesz i co jesz na śniadanie", "co robisz rano i po południu", "co robisz wieczorem"],
      register: "nieformalny",
    },
    {
      id: "cartolina",
      title: "Pocztówka z wakacji",
      prompt: "Jesteś na wakacjach. Napisz pocztówkę do znajomego (40–60 słów).",
      points: ["gdzie jesteś i z kim", "jaka jest pogoda", "co robiłeś wczoraj (passato prossimo)"],
      register: "nieformalny",
    },
    {
      id: "annuncio",
      title: "Odpowiedź na ogłoszenie",
      prompt: "Widziałeś ogłoszenie o mieszkaniu do wynajęcia. Napisz mail do właściciela (40–60 słów).",
      points: ["przedstaw się i napisz, dlaczego piszesz", "zapytaj o cenę i piętro", "zapytaj, kiedy można zobaczyć mieszkanie"],
      register: "formalny (Lei)",
    },
    {
      id: "scusa",
      title: "Odwołanie spotkania",
      prompt: "Nie możesz przyjść na spotkanie z koleżanką. Napisz do niej wiadomość (40–60 słów).",
      points: ["przeproś i napisz, dlaczego nie możesz", "zaproponuj inny dzień i godzinę", "zaproponuj, co możecie razem zrobić"],
      register: "nieformalny",
    },
    {
      id: "citta",
      title: "Moje miasto",
      prompt: "Opisz swoje miasto dla włoskiego kolegi, który chce Cię odwiedzić (40–60 słów).",
      points: ["gdzie leży i czy jest duże", "co jest w nim ciekawego (c'è / ci sono)", "co możecie razem zrobić"],
      register: "nieformalny",
    },
    {
      id: "weekend",
      title: "Zeszły weekend",
      prompt: "Napisz do przyjaciela, co robiłeś w zeszły weekend (40–60 słów).",
      points: ["dokąd poszedłeś / pojechałeś i z kim", "co jedliście albo co widzieliście", "czy Ci się podobało i dlaczego"],
      register: "nieformalny",
    },
  ];

  TEXTS.forEach(function (text) {
    text.q.forEach(function (question) {
      if (!question[1][question[2]]) throw new Error("Zła odpowiedź w tekście " + text.id);
      if (!SKILLS[question[3]]) throw new Error("Nieznana umiejętność: " + question[3]);
    });
  });

  const api = { TEXTS: TEXTS, TASKS: TASKS, SKILLS: SKILLS };
  if (typeof window !== "undefined") window.READING_DATA = api;
  if (typeof module !== "undefined") module.exports = api;
})();
