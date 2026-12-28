import {
  BannerDefinition,
  FiftyFiftyOutcome,
  GachaItem,
  GachaPullResult,
  GachaRarity,
  GachaState,
  RotationCycleDays,
} from '../types/study';

export const WISH_COST = 160;
export const TEN_WISH_COST = 1600;

export const BANNER_ASTRAL_ART = '/src/assets/images/banner_featured_astral_1798448266019.jpg';
export const BANNER_CHRONOS_ART = '/src/assets/images/banner_rerun_chronos_1798449206645.jpg';

// Stable UTC anchor so weekly banner rotations advance automatically in real time
const ROTATION_EPOCH_MS = Date.UTC(2026, 11, 28, 0, 0, 0); // 2026-12-28 00:00 UTC

export const ANTI_ABUSE_RULES = {
  MIN_VERIFIED_SECONDS_FOR_FULL_TASK_REWARD: 180, // 3 real timer minutes
  QUICK_CHECK_WINDOW_MS: 10 * 60 * 1000, // 10 minutes
  MAX_FULL_UNVERIFIED_CHECKS_IN_WINDOW: 3,
  SPARKS_PER_FOCUS_MINUTE: 12,
  SPARKS_CHECK_IN: 80,
  SPARKS_VERIFIED_TASK: 100,
  SPARKS_UNVERIFIED_TASK: 10,
};

