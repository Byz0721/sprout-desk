import { useCallback, useEffect, useState } from 'react';
import { getCompanionStageIndex } from '../data/companions';
import { createInitialState } from '../data/defaults';
import {
  CompanionSpeciesId,
  DeskState,
  EvolutionEvent,
  GradeLevel,
  HomeworkSubject,
  RewardItem,
  StateSnapshot,
  TaskItem,
  ThemeId,
} from '../types';
import { formatDateKey } from '../utils/dates';
import { soundEngine } from '../utils/sound';

const STORAGE_KEY = 'sprout_desk_state_v1';
const SNAPSHOT_KEY = 'sprout_desk_snapshots_v1';
const MAX_SNAPSHOTS = 5;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadState(): DeskState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<DeskState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      profile: {
        ...base.profile,
        ...(parsed.profile || {}),
      },
      activeCompanion: {
        ...base.activeCompanion,
        ...(parsed.activeCompanion || {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

function loadSnapshots(): StateSnapshot[] {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useDeskStore() {
  const [state, setState] = useState<DeskState>(() => loadState());
  const [snapshots, setSnapshots] = useState<StateSnapshot[]>(() => loadSnapshots());
  const [evolutionQueue, setEvolutionQueue] = useState<EvolutionEvent[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors gracefully
    }
  }, [state]);

  // Persist snapshots
  useEffect(() => {
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots));
    } catch {
      // ignore
    }
  }, [snapshots]);

  // Apply theme & sound preference
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.profile.theme);
    soundEngine.setEnabled(state.profile.soundEnabled);
  }, [state.profile.theme, state.profile.soundEnabled]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const saveSnapshot = useCallback((label: string, currentState: DeskState) => {
    setSnapshots((prev) => {
      const next: StateSnapshot = {
        id: makeId('snap'),
        label,
        createdAt: new Date().toISOString(),
        state: JSON.parse(JSON.stringify(currentState)) as DeskState,
      };
      return [next, ...prev].slice(0, MAX_SNAPSHOTS);
    });
  }, []);

  const queueEvolutionIfNeeded = useCallback(
    (speciesId: CompanionSpeciesId, nickname: string, beforeExp: number, afterExp: number) => {
      const fromStage = getCompanionStageIndex(beforeExp);
      const toStage = getCompanionStageIndex(afterExp);
      if (toStage > fromStage) {
        soundEngine.playEvolution();
        setEvolutionQueue((prev) => [
          ...prev,
          { speciesId, nickname, fromStage, toStage },
        ]);
      }
    },
    []
  );

  const dismissEvolution = useCallback(() => {
    setEvolutionQueue((prev) => prev.slice(1));
  }, []);

  const completeOnboarding = useCallback(
    (payload: {
      childName: string;
      grade: GradeLevel;
      speciesId: CompanionSpeciesId;
      companionNickname: string;
      parentPin: string;
      theme: ThemeId;
    }) => {
      const now = new Date().toISOString();
      soundEngine.playSuccess();
      setState((prev) => ({
        ...prev,
        onboarded: true,
        profile: {
          ...prev.profile,
          childName: payload.childName.trim() || '小远',
          grade: payload.grade,
          parentPin: payload.parentPin,
          theme: payload.theme,
        },
        activeCompanion: {
          speciesId: payload.speciesId,
          nickname: payload.companionNickname.trim() || '小伙伴',
          exp: 0,
          adoptedAt: now,
          lastPetBonusDate: null,
          totalPets: 0,
        },
      }));
      showToast('书桌已布置好，开启今天的第一步吧！');
    },
    [showToast]
  );

  const setTheme = useCallback((theme: ThemeId) => {
    soundEngine.playSoftClick();
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, theme },
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const nextEnabled = !prev.profile.soundEnabled;
      soundEngine.setEnabled(nextEnabled);
      if (nextEnabled) soundEngine.playSoftClick();
      return {
        ...prev,
        profile: { ...prev.profile, soundEnabled: nextEnabled },
      };
    });
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<DeskState['profile']>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      showToast('档案信息已保存');
    },
    [showToast]
  );

  /** Child toggles a task check-in on a given date (defaults to today) */
  const toggleTaskCheckIn = useCallback(
    (taskId: string, dateKey: string = formatDateKey()) => {
      setState((prev) => {
        const task = prev.tasks.find((t) => t.id === taskId);
        if (!task) return prev;

        const dayMap = { ...(prev.checkIns[dateKey] || {}) };
        const existing = dayMap[taskId];

        // If already checked:
        if (existing) {
          // If it's a parent-approved task, child shouldn't silently undo it
          if (task.verifyMode === 'parent' && existing.status === 'approved') {
            showToast('这项已由爸妈验收完成啦');
            return prev;
          }
          // Undo pending or self-approved check-in cleanly
          delete dayMap[taskId];
          soundEngine.playSoftClick();

          if (existing.status === 'approved') {
            const pts = existing.pointsAwarded ?? task.points;
            const xp = existing.expAwarded ?? task.exp;
            return {
              ...prev,
              points: Math.max(0, prev.points - pts),
              activeCompanion: {
                ...prev.activeCompanion,
                // Never drop below current stage floor when undoing accidental tap
                exp: Math.max(0, prev.activeCompanion.exp - xp),
              },
              checkIns: { ...prev.checkIns, [dateKey]: dayMap },
            };
          }
          return {
            ...prev,
            checkIns: { ...prev.checkIns, [dateKey]: dayMap },
          };
        }

        // Checking in newly:
        const now = new Date().toISOString();
        if (task.verifyMode === 'parent') {
          dayMap[taskId] = {
            status: 'pending',
            checkedAt: now,
          };
          soundEngine.playSoftClick();
          showToast('已标记完成，等爸妈晚上验收后发放积分');
          return {
            ...prev,
            checkIns: { ...prev.checkIns, [dateKey]: dayMap },
          };
        }

        // Self-verified task: award points & exp immediately
        const beforeExp = prev.activeCompanion.exp;
        const afterExp = beforeExp + task.exp;
        dayMap[taskId] = {
          status: 'approved',
          checkedAt: now,
          approvedAt: now,
          pointsAwarded: task.points,
          expAwarded: task.exp,
        };
        soundEngine.playCheck();
        queueEvolutionIfNeeded(
          prev.activeCompanion.speciesId,
          prev.activeCompanion.nickname,
          beforeExp,
          afterExp
        );
        showToast(`+${task.points} 积分，+${task.exp} 伙伴经验`);

        return {
          ...prev,
          points: prev.points + task.points,
          totalPointsEarned: prev.totalPointsEarned + task.points,
          activeCompanion: {
            ...prev.activeCompanion,
            exp: afterExp,
          },
          checkIns: { ...prev.checkIns, [dateKey]: dayMap },
          ledger: [
            {
              id: makeId('led'),
              date: dateKey,
              createdAt: now,
              deltaPoints: task.points,
              deltaExp: task.exp,
              reason: `自主打卡：${task.title}`,
              type: 'task' as const,
            },
            ...prev.ledger,
          ].slice(0, 300),
        };
      });
    },
    [queueEvolutionIfNeeded, showToast]
  );

  /** Parent approves a single pending task */
  const approvePendingTask = useCallback(
    (dateKey: string, taskId: string) => {
      setState((prev) => {
        const task = prev.tasks.find((t) => t.id === taskId);
        const entry = prev.checkIns[dateKey]?.[taskId];
        if (!task || !entry || entry.status !== 'pending') return prev;

        const now = new Date().toISOString();
        const beforeExp = prev.activeCompanion.exp;
        const afterExp = beforeExp + task.exp;
        const dayMap = {
          ...(prev.checkIns[dateKey] || {}),
          [taskId]: {
            ...entry,
            status: 'approved' as const,
            approvedAt: now,
            pointsAwarded: task.points,
            expAwarded: task.exp,
          },
        };
        soundEngine.playSuccess();
        queueEvolutionIfNeeded(
          prev.activeCompanion.speciesId,
          prev.activeCompanion.nickname,
          beforeExp,
          afterExp
        );
        return {
          ...prev,
          points: prev.points + task.points,
          totalPointsEarned: prev.totalPointsEarned + task.points,
          activeCompanion: {
            ...prev.activeCompanion,
            exp: afterExp,
          },
          checkIns: { ...prev.checkIns, [dateKey]: dayMap },
          ledger: [
            {
              id: makeId('led'),
              date: dateKey,
              createdAt: now,
              deltaPoints: task.points,
              deltaExp: task.exp,
              reason: `家长验收通过：${task.title}`,
              type: 'task' as const,
            },
            ...prev.ledger,
          ].slice(0, 300),
        };
      });
    },
    [queueEvolutionIfNeeded]
  );

  /** Parent rejects / returns a pending task so child can redo */
  const rejectPendingTask = useCallback(
    (dateKey: string, taskId: string) => {
      setState((prev) => {
        const dayMap = { ...(prev.checkIns[dateKey] || {}) };
        if (!dayMap[taskId] || dayMap[taskId].status !== 'pending') return prev;
        delete dayMap[taskId];
        soundEngine.playSoftClick();
        showToast('已退回该任务，孩子重新完成后可再次提交');
        return {
          ...prev,
          checkIns: { ...prev.checkIns, [dateKey]: dayMap },
        };
      });
    },
    [showToast]
  );

  /** Parent 1-click batch approve all pending tasks */
  const approveAllPendingTasks = useCallback(() => {
    setState((prev) => {
      const now = new Date().toISOString();
      let addedPoints = 0;
      let addedExp = 0;
      let approvedCount = 0;
      const nextCheckIns = { ...prev.checkIns };
      const newLedger = [...prev.ledger];

      for (const [dateKey, dayMap] of Object.entries(prev.checkIns)) {
        let dayChanged = false;
        const nextDay = { ...dayMap };
        for (const [taskId, entry] of Object.entries(dayMap)) {
          if (entry.status === 'pending') {
            const task = prev.tasks.find((t) => t.id === taskId);
            if (!task) continue;
            nextDay[taskId] = {
              ...entry,
              status: 'approved',
              approvedAt: now,
              pointsAwarded: task.points,
              expAwarded: task.exp,
            };
            addedPoints += task.points;
            addedExp += task.exp;
            approvedCount += 1;
            dayChanged = true;
            newLedger.unshift({
              id: makeId('led'),
              date: dateKey,
              createdAt: now,
              deltaPoints: task.points,
              deltaExp: task.exp,
              reason: `晚间一键验收：${task.title}`,
              type: 'task',
            });
          }
        }
        if (dayChanged) {
          nextCheckIns[dateKey] = nextDay;
        }
      }

      if (approvedCount === 0) return prev;

      const beforeExp = prev.activeCompanion.exp;
      const afterExp = beforeExp + addedExp;
      soundEngine.playSuccess();
      queueEvolutionIfNeeded(
        prev.activeCompanion.speciesId,
        prev.activeCompanion.nickname,
        beforeExp,
        afterExp
      );
      showToast(`已验收 ${approvedCount} 项任务，共发放 +${addedPoints} 积分`);

      return {
        ...prev,
        points: prev.points + addedPoints,
        totalPointsEarned: prev.totalPointsEarned + addedPoints,
        activeCompanion: {
          ...prev.activeCompanion,
          exp: afterExp,
        },
        checkIns: nextCheckIns,
        ledger: newLedger.slice(0, 300),
      };
    });
  }, [queueEvolutionIfNeeded, showToast]);

  /** Homework CRUD */
  const addHomework = useCallback((subject: HomeworkSubject, title: string, dateKey: string = formatDateKey()) => {
    const clean = title.trim();
    if (!clean) return;
    soundEngine.playSoftClick();
    setState((prev) => ({
      ...prev,
      homeworks: [
        {
          id: makeId('hw'),
          date: dateKey,
          subject,
          title: clean,
          done: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.homeworks,
      ].slice(0, 200),
    }));
  }, []);

  const toggleHomework = useCallback((hwId: string) => {
    setState((prev) => {
      const target = prev.homeworks.find((h) => h.id === hwId);
      if (target && !target.done) soundEngine.playCheck();
      else soundEngine.playSoftClick();
      return {
        ...prev,
        homeworks: prev.homeworks.map((h) => (h.id === hwId ? { ...h, done: !h.done } : h)),
      };
    });
  }, []);

  const deleteHomework = useCallback((hwId: string) => {
    setState((prev) => ({
      ...prev,
      homeworks: prev.homeworks.filter((h) => h.id !== hwId),
    }));
  }, []);

  /** Complete a focus session */
  const recordFocusSession = useCallback(
    (minutes: number, subjectLabel: string) => {
      const cleanMin = Math.max(1, Math.round(minutes));
      const pointsEarned = Math.max(2, Math.round(cleanMin / 5));
      const expEarned = Math.max(8, Math.round(cleanMin * 0.8));
      const now = new Date().toISOString();
      const dateKey = formatDateKey();

      soundEngine.playFocusComplete();
      setState((prev) => {
        const beforeExp = prev.activeCompanion.exp;
        const afterExp = beforeExp + expEarned;
        queueEvolutionIfNeeded(
          prev.activeCompanion.speciesId,
          prev.activeCompanion.nickname,
          beforeExp,
          afterExp
        );
        return {
          ...prev,
          points: prev.points + pointsEarned,
          totalPointsEarned: prev.totalPointsEarned + pointsEarned,
          activeCompanion: {
            ...prev.activeCompanion,
            exp: afterExp,
          },
          focusSessions: [
            {
              id: makeId('foc'),
              date: dateKey,
              minutes: cleanMin,
              subjectLabel: subjectLabel.trim() || '自主专注学习',
              pointsEarned,
              expEarned,
              completedAt: now,
            },
            ...prev.focusSessions,
          ].slice(0, 200),
          ledger: [
            {
              id: makeId('led'),
              date: dateKey,
              createdAt: now,
              deltaPoints: pointsEarned,
              deltaExp: expEarned,
              reason: `专注陪读 ${cleanMin} 分钟（${subjectLabel.trim() || '自主学习'}）`,
              type: 'focus' as const,
            },
            ...prev.ledger,
          ].slice(0, 300),
        };
      });
      showToast(`专注 ${cleanMin} 分钟达成！+${pointsEarned} 积分，+${expEarned} 经验`);
    },
    [queueEvolutionIfNeeded, showToast]
  );

  /** Interactive companion petting (once-a-day +5 EXP bonus, unlimited fun interaction) */
  const petCompanion = useCallback(() => {
    const today = formatDateKey();
    soundEngine.playPet();
    let awardedBonus = false;
    setState((prev) => {
      const canBonus = prev.activeCompanion.lastPetBonusDate !== today;
      const beforeExp = prev.activeCompanion.exp;
      const afterExp = canBonus ? beforeExp + 5 : beforeExp;
      if (canBonus) {
        awardedBonus = true;
        queueEvolutionIfNeeded(
          prev.activeCompanion.speciesId,
          prev.activeCompanion.nickname,
          beforeExp,
          afterExp
        );
      }
      return {
        ...prev,
        activeCompanion: {
          ...prev.activeCompanion,
          exp: afterExp,
          lastPetBonusDate: canBonus ? today : prev.activeCompanion.lastPetBonusDate,
          totalPets: prev.activeCompanion.totalPets + 1,
        },
        ledger: canBonus
          ? [
              {
                id: makeId('led'),
                date: today,
                createdAt: new Date().toISOString(),
                deltaPoints: 0,
                deltaExp: 5,
                reason: `今日抚摸陪伴 ${prev.activeCompanion.nickname}`,
                type: 'pet' as const,
              },
              ...prev.ledger,
            ].slice(0, 300)
          : prev.ledger,
      };
    });
    return awardedBonus;
  }, [queueEvolutionIfNeeded]);

  /** Retire a maxed (stage 4) companion into sanctuary and adopt a new one */
  const graduateAndAdoptNew = useCallback(
    (newSpeciesId: CompanionSpeciesId, newNickname: string) => {
      const now = new Date().toISOString();
      soundEngine.playEvolution();
      setState((prev) => {
        if (getCompanionStageIndex(prev.activeCompanion.exp) < 3) return prev;
        return {
          ...prev,
          sanctuary: [
            {
              id: makeId('grad'),
              speciesId: prev.activeCompanion.speciesId,
              nickname: prev.activeCompanion.nickname,
              finalExp: prev.activeCompanion.exp,
              adoptedAt: prev.activeCompanion.adoptedAt,
              graduatedAt: now,
            },
            ...prev.sanctuary,
          ],
          activeCompanion: {
            speciesId: newSpeciesId,
            nickname: newNickname.trim() || '新伙伴',
            exp: 0,
            adoptedAt: now,
            lastPetBonusDate: null,
            totalPets: 0,
          },
        };
      });
      showToast('满级伙伴已入住小屋，新伙伴报道啦！');
    },
    [showToast]
  );

  const renameActiveCompanion = useCallback(
    (nickname: string) => {
      const clean = nickname.trim();
      if (!clean) return;
      setState((prev) => ({
        ...prev,
        activeCompanion: { ...prev.activeCompanion, nickname: clean },
      }));
      showToast(`已将伙伴改名为「${clean}」`);
    },
    [showToast]
  );

  /** Rewards redemption */
  const requestRedemption = useCallback(
    (rewardId: string) => {
      let ok = false;
      setState((prev) => {
        const reward = prev.rewards.find((r) => r.id === rewardId && r.active);
        if (!reward || prev.points < reward.cost) return prev;
        ok = true;
        const now = new Date().toISOString();
        const dateKey = formatDateKey();
        soundEngine.playSuccess();
        return {
          ...prev,
          points: prev.points - reward.cost,
          redemptions: [
            {
              id: makeId('red'),
              rewardId: reward.id,
              rewardTitle: reward.title,
              tier: reward.tier,
              cost: reward.cost,
              date: dateKey,
              requestedAt: now,
              status: 'pending' as const,
            },
            ...prev.redemptions,
          ].slice(0, 200),
          ledger: [
            {
              id: makeId('led'),
              date: dateKey,
              createdAt: now,
              deltaPoints: -reward.cost,
              deltaExp: 0,
              reason: `申请兑换：${reward.title}`,
              type: 'redeem' as const,
            },
            ...prev.ledger,
          ].slice(0, 300),
        };
      });
      if (ok) showToast('兑换申请已提交，等爸妈确认兑现吧！');
      else showToast('当前积分还差一点点，继续加油！');
    },
    [showToast]
  );

  const resolveRedemption = useCallback(
    (redemptionId: string, action: 'fulfilled' | 'refunded') => {
      setState((prev) => {
        const target = prev.redemptions.find((r) => r.id === redemptionId && r.status === 'pending');
        if (!target) return prev;
        const now = new Date().toISOString();
        const dateKey = formatDateKey();

        if (action === 'fulfilled') {
          soundEngine.playSuccess();
          showToast(`已确认兑现：${target.rewardTitle}`);
          return {
            ...prev,
            redemptions: prev.redemptions.map((r) =>
              r.id === redemptionId ? { ...r, status: 'fulfilled', resolvedAt: now } : r
            ),
          };
        }

        // Refund
        soundEngine.playSoftClick();
        showToast(`已退回 ${target.cost} 积分`);
        return {
          ...prev,
          points: prev.points + target.cost,
          redemptions: prev.redemptions.map((r) =>
            r.id === redemptionId ? { ...r, status: 'refunded', resolvedAt: now } : r
          ),
          ledger: [
            {
              id: makeId('led'),
              date: dateKey,
              createdAt: now,
              deltaPoints: target.cost,
              deltaExp: 0,
              reason: `取消兑换退回积分：${target.rewardTitle}`,
              type: 'refund' as const,
            },
            ...prev.ledger,
          ].slice(0, 300),
        };
      });
    },
    [showToast]
  );

  /** Parent manual points adjustment (enforces points >= 0, pet NEVER loses EXP or degrades!) */
  const manualAdjustPoints = useCallback(
    (deltaPoints: number, reason: string, bonusExp = 0) => {
      const cleanReason = reason.trim();
      if (!deltaPoints || !cleanReason) return;
      const now = new Date().toISOString();
      const dateKey = formatDateKey();

      setState((prev) => {
        saveSnapshot(deltaPoints > 0 ? `加分前快照 (+${deltaPoints})` : `扣分前快照 (${deltaPoints})`, prev);
        const safeNewPoints = Math.max(0, prev.points + deltaPoints);
        const actualDelta = safeNewPoints - prev.points;
        const safeBonusExp = deltaPoints > 0 ? Math.max(0, bonusExp) : 0; // Never deduct EXP!
        const beforeExp = prev.activeCompanion.exp;
        const afterExp = beforeExp + safeBonusExp;

        if (deltaPoints > 0) {
          soundEngine.playSuccess();
          queueEvolutionIfNeeded(
            prev.activeCompanion.speciesId,
            prev.activeCompanion.nickname,
            beforeExp,
            afterExp
          );
        } else {
          soundEngine.playSoftClick();
        }

        return {
          ...prev,
          points: safeNewPoints,
          totalPointsEarned:
            deltaPoints > 0 ? prev.totalPointsEarned + deltaPoints : prev.totalPointsEarned,
          activeCompanion: {
            ...prev.activeCompanion,
            exp: afterExp,
          },
          ledger: [
            {
              id: makeId('led'),
              date: dateKey,
              createdAt: now,
              deltaPoints: actualDelta,
              deltaExp: safeBonusExp,
              reason: cleanReason,
              type: deltaPoints > 0 ? ('manual_add' as const) : ('manual_deduct' as const),
            },
            ...prev.ledger,
          ].slice(0, 300),
        };
      });
      showToast(deltaPoints > 0 ? `已奖励 +${deltaPoints} 积分` : `已记录调整（余额保底不扣负）`);
    },
    [queueEvolutionIfNeeded, saveSnapshot, showToast]
  );

  /** Parent praise note */
  const addPraiseNote = useCallback(
    (author: '爸爸' | '妈妈' | '家长', text: string) => {
      const clean = text.trim();
      if (!clean) return;
      soundEngine.playSuccess();
      setState((prev) => ({
        ...prev,
        praiseNotes: [
          {
            id: makeId('praise'),
            date: formatDateKey(),
            author,
            text: clean,
            createdAt: new Date().toISOString(),
          },
          ...prev.praiseNotes,
        ].slice(0, 120),
      }));
      showToast('表扬便签已贴到成长墙！');
    },
    [showToast]
  );

  /** Use a leave card to protect a date */
  const applyLeaveCard = useCallback(
    (dateKey: string, reason: string, byParent = false) => {
      setState((prev) => {
        if (prev.leaveDates[dateKey]) {
          showToast('这一天已经登记过请假保护啦');
          return prev;
        }
        if (!byParent && prev.leaveCards <= 0) {
          showToast('免签请假卡已经用完，可请爸妈在家长中心补充');
          return prev;
        }
        soundEngine.playSoftClick();
        showToast(`${dateKey} 已启用请假保护，连续打卡不会中断`);
        return {
          ...prev,
          leaveCards: byParent ? prev.leaveCards : Math.max(0, prev.leaveCards - 1),
          leaveDates: {
            ...prev.leaveDates,
            [dateKey]: {
              reason: reason.trim() || '身体休息 / 家庭安排',
              createdAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [showToast]
  );

  const adjustLeaveCards = useCallback((delta: number) => {
    setState((prev) => ({
      ...prev,
      leaveCards: Math.max(0, prev.leaveCards + delta),
    }));
  }, []);

  /** Task CRUD (Parent) */
  const saveTask = useCallback(
    (task: Omit<TaskItem, 'id'> & { id?: string }) => {
      setState((prev) => {
        if (task.id) {
          return {
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === task.id ? { ...t, ...task, id: task.id } : t)),
          };
        }
        return {
          ...prev,
          tasks: [...prev.tasks, { ...task, id: makeId('task') }],
        };
      });
      showToast('任务配置已保存');
    },
    [showToast]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setState((prev) => {
        saveSnapshot('删除任务前快照', prev);
        return {
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== taskId),
        };
      });
      showToast('任务已删除（如误删可在备份页一键回滚）');
    },
    [saveSnapshot, showToast]
  );

  /** Reward CRUD (Parent) */
  const saveReward = useCallback(
    (reward: Omit<RewardItem, 'id'> & { id?: string }) => {
      setState((prev) => {
        if (reward.id) {
          return {
            ...prev,
            rewards: prev.rewards.map((r) =>
              r.id === reward.id ? { ...r, ...reward, id: reward.id } : r
            ),
          };
        }
        return {
          ...prev,
          rewards: [...prev.rewards, { ...reward, id: makeId('rew') }],
        };
      });
      showToast('奖励设置已保存');
    },
    [showToast]
  );

  const deleteReward = useCallback(
    (rewardId: string) => {
      setState((prev) => {
        saveSnapshot('删除奖励前快照', prev);
        return {
          ...prev,
          rewards: prev.rewards.filter((r) => r.id !== rewardId),
        };
      });
      showToast('奖励已移除');
    },
    [saveSnapshot, showToast]
  );

  /** Export / Import / Snapshot Rollback / Reset */
  const exportBackupJson = useCallback(() => {
    const now = new Date().toISOString();
    const updated: DeskState = {
      ...state,
      profile: { ...state.profile, lastBackupAt: now },
    };
    setState(updated);
    const blob = new Blob([JSON.stringify(updated, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `青芽书桌备份_${updated.profile.childName}_${formatDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('备份文件已保存到电脑/平板下载目录');
  }, [state, showToast]);

  const importBackupJson = useCallback(
    (rawText: string): boolean => {
      try {
        const parsed = JSON.parse(rawText) as DeskState;
        if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.tasks)) {
          showToast('文件格式不对，请选择由青芽书桌导出的 JSON 备份');
          return false;
        }
        saveSnapshot('导入备份前快照', state);
        const base = createInitialState();
        setState({
          ...base,
          ...parsed,
          profile: { ...base.profile, ...parsed.profile },
          activeCompanion: { ...base.activeCompanion, ...parsed.activeCompanion },
        });
        soundEngine.playSuccess();
        showToast('备份已成功恢复！');
        return true;
      } catch {
        showToast('读取备份失败，文件内容可能不完整');
        return false;
      }
    },
    [saveSnapshot, showToast, state]
  );

  const restoreSnapshot = useCallback(
    (snapshotId: string) => {
      const target = snapshots.find((s) => s.id === snapshotId);
      if (!target) return;
      saveSnapshot('回滚前的状态', state);
      setState(target.state);
      soundEngine.playSuccess();
      showToast(`已恢复到快照：${target.label}`);
    },
    [saveSnapshot, showToast, snapshots, state]
  );

  const resetAllData = useCallback(() => {
    saveSnapshot('清空重置前快照', state);
    setState(createInitialState());
    showToast('数据已重置为初始状态');
  }, [saveSnapshot, showToast, state]);

  return {
    state,
    snapshots,
    evolutionQueue,
    toast,
    dismissEvolution,
    completeOnboarding,
    setTheme,
    toggleSound,
    updateProfile,
    toggleTaskCheckIn,
    approvePendingTask,
    rejectPendingTask,
    approveAllPendingTasks,
    addHomework,
    toggleHomework,
    deleteHomework,
    recordFocusSession,
    petCompanion,
    graduateAndAdoptNew,
    renameActiveCompanion,
    requestRedemption,
    resolveRedemption,
    manualAdjustPoints,
    addPraiseNote,
    applyLeaveCard,
    adjustLeaveCards,
    saveTask,
    deleteTask,
    saveReward,
    deleteReward,
    exportBackupJson,
    importBackupJson,
    restoreSnapshot,
    resetAllData,
    showToast,
  };
}
