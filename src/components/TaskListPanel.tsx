import React, { useState } from 'react';
import {
  Check,
  Plus,
  Crosshair,
  ChevronDown,
  ChevronRight,
  Trash2,
  Shuffle,
  Search,
  X,
} from 'lucide-react';
import { StudyList, StudyTask, TaskFilter, TaskSort } from '../types/study';

interface TaskListPanelProps {
  tasks: StudyTask[];
  lists: StudyList[];
  selectedListId: string;
  focusedTaskId: string | null;
  filter: TaskFilter;
  onChangeFilter: (f: TaskFilter) => void;
  sort: TaskSort;
  onChangeSort: (s: TaskSort) => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  onAddTask: (title: string, estimatedMinutes: number, listId: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onClearCompleted: () => void;
  onClearAll: () => void;
  onFocusTask: (taskId: string, startWarmup?: boolean) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onUpdateNotes: (taskId: string, notes: string) => void;
  onPickRandomEasy: () => void;
  highlightingTaskId: string | null;
  quickInputRef: React.RefObject<HTMLInputElement | null>;
}

const DURATION_OPTIONS = [5, 10, 15, 25];

export const TaskListPanel: React.FC<TaskListPanelProps> = ({
  tasks,
  lists,
  selectedListId,
  focusedTaskId,
  filter,
  onChangeFilter,
  sort,
  onChangeSort,
  searchQuery,
  onChangeSearch,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onClearCompleted,
  onClearAll,
  onFocusTask,
  onToggleSubtask,
  onAddSubtask,
  onDeleteSubtask,
  onUpdateNotes,
  onPickRandomEasy,
  highlightingTaskId,
  quickInputRef,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newMinutes, setNewMinutes] = useState(15);
  const [newListId, setNewListId] = useState<string>(
    selectedListId !== 'all' ? selectedListId : lists[0]?.id || ''
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});
  const [confirmClearMode, setConfirmClearMode] = useState<'none' | 'done' | 'all'>('none');

  // Sync default list for new task when sidebar list changes
  React.useEffect(() => {
    if (selectedListId !== 'all') {
      setNewListId(selectedListId);
    } else if (!lists.some((l) => l.id === newListId) && lists[0]) {
      setNewListId(lists[0].id);
    }
  }, [selectedListId, lists, newListId]);

  const listMap = React.useMemo(() => {
    const map: Record<string, StudyList> = {};
    lists.forEach((l) => {
      map[l.id] = l;
    });
    return map;
  }, [lists]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const targetList =
      selectedListId !== 'all' ? selectedListId : newListId || lists[0]?.id || 'list-dev';
    onAddTask(trimmed, newMinutes, targetList);
    setNewTitle('');
  };

  const toggleExpand = (taskId: string) => {
    setExpandedIds((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const handleSubtaskSubmit = (e: React.FormEvent, taskId: string) => {
    e.preventDefault();
    const text = (subtaskDrafts[taskId] || '').trim();
    if (!text) return;
    onAddSubtask(taskId, text);
    setSubtaskDrafts((prev) => ({ ...prev, [taskId]: '' }));
  };

  const visibleTasks = React.useMemo(() => {
    let list = [...tasks];
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q) ||
          t.subtasks.some((s) => s.title.toLowerCase().includes(q))
      );
    }
    if (filter === 'todo') list = list.filter((t) => !t.completed);
    if (filter === 'done') list = list.filter((t) => t.completed);

    if (sort === 'shortest') {
      list.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
    }
    return list;
  }, [tasks, searchQuery, filter, sort]);

  const remainingTasks = visibleTasks.filter((t) => !t.completed);
  const completedTasks = visibleTasks.filter((t) => t.completed);
  const totalRemainingInScope = tasks.filter((t) => !t.completed).length;

