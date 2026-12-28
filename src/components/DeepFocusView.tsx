import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Check,
  ArrowLeft,
  Bell,
  Shuffle,
  Volume2,
} from 'lucide-react';
import {
  AmbientSoundType,
  StudyList,
  StudyTask,
  TimerPresetId,
} from '../types/study';
import { TIMER_PRESETS } from '../data/initialData';
import { ANTI_ABUSE_RULES } from '../data/gachaData';
import { ConstellationCanvas } from './ConstellationCanvas';
import { formatTimer } from './FocusCompanion';

interface DeepFocusViewProps {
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
  isCheckInActive: boolean;
  checkInHasReward: boolean;
  onConfirmCheckIn: () => void;
  onDismissCheckInToEasier: () => void;
  ambientSound: AmbientSoundType;
  onChangeAmbientSound: (type: AmbientSoundType) => void;
  onExitDeepFocus: () => void;
  lastCompletedTaskId: string | null;
}

export const DeepFocusView: React.FC<DeepFocusViewProps> = ({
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
  isCheckInActive,
  checkInHasReward,
  onConfirmCheckIn,
  onDismissCheckInToEasier,
  ambientSound,
  onChangeAmbientSound,
  onExitDeepFocus,
  lastCompletedTaskId,
}) => {
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const remainingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Return Row */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExitDeepFocus}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Вернуться к полному списку</span>
        </button>

        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Осталось задач: {remainingCount}
        </span>
      </div>

      {/* Attention Check-in Banner */}
      {isCheckInActive && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Якорь внимания: вы всё ещё над этой задачей?
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {checkInHasReward
                  ? `Короткая отметка помогает не терять нить и добавляет +15 очков и +${ANTI_ABUSE_RULES.SPARKS_CHECK_IN} Искр.`
                  : 'Короткая отметка помогает не терять нить. Награда за эту проверку недоступна.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onConfirmCheckIn}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              {checkInHasReward
                ? `Да, продолжаю (+15 очков, +${ANTI_ABUSE_RULES.SPARKS_CHECK_IN} Искр)`
                : 'Да, продолжаю'}
            </button>
            <button
              type="button"
              onClick={onDismissCheckInToEasier}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-amber-300 dark:border-amber-700 text-slate-800 dark:text-slate-100 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors whitespace-nowrap"
            >
              Взять задачу проще
            </button>
          </div>
        </div>
      )}

      {/* Main 2-column distraction-free focus stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Timer & Current Task */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Одна задача сейчас
              </span>
              {remainingCount > 1 && (
                <button
                  type="button"
                  onClick={onPickRandomEasy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Другая лёгкая задача</span>
                </button>
              )}
            </div>

            {focusedTask ? (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50 leading-snug text-balance">
                  {focusedTask.title}
                </h2>

                {focusedTask.notes && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {focusedTask.notes}
                  </p>
                )}

                {focusedTask.subtasks.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Микрошаги
                    </div>
                    {focusedTask.subtasks.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onToggleSubtask(focusedTask.id, sub.id)}
                        className="w-full flex items-center gap-3 py-1.5 text-left group"
                      >
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            sub.completed
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-600 group-hover:border-teal-600 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {sub.completed && <Check className="w-3 h-3 stroke-[2.75]" />}
                        </span>
                        <span
                          className={`text-sm ${
                            sub.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {sub.title}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-6 space-y-3">
                <h2 className="font-display text-xl font-semibold text-slate-800 dark:text-slate-100">
                  Все задачи на сегодня закрыты
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Отличная работа. Можно вернуться к списку и добавить новую тему или просто
                  запустить таймер для свободного чтения.
                </p>
              </div>
            )}
          </div>

          {/* Timer Block */}
          <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(Object.keys(TIMER_PRESETS) as TimerPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectPreset(id)}
                  className={`py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                    timerPreset === id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {TIMER_PRESETS[id].shortLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
                  {formatTimer(secondsLeft)}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {TIMER_PRESETS[timerPreset].hint}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isRunning ? 'Пауза' : 'Старт'}</span>
                </button>

                <button
                  type="button"
                  onClick={onResetTimer}
                  aria-label="Сбросить таймер"
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {focusedTask && !focusedTask.completed && (
              <button
                type="button"
                onClick={onCompleteFocusedTask}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-emerald-600/35 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 text-sm font-medium transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Задача выполнена — перейти к следующей</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Constellation + Soundscape */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <ConstellationCanvas
            tasks={tasks}
            lists={lists}
            focusedTaskId={focusedTask?.id || null}
            onSelectTask={onSelectTask}
            timerProgress={progress}
            isTimerRunning={isRunning}
            lastCompletedTaskId={lastCompletedTaskId}
          />

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Volume2 className="w-4 h-4 text-slate-400" />
              <span>Звуковой фон для концентрации</span>
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'off', label: 'Тишина' },
                  { id: 'rain', label: 'Дождь' },
                  { id: 'brown', label: 'Шум' },
                  { id: 'pulse', label: 'Пульс' },
                ] as { id: AmbientSoundType; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeAmbientSound(opt.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    ambientSound === opt.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
