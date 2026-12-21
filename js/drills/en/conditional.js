/* English translation of ../conditional.js — keep logic in sync */
/* Chapter 3 · Conditional probability — problem generators (Week 3–5).
   Topics / lecture note pages (PDF page no.):
     3.1 cond-prob-table  — two-way contingency table: P(X|Y) = P(XY)/P(Y), P(Y|X), marginals, P(X|Y) ≠ P(Y|X).
                            Lecture notes example: M/E table 460·40·140·260, P(M|E) = 460/600 = 23/30 (Week 3 p.44; Week 4 p.14).
     3.1 cond-prob-dice   — reduced sample space: two dice (first die 3 ⇒ sum 8 → 1/6; Week 3 p.38), two/three coins
                            (first flip heads ⇒ both heads 1/2; at least one head ⇒ 1/3; Week 3 p.47), weighted die (evens k times
                            more likely than odds; B = perfect square, A = {4,5,6} → 2/5; Week 3 p.41–43), Joe's key (40%/40%; not in left ⇒ right 2/3; Week 3 p.45–46).
     3.2 multiplication-rule — P(E1E2…En) = P(E1)P(E2|E1)…P(En|E1…En−1) (Week 3 p.48–53; Week 4 p.19–24):
                            without replacement (8R 4W → 14/33), weighted draw (weights r / w), Celine P(CA) = P(C)P(A|C) = 1/3,
                            52 cards 4 hands of 13: exactly 1 ace in each hand = 2197/20825 (Week 4 p.24).
     3.3 total-probability — P(E) = Σ P(E|Fi)P(Fi), {Fi} partition (Week 3 p.54–56; Week 5 p.19): insurance (.3/.7; .4/.2 → 0.26), flashlight (.2/.3/.5; .7/.4/.3 → 0.41).
   Independent Events is NOT used; no step or solution relies on independence. */
