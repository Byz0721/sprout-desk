import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarHeart,
  Check,
  CheckCheck,
  Download,
  Gift,
  Heart,
  History,
  ListChecks,
  Lock,
  Plus,
  RotateCcw,
  Shield,
  Smartphone,
  Trash2,
  Upload,
  UserCog,
  X,
} from 'lucide-react';
import {
  DeskState,
  GradeLevel,
  RewardItem,
  StateSnapshot,
  TaskCategory,
  TaskItem,
  TaskSchedule,
  TaskVerifyMode,
} from '../types';
import { addDays, daysSinceIso, formatDateKey } from '../utils/dates';
import { soundEngine } from '../utils/sound';

interface ParentHubViewProps {
  state: DeskState;
  snapshots: StateSnapshot[];
  unlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  canInstallPwa: boolean;
  onPromptInstallPwa: () => void;
  onApproveTask: (dateKey: string, taskId: string) => void;
  onRejectTask: (dateKey: string, taskId: string) => void;
  onApproveAllTasks: () => void;
  onResolveRedemption: (id: string, action: 'fulfilled' | 'refunded') => void;
  onManualAdjust: (deltaPoints: number, reason: string, bonusExp?: number) => void;
  onAddPraise: (author: '爸爸' | '妈妈' | '家长', text: string) => void;
  onSaveTask: (task: Omit<TaskItem, 'id'> & { id?: string }) => void;
  onDeleteTask: (taskId: string) => void;
  onSaveReward: (reward: Omit<RewardItem, 'id'> & { id?: string }) => void;
  onDeleteReward: (rewardId: string) => void;
  onUpdateProfile: (patch: Partial<DeskState['profile']>) => void;
  onApplyLeaveByParent: (dateKey: string, reason: string) => void;
  onAdjustLeaveCards: (delta: number) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => boolean;
  onRestoreSnapshot: (snapshotId: string) => void;
  onResetAll: () => void;
}

type ParentTab = 'daily' | 'tasks' | 'rewards' | 'profile' | 'backup';

const SCHEDULE_LABELS: Record<TaskSchedule, string> = {
  daily: '每天',
  weekday: '仅上学日',
  weekend: '仅周末',
  weekly: '每周弹性',
};

const QUICK_ADD_PRESETS = [
  { label: '测验/听写优秀', pts: 15, exp: 20 },
  { label: '主动做附加题', pts: 8, exp: 15 },
  { label: '今天写作业特别专心', pts: 6, exp: 12 },
];

