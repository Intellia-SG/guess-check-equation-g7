import React, { useState, useEffect, useMemo } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { BalanceScale } from '../components/BalanceScale.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration, playClickSound, playCorrectChime } from '../audio.js';

/* =========================================================================
   SIMULATION LAB — 3 Stations (A, B, C) aligned 1-to-1 with Story A, B, C
   - Real-world inspired, rich in fine details, solvable by Grade 5–7 learners
   - Uses ONLY genuine Alice ElevenLabs audio assets
   ========================================================================= */

const STATIONS = [
  {
    id: 0,
    letter: 'A',
    icon: '🎟️',
    name: 'Station A: Movie Night Booth',
    sub: 'Guess, check & swap tickets to hit $59',
    audioKey: 'sim_1_3'
  },
  {
    id: 1,
    letter: 'B',
    icon: '⚖️',
    name: 'Station B: Science Fair Scale',
    sub: 'Weigh mystery parcels (3x + 5 = 32) & squeeze zones',
    audioKey: 'sim_1_2'
  },
  {
    id: 2,
    letter: 'C',
    icon: '🪙',
    name: 'Station C: Eco-Club Coin Jar',
    sub: 'Model 15 coins (5¢ & 10¢) worth 105¢',
    audioKey: 'sim_3_1'
  }
];

