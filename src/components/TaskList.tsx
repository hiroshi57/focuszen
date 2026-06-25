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
          className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm
                     focus:outline-none focus:ring-2 focus:ring-indigo-400 placeholder-gray-400"
        />
        <select
          value={est}
          onChange={e => setEst(Number(e.target.value))}
          className="px-2 py-2 rounded-xl border border-gray-200 dark:border-gray-700
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm
                     focus:outline-none focus:ring-2 focus:ring-indigo-400"
          title="見積もりポモドーロ数"
        >
          {[1,2,3,4,5,6,8].map(n => (
            <option key={n} value={n}>🍅×{n}</option>
          ))}
        </select>
        <button
          onClick={handleAdd}
          className="p-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* アクティブタスク */}
      <div className="flex flex-col gap-2">
        {active.length === 0 && (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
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
          <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600 dark:hover:text-gray-300 select-none">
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

  const statusColor: Record<TaskStatus, string> = {
    todo: 'text-gray-400',
    in_progress: 'text-indigo-500',
    done: 'text-green-500',
  };

  return (
    <div className="flex items-center gap-3 px-3 py-2.5 bg-white dark:bg-gray-800 rounded-xl
                    border border-gray-100 dark:border-gray-700 group hover:border-indigo-200 dark:hover:border-indigo-800 transition-all">
      <button
        onClick={() => onStatusChange(task.id, nextStatus[task.status])}
        className={`flex-shrink-0 transition-colors ${statusColor[task.status]} hover:scale-110`}
        title={STATUS_LABELS[task.status]}
      >
        {task.status === 'done' ? <Check className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
      </button>
      <span className={`flex-1 text-sm ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
        {task.title}
      </span>
      <span className="text-xs text-gray-400 flex-shrink-0">
        🍅 {task.completedPomodoros}/{task.estimatedPomodoros}
      </span>
      <button
        onClick={() => onDelete(task.id)}
        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all flex-shrink-0"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