export const GACHA_CATALOG: GachaItem[] = [
  // 5★ LIMITED ROTATING CHARACTERS (4)
  {
    id: 'char-lyra',
    name: 'Лира',
    title: 'Звёздный астроном',
    rarity: 5,
    type: 'character',
    element: 'Звёзды',
    description:
      'Ищет порядок в хаосе ночного неба. Напоминает, что даже самый большой путь начинается с одной ясной точки.',
    image: '/src/assets/images/char_5_lyra_1798448266365.jpg',
    isFeatured: true,
    bonus: {
      type: 'long_sprint',
      label: 'Спринты 15 и 25 мин',
      shortHint: 'Усиливает награду за завершение длинного спринта (15 или 25 мин).',
      basePct: 7,
      stepPerConstellation: 0.5,
      maxPct: 10,
    },
    quotes: [
      '«Не нужно видеть всю карту неба. Просто выбери первую звезду.»',
      '«Пятнадцать минут чистого света лучше, чем час в полумраке.»',
      '«У тебя уже складывается своё созвездие привычек. Я отмечаю каждую точку.»',
    ],
    lore: [
      {
        title: 'Сломанный телескоп',
        text: 'В юности Лира часами злилась, что её линза даёт мутное изображение. Наставник показал ей, что даже с трещиной можно найти главную ось неба — нужно просто перестать отворачиваться после первой неудачи.',
        unlockLevel: 4,
      },
      {
        title: 'Ночная тетрадь',
        text: 'Самые дорогие записи Лиры — не расчёты орбит, а короткие пометки «сегодня села за стол, хотя не хотелось». Она считает их доказательством настоящей силы.',
        unlockLevel: 5,
      },
    ],
  },
  {
    id: 'char-morpheus',
    name: 'Морфеус',
    title: 'Ткач сновидений',
    rarity: 5,
    type: 'character',
    element: 'Сны',
    description:
      'Хранит в часовых кольцах недосказанные идеи. Помогает собраться, когда голова совсем отказывается включаться.',
    image: '/src/assets/images/char_5_morpheus_1798449204782.jpg',
    isFeatured: true,
    bonus: {
      type: 'first_task_day',
      label: 'Первая задача дня',
      shortHint: 'Усиливает Искры за первую выполненную задачу за день.',
      basePct: 7,
      stepPerConstellation: 0.5,
      maxPct: 10,
    },
    quotes: [
      '«Самый тяжёлый шаг — открыть глаза и начать первую задачу. Дальше тише.»',
      '«Хорошая мысль похожа на сон: если не записать сразу, она растает.»',
      '«Ты возвращаешься сюда даже в сонные дни. Это редкое упорство.»',
    ],
    lore: [
      {
        title: 'Зал тихих часов',
        text: 'Морфеус собрал коллекцию остановившихся часов, которые люди бросали на полпути. Каждый раз, когда кто-то доводит первое дело дня до конца, одни из них снова начинают тикать.',
        unlockLevel: 4,
      },
      {
        title: 'Колыбельная для шума',
        text: 'Он не гонит тревожные мысли силой, а складывает их в конверт до конца спринта. «Проверим после сигнала — а пока просто работай».',
        unlockLevel: 5,
      },
    ],
  },
  {
    id: 'char-valkyria',
    name: 'Валькирия',
    title: 'Клинок зари',
    rarity: 5,
    type: 'character',
    element: 'Рассвет',
    description:
      'Стратег утренних побед. Учит закрывать одну главную задачу до того, как отвлечёт что угодно ещё.',
    image: '/src/assets/images/char_5_valkyria_1798449205101.jpg',
    isFeatured: true,
    bonus: {
      type: 'deep_sprint',
      label: 'Спринт 25 мин',
      shortHint: 'Усиливает награду за завершение глубокого спринта на 25 минут.',
      basePct: 7,
      stepPerConstellation: 0.5,
      maxPct: 10,
    },
    quotes: [
      '«Одна ясная цель. Один рывок. Всё лишнее подождёт за дверью.»',
      '«Двадцать пять минут честной битвы стоят целого дня сомнений.»',
      '«Я вижу твою выдержку. Рядом с тобой даже рассвет приходит точнее.»',
    ],
    lore: [
      {
        title: 'Первый рубеж',
        text: 'Когда-то Валькирия пыталась защищать все границы сразу и выгорела за месяц. Тогда она научилась выбирать один участок за раз — и больше не проигрывала.',
        unlockLevel: 4,
      },
      {
        title: 'Обещание на рассвете',
        text: 'Перед каждым длинным походом она записывает одну фразу: «Сначала главное». Её меч лёгкий, но привычка — тяжелее стали.',
        unlockLevel: 5,
      },
    ],
  },
  {
    id: 'char-kaito',
    name: 'Кайто',
    title: 'Хранитель глубин',
    rarity: 5,
    type: 'character',
    element: 'Поток',
    description:
      'Спокойный алхимик прилива. Знает цену ровного ритма без выгорания и пустой суеты.',
    image: '/src/assets/images/char_5_kaito_1798449205174.jpg',
    isFeatured: true,
    bonus: {
      type: 'focus_minutes',
      label: 'Каждая минута фокуса',
      shortHint: 'Добавляет бонус к Искрам за каждую реальную минуту по таймеру.',
      basePct: 7,
      stepPerConstellation: 0.5,
      maxPct: 10,
    },
    quotes: [
      '«Вода не спешит и всё равно точит камень. Просто держи дыхание.»',
      '«Каждая минута, что ты не отвлёкся, уже работает на тебя.»',
      '«Мне нравится этот ровный ритм. В нём не нужно себя ломать.»',
    ],
    lore: [
      {
        title: 'Тихая заводь',
        text: 'Кайто вырос у бурного моря, но учился концентрации в маленькой заводи. Он говорит, что скорость приходит сама, когда исчезает рябь от лишних вкладок.',
        unlockLevel: 4,
      },
      {
        title: 'Мера глубины',
        text: 'Он измеряет день не подвигами, а минутами тишины. Стоит накопить их по капле — и результат неизбежно поднимается, как прилив.',
        unlockLevel: 5,
      },
    ],
  },

  // 5★ STANDARD POOL (50/50 LOSS POOL)
  {
    id: 'char-vain',
    name: 'Вэйн',
    title: 'Хранитель архива',
    rarity: 5,
    type: 'character',
    element: 'Архив',
    description:
      'Спокойный фехтовальщик и библиофил. Учит раскладывать сложные темы на ровные, понятные строки.',
    image: '/src/assets/images/char_5_vain_1798448266033.jpg',
    isStandardFiveStar: true,
    bonus: {
      type: 'verified_task',
      label: 'Честная задача (≥ 3 мин)',
      shortHint: 'Усиливает Искры за задачу, над которой таймер шёл от 3 минут.',
      basePct: 7,
      stepPerConstellation: 0.5,
      maxPct: 10,
    },
    quotes: [
      '«Порядок на странице рождает порядок в голове. Начнём без спешки.»',
      '«Не закрывай задачу галочкой ради галочки — побудь с ней хотя бы три минуты.»',
      '«Редкий читатель возвращается к трудным главам сам. Ты справляешься достойно.»',
    ],
    lore: [
      {
        title: 'Переплёт без названия',
        text: 'В архиве Вэйна хранится книга с пустой обложкой. В ней он собирает чужие черновики и ошибки, напоминая: чистовик не появляется без кривых первых строк.',
        unlockLevel: 4,
      },
      {
        title: 'Ключ от верхних полок',
        text: 'Самые сложные знания Вэйн открывает только тем, кто не торопится. «Три минуты внимания честнее, чем десять обещаний начать завтра».',
        unlockLevel: 5,
      },
    ],
  },
  {
    id: 'char-aurelia',
    name: 'Аурелия',
    title: 'Алхимик рассвета',
    rarity: 5,
    type: 'character',
    element: 'Пламя',
    description:
      'Носит в фонаре неугасимое тепло любопытства. Помогает зажечь интерес там, где его совсем не осталось.',
    image: '/src/assets/images/char_5_aurelia_1798448266882.jpg',
    isStandardFiveStar: true,
    bonus: {
      type: 'streak_active',
      label: 'Серия от 2 дней',
      shortHint: 'Когда серия активности 2+ дня, усиливает все заработанные Искры.',
      basePct: 7,
      stepPerConstellation: 0.5,
      maxPct: 10,
    },
    quotes: [
      '«Даже маленькая искра согревает, если приходить к ней каждый день.»',
      '«Огонёк не погас — значит, вчерашний труд всё ещё греет сегодняшний.»',
      '«Любопытство — лучшая магия. Рядом с тобой фонарь светит заметно ярче.»',
    ],
    lore: [
      {
        title: 'Формула тепла',
        text: 'Аурелия искала эликсир бесконечного вдохновения, но нашла кое-что проще: короткий ежедневный ритуал, который не даёт углю остыть до конца.',
        unlockLevel: 4,
      },
      {
        title: 'Два дня подряд',
        text: 'В её мастерской висит записка: «Один день — случайность, два — уже пламя». Она радуется не длине серии, а самому факту возвращения.',
        unlockLevel: 5,
      },
    ],
  },

  // 4★ CHARACTERS (4)
  {
    id: 'char-noah',
    name: 'Ноа',
    title: 'Следопыт времени',
    rarity: 4,
    type: 'character',
    element: 'Ветер',
    description:
      'Верит в короткие вылазки по 5 минут вместо долгих сборов. Всегда знает, с чего легче начать.',
    image: '/src/assets/images/char_4_noah_1798448267034.jpg',
    bonus: {
      type: 'warmup_sprint',
      label: 'Спринт 5 мин',
      shortHint: 'Усиливает награду за завершение короткого спринта на 5 минут.',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Пять минут — не страшно! Давай просто заглянем в задачу одним глазком.»',
      '«Видишь? Стоило только тронуться с места, и ветер уже дует в спину.»',
      '«С тобой даже скучные разминки превращаются в нормальное приключение.»',
    ],
    lore: [
      {
        title: 'Старый компас',
        text: 'Компас Ноа никогда не показывает на север — только на самый короткий подъём на тропе. Так он научился не застревать перед высокими перевалами.',
        unlockLevel: 4,
      },
      {
        title: 'Правило пяти минут',
        text: 'Он клянётся, что восемь из десяти долгих дел на самом деле начинаются со слов «ну ладно, только на пять минут».',
        unlockLevel: 5,
      },
    ],
  },
  {
    id: 'char-sirena',
    name: 'Сирена',
    title: 'Композитор тишины',
    rarity: 4,
    type: 'character',
    element: 'Тишина',
    description:
      'Настраивает ритм так, чтобы мысли не разбегались. Её любимый инструмент — ровный фоновый шум.',
    image: '/src/assets/images/char_4_sirena_1798448268352.jpg',
    bonus: {
      type: 'check_in',
      label: 'Якорь внимания',
      shortHint: 'Усиливает Искры за вовремя подтверждённую автопроверку фокуса.',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Послушай паузу между звуками. Возвращаться в ритм проще, чем кажется.»',
      '«Когда я подаю знак — просто проверь, где сейчас твои мысли. Без упрёков.»',
      '«Ты отлично держишь темп. В такой тишине хочется остаться надолго.»',
    ],
    lore: [
      {
        title: 'Нота возвращения',
        text: 'Сирена заметила, что люди теряют мотивацию не из-за отвлечений, а из-за стыда после них. Поэтому её звонок звучит мягко, как напоминание, а не как тревога.',
        unlockLevel: 4,
      },
      {
        title: 'Запись дождя',
        text: 'В её сумке — десятки старых кассет с ровным шумом дождя и ветра. Она говорит, что тишина иногда бывает слишком громкой, и её нужно слегка приглушить.',
        unlockLevel: 5,
      },
    ],
  },
  {
    id: 'char-elena',
    name: 'Елена',
    title: 'Картограф рассвета',
    rarity: 4,
    type: 'character',
    element: 'Карта',
    description:
      'Размечает сложный курс на короткие маршруты, чтобы всегда было видно, сколько уже пройдено.',
    image: '/src/assets/images/char_4_elena_1798449205629.jpg',
    bonus: {
      type: 'subtasks_task',
      label: 'Задачи с микрошагами',
      shortHint: 'Усиливает Искры за задачу, в которой отмечен хотя бы один микрошаг.',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Разбей большую гору на три маленьких шага — и дорога сразу покажется короче.»',
      '«Каждый отмеченный пункт на карте — это уже пройденный километр.»',
      '«Люблю твои списки. В них всё меньше тумана и всё больше ясных линий.»',
    ],
    lore: [
      {
        title: 'Белое пятно',
        text: 'В первой экспедиции Елена испугалась пустой карты. Теперь она всегда ставит на ней хотя бы одну крошечную отметку, прежде чем идти дальше.',
        unlockLevel: 4,
      },
      {
        title: 'Двойная линия',
        text: 'Самый любимый момент дня у Елены — не финиш целиком, а строка, где все мелкие пункты наконец складываются в одну законченную дорогу.',
        unlockLevel: 5,
      },
    ],
  },
  {
    id: 'char-ren',
    name: 'Рэн',
    title: 'Часовщик тишины',
    rarity: 4,
    type: 'character',
    element: 'Механика',
    description:
      'Следит за ходом таймера и бережёт каждую минуту честной концентрации.',
    image: '/src/assets/images/char_4_ren_1798449205381.jpg',
    bonus: {
      type: 'any_sprint',
      label: 'Любой завершённый спринт',
      shortHint: 'Усиливает награду за завершение спринта на 5, 15 или 25 минут.',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Механизм любит точность. Запусти таймер — и я послежу за временем.»',
      '«Ни одна честная минута не теряется, даже если сегодня всё идёт медленнее.»',
      '«Надёжный ход шестерёнок. С тобой приятно сверять часы.»',
    ],
    lore: [
      {
        title: 'Пружина без перетяга',
        text: 'Рэн говорит, что даже самый крепкий хронометр ломается, если закручивать пружину до отказа. Поэтому он всегда уважает пятиминутные перерывы.',
        unlockLevel: 4,
      },
      {
        title: 'Точный маятник',
        text: 'Вместо громких боёв он собирает карманные таймеры, которые тикают едва слышно — только чтобы напоминать: настоящее время идёт прямо сейчас.',
        unlockLevel: 5,
      },
    ],
  },

  // 4★ RELICS
  {
    id: 'relic-sextant',
    name: 'Звёздный секстант',
    title: 'Реликвия 4★',
    rarity: 4,
    type: 'relic',
    description: 'Точный латунный прибор, удерживающий курс на главную тему дня.',
  },
  {
    id: 'relic-chronometer',
    name: 'Хронометр потока',
    title: 'Реликвия 4★',
    rarity: 4,
    type: 'relic',
    description: 'Карманные часы, в которых 15 минут пролетают на одном дыхании.',
  },
  {
    id: 'relic-grimoire',
    name: 'Фолиант тишины',
    title: 'Реликвия 4★',
    rarity: 4,
    type: 'relic',
    description: 'Плотный конспект без лишней воды — только суть и понятные примеры.',
  },

  // 3★ RELICS
  {
    id: 'relic-quill',
    name: 'Латунное перо',
    title: 'Заметка 3★',
    rarity: 3,
    type: 'relic',
    description: 'Простое перо для первых тезисов и пометок на полях.',
  },
  {
    id: 'relic-compass',
    name: 'Компас ученика',
    title: 'Заметка 3★',
    rarity: 3,
    type: 'relic',
    description: 'Стрелка всегда указывает на самый короткий шаг в списке.',
  },
  {
    id: 'relic-lantern',
    name: 'Фонарь полуночи',
    title: 'Заметка 3★',
    rarity: 3,
    type: 'relic',
    description: 'Мягкий свет, чтобы спокойно дочитать оставшиеся две страницы.',
  },
  {
    id: 'relic-bookmark',
    name: 'Закладка рассвета',
    title: 'Заметка 3★',
    rarity: 3,
    type: 'relic',
    description: 'Хранит место, с которого завтра будет легко продолжить.',
  },
  {
    id: 'relic-scroll',
    name: 'Свиток формул',
    title: 'Заметка 3★',
    rarity: 3,
    type: 'relic',
    description: 'Свёрнутая шпаргалка с самыми нужными опорными схемами.',
  },
  {
    id: 'relic-ink',
    name: 'Чернила фокуса',
    title: 'Заметка 3★',
    rarity: 3,
    type: 'relic',
    description: 'Быстро сохнут и не размазываются, даже если торопиться.',
  },
];

