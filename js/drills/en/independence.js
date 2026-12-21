/* English translation of ../independence.js — keep logic in sync */
/* Section 3.8 · Independent Events — exercise generators (Weeks 5–6).
   Source: Week 5 p.24–56; Week 6 p.1–24.
   Three drills (topic: '3.8'):
     1) 'indep-check'   — Testing independence: 2×2 contingency table, two dice / 52 cards / 2 coins, and pairwise vs mutual independence of 3 events.
     2) 'indep-systems' — Series–parallel system reliability (with inline SVG circuit diagram).
     3) 'indep-trials'  — Independent trials:
                          • at-least-one: 1 − (1−p)ⁿ and C(n,k)pᵏ(1−p)ⁿ⁻ᵏ (Week 5 p.32–35)
                          • before: for disjoint E, F, P(E before F) = P(E)/(P(E)+P(F)) (Week 5 p.43–45)
                          • points: Problem of Points Pₙ,ₘ (Week 5 p.46–48)
                          • gambler: Gambler's Ruin Eq. (4.5) (Week 5 p.49–56)
                          • channel: Noisy binary communication channel (Week 5 p.36–40). */
(function () {
  'use strict';
  const PT = window.PT;
  const Frac = PT.Frac;
  const C = PT.comb;
  const F = (a, b) => (b === undefined ? PT.F(a) : new Frac(a, b));
  const ZERO = F(0), ONE = F(1);

  // ------------------------------------------------------------------ shared helpers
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
  const fd = (x) => {
    x = F(x);
    return x.isInt() ? x.html() : `${x.html()} (≈${x.dec(4)})`;
  };
  const opt = (html, correct) => ({ html, correct: !!correct });
  const NUM = (prompt, fields, explain, extra) => Object.assign({ kind: 'number', prompt, fields, explain }, extra || {});
  const CH = (prompt, right, wrongs, explain, extra) => {
    const all = [right].concat(wrongs);
    if (new Set(all).size !== all.length) throw new Error('duplicate options: ' + all.join(' | '));
    return Object.assign({ kind: 'choice', prompt, options: all.map((h, i) => opt(h, i === 0)), explain }, extra || {});
  };
  const NUMNOTE = '<p class="muted">Enter probabilities as a <b>fraction</b> (e.g., 2/5) or to <b>4 decimals</b> (e.g., 0.4).</p>';

  // ------------------------------------------------------------------ circuit SVG (for indep-systems)
  function circuitSvg(topo, ps) {
    const W = 380, H = topo === 'parallel' ? 40 + ps.length * 36 : topo === 'series' ? 110 : 165;
    const lbl = (i) => `C${i + 1}: ${pf(ps[i])}`;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;margin:0 auto">`;
    const wire = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="2"/>`;
    const box = (x, y, w, h, txt) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="1.8"/>` +
      `<text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" style="font:600 11.5px var(--mono);fill:var(--ink)">${txt}</text>`;
    const term = (x, y, t) =>
      `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--good)"/><text x="${x}" y="${y - 10}" text-anchor="middle" style="font:700 13px var(--font);fill:var(--good)">${t}</text>`;

    if (topo === 'parallel') {
      const mid = H / 2, xL = 70, xR = 310;
      s += wire(24, mid, xL, mid) + wire(xR, mid, W - 24, mid);
      const yTop = 28, yBot = 28 + (ps.length - 1) * 36;
      s += wire(xL, yTop, xL, yBot) + wire(xR, yTop, xR, yBot);
      ps.forEach((_, i) => {
        const y = 28 + i * 36;
        s += wire(xL, y, 130, y) + wire(250, y, xR, y) + box(130, y - 13, 120, 26, lbl(i));
      });
      s += term(24, mid, 'A') + term(W - 24, mid, 'B');
    } else if (topo === 'series') {
      const y = H / 2, n = ps.length, bw = 72, gap = (W - 60 - n * bw) / (n + 1);
      let x = 24;
      ps.forEach((_, i) => {
        const bx = 30 + gap + i * (bw + gap);
        s += wire(x, y, bx, y) + box(bx, y - 14, bw, 28, lbl(i));
        x = bx + bw;
      });
      s += wire(x, y, W - 24, y) + term(24, y, 'A') + term(W - 24, y, 'B');
    } else if (topo === 'par-of-ser') {
      // Top branch: C1 — C2 (series); Bottom branch: C3 (or C3 — C4 series)
      const mid = H / 2, y1 = 44, y2 = H - 44, xL = 62, xR = W - 62;
      s += wire(22, mid, xL, mid) + wire(xR, mid, W - 22, mid) + wire(xL, y1, xL, y2) + wire(xR, y1, xR, y2);
      s += wire(xL, y1, 90, y1) + box(90, y1 - 14, 86, 28, lbl(0)) + wire(176, y1, 204, y1) + box(204, y1 - 14, 86, 28, lbl(1)) + wire(290, y1, xR, y1);
      if (ps.length === 3) {
        s += wire(xL, y2, 140, y2) + box(140, y2 - 14, 100, 28, lbl(2)) + wire(240, y2, xR, y2);
      } else {
        s += wire(xL, y2, 90, y2) + box(90, y2 - 14, 86, 28, lbl(2)) + wire(176, y2, 204, y2) + box(204, y2 - 14, 86, 28, lbl(3)) + wire(290, y2, xR, y2);
      }
      s += term(22, mid, 'A') + term(W - 22, mid, 'B');
    } else {
      // ser-of-par: C1 — (C2 || C3)  or  (C1 || C2) — (C3 || C4)
      const mid = H / 2, y1 = 44, y2 = H - 44;
      if (ps.length === 3) {
        s += wire(22, mid, 52, mid) + box(52, mid - 14, 86, 28, lbl(0)) + wire(138, mid, 178, mid);
        s += wire(178, y1, 178, y2) + wire(322, y1, 322, y2);
        s += wire(178, y1, 204, y1) + box(204, y1 - 14, 92, 28, lbl(1)) + wire(296, y1, 322, y1);
        s += wire(178, y2, 204, y2) + box(204, y2 - 14, 92, 28, lbl(2)) + wire(296, y2, 322, y2);
        s += wire(322, mid, W - 22, mid);
      } else {
        s += wire(22, mid, 50, mid) + wire(50, y1, 50, y2) + wire(174, y1, 174, y2);
        s += wire(50, y1, 68, y1) + box(68, y1 - 14, 88, 28, lbl(0)) + wire(156, y1, 174, y1);
        s += wire(50, y2, 68, y2) + box(68, y2 - 14, 88, 28, lbl(1)) + wire(156, y2, 174, y2);
        s += wire(174, mid, 206, mid) + wire(206, y1, 206, y2) + wire(330, y1, 330, y2);
        s += wire(206, y1, 224, y1) + box(224, y1 - 14, 88, 28, lbl(2)) + wire(312, y1, 330, y1);
        s += wire(206, y2, 224, y2) + box(224, y2 - 14, 88, 28, lbl(3)) + wire(312, y2, 330, y2);
        s += wire(330, mid, W - 22, mid);
      }
      s += term(22, mid, 'A') + term(W - 22, mid, 'B');
    }
    s += '</svg>';
    return s;
  }

  // ====================================================================================================
  // 1) indep-check — Independence check (table, cards/dice, 3 events)
  // ====================================================================================================
  const TBL_CTX = [
    { intro: 'Parts produced in a factory are classified by shift and quality-control outcome.', r: ['Day (E)', 'Night (E<sup>c</sup>)'], c: ['Good (F)', 'Defective (F<sup>c</sup>)'], eName: 'Day shift', fName: 'Good part' },
    { intro: 'Students at a university are classified by major and whether they took a programming course.', r: ['IE (E)', 'Other (E<sup>c</sup>)'], c: ['Took course (F)', 'Did not (F<sup>c</sup>)'], eName: 'IE major', fName: 'Took programming course' },
    { intro: 'In a survey, participants are classified by age group and subscription preference.', r: ['Young (E)', 'Other (E<sup>c</sup>)'], c: ['Subscribed (F)', 'Not subscribed (F<sup>c</sup>)'], eName: 'Young age group', fName: 'Subscribed' },
  ];

  function genTableCheck(rng) {
    const ctx = rng.pick(TBL_CTX);
    const wantIndep = rng.chance(0.5);
    let a, b, c, d, N;
    for (let tries = 0; tries < 500; tries++) {
      if (wantIndep) {
        const r1 = rng.int(2, 5), r2 = rng.int(2, 5);
        const c1 = rng.int(2, 5), c2 = rng.int(2, 5);
        const k = rng.pick([2, 3, 4, 5]);
        a = r1 * c1 * k; b = r1 * c2 * k; c = r2 * c1 * k; d = r2 * c2 * k;
        N = a + b + c + d;
        if (N >= 40 && N <= 250 && a !== b && a !== c) break;
      } else {
        const r1 = rng.int(2, 5), r2 = rng.int(2, 5);
        const c1 = rng.int(2, 5), c2 = rng.int(2, 5);
        const k = rng.pick([2, 3, 4, 5]);
        const delta = rng.pick([-1, 1]) * rng.int(2, 6) * k;
        a = r1 * c1 * k + delta; b = r1 * c2 * k - delta; c = r2 * c1 * k - delta; d = r2 * c2 * k + delta;
        N = a + b + c + d;
        if (a > 0 && b > 0 && c > 0 && d > 0 && N >= 40 && N <= 250) {
          const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N);
          if (pEF.sub(pE.mul(pF)).abs().ge(F('0.035'))) break;
        }
      }
      if (tries === 499) throw new Error('table check gen failed');
    }
    const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N), pE_Fc = F(b, N), prod = pE.mul(pF);
    const indep = pEF.eq(prod);
    // independent check: a*d === b*c ⇔ independent
    if (indep !== (a * d === b * c)) throw new Error('table cross-product mismatch');
    const pEgivenF = pEF.div(pF);
    if (indep !== pEgivenF.eq(pE)) throw new Error('table cond prob mismatch');

    const tblViz = {
      type: 'matrix',
      caption: `Contingency table (total N = ${N})`,
      corner: 'Event',
      rowLabels: [ctx.r[0], ctx.r[1], 'Total'],
      colLabels: [ctx.c[0], ctx.c[1], 'Total'],
      cells: [[a, b, a + b], [c, d, c + d], [a + c, b + d, N]],
      cls: [['hl', '', ''], ['', '', ''], ['', '', 'sel']],
    };
    const steps = [
      NUM(
        `<b>Marginal and intersection probabilities.</b> Compute P(E), P(F), and P(EF) from the table. ${NUMNOTE}`,
        [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
        `P(E) = ${a + b}/${N} = <b>${fd(pE)}</b>, P(F) = ${a + c}/${N} = <b>${fd(pF)}</b>, P(EF) = ${a}/${N} = <b>${fd(pEF)}</b>.`,
        { hint: `Row total is ${a + b}, column total is ${a + c}, top-left cell is ${a}; divide each by N = ${N}.` }
      ),
      NUM(
        `<b>Product and conditional probability.</b> Compute the product P(E)·P(F) and the conditional probability P(E | F).`,
        [{ label: 'P(E)·P(F)', answer: prod }, { label: 'P(E | F)', answer: pEgivenF }],
        `P(E)·P(F) = (${pE.html()})(${pF.html()}) = <b>${fd(prod)}</b>.<br>P(E | F) = ${a}/${a + c} = <b>${fd(pEgivenF)}</b>.`
      ),
      CH(
        `<b>Independence decision.</b> Are events E and F independent?`,
        indep ? `Yes, they are independent: P(EF) = P(E)P(F) = ${prod.html()} and P(E|F) = P(E)` : `No, they are dependent: P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()}`,
        [
          indep ? `No, they are dependent: P(EF) ≠ P(E)P(F)` : `Yes, they are independent: both have positive probability`,
          `Yes, they are independent because they are not mutually exclusive`,
          `No, because P(E) + P(F) ≠ 1`,
        ],
        indep
          ? `By definition (Eq. 4.1, Week 5 p.24), P(EF) = ${pEF.html()} = P(E)P(F), so E and F are <b>independent</b>. (By Prop. 4.1, E and F<sup>c</sup> are also independent: P(EF<sup>c</sup>) = ${pE_Fc.html()} = P(E)P(F<sup>c</sup>).)`
          : `Since P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()} (and P(E|F) = ${pEgivenF.html()} ≠ P(E) = ${pE.html()}), E and F are <b>dependent</b>.`
      ),
      NUM(
        `<b>Intersection with complement (Prop. 4.1 check).</b> What is P(E ∩ F<sup>c</sup>)?`,
        [{ label: 'P(EF<sup>c</sup>)', answer: pE_Fc }],
        `From the table, P(EF<sup>c</sup>) = ${b}/${N} = <b>${fd(pE_Fc)}</b>.` +
          (indep ? ` By independence, this equals P(E)P(F<sup>c</sup>) = (${pE.html()})(${ONE.sub(pF).html()}) = ${pE_Fc.html()} (Week 5 p.26).` : ` Since they are dependent, this differs from P(E)P(F<sup>c</sup>) = ${pE.mul(ONE.sub(pF)).html()}.`)
      ),
    ];
    return {
      title: 'Independence check · Contingency table',
      statement: `<p>${ctx.intro} Let E = “${ctx.eName}” and F = “${ctx.fName}”. Test from the table counts whether E and F are independent.</p>`,
      viz: tblViz,
      steps,
      solution: `<div class="model">P(E) = ${fd(pE)}, P(F) = ${fd(pF)}, P(E)P(F) = ${fd(prod)}, P(EF) = ${fd(pEF)} ⇒ <b>${indep ? 'INDEPENDENT' : 'DEPENDENT'}</b></div>`,
      data: { scenario: 'table', counts: [[a, b], [c, d]], N, pE, pF, pEF, prod, pEgivenF, pE_Fc, indep },
    };
  }

  function genDiceCardCheck(rng, notes) {
    if (notes) {
      const which = rng.pick(['cards', 'coins']);
      if (which === 'cards') {
        const pE = F(4, 52), pF = F(13, 52), pEF = F(1, 52), prod = pE.mul(pF);
        if (!pEF.eq(prod)) throw new Error('cards check');
        return {
          title: 'Independence · 52 playing cards (Week 5 p.25)',
          statement: '<p>One card is drawn at random from a standard 52-card deck. Let <b>E</b> = the card is an Ace, and <b>F</b> = the card is a Spade. Are E and F independent?</p>',
          viz: { type: 'venn', sets: ['Ace (E)', 'Spade (F)'], regions: { A: '3/52', B: '12/52', AB: '1/52', N: '36/52' }, highlight: ['AB'], caption: '52 cards: Ace and Spade' },
          steps: [
            NUM(`<b>Probabilities.</b> Enter P(E), P(F), and P(EF). ${NUMNOTE}`,
              [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
              'There are 4 Aces, 13 Spades, and 1 Ace of Spades: P(E) = 4/52 = 1/13, P(F) = 13/52 = 1/4, P(EF) = 1/52 (Week 5 p.25).'),
            CH('<b>Decision.</b> Does P(EF) = P(E)P(F) hold?',
              'Yes: (4/52)(13/52) = 1/52 = P(EF) ⇒ E and F are independent',
              ['No: they share a card (Ace of Spades), so they are dependent', 'No: because they are not mutually exclusive, they cannot be independent', 'Conditional probability is needed to decide'],
              'P(EF) = 1/52 = (1/13)(1/4) = P(E)P(F). Knowing the card is a Spade does not change the probability that it is an Ace: 1/13 = 4/52.'),
          ],
          solution: '<div class="model">P(EF) = 1/52 = (4/52)(13/52) = P(E)P(F) ⇒ <b>INDEPENDENT</b> (Week 5 p.25)</div>',
          data: { scenario: 'cards', pE, pF, pEF, prod, indep: true },
        };
      }
      const pE = F(1, 2), pF = F(1, 2), pEF = F(1, 4), prod = pE.mul(pF);
      return {
        title: 'Independence · Two fair coins (Week 5 p.25)',
        statement: '<p>Two fair coins are flipped; the 4 outcomes {(H,H), (H,T), (T,H), (T,T)} are equally likely. Let <b>E</b> = first coin lands heads (H), and <b>F</b> = second coin lands tails (T). Are E and F independent?</p>',
        viz: { type: 'matrix', caption: '4 equally likely outcomes', corner: '1st↓ / 2nd→', rowLabels: ['H (E)', 'T'], colLabels: ['H', 'T (F)'], cells: [['(H,H)', '(H,T)'], ['(T,H)', '(T,T)']], cls: [['', 'hl'], ['', '']] },
        steps: [
          NUM(`<b>Probabilities.</b> Enter P(E), P(F), and P(EF). ${NUMNOTE}`,
            [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
            'E = {(H,H),(H,T)} ⇒ P(E) = 2/4 = 1/2; F = {(H,T),(T,T)} ⇒ P(F) = 2/4 = 1/2; EF = {(H,T)} ⇒ P(EF) = 1/4 (Week 5 p.25).'),
          CH('<b>Decision.</b> Are E and F independent?',
            'Yes: P(EF) = 1/4 = (1/2)(1/2) = P(E)P(F)',
            ['No: they share outcome (H,T), so they are dependent', 'No: P(E) + P(F) = 1, so they are mutually exclusive', 'Cannot be determined'],
            'P(EF) = 1/4 = P(E)P(F) ⇒ independent. Having a nonempty intersection does not contradict independence—in fact, two independent events with positive probability cannot be disjoint!'),
        ],
        solution: '<div class="model">P(EF) = 1/4 = (1/2)(1/2) = P(E)P(F) ⇒ <b>INDEPENDENT</b> (Week 5 p.25)</div>',
        data: { scenario: 'coins', pE, pF, pEF, prod, indep: true },
      };
    }
    // Random two-dice scenario
    const defs = [
      { eText: 'sum of the dice is 7', eFn: (i, j) => i + j === 7, fText: 'first die is 4', fFn: (i) => i === 4 },
      { eText: 'sum of the dice is 7', eFn: (i, j) => i + j === 7, fText: 'first die is even', fFn: (i) => i % 2 === 0 },
      { eText: 'sum of the dice is 8', eFn: (i, j) => i + j === 8, fText: 'first die is 4', fFn: (i) => i === 4 },
      { eText: 'sum of the dice is 6', eFn: (i, j) => i + j === 6, fText: 'first die is 2', fFn: (i) => i === 2 },
      { eText: 'sum of the dice is even', eFn: (i, j) => (i + j) % 2 === 0, fText: 'first die is odd', fFn: (i) => i % 2 === 1 },
      { eText: 'at least one die is 6', eFn: (i, j) => i === 6 || j === 6, fText: 'first die is 6', fFn: (i) => i === 6 },
      { eText: 'first die ≤ 3', eFn: (i) => i <= 3, fText: 'second die ≥ 5', fFn: (_, j) => j >= 5 },
      { eText: 'sum of the dice is 9', eFn: (i, j) => i + j === 9, fText: 'first die ≤ 2', fFn: (i) => i <= 2 },
    ];
    const spec = rng.pick(defs);
    const ePts = [], fPts = [], efPts = [];
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
      const e = spec.eFn(i, j), f = spec.fFn(i, j);
      if (e) ePts.push([i, j]);
      if (f) fPts.push([i, j]);
      if (e && f) efPts.push([i, j]);
    }
    const pE = F(ePts.length, 36), pF = F(fPts.length, 36), pEF = F(efPts.length, 36), prod = pE.mul(pF);
    const indep = pEF.eq(prod);
    const disjoint = efPts.length === 0;
    return {
      title: 'Independence check · Two fair dice',
      statement: `<p>Two fair dice are rolled (36 equally likely outcomes). Let <b>E</b> = “${spec.eText}” and <b>F</b> = “${spec.fText}”. Are E and F independent?</p>`,
      viz: { type: 'dice', highlight: ePts, given: fPts, caption: 'Green = E, blue = F, dark green = EF' },
      steps: [
        NUM(`<b>Probabilities.</b> Count outcomes in the 6×6 grid to find P(E), P(F), and P(EF). ${NUMNOTE}`,
          [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
          `|E| = ${ePts.length} ⇒ P(E) = ${fd(pE)}; |F| = ${fPts.length} ⇒ P(F) = ${fd(pF)}; |EF| = ${efPts.length} ⇒ P(EF) = ${fd(pEF)}.`),
        NUM('<b>Product check.</b> Compute P(E)·P(F).',
          [{ label: 'P(E)·P(F)', answer: prod }],
          `P(E)·P(F) = (${pE.html()})(${pF.html()}) = <b>${fd(prod)}</b>.`),
        CH('<b>Decision.</b> Are E and F independent?',
          indep ? `Yes, they are independent: P(EF) = ${pEF.html()} = P(E)P(F)` : `No, they are dependent: P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()}`,
          [
            indep ? 'No, they are dependent: both dice affect the sum' : 'Yes, they are independent: the two dice are rolled independently',
            disjoint ? 'Yes, they are independent because they are mutually exclusive' : 'No, because their intersection is nonempty',
            'A third event is needed to decide',
          ],
          indep
            ? `Since P(EF) = ${pEF.html()} = P(E)P(F), E and F are <b>independent</b>.`
            : (disjoint ? `EF = ∅ (mutually exclusive!) ⇒ P(EF) = 0 ≠ ${prod.html()}. Disjoint events with positive probability can never be independent!` : `P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()} ⇒ <b>dependent</b>.`),
          { keepOrder: false }
        ),
      ],
      solution: `<div class="model">P(E) = ${pE.html()}, P(F) = ${pF.html()}, P(E)P(F) = ${prod.html()}, P(EF) = ${pEF.html()} ⇒ <b>${indep ? 'INDEPENDENT' : 'DEPENDENT'}</b></div>`,
      data: { scenario: 'dice', eCount: ePts.length, fCount: fPts.length, efCount: efPts.length, pE, pF, pEF, prod, indep, disjoint },
    };
  }

  function genTripleCheck(rng, notes) {
    // notes: Week 5 p.27 (2 dice: E={sum=7}, F={1st=4}, G={2nd=3})
    // random: (a) 2 dice sum=7, 1st=a, 2nd=7-a (pairwise but not mutually independent),
    // (b) 2 coins E={1st H}, F={2nd H}, G={same face} (pairwise but not mutually),
    // (c) 3 coins E={1st H}, F={2nd H}, G={3rd H} (mutually independent)
    const kind = notes ? 'dice7' : rng.pick(['dice7', 'coins-xor', 'coins-indep']);
    let stmt, viz, pE, pF, pG, pEF, pEG, pFG, pEFG, pairwise, mutual, eName, fName, gName;
    if (kind === 'dice7') {
      const a = notes ? 4 : rng.int(1, 6), b = 7 - a;
      eName = 'sum is 7'; fName = `1st die is ${a}`; gName = `2nd die is ${b}`;
      stmt = `<p>Two fair dice are rolled (36 equally likely outcomes). Let <b>E</b> = {sum of the dice is 7}, <b>F</b> = {first die is ${a}}, <b>G</b> = {second die is ${b}}. ${notes ? '<i>(Lecture notes Week 5 p.27)</i>' : ''}</p>`;
      let nE = 0, nF = 0, nG = 0, nEF = 0, nEG = 0, nFG = 0, nEFG = 0;
      const ePts = [], fgPts = [];
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
        const e = i + j === 7, f = i === a, g = j === b;
        if (e) { nE++; ePts.push([i, j]); }
        if (f) nF++;
        if (g) nG++;
        if (e && f) nEF++;
        if (e && g) nEG++;
        if (f && g) { nFG++; fgPts.push([i, j]); }
        if (e && f && g) nEFG++;
      }
      pE = F(nE, 36); pF = F(nF, 36); pG = F(nG, 36);
      pEF = F(nEF, 36); pEG = F(nEG, 36); pFG = F(nFG, 36); pEFG = F(nEFG, 36);
      viz = { type: 'dice', highlight: ePts, given: fgPts, caption: `Green = E (sum 7), blue/dark = FG = {(${a},${b})}` };
    } else if (kind === 'coins-xor') {
      eName = '1st coin heads'; fName = '2nd coin heads'; gName = 'both coins show the same face';
      stmt = '<p>Two fair coins are flipped ({HH, HT, TH, TT}). Let <b>E</b> = {1st coin is heads}, <b>F</b> = {2nd coin is heads}, <b>G</b> = {both coins show the same face (HH or TT)}. Are E, F, G pairwise independent and mutually independent?</p>';
      const S = [[1, 1], [1, 0], [0, 1], [0, 0]];
      const cnt = (fn) => S.filter(fn).length;
      pE = F(cnt(([x]) => x === 1), 4); pF = F(cnt(([, y]) => y === 1), 4); pG = F(cnt(([x, y]) => x === y), 4);
      pEF = F(cnt(([x, y]) => x === 1 && y === 1), 4);
      pEG = F(cnt(([x, y]) => x === 1 && x === y), 4);
      pFG = F(cnt(([x, y]) => y === 1 && x === y), 4);
      pEFG = F(cnt(([x, y]) => x === 1 && y === 1 && x === y), 4);
      viz = { type: 'matrix', caption: 'Two-coin sample space', corner: '1st↓ / 2nd→', rowLabels: ['H (E)', 'T'], colLabels: ['H (F)', 'T'], cells: [['HH (G)', 'HT'], ['TH', 'TT (G)']], cls: [['hl', ''], ['', 'sel']] };
    } else {
      eName = '1st coin heads'; fName = '2nd coin heads'; gName = '3rd coin heads';
      stmt = '<p>Three fair coins are flipped (8 equally likely outcomes). Let <b>E</b> = {1st coin is heads}, <b>F</b> = {2nd coin is heads}, <b>G</b> = {3rd coin is heads}. Are E, F, and G pairwise independent and mutually independent?</p>';
      const S = [];
      for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) S.push([x, y, z]);
      const cnt = (fn) => S.filter(fn).length;
      pE = F(cnt(([x]) => x === 1), 8); pF = F(cnt(([, y]) => y === 1), 8); pG = F(cnt(([,, z]) => z === 1), 8);
      pEF = F(cnt(([x, y]) => x === 1 && y === 1), 8);
      pEG = F(cnt(([x,, z]) => x === 1 && z === 1), 8);
      pFG = F(cnt(([, y, z]) => y === 1 && z === 1), 8);
      pEFG = F(cnt(([x, y, z]) => x === 1 && y === 1 && z === 1), 8);
      viz = { type: 'venn', sets: ['E (1st H)', 'F (2nd H)', 'G (3rd H)'], regions: { A: '1/8', B: '1/8', C: '1/8', AB: '1/8', AC: '1/8', BC: '1/8', ABC: '1/8', N: '1/8' }, highlight: ['ABC'], caption: '8 equally likely outcomes' };
    }
    pairwise = pEF.eq(pE.mul(pF)) && pEG.eq(pE.mul(pG)) && pFG.eq(pF.mul(pG));
    const prod3 = pE.mul(pF).mul(pG);
    mutual = pairwise && pEFG.eq(prod3);
    const pEgivenFG = pEFG.div(pFG);

    const steps = [
      NUM(`<b>Individual probabilities.</b> Compute P(E), P(F), and P(G). ${NUMNOTE}`,
        [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(G)', answer: pG }],
        `P(E) = <b>${pE.html()}</b> (${eName}), P(F) = <b>${pF.html()}</b> (${fName}), P(G) = <b>${pG.html()}</b> (${gName}).`),
      NUM('<b>Pairwise intersections.</b> Find P(EF), P(EG), and P(FG).',
        [{ label: 'P(EF)', answer: pEF }, { label: 'P(EG)', answer: pEG }, { label: 'P(FG)', answer: pFG }],
        `P(EF) = ${pEF.html()} = (${pE.html()})(${pF.html()}), P(EG) = ${pEG.html()} = (${pE.html()})(${pG.html()}), P(FG) = ${pFG.html()} = (${pF.html()})(${pG.html()}). All pairs are <b>pairwise independent</b>!`),
      NUM('<b>Triple check.</b> Compute P(EFG) and P(E)P(F)P(G).',
        [{ label: 'P(EFG)', answer: pEFG }, { label: 'P(E)P(F)P(G)', answer: prod3 }],
        `P(EFG) = <b>${pEFG.html()}</b>; P(E)P(F)P(G) = <b>${prod3.html()}</b>. Also P(E | FG) = ${pEFG.html()}/${pFG.html()} = <b>${pEgivenFG.html()}</b> (compare with P(E) = ${pE.html()}).`),
      CH('<b>Conclusion.</b> Are E, F, and G mutually independent?',
        mutual
          ? `Yes, they are mutually independent: all three pairwise equations and P(EFG) = P(E)P(F)P(G) = ${prod3.html()} hold`
          : `No: they are pairwise independent, but P(EFG) = ${pEFG.html()} ≠ P(E)P(F)P(G) = ${prod3.html()} (not mutually independent)`,
        [
          mutual ? 'No: three events can never be simultaneously independent' : 'Yes: since every pair is independent, all three together are independent',
          'No: they are pairwise dependent as well',
          'Checking P(EFG) alone is sufficient; pairwise checks are unnecessary',
        ],
        mutual
          ? 'All 4 equations in the Week 5 p.28 definition hold ⇒ E, F, G are mutually independent.'
          : `Week 5 p.27–28: Pairwise independence does <b>not</b> imply mutual independence! Given FG, the probability of E becomes P(E|FG) = ${pEgivenFG.html()} ≠ P(E) = ${pE.html()}.`
      ),
    ];
    return {
      title: `Independence of three events · ${kind === 'dice7' ? 'Two dice' : kind === 'coins-xor' ? 'Two coins' : 'Three coins'}`,
      statement: stmt,
      viz,
      steps,
      solution: `<div class="model">Pairwise independent: ${pairwise ? '✓' : '✗'} · P(EFG) = ${pEFG.html()} ${mutual ? '=' : '≠'} P(E)P(F)P(G) = ${prod3.html()} ⇒ <b>${mutual ? 'MUTUALLY INDEPENDENT' : 'PAIRWISE ONLY, NOT MUTUALLY INDEPENDENT'}</b></div>`,
      data: { scenario: 'triple', kind, pE, pF, pG, pEF, pEG, pFG, pEFG, prod3, pEgivenFG, pairwise, mutual },
    };
  }

  PT.registerDrill({
    id: 'indep-check',
    topic: '3.8',
    title: 'Testing independence (table, dice/cards, 3 events)',
    description: 'Check P(EF) = P(E)P(F), verify Prop. 4.1 for complements, and explore pairwise vs. mutual independence (Week 5 p.24–28).',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (Ace & Spade · 2 coins · 2 dice E,F,G)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Scenario',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'table', label: '2×2 contingency table' },
          { value: 'dice', label: 'Cards / dice / coins' },
          { value: 'triple', label: 'Three events (pairwise vs. mutual)' },
        ],
      },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
      if (opts.notes) {
        const sc = want === 'triple' ? 'triple' : want === 'dice' ? 'dice' : want === 'table' ? 'table' : rng.pick(['dice', 'dice', 'triple']);
        if (sc === 'triple') return genTripleCheck(rng, true);
        if (sc === 'table') return genTableCheck(rng);
        return genDiceCardCheck(rng, true);
      }
      const sc = want || rng.pick(['table', 'dice', 'triple']);
      if (sc === 'table') return genTableCheck(rng);
      if (sc === 'dice') return genDiceCardCheck(rng, false);
      return genTripleCheck(rng, false);
    },
    lib: { genTableCheck, genDiceCardCheck, genTripleCheck },
  });

  // ====================================================================================================
  // 2) indep-systems — Series–parallel system reliability
  // ====================================================================================================
  // Independent verification by enumerating all 2^n states
  function enumSystem(topo, ps) {
    const n = ps.length;
    const works = (m) => {
      const bit = (i) => (m >> i) & 1;
      if (topo === 'parallel') { for (let i = 0; i < n; i++) if (bit(i)) return true; return false; }
      if (topo === 'series') { for (let i = 0; i < n; i++) if (!bit(i)) return false; return true; }
      if (topo === 'par-of-ser') {
        const top = bit(0) && bit(1);
        const bot = n === 3 ? bit(2) : (bit(2) && bit(3));
        return !!(top || bot);
      }
      // ser-of-par
      if (n === 3) return !!(bit(0) && (bit(1) || bit(2)));
      return !!((bit(0) || bit(1)) && (bit(2) || bit(3)));
    };
    let tot = ZERO;
    for (let m = 0; m < (1 << n); m++) {
      if (!works(m)) continue;
      let w = ONE;
      for (let i = 0; i < n; i++) w = w.mul(((m >> i) & 1) ? ps[i] : ONE.sub(ps[i]));
      tot = tot.add(w);
    }
    return tot;
  }

  function formulaSystem(topo, ps) {
    const prod = (arr) => arr.reduce((a, b) => a.mul(b), ONE);
    const par = (arr) => ONE.sub(prod(arr.map((p) => ONE.sub(p))));
    if (topo === 'parallel') return { rel: par(ps), allFail: prod(ps.map((p) => ONE.sub(p))) };
    if (topo === 'series') return { rel: prod(ps), anyFail: ONE.sub(prod(ps)) };
    if (topo === 'par-of-ser') {
      const b1 = ps[0].mul(ps[1]);
      const b2 = ps.length === 3 ? ps[2] : ps[2].mul(ps[3]);
      return { b1, b2, rel: ONE.sub(ONE.sub(b1).mul(ONE.sub(b2))) };
    }
    if (ps.length === 3) {
      const b2 = par([ps[1], ps[2]]);
      return { b1: ps[0], b2, rel: ps[0].mul(b2) };
    }
    const b1 = par([ps[0], ps[1]]), b2 = par([ps[2], ps[3]]);
    return { b1, b2, rel: b1.mul(b2) };
  }

  const SYS_PS = ['0.5', '0.6', '0.7', '0.75', '0.8', '0.85', '0.9'];

  function genSystem(rng, opts) {
    opts = opts || {};
    let topo, ps;
    if (opts.notes) {
      topo = 'parallel';
      ps = [F('0.8'), F('0.7'), F('0.5')];
    } else {
      const want = opts.topology && opts.topology !== 'mix' ? opts.topology : null;
      topo = want || rng.pick(['parallel', 'series', 'par-of-ser', 'ser-of-par']);
      const n = topo === 'parallel' || topo === 'series' ? rng.pick([3, 3, 4]) : rng.pick([3, 4]);
      for (let t = 0; t < 200; t++) {
        ps = Array.from({ length: n }, () => F(rng.pick(SYS_PS)));
        const R = formulaSystem(topo, ps);
        if (R.rel.gt(F('0.05')) && R.rel.lt(F('0.999'))) break;
      }
    }
    const R = formulaSystem(topo, ps);
    const check = enumSystem(topo, ps);
    if (!R.rel.eq(check)) throw new Error('system reliability enum mismatch');

    const svgViz = { type: 'html', html: `<div class="viz-cap">Circuit diagram (works if current flows from A to B)</div>${circuitSvg(topo, ps)}` };
    const pList = ps.map((p, i) => `p<sub>${i + 1}</sub> = ${pf(p)}`).join(', ');
    let title, stmt, steps, sol;

    if (topo === 'parallel') {
      title = 'System reliability · Parallel system (Week 5 p.41–42)';
      stmt = `<p>In a <b>parallel system</b> of ${ps.length} independent components (Figure 3.2, Week 5 p.41), the component functioning probabilities are ${pList}. The system functions if at least one component functions.</p>`;
      const qs = ps.map((p) => ONE.sub(p));
      steps = [
        CH('<b>Strategy.</b> How is P(at least one works) easiest to compute in a parallel system?',
          'Via the complement: 1 − P(all components fail) = 1 − Π(1 − p<sub>i</sub>)',
          ['By adding component probabilities: Σ p<sub>i</sub>', 'By multiplying component probabilities: Π p<sub>i</sub>', 'Using 1 − Π p<sub>i</sub>'],
          'Week 5 p.42: Let A<sub>i</sub> = component i functions ⇒ P(system functions) = 1 − P(∩ A<sub>i</sub><sup>c</sup>) = 1 − Π(1 − p<sub>i</sub>) by independence.'),
        NUM(`<b>All components fail.</b> What is P(∩ A<sub>i</sub><sup>c</sup>) = Π(1 − p<sub>i</sub>)? ${NUMNOTE}`,
          [{ label: 'P(all fail)', answer: R.allFail }],
          `Failure probabilities are ${qs.map(pf).join(', ')} ⇒ product = ${qs.map(pf).join(' × ')} = <b>${fd(R.allFail)}</b>.`),
        NUM('<b>System reliability.</b> What is P(system functions) = 1 − P(all fail)?',
          [{ label: 'P(functions)', answer: R.rel }],
          `1 − ${pf(R.allFail)} = <b>${fd(R.rel)}</b>. Parallel redundancy raises reliability above every individual component.`),
      ];
      sol = `<div class="model">P(functions) = 1 − ${qs.map(pf).join('·')} = 1 − ${pf(R.allFail)} = <b>${fd(R.rel)}</b></div>`;
    } else if (topo === 'series') {
      title = 'System reliability · Series system (not in the lecture notes)';
      stmt = `<p>${ps.length} independent components are connected in <b>series</b> (${pList}). For current to flow from A to B, <b>all components</b> must function simultaneously. <i>(Series systems are not shown separately in the lecture notes; this follows directly from independence.)</i></p>`;
      steps = [
        CH('<b>Functioning condition.</b> When does a series system function?',
          'When all components function: P(∩ A<sub>i</sub>) = Π p<sub>i</sub>',
          ['When at least one component functions: 1 − Π(1 − p<sub>i</sub>)', 'When more than half of the components function', 'With the average probability (Σ p<sub>i</sub>)/n'],
          'Since the components are independent, the probability that all function simultaneously is Π p<sub>i</sub>.'),
        NUM(`<b>System reliability.</b> Compute P(system functions) and P(system fails). ${NUMNOTE}`,
          [{ label: 'P(functions)', answer: R.rel }, { label: 'P(fails)', answer: R.anyFail }],
          `P(functions) = ${ps.map(pf).join(' × ')} = <b>${fd(R.rel)}</b>; P(fails) = 1 − ${pf(R.rel)} = <b>${fd(R.anyFail)}</b>. In series, system reliability is lower than even the weakest component.`),
      ];
      sol = `<div class="model">P(functions) = ${ps.map(pf).join('·')} = <b>${fd(R.rel)}</b></div>`;
    } else if (topo === 'par-of-ser') {
      const b2Txt = ps.length === 3 ? 'bottom branch (single C<sub>3</sub>)' : 'bottom branch (C<sub>3</sub> — C<sub>4</sub> in series)';
      title = 'System reliability · Hybrid (parallel of two series branches, not in the lecture notes)';
      stmt = `<p>In the hybrid system shown, two branches are connected in <b>parallel</b>: the top branch has <b>C<sub>1</sub> and C<sub>2</sub> in series</b>, and the ${b2Txt}. Components are independent: ${pList}.</p>`;
      steps = [
        NUM(`<b>Sub-branches.</b> First compute the top-branch reliability P(M<sub>1</sub>) and bottom-branch reliability P(M<sub>2</sub>). ${NUMNOTE}`,
          [{ label: 'P(M<sub>1</sub>)', answer: R.b1 }, { label: 'P(M<sub>2</sub>)', answer: R.b2 }],
          `Top branch (series): P(M<sub>1</sub>) = ${pf(ps[0])}·${pf(ps[1])} = <b>${fd(R.b1)}</b>.<br>Bottom branch: P(M<sub>2</sub>) = ${ps.length === 3 ? pf(ps[2]) : `${pf(ps[2])}·${pf(ps[3])}`} = <b>${fd(R.b2)}</b>.`),
        NUM('<b>Overall system.</b> M<sub>1</sub> and M<sub>2</sub> are independent and in parallel. What is P(system functions) = 1 − (1 − P(M<sub>1</sub>))(1 − P(M<sub>2</sub>))?',
          [{ label: 'P(functions)', answer: R.rel }],
          `1 − (1 − ${pf(R.b1)})(1 − ${pf(R.b2)}) = 1 − (${pf(ONE.sub(R.b1))})(${pf(ONE.sub(R.b2))}) = <b>${fd(R.rel)}</b>.`),
      ];
      sol = `<div class="model">P(M<sub>1</sub>) = ${pf(R.b1)}, P(M<sub>2</sub>) = ${pf(R.b2)} ⇒ P(functions) = 1 − (1−${pf(R.b1)})(1−${pf(R.b2)}) = <b>${fd(R.rel)}</b></div>`;
    } else {
      const b1Txt = ps.length === 3 ? 'single component C<sub>1</sub>' : 'parallel block (C<sub>1</sub> || C<sub>2</sub>)';
      const b2Txt = ps.length === 3 ? 'parallel block (C<sub>2</sub> || C<sub>3</sub>)' : 'parallel block (C<sub>3</sub> || C<sub>4</sub>)';
      title = 'System reliability · Hybrid (series of parallel blocks, not in the lecture notes)';
      stmt = `<p>In the hybrid system shown, ${b1Txt} and ${b2Txt} are connected in <b>series</b>. Components are independent: ${pList}.</p>`;
      steps = [
        NUM(`<b>Sub-blocks.</b> What are the individual functioning probabilities P(M<sub>1</sub>) and P(M<sub>2</sub>) of the two blocks? ${NUMNOTE}`,
          [{ label: 'P(M<sub>1</sub>)', answer: R.b1 }, { label: 'P(M<sub>2</sub>)', answer: R.b2 }],
          (ps.length === 3
            ? `M<sub>1</sub> is a single component: <b>${fd(R.b1)}</b>.<br>M<sub>2</sub> is parallel: 1 − (1−${pf(ps[1])})(1−${pf(ps[2])}) = <b>${fd(R.b2)}</b>.`
            : `M<sub>1</sub> is parallel: 1 − (1−${pf(ps[0])})(1−${pf(ps[1])}) = <b>${fd(R.b1)}</b>.<br>M<sub>2</sub> is parallel: 1 − (1−${pf(ps[2])})(1−${pf(ps[3])}) = <b>${fd(R.b2)}</b>.`)),
        NUM('<b>Overall system.</b> Since the two blocks are in series, what is P(system functions) = P(M<sub>1</sub>)·P(M<sub>2</sub>)?',
          [{ label: 'P(functions)', answer: R.rel }],
          `P(functions) = (${pf(R.b1)})(${pf(R.b2)}) = <b>${fd(R.rel)}</b>.`),
      ];
      sol = `<div class="model">P(M<sub>1</sub>) = ${pf(R.b1)}, P(M<sub>2</sub>) = ${pf(R.b2)} ⇒ P(functions) = ${pf(R.b1)}·${pf(R.b2)} = <b>${fd(R.rel)}</b></div>`;
    }
    return { title, statement: stmt, viz: svgViz, steps, solution: sol, data: { topo, ps, R, rel: R.rel } };
  }

  PT.registerDrill({
    id: 'indep-systems',
    topic: '3.8',
    title: 'Series–parallel system reliability',
    description: 'Functioning probability of parallel (Week 5 p.41–42), series, and hybrid series–parallel circuits with independent components.',
    options: [
      { key: 'notes', label: 'Use lecture notes parallel system (Week 5 p.41–42, 3 components)', type: 'checkbox', default: false },
      {
        key: 'topology',
        label: 'Circuit topology',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'parallel', label: 'Parallel (Week 5 p.41–42)' },
          { value: 'series', label: 'Series (not in the lecture notes)' },
          { value: 'par-of-ser', label: 'Parallel of two series branches' },
          { value: 'ser-of-par', label: 'Series of parallel blocks' },
        ],
      },
    ],
    generate: genSystem,
    lib: { enumSystem, formulaSystem, circuitSvg },
  });

  // ====================================================================================================
  // 3) indep-trials — Independent trials (at least one, before, points, gambler, channel)
  // ====================================================================================================
  // Problem of points: two independent methods — closed sum and recursive DP
  function pointsFormula(n, m, p) {
    p = F(p);
    const q = ONE.sub(p), tot = m + n - 1;
    let s = ZERO;
    for (let k = n; k <= tot; k++) s = s.add(F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)));
    return s;
  }
  function pointsDP(n, m, p) {
    p = F(p);
    const q = ONE.sub(p), memo = {};
    const go = (a, b) => {
      if (a === 0) return ONE;
      if (b === 0) return ZERO;
      const k = a + ',' + b;
      if (memo[k]) return memo[k];
      return (memo[k] = p.mul(go(a - 1, b)).add(q.mul(go(a, b - 1))));
    };
    return go(n, m);
  }

  // Gambler's ruin: Eq. (4.5) and independent exact-Frac linear system solver (Gaussian elimination)
  function gamblerFormula(i, N, p) {
    p = F(p);
    if (p.eq(F(1, 2))) return F(i, N);
    const r = ONE.sub(p).div(p);
    return ONE.sub(powF(r, i)).div(ONE.sub(powF(r, N)));
  }
  function gamblerLinear(i, N, p) {
    p = F(p);
    const q = ONE.sub(p), m = N - 1;
    // Unknowns P_1 .. P_{N-1}: P_k - p P_{k+1} - q P_{k-1} = 0, P_0=0, P_N=1
    const A = Array.from({ length: m }, (_, row) => {
      const k = row + 1, arr = Array(m + 1).fill(ZERO);
      arr[row] = ONE;
      if (k > 1) arr[row - 1] = q.neg();
      if (k < m) arr[row + 1] = p.neg();
      if (k === m) arr[m] = p; // p * P_N = p
      return arr;
    });
    for (let c = 0; c < m; c++) {
      const piv = A[c][c];
      for (let j = c; j <= m; j++) A[c][j] = A[c][j].div(piv);
      for (let r = 0; r < m; r++) {
        if (r === c || A[r][c].isZero()) continue;
        const f = A[r][c];
        for (let j = c; j <= m; j++) A[r][j] = A[r][j].sub(f.mul(A[c][j]));
      }
    }
    return A[i - 1][m];
  }

  function genAtLeastOne(rng, notes) {
    const n = notes ? 4 : rng.int(3, 5);
    const p = notes ? F('0.2') : F(rng.pick(['1/4', '1/5', '1/3', '0.2', '0.3', '0.4', '1/6']));
    const q = ONE.sub(p);
    const k = notes ? 2 : rng.int(1, n - 1);
    const pNone = powF(q, n);
    const pAtLeast1 = ONE.sub(pNone);
    const pExactK = F(C.C(n, k)).mul(powF(p, k)).mul(powF(q, n - k));
    // Independent enumeration (2^n)
    let eNone = ZERO, eAt1 = ZERO, eK = ZERO;
    for (let mask = 0; mask < (1 << n); mask++) {
      let s = 0, w = ONE;
      for (let b = 0; b < n; b++) {
        if ((mask >> b) & 1) { s++; w = w.mul(p); } else w = w.mul(q);
      }
      if (s === 0) eNone = eNone.add(w);
      if (s >= 1) eAt1 = eAt1.add(w);
      if (s === k) eK = eK.add(w);
    }
    if (!pNone.eq(eNone) || !pAtLeast1.eq(eAt1) || !pExactK.eq(eK)) throw new Error('at-least-one enum mismatch');

    const dist = Array.from({ length: n + 1 }, (_, j) => F(C.C(n, j)).mul(powF(p, j)).mul(powF(q, n - j)).toNumber());
    const viz = { type: 'bars', labels: dist.map((_, j) => `${j}`), values: dist, highlight: Array.from({ length: n }, (_, j) => j + 1), decimals: 3, caption: `Number of successes in n = ${n} trials (green = at least 1)` };
    return {
      title: 'Independent trials · At least one & exactly k successes (Week 5 p.32–35)',
      statement: `<p>In a sequence of independent trials, each trial succeeds with probability <b>p = ${pf(p)}</b> and fails with probability <b>1 − p = ${pf(q)}</b>. Consider the first <b>n = ${n}</b> trials.</p>`,
      viz,
      steps: [
        NUM(`<b>No successes.</b> What is the probability (1 − p)<sup>${n}</sup> that all ${n} trials fail? ${NUMNOTE}`,
          [{ label: 'P(no successes)', answer: pNone }],
          `By independence, P(E<sub>1</sub>⋯E<sub>${n}</sub>) = (${pf(q)})<sup>${n}</sup> = <b>${fd(pNone)}</b> (Week 5 p.33).`),
        NUM('<b>At least one success.</b> What is the probability 1 − (1 − p)<sup>n</sup> of at least 1 success in n trials?',
          [{ label: 'P(at least 1)', answer: pAtLeast1 }],
          `1 − ${pf(pNone)} = <b>${fd(pAtLeast1)}</b>. Watch out: writing n·p = ${pf(p.mul(n))} is wrong!`),
        NUM(`<b>Exactly ${k} successes.</b> What is the probability C(${n},${k}) p<sup>${k}</sup>(1−p)<sup>${n - k}</sup> of exactly k = ${k} successes in ${n} trials?`,
          [{ label: `P(exactly ${k})`, answer: pExactK }],
          `There are C(${n},${k}) = ${C.C(n, k)} orderings, each with probability (${pf(p)})<sup>${k}</sup>(${pf(q)})<sup>${n - k}</sup> ⇒ <b>${fd(pExactK)}</b> (Week 5 p.34).`),
        CH('<b>Infinite trials (Week 5 p.35).</b> If the trials continue indefinitely, what is the probability that <i>all</i> trials succeed?',
          '0 (because for p < 1, lim<sub>n→∞</sub> p<sup>n</sup> = 0)',
          ['p (equal to the first trial\'s probability)', '1 − p', 'Undefined, cannot be computed'],
          'By continuity of probability, P(∩<sub>i=1..∞</sub> success<sub>i</sub>) = lim<sub>n→∞</sub> p<sup>n</sup> = 0 when p < 1 (and 1 when p = 1).'),
      ],
      solution: `<div class="model">P(≥1) = 1 − (${pf(q)})<sup>${n}</sup> = <b>${fd(pAtLeast1)}</b> · P(exactly ${k}) = <b>${fd(pExactK)}</b></div>`,
      data: { scenario: 'at-least-one', n, p, k, pNone, pAtLeast1, pExactK },
    };
  }

  const DICE_WAYS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
  function genBefore(rng, notes) {
    let s1, s2;
    if (notes) { s1 = 5; s2 = 7; }
    else {
      const sums = [3, 4, 5, 6, 7, 8, 9, 10, 11];
      do { s1 = rng.pick(sums); s2 = rng.pick(sums); } while (s1 === s2 || DICE_WAYS[s1] === DICE_WAYS[s2]);
    }
    const pE = F(DICE_WAYS[s1], 36), pF = F(DICE_WAYS[s2], 36), pNeither = ONE.sub(pE).sub(pF);
    const ans = pE.div(pE.add(pF));
    // Independent check: geometric series sum pE / (1 - pNeither)
    const geo = pE.div(ONE.sub(pNeither));
    if (!ans.eq(geo)) throw new Error('before geo mismatch');

    const ePts = [], fPts = [];
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
      if (i + j === s1) ePts.push([i, j]);
      if (i + j === s2) fPts.push([i, j]);
    }
    return {
      title: `First to occur · Sum ${s1} before ${s2} on two dice (Week 5 p.43–45)`,
      statement: `<p>Two fair dice are rolled independently over and over. What is the probability that a sum of <b>${s1}</b> (event E) occurs <b>before</b> a sum of <b>${s2}</b> (event F)?${notes ? ' <i>(Lecture notes Week 5 p.43–45)</i>' : ''}</p>`,
      viz: { type: 'dice', highlight: ePts, given: fPts, caption: `Green = sum ${s1} (${DICE_WAYS[s1]}/36), blue = sum ${s2} (${DICE_WAYS[s2]}/36)` },
      steps: [
        NUM(`<b>Single-roll probabilities.</b> On a single roll, find P(E) = P(sum ${s1}), P(F) = P(sum ${s2}), and P(neither E nor F). ${NUMNOTE}`,
          [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(neither E nor F)', answer: pNeither }],
          `P(E) = ${DICE_WAYS[s1]}/36 = <b>${pE.html()}</b>, P(F) = ${DICE_WAYS[s2]}/36 = <b>${pF.html()}</b>. E and F are disjoint ⇒ P(neither E nor F) = 1 − ${DICE_WAYS[s1] + DICE_WAYS[s2]}/36 = <b>${pNeither.html()}</b>.`),
        NUM(`<b>Geometric series / shortcut.</b> What is P(E before F) = P(E) / [P(E) + P(F)]?`,
          [{ label: `P(${s1} before ${s2})`, answer: ans }],
          `Σ<sub>n=1..∞</sub> (${pNeither.html()})<sup>n−1</sup>·(${pE.html()}) = (${pE.html()}) / (1 − ${pNeither.html()}) = ${DICE_WAYS[s1]}/${DICE_WAYS[s1] + DICE_WAYS[s2]} = <b>${fd(ans)}</b> (Week 5 p.44–45).`),
      ],
      solution: `<div class="model">P(${s1} before ${s2}) = P(E)/[P(E)+P(F)] = (${pE.html()})/(${pE.add(pF).html()}) = <b>${fd(ans)}</b></div>`,
      data: { scenario: 'before', s1, s2, pE, pF, pNeither, ans },
    };
  }

  function genPoints(rng, notes) {
    const n = notes ? 2 : rng.pick([2, 3]);
    const m = notes ? 3 : rng.pick([2, 3]);
    const p = notes ? F(1, 2) : F(rng.pick(['1/2', '1/3', '2/3', '2/5', '3/5', '1/4', '3/4']));
    const q = ONE.sub(p), tot = m + n - 1;
    const ans = pointsFormula(n, m, p);
    const dp = pointsDP(n, m, p);
    if (!ans.eq(dp)) throw new Error('points DP mismatch');

    const terms = [];
    for (let k = n; k <= tot; k++) terms.push({ k, v: F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)) });
    const dist = Array.from({ length: tot + 1 }, (_, k) => F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)).toNumber());
    const viz = { type: 'bars', labels: dist.map((_, k) => `${k}`), values: dist, highlight: terms.map((t) => t.k), decimals: 3, caption: `Successes in ${tot} trials (green: k ≥ ${n} ⇒ A wins)` };
    return {
      title: 'Problem of Points (Week 5 p.46–48)',
      statement: `<p>A and B play independent rounds: in each round, A wins 1 point with probability <b>p = ${pf(p)}</b> and B wins 1 point with probability <b>1 − p = ${pf(q)}</b>. Play is interrupted when A still needs <b>n = ${n}</b> points and B still needs <b>m = ${m}</b> points to win. What is the probability P<sub>${n},${m}</sub> that A wins?</p>`,
      viz,
      steps: [
        NUM('<b>Maximum number of rounds.</b> After at most how many more rounds (m + n − 1) is the game guaranteed to end?',
          [{ label: 'm + n − 1', answer: F(tot) }],
          `${m} + ${n} − 1 = <b>${tot}</b> rounds. Getting at least ${n} successes in these ${tot} rounds ⇔ at most ${m - 1} failures ⇒ A wins (Week 5 p.47).`,
          { hint: 'At most how many rounds are needed before one player must reach their target with no ties?' }),
        NUM(`<b>Probability A wins.</b> Compute P<sub>${n},${m}</sub> = Σ<sub>k=${n}..${tot}</sub> C(${tot}, k) p<sup>k</sup>(1−p)<sup>${tot}−k</sup>. ${NUMNOTE}`,
          [{ label: `P(${n},${m})`, answer: ans }],
          terms.map((t) => `k=${t.k}: C(${tot},${t.k})(${pf(p)})<sup>${t.k}</sup>(${pf(q)})<sup>${tot - t.k}</sup> = ${t.v.html()}`).join('<br>') + `<br>Total: P<sub>${n},${m}</sub> = <b>${fd(ans)}</b>.`),
      ],
      solution: `<div class="model">P<sub>${n},${m}</sub> = Σ<sub>k=${n}..${tot}</sub> C(${tot},k)(${pf(p)})<sup>k</sup>(${pf(q)})<sup>${tot}−k</sup> = <b>${fd(ans)}</b></div>`,
      data: { scenario: 'points', n, m, p, tot, ans },
    };
  }

  function genGambler(rng, notes) {
    let i, B, N, p;
    if (notes) {
      i = 5; B = 10; N = 15; p = F('0.6');
    } else {
      N = rng.int(4, 7);
      i = rng.int(1, N - 1);
      B = N - i;
      p = F(rng.pick(['1/2', '1/3', '2/3', '2/5', '3/5']));
    }
    const q = ONE.sub(p), r = q.div(p);
    const ans = gamblerFormula(i, N, p);
    const lin = gamblerLinear(i, N, p);
    if (!ans.eq(lin)) throw new Error('gambler linear mismatch');
    const fair = F(i, N);

    const vals = Array.from({ length: N + 1 }, (_, k) => (k === 0 ? 0 : k === N ? 1 : gamblerFormula(k, N, p).toNumber()));
    const viz = { type: 'bars', labels: vals.map((_, k) => `${k}`), values: vals, highlight: [i], decimals: 3, caption: `P_k vs. starting fortune k (N = ${N}, p = ${pf(p)})` };
    const steps = [
      NUM('<b>Total capital and ratio.</b> Compute the total fortune N = i + B and the ratio q/p.',
        [{ label: 'N', answer: F(N) }, { label: 'q / p', answer: r }],
        `N = ${i} + ${B} = <b>${N}</b> (careful: not B = ${B}!). q = 1 − ${pf(p)} = ${pf(q)} ⇒ q/p = <b>${r.html()}</b>.`),
      NUM(`<b>Fair-game comparison.</b> If the coin were fair (p = 1/2), what would A's winning probability i/N be? ${NUMNOTE}`,
        [{ label: 'P<sub>i</sub> (fair)', answer: fair }],
        `When p = 1/2, P<sub>${i}</sub> = ${i}/${N} = <b>${fd(fair)}</b> (Eq. 4.5, Week 5 p.55).`),
      NUM(
        p.eq(F(1, 2))
          ? `<b>Given coin (p = 1/2).</b> Since the coin is already fair here, what is P<sub>${i}</sub>?`
          : `<b>P<sub>${i}</sub> by Eq. (4.5).</b> For p = ${pf(p)}, compute [1 − (q/p)<sup>${i}</sup>] / [1 − (q/p)<sup>${N}</sup>].${notes ? ' (Lecture notes write ≈ 0.87; enter 4 decimals or the exact fraction.)' : ''}`,
        [{ label: `P(${i})`, answer: ans }],
        p.eq(F(1, 2))
          ? `p = 1/2 ⇒ P<sub>${i}</sub> = ${i}/${N} = <b>${fd(ans)}</b>.`
          : `[1 − (${r.html()})<sup>${i}</sup>] / [1 − (${r.html()})<sup>${N}</sup>] = <b>${fd(ans)}</b>${notes ? ' (Week 5 p.56: ≈ .87)' : ''}.`
      ),
    ];
    return {
      title: `Gambler's Ruin${notes ? ' (Week 5 p.56)' : ''}`,
      statement: `<p>Players A and B start with <b>${i} units</b> and <b>${B} units</b> of money, respectively, and bet on independent coin flips. On each heads (probability <b>p = ${pf(p)}</b>), A wins 1 unit from B; on each tails (q = ${pf(q)}), A gives 1 unit to B. Play continues until one player is ruined. What is the probability P<sub>${i}</sub> that A wins all the money?</p>`,
      viz,
      steps,
      solution: `<div class="model">N = ${N}, q/p = ${r.html()} ⇒ P<sub>${i}</sub> = <b>${fd(ans)}</b> (if fair: ${fd(fair)})</div>`,
      data: { scenario: 'gambler', i, B, N, p, q, r, fair, ans },
    };
  }

  function genChannel(rng, notes) {
    const p = notes ? F('0.4') : F(rng.pick(['0.3', '0.4', '0.5', '0.6']));
    const e0 = notes ? F('0.1') : F(rng.pick(['0.1', '0.2']));
    const e1 = notes ? F('0.2') : F(rng.pick(['0.1', '0.2', '0.3']));
    const pCorr = ONE.sub(e1).mul(ONE.sub(p)).add(ONE.sub(e0).mul(p));
    const p1011 = powF(ONE.sub(e1), 3).mul(ONE.sub(e0));
    const pMaj0 = powF(ONE.sub(e0), 3).add(F(3).mul(powF(ONE.sub(e0), 2)).mul(e0));
    const num101 = powF(e0, 2).mul(ONE.sub(e0)).mul(p);
    const den101 = num101.add(powF(ONE.sub(e1), 2).mul(e1).mul(ONE.sub(p)));
    const p0given101 = num101.div(den101);

    // Independent verification: full enumeration of 2 × 8 = 16 states in the 3-bit repetition scheme
    let eMaj0 = ZERO, e0_101 = ZERO, eAll_101 = ZERO;
    for (let sent = 0; sent <= 1; sent++) {
      const ps = sent === 0 ? p : ONE.sub(p);
      const err = sent === 0 ? e0 : e1;
      for (let m = 0; m < 8; m++) {
        const bits = [(m >> 2) & 1, (m >> 1) & 1, m & 1];
        let cond = ONE;
        bits.forEach((b) => { cond = cond.mul(b === sent ? ONE.sub(err) : err); });
        const zeros = bits.filter((b) => b === 0).length;
        if (sent === 0 && zeros >= 2) eMaj0 = eMaj0.add(cond);
        if (bits[0] === 1 && bits[1] === 0 && bits[2] === 1) {
          eAll_101 = eAll_101.add(ps.mul(cond));
          if (sent === 0) e0_101 = e0_101.add(ps.mul(cond));
        }
      }
    }
    if (!pMaj0.eq(eMaj0) || !p0given101.eq(e0_101.div(eAll_101))) throw new Error('channel enum mismatch');

    const viz = {
      type: 'tree',
      caption: 'Single-symbol channel (Sᶜ=0, S=1)',
      nodes: [
        { id: 'r', parent: null, label: 'Source' },
        { id: 's0', parent: 'r', label: 'Send 0', edge: pf(p) },
        { id: 's1', parent: 'r', label: 'Send 1', edge: pf(ONE.sub(p)) },
        { id: 'r00', parent: 's0', label: 'Recv 0 ✓', edge: pf(ONE.sub(e0)), hl: true, leaf: pf(p.mul(ONE.sub(e0))) },
        { id: 'r01', parent: 's0', label: '1 (error)', edge: pf(e0), dim: true },
        { id: 'r10', parent: 's1', label: '0 (error)', edge: pf(e1), dim: true },
        { id: 'r11', parent: 's1', label: 'Recv 1 ✓', edge: pf(ONE.sub(e1)), hl: true, leaf: pf(ONE.sub(p).mul(ONE.sub(e1))) },
      ],
    };
    return {
      title: 'Noisy binary communication channel (Week 5 p.36–40)',
      statement: `<p>In a binary communication channel, a source sends <b>0</b> with probability <b>p = ${pf(p)}</b> and <b>1</b> with probability <b>1 − p = ${pf(ONE.sub(p))}</b>. Error probabilities are: 0 is mistakenly received as 1 with probability <b>ε<sub>0</sub> = ${pf(e0)}</b>, and 1 is mistakenly received as 0 with probability <b>ε<sub>1</sub> = ${pf(e1)}</b>. Errors on different bits are independent.${notes ? ' <i>(Formulas in Week 5 p.36–40; these numerical values are not in the lecture notes)</i>' : ''}</p>`,
      viz,
      steps: [
        NUM(`<b>(a) Correct single-symbol reception.</b> What is P(correctly received) = (1 − ε<sub>1</sub>)(1 − p) + (1 − ε<sub>0</sub>)p? ${NUMNOTE}`,
          [{ label: 'P(correct)', answer: pCorr }],
          `(${pf(ONE.sub(e1))})(${pf(ONE.sub(p))}) + (${pf(ONE.sub(e0))})(${pf(p)}) = <b>${fd(pCorr)}</b> (Week 5 p.36).`),
        NUM('<b>(b) Sequence 1011.</b> If 1011 is sent, what is the probability (1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>) that 1011 is received?',
          [{ label: 'P(1011|1011)', answer: p1011 }],
          `Three 1s and one 0 must be received without error: (${pf(ONE.sub(e1))})<sup>3</sup>(${pf(ONE.sub(e0))}) = <b>${fd(p1011)}</b> (Week 5 p.38).`),
        NUM('<b>(c) 3-bit repetition + majority decoding.</b> 0 is encoded as 000; if at least two 0s are received, it is decoded as 0. What is P(decoded 0 | 0 sent)?',
          [{ label: 'P(E | S<sup>c</sup>)', answer: pMaj0 }],
          `(1−ε<sub>0</sub>)<sup>3</sup> + 3(1−ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub> = (${pf(ONE.sub(e0))})<sup>2</sup>(${pf(ONE.sub(e0).add(e0.mul(3)))}) = <b>${fd(pMaj0)}</b> (Week 5 p.39).`),
        NUM('<b>(d) Bayes + conditional independence.</b> In the 3-bit repetition scheme, given that <b>101</b> is received, what is the probability P(S<sup>c</sup> | 101) that 0 (000) was sent?',
          [{ label: 'P(0 sent | 101)', answer: p0given101 }],
          `Numerator: ε<sub>0</sub><sup>2</sup>(1−ε<sub>0</sub>)p = ${pf(num101)}. Denominator: ${pf(num101)} + (1−ε<sub>1</sub>)<sup>2</sup>ε<sub>1</sub>(1−p) = ${pf(den101)} ⇒ <b>${fd(p0given101)}</b> (Week 5 p.40).`),
      ],
      solution: `<div class="model">(a) ${fd(pCorr)} · (b) ${fd(p1011)} · (c) ${fd(pMaj0)} · (d) ${fd(p0given101)}</div>`,
      data: { scenario: 'channel', p, e0, e1, pCorr, p1011, pMaj0, p0given101 },
    };
  }

  PT.registerDrill({
    id: 'indep-trials',
    topic: '3.8',
    title: 'Independent trials (at least one, 5 before 7, points, gambler, channel)',
    description: 'At least 1 success, P(E before F), Problem of Points, Gambler\'s Ruin, and noisy binary channel (Week 5 p.32–56).',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (5 before 7 · Gambler A=5, B=10 · channel)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Scenario',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'at-least-one', label: 'At least one & exactly k successes' },
          { value: 'before', label: 'First to occur (5 before 7)' },
          { value: 'points', label: 'Problem of Points' },
          { value: 'gambler', label: "Gambler's Ruin" },
          { value: 'channel', label: 'Noisy binary channel' },
        ],
      },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
      const sc = want || rng.pick(['at-least-one', 'before', 'points', 'gambler', 'channel']);
      if (sc === 'at-least-one') return genAtLeastOne(rng, !!opts.notes);
      if (sc === 'before') return genBefore(rng, !!opts.notes);
      if (sc === 'points') return genPoints(rng, !!opts.notes);
      if (sc === 'gambler') return genGambler(rng, !!opts.notes);
      return genChannel(rng, !!opts.notes);
    },
    lib: { powF, pointsFormula, pointsDP, gamblerFormula, gamblerLinear },
  });
})();
