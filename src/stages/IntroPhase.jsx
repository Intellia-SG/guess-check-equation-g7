import React, { useEffect } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration, playClickSound } from '../audio.js';

export function IntroModal({ muted, onBegin }) {
  useEffect(() => {
    if (!muted) {
      narrate(AUDIO_MAP.story_1, true);
    }
    const triggerOnFirstGesture = () => {
      if (!muted) {
        narrate(AUDIO_MAP.story_1, true);
      }
      window.removeEventListener('pointerdown', triggerOnFirstGesture);
    };
    window.addEventListener('pointerdown', triggerOnFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', triggerOnFirstGesture);
      stopNarration();
    };
  }, [muted]);

  const phases = [
    { name: 'Wonder', sub: 'Spark Question', icon: '🔍', box: 'border-purple-400/20', circle: 'border-purple-400 bg-purple-950/90 text-purple-200 shadow-[0_0_12px_rgba(192,132,252,0.5)]', subCls: 'text-purple-200' },
    { name: 'Story', sub: '3 Sections (A, B, C)', icon: '📖', box: 'border-amber-400/20', circle: 'border-amber-400 bg-amber-950/90 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.5)]', subCls: 'text-amber-200' },
    { name: 'Simulate', sub: '3 Labs (A, B, C)', icon: '🧪', box: 'border-teal-400/20', circle: 'border-teal-400 bg-teal-950/90 text-teal-200 shadow-[0_0_12px_rgba(45,212,191,0.5)]', subCls: 'text-teal-200' },
    { name: 'Play', sub: '10 Worlds', icon: '🎮', box: 'border-emerald-400/20', circle: 'border-emerald-400 bg-emerald-950/90 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.5)]', subCls: 'text-emerald-200' },
    { name: 'Reflect', sub: 'Recap & Score', icon: '📝', box: 'border-indigo-400/20', circle: 'border-indigo-400 bg-indigo-950/90 text-indigo-200 shadow-[0_0_12px_rgba(129,140,248,0.5)]', subCls: 'text-indigo-200' }
  ];

  return (
    <div className="w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <BgSymbols />

      <div className="relative w-full max-w-4xl max-h-[95dvh] flex flex-col items-center text-center fade-in-up z-20 my-auto justify-between overflow-y-auto py-1">
        {/* Curriculum Pill Badge */}
        <div className="bg-[#1c0d38] border-2 border-amber-400/50 text-amber-300 text-xs sm:text-sm font-extrabold px-5 py-1 rounded-full shadow-lg mb-2 tracking-wide shrink-0">
          ✨ Grade 7 · Guess, Check &amp; Equations
        </div>

        {/* Title */}
        <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-white text-center leading-tight tracking-tight mb-2 shrink-0">
          Guess, Check &amp;
          <span className="text-amber-300 font-black block drop-shadow-[0_4px_16px_rgba(250,204,21,0.45)] mt-0.5">
            Equations Quest
          </span>
        </h1>

        {/* Mascot Avatar & Speech Pill */}
        <div className="flex items-center gap-2.5 mb-2.5 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border-2 border-amber-400 text-amber-300 flex items-center justify-center text-xl shadow-[0_0_16px_rgba(250,204,21,0.4)] shrink-0">
            🕵️
          </div>
          <div className="bg-white rounded-full px-5 py-1.5 text-[#0c031d] font-display font-extrabold text-xs sm:text-sm md:text-base shadow-xl flex items-center gap-1.5">
            <span>Ready to crack mystery numbers &amp; equations?</span>
            <span>🎯</span>
          </div>
          {!muted && (
            <button
              onClick={() => {
                playClickSound();
                narrate(AUDIO_MAP.story_1, true);
              }}
              title="Listen to Alice"
              className="w-9 h-9 rounded-full bg-[#1c0d38] border border-amber-400/50 text-amber-300 hover:scale-105 transition flex items-center justify-center cursor-pointer shadow-md"
            >
              🔊
            </button>
          )}
        </div>

        {/* Subtitle text */}
        <p className="text-slate-200 text-xs sm:text-sm md:text-base max-w-2xl text-center leading-relaxed mb-3 font-semibold drop-shadow-sm shrink-0">
          Join Zara and Leo on a real-world quest to make smart guesses, balance mystery parcels, and solve any equation step by step!
        </p>

        {/* YOUR 5-PHASE LEARNING JOURNEY Card (Matches Reference Zip Layout) */}
        <div className="w-full max-w-3xl bg-[#14082c]/95 border-2 border-purple-400/40 rounded-3xl p-3.5 sm:p-4 shadow-2xl backdrop-blur-md flex flex-col items-center mb-4 shrink-0">
          <p className="text-amber-400 text-xs sm:text-sm font-display font-extrabold tracking-wider text-center mb-3 uppercase">
            YOUR 5-PHASE EQUATION QUEST
          </p>

          <div className="grid grid-cols-5 gap-2 sm:gap-3 w-full text-center">
            {phases.map(p => (
              <div key={p.name} className={`flex flex-col items-center p-1.5 rounded-2xl bg-white/5 border ${p.box}`}>
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center text-base mb-1 ${p.circle}`}>
                  {p.icon}
                </div>
                <p className="font-display font-extrabold text-white text-xs sm:text-sm">{p.name}</p>
                <p className={`${p.subCls} text-[10px] sm:text-xs font-bold leading-tight mt-0.5`}>{p.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Begin Button */}
        <button
          onClick={() => {
            playClickSound();
            onBegin();
          }}
          className="btn-gold font-display font-black text-lg sm:text-xl px-12 py-3.5 rounded-full shadow-[0_0_24px_rgba(250,204,21,0.55)] hover:scale-105 transition cursor-pointer shrink-0"
        >
          Begin Quest 🚀
        </button>
      </div>
    </div>
  );
}
