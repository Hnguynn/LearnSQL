import type { Difficulty, MasteryLevel } from '../types';

export function MasteryBadge({ level }: { level: MasteryLevel }) {
  const styles: Record<MasteryLevel, string> = {
    Beginner: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    Learning: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    Developing: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    Proficient: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    Mastered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[level]}`}>
      {level}
    </span>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const styles: Record<Difficulty, string> = {
    Easy: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    Medium: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    Hard: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    Advanced: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${styles[difficulty]}`}>
      {difficulty}
    </span>
  );
}

export function SourceBadge({ source, docRef }: { source: 'document' | 'system'; docRef?: string | null }) {
  if (source === 'document') {
    return (
      <span className="inline-flex items-center rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
        {docRef ?? 'Tài liệu gốc'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-purple-100 px-2 py-0.5 text-[11px] font-medium text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
      Bổ sung
    </span>
  );
}
