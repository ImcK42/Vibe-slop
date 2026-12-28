import React, { useState } from 'react';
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
  Heart,
  Lock,
  Play,
  BookOpen,
} from 'lucide-react';
import { BannerDefinition, GachaState, RotationCycleDays, StudyTask } from '../types/study';
import {
  ActiveRotationInfo,
  FRIENDSHIP_LEVEL_MINUTES,
  GACHA_CATALOG,
  TEN_WISH_COST,
  WISH_COST,
  formatBonusPct,
  formatCountdown,
  getCompanionBonusPct,
  getConstellationLevel,
  getFiveStarChanceForPull,
  getFriendshipInfo,
  getGachaItemById,
  getRarityMeta,
  getWishDeficit,
} from '../data/gachaData';
import { renderRelicIcon } from './WishRevealModal';

interface GachaViewProps {
  gacha: GachaState;
  rotation: ActiveRotationInfo;
  selectedBannerSlot: 'primary' | 'rerun';
  onSelectBannerSlot: (slot: 'primary' | 'rerun') => void;
  onChangeCycleDays: (days: RotationCycleDays) => void;
  onAdvancePhasePreview: () => void;
  onWish: (count: 1 | 10) => void;
  onSelectCompanion: (itemId: string) => void;
  nearestTask: StudyTask | null;
  onStartNearestSprint: () => void;
  onStartFocusToEarn: () => void;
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
  nearestTask,
  onStartNearestSprint,
  onStartFocusToEarn,
}) => {
  const [subTab, setSubTab] = useState<'collection' | 'schedule' | 'history' | 'rules'>('collection');
  const [inspectedCharId, setInspectedCharId] = useState<string>(gacha.activeCompanionId);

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

  const characters = GACHA_CATALOG.filter((i) => i.type === 'character');
  const relics = GACHA_CATALOG.filter((i) => i.type === 'relic');
  const inspectedChar =
    characters.find((c) => c.id === inspectedCharId) ||
    characters.find((c) => c.id === gacha.activeCompanionId) ||
    characters[0];
  const inspectedOwned = (gacha.ownedCounts[inspectedChar.id] || 0) > 0;
  const inspectedConstellation = getConstellationLevel(gacha, inspectedChar.id);
  const inspectedBonusPct = getCompanionBonusPct(inspectedChar, inspectedConstellation);
  const inspectedFriendship = getFriendshipInfo(gacha.friendshipSeconds?.[inspectedChar.id] || 0);
  const inspectedIsCompanion = gacha.activeCompanionId === inspectedChar.id;
  const inspectedRarityMeta = getRarityMeta(inspectedChar.rarity);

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

  return (
    <div className="space-y-5">
      {/* Dual Active Event Banner Switcher + Countdown */}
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
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${
              selectedBannerSlot === 'primary'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <span>Основной: {primaryFive.name}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={selectedBannerSlot === 'rerun'}
            onClick={() => onSelectBannerSlot('rerun')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${
              selectedBannerSlot === 'rerun'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <span>Реран: {rerunFive.name}</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
          <span>Смена баннеров через</span>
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
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="text-slate-300">{activeBanner.name}</span>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-amber-300">
                  {gacha.sparks} Искр ({pullsAvailable} круток)
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight text-balance">
                {featuredFive.name} — {featuredFive.title}
              </h2>

              <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
                {featuredFive.description}
              </p>

              {/* Featured 4★ Mini Portraits */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-xs text-slate-400">Повышенный шанс 4★:</span>
                {featuredFours.map((c) => (
                  <div
                    key={c.id}
                    className="inline-flex items-center gap-2 pr-3 pl-1 py-1 rounded-lg bg-slate-900/80 border border-violet-500/40"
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
                  </div>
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

            {/* Deficit & Sprint CTA when sparks are not enough */}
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
            <div
              className="relative w-64 sm:w-72 aspect-[3/4] rounded-2xl overflow-hidden border-2 shadow-2xl"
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
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Panel Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('collection')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'collection'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Коллекция ({characters.filter((c) => (gacha.ownedCounts[c.id] || 0) > 0).length}/{characters.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('schedule')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'schedule'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Расписание и рераны</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('history')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'history'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>История ({gacha.history.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('rules')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'rules'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Шансы и правила</span>
            </button>
          </div>
        </div>

        {/* COLLECTION TAB */}
        {subTab === 'collection' && (
          <div className="p-6 space-y-6">
            {/* Inspected Companion Bonus & Friendship Dossier */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 flex items-start gap-4 min-w-0">
                <div
                  className={`w-20 sm:w-24 aspect-[3/4] rounded-xl overflow-hidden border-2 shrink-0 bg-slate-900 ${
                    inspectedOwned
                      ? inspectedRarityMeta.borderClass
                      : 'border-slate-300 dark:border-slate-700 grayscale-[70%] opacity-75'
                  }`}
                >
                  {inspectedChar.image && (
                    <img
                      src={inspectedChar.image}
                      alt={inspectedChar.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div>
                    <div className="flex items-center gap-0.5" style={{ color: inspectedRarityMeta.color }}>
                      {Array.from({ length: inspectedChar.rarity }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                      {inspectedOwned && (
                        <span className="ml-1.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                          С{inspectedConstellation}
                        </span>
                      )}
                    </div>
                    <h4 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                      {inspectedChar.name}
                    </h4>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {inspectedChar.title}
                    </div>
                  </div>

                  {/* Passive Bonus */}
                  {inspectedChar.bonus && (
                    <div className="text-xs space-y-0.5">
                      <div className="font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                        Бонус спутника: +{formatBonusPct(inspectedBonusPct)} Искр
                        {inspectedConstellation < 6 && (
                          <span className="font-normal text-slate-500 dark:text-slate-400">
                            {' '}
                            (до +{formatBonusPct(inspectedChar.bonus.maxPct)} на С6)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {inspectedChar.bonus.shortHint}
                      </div>
                    </div>
                  )}

                  {/* Friendship Level Bar */}
                  {inspectedOwned ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                          <Heart className="w-3 h-3 text-rose-500 shrink-0" />
                          <span>Дружба ур. {inspectedFriendship.level} / 5</span>
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {inspectedFriendship.isMax
                            ? `${inspectedFriendship.minutes} мин`
                            : `${inspectedFriendship.minutes}/${inspectedFriendship.nextLevelMin} мин`}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 transition-all duration-300"
                          style={{ width: `${inspectedFriendship.progressPct}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Получите персонажа в молитвах, чтобы активировать бонус и качать дружбу.
                    </div>
                  )}

                  {inspectedOwned && (
                    <button
                      type="button"
                      onClick={() => onSelectCompanion(inspectedChar.id)}
                      disabled={inspectedIsCompanion}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        inspectedIsCompanion
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                          : 'bg-teal-700 text-white hover:bg-teal-800'
                      }`}
                    >
                      {inspectedIsCompanion && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>
                        {inspectedIsCompanion ? 'Активный спутник' : 'Поставить на экран'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quotes & Lore */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Реплики (открываются за дружбу)
                  </div>
                  <div className="space-y-2">
                    {(inspectedChar.quotes || []).map((quote, idx) => {
                      const reqLevel = idx + 1;
                      const unlocked = inspectedOwned && inspectedFriendship.level >= reqLevel;
                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-lg border ${
                            unlocked
                              ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                              : 'bg-slate-100/80 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {unlocked ? (
                            <p className="leading-relaxed">{quote}</p>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>
                                Уровень дружбы {reqLevel} ({FRIENDSHIP_LEVEL_MINUTES[reqLevel - 1]}{' '}
                                мин фокуса)
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>История персонажа</span>
                  </div>
                  <div className="space-y-2">
                    {(inspectedChar.lore || []).map((entry, idx) => {
                      const unlocked =
                        inspectedOwned && inspectedFriendship.level >= entry.unlockLevel;
                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-lg border ${
                            unlocked
                              ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                              : 'bg-slate-100/80 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {unlocked ? (
                            <div className="space-y-1">
                              <div className="font-semibold text-slate-900 dark:text-slate-100">
                                {entry.title}
                              </div>
                              <p className="leading-relaxed text-[11px] text-slate-600 dark:text-slate-300">
                                {entry.text}
                              </p>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>
                                «{entry.title}» — ур. {entry.unlockLevel} (
                                {FRIENDSHIP_LEVEL_MINUTES[entry.unlockLevel - 1]} мин)
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Персонажи (нажмите на карточку, чтобы открыть бонус и историю)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {characters.map((char) => {
                  const count = gacha.ownedCounts[char.id] || 0;
                  const owned = count > 0;
                  const constellation = owned ? Math.min(6, count - 1) : 0;
                  const bonusPct = getCompanionBonusPct(char, constellation);
                  const friendship = getFriendshipInfo(gacha.friendshipSeconds?.[char.id] || 0);
                  const isCompanion = gacha.activeCompanionId === char.id;
                  const isInspected = inspectedChar.id === char.id;
                  const rMeta = getRarityMeta(char.rarity);
                  const isCurrentlyOnBanner =
                    rotation.primary.featuredFiveStarId === char.id ||
                    rotation.rerun.featuredFiveStarId === char.id;

                  return (
                    <div
                      key={char.id}
                      onClick={() => setInspectedCharId(char.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setInspectedCharId(char.id);
                        }
                      }}
                      className={`rounded-xl overflow-hidden border flex flex-col justify-between text-left cursor-pointer transition-all ${
                        isInspected ? 'ring-2 ring-teal-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                      } ${
                        owned
                          ? rMeta.borderClass
                          : 'border-slate-200 dark:border-slate-800 opacity-75 grayscale-[60%]'
                      } bg-slate-900 text-white`}
                    >
                      <div className="relative aspect-[3/4] overflow-hidden">
                        {char.image && (
                          <img
                            src={char.image}
                            alt={char.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                        <div className="absolute bottom-0 inset-x-0 p-3 space-y-0.5">
                          <div className="flex items-center gap-0.5" style={{ color: rMeta.color }}>
                            {Array.from({ length: char.rarity }).map((_, idx) => (
                              <Star key={idx} className="w-3 h-3 fill-current" />
                            ))}
                          </div>
                          <div className="font-display text-sm font-semibold flex items-center justify-between gap-1">
                            <span className="truncate">{char.name}</span>
                            {owned && (
                              <span className="font-mono text-[11px] text-slate-300 shrink-0">
                                С{constellation}
                              </span>
                            )}
                          </div>
                          {char.bonus && (
                            <div className="text-[11px] text-teal-300 truncate tabular-nums">
                              +{formatBonusPct(bonusPct)} · {char.bonus.label}
                            </div>
                          )}
                          <div className="text-[11px] text-slate-300 truncate">
                            {owned
                              ? `Дружба ур. ${friendship.level} (${friendship.minutes} мин)`
                              : isCurrentlyOnBanner
                                ? 'Сейчас в баннере'
                                : char.isStandardFiveStar
                                  ? 'Стандарт 5★ (50/50)'
                                  : 'Ждёт рерана'}
                          </div>
                        </div>
                      </div>

                      <div className="p-2.5 bg-slate-950 border-t border-slate-800">
                        {owned ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectCompanion(char.id);
                              setInspectedCharId(char.id);
                            }}
                            disabled={isCompanion}
                            className={`w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                              isCompanion
                                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800'
                                : 'bg-slate-800 text-slate-200 hover:bg-teal-700 hover:text-white'
                            }`}
                          >
                            {isCompanion && <Check className="w-3 h-3 shrink-0" />}
                            <span>{isCompanion ? 'Спутник' : 'Поставить на экран'}</span>
                          </button>
                        ) : (
                          <div className="py-1.5 text-center text-[11px] text-slate-400">
                            {isCurrentlyOnBanner ? 'Доступен сейчас' : 'Ожидает рерана'}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Реликвии и заметки ({relics.filter((r) => (gacha.ownedCounts[r.id] || 0) > 0).length}
                /{relics.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {relics.map((relic) => {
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
                          {relic.rarity}★ · ×{count}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ROTATION & RERUN SCHEDULE TAB */}
        {subTab === 'schedule' && (
          <div className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Цикл смены баннеров и реранов
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  В каждой фазе одновременно идут основной ивентовый баннер и реран. Гарант и 50/50
                  общие и переносятся в следующую фазу.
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
                      <div className="flex items-center gap-2.5 min-w-0">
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
                      </div>

                      <div className="flex items-center gap-2.5 min-w-0">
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
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {subTab === 'history' && (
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

        {/* RULES TAB */}
        {subTab === 'rules' && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                <Star className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Ротация, рераны и 50/50</span>
              </div>
              <ul className="space-y-1.5">
                <li>
                  · <strong>Два баннера одновременно:</strong> в каждой фазе есть основной баннер и
                  реран ранее вышедшего 5★ героя.
                </li>
                <li>
                  · <strong>Общий гарант:</strong> счётчик 5★ (мягкий с 74, жёсткий на 90), 4★
                  (каждые 10) и статус 50/50 полностью переносятся между баннерами и фазами.
                </li>
                <li>
                  · <strong>Система 50/50:</strong> при первом 5★ шанс 50% получить героя с баннера
                  и 50% — стандартного (<strong>Вэйн</strong> или <strong>Аурелия</strong>). После
                  проигрыша следующий 5★ гарантированно с баннера.
                </li>
                <li>
                  · <strong>Созвездия:</strong> повторные персонажи качают С1–С6 и возвращают Искры.
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>Заработок Искр (защита от накрутки)</span>
              </div>
              <ul className="space-y-1.5">
                <li>· <strong>Таймер фокуса:</strong> +12 Искр за каждую реальную минуту.</li>
                <li>
                  · <strong>Бонус за спринт:</strong> 5 мин → +40 Искр, 15 мин → +110, 25 мин →
                  +200 Искр.
                </li>
                <li>
                  · <strong>Якорь внимания:</strong> +80 Искр и +15 очков за автопроверку (в течение 60 сек).
                </li>
                <li>
                  · <strong>Честная задача (≥ 3 мин таймера):</strong> +100 Искр (однократно).
                </li>
                <li>
                  · <strong>Без таймера:</strong> +10 Искр (после 3 быстрых кликов за 10 мин — 0).
                </li>
                <li>
                  · <strong>Бонус спутника:</strong> 5★ дают 7–10%, 4★ — 3,2–5% к Искрам за своё
                  условие (усиливается на С1–С6).
                </li>
                <li>
                  · <strong>Дружба:</strong> растёт за реальные минуты фокуса с активным спутником
                  и открывает его реплики и историю.
                </li>
                <li>
                  · <strong>Никаких покупок:</strong> крутки доступны только за заработанные Искры.
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
