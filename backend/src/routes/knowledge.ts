import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { completeDailyLesson } from '../services/dailyService.js';

export const knowledgeRouter = Router();

knowledgeRouter.get('/', (_req, res) => {
  try {
    const db = getDb();
    const topics = db
      .prepare('SELECT * FROM topics ORDER BY order_index ASC')
      .all() as Record<string, unknown>[];

    const lessons = db
      .prepare(`
        SELECT l.*, t.name AS topic_name, t.slug AS topic_slug
        FROM lessons l
        INNER JOIN topics t ON l.topic_id = t.id
        ORDER BY l.day_number ASC, l.slot_number ASC
      `)
      .all() as Record<string, unknown>[];

    const hydratedLessons = lessons.map((l) => ({
      ...l,
      topic_id: Number(l.topic_id),
      is_completed: l.is_completed === 1,
      component_breakdown: JSON.parse(String(l.component_breakdown_json ?? '[]')),
      common_mistakes: JSON.parse(String(l.common_mistakes_json ?? '[]')),
    }));

    const topicsWithLessons = topics.map((t) => ({
      ...t,
      lessons: hydratedLessons.filter((l) => l.topic_id === t.id),
    }));

    res.json({ topics: topicsWithLessons, lessons: hydratedLessons });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải kho kiến thức' });
  }
});

knowledgeRouter.get('/lessons/:id', (req, res) => {
  try {
    const db = getDb();
    const lessonId = Number(req.params.id);
    const row = db
      .prepare(`
        SELECT l.*, t.name AS topic_name, t.slug AS topic_slug, t.mastery_level, t.mastery_score
        FROM lessons l
        INNER JOIN topics t ON l.topic_id = t.id
        WHERE l.id = ?
      `)
      .get(lessonId) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Không tìm thấy bài học.' });
      return;
    }

    const relatedQuestions = db
      .prepare(`
        SELECT id, title, doc_ref, source, difficulty, question_type
        FROM questions
        WHERE lesson_id = ? OR topic_id = ?
        ORDER BY CASE WHEN lesson_id = ? THEN 0 ELSE 1 END, order_index ASC
        LIMIT 8
      `)
      .all(lessonId, Number(row.topic_id), lessonId);

    res.json({
      ...row,
      is_completed: row.is_completed === 1,
      component_breakdown: JSON.parse(String(row.component_breakdown_json ?? '[]')),
      common_mistakes: JSON.parse(String(row.common_mistakes_json ?? '[]')),
      related_questions: relatedQuestions,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải chi tiết bài học' });
  }
});

knowledgeRouter.post('/lessons/:id/complete', (req, res) => {
  try {
    const lessonId = Number(req.params.id);
    const progress = completeDailyLesson(lessonId);
    res.json({ ok: true, daily_progress: progress });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi đánh dấu bài học' });
  }
});
