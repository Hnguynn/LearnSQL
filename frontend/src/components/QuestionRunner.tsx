import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  Play,
  Send,
  XCircle,
} from 'lucide-react';
import { api } from '../api';
import type { EvaluationResult, QueryResult, QuestionDetail, QuestionHistoryItem } from '../types';
import { DifficultyBadge, SourceBadge } from './Badges';
import { SqlEditor } from './SqlEditor';
import { ResultTable } from './ResultTable';
import { SchemaViewer } from './SchemaViewer';

interface QuestionRunnerProps {
  question: QuestionDetail;
  context: 'daily' | 'practice' | 'review';
  theme: 'dark' | 'light';
  onEvaluated?: (evalResult: EvaluationResult) => void;
  submitEndpoint?: string;
}

export function QuestionRunner({
  question,
  context,
  theme,
  onEvaluated,
  submitEndpoint,
}: QuestionRunnerProps) {
  const [sqlText, setSqlText] = useState('');
  const [selectedOptId, setSelectedOptId] = useState<number | null>(null);
  const [runResult, setRunResult] = useState<QueryResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<QuestionHistoryItem[]>(question.history ?? []);

  // Reset state when switching question
  useEffect(() => {
    setSqlText('');
    setSelectedOptId(null);
    setRunResult(null);
    setRunError(null);
    setEvaluation(null);
    setShowSolution(false);
    setHistory(question.history ?? []);
  }, [question.id, question.history]);

  const handleRunSql = async () => {
    if (!sqlText.trim()) {
      setRunError('Vui lòng nhập câu truy vấn SQL trước khi chạy thử.');
      return;
    }
    setRunning(true);
    setRunError(null);
    try {
      const res = await api.post<QueryResult & { ok: boolean }>('/questions/run-sql', { sql: sqlText });
      setRunResult(res);
    } catch (err) {
      setRunResult(null);
      setRunError(err instanceof Error ? err.message : 'Lỗi chạy thử SQL');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setRunError(null);
    try {
      const endpoint = submitEndpoint ?? `/questions/${question.id}/submit`;
      const payload =
        question.question_type === 'multiple_choice'
          ? { selectedOptionId: selectedOptId ?? undefined, context }
          : { submittedSql: sqlText, context };

      const res = await api.post<EvaluationResult | { evaluation: EvaluationResult }>(endpoint, payload);
      const evalRes: EvaluationResult = 'evaluation' in res ? res.evaluation : res;
      setEvaluation(evalRes);
      if (evalRes.user_result) setRunResult(evalRes.user_result);
      if (evalRes.is_correct) setShowSolution(true);

      // Reload attempt history quietly
      api
        .get<QuestionDetail>(`/questions/${question.id}`)
        .then((q) => setHistory(q.history ?? []))
        .catch(() => {});

      if (onEvaluated) onEvaluated(evalRes);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Lỗi kiểm tra đáp án');
    } finally {
      setSubmitting(false);
    }
  };

  const renderFormattedPrompt = (text: string) =>
    text
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-slate-900 dark:text-white">$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-blue-700 dark:bg-slate-800 dark:text-sky-300">$1</code>');

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="space-y-2 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <SourceBadge source={question.source} docRef={question.doc_ref} />
          <DifficultyBadge difficulty={question.difficulty} />
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {question.topic_name}
          </span>
          {question.requires_order && (
            <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              Kiểm tra thứ tự ORDER BY
            </span>
          )}
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{question.title}</h3>
        <p
          className="text-sm leading-relaxed text-slate-700 dark:text-slate-200"
          dangerouslySetInnerHTML={{ __html: renderFormattedPrompt(question.prompt_md) }}
        />
        {question.schema_hint && (
          <div className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
            <span className="font-sans font-semibold text-slate-500 dark:text-slate-400">Gợi ý bảng: </span>
            {question.schema_hint}
          </div>
        )}
      </div>

      {/* Answer input */}
      {question.question_type === 'sql' ? (
        <div className="space-y-3">
          <SchemaViewer />
          <SqlEditor value={sqlText} onChange={setSqlText} onRun={handleRunSql} theme={theme} minHeight="145px" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunSql}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Play className="h-4 w-4 text-emerald-500" />
                {running ? 'Đang chạy...' : 'Chạy thử'}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Đang chấm...' : 'Kiểm tra đáp án'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowHistory((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <History className="h-3.5 w-3.5" />
                  Lịch sử ({history.length})
                </button>
              )}
              {evaluation && (
                <button
                  type="button"
                  onClick={() => setShowSolution((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                >
                  {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showSolution ? 'Ẩn lời giải' : 'Xem lời giải'}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2">
            {question.options.map((opt) => {
              const isSelected = selectedOptId === opt.id;
              const isCorrectChoice = evaluation?.correct_option_id === opt.id;
              let borderCls = 'border-slate-200 hover:border-blue-400 dark:border-slate-700';
              if (evaluation && isCorrectChoice) {
                borderCls = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10';
              } else if (evaluation && isSelected && !evaluation.is_correct) {
                borderCls = 'border-rose-500 bg-rose-50/70 dark:bg-rose-500/10';
              } else if (isSelected) {
                borderCls = 'border-blue-500 bg-blue-50/70 dark:bg-blue-500/10';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedOptId(opt.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors ${borderCls}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {opt.label}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">{opt.content}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !selectedOptId}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Đang chấm...' : 'Kiểm tra đáp án'}
            </button>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <History className="h-3.5 w-3.5" />
                Lịch sử ({history.length})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sandbox run error */}
      {runError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{runError}</span>
        </div>
      )}

      {/* Evaluation feedback */}
      {evaluation && (
        <div
          className={`space-y-2 rounded-xl border px-4 py-3.5 ${
            evaluation.is_correct
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {evaluation.is_correct ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <span>Chính xác! Câu trả lời của bạn hoàn toàn đúng.</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <span>Chưa chính xác. Hãy xem phân tích lỗi bên dưới!</span>
              </>
            )}
          </div>
          {evaluation.error_message && <p className="text-sm">{evaluation.error_message}</p>}
          {(evaluation.is_correct || question.question_type === 'multiple_choice' || showSolution) && (
            <div className="mt-2 border-t border-current/15 pt-2 text-sm">
              <strong className="font-semibold">Giải thích: </strong>
              <span dangerouslySetInnerHTML={{ __html: renderFormattedPrompt(evaluation.explanation_md) }} />
            </div>
          )}
        </div>
      )}

      {/* Solution SQL */}
      {showSolution && evaluation?.solution_sql && (
        <div className="rounded-xl border border-blue-200 bg-slate-900 p-4 text-sky-200 dark:border-blue-500/30">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-blue-400">
            Lời giải tham khảo
          </div>
          <pre className="overflow-x-auto font-mono text-[13px]">{evaluation.solution_sql}</pre>
        </div>
      )}

      {/* User vs Expected result tables */}
      {runResult && <ResultTable result={runResult} title="Kết quả truy vấn của bạn" />}
      {evaluation && !evaluation.is_correct && evaluation.expected_result && (
        <ResultTable result={evaluation.expected_result} title="Kết quả mong đợi" />
      )}

      {/* Attempt history */}
      {showHistory && history.length > 0 && (
        <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Lịch sử các lần trả lời gần đây
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto">
            {history.map((h) => (
              <div
                key={h.id}
                className="flex flex-col gap-1 rounded-lg bg-slate-50 p-2.5 text-xs dark:bg-slate-800/50"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-semibold ${
                      h.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {h.is_correct ? 'Đúng' : 'Sai'} · {h.context}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{h.created_at}</span>
                </div>
                {h.submitted_sql && (
                  <pre className="overflow-x-auto font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    {h.submitted_sql}
                  </pre>
                )}
                {h.error_message && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">{h.error_message}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
