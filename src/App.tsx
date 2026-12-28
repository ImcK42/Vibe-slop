import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Plus, CheckCircle2 } from 'lucide-react';
import {
  AmbientSoundType,
  CheckInInterval,
  FocusSession,
  GachaPullResult,
  GachaRarity,
  NavView,
  RotationCycleDays,
  StudyList,
  StudyStore,
  StudyTask,
  TaskFilter,
  TaskSort,
  TimerPresetId,
} from './types/study';
import { createInitialStore, getTodayKey, TIMER_PRESETS } from './data/initialData';
import {
  ANTI_ABUSE_RULES,
  createInitialGachaState,
  formatCountdown,
  getActiveRotationInfo,
  getGachaItemById,
  rollWishes,
  TEN_WISH_COST,
  WISH_COST,
} from './data/gachaData';
import { audioEngine } from './utils/audioEngine';
import { Sidebar } from './components/Sidebar';
import { TaskListPanel } from './components/TaskListPanel';
import { FocusCompanion } from './components/FocusCompanion';
import { DeepFocusView } from './components/DeepFocusView';
import { ProgressView } from './components/ProgressView';
import { GachaView } from './components/GachaView';
import { WishRevealModal } from './components/WishRevealModal';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'impuls_study_store_v1';
const THEME_KEY = 'impuls_theme_v1';
const SFX_KEY = 'impuls_sfx_v1';