(function () {
  'use strict';
  const PT = window.PT;
  const C = PT.comb;
  const fr = (n, d) => new PT.Frac(n, d === undefined ? 1 : d);
  const F = (a, b) => (b === undefined ? PT.F(a) : fr(a, b));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const sh = (f) => f.show(4); // "23/30 (≈0.7667)"
  const nd = (n, d, f) => (f.html() === `${n}/${d}` ? sh(f) : `${n}/${d} = ${sh(f)}`);
  const d4 = (f) => f.dec(4);
  const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆'];
  const fld = (label, answer) => ({ label, answer });
  const NUMNOTE = '<p class="muted">Enter probabilities as a <b>fraction</b> (e.g., 23/30) or to <b>4 decimal places</b> (e.g., 0.7667).</p>';

  const NUM = (prompt, fields, explain, extra) => Object.assign({ kind: 'number', prompt, fields, explain }, extra || {});
  const CH = (prompt, right, wrongs, explain, extra) => {
    const all = [right].concat(wrongs);
    if (new Set(all).size !== all.length) throw new Error('duplicate options: ' + all.join(' | '));
    return Object.assign({ kind: 'choice', prompt, options: all.map((h, i) => ({ html: h, correct: i === 0 })), explain }, extra || {});
  };

  /* ====================================================================================================
     3.1 · cond-prob-table
     ==================================================================================================== */
  const TCTX = [
    { id: 'gender-emp', intro: 'College-graduate adults in a small town are classified by gender and employment status.',
      rowName: 'gender', colName: 'employment status',
      rows: [{ n: 'Male', s: 'M' }, { n: 'Female', s: 'F' }], cols: [{ n: 'Employed', s: 'E' }, { n: 'Unemployed', s: 'U' }] },
    { id: 'dept-class', intro: 'Students in an engineering faculty are classified by department and class year.',
      rowName: 'department', colName: 'class year',
      rows: [{ n: 'Industrial', s: 'I' }, { n: 'Mechanical', s: 'M' }, { n: 'Electrical', s: 'E' }],
      cols: [{ n: '3rd year', s: 'Y<sub>3</sub>' }, { n: '4th year', s: 'Y<sub>4</sub>' }] },
    { id: 'campus', intro: 'Students surveyed on a campus are classified by degree level and mode of commute.',
      rowName: 'degree level', colName: 'commute',
      rows: [{ n: 'Undergraduate', s: 'U' }, { n: 'Graduate', s: 'G' }],
      cols: [{ n: 'Bus', s: 'B' }, { n: 'Subway', s: 'T' }, { n: 'Walking', s: 'W' }] },
    { id: 'exam', intro: 'Students in a course are classified by section and exam outcome.',
      rowName: 'section', colName: 'outcome',
      rows: [{ n: 'Morning section', s: 'M' }, { n: 'Evening section', s: 'E' }, { n: 'Online section', s: 'R' }],
      cols: [{ n: 'Passed', s: 'P' }, { n: 'Failed', s: 'F' }, { n: 'Resit', s: 'R<sub>e</sub>' }] },
  ];

  function tableMetrics(T) {
    const { counts, X, Y } = T;
    const rowTot = counts.map(sum);
    const colTot = counts[0].map((_, j) => sum(counts.map((row) => row[j])));
    const N = sum(rowTot);
    const tot = (e) => (e.kind === 'row' ? rowTot[e.k] : colTot[e.k]);
    const ri = X.kind === 'row' ? X.k : Y.k;
    const cj = X.kind === 'col' ? X.k : Y.k;
    return { r: counts.length, c: counts[0].length, rowTot, colTot, N, nX: tot(X), nY: tot(Y), nXY: counts[ri][cj], ri, cj };
  }

  function tableCase(rng, notes) {
    if (notes) {
      const T = { ctx: TCTX[0], counts: [[460, 40], [140, 260]], X: { kind: 'row', k: 0 }, Y: { kind: 'col', k: 0 } };
      T.A = tableMetrics(T);
      return T;
    }
    for (let tries = 0; tries < 500; tries++) {
      const ctx = rng.pick(TCTX);
      const r = rng.int(2, ctx.rows.length), c = rng.int(2, ctx.cols.length);
      const counts = [];
      for (let i = 0; i < r; i++) { const row = []; for (let j = 0; j < c; j++) row.push(rng.int(2, 12) * 5); counts.push(row); }
      const i = rng.int(0, r - 1), j = rng.int(0, c - 1);
      const T = rng.chance(0.5)
        ? { ctx, counts, X: { kind: 'row', k: i }, Y: { kind: 'col', k: j } }
        : { ctx, counts, X: { kind: 'col', k: j }, Y: { kind: 'row', k: i } };
      const A = (T.A = tableMetrics(T));
      if (A.nX === A.nY) continue; // avoid P(X|Y) = P(Y|X) ambiguity
      const cond = F(A.nXY, A.nY), rev = F(A.nXY, A.nX);
      if (cond.lt(F(1, 10)) || cond.gt(F(9, 10))) continue;
      if (cond.d > 40n || rev.d > 40n) continue;
      return T;
    }
    throw new Error('no suitable table found');
  }

  const tEv = (T, e) => (e.kind === 'row' ? T.ctx.rows[e.k] : T.ctx.cols[e.k]);
  const tVar = (T, e) => (e.kind === 'row' ? T.ctx.rowName : T.ctx.colName);

  function tableViz(T, st) {
    const { ctx, counts, X, Y, A } = T;
    const { r, c } = A;
    const rl = ctx.rows.slice(0, r).map((x) => `${x.n} (${x.s})`).concat(['Total']);
    const cl = ctx.cols.slice(0, c).map((x) => `${x.n} (${x.s})`).concat(['Total']);
    const inLine = (e, i, j) => (e.kind === 'row' ? i === e.k : j === e.k);
    const cells = [], cls = [];
    for (let i = 0; i <= r; i++) {
      cells.push([]); cls.push([]);
      for (let j = 0; j <= c; j++) {
        let v;
        if (i < r && j < c) v = counts[i][j];
        else if (i < r) v = st.tot ? A.rowTot[i] : '?';
        else if (j < c) v = st.tot ? A.colTot[j] : '?';
        else v = st.tot ? A.N : '?';
        let k = '';
        if (st.hl === 'X' && inLine(X, i, j)) k = 'hl';
        if (st.hl === 'Y' && inLine(Y, i, j)) k = 'hl';
        if (st.mark && st.tot && ((i === r || j === c) && (inLine(X, i, j) || inLine(Y, i, j)) && !(i === r && j === c))) k = 'sel';
        if (st.cell && i === A.ri && j === A.cj) k = 'sel';
        cells[i].push(v); cls[i].push(k);
      }
    }
    return { type: 'matrix', caption: st.caption || 'Contingency table (counts)', corner: `${ctx.rowName} \\ ${ctx.colName}`, rowLabels: rl, colLabels: cl, cells, cls };
  }

  function tableExercise(T) {
    const { ctx, counts, X, Y, A } = T;
    const r = A.r, c = A.c;
    const xs = tEv(T, X).s, ys = tEv(T, Y).s;
    const xn = tEv(T, X).n, yn = tEv(T, Y).n;
    const xc = `${xs}<sup>c</sup>`;
    const PXY = F(A.nXY, A.N), PY = F(A.nY, A.N), PX = F(A.nX, A.N);
    const cond = F(A.nXY, A.nY), rev = F(A.nXY, A.nX), condC = F(A.nY - A.nXY, A.nY);
    // method 2: joint probability table / Bayes form
    const joint = counts.map((row) => row.map((v) => F(v, A.N)));
    const addAll = (xs) => xs.reduce((a, b) => a.add(b), F(0));
    const PYjoint = Y.kind === 'row' ? addAll(joint[Y.k]) : addAll(joint.map((row) => row[Y.k]));
    const viaJoint = joint[A.ri][A.cj].div(PYjoint);
    const viaBayes = rev.mul(PX).div(PY);
    if (!cond.eq(viaJoint) || !cond.eq(viaBayes)) throw new Error('table: two methods mismatch');
    if (!condC.eq(F(1).sub(cond))) throw new Error('table: complement mismatch');

    const sumLine = (e) => (e.kind === 'row' ? counts[e.k].join(' + ') : counts.map((row) => row[e.k]).join(' + '));
    const html = `<table><tr><th></th>${ctx.cols.slice(0, c).map((x) => `<th>${x.n} (${x.s})</th>`).join('')}</tr>${counts.map((row, i) => `<tr><th>${ctx.rows[i].n} (${ctx.rows[i].s})</th>${row.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
    const statement = `<p>${ctx.intro} Entries in the table are counts.</p>${html}
      <p>One person is chosen <b>at random</b> (all individuals equally likely). Events:<br>
      <b>${xs}</b>: ${tVar(T, X)} = <b>${xn}</b> &nbsp;·&nbsp; <b>${ys}</b>: ${tVar(T, Y)} = <b>${yn}</b></p>
      <p><b>Goal:</b> find and compare P(${xs} | ${ys}) and the reverse conditional probability P(${ys} | ${xs}).</p>${NUMNOTE}`;

    const steps = [];
    steps.push(NUM(
      `<b>Marginal totals.</b> What are n(${xs}) = total in category ${xs}, n(${ys}) = total in category ${ys}, and the grand total N?`,
      [fld(`n(${xs})`, A.nX), fld(`n(${ys})`, A.nY), fld('N', A.N)],
      `n(${xs}) = ${sumLine(X)} = <b>${A.nX}</b>; n(${ys}) = ${sumLine(Y)} = <b>${A.nY}</b>; N = <b>${A.N}</b> (sum of all cells).`,
      { hint: 'Row or column sums: add the entries in that row/column; for N, add all cells.',
        viz: tableViz(T, { tot: true, mark: true, caption: `Marginal totals (blue: n(${xs}) and n(${ys}))` }) }
    ));
    steps.push(NUM(
      `<b>Joint and marginal probabilities.</b> What are P(${xs}∩${ys}) = P(${xs}${ys}) (the cell where both occur) and P(${ys})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${xs}∩${ys})`, PXY), fld(`P(${ys})`, PY)],
      `Cell ${xs}∩${ys} has ${A.nXY} people: P(${xs}∩${ys}) = ${A.nXY}/${A.N} = <b>${sh(PXY)}</b>. P(${ys}) = ${A.nY}/${A.N} = <b>${sh(PY)}</b>.`,
      { hint: 'Probability = count / N (all individuals equally likely).', viz: tableViz(T, { tot: true, cell: true, hl: 'Y', caption: `${ys} row/col (green) and ${xs}∩${ys} cell (blue)` }) }
    ));
    steps.push(NUM(
      `<b>Conditional probability.</b> Given that the chosen person is in ${ys}, what is P(${xs} | ${ys}) = P(${xs}${ys}) / P(${ys})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${xs} | ${ys})`, cond)],
      `Knowing ${ys} <b>reduces</b> the sample space to ${ys} (${A.nY} people): P(${xs} | ${ys}) = P(${xs}${ys}) / P(${ys}) = (${A.nXY}/${A.N}) / (${A.nY}/${A.N}) = ${A.nXY}/${A.nY} = <b>${sh(cond)}</b>.`,
      { hint: `Denominator P(${ys}); numerator P(${xs}${ys}). N cancels: ${A.nXY}/${A.nY}.`, viz: tableViz(T, { tot: true, cell: true, hl: 'Y', caption: `Condition: ${ys} (reduced sample space in green)` }) }
    ));
    steps.push(NUM(
      `<b>Reverse direction.</b> What are P(${xs}) and P(${ys} | ${xs})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${xs})`, PX), fld(`P(${ys} | ${xs})`, rev)],
      `P(${xs}) = ${A.nX}/${A.N} = <b>${sh(PX)}</b>. Conditioning on ${xs}: P(${ys} | ${xs}) = P(${xs}${ys}) / P(${xs}) = ${A.nXY}/${A.nX} = <b>${sh(rev)}</b>.`,
      { hint: `Now ${xs} is the reduced sample space: same numerator (${A.nXY}), denominator n(${xs}).`, viz: tableViz(T, { tot: true, cell: true, hl: 'X', caption: `Condition: ${xs} (green)` }) }
    ));
    // P(X|Y) = nXY/nY, P(Y|X) = nXY/nX: same numerator; smaller denominator is larger ⇒ nY < nX iff P(X|Y) > P(Y|X)
    const bigger = cond.gt(rev) ? 'X|Y' : 'Y|X';
    if ((A.nY < A.nX) !== cond.gt(rev)) throw new Error('table: comparison mismatch');
    const opts = [`P(${xs} | ${ys}) &gt; P(${ys} | ${xs})`, `P(${xs} | ${ys}) &lt; P(${ys} | ${xs})`, `P(${xs} | ${ys}) = P(${ys} | ${xs})`];
    steps.push(CH(
      `<b>Comparison.</b> P(${xs} | ${ys}) = ${d4(cond)} and P(${ys} | ${xs}) = ${d4(rev)}. Which statement is true?`,
      bigger === 'X|Y' ? opts[0] : opts[1], bigger === 'X|Y' ? [opts[1], opts[2]] : [opts[0], opts[2]],
      `Both share the same numerator P(${xs}${ys}); their denominators are P(${ys}) = ${d4(PY)} and P(${xs}) = ${d4(PX)}. The smaller denominator yields the larger ratio ⇒ <b>P(${xs} | ${ys}) ${bigger === 'X|Y' ? '&gt;' : '&lt;'} P(${ys} | ${xs})</b>. In general, <b>P(A|B) ≠ P(B|A)</b>: which event is the condition matters.`,
      { keepOrder: true }
    ));
    steps.push(NUM(
      `<b>Complement.</b> What is P(${xc} | ${ys})? Here ${xc} = “not ${xs}”. <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${xc} | ${ys})`, condC)],
      `People in ${ys} who are not ${xs}: ${A.nY} − ${A.nXY} = ${A.nY - A.nXY} ⇒ ${A.nY - A.nXY}/${A.nY} = <b>${sh(condC)}</b>. Check: 1 − P(${xs} | ${ys}) = 1 − ${d4(cond)} = ${d4(condC)} (P(·|${ys}) is a valid probability, summing to 1).`,
      { hint: '1 − P(X | Y) or (n(Y) − n(XY)) / n(Y).', viz: tableViz(T, { tot: true, cell: true, hl: 'Y', caption: `Non-${xs} inside ${ys}` }) }
    ));

    return {
      title: T.ctx.id === 'gender-emp' && T.counts[0][0] === 460 ? 'Contingency table · P(M | E) (Lecture notes example)' : 'Contingency table · conditional probability',
      statement,
      viz: tableViz(T, { tot: false, caption: 'Contingency table (marginals not yet computed)' }),
      steps,
      data: { kind: 'table', ctx: T.ctx.id, counts: T.counts, X, Y, answer: cond, reverse: rev },
      solution: `P(${xs} | ${ys}) = P(${xs}${ys})/P(${ys}) = ${A.nXY}/${A.nY} = <b>${sh(cond)}</b>; P(${ys} | ${xs}) = ${A.nXY}/${A.nX} = <b>${sh(rev)}</b> — P(A|B) ≠ P(B|A).`,
    };
  }

  PT.registerDrill({
    id: 'cond-prob-table',
    topic: '3.1',
    title: 'Conditional probability from a contingency table',
    description: 'Two-way contingency table (gender × employment, department × year, …): marginals, P(A∩B), P(A|B) = P(AB)/P(B), reverse P(B|A), and P(A|B) ≠ P(B|A).',
    options: [{ key: 'notes', label: 'Use lecture notes example (Week 3 p.44 / Week 4 p.14: P(M|E))', type: 'checkbox', default: false }],
    generate(rng, opts) {
      opts = opts || {};
      return tableExercise(tableCase(rng, !!opts.notes));
    },
    tableCase,
    tableMetrics,
  });

  /* ====================================================================================================
     3.1 · cond-prob-dice
     ==================================================================================================== */
  const nSum = (s) => 6 - Math.abs(s - 7); // number of outcomes with sum s on two dice (2..12)
  const in6 = (x) => x >= 1 && x <= 6;

  // ---- two dice
  function diceCase(rng, notes) {
    const T = notes ? 'first-sum' : rng.pick(['first-sum', 'first-sumge', 'sum-first', 'one-sum', 'diff-sum']);
    for (let tries = 0; tries < 400; tries++) {
      let k = rng.int(1, 6), s = rng.int(3, 11), E, Fp, Ed, Fd, closed;
      if (notes) { k = 3; s = 8; }
      if (T === 'first-sum') {
        closed = in6(s - k) ? F(1, 6) : F(0);
        E = (a, b) => a + b === s; Fp = (a) => a === k; Ed = `sum is ${s}`; Fd = `first die is ${k}`;
      } else if (T === 'first-sumge') {
        const need = Math.max(1, s - k);
        closed = need > 6 ? F(0) : F(7 - need, 6);
        E = (a, b) => a + b >= s; Fp = (a) => a === k; Ed = `sum is at least ${s}`; Fd = `first die is ${k}`;
      } else if (T === 'sum-first') {
        closed = in6(s - k) ? F(1, nSum(s)) : F(0);
        E = (a) => a === k; Fp = (a, b) => a + b === s; Ed = `first die is ${k}`; Fd = `sum is ${s}`;
      } else if (T === 'one-sum') {
        closed = in6(s - k) ? F(s === 2 * k ? 1 : 2, 11) : F(0);
        E = (a, b) => a + b === s; Fp = (a, b) => a === k || b === k; Ed = `sum is ${s}`; Fd = `at least one die shows ${k}`;
      } else {
        const odd = s % 2 === 0 && in6(s / 2) ? 1 : 0;
        closed = F(nSum(s) - odd, 30);
        E = (a, b) => a + b === s; Fp = (a, b) => a !== b; Ed = `sum is ${s}`; Fd = 'the two dice show different numbers';
      }
      if (closed.isZero() || closed.eq(1)) continue;
      const cells = [];
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) cells.push([a, b]);
      const Fc = cells.filter((p) => Fp(p[0], p[1])), EFc = Fc.filter((p) => E(p[0], p[1])), Ec = cells.filter((p) => E(p[0], p[1]));
      const ans = F(EFc.length, Fc.length);
      if (!ans.eq(closed)) throw new Error('dice: closed form ≠ enumeration');
      return { kind: 'dice', spec: { type: T, k, s }, Ed, Fd, N: 36, Fc, EFc, Ec, ans };
    }
    throw new Error('no suitable dice example found');
  }
  function diceViz(c, stage) {
    return { type: 'dice', caption: stage ? 'F (blue) = reduced sample space; E∩F (green)' : 'Sample space of 36 outcomes', given: stage >= 1 ? c.Fc : [], highlight: stage >= 2 ? c.EFc : [] };
  }

  // ---- coins
  function coinCase(rng, notes, which) {
    let T, n, m;
    if (notes) { T = which === 'b' ? 'atleast-all' : 'first-all'; n = 2; m = 1; }
    else {
      T = rng.pick(['first-all', 'atleast-all', 'first-exact', 'exact-first']);
      n = rng.pick([2, 3, 3]);
      m = rng.int(1, n);
    }
    for (let tries = 0; tries < 400; tries++) {
      if (!notes && tries > 0) { T = rng.pick(['first-all', 'atleast-all', 'first-exact', 'exact-first']); n = rng.pick([2, 3, 3]); m = rng.int(1, n); }
      let E, Fp, Ed, Fd, closed;
      const all = n === 2 ? 'both are heads' : 'all three are heads';
      if (T === 'first-all') { closed = F(1, 2 ** (n - 1)); E = (b) => sum(b) === n; Fp = (b) => b[0] === 1; Ed = all; Fd = 'first flip is heads'; }
      else if (T === 'atleast-all') {
        if (m >= n) continue;
        let d = 0; for (let t = m; t <= n; t++) d += Number(C.C(n, t));
        closed = F(1, d); E = (b) => sum(b) === n; Fp = (b) => sum(b) >= m; Ed = all; Fd = m === 1 ? 'at least one flip is heads' : `at least ${m} flips are heads`;
      } else if (T === 'first-exact') {
        closed = F(Number(C.C(n - 1, m - 1)), 2 ** (n - 1)); E = (b) => sum(b) === m; Fp = (b) => b[0] === 1; Ed = `exactly ${m} heads`; Fd = 'first flip is heads';
      } else {
        if (m >= n) continue;
        closed = F(m, n); E = (b) => b[0] === 1; Fp = (b) => sum(b) === m; Ed = 'first flip is heads'; Fd = `exactly ${m} heads`;
      }
      if (closed.isZero() || closed.eq(1)) continue;
      const seqs = [];
      for (let x = 0; x < 2 ** n; x++) { const b = []; for (let i = n - 1; i >= 0; i--) b.push((x >> i) & 1); seqs.push(b); }
      const lab = (b) => b.map((v) => (v ? 'H' : 'T')).join('');
      const Fc = seqs.filter(Fp).map(lab), EFc = seqs.filter((b) => Fp(b) && E(b)).map(lab), Ec = seqs.filter(E).map(lab);
      const ans = F(EFc.length, Fc.length);
      if (!ans.eq(closed)) throw new Error('coins: closed form ≠ enumeration');
      return { kind: 'coins', spec: { type: T, n, m }, Ed, Fd, N: 2 ** n, Fc, EFc, Ec, ans, n };
    }
    throw new Error('no suitable coin example found');
  }
  function coinViz(c, stage) {
    const n = c.n, rows = [], cols = ['H', 'T'];
    for (let x = 0; x < 2 ** (n - 1); x++) { let s = ''; for (let i = n - 2; i >= 0; i--) s += (x >> i) & 1 ? 'H' : 'T'; rows.push(s); }
    const cells = rows.map((rw) => cols.map((cl) => rw + cl));
    const cls = cells.map((row) => row.map((o) => {
      if (stage >= 2 && c.EFc.includes(o)) return 'hl';
      if (stage >= 1) return c.Fc.includes(o) ? 'sel' : 'dim';
      return '';
    }));
    return { type: 'matrix', caption: `${n} coins · H = heads, T = tails${stage ? ' · blue: F, green: E∩F' : ''}`, corner: `first ${n - 1} flip${n > 2 ? 's' : ''} ↓ · last flip →`, rowLabels: rows, colLabels: cols, cells, cls };
  }

  // shared counting steps (reduced sample space) for two dice + coins
  function countingExercise(c, title, statementHtml, vizFn) {
    const nE = c.Ec.length, nF = c.Fc.length, nEF = c.EFc.length, N = c.N;
    const PEF = F(nEF, N), PF = F(nF, N);
    const rev = F(nEF, nE);
    const steps = [];
    steps.push(NUM(
      `<b>Reduced sample space.</b> Given that F occurs, how many outcomes remain? n(F) = ?`,
      [fld('n(F)', nF)],
      `Outcomes consistent with F = "${c.Fd}": ${nF}. Since F is known, <b>the new sample space is F</b> (all outcomes in F remain equally likely).`,
      { hint: 'Count the outcomes satisfying F (blue cells).', viz: vizFn(c, 1) }
    ));
    steps.push(NUM(
      `How many outcomes inside F also satisfy E? n(E∩F) = ? <span class="muted">(E: ${c.Ed})</span>`,
      [fld('n(E∩F)', nEF)],
      `Outcomes in F with "${c.Ed}": ${nEF} ⇒ n(E∩F) = <b>${nEF}</b>.`,
      { hint: 'Outcomes in both F and E (green).', viz: vizFn(c, 2) }
    ));
    steps.push(NUM(
      `<b>Conditional probability.</b> What is P(E | F) = n(E∩F) / n(F)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(E | F)', c.ans)],
      `P(E | F) = <b>${nd(nEF, nF, c.ans)}</b>. Outcomes in the reduced sample space remain equally likely.`,
      { hint: 'Since the new sample space is F, divide n(E∩F) by n(F).', viz: vizFn(c, 2) }
    ));
    steps.push(NUM(
      `<b>Check via definition.</b> In the original sample space (${N} equally likely outcomes), what are P(E∩F) and P(F)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(E∩F)', PEF), fld('P(F)', PF)],
      `P(E∩F) = ${nd(nEF, N, PEF)}; P(F) = ${nd(nF, N, PF)} ⇒ P(E|F) = P(EF)/P(F) = ${sh(c.ans)} (same result).`,
      { hint: 'In the original sample space, probability = count / ' + N + '.' }
    ));
    steps.push(CH(
      `Which is the definition of conditional probability?`,
      'P(E | F) = P(E∩F) / P(F)',
      ['P(E | F) = P(E∩F) / P(E)', 'P(E | F) = P(E) + P(F) − P(E∩F)', 'P(E | F) = P(E) / P(F)'],
      'Given that F occurred, the sample space shrinks to F: we take the part of E inside F and divide by P(F) (Ross, Eq. 2.1).',
      { keepOrder: true }
    ));
    steps.push(NUM(
      `<b>Reverse direction.</b> What is P(F | E) = n(E∩F) / n(E)? (E: ${c.Ed}) Is it the same as P(E | F)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(F | E)', rev)],
      `n(E) = ${nE} ⇒ P(F | E) = <b>${nd(nEF, nE, rev)}</b>. In general, P(E|F) ≠ P(F|E): different conditioning event, different reduced sample space${rev.eq(c.ans) ? ' (here n(E) = n(F), so the numbers happen to match)' : ''}.`,
      { hint: 'Now E is given; the denominator is n(E).' }
    ));
    return {
      title,
      statement: statementHtml + NUMNOTE,
      viz: vizFn(c, 0),
      steps,
      data: { kind: c.kind, spec: c.spec, answer: c.ans, reverse: rev },
      solution: `P(E | F) = n(E∩F)/n(F) = <b>${nd(nEF, nF, c.ans)}</b>.`,
    };
  }

  function diceExercise(c) {
    const isNotes = c.spec.type === 'first-sum' && c.spec.k === 3 && c.spec.s === 8;
    return countingExercise(c, isNotes ? 'Two dice · P(sum 8 | first die 3) (Lecture notes example)' : 'Two dice · reduced sample space',
      `<p>Two fair dice are rolled; all 36 outcomes are equally likely (each has probability 1/36). Events:<br>
       <b>E</b>: ${c.Ed} &nbsp;·&nbsp; <b>F</b>: ${c.Fd}</p>
       <p>What is the conditional probability P(E | F) given that <b>F occurs</b>?</p>`, diceViz);
  }
  function coinExercise(c) {
    const isNotes = c.n === 2 && ((c.spec.type === 'first-all') || (c.spec.type === 'atleast-all' && c.spec.m === 1));
    return countingExercise(c, isNotes ? 'Two coins (Lecture notes example)' : `${c.n} coins · reduced sample space`,
      `<p>A fair coin is flipped ${c.n} times; all ${c.N} outcomes (H = heads, T = tails) are equally likely. Events:<br>
       <b>E</b>: ${c.Ed} &nbsp;·&nbsp; <b>F</b>: ${c.Fd}</p>
       <p>What is the conditional probability P(E | F) given that <b>F occurs</b>?</p>`, coinViz);
  }

  // ---- weighted die (even faces k times as likely as odd faces)
  const WB = [{ n: 'perfect square', set: [1, 4] }, { n: 'prime number', set: [2, 3, 5] }, { n: 'even number', set: [2, 4, 6] }, { n: 'odd number', set: [1, 3, 5] }, { n: 'multiple of 3', set: [3, 6] }];
  const WA = [{ n: 'greater than 3', set: [4, 5, 6] }, { n: 'greater than 1', set: [2, 3, 4, 5, 6] }, { n: 'less than or equal to 4', set: [1, 2, 3, 4] }, { n: '3 or greater', set: [3, 4, 5, 6] }, { n: 'less than or equal to 5', set: [1, 2, 3, 4, 5] }];
  function weightedCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      let k = rng.pick([2, 3]), B = rng.pick(WB), A = rng.pick(WA);
      if (notes) { k = 2; B = WB[0]; A = WA[0]; }
      const w = (i) => (i % 2 === 1 ? 1 : k);
      const AB = A.set.filter((i) => B.set.includes(i));
      if (!AB.length || AB.length === A.set.length) continue;
      if (!A.set.some((i) => i % 2 === 1)) continue; // ensure w'(odd) is defined
      const tot = 3 + 3 * k;
      // method 1: probabilities
      const p = (i) => F(w(i), tot);
      const PA = A.set.map(p).reduce((x, y) => x.add(y), F(0));
      const PB = B.set.map(p).reduce((x, y) => x.add(y), F(0));
      const PAB = AB.map(p).reduce((x, y) => x.add(y), F(0));
      const ans = PAB.div(PA);
      // method 2: renormalization on A (w' : new probability per odd face)
      const oddA = A.set.filter((i) => i % 2 === 1).length, evenA = A.set.length - oddA;
      const wp = F(1, oddA + k * evenA);
      const ans2 = AB.map((i) => wp.mul(w(i))).reduce((x, y) => x.add(y), F(0));
      if (!ans.eq(ans2)) throw new Error('weighted: two methods mismatch');
      if (!PA.eq(F(sum(A.set.map(w)), tot))) throw new Error('weighted: PA');
      if (ans.eq(PB)) continue; // P(B|A) ≠ P(B)
      if (ans.d > 30n || PA.d > 30n) continue;
      return { kind: 'weighted', spec: { k, B: B.set, A: A.set, Bn: B.n, An: A.n }, k, B, A, AB, tot, p, PA, PB, PAB, ans, wp, oddA, evenA };
    }
    throw new Error('no suitable weighted die example found');
  }
  function weightedViz(c, stage) {
    const cells = [[1, 2, 3, 4, 5, 6].map((i) => c.p(i).html()),
      [1, 2, 3, 4, 5, 6].map((i) => (stage >= 2 ? (c.A.set.includes(i) ? c.p(i).div(c.PA).html() : '0') : '?'))];
    const cls = [[1, 2, 3, 4, 5, 6].map((i) => (stage >= 1 ? (c.AB.includes(i) ? 'hl' : c.A.set.includes(i) ? 'sel' : 'dim') : '')),
      [1, 2, 3, 4, 5, 6].map((i) => (stage >= 2 ? (c.AB.includes(i) ? 'hl' : c.A.set.includes(i) ? 'sel' : 'dim') : ''))];
    return { type: 'matrix', caption: 'Outcome probabilities for the die (blue: A, green: A∩B)', corner: 'outcome', rowLabels: ['P(i)', 'P(i | A)'], colLabels: ['1', '2', '3', '4', '5', '6'], cells, cls };
  }
  function weightedExercise(c) {
    const isNotes = c.k === 2 && c.B.n === 'perfect square' && c.A.n === 'greater than 3';
    const setTxt = (s) => `{${s.join(', ')}}`;
    const steps = [];
    steps.push(NUM(
      `<b>Weights.</b> Even outcomes are ${c.k} times as likely to appear as odd outcomes. What are the probabilities of a single odd outcome and a single even outcome? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(odd, each)', F(1, c.tot)), fld('P(even, each)', F(c.k, c.tot))],
      `3 odd + 3 even faces: 3·x + 3·${c.k}x = 1 ⇒ x = 1/${c.tot}. Odd: <b>${sh(F(1, c.tot))}</b>, even: <b>${sh(F(c.k, c.tot))}</b>.`,
      { hint: `Let each odd face have probability x and each even face have ${c.k}x; total must be 1.`, viz: weightedViz(c, 0) }
    ));
    steps.push(NUM(
      `<b>A, B, and intersection.</b> A = "${c.A.n}" = ${setTxt(c.A.set)}, B = "${c.B.n}" = ${setTxt(c.B.set)}. What are P(B), P(A), and P(A∩B)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(B)', c.PB), fld('P(A)', c.PA), fld('P(A∩B)', c.PAB)],
      `P(B) = ${sh(c.PB)}; P(A) = ${sh(c.PA)}; A∩B = ${setTxt(c.AB)} ⇒ P(A∩B) = <b>${sh(c.PAB)}</b>.`,
      { hint: 'Sum the probabilities (odd or even) of the outcomes in each set.', viz: weightedViz(c, 1) }
    ));
    steps.push(NUM(
      `<b>Conditional probability.</b> Given that the outcome is in A, what is P(B | A) = P(A∩B) / P(A)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(B | A)', c.ans)],
      `P(B | A) = P(A∩B)/P(A) = (${c.PAB.html()}) / (${c.PA.html()}) = <b>${sh(c.ans)}</b>. Unconditional P(B) was ${sh(c.PB)}: same event, different probability in a different sample space.`,
      { hint: 'Use P(A∩B) and P(A) from the previous step.', viz: weightedViz(c, 1) }
    ));
    steps.push(NUM(
      `<b>Renormalization (lecture notes method).</b> Inside A, each odd face gets new probability <b>w</b> and each even face gets ${c.k}w, summing to 1. What is w, and what is P(B | A) from this? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('w', c.wp), fld('P(B | A)', c.ans)],
      `A has ${c.oddA} odd and ${c.evenA} even faces: ${c.oddA}w + ${c.evenA}·${c.k}w = 1 ⇒ w = <b>${sh(c.wp)}</b>. A∩B = ${setTxt(c.AB)} ⇒ P(B | A) = ${c.AB.map((i) => (i % 2 === 1 ? 'w' : c.k + 'w')).join(' + ')} = <b>${sh(c.ans)}</b> (same as before).`,
      { hint: 'The new probabilities are proportional to the original ones and scaled to sum to 1 on A.', viz: weightedViz(c, 2) }
    ));
    steps.push(CH(
      `Why do we rescale the probabilities inside A (using w) so that they sum to 1?`,
      'Conditional probabilities form a probability distribution on A; since the original probabilities on A sum to P(A) &lt; 1, we divide by P(A)',
      ['Conditioning changes the physical weights of the die so it becomes fair', 'Because P(B|A) is always larger than P(B)', 'Because outcomes outside A now get probability 1/6'],
      `Given A, outcomes outside A have conditional probability 0; outcomes inside A remain proportional to their original probabilities and are divided by P(A) = ${sh(c.PA)} so they sum to 1.`,
      {}
    ));
    return {
      title: isNotes ? 'Weighted die · P(perfect square | > 3) (Lecture notes example)' : 'Weighted die · renormalization',
      statement: `<p>A die is loaded so that <b>even numbers are ${c.k} times as likely to appear as odd numbers</b> (sample space S = {1,2,3,4,5,6}).</p>
        <p>B: the outcome is a <b>${c.B.n}</b> = ${setTxt(c.B.set)}; A: the outcome is <b>${c.A.n}</b> = ${setTxt(c.A.set)}.</p>
        <p>What is the conditional probability P(B | A) given that the outcome is in A?</p>${NUMNOTE}`,
      viz: weightedViz(c, 0),
      steps,
      data: { kind: 'weighted', spec: c.spec, answer: c.ans },
      solution: `P(B | A) = P(A∩B)/P(A) = ${sh(c.ans)}.`,
    };
  }

  // ---- Joe's key (not in left ⇒ in right)
  const KCTX = [
    { id: 'joe', intro: 'Joe is %{S} certain that his missing key is in one of the two pockets of his hanging jacket: %{a} chance it is in the left pocket, %{b} chance in the right pocket (otherwise elsewhere).',
      A: 'left pocket', Aloc: 'in the left pocket', B: 'right pocket', Bloc: 'in the right pocket', Bgen: 'the right pocket', As: 'L', Bs: 'R', search: 'He searches the left pocket and does not find the key.', other: 'in the other pocket' },
    { id: 'books', intro: 'Alice thinks her lecture notes might be on one of two shelves: %{a} chance on the top shelf, %{b} chance on the bottom shelf (otherwise elsewhere in the room).',
      A: 'top shelf', Aloc: 'on the top shelf', B: 'bottom shelf', Bloc: 'on the bottom shelf', Bgen: 'the bottom shelf', As: 'U', Bs: 'D', search: 'She checks the top shelf and does not find the notes.', other: 'on the bottom shelf' },
  ];
  function keyCase(rng, notes) {
    for (let tries = 0; tries < 400; tries++) {
      const ctx = notes ? KCTX[0] : rng.pick(KCTX);
      let a = rng.int(2, 8) * 5, b = rng.int(2, 8) * 5; // percent
      if (notes) { a = 40; b = 40; }
      if (a + b > 85) continue;
      const e = 100 - a - b;
      // method 1: P(RL^c)/P(L^c) = P(R)/(1−P(L)); method 2: reduction to {R, O}
      const ans = fr(b, 100).div(F(1).sub(fr(a, 100)));
      const ans2 = fr(b, b + e);
      if (!ans.eq(ans2)) throw new Error('key: two methods mismatch');
      if (ans.eq(F(1, 2)) && !notes) continue;
      if (ans.d > 20n) continue;
      return { kind: 'key', ctx, spec: { a, b, e, ctx: ctx.id }, a, b, e, ans };
    }
    throw new Error('no suitable key example found');
  }
  function keyViz(c, stage) {
    const cond = stage >= 1;
    const vals = cond ? [0, c.b / (c.b + c.e), c.e / (c.b + c.e)] : [c.a / 100, c.b / 100, c.e / 100];
    return { type: 'bars', caption: cond ? `Conditional distribution (${c.ctx.A} ruled out)` : 'Initial probabilities', labels: [c.ctx.As, c.ctx.Bs, 'Other'], values: vals, highlight: [1], decimals: 4, valueLabels: vals.map((v) => (+v.toFixed(4)).toString()) };
  }
  function keyExercise(c) {
    const { ctx } = c;
    const isNotes = ctx.id === 'joe' && c.a === 40 && c.b === 40;
    const Pc = F(1).sub(fr(c.a, 100));
    const steps = [];
    steps.push(NUM(
      `<b>Probability of the conditioning event.</b> The ${ctx.A} was searched and nothing was found: event ${ctx.As}<sup>c</sup> = “not ${ctx.Aloc}”. What is P(${ctx.As}<sup>c</sup>)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${ctx.As}<sup>c</sup>)`, Pc)],
      `P(${ctx.As}<sup>c</sup>) = 1 − P(${ctx.As}) = 1 − ${c.a / 100} = <b>${sh(Pc)}</b>.`,
      { hint: 'Complement rule: P(Eᶜ) = 1 − P(E).', viz: keyViz(c, 0) }
    ));
    steps.push(NUM(
      `<b>Intersection.</b> What is P(${ctx.Bs}∩${ctx.As}<sup>c</sup>)? (The item cannot be in both the ${ctx.B} and the ${ctx.A} simultaneously.) <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${ctx.Bs}${ctx.As}<sup>c</sup>)`, fr(c.b, 100))],
      `If it is ${ctx.Bloc}, it is automatically not ${ctx.Aloc}: ${ctx.Bs} ⊂ ${ctx.As}<sup>c</sup> ⇒ ${ctx.Bs}∩${ctx.As}<sup>c</sup> = ${ctx.Bs} and P(${ctx.Bs}${ctx.As}<sup>c</sup>) = P(${ctx.Bs}) = <b>${c.b / 100}</b>.`,
      { hint: `Being ${ctx.Bloc} implies not being ${ctx.Aloc}.` }
    ));
    steps.push(NUM(
      `<b>Conditional probability.</b> What is P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = P(${ctx.Bs}${ctx.As}<sup>c</sup>) / P(${ctx.As}<sup>c</sup>)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${ctx.Bs} | ${ctx.As}<sup>c</sup>)`, c.ans)],
      `P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = ${c.b / 100} / ${(100 - c.a) / 100} = <b>${sh(c.ans)}</b>.${isNotes ? ' (Lecture notes: P(R|Lᶜ) = P(R)/(1−P(L)) = 2/3.)' : ''}`,
      { hint: 'P(R)/(1 − P(L)).', viz: keyViz(c, 1) }
    ));
    steps.push(NUM(
      `<b>Check.</b> Under the same condition, what is P(elsewhere | ${ctx.As}<sup>c</sup>)? (Conditional probabilities within ${ctx.As}<sup>c</sup> must sum to 1.) <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(elsewhere | ' + ctx.As + '<sup>c</sup>)', fr(c.e, c.b + c.e))],
      `P(elsewhere ∩ ${ctx.As}<sup>c</sup>) = ${c.e / 100} ⇒ ${c.e / 100} / ${(100 - c.a) / 100} = <b>${sh(fr(c.e, c.b + c.e))}</b>. Sum: ${sh(c.ans)} + ${sh(fr(c.e, c.b + c.e))} = 1.`,
      { hint: `(Elsewhere) + (${ctx.B}) = all of ${ctx.As}<sup>c</sup>.` }
    ));
    steps.push(CH(
      `Common misconception: “The key is in one of two pockets and not in the left ⇒ probability is 1/2 (or still ${c.b}%)”. Why is this wrong?`,
      `The condition supplies the information “not ${ctx.Aloc}”: the sample space shrinks to ${ctx.As}<sup>c</sup>, the denominator becomes 1 − P(${ctx.As}) = ${sh(Pc)}, and the probability for ${ctx.Bgen} increases`,
      ['Conditional probability is always smaller than unconditional probability', `Because P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = P(${ctx.Bs})/P(${ctx.As})`, `Because searching the ${ctx.A} leaves the probability for ${ctx.Bgen} unchanged (still ${c.b}%)`],
      `P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = ${sh(c.ans)} &gt; P(${ctx.Bs}) = ${c.b / 100}: the eliminated probability mass (${c.a}%) is redistributed proportionally over the remaining possibilities.`,
      {}
    ));
    return {
      title: isNotes ? 'Joe\'s key (Lecture notes example)' : 'Conditional probability · lost item',
      statement: `<p>${ctx.intro.replace('%{S}', (c.a + c.b) + '%').replace('%{a}', c.a + '%').replace('%{b}', c.b + '%')}</p>
        <p>${ctx.search} What is the conditional probability that the item is <b>${ctx.other}</b>?</p>${NUMNOTE}`,
      viz: keyViz(c, 0),
      steps,
      data: { kind: 'key', spec: c.spec, answer: c.ans },
      solution: `P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = P(${ctx.Bs})/(1 − P(${ctx.As})) = ${sh(c.ans)}.`,
    };
  }

  const NOTES_DICE_SCEN = ['dice', 'coins', 'weighted', 'key'];
  PT.registerDrill({
    id: 'cond-prob-dice',
    topic: '3.1',
    title: 'Reduced sample space (dice, coins, lost key)',
    description: 'Two dice, coins, weighted die, and lost item: conditioning shrinks the sample space; compute P(E | F) by counting (and by renormalization).',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (dice 1/6, coins 1/2 and 1/3, weighted die 2/5, Joe 2/3)', type: 'checkbox', default: false },
      { key: 'scenario', label: 'Scenario', type: 'select', default: 'mix', choices: [
        { value: 'mix', label: 'Mixed' }, { value: 'dice', label: 'Two dice' }, { value: 'coins', label: 'Coins' },
        { value: 'weighted', label: 'Weighted die' }, { value: 'key', label: 'Lost item (Joe)' }] },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const notes = !!opts.notes;
      let scen = opts.scenario || 'mix';
      if (scen === 'mix') scen = notes ? rng.pick(NOTES_DICE_SCEN) : rng.pick(['dice', 'dice', 'coins', 'coins', 'weighted', 'key']);
      if (scen === 'dice') return diceExercise(diceCase(rng, notes));
      if (scen === 'coins') return coinExercise(coinCase(rng, notes, opts.which || (notes ? rng.pick(['a', 'b']) : undefined)));
      if (scen === 'weighted') return weightedExercise(weightedCase(rng, notes));
      return keyExercise(keyCase(rng, notes));
    },
    diceCase, coinCase, weightedCase, keyCase,
  });

  /* ====================================================================================================
     3.2 · multiplication-rule
     ==================================================================================================== */
  const E_ = (i) => `E<sub>${i}</sub>`;
  const modelRule = '<div class="model">P(E<sub>1</sub>E<sub>2</sub>…E<sub>n</sub>) = P(E<sub>1</sub>) · P(E<sub>2</sub>|E<sub>1</sub>) · P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>) · … · P(E<sub>n</sub>|E<sub>1</sub>…E<sub>n−1</sub>)</div>';

  function urnTree(a, b, wr, ww, caption, hlPath) {
    // wr, ww: red / white weights (1, 1 for equally likely)
    const W0 = a * wr + b * ww;
    const p1 = fr(a * wr, W0), q1 = fr(b * ww, W0);
    const pr_r = fr((a - 1) * wr, W0 - wr), pw_r = fr(b * ww, W0 - wr);
    const pr_w = fr(a * wr, W0 - ww), pw_w = fr((b - 1) * ww, W0 - ww);
    const h = !!hlPath;
    return { type: 'tree', caption, nodes: [
      { id: 0, parent: null, label: 'Start' },
      { id: 1, parent: 0, label: 'R₁', edge: p1.html(), hl: h },
      { id: 2, parent: 0, label: 'W₁', edge: q1.html() },
      { id: 3, parent: 1, label: 'R₂', edge: pr_r.html(), leaf: `${p1.mul(pr_r).html()}`, hl: h },
      { id: 4, parent: 1, label: 'W₂', edge: pw_r.html(), leaf: `${p1.mul(pw_r).html()}` },
      { id: 5, parent: 2, label: 'R₂', edge: pr_w.html(), leaf: `${q1.mul(pr_w).html()}` },
      { id: 6, parent: 2, label: 'W₂', edge: pw_w.html(), leaf: `${q1.mul(pw_w).html()}` },
    ] };
  }

  function urnCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      let a = rng.int(3, 9), b = rng.int(2, 7), n = rng.pick([2, 2, 3]);
      if (notes) { a = 8; b = 4; n = 2; }
      if (a < n || a + b > 14) continue;
      const cond = [];
      for (let i = 0; i < n; i++) cond.push(F(a - i, a + b - i));
      const ans = cond.reduce((x, y) => x.mul(y), F(1));
      const ans2 = fr(C.C(a, n), C.C(a + b, n)); // hypergeometric / counting
      if (!ans.eq(ans2)) throw new Error('urn: two methods mismatch');
      if (ans.lt(F(3, 100)) || ans.gt(F(7, 10)) || ans.d > 400n) continue;
      return { kind: 'urn', a, b, n, cond, ans };
    }
    throw new Error('no suitable urn example found');
  }
  function urnExercise(c) {
    const { a, b, n } = c;
    const isNotes = a === 8 && b === 4 && n === 2;
    const steps = [];
    const tree = (hl) => urnTree(a, b, 1, 1, `Probability tree (first two draws; R = red, W = white)${n === 3 ? ' — 3rd draw continues the same way' : ''}`, hl);
    steps.push(NUM(
      `<b>1st draw.</b> What is P(${E_(1)}) = P(1st ball is red)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${E_(1)})`, c.cond[0])],
      `${a} of the ${a + b} balls are red and each ball is equally likely ⇒ P(${E_(1)}) = <b>${nd(a, a + b, c.cond[0])}</b>.`,
      { hint: 'Number of red balls / total number of balls.', viz: tree(false) }
    ));
    steps.push(CH(
      `On the 2nd draw (after the 1st ball drawn is red), what remains in the urn and what is P(${E_(2)}|${E_(1)})?`,
      `${a - 1} red + ${b} white = ${a + b - 1} balls ⇒ ${a - 1}/${a + b - 1}`,
      [`${a} red + ${b} white = ${a + b} balls ⇒ ${a}/${a + b}`, `${a - 1} red + ${b - 1} white = ${a + b - 2} balls ⇒ ${a - 1}/${a + b - 2}`, `${a} red + ${b - 1} white = ${a + b - 1} balls ⇒ ${a}/${a + b - 1}`],
      `Since the ball is not replaced, the urn now has ${a + b - 1} balls, of which ${a - 1} are red: P(${E_(2)}|${E_(1)}) = ${a - 1}/${a + b - 1}. <b>Conditional probability = sample space reduced by ${E_(1)}.</b>`,
      {}
    ));
    for (let i = 1; i < n; i++) {
      steps.push(NUM(
        `<b>Draw ${i + 1}.</b> What is P(${E_(i + 1)} | ${Array.from({ length: i }, (_, t) => E_(t + 1)).join('')})? <span class="muted">(Fraction or 4 decimals.)</span>`,
        [fld(`P(${E_(i + 1)} | …)`, c.cond[i])],
        `${i} red drawn: ${a - i} red, ${b} white remain (${a + b - i} balls total) ⇒ <b>${sh(c.cond[i])}</b>.`,
        { hint: `${a + b - i} balls remain in the urn; ${a - i} of them are red.`, viz: tree(true) }
      ));
    }
    steps.push(NUM(
      `<b>Multiplication rule.</b> What is P(${Array.from({ length: n }, (_, t) => E_(t + 1)).join('')}) = ${Array.from({ length: n }, (_, t) => (t === 0 ? `P(${E_(1)})` : `P(${E_(t + 1)}|${Array.from({ length: t }, (__, u) => E_(u + 1)).join('')})`)).join(' · ')}? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(all red)', c.ans)],
      `${c.cond.map((x) => x.html()).join(' · ')} = <b>${sh(c.ans)}</b>.${isNotes ? ' (Lecture notes: 8/12 · 7/11 = 14/33.)' : ''}`,
      { hint: 'Multiply the factors and simplify.', viz: tree(true) }
    ));
    steps.push(NUM(
      `<b>Second method (counting).</b> How many ways can ${n} balls be chosen from ${a + b} balls, and in how many are all ${n} red? What are C(${a + b}, ${n}) and C(${a}, ${n})?`,
      [fld(`C(${a + b}, ${n})`, C.C(a + b, n)), fld(`C(${a}, ${n})`, C.C(a, n))],
      `C(${a + b}, ${n}) = ${C.C(a + b, n)}, C(${a}, ${n}) = ${C.C(a, n)} ⇒ ${C.C(a, n)}/${C.C(a + b, n)} = ${sh(c.ans)} — same result as the multiplication rule (unordered selection; all subsets equally likely).`,
      { hint: `All unordered ${n}-ball selections are equally likely.` }
    ));
    return {
      title: isNotes ? 'Multiplication rule · urn 8R 4W (Lecture notes example)' : 'Multiplication rule · drawing without replacement',
      statement: `<p>An urn contains <b>${a} red</b> and <b>${b} white</b> balls. ${n} balls are drawn <b>without replacement</b>; on each draw every ball in the urn is equally likely to be chosen. Let ${E_('i')}: the i-th ball drawn is red. What is the probability that <b>all ${n} balls are red</b>?</p>${modelRule}${NUMNOTE}`,
      viz: tree(false),
      steps,
      data: { kind: 'urn', a, b, n, answer: c.ans },
      solution: `P(all red) = ${c.cond.map((x) => x.html()).join(' · ')} = <b>${sh(c.ans)}</b>.`,
    };
  }

  function wurnCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      let a = rng.int(3, 7), b = rng.int(2, 6), r = rng.int(1, 4), w = rng.int(1, 4);
      if (notes) { a = 8; b = 4; r = 2; w = 1; }
      if (r === w) continue;
      const W0 = a * r + b * w;
      const p1 = F(a * r, W0), p2 = F((a - 1) * r, (a - 1) * r + b * w);
      const ans = p1.mul(p2);
      // method 2: enumerate ordered pairs over individual balls (weights / remaining weight)
      const wt = [];
      for (let i = 0; i < a; i++) wt.push(r);
      for (let i = 0; i < b; i++) wt.push(w);
      let ans2 = F(0);
      for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) if (i !== j) ans2 = ans2.add(F(wt[i], W0).mul(F(wt[j], W0 - wt[i])));
      if (!ans.eq(ans2)) throw new Error('wurn: two methods mismatch');
      if (ans.lt(F(5, 100)) || ans.gt(F(8, 10)) || ans.d > 800n) continue;
      return { kind: 'wurn', a, b, r, w, W0, p1, p2, ans };
    }
    throw new Error('no suitable weighted urn example found');
  }
  function wurnExercise(c) {
    const { a, b, r, w } = c;
    const isNotes = a === 8 && b === 4 && r === 2 && w === 1;
    const eq = F((a * (a - 1)), (a + b) * (a + b - 1));
    const tree = (hl) => urnTree(a, b, r, w, 'Probability tree (edge = weight / remaining total weight)', hl);
    const steps = [];
    steps.push(NUM(
      `<b>1st draw.</b> What is the total weight, and what is P(${E_(1)}) = P(1st ball is red)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('Total weight W', c.W0), fld(`P(${E_(1)})`, c.p1)],
      `W = ${a}·${r} + ${b}·${w} = <b>${c.W0}</b>; probability of drawing a ball = its weight / total weight ⇒ P(${E_(1)}) = ${a}·${r}/${c.W0} = <b>${sh(c.p1)}</b>.`,
      { hint: 'Total red weight is a·r, total white weight is b·w.', viz: tree(false) }
    ));
    steps.push(NUM(
      `<b>2nd draw.</b> The 1st ball is red. What are the remaining total weight and P(${E_(2)}|${E_(1)})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('Remaining total weight', c.W0 - r), fld(`P(${E_(2)}|${E_(1)})`, c.p2)],
      `Remaining: ${a - 1} red, ${b} white ⇒ weight ${c.W0} − ${r} = <b>${c.W0 - r}</b>; red weight ${a - 1}·${r} = ${(a - 1) * r} ⇒ P(${E_(2)}|${E_(1)}) = <b>${sh(c.p2)}</b>.`,
      { hint: 'Remove the drawn ball: total weight decreases by r.', viz: tree(true) }
    ));
    steps.push(NUM(
      `<b>Multiplication rule.</b> What is P(${E_(1)}${E_(2)}) = P(${E_(1)}) · P(${E_(2)}|${E_(1)})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${E_(1)}${E_(2)})`, c.ans)],
      `${c.p1.html()} · ${c.p2.html()} = <b>${sh(c.ans)}</b>. (Check: summing over all ordered red pairs using weights gives the exact same value.)`,
      { hint: 'Multiply the two factors.', viz: tree(true) }
    ));
    steps.push(NUM(
      `<b>Comparison.</b> If all balls had equal weights (r = w), what would P(both balls red) be? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P (r = w)', eq)],
      `When r = w, the weights cancel: ${a}/${a + b} · ${a - 1}/${a + b - 1} = <b>${sh(eq)}</b>${isNotes ? ' (Lecture notes (a): 14/33)' : ''}. In the weighted case, red is ${r > w ? 'heavier' : 'lighter'}, so it is ${r > w ? 'more likely' : 'less likely'}: ${sh(c.ans)}.`,
      { hint: 'a/(a+b) · (a−1)/(a+b−1).' }
    ));
    steps.push(CH(
      `In weighted drawing, why is the 2nd draw probability not (a−1)/(a+b−1)?`,
      'Selection probability depends on weight: we divide the weight of remaining red balls by the <b>total weight</b> of remaining balls',
      ['Because in weighted drawing the ball is replaced', 'Because the multiplication rule only holds for equally likely outcomes', 'Because P(E₂|E₁) = P(E₂)'],
      `The multiplication rule always holds; only the calculation of the conditional probability changes: P(${E_(2)}|${E_(1)}) = (a−1)r / ((a−1)r + bw).`,
      {}
    ));
    return {
      title: isNotes ? 'Multiplication rule · weighted draw (Notes (b), with r=2 w=1)' : 'Multiplication rule · weighted draw',
      statement: `<p>An urn contains <b>${a} red</b> and <b>${b} white</b> balls. Two balls are drawn without replacement. Each red ball has weight <b>r = ${r}</b> and each white ball has weight <b>w = ${w}</b>; on any draw, a ball is chosen with probability equal to <b>its weight / total weight of all balls in the urn</b>. What is the probability that both balls are red?</p>
        ${isNotes ? '<p class="note">In the lecture notes (Week 3 p.51), r and w are symbolic; here we take r = 2, w = 1 (numerical values are not in the lecture notes).</p>' : ''}${modelRule}${NUMNOTE}`,
      viz: tree(false),
      steps,
      data: { kind: 'wurn', a, b, r, w, answer: c.ans },
      solution: `P(E<sub>1</sub>E<sub>2</sub>) = (a r/(a r + b w)) · ((a−1) r/((a−1) r + b w)) = ${c.p1.html()} · ${c.p2.html()} = <b>${sh(c.ans)}</b>.`,
    };
  }

  // ---- P(CA) = P(C) P(A|C): course choice type
  const CCTX = [
    { id: 'celine', pick: 'Celine is undecided as to whether to take a French course or a chemistry course.',
      Cs: 'C', Cev: 'takes the chemistry course', Cif: 'If she takes chemistry, the', Cnoun: 'probability of receiving an A',
      Fs: 'F', Fev: 'takes the French course', Fif: 'if she takes French, the',
      As: 'A', Aev: 'receives an A', Anoun: 'receiving an A', joint: 'taking chemistry and receiving an A',
      decide: (p, notes) => (notes ? 'She will base her decision on the flip of a fair coin.' : `The probability that she takes chemistry is ${p.html()}.`) },
    { id: 'commute', pick: 'Murat commutes to work either by subway or by bus.',
      Cs: 'M', Cev: 'takes the subway', Cif: 'If he takes the subway, the', Cnoun: 'probability of arriving on time',
      Fs: 'B', Fev: 'takes the bus', Fif: 'if he takes the bus, the',
      As: 'Z', Aev: 'arrives on time', Anoun: 'arriving on time', joint: 'taking the subway and arriving on time',
      decide: (p) => `The probability that he takes the subway is ${p.html()}.` },
    { id: 'quiz', pick: 'Elif picks one of two problems at random on an exam and attempts to solve it.',
      Cs: 'S₁', Cev: 'picks problem 1', Cif: 'If she picks problem 1, the', Cnoun: 'probability of solving it correctly',
      Fs: 'S₂', Fev: 'picks problem 2', Fif: 'if she picks problem 2, the',
      As: 'D', Aev: 'solves it correctly', Anoun: 'solving it correctly', joint: 'picking problem 1 and solving it correctly',
      decide: (p) => `The probability that she picks problem 1 is ${p.html()}.` },
  ];
  const PCH = [F(1, 2), F(1, 3), F(2, 3), F(1, 4), F(3, 4), F(2, 5), F(3, 5)];
  const QCH = [F(1, 2), F(2, 3), F(1, 3), F(3, 4), F(1, 4), F(3, 5), F(4, 5), F(2, 5)];
  function courseCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      const ctx = notes ? CCTX[0] : rng.pick(CCTX);
      let p = rng.pick(PCH), q = rng.pick(QCH), qf = rng.pick(QCH);
      if (notes) { p = F(1, 2); q = F(2, 3); qf = F(1, 2); }
      const ans = p.mul(q);
      // method 2: population counting
      const Npop = p.d * q.d * qf.d;
      const nC = (Npop / p.d) * p.n, nCA = (nC / q.d) * q.n;
      const ans2 = fr(nCA, Npop);
      if (!ans.eq(ans2)) throw new Error('course: two methods mismatch');
      if (ans.lt(F(8, 100)) || ans.gt(F(6, 10))) continue;
      const pFA = F(1).sub(p).mul(qf), pCAc = p.mul(F(1).sub(q));
      if (pFA.isZero() || pCAc.isZero()) continue;
      return { kind: 'course', ctx, p, q, qf, ans, pFA, pCAc, Npop };
    }
    throw new Error('no suitable course-choice example found');
  }
  function courseTree(c, hl) {
    const { ctx, p, q, qf } = c;
    const one = F(1);
    return { type: 'tree', caption: 'Probability tree (edge = conditional probability, leaf = product)', nodes: [
      { id: 0, parent: null, label: 'Start' },
      { id: 1, parent: 0, label: ctx.Cs, edge: p.html(), hl },
      { id: 2, parent: 1, label: ctx.As, edge: q.html(), leaf: p.mul(q).html(), hl },
      { id: 3, parent: 1, label: ctx.As + 'ᶜ', edge: one.sub(q).html(), leaf: p.mul(one.sub(q)).html() },
      { id: 4, parent: 0, label: ctx.Fs, edge: one.sub(p).html() },
      { id: 5, parent: 4, label: ctx.As, edge: qf.html(), leaf: one.sub(p).mul(qf).html() },
      { id: 6, parent: 4, label: ctx.As + 'ᶜ', edge: one.sub(qf).html(), leaf: one.sub(p).mul(one.sub(qf)).html() },
    ] };
  }
  function courseExercise(c) {
    const { ctx, p, q, qf } = c;
    const isNotes = ctx.id === 'celine' && p.eq(F(1, 2)) && q.eq(F(2, 3)) && qf.eq(F(1, 2));
    const steps = [];
    steps.push(CH(
      `<b>Which product?</b> ${ctx.Cs}: person ${ctx.Cev}; ${ctx.As}: person ${ctx.Aev}. Which expression correctly writes P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs}∩${ctx.As})?`,
      `P(${ctx.Cs}) · P(${ctx.As} | ${ctx.Cs})`,
      [`P(${ctx.Cs}) · P(${ctx.Cs} | ${ctx.As})`, `P(${ctx.As} | ${ctx.Cs}) / P(${ctx.Cs})`, `P(${ctx.Cs}) + P(${ctx.As} | ${ctx.Cs})`],
      `Multiplication rule (Eq. 2.2): P(EF) = P(F)·P(E|F). Here ${ctx.Cs} occurs first, then ${ctx.As} given ${ctx.Cs}: P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs})·P(${ctx.As}|${ctx.Cs}).`,
      { keepOrder: true, viz: courseTree(c, false) }
    ));
    steps.push(NUM(
      `<b>Main result.</b> What is P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs}) · P(${ctx.As} | ${ctx.Cs})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${ctx.Cs}${ctx.As})`, c.ans)],
      `P(${ctx.Cs}${ctx.As}) = (${p.html()})(${q.html()}) = <b>${sh(c.ans)}</b>.${isNotes ? ' (Lecture notes: (1/2)(2/3) = 1/3.)' : ''}`,
      { hint: 'Multiply the two given probabilities.', viz: courseTree(c, true) }
    ));
    steps.push(NUM(
      `If ${ctx.Cs} occurs and ${ctx.As} does not: what is P(${ctx.Cs}∩${ctx.As}<sup>c</sup>) = P(${ctx.Cs}) · P(${ctx.As}<sup>c</sup> | ${ctx.Cs})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${ctx.Cs}${ctx.As}<sup>c</sup>)`, c.pCAc)],
      `P(${ctx.As}<sup>c</sup> | ${ctx.Cs}) = 1 − ${q.html()} = ${F(1).sub(q).html()} ⇒ ${p.html()} · ${F(1).sub(q).html()} = <b>${sh(c.pCAc)}</b>. Check: P(${ctx.Cs}${ctx.As}) + P(${ctx.Cs}${ctx.As}<sup>c</sup>) = ${sh(c.ans)} + ${sh(c.pCAc)} = ${p.html()} = P(${ctx.Cs}).`,
      { hint: 'P(Aᶜ|C) = 1 − P(A|C).', viz: courseTree(c, true) }
    ));
    steps.push(NUM(
      `Other branch: P(${ctx.Fs}∩${ctx.As}) (person ${ctx.Fev}, then ${ctx.Aev}). For this branch P(${ctx.As} | ${ctx.Fs}) = ${qf.html()} and P(${ctx.Fs}) = 1 − P(${ctx.Cs}). What is P(${ctx.Fs}${ctx.As})? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(`P(${ctx.Fs}${ctx.As})`, c.pFA)],
      `P(${ctx.Fs}) = 1 − ${p.html()} = ${F(1).sub(p).html()} ⇒ P(${ctx.Fs}${ctx.As}) = ${F(1).sub(p).html()} · ${qf.html()} = <b>${sh(c.pFA)}</b>.`,
      { hint: 'Same multiplication rule on the other branch.', viz: courseTree(c, true) }
    ));
    return {
      title: isNotes ? 'Multiplication rule · Celine (Lecture notes example)' : 'Multiplication rule · P(CA) = P(C) P(A|C)',
      statement: `<p>${ctx.pick} ${ctx.decide(p, isNotes)} ${ctx.Cif} ${ctx.Cnoun} is <b>${q.html()}</b>; ${ctx.Fif} probability of ${ctx.Anoun} is <b>${qf.html()}</b>.<br>Events — ${ctx.Cs}: ${ctx.Cev}; ${ctx.Fs}: ${ctx.Fev}; ${ctx.As}: ${ctx.Aev} (regardless of which option was chosen).</p>
        <p>What is the probability P(${ctx.Cs}${ctx.As}) of <b>${ctx.joint}</b>?</p>${modelRule}${NUMNOTE}`,
      viz: courseTree(c, false),
      steps,
      data: { kind: 'course', ctx: ctx.id, p, q, qf, answer: c.ans },
      solution: `P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs})P(${ctx.As}|${ctx.Cs}) = (${p.html()})(${q.html()}) = <b>${sh(c.ans)}</b>.`,
    };
  }

  // ---- deck of cards: 4 hands of 13, each hand has 1 ace
  const RANKS = [['ace', 'aces'], ['king', 'kings'], ['jack', 'jacks'], ['queen', 'queens']];
  function acesProduct(t) {
    const out = [];
    let cards = 52, k = 4;
    for (let i = 0; i < t; i++) {
      out.push(fr(BigInt(k) * C.C(cards - k, 12), C.C(cards, 13)));
      cards -= 13; k -= 1;
    }
    return out;
  }
  function acesDirect(t) {
    const f = C.fact;
    const num = (f(4) / f(4 - t)) * (f(48) / (f(12) ** BigInt(t) * f(48 - 12 * t))) * (f(52 - 13 * t) / f(13) ** BigInt(4 - t));
    const den = f(52) / f(13) ** 4n;
    return fr(num, den);
  }
  function acesCase(rng, notes) {
    const t = notes ? 4 : rng.pick([2, 4, 4]);
    const rk = notes ? RANKS[0] : rng.pick(RANKS);
    const cond = acesProduct(t);
    const ans = cond.reduce((x, y) => x.mul(y), F(1));
    const ans2 = acesDirect(t);
    if (!ans.eq(ans2)) throw new Error('aces: two methods mismatch');
    if (t === 4) { // method 3: sequential placement (1 · 39/51 · 26/50 · 13/49) and 2197/20825
      const seq = F(39, 51).mul(F(26, 50)).mul(F(13, 49));
      if (!ans.eq(seq) || !ans.eq(F(2197, 20825))) throw new Error('aces: sequential placement ≠ multiplication');
    }
    return { kind: 'aces', t, rk, cond, ans };
  }
  function acesViz(c, shown) {
    const rows = [], cells = [], cls = [];
    let cards = 52, k = 4;
    for (let i = 0; i < c.t; i++) {
      rows.push(`Hand ${i + 1}`);
      cells.push([cards, k, i < shown ? sh(c.cond[i]) : '?']);
      cls.push(['', '', i < shown ? 'hl' : '']);
      cards -= 13; k -= 1;
    }
    return { type: 'matrix', caption: 'Dealing stages (given E<sub>1</sub>…E<sub>i−1</sub> occurred: remaining cards / remaining ' + c.rk[1] + ')', corner: 'hand', rowLabels: rows, colLabels: ['Remaining cards', `Remaining ${c.rk[1]}`, `P(E<sub>i</sub> | prev)`], cells, cls };
  }
  function acesExercise(c) {
    const { t, rk, cond, ans } = c;
    const isNotes = t === 4 && rk[0] === 'ace';
    const EL = (i) => `P(${E_(i)}${i > 1 ? ' | ' + Array.from({ length: i - 1 }, (_, u) => E_(u + 1)).join('') : ''})`;
    const formulas = [
      `C(4, 1)·C(48, 12) / C(52, 13)`,
      `C(3, 1)·C(36, 12) / C(39, 13)`,
      `C(2, 1)·C(24, 12) / C(26, 13)`,
      `C(1, 1)·C(12, 12) / C(13, 13) = 1`,
    ];
    const steps = [];
    steps.push(NUM(
      `<b>Hand 1.</b> What is ${EL(1)} = C(4, 1)·C(48, 12) / C(52, 13) (hand 1 gets 13 cards: exactly 1 of the 4 ${rk[1]} and 12 of the 48 other cards)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(EL(1), cond[0])],
      `${formulas[0]} = <b>${sh(cond[0])}</b>.`,
      { hint: 'For hand 1, all 52 cards and 4 ' + rk[1] + ' are available.', viz: acesViz(c, 0) }
    ));
    steps.push(CH(
      `<b>Hand 2.</b> Given E<sub>1</sub> (hand 1 got exactly 1 ${rk[0]}), 39 cards and 3 ${rk[1]} remain. Which expression is ${EL(2)}?`,
      `C(3, 1)·C(36, 12) / C(39, 13)`,
      [`C(4, 1)·C(48, 12) / C(52, 13)`, `C(3, 1)·C(36, 13) / C(39, 13)`, `C(3, 1)·C(39, 12) / C(39, 13)`],
      `Of the remaining 39 cards, 3 are ${rk[1]}; hand 2 draws 13 cards with 1 ${rk[0]} + 12 from the 36 other cards: ${formulas[1]}. (Conditional probability = sample space reduced by E<sub>1</sub>.)`,
      { keepOrder: true }
    ));
    steps.push(NUM(
      `What is ${EL(2)} numerically? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld(EL(2), cond[1])],
      `${formulas[1]} = <b>${sh(cond[1])}</b>.`,
      { hint: '39 cards remain, 3 ' + rk[1] + '.', viz: acesViz(c, 1) }
    ));
    if (t === 4) {
      steps.push(NUM(
        `What are ${EL(3)} (26 cards left, 2 ${rk[1]}) and ${EL(4)} (13 cards left, 1 ${rk[0]})? <span class="muted">(Fraction or 4 decimals.)</span>`,
        [fld(EL(3), cond[2]), fld(EL(4), cond[3])],
        `${EL(3)} = ${formulas[2]} = <b>${sh(cond[2])}</b>. In the final hand, the only remaining ${rk[0]} must be among the remaining 13 cards, so ${EL(4)} = <b>1</b>.`,
        { hint: 'For hand 3: 26 cards with 2 ' + rk[1] + '; for hand 4: 13 cards with 1 ' + rk[0] + '.', viz: acesViz(c, 4) }
      ));
    }
    steps.push(NUM(
      `<b>Multiplication rule.</b> What is p = P(${Array.from({ length: t }, (_, i) => E_(i + 1)).join('')}) = ${Array.from({ length: t }, (_, i) => EL(i + 1)).join(' · ')}? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('p', ans)],
      `${cond.map((x) => x.html()).join(' · ')} = <b>${sh(ans)}</b>.${isNotes ? ' (Lecture notes Week 4 p.24: same product; result 2197/20825.)' : ''}`,
      { hint: 'Multiply the conditional probabilities and simplify.', viz: acesViz(c, t) }
    ));
    if (t === 4) {
      steps.push(NUM(
        `<b>Sequential placement (second method).</b> Place the 4 ${rk[1]} one by one: the 1st goes to some hand (prob. 1); the 2nd must land in a <b>different</b> hand: 39/51; the 3rd in one of the remaining two hands: 26/50; the 4th in the last hand: 13/49. What is the product? <span class="muted">(Fraction or 4 decimals.)</span>`,
        [fld('1 · 39/51 · 26/50 · 13/49', ans)],
        `39·26·13 / (51·50·49) = 13182/124950 = <b>${sh(ans)}</b> — identical to the product of the three binomial fractions. (Also by position counting: 13⁴ / C(52, 4) = 28,561 / 270,725 = 2197/20825.)`,
        { hint: 'Denominator 51·50·49, numerator 39·26·13.' }
      ));
    } else {
      steps.push(NUM(
        `<b>Second method via position counting.</b> The 52 card positions are partitioned into 4 blocks (hands); the positions of the 4 ${rk[1]} are equally likely among C(52, 4) 4-element subsets. For both block 1 (13 positions) and block 2 to contain 1 ${rk[0]} each: 13 · 13 · C(26, 2) (remaining 2 cards in the 26 positions of blocks 3–4). What is p = 13·13·C(26, 2) / C(52, 4)? <span class="muted">(Fraction or 4 decimals.)</span>`,
        [fld('13·13·C(26,2) / C(52,4)', ans)],
        `13·13·${C.C(26, 2)} = ${13n * 13n * C.C(26, 2)}; C(52, 4) = ${C.C(52, 4)} ⇒ <b>${sh(ans)}</b> — matches P(E<sub>1</sub>)·P(E<sub>2</sub>|E<sub>1</sub>) from the multiplication rule.`,
        { hint: 'C(26, 2) = 325; C(52, 4) = 270,725.' }
      ));
    }
    return {
      title: isNotes ? 'Multiplication rule · 1 ace per hand (Lecture notes example)' : `Multiplication rule · dealing cards (${rk[1]})`,
      statement: `<p>An ordinary deck of 52 cards (containing 4 ${rk[1]}) is randomly dealt into <b>4 hands of 13 cards each</b>. Let ${E_('i')}: hand i has <b>exactly one ${rk[0]}</b>. What is the probability p = P(${Array.from({ length: t }, (_, i) => E_(i + 1)).join('')}) that ${t === 4 ? `<b>each hand has one ${rk[0]}</b>` : `<b>each of the first two hands has exactly one ${rk[0]}</b>`}? Use the <b>multiplication rule</b>.</p>${modelRule}${NUMNOTE}`,
      viz: acesViz(c, 0),
      steps,
      data: { kind: 'aces', t, answer: ans, parts: cond },
      solution: `p = ${cond.map((x) => x.html()).join(' · ')} = <b>${sh(ans)}</b>.`,
    };
  }

  PT.registerDrill({
    id: 'multiplication-rule',
    topic: '3.2',
    title: 'Multiplication rule',
    description: 'P(E₁E₂…Eₙ) = P(E₁)P(E₂|E₁)…: drawing without replacement, weighted draw, P(CA) = P(C)P(A|C) (course choice), and card dealing (one ace per hand).',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (Celine 1/3, urn 8R 4W 14/33, weighted, aces 2197/20825)', type: 'checkbox', default: false },
      { key: 'scenario', label: 'Scenario', type: 'select', default: 'mix', choices: [
        { value: 'mix', label: 'Mixed' }, { value: 'urn', label: 'Without replacement' }, { value: 'weighted', label: 'Weighted draw' },
        { value: 'course', label: 'P(CA) = P(C)P(A|C)' }, { value: 'aces', label: 'Card dealing (aces)' }] },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const notes = !!opts.notes;
      let scen = opts.scenario || 'mix';
      if (scen === 'mix') scen = notes ? rng.pick(['urn', 'weighted', 'course', 'aces']) : rng.pick(['urn', 'urn', 'weighted', 'course', 'course', 'aces']);
      if (scen === 'urn') return urnExercise(urnCase(rng, notes));
      if (scen === 'weighted') return wurnExercise(wurnCase(rng, notes));
      if (scen === 'course') return courseExercise(courseCase(rng, notes));
      return acesExercise(acesCase(rng, notes));
    },
    urnCase, wurnCase, courseCase, acesCase, acesProduct, acesDirect,
  });

  /* ====================================================================================================
     3.3 · total-probability
     ==================================================================================================== */
  const TPCTX = [
    { id: 'machine', kmin: 2, kmax: 4, parts: ['Machine A', 'Machine B', 'Machine C', 'Machine D'], short: ['M₁', 'M₂', 'M₃', 'M₄'], sh: ['M<sub>1</sub>', 'M<sub>2</sub>', 'M<sub>3</sub>', 'M<sub>4</sub>'],
      intro: (k) => `In a factory, all items are produced by one of ${k} machines. One item is selected at random.`,
      share: 'share of production', rate: 'defective probability', E: 'the selected item is defective', Ec: 'is non-defective', Eq: 'the probability that the selected item is defective' },
    { id: 'insurance', kmin: 2, kmax: 2, parts: ['Accident-prone people', 'Non-accident-prone people'], short: ['A', 'N'], sh: ['A', 'N'],
      intro: () => 'An insurance company classifies people into two groups: accident-prone and not accident-prone. A new policyholder is selected at random.',
      share: 'share of population', rate: 'probability of an accident within a year', E: 'the person has an accident within a year', Ec: 'has no accident', Eq: 'the probability that the new policyholder has an accident within a year' },
    { id: 'flashlight', kmin: 3, kmax: 3, parts: ['Type 1 flashlight', 'Type 2 flashlight', 'Type 3 flashlight'], short: ['T₁', 'T₂', 'T₃'], sh: ['T<sub>1</sub>', 'T<sub>2</sub>', 'T<sub>3</sub>'],
      intro: () => 'A bin contains 3 types of disposable flashlights. One flashlight is chosen at random from the bin.',
      share: 'share in bin', rate: 'probability of lasting over 100 hours', E: 'the selected flashlight lasts over 100 hours', Ec: 'does not last over 100 hours', Eq: 'the probability that the chosen flashlight lasts over 100 hours' },
    { id: 'supplier', kmin: 2, kmax: 3, parts: ['Supplier X', 'Supplier Y', 'Supplier Z'], short: ['X', 'Y', 'Z'], sh: ['X', 'Y', 'Z'],
      intro: (k) => `A company receives supplies from ${k} suppliers. One delivery is chosen at random.`,
      share: 'share of deliveries', rate: 'on-time probability', E: 'the delivery arrives on time', Ec: 'arrives late', Eq: 'the probability that the chosen delivery arrives on time' },
  ];
  const TP_NOTES = [
    { ctx: 'insurance', shares: [30, 70], rates: [40, 20] },
    { ctx: 'flashlight', shares: [20, 30, 50], rates: [70, 40, 30] },
  ];

  function tpCompute(shares, rates) {
    const k = shares.length;
    const joint = shares.map((s, i) => fr(s * rates[i], 10000)); // P(E∩Fi)
    const PE = joint.reduce((x, y) => x.add(y), F(0));
    // method 2: integer percentage count out of 10^4
    const cnt = shares.map((s, i) => s * rates[i]);
    const PE2 = fr(sum(cnt), 10000);
    // method 3: 1 − P(Eᶜ)
    const PEc = shares.map((s, i) => fr(s * (100 - rates[i]), 10000)).reduce((x, y) => x.add(y), F(0));
    if (!PE.eq(PE2) || !F(1).sub(PEc).eq(PE)) throw new Error('total: methods mismatch');
    return { k, joint, PE, PEc };
  }
  function tpCase(rng, notes, whichNote) {
    if (notes) {
      const nt = TP_NOTES[whichNote == null ? rng.int(0, 1) : whichNote];
      return Object.assign({ ctx: TPCTX.find((x) => x.id === nt.ctx), shares: nt.shares, rates: nt.rates }, tpCompute(nt.shares, nt.rates));
    }
    for (let tries = 0; tries < 500; tries++) {
      const ctx = rng.pick(TPCTX);
      const k = rng.int(ctx.kmin, ctx.kmax);
      const shares = [];
      let left = 100;
      for (let i = 0; i < k - 1; i++) { const s = rng.int(2, 14) * 5; shares.push(s); left -= s; }
      if (left < 10 || left > 70) continue;
      shares.push(left);
      if (shares.some((s) => s < 10 || s > 70)) continue;
      const rates = shares.map(() => rng.int(2, 18) * 5);
      if (Math.max(...rates) === Math.min(...rates)) continue;
      const m = tpCompute(shares, rates);
      if (m.PE.lt(F(1, 10)) || m.PE.gt(F(9, 10))) continue;
      const sorted = m.joint.slice().sort((x, y) => y.cmp(x));
      if (sorted[0].eq(sorted[1])) continue; // unique dominant branch
      const mean = rates.reduce((x, y) => x + y, 0) / k / 100;
      if (Math.abs(m.PE.toNumber() - mean) < 1e-9) continue; // keep simple-average distractor wrong
      return Object.assign({ ctx, shares, rates }, m);
    }
    throw new Error('no suitable total-probability example found');
  }
  function tpTree(c, hl) {
    const nodes = [{ id: 0, parent: null, label: 'Start' }];
    let id = 1;
    c.shares.forEach((s, i) => {
      const pid = id++;
      nodes.push({ id: pid, parent: 0, label: c.ctx.short[i], edge: (s / 100).toString() });
      const q = c.rates[i];
      nodes.push({ id: id++, parent: pid, label: 'E', edge: (q / 100).toString(), leaf: d4(c.joint[i]), hl: hl === 'E' });
      nodes.push({ id: id++, parent: pid, label: 'Eᶜ', edge: ((100 - q) / 100).toString(), leaf: d4(fr(s * (100 - q), 10000)) });
    });
    return { type: 'tree', caption: 'Probability tree (edge = probability; leaf = product P(Fᵢ)·P(·|Fᵢ))', nodes };
  }
  function tpBars(c) {
    const vals = c.joint.map((x) => x.toNumber());
    const mx = vals.indexOf(Math.max(...vals));
    return { type: 'bars', caption: 'P(E∩Fᵢ) = P(Fᵢ)·P(E|Fᵢ)  (green: largest branch)', labels: c.ctx.short.slice(0, vals.length), values: vals, highlight: [mx], decimals: 4, valueLabels: c.joint.map((x) => d4(x)) };
  }
  function tpExercise(c) {
    const { ctx, shares, rates, joint, PE, PEc, k } = c;
    const isNotes = (ctx.id === 'insurance' && shares[0] === 30 && rates[0] === 40) || (ctx.id === 'flashlight' && shares[0] === 20 && rates[0] === 70);
    const names = ctx.sh;
    const steps = [];
    // 1) identify partition
    const optCorrect = `{${names.slice(0, k).join(', ')}}`;
    const wrong = [];
    wrong.push(k > 1 ? `{${names.slice(0, k - 1).join(', ')}}` : `{${names[0]}}`);
    wrong.push(`{${names[0]}, E}`);
    wrong.push(`{${names[0]} ∪ ${names[1]}, ${names[1]}${k > 2 ? ' ∪ ' + names[2] : ''}}`);
    steps.push(CH(
      `<b>Partition.</b> E: "${ctx.E}". To apply the law of total probability, which collection of events forms a <b>partition</b> (mutually exclusive events whose union is the whole sample space)?`,
      optCorrect, wrong,
      `${optCorrect}: each item/person belongs to exactly one class ⇒ the F<sub>i</sub> are pairwise mutually exclusive and ∪F<sub>i</sub> = S, i.e., ΣP(F<sub>i</sub>) = ${shares.map((x) => x + '%').join(' + ')} = 100%. In the others, either the union does not cover S or the events overlap.`,
      { keepOrder: false, viz: tpTree(c, null) }
    ));
    // 2) branches
    steps.push(NUM(
      `<b>Each branch.</b> Find P(E∩F<sub>i</sub>) = P(F<sub>i</sub>)·P(E|F<sub>i</sub>). <span class="muted">(Decimal; up to 4 places.)</span>`,
      joint.map((x, i) => fld(`P(E∩${names[i]})`, x)),
      joint.map((x, i) => `P(E∩${names[i]}) = ${shares[i] / 100} · ${rates[i] / 100} = <b>${d4(x)}</b>`).join('<br>'),
      { hint: 'Along each branch of the tree, multiply the two edge probabilities.', viz: [tpTree(c, 'E'), tpBars(c)] }
    ));
    // 3) total
    steps.push(NUM(
      `<b>Law of total probability.</b> What is P(E) = Σ P(E|F<sub>i</sub>)P(F<sub>i</sub>)? <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(E)', PE)],
      `P(E) = ${joint.map((x) => d4(x)).join(' + ')} = <b>${d4(PE)}</b> (= ${sh(PE)}). Since E = ∪(E∩F<sub>i</sub>) is a union of mutually exclusive pieces, the probabilities add.${isNotes ? (ctx.id === 'insurance' ? ' (Lecture notes Week 3 p.56: (.4)(.3) + (.2)(.7) = .26.)' : ' (Lecture notes Week 5 p.19: .41.)') : ''}`,
      { hint: 'Sum the branch contributions.', viz: [tpTree(c, 'E'), tpBars(c)] }
    ));
    // 4) complement
    steps.push(NUM(
      `<b>Check via complement.</b> Apply the same law to E<sup>c</sup>: what is P(E<sup>c</sup>) = ΣP(E<sup>c</sup>|F<sub>i</sub>)P(F<sub>i</sub>)? We should have P(E) + P(E<sup>c</sup>) = 1. <span class="muted">(Fraction or 4 decimals.)</span>`,
      [fld('P(Eᶜ)', PEc)],
      `P(E<sup>c</sup>) = ${shares.map((s, i) => `${s / 100}·${(100 - rates[i]) / 100}`).join(' + ')} = <b>${d4(PEc)}</b>; ${d4(PE)} + ${d4(PEc)} = 1.`,
      { hint: 'P(Eᶜ|Fᵢ) = 1 − P(E|Fᵢ).', viz: tpTree(c, null) }
    ));
    // 5) dominant branch
    const mxI = joint.reduce((bi, x, i) => (x.gt(joint[bi]) ? i : bi), 0);
    const domOpts = names.slice(0, k).map((nm) => `${nm} branch (largest P(E∩${nm}))`);
    steps.push(CH(
      `<b>Which branch contributes the most to P(E)?</b>`,
      domOpts[mxI], domOpts.filter((_, i) => i !== mxI),
      `Contributions: ${joint.map((x, i) => `${names[i]}: ${d4(x)}`).join('; ')}. A branch's contribution depends on both its weight P(F<sub>i</sub>) and P(E|F<sub>i</sub>) — even the branch with the largest conditional probability may not dominate if its share is small.`,
      { keepOrder: false, viz: tpBars(c) }
    ));
    // 6) weighted average
    const mean = rates.reduce((x, y) => x + y, 0) / k / 100;
    const lo = Math.min(...rates) / 100, hi = Math.max(...rates) / 100;
    steps.push(CH(
      `The values of P(E|F<sub>i</sub>) are ${rates.map((r) => r / 100).join(', ')}. Which statement is true for P(E)?`,
      `${lo} ≤ P(E) ≤ ${hi}: P(E) is a <b>weighted average</b> of the conditional probabilities (weights P(F<sub>i</sub>))`,
      [`P(E) = (${rates.map((r) => r / 100).join(' + ')}) / ${k} = ${+mean.toFixed(4)} (simple average)`, `P(E) = ${rates.map((r) => r / 100).join(' + ')} = ${+(sum(rates) / 100).toFixed(4)} (sum of conditional probabilities)`, `P(E) &gt; ${hi}`],
      `The weights P(F<sub>i</sub>) are nonnegative and sum to 1 ⇒ P(E) = ΣP(F<sub>i</sub>)P(E|F<sub>i</sub>) lies between the smallest and largest P(E|F<sub>i</sub>). The simple average holds only when all P(F<sub>i</sub>) are equal (Ross Eq. 3.1: "weighted average").`,
      { keepOrder: false }
    ));
    const lines = ctx.parts.slice(0, k).map((nm, i) => `<li><b>${nm}</b>: ${ctx.share} ${shares[i]}%; ${ctx.rate} ${rates[i]}%</li>`).join('');
    return {
      title: isNotes ? `Law of total probability · ${ctx.id === 'insurance' ? 'insurance' : 'flashlights'} (Lecture notes example)` : 'Law of total probability · partition',
      statement: `<p>${ctx.intro(k)}</p><ul>${lines}</ul>
        <p>E: ${ctx.E}. What is ${ctx.Eq}, P(E)?</p>
        <div class="model">P(E) = Σ<sub>i</sub> P(E | F<sub>i</sub>) P(F<sub>i</sub>)  ({F<sub>i</sub>} is a partition)</div>${NUMNOTE}`,
      viz: tpTree(c, null),
      steps,
      data: { kind: 'total', ctx: ctx.id, shares, rates, answer: PE },
      solution: `P(E) = ${shares.map((s, i) => `(${rates[i] / 100})(${s / 100})`).join(' + ')} = <b>${d4(PE)}</b>.`,
    };
  }

  PT.registerDrill({
    id: 'total-probability',
    topic: '3.3',
    title: 'Law of total probability (partition)',
    description: 'Factory/machines, insurance, flashlights, suppliers: 2–4 part partition; each branch product P(Fᵢ)P(E|Fᵢ), total P(E), probability tree, and bar chart.',
    options: [{ key: 'notes', label: 'Use lecture notes examples (insurance 0.26, flashlights 0.41)', type: 'checkbox', default: false }],
    generate(rng, opts) {
      opts = opts || {};
      return tpExercise(tpCase(rng, !!opts.notes, opts.which));
    },
    NOTES: TP_NOTES,
    TPCTX,
    tpCase,
    tpCompute,
  });
})();
