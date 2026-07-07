import { useState, useMemo, useEffect } from 'react';
import { SessionLog, TREE_DEFINITIONS } from '../types';
import { Calendar, Trash2, Award, Zap, ChevronDown, Clock } from 'lucide-react';
import {
  getTodayRange,
  getCurrentWeekRange,
  getMonthRange,
  getYearRange,
  getAvailableMonths,
  getAvailableYears,
  formatMonthKeyToReadable,
} from '../utils/dateRange';

type HistoryFilter = 'today' | 'weeks' | 'months' | 'years';

interface HistoryLogProps {
  logs: SessionLog[];
  onClearHistory: () => void;
  activeFilter: HistoryFilter;
  onFilterChange: (filter: HistoryFilter) => void;
  selectedMonthKey: string;
  onMonthKeyChange: (key: string) => void;
  selectedYearKey: string;
  onYearKeyChange: (key: string) => void;
}

export default function HistoryLog({
  logs,
  onClearHistory,
  activeFilter,
  onFilterChange,
  selectedMonthKey,
  onMonthKeyChange,
  selectedYearKey,
  onYearKeyChange,
}: HistoryLogProps) {
  const hasLogs = logs.length > 0;
  const [isConfirmingClear, setIsConfirmingClear] = useState<boolean>(false);

  // Extract available months and years from history logs
  const availableMonths = useMemo(() => getAvailableMonths(logs), [logs]);
  const availableYears = useMemo(() => getAvailableYears(logs), [logs]);

  // Set default keys if they are not yet set
  useEffect(() => {
    if (!selectedMonthKey && availableMonths.length > 0) {
      onMonthKeyChange(availableMonths[0]);
    }
    if (!selectedYearKey && availableYears.length > 0) {
      onYearKeyChange(availableYears[0]);
    }
  }, [availableMonths, availableYears, selectedMonthKey, selectedYearKey, onMonthKeyChange, onYearKeyChange]);

  // Formatting helpers
  const formatTimeHM = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDateReadable = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatFullDate = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDurationReadable = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const parts = [];
    if (hrs > 0) parts.push(`${hrs}h`);
    if (mins > 0) parts.push(`${mins}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);
    return parts.join(' ');
  };

  // Get active range timestamps
  const activeRange = useMemo(() => {
    const nowMs = Date.now();
    if (activeFilter === 'today') {
      return getTodayRange(nowMs);
    } else if (activeFilter === 'weeks') {
      return getCurrentWeekRange(nowMs);
    } else if (activeFilter === 'months') {
      const key = selectedMonthKey || availableMonths[0] || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      return getMonthRange(key);
    } else {
      const key = selectedYearKey || availableYears[0] || String(new Date().getFullYear());
      return getYearRange(key);
    }
  }, [activeFilter, selectedMonthKey, selectedYearKey, availableMonths, availableYears]);

  // 1. FILTERED LOGS
  const filteredLogs = useMemo(() => {
    return logs.filter(
      (log) => log.timestamp >= activeRange.startMs && log.timestamp < activeRange.endMs
    );
  }, [logs, activeRange]);

  // 2. GROUPED LOGS BY VIEW MODE
  const renderedListItems = useMemo(() => {
    if (activeFilter === 'today') {
      // Direct logs, sorted descending by timestamp
      return [...filteredLogs]
        .sort((a, b) => b.timestamp - a.timestamp)
        .map((log) => {
          const def = TREE_DEFINITIONS[log.treeType];
          const apples = log.completed ? Math.floor(log.extraTimeSeconds / 30) : 0;
          return {
            id: log.id,
            title: def.name,
            subTitle: `${formatDateReadable(log.timestamp)}, ${formatTimeHM(log.timestamp)}`,
            durationText: formatDurationReadable(log.durationSeconds),
            treesCount: log.treesPlantedCount,
            applesCount: apples,
            completed: log.completed,
            iconChar: def.name.charAt(0),
            colors: def.colors,
          };
        });
    }

    if (activeFilter === 'weeks' || activeFilter === 'months') {
      // Grouped by date (YYYY-MM-DD)
      const groups: Record<string, { timestamp: number; duration: number; trees: number; apples: number }> = {};
      
      filteredLogs.forEach((log) => {
        const d = new Date(log.timestamp);
        const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        
        if (!groups[dateKey]) {
          groups[dateKey] = {
            timestamp: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
            duration: 0,
            trees: 0,
            apples: 0,
          };
        }
        groups[dateKey].duration += log.durationSeconds;
        groups[dateKey].trees += log.treesPlantedCount;
        if (log.completed) {
          groups[dateKey].apples += Math.floor(log.extraTimeSeconds / 30);
        }
      });

      return Object.entries(groups)
        .map(([dateKey, data]) => ({
          id: dateKey,
          title: formatFullDate(data.timestamp),
          subTitle: activeFilter === 'weeks' ? 'This week' : 'This month',
          durationText: formatDurationReadable(data.duration),
          treesCount: data.trees,
          applesCount: data.apples,
          completed: true,
          iconChar: '📅',
          colors: null,
        }))
        .sort((a, b) => b.id.localeCompare(a.id));
    }

    if (activeFilter === 'years') {
      // Grouped by Month (YYYY-MM)
      const groups: Record<string, { timestamp: number; duration: number; trees: number; apples: number; monthKey: string }> = {};
      
      filteredLogs.forEach((log) => {
        const d = new Date(log.timestamp);
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        
        if (!groups[monthKey]) {
          groups[monthKey] = {
            timestamp: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
            duration: 0,
            trees: 0,
            apples: 0,
            monthKey,
          };
        }
        groups[monthKey].duration += log.durationSeconds;
        groups[monthKey].trees += log.treesPlantedCount;
        if (log.completed) {
          groups[monthKey].apples += Math.floor(log.extraTimeSeconds / 30);
        }
      });

      return Object.entries(groups)
        .map(([monthKey, data]) => ({
          id: monthKey,
          title: new Date(data.timestamp).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          subTitle: 'Monthly summary',
          durationText: formatDurationReadable(data.duration),
          treesCount: data.trees,
          applesCount: data.apples,
          completed: true,
          iconChar: '🗓️',
          colors: null,
        }))
        .sort((a, b) => b.id.localeCompare(a.id));
    }

    return [];
  }, [activeFilter, filteredLogs]);

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Header and Clear Action */}
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold uppercase tracking-wider text-natural-muted">
          Focus History
        </span>
        <div className="flex items-center gap-1.5">
          {hasLogs && (
            <div className="flex items-center gap-1.5">
              {isConfirmingClear ? (
                <div className="flex items-center gap-1.5 bg-red-50/60 px-2 py-1 rounded-lg border border-red-100 animate-fade-in">
                  <span className="text-[10px] font-semibold text-red-700">Clear?</span>
                  <button
                    onClick={() => {
                      onClearHistory();
                      setIsConfirmingClear(false);
                    }}
                    className="text-[10px] font-bold text-white bg-red-600 hover:bg-red-700 px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setIsConfirmingClear(false)}
                    className="text-[10px] font-bold text-natural-primary bg-natural-light/60 hover:bg-natural-light px-1.5 py-0.5 rounded border border-natural-border cursor-pointer transition-colors"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  id="clear-history-btn"
                  onClick={() => setIsConfirmingClear(true)}
                  className="text-[10px] flex items-center gap-1 text-red-600 hover:text-red-700 transition-colors cursor-pointer bg-red-50/60 px-2 py-1 rounded-lg border border-red-100"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Filter Tabs Switcher */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-natural-light/80 rounded-xl border border-natural-border/80 shadow-inner">
        {(['today', 'weeks', 'months', 'years'] as HistoryFilter[]).map((tab) => (
          <button
            key={tab}
            onClick={() => onFilterChange(tab)}
            className={`py-1.5 text-[10px] font-bold rounded-lg transition-all capitalize cursor-pointer ${
              activeFilter === tab
                ? 'bg-natural-primary text-white shadow'
                : 'text-natural-muted hover:text-natural-primary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Dropdown Filters for Months and Years */}
      {activeFilter === 'months' && availableMonths.length > 0 && (
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-natural-border shadow-sm animate-fade-in">
          <span className="text-[10px] font-bold text-natural-muted uppercase">Select Month:</span>
          <div className="relative flex-1">
            <select
              value={selectedMonthKey}
              onChange={(e) => onMonthKeyChange(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-natural-text pr-6 py-0.5 outline-none cursor-pointer appearance-none"
            >
              {availableMonths.map((mKey) => (
                <option key={mKey} value={mKey}>
                  {formatMonthKeyToReadable(mKey)}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-natural-muted absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      )}

      {activeFilter === 'years' && availableYears.length > 0 && (
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-natural-border shadow-sm animate-fade-in">
          <span className="text-[10px] font-bold text-natural-muted uppercase">Select Year:</span>
          <div className="relative flex-1">
            <select
              value={selectedYearKey}
              onChange={(e) => onYearKeyChange(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-natural-text pr-6 py-0.5 outline-none cursor-pointer appearance-none"
            >
              {availableYears.map((yKey) => (
                <option key={yKey} value={yKey}>
                  {yKey} Calendar Year
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-natural-muted absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      )}

      {/* History List or Empty State */}
      {!hasLogs ? (
        <div className="bg-natural-soft rounded-2xl p-6 text-center border border-natural-border text-natural-muted text-xs flex flex-col items-center justify-center">
          <span>No focus sessions logged yet. Your hard work will appear here!</span>
        </div>
      ) : renderedListItems.length === 0 ? (
        <div className="bg-natural-soft/40 rounded-2xl p-5 text-center border border-natural-border/60 text-natural-muted text-[11px] italic">
          No focus entries found for this selected period range.
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
          {renderedListItems.map((item) => {
            const hasColors = item.colors !== null;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  item.completed
                    ? 'bg-white border-natural-border hover:border-natural-muted'
                    : 'bg-natural-soft/40 border-natural-border/50 opacity-80'
                }`}
              >
                {/* Left side: Species/Date Icon and Titles */}
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm"
                    style={{
                      backgroundColor: hasColors && item.completed ? `${item.colors.leaves}15` : '#F0F0E8',
                      color: hasColors && item.completed ? item.colors.leaves : '#8A8A70',
                    }}
                  >
                    <span>{item.iconChar}</span>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-xs font-serif font-bold text-natural-text leading-tight">
                      {item.title}
                    </span>
                    <span className="text-[9px] text-natural-muted flex items-center gap-1 mt-0.5 font-mono">
                      <Calendar className="w-2.5 h-2.5" />
                      {item.subTitle}
                    </span>
                  </div>
                </div>

                {/* Right side: Stats */}
                <div className="flex items-center gap-3">
                  {/* Focus duration */}
                  <div className="flex flex-col items-end leading-tight">
                    <span className="text-[8px] uppercase tracking-wider text-natural-muted font-bold font-sans">Duration</span>
                    <span className="text-[11px] font-semibold text-natural-text font-mono mt-0.5">
                      {item.durationText}
                    </span>
                  </div>

                  {/* Trees & Apples */}
                  <div className="flex flex-col items-end leading-tight gap-0.5 min-w-[70px]">
                    {item.completed ? (
                      <>
                        {item.treesCount > 0 && (
                          <span className="text-[9px] text-natural-primary font-bold uppercase tracking-wider flex items-center gap-0.5 justify-end">
                            <Award className="w-2.5 h-2.5 text-amber-500" />
                            +{item.treesCount} {item.treesCount === 1 ? 'tree' : 'trees'}
                          </span>
                        )}
                        {item.applesCount > 0 && (
                          <span className="text-[9px] text-red-600 font-bold uppercase tracking-wider flex items-center gap-0.5 justify-end">
                            🍎 +{item.applesCount} {item.applesCount === 1 ? 'apple' : 'apples'}
                          </span>
                        )}
                        {item.treesCount === 0 && item.applesCount === 0 && (
                          <span className="text-[9px] text-natural-muted font-semibold italic">Focused</span>
                        )}
                      </>
                    ) : (
                      <span className="text-[8px] text-red-600 font-bold uppercase tracking-wider bg-red-50 px-1 py-0.5 rounded border border-red-100">
                        Failed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {hasLogs && (
        <div className="flex items-center gap-1.5 text-[10px] text-natural-muted justify-center mt-1">
          <Zap className="w-3 h-3 text-amber-500" />
          <span>
            {activeFilter === 'today'
              ? 'Today includes sessions focused between 4:00 AM today and 4:00 AM tomorrow.'
              : 'Switch tabs to see summaries organized across Weeks, Months, or Years.'}
          </span>
        </div>
      )}
    </div>
  );
}
