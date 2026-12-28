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
  SprintRewardSummary,
  StudyList,
  StudyStore,
  StudyTask,
  TaskFilter,
  TaskSort,
  TimerPresetId,
} from './types/study';
import {
  computeNextStreak,
  createInitialStore,
  getTodayKey,
  TIMER_PRESETS,
} from './data/initialData';
import {
  ANTI_ABUSE_RULES,
  createInitialGachaState,
  formatBonusPct,
  formatCountdown,
  getActiveCompanion,
  getActiveRotationInfo,
  getCompanionBonusPct,
  getConstellationLevel,
  getFriendshipInfo,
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
import { SprintRewardModal } from './components/SprintRewardModal';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'impuls_study_store_v1';
const THEME_KEY = 'impuls_theme_v1';
const SFX_KEY = 'impuls_sfx_v1';
const CHECK_IN_REWARD_WINDOW_MS = 60_000;
const CHECK_IN_FOCUS_POINTS = 15;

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
      lastActiveDate:
        typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : base.lastActiveDate,
      gacha: parsed.gacha
        ? {
            ...createInitialGachaState(),
            ...parsed.gacha,
            activeCompanionId:
              typeof parsed.gacha.activeCompanionId === 'string' &&
              parsed.gacha.activeCompanionId.length > 0
                ? parsed.gacha.activeCompanionId
                : 'char-noah',
            friendshipSeconds:
              parsed.gacha.friendshipSeconds && typeof parsed.gacha.friendshipSeconds === 'object'
                ? parsed.gacha.friendshipSeconds
                : {},
          }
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
  const [checkInState, setCheckInState] = useState<{
    source: 'auto' | 'manual';
    triggeredAt: number;
  } | null>(null);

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

  // Post-sprint reward modal state
  const [sprintReward, setSprintReward] = useState<SprintRewardSummary | null>(null);

  // Banner rotation & dual slot state
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedBannerSlot, setSelectedBannerSlot] = useState<'primary' | 'rerun'>('primary');

  const quickInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const rouletteTimeoutsRef = useRef<number[]>([]);
  const focusSecondsAccRef = useRef<number>(0);
  const bonusFractionCarryRef = useRef<number>(0);
  const secondsSinceCheckInRef = useRef<number>(0);
  const timerEndAtRef = useRef<number | null>(null);
  const lastTickAtRef = useRef<number | null>(null);
  const pausedRemainingMsRef = useRef<number | null>(null);
  const pauseElapsedCarryMsRef = useRef<number>(0);
  const sprintFinishedRef = useRef<boolean>(false);
  const secondsLeftRef = useRef<number>(TIMER_PRESETS.warmup.minutes * 60);
  const storeRef = useRef<StudyStore>(store);
  storeRef.current = store;

  const sprintAccumRef = useRef<{
    minuteSparks: number;
    companionBonus: number;
    companionBonusReason: string;
    checkInSparks: number;
    friendshipSecondsAdded: number;
    startFriendshipLevel: number;
    companionId: string;
  }>({
    minuteSparks: 0,
    companionBonus: 0,
    companionBonusReason: '',
    checkInSparks: 0,
    friendshipSecondsAdded: 0,
    startFriendshipLevel: 1,
    companionId: store.gacha.activeCompanionId,
  });

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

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
  const isFocusSprintActive = isRunning && timerPreset !== 'break';
  const isCheckInActive = checkInState !== null;
  const checkInHasReward = Boolean(
    checkInState &&
      checkInState.source === 'auto' &&
      nowMs - checkInState.triggeredAt <= CHECK_IN_REWARD_WINDOW_MS
  );

  // Redirect away from gacha view if a focus sprint starts
  useEffect(() => {
    if (isFocusSprintActive && activeView === 'gacha') {
      setActiveView('focus');
    }
  }, [isFocusSprintActive, activeView]);

  const nearestTask = useMemo(() => {
    if (focusedTask && !focusedTask.completed) return focusedTask;
    const incomplete = store.tasks.filter((t) => !t.completed);
    if (incomplete.length === 0) return null;
    return [...incomplete].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes)[0];
  }, [focusedTask, store.tasks]);

  const resetSprintAccum = React.useCallback((gachaSnapshot = storeRef.current.gacha) => {
    const comp = getActiveCompanion(gachaSnapshot);
    const startSec = gachaSnapshot.friendshipSeconds?.[comp.id] || 0;
    sprintAccumRef.current = {
      minuteSparks: 0,
      companionBonus: 0,
      companionBonusReason: '',
      checkInSparks: 0,
      friendshipSecondsAdded: 0,
      startFriendshipLevel: getFriendshipInfo(startSec).level,
      companionId: comp.id,
    };
  }, []);

  const clearTimerRefs = React.useCallback(() => {
    timerEndAtRef.current = null;
    lastTickAtRef.current = null;
    pausedRemainingMsRef.current = null;
    pauseElapsedCarryMsRef.current = 0;
    sprintFinishedRef.current = false;
    secondsSinceCheckInRef.current = 0;
  }, []);

  const startTimerWithRemaining = React.useCallback(
    (remainingMs: number, carryMs = 0, isFreshSprint = false) => {
      if (isFreshSprint) {
        resetSprintAccum();
      }
      const now = Date.now();
      const safeRemaining = Math.max(0, remainingMs);
      pausedRemainingMsRef.current = null;
      pauseElapsedCarryMsRef.current = 0;
      sprintFinishedRef.current = false;
      timerEndAtRef.current = now + safeRemaining;
      lastTickAtRef.current = now - carryMs;
      setSecondsLeft(Math.ceil(safeRemaining / 1000));
      setIsRunning(true);
    },
    [resetSprintAccum]
  );

  // Complete a focus sprint when timer hits zero
  const handleSprintFinished = React.useCallback(
    (finalDelta?: { sparksAdded: number; friendshipSecAdded: number; companionId: string }) => {
      clearTimerRefs();
      setIsRunning(false);
      audioEngine.playSprintFinish(soundEffectsEnabled);

      const preset = TIMER_PRESETS[timerPreset];
      if (timerPreset === 'break') {
        showToast('Перерыв закончился. Можно вернуться к следующему короткому шагу.');
        setTimerPreset('warmup');
        setSecondsLeft(TIMER_PRESETS.warmup.minutes * 60);
        return;
      }

      const currentStore = storeRef.current;
      const minutes = preset.minutes;
      const basePoints = minutes <= 5 ? 20 : minutes <= 15 ? 45 : 70;
      const baseCompletionSparks = minutes <= 5 ? 40 : minutes <= 15 ? 110 : 200;
      const today = getTodayKey();
      const nextStreak = computeNextStreak(
        currentStore.streakDays,
        currentStore.lastActiveDate,
        today
      );
      const taskTitle = focusedTask?.title || 'Свободная фокус-сессия';

      // Evaluate active companion completion bonus
      const companion = getActiveCompanion(currentStore.gacha);
      const constellation = getConstellationLevel(currentStore.gacha, companion.id);
      const bonusPct = getCompanionBonusPct(companion, constellation);
      let completionCompanionBonus = 0;
      let completionBonusReason = '';

      if (companion.bonus && bonusPct > 0) {
        const bt = companion.bonus.type;
        const matches =
          bt === 'any_sprint' ||
          (bt === 'warmup_sprint' && minutes === 5) ||
          (bt === 'long_sprint' && (minutes === 15 || minutes === 25)) ||
          (bt === 'deep_sprint' && minutes === 25) ||
          (bt === 'streak_active' && nextStreak >= 2);
        if (matches) {
          completionCompanionBonus = Math.round((baseCompletionSparks * bonusPct) / 100);
          completionBonusReason = companion.bonus.label;
        }
      }

      const pendingSparksFromTick = finalDelta?.sparksAdded || 0;
      const pendingFriendshipFromTick =
        finalDelta && finalDelta.companionId === companion.id
          ? finalDelta.friendshipSecAdded
          : 0;
      const totalAddedNow = baseCompletionSparks + completionCompanionBonus;
      const sparksAfter = currentStore.gacha.sparks + pendingSparksFromTick + totalAddedNow;
      const accum = sprintAccumRef.current;
      const totalCompanionBonus = accum.companionBonus + completionCompanionBonus;
      const reasonLabel = completionBonusReason || accum.companionBonusReason;
      const totalFriendshipSecAfter =
        (currentStore.gacha.friendshipSeconds?.[companion.id] || 0) + pendingFriendshipFromTick;
      const friendshipLevelAfter = getFriendshipInfo(totalFriendshipSecAfter).level;

      const rewardSummary: SprintRewardSummary = {
        taskTitle,
        minutes,
        minuteSparks: accum.minuteSparks,
        completionBonus: baseCompletionSparks,
        companionBonus: totalCompanionBonus,
        companionBonusReason: reasonLabel || undefined,
        checkInSparks: accum.checkInSparks,
        totalSparks:
          accum.minuteSparks + baseCompletionSparks + totalCompanionBonus + accum.checkInSparks,
        pointsEarned: basePoints,
        sparksAfter,
        companionId: companion.id,
        companionName: companion.name,
        friendshipSecondsAdded: accum.friendshipSecondsAdded,
        friendshipLevelBefore: accum.startFriendshipLevel,
        friendshipLevelAfter,
      };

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
        streakDays: nextStreak,
        lastActiveDate: today,
        gacha: {
          ...prev.gacha,
          sparks: prev.gacha.sparks + totalAddedNow,
        },
      }));

      setSprintReward(rewardSummary);
      resetSprintAccum(currentStore.gacha);
      setSecondsLeft(preset.minutes * 60);
    },
    [clearTimerRefs, resetSprintAccum, timerPreset, focusedTask, soundEffectsEnabled]
  );

  // Sync remaining time and real elapsed focus seconds/sparks/friendship from Date.now()
  const syncTimerProgress = React.useCallback(
    (now: number = Date.now()) => {
      const endAt = timerEndAtRef.current;
      const lastTick = lastTickAtRef.current;
      if (endAt === null || lastTick === null || sprintFinishedRef.current) return;

      const remainingMs = Math.max(0, endAt - now);
      const nextSecondsLeft = Math.ceil(remainingMs / 1000);
      setSecondsLeft((prev) => (prev === nextSecondsLeft ? prev : nextSecondsLeft));

      const effectiveNow = Math.min(now, endAt);
      const elapsedWholeSec = Math.max(0, Math.floor((effectiveNow - lastTick) / 1000));
      let finalTickDelta:
        | { sparksAdded: number; friendshipSecAdded: number; companionId: string }
        | undefined;

      if (elapsedWholeSec > 0) {
        lastTickAtRef.current = lastTick + elapsedWholeSec * 1000;

        if (timerPreset !== 'break') {
          const currentStore = storeRef.current;
          const companion = getActiveCompanion(currentStore.gacha);
          const constellation = getConstellationLevel(currentStore.gacha, companion.id);
          const bonusPct = getCompanionBonusPct(companion, constellation);

          focusSecondsAccRef.current += elapsedWholeSec;
          const earnedMinutes = Math.floor(focusSecondsAccRef.current / 60);
          if (earnedMinutes > 0) {
            focusSecondsAccRef.current -= earnedMinutes * 60;
          }

          const baseMinSparks = earnedMinutes * ANTI_ABUSE_RULES.SPARKS_PER_FOCUS_MINUTE;
          let bonusMinSparks = 0;
          if (earnedMinutes > 0 && companion.bonus && bonusPct > 0) {
            const bt = companion.bonus.type;
            if (
              bt === 'focus_minutes' ||
              (bt === 'streak_active' && currentStore.streakDays >= 2)
            ) {
              const rawBonus = (baseMinSparks * bonusPct) / 100 + bonusFractionCarryRef.current;
              bonusMinSparks = Math.floor(rawBonus + 1e-9);
              bonusFractionCarryRef.current = Math.max(0, rawBonus - bonusMinSparks);
              if (bonusMinSparks > 0) {
                sprintAccumRef.current.companionBonus += bonusMinSparks;
                sprintAccumRef.current.companionBonusReason = companion.bonus.label;
              }
            }
          }

          if (baseMinSparks > 0) {
            sprintAccumRef.current.minuteSparks += baseMinSparks;
          }
          sprintAccumRef.current.friendshipSecondsAdded += elapsedWholeSec;

          const totalSparksDelta = baseMinSparks + bonusMinSparks;
          finalTickDelta = {
            sparksAdded: totalSparksDelta,
            friendshipSecAdded: elapsedWholeSec,
            companionId: companion.id,
          };
          setStore((prev) => {
            const prevFriendship = prev.gacha.friendshipSeconds || {};
            const compSec = (prevFriendship[companion.id] || 0) + elapsedWholeSec;
            return {
              ...prev,
              tasks: focusedTaskId
                ? prev.tasks.map((t) =>
                    t.id === focusedTaskId
                      ? { ...t, verifiedSeconds: (t.verifiedSeconds || 0) + elapsedWholeSec }
                      : t
                  )
                : prev.tasks,
              gacha: {
                ...prev.gacha,
                sparks: prev.gacha.sparks + totalSparksDelta,
                friendshipSeconds: {
                  ...prevFriendship,
                  [companion.id]: compSec,
                },
              },
            };
          });
        }

        if (remainingMs > 0 && checkInInterval > 0 && timerPreset !== 'break') {
          secondsSinceCheckInRef.current += elapsedWholeSec;
          if (secondsSinceCheckInRef.current >= checkInInterval * 60) {
            secondsSinceCheckInRef.current = 0;
            setCheckInState((prev) =>
              prev?.source === 'auto' ? prev : { source: 'auto', triggeredAt: now }
            );
            audioEngine.playCheckInPing(soundEffectsEnabled);
          }
        }
      }

      if (remainingMs <= 0 && !sprintFinishedRef.current) {
        sprintFinishedRef.current = true;
        timerEndAtRef.current = null;
        lastTickAtRef.current = null;
        pausedRemainingMsRef.current = null;
        pauseElapsedCarryMsRef.current = 0;
        secondsSinceCheckInRef.current = 0;
        setSecondsLeft(0);
        handleSprintFinished(finalTickDelta);
      }
    },
    [checkInInterval, timerPreset, soundEffectsEnabled, focusedTaskId, handleSprintFinished]
  );

  // Wall-clock countdown sync + visibility catch-up for background tabs
  useEffect(() => {
    if (!isRunning) return;

    if (timerEndAtRef.current === null || lastTickAtRef.current === null) {
      const now = Date.now();
      const startSec = secondsLeftRef.current > 0 ? secondsLeftRef.current : totalSeconds;
      timerEndAtRef.current = now + startSec * 1000;
      lastTickAtRef.current = now;
      sprintFinishedRef.current = false;
    }

    const id = window.setInterval(() => {
      syncTimerProgress(Date.now());
    }, 250);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncTimerProgress(Date.now());
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isRunning, syncTimerProgress, totalSeconds]);

  // Timer Handlers
  const handleSelectPreset = (preset: TimerPresetId) => {
    clearTimerRefs();
    resetSprintAccum();
    setIsRunning(false);
    setTimerPreset(preset);
    setSecondsLeft(TIMER_PRESETS[preset].minutes * 60);
    setCheckInState(null);
  };

  const handleToggleTimer = () => {
    if (isRunning) {
      const now = Date.now();
      syncTimerProgress(now);
      const endAt = timerEndAtRef.current;
      const lastTick = lastTickAtRef.current;
      if (endAt !== null) {
        pausedRemainingMsRef.current = Math.max(0, endAt - now);
        pauseElapsedCarryMsRef.current =
          lastTick !== null ? Math.max(0, Math.min(now, endAt) - lastTick) : 0;
      }
      timerEndAtRef.current = null;
      lastTickAtRef.current = null;
      setIsRunning(false);
      return;
    }

    const isFreshStart = pausedRemainingMsRef.current === null && secondsLeft === totalSeconds;
    const remainingMs =
      pausedRemainingMsRef.current !== null && pausedRemainingMsRef.current > 0
        ? pausedRemainingMsRef.current
        : (secondsLeft <= 0 ? totalSeconds : secondsLeft) * 1000;
    const carryMs = pauseElapsedCarryMsRef.current;
    startTimerWithRemaining(remainingMs, carryMs, isFreshStart || secondsLeft <= 0);
  };

  const handleResetTimer = () => {
    clearTimerRefs();
    resetSprintAccum();
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
    setCheckInState(null);
  };

  const handleStartNearestSprint = () => {
    if (nearestTask) {
      setFocusedTaskId(nearestTask.id);
    }
    const preset: TimerPresetId = nearestTask
      ? nearestTask.estimatedMinutes >= 25
        ? 'deep'
        : nearestTask.estimatedMinutes >= 15
          ? 'sprint'
          : 'warmup'
      : 'warmup';
    clearTimerRefs();
    setTimerPreset(preset);
    setCheckInState(null);
    startTimerWithRemaining(TIMER_PRESETS[preset].minutes * 60 * 1000, 0, true);
    setActiveView('focus');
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
    const baseEarnedSparks = grantReward
      ? isVerified
        ? ANTI_ABUSE_RULES.SPARKS_VERIFIED_TASK
        : isSpamBurst
          ? 0
          : ANTI_ABUSE_RULES.SPARKS_UNVERIFIED_TASK
      : 0;
    const nextStreak = willComplete
      ? computeNextStreak(store.streakDays, store.lastActiveDate, today)
      : store.streakDays;

    // Companion passive bonus on task completion
    const companion = getActiveCompanion(store.gacha);
    const constellation = getConstellationLevel(store.gacha, companion.id);
    const bonusPct = getCompanionBonusPct(companion, constellation);
    const isFirstTaskOfDay = !store.tasks.some(
      (t) =>
        t.id !== taskId &&
        t.completed &&
        t.completedAt &&
        getTodayKey(new Date(t.completedAt)) === today
    );
    const hasCompletedSubtask = target.subtasks.some((s) => s.completed);
    let taskCompanionBonus = 0;
    if (baseEarnedSparks > 0 && companion.bonus && bonusPct > 0) {
      const bt = companion.bonus.type;
      const matches =
        (bt === 'first_task_day' && isFirstTaskOfDay) ||
        (bt === 'verified_task' && isVerified) ||
        (bt === 'subtasks_task' && hasCompletedSubtask) ||
        (bt === 'streak_active' && nextStreak >= 2);
      if (matches) {
        taskCompanionBonus = Math.max(1, Math.round((baseEarnedSparks * bonusPct) / 100));
      }
    }
    const earnedSparks = baseEarnedSparks + taskCompanionBonus;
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
      streakDays: nextStreak,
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
      const bonusNote =
        taskCompanionBonus > 0
          ? ` (+${taskCompanionBonus} бонус ${companion.name})`
          : '';
      if (alreadyRewarded) {
        showToast('Задача отмечена повторно (Искры за неё уже получены).');
      } else if (isVerified) {
        showToast(`Честная задача засчитана! +${earnedSparks} Искр${bonusNote}`);
      } else if (isSpamBurst) {
        showToast('Частые отметки без таймера: +0 Искр. Запустите таймер, чтобы копить крутки.');
      } else {
        showToast(
          `Отмечено без таймера: +${earnedSparks} Искр${bonusNote}. От 3 мин фокуса — +100 Искр.`
        );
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
      clearTimerRefs();
      setTimerPreset('warmup');
      startTimerWithRemaining(TIMER_PRESETS.warmup.minutes * 60 * 1000, 0, true);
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
      clearTimerRefs();
      setFocusedTaskId(chosen.id);
      setTimerPreset('warmup');
      setSecondsLeft(TIMER_PRESETS.warmup.minutes * 60);
      setIsRunning(false);
      setCheckInState(null);
      showToast(`Выбрана лёгкая задача (${chosen.estimatedMinutes} мин) · Таймер готов на 5 мин`);
    }, steps * 85 + 70);
    rouletteTimeoutsRef.current.push(finalId);
  };

  const handleConfirmCheckIn = () => {
    const current = checkInState;
    setCheckInState(null);
    secondsSinceCheckInRef.current = 0;
    audioEngine.playSubtaskTick(soundEffectsEnabled);

    const isEligible =
      current !== null &&
      current.source === 'auto' &&
      Date.now() - current.triggeredAt <= CHECK_IN_REWARD_WINDOW_MS;

    if (isEligible) {
      const currentStore = storeRef.current;
      const companion = getActiveCompanion(currentStore.gacha);
      const constellation = getConstellationLevel(currentStore.gacha, companion.id);
      const bonusPct = getCompanionBonusPct(companion, constellation);
      const baseSparks = ANTI_ABUSE_RULES.SPARKS_CHECK_IN;
      let bonusSparks = 0;
      if (
        companion.bonus &&
        bonusPct > 0 &&
        (companion.bonus.type === 'check_in' ||
          (companion.bonus.type === 'streak_active' && currentStore.streakDays >= 2))
      ) {
        bonusSparks = Math.round((baseSparks * bonusPct) / 100);
      }

      sprintAccumRef.current.checkInSparks += baseSparks;
      if (bonusSparks > 0) {
        sprintAccumRef.current.companionBonus += bonusSparks;
        sprintAccumRef.current.companionBonusReason = companion.bonus?.label || '';
      }

      const totalCheckInSparks = baseSparks + bonusSparks;
      setStore((prev) => ({
        ...prev,
        focusPoints: prev.focusPoints + CHECK_IN_FOCUS_POINTS,
        gacha: {
          ...prev.gacha,
          sparks: prev.gacha.sparks + totalCheckInSparks,
        },
      }));
      showToast(
        bonusSparks > 0
          ? `Якорь подтверждён! +${CHECK_IN_FOCUS_POINTS} очков и +${totalCheckInSparks} Искр (+${bonusSparks} ${companion.name})`
          : `Якорь подтверждён! +${CHECK_IN_FOCUS_POINTS} очков и +${totalCheckInSparks} Искр`
      );
    } else if (current?.source === 'manual') {
      showToast('Проверка фокуса пройдена (ручная проверка не даёт наград).');
    } else {
      showToast('Фокус подтверждён (окно награды 60 сек истекло).');
    }
  };

  const handleDismissCheckInToEasier = () => {
    setCheckInState(null);
    secondsSinceCheckInRef.current = 0;
    handlePickRandomEasy();
  };

  const handleTriggerCheckInNow = () => {
    setCheckInState((prev) =>
      prev?.source === 'auto' ? prev : { source: 'manual', triggeredAt: Date.now() }
    );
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
  const activeCompanion = getActiveCompanion(store.gacha);
  const activeCompanionConstellation = getConstellationLevel(store.gacha, activeCompanion.id);
  const activeCompanionBonusPct = getCompanionBonusPct(
    activeCompanion,
    activeCompanionConstellation
  );
  const activeCompanionFriendship = getFriendshipInfo(
    store.gacha.friendshipSeconds?.[activeCompanion.id] || 0
  );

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
        isFocusSprintActive={isFocusSprintActive}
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

                {isFocusSprintActive ? (
                  <>
                    <div className="p-4 sm:p-5 space-y-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Активный спринт
                      </div>
                      <div className="font-mono text-xl font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                        {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
                        {String(secondsLeft % 60).padStart(2, '0')}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Баннеры скрыты до конца спринта
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 space-y-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Спутник и дружба
                      </div>
                      <div className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50 truncate">
                        {activeCompanion.name} · ур. {activeCompanionFriendship.level}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        +{formatBonusPct(activeCompanionBonusPct)} ·{' '}
                        {activeCompanion.bonus?.label || 'Бонус фокуса'}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 sm:p-5 space-y-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Искры на молитвы
                      </div>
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
                  </>
                )}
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
                      secondsSinceCheckInRef.current = 0;
                      if (val === 0) setCheckInState(null);
                    }}
                    isCheckInActive={isCheckInActive}
                    checkInHasReward={checkInHasReward}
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
                    isFocusSprintActive={isFocusSprintActive}
                    nearestTask={nearestTask}
                    onWishSingle={() => handleWish(1)}
                    onOpenBanner={() => setActiveView('gacha')}
                    onStartNearestSprint={handleStartNearestSprint}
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
              checkInHasReward={checkInHasReward}
              onConfirmCheckIn={handleConfirmCheckIn}
              onDismissCheckInToEasier={handleDismissCheckInToEasier}
              ambientSound={ambientSound}
              onChangeAmbientSound={handleChangeAmbientSound}
              onExitDeepFocus={() => setActiveView('tasks')}
              lastCompletedTaskId={lastCompletedTaskId}
            />
          )}

          {activeView === 'gacha' && !isFocusSprintActive && (
            <GachaView
              gacha={store.gacha}
              rotation={rotation}
              selectedBannerSlot={selectedBannerSlot}
              onSelectBannerSlot={setSelectedBannerSlot}
              onChangeCycleDays={handleChangeCycleDays}
              onAdvancePhasePreview={handleAdvancePhasePreview}
              onWish={handleWish}
              onSelectCompanion={handleSelectCompanion}
              nearestTask={nearestTask}
              onStartNearestSprint={handleStartNearestSprint}
              onStartFocusToEarn={() => {
                setActiveView('focus');
                if (!isRunning) {
                  handleToggleTimer();
                }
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

      {sprintReward && (
        <SprintRewardModal
          reward={sprintReward}
          totalFriendshipSeconds={
            store.gacha.friendshipSeconds?.[sprintReward.companionId] || 0
          }
          onGoToWishes={() => {
            setSprintReward(null);
            setActiveView('gacha');
          }}
          onStartBreak={() => {
            setSprintReward(null);
            clearTimerRefs();
            setTimerPreset('break');
            setCheckInState(null);
            startTimerWithRemaining(TIMER_PRESETS.break.minutes * 60 * 1000, 0, true);
          }}
          onStartAnotherSprint={() => {
            setSprintReward(null);
            const nextPreset: TimerPresetId = timerPreset === 'break' ? 'warmup' : timerPreset;
            clearTimerRefs();
            setTimerPreset(nextPreset);
            setCheckInState(null);
            startTimerWithRemaining(TIMER_PRESETS[nextPreset].minutes * 60 * 1000, 0, true);
          }}
          onClose={() => setSprintReward(null)}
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
