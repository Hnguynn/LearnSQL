import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Code2, Lock, PartyPopper } from 'lucide-react';
import { api } from '../api';
import type { DailyProgressData } from '../types';
import { LessonContent } from '../components/LessonContent';
import { QuestionRunner } from '../components/QuestionRunner';

type Tab = 'lesson1' | 'lesson2' | 'quiz1' | 'quiz2';

export function DailyLearningPage({
  theme,
  onProgressUpdated,
}: {
  theme: 'dark' | 'light';
  onProgressUpdated?: () => void;
}) {
  const [progress, setProgress] = useState<DailyProgressData | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('lesson1');
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api
      .get<DailyProgressData>('/daily')
      .then((res) => {
        setProgress(res);
        // Smart default step selection
        if (!res.lesson1_done) setActiveTab('lesson1');
        else if (!res.lesson2_done) setActiveTab('lesson2');
        else if (!res.question1_done) setActiveTab('quiz1');
        else setActiveTab('quiz2');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Lỗi tải bài học hôm nay'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCompleteLesson = async (lessonId: number, nextTab: Tab) => {
    setCompleting(true);
    try {
      const updated = await api.post<DailyProgressData>(`/daily/lessons/${lessonId}/complete`);
      setProgress(updated);
      setActiveTab(nextTab);
      if (onProgressUpdated) onProgressUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi hoàn thành bài học');
    } finally {
      setCompleting(false);
    }
  };

  const refreshAfterQuiz = () => {
    api
      .get<DailyProgressData>('/daily')
      .then((updated) => {
        setProgress(updated);
        if (onProgressUpdated) onProgressUpdated();
      })
      .catch(() => {});
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Đang tải lộ trình học hôm nay...
      </div>
    );
  }

  if (error || !progress) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
        {error ?? 'Không thể tải bài học hôm nay.'}
      </div>
    );
  }

  const steps: { id: Tab; label: string; done: boolean; locked: boolean; icon: typeof BookOpen }[] = [
    { id: 'lesson1', label: 'Kiến thức 1', done: progress.lesson1_done, locked: false, icon: BookOpen },
    { id: 'lesson2', label: 'Kiến thức 2', done: progress.lesson2_done, locked: false, icon: BookOpen },
    { id: 'quiz1', label: 'Thực hành 1', done: progress.question1_done, locked: !progress.quiz_unlocked, icon: Code2 },
    { id: 'quiz2', label: 'Thực hành 2', done: progress.question2_done, locked: !progress.quiz_unlocked, icon: Code2 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Học hôm nay — Ngày {progress.day_number}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Hoàn thành cả 2 kiến thức lý thuyết trước khi mở khóa 2 câu hỏi thực hành.
          </p>
        </div>
        <div className="text-sm font-semibold text-blue-600 dark:text-blue-400">
          {progress.completed_tasks}/{progress.total_tasks} nhiệm vụ
        </div>
      </div>

      {/* Completion banner */}
      {progress.is_completed && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-4 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          <PartyPopper className="h-6 w-6 shrink-0 text-emerald-500" />
          <div>
            <div className="font-bold">Xuất sắc! Bạn đã hoàn thành ngày học hôm nay!</div>
            <div className="text-xs opacity-90">
              Chuỗi Streak đã được cập nhật. Bạn có thể xem lại bài học cũ hoặc sang mục Ôn tập để luyện thêm không giới hạn.
            </div>
          </div>
        </div>
      )}

      {/* Stepper */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((s) => {
          const Icon = s.locked ? Lock : s.done ? CheckCircle2 : s.icon;
          const isActive = activeTab === s.id;
          return (
            <button
              key={s.id}
              type="button"
              disabled={s.locked}
              onClick={() => setActiveTab(s.id)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-colors ${
                s.locked
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-600'
                  : isActive
                    ? 'border-blue-500 bg-blue-600 text-white shadow-sm'
                    : s.done
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <div className="truncate font-semibold">{s.label}</div>
                <div className="text-[11px] opacity-80">
                  {s.locked ? 'Chưa mở khóa' : s.done ? 'Hoàn thành' : 'Chưa xong'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active content */}
      {activeTab === 'lesson1' && (
        <LessonContent
          lesson={progress.lesson1}
          isCompleted={progress.lesson1_done}
          completing={completing}
          onComplete={() => handleCompleteLesson(progress.lesson1.id, 'lesson2')}
          actionLabel="Đã hiểu, sang kiến thức 2"
        />
      )}

      {activeTab === 'lesson2' && (
        <LessonContent
          lesson={progress.lesson2}
          isCompleted={progress.lesson2_done}
          completing={completing}
          onComplete={() => handleCompleteLesson(progress.lesson2.id, 'quiz1')}
          actionLabel="Đã hiểu, mở bài thực hành"
        />
      )}

      {activeTab === 'quiz1' && progress.quiz_unlocked && (
        <QuestionRunner
          question={progress.question1}
          context="daily"
          theme={theme}
          submitEndpoint={`/daily/questions/${progress.question1.id}/submit`}
          onEvaluated={refreshAfterQuiz}
        />
      )}

      {activeTab === 'quiz2' && progress.quiz_unlocked && (
        <QuestionRunner
          question={progress.question2}
          context="daily"
          theme={theme}
          submitEndpoint={`/daily/questions/${progress.question2.id}/submit`}
          onEvaluated={refreshAfterQuiz}
        />
      )}
    </div>
  );
}
