/* English translation of ../discrete-dists.js — keep logic in sync */
/* Chapter 4b Drills · Special discrete distributions and expectation of sums (4.4–4.8)
   Six generators:
     1) 'binomial-prob'         (4.4) — Binomial probability (exact / at least / at most), E[X], Var(X), mode ⌊(n+1)p⌋
     2) 'poisson-prob'          (4.5) — Poisson process (λt scaling) and Binomial → Poisson approximation (λ = np)
     3) 'geom-negbin'           (4.6) — Geometric and Negative Binomial (lecture notes definition: trials until r-th success)
     4) 'hypergeom-multinom'    (4.7) — Hypergeometric, Multinomial, and Multivariate Hypergeometric
     5) 'which-dist'            (4.7) — "Which distribution?" scenario recognition (MCQ; 8 discrete distributions)
     6) 'indicator-expectation' (4.8) — Expectation of sums and indicator variables

   All probabilities and counts are computed with exact fractions (PT.Frac / BigInt) or independently verified.
   Each exercise exposes a `data` object for tests. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Frac = PT.Frac;
  const C = PT.comb.C;
  const fact = PT.comb.fact;
  const multinomial = PT.comb.multinomial;
  const fmtInt = PT.comb.fmt;
  const ONE = F(1);
  const ZERO = F(0);

  function reg(d) {
    PT.registerDrill(d);
  }

  // ------------------------------------------------------------------ helpers
  function fracPow(f, e) {
    f = F(f);
    if (e < 0) throw new Error('fracPow negative exp');
    if (e === 0) return ONE;
    const ee = BigInt(e);
    return new Frac(f.n ** ee, f.d ** ee);
  }
  function pf(x) {
    x = F(x);
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const fd = (x) => {
    x = F(x);
    if (x.isInt()) return x.html();
    return x.d <= 10000n ? `${x.html()} ≈ ${x.dec(4)}` : `≈ ${x.dec(4)}`;
  };
  const f4 = (x) => Number(x).toFixed(4);
  const f6 = (x) => Number(x).toFixed(6);
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) =>
    Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);

  // ------------------------------------------------------------------ pure math core
  function binomPmfF(n, p, k) {
    if (k < 0 || k > n) return ZERO;
    p = F(p);
    return new Frac(C(n, k), 1n).mul(fracPow(p, k)).mul(fracPow(ONE.sub(p), n - k));
  }
  function binomPmfNum(n, p, k) {
    if (k < 0 || k > n) return 0;
    return Number(C(n, k)) * Math.pow(p, k) * Math.pow(1 - p, n - k);
  }
  function poissonPmf(lam, k) {
    if (k < 0) return 0;
    let term = Math.exp(-lam);
    for (let i = 1; i <= k; i++) term = (term * lam) / i;
    return term;
  }
  function geomPmfF(p, n) {
    if (n < 1) return ZERO;
    p = F(p);
    return fracPow(ONE.sub(p), n - 1).mul(p);
  }
  function negBinPmfF(r, p, n) {
    if (n < r) return ZERO;
    p = F(p);
    return new Frac(C(n - 1, r - 1), 1n).mul(fracPow(p, r)).mul(fracPow(ONE.sub(p), n - r));
  }
  function hypergeomPmfF(n, N, m, i) {
    if (i < 0 || i > n || i > m || n - i > N - m) return ZERO;
    return new Frac(C(m, i) * C(N - m, n - i), C(N, n));
  }
  function multinomPmfF(n, ps, xs) {
    const coeff = multinomial(n, xs);
    let r = new Frac(coeff, 1n);
    for (let j = 0; j < xs.length; j++) r = r.mul(fracPow(F(ps[j]), xs[j]));
    return r;
  }
  function multiHyperPmfF(as, xs) {
    const N = as.reduce((a, b) => a + b, 0);
    const n = xs.reduce((a, b) => a + b, 0);
    let num = 1n;
    for (let j = 0; j < as.length; j++) num *= C(as[j], xs[j]);
    return new Frac(num, C(N, n));
  }

  // ====================================================================================================
  // 1) binomial-prob (4.4)
  // ====================================================================================================
  const BIN_STORIES = [
    { items: 'items', succ: 'defective', verb: 'produced', group: 'batch' },
    { items: 'questions', succ: 'answered correctly', verb: 'solved', group: 'test' },
    { items: 'shots', succ: 'on target', verb: 'taken', group: 'series' },
    { items: 'seeds', succ: 'viable (germinating)', verb: 'planted', group: 'experiment' },
    { items: 'calls', succ: 'resulting in a sale', verb: 'made', group: 'shift' },
  ];

  function genBinom(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    let n, p, kind, k, storyHtml, title, src = null;

    if (notes) {
      const pick = modeOpt === 'exact' ? 'coins' : modeOpt === 'atmost' ? 'bin6' : modeOpt === 'atleast' ? 'screws' : rng.pick(['screws', 'coins', 'bin6']);
      if (pick === 'screws') {
        n = 10; p = F('1/100'); kind = 'atleast'; k = 2;
        title = 'Binomial · Defective screws and guarantee (lecture notes)';
        storyHtml = `Screws produced by a company are independently defective with probability <b>p = 0.01</b>. They are sold in packages of <b>n = 10</b> under a guarantee of "at most 1 defective screw." A package is replaced if it contains <b>at least 2 defective</b> screws. Let X = number of defective screws in a package.`;
        src = 'Week 6 p.78–79';
      } else if (pick === 'coins') {
        n = 5; p = F('1/2'); kind = 'exact'; k = 3;
        title = 'Binomial · Five fair coins (lecture notes)';
        storyHtml = `<b>n = 5</b> fair coins are flipped independently (probability of heads on each flip is <b>p = 1/2</b>). Let X = number of heads. Find the probability of getting <b>exactly 3 heads</b>.`;
        src = 'Week 6 p.76–77';
      } else {
        n = 6; p = F('2/5'); kind = 'atmost'; k = 2;
        title = 'Binomial · Recursion example Bin(6, 0.4) (lecture notes)';
        storyHtml = `Given X ~ Binomial(<b>n = 6</b>, <b>p = 0.4</b>) (Week 6 p.90), compute the probability of <b>at most 2 successes</b>, P(X ≤ 2), along with the summary characteristics.`;
        src = 'Week 6 p.90';
      }
    } else {
      kind = modeOpt === 'mix' ? rng.pick(['exact', 'atmost', 'atleast']) : modeOpt;
      const st = rng.pick(BIN_STORIES);
      const pPool = [F('1/5'), F('1/4'), F('3/10'), F('2/5'), F('1/2'), F('3/5'), F('3/4')];
      // Choose parameters so (n+1)p is non-integer (unique mode)
      for (let tries = 0; tries < 200; tries++) {
        n = rng.int(5, 8);
        p = rng.pick(pPool);
        const np1 = p.mul(n + 1);
        if (np1.isInt()) continue;
        if (kind === 'exact') k = rng.int(1, n - 1);
        else if (kind === 'atmost') k = rng.int(1, 2);
        else k = rng.int(1, 2); // atleast 1 or 2 -> 1 or 2 terms via complement
        const evProb = (() => {
          let s = ZERO;
          for (let i = 0; i <= n; i++) {
            const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
            if (inEv) s = s.add(binomPmfF(n, p, i));
          }
          return s;
        })();
        if (evProb.gt(F('0.01')) && evProb.lt(F('0.99'))) break;
      }
      title = `Binomial · ${kind === 'exact' ? 'Exactly' : kind === 'atmost' ? 'At most' : 'At least'} ${k} successes`;
      const evTxt = kind === 'exact' ? `<b>exactly ${k}</b>` : kind === 'atmost' ? `<b>at most ${k}</b> (X ≤ ${k})` : `<b>at least ${k}</b> (X ≥ ${k})`;
      storyHtml = `We examine <b>n = ${n}</b> independent ${st.items}, each ${st.succ} with probability <b>p = ${pf(p)}</b>. Let X be the number of ${st.items} that are ${st.succ}. Find the probability that ${evTxt} of them are ${st.succ}.`;
    }

    const pmf = [];
    for (let i = 0; i <= n; i++) pmf.push(binomPmfF(n, p, i));
    const sumCheck = pmf.reduce((a, b) => a.add(b), ZERO);
    if (!sumCheck.eq(ONE)) throw new Error('binom PMF sum != 1');

    const hl = [];
    let prob = ZERO;
    for (let i = 0; i <= n; i++) {
      const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
      if (inEv) { hl.push(i); prob = prob.add(pmf[i]); }
    }
    // Independent float check
    let probNum = 0;
    for (let i = 0; i <= n; i++) {
      const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
      if (inEv) probNum += binomPmfNum(n, p.toNumber(), i);
    }
    if (Math.abs(probNum - prob.toNumber()) > 1e-10) throw new Error('binom mismatch');

    const mean = p.mul(n);
    const variance = mean.mul(ONE.sub(p));
    const modeVal = Number(p.mul(n + 1).floor().n);
    const sym = kind === 'exact' ? `P(X = ${k})` : kind === 'atmost' ? `P(X ≤ ${k})` : `P(X ≥ ${k})`;

    const bars0 = {
      type: 'bars',
      caption: `Binomial(${n}, ${pf(p)}) PMF plot`,
      labels: pmf.map((_, i) => String(i)),
      values: pmf.map((x) => x.toNumber()),
      decimals: 3,
      yLabel: 'P(X = k)',
    };
    const barsHl = Object.assign({}, bars0, {
      highlight: hl,
      caption: `Highlighted event: ${sym} = ${fd(prob)}`,
    });

    const termStr = (i) => `C(${n},${i})·(${pf(p)})<sup>${i}</sup>·(${pf(ONE.sub(p))})<sup>${n - i}</sup> = ${fd(pmf[i])}`;
    let probExplain;
    if (kind === 'exact') {
      probExplain = `P(X = ${k}) = ${termStr(k)}.`;
    } else if (kind === 'atmost') {
      const parts = [];
      for (let i = 0; i <= k; i++) parts.push(`P(X=${i}) = ${fd(pmf[i])}`);
      probExplain = `P(X ≤ ${k}) = ${parts.join(' + ')} = <b>${fd(prob)}</b>.`;
    } else {
      const compParts = [];
      for (let i = 0; i < k; i++) compParts.push(`P(X=${i}) = ${fd(pmf[i])}`);
      probExplain = `Shorter via complement: P(X ≥ ${k}) = 1 − (${compParts.join(' + ')}) = <b>${fd(prob)}</b>.`;
    }

    const compCorrect =
      kind === 'exact'
        ? `Direct single term: C(${n}, ${k}) p<sup>${k}</sup> (1−p)<sup>${n - k}</sup>`
        : kind === 'atmost'
        ? `Σ<sub>i=0..${k}</sub> P(X = i) = ${Array.from({ length: k + 1 }, (_, i) => `P(${i})`).join(' + ')}`
        : `Complement: 1 − (${Array.from({ length: k }, (_, i) => `P(${i})`).join(' + ')})`;
    const compWrongs =
      kind === 'exact'
        ? [`p<sup>${k}</sup> (1−p)<sup>${n - k}</sup> (without C(${n},${k}))`, `1 − P(X = ${k})`, `C(${n}, ${k}) p<sup>${n - k}</sup> (1−p)<sup>${k}</sup>`]
        : kind === 'atmost'
        ? [`Only P(X = ${k})`, `1 − P(X = ${k})`, `P(X = 1) + ⋯ + P(X = ${k}) (omitting P(0))`]
        : [`1 − P(X ≤ ${k})`, `Only P(X = ${k})`, `1 − P(X = ${k})`];

    const steps = [
      numStep({
        prompt: `For X ~ Binomial(${n}, ${pf(p)}), compute the <b>expected value E[X]</b> and <b>variance Var(X)</b>.`,
        fields: [
          { label: 'E[X]', answer: mean },
          { label: 'Var(X)', answer: variance },
        ],
        hint: 'For Binomial(n, p), E[X] = np and Var(X) = np(1 − p).',
        explain: `E[X] = ${n} · ${pf(p)} = <b>${fd(mean)}</b>; Var(X) = ${n} · ${pf(p)} · ${pf(ONE.sub(p))} = <b>${fd(variance)}</b>.`,
      }),
      choiceStep(
        {
          prompt: `Which is the most accurate and practical way to set up <b>${sym}</b>?`,
          explain: `The event ${sym} covers k ∈ {${hl.join(', ')}}. ${kind === 'atleast' ? 'Using the complement to subtract P(X ≤ ' + (k - 1) + ') from 1 is much shorter.' : ''}`,
          viz: barsHl,
        },
        compCorrect,
        compWrongs
      ),
      numStep({
        prompt: `Compute <b>${sym}</b> (exact fraction or at least 4 decimal places).`,
        fields: [{ label: sym, answer: prob, tol: prob.d > 100000n ? 0.0005 : undefined }],
        hint: `P(X = i) = C(${n}, i) · (${pf(p)})<sup>i</sup> · (${pf(ONE.sub(p))})<sup>${n}−i</sup>.`,
        explain: probExplain,
      }),
      numStep({
        prompt: `By Proposition 6.1, what is the <b>most likely value (mode)</b> of this distribution?`,
        fields: [{ label: 'k*', answer: F(modeVal) }],
        hint: 'Apply k* = ⌊(n + 1)p⌋.',
        explain: `(n + 1)p = (${n} + 1) · ${pf(p)} = ${p.mul(n + 1).dec(3)} ⇒ most likely value k* = <b>${modeVal}</b> (P(X=${modeVal}) = ${fd(pmf[modeVal])}).`,
      }),
    ];

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
      viz: bars0,
      steps,
      solution: `<p><b>Summary:</b> X ~ Bin(${n}, ${pf(p)}) · E[X] = ${fd(mean)} · Var(X) = ${fd(variance)} · <b>${sym} = ${fd(prob)}</b> · mode k* = ${modeVal}.</p>`,
      data: { n, p, kind, k, prob, mean, variance, mode: modeVal, pmf },
    };
  }

  reg({
    id: 'binomial-prob',
    topic: '4.4',
    title: 'Binomial probability and properties',
    description: 'Exact, at-least, and at-most probabilities; E[X], Var(X), and most likely value ⌊(n+1)p⌋.',
    options: [
      { key: 'mode', label: 'Event type', default: 'mix', choices: [{ value: 'mix', label: 'Mixed' }, { value: 'exact', label: 'Exact k' }, { value: 'atmost', label: 'At most k' }, { value: 'atleast', label: 'At least k' }] },
      { key: 'notes', label: 'Lecture notes examples', type: 'checkbox', default: false },
    ],
    generate: genBinom,
  });

  // ====================================================================================================
  // 2) poisson-prob (4.5)
  // ====================================================================================================
  function genPoisson(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    let mode, lam, rate, t, tUnit, rateUnit, n, p, kind, k, title, storyHtml, src = null;

    if (notes) {
      const pick = modeOpt === 'approx' ? 'screws_p' : modeOpt === 'process' ? rng.pick(['typo', 'eq2w', 'eq104']) : rng.pick(['typo', 'eq2w', 'eq104', 'screws_p']);
      if (pick === 'typo') {
        mode = 'process'; rate = 0.5; t = 1; lam = 0.5; kind = 'atleast'; k = 1; rateUnit = 'page'; tUnit = '1 page';
        title = 'Poisson · Typos on a page (lecture notes)';
        storyHtml = `The number of typographical errors on a single page of a book follows a Poisson distribution with parameter <b>λ = 1/2 = 0.5</b>. Find the probability of <b>at least 1 error</b> (X ≥ 1) on this page.`;
        src = 'Week 7 p.52–53';
      } else if (pick === 'eq2w') {
        mode = 'process'; rate = 2; t = 2; lam = 4; kind = 'atleast'; k = 3; rateUnit = 'week'; tUnit = '2 weeks';
        title = 'Poisson process · Western US earthquakes (lecture notes)';
        storyHtml = `Earthquakes occur according to a Poisson process at rate <b>λ = 2 per week</b>. Find the probability of at least 3 earthquakes in the next <b>t = 2 weeks</b>, N(2) ≥ 3.`;
        src = 'Week 7 p.63–64';
      } else if (pick === 'eq104') {
        mode = 'process'; rate = 104; t = 1 / 52; lam = 2; kind = 'atmost'; k = 1; rateUnit = 'year'; tUnit = '1 week (1/52 year)';
        title = 'Poisson process · 104 earthquakes per year (lecture notes)';
        storyHtml = `In a certain region, earthquakes occur as a Poisson process at an average rate of <b>104 earthquakes per year</b>. Find the probability of at most 1 earthquake (X ≤ 1) in a given <b>week</b> (1 year = 52 weeks).`;
        src = 'Week 7 p.65';
      } else {
        mode = 'approx'; n = 100; p = 0.01; lam = 1; kind = 'atleast'; k = 2;
        title = 'Poisson approximation · Defectives in 100 items (lecture notes pattern)';
        storyHtml = `In a process where each item is independently defective with probability <b>p = 0.01</b>, a batch of <b>n = 100</b> items is inspected. Using the Poisson approximation to the Binomial, find the probability of <b>at least 2 defective</b> items (X ≥ 2) in the batch.`;
        src = 'Week 7 p.48–50 (Binomial→Poisson approximation)';
      }
    } else {
      mode = modeOpt === 'mix' ? rng.pick(['process', 'process', 'approx']) : modeOpt;
      if (mode === 'process') {
        const sc = rng.pick([
          { ctx: 'Incoming calls at a call center', rateU: 'hour', rates: [1.5, 2, 3, 4], ts: [0.5, 1, 2], tLabel: (x) => (x === 0.5 ? '30 minutes (0.5 hour)' : `${x} hour${x === 1 ? '' : 's'}`) },
          { ctx: 'Minor faults at an intersection', rateU: 'week', rates: [0.5, 1, 1.5, 2], ts: [1, 2, 3], tLabel: (x) => `${x} week${x === 1 ? '' : 's'}` },
          { ctx: 'Request errors on a web server', rateU: 'minute', rates: [0.5, 1, 2, 3], ts: [1, 2], tLabel: (x) => `${x} minute${x === 1 ? '' : 's'}` },
        ]);
        rate = rng.pick(sc.rates);
        t = rng.pick(sc.ts);
        lam = Math.round(rate * t * 100) / 100;
        rateUnit = sc.rateU;
        tUnit = sc.tLabel(t);
        kind = rng.pick(['exact', 'atmost', 'atleast']);
        k = kind === 'exact' ? rng.int(1, Math.min(4, Math.max(2, Math.round(lam) + 1))) : rng.int(1, 2);
        title = `Poisson process · ${kind === 'exact' ? `Exactly ${k}` : kind === 'atmost' ? `At most ${k}` : `At least ${k}`} event${k === 1 ? '' : 's'}`;
        const evTxt = kind === 'exact' ? `<b>exactly ${k}</b>` : kind === 'atmost' ? `<b>at most ${k}</b> (X ≤ ${k})` : `<b>at least ${k}</b> (X ≥ ${k})`;
        storyHtml = `${sc.ctx} occur as a Poisson process with rate <b>λ = ${rate} / ${rateUnit}</b>. Find the probability of ${evTxt} event${k === 1 ? '' : 's'} occurring in <b>${tUnit}</b>.`;
      } else {
        const pair = rng.pick([
          { n: 100, p: 0.02 }, { n: 200, p: 0.01 }, { n: 200, p: 0.015 },
          { n: 250, p: 0.008 }, { n: 500, p: 0.004 }, { n: 400, p: 0.005 },
          { n: 100, p: 0.015 }, { n: 150, p: 0.02 },
        ]);
        n = pair.n; p = pair.p;
        lam = Math.round(n * p * 1000) / 1000;
        kind = rng.pick(['exact', 'atmost', 'atleast']);
        k = kind === 'exact' ? rng.int(1, 3) : rng.int(1, 2);
        title = `Poisson approximation · Bin(${n}, ${p})`;
        const evTxt = kind === 'exact' ? `<b>exactly ${k}</b>` : kind === 'atmost' ? `<b>at most ${k}</b> (X ≤ ${k})` : `<b>at least ${k}</b> (X ≥ ${k})`;
        storyHtml = `On a production line, each item is independently faulty with probability <b>p = ${p}</b>. A sample of <b>n = ${n}</b> items is inspected. Using the <b>Poisson approximation</b> to the Binomial distribution, find the probability of ${evTxt} faulty item${k === 1 ? '' : 's'}.`;
      }
    }

    const maxK = Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam) + 1));
    const pmf = [];
    for (let i = 0; i <= maxK; i++) pmf.push(poissonPmf(lam, i));
    const hl = [];
    let prob = 0;
    if (kind === 'exact') {
      prob = poissonPmf(lam, k);
      hl.push(k);
    } else if (kind === 'atmost') {
      for (let i = 0; i <= k; i++) { prob += poissonPmf(lam, i); hl.push(i); }
    } else {
      let comp = 0;
      for (let i = 0; i < k; i++) comp += poissonPmf(lam, i);
      prob = 1 - comp;
      for (let i = k; i <= maxK; i++) hl.push(i);
    }
    const p0 = Math.exp(-lam);
    const sym = kind === 'exact' ? `P(X = ${k})` : kind === 'atmost' ? `P(X ≤ ${k})` : `P(X ≥ ${k})`;

    const barsSpec = {
      type: 'bars',
      caption: `Poisson(λ = ${lam}) PMF · highlighted: ${sym} ≈ ${f4(prob)}`,
      labels: pmf.map((_, i) => String(i)),
      values: pmf,
      highlight: hl,
      decimals: 3,
      yLabel: 'P(X = i)',
    };

    const steps = [];
    if (mode === 'process') {
      steps.push(
        numStep({
          prompt: `What is the effective Poisson parameter <b>λ<sub>eff</sub> = λ·t</b> for the given interval (<b>${tUnit}</b>)?`,
          fields: [{ label: 'λ·t', answer: F(f6(lam)), tol: 0.001 }],
          hint: 'Multiply the rate λ by the interval length t (match the units!).',
          explain: `λ·t = ${rate} × ${t === 1 / 52 ? '(1/52)' : t} = <b>${lam}</b>. Over this interval, X ~ Poisson(${lam}) ⇒ E[X] = Var(X) = ${lam}.`,
        })
      );
    } else {
      steps.push(
        numStep({
          prompt: `What is the Poisson approximation parameter <b>λ = np</b> for Binomial(${n}, ${p})?`,
          fields: [{ label: 'λ = np', answer: F(f6(lam)), tol: 0.001 }],
          hint: 'When n is large and p is small, take λ = np.',
          explain: `λ = np = ${n} × ${p} = <b>${lam}</b>. (The Binomial variance is np(1−p) = ${(n * p * (1 - p)).toFixed(4)} ≈ ${lam}.)`,
        })
      );
    }

    steps.push(
      numStep({
        prompt: `Compute the initial term <b>P(X = 0) = e<sup>−${lam}</sup></b> (4 decimal places).`,
        fields: [{ label: 'P(X = 0)', answer: F(f6(p0)), tol: 0.001 }],
        hint: `P(X = 0) = e^{−${lam}} · ${lam}^0 / 0! = e^{−${lam}}.`,
        explain: `P(X = 0) = e<sup>−${lam}</sup> ≈ <b>${f4(p0)}</b>.`,
        viz: barsSpec,
      })
    );

    let probExp;
    if (kind === 'exact') {
      probExp = `P(X = ${k}) = e<sup>−${lam}</sup> · ${lam}<sup>${k}</sup> / ${k}! ≈ <b>${f4(prob)}</b>.`;
    } else if (kind === 'atmost') {
      const terms = Array.from({ length: k + 1 }, (_, i) => `P(${i})=${f4(poissonPmf(lam, i))}`);
      probExp = `P(X ≤ ${k}) = ${terms.join(' + ')} ≈ <b>${f4(prob)}</b>.`;
    } else {
      const terms = Array.from({ length: k }, (_, i) => `P(${i})=${f4(poissonPmf(lam, i))}`);
      probExp = `Complement: P(X ≥ ${k}) = 1 − (${terms.join(' + ')}) ≈ <b>${f4(prob)}</b>.`;
    }

    steps.push(
      numStep({
        prompt: `Compute the requested probability <b>${sym}</b> (at least 3–4 decimal places).`,
        fields: [{ label: sym, answer: F(f6(prob)), tol: 0.0015 }],
        hint: kind === 'atleast' ? `Use the complement: 1 − P(X ≤ ${k - 1}).` : `P(X = i) = e^{−${lam}} · ${lam}^i / i! (recursion: P(i+1) = (${lam}/(i+1)) P(i)).`,
        explain: probExp,
      })
    );

    if (mode === 'approx') {
      let exactBin = 0;
      for (let i = 0; i <= n; i++) {
        const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
        if (inEv) exactBin += binomPmfNum(n, p, i);
      }
      steps.push(
        choiceStep(
          {
            prompt: `For Bin(${n}, ${p}), the exact Binomial probability is ≈ <b>${f4(exactBin)}</b> and the Poisson(${lam}) approximation is ≈ <b>${f4(prob)}</b>. Why does the Poisson approximation work well here?`,
            explain: `n = ${n} is large, p = ${p} is small, and λ = np = ${lam} is moderate (Week 7 p.48–50). The difference is only |${f4(exactBin)} − ${f4(prob)}| = ${f4(Math.abs(exactBin - prob))}.`,
          },
          'Because n is large, p is small, and λ = np is moderate, so (1 − λ/n)<sup>n</sup> ≈ e<sup>−λ</sup>',
          ['Because p is close to 0.5', 'Because Binomial variance np(1−p) is always larger than np', 'Because the Poisson distribution has finite support']
        )
      );
    } else {
      const recIdx = Math.max(1, k);
      const ratioF = F(f6(lam)).div(recIdx + 1);
      steps.push(
        numStep({
          prompt: `By the Poisson recursion Eq. (7.6), what is the ratio <b>P(X = ${recIdx + 1}) / P(X = ${recIdx})</b>?`,
          fields: [{ label: `P(${recIdx + 1})/P(${recIdx})`, answer: ratioF, tol: 0.001 }],
          hint: 'Eq. (7.6): P(X = i + 1) / P(X = i) = λ / (i + 1).',
          explain: `Ratio = λ / (${recIdx} + 1) = ${lam} / ${recIdx + 1} = <b>${ratioF.dec(4)}</b> (Week 7 p.66).`,
        })
      );
    }

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
      viz: { type: 'bars', caption: `Poisson(λ = ${lam}) PMF`, labels: pmf.map((_, i) => String(i)), values: pmf, decimals: 3, yLabel: 'P(X = i)' },
      steps,
      solution: `<p><b>Summary:</b> λ = ${lam} · P(X = 0) ≈ ${f4(p0)} · <b>${sym} ≈ ${f4(prob)}</b> · E[X] = Var(X) = ${lam}.</p>`,
      data: { mode, lam, rate, t, n, p, kind, k, p0, prob },
    };
  }

  reg({
    id: 'poisson-prob',
    topic: '4.5',
    title: 'Poisson and Binomial approximation',
    description: 'Time-interval scaling (λt), direct Poisson PMF, and Binomial → Poisson approximation.',
    options: [
      { key: 'mode', label: 'Type', default: 'mix', choices: [{ value: 'mix', label: 'Mixed' }, { value: 'process', label: 'Direct / Process (λt)' }, { value: 'approx', label: 'Binomial approx. (λ=np)' }] },
      { key: 'notes', label: 'Lecture notes examples', type: 'checkbox', default: false },
    ],
    generate: genPoisson,
  });

  // ====================================================================================================
  // 3) geom-negbin (4.6)
  // ====================================================================================================
  function genGeomNegBin(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    let mode, r, p, n, kTail, title, storyHtml, src = null;

    if (notes) {
      mode = modeOpt === 'geom' ? 'geom' : modeOpt === 'negbin' ? 'negbin' : rng.pick(['geom', 'negbin']);
      p = F('1/5');
      n = 6;
      if (mode === 'geom') {
        r = 1; kTail = 5;
        title = 'Geometric · High blood pressure screening (lecture notes)';
        storyHtml = `Insurance applicants are independently tested for high blood pressure. Let X = number of tests until the <b>first</b> person with high blood pressure is found, and suppose <b>E[X] = 5</b>. Find (a) the success probability p, (b) the probability that the <b>6th person is the first</b> with high blood pressure P(X = 6), and (c) the probability that at least 5 tests are needed P(X ≥ 5).`;
        src = 'Week 6 p.106 (part a) + p.94';
      } else {
        r = 3;
        title = 'Negative Binomial · High blood pressure screening (lecture notes)';
        storyHtml = `In an insurance screening process, each applicant independently has high blood pressure with probability <b>p = 0.2</b> (E[first positive] = 5). Find the probability that the <b>6th person tested is the 3rd person</b> with high blood pressure (Negative Binomial, r = 3, p = 0.2), along with E[X] and Var(X).`;
        src = 'Week 6 p.106 (part b)';
      }
    } else {
      mode = modeOpt === 'mix' ? rng.pick(['geom', 'negbin']) : modeOpt;
      p = rng.pick([F('1/5'), F('1/4'), F('3/10'), F('2/5'), F('1/2')]);
      if (mode === 'geom') {
        r = 1;
        n = rng.int(3, 6);
        kTail = rng.int(3, 6);
        const st = rng.pick([
          'A quality control engineer tests items one by one',
          'Balls are drawn with replacement from an urn',
          'A sales representative calls prospective clients one after another',
        ]);
        title = `Geometric · First success (p = ${pf(p)})`;
        storyHtml = `${st}. Each trial succeeds independently with probability <b>p = ${pf(p)}</b>. Let X = <b>total number of trials until the first success</b>. Compute P(X = ${n}), P(X ≥ ${kTail}), E[X], and Var(X).`;
      } else {
        r = rng.int(2, 3);
        n = r + rng.int(2, 4);
        const st = rng.pick([
          'A lab technician tests samples sequentially',
          'A basketball player shoots free throws',
          'A mining engineer drills exploratory boreholes',
        ]);
        title = `Negative Binomial · ${r === 2 ? '2nd' : '3rd'} success (r = ${r}, p = ${pf(p)})`;
        storyHtml = `${st}. Each trial is independent with success probability <b>p = ${pf(p)}</b>. Let X = <b>total number of trials until the ${r === 2 ? '2nd' : '3rd'} success</b> (lecture notes convention). Compute the probability that the <b>${r === 2 ? '2nd' : '3rd'} success occurs on trial ${n}</b>, P(X = ${n}), along with E[X] and Var(X).`;
      }
    }

    const q = ONE.sub(p);
    const prob = mode === 'geom' ? geomPmfF(p, n) : negBinPmfF(r, p, n);
    const mean = F(r).div(p);
    const variance = F(r).mul(q).div(p.mul(p));
    const coeff = C(n - 1, r - 1);
    const tail = mode === 'geom' ? fracPow(q, kTail - 1) : null;

    // PMF bar chart (support r .. max(n+3, r+6))
    const maxX = Math.max(n + 3, r + 6);
    const labels = [], values = [], hl = [];
    for (let x = r; x <= maxX; x++) {
      labels.push(String(x));
      values.push((mode === 'geom' ? geomPmfF(p, x) : negBinPmfF(r, p, x)).toNumber());
      if (x === n) hl.push(x - r);
    }
    const vizBars = {
      type: 'bars',
      caption: `${mode === 'geom' ? `Geometric(${pf(p)})` : `Negative Binomial(r=${r}, p=${pf(p)})`} PMF · highlighted: n = ${n}`,
      labels, values, highlight: hl, decimals: 3, yLabel: 'P(X = x)',
    };

    const steps = [];
    if (notes && mode === 'geom') {
      steps.push(
        numStep({
          prompt: `Given E[X] = 5, what is the success probability <b>p</b>?`,
          fields: [{ label: 'p', answer: p }],
          hint: 'For a Geometric distribution, E[X] = 1/p.',
          explain: `E[X] = 1/p = 5 ⇒ p = 1/5 = <b>0.2</b> (Week 6 p.106).`,
        })
      );
    }
    if (mode === 'negbin') {
      steps.push(
        numStep({
          prompt: `What is the binomial coefficient <b>C(n − 1, r − 1)</b> in the Negative Binomial PMF for this problem?`,
          fields: [{ label: `C(${n - 1}, ${r - 1})`, answer: F(coeff) }],
          hint: `The ${r === 2 ? '2nd' : '3rd'} success must occur on trial ${n}; the remaining ${r - 1} successes are placed among the first ${n - 1} trials.`,
          explain: `C(${n} − 1, ${r} − 1) = C(${n - 1}, ${r - 1}) = <b>${fmtInt(coeff)}</b>. (C(${n},${r}) = ${fmtInt(C(n, r))} is the Binomial coefficient, which is wrong here!)`,
        })
      );
    }
    steps.push(
      numStep({
        prompt: `Compute <b>P(X = ${n})</b>.`,
        fields: [{ label: `P(X = ${n})`, answer: prob, tol: prob.d > 100000n ? 0.0005 : undefined }],
        hint: mode === 'geom' ? `P(X = n) = (1 − p)^{n−1} · p.` : `P(X = n) = C(n−1, r−1) · p^r · (1−p)^{n−r}.`,
        explain:
          mode === 'geom'
            ? `P(X = ${n}) = (${pf(q)})<sup>${n - 1}</sup> · (${pf(p)}) = <b>${fd(prob)}</b>.`
            : `P(X = ${n}) = C(${n - 1},${r - 1}) · (${pf(p)})<sup>${r}</sup> · (${pf(q)})<sup>${n - r}</sup> = ${fmtInt(coeff)} · (${pf(p)})<sup>${r}</sup>(${pf(q)})<sup>${n - r}</sup> = <b>${fd(prob)}</b>.`,
        viz: vizBars,
      })
    );
    if (mode === 'geom') {
      steps.push(
        numStep({
          prompt: `What is the probability <b>P(X ≥ ${kTail})</b> that <b>at least ${kTail} trials</b> are needed for the first success?`,
          fields: [{ label: `P(X ≥ ${kTail})`, answer: tail, tol: tail.d > 100000n ? 0.0005 : undefined }],
          hint: 'At least k trials ⇔ the first k − 1 trials are all failures: P(X ≥ k) = (1 − p)^{k−1}.',
          explain: `P(X ≥ ${kTail}) = (1 − ${pf(p)})<sup>${kTail - 1}</sup> = (${pf(q)})<sup>${kTail - 1}</sup> = <b>${fd(tail)}</b> (Week 6 p.94).`,
        })
      );
    }
    steps.push(
      numStep({
        prompt: `Find <b>E[X]</b> and <b>Var(X)</b> for this distribution.`,
        fields: [
          { label: 'E[X]', answer: mean },
          { label: 'Var(X)', answer: variance },
        ],
        hint: mode === 'geom' ? 'E[X] = 1/p, Var(X) = (1 − p)/p².' : 'Lecture notes convention (total trials): E[X] = r/p, Var(X) = r(1 − p)/p².',
        explain: `E[X] = ${r}/${pf(p)} = <b>${fd(mean)}</b>; Var(X) = ${r}·(${pf(q)})/(${pf(p)})<sup>2</sup> = <b>${fd(variance)}</b>.`,
      })
    );

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
      viz: vizBars,
      steps,
      solution: `<p><b>Summary:</b> ${mode === 'geom' ? `Geom(${pf(p)})` : `NegBin(${r}, ${pf(p)})`} · <b>P(X = ${n}) = ${fd(prob)}</b>${tail ? ` · P(X ≥ ${kTail}) = ${fd(tail)}` : ''} · E[X] = ${fd(mean)} · Var(X) = ${fd(variance)}.</p>`,
      data: { mode, r, p, n, kTail, coeff, prob, tail, mean, variance },
    };
  }

  reg({
    id: 'geom-negbin',
    topic: '4.6',
    title: 'Geometric and Negative Binomial',
    description: 'Total trials until the 1st or r-th success (Ross convention), P(X≥k), E[X], and Var(X).',
    options: [
      { key: 'mode', label: 'Distribution', default: 'mix', choices: [{ value: 'mix', label: 'Mixed' }, { value: 'geom', label: 'Geometric' }, { value: 'negbin', label: 'Negative Binomial' }] },
      { key: 'notes', label: 'Lecture notes examples', type: 'checkbox', default: false },
    ],
    generate: genGeomNegBin,
  });

  // ====================================================================================================
  // 4) hypergeom-multinom (4.7)
  // ====================================================================================================
  function genHyperMulti(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    const mode = modeOpt === 'mix' ? rng.pick(['hypergeom', 'multinom', 'multihyper']) : modeOpt;

    if (mode === 'hypergeom') {
      if (notes) {
        // Week 7 p.68-69: Electronic lot acceptance
        const pAcc4 = hypergeomPmfF(3, 10, 4, 0); // 20/120 = 1/6
        const pAcc1 = hypergeomPmfF(3, 10, 1, 0); // 84/120 = 7/10
        const pAcc = pAcc4.mul(F('3/10')).add(pAcc1.mul(F('7/10'))); // 54/100 = 27/50
        const pRej = ONE.sub(pAcc); // 23/50 = 0.46
        const tbl = {
          type: 'matrix',
          caption: 'Lot types and acceptance probabilities (N = 10, n = 3)',
          corner: 'Lot type',
          rowLabels: ['4 defectives (30%)', '1 defective (70%)'],
          colLabels: ['Share', 'P(0 defectives | type)', 'Contribution'],
          cells: [
            ['0.30', `C(4,0)C(6,3)/C(10,3) = ${pAcc4.html()}`, pAcc4.mul(F('3/10')).dec(4)],
            ['0.70', `C(1,0)C(9,3)/C(10,3) = ${pAcc1.html()}`, pAcc1.mul(F('7/10')).dec(4)],
          ],
        };
        return {
          title: 'Hypergeometric · Electronic lot inspection (lecture notes)',
          statement: `<p>A purchaser buys electrical components in lots of <b>N = 10</b>. From each lot, <b>n = 3</b> components are tested <b>without replacement</b>, and the lot is accepted if <b>all 3 are nondefective</b> (0 defectives). Suppose <b>30%</b> of the lots have <b>4 defectives</b> and <b>70%</b> have <b>1 defective</b>. Find the proportion of lots that are rejected.</p><p class="note">Source: Week 7 p.68–69</p>`,
          viz: tbl,
          steps: [
            numStep({
              prompt: `What are the acceptance probabilities P(accept | 4 defectives) and P(accept | 1 defective)?`,
              fields: [
                { label: 'P(accept | 4)', answer: pAcc4 },
                { label: 'P(accept | 1)', answer: pAcc1 },
              ],
              hint: 'Hypergeometric: C(m, 0)·C(10 − m, 3) / C(10, 3), with C(10, 3) = 120.',
              explain: `4 defectives: C(6,3)/C(10,3) = 20/120 = <b>1/6</b>; 1 defective: C(9,3)/C(10,3) = 84/120 = <b>7/10</b>.`,
            }),
            numStep({
              prompt: `By the law of total probability, what are the overall <b>acceptance</b> probability P(A) and <b>rejection</b> probability P(A<sup>c</sup>)?`,
              fields: [
                { label: 'P(accept)', answer: pAcc },
                { label: 'P(reject)', answer: pRej },
              ],
              hint: 'P(accept) = (0.3)·P(accept|4) + (0.7)·P(accept|1); P(reject) = 1 − P(accept).',
              explain: `P(accept) = (1/6)(0.3) + (7/10)(0.7) = 0.05 + 0.49 = <b>0.54</b> ⇒ rejected proportion = 1 − 0.54 = <b>0.46 (46%)</b> (Week 7 p.69).`,
            }),
          ],
          solution: `<p><b>Summary:</b> P(accept) = 54/100 = 0.54 ⇒ <b>46% of lots are rejected</b>.</p>`,
          data: { mode: 'hypergeom', notes: true, pAcc4, pAcc1, pAcc, pRej },
        };
      }

      const N = rng.pick([10, 12, 15, 16, 20]);
      const m = rng.int(3, Math.floor(N / 2));
      const n = rng.int(3, Math.min(5, m));
      const i = rng.int(1, Math.min(n - 1, m - 1));
      const numWays = C(m, i) * C(N - m, n - i);
      const denWays = C(N, n);
      const prob = hypergeomPmfF(n, N, m, i);
      const p = new Frac(BigInt(m), BigInt(N));
      const mean = p.mul(n);
      const fpc = new Frac(BigInt(N - n), BigInt(N - 1));
      const variance = mean.mul(ONE.sub(p)).mul(fpc);

      const pmfVals = [], pmfLabs = [], hl = [];
      for (let x = 0; x <= n; x++) {
        pmfLabs.push(String(x));
        pmfVals.push(hypergeomPmfF(n, N, m, x).toNumber());
        if (x === i) hl.push(x);
      }
      const vizBars = {
        type: 'bars',
        caption: `Hypergeometric(n=${n}, N=${N}, m=${m}) PMF · highlighted: i = ${i}`,
        labels: pmfLabs, values: pmfVals, highlight: hl, decimals: 3, yLabel: 'P(X = x)',
      };

      return {
        title: `Hypergeometric · Sampling without replacement (N = ${N}, m = ${m}, n = ${n})`,
        statement: `<p>A box contains <b>N = ${N}</b> items in total: <b>m = ${m}</b> are special (white) and <b>${N - m}</b> are standard (black). A sample of <b>n = ${n}</b> items is selected randomly <b>without replacement</b>. Let X = number of special items selected. Compute <b>P(X = ${i})</b>, E[X], and Var(X).</p>`,
        viz: vizBars,
        steps: [
          numStep({
            prompt: `How many favorable selections <b>C(${m}, ${i}) · C(${N - m}, ${n - i})</b> and total selections <b>C(${N}, ${n})</b> are there?`,
            fields: [
              { label: 'Numerator', answer: F(numWays) },
              { label: 'Denominator', answer: F(denWays) },
            ],
            hint: `Choose ${i} out of ${m} special items and ${n - i} out of ${N - m} standard items; total ways C(${N}, ${n}).`,
            explain: `Numerator = C(${m},${i})·C(${N - m},${n - i}) = ${fmtInt(C(m, i))} × ${fmtInt(C(N - m, n - i))} = <b>${fmtInt(numWays)}</b>; Denominator = C(${N},${n}) = <b>${fmtInt(denWays)}</b>.`,
          }),
          numStep({
            prompt: `Find <b>P(X = ${i})</b> (fraction or 4 decimal places).`,
            fields: [{ label: `P(X = ${i})`, answer: prob }],
            hint: 'Numerator / Denominator.',
            explain: `P(X = ${i}) = ${fmtInt(numWays)} / ${fmtInt(denWays)} = <b>${fd(prob)}</b>.`,
          }),
          numStep({
            prompt: `Compute <b>E[X]</b> and <b>Var(X)</b> for this Hypergeometric distribution.`,
            fields: [
              { label: 'E[X]', answer: mean },
              { label: 'Var(X)', answer: variance },
            ],
            hint: 'With p = m/N, E[X] = np and Var(X) = np(1 − p)·(N − n)/(N − 1).',
            explain: `p = ${m}/${N} = ${pf(p)} ⇒ E[X] = ${n}·(${pf(p)}) = <b>${fd(mean)}</b>; finite-population factor (N−n)/(N−1) = ${N - n}/${N - 1} ⇒ Var(X) = <b>${fd(variance)}</b>.`,
          }),
        ],
        solution: `<p><b>Summary:</b> HG(${n}, ${N}, ${m}) · <b>P(X = ${i}) = ${fd(prob)}</b> · E[X] = ${fd(mean)} · Var(X) = ${fd(variance)}.</p>`,
        data: { mode: 'hypergeom', n, N, m, i, numWays, denWays, prob, mean, variance },
      };
    }

    if (mode === 'multinom') {
      let n, ps, xs, cats, title, storyHtml, src = null;
      if (notes) {
        n = 6; ps = [F('2/9'), F('1/6'), F('11/18')]; xs = [2, 1, 3];
        cats = ['Runway 1', 'Runway 2', 'Runway 3'];
        title = 'Multinomial · Airport 3 runways (lecture notes)';
        storyHtml = `At an airport with three runways, each arriving aircraft independently uses the runways with probabilities <b>Runway 1: 2/9</b>, <b>Runway 2: 1/6</b>, <b>Runway 3: 11/18</b>. Find the probability that <b>n = 6</b> randomly arriving aircraft are distributed as <b>(2, 1, 3)</b>.`;
        src = 'Week 7 p.80–81';
      } else {
        const bank = [
          { ps: [F('1/2'), F('1/3'), F('1/6')], cats: ['Type A', 'Type B', 'Type C'] },
          { ps: [F('1/2'), F('1/4'), F('1/4')], cats: ['Accept', 'Rework', 'Scrap'] },
          { ps: [F('2/5'), F('2/5'), F('1/5')], cats: ['Light', 'Medium', 'Heavy'] },
          { ps: [F('1/2'), F('3/10'), F('1/5')], cats: ['Route 1', 'Route 2', 'Route 3'] },
        ];
        const b = rng.pick(bank);
        ps = b.ps; cats = b.cats;
        n = rng.int(5, 6);
        const x1 = rng.int(1, n - 2);
        const x2 = rng.int(1, n - x1 - 1);
        const x3 = n - x1 - x2;
        xs = [x1, x2, x3];
        title = `Multinomial · 3 categories (n = ${n})`;
        storyHtml = `In <b>n = ${n}</b> independent trials, each trial falls into one of 3 categories with probabilities: <b>${cats[0]}: ${pf(ps[0])}</b>, <b>${cats[1]}: ${pf(ps[1])}</b>, <b>${cats[2]}: ${pf(ps[2])}</b> (sum = 1). Find the probability of observing <b>(${xs.join(', ')})</b> outcomes, respectively.`;
      }
      const coeff = multinomial(n, xs);
      const prob = multinomPmfF(n, ps, xs);
      const e1 = ps[0].mul(n);
      const tbl = {
        type: 'matrix',
        caption: `Multinomial parameters (n = ${n})`,
        corner: 'Category',
        rowLabels: cats,
        colLabels: ['p<sub>j</sub>', 'Target x<sub>j</sub>'],
        cells: cats.map((_, j) => [pf(ps[j]), String(xs[j])]),
      };
      return {
        title,
        statement: `<p>${storyHtml}</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
        viz: tbl,
        steps: [
          numStep({
            prompt: `What is the multinomial coefficient <b>${n}! / (${xs.map((x) => x + '!').join('·')})</b>?`,
            fields: [{ label: 'Coefficient', answer: F(coeff) }],
            hint: 'Number of ways to partition n distinct trials into groups of sizes x₁, x₂, x₃: n! / (x₁! x₂! x₃!).',
            explain: `${n}! / (${xs.map((x) => x + '!').join('·')}) = ${fmtInt(fact(n))} / (${xs.map((x) => fmtInt(fact(x))).join('·')}) = <b>${fmtInt(coeff)}</b>.`,
          }),
          numStep({
            prompt: `What is the multinomial probability <b>f(${xs.join(', ')})</b>? (Fraction or at least 4 decimal places)`,
            fields: [{ label: `f(${xs.join(',')})`, answer: prob, tol: prob.d > 100000n ? 0.0005 : undefined }],
            hint: 'Coefficient × p₁^{x₁} · p₂^{x₂} · p₃^{x₃}.',
            explain: `f(${xs.join(',')}) = ${fmtInt(coeff)} · (${pf(ps[0])})<sup>${xs[0]}</sup>(${pf(ps[1])})<sup>${xs[1]}</sup>(${pf(ps[2])})<sup>${xs[2]}</sup> = <b>${fd(prob)}</b>.`,
          }),
          numStep({
            prompt: `Letting X<sub>1</sub> be the count in the first category (${cats[0]}) alone, what is <b>E[X<sub>1</sub>]</b>?`,
            fields: [{ label: 'E[X₁]', answer: e1 }],
            hint: 'Marginally X₁ ~ Binomial(n, p₁) ⇒ E[X₁] = n·p₁.',
            explain: `E[X<sub>1</sub>] = n · p<sub>1</sub> = ${n} · (${pf(ps[0])}) = <b>${fd(e1)}</b>.`,
          }),
        ],
        solution: `<p><b>Summary:</b> Coefficient = ${fmtInt(coeff)} · <b>f(${xs.join(',')}) = ${fd(prob)}</b> · E[X<sub>1</sub>] = ${fd(e1)}.</p>`,
        data: { mode: 'multinom', n, ps, xs, coeff, prob, e1 },
      };
    }

    // multihyper
    let as, xs, cats, title, storyHtml, src = null;
    if (notes) {
      as = [3, 4, 3]; xs = [1, 2, 2]; cats = ['Type O', 'Type A', 'Type B'];
      title = 'Multivariate Hypergeometric · Blood types (lecture notes)';
      storyHtml = `For a biological study, a group of <b>10 people</b> consists of <b>3 type O</b>, <b>4 type A</b>, and <b>3 type B</b>. A random sample of <b>5 people</b> is selected <b>without replacement</b>. Find the probability that the sample contains <b>1 type O, 2 type A, and 2 type B</b>.`;
      src = 'Week 7 p.83';
    } else {
      const a1 = rng.int(3, 5), a2 = rng.int(3, 5), a3 = rng.int(3, 5);
      as = [a1, a2, a3];
      xs = [rng.int(1, a1 - 1), rng.int(1, a2 - 1), rng.int(1, a3 - 1)];
      if (xs[0] + xs[1] + xs[2] > 6) xs[2] = Math.max(1, 6 - xs[0] - xs[1]);
      cats = ['Red', 'Blue', 'Green'];
      const N = as[0] + as[1] + as[2], n = xs[0] + xs[1] + xs[2];
      title = `Multivariate Hypergeometric · 3 colors (N = ${N}, n = ${n})`;
      storyHtml = `An urn contains <b>${as[0]} ${cats[0]}</b>, <b>${as[1]} ${cats[1]}</b>, and <b>${as[2]} ${cats[2]}</b> balls (total N = ${N}). If <b>n = ${n}</b> balls are drawn <b>without replacement</b>, find the probability of obtaining <b>${xs[0]} ${cats[0]}, ${xs[1]} ${cats[1]}, ${xs[2]} ${cats[2]}</b>.`;
    }
    const N = as.reduce((a, b) => a + b, 0);
    const n = xs.reduce((a, b) => a + b, 0);
    const numWays = as.reduce((p, a, j) => p * C(a, xs[j]), 1n);
    const denWays = C(N, n);
    const prob = multiHyperPmfF(as, xs);
    const tbl = {
      type: 'matrix',
      caption: `Multivariate Hypergeometric (N = ${N}, n = ${n})`,
      corner: 'Class',
      rowLabels: cats,
      colLabels: ['Population a<sub>j</sub>', 'Sample x<sub>j</sub>'],
      cells: cats.map((_, j) => [String(as[j]), String(xs[j])]),
    };

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
      viz: tbl,
      steps: [
        numStep({
          prompt: `Compute the numerator <b>${as.map((a, j) => `C(${a},${xs[j]})`).join('·')}</b> and denominator <b>C(${N}, ${n})</b>.`,
          fields: [
            { label: 'Numerator', answer: F(numWays) },
            { label: 'Denominator', answer: F(denWays) },
          ],
          hint: 'Choose the desired count from each class and multiply; denominator is total combinations C(N, n).',
          explain: `Numerator = ${as.map((a, j) => fmtInt(C(a, xs[j]))).join(' × ')} = <b>${fmtInt(numWays)}</b>; Denominator = C(${N},${n}) = <b>${fmtInt(denWays)}</b>.`,
        }),
        numStep({
          prompt: `What is the probability <b>f(${xs.join(', ')})</b>?`,
          fields: [{ label: `f(${xs.join(',')})`, answer: prob }],
          hint: 'Numerator / Denominator.',
          explain: `f(${xs.join(',')}) = ${fmtInt(numWays)} / ${fmtInt(denWays)} = <b>${fd(prob)}</b>.`,
        }),
        choiceStep(
          {
            prompt: `If this sampling had been done <b>with replacement</b>, which distribution would apply?`,
            explain: 'k classes + with replacement/independent = Multinomial; k classes + without replacement = Multivariate Hypergeometric (Week 7 p.76–83).',
          },
          'Multinomial distribution',
          ['Poisson distribution', 'Negative Binomial distribution', '2-class Hypergeometric distribution']
        ),
      ],
      solution: `<p><b>Summary:</b> Multivariate Hypergeometric · ${fmtInt(numWays)} / ${fmtInt(denWays)} = <b>${fd(prob)}</b>.</p>`,
      data: { mode: 'multihyper', as, xs, N, n, numWays, denWays, prob },
    };
  }

  reg({
    id: 'hypergeom-multinom',
    topic: '4.7',
    title: 'Hypergeometric and Multinomial',
    description: '2-class without replacement (Hypergeometric), k-class independent (Multinomial), and k-class without replacement.',
    options: [
      { key: 'mode', label: 'Distribution', default: 'mix', choices: [{ value: 'mix', label: 'Mixed' }, { value: 'hypergeom', label: 'Hypergeometric' }, { value: 'multinom', label: 'Multinomial' }, { value: 'multihyper', label: 'Multivariate Hypergeometric' }] },
      { key: 'notes', label: 'Lecture notes examples', type: 'checkbox', default: false },
    ],
    generate: genHyperMulti,
  });

  // ====================================================================================================
  // 5) indicator-expectation (4.8)
  // ====================================================================================================
  function genIndicator(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    const mode = modeOpt === 'mix' ? rng.pick(['boxes', 'sum']) : modeOpt;

    if (mode === 'boxes') {
      let n, m, ps, equal, title, storyHtml, src = null;
      if (notes) {
        n = 10; m = 5; ps = [F('1/5'), F('1/5'), F('1/5'), F('1/5'), F('1/5')]; equal = true;
        title = 'Indicator variables · Balls in boxes (lecture notes, equal probs)';
        storyHtml = `<b>n = 10</b> balls are placed into <b>m = 5</b> boxes; each ball independently lands in each box with equal probability <b>p<sub>i</sub> = 1/5 = 0.2</b> (equal-probability numerical case of the Week 8 p.51–53 formula). Find the <b>expected number</b> of empty boxes and of boxes containing exactly 1 ball.`;
        src = 'Week 8 p.51–53 (general p_i is symbolic in the lecture notes; p_i = 1/5 numerical check)';
      } else {
        equal = rng.chance(0.55);
        if (equal) {
          m = rng.pick([4, 5, 6]);
          n = rng.int(m, m + 4);
          ps = Array.from({ length: m }, () => new Frac(1n, BigInt(m)));
          title = `Indicator variables · ${n} balls, ${m} equal boxes`;
          storyHtml = `<b>n = ${n}</b> balls are placed into <b>m = ${m}</b> boxes; each ball independently lands in any box with probability <b>p = 1/${m}</b>. Find the expected number of empty boxes and of boxes with exactly 1 ball.`;
        } else {
          const pBank = [
            [F('1/2'), F('1/4'), F('1/4')],
            [F('1/2'), F('3/10'), F('1/5')],
            [F('2/5'), F('2/5'), F('1/5')],
            [F('1/2'), F('1/6'), F('1/6'), F('1/6')],
          ];
          ps = rng.pick(pBank);
          m = ps.length;
          n = rng.int(4, 6);
          title = `Indicator variables · ${n} balls, ${m} boxes with unequal probs`;
          storyHtml = `<b>n = ${n}</b> balls are independently placed into <b>m = ${m}</b> boxes. A ball lands in the boxes with probabilities <b>(${ps.map(pf).join(', ')})</b> (sum = 1). Find the expected number of empty boxes and of boxes containing exactly 1 ball.`;
        }
      }

      // E[empty] = Σ (1 - p_i)^n ; E[exact 1] = Σ n * p_i * (1 - p_i)^{n-1}
      const pEmpty = ps.map((p) => fracPow(ONE.sub(p), n));
      const pOne = ps.map((p) => p.mul(n).mul(fracPow(ONE.sub(p), n - 1)));
      const eEmpty = pEmpty.reduce((a, b) => a.add(b), ZERO);
      const eOne = pOne.reduce((a, b) => a.add(b), ZERO);

      const tbl = {
        type: 'matrix',
        caption: `Per-box indicator probabilities (n = ${n} balls)`,
        corner: 'Box',
        rowLabels: ps.map((_, j) => `Box ${j + 1}`),
        colLabels: ['p<sub>i</sub>', 'P(empty) = (1−p<sub>i</sub>)<sup>n</sup>', 'P(exact 1) = n·p<sub>i</sub>(1−p<sub>i</sub>)<sup>n−1</sup>'],
        cells: ps.map((p, j) => [pf(p), pEmpty[j].dec(4), pOne[j].dec(4)]),
      };

      return {
        title,
        statement: `<p>${storyHtml}</p>${src ? `<p class="note">Source: ${src}</p>` : ''}`,
        viz: tbl,
        steps: [
          numStep({
            prompt: `Let X<sub>1</sub> = 1 if box 1 is empty (0 otherwise). What is <b>E[X<sub>1</sub>] = P(box 1 is empty)</b>?`,
            fields: [{ label: 'P(box 1 empty)', answer: pEmpty[0], tol: pEmpty[0].d > 100000n ? 0.0005 : undefined }],
            hint: `Number of balls in box 1 is Bin(${n}, ${pf(ps[0])}) ⇒ P(0 balls) = (1 − p₁)^${n}.`,
            explain: `E[X<sub>1</sub>] = (1 − ${pf(ps[0])})<sup>${n}</sup> = (${pf(ONE.sub(ps[0]))})<sup>${n}</sup> = <b>${fd(pEmpty[0])}</b>.`,
          }),
          numStep({
            prompt: `Summing over all ${m} boxes, what is the <b>expected number of empty boxes E[Σ X<sub>i</sub>]</b>?`,
            fields: [{ label: 'E[empty boxes]', answer: eEmpty, tol: eEmpty.d > 100000n ? 0.001 : undefined }],
            hint: equal ? `All boxes are symmetric: ${m} × P(box 1 empty).` : 'Sum (1 − p_i)^n across all boxes.',
            explain: equal
              ? `E[Σ X<sub>i</sub>] = ${m} · (${pf(ONE.sub(ps[0]))})<sup>${n}</sup> = <b>${fd(eEmpty)}</b>.`
              : `E[Σ X<sub>i</sub>] = ${pEmpty.map((x) => x.dec(4)).join(' + ')} = <b>${fd(eEmpty)}</b>.`,
          }),
          numStep({
            prompt: `What is the <b>expected number of boxes with exactly 1 ball, E[Σ Y<sub>i</sub>]</b>?`,
            fields: [{ label: 'E[exact 1 ball]', answer: eOne, tol: eOne.d > 100000n ? 0.001 : undefined }],
            hint: `For box i, P(exactly 1 ball) = C(${n}, 1) · p_i · (1 − p_i)^{${n - 1}} = ${n}·p_i·(1−p_i)^{${n - 1}}; sum over all boxes.`,
            explain: equal
              ? `E[Σ Y<sub>i</sub>] = ${m} · ${n} · (${pf(ps[0])}) · (${pf(ONE.sub(ps[0]))})<sup>${n - 1}</sup> = <b>${fd(eOne)}</b>.`
              : `E[Σ Y<sub>i</sub>] = ${pOne.map((x) => x.dec(4)).join(' + ')} = <b>${fd(eOne)}</b>.`,
          }),
          choiceStep(
            {
              prompt: `The indicators X<sub>1</sub>, …, X<sub>${m}</sub> (whether each box is empty) are <b>not independent</b> (they cannot all equal 1 simultaneously). Why is E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] still exact?`,
              explain: 'Corollary 9.2 (Week 8 p.46–47): Linearity of expectation requires no independence assumption at all. (Variance of a sum, by contrast, requires independence/zero covariance!)',
            },
            'Linearity of expectation (Corollary 9.2) always holds even when variables are dependent',
            ['It is only an asymptotic approximation for large n', 'Because the boxes are identical, the indicators are actually independent', 'It holds only because the number of balls exceeds the number of boxes']
          ),
        ],
        solution: `<p><b>Summary:</b> E[empty boxes] = <b>${fd(eEmpty)}</b> · E[exact 1 ball] = <b>${fd(eOne)}</b>.</p>`,
        data: { mode: 'boxes', n, m, ps, equal, pEmpty, pOne, eEmpty, eOne },
      };
    }

    // mode === 'sum': highways / dice / consecutive matching pairs
    if (notes) {
      const pick = rng.pick(['highways', 'dice']);
      if (pick === 'highways') {
        const lams = [F('3/10'), F('5/10'), F('7/10')];
        const total = F('3/2');
        return {
          title: 'Expectation of sums · Three highways (lecture notes)',
          statement: `<p>In a county, the daily numbers of accidents on 3 highways are <b>Poisson(0.3)</b>, <b>Poisson(0.5)</b>, and <b>Poisson(0.7)</b> random variables, respectively. Find the <b>total expected number of accidents</b> on these three highways today.</p><p class="note">Source: Week 8 p.49–50</p>`,
          steps: [
            numStep({
              prompt: `Using the mean of each highway, what is the total expected number of accidents <b>E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>]</b>?`,
              fields: [{ label: 'E[total]', answer: total }],
              hint: 'For Poisson(λ), E[X] = λ, and E[X₁ + X₂ + X₃] = E[X₁] + E[X₂] + E[X₃].',
              explain: `E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = <b>1.5</b> (Week 8 p.50).`,
            }),
            choiceStep(
              {
                prompt: `If accidents on these 3 highways were <b>dependent</b> (e.g., affected by the same weather), would E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] change?`,
                explain: 'No! E[Σ X_i] = Σ E[X_i] is unaffected by dependence (Corollary 9.2).',
              },
              'No, it is still exactly 1.5 (linearity of expectation does not require independence)',
              ['Yes, under positive dependence it would exceed 1.5', 'Yes, it cannot be computed without knowing the joint distribution', 'No, because Poisson variables are always independent']
            ),
          ],
          solution: `<p><b>Summary:</b> E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = <b>1.5</b>.</p>`,
          data: { mode: 'sum', sub: 'highways', lams, total },
        };
      }
      const nDice = 10;
      const eOneDie = F('7/2');
      const total = eOneDie.mul(nDice);
      return {
        title: 'Expectation of sums · n fair dice (lecture notes)',
        statement: `<p><b>n = ${nDice}</b> fair dice are rolled. Find the expected value of the sum of the outcomes X = Σ<sub>i=1..${nDice}</sub> X<sub>i</sub>.</p><p class="note">Source: Week 8 p.48 (E[X] = 3.5n)</p>`,
        steps: [
          numStep({
            prompt: `What are the expected value of a single fair die <b>E[X<sub>1</sub>]</b> and the expected sum of ${nDice} dice <b>E[X]</b>?`,
            fields: [
              { label: 'E[X₁]', answer: eOneDie },
              { label: 'E[X]', answer: total },
            ],
            hint: 'E[X₁] = (1+2+3+4+5+6)/6 = 3.5; E[Σ X_i] = n · 3.5.',
            explain: `E[X<sub>1</sub>] = 21/6 = <b>3.5</b> ⇒ E[X] = ${nDice} × 3.5 = <b>${fd(total)}</b>.`,
          }),
        ],
        solution: `<p><b>Summary:</b> E[X] = 3.5 × ${nDice} = <b>${fd(total)}</b>.</p>`,
        data: { mode: 'sum', sub: 'dice', nDice, eOneDie, total },
      };
    }

    // Random sum: dependent indicators — number of consecutive matching pairs (HH or TT) in n independent coin flips
    const nFlips = rng.int(6, 12);
    const p = rng.pick([F('1/2'), F('3/5'), F('2/5'), F('3/4'), F('1/4')]);
    const q = ONE.sub(p);
    const pPair = p.mul(p).add(q.mul(q)); // P(i and i+1 match) = p^2 + (1-p)^2
    const nPairs = nFlips - 1;
    const total = pPair.mul(nPairs);

    return {
      title: `Indicator variables · Consecutive matching pairs (n = ${nFlips})`,
      statement: `<p>A coin with probability of heads <b>p = ${pf(p)}</b> is flipped independently <b>n = ${nFlips}</b> times. Let X be the number of consecutive pairs (flips i and i+1, for i = 1, …, ${nPairs}) that <b>match</b> (both heads or both tails). Use indicator variables to find <b>E[X]</b>.</p>`,
      steps: [
        numStep({
          prompt: `How many consecutive pairs (indicator variables I<sub>i</sub>) are there in total?`,
          fields: [{ label: 'Number of pairs', answer: F(nPairs) }],
          hint: `Count pairs 1-2, 2-3, …, (${nFlips}−1)-${nFlips}.`,
          explain: `In ${nFlips} flips there are <b>${nPairs}</b> consecutive pairs (i = 1, …, ${nPairs}).`,
        }),
        numStep({
          prompt: `What is the probability that any single consecutive pair matches, <b>E[I<sub>i</sub>] = P(HH or TT)</b>?`,
          fields: [{ label: 'E[I_i]', answer: pPair }],
          hint: 'P(HH) + P(TT) = p² + (1 − p)².',
          explain: `E[I<sub>i</sub>] = (${pf(p)})<sup>2</sup> + (${pf(q)})<sup>2</sup> = <b>${fd(pPair)}</b>.`,
        }),
        numStep({
          prompt: `What is the total expected number of consecutive matching pairs <b>E[X] = Σ E[I<sub>i</sub>]</b>?`,
          fields: [{ label: 'E[X]', answer: total }],
          hint: 'Adjacent indicators I_i are dependent, yet E[Σ I_i] = Σ E[I_i] is still exact!',
          explain: `E[X] = ${nPairs} · (${fd(pPair)}) = <b>${fd(total)}</b>.`,
        }),
      ],
      solution: `<p><b>Summary:</b> ${nPairs} indicators · ${fd(pPair)} each · <b>E[X] = ${fd(total)}</b>.</p>`,
      data: { mode: 'sum', sub: 'pairs', nFlips, p, nPairs, pPair, total },
    };
  }

  reg({
    id: 'indicator-expectation',
    topic: '4.8',
    title: 'Expected count via indicator variables',
    description: 'E[Σ Xᵢ] = Σ E[Xᵢ] (no independence needed!): balls in boxes, expectation of sums, and consecutive pairs.',
    options: [
      { key: 'mode', label: 'Problem type', default: 'mix', choices: [{ value: 'mix', label: 'Mixed' }, { value: 'boxes', label: 'Balls in boxes' }, { value: 'sum', label: 'Sums / consecutive pairs' }] },
      { key: 'notes', label: 'Lecture notes examples', type: 'checkbox', default: false },
    ],
    generate: genIndicator,
  });

  // ====================================================================================================
  // 6) which-dist (4.7) — "Which distribution?" scenario recognition (MCQ)
  // ====================================================================================================
  const DIST_BANK = [
    (rng) => {
      const n = rng.int(8, 20), p = rng.pick(['0.05', '0.15', '0.2', '0.3']);
      return {
        dist: 'Binomial',
        q: `In a factory, each part is independently defective with probability p = ${p}. What distribution does X, the number of defective parts in a random sample of <b>n = ${n}</b> parts, follow?`,
        correct: `Binomial(n = ${n}, p = ${p})`,
        wrong: [`Hypergeometric(${n}, …, …)`, `Geometric(p = ${p})`, `Negative Binomial(r = ${n}, p = ${p})`],
        explain: `Total number of successes in a fixed number n = ${n} of independent Bernoulli(${p}) trials ⇒ <b>Binomial(${n}, ${p})</b> (Week 6 p.74).`,
      };
    },
    (rng) => {
      const N = rng.pick([15, 20, 25]), m = rng.int(4, 8), n = rng.int(3, 6);
      return {
        dist: 'Hypergeometric',
        q: `A batch of <b>${N}</b> electronic components contains <b>${m}</b> defective ones. For quality control, <b>${n}</b> components are selected <b>without replacement</b>. What distribution does X, the number of defectives selected, follow?`,
        correct: `Hypergeometric(n = ${n}, N = ${N}, m = ${m})`,
        wrong: [`Binomial(n = ${n}, p = ${m}/${N})`, `Negative Binomial(r = ${m}, p = ${n}/${N})`, `Poisson(λ = ${n}·${m}/${N})`],
        explain: `Sampling n = ${n} items <b>without replacement</b> from a finite population (N = ${N}) makes trials dependent ⇒ <b>Hypergeometric</b> (Week 7 p.67).`,
      };
    },
    (rng) => {
      const p = rng.pick(['0.1', '0.2', '0.25', '0.3']);
      return {
        dist: 'Geometric',
        q: `In an interview process where each candidate independently qualifies with probability p = ${p}, what distribution does X, the total number of interviews conducted until the <b>first</b> qualified candidate is found, follow?`,
        correct: `Geometric(p = ${p})`,
        wrong: [`Binomial(n = 1, p = ${p})`, `Poisson(λ = ${p})`, `Negative Binomial(r = 2, p = ${p})`],
        explain: `Total number of independent Bernoulli(${p}) trials until the <b>first success</b> ⇒ <b>Geometric(${p})</b> (Week 6 p.91).`,
      };
    },
    (rng) => {
      const r = rng.int(3, 5), p = rng.pick(['0.15', '0.2', '0.25', '0.4']);
      const ord = r === 3 ? '3rd' : `${r}th`;
      return {
        dist: 'Negative Binomial',
        q: `In a lab, each sample independently tests positive with probability p = ${p}. What distribution does X, the total number of samples tested until the <b>${ord} positive sample</b> is obtained, follow?`,
        correct: `Negative Binomial(r = ${r}, p = ${p})`,
        wrong: [`Binomial(n = ${r}, p = ${p})`, `Geometric(p = ${p})`, `Hypergeometric`],
        explain: `<b>Total number of trials until the r = ${r}-th success</b> (fixed r, random number of trials n) ⇒ <b>Negative Binomial(r = ${r}, p = ${p})</b> (Week 6 p.99–101).`,
      };
    },
    (rng) => {
      const rate = rng.pick([2, 3, 4, 5]), t = rng.pick([2, 3]);
      return {
        dist: 'Poisson',
        q: `Patients arrive at an emergency room as a Poisson process at an average rate of <b>λ = ${rate} per hour</b>. What distribution does N(${t}), the number of arrivals in the next <b>${t} hours</b>, follow?`,
        correct: `Poisson(λt = ${rate * t})`,
        wrong: [`Poisson(λ = ${rate})`, `Geometric(p = 1/${rate})`, `Binomial(n = ${t}, p = ${rate})`],
        explain: `In a Poisson process with rate λ = ${rate}/hour, the count over an interval of length t = ${t} hours follows <b>Poisson(λt = ${rate * t})</b> (Week 7 p.62).`,
      };
    },
    (rng) => {
      const n = rng.pick([500, 1000, 2000]), p = rng.pick(['0.002', '0.003', '0.005']);
      const lam = +(n * Number(p)).toFixed(2);
      return {
        dist: 'Poisson approx',
        q: `A book has <b>n = ${n}</b> pages, and each page independently has a misprint with probability <b>p = ${p}</b>. Which approximation best models the total number of pages with misprints in practice?`,
        correct: `Poisson approximation: λ = np = ${lam}`,
        wrong: [`Geometric(p = ${p})`, `Hypergeometric(${n}, …, …)`, `Multinomial`],
        explain: `n = ${n} is large, p = ${p} is very small, and λ = np = ${lam} is moderate ⇒ <b>Poisson(${lam}) approximation to the Binomial</b> (Week 7 p.48–51).`,
      };
    },
    (rng) => {
      const n = rng.int(8, 15);
      return {
        dist: 'Multinomial',
        q: `Each customer calling a support center is independently routed to tech support (50%), billing (30%), or cancellations (20%). What distribution does the count vector (X<sub>1</sub>, X<sub>2</sub>, X<sub>3</sub>) across these <b>3 categories</b> in <b>n = ${n}</b> random calls follow?`,
        correct: `Multinomial(n = ${n}; 0.5, 0.3, 0.2)`,
        wrong: [`Multivariate Hypergeometric`, `Binomial(n = ${n}, p = 0.5)`, `Poisson(λ = ${n})`],
        explain: `n = ${n} <b>independent</b> trials with <b>k = 3</b> categories (constant p<sub>1</sub>+p<sub>2</sub>+p<sub>3</sub> = 1) ⇒ <b>Multinomial</b> (Week 7 p.76–79).`,
      };
    },
    (rng) => {
      const n = rng.int(4, 6);
      return {
        dist: 'Multivariate Hypergeometric',
        q: `An urn contains 5 red, 6 blue, and 4 yellow marbles (15 total). If <b>n = ${n}</b> marbles are drawn <b>without replacement</b>, what distribution do the color counts (X<sub>1</sub>, X<sub>2</sub>, X<sub>3</sub>) follow?`,
        correct: `Multivariate Hypergeometric (a = (5, 6, 4), N = 15, n = ${n})`,
        wrong: [`Multinomial(n = ${n}; 5/15, 6/15, 4/15)`, `Hypergeometric (2-class)`, `Negative Binomial`],
        explain: `<b>k = 3 classes</b> sampled <b>without replacement</b> from a finite population ⇒ <b>Multivariate Hypergeometric</b> (Week 7 p.82–83). With replacement, it would be Multinomial.`,
      };
    },
    (rng) => {
      const p = rng.pick(['0.12', '0.35', '0.6', '0.8']);
      return {
        dist: 'Bernoulli',
        q: `A single item undergoes a quality test; let X = 1 if it passes (probability ${p}) and X = 0 if it fails (probability ${(1 - Number(p)).toFixed(2)}). What distribution does X follow?`,
        correct: `Bernoulli(p = ${p})`,
        wrong: [`Geometric(p = ${p})`, `Poisson(λ = ${p})`, `Hypergeometric`],
        explain: `A single success/failure (0–1) trial ⇒ <b>Bernoulli(${p})</b> (i.e., Binomial(1, ${p}), Week 6 p.73).`,
      };
    },
  ];

  function genWhichDist(rng) {
    const picked = rng.shuffle(DIST_BANK).slice(0, 4).map((fn) => fn(rng));
    const steps = picked.map((item) =>
      choiceStep(
        {
          prompt: item.q,
          explain: item.explain,
        },
        item.correct,
        item.wrong
      )
    );
    return {
      title: 'Which distribution? · Scenario recognition',
      statement: `<p>Choose the appropriate discrete probability distribution and its parameters for each of the <b>4 scenarios</b> below. <i>Tip:</i> watch for with/without replacement, fixed number of trials vs. 1st/r-th success, 2 vs. k categories, and rare-event / time-interval cues.</p>`,
      steps,
      solution: `<p><b>Correct matches:</b> ${picked.map((x, i) => `${i + 1}) <b>${x.dist}</b>`).join(' · ')}.</p>`,
      data: { picked: picked.map((x) => ({ dist: x.dist, correct: x.correct })) },
    };
  }

  reg({
    id: 'which-dist',
    topic: '4.7',
    title: 'Which distribution? (Scenario recognition)',
    description: 'Identify which of the 8 discrete distributions and which parameters fit a given story.',
    options: [],
    generate: genWhichDist,
  });

  // Expose pure math helpers for tests
  PT.drills['binomial-prob'].lib = { binomPmfF, binomPmfNum, poissonPmf, geomPmfF, negBinPmfF, hypergeomPmfF, multinomPmfF, multiHyperPmfF, fracPow };
})();
