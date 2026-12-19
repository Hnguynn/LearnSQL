import { getDb } from '../db/connection.js';

export type MasteryLevel = 'Beginner' | 'Learning' | 'Developing' | 'Proficient' | 'Mastered';

/**
 * Recalculates mastery for a single topic strictly from practice & review performance.
 * Rule: Completing lessons alone NEVER grants Mastered (caps at 'Learning').
 */
export function recalculateTopicMastery(topicId: number): { level: MasteryLevel; score: number } {
  const db = getDb();

  const totalQuestionsRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM questions WHERE topic_id = ?')
    .get(topicId) as { cnt: number };
  const totalQuestions = Math.max(1, totalQuestionsRow.cnt);

  const lessonRow = db
    .prepare('SELECT COUNT(*) AS total, SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) AS done FROM lessons WHERE topic_id = ?')
    .get(topicId) as { total: number; done: number | null };
  const lessonRatio = lessonRow.total > 0 ? (lessonRow.done ?? 0) / lessonRow.total : 0;

  // Per-question stats from review_schedule
  const reviewRows = db
    .prepare(`
      SELECT rs.repetition_stage, rs.ease_status, rs.correct_count, rs.wrong_count
      FROM review_schedule rs
      INNER JOIN questions q ON rs.question_id = q.id
      WHERE q.topic_id = ?
    `)
    .all(topicId) as {
    repetition_stage: number;
    ease_status: string;
    correct_count: number;
    wrong_count: number;
  }[];

  const attemptedCount = reviewRows.length;
  let totalCorrect = 0;
  let totalWrong = 0;
  let masteredOrHighStage = 0;
  let stageSum = 0;

  for (const r of reviewRows) {
    totalCorrect += r.correct_count;
    totalWrong += r.wrong_count;
    stageSum += Math.min(r.repetition_stage, 5);
    if (r.ease_status === 'mastered' || r.repetition_stage >= 3) {
      masteredOrHighStage++;
    }
  }

  const totalAttempts = totalCorrect + totalWrong;
  const accuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0;
  const coverage = Math.min(1, attemptedCount / Math.min(totalQuestions, 4));
  const avgStageRatio = attemptedCount > 0 ? stageSum / (attemptedCount * 5) : 0;

  // Weighted score 0..100
  let score = 0;
  if (totalAttempts === 0) {
    // Lessons alone only contribute up to 20 points (never Proficient/Mastered)
    score = Math.round(lessonRatio * 20);
  } else {
    score = Math.round(
      accuracy * 45 +
      coverage * 25 +
      avgStageRatio * 20 +
      lessonRatio * 10
    );
  }
  score = Math.max(0, Math.min(100, score));

  let level: MasteryLevel = 'Beginner';
  if (totalAttempts === 0) {
    level = lessonRatio > 0 ? 'Learning' : 'Beginner';
  } else if (score >= 85 && accuracy >= 0.85 && masteredOrHighStage >= 1 && avgStageRatio >= 0.6) {
    level = 'Mastered';
  } else if (score >= 65 && accuracy >= 0.7) {
    level = 'Proficient';
  } else if (score >= 45) {
    level = 'Developing';
  } else if (score >= 15 || attemptedCount > 0) {
    level = 'Learning';
  }

  db.prepare(`
    UPDATE topics
    SET mastery_level = ?, mastery_score = ?, updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(level, score, topicId);

  return { level, score };
}

export function recalculateAllTopicsMastery(): void {
  const db = getDb();
  const topics = db.prepare('SELECT id FROM topics').all() as { id: number }[];
  for (const t of topics) {
    recalculateTopicMastery(t.id);
  }
}
