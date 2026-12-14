/* Kilka sytuacji na czasownik. Osoba i zdanie się zmieniają, więc nie wystarczy jedna zapamiętana odpowiedź. */
(function (root, factory) {
  const data = root && root.VERB_DATA ? root.VERB_DATA : require("./verbs.js");
  const api = factory(data);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.SENTENCE_DATA = api;
})(typeof window !== "undefined" ? window : globalThis, function (DATA) {
  function six(io, tu, lui, noi, voi, loro) {
    return [
      { personId: "io", pl: io, before: "Io" },
      { personId: "tu", pl: tu, before: "Tu" },
      { personId: "lui", pl: lui, before: "Lui" },
      { personId: "noi", pl: noi, before: "Noi" },
      { personId: "voi", pl: voi, before: "Voi" },
      { personId: "loro", pl: loro, before: "Loro" },
    ];
  }

  function scene(verbId, key, after, io, tu, lui, noi, voi, loro) {
    return { verbId: verbId, id: key, after: after, slots: six(io, tu, lui, noi, voi, loro) };
  }

  const FRAMES = [
    { verbId: "essere", after: "a casa.", slots: six(
      "Ja jestem w domu.", "Ty jesteś w domu.", "On jest w domu.",
      "My jesteśmy w domu.", "Wy jesteście w domu.", "Oni są w domu."
    ) },
    { verbId: "avere", after: "tempo.", slots: six(
      "Ja mam czas.", "Ty masz czas.", "On ma czas.",
      "My mamy czas.", "Wy macie czas.", "Oni mają czas."
    ) },
    { verbId: "parlare", after: "con Anna.", slots: six(
      "Ja rozmawiam z Anną.", "Ty rozmawiasz z Anną.", "On rozmawia z Anną.",
      "My rozmawiamy z Anną.", "Wy rozmawiacie z Anną.", "Oni rozmawiają z Anną."
    ) },
    { verbId: "abitare", after: "a Roma.", slots: six(
      "Ja mieszkam w Rzymie.", "Ty mieszkasz w Rzymie.", "On mieszka w Rzymie.",
      "My mieszkamy w Rzymie.", "Wy mieszkacie w Rzymie.", "Oni mieszkają w Rzymie."
    ) },
    { verbId: "lavorare", after: "in ufficio.", slots: six(
      "Ja pracuję w biurze.", "Ty pracujesz w biurze.", "On pracuje w biurze.",
      "My pracujemy w biurze.", "Wy pracujecie w biurze.", "Oni pracują w biurze."
    ) },
    { verbId: "ascoltare", after: "la musica.", slots: six(
      "Ja słucham muzyki.", "Ty słuchasz muzyki.", "On słucha muzyki.",
      "My słuchamy muzyki.", "Wy słuchacie muzyki.", "Oni słuchają muzyki."
    ) },
    { verbId: "arrivare", after: "alle otto.", slots: six(
      "Ja przyjeżdżam o ósmej.", "Ty przyjeżdżasz o ósmej.", "On przyjeżdża o ósmej.",
      "My przyjeżdżamy o ósmej.", "Wy przyjeżdżacie o ósmej.", "Oni przyjeżdżają o ósmej."
    ) },
    { verbId: "chiamare", after: "la mamma.", slots: six(
      "Ja dzwonię do mamy.", "Ty dzwonisz do mamy.", "On dzwoni do mamy.",
      "My dzwonimy do mamy.", "Wy dzwonicie do mamy.", "Oni dzwonią do mamy."
    ) },
    { verbId: "comprare", after: "il pane.", slots: six(
      "Ja kupuję chleb.", "Ty kupujesz chleb.", "On kupuje chleb.",
      "My kupujemy chleb.", "Wy kupujecie chleb.", "Oni kupują chleb."
    ) },
    { verbId: "giocare", after: "a tennis.", slots: six(
      "Ja gram w tenisa.", "Ty grasz w tenisa.", "On gra w tenisa.",
      "My gramy w tenisa.", "Wy gracie w tenisa.", "Oni grają w tenisa."
    ) },
    { verbId: "pensare", after: "alle vacanze.", slots: six(
      "Ja myślę o wakacjach.", "Ty myślisz o wakacjach.", "On myśli o wakacjach.",
      "My myślimy o wakacjach.", "Wy myślicie o wakacjach.", "Oni myślą o wakacjach."
    ) },
    { verbId: "andare", after: "a scuola.", slots: six(
      "Ja idę do szkoły.", "Ty idziesz do szkoły.", "On idzie do szkoły.",
      "My idziemy do szkoły.", "Wy idziecie do szkoły.", "Oni idą do szkoły."
    ) },
    { verbId: "fare", after: "una foto.", slots: six(
      "Ja robię zdjęcie.", "Ty robisz zdjęcie.", "On robi zdjęcie.",
      "My robimy zdjęcie.", "Wy robicie zdjęcie.", "Oni robią zdjęcie."
    ) },
    { verbId: "stare", after: "bene.", slots: six(
      "Ja mam się dobrze.", "Ty masz się dobrze.", "On ma się dobrze.",
      "My mamy się dobrze.", "Wy macie się dobrze.", "Oni mają się dobrze."
    ) },
    { verbId: "mangiare", after: "la pizza.", slots: six(
      "Ja jem pizzę.", "Ty jesz pizzę.", "On je pizzę.",
      "My jemy pizzę.", "Wy jecie pizzę.", "Oni jedzą pizzę."
    ) },
    { verbId: "cominciare", after: "la lezione.", slots: six(
      "Ja zaczynam lekcję.", "Ty zaczynasz lekcję.", "On zaczyna lekcję.",
      "My zaczynamy lekcję.", "Wy zaczynacie lekcję.", "Oni zaczynają lekcję."
    ) },
    { verbId: "pagare", after: "il conto.", slots: six(
      "Ja płacę rachunek.", "Ty płacisz rachunek.", "On płaci rachunek.",
      "My płacimy rachunek.", "Wy płacicie rachunek.", "Oni płacą rachunek."
    ) },
    { verbId: "cercare", after: "le chiavi.", slots: six(
      "Ja szukam kluczy.", "Ty szukasz kluczy.", "On szuka kluczy.",
      "My szukamy kluczy.", "Wy szukacie kluczy.", "Oni szukają kluczy."
    ) },
    { verbId: "studiare", after: "l'italiano.", slots: six(
      "Ja uczę się włoskiego.", "Ty uczysz się włoskiego.", "On uczy się włoskiego.",
      "My uczymy się włoskiego.", "Wy uczycie się włoskiego.", "Oni uczą się włoskiego."
    ) },
    { verbId: "prendere", after: "l'autobus.", slots: six(
      "Ja biorę autobus.", "Ty bierzesz autobus.", "On bierze autobus.",
      "My bierzemy autobus.", "Wy bierzecie autobus.", "Oni biorą autobus."
    ) },
    { verbId: "leggere", after: "un libro.", slots: six(
      "Ja czytam książkę.", "Ty czytasz książkę.", "On czyta książkę.",
      "My czytamy książkę.", "Wy czytacie książkę.", "Oni czytają książkę."
    ) },
    { verbId: "scrivere", after: "una mail.", slots: six(
      "Ja piszę maila.", "Ty piszesz maila.", "On pisze maila.",
      "My piszemy maila.", "Wy piszecie maila.", "Oni piszą maila."
    ) },
    { verbId: "vivere", after: "in Polonia.", slots: six(
      "Ja żyję w Polsce.", "Ty żyjesz w Polsce.", "On żyje w Polsce.",
      "My żyjemy w Polsce.", "Wy żyjecie w Polsce.", "Oni żyją w Polsce."
    ) },
    { verbId: "mettere", after: "il cappotto.", slots: six(
      "Ja wkładam płaszcz.", "Ty wkładasz płaszcz.", "On wkłada płaszcz.",
      "My wkładamy płaszcz.", "Wy wkładacie płaszcz.", "Oni wkładają płaszcz."
    ) },
    { verbId: "vedere", after: "il mare.", slots: six(
      "Ja widzę morze.", "Ty widzisz morze.", "On widzi morze.",
      "My widzimy morze.", "Wy widzicie morze.", "Oni widzą morze."
    ) },
    { verbId: "chiudere", after: "la porta.", slots: six(
      "Ja zamykam drzwi.", "Ty zamykasz drzwi.", "On zamyka drzwi.",
      "My zamykamy drzwi.", "Wy zamykacie drzwi.", "Oni zamykają drzwi."
    ) },
    { verbId: "conoscere", after: "Roma.", slots: six(
      "Ja znam Rzym.", "Ty znasz Rzym.", "On zna Rzym.",
      "My znamy Rzym.", "Wy znacie Rzym.", "Oni znają Rzym."
    ) },
    { verbId: "dormire", after: "bene.", slots: six(
      "Ja śpię dobrze.", "Ty śpisz dobrze.", "On śpi dobrze.",
      "My śpimy dobrze.", "Wy śpicie dobrze.", "Oni śpią dobrze."
    ) },
    { verbId: "partire", after: "domani.", slots: six(
      "Ja wyjeżdżam jutro.", "Ty wyjeżdżasz jutro.", "On wyjeżdża jutro.",
      "My wyjeżdżamy jutro.", "Wy wyjeżdżacie jutro.", "Oni wyjeżdżają jutro."
    ) },
    { verbId: "aprire", after: "la finestra.", slots: six(
      "Ja otwieram okno.", "Ty otwierasz okno.", "On otwiera okno.",
      "My otwieramy okno.", "Wy otwieracie okno.", "Oni otwierają okno."
    ) },
    { verbId: "sentire", after: "un rumore.", slots: six(
      "Ja słyszę hałas.", "Ty słyszysz hałas.", "On słyszy hałas.",
      "My słyszymy hałas.", "Wy słyszycie hałas.", "Oni słyszą hałas."
    ) },
    { verbId: "finire", after: "il lavoro.", slots: six(
      "Ja kończę pracę.", "Ty kończysz pracę.", "On kończy pracę.",
      "My kończymy pracę.", "Wy kończycie pracę.", "Oni kończą pracę."
    ) },
    { verbId: "capire", after: "la domanda.", slots: six(
      "Ja rozumiem pytanie.", "Ty rozumiesz pytanie.", "On rozumie pytanie.",
      "My rozumiemy pytanie.", "Wy rozumiecie pytanie.", "Oni rozumieją pytanie."
    ) },
    { verbId: "preferire", after: "la pasta.", slots: six(
      "Ja wolę pastę.", "Ty wolisz pastę.", "On woli pastę.",
      "My wolimy pastę.", "Wy wolicie pastę.", "Oni wolą pastę."
    ) },
    { verbId: "pulire", after: "la cucina.", slots: six(
      "Ja sprzątam kuchnię.", "Ty sprzątasz kuchnię.", "On sprząta kuchnię.",
      "My sprzątamy kuchnię.", "Wy sprzątacie kuchnię.", "Oni sprzątają kuchnię."
    ) },
    { verbId: "dovere", after: "andare.", slots: six(
      "Ja muszę iść.", "Ty musisz iść.", "On musi iść.",
      "My musimy iść.", "Wy musicie iść.", "Oni muszą iść."
    ) },
    { verbId: "potere", after: "aiutare.", slots: six(
      "Ja mogę pomóc.", "Ty możesz pomóc.", "On może pomóc.",
      "My możemy pomóc.", "Wy możecie pomóc.", "Oni mogą pomóc."
    ) },
    { verbId: "volere", after: "un gelato.", slots: six(
      "Ja chcę lody.", "Ty chcesz lody.", "On chce lody.",
      "My chcemy lody.", "Wy chcecie lody.", "Oni chcą lody."
    ) },
    { verbId: "dare", after: "un regalo.", slots: six(
      "Ja daję prezent.", "Ty dajesz prezent.", "On daje prezent.",
      "My dajemy prezent.", "Wy dajecie prezent.", "Oni dają prezent."
    ) },
    { verbId: "dire", after: "di no.", slots: six(
      "Ja mówię, że nie.", "Ty mówisz, że nie.", "On mówi, że nie.",
      "My mówimy, że nie.", "Wy mówicie, że nie.", "Oni mówią, że nie."
    ) },
    { verbId: "bere", after: "l'acqua.", slots: six(
      "Ja piję wodę.", "Ty pijesz wodę.", "On pije wodę.",
      "My pijemy wodę.", "Wy pijecie wodę.", "Oni piją wodę."
    ) },
    { verbId: "uscire", after: "di casa.", slots: six(
      "Ja wychodzę z domu.", "Ty wychodzisz z domu.", "On wychodzi z domu.",
      "My wychodzimy z domu.", "Wy wychodzicie z domu.", "Oni wychodzą z domu."
    ) },
    { verbId: "venire", after: "a cena.", slots: six(
      "Ja przychodzę na kolację.", "Ty przychodzisz na kolację.", "On przychodzi na kolację.",
      "My przychodzimy na kolację.", "Wy przychodzicie na kolację.", "Oni przychodzą na kolację."
    ) },
    { verbId: "sapere", after: "nuotare.", slots: six(
      "Ja umiem pływać.", "Ty umiesz pływać.", "On umie pływać.",
      "My umiemy pływać.", "Wy umiecie pływać.", "Oni umieją pływać."
    ) },
    {
      verbId: "chiamarsi",
      after: "Marco.",
      slots: [
        { personId: "io", pl: "Ja nazywam się Marco.", before: "Io" },
        { personId: "tu", pl: "Ty nazywasz się Marco.", before: "Tu" },
        { personId: "lui", pl: "On nazywa się Marco.", before: "Lui" },
        { personId: "noi", pl: "My nazywamy się Rossi.", before: "Noi", after: "Rossi." },
        { personId: "voi", pl: "Wy nazywacie się Rossi.", before: "Voi", after: "Rossi." },
        { personId: "loro", pl: "Oni nazywają się Rossi.", before: "Loro", after: "Rossi." },
      ],
    },
    {
      verbId: "piacere",
      after: "questo film.",
      slots: [
        { personId: "io-sg", pl: "Podoba mi się ten film.", before: "" },
        { personId: "tu-sg", pl: "Podoba ci się ten film.", before: "" },
        { personId: "lui-sg", pl: "Podoba mu się ten film.", before: "" },
        { personId: "lei-sg", pl: "Podoba jej się ten film.", before: "" },
        { personId: "noi-sg", pl: "Podoba nam się ten film.", before: "" },
        { personId: "voi-sg", pl: "Podoba wam się ten film.", before: "" },
        { personId: "loro-sg", pl: "Podoba im się ten film.", before: "" },
        { personId: "io-pl", pl: "Podobają mi się te filmy.", before: "", after: "questi film." },
      ],
    },
    {
      verbId: "esserci",
      slots: [
        { personId: "sg", pl: "W lodówce jest mleko.", before: "Nel frigo", after: "il latte." },
        { personId: "pl", pl: "W lodówce są jajka.", before: "Nel frigo", after: "le uova." },
      ],
    },
    {
      verbId: "vorrei",
      after: "un gelato.",
      slots: [
        { personId: "io", pl: "Ja chciałbym lody.", before: "Io" },
      ],
    },
  ];

  const MORE = [
    scene("essere", "b", "in Italia.",
      "Ja jestem we Włoszech.", "Ty jesteś we Włoszech.", "On jest we Włoszech.",
      "My jesteśmy we Włoszech.", "Wy jesteście we Włoszech.", "Oni są we Włoszech."),
    scene("essere", "c", "qui.",
      "Ja jestem tutaj.", "Ty jesteś tutaj.", "On jest tutaj.",
      "My jesteśmy tutaj.", "Wy jesteście tutaj.", "Oni są tutaj."),
    scene("avere", "b", "una bici.",
      "Ja mam rower.", "Ty masz rower.", "On ma rower.",
      "My mamy rower.", "Wy macie rower.", "Oni mają rower."),
    scene("avere", "c", "un gatto.",
      "Ja mam kota.", "Ty masz kota.", "On ma kota.",
      "My mamy kota.", "Wy macie kota.", "Oni mają kota."),
    scene("parlare", "b", "italiano.",
      "Ja rozmawiam po włosku.", "Ty rozmawiasz po włosku.", "On rozmawia po włosku.",
      "My rozmawiamy po włosku.", "Wy rozmawiacie po włosku.", "Oni rozmawiają po włosku."),
    scene("parlare", "c", "di sport.",
      "Ja rozmawiam o sporcie.", "Ty rozmawiasz o sporcie.", "On rozmawia o sporcie.",
      "My rozmawiamy o sporcie.", "Wy rozmawiacie o sporcie.", "Oni rozmawiają o sporcie."),
    scene("abitare", "b", "in centro.",
      "Ja mieszkam w centrum.", "Ty mieszkasz w centrum.", "On mieszka w centrum.",
      "My mieszkamy w centrum.", "Wy mieszkacie w centrum.", "Oni mieszkają w centrum."),
    scene("abitare", "c", "con Marco.",
      "Ja mieszkam z Marco.", "Ty mieszkasz z Marco.", "On mieszka z Marco.",
      "My mieszkamy z Marco.", "Wy mieszkacie z Marco.", "Oni mieszkają z Marco."),
    scene("lavorare", "b", "in un bar.",
      "Ja pracuję w barze.", "Ty pracujesz w barze.", "On pracuje w barze.",
      "My pracujemy w barze.", "Wy pracujecie w barze.", "Oni pracują w barze."),
    scene("lavorare", "c", "molto.",
      "Ja pracuję dużo.", "Ty pracujesz dużo.", "On pracuje dużo.",
      "My pracujemy dużo.", "Wy pracujecie dużo.", "Oni pracują dużo."),
    scene("ascoltare", "b", "la radio.",
      "Ja słucham radia.", "Ty słuchasz radia.", "On słucha radia.",
      "My słuchamy radia.", "Wy słuchacie radia.", "Oni słuchają radia."),
    scene("ascoltare", "c", "la lezione.",
      "Ja słucham lekcji.", "Ty słuchasz lekcji.", "On słucha lekcji.",
      "My słuchamy lekcji.", "Wy słuchacie lekcji.", "Oni słuchają lekcji."),
    scene("arrivare", "b", "tardi.",
      "Ja przyjeżdżam późno.", "Ty przyjeżdżasz późno.", "On przyjeżdża późno.",
      "My przyjeżdżamy późno.", "Wy przyjeżdżacie późno.", "Oni przyjeżdżają późno."),
    scene("arrivare", "c", "in stazione.",
      "Ja przyjeżdżam na dworzec.", "Ty przyjeżdżasz na dworzec.", "On przyjeżdża na dworzec.",
      "My przyjeżdżamy na dworzec.", "Wy przyjeżdżacie na dworzec.", "Oni przyjeżdżają na dworzec."),
    scene("chiamare", "b", "un taxi.",
      "Ja dzwonię po taksówkę.", "Ty dzwonisz po taksówkę.", "On dzwoni po taksówkę.",
      "My dzwonimy po taksówkę.", "Wy dzwonicie po taksówkę.", "Oni dzwonią po taksówkę."),
    scene("chiamare", "c", "Marco.",
      "Ja wołam Marco.", "Ty wołasz Marco.", "On woła Marco.",
      "My wołamy Marco.", "Wy wołacie Marco.", "Oni wołają Marco."),
    scene("comprare", "b", "un biglietto.",
      "Ja kupuję bilet.", "Ty kupujesz bilet.", "On kupuje bilet.",
      "My kupujemy bilet.", "Wy kupujecie bilet.", "Oni kupują bilet."),
    scene("comprare", "c", "la frutta.",
      "Ja kupuję owoce.", "Ty kupujesz owoce.", "On kupuje owoce.",
      "My kupujemy owoce.", "Wy kupujecie owoce.", "Oni kupują owoce."),
    scene("giocare", "b", "a calcio.",
      "Ja gram w piłkę.", "Ty grasz w piłkę.", "On gra w piłkę.",
      "My gramy w piłkę.", "Wy gracie w piłkę.", "Oni grają w piłkę."),
    scene("giocare", "c", "a carte.",
      "Ja gram w karty.", "Ty grasz w karty.", "On gra w karty.",
      "My gramy w karty.", "Wy gracie w karty.", "Oni grają w karty."),
    scene("pensare", "b", "al lavoro.",
      "Ja myślę o pracy.", "Ty myślisz o pracy.", "On myśli o pracy.",
      "My myślimy o pracy.", "Wy myślicie o pracy.", "Oni myślą o pracy."),
    scene("pensare", "c", "spesso.",
      "Ja często myślę.", "Ty często myślisz.", "On często myśli.",
      "My często myślimy.", "Wy często myślicie.", "Oni często myślą."),
    scene("andare", "b", "al bar.",
      "Ja idę do baru.", "Ty idziesz do baru.", "On idzie do baru.",
      "My idziemy do baru.", "Wy idziecie do baru.", "Oni idą do baru."),
    scene("andare", "c", "a piedi.",
      "Ja idę pieszo.", "Ty idziesz pieszo.", "On idzie pieszo.",
      "My idziemy pieszo.", "Wy idziecie pieszo.", "Oni idą pieszo."),
    scene("fare", "b", "una pausa.",
      "Ja robię przerwę.", "Ty robisz przerwę.", "On robi przerwę.",
      "My robimy przerwę.", "Wy robicie przerwę.", "Oni robią przerwę."),
    scene("fare", "c", "la spesa.",
      "Ja robię zakupy.", "Ty robisz zakupy.", "On robi zakupy.",
      "My robimy zakupy.", "Wy robicie zakupy.", "Oni robią zakupy."),
    scene("stare", "b", "a casa.",
      "Ja zostaję w domu.", "Ty zostajesz w domu.", "On zostaje w domu.",
      "My zostajemy w domu.", "Wy zostajecie w domu.", "Oni zostają w domu."),
    scene("stare", "c", "male.",
      "Ja mam się źle.", "Ty masz się źle.", "On ma się źle.",
      "My mamy się źle.", "Wy macie się źle.", "Oni mają się źle."),
    scene("mangiare", "b", "la pasta.",
      "Ja jem makaron.", "Ty jesz makaron.", "On je makaron.",
      "My jemy makaron.", "Wy jecie makaron.", "Oni jedzą makaron."),
    scene("mangiare", "c", "in centro.",
      "Ja jem w centrum.", "Ty jesz w centrum.", "On je w centrum.",
      "My jemy w centrum.", "Wy jecie w centrum.", "Oni jedzą w centrum."),
    scene("cominciare", "b", "alle nove.",
      "Ja zaczynam o dziewiątej.", "Ty zaczynasz o dziewiątej.", "On zaczyna o dziewiątej.",
      "My zaczynamy o dziewiątej.", "Wy zaczynacie o dziewiątej.", "Oni zaczynają o dziewiątej."),
    scene("cominciare", "c", "adesso.",
      "Ja zaczynam teraz.", "Ty zaczynasz teraz.", "On zaczyna teraz.",
      "My zaczynamy teraz.", "Wy zaczynacie teraz.", "Oni zaczynają teraz."),
    scene("pagare", "b", "in contanti.",
      "Ja płacę gotówką.", "Ty płacisz gotówką.", "On płaci gotówką.",
      "My płacimy gotówką.", "Wy płacicie gotówką.", "Oni płacą gotówką."),
    scene("pagare", "c", "con la carta.",
      "Ja płacę kartą.", "Ty płacisz kartą.", "On płaci kartą.",
      "My płacimy kartą.", "Wy płacicie kartą.", "Oni płacą kartą."),
    scene("cercare", "b", "un lavoro.",
      "Ja szukam pracy.", "Ty szukasz pracy.", "On szuka pracy.",
      "My szukamy pracy.", "Wy szukacie pracy.", "Oni szukają pracy."),
    scene("cercare", "c", "un hotel.",
      "Ja szukam hotelu.", "Ty szukasz hotelu.", "On szuka hotelu.",
      "My szukamy hotelu.", "Wy szukacie hotelu.", "Oni szukają hotelu."),
    scene("studiare", "b", "medicina.",
      "Ja uczę się medycyny.", "Ty uczysz się medycyny.", "On uczy się medycyny.",
      "My uczymy się medycyny.", "Wy uczycie się medycyny.", "Oni uczą się medycyny."),
    scene("studiare", "c", "ogni giorno.",
      "Ja uczę się codziennie.", "Ty uczysz się codziennie.", "On uczy się codziennie.",
      "My uczymy się codziennie.", "Wy uczycie się codziennie.", "Oni uczą się codziennie."),
    scene("prendere", "b", "un succo.",
      "Ja biorę sok.", "Ty bierzesz sok.", "On bierze sok.",
      "My bierzemy sok.", "Wy bierzecie sok.", "Oni biorą sok."),
    scene("prendere", "c", "il treno.",
      "Ja biorę pociąg.", "Ty bierzesz pociąg.", "On bierze pociąg.",
      "My bierzemy pociąg.", "Wy bierzecie pociąg.", "Oni biorą pociąg."),
    scene("leggere", "b", "il giornale.",
      "Ja czytam gazetę.", "Ty czytasz gazetę.", "On czyta gazetę.",
      "My czytamy gazetę.", "Wy czytacie gazetę.", "Oni czytają gazetę."),
    scene("leggere", "c", "una rivista.",
      "Ja czytam czasopismo.", "Ty czytasz czasopismo.", "On czyta czasopismo.",
      "My czytamy czasopismo.", "Wy czytacie czasopismo.", "Oni czytają czasopismo."),
    scene("scrivere", "b", "un messaggio.",
      "Ja piszę wiadomość.", "Ty piszesz wiadomość.", "On pisze wiadomość.",
      "My piszemy wiadomość.", "Wy piszecie wiadomość.", "Oni piszą wiadomość."),
    scene("scrivere", "c", "a Marco.",
      "Ja piszę do Marco.", "Ty piszesz do Marco.", "On pisze do Marco.",
      "My piszemy do Marco.", "Wy piszecie do Marco.", "Oni piszą do Marco."),
    scene("vivere", "b", "al mare.",
      "Ja żyję nad morzem.", "Ty żyjesz nad morzem.", "On żyje nad morzem.",
      "My żyjemy nad morzem.", "Wy żyjecie nad morzem.", "Oni żyją nad morzem."),
    scene("vivere", "c", "qui.",
      "Ja żyję tutaj.", "Ty żyjesz tutaj.", "On żyje tutaj.",
      "My żyjemy tutaj.", "Wy żyjecie tutaj.", "Oni żyją tutaj."),
    scene("mettere", "b", "le scarpe.",
      "Ja wkładam buty.", "Ty wkładasz buty.", "On wkłada buty.",
      "My wkładamy buty.", "Wy wkładacie buty.", "Oni wkładają buty."),
    scene("mettere", "c", "il sale.",
      "Ja dodaję sól.", "Ty dodajesz sól.", "On dodaje sól.",
      "My dodajemy sól.", "Wy dodajecie sól.", "Oni dodają sól."),
    scene("vedere", "b", "un film.",
      "Ja oglądam film.", "Ty oglądasz film.", "On ogląda film.",
      "My oglądamy film.", "Wy oglądacie film.", "Oni oglądają film."),
    scene("vedere", "c", "Luca.",
      "Ja widzę Lukę.", "Ty widzisz Lukę.", "On widzi Lukę.",
      "My widzimy Lukę.", "Wy widzicie Lukę.", "Oni widzą Lukę."),
    scene("chiudere", "b", "la finestra.",
      "Ja zamykam okno.", "Ty zamykasz okno.", "On zamyka okno.",
      "My zamykamy okno.", "Wy zamykacie okno.", "Oni zamykają okno."),
    scene("chiudere", "c", "il negozio.",
      "Ja zamykam sklep.", "Ty zamykasz sklep.", "On zamyka sklep.",
      "My zamykamy sklep.", "Wy zamykacie sklep.", "Oni zamykają sklep."),
    scene("conoscere", "b", "Anna.",
      "Ja znam Annę.", "Ty znasz Annę.", "On zna Annę.",
      "My znamy Annę.", "Wy znacie Annę.", "Oni znają Annę."),
    scene("conoscere", "c", "un posto.",
      "Ja znam jedno miejsce.", "Ty znasz jedno miejsce.", "On zna jedno miejsce.",
      "My znamy jedno miejsce.", "Wy znacie jedno miejsce.", "Oni znają jedno miejsce."),
    scene("dormire", "b", "poco.",
      "Ja śpię mało.", "Ty śpisz mało.", "On śpi mało.",
      "My śpimy mało.", "Wy śpicie mało.", "Oni śpią mało."),
    scene("dormire", "c", "otto ore.",
      "Ja śpię osiem godzin.", "Ty śpisz osiem godzin.", "On śpi osiem godzin.",
      "My śpimy osiem godzin.", "Wy śpicie osiem godzin.", "Oni śpią osiem godzin."),
    scene("partire", "b", "alle sei.",
      "Ja wyjeżdżam o szóstej.", "Ty wyjeżdżasz o szóstej.", "On wyjeżdża o szóstej.",
      "My wyjeżdżamy o szóstej.", "Wy wyjeżdżacie o szóstej.", "Oni wyjeżdżają o szóstej."),
    scene("partire", "c", "per Milano.",
      "Ja wyjeżdżam do Mediolanu.", "Ty wyjeżdżasz do Mediolanu.", "On wyjeżdża do Mediolanu.",
      "My wyjeżdżamy do Mediolanu.", "Wy wyjeżdżacie do Mediolanu.", "Oni wyjeżdżają do Mediolanu."),
    scene("aprire", "b", "la porta.",
      "Ja otwieram drzwi.", "Ty otwierasz drzwi.", "On otwiera drzwi.",
      "My otwieramy drzwi.", "Wy otwieracie drzwi.", "Oni otwierają drzwi."),
    scene("aprire", "c", "il negozio.",
      "Ja otwieram sklep.", "Ty otwierasz sklep.", "On otwiera sklep.",
      "My otwieramy sklep.", "Wy otwieracie sklep.", "Oni otwierają sklep."),
    scene("sentire", "b", "la musica.",
      "Ja słyszę muzykę.", "Ty słyszysz muzykę.", "On słyszy muzykę.",
      "My słyszymy muzykę.", "Wy słyszycie muzykę.", "Oni słyszą muzykę."),
    scene("sentire", "c", "freddo.",
      "Ja czuję zimno.", "Ty czujesz zimno.", "On czuje zimno.",
      "My czujemy zimno.", "Wy czujecie zimno.", "Oni czują zimno."),
    scene("finire", "b", "alle cinque.",
      "Ja kończę o piątej.", "Ty kończysz o piątej.", "On kończy o piątej.",
      "My kończymy o piątej.", "Wy kończycie o piątej.", "Oni kończą o piątej."),
    scene("finire", "c", "presto.",
      "Ja kończę wcześnie.", "Ty kończysz wcześnie.", "On kończy wcześnie.",
      "My kończymy wcześnie.", "Wy kończycie wcześnie.", "Oni kończą wcześnie."),
    scene("capire", "b", "tutto.",
      "Ja rozumiem wszystko.", "Ty rozumiesz wszystko.", "On rozumie wszystko.",
      "My rozumiemy wszystko.", "Wy rozumiecie wszystko.", "Oni rozumieją wszystko."),
    scene("capire", "c", "l'italiano.",
      "Ja rozumiem włoski.", "Ty rozumiesz włoski.", "On rozumie włoski.",
      "My rozumiemy włoski.", "Wy rozumiecie włoski.", "Oni rozumieją włoski."),
    scene("preferire", "b", "il treno.",
      "Ja wolę pociąg.", "Ty wolisz pociąg.", "On woli pociąg.",
      "My wolimy pociąg.", "Wy wolicie pociąg.", "Oni wolą pociąg."),
    scene("preferire", "c", "restare a casa.",
      "Ja wolę zostać w domu.", "Ty wolisz zostać w domu.", "On woli zostać w domu.",
      "My wolimy zostać w domu.", "Wy wolicie zostać w domu.", "Oni wolą zostać w domu."),
    scene("pulire", "b", "la casa.",
      "Ja sprzątam dom.", "Ty sprzątasz dom.", "On sprząta dom.",
      "My sprzątamy dom.", "Wy sprzątacie dom.", "Oni sprzątają dom."),
    scene("pulire", "c", "il bagno.",
      "Ja sprzątam łazienkę.", "Ty sprzątasz łazienkę.", "On sprząta łazienkę.",
      "My sprzątamy łazienkę.", "Wy sprzątacie łazienkę.", "Oni sprzątają łazienkę."),
    scene("dovere", "b", "studiare.",
      "Ja muszę się uczyć.", "Ty musisz się uczyć.", "On musi się uczyć.",
      "My musimy się uczyć.", "Wy musicie się uczyć.", "Oni muszą się uczyć."),
    scene("dovere", "c", "lavorare.",
      "Ja muszę pracować.", "Ty musisz pracować.", "On musi pracować.",
      "My musimy pracować.", "Wy musicie pracować.", "Oni muszą pracować."),
    scene("potere", "b", "entrare.",
      "Ja mogę wejść.", "Ty możesz wejść.", "On może wejść.",
      "My możemy wejść.", "Wy możecie wejść.", "Oni mogą wejść."),
    scene("potere", "c", "venire.",
      "Ja mogę przyjść.", "Ty możesz przyjść.", "On może przyjść.",
      "My możemy przyjść.", "Wy możecie przyjść.", "Oni mogą przyjść."),
    scene("volere", "b", "un libro.",
      "Ja chcę książkę.", "Ty chcesz książkę.", "On chce książkę.",
      "My chcemy książkę.", "Wy chcecie książkę.", "Oni chcą książkę."),
    scene("volere", "c", "dormire.",
      "Ja chcę spać.", "Ty chcesz spać.", "On chce spać.",
      "My chcemy spać.", "Wy chcecie spać.", "Oni chcą spać."),
    scene("dare", "b", "un fiore.",
      "Ja daję kwiat.", "Ty dajesz kwiat.", "On daje kwiat.",
      "My dajemy kwiat.", "Wy dajecie kwiat.", "Oni dają kwiat."),
    scene("dare", "c", "il numero.",
      "Ja podaję numer.", "Ty podajesz numer.", "On podaje numer.",
      "My podajemy numer.", "Wy podajecie numer.", "Oni podają numer."),
    scene("dire", "b", "ciao.",
      "Ja mówię cześć.", "Ty mówisz cześć.", "On mówi cześć.",
      "My mówimy cześć.", "Wy mówicie cześć.", "Oni mówią cześć."),
    scene("dire", "c", "sempre la stessa cosa.",
      "Ja zawsze mówię to samo.", "Ty zawsze mówisz to samo.", "On zawsze mówi to samo.",
      "My zawsze mówimy to samo.", "Wy zawsze mówicie to samo.", "Oni zawsze mówią to samo."),
    scene("bere", "b", "un succo.",
      "Ja piję sok.", "Ty pijesz sok.", "On pije sok.",
      "My pijemy sok.", "Wy pijecie sok.", "Oni piją sok."),
    scene("bere", "c", "il vino.",
      "Ja piję wino.", "Ty pijesz wino.", "On pije wino.",
      "My pijemy wino.", "Wy pijecie wino.", "Oni piją wino."),
    scene("uscire", "b", "con gli amici.",
      "Ja wychodzę ze znajomymi.", "Ty wychodzisz ze znajomymi.", "On wychodzi ze znajomymi.",
      "My wychodzimy ze znajomymi.", "Wy wychodzicie ze znajomymi.", "Oni wychodzą ze znajomymi."),
    scene("uscire", "c", "stasera.",
      "Ja wychodzę dziś wieczorem.", "Ty wychodzisz dziś wieczorem.", "On wychodzi dziś wieczorem.",
      "My wychodzimy dziś wieczorem.", "Wy wychodzicie dziś wieczorem.", "Oni wychodzą dziś wieczorem."),
    scene("venire", "b", "subito.",
      "Ja przychodzę od razu.", "Ty przychodzisz od razu.", "On przychodzi od razu.",
      "My przychodzimy od razu.", "Wy przychodzicie od razu.", "Oni przychodzą od razu."),
    scene("venire", "c", "in bici.",
      "Ja przyjeżdżam rowerem.", "Ty przyjeżdżasz rowerem.", "On przyjeżdża rowerem.",
      "My przyjeżdżamy rowerem.", "Wy przyjeżdżacie rowerem.", "Oni przyjeżdżają rowerem."),
    scene("sapere", "b", "cucinare.",
      "Ja umiem gotować.", "Ty umiesz gotować.", "On umie gotować.",
      "My umiemy gotować.", "Wy umiecie gotować.", "Oni umieją gotować."),
    scene("sapere", "c", "guidare.",
      "Ja umiem prowadzić.", "Ty umiesz prowadzić.", "On umie prowadzić.",
      "My umiemy prowadzić.", "Wy umiecie prowadzić.", "Oni umieją prowadzić."),
    {
      verbId: "chiamarsi",
      id: "b",
      after: "Giulia.",
      slots: [
        { personId: "io", pl: "Ja nazywam się Giulia.", before: "Io" },
        { personId: "tu", pl: "Ty nazywasz się Giulia.", before: "Tu" },
        { personId: "lui", pl: "On nazywa się Giulia.", before: "Lui" },
        { personId: "noi", pl: "My nazywamy się Bianchi.", before: "Noi", after: "Bianchi." },
        { personId: "voi", pl: "Wy nazywacie się Bianchi.", before: "Voi", after: "Bianchi." },
        { personId: "loro", pl: "Oni nazywają się Bianchi.", before: "Loro", after: "Bianchi." },
      ],
    },
    {
      verbId: "chiamarsi",
      id: "c",
      after: "Anna.",
      slots: [
        { personId: "io", pl: "Ja nazywam się Anna.", before: "Io" },
        { personId: "tu", pl: "Ty nazywasz się Anna.", before: "Tu" },
        { personId: "lui", pl: "On nazywa się Anna.", before: "Lui" },
        { personId: "noi", pl: "My nazywamy się Costa.", before: "Noi", after: "Costa." },
        { personId: "voi", pl: "Wy nazywacie się Costa.", before: "Voi", after: "Costa." },
        { personId: "loro", pl: "Oni nazywają się Costa.", before: "Loro", after: "Costa." },
      ],
    },
    {
      verbId: "piacere",
      id: "b",
      after: "questa pizza.",
      slots: [
        { personId: "io-sg", pl: "Podoba mi się ta pizza.", before: "" },
        { personId: "tu-sg", pl: "Podoba ci się ta pizza.", before: "" },
        { personId: "lui-sg", pl: "Podoba mu się ta pizza.", before: "" },
        { personId: "lei-sg", pl: "Podoba jej się ta pizza.", before: "" },
        { personId: "noi-sg", pl: "Podoba nam się ta pizza.", before: "" },
        { personId: "voi-sg", pl: "Podoba wam się ta pizza.", before: "" },
        { personId: "loro-sg", pl: "Podoba im się ta pizza.", before: "" },
        { personId: "io-pl", pl: "Podobają mi się te pizze.", before: "", after: "queste pizze." },
      ],
    },
    {
      verbId: "piacere",
      id: "c",
      after: "questo libro.",
      slots: [
        { personId: "io-sg", pl: "Podoba mi się ta książka.", before: "" },
        { personId: "tu-sg", pl: "Podoba ci się ta książka.", before: "" },
        { personId: "lui-sg", pl: "Podoba mu się ta książka.", before: "" },
        { personId: "lei-sg", pl: "Podoba jej się ta książka.", before: "" },
        { personId: "noi-sg", pl: "Podoba nam się ta książka.", before: "" },
        { personId: "voi-sg", pl: "Podoba wam się ta książka.", before: "" },
        { personId: "loro-sg", pl: "Podoba im się ta książka.", before: "" },
        { personId: "io-pl", pl: "Podobają mi się te książki.", before: "", after: "questi libri." },
      ],
    },
    {
      verbId: "esserci",
      id: "b",
      slots: [
        { personId: "sg", pl: "W kuchni jest chleb.", before: "In cucina", after: "il pane." },
        { personId: "pl", pl: "W kuchni są talerze.", before: "In cucina", after: "i piatti." },
      ],
    },
    {
      verbId: "esserci",
      id: "c",
      slots: [
        { personId: "sg", pl: "W barze jest stolik.", before: "Al bar", after: "un tavolo." },
        { personId: "pl", pl: "W barze są dwa krzesła.", before: "Al bar", after: "due sedie." },
      ],
    },
    {
      verbId: "vorrei",
      id: "b",
      after: "un libro.",
      slots: [{ personId: "io", pl: "Ja chciałbym książkę.", before: "Io" }],
    },
    {
      verbId: "vorrei",
      id: "c",
      after: "un succo.",
      slots: [{ personId: "io", pl: "Ja chciałbym sok.", before: "Io" }],
    },
  ];

  /* Zdania w kontekście: bez podanego zaimka, z pytaniami, przeczeniami i różnymi podmiotami.
     c(czasownik, osoba, polskie zdanie, włoski tekst przed luką, po luce, [odpowiedzi gdy rodzaj jest znany]) */
  function c(verbId, personId, pl, before, after, answers) {
    return { verbId: verbId, personId: personId, pl: pl, before: before, after: after, answers: answers };
  }

  const CONTEXT = [
    c("essere", "noi", "Jesteśmy zmęczeni, bo dużo pracujemy.", "", "stanchi, perché lavoriamo molto."),
    c("essere", "lui", "Czy Marco jest w biurze?", "Marco", "in ufficio?"),
    c("essere", "loro", "Moich rodziców nie ma w domu.", "I miei genitori non", "a casa."),
    c("essere", "tu", "Skąd jesteś?", "Di dove", "?"),
    c("essere", "voi", "Jesteście gotowi?", "", "pronti?"),
    c("avere", "io", "Mam dwa bilety na koncert.", "", "due biglietti per il concerto."),
    c("avere", "lui", "Ile lat ma twój brat?", "Quanti anni", "tuo fratello?"),
    c("avere", "noi", "Dziś nie mamy czasu.", "Oggi non", "tempo."),
    c("avere", "tu", "Masz długopis?", "", "una penna?"),
    c("avere", "loro", "Moi przyjaciele mają psa.", "I miei amici", "un cane."),
    c("parlare", "tu", "Mówisz po angielsku?", "", "inglese?"),
    c("parlare", "lui", "Mój szef mówi bardzo szybko.", "Il mio capo", "molto velocemente."),
    c("parlare", "noi", "W domu rozmawiamy po polsku.", "A casa", "polacco."),
    c("parlare", "loro", "Dzieci nie rozmawiają z nauczycielem.", "I bambini non", "con l'insegnante."),
    c("abitare", "io", "Mieszkam w Warszawie od dwóch lat.", "", "a Varsavia da due anni."),
    c("abitare", "tu", "Gdzie mieszkasz?", "Dove", "?"),
    c("abitare", "lui", "Moja siostra mieszka blisko dworca.", "Mia sorella", "vicino alla stazione."),
    c("abitare", "voi", "Mieszkacie w centrum czy na przedmieściach?", "", "in centro o in periferia?"),
    c("lavorare", "lui", "Mój ojciec pracuje w szpitalu.", "Mio padre", "in ospedale."),
    c("lavorare", "noi", "W soboty nie pracujemy.", "Il sabato non", "."),
    c("lavorare", "tu", "Gdzie pracujesz?", "Dove", "?"),
    c("lavorare", "loro", "Anna i Luca pracują razem.", "Anna e Luca", "insieme."),
    c("ascoltare", "io", "W samochodzie słucham radia.", "In macchina", "la radio."),
    c("ascoltare", "voi", "Słuchacie mnie?", "Mi", "?"),
    c("ascoltare", "lui", "Luca nigdy nie słucha rodziców.", "Luca non", "mai i genitori."),
    c("ascoltare", "noi", "Wieczorem słuchamy muzyki klasycznej.", "La sera", "musica classica."),
    c("arrivare", "lui", "Pociąg przyjeżdża o dziesiątej.", "Il treno", "alle dieci."),
    c("arrivare", "tu", "O której przyjeżdżasz do Rzymu?", "A che ora", "a Roma?"),
    c("arrivare", "noi", "Zawsze przychodzimy na czas.", "", "sempre in orario."),
    c("arrivare", "loro", "Goście przychodzą dziś wieczorem.", "Gli ospiti", "stasera."),
    c("chiamare", "io", "Zadzwonię do ciebie jutro.", "Ti", "domani."),
    c("chiamare", "lui", "Kelner woła dla nas taksówkę.", "Il cameriere", "un taxi per noi."),
    c("chiamare", "tu", "Dlaczego nie dzwonisz do Marii?", "Perché non", "Maria?"),
    c("chiamare", "voi", "Dzwonicie do dziadków w niedzielę?", "", "i nonni la domenica?"),
    c("comprare", "noi", "Na targu kupujemy owoce i warzywa.", "Al mercato", "frutta e verdura."),
    c("comprare", "lui", "Paolo kupuje gazetę każdego ranka.", "Paolo", "il giornale ogni mattina."),
    c("comprare", "io", "Nie kupuję mięsa.", "Non", "carne."),
    c("comprare", "loro", "Turyści kupują pamiątki.", "I turisti", "dei souvenir."),
    c("giocare", "tu", "Grasz w piłkę w weekend?", "", "a calcio nel fine settimana?"),
    c("giocare", "loro", "Dzieci bawią się w parku.", "I bambini", "nel parco."),
    c("giocare", "noi", "Wieczorem gramy w karty z przyjaciółmi.", "La sera", "a carte con gli amici."),
    c("giocare", "lui", "Mój brat nie gra w tenisa.", "Mio fratello non", "a tennis."),
    c("pensare", "io", "Myślę, że masz rację.", "", "che hai ragione."),
    c("pensare", "tu", "O czym myślisz?", "A cosa", "?"),
    c("pensare", "lui", "Giulia zawsze myśli o pracy.", "Giulia", "sempre al lavoro."),
    c("pensare", "voi", "Co myślicie o tym filmie?", "Che cosa", "di questo film?"),
    c("andare", "io", "W poniedziałek jadę pociągiem do Mediolanu.", "Lunedì", "a Milano in treno."),
    c("andare", "tu", "Dokąd idziesz?", "Dove", "?"),
    c("andare", "noi", "Idziemy dziś wieczorem do kina?", "Stasera", "al cinema?"),
    c("andare", "loro", "Moi rodzice jadą w sierpniu nad morze.", "I miei genitori", "al mare ad agosto."),
    c("andare", "lui", "Jak leci?", "Come", "?"),
    c("fare", "io", "Rano jem śniadanie w barze.", "La mattina", "colazione al bar."),
    c("fare", "tu", "Co robisz w wolnym czasie?", "Che cosa", "nel tempo libero?"),
    c("fare", "noi", "W sobotę robimy zakupy.", "Il sabato", "la spesa."),
    c("fare", "lui", "Dziś jest zimno.", "Oggi", "freddo."),
    c("fare", "voi", "Co robicie dziś wieczorem?", "Che cosa", "stasera?"),
    c("stare", "tu", "Jak się masz?", "Come", "?"),
    c("stare", "lui", "Babcia źle się czuje.", "La nonna", "male."),
    c("stare", "noi", "W niedzielę zostajemy w domu.", "La domenica", "a casa."),
    c("stare", "loro", "Dzieci są cicho.", "I bambini", "zitti."),
    c("mangiare", "tu", "Jesz mięso?", "", "la carne?"),
    c("mangiare", "noi", "W piątek jemy rybę.", "Il venerdì", "il pesce."),
    c("mangiare", "loro", "Włosi jedzą kolację późno.", "Gli italiani", "tardi la sera."),
    c("mangiare", "io", "W południe jem kanapkę.", "A mezzogiorno", "un panino."),
    c("cominciare", "lui", "Film zaczyna się o dziewiątej.", "Il film", "alle nove."),
    c("cominciare", "tu", "Kiedy zaczynasz nową pracę?", "Quando", "il nuovo lavoro?"),
    c("cominciare", "noi", "Zaczynamy lekcję od ćwiczenia.", "", "la lezione con un esercizio."),
    c("cominciare", "loro", "Wakacje zaczynają się w lipcu.", "Le vacanze", "a luglio."),
    c("pagare", "io", "Ja płacę!", "", "io!"),
    c("pagare", "tu", "Płacisz gotówką czy kartą?", "", "in contanti o con la carta?"),
    c("pagare", "voi", "Ile płacicie za mieszkanie?", "Quanto", "per l'appartamento?"),
    c("pagare", "loro", "Studenci płacą mniej.", "Gli studenti", "di meno."),
    c("cercare", "tu", "Czego szukasz?", "Che cosa", "?"),
    c("cercare", "noi", "Szukamy taniego hotelu.", "", "un albergo economico."),
    c("cercare", "lui", "Mój kolega szuka pracy w Rzymie.", "Il mio amico", "lavoro a Roma."),
    c("cercare", "io", "Przepraszam, szukam dworca.", "Scusi,", "la stazione."),
    c("studiare", "tu", "Co studiujesz na uniwersytecie?", "Che cosa", "all'università?"),
    c("studiare", "noi", "Uczymy się włoskiego od października.", "", "italiano da ottobre."),
    c("studiare", "lui", "Marco zawsze uczy się w nocy.", "Marco", "sempre di notte."),
    c("studiare", "voi", "Uczycie się razem?", "", "insieme?"),
    c("prendere", "io", "Biorę kawę.", "", "un caffè."),
    c("prendere", "tu", "Jedziesz autobusem czy metrem?", "", "l'autobus o la metro?"),
    c("prendere", "lui", "Anna zawsze bierze taksówkę.", "Anna", "sempre il taxi."),
    c("prendere", "noi", "Czego się napijemy?", "Che cosa", "?"),
    c("leggere", "tu", "Co czytasz?", "Che cosa", "?"),
    c("leggere", "lui", "Dziadek czyta gazetę w barze.", "Il nonno", "il giornale al bar."),
    c("leggere", "noi", "Wieczorem czytamy dzieciom bajkę.", "La sera", "una favola ai bambini."),
    c("leggere", "io", "Nie czytam dużo.", "Non", "molto."),
    c("scrivere", "io", "Piszę maila do szefa.", "", "una mail al capo."),
    c("scrivere", "tu", "Jak piszesz swoje nazwisko?", "Come", "il tuo cognome?"),
    c("scrivere", "loro", "Uczniowie piszą test.", "Gli studenti", "un test."),
    c("scrivere", "voi", "Piszecie do mnie z wakacji?", "Mi", "dalle vacanze?"),
    c("vivere", "lui", "Mój wujek mieszka sam.", "Mio zio", "da solo."),
    c("vivere", "noi", "Żyjemy w małym mieście.", "", "in una piccola città."),
    c("vivere", "loro", "Moi dziadkowie mieszkają na wsi.", "I miei nonni", "in campagna."),
    c("vivere", "tu", "Mieszkasz sama?", "", "da sola?"),
    c("mettere", "io", "Wkładam klucze do torby.", "", "le chiavi nella borsa."),
    c("mettere", "tu", "Dodajesz cukier do kawy?", "", "lo zucchero nel caffè?"),
    c("mettere", "lui", "Tata wstawia samochód do garażu.", "Il papà", "la macchina in garage."),
    c("vedere", "tu", "Widzisz tamten dom?", "", "quella casa?"),
    c("vedere", "noi", "Z okna widzimy morze.", "Dalla finestra", "il mare."),
    c("vedere", "lui", "Babcia nie widzi dobrze.", "La nonna non", "bene."),
    c("vedere", "voi", "Oglądacie dziś wieczorem mecz?", "", "la partita stasera?"),
    c("chiudere", "lui", "Sklep zamykają o siódmej.", "Il negozio", "alle sette."),
    c("chiudere", "io", "Zamykam drzwi na klucz.", "", "la porta a chiave."),
    c("chiudere", "loro", "Muzea zamykają o szóstej.", "I musei", "alle sei."),
    c("conoscere", "tu", "Znasz dobrą restaurację?", "", "un buon ristorante?"),
    c("conoscere", "io", "Nie znam twojej siostry.", "Non", "tua sorella."),
    c("conoscere", "noi", "Dobrze znamy Rzym.", "", "bene Roma."),
    c("conoscere", "loro", "Wszyscy znają tę piosenkę.", "Tutti", "questa canzone."),
    c("dormire", "tu", "Dobrze śpisz?", "", "bene?"),
    c("dormire", "lui", "Dziecko śpi w swoim pokoju.", "Il bambino", "nella sua camera."),
    c("dormire", "noi", "Na wakacjach śpimy do dziesiątej.", "In vacanza", "fino alle dieci."),
    c("dormire", "io", "Nie śpię dobrze, kiedy jest gorąco.", "Non", "bene quando fa caldo."),
    c("partire", "lui", "Autobus odjeżdża za pięć minut.", "L'autobus", "tra cinque minuti."),
    c("partire", "noi", "Jutro wyjeżdżamy na wakacje.", "Domani", "per le vacanze."),
    c("partire", "tu", "Kiedy wyjeżdżasz?", "Quando", "?"),
    c("partire", "loro", "Moi przyjaciele wyjeżdżają do Hiszpanii.", "I miei amici", "per la Spagna."),
    c("aprire", "lui", "Bank otwierają o wpół do dziewiątej.", "La banca", "alle otto e mezza."),
    c("aprire", "io", "Otwieram okno, bo jest gorąco.", "", "la finestra perché fa caldo."),
    c("aprire", "voi", "Otwieracie prezenty teraz?", "", "i regali adesso?"),
    c("sentire", "tu", "Słyszysz mnie?", "Mi", "?"),
    c("sentire", "noi", "Nie słyszymy dobrze.", "Non", "bene."),
    c("sentire", "lui", "Marco słyszy hałas na ulicy.", "Marco", "un rumore in strada."),
    c("finire", "io", "Kończę pracę o piątej.", "", "di lavorare alle cinque."),
    c("finire", "tu", "O której kończysz lekcje?", "A che ora", "le lezioni?"),
    c("finire", "noi", "Nie kończymy przed północą.", "Non", "prima di mezzanotte."),
    c("finire", "loro", "Studenci kończą egzamin.", "Gli studenti", "l'esame."),
    c("finire", "voi", "Kiedy kończycie kurs?", "Quando", "il corso?"),
    c("capire", "io", "Przepraszam, nie rozumiem.", "Scusi, non", "."),
    c("capire", "tu", "Rozumiesz, co mówię?", "", "cosa dico?"),
    c("capire", "lui", "Mój tata nie rozumie po włosku.", "Mio padre non", "l'italiano."),
    c("capire", "voi", "Rozumiecie ćwiczenie?", "", "l'esercizio?"),
    c("preferire", "io", "Wolę herbatę od kawy.", "", "il tè al caffè."),
    c("preferire", "tu", "Wolisz morze czy góry?", "", "il mare o la montagna?"),
    c("preferire", "loro", "Dzieci wolą pizzę.", "I bambini", "la pizza."),
    c("preferire", "noi", "Wolimy jechać pociągiem.", "", "andare in treno."),
    c("pulire", "io", "W sobotę sprzątam mieszkanie.", "Il sabato", "l'appartamento."),
    c("pulire", "lui", "Kto sprząta kuchnię?", "Chi", "la cucina?"),
    c("pulire", "voi", "Często sprzątacie?", "", "spesso?"),
    c("dovere", "io", "Muszę iść, cześć!", "", "andare, ciao!"),
    c("dovere", "tu", "Musisz zapłacić przy kasie.", "", "pagare alla cassa."),
    c("dovere", "noi", "Jutro musimy wcześnie wstać.", "Domani", "alzarci presto."),
    c("dovere", "loro", "Studenci muszą mówić po włosku.", "Gli studenti", "parlare italiano."),
    c("potere", "io", "Czy mogę wejść?", "", "entrare?"),
    c("potere", "tu", "Możesz mówić wolniej?", "", "parlare più piano?"),
    c("potere", "lui", "Marco nie może przyjść na imprezę.", "Marco non", "venire alla festa."),
    c("potere", "noi", "Możemy zapłacić kartą?", "", "pagare con la carta?"),
    c("volere", "tu", "Chcesz coś do picia?", "", "qualcosa da bere?"),
    c("volere", "io", "Nie chcę wracać do domu.", "Non", "tornare a casa."),
    c("volere", "loro", "Dzieci chcą lody.", "I bambini", "un gelato."),
    c("volere", "voi", "Chcecie iść do kina?", "", "andare al cinema?"),
    c("dare", "io", "Daję ci mój numer telefonu.", "Ti", "il mio numero di telefono."),
    c("dare", "lui", "Nauczyciel daje nam dużo zadań.", "L'insegnante ci", "molti compiti."),
    c("dare", "tu", "Dasz mi długopis?", "Mi", "una penna?"),
    c("dare", "loro", "Dziadkowie dają wnukom prezenty.", "I nonni", "dei regali ai nipoti."),
    c("dire", "tu", "Co mówisz?", "Che cosa", "?"),
    c("dire", "lui", "Marco mówi, że jest zmęczony.", "Marco", "che è stanco."),
    c("dire", "io", "Mówię ci prawdę.", "Ti", "la verità."),
    c("dire", "voi", "Mówicie sąsiadom dzień dobry?", "", "buongiorno ai vicini?"),
    c("bere", "io", "Rano piję kawę z mlekiem.", "La mattina", "il caffè con il latte."),
    c("bere", "tu", "Co pijesz?", "Che cosa", "?"),
    c("bere", "noi", "Nie pijemy alkoholu.", "Non", "alcol."),
    c("bere", "lui", "Mój tata pije dużo wody.", "Mio padre", "molta acqua."),
    c("uscire", "io", "Wychodzę z domu o ósmej.", "", "di casa alle otto."),
    c("uscire", "tu", "Wychodzisz dziś wieczorem?", "", "stasera?"),
    c("uscire", "loro", "Dziewczyny wychodzą ze szkoły o pierwszej.", "Le ragazze", "da scuola all'una."),
    c("uscire", "noi", "W sobotę wychodzimy z przyjaciółmi.", "Il sabato", "con gli amici."),
    c("venire", "tu", "Skąd pochodzisz?", "Da dove", "?"),
    c("venire", "lui", "Luca przychodzi na kolację o ósmej.", "Luca", "a cena alle otto."),
    c("venire", "voi", "Przyjdziecie na moje urodziny?", "", "alla mia festa di compleanno?"),
    c("venire", "io", "Idę z tobą!", "", "con te!"),
    c("sapere", "io", "Nie wiem.", "Non", "."),
    c("sapere", "tu", "Wiesz, o której odjeżdża pociąg?", "", "a che ora parte il treno?"),
    c("sapere", "lui", "Paolo dobrze gotuje.", "Paolo", "cucinare bene."),
    c("sapere", "noi", "Nie umiemy jeździć na nartach.", "Non", "sciare."),
    c("chiamarsi", "io", "Dzień dobry, nazywam się Anna Kowalska.", "Buongiorno,", "Anna Kowalska."),
    c("chiamarsi", "tu", "Jak się nazywasz?", "Come", "?"),
    c("chiamarsi", "lui", "Jak się nazywa twój pies?", "Come", "il tuo cane?"),
    c("piacere", "io-sg", "Lubię czytać.", "", "leggere."),
    c("piacere", "io-pl", "Lubię spaghetti.", "", "gli spaghetti."),
    c("piacere", "tu-sg", "Lubisz tę pracę?", "", "questo lavoro?"),
    c("piacere", "noi-sg", "Lubimy podróżować.", "", "viaggiare."),
    c("esserci", "sg", "Przepraszam, czy jest tu w pobliżu bank?", "Scusi,", "una banca qui vicino?"),
    c("esserci", "pl", "Na stole są dwa talerze.", "Sul tavolo", "due piatti."),
    c("esserci", "sg", "W lodówce nie ma mleka.", "Nel frigo non", "latte."),
    c("esserci", "pl", "Ilu uczniów jest w klasie?", "Quanti studenti", "in classe?"),
    c("vorrei", "io", "Poproszę dwa bilety do Florencji.", "", "due biglietti per Firenze."),
    c("vorrei", "io", "Chciałbym zarezerwować stolik dla dwóch osób.", "", "prenotare un tavolo per due persone."),

    c("alzarsi", "io", "Codziennie wstaję o siódmej.", "Ogni giorno", "alle sette."),
    c("alzarsi", "tu", "O której wstajesz w niedzielę?", "A che ora", "la domenica?"),
    c("alzarsi", "noi", "Na wakacjach wstajemy późno.", "In vacanza", "tardi."),
    c("alzarsi", "lui", "Mój tata wstaje bardzo wcześnie.", "Mio padre", "molto presto."),
    c("svegliarsi", "io", "Budzę się bez budzika.", "", "senza la sveglia."),
    c("svegliarsi", "lui", "Dziecko budzi się w nocy.", "Il bambino", "di notte."),
    c("svegliarsi", "loro", "Moi współlokatorzy budzą się w południe.", "I miei coinquilini", "a mezzogiorno."),
    c("svegliarsi", "voi", "O której się budzicie?", "A che ora", "?"),
    c("lavarsi", "io", "Myję się zimną wodą.", "", "con l'acqua fredda."),
    c("lavarsi", "tu", "Myjesz ręce przed obiadem?", "", "le mani prima di pranzo?"),
    c("lavarsi", "loro", "Dzieci myją zęby.", "I bambini", "i denti."),
    c("lavarsi", "noi", "Myjemy się rano.", "", "la mattina."),
    c("vestirsi", "io", "Ubieram się szybko.", "", "in fretta."),
    c("vestirsi", "lui", "Giulia zawsze ubiera się elegancko.", "Giulia", "sempre in modo elegante."),
    c("vestirsi", "tu", "Jak się ubierasz na egzamin?", "Come", "per l'esame?"),
    c("vestirsi", "voi", "Szykujecie się już na imprezę?", "", "per la festa?"),
    c("divertirsi", "noi", "Na wakacjach bardzo dobrze się bawimy.", "In vacanza", "molto."),
    c("divertirsi", "tu", "Dobrze się bawisz?", "", "?"),
    c("divertirsi", "loro", "Studenci dobrze się bawią na imprezie.", "Gli studenti", "alla festa."),
    c("divertirsi", "io", "Nie bawię się dobrze na dyskotece.", "Non", "in discoteca."),
    c("riposarsi", "io", "Po pracy odpoczywam na kanapie.", "Dopo il lavoro", "sul divano."),
    c("riposarsi", "lui", "W niedzielę dziadek odpoczywa.", "La domenica il nonno", "."),
    c("riposarsi", "noi", "Latem odpoczywamy nad morzem.", "D'estate", "al mare."),
    c("riposarsi", "voi", "Odpoczywacie trochę?", "", "un po'?"),
    c("prepararsi", "io", "Przygotowuję się do egzaminu.", "", "per l'esame."),
    c("prepararsi", "tu", "Szykujesz się do wyjścia?", "", "per uscire?"),
    c("prepararsi", "loro", "Sportowcy przygotowują się do meczu.", "Gli atleti", "per la partita."),
    c("sentirsi", "io", "Dziś czuję się dobrze.", "Oggi", "bene."),
    c("sentirsi", "tu", "Jak się czujesz?", "Come", "?"),
    c("sentirsi", "lui", "Marco czuje się zmęczony.", "Marco", "stanco."),
    c("sentirsi", "noi", "Czujemy się tu jak w domu.", "", "a casa qui."),

    c("pp-mangiare", "io", "Wczoraj zjadłem pizzę.", "Ieri", "una pizza."),
    c("pp-mangiare", "tu", "Co jadłeś na obiad?", "Che cosa", "a pranzo?"),
    c("pp-mangiare", "noi", "W sobotę jedliśmy w restauracji.", "Sabato", "al ristorante."),
    c("pp-parlare", "io", "Rozmawiałem z nauczycielem.", "", "con l'insegnante."),
    c("pp-parlare", "lui", "Szef mówił przez godzinę.", "Il capo", "per un'ora."),
    c("pp-parlare", "voi", "Rozmawialiście z Marią?", "", "con Maria?"),
    c("pp-lavorare", "io", "W zeszłym tygodniu dużo pracowałem.", "La settimana scorsa", "molto."),
    c("pp-lavorare", "loro", "Moi rodzice pracowali w Niemczech.", "I miei genitori", "in Germania."),
    c("pp-lavorare", "tu", "Gdzie pracowałeś wcześniej?", "Dove", "prima?"),
    c("pp-comprare", "noi", "Kupiliśmy nowy samochód.", "", "una macchina nuova."),
    c("pp-comprare", "tu", "Kupiłeś chleb?", "", "il pane?"),
    c("pp-comprare", "lui", "Luca kupił bilety na koncert.", "Luca", "i biglietti per il concerto."),
    c("pp-studiare", "io", "Wczoraj wieczorem uczyłem się do północy.", "Ieri sera", "fino a mezzanotte."),
    c("pp-studiare", "lui", "Gdzie studiował twój brat?", "Dove", "tuo fratello?"),
    c("pp-studiare", "voi", "Uczyliście się do testu?", "", "per il test?"),
    c("pp-giocare", "noi", "W niedzielę graliśmy w tenisa.", "Domenica", "a tennis."),
    c("pp-giocare", "loro", "Dzieci bawiły się cały dzień.", "I bambini", "tutto il giorno."),
    c("pp-giocare", "tu", "Grałeś w golfa?", "", "a golf?"),
    c("pp-ascoltare", "io", "Słuchałem nowej płyty.", "", "il nuovo disco."),
    c("pp-ascoltare", "voi", "Słuchaliście wiadomości?", "", "il telegiornale?"),
    c("pp-ascoltare", "lui", "Nikt nie słuchał.", "Nessuno", "."),
    c("pp-cercare", "io", "Szukałem cię wszędzie.", "Ti", "dappertutto."),
    c("pp-cercare", "noi", "Szukaliśmy mieszkania przez miesiąc.", "", "casa per un mese."),
    c("pp-cercare", "lui", "Czy ktoś mnie szukał?", "Qualcuno mi", "?"),
    c("pp-pagare", "tu", "Ile zapłaciłeś za buty?", "Quanto", "le scarpe?"),
    c("pp-pagare", "io", "Zapłaciłem kartą.", "", "con la carta."),
    c("pp-pagare", "noi", "Zapłaciliśmy rachunek.", "", "il conto."),
    c("pp-prendere", "io", "Wziąłem taksówkę, bo padało.", "", "un taxi perché pioveva."),
    c("pp-prendere", "noi", "Wzięliśmy dwie kawy.", "", "due caffè."),
    c("pp-prendere", "tu", "Wziąłeś parasol?", "", "l'ombrello?"),
    c("pp-leggere", "io", "Przeczytałem tę książkę w tydzień.", "", "questo libro in una settimana."),
    c("pp-leggere", "tu", "Czytałeś gazetę?", "", "il giornale?"),
    c("pp-leggere", "loro", "Uczniowie przeczytali tekst.", "Gli studenti", "il testo."),
    c("pp-scrivere", "io", "Napisałem maila do Marca.", "", "una mail a Marco."),
    c("pp-scrivere", "lui", "Kto napisał tę piosenkę?", "Chi", "questa canzone?"),
    c("pp-scrivere", "voi", "Napisaliście zadanie?", "", "il compito?"),
    c("pp-vedere", "io", "Wczoraj widziałem Lucę w barze.", "Ieri", "Luca al bar."),
    c("pp-vedere", "tu", "Widziałeś ten film?", "", "questo film?"),
    c("pp-vedere", "noi", "Widzieliśmy Koloseum.", "", "il Colosseo."),
    c("pp-fare", "tu", "Co robiłeś w weekend?", "Che cosa", "nel fine settimana?"),
    c("pp-fare", "noi", "Zrobiliśmy dużo zdjęć.", "", "molte foto."),
    c("pp-fare", "lui", "Wczoraj było bardzo gorąco.", "Ieri", "molto caldo."),
    c("pp-fare", "io", "Rano zrobiłem zakupy.", "Stamattina", "la spesa."),
    c("pp-bere", "io", "Wypiłem za dużo kawy.", "", "troppo caffè."),
    c("pp-bere", "loro", "Goście wypili całe wino.", "Gli ospiti", "tutto il vino."),
    c("pp-bere", "tu", "Piłeś coś?", "", "qualcosa?"),
    c("pp-dormire", "io", "Spałem tylko pięć godzin.", "", "solo cinque ore."),
    c("pp-dormire", "tu", "Dobrze spałeś?", "", "bene?"),
    c("pp-dormire", "noi", "Spaliśmy w hotelu blisko dworca.", "", "in un albergo vicino alla stazione."),
    c("pp-finire", "io", "Skończyłem pracę o szóstej.", "", "di lavorare alle sei."),
    c("pp-finire", "lui", "Marco skończył studia w zeszłym roku.", "Marco", "l'università l'anno scorso."),
    c("pp-finire", "voi", "Skończyliście ćwiczenie?", "", "l'esercizio?"),
    c("pp-capire", "io", "Nie zrozumiałem pytania.", "Non", "la domanda."),
    c("pp-capire", "tu", "Zrozumiałeś?", "", "?"),
    c("pp-capire", "loro", "Studenci dobrze zrozumieli lekcję.", "Gli studenti", "bene la lezione."),
    c("pp-aprire", "lui", "Kto otworzył okno?", "Chi", "la finestra?"),
    c("pp-aprire", "io", "Otworzyłem butelkę wina.", "", "una bottiglia di vino."),
    c("pp-aprire", "loro", "Otworzyli nową restaurację w centrum.", "", "un nuovo ristorante in centro."),
    c("pp-mettere", "io", "Gdzie położyłem klucze?", "Dove", "le chiavi?"),
    c("pp-mettere", "tu", "Dodałeś sól do makaronu?", "", "il sale nella pasta?"),
    c("pp-mettere", "lui", "Anna włożyła czerwoną sukienkę.", "Anna", "il vestito rosso."),
    c("pp-chiudere", "io", "Zamknąłem drzwi na klucz.", "", "la porta a chiave."),
    c("pp-chiudere", "tu", "Zamknąłeś okno?", "", "la finestra?"),
    c("pp-chiudere", "loro", "Zamknęli sklep wcześniej.", "", "il negozio prima."),
    c("pp-dire", "lui", "Co powiedział lekarz?", "Che cosa", "il medico?"),
    c("pp-dire", "io", "Nic nie powiedziałem.", "Non", "niente."),
    c("pp-dire", "tu", "Powiedziałeś Marii prawdę?", "", "la verità a Maria?"),
    c("pp-avere", "io", "Wczoraj miałem ciężki dzień.", "Ieri", "una giornata difficile."),
    c("pp-avere", "noi", "Mieliśmy szczęście.", "", "fortuna."),
    c("pp-avere", "loro", "Mieli problem z samochodem.", "", "un problema con la macchina."),
    c("pp-andare", "io", "W zeszłym roku pojechałem do Włoch.", "L'anno scorso", "in Italia."),
    c("pp-andare", "lui", "Anna poszła do lekarza.", "Anna", "dal medico.", ["è andata"]),
    c("pp-andare", "noi", "W sobotę poszliśmy do kina.", "Sabato", "al cinema."),
    c("pp-andare", "tu", "Dokąd pojechałeś na wakacje?", "Dove", "in vacanza?"),
    c("pp-andare", "loro", "Marco i Luca pojechali nad morze.", "Marco e Luca", "al mare.", ["sono andati"]),
    c("pp-venire", "lui", "Paolo nie przyszedł na lekcję.", "Paolo non", "a lezione.", ["è venuto"]),
    c("pp-venire", "voi", "Przyjechaliście samochodem?", "", "in macchina?"),
    c("pp-venire", "loro", "Moje koleżanki przyszły na imprezę.", "Le mie amiche", "alla festa.", ["sono venute"]),
    c("pp-arrivare", "io", "Przyjechałem do Rzymu wczoraj wieczorem.", "", "a Roma ieri sera."),
    c("pp-arrivare", "lui", "Pociąg przyjechał z opóźnieniem.", "Il treno", "in ritardo.", ["è arrivato"]),
    c("pp-arrivare", "noi", "Dotarliśmy do hotelu o północy.", "", "in albergo a mezzanotte."),
    c("pp-partire", "lui", "Giulia wyjechała do Paryża.", "Giulia", "per Parigi.", ["è partita"]),
    c("pp-partire", "loro", "Autobusy odjechały.", "Gli autobus", ".", ["sono partiti"]),
    c("pp-partire", "tu", "Kiedy wyjechałeś z Polski?", "Quando", "dalla Polonia?"),
    c("pp-uscire", "io", "Wczoraj wieczorem wyszedłem z przyjaciółmi.", "Ieri sera", "con gli amici."),
    c("pp-uscire", "lui", "Mama wyszła godzinę temu.", "La mamma", "un'ora fa.", ["è uscita"]),
    c("pp-uscire", "voi", "Wychodziliście w sobotę?", "", "sabato?"),
    c("pp-tornare", "io", "Wróciłem do domu późno.", "", "a casa tardi."),
    c("pp-tornare", "loro", "Dzieci wróciły ze szkoły.", "I bambini", "da scuola.", ["sono tornati"]),
    c("pp-tornare", "tu", "Kiedy wróciłeś z wakacji?", "Quando", "dalle vacanze?"),
    c("pp-stare", "io", "Byłem w Neapolu przez trzy dni.", "", "a Napoli per tre giorni."),
    c("pp-stare", "lui", "W zeszłym tygodniu Marco źle się czuł.", "La settimana scorsa Marco", "male.", ["è stato"]),
    c("pp-stare", "noi", "Zostaliśmy w domu cały dzień.", "", "a casa tutto il giorno."),
    c("pp-essere", "tu", "Byłeś w Wenecji?", "", "a Venezia?"),
    c("pp-essere", "lui", "To był piękny dzień.", "", "una bella giornata.", ["è stata"]),
    c("pp-essere", "loro", "Moi rodzice byli we Włoszech dwa razy.", "I miei genitori", "in Italia due volte.", ["sono stati"]),
    c("pp-restare", "io", "Zostałem w biurze do siódmej.", "", "in ufficio fino alle sette."),
    c("pp-restare", "lui", "Laura została w domu.", "Laura", "a casa.", ["è restata"]),
    c("pp-restare", "noi", "Zostaliśmy w Rzymie tydzień.", "", "a Roma una settimana."),
    c("pp-entrare", "io", "Wszedłem do sklepu.", "", "nel negozio."),
    c("pp-entrare", "loro", "Złodzieje weszli przez okno.", "I ladri", "dalla finestra.", ["sono entrati"]),
    c("pp-entrare", "lui", "Kto wszedł?", "Chi", "?", ["è entrato"]),
  ];

  const PRONOUNS_IT = { io: "Io", tu: "Tu", noi: "Noi", voi: "Voi" };
  const PRONOUN_PL = /^(Ja|Ty|My|Wy) /;

  /* Włoski zwykle pomija zaimek, więc ramki dla io, tu, noi, voi też go nie podają. */
  function dropPronoun(slot) {
    if (PRONOUNS_IT[slot.personId] !== slot.before) return slot;
    const pl = slot.pl.replace(PRONOUN_PL, "");
    return Object.assign({}, slot, { before: "", pl: pl.charAt(0).toUpperCase() + pl.slice(1) });
  }

  function joinIt(before, answer, after) {
    let out = before ? before + " " + answer : answer;
    if (after) out += (/^[.,;:!?]/.test(after) ? "" : " ") + after;
    return out.charAt(0).toUpperCase() + out.slice(1);
  }

  const covered = {};
  const cards = [];
  const seenIds = {};

  function verbOf(verbId) {
    const verb = DATA.VERBS.find(function (item) { return item.id === verbId; });
    if (!verb) throw new Error("Brak czasownika " + verbId);
    return verb;
  }

  function sourceCard(verbId, personId) {
    const source = DATA.CARDS.find(function (card) { return card.id === verbId + ":" + personId; });
    if (!source) throw new Error("Brak karty " + verbId + ":" + personId);
    return source;
  }

  function push(id, verb, source, pl, before, after, answers, extra) {
    if (seenIds[id]) throw new Error("Podwójna karta " + id);
    seenIds[id] = true;
    if (/[àèéìòù]/.test(pl)) throw new Error("Włoski akcent w polskim zdaniu " + id);
    answers.forEach(function (answer) {
      if (source.answers.indexOf(answer) === -1) throw new Error("Odpowiedź spoza form " + id + ": " + answer);
    });
    cards.push(Object.assign({
      id: id,
      sentence: true,
      verbId: verb.id,
      group: verb.group,
      personId: source.personId,
      weight: source.weight,
      plSentence: pl,
      itBefore: before,
      itAfter: after,
      answers: answers,
      full: joinIt(before, answers[0], after),
      why: source.why + " Czasownik: " + verb.infinitive + " (" + verb.pl + ").",
      infinitive: verb.infinitive,
      pl: verb.pl,
      tense: source.tense,
      base: source.base,
    }, extra || {}));
  }

  FRAMES.concat(MORE).forEach(function (frame) {
    const verb = verbOf(frame.verbId);
    covered[frame.verbId] = (covered[frame.verbId] || 0) + 1;
    frame.slots.forEach(function (raw) {
      const slot = dropPronoun(raw);
      const source = sourceCard(frame.verbId, slot.personId);
      const before = slot.before || "";
      const after = slot.after || frame.after || "";
      const id = "sent:" + frame.verbId + ":" + slot.personId + (frame.id ? ":" + frame.id : "");
      const surface = before + " " + after;
      if (/[àèéìòù]/.test(surface)) throw new Error("Akcent w ramce " + id + ": " + surface);
      push(id, verb, source, slot.pl, before, after, source.answers.slice());
    });
  });

  const contextCount = {};
  CONTEXT.forEach(function (row) {
    const verb = verbOf(row.verbId);
    const source = sourceCard(row.verbId, row.personId);
    const key = row.verbId + ":" + row.personId;
    contextCount[key] = (contextCount[key] || 0) + 1;
    covered[row.verbId] = (covered[row.verbId] || 0) + 1;
    const id = "ctx:" + key + ":" + contextCount[key];
    const answers = row.answers || source.answers.slice();
    push(id, verb, source, row.pl, row.before, row.after, answers, { context: true, weight: 4 });
  });

  DATA.VERBS.forEach(function (verb) {
    if (!covered[verb.id]) throw new Error("Brak zdania dla " + verb.id);
    if (covered[verb.id] < 3) throw new Error("Za mało zdań dla " + verb.id + ": " + covered[verb.id]);
  });
  if (CONTEXT.length < 300) throw new Error("Za mało zdań w kontekście: " + CONTEXT.length);

  return { CARDS: cards, joinIt: joinIt };
});
