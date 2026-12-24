import type { Text } from './types';

const rules = new Intl.PluralRules('ro');
const number = (n: number): string => n.toLocaleString('ro');
/** 1 rădăcină, 2 rădăcini, 20 de rădăcini. */
const rootsWord = (n: number): string => {
  const form = rules.select(n);
  return form === 'one' ? 'rădăcină' : form === 'few' ? 'rădăcini' : 'de rădăcini';
};
/** 1 cuvânt, 2 cuvinte, 20 de cuvinte. */
const wordsWord = (n: number): string => {
  const form = rules.select(n);
  return form === 'one' ? 'cuvânt' : form === 'few' ? 'cuvinte' : 'de cuvinte';
};

export const ro: Text = {
  title: {
    home: 'Binyanimator — pagina principală',
    roots: 'Binyanimator — rădăcini',
    rootsLetter: (letter) => `Binyanimator — rădăcini cu ${letter}`,
    search: (q) => `Binyanimator — căutare ${q}`,
    root: (root) => `Binyanimator — ${root}`,
    mishkalim: 'Binyanimator — mishkalim: roata tiparelor nominale',
    mishkal: (template) => `Binyanimator — mishkal ${template}`,
    rootNotFound: 'Binyanimator — rădăcina nu a fost găsită',
    notFound: 'Binyanimator — pagina nu a fost găsită',
    sharedRoot: (root) => `${root} — o rădăcină, șapte binyanim · Binyanimator`,
  },
  description: 'Cum se construiesc formele verbelor ebraice: rădăcina, tiparul binyanului și terminația de timp și persoană.',
  nav: { primary: 'Meniu principal', browse: 'Toate', browseNoun: 'rădăcinile', language: 'Limba', mishkalim: 'Mishkalim' },
  theme: { light: 'luminoasă', dark: 'întunecată', label: (now, next) => `Tema: ${now}. Schimbați în: ${next}` },
  search: {
    label: 'Căutare',
    site: 'Căutare pe site',
    close: 'Închideți căutarea',
    clear: 'Ștergeți căutarea',
    placeholder: 'Formă verbală, rădăcină sau sens',
    searching: 'Se caută…',
    failed: 'Căutarea nu a reușit — încercați din nou.',
    intro: 'Căutați o formă verbală, o rădăcină sau un sens, în ebraică, română sau engleză.',
    resultsFor: 'Rezultate pentru',
    quotes: ['„', '”'],
    none: 'Niciun rezultat',
    root: 'rădăcina',
  },
  home: {
    heading: 'Cum se construiesc formele verbelor ebraice',
    intro: 'Șapte binyanim, așezați ca o menora. Căutați orice formă verbală ca să vedeți din ce este alcătuită.',
    binyanim: 'Cei șapte binyanim',
    binyanimText:
      "Fiecare braț este un binyan: tiparul lui la trecut (C marchează o literă a rădăcinii) și ce înseamnă. Cei pasivi sunt sus, cei activi jos, iar Hitpa'el la mijloc.",
  },
  notFound: { heading: 'Pagina nu a fost găsită', back: 'Înapoi la pagina principală' },
  loading: 'Se încarcă…',
  roots: {
    pick: 'Alegeți prima literă a rădăcinii.',
    letters: 'Litere',
    failed: 'Rădăcinile nu au putut fi încărcate — încercați din nou.',
    none: 'Nu există rădăcini cu această literă.',
    startingWith: 'Rădăcini care încep cu',
    productive: (n) => (n === 1 ? 'productivă' : 'productive'),
    productiveMeans: (min) => `(în cel puțin ${min} din cei 7 binyanim)`,
    badge: (count, productive) => `în ${count} din cei 7 binyanim${productive ? ', productivă' : ''}`,
  },
  count: { number, rootsWord, roots: (n) => `${number(n)} ${rootsWord(n)}` },
  root: {
    missing: {
      heading: 'Rădăcina nu a fost găsită',
      text: 'Nu există o astfel de rădăcină aici. Căutați o formă verbală, o rădăcină sau un sens cu căutarea din partea de sus a paginii sau',
      link: 'răsfoiți rădăcinile',
      after: '.',
    },
    inBinyanim: (n) => `Rădăcină prezentă în ${n} din cei 7 binyanim.`,
    failed: 'Această rădăcină nu a putut fi încărcată — încercați din nou.',
    verbNotHere: 'Acest verb nu aparține rădăcinii. Alegeți un verb de pe menora.',
    tapVerb: 'Alegeți un verb de pe menora ca să vedeți toate formele lui și cum se construiește fiecare.',
    notes: 'Cum se comportă această rădăcină',
    noNotes: 'Această rădăcină nu are particularități de conjugare: literele ei se păstrează în toate formele.',
    letter: (k) => `Litera ${k} a rădăcinii`,
  },
  menorah: { active: 'Activ', passive: 'Pasiv' },
  verb: {
    formsOf: (lemma) => `Formele verbului ${lemma}`,
    source: 'Sursa: Pealim',
    tapForm: 'Alegeți o formă ca să vedeți cum se construiește.',
    changes: 'modificări ale literelor rădăcinii',
  },
  words: {
    heading: 'Cuvinte cu această rădăcină',
    other: 'Alte cuvinte',
    pos: {
      noun: 'Substantive',
      adjective: 'Adjective',
      adverb: 'Adverbe',
      preposition: 'Prepoziții',
      pronoun: 'Pronume',
      conjunction: 'Conjuncții',
      'cardinal numeral': 'Numerale',
      'ordinal numeral': 'Numerale ordinale',
      interjection: 'Interjecții',
    },
    genderShort: { masculine: 'm.', feminine: 'f.' },
    gender: { masculine: 'masculin', feminine: 'feminin' },
    pattern: (pattern) => `tiparul ${pattern}`,
    actionNouns: (binyan) => `substantive de acțiune din ${binyan}`,
    pluralShort: 'pl.',
    otherEnding: { masculine: 'masculin, cu terminația ־וֹת, obișnuită la feminin', feminine: 'feminin, cu terminația ־ִים, obișnuită la masculin' },
  },
  mishkalim: {
    heading: 'Mishkalim: roata tiparelor nominale',
    intro: 'Un mishkal este un tipar care face dintr-o rădăcină un substantiv sau un adjectiv, așa cum un binyan face din ea un verb. Fiecare tipar este scris aici pe rădăcina ק־ט־ל. Alegeți un tipar pentru a-i vedea cuvintele.',
    wheel: 'Roata tiparelor nominale',
    tendency: 'Familiile sunt tendințe, nu reguli: un tipar poate avea mai multe sensuri.',
    size: 'O etichetă mai mare înseamnă mai multe cuvinte cu acest tipar pe site.',
    outer: 'Inelul interior cuprinde tiparele cele mai tipice ale fiecărei familii. Inelul exterior cuprinde alte tipare frecvente.',
    other: 'Alte tipare',
    failed: 'Numărul de cuvinte nu a putut fi încărcat — tiparele sunt afișate fără el.',
    shapeFailed: 'Acest tipar nu a putut fi încărcat — încercați din nou.',
    back: 'Toate tiparele',
    familyLabel: 'Familia',
    family: { people: 'Oameni', instruments: 'Unelte', places: 'Locuri', actions: 'Acțiuni', qualities: 'Calități', conditions: 'Stări' },
    noFamily: 'Fără un sens unic: cuvintele cu acest tipar nu au unul comun.',
    empty: 'Încă nu există pe site cuvinte cu acest tipar.',
    words: (n) => `${number(n)} ${wordsWord(n)}`,
    masculineOt: (n, m) => `Substantive masculine de aici care au la plural terminația ־וֹת: ${number(n)} din ${number(m)}.`,
    pluralsHeading: 'Substantive masculine cu terminația ־וֹת',
    plurals: 'Unele substantive masculine primesc la plural terminația ־וֹת (חַלּוֹן, חַלּוֹנוֹת). Ține de forma cuvântului, ca o tendință cu multe excepții: o vocală o sau u aproape de sfârșit și unele tipare. Nu ține de sens.',
    pluralsSource: 'Pat-El, Comparative Semitic and Hebrew Plural Morphemes (2021)',
    meaning: {
      qattal: 'meserii și oameni care fac ceva în mod obișnuit',
      qatlan: 'o persoană cu o trăsătură sau o ocupație',
      maqtel: 'unelte și aparate',
      maqtela: 'unelte și aparate',
      miqtelet: 'unelte și aparate',
      miqtal: 'locuri',
      miqtala: 'locuri',
      qtila: "substantivul de acțiune al lui Pa'al",
      qittul: "substantivul de acțiune al lui Pi'el",
      haqtala: "substantivul de acțiune al lui Hif'il",
      aqtala: "substantivul de acțiune al lui Hif'il",
      heqtel: "substantivul de acțiune al lui Hif'il",
      hiqqatlut: "substantivul de acțiune al lui Nif'al",
      hitqatlut: "substantivul de acțiune al lui Hitpa'el",
      qattala: "un substantiv de acțiune al lui Pi'el, mai rar",
      tqula: 'substantive de acțiune ale rădăcinilor cu litera din mijloc slabă',
      qatil: 'se poate face: casabil, comestibil',
      qatul: 'starea care rezultă dintr-o acțiune',
      mequttal: 'starea care rezultă dintr-o acțiune',
      muqtal: 'starea care rezultă dintr-o acțiune',
      qatol: 'culori și calități',
      qatel: 'stări și calități',
      qotel: 'cel care face acțiunea: meserii și roluri',
      qattelet: 'boli',
      qatlut: 'stări și calități abstracte',
      qittalon: 'stări și calități abstracte',
      qtaltal: 'o nuanță mai slabă: -iu, -ui',
      qtili: 'legat de ceva',
    },
  },
  endings: { heading: 'Terminații după timp și persoană', person: 'Persoana', prefix: 'Prefix', suffix: 'Sufix' },
  tenses: 'Timp',
  tenseTitle: { present: 'Prezent', past: 'Trecut', future: 'Viitor', imperative: 'Imperativ', infinitive: 'Infinitiv' },
  tense: { present: 'prezent', past: 'trecut', future: 'viitor', imperative: 'imperativ', infinitive: 'infinitiv' },
  person: {
    ms: 'm. sg.',
    fs: 'f. sg.',
    mp: 'm. pl.',
    fp: 'f. pl.',
    '1s': 'eu',
    '1p': 'noi',
    '2ms': 'tu (m.)',
    '2fs': 'tu (f.)',
    '2mp': 'voi (m.)',
    '2fp': 'voi (f.)',
    '3ms': 'el',
    '3fs': 'ea',
    '3p': 'ei / ele',
    '3mp': 'ei',
    '3fp': 'ele',
  },
  breakdown: {
    parts: 'Părțile formei, de la dreapta la stânga',
    none: 'Această formă nu are încă o analiză.',
    root: 'Rădăcina',
    pattern: (binyan, tense) => `Tiparul ${binyan}, ${tense}:`,
    prefix: 'prefixul',
    and: 'și',
    ending: 'terminația',
    sameLetters: ' — aceleași litere în toți cei șapte binyanim.',
    noAffix: 'fără prefix sau terminație; forma este chiar tiparul.',
    part: {
      root: (k) => `litera ${k} a rădăcinii`,
      vowelLetter: (k) => `ține locul literei ${k} a rădăcinii`,
      pattern: () => 'tipar',
      prefix: () => 'prefix',
      suffix: () => 'terminație',
    },
  },
  change: {
    dropped: (k) => `Litera ${k} a rădăcinii lipsește din această formă.`,
    'vowel-letter': (k) => `Litera ${k} a rădăcinii este scrisă aici ca literă vocalică.`,
    assimilated: (k) => `Litera ${k} a rădăcinii s-a contopit cu litera următoare.`,
    metathesis: (k) => `Litera ${k} a rădăcinii și-a schimbat locul cu ת din tipar.`,
    doubled: (k) => `Litera ${k} a rădăcinii se scrie de două ori în această formă.`,
  },
  hitpael: {
    metathesis:
      "În Hitpa'el, o primă literă a rădăcinii ס, ש, צ sau ז își schimbă locul cu ת din tipar (după צ, ת devine ט, iar după ז devine ד).",
    assimilated: "În Hitpa'el, ת din tipar se contopește cu o primă literă a rădăcinii ד, ט sau ת.",
  },
  binyan: {
    paal: { name: "Pa'al", sense: 'Activ simplu: acțiunea de bază.' },
    nifal: { name: "Nif'al", sense: "Pasiv sau reflexiv al lui Pa'al: a suferi acțiunea sau a o face asupra ta." },
    piel: { name: "Pi'el", sense: 'Activ, adesea intensiv sau care provoacă o stare.' },
    pual: { name: "Pu'al", sense: "Pasivul lui Pi'el." },
    hifil: { name: "Hif'il", sense: 'Cauzativ: a face să se întâmple ceva sau a pune pe cineva să acționeze.' },
    hufal: { name: "Huf'al", sense: "Pasivul lui Hif'il." },
    hitpael: { name: "Hitpa'el", sense: 'Reflexiv sau reciproc: acțiune asupra propriei persoane sau a unuia asupra altuia.' },
  },
  meaning: {
    passiveOf: (lemma, meaning) => `pasivul lui ${lemma}${meaning ? ` (${meaning})` : ''}`,
    rarelyUsed: (lemma, meaning) => `rar folosit; pasivul lui ${lemma}${meaning ? ` — ${meaning}` : ''}`,
  },
  footer: 'Formele verbale provin de la Pealim',
  notes: {
    'The final radical of this word can assimilate with the suffix in inflected forms.':
      'Ultima literă a rădăcinii acestui cuvânt se poate contopi cu sufixul în formele flexionate.',
    'The final radical of this word disappears or turns into a vowel in inflected forms.':
      'Ultima literă a rădăcinii acestui cuvânt dispare sau devine vocală în formele flexionate.',
    'The final radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.':
      'Ultima literă a rădăcinii acestui cuvânt este guturală. Nu poate primi dageș, iar vocalele alăturate se pot schimba.',
    'The final radical of this word is guttural; this affects the adjacent vowels.':
      'Ultima literă a rădăcinii acestui cuvânt este guturală; aceasta influențează vocalele alăturate.',
    'The first radical of this word can assimilate with the second radical in inflected forms.':
      'Prima literă a rădăcinii acestui cuvânt se poate contopi cu a doua în formele flexionate.',
    'The first radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.':
      'Prima literă a rădăcinii acestui cuvânt este guturală. Nu poate primi dageș, iar vocalele alăturate se pot schimba.',
    'The first radical of this word is guttural; this affects the adjacent vowels.':
      'Prima literă a rădăcinii acestui cuvânt este guturală; aceasta influențează vocalele alăturate.',
    'The initial radical of this word disappears or turns into a vowel in inflected forms.':
      'Prima literă a rădăcinii acestui cuvânt dispare sau devine vocală în formele flexionate.',
    'The middle and final radicals of this word are identical. This word is conjugated according to the geminate root model.':
      'Litera din mijloc și ultima literă a rădăcinii acestui cuvânt sunt identice. Cuvântul se conjugă după modelul rădăcinilor geminate.',
    'The middle and final radicals of this word are identical. This word is conjugated according to the polel model.':
      'Litera din mijloc și ultima literă a rădăcinii acestui cuvânt sunt identice. Cuvântul se conjugă după modelul „polel”.',
    'The middle radical of this word disappears or turns into a vowel in inflected forms.':
      'Litera din mijloc a rădăcinii acestui cuvânt dispare sau devine vocală în formele flexionate.',
    'The middle radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.':
      'Litera din mijloc a rădăcinii acestui cuvânt este guturală. Nu poate primi dageș, iar vocalele alăturate se pot schimba.',
    'The middle radical of this word is guttural; this affects the adjacent vowels.':
      'Litera din mijloc a rădăcinii acestui cuvânt este guturală; aceasta influențează vocalele alăturate.',
    'The middle radical of this word is weak. This word is conjugated according to the polel model.':
      'Litera din mijloc a rădăcinii acestui cuvânt este slabă. Cuvântul se conjugă după modelul „polel”.',
    'This verb is stative. It is conjugated with a patach in the future tense and imperative.':
      'Acesta este un verb de stare. La viitor și la imperativ se conjugă cu vocala patah.',
    'This word has a 4-letter root. The second and third letters of the root occupy the place reserved for the middle radical in the inflection model.':
      'Acest cuvânt are o rădăcină de patru litere. A doua și a treia literă a rădăcinii ocupă în tipar locul literei din mijloc.',
  },
};
