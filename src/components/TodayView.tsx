import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CalendarHeart,
  Check,
  Clock,
  Flame,
  Heart,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getSpeciesById, getStageProgress } from '../data/companions';
import { DeskState, HomeworkSubject, TaskItem } from '../types';
import {
  computeStreak,
  formatDateKey,
  getChineseWeekday,
  getDisplayDateCN,
  getGreetingByHour,
  getWeekDateKeys,
  getWeeklyTaskDoneCount,
  hasActivityOnDate,
  isTaskDueOnDate,
  isWeekendDate,
} from '../utils/dates';
import { CompanionArtwork } from './CompanionArtwork';
import { FocusTimerCard, FocusTimerController } from './FocusTimerCard';

interface TodayViewProps {
  state: DeskState;
  focusTimer: FocusTimerController;
  onToggleTask: (taskId: string) => void;
  onAddHomework: (subject: HomeworkSubject, title: string) => void;
  onToggleHomework: (id: string) => void;
  onDeleteHomework: (id: string) => void;
  onPetCompanion: () => boolean;
  onApplyLeave: (dateKey: string, reason: string) => void;
  onOpenCompanionTab: () => void;
}

const SUBJECTS: HomeworkSubject[] = ['语文', '数学', '英语', '科学', '其他'];

const SUBJECT_STYLES: Record<HomeworkSubject, { bg: string; fg: string }> = {
  语文: { bg: '#F7ECE6', fg: '#9E4C32' },
  数学: { bg: '#E6EFF7', fg: '#2F5E8E' },
  英语: { bg: '#EFEAF8', fg: '#624899' },
  科学: { bg: '#E6F3EC', fg: '#2D6E52' },
  其他: { bg: '#F0EFEA', fg: '#5E655F' },
};

interface FloatingBadge {
  id: number;
  text: string;
}

