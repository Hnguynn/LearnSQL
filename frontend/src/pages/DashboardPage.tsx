import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Circle,
  Flame,
  HelpCircle,
  RotateCcw,
  Target,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api';
import type { DashboardData } from '../types';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { MasteryBadge } from '../components/Badges';

export function DashboardPage({ onDataRefresh }: { onDataRefresh?: (data: DashboardData) => void }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<DashboardData>('/dashboard')
      .then((res) => {
        setData(res);
        if (onDataRefresh) onDataRefresh(res);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu'))
      .finally(() => setLoading(false));
  }, [onDataRefresh]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Đang tải Dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
        {error ?? 'Không thể tải dữ liệu Dashboard.'}
      </div>
    );
  }

  const { metrics, today, heatmap, weekly_performance, topic_mastery } = data;
  const pct = Math.round((today.completed_tasks / today.total_tasks) * 100);
  const highestMilestone =
    metrics.milestones_reached.length > 0
      ? metrics.milestones_reached[metrics.milestones_reached.length - 1]
      : null;

  const kpis = [
    {
      label: 'Current Streak',
      value: `${metrics.current_streak} ngày`,
      icon: Flame,
      accent: 'text-amber-500 bg-amber-500/10',
    },
    {
      label: 'Longest Streak',
      value: `${metrics.longest_streak} ngày`,
      icon: Trophy,
      accent: 'text-indigo-500 bg-indigo-500/10',
    },
    {
      label: 'Total Study Days',
      value: `${metrics.total_study_days} ngày`,
      icon: CalendarDays,
      accent: 'text-blue-500 bg-blue-500/10',
    },
    {
      label: 'Total Questions',
      value: String(metrics.total_questions),
      icon: HelpCircle,
      accent: 'text-sky-500 bg-sky-500/10',
    },
    {
      label: 'Accuracy',
      value: `${metrics.accuracy}%`,
      icon: Target,
      accent: 'text-emerald-500 bg-emerald-500/10',
    },
    {
      label: 'Mastered Topics',
      value: `${metrics.mastered_topics}/${metrics.total_topics}`,
      icon: Award,
      accent: 'text-purple-500 bg-purple-500/10',
    },
  ];

  const todayTasks = [
    { label: `Kiến thức 1: ${today.lesson1_title}`, done: today.lesson1_done },
    { label: `Kiến thức 2: ${today.lesson2_title}`, done: today.lesson2_done },
    { label: `Câu hỏi 1: ${today.question1_title}`, done: today.question1_done },
    { label: `Câu hỏi 2: ${today.question2_title}`, done: today.question2_done },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Xin chào, {data.profile.display_name}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Hôm nay ({today.study_date}) · Lộ trình Ngày {today.day_number} · Hoàn thành 4 nhiệm vụ để giữ chuỗi Streak!
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {metrics.due_reviews > 0 && (
            <Link
              to="/review"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
            >
              <RotateCcw className="h-4 w-4" />
              Ôn tập ngay ({metrics.due_reviews})
            </Link>
          )}
          <Link
            to="/daily"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {today.is_completed ? 'Xem lại bài hôm nay' : 'Học hôm nay'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Milestone banner */}
      {highestMilestone && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <Trophy className="h-5 w-5 shrink-0 text-amber-500" />
          <span>
            Chúc mừng! Bạn đã đạt cột mốc <strong>{highestMilestone} ngày học liên tục</strong>! Hãy tiếp tục duy trì kỷ luật nhé.
          </span>
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className={`mb-3 inline-flex rounded-xl p-2 ${kpi.accent}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">{kpi.value}</div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* Today's Progress + Weekly Performance */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Tiến độ hôm nay
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  today.is_completed
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                }`}
              >
                {today.completed_tasks}/{today.total_tasks} nhiệm vụ
              </span>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{today.is_completed ? 'Đã hoàn thành ngày học!' : 'Đang thực hiện'}</span>
                <span className="font-semibold">{pct}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    today.is_completed ? 'bg-emerald-500' : 'bg-blue-600'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {todayTasks.map((task, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                    task.done
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300'
                  }`}
                >
                  {task.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span className="truncate">{task.label}</span>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/daily"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {today.is_completed ? 'Xem lại bài học hôm nay' : 'Tiếp tục học hôm nay'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Weekly Performance Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Weekly Performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Số câu trả lời đúng và sai trong 7 ngày gần nhất
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly_performance}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="correct" name="Đúng" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="wrong" name="Sai" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Study Activity Heatmap */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Study Activity Heatmap
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mỗi ô biểu thị một ngày học. Viền xanh lá đánh dấu ngày hoàn thành đủ cả 4 nhiệm vụ.
          </p>
        </div>
        <ActivityHeatmap data={heatmap} />
      </div>

      {/* Topic Mastery */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Topic Mastery (18 chủ đề SQL)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cấp độ thành thạo được tính dựa trên kết quả thực hành và ôn tập lặp lại (Spaced Repetition).
            </p>
          </div>
          <Link to="/stats" className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Xem chi tiết
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {topic_mastery.map((topic) => (
            <div
              key={topic.id}
              className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {topic.name}
                </span>
                <MasteryBadge level={topic.mastery_level} />
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${topic.mastery_score}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Bài học: {topic.completed_lessons ?? 0}/{topic.total_lessons ?? 0}
                </span>
                <span>{Math.round(topic.mastery_score)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
