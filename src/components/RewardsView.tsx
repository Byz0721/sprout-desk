import React, { useState } from 'react';
import {
  BookOpen,
  Blocks,
  Compass,
  Cookie,
  Gamepad2,
  Gift,
  Info,
  Sparkles,
  Tv,
  Utensils,
} from 'lucide-react';
import { DeskState, RewardItem } from '../types';

interface RewardsViewProps {
  state: DeskState;
  onRequestRedemption: (rewardId: string) => void;
}

export function RewardIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'cookie':
      return <Cookie className={className} />;
    case 'tv':
      return <Tv className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'blocks':
      return <Blocks className={className} />;
    case 'compass':
      return <Compass className={className} />;
    default:
      return <Gift className={className} />;
  }
}

export const RewardsView: React.FC<RewardsViewProps> = ({ state, onRequestRedemption }) => {
  const [confirmReward, setConfirmReward] = useState<RewardItem | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  const activeRewards = state.rewards.filter((r) => r.active);
  const wishRewards = activeRewards.filter((r) => r.tier === 'wish');
  const smallRewards = activeRewards.filter((r) => r.tier === 'small');
  const pendingCount = state.redemptions.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <header className="desk-card rounded-[26px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">积分与愿望小屋</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
            小甜头犒劳当下，大愿望留给耐心攒分的自己。兑换申请提交后由爸妈确认兑现。
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="px-5 py-3 rounded-2xl text-right"
            style={{ background: 'var(--warm-soft)' }}
          >
            <div className="text-xs" style={{ color: 'var(--warm-ink)' }}>当前可用积分</div>
            <div className="text-2xl font-semibold tabular-nums" style={{ color: 'var(--warm-ink)' }}>
              {state.points}
            </div>
          </div>
          {pendingCount > 0 && (
            <div
              className="px-4 py-3 rounded-2xl text-right"
              style={{ background: 'var(--accent-soft)' }}
            >
              <div className="text-xs" style={{ color: 'var(--accent-ink)' }}>待兑现申请</div>
              <div className="text-2xl font-semibold tabular-nums" style={{ color: 'var(--accent-ink)' }}>
                {pendingCount}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Big Wishes Section */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">阶段大愿望</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              把最期待的心愿挂在这里，每一天的坚持都会让进度条往前走一格
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <Info className="w-3.5 h-3.5" />
            防积分通胀参考
          </button>
        </div>

        {showGuide && (
          <div
            className="rounded-2xl p-4 text-xs leading-relaxed border"
            style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)', color: 'var(--ink-secondary)' }}
          >
            <strong>给爸妈的定价小参考：</strong>
            按默认任务，孩子认真完成一天大约能拿 25–35 积分。建议把「日常小兑」定在 15–35 分（约 0.5–1.5 天努力），「阶段大愿望」定在 150–350 分（约 1–2 周积累），这样既有即时甜头，又不会攒太多分导致积分贬值。
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wishRewards.map((item) => {
            const pct = Math.min(100, Math.round((state.points / Math.max(1, item.cost)) * 100));
            const remaining = Math.max(0, item.cost - state.points);
            const canRedeem = state.points >= item.cost;

            return (
              <div key={item.id} className="desk-card desk-card-interactive rounded-[24px] p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                      style={{ background: 'var(--warm-soft)', color: 'var(--warm)' }}
                    >
                      <RewardIcon name={item.icon} />
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums"
                      style={{ background: 'var(--bg-surface-soft)', color: 'var(--ink-primary)' }}
                    >
                      {item.cost} 积分
                    </span>
                  </div>
                  <h3 className="font-semibold text-[15px]">{item.title}</h3>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {item.description}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      {canRedeem ? '积分已攒够！' : `还差 ${remaining} 积分`}
                    </span>
                    <span className="font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface-soft)' }}>
                    <div
                      className="progress-fill h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: canRedeem ? 'var(--warm)' : 'var(--accent)',
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!canRedeem}
                    onClick={() => setConfirmReward(item)}
                    className="btn-tactile w-full py-2.5 rounded-xl text-sm font-medium cursor-pointer disabled:cursor-not-allowed"
                    style={{
                      background: canRedeem ? 'var(--warm)' : 'var(--bg-surface-soft)',
                      color: canRedeem ? '#FFFFFF' : 'var(--ink-muted)',
                    }}
                  >
                    {canRedeem ? '实现这个大愿望' : '继续攒分点亮'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Small Everyday Treats */}
      <section className="space-y-3.5">
        <div>
          <h2 className="text-lg font-semibold">日常小奖励</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
            用日常努力换一点刚刚好的快乐时间
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-3.5">
          {smallRewards.map((item) => {
            const canRedeem = state.points >= item.cost;
            return (
              <div
                key={item.id}
                className="desk-card desk-card-interactive rounded-[22px] p-4 flex items-center gap-3.5"
              >
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <RewardIcon name={item.icon} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm leading-snug">{item.title}</div>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {item.description}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canRedeem}
                  onClick={() => setConfirmReward(item)}
                  className={`btn-tactile px-3.5 py-2 rounded-xl text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${canRedeem ? 'btn-primary' : ''}`}
                  style={{
                    background: canRedeem ? undefined : 'var(--bg-surface-soft)',
                    color: canRedeem ? '#FFFFFF' : 'var(--ink-muted)',
                  }}
                >
                  {item.cost} 分兑换
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Redemption History */}
      <section className="desk-card rounded-[26px] p-5 sm:p-6">
        <h2 className="text-base font-semibold mb-3.5">兑换记录</h2>
        {state.redemptions.length === 0 ? (
          <p className="text-sm py-4 text-center" style={{ color: 'var(--ink-muted)' }}>
            还没有兑换记录，攒到第一笔积分来换个小奖励试试吧。
          </p>
        ) : (
          <div className="space-y-2.5">
            {state.redemptions.slice(0, 15).map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <div className="text-sm font-medium">{rec.rewardTitle}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    {rec.date} · 消耗 {rec.cost} 积分
                  </div>
                </div>
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full shrink-0"
                  style={{
                    background:
                      rec.status === 'fulfilled'
                        ? 'var(--accent-soft)'
                        : rec.status === 'pending'
                          ? 'var(--warm-soft)'
                          : 'var(--bg-surface)',
                    color:
                      rec.status === 'fulfilled'
                        ? 'var(--accent-ink)'
                        : rec.status === 'pending'
                          ? 'var(--warm-ink)'
                          : 'var(--ink-muted)',
                  }}
                >
                  {rec.status === 'fulfilled'
                    ? '已兑现'
                    : rec.status === 'pending'
                      ? '待爸妈确认'
                      : '已取消并退分'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Confirm Redeem Modal */}
      {confirmReward && (
        <div
          className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(28, 36, 32, 0.34)', backdropFilter: 'blur(6px)' }}
        >
          <div
            className="desk-card rounded-[28px] max-w-sm w-full p-6 animate-modal space-y-4"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--warm-soft)', color: 'var(--warm)' }}
              >
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-base">确认申请兑换？</h3>
                <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  消耗 {confirmReward.cost} 积分，提交后由爸妈确认兑现
                </p>
              </div>
            </div>
            <div
              className="rounded-2xl p-3.5 text-sm font-medium"
              style={{ background: 'var(--bg-surface-soft)' }}
            >
              {confirmReward.title}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReward(null)}
                className="px-4 py-2 rounded-xl text-sm cursor-pointer"
                style={{ color: 'var(--ink-secondary)' }}
              >
                再想想
              </button>
              <button
                type="button"
                onClick={() => {
                  onRequestRedemption(confirmReward.id);
                  setConfirmReward(null);
                }}
                className="px-5 py-2 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                确认兑换
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
