import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Star,
  ShieldCheck,
  Check,
  History,
  Users,
  Info,
  CalendarClock,
  Clock,
  RotateCw,
  Play,
  Gem,
  Search,
  X,
} from 'lucide-react';
import {
  BannerDefinition,
  GachaItem,
  GachaState,
  RotationCycleDays,
  StudyTask,
} from '../types/study';
import {
  ActiveRotationInfo,
  DUST_EXCHANGE_AMOUNT,
  DUST_EXCHANGE_SPARKS,
  GACHA_CATALOG,
  MAX_TOTAL_BONUS_PCT,
  OVERFLOW_DUST_4STAR,
  OVERFLOW_DUST_5STAR,
  RELIC_3STAR_DUST,
  RELIC_4STAR_MAX_PCT,
  RELIC_4STAR_STEP_PCT,
  TEN_WISH_COST,
  WISH_COST,
  formatBonusPct,
  formatCountdown,
  getC6FrameClass,
  getCharacterLevel,
  getConstellationLevel,
  getEquippedRelic,
  getFiveStarChanceForPull,
  getGachaItemById,
  getRarityMeta,
  getRelicBonusPct,
  getWishDeficit,
} from '../data/gachaData';
import { renderRelicIcon } from './WishRevealModal';
import { CharacterDossierModal } from './CharacterDossierModal';

type CollectionFilter = 'all' | 'owned' | 'missing' | '5star' | '4star' | 'relics';

interface GachaViewProps {
  gacha: GachaState;
  rotation: ActiveRotationInfo;
  selectedBannerSlot: 'primary' | 'rerun';
  onSelectBannerSlot: (slot: 'primary' | 'rerun') => void;
  onChangeCycleDays: (days: RotationCycleDays) => void;
  onAdvancePhasePreview: () => void;
  onWish: (count: 1 | 10) => void;
  onSelectCompanion: (itemId: string) => void;
  onEquipRelic: (relicId: string | null) => void;
  onExchangeSparksForDust: () => void;
  onLevelUpCharacter: (itemId: string) => void;
  nearestTask: StudyTask | null;
  onStartNearestSprint: () => void;
  onStartFocusToEarn: () => void;
}

function getCharacterAcquisitionHint(
  char: GachaItem,
  rotation: ActiveRotationInfo
): { short: string; detail: string; priorityRank: number } {
  const onPrimary5 = rotation.primary.featuredFiveStarId === char.id;
  const onRerun5 = rotation.rerun.featuredFiveStarId === char.id;
  const onPrimary4 = rotation.primary.featuredFourStarIds.includes(char.id);
  const onRerun4 = rotation.rerun.featuredFourStarIds.includes(char.id);

  if (char.rarity === 5) {
    if (onPrimary5) {
      return {
        short: 'В основном баннере',
        detail: `Сейчас в основном баннере «${rotation.primary.name}» (50/50 или 100% гарант).`,
        priorityRank: 0,
      };
    }
    if (onRerun5) {
      return {
        short: 'В реран-баннере',
        detail: `Сейчас в реран-баннере «${rotation.rerun.name}» (50/50 или 100% гарант).`,
        priorityRank: 0,
      };
    }
    if (char.isStandardFiveStar) {
      return {
        short: 'Проигрыш 50/50',
        detail: 'Стандартный 5★ персонаж: выпадает с любого баннера при проигрыше 50/50.',
        priorityRank: 1,
      };
    }
    const nextPhase = rotation.upcomingPhases.find(
      (p) =>
        !p.isCurrent &&
        (p.primary.featuredFiveStarId === char.id || p.rerun.featuredFiveStarId === char.id)
    );
    if (nextPhase) {
      const slotLabel =
        nextPhase.primary.featuredFiveStarId === char.id ? 'основной' : 'реран';
      return {
        short: `Ждёт рерана (ф.${nextPhase.phaseIndex + 1})`,
        detail: `Лимитированный 5★: вернётся в фазе ${nextPhase.phaseIndex + 1} (${slotLabel} баннер).`,
        priorityRank: 3,
      };
    }
    return {
      short: 'Ждёт рерана',
      detail: 'Лимитированный 5★ персонаж: появится в будущих фазах ротации.',
      priorityRank: 3,
    };
  }

  // 4★ characters drop from ANY banner!
  if (onPrimary4 || onRerun4) {
    const where =
      onPrimary4 && onRerun4
        ? 'обоих баннерах'
        : onPrimary4
          ? `баннере «${rotation.primary.name}»`
          : `реране «${rotation.rerun.name}»`;
    return {
      short: 'Шанс ↑ в баннере',
      detail: `Повышен шанс в ${where}. Также падает из любого баннера.`,
      priorityRank: 1,
    };
  }
  return {
    short: 'Из любого баннера',
    detail: 'Постоянный 4★ персонаж: может выпасть из любого активного баннера.',
    priorityRank: 2,
  };
}

