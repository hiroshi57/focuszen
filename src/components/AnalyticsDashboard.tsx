import type { Session, Task } from '../types';

interface Props {
  sessions: Session[];
  tasks: Task[];
}

function getTodaySessions(sessions: Session[]) {
  const today = new Date().toDateString();
  return sessions.filter(s => new Date(s.startedAt).toDateString() === today && s.mode === 'focus' && s.completed);
}

function getWeekSessions(sessions: Session[]) {
  const now = Date.now();
  const week = 7 * 24 * 60 * 60 * 1000;
  return sessions.filter(s => now - new Date(s.startedAt).getTime() < week && s.mode === 'focus' && s.completed);
}

function getDailyData(sessions: Session[]) {
  const map: Record<string, number> = {};
  const now = Date.now();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    const key = d.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' });
    map[key] = 0;
  }
  sessions.filter(s => s.mode === 'focus' && s.completed && now - new Date(s.startedAt).getTime() < 7 * 86400000)
    .forEach(s => {
      const key = new Date(s.startedAt).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' });
      if (key in map) map[key]++;
    });
  return Object.entries(map);
}

export default function AnalyticsDashboard({ sessions, tasks }: Props) {
  const todaySessions = getTodaySessions(sessions);
  const weekSessions = getWeekSessions(sessions);
  const dailyData = getDailyData(sessions);
  const maxVal = Math.max(...dailyData.map(([, v]) => v), 1);

  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const totalFocusMin = Math.round(weekSessions.reduce((acc, s) => acc + s.durationSec, 0) / 60);
  const avgPerDay = weekSessions.length > 0 ? (weekSessions.length / 7).toFixed(1) : '0';

  return (
    <div className="flex flex-col gap-5">
      {/* KPIカード */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="今日の集中" value={`${todaySessions.length}`} unit="セッション" color="indigo" emoji="🍅" />
        <StatCard label="今日の時間" value={`${Math.round(todaySessions.reduce((a, s) => a + s.durationSec, 0) / 60)}`} unit="分" color="purple" emoji="⏱" />
        <StatCard label="今週の集中" value={`${weekSessions.length}`} unit="セッション" color="teal" emoji="📈" />
        <StatCard label="完了タスク" value={`${doneTasks}`} unit="件" color="green" emoji="✅" />
      </div>

      {/* 週次棒グラフ */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">過去7日間の集中セッション</p>
        <div className="flex items-end gap-2 h-24">
          {dailyData.map(([label, val]) => (
            <div key={label} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full relative flex items-end justify-center" style={{ height: '80px' }}>
                <div
                  className="w-full bg-gradient-to-t from-indigo-500 to-purple-400 rounded-t-md transition-all duration-500"
                  style={{ height: `${(val / maxVal) * 100}%`, minHeight: val > 0 ? '4px' : '0' }}
                />
              </div>
              <span className="text-[10px] text-gray-400">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* サマリー */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">週次サマリー</p>
        <div className="space-y-2">
          <SummaryRow label="合計集中時間" value={`${totalFocusMin}分`} />
          <SummaryRow label="1日平均セッション" value={`${avgPerDay}回`} />
          <SummaryRow label="完了タスク率" value={tasks.length > 0 ? `${Math.round(doneTasks / tasks.length * 100)}%` : '—'} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, unit, color, emoji }: {
  label: string; value: string; unit: string; color: string; emoji: string;
}) {
  const colors: Record<string, string> = {
    indigo: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    teal: 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
  };
  return (
    <div className={`rounded-2xl p-3 ${colors[color]}`}>
      <p className="text-xs opacity-70 mb-1">{emoji} {label}</p>
      <p className="text-2xl font-bold">{value} <span className="text-sm font-normal opacity-70">{unit}</span></p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className="font-medium text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}
