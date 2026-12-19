import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Search, XCircle } from 'lucide-react';
import { api } from '../api';
import type { QuestionDetail, QuestionSummary } from '../types';
import { DifficultyBadge, SourceBadge } from '../components/Badges';
import { QuestionRunner } from '../components/QuestionRunner';

export function PracticePage({ theme }: { theme: 'dark' | 'light' }) {
  const [questions, setQuestions] = useState<QuestionSummary[]>([]);
  const [topics, setTopics] = useState<{ id: number; slug: string; name: string }[]>([]);
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedQuestion, setSelectedQuestion] = useState<QuestionDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const loadList = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (topicFilter !== 'all') params.set('topic', topicFilter);
    if (difficultyFilter !== 'all') params.set('difficulty', difficultyFilter);
    if (sourceFilter !== 'all') params.set('source', sourceFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);

    api
      .get<{ questions: QuestionSummary[]; topics: { id: number; slug: string; name: string }[] }>(
        `/questions?${params.toString()}`
      )
      .then((res) => {
        setQuestions(res.questions);
        setTopics(res.topics);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(loadList, 180);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, topicFilter, difficultyFilter, sourceFilter, statusFilter]);

  const openQuestion = async (id: number) => {
    const detail = await api.get<QuestionDetail>(`/questions/${id}`);
    setSelectedQuestion(detail);
  };

  if (selectedQuestion) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            setSelectedQuestion(null);
            loadList();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Ngân hàng câu hỏi
        </button>
        <QuestionRunner question={selectedQuestion} context="practice" theme={theme} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Ngân hàng câu hỏi & Luyện tập SQL
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Bao gồm toàn bộ bài tập từ tài liệu gốc (nhãn xanh dương) và câu hỏi hệ thống bổ sung cho kiến thức nâng cao (nhãn tím).
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm bài tập..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="all">Tất cả chủ đề</option>
          {topics.map((t) => (
            <option key={t.id} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="all">Mọi độ khó</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="all">Mọi nguồn</option>
          <option value="document">Tài liệu gốc</option>
          <option value="system">Hệ thống bổ sung</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="all">Mọi trạng thái</option>
          <option value="todo">Chưa làm</option>
          <option value="done">Đã làm</option>
          <option value="correct">Làm đúng gần nhất</option>
          <option value="wrong">Làm sai gần nhất</option>
        </select>
      </div>

      {/* Results list */}
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Hiển thị {questions.length} câu hỏi
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-slate-500">
          Đang tải danh sách câu hỏi...
        </div>
      ) : questions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Không tìm thấy câu hỏi phù hợp với bộ lọc.
        </div>
      ) : (
        <div className="grid gap-3">
          {questions.map((q) => {
            const done = (q.attempt_count ?? 0) > 0;
            const correct = q.last_is_correct === 1;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => openQuestion(q.id)}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <SourceBadge source={q.source} docRef={q.doc_ref} />
                    <DifficultyBadge difficulty={q.difficulty} />
                    <span className="text-xs text-slate-500 dark:text-slate-400">{q.topic_name}</span>
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white">{q.title}</div>
                  <div className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                    {q.prompt_md.replace(/`/g, '').replace(/\*\*/g, '')}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {done ? (
                    correct ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đúng ({q.attempt_count})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                        <XCircle className="h-3.5 w-3.5" />
                        Sai ({q.attempt_count})
                      </span>
                    )
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      Chưa làm
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