  const renderTaskRow = (task: StudyTask) => {
    const isExpanded = !!expandedIds[task.id];
    const isFocused = focusedTaskId === task.id;
    const isHighlighted = highlightingTaskId === task.id;
    const listInfo = listMap[task.listId];
    const doneSubtasks = task.subtasks.filter((s) => s.completed).length;

    return (
      <div
        key={task.id}
        className={`transition-colors duration-150 ${
          isHighlighted
            ? 'bg-amber-50 dark:bg-amber-950/40'
            : isFocused
              ? 'bg-teal-50/70 dark:bg-teal-950/35'
              : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
        }`}
      >
        <div className="flex items-start gap-3 px-4 py-3.5">
          {/* Tactile Checkbox */}
          <button
            type="button"
            onClick={() => onToggleTask(task.id)}
            aria-label={task.completed ? 'Вернуть в работу' : 'Отметить выполненным'}
            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              task.completed
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-slate-300 dark:border-slate-600 hover:border-teal-600 dark:hover:border-teal-400 bg-white dark:bg-slate-900'
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
          </button>

          {/* Main Task Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleExpand(task.id)}
                className="text-left group flex-1 min-w-0 focus-visible:outline-2 focus-visible:outline-teal-600 rounded"
              >
                <p
                  className={`text-sm leading-snug font-medium transition-colors ${
                    task.completed
                      ? 'line-through text-slate-400 dark:text-slate-500'
                      : 'text-slate-900 dark:text-slate-100 group-hover:text-teal-800 dark:group-hover:text-teal-300'
                  }`}
                >
                  {task.title}
                </p>
              </button>

              {/* Row Actions */}
              <div className="flex items-center gap-1 shrink-0">
                {!task.completed && (
                  <button
                    type="button"
                    onClick={() => onFocusTask(task.id, false)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600 ${
                      isFocused
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-600 hover:text-teal-800 hover:bg-teal-50 dark:text-slate-300 dark:hover:text-teal-200 dark:hover:bg-teal-950/60'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5 shrink-0" />
                    <span className="sr-only sm:not-sr-only">{isFocused ? 'В фокусе' : 'В фокус'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleExpand(task.id)}
                  aria-label={isExpanded ? 'Свернуть детали' : 'Развернуть микрошаги и заметки'}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md transition-colors"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Удалить задачу: ${task.title}`}
                  title="Удалить задачу"
                  className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Clean Unboxed Metadata Line */}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">{task.estimatedMinutes} мин</span>
              {listInfo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{listInfo.name}</span>
                </>
              )}
              {task.subtasks.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Шаги: {doneSubtasks}/{task.subtasks.length}
                  </span>
                </>
              )}
              {(task.verifiedSeconds || 0) >= 60 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-mono tabular-nums ${
                      (task.verifiedSeconds || 0) >= 180
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Таймер: {Math.floor((task.verifiedSeconds || 0) / 60)} мин
                  </span>
                </>
              )}
              {isFocused && !task.completed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-teal-700 dark:text-teal-400 font-medium">
                    Активная задача
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Expanded Micro-steps & Notes */}
        {isExpanded && (
          <div className="px-4 pb-4 pl-12 space-y-3 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            {/* Subtasks list */}
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Микрошаги (разбейте задачу на простые действия)
              </div>

              {task.subtasks.map((sub) => (
                <div key={sub.id} className="group flex items-center gap-2.5 py-1">
                  <button
                    type="button"
                    onClick={() => onToggleSubtask(task.id, sub.id)}
                    aria-label={sub.completed ? 'Снять отметку с шага' : 'Выполнить шаг'}
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      sub.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-teal-600 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {sub.completed && <Check className="w-3 h-3 stroke-[2.75]" />}
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      sub.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {sub.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteSubtask(task.id, sub.id)}
                    aria-label="Удалить шаг"
                    className="p-1 text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <form
                onSubmit={(e) => handleSubtaskSubmit(e, task.id)}
                className="flex items-center gap-2 pt-1"
              >
                <input
                  type="text"
                  value={subtaskDrafts[task.id] || ''}
                  onChange={(e) =>
                    setSubtaskDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                  }
                  placeholder="Добавить маленький шаг, например: открыть главу 2..."
                  className="flex-1 min-w-0 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Добавить шаг
                </button>
              </form>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label
                htmlFor={`notes-${task.id}`}
                className="block text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Заметка или ссылка на материал
              </label>
              <textarea
                id={`notes-${task.id}`}
                rows={2}
                value={task.notes}
                onChange={(e) => onUpdateNotes(task.id, e.target.value)}
                placeholder="Что важно не забыть, на какой странице остановились..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 resize-none"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {!task.completed ? (
                <button
                  type="button"
                  onClick={() => onFocusTask(task.id, true)}
                  className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
                >
                  Запустить разгон на 5 минут
                </button>
              ) : (
                <span className="text-xs text-slate-400">Задача отмечена как выполненная</span>
              )}

              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Удалить задачу</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Quick-Add Composer */}
      <form
        onSubmit={handleQuickAdd}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
      >
        <div className="flex items-center gap-2">
          <input
            ref={quickInputRef}
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Что нужно изучить или сделать? Например: разобрать одну тему..."
            className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Добавить</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">Оценка:</span>
            <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {DURATION_OPTIONS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setNewMinutes(min)}
                  className={`px-2.5 py-1 rounded-md font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    newMinutes === min
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 font-medium shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {min} мин
                </button>
              ))}
            </div>

            {selectedListId === 'all' && lists.length > 0 && (
              <select
                value={newListId}
                onChange={(e) => setNewListId(e.target.value)}
                aria-label="Тема для новой задачи"
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs focus:outline-none focus:border-teal-600"
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {totalRemainingInScope > 0 && (
            <button
              type="button"
              onClick={onPickRandomEasy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
              <span>Выбрать лёгкий старт</span>
            </button>
          )}
        </div>
      </form>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Фильтр задач"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg"
        >
          {(
            [
              { id: 'all', label: `Все (${tasks.length})` },
              { id: 'todo', label: `Осталось (${tasks.filter((t) => !t.completed).length})` },
              { id: 'done', label: `Сделано (${tasks.filter((t) => t.completed).length})` },
            ] as { id: TaskFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => onChangeFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Поиск по задачам..."
              aria-label="Поиск по задачам"
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Очистить поиск"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onChangeSort(sort === 'manual' ? 'shortest' : 'manual')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              sort === 'shortest'
                ? 'border-teal-600 bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-700'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {sort === 'shortest' ? 'Сначала короткие' : 'По порядку'}
          </button>
        </div>
      </div>

      {/* Inline Bulk-Delete Controls */}
      {tasks.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
          {confirmClearMode === 'none' ? (
            <>
              {tasks.some((t) => t.completed) && (
                <button
                  type="button"
                  onClick={() => setConfirmClearMode('done')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Удалить сделанные ({tasks.filter((t) => t.completed).length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmClearMode('all')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>Очистить список</span>
              </button>
            </>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200">
              <span>
                {confirmClearMode === 'done'
                  ? 'Удалить все выполненные задачи в этом списке?'
                  : 'Удалить все задачи в этом списке?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (confirmClearMode === 'done') onClearCompleted();
                  else onClearAll();
                  setConfirmClearMode('none');
                }}
                className="px-2.5 py-1 rounded-md bg-rose-600 text-white font-medium hover:bg-rose-700 transition-colors whitespace-nowrap"
              >
                Да, удалить
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearMode('none')}
                className="px-2 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Flat Task Container — Clearly Split into Remaining vs Completed */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {visibleTasks.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {searchQuery
                ? 'По этому запросу ничего не найдено'
                : filter === 'done'
                  ? 'Пока нет выполненных задач — отметьте первую, когда будете готовы'
                  : filter === 'todo'
                    ? 'Все задачи в этой теме уже выполнены'
                    : 'Список пока пуст'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Начните с самого простого шага на 5 минут — например, открыть нужный конспект или
              прочитать 2 страницы.
            </p>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Сбросить поиск
              </button>
            ) : (
              <button
                type="button"
                onClick={() => quickInputRef.current?.focus()}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800 transition-colors"
              >
                Записать первую задачу
              </button>
            )}
          </div>
        ) : (
          <div>
            {/* Remaining Section */}
            {remainingTasks.length > 0 && (
              <div>
                <div className="px-4 py-2.5 bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Осталось сделать
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {remainingTasks.length} ·{' '}
                    {remainingTasks.reduce((sum, t) => sum + t.estimatedMinutes, 0)} мин
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {remainingTasks.map(renderTaskRow)}
                </div>
              </div>
            )}

            {/* Completed Section */}
            {completedTasks.length > 0 && (
              <div className={remainingTasks.length > 0 ? 'border-t border-slate-200 dark:border-slate-800' : ''}>
                <div className="px-4 py-2.5 bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">
                    Уже сделано
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {completedTasks.length}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {completedTasks.map(renderTaskRow)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
