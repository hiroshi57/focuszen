export type TimerMode = 'focus' | 'short_break' | 'long_break';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  estimatedPomodoros: number;
  completedPomodoros: number;
  createdAt: string;
  completedAt?: string;
}

export interface Session {
  id: string;
  taskId: string | null;
  mode: TimerMode;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  completed: boolean;
}

export interface Settings {
  focusSec: number;
  shortBreakSec: number;
  longBreakSec: number;
  longBreakInterval: number;
  autoStartBreak: boolean;
  soundEnabled: boolean;
}

export interface AppState {
  tasks: Task[];
  sessions: Session[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  focusSec: 25 * 60,
  shortBreakSec: 5 * 60,
  longBreakSec: 15 * 60,
  longBreakInterval: 4,
  autoStartBreak: false,
  soundEnabled: true,
};

export const DEFAULT_STATE: AppState = {
  tasks: [],
  sessions: [],
  settings: DEFAULT_SETTINGS,
};
