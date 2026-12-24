import React, { useMemo } from 'react';
import { Calendar, Clock, Flame, Heart, Sparkles, TrendingUp } from 'lucide-react';
import { DeskState } from '../types';
import {
  computeStreak,
  formatDateKey,
  getChineseWeekday,
  getLastNDays,
} from '../utils/dates';

interface HistoryViewProps {
  state: DeskState;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ state }) => {
  const todayKey = formatDateKey();
  const streak = useMemo(() => computeStreak(state, todayKey), [state, todayKey]);
  const last28Days = useMemo(() => getLastNDays(28, todayKey), [todayKey]);
  const last7Days = useMemo(() => getLastNDays(7, todayKey), [todayKey]);

  const totalFocusMinutes = useMemo(
    () => state.focusSessions.reduce((acc, s) => acc + s.minutes, 0),
    [state.focusSessions]
  );

  const totalApprovedTasks = useMemo(() => {
    let total = 0;
    for (const dayMap of Object.values(state.checkIns)) {
      for (const entry of Object.values(dayMap)) {
        if (entry.status === 'approved') total += 1;
      }
    }
    return total;
  }, [state.checkIns]);

  const weeklyBarData = useMemo(() => {
    return last7Days.map((key) => {
      const checks = Object.values(state.checkIns[key] || {}).length;
      const focusMin = state.focusSessions
        .filter((s) => s.date === key)
        .reduce((acc, s) => acc + s.minutes, 0);
      const isLeave = Boolean(state.leaveDates[key]);
      return { key, label: getChineseWeekday(key), checks, focusMin, isLeave };
    });
  }, [last7Days, state.checkIns, state.focusSessions, state.leaveDates]);

  const maxChecks = Math.max(4, ...weeklyBarData.map((d) => d.checks));

  return (
    <div className="space-y-6">
      <header className="desk-card rounded-[26px] p-5 sm:p-6">
        <h1 className="text-2xl font-semibold">成长记录与足迹</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
          每一次专注和打卡都不会白费，这里记着 {state.profile.childName} 稳步变强的全过程。
        </p>

        {/* 4 calm metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
          <div className="rounded-2xl p-4" style={{ background: 'var(--accent-soft)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--accent-ink)' }}>
              <Flame className="w-4 h-4" />
              连续坚持
            </div>
            <div className="text-2xl font-semibold mt-1 tabular-nums" style={{ color: 'var(--accent-ink)' }}>
              {streak} <span className="text-xs font-normal">天</span>
            </div>
          </div>

          <div className="rounded-2xl p-4" style={{ background: 'var(--warm-soft)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--warm-ink)' }}>
              <Sparkles className="w-4 h-4" />
              累计获得积分
            </div>
            <div className="text-2xl font-semibold mt-1 tabular-nums" style={{ color: 'var(--warm-ink)' }}>
              {state.totalPointsEarned}
            </div>
          </div>

          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-surface-soft)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              <Clock className="w-4 h-4" />
              累计专注陪读
            </div>
            <div className="text-2xl font-semibold mt-1 tabular-nums">
              {totalFocusMinutes} <span className="text-xs font-normal">分钟</span>
            </div>
          </div>

          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-surface-soft)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              <TrendingUp className="w-4 h-4" />
              已完成打卡
            </div>
            <div className="text-2xl font-semibold mt-1 tabular-nums">
              {totalApprovedTasks} <span className="text-xs font-normal">次</span>
            </div>
          </div>
        </div>
      </header>

      {/* Charts row: 28-day heatmap + 7-day bar chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 desk-card rounded-[26px] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-semibold">近 28 天打卡热力图</h2>
            </div>
            <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: 'var(--bg-surface-soft)' }} />
                未打卡
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: 'var(--accent)' }} />
                已坚持
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: 'var(--warm)' }} />
                请假保护
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {last28Days.map((key) => {
              const count = Object.values(state.checkIns[key] || {}).length;
              const focusCount = state.focusSessions.filter((s) => s.date === key).length;
              const isLeave = Boolean(state.leaveDates[key]);
              const intensity = count + focusCount;
              const isToday = key === todayKey;

              let bg = 'var(--bg-surface-soft)';
              let fg = 'var(--ink-muted)';
              if (isLeave) {
                bg = 'var(--warm-soft)';
                fg = 'var(--warm-ink)';
              } else if (intensity >= 4) {
                bg = 'var(--accent)';
                fg = '#FFFFFF';
              } else if (intensity >= 1) {
                bg = 'var(--accent-soft-2)';
                fg = 'var(--accent-ink)';
              }

              return (
                <div
                  key={key}
                  title={`${key}${isLeave ? '（请假保护）' : `：打卡 ${count} 项，专注 ${focusCount} 轮`}`}
                  className="aspect-square rounded-xl flex flex-col items-center justify-center border transition"
                  style={{
                    background: bg,
                    color: fg,
                    borderColor: isToday ? 'var(--ink-primary)' : 'transparent',
                  }}
                >
                  <span className="text-xs font-medium tabular-nums">{Number(key.slice(8))}</span>
                  <span className="text-[9px] leading-none mt-0.5">
                    {isLeave ? '假' : intensity > 0 ? `${intensity}项` : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 desk-card rounded-[26px] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold mb-1">近 7 天打卡节律</h2>
            <p className="text-xs mb-5" style={{ color: 'var(--ink-secondary)' }}>
              柱子越高代表当天完成的打卡项越多，下方同步记录专注分钟数
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-44 pt-4">
            {weeklyBarData.map((d) => {
              const pct = Math.max(12, Math.round((d.checks / maxChecks) * 100));
              return (
                <div key={d.key} className="flex flex-col items-center h-full justify-end gap-1.5">
                  <div className="w-full max-w-[34px] flex-1 flex flex-col items-center justify-end gap-1">
                    <span className="text-[11px] font-medium tabular-nums leading-none" style={{ color: 'var(--ink-secondary)' }}>
                      {d.isLeave ? '假' : d.checks > 0 ? d.checks : ''}
                    </span>
                    <div
                      className="w-full rounded-t-xl rounded-b-md transition-all duration-500"
                      style={{
                        height: d.checks > 0 ? `${pct}%` : d.isLeave ? '28%' : '8%',
                        background: d.isLeave
                          ? 'var(--warm)'
                          : d.checks > 0
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                      }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-[11px] font-medium">{d.label.replace('周', '')}</div>
                    <div className="text-[10px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                      {d.focusMin > 0 ? `${d.focusMin}m` : '—'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Praise Wall + Ledger */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Parent Praise Wall */}
        <section className="lg:col-span-5 desk-card rounded-[26px] p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-4 h-4" style={{ color: 'var(--warm)' }} />
            <h2 className="text-base font-semibold">爸妈的表扬便签墙</h2>
          </div>

          {state.praiseNotes.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center text-xs border border-dashed leading-relaxed"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-muted)' }}
            >
              爸妈晚上在「家长中心」写下的每一句具体夸奖，都会珍藏在这面便签墙上。
            </div>
          ) : (
            <div className="space-y-3">
              {state.praiseNotes.slice(0, 12).map((note) => (
                <div
                  key={note.id}
                  className="rounded-2xl p-4 border"
                  style={{ background: 'var(--warm-soft)', borderColor: '#EED8BA' }}
                >
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-primary)' }}>
                    “{note.text}”
                  </p>
                  <div className="text-xs mt-2 flex items-center justify-between" style={{ color: 'var(--warm-ink)' }}>
                    <span>—— {note.author}</span>
                    <span className="tabular-nums opacity-80">{note.date}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Ledger */}
        <section className="lg:col-span-7 desk-card rounded-[26px] p-5 sm:p-6">
          <h2 className="text-base font-semibold mb-4">积分与经验明细</h2>
          {state.ledger.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center text-xs border border-dashed"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-muted)' }}
            >
              完成第一次打卡或专注陪读后，每一笔积分与经验记录都会清晰列在这里。
            </div>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {state.ledger.slice(0, 40).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{item.reason}</div>
                    <div className="text-[11px] mt-0.5 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                      {item.date}
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums text-xs font-semibold">
                    {item.deltaPoints !== 0 && (
                      <div
                        style={{
                          color: item.deltaPoints > 0 ? 'var(--accent)' : 'var(--danger)',
                        }}
                      >
                        {item.deltaPoints > 0 ? `+${item.deltaPoints}` : item.deltaPoints} 积分
                      </div>
                    )}
                    {item.deltaExp > 0 && (
                      <div className="font-normal" style={{ color: 'var(--warm-ink)' }}>
                        +{item.deltaExp} 经验
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
