import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import type { Lesson, TopicSummary } from '../types';
import { MasteryBadge } from '../components/Badges';
import { LessonContent } from '../components/LessonContent';

interface TopicWithLessons extends TopicSummary {
  lessons: Lesson[];
}

export function KnowledgeBasePage() {
  const [topics, setTopics] = useState<TopicWithLessons[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get<{ topics: TopicWithLessons[] }>('/knowledge')
      .then((res) => setTopics(res.topics))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkComplete = async (lessonId: number) => {
    setCompleting(true);
    try {
      await api.post(`/knowledge/lessons/${lessonId}/complete`);
      load();
      setSelectedLesson((prev) => (prev && prev.id === lessonId ? { ...prev, is_completed: true } : prev));
    } finally {
      setCompleting(false);
    }
  };

  if (selectedLesson) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedLesson(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Kho kiến thức
        </button>
        <LessonContent
          lesson={selectedLesson}
          isCompleted={selectedLesson.is_completed}
          completing={completing}
          onComplete={selectedLesson.is_completed ? undefined : () => handleMarkComplete(selectedLesson.id)}
          actionLabel="Đánh dấu đã hiểu bài học này"
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Đang tải kho kiến thức SQL...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Kho kiến thức SQL (18 chủ đề · 36 bài học)
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Bạn có thể mở xem lại bất kỳ bài học nào bất cứ lúc nào. Các bài đã học không bao giờ bị khóa.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {topics.map((topic) => (
          <div
            key={topic.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Chủ đề {topic.order_index}
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">{topic.name}</h2>
                </div>
                <MasteryBadge level={topic.mastery_level} />
              </div>
              <p className="mb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {topic.description}
              </p>

              <div className="space-y-2">
                {topic.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLesson(lesson)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-sm transition-colors hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-blue-500/50 dark:hover:bg-blue-500/10"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {lesson.is_completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <BookOpen className="h-4 w-4 shrink-0 text-blue-500" />
                      )}
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                        {lesson.title}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                      Ngày {lesson.day_number}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${topic.mastery_score}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
