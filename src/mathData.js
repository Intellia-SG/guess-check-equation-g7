/* =========================================================================
   MATH DATA & PROCEDURAL QUESTION GENERATOR
   Procedurally generates unbounded non-repeating Grade 7 questions on
   Guess & Check (trial and improvement) and solving equations.
   ========================================================================= */

export const WESTERN_NAMES = [
  "Leo", "Emma", "Alex", "Oliver", "Sophia", "Jack", "Maya", "Lucas",
  "Ethan", "Chloe", "Noah", "Liam", "Harper", "Ava", "Mason", "Ella",
  "James", "Mia", "Logan", "Charlotte"
];

export const PRACTICE_WORLDS = [
  { id: 0, name: "Number Guess Arcade", icon: "🎯", range: "Q1–10", difficulty: 1, kinds: ['verdict', 'solution_pick'] },
  { id: 1, name: "Balance Bridge", icon: "⚖️", range: "Q11–20", difficulty: 1, kinds: ['solve1', 'solution_pick', 'verdict'] },
  { id: 2, name: "Ticket Booth Town", icon: "🎟️", range: "Q21–30", difficulty: 2, kinds: ['word_tickets', 'bracket_next'] },
  { id: 3, name: "Coin Cavern", icon: "🪙", range: "Q31–40", difficulty: 2, kinds: ['word_coins', 'verdict', 'bracket_next'] },
  { id: 4, name: "Two-Step Tower", icon: "🏰", range: "Q41–50", difficulty: 2, kinds: ['solve2', 'model', 'bracket_next'] },
  { id: 5, name: "Barnyard Legs", icon: "🐄", range: "Q51–60", difficulty: 3, kinds: ['word_legs', 'solve2', 'model'] },
  { id: 6, name: "Rocket Balance Lab", icon: "🚀", range: "Q61–70", difficulty: 3, kinds: ['both_sides', 'solve2', 'bracket_next'] },
  { id: 7, name: "Square Canyon", icon: "⛰️", range: "Q71–80", difficulty: 3, kinds: ['trial_bracket', 'trial_round'] },
  { id: 8, name: "Bracket Bakery", icon: "🥐", range: "Q81–90", difficulty: 4, kinds: ['bracket_eq', 'model', 'both_sides', 'trial_bracket'] },
  { id: 9, name: "Grand Master Vault", icon: "🏆", range: "Q91–100", difficulty: 4, kinds: ['age', 'consecutive', 'perimeter', 'negative', 'trial_round', 'word_legs'] }
];

/* ------------------------------- helpers -------------------------------- */
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function formatNum(val) {
  if (Number.isInteger(val)) return val.toString().replace('-', '−');
  return Number(val.toFixed(2)).toString().replace('-', '−');
}

// "3x + 5" / "3x − 5" / "x + 5"
export function lin(a, b, v = 'x') {
  const coef = a === 1 ? v : a === -1 ? `−${v}` : `${formatNum(a)}${v}`;
  if (b === 0) return coef;
  return b > 0 ? `${coef} + ${b}` : `${coef} − ${Math.abs(b)}`;
}

// Build 4 unique options (correct first) — numeric
function numericOptions(correct, distractors, unit = '') {
  const good = formatNum(correct);
  const seen = new Set([good]);
  const out = [];
  for (const d of distractors) {
    if (!Number.isFinite(d)) continue;
    const f = formatNum(d);
    if (!seen.has(f)) {
      seen.add(f);
      out.push(f);
    }
  }
  let bump = 1;
  while (out.length < 3 && bump < 40) {
    for (const cand of [correct + bump, correct - bump]) {
      const f = formatNum(cand);
      if (!seen.has(f) && out.length < 3) {
        seen.add(f);
        out.push(f);
      }
    }
    bump++;
  }
  const u = unit ? ` ${unit}` : '';
  return shuffleWithCorrect(`${good}${u}`, out.slice(0, 3).map(o => `${o}${u}`));
}

function textOptions(correct, distractors) {
  const seen = new Set([correct]);
  const out = [];
  for (const d of distractors) {
    if (!seen.has(d)) {
      seen.add(d);
      out.push(d);
    }
  }
  return shuffleWithCorrect(correct, out.slice(0, 3));
}

