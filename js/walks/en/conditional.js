/* English translation of ../conditional.js — keep logic in sync */
/* Step-by-step interactive walkthrough — 3.1 Conditional probability
   Sources: Week 3 p.36–53, Week 4 p.6–24, Week 5 p.23; Midterm 1 Q7 (700-passenger table); In-class 3 Q1 (fair + loaded dice).
   PT.registerWalk({ topic: '3.1', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = midterm / lecture-note examples (700 passengers: 9/170, 7/60, 2/5; In-class 3: 3/8, 13/15; urn 14/33; Joe 2/3);
   any other seed = fresh clean numbers from PT.rng(seed) (verified with exact fractions).
   The pure part is tested in Node: tests/walk-conditional.test.js. DOM only inside mount(). */
(function () {
  'use strict';
  const PT = window.PT;
  const Frac = PT.Frac;
  const F = (a, b) => (b === undefined ? PT.F(a) : new Frac(a, b));
  const ZERO = F(0);
  const ONE = F(1);

  // ------------------------------------------------------------------ pure helpers
  const sumN = (arr) => arr.reduce((a, b) => a + b, 0);
  const sumF = (arr) => arr.reduce((a, b) => a.add(b), ZERO);
  const fStr = (x) => x.toString();
  const fDec = (x, p = 4) => x.dec(p);
  const fPct = (x, p = 1) => `${x.mul(100).dec(p)}%`;
  const fShow = (x, p = 4) => (x.isInt() ? x.toString() : `${x.toString()} (≈ ${x.dec(p)})`);
  const fClean = (x) => {
    if (x.isInt()) return x.toString();
    for (let k = 1; k <= 3; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.toString();
  };
  const fracEq = (a, b) => a && b && a.eq(b);

  // Multiple choice: if r is given, the options are shuffled (the why map follows them to their new positions)
  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ 1) Cross-table model (Midterm 1 Q7)
  const TABLE_CTXS = [
    {
      id: 'airline',
      title: 'Regional Airline Passenger Records',
      intro: 'An airline analyst has classified October passenger records by flight type and cabin class.',
      unit: 'passenger',
      rowTitle: 'Flight type',
      colTitle: 'Cabin class',
      rows: [
        { code: 'D', name: 'Domestic' },
        { code: 'N', name: 'International' },
      ],
      cols: [
        { code: 'E', name: 'Economy' },
        { code: 'B', name: 'Business' },
        { code: 'F', name: 'First Class' },
      ],
      unionName: 'Premium cabin (Business or First Class)',
      unionCols: [1, 2],
      focusRow: 0,
      focusCol: 2,
    },
    {
      id: 'campus',
      title: 'Campus Commuting Survey',
      intro: 'At a university, students have been classified by study level and mode of transport.',
      unit: 'student',
      rowTitle: 'Program',
      colTitle: 'Transport',
      rows: [
        { code: 'D', name: 'Undergraduate (D)' },
        { code: 'N', name: 'Graduate (N)' },
      ],
      cols: [
        { code: 'E', name: 'Bus (E)' },
        { code: 'B', name: 'Metro (B)' },
        { code: 'F', name: 'Bicycle (F)' },
      ],
      unionName: 'Fast/active transport (Metro or Bicycle)',
      unionCols: [1, 2],
      focusRow: 0,
      focusCol: 2,
    },
    {
      id: 'retail',
      title: 'Store Order Records',
      intro: 'A retail chain has classified orders by sales channel and delivery speed.',
      unit: 'order',
      rowTitle: 'Channel',
      colTitle: 'Delivery',
      rows: [
        { code: 'D', name: 'Web (D)' },
        { code: 'N', name: 'Mobile (N)' },
      ],
      cols: [
        { code: 'E', name: 'Standard (E)' },
        { code: 'B', name: 'Fast (B)' },
        { code: 'F', name: 'Same Day (F)' },
      ],
      unionName: 'Priority delivery (Fast or Same Day)',
      unionCols: [1, 2],
      focusRow: 0,
      focusCol: 2,
    },
  ];

  // Cross-table solver — two independent routes: (1) reduced counts nXY/nY, (2) joint probability P(XY)/P(Y)
  function solveTable(counts, ctx) {
    const rowTot = counts.map(sumN);
    const colTot = counts[0].map((_, j) => sumN(counts.map((r) => r[j])));
    const N = sumN(rowTot);
    const r0 = ctx.focusRow; // 0 = D
    const r1 = 1 - r0;       // 1 = N
    const cF = ctx.focusCol; // 2 = F
    const [u1, u2] = ctx.unionCols; // [1, 2] = B, F

    // Route 1: direct reduced counts
    const pFgivenD = F(counts[r0][cF], rowTot[r0]);
    const pFgivenN = F(counts[r1][cF], rowTot[r1]);
    const pDgivenF = F(counts[r0][cF], colTot[cF]);
    const nUnion = colTot[u1] + colTot[u2];
    const nDUnion = counts[r0][u1] + counts[r0][u2];
    const pDgivenUnion = F(nDUnion, nUnion);
    const pUnionGivenD = F(nDUnion, rowTot[r0]);
    const pFandD = F(counts[r0][cF], N);
    const pD = F(rowTot[r0], N);
    const pN = F(rowTot[r1], N);
    const pF = F(colTot[cF], N);
    const pUnion = F(nUnion, N);
    const pDandUnion = F(nDUnion, N);

    // Route 2: joint / marginal probability check
    if (!pFandD.div(pD).eq(pFgivenD)) throw new Error('table check pFgivenD');
    if (!F(counts[r1][cF], N).div(pN).eq(pFgivenN)) throw new Error('table check pFgivenN');
    if (!pFandD.div(pF).eq(pDgivenF)) throw new Error('table check pDgivenF');
    if (!pDandUnion.div(pUnion).eq(pDgivenUnion)) throw new Error('table check pDgivenUnion');
    // Multiplication rule symmetry: P(D)·P(F|D) = P(F)·P(D|F) = P(D∩F)
    if (!pD.mul(pFgivenD).eq(pF.mul(pDgivenF))) throw new Error('table mult symmetry');

    return {
      ctx,
      counts,
      rowTot,
      colTot,
      N,
      nUnion,
      nDUnion,
      pD,
      pN,
      pF,
      pFandD,
      pUnion,
      pDandUnion,
      pFgivenD,
      pFgivenN,
      pDgivenF,
      pDgivenUnion,
      pUnionGivenD,
      pNotFgivenD: ONE.sub(pFgivenD),
    };
  }

  const MIDTERM_S7 = [[224, 98, 18], [186, 132, 42]];

  function genTable(r) {
    for (let tries = 0; tries < 500; tries++) {
      const ctx = r.pick(TABLE_CTXS);
      // Clean multiples; row totals of D and N differ, P(F|N) ≠ P(F|D), P(F|D) ≠ P(D|F)
      const dE = r.int(12, 30) * 6;
      const dB = r.int(5, 16) * 6;
      const dF = r.int(2, 8) * 6;
      const nE = r.int(12, 30) * 6;
      const nB = r.int(6, 18) * 6;
      const nF = r.int(3, 12) * 6;
      const counts = [[dE, dB, dF], [nE, nB, nF]];
      const T = solveTable(counts, ctx);
      if (T.rowTot[0] === T.colTot[2]) continue;
      if (T.pFgivenD.eq(T.pFgivenN)) continue;
      if (T.pFgivenD.eq(T.pDgivenF)) continue;
      if (T.pDgivenUnion.eq(T.pUnionGivenD)) continue;
      if (T.pFgivenD.d > 200n || T.pFgivenN.d > 200n || T.pDgivenF.d > 60n || T.pDgivenUnion.d > 60n) continue;
      if (T.pFgivenD.lt(F(1, 25)) || T.pFgivenD.gt(F(2, 5))) continue;
      if (T.pDgivenF.lt(F(1, 6)) || T.pDgivenF.gt(F(5, 6))) continue;
      return T;
    }
    return solveTable(MIDTERM_S7, TABLE_CTXS[0]);
  }

  // ------------------------------------------------------------------ 2) Two dice (6×6): fair + weighted (In-class 3)
  // d1 fair (each of 1..6 has weight 1), d2 weighted (odd = 1, even = k). Total weight = 6 * (3 + 3k) = 18(1 + k).
  function diceGrid(k) {
    const cells = [];
    let totalW = 0;
    for (let d1 = 1; d1 <= 6; d1++) {
      for (let d2 = 1; d2 <= 6; d2++) {
        const w = d2 % 2 === 0 ? k : 1;
        totalW += w;
        cells.push({ d1, d2, sum: d1 + d2, prod: d1 * d2, w });
      }
    }
    return { k, cells, totalW };
  }

  function evalDiceEvent(grid, condFn, targetFn) {
    let wCond = 0, wBoth = 0, wTarget = 0;
    let cCond = 0, cBoth = 0, cTarget = 0;
    grid.cells.forEach((c) => {
      const inC = condFn(c);
      const inT = targetFn(c);
      if (inC) { wCond += c.w; cCond++; }
      if (inT) { wTarget += c.w; cTarget++; }
      if (inC && inT) { wBoth += c.w; cBoth++; }
    });
    const pCond = F(wCond, grid.totalW);
    const pBoth = F(wBoth, grid.totalW);
    const pTarget = F(wTarget, grid.totalW);
    const pGiven = wCond > 0 ? F(wBoth, wCond) : ZERO;
    const pRev = wTarget > 0 ? F(wBoth, wTarget) : ZERO;
    // Route 2 check: P(A∩B) / P(B) = wBoth / wCond
    if (wCond > 0 && !pBoth.div(pCond).eq(pGiven)) throw new Error('dice check failed');
    return {
      wCond, wBoth, wTarget, totalW: grid.totalW,
      cCond, cBoth, cTarget,
      pCond, pBoth, pTarget, pGiven, pRev,
      unweighted: cCond > 0 ? F(cBoth, cCond) : ZERO,
    };
  }

  // Fair-dice exercise task (Step 5)
  function genFairDiceTask(r, def) {
    if (def) {
      const g = diceGrid(1);
      const res = evalDiceEvent(g, (c) => c.d1 === 3, (c) => c.sum === 8);
      return {
        condKey: 'd1eq3',
        targetKey: 'sumeq8',
        condLabel: 'First die shows 3 (d₁ = 3)',
        targetLabel: 'Sum is 8 (d₁ + d₂ = 8)',
        k1: 3, s: 8,
        res,
        note: 'Week 3 p.38–39 lecture-note example',
      };
    }
    const g = diceGrid(1);
    const kind = r.pick(['first-sum', 'first-sumge', 'sum-first']);
    for (let tries = 0; tries < 200; tries++) {
      if (kind === 'first-sum') {
        const k1 = r.int(1, 6), s = r.int(k1 + 1, k1 + 6);
        const res = evalDiceEvent(g, (c) => c.d1 === k1, (c) => c.sum === s);
        if (res.cBoth > 0 && res.cBoth < res.cCond && !res.pGiven.eq(res.pRev)) {
          return { condKey: 'custom', targetKey: 'custom', condLabel: `First die ${k1} (d₁ = ${k1})`, targetLabel: `Sum ${s} (d₁ + d₂ = ${s})`, k1, s, kind, res, condFn: (c) => c.d1 === k1, targetFn: (c) => c.sum === s };
        }
      } else if (kind === 'first-sumge') {
        const k1 = r.int(2, 5), s = r.int(k1 + 2, k1 + 5);
        const res = evalDiceEvent(g, (c) => c.d1 === k1, (c) => c.sum >= s);
        if (res.cBoth > 0 && res.cBoth < res.cCond) {
          return { condKey: 'custom', targetKey: 'custom', condLabel: `First die ${k1} (d₁ = ${k1})`, targetLabel: `Sum ≥ ${s}`, k1, s, kind, res, condFn: (c) => c.d1 === k1, targetFn: (c) => c.sum >= s };
        }
      } else {
        const s = r.pick([6, 7, 8, 9]), k1 = r.int(Math.max(1, s - 6), Math.min(6, s - 1));
        const res = evalDiceEvent(g, (c) => c.sum === s, (c) => c.d1 === k1);
        if (res.cBoth > 0 && res.cBoth < res.cCond && !res.pGiven.eq(res.pRev)) {
          return { condKey: 'custom', targetKey: 'custom', condLabel: `Sum ${s} (d₁ + d₂ = ${s})`, targetLabel: `First die ${k1} (d₁ = ${k1})`, k1, s, kind, res, condFn: (c) => c.sum === s, targetFn: (c) => c.d1 === k1 };
        }
      }
    }
    return genFairDiceTask(r, true);
  }

  // Weighted-dice task (Step 6 — seed 0 = In-class 3 Q1 exactly)
  function solveBiasedDice(k, sumMin) {
    const gBiased = diceGrid(k);
    const gFair = diceGrid(1);
    // (a) B: sum >= sumMin, A: both even
    const partA = evalDiceEvent(gBiased, (c) => c.sum >= sumMin, (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0);
    const partAFair = evalDiceEvent(gFair, (c) => c.sum >= sumMin, (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0);
    // (b) B': product is even, A': d1 != d2
    const partB = evalDiceEvent(gBiased, (c) => c.prod % 2 === 0, (c) => c.d1 !== c.d2);
    const partBFair = evalDiceEvent(gFair, (c) => c.prod % 2 === 0, (c) => c.d1 !== c.d2);
    // Independent closed-form check (partB):
    // P(prod odd) = (1/2) * (3 / (3 + 3k)) = 1 / (2(1 + k))
    const pOddProd = F(1, 2 * (1 + k));
    const pEvenProd = ONE.sub(pOddProd);
    if (!partB.pCond.eq(pEvenProd)) throw new Error('biased dice partB P(B) mismatch');
    // Identical even pairs: (2,2),(4,4),(6,6), each weight k / (18(1+k))
    const pSameEven = F(3 * k, 18 * (1 + k));
    const pDiffGivenEven = pEvenProd.sub(pSameEven).div(pEvenProd);
    if (!partB.pGiven.eq(pDiffGivenEven)) throw new Error('biased dice partB P(A|B) mismatch');
    return { k, sumMin, totalW: gBiased.totalW, pOddD2: F(1, 3 + 3 * k), pEvenD2: F(k, 3 + 3 * k), partA, partAFair, partB, partBFair };
  }

  function genBiasedDice(r, def) {
    if (def) return solveBiasedDice(2, 9);
    const k = r.pick([2, 3]);
    const sumMin = r.pick([8, 9, 10]);
    return solveBiasedDice(k, sumMin);
  }

  // ------------------------------------------------------------------ 3) Multiplication rule: urn (Week 3 p.51)
  function solveUrn(red, white) {
    const N = red + white;
    const pR1 = F(red, N);
    const pW1 = F(white, N);
    const pR2givenR1 = F(red - 1, N - 1);
    const pW2givenR1 = F(white, N - 1);
    const pR2givenW1 = F(red, N - 1);
    const pW2givenW1 = F(white - 1, N - 1);
    const pRR = pR1.mul(pR2givenR1);
    const pRW = pR1.mul(pW2givenR1);
    const pWR = pW1.mul(pR2givenW1);
    const pWW = pW1.mul(pW2givenW1);
    // Independent check: combinations C(red,2)/C(N,2) and total = 1
    const combCheck = F(red * (red - 1), N * (N - 1));
    if (!pRR.eq(combCheck)) throw new Error('urn check failed');
    if (!sumF([pRR, pRW, pWR, pWW]).eq(ONE)) throw new Error('urn sum != 1');
    const pRRwithRep = pR1.mul(pR1);
    return { red, white, N, pR1, pW1, pR2givenR1, pW2givenR1, pR2givenW1, pW2givenW1, pRR, pRW, pWR, pWW, pRRwithRep };
  }

  function genUrn(r, def) {
    if (def) return solveUrn(8, 4);
    for (let tries = 0; tries < 200; tries++) {
      const red = r.int(3, 9), white = r.int(3, 8);
      if (red + white > 15 || red === white) continue;
      const u = solveUrn(red, white);
      if (u.pRR.d <= 120n && u.pRR.gt(F(1, 10)) && u.pRR.lt(F(2, 3))) return u;
    }
    return solveUrn(8, 4);
  }

  // ------------------------------------------------------------------ 4) Lost key (Joe, Week 3 p.45–46) + Week 3 p.44 table
  function solveKey(aPct, bPct) {
    const pL = F(aPct, 100);
    const pR = F(bPct, 100);
    const pO = ONE.sub(pL).sub(pR);
    const pLc = ONE.sub(pL);
    const pRgivenLc = pR.div(pLc);
    const pOgivenLc = pO.div(pLc);
    // Route 2: b / (b + o)
    if (!pRgivenLc.eq(F(bPct, 100 - aPct))) throw new Error('key check failed');
    if (!pRgivenLc.add(pOgivenLc).eq(ONE)) throw new Error('key sum != 1');
    return { aPct, bPct, oPct: 100 - aPct - bPct, pL, pR, pO, pLc, pRgivenLc, pOgivenLc };
  }

  function genKey(r, def) {
    if (def) return solveKey(40, 40);
    for (let tries = 0; tries < 200; tries++) {
      const a = r.int(2, 8) * 5;
      const b = r.int(2, 8) * 5;
      if (a + b > 85) continue;
      const k = solveKey(a, b);
      if (k.pRgivenLc.d <= 20n && !k.pRgivenLc.eq(F(1, 2))) return k;
    }
    return solveKey(40, 40);
  }

  // ------------------------------------------------------------------ 5) Trap questions
  function buildQuizzes(T, B, U, K, rs) {
    const r0 = T.ctx.rows[0], cF = T.ctx.cols[2];
    const introQ = mcq(
      rs,
      `Knowing that "${r0.name}" (${r0.code}) holds in the table, why is the denominator ${T.rowTot[0]} rather than ${T.N} when computing the probability of ${cF.name} (${cF.code})?`,
      [
        `Since ${r0.code} is known to have occurred, the sample space shrinks to the ${r0.code} row (${T.rowTot[0]} ${T.ctx.unit}s)`,
        `Because the probabilities of all ${T.ctx.unit}s are reset to zero, leaving only the ${cF.code} column`,
        `Because ${T.N} is a very large number, ${T.rowTot[0]} is used as an approximation`,
        `The denominator should really stay ${T.N}; ${T.rowTot[0]} is only an intermediate step`,
      ],
      0,
      `The condition event (${r0.code}) becomes the new sample space: P(${cF.code}|${r0.code}) = (${T.counts[0][2]}/${T.N}) / (${T.rowTot[0]}/${T.N}) = ${T.counts[0][2]}/${T.rowTot[0]} = ${fStr(T.pFgivenD)}.`,
      {
        1: `What remains is the ${r0.code} row (the condition), not the ${cF.code} column.`,
        2: `Not an approximation but the exact definition: P(E|F) = P(EF)/P(F); N cancels in the ratio.`,
        3: `If you keep ${T.N} as the denominator, you get the joint probability P(${cF.code}∩${r0.code}), not the conditional probability.`,
      }
    );

    const defQ = mcq(
      rs,
      'Which of the following is ALWAYS true for conditional probability when P(F) > 0?',
      [
        'P(E | F) + P(Eᶜ | F) = 1',
        'P(E | F) + P(E | Fᶜ) = 1',
        'P(E | F) = P(F | E)',
        'P(E | F) = P(E ∩ F)',
      ],
      0,
      'P(·|F) is by itself a probability function (Prop. 5.1, Week 5 p.23): with F fixed, an event and its complement sum to 1.',
      {
        1: 'Changing the condition and adding does not give 1! E.g. if E = S, then P(S|F) + P(S|Fᶜ) = 1 + 1 = 2.',
        2: `In general P(E|F) ≠ P(F|E): in our example P(${cF.code}|${r0.code}) = ${fStr(T.pFgivenD)} while P(${r0.code}|${cF.code}) = ${fStr(T.pDgivenF)}.`,
        3: 'If you forget to divide by P(F), you get the joint probability P(E∩F) instead.',
      },
      { optw: 220 }
    );

    const moreInt = T.pFgivenN.gt(T.pFgivenD);
    const s7CompQ = mcq(
      rs,
      `P(${cF.code} | ${r0.code}) = ${fDec(T.pFgivenD)} and P(${cF.code} | ${T.ctx.rows[1].code}) = ${fDec(T.pFgivenN)}. In which group is the probability of ${cF.name} higher?`,
      [
        moreInt ? `${T.ctx.rows[1].name} (${fDec(T.pFgivenN)} > ${fDec(T.pFgivenD)})` : `${r0.name} (${fDec(T.pFgivenD)} > ${fDec(T.pFgivenN)})`,
        moreInt ? `${r0.name} (${fDec(T.pFgivenD)} > ${fDec(T.pFgivenN)})` : `${T.ctx.rows[1].name} (${fDec(T.pFgivenN)} > ${fDec(T.pFgivenD)})`,
        'They are equal, because we look at the same cabin column',
        'They cannot be compared; the row totals differ',
      ],
      0,
      `Conditional probabilities divide each group by its own total: ${moreInt ? `${fDec(T.pFgivenN)} > ${fDec(T.pFgivenD)}` : `${fDec(T.pFgivenD)} > ${fDec(T.pFgivenN)}`}.`,
      {
        1: 'Compare the numerical values: the larger conditional probability is the higher one.',
        2: 'Even though it is the same column, the ratios in the rows are different.',
        3: 'Because the row totals differ, we compare conditional probabilities, not raw counts!',
      }
    );

    // Step 9: 5-question trap quiz
    const trapQuiz = [
      // 1. P(F|D) vs P(D|F)
      mcq(
        rs,
        `In our table n(${cF.code}∩${r0.code}) = ${T.counts[0][2]}, n(${r0.code}) = ${T.rowTot[0]}, n(${cF.code}) = ${T.colTot[2]}, N = ${T.N}. What is P(${r0.code} | ${cF.code})?`,
        [
          `${fStr(T.pDgivenF)} (= ${T.counts[0][2]}/${T.colTot[2]})`,
          `${fStr(T.pFgivenD)} (= ${T.counts[0][2]}/${T.rowTot[0]})`,
          `${fStr(T.pFandD)} (= ${T.counts[0][2]}/${T.N})`,
          `${fStr(T.pD)} (= ${T.rowTot[0]}/${T.N})`,
        ],
        0,
        `The condition is the event on the right (${cF.code}): denominator n(${cF.code}) = ${T.colTot[2]} ⇒ ${T.counts[0][2]}/${T.colTot[2]} = ${fStr(T.pDgivenF)}.`,
        {
          1: `Reversed-direction trap! ${T.counts[0][2]}/${T.rowTot[0]} gives P(${cF.code} | ${r0.code}), not P(${r0.code} | ${cF.code}).`,
          2: `Joint-probability trap! ${T.counts[0][2]}/${T.N} = P(${r0.code} ∩ ${cF.code}); the denominator should be n(${cF.code}), not N.`,
          3: `This is the unconditional marginal P(${r0.code}).`,
        },
        { optw: 190 }
      ),
      // 2. Union condition (Midterm 1 Q7b trap)
      mcq(
        rs,
        `Within the group ${T.ctx.cols[1].code} ∪ ${cF.code} (total ${T.nUnion} ${T.ctx.unit}s), which fraction is correct for P(${r0.code} | ${T.ctx.cols[1].code} ∪ ${cF.code})?`,
        [
          `${fStr(T.pDgivenUnion)} (= ${T.nDUnion}/${T.nUnion})`,
          `${fStr(T.pDandUnion)} (= ${T.nDUnion}/${T.N})`,
          `${fStr(T.pUnionGivenD)} (= ${T.nDUnion}/${T.rowTot[0]})`,
          `${fStr(T.pUnion)} (= ${T.nUnion}/${T.N})`,
        ],
        0,
        `Once the two columns are merged, the new sample space has ${T.nUnion} members; the number of ${r0.code} among them is ${T.nDUnion} ⇒ ${T.nDUnion}/${T.nUnion} = ${fStr(T.pDgivenUnion)}.`,
        {
          1: `With denominator ${T.N} you get the joint probability P(${r0.code} ∩ (${T.ctx.cols[1].code}∪${cF.code})).`,
          2: `Reversed direction: this gives P(${T.ctx.cols[1].code} ∪ ${cF.code} | ${r0.code}) (denominator is the ${r0.code} row total, ${T.rowTot[0]}).`,
          3: `This is only the probability of the condition event P(${T.ctx.cols[1].code} ∪ ${cF.code}).`,
        },
        { optw: 190 }
      ),
      // 3. Weighted-space trap (In-class 3)
      mcq(
        rs,
        `With the loaded dice (d₁ fair, even faces of d₂ are ${B.k} times as likely as odd ones), given "sum ≥ ${B.sumMin}", why is the probability that both are even ${fStr(B.partA.pGiven)} and not ${fStr(B.partAFair.pGiven)}?`,
        [
          'The outcomes in the condition set are not equally likely; we take the ratio of weight totals, not cell counts',
          'Because conditioning makes the loaded die fair',
          'Because the number of even outcomes changes and new cells are added',
          'Because the total weight is always taken as 36',
        ],
        0,
        `In the weighted space P(A|B) = P(A∩B)/P(B) = (${B.partA.wBoth}/${B.totalW}) / (${B.partA.wCond}/${B.totalW}) = ${B.partA.wBoth}/${B.partA.wCond} = ${fStr(B.partA.pGiven)}. If you had counted equally, you would have got ${B.partAFair.cBoth}/${B.partAFair.cCond} = ${fStr(B.partAFair.pGiven)} (wrong!).`,
        {
          1: 'Conditioning does not equalize the weights; the points in A stay proportional to their original weights (Week 3 p.42).',
          2: 'The cells of the sample space are the same (36 pairs); only the weights of the cells change.',
          3: `In this example the total weight is 6 × (3 + 3·${B.k}) = ${B.totalW}, not 36.`,
        }
      ),
      // 4. Multiplication rule — without replacement
      mcq(
        rs,
        `${U.red} red and ${U.white} white balls are drawn two at a time without replacement. Which is the probability that both are red, P(R₁R₂)?`,
        [
          `${fStr(U.pRR)} = (${U.red}/${U.N})·(${U.red - 1}/${U.N - 1})`,
          `${fStr(U.pRRwithRep)} = (${U.red}/${U.N})·(${U.red}/${U.N})`,
          `${fStr(U.pR2givenR1)} = ${U.red - 1}/${U.N - 1}`,
          `${fStr(F(U.red - 1, U.N))} = (${U.red - 1})/${U.N}`,
        ],
        0,
        `Multiplication rule: P(R₁R₂) = P(R₁)·P(R₂|R₁) = (${U.red}/${U.N})·(${U.red - 1}/${U.N - 1}) = ${fStr(U.pRR)}.`,
        {
          1: 'That would be drawing WITH replacement; since the first ball is not put back, both the numerator and denominator drop by 1 in the second draw.',
          2: 'This is only the conditional probability P(R₂|R₁) of the second step; don\'t forget to multiply by the first draw P(R₁)!',
          3: 'After the first ball is drawn, the total number of balls also drops by 1 (N − 1), and the result must also be multiplied by P(R₁).',
        },
        { optw: 220 }
      ),
      // 5. Two coins (Week 3 p.47) — difference in the condition set
      mcq(
        rs,
        'A fair coin is tossed twice. Given "the first toss is heads", the probability that both are heads is 1/2, but given "at least one head" it is 1/3 — why?',
        [
          'The condition sets differ: {HH, HT} (2 outcomes) vs {HH, HT, TH} (3 outcomes)',
          'The second question assumes the coin is loaded',
          'In both questions the answer is actually 1/2',
          'Because P(HH) = 1/3',
        ],
        0,
        'Write out exactly which outcomes the condition contains: "first toss heads" = {HH, HT} → 1/2; "at least one head" = {HH, HT, TH} → 1/3 (Week 3 p.47).',
        {
          1: 'In both questions the coin is fair and the 4 outcomes are equally likely.',
          2: 'No! {HH, HT, TH} contains three equally likely outcomes, and only HH qualifies ⇒ 1/3.',
          3: 'Unconditionally P(HH) = 1/4; 1/3 is the value under the "at least one head" condition.',
        }
      ),
    ];

    return { introQ, defQ, s7CompQ, trapQuiz };
  }

  // ------------------------------------------------------------------ scenario builder (pure, no DOM)
  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;

    const table = def ? solveTable(MIDTERM_S7, TABLE_CTXS[0]) : genTable(r);
    const fairDice = genFairDiceTask(r, def);
    const biasedDice = genBiasedDice(r, def);
    const urn = genUrn(r, def);
    const key = genKey(r, def);
    const quizzes = buildQuizzes(table, biasedDice, urn, key, rs);
    // Week 3 p.44 town table (fixed comparison note)
    const town = { counts: [[460, 40], [140, 260]], pMgivenE: F(23, 30), pEgivenM: F(23, 25) };

    return {
      seed,
      def,
      table,
      fairDice,
      biasedDice,
      urn,
      key,
      town,
      introQ: quizzes.introQ,
      defQ: quizzes.defQ,
      s7CompQ: quizzes.s7CompQ,
      trapQuiz: quizzes.trapQuiz,
    };
  }

  // ================================================================== DOM & Stil
  const STEPS = [
    { t: 'Shrinking sample space', sc: true },
    { t: 'Definition and formula', sc: true },
    { t: 'P(F|D) vs P(D|F)', sc: true },
    { t: 'Midterm 1 Q7 · Table', sc: true },
    { t: 'Two dice 6×6', sc: true },
    { t: 'Loaded die · In-class 3', sc: true },
    { t: 'Multiplication rule · Tree', sc: true },
    { t: 'Your turn', sc: true },
    { t: 'Summary and traps', sc: true },
  ];

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('walk-cond-css')) return;
    const st = document.createElement('style');
    st.id = 'walk-cond-css';
    st.textContent = `
      .wc-tbl { border-collapse: collapse; width: 100%; font-size: 13.5px; background: var(--card); }
      .wc-tbl th, .wc-tbl td { border: 1px solid var(--line); padding: 6px 8px; text-align: center; transition: opacity .18s, background .18s; }
      .wc-tbl th { background: var(--acc-soft); font-weight: 600; }
      .wc-tbl th.wc-click { cursor: pointer; }
      .wc-tbl th.wc-click:hover { outline: 2px solid var(--acc); outline-offset: -2px; }
      .wc-tbl .wc-dim { opacity: 0.22; }
      .wc-tbl .wc-in { background: var(--acc-soft); color: var(--ink); font-weight: 600; }
      .wc-tbl .wc-hit { background: var(--good-soft); color: var(--good); font-weight: 750; outline: 2px solid var(--good); outline-offset: -2px; }
      .wc-tbl .wc-tot { background: var(--code); font-family: var(--mono); font-weight: 700; }
      .wc-tbl .wc-tot.wc-den { background: var(--acc); color: #fff; }
      .wc-pills { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
      .wc-pill { font: 600 12.5px var(--font); padding: 5px 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
      .wc-pill:hover { border-color: var(--acc); }
      .wc-pill.on { background: var(--acc); border-color: var(--acc); color: #fff; }
      .wc-pill.on-g { background: var(--good); border-color: var(--good); color: #fff; }
      .wc-meter { height: 14px; border-radius: 7px; background: var(--line); overflow: hidden; display: flex; margin: 6px 0; }
      .wc-meter > div { transition: width .25s; height: 100%; }
      .wc-grid6 { border-collapse: collapse; margin: 0 auto; font-family: var(--mono); font-size: 11.5px; }
      .wc-grid6 th, .wc-grid6 td { border: 1px solid var(--line); padding: 3px 5px; text-align: center; min-width: 44px; transition: opacity .15s, background .15s; }
      .wc-grid6 th { background: var(--acc-soft); font-family: var(--font); font-size: 11px; }
      .wc-grid6 td.wc-dim { opacity: 0.2; }
      .wc-grid6 td.wc-cond { background: var(--acc-soft); color: var(--ink); font-weight: 600; }
      .wc-grid6 td.wc-both { background: var(--good-soft); color: var(--good); font-weight: 750; outline: 2px solid var(--good); outline-offset: -2px; }
      .wc-grid6 .wc-wb { display: block; font-size: 9.5px; color: var(--muted); font-weight: 600; }
      .wc-grid6 td.wc-both .wc-wb { color: var(--good); }
      .wc-grid6 td.wc-w2 { box-shadow: inset 0 -3px 0 var(--c-acc); }
      .wc-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; margin: 10px 0; }
      .wc-kpi > div { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; }
      .wc-kpi .kl { font-size: 11.5px; color: var(--muted); }
      .wc-kpi .kv { font: 700 18px var(--mono); margin-top: 2px; }
      .wc-tree-leaf { cursor: pointer; }
      .wc-tree-leaf:hover rect { stroke: var(--acc); stroke-width: 2.2; }
      @media (max-width: 480px) {
        .wc-grid6 th, .wc-grid6 td { min-width: 36px; padding: 2px 3px; font-size: 10.5px; }
        .wc-tbl th, .wc-tbl td { padding: 4px 5px; font-size: 12px; }
      }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const fracHtml = (a, b) => `<span class="w-frac"><span>${a}</span><span>${b}</span></span>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  // Input check that accepts a fraction or a 4-decimal number
  function mountFracQ(slot, sp, onOk) {
    slot.className = 'w-q';
    const ph = sp.intOnly ? 'integer' : 'e.g. 9/170 or 0.0529';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" autocomplete="off" spellcheck="false" placeholder="${ph}" style="width:${sp.intOnly ? '110px' : '165px'}" aria-label="answer">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Check</button><button class="btn ghost sm">Show</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const raw = inp.value;
      const parsed = Frac.parse(raw);
      if (!parsed) { fb.className = 'w-fb bad'; fb.innerHTML = 'Enter a valid fraction (e.g. 9/170) or number (e.g. 0.0529).'; return; }
      const chk = PT.checkNum(raw, sp.ans, sp.tol);
      if (chk.ok) { ok('✓ ' + (sp.ok || `Correct: ${fShow(F(sp.ans))}`)); return; }
      const tr = (sp.traps || []).find((t) => t[0](parsed));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Not yet; double-check the numerator and denominator.');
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
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Not this one, try again.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chainQ(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountFracQ($(el, '#wq' + (i + 1)), sp, () => {
      if (sp.after) sp.after();
      if (++solved === specs.length && done) done();
    }));
  }

  // Interactive cross-table HTML
  function renderCrossTable(T, condKey, targetKey, clickable) {
    const ctx = T.ctx;
    const inCond = (i, j) => {
      if (condKey === 'ALL') return true;
      if (condKey === 'R0') return i === 0;
      if (condKey === 'R1') return i === 1;
      if (condKey === 'C0') return j === 0;
      if (condKey === 'C1') return j === 1;
      if (condKey === 'C2') return j === 2;
      if (condKey === 'U') return j === 1 || j === 2;
      return true;
    };
    const inTarget = (i, j) => {
      if (targetKey === 'R0') return i === 0;
      if (targetKey === 'R1') return i === 1;
      if (targetKey === 'C0') return j === 0;
      if (targetKey === 'C1') return j === 1;
      if (targetKey === 'C2') return j === 2;
      if (targetKey === 'U') return j === 1 || j === 2;
      return false;
    };
    const rowDim = (i) => (condKey === 'R0' && i !== 0) || (condKey === 'R1' && i !== 1);
    const colDim = (j) => (condKey === 'C0' && j !== 0) || (condKey === 'C1' && j !== 1) || (condKey === 'C2' && j !== 2) || (condKey === 'U' && j === 0);
    const clk = clickable ? ' wc-click' : '';

    let h = `<div class="w-tblwrap"><table class="wc-tbl"><thead><tr><th>${ctx.rowTitle} \\ ${ctx.colTitle}</th>`;
    ctx.cols.forEach((c, j) => {
      h += `<th class="${clk}${colDim(j) ? ' wc-dim' : ''}" data-cond="C${j}" title="Select as condition">${c.name} (${c.code})</th>`;
    });
    h += `<th class="${clk}" data-cond="ALL" title="Whole sample space">Total</th></tr></thead><tbody>`;
    ctx.rows.forEach((rw, i) => {
      h += `<tr><th class="${clk}${rowDim(i) ? ' wc-dim' : ''}" data-cond="R${i}" title="Select as condition">${rw.name} (${rw.code})</th>`;
      ctx.cols.forEach((_, j) => {
        const cOn = inCond(i, j);
        const tOn = inTarget(i, j);
        const cls = !cOn ? 'wc-dim' : tOn ? 'wc-hit' : condKey !== 'ALL' ? 'wc-in' : '';
        h += `<td class="num ${cls}">${T.counts[i][j]}</td>`;
      });
      const rDen = (condKey === 'R0' && i === 0) || (condKey === 'R1' && i === 1);
      h += `<td class="wc-tot${rowDim(i) ? ' wc-dim' : ''}${rDen ? ' wc-den' : ''}">${T.rowTot[i]}</td></tr>`;
    });
    h += `<tr><th>Total</th>`;
    ctx.cols.forEach((_, j) => {
      const cDen = (condKey === 'C0' && j === 0) || (condKey === 'C1' && j === 1) || (condKey === 'C2' && j === 2) || (condKey === 'U' && (j === 1 || j === 2));
      h += `<td class="wc-tot${colDim(j) ? ' wc-dim' : ''}${cDen ? ' wc-den' : ''}">${T.colTot[j]}</td>`;
    });
    h += `<td class="wc-tot${condKey === 'ALL' ? ' wc-den' : ' wc-dim'}">${T.N}</td></tr></tbody></table></div>`;
    return h;
  }

  /* ---------------- 1 · Intuition: the reduced sample space */
  function s1(el, sc) {
    const T = sc.table, ctx = T.ctx;
    const r0 = ctx.rows[0], r1 = ctx.rows[1], c0 = ctx.cols[0], c1 = ctx.cols[1], c2 = ctx.cols[2];
    const conds = [
      { k: 'ALL', lbl: `All (S = ${T.N})`, name: 'S (all records)', den: T.N, defT: 'C2' },
      { k: 'R0', lbl: `Condition: ${r0.code} (${T.rowTot[0]})`, name: r0.code, den: T.rowTot[0], defT: 'C2' },
      { k: 'R1', lbl: `Condition: ${r1.code} (${T.rowTot[1]})`, name: r1.code, den: T.rowTot[1], defT: 'C2' },
      { k: 'C2', lbl: `Condition: ${c2.code} (${T.colTot[2]})`, name: c2.code, den: T.colTot[2], defT: 'R0' },
      { k: 'U', lbl: `Condition: ${c1.code}∪${c2.code} (${T.nUnion})`, name: `${c1.code}∪${c2.code}`, den: T.nUnion, defT: 'R0' },
    ];
    let curC = 'R0', curT = 'C2';

    el.innerHTML = `${kick('Intuition · Reduced sample space')}<h2>Conditional probability = shrinking the universe</h2>
      <p>When we pick a random ${ctx.unit} at the start, everyone is a candidate (<b>${T.N} ${ctx.unit}s</b>). But if we are given a <b>condition</b> (e.g. “the row is ${r0.name}”), everyone who does not satisfy it is <b>eliminated</b>, and the remaining ones form the <b>new sample space</b>.</p>
      <p>${ctx.intro} ${sc.def ? '<span class="w-note">(Midterm 1 Q7 data)</span>' : '<span class="w-note">(randomly generated table)</span>'} Click a <b>condition event</b> below (or press a row/column header of the table directly) and watch how the other rows/columns fade and how the denominator changes:</p>
      <div class="w-box">
        <div class="w-note"><b>1. Condition event (known — denominator):</b></div>
        <div class="wc-pills" id="cpills"></div>
        <div id="tbl1"></div>
        <div class="wc-kpi" id="kpi1"></div>
        <div class="w-note" id="barLbl1"></div>
        <div class="wc-meter" id="bar1"></div>
      </div>
      <div class="w-callout"><b>Golden rule:</b> the event to the <b>right</b> of the bar (<code>|</code>) is the new universe — so the <b>denominator</b> is always the total of the condition event.</div>
      <div id="m1"></div>`;

    const labelOf = (k) => ({ R0: r0.code, R1: r1.code, C0: c0.code, C1: c1.code, C2: c2.code, U: `${c1.code}∪${c2.code}`, ALL: 'S' }[k]);
    function calcSlice(ck, tk) {
      let den = 0, num = 0;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
        const inC = ck === 'ALL' || (ck === 'R0' && i === 0) || (ck === 'R1' && i === 1) || (ck === 'C0' && j === 0) || (ck === 'C1' && j === 1) || (ck === 'C2' && j === 2) || (ck === 'U' && j >= 1);
        const inT = (tk === 'R0' && i === 0) || (tk === 'R1' && i === 1) || (tk === 'C0' && j === 0) || (tk === 'C1' && j === 1) || (tk === 'C2' && j === 2);
        if (inC) { den += T.counts[i][j]; if (inT) num += T.counts[i][j]; }
      }
      return { num, den, prob: F(num, den) };
    }

    function draw() {
      $(el, '#cpills').innerHTML = conds.map((c) => `<button class="wc-pill${curC === c.k ? ' on' : ''}" data-c="${c.k}">${c.lbl}</button>`).join('');
      $(el, '#tbl1').innerHTML = renderCrossTable(T, curC, curT, true);
      const sl = calcSlice(curC, curT);
      const tLbl = labelOf(curT), cLbl = labelOf(curC);
      const expr = curC === 'ALL' ? `P(${tLbl})` : `P(${tLbl} | ${cLbl})`;
      $(el, '#kpi1').innerHTML = `
        <div><div class="kl">New universe (denominator)</div><div class="kv" style="color:var(--acc)">${sl.den} <small class="w-note">/ ${T.N}</small></div></div>
        <div><div class="kl">Desired intersection (numerator)</div><div class="kv" style="color:var(--good)">${sl.num}</div></div>
        <div><div class="kl">${expr}</div><div class="kv">${fStr(sl.prob)} <small class="w-note">≈ ${fDec(sl.prob)}</small></div></div>`;
      const keepPct = (sl.den / T.N) * 100;
      const hitPct = (sl.num / T.N) * 100;
      $(el, '#barLbl1').innerHTML = `Out of all ${T.N} ${ctx.unit}s: <b style="color:var(--good)">${sl.num} target∩condition</b> · <b style="color:var(--acc)">${sl.den - sl.num} remaining condition-only</b> · <span class="w-note">${T.N - sl.den} eliminated</span>`;
      $(el, '#bar1').innerHTML = `<div style="width:${hitPct}%;background:var(--good)"></div><div style="width:${keepPct - hitPct}%;background:var(--acc);opacity:.45"></div>`;

      el.querySelectorAll('#cpills button').forEach((b) => (b.onclick = () => {
        curC = b.dataset.c;
        const found = conds.find((x) => x.k === curC);
        curT = found ? found.defT : (curC.startsWith('R') ? 'C2' : 'R0');
        draw();
      }));
      el.querySelectorAll('#tbl1 th[data-cond]').forEach((th) => (th.onclick = () => {
        curC = th.dataset.cond;
        curT = curC.startsWith('C') ? 'R0' : 'C2';
        draw();
      }));
    }
    draw();
    mountMcq($(el, '#m1'), sc.introQ);
  }

  /* ---------------- 2 · Definition and clickable formula */
  function s2(el, sc) {
    const T = sc.table, r0 = T.ctx.rows[0].code, c2 = T.ctx.cols[2].code;
    el.innerHTML = `${kick('Definition · Eq. 2.1 (Week 3 p.40)')}<h2>The three parts of the formula</h2>
      <p>The definition of conditional probability is the general form of the shrinking we just saw in the table. Tap each part to see what it represents:</p>
      <div class="w-box">
        <div class="w-formula">
          <span class="w-part w-conf" data-p="lhs">P(E | F)</span> =
          ${fracHtml('<span class="w-part w-var" data-p="num">P(E ∩ F)</span>', '<span class="w-part w-acc" data-p="den">P(F)</span>')}
          <span class="w-note" style="font-size:13px;margin-left:10px">(P(F) &gt; 0)</span>
        </div>
        <div class="w-cards">
          <div class="w-card" data-p="lhs" style="--c:var(--c-conf)"><div class="w-conf">P(E | F) · Reading</div><p class="w-note">“The probability of E, given that F has occurred.” The right side of the bar is the <b>known condition</b>; the left side is the <b>event asked about</b>.</p></div>
          <div class="w-card" data-p="num" style="--c:var(--c-var)"><div class="w-var">P(E ∩ F) · Numerator (intersection)</div><p class="w-note">Both E and F occur together. In our table it is ${T.counts[0][2]}/${T.N} = ${fStr(T.pFandD)}.</p></div>
          <div class="w-card" data-p="den" style="--c:var(--c-acc)"><div class="w-acc">P(F) · Denominator (new universe)</div><p class="w-note">The probability of the condition event (must be greater than zero). In our table P(${r0}) = ${T.rowTot[0]}/${T.N} = ${fStr(T.pD)}.</p></div>
        </div>
      </div>
      <div class="w-box">
        <p style="margin-top:0"><b>Why does N cancel?</b> Over the ${T.N} equally likely records:</p>
        <div class="w-formula" style="font-size:17px">
          P(${c2} | ${r0}) = ${fracHtml(`${T.counts[0][2]} / ${T.N}`, `${T.rowTot[0]} / ${T.N}`)} = ${fracHtml(T.counts[0][2], T.rowTot[0])} = <b>${fStr(T.pFgivenD)}</b> ≈ ${fDec(T.pFgivenD)}
        </div>
        <p class="w-note" style="margin-bottom:0">However, if the outcomes are <b>not</b> equally likely (like the loaded die in Step 6), we divide the probabilities/weights directly, not the cell counts!</p>
      </div>
      <details><summary>Proposition 5.1 (Week 5 p.23): P(· | F) is by itself a probability function</summary>
        <p>With F held fixed, all probability rules hold: <code>0 ≤ P(E|F) ≤ 1</code>, <code>P(S|F) = 1</code>, <code>P(Eᶜ|F) = 1 − P(E|F)</code>. In our example P(${c2}ᶜ | ${r0}) = 1 − ${fStr(T.pFgivenD)} = <b>${fStr(T.pNotFgivenD)}</b>. But note: <b>P(E|F) + P(E|Fᶜ) ≠ 1</b>!</p>
      </details>
      <div id="m2"></div>`;
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    mountMcq($(el, '#m2'), sc.defQ);
  }

  /* ---------------- 3 · P(F|D) vs P(D|F) in the same table */
  function s3(el, sc) {
    const T = sc.table, r0 = T.ctx.rows[0], c2 = T.ctx.cols[2];
    let dir = 'FD';
    el.innerHTML = `${kick('The biggest exam trap')}<h2>P(${c2.code} | ${r0.code}) and P(${r0.code} | ${c2.code}) are not the same thing!</h2>
      <p>The two probabilities have <b>exactly the same numerator</b> (intersection cell: <b>${T.counts[0][2]}</b> ${T.ctx.unit}s). But their <b>denominators differ</b>: one divides by the row total (${T.rowTot[0]}), the other by the column total (${T.colTot[2]}).</p>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="dirSeg">
            <button data-d="FD" class="on">P(${c2.code} | ${r0.code}) · Row condition</button>
            <button data-d="DF">P(${r0.code} | ${c2.code}) · Column condition</button>
          </span>
          <span class="w-note" id="dirDesc"></span>
        </div>
        <div id="tbl3"></div>
        <svg class="w-chart" id="cmpSvg3" viewBox="0 0 680 115" role="img" aria-label="Comparison of the two directions" style="margin-top:10px"></svg>
      </div>
      <p><b>Now compute both</b> <span class="w-note">(fraction or 4 decimals)</span>:</p>
      ${qslots(2)}<div id="done3"></div>`;

    function drawDir() {
      const isFD = dir === 'FD';
      $(el, '#tbl3').innerHTML = renderCrossTable(T, isFD ? 'R0' : 'C2', isFD ? 'C2' : 'R0', false);
      $(el, '#dirDesc').innerHTML = isFD
        ? `Dividing by the “${r0.name}” row (${T.rowTot[0]})`
        : `Dividing by the “${c2.name}” column (${T.colTot[2]})`;
      const v1 = T.pFgivenD.toNumber(), v2 = T.pDgivenF.toNumber();
      const maxV = Math.max(v1, v2, 0.35);
      const bx = 175, bw = 390;
      const w1 = Math.max(4, (v1 / maxV) * bw), w2 = Math.max(4, (v2 / maxV) * bw);
      $(el, '#cmpSvg3').innerHTML = `
        <text x="${bx - 10}" y="34" text-anchor="end" style="fill:var(--ink);font-weight:700;font-size:13px">P(${c2.code} | ${r0.code})</text>
        <rect x="${bx}" y="18" width="${bw}" height="24" rx="6" fill="var(--line)" opacity=".45"/>
        <rect x="${bx}" y="18" width="${w1.toFixed(1)}" height="24" rx="6" fill="${isFD ? 'var(--good)' : 'var(--acc)'}" opacity="${isFD ? '0.9' : '0.45'}"/>
        <text x="${(bx + w1 + 8).toFixed(1)}" y="34" style="fill:var(--ink);font-family:var(--mono);font-size:12px;font-weight:700">${T.counts[0][2]}/${T.rowTot[0]} = ${fStr(T.pFgivenD)} (${fPct(T.pFgivenD)})</text>
        <text x="${bx - 10}" y="76" text-anchor="end" style="fill:var(--ink);font-weight:700;font-size:13px">P(${r0.code} | ${c2.code})</text>
        <rect x="${bx}" y="60" width="${bw}" height="24" rx="6" fill="var(--line)" opacity=".45"/>
        <rect x="${bx}" y="60" width="${w2.toFixed(1)}" height="24" rx="6" fill="${!isFD ? 'var(--good)' : 'var(--acc)'}" opacity="${!isFD ? '0.9' : '0.45'}"/>
        <text x="${(bx + w2 + 8).toFixed(1)}" y="76" style="fill:var(--ink);font-family:var(--mono);font-size:12px;font-weight:700">${T.counts[0][2]}/${T.colTot[2]} = ${fStr(T.pDgivenF)} (${fPct(T.pDgivenF)})</text>
        <text x="${bx}" y="104" style="fill:var(--muted);font-size:11.5px">Same numerator (${T.counts[0][2]}), different denominator (${T.rowTot[0]} vs ${T.colTot[2]}) → ratio ${(Math.max(v1, v2) / Math.min(v1, v2)).toFixed(1)}× different!</text>`;
    }
    el.querySelectorAll('#dirSeg button').forEach((b) => (b.onclick = () => {
      dir = b.dataset.d;
      el.querySelectorAll('#dirSeg button').forEach((x) => x.classList.toggle('on', x === b));
      drawDir();
    }));
    drawDir();

    chainQ(el, [
      {
        label: `① P(${c2.code} | ${r0.code}) = (probability of ${c2.name} given ${r0.name}) =`,
        ans: T.pFgivenD,
        show: fStr(T.pFgivenD),
        sol: `${T.counts[0][2]}/${T.rowTot[0]} = <b>${fShow(T.pFgivenD)}</b>`,
        ok: `${T.counts[0][2]}/${T.rowTot[0]} = <b>${fShow(T.pFgivenD)}</b>. The denominator is the ${r0.code} total (${T.rowTot[0]}).`,
        traps: [
          [(u) => fracEq(u, T.pDgivenF), `You computed the reverse direction! ${fStr(T.pDgivenF)} = P(${r0.code} | ${c2.code}). Here the condition is ${r0.code} (${T.rowTot[0]}).`],
          [(u) => fracEq(u, T.pFandD), `This joint probability is P(${c2.code}∩${r0.code}) = ${T.counts[0][2]}/${T.N}. Since the condition is ${r0.code}, the denominator is ${T.rowTot[0]}.`],
        ],
      },
      {
        label: `② P(${r0.code} | ${c2.code}) = (probability of ${r0.name} given ${c2.name}) =`,
        ans: T.pDgivenF,
        show: fStr(T.pDgivenF),
        sol: `${T.counts[0][2]}/${T.colTot[2]} = <b>${fShow(T.pDgivenF)}</b>`,
        ok: `${T.counts[0][2]}/${T.colTot[2]} = <b>${fShow(T.pDgivenF)}</b>. Same numerator (${T.counts[0][2]}), but the denominator is the ${c2.code} total (${T.colTot[2]}).`,
        traps: [
          [(u) => fracEq(u, T.pFgivenD), `Reverse direction! The condition is now ${c2.code} (total ${T.colTot[2]}).`],
          [(u) => fracEq(u, T.pFandD), `The denominator should be ${T.colTot[2]}, not ${T.N}.`],
        ],
      },
    ], () => {
      $(el, '#done3').innerHTML = `<div class="w-callout"><b>Key result:</b> P(${c2.code}|${r0.code}) = ${fStr(T.pFgivenD)} ≠ P(${r0.code}|${c2.code}) = ${fStr(T.pDgivenF)}. In exams, always write the “given that …” condition into the <b>denominator</b>!</div>`;
    });
  }

  /* ---------------- 4 · Midterm 1 Q7 full solution (a and b: union condition) */
  function s4(el, sc) {
    const T = sc.table, ctx = T.ctx;
    const r0 = ctx.rows[0], r1 = ctx.rows[1], c1 = ctx.cols[1], c2 = ctx.cols[2];
    el.innerHTML = `${kick(sc.def ? 'Midterm 1 Q7 · Exact solution' : 'Midterm 1 Q7 pattern · New numbers')}<h2>Union condition: P(${r0.code} | ${c1.code} ∪ ${c2.code})</h2>
      <div class="w-quote"><b>(a)</b> Find and compare P(${c2.code} | ${r0.code}) and P(${c2.code} | ${r1.code}).<br>
      <b>(b)</b> In the whole group ${ctx.unionName} (${c1.code} ∪ ${c2.code}), what is the probability that a randomly chosen ${ctx.unit} is in ${r0.name}, i.e. P(${r0.code} | ${c1.code} ∪ ${c2.code})?</div>
      <div class="w-box">
        <div class="w-row" style="margin-bottom:8px">
          <span class="w-note">Focus on the table:</span>
          <span class="w-seg" id="v4Seg">
            <button data-v="R0">(a) ${r0.code} row</button>
            <button data-v="R1">(a) ${r1.code} row</button>
            <button data-v="U" class="on">(b) ${c1.code} ∪ ${c2.code} columns</button>
          </span>
        </div>
        <div id="tbl4"></div>
      </div>
      <p><b>Solve step by step:</b></p>
      ${qslots(4)}
      <div id="m4"></div>
      <div id="done4"></div>`;

    const drawTbl = (v) => {
      $(el, '#tbl4').innerHTML = renderCrossTable(T, v, v === 'U' ? 'R0' : 'C2', false);
    };
    el.querySelectorAll('#v4Seg button').forEach((b) => (b.onclick = () => {
      el.querySelectorAll('#v4Seg button').forEach((x) => x.classList.toggle('on', x === b));
      drawTbl(b.dataset.v);
    }));
    drawTbl('U');

    chainQ(el, [
      {
        label: `① (a) P(${c2.code} | ${r1.code}) =`,
        ans: T.pFgivenN,
        show: fStr(T.pFgivenN),
        sol: `${T.counts[1][2]}/${T.rowTot[1]} = <b>${fShow(T.pFgivenN)}</b>`,
        ok: `${T.counts[1][2]}/${T.rowTot[1]} = <b>${fShow(T.pFgivenN)}</b> (in the previous step we found P(${c2.code}|${r0.code}) = ${fShow(T.pFgivenD)}).`,
        traps: [
          [(u) => fracEq(u, F(T.counts[1][2], T.colTot[2])), `Reverse direction! This is P(${r1.code} | ${c2.code}). The denominator should be the ${r1.code} row total (${T.rowTot[1]}).`],
          [(u) => fracEq(u, F(T.counts[1][2], T.N)), `The denominator should be ${T.rowTot[1]}, not ${T.N}.`],
        ],
      },
      {
        label: `② (b) Two disjoint columns: n(${c1.code} ∪ ${c2.code}) = n(${c1.code}) + n(${c2.code}) =`,
        ans: F(T.nUnion),
        intOnly: true,
        unit: ctx.unit,
        show: String(T.nUnion),
        sol: `${T.colTot[1]} + ${T.colTot[2]} = <b>${T.nUnion}</b>`,
        ok: `${T.colTot[1]} + ${T.colTot[2]} = <b>${T.nUnion}</b> (a ${ctx.unit} cannot be in both classes at once ⇒ disjoint).`,
        traps: [[(u) => fracEq(u, F(T.N)), `The whole table is ${T.N}; here we only add the ${c1.code} and ${c2.code} columns.`]],
      },
      {
        label: `③ (b) The number of ${r0.code} in this group: n(${r0.code} ∩ (${c1.code} ∪ ${c2.code})) =`,
        ans: F(T.nDUnion),
        intOnly: true,
        unit: ctx.unit,
        show: String(T.nDUnion),
        sol: `${T.counts[0][1]} + ${T.counts[0][2]} = <b>${T.nDUnion}</b>`,
        ok: `${T.counts[0][1]} + ${T.counts[0][2]} = <b>${T.nDUnion}</b>.`,
        traps: [[(u) => fracEq(u, F(T.rowTot[0])), `${T.rowTot[0]} is the whole ${r0.code} row (including column ${ctx.cols[0].code}). Add only the ${c1.code} and ${c2.code} columns.`]],
      },
      {
        label: `④ (b) P(${r0.code} | ${c1.code} ∪ ${c2.code}) =`,
        ans: T.pDgivenUnion,
        show: fStr(T.pDgivenUnion),
        sol: `${T.nDUnion}/${T.nUnion} = <b>${fShow(T.pDgivenUnion)}</b>`,
        ok: `${T.nDUnion}/${T.nUnion} = <b>${fShow(T.pDgivenUnion)}</b>!`,
        traps: [
          [(u) => fracEq(u, T.pDandUnion), `This is the joint probability ${T.nDUnion}/${T.N}! The condition is ${c1.code}∪${c2.code}, so the denominator is ${T.nUnion}.`],
          [(u) => fracEq(u, T.pUnionGivenD), `Reverse direction: P(${c1.code}∪${c2.code} | ${r0.code}) = ${T.nDUnion}/${T.rowTot[0]}! The condition is the union group (${T.nUnion}).`],
        ],
      },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>Full solution:</b> (a) P(${c2.code}|${r0.code}) = <b>${fStr(T.pFgivenD)}</b>, P(${c2.code}|${r1.code}) = <b>${fStr(T.pFgivenN)}</b> · (b) P(${r0.code}|${c1.code}∪${c2.code}) = ${T.nDUnion}/${T.nUnion} = <b>${fStr(T.pDgivenUnion)}</b> (≈ ${fDec(T.pDgivenUnion)}).</div>`;
    });
    mountMcq($(el, '#m4'), sc.s7CompQ);
  }

  /* ---------------- 5 · Two dice 6×6 grid (fair dice) */
  function s5(el, sc) {
    const task = sc.fairDice;
    const grid = diceGrid(1);
    const CONDS = [
      { id: 'd1eq3', lbl: 'First die = 3 (Week 3 p.38)', fn: (c) => c.d1 === 3 },
      { id: 'sumge9', lbl: 'Sum ≥ 9', fn: (c) => c.sum >= 9 },
      { id: 'prodeven', lbl: 'Product is even', fn: (c) => c.prod % 2 === 0 },
      { id: 'sumeq8', lbl: 'Sum = 8', fn: (c) => c.sum === 8 },
      { id: 'diff', lbl: 'Two dice differ', fn: (c) => c.d1 !== c.d2 },
    ];
    const TARGETS = [
      { id: 'sumeq8', lbl: 'Sum = 8', fn: (c) => c.sum === 8 },
      { id: 'botheven', lbl: 'Both even', fn: (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0 },
      { id: 'diff', lbl: 'Two dice differ', fn: (c) => c.d1 !== c.d2 },
      { id: 'd1eq3', lbl: 'First die = 3', fn: (c) => c.d1 === 3 },
    ];
    if (task.condKey === 'custom') {
      CONDS.unshift({ id: 'custom', lbl: `Task: ${task.condLabel}`, fn: task.condFn });
      TARGETS.unshift({ id: 'custom', lbl: `Task: ${task.targetLabel}`, fn: task.targetFn });
    }
    let cid = task.condKey, tid = task.targetKey;

    el.innerHTML = `${kick('Equally likely space · 36 outcomes')}<h2>Shrinking on the two-dice 6×6 grid</h2>
      <p>When two fair dice are rolled, the <b>36 ordered pairs</b> <code>(d₁, d₂)</code> are equally likely (each 1/36). So when the condition event <b>F</b> is known, the remaining cells are still equally likely, and <b>P(E | F) = |E ∩ F| / |F|</b> is found simply by <b>counting cells</b>.</p>
      <div class="w-box">
        <div class="w-note"><b>Condition event F (blue — new universe):</b></div>
        <div class="wc-pills" id="d5c"></div>
        <div class="w-note"><b>Target event E (green = E ∩ F):</b></div>
        <div class="wc-pills" id="d5t"></div>
        <div class="w-tblwrap" id="g5"></div>
        <div class="wc-kpi" id="kpi5"></div>
      </div>
      <p><b>Solve by counting cells</b> (${sc.def ? 'Week 3 p.38–39 lecture-note example' : 'this seed\'s task'}):<br>
      Condition <b>F</b>: ${task.condLabel} · Target <b>E</b>: ${task.targetLabel}</p>
      ${qslots(3)}<div id="done5"></div>`;

    function draw() {
      const Cobj = CONDS.find((x) => x.id === cid) || CONDS[0];
      const Tobj = TARGETS.find((x) => x.id === tid) || TARGETS[0];
      $(el, '#d5c').innerHTML = CONDS.map((x) => `<button class="wc-pill${cid === x.id ? ' on' : ''}" data-c="${x.id}">${x.lbl}</button>`).join('');
      $(el, '#d5t').innerHTML = TARGETS.map((x) => `<button class="wc-pill${tid === x.id ? ' on-g' : ''}" data-t="${x.id}">${x.lbl}</button>`).join('');
      const ev = evalDiceEvent(grid, Cobj.fn, Tobj.fn);
      let tb = '<table class="wc-grid6"><tr><th>d₁ \\ d₂</th>' + [1, 2, 3, 4, 5, 6].map((j) => `<th>${j}</th>`).join('') + '</tr>';
      for (let i = 1; i <= 6; i++) {
        tb += `<tr><th>${i}</th>`;
        for (let j = 1; j <= 6; j++) {
          const c = grid.cells[(i - 1) * 6 + (j - 1)];
          const inC = Cobj.fn(c), inT = Tobj.fn(c);
          const cls = !inC ? 'wc-dim' : inT ? 'wc-both' : 'wc-cond';
          tb += `<td class="${cls}">(${i},${j})</td>`;
        }
        tb += '</tr>';
      }
      tb += '</table>';
      $(el, '#g5').innerHTML = tb;
      $(el, '#kpi5').innerHTML = `
        <div><div class="kl">|F| (condition cells)</div><div class="kv" style="color:var(--acc)">${ev.cCond} <small class="w-note">/ 36</small></div></div>
        <div><div class="kl">|E ∩ F| (green)</div><div class="kv" style="color:var(--good)">${ev.cBoth}</div></div>
        <div><div class="kl">P(E | F)</div><div class="kv">${fStr(ev.pGiven)} <small class="w-note">≈ ${fDec(ev.pGiven)}</small></div></div>
        <div><div class="kl">Reverse P(F | E)</div><div class="kv">${fStr(ev.pRev)} <small class="w-note">(|E|=${ev.cTarget})</small></div></div>`;
      el.querySelectorAll('#d5c button').forEach((b) => (b.onclick = () => { cid = b.dataset.c; draw(); }));
      el.querySelectorAll('#d5t button').forEach((b) => (b.onclick = () => { tid = b.dataset.t; draw(); }));
    }
    draw();

    const R = task.res;
    chainQ(el, [
      { label: `① How many cells are in the condition set? |F| =`, ans: F(R.cCond), intOnly: true, show: String(R.cCond), sol: `|F| = <b>${R.cCond}</b> cells`, ok: `|F| = <b>${R.cCond}</b> cells.` },
      { label: `② How many of them also satisfy E? |E ∩ F| =`, ans: F(R.cBoth), intOnly: true, show: String(R.cBoth), sol: `|E ∩ F| = <b>${R.cBoth}</b>`, ok: `|E ∩ F| = <b>${R.cBoth}</b>.` },
      {
        label: `③ P(E | F) = |E ∩ F| / |F| =`,
        ans: R.pGiven,
        show: fStr(R.pGiven),
        sol: `${R.cBoth}/${R.cCond} = <b>${fShow(R.pGiven)}</b>`,
        ok: `${R.cBoth}/${R.cCond} = <b>${fShow(R.pGiven)}</b> (reverse P(F|E) = ${fStr(R.pRev)}).`,
        traps: [
          [(u) => fracEq(u, R.pBoth), `This is the unconditional P(E∩F) = ${R.cBoth}/36! The denominator should be |F| = ${R.cCond}, not 36.`],
          [(u) => fracEq(u, R.pRev) && !R.pRev.eq(R.pGiven), `Reverse direction P(F|E) = ${fStr(R.pRev)}! The denominator should be |F| = ${R.cCond}.`],
        ],
      },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>You're ready!</b> With a fair die every cell has probability 1/36, so counting cells was enough. In the next step, let's see what changes if one of the dice is <b>loaded</b> (In-class 3).</div>`;
    });
  }

  /* ---------------- 6 · Weighted (loaded) die — In-class 3 Q1 */
  function s6(el, sc) {
    const B = sc.biasedDice;
    let mode = 'biased'; // 'biased' | 'fair'
    let sub = 'a';       // 'a' (sum>=s, both even) | 'b' (prod even, diff)

    el.innerHTML = `${kick(sc.def ? 'In-class 3 Q1 · Loaded die' : 'Loaded die · New numbers')}<h2>What happens when the cells are not equally weighted?</h2>
      <p>Two dice are rolled: <b>d₁ is fair</b> (each face 1/6), <b>d₂ is loaded</b> — even faces are <b>${B.k} times</b> as likely as odd faces!
      For d₂: <code>3p + 3(${B.k}p) = 1 ⇒ p = ${fStr(B.pOddD2)}</code> (odd), even = <code>${fStr(B.pEvenD2)}</code>.</p>
      <div class="w-callout"><b>Pair weights:</b> if d₂ is odd, <code>(1/6)·(${fStr(B.pOddD2)}) = 1/${B.totalW}</code> (<b>1 unit</b>) · if d₂ is even, <code>(1/6)·(${fStr(B.pEvenD2)}) = ${B.k}/${B.totalW}</code> (<b>${B.k} units</b>). Total weight = <b>${B.totalW}</b>.</div>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="m6Seg">
            <button data-m="biased" class="on">Loaded (even = ${B.k}×odd)</button>
            <button data-m="fair">Fair comparison (1:1)</button>
          </span>
          <span class="w-seg" id="p6Seg">
            <button data-p="a" class="on">(a) Sum ≥ ${B.sumMin} → both even</button>
            <button data-p="b">(b) Product even → dice differ</button>
          </span>
        </div>
        <div class="w-tblwrap" id="g6"></div>
        <div class="wc-kpi" id="kpi6"></div>
        <p class="w-note" id="cmp6" style="margin-bottom:0"></p>
      </div>
      <p><b>Compute for the loaded die</b> (add the weight under each cell, not the cell count!):</p>
      ${qslots(4)}
      <div id="done6"></div>
      <details><summary>Link to the single loaded die (Week 3 p.41–43)</summary>
        <p>In the lecture notes, for a single loaded die (odd 1/9, even 2/9) with A = {4, 5, 6} and B = perfect square = {1, 4}: <code>P(A) = 2/9 + 1/9 + 2/9 = 5/9</code>, <code>P(AB) = 2/9</code> ⇒ <code>P(B|A) = 2/5</code> (counting equally would give 1/3 — wrong!). The same principle applies here: add the weights and take the ratio.</p>
      </details>`;

    function draw() {
      const k = mode === 'biased' ? B.k : 1;
      const g = diceGrid(k);
      const condFn = sub === 'a' ? (c) => c.sum >= B.sumMin : (c) => c.prod % 2 === 0;
      const targFn = sub === 'a' ? (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0 : (c) => c.d1 !== c.d2;
      const ev = evalDiceEvent(g, condFn, targFn);

      let tb = '<table class="wc-grid6"><tr><th>d₁ \\ d₂</th>' + [1, 2, 3, 4, 5, 6].map((j) => `<th>${j}${mode === 'biased' ? `<br><small>${j % 2 === 0 ? B.k + 'w' : '1w'}</small>` : ''}</th>`).join('') + '</tr>';
      for (let i = 1; i <= 6; i++) {
        tb += `<tr><th>${i}</th>`;
        for (let j = 1; j <= 6; j++) {
          const c = g.cells[(i - 1) * 6 + (j - 1)];
          const inC = condFn(c), inT = targFn(c);
          const cls = (!inC ? 'wc-dim' : inT ? 'wc-both' : 'wc-cond') + (mode === 'biased' && c.w > 1 ? ' wc-w2' : '');
          tb += `<td class="${cls}">(${i},${j})<span class="wc-wb">${c.w}/${g.totalW}</span></td>`;
        }
        tb += '</tr>';
      }
      tb += '</table>';
      $(el, '#g6').innerHTML = tb;
      $(el, '#kpi6').innerHTML = `
        <div><div class="kl">Condition weight P(B)</div><div class="kv" style="color:var(--acc)">${ev.wCond}/${g.totalW} <small class="w-note">(${ev.cCond} cells)</small></div></div>
        <div><div class="kl">Intersection P(A ∩ B)</div><div class="kv" style="color:var(--good)">${ev.wBoth}/${g.totalW} <small class="w-note">(${ev.cBoth} cells)</small></div></div>
        <div><div class="kl">P(A | B)</div><div class="kv">${fStr(ev.pGiven)} <small class="w-note">≈ ${fDec(ev.pGiven)}</small></div></div>`;
      const refA = sub === 'a' ? B.partA : B.partB;
      const refF = sub === 'a' ? B.partAFair : B.partBFair;
      $(el, '#cmp6').innerHTML = `Comparison: counting cells on the fair die gives <b>${fStr(refF.pGiven)}</b> (≈ ${fDec(refF.pGiven)}), summing weights on the loaded die gives <b>${fStr(refA.pGiven)}</b> (≈ ${fDec(refA.pGiven)}). Columns marked (${B.k}w) carry ${B.k}× weight!`;
    }
    el.querySelectorAll('#m6Seg button').forEach((b) => (b.onclick = () => {
      mode = b.dataset.m;
      el.querySelectorAll('#m6Seg button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    el.querySelectorAll('#p6Seg button').forEach((b) => (b.onclick = () => {
      sub = b.dataset.p;
      el.querySelectorAll('#p6Seg button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    const A = B.partA, Bp = B.partB;
    chainQ(el, [
      {
        label: `① (a) P(Sum ≥ ${B.sumMin}) = (weight total / ${B.totalW}) =`,
        ans: A.pCond,
        show: `${A.wCond}/${B.totalW}`,
        sol: `${A.wCond}/${B.totalW} = <b>${fShow(A.pCond)}</b>`,
        ok: `${A.wCond}/${B.totalW} = <b>${fShow(A.pCond)}</b> (the weights of the ${A.cCond} cells sum to ${A.wCond}).`,
        traps: [[(u) => fracEq(u, F(A.cCond, 36)), `This is the fair-die value (${A.cCond}/36). On the loaded die, cells with even d₂ have weight ${B.k}; the denominator is ${B.totalW}.`]],
      },
      {
        label: `② (a) P(both even | Sum ≥ ${B.sumMin}) =`,
        ans: A.pGiven,
        show: fStr(A.pGiven),
        sol: `(${A.wBoth}/${B.totalW}) / (${A.wCond}/${B.totalW}) = ${A.wBoth}/${A.wCond} = <b>${fShow(A.pGiven)}</b>`,
        ok: `${A.wBoth}/${A.wCond} = <b>${fShow(A.pGiven)}</b>!`,
        traps: [
          [(u) => fracEq(u, B.partAFair.pGiven), `Unweighted counting trap! ${A.cBoth}/${A.cCond} = ${fStr(B.partAFair.pGiven)} is for the fair die; on the loaded die it is ${A.wBoth}/${A.wCond} = ${fStr(A.pGiven)}.`],
          [(u) => fracEq(u, A.pBoth), `This is the joint probability P(A∩B) = ${A.wBoth}/${B.totalW}; divide by P(B) = ${A.wCond}/${B.totalW}.`],
        ],
      },
      {
        label: `③ (b) P(product even) = 1 − P(both odd) =`,
        ans: Bp.pCond,
        show: fStr(Bp.pCond),
        sol: `1 − (1/2)·(3/${3 + 3 * B.k}) = ${Bp.wCond}/${B.totalW} = <b>${fShow(Bp.pCond)}</b>`,
        ok: `1 − ${B.totalW - Bp.wCond}/${B.totalW} = ${Bp.wCond}/${B.totalW} = <b>${fShow(Bp.pCond)}</b> (very quick via the complement!).`,
        traps: [[(u) => fracEq(u, F(3, 4)), `3/4 is for the fair die! Here P(d₂ odd) = 3/${3 + 3 * B.k} = ${fStr(F(1, 1 + B.k))}.`]],
      },
      {
        label: `④ (b) P(dice differ | product even) =`,
        ans: Bp.pGiven,
        show: fStr(Bp.pGiven),
        sol: `Even and equal: (2,2),(4,4),(6,6) → weight ${3 * B.k}/${B.totalW} ⇒ (${Bp.wCond} − ${3 * B.k})/${Bp.wCond} = ${Bp.wBoth}/${Bp.wCond} = <b>${fShow(Bp.pGiven)}</b>`,
        ok: `(${Bp.wCond} − ${3 * B.k})/${Bp.wCond} = ${Bp.wBoth}/${Bp.wCond} = <b>${fShow(Bp.pGiven)}</b>!`,
        traps: [
          [(u) => fracEq(u, B.partBFair.pGiven), `This is the fair-die result (${fStr(B.partBFair.pGiven)}). On the loaded die, each of (2,2),(4,4),(6,6) has weight ${B.k}!`],
          [(u) => fracEq(u, Bp.pBoth), `This is P(A∩B) = ${Bp.wBoth}/${B.totalW}; divide by P(B) = ${Bp.wCond}/${B.totalW}.`],
        ],
      },
    ], () => {
      $(el, '#done6').innerHTML = `<div class="w-callout"><b>Great!</b> On the loaded die (a) <b>${fStr(A.pGiven)}</b>, (b) <b>${fStr(Bp.pGiven)}</b>. The rule is always the same: P(A|B) = P(A∩B)/P(B).</div>`;
    });
  }

  /* ---------------- 7 · Multiplication rule P(EF) = P(E)·P(F|E) with a tree */
  function s7(el, sc) {
    const U = sc.urn, T = sc.table;
    let withRep = false;
    let selLeaf = 'RR';

    el.innerHTML = `${kick('Multiplication rule · Eq. 2.2 (Week 3 p.48–51)')}<h2>Multiply along the tree to get the intersection probability</h2>
      <p>Multiplying both sides of the conditional probability definition by P(E) gives the <b>multiplication rule</b>:</p>
      <div class="w-formula" style="font-size:19px">P(E ∩ F) = P(E) · P(F | E) = P(F) · P(E | F)</div>
      <p>Example ${sc.def ? '(Week 3 p.51 lecture note)' : '(new numbers)'}: The bag holds <b>${U.red} red (R)</b> and <b>${U.white} white (W)</b> balls (total ${U.N}). Two balls are drawn in succession. Click a leaf and multiply along its branches; then try switching between “without / with replacement”:</p>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="repSeg">
            <button data-r="0" class="on">Without replacement (dependent)</button>
            <button data-r="1">With replacement</button>
          </span>
          <span class="w-note">Click any leaf</span>
        </div>
        <svg class="w-chart" id="tree7" viewBox="0 0 680 260" role="img" aria-label="Multiplication rule probability tree"></svg>
        <div class="w-callout" id="leafInfo7" style="margin-bottom:0"></div>
      </div>
      <div class="w-box">
        <p style="margin:0"><b>Two-way bridge (same rule as the Midterm 1 Q7 table!):</b><br>
        <code>P(${T.ctx.rows[0].code}) · P(${T.ctx.cols[2].code} | ${T.ctx.rows[0].code}) = (${T.rowTot[0]}/${T.N}) · (${T.counts[0][2]}/${T.rowTot[0]}) = <b>${fStr(T.pFandD)}</b></code><br>
        <code>P(${T.ctx.cols[2].code}) · P(${T.ctx.rows[0].code} | ${T.ctx.cols[2].code}) = (${T.colTot[2]}/${T.N}) · (${T.counts[0][2]}/${T.colTot[2]}) = <b>${fStr(T.pFandD)}</b></code><br>
        <span class="w-note">Both products give the same intersection — the <b>Bayes formula</b> in the next topic comes exactly from this equality!</span></p>
      </div>
      <p><b>Compute for drawing without replacement:</b></p>
      ${qslots(3)}<div id="done7"></div>`;

    function drawTree() {
      const pR1 = U.pR1, pW1 = U.pW1;
      const pR2R = withRep ? U.pR1 : U.pR2givenR1;
      const pW2R = withRep ? U.pW1 : U.pW2givenR1;
      const pR2W = withRep ? U.pR1 : U.pR2givenW1;
      const pW2W = withRep ? U.pW1 : U.pW2givenW1;
      const leaves = [
        { id: 'RR', y: 40, p1: pR1, p2: pR2R, joint: pR1.mul(pR2R), n1: 'R₁', n2: 'R₂', parent: 'R', raw2: withRep ? `${U.red}/${U.N}` : `${U.red - 1}/${U.N - 1}` },
        { id: 'RW', y: 98, p1: pR1, p2: pW2R, joint: pR1.mul(pW2R), n1: 'R₁', n2: 'W₂', parent: 'R', raw2: withRep ? `${U.white}/${U.N}` : `${U.white}/${U.N - 1}` },
        { id: 'WR', y: 164, p1: pW1, p2: pR2W, joint: pW1.mul(pR2W), n1: 'W₁', n2: 'R₂', parent: 'W', raw2: withRep ? `${U.red}/${U.N}` : `${U.red}/${U.N - 1}` },
        { id: 'WW', y: 222, p1: pW1, p2: pW2W, joint: pW1.mul(pW2W), n1: 'W₁', n2: 'W₂', parent: 'W', raw2: withRep ? `${U.white}/${U.N}` : `${U.white - 1}/${U.N - 1}` },
      ];
      const sw = (p) => (1.5 + p.toNumber() * 7).toFixed(1);
      const selObj = leaves.find((l) => l.id === selLeaf) || leaves[0];
      const rx = 56, ry = 131, mx = 240, lx = 455;
      const myR = 69, myW = 193;

      let g = '';
      // Level 1 branches
      const rHL = selObj.parent === 'R';
      g += `<line x1="${rx}" y1="${ry}" x2="${mx}" y2="${myR}" stroke="${rHL ? 'var(--good)' : 'var(--muted)'}" stroke-width="${sw(pR1)}" opacity="${rHL ? 0.9 : 0.4}"/>`;
      g += `<line x1="${rx}" y1="${ry}" x2="${mx}" y2="${myW}" stroke="${!rHL ? 'var(--good)' : 'var(--muted)'}" stroke-width="${sw(pW1)}" opacity="${!rHL ? 0.9 : 0.4}"/>`;
      g += `<text x="142" y="84" text-anchor="middle" style="fill:${rHL ? 'var(--good)' : 'var(--acc)'};font-family:var(--mono);font-weight:700;font-size:12px">${U.red}/${U.N}</text>`;
      g += `<text x="142" y="182" text-anchor="middle" style="fill:${!rHL ? 'var(--good)' : 'var(--acc)'};font-family:var(--mono);font-weight:700;font-size:12px">${U.white}/${U.N}</text>`;

      // Level 2 branches and leaves
      leaves.forEach((lf) => {
        const py = lf.parent === 'R' ? myR : myW;
        const on = lf.id === selLeaf;
        g += `<line x1="${mx}" y1="${py}" x2="${lx}" y2="${lf.y}" stroke="${on ? 'var(--good)' : 'var(--muted)'}" stroke-width="${sw(lf.p2)}" opacity="${on ? 0.95 : 0.35}"/>`;
        const lxMid = (mx + lx) / 2, lyMid = (py + lf.y) / 2 - 6;
        g += `<text x="${lxMid}" y="${lyMid}" text-anchor="middle" style="fill:${on ? 'var(--good)' : 'var(--muted)'};font-family:var(--mono);font-weight:700;font-size:11.5px">${lf.raw2}</text>`;
        g += `<g class="wc-tree-leaf" data-lf="${lf.id}">
          <rect x="${lx}" y="${lf.y - 16}" width="210" height="32" rx="8" fill="${on ? 'var(--good-soft)' : 'var(--card)'}" stroke="${on ? 'var(--good)' : 'var(--line)'}" stroke-width="${on ? 2 : 1.2}"/>
          <text x="${lx + 10}" y="${lf.y + 4}" style="fill:${on ? 'var(--good)' : 'var(--ink)'};font-weight:700;font-size:12px">${lf.n1}∩${lf.n2}</text>
          <text x="${lx + 200}" y="${lf.y + 4}" text-anchor="end" style="fill:${on ? 'var(--good)' : 'var(--ink)'};font-family:var(--mono);font-weight:700;font-size:12px">${fStr(lf.joint)} (${fPct(lf.joint)})</text>
        </g>`;
      });

      // Nodes
      g += `<circle cx="${rx}" cy="${ry}" r="22" fill="var(--card)" stroke="var(--acc)" stroke-width="2"/><text x="${rx}" y="${ry + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:11px">Start</text>`;
      [[myR, 'R₁', rHL], [myW, 'W₁', !rHL]].forEach(([y, lab, on]) => {
        g += `<rect x="${mx - 24}" y="${y - 15}" width="48" height="30" rx="8" fill="${on ? 'var(--good-soft)' : 'var(--card)'}" stroke="${on ? 'var(--good)' : 'var(--line)'}" stroke-width="${on ? 2 : 1.5}"/>`;
        g += `<text x="${mx}" y="${y + 4}" text-anchor="middle" style="fill:${on ? 'var(--good)' : 'var(--ink)'};font-weight:700;font-size:12px">${lab}</text>`;
      });

      $(el, '#tree7').innerHTML = g;
      $(el, '#leafInfo7').innerHTML = `<b>Selected path (${selObj.n1} → ${selObj.n2}):</b> P(${selObj.n1}∩${selObj.n2}) = P(${selObj.n1}) · P(${selObj.n2} | ${selObj.n1}) = <b>(${selObj.parent === 'R' ? U.red : U.white}/${U.N}) · (${selObj.raw2}) = ${fShow(selObj.joint)}</b>.${withRep ? ' <span class="w-note">(Since the ball was replaced, the denominator of the 2nd draw stays ' + U.N + '!)</span>' : ' <span class="w-note">(Since the first ball was not put back, the denominator dropped to ' + (U.N - 1) + '!)</span>'}`;
      el.querySelectorAll('.wc-tree-leaf').forEach((n) => (n.onclick = () => { selLeaf = n.dataset.lf; drawTree(); }));
    }
    el.querySelectorAll('#repSeg button').forEach((b) => (b.onclick = () => {
      withRep = b.dataset.r === '1';
      el.querySelectorAll('#repSeg button').forEach((x) => x.classList.toggle('on', x === b));
      drawTree();
    }));
    drawTree();

    chainQ(el, [
      { label: '① 1st ball red: P(R₁) =', ans: U.pR1, show: fStr(U.pR1), sol: `${U.red}/${U.N} = <b>${fShow(U.pR1)}</b>`, ok: `${U.red}/${U.N} = <b>${fShow(U.pR1)}</b>.` },
      {
        label: '② If the 1st ball is red, the 2nd ball is red too: P(R₂ | R₁) =',
        ans: U.pR2givenR1,
        show: fStr(U.pR2givenR1),
        sol: `${U.red - 1}/${U.N - 1} = <b>${fShow(U.pR2givenR1)}</b>`,
        ok: `${U.red - 1} of the remaining ${U.N - 1} balls are red ⇒ <b>${fShow(U.pR2givenR1)}</b>.`,
        traps: [[(u) => fracEq(u, U.pR1), `The first ball is not put back! Both the number of reds (${U.red - 1}) and the total (${U.N - 1}) drop by 1.`]],
      },
      {
        label: '③ Both red: P(R₁ ∩ R₂) = P(R₁) · P(R₂ | R₁) =',
        ans: U.pRR,
        show: fStr(U.pRR),
        sol: `(${U.red}/${U.N})·(${U.red - 1}/${U.N - 1}) = <b>${fShow(U.pRR)}</b>`,
        ok: `(${U.red}/${U.N})·(${U.red - 1}/${U.N - 1}) = <b>${fShow(U.pRR)}</b> (check: C(${U.red},2)/C(${U.N},2) = ${fStr(U.pRR)}).`,
        traps: [
          [(u) => fracEq(u, U.pRRwithRep), `This is the with-replacement result (${U.red}/${U.N})² = ${fStr(U.pRRwithRep)}. Without replacement the denominator becomes ${U.N - 1}.`],
          [(u) => fracEq(u, U.pR2givenR1), `You only wrote P(R₂|R₁); don't forget to multiply by P(R₁) = ${fStr(U.pR1)}.`],
        ],
      },
    ], () => {
      $(el, '#done7').innerHTML = `<div class="w-callout"><b>Multiplication rule done!</b> General form (Week 3 p.52): <code>P(E₁E₂···Eₙ) = P(E₁)P(E₂|E₁)···P(Eₙ|E₁···Eₙ₋₁)</code>.</div>`;
    });
  }

  /* ---------------- 8 · Your turn: Joe's key (shrinking without a table) */
  function s8(el, sc) {
    const K = sc.key;
    el.innerHTML = `${kick(sc.def ? 'Your turn · Week 3 p.45–46 (Joe\'s key)' : 'Your turn · New numbers')}<h2>Shrink the space without a table</h2>
      <div class="w-quote">Joe thinks his lost key is in the left pocket (L) with probability <b>${K.aPct}%</b>, in the right pocket (R) with probability <b>${K.bPct}%</b>, and somewhere else (O) with the remaining <b>${K.oPct}%</b>. He searches the left pocket and <b>does not find the key</b> (Lᶜ). What is the probability that it is in the right pocket, <b>P(R | Lᶜ)</b>?</div>
      <div class="w-box">
        <svg class="w-chart" id="keySvg8" viewBox="0 0 680 120" role="img" aria-label="Once the left pocket is eliminated, the right pocket's share grows"></svg>
        <p class="w-note" style="margin:6px 0 0">Once the left pocket (L) is eliminated, only <b>R</b> and <b>O</b> remain; the eliminated ${K.aPct}% of probability is spread proportionally over the two remaining options.</p>
      </div>
      ${qslots(3)}<div id="done8"></div>`;

    const drawKey = (solved) => {
      const bx = 20, bw = 640;
      const wL = (K.aPct / 100) * bw, wR = (K.bPct / 100) * bw, wO = (K.oPct / 100) * bw;
      const pR2 = K.pRgivenLc.toNumber(), pO2 = K.pOgivenLc.toNumber();
      $(el, '#keySvg8').innerHTML = `
        <text x="${bx}" y="16" style="fill:var(--muted);font-weight:600;font-size:11.5px">Before searching (total = 1)</text>
        <rect x="${bx}" y="22" width="${wL}" height="28" rx="4" fill="var(--bad)" opacity="${solved ? '0.2' : '0.55'}"/>
        <text x="${bx + wL / 2}" y="40" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:12px">L: ${K.aPct}%</text>
        <rect x="${bx + wL + 2}" y="22" width="${wR - 2}" height="28" rx="4" fill="var(--good)" opacity="0.65"/>
        <text x="${bx + wL + wR / 2}" y="40" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:12px">R: ${K.bPct}%</text>
        <rect x="${bx + wL + wR + 2}" y="22" width="${wO - 2}" height="28" rx="4" fill="var(--muted)" opacity="0.3"/>
        <text x="${bx + wL + wR + wO / 2}" y="40" text-anchor="middle" style="fill:var(--ink);font-size:11.5px">O: ${K.oPct}%</text>

        <text x="${bx}" y="74" style="fill:var(--acc);font-weight:700;font-size:11.5px">Left pocket came up empty (Lᶜ new universe = ${100 - K.aPct}% → rescaled to 1)</text>
        <rect x="${bx}" y="80" width="${(pR2 * bw).toFixed(1)}" height="28" rx="4" fill="var(--good)" opacity="${solved ? '0.85' : '0.35'}"/>
        <text x="${bx + (pR2 * bw) / 2}" y="98" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:12px">R | Lᶜ: ${solved ? fStr(K.pRgivenLc) + ' (' + fPct(K.pRgivenLc) + ')' : '?'}</text>
        <rect x="${bx + pR2 * bw + 2}" y="80" width="${Math.max(2, pO2 * bw - 2).toFixed(1)}" height="28" rx="4" fill="var(--muted)" opacity="0.3"/>
        <text x="${bx + pR2 * bw + (pO2 * bw) / 2}" y="98" text-anchor="middle" style="fill:var(--ink);font-size:11.5px">O | Lᶜ: ${solved ? fStr(K.pOgivenLc) : '?'}</text>`;
    };
    drawKey(false);

    chainQ(el, [
      { label: '① Probability of the condition: P(Lᶜ) = 1 − P(L) =', ans: K.pLc, show: fClean(K.pLc), sol: `1 − ${K.aPct / 100} = <b>${fShow(K.pLc)}</b>`, ok: `P(Lᶜ) = <b>${fShow(K.pLc)}</b>.` },
      { label: '② Intersection: P(R ∩ Lᶜ) = (if it is in the right pocket, it is certainly not in the left) =', ans: K.pR, show: fClean(K.pR), sol: `R ⊂ Lᶜ ⇒ P(R ∩ Lᶜ) = P(R) = <b>${fShow(K.pR)}</b>`, ok: `Since R ⊂ Lᶜ, P(R∩Lᶜ) = P(R) = <b>${fShow(K.pR)}</b>.` },
      {
        label: '③ Conditional probability: P(R | Lᶜ) = P(R ∩ Lᶜ) / P(Lᶜ) =',
        ans: K.pRgivenLc,
        show: fStr(K.pRgivenLc),
        sol: `${K.bPct / 100} / ${(100 - K.aPct) / 100} = <b>${fShow(K.pRgivenLc)}</b>`,
        ok: `${K.bPct}/${100 - K.aPct} = <b>${fShow(K.pRgivenLc)}</b>! Not being in the left pocket raised the right pocket's chance from ${K.bPct}% to ${fPct(K.pRgivenLc)}.`,
        traps: [
          [(u) => fracEq(u, K.pR), `This is the unconditional P(R) = ${K.bPct}%! Once the left pocket is eliminated, the denominator becomes P(Lᶜ) = ${fClean(K.pLc)}.`],
          [(u) => fracEq(u, F(1, 2)) && !K.pRgivenLc.eq(F(1, 2)), 'Not 1/2: there is still a chance the key is somewhere else (O)!'],
        ],
        after: () => drawKey(true),
      },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Check:</b> P(R|Lᶜ) + P(O|Lᶜ) = ${fStr(K.pRgivenLc)} + ${fStr(K.pOgivenLc)} = 1 ✓.${sc.def ? ` Also, in the Week 3 p.44 table, P(M|E) = ${fStr(sc.town.pMgivenE)}, P(E|M) = ${fStr(sc.town.pEgivenM)}.` : ''}</div>`;
    });
  }

  /* ---------------- 9 · Summary and trap quiz */
  function s9(el, sc) {
    el.innerHTML = `${kick('Summary and exam check')}<h2>Conditional probability in 5 steps for the exam</h2>
      <div class="w-box"><ol class="w-steps">
        <li><b>Find the condition:</b> “given that / … is known” → write it to the <b>right</b> of the bar and in the <b>denominator</b>.</li>
        <li><b>Check the direction:</b> <code>P(E|F) ≠ P(F|E)</code>; same intersection, different denominator!</li>
        <li><b>Equally likely, or weighted?</b> For a fair table/die use <code>|EF|/|F|</code>; in a loaded space use <b>weight totals</b> <code>P(EF)/P(F)</code>.</li>
        <li><b>Union condition:</b> for disjoint columns/events such as <code>B ∪ F</code>, the new denominator is the sum of the two totals.</li>
        <li><b>Multiplication rule:</b> if an intersection is asked, use <code>P(EF) = P(E)P(F|E)</code> (without replacement the denominator drops by 1 at each step).</li>
      </ol></div>
      <div class="w-row" style="justify-content:space-between"><b>Trap test</b><span id="score9" class="w-note">0 / ${sc.trapQuiz.length} answered</span></div>
      ${sc.trapQuiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
      <div class="w-row" style="margin-top:10px">
        <a class="btn primary" href="#/t/3.4/adim">🧭 Next lesson: 3.4 Total Probability &amp; Bayes →</a>
        <a class="btn ghost" href="#/d/cond-prob-table">🧮 Cross-table exercise</a>
        <a class="btn ghost" href="#/d/cond-prob-dice">🧮 Dice &amp; reduced sample space exercise</a>
        <a class="btn ghost" href="#/t/3.1/kavram">✅ 3.1 concept check</a>
      </div>
      <p class="w-note">Source: END252E Week 3 p.36–53, Week 4 p.6–24, Week 5 p.23; Midterm 1 Q7; In-class 3 Q1. ${sc.def ? 'Seed 0 = exact exam and lecture-note numbers.' : 'These numbers were randomly generated.'}</p>`;

    const N = sc.trapQuiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N ? `${ans} / ${N} answered · correct on first try: ${right}` : `<b style="color:var(--ink)">Correct on first try: ${right} / ${N}</b>${right === N ? ' · you beat all the traps 🎯' : ' · review the red ones'}`;
    };
    sc.trapQuiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  function mount(host, o) {
    injectStyle();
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
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Numbers: midterm / lecture-note example' : `🎲 Numbers: newly generated <span class="seed" title="This link reopens the same numbers">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 New numbers</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Back to the lecture-note / midterm example</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Back</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 With new numbers</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Start over with new numbers ↺' : 'Next: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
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
    topic: '3.1',
    title: 'Step by step: conditional probability and the shrinking sample space',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { solveTable, diceGrid, evalDiceEvent, solveBiasedDice, solveUrn, solveKey, MIDTERM_S7, TABLE_CTXS },
  });
})();
