import React, { useMemo } from 'react';
import { FocusSession, StudyList, StudyTask } from '../types/study';
import { getOffsetDateKey } from '../data/initialData';

interface ProgressViewProps {
  tasks: StudyTask[];
  lists: StudyList[];
  sessions: FocusSession[];
  focusPoints: number;
  streakDays: number;
  onJumpToList: (listId: string) => void;
}

const SHORT_WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export const ProgressView: React.FC<ProgressViewProps> = ({
  tasks,
  lists,
  sessions,
  focusPoints,
  streakDays,
  onJumpToList,
}) => {
  const completedTasks = tasks.filter((t) => t.completed);
  const remainingTasks = tasks.filter((t) => !t.completed);
  const completionPct =
    tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const totalFocusMinutes = useMemo(
    () => sessions.reduce((sum, s) => sum + s.minutes, 0),
    [sessions]
  );

  // Build last 7 days chart data
  const last7Days = useMemo(() => {
    const arr: { dateKey: string; label: string; minutes: number; isToday: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = getOffsetDateKey(i);
      const mins = sessions
        .filter((s) => s.dateKey === key)
        .reduce((sum, s) => sum + s.minutes, 0);
      arr.push({
        dateKey: key,
        label: i === 0 ? 'Сегодня' : SHORT_WEEKDAYS[date.getDay()],
        minutes: mins,
        isToday: i === 0,
      });
    }
    return arr;
  }, [sessions]);

  const maxDayMinutes = Math.max(25, ...last7Days.map((d) => d.minutes));

  const formatTimeLabel = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top 4-Metric Hairline Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Общий прогресс</div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {completionPct}%
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Сделано {completedTasks.length} · Осталось {remainingTasks.length}
          </div>
        </div>

        <div className="p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Всего в фокусе</div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {totalFocusMinutes} мин
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {sessions.length} завершённых спринтов
          </div>
        </div>

        <div className="p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Очки потока</div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-teal-700 dark:text-teal-400">
            {focusPoints}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            За задачи, спринты и якоря
          </div>
        </div>

        <div className="p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Серия активности</div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {streakDays} дн.
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Даже 5 минут сохраняют серию
          </div>
        </div>
      </div>

      {/* 2-column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 7-day Focus Bar Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Минуты фокуса за 7 дней
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Регулярные короткие подходы работают лучше редких марафонов
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {last7Days.map((day) => {
              const heightPct = day.minutes > 0 ? Math.max(10, (day.minutes / maxDayMinutes) * 100) : 4;
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {day.minutes > 0 ? `${day.minutes}` : '—'}
                  </span>
                  <div className="w-full max-w-[40px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        day.minutes === 0
                          ? 'bg-slate-100 dark:bg-slate-800'
                          : day.isToday
                            ? 'bg-teal-600 dark:bg-teal-400'
                            : 'bg-slate-300 dark:bg-slate-600'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs whitespace-nowrap ${
                      day.isToday
                        ? 'font-semibold text-slate-900 dark:text-slate-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Breakdown by Study Topic */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Прогресс по темам
          </h2>

          <div className="space-y-4">
            {lists.map((list) => {
              const listTasks = tasks.filter((t) => t.listId === list.id);
              const done = listTasks.filter((t) => t.completed).length;
              const pct = listTasks.length > 0 ? Math.round((done / listTasks.length) * 100) : 0;

              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => onJumpToList(list.id)}
                  className="w-full text-left space-y-1.5 group focus-visible:outline-2 focus-visible:outline-teal-600 rounded"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors truncate">
                      {list.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {done}/{listTasks.length} · {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: list.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Focus Sessions Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            История фокус-сессий
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Последние {Math.min(sessions.length, 10)}
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Завершённые спринты появятся здесь сразу после первого запуска таймера.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900">
                  <th className="py-2.5 px-6">Задача</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Время</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Очки</th>
                  <th className="py-2.5 px-6 text-right whitespace-nowrap">Когда</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {sessions.slice(0, 10).map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-6 text-slate-800 dark:text-slate-200 font-medium">
                      {s.taskTitle}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {s.minutes} мин
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-teal-700 dark:text-teal-400 whitespace-nowrap">
                      +{s.pointsEarned}
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatTimeLabel(s.completedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