export const TodayView: React.FC<TodayViewProps> = ({
  state,
  focusTimer,
  onToggleTask,
  onAddHomework,
  onToggleHomework,
  onDeleteHomework,
  onPetCompanion,
  onApplyLeave,
  onOpenCompanionTab,
}) => {
  const todayKey = formatDateKey();
  const isWeekend = isWeekendDate(todayKey);
  const streak = useMemo(() => computeStreak(state, todayKey), [state, todayKey]);
  const species = getSpeciesById(state.activeCompanion.speciesId);
  const stageInfo = getStageProgress(state.activeCompanion.exp);
  const currentStageMeta = species.stages[stageInfo.stageIndex];
  const weekKeys = useMemo(() => getWeekDateKeys(todayKey), [todayKey]);

  const [petMood, setPetMood] = useState<'idle' | 'happy'>('idle');
  const [speechText, setSpeechText] = useState<string>(() => species.quotes.idle[0]);
  const [speechKey, setSpeechKey] = useState(0);
  const [petPuff, setPetPuff] = useState<FloatingBadge | null>(null);
  const [taskPuff, setTaskPuff] = useState<{ taskId: string; id: number; text: string } | null>(null);
  const [recentlyToggledId, setRecentlyToggledId] = useState<string | null>(null);

  const [hwSubject, setHwSubject] = useState<HomeworkSubject>('数学');
  const [hwInput, setHwInput] = useState('');
  const [showOtherTasks, setShowOtherTasks] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveReason, setLeaveReason] = useState('身体不太舒服 / 外出安排');

  const todayChecks = state.checkIns[todayKey] || {};
  const todayLeave = state.leaveDates[todayKey];

  const { dueParentTasks, dueSelfTasks, offScheduleTasks } = useMemo(() => {
    const dueParent: TaskItem[] = [];
    const dueSelf: TaskItem[] = [];
    const off: TaskItem[] = [];
    for (const t of state.tasks) {
      if (!t.active) continue;
      if (isTaskDueOnDate(t, todayKey)) {
        if (t.verifyMode === 'parent') dueParent.push(t);
        else dueSelf.push(t);
      } else {
        off.push(t);
      }
    }
    return { dueParentTasks: dueParent, dueSelfTasks: dueSelf, offScheduleTasks: off };
  }, [state.tasks, todayKey]);

  const allDueTasks = [...dueParentTasks, ...dueSelfTasks];
  const completedDueCount = allDueTasks.filter((t) => Boolean(todayChecks[t.id])).length;
  const approvedDueCount = allDueTasks.filter((t) => todayChecks[t.id]?.status === 'approved').length;
  const pendingDueCount = allDueTasks.filter((t) => todayChecks[t.id]?.status === 'pending').length;
  const todayPercent = allDueTasks.length > 0 ? Math.round((completedDueCount / allDueTasks.length) * 100) : 0;

  const todayHomeworks = useMemo(
    () => state.homeworks.filter((h) => h.date === todayKey),
    [state.homeworks, todayKey]
  );
  const hwDoneCount = todayHomeworks.filter((h) => h.done).length;

  const latestPraise = state.praiseNotes[0];

  const handlePetClick = () => {
    const gotBonus = onPetCompanion();
    setPetMood('happy');
    const pool = species.quotes.pet;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSpeechText(gotBonus ? `${pick}（今日首次互动 +5 经验）` : pick);
    setSpeechKey((k) => k + 1);
    setPetPuff({ id: Date.now(), text: gotBonus ? '+5 经验 ✦' : '好开心 ✦' });
    window.setTimeout(() => setPetMood('idle'), 950);
  };

  const handleTaskClick = (task: TaskItem) => {
    const wasChecked = Boolean(todayChecks[task.id]);
    setRecentlyToggledId(task.id);
    if (!wasChecked) {
      setTaskPuff({
        taskId: task.id,
        id: Date.now(),
        text: task.verifyMode === 'self' ? `+${task.points} 分 · +${task.exp} 经验` : '已交晚上验收',
      });
    }
    onToggleTask(task.id);
  };

  const handleHomeworkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwInput.trim()) return;
    onAddHomework(hwSubject, hwInput);
    setHwInput('');
  };

  const effectiveMood: 'idle' | 'happy' | 'studying' = focusTimer.isRunning
    ? 'studying'
    : petMood;

  const liveQuote = focusTimer.isRunning
    ? species.quotes.study[Math.floor(focusTimer.remainingSeconds / 60) % species.quotes.study.length]
    : speechText;

  const renderTaskRow = (task: TaskItem) => {
    const entry = todayChecks[task.id];
    const isApproved = entry?.status === 'approved';
    const isPending = entry?.status === 'pending';
    const weeklyCount =
      task.schedule === 'weekly' ? getWeeklyTaskDoneCount(state, task.id, todayKey) : null;
    const justPopped = recentlyToggledId === task.id && Boolean(entry);

    return (
      <button
        key={task.id}
        type="button"
        onClick={() => handleTaskClick(task)}
        className="task-row relative w-full text-left rounded-2xl p-3.5 sm:p-4 border flex items-start gap-3.5 cursor-pointer group"
        style={{
          background: isApproved
            ? 'linear-gradient(180deg, var(--accent-soft), color-mix(in srgb, var(--accent-soft) 72%, white))'
            : isPending
              ? 'linear-gradient(180deg, var(--warm-soft), color-mix(in srgb, var(--warm-soft) 72%, white))'
              : 'var(--bg-surface)',
          borderColor: isApproved
            ? 'var(--accent-soft-2)'
            : isPending
              ? '#EED3AE'
              : 'var(--border-subtle)',
        }}
      >
        {/* Subtle floating feedback pill */}
        {taskPuff && taskPuff.taskId === task.id && (
          <span
            key={taskPuff.id}
            className="animate-float-reward pointer-events-none absolute left-1/2 -top-2 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white whitespace-nowrap shadow-sm"
            style={{ background: task.verifyMode === 'self' ? 'var(--accent)' : 'var(--warm)' }}
          >
            {taskPuff.text}
          </span>
        )}

        <span
          className={`mt-0.5 w-6 h-6 rounded-full shrink-0 flex items-center justify-center border transition-all duration-300 ${
            justPopped ? 'animate-check-pop' : ''
          }`}
          style={{
            background: isApproved
              ? 'var(--accent)'
              : isPending
                ? 'var(--warm)'
                : 'transparent',
            borderColor: isApproved
              ? 'var(--accent)'
              : isPending
                ? 'var(--warm)'
                : 'var(--border-strong)',
          }}
        >
          {isApproved && <Check className="w-3.5 h-3.5 text-white stroke-[2.8]" />}
          {isPending && <Clock className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[15px] font-medium transition-opacity duration-200 ${
                isApproved ? 'line-through opacity-70' : ''
              }`}
              style={{ color: 'var(--ink-primary)' }}
            >
              {task.title}
            </span>
            {weeklyCount !== null && (
              <span
                className="text-[11px] px-2 py-0.5 rounded-full font-medium tabular-nums"
                style={{ background: 'var(--bg-surface-soft)', color: 'var(--ink-secondary)' }}
              >
                本周 {weeklyCount}/{task.weeklyTarget || 3} 次
              </span>
            )}
          </div>
          {task.description && (
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              {task.description}
            </p>
          )}
        </div>

        <div className="shrink-0 text-right">
          {isPending ? (
            <span
              className="inline-block px-2.5 py-1 rounded-full text-xs font-medium border"
              style={{
                background: 'rgba(255,255,255,0.75)',
                borderColor: '#EED3AE',
                color: 'var(--warm-ink)',
              }}
            >
              待晚上验收
            </span>
          ) : isApproved ? (
            <span
              className="inline-block px-2.5 py-1 rounded-full text-xs font-medium border"
              style={{
                background: 'rgba(255,255,255,0.75)',
                borderColor: 'var(--accent-soft-2)',
                color: 'var(--accent-ink)',
              }}
            >
              已完成
            </span>
          ) : (
            <div className="flex flex-col items-end">
              <span
                className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-lg"
                style={{ background: 'var(--warm-soft)', color: 'var(--warm-ink)' }}
              >
                +{task.points} 分
              </span>
              <span className="text-[11px] mt-1 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                +{task.exp} 经验
              </span>
            </div>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Warm Greeting Header */}
      <header className="desk-card rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
              >
                {getDisplayDateCN(todayKey)} · {isWeekend ? '周末日程' : '上学日日程'}
              </span>
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap"
                style={{ background: 'var(--bg-surface-soft)', color: 'var(--ink-secondary)' }}
              >
                {state.profile.grade}
              </span>
              {todayLeave && (
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap"
                  style={{ background: 'var(--warm-soft)', color: 'var(--warm-ink)' }}
                >
                  今日已请假保护
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-[27px] font-semibold tracking-tight">
              {getGreetingByHour()}，{state.profile.childName}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-1.5">
              <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                今日打卡 <strong className="tabular-nums">{completedDueCount}/{allDueTasks.length}</strong> 项
                {pendingDueCount > 0 ? `（${pendingDueCount} 项待晚上验收）` : ''}
                {approvedDueCount === allDueTasks.length && allDueTasks.length > 0
                  ? ' — 今天全部达成啦！'
                  : ''}
              </p>
              {/* Slim today progress bar */}
              <div
                className="w-24 h-1.5 rounded-full overflow-hidden hidden sm:block"
                style={{ background: 'var(--bg-surface-soft)' }}
              >
                <div
                  className="progress-fill h-full rounded-full"
                  style={{ width: `${todayPercent}%`, background: 'var(--accent)' }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="px-4 py-2.5 rounded-2xl flex items-center gap-2.5 border"
              style={{
                background: 'linear-gradient(180deg, var(--warm-soft), color-mix(in srgb, var(--warm-soft) 65%, white))',
                borderColor: 'color-mix(in srgb, var(--warm) 18%, transparent)',
              }}
            >
              <Sparkles className="w-4 h-4" style={{ color: 'var(--warm)' }} />
              <div>
                <div className="text-[11px]" style={{ color: 'var(--warm-ink)' }}>可用积分</div>
                <div className="text-lg font-semibold leading-tight tabular-nums" style={{ color: 'var(--warm-ink)' }}>
                  {state.points}
                </div>
              </div>
            </div>

            <div
              className="px-4 py-2.5 rounded-2xl flex items-center gap-2.5 border"
              style={{
                background: 'linear-gradient(180deg, var(--accent-soft), color-mix(in srgb, var(--accent-soft) 65%, white))',
                borderColor: 'color-mix(in srgb, var(--accent) 18%, transparent)',
              }}
            >
              <Flame className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <div>
                <div className="text-[11px]" style={{ color: 'var(--accent-ink)' }}>连续坚持</div>
                <div className="text-lg font-semibold leading-tight tabular-nums" style={{ color: 'var(--accent-ink)' }}>
                  {streak} 天
                </div>
              </div>
            </div>

            {!todayLeave && (
              <button
                type="button"
                onClick={() => setLeaveModalOpen(true)}
                className="btn-tactile px-3.5 py-2.5 rounded-2xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                style={{
                  background: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <CalendarHeart className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                请假保护 ({state.leaveCards})
              </button>
            )}
          </div>
        </div>

        {/* Latest parent praise note banner */}
        {latestPraise && (
          <div
            className="mt-4 rounded-2xl px-4 py-3 flex items-start gap-2.5 border"
            style={{
              background: 'linear-gradient(90deg, var(--warm-soft), var(--bg-surface-soft))',
              borderColor: 'color-mix(in srgb, var(--warm) 22%, var(--border-subtle))',
            }}
          >
            <Heart className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--warm)' }} />
            <div className="text-xs leading-relaxed">
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                来自{latestPraise.author}的表扬便签（{latestPraise.date}）：
              </span>
              <span style={{ color: 'var(--ink-secondary)' }}>{latestPraise.text}</span>
            </div>
          </div>
        )}
      </header>

      {/* Main Two-Column Study Desk */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Desk: Tasks & Today's Homework */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Core Study Tasks (Parent-Verified) */}
          <section className="desk-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <ShieldCheck className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <h2 className="text-base font-semibold">核心学习任务</h2>
                  <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    完成后先点亮，晚上爸妈一键验收即发放积分和经验
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                {dueParentTasks.filter((t) => Boolean(todayChecks[t.id])).length}/{dueParentTasks.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {dueParentTasks.length > 0 ? (
                dueParentTasks.map(renderTaskRow)
              ) : (
                <p className="text-sm py-4 text-center" style={{ color: 'var(--ink-muted)' }}>
                  今天没有需要验收的学习项，好好放松或自由阅读吧。
                </p>
              )}
            </div>
          </section>

          {/* Self Habits (Instant) */}
          <section className="desk-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold">自主好习惯</h2>
                <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  做到后自己勾选，积分与伙伴经验立即到账
                </p>
              </div>
              <span className="text-xs font-medium tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                {dueSelfTasks.filter((t) => Boolean(todayChecks[t.id])).length}/{dueSelfTasks.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {dueSelfTasks.map(renderTaskRow)}
            </div>

            {offScheduleTasks.length > 0 && (
              <div className="mt-4 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={() => setShowOtherTasks((v) => !v)}
                  className="text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {showOtherTasks
                    ? '收起非今日排程的任务'
                    : `查看其余 ${offScheduleTasks.length} 项${isWeekend ? '上学日' : '周末'}任务`}
                </button>
                {showOtherTasks && (
                  <div className="mt-2.5 space-y-2 opacity-75 animate-view">
                    {offScheduleTasks.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl px-3.5 py-2.5 text-xs flex items-center justify-between border"
                        style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
                      >
                        <span>{t.title}</span>
                        <span style={{ color: 'var(--ink-muted)' }}>
                          {t.schedule === 'weekend' ? '仅周末' : '仅上学日'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Today's Homework List */}
          <section className="desk-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <BookMarked className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <h2 className="text-base font-semibold">今日各科作业清单</h2>
                  <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    把今天老师布置的作业记下来，写完一项划掉一项，不漏不拖
                  </p>
                </div>
              </div>
              {todayHomeworks.length > 0 && (
                <span className="text-xs font-medium tabular-nums" style={{ color: 'var(--accent-ink)' }}>
                  已完成 {hwDoneCount}/{todayHomeworks.length}
                </span>
              )}
            </div>

            <form onSubmit={handleHomeworkSubmit} className="space-y-3 mb-4">
              <div className="flex flex-wrap gap-1.5">
                {SUBJECTS.map((sub) => {
                  const active = hwSubject === sub;
                  const style = SUBJECT_STYLES[sub];
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setHwSubject(sub)}
                      className="btn-tactile px-3 py-1 rounded-full text-xs font-medium cursor-pointer"
                      style={{
                        background: active ? style.fg : style.bg,
                        color: active ? '#FFFFFF' : style.fg,
                      }}
                    >
                      {sub}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={50}
                  value={hwInput}
                  onChange={(e) => setHwInput(e.target.value)}
                  placeholder={`添加一项${hwSubject}作业（如：练习册第 18 页）`}
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[var(--accent)]"
                  style={{
                    background: 'var(--bg-surface-soft)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                />
                <button
                  type="submit"
                  className="btn-tactile btn-primary px-4 py-2.5 rounded-xl text-white text-sm font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  记下来
                </button>
              </div>
            </form>

            {todayHomeworks.length === 0 ? (
              <div
                className="rounded-2xl py-6 px-4 text-center text-xs border border-dashed"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-muted)' }}
              >
                放学回来把各科作业先填在这里，再打开右侧的陪读专注钟逐个击破。
              </div>
            ) : (
              <div className="space-y-2">
                {todayHomeworks.map((hw) => {
                  const style = SUBJECT_STYLES[hw.subject];
                  return (
                    <div
                      key={hw.id}
                      className="task-row flex items-center gap-3 px-3.5 py-2.5 rounded-xl border"
                      style={{
                        background: hw.done ? 'var(--bg-surface-soft)' : 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleHomework(hw.id)}
                        className="btn-tactile w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer"
                        style={{
                          background: hw.done ? 'var(--accent)' : 'transparent',
                          borderColor: hw.done ? 'var(--accent)' : 'var(--border-strong)',
                        }}
                        aria-label={`标记作业 ${hw.title}`}
                      >
                        {hw.done && <Check className="w-3.5 h-3.5 text-white stroke-[2.8] animate-check-pop" />}
                      </button>
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-md font-medium shrink-0"
                        style={{ background: style.bg, color: style.fg }}
                      >
                        {hw.subject}
                      </span>
                      <span
                        className={`flex-1 text-sm transition-opacity ${hw.done ? 'line-through opacity-55' : ''}`}
                      >
                        {hw.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteHomework(hw.id)}
                        className="p-1.5 rounded-lg opacity-45 hover:opacity-100 transition cursor-pointer"
                        style={{ color: 'var(--ink-muted)' }}
                        aria-label="删除作业"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Companion Desk: Hero Companion + Focus Timer + Week Strip */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-5 lg:sticky lg:top-6">
          {/* Live Companion Stage */}
          <div className="desk-card rounded-[28px] p-5 text-center overflow-hidden relative">
            <div className="flex items-center justify-between mb-2.5">
              <div className="text-left flex items-center gap-1.5 min-w-0">
                <span className="font-semibold text-base truncate">{state.activeCompanion.nickname}</span>
                <span
                  className="text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap"
                  style={{ background: species.softBg, color: species.accentColor }}
                >
                  第 {stageInfo.stageNumber} 阶 · {currentStageMeta.title}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenCompanionTab}
                className="text-xs font-medium whitespace-nowrap cursor-pointer transition-opacity hover:opacity-75"
                style={{ color: 'var(--accent)' }}
              >
                图鉴与进化
              </button>
            </div>

            {/* Speech bubble with smooth crossfade */}
            <div
              key={speechKey}
              className="animate-speech rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed mb-3 text-left border"
              style={{
                background: 'var(--bg-surface-soft)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              “{liveQuote}”
            </div>

            {/* Sunlit Companion Pedestal Stage */}
            <div
              className="relative rounded-[22px] py-2 px-3 mb-2.5 border"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${species.softBg}, rgba(255,254,250,0.45) 75%)`,
                borderColor: 'var(--border-subtle)',
              }}
            >
              {petPuff && (
                <span
                  key={petPuff.id}
                  className="animate-float-reward pointer-events-none absolute left-1/2 top-5 z-10 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white whitespace-nowrap shadow-sm"
                  style={{ background: species.accentColor }}
                >
                  {petPuff.text}
                </span>
              )}

              <button
                type="button"
                onClick={handlePetClick}
                className="mx-auto block rounded-3xl p-1 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.95] cursor-pointer"
                title="点一点摸摸它"
              >
                <CompanionArtwork
                  speciesId={state.activeCompanion.speciesId}
                  stage={stageInfo.stageIndex}
                  mood={effectiveMood}
                  size={190}
                />
              </button>
            </div>

            <div className="text-[11px] mb-3.5" style={{ color: 'var(--ink-muted)' }}>
              {state.activeCompanion.lastPetBonusDate === todayKey
                ? '点击伙伴可以随时互动聊天'
                : '点一点伙伴摸摸头，领取今日 +5 成长经验'}
            </div>

            {/* EXP Progress bar */}
            <div className="text-left">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span style={{ color: 'var(--ink-secondary)' }}>成长经验</span>
                <span className="font-medium tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                  {stageInfo.isMax
                    ? `${state.activeCompanion.exp} EXP · 已达完全体`
                    : `${state.activeCompanion.exp} EXP · 还差 ${stageInfo.remainingExp} 进化`}
                </span>
              </div>
              <div
                className="h-2.5 rounded-full overflow-hidden"
                style={{ background: 'var(--bg-surface-soft)' }}
              >
                <div
                  className="progress-fill h-full rounded-full"
                  style={{ width: `${stageInfo.percent}%`, background: species.accentColor }}
                />
              </div>
            </div>
          </div>

          {/* Focus Study Timer */}
          <FocusTimerCard timer={focusTimer} />

          {/* Compact 7-day Rhythm */}
          <div className="desk-card rounded-[24px] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold">本周打卡节奏</span>
              <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                连签受请假卡保护
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {weekKeys.map((key) => {
                const isToday = key === todayKey;
                const isLeave = Boolean(state.leaveDates[key]);
                const active = hasActivityOnDate(state, key);
                return (
                  <div
                    key={key}
                    className="flex flex-col items-center py-2 rounded-xl border transition-all duration-300"
                    style={{
                      background: isLeave
                        ? 'var(--warm-soft)'
                        : active
                          ? 'var(--accent-soft)'
                          : 'var(--bg-surface-soft)',
                      borderColor: isToday ? 'var(--accent)' : 'transparent',
                    }}
                  >
                    <span className="text-[10px]" style={{ color: 'var(--ink-secondary)' }}>
                      {getChineseWeekday(key).replace('周', '')}
                    </span>
                    <span
                      className="mt-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold transition-colors duration-300"
                      style={{
                        background: isLeave
                          ? 'var(--warm)'
                          : active
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                        color: active || isLeave ? '#FFFFFF' : 'var(--ink-muted)',
                      }}
                    >
                      {isLeave ? '假' : active ? '✓' : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Leave Protection Modal */}
      {leaveModalOpen && (
        <div
          className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(28, 36, 32, 0.34)', backdropFilter: 'blur(6px)' }}
        >
          <div
            className="desk-card rounded-[28px] max-w-md w-full p-6 animate-modal space-y-4"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <h3 className="text-lg font-semibold">使用今日请假免签保护</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              生病发烧、家庭出游或有特殊安排时，用 1 张请假卡就能保住当前的连续打卡记录，不会因为突发情况泄气。当前剩余{' '}
              <strong>{state.leaveCards}</strong> 张。
            </p>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                请假原因
              </label>
              <input
                type="text"
                maxLength={30}
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:border-[var(--accent)]"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLeaveModalOpen(false)}
                className="btn-tactile px-4 py-2 rounded-xl text-sm cursor-pointer"
                style={{ color: 'var(--ink-secondary)' }}
              >
                先不用
              </button>
              <button
                type="button"
                disabled={state.leaveCards <= 0}
                onClick={() => {
                  onApplyLeave(todayKey, leaveReason);
                  setLeaveModalOpen(false);
                }}
                className="btn-tactile btn-primary px-5 py-2 rounded-xl text-white text-sm font-medium disabled:opacity-45 cursor-pointer"
              >
                确认保护今天
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
