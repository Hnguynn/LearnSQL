import fs from 'node:fs';
import { DB_PATH, getDb } from '../db/connection.js';
import { recalculateAllTopicsMastery } from './masteryService.js';
import { recalculateStatistics } from './streakService.js';

export interface BackupPayload {
  version: number;
  exported_at: string;
  user_profile: Record<string, unknown>[];
  user_statistics: Record<string, unknown>[];
  lessons_progress: { id: number; is_completed: number; completed_at: string | null }[];
  user_answers: Record<string, unknown>[];
  daily_progress: Record<string, unknown>[];
  review_schedule: Record<string, unknown>[];
  study_sessions: Record<string, unknown>[];
}

export function exportJsonBackup(): BackupPayload {
  const db = getDb();
  return {
    version: 1,
    exported_at: new Date().toISOString(),
    user_profile: db.prepare('SELECT * FROM user_profile').all().map((r) => ({ ...r })),
    user_statistics: db.prepare('SELECT * FROM user_statistics').all().map((r) => ({ ...r })),
    lessons_progress: db
      .prepare('SELECT id, is_completed, completed_at FROM lessons WHERE is_completed = 1')
      .all()
      .map((r) => ({ ...r })) as { id: number; is_completed: number; completed_at: string | null }[],
    user_answers: db.prepare('SELECT * FROM user_answers ORDER BY id ASC').all().map((r) => ({ ...r })),
    daily_progress: db.prepare('SELECT * FROM daily_progress ORDER BY id ASC').all().map((r) => ({ ...r })),
    review_schedule: db.prepare('SELECT * FROM review_schedule ORDER BY id ASC').all().map((r) => ({ ...r })),
    study_sessions: db.prepare('SELECT * FROM study_sessions ORDER BY id ASC').all().map((r) => ({ ...r })),
  };
}

