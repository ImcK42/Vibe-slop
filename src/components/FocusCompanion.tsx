import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Check,
  Maximize2,
  Volume2,
  Bell,
  Shuffle,
} from 'lucide-react';
import {
  AmbientSoundType,
  CheckInInterval,
  GachaState,
  StudyList,
  StudyTask,
  TimerPresetId,
} from '../types/study';
import { TIMER_PRESETS, } from '../data/initialData';
import { ANTI_ABUSE_RULES, WISH_COST } from '../data/gachaData';
import { ConstellationCanvas } from './ConstellationCanvas';
import { GachaCard } from './GachaCard';

interface FocusCompanionProps {
  tasks: StudyTask[];
  lists: StudyList[];
  focusedTask: StudyTask | null;
  onSelectTask: (taskId: string) => void;
  onCompleteFocusedTask: () => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onPickRandomEasy: () => void;
  timerPreset: TimerPresetId;
  onSelectPreset: (preset: TimerPresetId) => void;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  checkInInterval: CheckInInterval;
  onChangeCheckInInterval: (interval: CheckInInterval) => void;
  isCheckInActive: boolean;
  checkInHasReward: boolean;
  onConfirmCheckIn: () => void;
  onDismissCheckInToEasier: () => void;
  onTriggerCheckInNow: () => void;
  ambientSound: AmbientSoundType;
  onChangeAmbientSound: (type: AmbientSoundType) => void;
  ambientVolume: number;
  onChangeAmbientVolume: (v: number) => void;
  soundEffectsEnabled: boolean;
  onToggleSoundEffects: () => void;
  onOpenDeepFocus: () => void;
  lastCompletedTaskId: string | null;
  gacha: GachaState;
  activeFeaturedName: string;
  countdownText: string;
  isFocusSprintActive: boolean;
  nearestTask: StudyTask | null;
  onWishSingle: () => void;
  onOpenBanner: () => void;
  onStartNearestSprint: () => void;
}

