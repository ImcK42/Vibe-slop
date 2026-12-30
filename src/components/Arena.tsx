import React from 'react';
import { Check, Maximize2, Pause, Play, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import { GachaItem, GachaState, StudyTask, TimerPresetId } from '../types/study';
import { TIMER_PRESETS } from '../data/initialData';
import {
  ANTI_ABUSE_RULES,
  getActiveCompanion,
  getC6FrameClass,
  getCharacterLevel,
  getConstellationLevel,
  getWishDeficit,
  WISH_COST,
} from '../data/gachaData';
import { formatTimer } from './FocusCompanion';

interface ArenaProps {
  focusedTask: StudyTask | null;
  onPickRandomEasy: () => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onCompleteFocusedTask: () => void;
  onOpenDeepFocus: () => void;
  timerPreset: TimerPresetId;
  onSelectPreset: (preset: TimerPresetId) => void;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  isCheckInActive: boolean;
  checkInHasReward: boolean;
  onConfirmCheckIn: () => void;
  onDismissCheckInToEasier: () => void;
  gacha: GachaState;
  bannerCharacter?: GachaItem;
  isFocusSprintActive: boolean;
  onWishSingle: () => void;
  onOpenBanner: () => void;
  todayMinutes: number;
  doneCount: number;
  taskCount: number;
}

const CELLS = 10;
const quiet =
  'rounded-xl border border-slate-600 text-slate-200 hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-amber-300';

export const Arena: React.FC<ArenaProps> = (p) => {
  const { gacha, focusedTask } = p;
  // Во время спринта на сцене спутник, а не баннер: крутки не отвлекают
  const hero = p.isFocusSprintActive ? getActiveCompanion(gacha) : p.bannerCharacter;
  const heroConstellation = hero ? getConstellationLevel(gacha, hero.id) : 0;
  const heroOwned = hero ? (gacha.ownedCounts[hero.id] || 0) > 0 : false;
  const heroLevel = hero ? getCharacterLevel(gacha, hero.id) : 1;
  const heroC6Frame = hero && heroOwned ? getC6FrameClass(hero, heroConstellation) : '';
  const progress = p.totalSeconds > 0 ? (p.totalSeconds - p.secondsLeft) / p.totalSeconds : 0;
  const nextSubtask = focusedTask?.subtasks.find((s) => !s.completed);
  const pulls = Math.floor(gacha.sparks / WISH_COST);
  const filled = pulls > 0 ? CELLS : Math.floor((gacha.sparks / WISH_COST) * CELLS);
  const deficit = getWishDeficit(gacha.sparks);

  return (
    // Сцена всегда сумеречная, даже в светлой теме
    <section
      aria-label="Текущий спринт"
      className="dark grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border-2 border-slate-700 bg-slate-900 text-slate-100"
    >
      <div className="md:col-span-7 p-5 sm:p-7 flex flex-col gap-5">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-display text-lg sm:text-xl font-semibold leading-snug text-white">
              {focusedTask ? focusedTask.title : 'Выбери задачу для спринта'}
            </h2>
            <button type="button" onClick={p.onOpenDeepFocus} aria-label="Во весь экран" title="Во весь экран" className={`p-2 shrink-0 ${quiet}`}>
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          {focusedTask && nextSubtask && (
            <button type="button" onClick={() => p.onToggleSubtask(focusedTask.id, nextSubtask.id)} className={`w-full flex items-center gap-3 px-3 py-2 text-left text-sm ${quiet}`}>
              <span className="w-4 h-4 shrink-0 rounded border border-slate-400" />
              <span className="min-w-0">{nextSubtask.title}</span>
            </button>
          )}
          {!focusedTask && (
            <button type="button" onClick={p.onPickRandomEasy} className={`inline-flex items-center gap-2 px-3 py-2 text-sm ${quiet}`}>
              <Shuffle className="w-4 h-4" /> Подобрать лёгкую
            </button>
          )}
        </div>

        {p.isCheckInActive && (
          <div role="alert" className="rounded-xl border-2 border-amber-300 p-3 space-y-2">
            <p className="text-sm font-semibold">Якорь внимания: ты ещё здесь?</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={p.onConfirmCheckIn} className="rounded-lg bg-amber-300 px-3 py-2 text-xs font-semibold text-slate-950">
                {p.checkInHasReward ? `Да, я в потоке (+${ANTI_ABUSE_RULES.SPARKS_CHECK_IN} Искр)` : 'Да, я в потоке'}
              </button>
              <button type="button" onClick={p.onDismissCheckInToEasier} className={`px-3 py-2 text-xs ${quiet}`}>
                Взять шаг проще
              </button>
            </div>
          </div>
        )}

        <div className="mt-auto space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="font-mono text-6xl sm:text-7xl font-semibold tabular-nums leading-none text-white">
              {formatTimer(p.secondsLeft)}
            </div>
            <div className="flex gap-1">
              {(Object.keys(TIMER_PRESETS) as TimerPresetId[]).map((id) => (
                <button key={id} type="button" aria-pressed={p.timerPreset === id} onClick={() => p.onSelectPreset(id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${p.timerPreset === id ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
                  {TIMER_PRESETS[id].shortLabel}
                </button>
              ))}
            </div>
          </div>
          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full origin-left bg-teal-400 transition-transform duration-300" style={{ transform: `scaleX(${progress})` }} />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={p.onToggleTimer} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-b-4 border-teal-800 bg-teal-600 py-3.5 font-display text-base font-semibold text-white hover:bg-teal-700 active:translate-y-0.5 active:border-b-2 focus-visible:outline-2 focus-visible:outline-amber-300">
              {p.isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {p.isRunning ? 'Пауза' : p.secondsLeft < p.totalSeconds ? 'Продолжить' : 'Начать спринт'}
            </button>
            <button type="button" onClick={p.onResetTimer} aria-label="Сбросить таймер" title="Сбросить таймер" className={`px-4 ${quiet}`}>
              <RotateCcw className="w-4 h-4" />
            </button>
            {focusedTask && !focusedTask.completed && (
              <button type="button" onClick={p.onCompleteFocusedTask} className={`inline-flex items-center gap-1.5 px-4 text-sm ${quiet}`}>
                <Check className="w-4 h-4" /> <span className="sr-only sm:not-sr-only">Готово</span>
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 tabular-nums">
            Сегодня в фокусе {p.todayMinutes} мин. Сделано {p.doneCount} из {p.taskCount}.
          </p>
        </div>
      </div>

      <div className={`md:col-span-5 relative min-h-80 md:min-h-[26rem] flex flex-col justify-end ${heroC6Frame}`}>
        {hero?.image && (
          <img src={hero.image} alt={hero.name} className="absolute inset-0 w-full h-full object-cover object-top" />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
        <div className="relative p-5 space-y-3">
          <div>
            <p className="font-display text-2xl font-bold text-white flex items-baseline gap-2">
              <span>{hero?.name}</span>
              {heroOwned && (
                <span className="font-mono text-xs font-medium text-amber-300">
                  Ур.{heroLevel} · С{heroConstellation}
                </span>
              )}
            </p>
            <p className="text-xs text-slate-200">
              {p.isFocusSprintActive ? 'Рядом, пока идёт спринт' : `На баннере. Гарант 5★: ${gacha.pity5} из 90`}
            </p>
          </div>
          {!p.isFocusSprintActive && (
            <>
              <div className="flex gap-1" role="img" aria-label={`Искр ${gacha.sparks}, крутка стоит ${WISH_COST}`}>
                {Array.from({ length: CELLS }, (_, i) => (
                  <span key={i} className={`h-3 flex-1 -skew-x-12 rounded-sm ${i < filled ? 'bg-amber-300' : 'bg-slate-700'}`} />
                ))}
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-amber-300 tabular-nums">
                  {pulls > 0 ? `${gacha.sparks} Искр, круток: ${pulls}` : `Ещё ${deficit.neededSparks} Искр, около ${deficit.estimatedMinutes} мин`}
                </p>
                <button type="button" onClick={pulls > 0 ? p.onWishSingle : p.onOpenBanner}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-200">
                  <Sparkles className="w-4 h-4" />
                  {pulls > 0 ? 'Крутить' : 'Баннер'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
