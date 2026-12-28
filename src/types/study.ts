export type NavView = 'tasks' | 'focus' | 'gacha' | 'progress';

export type TaskFilter = 'all' | 'todo' | 'done';

export type TaskSort = 'manual' | 'shortest';

export type TimerPresetId = 'warmup' | 'sprint' | 'deep' | 'break';

export type AmbientSoundType = 'off' | 'rain' | 'brown' | 'pulse';

export type CheckInInterval = 0 | 5 | 10;

export type GachaRarity = 3 | 4 | 5;

export type GachaItemType = 'character' | 'relic';

export type FiftyFiftyOutcome = 'won' | 'lost' | 'guaranteed' | null;

export type CompanionBonusType =
  | 'long_sprint'
  | 'deep_sprint'
  | 'warmup_sprint'
  | 'any_sprint'
  | 'focus_minutes'
  | 'first_task_day'
  | 'verified_task'
  | 'subtasks_task'
  | 'check_in'
  | 'streak_active';

export interface CompanionBonusSpec {
  type: CompanionBonusType;
  label: string; // Short condition name
  shortHint: string; // One-line explanation
  basePct: number; // C0 bonus % (5★: 7, 4★: 3.2)
  stepPerConstellation: number; // +per C1..C6 (5★: 0.5 -> max 10%, 4★: 0.3 -> max 5%)
  maxPct: number;
}

export interface CompanionLoreEntry {
  title: string;
  text: string;
  unlockLevel: number;
}

export interface GachaItem {
  id: string;
  name: string;
  title: string; // Subtitle / role
  rarity: GachaRarity;
  type: GachaItemType;
  element?: string; // e.g., 'Звёзды', 'Архив', 'Пламя', 'Ветер', 'Тишина'
  description: string;
  image?: string;
  isFeatured?: boolean;
  isStandardFiveStar?: boolean;
  bonus?: CompanionBonusSpec;
  quotes?: string[]; // 3 short lines unlocked at friendship Lv 1, 2, 3
  lore?: CompanionLoreEntry[]; // 2 short stories unlocked at friendship Lv 4, 5
}

export type RotationCycleDays = 3 | 7 | 14;

export interface BannerDefinition {
  id: string;
  name: string;
  subtitle: string;
  isRerun: boolean;
  featuredFiveStarId: string;
  featuredFourStarIds: string[];
  artUrl: string;
  accentHex: string;
}

export interface GachaPullResult {
  id: string;
  pullNumber: number;
  itemId: string;
  rarity: GachaRarity;
  timestamp: string;
  isNew: boolean;
  constellationLevel: number; // 0..6 for characters
  refundSparks: number;
  pityAtPull: number;
  fiftyFiftyOutcome: FiftyFiftyOutcome;
  bannerName?: string;
  isRerunBanner?: boolean;
}

export interface GachaState {
  sparks: number; // Wish currency (160 sparks = 1 wish)
  pity5: number; // 0..89 (90 guaranteed 5★) — shared across all Event & Rerun banners
  pity4: number; // 0..9 (10 guaranteed 4★) — shared across all Event & Rerun banners
  guaranteed5050: boolean; // True after losing 50/50 -> next 5★ on any Event/Rerun banner is 100% featured
  guaranteed4StarFeatured: boolean;
  totalPulls: number;
  won5050Count: number;
  lost5050Count: number;
  ownedCounts: Record<string, number>; // itemId -> total copies pulled
  activeCompanionId: string; // Displayed on the Tasks right panel
  history: GachaPullResult[];
  quickCheckTimestamps: number[]; // Anti-spam sliding window
  rotationCycleDays: RotationCycleDays;
  rotationPhaseOffset: number; // Lets user preview/test next rotation phase
  friendshipSeconds?: Record<string, number>; // itemId -> real focus seconds spent together
}

export interface SprintRewardSummary {
  taskTitle: string;
  minutes: number;
  minuteSparks: number;
  completionBonus: number;
  companionBonus: number;
  companionBonusReason?: string;
  checkInSparks: number;
  totalSparks: number;
  pointsEarned: number;
  sparksAfter: number;
  companionId: string;
  companionName: string;
  friendshipSecondsAdded: number;
  friendshipLevelBefore: number;
  friendshipLevelAfter: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface StudyList {
  id: string;
  name: string;
  color: string;
}

export interface StudyTask {
  id: string;
  listId: string;
  title: string;
  estimatedMinutes: number;
  verifiedSeconds?: number; // Real timer seconds spent on this task
  rewarded?: boolean; // One-time reward guard against uncheck/recheck farming
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  notes: string;
  subtasks: Subtask[];
}

export interface FocusSession {
  id: string;
  taskId: string | null;
  taskTitle: string;
  minutes: number;
  completedAt: string;
  dateKey: string; // YYYY-MM-DD
  pointsEarned: number;
  verified?: boolean;
}

export interface StudyStore {
  lists: StudyList[];
  tasks: StudyTask[];
  sessions: FocusSession[];
  focusPoints: number;
  streakDays: number;
  lastActiveDate: string;
  gacha: GachaState;
}
