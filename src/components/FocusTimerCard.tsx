import React from 'react';
import { BookOpenCheck, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';

export interface FocusTimerController {
  isRunning: boolean;
  hasStarted: boolean;
  totalSeconds: number;
  remainingSeconds: number;
  subjectLabel: string;
  setSubjectLabel: (label: string) => void;
  selectMinutes: (minutes: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  finishEarly: () => void;
}

const PRESET_MINUTES = [15, 25, 40];

export const FocusTimerCard: React.FC<{ timer: FocusTimerController }> = ({ timer }) => {
  const {
    isRunning,
    hasStarted,
    totalSeconds,
    remainingSeconds,
    subjectLabel,
    setSubjectLabel,
    selectMinutes,
    start,
    pause,
    reset,
    finishEarly,
  } = timer;

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const elapsedMinutes = Math.floor((totalSeconds - remainingSeconds) / 60);
  const progress = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;
  const currentPresetMin = Math.round(totalSeconds / 60);

  // Desk timepiece ring math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <div
      className="desk-card rounded-[26px] p-5"
      style={{
        borderColor: isRunning ? 'color-mix(in srgb, var(--accent) 45%, transparent)' : 'var(--border-subtle)',
        boxShadow: isRunning
          ? '0 0 0 3px var(--accent-soft), var(--shadow-card-hover)'
          : 'var(--shadow-card)',
      }}
    >
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors duration-300"
            style={{
              background: isRunning ? 'var(--accent)' : 'var(--accent-soft)',
              color: isRunning ? '#FFFFFF' : 'var(--accent)',
            }}
          >
            <BookOpenCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">伙伴陪读专注钟</h3>
            <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {isRunning ? '正在安静陪读，坚持到铃声响起' : '开启计时，伙伴会戴上眼镜陪你学习'}
            </p>
          </div>
        </div>
        {isRunning && (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 whitespace-nowrap"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: 'var(--accent)' }}
            />
            陪读中
          </span>
        )}
      </div>

      {/* Subject label input */}
      <input
        type="text"
        maxLength={24}
        disabled={isRunning}
        value={subjectLabel}
        onChange={(e) => setSubjectLabel(e.target.value)}
        placeholder="这一轮专心做什么？（如：数学练习册）"
        className="w-full px-3.5 py-2.5 rounded-xl border text-xs mb-3.5 outline-none transition-colors focus:border-[var(--accent)] disabled:opacity-70"
        style={{
          background: 'var(--bg-surface-soft)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--ink-primary)',
        }}
      />

      {/* Preset pills */}
      {!hasStarted && (
        <div className="flex items-center gap-2 mb-4">
          {PRESET_MINUTES.map((m) => {
            const active = currentPresetMin === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => selectMinutes(m)}
                className="btn-tactile flex-1 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                }}
              >
                {m} 分钟
              </button>
            );
          })}
          <input
            type="number"
            min={5}
            max={60}
            value={currentPresetMin}
            onChange={(e) => {
              const v = Math.max(5, Math.min(60, Number(e.target.value) || 5));
              selectMinutes(v);
            }}
            aria-label="自定义专注分钟数"
            className="w-15 py-1.5 px-2 rounded-xl border text-xs text-center tabular-nums outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
            }}
          />
        </div>
      )}

      {/* Refined Desk Timepiece Dial */}
      <div
        className="rounded-2xl py-4 px-3 mb-4 flex flex-col items-center justify-center relative"
        style={{
          background: 'linear-gradient(180deg, var(--bg-surface-soft), color-mix(in srgb, var(--bg-surface-soft) 70%, var(--bg-surface)))',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="relative w-[136px] h-[136px] flex items-center justify-center">
          <svg width="136" height="136" viewBox="0 0 136 136" className="-rotate-90">
            <circle
              cx="68"
              cy="68"
              r={radius}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="6"
            />
            <circle
              cx="68"
              cy="68"
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className="text-[30px] font-semibold tracking-tight tabular-nums leading-none"
              style={{ color: isRunning ? 'var(--accent)' : 'var(--ink-primary)' }}
            >
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div className="text-[10px] mt-1.5 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {isRunning ? `已专注 ${elapsedMinutes} 分钟` : `${currentPresetMin} 分钟专注`}
            </div>
          </div>
        </div>

        <div className="text-[11px] mt-2" style={{ color: 'var(--ink-muted)' }}>
          完成后奖励 +{Math.max(2, Math.round(currentPresetMin / 5))} 积分 · +{Math.max(8, Math.round(currentPresetMin * 0.8))} 伙伴经验
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {!isRunning ? (
          <button
            type="button"
            onClick={start}
            className="btn-tactile btn-primary flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-medium cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {hasStarted ? '继续专注' : '开始专注陪读'}
          </button>
        ) : (
          <button
            type="button"
            onClick={pause}
            className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium border cursor-pointer"
            style={{
              background: 'var(--warm-soft)',
              borderColor: 'color-mix(in srgb, var(--warm) 55%, transparent)',
              color: 'var(--warm-ink)',
            }}
          >
            <Pause className="w-4 h-4" />
            暂停一下
          </button>
        )}

        {hasStarted && (
          <button
            type="button"
            onClick={reset}
            title="重置计时"
            className="btn-tactile p-2.5 rounded-xl border cursor-pointer"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      {hasStarted && elapsedMinutes >= 5 && (
        <button
          type="button"
          onClick={finishEarly}
          className="btn-tactile w-full mt-2.5 py-2 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          已专注 {elapsedMinutes} 分钟，提前结束并结算奖励
        </button>
      )}
    </div>
  );
};
