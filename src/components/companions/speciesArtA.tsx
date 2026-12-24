import React from 'react';

export interface ArtProps {
  stage: number; // 0..3
  mood: 'idle' | 'happy' | 'studying';
  uid: string;
}

/** 1. 星羽枭 · Starfeather Owl */
export const StarOwlArt: React.FC<ArtProps> = ({ stage, mood, uid }) => {
  const happy = mood === 'happy';
  const studying = mood === 'studying';

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-owl-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stage >= 2 ? '#4D6B99' : '#6580A8'} />
          <stop offset="100%" stopColor={stage >= 3 ? '#2B4166' : '#3C547A'} />
        </linearGradient>
        <linearGradient id={`${uid}-owl-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FAF5E8" />
          <stop offset="100%" stopColor="#E9DEC8" />
        </linearGradient>
        <linearGradient id={`${uid}-owl-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4C97A" />
          <stop offset="100%" stopColor="#D18A38" />
        </linearGradient>
      </defs>

      {/* Stage 3: Celestial astrolabe halo */}
      {stage >= 3 && (
        <g className="animate-soft-pulse">
          <circle cx="120" cy="96" r="68" fill="none" stroke={`url(#${uid}-owl-gold)`} strokeWidth="2.5" strokeDasharray="6 5" opacity="0.75" />
          <circle cx="120" cy="96" r="56" fill="none" stroke="#EBC47A" strokeWidth="1.2" opacity="0.55" />
          <circle cx="120" cy="28" r="4.5" fill="#F2C063" />
          <circle cx="182" cy="70" r="3" fill="#9EC3EC" />
          <circle cx="58" cy="70" r="3" fill="#9EC3EC" />
        </g>
      )}

      {/* Stage 2+: Starry grand wings */}
      {stage >= 2 && (
        <g>
          <path
            d={stage >= 3
              ? 'M72 118 C34 102 20 132 34 166 C48 182 68 178 82 162 Z'
              : 'M76 122 C44 114 34 142 48 168 C60 178 74 174 84 162 Z'}
            fill={`url(#${uid}-owl-body)`}
          />
          <path
            d={stage >= 3
              ? 'M168 118 C206 102 220 132 206 166 C192 182 172 178 158 162 Z'
              : 'M164 122 C196 114 206 142 192 168 C180 178 166 174 156 162 Z'}
            fill={`url(#${uid}-owl-body)`}
          />
          {/* Constellation dots on wings */}
          <circle cx="48" cy="142" r="2.2" fill="#F6D58E" />
          <circle cx="58" cy="154" r="1.7" fill="#D4E8FF" />
          <circle cx="192" cy="142" r="2.2" fill="#F6D58E" />
          <circle cx="182" cy="154" r="1.7" fill="#D4E8FF" />
          {stage >= 3 && (
            <>
              <path d="M48 142 L58 154 L44 160" stroke="#F6D58E" strokeWidth="0.9" fill="none" opacity="0.65" />
              <path d="M192 142 L182 154 L196 160" stroke="#F6D58E" strokeWidth="0.9" fill="none" opacity="0.65" />
            </>
          )}
        </g>
      )}

      {/* Feet */}
      <g fill="#D79447">
        <rect x="97" y="176" width="14" height="8" rx="4" />
        <rect x="129" y="176" width="14" height="8" rx="4" />
      </g>

      {/* Main torso */}
      <ellipse
        cx="120"
        cy={stage === 0 ? 132 : 126}
        rx={stage === 0 ? 44 : 46}
        ry={stage === 0 ? 46 : 53}
        fill={`url(#${uid}-owl-body)`}
      />

      {/* Stage 0-1 compact side wings */}
      {stage < 2 && (
        <g fill="#45608A">
          <path d="M77 122 C60 132 62 162 80 166 C85 152 84 134 77 122 Z" />
          <path d="M163 122 C180 132 178 162 160 166 C155 152 156 134 163 122 Z" />
        </g>
      )}

      {/* Belly plumage */}
      <ellipse cx="120" cy={stage === 0 ? 142 : 140} rx="31" ry={stage === 0 ? 31 : 35} fill={`url(#${uid}-owl-belly)`} />
      {/* Feather scallops */}
      <path d="M104 138 Q110 144 116 138 M124 138 Q130 144 136 138 M112 150 Q120 156 128 150" stroke="#C9BDA7" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Chest star emblem */}
      <path
        d="M120 121 L123 128 L130 131 L123 134 L120 141 L117 134 L110 131 L117 128 Z"
        fill={`url(#${uid}-owl-gold)`}
      />

      {/* Ear tufts (grow nobler with stage) */}
      <path
        d={stage >= 2
          ? 'M82 94 C72 64 88 58 102 80 Z'
          : 'M86 96 C80 78 90 74 100 86 Z'}
        fill={stage >= 2 ? '#344B70' : '#58749E'}
      />
      <path
        d={stage >= 2
          ? 'M158 94 C168 64 152 58 138 80 Z'
          : 'M154 96 C160 78 150 74 140 86 Z'}
        fill={stage >= 2 ? '#344B70' : '#58749E'}
      />
      {stage >= 2 && (
        <>
          <circle cx="84" cy="70" r="3" fill="#F4C97A" />
          <circle cx="156" cy="70" r="3" fill="#F4C97A" />
        </>
      )}

      {/* Facial disc */}
      <circle cx="103" cy="104" r="20" fill="#F8F3E8" />
      <circle cx="137" cy="104" r="20" fill="#F8F3E8" />

      {/* Forehead crest for stage 3 */}
      {stage >= 3 && (
        <path d="M111 77 L120 62 L129 77 L120 84 Z" fill={`url(#${uid}-owl-gold)`} />
      )}

      {/* Eyes */}
      {happy ? (
        <g stroke="#2C3B54" strokeWidth="3.4" strokeLinecap="round" fill="none">
          <path d="M95 105 Q103 97 111 105" />
          <path d="M129 105 Q137 97 145 105" />
        </g>
      ) : (
        <g>
          <circle cx="103" cy="104" r="9.5" fill="#2A3952" />
          <circle cx="137" cy="104" r="9.5" fill="#2A3952" />
          <circle cx="103" cy="104" r="5" fill="#E39E3B" />
          <circle cx="137" cy="104" r="5" fill="#E39E3B" />
          <circle cx="103" cy="104" r="2.7" fill="#1E293B" />
          <circle cx="137" cy="104" r="2.7" fill="#1E293B" />
          <circle cx="106" cy="101" r="2.3" fill="#FFFFFF" />
          <circle cx="140" cy="101" r="2.3" fill="#FFFFFF" />
        </g>
      )}

      {/* Stage 1+ scholar monocle (or glasses in study mode) */}
      {(stage >= 1 || studying) && (
        <g stroke="#C98A3A" strokeWidth="2.2" fill="rgba(255,252,240,0.22)">
          <circle cx="137" cy="104" r="14.5" />
          {studying && (
            <>
              <circle cx="103" cy="104" r="14.5" />
              <line x1="117.5" y1="104" x2="122.5" y2="104" />
            </>
          )}
        </g>
      )}

      {/* Beak */}
      <path d="M114 111 L126 111 L120 120 Z" fill="#E19A3C" />
      {/* Rosy cheeks */}
      <ellipse cx="87" cy="113" rx="5.5" ry="3" fill="#E8A298" opacity="0.55" />
      <ellipse cx="153" cy="113" rx="5.5" ry="3" fill="#E8A298" opacity="0.55" />
    </g>
  );
};

