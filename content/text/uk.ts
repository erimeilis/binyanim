import type { Text } from './types';

const rules = new Intl.PluralRules('uk');
/** The form agreeing with a count: 1 корінь, 2 корені, 5 коренів. */
const plural = (n: number, one: string, few: string, many: string): string => {
  const form = rules.select(n);
  return form === 'one' ? one : form === 'few' ? few : many;
};
const number = (n: number): string => n.toLocaleString('uk');
const rootsWord = (n: number): string => plural(n, 'корінь', 'корені', 'коренів');

export const uk: Text = {
  title: {
    home: 'Binyanimator — головна',
    roots: 'Binyanimator — корені',
    rootsLetter: (letter) => `Binyanimator — корені на ${letter}`,
    search: (q) => `Binyanimator — пошук ${q}`,
    root: (root) => `Binyanimator — ${root}`,
    rootNotFound: 'Binyanimator — корінь не знайдено',
    notFound: 'Binyanimator — сторінку не знайдено',
    sharedRoot: (root) => `${root} — один корінь, сім біньянів · Binyanimator`,
  },
  description: 'Як утворюються форми івритських дієслів: корінь, модель біньяну та закінчення часу й особи.',
  nav: { primary: 'Головне меню', browse: 'Усі', browseNoun: 'корені', language: 'Мова' },
  theme: { system: 'як у системі', light: 'світла', dark: 'темна', label: (now, next) => `Тема: ${now}. Змінити на: ${next}` },
  search: {
    label: 'Пошук',
    site: 'Пошук на сайті',
    close: 'Закрити пошук',
    clear: 'Очистити пошук',
    placeholder: 'Форма дієслова, корінь або значення',
    searching: 'Шукаємо…',
    failed: 'Не вдалося виконати пошук — спробуйте ще раз.',
    intro: 'Шукайте форму дієслова, корінь або значення — івритом, українською чи англійською.',
    resultsFor: 'Результати для',
    quotes: ['«', '»'],
    none: 'Нічого не знайдено',
    root: 'корінь',
  },
  home: {
    heading: 'Як утворюються форми івритських дієслів',
    intro: 'Сім біньянів, розташованих у вигляді менори. Знайдіть будь-яку форму дієслова й подивіться, з чого вона складається.',
    binyanim: 'Сім біньянів',
    binyanimText:
      'Кожна гілка — це один біньян: його модель у минулому часі (C позначає кореневу літеру) і його значення. Пасивні біньяни вгорі, активні внизу, Гітпаʼель посередині.',
  },
  notFound: { heading: 'Сторінку не знайдено', back: 'Повернутися на головну' },
  loading: 'Завантаження…',
  roots: {
    pick: 'Виберіть першу літеру кореня.',
    letters: 'Літери',
    failed: 'Не вдалося завантажити корені — спробуйте ще раз.',
    none: 'Коренів на цю літеру немає.',
    startingWith: 'Корені на літеру',
    productive: (n) => plural(n, 'продуктивний', 'продуктивні', 'продуктивних'),
    productiveMeans: (min) => `(щонайменше у ${min} із 7 біньянів)`,
    badge: (count, productive) => `у ${count} із 7 біньянів${productive ? ', продуктивний' : ''}`,
  },
  count: { number, rootsWord, roots: (n) => `${number(n)} ${rootsWord(n)}` },
  root: {
    missing: {
      heading: 'Корінь не знайдено',
      text: 'Такого кореня тут немає. Знайдіть форму дієслова, корінь або значення через пошук угорі сторінки або',
      link: 'перегляньте всі корені',
      after: '.',
    },
    inBinyanim: (n) => `Корінь уживається в ${n} із 7 біньянів.`,
    failed: 'Не вдалося завантажити цей корінь — спробуйте ще раз.',
    verbNotHere: 'Цього дієслова немає в цьому корені. Виберіть дієслово на менорі.',
    tapVerb: 'Виберіть дієслово на менорі, щоб побачити всі його форми та як утворено кожну з них.',
    notes: 'Як поводиться цей корінь',
    noNotes: 'Цей корінь не має особливостей дієвідмінювання: його літери зберігаються в кожній формі.',
    letter: (k) => `Коренева літера ${k}`,
  },
  menorah: { active: 'Активні', passive: 'Пасивні' },
  verb: {
    formsOf: (lemma) => `Форми дієслова ${lemma}`,
    source: 'Джерело: Pealim',
    tapForm: 'Виберіть форму, щоб побачити, як її утворено.',
    changes: 'зміни в кореневих літерах',
  },
  words: {
    heading: 'Слова з цим коренем',
    other: 'Інші слова',
    pos: {
      noun: 'Іменники',
      adjective: 'Прикметники',
      adverb: 'Прислівники',
      preposition: 'Прийменники',
      pronoun: 'Займенники',
      conjunction: 'Сполучники',
      'cardinal numeral': 'Числівники',
      'ordinal numeral': 'Порядкові числівники',
      interjection: 'Вигуки',
    },
    genderShort: { masculine: 'ч. р.', feminine: 'ж. р.' },
    gender: { masculine: 'чоловічий рід', feminine: 'жіночий рід' },
    pattern: (pattern) => `модель ${pattern}`,
    actionNouns: (binyan) => `іменники дії біньяну ${binyan}`,
  },
  endings: { heading: 'Закінчення за часом і особою', person: 'Особа', prefix: 'Префікс', suffix: 'Суфікс' },
  tenses: 'Час',
  tenseTitle: { present: 'Теперішній', past: 'Минулий', future: 'Майбутній', imperative: 'Наказовий', infinitive: 'Інфінітив' },
  tense: {
    present: 'теперішній час',
    past: 'минулий час',
    future: 'майбутній час',
    imperative: 'наказовий спосіб',
    infinitive: 'інфінітив',
  },
  person: {
    ms: 'ч. р., одн.',
    fs: 'ж. р., одн.',
    mp: 'ч. р., мн.',
    fp: 'ж. р., мн.',
    '1s': 'я',
    '1p': 'ми',
    '2ms': 'ти (ч.)',
    '2fs': 'ти (ж.)',
    '2mp': 'ви (ч.)',
    '2fp': 'ви (ж.)',
    '3ms': 'він',
    '3fs': 'вона',
    '3p': 'вони',
    '3mp': 'вони (ч.)',
    '3fp': 'вони (ж.)',
  },
  breakdown: {
    parts: 'Частини форми, справа наліво',
    none: 'Розбору цієї форми ще немає.',
    root: 'Корінь',
    pattern: (binyan, tense) => `Модель біньяну ${binyan}, ${tense}:`,
    prefix: 'префікс',
    and: 'і',
    ending: 'закінчення',
    sameLetters: ' — ті самі літери в усіх семи біньянах.',
    noAffix: 'без префікса й закінчення; форма збігається з моделлю.',
    part: {
      root: (k) => `коренева літера ${k}`,
      vowelLetter: (k) => `замість кореневої літери ${k}`,
      pattern: () => 'модель',
      prefix: () => 'префікс',
      suffix: () => 'закінчення',
    },
  },
  change: {
    dropped: (k) => `Коренева літера ${k} в цій формі відсутня.`,
    'vowel-letter': (k) => `Коренева літера ${k} записана тут як літера на позначення голосного.`,
    assimilated: (k) => `Коренева літера ${k} злилася з наступною літерою.`,
    metathesis: (k) => `Коренева літера ${k} помінялася місцями з ת моделі.`,
    doubled: (k) => `Коренева літера ${k} пишеться в цій формі двічі.`,
  },
  hitpael: {
    metathesis:
      'У біньяні Гітпаʼель перша коренева літера ס, ש, צ або ז міняється місцями з ת моделі (після צ літера ת стає ט, після ז — ד).',
    assimilated: 'У біньяні Гітпаʼель літера ת моделі зливається з першою кореневою літерою ד, ט або ת.',
  },
  binyan: {
    paal: { name: 'Пааль', sense: 'Простий активний: основна дія.' },
    nifal: { name: 'Ніфʼаль', sense: 'Пасив або зворотна дія до біньяну Пааль: зазнавати дії або робити щось із собою.' },
    piel: { name: 'Піʼель', sense: 'Активний, часто підсилювальний або такий, що спричиняє стан.' },
    pual: { name: 'Пуʼаль', sense: 'Пасив до біньяну Піʼель.' },
    hifil: { name: 'Гіфʼіль', sense: 'Каузативний: спричиняти щось або спонукати когось до дії.' },
    hufal: { name: 'Гуфʼаль', sense: 'Пасив до біньяну Гіфʼіль.' },
    hitpael: { name: 'Гітпаʼель', sense: 'Зворотний або взаємний: робити щось із собою або одне з одним.' },
  },
  meaning: {
    passiveOf: (lemma, meaning) => `пасив до ${lemma}${meaning ? ` (${meaning})` : ''}`,
    rarelyUsed: (lemma, meaning) => `рідковживане; пасив до ${lemma}${meaning ? ` — ${meaning}` : ''}`,
  },
  footer: 'Форми дієслів узято з Pealim',
  notes: {
    'The final radical of this word can assimilate with the suffix in inflected forms.':
      'Остання коренева літера цього слова може зливатися із суфіксом у змінених формах.',
    'The final radical of this word disappears or turns into a vowel in inflected forms.':
      'Остання коренева літера цього слова випадає або перетворюється на голосний у змінених формах.',
    'The final radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.':
      'Остання коренева літера цього слова гортанна. Вона не може мати дагеша, а сусідні голосні можуть змінюватися.',
    'The final radical of this word is guttural; this affects the adjacent vowels.':
      'Остання коренева літера цього слова гортанна; це впливає на сусідні голосні.',
    'The first radical of this word can assimilate with the second radical in inflected forms.':
      'Перша коренева літера цього слова може зливатися з другою у змінених формах.',
    'The first radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.':
      'Перша коренева літера цього слова гортанна. Вона не може мати дагеша, а сусідні голосні можуть змінюватися.',
    'The first radical of this word is guttural; this affects the adjacent vowels.':
      'Перша коренева літера цього слова гортанна; це впливає на сусідні голосні.',
    'The initial radical of this word disappears or turns into a vowel in inflected forms.':
      'Перша коренева літера цього слова випадає або перетворюється на голосний у змінених формах.',
    'The middle and final radicals of this word are identical. This word is conjugated according to the geminate root model.':
      'Середня й остання кореневі літери цього слова однакові. Воно змінюється за моделлю коренів із подвоєною літерою.',
    'The middle and final radicals of this word are identical. This word is conjugated according to the polel model.':
      'Середня й остання кореневі літери цього слова однакові. Воно змінюється за моделлю «полель».',
    'The middle radical of this word disappears or turns into a vowel in inflected forms.':
      'Середня коренева літера цього слова випадає або перетворюється на голосний у змінених формах.',
    'The middle radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.':
      'Середня коренева літера цього слова гортанна. Вона не може мати дагеша, а сусідні голосні можуть змінюватися.',
    'The middle radical of this word is guttural; this affects the adjacent vowels.':
      'Середня коренева літера цього слова гортанна; це впливає на сусідні голосні.',
    'The middle radical of this word is weak. This word is conjugated according to the polel model.':
      'Середня коренева літера цього слова слабка. Воно змінюється за моделлю «полель».',
    'This verb is stative. It is conjugated with a patach in the future tense and imperative.':
      'Це дієслово стану. У майбутньому часі та наказовому способі воно має голосний патах.',
    'This word has a 4-letter root. The second and third letters of the root occupy the place reserved for the middle radical in the inflection model.':
      'Це слово має чотирилітерний корінь. Друга й третя літери кореня займають у моделі місце середньої кореневої літери.',
  },
};
