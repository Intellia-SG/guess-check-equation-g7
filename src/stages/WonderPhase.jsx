import React, { useEffect, useState } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration, playClickSound } from '../audio.js';

const SQUEEZE_STEPS = [
  { lo: 1, hi: 100, guess: 50, clue: 'Too low ↑', note: 'Cross out 1–50 in one move!' },
  { lo: 51, hi: 100, guess: 75, clue: 'Too high ↓', note: 'Cross out 75–100!' },
  { lo: 51, hi: 74, guess: 63, clue: 'Too low ↑', note: 'Only 11 numbers left!' },
  { lo: 64, hi: 74, guess: 69, clue: '✓ Found it!', note: 'Cracked in just 4 guesses!' }
];

export function WonderPhase({ muted, onNext }) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = SQUEEZE_STEPS[stepIdx];

  useEffect(() => {
    narrate(AUDIO_MAP.wonder_1, !muted);
    return () => stopNarration();
  }, [muted]);

  const loPct = ((current.lo - 1) / 99) * 100;
  const hiPct = ((current.hi - 1) / 99) * 100;
  const gPct = ((current.guess - 1) / 99) * 100;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <BgSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-5 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-16px)] overflow-y-auto overflow-x-hidden justify-between">
        <div className="phase-band phase-band--wonder w-24 h-1.5 bg-purple-400 rounded-full mb-1.5 shadow-[0_0_16px_rgba(192,132,252,0.8)] shrink-0" />

        <div className="flex items-center gap-2 mb-1 shrink-0">
          <span className="text-xl sm:text-2xl">🔍</span>
          <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder &amp; Curiosity
          </span>
        </div>

        <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-purple-100 mb-2 max-w-2xl shrink-0">
          Can You Find My Secret Number in 7 Guesses?
        </h2>

        {/* Feature Interactive Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-3 sm:p-4 mb-2.5 flex flex-col items-center shadow-xl shrink-0">
          <div className="text-number text-amber-300 text-3xl sm:text-4xl mb-1">
            1 to 100 → Only 7 Guesses!
          </div>
          <p className="text-slate-200 text-xs sm:text-sm max-w-xl leading-relaxed font-semibold mb-3">
            Leo thinks of a secret number from 1 to 100. Emma finds it in at most <span className="text-amber-300 font-bold">7 guesses</span> — just by using “too high” and “too low” clues!
          </p>

          {/* Interactive 1–100 Range Squeeze Visual */}
          <div className="w-full max-w-xl bg-[#100728] border border-purple-400/30 rounded-2xl p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-cyan-300">
                Active Zone: <strong className="text-white">{current.lo} – {current.hi}</strong>
              </span>
              <span className={`px-2.5 py-0.5 rounded-full border ${
                stepIdx === SQUEEZE_STEPS.length - 1
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-amber-400/15 border-amber-400/50 text-amber-300'
              }`}>
                Guess #{stepIdx + 1}: {current.guess} → {current.clue}
              </span>
            </div>

            <div className="relative w-full h-5 rounded-full bg-white/10 border border-white/15 overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-gradient-to-r from-purple-500/70 to-cyan-400/70 transition-all duration-500"
                style={{ left: `${loPct}%`, width: `${Math.max(3, hiPct - loPct)}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-300 border-2 border-white shadow-md transition-all duration-500"
                style={{ left: `${gPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
              <span>1</span>
              <span className="text-emerald-300">{current.note}</span>
              <span>100</span>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => {
                  playClickSound();
                  setStepIdx(i => (i + 1) % SQUEEZE_STEPS.length);
                }}
                className="bg-purple-800/80 hover:bg-purple-700 border border-purple-400/50 text-purple-100 font-display font-bold text-xs px-4 py-1 rounded-full cursor-pointer transition"
              >
                {stepIdx < SQUEEZE_STEPS.length - 1 ? 'Watch Next Squeeze Step →' : '↺ Replay Squeeze Preview'}
              </button>
            </div>
          </div>
        </div>

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-2 mb-3 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🤖
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            "How can a wrong guess still bring us closer to the right answer?"
          </p>
        </div>

        <button
          onClick={() => {
            playClickSound();
            onNext();
          }}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Explore the 3 Story Sections</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
