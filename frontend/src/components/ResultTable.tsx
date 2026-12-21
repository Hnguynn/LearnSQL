import type { QueryResult } from '../types';

export function ResultTable({ result, title }: { result: QueryResult; title?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/80">
      <div className="flex items-center justify-between bg-slate-100 px-3.5 py-2 text-xs text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
        <span className="font-semibold">{title ?? 'Kết quả truy vấn'}</span>
        <span>
          {result.rows.length} dòng · {result.columns.length} cột · {result.executionMs} ms
        </span>
      </div>
      {result.rows.length === 0 ? (
        <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Truy vấn không trả về dòng nào (0 rows).
        </div>
      ) : (
        <div className="max-h-96 overflow-auto overscroll-contain">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-700/70">
            <thead className="sticky top-0 z-10 bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <tr>
                {result.columns.map((col, idx) => (
                  <th key={`${col}-${idx}`} className="whitespace-nowrap px-3.5 py-2 font-semibold">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-950/60">
              {result.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {result.columns.map((col, cIdx) => {
                    const val = row[col];
                    return (
                      <td
                        key={`${rIdx}-${cIdx}`}
                        className="whitespace-nowrap px-3.5 py-2 font-mono text-slate-700 dark:text-slate-300"
                      >
                        {val === null || val === undefined ? (
                          <span className="italic text-slate-400">NULL</span>
                        ) : (
                          String(val)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
