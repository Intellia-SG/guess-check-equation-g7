import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { BgSymbols } from '../components/TopNav.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration, playClickSound, playCorrectChime } from '../audio.js';
import { PLAY_WORLDS } from '../mathData.js';

const RECAP_QUESTIONS = [
  {
    id: 'recap-1',
    prompt: 'When using Guess & Check on 3x + 5 = 32, you try x = 6 and get 23 (too low). What does that tell you?',
    options: [
      { text: 'Try a bigger value than 6, because 23 is below 32.', correct: true },
      { text: 'Try a smaller value than 6, like x = 3.', correct: false },
      { text: 'Guessing is useless and you must start over randomly.', correct: false },
      { text: 'x = 6 is already the solution.', correct: false }
    ],
    explanation: 'A "too low" result is a helpful clue! It eliminates 6 and every smaller number so you can jump straight to a larger guess.'
  },
  {
    id: 'recap-2',
    prompt: 'On a balance scale, what does the equals sign (=) in 2x + 5 = 17 mean?',
    options: [
      { text: 'Both sides have the exact same value when x is the true solution.', correct: true },
      { text: 'The left side must always be heavier than the right side.', correct: false },
      { text: 'You only change the left side when solving.', correct: false },
      { text: 'x can be any number you want.', correct: false }
    ],
    explanation: 'An equation is a balance: the value on the left must equal the value on the right (so x = 6 makes 2(6) + 5 = 17).'
  },
  {
    id: 'recap-3',
    prompt: 'How can you always be 100% sure your answer to a real-world equation is right?',
    options: [
      { text: 'Plug your answer back into the original story/equation and check both sides match.', correct: true },
      { text: 'Only check if the answer is an even number.', correct: false },
      { text: 'Pick the biggest number in the problem.', correct: false },
      { text: 'Skip checking so you finish faster.', correct: false }
    ],
    explanation: 'Substituting your answer back into the original clues or equation confirms both sides match!'
  }
];

