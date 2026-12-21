/* English translation of ../rv-basic.js — keep logic in sync */
/* Chapter 4a Drills · 4.1 (PMF, CDF), 4.2 (E[X], E[g(X)]), 4.3 (Variance and aX+b)
   Source: Week 6 p.27–72; Week 7 p.1–12.
   Four generators:
     1) 'rv-pmf-cdf'    (4.1) — PMF table/formula → normalizing constant c/k, CDF F(a), P(a < X ≤ b) / P(X ≥ m)
     2) 'rv-cdf-to-pmf' (4.1) — Recovering PMF from step-function CDF table, jump vs flat region, interval probabilities
     3) 'rv-egx'        (4.2) — E[g(X)] two ways (PMF of Y vs Prop. 4.1), seasonal stocking (Eq. 4.1), quiz order (V_i P_i/(1−P_i))
     4) 'rv-mean-var'   (4.3) — E[X], E[X²], Var(X) = E[X²]−μ², SD(X), E[aX+b], Var(aX+b) = a²Var(X)

   All exact calculations use PT.Frac (BigInt) and are verified by a second independent method (throws on mismatch).
   Each exercise exposes a `data` object for tests and a public `lib` helper. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Frac = PT.Frac;
  const ZERO = F(0);
  const ONE = F(1);

  // ------------------------------------------------------------------ helpers
  function pf(x) {
    x = F(x);
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const fd = (x) => {
    x = F(x);
    return x.isInt() ? x.html() : `${x.html()} ≈ ${x.dec(4)}`;
  };
  const sgnB = (b) => (b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`);
  const linStr = (a, b) => {
    const ax = a === 1 ? 'X' : a === -1 ? '−X' : `${a < 0 ? '−' + Math.abs(a) : a}X`;
    return ax + sgnB(b);
  };
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) =>
    Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);

  // Independent stats engine: computes Var(X) two ways and throws on mismatch
  function statsExact(xs, ps) {
    const xf = xs.map(F);
    const pfArr = ps.map(F);
    const sumP = pfArr.reduce((s, p) => s.add(p), ZERO);
    if (!sumP.eq(ONE)) throw new Error('PMF sum is not 1: ' + sumP.toString());
    if (pfArr.some((p) => p.lt(ZERO))) throw new Error('Negative PMF');
    const mu = xf.reduce((s, x, i) => s.add(x.mul(pfArr[i])), ZERO);
    const ex2 = xf.reduce((s, x, i) => s.add(x.mul(x).mul(pfArr[i])), ZERO);
    const varShort = ex2.sub(mu.mul(mu));
    // Second method: direct definition Σ (x − μ)² p(x)
    const varDef = xf.reduce((s, x, i) => {
      const d = x.sub(mu);
      return s.add(d.mul(d).mul(pfArr[i]));
    }, ZERO);
    if (!varShort.eq(varDef)) throw new Error('Variance verification mismatch');
    if (varShort.lt(ZERO)) throw new Error('Negative variance');
    const cdf = [];
    let acc = ZERO;
    for (let i = 0; i < pfArr.length; i++) {
      acc = acc.add(pfArr[i]);
      cdf.push(acc);
    }
    if (!cdf[cdf.length - 1].eq(ONE)) throw new Error('Final CDF value is not 1');
    return { xs, ps: pfArr, cdf, mu, ex2, vari: varShort, sd: Math.sqrt(varShort.toNumber()) };
  }

  function evalCdf(xs, cdf, a) {
    let v = ZERO;
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] <= a) v = cdf[i];
      else break;
    }
    return v;
  }

  function pmfBars(xs, ps, hl, caption) {
    return {
      type: 'bars',
      labels: xs.map(String),
      values: ps.map((p) => p.toNumber()),
      valueLabels: ps.map(pf),
      highlight: hl || [],
      decimals: 3,
      yLabel: 'p(x)',
      caption: caption || 'Probability mass function p(x)',
    };
  }

  function pmfCdfTable(xs, ps, cdf, stage, hlCol) {
    const q = (show, v) => (show ? v : '?');
    const rowP = ps.map((p) => q(stage >= 1, pf(p)));
    const rowF = cdf.map((c) => q(stage >= 2, pf(c)));
    const cells = [rowP, rowF];
    const cls = [
      xs.map((_, j) => (stage >= 1 && hlCol && hlCol.p && hlCol.p.includes(j) ? 'hl' : '')),
      xs.map((_, j) => (stage >= 2 && hlCol && hlCol.f && hlCol.f.includes(j) ? 'hl' : '')),
    ];
    return {
      type: 'matrix',
      caption: 'PMF and CDF table',
      corner: 'x',
      colLabels: xs.map(String),
      rowLabels: ['p(x)', 'F(x)'],
      cells,
      cls,
    };
  }

  // =========================================================================
  // 1) rv-pmf-cdf (4.1)
  // =========================================================================
  function fact(n) {
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function genPmfCdf(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const mode = opts.mode || 'mix';

    let xs, weights, formulaDesc, intro, cLabel, src, qKind;
    if (notes) {
      // Week 6 p.40–41 Car dealership: p(x) = k x² / x!, x = 1, 2, 3, 4
      xs = [1, 2, 3, 4];
      weights = xs.map((x) => F(x * x).div(fact(x))); // 1, 2, 3/2, 2/3 -> sum = 31/6
      cLabel = 'k';
      formulaDesc = 'p(x) = k · x<sup>2</sup> / x!, &nbsp; x = 1, 2, 3, 4 &nbsp; (0 elsewhere)';
      intro =
        'A car dealership models the number of cars sold per week <b>X</b> with the following probability mass function (Week 6 p.40–41):';
      src = 'Week 6 p.40–41 (car dealership)';
      qKind = 'dealer';
    } else {
      const useFormula = mode === 'formula' || (mode === 'mix' && rng.chance(0.55));
      cLabel = useFormula ? 'k' : 'c';
      if (useFormula) {
        const fam = rng.pick(['lin', 'sq', 'inv', 'fact']);
        const n = rng.pick([4, 5]);
        const start = fam === 'inv' || fam === 'fact' ? 1 : rng.pick([0, 1]);
        xs = Array.from({ length: n }, (_, i) => start + i);
        if (fam === 'lin') {
          const d = rng.int(1, 3);
          weights = xs.map((x) => F(x + d));
          formulaDesc = `p(x) = k · (x + ${d}), &nbsp; x ∈ {${xs.join(', ')}}`;
        } else if (fam === 'sq') {
          weights = xs.map((x) => F(x * x + 1));
          formulaDesc = `p(x) = k · (x<sup>2</sup> + 1), &nbsp; x ∈ {${xs.join(', ')}}`;
        } else if (fam === 'inv') {
          weights = xs.map((x) => ONE.div(x));
          formulaDesc = `p(x) = k / x, &nbsp; x ∈ {${xs.join(', ')}}`;
        } else {
          xs = [1, 2, 3, 4];
          const pwr = rng.pick([1, 2]);
          weights = xs.map((x) => F(pwr === 1 ? x : x * x).div(fact(x)));
          formulaDesc = `p(x) = k · ${pwr === 1 ? 'x' : 'x<sup>2</sup>'} / x!, &nbsp; x = 1, 2, 3, 4`;
        }
        intro = 'A discrete random variable <b>X</b> has the following probability mass function:';
        src = null;
        qKind = 'random';
      } else {
        const n = rng.pick([4, 5]);
        const start = rng.pick([0, 1, -1]);
        xs = Array.from({ length: n }, (_, i) => start + i);
        weights = xs.map(() => F(rng.int(1, 5)));
        const rowW = weights.map((w) => (w.eq(ONE) ? 'c' : `${w.html()}c`));
        formulaDesc = `<table class="mtx"><tr><th>x</th>${xs.map((x) => `<th>${x}</th>`).join('')}</tr><tr><th>p(x)</th>${rowW.map((w) => `<td>${w}</td>`).join('')}</tr></table>`;
        intro = 'The probability mass function of a discrete random variable <b>X</b> is given in the table in terms of an unknown constant <b>c &gt; 0</b>:';
        src = null;
        qKind = 'table';
      }
    }

    const sumW = weights.reduce((s, w) => s.add(w), ZERO);
    const cVal = ONE.div(sumW);
    const ps = weights.map((w) => cVal.mul(w));
    const st = statsExact(xs, ps);

    // Independent check: sum of probabilities
    if (!ps.reduce((a, b) => a.add(b), ZERO).eq(ONE)) throw new Error('pmf sum error');

    // CDF and interval questions
    let cdfPts, aIdx, bIdx, geIdx, midPt;
    if (notes) {
      // Week 6 p.40–41: k = 6/31, P(X ≥ 2) = 25/31, F(1)=6/31, F(2)=18/31, F(3)=27/31, F(4)=1
      cdfPts = [1, 2, 3];
      aIdx = 0; // x=1
      bIdx = 2; // x=3 -> P(1 < X ≤ 3) = F(3) - F(1) = 21/31
      geIdx = 1; // P(X ≥ 2) = 25/31
      midPt = 2.5;
    } else {
      cdfPts = [xs[0], xs[1], xs[xs.length - 2]];
      aIdx = 0;
      bIdx = xs.length - 2;
      geIdx = 1;
      midPt = xs[1] + 0.5;
    }

    const aVal = xs[aIdx];
    const bVal = xs[bIdx];
    const pInterval = st.cdf[bIdx].sub(st.cdf[aIdx]); // P(a < X ≤ b) = F(b) - F(a)
    // Independent check: direct PMF sum
    const pIntervalDirect = ps.slice(aIdx + 1, bIdx + 1).reduce((s, p) => s.add(p), ZERO);
    if (!pInterval.eq(pIntervalDirect)) throw new Error('P(a < X ≤ b) mismatch');

    const geVal = xs[geIdx];
    const pGe = ONE.sub(st.cdf[geIdx - 1]);
    const pGeDirect = ps.slice(geIdx).reduce((s, p) => s.add(p), ZERO);
    if (!pGe.eq(pGeDirect)) throw new Error('P(X ≥ k) mismatch');

    const fMid = evalCdf(xs, st.cdf, midPt);
    const fMidStr = pf(fMid);

    const v0 = {
      type: 'matrix',
      caption: 'PMF with unknown constant',
      corner: 'x',
      colLabels: xs.map(String),
      rowLabels: ['p(x)'],
      cells: [weights.map((w) => (w.eq(ONE) ? cLabel : `${pf(w)}·${cLabel}`))],
    };
    const v1 = [pmfBars(xs, ps, [], 'Normalized PMF'), pmfCdfTable(xs, ps, st.cdf, 1)];
    const v2 = [pmfBars(xs, ps, [], 'PMF'), pmfCdfTable(xs, ps, st.cdf, 2)];
    const hlRange = [];
    for (let i = aIdx + 1; i <= bIdx; i++) hlRange.push(i);
    const v3 = [
      pmfBars(xs, ps, hlRange, `Highlighted: P(${aVal} < X ≤ ${bVal}) = ${pf(pInterval)}`),
      pmfCdfTable(xs, ps, st.cdf, 2, { p: hlRange, f: [aIdx, bIdx] }),
    ];

    const steps = [
      numStep({
        prompt: `Use the PMF condition (Σ p(x) = 1) to find the constant <b>${cLabel}</b>.`,
        fields: [{ label: cLabel, answer: cVal }],
        hint: `Sum the coefficients over all x values: (${weights.map(pf).join(' + ')})·${cLabel} = 1.`,
        explain: `Σ p(x) = (${weights.map(pf).join(' + ')})·${cLabel} = (${pf(sumW)})·${cLabel} = 1 ⇒ <b>${cLabel} = ${fd(cVal)}</b>. Thus p(x) values are: ${xs.map((x, i) => `p(${x})=${pf(ps[i])}`).join(', ')}.`,
        vizDuring: v0,
        viz: v1,
      }),
      numStep({
        prompt: `Compute the cumulative distribution function <b>F(x) = P(X ≤ x)</b> at the first three points.`,
        fields: cdfPts.map((x) => ({ label: `F(${x})`, answer: evalCdf(xs, st.cdf, x) })),
        hint: 'Accumulate probabilities as F(x<sub>i</sub>) = F(x<sub>i−1</sub>) + p(x<sub>i</sub>).',
        explain: xs
          .map((x, i) => `F(${x}) = ${i === 0 ? `p(${x})` : `F(${xs[i - 1]}) + p(${x})`} = <b>${pf(st.cdf[i])}</b>`)
          .join(' · '),
        viz: v2,
      }),
      numStep({
        prompt: notes
          ? `Find the probability that the dealership sells <b>at least 2 cars</b> in a week, P(X ≥ 2), and P(${aVal} &lt; X ≤ ${bVal}).`
          : `Find <b>P(X ≥ ${geVal})</b> and <b>P(${aVal} &lt; X ≤ ${bVal})</b>.`,
        fields: [
          { label: `P(X ≥ ${geVal})`, answer: pGe },
          { label: `P(${aVal} < X ≤ ${bVal})`, answer: pInterval },
        ],
        hint: `By complement, P(X ≥ ${geVal}) = 1 − F(${xs[geIdx - 1]}). For an interval, P(a < X ≤ b) = F(b) − F(a).`,
        explain: `P(X ≥ ${geVal}) = 1 − P(X ≤ ${xs[geIdx - 1]}) = 1 − ${pf(st.cdf[geIdx - 1])} = <b>${fd(pGe)}</b>.<br>P(${aVal} &lt; X ≤ ${bVal}) = F(${bVal}) − F(${aVal}) = ${pf(st.cdf[bIdx])} − ${pf(st.cdf[aIdx])} = <b>${fd(pInterval)}</b>.`,
        viz: v3,
      }),
      choiceStep(
        {
          prompt: `The CDF is a step function. What are <b>F(${midPt})</b> and <b>P(X = ${midPt})</b>, respectively?`,
          hint: `${midPt} is not a possible value of X, yet the event X ≤ ${midPt} is identical to X ≤ ${xs[1]}.`,
          explain: `Since X is discrete, P(X = ${midPt}) = 0. However, F(${midPt}) = P(X ≤ ${midPt}) = P(X ≤ ${xs[1]}) = F(${xs[1]}) = <b>${fMidStr}</b>; the CDF stays constant between jumps rather than dropping to zero.`,
        },
        `F(${midPt}) = ${fMidStr} and P(X = ${midPt}) = 0`,
        [
          `F(${midPt}) = 0 and P(X = ${midPt}) = 0`,
          `F(${midPt}) = ${pf(st.cdf[2])} and P(X = ${midPt}) = 0`,
          `F(${midPt}) = ${fMidStr} and P(X = ${midPt}) = ${pf(ps[1])}`,
        ]
      ),
    ];

    return {
      title: notes ? 'PMF & CDF · Car dealership (Week 6 p.40–41)' : 'PMF constant, CDF, and interval probabilities',
      statement: `<p>${intro}</p><div class="model">${formulaDesc}</div>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
      viz: v0,
      steps,
      solution: `<p><b>Summary:</b> ${cLabel} = ${fd(cVal)}; F(${xs[xs.length - 1]}) = 1; P(X ≥ ${geVal}) = ${fd(pGe)}; P(${aVal} &lt; X ≤ ${bVal}) = ${fd(pInterval)}.</p>`,
      data: { xs, weights, cVal, ps, cdf: st.cdf, pGe, pInterval, aVal, bVal, geVal, midPt, fMid, qKind },
    };
  }

  PT.registerDrill({
    id: 'rv-pmf-cdf',
    topic: '4.1',
    title: 'PMF constant, CDF, and P(a < X ≤ b)',
    description: 'Find the normalizing constant (c/k), cumulative distribution function F(x), and interval probabilities from a PMF table or formula.',
    options: [
      {
        key: 'mode',
        label: 'Format',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'formula', label: 'Formula (k·f(x))' },
          { value: 'table', label: 'Table (with c)' },
        ],
      },
      { key: 'notes', label: 'Lecture notes example (Week 6 p.40–41 car dealership)', type: 'checkbox', default: false },
    ],
    generate: genPmfCdf,
    lib: { statsExact, evalCdf, pf },
  });

  // =========================================================================
  // 2) rv-cdf-to-pmf (4.1)
  // =========================================================================
  function genCdfToPmf(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    let xs, ps, src;

    if (notes) {
      // Week 6 p.38–39 Figure 4.3: p(1)=1/4, p(2)=1/2, p(3)=1/8, p(4)=1/8
      xs = [1, 2, 3, 4];
      ps = [F('1/4'), F('1/2'), F('1/8'), F('1/8')];
      src = 'Week 6 p.38–39 (Figure 4.3)';
    } else {
      const n = rng.pick([4, 4, 5]);
      // Ensure at least one gap between jump points (for the flat-region question)
      const x0 = rng.pick([0, 1, -1]);
      xs = [x0];
      for (let i = 1; i < n; i++) {
        const gap = i === 2 ? 2 : rng.pick([1, 1, 2]);
        xs.push(xs[i - 1] + gap);
      }
      const denom = rng.pick([8, 10, 12, 16, 20]);
      const parts = Array(n).fill(1);
      for (let k = 0; k < denom - n; k++) parts[rng.int(0, n - 1)]++;
      ps = parts.map((m) => F(m).div(denom));
      src = null;
    }

    const st = statsExact(xs, ps);
    const cdf = st.cdf;

    // Piecewise CDF representation
    const pieces = [`0, &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; a &lt; ${xs[0]}`];
    for (let i = 0; i < xs.length - 1; i++) {
      pieces.push(`${pf(cdf[i])}, &nbsp; ${xs[i]} ≤ a &lt; ${xs[i + 1]}`);
    }
    pieces.push(`1, &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; a ≥ ${xs[xs.length - 1]}`);

    const cdfTable = {
      type: 'matrix',
      caption: 'Given step-function CDF F(a)',
      corner: 'Interval',
      colLabels: ['F(a)'],
      rowLabels: [`a < ${xs[0]}`].concat(
        xs.slice(0, -1).map((x, i) => `${x} ≤ a < ${xs[i + 1]}`),
        [`a ≥ ${xs[xs.length - 1]}`]
      ),
      cells: [['0']].concat(cdf.slice(0, -1).map((c) => [pf(c)]), [['1']]),
    };

    // Recover PMF from CDF: p(x_i) = F(x_i) - F(x_{i-1})
    const recovered = cdf.map((c, i) => (i === 0 ? c : c.sub(cdf[i - 1])));
    if (!recovered.every((p, i) => p.eq(ps[i]))) throw new Error('CDF->PMF recovery mismatch');

    // Interval and boundary questions
    const loIdx = 0;
    const hiIdx = xs.length - 2;
    const a = xs[loIdx];
    const b = xs[hiIdx];
    const pOpenClosed = cdf[hiIdx].sub(cdf[loIdx]); // P(a < X ≤ b) = F(b) - F(a)
    const pClosedClosed = cdf[hiIdx]; // since loIdx === 0 -> P(a ≤ X ≤ b) = F(b) - 0 = F(b)
    // Second pair: loIdx2 = 1 -> a2 = xs[1], b2 = xs[xs.length - 1]
    const a2 = xs[1];
    const b2 = xs[xs.length - 1];
    const pOpen2 = ONE.sub(cdf[1]); // P(a2 < X ≤ b2) = P(X > a2) = 1 - F(a2)
    const pClosed2 = ONE.sub(cdf[0]); // P(a2 ≤ X ≤ b2) = F(b2) - F(a2^-) = 1 - F(xs[0])

    // Flat-region point (a point with no jump)
    let flatPt = xs[1] + 0.5;
    for (let i = 0; i < xs.length - 1; i++) {
      if (xs[i + 1] - xs[i] >= 2) {
        flatPt = xs[i] + 1;
        break;
      }
    }
    const pFlat = ZERO;

    const vDone = [cdfTable, pmfBars(xs, ps, [], 'Recovered PMF (jump heights)')];

    const steps = [
      numStep({
        prompt: `Recover the PMF values from the jump heights: <b>p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)</b>.`,
        fields: xs.map((x, i) => ({ label: `p(${x})`, answer: ps[i] })),
        hint: `At each jump point, subtract the previous step value from the new step value: p(${xs[0]}) = F(${xs[0]}) − 0, p(${xs[1]}) = F(${xs[1]}) − F(${xs[0]}), …`,
        explain: xs
          .map((x, i) => `p(${x}) = ${pf(cdf[i])} − ${i === 0 ? '0' : pf(cdf[i - 1])} = <b>${pf(ps[i])}</b>`)
          .join(' · ') + ' (sum = 1 ✓).',
        vizDuring: cdfTable,
        viz: vDone,
      }),
      numStep({
        prompt: `Find the probabilities at the jump point <b>X = ${xs[1]}</b> and the non-jump point <b>X = ${flatPt}</b>.`,
        fields: [
          { label: `P(X = ${xs[1]})`, answer: ps[1] },
          { label: `P(X = ${flatPt})`, answer: pFlat },
        ],
        hint: `Wherever F stays flat (no jump), P(X = x) = 0.`,
        explain: `At x = ${xs[1]}, the jump is ${pf(cdf[1])} − ${pf(cdf[0])} = <b>${pf(ps[1])}</b>. At x = ${flatPt}, F is constant (jump is 0), so <b>P(X = ${flatPt}) = 0</b>.`,
        viz: [cdfTable, pmfBars(xs, ps, [1], `Jump at x = ${xs[1]} equals ${pf(ps[1])}`)],
      }),
      numStep({
        prompt: `Paying attention to strict vs. inclusive endpoints, compute <b>P(${a} &lt; X ≤ ${b})</b> and <b>P(${a2} ≤ X ≤ ${b2})</b>.`,
        fields: [
          { label: `P(${a} < X ≤ ${b})`, answer: pOpenClosed },
          { label: `P(${a2} ≤ X ≤ ${b2})`, answer: pClosed2 },
        ],
        hint: `P(a < X ≤ b) = F(b) − F(a). When the left endpoint is included, P(a ≤ X ≤ b) = F(b) − F(a<sup>−</sup>) = F(b) − F(a) + p(a).`,
        explain: `P(${a} &lt; X ≤ ${b}) = F(${b}) − F(${a}) = ${pf(cdf[hiIdx])} − ${pf(cdf[loIdx])} = <b>${fd(pOpenClosed)}</b>.<br>P(${a2} ≤ X ≤ ${b2}) = F(${b2}) − F(${xs[0]}) = 1 − ${pf(cdf[0])} = <b>${fd(pClosed2)}</b> (careful: F(${b2}) − F(${a2}) = ${pf(pOpen2)} would exclude ${a2}!).`,
      }),
      numStep({
        prompt: `Finally, find <b>P(X &gt; ${a2})</b>.`,
        fields: [{ label: `P(X > ${a2})`, answer: pOpen2 }],
        hint: `P(X > a) = 1 − P(X ≤ a) = 1 − F(a).`,
        explain: `P(X &gt; ${a2}) = 1 − F(${a2}) = 1 − ${pf(cdf[1])} = <b>${fd(pOpen2)}</b>.`,
      }),
    ];

    return {
      title: notes ? 'CDF → PMF · Step function (Week 6 p.38–39)' : 'Recovering PMF from a step-function CDF',
      statement: `<p>The cumulative distribution function (CDF) of a discrete random variable <b>X</b> is given below:</p><div class="model">F(a) =<br>${pieces.map((p) => '  ' + p).join('<br>')}</div>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
      viz: cdfTable,
      steps,
      solution: `<p><b>PMF:</b> ${xs.map((x, i) => `p(${x}) = ${pf(ps[i])}`).join(', ')}. <b>Intervals:</b> P(${a} &lt; X ≤ ${b}) = ${fd(pOpenClosed)}, P(${a2} ≤ X ≤ ${b2}) = ${fd(pClosed2)}, P(X &gt; ${a2}) = ${fd(pOpen2)}.</p>`,
      data: { xs, ps, cdf, a, b, a2, b2, flatPt, pOpenClosed, pClosedClosed, pClosed2, pOpen2 },
    };
  }

  PT.registerDrill({
    id: 'rv-cdf-to-pmf',
    topic: '4.1',
    title: 'Recovering PMF from a CDF step table',
    description: 'Given a piecewise CDF F(a), recover the PMF from jump heights and compute interval probabilities with open/closed endpoints.',
    options: [
      { key: 'notes', label: 'Lecture notes example (Week 6 p.38–39 Figure 4.3)', type: 'checkbox', default: false },
    ],
    generate: genCdfToPmf,
    lib: { statsExact, evalCdf, pf },
  });

  // =========================================================================
  // 3) rv-egx (4.2) — E[g(X)] two ways, seasonal stocking, quiz order
  // =========================================================================
  function genEgx(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const scOpt = opts.scenario || 'mix';
    const key = scOpt === 'mix' ? rng.pick(['quad', 'stock', 'quiz']) : scOpt;

    if (key === 'quad') {
      let xs, ps, gName, gFn, src;
      if (notes) {
        // Week 6 p.53–54: X in {-1, 0, 1}, p = 0.2, 0.5, 0.3, g(X) = X²
        xs = [-1, 0, 1];
        ps = [F('0.2'), F('0.5'), F('0.3')];
        gName = 'X<sup>2</sup>';
        gFn = (x) => x * x;
        src = 'Week 6 p.53–54';
      } else {
        const type = rng.pick(['sq', 'abs', 'shiftSq']);
        if (type === 'sq') {
          xs = rng.pick([
            [-1, 0, 1],
            [-2, -1, 0, 1, 2],
            [-1, 0, 1, 2],
          ]);
          gName = 'X<sup>2</sup>';
          gFn = (x) => x * x;
        } else if (type === 'abs') {
          xs = rng.pick([
            [-2, -1, 0, 1, 2],
            [-2, -1, 1, 2],
          ]);
          gName = '|X|';
          gFn = (x) => Math.abs(x);
        } else {
          xs = [-1, 0, 1, 2];
          gName = '(X − 1)<sup>2</sup>';
          gFn = (x) => (x - 1) * (x - 1);
        }
        const denom = 10;
        const n = xs.length;
        let parts;
        // Clean weights with E[X] ≠ 0 and g(E[X]) ≠ E[g(X)]
        for (let tries = 0; tries < 200; tries++) {
          parts = Array(n).fill(1);
          for (let k = 0; k < denom - n; k++) parts[rng.int(0, n - 1)]++;
          const candP = parts.map((m) => F(m).div(denom));
          const mu = xs.reduce((s, x, i) => s.add(F(x).mul(candP[i])), ZERO);
          const eg = xs.reduce((s, x, i) => s.add(F(gFn(x)).mul(candP[i])), ZERO);
          const gMu = gName === 'X<sup>2</sup>' ? mu.mul(mu) : gName === '|X|' ? mu.abs() : mu.sub(1).mul(mu.sub(1));
          if (!mu.isZero() && !eg.eq(gMu)) {
            ps = candP;
            break;
          }
        }
        if (!ps) ps = Array(n).fill(ONE.div(n));
        src = null;
      }

      const st = statsExact(xs, ps);
      // Method 1: PMF of Y = g(X)
      const yMap = new Map();
      xs.forEach((x, i) => {
        const y = gFn(x);
        yMap.set(y, (yMap.get(y) || ZERO).add(ps[i]));
      });
      const ys = [...yMap.keys()].sort((a, b) => a - b);
      const py = ys.map((y) => yMap.get(y));
      const eY = ys.reduce((s, y, j) => s.add(F(y).mul(py[j])), ZERO);
      // Method 2: Prop. 4.1
      const eProp = xs.reduce((s, x, i) => s.add(F(gFn(x)).mul(ps[i])), ZERO);
      if (!eY.eq(eProp)) throw new Error('E[g(X)] two-way mismatch');

      const gMu =
        gName === 'X<sup>2</sup>'
          ? st.mu.mul(st.mu)
          : gName === '|X|'
            ? st.mu.abs()
            : st.mu.sub(1).mul(st.mu.sub(1));

      const tblX = {
        type: 'matrix',
        caption: `PMF of X and g(x) = ${gName}`,
        corner: 'x',
        colLabels: xs.map(String),
        rowLabels: ['p(x)', 'g(x)'],
        cells: [ps.map(pf), xs.map((x) => String(gFn(x)))],
      };
      const tblY = {
        type: 'matrix',
        caption: `Distribution of Y = ${gName} (Method 1)`,
        corner: 'y',
        colLabels: ys.map(String),
        rowLabels: ['P(Y = y)'],
        cells: [py.map(pf)],
        cls: [ys.map(() => 'hl')],
      };

      const steps = [
        numStep({
          prompt: `First, compute <b>E[X]</b>.`,
          fields: [{ label: 'E[X]', answer: st.mu }],
          hint: 'E[X] = Σ x·p(x). Watch the signs of negative x values.',
          explain: `E[X] = ${xs.map((x, i) => `(${x})(${pf(ps[i])})`).join(' + ')} = <b>${fd(st.mu)}</b>.`,
          vizDuring: [tblX, pmfBars(xs, ps, [], 'PMF of X')],
        }),
        numStep({
          prompt: `<b>Method 1 (find the PMF of Y = ${gName}):</b> Sum the probabilities of all x values that map to the same y to get P(Y = y).`,
          fields: ys.map((y, j) => ({ label: `P(Y = ${y})`, answer: py[j] })),
          hint: `For each y, sum p(x) over all x satisfying g(x) = y.`,
          explain: ys
            .map((y, j) => {
              const srcs = xs.filter((x) => gFn(x) === y);
              return `P(Y = ${y}) = ${srcs.map((x) => `p(${x})`).join(' + ')} = <b>${pf(py[j])}</b>`;
            })
            .join(' · '),
          viz: [tblX, tblY],
        }),
        numStep({
          prompt: `Now compute <b>E[${gName}]</b> (both Method 1: Σ y·P(Y=y) and Method 2 / Prop. 4.1: Σ g(x)p(x) give the same result!).`,
          fields: [{ label: `E[${gName}]`, answer: eY }],
          hint: `Using Prop. 4.1, directly sum Σ g(x)p(x); Method 1 (Σ y·P(Y=y)) must match.`,
          explain: `Method 1: ${ys.map((y, j) => `${y}(${pf(py[j])})`).join(' + ')} = <b>${fd(eY)}</b>.<br>Method 2 (Prop. 4.1): ${xs.map((x, i) => `${gFn(x)}(${pf(ps[i])})`).join(' + ')} = <b>${fd(eProp)}</b> ✓.`,
          viz: [tblY, pmfBars(ys, py, [], `Distribution of Y = ${gName} (E[Y] = ${pf(eY)})`)],
        }),
        choiceStep(
          {
            prompt: `<b>Comparison:</b> E[${gName}] = ${pf(eY)} while g(E[X]) = ${pf(gMu)}. What does this illustrate?`,
            explain: `For nonlinear functions g, in general <b>E[g(X)] ≠ g(E[X])</b> (${pf(eY)} ≠ ${pf(gMu)}). Linearity E[aX + b] = aE[X] + b holds only for linear functions g(x) = ax + b (Week 6 p.54, 61).`,
          },
          `For nonlinear g, in general E[g(X)] ≠ g(E[X]) (${pf(eY)} ≠ ${pf(gMu)})`,
          [
            'E[g(X)] should equal g(E[X]) for any function; the difference is rounding error',
            'E[g(X)] is always smaller than g(E[X])',
            'Proposition 4.1 holds only when g is linear',
          ]
        ),
      ];

      return {
        title: notes ? 'E[g(X)] · E[X²] ≠ (E[X])² (Week 6 p.53–54)' : `E[g(X)] · Two-method comparison (${gName})`,
        statement: `<p>Discrete X has PMF: ${xs.map((x, i) => `<b>p(${x}) = ${pf(ps[i])}</b>`).join(', ')}. Compute E[g(X)] for <b>Y = g(X) = ${gName}</b> using both the distribution of Y and Proposition 4.1.</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
        viz: [tblX, pmfBars(xs, ps, [], 'PMF of X')],
        steps,
        solution: `<p>E[X] = ${fd(st.mu)}; E[${gName}] = ${fd(eY)} ≠ g(E[X]) = ${fd(gMu)}.</p>`,
        data: { scenario: 'quad', xs, ps, ys, py, mu: st.mu, eY, gMu },
      };
    }

    if (key === 'quiz') {
      // Week 6 p.46–48 Quiz show question order
      let v1, p1, v2, p2, src;
      if (notes) {
        v1 = F(200);
        p1 = F('0.6');
        v2 = F(100);
        p2 = F('0.8');
        src = 'Week 6 p.46–48';
      } else {
        for (let tries = 0; tries < 200; tries++) {
          v1 = F(rng.pick([100, 150, 200, 250, 300]));
          v2 = F(rng.pick([100, 150, 200, 250, 300]));
          p1 = F(rng.pick(['0.4', '0.5', '0.6', '0.7', '0.8']));
          p2 = F(rng.pick(['0.4', '0.5', '0.6', '0.7', '0.8']));
          const r1 = v1.mul(p1).div(ONE.sub(p1));
          const r2 = v2.mul(p2).div(ONE.sub(p2));
          if (!r1.eq(r2) && !v1.eq(v2)) break;
        }
        src = null;
      }
      // E[prize | 1 first] = V1*P1*(1-P2) + (V1+V2)*P1*P2 = V1*P1 + V2*P1*P2
      const e1 = v1.mul(p1).mul(ONE.sub(p2)).add(v1.add(v2).mul(p1).mul(p2));
      const e2 = v2.mul(p2).mul(ONE.sub(p1)).add(v1.add(v2).mul(p1).mul(p2));
      const e1Check = v1.mul(p1).add(v2.mul(p1).mul(p2));
      const e2Check = v2.mul(p2).add(v1.mul(p1).mul(p2));
      if (!e1.eq(e1Check) || !e2.eq(e2Check)) throw new Error('quiz E mismatch');

      const crit1 = v1.mul(p1).div(ONE.sub(p1));
      const crit2 = v2.mul(p2).div(ONE.sub(p2));
      const firstIs1 = crit1.gt(crit2);
      if (firstIs1 !== e1.gt(e2)) throw new Error('quiz criterion mismatch');

      const tbl = {
        type: 'matrix',
        caption: 'Question parameters',
        corner: 'Question',
        colLabels: ['Prize Vᵢ', 'Correct prob. Pᵢ', 'VᵢPᵢ / (1 − Pᵢ)'],
        rowLabels: ['Question 1', 'Question 2'],
        cells: [
          [`$${v1.html()}`, pf(p1), '?'],
          [`$${v2.html()}`, pf(p2), '?'],
        ],
      };
      const tblDone = {
        type: 'matrix',
        caption: 'Comparison table',
        corner: 'Question',
        colLabels: ['Prize Vᵢ', 'Correct prob. Pᵢ', 'VᵢPᵢ / (1 − Pᵢ)', 'E when chosen 1st'],
        rowLabels: ['Question 1', 'Question 2'],
        cells: [
          [`$${v1.html()}`, pf(p1), pf(crit1), `$${pf(e1)}`],
          [`$${v2.html()}`, pf(p2), pf(crit2), `$${pf(e2)}`],
        ],
        cls: [
          ['', '', firstIs1 ? 'hl' : '', firstIs1 ? 'hl' : ''],
          ['', '', !firstIs1 ? 'hl' : '', !firstIs1 ? 'hl' : ''],
        ],
      };

      const steps = [
        numStep({
          prompt: `Compute the expected winnings when choosing <b>Question 1 first</b> (E<sub>1</sub>) and <b>Question 2 first</b> (E<sub>2</sub>).`,
          fields: [
            { label: 'E(1st first)', answer: e1 },
            { label: 'E(2nd first)', answer: e2 },
          ],
          hint: 'When i is chosen first: Vᵢ·Pᵢ(1−Pⱼ) + (V₁+V₂)·P₁P₂ = VᵢPᵢ + VⱼP₁P₂.',
          explain: `1st first: ${v1.html()}(${pf(p1)})(${pf(ONE.sub(p2))}) + ${v1.add(v2).html()}(${pf(p1.mul(p2))}) = <b>$${pf(e1)}</b>.<br>2nd first: ${v2.html()}(${pf(p2)})(${pf(ONE.sub(p1))}) + ${v1.add(v2).html()}(${pf(p1.mul(p2))}) = <b>$${pf(e2)}</b>.`,
          vizDuring: tbl,
          viz: tblDone,
        }),
        numStep({
          prompt: `Compute the shortcut criterion <b>V<sub>i</sub>P<sub>i</sub> / (1 − P<sub>i</sub>)</b> from the lecture notes for both questions.`,
          fields: [
            { label: 'Question 1 ratio', answer: crit1 },
            { label: 'Question 2 ratio', answer: crit2 },
          ],
          hint: 'Ratio: (Prize × Correct probability) / (Incorrect probability).',
          explain: `Question 1: (${v1.html()})(${pf(p1)}) / ${pf(ONE.sub(p1))} = <b>${fd(crit1)}</b> · Question 2: (${v2.html()})(${pf(p2)}) / ${pf(ONE.sub(p2))} = <b>${fd(crit2)}</b>.`,
        }),
        choiceStep(
          {
            prompt: 'To maximize expected winnings, which question should the contestant answer <b>first</b>?',
            explain: `Question ${firstIs1 ? '1' : '2'} has the larger ratio (${pf(firstIs1 ? crit1 : crit2)} &gt; ${pf(firstIs1 ? crit2 : crit1)}) and higher expected winnings ($${pf(firstIs1 ? e1 : e2)} &gt; $${pf(firstIs1 ? e2 : e1)}).`,
          },
          firstIs1 ? 'Choose Question 1 first' : 'Choose Question 2 first',
          [firstIs1 ? 'Choose Question 2 first' : 'Choose Question 1 first', 'Both orders have the same expected winnings']
        ),
      ];

      return {
        title: notes ? 'Expected winnings · Quiz show (Week 6 p.46–48)' : 'Expected winnings · Quiz question order',
        statement: `<p>A quiz contestant must choose which of two questions to answer first; if the first answer is wrong, they cannot attempt the second. Answering the questions correctly are independent events: <b>Question 1</b> pays $${v1.html()} with probability ${pf(p1)}; <b>Question 2</b> pays $${v2.html()} with probability ${pf(p2)}.</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
        viz: tbl,
        steps,
        solution: `<p>E(1st first) = $${pf(e1)}, E(2nd first) = $${pf(e2)}; ratios ${pf(crit1)} vs ${pf(crit2)} ⇒ <b>Question ${firstIs1 ? '1' : '2'} first</b>.</p>`,
        data: { scenario: 'quiz', v1, p1, v2, p2, e1, e2, crit1, crit2, firstIs1 },
      };
    }

    // key === 'stock' — Seasonal inventory stocking (Week 6 p.57–60, Eq. 4.1)
    // Symbolic in the notes; notes=true uses a clean example and cites Eq. (4.1)
    const xs = [0, 1, 2, 3, 4];
    let ps, bVal, lVal;
    if (notes) {
      ps = [F('0.1'), F('0.2'), F('0.35'), F('0.25'), F('0.1')];
      bVal = F(6);
      lVal = F(4);
    } else {
      for (let tries = 0; tries < 200; tries++) {
        const parts = [1, 1, 1, 1, 1];
        for (let k = 0; k < 15; k++) parts[rng.int(0, 4)]++;
        ps = parts.map((m) => F(m).div(20));
        bVal = F(rng.pick([3, 4, 5, 6, 7, 8]));
        lVal = F(rng.pick([2, 3, 4, 5, 6]));
        const ratio = bVal.div(bVal.add(lVal));
        const stTmp = statsExact(xs, ps);
        // Avoid ties (unique optimum) and keep optimum in 1..4
        if (stTmp.cdf.every((c) => !c.eq(ratio)) && stTmp.cdf[0].lt(ratio) && stTmp.cdf[3].gt(ratio)) break;
      }
    }
    const st = statsExact(xs, ps);
    const crit = bVal.div(bVal.add(lVal)); // b / (b + l)

    // Eq. (4.1): largest s* with F(s) < b/(b+l) ⇒ optimum = s* + 1
    let sStar = -1;
    for (let s = 0; s < xs.length; s++) {
      if (st.cdf[s].lt(crit)) sStar = s;
    }
    const optS = sStar + 1;

    // Independent check: direct E[P(s)] = Σ [b·min(i,s) − l·max(0, s−i)] p(i) for s = 0..4
    const expProfit = (s) =>
      xs.reduce((acc, i, idx) => {
        const prof = i <= s ? bVal.mul(i).sub(lVal.mul(s - i)) : bVal.mul(s);
        return acc.add(prof.mul(ps[idx]));
      }, ZERO);
    const profits = xs.map(expProfit);
    const bestDirect = profits.reduce((best, v, s) => (v.gt(profits[best]) ? s : best), 0);
    if (bestDirect !== optS) throw new Error('Stock optimum mismatch: Eq.4.1=' + optS + ', direct=' + bestDirect);
    // Marginal difference check: E[P(s+1)] - E[P(s)] = b - (b+l)F(s)
    for (let s = 0; s < xs.length - 1; s++) {
      const diff1 = profits[s + 1].sub(profits[s]);
      const diff2 = bVal.sub(bVal.add(lVal).mul(st.cdf[s]));
      if (!diff1.eq(diff2)) throw new Error('Marginal profit mismatch');
    }

    const tblStock = {
      type: 'matrix',
      caption: 'Demand distribution and CDF',
      corner: 'Demand i',
      colLabels: xs.map(String),
      rowLabels: ['p(i)', 'F(i)'],
      cells: [ps.map(pf), st.cdf.map(pf)],
    };
    const tblProf = {
      type: 'matrix',
      caption: `Expected profit E[P(s)] by stock level (optimum s = ${optS})`,
      corner: 'Stock s',
      colLabels: xs.map(String),
      rowLabels: ['F(s)', 'E[P(s)]'],
      cells: [st.cdf.map(pf), profits.map((p) => `$${pf(p)}`)],
      cls: [
        xs.map((_, s) => (s === sStar ? 'sel' : '')),
        xs.map((_, s) => (s === optS ? 'hl' : '')),
      ],
    };

    const steps = [
      numStep({
        prompt: `Compute the Eq. (4.1) critical ratio: <b>b / (b + ℓ)</b>.`,
        fields: [{ label: 'b / (b + ℓ)', answer: crit }],
        hint: `b = ${bVal.html()} (profit per unit sold), ℓ = ${lVal.html()} (loss per unsold unit).`,
        explain: `b / (b + ℓ) = ${bVal.html()} / (${bVal.html()} + ${lVal.html()}) = <b>${fd(crit)}</b> (Week 6 p.59, Eq. 4.1).`,
        vizDuring: tblStock,
      }),
      numStep({
        prompt: `Find the <b>largest s*</b> satisfying F(s) &lt; ${pf(crit)}, and then the <b>optimal stock (s* + 1)</b>.`,
        fields: [
          { label: 's*', answer: F(sStar) },
          { label: 'Optimal stock', answer: F(optS) },
        ],
        hint: `Look at the CDF row: s* is the largest s with F(s) < ${pf(crit)}; the optimal quantity to stock is s* + 1!`,
        explain: `Since F(${sStar}) = ${pf(st.cdf[sStar])} &lt; ${pf(crit)} and F(${optS}) = ${pf(st.cdf[optS])} ≥ ${pf(crit)}, s* = ${sStar} ⇒ optimal stock is <b>s* + 1 = ${optS}</b> units (Week 6 p.60).`,
        viz: [tblProf, pmfBars(xs, profits.map((p) => (p.gt(ZERO) ? p : ZERO)), [optS], 'E[P(s)] by stock level')],
      }),
      numStep({
        prompt: `Compute the expected profit <b>E[P(${optS})]</b> at the optimal stock level <b>s = ${optS}</b>.`,
        fields: [{ label: `E[P(${optS})]`, answer: profits[optS] }],
        hint: `P(${optS}) = ${bVal.html()}X − ${lVal.html()}(${optS} − X) if X ≤ ${optS}, and ${bVal.mul(optS).html()} if X > ${optS}. Use Prop. 4.1 to sum Σ P(${optS})·p(i).`,
        explain: `E[P(${optS})] = ${xs
          .map((i, idx) => {
            const pr = i <= optS ? bVal.mul(i).sub(lVal.mul(optS - i)) : bVal.mul(optS);
            return `(${pr.html()})(${pf(ps[idx])})`;
          })
          .join(' + ')} = <b>$${fd(profits[optS])}</b>.`,
      }),
    ];

    return {
      title: 'Expected profit maximization · Seasonal stock (Eq. 4.1)',
      statement: `<p>Each unit of a seasonal product sold yields a net profit of <b>b = $${bVal.html()}</b>, while each unsold unit at the end of the season incurs a net loss of <b>ℓ = $${lVal.html()}</b>. The demand X has the distribution shown in the table. Find the stock level that maximizes expected profit.</p><p class="note">Model: Week 6 p.57–60, Eq. (4.1) (symbolic in the lecture notes; these numerical values are not in the lecture notes).</p>`,
      viz: tblStock,
      steps,
      solution: `<p>Critical ratio b/(b+ℓ) = ${fd(crit)}; s* = ${sStar} ⇒ optimal stock <b>${optS} units</b>, maximum expected profit <b>$${fd(profits[optS])}</b>.</p>`,
      data: { scenario: 'stock', xs, ps, cdf: st.cdf, bVal, lVal, crit, sStar, optS, profits },
    };
  }

  PT.registerDrill({
    id: 'rv-egx',
    topic: '4.2',
    title: 'E[g(X)], quiz order, and expected profit',
    description: 'Compare Proposition 4.1 (Σ g(x)p(x)) with the PMF of Y = g(X); solve quiz question order and seasonal stocking profit maximization.',
    options: [
      {
        key: 'scenario',
        label: 'Scenario',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'quad', label: 'E[g(X)] two ways' },
          { value: 'quiz', label: 'Quiz question order' },
          { value: 'stock', label: 'Seasonal stock (Eq. 4.1)' },
        ],
      },
      { key: 'notes', label: 'Lecture notes example (Week 6 p.46–48, 53–54)', type: 'checkbox', default: false },
    ],
    generate: genEgx,
    lib: { statsExact, pf },
  });

  // =========================================================================
  // 4) rv-mean-var (4.3) — E[X], E[X²], Var(X), SD(X), E[aX+b], Var(aX+b)
  // =========================================================================
  function genMeanVar(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const scOpt = opts.scenario || 'mix';
    const key = scOpt === 'mix' ? rng.pick(['dealer', 'die', 'general']) : scOpt;

    let xs, ps, a, b, title, intro, src;
    if (notes && key === 'dealer') {
      // Week 6 p.71–72: p(x) = 6x²/(31x!), x=1..4; E[2X-1] and Var(-2X-3)
      xs = [1, 2, 3, 4];
      ps = [F('6/31'), F('12/31'), F('9/31'), F('4/31')];
      a = -2;
      b = -3;
      title = 'Variance & aX+b · Car dealership (Week 6 p.71–72)';
      intro =
        'In the car dealership example, the number of cars sold per week X has PMF p(x) = 6x<sup>2</sup>/(31x!), x = 1, 2, 3, 4 (p = 6/31, 12/31, 9/31, 4/31). Find E[X], E[X<sup>2</sup>], Var(X), and the linear transformations.';
      src = 'Week 6 p.71–72; Week 7 p.11–12';
    } else if (notes && key === 'die') {
      // Week 6 p.67–68: Fair die
      xs = [1, 2, 3, 4, 5, 6];
      ps = xs.map(() => F('1/6'));
      a = 3;
      b = -2;
      title = 'Variance · Fair die (Week 6 p.67–68)';
      intro = 'A fair die is rolled and X ∈ {1, 2, 3, 4, 5, 6} denotes the outcome (each with probability 1/6).';
      src = 'Week 6 p.44, 67–68; Week 7 p.7–8 (the aX+b part is not in the lecture notes)';
    } else if (notes) {
      // Week 6 p.51 Figure 4.4 (center of gravity)
      xs = [-1, 0, 1, 2];
      ps = [F('0.10'), F('0.25'), F('0.30'), F('0.35')];
      a = -3;
      b = 5;
      title = 'Expected value and variance · Figure 4.4 (Week 6 p.51)';
      intro = 'In the center-of-gravity example from the lecture notes (Week 6 p.51, Figure 4.4), X ∈ {−1, 0, 1, 2} has p(−1) = 0.10, p(0) = 0.25, p(1) = 0.30, p(2) = 0.35.';
      src = 'Week 6 p.51, Figure 4.4 (Var and aX+b are not in the lecture notes)';
    } else {
      const n = rng.pick([3, 4, 4]);
      const start = rng.pick([-1, 0, 1]);
      xs = Array.from({ length: n }, (_, i) => start + i);
      const denom = rng.pick([4, 5, 8, 10]);
      for (let tries = 0; tries < 200; tries++) {
        const parts = Array(n).fill(1);
        for (let k = 0; k < denom - n; k++) parts[rng.int(0, n - 1)]++;
        ps = parts.map((m) => F(m).div(denom));
        const stTmp = statsExact(xs, ps);
        if (stTmp.vari.gt(ZERO) && stTmp.vari.d <= 200n) break;
      }
      a = rng.pick([-4, -3, -2, 2, 3, 4]);
      b = rng.pick([-5, -3, -2, -1, 1, 2, 3, 5]);
      title = 'E[X], E[X²], Var(X), and aX + b';
      intro = `The probability mass function of a discrete random variable <b>X</b> is given in the table.`;
      src = null;
    }

    const st = statsExact(xs, ps);
    // In the car dealership notes example, E[2X-1] and Var(-2X-3) use two different transforms; in general use the same (a, b)
    const aE = notes && key === 'dealer' ? 2 : a;
    const bE = notes && key === 'dealer' ? -1 : b;
    const eLin = F(aE).mul(st.mu).add(bE);
    const vLin = F(a * a).mul(st.vari);
    // Independent check: direct E[Y] and Var(Y) on Y = aX + b
    const ysE = xs.map((x) => aE * x + bE);
    const ysV = xs.map((x) => a * x + b);
    const stYE = statsExact(ysE, ps);
    const stYV = statsExact(ysV, ps);
    if (!eLin.eq(stYE.mu)) throw new Error('E[aX+b] mismatch');
    if (!vLin.eq(stYV.vari)) throw new Error('Var(aX+b) mismatch');

    const sdRounded = F(st.sd.toFixed(4));
    const linEExpr = linStr(aE, bE);
    const linVExpr = linStr(a, b);

    const tbl0 = {
      type: 'matrix',
      caption: 'Given PMF',
      corner: 'x',
      colLabels: xs.map(String),
      rowLabels: ['p(x)'],
      cells: [ps.map(pf)],
    };
    const tblFull = {
      type: 'matrix',
      caption: 'Computation table: x·p(x) and x²·p(x)',
      corner: 'x',
      colLabels: xs.map(String).concat(['Sum']),
      rowLabels: ['p(x)', 'x·p(x)', 'x²·p(x)'],
      cells: [
        ps.map(pf).concat(['1']),
        xs.map((x, i) => pf(F(x).mul(ps[i]))).concat([pf(st.mu)]),
        xs.map((x, i) => pf(F(x * x).mul(ps[i]))).concat([pf(st.ex2)]),
      ],
      cls: [
        xs.map(() => '').concat(['dim']),
        xs.map(() => '').concat(['hl']),
        xs.map(() => '').concat(['hl']),
      ],
    };

    const steps = [
      numStep({
        prompt: `Compute the <b>1st and 2nd moments</b>: <b>E[X] = Σ x·p(x)</b> and <b>E[X<sup>2</sup>] = Σ x<sup>2</sup>·p(x)</b>.`,
        fields: [
          { label: 'E[X]', answer: st.mu },
          { label: 'E[X²]', answer: st.ex2 },
        ],
        hint: 'For E[X²], square each x value first, multiply by p(x), and sum (Prop. 4.1).',
        explain: `E[X] = ${xs.map((x, i) => `(${x})(${pf(ps[i])})`).join(' + ')} = <b>${fd(st.mu)}</b>.<br>E[X<sup>2</sup>] = ${xs.map((x, i) => `(${x * x})(${pf(ps[i])})`).join(' + ')} = <b>${fd(st.ex2)}</b>.`,
        vizDuring: [tbl0, pmfBars(xs, ps, [], 'PMF of X')],
        viz: [tblFull, pmfBars(xs, ps, [], `E[X] = ${pf(st.mu)}, E[X²] = ${pf(st.ex2)}`)],
      }),
      numStep({
        prompt: `Use the shortcut formula for variance and standard deviation: <b>Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup></b> and <b>SD(X) = √Var(X)</b>.`,
        fields: [
          { label: 'Var(X)', answer: st.vari },
          { label: 'SD(X)', answer: sdRounded, tol: 0.002 },
        ],
        hint: `Remember to square E[X] before subtracting! Enter SD(X) to at least 3–4 decimal places.`,
        explain: `Var(X) = ${pf(st.ex2)} − (${pf(st.mu)})<sup>2</sup> = ${pf(st.ex2)} − ${pf(st.mu.mul(st.mu))} = <b>${fd(st.vari)}</b>.<br>SD(X) = √(${pf(st.vari)}) ≈ <b>${st.sd.toFixed(4)}</b>. (Definition check: Σ(x−μ)<sup>2</sup>p(x) = ${pf(st.vari)} ✓.)`,
      }),
      numStep({
        prompt: `Use the linear transformation rules to compute <b>E[${linEExpr}]</b> and <b>Var(${linVExpr})</b>.`,
        fields: [
          { label: `E[${linEExpr}]`, answer: eLin },
          { label: `Var(${linVExpr})`, answer: vLin },
        ],
        hint: `E[aX + b] = a·E[X] + b. For variance, b drops out and a is squared: Var(aX + b) = a²·Var(X) (always ≥ 0!).`,
        explain: `E[${linEExpr}] = (${aE})(${pf(st.mu)})${sgnB(bE)} = <b>${fd(eLin)}</b>.<br>Var(${linVExpr}) = (${a})<sup>2</sup>·Var(X) = ${a * a}·(${pf(st.vari)}) = <b>${fd(vLin)}</b> (constant ${b} drops out, (${a})<sup>2</sup> = +${a * a}).`,
      }),
      choiceStep(
        {
          prompt: `For Y = ${linVExpr}, what is the standard deviation <b>SD(${linVExpr})</b> equal to?`,
          hint: 'SD(aX + b) = √(a²·Var(X)) = |a|·SD(X). Watch out for negative signs!',
          explain: `SD(${linVExpr}) = √Var(${linVExpr}) = √(${a * a}·Var(X)) = <b>${Math.abs(a)} · SD(X)</b> ≈ ${(Math.abs(a) * st.sd).toFixed(4)}. Shifting by ${b} does not change the spread, and SD can never be negative.`,
        },
        `${Math.abs(a)} · SD(X)`,
        [
          `${a * a} · SD(X)`,
          a < 0 ? `${a} · SD(X)` : `SD(X) + ${Math.abs(b)}`,
          `${Math.abs(a)} · SD(X) + ${Math.abs(b)}`,
        ]
      ),
    ];

    return {
      title,
      statement: `<p>${intro}</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
      viz: [tbl0, pmfBars(xs, ps, [], 'PMF of X')],
      steps,
      solution: `<p><b>Summary:</b> E[X] = ${fd(st.mu)}, E[X<sup>2</sup>] = ${fd(st.ex2)}, Var(X) = ${fd(st.vari)}, SD(X) ≈ ${st.sd.toFixed(4)}, E[${linEExpr}] = ${fd(eLin)}, Var(${linVExpr}) = ${fd(vLin)}.</p>`,
      data: {
        scenario: key,
        xs,
        ps,
        mu: st.mu,
        ex2: st.ex2,
        vari: st.vari,
        sd: st.sd,
        aE,
        bE,
        a,
        b,
        eLin,
        vLin,
      },
    };
  }

  PT.registerDrill({
    id: 'rv-mean-var',
    topic: '4.3',
    title: 'E[X], E[X²], Var(X), and aX + b transformation',
    description: 'Given a discrete distribution, compute E[X], E[X²], Var(X) = E[X²]−μ², SD(X), as well as E[aX+b] and Var(aX+b) = a²Var(X).',
    options: [
      {
        key: 'scenario',
        label: 'Scenario',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'dealer', label: 'Car dealership (Week 6 p.71–72)' },
          { value: 'die', label: 'Fair die (Week 6 p.67–68)' },
          { value: 'general', label: 'General table / Fig. 4.4' },
        ],
      },
      { key: 'notes', label: 'Lecture notes example', type: 'checkbox', default: false },
    ],
    generate: genMeanVar,
    lib: { statsExact, pf },
  });
})();
