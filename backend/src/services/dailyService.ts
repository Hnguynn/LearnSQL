import { getDb } from '../db/connection.js';
import { getLocalDateString } from '../utils/date.js';
import { evaluateAnswer, type EvaluationResult } from './quizEvaluator.js';
import { recalculateTopicMastery } from './masteryService.js';
import { recalculateStatistics } from './streakService.js';

export interface HydratedLesson extends Record<string, unknown> {
  id: number;
  topic_id: number;
  title: string;
  is_completed: boolean;
  component_breakdown: { token: string; meaning: string }[];
  common_mistakes: string[];
}

export interface HydratedQuestion extends Record<string, unknown> {
  id: number;
  topic_id: number;
  title: string;
  requires_order: boolean;
  options: Record<string, unknown>[];
}

function hydrateLesson(lessonRow: Record<string, unknown> | undefined): HydratedLesson | null {
  if (!lessonRow) return null;
  return {
    ...lessonRow,
    id: Number(lessonRow.id),
    topic_id: Number(lessonRow.topic_id),
    title: String(lessonRow.title ?? ''),
    is_completed: lessonRow.is_completed === 1,
    component_breakdown: JSON.parse(String(lessonRow.component_breakdown_json ?? '[]')),
    common_mistakes: JSON.parse(String(lessonRow.common_mistakes_json ?? '[]')),
  };
}

function hydrateQuestion(questionRow: Record<string, unknown> | undefined): HydratedQuestion | null {
  if (!questionRow) return null;
  const db = getDb();
  const options =
    questionRow.question_type === 'multiple_choice'
      ? db
          .prepare('SELECT id, label, content FROM question_options WHERE question_id = ? ORDER BY label ASC')
          .all(Number(questionRow.id))
          .map((o) => ({ ...o }))
      : [];

  return {
    ...questionRow,
    id: Number(questionRow.id),
    topic_id: Number(questionRow.topic_id),
    title: String(questionRow.title ?? ''),
    requires_order: questionRow.requires_order === 1,
    options,
  };
}

/**
 * Determine which day_number (1..18) the user should study next.
 */
function pickNextDayNumber(today: string): number {
  const db = getDb();
  const existingToday = db
    .prepare('SELECT day_number FROM daily_progress WHERE study_date = ?')
    .get(today) as { day_number: number } | undefined;
  if (existingToday) return existingToday.day_number;

  // Pick the smallest day_number that hasn't been completed in daily_progress
  const completedDays = db
    .prepare('SELECT DISTINCT day_number FROM daily_progress WHERE is_completed = 1')
    .all() as { day_number: number }[];
  const doneSet = new Set(completedDays.map((r) => r.day_number));

  const maxDayRow = db.prepare('SELECT MAX(day_number) AS m FROM lessons').get() as { m: number };
  const maxDay = maxDayRow.m || 18;

  for (let d = 1; d <= maxDay; d++) {
    if (!doneSet.has(d)) return d;
  }

  // If user completed all 18 curriculum days, cycle cleanly through days based on total completed
  return ((completedDays.length) % maxDay) + 1;
}

export function getOrCreateTodayProgress(referenceDate?: string) {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();

  let row = db
    .prepare('SELECT * FROM daily_progress WHERE study_date = ?')
    .get(today) as Record<string, unknown> | undefined;

  if (!row) {
    const dayNumber = pickNextDayNumber(today);
    const lessons = db
      .prepare('SELECT id, slot_number FROM lessons WHERE day_number = ? ORDER BY slot_number ASC')
      .all(dayNumber) as { id: number; slot_number: number }[];

    if (lessons.length < 2) {
      throw new Error(`Thiếu bài học cho ngày ${dayNumber}.`);
    }

    const l1 = lessons[0];
    const l2 = lessons[1];

    // Match 2 questions linked directly to lesson 1 & lesson 2
    const q1 = db
      .prepare('SELECT id FROM questions WHERE lesson_id = ? ORDER BY order_index ASC LIMIT 1')
      .get(l1.id) as { id: number } | undefined;
    const q2 = db
      .prepare('SELECT id FROM questions WHERE lesson_id = ? AND id != ? ORDER BY order_index ASC LIMIT 1')
      .get(l2.id, q1?.id ?? -1) as { id: number } | undefined;

    // Fallback to any question from the same topic if needed
    const fallbackQ1 =
      q1 ??
      (db
        .prepare('SELECT id FROM questions ORDER BY order_index ASC LIMIT 1')
        .get() as { id: number });
    const fallbackQ2 =
      q2 ??
      (db
        .prepare('SELECT id FROM questions WHERE id != ? ORDER BY order_index ASC LIMIT 1')
        .get(fallbackQ1.id) as { id: number });

    db.prepare(`
      INSERT INTO daily_progress (
        study_date, day_number,
        lesson1_id, lesson1_done,
        lesson2_id, lesson2_done,
        question1_id, question1_done,
        question2_id, question2_done,
        is_completed
      ) VALUES (?, ?, ?, 0, ?, 0, ?, 0, ?, 0, 0)
    `).run(today, dayNumber, l1.id, l2.id, fallbackQ1.id, fallbackQ2.id);

    row = db.prepare('SELECT * FROM daily_progress WHERE study_date = ?').get(today) as Record<string, unknown>;
  }

  const lesson1 = hydrateLesson(
    db
      .prepare(`
        SELECT l.*, t.name AS topic_name, t.slug AS topic_slug
        FROM lessons l INNER JOIN topics t ON l.topic_id = t.id
        WHERE l.id = ?
      `)
      .get(Number(row.lesson1_id)) as Record<string, unknown> | undefined
  );
  const lesson2 = hydrateLesson(
    db
      .prepare(`
        SELECT l.*, t.name AS topic_name, t.slug AS topic_slug
        FROM lessons l INNER JOIN topics t ON l.topic_id = t.id
        WHERE l.id = ?
      `)
      .get(Number(row.lesson2_id)) as Record<string, unknown> | undefined
  );
  const question1 = hydrateQuestion(
    db
      .prepare(`
        SELECT q.*, t.name AS topic_name, t.slug AS topic_slug
        FROM questions q INNER JOIN topics t ON q.topic_id = t.id
        WHERE q.id = ?
      `)
      .get(Number(row.question1_id)) as Record<string, unknown> | undefined
  );
  const question2 = hydrateQuestion(
    db
      .prepare(`
        SELECT q.*, t.name AS topic_name, t.slug AS topic_slug
        FROM questions q INNER JOIN topics t ON q.topic_id = t.id
        WHERE q.id = ?
      `)
      .get(Number(row.question2_id)) as Record<string, unknown> | undefined
  );

  const l1Done = row.lesson1_done === 1;
  const l2Done = row.lesson2_done === 1;
  const q1Done = row.question1_done === 1;
  const q2Done = row.question2_done === 1;
  const completedCount = [l1Done, l2Done, q1Done, q2Done].filter(Boolean).length;

  return {
    study_date: String(row.study_date),
    day_number: Number(row.day_number),
    lesson1,
    lesson1_done: l1Done,
    lesson2,
    lesson2_done: l2Done,
    question1,
    question1_done: q1Done,
    question2,
    question2_done: q2Done,
    quiz_unlocked: l1Done && l2Done,
    completed_tasks: completedCount,
    total_tasks: 4,
    is_completed: row.is_completed === 1,
    completed_at: row.completed_at ?? null,
  };
}

