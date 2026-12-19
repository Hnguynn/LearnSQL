import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { getHeatmapData, getWeeklyPerformance, recalculateStatistics } from '../services/streakService.js';

export const statsRouter = Router();

statsRouter.get('/', (_req, res) => {
  try {
    const db = getDb();
    const overview = recalculateStatistics();
    const heatmap = getHeatmapData(180);
    const weeklyPerformance = getWeeklyPerformance();

    const topicBreakdown = db
      .prepare(`
        SELECT
          t.id, t.slug, t.name, t.mastery_level, t.mastery_score,
          COUNT(DISTINCT q.id) AS total_questions,
          COUNT(DISTINCT ua.question_id) AS attempted_questions,
          COUNT(ua.id) AS total_attempts,
          SUM(CASE WHEN ua.is_correct = 1 THEN 1 ELSE 0 END) AS correct_attempts
        FROM topics t
        LEFT JOIN questions q ON q.topic_id = t.id
        LEFT JOIN user_answers ua ON ua.question_id = q.id
        GROUP BY t.id
        ORDER BY t.order_index ASC
      `)
      .all() as Record<string, unknown>[];

    const masteryDistribution = ['Beginner', 'Learning', 'Developing', 'Proficient', 'Mastered'].map((lvl) => ({
      level: lvl,
      count: topicBreakdown.filter((t) => t.mastery_level === lvl).length,
    }));

    const recentAnswers = db
      .prepare(`
        SELECT
          ua.id, ua.question_id, ua.is_correct, ua.context, ua.execution_ms, ua.created_at, ua.error_message,
          q.title, q.doc_ref, q.difficulty,
          t.name AS topic_name
        FROM user_answers ua
        INNER JOIN questions q ON ua.question_id = q.id
        INNER JOIN topics t ON q.topic_id = t.id
        ORDER BY ua.id DESC
        LIMIT 30
      `)
      .all();

    res.json({
      overview,
      heatmap,
      weekly_performance: weeklyPerformance,
      mastery_distribution: masteryDistribution,
      topic_breakdown: topicBreakdown.map((t) => {
        const attempts = Number(t.total_attempts ?? 0);
        const correct = Number(t.correct_attempts ?? 0);
        return {
          ...t,
          total_attempts: attempts,
          correct_attempts: correct,
          accuracy: attempts > 0 ? Math.round((correct / attempts) * 1000) / 10 : 0,
        };
      }),
      recent_answers: recentAnswers,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải thống kê' });
  }
});
