import React, { useState } from 'react';
import { Award, Check, Edit3, Home, Lock, Sparkles } from 'lucide-react';
import { COMPANION_SPECIES, getSpeciesById, getStageProgress } from '../data/companions';
import { CompanionSpeciesId, DeskState } from '../types';
import { formatDateKey } from '../utils/dates';
import { CompanionArtwork } from './CompanionArtwork';

interface CompanionViewProps {
  state: DeskState;
  isStudying: boolean;
  onPetCompanion: () => boolean;
  onRenameCompanion: (name: string) => void;
  onGraduateAndAdopt: (speciesId: CompanionSpeciesId, nickname: string) => void;
  onGoToToday: () => void;
}

export const CompanionView: React.FC<CompanionViewProps> = ({
  state,
  isStudying,
  onPetCompanion,
  onRenameCompanion,
  onGraduateAndAdopt,
  onGoToToday,
}) => {
  const { activeCompanion, sanctuary } = state;
  const species = getSpeciesById(activeCompanion.speciesId);
  const progress = getStageProgress(activeCompanion.exp);
  const todayKey = formatDateKey();

  const [mood, setMood] = useState<'idle' | 'happy'>('idle');
  const [quote, setQuote] = useState(species.quotes.idle[0]);
  const [quoteKey, setQuoteKey] = useState(0);
  const [petPuff, setPetPuff] = useState<{ id: number; text: string } | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(activeCompanion.nickname);

  const [adoptOpen, setAdoptOpen] = useState(false);
  const [nextSpecies, setNextSpecies] = useState<CompanionSpeciesId>(() => {
    const owned = new Set([activeCompanion.speciesId, ...sanctuary.map((s) => s.speciesId)]);
    const unowned = COMPANION_SPECIES.find((s) => !owned.has(s.id));
    return unowned ? unowned.id : COMPANION_SPECIES[0].id;
  });
  const [nextNick, setNextNick] = useState(() => getSpeciesById(nextSpecies).name);

  const collectedIds = new Set([
    ...sanctuary.map((s) => s.speciesId),
    ...(progress.isMax ? [activeCompanion.speciesId] : []),
  ]);

  const handlePet = () => {
    const bonus = onPetCompanion();
    setMood('happy');
    const pool = species.quotes.pet;
    const line = pool[Math.floor(Math.random() * pool.length)];
    setQuote(bonus ? `${line}（今日首次互动 +5 经验）` : line);
    setQuoteKey((k) => k + 1);
    setPetPuff({ id: Date.now(), text: bonus ? '+5 经验 ✦' : '好开心 ✦' });
    window.setTimeout(() => setMood('idle'), 900);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftName.trim()) {
      onRenameCompanion(draftName.trim());
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-6">
      {/* Main Interactive Hero */}
      <section className="desk-card rounded-[28px] p-5 sm:p-7 grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <div
            className="w-full rounded-[24px] p-5 flex flex-col items-center relative border"
            style={{
              background: `radial-gradient(circle at 50% 42%, ${species.softBg}, rgba(255,254,250,0.55) 78%)`,
              borderColor: 'var(--border-subtle)',
            }}
          >
            {petPuff && (
              <span
                key={petPuff.id}
                className="animate-float-reward pointer-events-none absolute left-1/2 top-6 z-10 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white whitespace-nowrap shadow-sm"
                style={{ background: species.accentColor }}
              >
                {petPuff.text}
              </span>
            )}
            <button
              type="button"
              onClick={handlePet}
              className="transition-transform duration-200 hover:scale-[1.02] active:scale-[0.95] cursor-pointer"
              title="点一点抚摸伙伴"
            >
              <CompanionArtwork
                speciesId={activeCompanion.speciesId}
                stage={progress.stageIndex}
                mood={isStudying ? 'studying' : mood}
                size={220}
              />
            </button>
            <div
              key={quoteKey}
              className="animate-speech mt-2 px-3.5 py-2 rounded-2xl text-xs leading-relaxed max-w-xs border"
              style={{
                background: 'rgba(255,254,250,0.9)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              “{quote}”
            </div>
            <div className="text-[11px] mt-2.5" style={{ color: species.accentColor }}>
              {activeCompanion.lastPetBonusDate === todayKey
                ? `已累计互动 ${activeCompanion.totalPets} 次`
                : '点一点伙伴领取今日 +5 陪伴经验'}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: species.softBg, color: species.accentColor }}
              >
                {species.name} · {species.element}
              </span>
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: 'var(--bg-surface-soft)', color: 'var(--ink-secondary)' }}
              >
                第 {progress.stageNumber} / 4 阶
              </span>
            </div>

            {editingName ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2 max-w-xs">
                <input
                  type="text"
                  maxLength={10}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  autoFocus
                  className="flex-1 px-3 py-1.5 rounded-xl border text-lg font-semibold outline-none"
                  style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--accent)' }}
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl text-white cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  <Check className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-semibold">{activeCompanion.nickname}</h1>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(activeCompanion.nickname);
                    setEditingName(true);
                  }}
                  className="p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
                  title="修改伙伴昵称"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            )}

            <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              <strong>{species.stages[progress.stageIndex].title}：</strong>
              {species.stages[progress.stageIndex].summary}
            </p>
          </div>

          {/* EXP Bar */}
          <div
            className="rounded-2xl p-4 border space-y-2.5"
            style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">当前成长经验</span>
              <span className="font-semibold tabular-nums" style={{ color: species.accentColor }}>
                {activeCompanion.exp} EXP
              </span>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: 'var(--border-subtle)' }}>
              <div
                className="progress-fill h-full rounded-full"
                style={{ width: `${progress.percent}%`, background: species.accentColor }}
              />
            </div>
            <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {progress.isMax
                ? '已进化至终极完全体！你可以继续让它陪你学习，或安排它入住伙伴小屋并领养下一位新伙伴。'
                : `距离进化为「${species.stages[progress.stageIndex + 1].title}」还差 ${progress.remainingExp} 点经验`}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGoToToday}
              className="btn-tactile btn-primary px-5 py-2.5 rounded-xl text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              去打卡与专注赚经验
            </button>

            {progress.isMax && (
              <button
                type="button"
                onClick={() => setAdoptOpen(true)}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                style={{ background: 'var(--warm)' }}
              >
                <Home className="w-4 h-4" />
                入住小屋并领养新伙伴
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4-Stage Evolution Roadmap */}
      <section className="desk-card rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">{species.name} · 4 阶进化路线</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              每一次打卡验收与陪读专注，都在悄悄点亮它的下一重形态
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {species.stages.map((st, idx) => {
            const unlocked = progress.stageIndex >= idx;
            const isCurrent = progress.stageIndex === idx;
            return (
              <div
                key={st.stage}
                className="desk-card-interactive rounded-2xl p-4 border flex flex-col items-center text-center transition"
                style={{
                  background: isCurrent ? species.softBg : 'var(--bg-surface-soft)',
                  borderColor: isCurrent ? species.accentColor : 'var(--border-subtle)',
                }}
              >
                <div className="w-full flex items-center justify-between text-[11px] mb-1">
                  <span className="font-medium" style={{ color: unlocked ? species.accentColor : 'var(--ink-muted)' }}>
                    第 {st.stage} 阶
                  </span>
                  <span className="tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                    {st.minExp} EXP
                  </span>
                </div>

                <div className="relative my-1">
                  <CompanionArtwork
                    speciesId={activeCompanion.speciesId}
                    stage={idx}
                    mood={isCurrent ? 'idle' : 'idle'}
                    size={128}
                    locked={!unlocked}
                  />
                  {!unlocked && (
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1"
                        style={{ background: 'rgba(255,254,250,0.9)', color: 'var(--ink-secondary)' }}
                      >
                        <Lock className="w-3 h-3" />
                        待点亮
                      </span>
                    </div>
                  )}
                </div>

                <div className="font-semibold text-sm mt-1">{st.title}</div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {unlocked ? st.summary : `累计 ${st.minExp} 点经验后解锁此形态`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Companion Sanctuary (Collected Hall) */}
      <section className="desk-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5" style={{ color: 'var(--warm)' }} />
            <div>
              <h2 className="text-lg font-semibold">伙伴小屋与全图鉴</h2>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                进化至完全体的伙伴会永远住在这里，见证你走过的每段学习旅程
              </p>
            </div>
          </div>
          <span
            className="text-xs font-medium px-3 py-1 rounded-full tabular-nums"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
          >
            已满级收集 {collectedIds.size} / {COMPANION_SPECIES.length} 体系
          </span>
        </div>

        {sanctuary.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {sanctuary.map((grad) => {
              const sp = getSpeciesById(grad.speciesId);
              return (
                <div
                  key={grad.id}
                  className="rounded-2xl p-4 border flex items-center gap-3.5"
                  style={{ background: sp.softBg, borderColor: 'var(--border-subtle)' }}
                >
                  <CompanionArtwork speciesId={grad.speciesId} stage={3} size={86} />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{grad.nickname}</div>
                    <div className="text-xs mt-0.5" style={{ color: sp.accentColor }}>
                      {sp.stages[3].title}
                    </div>
                    <div className="text-[11px] mt-1 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                      满级毕业 · {grad.graduatedAt.slice(0, 10)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* All 6 species overview */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {COMPANION_SPECIES.map((sp) => {
            const isCurrent = sp.id === activeCompanion.speciesId;
            const isCollected = sanctuary.some((g) => g.speciesId === sp.id);
            const known = isCurrent || isCollected;
            return (
              <div
                key={sp.id}
                className="rounded-2xl p-3 border text-center flex flex-col items-center"
                style={{
                  background: known ? sp.softBg : 'var(--bg-surface-soft)',
                  borderColor: isCurrent ? sp.accentColor : 'var(--border-subtle)',
                }}
              >
                <CompanionArtwork
                  speciesId={sp.id}
                  stage={isCollected ? 3 : isCurrent ? progress.stageIndex : 0}
                  size={74}
                  locked={!known}
                />
                <div className="text-xs font-semibold mt-1">{sp.name}</div>
                <div className="text-[10px] mt-0.5" style={{ color: known ? sp.accentColor : 'var(--ink-muted)' }}>
                  {isCollected ? '已入住小屋' : isCurrent ? '陪伴中' : '待领养'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Graduate & Adopt Modal */}
      {adoptOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          style={{ background: 'rgba(28, 36, 32, 0.4)', backdropFilter: 'blur(4px)' }}
        >
          <div className="desk-card rounded-[28px] max-w-2xl w-full p-6 animate-modal space-y-5 my-auto">
            <div>
              <h3 className="text-xl font-semibold">安排「{activeCompanion.nickname}」入住小屋，领养新伙伴</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                {activeCompanion.nickname} 会以完全体姿态永远留在伙伴小屋里；选一位新伙伴开启下一轮进化之旅吧！
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {COMPANION_SPECIES.map((sp) => {
                const selected = nextSpecies === sp.id;
                const doneBefore = sanctuary.some((g) => g.speciesId === sp.id) || sp.id === activeCompanion.speciesId;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setNextSpecies(sp.id);
                      setNextNick(sp.name);
                    }}
                    className="rounded-2xl p-3 border flex flex-col items-center transition cursor-pointer"
                    style={{
                      background: selected ? sp.softBg : 'var(--bg-surface)',
                      borderColor: selected ? sp.accentColor : 'var(--border-subtle)',
                    }}
                  >
                    <CompanionArtwork speciesId={sp.id} stage={0} size={88} />
                    <div className="text-sm font-semibold mt-1">{sp.name}</div>
                    <div className="text-[11px]" style={{ color: doneBefore ? 'var(--ink-muted)' : sp.accentColor }}>
                      {doneBefore ? '已养成过' : sp.element}
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                给新伙伴起个名字
              </label>
              <input
                type="text"
                maxLength={10}
                value={nextNick}
                onChange={(e) => setNextNick(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                style={{ background: 'var(--bg-surface-soft)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setAdoptOpen(false)}
                className="px-4 py-2 rounded-xl text-sm cursor-pointer"
                style={{ color: 'var(--ink-secondary)' }}
              >
                先再陪它一阵子
              </button>
              <button
                type="button"
                onClick={() => {
                  onGraduateAndAdopt(nextSpecies, nextNick);
                  setAdoptOpen(false);
                }}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                确认入住并领养
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