/** 2. 曜石幼龙 · Obsidian Drake */
export const ObsidianDragonArt: React.FC<ArtProps> = ({ stage, mood, uid }) => {
  const happy = mood === 'happy';
  const studying = mood === 'studying';

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-drg-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stage >= 2 ? '#444854' : '#535866'} />
          <stop offset="100%" stopColor="#2B2E38" />
        </linearGradient>
        <linearGradient id={`${uid}-drg-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5DCB8" />
          <stop offset="100%" stopColor="#E1B27A" />
        </linearGradient>
        <linearGradient id={`${uid}-drg-ember`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD27D" />
          <stop offset="55%" stopColor="#E68A39" />
          <stop offset="100%" stopColor="#C4532D" />
        </linearGradient>
      </defs>

      {/* Stage 3 molten solar halo */}
      {stage >= 3 && (
        <g className="animate-soft-pulse">
          <circle cx="120" cy="106" r="70" fill="none" stroke={`url(#${uid}-drg-ember)`} strokeWidth="2.8" opacity="0.6" />
          <path d="M120 26 L126 42 L120 38 L114 42 Z" fill="#F5B454" />
          <path d="M196 96 L180 100 L184 94 L180 88 Z" fill="#F5B454" />
          <path d="M44 96 L60 100 L56 94 L60 88 Z" fill="#F5B454" />
        </g>
      )}

      {/* Tail curving behind */}
      <path
        d="M150 158 C184 164 198 140 190 118 C184 132 172 146 146 146 Z"
        fill={`url(#${uid}-drg-body)`}
      />
      {/* Tail ember flame */}
      <path
        d="M190 120 C184 106 196 96 202 104 C208 112 198 124 190 120 Z"
        fill={`url(#${uid}-drg-ember)`}
      />

      {/* Wings (scale cleanly from stubby to grand dragon wings) */}
      <g>
        <path
          d={
            stage === 0
              ? 'M82 126 C62 114 54 134 70 148 Z'
              : stage === 1
                ? 'M80 120 C44 94 34 132 62 154 L78 144 Z'
                : stage === 2
                  ? 'M78 116 C30 78 22 128 54 156 L78 142 Z'
                  : 'M78 112 C22 64 14 128 50 162 L78 144 Z'
          }
          fill="#373B47"
        />
        <path
          d={
            stage === 0
              ? 'M158 126 C178 114 186 134 170 148 Z'
              : stage === 1
                ? 'M160 120 C196 94 206 132 178 154 L162 144 Z'
                : stage === 2
                  ? 'M162 116 C210 78 218 128 186 156 L162 142 Z'
                  : 'M162 112 C218 64 226 128 190 162 L162 144 Z'
          }
          fill="#373B47"
        />
        {stage >= 1 && (
          <g stroke={`url(#${uid}-drg-ember)`} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.85">
            <path d={stage >= 3 ? 'M76 116 C48 92 34 100 30 122' : 'M78 120 C56 104 46 112 46 130'} />
            <path d={stage >= 3 ? 'M164 116 C192 92 206 100 210 122' : 'M162 120 C184 104 194 112 194 130'} />
          </g>
        )}
      </g>

      {/* Body */}
      <ellipse cx="120" cy="144" rx="38" ry="36" fill={`url(#${uid}-drg-body)`} />
      <ellipse cx="120" cy="149" rx="24" ry="26" fill={`url(#${uid}-drg-belly)`} />
      {/* Belly scale lines */}
      <path d="M104 142 Q120 148 136 142 M103 154 Q120 160 137 154 M107 166 Q120 170 133 166" stroke="#C5915A" strokeWidth="1.8" fill="none" strokeLinecap="round" />

      {/* Paws */}
      <ellipse cx="96" cy="176" rx="13" ry="8" fill="#323642" />
      <ellipse cx="144" cy="176" rx="13" ry="8" fill="#323642" />

      {/* Head */}
      <ellipse cx="120" cy="98" rx="37" ry="32" fill={`url(#${uid}-drg-body)`} />

      {/* Horns */}
      <path
        d={stage >= 2 ? 'M94 74 C80 44 68 42 74 68 C78 78 88 82 94 74 Z' : 'M96 76 C88 58 80 60 86 78 Z'}
        fill={stage >= 2 ? `url(#${uid}-drg-ember)` : '#D6A15C'}
      />
      <path
        d={stage >= 2 ? 'M146 74 C160 44 172 42 166 68 C162 78 152 82 146 74 Z' : 'M144 76 C152 58 160 60 154 78 Z'}
        fill={stage >= 2 ? `url(#${uid}-drg-ember)` : '#D6A15C'}
      />

      {/* Forehead ember gem */}
      <path
        d={stage >= 2 ? 'M120 68 L126 80 L120 88 L114 80 Z' : 'M120 74 L124 82 L120 86 L116 82 Z'}
        fill={`url(#${uid}-drg-ember)`}
      />

      {/* Eyes */}
      {happy ? (
        <g stroke="#FFD27D" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M97 98 Q104 90 111 98" />
          <path d="M129 98 Q136 90 143 98" />
        </g>
      ) : (
        <g>
          <ellipse cx="104" cy="98" rx="7.5" ry="8.5" fill="#F4B24A" />
          <ellipse cx="136" cy="98" rx="7.5" ry="8.5" fill="#F4B24A" />
          <ellipse cx="104" cy="98" rx="3.4" ry="6" fill="#231F20" />
          <ellipse cx="136" cy="98" rx="3.4" ry="6" fill="#231F20" />
          <circle cx="106.5" cy="95" r="2.2" fill="#FFFDF6" />
          <circle cx="138.5" cy="95" r="2.2" fill="#FFFDF6" />
        </g>
      )}

      {/* Study glasses */}
      {studying && (
        <g stroke="#E9B86B" strokeWidth="2.1" fill="rgba(255,250,235,0.18)">
          <circle cx="104" cy="98" r="12" />
          <circle cx="136" cy="98" r="12" />
          <line x1="116" y1="98" x2="124" y2="98" />
        </g>
      )}

      {/* Snout & gentle grin */}
      <path d="M112 110 Q120 116 128 110" stroke="#E5B982" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="114" cy="105" r="1.4" fill="#9AA0B0" />
      <circle cx="126" cy="105" r="1.4" fill="#9AA0B0" />
    </g>
  );
};