const VERDICT_STYLE = {
  low: { text: '▼ Too Low', cls: 'text-sky-300 bg-sky-500/15 border-sky-400/50' },
  high: { text: '▲ Too High', cls: 'text-rose-300 bg-rose-500/15 border-rose-400/50' },
  ok: { text: '✓ Exact!', cls: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/60' }
};

const verdictOf = (val, target) => (val < target ? 'low' : val > target ? 'high' : 'ok');

/* =========================================================================
   STATION A — MOVIE NIGHT TICKET BOOTH (10 tickets, Adult $8, Child $5, $59)
   ========================================================================= */
function TicketBoothStation({ muted, onComplete }) {
  const N = 10, ADULT_PRICE = 8, CHILD_PRICE = 5, TARGET = 59;
  const [tickets, setTickets] = useState(() => Array.from({ length: N }, (_, i) => i < 5));
  const [rows, setRows] = useState([]);
  const [quizAns, setQuizAns] = useState(null);
  const [completed, setCompleted] = useState(false);

  const adults = tickets.filter(Boolean).length;
  const children = N - adults;
  const liveTotal = adults * ADULT_PRICE + children * CHILD_PRICE;
  const liveDiff = liveTotal - TARGET;
  const foundTarget = rows.some(r => r.verdict === 'ok');

  const toggleTicket = idx => {
    if (completed) return;
    playClickSound();
    setTickets(prev => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const setAdultCount = count => {
    if (completed) return;
    playClickSound();
    const clamped = Math.max(0, Math.min(N, count));
    setTickets(Array.from({ length: N }, (_, i) => i < clamped));
  };

  const logGuess = () => {
    playClickSound();
    const verdict = verdictOf(liveTotal, TARGET);
    setRows(prev => [...prev, { adults, children, total: liveTotal, verdict }]);
    if (verdict === 'ok') {
      playCorrectChime();
      if (!muted) narrate(AUDIO_MAP.fb_solved, true);
    } else {
      if (!muted) narrate(verdict === 'low' ? AUDIO_MAP.fb_too_low : AUDIO_MAP.fb_too_high, true);
    }
  };

  const answerQuickCheck = isCorrect => {
    playClickSound();
    setQuizAns(isCorrect);
    if (isCorrect) {
      playCorrectChime();
      setCompleted(true);
      if (!muted) narrate(AUDIO_MAP.fb_correct_3, true);
      onComplete();
    } else {
      if (!muted) narrate(AUDIO_MAP.fb_wrong_1, true);
    }
  };

  const pct = Math.max(0, Math.min(100, ((liveTotal - 50) / 30) * 100));
  const targetPct = ((TARGET - 50) / 30) * 100;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto pr-0.5">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 shrink-0">
        <div className="sm:col-span-5 relative rounded-2xl overflow-hidden border-2 border-amber-400/40 bg-[#0b041c] h-32 sm:h-36 shadow-lg">
          <img
            src="/assets/images/sim_a_booth.jpg"
            alt="School Movie Night Ticket Booth: Adult $8, Child $5, Target $59"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-1.5 left-1.5 right-1.5 bg-black/75 backdrop-blur-sm rounded-lg px-2 py-0.5 flex items-center justify-between text-[10px] font-black border border-white/15">
            <span className="text-amber-300">🎟️ 10 Tickets Sold</span>
            <span className="text-cyan-300">Goal: ${TARGET}</span>
          </div>
        </div>

        <div className="sm:col-span-7 bg-[#100728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between border-b border-white/10 pb-1">
            <span className="font-display font-black text-xs sm:text-sm text-cyan-300">
              🧾 Live Booth Register (Click tickets below!)
            </span>
            <span className="text-[11px] font-mono font-black bg-amber-400/15 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full">
              Target: ${TARGET}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center my-1">
            <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl p-1.5">
              <span className="text-[10px] text-amber-200 font-bold block">Adults ($8)</span>
              <span className="font-display font-black text-sm sm:text-base text-amber-300">
                {adults} × $8 = ${adults * ADULT_PRICE}
              </span>
            </div>
            <div className="bg-sky-500/10 border border-sky-400/30 rounded-xl p-1.5">
              <span className="text-[10px] text-sky-200 font-bold block">Children ($5)</span>
              <span className="font-display font-black text-sm sm:text-base text-sky-300">
                {children} × $5 = ${children * CHILD_PRICE}
              </span>
            </div>
            <div className={`border rounded-xl p-1.5 ${
              liveDiff === 0
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-white/5 border-white/20 text-white'
            }`}>
              <span className="text-[10px] font-bold block">Live Total</span>
              <span className="font-display font-black text-sm sm:text-base">
                ${liveTotal} {liveDiff === 0 ? '✓' : liveDiff < 0 ? `(${liveDiff})` : `(+${liveDiff})`}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="relative w-full h-3.5 rounded-full bg-white/10 border border-white/15 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  liveDiff === 0 ? 'bg-emerald-400' : liveDiff < 0 ? 'bg-sky-400' : 'bg-rose-400'
                }`}
                style={{ width: `${pct}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-1 bg-amber-300 shadow-[0_0_8px_#facc15]"
                style={{ left: `${targetPct}%` }}
                title="Target: $59"
              />
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-400">
              <span>$50 (All Kids)</span>
              <span className="text-amber-300">▲ $59 Target</span>
              <span>$80 (All Adults)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 shrink-0">
        <div className="md:col-span-7 bg-[#100728]/95 border border-cyan-400/30 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between flex-wrap gap-1">
            <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
              Step 1 · Click any ticket to swap Adult ($8) ↔ Child ($5)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setAdultCount(adults - 1)}
                disabled={adults <= 0 || completed}
                className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer disabled:opacity-30"
              >−</button>
              <span className="text-xs font-black text-white">{adults} Adults</span>
              <button
                onClick={() => setAdultCount(adults + 1)}
                disabled={adults >= N || completed}
                className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer disabled:opacity-30"
              >+</button>
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
            {tickets.map((isAdult, i) => (
              <button
                key={i}
                onClick={() => toggleTicket(i)}
                disabled={completed}
                title={`Ticket #${i + 1}: Click to switch between Adult ($8) and Child ($5)`}
                className={`h-12 rounded-xl border-2 flex flex-col items-center justify-center font-display font-black transition-all duration-200 cursor-pointer ${
                  isAdult
                    ? 'bg-amber-400 border-amber-200 text-slate-950 -translate-y-0.5 shadow-md hover:brightness-105'
                    : 'bg-sky-600/85 border-sky-300 text-white hover:bg-sky-500'
                }`}
              >
                <span className="text-sm leading-none">{isAdult ? '🎟️' : '🎫'}</span>
                <span className="text-[11px] font-black leading-tight mt-0.5">{isAdult ? '$8' : '$5'}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-[11px] font-bold text-slate-200 flex-1 leading-tight">
              {liveDiff === 0
                ? '🎯 Spot on! Click "Check & Log Guess" to lock in $59!'
                : liveDiff < 0
                ? `💡 $${TARGET - liveTotal} too low! Each Child → Adult swap adds $3.`
                : `💡 $${liveTotal - TARGET} too high! Each Adult → Child swap subtracts $3.`}
            </p>
            <button
              onClick={logGuess}
              disabled={foundTarget}
              className="btn-gold text-xs sm:text-sm font-black px-4 py-1.5 rounded-full shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40"
            >
              Check &amp; Log Guess ✔
            </button>
          </div>
        </div>

        <div className="md:col-span-5 bg-[#100728]/95 border border-cyan-400/30 rounded-2xl p-2.5 flex flex-col">
          <span className="font-display text-amber-300 text-xs tracking-wider uppercase mb-1">
            Guess &amp; Check Log
          </span>
          <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-black text-slate-400 border-b border-white/10 pb-1 mb-1">
            <span>Adults</span><span>Kids</span><span>Total</span><span>Verdict</span>
          </div>
          <div className="flex-1 min-h-[72px] max-h-[104px] overflow-y-auto flex flex-col gap-1">
            {rows.length === 0 && (
              <span className="text-slate-500 text-xs font-bold text-center my-auto">
                Click tickets, then press Check…
              </span>
            )}
            {rows.slice(-4).map((r, i) => (
              <div key={i} className="grid grid-cols-4 gap-1 items-center text-center fade-in-up">
                <span className="font-display text-white text-xs">{r.adults}</span>
                <span className="font-display text-slate-300 text-xs">{r.children}</span>
                <span className="font-display text-cyan-200 text-xs">${r.total}</span>
                <span className={`text-[10px] font-black rounded-full border px-1.5 py-0.5 ${VERDICT_STYLE[r.verdict].cls}`}>
                  {VERDICT_STYLE[r.verdict].text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`bg-[#100728]/95 border rounded-2xl p-2.5 shrink-0 flex flex-col gap-1.5 ${
        foundTarget ? 'border-emerald-400/50' : 'border-purple-400/25 opacity-80'
      }`}>
        <div className="flex items-center justify-between">
          <span className="font-display font-extrabold text-xs sm:text-sm text-amber-300">
            Step 2 · Quick Check: When 1 Child ticket ($5) swaps for 1 Adult ticket ($8), how does the total change?
          </span>
          {completed && (
            <span className="text-xs font-black text-emerald-300 bg-emerald-950/90 border border-emerald-400/60 px-2.5 py-0.5 rounded-full">
              ✓ Station A Complete!
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            disabled={!foundTarget || completed}
            onClick={() => answerQuickCheck(true)}
            className={`p-2 rounded-xl border text-left text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed ${
              quizAns === true
                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 ring-2 ring-emerald-400'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200 disabled:opacity-45'
            }`}
          >
            <span className="text-emerald-300 font-black block">+$3 each swap ✓</span>
            <span className="text-[11px] text-slate-300">Because $8 − $5 = $3 more per ticket swapped!</span>
          </button>
          <button
            disabled={!foundTarget || completed}
            onClick={() => answerQuickCheck(false)}
            className={`p-2 rounded-xl border text-left text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed ${
              quizAns === false
                ? 'bg-rose-950/90 border-rose-400 text-rose-200 ring-2 ring-rose-400'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200 disabled:opacity-45'
            }`}
          >
            <span className="text-rose-300 font-black block">+$8 each swap</span>
            <span className="text-[11px] text-slate-300">It adds the full adult price without removing a child.</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION B — SCIENCE FAIR PARCEL SCALE (3x + 5 = 32, clickable brass tiles)
   Aligned with Story B (slide5.png) and Alice sim_1_2.mp3
   ========================================================================= */
function ParcelScaleStation({ muted, onComplete }) {
  const TARGET = 32, MAXV = 45;
  const TILES = Array.from({ length: 12 }, (_, i) => i + 1);
  const [selectedGuess, setSelectedGuess] = useState(5);
  const [checkedGuess, setCheckedGuess] = useState(null);
  const [tested, setTested] = useState({});
  const [out, setOut] = useState({});
  const [winner, setWinner] = useState(null);
  const [quizAns, setQuizAns] = useState(null);
  const [completed, setCompleted] = useState(false);

  const openTiles = TILES.filter(n => !out[n] && tested[n] === undefined);
  const lo = openTiles.length ? Math.min(...openTiles) : 9;
  const hi = openTiles.length ? Math.max(...openTiles) : 9;

  const activeGuess = checkedGuess ?? selectedGuess;
  const leftVal = checkedGuess != null ? 3 * checkedGuess + 5 : null;
  const diff = leftVal != null ? leftVal - TARGET : null;

  const runCheck = (valToTest = selectedGuess) => {
    if (winner || out[valToTest]) return;
    playClickSound();
    setSelectedGuess(valToTest);
    setCheckedGuess(valToTest);
    const val = 3 * valToTest + 5;
    const v = verdictOf(val, TARGET);
    setTested(prev => ({ ...prev, [valToTest]: val }));

    if (v === 'ok') {
      setWinner(valToTest);
      playCorrectChime();
      if (!muted) narrate(AUDIO_MAP.fb_balanced, true);
      return;
    }

    setOut(prev => {
      const next = { ...prev };
      TILES.forEach(t => {
        if (v === 'low' && t <= valToTest) next[t] = true;
        if (v === 'high' && t >= valToTest) next[t] = true;
      });
      return next;
    });

    if (!muted) narrate(v === 'low' ? AUDIO_MAP.fb_too_low : AUDIO_MAP.fb_too_high, true);
  };

  const answerCheck = isCorrect => {
    playClickSound();
    setQuizAns(isCorrect);
    if (isCorrect) {
      playCorrectChime();
      setCompleted(true);
      if (!muted) narrate(AUDIO_MAP.fb_solved, true);
      onComplete();
    } else {
      if (!muted) narrate(AUDIO_MAP.fb_wrong_2, true);
    }
  };

  const pct = v => `${Math.max(0, Math.min(100, (v / MAXV) * 100))}%`;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto pr-0.5">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center shrink-0">
        <div className="sm:col-span-5 relative rounded-2xl overflow-hidden border-2 border-purple-400/40 bg-[#0b041c] h-36 sm:h-40 shadow-lg">
          <img
            src="/assets/images/sim_b_science.jpg"
            alt="Science Fair Parcel Weighing Station with mystery x boxes and brass weights"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-1.5 left-1.5 right-1.5 bg-black/80 backdrop-blur-sm rounded-lg px-2.5 py-1 flex items-center justify-between text-[11px] font-black border border-white/15">
            <span className="text-amber-300">📦 3x + 5 = 32</span>
            <span className="text-cyan-300">Find parcel weight x</span>
          </div>
        </div>

        <div className="sm:col-span-7 bg-[#100728]/95 border border-cyan-400/30 rounded-2xl p-2 flex flex-col items-center justify-center shadow-md">
          <BalanceScale
            size={225}
            leftText={checkedGuess != null ? `3(${checkedGuess}) + 5 = ${leftVal}` : '3x + 5'}
            rightText="32 kg"
            diff={diff}
            left={{
              bags: [
                checkedGuess != null ? `x=${checkedGuess}` : 'x',
                checkedGuess != null ? `x=${checkedGuess}` : 'x',
                checkedGuess != null ? `x=${checkedGuess}` : 'x'
              ],
              marbles: 5
            }}
            right={{ marbles: 16 }}
          />
          {/* Hot & Cold Meter */}
          <div className="w-full max-w-md px-2 mt-0.5">
            <div className="relative h-4 rounded-full border border-white/20 bg-gradient-to-r from-sky-500 via-violet-500 to-rose-500">
              <div className="absolute top-0 bottom-0 w-1 bg-amber-300 shadow-[0_0_8px_#facc15]" style={{ left: pct(TARGET) }} />
              {leftVal != null && (
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-white bg-slate-950 text-[9px] font-black flex items-center justify-center shadow"
                  style={{ left: pct(leftVal) }}
                >
                  {leftVal}
                </div>
              )}
            </div>
            <p className="text-[11px] font-extrabold text-center mt-1 leading-tight">
              {checkedGuess == null && <span className="text-slate-300">Pick a brass weight tile (or slide x) and press Check!</span>}
              {checkedGuess != null && diff < 0 && <span className="text-sky-300">⬆ Too light! 3({checkedGuess}) + 5 = {leftVal} kg ({TARGET - leftVal} short of 32). Tiles 1–{checkedGuess} crossed out!</span>}
              {checkedGuess != null && diff > 0 && <span className="text-rose-300">⬇ Too heavy! 3({checkedGuess}) + 5 = {leftVal} kg ({leftVal - TARGET} over 32). Tiles {checkedGuess}–12 crossed out!</span>}
              {winner != null && <span className="text-emerald-300">🎉 Balanced! 3({winner}) + 5 = 32 kg, so x = {winner} kg!</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Clickable Brass Weight Tiles 1..12 */}
      <div className="bg-[#100728]/95 border border-cyan-400/30 rounded-2xl p-2.5 flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
            Step 1 · Tap any brass weight tile (1–12 kg) to test 3x + 5 = 32
          </span>
          <span className="text-xs font-extrabold text-cyan-300 bg-cyan-500/10 border border-cyan-400/30 px-2.5 py-0.5 rounded-full">
            {winner ? `Solved: x = ${winner} kg` : openTiles.length === 1 ? `Only ${lo} kg left!` : `Zone Left: ${lo}–${hi} kg`}
          </span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {TILES.map(n => {
            const isWin = winner === n;
            const isOut = !!out[n];
            return (
              <button
                key={n}
                disabled={isOut || !!winner}
                onClick={() => runCheck(n)}
                className={`h-11 rounded-xl border-2 flex flex-col items-center justify-center font-display font-black transition-all duration-200 ${
                  isWin
                    ? 'bg-emerald-500 border-emerald-200 text-white scale-105 shadow-[0_0_18px_rgba(52,211,153,0.9)]'
                    : isOut
                    ? 'bg-[#0b041c]/60 border-white/10 text-slate-500 opacity-40 cursor-not-allowed'
                    : activeGuess === n
                    ? 'bg-[#3b2590] border-cyan-300 text-white shadow-md cursor-pointer'
                    : 'bg-[#2a1a63] border-amber-400/60 text-amber-200 hover:bg-[#3b2590] hover:scale-105 cursor-pointer shadow-md'
                }`}
              >
                <span className="text-sm leading-none">{isOut && tested[n] === undefined ? '✖' : `${n}`}</span>
                <span className="text-[9px] font-bold text-slate-200 mt-0.5">
                  {tested[n] !== undefined ? `${tested[n]}kg` : 'kg'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2 Quick Zone Logic Check */}
      <div className={`bg-[#100728]/95 border rounded-2xl p-2.5 shrink-0 flex flex-col gap-1.5 ${
        winner ? 'border-emerald-400/50' : 'border-purple-400/25 opacity-80'
      }`}>
        <div className="flex items-center justify-between">
          <span className="font-display font-extrabold text-xs sm:text-sm text-amber-300">
            Step 2 · Zone Logic: If testing x = 10 gives 35 kg (too heavy for 32 kg), what can we cross out?
          </span>
          {completed && (
            <span className="text-xs font-black text-emerald-300 bg-emerald-950/90 border border-emerald-400/60 px-2.5 py-0.5 rounded-full">
              ✓ Station B Complete!
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            disabled={!winner || completed}
            onClick={() => answerCheck(true)}
            className={`p-2 rounded-xl border text-left text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed ${
              quizAns === true
                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 ring-2 ring-emerald-400'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200 disabled:opacity-45'
            }`}
          >
            <span className="text-emerald-300 font-black block">10 and every number bigger (10–12) ✓</span>
            <span className="text-[11px] text-slate-300">Bigger numbers would be even heavier than 35 kg!</span>
          </button>
          <button
            disabled={!winner || completed}
            onClick={() => answerCheck(false)}
            className={`p-2 rounded-xl border text-left text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed ${
              quizAns === false
                ? 'bg-rose-950/90 border-rose-400 text-rose-200 ring-2 ring-rose-400'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200 disabled:opacity-45'
            }`}
          >
            <span className="text-rose-300 font-black block">Only 10</span>
            <span className="text-[11px] text-slate-300">We still have to test 11 and 12 one by one.</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION C — ECO-CLUB CHARITY COIN JAR (15 coins of 5¢/10¢ = 105¢)
   Aligned with Story C & Alice sim_3_1.mp3 (15 coins, 5¢/10¢, 105¢ -> x = 6)
   ========================================================================= */
function CoinJarStation({ muted, onComplete }) {
  const N = 15, TARGET = 105, ANSWER = 6;
  const choices = useMemo(() => [
    { t: '10x + 5(15 − x) = 105', ok: true },
    { t: '10x + 5x = 105', ok: false },
    { t: '10x + 15 = 105', ok: false }
  ], []);

  const [pickedEq, setPickedEq] = useState(null);
  const [wrongEq, setWrongEq] = useState(null);
  const [coins, setCoins] = useState(() => Array.from({ length: N }, (_, i) => i < 4));
  const [answerIn, setAnswerIn] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [completed, setCompleted] = useState(false);

  const goldCount = coins.filter(Boolean).length;
  const silverCount = N - goldCount;
  const totalCents = goldCount * 10 + silverCount * 5;
  const diff = totalCents - TARGET;

  const chooseEq = c => {
    if (pickedEq) return;
    playClickSound();
    if (c.ok) {
      setPickedEq(c.t);
      setWrongEq(null);
      playCorrectChime();
      if (!muted) narrate(AUDIO_MAP.fb_correct_3, true);
    } else {
      setWrongEq(c.t);
      if (!muted) narrate(AUDIO_MAP.fb_wrong_2, true);
    }
  };

  const toggleCoin = idx => {
    if (!pickedEq || completed) return;
    playClickSound();
    setCoins(prev => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const setGoldCount = count => {
    if (!pickedEq || completed) return;
    playClickSound();
    const clamped = Math.max(0, Math.min(N, count));
    setCoins(Array.from({ length: N }, (_, i) => i < clamped));
  };

  const checkFinal = () => {
    playClickSound();
    const val = parseInt(answerIn, 10);
    if (Number.isNaN(val)) {
      setFeedback({ ok: false, text: 'Type a whole number for how many 10¢ coins are in the jar!' });
      return;
    }
    if (val === ANSWER) {
      setCompleted(true);
      setFeedback({ ok: true, text: '🎉 Verified! 6 × 10¢ (60¢) + 9 × 5¢ (45¢) = 105¢! Station C Complete!' });
      playCorrectChime();
      if (!muted) narrate(AUDIO_MAP.fb_solved, true);
      onComplete();
    } else {
      const testTotal = val * 10 + (N - val) * 5;
      setFeedback({
        ok: false,
        text: `Check ${val}: 10(${val}) + 5(${N - val}) = ${testTotal}¢ — ${testTotal < TARGET ? 'too low, try more 10¢ coins!' : 'too high, try fewer 10¢ coins!'}`
      });
      if (!muted) narrate(testTotal < TARGET ? AUDIO_MAP.fb_too_low : AUDIO_MAP.fb_too_high, true);
    }
  };

  return (
    <div className="w-full h-full grid grid-cols-1 md:grid-cols-12 gap-3 text-white select-none overflow-y-auto pr-0.5">
      <div className="md:col-span-5 bg-[#100728]/95 border border-amber-400/35 rounded-2xl p-3 flex flex-col items-center justify-between shadow-lg">
        <div className="w-full flex items-center justify-between">
          <span className="font-display font-black text-xs text-emerald-300">🌱 Zara's Charity Coin Jar</span>
          <span className="font-mono font-black text-xs text-amber-300 bg-amber-400/15 border border-amber-400/40 px-2 py-0.5 rounded-full">
            15 Coins · Goal: 105¢
          </span>
        </div>

        {/* Illustrated Glass Jar with 15 Clickable Coins (5×3 grid) */}
        <div className="relative w-full max-w-[260px] bg-gradient-to-b from-[#1e1145] to-[#12072b] border-2 border-indigo-300/40 rounded-3xl p-2.5 pt-4 my-1 shadow-inner flex flex-col items-center">
          <div className="w-36 h-3.5 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 rounded-t-lg border border-amber-200/70 -mt-5 mb-2 shadow-md" />

          <div className="grid grid-cols-5 gap-1.5 w-full justify-items-center py-1">
            {coins.map((isGold, idx) => (
              <button
                key={idx}
                disabled={!pickedEq || completed}
                onClick={() => toggleCoin(idx)}
                title={pickedEq ? `Coin #${idx + 1}: Click to flip between 10¢ Gold and 5¢ Silver` : 'Complete Step 1 first!'}
                className={`w-10 h-10 rounded-full border-2 font-display font-black text-[11px] flex items-center justify-center transition-all duration-200 shadow-md ${
                  !pickedEq
                    ? 'bg-slate-700/70 border-slate-500 text-slate-300 cursor-not-allowed'
                    : isGold
                    ? 'bg-gradient-to-br from-yellow-300 via-amber-400 to-amber-600 border-yellow-100 text-amber-950 hover:scale-110 cursor-pointer shadow-[0_0_10px_rgba(250,204,21,0.5)]'
                    : 'bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 border-white text-slate-900 hover:scale-110 cursor-pointer'
                }`}
              >
                {!pickedEq ? '?' : isGold ? '10¢' : '5¢'}
              </button>
            ))}
          </div>

          <div className="w-full mt-2 pt-1.5 border-t border-white/15 flex items-center justify-between text-[11px] font-extrabold">
            <span className="text-amber-300">{goldCount}×10¢ = {goldCount * 10}¢</span>
            <span className="text-slate-300">{silverCount}×5¢ = {silverCount * 5}¢</span>
          </div>
        </div>

        <div className={`w-full rounded-xl border px-2.5 py-1.5 text-center text-xs font-black ${
          diff === 0
            ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300'
            : diff < 0
            ? 'bg-sky-950/80 border-sky-400/50 text-sky-200'
            : 'bg-rose-950/80 border-rose-400/50 text-rose-200'
        }`}>
          Jar Total: {totalCents}¢ {diff === 0 ? '✓ Matches 105¢!' : diff < 0 ? `(Need +${TARGET - totalCents}¢ more)` : `(${totalCents - TARGET}¢ too high)`}
        </div>
      </div>

      <div className="md:col-span-7 flex flex-col justify-between gap-2 min-w-0">
        <div className="bg-[#100728]/95 border border-purple-400/30 rounded-2xl p-2.5 text-xs font-bold text-slate-200">
          <span className="text-amber-300 font-black uppercase tracking-wider text-[11px] block mb-0.5">
            Mystery Clues:
          </span>
          Zara's jar has <strong>15 coins</strong> (only <strong>10¢</strong> gold and <strong>5¢</strong> silver), worth <strong>105¢</strong> total. Let <strong>x</strong> = number of 10¢ coins.
        </div>

        {!pickedEq ? (
          <div className="bg-[#100728]/95 border border-cyan-400/30 rounded-2xl p-2.5 flex flex-col gap-1.5">
            <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
              Step 1 · Which equation models the 15 coins worth 105¢?
            </span>
            {choices.map(c => (
              <button
                key={c.t}
                onClick={() => chooseEq(c)}
                className={`text-left px-3.5 py-2 rounded-xl border-2 font-display font-black text-xs sm:text-sm cursor-pointer transition ${
                  wrongEq === c.t
                    ? 'bg-rose-950/80 border-rose-400/60 text-rose-200 animate-shake'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-cyan-400/60'
                }`}
              >
                {c.t}
              </button>
            ))}
            {wrongEq && (
              <p className="text-[11px] font-bold text-rose-200 bg-rose-950/70 border border-rose-400/40 rounded-lg px-2.5 py-1 fade-in-up">
                Hint: If x coins are 10¢, then the other (15 − x) coins must be 5¢!
              </p>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between bg-emerald-950/80 border-2 border-emerald-400/50 rounded-xl px-3 py-1.5 fade-in-up">
            <span className="text-emerald-300 font-black text-xs">✓ Step 1 Equation:</span>
            <span className="font-display font-black text-white text-sm">{pickedEq}</span>
          </div>
        )}

        {pickedEq && (
          <div className="flex flex-col gap-2 fade-in-up flex-1 justify-between">
            <div className="bg-[#100728]/95 border border-cyan-400/30 rounded-2xl p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
                  Step 2 · Click coins in the jar (or use − / +) to test x
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setGoldCount(goldCount - 1)}
                    disabled={goldCount <= 0 || completed}
                    className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer disabled:opacity-30"
                  >−</button>
                  <span className="text-xs font-black text-amber-300">x = {goldCount}</span>
                  <button
                    onClick={() => setGoldCount(goldCount + 1)}
                    disabled={goldCount >= N || completed}
                    className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer disabled:opacity-30"
                  >+</button>
                </div>
              </div>
              <p className="text-xs font-bold text-slate-200">
                Equation Check: <span className="font-mono text-cyan-300">10({goldCount}) + 5({silverCount}) = {totalCents}¢</span> {diff === 0 ? '✅' : diff < 0 ? '→ Too low!' : '→ Too high!'}
              </p>
            </div>

            <div className="bg-[#100728]/95 border border-cyan-400/30 rounded-2xl p-2.5 flex flex-col gap-1.5">
              <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
                Step 3 · Lock in how many 10¢ coins (x) are in the jar
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-black text-sm text-white">x =</span>
                <input
                  type="number"
                  min={0}
                  max={15}
                  value={answerIn}
                  disabled={completed}
                  onChange={e => setAnswerIn(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !completed && checkFinal()}
                  placeholder="?"
                  className="bg-[#0b041c] border-2 border-cyan-400/70 rounded-xl px-3 py-1.5 text-white font-display font-black text-base text-center outline-none focus:border-amber-400 w-24"
                />
                <span className="text-xs font-bold text-slate-300">coins (10¢)</span>
                <button
                  onClick={checkFinal}
                  disabled={completed}
                  className="btn-gold text-xs sm:text-sm font-black px-5 py-1.5 rounded-full shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40 ml-auto"
                >
                  {completed ? 'Completed ✓' : 'Verify Answer ✨'}
                </button>
              </div>
              {feedback && (
                <div className={`px-3 py-1.5 rounded-xl text-xs font-black fade-in-up ${
                  feedback.ok ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-400/60' : 'bg-rose-950/90 text-rose-200 border border-rose-400/60'
                }`}>
                  {feedback.text}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   SIMULATE PHASE SHELL — Reference Zip Layout (3 Stations A, B, C)
   ========================================================================= */
export function SimulatePhase({ muted, onNext, simCompleted = [false, false, false], onCompleteStation }) {
  const [stationIdx, setStationIdx] = useState(0);
  const currentStation = STATIONS[stationIdx];

  useEffect(() => {
    const audioData = AUDIO_MAP[currentStation.audioKey];
    if (audioData) {
      narrate(audioData, !muted);
    }
    return () => stopNarration();
  }, [stationIdx, muted, currentStation.audioKey]);

  const handleSelectStation = i => {
    playClickSound();
    stopNarration();
    setStationIdx(i);
  };

  const handleComplete = () => {
    if (onCompleteStation) onCompleteStation(stationIdx);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-3 md:p-4 relative overflow-hidden select-none z-10 w-full h-full">
      <BgSymbols />

      <div className="w-full max-w-6xl h-full sim-card bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-3 sm:p-4 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-hidden">
        <div className="sim-accent w-20 h-1.5 bg-cyan-400 rounded-full mb-1.5 shadow-[0_0_16px_rgba(56,189,248,0.85)] shrink-0" />

        <h2 className="sim-title font-display font-black text-lg sm:text-xl md:text-2xl text-white flex items-center gap-2 mb-2 shrink-0">
          <span className="text-xl sm:text-2xl">🧪</span>
          <span>Equation Simulation Lab — 3 Stations (A, B, C)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 w-full items-stretch flex-1 min-h-0 overflow-hidden">
          <div className="md:col-span-4 flex flex-col justify-between gap-2 shrink-0 overflow-hidden">
            <div className="flex flex-col gap-2">
              {STATIONS.map((st, i) => {
                const isSelected = stationIdx === i;
                const isDone = simCompleted[i];

                return (
                  <button
                    key={st.id}
                    onClick={() => handleSelectStation(i)}
                    className={`p-2.5 sm:p-3 rounded-2xl border-2 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_20px_rgba(56,189,248,0.35)] scale-[1.01]'
                        : isDone
                        ? 'border-emerald-400/40 bg-emerald-950/20 text-emerald-200 hover:border-emerald-400'
                        : 'border-purple-500/25 bg-[#13082b]/80 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-xl font-bold shrink-0 ${
                          isSelected ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                        }`}
                      >
                        {st.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-black text-xs sm:text-sm leading-tight truncate">
                          {st.name}
                        </p>
                        <p className="text-[10px] sm:text-[11px] font-extrabold text-slate-300 mt-0.5 truncate">
                          {st.sub}
                        </p>
                      </div>
                    </div>
                    <span className="text-base sm:text-lg shrink-0 ml-1.5">
                      {isDone ? '✅' : '🔓'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1 mt-auto pt-1">
              <button
                onClick={() => {
                  playClickSound();
                  onNext();
                }}
                className="btn-gold font-display font-black text-xs sm:text-sm py-2.5 px-5 shadow-[0_0_22px_rgba(250,204,21,0.65)] hover:scale-105 transition w-full flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Go to Play Phase!</span>
                <span>→</span>
              </button>
              <span className="text-[10px] text-emerald-300 font-extrabold text-center leading-tight">
                ✓ Play Phase Unlocked · Challenge 10 Equation Worlds
              </span>
            </div>
          </div>

          <div className="sim-right md:col-span-8 bg-[#13092e]/95 border-2 border-purple-400/35 rounded-3xl p-3 sm:p-4 flex flex-col justify-between shadow-inner flex-1 min-h-0 overflow-hidden">
            <div className="sim-head flex items-center justify-between border-b border-white/15 pb-1.5 mb-2 shrink-0">
              <h3 className="font-display font-black text-sm sm:text-base md:text-lg text-cyan-300 flex items-center gap-2">
                <span className="text-xl sm:text-2xl">{currentStation.icon}</span>
                <span>{currentStation.name}</span>
              </h3>
              <div className="flex items-center gap-2">
                {simCompleted[stationIdx] && (
                  <span className="font-display font-black text-[11px] text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-400/50">
                    ✓ Completed
                  </span>
                )}
                <span className="font-display font-black text-[11px] text-slate-200 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                  Section {currentStation.letter} · {stationIdx + 1} of 3
                </span>
              </div>
            </div>

            <div className="sim-body flex-1 min-h-0 flex flex-col overflow-hidden">
              {stationIdx === 0 && <TicketBoothStation key="A" muted={muted} onComplete={handleComplete} />}
              {stationIdx === 1 && <ParcelScaleStation key="B" muted={muted} onComplete={handleComplete} />}
              {stationIdx === 2 && <CoinJarStation key="C" muted={muted} onComplete={handleComplete} />}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-2 mt-1.5 shrink-0">
              <button
                onClick={() => handleSelectStation(stationIdx - 1)}
                disabled={stationIdx === 0}
                className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border border-white/25 text-white font-display font-black text-xs px-4 py-1.5 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Station {stationIdx > 0 ? STATIONS[stationIdx - 1].letter : 'A'}
              </button>

              <button
                onClick={() => {
                  if (stationIdx < 2) {
                    handleSelectStation(stationIdx + 1);
                  } else {
                    playClickSound();
                    onNext();
                  }
                }}
                className="btn-gold text-xs font-black px-5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md hover:scale-105 transition cursor-pointer"
              >
                <span>{stationIdx < 2 ? `Next: Station ${STATIONS[stationIdx + 1].letter}` : 'Enter Play Phase 🎮'}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
