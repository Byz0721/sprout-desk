import React from 'react';
import { ArtProps } from './speciesArtA';

/** 4. 森灵狐 · Forest Spirit Fox */
export const ForestFoxArt: React.FC<ArtProps> = ({ stage, mood, uid }) => {
  const happy = mood === 'happy';
  const studying = mood === 'studying';

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-fox-fur`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E49E66" />
          <stop offset="100%" stopColor="#C97842" />
        </linearGradient>
        <linearGradient id={`${uid}-fox-jade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7AD1A8" />
          <stop offset="100%" stopColor="#358264" />
        </linearGradient>
      </defs>

      {/* Stage 3: Jade forest spirit aura */}
      {stage >= 3 && (
        <g className="animate-soft-pulse">
          <circle cx="120" cy="112" r="70" fill="none" stroke={`url(#${uid}-fox-jade)`} strokeWidth="2.4" strokeDasharray="8 6" opacity="0.65" />
          <circle cx="56" cy="78" r="4" fill="#7AD1A8" />
          <circle cx="186" cy="74" r="3.5" fill="#F2C879" />
        </g>
      )}

      {/* Tails (1 -> 1 lush -> 2 twin -> 3 radiant spirit tails) */}
      <g>
        <path
          d="M144 156 C188 164 208 124 186 98 C168 110 162 134 140 142 Z"
          fill={`url(#${uid}-fox-fur)`}
        />
        <path d="M186 98 C196 106 196 122 184 128 C176 118 178 106 186 98 Z" fill="#FAF5EA" />

        {stage >= 2 && (
          <>
            <path
              d="M94 156 C50 162 32 122 54 96 C72 108 78 134 100 142 Z"
              fill={`url(#${uid}-fox-fur)`}
            />
            <path d="M54 96 C44 106 44 122 56 128 C64 118 62 106 54 96 Z" fill="#8CE0B8" />
          </>
        )}

        {stage >= 3 && (
          <path
            d="M120 134 C146 92 178 66 194 78 C184 106 164 128 134 144 Z"
            fill={`url(#${uid}-fox-jade)`}
            opacity="0.82"
          />
        )}
      </g>

      {/* Body */}
      <ellipse cx="120" cy="148" rx="34" ry="32" fill={`url(#${uid}-fox-fur)`} />
      <ellipse cx="120" cy="152" rx="22" ry="24" fill="#FAF4E8" />

      {/* Stage 1+ leaf scarf */}
      {stage >= 1 && (
        <g>
          <path d="M90 130 Q120 144 150 130 Q144 144 120 148 Q96 144 90 130 Z" fill={`url(#${uid}-fox-jade)`} />
          <path d="M132 142 C142 152 146 162 136 166 C128 160 128 150 132 142 Z" fill="#469978" />
        </g>
      )}

      {/* Paws */}
      <ellipse cx="102" cy="176" rx="10" ry="7" fill="#FFF8EC" />
      <ellipse cx="138" cy="176" rx="10" ry="7" fill="#FFF8EC" />

      {/* Big expressive fox ears */}
      <path d="M88 94 L74 52 L110 78 Z" fill={`url(#${uid}-fox-fur)`} />
      <path d="M88 86 L80 62 L102 78 Z" fill="#F8E7D2" />
      <path d="M152 94 L166 52 L130 78 Z" fill={`url(#${uid}-fox-fur)`} />
      <path d="M152 86 L160 62 L138 78 Z" fill="#F8E7D2" />
      {stage >= 1 && (
        <>
          <path d="M74 52 L84 62 L78 66 Z" fill="#479C7A" />
          <path d="M166 52 L156 62 L162 66 Z" fill="#479C7A" />
        </>
      )}

      {/* Head */}
      <ellipse cx="120" cy="100" rx="38" ry="31" fill={`url(#${uid}-fox-fur)`} />
      {/* Cream cheeks */}
      <path d="M84 106 C92 126 112 132 120 132 C128 132 148 126 156 106 C142 114 132 110 120 118 C108 110 98 114 84 106 Z" fill="#FAF4E8" />

      {/* Sprout / Jade crown on forehead */}
      {stage === 0 ? (
        <g>
          <path d="M120 72 L120 60" stroke="#3D8A6D" strokeWidth="3" strokeLinecap="round" />
          <path d="M120 64 C110 56 110 48 120 52 C130 48 130 56 120 64 Z" fill="#5CB58F" />
        </g>
      ) : (
        <path
          d={stage >= 3 ? 'M120 64 L128 77 L120 84 L112 77 Z' : 'M120 70 L125 79 L120 84 L115 79 Z'}
          fill={`url(#${uid}-fox-jade)`}
        />
      )}

      {/* Eyes */}
      {happy ? (
        <g stroke="#3B2B23" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M96 102 Q103 94 110 102" />
          <path d="M130 102 Q137 94 144 102" />
        </g>
      ) : (
        <g>
          <circle cx="103" cy="102" r="6.8" fill="#2E2520" />
          <circle cx="137" cy="102" r="6.8" fill="#2E2520" />
          <circle cx="105.5" cy="99.5" r="2.3" fill="#FFFFFF" />
          <circle cx="139.5" cy="99.5" r="2.3" fill="#FFFFFF" />
        </g>
      )}
      {studying && (
        <g stroke="#458F71" strokeWidth="2.1" fill="rgba(255,255,255,0.2)">
          <circle cx="103" cy="102" r="11.5" />
          <circle cx="137" cy="102" r="11.5" />
          <line x1="114.5" y1="102" x2="125.5" y2="102" />
        </g>
      )}

      {/* Nose & smile */}
      <ellipse cx="120" cy="111" rx="4" ry="2.8" fill="#3B2B23" />
      <path d="M114 116 Q120 121 126 116" stroke="#5A4235" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  );
};

