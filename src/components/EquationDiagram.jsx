import React from 'react';
import { BalanceScale } from './BalanceScale.jsx';

/* Diagram shown above each practice question (replaces the old circle diagram) */
export function EquationDiagram({ diagramData, size = 210 }) {
  if (!diagramData) return null;
  const { mode } = diagramData;

  /* ------------------------------ BALANCE ------------------------------ */
  if (mode === 'balance') {
    const { left, right, leftValue } = diagramData;
    const diff = leftValue != null ? leftValue - right : null;
    return (
      <div className="flex flex-col items-center justify-center my-1">
        <BalanceScale leftText={left} rightText={String(right)} diff={diff} size={size * 1.45} />
      </div>
    );
  }

  /* ------------------------------- TABLE ------------------------------- */
  if (mode === 'table') {
    const { rows, target, head } = diagramData;
    const chip = {
      low: { t: '▼ too low', c: 'text-sky-300 bg-sky-500/15 border-sky-400/40' },
      high: { t: '▲ too high', c: 'text-rose-300 bg-rose-500/15 border-rose-400/40' },
      ok: { t: '✓ correct', c: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/40' }
    };
    return (
      <div className="w-full max-w-[380px] my-1 bg-[#14082c]/90 border-2 border-cyan-400/40 rounded-2xl p-3 shadow-xl">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-display text-amber-300 text-xs sm:text-sm tracking-wider uppercase">Guess &amp; Check Table</span>
          <span className="font-display text-white text-xs sm:text-sm bg-white/10 px-3 py-0.5 rounded-full border border-white/15">Target: {target}</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] sm:text-xs font-black text-slate-300 mb-1">
          <span>{head[0]}</span><span>{head[1]}</span><span>Verdict</span>
        </div>
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-3 gap-1.5 items-center text-center mb-1">
            <span className="font-display text-white text-sm sm:text-base">{r.guess}</span>
            <span className="font-display text-cyan-200 text-sm sm:text-base">{r.result}</span>
            <span className={`text-[11px] sm:text-xs font-black rounded-full border px-2 py-0.5 ${chip[r.verdict].c}`}>{chip[r.verdict].t}</span>
          </div>
        ))}
        <div className="grid grid-cols-3 gap-1.5 items-center text-center">
          <span className="font-display text-amber-300 text-lg animate-pulse">?</span>
          <span className="font-display text-amber-300 text-lg animate-pulse">?</span>
          <span className="text-[11px] sm:text-xs font-black rounded-full border border-amber-400/50 bg-amber-400/10 text-amber-300 px-2 py-0.5">your answer</span>
        </div>
      </div>
    );
  }

  /* ---------------------------- NUMBER LINE ---------------------------- */
  if (mode === 'numberline') {
    const { low, high, decimal, mid } = diagramData;
    const W = 360;
    const pad = 44;
    const span = decimal ? (high - low) * 2.4 : (high - low) + 4;
    const min = decimal ? low - (high - low) * 0.7 : low - 2;
    const xOf = v => pad + ((v - min) / span) * (W - pad * 2);
    const ticks = [];
    if (decimal) {
      for (let v = low - 0.05; v <= high + 0.11; v += 0.05) ticks.push(Math.round(v * 100) / 100);
    } else {
      for (let v = Math.ceil(min); v <= min + span; v++) ticks.push(v);
    }
    const fmt = v => (decimal ? v.toFixed(2).replace(/0$/, '') : String(v));
    return (
      <div className="flex flex-col items-center my-1">
        <svg width={size * 2} height={size * 0.78} viewBox="0 0 360 130" className="drop-shadow-[0_0_14px_rgba(56,189,248,0.4)]">
          <line x1={pad - 12} y1="72" x2={W - pad + 12} y2="72" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          {ticks.map(t => (
            <line key={t} x1={xOf(t)} y1="66" x2={xOf(t)} y2="78" stroke="#64748b" strokeWidth="2" />
          ))}
          {/* trapped zone */}
          <rect x={xOf(low)} y="60" width={xOf(high) - xOf(low)} height="24" rx="6" fill="#facc15" opacity="0.16" />
          {/* low */}
          <circle cx={xOf(low)} cy="72" r="9" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
          <text x={xOf(low)} y="102" fill="#7dd3fc" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">{fmt(low)}</text>
          <text x={xOf(low)} y="118" fill="#7dd3fc" fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="Nunito, sans-serif">too low</text>
          {/* high */}
          <circle cx={xOf(high)} cy="72" r="9" fill="#fb7185" stroke="#fff" strokeWidth="2" />
          <text x={xOf(high)} y="102" fill="#fda4af" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">{fmt(high)}</text>
          <text x={xOf(high)} y="118" fill="#fda4af" fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="Nunito, sans-serif">too high</text>
          {/* mid probe */}
          {mid != null ? (
            <g>
              <circle cx={xOf(mid)} cy="72" r="7" fill="#facc15" stroke="#fff" strokeWidth="2" />
              <text x={xOf(mid)} y="46" fill="#fde047" fontSize="13" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">test {fmt(mid)}</text>
            </g>
          ) : (
            <text x={(xOf(low) + xOf(high)) / 2} y="52" fill="#fde047" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
          )}
        </svg>
      </div>
    );
  }

  /* ------------------------------- STORY ------------------------------- */
  const { emoji, caption } = diagramData;
  return (
    <div className="flex flex-col items-center justify-center my-2 gap-2">
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#1e0e45] border-4 border-amber-400/60 flex items-center justify-center text-5xl sm:text-6xl shadow-[0_0_28px_rgba(250,204,21,0.45)]">
        {emoji}
      </div>
      <span className="font-display text-amber-300 text-sm sm:text-base bg-[#14082c] border border-amber-400/40 px-4 py-1 rounded-full">
        {caption}
      </span>
    </div>
  );
}
