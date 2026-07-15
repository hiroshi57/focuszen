import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import type { TimerMode, Task, Session, Settings } from '../types';

interface Props {
  tasks: Task[];
  settings: Settings;
  onSessionComplete: (session: Session) => void;
  onTaskUpdate: (taskId: string, completedPomodoros: number) => void;
}

const MODE_LABELS: Record<TimerMode, string> = {
  focus: '集中',
  short_break: '小休憩',
  long_break: '長休憩',
};

const MODE_COLORS: Record<TimerMode, string> = {
  focus: 'from-indigo-500 to-purple-600',
  short_break: 'from-teal-400 to-green-500',
  long_break: 'from-blue-400 to-cyan-500',
};

export default function PomodoroTimer({ tasks, settings, onSessionComplete, onTaskUpdate }: Props) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [running, setRunning] = useState(false);
  const [completedFocus, setCompletedFocus] = useState(0);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const startedAtRef = useRef<string | null>(null);
  const modeRef = useRef<TimerMode>('focus');

  const getTotalSec = useCallback((m: TimerMode) =>
    m === 'focus' ? settings.focusSec
    : m === 'short_break' ? settings.shortBreakSec
    : settings.longBreakSec,
  [settings]);

  const totalSec = getTotalSec(mode);
  const [timeLeft, setTimeLeft] = useState(totalSec);

  const switchMode = useCallback((nextMode: TimerMode) => {
    modeRef.current = nextMode;
    setMode(nextMode);
    setTimeLeft(getTotalSec(nextMode));
    setRunning(false);
  }, [getTotalSec]);

  const handleComplete = useCallback(() => {
    const currentMode = modeRef.current;
    const currentTotalSec = getTotalSec(currentMode);
    const session: Session = {
      id: `s-${Date.now()}`,
      taskId: selectedTaskId,
      mode: currentMode,
      startedAt: startedAtRef.current ?? new Date().toISOString(),
      endedAt: new Date().toISOString(),
      durationSec: currentTotalSec,
      completed: true,
    };
    onSessionComplete(session);

    if (currentMode === 'focus') {
      setCompletedFocus(prev => {
        const next = prev + 1;
        if (selectedTaskId) onTaskUpdate(selectedTaskId, 1);
        const nextMode: TimerMode = next % settings.longBreakInterval === 0 ? 'long_break' : 'short_break';
        modeRef.current = nextMode;
        setMode(nextMode);
        setTimeLeft(getTotalSec(nextMode));
        setRunning(settings.autoStartBreak);
        return next;
      });
    } else {
      switchMode('focus');
    }
  }, [selectedTaskId, settings, onSessionComplete, onTaskUpdate, getTotalSec, switchMode]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { handleComplete(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, handleComplete]);

  const handleStart = () => {
    if (!running) startedAtRef.current = new Date().toISOString();
    setRunning(r => !r);
  };

  const handleReset = () => switchMode(mode);

  const handleSkip = () => {
    const nextMode: TimerMode = mode === 'focus'
      ? ((completedFocus + 1) % settings.longBreakInterval === 0 ? 'long_break' : 'short_break')
      : 'focus';
    switchMode(nextMode);
  };

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');
  const progress = ((totalSec - timeLeft) / totalSec) * 100;
  const circumference = 2 * Math.PI * 120;

  const activeTasks = tasks.filter(t => t.status !== 'done');

  return (
    <div className="flex flex-col items-center gap-6">
      {/* モード切替 */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 shadow-inner">
        {(['focus', 'short_break', 'long_break'] as TimerMode[]).map(m => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              mode === m
                ? 'bg-white dark:bg-gray-700 shadow-md text-gray-900 dark:text-white scale-[1.03]'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-gray-700/50'
            }`}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      {/* タイマーサークル */}
      <div className="relative w-72 h-72 max-w-full">
        {running && (
          <div className={`absolute inset-4 rounded-full bg-gradient-to-br ${MODE_COLORS[mode]} opacity-10 blur-2xl animate-pulse`} />
        )}
        <svg className="w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 280 280">
          <circle cx="140" cy="140" r="120" fill="none" stroke="currentColor"
            className="text-gray-200 dark:text-gray-700" strokeWidth="12" />
          <circle cx="140" cy="140" r="120" fill="none"
            stroke="url(#timerGrad)" strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress / 100)}
            className="transition-all duration-1000" />
          <defs>
            <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={mode === 'focus' ? '#6366f1' : mode === 'short_break' ? '#14b8a6' : '#3b82f6'} />
              <stop offset="100%" stopColor={mode === 'focus' ? '#a855f7' : mode === 'short_break' ? '#22c55e' : '#06b6d4'} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-6xl font-bold bg-gradient-to-r ${MODE_COLORS[mode]} bg-clip-text text-transparent tabular-nums ${running ? 'animate-pulse' : ''}`}>
            {mm}:{ss}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium flex items-center gap-1.5">
            {running && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
            {MODE_LABELS[mode]}{running ? '中…' : ''}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
            🍅 {completedFocus} セッション完了
          </span>
        </div>
      </div>

      {/* コントロール */}
      <div className="flex items-center gap-5">
        <button onClick={handleReset}
          aria-label="リセット"
          title="リセット"
          className="p-3.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800
                     active:scale-90 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
          <RotateCcw className="w-5 h-5" />
        </button>
        <button onClick={handleStart}
          aria-label={running ? 'タイマーを一時停止' : 'タイマーを開始'}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-200
                     bg-gradient-to-br ${MODE_COLORS[mode]} hover:scale-105 hover:shadow-2xl active:scale-95
                     ring-4 ring-white/40 dark:ring-white/10
                     focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 dark:focus-visible:ring-indigo-500
                     ${running ? 'animate-pulse' : ''}`}>
          {running ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
        </button>
        <button onClick={handleSkip}
          aria-label="次のセッションへスキップ"
          title="スキップ"
          className="p-3.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800
                     active:scale-90 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* タスク選択 */}
      <div className="w-full max-w-sm">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 block">今取り組むタスク</label>
        <select
          value={selectedTaskId ?? ''}
          onChange={e => setSelectedTaskId(e.target.value || null)}
          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm shadow-sm
                     hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors
                     focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400"
        >
          <option value="">タスクを選択（任意）</option>
          {activeTasks.map(t => (
            <option key={t.id} value={t.id}>
              🍅×{t.completedPomodoros}/{t.estimatedPomodoros} {t.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