function loadInitialStore(): StudyStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw) as Partial<StudyStore>;
    if (!Array.isArray(parsed.lists) || !Array.isArray(parsed.tasks)) {
      return createInitialStore();
    }
    const base = createInitialStore();
    return {
      lists: parsed.lists,
      tasks: parsed.tasks,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : base.sessions,
      focusPoints: typeof parsed.focusPoints === 'number' ? parsed.focusPoints : base.focusPoints,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : base.streakDays,
      lastActiveDate: parsed.lastActiveDate || base.lastActiveDate,
      gacha: parsed.gacha
        ? { ...createInitialGachaState(), ...parsed.gacha }
        : createInitialGachaState(),
    };
  } catch {
    return createInitialStore();
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [store, setStore] = useState<StudyStore>(loadInitialStore);
  const [activeView, setActiveView] = useState<NavView>('tasks');
  const [selectedListId, setSelectedListId] = useState<string>('all');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [sort, setSort] = useState<TaskSort>('manual');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  // Focus & Timer state
  const [focusedTaskId, setFocusedTaskId] = useState<string | null>(() => {
    const firstActive = store.tasks.find((t) => !t.completed);
    return firstActive ? firstActive.id : null;
  });
  const [timerPreset, setTimerPreset] = useState<TimerPresetId>('warmup');
  const [secondsLeft, setSecondsLeft] = useState<number>(TIMER_PRESETS.warmup.minutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Attention check-in ("Якорь внимания")
  const [checkInInterval, setCheckInInterval] = useState<CheckInInterval>(5);
  const [secondsSinceCheckIn, setSecondsSinceCheckIn] = useState<number>(0);
  const [isCheckInActive, setIsCheckInActive] = useState<boolean>(false);

  // Audio state
  const [ambientSound, setAmbientSound] = useState<AmbientSoundType>('off');
  const [ambientVolume, setAmbientVolume] = useState<number>(0.35);
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SFX_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  // Subtle UI feedback
  const [lastCompletedTaskId, setLastCompletedTaskId] = useState<string | null>(null);
  const [highlightingTaskId, setHighlightingTaskId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Wish reveal modal state
  const [wishReveal, setWishReveal] = useState<{
    results: GachaPullResult[];
    highestRarity: GachaRarity;
  } | null>(null);

  // Banner rotation & dual slot state
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedBannerSlot, setSelectedBannerSlot] = useState<'primary' | 'rerun'>('primary');

  const quickInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const rouletteTimeoutsRef = useRef<number[]>([]);
  const focusSecondsAccRef = useRef<number>(0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3600);
  };

  // Persist store
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  // Persist SFX preference
  useEffect(() => {
    try {
      localStorage.setItem(SFX_KEY, String(soundEffectsEnabled));
    } catch {
      // Ignore
    }
  }, [soundEffectsEnabled]);

  // Cleanup audio & timers on unmount
  useEffect(() => {
    return () => {
      audioEngine.stopAmbient();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      rouletteTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Tick live banner countdown every second
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const rotation = useMemo(
    () =>
      getActiveRotationInfo(
        nowMs,
        store.gacha.rotationCycleDays || 7,
        store.gacha.rotationPhaseOffset || 0
      ),
    [nowMs, store.gacha.rotationCycleDays, store.gacha.rotationPhaseOffset]
  );

  const activeBanner =
    selectedBannerSlot === 'rerun' ? rotation.rerun : rotation.primary;
  const activeFeaturedChar = getGachaItemById(activeBanner.featuredFiveStarId);
  const activeFeaturedName = activeFeaturedChar?.name || 'Лира';
  const countdownText = formatCountdown(rotation.remainingMs);

  const scopedTasks = useMemo(() => {
    if (selectedListId === 'all') return store.tasks;
    return store.tasks.filter((t) => t.listId === selectedListId);
  }, [store.tasks, selectedListId]);

  const focusedTask = useMemo(
    () => store.tasks.find((t) => t.id === focusedTaskId) || null,
    [store.tasks, focusedTaskId]
  );

  const totalSeconds = TIMER_PRESETS[timerPreset].minutes * 60;

  // Complete a focus sprint when timer hits zero
  const handleSprintFinished = React.useCallback(() => {
    setIsRunning(false);
    setSecondsSinceCheckIn(0);
    audioEngine.playSprintFinish(soundEffectsEnabled);

    const preset = TIMER_PRESETS[timerPreset];
    if (timerPreset === 'break') {
      showToast('Перерыв закончился. Можно вернуться к следующему короткому шагу.');
      setTimerPreset('warmup');
      setSecondsLeft(TIMER_PRESETS.warmup.minutes * 60);
      return;
    }

    const minutes = preset.minutes;
    const basePoints = minutes <= 5 ? 20 : minutes <= 15 ? 45 : 70;
    const bonusSparks = minutes <= 5 ? 40 : minutes <= 15 ? 110 : 200;
    const today = getTodayKey();
    const taskTitle = focusedTask?.title || 'Свободная фокус-сессия';

    const newSession: FocusSession = {
      id: makeId('sess'),
      taskId: focusedTask?.id || null,
      taskTitle,
      minutes,
      completedAt: new Date().toISOString(),
      dateKey: today,
      pointsEarned: basePoints,
      verified: true,
    };

    setStore((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      focusPoints: prev.focusPoints + basePoints,
      streakDays: prev.lastActiveDate === today ? Math.max(1, prev.streakDays) : prev.streakDays + 1,
      lastActiveDate: today,
      gacha: {
        ...prev.gacha,
        sparks: prev.gacha.sparks + bonusSparks,
      },
    }));

    showToast(`Спринт ${minutes} мин засчитан! +${bonusSparks} Искр на молитвы`);
    setSecondsLeft(preset.minutes * 60);
  }, [timerPreset, focusedTask, soundEffectsEnabled]);

  // Countdown interval + anti-abuse verified focus time tracking (+12 sparks/min!)
  useEffect(() => {
    if (!isRunning) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => handleSprintFinished(), 0);
          return 0;
        }
        return prev - 1;
      });

      if (timerPreset !== 'break') {
        focusSecondsAccRef.current += 1;
        const grantMinuteSparks = focusSecondsAccRef.current >= 60;
        if (grantMinuteSparks) {
          focusSecondsAccRef.current = 0;
        }

        setStore((prev) => ({
          ...prev,
          tasks: focusedTaskId
            ? prev.tasks.map((t) =>
                t.id === focusedTaskId
                  ? { ...t, verifiedSeconds: (t.verifiedSeconds || 0) + 1 }
                  : t
              )
            : prev.tasks,
          gacha: grantMinuteSparks
            ? {
                ...prev.gacha,
                sparks: prev.gacha.sparks + ANTI_ABUSE_RULES.SPARKS_PER_FOCUS_MINUTE,
              }
            : prev.gacha,
        }));
      }

      if (checkInInterval > 0 && timerPreset !== 'break') {
        setSecondsSinceCheckIn((prev) => {
          const next = prev + 1;
          if (next >= checkInInterval * 60) {
            setIsCheckInActive(true);
            audioEngine.playCheckInPing(soundEffectsEnabled);
            return 0;
          }
          return next;
        });
      }
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning, checkInInterval, timerPreset, soundEffectsEnabled, focusedTaskId, handleSprintFinished]);

  // Timer Handlers
  const handleSelectPreset = (preset: TimerPresetId) => {
    setIsRunning(false);
    setTimerPreset(preset);
    setSecondsLeft(TIMER_PRESETS[preset].minutes * 60);
    setSecondsSinceCheckIn(0);
    setIsCheckInActive(false);
  };

  const handleToggleTimer = () => {
    if (secondsLeft <= 0) setSecondsLeft(totalSeconds);
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
    setSecondsSinceCheckIn(0);
    setIsCheckInActive(false);
  };

  // Audio Handlers
  const handleChangeAmbientSound = (type: AmbientSoundType) => {
    setAmbientSound(type);
    audioEngine.startAmbient(type, ambientVolume);
  };

  const handleChangeAmbientVolume = (vol: number) => {
    setAmbientVolume(vol);
    audioEngine.setVolume(vol);
  };

  const handleQuickToggleSound = () => {
    handleChangeAmbientSound(ambientSound === 'off' ? 'rain' : 'off');
  };

  // List Handlers
  const handleAddList = (name: string, color: string) => {
    const newList: StudyList = { id: makeId('list'), name, color };
    setStore((prev) => ({ ...prev, lists: [...prev.lists, newList] }));
    setSelectedListId(newList.id);
    setActiveView('tasks');
  };

  const handleDeleteList = (listId: string) => {
    setStore((prev) => {
      if (prev.lists.length <= 1) return prev;
      const remainingLists = prev.lists.filter((l) => l.id !== listId);
      const fallbackListId = remainingLists[0].id;
      return {
        ...prev,
        lists: remainingLists,
        tasks: prev.tasks.map((t) => (t.listId === listId ? { ...t, listId: fallbackListId } : t)),
      };
    });
    if (selectedListId === listId) setSelectedListId('all');
  };

  // Task Handlers (with clear deletion + bulk clear + anti-abuse reward)
  const handleAddTask = (title: string, estimatedMinutes: number, listId: string) => {
    const task: StudyTask = {
      id: makeId('task'),
      listId,
      title,
      estimatedMinutes,
      completed: false,
      createdAt: new Date().toISOString(),
      notes: '',
      subtasks: [],
    };
    setStore((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    if (!focusedTaskId) setFocusedTaskId(task.id);
  };

  const handleToggleTask = (taskId: string) => {
    const target = store.tasks.find((t) => t.id === taskId);
    if (!target) return;
    const willComplete = !target.completed;
    const today = getTodayKey();
    const now = Date.now();

    if (willComplete) {
      audioEngine.playTaskComplete(soundEffectsEnabled);
      setLastCompletedTaskId(taskId);
    }

    const alreadyRewarded = !!target.rewarded;
    const isVerified =
      (target.verifiedSeconds || 0) >= ANTI_ABUSE_RULES.MIN_VERIFIED_SECONDS_FOR_FULL_TASK_REWARD;
    const recentUnverified = store.gacha.quickCheckTimestamps.filter(
      (ts) => now - ts < ANTI_ABUSE_RULES.QUICK_CHECK_WINDOW_MS
    );
    const isSpamBurst =
      !isVerified && recentUnverified.length >= ANTI_ABUSE_RULES.MAX_FULL_UNVERIFIED_CHECKS_IN_WINDOW;

    const grantReward = willComplete && !alreadyRewarded;
    const earnedSparks = grantReward
      ? isVerified
        ? ANTI_ABUSE_RULES.SPARKS_VERIFIED_TASK
        : isSpamBurst
          ? 0
          : ANTI_ABUSE_RULES.SPARKS_UNVERIFIED_TASK
      : 0;
    const pointsDelta = grantReward ? (isVerified ? 25 : isSpamBurst ? 2 : 6) : 0;

    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: willComplete,
              rewarded: t.rewarded || willComplete,
              completedAt: willComplete ? new Date().toISOString() : undefined,
            }
          : t
      ),
      focusPoints: Math.max(0, prev.focusPoints + pointsDelta),
      streakDays:
        willComplete && prev.lastActiveDate !== today
          ? prev.streakDays + 1
          : Math.max(1, prev.streakDays),
      lastActiveDate: willComplete ? today : prev.lastActiveDate,
      gacha: {
        ...prev.gacha,
        sparks: prev.gacha.sparks + earnedSparks,
        quickCheckTimestamps:
          grantReward && !isVerified
            ? [...recentUnverified, now].slice(-12)
            : recentUnverified,
      },
    }));

    if (willComplete) {
      if (focusedTaskId === taskId) {
        const nextTodo = store.tasks.find((t) => t.id !== taskId && !t.completed);
        setFocusedTaskId(nextTodo ? nextTodo.id : null);
      }
      if (alreadyRewarded) {
        showToast('Задача отмечена повторно (Искры за неё уже получены).');
      } else if (isVerified) {
        showToast(`Честная задача засчитана! +${earnedSparks} Искр`);
      } else if (isSpamBurst) {
        showToast('Частые отметки без таймера: +0 Искр. Запустите таймер, чтобы копить крутки.');
      } else {
        showToast(`Отмечено без таймера: +${earnedSparks} Искр. От 3 мин фокуса — +100 Искр.`);
      }
    }
  };

  const handleCompleteFocusedTask = () => {
    if (!focusedTask || focusedTask.completed) return;
    handleToggleTask(focusedTask.id);
  };

  const handleDeleteTask = (taskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    if (focusedTaskId === taskId) {
      const nextTodo = store.tasks.find((t) => t.id !== taskId && !t.completed);
      setFocusedTaskId(nextTodo ? nextTodo.id : null);
    }
    showToast('Задача удалена');
  };

  const handleClearCompleted = () => {
    const removedCount = scopedTasks.filter((t) => t.completed).length;
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => {
        const inScope = selectedListId === 'all' || t.listId === selectedListId;
        return !(inScope && t.completed);
      }),
    }));
    if (removedCount > 0) {
      showToast(`Удалено выполненных задач: ${removedCount}`);
    }
  };

  const handleClearAllInScope = () => {
    const removedCount = scopedTasks.length;
    setStore((prev) => {
      const remaining = prev.tasks.filter((t) =>
        selectedListId === 'all' ? false : t.listId !== selectedListId
      );
      return { ...prev, tasks: remaining };
    });
    if (
      focusedTaskId &&
      scopedTasks.some((t) => t.id === focusedTaskId)
    ) {
      const nextOutside = store.tasks.find(
        (t) => selectedListId !== 'all' && t.listId !== selectedListId && !t.completed
      );
      setFocusedTaskId(nextOutside ? nextOutside.id : null);
    }
    if (removedCount > 0) {
      showToast(`Список очищен (удалено задач: ${removedCount})`);
    }
  };

  const handleFocusTask = (taskId: string, startWarmup = false) => {
    setFocusedTaskId(taskId);
    if (startWarmup) {
      setTimerPreset('warmup');
      setSecondsLeft(TIMER_PRESETS.warmup.minutes * 60);
      setIsRunning(true);
      setSecondsSinceCheckIn(0);
      showToast('Запущен разгон на 5 минут — достаточно просто начать');
    }
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const task = store.tasks.find((t) => t.id === taskId);
    const sub = task?.subtasks.find((s) => s.id === subtaskId);
    const willComplete = sub ? !sub.completed : false;
    if (willComplete) audioEngine.playSubtaskTick(soundEffectsEnabled);

    setStore((prev) => ({
      ...prev,
      focusPoints: Math.max(0, prev.focusPoints + (willComplete ? 5 : -5)),
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s
              ),
            }
          : t
      ),
    }));
  };

  const handleAddSubtask = (taskId: string, title: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: [...t.subtasks, { id: makeId('sub'), title, completed: false }] }
          : t
      ),
    }));
  };

  const handleDeleteSubtask = (taskId: string, subtaskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId) }
          : t
      ),
    }));
  };

  const handleUpdateNotes = (taskId: string, notes: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, notes } : t)),
    }));
  };

  const handlePickRandomEasy = () => {
    const candidates = (scopedTasks.length > 0 ? scopedTasks : store.tasks).filter(
      (t) => !t.completed
    );
    if (candidates.length === 0) {
      showToast('Все задачи уже выполнены!');
      return;
    }

    rouletteTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    rouletteTimeoutsRef.current = [];

    const sorted = [...candidates].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
    const pool = sorted.filter((t) => t.id !== focusedTaskId);
    const shortPool = (pool.length > 0 ? pool : sorted).slice(0, Math.min(3, sorted.length));
    const chosen = shortPool[Math.floor(Math.random() * shortPool.length)];

    const steps = Math.min(4, candidates.length);
    for (let i = 0; i < steps; i++) {
      const id = window.setTimeout(() => {
        setHighlightingTaskId(candidates[i % candidates.length].id);
        audioEngine.playSubtaskTick(soundEffectsEnabled);
      }, i * 85);
      rouletteTimeoutsRef.current.push(id);
    }

    const finalId = window.setTimeout(() => {
      setHighlightingTaskId(null);
      setFocusedTaskId(chosen.id);
      setTimerPreset('warmup');
      setSecondsLeft(TIMER_PRESETS.warmup.minutes * 60);
      setIsRunning(false);
      setIsCheckInActive(false);
      showToast(`Выбрана лёгкая задача (${chosen.estimatedMinutes} мин) · Таймер готов на 5 мин`);
    }, steps * 85 + 70);
    rouletteTimeoutsRef.current.push(finalId);
  };

  const handleConfirmCheckIn = () => {
    setIsCheckInActive(false);
    setSecondsSinceCheckIn(0);
    audioEngine.playSubtaskTick(soundEffectsEnabled);
    setStore((prev) => ({
      ...prev,
      focusPoints: prev.focusPoints + 15,
      gacha: {
        ...prev.gacha,
        sparks: prev.gacha.sparks + ANTI_ABUSE_RULES.SPARKS_CHECK_IN,
      },
    }));
    showToast(`Якорь подтверждён! +${ANTI_ABUSE_RULES.SPARKS_CHECK_IN} Искр`);
  };

  const handleDismissCheckInToEasier = () => {
    setIsCheckInActive(false);
    setSecondsSinceCheckIn(0);
    handlePickRandomEasy();
  };

  const handleTriggerCheckInNow = () => {
    setIsCheckInActive(true);
    audioEngine.playCheckInPing(soundEffectsEnabled);
  };

  // Gacha Handlers
  const handleWish = (count: 1 | 10) => {
    const cost = count === 10 ? TEN_WISH_COST : WISH_COST;
    if (store.gacha.sparks < cost) {
      showToast(`Не хватает Искр (нужно ${cost}). Запустите таймер, чтобы подкопить.`);
      return;
    }

    const outcome = rollWishes(store.gacha, count, activeBanner);
    if (outcome.results.length === 0) return;

    setStore((prev) => ({
      ...prev,
      gacha: outcome.nextState,
    }));

    setWishReveal({
      results: outcome.results,
      highestRarity: outcome.highestRarity,
    });
  };

  const handleChangeCycleDays = (days: RotationCycleDays) => {
    setStore((prev) => ({
      ...prev,
      gacha: { ...prev.gacha, rotationCycleDays: days },
    }));
    showToast(`Длительность ротации баннеров: ${days} дн.`);
  };

  const handleAdvancePhasePreview = () => {
    const nextOffset = (store.gacha.rotationPhaseOffset || 0) + 1;
    const nextRotation = getActiveRotationInfo(
      Date.now(),
      store.gacha.rotationCycleDays || 7,
      nextOffset
    );
    const nextPrimaryName = getGachaItemById(nextRotation.primary.featuredFiveStarId)?.name || '—';
    const nextRerunName = getGachaItemById(nextRotation.rerun.featuredFiveStarId)?.name || '—';

    setStore((prev) => ({
      ...prev,
      gacha: { ...prev.gacha, rotationPhaseOffset: nextOffset },
    }));
    showToast(`Фаза ${nextRotation.phaseIndex + 1}: ${nextPrimaryName} + реран ${nextRerunName}`);
  };

  const handleSelectCompanion = (itemId: string) => {
    const item = getGachaItemById(itemId);
    if (!item) return;
    setStore((prev) => ({
      ...prev,
      gacha: { ...prev.gacha, activeCompanionId: itemId },
    }));
    showToast(`Активный спутник: ${item.name}`);
  };

  const handleHeaderAddClick = () => {
    if (activeView !== 'tasks') {
      setActiveView('tasks');
      window.setTimeout(() => quickInputRef.current?.focus(), 60);
    } else {
      quickInputRef.current?.focus();
    }
  };

  // Summary metrics
  const todayKey = getTodayKey();
  const todayMinutes = useMemo(
    () =>
      store.sessions
        .filter((s) => s.dateKey === todayKey)
        .reduce((sum, s) => sum + s.minutes, 0),
    [store.sessions, todayKey]
  );

  const completedInScope = scopedTasks.filter((t) => t.completed).length;
  const scopePct =
    scopedTasks.length > 0 ? Math.round((completedInScope / scopedTasks.length) * 100) : 0;

  const currentListName =
    selectedListId === 'all'
      ? 'Все задачи'
      : store.lists.find((l) => l.id === selectedListId)?.name || 'Все задачи';

  const breadcrumbLeaf =
    activeView === 'tasks'
      ? currentListName
      : activeView === 'focus'
        ? 'Глубокий фокус'
        : activeView === 'gacha'
          ? 'Молитвы'
          : 'Прогресс';

  const availableWishes = Math.floor(store.gacha.sparks / WISH_COST);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        lists={store.lists}
        tasks={store.tasks}
        selectedListId={selectedListId}
        onSelectList={setSelectedListId}
        onAddList={handleAddList}
        onDeleteList={handleDeleteList}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        ambientSound={ambientSound}
        onQuickToggleSound={handleQuickToggleSound}
        availableWishes={availableWishes}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean SaaS Top Bar */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Открыть меню"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-50 dark:hover:bg-slate-800 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                Учёба
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-slate-900 dark:text-slate-50 truncate">
                {breadcrumbLeaf}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleHeaderAddClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Новая задача</span>
          </button>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeView === 'tasks' && (
            <div className="space-y-6">
              {/* 4-Column Flat KPI Summary Strip */}
              <section
                aria-label="Сводка прогресса"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800"
              >
                <div className="p-4 sm:p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Сделано в списке</span>
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {scopePct}%
                    </span>
                  </div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                    {completedInScope} / {scopedTasks.length}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                      style={{ width: `${scopePct}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">В фокусе сегодня</div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                    {todayMinutes} мин
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isRunning ? 'Идёт активный спринт' : '+12 Искр за минуту'}
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Искры на молитвы</div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                    {store.gacha.sparks}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Доступно круток: {availableWishes}
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Гарант 5★</div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                    {store.gacha.pity5} / 90
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {store.gacha.guaranteed5050
                      ? `100% гарант (${activeFeaturedName})`
                      : 'Активен 50/50'}
                  </div>
                </div>
              </section>

              {/* Balanced 2-Column Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 min-w-0">
                  <TaskListPanel
                    tasks={scopedTasks}
                    lists={store.lists}
                    selectedListId={selectedListId}
                    focusedTaskId={focusedTaskId}
                    filter={filter}
                    onChangeFilter={setFilter}
                    sort={sort}
                    onChangeSort={setSort}
                    searchQuery={searchQuery}
                    onChangeSearch={setSearchQuery}
                    onAddTask={handleAddTask}
                    onToggleTask={handleToggleTask}
                    onDeleteTask={handleDeleteTask}
                    onClearCompleted={handleClearCompleted}
                    onClearAll={handleClearAllInScope}
                    onFocusTask={handleFocusTask}
                    onToggleSubtask={handleToggleSubtask}
                    onAddSubtask={handleAddSubtask}
                    onDeleteSubtask={handleDeleteSubtask}
                    onUpdateNotes={handleUpdateNotes}
                    onPickRandomEasy={handlePickRandomEasy}
                    highlightingTaskId={highlightingTaskId}
                    quickInputRef={quickInputRef}
                  />
                </div>

                <div className="lg:col-span-5 lg:sticky lg:top-22 min-w-0">
                  <FocusCompanion
                    tasks={scopedTasks}
                    lists={store.lists}
                    focusedTask={focusedTask}
                    onSelectTask={(id) => handleFocusTask(id, false)}
                    onCompleteFocusedTask={handleCompleteFocusedTask}
                    onToggleSubtask={handleToggleSubtask}
                    onPickRandomEasy={handlePickRandomEasy}
                    timerPreset={timerPreset}
                    onSelectPreset={handleSelectPreset}
                    secondsLeft={secondsLeft}
                    totalSeconds={totalSeconds}
                    isRunning={isRunning}
                    onToggleTimer={handleToggleTimer}
                    onResetTimer={handleResetTimer}
                    checkInInterval={checkInInterval}
                    onChangeCheckInInterval={(val) => {
                      setCheckInInterval(val);
                      setSecondsSinceCheckIn(0);
                      if (val === 0) setIsCheckInActive(false);
                    }}
                    isCheckInActive={isCheckInActive}
                    onConfirmCheckIn={handleConfirmCheckIn}
                    onDismissCheckInToEasier={handleDismissCheckInToEasier}
                    onTriggerCheckInNow={handleTriggerCheckInNow}
                    ambientSound={ambientSound}
                    onChangeAmbientSound={handleChangeAmbientSound}
                    ambientVolume={ambientVolume}
                    onChangeAmbientVolume={handleChangeAmbientVolume}
                    soundEffectsEnabled={soundEffectsEnabled}
                    onToggleSoundEffects={() => setSoundEffectsEnabled((p) => !p)}
                    onOpenDeepFocus={() => setActiveView('focus')}
                    lastCompletedTaskId={lastCompletedTaskId}
                    gacha={store.gacha}
                    activeFeaturedName={activeFeaturedName}
                    countdownText={countdownText}
                    onWishSingle={() => handleWish(1)}
                    onOpenBanner={() => setActiveView('gacha')}
                  />
                </div>
              </div>
            </div>
          )}

          {activeView === 'focus' && (
            <DeepFocusView
              tasks={store.tasks}
              lists={store.lists}
              focusedTask={focusedTask}
              onSelectTask={(id) => handleFocusTask(id, false)}
              onCompleteFocusedTask={handleCompleteFocusedTask}
              onToggleSubtask={handleToggleSubtask}
              onPickRandomEasy={handlePickRandomEasy}
              timerPreset={timerPreset}
              onSelectPreset={handleSelectPreset}
              secondsLeft={secondsLeft}
              totalSeconds={totalSeconds}
              isRunning={isRunning}
              onToggleTimer={handleToggleTimer}
              onResetTimer={handleResetTimer}
              isCheckInActive={isCheckInActive}
              onConfirmCheckIn={handleConfirmCheckIn}
              onDismissCheckInToEasier={handleDismissCheckInToEasier}
              ambientSound={ambientSound}
              onChangeAmbientSound={handleChangeAmbientSound}
              onExitDeepFocus={() => setActiveView('tasks')}
              lastCompletedTaskId={lastCompletedTaskId}
            />
          )}

          {activeView === 'gacha' && (
            <GachaView
              gacha={store.gacha}
              rotation={rotation}
              selectedBannerSlot={selectedBannerSlot}
              onSelectBannerSlot={setSelectedBannerSlot}
              onChangeCycleDays={handleChangeCycleDays}
              onAdvancePhasePreview={handleAdvancePhasePreview}
              onWish={handleWish}
              onSelectCompanion={handleSelectCompanion}
              onStartFocusToEarn={() => {
                setActiveView('focus');
                if (!isRunning) setIsRunning(true);
              }}
            />
          )}

          {activeView === 'progress' && (
            <ProgressView
              tasks={store.tasks}
              lists={store.lists}
              sessions={store.sessions}
              focusPoints={store.focusPoints}
              streakDays={store.streakDays}
              onJumpToList={(listId) => {
                setSelectedListId(listId);
                setActiveView('tasks');
              }}
            />
          )}
        </main>
      </div>

      {wishReveal && (
        <WishRevealModal
          results={wishReveal.results}
          highestRarity={wishReveal.highestRarity}
          soundEffectsEnabled={soundEffectsEnabled}
          onClose={() => setWishReveal(null)}
          onSelectCompanion={handleSelectCompanion}
        />
      )}

      <OfflineIndicator />

      {/* Subtle Non-Blocking Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-teal-400 dark:text-teal-700 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
