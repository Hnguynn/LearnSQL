import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { getHeatmapData, getWeeklyPerformance, recalculateStatistics } from '../services/streakService.js';
import { getOrCreateTodayProgress } from '../services/dailyService.js';
import { getReviewSummary } from '../services/reviewService.js';

export const dashboardRouter = Router();

dashboardRouter.get('/', (_req, res) => {
  try {
    const db = getDb();
    const stats = recalculateStatistics();
    const todayProgress = getOrCreateTodayProgress();
    const heatmap = getHeatmapData(140);
    const weeklyPerformance = getWeeklyPerformance();
    const reviewSummary = getReviewSummary();

    const topics = db
      .prepare(`
        SELECT
          t.id, t.slug, t.name, t.description, t.order_index,
          t.mastery_level, t.mastery_score,
          COUNT(DISTINCT q.id) AS total_questions,
          COUNT(DISTINCT CASE WHEN l.is_completed = 1 THEN l.id END) AS completed_lessons,
          COUNT(DISTINCT l.id) AS total_lessons
        FROM topics t
        LEFT JOIN questions q ON q.topic_id = t.id
        LEFT JOIN lessons l ON l.topic_id = t.id
        GROUP BY t.id
        ORDER BY t.order_index ASC
      `)
      .all() as Record<string, unknown>[];

    const masteredTopics = topics.filter((t) => t.mastery_level === 'Mastered').length;
    const profile = db.prepare('SELECT * FROM user_profile WHERE id = 1').get();

    res.json({
      profile,
      metrics: {
        current_streak: stats.current_streak,
        longest_streak: stats.longest_streak,
        total_study_days: stats.total_study_days,
        total_questions: stats.total_questions_answered,
        total_correct: stats.total_correct,
        accuracy: stats.accuracy,
        mastered_topics: masteredTopics,
        total_topics: topics.length,
        milestones_reached: stats.milestones_reached,
        due_reviews: reviewSummary.due_today,
        wrong_reviews: reviewSummary.wrong,
      },
      today: {
        study_date: todayProgress.study_date,
        day_number: todayProgress.day_number,
        lesson1_title: todayProgress.lesson1?.title ?? '',
        lesson1_done: todayProgress.lesson1_done,
        lesson2_title: todayProgress.lesson2?.title ?? '',
        lesson2_done: todayProgress.lesson2_done,
        question1_title: todayProgress.question1?.title ?? '',
        question1_done: todayProgress.question1_done,
        question2_title: todayProgress.question2?.title ?? '',
        question2_done: todayProgress.question2_done,
        completed_tasks: todayProgress.completed_tasks,
        total_tasks: todayProgress.total_tasks,
        is_completed: todayProgress.is_completed,
        quiz_unlocked: todayProgress.quiz_unlocked,
      },
      heatmap,
      weekly_performance: weeklyPerformance,
      topic_mastery: topics,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải Dashboard' });
  }
});
