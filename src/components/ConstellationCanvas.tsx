import React, { useMemo } from 'react';
import { StudyList, StudyTask } from '../types/study';

interface ConstellationCanvasProps {
  tasks: StudyTask[];
  lists: StudyList[];
  focusedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  timerProgress: number; // 0 to 1
  isTimerRunning: boolean;
  lastCompletedTaskId: string | null;
  compact?: boolean;
}

interface NodePoint {
  task: StudyTask;
  x: number;
  y: number;
  color: string;
}

export const ConstellationCanvas: React.FC<ConstellationCanvasProps> = ({
  tasks,
  lists,
  focusedTaskId,
  onSelectTask,
  timerProgress,
  isTimerRunning,
  lastCompletedTaskId,
  compact = false,
}) => {
  const width = 440;
  const height = compact ? 210 : 270;
  const cx = width / 2;
  const cy = height / 2;

  const listColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    lists.forEach((l) => {
      map[l.id] = l.color;
    });
    return map;
  }, [lists]);

  // Deterministic organic spiral-constellation placement so nodes never jump when checking tasks
  const nodes: NodePoint[] = useMemo(() => {
    const visibleTasks = tasks.slice(0, 18);
    if (visibleTasks.length === 0) return [];

    return visibleTasks.map((task, idx) => {
      const goldenAngle = 2.3999632;
      const total = Math.max(visibleTasks.length, 4);
      const t = (idx + 0.65) / total;
      const radiusX = Math.sqrt(t) * (width * 0.37);
      const radiusY = Math.sqrt(t) * (height * 0.36);
      const angle = idx * goldenAngle - Math.PI / 3;

      return {
        task,
        x: cx + Math.cos(angle) * radiusX,
        y: cy + Math.sin(angle) * radiusY,
        color: listColorMap[task.listId] || '#0F766E',
      };
    });
  }, [tasks, listColorMap, cx, cy, width, height]);

  // Connect completed nodes into a clean constellation path
  const completedEdges = useMemo(() => {
    const doneNodes = nodes.filter((n) => n.task.completed);
    const edges: { x1: number; y1: number; x2: number; y2: number; id: string }[] = [];
    for (let i = 0; i < doneNodes.length - 1; i++) {
      edges.push({
        id: `${doneNodes[i].task.id}-${doneNodes[i + 1].task.id}`,
        x1: doneNodes[i].x,
        y1: doneNodes[i].y,
        x2: doneNodes[i + 1].x,
        y2: doneNodes[i + 1].y,
      });
    }
    return edges;
  }, [nodes]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const completionRatio = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const focusedNode = nodes.find((n) => n.task.id === focusedTaskId) || null;

  return (
    <div className="relative rounded-xl overflow-hidden bg-slate-900 dark:bg-slate-950 border border-slate-800 select-none">
      {/* Subtle header bar inside canvas */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-1 text-xs text-slate-400">
        <span className="font-medium text-slate-200">Карта созвездия задач</span>
        <span className="font-mono tabular-nums text-slate-300">
          {completedCount}/{totalCount} · {completionRatio}%
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block"
        role="img"
        aria-label={`Карта прогресса: выполнено ${completedCount} из ${totalCount} задач`}
      >
        <defs>
          <radialGradient id="focusAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="doneGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34D399" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle geometric coordinate rings */}
        <circle
          cx={cx}
          cy={cy}
          r={Math.min(width, height) * 0.22}
          fill="none"
          stroke="rgba(148, 163, 184, 0.08)"
          strokeWidth="1"
        />
        <circle
          cx={cx}
          cy={cy}
          r={Math.min(width, height) * 0.4}
          fill="none"
          stroke="rgba(148, 163, 184, 0.07)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Subtle guiding web between consecutive tasks */}
        {nodes.length > 1 &&
          nodes.slice(0, -1).map((node, i) => (
            <line
              key={`guide-${node.task.id}`}
              x1={node.x}
              y1={node.y}
              x2={nodes[i + 1].x}
              y2={nodes[i + 1].y}
              stroke="rgba(148, 163, 184, 0.08)"
              strokeWidth="1"
            />
          ))}

        {/* Illuminated constellation lines connecting completed tasks */}
        {completedEdges.map((edge) => (
          <line
            key={edge.id}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            stroke="#2DD4BF"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
        ))}

        {/* Focused task orbital progress indicator */}
        {focusedNode && (
          <g>
            <circle cx={focusedNode.x} cy={focusedNode.y} r="30" fill="url(#focusAura)" />
            <circle
              cx={focusedNode.x}
              cy={focusedNode.y}
              r="18"
              fill="none"
              stroke="rgba(45, 212, 191, 0.22)"
              strokeWidth="2"
            />
            <circle
              cx={focusedNode.x}
              cy={focusedNode.y}
              r="18"
              fill="none"
              stroke={isTimerRunning ? '#2DD4BF' : '#94A3B8'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 18}
              strokeDashoffset={2 * Math.PI * 18 * (1 - Math.max(0.03, timerProgress))}
              transform={`rotate(-90 ${focusedNode.x} ${focusedNode.y})`}
              className="transition-[stroke-dashoffset] duration-300"
            />
          </g>
        )}

        {/* Task Nodes */}
        {nodes.map((node) => {
          const isDone = node.task.completed;
          const isFocused = node.task.id === focusedTaskId;
          const isJustCompleted = node.task.id === lastCompletedTaskId && isDone;

          return (
            <g
              key={node.task.id}
              onClick={() => onSelectTask(node.task.id)}
              className="cursor-pointer group"
              role="button"
              tabIndex={0}
              aria-label={`Выбрать задачу: ${node.task.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectTask(node.task.id);
                }
              }}
            >
              <title>
                {node.task.title} ({isDone ? 'сделано' : `${node.task.estimatedMinutes} мин`})
              </title>

              {isDone && <circle cx={node.x} cy={node.y} r="15" fill="url(#doneGlow)" />}

              {isJustCompleted && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="10"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2"
                  style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                  className="animate-constellation-ripple"
                />
              )}

              {/* Generous invisible hit area */}
              <circle cx={node.x} cy={node.y} r="16" fill="transparent" />

              {isDone ? (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isFocused ? 6.5 : 5.5}
                  fill="#34D399"
                  stroke="#ECFDF5"
                  strokeWidth="1.5"
                />
              ) : (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isFocused ? 6.5 : 5}
                  fill={isFocused ? '#0F766E' : '#1E293B'}
                  stroke={isFocused ? '#5EEAD4' : node.color}
                  strokeWidth={isFocused ? '2.2' : '1.75'}
                />
              )}
            </g>
          );
        })}

        {nodes.length === 0 && (
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            fill="#64748B"
            fontSize="13"
            fontFamily="IBM Plex Sans, sans-serif"
          >
            Добавьте первую задачу — здесь появится карта прогресса
          </text>
        )}
      </svg>

      {/* Bottom caption */}
      <div className="px-4 pb-3 pt-1 flex items-center justify-between gap-3 text-xs text-slate-400">
        <span className="truncate">
          {focusedNode
            ? `В фокусе: ${focusedNode.task.title}`
            : 'Нажмите на любую точку, чтобы взять задачу в фокус'}
        </span>
      </div>
    </div>
  );
};
