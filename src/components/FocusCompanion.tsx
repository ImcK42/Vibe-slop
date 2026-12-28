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

      {/* Якорь внимания и фоновый звук */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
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