/** 3. 云鲸 · Cloud Whale */
export const CloudWhaleArt: React.FC<ArtProps> = ({ stage, mood, uid }) => {
  const happy = mood === 'happy';
  const studying = mood === 'studying';

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-whl-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={stage >= 2 ? '#599CC0' : '#73B0CF'} />
          <stop offset="100%" stopColor={stage >= 3 ? '#326A91' : '#4A89AD'} />
        </linearGradient>
        <linearGradient id={`${uid}-whl-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2F0F7" />
        </linearGradient>
        <linearGradient id={`${uid}-whl-aurora`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8ED6C1" />
          <stop offset="50%" stopColor="#F4CA84" />
          <stop offset="100%" stopColor="#94C5EC" />
        </linearGradient>
      </defs>

      {/* Stage 2+: Drifting aurora sky ribbon */}
      {stage >= 2 && (
        <path
          d="M32 104 C66 64 114 66 146 84 C174 100 198 84 214 68"
          stroke={`url(#${uid}-whl-aurora)`}
          strokeWidth={stage >= 3 ? '5.5' : '3.5'}
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
      )}

      {/* Stage 3: Miniature cloud-spire & star halo on back */}
      {stage >= 3 && (
        <g className="animate-sparkle">
          <path d="M110 74 Q120 56 130 74 Z" fill="#F4C77A" opacity="0.9" />
          <circle cx="120" cy="48" r="4" fill="#F4C77A" />
          <circle cx="94" cy="64" r="2.5" fill="#8ED6C1" />
          <circle cx="148" cy="60" r="2.5" fill="#94C5EC" />
        </g>
      )}

      {/* Water/cloud spout */}
      <g fill="none" stroke="#8CC2DF" strokeWidth="2.8" strokeLinecap="round">
        <path d="M114 82 C110 64 98 62 94 70" />
        <path d="M118 82 C122 62 134 62 138 70" />
      </g>
      <circle cx="90" cy="68" r="3" fill="#B5DCEF" />
      <circle cx="142" cy="68" r="3" fill="#B5DCEF" />

      {/* Tail fluke */}
      <path
        d="M164 134 C188 122 204 106 212 114 C216 122 202 136 188 140 C202 146 210 158 202 162 C192 166 178 152 162 144 Z"
        fill={`url(#${uid}-whl-body)`}
      />

      {/* Main whale body */}
      <path
        d="M44 128 C44 92 84 78 124 84 C158 88 176 112 174 136 C172 158 144 166 106 166 C66 166 44 152 44 128 Z"
        fill={`url(#${uid}-whl-body)`}
      />

      {/* Cloud belly */}
      <path
        d="M52 142 C66 158 96 166 134 160 C152 157 166 148 170 138 C154 146 132 148 106 146 C82 144 64 140 52 142 Z"
        fill={`url(#${uid}-whl-belly)`}
      />

      {/* Cloud puffs along back (grow richer with stage) */}
      <g fill="#FFFFFF" opacity="0.92">
        <circle cx="106" cy="86" r={stage >= 1 ? 12 : 8} />
        <circle cx="122" cy="83" r={stage >= 2 ? 15 : 10} />
        <circle cx="138" cy="89" r={stage >= 1 ? 11 : 7} />
      </g>

      {/* Side fin (becomes billowing cloud-wing at stage 1+) */}
      <path
        d={
          stage >= 2
            ? 'M96 138 C82 158 64 168 58 160 C54 152 72 138 92 130 Z'
            : 'M98 140 C88 154 78 158 74 152 C72 146 84 138 96 134 Z'
        }
        fill={stage >= 2 ? '#EAF6FC' : '#5897BA'}
      />

      {/* Eyes & smile */}
      {happy ? (
        <path d="M68 124 Q75 117 82 124" stroke="#1E3A52" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      ) : (
        <g>
          <circle cx="75" cy="123" r="6.8" fill="#1E3A52" />
          <circle cx="77.2" cy="120.8" r="2.2" fill="#FFFFFF" />
        </g>
      )}
      {studying && (
        <circle cx="75" cy="123" r="11" fill="rgba(255,255,255,0.2)" stroke="#D99B42" strokeWidth="2.1" />
      )}
      <ellipse cx="87" cy="130" rx="5.5" ry="3" fill="#E89FA0" opacity="0.55" />
      <path d="M50 134 Q60 140 70 135" stroke="#2D5775" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </g>
  );
};
