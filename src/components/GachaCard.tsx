import React from 'react';
import { Sparkles, Star, Heart, Play } from 'lucide-react';
import { GachaState, StudyTask } from '../types/study';
import {
  formatBonusPct,
  getActiveCompanion,
  getC6FrameClass,
  getCharacterLevel,
  getCompanionBonusPct,
  getConstellationLevel,
  getEquippedRelic,
  getFriendshipInfo,
  getRarityMeta,
  getWishDeficit,
  WISH_COST,
} from '../data/gachaData';

interface GachaCardProps {
  gacha: GachaState;
  activeFeaturedName: string;
  countdownText: string;
  nearestTask: StudyTask | null;
  onWishSingle: () => void;
  onOpenBanner: () => void;
  onStartNearestSprint: () => void;
}

export const GachaCard: React.FC<GachaCardProps> = ({
  gacha,
  activeFeaturedName,
  countdownText,
  nearestTask,
  onWishSingle,
  onOpenBanner,
  onStartNearestSprint,
}) => {
  const companion = getActiveCompanion(gacha);
  const meta = getRarityMeta(companion.rarity);
  const constellation = getConstellationLevel(gacha, companion.id);
  const charLevel = getCharacterLevel(gacha, companion.id);
  const c6FrameClass = getC6FrameClass(companion, constellation);
  const bonusPct = getCompanionBonusPct(companion, constellation, charLevel);
  const equippedRelic = getEquippedRelic(gacha);
  const friendshipSeconds = gacha.friendshipSeconds?.[companion.id] || 0;
  const friendship = getFriendshipInfo(friendshipSeconds);

  const canPullOne = gacha.sparks >= WISH_COST;
  const deficit = getWishDeficit(gacha.sparks, WISH_COST);
  const pityPct = Math.min(100, Math.round((gacha.pity5 / 90) * 100));

  return (
    <div className="rounded-xl overflow-hidden bg-slate-900 dark:bg-slate-950 border border-slate-800 text-slate-100">
      {/* Top Row */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2 text-xs">
        <span className="font-mono tabular-nums text-amber-300 inline-flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{gacha.sparks} Искр</span>
        </span>
        <button
          type="button"
          onClick={onOpenBanner}
          className="text-teal-300 hover:text-teal-200 font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          К баннеру
        </button>
      </div>

      {/* Active Companion Showcase */}
      <div className="px-4 pb-3 flex items-start gap-3.5">
        <div
          className={`w-18 h-24 rounded-lg overflow-hidden border ${meta.borderClass} ${c6FrameClass} shrink-0 bg-slate-800`}
        >
          {companion.image && (
            <img
              src={companion.image}
              alt={companion.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1" style={{ color: meta.color }}>
              {Array.from({ length: companion.rarity }).map((_, idx) => (
                <Star key={idx} className="w-3 h-3 fill-current" />
              ))}
              {constellation > 0 && (
                <span className="ml-1 font-mono text-[11px] text-slate-300">С{constellation}</span>
              )}
              <span className="ml-1 font-mono text-[11px] text-amber-300/90">Ур.{charLevel}</span>
            </div>
            <div className="font-display text-base font-semibold text-white truncate">
              {companion.name}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Баннер: {activeFeaturedName} ·{' '}
              <span className="font-mono tabular-nums">{countdownText}</span>
            </div>
          </div>

          {/* Companion Passive Bonus */}
          {companion.bonus && (
            <div className="text-[11px] text-teal-300 truncate">
              +{formatBonusPct(bonusPct)} Искр · {companion.bonus.label}
            </div>
          )}
          {equippedRelic && equippedRelic.item.relicEffect && (
            <div className="text-[11px] text-violet-300 truncate">
              {equippedRelic.item.name} · +{formatBonusPct(equippedRelic.bonusPct)}{' '}
              {equippedRelic.item.relicEffect.label}
            </div>
          )}

          {/* Friendship Progress */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400 gap-2">
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Heart className="w-3 h-3 text-rose-400 shrink-0" />
                <span>Дружба ур. {friendship.level}</span>
              </span>
              <span className="font-mono tabular-nums">
                {friendship.isMax
                  ? `${friendship.minutes} мин`
                  : `${friendship.minutes}/${friendship.nextLevelMin} мин`}
              </span>
            </div>
            <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-rose-400 transition-all duration-300"
                style={{ width: `${friendship.progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pity Counter & Quick Wish */}
      <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-800/80 space-y-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">
              {gacha.guaranteed5050 ? (
                <span className="text-emerald-300 font-medium">100% гарант</span>
              ) : (
                'До гаранта 5★ (50/50)'
              )}
            </span>
            <span className="font-mono tabular-nums text-slate-200">
              {gacha.pity5} / 90 · 4★: {gacha.pity4}/10
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${pityPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onWishSingle}
            disabled={!canPullOne}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Крутка ×1 ({WISH_COST})</span>
          </button>

          <button
            type="button"
            onClick={onOpenBanner}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            ×10
          </button>
        </div>

        {/* Deficit & Nearest Task Sprint CTA */}
        {!canPullOne && (
          <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5 space-y-2">
            <div className="text-[11px] text-slate-300 tabular-nums">
              До крутки не хватает{' '}
              <span className="font-mono font-semibold text-amber-300">
                {deficit.neededSparks} Искр
              </span>{' '}
              (~{deficit.estimatedMinutes} мин фокуса)
            </div>
            <button
              type="button"
              onClick={onStartNearestSprint}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-600 transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 shrink-0">
                <Play className="w-3.5 h-3.5 shrink-0" />
                <span>Начать спринт</span>
              </span>
              <span className="text-[11px] text-teal-100 truncate">
                {nearestTask ? nearestTask.title : 'Свободные 5 мин'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
