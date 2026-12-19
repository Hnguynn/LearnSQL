import { getDb } from '../db/connection.js';
import { executeSandboxQuery, type QueryResult } from './sandboxExecutor.js';
import { recordReviewResult } from './reviewService.js';
import { recalculateTopicMastery } from './masteryService.js';
import { recalculateStatistics } from './streakService.js';
import { getLocalDateString } from '../utils/date.js';

export interface EvaluationResult {
  is_correct: boolean;
  error_message: string | null;
  user_result: QueryResult | null;
  expected_result: QueryResult | null;
  solution_sql: string | null;
  explanation_md: string;
  correct_option_id?: number | null;
  execution_ms: number;
}

function normalizeCellValue(val: unknown): string {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    // Handle floating point precision differences like 24500.0000001 vs 24500
    if (Number.isInteger(val)) return String(val);
    return val.toFixed(4).replace(/\.?0+$/, '');
  }
  if (typeof val === 'boolean') return val ? '1' : '0';
  return String(val).trim();
}

function rowToTuple(row: Record<string, unknown>, columns: string[]): string[] {
  return columns.map((c) => normalizeCellValue(row[c]));
}

function compareResultSets(
  userRes: QueryResult,
  expectedRes: QueryResult,
  requiresOrder: boolean
): { match: boolean; reason: string | null } {
  if (userRes.columns.length !== expectedRes.columns.length) {
    return {
      match: false,
      reason: `Số lượng cột chưa khớp: bạn trả về ${userRes.columns.length} cột (${userRes.columns.join(', ')}), nhưng đáp án cần ${expectedRes.columns.length} cột (${expectedRes.columns.join(', ')}).`,
    };
  }

  if (userRes.rows.length !== expectedRes.rows.length) {
    return {
      match: false,
      reason: `Số lượng dòng chưa khớp: bạn trả về ${userRes.rows.length} dòng, nhưng đáp án cần ${expectedRes.rows.length} dòng. Hãy kiểm tra lại điều kiện WHERE, JOIN, GROUP BY hoặc HAVING.`,
    };
  }

  const userTuples = userRes.rows.map((r) => rowToTuple(r, userRes.columns));
  const expTuples = expectedRes.rows.map((r) => rowToTuple(r, expectedRes.columns));

  const serialize = (t: string[]) => JSON.stringify(t);

  if (requiresOrder) {
    for (let i = 0; i < userTuples.length; i++) {
      if (serialize(userTuples[i]) !== serialize(expTuples[i])) {
        // Check if it's just wrong sort order
        const sortedUser = [...userTuples].map(serialize).sort();
        const sortedExp = [...expTuples].map(serialize).sort();
        if (JSON.stringify(sortedUser) === JSON.stringify(sortedExp)) {
          return {
            match: false,
            reason: 'Dữ liệu đúng nhưng thứ tự sắp xếp (ORDER BY ASC/DESC) chưa chính xác. Hãy kiểm tra lại yêu cầu sắp xếp của đề bài.',
          };
        }
        return {
          match: false,
          reason: `Giá trị dữ liệu chưa khớp ở dòng thứ ${i + 1}. Hãy đối chiếu bảng kết quả của bạn với bảng kết quả mong đợi.`,
        };
      }
    }
    return { match: true, reason: null };
  }

  // Order-insensitive comparison: compare sorted serialized tuples
  const sortedUser = userTuples.map(serialize).sort();
  const sortedExp = expTuples.map(serialize).sort();
  for (let i = 0; i < sortedUser.length; i++) {
    if (sortedUser[i] !== sortedExp[i]) {
      return {
        match: false,
        reason: 'Số dòng và số cột khớp, nhưng giá trị dữ liệu trong các dòng chưa trùng khớp với đáp án mong đợi.',
      };
    }
  }
  return { match: true, reason: null };
}