/** 5. 青苔龟 · Mossback Tortoise */
export const MossTurtleArt: React.FC<ArtProps> = ({ stage, mood, uid }) => {
  const happy = mood === 'happy';
  const studying = mood === 'studying';

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-trt-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6EA36E" />
          <stop offset="100%" stopColor="#3F6E48" />
        </linearGradient>
        <linearGradient id={`${uid}-trt-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE6C8" />
          <stop offset="100%" stopColor="#B8CA9E" />
        </linearGradient>
      </defs>

      {/* Stage 3: Floating mini cloud around mountain shell */}
      {stage >= 3 && (
        <g fill="#FFFFFF" opacity="0.88" className="animate-float">
          <ellipse cx="70" cy="70" rx="18" ry="8" />
          <ellipse cx="176" cy="76" rx="16" ry="7" />
        </g>
      )}

      {/* Legs */}
      <rect x="74" y="156" width="22" height="22" rx="10" fill={`url(#${uid}-trt-skin)`} />
      <rect x="140" y="156" width="22" height="22" rx="10" fill={`url(#${uid}-trt-skin)`} />

      {/* Shell dome */}
      <path
        d="M58 152 C58 100 90 82 126 82 C162 82 190 106 190 152 Z"
        fill={`url(#${uid}-trt-shell)`}
      />
      {/* Rim under shell */}
      <rect x="54" y="148" width="140" height="14" rx="7" fill="#D4C29C" />

      {/* Shell geometric moss facets */}
      <path d="M90 148 L104 114 L144 114 L158 148" stroke="#8DC289" strokeWidth="2.2" fill="none" opacity="0.55" />

      {/* Botanical ecosystem growing on shell across 4 stages! */}
      {stage === 0 && (
        <g>
          <path d="M126 84 L126 70" stroke="#478052" strokeWidth="3" strokeLinecap="round" />
          <circle cx="120" cy="68" r="6" fill="#77B973" />
          <circle cx="132" cy="68" r="6" fill="#77B973" />
        </g>
      )}

      {stage >= 1 && (
        <g>
          {/* Miniature pine tree */}
          <rect x="122" y="64" width="7" height="22" rx="3" fill="#7D5D42" />
          <path d="M125.5 34 L104 66 L147 66 Z" fill="#4E8E5B" />
          <path d="M125.5 46 L108 72 L143 72 Z" fill="#63A86E" />
          {/* Tiny blossoms */}
          <circle cx="96" cy="96" r="4.5" fill="#F8E2A0" />
          <circle cx="154" cy="98" r="4" fill="#F7C7C0" />
        </g>
      )}

      {stage >= 2 && (
        <g>
          {/* Jade rock & tiny waterfall stream */}
          <path d="M144 88 L158 66 L172 88 Z" fill="#6E8E7D" />
          <path d="M150 96 C152 118 146 132 148 148" stroke="#90D2E8" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
        </g>
      )}

      {stage >= 3 && (
        <g>
          {/* Stone lantern & sunlit halo on shell garden */}
          <rect x="92" y="68" width="10" height="16" rx="2" fill="#CFC8B8" />
          <path d="M87 70 L97 61 L107 70 Z" fill="#A69F8E" />
          <circle cx="97" cy="75" r="2.8" fill="#F8C864" />
        </g>
      )}

      {/* Tortoise head */}
      <g>
        <path d="M68 144 C52 140 44 128 48 112 C52 98 68 96 78 104 C88 112 86 132 76 144 Z" fill={`url(#${uid}-trt-skin)`} />
        {happy ? (
          <path d="M55 116 Q61 110 67 116" stroke="#364A37" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        ) : (
          <g>
            <circle cx="61" cy="115" r="5.5" fill="#2F4231" />
            <circle cx="63" cy="113" r="1.9" fill="#FFFFFF" />
          </g>
        )}
        {studying && (
          <circle cx="61" cy="115" r="9.5" fill="rgba(255,255,255,0.22)" stroke="#B8823B" strokeWidth="2" />
        )}
        <ellipse cx="70" cy="123" rx="4.5" ry="2.5" fill="#E4A298" opacity="0.55" />
        <path d="M50 124 Q56 129 63 125" stroke="#4D664E" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
};

/** 6. 风铃狮 · Windchime Lion */
export const WindLionArt: React.FC<ArtProps> = ({ stage, mood, uid }) => {
  const happy = mood === 'happy';
  const studying = mood === 'studying';

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-lio-mane`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2BA5A" />
          <stop offset="100%" stopColor="#CF7E2C" />
        </linearGradient>
        <linearGradient id={`${uid}-lio-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FAE1B1" />
          <stop offset="100%" stopColor="#E6B973" />
        </linearGradient>
        <linearGradient id={`${uid}-lio-wind`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8FDCC4" />
          <stop offset="100%" stopColor="#469F86" />
        </linearGradient>
      </defs>

      {/* Stage 3: Translucent wind wings */}
      {stage >= 3 && (
        <g opacity="0.88" className="animate-soft-pulse">
          <path d="M84 126 C38 88 22 114 38 144 C52 158 72 154 86 144 Z" fill={`url(#${uid}-lio-wind)`} />
          <path d="M156 126 C202 88 218 114 202 144 C188 158 168 154 154 144 Z" fill={`url(#${uid}-lio-wind)`} />
        </g>
      )}

      {/* Stage 1+ swirling breeze ribbons */}
      {stage >= 1 && (
        <path
          d="M42 154 C62 174 178 176 198 146"
          stroke={`url(#${uid}-lio-wind)`}
          strokeWidth={stage >= 2 ? '4' : '2.6'}
          strokeLinecap="round"
          fill="none"
          opacity="0.72"
        />
      )}

      {/* Tail */}
      <path d="M152 156 C178 154 188 134 180 116" stroke="#DDA95E" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="180" cy="112" r="8" fill={`url(#${uid}-lio-mane)`} />

      {/* Body */}
      <ellipse cx="120" cy="148" rx="35" ry="31" fill={`url(#${uid}-lio-body)`} />
      <ellipse cx="101" cy="175" rx="11" ry="7.5" fill="#F3D197" />
      <ellipse cx="139" cy="175" rx="11" ry="7.5" fill="#F3D197" />

      {/* Mane (grows fuller & more dynamic with stage) */}
      <g fill={`url(#${uid}-lio-mane)`}>
        <circle cx="120" cy="98" r={stage >= 2 ? 48 : 42} />
        {stage >= 1 && (
          <>
            <circle cx="80" cy="84" r="14" />
            <circle cx="160" cy="84" r="14" />
            <circle cx="76" cy="112" r="14" />
            <circle cx="164" cy="112" r="14" />
            <circle cx="120" cy="54" r="14" />
          </>
        )}
      </g>

      {/* Ears */}
      <circle cx="92" cy="70" r="11" fill="#E8BA71" />
      <circle cx="148" cy="70" r="11" fill="#E8BA71" />
      <circle cx="92" cy="70" r="5.5" fill="#F9E5BE" />
      <circle cx="148" cy="70" r="5.5" fill="#F9E5BE" />

      {/* Face */}
      <circle cx="120" cy="99" r="32" fill={`url(#${uid}-lio-body)`} />

      {/* Stage 2+ golden windchime forehead feather */}
      {stage >= 2 && (
        <path d="M120 58 L127 72 L120 79 L113 72 Z" fill={`url(#${uid}-lio-wind)`} />
      )}

      {/* Eyes */}
      {happy ? (
        <g stroke="#3F2D1C" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M99 98 Q106 90 113 98" />
          <path d="M127 98 Q134 90 141 98" />
        </g>
      ) : (
        <g>
          <circle cx="106" cy="98" r="6.6" fill="#352518" />
          <circle cx="134" cy="98" r="6.6" fill="#352518" />
          <circle cx="108.3" cy="95.7" r="2.2" fill="#FFFFFF" />
          <circle cx="136.3" cy="95.7" r="2.2" fill="#FFFFFF" />
        </g>
      )}
      {studying && (
        <g stroke="#3E8A6E" strokeWidth="2.1" fill="rgba(255,255,255,0.2)">
          <circle cx="106" cy="98" r="11" />
          <circle cx="134" cy="98" r="11" />
          <line x1="117" y1="98" x2="123" y2="98" />
        </g>
      )}

      {/* Snout & nose */}
      <ellipse cx="120" cy="111" rx="13" ry="9" fill="#FFF7E6" />
      <path d="M115 106 L125 106 L120 112 Z" fill="#9E5B2D" />
      <path d="M114 115 Q120 120 126 115" stroke="#854D26" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Windchime bell collar */}
      <path d="M98 132 Q120 142 142 132" stroke="#459B82" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="120" cy="141" r="7.5" fill="#F2C363" stroke="#C5822D" strokeWidth="1.8" />
      <circle cx="120" cy="142.5" r="2" fill="#8C5318" />
    </g>
  );
};
