import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import { COMPANION_SPECIES, THEME_OPTIONS } from '../data/companions';
import { CompanionSpeciesId, GradeLevel, ThemeId } from '../types';
import { CompanionArtwork } from './CompanionArtwork';

interface OnboardingFlowProps {
  initialTheme: ThemeId;
  onThemePreview: (theme: ThemeId) => void;
  onComplete: (payload: {
    childName: string;
    grade: GradeLevel;
    speciesId: CompanionSpeciesId;
    companionNickname: string;
    parentPin: string;
    theme: ThemeId;
  }) => void;
}

const GRADES: GradeLevel[] = ['三年级', '四年级', '五年级', '六年级'];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialTheme,
  onThemePreview,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [childName, setChildName] = useState('小远');
  const [grade, setGrade] = useState<GradeLevel>('四年级');
  const [theme, setTheme] = useState<ThemeId>(initialTheme);
  const [speciesId, setSpeciesId] = useState<CompanionSpeciesId>('star-owl');
  const [companionNickname, setCompanionNickname] = useState('星羽');
  const [parentPin, setParentPin] = useState('');
  const [pinError, setPinError] = useState('');

  const selectedSpecies = COMPANION_SPECIES.find((s) => s.id === speciesId) || COMPANION_SPECIES[0];

  const handleSelectSpecies = (id: CompanionSpeciesId, defaultName: string) => {
    setSpeciesId(id);
    setCompanionNickname(defaultName);
  };

  const handleThemeChange = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    onThemePreview(nextTheme);
  };

  const handleFinish = () => {
    if (!/^\d{4}$/.test(parentPin)) {
      setPinError('请输入 4 位数字密码（方便家长晚上验收使用）');
      return;
    }
    onComplete({
      childName: childName.trim() || '小远',
      grade,
      speciesId,
      companionNickname: companionNickname.trim() || selectedSpecies.name,
      parentPin,
      theme,
    });
  };

  return (
    <div className="min-h-screen desk-paper-texture flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl desk-card rounded-[28px] p-6 sm:p-10 animate-modal">
        {/* Progress bar */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
                欢迎来到青芽书桌
              </h1>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                30 秒完成布置，马上开启今日学习陪伴
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: step === n ? '28px' : '10px',
                  background: step >= n ? 'var(--accent)' : 'var(--border-subtle)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Child profile & theme */}
        {step === 1 && (
          <div key="onboard-1" className="space-y-6 animate-view">
            <div>
              <h2 className="text-2xl font-semibold mb-1.5">第一步：认识书桌小主人</h2>
              <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                填个昵称和年级，再挑一套眼睛看着最舒服的书桌色调。
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium mb-2">小主人怎么称呼？</label>
                <input
                  type="text"
                  maxLength={12}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="比如：小远 / 乐乐"
                  className="w-full px-4 py-3 rounded-2xl border text-base outline-none transition"
                  style={{
                    background: 'var(--bg-surface-soft)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">目前年级</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {GRADES.map((g) => {
                    const active = grade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGrade(g)}
                        className="py-2.5 px-3 rounded-xl text-sm font-medium border transition cursor-pointer"
                        style={{
                          background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                          borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                          color: active ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                        }}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2.5">挑一套书桌氛围色（随时可换）</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {THEME_OPTIONS.map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleThemeChange(t.id)}
                      className="flex items-center gap-2.5 p-3 rounded-2xl border text-left transition cursor-pointer"
                      style={{
                        background: t.paper,
                        borderColor: active ? t.swatch : 'var(--border-subtle)',
                        boxShadow: active ? `0 0 0 2px ${t.swatch}33` : 'none',
                      }}
                    >
                      <span
                        className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center"
                        style={{ background: t.swatch }}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-white" />}
                      </span>
                      <span className="text-sm font-medium" style={{ color: 'var(--ink-primary)' }}>
                        {t.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-medium text-sm transition cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                下一步：领养学习伙伴
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Adopt initial companion */}
        {step === 2 && (
          <div key="onboard-2" className="space-y-6 animate-view">
            <div>
              <h2 className="text-2xl font-semibold mb-1.5">第二步：领养第一位学习伙伴</h2>
              <p className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                每次打卡和专注学习都会帮它攒经验进化，共有 4 阶形态；满级入住小屋后还能继续收集其他伙伴。
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {COMPANION_SPECIES.map((sp) => {
                const active = speciesId === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => handleSelectSpecies(sp.id, sp.name)}
                    className="btn-tactile desk-card-interactive rounded-2xl p-3.5 border text-left flex flex-col items-center cursor-pointer"
                    style={{
                      background: active ? sp.softBg : 'var(--bg-surface)',
                      borderColor: active ? sp.accentColor : 'var(--border-subtle)',
                      boxShadow: active ? `0 0 0 2px ${sp.accentColor}26` : 'none',
                    }}
                  >
                    <CompanionArtwork speciesId={sp.id} stage={0} mood={active ? 'happy' : 'idle'} size={104} />
                    <div className="mt-1 text-center">
                      <div className="font-semibold text-sm">{sp.name}</div>
                      <div className="text-xs mt-0.5" style={{ color: sp.accentColor }}>
                        {sp.element}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 border"
              style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex-1">
                <div className="text-sm font-medium">{selectedSpecies.name} · {selectedSpecies.stages[0].title}</div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {selectedSpecies.tagline}
                </p>
              </div>
              <div className="sm:w-56">
                <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
                  给它起个名字
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={companionNickname}
                  onChange={(e) => setCompanionNickname(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border text-sm outline-none"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <ArrowLeft className="w-4 h-4" />
                返回上一步
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-medium text-sm transition cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                下一步：设置家长密码
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Parent PIN */}
        {step === 3 && (
          <div key="onboard-3" className="space-y-6 animate-view">
            <div>
              <h2 className="text-2xl font-semibold mb-1.5">第三步：请爸爸妈妈设一个 4 位密码</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                平时弟弟自由打卡和专注计时不需要密码；晚上爸妈进「家长中心」一键验收作业、审批兑换、手动奖励考分或改规则时，用这 4 位数字进入。
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5 items-center">
              <div
                className="rounded-2xl p-5 border space-y-3"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  家长 4 位数字密码
                </div>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={parentPin}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setParentPin(digits);
                    setPinError('');
                  }}
                  placeholder="例如：8820"
                  className="w-full px-4 py-3.5 rounded-xl border text-center text-2xl tracking-[0.6em] tabular-nums outline-none"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: pinError ? 'var(--danger)' : 'var(--border-subtle)',
                  }}
                />
                {pinError && (
                  <p className="text-xs" style={{ color: 'var(--danger)' }}>
                    {pinError}
                  </p>
                )}
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  已经为 {grade} 预先配好了一套科学均衡的上学日 / 周末任务与小奖大愿清单，进入后就能直接开始，随时可微调。
                </p>
              </div>

              <div className="flex flex-col items-center text-center p-4">
                <CompanionArtwork speciesId={speciesId} stage={0} mood="happy" size={146} />
                <div className="mt-2 font-semibold text-base">
                  {companionNickname.trim() || selectedSpecies.name} 已准备好陪伴 {childName.trim() || '小远'}
                </div>
                <div className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                  {grade} · 初始赠送 2 张请假免签保护卡
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <ArrowLeft className="w-4 h-4" />
                重选伙伴
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-medium text-sm transition cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                <Sparkles className="w-4 h-4" />
                完成布置，打开书桌
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
