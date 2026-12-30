import {
  BannerDefinition,
  ConstellationSkill,
  FiftyFiftyOutcome,
  GachaItem,
  GachaPullResult,
  GachaRarity,
  GachaState,
  RotationCycleDays,
} from '../types/study';

export const WISH_COST = 160;
export const TEN_WISH_COST = 1600;
export const DUST_EXCHANGE_SPARKS = 40;
export const DUST_EXCHANGE_AMOUNT = 10;
export const OVERFLOW_DUST_5STAR = 30;
export const OVERFLOW_DUST_4STAR = 10;
export const RELIC_3STAR_DUST = 5;
export const RELIC_4STAR_BASE_PCT = 2;
export const RELIC_4STAR_STEP_PCT = 0.5;
export const RELIC_4STAR_MAX_PCT = 5;
export const MAX_CHARACTER_LEVEL = 10;
export const LEVEL_BONUS_STEP_PCT = 0.3;
export const MAX_TOTAL_BONUS_PCT = 20;

export const BANNER_ASTRAL_ART = '/src/assets/images/banner_featured_astral_1798448266019.jpg';
export const BANNER_CHRONOS_ART = '/src/assets/images/banner_rerun_chronos_1798449206645.jpg';

// Stable UTC anchor so weekly banner rotations advance automatically in real time
const ROTATION_EPOCH_MS = Date.UTC(2026, 11, 28, 0, 0, 0); // 2026-12-28 00:00 UTC

