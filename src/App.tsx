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
  getEffectiveStreak,
  getTodayKey,
  getTwoDaysAgoKey,
  TIMER_PRESETS,
} from './data/initialData';
import {
  ANTI_ABUSE_RULES,
  createInitialGachaState,
  DUST_EXCHANGE_AMOUNT,
  DUST_EXCHANGE_SPARKS,
  formatCountdown,
  getActiveCompanion,
  getActiveRotationInfo,
  getCharacterLevel,
  getCompanionBonusPct,
  getConstellationLevel,
  getEquippedRelic,
  getFriendshipInfo,
  getGachaItemById,
  getIsoWeekKey,
  getLevelUpDustCost,
  getThreeStarRelicCount,
  hasConstellationSkill,
  isStreakShieldAvailable,
  MAX_CHARACTER_LEVEL,
  MAX_TOTAL_BONUS_PCT,
  RELIC_3STAR_DUST,
  rollWishes,
  TEN_WISH_COST,
  WISH_COST,
} from './data/gachaData';
import { audioEngine } from './utils/audioEngine';
import { Arena } from './components/Arena';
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
const THEME_KEY = 'impuls_theme_v2';
const SFX_KEY = 'impuls_sfx_v1';
const CHECK_IN_REWARD_WINDOW_MS = 60_000;
const CHECK_IN_FOCUS_POINTS = 15;

let pendingRelicMigrationNotice: string | null = null;

