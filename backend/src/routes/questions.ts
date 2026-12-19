import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { executeSandboxQuery, getSandboxSchemaInfo } from '../services/sandboxExecutor.js';
import { evaluateAnswer } from '../services/quizEvaluator.js';

export const questionsRouter = Router();

questionsRouter.get('/schema', (_req, res) => {
  try {
    res.json({ tables: getSandboxSchemaInfo() });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi đọc schema sandbox' });
  }
});

questionsRouter.post('/run-sql', (req, res) => {
  try {
    const { sql } = req.body ?? {};
    if (typeof sql !== 'string') {
      res.status(400).json({ error: 'Vui lòng cung cấp câu truy vấn SQL.' });
      return;
    }
    const execResult = executeSandboxQuery(sql);
    if (!execResult.ok) {
      res.status(400).json({ ok: false, error: execResult.error });
      return;
    }
    res.json({ ok: true, ...execResult.result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Lỗi thực thi SQL' });
  }
});

questionsRouter.get('/', (req, res) => {
  try {
    const db = getDb();
    const { search, topic, difficulty, source, status } = req.query;

    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (typeof search === 'string' && search.trim()) {
      const like = `%${search.trim()}%`;
      conditions.push('(q.title LIKE ? OR q.prompt_md LIKE ? OR COALESCE(q.doc_ref, \'\') LIKE ?)');
      params.push(like, like, like);
    }
    if (typeof topic === 'string' && topic && topic !== 'all') {
      conditions.push('t.slug = ?');
      params.push(topic);
    }
    if (typeof difficulty === 'string' && difficulty && difficulty !== 'all') {
      conditions.push('q.difficulty = ?');
      params.push(difficulty);
    }
    if (typeof source === 'string' && source && source !== 'all') {
      conditions.push('q.source = ?');
      params.push(source);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let rows = db
      .prepare(`
        SELECT
          q.id, q.topic_id, q.lesson_id, q.doc_ref, q.source, q.question_type,
          q.difficulty, q.title, q.prompt_md, q.schema_hint, q.requires_order,
          t.name AS topic_name, t.slug AS topic_slug,
          rs.repetition_stage, rs.ease_status, rs.next_review_date,
          COALESCE(rs.correct_count, 0) AS correct_count,
          COALESCE(rs.wrong_count, 0) AS wrong_count,
          (SELECT COUNT(*) FROM user_answers ua WHERE ua.question_id = q.id) AS attempt_count,
          (SELECT ua.is_correct FROM user_answers ua WHERE ua.question_id = q.id ORDER BY ua.id DESC LIMIT 1) AS last_is_correct
        FROM questions q
        INNER JOIN topics t ON q.topic_id = t.id
        LEFT JOIN review_schedule rs ON rs.question_id = q.id
        ${whereSql}
        ORDER BY t.order_index ASC, q.order_index ASC
      `)
      .all(...params) as Record<string, unknown>[];

    if (status === 'done') {
      rows = rows.filter((r) => Number(r.attempt_count) > 0);
    } else if (status === 'todo') {
      rows = rows.filter((r) => Number(r.attempt_count) === 0);
    } else if (status === 'correct') {
      rows = rows.filter((r) => Number(r.last_is_correct) === 1);
    } else if (status === 'wrong') {
      rows = rows.filter((r) => Number(r.attempt_count) > 0 && Number(r.last_is_correct) === 0);
    }

    const topics = db.prepare('SELECT id, slug, name FROM topics ORDER BY order_index ASC').all();

    res.json({
      questions: rows.map((r) => ({ ...r, requires_order: r.requires_order === 1 })),
      topics,
      total: rows.length,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải ngân hàng câu hỏi' });
  }
});

questionsRouter.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const question = db
      .prepare(`
        SELECT q.*, t.name AS topic_name, t.slug AS topic_slug,
               rs.repetition_stage, rs.ease_status, rs.next_review_date, rs.correct_count, rs.wrong_count
        FROM questions q
        INNER JOIN topics t ON q.topic_id = t.id
        LEFT JOIN review_schedule rs ON rs.question_id = q.id
        WHERE q.id = ?
      `)
      .get(id) as Record<string, unknown> | undefined;

    if (!question) {
      res.status(404).json({ error: 'Không tìm thấy câu hỏi.' });
      return;
    }

    const options =
      question.question_type === 'multiple_choice'
        ? db
            .prepare('SELECT id, label, content FROM question_options WHERE question_id = ? ORDER BY label ASC')
            .all(id)
        : [];

    const history = db
      .prepare(`
        SELECT id, submitted_sql, selected_option_id, is_correct, error_message, execution_ms, context, created_at
        FROM user_answers
        WHERE question_id = ?
        ORDER BY id DESC
        LIMIT 20
      `)
      .all(id);

    res.json({
      ...question,
      requires_order: question.requires_order === 1,
      options,
      history,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải chi tiết câu hỏi' });
  }
});

questionsRouter.post('/:id/submit', (req, res) => {
  try {
    const questionId = Number(req.params.id);
    const { submittedSql, selectedOptionId, context } = req.body ?? {};
    const validContext = context === 'daily' || context === 'review' ? context : 'practice';
    const result = evaluateAnswer({
      questionId,
      submittedSql: typeof submittedSql === 'string' ? submittedSql : undefined,
      selectedOptionId: selectedOptionId !== undefined ? Number(selectedOptionId) : undefined,
      context: validContext,
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi kiểm tra đáp án' });
  }
});
