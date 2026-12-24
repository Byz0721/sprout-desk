import React from 'react';
import { Sparkles } from 'lucide-react';
import { getSpeciesById } from '../data/companions';
import { EvolutionEvent } from '../types';
import { CompanionArtwork } from './CompanionArtwork';

interface EvolutionModalProps {
  event: EvolutionEvent;
  onClose: () => void;
}

export const EvolutionModal: React.FC<EvolutionModalProps> = ({ event, onClose }) => {
  const species = getSpeciesById(event.speciesId);
  const fromMeta = species.stages[event.fromStage];
  const toMeta = species.stages[event.toStage];

  return (
    <div
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(26, 35, 30, 0.44)', backdropFilter: 'blur(8px)' }}
    >
      <div
        className="desk-card rounded-[30px] max-w-md w-full p-7 text-center animate-modal space-y-5"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        <div
          className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold"
          style={{ background: 'var(--warm-soft)', color: 'var(--warm-ink)' }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          伙伴形态进化啦！
        </div>

        <div
          className="rounded-[24px] py-4 flex justify-center"
          style={{ background: species.softBg }}
        >
          <CompanionArtwork speciesId={event.speciesId} stage={event.toStage} mood="happy" size={210} />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold">
            {event.nickname} 进化成了「{toMeta.title}」
          </h2>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {fromMeta.title} → {toMeta.title}（第 {toMeta.stage} 阶）
          </p>
          <p className="text-sm leading-relaxed pt-1" style={{ color: 'var(--ink-secondary)' }}>
            {toMeta.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-2xl text-white font-medium text-sm cursor-pointer"
          style={{ background: 'var(--accent)' }}
        >
          太棒了，继续一起加油！
        </button>
      </div>
    </div>
  );
};
