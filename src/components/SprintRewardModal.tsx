import React from 'react';
import { Sparkles, CheckCircle2, Heart, Coffee, Play, X } from 'lucide-react';
import { SprintRewardSummary } from '../types/study';
import {
  getFriendshipInfo,
  getGachaItemById,
  getWishDeficit,
  WISH_COST,
} from '../data/gachaData';

interface SprintRewardModalProps {
  reward: SprintRewardSummary;
  totalFriendshipSeconds: number;
  onGoToWishes: () => void;
  onStartBreak: () => void;
  onStartAnotherSprint: () => void;
  onClose: () => void;
}

export const SprintRewardModal: React.FC<SprintRewardModalProps> = ({
  reward,
  totalFriendshipSeconds,
  onGoToWishes,
  onStartBreak,
  onStartAnotherSprint,
  onClose,
}) => {
  const availablePulls = Math.floor(reward.sparksAfter / WISH_COST);
  const remainderSparks = reward.sparksAfter % WISH_COST;
  const nextPullPct =
    remainderSparks === 0 && reward.sparksAfter > 0
      ? 100
      : Math.round((remainderSparks / WISH_COST) * 100);
  const deficitToNext =
    remainderSparks === 0 && availablePulls > 0
      ? getWishDeficit(0, WISH_COST)
      : getWishDeficit(remainderSparks, WISH_COST);

  const companion = getGachaItemById(reward.companionId);
  const friendship = getFriendshipInfo(totalFriendshipSeconds);
  const leveledUp = reward.friendshipLevelAfter > reward.friendshipLevelBefore;
  const addedMinutesDisplay = Math.max(1, Math.round(reward.friendshipSecondsAdded / 60));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sprint-reward-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700/80 text-slate-100 shadow-2xl overflow-hidden wish-card-pop">
        {/* Top Accent Header */}
        <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-3 border-b border-slate-800">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-400/30 flex items-center justify-center text-teal-300 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2
                id="sprint-reward-title"
                className="font-display text-lg font-bold text-white leading-snug"
              >
                Спринт завершён · {reward.minutes} мин
              </h2>
              <p className="text-xs text-slate-400 truncate">{reward.taskTitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть экран награды"
            className="p-1.5 -mr-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Big Sparks Earned */}
          <div className="text-center space-y-1 py-2">
            <div className="text-xs text-slate-400">Получено за спринт</div>
            <div className="font-mono text-4xl font-bold tabular-nums text-amber-300 inline-flex items-center justify-center gap-2">
              <Sparkles className="w-6 h-6 shrink-0" />
              <span>+{reward.totalSparks}</span>
            </div>
            <div className="text-xs text-slate-400 tabular-nums">
              Искр и +{reward.pointsEarned} очков потока
            </div>
          </div>

          {/* Reward Breakdown */}
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 divide-y divide-slate-800/80 text-xs">
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-slate-400">Минуты фокуса ({reward.minutes} мин)</span>
              <span className="font-mono tabular-nums text-slate-200 font-medium">
                +{reward.minuteSparks}
              </span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-slate-400">Бонус за завершение спринта</span>
              <span className="font-mono tabular-nums text-slate-200 font-medium">
                +{reward.completionBonus}
              </span>
            </div>
            {reward.checkInSparks > 0 && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-400">Якорь внимания</span>
                <span className="font-mono tabular-nums text-teal-300 font-medium">
                  +{reward.checkInSparks}
                </span>
              </div>
            )}
            {reward.companionBonus > 0 && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-amber-300/90 truncate">
                  Бонус спутника: {reward.companionName}
                  {reward.companionBonusReason ? ` (${reward.companionBonusReason})` : ''}
                </span>
                <span className="font-mono tabular-nums text-amber-300 font-semibold shrink-0">
                  +{reward.companionBonus}
                </span>
              </div>
            )}
            {reward.relicBonus && reward.relicBonus > 0 && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-sky-300/95 truncate">
                  Реликвия: {reward.relicBonusName || 'Снаряжение 4★'}
                </span>
                <span className="font-mono tabular-nums text-sky-300 font-semibold shrink-0">
                  +{reward.relicBonus}
                </span>
              </div>
            )}
            {reward.skillBonusSparks && reward.skillBonusSparks > 0 && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-violet-300 truncate">
                  Умение созвездия: {reward.skillBonusLabel || reward.companionName}
                </span>
                <span className="font-mono tabular-nums text-violet-300 font-semibold shrink-0">
                  +{reward.skillBonusSparks}
                </span>
              </div>
            )}
          </div>

          {/* Progress to Next Wish */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-slate-300 font-medium">
                {availablePulls > 0
                  ? `Доступно круток: ${availablePulls}`
                  : 'До первой крутки'}
              </span>
              <span className="font-mono tabular-nums text-amber-300">
                {reward.sparksAfter} Искр
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-500"
                style={{ width: `${Math.max(4, nextPullPct)}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 tabular-nums">
              {remainderSparks === 0 && availablePulls > 0
                ? `Ровно хватает на ${availablePulls} крутк${availablePulls === 1 ? 'у' : availablePulls < 5 ? 'и' : ''}! До следующей — ${WISH_COST} Искр (~${deficitToNext.estimatedMinutes} мин).`
                : `До следующей крутки осталось ${deficitToNext.neededSparks} Искр (~${deficitToNext.estimatedMinutes} мин фокуса).`}
            </p>
          </div>

          {/* Companion Friendship Strip */}
          {companion && (
            <div
              className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                leveledUp
                  ? 'bg-teal-950/45 border-teal-500/60'
                  : 'bg-slate-950/50 border-slate-800'
              }`}
            >
              {companion.image && (
                <img
                  src={companion.image}
                  alt={companion.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-12 rounded-lg object-cover object-top shrink-0 border border-slate-700"
                />
              )}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-100 truncate">
                    <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>
                      {companion.name} · Дружба ур. {friendship.level}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-teal-300 shrink-0">
                    +{addedMinutesDisplay} мин
                  </span>
                </div>
                {leveledUp ? (
                  <p className="text-[11px] text-teal-200 leading-snug">
                    Новый уровень дружбы ({reward.friendshipLevelAfter})! Открылась{' '}
                    {reward.friendshipLevelAfter <= 3 ? 'новая реплика' : 'новая история'} в коллекции.
                  </p>
                ) : (
                  <div className="space-y-1">
                    <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-rose-400 transition-all duration-300"
                        style={{ width: `${friendship.progressPct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      {friendship.isMax
                        ? 'Максимальный уровень дружбы'
                        : `${friendship.minutes} / ${friendship.nextLevelMin} мин до ур. ${friendship.level + 1}`}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            {availablePulls > 0 ? (
              <>
                <button
                  type="button"
                  onClick={onGoToWishes}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Перейти к молитвам</span>
                </button>
                <button
                  type="button"
                  onClick={onStartBreak}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap"
                >
                  <Coffee className="w-4 h-4 shrink-0" />
                  <span>Перерыв</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onStartBreak}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-teal-600 text-white hover:bg-teal-500 transition-colors whitespace-nowrap"
                >
                  <Coffee className="w-4 h-4 shrink-0" />
                  <span>Перерыв 5 мин</span>
                </button>
                <button
                  type="button"
                  onClick={onStartAnotherSprint}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4 shrink-0" />
                  <span>Ещё спринт</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
