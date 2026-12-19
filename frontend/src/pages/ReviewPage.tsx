import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { api } from '../api';
import type { QuestionDetail, ReviewItem, ReviewSummary } from '../types';
import { DifficultyBadge, SourceBadge } from '../components/Badges';
import { QuestionRunner } from '../components/QuestionRunner';

type Category = 'wrong' | 'due_today' | 'not_mastered' | 'mastered';

export function ReviewPage({ theme }: { theme: 'dark' | 'light' }) {
  const [category, setCategory] = useState<Category>('due_today');
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeQueue, setActiveQueue] = useState<ReviewItem[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState<QuestionDetail | null>(null);

  const load = (cat: Category = category) => {
    setLoading(true);
    api
      .get<{ summary: ReviewSummary; items: ReviewItem[] }>(`/review/items?category=${cat}`)
      .then((res) => {
        setSummary(res.summary);
        setItems(res.items);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const startReviewSession = async (queue: ReviewItem[], startIdx = 0) => {
    if (queue.length === 0) return;
    setActiveQueue(queue);
    setActiveIndex(startIdx);
    const detail = await api.get<QuestionDetail>(`/questions/${queue[startIdx].question_id}`);
    setActiveQuestion(detail);
  };

  const goToNext = async () => {
    if (!activeQueue) return;
    const nextIdx = activeIndex + 1;
    if (nextIdx >= activeQueue.length) {
      setActiveQueue(null);
      setActiveQuestion(null);
      load(category);
      return;
    }
    setActiveIndex(nextIdx);
    const detail = await api.get<QuestionDetail>(`/questions/${activeQueue[nextIdx].question_id}`);
    setActiveQuestion(detail);
  };

  if (activeQuestion && activeQueue) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveQueue(null);
              setActiveQuestion(null);
              load(category);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Kết thúc phiên ôn tập
          </button>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Câu {activeIndex + 1}/{activeQueue.length}
            </span>
            <button
              type="button"
              onClick={goToNext}
              className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {activeIndex + 1 < activeQueue.length ? 'Câu tiếp theo' : 'Hoàn tất'}
            </button>
          </div>
        </div>

        <QuestionRunner
          question={activeQuestion}
          context="review"
          theme={theme}
          submitEndpoint={`/review/${activeQuestion.id}/submit`}
        />
      </div>
    );
  }

  const tabs: { id: Category; label: string; count: number; color: string; icon: typeof Clock }[] = [
    { id: 'due_today', label: 'Cần ôn tập hôm nay', count: summary?.due_today ?? 0, color: 'text-amber-500', icon: Clock },
    { id: 'wrong', label: 'Câu trả lời sai', count: summary?.wrong ?? 0, color: 'text-rose-500', icon: XCircle },
    { id: 'not_mastered', label: 'Đúng nhưng chưa thành thạo', count: summary?.not_mastered ?? 0, color: 'text-sky-500', icon: RotateCcw },
    { id: 'mastered', label: 'Đã thành thạo', count: summary?.mastered ?? 0, color: 'text-emerald-500', icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Hệ thống ôn tập (Spaced Repetition)
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Lịch lặp lại ngắt quãng: <strong>1 → 3 → 7 → 14 → 30 ngày</strong>. Không giới hạn số câu ôn mỗi ngày!
          </p>
        </div>

        <button
          type="button"
          disabled={items.length === 0}
          onClick={() => startReviewSession(items, 0)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
          Ôn tập ngay ({items.length})
        </button>
      </div>

      {/* Category cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = category === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setCategory(t.id)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? 'border-blue-500 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-500/10'
                  : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <Icon className={`h-5 w-5 ${t.color}`} />
                <span className="text-2xl font-bold text-slate-900 dark:text-white">{t.count}</span>
              </div>
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300">{t.label}</div>
            </button>
          );
        })}
      </div>

      {/* Queue list */}
      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-slate-500">
          Đang tải danh sách ôn tập...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Chưa có câu hỏi nào trong nhóm này. Hãy làm bài ở mục <strong>Học hôm nay</strong> hoặc <strong>Luyện tập</strong> để hệ thống tự động lên lịch ôn tập!
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item, idx) => (
            <button
              key={item.question_id}
              type="button"
              onClick={() => startReviewSession(items, idx)}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <SourceBadge source={item.source} docRef={item.doc_ref} />
                  <DifficultyBadge difficulty={item.difficulty} />
                  <span className="text-xs text-slate-500 dark:text-slate-400">{item.topic_name}</span>
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">{item.title}</div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span>Mức lặp: {item.repetition_stage}/5</span>
                  <span className="text-emerald-600 dark:text-emerald-400">Đúng: {item.correct_count}</span>
                  <span className="text-rose-600 dark:text-rose-400">Sai: {item.wrong_count}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-blue-500" />
                <span>Ôn tiếp: {item.next_review_date}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
