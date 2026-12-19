import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api';
import type { HeatmapCell, MasteryLevel, WeeklyPerfPoint } from '../types';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { MasteryBadge } from '../components/Badges';

interface StatsData {
  overview: {
    current_streak: number;
    longest_streak: number;
    total_study_days: number;
    total_questions_answered: number;
    total_correct: number;
    accuracy: number;
  };
  heatmap: HeatmapCell[];
  weekly_performance: WeeklyPerfPoint[];
  mastery_distribution: { level: MasteryLevel; count: number }[];
  topic_breakdown: {
    id: number;
    name: string;
    mastery_level: MasteryLevel;
    mastery_score: number;
    total_questions: number;
    attempted_questions: number;
    total_attempts: number;
    correct_attempts: number;
    accuracy: number;
  }[];
  recent_answers: {
    id: number;
    question_id: number;
    title: string;
    topic_name: string;
    is_correct: number;
    context: string;
    execution_ms: number;
    created_at: string;
  }[];
}

const LEVEL_COLORS: Record<MasteryLevel, string> = {
  Beginner: '#64748b',
  Learning: '#0ea5e9',
  Developing: '#f59e0b',
  Proficient: '#6366f1',
  Mastered: '#10b981',
};

export function StatsPage() {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<StatsData>('/stats')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Đang tải thống kê chi tiết...
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Thống kê & Đánh giá năng lực SQL
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Theo dõi độ chính xác, phân bố 5 cấp độ thành thạo và lịch sử luyện tập toàn diện.
        </p>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Tổng lượt trả lời</div>
          <div className="mt-1 text-2xl font-bold">{data.overview.total_questions_answered}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Số lượt đúng</div>
          <div className="mt-1 text-2xl font-bold text-emerald-500">{data.overview.total_correct}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Độ chính xác trung bình</div>
          <div className="mt-1 text-2xl font-bold text-blue-500">{data.overview.accuracy}%</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Chuỗi dài nhất</div>
          <div className="mt-1 text-2xl font-bold text-amber-500">{data.overview.longest_streak} ngày</div>
        </div>
      </div>

      {/* Mastery distribution chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-bold">Phân bố cấp độ thành thạo (18 chủ đề)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.mastery_distribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="level" tick={{ fontSize: 12, fill: '#94a3b8' }} />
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
              <Bar dataKey="count" name="Số chủ đề" radius={[8, 8, 0, 0]}>
                {data.mastery_distribution.map((entry) => (
                  <Cell key={entry.level} fill={LEVEL_COLORS[entry.level]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Heatmap 180 days */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-bold">Lịch hoạt động 180 ngày gần nhất</h2>
        <ActivityHeatmap data={data.heatmap} />
      </div>

      {/* Topic breakdown table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold">Chi tiết theo từng chủ đề</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Chủ đề</th>
                <th className="px-4 py-3">Cấp độ</th>
                <th className="px-4 py-3">Tiến độ</th>
                <th className="px-4 py-3">Câu đã làm</th>
                <th className="px-4 py-3">Độ chính xác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {data.topic_breakdown.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3">
                    <MasteryBadge level={t.mastery_level} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${t.mastery_score}%` }} />
                      </div>
                      <span className="text-xs text-slate-500">{Math.round(t.mastery_score)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {t.attempted_questions}/{t.total_questions}
                  </td>
                  <td className="px-4 py-3 font-semibold">{t.accuracy}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent answers */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold">Lịch sử trả lời gần nhất</h2>
        </div>
        {data.recent_answers.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">Chưa có lịch sử làm bài.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3">Câu hỏi</th>
                  <th className="px-4 py-3">Chủ đề</th>
                  <th className="px-4 py-3">Ngữ cảnh</th>
                  <th className="px-4 py-3">Kết quả</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {data.recent_answers.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-slate-500">{a.created_at}</td>
                    <td className="px-4 py-2.5 font-medium">{a.title}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-500">{a.topic_name}</td>
                    <td className="px-4 py-2.5 text-xs capitalize text-slate-500">{a.context}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                          a.is_correct
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                        }`}
                      >
                        {a.is_correct ? 'Đúng' : 'Sai'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
