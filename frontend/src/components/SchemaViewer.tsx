import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Database, KeyRound } from 'lucide-react';
import { api } from '../api';
import type { SchemaTableInfo } from '../types';

export function SchemaViewer({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [tables, setTables] = useState<SchemaTableInfo[]>([]);
  const [activeTable, setActiveTable] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (open && !loaded) {
      api
        .get<{ tables: SchemaTableInfo[] }>('/questions/schema')
        .then((res) => {
          setTables(res.tables);
          if (res.tables.length > 0) setActiveTable(res.tables[0].name);
          setLoaded(true);
        })
        .catch(() => {});
    }
  }, [open, loaded]);

  const current = tables.find((t) => t.name === activeTable);

  return (
    <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50"
      >
        <span className="flex items-center gap-2">
          <Database className="h-4 w-4 text-blue-500" />
          Xem cấu trúc bảng & dữ liệu mẫu (CSDL Công ty - 7 bảng)
        </span>
        {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>

      {open && (
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {tables.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setActiveTable(t.name)}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono transition-colors ${
                  activeTable === t.name
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {t.name} ({t.rowCount})
              </button>
            ))}
          </div>

          {current && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {current.columns.map((c) => (
                  <span
                    key={c.name}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-800"
                  >
                    {c.pk && <KeyRound className="h-3 w-3 text-amber-500" />}
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{c.name}</span>
                    <span className="text-slate-500 dark:text-slate-400">{c.type}</span>
                  </span>
                ))}
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300">
                  <span className="font-semibold">
                    Hiển thị {current.sampleRows.length}/{current.rowCount} dòng
                  </span>
                  {current.sampleRows.length > 5 && <span>Cuộn xuống để xem thêm</span>}
                </div>
                <div className="max-h-80 overflow-auto overscroll-contain">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-[11px] dark:divide-slate-800">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800">
                      <tr>
                        {current.columns.map((c) => (
                          <th key={c.name} className="whitespace-nowrap px-2.5 py-1.5 font-semibold">
                            {c.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {current.sampleRows.map((row, idx) => (
                        <tr key={idx}>
                          {current.columns.map((c) => (
                            <td key={c.name} className="whitespace-nowrap px-2.5 py-1.5 font-mono text-slate-600 dark:text-slate-300">
                              {row[c.name] === null ? <span className="italic text-slate-400">NULL</span> : String(row[c.name])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