export const STANDARD_FIVE_STAR_IDS = ['char-vain', 'char-aurelia'];

export interface RotationPhasePair {
  primary: BannerDefinition;
  rerun: BannerDefinition;
}

// 4-phase cyclic schedule: every phase runs 1 Primary Event Banner + 1 Rerun Banner with shared pity & 50/50
export const ROTATION_PHASES: RotationPhasePair[] = [
  {
    primary: {
      id: 'banner-lyra-main',
      name: 'Звёздный атлас',
      subtitle: 'Ивентовый баннер · Лира',
      isRerun: false,
      featuredFiveStarId: 'char-lyra',
      featuredFourStarIds: ['char-noah', 'char-sirena'],
      artUrl: BANNER_ASTRAL_ART,
      accentHex: '#F59E0B',
    },
    rerun: {
      id: 'banner-valkyria-rerun',
      name: 'Эхо рассвета',
      subtitle: 'Реран · Валькирия',
      isRerun: true,
      featuredFiveStarId: 'char-valkyria',
      featuredFourStarIds: ['char-elena', 'char-ren'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#2DD4BF',
    },
  },
  {
    primary: {
      id: 'banner-morpheus-main',
      name: 'Архив сновидений',
      subtitle: 'Ивентовый баннер · Морфеус',
      isRerun: false,
      featuredFiveStarId: 'char-morpheus',
      featuredFourStarIds: ['char-elena', 'char-ren'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#A78BFA',
    },
    rerun: {
      id: 'banner-lyra-rerun',
      name: 'Возвращение звёзд',
      subtitle: 'Реран · Лира',
      isRerun: true,
      featuredFiveStarId: 'char-lyra',
      featuredFourStarIds: ['char-noah', 'char-elena'],
      artUrl: BANNER_ASTRAL_ART,
      accentHex: '#F59E0B',
    },
  },
  {
    primary: {
      id: 'banner-valkyria-main',
      name: 'Рассветный рубеж',
      subtitle: 'Ивентовый баннер · Валькирия',
      isRerun: false,
      featuredFiveStarId: 'char-valkyria',
      featuredFourStarIds: ['char-noah', 'char-ren'],
      artUrl: BANNER_ASTRAL_ART,
      accentHex: '#14B8A6',
    },
    rerun: {
      id: 'banner-kaito-rerun',
      name: 'Эхо прилива',
      subtitle: 'Реран · Кайто',
      isRerun: true,
      featuredFiveStarId: 'char-kaito',
      featuredFourStarIds: ['char-sirena', 'char-elena'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#38BDF8',
    },
  },
  {
    primary: {
      id: 'banner-kaito-main',
      name: 'Глубины порядка',
      subtitle: 'Ивентовый баннер · Кайто',
      isRerun: false,
      featuredFiveStarId: 'char-kaito',
      featuredFourStarIds: ['char-sirena', 'char-elena'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#38BDF8',
    },
    rerun: {
      id: 'banner-morpheus-rerun',
      name: 'Возвращение снов',
      subtitle: 'Реран · Морфеус',
      isRerun: true,
      featuredFiveStarId: 'char-morpheus',
      featuredFourStarIds: ['char-noah', 'char-sirena'],
      artUrl: BANNER_ASTRAL_ART,
      accentHex: '#A78BFA',
    },
  },
];

export interface ActiveRotationInfo {
  phaseIndex: number;
  primary: BannerDefinition;
  rerun: BannerDefinition;
  startsAtMs: number;
  endsAtMs: number;
  remainingMs: number;
  upcomingPhases: {
    phaseIndex: number;
    startsAtMs: number;
    endsAtMs: number;
    isCurrent: boolean;
    primary: BannerDefinition;
    rerun: BannerDefinition;
  }[];
}

export function getActiveRotationInfo(
  nowMs: number,
  cycleDays: RotationCycleDays = 7,
  phaseOffset = 0
): ActiveRotationInfo {
  const cycleMs = cycleDays * 24 * 60 * 60 * 1000;
  const elapsed = Math.max(0, nowMs - ROTATION_EPOCH_MS);
  const rawPhase = Math.floor(elapsed / cycleMs);
  const startsAtMs = ROTATION_EPOCH_MS + rawPhase * cycleMs;
  const endsAtMs = startsAtMs + cycleMs;
  const remainingMs = Math.max(0, endsAtMs - nowMs);

  const count = ROTATION_PHASES.length;
  const phaseIndex = (((rawPhase + phaseOffset) % count) + count) % count;
  const pair = ROTATION_PHASES[phaseIndex];

  const upcomingPhases = Array.from({ length: count }).map((_, step) => {
    const idx = (phaseIndex + step) % count;
    const pStart = startsAtMs + step * cycleMs;
    const pEnd = pStart + cycleMs;
    return {
      phaseIndex: idx,
      startsAtMs: pStart,
      endsAtMs: pEnd,
      isCurrent: step === 0,
      primary: ROTATION_PHASES[idx].primary,
      rerun: ROTATION_PHASES[idx].rerun,
    };
  });

  return {
    phaseIndex,
    primary: pair.primary,
    rerun: pair.rerun,
    startsAtMs,
    endsAtMs,
    remainingMs,
    upcomingPhases,
  };
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) {
    return `${days}д ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

export function getGachaItemById(id: string): GachaItem | undefined {
  return GACHA_CATALOG.find((item) => item.id === id);
}

export function getRarityMeta(rarity: GachaRarity) {
  if (rarity === 5) {
    return {
      label: '5★',
      color: '#F59E0B',
      textClass: 'text-amber-400',
      bgClass: 'bg-amber-500/15',
      borderClass: 'border-amber-400/70',
      glowColor: 'rgba(245, 158, 11, 0.45)',
      meteorColor: '#FCD34D',
    };
  }
  if (rarity === 4) {
    return {
      label: '4★',
      color: '#A78BFA',
      textClass: 'text-violet-400',
      bgClass: 'bg-violet-500/15',
      borderClass: 'border-violet-400/70',
      glowColor: 'rgba(139, 92, 246, 0.4)',
      meteorColor: '#C4B5FD',
    };
  }
  return {
    label: '3★',
    color: '#60A5FA',
    textClass: 'text-sky-400',
    bgClass: 'bg-sky-500/10',
    borderClass: 'border-sky-400/40',
    glowColor: 'rgba(56, 189, 248, 0.25)',
    meteorColor: '#93C5FD',
  };
}

export function getFiveStarChanceForPull(nextPullPity: number): number {
  if (nextPullPity >= 90) return 1;
  if (nextPullPity >= 74) {
    return Math.min(1, 0.006 + (nextPullPity - 73) * 0.06);
  }
  return 0.006;
}

export function getFourStarChanceForPull(nextPullPity: number): number {
  if (nextPullPity >= 10) return 1;
  if (nextPullPity === 9) return 0.561;
  return 0.051;
}

export const FRIENDSHIP_LEVEL_MINUTES = [0, 5, 15, 30, 60] as const;

export function getConstellationLevel(gacha: GachaState, itemId: string): number {
  const count = gacha.ownedCounts[itemId] || 0;
  return count > 0 ? Math.min(6, count - 1) : 0;
}

export function getActiveCompanion(gacha: GachaState): GachaItem {
  const found = getGachaItemById(gacha.activeCompanionId);
  if (found && found.type === 'character') return found;
  return getGachaItemById('char-noah')!;
}

export function getCompanionBonusPct(item: GachaItem, constellationLevel: number): number {
  if (!item.bonus) return 0;
  const clamped = Math.max(0, Math.min(6, constellationLevel));
  const raw = item.bonus.basePct + clamped * item.bonus.stepPerConstellation;
  return Math.min(item.bonus.maxPct, Math.round(raw * 10) / 10);
}

export function formatBonusPct(pct: number): string {
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1).replace('.', ',')}%`;
}

export interface FriendshipInfo {
  level: number; // 1..5
  seconds: number;
  minutes: number;
  currentLevelMin: number;
  nextLevelMin: number | null;
  progressPct: number;
  isMax: boolean;
}

export function getFriendshipInfo(seconds = 0): FriendshipInfo {
  const safeSec = Math.max(0, Math.floor(seconds));
  const minutes = safeSec / 60;
  let level = 1;
  for (let i = 0; i < FRIENDSHIP_LEVEL_MINUTES.length; i++) {
    if (minutes >= FRIENDSHIP_LEVEL_MINUTES[i]) {
      level = i + 1;
    }
  }
  const currentLevelMin = FRIENDSHIP_LEVEL_MINUTES[level - 1];
  const isMax = level >= FRIENDSHIP_LEVEL_MINUTES.length;
  const nextLevelMin = isMax ? null : FRIENDSHIP_LEVEL_MINUTES[level];
  const progressPct =
    nextLevelMin === null
      ? 100
      : Math.min(
          100,
          Math.max(0, ((minutes - currentLevelMin) / (nextLevelMin - currentLevelMin)) * 100)
        );
  return {
    level,
    seconds: safeSec,
    minutes: Math.floor(minutes),
    currentLevelMin,
    nextLevelMin,
    progressPct,
    isMax,
  };
}

export function getWishDeficit(sparks: number, targetCost: number = WISH_COST): {
  neededSparks: number;
  estimatedMinutes: number;
} {
  const neededSparks = Math.max(0, targetCost - Math.max(0, sparks));
  const estimatedMinutes = Math.ceil(neededSparks / ANTI_ABUSE_RULES.SPARKS_PER_FOCUS_MINUTE);
  return { neededSparks, estimatedMinutes };
}

export function createInitialGachaState(): GachaState {
  return {
    sparks: 480,
    pity5: 0,
    pity4: 0,
    guaranteed5050: false,
    guaranteed4StarFeatured: false,
    totalPulls: 0,
    won5050Count: 0,
    lost5050Count: 0,
    ownedCounts: {
      'char-noah': 1,
    },
    activeCompanionId: 'char-noah',
    history: [],
    quickCheckTimestamps: [],
    rotationCycleDays: 7,
    rotationPhaseOffset: 0,
    friendshipSeconds: {},
  };
}

export function rollWishes(
  current: GachaState,
  count: 1 | 10,
  activeBanner: BannerDefinition
): {
  nextState: GachaState;
  results: GachaPullResult[];
  highestRarity: GachaRarity;
} {
  const cost = count === 10 ? TEN_WISH_COST : WISH_COST;
  if (current.sparks < cost) {
    return { nextState: current, results: [], highestRarity: 3 };
  }

  let pity5 = current.pity5;
  let pity4 = current.pity4;
  let guaranteed5050 = current.guaranteed5050;
  let guaranteed4StarFeatured = current.guaranteed4StarFeatured;
  let totalPulls = current.totalPulls;
  let won5050Count = current.won5050Count;
  let lost5050Count = current.lost5050Count;
  let sparks = current.sparks - cost;
  const ownedCounts: Record<string, number> = { ...current.ownedCounts };

  const results: GachaPullResult[] = [];
  let highestRarity: GachaRarity = 3;

  const allFourStarCharIds = GACHA_CATALOG.filter((i) => i.rarity === 4 && i.type === 'character').map(
    (i) => i.id
  );
  const fourStarRelicIds = GACHA_CATALOG.filter((i) => i.rarity === 4 && i.type === 'relic').map(
    (i) => i.id
  );
  const offBannerFourPool = [
    ...allFourStarCharIds.filter((id) => !activeBanner.featuredFourStarIds.includes(id)),
    ...fourStarRelicIds,
  ];
  const threeStarIds = GACHA_CATALOG.filter((i) => i.rarity === 3).map((i) => i.id);

  for (let i = 0; i < count; i++) {
    totalPulls += 1;
    pity5 += 1;
    pity4 += 1;

    const r = Math.random();
    const chance5 = getFiveStarChanceForPull(pity5);
    const chance4 = getFourStarChanceForPull(pity4);

    let chosenRarity: GachaRarity = 3;
    if (r < chance5) {
      chosenRarity = 5;
    } else if (r < chance5 + chance4 || pity4 >= 10) {
      chosenRarity = 4;
    }

    let chosenItemId = '';
    let fiftyFiftyOutcome: FiftyFiftyOutcome = null;
    const pityAtPull = pity5;

    if (chosenRarity === 5) {
      pity5 = 0;
      pity4 = 0;

      if (guaranteed5050) {
        chosenItemId = activeBanner.featuredFiveStarId;
        guaranteed5050 = false;
        fiftyFiftyOutcome = 'guaranteed';
      } else {
        const win5050 = Math.random() < 0.5;
        if (win5050) {
          chosenItemId = activeBanner.featuredFiveStarId;
          won5050Count += 1;
          fiftyFiftyOutcome = 'won';
        } else {
          chosenItemId =
            STANDARD_FIVE_STAR_IDS[Math.floor(Math.random() * STANDARD_FIVE_STAR_IDS.length)];
          guaranteed5050 = true;
          lost5050Count += 1;
          fiftyFiftyOutcome = 'lost';
        }
      }
    } else if (chosenRarity === 4) {
      pity4 = 0;
      const pullFeatured4 = guaranteed4StarFeatured || Math.random() < 0.5;
      if (pullFeatured4) {
        chosenItemId =
          activeBanner.featuredFourStarIds[
            Math.floor(Math.random() * activeBanner.featuredFourStarIds.length)
          ];
        guaranteed4StarFeatured = false;
      } else {
        chosenItemId = offBannerFourPool[Math.floor(Math.random() * offBannerFourPool.length)];
        guaranteed4StarFeatured = true;
      }
    } else {
      chosenItemId = threeStarIds[Math.floor(Math.random() * threeStarIds.length)];
    }

    const prevCount = ownedCounts[chosenItemId] || 0;
    const isNew = prevCount === 0;
    const nextCount = prevCount + 1;
    ownedCounts[chosenItemId] = nextCount;

    const item = getGachaItemById(chosenItemId);
    const isChar = item?.type === 'character';
    const constellationLevel = isChar ? Math.min(6, nextCount - 1) : 0;

    let refundSparks = 0;
    if (!isNew) {
      if (chosenRarity === 5) refundSparks = 160;
      else if (chosenRarity === 4) refundSparks = 40;
      else refundSparks = 15;
    } else if (chosenRarity === 3) {
      refundSparks = 10;
    }
    sparks += refundSparks;

    if (chosenRarity > highestRarity) {
      highestRarity = chosenRarity;
    }

    results.push({
      id: `pull-${totalPulls}-${Date.now().toString(36)}-${i}`,
      pullNumber: totalPulls,
      itemId: chosenItemId,
      rarity: chosenRarity,
      timestamp: new Date().toISOString(),
      isNew,
      constellationLevel,
      refundSparks,
      pityAtPull,
      fiftyFiftyOutcome,
      bannerName: activeBanner.name,
      isRerunBanner: activeBanner.isRerun,
    });
  }

  const history = [...results.slice().reverse(), ...current.history].slice(0, 150);

  return {
    nextState: {
      ...current,
      sparks,
      pity5,
      pity4,
      guaranteed5050,
      guaranteed4StarFeatured,
      totalPulls,
      won5050Count,
      lost5050Count,
      ownedCounts,
      history,
    },
    results,
    highestRarity,
  };
}