export function restoreJsonBackup(payload: BackupPayload): void {
  if (!payload || payload.version !== 1 || !Array.isArray(payload.user_answers)) {
    throw new Error('File backup JSON không hợp lệ hoặc sai định dạng.');
  }

  const db = getDb();
  db.exec('BEGIN TRANSACTION;');
  try {
    // Clear mutable user tables
    db.exec('DELETE FROM user_answers;');
    db.exec('DELETE FROM daily_progress;');
    db.exec('DELETE FROM review_schedule;');
    db.exec('DELETE FROM study_sessions;');
    db.exec('UPDATE lessons SET is_completed = 0, completed_at = NULL;');

    // Restore user_profile
    if (payload.user_profile?.length) {
      const p = payload.user_profile[0];
      db.prepare(`
        INSERT OR REPLACE INTO user_profile (id, display_name, theme, daily_goal_lessons, daily_goal_questions)
        VALUES (1, ?, ?, ?, ?)
      `).run(
        String(p.display_name ?? 'Học viên SQL'),
        p.theme === 'light' ? 'light' : 'dark',
        Number(p.daily_goal_lessons ?? 2),
        Number(p.daily_goal_questions ?? 2)
      );
    }

    // Restore lessons progress
    const updateLesson = db.prepare('UPDATE lessons SET is_completed = ?, completed_at = ? WHERE id = ?');
    for (const lp of payload.lessons_progress ?? []) {
      updateLesson.run(lp.is_completed ? 1 : 0, lp.completed_at ?? null, Number(lp.id));
    }

    // Restore user_answers
    const insertAnswer = db.prepare(`
      INSERT INTO user_answers (question_id, submitted_sql, selected_option_id, is_correct, error_message, execution_ms, context, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of payload.user_answers ?? []) {
      insertAnswer.run(
        Number(a.question_id),
        a.submitted_sql !== undefined && a.submitted_sql !== null ? String(a.submitted_sql) : null,
        a.selected_option_id !== undefined && a.selected_option_id !== null ? Number(a.selected_option_id) : null,
        a.is_correct ? 1 : 0,
        a.error_message !== undefined && a.error_message !== null ? String(a.error_message) : null,
        Number(a.execution_ms ?? 0),
        String(a.context ?? 'practice'),
        String(a.created_at ?? new Date().toISOString())
      );
    }

    // Restore daily_progress
    const insertDaily = db.prepare(`
      INSERT INTO daily_progress (
        study_date, day_number, lesson1_id, lesson1_done, lesson2_id, lesson2_done,
        question1_id, question1_done, question2_id, question2_done, is_completed, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const dp of payload.daily_progress ?? []) {
      insertDaily.run(
        String(dp.study_date),
        Number(dp.day_number),
        Number(dp.lesson1_id),
        dp.lesson1_done ? 1 : 0,
        Number(dp.lesson2_id),
        dp.lesson2_done ? 1 : 0,
        Number(dp.question1_id),
        dp.question1_done ? 1 : 0,
        Number(dp.question2_id),
        dp.question2_done ? 1 : 0,
        dp.is_completed ? 1 : 0,
        dp.completed_at !== undefined && dp.completed_at !== null ? String(dp.completed_at) : null
      );
    }

    // Restore review_schedule
    const insertReview = db.prepare(`
      INSERT INTO review_schedule (
        question_id, repetition_stage, ease_status, next_review_date,
        last_reviewed_at, correct_count, wrong_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const rs of payload.review_schedule ?? []) {
      insertReview.run(
        Number(rs.question_id),
        Number(rs.repetition_stage ?? 0),
        String(rs.ease_status ?? 'learning'),
        String(rs.next_review_date),
        rs.last_reviewed_at !== undefined && rs.last_reviewed_at !== null ? String(rs.last_reviewed_at) : null,
        Number(rs.correct_count ?? 0),
        Number(rs.wrong_count ?? 0)
      );
    }

    // Restore study_sessions
    const insertSession = db.prepare(`
      INSERT INTO study_sessions (study_date, activity_type, duration_seconds, items_completed, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const ss of payload.study_sessions ?? []) {
      insertSession.run(
        String(ss.study_date),
        String(ss.activity_type ?? 'practice'),
        Number(ss.duration_seconds ?? 60),
        Number(ss.items_completed ?? 1),
        String(ss.created_at ?? new Date().toISOString())
      );
    }

    // Restore stats baseline before recalculating
    if (payload.user_statistics?.length) {
      const s = payload.user_statistics[0];
      db.prepare(`
        UPDATE user_statistics
        SET longest_streak = ?, milestones_reached_json = ?
        WHERE id = 1
      `).run(Number(s.longest_streak ?? 0), String(s.milestones_reached_json ?? '[]'));
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  recalculateAllTopicsMastery();
  recalculateStatistics();
}

export function resetUserProgress(): void {
  const db = getDb();
  db.exec('BEGIN TRANSACTION;');
  try {
    db.exec('DELETE FROM user_answers;');
    db.exec('DELETE FROM daily_progress;');
    db.exec('DELETE FROM review_schedule;');
    db.exec('DELETE FROM study_sessions;');
    db.exec('UPDATE lessons SET is_completed = 0, completed_at = NULL;');
    db.exec("UPDATE topics SET mastery_level = 'Beginner', mastery_score = 0;");
    db.exec(`
      UPDATE user_statistics
      SET current_streak = 0,
          longest_streak = 0,
          total_study_days = 0,
          total_questions_answered = 0,
          total_correct = 0,
          last_completed_date = NULL,
          milestones_reached_json = '[]',
          updated_at = datetime('now', 'localtime')
      WHERE id = 1;
    `);
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function getSqliteFileBuffer(): Buffer {
  const db = getDb();
  // Ensure WAL changes are flushed to main database file before download
  db.exec('PRAGMA wal_checkpoint(FULL);');
  return fs.readFileSync(DB_PATH);
}
