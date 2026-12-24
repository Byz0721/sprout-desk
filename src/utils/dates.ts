import { DeskState, TaskItem } from '../types';

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(key: string, offset: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + offset);
  return formatDateKey(d);
}

export function isWeekendDate(key: string): boolean {
  const day = parseDateKey(key).getDay();
  return day === 0 || day === 6;
}

export function getChineseWeekday(key: string): string {
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[parseDateKey(key).getDay()];
}

export function getGreetingByHour(date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 6) return '夜深了';
  if (h < 11) return '早上好';
  if (h < 14) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

export function getDisplayDateCN(key: string): string {
  const d = parseDateKey(key);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${getChineseWeekday(key)}`;
}

/** Returns Monday..Sunday keys for the week containing `dateKey` */
export function getWeekDateKeys(dateKey: string): string[] {
  const d = parseDateKey(dateKey);
  const day = d.getDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(d);
  mon.setDate(d.getDate() + diffToMon);
  return Array.from({ length: 7 }, (_, i) => {
    const cur = new Date(mon);
    cur.setDate(mon.getDate() + i);
    return formatDateKey(cur);
  });
}

export function getLastNDays(n: number, endDateKey: string = formatDateKey()): string[] {
  const result: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    result.push(addDays(endDateKey, -i));
  }
  return result;
}

export function isTaskDueOnDate(task: TaskItem, dateKey: string): boolean {
  if (!task.active) return false;
  const weekend = isWeekendDate(dateKey);
  if (task.schedule === 'daily') return true;
  if (task.schedule === 'weekday') return !weekend;
  if (task.schedule === 'weekend') return weekend;
  if (task.schedule === 'weekly') return true;
  return true;
}

export function getWeeklyTaskDoneCount(
  state: DeskState,
  taskId: string,
  referenceDateKey: string
): number {
  const weekKeys = getWeekDateKeys(referenceDateKey);
  let count = 0;
  for (const key of weekKeys) {
    const entry = state.checkIns[key]?.[taskId];
    if (entry && (entry.status === 'approved' || entry.status === 'pending')) {
      count += 1;
    }
  }
  return count;
}

export function hasActivityOnDate(state: DeskState, dateKey: string): boolean {
  if (state.leaveDates[dateKey]) return true;
  const dayChecks = state.checkIns[dateKey];
  if (dayChecks && Object.keys(dayChecks).length > 0) return true;
  if (state.focusSessions.some((s) => s.date === dateKey)) return true;
  return false;
}

/** Consecutive days with activity or leave protection ending today (or yesterday if today not yet started). */
export function computeStreak(state: DeskState, todayKey: string = formatDateKey()): number {
  let cursor = todayKey;
  if (!hasActivityOnDate(state, cursor)) {
    cursor = addDays(todayKey, -1);
    if (!hasActivityOnDate(state, cursor)) return 0;
  }
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    if (hasActivityOnDate(state, cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function daysSinceIso(iso: string | null): number | null {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
