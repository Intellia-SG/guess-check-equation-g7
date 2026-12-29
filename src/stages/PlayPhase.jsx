import React, { useState, useEffect, useRef } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { PLAY_WORLDS, makeQuestion } from '../mathData.js';
import { EquationDiagram } from '../components/EquationDiagram.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration, playClickSound, playCorrectChime } from '../audio.js';

const CORRECT_LINES = ['fb_correct_1', 'fb_correct_2', 'fb_correct_3'];
const WRONG_LINES = ['fb_wrong_1', 'fb_wrong_2'];
const pickLine = keys => AUDIO_MAP[keys[Math.floor(Math.random() * keys.length)]];

/* =========================================================================
   PLAY WORLD SELECT GRID (Renamed from Practice → Play)
   ========================================================================= */
export function PlayWorldSelect({ muted, worldResults, onPlay, onGoReflect }) {
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const allWorldsCompleted = worldResults.length === 10 && worldResults.every(r => r != null && r > 0);

  useEffect(() => {
    narrate(AUDIO_MAP.story_2, !muted);
    return () => stopNarration();
  }, [muted]);

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <BgSymbols />

      <div className="w-full max-w-6xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-4 px-5 sm:px-7 overflow-hidden bg-[#160b38]/95 border-2 border-purple-400/40">
        <div className="phase-band phase-band--play mb-2 shrink-0" />

        <div className="w-full flex items-center justify-between gap-2 flex-wrap mb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl sm:text-4xl">🎮</span>
            <div className="text-left">
              <h2 className="text-section-heading text-emerald-200 text-xl sm:text-2xl font-black">
                Guess &amp; Check Play Worlds
              </h2>
              <span className="text-xs sm:text-sm font-extrabold text-emerald-300">
                10 Themed Worlds · Need 4/10 Correct (1★) to Unlock Next World
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="bg-[#14082c]/90 border-2 border-emerald-400/40 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-lg">
              <span className="text-amber-400 text-base">⭐</span>
              <span className="font-display font-black text-white text-sm sm:text-base">
                {totalStars} / 30
              </span>
            </div>

            {allWorldsCompleted && (
              <button
                onClick={() => {
                  playClickSound();
                  onGoReflect();
                }}
                className="btn-gold text-xs sm:text-sm font-black px-5 py-2 shadow-lg cursor-pointer animate-bounce"
              >
                Go to Reflect 📝
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-3.5 w-full my-auto flex-1 min-h-0 overflow-y-auto p-1">
          {PLAY_WORLDS.map((w, idx) => {
            const isUnlocked = idx === 0 || (worldResults[idx - 1] != null && worldResults[idx - 1] > 0);
            const stars = worldResults[idx];

            return (
              <button
                key={w.id}
                disabled={!isUnlocked}
                onClick={() => {
                  if (isUnlocked) {
                    playClickSound();
                    onPlay(idx);
                  }
                }}
                className={`p-3 sm:p-3.5 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all duration-300 min-h-[130px] sm:min-h-[150px] ${
                  isUnlocked
                    ? 'bg-[#14082c]/95 border-emerald-400/50 hover:border-emerald-300 hover:scale-[1.03] cursor-pointer shadow-xl'
                    : 'bg-[#100724]/40 border-white/10 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[11px] font-black text-slate-300">
                  <span className="bg-white/10 px-2 py-0.5 rounded-md">W{idx + 1}</span>
                  <span className="text-emerald-300 font-mono font-bold">{w.range}</span>
                </div>

                <span className="text-3xl sm:text-5xl my-1 drop-shadow-md">{isUnlocked ? w.icon : '🔒'}</span>

                <span className="font-display font-black text-white text-sm sm:text-base leading-tight line-clamp-1">
                  {w.name}
                </span>

                <div className="mt-1">
                  {isUnlocked ? (
                    stars != null && stars > 0 ? (
                      <span className="text-amber-400 text-sm sm:text-base tracking-widest font-black">
                        {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
                      </span>
                    ) : (
                      <span className="text-emerald-400 text-xs sm:text-sm font-black">Play →</span>
                    )
                  ) : (
                    <span className="text-slate-400 text-[11px] font-extrabold">Locked (Need 1★ in W{idx})</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   PLAY QUIZ COMPONENT — Explicit Next button + Hint support + Alice Narration
   ========================================================================= */
export function PlayQuiz({ worldIndex, muted, addXp, onStreak, onFinish }) {
  const world = PLAY_WORLDS[worldIndex];
  const [qIndex, setQIndex] = useState(0);
  const [qData, setQData] = useState(() => makeQuestion(worldIndex));
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [popupState, setPopupState] = useState(null);
  const [isGameOver, setIsGameOver] = useState(false);

  const nextActionRef = useRef(null);

  useEffect(() => {
    const q = makeQuestion(worldIndex);
    setQData(q);
    setSelectedIdx(null);
    setShowHint(false);
    setPopupState(null);
  }, [qIndex, worldIndex]);

  useEffect(() => () => stopNarration(), []);

  const restartQuiz = () => {
    playClickSound();
    setQIndex(0);
    setLives(3);
    setStreak(0);
    setCorrectCount(0);
    setSelectedIdx(null);
    setShowHint(false);
    setPopupState(null);
    setIsGameOver(false);
    const q = makeQuestion(worldIndex);
    setQData(q);
  };

  const handleOptionClick = idx => {
    if (selectedIdx != null || isGameOver || popupState != null) return;
    playClickSound();
    setSelectedIdx(idx);

    const isCorrect = idx === qData.correctIndex;
    let nextLives = lives;
    let nextCorrect = correctCount;

    if (isCorrect) {
      nextCorrect = correctCount + 1;
      setCorrectCount(nextCorrect);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (onStreak) onStreak(nextStreak);
      addXp(10);
      playCorrectChime();
      if (!muted) narrate(pickLine(CORRECT_LINES), true);
      setPopupState({
        type: 'correct',
        title: 'Correct! 🎉',
        text: qData.explanation,
        nextLives,
        nextCorrect
      });
    } else {
      nextLives = lives - 1;
      setLives(nextLives);
      setStreak(0);
      if (!muted) narrate(pickLine(WRONG_LINES), true);
      setPopupState({
        type: 'incorrect',
        title: 'Not quite!',
        text: `Solution: ${qData.explanation}`,
        nextLives,
        nextCorrect
      });
    }
  };

  const handleContinue = () => {
    if (!popupState) return;
    playClickSound();
    const { nextLives, nextCorrect } = popupState;
    setPopupState(null);

    if (nextLives <= 0) {
      setIsGameOver(true);
      return;
    }

    if (qIndex < 9) {
      setQIndex(i => i + 1);
    } else {
      let stars = 0;
      if (nextCorrect >= 8) stars = 3;
      else if (nextCorrect >= 6) stars = 2;
      else if (nextCorrect >= 4) stars = 1;
      if (!muted && stars > 0) narrate(AUDIO_MAP.fb_solved, true);
      onFinish(worldIndex, stars);
    }
  };

  nextActionRef.current = handleContinue;

  useEffect(() => {
    const onKey = e => {
      if (popupState && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextActionRef.current?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [popupState]);

  const progressPercent = Math.round(((qIndex + 1) / 10) * 100);

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Feedback Pop-up Overlay with Explicit Next Button */}
      {popupState && !isGameOver && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 fade-in-up">
          <div className={`w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col items-center text-center border-4 border-white/25 transition-all duration-300 ${
            popupState.type === 'correct'
              ? 'bg-gradient-to-b from-emerald-500 via-green-600 to-emerald-700 text-white shadow-[0_0_50px_rgba(52,211,153,0.7)]'
              : 'bg-gradient-to-b from-rose-500 via-red-600 to-rose-700 text-white shadow-[0_0_50px_rgba(244,63,94,0.7)]'
          }`}>
            <span className="text-6xl sm:text-7xl mb-2 drop-shadow-lg animate-bounce">
              {popupState.type === 'correct' ? '🎉' : '💡'}
            </span>
            <h3 className="font-display font-black text-2xl sm:text-3xl text-white mb-2 leading-tight">
              {popupState.title}
            </h3>
            <p className="font-extrabold text-sm sm:text-base text-slate-100 leading-relaxed mb-5">
              {popupState.text}
            </p>
            <button
              onClick={handleContinue}
              className="btn-gold text-sm sm:text-base font-black px-8 py-2.5 rounded-full shadow-xl hover:scale-105 transition cursor-pointer"
            >
              {popupState.nextLives <= 0
                ? 'See Results'
                : qIndex < 9
                ? 'Next Question →'
                : 'Finish World ✓'}
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-4xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] flex flex-col items-center text-center fade-in-up z-20 my-auto overflow-hidden">
        <div className="w-full flex items-center justify-between mb-2 shrink-0">
          <button
            onClick={() => {
              playClickSound();
              onFinish(worldIndex, null);
            }}
            className="bg-[#1c0e3a]/90 hover:bg-[#2e175c] border border-purple-400/40 text-slate-200 font-display font-black text-xs sm:text-sm px-4 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-md transition"
          >
            <span>← Play Worlds</span>
          </button>

          {!isGameOver && (
            <button
              onClick={() => {
                playClickSound();
                setShowHint(h => !h);
              }}
              className="bg-amber-950/80 hover:bg-amber-900 border border-amber-400/50 text-amber-300 font-display font-black text-xs sm:text-sm px-4 py-1.5 rounded-full cursor-pointer shadow-md transition"
            >
              💡 {showHint ? 'Hide Hint' : 'Need a Hint?'}
            </button>
          )}
        </div>

        <div className="w-full bg-[#150a36]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center relative overflow-y-auto overflow-x-hidden flex-1 min-h-0">
          <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 text-white font-display font-black text-base sm:text-lg px-6 py-1.5 rounded-full shadow-[0_0_22px_rgba(244,63,94,0.7)] mb-3 flex items-center gap-2 shrink-0">
            <span>{world.icon}</span>
            <span>{world.name}</span>
          </div>

          <div className="w-full flex items-center justify-between px-2 sm:px-8 mb-2 shrink-0">
            <div className="bg-[#10072a] border border-purple-400/30 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-inner">
              <span className="text-amber-400 text-sm">⭐</span>
              <span className="font-display font-black text-white text-sm">{correctCount * 10}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map(h => (
                <span key={h} className="text-xl sm:text-2xl drop-shadow-[0_0_12px_rgba(239,68,68,0.75)]">
                  {h <= lives ? '❤️' : '🖤'}
                </span>
              ))}
            </div>

            <div className="bg-[#10072a] border border-purple-400/30 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-inner">
              <span className="text-amber-400 text-sm">🔥</span>
              <span className="font-display font-black text-amber-300 text-sm">{streak}x</span>
            </div>
          </div>

          <div className="w-full flex items-center justify-between text-xs font-display font-black text-slate-300 px-1 mb-1 shrink-0">
            <span>Question {qIndex + 1}/10</span>
            <span>{progressPercent}%</span>
          </div>

          <div className="w-full h-2 bg-purple-950/80 rounded-full mb-4 overflow-hidden border border-purple-500/20 shrink-0">
            <div
              className="h-full bg-cyan-400 rounded-full transition-all duration-300 shadow-[0_0_14px_rgba(56,189,248,0.85)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {isGameOver ? (
            <div className="w-full my-auto flex flex-col items-center justify-center gap-4 py-6 shrink-0 fade-in-up">
              <span className="text-6xl drop-shadow-lg">🥺</span>
              <h3 className="font-display font-black text-rose-400 text-2xl sm:text-3xl">Out of Hearts!</h3>
              <p className="font-extrabold text-slate-200 text-sm sm:text-base max-w-lg text-center leading-relaxed">
                Robo says: "No worries! Use the hints and try again to master {world.name}!"
              </p>
              <div className="flex items-center gap-4 mt-2">
                <button
                  onClick={restartQuiz}
                  className="btn-gold font-display font-black text-sm sm:text-base px-6 py-2.5 rounded-full flex items-center gap-2 shadow-lg cursor-pointer hover:scale-105 transition"
                >
                  <span>🔁</span>
                  <span>Retry World</span>
                </button>
                <button
                  onClick={() => {
                    playClickSound();
                    onFinish(worldIndex, null);
                  }}
                  className="bg-[#1c0d3a] hover:bg-[#2e175c] border border-purple-400/40 text-slate-200 font-display font-black text-sm sm:text-base px-6 py-2.5 rounded-full flex items-center gap-2 shadow-md cursor-pointer transition"
                >
                  <span>🚪</span>
                  <span>Back to Worlds</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-3 flex-1 min-h-0">
              <div className="w-full bg-[#0c0520] border-2 border-purple-400/30 rounded-3xl p-4 sm:p-5 flex flex-col items-center relative shadow-inner mt-2">
                <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-display font-black text-xs px-5 py-1 rounded-full shadow-[0_0_18px_rgba(250,204,21,0.7)] absolute -top-3.5 tracking-wider uppercase">
                  ✦ CHECK RULE
                </div>

                <div className="my-1 shrink-0">
                  <EquationDiagram diagramData={qData.diagramData} size={155} />
                </div>

                <p className="font-display font-black text-white text-lg sm:text-xl max-w-3xl text-center leading-snug mt-1">
                  {qData.prompt}
                </p>
              </div>

              {showHint && qData.hint && (
                <div className="w-full bg-amber-950/80 border border-amber-400/50 rounded-xl px-4 py-2 text-left text-xs sm:text-sm font-bold text-amber-200 fade-in-up">
                  💡 <strong>Hint:</strong> {qData.hint}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-1">
                {qData.options.map((opt, idx) => {
                  let btnStyle = 'bg-[#14082e]/95 border-2 border-purple-400/30 text-white hover:border-cyan-400 hover:bg-[#1f0f45]';
                  if (selectedIdx != null) {
                    if (idx === qData.correctIndex) {
                      btnStyle = 'bg-emerald-600 text-white border-2 border-emerald-300 font-black shadow-[0_0_20px_rgba(52,211,153,0.65)] scale-[1.02]';
                    } else if (idx === selectedIdx) {
                      btnStyle = 'bg-rose-600 text-white border-2 border-rose-300 font-black animate-shake';
                    } else {
                      btnStyle = 'bg-[#100724]/40 border-2 border-white/10 text-slate-400 opacity-40';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={selectedIdx != null}
                      onClick={() => handleOptionClick(idx)}
                      className={`py-3.5 sm:py-4 px-5 rounded-2xl font-display font-black text-base sm:text-lg transition-all duration-200 cursor-pointer text-center shadow-lg ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