export const ANTI_ABUSE_RULES = {
  MIN_VERIFIED_SECONDS_FOR_FULL_TASK_REWARD: 180, // 3 real timer minutes
  QUICK_CHECK_WINDOW_MS: 10 * 60 * 1000, // 10 minutes
  MAX_FULL_UNVERIFIED_CHECKS_IN_WINDOW: 3,
  SPARKS_PER_FOCUS_MINUTE: 12,
  SPARKS_CHECK_IN: 20,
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
    c6FrameClass: 'ring-2 ring-amber-300 shadow-[0_0_24px_rgba(252,211,77,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Первая дуга',
        description: 'Первый спринт на 15 или 25 мин за день даёт +20 Искр.',
        kind: 'first_long_sprint',
        value: 20,
      },
      {
        tier: 2,
        title: 'Шёпот меридиана',
        description: 'Открывает дополнительную реплику Лиры.',
        kind: 'quote',
        quote: '«Когда рука тянется к лишней вкладке, просто досчитай до пяти звёзд — и порыв уйдёт.»',
      },
      {
        tier: 3,
        title: 'Резонанс орбиты',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Светлая засечка',
        description: 'Автопроверка фокуса во время спринта 15/25 мин даёт +8 Искр.',
        kind: 'checkin_in_long_sprint',
        value: 8,
      },
      {
        tier: 5,
        title: 'Глубина атласа',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Звёздная корона',
        description: 'Особая золотая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Звёздная корона',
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
    c6FrameClass: 'ring-2 ring-violet-300 shadow-[0_0_24px_rgba(196,181,253,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Утренний знак',
        description: 'Первая выполненная задача дня даёт +15 Искр.',
        kind: 'first_task_day_sparks',
        value: 15,
      },
      {
        tier: 2,
        title: 'Тихие часы',
        description: 'Открывает дополнительную реплику Морфеуса.',
        kind: 'quote',
        quote: '«Даже сонное начало — всё равно начало. Сны подождут до перерыва.»',
      },
      {
        tier: 3,
        title: 'Шёлк времени',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Свежий ход',
        description: 'Первый завершённый спринт дня даёт +20 Искр.',
        kind: 'first_sprint_day_sparks',
        value: 20,
      },
      {
        tier: 5,
        title: 'Дремотный круг',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Хронос снов',
        description: 'Особая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Хронос снов',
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
    c6FrameClass: 'ring-2 ring-teal-300 shadow-[0_0_24px_rgba(94,234,212,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Главный рубеж',
        description: 'Первый спринт 25 мин за день даёт +25 Искр.',
        kind: 'first_deep_sprint',
        value: 25,
      },
      {
        tier: 2,
        title: 'Щит зари',
        description: 'Один пропущенный день в неделю не сбрасывает стрик.',
        kind: 'streak_shield',
      },
      {
        tier: 3,
        title: 'Верный клинок',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Голос строя',
        description: 'Открывает дополнительную реплику Валькирии.',
        kind: 'quote',
        quote: '«Держи темп — и даже самый длинный рубеж окажется позади.»',
      },
      {
        tier: 5,
        title: 'Стальной шаг',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Клинок рассвета',
        description: 'Особая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Клинок рассвета',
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
    c6FrameClass: 'ring-2 ring-sky-300 shadow-[0_0_24px_rgba(125,211,252,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Ровный прилив',
        description: 'Один пропущенный день в неделю не сбрасывает стрик.',
        kind: 'streak_shield',
      },
      {
        tier: 2,
        title: 'Десять капель',
        description: 'За каждые 10 мин фокуса в одном спринте даёт +10 Искр.',
        kind: 'ten_min_focus',
        value: 10,
      },
      {
        tier: 3,
        title: 'Твёрдый берег',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Глубина тишины',
        description: 'Открывает дополнительную реплику Кайто.',
        kind: 'quote',
        quote: '«Спокойный прилив всегда выше резкого всплеска. Я рядом.»',
      },
      {
        tier: 5,
        title: 'Чистая вода',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Глубокий поток',
        description: 'Особая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Глубокий поток',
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
    c6FrameClass: 'ring-2 ring-amber-200 shadow-[0_0_24px_rgba(253,230,138,0.5)]',
    constellations: [
      {
        tier: 1,
        title: 'Первая строка',
        description: 'Первая честная задача дня (≥3 мин таймера) даёт +20 Искр.',
        kind: 'first_verified_task',
        value: 20,
      },
      {
        tier: 2,
        title: 'Заметки на полях',
        description: 'Открывает дополнительную реплику Вэйна.',
        kind: 'quote',
        quote: '«Черновик с ошибками полезнее идеального листа, который так и не начали.»',
      },
      {
        tier: 3,
        title: 'Твёрдый переплёт',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Выверенная глава',
        description: 'Каждая задача с ≥5 мин фокуса даёт +15 Искр.',
        kind: 'five_min_task_sparks',
        value: 15,
      },
      {
        tier: 5,
        title: 'Строгий индекс',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Печать архива',
        description: 'Особая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Печать архива',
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
    c6FrameClass: 'ring-2 ring-orange-300 shadow-[0_0_24px_rgba(253,186,116,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Неугасимое пламя',
        description: 'Один пропущенный день в неделю не сбрасывает стрик.',
        kind: 'streak_shield',
      },
      {
        tier: 2,
        title: 'Тёплый разгон',
        description: 'Первый спринт дня при серии от 2 дней даёт +20 Искр.',
        kind: 'streak_first_sprint',
        value: 20,
      },
      {
        tier: 3,
        title: 'Золотая тигля',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Свет фонаря',
        description: 'Открывает дополнительную реплику Аурелии.',
        kind: 'quote',
        quote: '«Уголёк горит тихо, но ровно — береги его, а я прикрою от ветра.»',
      },
      {
        tier: 5,
        title: 'Яркая формула',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Пламя рассвета',
        description: 'Особая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Пламя рассвета',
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
    c6FrameClass: 'ring-2 ring-emerald-300 shadow-[0_0_20px_rgba(110,231,183,0.5)]',
    constellations: [
      {
        tier: 1,
        title: 'Быстрый старт',
        description: 'Первый спринт на 5 мин за день даёт +15 Искр.',
        kind: 'first_warmup_sprint',
        value: 15,
      },
      {
        tier: 2,
        title: 'Попутный ветер',
        description: 'Открывает дополнительную реплику Ноа.',
        kind: 'quote',
        quote: '«Сначала крошечный шаг — а потом сам удивишься, как далеко зашёл!»',
      },
      {
        tier: 3,
        title: 'Лёгкая тропа',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Искра разгона',
        description: 'Первый завершённый спринт дня даёт +10 очков потока.',
        kind: 'first_sprint_points',
        value: 10,
      },
      {
        tier: 5,
        title: 'Верная стрелка',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Компас ветра',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Компас ветра',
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
    c6FrameClass: 'ring-2 ring-fuchsia-300 shadow-[0_0_20px_rgba(240,171,252,0.5)]',
    constellations: [
      {
        tier: 1,
        title: 'Первый звонок',
        description: 'Первая автопроверка фокуса за день даёт +10 Искр.',
        kind: 'first_checkin_day',
        value: 10,
      },
      {
        tier: 2,
        title: 'Пауза вдоха',
        description: 'Открывает дополнительную реплику Сирены.',
        kind: 'quote',
        quote: '«Не ругай себя за паузу — просто вернись в звук дождя.»',
      },
      {
        tier: 3,
        title: 'Чистый тон',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Мягкий отклик',
        description: 'Окно награды «Якоря внимания» увеличено до 90 сек.',
        kind: 'checkin_window_bonus',
        value: 30,
      },
      {
        tier: 5,
        title: 'Глухой аккорд',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Тихий аккорд',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Тихий аккорд',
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
    c6FrameClass: 'ring-2 ring-amber-300/90 shadow-[0_0_20px_rgba(252,211,77,0.45)]',
    constellations: [
      {
        tier: 1,
        title: 'Пунктир старта',
        description: 'Первая задача дня с микрошагом даёт +15 Искр.',
        kind: 'first_subtask_task',
        value: 15,
      },
      {
        tier: 2,
        title: 'Край карты',
        description: 'Открывает дополнительную реплику Елены.',
        kind: 'quote',
        quote: '«Каждая маленькая отметка делает туман на карте чуть прозрачнее.»',
      },
      {
        tier: 3,
        title: 'Ясный маршрут',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Три вехи',
        description: 'Задача с ≥3 отмеченными микрошагами даёт +10 Искр.',
        kind: 'three_subtasks_sparks',
        value: 10,
      },
      {
        tier: 5,
        title: 'Точный масштаб',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Золотая карта',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Золотая карта',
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
    c6FrameClass: 'ring-2 ring-indigo-300 shadow-[0_0_20px_rgba(165,180,252,0.5)]',
    constellations: [
      {
        tier: 1,
        title: 'Первый тик',
        description: 'Первый любой завершённый спринт дня даёт +20 Искр.',
        kind: 'first_sprint_day_sparks',
        value: 20,
      },
      {
        tier: 2,
        title: 'Ритм шестерни',
        description: 'Открывает дополнительную реплику Рэна.',
        kind: 'quote',
        quote: '«Щелчок, тишина, шаг. Остальное — просто лишний шум.»',
      },
      {
        tier: 3,
        title: 'Точный калибр',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Запас пружины',
        description: 'Один пропущенный день в неделю не сбрасывает стрик.',
        kind: 'streak_shield',
      },
      {
        tier: 5,
        title: 'Плавный ход',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Точный ход',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Точный ход',
      },
    ],
  },
  {
    id: 'char-selena',
    name: 'Селена',
    title: 'Смотритель маяка',
    rarity: 5,
    type: 'character',
    element: 'Лунный свет',
    description:
      'Зажигает фонарь над тёмным заливом, чтобы в долгие вечера не терять берег. Помогает спокойно досиживать глубокие спринты до конца.',
    image: '/src/assets/images/char_5_selena_1798645345115.jpg',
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
      '«Море кажется огромным только в тумане. Держи взгляд на луче маяка.»',
      '«Двадцать пять минут ровного света — и берег уже гораздо ближе.»',
      '«Ты не гасишь фонарь даже в пасмурные вечера. Мне нравится делить с тобой вахту.»',
    ],
    lore: [
      {
        title: 'Стекло после шторма',
        text: 'После зимнего бурана треснула главная линза башни, но Селена не стала ждать корабль с материка. Она собрала осколки в ровный круг — свет стал мягче, зато ни одна лодка не сбилась с курса.',
        unlockLevel: 4,
      },
      {
        title: 'Журнал приливов',
        text: 'В судовом журнале Селены нет героических записей — только отметки «пришла вовремя, протёрла стекло, зажгла огонь». Она уверена, что на этом держится весь залив.',
        unlockLevel: 5,
      },
    ],
    c6FrameClass: 'ring-2 ring-cyan-200 shadow-[0_0_24px_rgba(165,243,252,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Луч маяка',
        description: 'Первый спринт 25 мин за день даёт +25 Искр.',
        kind: 'first_deep_sprint',
        value: 25,
      },
      {
        tier: 2,
        title: 'Шёпот прибоя',
        description: 'Открывает дополнительную реплику Селены.',
        kind: 'quote',
        quote: '«Шум волн всегда стихает, если не спорить с ним, а просто слушать таймер.»',
      },
      {
        tier: 3,
        title: 'Лунная линза',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Лунный берег',
        description: 'Один пропущенный день в неделю не сбрасывает стрик.',
        kind: 'streak_shield',
      },
      {
        tier: 5,
        title: 'Серебряный круг',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Лунный маяк',
        description: 'Особая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Лунный маяк',
      },
    ],
  },
  {
    id: 'char-orion',
    name: 'Орион',
    title: 'Геометр грома',
    rarity: 5,
    type: 'character',
    element: 'Молния',
    description:
      'Превращает хаос грозы в чёткие формулы и короткие дуги. Помогает не терять темп с первой и до последней минуты таймера.',
    image: '/src/assets/images/char_5_orion_1798645345696.jpg',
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
      '«Собирай внимание в одну точку — разряд приходит только к тем, кто не дёргается.»',
      '«Каждая минута по часам замыкает контур чуть крепче предыдущей.»',
      '«Твой ритм стал похож на точную призму. Лишний шум больше не пробивается.»',
    ],
    lore: [
      {
        title: 'Трещина в призме',
        text: 'Первый расчёт Ориона рассыпался прямо в небе над цитаделью. Он не бросил чертёж, а упростил схему вдвое — и гроза впервые прошла строго по заданной линии.',
        unlockLevel: 4,
      },
      {
        title: 'Высокий горизонт',
        text: 'Он редко сидит в тишине без дела, но уважает пятиминутные паузы: «Даже небу нужен короткий разрыв между вспышками, иначе оно выжжет само себя».',
        unlockLevel: 5,
      },
    ],
    c6FrameClass: 'ring-2 ring-indigo-300 shadow-[0_0_24px_rgba(129,140,248,0.6)]',
    constellations: [
      {
        tier: 1,
        title: 'Разряд темпа',
        description: 'За каждые 10 мин фокуса в одном спринте даёт +10 Искр.',
        kind: 'ten_min_focus',
        value: 10,
      },
      {
        tier: 2,
        title: 'Искра мысли',
        description: 'Открывает дополнительную реплику Ориона.',
        kind: 'quote',
        quote: '«Не жди идеального настроения — замкни цепь, и энергия появится сама.»',
      },
      {
        tier: 3,
        title: 'Точная грань',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Прямая дуга',
        description: 'Первый спринт на 15 или 25 мин за день даёт +20 Искр.',
        kind: 'first_long_sprint',
        value: 20,
      },
      {
        tier: 5,
        title: 'Высший контур',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Корона грозы',
        description: 'Особая рамка портрета и +2% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 2,
        frameLabel: 'Корона грозы',
      },
    ],
  },
  {
    id: 'char-mira',
    name: 'Мира',
    title: 'Садовник туманов',
    rarity: 4,
    type: 'character',
    element: 'Листва',
    description:
      'Ухаживает за светящимися ростками в стеклянной оранжерее. Любит дела, разделённые на маленькие, бережные шаги.',
    image: '/src/assets/images/char_4_mira_1798645347324.jpg',
    bonus: {
      type: 'subtasks_task',
      label: 'Задачи с микрошагами',
      shortHint: 'Усиливает Искры за задачу, в которой отмечен хотя бы один микрошаг.',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Ни один росток не вытягивается за ночь. Достаточно маленького шага сегодня.»',
      '«Отмеченный микрошаг похож на каплю воды — вроде незаметно, а листья оживают.»',
      '«В твоём списке всё дышит спокойно. Хорошо расти рядом с таким ритмом.»',
    ],
    lore: [
      {
        title: 'Банка с мхом',
        text: 'Свою первую оранжерею Мира уместила в обычную стеклянную банку на подоконнике. Она до сих пор напоминает, что большое начинается с крошечного угла.',
        unlockLevel: 4,
      },
      {
        title: 'Терпение тумана',
        text: 'В дождливые дни, когда ничего не хочется делать, она просто поливает один горшок и ставит галочку. «Этого уже хватает, чтобы корни не пересохли».',
        unlockLevel: 5,
      },
    ],
    c6FrameClass: 'ring-2 ring-emerald-300 shadow-[0_0_20px_rgba(110,231,183,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Первый росток',
        description: 'Первая задача дня с микрошагом даёт +15 Искр.',
        kind: 'first_subtask_task',
        value: 15,
      },
      {
        tier: 2,
        title: 'Тихий полив',
        description: 'Открывает дополнительную реплику Миры.',
        kind: 'quote',
        quote: '«Если задача кажется колючей — просто раздвинь листья и найди первый простой пункт.»',
      },
      {
        tier: 3,
        title: 'Живой лист',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Пышный сад',
        description: 'Задача с ≥3 отмеченными микрошагами даёт +10 Искр.',
        kind: 'three_subtasks_sparks',
        value: 10,
      },
      {
        tier: 5,
        title: 'Тёплый свет',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Изумрудная оранжерея',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Изумрудная оранжерея',
      },
    ],
  },
  {
    id: 'char-darius',
    name: 'Дариус',
    title: 'Мастер углей',
    rarity: 4,
    type: 'character',
    element: 'Пепел',
    description:
      'Ценит честную работу, в которую вложено настоящее время. Всегда проверяет, нагрелся ли металл, прежде чем бить.',
    image: '/src/assets/images/char_4_darius_1798645347575.jpg',
    bonus: {
      type: 'verified_task',
      label: 'Честная задача (≥ 3 мин)',
      shortHint: 'Усиливает Искры за задачу, над которой таймер шёл от 3 минут.',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Не спеши ставить галочку — дай задаче хотя бы три минуты настоящего жара.»',
      '«Хорошая работа не шумит, она просто держит форму после удара.»',
      '«Ты возвращаешься к делу без отговорок. Из этого и куётся привычка.»',
    ],
    lore: [
      {
        title: 'Руна на переплёте',
        text: 'На своей рабочей тетради Дариус выжег короткий знак: «сделал руками». Он считает, что десять минут практики важнее целого вечера пустых планов.',
        unlockLevel: 4,
      },
      {
        title: 'Тихий горн',
        text: 'Даже ночью в его мастерской теплится один маленький фонарь. «Главное — не дать углям остыть до нуля. Завтра раздуем снова».',
        unlockLevel: 5,
      },
    ],
    c6FrameClass: 'ring-2 ring-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.5)]',
    constellations: [
      {
        tier: 1,
        title: 'Первый удар',
        description: 'Первая честная задача дня (≥3 мин таймера) даёт +20 Искр.',
        kind: 'first_verified_task',
        value: 20,
      },
      {
        tier: 2,
        title: 'Горячий металл',
        description: 'Открывает дополнительную реплику Дариуса.',
        kind: 'quote',
        quote: '«Чуть тяжелее в начале — зато потом держится крепче любого сплава.»',
      },
      {
        tier: 3,
        title: 'Ровный жар',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Закалка',
        description: 'Каждая задача с ≥5 мин фокуса даёт +15 Искр.',
        kind: 'five_min_task_sparks',
        value: 15,
      },
      {
        tier: 5,
        title: 'Крепкий шов',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Янтарная наковальня',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Янтарная наковальня',
      },
    ],
  },
  {
    id: 'char-taya',
    name: 'Тая',
    title: 'Хранительница стекла',
    rarity: 4,
    type: 'character',
    element: 'Лёд',
    description:
      'Собирает хрупкие минуты тишины в песочные часы из чистого хрусталя. Бережёт ровный холод ясной головы на длинных отрезках.',
    image: '/src/assets/images/char_4_taya_1798645347716.jpg',
    bonus: {
      type: 'long_sprint',
      label: 'Спринты 15 и 25 мин',
      shortHint: 'Усиливает награду за завершение длинного спринта (15 или 25 мин).',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Стекло не любит суеты. Запусти пятнадцать минут — и просто не торопи песок.»',
      '«Когда вокруг всё шумит, холодный спокойный взгляд стоит дороже спешки.»',
      '«Приятно сидеть рядом в такой тишине. Кажется, даже снег падает тише.»',
    ],
    lore: [
      {
        title: 'Треснувшие часы',
        text: 'Однажды Тая уронила любимые песочные часы и решила, что время потеряно. Потом заметила, что каждый осколок ловит свет фонаря — и научилась ценить даже неровные дни.',
        unlockLevel: 4,
      },
      {
        title: 'Зимний двор',
        text: 'Она любит учиться у открытого окна: «Прохлада быстро возвращает мысли на место, когда становится слишком жарко от сомнений».',
        unlockLevel: 5,
      },
    ],
    c6FrameClass: 'ring-2 ring-sky-200 shadow-[0_0_20px_rgba(186,230,253,0.55)]',
    constellations: [
      {
        tier: 1,
        title: 'Чистый срез',
        description: 'Первый спринт на 15 или 25 мин за день даёт +20 Искр.',
        kind: 'first_long_sprint',
        value: 20,
      },
      {
        tier: 2,
        title: 'Зимнее эхо',
        description: 'Открывает дополнительную реплику Таи.',
        kind: 'quote',
        quote: '«Не бойся тишины в начале спринта — именно в ней появляются самые ясные решения.»',
      },
      {
        tier: 3,
        title: 'Иней порядка',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Грань тишины',
        description: 'Автопроверка фокуса во время спринта 15/25 мин даёт +8 Искр.',
        kind: 'checkin_in_long_sprint',
        value: 8,
      },
      {
        tier: 5,
        title: 'Прозрачный ход',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Хрусталь зари',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Хрусталь зари',
      },
    ],
  },
  {
    id: 'char-luka',
    name: 'Лука',
    title: 'Писец зари',
    rarity: 4,
    type: 'character',
    element: 'Бумага',
    description:
      'Складывает первые мысли дня в бумажных журавликов. Помогает быстро закрыть первую задачу, чтобы день перестал казаться тяжёлым.',
    image: '/src/assets/images/char_4_luka_1798645347869.jpg',
    bonus: {
      type: 'first_task_day',
      label: 'Первая задача дня',
      shortHint: 'Усиливает Искры за первую выполненную задачу за день.',
      basePct: 3.2,
      stepPerConstellation: 0.3,
      maxPct: 5,
    },
    quotes: [
      '«Самая страшная — первая строчка на чистом листе. Давай поставим хотя бы точку!»',
      '«Одна закрытая задача утром задаёт тон всему дню, как первый журавлик в стае.»',
      '«У тебя отличный почерк привычек — возвращаться к делам стало намного легче.»',
    ],
    lore: [
      {
        title: 'Чернильница на цепочке',
        text: 'Лука носит пустой золотой флакон, чтобы не забывать: даже когда вдохновение кончилось, можно просто сесть и переписать одну строчку.',
        unlockLevel: 4,
      },
      {
        title: 'Утренняя почта',
        text: 'Каждый вечер он оставляет себе короткую записку на завтра. Без длинных планов — только название одного понятного дела, с которого легко начать.',
        unlockLevel: 5,
      },
    ],
    c6FrameClass: 'ring-2 ring-yellow-200 shadow-[0_0_20px_rgba(254,240,138,0.5)]',
    constellations: [
      {
        tier: 1,
        title: 'Свежий лист',
        description: 'Первая выполненная задача дня даёт +15 Искр.',
        kind: 'first_task_day_sparks',
        value: 15,
      },
      {
        tier: 2,
        title: 'Тёплые чернила',
        description: 'Открывает дополнительную реплику Луки.',
        kind: 'quote',
        quote: '«Не обязательно писать красиво с первого раза — главное, чтобы страница ожила.»',
      },
      {
        tier: 3,
        title: 'Чёткая строка',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 4,
        title: 'Лёгкий росчерк',
        description: 'Первый завершённый спринт дня даёт +10 очков потока.',
        kind: 'first_sprint_points',
        value: 10,
      },
      {
        tier: 5,
        title: 'Верный угол',
        description: '+1% к бонусу Искр спутника.',
        kind: 'bonus_pct',
        value: 1,
      },
      {
        tier: 6,
        title: 'Золотое перо',
        description: 'Особая рамка портрета и +1,5% к бонусу Искр.',
        kind: 'frame_and_bonus',
        value: 1.5,
        frameLabel: 'Золотое перо',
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
    relicEffect: {
      type: 'deep_sprint',
      label: 'Спринты 25 мин',
      shortHint: '+2% Искр за спринты 25 мин (+0,5% за дубликат, макс. 5%)',
      basePct: RELIC_4STAR_BASE_PCT,
      stepPct: RELIC_4STAR_STEP_PCT,
      maxPct: RELIC_4STAR_MAX_PCT,
    },
  },
  {
    id: 'relic-chronometer',
    name: 'Хронометр потока',
    title: 'Реликвия 4★',
    rarity: 4,
    type: 'relic',
    description: 'Карманные часы, в которых минуты фокуса складываются в ровный ритм.',
    relicEffect: {
      type: 'focus_minutes',
      label: 'Минуты фокуса',
      shortHint: '+2% Искр за минуты фокуса (+0,5% за дубликат, макс. 5%)',
      basePct: RELIC_4STAR_BASE_PCT,
      stepPct: RELIC_4STAR_STEP_PCT,
      maxPct: RELIC_4STAR_MAX_PCT,
    },
  },
  {
    id: 'relic-grimoire',
    name: 'Фолиант тишины',
    title: 'Реликвия 4★',
    rarity: 4,
    type: 'relic',
    description: 'Плотный конспект без лишней воды — только суть и понятные примеры.',
    relicEffect: {
      type: 'any_task',
      label: 'Выполненная задача',
      shortHint: '+2% Искр за выполненную задачу (+0,5% за дубликат, макс. 5%)',
      basePct: RELIC_4STAR_BASE_PCT,
      stepPct: RELIC_4STAR_STEP_PCT,
      maxPct: RELIC_4STAR_MAX_PCT,
    },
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

// 6-phase cyclic schedule: every phase runs 1 Primary Event Banner + 1 Rerun Banner with shared pity & 50/50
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
      id: 'banner-selena-rerun',
      name: 'Луч у залива',
      subtitle: 'Реран · Селена',
      isRerun: true,
      featuredFiveStarId: 'char-selena',
      featuredFourStarIds: ['char-taya', 'char-darius'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#67E8F9',
    },
  },
  {
    primary: {
      id: 'banner-selena-main',
      name: 'Лунный маяк',
      subtitle: 'Ивентовый баннер · Селена',
      isRerun: false,
      featuredFiveStarId: 'char-selena',
      featuredFourStarIds: ['char-mira', 'char-luka'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#67E8F9',
    },
    rerun: {
      id: 'banner-valkyria-rerun',
      name: 'Эхо рассвета',
      subtitle: 'Реран · Валькирия',
      isRerun: true,
      featuredFiveStarId: 'char-valkyria',
      featuredFourStarIds: ['char-elena', 'char-ren'],
      artUrl: BANNER_ASTRAL_ART,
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
      featuredFourStarIds: ['char-elena', 'char-luka'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#A78BFA',
    },
    rerun: {
      id: 'banner-orion-rerun',
      name: 'Эхо грозы',
      subtitle: 'Реран · Орион',
      isRerun: true,
      featuredFiveStarId: 'char-orion',
      featuredFourStarIds: ['char-darius', 'char-taya'],
      artUrl: BANNER_ASTRAL_ART,
      accentHex: '#818CF8',
    },
  },
  {
    primary: {
      id: 'banner-orion-main',
      name: 'Призма небес',
      subtitle: 'Ивентовый баннер · Орион',
      isRerun: false,
      featuredFiveStarId: 'char-orion',
      featuredFourStarIds: ['char-noah', 'char-darius'],
      artUrl: BANNER_ASTRAL_ART,
      accentHex: '#818CF8',
    },
    rerun: {
      id: 'banner-lyra-rerun',
      name: 'Возвращение звёзд',
      subtitle: 'Реран · Лира',
      isRerun: true,
      featuredFiveStarId: 'char-lyra',
      featuredFourStarIds: ['char-mira', 'char-sirena'],
      artUrl: BANNER_CHRONOS_ART,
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
      featuredFourStarIds: ['char-noah', 'char-taya'],
      artUrl: BANNER_ASTRAL_ART,
      accentHex: '#14B8A6',
    },
    rerun: {
      id: 'banner-kaito-rerun',
      name: 'Эхо прилива',
      subtitle: 'Реран · Кайто',
      isRerun: true,
      featuredFiveStarId: 'char-kaito',
      featuredFourStarIds: ['char-sirena', 'char-mira'],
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
      featuredFourStarIds: ['char-luka', 'char-elena'],
      artUrl: BANNER_CHRONOS_ART,
      accentHex: '#38BDF8',
    },
    rerun: {
      id: 'banner-morpheus-rerun',
      name: 'Возвращение снов',
      subtitle: 'Реран · Морфеус',
      isRerun: true,
      featuredFiveStarId: 'char-morpheus',
      featuredFourStarIds: ['char-ren', 'char-darius'],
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

export function getCharacterLevel(gacha: GachaState, itemId: string): number {
  const raw = gacha.characterLevels?.[itemId];
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 1;
  return Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.floor(raw)));
}

export function getLevelUpDustCost(currentLevel: number): number {
  const safeLvl = Math.max(1, Math.floor(currentLevel));
  if (safeLvl >= MAX_CHARACTER_LEVEL) return 0;
  return safeLvl * 10;
}

export function hasConstellationSkill(
  item: GachaItem,
  constellationLevel: number,
  kind: ConstellationSkill['kind']
): ConstellationSkill | undefined {
  return item.constellations?.find((s) => s.tier <= constellationLevel && s.kind === kind);
}

export function getIsoWeekKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = y && m && d ? new Date(Date.UTC(y, m - 1, d)) : new Date();
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function isStreakShieldAvailable(gacha: GachaState, todayKey: string): boolean {
  const companion = getActiveCompanion(gacha);
  const constellation = getConstellationLevel(gacha, companion.id);
  const hasShield = Boolean(hasConstellationSkill(companion, constellation, 'streak_shield'));
  if (!hasShield) return false;
  return gacha.streakShieldUsedWeek !== getIsoWeekKey(todayKey);
}

export interface CompanionBonusBreakdown {
  basePct: number;
  c3c5Pct: number;
  levelPct: number;
  c6SkillPct: number;
  totalPct: number;
  capped: boolean;
}

export function getCompanionBonusBreakdown(
  item: GachaItem,
  constellationLevel: number,
  characterLevel = 1
): CompanionBonusBreakdown {
  if (!item.bonus) {
    return { basePct: 0, c3c5Pct: 0, levelPct: 0, c6SkillPct: 0, totalPct: 0, capped: false };
  }
  const c = Math.max(0, Math.min(6, constellationLevel));
  const lvl = Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.floor(characterLevel)));
  const basePct = Math.min(
    item.bonus.maxPct,
    Math.round((item.bonus.basePct + c * item.bonus.stepPerConstellation) * 10) / 10
  );
  const c3c5Pct = (c >= 3 ? 1 : 0) + (c >= 5 ? 1 : 0);
  const levelPct = Math.round((lvl - 1) * LEVEL_BONUS_STEP_PCT * 10) / 10;
  const c6Skill =
    c >= 6 ? item.constellations?.find((s) => s.tier === 6 && s.kind === 'frame_and_bonus') : undefined;
  const c6SkillPct = c6Skill?.value || 0;
  const rawTotal = Math.round((basePct + c3c5Pct + levelPct + c6SkillPct) * 10) / 10;
  return {
    basePct,
    c3c5Pct,
    levelPct,
    c6SkillPct,
    totalPct: Math.min(MAX_TOTAL_BONUS_PCT, rawTotal),
    capped: rawTotal > MAX_TOTAL_BONUS_PCT,
  };
}

export function getCompanionBonusPct(
  item: GachaItem,
  constellationLevel: number,
  characterLevel = 1
): number {
  return getCompanionBonusBreakdown(item, constellationLevel, characterLevel).totalPct;
}

export function getC6FrameClass(item: GachaItem | undefined, constellationLevel: number): string {
  if (!item || constellationLevel < 6) return '';
  return item.c6FrameClass || '';
}

export function getRelicBonusPct(item: GachaItem | undefined, copies: number): number {
  if (!item?.relicEffect || copies <= 0) return 0;
  const raw = item.relicEffect.basePct + Math.max(0, copies - 1) * item.relicEffect.stepPct;
  return Math.min(item.relicEffect.maxPct, Math.round(raw * 10) / 10);
}

export function getEquippedRelic(gacha: GachaState): {
  item: GachaItem;
  copies: number;
  bonusPct: number;
} | null {
  if (!gacha.equippedRelicId) return null;
  const item = getGachaItemById(gacha.equippedRelicId);
  if (!item || item.type !== 'relic' || item.rarity !== 4 || !item.relicEffect) return null;
  const copies = gacha.ownedCounts[item.id] || 0;
  if (copies <= 0) return null;
  return {
    item,
    copies,
    bonusPct: getRelicBonusPct(item, copies),
  };
}

export function getThreeStarRelicCount(ownedCounts: Record<string, number>): number {
  return GACHA_CATALOG.filter((i) => i.type === 'relic' && i.rarity === 3).reduce(
    (sum, item) => sum + Math.max(0, Math.floor(ownedCounts[item.id] || 0)),
    0
  );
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
    starDust: 0,
    characterLevels: {},
    dailySkillTriggers: {},
    equippedRelicId: null,
    relicDustMigrated: true,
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
  let starDust = Math.max(0, current.starDust || 0);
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
    let starDustAwarded = 0;
    if (item?.type === 'relic' && chosenRarity === 3) {
      starDustAwarded = RELIC_3STAR_DUST;
      starDust += starDustAwarded;
      refundSparks = isNew ? 10 : 15;
    } else if (!isNew) {
      if (isChar && prevCount >= 7) {
        starDustAwarded = chosenRarity === 5 ? OVERFLOW_DUST_5STAR : OVERFLOW_DUST_4STAR;
        starDust += starDustAwarded;
      } else if (chosenRarity === 5) {
        refundSparks = 160;
      } else if (chosenRarity === 4) {
        refundSparks = 40;
      } else {
        refundSparks = 15;
      }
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
      starDustAwarded: starDustAwarded > 0 ? starDustAwarded : undefined,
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
      starDust,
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
