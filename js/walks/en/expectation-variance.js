/* English translation of ../expectation-variance.js — keep logic in sync */
/* Step-by-step interactive walkthrough — 4.2 + 4.3 Expectation and Variance (topic: '4.3')
   Sources: Week 6 p.40–72; Week 7 p.1–12 (Figure 4.4 center of balance, W/Y/Z spread comparison,
   E[X²] ≠ (E[X])², fair die Var=35/12, car dealership E[2X−1]=115/31 and Var(−2X−3)=3360/961).

   PT.registerWalk({ topic: '4.3', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = lecture-note examples; seed > 0 = fresh clean numbers via PT.rng(seed).
   Pure part (stats, scenario, quiz) is tested in Node: tests/walk-expectation-variance.test.js.
   DOM is used only inside mount(). */
(function () {
  const PT = window.PT;
  const F = PT.F;

  // ------------------------------------------------------------------ pure calculation engine
  function stats(xs, ps) {
    const sumP = ps.reduce((s, p) => s + p, 0);
    if (Math.abs(sumP - 1) > 1e-9) throw new Error('PMF sum != 1: ' + sumP);
    const mu = xs.reduce((s, x, i) => s + x * ps[i], 0);
    const ex2 = xs.reduce((s, x, i) => s + x * x * ps[i], 0);
    const varDef = xs.reduce((s, x, i) => s + (x - mu) * (x - mu) * ps[i], 0);
    const varShort = ex2 - mu * mu;
    if (Math.abs(varDef - varShort) > 1e-9) throw new Error('Var def != shortcut');
    const vari = Math.max(0, varDef);
    const sd = Math.sqrt(vari);
    return { xs, ps, mu, ex2, vari, sd };
  }

  function statsFrac(xs, psStr) {
    const ps = psStr.map((p) => F(p));
    const sum = ps.reduce((a, b) => a.add(b), F(0));
    if (!sum.eq(F(1))) throw new Error('Frac PMF sum != 1');
    const mu = xs.reduce((s, x, i) => s.add(F(x).mul(ps[i])), F(0));
    const ex2 = xs.reduce((s, x, i) => s.add(F(x * x).mul(ps[i])), F(0));
    const varShort = ex2.sub(mu.mul(mu));
    const varDef = xs.reduce((s, x, i) => {
      const d = F(x).sub(mu);
      return s.add(d.mul(d).mul(ps[i]));
    }, F(0));
    if (!varShort.eq(varDef)) throw new Error('Frac Var mismatch');
    return { xs, ps, mu, ex2, vari: varShort, sd: Math.sqrt(varShort.toNumber()) };
  }

  function transform(st, a, b) {
    const muY = a * st.mu + b;
    const varY = a * a * st.vari;
    const sdY = Math.abs(a) * st.sd;
    return { a, b, muY, varY, sdY };
  }

  const dec = (x, p = 4) => {
    let s = Number(x).toFixed(p);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s === '-0' ? '0' : s;
  };
  const fStr = (fr) => (fr.isInt() ? fr.n.toString() : `${fr.n}/${fr.d}`);
  const fDec = (fr, p = 4) => {
    if (fr.isInt()) return fr.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % fr.d === 0n) return fr.dec(k);
    return `${fr.n}/${fr.d}`;
  };
  const linTxt = (a, b) => {
    const ax = a === 1 ? 'X' : a === -1 ? '−X' : `${a < 0 ? '−' + Math.abs(a) : a}X`;
    const bs = b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`;
    return ax + bs;
  };

  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ Lecture-note constants (seed 0)
  // Figure 4.4 (Week 6 p.51): center of mass
  const FIG44 = { xs: [-1, 0, 1, 2], ps: ['1/10', '1/4', '3/10', '7/20'] };
  // Car dealership (Week 6 p.40, 71–72): p(x) = 6x²/(31x!), x = 1..4
  const DEALER = {
    xs: [1, 2, 3, 4],
    ps: ['6/31', '12/31', '9/31', '4/31'],
    aE: 2, bE: -1,
    aV: -2, bV: -3,
    label: 'Car dealership (Week 6 p.40, 71–72): p(x) = 6x² / (31·x!), x = 1, 2, 3, 4',
  };
  // Fair die (Week 6 p.44, 67–68)
  const FAIR_DIE = {
    xs: [1, 2, 3, 4, 5, 6],
    ps: ['1/6', '1/6', '1/6', '1/6', '1/6', '1/6'],
    a: -2, b: 5,
    label: 'Fair die (Week 6 p.44, 67–68): p(x) = 1/6, x = 1,…,6',
  };

  function genCleanDist(r, allowNeg) {
    const n = r.pick([4, 4, 5]);
    const start = allowNeg ? r.pick([-1, 0, 1]) : r.pick([0, 1]);
    const xs = Array.from({ length: n }, (_, i) => start + i);
    const denom = r.pick([5, 8, 10]);
    for (let t = 0; t < 200; t++) {
      const parts = Array(n).fill(1);
      for (let k = 0; k < denom - n; k++) parts[r.int(0, n - 1)]++;
      const ps = parts.map((m) => `${m}/${denom}`);
      const sf = statsFrac(xs, ps);
      if (sf.vari.gt(F('1/5')) && !sf.mu.isZero() && sf.vari.d <= 100n) return { xs, ps };
    }
    return { xs: [0, 1, 2, 3], ps: ['1/10', '3/10', '4/10', '2/10'] };
  }

  function buildFormulaQ(r, def) {
    if (def) {
      // E[X²] ≠ (E[X])², using the Week 6 p.53–54 example
      return mcq(
        r,
        'In the Week 6 p.53 example, X ∈ {−1, 0, 1} with p = (0.2, 0.5, 0.3) and E[X] = 0.1. What is E[X²]?',
        ['0.5', '0.01', '0.1', '−0.1'],
        0,
        'E[X²] = (−1)²(0.2) + 0²(0.5) + 1²(0.3) = 0.5. (E[X])² = 0.01 ≠ E[X²]!',
        {
          1: '0.01 is (E[X])²! You must square first and then take the weighted average: E[X²] = Σ x²p(x).',
          2: '0.1 is E[X]; you forgot to square the values.',
          3: 'A weighted average of squares cannot be negative (X² ≥ 0).',
        },
        { optw: 120 }
      );
    }
    const pNeg = r.pick([2, 3, 4]) / 10;
    const pPos = r.pick([1, 2, 3, 4].filter((v) => v / 10 !== pNeg && v / 10 + pNeg <= 0.8)) / 10;
    const pZero = Math.round((1 - pNeg - pPos) * 10) / 10;
    const ex = Math.round((pPos - pNeg) * 10) / 10;
    const ex2 = Math.round((pNeg + pPos) * 10) / 10;
    const exSq = Math.round(ex * ex * 100) / 100;
    return mcq(
      r,
      `X ∈ {−1, 0, 1} with p(−1) = ${dec(pNeg)}, p(0) = ${dec(pZero)}, p(1) = ${dec(pPos)} given (E[X] = ${dec(ex)}). What is E[X²]?`,
      [dec(ex2), dec(exSq), dec(Math.abs(ex)), '−' + dec(Math.abs(ex))],
      0,
      `E[X²] = (−1)²(${dec(pNeg)}) + 0²(${dec(pZero)}) + 1²(${dec(pPos)}) = ${dec(ex2)} ≠ (E[X])² = ${dec(exSq)}.`,
      {
        1: `This is (E[X])² = (${dec(ex)})² = ${dec(exSq)}. For E[X²], put the square inside the expectation: Σ x²p(x).`,
        2: `This is |E[X]|; you must square each x and multiply by p(x).`,
        3: `A weighted average of squares cannot be negative (X² ≥ 0).`,
      },
      { optw: 120 }
    );
  }

  function buildTrapQuiz(r, def) {
    const a1 = def ? -2 : r.pick([-4, -3, -2, -5]);
    const b1 = def ? -3 : r.pick([-7, -5, -3, 4, 6, 9]);
    const v1 = def ? 4 : r.pick([3, 4, 5, 6]);
    const ans1 = a1 * a1 * v1;

    const a2 = def ? -3 : r.pick([-4, -3, -2, -5]);
    const sd2 = def ? 2 : r.pick([2, 3, 4, 5]);
    const ans2 = Math.abs(a2) * sd2;
    const b2Pool = [5, 7, 10, -6, -9].filter((b) => ans2 + Math.abs(b) !== a2 * a2 * sd2);
    const b2 = def ? 10 : r.pick(b2Pool);

    const mu3 = def ? 3 : r.pick([2, 3, 4, 5]);
    const ex2_3 = def ? 13 : mu3 * mu3 + r.pick([4, 9, 16]);
    const var3 = ex2_3 - mu3 * mu3;

    const mu4 = def ? 5 : r.pick([4, 5, 6]);
    const badEx2 = mu4 * mu4 - r.pick([1, 2, 3]);

    const q1 = mcq(
      r,
      `If Var(X) = ${v1}, what is <b>Var(${linTxt(a1, b1)})</b>?`,
      [String(ans1), String(a1 * v1), String(ans1 + Math.abs(b1)), String(-ans1)],
      0,
      `Var(aX + b) = a²·Var(X) = (${a1})²·${v1} = ${a1 * a1}·${v1} = ${ans1}. The constant ${b1} disappears, and (${a1})² is positive.`,
      {
        1: `You forgot to square a (and variance can never be negative!): (${a1})² = +${a1 * a1}.`,
        2: `The constant b = ${b1} only shifts the distribution; it is not added to the variance!`,
        3: `Variance can never be negative: (−|a|)² = +a².`,
      },
      { optw: 130 }
    );

    const q2 = mcq(
      r,
      `If SD(X) = ${sd2}, what is <b>SD(${linTxt(a2, b2)})</b>?`,
      [String(ans2), String(a2 * a2 * sd2), String(a2 * sd2), String(ans2 + Math.abs(b2))],
      0,
      `SD(aX + b) = |a|·SD(X) = |${a2}|·${sd2} = ${ans2}. Variance scales with a², and standard deviation scales with |a|.`,
      {
        1: `The factor a² = ${a2 * a2} is for the <b>variance</b>; since the standard deviation takes the square root, use |a| = ${Math.abs(a2)}.`,
        2: `Standard deviation cannot be negative: take the absolute value |${a2}| = ${Math.abs(a2)}.`,
        3: `The constant b = ${b2} does not change the standard deviation.`,
      },
      { optw: 130 }
    );

    const q3 = mcq(
      r,
      `E[X] = ${mu3} and E[X²] = ${ex2_3} are given. What is <b>Var(X)</b>?`,
      [String(var3), String(ex2_3 - mu3), String(ex2_3 + mu3 * mu3), String(Math.sqrt(var3))],
      0,
      `Var(X) = E[X²] − (E[X])² = ${ex2_3} − ${mu3}² = ${ex2_3} − ${mu3 * mu3} = ${var3}.`,
      {
        1: `You forgot to subtract the <b>square</b> of E[X] (not ${ex2_3} − ${mu3}, but ${ex2_3} − ${mu3}²).`,
        2: `Subtract, don't add: E[X²] − (E[X])².`,
        3: `This is SD(X) = √Var(X); the question asks for the variance.`,
      },
      { optw: 130 }
    );

    const q4 = mcq(
      r,
      `A student's calculation gave E[X] = ${mu4} and E[X²] = ${badEx2}. What can you conclude?`,
      [
        `The calculation is definitely wrong: E[X²] − (E[X])² = ${badEx2 - mu4 * mu4} &lt; 0 is impossible`,
        `It is normal: if X takes negative values, E[X²] &lt; (E[X])² is possible`,
        `Take Var(X) = |${badEx2 - mu4 * mu4}| = ${mu4 * mu4 - badEx2}`,
        `Cannot decide without the PMF`,
      ],
      0,
      `For any random variable, Var(X) = E[(X−μ)²] ≥ 0, so E[X²] ≥ (E[X])² must hold (${badEx2} &lt; ${mu4 * mu4} is impossible).`,
      {
        1: `Even if X is negative, (X−μ)² ≥ 0, so Var(X) ≥ 0, i.e., E[X²] ≥ (E[X])² always holds.`,
        2: `Do not take absolute values; a negative variance is a sure sign of a calculation error.`,
        3: `Even without the PMF, the inequality E[X²] ≥ (E[X])² is violated, so the error is certain.`,
      }
    );

    const q5 = mcq(
      r,
      'For a nonlinear function g (e.g., g(x) = x² or 1/x), which statement is true?',
      [
        'In general E[g(X)] ≠ g(E[X]); the correct way is to compute Σ g(x)p(x) using Proposition 4.1',
        'E[g(X)] = g(E[X]) holds for every function',
        'E[aX + b] is also not equal to aE[X] + b',
        'E[X − μ] is always equal to Var(X)',
      ],
      0,
      'E[aX + b] = aE[X] + b holds only for linear transformations. For nonlinear g, use Σ g(x)p(x) (Prop. 4.1); E[X − μ] is always 0.',
      {
        1: 'No! For example, in Week 6 p.54, E[X²] = 0.5 while (E[X])² = 0.01.',
        2: 'For linear functions, Corollary 4.1 gives E[aX+b] = aE[X]+b always.',
        3: 'E[X − μ] = E[X] − μ = 0; variance is the expected squared deviation: E[(X−μ)²].',
      }
    );

    return [q1, q2, q3, q4, q5];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;

    // Step 5 (shortcut table): seed 0 = Figure 4.4 (Week 6 p.51)
    const shortRaw = def ? FIG44 : genCleanDist(r, true);
    const shortSt = statsFrac(shortRaw.xs, shortRaw.ps);

    // Step 7 (lecture-note example player): seed 0 = Car dealership (Week 6 p.40, 71–72)
    let noteEx;
    if (def) {
      const st = statsFrac(DEALER.xs, DEALER.ps);
      noteEx = {
        xs: DEALER.xs,
        ps: DEALER.ps,
        st,
        aE: DEALER.aE,
        bE: DEALER.bE,
        aV: DEALER.aV,
        bV: DEALER.bV,
        eLin: F(DEALER.aE).mul(st.mu).add(DEALER.bE),
        vLin: F(DEALER.aV * DEALER.aV).mul(st.vari),
        label: DEALER.label,
        isDealer: true,
      };
    } else {
      const raw = genCleanDist(r, false);
      const st = statsFrac(raw.xs, raw.ps);
      const aE = r.pick([2, 3, -2]);
      const bE = r.pick([-3, -1, 2, 4]);
      const aV = r.pick([-3, -2, 2, 3]);
      const bV = r.pick([-4, -2, 3, 5]);
      noteEx = {
        xs: raw.xs,
        ps: raw.ps,
        st,
        aE,
        bE,
        aV,
        bV,
        eLin: F(aE).mul(st.mu).add(bE),
        vLin: F(aV * aV).mul(st.vari),
        label: `Random draw #${seed}: X ∈ {${raw.xs.join(', ')}}`,
        isDealer: false,
      };
    }

    // Step 8 (your turn): seed 0 = Fair die (Week 6 p.67–68) + Y = −2X + 5
    let practice;
    if (def) {
      const st = statsFrac(FAIR_DIE.xs, FAIR_DIE.ps);
      practice = {
        xs: FAIR_DIE.xs,
        ps: FAIR_DIE.ps,
        st,
        a: FAIR_DIE.a,
        b: FAIR_DIE.b,
        eLin: F(FAIR_DIE.a).mul(st.mu).add(FAIR_DIE.b),
        vLin: F(FAIR_DIE.a * FAIR_DIE.a).mul(st.vari),
        label: FAIR_DIE.label,
      };
    } else {
      const raw = genCleanDist(r, true);
      const st = statsFrac(raw.xs, raw.ps);
      const a = r.pick([-3, -2, 2, 3]);
      const b = r.pick([-4, -2, 1, 3, 5]);
      practice = {
        xs: raw.xs,
        ps: raw.ps,
        st,
        a,
        b,
        eLin: F(a).mul(st.mu).add(b),
        vLin: F(a * a).mul(st.vari),
        label: `Discrete distribution (seed #${seed})`,
      };
    }

    return {
      seed,
      def,
      shortSt,
      noteEx,
      practice,
      formulaQ: buildFormulaQ(rs, def),
      quiz: buildTrapQuiz(rs, def),
    };
  }

  // ================================================================== DOM
  const STEPS = [
    { t: 'Balance point' },
    { t: 'Why variance?' },
    { t: 'Formula pieces', sc: true },
    { t: 'Square areas' },
    { t: 'Shortcut E[X²]−μ²', sc: true },
    { t: 'aX + b lab' },
    { t: 'Lecture-note example', sc: true },
    { t: 'Your turn', sc: true },
    { t: 'Summary and traps', sc: true },
  ];

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('ev-walk-style')) return;
    const st = document.createElement('style');
    st.id = 'ev-walk-style';
    st.textContent = `
      .ev-sliders { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px 12px; margin-top: 10px; }
      .ev-sl { background: var(--bg); border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; font-size: 13px; }
      .ev-sl .ev-sltop { display: flex; justify-content: space-between; font-family: var(--mono); font-weight: 600; }
      .ev-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(115px, 1fr)); gap: 8px; margin: 10px 0; }
      .ev-kpi { background: var(--bg); border: 1px solid var(--line); border-radius: 9px; padding: 8px 10px; text-align: center; }
      .ev-kpi .ev-klab { font-size: 11.5px; color: var(--muted); font-weight: 600; }
      .ev-kpi .ev-kval { font: 700 18px var(--mono); margin-top: 2px; }
      .ev-drag { cursor: ns-resize; touch-action: none; }
      .ev-drag:hover { opacity: 0.85; }
      .ev-stepper { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; }
      .ev-steppill { font: 600 12px var(--mono); padding: 3px 9px; border-radius: 999px; border: 1px solid var(--line); background: var(--bg); color: var(--muted); cursor: pointer; }
      .ev-steppill.done { background: var(--good-soft); border-color: var(--good); color: var(--good); }
      .ev-steppill.now { background: var(--acc); border-color: var(--acc); color: #fff; }
      .ev-fbox { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 14px; align-items: baseline; font-size: 19px; padding: 10px 4px; }
      .ev-cmp { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin: 10px 0; }
      .ev-ccard { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; }
      .ev-ccard.on { border-color: var(--acc); box-shadow: 0 0 0 2px var(--acc-soft); }
      .ev-mono { font-family: var(--mono); }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');
  const near = (x, a, tol) => Math.abs(x - a) <= tol;

  function parseUserNum(v) {
    const p = PT.Frac.parse(v);
    return p ? p.toNumber() : NaN;
  }

  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="e.g. 35/12" aria-label="answer">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Check</button><button class="btn ghost sm">Show</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input');
    const bs = slot.querySelectorAll('button');
    const fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => {
      fb.className = 'w-fb ok';
      fb.innerHTML = html;
      slot.classList.add('solved');
      if (!done) {
        done = true;
        if (onOk) onOk();
      }
    };
    const check = () => {
      const x = parseUserNum(inp.value);
      if (Number.isNaN(x)) {
        fb.className = 'w-fb bad';
        fb.innerHTML = 'Enter a valid number or fraction (e.g. <code>73/31</code> or <code>2.3548</code>).';
        return;
      }
      if (near(x, sp.ans, sp.tol != null ? sp.tol : 0.002)) {
        ok('✓ ' + (sp.ok || 'Correct!'));
        return;
      }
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
      const i = +b.dataset.i;
      const right = i === sp.ans;
      slot.querySelectorAll('.w-opt').forEach((x) => x.classList.remove('right', 'wrong'));
      b.classList.add(right ? 'right' : 'wrong');
      fb.className = 'w-fb ' + (right ? 'ok' : 'bad');
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Not this one, try again.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chain(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountQ($(el, '#wq' + (i + 1)), sp, () => {
      if (sp.after) sp.after();
      if (++solved === specs.length && done) done();
    }));
  }

  /* ---------------- 1 · Intuition: E[X] = balance point (seesaw) */
  function s1(el) {
    const xs = [-1, 0, 1, 2];
    let w = [10, 25, 30, 35]; // start of Week 6 p.51, Figure 4.4
    el.innerHTML = `${kick('Step 1 · Intuition (4.2)')}<h2>E[X] = balance point of the distribution (seesaw)</h2>
    <p>The expected value of a discrete random variable, <b>E[X] = Σ x·p(x)</b>, is exactly the physical <b>center of gravity</b> (Week 6 p.51, Figure 4.4): if you place masses <b>p(x<sub>i</sub>)</b> at the points <b>x<sub>i</sub></b> of a weightless rod, the rod balances exactly at <b>E[X]</b>.</p>
    <p class="w-note">Drag the bar tops <b>up/down</b> or play with the sliders below (probabilities are automatically normalized so they sum to 1):</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:8px">
        <button class="btn ghost sm" data-p="fig44">📘 Figure 4.4 (Week 6 p.51)</button>
        <button class="btn ghost sm" data-p="sym">Symmetric</button>
        <button class="btn ghost sm" data-p="right">Skewed right</button>
        <button class="btn ghost sm" data-p="ends">Piled at the ends</button>
      </div>
      <svg class="w-chart" id="svg1" viewBox="0 0 640 285" role="img" aria-label="PMF bars and balance-point seesaw"></svg>
      <div class="ev-sliders" id="sl1">
        ${xs.map((x, i) => `<div class="ev-sl"><div class="ev-sltop"><span>x = ${x}</span><span id="pv${i}"></span></div><input type="range" id="sr${i}" min="0" max="100" step="1" value="${w[i]}" aria-label="x=${x} weight"></div>`).join('')}
      </div>
      <div class="ev-kpis">
        <div class="ev-kpi"><div class="ev-klab">Balance point E[X] = μ</div><div class="ev-kval w-conf" id="kmu"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Left torque Σ<sub>x&lt;μ</sub> (μ−x)p(x)</div><div class="ev-kval w-var" id="kl"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Right torque Σ<sub>x&gt;μ</sub> (x−μ)p(x)</div><div class="ev-kval w-var" id="kr"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Variance Var(X)</div><div class="ev-kval w-acc" id="kvr"></div></div>
      </div>
      <p class="w-note" id="note1" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>Two key observations:</b> (1) The left torque always equals the right torque — that is, <b>E[X − μ] = 0</b>! (2) <b>E[X]</b> does not have to be one of the possible values (in Figure 4.4, μ = 0.90, while X ∈ {−1, 0, 1, 2}).</div>`;

    const W = 640, L = 70, R = 570, barTop = 26, barBot = 176, barH = barBot - barTop;
    const beamY = 214;
    const X = (v) => L + ((v - (-1)) / 3) * (R - L);
    const svg = $(el, '#svg1');
    let dragging = -1;

    function psOf() {
      const s = w.reduce((a, b) => a + b, 0);
      return s > 0 ? w.map((v) => v / s) : xs.map(() => 0.25);
    }

    function draw() {
      const ps = psOf();
      const st = stats(xs, ps);
      const maxP = Math.max(0.55, ...ps) * 1.15;
      const Yp = (p) => barBot - (p / maxP) * barH;
      let g = '';
      // Guide lines
      [0, 0.25, 0.5, 0.75].filter((v) => v <= maxP).forEach((v) => {
        g += `<line x1="${L - 26}" x2="${R + 26}" y1="${Yp(v)}" y2="${Yp(v)}" stroke="var(--line)"/>`;
        g += `<text x="${L - 32}" y="${Yp(v) + 4}" text-anchor="end">${v.toFixed(2)}</text>`;
      });
      // Axis
      g += `<line x1="${L - 26}" x2="${R + 26}" y1="${barBot}" y2="${barBot}" stroke="var(--ink)" stroke-width="1.3"/>`;
      // μ vertical line
      const mx = X(st.mu);
      g += `<line x1="${mx}" x2="${mx}" y1="${barTop - 6}" y2="${beamY}" stroke="var(--c-conf)" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<text x="${mx}" y="${barTop - 10}" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">μ = ${dec(st.mu, 3)}</text>`;

      // Draggable PMF bars
      xs.forEach((x, i) => {
        const cx = X(x);
        const top = Yp(ps[i]);
        const h = Math.max(2, barBot - top);
        g += `<rect class="ev-drag" data-i="${i}" x="${cx - 28}" y="${top}" width="56" height="${h}" rx="5" fill="var(--acc)" opacity="0.55" stroke="var(--acc)" stroke-width="1.6"/>`;
        g += `<rect class="ev-drag" data-i="${i}" x="${cx - 18}" y="${top - 5}" width="36" height="10" rx="4" fill="var(--acc)"/>`;
        g += `<text x="${cx}" y="${top - 10}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${dec(ps[i], 3)}</text>`;
        g += `<text x="${cx}" y="${barBot + 16}" text-anchor="middle" style="fill:var(--ink);font-weight:600">x = ${x}</text>`;
      });

      // Seesaw (beam + mass circles + fulcrum triangle)
      g += `<line x1="${L - 18}" x2="${R + 18}" y1="${beamY}" y2="${beamY}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`;
      xs.forEach((x, i) => {
        const cx = X(x);
        const rad = 4 + Math.sqrt(ps[i]) * 16;
        g += `<circle cx="${cx}" cy="${beamY - rad - 1}" r="${rad.toFixed(1)}" fill="var(--c-var)" opacity="0.88"/>`;
      });
      // Fulcrum triangle
      g += `<polygon points="${mx},${beamY + 2} ${mx - 14},${beamY + 28} ${mx + 14},${beamY + 28}" fill="var(--c-conf)"/>`;
      g += `<line x1="${L - 30}" x2="${R + 30}" y1="${beamY + 29}" y2="${beamY + 29}" stroke="var(--muted)" stroke-width="1.5"/>`;
      g += `<text x="${mx}" y="${beamY + 46}" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">▲ Balance point E[X] = ${dec(st.mu, 3)}</text>`;
      svg.innerHTML = g;

      // Left/right torque
      let lt = 0, rt = 0;
      xs.forEach((x, i) => {
        if (x < st.mu) lt += (st.mu - x) * ps[i];
        else if (x > st.mu) rt += (x - st.mu) * ps[i];
      });
      $(el, '#kmu').textContent = dec(st.mu, 3);
      $(el, '#kl').textContent = dec(lt, 3);
      $(el, '#kr').textContent = dec(rt, 3);
      $(el, '#kvr').textContent = dec(st.vari, 3);
      xs.forEach((_, i) => {
        $(el, '#pv' + i).textContent = dec(ps[i], 3);
        $(el, '#sr' + i).value = w[i];
      });
      $(el, '#note1').innerHTML = `E[X] = ${xs.map((x, i) => `(${x})(${dec(ps[i], 2)})`).join(' + ')} = <b>${dec(st.mu, 3)}</b>`;
    }

    function updateFromPointer(ev) {
      if (dragging < 0) return;
      const rect = svg.getBoundingClientRect();
      const py = ((ev.clientY - rect.top) / rect.height) * 285;
      const fracH = Math.max(0, Math.min(1, (barBot - py) / barH));
      w[dragging] = Math.round(fracH * 100);
      if (w.every((v) => v === 0)) w[dragging] = 1;
      draw();
    }
    svg.addEventListener('pointerdown', (ev) => {
      const t = ev.target.closest('.ev-drag');
      if (!t) return;
      dragging = +t.dataset.i;
      svg.setPointerCapture(ev.pointerId);
      updateFromPointer(ev);
    });
    svg.addEventListener('pointermove', updateFromPointer);
    svg.addEventListener('pointerup', () => { dragging = -1; });
    svg.addEventListener('pointercancel', () => { dragging = -1; });

    xs.forEach((_, i) => {
      $(el, '#sr' + i).oninput = (ev) => {
        w[i] = +ev.target.value;
        if (w.every((v) => v === 0)) w[i] = 1;
        draw();
      };
    });
    const presets = { fig44: [10, 25, 30, 35], sym: [20, 30, 30, 20], right: [5, 10, 25, 60], ends: [45, 5, 5, 45] };
    el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { w = presets[b.dataset.p].slice(); draw(); }));
    draw();
  }

  /* ---------------- 2 · Why variance? (Ross W, Y, Z) */
  function s2(el) {
    let pick = 'Y';
    const items = {
      W: { name: 'W = 0 (constant)', xs: [0], ps: [1], vari: 0, sd: 0, desc: 'Constant random variable: no deviation at all, Var(W) = 0.' },
      Y: { name: 'Y = ±1 (1/2, 1/2)', xs: [-1, 1], ps: [0.5, 0.5], vari: 1, sd: 1, desc: 'Always 1 unit away from the mean: Var(Y) = 1²(1/2) + (−1)²(1/2) = 1.' },
      Z: { name: 'Z = ±100 (1/2, 1/2)', xs: [-100, 100], ps: [0.5, 0.5], vari: 10000, sd: 100, desc: '100 units away from the mean: Var(Z) = 100² = 10 000, SD(Z) = 100!' },
    };
    el.innerHTML = `${kick('Step 2 · Why variance? (4.3 · Week 6 p.62–64)')}<h2>Same mean (μ = 0), very different spread</h2>
    <p>The three random variables in the lecture notes (W, Y, Z — Week 6 p.63) all have expected value <b>E = 0</b>. If you only look at the mean, you would think all three are the same. Click one and see the difference:</p>
    <div class="ev-cmp">
      ${Object.keys(items).map((k) => `<div class="ev-ccard" data-k="${k}" style="cursor:pointer"><div class="w-conf">${items[k].name}</div><div class="ev-mono" style="margin-top:4px">E[${k}] = <b>0</b> · Var(${k}) = <b class="w-acc">${items[k].vari}</b></div><div class="w-note">SD(${k}) = ${items[k].sd}</div></div>`).join('')}
    </div>
    <div class="w-box">
      <svg class="w-chart" id="svg2" viewBox="0 0 640 140" role="img" aria-label="W, Y and Z spread comparison"></svg>
      <p id="d2" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>Why (X − μ)²?</b> (1) <b>E[X − μ]</b> always comes out as <b>0</b> (positives and negatives cancel). (2) <b>E[|X − μ|]</b> is awkward to work with algebraically because of the absolute value (Week 6 p.64). (3) Squaring makes every deviation positive and also gives very clean algebraic rules such as <b>E[X²] − μ²</b>!</div>`;

    function draw() {
      el.querySelectorAll('.ev-ccard').forEach((c) => c.classList.toggle('on', c.dataset.k === pick));
      const it = items[pick];
      const L = 40, R = 600, mid = (L + R) / 2, Y0 = 86;
      const scale = pick === 'Z' ? 110 : 3;
      const X = (v) => mid + (v / scale) * (mid - L);
      let g = `<line x1="${L}" x2="${R}" y1="${Y0}" y2="${Y0}" stroke="var(--muted)" stroke-width="1.5"/>`;
      g += `<line x1="${mid}" x2="${mid}" y1="16" y2="${Y0 + 18}" stroke="var(--c-conf)" stroke-dasharray="4 3" stroke-width="2"/>`;
      g += `<text x="${mid}" y="12" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">μ = 0</text>`;
      const ticks = pick === 'Z' ? [-100, -50, 0, 50, 100] : [-2, -1, 0, 1, 2];
      ticks.forEach((t) => {
        g += `<line x1="${X(t)}" x2="${X(t)}" y1="${Y0 - 4}" y2="${Y0 + 4}" stroke="var(--muted)"/>`;
        g += `<text x="${X(t)}" y="${Y0 + 22}" text-anchor="middle">${t}</text>`;
      });
      it.xs.forEach((x, i) => {
        const cx = X(x);
        const h = it.ps[i] * 56;
        g += `<rect x="${cx - 16}" y="${Y0 - h}" width="32" height="${h}" rx="4" fill="var(--c-acc)" opacity="0.75"/>`;
        g += `<text x="${cx}" y="${Y0 - h - 6}" text-anchor="middle" style="fill:var(--ink);font-weight:700">p=${it.ps[i]}</text>`;
      });
      if (it.xs.length === 2) {
        g += `<line x1="${X(it.xs[0])}" x2="${X(it.xs[1])}" y1="${Y0 + 38}" y2="${Y0 + 38}" stroke="var(--c-acc)" stroke-width="2.5"/>`;
        g += `<text x="${mid}" y="${Y0 + 51}" text-anchor="middle" style="fill:var(--c-acc);font-weight:700">distance from mean = ±${it.sd}  →  squared distance = ${it.vari}</text>`;
      }
      $(el, '#svg2').innerHTML = g;
      $(el, '#d2').innerHTML = `<b>${it.name}:</b> ${it.desc}`;
    }
    el.querySelectorAll('.ev-ccard').forEach((c) => (c.onclick = () => { pick = c.dataset.k; draw(); }));
    draw();
  }

  /* ---------------- 3 · Formula pieces (clickable) */
  function s3(el, sc) {
    el.innerHTML = `${kick('Step 3 · Formulas (4.2 & 4.3)')}<h2>Four core formulas — click a piece</h2>
    <p>To see the role of each piece, click a colored piece or one of the cards below:</p>
    <div class="w-box">
      <div class="ev-fbox">
        <span><span class="w-part w-conf" data-p="mu">E[X] = Σ x·p(x)</span></span>
        <span>·</span>
        <span><span class="w-part w-var" data-p="gx">E[g(X)] = Σ g(x)·p(x)</span></span>
      </div>
      <div class="ev-fbox" style="border-top:1px dashed var(--line)">
        <span><span class="w-part w-acc" data-p="var">Var(X) = E[(X−μ)²] = E[X²] − μ²</span></span>
        <span>·</span>
        <span><span class="w-part w-ok" data-p="lin">Var(aX+b) = a²·Var(X)</span></span>
      </div>
      <div class="w-cards" style="margin-top:10px">
        <div class="w-card" data-p="mu" style="--c:var(--c-conf)"><div class="w-conf">E[X] = μ (1. moment)</div><p class="w-note">Weighted average / balance point. It is linear: E[aX+b] = aE[X]+b (Cor. 4.1).</p></div>
        <div class="w-card" data-p="gx" style="--c:var(--c-var)"><div class="w-var">E[g(X)] (Prop. 4.1)</div><p class="w-note">Sum directly with the p(x) of X, without building the PMF of Y = g(X). Special case: E[X²] = Σ x²p(x).</p></div>
        <div class="w-card" data-p="var" style="--c:var(--c-acc)"><div class="w-acc">Var(X) and SD(X)</div><p class="w-note">The expected squared deviation from the mean, ≥ 0. Shortcut: E[X²] − (E[X])². SD(X) = √Var(X).</p></div>
        <div class="w-card" data-p="lin" style="--c:var(--good)"><div class="w-ok">Linear transformation</div><p class="w-note">Shifting by b does not change the variance! The factor a comes out squared (a² ≥ 0); for SD use |a|.</p></div>
      </div>
    </div>
    <div id="m3"></div>`;
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    mountMcq($(el, '#m3'), sc.formulaQ);
  }

  /* ---------------- 4 · See the variance: square areas */
  function s4(el) {
    // Spread of the symmetric distribution, adjusted with the sliders: x = {3-d, 3, 3+d} (or asymmetric)
    let d = 1.5;
    let pMid = 0.4;
    el.innerHTML = `${kick('Step 4 · Geometric intuition (4.3)')}<h2>Variance = the square of the distance from the mean (the average of the areas)</h2>
    <p>Each value <b>x<sub>i</sub></b> is at distance <b>|x<sub>i</sub> − μ|</b> from the mean, which forms a side of a square; <b>(x<sub>i</sub> − μ)²</b> is the <b>area of that square</b>. The variance is the <b>p(x<sub>i</sub>)</b>-weighted average of these square areas!</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Distance of the end points from μ = 3: <b class="w-acc">d = <span id="vd4">1.5</span></b><input type="range" id="rd4" min="0.5" max="3" step="0.5" value="1.5" aria-label="distance d"></div>
        <div>Middle probability p(3): <b class="w-var"><span id="vp4">0.40</span></b> (each end gets half of the rest)<input type="range" id="rp4" min="0" max="0.9" step="0.1" value="0.4" aria-label="middle probability"></div>
      </div>
      <svg class="w-chart" id="svg4" viewBox="0 0 640 245" role="img" aria-label="Squared deviation areas and variance"></svg>
      <div class="ev-kpis">
        <div class="ev-kpi"><div class="ev-klab">Side length d</div><div class="ev-kval w-conf" id="k4d"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Square area d²</div><div class="ev-kval w-acc" id="k4sq"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Var(X) = Σ(x−μ)²p(x)</div><div class="ev-kval w-acc" id="k4v"></div></div>
        <div class="ev-kpi"><div class="ev-klab">SD(X) = √Var(X)</div><div class="ev-kval w-var" id="k4s"></div></div>
      </div>
      <p class="w-note" id="n4" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>Try it:</b> double d from <b>1 → 2</b>: each square's area goes from <b>1 → 4</b> (four times as large), so <b>Var(X) is multiplied by 4</b>! Now set p(3) to 0.90: as the mass gathers at the center, the variance approaches zero.</div>`;

    function draw() {
      const pSide = (1 - pMid) / 2;
      const xs = [3 - d, 3, 3 + d];
      const ps = [pSide, pMid, pSide];
      const st = stats(xs, ps);
      $(el, '#vd4').textContent = dec(d, 1);
      $(el, '#vp4').textContent = pMid.toFixed(2);
      $(el, '#k4d').textContent = dec(d, 1);
      $(el, '#k4sq').textContent = dec(d * d, 2);
      $(el, '#k4v').textContent = dec(st.vari, 3);
      $(el, '#k4s').textContent = dec(st.sd, 3);

      const L = 50, R = 590, Y0 = 195;
      const X = (v) => L + (v / 6) * (R - L);
      const pxPerUnit = (R - L) / 6;
      const muX = X(3);
      const sidePx = d * pxPerUnit;
      const sqTop = Math.max(12, Y0 - sidePx);
      const sqH = Y0 - sqTop; // same scale (max d=3; vertically proportional so it stays within 270px)
      const capSide = Math.min(sidePx, 155);

      let g = `<line x1="${L}" x2="${R}" y1="${Y0}" y2="${Y0}" stroke="var(--ink)" stroke-width="1.4"/>`;
      for (let t = 0; t <= 6; t++) {
        g += `<line x1="${X(t)}" x2="${X(t)}" y1="${Y0 - 4}" y2="${Y0 + 4}" stroke="var(--muted)"/>`;
        g += `<text x="${X(t)}" y="${Y0 + 18}" text-anchor="middle">${t}</text>`;
      }
      // Left square: between 3−d and 3
      g += `<rect x="${muX - capSide}" y="${Y0 - capSide}" width="${capSide}" height="${capSide}" fill="var(--c-acc)" opacity="${(0.14 + 0.55 * pSide).toFixed(2)}" stroke="var(--c-acc)" stroke-width="2"/>`;
      // Right square: between 3 and 3+d
      g += `<rect x="${muX}" y="${Y0 - capSide}" width="${capSide}" height="${capSide}" fill="var(--c-acc)" opacity="${(0.14 + 0.55 * pSide).toFixed(2)}" stroke="var(--c-acc)" stroke-width="2"/>`;
      // Square labels
      if (capSide > 36) {
        g += `<text x="${muX - capSide / 2}" y="${Y0 - capSide / 2 + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700">area = ${dec(d * d, 2)}</text>`;
        g += `<text x="${muX + capSide / 2}" y="${Y0 - capSide / 2 + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700">area = ${dec(d * d, 2)}</text>`;
      }
      // μ line
      g += `<line x1="${muX}" x2="${muX}" y1="12" y2="${Y0 + 26}" stroke="var(--c-conf)" stroke-width="2.2" stroke-dasharray="5 3"/>`;
      g += `<text x="${muX}" y="${Y0 + 40}" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">μ = 3 (square area = 0)</text>`;
      // Mass points
      xs.forEach((x, i) => {
        const cx = i === 0 ? muX - capSide : i === 2 ? muX + capSide : muX;
        const rad = 4 + Math.sqrt(ps[i]) * 12;
        g += `<circle cx="${cx}" cy="${Y0}" r="${rad.toFixed(1)}" fill="var(--c-var)"/>`;
        g += `<text x="${cx}" y="${Y0 - capSide - 6}" text-anchor="middle" style="fill:var(--c-var);font-weight:700">${i === 1 ? `p(3)=${dec(ps[i], 2)}` : `p(${dec(x, 1)})=${dec(ps[i], 2)}`}</text>`;
      });
      $(el, '#svg4').innerHTML = g;
      $(el, '#n4').innerHTML = `Var(X) = (${dec(d * d, 2)})(${dec(pSide, 2)}) + (0)(${dec(pMid, 2)}) + (${dec(d * d, 2)})(${dec(pSide, 2)}) = <b>${dec(st.vari, 3)}</b>`;
    }
    $(el, '#rd4').oninput = (e) => { d = +e.target.value; draw(); };
    $(el, '#rp4').oninput = (e) => { pMid = +e.target.value; draw(); };
    draw();
  }

  /* ---------------- 5 · Shortcut E[X²] − μ², step by step with a table */
  function s5(el, sc) {
    const S = sc.shortSt;
    const xs = S.xs, ps = S.ps;
    const muN = S.mu.toNumber(), ex2N = S.ex2.toNumber(), varN = S.vari.toNumber();
    el.innerHTML = `${kick('Step 5 · Computing shortcut (Week 6 p.66)')}<h2>The shortcut instead of the definition: Var(X) = E[X²] − μ²</h2>
    <p>The definition <b>Σ(x − μ)²p(x)</b> requires subtracting the fractional <b>μ</b> in every row. The shortcut <b>E[X²] − (E[X])²</b> first sums <b>E[X²]</b> using simple integer squares, and subtracts <b>μ²</b> just once at the end. ${sc.def ? '<span class="w-note">(data from Week 6 p.51, Figure 4.4)</span>' : '<span class="w-note">(newly generated data)</span>'}</p>
    <div class="w-tblwrap"><table class="w-tbl" id="t5">
      <tr><th>x</th><th>p(x)</th><th>x·p(x)</th><th>x²</th><th>x²·p(x)</th><th>(x − μ)²·p(x)</th></tr>
      ${xs.map((x, i) => `<tr><td class="num">${x}</td><td class="num">${fDec(ps[i])}</td><td class="num c1">·</td><td class="num">${x * x}</td><td class="num c2">·</td><td class="num c3">·</td></tr>`).join('')}
      <tr><th>Σ</th><td class="num">1</td><td class="num c1" id="s5m">?</td><td class="num">—</td><td class="num c2" id="s5e2">?</td><td class="num c3" id="s5v">?</td></tr>
    </table></div>
    ${qslots(3)}<div id="done5"></div>`;

    const fillCol = (cls, vals, tot) => {
      const cells = el.querySelectorAll('#t5 td.' + cls);
      vals.forEach((v, i) => { cells[i].textContent = v; });
      cells[cells.length - 1].textContent = tot;
      cells[cells.length - 1].classList.add('hl');
    };
    const xp = xs.map((x, i) => F(x).mul(ps[i]));
    const x2p = xs.map((x, i) => F(x * x).mul(ps[i]));
    const dev2p = xs.map((x, i) => { const df = F(x).sub(S.mu); return df.mul(df).mul(ps[i]); });

    chain(el, [
      {
        label: '① 1. moment: μ = E[X] = Σ x·p(x) =',
        ans: muN,
        tol: 0.001,
        show: fDec(S.mu),
        sol: `E[X] = ${xp.map(fDec).join(' + ')} = ${fDec(S.mu)}`,
        ok: `μ = ${fDec(S.mu)}. The x·p(x) column is filled in!`,
        after: () => fillCol('c1', xp.map(fDec), fDec(S.mu)),
      },
      {
        label: '② 2. moment: E[X²] = Σ x²·p(x) =',
        ans: ex2N,
        tol: 0.001,
        show: fDec(S.ex2),
        sol: `E[X²] = ${x2p.map(fDec).join(' + ')} = ${fDec(S.ex2)}`,
        ok: `E[X²] = ${fDec(S.ex2)} (note: it is larger than μ² = ${fDec(S.mu.mul(S.mu))}!).`,
        traps: [
          [(x) => near(x, muN * muN, 0.002), `This is (E[X])² = ${dec(muN * muN, 4)}. For E[X²], multiply each x² by p(x) and add.`],
        ],
        after: () => fillCol('c2', x2p.map(fDec), fDec(S.ex2)),
      },
      {
        label: '③ Shortcut: Var(X) = E[X²] − μ² =',
        ans: varN,
        tol: 0.001,
        show: fDec(S.vari),
        sol: `Var(X) = ${fDec(S.ex2)} − (${fDec(S.mu)})² = ${fDec(S.vari)} (≈ ${dec(varN, 4)})`,
        ok: `Var(X) = ${fDec(S.vari)}! Look at the last column: the definition Σ(x−μ)²p(x) gave exactly the same result ✓.`,
        traps: [
          [(x) => near(x, ex2N - muN, 0.003) && !near(muN, muN * muN, 0.01), `You forgot to subtract the <b>square</b> of μ! It is E[X²] − μ², not E[X²] − μ.`],
          [(x) => x < 0, 'Variance can never be negative; the subtraction is E[X²] − μ².'],
        ],
        after: () => fillCol('c3', dev2p.map((v) => dec(v.toNumber(), 4)), dec(varN, 4)),
      },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Both paths agree:</b> the definition Σ(x−μ)²p(x) = <b>${dec(varN, 4)}</b> and the shortcut E[X²] − μ² = ${fDec(S.ex2)} − (${fDec(S.mu)})² = <b>${fDec(S.vari)}</b>. On the exam the shortcut is much faster and less error-prone.</div>`;
    });
  }

  /* ---------------- 6 · aX + b linear transformation lab */
  function s6(el) {
    // Clean reference X: p(1)=0.2, p(2)=0.5, p(3)=0.3 => mu = 2.1, Var = 0.49, SD = 0.7
    const xs = [1, 2, 3];
    const ps = [0.2, 0.5, 0.3];
    const stX = stats(xs, ps);
    let a = -2, b = -3; // start with the car-dealership transformation!
    el.innerHTML = `${kick('Step 6 · Linear transformation lab (Week 6 p.61, 69)')}<h2>Y = aX + b: b shifts, a scales (the variance scales with a²!)</h2>
    <p>Our starting distribution is <b>X ∈ {1, 2, 3}</b>, p = (0.2, 0.5, 0.3): <b>E[X] = 2.1</b>, <b>Var(X) = 0.49</b>, <b>SD(X) = 0.7</b>. Use the sliders below to build <b>Y = aX + b</b> and compare the two distributions on the same number line:</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:8px">
        <button class="btn ghost sm" data-ab="-2,-3">📘 −2X − 3 (Week 6 p.72)</button>
        <button class="btn ghost sm" data-ab="1,4">Shift only: X + 4</button>
        <button class="btn ghost sm" data-ab="-1,0">Mirror reflection: −X</button>
        <button class="btn ghost sm" data-ab="2,0">Double: 2X</button>
        <button class="btn ghost sm" data-ab="1,0">Reset: X</button>
      </div>
      <div class="w-grid2">
        <div>Factor <b class="w-acc">a = <span id="va6">−2</span></b><input type="range" id="ra6" min="-3" max="3" step="0.5" value="-2" aria-label="a factor"></div>
        <div>Shift <b class="w-conf">b = <span id="vb6">−3</span></b><input type="range" id="rb6" min="-5" max="5" step="0.5" value="-3" aria-label="b shift"></div>
      </div>
      <svg class="w-chart" id="svg6" viewBox="0 0 640 215" role="img" aria-label="X and Y=aX+b comparison"></svg>
      <div class="ev-kpis">
        <div class="ev-kpi"><div class="ev-klab">E[Y] = a·E[X] + b</div><div class="ev-kval w-conf" id="k6m"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Var(Y) = a²·Var(X)</div><div class="ev-kval w-acc" id="k6v"></div></div>
        <div class="ev-kpi"><div class="ev-klab">SD(Y) = |a|·SD(X)</div><div class="ev-kval w-var" id="k6s"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Scale ratio Var(Y)/Var(X)</div><div class="ev-kval w-ok" id="k6r"></div></div>
      </div>
      <p class="w-note" id="n6" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>See two things for yourself:</b> (1) Move <b>b</b>: the bars slide left and right, but the distances between them never change ⇒ <b>Var(X + b) = Var(X)</b>. (2) Set <b>a = −2</b>: the distribution flips (mirrors), but its spread is still <b>2 times</b> larger ⇒ <b>Var(−2X + b) = (−2)²Var(X) = +4·Var(X)</b>!</div>`;

    function draw() {
      $(el, '#ra6').value = a;
      $(el, '#rb6').value = b;
      $(el, '#va6').textContent = dec(a, 1);
      $(el, '#vb6').textContent = dec(b, 1);
      const tr = transform(stX, a, b);
      const ys = xs.map((x) => a * x + b);
      $(el, '#k6m').textContent = dec(tr.muY, 3);
      $(el, '#k6v').textContent = dec(tr.varY, 4);
      $(el, '#k6s').textContent = dec(tr.sdY, 3);
      $(el, '#k6r').textContent = `×${dec(a * a, 2)}`;

      const L = 38, R = 602, lo = -14, hi = 14;
      const X = (v) => L + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (R - L);
      const yTop = 82, yBot = 176;
      let g = '';
      // Shared number-line guides
      for (let t = -12; t <= 12; t += 4) {
        g += `<line x1="${X(t)}" x2="${X(t)}" y1="22" y2="${yBot + 6}" stroke="var(--line)"/>`;
        g += `<text x="${X(t)}" y="${yBot + 22}" text-anchor="middle">${t}</text>`;
      }
      g += `<line x1="${L}" x2="${R}" y1="${yTop}" y2="${yTop}" stroke="var(--muted)"/>`;
      g += `<line x1="${L}" x2="${R}" y1="${yBot}" y2="${yBot}" stroke="var(--ink)" stroke-width="1.3"/>`;
      g += `<text x="${L}" y="18" style="fill:var(--muted);font-weight:700">Original X (μ = 2.1, Var = 0.49)</text>`;
      g += `<text x="${L}" y="${yTop + 26}" style="fill:var(--c-acc);font-weight:700">Transformed Y = ${linTxt(a, b)} (μ = ${dec(tr.muY, 2)}, Var = ${dec(tr.varY, 3)})</text>`;

      // Original X bars
      xs.forEach((x, i) => {
        const cx = X(x), h = ps[i] * 92;
        g += `<rect x="${cx - 7}" y="${yTop - h}" width="14" height="${h}" rx="3" fill="var(--acc)" opacity="0.5"/>`;
      });
      g += `<polygon points="${X(stX.mu)},${yTop + 1} ${X(stX.mu) - 6},${yTop + 11} ${X(stX.mu) + 6},${yTop + 11}" fill="var(--c-conf)"/>`;

      // Transformed Y bars
      ys.forEach((y, i) => {
        const cx = X(y), h = ps[i] * 92;
        g += `<rect x="${cx - 7}" y="${yBot - h}" width="14" height="${h}" rx="3" fill="var(--c-acc)" opacity="0.85"/>`;
      });
      g += `<polygon points="${X(tr.muY)},${yBot + 1} ${X(tr.muY) - 7},${yBot + 12} ${X(tr.muY) + 7},${yBot + 12}" fill="var(--c-acc)"/>`;
      // SD(Y) width indicator
      if (tr.sdY > 0.01) {
        g += `<line x1="${X(tr.muY - tr.sdY)}" x2="${X(tr.muY + tr.sdY)}" y1="${yBot - 52}" y2="${yBot - 52}" stroke="var(--c-var)" stroke-width="2.5"/>`;
        g += `<text x="${X(tr.muY)}" y="${yBot - 58}" text-anchor="middle" style="fill:var(--c-var);font-weight:700">±SD(Y) = ±${dec(tr.sdY, 2)}</text>`;
      }
      $(el, '#svg6').innerHTML = g;
      $(el, '#n6').innerHTML = `E[${linTxt(a, b)}] = (${dec(a, 1)})(2.1)${b === 0 ? '' : b > 0 ? ' + ' + dec(b, 1) : ' − ' + dec(Math.abs(b), 1)} = <b>${dec(tr.muY, 3)}</b> · Var(${linTxt(a, b)}) = (${dec(a, 1)})²(0.49) = <b>${dec(tr.varY, 4)}</b>${a === 0 ? ' (constant ⇒ variance 0!)' : ''}`;
    }

    $(el, '#ra6').oninput = (e) => { a = +e.target.value; draw(); };
    $(el, '#rb6').oninput = (e) => { b = +e.target.value; draw(); };
    el.querySelectorAll('[data-ab]').forEach((btn) => (btn.onclick = () => {
      const [na, nb] = btn.dataset.ab.split(',').map(Number);
      a = na; b = nb; draw();
    }));
    draw();
  }

  /* ---------------- 7 · Lecture-note example, step-by-step player */
  function s7(el, sc) {
    const N = sc.noteEx;
    const S = N.st;
    let stp = 0;
    const stages = [
      {
        title: '1. Write the PMF table',
        body: N.isDealer
          ? `Plug x = 1, 2, 3, 4 into p(x) = 6x²/(31·x!): p(1)=6/31, p(2)=12/31, p(3)=9/31, p(4)=4/31. Check: (6+12+9+4)/31 = 31/31 = <b>1 ✓</b>.`
          : `Probabilities: ${N.xs.map((x, i) => `p(${x}) = ${fDec(S.ps[i])}`).join(', ')} (sum = 1 ✓).`,
      },
      {
        title: '2. Compute E[X]',
        body: `E[X] = Σ x·p(x) = ${N.xs.map((x, i) => `${x}(${fStr(S.ps[i])})`).join(' + ')} = <b>${fStr(S.mu)}</b> (≈ ${dec(S.mu.toNumber(), 4)}).`,
      },
      {
        title: `3. E[${linTxt(N.aE, N.bE)}] (Cor. 4.1)`,
        body: `By linearity: E[${linTxt(N.aE, N.bE)}] = (${N.aE})·E[X]${N.bE >= 0 ? ' + ' + N.bE : ' − ' + Math.abs(N.bE)} = (${N.aE})(${fStr(S.mu)})${N.bE >= 0 ? ' + ' + N.bE : ' − ' + Math.abs(N.bE)} = <b>${fStr(N.eLin)}</b> (≈ ${dec(N.eLin.toNumber(), 4)}).`,
      },
      {
        title: '4. Compute E[X²] (Prop. 4.1)',
        body: `E[X²] = Σ x²·p(x) = ${N.xs.map((x, i) => `${x * x}(${fStr(S.ps[i])})`).join(' + ')} = <b>${fStr(S.ex2)}</b> (≈ ${dec(S.ex2.toNumber(), 4)}).`,
      },
      {
        title: '5. Var(X) = E[X²] − (E[X])²',
        body: `Var(X) = ${fStr(S.ex2)} − (${fStr(S.mu)})² = ${fStr(S.ex2)} − ${fStr(S.mu.mul(S.mu))} = <b>${fStr(S.vari)}</b> (≈ ${dec(S.vari.toNumber(), 4)}).`,
      },
      {
        title: `6. Var(${linTxt(N.aV, N.bV)}) = a²·Var(X)`,
        body: `The constant ${N.bV} disappears, and (${N.aV})² = <b>+${N.aV * N.aV}</b> comes out: Var(${linTxt(N.aV, N.bV)}) = ${N.aV * N.aV}·(${fStr(S.vari)}) = <b>${fStr(N.vLin)}</b> (≈ <b>${dec(N.vLin.toNumber(), 4)}</b>).`,
      },
    ];

    el.innerHTML = `${kick(sc.def ? 'Step 7 · Lecture-note example (Week 6 p.40, 71–72)' : 'Step 7 · Worked example (new numbers)')}<h2>Play it step by step: ${N.isDealer ? 'Car dealership' : 'Full solution'}</h2>
    <p>${N.label}. Required: <b>E[${linTxt(N.aE, N.bE)}]</b> and <b>Var(${linTxt(N.aV, N.bV)})</b>.</p>
    <div class="w-box">
      <div class="ev-stepper" id="sp7">${stages.map((s, i) => `<button class="ev-steppill" data-s="${i}">${i + 1}</button>`).join('')}</div>
      <div class="w-tblwrap"><table class="w-tbl" id="tb7">
        <tr><th>x</th>${N.xs.map((x) => `<th>${x}</th>`).join('')}<th>Total</th></tr>
        <tr><th>p(x)</th>${S.ps.map((p) => `<td class="num">${fStr(p)}</td>`).join('')}<td class="num">1</td></tr>
        <tr id="r7x"><th>x·p(x)</th>${N.xs.map(() => '<td class="num">·</td>').join('')}<td class="num">·</td></tr>
        <tr id="r7x2"><th>x²·p(x)</th>${N.xs.map(() => '<td class="num">·</td>').join('')}<td class="num">·</td></tr>
      </table></div>
      <div class="w-callout" id="txt7" style="margin-top:12px"></div>
      <div class="w-row">
        <button class="btn ghost sm" id="p7prev">◀ Previous</button>
        <button class="btn primary sm" id="p7next">Next step ▶</button>
        <button class="btn ghost sm" id="p7all">Show all</button>
      </div>
    </div>`;

    function draw() {
      el.querySelectorAll('.ev-steppill').forEach((b, i) => {
        b.classList.toggle('now', i === stp);
        b.classList.toggle('done', i < stp);
      });
      const rx = $(el, '#r7x').querySelectorAll('td');
      const rx2 = $(el, '#r7x2').querySelectorAll('td');
      N.xs.forEach((x, i) => {
        rx[i].textContent = stp >= 1 ? fStr(F(x).mul(S.ps[i])) : '·';
        rx2[i].textContent = stp >= 3 ? fStr(F(x * x).mul(S.ps[i])) : '·';
      });
      rx[N.xs.length].textContent = stp >= 1 ? fStr(S.mu) : '·';
      rx[N.xs.length].classList.toggle('hl', stp >= 1);
      rx2[N.xs.length].textContent = stp >= 3 ? fStr(S.ex2) : '·';
      rx2[N.xs.length].classList.toggle('hl', stp >= 3);

      $(el, '#txt7').innerHTML = `<b>${stages[stp].title}:</b> ${stages[stp].body}`;
      $(el, '#p7prev').disabled = stp === 0;
      $(el, '#p7next').disabled = stp === stages.length - 1;
    }
    el.querySelectorAll('.ev-steppill').forEach((b) => (b.onclick = () => { stp = +b.dataset.s; draw(); }));
    $(el, '#p7prev').onclick = () => { if (stp > 0) { stp--; draw(); } };
    $(el, '#p7next').onclick = () => { if (stp < stages.length - 1) { stp++; draw(); } };
    $(el, '#p7all').onclick = () => { stp = stages.length - 1; draw(); };
    draw();
  }

  /* ---------------- 8 · Your turn: solve with your own numbers */
  function s8(el, sc) {
    const P = sc.practice;
    const S = P.st;
    const muN = S.mu.toNumber(), ex2N = S.ex2.toNumber(), varN = S.vari.toNumber();
    const eLinN = P.eLin.toNumber(), vLinN = P.vLin.toNumber();
    const expr = linTxt(P.a, P.b);

    el.innerHTML = `${kick(sc.def ? 'Step 8 · Your turn (Week 6 p.67–68, fair die)' : 'Step 8 · Your turn (new numbers)')}<h2>Now you solve: enter a fraction or decimal</h2>
    <p>${P.label}. <b>Y = ${expr}</b> is defined. Fill in the five steps in order (you can enter a fraction such as <code>35/12</code> or a 4-decimal number):</p>
    <div class="w-tblwrap"><table class="w-tbl">
      <tr><th>x</th>${P.xs.map((x) => `<th>${x}</th>`).join('')}</tr>
      <tr><th>p(x)</th>${S.ps.map((p) => `<td class="num">${fDec(p)}</td>`).join('')}</tr>
    </table></div>
    ${qslots(5)}<div id="done8"></div>`;

    chain(el, [
      {
        label: '① E[X] =',
        ans: muN,
        tol: 0.002,
        show: fDec(S.mu),
        sol: `E[X] = ${fStr(S.mu)} ≈ ${dec(muN, 4)}`,
        ok: `E[X] = ${fDec(S.mu)} ✓`,
      },
      {
        label: '② E[X²] =',
        ans: ex2N,
        tol: 0.002,
        show: fDec(S.ex2),
        sol: `E[X²] = ${fStr(S.ex2)} ≈ ${dec(ex2N, 4)}`,
        ok: `E[X²] = ${fDec(S.ex2)} ✓`,
        traps: [[(x) => near(x, muN * muN, 0.005), 'This is (E[X])²! First square the x values, then multiply by p(x) and add.']],
      },
      {
        label: '③ Var(X) = E[X²] − (E[X])² =',
        ans: varN,
        tol: 0.002,
        show: fDec(S.vari),
        sol: `Var(X) = ${fStr(S.ex2)} − (${fStr(S.mu)})² = ${fStr(S.vari)} ≈ ${dec(varN, 4)}`,
        ok: `Var(X) = ${fDec(S.vari)} (SD(X) ≈ ${dec(S.sd, 4)}) ✓`,
        traps: [
          [(x) => near(x, ex2N - muN, 0.005), 'You forgot to subtract the square of E[X]!'],
          [(x) => near(x, S.sd, 0.005), 'This is SD(X) = √Var(X); the question asks for the variance.'],
          [(x) => x < 0, 'Variance cannot be negative!'],
        ],
      },
      {
        label: `④ E[${expr}] =`,
        ans: eLinN,
        tol: 0.002,
        show: fDec(P.eLin),
        sol: `E[${expr}] = (${P.a})(${fStr(S.mu)})${P.b >= 0 ? ' + ' + P.b : ' − ' + Math.abs(P.b)} = ${fStr(P.eLin)}`,
        ok: `E[${expr}] = ${fDec(P.eLin)} ✓`,
        traps: [[(x) => near(x, P.a * muN, 0.005), `Don't forget to add the constant term b = ${P.b} to the expected value!`]],
      },
      {
        label: `⑤ Var(${expr}) =`,
        ans: vLinN,
        tol: 0.003,
        show: fDec(P.vLin),
        sol: `Var(${expr}) = (${P.a})²·(${fStr(S.vari)}) = ${fStr(P.vLin)} ≈ ${dec(vLinN, 4)}`,
        ok: `Var(${expr}) = ${fDec(P.vLin)} ✓`,
        traps: [
          [(x) => near(x, P.a * varN, 0.005) || near(x, Math.abs(P.a) * varN, 0.005), `You need the <b>square</b> of a: (${P.a})² = ${P.a * P.a}!`],
          [(x) => near(x, vLinN + P.b, 0.005) || near(x, vLinN + P.b * P.b, 0.005), `The constant b = ${P.b} disappears completely in the variance!`],
          [(x) => x < 0, 'Variance can never be negative: (−|a|)² = +a².'],
        ],
      },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Great!</b> E[X] = ${fDec(S.mu)}, Var(X) = ${fDec(S.vari)}, E[${expr}] = ${fDec(P.eLin)}, Var(${expr}) = ${fDec(P.vLin)}. You can try again at any time with 🎲 <b>New numbers</b>.</div>`;
    });
  }

  /* ---------------- 9 · Summary and trap test */
  function s9(el, sc) {
    el.innerHTML = `${kick('Step 9 · Exam summary and trap test')}<h2>6 exam rules + 5 classic traps</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>E[X] = Σ x·p(x)</b>: the center of gravity; it need not be one of the possible values of X.</li>
      <li><b>E[g(X)] = Σ g(x)·p(x)</b> (Prop. 4.1): for nonlinear g, <b>E[g(X)] ≠ g(E[X])</b>.</li>
      <li><b>E[aX + b] = a·E[X] + b</b> (Cor. 4.1): b is added, and E[X] is multiplied by a, sign included.</li>
      <li><b>Var(X) = E[X²] − (E[X])² ≥ 0</b>: do not forget to subtract the square of μ; a negative result is definitely an error!</li>
      <li><b>Var(aX + b) = a²·Var(X)</b>: <b>b disappears</b>, and <b>a²</b> is always positive.</li>
      <li><b>SD(aX + b) = |a|·SD(X)</b>: a² for the variance, <b>|a|</b> for the standard deviation!</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Trap quiz</b><span id="score9" class="w-note">0 / ${sc.quiz.length} answered</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/rv-mean-var">🧮 Variance &amp; aX+b drill</a>
      <a class="btn ghost" href="#/d/rv-egx">🧮 E[g(X)] drill</a>
      <a class="btn ghost" href="#/t/4.3/kavram">✅ 4.3 concept quiz</a>
    </div>
    <p class="w-note">Source: END252E Week 6 p.40–72; Week 7 p.1–12. ${sc.def ? 'Seed 0: lecture-note examples.' : `Seed #${sc.seed}: randomly generated (not in the lecture notes).`}</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N
        ? `${ans} / ${N} answered · correct on first try: ${right}`
        : `<b style="color:var(--ink)">${right} / ${N} correct on first try</b>${right === N ? ' · you avoided all the traps 🎯' : ' · look again at the red ones'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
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
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Numbers: lecture-note example' : `🎲 Numbers: newly generated <span class="seed" title="This link reopens the same numbers">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 New numbers</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Back to the lecture-note example</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Back</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 This step, with new numbers</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Start over with new numbers ↺' : 'Next: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
      host.querySelectorAll('.w-dot').forEach((d) => (d.onclick = () => go(+d.dataset.j, true)));
      host.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        const w = b.dataset.w;
        if (w === 'prev') go(cur - 1, true);
        else if (w === 'next') {
          if (cur === STEPS.length - 1) { sc = scenario(PT.newSeed()); go(0, true); }
          else go(cur + 1, true);
        } else if (w === 'renew') { sc = scenario(PT.newSeed()); go(cur, false); }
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
    topic: '4.3',
    title: 'Step by step: expected value and variance',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { stats, statsFrac, transform, FIG44, DEALER, FAIR_DIE, linTxt },
  });
})();