/**
 * Explicitly marks a daily lesson as completed when user clicks "Đã hiểu, tiếp tục".
 */
export function completeDailyLesson(lessonId: number, referenceDate?: string) {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();
  const progress = getOrCreateTodayProgress(today);

  const lesson = db.prepare('SELECT id, topic_id FROM lessons WHERE id = ?').get(lessonId) as
    | { id: number; topic_id: number }
    | undefined;
  if (!lesson) {
    throw new Error('Không tìm thấy bài học.');
  }

  // Mark lesson globally completed
  db.prepare(`
    UPDATE lessons
    SET is_completed = 1, completed_at = COALESCE(completed_at, datetime('now', 'localtime'))
    WHERE id = ?
  `).run(lessonId);

  // Mark in today's progress if it belongs to today
  if (Number(progress.lesson1?.id) === lessonId && !progress.lesson1_done) {
    db.prepare('UPDATE daily_progress SET lesson1_done = 1 WHERE study_date = ?').run(today);
    db.prepare("INSERT INTO study_sessions (study_date, activity_type, duration_seconds, items_completed) VALUES (?, 'lesson', 180, 1)").run(today);
  } else if (Number(progress.lesson2?.id) === lessonId && !progress.lesson2_done) {
    db.prepare('UPDATE daily_progress SET lesson2_done = 1 WHERE study_date = ?').run(today);
    db.prepare("INSERT INTO study_sessions (study_date, activity_type, duration_seconds, items_completed) VALUES (?, 'lesson', 180, 1)").run(today);
  }

  recalculateTopicMastery(lesson.topic_id);
  checkAndFinalizeDay(today);

  return getOrCreateTodayProgress(today);
}

export function submitDailyAnswer(params: {
  questionId: number;
  submittedSql?: string;
  selectedOptionId?: number;
  referenceDate?: string;
}): { evaluation: EvaluationResult; progress: ReturnType<typeof getOrCreateTodayProgress> } {
  const db = getDb();
  const today = params.referenceDate ?? getLocalDateString();
  const progress = getOrCreateTodayProgress(today);

  if (!progress.quiz_unlocked) {
    throw new Error('Bạn cần hoàn thành cả 2 kiến thức SQL hôm nay trước khi làm bài thực hành!');
  }

  const evaluation = evaluateAnswer({
    questionId: params.questionId,
    submittedSql: params.submittedSql,
    selectedOptionId: params.selectedOptionId,
    context: 'daily',
    referenceDate: today,
  });

  // Only mark daily task done when answered correctly
  if (evaluation.is_correct) {
    if (Number(progress.question1?.id) === params.questionId) {
      db.prepare('UPDATE daily_progress SET question1_done = 1 WHERE study_date = ?').run(today);
    } else if (Number(progress.question2?.id) === params.questionId) {
      db.prepare('UPDATE daily_progress SET question2_done = 1 WHERE study_date = ?').run(today);
    }
  }

  checkAndFinalizeDay(today);
  return {
    evaluation,
    progress: getOrCreateTodayProgress(today),
  };
}

function checkAndFinalizeDay(today: string) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM daily_progress WHERE study_date = ?').get(today) as
    | {
        lesson1_done: number;
        lesson2_done: number;
        question1_done: number;
        question2_done: number;
        is_completed: number;
      }
    | undefined;

  if (!row) return;
  if (
    row.is_completed === 0 &&
    row.lesson1_done === 1 &&
    row.lesson2_done === 1 &&
    row.question1_done === 1 &&
    row.question2_done === 1
  ) {
    db.prepare(`
      UPDATE daily_progress
      SET is_completed = 1, completed_at = datetime('now', 'localtime')
      WHERE study_date = ?
    `).run(today);
    recalculateStatistics(today);
  }
}
