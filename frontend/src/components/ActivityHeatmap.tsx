import type { HeatmapCell } from '../types';

export function ActivityHeatmap({ data }: { data: HeatmapCell[] }) {
  // Group into columns of 7 days (weeks)
  const weeks: HeatmapCell[][] = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  const levelColor = (level: HeatmapCell['level']) => {
    switch (level) {
      case 0:
        return 'bg-slate-200 dark:bg-slate-800/90';
      case 1:
        return 'bg-sky-200 dark:bg-blue-900/70';
      case 2:
        return 'bg-sky-400 dark:bg-blue-700';
      case 3:
        return 'bg-blue-500 dark:bg-blue-500';
      case 4:
        return 'bg-blue-700 dark:bg-sky-400';
    }
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1.5">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((cell) => (
                <div
                  key={cell.date}
                  title={`${cell.date}: ${cell.count} hoạt động${cell.completed_day ? ' (Hoàn thành ngày học)' : ''}`}
                  className={`h-3.5 w-3.5 rounded-[3px] transition-colors ${levelColor(cell.level)} ${
                    cell.completed_day ? 'ring-1 ring-emerald-400/70' : ''
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{data.length} ngày gần nhất</span>
        <div className="flex items-center gap-1.5">
          <span>Ít</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`h-3 w-3 rounded-[2px] ${levelColor(lvl as HeatmapCell['level'])}`}
            />
          ))}
          <span>Nhiều</span>
        </div>
      </div>
    </div>
  );
}
