import React from 'react';

/* =========================================================================
   BALANCE SCALE — SVG scale whose beam tips live according to (left − right)
   Expanded viewBox prevents pan label clipping on tilted or wide expressions.
   ========================================================================= */
const PIVOT = { x: 180, y: 66 };
const ARM = 114;

function Marbles({ n, color, startX, baseY, cols = 5 }) {
  const count = Math.min(20, Math.max(0, n));
  const items = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    items.push(
      <circle
        key={i}
        cx={startX + col * 11}
        cy={baseY - row * 11}
        r="4.9"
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
  const labelStr = label != null ? String(label) : '';
  const chipW = Math.max(96, labelStr.length * 10.5 + 26);
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform 0.7s cubic-bezier(.34,1.3,.5,1)' }}>
      <line x1="0" y1="0" x2="-50" y2="74" stroke="#cbd5e1" strokeWidth="2" />
      <line x1="0" y1="0" x2="50" y2="74" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="0" cy="0" r="4.5" fill="#facc15" />
      <path d="M -60 74 L 60 74 Q 56 94 0 94 Q -56 94 -60 74 Z" fill="#2e1e6a" stroke={glow} strokeWidth="3" />
      {items}
      {label != null && (
        <g>
          <rect
            x={-chipW / 2}
            y="18"
            width={chipW}
            height="30"
            rx="15"
            fill="#0c0424"
            opacity="0.92"
            stroke={glow}
            strokeWidth="1.5"
          />
          <text x="0" y="38" fill="#ffffff" fontSize="15.5" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">
            {labelStr}
          </text>
        </g>
      )}
    </g>
  );
}

export function BalanceScale({ leftText, rightText, diff = null, size = 300, left, right }) {
  const known = diff !== null && diff !== undefined && !Number.isNaN(diff);
  const balanced = known && diff === 0;
  const tilt = known ? Math.max(-14, Math.min(14, diff * 2.2)) : 0;
  const theta = -tilt;
  const rad = (theta * Math.PI) / 180;
  const lx = PIVOT.x - ARM * Math.cos(rad);
  const ly = PIVOT.y - ARM * Math.sin(rad);
  const rx = PIVOT.x + ARM * Math.cos(rad);
  const ry = PIVOT.y + ARM * Math.sin(rad);

  const renderPanItems = (spec, color) => {
    if (!spec) return null;
    const bags = Array.isArray(spec.bags) ? spec.bags : spec.bag != null ? [spec.bag] : [];
    const hasBags = bags.length > 0;
    return (
      <g>
        {bags.map((bagLabel, idx) => {
          const offset = bags.length === 1 ? -24 : -46 + idx * 32;
          return (
            <g key={idx} transform={`translate(${offset}, 0)`}>
              <path d="M -14 70 Q -16 42 0 38 Q 16 42 14 70 Z" fill="#7c3aed" stroke="#ddd6fe" strokeWidth="1.8" />
              <path d="M -7 38 Q 0 28 7 38" fill="none" stroke="#facc15" strokeWidth="2.4" />
              <text x="0" y="59" fill="#fef08a" fontSize="11.5" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">
                {bagLabel}
              </text>
            </g>
          );
        })}
        {spec.marbles > 0 && (
          <Marbles
            n={spec.marbles}
            color={color}
            startX={hasBags ? (bags.length > 1 ? 14 : 6) : -32}
            baseY={68}
            cols={hasBags ? (bags.length > 1 ? 3 : 4) : 6}
          />
        )}
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size * 0.65}
      viewBox="-26 20 412 266"
      className={`shrink-0 max-w-full ${balanced ? 'drop-shadow-[0_0_22px_rgba(74,222,128,0.85)]' : 'drop-shadow-[0_0_16px_rgba(139,92,246,0.55)]'}`}
    >
      <polygon points="180,66 150,262 210,262" fill="#241452" stroke="#7c3aed" strokeWidth="2.5" />
      <rect x="112" y="258" width="136" height="14" rx="7" fill="#3b1c8c" stroke="#a78bfa" strokeWidth="2" />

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

      <Pan x={lx} y={ly} label={leftText} items={renderPanItems(left, '#38bdf8')} tone="left" />
      <Pan x={rx} y={ry} label={rightText} items={renderPanItems(right, '#fb923c')} tone="right" />

      <circle cx={PIVOT.x} cy={PIVOT.y} r="11" fill={balanced ? '#4ade80' : '#facc15'} stroke="#78350f" strokeWidth="3" />
      <circle cx={PIVOT.x} cy={PIVOT.y} r="4" fill="#ffffff" />

      {balanced && (
        <g>
          <rect x="132" y="26" width="96" height="24" rx="12" fill="#052e16" stroke="#4ade80" strokeWidth="2" />
          <text x="180" y="43" fill="#86efac" fontSize="13" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">
            BALANCED ✓
          </text>
        </g>
      )}
    </svg>
  );
}
