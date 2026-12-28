import React, { useState } from 'react';
import {
  CheckSquare,
  Crosshair,
  BarChart3,
  Plus,
  Trash2,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Folder,
  X,
  Sparkles,
} from 'lucide-react';
import { AmbientSoundType, NavView, StudyList, StudyTask } from '../types/study';
import { LIST_COLORS } from '../data/initialData';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  lists: StudyList[];
  tasks: StudyTask[];
  selectedListId: string; // 'all' or list id
  onSelectList: (listId: string) => void;
  onAddList: (name: string, color: string) => void;
  onDeleteList: (listId: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  ambientSound: AmbientSoundType;
  onQuickToggleSound: () => void;
  availableWishes: number;
  isFocusSprintActive?: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  lists,
  tasks,
  selectedListId,
  onSelectList,
  onAddList,
  onDeleteList,
  isDark,
  onToggleTheme,
  ambientSound,
  onQuickToggleSound,
  availableWishes,
  isFocusSprintActive = false,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [selectedColor, setSelectedColor] = useState(LIST_COLORS[0]);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onAddList(trimmed, selectedColor);
    setNewListName('');
    setSelectedColor(LIST_COLORS[(lists.length + 1) % LIST_COLORS.length]);
    setIsAddingList(false);
  };

  const totalCompleted = tasks.filter((t) => t.completed).length;

  const allNavItems: { id: NavView; label: string; icon: React.ReactNode; meta?: string }[] = [
    { id: 'tasks', label: 'Список и фокус', icon: <CheckSquare className="w-4 h-4 shrink-0" /> },
    { id: 'focus', label: 'Глубокий фокус', icon: <Crosshair className="w-4 h-4 shrink-0" /> },
    {
      id: 'gacha',
      label: 'Молитвы',
      icon: <Sparkles className="w-4 h-4 shrink-0" />,
      meta: availableWishes > 0 ? String(availableWishes) : undefined,
    },
    { id: 'progress', label: 'Прогресс', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
  ];
  const navItems = isFocusSprintActive
    ? allNavItems.filter((item) => item.id !== 'gacha')
    : allNavItems;

  const content = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('tasks');
            onCloseMobile();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 rounded"
        >
          Импульс
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Закрыть меню"
          className="lg:hidden p-2 -mr-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Основная навигация" className="px-3 pt-4 pb-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                isActive
                  ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {item.icon}
              <span className="flex-1 text-left truncate">{item.label}</span>
              {item.meta && (
                <span className="font-mono text-xs tabular-nums text-amber-700 dark:text-amber-300 font-semibold shrink-0">
                  {item.meta}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mx-5 border-t border-slate-200 dark:border-slate-800" />

      {/* Study Lists */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="flex items-center justify-between px-3 mb-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Темы изучения
          </span>
          <button
            type="button"
            onClick={() => setIsAddingList((prev) => !prev)}
            aria-label="Добавить тему"
            title="Добавить тему"
            className="p-1 text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300 rounded transition-colors focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {isAddingList && (
          <form onSubmit={handleCreateList} className="px-2 mb-3 space-y-2">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="Название темы..."
              autoFocus
              maxLength={40}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {LIST_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    aria-label="Выбрать цвет темы"
                    className={`w-5 h-5 rounded-md transition-transform ${
                      selectedColor === color ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-slate-100 dark:ring-offset-slate-900 scale-105' : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingList(false);
                    setNewListName('');
                  }}
                  className="px-2 py-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-1 text-xs font-medium bg-teal-700 text-white rounded-md hover:bg-teal-800 transition-colors"
                >
                  Создать
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => {
              onSelectList('all');
              if (activeView !== 'tasks') onSelectView('tasks');
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors focus-visible:outline-2 focus-visible:outline-teal-600 ${
              selectedListId === 'all' && activeView === 'tasks'
                ? 'bg-slate-100 text-slate-900 font-medium dark:bg-slate-800 dark:text-slate-50'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
            }`}
          >
            <span className="truncate">Все задачи</span>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {totalCompleted}/{tasks.length}
            </span>
          </button>

          {lists.map((list) => {
            const listTasks = tasks.filter((t) => t.listId === list.id);
            const doneCount = listTasks.filter((t) => t.completed).length;
            const isSelected = selectedListId === list.id && activeView === 'tasks';

            return (
              <div
                key={list.id}
                className={`group flex items-center justify-between gap-1 rounded-lg transition-colors ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectList(list.id);
                    if (activeView !== 'tasks') onSelectView('tasks');
                    onCloseMobile();
                  }}
                  className={`flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2 text-sm text-left focus-visible:outline-2 focus-visible:outline-teal-600 rounded-lg ${
                    isSelected
                      ? 'text-slate-900 font-medium dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Folder className="w-4 h-4 shrink-0" style={{ color: list.color }} />
                  <span className="truncate">{list.name}</span>
                </button>
                <div className="flex items-center gap-1 pr-2 shrink-0">
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {doneCount}/{listTasks.length}
                  </span>
                  {lists.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteList(list.id)}
                      aria-label={`Удалить тему ${list.name}`}
                      title="Удалить тему"
                      className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Utility Bar */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        <PWAInstallButton />

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onQuickToggleSound}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {ambientSound === 'off' ? (
              <>
                <VolumeX className="w-4 h-4 shrink-0" />
                <span>Звук выкл</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <span>Фон играет</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={isDark ? 'Светлая тема' : 'Тёмная тема'}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{content}</aside>
        </div>
      )}
    </>
  );
};
