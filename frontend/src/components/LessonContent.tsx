import { AlertTriangle, BookOpen, Briefcase, CheckCircle2, Code2, ListChecks } from 'lucide-react';
import type { Lesson } from '../types';

interface LessonContentProps {
  lesson: Lesson;
  isCompleted?: boolean;
  onComplete?: () => void;
  completing?: boolean;
  actionLabel?: string;
}

export function LessonContent({
  lesson,
  isCompleted,
  onComplete,
  completing = false,
  actionLabel = 'Đã hiểu, tiếp tục',
}: LessonContentProps) {
  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
            <BookOpen className="h-3.5 w-3.5" />
            <span>
              Ngày {lesson.day_number} · Kiến thức {lesson.slot_number} · {lesson.topic_name}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{lesson.title}</h2>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Đã hoàn thành
          </span>
        )}
      </div>

      {/* Theory */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Lý thuyết cốt lõi
        </h3>
        <div className="space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
          {lesson.theory_md.split('\n').map((line, i) => {
            if (!line.trim()) return <div key={i} className="h-1" />;
            const formatted = line
              .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-slate-900 dark:text-white">$1</strong>')
              .replace(/`([^`]+)`/g, '<code class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-blue-700 dark:bg-slate-800 dark:text-sky-300">$1</code>');
            return <p key={i} dangerouslySetInnerHTML={{ __html: formatted }} />;
          })}
        </div>
      </section>

      {/* Syntax & Example */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <Code2 className="h-3.5 w-3.5 text-blue-500" />
            Cú pháp chuẩn
          </div>
          <pre className="overflow-x-auto font-mono text-[13px] leading-relaxed text-slate-800 dark:text-sky-200">
            {lesson.syntax_sql}
          </pre>
        </section>

        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <Code2 className="h-3.5 w-3.5 text-emerald-500" />
            Ví dụ minh họa
          </div>
          <pre className="overflow-x-auto font-mono text-[13px] leading-relaxed text-slate-800 dark:text-emerald-200">
            {lesson.example_sql}
          </pre>
        </section>
      </div>

      {/* Component Breakdown */}
      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          <ListChecks className="h-4 w-4 text-blue-500" />
          Giải thích từng thành phần
        </h3>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {lesson.component_breakdown.map((item, idx) => (
                <tr key={idx}>
                  <td className="w-1/3 bg-slate-50 px-4 py-2.5 font-mono text-xs font-semibold text-blue-700 dark:bg-slate-800/50 dark:text-sky-300">
                    {item.token}
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">{item.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Common Mistakes & Real World */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            Lỗi thường gặp
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-amber-900 dark:text-amber-100/90">
            {lesson.common_mistakes.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-800 dark:text-blue-300">
            <Briefcase className="h-4 w-4" />
            Ứng dụng thực tế
          </h3>
          <p className="text-sm leading-relaxed text-blue-900 dark:text-blue-100/90">
            {lesson.real_world_example}
          </p>
        </section>
      </div>

      {/* Explicit confirmation button */}
      {onComplete && (
        <div className="flex items-center justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            disabled={completing}
            onClick={onComplete}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
              isCompleted
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {completing ? 'Đang lưu...' : isCompleted ? 'Tiếp tục bước kế tiếp' : actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
