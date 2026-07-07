export const getTodayRange = (nowMs: number = Date.now()) => {
  const d = new Date(nowMs);
  const currentHour = d.getHours();

  const start = new Date(d);
  start.setHours(4, 0, 0, 0);

  if (currentHour < 4) {
    start.setDate(start.getDate() - 1);
  }

  const end = new Date(start);
  end.setDate(start.getDate() + 1);

  return {
    startMs: start.getTime(),
    endMs: end.getTime(),
  };
};

export const getCurrentWeekRange = (nowMs: number = Date.now()) => {
  const d = new Date(nowMs);
  const day = d.getDay(); // 0 is Sunday, 1 is Monday, etc.

  // 0 -> Sunday (6 days since Mon)
  // 1 -> Monday (0 days since Mon)
  const daysSinceMonday = day === 0 ? 6 : day - 1;

  const start = new Date(d);
  start.setDate(d.getDate() - daysSinceMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 7);

  return {
    startMs: start.getTime(),
    endMs: end.getTime(),
  };
};

export const getMonthRange = (monthKey: string) => {
  const [year, month] = monthKey.split('-').map(Number);
  const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
  const end = new Date(year, month, 1, 0, 0, 0, 0);
  return {
    startMs: start.getTime(),
    endMs: end.getTime(),
  };
};

export const getYearRange = (yearKey: string) => {
  const year = Number(yearKey);
  const start = new Date(year, 0, 1, 0, 0, 0, 0);
  const end = new Date(year + 1, 0, 1, 0, 0, 0, 0);
  return {
    startMs: start.getTime(),
    endMs: end.getTime(),
  };
};

export const getAvailableMonths = (logs: { timestamp: number }[]) => {
  const monthsSet = new Set<string>();
  const now = new Date();

  // Always include current month
  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  monthsSet.add(currentKey);

  logs.forEach((log) => {
    const d = new Date(log.timestamp);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthsSet.add(key);
  });

  return Array.from(monthsSet).sort().reverse();
};

export const getAvailableYears = (logs: { timestamp: number }[]) => {
  const yearsSet = new Set<string>();
  const now = new Date();

  // Always include current year
  yearsSet.add(String(now.getFullYear()));

  logs.forEach((log) => {
    const d = new Date(log.timestamp);
    yearsSet.add(String(d.getFullYear()));
  });

  return Array.from(yearsSet).sort().reverse();
};

export const formatMonthKeyToReadable = (monthKey: string) => {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};