export const ParentHubView: React.FC<ParentHubViewProps> = ({
  state,
  snapshots,
  unlocked,
  onUnlock,
  onLock,
  canInstallPwa,
  onPromptInstallPwa,
  onApproveTask,
  onRejectTask,
  onApproveAllTasks,
  onResolveRedemption,
  onManualAdjust,
  onAddPraise,
  onSaveTask,
  onDeleteTask,
  onSaveReward,
  onDeleteReward,
  onUpdateProfile,
  onApplyLeaveByParent,
  onAdjustLeaveCards,
  onExportBackup,
  onImportBackup,
  onRestoreSnapshot,
  onResetAll,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinShake, setPinShake] = useState(false);
  const [tab, setTab] = useState<ParentTab>('daily');

  // Manual adjust state
  const [adjustMode, setAdjustMode] = useState<'add' | 'deduct'>('add');
  const [adjustPts, setAdjustPts] = useState(10);
  const [adjustExp, setAdjustExp] = useState(15);
  const [adjustReason, setAdjustReason] = useState('');

  // Praise state
  const [praiseAuthor, setPraiseAuthor] = useState<'妈妈' | '爸爸' | '家长'>('妈妈');
  const [praiseText, setPraiseText] = useState('');

  // Task form state
  const [editingTask, setEditingTask] = useState<(Omit<TaskItem, 'id'> & { id?: string }) | null>(null);

  // Reward form state
  const [editingReward, setEditingReward] = useState<(Omit<RewardItem, 'id'> & { id?: string }) | null>(null);

  // Profile form state
  const [childName, setChildName] = useState(state.profile.childName);
  const [grade, setGrade] = useState<GradeLevel>(state.profile.grade);
  const [deskTitle, setDeskTitle] = useState(state.profile.deskTitle);
  const [newPin, setNewPin] = useState('');
  const [leaveDatePick, setLeaveDatePick] = useState(formatDateKey());
  const [leaveReason, setLeaveReason] = useState('家庭休息 / 身体不适');

  // Reset confirmation
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Gather all pending tasks across dates
  const pendingTasks = useMemo(() => {
    const list: { dateKey: string; task: TaskItem; checkedAt: string }[] = [];
    for (const [dateKey, dayMap] of Object.entries(state.checkIns)) {
      for (const [taskId, entry] of Object.entries(dayMap)) {
        if (entry.status === 'pending') {
          const task = state.tasks.find((t) => t.id === taskId);
          if (task) list.push({ dateKey, task, checkedAt: entry.checkedAt });
        }
      }
    }
    return list.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [state.checkIns, state.tasks]);

  const pendingRedemptions = useMemo(
    () => state.redemptions.filter((r) => r.status === 'pending'),
    [state.redemptions]
  );

  // Backup reminder check (>= 7 days since last backup or created)
  const needsBackupReminder = useMemo(() => {
    const days = state.profile.lastBackupAt
      ? daysSinceIso(state.profile.lastBackupAt)
      : daysSinceIso(state.profile.createdAt);
    return days !== null && days >= 7;
  }, [state.profile.createdAt, state.profile.lastBackupAt]);

  const handleDigit = (d: string) => {
    if (pinInput.length >= 4) return;
    const next = pinInput + d;
    setPinInput(next);
    if (next.length === 4) {
      if (next === state.profile.parentPin) {
        soundEngine.playSuccess();
        setPinInput('');
        onUnlock();
      } else {
        soundEngine.playError();
        setPinShake(true);
        window.setTimeout(() => {
          setPinShake(false);
          setPinInput('');
        }, 420);
      }
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto py-6 sm:py-12">
        <div className="desk-card rounded-[28px] p-6 sm:p-8 text-center space-y-6">
          <div
            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">家长中心</h1>
            <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              请输入 4 位家长密码，进入今晚日结验收、奖惩记录与规则管理
            </p>
          </div>

          {/* 4 dots */}
          <div className={`flex justify-center gap-4 py-1 ${pinShake ? 'animate-shake' : ''}`}>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-4 h-4 rounded-full border-2 transition-all"
                style={{
                  background: pinInput.length > i ? 'var(--accent)' : 'transparent',
                  borderColor: pinShake
                    ? 'var(--danger)'
                    : pinInput.length > i
                      ? 'var(--accent)'
                      : 'var(--border-strong)',
                }}
              />
            ))}
          </div>

          {/* Keyboard-friendly hidden-ish input fallback + tactile keypad */}
          <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleDigit(n)}
                className="btn-tactile h-13 rounded-2xl text-lg font-semibold tabular-nums border cursor-pointer"
                style={{
                  background: 'var(--bg-surface-soft)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.75)',
                }}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPinInput('')}
              className="h-13 rounded-2xl text-xs font-medium cursor-pointer"
              style={{ color: 'var(--ink-muted)' }}
            >
              清空
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="btn-tactile h-13 rounded-2xl text-lg font-semibold tabular-nums border cursor-pointer"
              style={{
                background: 'var(--bg-surface-soft)',
                borderColor: 'var(--border-subtle)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.75)',
              }}
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPinInput((p) => p.slice(0, -1))}
              className="h-13 rounded-2xl text-xs font-medium cursor-pointer"
              style={{ color: 'var(--ink-secondary)' }}
            >
              退格
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustReason.trim() || adjustPts <= 0) return;
    const signed = adjustMode === 'add' ? adjustPts : -adjustPts;
    onManualAdjust(signed, adjustReason, adjustMode === 'add' ? adjustExp : 0);
    setAdjustReason('');
  };

  const handlePraiseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!praiseText.trim()) return;
    onAddPraise(praiseAuthor, praiseText);
    setPraiseText('');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <header className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">家长中心</h1>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                晚上花 1 分钟验收打卡、批复兑换、夸孩子一句，其他配置按需微调即可
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLock}
            className="px-3.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              background: 'var(--bg-surface-soft)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            <Lock className="w-3.5 h-3.5" />
            退出并锁定
          </button>
        </div>

        {needsBackupReminder && (
          <div
            className="rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border"
            style={{ background: 'var(--warm-soft)', borderColor: '#EBD1AC' }}
          >
            <div className="text-xs" style={{ color: 'var(--warm-ink)' }}>
              距离上次数据备份已超过 7 天，建议顺手导出一份备份文件存到桌面，防止误清浏览器缓存。
            </div>
            <button
              type="button"
              onClick={onExportBackup}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-white cursor-pointer"
              style={{ background: 'var(--warm)' }}
            >
              立即一键备份
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {(
            [
              {
                id: 'daily',
                label: '今晚日结',
                icon: CheckCheck,
                badge: pendingTasks.length + pendingRedemptions.length,
              },
              { id: 'tasks', label: '任务库', icon: ListChecks, badge: 0 },
              { id: 'rewards', label: '奖励与愿望', icon: Gift, badge: 0 },
              { id: 'profile', label: '请假与档案', icon: UserCog, badge: 0 },
              { id: 'backup', label: '安装与备份', icon: Smartphone, badge: 0 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`btn-tactile px-3.5 py-2 rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${active ? 'btn-primary' : ''}`}
                style={{
                  background: active ? undefined : 'var(--bg-surface-soft)',
                  color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                <Icon className="w-4 h-4" />
                {item.label}
                {item.badge > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums"
                    style={{
                      background: active ? 'rgba(255,255,255,0.22)' : 'var(--warm)',
                      color: '#FFFFFF',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB 1: 1-Minute Evening Daily Review */}
      {tab === 'daily' && (
        <div key="tab-daily" className="space-y-6 animate-view">
          {/* Pending Tasks Approval */}
          <section className="desk-card rounded-[26px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold">待验收的学习任务（{pendingTasks.length}）</h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  检查完作业/阅读质量后，点右侧「全部验收通过」就能一次发放所有积分和伙伴经验
                </p>
              </div>
              {pendingTasks.length > 0 && (
                <button
                  type="button"
                  onClick={onApproveAllTasks}
                  className="px-4 py-2 rounded-xl text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  <CheckCheck className="w-4 h-4" />
                  全部验收通过
                </button>
              )}
            </div>

            {pendingTasks.length === 0 ? (
              <div
                className="rounded-2xl py-6 text-center text-sm"
                style={{ background: 'var(--bg-surface-soft)', color: 'var(--ink-muted)' }}
              >
                当前没有待验收的任务，很清爽！
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingTasks.map(({ dateKey, task }) => (
                  <div
                    key={`${dateKey}-${task.id}`}
                    className="rounded-2xl p-3.5 border flex flex-wrap items-center justify-between gap-3"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div>
                      <div className="font-medium text-sm">{task.title}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                        {dateKey} · 通过后发放 +{task.points} 积分 / +{task.exp} 经验
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRejectTask(dateKey, task.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                        style={{
                          background: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        退回重做
                      </button>
                      <button
                        type="button"
                        onClick={() => onApproveTask(dateKey, task.id)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-white inline-flex items-center gap-1 cursor-pointer"
                        style={{ background: 'var(--accent)' }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        通过发分
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Pending Redemptions */}
          <section className="desk-card rounded-[26px] p-5 sm:p-6">
            <h2 className="text-base font-semibold mb-1">待兑现的奖励申请（{pendingRedemptions.length}）</h2>
            <p className="text-xs mb-4" style={{ color: 'var(--ink-secondary)' }}>
              孩子提交兑换时已预扣积分，兑现后点确认；若临时协商取消，点退回即可原路还分
            </p>

            {pendingRedemptions.length === 0 ? (
              <div
                className="rounded-2xl py-5 text-center text-sm"
                style={{ background: 'var(--bg-surface-soft)', color: 'var(--ink-muted)' }}
              >
                暂无待处理的兑换申请
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingRedemptions.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-2xl p-3.5 border flex flex-wrap items-center justify-between gap-3"
                    style={{ background: 'var(--warm-soft)', borderColor: '#EBD1AC' }}
                  >
                    <div>
                      <div className="font-semibold text-sm">{rec.rewardTitle}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--warm-ink)' }}>
                        申请于 {rec.date} · 已消耗 {rec.cost} 积分
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveRedemption(rec.id, 'refunded')}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                        style={{
                          background: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        取消并退分
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveRedemption(rec.id, 'fulfilled')}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-white cursor-pointer"
                        style={{ background: 'var(--accent)' }}
                      >
                        确认已兑现
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Quick Manual Adjust + Praise Note */}
          <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={handleManualSubmit} className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">手动奖励 / 调整积分</h2>
                <div className="flex rounded-xl p-1" style={{ background: 'var(--bg-surface-soft)' }}>
                  <button
                    type="button"
                    onClick={() => setAdjustMode('add')}
                    className="px-3 py-1 rounded-lg text-xs font-medium cursor-pointer"
                    style={{
                      background: adjustMode === 'add' ? 'var(--accent)' : 'transparent',
                      color: adjustMode === 'add' ? '#FFFFFF' : 'var(--ink-secondary)',
                    }}
                  >
                    额外奖励
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustMode('deduct')}
                    className="px-3 py-1 rounded-lg text-xs font-medium cursor-pointer"
                    style={{
                      background: adjustMode === 'deduct' ? 'var(--danger)' : 'transparent',
                      color: adjustMode === 'deduct' ? '#FFFFFF' : 'var(--ink-secondary)',
                    }}
                  >
                    温和扣分
                  </button>
                </div>
              </div>

              {adjustMode === 'add' && (
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_ADD_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setAdjustPts(p.pts);
                        setAdjustExp(p.exp);
                        setAdjustReason(p.label);
                      }}
                      className="px-2.5 py-1 rounded-full text-xs border cursor-pointer"
                      style={{
                        background: 'var(--bg-surface-soft)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {p.label} (+{p.pts})
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
                    {adjustMode === 'add' ? '奖励积分' : '扣除积分'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={adjustPts}
                    onChange={(e) => setAdjustPts(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 rounded-xl border text-sm tabular-nums outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
                {adjustMode === 'add' && (
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
                      附赠伙伴经验
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={adjustExp}
                      onChange={(e) => setAdjustExp(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-3 py-2 rounded-xl border text-sm tabular-nums outline-none"
                      style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
                  原因说明（必填，会记入成长明细）
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder={
                    adjustMode === 'add'
                      ? '例如：数学单元测验考了 96 分'
                      : '例如：约定时间后偷偷超时玩手机'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              {adjustMode === 'deduct' && (
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  正向保护规则：当前余额为 {state.points} 分，最多扣至 0 分绝不欠债，且伙伴绝不会掉级或生病。
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: adjustMode === 'add' ? 'var(--accent)' : 'var(--danger)' }}
              >
                {adjustMode === 'add' ? `确认奖励 +${adjustPts} 积分` : `记录并扣除 ${adjustPts} 积分`}
              </button>
            </form>

            {/* Praise Note Form */}
            <form onSubmit={handlePraiseSubmit} className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4" style={{ color: 'var(--warm)' }} />
                <h2 className="text-base font-semibold">给孩子写一句具体夸奖</h2>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                比起笼统的“真棒”，一句具体的表扬（比如“今晚自己主动订正了数学错题”）会让孩子在书桌首页看到时特别有干劲。
              </p>

              <div className="flex gap-2">
                {(['妈妈', '爸爸', '家长'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setPraiseAuthor(role)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                    style={{
                      background: praiseAuthor === role ? 'var(--warm-soft)' : 'var(--bg-surface)',
                      borderColor: praiseAuthor === role ? 'var(--warm)' : 'var(--border-subtle)',
                      color: praiseAuthor === role ? 'var(--warm-ink)' : 'var(--ink-secondary)',
                    }}
                  >
                    署名：{role}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                maxLength={100}
                required
                value={praiseText}
                onChange={(e) => setPraiseText(e.target.value)}
                placeholder="写一句想对他说的话……"
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-none"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: 'var(--warm)' }}
              >
                贴到书桌与表扬墙
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: Task Library */}
      {tab === 'tasks' && (
        <section key="tab-tasks" className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4 animate-view">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">打卡任务管理</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                可自由设定每项任务的上学日/周末排程、分值，以及是否需要爸妈晚上验收
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingTask({
                  title: '',
                  description: '',
                  category: 'study',
                  schedule: 'daily',
                  weeklyTarget: 3,
                  verifyMode: 'parent',
                  points: 5,
                  exp: 15,
                  active: true,
                })
              }
              className="px-4 py-2 rounded-xl text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              <Plus className="w-4 h-4" />
              新增任务
            </button>
          </div>

          <div className="space-y-2.5">
            {state.tasks.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3"
                style={{
                  background: t.active ? 'var(--bg-surface-soft)' : 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  opacity: t.active ? 1 : 0.6,
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm">{t.title}</span>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded-full"
                      style={{ background: 'var(--bg-surface)', color: 'var(--ink-secondary)' }}
                    >
                      {SCHEDULE_LABELS[t.schedule]}
                      {t.schedule === 'weekly' ? ` (${t.weeklyTarget || 3}次)` : ''}
                    </span>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded-full"
                      style={{
                        background: t.verifyMode === 'parent' ? 'var(--warm-soft)' : 'var(--accent-soft)',
                        color: t.verifyMode === 'parent' ? 'var(--warm-ink)' : 'var(--accent-ink)',
                      }}
                    >
                      {t.verifyMode === 'parent' ? '晚间验收' : '自主生效'}
                    </span>
                  </div>
                  <div className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                    +{t.points} 积分 · +{t.exp} 经验 {t.description ? `· ${t.description}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSaveTask({ ...t, active: !t.active })}
                    className="px-3 py-1.5 rounded-xl text-xs border cursor-pointer"
                    style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    {t.active ? '暂停' : '启用'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTask(t)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                    style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    编辑
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(t.id)}
                    className="p-1.5 rounded-xl cursor-pointer"
                    style={{ color: 'var(--danger)' }}
                    title="删除任务"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Rewards & Wishes */}
      {tab === 'rewards' && (
        <section key="tab-rewards" className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4 animate-view">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">小奖励与大愿望配置</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                建议日常小兑定 15–35 积分，阶段大愿望定 150–350 积分，既保持新鲜感又防止积分膨胀
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingReward({
                  title: '',
                  description: '',
                  cost: 20,
                  tier: 'small',
                  icon: 'gift',
                  active: true,
                })
              }
              className="px-4 py-2 rounded-xl text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              <Plus className="w-4 h-4" />
              新增奖励
            </button>
          </div>

          <div className="space-y-2.5">
            {state.rewards.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3"
                style={{
                  background: 'var(--bg-surface-soft)',
                  borderColor: 'var(--border-subtle)',
                  opacity: r.active ? 1 : 0.6,
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm">{r.title}</span>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded-full"
                      style={{
                        background: r.tier === 'wish' ? 'var(--warm-soft)' : 'var(--accent-soft)',
                        color: r.tier === 'wish' ? 'var(--warm-ink)' : 'var(--accent-ink)',
                      }}
                    >
                      {r.tier === 'wish' ? '阶段大愿望' : '日常小奖励'}
                    </span>
                    <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                      {r.cost} 积分
                    </span>
                  </div>
                  {r.description && (
                    <div className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                      {r.description}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingReward(r)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                    style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    编辑
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReward(r.id)}
                    className="p-1.5 rounded-xl cursor-pointer"
                    style={{ color: 'var(--danger)' }}
                    title="删除奖励"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: Leave Cards & Profile */}
      {tab === 'profile' && (
        <div key="tab-profile" className="grid lg:grid-cols-2 gap-6 animate-view">
          <section className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold">孩子档案与家长密码</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>孩子昵称</label>
                <input
                  type="text"
                  maxLength={12}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>年级</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as GradeLevel)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                >
                  {(['三年级', '四年级', '五年级', '六年级'] as GradeLevel[]).map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>网站显示名称</label>
                <input
                  type="text"
                  maxLength={16}
                  value={deskTitle}
                  onChange={(e) => setDeskTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
                  修改家长 4 位密码（留空则保持原密码不变）
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="输入新的 4 位数字"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm tracking-widest outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onUpdateProfile({
                    childName: childName.trim() || state.profile.childName,
                    grade,
                    deskTitle: deskTitle.trim() || '青芽书桌',
                    ...(newPin.length === 4 ? { parentPin: newPin } : {}),
                  });
                  setNewPin('');
                }}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                保存档案修改
              </button>
            </div>
          </section>

          <section className="desk-card rounded-[26px] p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2">
              <CalendarHeart className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-semibold">请假免签卡与补保护</h2>
            </div>

            <div
              className="rounded-2xl p-4 flex items-center justify-between border"
              style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="text-sm font-medium">当前剩余免签卡</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  每坚持两周可以由爸妈奖励补发 1–2 张
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onAdjustLeaveCards(-1)}
                  className="w-8 h-8 rounded-xl border text-sm font-semibold cursor-pointer"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  -
                </button>
                <span className="text-lg font-semibold tabular-nums w-6 text-center">{state.leaveCards}</span>
                <button
                  type="button"
                  onClick={() => onAdjustLeaveCards(1)}
                  className="w-8 h-8 rounded-xl border text-sm font-semibold cursor-pointer"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  +
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-sm font-medium">替孩子补登记一天请假保护（不扣免签卡）</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLeaveDatePick(formatDateKey())}
                  className="px-3 py-1.5 rounded-xl text-xs border cursor-pointer"
                  style={{
                    background: leaveDatePick === formatDateKey() ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  今天 ({formatDateKey()})
                </button>
                <button
                  type="button"
                  onClick={() => setLeaveDatePick(addDays(formatDateKey(), -1))}
                  className="px-3 py-1.5 rounded-xl text-xs border cursor-pointer"
                  style={{
                    background:
                      leaveDatePick === addDays(formatDateKey(), -1) ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  昨天 ({addDays(formatDateKey(), -1)})
                </button>
              </div>
              <input
                type="text"
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              />
              <button
                type="button"
                onClick={() => onApplyLeaveByParent(leaveDatePick, leaveReason)}
                className="px-4 py-2 rounded-xl text-white text-xs font-medium cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                为 {leaveDatePick} 添加请假保护
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: Install to Home Screen & Backup / Snapshots */}
      {tab === 'backup' && (
        <div key="tab-backup" className="space-y-6 animate-view">
          {/* Install Guide */}
          <section className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <div>
                  <h2 className="text-base font-semibold">把「青芽书桌」放到桌面（像 App 一样离线秒开）</h2>
                  <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    添加后桌面会出现独立图标，不需要每次找网址，家里临时断网也能照常打卡
                  </p>
                </div>
              </div>

              {canInstallPwa && (
                <button
                  type="button"
                  onClick={onPromptInstallPwa}
                  className="px-4 py-2 rounded-xl text-white text-sm font-medium cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  一键安装到桌面
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div
                className="rounded-2xl p-4 border space-y-2"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="font-semibold text-sm">单文件离线版使用提示（电脑 / 安卓平板）</div>
                <ol className="text-xs space-y-1.5 pl-4 list-decimal leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  <li>将 <strong>青芽书桌.html</strong> 固定保存在电脑桌面或平板固定文件夹，以后双击用 Edge / Chrome 打开即可，永久不依赖网络。</li>
                  <li><strong>请不要随意挪动或改名这个文件</strong>，保持路径不变就能一直记住所有打卡和积分记录。</li>
                  <li>如果电脑和平板两边换着用，点下方「一键导出备份」发微信，另一台点「导入备份恢复」即可同步。</li>
                </ol>
              </div>

              <div
                className="rounded-2xl p-4 border space-y-2"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="font-semibold text-sm">线上网页版添加到桌面（Edge / Chrome / Safari）</div>
                <ol className="text-xs space-y-1.5 pl-4 list-decimal leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  <li>Windows / Mac 电脑打开网址后，点地址栏最右侧的 <strong>「安装应用」小图标</strong> →「安装」。</li>
                  <li>安卓平板用 Edge / Chrome 打开后，点右上角菜单 <strong>「添加到主屏幕」</strong>。</li>
                  <li>iPad 用 Safari 打开后，点分享图标 → <strong>「添加到主屏幕」</strong> 即可离线秒开。</li>
                </ol>
              </div>
            </div>
          </section>

          {/* Export / Import & Snapshot Rollback */}
          <div className="grid lg:grid-cols-2 gap-6">
            <section className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-semibold">数据导出与导入恢复</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                所有成长数据保存在当前设备浏览器里，隐私安全不上传。建议每隔一两周点一次「导出备份」，换设备或清缓存时点「导入恢复」即可完整找回。
              </p>

              <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                上次导出备份：
                {state.profile.lastBackupAt ? state.profile.lastBackupAt.slice(0, 16).replace('T', ' ') : '尚未导出过'}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="px-4 py-2.5 rounded-xl text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  <Download className="w-4 h-4" />
                  一键导出备份文件
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium border inline-flex items-center gap-2 cursor-pointer"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                >
                  <Upload className="w-4 h-4" />
                  导入备份恢复
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </div>

              <div className="pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  className="text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ color: 'var(--danger)' }}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  清空所有数据并重新初始化
                </button>
              </div>
            </section>

            <section className="desk-card rounded-[26px] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h2 className="text-base font-semibold">最近操作自动快照（防误删回滚）</h2>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                每次修改积分、删除任务/奖励或导入前，系统会自动留一份时光快照，不小心点错可以一键退回。
              </p>

              {snapshots.length === 0 ? (
                <div
                  className="rounded-2xl py-6 text-center text-xs"
                  style={{ background: 'var(--bg-surface-soft)', color: 'var(--ink-muted)' }}
                >
                  还没有生成操作快照
                </div>
              ) : (
                <div className="space-y-2">
                  {snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-3"
                      style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{snap.label}</div>
                        <div className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {snap.createdAt.slice(0, 16).replace('T', ' ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRestoreSnapshot(snap.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                      >
                        <RotateCcw className="w-3 h-3" />
                        回滚
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(28, 36, 32, 0.36)', backdropFilter: 'blur(4px)' }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingTask.title.trim()) return;
              onSaveTask(editingTask);
              setEditingTask(null);
            }}
            className="desk-card rounded-[26px] max-w-md w-full p-6 animate-modal space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">{editingTask.id ? '编辑任务' : '新增打卡任务'}</h3>
              <button type="button" onClick={() => setEditingTask(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>任务名称</label>
                <input
                  type="text"
                  required
                  maxLength={32}
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  placeholder="例如：每天练字 15 分钟"
                  className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>补充说明（选填）</label>
                <input
                  type="text"
                  maxLength={60}
                  value={editingTask.description}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>出现排程</label>
                  <select
                    value={editingTask.schedule}
                    onChange={(e) => setEditingTask({ ...editingTask, schedule: e.target.value as TaskSchedule })}
                    className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  >
                    <option value="daily">每天</option>
                    <option value="weekday">仅上学日（周一至周五）</option>
                    <option value="weekend">仅周末（周六日）</option>
                    <option value="weekly">每周弹性次数</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>验收方式</label>
                  <select
                    value={editingTask.verifyMode}
                    onChange={(e) => setEditingTask({ ...editingTask, verifyMode: e.target.value as TaskVerifyMode })}
                    className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  >
                    <option value="parent">需爸妈晚间验收</option>
                    <option value="self">孩子勾选立即生效</option>
                  </select>
                </div>
              </div>

              {editingTask.schedule === 'weekly' && (
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>每周目标次数</label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={editingTask.weeklyTarget || 3}
                    onChange={(e) => setEditingTask({ ...editingTask, weeklyTarget: Number(e.target.value) || 3 })}
                    className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>积分</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={editingTask.points}
                    onChange={(e) => setEditingTask({ ...editingTask, points: Math.max(1, Number(e.target.value) || 1) })}
                    className="w-full px-3 py-2 rounded-xl border text-sm tabular-nums outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>伙伴经验</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={editingTask.exp}
                    onChange={(e) => setEditingTask({ ...editingTask, exp: Math.max(1, Number(e.target.value) || 1) })}
                    className="w-full px-3 py-2 rounded-xl border text-sm tabular-nums outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>分类</label>
                  <select
                    value={editingTask.category}
                    onChange={(e) => setEditingTask({ ...editingTask, category: e.target.value as TaskCategory })}
                    className="w-full px-2.5 py-2 rounded-xl border text-sm outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  >
                    <option value="study">学习</option>
                    <option value="reading">阅读</option>
                    <option value="habit">习惯</option>
                    <option value="sport">运动</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingTask(null)} className="px-4 py-2 rounded-xl text-sm cursor-pointer">
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                保存任务
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Reward Modal */}
      {editingReward && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(28, 36, 32, 0.36)', backdropFilter: 'blur(4px)' }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingReward.title.trim()) return;
              onSaveReward(editingReward);
              setEditingReward(null);
            }}
            className="desk-card rounded-[26px] max-w-md w-full p-6 animate-modal space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">{editingReward.id ? '编辑奖励' : '新增奖励 / 大愿望'}</h3>
              <button type="button" onClick={() => setEditingReward(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>奖励名称</label>
                <input
                  type="text"
                  required
                  maxLength={32}
                  value={editingReward.title}
                  onChange={(e) => setEditingReward({ ...editingReward, title: e.target.value })}
                  placeholder="例如：周末去科技馆玩半天"
                  className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>说明</label>
                <input
                  type="text"
                  maxLength={60}
                  value={editingReward.description}
                  onChange={(e) => setEditingReward({ ...editingReward, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>类型</label>
                  <select
                    value={editingReward.tier}
                    onChange={(e) => setEditingReward({ ...editingReward, tier: e.target.value as 'small' | 'wish' })}
                    className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  >
                    <option value="small">日常小奖励</option>
                    <option value="wish">阶段大愿望（带进度条）</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>所需积分</label>
                  <input
                    type="number"
                    min={5}
                    max={2000}
                    value={editingReward.cost}
                    onChange={(e) => setEditingReward({ ...editingReward, cost: Math.max(5, Number(e.target.value) || 5) })}
                    className="w-full px-3 py-2 rounded-xl border text-sm tabular-nums outline-none"
                    style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingReward(null)} className="px-4 py-2 rounded-xl text-sm cursor-pointer">
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                保存奖励
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Confirm Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(28, 36, 32, 0.4)', backdropFilter: 'blur(4px)' }}
        >
          <div className="desk-card rounded-[26px] max-w-sm w-full p-6 animate-modal space-y-4">
            <h3 className="font-semibold text-base" style={{ color: 'var(--danger)' }}>
              确认清空全部数据？
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              清空后会回到首次领养引导页面。系统仍会替你保留一份自动快照，但还是强烈建议先导出一份 JSON 备份文件。
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-sm cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setResetConfirmOpen(false);
                }}
                className="px-4 py-2 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: 'var(--danger)' }}
              >
                确认清空重置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