export function evaluateAnswer(params: {
  questionId: number;
  submittedSql?: string;
  selectedOptionId?: number;
  context: 'daily' | 'practice' | 'review';
  referenceDate?: string;
}): EvaluationResult {
  const db = getDb();
  const today = params.referenceDate ?? getLocalDateString();

  const question = db
    .prepare('SELECT * FROM questions WHERE id = ?')
    .get(params.questionId) as {
    id: number;
    topic_id: number;
    question_type: 'sql' | 'multiple_choice';
    solution_sql: string | null;
    explanation_md: string;
    requires_order: number;
    required_patterns_json: string | null;
  } | undefined;

  if (!question) {
    throw new Error('Không tìm thấy câu hỏi.');
  }

  let isCorrect = false;
  let errorMessage: string | null = null;
  let userResult: QueryResult | null = null;
  let expectedResult: QueryResult | null = null;
  let executionMs = 0;
  let correctOptionId: number | null = null;

  if (question.question_type === 'multiple_choice') {
    const correctOpt = db
      .prepare('SELECT id, label, content FROM question_options WHERE question_id = ? AND is_correct = 1')
      .get(question.id) as { id: number; label: string; content: string } | undefined;

    correctOptionId = correctOpt?.id ?? null;

    if (!params.selectedOptionId) {
      isCorrect = false;
      errorMessage = 'Vui lòng chọn một đáp án trước khi kiểm tra.';
    } else if (correctOpt && params.selectedOptionId === correctOpt.id) {
      isCorrect = true;
    } else {
      isCorrect = false;
      errorMessage = `Chưa chính xác. Đáp án đúng là phương án ${correctOpt?.label ?? ''}. Hãy đọc giải thích bên dưới để hiểu rõ hơn.`;
    }
  } else {
    const submitted = (params.submittedSql ?? '').trim();
    const expectedExec = executeSandboxQuery(question.solution_sql ?? '');
    if (expectedExec.ok) {
      expectedResult = expectedExec.result;
    }

    const userExec = executeSandboxQuery(submitted);
    if (!userExec.ok) {
      isCorrect = false;
      errorMessage = userExec.error;
    } else {
      userResult = userExec.result;
      executionMs = userExec.result.executionMs;

      if (!expectedResult) {
        isCorrect = false;
        errorMessage = 'Lỗi hệ thống: Không thể thực thi đáp án chuẩn.';
      } else {
        const cmp = compareResultSets(userResult, expectedResult, question.requires_order === 1);
        if (!cmp.match) {
          isCorrect = false;
          errorMessage = cmp.reason;
        } else {
          // Optional structural check for SQL constructs (e.g. CTE WITH, UNION, CASE, OVER)
          let patternFailed: string | null = null;
          if (question.required_patterns_json) {
            try {
              const patterns = JSON.parse(question.required_patterns_json) as string[];
              for (const p of patterns) {
                const re = new RegExp(p, 'i');
                if (!re.test(submitted)) {
                  patternFailed = p;
                  break;
                }
              }
            } catch {
              // ignore invalid regex config
            }
          }

          if (patternFailed) {
            isCorrect = false;
            errorMessage = `Kết quả dữ liệu đúng, nhưng đề bài yêu cầu bạn thực hành cú pháp \`${patternFailed.replace(/\\\s\+/g, ' ').replace(/\\\(/g, '(').replace(/^\^/, '')}\`. Hãy viết lại câu truy vấn sử dụng cú pháp đó nhé!`;
          } else {
            isCorrect = true;
          }
        }
      }
    }
  }

  // Persist user answer
  db.prepare(`
    INSERT INTO user_answers (
      question_id, submitted_sql, selected_option_id, is_correct,
      error_message, execution_ms, context
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    question.id,
    question.question_type === 'sql' ? (params.submittedSql ?? '') : null,
    question.question_type === 'multiple_choice' ? (params.selectedOptionId ?? null) : null,
    isCorrect ? 1 : 0,
    errorMessage,
    Math.round(executionMs),
    params.context
  );

  // Record study session
  const activityType = params.context === 'daily' ? 'daily_quiz' : params.context;
  db.prepare(`
    INSERT INTO study_sessions (study_date, activity_type, duration_seconds, items_completed)
    VALUES (?, ?, 60, 1)
  `).run(today, activityType);

  // Update spaced repetition review schedule
  recordReviewResult(question.id, isCorrect, today);

  // Recalculate topic mastery
  recalculateTopicMastery(question.topic_id);

  // Recalculate user stats
  recalculateStatistics(today);

  return {
    is_correct: isCorrect,
    error_message: errorMessage,
    user_result: userResult,
    expected_result: expectedResult,
    solution_sql: question.solution_sql,
    explanation_md: question.explanation_md,
    correct_option_id: correctOptionId,
    execution_ms: executionMs,
  };
}
