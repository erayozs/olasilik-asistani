/* English translation of ../independence.js — keep logic in sync */
/* Step-by-step interactive walkthrough — 3.8 Independent Events
   Sources: Week 5 p.24–56; Week 6 p.1–24.
   PT.registerWalk({ topic: '3.8', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = lecture-note examples (52 cards Ace & Spade, 2 dice E/F/G counterexample Week 5 p.27, parallel system Week 5 p.41–42,
             at least 1 success Week 5 p.32–35, 5 before 7 = 2/5 Week 5 p.43–45, Problem of Points, Gambler's Ruin A=5 B=10 Week 5 p.56);
   other seed = fresh clean numbers via PT.rng(seed).
   Pure part (scenario, calculators) is tested in Node: tests/walk-independence.test.js. DOM only inside mount(). */
(function () {
  'use strict';
  const PT = window.PT;
  const Frac = PT.Frac;
  const C = PT.comb;
  const F = (a, b) => (b === undefined ? PT.F(a) : new Frac(a, b));
  const ZERO = F(0), ONE = F(1);

  // ------------------------------------------------------------------ pure math helpers
  function powF(f, k) {
    f = F(f);
    if (k === 0) return ONE;
    const kb = BigInt(k);
    return new Frac(f.n ** kb, f.d ** kb);
  }
  function pf(x) {
    x = F(x);
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const f4 = (x) => F(x).dec(4);
  const f3 = (x) => Number(x).toFixed(3);
  const f2 = (x) => Number(x).toFixed(2);
  const DICE_WAYS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };

  function sysRel(topo, ps) {
    const fs = ps.map((p) => F(p));
    if (topo === 'parallel') return ONE.sub(fs.reduce((a, p) => a.mul(ONE.sub(p)), ONE));
    if (topo === 'series') return fs.reduce((a, p) => a.mul(p), ONE);
    // par-of-ser: (B1 — B2) || B3
    const top = fs[0].mul(fs[1]);
    return ONE.sub(ONE.sub(top).mul(ONE.sub(fs[2])));
  }
  function pointsProb(n, m, p) {
    p = F(p);
    const q = ONE.sub(p), tot = m + n - 1;
    let s = ZERO;
    for (let k = n; k <= tot; k++) s = s.add(F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)));
    return s;
  }
  function gamblerProb(i, N, p) {
    p = F(p);
    if (p.eq(F(1, 2))) return F(i, N);
    const r = ONE.sub(p).div(p);
    return ONE.sub(powF(r, i)).div(ONE.sub(powF(r, N)));
  }

  // Multiple-choice builder: shuffles the options with r, moves the why map to the new indices
  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ scenario pieces (pure, no DOM)
  function makeDefQ(r, def) {
    const pE = def ? F('0.4') : F(r.pick(['0.2', '0.3', '0.4', '0.5', '0.6']));
    const pF = def ? F('0.5') : F(r.pick(['0.2', '0.3', '0.4', '0.5', '0.6']));
    const pEF = pE.mul(pF);
    const pEFc = pE.mul(ONE.sub(pF));
    const pUnion = pE.add(pF).sub(pEF);
    const wrongAdd = pE.add(pF);
    const q = `E and F are independent events with P(E) = ${pf(pE)} and P(F) = ${pf(pF)}. What is P(EF<sup>c</sup>)?`;
    const cands = [
      { v: pf(pEFc), why: null },
      { v: pf(pEF), why: `This is P(EF) = P(E)P(F). The question asks for P(EF<sup>c</sup>) = P(E)(1 − P(F)) = ${pf(pE)}·${pf(ONE.sub(pF))} = ${pf(pEFc)}.` },
      { v: pf(pUnion), why: `This is P(E ∪ F) = P(E) + P(F) − P(EF).` },
      { v: pf(ONE.sub(pF)), why: `This is only P(F<sup>c</sup>). By Prop. 4.1 you still have to multiply it by P(E).` },
    ];
    // If a value repeats, switch to an alternative
    const seen = new Set([cands[0].v]);
    const alts = [pf(ONE.sub(pE)), pf(pE), pf(ONE.sub(pEF)), pf(wrongAdd.gt(ONE) ? ONE.sub(pE).mul(ONE.sub(pF)) : wrongAdd)];
    for (let i = 1; i < cands.length; i++) {
      if (seen.has(cands[i].v)) {
        const alt = alts.find((a) => !seen.has(a));
        cands[i] = { v: alt, why: `The correct value, by Prop. 4.1, is P(EF<sup>c</sup>) = P(E)(1 − P(F)) = ${pf(pEFc)}.` };
      }
      seen.add(cands[i].v);
    }
    const why = {};
    cands.slice(1).forEach((c, i) => { why[i + 1] = c.why; });
    return mcq(r, q, cands.map((c) => c.v), 0,
      `Prop. 4.1 (Week 5 p.26): if E and F are independent, then E and F<sup>c</sup> are also independent ⇒ P(EF<sup>c</sup>) = ${pf(pE)} × ${pf(ONE.sub(pF))} = ${pf(pEFc)}.`, why, { optw: 130 });
  }

  function makeTableCheck(r, def) {
    if (def) {
      // 52-card 2×2 table: Ace (E) vs Spade (F) — Week 5 p.25
      const a = 1, b = 3, c = 12, d = 36, N = 52;
      const pE = F(4, 52), pF = F(13, 52), pEF = F(1, 52), prod = pE.mul(pF);
      return {
        label: '52 playing cards (Week 5 p.25): E = Ace, F = Spade',
        rowLbl: ['Ace (E)', 'Not an ace (E<sup>c</sup>)'], colLbl: ['Spade (F)', 'Not a spade (F<sup>c</sup>)'],
        a, b, c, d, N, pE, pF, pEF, prod, indep: true,
        q: mcq(r, 'Which statement about the events Ace (E) and Spade (F) in a 52-card deck is true?',
          ['They are independent: P(EF) = 1/52 = (4/52)(13/52) = P(E)P(F)', 'They are dependent because the Ace of Spades belongs to both', 'They are mutually exclusive because suit and rank are different attributes', 'They are dependent because P(E|F) = 1/4 ≠ 1/13'],
          0, 'P(EF) = 1/52 = (1/13)(1/4) = P(E)P(F). Having a common outcome (the Ace of Spades) does not contradict independence — on the contrary, it is required!',
          { 1: 'If they had no common outcome (mutually exclusive), they would be dependent! Independence requires P(EF) = P(E)P(F) > 0.', 2: 'The Ace of Spades lies in both events, so they are not mutually exclusive.', 3: 'Among the 13 spades there is exactly 1 ace ⇒ P(E|F) = 1/13 = P(E).' })
      };
    }
    const wantIndep = r.chance(0.5);
    let a, b, c, d, N;
    for (let t = 0; t < 300; t++) {
      const r1 = r.int(1, 4), r2 = r.int(1, 4), c1 = r.int(1, 4), c2 = r.int(1, 4), k = r.pick([2, 3, 4, 5]);
      if (wantIndep) {
        a = r1 * c1 * k; b = r1 * c2 * k; c = r2 * c1 * k; d = r2 * c2 * k; N = a + b + c + d;
        if (N >= 40 && N <= 200) break;
      } else {
        const dl = r.pick([-1, 1]) * r.int(2, 5) * k;
        a = r1 * c1 * k + dl; b = r1 * c2 * k - dl; c = r2 * c1 * k - dl; d = r2 * c2 * k + dl; N = a + b + c + d;
        if (a > 0 && b > 0 && c > 0 && d > 0 && N >= 40 && N <= 200) {
          const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N);
          if (pEF.sub(pE.mul(pF)).abs().ge(F('0.03'))) break;
        }
      }
    }
    const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N), prod = pE.mul(pF), indep = pEF.eq(prod);
    return {
      label: `Production inspection table (N = ${N}): E = Day shift, F = Sound`,
      rowLbl: ['Day (E)', 'Night (E<sup>c</sup>)'], colLbl: ['Sound (F)', 'Defective (F<sup>c</sup>)'],
      a, b, c, d, N, pE, pF, pEF, prod, indep,
      q: mcq(r, 'Are the events E and F in the table independent?',
        [
          indep ? `Yes, independent: P(EF) = ${pEF.html()} = P(E)P(F)` : `No, dependent: P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()}`,
          indep ? 'No, dependent: the intersection is not empty' : `Yes, independent: every cell is positive`,
          'They are independent because they are mutually exclusive',
          'A table alone cannot show independence',
        ], 0,
        indep ? `P(EF) = ${pEF.html()} = (${pE.html()})(${pF.html()}) = P(E)P(F) ⇒ independent.` : `P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()} ⇒ dependent.`,
        { 1: 'A non-empty intersection is not a sign of dependence; for positive probabilities it is actually a prerequisite for independence.', 2: `Since a = ${a} > 0 they are not mutually exclusive; besides, mutually exclusive events with positive probability are dependent.`, 3: 'A 2×2 table gives all of P(E), P(F) and P(EF).' })
    };
  }

  function makeTriple(r, def) {
    const a = def ? 4 : r.int(1, 6), b = 7 - a;
    return {
      a, b,
      q: mcq(r, `With two dice, let E = {sum is 7}, F = {first die shows ${a}}, G = {second die shows ${b}}. What are P(E | FG) and the status of triple independence?`,
        [
          'P(E | FG) = 1 ≠ 1/6; pairwise independent but not triple independent',
          'P(E | FG) = 1/6 = P(E); triple independent',
          'P(E | FG) = 1/36; neither pairwise nor triple independent',
          'P(E | FG) = 0; E and FG are mutually exclusive',
        ], 0,
        `Once FG = {(${a},${b})} occurs, the sum is certainly ${a}+${b}=7 ⇒ P(E|FG) = 1 ≠ P(E) = 1/6 and P(EFG) = 1/36 ≠ 1/216 (Week 5 p.27).`,
        { 1: `If the first die is ${a} and the second is ${b}, the sum is certainly 7 (probability 1, not 1/6).`, 2: 'P(EF)=P(EG)=P(FG)=1/36=(1/6)(1/6), so pairwise independence holds.', 3: `(${a},${b}) is itself an outcome with sum 7, so E and FG are not mutually exclusive!` })
    };
  }

  function makeSys(r, def) {
    if (def) {
      const ps = [F('0.8'), F('0.7'), F('0.5')];
      return { topo: 'parallel', ps, allFail: F('0.03'), rel: sysRel('parallel', ps) };
    }
    const topo = r.pick(['parallel', 'parallel', 'par-of-ser']);
    const pool = ['0.5', '0.6', '0.7', '0.8', '0.9'];
    const ps = [F(r.pick(pool)), F(r.pick(pool)), F(r.pick(pool))];
    const rel = sysRel(topo, ps);
    const allFail = ps.reduce((a, p) => a.mul(ONE.sub(p)), ONE);
    const b1 = ps[0].mul(ps[1]);
    return { topo, ps, allFail, b1, rel };
  }

  function makeTrials(r, def) {
    const n = def ? 4 : r.pick([3, 4, 5]);
    const p = def ? F('0.2') : F(r.pick(['0.2', '0.25', '0.3', '0.4', '0.5']));
    const q = ONE.sub(p);
    const k = def ? 2 : r.int(1, n - 1);
    const pNone = powF(q, n);
    const pAt1 = ONE.sub(pNone);
    const pK = F(C.C(n, k)).mul(powF(p, k)).mul(powF(q, n - k));
    return { n, p, q, k, pNone, pAt1, pK };
  }

  function makeBeforePoints(r, def) {
    let s1 = 5, s2 = 7;
    if (!def) {
      const sums = [3, 4, 5, 6, 7, 8, 9, 10, 11];
      do { s1 = r.pick(sums); s2 = r.pick(sums); } while (s1 === s2 || DICE_WAYS[s1] === DICE_WAYS[s2]);
    }
    const pE = F(DICE_WAYS[s1], 36), pF = F(DICE_WAYS[s2], 36), pBefore = pE.div(pE.add(pF));
    const pn = def ? 2 : r.pick([2, 3]);
    const pm = def ? 3 : r.pick([2, 3]);
    const pp = def ? F(1, 2) : F(r.pick(['1/2', '1/3', '2/3', '0.4', '0.6']));
    const tot = pn + pm - 1;
    const pPts = pointsProb(pn, pm, pp);
    return { s1, s2, pE, pF, pNeither: ONE.sub(pE).sub(pF), pBefore, pn, pm, pp, tot, pPts };
  }

  function makeGambler(r, def) {
    if (def) {
      const i = 5, B = 10, N = 15, p = F('0.6'), q = F('0.4'), ratio = q.div(p);
      return { i, B, N, p, q, ratio, fair: F(i, N), ans: gamblerProb(i, N, p) };
    }
    const N = r.int(4, 7), i = r.int(1, N - 1), B = N - i;
    const p = F(r.pick(['1/3', '2/3', '2/5', '3/5']));
    const q = ONE.sub(p), ratio = q.div(p);
    return { i, B, N, p, q, ratio, fair: F(i, N), ans: gamblerProb(i, N, p) };
  }

  function makeQuiz(r, def) {
    const out = [];
    const pa = def ? F('0.3') : F(r.pick(['0.2', '0.3', '0.4']));
    const pb = def ? F('0.4') : F(r.pick(['0.3', '0.4', '0.5']));
    out.push(mcq(r, `Two events with P(E) = ${pf(pa)} and P(F) = ${pf(pb)} are <b>mutually exclusive</b>. Are they independent?`,
      [
        `They are dependent: P(EF) = 0 ≠ P(E)P(F) = ${pf(pa.mul(pb))}`,
        'They are independent because they have no outcomes in common',
        `They are independent because P(E∪F) = ${pf(pa.add(pb))} ≤ 1`,
        'It cannot be decided without knowing P(E|F)',
      ], 0,
      `Mutually exclusive events with positive probabilities can never be independent: P(EF) = 0 ≠ ${pf(pa.mul(pb))}.`,
      { 1: 'Mutually exclusive ≠ independent! Once one occurs, the other becomes impossible.', 2: 'P(E∪F) ≤ 1 says nothing about independence.', 3: 'Mutually exclusive ⇒ P(E|F) = 0 ≠ P(E), which we already know!' }));

    const p1 = def ? F('0.8') : F(r.pick(['0.7', '0.8', '0.9']));
    const p2 = def ? F('0.6') : F(r.pick(['0.5', '0.6', '0.7']));
    const par = ONE.sub(ONE.sub(p1).mul(ONE.sub(p2)));
    const ser = p1.mul(p2);
    out.push(mcq(r, `Two independent components work with probabilities ${pf(p1)} and ${pf(p2)}. What is the probability that the <b>parallel</b> system works?`,
      [pf(par), pf(ser), pf(ONE.sub(ser)), `${pf(p1)} + ${pf(p2)} = ${pf(p1.add(p2))}`], 0,
      `Parallel = 1 − (1−${pf(p1)})(1−${pf(p2)}) = 1 − ${pf(ONE.sub(p1).mul(ONE.sub(p2)))} = ${pf(par)} (Week 5 p.42).`,
      { 1: 'This is the probability of the series system (both must work).', 2: 'This is 1 − p₁p₂ = "at least one fails", not the system working.', 3: 'This even exceeds 1! You cannot add probabilities without subtracting the intersection.' }, { optw: 150 }));

    out.push(mcq(r, 'If three events E, F, G are pairwise independent (P(EF)=P(E)P(F), P(EG)=P(E)P(G), P(FG)=P(F)P(G)), are the three definitely independent together?',
      ['No: the condition P(EFG) = P(E)P(F)P(G) must be checked separately', 'Yes: the three pairwise equalities automatically imply the triple equality', 'Yes, but only if P(E) = P(F) = P(G)', 'No, because three events can never be independent'],
      0, 'Week 5 p.27–28: with two dice, E={sum=7}, F={1st=4}, G={2nd=3} are pairwise independent but P(EFG) = 1/36 ≠ 1/216.',
      { 1: 'A classic trap! The counterexample on Week 5 p.27 refutes it.', 2: 'In the counterexample P(E)=P(F)=P(G)=1/6 already, yet they are still not triple independent!', 3: 'Three fair coins all landing heads are triple independent.' }));

    const nP = def ? 3 : r.int(2, 4);
    let mP = def ? 2 : r.int(2, 4);
    if (nP === 2 && mP === 2) mP = 3;
    out.push(mcq(r, `In the problem of points (Week 5 p.46–48), A needs ${nP} successes and B needs ${mP} failures. How many trials do you look at in the solution?`,
      [String(nP + mP - 1), String(nP + mP), String(Math.max(nP, mP)), String(nP * mP)],
      0, `m + n − 1 = ${mP} + ${nP} − 1 = ${nP + mP - 1} trials. With this many trials a tie is impossible.`,
      { 1: 'Not m + n, but m + n − 1! (After m + n − 1 trials, one player has certainly reached the target.)', 2: 'The larger number alone is not enough; the other player can also collect points in the meantime.', 3: 'Not the product, but m + n − 1.' }, { optw: 110 }));

    let gi = 4, gB = 6;
    if (!def) { do { gi = r.int(2, 4); gB = r.int(5, 9); } while (gi * 2 === gB); }
    const gN = gi + gB;
    const fGiN = F(gi, gN), fGiB = F(gi, gB), fGbN = F(gB, gN);
    const lblF = (a, b, f) => (f.html() === `${a}/${b}` ? f.html() : `${a}/${b} = ${f.html()}`);
    out.push(mcq(r, `In Gambler's Ruin, A plays with ${gi} units and B with ${gB} units on a fair coin (p = 1/2). What is the probability that A wins?`,
      [lblF(gi, gN, fGiN), lblF(gi, gB, fGiB), '1/2', lblF(gB, gN, fGbN)],
      0, `Eq. (4.5): for p = 1/2, P_i = i / N = ${gi} / (${gi}+${gB}) = ${fGiN.html()}.`,
      { 1: `The denominator is not B = ${gB} but the total money N = i + B = ${gN}!`, 2: '1/2 holds only if the starting amounts are equal (i = B).', 3: 'This is the probability that B wins.' }, { optw: 140 }));

    return out;
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    return {
      seed, def,
      defQ: makeDefQ(rs, def),
      table: makeTableCheck(rs, def),
      triple: makeTriple(rs, def),
      sys: makeSys(r, def),
      trials: makeTrials(r, def),
      bp: makeBeforePoints(r, def),
      gambler: makeGambler(r, def),
      quiz: makeQuiz(rs, def),
    };
  }

  // ================================================================== DOM
  const STEPS = [
    { t: 'Intuition' },
    { t: 'Definition and sliders', sc: true },
    { t: 'Independent ≠ Exclusive', sc: true },
    { t: 'Pairwise ≠ Triple', sc: true },
    { t: 'Circuit lab', sc: true },
    { t: 'At least one success', sc: true },
    { t: 'Occurs first · Points', sc: true },
    { t: 'Gambler\'s Ruin', sc: true },
    { t: 'Summary and quiz', sc: true },
  ];

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;

  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('walk-indep-css')) return;
    const st = document.createElement('style');
    st.id = 'walk-indep-css';
    st.textContent = `
      .ind-split { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; align-items: start; }
      .ind-stepper { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
      .ind-st { font: 600 12px var(--mono); padding: 3px 8px; border-radius: 6px; background: var(--code); color: var(--muted); border: 1px solid var(--line); cursor: pointer; }
      .ind-st.done { background: var(--good-soft); color: var(--good); border-color: var(--good); }
      .ind-st.now { background: var(--acc); color: #fff; border-color: var(--acc); }
      .ind-st.fail { background: var(--bad-soft); color: var(--bad); border-color: var(--bad); }
      .ind-badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font: 700 12.5px var(--mono); }
      .ind-badge.ok { background: var(--good-soft); color: var(--good); }
      .ind-badge.bad { background: var(--bad-soft); color: var(--bad); }
      .ind-badge.warn { background: var(--warn-soft); color: var(--warn); }
      .ind-kv { display: grid; grid-template-columns: auto 1fr; gap: 3px 12px; font-size: 13.8px; margin: 6px 0; }
      .ind-kv dt { color: var(--muted); } .ind-kv dd { margin: 0; font-family: var(--mono); font-weight: 600; }
    `;
    document.head.appendChild(st);
  }

  // Numeric input: PT.checkNum accepts both fractions (2/5) and decimals (0.4)
  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="fraction / decimal" aria-label="answer">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Check</button><button class="btn ghost sm">Show</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const r = PT.checkNum(inp.value, sp.ans, sp.tol);
      if (!r.parsed) { fb.className = 'w-fb bad'; fb.innerHTML = 'Enter a valid number (a fraction like <code>2/5</code> or a decimal like <code>0.4</code>).'; return; }
      if (r.ok) { ok('✓ ' + (sp.ok || 'Correct!')); return; }
      const u = PT.Frac.parse(inp.value).toNumber();
      const tr = (sp.traps || []).find((t) => t[0](u));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Not yet, try again.');
    };
    bs[0].onclick = check;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    bs[1].onclick = () => { inp.value = sp.show; ok('→ ' + sp.sol); };
  }

  function mountMcq(slot, sp, onFirst) {
    slot.className = 'w-mcq';
    slot.innerHTML = `<div class="w-mq">${sp.q}</div><div class="w-opts"${sp.optw ? ` style="--optw:${sp.optw}px"` : ''}>${sp.opts.map((o, i) => `<button class="w-opt" data-i="${i}">${o}</button>`).join('')}</div><div class="w-fb"></div>`;
    const fb = slot.querySelector('.w-fb');
    let first = true;
    slot.querySelectorAll('.w-opt').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, right = i === sp.ans;
      slot.querySelectorAll('.w-opt').forEach((x) => x.classList.remove('right', 'wrong'));
      b.classList.add(right ? 'right' : 'wrong');
      fb.className = 'w-fb ' + (right ? 'ok' : 'bad');
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Not that one, try again.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chain(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountQ($(el, '#wq' + (i + 1)), sp, () => { if (sp.after) sp.after(); if (++solved === specs.length && done) done(); }));
  }
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  /* ---------------- 1 · Intuition: area diagram */
  function s1(el) {
    const PRESETS = [
      { id: 'card', name: '52 cards: Ace & Spade (Week 5 p.25)', pE: 4 / 52, pF: 13 / 52, pEF: 1 / 52,
        eL: 'Ace (E)', fL: 'Spade (F)', txt: 'Aces make up 1/13 of the deck. Even if you look only at the spades, 1 of the 13 cards (1/13) is an ace! Knowing the card is a spade <b>did not change</b> the proportion of aces at all ⇒ <b>Independent</b>.' },
      { id: 'dice7', name: '2 dice: Sum 7 & 1st die 4', pE: 6 / 36, pF: 6 / 36, pEF: 1 / 36,
        eL: 'Sum 7 (E)', fL: '1st die 4 (F)', txt: '6 of the 36 outcomes (1/6) have sum 7. Given that the first die is 4, 1 of the 6 outcomes (1/6) has sum 7: the proportion is the same ⇒ <b>Independent</b>.' },
      { id: 'dice8', name: '2 dice: Sum 8 & 1st die 4', pE: 5 / 36, pF: 6 / 36, pEF: 1 / 36,
        eL: 'Sum 8 (E)', fL: '1st die 4 (F)', txt: 'In general P(sum 8) = 5/36 ≈ 0.139. But if the first die is 4, the outcome (4,4) raises the proportion to 1/6 ≈ 0.167! The information changed the probability ⇒ <b>Dependent</b>.' },
      { id: 'disj', name: '52 cards: Ace & King (mutually exclusive)', pE: 4 / 52, pF: 4 / 52, pEF: 0,
        eL: 'Ace (E)', fL: 'King (F)', txt: 'If the card is a king, the chance that it is an ace <b>drops to zero</b> (0 ≠ 4/52)! Mutually exclusive events influence each other in the strongest possible way ⇒ <b>Dependent</b>.' },
    ];
    let cur = 0;
    el.innerHTML = `${kick('Intuition · Week 5 p.24–25')}<h2>When new information doesn't change the probability: independence</h2>
    <p>In conditional probability, once we learn F the sample space shrinks to F and the chance of E is updated from P(E) to P(E|F). But what if <b>the proportion of E within column F is exactly the same as the proportion of E in the whole box</b>?</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:10px" id="p1btns">${PRESETS.map((p, i) => `<button class="btn sm ${i === 0 ? 'primary' : 'ghost'}" data-i="${i}">${p.name}</button>`).join('')}</div>
      <svg class="w-chart" id="c1" viewBox="0 0 640 225" role="img" aria-label="Unit square area diagram"></svg>
      <p id="t1" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>Visual rule:</b> If the green bars in the left column (F) and the right column (F<sup>c</sup>) have <b>equal heights</b>, then P(E|F) = P(E|F<sup>c</sup>) = P(E); that is, E and F are <b>independent</b>. If the heights differ, they are <b>dependent</b>!</div>`;
    function draw() {
      const pr = PRESETS[cur];
      el.querySelectorAll('#p1btns button').forEach((b, i) => { b.className = 'btn sm ' + (i === cur ? 'primary' : 'ghost'); });
      const pEgF = pr.pEF / pr.pF, pEgFc = (pr.pE - pr.pEF) / (1 - pr.pF);
      const indep = Math.abs(pr.pEF - pr.pE * pr.pF) < 1e-9;
      const X0 = 56, Y0 = 28, W = 320, H = 160;
      const wF = W * pr.pF, wFc = W - wF;
      const h1 = H * pEgF, h2 = H * pEgFc, hAvg = H * pr.pE;
      let g = `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>`;
      // F and F^c panels
      g += `<rect x="${X0}" y="${Y0}" width="${wF}" height="${H}" fill="var(--acc)" opacity=".08"/>`;
      g += `<line x1="${X0 + wF}" x2="${X0 + wF}" y1="${Y0}" y2="${Y0 + H}" stroke="var(--ink)" stroke-width="1.5"/>`;
      // E areas (bottom to top)
      if (h1 > 0.3) g += `<rect x="${X0}" y="${Y0 + H - h1}" width="${wF}" height="${h1}" fill="var(--good)" opacity=".55"/>`;
      if (h2 > 0.3) g += `<rect x="${X0 + wF}" y="${Y0 + H - h2}" width="${wFc}" height="${h2}" fill="var(--good)" opacity=".32"/>`;
      // P(E) dashed reference line
      g += `<line x1="${X0 - 6}" x2="${X0 + W + 6}" y1="${Y0 + H - hAvg}" y2="${Y0 + H - hAvg}" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<text x="${X0 - 8}" y="${Y0 + H - hAvg + 4}" text-anchor="end" style="fill:var(--c-acc);font-weight:700">P(E)</text>`;
      // Labels
      g += `<text x="${X0 + wF / 2}" y="${Y0 - 8}" text-anchor="middle" style="fill:var(--acc);font-weight:700">${pr.fL} (${f3(pr.pF)})</text>`;
      g += `<text x="${X0 + wF + wFc / 2}" y="${Y0 - 8}" text-anchor="middle">Fᶜ (${f3(1 - pr.pF)})</text>`;
      g += `<text x="${X0 + wF / 2}" y="${Y0 + H + 18}" text-anchor="middle" style="fill:var(--good);font-weight:700">P(E|F) = ${f3(pEgF)}</text>`;
      g += `<text x="${X0 + wF + wFc / 2}" y="${Y0 + H + 18}" text-anchor="middle">P(E|Fᶜ) = ${f3(pEgFc)}</text>`;
      // Right info panel
      const rx = 408;
      g += `<text x="${rx}" y="46" style="fill:var(--ink);font-weight:700;font-size:13px">${pr.eL} &amp; ${pr.fL}</text>`;
      g += `<text x="${rx}" y="72">P(E) = ${f3(pr.pE)}</text>`;
      g += `<text x="${rx}" y="92">P(F) = ${f3(pr.pF)}</text>`;
      g += `<text x="${rx}" y="116" style="fill:var(--acc);font-weight:700">P(E)·P(F) = ${f3(pr.pE * pr.pF)}</text>`;
      g += `<text x="${rx}" y="138" style="fill:var(--good);font-weight:700">P(EF)     = ${f3(pr.pEF)}</text>`;
      g += `<rect x="${rx}" y="156" width="185" height="30" rx="8" fill="${indep ? 'var(--good-soft)' : 'var(--bad-soft)'}" stroke="${indep ? 'var(--good)' : 'var(--bad)'}"/>`;
      g += `<text x="${rx + 92}" y="176" text-anchor="middle" style="fill:${indep ? 'var(--good)' : 'var(--bad)'};font-weight:700;font-size:13px">${indep ? 'INDEPENDENT ✓' : pr.pEF === 0 ? 'EXCLUSIVE ⇒ DEPENDENT ✗' : 'DEPENDENT ✗'}</text>`;
      $(el, '#c1').innerHTML = g;
      $(el, '#t1').innerHTML = pr.txt;
    }
    el.querySelectorAll('#p1btns button').forEach((b) => (b.onclick = () => { cur = +b.dataset.i; draw(); }));
    draw();
  }

  /* ---------------- 2 · Definition, clickable formula and slider lab */
  function s2(el, sc) {
    el.innerHTML = `${kick('Definition · Eq. (4.1) and Prop. 4.1 (Week 5 p.24, p.26)')}<h2>Product rule: P(EF) = P(E)·P(F)</h2>
    <p>Click a part of the formula to see what it means:</p>
    <div class="w-box">
      <div class="w-formula"><span class="w-part w-var" data-p="ef">P(EF)</span> = <span class="w-part w-conf" data-p="e">P(E)</span> · <span class="w-part w-acc" data-p="f">P(F)</span></div>
      <div class="w-cards">
        <div class="w-card" data-p="ef" style="--c:var(--c-var)"><div class="w-var">P(EF) · Probability of the intersection</div><p class="w-note">The probability that E and F occur <i>together</i>. Under independence it equals exactly the product (for mutually exclusive events it would be 0!).</p></div>
        <div class="w-card" data-p="e" style="--c:var(--c-conf)"><div class="w-conf">P(E) · Unconditional probability</div><p class="w-note">When P(F) &gt; 0, P(E|F) = P(EF)/P(F) = P(E). Knowing F does not change the chance of E.</p></div>
        <div class="w-card" data-p="f" style="--c:var(--c-acc)"><div class="w-acc">P(F) · Symmetry &amp; Prop. 4.1</div><p class="w-note">The formula is symmetric (E ⊥ F ⇔ F ⊥ E). Moreover (E, F<sup>c</sup>), (E<sup>c</sup>, F) and (E<sup>c</sup>, F<sup>c</sup>) are independent too!</p></div>
      </div>
    </div>
    <p><b>Slider lab:</b> play with P(E), P(F) and the joint area P(EF); set P(EF) exactly at the independence point, or make it 0 and see the mutually-exclusive trap:</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>P(E) = <b id="v2e">0.40</b><input type="range" id="r2e" min="0.1" max="0.8" step="0.05" value="0.4" aria-label="P(E)"></div>
        <div>P(F) = <b id="v2f">0.50</b><input type="range" id="r2f" min="0.1" max="0.8" step="0.05" value="0.5" aria-label="P(F)"></div>
      </div>
      <div>P(EF) = <b id="v2ef">0.20</b> <span class="w-note" id="rng2"></span><input type="range" id="r2ef" min="0" max="0.4" step="0.01" value="0.2" aria-label="P(EF)"></div>
      <div class="w-row" style="margin:6px 0 10px">
        <button class="btn primary sm" id="b2ind">Make independent: P(EF) = P(E)P(F)</button>
        <button class="btn ghost sm" id="b2dis">Make exclusive: P(EF) = 0</button>
      </div>
      <svg class="w-chart" id="c2" viewBox="0 0 640 165" role="img" aria-label="Comparison of P(EF) and P(E)P(F)"></svg>
      <div id="s2msg" style="margin-top:6px"></div>
    </div>
    <div id="m2"></div>`;

    const toggle = (p) => { const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on'); el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p)); };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));

    const re = $(el, '#r2e'), rf = $(el, '#r2f'), ref = $(el, '#r2ef');
    function syncRange(snap) {
      const pe = +re.value, pf_ = +rf.value;
      const lo = Math.max(0, +(pe + pf_ - 1).toFixed(2)), hi = Math.min(pe, pf_);
      ref.min = lo; ref.max = hi;
      if (snap === 'ind') ref.value = (pe * pf_).toFixed(2);
      else if (snap === 'dis') ref.value = lo.toFixed(2);
      else if (+ref.value < lo) ref.value = lo;
      else if (+ref.value > hi) ref.value = hi;
      const pef = +ref.value, prod = pe * pf_, diff = pef - prod;
      $(el, '#v2e').textContent = f2(pe); $(el, '#v2f').textContent = f2(pf_); $(el, '#v2ef').textContent = f2(pef);
      $(el, '#rng2').textContent = `(valid range: ${f2(lo)} – ${f2(hi)})`;
      // Area + bar comparison SVG
      const W = 640, H = 165, X0 = 26, Y0 = 22, BW = 250, BH = 118;
      const wF = BW * pf_, h1 = BH * (pef / pf_), h2 = BH * ((pe - pef) / (1 - pf_)), hAvg = BH * pe;
      let g = `<rect x="${X0}" y="${Y0}" width="${BW}" height="${BH}" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.4"/>`;
      g += `<line x1="${X0 + wF}" x2="${X0 + wF}" y1="${Y0}" y2="${Y0 + BH}" stroke="var(--ink)"/>`;
      if (h1 > 0.3) g += `<rect x="${X0}" y="${Y0 + BH - h1}" width="${wF}" height="${h1}" fill="var(--good)" opacity=".55"/>`;
      if (h2 > 0.3) g += `<rect x="${X0 + wF}" y="${Y0 + BH - h2}" width="${BW - wF}" height="${h2}" fill="var(--good)" opacity=".28"/>`;
      g += `<line x1="${X0 - 4}" x2="${X0 + BW + 4}" y1="${Y0 + BH - hAvg}" y2="${Y0 + BH - hAvg}" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="4 3"/>`;
      g += `<text x="${X0 + wF / 2}" y="${Y0 - 6}" text-anchor="middle" style="fill:var(--acc);font-weight:700">F (${f2(pf_)})</text>`;
      g += `<text x="${X0 + wF + (BW - wF) / 2}" y="${Y0 - 6}" text-anchor="middle">Fᶜ</text>`;
      g += `<text x="${X0 + BW / 2}" y="${Y0 + BH + 17}" text-anchor="middle">P(E|F) = ${f3(pef / pf_)} · P(E) = ${f2(pe)}</text>`;
      // Horizontal scale on the right: P(EF) vs P(E)P(F)
      const lx = 315, lw = 290, sx = (v) => lx + (v / 0.8) * lw;
      g += `<text x="${lx}" y="38" style="fill:var(--ink);font-weight:700">P(EF) vs P(E)·P(F) comparison</text>`;
      g += `<rect x="${lx}" y="52" width="${Math.max(2, sx(pef) - lx)}" height="22" rx="4" fill="var(--good)" opacity=".8"/>`;
      g += `<text x="${lx + 6}" y="67" style="fill:var(--ink);font-weight:700">P(EF) = ${f3(pef)}</text>`;
      g += `<rect x="${lx}" y="84" width="${Math.max(2, sx(prod) - lx)}" height="22" rx="4" fill="var(--acc)" opacity=".7"/>`;
      g += `<text x="${lx + 6}" y="99" style="fill:var(--ink);font-weight:700">P(E)P(F) = ${f3(prod)}</text>`;
      g += `<line x1="${sx(prod)}" x2="${sx(prod)}" y1="48" y2="112" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="3 2"/>`;
      const isInd = Math.abs(diff) < 0.0051;
      const badge = isInd ? ['ok', 'INDEPENDENT ✓ (P(EF) = P(E)P(F))'] : pef < 1e-6 ? ['bad', 'EXCLUSIVE ⇒ DEPENDENT! (P(EF) = 0 ≠ P(E)P(F))'] : diff > 0 ? ['warn', `POSITIVELY DEPENDENT (+${f3(diff)})`] : ['warn', `NEGATIVELY DEPENDENT (${f3(diff)})`];
      g += `<text x="${lx}" y="138" style="fill:${badge[0] === 'ok' ? 'var(--good)' : badge[0] === 'bad' ? 'var(--bad)' : 'var(--warn)'};font-weight:700;font-size:13px">${badge[1]}</text>`;
      $(el, '#c2').innerHTML = g;
      $(el, '#s2msg').innerHTML = `<span class="w-note">P(E ∪ F) = P(E) + P(F) − P(EF) = <b>${f3(pe + pf_ - pef)}</b> · P(EF<sup>c</sup>) = <b>${f3(pe - pef)}</b> (if independent it would be ${f3(pe * (1 - pf_))}).</span>`;
    }
    re.oninput = () => syncRange(); rf.oninput = () => syncRange(); ref.oninput = () => syncRange();
    $(el, '#b2ind').onclick = () => syncRange('ind');
    $(el, '#b2dis').onclick = () => syncRange('dis');
    syncRange('ind');
    mountMcq($(el, '#m2'), sc.defQ);
  }

  /* ---------------- 3 · Independent ≠ Mutually exclusive + numeric check */
  function s3(el, sc) {
    const T = sc.table;
    el.innerHTML = `${kick('The big trap · Independent ≠ Mutually exclusive')}<h2>Never confuse the two concepts</h2>
    <div class="ind-split">
      <div class="w-box" style="margin:0"><b class="w-bad">Mutually exclusive</b>
        <p class="w-note">EF = ∅ ⇒ P(EF) = 0. The sets <i>never intersect</i>. If one occurs, the other certainly cannot (P(E|F) = 0). If P(E), P(F) &gt; 0, they are <b>always dependent!</b></p>
        <svg viewBox="0 0 240 105" style="width:100%;max-width:240px;display:block;margin:6px auto">
          <rect x="2" y="2" width="236" height="101" rx="6" fill="none" stroke="var(--line)"/>
          <circle cx="72" cy="54" r="34" fill="var(--bad)" opacity=".2" stroke="var(--bad)" stroke-width="2"/>
          <circle cx="168" cy="54" r="34" fill="var(--acc)" opacity=".2" stroke="var(--acc)" stroke-width="2"/>
          <text x="72" y="58" text-anchor="middle" style="fill:var(--bad);font-weight:700">E</text>
          <text x="168" y="58" text-anchor="middle" style="fill:var(--acc);font-weight:700">F</text>
          <text x="120" y="96" text-anchor="middle">EF = ∅ · P(EF) = 0</text>
        </svg>
      </div>
      <div class="w-box" style="margin:0"><b class="w-ok">Independent</b>
        <p class="w-note">P(EF) = P(E)P(F) &gt; 0. The sets <i>must overlap in exactly the right proportion</i>! When F occurs, the probability of E does not change: P(E|F) = P(E).</p>
        <svg viewBox="0 0 240 105" style="width:100%;max-width:240px;display:block;margin:6px auto">
          <rect x="2" y="2" width="236" height="101" rx="6" fill="none" stroke="var(--line)"/>
          <circle cx="96" cy="54" r="34" fill="var(--good)" opacity=".2" stroke="var(--good)" stroke-width="2"/>
          <circle cx="144" cy="54" r="34" fill="var(--acc)" opacity=".2" stroke="var(--acc)" stroke-width="2"/>
          <text x="80" y="58" text-anchor="middle" style="fill:var(--good);font-weight:700">E</text>
          <text x="160" y="58" text-anchor="middle" style="fill:var(--acc);font-weight:700">F</text>
          <text x="120" y="96" text-anchor="middle">P(EF) = P(E)·P(F) &gt; 0</text>
        </svg>
      </div>
    </div>
    <p style="margin-top:14px"><b>Now test it yourself:</b> ${T.label}</p>
    <div class="w-tblwrap"><table class="w-tbl" style="max-width:460px">
      <tr><th></th><th>${T.colLbl[0]}</th><th>${T.colLbl[1]}</th><th>Total</th></tr>
      <tr><th>${T.rowLbl[0]}</th><td class="num hl">${T.a}</td><td class="num">${T.b}</td><td class="num">${T.a + T.b}</td></tr>
      <tr><th>${T.rowLbl[1]}</th><td class="num">${T.c}</td><td class="num">${T.d}</td><td class="num">${T.c + T.d}</td></tr>
      <tr><th>Total</th><td class="num">${T.a + T.c}</td><td class="num">${T.b + T.d}</td><td class="num hlx">${T.N}</td></tr>
    </table></div>
    ${qslots(4)}<div id="m3"></div>`;

    const addVal = T.pE.add(T.pF).toNumber();
    chain(el, [
      { label: '① P(E) =', ans: T.pE, show: T.pE.html(), sol: `${T.a + T.b}/${T.N} = ${T.pE.html()}`, ok: `P(E) = ${T.a + T.b}/${T.N} = ${T.pE.html()}` },
      { label: '② P(F) =', ans: T.pF, show: T.pF.html(), sol: `${T.a + T.c}/${T.N} = ${T.pF.html()}`, ok: `P(F) = ${T.a + T.c}/${T.N} = ${T.pF.html()}` },
      { label: '③ P(E)·P(F) =', ans: T.prod, show: T.prod.html(), sol: `(${T.pE.html()})(${T.pF.html()}) = ${T.prod.html()}`, ok: `P(E)·P(F) = ${T.prod.html()}`,
        traps: [[(x) => Math.abs(x - addVal) < 0.002, 'You added them! In the independence test, P(E) and P(F) are <b>multiplied</b>.']] },
      { label: '④ P(EF) from the table =', ans: T.pEF, show: T.pEF.html(), sol: `${T.a}/${T.N} = ${T.pEF.html()}`, ok: `P(EF) = ${T.a}/${T.N} = ${T.pEF.html()} → compared with P(E)P(F) = ${T.prod.html()} it is ${T.indep ? '<b>equal (independent!)</b>' : '<b>different (dependent!)</b>'}.` },
    ]);
    mountMcq($(el, '#m3'), T.q);
  }

  /* ---------------- 4 · Pairwise independent ≠ Triple (step-by-step player) */
  function s4(el, sc) {
    const a = sc.triple.a, b = sc.triple.b;
    const STAGES = [
      { name: '0 · Events', title: 'Identify the three events in the 6×6 dice table', ok: null,
        txt: `<b>E</b> = {sum is 7} (6 green cells, P = 1/6)<br><b>F</b> = {1st die ${a}} (row ${a}, P = 1/6)<br><b>G</b> = {2nd die ${b}} (column ${b}, P = 1/6).<br>All three have probability 1/6. Now let's play through the 4 independence conditions one by one.` },
      { name: '1 · EF ✓', title: 'Condition 1: are E and F independent?', ok: true,
        txt: `EF = {(${a},${b})} → <b>P(EF) = 1/36</b>.<br>P(E)·P(F) = (1/6)(1/6) = <b>1/36</b>.<br>Equal! The first die showing ${a} does not change the chance that the sum is 7 (1/6).` },
      { name: '2 · EG ✓', title: 'Condition 2: are E and G independent?', ok: true,
        txt: `EG = {(${a},${b})} → <b>P(EG) = 1/36</b>.<br>P(E)·P(G) = (1/6)(1/6) = <b>1/36</b>.<br>Equal! The second die showing ${b} does not change the chance that the sum is 7 (1/6) either.` },
      { name: '3 · FG ✓', title: 'Condition 3: are F and G independent?', ok: true,
        txt: `FG = {(${a},${b})} → <b>P(FG) = 1/36</b>.<br>P(F)·P(G) = (1/6)(1/6) = <b>1/36</b>.<br>Equal! Two different dice are independent anyway. So <b>all pairs are independent!</b>` },
      { name: '4 · EFG ✗', title: 'Condition 4: does the triple product P(EFG) = P(E)P(F)P(G) hold?', ok: false,
        txt: `EFG = {(${a},${b})} → <b>P(EFG) = 1/36</b>.<br>But P(E)P(F)P(G) = (1/6)<sup>3</sup> = <b>1/216</b>!<br><span class="w-bad">1/36 ≠ 1/216!</span> Moreover P(E | FG) = 1 ≠ 1/6: if the 1st die is ${a} AND the 2nd die is ${b}, the sum is <b>certainly 7</b>!` },
    ];
    let st = 0;
    el.innerHTML = `${kick('The three-event trap · Week 5 p.27–28')}<h2>Pairwise independence is not enough for triple independence!</h2>
    <p>Even if E is independent of F and E is independent of G, E <b>need not be independent of the intersection FG</b>. Play through the two-dice counterexample from the lecture notes (Week 5 p.27) step by step:</p>
    <div class="w-box">
      <div class="ind-stepper" id="st4"></div>
      <div class="ind-split">
        <svg class="w-chart" id="c4" viewBox="0 0 280 280" style="max-width:280px;margin:0 auto" role="img" aria-label="6x6 sample space of two dice"></svg>
        <div>
          <h3 id="h4" style="margin:0 0 6px;font-size:16px"></h3>
          <p id="p4"></p>
          <div class="w-row" style="margin-top:10px">
            <button class="btn ghost sm" id="pr4">◀ Previous</button>
            <button class="btn primary sm" id="nx4">Next condition ▶</button>
            <button class="btn ghost sm" id="rs4">Restart</button>
          </div>
        </div>
      </div>
    </div>
    <div class="w-callout"><b>Definition (Week 5 p.28):</b> For three events to be independent, <b>all 4 equalities</b> must hold: the 3 pairwise ones (EF, EG, FG) <b>and</b> the triple one (EFG). For n events in general, the product rule is required for <i>every</i> subset of r ≤ n events (Week 5 p.30).</div>
    <div id="m4"></div>`;

    function draw() {
      $(el, '#st4').innerHTML = STAGES.map((x, i) => `<button class="ind-st ${i === st ? (x.ok === false ? 'fail' : 'now') : i < st ? 'done' : ''}" data-i="${i}">${x.name}</button>`).join('');
      $(el, '#st4').querySelectorAll('button').forEach((btn) => (btn.onclick = () => { st = +btn.dataset.i; draw(); }));
      $(el, '#h4').textContent = STAGES[st].title;
      $(el, '#p4').innerHTML = STAGES[st].txt;
      $(el, '#pr4').disabled = st === 0;
      $(el, '#nx4').disabled = st === STAGES.length - 1;
      // 6x6 SVG
      const pad = 34, cell = 38;
      let g = `<text x="16" y="20" style="font-size:10px">1↓ 2→</text>`;
      for (let k = 1; k <= 6; k++) {
        g += `<text x="${pad + (k - 0.5) * cell}" y="22" text-anchor="middle" style="font-weight:700">${k}</text>`;
        g += `<text x="18" y="${pad + (k - 0.5) * cell + 4}" text-anchor="middle" style="font-weight:700">${k}</text>`;
      }
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
        const isE = i + j === 7, isF = i === a, isG = j === b;
        const showE = st === 0 || st === 1 || st === 2 || st === 4;
        const showF = st === 0 || st === 1 || st === 3 || st === 4;
        const showG = st === 0 || st === 2 || st === 3 || st === 4;
        const hit = (st === 1 && isE && isF) || (st === 2 && isE && isG) || (st === 3 && isF && isG) || (st === 4 && isE && isF && isG);
        let fill = 'var(--bg)', stroke = 'var(--line)', sw = 1;
        if (hit) { fill = st === 4 ? 'var(--bad-soft)' : 'var(--good-soft)'; stroke = st === 4 ? 'var(--bad)' : 'var(--good)'; sw = 2.4; }
        else if (showE && isE) { fill = 'var(--good-soft)'; stroke = 'var(--good)'; }
        else if ((showF && isF) || (showG && isG)) { fill = 'var(--acc-soft)'; stroke = 'var(--acc)'; }
        const x = pad + (j - 1) * cell, y = pad + (i - 1) * cell;
        g += `<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
        g += `<text x="${x + cell / 2}" y="${y + cell / 2 + 4}" text-anchor="middle" style="font:600 10.5px var(--mono);fill:${hit ? (st === 4 ? 'var(--bad)' : 'var(--good)') : 'var(--ink)'}">${i},${j}</text>`;
      }
      $(el, '#c4').innerHTML = g;
    }
    $(el, '#pr4').onclick = () => { if (st > 0) { st--; draw(); } };
    $(el, '#nx4').onclick = () => { if (st < STAGES.length - 1) { st++; draw(); } };
    $(el, '#rs4').onclick = () => { st = 0; draw(); };
    draw();
    mountMcq($(el, '#m4'), sc.triple.q);
  }

  /* ---------------- 5 · Circuit lab + simulation + numeric check */
  function s5(el, sc) {
    let topo = sc.sys.topo;
    let ps = sc.sys.ps.map((p) => p.toNumber());
    let states = [1, 1, 1], simN = 0, simOk = 0, simRng = PT.rng(42);

    el.innerHTML = `${kick('System reliability · Week 5 p.41–42 (Figure 3.2)')}<h2>Reliability of series and parallel circuits</h2>
    <p>The components work <b>independently</b> of each other. In a <b>parallel system</b> (Week 5 p.41–42) current flows from A to B if at least one path is open: <b>1 − Π(1 − p<sub>i</sub>)</b>. In a <b>series system</b> <i>(not in the lecture notes)</i> all components must work: <b>Π p<sub>i</sub></b>.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="t5"><button data-t="parallel">Parallel (Week 5)</button><button data-t="series">Series</button><button data-t="par-of-ser">Mixed (B1—B2 || B3)</button></span>
        <span class="w-row"><button class="btn primary sm" id="sim1">▶ Run 1 trial</button><button class="btn ghost sm" id="sim50">+50 trials</button><button class="btn ghost sm" id="sim0">Reset</button></span>
      </div>
      <svg class="w-chart" id="c5" viewBox="0 0 560 170" role="img" aria-label="Interactive circuit diagram"></svg>
      <div class="w-grid2" style="margin-top:8px">
        <div>p<sub>1</sub> = <b id="vp1"></b><input type="range" id="rp1" min="0.1" max="0.95" step="0.05" aria-label="p1"></div>
        <div>p<sub>2</sub> = <b id="vp2"></b><input type="range" id="rp2" min="0.1" max="0.95" step="0.05" aria-label="p2"></div>
        <div>p<sub>3</sub> = <b id="vp3"></b><input type="range" id="rp3" min="0.1" max="0.95" step="0.05" aria-label="p3"></div>
        <div id="res5" style="align-self:center"></div>
      </div>
      <p id="sim5txt" class="w-note" style="margin-bottom:0"></p>
    </div>
    <p><b>Your own calculation:</b> for ${sc.sys.topo === 'parallel' ? 'the parallel system (Week 5 p.41–42)' : 'the mixed system (B₁—B₂ upper branch || B₃ lower branch, not in the lecture notes)'} with p<sub>1</sub> = ${pf(sc.sys.ps[0])}, p<sub>2</sub> = ${pf(sc.sys.ps[1])}, p<sub>3</sub> = ${pf(sc.sys.ps[2])}:</p>
    ${qslots(2)}`;

    const works = (st) => topo === 'parallel' ? !!(st[0] || st[1] || st[2]) : topo === 'series' ? !!(st[0] && st[1] && st[2]) : !!((st[0] && st[1]) || st[2]);
    const exactRel = () => topo === 'parallel' ? 1 - (1 - ps[0]) * (1 - ps[1]) * (1 - ps[2]) : topo === 'series' ? ps[0] * ps[1] * ps[2] : 1 - (1 - ps[0] * ps[1]) * (1 - ps[2]);

    function draw() {
      el.querySelectorAll('#t5 button').forEach((b) => b.classList.toggle('on', b.dataset.t === topo));
      [0, 1, 2].forEach((i) => { $(el, '#rp' + (i + 1)).value = ps[i]; $(el, '#vp' + (i + 1)).textContent = f2(ps[i]); });
      const ok = works(states);
      const col = (on) => (on ? 'var(--good)' : 'var(--bad)');
      const sw = (x, y, idx) => {
        const on = states[idx];
        return `<rect x="${x}" y="${y - 16}" width="116" height="32" rx="7" fill="${on ? 'var(--good-soft)' : 'var(--bad-soft)'}" stroke="${col(on)}" stroke-width="2"/>` +
          `<text x="${x + 58}" y="${y + 4}" text-anchor="middle" style="font:700 12px var(--mono);fill:${col(on)}">B${idx + 1}: ${f2(ps[idx])} ${on ? '✓' : '✗'}</text>`;
      };
      const wCol = ok ? 'var(--good)' : 'var(--muted)';
      const line = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c || wCol}" stroke-width="${c === 'var(--good)' || (!c && ok) ? 3 : 2}"/>`;
      let g = '';
      if (topo === 'parallel') {
        g += line(36, 85, 110, 85) + line(450, 85, 524, 85) + line(110, 32, 110, 138) + line(450, 32, 450, 138);
        [32, 85, 138].forEach((y, i) => { g += line(110, y, 222, y, col(states[i])) + line(338, y, 450, y, col(states[i])) + sw(222, y, i); });
      } else if (topo === 'series') {
        g += line(36, 85, 80, 85) + sw(80, 85, 0) + line(196, 85, 222, 85) + sw(222, 85, 1) + line(338, 85, 364, 85) + sw(364, 85, 2) + line(480, 85, 524, 85);
      } else {
        const topOk = states[0] && states[1];
        g += line(36, 85, 92, 85) + line(468, 85, 524, 85) + line(92, 48, 92, 126) + line(468, 48, 468, 126);
        g += line(92, 48, 126, 48, col(topOk)) + sw(126, 48, 0) + line(242, 48, 318, 48, col(topOk)) + sw(318, 48, 1) + line(434, 48, 468, 48, col(topOk));
        g += line(92, 126, 222, 126, col(states[2])) + sw(222, 126, 2) + line(338, 126, 468, 126, col(states[2]));
      }
      g += `<circle cx="36" cy="85" r="6" fill="${wCol}"/><text x="36" y="70" text-anchor="middle" style="fill:var(--ink);font-weight:700">A</text>`;
      g += `<circle cx="524" cy="85" r="6" fill="${wCol}"/><text x="524" y="70" text-anchor="middle" style="fill:var(--ink);font-weight:700">B</text>`;
      g += `<text x="280" y="164" text-anchor="middle" style="fill:${ok ? 'var(--good)' : 'var(--bad)'};font-weight:700">${ok ? '⚡ Current flows A → B (SYSTEM WORKS)' : '⊘ Current interrupted (SYSTEM FAILED)'}</text>`;
      $(el, '#c5').innerHTML = g;
      const r = exactRel();
      const formTxt = topo === 'parallel'
        ? `1 − (${f2(1 - ps[0])})(${f2(1 - ps[1])})(${f2(1 - ps[2])})`
        : topo === 'series'
        ? `${f2(ps[0])}·${f2(ps[1])}·${f2(ps[2])}`
        : `1 − (1 − ${f2(ps[0])}·${f2(ps[1])})(1 − ${f2(ps[2])})`;
      $(el, '#res5').innerHTML = `Theoretical: <span class="w-big" style="font-size:22px">${f4(r)}</span><br><span class="w-note">${formTxt}</span>`;
      $(el, '#sim5txt').innerHTML = simN ? `Simulation: <b>${simOk} / ${simN}</b> working (<b>${f3(simOk / simN)}</b>) · theoretical: <b>${f3(r)}</b>` : 'Press “Run 1 trial” to switch each component on/off at random, independently, and watch the current.';
    }
    const runSim = (k) => {
      for (let j = 0; j < k; j++) {
        states = ps.map((p) => (simRng() < p ? 1 : 0));
        simN++; if (works(states)) simOk++;
      }
      draw();
    };
    el.querySelectorAll('#t5 button').forEach((b) => (b.onclick = () => { topo = b.dataset.t; simN = simOk = 0; states = [1, 1, 1]; draw(); }));
    [0, 1, 2].forEach((i) => ($(el, '#rp' + (i + 1)).oninput = (e) => { ps[i] = +e.target.value; simN = simOk = 0; draw(); }));
    $(el, '#sim1').onclick = () => runSim(1);
    $(el, '#sim50').onclick = () => runSim(50);
    $(el, '#sim0').onclick = () => { simN = simOk = 0; states = [1, 1, 1]; draw(); };
    draw();

    const S = sc.sys;
    const prodAll = S.ps.reduce((a, p) => a.mul(p), ONE).toNumber();
    if (S.topo === 'parallel') {
      chain(el, [
        { label: '① Probability that all components fail, Π(1 − pᵢ) =', ans: S.allFail, show: pf(S.allFail),
          sol: `(${pf(ONE.sub(S.ps[0]))})(${pf(ONE.sub(S.ps[1]))})(${pf(ONE.sub(S.ps[2]))}) = ${pf(S.allFail)}`, ok: `Π(1 − pᵢ) = ${pf(S.allFail)}` },
        { label: '② Probability that the parallel system works, 1 − Π(1 − pᵢ) =', ans: S.rel, show: pf(S.rel),
          sol: `1 − ${pf(S.allFail)} = ${pf(S.rel)}`, ok: `1 − ${pf(S.allFail)} = ${pf(S.rel)} ✓`,
          traps: [[(x) => Math.abs(x - prodAll) < 0.002, 'That is the probability of the series system (p₁p₂p₃). For a parallel system use 1 − (1−p₁)(1−p₂)(1−p₃).']] },
      ]);
    } else {
      chain(el, [
        { label: '① Probability that the upper branch (B₁ — B₂ in series) works, P(K₁) =', ans: S.b1, show: pf(S.b1),
          sol: `${pf(S.ps[0])} × ${pf(S.ps[1])} = ${pf(S.b1)}`, ok: `P(K₁) = ${pf(S.b1)}` },
        { label: '② Probability that the whole system (K₁ || B₃) works =', ans: S.rel, show: pf(S.rel),
          sol: `1 − (1 − ${pf(S.b1)})(1 − ${pf(S.ps[2])}) = ${pf(S.rel)}`, ok: `P(system works) = ${pf(S.rel)} ✓` },
      ]);
    }
  }

  /* ---------------- 6 · Independent trials: at least one & exactly k successes */
  function s6(el, sc) {
    const T = sc.trials;
    let nSl = T.n, pSl = T.p.toNumber();
    el.innerHTML = `${kick('Independent trials · Week 5 p.32–35')}<h2>For “at least one success”, think in reverse: 1 − (1 − p)ⁿ</h2>
    <p>In n independent trials with success probability p on each, it is much faster to get “at least one success” from its <b>complement</b> (k = 0: no success at all) than to add up k = 1, 2, …, n one by one.</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>n (trials) = <b id="v6n">${nSl}</b><input type="range" id="r6n" min="1" max="12" step="1" value="${nSl}" aria-label="number of trials"></div>
        <div>p (success) = <b id="v6p">${f2(pSl)}</b><input type="range" id="r6p" min="0.05" max="0.9" step="0.05" value="${pSl}" aria-label="success probability"></div>
      </div>
      <svg class="w-chart" id="c6" viewBox="0 0 640 190" role="img" aria-label="Probability bars for k successes"></svg>
      <p id="s6t" style="margin-bottom:0"></p>
    </div>
    <p><b>Compute:</b> n = <b>${T.n}</b> independent trials, success probability <b>p = ${pf(T.p)}</b> on each:</p>
    ${qslots(3)}
    <p class="w-note">Week 5 p.35: By the continuity property, the probability that <i>all</i> of infinitely many trials succeed is lim<sub>n→∞</sub> p<sup>n</sup> = 0 (for p &lt; 1) and 1 (for p = 1).</p>`;

    function draw() {
      $(el, '#v6n').textContent = nSl; $(el, '#v6p').textContent = f2(pSl);
      const q = 1 - pSl, vals = [];
      let c = 1;
      for (let k = 0; k <= nSl; k++) {
        if (k > 0) c = (c * (nSl - k + 1)) / k;
        vals.push(c * Math.pow(pSl, k) * Math.pow(q, nSl - k));
      }
      const vmax = Math.max(...vals, 0.2) * 1.15;
      const W = 640, H = 190, L = 40, R = 14, T0 = 18, B = 30, bw = (W - L - R) / (nSl + 1);
      const Y = (v) => H - B - (v / vmax) * (H - B - T0);
      let g = `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--ink)"/>`;
      vals.forEach((v, k) => {
        const x = L + k * bw + bw * 0.14, w = bw * 0.72, y = Y(v);
        g += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, H - B - y)}" rx="3" fill="${k === 0 ? 'var(--bad)' : 'var(--good)'}" opacity="${k === 0 ? '.7' : '.75'}"/>`;
        if (nSl <= 10 || k % 2 === 0 || k === 0) g += `<text x="${x + w / 2}" y="${y - 4}" text-anchor="middle" style="font:600 10px var(--mono)">${v >= 0.001 ? v.toFixed(3) : '<.001'}</text>`;
        g += `<text x="${x + w / 2}" y="${H - B + 15}" text-anchor="middle">${k}</text>`;
      });
      g += `<text x="${W - R}" y="${H - 3}" text-anchor="end">number of successes k (red: k=0, green: at least 1)</text>`;
      $(el, '#c6').innerHTML = g;
      const p0 = vals[0], p1 = 1 - p0;
      $(el, '#s6t').innerHTML = `<span class="w-bad">P(k = 0) = (${f2(q)})<sup>${nSl}</sup> = ${f4(p0)}</span> · <span class="w-ok">P(k ≥ 1) = 1 − ${f4(p0)} = <b>${f4(p1)}</b></span>`;
    }
    $(el, '#r6n').oninput = (e) => { nSl = +e.target.value; draw(); };
    $(el, '#r6p').oninput = (e) => { pSl = +e.target.value; draw(); };
    draw();

    const naive = T.p.mul(T.n).toNumber();
    chain(el, [
      { label: `① No success at all: P(k = 0) = (${pf(T.q)})<sup>${T.n}</sup> =`, ans: T.pNone, show: pf(T.pNone), sol: `(${pf(T.q)})^${T.n} = ${pf(T.pNone)}`, ok: `P(none) = ${pf(T.pNone)}` },
      { label: '② At least 1 success: 1 − (1 − p)ⁿ =', ans: T.pAt1, show: pf(T.pAt1), sol: `1 − ${pf(T.pNone)} = ${pf(T.pAt1)}`, ok: `P(at least 1) = ${pf(T.pAt1)} ✓`,
        traps: [[(x) => Math.abs(x - naive) < 0.002, `n·p = ${pf(T.p.mul(T.n))} is the mistake of just adding! Independent trials are not mutually exclusive; use 1 − (1−p)ⁿ.`]] },
      { label: `③ Exactly k = ${T.k} successes: C(${T.n},${T.k}) p<sup>${T.k}</sup>(1−p)<sup>${T.n - T.k}</sup> =`, ans: T.pK, show: pf(T.pK), sol: `${C.C(T.n, T.k)}·(${pf(T.p)})^${T.k}·(${pf(T.q)})^${T.n - T.k} = ${pf(T.pK)}`, ok: `P(exactly ${T.k}) = ${pf(T.pK)} ✓`,
        traps: [[(x) => Math.abs(x - T.pK.div(C.C(T.n, T.k)).toNumber()) < 0.001, `Don't forget the ordering coefficient C(${T.n},${T.k}) = ${C.C(T.n, T.k)}!`]] },
    ]);
  }

  /* ---------------- 7 · Occurring first (5 or 7?) & Problem of Points */
  function s7(el, sc) {
    const BP = sc.bp;
    let terms = 1;
    el.innerHTML = `${kick('Occurring first &amp; Problem of Points · Week 5 p.43–48')}<h2>Geometric series → P(E) / [P(E) + P(F)]</h2>
    <p>Two fair dice are rolled repeatedly: does a sum of <b>${BP.s1}</b> (probability ${BP.pE.html()}) occur before a sum of <b>${BP.s2}</b> (probability ${BP.pF.html()})? Neither occurs in the first n−1 rolls (probability r = ${BP.pNeither.html()} each), and ${BP.s1} occurs on roll n. Add the terms step by step:</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:6px">
        <span>Rolls shown: <b id="k7">1</b></span>
        <span class="w-row"><button class="btn primary sm" id="add7">+1 roll ▶</button><button class="btn ghost sm" id="add57">+5 rolls</button><button class="btn ghost sm" id="inf7">See the ∞ limit</button><button class="btn ghost sm" id="rst7">Restart</button></span>
      </div>
      <svg class="w-chart" id="c7" viewBox="0 0 640 165" role="img" aria-label="Cumulative sum of the geometric series"></svg>
      <p id="t7" class="w-note" style="margin-bottom:0"></p>
    </div>
    <p><b>Problem of Points (Week 5 p.46–48):</b> For A to win, <b>n = ${BP.pn}</b> successes are needed; for B, <b>m = ${BP.pm}</b> failures (success probability <b>p = ${pf(BP.pp)}</b>). The necessary and sufficient condition is at least n successes in the first <b>m + n − 1</b> trials.</p>
    ${qslots(3)}`;

    const pEn = BP.pE.toNumber(), rN = BP.pNeither.toNumber(), lim = BP.pBefore.toNumber();
    function draw() {
      $(el, '#k7').textContent = terms >= 99 ? '∞' : terms;
      const showN = Math.min(terms, 12);
      const cum = [];
      let s = 0;
      for (let i = 1; i <= showN; i++) { s += Math.pow(rN, i - 1) * pEn; cum.push(s); }
      const W = 640, H = 165, L = 44, R = 16, T0 = 16, B = 28;
      const ymax = Math.max(lim * 1.25, 0.25);
      const Y = (v) => H - B - (v / ymax) * (H - B - T0);
      const bw = (W - L - R) / 12;
      let g = `<line x1="${L}" x2="${W - R}" y1="${Y(lim)}" y2="${Y(lim)}" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<text x="${W - R - 4}" y="${Y(lim) - 5}" text-anchor="end" style="fill:var(--c-acc);font-weight:700">limit = P(E)/[P(E)+P(F)] = ${BP.pBefore.html()} (≈${lim.toFixed(4)})</text>`;
      g += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--ink)"/>`;
      for (let i = 0; i < showN; i++) {
        const x = L + i * bw + bw * 0.14, w = bw * 0.72, y = Y(cum[i]);
        g += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, H - B - y)}" rx="3" fill="var(--good)" opacity=".75"/>`;
        g += `<text x="${x + w / 2}" y="${H - B + 15}" text-anchor="middle">${i + 1}</text>`;
      }
      g += `<text x="${L - 6}" y="${Y(lim) + 4}" text-anchor="end">${lim.toFixed(2)}</text>`;
      $(el, '#c7').innerHTML = g;
      const curSum = terms >= 99 ? lim : cum[cum.length - 1];
      $(el, '#t7').innerHTML = terms >= 99
        ? `Infinite geometric series: (${BP.pE.html()}) / (1 − ${BP.pNeither.html()}) = <b>${BP.pBefore.html()} ≈ ${lim.toFixed(4)}</b> (Week 5 p.44–45).`
        : `Sum over the first ${showN} rolls: <b>${curSum.toFixed(4)}</b> · remaining to the limit: ${(lim - curSum).toFixed(4)}`;
    }
    $(el, '#add7').onclick = () => { terms = Math.min(12, terms + 1); draw(); };
    $(el, '#add57').onclick = () => { terms = Math.min(12, terms + 5); draw(); };
    $(el, '#inf7').onclick = () => { terms = 99; draw(); };
    $(el, '#rst7').onclick = () => { terms = 1; draw(); };
    draw();

    chain(el, [
      { label: `① Probability that a sum of ${BP.s1} occurs before a sum of ${BP.s2} with two dice, P(E)/[P(E)+P(F)] =`, ans: BP.pBefore, show: BP.pBefore.html(),
        sol: `(${BP.pE.html()}) / (${BP.pE.html()} + ${BP.pF.html()}) = ${BP.pBefore.html()}`, ok: `P(${BP.s1} before ${BP.s2}) = ${BP.pBefore.html()} ≈ ${BP.pBefore.dec(4)} ✓` },
      { label: `② Problem of Points (n=${BP.pn}, m=${BP.pm}): number of trials to consider, m + n − 1 =`, ans: F(BP.tot), show: String(BP.tot),
        sol: `${BP.pm} + ${BP.pn} − 1 = ${BP.tot}`, ok: `m + n − 1 = ${BP.tot} trials`,
        traps: [[(x) => x === BP.pn + BP.pm, 'Not m + n, but m + n − 1!']] },
      { label: `③ Problem of Points P(${BP.pn},${BP.pm}) = Σ<sub>k=${BP.pn}..${BP.tot}</sub> C(${BP.tot},k)(${pf(BP.pp)})<sup>k</sup>(${pf(ONE.sub(BP.pp))})<sup>${BP.tot}−k</sup> =`, ans: BP.pPts, show: BP.pPts.html(),
        sol: `P(${BP.pn},${BP.pm}) = ${BP.pPts.html()} (≈${BP.pPts.dec(4)})`, ok: `P(${BP.pn},${BP.pm}) = ${BP.pPts.html()} ≈ ${BP.pPts.dec(4)} ✓` },
    ]);
  }

  /* ---------------- 8 · Your turn · Gambler's Ruin */
  function s8(el, sc) {
    const G = sc.gambler;
    let pSl = G.p.toNumber();
    el.innerHTML = `${kick(sc.def ? 'Your turn · Lecture notes Week 5 p.56' : 'Your turn · Gambler\'s Ruin')}<h2>How does a small edge change fortunes?</h2>
    <p>A starts with <b>i = ${G.i}</b> units and B with <b>${G.B}</b> (total <b>N = ${G.N}</b>). On each flip, if heads (probability p) comes up A gains 1, and if tails (q = 1 − p) comes up A loses 1. Conditioning on the first flip gives P<sub>i</sub> = pP<sub>i+1</sub> + qP<sub>i−1</sub> (Eq. 4.2) ⇒ Eq. (4.5):</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <span>Coin bias: <b>p = <span id="v8p">${f2(pSl)}</span></b> (q/p = <span id="v8r"></span>)</span>
        <span class="w-row"><button class="btn ghost sm" id="b8fair">Fair (p = 0.50)</button><button class="btn primary sm" id="b8not">Question (p = ${f2(G.p.toNumber())})</button></span>
      </div>
      <input type="range" id="r8p" min="0.35" max="0.65" step="0.01" value="${pSl}" aria-label="probability of heads p">
      <svg class="w-chart" id="c8" viewBox="0 0 640 200" role="img" aria-label="Winning probability curve versus starting fortune"></svg>
      <p id="t8" style="margin-bottom:0"></p>
    </div>
    <p><b>Compute step by step</b> (i = ${G.i}, B = ${G.B}, p = ${pf(G.p)}):</p>
    ${qslots(3)}<div id="done8"></div>`;

    const calcP = (k, p) => (Math.abs(p - 0.5) < 1e-6 ? k / G.N : (1 - Math.pow((1 - p) / p, k)) / (1 - Math.pow((1 - p) / p, G.N)));
    function draw() {
      $(el, '#r8p').value = pSl;
      $(el, '#v8p').textContent = f2(pSl);
      $(el, '#v8r').textContent = ((1 - pSl) / pSl).toFixed(3);
      const W = 640, H = 200, L = 44, R = 18, T0 = 16, B = 32;
      const X = (k) => L + (k / G.N) * (W - L - R), Y = (v) => H - B - v * (H - B - T0);
      let g = '';
      for (let j = 0; j <= 4; j++) { const v = j * 0.25; g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v.toFixed(2)}</text>`; }
      // Fair reference line
      g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(G.N)}" y2="${Y(1)}" stroke="var(--muted)" stroke-dasharray="5 4"/>`;
      const pts = [];
      for (let k = 0; k <= G.N; k++) pts.push(`${X(k).toFixed(1)},${Y(calcP(k, pSl)).toFixed(1)}`);
      g += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2.6"/>`;
      const pi = calcP(G.i, pSl);
      g += `<line x1="${X(G.i)}" x2="${X(G.i)}" y1="${Y(0)}" y2="${Y(pi)}" stroke="var(--good)" stroke-dasharray="3 3"/>`;
      g += `<circle cx="${X(G.i)}" cy="${Y(pi)}" r="6" fill="var(--good)" stroke="var(--card)" stroke-width="2"/>`;
      g += `<text x="${X(G.i) + 10}" y="${Math.max(26, Y(pi) - 6)}" style="fill:var(--good);font-weight:700">P_${G.i} = ${pi.toFixed(4)}</text>`;
      [0, G.i, G.N].forEach((k) => { g += `<text x="${X(k)}" y="${H - B + 16}" text-anchor="middle" style="${k === G.i ? 'fill:var(--good);font-weight:700' : ''}">${k}</text>`; });
      g += `<text x="${W - R}" y="${H - 3}" text-anchor="end">A's starting money i (total N = ${G.N})</text>`;
      $(el, '#c8').innerHTML = g;
      $(el, '#t8').innerHTML = `In the fair game (dashed line): <b>${G.i}/${G.N} = ${(G.i / G.N).toFixed(4)}</b> · with p = <b>${f2(pSl)}</b>: <b>${pi.toFixed(4)}</b>.`;
    }
    $(el, '#r8p').oninput = (e) => { pSl = +e.target.value; draw(); };
    $(el, '#b8fair').onclick = () => { pSl = 0.5; draw(); };
    $(el, '#b8not').onclick = () => { pSl = G.p.toNumber(); draw(); };
    draw();

    const wrongRatio = G.p.div(G.q).toNumber();
    chain(el, [
      { label: '① Total money N = i + B =', ans: F(G.N), show: String(G.N), sol: `${G.i} + ${G.B} = ${G.N}`, ok: `N = ${G.N}`,
        traps: [[(x) => x === G.B, `That is only B's money (${G.B}). N = i + B = ${G.i} + ${G.B} = ${G.N}.`]] },
      { label: '② The ratio in the formula, q / p =', ans: G.ratio, show: G.ratio.html(), sol: `(${pf(G.q)}) / (${pf(G.p)}) = ${G.ratio.html()}`, ok: `q / p = ${G.ratio.html()}`,
        traps: [[(x) => Math.abs(x - wrongRatio) < 0.005, `You inverted it (p/q)! In Eq. (4.5) the ratio is <b>q/p = ${G.ratio.html()}</b>.`]] },
      { label: `③ P(${G.i}) = [1 − (q/p)<sup>${G.i}</sup>] / [1 − (q/p)<sup>${G.N}</sup>] =`, ans: G.ans, tol: sc.def ? 0.001 : undefined, show: G.ans.dec(4),
        sol: `[1 − (${G.ratio.html()})^${G.i}] / [1 − (${G.ratio.html()})^${G.N}] = ${G.ans.html()} ≈ ${G.ans.dec(4)}${sc.def ? ' (Week 5 p.56: ≈ .87)' : ''}`,
        ok: `P_${G.i} ≈ ${G.ans.dec(4)}! That is ${G.ans.gt(G.fair) ? 'much higher' : 'much lower'} than the ${G.fair.dec(4)} of the fair game.` },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Summary:</b> ${sc.def ? 'Week 5 p.56: with A = 5, B = 10, at p = 0.50 the chance is 1/3 ≈ 0.333, but at p = 0.60 the winning chance jumps to <b>0.8703</b>!' : `N = ${G.N}, q/p = ${G.ratio.html()} ⇒ P_${G.i} = <b>${G.ans.html()} ≈ ${G.ans.dec(4)}</b>.`}</div>`;
    });
  }

  /* ---------------- 9 · Summary and trap quiz */
  function s9(el, sc) {
    el.innerHTML = `${kick('Summary')}<h2>6 golden rules for the exam (3.8)</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Definition:</b> E and F are independent ⇔ P(EF) = P(E)P(F) (or P(E|F) = P(E)). Complement pairs are independent too (Prop. 4.1).</li>
      <li><b>Independent ≠ Mutually exclusive:</b> Mutually exclusive events with positive probability (EF = ∅) are <b>always dependent</b>.</li>
      <li><b>Three events:</b> Pairwise independence is not enough; you need <b>4 equalities</b>: 3 pairwise + 1 triple.</li>
      <li><b>At least one / Parallel:</b> Take the complement → 1 − Π(1 − p<sub>i</sub>). For a series system → Π p<sub>i</sub>.</li>
      <li><b>Occurring first &amp; Points:</b> For mutually exclusive E, F: P(E before F) = P(E)/[P(E)+P(F)]. Problem of Points: ≥ n successes in <b>m + n − 1</b> trials.</li>
      <li><b>Gambler's Ruin:</b> N = i + B, ratio <b>q/p</b>; if p = 1/2 then P<sub>i</sub> = i/N, otherwise [1 − (q/p)<sup>i</sup>]/[1 − (q/p)<sup>N</sup>].</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Trap quiz</b><span id="score9" class="w-note">0 / ${sc.quiz.length} answered</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/indep-check">🧮 Independence check</a>
      <a class="btn ghost" href="#/d/indep-systems">🧮 Series–parallel systems</a>
      <a class="btn ghost" href="#/d/indep-trials">🧮 Independent trials</a>
      <a class="btn ghost" href="#/t/3.8/kavram">✅ 3.8 concept check</a>
    </div>
    <p class="w-note">Source: END252E Week 5 p.24–56; Week 6 p.1–24.</p>`;
    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N ? `${ans} / ${N} answered · correct on the first try: ${right}` : `<b style="color:var(--ink)">${right} / ${N} correct on the first try</b>${right === N ? ' · you\'re ready 🎯' : ' · review the red ones again'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  function mount(host, o) {
    injectCss();
    o = o || {};
    let sc = scenario(o.seed || 0);
    let cur = Math.max(0, Math.min(STEPS.length - 1, o.step || 0));
    const seen = new Set();
    host.classList.add('walk');
    function go(i, scroll) {
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      seen.add(cur);
      const st = STEPS[cur];
      host.innerHTML = `<div class="w-bar"><div class="w-dots">${STEPS.map((s, j) => `<button class="w-dot ${j === cur ? 'cur' : seen.has(j) ? 'seen' : ''}" data-j="${j}" title="${j + 1}. ${s.t}" aria-label="Step ${j + 1}: ${s.t}"></button>`).join('')}</div><span class="w-cnt">${cur + 1} / ${STEPS.length}</span></div>
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Numbers: lecture notes example' : `🎲 Numbers: freshly generated <span class="seed" title="This link reopens the same numbers">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 New numbers</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Back to the lecture notes example</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Back</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 This step, new numbers</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Restart with new numbers ↺' : 'Next: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
      host.querySelectorAll('.w-dot').forEach((d) => (d.onclick = () => go(+d.dataset.j, true)));
      host.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        const w = b.dataset.w;
        if (w === 'prev') go(cur - 1, true);
        else if (w === 'next') { if (cur === STEPS.length - 1) { sc = scenario(PT.newSeed()); go(0, true); } else go(cur + 1, true); }
        else if (w === 'renew') { sc = scenario(PT.newSeed()); go(cur, false); }
        else if (w === 'def') { sc = scenario(0); go(cur, false); }
      }));
      RENDER[cur](host.querySelector('.w-stage'), sc);
      if (o.onState) o.onState(cur, sc.seed);
      if (scroll && typeof window.scrollTo === 'function') {
        const y = host.getBoundingClientRect().top + window.scrollY - 70;
        if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      }
    }
    go(cur, false);
  }

  PT.registerWalk({
    topic: '3.8',
    title: 'Step-by-step: Independent Events',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { powF, sysRel, pointsProb, gamblerProb, DICE_WAYS },
  });
})();
