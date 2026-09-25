import React, { useState, useEffect, useMemo, useRef } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { BalanceScale } from '../components/BalanceScale.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration } from '../audio.js';

/* =========================================================================
   SIMULATION LAB — 3 stations × 3 hands-on activities
   Station 1 (Understand)  : watch guess-and-check work — the lab gives instant feedback
   Station 2 (Try it)      : guided practice — YOU compute, YOU decide, the lab confirms
   Station 3 (Solve alone) : real problems — build the equation, test guesses, answer
   ========================================================================= */

const STATIONS = [
  { n: 1, icon: '⚖️', title: 'Station 1: Balance Lab', sub: 'Tip the scale & spot the pattern' },
  { n: 2, icon: '🧮', title: 'Station 2: Guess Lab', sub: 'Build tables & squeeze zones' },
  { n: 3, icon: '🕵️', title: 'Station 3: Equation Solver', sub: 'Crack puzzles on your own' }
];

const ACTIVITIES = {
  1: [
    {
      title: 'Activity 1: Mystery Bag Balance',
      icon: '🎒',
      desc: 'A mystery bag holds x marbles. The scale shows x + 7 = 15. Slide your guess and watch the scale tip until it balances!'
    },
    {
      title: 'Activity 2: Hot & Cold Meter',
      icon: '🌡️',
      desc: 'Solve 3x + 5 = 32. Pick a guess for x, press Check, and use the meter to see how far off you are. Use each clue to guess smarter!'
    },
    {
      title: 'Activity 3: Ticket Booth Table',
      icon: '🎟️',
      desc: 'Leo sold 10 tickets for $59. Adult tickets cost $8 and child tickets cost $5. Choose the number of adult tickets, check the total, and fill the table!'
    }
  ],
  2: [
    {
      title: 'Activity 1: Build the Table',
      icon: '📝',
      desc: 'Solve 4x − 3 = 29. Type a guess, work out the left side yourself, then pick the verdict. Keep going until you hit 29!'
    },
    {
      title: 'Activity 2: Squeeze the Zone',
      icon: '🔢',
      desc: 'Solve x² + x = 72. Tap a number tile to test it. Every test crosses out a whole zone of wrong answers. Squeeze until you find the winner!'
    },
    {
      title: 'Activity 3: Decimal Zoom-In',
      icon: '🔬',
      desc: 'Solve x² = 30 to one decimal place. Find the two whole numbers, zoom in on the tenths, then test the midpoint to pick the winner!'
    }
  ],
  3: [
    {
      title: 'Activity 1: Coin Jar Detective',
      icon: '🪙',
      desc: "Zara's jar has 15 coins, all 5¢ or 10¢, worth 105¢ in total. Pick the right equation, test guesses, then enter how many 10¢ coins there are!"
    },
    {
      title: 'Activity 2: Savings Race',
      icon: '🐷',
      desc: 'Mia has $20 and saves $5 a week. Leo has $50 and saves $2 a week. After how many weeks will they have the same amount? Build it, test it, solve it!'
    },
    {
      title: 'Activity 3: Mystery Rectangle',
      icon: '📐',
      desc: "A rectangle's length is 5 cm more than its width, and its perimeter is 58 cm. Find the width. Pick the equation, test guesses, then answer!"
    }
  ]
};

const speakKey = key => {
  if (AUDIO_MAP[key]) narrate(AUDIO_MAP[key]);
};

