/* Dialogi A1 czytane przez syntezę mowy it-IT. q: [pytanie, opcje, indeks poprawnej, umiejętność]. */
(function () {
  const SKILLS = {
    liczby: "liczby i ceny",
    godziny: "godziny i dni",
    miejsca: "miejsca i kierunki",
    jedzenie: "jedzenie i zamawianie",
    osoby: "informacje o osobach",
    plany: "plany i spotkania",
    zakupy: "zakupy i opis",
  };

  const DIALOGUES = [
    {
      id: "bar",
      title: "Al bar",
      lines: [
        ["A", "Buongiorno! Cosa prende?"],
        ["B", "Un cappuccino e un cornetto alla crema, per favore."],
        ["A", "Altro?"],
        ["B", "Sì, anche una bottiglia d'acqua naturale."],
        ["A", "Allora, sono quattro euro e cinquanta."],
        ["B", "Ecco a lei. Grazie, arrivederci!"],
      ],
      q: [
        ["Che cosa beve il cliente?", ["un caffè", "un cappuccino", "un tè", "una birra"], 1, "jedzenie"],
        ["Che cornetto prende?", ["alla crema", "al cioccolato", "vuoto", "alla marmellata"], 0, "jedzenie"],
        ["Quanto paga?", ["3,50 €", "4,50 €", "5,40 €", "14,50 €"], 1, "liczby"],
      ],
    },
    {
      id: "stazione",
      title: "Alla stazione",
      lines: [
        ["A", "Scusi, a che ora parte il prossimo treno per Firenze?"],
        ["B", "Alle dieci e venti, dal binario sette."],
        ["A", "E quanto costa il biglietto?"],
        ["B", "Diciannove euro, solo andata."],
        ["A", "Va bene, un biglietto, per favore. Il treno arriva a Firenze a mezzogiorno?"],
        ["B", "No, arriva alle dodici e quaranta."],
      ],
      q: [
        ["A che ora parte il treno?", ["10:20", "10:30", "12:20", "7:20"], 0, "godziny"],
        ["Da quale binario parte?", ["2", "7", "10", "17"], 1, "liczby"],
        ["Quanto costa il biglietto?", ["9 €", "17 €", "19 €", "90 €"], 2, "liczby"],
        ["A che ora arriva a Firenze?", ["12:00", "12:40", "13:40", "10:40"], 1, "godziny"],
      ],
    },
    {
      id: "presentazioni",
      title: "Presentazioni",
      lines: [
        ["A", "Ciao, mi chiamo Giulia. E tu?"],
        ["B", "Io sono Tomasz. Sono polacco, di Cracovia."],
        ["A", "Piacere! Cosa fai a Roma?"],
        ["B", "Studio italiano all'università per stranieri. E tu, lavori?"],
        ["A", "Sì, sono infermiera. Lavoro in un ospedale vicino al centro."],
        ["B", "Che bello! Quanti anni hai?"],
        ["A", "Ventisei."],
      ],
      q: [
        ["Di dov'è Tomasz?", ["di Varsavia", "di Cracovia", "di Roma", "di Danzica"], 1, "osoby"],
        ["Che lavoro fa Giulia?", ["insegnante", "infermiera", "medico", "studentessa"], 1, "osoby"],
        ["Quanti anni ha Giulia?", ["22", "26", "36", "16"], 1, "liczby"],
      ],
    },
    {
      id: "telefono",
      title: "Al telefono",
      lines: [
        ["A", "Pronto, Marco? Sono Sara. Sei libero sabato sera?"],
        ["B", "Sabato no, lavoro fino alle nove. Domenica invece sono libero."],
        ["A", "Perfetto! Andiamo al cinema domenica?"],
        ["B", "Sì, volentieri. A che ora ci vediamo?"],
        ["A", "Alle sette, davanti al cinema Odeon."],
        ["B", "D'accordo, a domenica!"],
      ],
      q: [
        ["Perché Marco non è libero sabato?", ["deve studiare", "lavora", "è malato", "va dai nonni"], 1, "plany"],
        ["Quando vanno al cinema?", ["sabato", "venerdì", "domenica", "lunedì"], 2, "godziny"],
        ["Dove si vedono?", ["alla stazione", "davanti al cinema", "a casa di Sara", "al bar"], 1, "miejsca"],
      ],
    },
    {
      id: "negozio",
      title: "In un negozio",
      lines: [
        ["A", "Buongiorno, posso aiutarla?"],
        ["B", "Sì, cerco una maglietta blu, taglia media."],
        ["A", "Ecco, questa costa venticinque euro. Vuole provarla?"],
        ["B", "Sì, grazie. È un po' piccola. Avete la taglia grande?"],
        ["A", "Sì, ma solo in nero."],
        ["B", "Va bene, prendo quella nera."],
      ],
      q: [
        ["Che cosa cerca il cliente?", ["dei pantaloni", "una maglietta", "delle scarpe", "una giacca"], 1, "zakupy"],
        ["Quanto costa?", ["15 €", "25 €", "35 €", "52 €"], 1, "liczby"],
        ["Di che colore la compra alla fine?", ["blu", "bianca", "nera", "rossa"], 2, "zakupy"],
      ],
    },
    {
      id: "strada",
      title: "Chiedere la strada",
      lines: [
        ["A", "Scusi, dov'è la farmacia?"],
        ["B", "È vicino. Vada dritto fino al semaforo, poi giri a destra."],
        ["A", "A destra al semaforo… e poi?"],
        ["B", "La farmacia è a sinistra, accanto alla banca."],
        ["A", "Grazie mille!"],
        ["B", "Prego."],
      ],
      q: [
        ["Che cosa cerca la persona?", ["la banca", "la stazione", "la farmacia", "l'ospedale"], 2, "miejsca"],
        ["Dove gira al semaforo?", ["a sinistra", "a destra", "sempre dritto", "torna indietro"], 1, "miejsca"],
        ["Accanto a che cosa è la farmacia?", ["alla posta", "alla banca", "al supermercato", "alla chiesa"], 1, "miejsca"],
      ],
    },
    {
      id: "giornata",
      title: "La giornata di Luca",
      lines: [
        ["A", "Ciao, sono Luca. La mattina mi sveglio alle sette."],
        ["A", "Faccio colazione con un caffè e un po' di pane."],
        ["A", "Alle otto prendo l'autobus e vado in ufficio. Lavoro fino alle cinque."],
        ["A", "La sera cucino, guardo la televisione e vado a letto alle undici."],
        ["A", "Il sabato gioco a calcio con gli amici."],
      ],
      q: [
        ["A che ora si sveglia Luca?", ["alle sei", "alle sette", "alle otto", "alle undici"], 1, "godziny"],
        ["Come va in ufficio?", ["in macchina", "a piedi", "in autobus", "in bicicletta"], 2, "miejsca"],
        ["Che cosa fa il sabato?", ["lavora", "gioca a calcio", "va al cinema", "cucina"], 1, "plany"],
      ],
    },
    {
      id: "ristorante",
      title: "Al ristorante",
      lines: [
        ["A", "Buonasera, avete prenotato?"],
        ["B", "Sì, un tavolo per tre, a nome Rossi."],
        ["A", "Prego, da questa parte. Ecco il menù."],
        ["B", "Grazie. Per primo prendiamo due spaghetti al pomodoro e un risotto ai funghi."],
        ["A", "E da bere?"],
        ["B", "Una bottiglia di vino rosso e acqua frizzante."],
      ],
      q: [
        ["Per quante persone è il tavolo?", ["due", "tre", "quattro", "cinque"], 1, "liczby"],
        ["Che risotto ordinano?", ["ai funghi", "al pesce", "alla milanese", "agli spinaci"], 0, "jedzenie"],
        ["Che vino prendono?", ["bianco", "rosso", "rosato", "nessuno"], 1, "jedzenie"],
      ],
    },
    {
      id: "meteo",
      title: "Il tempo e il fine settimana",
      lines: [
        ["A", "Che tempo fa domani?"],
        ["B", "Secondo il meteo, domani piove tutto il giorno."],
        ["A", "Peccato! Volevo andare al mare."],
        ["B", "Puoi andare domenica: fa bel tempo e ci sono ventotto gradi."],
        ["A", "Ottima idea! Vieni anche tu?"],
        ["B", "Sì, perché no!"],
      ],
      q: [
        ["Che tempo fa domani?", ["c'è il sole", "piove", "nevica", "c'è vento"], 1, "plany"],
        ["Quanti gradi ci sono domenica?", ["18", "24", "28", "38"], 2, "liczby"],
        ["Dove vuole andare?", ["in montagna", "al mare", "al lago", "in città"], 1, "miejsca"],
      ],
    },
    {
      id: "casa",
      title: "Cerco casa",
      lines: [
        ["A", "Buongiorno, chiamo per l'appartamento in via Garibaldi."],
        ["B", "Sì, è ancora libero. Ha due camere, una cucina e un bagno."],
        ["A", "A che piano è?"],
        ["B", "Al terzo piano, ma c'è l'ascensore."],
        ["A", "E quanto costa al mese?"],
        ["B", "Seicentocinquanta euro, spese comprese."],
      ],
      q: [
        ["Quante camere ha l'appartamento?", ["una", "due", "tre", "quattro"], 1, "liczby"],
        ["A che piano è?", ["al primo", "al secondo", "al terzo", "al quarto"], 2, "liczby"],
        ["Quanto costa al mese?", ["560 €", "600 €", "650 €", "750 €"], 2, "liczby"],
      ],
    },
    {
      id: "medico",
      title: "Dal medico",
      lines: [
        ["A", "Buongiorno, dottore. Non sto bene: ho mal di testa e la febbre."],
        ["B", "Da quanto tempo?"],
        ["A", "Da due giorni."],
        ["B", "Allora deve riposare e bere molta acqua. Prenda questa medicina tre volte al giorno."],
        ["A", "Posso andare al lavoro?"],
        ["B", "No, resti a casa fino a venerdì."],
      ],
      q: [
        ["Che problema ha il paziente?", ["mal di denti", "mal di testa e febbre", "mal di pancia", "la tosse"], 1, "osoby"],
        ["Da quanto tempo sta male?", ["da un giorno", "da due giorni", "da una settimana", "da ieri sera"], 1, "godziny"],
        ["Fino a quando resta a casa?", ["fino a lunedì", "fino a mercoledì", "fino a venerdì", "fino a domenica"], 2, "godziny"],
      ],
    },
  ];

  DIALOGUES.forEach(function (dialogue) {
    dialogue.q.forEach(function (question) {
      if (!question[1][question[2]]) throw new Error("Zła odpowiedź w dialogu " + dialogue.id);
      if (!SKILLS[question[3]]) throw new Error("Nieznana umiejętność: " + question[3]);
    });
  });

  const api = { DIALOGUES: DIALOGUES, SKILLS: SKILLS };
  if (typeof window !== "undefined") window.LISTENING_DATA = api;
  if (typeof module !== "undefined") module.exports = api;
})();