function shuffleWithCorrect(correct, others) {
  const all = shuffle([correct, ...others]);
  return { options: all, correctIndex: all.indexOf(correct) };
}

const VERDICT_LOW = "Too low — try a bigger x";
const VERDICT_HIGH = "Too high — try a smaller x";
const VERDICT_OK = "Exactly right — it works!";
const VERDICT_UNSURE = "Cannot tell without checking";

/* ----------------------------- archetypes ------------------------------- */
const BUILDERS = {
  /* Read a guess-and-check result and give the verdict */
  verdict(name, diff) {
    const a = randInt(2, 3 + diff * 2);
    const b = randInt(1, 12);
    const s = randInt(3, 12);
    const c = a * s + b;
    let g = s + pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    if (g < 1) g = s + randInt(1, 3);
    if (Math.random() < 0.15) g = s;
    const R = a * g + b;
    const showResult = diff <= 1;

    const prompt = showResult
      ? `${name} is solving ${a}x + ${b} = ${c} by guess and check. Trying x = ${g} makes the left side ${R}. What is the verdict?`
      : `${name} is solving ${a}x + ${b} = ${c}. Trying x = ${g}, what is the verdict on this guess?`;

    const correct = R < c ? VERDICT_LOW : R > c ? VERDICT_HIGH : VERDICT_OK;
    const opts = textOptions(correct, [VERDICT_LOW, VERDICT_HIGH, VERDICT_OK, VERDICT_UNSURE]);
    return {
      prompt,
      ...opts,
      diagramData: { mode: 'balance', left: `${a}x + ${b}`, right: c, ...(showResult ? { leftValue: R } : {}) },
      explanation: R === c
        ? `${a} × ${g} + ${b} = ${R} = ${c} ✓ — x = ${g} is the solution!`
        : `${a} × ${g} + ${b} = ${R}, and ${R} is ${R < c ? 'less' : 'more'} than ${c} → ${R < c ? 'too low' : 'too high'}.`,
      meta: { kind: 'verdict', a, b, c, g, R }
    };
  },

  /* Which value makes the equation true? */
  solution_pick(name) {
    const a = randInt(2, 6);
    const b = randInt(1, 15);
    const s = randInt(2, 12);
    const c = a * s + b;
    const opts = numericOptions(s, [s + 1, s - 1, c - b, (c + b) / a, s + 2]);
    return {
      prompt: `Which value of x makes ${a}x + ${b} = ${c} true? Test each one!`,
      ...opts,
      diagramData: { mode: 'balance', left: `${a}x + ${b}`, right: c },
      explanation: `x = ${s}: ${a} × ${s} + ${b} = ${c} ✓ — the two sides balance.`,
      meta: { kind: 'solution_pick', a, b, c, s }
    };
  },

  /* One-step equations on a balance */
  solve1(name) {
    const form = pick(['add', 'sub', 'mul', 'div']);
    let s, prompt, left, right, distr, explanation;
    if (form === 'add') {
      const a = randInt(3, 15); s = randInt(2, 20); right = s + a; left = `x + ${a}`;
      prompt = `${name} keeps a scale balanced: x + ${a} = ${right}. What is x?`;
      distr = [right + a, a - s, s + 1, right * a];
      explanation = `Undo +${a}: x = ${right} − ${a} = ${s}.`;
    } else if (form === 'sub') {
      const a = randInt(3, 15); s = randInt(a + 1, a + 20); right = s - a; left = `x − ${a}`;
      prompt = `${name} keeps a scale balanced: x − ${a} = ${right}. What is x?`;
      distr = [right - a, s + 1, s - 1, right * a];
      explanation = `Undo −${a}: x = ${right} + ${a} = ${s}.`;
    } else if (form === 'mul') {
      const a = randInt(2, 9); s = randInt(2, 12); right = a * s; left = `${a}x`;
      prompt = `${name} keeps a scale balanced: ${a}x = ${right}. What is x?`;
      distr = [right - a, right * a, s + 1, s - 1];
      explanation = `Undo ×${a}: x = ${right} ÷ ${a} = ${s}.`;
    } else {
      const a = randInt(2, 9); right = randInt(2, 12); s = a * right; left = `x ÷ ${a}`;
      prompt = `${name} keeps a scale balanced: x ÷ ${a} = ${right}. What is x?`;
      distr = [right / a, right + a, s + a, s - a];
      explanation = `Undo ÷${a}: x = ${right} × ${a} = ${s}.`;
    }
    const opts = numericOptions(s, distr);
    return {
      prompt,
      ...opts,
      diagramData: { mode: 'balance', left, right },
      explanation,
      meta: { kind: 'solve1', form, s, right }
    };
  },

  /* Two-step equations ax ± b = c */
  solve2(name) {
    const a = randInt(2, 9);
    const b = randInt(2, 15);
    const s = randInt(2, 12);
    const plus = Math.random() < 0.6;
    const c = plus ? a * s + b : a * s - b;
    const eq = plus ? `${a}x + ${b} = ${c}` : `${a}x − ${b} = ${c}`;
    const distr = plus
      ? [c - b, (c + b) / a, c / a - b, s + 1, s - 1]
      : [c + b, (c - b) / a, c / a + b, s + 1, s - 1];
    const opts = numericOptions(s, distr);
    return {
      prompt: `Solve ${eq}. (Guess and check, or undo the steps!)`,
      ...opts,
      diagramData: { mode: 'balance', left: plus ? `${a}x + ${b}` : `${a}x − ${b}`, right: c },
      explanation: plus
        ? `${a}x = ${c} − ${b} = ${c - b}, so x = ${c - b} ÷ ${a} = ${s}.`
        : `${a}x = ${c} + ${b} = ${c + b}, so x = ${c + b} ÷ ${a} = ${s}.`,
      meta: { kind: 'solve2', a, b, c, s, plus }
    };
  },

  /* Variables on both sides: ax + b = cx + d */
  both_sides(name) {
    const s = randInt(2, 10);
    const c = randInt(1, 4);
    const a = c + randInt(1, 4);
    const b = randInt(0, 10);
    const d = (a - c) * s + b;
    const left = b === 0 ? `${a}x` : `${a}x + ${b}`;
    const right = `${c === 1 ? '' : c}x + ${d}`;
    const opts = numericOptions(s, [(d + b) / (a - c), (d - b) / (a + c), s + 1, s - 1, d - b]);
    return {
      prompt: `${name} balances two sides: ${left} = ${right}. Find x.`,
      ...opts,
      diagramData: { mode: 'balance', left, right, both: true },
      explanation: `Take ${c === 1 ? '' : c}x from both sides: ${a - c === 1 ? '' : a - c}x${b ? ` + ${b}` : ''} = ${d}, so x = ${s}.`,
      meta: { kind: 'both_sides', a, b, c, d, s }
    };
  },

  /* Squeeze: pick the smartest next guess */
  bracket_next(name) {
    const a = randInt(2, 5);
    const b = randInt(1, 12);
    const s = randInt(6, 18);
    const c = a * s + b;
    const L = s - randInt(2, 4);
    const H = s + randInt(2, 4);
    const m = Math.floor((L + H) / 2);
    const opts = numericOptions(m, [L, H, L - 1, H + 1]);
    return {
      prompt: `For ${a}x + ${b} = ${c}: x = ${L} was too low and x = ${H} was too high. What is the smartest next guess?`,
      ...opts,
      diagramData: { mode: 'numberline', low: L, high: H },
      explanation: `The answer is trapped between ${L} and ${H}, so test a value in the middle — like ${m}.`,
      meta: { kind: 'bracket_next', a, b, c, s, L, H, m }
    };
  },

  /* Ticket problem */
  word_tickets(name) {
    const N = randInt(8, 16);
    const A = randInt(5, 9);
    const C = randInt(2, A - 2);
    const s = randInt(2, N - 2);
    const T = A * s + C * (N - s);
    let g1 = s - randInt(1, 3);
    let g2 = s + randInt(1, 3);
    if (g1 < 0) g1 = 0;
    if (g2 > N) g2 = N;
    const rows = [g1, g2].map(g => {
      const total = A * g + C * (N - g);
      return { guess: g, result: total, verdict: total < T ? 'low' : total > T ? 'high' : 'ok' };
    });
    const opts = numericOptions(s, [N - s, s + 1, s - 1, Math.round(T / (A + C))], 'adult tickets');
    return {
      prompt: `${name} sold ${N} tickets for $${T}. Adult tickets cost $${A} and child tickets cost $${C}. How many adult tickets were sold?`,
      ...opts,
      diagramData: { mode: 'table', rows, target: `$${T}`, head: ['Adults', 'Total $'] },
      explanation: `${s} adults: ${s}×${A} + ${N - s}×${C} = ${A * s} + ${C * (N - s)} = ${T} ✓`,
      meta: { kind: 'word_tickets', N, A, C, s, T }
    };
  },

  /* Coin problem */
  word_coins(name) {
    const N = randInt(8, 16);
    const [v1, v2] = pick([[5, 10], [10, 20], [10, 50], [20, 50], [5, 20]]);
    const s = randInt(2, N - 2); // number of v2 coins
    const T = v2 * s + v1 * (N - s);
    let g1 = s - randInt(1, 3);
    let g2 = s + randInt(1, 3);
    if (g1 < 0) g1 = 0;
    if (g2 > N) g2 = N;
    const rows = [g1, g2].map(g => {
      const total = v2 * g + v1 * (N - g);
      return { guess: g, result: total, verdict: total < T ? 'low' : total > T ? 'high' : 'ok' };
    });
    const opts = numericOptions(s, [N - s, s + 1, s - 1, Math.round(T / (v1 + v2))], 'coins');
    return {
      prompt: `${name}'s jar has ${N} coins, all ${v1}¢ or ${v2}¢, worth ${T}¢ altogether. How many ${v2}¢ coins are there?`,
      ...opts,
      diagramData: { mode: 'table', rows, target: `${T}¢`, head: [`${v2}¢ coins`, 'Total ¢'] },
      explanation: `${s} coins of ${v2}¢: ${s}×${v2} + ${N - s}×${v1} = ${v2 * s} + ${v1 * (N - s)} = ${T}¢ ✓`,
      meta: { kind: 'word_coins', N, v1, v2, s, T }
    };
  },

  /* Heads and legs */
  word_legs(name) {
    const N = randInt(8, 20);
    const s = randInt(2, N - 2); // cows
    const L = 2 * (N - s) + 4 * s;
    let g1 = s - randInt(1, 3);
    let g2 = s + randInt(1, 3);
    if (g1 < 0) g1 = 0;
    if (g2 > N) g2 = N;
    const rows = [g1, g2].map(g => {
      const legs = 2 * (N - g) + 4 * g;
      return { guess: g, result: legs, verdict: legs < L ? 'low' : legs > L ? 'high' : 'ok' };
    });
    const opts = numericOptions(s, [N - s, s + 1, s - 1, L / 4], 'cows');
    return {
      prompt: `A farm has ${N} animals — chickens (2 legs) and cows (4 legs) — with ${L} legs in total. How many cows are on the farm?`,
      ...opts,
      diagramData: { mode: 'table', rows, target: `${L} legs`, head: ['Cows', 'Legs'] },
      explanation: `${s} cows: ${s}×4 + ${N - s}×2 = ${4 * s} + ${2 * (N - s)} = ${L} legs ✓`,
      meta: { kind: 'word_legs', N, s, L }
    };
  },

  /* Turn a story into an equation */
  model(name) {
    const a = randInt(2, 9);
    let b = randInt(2, 15);
    while (b === a) b = randInt(2, 15);
    const s = randInt(2, 12);
    const c = a * s + b;
    const template = pick(['number', 'taxi', 'age']);
    let prompt, correct, distr, emoji, caption;
    if (template === 'number') {
      prompt = `${name} thinks of a number, multiplies it by ${a}, then adds ${b}. The answer is ${c}. Which equation matches?`;
      correct = `${a}x + ${b} = ${c}`;
      distr = [`${a}(x + ${b}) = ${c}`, `${b}x + ${a} = ${c}`, `${a}x − ${b} = ${c}`, `x + ${a + b} = ${c}`];
      emoji = '🧠'; caption = 'a secret number';
    } else if (template === 'taxi') {
      prompt = `A taxi charges $${b} to start plus $${a} for every km. A ride of x km costs $${c}. Which equation matches?`;
      correct = `${a}x + ${b} = ${c}`;
      distr = [`${b}x + ${a} = ${c}`, `${a + b}x = ${c}`, `${a}x − ${b} = ${c}`, `${a}(x + ${b}) = ${c}`];
      emoji = '🚕'; caption = 'start fee + $ per km';
    } else {
      const k = randInt(2, 8);
      const T = 2 * s + k;
      prompt = `${name} is x years old. ${name}'s brother is ${k} years older. Together they are ${T} years old. Which equation matches?`;
      correct = `x + (x + ${k}) = ${T}`;
      distr = [`x + ${k} = ${T}`, `x + (x − ${k}) = ${T}`, `${k}x = ${T}`, `2x − ${k} = ${T}`];
      emoji = '🎂'; caption = 'two ages add up';
      const opts2 = textOptions(correct, distr);
      return {
        prompt,
        ...opts2,
        diagramData: { mode: 'story', emoji, caption },
        explanation: `Brother = x + ${k}, so together: x + (x + ${k}) = ${T}, giving x = ${s}.`,
        meta: { kind: 'model_age', k, T, s }
      };
    }
    const opts = textOptions(correct, distr);
    return {
      prompt,
      ...opts,
      diagramData: { mode: 'story', emoji, caption },
      explanation: `Multiply x by ${a}, then add ${b}: ${a}x + ${b} = ${c}. (Check: x = ${s} works!)`,
      meta: { kind: 'model_lin', a, b, c, s }
    };
  },

  /* Trial: which two whole numbers is the solution between? */
  trial_bracket(name) {
    const forms = [
      { label: 'x²', f: x => x * x },
      { label: 'x³', f: x => x * x * x },
      { label: 'x² + x', f: x => x * x + x },
      { label: 'x² − x', f: x => x * x - x }
    ];
    const form = pick(forms);
    const k = randInt(3, 9);
    const lo = form.f(k);
    const hi = form.f(k + 1);
    const n = randInt(lo + 1, hi - 1);
    const correct = `Between ${k} and ${k + 1}`;
    const opts = textOptions(correct, [
      `Between ${k - 1} and ${k}`,
      `Between ${k + 1} and ${k + 2}`,
      `Between ${k - 2} and ${k - 1}`,
      `Between ${k + 2} and ${k + 3}`
    ]);
    return {
      prompt: `${name} solves ${form.label} = ${n} by trial and improvement. Between which two consecutive whole numbers does x lie?`,
      ...opts,
      diagramData: { mode: 'story', emoji: '⛰️', caption: `${form.label} = ${n}` },
      explanation: `At x = ${k} the value is ${lo} (< ${n}); at x = ${k + 1} it is ${hi} (> ${n}). So x is between ${k} and ${k + 1}.`,
      meta: { kind: 'trial_bracket', label: form.label, k, n, lo, hi }
    };
  },

  /* Trial to 1 d.p.: use the midpoint test */
  trial_round(name) {
    let n, t, m, m2, root;
    for (let tries = 0; tries < 200; tries++) {
      n = randInt(10, 90);
      if (Number.isInteger(Math.sqrt(n))) continue;
      root = Math.sqrt(n);
      t = Math.floor(root * 10) / 10;
      m = Math.round((t + 0.05) * 100) / 100;
      m2 = m * m;
      if (Math.abs(m2 - n) > 0.04) break;
    }
    const tLow = Math.round(t * 10) / 10;
    const tHigh = Math.round((t + 0.1) * 10) / 10;
    const answer = root >= m ? tHigh : tLow;
    const wrongAns = root >= m ? tLow : tHigh;
    const opts = numericOptions(answer, [wrongAns, tHigh + 0.1, tLow - 0.1, Math.round(root)]);
    const sq = v => (v * v).toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
    return {
      prompt: `${name} solves x² = ${n}. Tests: ${tLow}² = ${sq(tLow)} (low), ${tHigh}² = ${sq(tHigh)} (high), and the midpoint ${m}² = ${sq(m)}. What is x to 1 decimal place?`,
      ...opts,
      diagramData: { mode: 'numberline', low: tLow, high: tHigh, decimal: true, mid: m },
      explanation: `${m}² = ${sq(m)} is ${m2 < n ? 'below' : 'above'} ${n}, so x is ${m2 < n ? 'above' : 'below'} ${m} → x ≈ ${formatNum(answer)}.`,
      meta: { kind: 'trial_round', n, t, m, answer, root }
    };
  },

  /* Brackets: a(x + b) = c */
  bracket_eq(name) {
    const a = randInt(2, 6);
    const b = randInt(1, 8);
    const s = randInt(1, 10);
    const c = a * (s + b);
    const opts = numericOptions(s, [c / a + b, (c - b) / a, c / a, s + 1, c - a * b]);
    return {
      prompt: `Solve ${a}(x + ${b}) = ${c}. Try dividing both sides by ${a} first!`,
      ...opts,
      diagramData: { mode: 'balance', left: `${a}(x + ${b})`, right: c },
      explanation: `Divide by ${a}: x + ${b} = ${c / a}, so x = ${c / a} − ${b} = ${s}.`,
      meta: { kind: 'bracket_eq', a, b, c, s }
    };
  },

  /* Age puzzle */
  age(name) {
    const s = randInt(6, 16);
    const k = randInt(2, 8);
    const T = 2 * s + k;
    const opts = numericOptions(s, [T - k, s + k, (T + k) / 2 + 1, s - 1], 'years');
    return {
      prompt: `${name} is x years old and has a brother who is ${k} years older. Their ages add up to ${T}. How old is ${name}?`,
      ...opts,
      diagramData: { mode: 'story', emoji: '👫', caption: `x + (x + ${k}) = ${T}` },
      explanation: `2x + ${k} = ${T} → 2x = ${T - k} → x = ${s}. Check: ${s} + ${s + k} = ${T} ✓`,
      meta: { kind: 'age', s, k, T }
    };
  },

  /* Consecutive numbers */
  consecutive(name) {
    const s = randInt(5, 30);
    const T = 3 * s + 3;
    const opts = numericOptions(s, [s + 1, s + 2, s - 1, T / 3 + 1]);
    return {
      prompt: `Three consecutive whole numbers add up to ${T}. What is the smallest of them?`,
      ...opts,
      diagramData: { mode: 'story', emoji: '🔢', caption: `x + (x+1) + (x+2) = ${T}` },
      explanation: `3x + 3 = ${T} → x = ${s}. The numbers are ${s}, ${s + 1}, ${s + 2}.`,
      meta: { kind: 'consecutive', s, T }
    };
  },

  /* Rectangle perimeter */
  perimeter(name) {
    const w = randInt(4, 16);
    const k = randInt(2, 9);
    const P = 4 * w + 2 * k;
    const opts = numericOptions(w, [P / 4, (P - k) / 4, w + k, P / 2 - k], 'cm');
    return {
      prompt: `${name}'s rectangle has a length ${k} cm more than its width. Its perimeter is ${P} cm. What is the width?`,
      ...opts,
      diagramData: { mode: 'story', emoji: '📐', caption: `2(x + x + ${k}) = ${P}` },
      explanation: `2(2x + ${k}) = ${P} → 2x + ${k} = ${P / 2} → x = ${w}. Length = ${w + k}.`,
      meta: { kind: 'perimeter', w, k, P }
    };
  },

  /* Negative solutions */
  negative(name) {
    const a = randInt(2, 6);
    const s = -randInt(1, 8);
    const b = randInt(6, 20);
    const c = a * s + b;
    const opts = numericOptions(s, [-s, (c + b) / a, s + 1, (c - b) / a + 1, s - 1]);
    return {
      prompt: `Solve ${a}x + ${b} = ${c}. Careful — the answer can be negative!`,
      ...opts,
      diagramData: { mode: 'balance', left: `${a}x + ${b}`, right: c },
      explanation: `${a}x = ${c} − ${b} = ${c - b}, so x = ${c - b} ÷ ${a} = ${formatNum(s)}.`,
      meta: { kind: 'negative', a, b, c, s }
    };
  }
};

/**
 * Generate a procedural question for a given world
 */
export function makeQuestion(worldIndex = 0) {
  const world = PRACTICE_WORLDS[worldIndex] || PRACTICE_WORLDS[0];
  const name = pick(WESTERN_NAMES);
  const kind = pick(world.kinds);
  const built = BUILDERS[kind](name, world.difficulty);
  return {
    world,
    name,
    kind,
    prompt: built.prompt,
    correctIndex: built.correctIndex,
    options: built.options,
    diagramData: built.diagramData,
    explanation: built.explanation,
    meta: built.meta
  };
}