const VERDICT_STYLE = {
  low: { text: '▼ too low', cls: 'text-sky-300 bg-sky-500/15 border-sky-400/50' },
  high: { text: '▲ too high', cls: 'text-rose-300 bg-rose-500/15 border-rose-400/50' },
  ok: { text: '✓ solved!', cls: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/60' }
};

const verdictOf = (value, target) => (value < target ? 'low' : value > target ? 'high' : 'ok');

function VerdictChip({ v }) {
  const s = VERDICT_STYLE[v];
  return <span className={`inline-block text-[11px] sm:text-xs font-black rounded-full border px-2.5 py-0.5 whitespace-nowrap ${s.cls}`}>{s.text}</span>;
}

function Stepper({ value, min, max, onChange, label, suffix = '' }) {
  return (
    <div className="flex items-center gap-2.5 bg-[#14082c] px-3 py-1.5 rounded-xl border border-cyan-400/30 shrink-0">
      {label && <span className="text-xs sm:text-sm font-extrabold text-slate-200">{label}</span>}
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-display font-900 text-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        −
      </button>
      <span className="min-w-[3.2rem] text-center text-amber-300 font-display font-900 text-lg bg-amber-400/10 border border-amber-400/30 rounded-lg px-2 py-0.5">
        {value}{suffix}
      </span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-display font-900 text-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        +
      </button>
    </div>
  );
}

function SolvedBanner({ children }) {
  return (
    <div className="w-full bg-emerald-950/90 border-2 border-emerald-400/60 text-emerald-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-900 text-center fade-in-up shadow-lg shrink-0">
      {children}
    </div>
  );
}

/* =========================================================================
   STATION 1 · ACTIVITY 1 — MYSTERY BAG BALANCE  (x + 7 = 15)
   ========================================================================= */
function MysteryBag({ onSolved }) {
  const CONST = 7, TARGET = 15, ANSWER = 8;
  const [guess, setGuess] = useState(3);
  const [seen, setSeen] = useState([3]);
  const spoken = useRef(false);

  const left = guess + CONST;
  const diff = left - TARGET;
  const v = verdictOf(left, TARGET);

  const update = val => {
    const g = Math.max(0, Math.min(20, val));
    setGuess(g);
    setSeen(s => (s.includes(g) ? s : [...s, g].slice(-8)));
    if (g === ANSWER) {
      onSolved();
      if (!spoken.current) {
        spoken.current = true;
        speakKey('fb_balanced');
      }
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-4 sm:gap-6 w-full min-h-0">
      <BalanceScale
        size={250}
        leftText={`x + 7 = ${left}`}
        rightText="15"
        diff={diff}
        left={{ bag: `x=${guess}`, marbles: CONST }}
        right={{ marbles: TARGET }}
      />

      <div className="flex flex-col items-center md:items-start gap-2.5 min-w-0 flex-1">
        <p className="font-display font-900 text-white text-lg sm:text-xl">
          x + 7 = 15 <span className="text-slate-400 text-sm">→ guess x</span>
        </p>
        <Stepper value={guess} min={0} max={20} onChange={update} label="x =" />
        <input
          type="range"
          min="0"
          max="20"
          value={guess}
          onChange={e => update(Number(e.target.value))}
          className="w-full max-w-xs accent-cyan-400 cursor-pointer"
        />

        <div className={`w-full rounded-xl border-2 px-3 py-2 text-xs sm:text-sm font-extrabold leading-snug ${
          v === 'ok'
            ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-300'
            : v === 'low'
            ? 'bg-sky-950/80 border-sky-400/40 text-sky-200'
            : 'bg-rose-950/80 border-rose-400/40 text-rose-200'
        }`}>
          {v === 'ok' && <>🎉 Balanced! {guess} + 7 = 15, so <b>x = 8</b> is the solution.</>}
          {v === 'low' && <>⬆ Left side is lighter: {guess} + 7 = {left}, less than 15. Guess a <b>bigger</b> x!</>}
          {v === 'high' && <>⬇ Left side is heavier: {guess} + 7 = {left}, more than 15. Guess a <b>smaller</b> x!</>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-black text-slate-300 uppercase tracking-wider mr-1">Tried:</span>
          {seen.map(g => {
            const vv = verdictOf(g + CONST, TARGET);
            return (
              <span key={g} className={`text-xs font-900 rounded-full border px-2.5 py-0.5 ${VERDICT_STYLE[vv].cls}`}>
                {g} {vv === 'low' ? '▼' : vv === 'high' ? '▲' : '✓'}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 1 · ACTIVITY 2 — HOT & COLD METER  (3x + 5 = 32)
   ========================================================================= */
function HotCold({ onSolved }) {
  const TARGET = 32, MAXV = 50;
  const [guess, setGuess] = useState(2);
  const [rows, setRows] = useState([]);
  const last = rows[rows.length - 1];
  const solved = last && last.verdict === 'ok';

  const check = () => {
    if (solved) return;
    const result = 3 * guess + 5;
    const verdict = verdictOf(result, TARGET);
    setRows(r => [...r, { guess, result, verdict }]);
    if (verdict === 'ok') {
      onSolved();
      speakKey('fb_solved');
    } else {
      speakKey(verdict === 'low' ? 'fb_too_low' : 'fb_too_high');
    }
  };

  const pct = v => `${Math.max(0, Math.min(100, (v / MAXV) * 100))}%`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full min-h-0">
      <div className="md:col-span-3 flex flex-col gap-2.5 min-w-0">
        <div className="flex items-center justify-between">
          <p className="font-display font-900 text-white text-xl sm:text-2xl">
            3x + 5 = <span className="text-amber-300">32</span>
          </p>
          <span className="text-xs sm:text-sm font-extrabold text-slate-300">Target = 32</span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Stepper value={guess} min={0} max={15} onChange={setGuess} label="x =" />
          <button
            onClick={check}
            disabled={solved}
            className="btn-gold text-sm sm:text-base font-900 px-6 py-2 shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Check ✔
          </button>
        </div>

        {/* Meter */}
        <div className="w-full pt-5 pb-1">
          <div className="relative h-7 rounded-full border-2 border-white/20 bg-gradient-to-r from-sky-500 via-violet-500 to-rose-500 shadow-inner">
            {/* target flag */}
            <div className="absolute -top-5 -translate-x-1/2 flex flex-col items-center" style={{ left: pct(TARGET) }}>
              <span className="text-[10px] font-black text-amber-300 bg-[#0c0424] rounded px-1.5 border border-amber-400/60">32</span>
              <span className="w-0.5 h-4 bg-amber-300" />
            </div>
            {/* result marker */}
            {last && (
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-500"
                style={{ left: pct(last.result) }}
              >
                <div className={`w-6 h-6 rounded-full border-[3px] border-white shadow-lg flex items-center justify-center text-[10px] font-black ${
                  last.verdict === 'ok' ? 'bg-emerald-400 text-emerald-950' : 'bg-white text-slate-900'
                }`}>
                  {last.result}
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-between text-[10px] font-black text-slate-400 mt-1 px-1">
            <span>0</span><span>too low ◀</span><span>▶ too high</span><span>{MAXV}</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#14082c]/90 border border-amber-400/40 px-3 py-2 text-xs sm:text-sm font-extrabold text-slate-100 leading-snug">
          {!last && <>Pick a guess and press <b>Check</b>. Each time x goes up by 1, the result goes up by <b className="text-amber-300">3</b>!</>}
          {last && last.verdict === 'low' && <>3({last.guess}) + 5 = {last.result} — that is <b className="text-sky-300">{TARGET - last.result} short</b>. 💡 {TARGET - last.result} ÷ 3 ≈ {Math.round((TARGET - last.result) / 3)} more for x.</>}
          {last && last.verdict === 'high' && <>3({last.guess}) + 5 = {last.result} — that is <b className="text-rose-300">{last.result - TARGET} over</b>. 💡 {last.result - TARGET} ÷ 3 ≈ {Math.round((last.result - TARGET) / 3)} less for x.</>}
          {solved && <>🎉 x = {last.guess} works: 3({last.guess}) + 5 = 32! Solved in {rows.length} guess{rows.length > 1 ? 'es' : ''}. {rows.length <= 4 ? '⭐ Master guesser!' : 'Try to beat it with smarter jumps!'}</>}
        </div>

      </div>

      {/* history */}
      <div className="md:col-span-2 bg-[#14082c]/90 border-2 border-cyan-400/30 rounded-2xl p-3 flex flex-col min-h-0">
        <span className="font-display text-amber-300 text-xs sm:text-sm tracking-wider uppercase mb-1.5">Guess log</span>
        <div className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 text-center text-[11px] font-black text-slate-400 mb-1">
          <span>x</span><span>3x + 5</span><span>Verdict</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1">
          {rows.length === 0 && <span className="text-slate-500 text-xs font-bold text-center mt-2">No guesses yet…</span>}
          {rows.slice(-6).map((r, i) => (
            <div key={i} className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 items-center text-center fade-in-up">
              <span className="font-display text-white text-sm">{r.guess}</span>
              <span className="font-display text-cyan-200 text-sm">{r.result}</span>
              <VerdictChip v={r.verdict} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 1 · ACTIVITY 3 — TICKET BOOTH TABLE  (10 tickets, $8 / $5, $59)
   ========================================================================= */
function TicketTable({ onSolved }) {
  const N = 10, A = 8, C = 5, TARGET = 59;
  const [adults, setAdults] = useState(5);
  const [rows, setRows] = useState([]);
  const last = rows[rows.length - 1];
  const solved = last && last.verdict === 'ok';

  const check = () => {
    if (solved) return;
    const total = A * adults + C * (N - adults);
    const verdict = verdictOf(total, TARGET);
    setRows(r => [...r, { adults, children: N - adults, total, verdict }]);
    if (verdict === 'ok') {
      onSolved();
      speakKey('fb_solved');
    } else {
      speakKey(verdict === 'low' ? 'fb_too_low' : 'fb_too_high');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full min-h-0">
      <div className="md:col-span-3 flex flex-col gap-2.5 min-w-0">
        {/* ticket strip */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {Array.from({ length: N }).map((_, i) => {
            const isAdult = i < adults;
            return (
              <div
                key={i}
                className={`w-9 h-11 sm:w-10 sm:h-12 rounded-lg border-2 flex flex-col items-center justify-center font-display font-900 text-sm shadow-md transition-all duration-300 ${
                  isAdult
                    ? 'bg-amber-400 border-amber-200 text-slate-900 -translate-y-1'
                    : 'bg-sky-500/80 border-sky-200 text-white'
                }`}
              >
                <span className="text-base leading-none">🎟️</span>
                <span className="text-[11px] leading-tight">{isAdult ? `$${A}` : `$${C}`}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          <Stepper value={adults} min={0} max={N} onChange={setAdults} label="Adults" />
          <span className="text-xs sm:text-sm font-extrabold text-slate-200 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
            Children = 10 − {adults} = <b className="text-sky-300">{N - adults}</b>
          </span>
          <button
            onClick={check}
            disabled={solved}
            className="btn-gold text-sm sm:text-base font-900 px-6 py-2 shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Check total ✔
          </button>
        </div>

        <div className="rounded-xl bg-[#14082c]/90 border border-amber-400/40 px-3 py-2 text-xs sm:text-sm font-extrabold text-slate-100 leading-snug">
          {!last && <>Total = ${A} × adults + ${C} × children. Target: <b className="text-amber-300">${TARGET}</b>. Choose adults and press <b>Check</b>.</>}
          {last && last.verdict !== 'ok' && <>{last.adults} × ${A} + {last.children} × ${C} = <b>${last.total}</b> — {last.verdict === 'low' ? <b className="text-sky-300">too low, add adults ↑</b> : <b className="text-rose-300">too high, remove adults ↓</b>}</>}
          {solved && <>🎉 {last.adults} × ${A} + {last.children} × ${C} = ${last.total} ✓ Solved in {rows.length} guess{rows.length > 1 ? 'es' : ''}! Each swap kid→adult adds ${A - C}.</>}
        </div>

      </div>

      <div className="md:col-span-2 bg-[#14082c]/90 border-2 border-cyan-400/30 rounded-2xl p-3 flex flex-col min-h-0">
        <span className="font-display text-amber-300 text-xs sm:text-sm tracking-wider uppercase mb-1.5">Guess &amp; check table</span>
        <div className="grid grid-cols-[0.9fr_0.7fr_1fr_1.8fr] gap-1 text-center text-[11px] font-black text-slate-400 mb-1">
          <span>Adults</span><span>Kids</span><span>Total</span><span>Verdict</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1">
          {rows.length === 0 && <span className="text-slate-500 text-xs font-bold text-center mt-2">Table is empty…</span>}
          {rows.slice(-6).map((r, i) => (
            <div key={i} className="grid grid-cols-[0.9fr_0.7fr_1fr_1.8fr] gap-1 items-center text-center fade-in-up">
              <span className="font-display text-white text-sm">{r.adults}</span>
              <span className="font-display text-slate-300 text-sm">{r.children}</span>
              <span className="font-display text-cyan-200 text-sm">${r.total}</span>
              <VerdictChip v={r.verdict} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 2 · ACTIVITY 1 — BUILD THE TABLE  (4x − 3 = 29)
   The learner types the guess, calculates the left side, and judges the verdict.
   ========================================================================= */
function BuildTable({ onSolved }) {
  const TARGET = 29;
  const f = x => 4 * x - 3;
  const [guessIn, setGuessIn] = useState('');
  const [resultIn, setResultIn] = useState('');
  const [verdictSel, setVerdictSel] = useState(null);
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState({ kind: 'info', text: 'Type a guess for x, then calculate 4x − 3 yourself!' });
  const [shake, setShake] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const last = rows[rows.length - 1];
  const solved = last && last.verdict === 'ok';

  const bad = text => {
    setMsg({ kind: 'bad', text });
    setShake(true);
    setTimeout(() => setShake(false), 450);
  };

  const submit = () => {
    if (solved) return;
    const g = parseInt(guessIn, 10);
    if (guessIn.trim() === '' || Number.isNaN(g)) return bad('Type a whole-number guess for x first.');
    if (resultIn.trim() === '') return bad(`Now work out 4 × ${g} − 3 and type it in the "4x − 3" box.`);
    const trueResult = f(g);
    if (parseFloat(resultIn) !== trueResult) return bad(`Recalculate: 4 × ${g} = ${4 * g}, then subtract 3. What do you get?`);
    if (!verdictSel) return bad(`Your calculation ${trueResult} is right! Now compare it with 29 and pick a verdict.`);
    const correct = verdictOf(trueResult, TARGET);
    if (verdictSel !== correct) return bad(`Compare ${trueResult} with ${TARGET}: is it lower, higher, or equal?`);

    setRows(r => [...r, { guess: g, result: trueResult, verdict: correct }]);
    setGuessIn('');
    setResultIn('');
    setVerdictSel(null);
    setShowHint(false);
    if (correct === 'ok') {
      onSolved();
      speakKey('fb_solved');
      setMsg({ kind: 'good', text: `🎉 x = ${g} makes 4x − 3 = 29 true!` });
    } else {
      speakKey(correct === 'low' ? 'fb_too_low' : 'fb_too_high');
      setMsg({
        kind: 'info',
        text: `Row saved! ${trueResult} is ${Math.abs(TARGET - trueResult)} ${correct === 'low' ? 'below' : 'above'} 29. Try a ${correct === 'low' ? 'bigger' : 'smaller'} x.`
      });
    }
  };

  const hint = last && last.verdict !== 'ok'
    ? `Each +1 in x changes 4x − 3 by 4. You are ${Math.abs(TARGET - last.result)} away, so move x by about ${Math.round(Math.abs(TARGET - last.result) / 4)}.`
    : 'Start with any guess — try x = 5 to see where you land!';

  const inputCls = 'bg-[#0e0626] border-2 border-cyan-400/60 rounded-xl px-2 py-1.5 text-white font-display font-900 text-base text-center outline-none focus:border-amber-400 w-full';

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full min-h-0">
      <div className={`md:col-span-3 flex flex-col gap-2.5 min-w-0 ${shake ? 'animate-shake' : ''}`}>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-black text-slate-300 uppercase tracking-wider">① Row {rows.length + 1} · guess x =</span>
            <input type="number" value={guessIn} onChange={e => setGuessIn(e.target.value)} disabled={solved} placeholder="e.g. 5" className={inputCls} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-black text-slate-300 uppercase tracking-wider">② I calculate 4x − 3 =</span>
            <input type="number" value={resultIn} onChange={e => setResultIn(e.target.value)} disabled={solved} placeholder="?" className={inputCls} />
          </label>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-black text-slate-300 uppercase tracking-wider">③ Verdict compared with 29</span>
          <div className="grid grid-cols-3 gap-2">
            {[['low', '▼ Too low'], ['high', '▲ Too high'], ['ok', '✓ Solved!']].map(([k, label]) => (
              <button
                key={k}
                disabled={solved}
                onClick={() => setVerdictSel(k)}
                className={`py-2 rounded-xl font-display font-900 text-xs sm:text-sm border-2 cursor-pointer transition ${
                  verdictSel === k ? 'bg-amber-400 text-slate-950 border-amber-200 scale-105 shadow-md' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={submit}
            disabled={solved}
            className="btn-gold text-sm sm:text-base font-900 px-6 py-2 shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add row to table ✔
          </button>
          <button
            onClick={() => setShowHint(h => !h)}
            className="bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-200 font-display font-900 text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            💡 Smart hint
          </button>
        </div>

        {showHint && (
          <div className="px-3 py-2 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-xs sm:text-sm font-bold fade-in-up">💡 {hint}</div>
        )}

        <div className={`rounded-xl border-2 px-3 py-2 text-xs sm:text-sm font-extrabold leading-snug ${
          msg.kind === 'good' ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-300'
            : msg.kind === 'bad' ? 'bg-rose-950/90 border-rose-400/60 text-rose-200'
            : 'bg-[#14082c]/90 border-white/15 text-slate-100'
        }`}>
          {msg.text}
        </div>
      </div>

      <div className="md:col-span-2 bg-[#14082c]/90 border-2 border-cyan-400/30 rounded-2xl p-3 flex flex-col min-h-0">
        <span className="font-display text-amber-300 text-xs sm:text-sm tracking-wider uppercase mb-1.5">My guess &amp; check table</span>
        <div className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 text-center text-[11px] font-black text-slate-400 mb-1">
          <span>x</span><span>4x − 3</span><span>Verdict</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1">
          {rows.length === 0 && <span className="text-slate-500 text-xs font-bold text-center mt-2">Your rows appear here…</span>}
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 items-center text-center fade-in-up">
              <span className="font-display text-white text-sm">{r.guess}</span>
              <span className="font-display text-cyan-200 text-sm">{r.result}</span>
              <VerdictChip v={r.verdict} />
            </div>
          ))}
        </div>
        {solved && <SolvedBanner>Solved in {rows.length} row{rows.length > 1 ? 's' : ''}! {rows.length <= 3 ? '⭐ Brilliant!' : 'Great persistence!'}</SolvedBanner>}
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 2 · ACTIVITY 2 — SQUEEZE THE ZONE  (x² + x = 72)
   Tap tiles: every test crosses out a whole zone of impossible answers.
   ========================================================================= */
function SqueezeZone({ onSolved }) {
  const TARGET = 72;
  const TILES = Array.from({ length: 12 }, (_, i) => i + 1);
  const f = x => x * x + x;
  const [tested, setTested] = useState({});      // n -> value
  const [out, setOut] = useState({});            // n -> true (eliminated)
  const [log, setLog] = useState([]);
  const [winner, setWinner] = useState(null);
  const announced = useRef(false);

  const open = TILES.filter(n => !out[n] && tested[n] === undefined);
  const lo = open.length ? Math.min(...open) : null;
  const hi = open.length ? Math.max(...open) : null;

  const test = n => {
    if (winner || out[n]) return;
    const value = f(n);
    const verdict = verdictOf(value, TARGET);
    setTested(t => ({ ...t, [n]: value }));
    setLog(l => [...l, { n, value, verdict }]);
    if (verdict === 'ok') {
      setWinner(n);
      onSolved();
      speakKey('fb_solved');
      return;
    }
    // eliminate the whole zone
    setOut(o => {
      const next = { ...o };
      TILES.forEach(t => {
        if (verdict === 'low' && t <= n) next[t] = true;
        if (verdict === 'high' && t >= n) next[t] = true;
      });
      return next;
    });
    const remaining = TILES.filter(t => (verdict === 'low' ? t > n : t < n) && !out[t] && tested[t] === undefined);
    if (remaining.length === 1 && !announced.current) {
      announced.current = true;
      speakKey('fb_zone');
    } else {
      speakKey(verdict === 'low' ? 'fb_too_low' : 'fb_too_high');
    }
  };

  const tileStyle = n => {
    if (winner === n) return 'bg-emerald-500 border-emerald-200 text-white scale-110 shadow-[0_0_22px_rgba(52,211,153,0.9)]';
    if (out[n]) return 'bg-[#100724]/50 border-white/10 text-slate-500 opacity-45 cursor-not-allowed';
    return 'bg-[#2a1a63] border-cyan-400/60 text-white hover:bg-[#3b2590] hover:scale-105 cursor-pointer shadow-md';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full min-h-0">
      <div className="md:col-span-3 flex flex-col gap-2.5 min-w-0">
        <div className="flex items-center justify-between">
          <p className="font-display font-900 text-white text-xl sm:text-2xl">
            x² + x = <span className="text-amber-300">72</span>
          </p>
          <span className="text-xs sm:text-sm font-extrabold text-slate-300">
            Zone left: {winner ? `x = ${winner}` : open.length === 1 ? `only ${lo}!` : `${lo} to ${hi}`}
          </span>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {TILES.map(n => (
            <button
              key={n}
              disabled={!!out[n] || !!winner}
              onClick={() => test(n)}
              className={`h-14 sm:h-16 rounded-xl border-2 flex flex-col items-center justify-center font-display font-900 transition-all duration-300 ${tileStyle(n)}`}
            >
              <span className="text-lg sm:text-xl leading-none">{out[n] && tested[n] === undefined ? '✖' : n}</span>
              {tested[n] !== undefined && <span className="text-[10px] font-black text-amber-200 leading-tight mt-0.5">{tested[n]}</span>}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#14082c]/90 border border-amber-400/40 px-3 py-2 text-xs sm:text-sm font-extrabold text-slate-100 leading-snug">
          {log.length === 0 && <>Tap a tile to test it. Too low crosses out that tile <b>and everything below</b>; too high crosses out everything above!</>}
          {log.length > 0 && !winner && (() => {
            const l = log[log.length - 1];
            return <>{l.n}² + {l.n} = <b>{l.value}</b> — {l.verdict === 'low' ? <b className="text-sky-300">too low: tiles 1 to {l.n} are out!</b> : <b className="text-rose-300">too high: tiles {l.n} to 12 are out!</b>}</>;
          })()}
          {winner && <>🎉 {winner}² + {winner} = {winner * winner} + {winner} = 72 ✓ Found in {log.length} test{log.length > 1 ? 's' : ''}! {log.length <= 4 ? '⭐ Master squeezer!' : 'Try the middle tile first next time.'}</>}
        </div>

      </div>

      <div className="md:col-span-2 bg-[#14082c]/90 border-2 border-cyan-400/30 rounded-2xl p-3 flex flex-col min-h-0">
        <span className="font-display text-amber-300 text-xs sm:text-sm tracking-wider uppercase mb-1.5">Test log</span>
        <div className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 text-center text-[11px] font-black text-slate-400 mb-1">
          <span>x</span><span>x² + x</span><span>Verdict</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1">
          {log.length === 0 && <span className="text-slate-500 text-xs font-bold text-center mt-2">No tests yet…</span>}
          {log.map((r, i) => (
            <div key={i} className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 items-center text-center fade-in-up">
              <span className="font-display text-white text-sm">{r.n}</span>
              <span className="font-display text-cyan-200 text-sm">{r.value}</span>
              <VerdictChip v={r.verdict} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 2 · ACTIVITY 3 — DECIMAL ZOOM-IN  (x² = 30 to 1 d.p.)
   ========================================================================= */
function DecimalZoom({ onSolved }) {
  const TARGET = 30;
  const sq = v => Number((v * v).toFixed(4)).toString();
  const [stage, setStage] = useState(1);          // 1 whole → 2 tenths → 3 midpoint → 4 done
  const [testedW, setTestedW] = useState({});     // whole number tests
  const [testedT, setTestedT] = useState({});     // tenth tests
  const [midDone, setMidDone] = useState(false);
  const [log, setLog] = useState([]);
  const [choice, setChoice] = useState(null);
  const [msg, setMsg] = useState({ kind: 'info', text: 'Test whole numbers. Which two are on either side of 30 when squared?' });

  const WHOLE = [3, 4, 5, 6, 7, 8];
  const TENTHS = [5.0, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9];

  const record = (label, value) => {
    const verdict = verdictOf(value, TARGET);
    setLog(l => [...l, { label, value, verdict }]);
    return verdict;
  };

  const testWhole = n => {
    if (stage !== 1) return;
    const value = n * n;
    record(String(n), value);
    const next = { ...testedW, [n]: value };
    setTestedW(next);
    if (next[5] !== undefined && next[6] !== undefined) {
      setStage(2);
      speakKey('fb_zoom');
      setMsg({ kind: 'good', text: '🎯 5² = 25 is too low and 6² = 36 is too high, so x is between 5 and 6. Zoom in on the tenths!' });
    } else {
      setMsg({ kind: 'info', text: `${n}² = ${value} — ${value < TARGET ? 'too low' : 'too high'}. Keep testing until 30 is trapped between two whole numbers.` });
    }
  };

  const testTenth = t => {
    if (stage !== 2) return;
    const value = Math.round(t * t * 10000) / 10000;
    record(t.toFixed(1), value);
    const next = { ...testedT, [t]: value };
    setTestedT(next);
    if (next[5.4] !== undefined && next[5.5] !== undefined) {
      setStage(3);
      speakKey('fb_zoom');
      setMsg({ kind: 'good', text: '🔍 5.4² = 29.16 is too low and 5.5² = 30.25 is too high, so x is between 5.4 and 5.5. Which one is closer? Test the midpoint 5.45!' });
    } else {
      setMsg({ kind: 'info', text: `${t.toFixed(1)}² = ${sq(t)} — ${value < TARGET ? 'too low' : 'too high'}.` });
    }
  };

  const testMid = () => {
    if (stage !== 3 || midDone) return;
    setMidDone(true);
    record('5.45', 5.45 * 5.45);
    setMsg({ kind: 'good', text: '5.45² = 29.7025 is still below 30, so x is ABOVE 5.45. That means x is closer to…?' });
  };

  const answer = pick => {
    setChoice(pick);
    if (pick === 5.5) {
      setStage(4);
      onSolved();
      speakKey('fb_solved');
      setMsg({ kind: 'good', text: '🎉 x ≈ 5.5 (1 d.p.). Since 5.45² < 30 < 5.5², the answer rounds up to 5.5!' });
    } else {
      setMsg({ kind: 'bad', text: 'Look at the midpoint test again: is x above or below 5.45? Then decide which tenth it is closer to.' });
    }
  };

  const chips = [['1', 'Whole numbers'], ['2', 'Tenths'], ['3', 'Midpoint']];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full min-h-0">
      <div className="md:col-span-3 flex flex-col gap-2.5 min-w-0">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <p className="font-display font-900 text-white text-xl sm:text-2xl">
            x² = <span className="text-amber-300">30</span>
          </p>
          <div className="flex items-center gap-1.5">
            {chips.map(([n, label]) => {
              const done = stage > Number(n);
              const active = stage === Number(n);
              return (
                <span key={n} className={`text-[11px] font-black rounded-full border px-2.5 py-0.5 ${
                  done ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                    : active ? 'bg-amber-400 border-amber-200 text-slate-950'
                    : 'bg-white/5 border-white/15 text-slate-400'
                }`}>
                  {done ? '✓' : n} {label}
                </span>
              );
            })}
          </div>
        </div>

        {/* stage 1: whole numbers */}
        {stage === 1 && (
          <div className="grid grid-cols-6 gap-2">
            {WHOLE.map(n => (
              <button
                key={n}
                onClick={() => testWhole(n)}
                className="h-12 rounded-xl border-2 border-cyan-400/60 bg-[#2a1a63] hover:bg-[#3b2590] hover:scale-105 text-white flex flex-col items-center justify-center font-display font-900 cursor-pointer transition shadow-md"
              >
                <span className="text-lg leading-none">{n}</span>
                {testedW[n] !== undefined && <span className="text-[10px] font-black text-amber-200 mt-0.5">{testedW[n]}</span>}
              </button>
            ))}
          </div>
        )}

        {/* stage 2: tenths */}
        {stage === 2 && (
          <div className="grid grid-cols-5 gap-2">
            {TENTHS.map(t => (
              <button
                key={t}
                onClick={() => testTenth(t)}
                className="h-12 rounded-xl border-2 border-cyan-400/60 bg-[#2a1a63] hover:bg-[#3b2590] hover:scale-105 text-white flex flex-col items-center justify-center font-display font-900 cursor-pointer transition shadow-md"
              >
                <span className="text-base leading-none">{t.toFixed(1)}</span>
                {testedT[t] !== undefined && <span className="text-[10px] font-black text-amber-200 mt-0.5">{sq(t)}</span>}
              </button>
            ))}
          </div>
        )}

        {/* stage 3 & 4: midpoint + answer */}
        {stage >= 3 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={testMid}
                disabled={midDone}
                className="btn-gold text-sm sm:text-base font-900 px-6 py-2 shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                🔍 Test midpoint 5.45
              </button>
              {midDone && <span className="font-display text-cyan-200 text-base sm:text-lg">5.45² = 29.7025 &lt; 30</span>}
            </div>
            {midDone && (
              <div className="flex items-center gap-2.5 flex-wrap fade-in-up">
                <span className="text-xs sm:text-sm font-extrabold text-slate-200">x ≈ (1 d.p.)</span>
                {[5.4, 5.5].map(v => (
                  <button
                    key={v}
                    disabled={stage === 4}
                    onClick={() => answer(v)}
                    className={`px-6 py-2 rounded-xl font-display font-900 text-lg border-2 cursor-pointer transition ${
                      choice === v && stage === 4 ? 'bg-emerald-500 border-emerald-200 text-white scale-105'
                        : choice === v ? 'bg-rose-600 border-rose-300 text-white animate-shake'
                        : 'bg-white/10 border-white/25 text-white hover:bg-white/20'
                    }`}
                  >
                    {v.toFixed(1)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className={`rounded-xl border-2 px-3 py-2 text-xs sm:text-sm font-extrabold leading-snug ${
          msg.kind === 'good' ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-300'
            : msg.kind === 'bad' ? 'bg-rose-950/90 border-rose-400/60 text-rose-200'
            : 'bg-[#14082c]/90 border-white/15 text-slate-100'
        }`}>
          {msg.text}
        </div>
      </div>

      <div className="md:col-span-2 bg-[#14082c]/90 border-2 border-cyan-400/30 rounded-2xl p-3 flex flex-col min-h-0">
        <span className="font-display text-amber-300 text-xs sm:text-sm tracking-wider uppercase mb-1.5">Zoom log</span>
        <div className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 text-center text-[11px] font-black text-slate-400 mb-1">
          <span>x</span><span>x²</span><span>Verdict</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1">
          {log.length === 0 && <span className="text-slate-500 text-xs font-bold text-center mt-2">No tests yet…</span>}
          {log.slice(-7).map((r, i) => (
            <div key={i} className="grid grid-cols-[0.7fr_1fr_1.7fr] gap-1 items-center text-center fade-in-up">
              <span className="font-display text-white text-sm">{r.label}</span>
              <span className="font-display text-cyan-200 text-sm">{Number(r.value.toFixed(4))}</span>
              <VerdictChip v={r.verdict} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 3 — EQUATION SOLVER  (solve on your own)
   Step 1: pick the equation that models the story
   Step 2: use the Guess Tester (free, unlimited)
   Step 3: type your final answer
   ========================================================================= */
const SOLVER_TASKS = [
  {
    key: 'coins',
    icon: '🪙',
    facts: ['15 coins in the jar', 'Each coin is 5¢ or 10¢', 'Total value = 105¢'],
    ask: 'number of 10¢ coins',
    varName: 'x',
    unit: 'coins',
    choices: [
      { t: '10x + 5(15 − x) = 105', ok: true },
      { t: '10x + 5x = 105', ok: false },
      { t: '10x + 15 = 105', ok: false }
    ],
    wrongPick: 'Re-read: x coins are 10¢, so the other (15 − x) coins are 5¢. Both parts must add to 105¢.',
    testRange: [0, 15],
    test: g => ({ left: 10 * g + 5 * (15 - g), right: 105, leftText: `10(${g}) + 5(${15 - g})`, rightText: '105' }),
    answer: 6,
    hint: 'Try x = 5: 10(5) + 5(10) = 100. Each swap from 5¢ to 10¢ adds 5¢, so how many swaps to reach 105?'
  },
  {
    key: 'savings',
    icon: '🐷',
    facts: ['Mia: $20 + $5 every week', 'Leo: $50 + $2 every week', 'Find the week w they are equal'],
    ask: 'number of weeks (w)',
    varName: 'w',
    unit: 'weeks',
    choices: [
      { t: '20 + 5w = 50 + 2w', ok: true },
      { t: '20w + 5 = 50w + 2', ok: false },
      { t: '20 + 5w = 2w', ok: false }
    ],
    wrongPick: 'Each amount = starting money + weekly saving × w. Mia: 20 + 5w. Leo: 50 + 2w. They must be equal.',
    testRange: [0, 20],
    test: g => ({ left: 20 + 5 * g, right: 50 + 2 * g, leftText: `20 + 5(${g})`, rightText: `50 + 2(${g})` }),
    answer: 10,
    hint: 'Try w = 5: Mia has 45, Leo has 60. Mia gains $3 more than Leo each week. She is $15 behind…'
  },
  {
    key: 'rect',
    icon: '📐',
    facts: ['Length = width + 5', 'Perimeter = 58 cm', 'Perimeter = 2 × (length + width)'],
    ask: 'width (w)',
    varName: 'w',
    unit: 'cm',
    choices: [
      { t: '2(w + w + 5) = 58', ok: true },
      { t: 'w + (w + 5) = 58', ok: false },
      { t: '2(w + 5) = 58', ok: false }
    ],
    wrongPick: 'Perimeter goes all the way around: 2 × (length + width), and length is w + 5.',
    testRange: [1, 25],
    test: g => ({ left: 2 * (g + g + 5), right: 58, leftText: `2(${g} + ${g + 5})`, rightText: '58' }),
    answer: 12,
    hint: 'Try w = 10: perimeter = 2(10 + 15) = 50. Each +1 in w adds 4 to the perimeter. Need 8 more…'
  }
];

function SolverVisual({ task, tested }) {
  if (task.key === 'coins') {
    const g = tested ? tested.g : null;
    return (
      <div className="flex flex-col items-center gap-1 shrink-0">
        <svg width="112" height="98" viewBox="0 0 150 130" className="drop-shadow-[0_0_18px_rgba(245,158,11,0.6)]">
          <path d="M 28 18 L 122 18 L 128 112 Q 128 124 116 124 L 34 124 Q 22 124 22 112 Z" fill="#1e1b4b" stroke="#a5b4fc" strokeWidth="3" />
          <rect x="24" y="8" width="102" height="12" rx="5" fill="#4338ca" stroke="#a5b4fc" strokeWidth="2" />
          {Array.from({ length: 15 }).map((_, i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const gold = g !== null && i < g;
            return (
              <g key={i}>
                <circle cx={40 + col * 18} cy={100 - row * 22} r="8.5" fill={g === null ? '#64748b' : gold ? '#facc15' : '#cbd5e1'} stroke={gold ? '#b45309' : '#475569'} strokeWidth="1.5" />
                <text x={40 + col * 18} y={104 - row * 22} fontSize="8" fontWeight="900" textAnchor="middle" fill={gold ? '#78350f' : '#334155'} fontFamily="Nunito, sans-serif">
                  {g === null ? '?' : gold ? '10' : '5'}
                </text>
              </g>
            );
          })}
        </svg>
        <span className="text-[11px] font-black text-slate-300">
          {g === null ? 'Test a guess to fill the jar' : `${g} × 10¢ + ${15 - g} × 5¢`}
        </span>
      </div>
    );
  }
  if (task.key === 'savings') {
    const w = tested ? tested.g : 0;
    const mia = 20 + 5 * w, leo = 50 + 2 * w;
    const scale = 150 / Math.max(120, mia, leo);
    return (
      <div className="flex flex-col gap-1.5 w-[170px] shrink-0">
        <span className="text-[11px] font-black text-slate-300 text-center">Week {w}</span>
        {[['Mia', mia, 'from-amber-300 to-orange-400', '🐷'], ['Leo', leo, 'from-cyan-300 to-sky-500', '🐖']].map(([nm, amt, grad, em]) => (
          <div key={nm} className="flex flex-col gap-0.5">
            <div className="flex items-center justify-between text-xs font-900 text-white">
              <span>{em} {nm}</span><span className="text-amber-300">${amt}</span>
            </div>
            <div className="h-5 rounded-full bg-white/10 border border-white/15 overflow-hidden">
              <div className={`h-full rounded-full bg-gradient-to-r ${grad} transition-all duration-700`} style={{ width: `${Math.min(100, amt * scale / 1.5)}%` }} />
            </div>
          </div>
        ))}
        <span className={`text-[11px] font-black text-center ${mia === leo ? 'text-emerald-300' : 'text-slate-400'}`}>
          {mia === leo ? '⚖️ Equal!' : mia < leo ? `Leo leads by $${leo - mia}` : `Mia leads by $${mia - leo}`}
        </span>
      </div>
    );
  }
  // rectangle
  const w = tested ? tested.g : 8;
  const px = 5.2;
  const rw = Math.min(150, w * px + 20), rl = Math.min(150, (w + 5) * px + 20);
  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <svg width="128" height="98" viewBox="0 0 170 130" className="drop-shadow-[0_0_18px_rgba(56,189,248,0.6)]">
        <rect x={(170 - rl) / 2} y={(110 - rw * 0.7) / 2 + 4} width={rl} height={rw * 0.7} rx="6" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" strokeWidth="3" style={{ transition: 'all 0.6s ease' }} />
        <text x="85" y={(110 - rw * 0.7) / 2 - 1} fontSize="12" fontWeight="900" fill="#fde047" textAnchor="middle" fontFamily="Nunito, sans-serif">length = w + 5</text>
        <text x="85" y="66" fontSize="14" fontWeight="900" fill="#ffffff" textAnchor="middle" fontFamily="Nunito, sans-serif">{tested ? `w = ${w}` : 'w = ?'}</text>
      </svg>
      <span className="text-[11px] font-black text-slate-300">{tested ? `${w} by ${w + 5} → P = ${2 * (w + w + 5)}` : 'Test a width to draw it'}</span>
    </div>
  );
}

function EquationSolver({ taskIndex, onSolved }) {
  const task = SOLVER_TASKS[taskIndex];
  const choices = useMemo(() => [...task.choices].sort(() => Math.random() - 0.5), [taskIndex]);
  const [picked, setPicked] = useState(null);      // correct choice text once found
  const [wrongPick, setWrongPick] = useState(null);
  const [testIn, setTestIn] = useState('');
  const [tests, setTests] = useState([]);
  const [answerIn, setAnswerIn] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);

  const lastTest = tests[tests.length - 1] || null;

  const choose = c => {
    if (picked) return;
    if (c.ok) {
      setPicked(c.t);
      setWrongPick(null);
      speakKey('fb_correct_3');
    } else {
      setWrongPick(c.t);
      speakKey('fb_wrong_2');
    }
  };

  const runTest = () => {
    const g = parseFloat(testIn);
    if (Number.isNaN(g)) return;
    const r = task.test(g);
    const verdict = verdictOf(r.left, r.right);
    setTests(t => [...t, { g, ...r, verdict }].slice(-4));
    setTestIn('');
  };

  const checkAnswer = () => {
    const g = parseFloat(answerIn);
    if (Number.isNaN(g)) return;
    if (g === task.answer) {
      setSolved(true);
      setFeedback({ ok: true, text: `🎉 Amazing! ${task.varName} = ${task.answer} ${task.unit}. Both sides balance — you cracked it!` });
      onSolved();
      speakKey('fb_solved');
    } else {
      const r = task.test(g);
      const v = verdictOf(r.left, r.right);
      setFeedback({
        ok: false,
        text: `Not yet! Testing ${task.varName} = ${g} gives ${r.left} on the left and ${r.right} on the right — ${v === 'low' ? 'too low, try bigger' : 'too high, try smaller'}.`
      });
      speakKey('fb_wrong_1');
    }
  };

  const inputCls = 'bg-[#0e0626] border-2 border-cyan-400/60 rounded-xl px-3 py-2 text-white font-display font-900 text-base text-center outline-none focus:border-amber-400 w-28 sm:w-32';

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full min-h-0">
      {/* left: visual + facts */}
      <div className="md:col-span-2 flex flex-col items-center justify-center gap-2 min-w-0">
        <SolverVisual task={task} tested={lastTest} />
        <div className="text-left text-xs font-extrabold text-slate-100 flex flex-col gap-0.5">
          {task.facts.map(f => <p key={f}>• {f}</p>)}
          <p>• Solve for: <span className="text-white font-900">{task.ask}</span></p>
        </div>
      </div>

      {/* right: 3 steps */}
      <div className="md:col-span-3 flex flex-col gap-2 min-w-0">
        {/* Step 1 */}
        {!picked ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">Step 1 · Which equation matches the story?</span>
            {choices.map(c => (
              <button
                key={c.t}
                onClick={() => choose(c)}
                className={`text-left px-4 py-2 rounded-xl border-2 font-display font-900 text-sm sm:text-base cursor-pointer transition ${
                  wrongPick === c.t ? 'bg-rose-950/80 border-rose-400/60 text-rose-200 animate-shake' : 'bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-cyan-400/60'
                }`}
              >
                {c.t}
              </button>
            ))}
            {wrongPick && <p className="text-xs font-bold text-rose-200 bg-rose-950/70 border border-rose-400/40 rounded-lg px-3 py-1.5 fade-in-up">{task.wrongPick}</p>}
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-emerald-950/80 border-2 border-emerald-400/50 rounded-xl px-3 py-1.5 fade-in-up">
            <span className="text-emerald-300 text-sm">✓ Step 1</span>
            <span className="font-display font-900 text-white text-sm sm:text-base">{picked}</span>
          </div>
        )}

        {picked && (
          <>
            {/* Step 2 */}
            <div className="flex flex-col gap-1.5 fade-in-up">
              <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">Step 2 · Guess Tester (unlimited!)</span>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-900 text-slate-200 text-sm">{task.varName} =</span>
                <input
                  type="number"
                  value={testIn}
                  min={task.testRange[0]}
                  max={task.testRange[1]}
                  onChange={e => setTestIn(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && runTest()}
                  placeholder={`${task.testRange[0]}–${task.testRange[1]}`}
                  className={inputCls}
                />
                <button
                  onClick={runTest}
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-900 text-sm px-4 py-2 rounded-xl cursor-pointer transition hover:scale-105 shadow-md"
                >
                  🧪 Test
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {tests.length === 0 && <span className="text-slate-500 text-xs font-bold">Test a value to see both sides…</span>}
                {tests.slice(-3).map((t, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 bg-[#14082c]/90 border border-white/10 rounded-lg px-3 py-1 fade-in-up">
                    <span className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                      {task.varName} = {t.g}: {t.leftText} = <b className="text-cyan-200">{t.left}</b> vs <b className="text-amber-200">{t.right}</b>
                    </span>
                    <VerdictChip v={t.verdict} />
                  </div>
                ))}
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col gap-1.5 fade-in-up">
              <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">Step 3 · Final answer</span>
              <div className="flex items-center gap-2 flex-nowrap">
                <input
                  type="number"
                  placeholder={`Answer (${task.varName})`}
                  value={answerIn}
                  disabled={solved}
                  onChange={e => setAnswerIn(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !solved && checkAnswer()}
                  className="bg-[#0e0626] border-2 border-cyan-400/70 rounded-xl px-3 py-2 text-white font-display font-900 text-sm sm:text-base text-center outline-none focus:border-amber-400 w-32 shadow-inner"
                />
                <button
                  onClick={checkAnswer}
                  disabled={solved}
                  className="btn-gold text-sm font-900 px-4 py-1.5 shadow-lg hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Check ✨
                </button>
                <button
                  onClick={() => setShowHint(h => !h)}
                  className="bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-200 font-display font-900 text-xs sm:text-sm px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
                >
                  💡 Hint
                </button>
              </div>
              {showHint && <div className="px-3 py-1.5 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-xs font-bold fade-in-up">💡 {task.hint}</div>}
              {feedback && (
                <div className={`px-3 py-1.5 rounded-xl text-xs font-900 fade-in-up shadow-lg ${
                  feedback.ok ? 'bg-emerald-950/90 text-emerald-300 border-2 border-emerald-400/60' : 'bg-rose-950/90 text-rose-300 border-2 border-rose-400/60'
                }`}>
                  {feedback.text}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   SIMULATE PHASE SHELL — same layout as before: station tabs + activity box
   ========================================================================= */
export function SimulatePhase({ muted, onNext }) {
  const [station, setStation] = useState(1);
  const [actIdx, setActIdx] = useState(0);
  const [solvedSet, setSolvedSet] = useState({});

  const currentActivity = ACTIVITIES[station][actIdx];
  const actKey = `${station}-${actIdx}`;

  useEffect(() => {
    narrate(AUDIO_MAP[`sim_${station}_${actIdx + 1}`], !muted);
    return () => stopNarration();
  }, [station, actIdx, muted]);

  const markSolved = () => setSolvedSet(s => (s[actKey] ? s : { ...s, [actKey]: true }));

  const nextActivity = () => {
    if (actIdx < 2) {
      setActIdx(i => i + 1);
    } else if (station < 3) {
      setStation(s => s + 1);
      setActIdx(0);
    } else {
      onNext();
    }
  };

  const prevActivity = () => {
    if (actIdx > 0) {
      setActIdx(i => i - 1);
    } else if (station > 1) {
      setStation(s => s - 1);
      setActIdx(2);
    }
  };

  const stationDone = n => [0, 1, 2].every(i => solvedSet[`${n}-${i}`]);

  const renderActivity = () => {
    if (station === 1) {
      if (actIdx === 0) return <MysteryBag key={actKey} onSolved={markSolved} />;
      if (actIdx === 1) return <HotCold key={actKey} onSolved={markSolved} />;
      return <TicketTable key={actKey} onSolved={markSolved} />;
    }
    if (station === 2) {
      if (actIdx === 0) return <BuildTable key={actKey} onSolved={markSolved} />;
      if (actIdx === 1) return <SqueezeZone key={actKey} onSolved={markSolved} />;
      return <DecimalZoom key={actKey} onSolved={markSolved} />;
    }
    return <EquationSolver key={actKey} taskIndex={actIdx} onSolved={markSolved} />;
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Main Simulation Stations Glass Card Container */}
      <div className="w-full max-w-6xl max-h-[94vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-5 sm:p-7 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-hidden">
        {/* Cyan Accent Bar */}
        <div className="w-24 h-2 bg-cyan-400 rounded-full mb-2.5 shadow-[0_0_18px_rgba(56,189,248,0.85)] shrink-0" />

        {/* Card Header Title */}
        <h2 className="font-display font-900 text-2xl sm:text-3xl text-white flex items-center gap-3 mb-3.5 shrink-0">
          <span className="text-3xl sm:text-4xl">🧪</span>
          <span>Simulation Stations</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 w-full items-stretch flex-1 min-h-0 overflow-hidden">
          {/* Left Column: Station Sidebar Tabs */}
          <div className="md:col-span-4 flex flex-col justify-between gap-3 shrink-0">
            <div className="flex flex-col gap-3.5">
              {STATIONS.map(st => (
                <button
                  key={st.n}
                  onClick={() => {
                    setStation(st.n);
                    setActIdx(0);
                  }}
                  className={`p-4 sm:p-5 rounded-2xl border-2 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                    station === st.n
                      ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_22px_rgba(56,189,248,0.4)] scale-[1.02]'
                      : 'border-purple-500/25 bg-[#13082b]/80 text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0 ${
                      station === st.n ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                    }`}>
                      {st.icon}
                    </div>
                    <div>
                      <p className="font-display font-900 text-base sm:text-lg leading-tight">{st.title}</p>
                      <p className="text-xs font-extrabold text-slate-300 mt-0.5">{st.sub}</p>
                    </div>
                  </div>
                  <span className="text-base">{stationDone(st.n) ? '✅' : '🔓'}</span>
                </button>
              ))}
            </div>

            {/* Bottom Left CTA Button */}
            <button
              onClick={onNext}
              className="btn-gold font-display font-900 text-base sm:text-lg py-4 px-6 shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition mt-2 w-full flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <span>Go to Practice Phase!</span>
              <span>→</span>
            </button>
          </div>

          {/* Right Column: Interactive Simulation Box */}
          <div className="md:col-span-8 bg-[#13092e]/95 border-2 border-purple-400/35 rounded-3xl p-5 sm:p-6 flex flex-col justify-between shadow-inner flex-1 min-h-0 overflow-hidden">
            <div className="flex flex-col flex-1 min-h-0 justify-between">
              {/* Header Row */}
              <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-3 shrink-0">
                <h3 className="font-display font-900 text-2xl sm:text-3xl text-cyan-300 flex items-center gap-3">
                  <span className="text-3xl sm:text-4xl">{currentActivity.icon}</span>
                  <span>{currentActivity.title}</span>
                </h3>
                <div className="flex items-center gap-2">
                  {solvedSet[actKey] && (
                    <span className="font-display font-900 text-xs sm:text-sm text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-400/50 whitespace-nowrap">✓ Solved</span>
                  )}
                  <span className="font-display font-900 text-xs sm:text-sm text-slate-200 bg-white/10 px-4 py-1 rounded-full border border-white/15 whitespace-nowrap">
                    Activity {actIdx + 1} of 3
                  </span>
                </div>
              </div>

              {/* Activity Description */}
              <p className="text-slate-100 text-base sm:text-lg leading-relaxed font-extrabold mb-3 shrink-0">
                {currentActivity.desc}
              </p>

              {/* Interactive box */}
              <div className="flex flex-col bg-[#1e1342]/95 border-2 border-cyan-400/40 rounded-2xl p-3 sm:p-4 shadow-xl flex-1 min-h-0 overflow-y-auto">
                <div className="w-full my-auto">{renderActivity()}</div>
              </div>
            </div>

            {/* Bottom Activity Step Buttons */}
            <div className="flex items-center justify-between border-t border-white/15 pt-4 mt-3 shrink-0">
              <button
                onClick={prevActivity}
                disabled={station === 1 && actIdx === 0}
                className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/25 text-white font-display font-900 text-sm sm:text-base px-6 py-2.5 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
              >
                ← Previous Activity
              </button>

              <button
                onClick={nextActivity}
                className="btn-gold text-sm sm:text-base font-900 px-8 py-2.5 rounded-full flex items-center gap-2 shadow-lg hover:scale-105 transition cursor-pointer"
              >
                <span>{station === 3 && actIdx === 2 ? 'Go to Practice Phase' : 'Next Activity'}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
