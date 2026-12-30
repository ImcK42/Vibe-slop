import { StudyStore, TimerPresetId } from '../types/study';
import { createInitialGachaState } from './gachaData';

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getTodayKey(d);
}

export function getYesterdayKey(todayKey: string = getTodayKey()): string {
  const [year, month, day] = todayKey.split('-').map(Number);
  if (!year || !month || !day) return getOffsetDateKey(1);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 1);
  return getTodayKey(date);
}

export function getTwoDaysAgoKey(todayKey: string = getTodayKey()): string {
  const [year, month, day] = todayKey.split('-').map(Number);
  if (!year || !month || !day) return getOffsetDateKey(2);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 2);
  return getTodayKey(date);
}

export function computeNextStreak(
  prevStreak: number,
  lastActiveDate: string,
  today: string = getTodayKey(),
  shieldAvailable = false
): number {
  if (lastActiveDate === today) {
    return Math.max(1, prevStreak);
  }
  if (lastActiveDate === getYesterdayKey(today)) {
    return Math.max(0, prevStreak) + 1;
  }
  if (shieldAvailable && prevStreak > 0 && lastActiveDate === getTwoDaysAgoKey(today)) {
    return Math.max(0, prevStreak) + 1;
  }
  return 1;
}

export function getEffectiveStreak(
  streakDays: number,
  lastActiveDate: string,
  today: string = getTodayKey(),
  shieldAvailable = false
): number {
  if (!lastActiveDate) return 0;
  if (lastActiveDate === today || lastActiveDate === getYesterdayKey(today)) {
    return Math.max(0, streakDays);
  }
  if (shieldAvailable && streakDays > 0 && lastActiveDate === getTwoDaysAgoKey(today)) {
    return Math.max(0, streakDays);
  }
  return 0;
}

export const TIMER_PRESETS: Record<
  TimerPresetId,
  { id: TimerPresetId; label: string; shortLabel: string; minutes: number; hint: string }
> = {
  warmup: {
    id: 'warmup',
    label: '5 мин · Старт',
    shortLabel: '5 мин',
    minutes: 5,
    hint: 'Микроспринт, чтобы просто начать без давления',
  },
  sprint: {
    id: 'sprint',
    label: '15 мин · Рывок',
    shortLabel: '15 мин',
    minutes: 15,
    hint: 'Короткий отрезок, пока внимание свежее',
  },
  deep: {
    id: 'deep',
    label: '25 мин · Поток',
    shortLabel: '25 мин',
    minutes: 25,
    hint: 'Полноценный цикл глубокого погружения',
  },
  break: {
    id: 'break',
    label: '5 мин · Перерыв',
    shortLabel: 'Перерыв',
    minutes: 5,
    hint: 'Отвести взгляд от экрана и выпить воды',
  },
};

export const LIST_COLORS = [
  '#0F766E', // teal
  '#2563EB', // blue
  '#D97706', // amber
  '#7C3AED', // violet
  '#059669', // emerald
  '#E11D48', // rose
];

export function createInitialStore(): StudyStore {
  return {
    lists: [
      { id: 'list-dev', name: 'Программирование', color: '#0F766E' },
      { id: 'list-lang', name: 'Английский', color: '#2563EB' },
      { id: 'list-books', name: 'Книги и статьи', color: '#D97706' },
    ],
    tasks: [
      {
        id: 'task-1',
        listId: 'list-dev',
        title: 'Разобрать основы работы с массивами и методами map/filter',
        estimatedMinutes: 15,
        completed: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
        notes: 'Не пытаться запомнить всё сразу — написать 3 маленьких примера руками.',
        subtasks: [
          { id: 'sub-1-1', title: 'Открыть заметки и просмотреть синтаксис', completed: true },
          { id: 'sub-1-2', title: 'Решить 2 простые задачи на преобразование списка', completed: false },
          { id: 'sub-1-3', title: 'Записать в конспект 1 неочевидный момент', completed: false },
        ],
      },
      {
        id: 'task-2',
        listId: 'list-lang',
        title: 'Повторить 10 карточек новой лексики вслух',
        estimatedMinutes: 5,
        completed: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        notes: 'Быстрая задача для разгона, когда совсем нет сил.',
        subtasks: [
          { id: 'sub-2-1', title: 'Пробежать слова глазами', completed: false },
          { id: 'sub-2-2', title: 'Составить 3 коротких предложения устно', completed: false },
        ],
      },
      {
        id: 'task-3',
        listId: 'list-books',
        title: 'Прочитать 6 страниц главы и выделить главную мысль',
        estimatedMinutes: 15,
        completed: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
        notes: '',
        subtasks: [
          { id: 'sub-3-1', title: 'Прочитать первые 3 страницы без телефона рядом', completed: false },
          { id: 'sub-3-2', title: 'Сформулировать 2 тезиса своими словами', completed: false },
        ],
      },
      {
        id: 'task-4',
        listId: 'list-dev',
        title: 'Посмотреть короткий урок (10 мин) и повторить пример',
        estimatedMinutes: 25,
        completed: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
        notes: '',
        subtasks: [],
      },
      {
        id: 'task-5',
        listId: 'list-lang',
        title: 'Послушать короткий диалог и выписать 3 новые фразы',
        estimatedMinutes: 10,
        verifiedSeconds: 600,
        completed: true,
        completedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        createdAt: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
        notes: 'Выписал фразы про планирование времени.',
        subtasks: [
          { id: 'sub-5-1', title: 'Прослушать первый раз без субтитров', completed: true },
          { id: 'sub-5-2', title: 'Записать 3 выражения', completed: true },
        ],
      },
      {
        id: 'task-6',
        listId: 'list-dev',
        title: 'Подготовить список тем на эту неделю',
        estimatedMinutes: 5,
        verifiedSeconds: 300,
        completed: true,
        completedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
        createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        notes: 'Выбрал 3 главных направления, чтобы не распыляться.',
        subtasks: [],
      },
    ],
    sessions: [],
    focusPoints: 0,
    streakDays: 0,
    lastActiveDate: '',
    gacha: createInitialGachaState(),
  };
}
