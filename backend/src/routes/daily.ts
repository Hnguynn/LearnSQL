import { Router } from 'express';
import {
  completeDailyLesson,
  getOrCreateTodayProgress,
  submitDailyAnswer,
} from '../services/dailyService.js';

export const dailyRouter = Router();

dailyRouter.get('/', (_req, res) => {
  try {
    const progress = getOrCreateTodayProgress();
    res.json(progress);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải bài học hôm nay' });
  }
});

dailyRouter.post('/lessons/:id/complete', (req, res) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      res.status(400).json({ error: 'Mã bài học không hợp lệ.' });
      return;
    }
    const progress = completeDailyLesson(lessonId);
    res.json(progress);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi cập nhật bài học' });
  }
});

dailyRouter.post('/questions/:id/submit', (req, res) => {
  try {
    const questionId = Number(req.params.id);
    const { submittedSql, selectedOptionId } = req.body ?? {};
    const result = submitDailyAnswer({
      questionId,
      submittedSql: typeof submittedSql === 'string' ? submittedSql : undefined,
      selectedOptionId: selectedOptionId !== undefined ? Number(selectedOptionId) : undefined,
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi chấm bài thực hành' });
  }
});
