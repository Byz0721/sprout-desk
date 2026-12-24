import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckSquare,
  Gift,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { THEME_OPTIONS } from './data/companions';
import { CompanionView } from './components/CompanionView';
import { EvolutionModal } from './components/EvolutionModal';
import { FocusTimerController } from './components/FocusTimerCard';
import { HistoryView } from './components/HistoryView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ParentHubView } from './components/ParentHubView';
import { RewardsView } from './components/RewardsView';
import { TodayView } from './components/TodayView';
import { useDeskStore } from './store/useDeskStore';
import { NavTab } from './types';
import { soundEngine } from './utils/sound';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const store = useDeskStore();
  const { state } = store;

  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [deferredInstall, setDeferredInstall] = useState<BeforeInstallPromptEvent | null>(null);

  // App-level Focus Timer so it persists across tab navigation
  const [focusTotalSec, setFocusTotalSec] = useState(25 * 60);
  const [focusRemainSec, setFocusRemainSec] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusStarted, setFocusStarted] = useState(false);
  const [focusSubject, setFocusSubject] = useState('');
  const focusRecordRef = useRef(store.recordFocusSession);
  focusRecordRef.current = store.recordFocusSession;

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredInstall(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusRemainSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setFocusRunning(false);
          setFocusStarted(false);
          const mins = Math.max(1, Math.round(focusTotalSec / 60));
          focusRecordRef.current(mins, focusSubject);
          return focusTotalSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusSubject, focusTotalSec]);

  useEffect(() => {
    if (focusRunning) {
      const m = String(Math.floor(focusRemainSec / 60)).padStart(2, '0');
      const s = String(focusRemainSec % 60).padStart(2, '0');
      document.title = `(${m}:${s}) 专注陪读 · ${state.profile.deskTitle}`;
    } else {
      document.title = `${state.profile.deskTitle} · SproutDesk`;
    }
  }, [focusRunning, focusRemainSec, state.profile.deskTitle]);

  const focusTimer: FocusTimerController = useMemo(
    () => ({
      isRunning: focusRunning,
      hasStarted: focusStarted,
      totalSeconds: focusTotalSec,
      remainingSeconds: focusRemainSec,
      subjectLabel: focusSubject,
      setSubjectLabel: setFocusSubject,
      selectMinutes: (minutes: number) => {
        const sec = Math.max(5, Math.min(60, minutes)) * 60;
        setFocusTotalSec(sec);
        setFocusRemainSec(sec);
        setFocusRunning(false);
        setFocusStarted(false);
      },
      start: () => {
        soundEngine.playSoftClick();
        setFocusStarted(true);
        setFocusRunning(true);
      },
      pause: () => {
        soundEngine.playSoftClick();
        setFocusRunning(false);
      },
      reset: () => {
        soundEngine.playSoftClick();
        setFocusRunning(false);
        setFocusStarted(false);
        setFocusRemainSec(focusTotalSec);
      },
      finishEarly: () => {
        const elapsedMin = Math.floor((focusTotalSec - focusRemainSec) / 60);
        if (elapsedMin >= 5) {
          focusRecordRef.current(elapsedMin, focusSubject);
        }
        setFocusRunning(false);
        setFocusStarted(false);
        setFocusRemainSec(focusTotalSec);
      },
    }),
    [focusRemainSec, focusRunning, focusStarted, focusSubject, focusTotalSec]
  );

  // Pending parent attention badge count
  const parentAttentionCount = useMemo(() => {
    let pendingTasks = 0;
    for (const dayMap of Object.values(state.checkIns)) {
      for (const entry of Object.values(dayMap)) {
        if (entry.status === 'pending') pendingTasks += 1;
      }
    }
    const pendingRedemptions = state.redemptions.filter((r) => r.status === 'pending').length;
    return pendingTasks + pendingRedemptions;
  }, [state.checkIns, state.redemptions]);

  // First-time onboarding
  if (!state.onboarded) {
    return (
      <OnboardingFlow
        initialTheme={state.profile.theme}
        onThemePreview={store.setTheme}
        onComplete={store.completeOnboarding}
      />
    );
  }

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'today', label: '今日书桌', icon: CheckSquare },
    { id: 'rewards', label: '积分愿望', icon: Gift },
    { id: 'companion', label: '我的伙伴', icon: Sparkles },
    { id: 'history', label: '成长记录', icon: BarChart3 },
    { id: 'parent', label: '家长中心', icon: Shield, badge: parentAttentionCount },
  ];

  const handleNavClick = (id: NavTab) => {
    if (activeTab === 'parent' && id !== 'parent') {
      // Auto-lock parent hub when returning to child views
      setParentUnlocked(false);
    }
    setActiveTab(id);
  };

  return (
    <div className="min-h-screen desk-paper-texture flex flex-col md:flex-row">
      {/* Desktop Left Rail */}
      <aside
        className="hidden md:flex md:w-[240px] md:shrink-0 p-4 lg:p-5 flex-col justify-between md:sticky md:top-0 md:h-screen border-r"
        style={{
          borderColor: 'var(--border-subtle)',
          background: 'color-mix(in srgb, var(--bg-canvas) 62%, transparent)',
        }}
      >
        <div className="space-y-6">
          {/* Brand mark */}
          <div className="px-2 pt-1 flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 btn-primary"
              style={{ color: '#FFFFFF' }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-[15px] tracking-tight truncate">{state.profile.deskTitle}</div>
              <div className="text-xs truncate" style={{ color: 'var(--ink-secondary)' }}>
                {state.profile.childName} · {state.profile.grade}
              </div>
            </div>
          </div>

          {/* Nav items */}
          <nav className="space-y-1.5" aria-label="主导航">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <React.Fragment key={item.id}>
                  {idx === 4 && (
                    <div className="my-3.5 border-t" style={{ borderColor: 'var(--border-subtle)' }} />
                  )}
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className="btn-tactile relative w-full px-3.5 py-2.5 rounded-2xl text-sm font-medium flex items-center justify-between cursor-pointer"
                    style={{
                      background: active ? 'var(--bg-surface)' : 'transparent',
                      color: active ? 'var(--accent)' : 'var(--ink-secondary)',
                      boxShadow: active ? 'var(--shadow-card)' : 'none',
                      border: active ? '1px solid var(--border-subtle)' : '1px solid transparent',
                    }}
                  >
                    {active && (
                      <span
                        className="absolute left-1.5 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full"
                        style={{ background: 'var(--accent)' }}
                      />
                    )}
                    <span className="flex items-center gap-2.5 pl-1">
                      <Icon className="w-[18px] h-[18px]" />
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold text-white tabular-nums"
                        style={{ background: 'var(--warm)' }}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* Bottom subtle theme dots & sound toggle */}
        <div
          className="desk-card rounded-2xl p-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-1.5" aria-label="切换书桌配色">
            {THEME_OPTIONS.map((t) => {
              const active = state.profile.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => store.setTheme(t.id)}
                  title={t.name}
                  className="w-5 h-5 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer"
                  style={{
                    background: t.swatch,
                    transform: active ? 'scale(1.16)' : undefined,
                    boxShadow: active ? `0 0 0 2px var(--bg-surface), 0 0 0 3.5px ${t.swatch}` : 'none',
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={store.toggleSound}
            title={state.profile.soundEnabled ? '关闭轻音效' : '开启轻音效'}
            className="btn-tactile p-1.5 rounded-xl cursor-pointer"
            style={{
              background: 'var(--bg-surface-soft)',
              color: state.profile.soundEnabled ? 'var(--accent)' : 'var(--ink-muted)',
            }}
          >
            {state.profile.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile / Portrait-Tablet Top Bar */}
      <div
        className="md:hidden sticky top-0 z-30 px-4 py-3 flex items-center justify-between border-b"
        style={{
          background: 'rgba(247, 245, 238, 0.88)',
          backdropFilter: 'blur(10px)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
            style={{ background: 'var(--accent)' }}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm">{state.profile.deskTitle}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-1">
            {THEME_OPTIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => store.setTheme(t.id)}
                title={t.name}
                className="w-4 h-4 rounded-full cursor-pointer"
                style={{
                  background: t.swatch,
                  outline: state.profile.theme === t.id ? `2px solid ${t.swatch}` : 'none',
                  outlineOffset: '2px',
                }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={store.toggleSound}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ background: 'var(--bg-surface)', color: 'var(--ink-secondary)' }}
            aria-label="切换音效"
          >
            {state.profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-7 pb-24 md:pb-10">
        <div key={activeTab} className="max-w-5xl mx-auto animate-view">
          {activeTab === 'today' && (
            <TodayView
              state={state}
              focusTimer={focusTimer}
              onToggleTask={store.toggleTaskCheckIn}
              onAddHomework={store.addHomework}
              onToggleHomework={store.toggleHomework}
              onDeleteHomework={store.deleteHomework}
              onPetCompanion={store.petCompanion}
              onApplyLeave={(dateKey, reason) => store.applyLeaveCard(dateKey, reason, false)}
              onOpenCompanionTab={() => handleNavClick('companion')}
            />
          )}

          {activeTab === 'rewards' && (
            <RewardsView state={state} onRequestRedemption={store.requestRedemption} />
          )}

          {activeTab === 'companion' && (
            <CompanionView
              state={state}
              isStudying={focusTimer.isRunning}
              onPetCompanion={store.petCompanion}
              onRenameCompanion={store.renameActiveCompanion}
              onGraduateAndAdopt={store.graduateAndAdoptNew}
              onGoToToday={() => handleNavClick('today')}
            />
          )}

          {activeTab === 'history' && <HistoryView state={state} />}

          {activeTab === 'parent' && (
            <ParentHubView
              state={state}
              snapshots={store.snapshots}
              unlocked={parentUnlocked}
              onUnlock={() => setParentUnlocked(true)}
              onLock={() => setParentUnlocked(false)}
              canInstallPwa={Boolean(deferredInstall)}
              onPromptInstallPwa={() => {
                if (deferredInstall) {
                  void deferredInstall.prompt();
                  setDeferredInstall(null);
                }
              }}
              onApproveTask={store.approvePendingTask}
              onRejectTask={store.rejectPendingTask}
              onApproveAllTasks={store.approveAllPendingTasks}
              onResolveRedemption={store.resolveRedemption}
              onManualAdjust={store.manualAdjustPoints}
              onAddPraise={store.addPraiseNote}
              onSaveTask={store.saveTask}
              onDeleteTask={store.deleteTask}
              onSaveReward={store.saveReward}
              onDeleteReward={store.deleteReward}
              onUpdateProfile={store.updateProfile}
              onApplyLeaveByParent={(dateKey, reason) => store.applyLeaveCard(dateKey, reason, true)}
              onAdjustLeaveCards={store.adjustLeaveCards}
              onExportBackup={store.exportBackupJson}
              onImportBackup={store.importBackupJson}
              onRestoreSnapshot={store.restoreSnapshot}
              onResetAll={() => {
                setParentUnlocked(false);
                store.resetAllData();
              }}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Dock */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t px-2 py-1.5 flex items-center justify-around"
        style={{
          background: 'rgba(255, 254, 250, 0.94)',
          backdropFilter: 'blur(12px)',
          borderColor: 'var(--border-subtle)',
          paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom))',
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-medium cursor-pointer"
              style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge ? (
                <span
                  className="absolute top-0.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold text-white flex items-center justify-center tabular-nums"
                  style={{ background: 'var(--warm)' }}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Evolution Ceremony Modal */}
      {store.evolutionQueue.length > 0 && (
        <EvolutionModal event={store.evolutionQueue[0]} onClose={store.dismissEvolution} />
      )}

      {/* Subtle Toast */}
      {store.toast && (
        <div
          key={store.toast}
          className="animate-toast fixed bottom-20 md:bottom-6 left-1/2 z-50 px-4 py-2.5 rounded-2xl text-sm font-medium text-white pointer-events-none"
          style={{
            background: 'color-mix(in srgb, var(--ink-primary) 92%, transparent)',
            backdropFilter: 'blur(12px)',
            boxShadow: 'var(--shadow-float)',
          }}
        >
          {store.toast}
        </div>
      )}
    </div>
  );
}
