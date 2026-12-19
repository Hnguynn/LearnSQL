import { getDb } from '../db/connection.js';
import { addDays, getLocalDateString } from '../utils/date.js';

// Spaced repetition intervals in days: stage 1 -> 1d, 2 -> 3d, 3 -> 7d, 4 -> 14d, 5 -> 30d
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30];

export type ReviewCategory = 'wrong' | 'due_today' | 'not_mastered' | 'mastered';

/**
 * Update spaced repetition schedule after answering a question.
 * - Wrong: reset stage to 0, ease_status = 'wrong', prioritize tomorrow.
 * - Correct: increment stage (max 5), schedule next review based on interval table.
 */
export function recordReviewResult(questionId: number, isCorrect: boolean, referenceDate?: string): void {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();

  const existing = db
    .prepare('SELECT * FROM review_schedule WHERE question_id = ?')
    .get(questionId) as {
    id: number;
    repetition_stage: number;
    ease_status: string;
    correct_count: number;
    wrong_count: number;
  } | undefined;

  if (!existing) {
    if (isCorrect) {
      const stage = 1;
      const nextDate = addDays(today, REVIEW_INTERVALS_DAYS[0]); // +1 day
      db.prepare(`
        INSERT INTO review_schedule (
          question_id, repetition_stage, ease_status, next_review_date,
          last_reviewed_at, correct_count, wrong_count
        ) VALUES (?, ?, 'learning', ?, datetime('now', 'localtime'), 1, 0)
      `).run(questionId, stage, nextDate);
    } else {
      const nextDate = addDays(today, 1); // prioritize tomorrow
      db.prepare(`
        INSERT INTO review_schedule (
          question_id, repetition_stage, ease_status, next_review_date,
          last_reviewed_at, correct_count, wrong_count
        ) VALUES (?, 0, 'wrong', ?, datetime('now', 'localtime'), 0, 1)
      `).run(questionId, nextDate);
    }
    return;
  }

  if (isCorrect) {
    const newStage = Math.min(5, existing.repetition_stage + 1);
    const interval = REVIEW_INTERVALS_DAYS[newStage - 1];
    const nextDate = addDays(today, interval);

    let newEase: 'learning' | 'developing' | 'mastered' = 'learning';
    if (newStage >= 4) {
      newEase = 'mastered';
    } else if (newStage >= 2) {
      newEase = 'developing';
    }

    db.prepare(`
      UPDATE review_schedule
      SET repetition_stage = ?,
          ease_status = ?,
          next_review_date = ?,
          last_reviewed_at = datetime('now', 'localtime'),
          correct_count = correct_count + 1
      WHERE question_id = ?
    `).run(newStage, newEase, nextDate, questionId);
  } else {
    // Wrong: drop back to stage 0, schedule for tomorrow, do not increase mastery
    const nextDate = addDays(today, 1);
    db.prepare(`
      UPDATE review_schedule
      SET repetition_stage = 0,
          ease_status = 'wrong',
          next_review_date = ?,
          last_reviewed_at = datetime('now', 'localtime'),
          wrong_count = wrong_count + 1
      WHERE question_id = ?
    `).run(nextDate, questionId);
  }
}

export function getReviewSummary(referenceDate?: string) {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();

  const wrong = (db.prepare("SELECT COUNT(*) AS cnt FROM review_schedule WHERE ease_status = 'wrong'").get() as { cnt: number }).cnt;
  const dueToday = (db.prepare('SELECT COUNT(*) AS cnt FROM review_schedule WHERE next_review_date <= ?').get(today) as { cnt: number }).cnt;
  const notMastered = (db.prepare("SELECT COUNT(*) AS cnt FROM review_schedule WHERE ease_status IN ('learning', 'developing')").get() as { cnt: number }).cnt;
  const mastered = (db.prepare("SELECT COUNT(*) AS cnt FROM review_schedule WHERE ease_status = 'mastered'").get() as { cnt: number }).cnt;
  const totalTracked = (db.prepare('SELECT COUNT(*) AS cnt FROM review_schedule').get() as { cnt: number }).cnt;

  return {
    wrong,
    due_today: dueToday,
    not_mastered: notMastered,
    mastered,
    total_tracked: totalTracked,
    intervals_days: REVIEW_INTERVALS_DAYS,
  };
}

export function getReviewItems(category?: ReviewCategory, referenceDate?: string) {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();

  let whereClause = '';
  const params: (string | number)[] = [];

  if (category === 'wrong') {
    whereClause = "WHERE rs.ease_status = 'wrong'";
  } else if (category === 'due_today') {
    whereClause = 'WHERE rs.next_review_date <= ?';
    params.push(today);
  } else if (category === 'not_mastered') {
    whereClause = "WHERE rs.ease_status IN ('learning', 'developing')";
  } else if (category === 'mastered') {
    whereClause = "WHERE rs.ease_status = 'mastered'";
  }

  const rows = db
    .prepare(`
      SELECT
        rs.question_id,
        rs.repetition_stage,
        rs.ease_status,
        rs.next_review_date,
        rs.last_reviewed_at,
        rs.correct_count,
        rs.wrong_count,
        q.title,
        q.doc_ref,
        q.source,
        q.question_type,
        q.difficulty,
        q.prompt_md,
        t.name AS topic_name,
        t.slug AS topic_slug
      FROM review_schedule rs
      INNER JOIN questions q ON rs.question_id = q.id
      INNER JOIN topics t ON q.topic_id = t.id
      ${whereClause}
      ORDER BY
        CASE WHEN rs.ease_status = 'wrong' THEN 0 ELSE 1 END,
        rs.next_review_date ASC,
        rs.wrong_count DESC
    `)
    .all(...params) as Record<string, unknown>[];

  return rows.map((r) => ({
    ...r,
    is_due: String(r.next_review_date) <= today,
  }));
}