function loadInitialStore(): StudyStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw) as Partial<StudyStore>;
    if (!Array.isArray(parsed.lists) || !Array.isArray(parsed.tasks)) {
      return createInitialStore();
    }
    const base = createInitialStore();
    const lastActiveDate =
      typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : base.lastActiveDate;
    const rawStreak = typeof parsed.streakDays === 'number' ? parsed.streakDays : base.streakDays;
    let normalizedGacha = parsed.gacha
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
          starDust:
            typeof parsed.gacha.starDust === 'number' && Number.isFinite(parsed.gacha.starDust)
              ? Math.max(0, Math.floor(parsed.gacha.starDust))
              : 0,
          characterLevels:
            parsed.gacha.characterLevels && typeof parsed.gacha.characterLevels === 'object'
              ? parsed.gacha.characterLevels
              : {},
          dailySkillTriggers:
            parsed.gacha.dailySkillTriggers && typeof parsed.gacha.dailySkillTriggers === 'object'
              ? parsed.gacha.dailySkillTriggers
              : {},
          streakShieldUsedWeek:
            typeof parsed.gacha.streakShieldUsedWeek === 'string'
              ? parsed.gacha.streakShieldUsedWeek
              : undefined,
        }
      : createInitialGachaState();

    // One-time migration: convert already-accumulated 3★ relic copies to 5 Star Dust each
    if (parsed.gacha && !parsed.gacha.relicDustMigrated) {
      const threeStarCopies = getThreeStarRelicCount(normalizedGacha.ownedCounts || {});
      const bonusDust = threeStarCopies * RELIC_3STAR_DUST;
      normalizedGacha = {
        ...normalizedGacha,
        starDust: (normalizedGacha.starDust || 0) + bonusDust,
        relicDustMigrated: true,
      };
      if (bonusDust > 0) {
        pendingRelicMigrationNotice = `Накопленные 3★ реликвии (${threeStarCopies} шт.) обменены на +${bonusDust} Звёздной пыли!`;
      }
    }

    // Sanitize equipped 4★ relic slot
    const equippedCheck = getEquippedRelic(normalizedGacha);
    normalizedGacha = {
      ...normalizedGacha,
      equippedRelicId: equippedCheck ? equippedCheck.item.id : null,
    };

    const today = getTodayKey();
    const shieldAvailable = isStreakShieldAvailable(normalizedGacha, today);
    return {
      lists: parsed.lists,
      tasks: parsed.tasks,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : base.sessions,
      focusPoints: typeof parsed.focusPoints === 'number' ? parsed.focusPoints : base.focusPoints,
      streakDays: getEffectiveStreak(rawStreak, lastActiveDate, today, shieldAvailable),
      lastActiveDate,
      gacha: normalizedGacha,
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
      return true;
    } catch {
      return true;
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
    relicBonus: number;
    relicBonusName: string;
    checkInSparks: number;
    friendshipSecondsAdded: number;
    startFriendshipLevel: number;
    companionId: string;
  }>({
    minuteSparks: 0,
    companionBonus: 0,
    companionBonusReason: '',
    relicBonus: 0,
    relicBonusName: '',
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

  // Show one-time toast when old 3★ relic copies were converted to Star Dust
  useEffect(() => {
    if (pendingRelicMigrationNotice) {
      const msg = pendingRelicMigrationNotice;
      pendingRelicMigrationNotice = null;
      showToast(msg);
    }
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
  const activeCompanionForWindow = getActiveCompanion(store.gacha);
  const activeConstellationForWindow = getConstellationLevel(
    store.gacha,
    activeCompanionForWindow.id
  );
  const windowBonusSkill = hasConstellationSkill(
    activeCompanionForWindow,
    activeConstellationForWindow,
    'checkin_window_bonus'
  );
  const checkInRewardWindowMs =
    CHECK_IN_REWARD_WINDOW_MS + (windowBonusSkill?.value || 0) * 1000;

  const isCheckInActive = checkInState !== null;
  const checkInHasReward = Boolean(
    checkInState &&
      checkInState.source === 'auto' &&
      nowMs - checkInState.triggeredAt <= checkInRewardWindowMs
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
      relicBonus: 0,
      relicBonusName: '',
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
      let basePoints = minutes <= 5 ? 20 : minutes <= 15 ? 45 : 70;
      const baseCompletionSparks = minutes <= 5 ? 40 : minutes <= 15 ? 110 : 200;
      const today = getTodayKey();
      const shieldAvailable = isStreakShieldAvailable(currentStore.gacha, today);
      const usedShieldNow =
        shieldAvailable &&
        currentStore.streakDays > 0 &&
        currentStore.lastActiveDate === getTwoDaysAgoKey(today);
      const nextStreak = computeNextStreak(
        currentStore.streakDays,
        currentStore.lastActiveDate,
        today,
        shieldAvailable
      );
      const taskTitle = focusedTask?.title || 'Свободная фокус-сессия';

      // Evaluate active companion + equipped 4★ relic completion bonus (strictly capped at 20%)
      const companion = getActiveCompanion(currentStore.gacha);
      const constellation = getConstellationLevel(currentStore.gacha, companion.id);
      const charLevel = getCharacterLevel(currentStore.gacha, companion.id);
      const bonusPct = getCompanionBonusPct(companion, constellation, charLevel);
      const equippedRelicInfo = getEquippedRelic(currentStore.gacha);

      const compMatches = Boolean(
        companion.bonus &&
          bonusPct > 0 &&
          (companion.bonus.type === 'any_sprint' ||
            (companion.bonus.type === 'warmup_sprint' && minutes === 5) ||
            (companion.bonus.type === 'long_sprint' && (minutes === 15 || minutes === 25)) ||
            (companion.bonus.type === 'deep_sprint' && minutes === 25) ||
            (companion.bonus.type === 'streak_active' && nextStreak >= 2))
      );
      const relicMatches = Boolean(
        equippedRelicInfo &&
          equippedRelicInfo.item.relicEffect?.type === 'deep_sprint' &&
          minutes === 25
      );
      const compPart = compMatches ? bonusPct : 0;
      const relicPart = relicMatches && equippedRelicInfo ? equippedRelicInfo.bonusPct : 0;
      const effectiveCombinedPct = Math.min(MAX_TOTAL_BONUS_PCT, compPart + relicPart);
      const totalCombinedSparks = Math.round((baseCompletionSparks * effectiveCombinedPct) / 100);
      const completionCompanionBonus =
        compPart > 0 && relicPart > 0
          ? Math.round((baseCompletionSparks * Math.min(MAX_TOTAL_BONUS_PCT, compPart)) / 100)
          : compPart > 0
            ? totalCombinedSparks
            : 0;
      const completionRelicBonus = Math.max(0, totalCombinedSparks - completionCompanionBonus);
      const completionBonusReason = compMatches && companion.bonus ? companion.bonus.label : '';
      const completionRelicName =
        completionRelicBonus > 0 && equippedRelicInfo ? equippedRelicInfo.item.name : '';

      // Evaluate active companion unique constellation skills on sprint completion
      const prevTriggers = currentStore.gacha.dailySkillTriggers || {};
      const nextTriggers: Record<string, string> = { ...prevTriggers };
      let skillBonusSparks = 0;
      const skillLabels: string[] = [];

      const firstLong = hasConstellationSkill(companion, constellation, 'first_long_sprint');
      if (firstLong && minutes >= 15 && prevTriggers['first_long_sprint'] !== today) {
        skillBonusSparks += firstLong.value || 20;
        nextTriggers['first_long_sprint'] = today;
        skillLabels.push(firstLong.title);
      }

      const firstDeep = hasConstellationSkill(companion, constellation, 'first_deep_sprint');
      if (firstDeep && minutes === 25 && prevTriggers['first_deep_sprint'] !== today) {
        skillBonusSparks += firstDeep.value || 25;
        nextTriggers['first_deep_sprint'] = today;
        skillLabels.push(firstDeep.title);
      }

      const firstWarmup = hasConstellationSkill(companion, constellation, 'first_warmup_sprint');
      if (firstWarmup && minutes === 5 && prevTriggers['first_warmup_sprint'] !== today) {
        skillBonusSparks += firstWarmup.value || 15;
        nextTriggers['first_warmup_sprint'] = today;
        skillLabels.push(firstWarmup.title);
      }

      const firstSprintDay = hasConstellationSkill(
        companion,
        constellation,
        'first_sprint_day_sparks'
      );
      if (firstSprintDay && prevTriggers[`first_sprint:${companion.id}`] !== today) {
        skillBonusSparks += firstSprintDay.value || 20;
        nextTriggers[`first_sprint:${companion.id}`] = today;
        skillLabels.push(firstSprintDay.title);
      }

      const streakFirstSprint = hasConstellationSkill(
        companion,
        constellation,
        'streak_first_sprint'
      );
      if (
        streakFirstSprint &&
        nextStreak >= 2 &&
        prevTriggers['streak_first_sprint'] !== today
      ) {
        skillBonusSparks += streakFirstSprint.value || 20;
        nextTriggers['streak_first_sprint'] = today;
        skillLabels.push(streakFirstSprint.title);
      }

      const tenMinFocus = hasConstellationSkill(companion, constellation, 'ten_min_focus');
      if (tenMinFocus && minutes >= 10) {
        const blocks = Math.floor(minutes / 10);
        skillBonusSparks += blocks * (tenMinFocus.value || 10);
        skillLabels.push(tenMinFocus.title);
      }

      const firstSprintPts = hasConstellationSkill(
        companion,
        constellation,
        'first_sprint_points'
      );
      if (firstSprintPts && prevTriggers['first_sprint_points'] !== today) {
        basePoints += firstSprintPts.value || 10;
        nextTriggers['first_sprint_points'] = today;
        skillLabels.push(`${firstSprintPts.title} (+${firstSprintPts.value || 10} очк.)`);
      }

      const pendingSparksFromTick = finalDelta?.sparksAdded || 0;
      const pendingFriendshipFromTick =
        finalDelta && finalDelta.companionId === companion.id
          ? finalDelta.friendshipSecAdded
          : 0;
      const totalAddedNow =
        baseCompletionSparks +
        completionCompanionBonus +
        completionRelicBonus +
        skillBonusSparks;
      const sparksAfter = currentStore.gacha.sparks + pendingSparksFromTick + totalAddedNow;
      const accum = sprintAccumRef.current;
      const totalCompanionBonus = accum.companionBonus + completionCompanionBonus;
      const totalRelicBonus = accum.relicBonus + completionRelicBonus;
      const reasonLabel = completionBonusReason || accum.companionBonusReason;
      const relicNameLabel = completionRelicName || accum.relicBonusName;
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
        relicBonus: totalRelicBonus > 0 ? totalRelicBonus : undefined,
        relicBonusName: relicNameLabel || undefined,
        skillBonusSparks: skillBonusSparks > 0 ? skillBonusSparks : undefined,
        skillBonusLabel: skillLabels.length > 0 ? skillLabels.join(' · ') : undefined,
        checkInSparks: accum.checkInSparks,
        totalSparks:
          accum.minuteSparks +
          baseCompletionSparks +
          totalCompanionBonus +
          totalRelicBonus +
          skillBonusSparks +
          accum.checkInSparks,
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
          dailySkillTriggers: nextTriggers,
          streakShieldUsedWeek: usedShieldNow
            ? getIsoWeekKey(today)
            : prev.gacha.streakShieldUsedWeek,
        },
      }));

      if (usedShieldNow) {
        showToast(`Сработал щит стрика (${companion.name}): серия ${nextStreak} дн. сохранена!`);
      }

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
          const charLevel = getCharacterLevel(currentStore.gacha, companion.id);
          const bonusPct = getCompanionBonusPct(companion, constellation, charLevel);

          focusSecondsAccRef.current += elapsedWholeSec;
          const earnedMinutes = Math.floor(focusSecondsAccRef.current / 60);
          if (earnedMinutes > 0) {
            focusSecondsAccRef.current -= earnedMinutes * 60;
          }

          const baseMinSparks = earnedMinutes * ANTI_ABUSE_RULES.SPARKS_PER_FOCUS_MINUTE;
          let bonusMinSparks = 0;
          if (earnedMinutes > 0) {
            const nowToday = getTodayKey(new Date(now));
            const shieldOk = isStreakShieldAvailable(currentStore.gacha, nowToday);
            const compMatches = Boolean(
              companion.bonus &&
                bonusPct > 0 &&
                (companion.bonus.type === 'focus_minutes' ||
                  (companion.bonus.type === 'streak_active' &&
                    getEffectiveStreak(
                      currentStore.streakDays,
                      currentStore.lastActiveDate,
                      nowToday,
                      shieldOk
                    ) >= 2))
            );
            const equippedRelicInfo = getEquippedRelic(currentStore.gacha);
            const relicMatches = Boolean(
              equippedRelicInfo && equippedRelicInfo.item.relicEffect?.type === 'focus_minutes'
            );
            const compPart = compMatches ? bonusPct : 0;
            const relicPart = relicMatches && equippedRelicInfo ? equippedRelicInfo.bonusPct : 0;
            const effectiveCombinedPct = Math.min(MAX_TOTAL_BONUS_PCT, compPart + relicPart);
            if (effectiveCombinedPct > 0) {
              const rawBonus =
                (baseMinSparks * effectiveCombinedPct) / 100 + bonusFractionCarryRef.current;
              bonusMinSparks = Math.floor(rawBonus + 1e-9);
              bonusFractionCarryRef.current = Math.max(0, rawBonus - bonusMinSparks);
              if (bonusMinSparks > 0) {
                const compShare =
                  compPart > 0 && relicPart > 0
                    ? Math.min(
                        bonusMinSparks,
                        Math.round((bonusMinSparks * compPart) / (compPart + relicPart))
                      )
                    : compPart > 0
                      ? bonusMinSparks
                      : 0;
                const relicShare = Math.max(0, bonusMinSparks - compShare);
                if (compShare > 0 && companion.bonus) {
                  sprintAccumRef.current.companionBonus += compShare;
                  sprintAccumRef.current.companionBonusReason = companion.bonus.label;
                }
                if (relicShare > 0 && equippedRelicInfo) {
                  sprintAccumRef.current.relicBonus += relicShare;
                  sprintAccumRef.current.relicBonusName = equippedRelicInfo.item.name;
                }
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
    const shieldAvailable = isStreakShieldAvailable(store.gacha, today);
    const usedShieldNow =
      willComplete &&
      shieldAvailable &&
      store.streakDays > 0 &&
      store.lastActiveDate === getTwoDaysAgoKey(today);
    const nextStreak = willComplete
      ? computeNextStreak(store.streakDays, store.lastActiveDate, today, shieldAvailable)
      : store.streakDays;

    // Companion + equipped 4★ relic bonus on task completion (strictly capped at 20%)
    const companion = getActiveCompanion(store.gacha);
    const constellation = getConstellationLevel(store.gacha, companion.id);
    const charLevel = getCharacterLevel(store.gacha, companion.id);
    const bonusPct = getCompanionBonusPct(companion, constellation, charLevel);
    const equippedRelicInfo = getEquippedRelic(store.gacha);
    const isFirstTaskOfDay = !store.tasks.some(
      (t) =>
        t.id !== taskId &&
        t.completed &&
        t.completedAt &&
        getTodayKey(new Date(t.completedAt)) === today
    );
    const completedSubtasksCount = target.subtasks.filter((s) => s.completed).length;
    const hasCompletedSubtask = completedSubtasksCount > 0;
    const compMatches = Boolean(
      baseEarnedSparks > 0 &&
        companion.bonus &&
        bonusPct > 0 &&
        ((companion.bonus.type === 'first_task_day' && isFirstTaskOfDay) ||
          (companion.bonus.type === 'verified_task' && isVerified) ||
          (companion.bonus.type === 'subtasks_task' && hasCompletedSubtask) ||
          (companion.bonus.type === 'streak_active' && nextStreak >= 2))
    );
    const relicMatches = Boolean(
      baseEarnedSparks > 0 &&
        equippedRelicInfo &&
        equippedRelicInfo.item.relicEffect?.type === 'any_task'
    );
    const compPart = compMatches ? bonusPct : 0;
    const relicPart = relicMatches && equippedRelicInfo ? equippedRelicInfo.bonusPct : 0;
    const effectiveCombinedPct = Math.min(MAX_TOTAL_BONUS_PCT, compPart + relicPart);
    let taskCompanionBonus = 0;
    let taskRelicBonus = 0;
    if (baseEarnedSparks > 0 && effectiveCombinedPct > 0) {
      const totalCombinedSparks = Math.max(
        1,
        Math.round((baseEarnedSparks * effectiveCombinedPct) / 100)
      );
      taskCompanionBonus =
        compPart > 0 && relicPart > 0
          ? Math.round((baseEarnedSparks * Math.min(MAX_TOTAL_BONUS_PCT, compPart)) / 100)
          : compPart > 0
            ? totalCombinedSparks
            : 0;
      taskRelicBonus = Math.max(0, totalCombinedSparks - taskCompanionBonus);
    }

    // Evaluate active companion unique constellation skills on task completion
    const prevTriggers = store.gacha.dailySkillTriggers || {};
    const nextTriggers: Record<string, string> = { ...prevTriggers };
    let skillBonusSparks = 0;
    const skillLabels: string[] = [];

    if (grantReward) {
      const firstTaskSkill = hasConstellationSkill(
        companion,
        constellation,
        'first_task_day_sparks'
      );
      if (firstTaskSkill && isFirstTaskOfDay && prevTriggers['first_task_day_sparks'] !== today) {
        skillBonusSparks += firstTaskSkill.value || 15;
        nextTriggers['first_task_day_sparks'] = today;
        skillLabels.push(firstTaskSkill.title);
      }

      const firstVerifiedSkill = hasConstellationSkill(
        companion,
        constellation,
        'first_verified_task'
      );
      if (
        firstVerifiedSkill &&
        isVerified &&
        prevTriggers['first_verified_task'] !== today
      ) {
        skillBonusSparks += firstVerifiedSkill.value || 20;
        nextTriggers['first_verified_task'] = today;
        skillLabels.push(firstVerifiedSkill.title);
      }

      const fiveMinTaskSkill = hasConstellationSkill(
        companion,
        constellation,
        'five_min_task_sparks'
      );
      if (fiveMinTaskSkill && (target.verifiedSeconds || 0) >= 300) {
        skillBonusSparks += fiveMinTaskSkill.value || 15;
        skillLabels.push(fiveMinTaskSkill.title);
      }

      const firstSubtaskSkill = hasConstellationSkill(
        companion,
        constellation,
        'first_subtask_task'
      );
      if (
        firstSubtaskSkill &&
        hasCompletedSubtask &&
        prevTriggers['first_subtask_task'] !== today
      ) {
        skillBonusSparks += firstSubtaskSkill.value || 15;
        nextTriggers['first_subtask_task'] = today;
        skillLabels.push(firstSubtaskSkill.title);
      }

      const threeSubtasksSkill = hasConstellationSkill(
        companion,
        constellation,
        'three_subtasks_sparks'
      );
      if (threeSubtasksSkill && completedSubtasksCount >= 3) {
        skillBonusSparks += threeSubtasksSkill.value || 10;
        skillLabels.push(threeSubtasksSkill.title);
      }
    }

    const earnedSparks =
      baseEarnedSparks + taskCompanionBonus + taskRelicBonus + skillBonusSparks;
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
        dailySkillTriggers: nextTriggers,
        streakShieldUsedWeek: usedShieldNow
          ? getIsoWeekKey(today)
          : prev.gacha.streakShieldUsedWeek,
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
      const notes: string[] = [];
      if (taskCompanionBonus > 0) notes.push(`+${taskCompanionBonus} ${companion.name}`);
      if (taskRelicBonus > 0 && equippedRelicInfo) {
        notes.push(`+${taskRelicBonus} ${equippedRelicInfo.item.name}`);
      }
      if (skillBonusSparks > 0) notes.push(`+${skillBonusSparks} ${skillLabels.join(', ')}`);
      if (usedShieldNow) notes.push('щит стрика сохранён');
      const bonusNote = notes.length > 0 ? ` (${notes.join(' · ')})` : '';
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

    const currentStore = storeRef.current;
    const companion = getActiveCompanion(currentStore.gacha);
    const constellation = getConstellationLevel(currentStore.gacha, companion.id);
    const windowSkill = hasConstellationSkill(companion, constellation, 'checkin_window_bonus');
    const effectiveWindowMs = CHECK_IN_REWARD_WINDOW_MS + (windowSkill?.value || 0) * 1000;
    const effectiveWindowSec = Math.round(effectiveWindowMs / 1000);

    const isEligible =
      current !== null &&
      current.source === 'auto' &&
      Date.now() - current.triggeredAt <= effectiveWindowMs;

    if (isEligible) {
      const today = getTodayKey();
      const charLevel = getCharacterLevel(currentStore.gacha, companion.id);
      const bonusPct = getCompanionBonusPct(companion, constellation, charLevel);
      const baseSparks = ANTI_ABUSE_RULES.SPARKS_CHECK_IN;
      const shieldOk = isStreakShieldAvailable(currentStore.gacha, today);
      let bonusSparks = 0;
      if (
        companion.bonus &&
        bonusPct > 0 &&
        (companion.bonus.type === 'check_in' ||
          (companion.bonus.type === 'streak_active' &&
            getEffectiveStreak(currentStore.streakDays, currentStore.lastActiveDate, today, shieldOk) >= 2))
      ) {
        bonusSparks = Math.round((baseSparks * bonusPct) / 100);
      }

      const prevTriggers = currentStore.gacha.dailySkillTriggers || {};
      const nextTriggers: Record<string, string> = { ...prevTriggers };
      let skillSparks = 0;
      const skillLabels: string[] = [];

      const firstCheckInSkill = hasConstellationSkill(companion, constellation, 'first_checkin_day');
      if (firstCheckInSkill && prevTriggers['first_checkin_day'] !== today) {
        skillSparks += firstCheckInSkill.value || 10;
        nextTriggers['first_checkin_day'] = today;
        skillLabels.push(firstCheckInSkill.title);
      }

      const longCheckInSkill = hasConstellationSkill(
        companion,
        constellation,
        'checkin_in_long_sprint'
      );
      if (longCheckInSkill && (timerPreset === 'sprint' || timerPreset === 'deep')) {
        skillSparks += longCheckInSkill.value || 8;
        skillLabels.push(longCheckInSkill.title);
      }

      sprintAccumRef.current.checkInSparks += baseSparks;
      if (bonusSparks > 0) {
        sprintAccumRef.current.companionBonus += bonusSparks;
        sprintAccumRef.current.companionBonusReason = companion.bonus?.label || '';
      }
      if (skillSparks > 0) {
        sprintAccumRef.current.companionBonus += skillSparks;
        sprintAccumRef.current.companionBonusReason =
          skillLabels.join(', ') || sprintAccumRef.current.companionBonusReason;
      }

      const totalCheckInSparks = baseSparks + bonusSparks + skillSparks;
      setStore((prev) => ({
        ...prev,
        focusPoints: prev.focusPoints + CHECK_IN_FOCUS_POINTS,
        gacha: {
          ...prev.gacha,
          sparks: prev.gacha.sparks + totalCheckInSparks,
          dailySkillTriggers: nextTriggers,
        },
      }));
      const extras: string[] = [];
      if (bonusSparks > 0) extras.push(`+${bonusSparks} ${companion.name}`);
      if (skillSparks > 0) extras.push(`+${skillSparks} ${skillLabels.join(', ')}`);
      showToast(
        extras.length > 0
          ? `Якорь подтверждён! +${CHECK_IN_FOCUS_POINTS} очков и +${totalCheckInSparks} Искр (${extras.join(' · ')})`
          : `Якорь подтверждён! +${CHECK_IN_FOCUS_POINTS} очков и +${totalCheckInSparks} Искр`
      );
    } else if (current?.source === 'manual') {
      showToast('Проверка фокуса пройдена (ручная проверка не даёт наград).');
    } else {
      showToast(`Фокус подтверждён (окно награды ${effectiveWindowSec} сек истекло).`);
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

  const handleEquipRelic = (relicId: string | null) => {
    if (relicId === null) {
      setStore((prev) => ({
        ...prev,
        gacha: { ...prev.gacha, equippedRelicId: null },
      }));
      showToast('Реликвия снята.');
      return;
    }
    const item = getGachaItemById(relicId);
    if (!item || item.type !== 'relic' || item.rarity !== 4 || !item.relicEffect) return;
    if ((store.gacha.ownedCounts[relicId] || 0) <= 0) {
      showToast('Сначала выбейте эту реликвию в молитвах.');
      return;
    }
    setStore((prev) => ({
      ...prev,
      gacha: { ...prev.gacha, equippedRelicId: relicId },
    }));
    showToast(`Надета реликвия: ${item.name}`);
  };

  const handleExchangeSparksForDust = () => {
    if (store.gacha.sparks < DUST_EXCHANGE_SPARKS) {
      showToast(`Не хватает Искр (нужно ${DUST_EXCHANGE_SPARKS}).`);
      return;
    }
    setStore((prev) => {
      if (prev.gacha.sparks < DUST_EXCHANGE_SPARKS) return prev;
      return {
        ...prev,
        gacha: {
          ...prev.gacha,
          sparks: prev.gacha.sparks - DUST_EXCHANGE_SPARKS,
          starDust: (prev.gacha.starDust || 0) + DUST_EXCHANGE_AMOUNT,
        },
      };
    });
    showToast(`Обмен выполнен: −${DUST_EXCHANGE_SPARKS} Искр → +${DUST_EXCHANGE_AMOUNT} Звёздной пыли`);
  };

  const handleLevelUpCharacter = (itemId: string) => {
    const item = getGachaItemById(itemId);
    if (!item || item.type !== 'character') return;
    if ((store.gacha.ownedCounts[itemId] || 0) <= 0) return;
    const currentLevel = getCharacterLevel(store.gacha, itemId);
    if (currentLevel >= MAX_CHARACTER_LEVEL) return;
    const cost = getLevelUpDustCost(currentLevel);
    const dust = store.gacha.starDust || 0;
    if (dust < cost) {
      showToast(`Не хватает Звёздной пыли (нужно ${cost}).`);
      return;
    }
    setStore((prev) => {
      const lvl = getCharacterLevel(prev.gacha, itemId);
      const lvlCost = getLevelUpDustCost(lvl);
      const prevDust = prev.gacha.starDust || 0;
      if (lvl >= MAX_CHARACTER_LEVEL || prevDust < lvlCost) return prev;
      return {
        ...prev,
        gacha: {
          ...prev.gacha,
          starDust: prevDust - lvlCost,
          characterLevels: {
            ...(prev.gacha.characterLevels || {}),
            [itemId]: lvl + 1,
          },
        },
      };
    });
    showToast(`${item.name} повышен(а) до ур. ${currentLevel + 1}! (+0,3% к бонусу Искр)`);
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
  const todayKey = getTodayKey(new Date(nowMs));
  const shieldAvailableToday = isStreakShieldAvailable(store.gacha, todayKey);
  const effectiveStreak = getEffectiveStreak(
    store.streakDays,
    store.lastActiveDate,
    todayKey,
    shieldAvailableToday
  );

  // Reset stored streak when the calendar date passes without activity
  useEffect(() => {
    setStore((prev) => {
      const shieldOk = isStreakShieldAvailable(prev.gacha, todayKey);
      const nextStreak = getEffectiveStreak(prev.streakDays, prev.lastActiveDate, todayKey, shieldOk);
      if (nextStreak === prev.streakDays) return prev;
      return { ...prev, streakDays: nextStreak };
    });
  }, [todayKey]);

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
              <Arena
                focusedTask={focusedTask}
                onPickRandomEasy={handlePickRandomEasy}
                onToggleSubtask={handleToggleSubtask}
                onCompleteFocusedTask={handleCompleteFocusedTask}
                onOpenDeepFocus={() => setActiveView('focus')}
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
                gacha={store.gacha}
                bannerCharacter={activeFeaturedChar}
                isFocusSprintActive={isFocusSprintActive}
                onWishSingle={() => handleWish(1)}
                onOpenBanner={() => setActiveView('gacha')}
                todayMinutes={todayMinutes}
                doneCount={completedInScope}
                taskCount={scopedTasks.length}
              />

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
              onEquipRelic={handleEquipRelic}
              onExchangeSparksForDust={handleExchangeSparksForDust}
              onLevelUpCharacter={handleLevelUpCharacter}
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
              streakDays={effectiveStreak}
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