export function ReflectPhase({ xp, stars, bestStreak, worldResults, muted, onComplete }) {
  const [recapIdx, setRecapIdx] = useState(0);
  const [recapAnswers, setRecapAnswers] = useState({});
  const [recapFeedback, setRecapFeedback] = useState(null);
  const [recapCompleted, setRecapCompleted] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const minLength = 10;

  const currentRecapQ = RECAP_QUESTIONS[recapIdx];

  useEffect(() => {
    narrate(AUDIO_MAP.reflect_1, !muted);
    return () => stopNarration();
  }, [muted]);

  const handleRecapSelect = opt => {
    playClickSound();
    setRecapAnswers(prev => ({ ...prev, [currentRecapQ.id]: opt.text }));
    if (opt.correct) {
      playCorrectChime();
      setRecapFeedback({ status: 'correct', text: currentRecapQ.explanation });
      if (!muted) narrate(AUDIO_MAP.fb_correct_1, true);
    } else {
      setRecapFeedback({ status: 'wrong', text: `Tip: ${currentRecapQ.explanation}` });
      if (!muted) narrate(AUDIO_MAP.fb_wrong_1, true);
    }
  };

  const handleNextRecap = () => {
    playClickSound();
    setRecapFeedback(null);
    if (recapIdx < RECAP_QUESTIONS.length - 1) {
      setRecapIdx(i => i + 1);
    } else {
      setRecapCompleted(true);
      if (!muted) narrate(AUDIO_MAP.reflect_1, true);
    }
  };

  const handleSubmit = () => {
    playClickSound();
    narrate(AUDIO_MAP.fb_reflect, !muted);
    try {
      confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 } });
    } catch (e) {}
    onComplete();
  };

  const charCount = reflectionText.trim().length;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <BgSymbols />

      <div className="w-full max-w-4xl reflect-card bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-5 sm:p-7 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto">
        <div className="w-24 h-2 bg-purple-400 rounded-full mb-2.5 shadow-[0_0_18px_rgba(168,85,247,0.85)] shrink-0" />

        <h2 className="font-display font-black text-2xl sm:text-3xl text-white mb-4 flex items-center gap-2.5 shrink-0">
          <span className="text-3xl sm:text-4xl">🏆</span>
          <span>Reflect &amp; Scoreboard</span>
        </h2>

        {/* Part 1: 3-Question Conceptual Recap (from Reference Zip Design) */}
        {!recapCompleted && currentRecapQ && (
          <div className="w-full bg-[#1e1044]/95 border-2 border-purple-400/40 rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-3.5 mb-2 shrink-0 fade-in-up">
            <div className="w-full flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wider">
                📝 Quick Debrief Quiz (Question {recapIdx + 1} of {RECAP_QUESTIONS.length})
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-bold">
                Guess &amp; Check · Balance · Verification
              </span>
            </div>

            <p className="font-display font-black text-lg sm:text-xl text-white text-center leading-snug">
              {currentRecapQ.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {currentRecapQ.options.map((opt, oi) => {
                const isSelected = recapAnswers[currentRecapQ.id] === opt.text;
                const showResult = isSelected && recapFeedback;

                return (
                  <button
                    key={oi}
                    onClick={() => handleRecapSelect(opt)}
                    className={`p-3.5 rounded-xl border-2 font-display text-sm sm:text-base text-left transition cursor-pointer flex items-center justify-between ${
                      showResult
                        ? opt.correct
                          ? 'border-emerald-400 bg-emerald-950/80 text-white'
                          : 'border-rose-400 bg-rose-950/80 text-white'
                        : isSelected
                        ? 'border-amber-400 bg-[#32175c] text-white'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <span className="flex-1 font-bold">{opt.text}</span>
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-mono ml-2 shrink-0">
                      {String.fromCharCode(65 + oi)}
                    </span>
                  </button>
                );
              })}
            </div>

            {recapFeedback && (
              <div className="w-full flex flex-col sm:flex-row items-center justify-between mt-1 gap-3">
                <span className={`text-xs sm:text-sm font-extrabold text-left ${
                  recapFeedback.status === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                }`}>
                  {recapFeedback.text}
                </span>
                <button
                  onClick={handleNextRecap}
                  className="btn-gold text-xs sm:text-sm font-black py-2 px-6 rounded-full shrink-0 cursor-pointer shadow-lg hover:scale-105 transition"
                >
                  {recapIdx < RECAP_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Scorecard ✓'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Part 2: Scoreboard & Reflection */}
        {recapCompleted && (
          <div className="w-full flex flex-col items-center fade-in-up">
            <div className="grid grid-cols-3 gap-4 w-full mb-4 shrink-0">
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl sm:text-3xl mb-1">✨</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400 mb-0.5">{xp}</span>
                <span className="text-xs sm:text-sm font-black text-slate-200">Total XP</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl sm:text-3xl mb-1">⭐</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400 mb-0.5">{stars} / 30</span>
                <span className="text-xs sm:text-sm font-black text-slate-200">Stars</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center text-center shadow-lg">
                <span className="text-2xl sm:text-3xl mb-1">🔥</span>
                <span className="font-display font-black text-2xl sm:text-3xl text-amber-400 mb-0.5">{bestStreak}</span>
                <span className="text-xs sm:text-sm font-black text-slate-200">Best Streak</span>
              </div>
            </div>

            <div className="w-full flex flex-col items-center mb-3 shrink-0">
              <span className="text-xs sm:text-sm font-black text-amber-400 tracking-wider uppercase mb-2">
                PLAY WORLD RESULTS
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 w-full">
                {PLAY_WORLDS.map((w, idx) => {
                  const res = worldResults[idx];
                  return (
                    <div
                      key={w.id}
                      className="bg-[#1a0e42]/80 border-2 border-purple-400/30 rounded-xl p-2 flex flex-col items-center justify-between text-center min-h-[56px] shadow-sm"
                    >
                      <span className="text-xs font-black text-slate-200">W{idx + 1}</span>
                      <span className="text-xs font-black text-amber-400 mt-1">
                        {res != null && res > 0 ? `${res}★` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="w-full border-t border-white/15 my-2.5 shrink-0" />

            <div className="w-full flex items-start gap-4 mb-4 shrink-0">
              <div className="w-14 h-14 rounded-full bg-[#1e0e4a] border-2 border-cyan-400 flex items-center justify-center text-3xl shadow-lg shrink-0 mt-1">
                🤖
              </div>

              <div className="flex-1 flex flex-col text-left">
                <h3 className="font-display font-black text-base sm:text-lg text-white mb-1.5 leading-tight">
                  What did you learn about guess and check and equations? Explain it to Zara &amp; Robo with an example!
                </h3>

                <div className="w-full bg-[#0e0626] border-2 border-purple-400/40 rounded-2xl p-3.5 flex flex-col relative shadow-inner">
                  <textarea
                    rows="3"
                    value={reflectionText}
                    onChange={e => setReflectionText(e.target.value)}
                    placeholder="Dear Robo, guess and check works when we..."
                    className="w-full bg-transparent text-sm sm:text-base font-extrabold text-white placeholder-slate-400 outline-none resize-none font-sans"
                  />
                  <div className="text-xs font-black text-slate-300 text-right mt-1">
                    {charCount} / {minLength} min chars
                  </div>
                </div>
              </div>
            </div>

            <button
              disabled={charCount < minLength}
              onClick={handleSubmit}
              className="btn-gold font-display font-black text-base sm:text-lg px-9 py-3 rounded-full shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              Complete Lesson! 🎉
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CelebrationScreen({ xp, stars, muted, onRestart }) {
  useEffect(() => {
    narrate(AUDIO_MAP.fb_reflect, !muted);
    try {
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
    } catch (e) {}
    return () => stopNarration();
  }, [muted]);

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden select-none z-20 bg-[#0c0424]">
      <BgSymbols />

      <div className="w-full max-w-md glass-card flex flex-col items-center text-center fade-in-up z-30 my-auto py-6 px-6 border-2 border-amber-400/50 bg-[#160a36]/95">
        <span className="text-5xl mb-2 animate-bounce">🎓🏆</span>

        <div className="bg-[#1c0d38] border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1 rounded-full mb-2">
          Grade 7 Math Mastered!
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
          Guess, Check &amp; Equations Quest Complete!
        </h1>

        <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-relaxed font-semibold">
          Congratulations! You've mastered guess and check, trial and improvement, and solving equations by balancing both sides!
        </p>

        <div className="w-full bg-[#14082c] border border-white/10 rounded-2xl p-4 flex justify-around items-center mb-5">
          <div className="flex flex-col items-center">
            <span className="text-amber-400 font-display font-black text-xl">{xp} XP</span>
            <span className="text-slate-400 text-xs">Total Score</span>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex flex-col items-center">
            <span className="text-amber-300 font-display font-black text-xl">{stars} ⭐</span>
            <span className="text-slate-400 text-xs">Stars Earned</span>
          </div>
        </div>

        <button
          onClick={() => {
            playClickSound();
            onRestart();
          }}
          className="btn-gold text-sm px-8 py-3"
        >
          🔄 Play Module Again
        </button>
      </div>
    </div>
  );
}
