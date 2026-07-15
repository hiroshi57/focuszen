import { useState } from 'react';
import { Plus, Check, Trash2, Circle } from 'lucide-react';
import type { Task, TaskStatus } from '../types';

interface Props {
  tasks: Task[];
  onAdd: (title: string, estimatedPomodoros: number) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: '未着手',
  in_progress: '進行中',
  done: '完了',
};

export default function TaskList({ tasks, onAdd, onStatusChange, onDelete }: Props) {
  const [title, setTitle] = useState('');
  const [est, setEst] = useState(2);

  const handleAdd = () => {
    const t = title.trim();
    if (!t) return;
    onAdd(t, est);
    setTitle('');
    setEst(2);
  };

  const active = tasks.filter(t => t.status !== 'done');
  const done = tasks.filter(t => t.status === 'done');

  return (
    <div className="flex flex-col gap-4">
      {/* 追加フォーム */}
      <div className="flex gap-2">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="タスクを追加..."
          className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm shadow-sm
                     hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors
                     focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 placeholder-gray-400"
        />
        <select
          value={est}
          onChange={e => setEst(Number(e.target.value))}
          className="px-2 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm shadow-sm
                     hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors
                     focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400"
          title="見積もりポモドーロ数"
        >
          {[1,2,3,4,5,6,8].map(n => (
            <option key={n} value={n}>🍅×{n}</option>
          ))}
        </select>
        <button
          onClick={handleAdd}
          aria-label="タスクを追加"
          className="flex items-center justify-center w-11 h-11 shrink-0 rounded-xl text-white font-semibold
                     bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md shadow-indigo-500/30
                     hover:shadow-lg hover:shadow-indigo-500/40 hover:scale-105 active:scale-95
                     transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2
                     dark:focus-visible:ring-offset-gray-950"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* アクティブタスク */}
      <div className="flex flex-col gap-2">
        {active.length === 0 && (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8 border border-dashed border-gray-200 dark:border-gray-800 rounded-xl">
            タスクを追加して集中しましょう 🍅
          </p>
        )}
        {active.map(task => (
          <TaskRow key={task.id} task={task} onStatusChange={onStatusChange} onDelete={onDelete} />
        ))}
      </div>

      {/* 完了タスク */}
      {done.length > 0 && (
        <details className="group">
          <summary className="text-xs font-medium text-gray-400 cursor-pointer hover:text-gray-600 dark:hover:text-gray-300
                              select-none py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded">
            完了済み ({done.length})
          </summary>
          <div className="flex flex-col gap-2 mt-2 opacity-60">
            {done.map(task => (
              <TaskRow key={task.id} task={task} onStatusChange={onStatusChange} onDelete={onDelete} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function TaskRow({ task, onStatusChange, onDelete }: {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}) {
  const nextStatus: Record<TaskStatus, TaskStatus> = {
    todo: 'in_progress',
    in_progress: 'done',
    done: 'todo',
  };

  const statusRingColor: Record<TaskStatus, string> = {
    todo: 'border-gray-300 dark:border-gray-600 text-transparent hover:border-indigo-400',
    in_progress: 'border-indigo-500 bg-indigo-500 text-white',
    done: 'border-green-500 bg-green-500 text-white',
  };

  const badgeColor = task.status === 'in_progress'
    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
    : 'bg-gray-50 dark:bg-gray-700/50 text-gray-400 dark:text-gray-500';

  return (
    <div className="flex items-center gap-3 px-3 py-3 bg-white dark:bg-gray-800 rounded-xl
                    border border-gray-100 dark:border-gray-700 group hover:border-indigo-200 dark:hover:border-indigo-800
                    hover:shadow-sm transition-all">
      <button
        onClick={() => onStatusChange(task.id, nextStatus[task.status])}
        aria-label={`ステータスを変更（現在: ${STATUS_LABELS[task.status]}）`}
        className={`flex items-center justify-center flex-shrink-0 w-7 h-7 rounded-full border-2 transition-all
                   hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400
                   ${statusRingColor[task.status]}`}
        title={STATUS_LABELS[task.status]}
      >
        {task.status === 'done'
          ? <Check className="w-4 h-4" />
          : task.status === 'in_progress'
            ? <span className="w-2 h-2 rounded-full bg-white" />
            : <Circle className="w-4 h-4 opacity-0" />}
      </button>
      <span className={`flex-1 text-sm min-w-0 break-words ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
        {task.title}
      </span>
      <span className={`text-xs font-medium flex-shrink-0 px-2 py-1 rounded-lg ${badgeColor}`}>
        🍅 {task.completedPomodoros}/{task.estimatedPomodoros}
      </span>
      <button
        onClick={() => onDelete(task.id)}
        aria-label="タスクを削除"
        className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0
                   opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-gray-300 hover:text-red-500
                   hover:bg-red-50 dark:hover:bg-red-900/20 active:scale-90 transition-all
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
