/* English translation of ../binom-poisson.js — keep logic in sync */
/* Step-by-step interactive walkthrough — 4.5 From the Binomial to the Poisson (Week 6 p.73–90; Week 7 p.47–66; Week 8 p.20).
   PT.registerWalk({ topic: '4.5', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = lecture-note examples (Week 7 p.63–64 earthquakes in the Western US, Week 7 p.65 104 earthquakes per year, Week 6 p.78–79 defective screws, Week 8 p.20 cold medicine);
   any other seed = fresh clean numbers via PT.rng(seed) (🎲 button).
   The pure part (PMF calculations, convergence metrics, scenario) is tested in Node: tests/walk-binom-poisson.test.js.
   The DOM is used only inside mount(). */
(function () {
  const PT = window.PT;

  // ------------------------------------------------------------------ pure math helpers
  function logFact(n) {
    let s = 0;
    for (let i = 2; i <= n; i++) s += Math.log(i);
    return s;
  }
  function binomPmf(n, p, k) {
    if (k < 0 || k > n) return 0;
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    const lp = logFact(n) - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p);
    return Math.exp(lp);
  }
  function poissonPmf(lam, k) {
    if (k < 0 || lam < 0) return 0;
    if (lam === 0) return k === 0 ? 1 : 0;
    let term = Math.exp(-lam);
    for (let i = 1; i <= k; i++) term = (term * lam) / i;
    return term;
  }
  function binomCdf(n, p, k) {
    let s = 0;
    for (let i = 0; i <= Math.min(n, k); i++) s += binomPmf(n, p, i);
    return Math.min(1, s);
  }
  function poissonCdf(lam, k) {
    let s = 0;
    for (let i = 0; i <= k; i++) s += poissonPmf(lam, i);
    return Math.min(1, s);
  }
  function maxDiff(n, p, lam) {
    const hi = Math.max(n, Math.ceil(lam + 6 * Math.sqrt(Math.max(lam, 1)) + 8));
    let m = 0;
    for (let k = 0; k <= Math.min(hi, 120); k++) {
      const d = Math.abs(binomPmf(n, p, k) - poissonPmf(lam, k));
      if (d > m) m = d;
    }
    return m;
  }
  // Week 7 p.49 limit factors: P_Bin(k) = A(n,k) * (lam^k/k!) * B(n) / C(n,k)
  function limitFactors(n, lam, k) {
    const p = lam / n;
    let fall = 1;
    for (let j = 0; j < k; j++) fall *= (n - j) / n;
    const powN = Math.pow(1 - p, n);
    const powK = Math.pow(1 - p, k);
    const exactLam = Math.exp(-lam);
    return { p, fall, powN, powK, exactLam, binK: binomPmf(n, p, k), poisK: poissonPmf(lam, k) };
  }
  function bayesPoisson(prior, lam1, lam0, k) {
    const l1 = poissonPmf(lam1, k);
    const l0 = poissonPmf(lam0, k);
    const num = l1 * prior;
    const den = num + l0 * (1 - prior);
    return { l1, l0, num, den, post: num / den, lr: l1 / l0 };
  }

  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  const f4 = (x) => Number(x).toFixed(4);
  const f3 = (x) => Number(x).toFixed(3);
  const f2 = (x) => Number(x).toFixed(2);
  const dec = (x, p = 4) => String(parseFloat(Number(x).toFixed(p)));

  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ scenario generator (pure, no DOM)
  const DEF_PROCESS = {
    ctx: 'Earthquakes in the Western US (Week 7 p.63–64)',
    rate: 2, rateUnit: 'week', t: 2, tLabel: '2 weeks', lam: 4, k: 3, waitT: 1,
  };
  const DEF_APPROX = {
    ctx: 'Defective screws (Week 6 p.78–79)',
    item: 'screw', succ: 'defective', n: 10, p: 0.01, lam: 0.1, k: 2,
  };
  const DEF_BAYES = {
    ctx: 'Cold medicine (Week 8 p.20)',
    evName: 'drug is effective (B)', obsName: '2 colds in a year (C)',
    prior: 0.75, lam1: 3, lam0: 5, k: 2,
  };

  function makeFormulaQ(r, def) {
    const bank = [
      {
        q: 'For X ~ Poisson(λ), which of the following is the probability of no events, P(X = 0)?',
        opts: ['e<sup>−λ</sup>', '0', '1 − e<sup>−λ</sup>', 'λ · e<sup>−λ</sup>'],
        ans: 0,
        ex: 'With k = 0, λ<sup>0</sup> = 1 and 0! = 1, so P(X = 0) = e<sup>−λ</sup> (Week 7 p.47).',
        why: { 1: '0! = 1 and λ<sup>0</sup> = 1, so the answer is e<sup>−λ</sup>, not 0.', 2: '1 − e<sup>−λ</sup> is the probability of "at least one event", P(X ≥ 1).', 3: 'λ·e<sup>−λ</sup> is P(X = 1).' },
      },
      {
        q: 'If X ~ Poisson(λ = 3) and P(X = 2) is known, how do we find P(X = 3) using the recursion (Eq. 7.6)?',
        opts: ['P(X = 3) = (3 / 3) · P(X = 2) = P(X = 2)', 'P(X = 3) = (3 / 2) · P(X = 2)', 'P(X = 3) = 3 · P(X = 2)', 'P(X = 3) = e<sup>−3</sup> · P(X = 2)'],
        ans: 0,
        ex: 'Eq. (7.6): P(X = i + 1) = [λ/(i + 1)] P(X = i). With i = 2 and λ = 3, the factor is 3/3 = 1 ⇒ P(3) = P(2)!',
        why: { 1: 'The denominator must be i + 1 = 3, not i.', 2: 'Do not forget to divide by (i + 1) = 3.', 3: 'e<sup>−λ</sup> is common to all terms and cancels in the ratio.' },
      },
      {
        q: 'Where does the k! in the denominator of the Poisson formula come from, intuitively?',
        opts: [
          'The order in which the k events occur within the time interval (or among n trials) does not matter (the 1/k! in C(n, k))',
          'To make E[X] = λ larger',
          'To make the variance equal to λ²',
          'Because it is defined only when k ≥ 2',
        ],
        ans: 0,
        ex: 'The 1/k! in the binomial coefficient C(n, k) = n(n−1)⋯(n−k+1) / k! remains because we ignore the order in which the k events arrive (Week 7 p.49).',
        why: { 1: 'k! is the series coefficient that makes the probabilities sum to 1, and it comes from the order correction.', 2: 'The Poisson variance is λ, not λ².', 3: 'Since 0! = 1 and 1! = 1, it is defined for every k ≥ 0.' },
      },
    ];
    const item = def ? bank[0] : r.pick(bank);
    return mcq(r, item.q, item.opts, item.ans, item.ex, item.why, { optw: 180 });
  }

  function makeScaleQ(r, def) {
    if (def) {
      return mcq(
        r,
        'Lecture notes (Week 7 p.65): In a region, earthquakes form a Poisson process at an average rate of <b>104 earthquakes</b> per year (1 year = 52 weeks). What is the probability of at most 1 earthquake in a given week?',
        ['3e<sup>−2</sup> ≈ 0.406', '105e<sup>−104</sup>', '2e<sup>−2</sup> ≈ 0.271', '1 − 3e<sup>−2</sup> ≈ 0.594'],
        0,
        'λ = 104/year and t = 1/52 year ⇒ λt = 2. P(X ≤ 1) = e<sup>−2</sup> + 2e<sup>−2</sup> = 3e<sup>−2</sup> ≈ 0.406 (Week 7 p.65).',
        {
          1: 'You forgot to rescale the time unit to weeks: t = 1/52 year ⇒ λt = 104/52 = 2.',
          2: 'You forgot the term P(X = 0) = e<sup>−2</sup>; 2e<sup>−2</sup> is only P(X = 1).',
          3: '1 − 3e<sup>−2</sup> is the probability of P(X ≥ 2) (at least 2 earthquakes).',
        },
        { optw: 160 }
      );
    }
    const sc = r.pick([
      { rate: 6, rUnit: 'hour', tTxt: '20 minutes (1/3 hour)', tNum: '1/3', lam: 2 },
      { rate: 12, rUnit: 'hour', tTxt: '15 minutes (1/4 hour)', tNum: '1/4', lam: 3 },
      { rate: 1.5, rUnit: 'day', tTxt: '2 days', tNum: '2', lam: 3 },
      { rate: 0.5, rUnit: 'week', tTxt: '4 weeks', tNum: '4', lam: 2 },
    ]);
    const pLe1 = (1 + sc.lam) * Math.exp(-sc.lam);
    return mcq(
      r,
      `Calls arrive at a call center as a Poisson process with rate <b>λ = ${sc.rate} / ${sc.rUnit}</b>. What is the probability of at most 1 call within <b>${sc.tTxt}</b>?`,
      [
        `${1 + sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(pLe1)}`,
        `${1 + sc.rate}e<sup>−${sc.rate}</sup> (without rescaling)`,
        `${sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(sc.lam * Math.exp(-sc.lam))}`,
        `1 − ${1 + sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(1 - pLe1)}`,
      ],
      0,
      `λt = ${sc.rate} × (${sc.tNum}) = ${sc.lam} ⇒ P(X ≤ 1) = e<sup>−${sc.lam}</sup> + ${sc.lam}e<sup>−${sc.lam}</sup> = ${1 + sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(pLe1)}.`,
      {
        1: `You forgot to rescale the time unit: λt = ${sc.rate} × ${sc.tNum} = ${sc.lam}.`,
        2: `You forgot to add the term P(X = 0) = e<sup>−${sc.lam}</sup>.`,
        3: `This is P(X ≥ 2); "at most 1" = P(0) + P(1).`,
      },
      { optw: 170 }
    );
  }

  function genProcess(r) {
    const bank = [
      { ctx: 'Equipment failure reports at an intersection', rate: 1.5, rateUnit: 'day', t: 2, tLabel: '2 days', lam: 3, k: 2, waitT: 1 },
      { ctx: 'Critical error logs arriving at a server', rate: 1, rateUnit: 'hour', t: 2, tLabel: '2 hours', lam: 2, k: 2, waitT: 1 },
      { ctx: 'Ambulances arriving at an emergency room', rate: 0.5, rateUnit: 'hour', t: 3, tLabel: '3 hours', lam: 1.5, k: 2, waitT: 2 },
      { ctx: 'Small equipment failures at a construction site', rate: 2.5, rateUnit: 'week', t: 2, tLabel: '2 weeks', lam: 5, k: 3, waitT: 1 },
      { ctx: 'Cargo ships arriving at a port', rate: 1, rateUnit: 'day', t: 3, tLabel: '3 days', lam: 3, k: 3, waitT: 1 },
    ];
    return Object.assign({}, r.pick(bank));
  }

  function genApprox(r) {
    const bank = [
      { ctx: 'Production line inspection', item: 'chip', succ: 'defective', n: 100, p: 0.015, lam: 1.5, k: 2 },
      { ctx: 'Print quality inspection', item: 'page', succ: 'faulty', n: 200, p: 0.01, lam: 2, k: 2 },
      { ctx: 'Insurance portfolio', item: 'policy', succ: 'damaged', n: 250, p: 0.008, lam: 2, k: 3 },
      { ctx: 'E-commerce packing', item: 'parcel', succ: 'missing', n: 100, p: 0.01, lam: 1, k: 2 },
      { ctx: 'Server memory modules', item: 'module', succ: 'failed', n: 400, p: 0.005, lam: 2, k: 2 },
    ];
    return Object.assign({}, r.pick(bank));
  }

  function genBayes(r) {
    const bank = [
      { ctx: 'New quality filter (lecture-note pattern)', evName: 'filter is effective (B)', obsName: '1 failure in a day (C)', prior: 0.6, lam1: 1, lam0: 3, k: 1 },
      { ctx: 'Network security patch (lecture-note pattern)', evName: 'patch is effective (B)', obsName: '2 attacks in a week (C)', prior: 0.7, lam1: 2, lam0: 4, k: 2 },
      { ctx: 'Two different seasons (lecture-note pattern)', evName: 'quiet season (B)', obsName: '1 request in a day (C)', prior: 0.5, lam1: 1, lam0: 4, k: 1 },
      { ctx: 'New maintenance program (lecture-note pattern)', evName: 'program is successful (B)', obsName: '2 shutdowns in a month (C)', prior: 0.8, lam1: 2, lam0: 5, k: 2 },
    ];
    return Object.assign({}, r.pick(bank));
  }

  function makeTreeQs(r, def) {
    const pool = [
      {
        q: 'A bag has 12 red and 8 blue balls. When 5 balls are selected <b>without replacement</b>, which distribution does the number of red balls X follow?',
        opts: ['Hypergeometric(5, 20, 12)', 'Binomial(5, 0.6)', 'Poisson(3)', 'Negative Binomial(5, 0.6)'],
        ans: 0,
        ex: 'Fixed n = 5, 2 colors, but <b>without replacement</b> (dependent) ⇒ Hypergeometric.',
        why: { 1: 'When drawing without replacement, the probability changes with each draw, so it is not binomial.', 2: 'Poisson is for rare events; here N = 20 is small and p = 0.6 is large, so the events are not rare.', 3: 'The number of trials is fixed (5); there is no waiting for a given number of successes.' },
      },
      {
        q: 'A server receives an average of 2.4 requests per minute (constant rate, independent disjoint intervals). Which distribution does the number of requests in the next 5 minutes follow?',
        opts: ['Poisson(λt = 12)', 'Binomial(5, 2.4)', 'Geometric(1/2.4)', 'Multinomial'],
        ans: 0,
        ex: 'Counting events over a continuous time interval at a constant rate ⇒ Poisson(λt = 2.4 × 5 = 12).',
        why: { 1: 'The probability p = 2.4 is impossible (p ≤ 1)!', 2: 'The geometric distribution counts the number of discrete trials until the first success.', 3: 'There are no categories to split into; there is a total count over a time interval.' },
      },
      {
        q: 'An athlete hits each shot independently with probability 0.25. Which distribution does the total number of shots taken until the <b>3rd hit</b> follow?',
        opts: ['Negative Binomial(r = 3, p = 0.25)', 'Binomial(n = 3, p = 0.25)', 'Geometric(p = 0.25)', 'Hypergeometric'],
        ans: 0,
        ex: 'r = 3: total number of trials until the r-th success ⇒ Negative Binomial(3, 0.25).',
        why: { 1: 'The binomial counts hits in a fixed 3 shots; here the number of shots is random.', 2: 'The geometric is only for the first success (r = 1).', 3: 'There is no sampling without replacement from a finite population.' },
      },
      {
        q: 'A box has 4 red, 5 white, and 6 black balls. When 4 balls are selected <b>without replacement</b>, which distribution do the color counts (X₁, X₂, X₃) follow?',
        opts: ['Multivariate Hypergeometric', 'Multinomial', 'Hypergeometric (2-class)', 'Poisson'],
        ans: 0,
        ex: 'k = 3 categories + selection <b>without replacement</b> ⇒ Multivariate Hypergeometric (Week 7 p.82).',
        why: { 1: 'Multinomial is for trials with replacement / independent trials.', 2: 'With 3 colors, the two-class hypergeometric is not enough.', 3: 'Sampling without replacement from a finite population.' },
      },
    ];
    const picked = def ? [pool[0], pool[1]] : r.shuffle(pool).slice(0, 2);
    return picked.map((p) => mcq(r, p.q, p.opts, p.ans, p.ex, p.why, { optw: 190 }));
  }

  function makeQuiz(r, def) {
    const lamA = def ? 2 : r.pick([1.5, 2, 3]);
    const tA = def ? 3 : r.pick([2, 3, 4]);
    const lamB = def ? 4 : r.pick([4, 9, 16]);
    const sdB = Math.sqrt(lamB);
    const nC = def ? 20 : r.pick([16, 20, 30]);
    const pC = 0.5;
    const lamD = def ? 0.5 : r.pick([0.5, 1, 2]);
    return [
      mcq(
        r,
        `In a process with rate λ = ${lamA} / hour, what is the probability of no events in the next <b>${tA} hours</b>, P(N(${tA}) = 0)?`,
        [`e<sup>−${dec(lamA * tA)}</sup>`, `e<sup>−${dec(lamA)}</sup>`, `1 − e<sup>−${dec(lamA * tA)}</sup>`, `${dec(lamA * tA)}e<sup>−${dec(lamA * tA)}</sup>`],
        0,
        `λt = ${lamA} × ${tA} = ${dec(lamA * tA)} ⇒ P(N(${tA}) = 0) = e<sup>−${dec(lamA * tA)}</sup>.`,
        {
          1: `You forgot to multiply by the time t = ${tA} hours!`,
          2: `1 − e<sup>−λt</sup> is the probability of "at least 1 event".`,
          3: `This is P(N(${tA}) = 1).`,
        },
        { optw: 150 }
      ),
      mcq(
        r,
        `Why is the Poisson(λ = ${nC * pC}) approximation <b>not appropriate</b> for X ~ Binomial(n = ${nC}, p = ${pC})?`,
        [
          `p = ${pC} is not small; the binomial variance is ${nC * pC * (1 - pC)} while the Poisson variance is ${nC * pC} (twice as large!)`,
          `Because n = ${nC} is not odd`,
          `Because λ = ${nC * pC} is an integer`,
          `It is actually an excellent approximation and can always be used`,
        ],
        0,
        `The Poisson approximation requires p to be small; when p = 0.5, np(1−p) = 0.5·np ≠ np, so the spread is seriously distorted.`,
        {
          1: 'It has nothing to do with whether n is odd or even.',
          2: 'λ can be an integer (e.g., λ = 2, 4); the problem is that p is large.',
          3: 'If p is large, the Poisson approximation produces a serious error!',
        }
      ),
      mcq(
        r,
        `What is the <b>standard deviation SD(X)</b> of the random variable X ~ Poisson(λ = ${lamB})?`,
        [String(sdB), String(lamB), String(lamB * lamB), String(1 / sdB)],
        0,
        `For Poisson(λ), Var(X) = λ = ${lamB} ⇒ SD(X) = √λ = √${lamB} = ${sdB}.`,
        {
          1: `${lamB} is the variance (Var(X) = λ); take the square root for the standard deviation!`,
          2: 'You take the square root, not the square.',
          3: 'It is √λ, not the reciprocal.',
        },
        { optw: 120 }
      ),
      mcq(
        r,
        `For X ~ Poisson(λ = ${lamD}), which is the probability of "at least 1 event", P(X ≥ 1)?`,
        [`1 − e<sup>−${lamD}</sup>`, `e<sup>−${lamD}</sup>`, `1 − ${lamD}e<sup>−${lamD}</sup>`, `${lamD}e<sup>−${lamD}</sup>`],
        0,
        `P(X ≥ 1) = 1 − P(X = 0) = 1 − e<sup>−${lamD}</sup> (Week 7 p.53).`,
        {
          1: 'This is P(X = 0) (no events at all).',
          2: 'It is 1 − P(X = 0), not 1 − P(X = 1).',
          3: 'This is P(X = 1).',
        },
        { optw: 140 }
      ),
      mcq(
        r,
        'The number of customers arriving at a store averages 4 per hour (Poisson). How does having no customers in the first 2 hours affect the distribution of the number of customers arriving in the 3rd hour?',
        [
          'It does not: the number of customers in the 3rd hour is still Poisson(4) (disjoint intervals are independent)',
          'An average of 12 customers is expected in the 3rd hour (compensation effect)',
          'It drops to 0 on average in the 3rd hour',
          'It becomes a binomial distribution',
        ],
        0,
        'Assumption 3 of the Poisson process (Week 7 p.60–61): the numbers of events in nonoverlapping intervals are independent of each other.',
        {
          1: 'The process has no "make-up" memory; disjoint intervals are independent.',
          2: 'Having 0 events in the previous interval does not change the rate of the next interval.',
          3: 'The same Poisson(4) distribution applies.',
        }
      ),
    ];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    const proc = def ? Object.assign({}, DEF_PROCESS) : genProcess(r);
    const appr = def ? Object.assign({}, DEF_APPROX) : genApprox(r);
    const bay = def ? Object.assign({}, DEF_BAYES) : genBayes(r);

    // Derived exact values
    const procP0 = poissonPmf(proc.lam, 0);
    const procP1 = poissonPmf(proc.lam, 1);
    const procP2 = poissonPmf(proc.lam, 2);
    const procLe = poissonCdf(proc.lam, proc.k - 1);
    const procGe = 1 - procLe;
    const procWait = Math.exp(-proc.rate * proc.waitT);

    const apprBin = 1 - binomCdf(appr.n, appr.p, appr.k - 1);
    const apprPois = 1 - poissonCdf(appr.lam, appr.k - 1);
    const apprP0 = poissonPmf(appr.lam, 0);

    const bayRes = bayesPoisson(bay.prior, bay.lam1, bay.lam0, bay.k);

    return {
      seed, def,
      proc: Object.assign(proc, { p0: procP0, p1: procP1, p2: procP2, pLe: procLe, pGe: procGe, pWait: procWait }),
      appr: Object.assign(appr, { pBin: apprBin, pPois: apprPois, p0: apprP0 }),
      bay: Object.assign(bay, bayRes),
      formulaQ: makeFormulaQ(rs, def),
      scaleQ: makeScaleQ(rs, def),
      treeQs: makeTreeQs(rs, def),
      quiz: makeQuiz(rs, def),
    };
  }

  // ================================================================== DOM
  const STEPS = [
    { t: 'Why Poisson?' },
    { t: 'Live convergence' },
    { t: 'Formula parts', sc: true },
    { t: 'Time scaling (λt)', sc: true },
    { t: 'Lecture-note example', sc: true },
    { t: 'Try your own numbers', sc: true },
    { t: 'Poisson + Bayes', sc: true },
    { t: 'Decision tree', sc: true },
    { t: 'Summary and exam-trap quiz', sc: true },
  ];

  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('bp-walk-style')) return;
    const st = document.createElement('style');
    st.id = 'bp-walk-style';
    st.textContent = `
      .bp-stat { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 8px; margin: 10px 0; }
      .bp-stat > div { background: var(--bg); border: 1px solid var(--line); border-radius: 9px; padding: 7px 10px; }
      .bp-stat .k { font-size: 11.5px; color: var(--muted); display: block; }
      .bp-stat .v { font: 700 16px var(--mono); color: var(--ink); }
      .bp-leg { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12.5px; color: var(--muted); margin: 4px 0 8px; align-items: center; }
      .bp-sw { display: inline-block; width: 12px; height: 12px; border-radius: 3px; vertical-align: -2px; margin-right: 4px; }
      .bp-sw.bin { background: var(--c-conf); opacity: 0.72; }
      .bp-sw.pois { border: 2px solid var(--c-acc); background: transparent; }
      .bp-frames { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0; }
      .bp-frames button { font: 600 12px var(--mono); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); cursor: pointer; }
      .bp-frames button.on { background: var(--acc); border-color: var(--acc); color: #fff; }
      .bp-tree-node { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 12px; margin: 8px 0; }
      .bp-tree-path { font-size: 12.5px; color: var(--muted); margin-bottom: 6px; }
      .bp-tree-ans { border-left: 4px solid var(--good); background: var(--good-soft); padding: 10px 12px; border-radius: 0 9px 9px 0; margin-top: 8px; }
      .bp-badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 650; }
      .bp-badge.ok { background: var(--good-soft); color: var(--good); }
      .bp-badge.mid { background: var(--warn-soft); color: var(--warn); }
      .bp-badge.bad { background: var(--bad-soft); color: var(--bad); }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;
  const frac = (a, b) => `<span class="w-frac"><span>${a}</span><span>${b}</span></span>`;
  const num = (v) => {
    const s = String(v).trim().replace(',', '.');
    if (s === '') return NaN;
    if (s.includes('/')) {
      const parts = s.split('/');
      if (parts.length === 2) {
        const a = Number(parts[0]), b = Number(parts[1]);
        if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) return a / b;
      }
    }
    const x = Number(s);
    return Number.isFinite(x) ? x : NaN;
  };
  const near = (x, a, tol) => Math.abs(x - a) <= tol;

  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="?" aria-label="answer">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Check</button><button class="btn ghost sm">Show</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const x = num(inp.value);
      if (Number.isNaN(x)) { fb.className = 'w-fb bad'; fb.innerHTML = 'Enter a valid number (a decimal or a fraction a/b).'; return; }
      if (near(x, sp.ans, sp.tol || 1e-6)) { ok('✓ ' + (sp.ok || 'Correct!')); return; }
      const tr = (sp.traps || []).find((t) => t[0](x));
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
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Not this one, try again.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chain(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountQ($(el, '#wq' + (i + 1)), sp, () => { if (sp.after) sp.after(); if (++solved === specs.length && done) done(); }));
  }
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  // SVG bar chart: binomial + optional Poisson comparison
  function drawBarsSvg(svg, cfg) {
    const ks = cfg.ks, bin = cfg.bin, pois = cfg.pois, hl = new Set(cfg.hl || []);
    const W = 680, H = 225, L = 44, R = 14, T = 18, B = 34;
    const maxV = Math.max(0.05, ...bin, ...(pois || [0])) * 1.15;
    const bw = (W - L - R) / ks.length;
    const Y = (v) => T + (1 - v / maxV) * (H - T - B);
    let g = '';
    for (let j = 0; j <= 4; j++) {
      const v = (maxV * j) / 4;
      g += `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)"/>`;
      g += `<text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v.toFixed(2)}</text>`;
    }
    const pts = [];
    ks.forEach((k, i) => {
      const x0 = L + i * bw;
      const pad = bw * 0.14;
      const w = Math.max(3, bw - 2 * pad);
      const bv = bin[i] || 0;
      const yB = Y(bv), hB = Math.max(0, H - B - yB);
      const fill = hl.has(k) ? 'var(--good)' : 'var(--c-conf)';
      g += `<rect x="${(x0 + pad).toFixed(1)}" y="${yB.toFixed(1)}" width="${w.toFixed(1)}" height="${hB.toFixed(1)}" rx="2.5" fill="${fill}" opacity="${hl.has(k) ? '0.88' : '0.68'}"/>`;
      if (pois) {
        const pv = pois[i] || 0;
        const yP = Y(pv), hP = Math.max(0, H - B - yP);
        g += `<rect x="${(x0 + pad * 1.6).toFixed(1)}" y="${yP.toFixed(1)}" width="${Math.max(2, bw - 3.2 * pad).toFixed(1)}" height="${hP.toFixed(1)}" rx="2" fill="none" stroke="var(--c-acc)" stroke-width="2"/>`;
        pts.push(`${(x0 + bw / 2).toFixed(1)},${yP.toFixed(1)}`);
      }
      if (ks.length <= 16 || k % 2 === 0) {
        g += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${H - B + 16}" text-anchor="middle">${k}</text>`;
      }
    });
    if (pois && pts.length > 1) {
      g += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--c-acc)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.8"/>`;
    }
    g += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--muted)"/>`;
    g += `<text x="${W - R}" y="${H - 4}" text-anchor="end">k (number of successes / events)</text><text x="4" y="12">P(X = k)</text>`;
    svg.innerHTML = g;
  }

  // ---------------- 1 · Why Poisson? (n, p sliders + binomial bar chart)
  function s1(el) {
    el.innerHTML = `${kick('Intuition · The binomial limit')}<h2>Why do we need the Poisson distribution?</h2>
    <p>Imagine a book page with <b>n = 1000</b> letters, where each letter is printed incorrectly with probability 2 in 1000 (<b>p = 0.002</b>). The binomial formula requires <code>C(1000, k)·0.002<sup>k</sup>·0.998<sup>1000−k</sup></code>. Here <code>1000!</code> is enormous, and very often we do not even know the true <code>n</code> (e.g., how many people could <i>possibly</i> come to the post office in a day?).</p>
    <p>Play with the binomial bar chart using the <b>n</b> and <b>p</b> sliders below. Watch how the Poisson(λ = np) distribution, shown with a red outline, settles onto the binomial as <b>n grows and p shrinks</b>:</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>n (number of trials) = <b id="vn1">20</b><input type="range" id="rn1" min="5" max="100" step="1" value="20" aria-label="n"></div>
        <div>p (success probability) = <b id="vp1">0.10</b><input type="range" id="rp1" min="0.01" max="0.50" step="0.01" value="0.10" aria-label="p"></div>
      </div>
      <div class="w-row" style="margin:6px 0 8px">
        <button class="btn ghost sm" data-pre="10,0.5">Coin flips (10, 0.50)</button>
        <button class="btn ghost sm" data-pre="40,0.05">Rare event (40, 0.05)</button>
        <button class="btn ghost sm" data-pre="100,0.02">Very rare (100, 0.02)</button>
      </div>
      <div class="bp-leg"><span><i class="bp-sw bin"></i>Binomial(n, p)</span><span><i class="bp-sw pois"></i>Poisson(λ = np)</span><span id="q1"></span></div>
      <svg class="w-chart" id="c1" viewBox="0 0 680 225" role="img" aria-label="Comparison of binomial and Poisson PMFs"></svg>
      <div class="bp-stat" id="st1"></div>
    </div>
    <div class="w-callout"><b>Tip:</b> The binomial variance is <b>np(1 − p)</b>, while the Poisson variance is <b>λ = np</b>. <b>When p is small</b>, (1 − p) ≈ 1, so the two distributions have nearly the same mean and spread! Try p = 0.50: the binomial variance is only half the Poisson variance.</div>`;

    function draw() {
      const n = +$(el, '#rn1').value, p = +$(el, '#rp1').value;
      const lam = n * p, vBin = lam * (1 - p), mode = Math.floor((n + 1) * p);
      $(el, '#vn1').textContent = n;
      $(el, '#vp1').textContent = p.toFixed(2);
      const kMax = Math.min(n, Math.max(10, Math.ceil(lam + 4 * Math.sqrt(Math.max(lam, 1)) + 2)));
      const ks = [], bin = [], pois = [];
      for (let k = 0; k <= kMax; k++) { ks.push(k); bin.push(binomPmf(n, p, k)); pois.push(poissonPmf(lam, k)); }
      drawBarsSvg($(el, '#c1'), { ks, bin, pois });
      const err = maxDiff(n, p, lam);
      const badge = err < 0.01 ? '<span class="bp-badge ok">Excellent approximation ✓</span>' : err < 0.03 ? '<span class="bp-badge mid">Moderate approximation</span>' : '<span class="bp-badge bad">p is too large — poor approximation</span>';
      $(el, '#q1').innerHTML = badge;
      $(el, '#st1').innerHTML = `
        <div><span class="k">λ = np (E[X])</span><span class="v">${f2(lam)}</span></div>
        <div><span class="k">Var<sub>Bin</sub> = np(1−p)</span><span class="v">${f2(vBin)}</span></div>
        <div><span class="k">Most likely k* = ⌊(n+1)p⌋</span><span class="v">${mode}</span></div>
        <div><span class="k">Maks. |Bin − Pois|</span><span class="v">${f4(err)}</span></div>`;
    }
    $(el, '#rn1').oninput = draw;
    $(el, '#rp1').oninput = draw;
    el.querySelectorAll('[data-pre]').forEach((b) => (b.onclick = () => {
      const [n, p] = b.dataset.pre.split(',');
      $(el, '#rn1').value = n; $(el, '#rp1').value = p; draw();
    }));
    draw();
  }

  // ---------------- 2 · Live convergence (λ fixed, n↑ p↓, "play step by step")
  function s2(el, sc, regTimer) {
    const NS = [4, 6, 10, 20, 40, 100, 500];
    let lam = 2, idx = 0, playing = false, timer = null;

    el.innerHTML = `${kick('Convergence player · Week 7 p.48–50')}<h2>Keep λ = np fixed: what happens as n ↑ and p ↓?</h2>
    <p>Keep the average (<b>λ = np</b>) fixed. As the number of trials <b>n ↑</b> increases, the success probability of each trial <b>p = λ/n ↓</b> decreases. Press the <b>"Play step by step"</b> button and watch how the binomial bars lock onto the Poisson outline:</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <div class="w-row"><span>Fixed mean <b>λ = np</b>:</span><span class="w-seg" id="lseg">${[1, 2, 3, 4].map((v) => `<button data-l="${v}" class="${v === lam ? 'on' : ''}">${v}</button>`).join('')}</span></div>
        <div class="w-row">
          <button class="btn ghost sm" id="pPrev">◀ Previous</button>
          <button class="btn primary sm" id="pPlay">▶ Play step by step</button>
          <button class="btn ghost sm" id="pNext">Next ▶</button>
        </div>
      </div>
      <div class="bp-frames" id="frames"></div>
      <div class="bp-leg"><span><i class="bp-sw bin"></i>Binomial(n, λ/n)</span><span><i class="bp-sw pois"></i>Limit: Poisson(λ)</span></div>
      <svg class="w-chart" id="c2" viewBox="0 0 680 225" role="img" aria-label="Convergence of the binomial to the Poisson"></svg>
      <div class="bp-stat" id="st2"></div>
      <div class="w-callout" id="alg2" style="margin-bottom:0"></div>
    </div>`;

    const stop = () => { playing = false; if (timer) { clearInterval(timer); timer = null; } const b = $(el, '#pPlay'); if (b) b.textContent = '▶ Play step by step'; };
    regTimer(stop);

    function draw() {
      const n = NS[idx], p = lam / n, kFocus = Math.min(2, n);
      const kMax = Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam) + 1));
      const ks = [], bin = [], pois = [];
      for (let k = 0; k <= kMax; k++) { ks.push(k); bin.push(binomPmf(n, p, k)); pois.push(poissonPmf(lam, k)); }
      drawBarsSvg($(el, '#c2'), { ks, bin, pois });
      $(el, '#frames').innerHTML = NS.map((v, j) => `<button class="${j === idx ? 'on' : ''}" data-j="${j}">n=${v}</button>`).join('');
      el.querySelectorAll('#frames button').forEach((b) => (b.onclick = () => { stop(); idx = +b.dataset.j; draw(); }));
      const err = maxDiff(n, p, lam);
      const lf = limitFactors(n, lam, kFocus);
      $(el, '#st2').innerHTML = `
        <div><span class="k">n (trials)</span><span class="v">${n}</span></div>
        <div><span class="k">p = λ/n</span><span class="v">${p < 0.01 ? p.toFixed(4) : p.toFixed(3)}</span></div>
        <div><span class="k">Var<sub>Bin</sub> → λ</span><span class="v">${f3(lam * (1 - p))} → ${lam}</span></div>
        <div><span class="k">Maks. hata</span><span class="v" style="color:${err < 0.01 ? 'var(--good)' : 'var(--ink)'}">${f4(err)}</span></div>`;
      $(el, '#alg2').innerHTML = `<b>Week 7 p.49 limit factors (for k = ${kFocus}):</b><br>
        <code>n(n−1)/n² = <b>${f4(lf.fall)}</b> → 1</code> · <code>(1 − λ/n)<sup>n</sup> = <b>${f4(lf.powN)}</b> → e<sup>−${lam}</sup> = ${f4(lf.exactLam)}</code> · <code>(1 − λ/n)<sup>${kFocus}</sup> = <b>${f4(lf.powK)}</b> → 1</code><br>
        <span class="w-note">Result: P<sub>Bin</sub>(${kFocus}) = <b>${f4(lf.binK)}</b> · P<sub>Pois</sub>(${kFocus}) = <b>${f4(lf.poisK)}</b> (difference ${f4(Math.abs(lf.binK - lf.poisK))}).</span>`;
      $(el, '#pPrev').disabled = idx === 0;
      $(el, '#pNext').disabled = idx === NS.length - 1;
    }

    el.querySelectorAll('#lseg button').forEach((b) => (b.onclick = () => {
      stop(); lam = +b.dataset.l;
      el.querySelectorAll('#lseg button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    $(el, '#pPrev').onclick = () => { stop(); if (idx > 0) { idx--; draw(); } };
    $(el, '#pNext').onclick = () => { stop(); if (idx < NS.length - 1) { idx++; draw(); } };
    $(el, '#pPlay').onclick = () => {
      if (playing) { stop(); return; }
      if (idx === NS.length - 1) idx = 0;
      playing = true;
      $(el, '#pPlay').textContent = '⏸ Pause';
      draw();
      timer = setInterval(() => {
        if (idx < NS.length - 1) { idx++; draw(); }
        else stop();
      }, 900);
    };
    draw();
  }

  // ---------------- 3 · Formula parts (clickable e^{-λ}, λ^k, k!)
  function s3(el, sc) {
    el.innerHTML = `${kick('Formula anatomy · Week 7 p.47, 54–57, 66')}<h2>The three clickable parts of the Poisson PMF</h2>
    <p>Tap any part of the formula to see what it means and where it comes from in the binomial limit:</p>
    <div class="w-box">
      <div class="w-formula">P(X = k) = <span class="w-part w-conf" data-p="exp">e<sup>−λ</sup></span> · ${frac('<span class="w-part w-var" data-p="pow">λ<sup>k</sup></span>', '<span class="w-part w-acc" data-p="fac">k!</span>')}</div>
      <div class="w-cards">
        <div class="w-card" data-p="exp" style="--c:var(--c-conf)"><div class="w-conf">e<sup>−λ</sup> · Factor for no events at all</div><p class="w-note">P(X = 0) = e<sup>−λ</sup>. It comes from the limit (1 − λ/n)<sup>n</sup> in the binomial; it ensures that the sum over all k = 0,1,2,… equals 1 (e<sup>−λ</sup>·e<sup>λ</sup> = 1).</p></div>
        <div class="w-card" data-p="pow" style="--c:var(--c-var)"><div class="w-var">λ<sup>k</sup> · The k-th power of the expected rate</div><p class="w-note">Each event carries weight λ. λ = E[X] = Var(X) (in the process, λt). For k = 0, λ<sup>0</sup> = 1.</p></div>
        <div class="w-card" data-p="fac" style="--c:var(--c-acc)"><div class="w-acc">k! · Order correction</div><p class="w-note">The order in which the k events arrive does not matter (the 1/k! denominator in C(n,k)). Since 0! = 1, k = 0 works without a problem.</p></div>
      </div>
      <div class="w-row" style="margin-top:12px;justify-content:center;gap:14px">
        <label class="w-row" style="gap:6px">λ = <input class="w-in" id="fLam" type="text" value="2" style="width:68px"></label>
        <label class="w-row" style="gap:6px">k = <input class="w-in" id="fK" type="text" value="3" style="width:60px"></label>
        <span id="fOut" class="mono"></span>
      </div>
    </div>
    <div class="w-callout"><b>Quick recursion (Eq. 7.6, Week 7 p.66):</b> Start with P(X = 0) = e<sup>−λ</sup>; each next term is <code>P(k + 1) = [λ / (k + 1)] · P(k)</code>. On a calculator, this builds a whole table in seconds without repeatedly computing factorials!</div>
    <div id="m3"></div>`;

    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    const upd = () => {
      const l = num($(el, '#fLam').value), k = Math.round(num($(el, '#fK').value));
      if (!(l > 0) || !(k >= 0) || k > 40) { $(el, '#fOut').textContent = 'Enter λ > 0 and 0 ≤ k ≤ 40'; return; }
      const pv = poissonPmf(l, k);
      $(el, '#fOut').innerHTML = `e<sup>−${dec(l)}</sup>·${dec(l)}<sup>${k}</sup>/${k}! = <b>${f4(pv)}</b>`;
    };
    $(el, '#fLam').oninput = upd; $(el, '#fK').oninput = upd; upd();
    mountMcq($(el, '#m3'), sc.formulaQ);
  }

  // ---------------- 4 · Time scaling (λt)
  function s4(el, sc) {
    el.innerHTML = `${kick('Poisson process · Week 7 p.59–65')}<h2>When the time t is multiplied, the parameter becomes λt</h2>
    <p>If events arrive along the time axis at a constant rate <b>λ</b>, never two at the same instant, and independently over nonoverlapping intervals (Week 7 p.60–62), then the number of events in any interval of length <b>t</b> is <code>N(t) ~ Poisson(λt)</code>.</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Rate <b>λ</b> = <b id="rl4">2.0</b> events / unit time<input type="range" id="sl4" min="0.5" max="4" step="0.5" value="2" aria-label="rate lambda"></div>
        <div>Window length <b>t</b> = <b id="rt4">1.5</b> units<input type="range" id="st4" min="0.5" max="4" step="0.5" value="1.5" aria-label="window t"></div>
      </div>
      <svg class="w-chart" id="tl4" viewBox="0 0 680 80" role="img" aria-label="Poisson process timeline"></svg>
      <svg class="w-chart" id="c4" viewBox="0 0 680 205" role="img" aria-label="Distribution of N(t)"></svg>
      <p id="o4" class="w-note" style="margin-bottom:0"></p>
    </div>
    <div id="m4"></div>`;

    // Deterministic sample event times (exponential gaps for rate 1, to be rescaled)
    const r = PT.rng(4501);
    const unitEvs = [];
    let acc = 0;
    while (acc < 25) { acc += -Math.log(Math.max(1e-6, r())); unitEvs.push(acc); }

    function draw() {
      const rate = +$(el, '#sl4').value, t = +$(el, '#st4').value, lt = rate * t;
      $(el, '#rl4').textContent = rate.toFixed(1);
      $(el, '#rt4').textContent = t.toFixed(1);
      // timeline [0, 4]
      const W = 680, L = 24, R = 24, X = (u) => L + (u / 4) * (W - L - R);
      let tg = `<rect x="${L}" y="16" width="${(X(t) - L).toFixed(1)}" height="36" rx="5" fill="var(--c-conf)" opacity="0.16" stroke="var(--c-conf)"/>`;
      tg += `<line x1="${L}" x2="${W - R}" y1="34" y2="34" stroke="var(--muted)" stroke-width="1.5"/>`;
      for (let u = 0; u <= 4; u++) tg += `<line x1="${X(u)}" x2="${X(u)}" y1="29" y2="39" stroke="var(--muted)"/><text x="${X(u)}" y="68" text-anchor="middle">t = ${u}</text>`;
      let inside = 0;
      unitEvs.forEach((z) => {
        const tm = z / rate;
        if (tm <= 4) {
          const inW = tm <= t;
          if (inW) inside++;
          tg += `<circle cx="${X(tm).toFixed(1)}" cy="34" r="4.5" fill="${inW ? 'var(--good)' : 'var(--muted)'}"/>`;
        }
      });
      tg += `<text x="${X(t) + 6}" y="27" style="fill:var(--c-conf);font-weight:700">[0, ${t.toFixed(1)}] · ${inside} events in the sample</text>`;
      $(el, '#tl4').innerHTML = tg;

      const kMax = Math.max(8, Math.ceil(lt + 3.5 * Math.sqrt(lt) + 2));
      const ks = [], pv = [];
      for (let k = 0; k <= kMax; k++) { ks.push(k); pv.push(poissonPmf(lt, k)); }
      drawBarsSvg($(el, '#c4'), { ks, bin: pv, hl: [0] });
      $(el, '#o4').innerHTML = `Effective parameter <b>λt = ${dec(lt)}</b> · E[N(t)] = Var(N(t)) = <b>${dec(lt)}</b> · <b>P(N(t) = 0) = e<sup>−${dec(lt)}</sup> = ${f4(Math.exp(-lt))}</b> (this is also the probability that the waiting time T until the first event exceeds t, P(T &gt; t); Week 7 p.64).`;
    }
    $(el, '#sl4').oninput = draw; $(el, '#st4').oninput = draw; draw();
    mountMcq($(el, '#m4'), sc.scaleQ);
  }

  // ---------------- 5 · Lecture-note example, step by step (Week 7 p.63–64 / new seed)
  function s5(el, sc) {
    const P = sc.proc;
    const compKs = Array.from({ length: P.k }, (_, i) => i);
    el.innerHTML = `${kick(sc.def ? 'Lecture-note example · Week 7 p.63–64' : 'Step-by-step problem · Week 7 p.63 pattern (not in the lecture notes)')}<h2>${P.ctx}</h2>
    <div class="w-quote">Events occur as a Poisson process with rate <b>λ = ${P.rate} / ${P.rateUnit}</b>. Compute the probability of <b>at least ${P.k} events</b> (N(${P.t}) ≥ ${P.k}) in the next <b>t = ${P.tLabel}</b>.</div>
    <div class="w-tblwrap"><table class="w-tbl" id="tbl5">
      <tr><th>k</th>${compKs.map((i) => `<th>k = ${i}</th>`).join('')}<th>Total P(X ≤ ${P.k - 1})</th><th>Required P(X ≥ ${P.k})</th></tr>
      <tr><th>P(X = k)</th>${compKs.map((i) => `<td class="num" id="t5_${i}">?</td>`).join('')}<td class="num" id="t5_le">?</td><td class="num hl" id="t5_ge">?</td></tr>
    </table></div>
    ${qslots(4)}<div id="done5"></div>`;

    const wrongUnscaled = 1 - poissonCdf(P.rate, P.k - 1);
    const wrongIncludeK = 1 - poissonCdf(P.lam, P.k);
    const specs = [
      {
        label: `① Effective parameter λt for ${P.tLabel} =`,
        ans: P.lam, tol: 0.005, show: dec(P.lam),
        sol: `λt = ${P.rate} × ${P.t} = ${dec(P.lam)}`,
        ok: `λt = ${dec(P.lam)}. Now we work with X ~ Poisson(${dec(P.lam)}).`,
        traps: [[(x) => near(x, P.rate, 0.01) && P.t !== 1, `You forgot to multiply the rate (λ = ${P.rate}) by the time (t = ${P.t})!`]],
      },
      {
        label: `② Initial term P(X = 0) = e<sup>−${dec(P.lam)}</sup> =`,
        ans: P.p0, tol: 0.0015, show: f4(P.p0),
        sol: `e<sup>−${dec(P.lam)}</sup> ≈ ${f4(P.p0)}`,
        ok: `P(X = 0) ≈ ${f4(P.p0)}.`,
        traps: [
          [(x) => near(x, 0, 1e-4), '0! = 1 and λ⁰ = 1, so P(X = 0) = e^{−λ} > 0.'],
          [(x) => near(x, Math.exp(-P.rate), 0.002) && P.t !== 1, `Use the scaled e^{−${dec(P.lam)}} instead of e^{−${P.rate}}.`],
        ],
        after: () => { $(el, '#t5_0').textContent = f4(P.p0); },
      },
      {
        label: `③ Complement sum P(X ≤ ${P.k - 1}) = ${compKs.map((i) => `P(${i})`).join(' + ')} =`,
        ans: P.pLe, tol: 0.002, show: f4(P.pLe),
        sol: `${compKs.map((i) => f4(poissonPmf(P.lam, i))).join(' + ')} ≈ ${f4(P.pLe)}`,
        ok: `P(X ≤ ${P.k - 1}) ≈ ${f4(P.pLe)}. I filled in the table.`,
        traps: [
          [(x) => near(x, poissonCdf(P.lam, P.k), 0.002), `k = ${P.k} is part of the requested event! The complement sum includes only k = 0, …, ${P.k - 1}.`],
          [(x) => near(x, P.pLe - P.p0, 0.002), 'You forgot to add the P(X = 0) term to the sum!'],
        ],
        after: () => {
          compKs.forEach((i) => { $(el, '#t5_' + i).textContent = f4(poissonPmf(P.lam, i)); });
          $(el, '#t5_le').textContent = f4(P.pLe);
        },
      },
      {
        label: `④ Required P(X ≥ ${P.k}) = 1 − P(X ≤ ${P.k - 1}) =`,
        ans: P.pGe, tol: 0.002, show: f4(P.pGe),
        sol: `1 − ${f4(P.pLe)} ≈ ${f4(P.pGe)}${sc.def ? ' (= 1 − 13e⁻⁴)' : ''}`,
        ok: `P(X ≥ ${P.k}) ≈ ${f4(P.pGe)}!`,
        traps: [
          [(x) => near(x, P.pLe, 0.002), 'This is the complement probability! Do not forget to subtract from 1.'],
          [(x) => near(x, wrongIncludeK, 0.002), `It should be P(X ≥ ${P.k}) = 1 − P(X ≤ ${P.k - 1}); do not subtract P(X = ${P.k}).`],
          [(x) => near(x, wrongUnscaled, 0.002) && P.t !== 1, 'You computed with the unscaled λ; use λt.'],
        ],
        after: () => { $(el, '#t5_ge').textContent = f4(P.pGe); },
      },
    ];
    chain(el, specs, () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Full solution:</b> λt = ${dec(P.lam)} ⇒ <b>P(N(${P.t}) ≥ ${P.k}) ≈ ${f4(P.pGe)}</b>${sc.def ? ' (lecture notes: 1 − 13e<sup>−4</sup> ≈ 0.7619)' : ''}. Also, for the waiting time T until the next event, <code>P(T &gt; ${P.waitT}) = e<sup>−${dec(P.rate * P.waitT)}</sup> ≈ ${f4(P.pWait)}</code>.</div>`;
    });
  }

  // ---------------- 6 · Try your own numbers (free lab + binomial→Poisson practice)
  function s6(el, sc) {
    const A = sc.appr;
    el.innerHTML = `${kick('Try your own numbers · Lab + practice')}<h2>Binomial or Poisson approximation? Test it yourself</h2>
    <div class="w-box">
      <p style="margin-top:0">Enter any <b>n</b>, <b>p</b>, and threshold <b>k</b> values you like; instantly compare the exact binomial with the Poisson(λ = np) approximation:</p>
      <div class="w-row" style="gap:12px">
        <label class="w-row" style="gap:5px">n = <input class="w-in" id="ln" type="text" value="${A.n}" style="width:74px"></label>
        <label class="w-row" style="gap:5px">p = <input class="w-in" id="lp" type="text" value="${A.p}" style="width:74px"></label>
        <label class="w-row" style="gap:5px">k = <input class="w-in" id="lk" type="text" value="${A.k}" style="width:60px"></label>
      </div>
      <div class="w-tblwrap" style="margin-top:10px" id="ltbl"></div>
      <svg class="w-chart" id="c6" viewBox="0 0 680 190" role="img" aria-label="Free comparison of binomial and Poisson" style="margin-top:8px"></svg>
    </div>
    <p><b>Your turn (${sc.def ? 'Week 6 p.78–79 defective screws pattern' : A.ctx + ' · not in the lecture notes'}):</b> Consider <b>n = ${A.n}</b> independent items of type "${A.item}", each of which is ${A.succ} with probability <b>p = ${A.p}</b>. Using the <b>Poisson approximation</b>, compute the probability that at least ${A.k} of them are ${A.succ} (X ≥ ${A.k}):</p>
    ${qslots(3)}<div id="done6"></div>`;

    function updLab() {
      const n = Math.round(num($(el, '#ln').value)), p = num($(el, '#lp').value), k = Math.round(num($(el, '#lk').value));
      if (!(n >= 1 && n <= 2000) || !(p > 0 && p < 1) || !(k >= 0 && k <= n)) {
        $(el, '#ltbl').innerHTML = '<p class="w-note">Enter 1 ≤ n ≤ 2000, 0 &lt; p &lt; 1, and 0 ≤ k ≤ n.</p>';
        return;
      }
      const lam = n * p;
      const bEq = binomPmf(n, p, k), pEq = poissonPmf(lam, k);
      const bLe = binomCdf(n, p, k), pLe = poissonCdf(lam, k);
      const bGe = 1 - binomCdf(n, p, k - 1), pGe = 1 - poissonCdf(lam, k - 1);
      $(el, '#ltbl').innerHTML = `<table class="w-tbl">
        <tr><th>Probability (λ = ${dec(lam, 4)})</th><th>Exact Bin(${n}, ${p})</th><th>Poisson(${dec(lam, 4)})</th><th>Absolute difference</th></tr>
        <tr><td>P(X = ${k})</td><td class="num">${f4(bEq)}</td><td class="num">${f4(pEq)}</td><td class="num">${f4(Math.abs(bEq - pEq))}</td></tr>
        <tr><td>P(X ≤ ${k})</td><td class="num">${f4(bLe)}</td><td class="num">${f4(pLe)}</td><td class="num">${f4(Math.abs(bLe - pLe))}</td></tr>
        <tr><td>P(X ≥ ${k})</td><td class="num">${f4(bGe)}</td><td class="num">${f4(pGe)}</td><td class="num">${f4(Math.abs(bGe - pGe))}</td></tr>
      </table>`;
      const kMax = Math.min(n, Math.max(8, k + 3, Math.ceil(lam + 4 * Math.sqrt(Math.max(lam, 1)) + 1)));
      const ks = [], bin = [], pois = [], hl = [];
      for (let i = 0; i <= Math.min(kMax, 24); i++) {
        ks.push(i); bin.push(binomPmf(n, p, i)); pois.push(poissonPmf(lam, i));
        if (i >= k) hl.push(i);
      }
      drawBarsSvg($(el, '#c6'), { ks, bin, pois, hl });
    }
    ['#ln', '#lp', '#lk'].forEach((id) => ($(el, id).oninput = updLab));
    updLab();

    chain(el, [
      { label: '① Approximation parameter λ = n · p =', ans: A.lam, tol: 0.001, show: dec(A.lam), sol: `${A.n} × ${A.p} = ${dec(A.lam)}`, ok: `λ = ${dec(A.lam)}.` },
      { label: `② P<sub>Pois</sub>(X = 0) = e<sup>−${dec(A.lam)}</sup> =`, ans: A.p0, tol: 0.0015, show: f4(A.p0), sol: `e<sup>−${dec(A.lam)}</sup> ≈ ${f4(A.p0)}`, ok: `P(X = 0) ≈ ${f4(A.p0)}.` },
      {
        label: `③ Poisson approximation: P(X ≥ ${A.k}) =`, ans: A.pPois, tol: 0.0015, show: f4(A.pPois),
        sol: `1 − P<sub>Pois</sub>(X ≤ ${A.k - 1}) ≈ ${f4(A.pPois)}`,
        ok: `Poisson approximation ≈ ${f4(A.pPois)} (exact binomial: ${f4(A.pBin)}, the difference is only ${f4(Math.abs(A.pPois - A.pBin))})!`,
        traps: [
          [(x) => near(x, 1 - A.pPois, 0.002), 'This is P(X ≤ ' + (A.k - 1) + ')! For "at least ' + A.k + '", subtract from 1.'],
          [(x) => near(x, A.pBin, 0.0004) && !near(A.pBin, A.pPois, 0.0015), `This is the exact binomial value (${f4(A.pBin)}); here we want the Poisson(${dec(A.lam)}) approximation (${f4(A.pPois)}).`],
        ],
      },
    ], () => {
      $(el, '#done6').innerHTML = `<div class="w-callout"><b>Comparison:</b> Exact Bin(${A.n}, ${A.p}) = <b>${f4(A.pBin)}</b> · Poisson(${dec(A.lam)}) = <b>${f4(A.pPois)}</b> · difference = <b>${f4(Math.abs(A.pBin - A.pPois))}</b>.</div>`;
    });
  }

  // ---------------- 7 · Poisson + Bayes (Week 8 p.20)
  function s7(el, sc) {
    const B = sc.bay;
    el.innerHTML = `${kick(sc.def ? 'Exam-style combination · Week 8 p.20' : 'Exam-style combination · Week 8 p.20 pattern (not in the lecture notes)')}<h2>Poisson + Bayes: ${B.ctx}</h2>
    <div class="w-quote">Normally an event (<b>B<sup>c</sup></b>, <b>%${Math.round((1 - B.prior) * 100)}</b> of the population) follows a Poisson distribution with parameter <b>λ<sub>0</sub> = ${B.lam0}</b>. In the <b>${B.evName}</b> group (<b>%${Math.round(B.prior * 100)}</b> of the population), the parameter drops to <b>λ<sub>1</sub> = ${B.lam1}</b>. For a random observation, <b>${B.obsName}</b> (X = ${B.k}) occurred. What is <b>P(B | C)</b>?</div>
    <div class="w-box">
      <div class="w-formula" style="font-size:17px">P(B | C) = ${frac('P(C | B) · P(B)', 'P(C | B) · P(B) + P(C | B<sup>c</sup>) · P(B<sup>c</sup>)')}</div>
      <p class="w-note" style="text-align:center;margin:0">Likelihoods come directly from the Poisson PMF: P(C | B) = e<sup>−${B.lam1}</sup>·${B.lam1}<sup>${B.k}</sup>/${B.k}!, P(C | B<sup>c</sup>) = e<sup>−${B.lam0}</sup>·${B.lam0}<sup>${B.k}</sup>/${B.k}!</p>
    </div>
    ${qslots(3)}<div id="done7"></div>`;

    chain(el, [
      { label: `① P(C | B) = P(X = ${B.k} | λ = ${B.lam1}) =`, ans: B.l1, tol: 0.0015, show: f4(B.l1), sol: `e<sup>−${B.lam1}</sup>·${B.lam1}<sup>${B.k}</sup>/${B.k}! ≈ ${f4(B.l1)}`, ok: `P(C | B) ≈ ${f4(B.l1)}.` },
      { label: `② P(C | B<sup>c</sup>) = P(X = ${B.k} | λ = ${B.lam0}) =`, ans: B.l0, tol: 0.0015, show: f4(B.l0), sol: `e<sup>−${B.lam0}</sup>·${B.lam0}<sup>${B.k}</sup>/${B.k}! ≈ ${f4(B.l0)}`, ok: `P(C | B<sup>c</sup>) ≈ ${f4(B.l0)}.` },
      {
        label: '③ Bayes posterior P(B | C) =', ans: B.post, tol: 0.0025, show: f4(B.post),
        sol: `(${f4(B.l1)}×${B.prior}) / (${f4(B.l1)}×${B.prior} + ${f4(B.l0)}×${dec(1 - B.prior)}) ≈ ${f4(B.post)}${sc.def ? ' (lecture notes: 0.672/0.756 ≈ 0.889)' : ''}`,
        ok: `P(B | C) ≈ ${f4(B.post)}! Because the observed count is small (${B.k}), the probability rose from %${Math.round(B.prior * 100)} to %${(B.post * 100).toFixed(1)}.`,
        traps: [
          [(x) => near(x, B.l1 / (B.l1 + B.l0), 0.003), `You forgot to multiply by the prior probabilities (${B.prior} and ${dec(1 - B.prior)})!`],
          [(x) => near(x, B.num, 0.002), 'This is only the numerator P(B∩C); you must divide by the total probability P(C).'],
        ],
      },
    ], () => {
      $(el, '#done7').innerHTML = `<div class="w-callout"><b>Interpretation:</b> The likelihood ratio P(C|B)/P(C|B<sup>c</sup>) ≈ <b>${B.lr.toFixed(2)}</b> &gt; 1, so the posterior rose above the prior (${B.prior} → <b>${f3(B.post)}</b>).</div>`;
    });
  }

  // ---------------- 8 · Which distribution? Decision tree
  const TREE = {
    root: {
      q: 'Question 1: Which structure does the experiment match?',
      opts: [
        { lbl: 'A fixed number n of trials / selections', next: 'fixed_k' },
        { lbl: 'Trials continue until a given number of successes is reached', next: 'wait_r' },
        { lbl: 'The number of events in a given time or space interval is counted', next: 'ans_pois' },
      ],
    },
    fixed_k: {
      q: 'Question 2: How many distinct categories / outcomes does each trial have?',
      opts: [
        { lbl: 'Only 2 outcomes (success / failure)', next: 'fixed_2_rep' },
        { lbl: 'k ≥ 3 categories (e.g., 3 runways, 3 blood types)', next: 'fixed_k_rep' },
      ],
    },
    fixed_2_rep: {
      q: 'Question 3: Are the trials independent (with replacement / fixed p), or drawn without replacement from a finite population?',
      opts: [
        { lbl: 'Independent / with replacement (or a single trial, n = 1)', next: 'ans_bin' },
        { lbl: 'Independent, but n is very large and p very small (np moderate)', next: 'ans_pois_app' },
        { lbl: 'Without replacement from a finite population', next: 'ans_hg' },
      ],
    },
    fixed_k_rep: {
      q: 'Question 3: Is the draw of k categories independent (with replacement), or without replacement from a finite population?',
      opts: [
        { lbl: 'Independent / with replacement (fixed p₁, …, pₖ)', next: 'ans_mult' },
        { lbl: 'Without replacement from a finite population', next: 'ans_mhg' },
      ],
    },
    wait_r: {
      q: 'Question 2: Are we looking at the first success (r = 1), or the r-th success (r ≥ 2)?',
      opts: [
        { lbl: 'Total number of trials until the first success (r = 1)', next: 'ans_geom' },
        { lbl: 'Total number of trials until the r-th success (r ≥ 2)', next: 'ans_nb' },
      ],
    },
    ans_bin: { leaf: 'Bernoulli(p) [n=1] or Binomial(n, p)', formula: 'C(n, i) p^i (1−p)^{n−i} · E = np, Var = np(1−p)', ref: 'Topic 4.4 (Week 6 p.73–90)' },
    ans_pois_app: { leaf: 'Poisson(λ = np) approximation to the binomial', formula: 'e^{−λ} λ^i / i! · λ = np (n large, p small)', ref: 'Topic 4.5 (Week 7 p.48–51)' },
    ans_hg: { leaf: 'Hypergeometric(n, N, m)', formula: 'C(m, i) C(N−m, n−i) / C(N, n) · E = nm/N', ref: 'Topic 4.7 (Week 7 p.67–75)' },
    ans_mult: { leaf: 'Multinomial(n; p₁, …, pₖ)', formula: '[n! / (x₁!⋯xₖ!)] p₁^{x₁}⋯pₖ^{xₖ}', ref: 'Topic 4.7 (Week 7 p.76–81)' },
    ans_mhg: { leaf: 'Multivariate Hypergeometric', formula: 'C(a₁, x₁)⋯C(aₖ, xₖ) / C(N, n)', ref: 'Topic 4.7 (Week 7 p.82–83)' },
    ans_geom: { leaf: 'Geometric(p)', formula: '(1−p)^{n−1} p (n = 1, 2, …) · E = 1/p', ref: 'Topic 4.6 (Week 6 p.91–98)' },
    ans_nb: { leaf: 'Negative Binomial(r, p)', formula: 'C(n−1, r−1) p^r (1−p)^{n−r} (n = r, r+1, …) · E = r/p', ref: 'Topic 4.6 (Week 6 p.99–106)' },
    ans_pois: { leaf: 'Poisson(λt) process', formula: 'e^{−λt} (λt)^k / k! · E = Var = λt', ref: 'Topic 4.5 (Week 7 p.59–65)' },
  };

  function s8(el, sc) {
    let cur = 'root', trail = [];
    el.innerHTML = `${kick('Decision tree · 8 discrete distributions')}<h2>Which distribution should I choose?</h2>
    <p>On the exam, after reading the question, answer these 3 questions in order. Try it by clicking through the tree below:</p>
    <div class="w-box" id="treeHost"></div>
    <p><b>Apply right away:</b></p>
    <div id="tq0"></div><div id="tq1"></div>`;

    function drawTree() {
      const node = TREE[cur];
      const pathHtml = trail.length ? `<div class="bp-tree-path">${trail.join(' → ')}</div>` : '';
      if (node.leaf) {
        $(el, '#treeHost').innerHTML = `${pathHtml}<div class="bp-tree-ans"><b>${node.leaf}</b><br><code>${node.formula}</code><br><span class="w-note">${node.ref}</span></div><div class="w-row" style="margin-top:10px"><button class="btn ghost sm" id="tReset">↺ Back to start</button></div>`;
        $(el, '#tReset').onclick = () => { cur = 'root'; trail = []; drawTree(); };
        return;
      }
      $(el, '#treeHost').innerHTML = `${pathHtml}<div class="bp-tree-node"><b>${node.q}</b><div class="w-opts" style="margin-top:8px">${node.opts.map((o, i) => `<button class="w-opt" data-i="${i}">${o.lbl}</button>`).join('')}</div></div>${trail.length ? '<button class="btn ghost sm" id="tReset">↺ Back to start</button>' : ''}`;
      el.querySelectorAll('#treeHost .w-opt').forEach((b) => (b.onclick = () => {
        const o = node.opts[+b.dataset.i];
        trail.push(o.lbl); cur = o.next; drawTree();
      }));
      const rst = $(el, '#tReset');
      if (rst) rst.onclick = () => { cur = 'root'; trail = []; drawTree(); };
    }
    drawTree();
    sc.treeQs.forEach((q, i) => mountMcq($(el, '#tq' + i), q));
  }

  // ---------------- 9 · Summary and exam-trap quiz
  function s9(el, sc) {
    el.innerHTML = `${kick('Summary and exam-trap quiz')}<h2>Solve Poisson problems in 5 steps on the exam</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Verify the model:</b> Is it a count of events over a time/space interval (a process), or a binomial approximation with <b>n large &amp; p small</b>?</li>
      <li><b>Write the effective parameter:</b> in a process, <b>λ<sub>eff</sub> = λ·t</b> (match the units!); in an approximation, <b>λ = np</b>.</li>
      <li><b>Initial term and recursion:</b> <code>P(0) = e<sup>−λ</sup></code>, <code>P(k + 1) = [λ/(k + 1)]·P(k)</code>.</li>
      <li><b>Use the complement:</b> "at least k" = <code>1 − P(X ≤ k − 1)</code> (never forget P(0)!).</li>
      <li><b>Do not mix up the moments:</b> <code>E[X] = λ</code>, <code>Var(X) = λ</code>, <code>SD(X) = √λ</code>.</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Exam-trap quiz</b><span id="score" class="w-note">0 / ${sc.quiz.length} answered</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/poisson-prob">🧮 Poisson drill</a>
      <a class="btn ghost" href="#/d/which-dist">🧭 Which distribution? drill</a>
      <a class="btn ghost" href="#/t/4.5/kavram">✅ 4.5 concept quiz</a>
    </div>
    <p class="w-note">Source: END252E Week 6 p.73–90, Week 7 p.47–66, Week 8 p.20. ${sc.def ? 'The numbers from the lecture notes are used.' : 'These numbers were generated randomly; they are not in the lecture notes.'}</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score').innerHTML = ans < N ? `${ans} / ${N} answered · correct on first try: ${right}` : `<b style="color:var(--ink)">${right} / ${N} correct on the first try</b>${right === N ? ' · you are ready 🎯' : ' · review the red ones again'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  function mount(host, o) {
    ensureStyle();
    o = o || {};
    let sc = scenario(o.seed || 0);
    let cur = Math.max(0, Math.min(STEPS.length - 1, o.step || 0));
    const seen = new Set();
    let cleanup = null;
    host.classList.add('walk');

    function go(i, scroll) {
      if (cleanup) { cleanup(); cleanup = null; }
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      seen.add(cur);
      const st = STEPS[cur];
      host.innerHTML = `<div class="w-bar"><div class="w-dots">${STEPS.map((s, j) => `<button class="w-dot ${j === cur ? 'cur' : seen.has(j) ? 'seen' : ''}" data-j="${j}" title="${j + 1}. ${s.t}" aria-label="Step ${j + 1}: ${s.t}"></button>`).join('')}</div><span class="w-cnt">${cur + 1} / ${STEPS.length}</span></div>
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Numbers: lecture-note example' : `🎲 Numbers: newly generated <span class="seed" title="This link reopens the same numbers">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 New numbers</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Back to the lecture-note example</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Back</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 This step, with new numbers</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Start over with new numbers ↺' : 'Next: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
      host.querySelectorAll('.w-dot').forEach((d) => (d.onclick = () => go(+d.dataset.j, true)));
      host.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        const w = b.dataset.w;
        if (w === 'prev') go(cur - 1, true);
        else if (w === 'next') { if (cur === STEPS.length - 1) { sc = scenario(PT.newSeed()); go(0, true); } else go(cur + 1, true); }
        else if (w === 'renew') { sc = scenario(PT.newSeed()); go(cur, false); }
        else if (w === 'def') { sc = scenario(0); go(cur, false); }
      }));
      RENDER[cur](host.querySelector('.w-stage'), sc, (fn) => { cleanup = fn; });
      if (o.onState) o.onState(cur, sc.seed);
      if (scroll && typeof window.scrollTo === 'function') {
        const y = host.getBoundingClientRect().top + window.scrollY - 70;
        if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      }
    }
    go(cur, false);
  }

  PT.registerWalk({
    topic: '4.5',
    title: 'Step by step: from the binomial to the Poisson',
    steps: STEPS.map((s) => s.t),
    scenario, mount,
    _: { binomPmf, poissonPmf, binomCdf, poissonCdf, maxDiff, limitFactors, bayesPoisson, DEF_PROCESS, DEF_APPROX, DEF_BAYES, TREE },
  });
})();
