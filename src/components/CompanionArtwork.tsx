import React, { useId } from 'react';
import { getSpeciesById } from '../data/companions';
import { CompanionSpeciesId } from '../types';
import { CloudWhaleArt, ObsidianDragonArt, StarOwlArt } from './companions/speciesArtA';
import { ForestFoxArt, MossTurtleArt, WindLionArt } from './companions/speciesArtB';

interface CompanionArtworkProps {
  speciesId: CompanionSpeciesId;
  stage: number; // 0..3
  mood?: 'idle' | 'happy' | 'studying';
  size?: number;
  locked?: boolean;
  className?: string;
}

export const CompanionArtwork: React.FC<CompanionArtworkProps> = ({
  speciesId,
  stage,
  mood = 'idle',
  size = 200,
  locked = false,
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const species = getSpeciesById(speciesId);
  const clampedStage = Math.max(0, Math.min(3, stage));

  const renderSpecies = () => {
    switch (speciesId) {
      case 'star-owl':
        return <StarOwlArt stage={clampedStage} mood={mood} uid={uid} />;
      case 'obsidian-dragon':
        return <ObsidianDragonArt stage={clampedStage} mood={mood} uid={uid} />;
      case 'cloud-whale':
        return <CloudWhaleArt stage={clampedStage} mood={mood} uid={uid} />;
      case 'forest-fox':
        return <ForestFoxArt stage={clampedStage} mood={mood} uid={uid} />;
      case 'moss-turtle':
        return <MossTurtleArt stage={clampedStage} mood={mood} uid={uid} />;
      case 'wind-lion':
        return <WindLionArt stage={clampedStage} mood={mood} uid={uid} />;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      className={className}
      role="img"
      aria-label={`${species.name} 第${clampedStage + 1}形态`}
      style={locked ? { filter: 'grayscale(0.95) opacity(0.32)' } : undefined}
    >
      <defs>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={species.accentColor} stopOpacity={clampedStage >= 2 ? '0.20' : '0.12'} />
          <stop offset="100%" stopColor={species.accentColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient sunlit halo */}
      <circle cx="120" cy="118" r="96" fill={`url(#${uid}-aura)`} />

      {/* Ground shadow */}
      <ellipse cx="120" cy="188" rx={speciesId === 'cloud-whale' ? 56 : 48} ry="10" fill="#233029" opacity="0.09" />

      {/* Companion body with gentle motion */}
      <g className={mood === 'happy' ? 'animate-hop' : speciesId === 'cloud-whale' ? 'animate-float' : 'animate-breathe'}>
        {renderSpecies()}
      </g>

      {/* Happy sparkles */}
      {mood === 'happy' && !locked && (
        <g className="animate-sparkle">
          <path d="M54 68 L58 76 L66 80 L58 84 L54 92 L50 84 L42 80 L50 76 Z" fill="#E8A243" />
          <path d="M186 58 L189 65 L196 68 L189 71 L186 78 L183 71 L176 68 L183 65 Z" fill="#5CB58F" />
          <circle cx="174" cy="100" r="3.5" fill="#F2B863" />
        </g>
      )}

      {/* Studying desk book overlay */}
      {mood === 'studying' && !locked && (
        <g>
          {/* Open book on desk */}
          <path
            d="M72 198 C92 190 108 192 120 200 C132 192 148 190 168 198 L164 216 C146 210 132 211 120 218 C108 211 94 210 76 216 Z"
            fill="#FFFDF7"
            stroke="#C9BEA8"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="120" y1="200" x2="120" y2="218" stroke="#C9BEA8" strokeWidth="2" />
          <line x1="84" y1="203" x2="108" y2="205" stroke="#D5CCB9" strokeWidth="2" strokeLinecap="round" />
          <line x1="132" y1="205" x2="156" y2="203" stroke="#D5CCB9" strokeWidth="2" strokeLinecap="round" />
          {/* Gentle focus star */}
          <path
            className="animate-sparkle"
            d="M178 166 L181 173 L188 176 L181 179 L178 186 L175 179 L168 176 L175 173 Z"
            fill="#E39A42"
          />
        </g>
      )}
    </svg>
  );
};
