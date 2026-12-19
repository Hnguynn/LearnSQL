import { getDb } from '../db/connection.js';
import { addDays, diffDays, getLocalDateString } from '../utils/date.js';

export const STREAK_MILESTONES = [7, 14, 30, 60, 100];

/**
 * Recalculates current_streak, longest_streak, total_study_days,
 * total_questions_answered, total_correct, and milestones from database records.
 */
export function recalculateStatistics(referenceDate?: string) {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();

  const completedDaysRows = db
    .prepare('SELECT study_date FROM daily_progress WHERE is_completed = 1 ORDER BY study_date ASC')
    .all() as { study_date: string }[];

  const completedDates = completedDaysRows.map((r) => r.study_date);
  const totalStudyDays = completedDates.length;

  let longestStreak = 0;
  let currentRun = 0;

  for (let i = 0; i < completedDates.length; i++) {
    if (i === 0) {
      currentRun = 1;
    } else {
      const gap = diffDays(completedDates[i - 1], completedDates[i]);
      if (gap === 1) {
        currentRun += 1;
      } else if (gap > 1) {
        currentRun = 1;
      }
    }
    if (currentRun > longestStreak) {
      longestStreak = currentRun;
    }
  }

  // Current streak is only active if the most recent completed date is today or yesterday.
  let currentStreak = 0;
  const lastCompletedDate = completedDates.length > 0 ? completedDates[completedDates.length - 1] : null;
  if (lastCompletedDate) {
    const daysSinceLast = diffDays(lastCompletedDate, today);
    if (daysSinceLast === 0 || daysSinceLast === 1) {
      currentStreak = currentRun;
    } else {
      // Missed at least one full day -> reset current streak (longestStreak preserved)
      currentStreak = 0;
    }
  }

  // Keep existing highest longest_streak if history was archived
  const existingStats = db
    .prepare('SELECT longest_streak, milestones_reached_json FROM user_statistics WHERE id = 1')
    .get() as { longest_streak: number; milestones_reached_json: string } | undefined;

  const finalLongest = Math.max(longestStreak, existingStats?.longest_streak ?? 0);

  let existingMilestones: number[] = [];
  try {
    existingMilestones = JSON.parse(existingStats?.milestones_reached_json ?? '[]');
  } catch {
    existingMilestones = [];
  }
  const milestoneSet = new Set<number>(existingMilestones);
  const newlyReached: number[] = [];

  for (const m of STREAK_MILESTONES) {
    if (finalLongest >= m && !milestoneSet.has(m)) {
      milestoneSet.add(m);
      newlyReached.push(m);
    }
  }

  const answerStats = db
    .prepare('SELECT COUNT(*) AS total, SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correct FROM user_answers')
    .get() as { total: number; correct: number | null };

  const totalAnswered = answerStats.total;
  const totalCorrect = answerStats.correct ?? 0;

  db.prepare(`
    UPDATE user_statistics
    SET current_streak = ?,
        longest_streak = ?,
        total_study_days = ?,
        total_questions_answered = ?,
        total_correct = ?,
        last_completed_date = ?,
        milestones_reached_json = ?,
        updated_at = datetime('now', 'localtime')
    WHERE id = 1
  `).run(
    currentStreak,
    finalLongest,
    totalStudyDays,
    totalAnswered,
    totalCorrect,
    lastCompletedDate,
    JSON.stringify(Array.from(milestoneSet).sort((a, b) => a - b))
  );

  return {
    current_streak: currentStreak,
    longest_streak: finalLongest,
    total_study_days: totalStudyDays,
    total_questions_answered: totalAnswered,
    total_correct: totalCorrect,
    accuracy: totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 1000) / 10 : 0,
    last_completed_date: lastCompletedDate,
    milestones_reached: Array.from(milestoneSet).sort((a, b) => a - b),
    newly_reached_milestones: newlyReached,
  };
}

/**
 * Generates Study Activity Heatmap data for the last N days (default 140 days / 20 weeks).
 */
export function getHeatmapData(days = 140, referenceDate?: string) {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();
  const startDate = addDays(today, -(days - 1));

  const sessionRows = db
    .prepare(`
      SELECT study_date, SUM(items_completed) AS count
      FROM study_sessions
      WHERE study_date >= ? AND study_date <= ?
      GROUP BY study_date
    `)
    .all(startDate, today) as { study_date: string; count: number }[];

  const completedRows = db
    .prepare(`
      SELECT study_date, is_completed
      FROM daily_progress
      WHERE study_date >= ? AND study_date <= ?
    `)
    .all(startDate, today) as { study_date: string; is_completed: number }[];

  const countMap = new Map<string, number>();
  for (const r of sessionRows) {
    countMap.set(r.study_date, r.count);
  }
  const completedSet = new Set<string>();
  for (const r of completedRows) {
    if (r.is_completed === 1) completedSet.add(r.study_date);
  }

  const cells: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4; completed_day: boolean }[] = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(startDate, i);
    const count = countMap.get(d) ?? 0;
    const completed = completedSet.has(d);
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (count === 0) level = 0;
    else if (count <= 1) level = 1;
    else if (count <= 3) level = 2;
    else if (count <= 5) level = 3;
    else level = 4;
    if (completed && level < 3) level = 3;

    cells.push({ date: d, count, level, completed_day: completed });
  }
  return cells;
}

/**
 * Generates Weekly Performance (last 7 days correct vs wrong answers).
 */
export function getWeeklyPerformance(referenceDate?: string) {
  const db = getDb();
  const today = referenceDate ?? getLocalDateString();
  const startDate = addDays(today, -6);

  const rows = db
    .prepare(`
      SELECT
        substr(created_at, 1, 10) AS day,
        SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correct,
        SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) AS wrong
      FROM user_answers
      WHERE substr(created_at, 1, 10) >= ? AND substr(created_at, 1, 10) <= ?
      GROUP BY substr(created_at, 1, 10)
    `)
    .all(startDate, today) as { day: string; correct: number; wrong: number }[];

  const map = new Map<string, { correct: number; wrong: number }>();
  for (const r of rows) {
    map.set(r.day, { correct: r.correct, wrong: r.wrong });
  }

  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const result = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(startDate, i);
    const [y, m, dayNum] = d.split('-').map(Number);
    const dt = new Date(y, m - 1, dayNum);
    const entry = map.get(d) ?? { correct: 0, wrong: 0 };
    result.push({
      date: d,
      label: `${dayNames[dt.getDay()]} (${dayNum}/${m})`,
      correct: entry.correct,
      wrong: entry.wrong,
    });
  }
  return result;
}
