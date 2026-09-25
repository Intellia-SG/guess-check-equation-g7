import React from 'react';

/* =========================================================================
   BALANCE SCALE — SVG scale whose beam tips live according to (left − right)
   props:
     leftText / rightText : label chips shown in each pan
     diff                 : numeric (left value − right value); null = level, unknown
     size                 : rendered width in px
     left / right         : optional { bag: 'x = 5', marbles: 7 } to draw physical items
   ========================================================================= */
const PIVOT = { x: 180, y: 66 };
const ARM = 118;

function Marbles({ n, color, startX, baseY, cols = 5 }) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    items.push(
      <circle
        key={i}
        cx={startX + col * 12}
        cy={baseY - row * 12}
        r="5.4"
        fill={color}
        stroke="#ffffff"
        strokeWidth="1"
        opacity="0.95"
      />
    );
  }
  return <g>{items}</g>;
}

function Pan({ x, y, label, items, tone }) {
  const glow = tone === 'left' ? '#38bdf8' : '#fb923c';
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform 0.7s cubic-bezier(.34,1.3,.5,1)' }}>
      {/* strings */}
      <line x1="0" y1="0" x2="-52" y2="74" stroke="#cbd5e1" strokeWidth="2" />
      <line x1="0" y1="0" x2="52" y2="74" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="0" cy="0" r="4.5" fill="#facc15" />
      {/* plate */}
      <path d="M -62 74 L 62 74 Q 58 94 0 94 Q -58 94 -62 74 Z" fill="#2e1e6a" stroke={glow} strokeWidth="3" />
      {/* items sitting on the plate */}
      {items}
      {/* label chip */}
      {label != null && (
        <g>
          <rect x={-Math.max(46, String(label).length * 5.6 + 14)} y="18" width={Math.max(92, String(label).length * 11.2 + 28)} height="30" rx="15" fill="#0c0424" opacity="0.9" stroke={glow} strokeWidth="1.5" />
          <text x="0" y="39" fill="#ffffff" fontSize="17" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

export function BalanceScale({ leftText, rightText, diff = null, size = 300, left, right }) {
  const known = diff !== null && diff !== undefined && !Number.isNaN(diff);
  const balanced = known && diff === 0;
  const tilt = known ? Math.max(-15, Math.min(15, diff * 2.4)) : 0; // + = left heavier
  const theta = -tilt; // + theta = right end down
  const rad = (theta * Math.PI) / 180;
  const lx = PIVOT.x - ARM * Math.cos(rad);
  const ly = PIVOT.y - ARM * Math.sin(rad);
  const rx = PIVOT.x + ARM * Math.cos(rad);
  const ry = PIVOT.y + ARM * Math.sin(rad);

  const leftItems = left ? (
    <g>
      {left.bag != null && (
        <g>
          <path d="M -50 70 Q -52 40 -34 36 Q -22 26 -10 36 Q 6 40 4 70 Z" fill="#7c3aed" stroke="#ddd6fe" strokeWidth="2" />
          <path d="M -34 36 Q -22 22 -10 36" fill="none" stroke="#facc15" strokeWidth="3" />
          <text x="-23" y="60" fill="#fef08a" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">{left.bag}</text>
        </g>
      )}
      {left.marbles > 0 && <Marbles n={left.marbles} color="#38bdf8" startX={left.bag != null ? 14 : -34} baseY={68} cols={left.bag != null ? 4 : 6} />}
    </g>
  ) : null;

  const rightItems = right ? (
    <g>
      {right.bag != null && (
        <g>
          <path d="M -50 70 Q -52 40 -34 36 Q -22 26 -10 36 Q 6 40 4 70 Z" fill="#7c3aed" stroke="#ddd6fe" strokeWidth="2" />
          <text x="-23" y="60" fill="#fef08a" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">{right.bag}</text>
        </g>
      )}
      {right.marbles > 0 && <Marbles n={right.marbles} color="#fb923c" startX={right.bag != null ? 14 : -34} baseY={68} cols={right.bag != null ? 4 : 6} />}
    </g>
  ) : null;

  return (
    <svg
      width={size}
      height={size * 0.71}
      viewBox="0 24 360 256"
      className={`shrink-0 ${balanced ? 'drop-shadow-[0_0_22px_rgba(74,222,128,0.85)]' : 'drop-shadow-[0_0_16px_rgba(139,92,246,0.55)]'}`}
    >
      {/* stand */}
      <polygon points="180,66 150,262 210,262" fill="#241452" stroke="#7c3aed" strokeWidth="2.5" />
      <rect x="112" y="258" width="136" height="14" rx="7" fill="#3b1c8c" stroke="#a78bfa" strokeWidth="2" />

      {/* beam (rotates around the pivot with the same easing as the pans) */}
      <line
        x1={PIVOT.x - ARM}
        y1={PIVOT.y}
        x2={PIVOT.x + ARM}
        y2={PIVOT.y}
        stroke={balanced ? '#4ade80' : '#facc15'}
        strokeWidth="9"
        strokeLinecap="round"
        style={{
          transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`,
          transform: `rotate(${theta}deg)`,
          transition: 'transform 0.7s cubic-bezier(.34,1.3,.5,1)'
        }}
      />

      {/* pans */}
      <Pan x={lx} y={ly} label={leftText} items={leftItems} tone="left" />
      <Pan x={rx} y={ry} label={rightText} items={rightItems} tone="right" />

      {/* pivot cap */}
      <circle cx={PIVOT.x} cy={PIVOT.y} r="11" fill={balanced ? '#4ade80' : '#facc15'} stroke="#78350f" strokeWidth="3" />
      <circle cx={PIVOT.x} cy={PIVOT.y} r="4" fill="#ffffff" />

      {/* equals badge */}
      {balanced && (
        <g>
          <rect x="140" y="30" width="80" height="24" rx="12" fill="#052e16" stroke="#4ade80" strokeWidth="2" />
          <text x="180" y="47" fill="#86efac" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">BALANCED ✓</text>
        </g>
      )}
    </svg>
  );
}