export const GachaView: React.FC<GachaViewProps> = ({
  gacha,
  rotation,
  selectedBannerSlot,
  onSelectBannerSlot,
  onChangeCycleDays,
  onAdvancePhasePreview,
  onWish,
  onSelectCompanion,
  onEquipRelic,
  onExchangeSparksForDust,
  onLevelUpCharacter,
  nearestTask,
  onStartNearestSprint,
  onStartFocusToEarn,
}) => {
  const [mainMode, setMainMode] = useState<'wish' | 'roster'>('wish');
  const [wishSubTab, setWishSubTab] = useState<'schedule' | 'history' | 'rules'>('schedule');
  const [rosterFilter, setRosterFilter] = useState<CollectionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalCharId, setModalCharId] = useState<string | null>(null);
  const [confirmExchangeOpen, setConfirmExchangeOpen] = useState(false);

  const activeBanner: BannerDefinition =
    selectedBannerSlot === 'rerun' ? rotation.rerun : rotation.primary;

  const featuredFive = getGachaItemById(activeBanner.featuredFiveStarId)!;
  const featuredFours = activeBanner.featuredFourStarIds
    .map((id) => getGachaItemById(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const primaryFive = getGachaItemById(rotation.primary.featuredFiveStarId)!;
  const rerunFive = getGachaItemById(rotation.rerun.featuredFiveStarId)!;

  const nextPullChance = (getFiveStarChanceForPull(gacha.pity5 + 1) * 100).toFixed(1);
  const pullsAvailable = Math.floor(gacha.sparks / WISH_COST);
  const pity5Pct = Math.min(100, Math.round((gacha.pity5 / 90) * 100));
  const pity4Pct = Math.min(100, Math.round((gacha.pity4 / 10) * 100));
  const oneWishDeficit = getWishDeficit(gacha.sparks, WISH_COST);
  const tenWishDeficit = getWishDeficit(gacha.sparks, TEN_WISH_COST);
  const starDust = gacha.starDust || 0;

  const characters = useMemo(() => GACHA_CATALOG.filter((i) => i.type === 'character'), []);
  const relics = useMemo(() => GACHA_CATALOG.filter((i) => i.type === 'relic'), []);
  const equippedRelic = getEquippedRelic(gacha);
  const ownedCharCount = characters.filter((c) => (gacha.ownedCounts[c.id] || 0) > 0).length;
  const ownedRelicCount = relics.filter((r) => (gacha.ownedCounts[r.id] || 0) > 0).length;

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = characters.filter((char) => {
      const owned = (gacha.ownedCounts[char.id] || 0) > 0;
      if (rosterFilter === 'owned' && !owned) return false;
      if (rosterFilter === 'missing' && owned) return false;
      if (rosterFilter === '5star' && char.rarity !== 5) return false;
      if (rosterFilter === '4star' && char.rarity !== 4) return false;
      if (q) {
        const haystack = `${char.name} ${char.title} ${char.element || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const aActive = a.id === gacha.activeCompanionId ? 0 : 1;
      const bActive = b.id === gacha.activeCompanionId ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;

      const aOwned = (gacha.ownedCounts[a.id] || 0) > 0 ? 0 : 1;
      const bOwned = (gacha.ownedCounts[b.id] || 0) > 0 ? 0 : 1;
      if (aOwned !== bOwned) return aOwned - bOwned;

      if (aOwned === 1) {
        const aRank = getCharacterAcquisitionHint(a, rotation).priorityRank;
        const bRank = getCharacterAcquisitionHint(b, rotation).priorityRank;
        if (aRank !== bRank) return aRank - bRank;
      }

      if (a.rarity !== b.rarity) return b.rarity - a.rarity;
      return a.name.localeCompare(b.name, 'ru');
    });
  }, [characters, gacha.ownedCounts, gacha.activeCompanionId, rosterFilter, searchQuery, rotation]);

  const filteredRelics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return relics;
    return relics.filter((r) => `${r.name} ${r.title}`.toLowerCase().includes(q));
  }, [relics, searchQuery]);

  const modalChar = modalCharId ? characters.find((c) => c.id === modalCharId) || null : null;

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const formatDateShort = (ms: number) => {
    try {
      return new Date(ms).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return '';
    }
  };

  const filterChips: { id: CollectionFilter; label: string }[] = [
    { id: 'all', label: `Все (${characters.length})` },
    { id: 'owned', label: `Есть (${ownedCharCount})` },
    { id: 'missing', label: `Нет (${characters.length - ownedCharCount})` },
    { id: '5star', label: '5★' },
    { id: '4star', label: '4★' },
    { id: 'relics', label: `Реликвии (${ownedRelicCount}/${relics.length})` },
  ];

  return (
    <div className="space-y-5">
      {/* Top Primary Mode Switcher: Wish vs My Characters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Раздел молитв"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/80 dark:bg-slate-800 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mainMode === 'wish'}
            onClick={() => setMainMode('wish')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mainMode === 'wish'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Крутить</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mainMode === 'roster'}
            onClick={() => setMainMode('roster')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mainMode === 'roster'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>
              Мои персонажи ({ownedCharCount}/{characters.length})
            </span>
          </button>
        </div>

        <div className="inline-flex items-center gap-3 text-xs tabular-nums">
          <span className="font-mono font-semibold text-amber-600 dark:text-amber-300 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{gacha.sparks}</span>
          </span>
          <span className="font-mono font-semibold text-teal-700 dark:text-teal-300 inline-flex items-center gap-1">
            <Gem className="w-3.5 h-3.5 shrink-0" />
            <span>{starDust}</span>
          </span>
          {mainMode === 'wish' && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-50">
                {formatCountdown(rotation.remainingMs)}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* MODE 1: WISH & BANNERS */}
      {mainMode === 'wish' && (
        <div className="space-y-5">
          {/* Dual Active Event Banner Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Активные баннеры"
              className="inline-flex items-center gap-1 p-1 bg-slate-200/80 dark:bg-slate-800 rounded-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedBannerSlot === 'primary'}
                onClick={() => onSelectBannerSlot('primary')}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedBannerSlot === 'primary'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Основной: {primaryFive.name}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedBannerSlot === 'rerun'}
                onClick={() => onSelectBannerSlot('rerun')}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedBannerSlot === 'rerun'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Реран: {rerunFive.name}
              </button>
            </div>

            <div className="inline-flex sm:hidden items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-50">
                {formatCountdown(rotation.remainingMs)}
              </span>
            </div>
          </div>

          {/* Main Active Banner Showcase */}
          <section className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 text-slate-100">
            <img
              src={activeBanner.artUrl}
              alt={`Фон баннера ${activeBanner.name}`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55 transition-opacity duration-300"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/82 to-slate-950/50"
              aria-hidden="true"
            />

            <div className="relative p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left: Details, 4★ Rate-Ups, Pity & Wish Controls */}
              <div className="lg:col-span-7 space-y-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs">
                    <span
                      className="font-semibold"
                      style={{ color: activeBanner.isRerun ? '#5EEAD4' : '#FCD34D' }}
                    >
                      {activeBanner.isRerun ? 'Реран-баннер' : 'Ивентовый баннер'}
                    </span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-300">{activeBanner.name}</span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-amber-300">
                      {pullsAvailable} круток
                    </span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight text-balance">
                    {featuredFive.name} — {featuredFive.title}
                  </h2>

                  <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
                    {featuredFive.description}
                  </p>

                  {/* Featured 4★ Mini Portraits */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <span className="text-xs text-slate-400">Повышенный шанс 4★:</span>
                    {featuredFours.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setModalCharId(c.id)}
                        className="inline-flex items-center gap-2 pr-3 pl-1 py-1 rounded-lg bg-slate-900/80 border border-violet-500/40 hover:border-violet-400 transition-colors"
                      >
                        {c.image && (
                          <img
                            src={c.image}
                            alt={c.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-md object-cover object-top"
                          />
                        )}
                        <span className="text-xs font-medium text-slate-100">{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shared Pity & 50/50 Status */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Общий гарант 5★</span>
                      <span className="font-mono tabular-nums text-amber-300 font-semibold">
                        {gacha.pity5} / 90
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 transition-all duration-300"
                        style={{ width: `${pity5Pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                      Шанс сейчас: {nextPullChance}%
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Общий гарант 4★</span>
                      <span className="font-mono tabular-nums text-violet-300 font-semibold">
                        {gacha.pity4} / 10
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-violet-400 transition-all duration-300"
                        style={{ width: `${pity4Pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                      Всего круток: {gacha.totalPulls}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-slate-400">Система 50/50</div>
                    <div
                      className={`text-sm font-semibold ${
                        gacha.guaranteed5050 ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {gacha.guaranteed5050 ? '100% гарант!' : 'Активен 50/50'}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      Побед: {gacha.won5050Count} · Проигр.: {gacha.lost5050Count}
                    </div>
                  </div>
                </div>

                {/* Pull Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onWish(1)}
                    disabled={gacha.sparks < WISH_COST}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Помолиться ×1 ({WISH_COST})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onWish(10)}
                    disabled={gacha.sparks < TEN_WISH_COST}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-teal-600 text-white hover:bg-teal-500 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Помолиться ×10 ({TEN_WISH_COST})</span>
                  </button>

                  <button
                    type="button"
                    onClick={onStartFocusToEarn}
                    className="px-4 py-3 rounded-xl text-xs font-medium border border-slate-600 text-slate-200 hover:bg-slate-800/80 transition-colors whitespace-nowrap"
                  >
                    Копить Искры таймером
                  </button>
                </div>

                {/* Deficit & Sprint CTA */}
                {gacha.sparks < WISH_COST ? (
                  <div className="rounded-xl bg-slate-950/85 border border-slate-700/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-medium text-slate-100 tabular-nums">
                        До следующей крутки не хватает{' '}
                        <span className="font-mono text-amber-300 font-semibold">
                          {oneWishDeficit.neededSparks} Искр
                        </span>{' '}
                        (~{oneWishDeficit.estimatedMinutes} мин фокуса)
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {nearestTask
                          ? `Ближайшая задача: ${nearestTask.title}`
                          : 'Свободный спринт на 5 минут — без лишних настроек'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onStartNearestSprint}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-500 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" />
                      <span>Начать спринт</span>
                    </button>
                  </div>
                ) : (
                  gacha.sparks < TEN_WISH_COST && (
                    <div className="text-xs text-slate-300/90 tabular-nums">
                      До крутки ×10 осталось{' '}
                      <span className="font-mono text-amber-300 font-medium">
                        {tenWishDeficit.neededSparks} Искр
                      </span>{' '}
                      (~{tenWishDeficit.estimatedMinutes} мин фокуса). Только заработанные Искры.
                    </div>
                  )
                )}
              </div>

              {/* Right: Active Featured 5★ Portrait */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <button
                  type="button"
                  onClick={() => setModalCharId(featuredFive.id)}
                  className="relative w-64 sm:w-72 aspect-[3/4] rounded-2xl overflow-hidden border-2 shadow-2xl text-left cursor-pointer"
                  style={{ borderColor: activeBanner.accentHex }}
                >
                  {featuredFive.image && (
                    <img
                      src={featuredFive.image}
                      alt={featuredFive.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-4 space-y-1">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <div className="font-display text-lg font-bold text-white flex items-center justify-between gap-2">
                      <span>{featuredFive.name}</span>
                      {(gacha.ownedCounts[featuredFive.id] || 0) > 0 && (
                        <span className="font-mono text-xs text-teal-300">
                          С{Math.min(6, (gacha.ownedCounts[featuredFive.id] || 1) - 1)}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-300">
                      {gacha.guaranteed5050
                        ? `Следующий 5★ гарантированно ${featuredFive.name}`
                        : '50% шанс при выпадении 5★'}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* Secondary Info Tabs for Wish Mode */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setWishSubTab('schedule')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    wishSubTab === 'schedule'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>Расписание</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWishSubTab('history')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    wishSubTab === 'history'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>История ({gacha.history.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWishSubTab('rules')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    wishSubTab === 'rules'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>Шансы и правила</span>
                </button>
              </div>
            </div>

            {wishSubTab === 'schedule' && (
              <div className="p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                      Цикл смены баннеров и реранов
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      В каждой фазе одновременно идут основной ивентовый баннер и реран. Гарант и
                      50/50 общие и переносятся в следующую фазу.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                      {([3, 7, 14] as RotationCycleDays[]).map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => onChangeCycleDays(days)}
                          className={`px-2.5 py-1 rounded-md font-medium tabular-nums transition-colors whitespace-nowrap ${
                            gacha.rotationCycleDays === days
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          {days} дн.
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={onAdvancePhasePreview}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      <RotateCw className="w-3.5 h-3.5 shrink-0" />
                      <span>Следующая фаза (тест)</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {rotation.upcomingPhases.map((phase) => {
                    const pChar = getGachaItemById(phase.primary.featuredFiveStarId)!;
                    const rChar = getGachaItemById(phase.rerun.featuredFiveStarId)!;
                    const pOwned = (gacha.ownedCounts[pChar.id] || 0) > 0;
                    const rOwned = (gacha.ownedCounts[rChar.id] || 0) > 0;

                    return (
                      <div
                        key={`${phase.phaseIndex}-${phase.startsAtMs}`}
                        className={`rounded-xl border p-4 space-y-3 ${
                          phase.isCurrent
                            ? 'border-teal-600 bg-teal-50/40 dark:bg-teal-950/25 dark:border-teal-500'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {phase.isCurrent ? 'Идёт сейчас' : `Фаза ${phase.phaseIndex + 1}`}
                          </span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {formatDateShort(phase.startsAtMs)} — {formatDateShort(phase.endsAtMs)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setModalCharId(pChar.id)}
                            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-85 transition-opacity"
                          >
                            {pChar.image && (
                              <img
                                src={pChar.image}
                                alt={pChar.name}
                                referrerPolicy="no-referrer"
                                className="w-11 h-14 rounded-lg object-cover object-top shrink-0 border border-amber-400/50"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                                Основной
                              </div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {pChar.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {pOwned
                                  ? `Есть (С${Math.min(6, (gacha.ownedCounts[pChar.id] || 1) - 1)})`
                                  : 'Нет'}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setModalCharId(rChar.id)}
                            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-85 transition-opacity"
                          >
                            {rChar.image && (
                              <img
                                src={rChar.image}
                                alt={rChar.name}
                                referrerPolicy="no-referrer"
                                className="w-11 h-14 rounded-lg object-cover object-top shrink-0 border border-teal-400/50"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium">
                                Реран
                              </div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {rChar.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {rOwned
                                  ? `Есть (С${Math.min(6, (gacha.ownedCounts[rChar.id] || 1) - 1)})`
                                  : 'Нет'}
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {wishSubTab === 'history' && (
              <div>
                {gacha.history.length === 0 ? (
                  <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    История пока пуста — сделайте первую крутку выше.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900">
                          <th className="py-2.5 px-5">#</th>
                          <th className="py-2.5 px-4">Предмет</th>
                          <th className="py-2.5 px-4">Баннер</th>
                          <th className="py-2.5 px-4">Редкость</th>
                          <th className="py-2.5 px-4">Статус 50/50</th>
                          <th className="py-2.5 px-5 text-right">Время</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                        {gacha.history.slice(0, 60).map((entry) => {
                          const item = getGachaItemById(entry.itemId);
                          const rMeta = getRarityMeta(entry.rarity);
                          return (
                            <tr
                              key={entry.id}
                              className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                            >
                              <td className="py-2.5 px-5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                                {entry.pullNumber}
                              </td>
                              <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                                {item?.name || entry.itemId}
                                {entry.rarity === 5 && (
                                  <span className="ml-2 font-mono text-xs text-slate-400">
                                    (гарант {entry.pityAtPull})
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                {entry.bannerName || 'Ивентовый'}
                                {entry.isRerunBanner ? ' · Реран' : ''}
                              </td>
                              <td
                                className="py-2.5 px-4 font-mono text-xs font-semibold"
                                style={{ color: rMeta.color }}
                              >
                                {rMeta.label}
                              </td>
                              <td className="py-2.5 px-4 text-xs">
                                {entry.fiftyFiftyOutcome === 'won' && (
                                  <span className="text-amber-600 dark:text-amber-400 font-medium">
                                    Победа 50/50
                                  </span>
                                )}
                                {entry.fiftyFiftyOutcome === 'lost' && (
                                  <span className="text-rose-600 dark:text-rose-400 font-medium">
                                    Проигрыш 50/50 → гарант
                                  </span>
                                )}
                                {entry.fiftyFiftyOutcome === 'guaranteed' && (
                                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                    100% гарант
                                  </span>
                                )}
                                {!entry.fiftyFiftyOutcome && (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                              <td className="py-2.5 px-5 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                {formatTime(entry.timestamp)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {wishSubTab === 'rules' && (
              <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                    <Star className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Ротация, рераны и 50/50</span>
                  </div>
                  <ul className="space-y-1.5">
                    <li>
                      · <strong>Два баннера одновременно:</strong> в каждой фазе есть основной
                      баннер и реран ранее вышедшего 5★ героя.
                    </li>
                    <li>
                      · <strong>Общий гарант:</strong> счётчик 5★ (мягкий с 74, жёсткий на 90), 4★
                      (каждые 10) и статус 50/50 полностью переносятся между баннерами и фазами.
                    </li>
                    <li>
                      · <strong>Система 50/50:</strong> при первом 5★ шанс 50% получить героя с
                      баннера и 50% — стандартного (<strong>Вэйн</strong> или{' '}
                      <strong>Аурелия</strong>). После проигрыша следующий 5★ гарантированно с
                      баннера.
                    </li>
                    <li>
                      · <strong>Персонажи 4★:</strong> падают из любого баннера, у двух персонажей
                      фазы повышенный шанс выпадения.
                    </li>
                    <li>
                      · <strong>Созвездия С0–С6:</strong> открываются только дубликатами. У каждого
                      персонажа свои умения на С1, С2, С4 и С6 (включая особую рамку на С6), а С3 и
                      С5 дают по +1% к бонусу Искр.
                    </li>
                    <li>
                      · <strong>Звёздная пыль:</strong> копия после С6 даёт {OVERFLOW_DUST_5STAR}{' '}
                      пыли (5★) или {OVERFLOW_DUST_4STAR} (4★), каждая 3★ реликвия — сразу{' '}
                      {RELIC_3STAR_DUST} пыли. Также доступен односторонний обмен{' '}
                      {DUST_EXCHANGE_SPARKS} Искр → {DUST_EXCHANGE_AMOUNT} пыли.
                    </li>
                    <li>
                      · <strong>Реликвии 4★ (снаряжение):</strong> одну можно надеть на активного
                      спутника. Секстант: +2% за спринты 25 мин; Хронометр: +2% за минуты фокуса;
                      Фолиант: +2% за выполненную задачу. Каждый дубликат +
                      {formatBonusPct(RELIC_4STAR_STEP_PCT)}, макс. {RELIC_4STAR_MAX_PCT}% (входит в
                      общий потолок {MAX_TOTAL_BONUS_PCT}%).
                    </li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                    <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                    <span>Заработок Искр (защита от накрутки)</span>
                  </div>
                  <ul className="space-y-1.5">
                    <li>
                      · <strong>Таймер фокуса:</strong> +12 Искр за каждую реальную минуту.
                    </li>
                    <li>
                      · <strong>Бонус за спринт:</strong> 5 мин → +40 Искр, 15 мин → +110, 25 мин →
                      +200 Искр.
                    </li>
                    <li>
                      · <strong>Якорь внимания:</strong> +20 Искр и +15 очков за автопроверку (в
                      течение 60 сек; с Сиреной С4 — 90 сек).
                    </li>
                    <li>
                      · <strong>Честная задача (≥ 3 мин таймера):</strong> +100 Искр (однократно).
                    </li>
                    <li>
                      · <strong>Без таймера:</strong> +10 Искр (после 3 быстрых кликов за 10 мин —
                      0).
                    </li>
                    <li>
                      · <strong>Уровни 1–10 и лимит бонуса:</strong> повышение уровня стоит 10 ×
                      текущий уровень пыли и даёт +0,3% к бонусу Искр. Работают умения только
                      активного спутника, общий бонус (включая реликвию 4★) ограничен{' '}
                      {MAX_TOTAL_BONUS_PCT}%.
                    </li>
                    <li>
                      · <strong>Дружба:</strong> растёт за реальные минуты фокуса с активным
                      спутником и открывает его реплики и историю.
                    </li>
                    <li>
                      · <strong>Никаких покупок:</strong> крутки доступны только за заработанные
                      Искры.
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: MY CHARACTERS & RELICS (NO BIG BANNER!) */}
      {mainMode === 'roster' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          {/* Compact Star Dust Exchange Strip */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                <Gem className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>Звёздная пыль: {starDust}</span>
              </span>
              {equippedRelic && equippedRelic.item.relicEffect && (
                <span className="text-[11px] text-violet-700 dark:text-violet-300 tabular-nums">
                  Надето: {equippedRelic.item.name} (+{formatBonusPct(equippedRelic.bonusPct)})
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!confirmExchangeOpen ? (
                <button
                  type="button"
                  disabled={gacha.sparks < DUST_EXCHANGE_SPARKS}
                  onClick={() => setConfirmExchangeOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-teal-700 text-white hover:bg-teal-600 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                >
                  <Gem className="w-3 h-3 shrink-0" />
                  <span>
                    {DUST_EXCHANGE_SPARKS} Искр → {DUST_EXCHANGE_AMOUNT} пыли
                  </span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    Необратимо: −{DUST_EXCHANGE_SPARKS} Искр?
                  </span>
                  <button
                    type="button"
                    disabled={gacha.sparks < DUST_EXCHANGE_SPARKS}
                    onClick={() => {
                      onExchangeSparksForDust();
                      setConfirmExchangeOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 transition-colors whitespace-nowrap"
                  >
                    Да
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmExchangeOpen(false)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Отмена
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  rosterFilter === 'relics' ? 'Поиск реликвии...' : 'Поиск по имени...'
                }
                className="w-full pl-8 pr-8 py-2 rounded-lg text-xs bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Очистить поиск"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {filterChips.map((chip) => {
                const active = rosterFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setRosterFilter(chip.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CHARACTERS GRID */}
          {rosterFilter !== 'relics' && (
            <>
              {filteredCharacters.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  Никто не найден по выбранному фильтру.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
                  {filteredCharacters.map((char) => {
                    const count = gacha.ownedCounts[char.id] || 0;
                    const owned = count > 0;
                    const constellation = owned ? Math.min(6, count - 1) : 0;
                    const charLevel = getCharacterLevel(gacha, char.id);
                    const c6Frame = owned ? getC6FrameClass(char, constellation) : '';
                    const isCompanion = gacha.activeCompanionId === char.id;
                    const rMeta = getRarityMeta(char.rarity);
                    const hint = getCharacterAcquisitionHint(char, rotation);

                    return (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => setModalCharId(char.id)}
                        className={`relative aspect-[3/4] rounded-xl overflow-hidden border text-left cursor-pointer transition-transform active:scale-[0.98] bg-slate-900 text-white ${
                          isCompanion
                            ? 'ring-2 ring-teal-500 ring-offset-2 dark:ring-offset-slate-900 border-teal-500'
                            : owned
                              ? `${rMeta.borderClass} ${c6Frame}`
                              : 'border-slate-300 dark:border-slate-800 opacity-70 grayscale-[75%]'
                        }`}
                      >
                        {char.image && (
                          <img
                            src={char.image}
                            alt={char.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                        {isCompanion && (
                          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-600/95 text-[10px] font-semibold text-white">
                            <Check className="w-2.5 h-2.5 shrink-0" />
                            <span>Спутник</span>
                          </span>
                        )}

                        {owned && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-slate-950/80 border border-slate-700 font-mono text-[10px] font-semibold text-slate-100 tabular-nums">
                            С{constellation} · Ур.{charLevel}
                          </span>
                        )}

                        <div className="absolute bottom-0 inset-x-0 p-2.5 space-y-0.5">
                          <div className="flex items-center gap-0.5" style={{ color: rMeta.color }}>
                            {Array.from({ length: char.rarity }).map((_, idx) => (
                              <Star key={idx} className="w-2.5 h-2.5 fill-current" />
                            ))}
                          </div>
                          <div className="font-display text-sm font-semibold truncate">
                            {char.name}
                          </div>
                          {!owned && (
                            <div className="text-[10px] text-slate-300 leading-tight truncate">
                              {hint.short}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* RELICS VIEW (Dedicated Filter) */}
          {rosterFilter === 'relics' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Одну 4★ реликвию можно надеть на активного спутника (бонус входит в общий потолок{' '}
                {MAX_TOTAL_BONUS_PCT}%). Каждая 3★ реликвия сразу даёт {RELIC_3STAR_DUST} Звёздной
                пыли.
              </div>

              {filteredRelics.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  Реликвии не найдены.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {filteredRelics
                      .filter((r) => r.rarity === 4)
                      .map((relic) => {
                        const count = gacha.ownedCounts[relic.id] || 0;
                        const rMeta = getRarityMeta(relic.rarity);
                        const isEquipped = gacha.equippedRelicId === relic.id && count > 0;
                        const bonusPct = getRelicBonusPct(relic, count);
                        return (
                          <div
                            key={relic.id}
                            className={`p-3.5 rounded-xl border flex flex-col gap-2.5 transition-colors ${
                              isEquipped
                                ? 'border-violet-500/70 bg-violet-500/5 dark:bg-violet-950/25'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60'
                            } ${count === 0 ? 'opacity-65' : ''}`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-slate-900 border border-slate-700"
                                style={{ color: rMeta.color }}
                              >
                                {renderRelicIcon(relic.id, 'w-5 h-5')}
                              </div>
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                    {relic.name}
                                  </span>
                                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                                    4★ · ×{count}
                                  </span>
                                </div>
                                {relic.relicEffect && (
                                  <div className="text-[11px] text-violet-700 dark:text-violet-300 font-medium tabular-nums">
                                    {count > 0
                                      ? `+${formatBonusPct(bonusPct)} Искр · ${relic.relicEffect.label}`
                                      : `+${formatBonusPct(relic.relicEffect.basePct)} Искр · ${relic.relicEffect.label}`}
                                  </div>
                                )}
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  +{formatBonusPct(RELIC_4STAR_STEP_PCT)} за дубликат, макс.{' '}
                                  {RELIC_4STAR_MAX_PCT}%
                                </div>
                              </div>
                            </div>

                            {count > 0 ? (
                              <button
                                type="button"
                                onClick={() => onEquipRelic(isEquipped ? null : relic.id)}
                                className={`w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                                  isEquipped
                                    ? 'bg-violet-600 text-white hover:bg-violet-700'
                                    : 'bg-slate-200 text-slate-900 hover:bg-teal-700 hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-teal-700'
                                }`}
                              >
                                {isEquipped && <Check className="w-3 h-3 shrink-0" />}
                                <span>{isEquipped ? 'Надето (снять)' : 'Надеть на спутника'}</span>
                              </button>
                            ) : (
                              <div className="py-1.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
                                Выпадает из любого баннера
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {filteredRelics
                      .filter((r) => r.rarity === 3)
                      .map((relic) => {
                        const count = gacha.ownedCounts[relic.id] || 0;
                        const rMeta = getRarityMeta(relic.rarity);
                        return (
                          <div
                            key={relic.id}
                            className={`p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center gap-3 ${
                              count === 0 ? 'opacity-50' : ''
                            }`}
                          >
                            <div
                              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-slate-900"
                              style={{ color: rMeta.color }}
                            >
                              {renderRelicIcon(relic.id, 'w-4 h-4')}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                                {relic.name}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                3★ · ×{count} · +{RELIC_3STAR_DUST} пыли/шт.
                              </div>
                              {count > 0 && (
                                <div className="text-[11px] font-mono tabular-nums text-teal-700 dark:text-teal-400">
                                  Дано пыли: +{count * RELIC_3STAR_DUST}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Character Detail Overlay Modal */}
      {modalChar && (
        <CharacterDossierModal
          char={modalChar}
          gacha={gacha}
          acquisitionDetail={getCharacterAcquisitionHint(modalChar, rotation).detail}
          onClose={() => setModalCharId(null)}
          onSelectCompanion={onSelectCompanion}
          onLevelUpCharacter={onLevelUpCharacter}
          onEquipRelic={onEquipRelic}
          onOpenRelicsFilter={() => {
            setModalCharId(null);
            setMainMode('roster');
            setRosterFilter('relics');
            setSearchQuery('');
          }}
        />
      )}
    </div>
  );
};
