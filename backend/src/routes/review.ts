import { Router } from 'express';
import { getReviewItems, getReviewSummary, type ReviewCategory } from '../services/reviewService.js';
import { evaluateAnswer } from '../services/quizEvaluator.js';

export const reviewRouter = Router();

reviewRouter.get('/summary', (_req, res) => {
  try {
    res.json(getReviewSummary());
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải tóm tắt ôn tập' });
  }
});

reviewRouter.get('/items', (req, res) => {
  try {
    const cat = req.query.category as ReviewCategory | undefined;
    const allowed: ReviewCategory[] = ['wrong', 'due_today', 'not_mastered', 'mastered'];
    const validCat = cat && allowed.includes(cat) ? cat : undefined;
    res.json({
      summary: getReviewSummary(),
      items: getReviewItems(validCat),
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải danh sách ôn tập' });
  }
});

reviewRouter.post('/:id/submit', (req, res) => {
  try {
    const questionId = Number(req.params.id);
    const { submittedSql, selectedOptionId } = req.body ?? {};
    const evaluation = evaluateAnswer({
      questionId,
      submittedSql: typeof submittedSql === 'string' ? submittedSql : undefined,
      selectedOptionId: selectedOptionId !== undefined ? Number(selectedOptionId) : undefined,
      context: 'review',
    });
    res.json({
      evaluation,
      summary: getReviewSummary(),
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi chấm bài ôn tập' });
  }
});