export function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const FocusCompanion: React.FC<FocusCompanionProps> = ({
  tasks,
  lists,
  focusedTask,
  onSelectTask,
  onCompleteFocusedTask,
  onToggleSubtask,
  onPickRandomEasy,
  timerPreset,
  onSelectPreset,
  secondsLeft,
  totalSeconds,
  isRunning,
  onToggleTimer,
  onResetTimer,
  checkInInterval,
  onChangeCheckInInterval,
  isCheckInActive,
  checkInHasReward,
  onConfirmCheckIn,
  onDismissCheckInToEasier,
  onTriggerCheckInNow,
  ambientSound,
  onChangeAmbientSound,
  ambientVolume,
  onChangeAmbientVolume,
  soundEffectsEnabled,
  onToggleSoundEffects,
  onOpenDeepFocus,
  lastCompletedTaskId,
  gacha,
  activeFeaturedName,
  countdownText,
  isFocusSprintActive,
  nearestTask,
  onWishSingle,
  onOpenBanner,
  onStartNearestSprint,
}) => {
  const [companionTab, setCompanionTab] = React.useState<'gacha' | 'constellation'>('gacha');
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const availablePulls = Math.floor(gacha.sparks / WISH_COST);
  const nextSubtask = focusedTask?.subtasks.find((s) => !s.completed) || null;
  const presetInfo = TIMER_PRESETS[timerPreset];

  const soundOptions: { id: AmbientSoundType; label: string }[] = [
    { id: 'off', label: 'Тишина' },
    { id: 'rain', label: 'Дождь' },
    { id: 'brown', label: 'Шум' },
    { id: 'pulse', label: 'Пульс' },
  ];

  const checkInOptions: { value: CheckInInterval; label: string }[] = [
    { value: 0, label: 'Выкл' },
    { value: 5, label: '5 мин' },
    { value: 10, label: '10 мин' },
  ];

  return (
    <div className="space-y-4">
      {/* Companion Visual Switcher: hidden during active focus sprints */}
      {isFocusSprintActive ? (
        <ConstellationCanvas
          tasks={tasks}
          lists={lists}
          focusedTaskId={focusedTask?.id || null}
          onSelectTask={onSelectTask}
          timerProgress={progress}
          isTimerRunning={isRunning}
          lastCompletedTaskId={lastCompletedTaskId}
          compact
        />
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
            <button
              type="button"
              onClick={() => setCompanionTab('gacha')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                companionTab === 'gacha'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Молитвы{availablePulls > 0 ? ` (${availablePulls})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setCompanionTab('constellation')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                companionTab === 'constellation'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Созвездие задач
            </button>
          </div>

          {companionTab === 'gacha' ? (
            <GachaCard
              gacha={gacha}
              activeFeaturedName={activeFeaturedName}
              countdownText={countdownText}
              nearestTask={nearestTask}
              onWishSingle={onWishSingle}
              onOpenBanner={onOpenBanner}
              onStartNearestSprint={onStartNearestSprint}
            />
          ) : (
            <ConstellationCanvas
              tasks={tasks}
              lists={lists}
              focusedTaskId={focusedTask?.id || null}
              onSelectTask={onSelectTask}
              timerProgress={progress}
              isTimerRunning={isRunning}
              lastCompletedTaskId={lastCompletedTaskId}
              compact
            />
          )}
        </div>
      )}

      {/* 2. Focus Sprint & Attention Anchor Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {/* Active Task & Micro-step Section */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Сейчас в фокусе
            </span>
            <button
              type="button"
              onClick={onOpenDeepFocus}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Во весь экран</span>
            </button>
          </div>

          {focusedTask ? (
            <div className="space-y-2.5">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                {focusedTask.title}
              </p>

              {nextSubtask && !focusedTask.completed && (
                <button
                  type="button"
                  onClick={() => onToggleSubtask(focusedTask.id, nextSubtask.id)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 text-left transition-colors group"
                >
                  <span className="w-4 h-4 rounded border border-slate-300 dark:border-slate-600 group-hover:border-teal-600 flex items-center justify-center shrink-0 bg-white dark:bg-slate-900" />
                  <span className="text-xs text-slate-700 dark:text-slate-200 flex-1 min-w-0 truncate">
                    Следующий шаг: {nextSubtask.title}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 py-1">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Выберите любую задачу из списка или начните с короткой.
              </p>
              <button
                type="button"
                onClick={onPickRandomEasy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span>Подобрать</span>
              </button>
            </div>
          )}
        </div>

        {/* Attention Check-in Banner (when triggered) */}
        {isCheckInActive && (
          <div className="p-4 bg-amber-50/90 dark:bg-amber-950/35 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Якорь внимания: ты ещё здесь?
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Если мысли уплыли — это нормально. Подтверди фокус или переключись на более
                  простой шаг.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-6">
              <button
                type="button"
                onClick={onConfirmCheckIn}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                {checkInHasReward
                  ? `Да, я в потоке (+15 очков, +${ANTI_ABUSE_RULES.SPARKS_CHECK_IN} Искр)`
                  : 'Да, я в потоке'}
              </button>
              <button
                type="button"
                onClick={onDismissCheckInToEasier}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-amber-300 dark:border-amber-700 text-slate-800 dark:text-slate-100 hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition-colors whitespace-nowrap"
              >
                Взять шаг проще
              </button>
            </div>
          </div>
        )}

        {/* Timer Controls */}
        <div className="p-4 space-y-4">
          {/* Preset Segmented Control */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(Object.keys(TIMER_PRESETS) as TimerPresetId[]).map((id) => {
              const p = TIMER_PRESETS[id];
              const active = timerPreset === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectPreset(id)}
                  className={`py-1.5 px-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {p.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Big Tabular Countdown */}
          <div className="text-center space-y-1.5 py-1">
            <div className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
              {formatTimer(secondsLeft)}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{presetInfo.hint}</p>
          </div>

          {/* Thin Linear Progress Track */}
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-teal-600 dark:bg-teal-400 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, progress))})` }}
            />
          </div>

          {/* Primary Timer Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTimer}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" />
                  <span>Пауза</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 shrink-0" />
                  <span>{secondsLeft < totalSeconds ? 'Продолжить' : 'Начать спринт'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetTimer}
              aria-label="Сбросить таймер"
              title="Сбросить таймер"
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {focusedTask && !focusedTask.completed && (
              <button
                type="button"
                onClick={onCompleteFocusedTask}
                title="Завершить текущую задачу"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Готово</span>
              </button>
            )}
          </div>
        </div>

        {/* Attention Check-in Setting */}
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Bell className="w-3.5 h-3.5 text-slate-400" />
              <span>Якорь внимания</span>
            </div>
            <button
              type="button"
              onClick={onTriggerCheckInNow}
              className="text-xs text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300 transition-colors"
            >
              Проверить сейчас
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Мягкий сигнал, чтобы возвращаться к задаче
            </p>
            <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
              {checkInOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeCheckInInterval(opt.value)}
                  className={`px-2 py-1 text-xs rounded-md transition-colors whitespace-nowrap tabular-nums ${
                    checkInInterval === opt.value
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 font-medium shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Procedural Ambient Sound Mixer */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Volume2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Фоновый звук</span>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={soundEffectsEnabled}
                onChange={onToggleSoundEffects}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>Звук отметок</span>
            </label>
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {soundOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeAmbientSound(opt.id)}
                className={`py-1.5 px-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  ambientSound === opt.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {ambientSound !== 'off' && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Громкость
              </span>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={ambientVolume}
                onChange={(e) => onChangeAmbientVolume(Number(e.target.value))}
                aria-label="Громкость фонового звука"
                className="flex-1 accent-teal-700 dark:accent-teal-400 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
              />
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 w-8 text-right">
                {Math.round(ambientVolume * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
