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

export function createInitialGachaState(): GachaState {
  return {
    sparks: 1600,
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
