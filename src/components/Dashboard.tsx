import { Clock, Trees } from 'lucide-react';

interface DashboardProps {
  totalSeconds: number;
  totalTrees: number;
  totalApples?: number;
  statsTitle?: string;
}

export default function Dashboard({ totalSeconds, totalTrees, totalApples = 0, statsTitle = "Your Forest Growth" }: DashboardProps) {
  // Format total seconds into hours, minutes, seconds
  const formatTotalTime = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;

    const parts = [];
    if (hrs > 0) parts.push(`${hrs}h`);
    if (mins > 0 || hrs > 0) parts.push(`${mins}m`);
    parts.push(`${secs}s`);

    return parts.join(' ');
  };

  return (
    <div className="w-full bg-white rounded-2xl p-4 border border-natural-border shadow-sm flex flex-col sm:flex-row items-center sm:justify-between gap-3 transition-all">
      <div className="flex flex-col gap-0.5 items-center sm:items-start text-center sm:text-left">
        <span className="text-[10px] font-bold uppercase tracking-widest text-natural-muted font-sans">
          {statsTitle}
        </span>
        <h2 className="text-base font-serif font-semibold text-natural-primary">Sanctuary Stats</h2>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 w-full sm:w-auto">
        {/* Total Time Spent */}
        <div className="flex items-center gap-1.5 bg-natural-bg/50 px-2 py-1 rounded-xl border border-natural-border/60">
          <Clock className="w-3 h-3 text-natural-primary" />
          <div className="flex flex-col items-start leading-none">
            <span className="text-[8px] uppercase tracking-wider text-natural-muted font-semibold">Total Time</span>
            <span className="text-xs font-bold font-mono text-natural-text mt-0.5">
              {formatTotalTime(totalSeconds)}
            </span>
          </div>
        </div>

        {/* Total Trees Planted */}
        <div className="flex items-center gap-1.5 bg-natural-bg/50 px-2 py-1 rounded-xl border border-natural-border/60">
          <Trees className="w-3 h-3 text-natural-primary" />
          <div className="flex flex-col items-start leading-none">
            <span className="text-[8px] uppercase tracking-wider text-natural-muted font-semibold">Planted</span>
            <span className="text-xs font-bold font-mono text-natural-text mt-0.5">
              {totalTrees} {totalTrees === 1 ? 'tree' : 'trees'}
            </span>
          </div>
        </div>

        {/* Total Apples Harvested */}
        <div className="flex items-center gap-1.5 bg-natural-bg/50 px-2 py-1 rounded-xl border border-natural-border/60">
          <span className="text-xs">🍎</span>
          <div className="flex flex-col items-start leading-none">
            <span className="text-[8px] uppercase tracking-wider text-natural-muted font-semibold">Apples</span>
            <span className="text-xs font-bold font-mono text-natural-text mt-0.5">
              {totalApples} {totalApples === 1 ? 'apple' : 'apples'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
