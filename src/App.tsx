import { useState, useCallback } from 'react';
import { Moon, Sun, Timer, ListTodo, BarChart2 } from 'lucide-react';
import PomodoroTimer from './components/PomodoroTimer';
import TaskList from './components/TaskList';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { loadState, saveState } from './lib/storage';
import type { AppState, Task, Session, TaskStatus } from './types';

type Tab = 'timer' | 'tasks' | 'analytics';

const TAB_ICONS = { timer: Timer, tasks: ListTodo, analytics: BarChart2 };
const TAB_LABELS: Record<Tab, string> = { timer: 'タイマー', tasks: 'タスク', analytics: '分析' };

export default function App() {
  const [darkMode, setDarkMode] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [tab, setTab] = useState<Tab>('timer');
  const [state, setState] = useState<AppState>(() => loadState());

  const update = useCallback((next: AppState) => {
    setState(next);
    saveState(next);
  }, []);

  const handleAddTask = (title: string, estimatedPomodoros: number) => {
    const task: Task = {
      id: `t-${Date.now()}`,
      title,
      status: 'todo',
      estimatedPomodoros,
      completedPomodoros: 0,
      createdAt: new Date().toISOString(),
    };
    update({ ...state, tasks: [...state.tasks, task] });
  };

  const handleStatusChange = (id: string, status: TaskStatus) => {
    update({
      ...state,
      tasks: state.tasks.map(t => t.id === id
        ? { ...t, status, completedAt: status === 'done' ? new Date().toISOString() : undefined }
        : t),
    });
  };

  const handleDeleteTask = (id: string) => {
    update({ ...state, tasks: state.tasks.filter(t => t.id !== id) });
  };

  const handleSessionComplete = (session: Session) => {
    update({ ...state, sessions: [...state.sessions, session] });
  };

  const handleTaskUpdate = (taskId: string, add: number) => {
    update({
      ...state,
      tasks: state.tasks.map(t => t.id === taskId
        ? { ...t, completedPomodoros: t.completedPomodoros + add }
        : t),
    });
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
        {/* ヘッダー */}
        <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🍅</span>
              <span className="text-lg font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
                FocusZen
              </span>
            </div>
            <button
              onClick={() => setDarkMode(d => !d)}
              aria-label={darkMode ? 'ライトモードに切り替え' : 'ダークモードに切り替え'}
              className="p-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800
                         hover:text-indigo-600 dark:hover:text-indigo-400 active:scale-95 transition-all
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2
                         dark:focus-visible:ring-offset-gray-900"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* コンテンツ */}
        <main className="max-w-lg mx-auto px-4 py-6 sm:py-8">
          {tab === 'timer' && (
            <PomodoroTimer
              tasks={state.tasks}
              settings={state.settings}
              onSessionComplete={handleSessionComplete}
              onTaskUpdate={handleTaskUpdate}
            />
          )}
          {tab === 'tasks' && (
            <TaskList
              tasks={state.tasks}
              onAdd={handleAddTask}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
          )}
          {tab === 'analytics' && (
            <AnalyticsDashboard sessions={state.sessions} tasks={state.tasks} />
          )}
        </main>

        {/* ボトムナビ */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
          <div className="max-w-lg mx-auto flex px-2 py-1.5">
            {(['timer', 'tasks', 'analytics'] as Tab[]).map(t => {
              const Icon = TAB_ICONS[t];
              const isActive = tab === t;
              return (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex-1 flex flex-col items-center gap-1 py-2.5 min-h-[56px] rounded-xl text-xs font-medium
                             transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10'
                      : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
                  {TAB_LABELS[t]}
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* ボトムナビ分のパディング */}
        <div className="h-20" />
      </div>
    </div>
  );
}
