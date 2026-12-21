/* English translation of ../hazard-gamma.js — keep logic in sync */
/* Chapter 5 (supplement) · Hazard Rate (5.6) and Gamma Distribution (5.7) — Drill Generators
   Source: Ross, A First Course in Probability — 5.5.1 and 5.6.1 (not in the lecture notes).
   Three registered generators:
     1. 'hazard-rate'   (5.6) — λ(t) = a + bt / F̄(t) for constant λ, P(X>s+t|X>s), λ(t) from a given F/f, 2λ → F̄²
     2. 'gamma-basic'   (5.7) — Γ(α) values, E/Var/PDF of Gamma(α, λ), recovering (α, λ) from E and Var
     3. 'gamma-poisson' (5.7) — P(T_n ≤ t) via a Poisson sum for integer α = n ≤ 4, and E/Var

   Note: This file does not touch the topic.drills array in ns.js; it only calls PT.registerDrill. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Q = (n, d = 1) => new PT.Frac(n, d);
  const ONE = Q(1);

  function reg(d) {
    PT.registerDrill(d);
  }

  // ------------------------------------------------------------------ helpers
  const r2 = (x) => Math.round(x * 100) / 100;
  const r4 = (x) => Math.round(x * 10000) / 10000;
  const f4 = (x) => Number(x).toFixed(4);
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) =>
    Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);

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
  function fact(n) {
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }
  // Γ(α) for positive integers and half-integers, via recursion / Lanczos
  function gammaVal(alpha) {
    if (Math.abs(alpha - Math.round(alpha)) < 1e-12) return fact(Math.round(alpha) - 1);
    const twoA = Math.round(2 * alpha);
    if (Math.abs(2 * alpha - twoA) < 1e-12 && twoA > 0) {
      let v = Math.sqrt(Math.PI);
      for (let k = 1; k < twoA; k += 2) v *= k / 2;
      return v;
    }
    // Lanczos (g=7) for general α > 0
    const p = [
      0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
    ];
    if (alpha < 0.5) return Math.PI / (Math.sin(Math.PI * alpha) * gammaVal(1 - alpha));
    let z = alpha - 1;
    let x = p[0];
    for (let i = 1; i < p.length; i++) x += p[i] / (z + i);
    const t = z + 7.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }
  // Exact fraction c with Γ(k/2) = c · √π, for half-integer k/2 (k odd ≥ 1)
  function halfGammaCoeff(k) {
    let c = ONE;
    for (let m = 1; m < k; m += 2) c = c.mul(Q(m, 2));
    return c;
  }
  function gammaPdf(x, alpha, lam) {
    if (x < 0) return 0;
    if (x === 0) return alpha === 1 ? lam : alpha > 1 ? 0 : Infinity;
    return (Math.pow(lam, alpha) / gammaVal(alpha)) * Math.pow(x, alpha - 1) * Math.exp(-lam * x);
  }
  function poissonTailGe(n, mu) {
    let sum = 0, term = 1;
    for (let j = 0; j < n; j++) {
      if (j > 0) term *= mu / j;
      sum += term;
    }
    const pGt = Math.exp(-mu) * sum;
    return { polySum: sum, pGt, pLe: 1 - pGt };
  }

  // ------------------------------------------------------------------ inline SVG plotter
  function svgCurve(fn, xmin, xmax, segs, o) {
    o = o || {};
    const W = 380, H = 175, L = 38, R = 14, T = 18, B = 32;
    const N = 120;
    let ymax = o.ymax || 0;
    const xs = [], ys = [];
    for (let i = 0; i <= N; i++) {
      const x = xmin + ((xmax - xmin) * i) / N;
      let y = fn(x);
      if (!Number.isFinite(y) || y < 0) y = 0;
      xs.push(x); ys.push(y);
      if (!o.ymax && y > ymax) ymax = y;
    }
    ymax = (ymax || 1) * (o.ymax ? 1 : 1.18);
    const X = (v) => L + ((v - xmin) / (xmax - xmin)) * (W - L - R);
    const Y = (v) => H - B - (Math.min(v, ymax) / ymax) * (H - T - B);
    const curvePts = xs.map((x, i) => `${X(x).toFixed(1)},${Y(ys[i]).toFixed(1)}`).join(' ');

    let shade = '';
    (segs || []).forEach(([sa, sb]) => {
      const a = Math.max(xmin, sa), b = Math.min(xmax, sb);
      if (b <= a) return;
      const pts = [`${X(a).toFixed(1)},${Y(0).toFixed(1)}`];
      const M = 60;
      for (let i = 0; i <= M; i++) {
        const x = a + ((b - a) * i) / M;
        let y = fn(x);
        if (!Number.isFinite(y) || y < 0) y = 0;
        pts.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
      }
      pts.push(`${X(b).toFixed(1)},${Y(0).toFixed(1)}`);
      shade += `<polygon points="${pts.join(' ')}" fill="var(--good)" opacity="0.32"/>`;
    });

    const ticks = o.ticks || [xmin, (xmin + xmax) / 2, xmax];
    let g = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;margin:0 auto">`;
    g += `<line x1="${L}" y1="${Y(0)}" x2="${W - R}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.2"/>`;
    g += `<line x1="${L}" y1="${T}" x2="${L}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.2"/>`;
    g += shade;
    g += `<polyline points="${curvePts}" fill="none" stroke="var(--acc)" stroke-width="2.4"/>`;
    if (o.fn2) {
      const pts2 = xs.map((x) => {
        let y = o.fn2(x);
        if (!Number.isFinite(y) || y < 0) y = 0;
        return `${X(x).toFixed(1)},${Y(y).toFixed(1)}`;
      }).join(' ');
      g += `<polyline points="${pts2}" fill="none" stroke="var(--warn)" stroke-width="2" stroke-dasharray="5 3"/>`;
    }
    (segs || []).forEach(([sa, sb]) => {
      [sa, sb].forEach((v) => {
        if (v > xmin + 1e-9 && v < xmax - 1e-9) {
          let yv = fn(v);
          if (!Number.isFinite(yv) || yv < 0) yv = 0;
          g += `<line x1="${X(v).toFixed(1)}" y1="${Y(0)}" x2="${X(v).toFixed(1)}" y2="${Y(yv).toFixed(1)}" stroke="var(--good)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
        }
      });
    });
    if (o.mean != null && o.mean >= xmin && o.mean <= xmax) {
      g += `<line x1="${X(o.mean).toFixed(1)}" y1="${T}" x2="${X(o.mean).toFixed(1)}" y2="${Y(0)}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>`;
    }
    ticks.forEach((v) => {
      if (v < xmin - 1e-9 || v > xmax + 1e-9) return;
      const lbl = Number.isInteger(v) ? String(v) : Number(v).toFixed(2).replace(/\.?0+$/, '');
      g += `<line x1="${X(v).toFixed(1)}" y1="${Y(0)}" x2="${X(v).toFixed(1)}" y2="${Y(0) + 4}" stroke="var(--ink)"/>`;
      g += `<text x="${X(v).toFixed(1)}" y="${Y(0) + 16}" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-family="var(--mono)">${lbl}</text>`;
    });
    if (o.subLabel) {
      g += `<text x="${W / 2}" y="${H - 3}" text-anchor="middle" fill="var(--muted)" font-size="10.5">${o.subLabel}</text>`;
    }
    g += `<text x="${L - 5}" y="${T + 6}" text-anchor="end" fill="var(--muted)" font-size="10">${o.yLabel || 'f(x)'}</text>`;
    if (o.note) g += `<text x="${W - R}" y="${T + 8}" text-anchor="end" fill="var(--good)" font-size="11" font-weight="700" font-family="var(--mono)">${o.note}</text>`;
    g += `</svg>`;
    return { type: 'html', html: `${o.caption ? `<div class="viz-cap">${o.caption}</div>` : ''}${g}` };
  }

  // ====================================================================================================
  // 1) hazard-rate (5.6) — λ(t) = a + bt, constant λ, λ(t) from a given F/f, 2λ → F̄²
  // ====================================================================================================
  function genHazardRate(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    const kind = want || rng.pick(['linear', 'const', 'from-cdf', 'double']);

    if (kind === 'linear') {
      // Clean linear λ(t) = a + bt (a ≥ 0, b > 0)
      const specs = [
        { a: Q(1, 10), b: Q(1, 5), s: 1, t: 2 },   // 0.1 + 0.2t; Λ(2)=0.6, Λ(3)-Λ(1)=1.0
        { a: Q(1, 5), b: Q(1, 5), s: 1, t: 2 },    // 0.2 + 0.2t; Λ(2)=0.8, Λ(3)-Λ(1)=1.2
        { a: Q(0), b: Q(1, 2), s: 1, t: 2 },       // 0.5t (Rayleigh); Λ(2)=1, Λ(3)-Λ(1)=2
        { a: Q(1, 4), b: Q(1, 2), s: 1, t: 2 },    // 0.25 + 0.5t; Λ(2)=1.5, Λ(3)-Λ(1)=2.5
        { a: Q(1, 10), b: Q(2, 5), s: 1, t: 1 },   // 0.1 + 0.4t; Λ(1)=0.3, Λ(2)-Λ(1)=0.7
        { a: Q(1, 5), b: Q(2, 5), s: 1, t: 2 },    // 0.2 + 0.4t; Λ(2)=1.2, Λ(3)-Λ(1)=2.0
        { a: Q(1, 2), b: Q(1, 2), s: 1, t: 1 },    // 0.5 + 0.5t; Λ(1)=0.75, Λ(2)-Λ(1)=1.25
        { a: Q(0), b: Q(1, 4), s: 2, t: 2 },       // 0.25t; Λ(2)=0.5, Λ(4)-Λ(2)=1.5
      ];
      const sp = rng.pick(specs);
      const { a, b, s, t } = sp;
      const aN = a.toNumber(), bN = b.toNumber();
      // Λ(x) = a*x + (b/2)*x^2
      const cumH = (x) => a.mul(x).add(b.mul(x * x).div(2));
      const lamT = cumH(t);
      const lamDiff = cumH(s + t).sub(cumH(s));
      const survT = r4(Math.exp(-lamT.toNumber()));
      const cdfT = r4(1 - survT);
      const condSurv = r4(Math.exp(-lamDiff.toNumber()));
      const expr = a.isZero() ? `${pf(b)}t` : `${pf(a)} + ${pf(b)}t`;
      const xmax = Math.max(s + t + 1, 4);
      const vLam = svgCurve((u) => aN + bN * u, 0, xmax, [[0, t]], {
        yLabel: 'λ(t)',
        ticks: [...new Set([0, s, t, s + t, xmax])].sort((x, y) => x - y),
        caption: `Hazard rate λ(t) = ${expr} · Shaded area = Λ(${t})`,
        subLabel: 't',
        note: `Λ(${t}) = ${pf(lamT)}`,
      });
      const vCond = svgCurve((u) => aN + bN * u, 0, xmax, [[s, s + t]], {
        yLabel: 'λ(t)',
        ticks: [...new Set([0, s, s + t, xmax])].sort((x, y) => x - y),
        caption: `Conditional survival area: ∫[${s}, ${s + t}] λ(u) du`,
        subLabel: 't',
        note: `P = e^(${pf(lamDiff.neg())}) ≈ ${f4(condSurv)}`,
      });
      const vSurv = svgCurve((u) => Math.exp(-(aN * u + 0.5 * bN * u * u)), 0, xmax, [], {
        yLabel: 'F̄(t)',
        ymax: 1.08,
        ticks: [...new Set([0, s, t, s + t, xmax])].sort((x, y) => x - y),
        caption: `Survival function F̄(t) = exp(−∫₀ᵗ λ(u) du)`,
        subLabel: 't',
        note: `F̄(${t}) ≈ ${f4(survT)}`,
      });
      return {
        title: 'Hazard Rate · Linear λ(t) = a + bt and the inverse formula',
        statement: `<p>The hazard rate function of the lifetime X of a mechanical part is:</p>
          <div class="model">λ(t) = ${expr},    t ≥ 0</div>
          <p>Using <b>F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> λ(u) du)</b>, compute (a) Λ(${t}) = ∫<sub>0</sub><sup>${t}</sup> λ(u) du, (b) <b>F̄(${t}) = P(X &gt; ${t})</b> and F(${t}), and (c) the probability <b>P(X &gt; ${s + t} | X &gt; ${s})</b> that the part survives another ${t} time units, given that it has already survived ${s} time units.</p>
          <p class="note">Not in the lecture notes (Ross 5.5.1). Enter numerical answers to 4 decimal places.</p>`,
        viz: vLam,
        steps: [
          numStep({
            prompt: `<b>Cumulative hazard Λ(${t}).</b> Compute ∫<sub>0</sub><sup>${t}</sup> (${expr}) du. <span class="muted">(exact fraction or decimal)</span>`,
            fields: [{ label: `Λ(${t})`, answer: lamT }],
            hint: `∫₀ᵗ (a + bu) du = at + (b/2)t².`,
            explain: `Λ(${t}) = ${pf(a)}·${t} + (${pf(b)}/2)·${t}<sup>2</sup> = <b>${fd(lamT)}</b>.`,
            vizDuring: vLam,
            viz: vSurv,
          }),
          numStep({
            prompt: `<b>Survival and CDF.</b> Compute F̄(${t}) = P(X &gt; ${t}) = e<sup>−${pf(lamT)}</sup> and F(${t}) = 1 − F̄(${t}).`,
            fields: [
              { label: `F̄(${t})`, answer: survT, tol: 0.001 },
              { label: `F(${t})`, answer: cdfT, tol: 0.001 },
            ],
            hint: `F̄(t) = exp(−Λ(t)) = exp(−${pf(lamT)}); F(t) = 1 − F̄(t).`,
            explain: `F̄(${t}) = e<sup>−${pf(lamT)}</sup> ≈ <b>${f4(survT)}</b>; F(${t}) = 1 − e<sup>−${pf(lamT)}</sup> ≈ <b>${f4(cdfT)}</b>.`,
            vizDuring: vSurv,
            viz: vCond,
          }),
          numStep({
            prompt: `<b>Conditional survival.</b> For P(X &gt; ${s + t} | X &gt; ${s}) = exp(−∫<sub>${s}</sub><sup>${s + t}</sup> λ(u) du), first compute the exponent <b>Λ(${s + t}) − Λ(${s})</b>, then the probability.`,
            fields: [
              { label: `Λ(${s + t}) − Λ(${s})`, answer: lamDiff },
              { label: `P(X > ${s + t} | X > ${s})`, answer: condSurv, tol: 0.001 },
            ],
            hint: `∫[${s}, ${s + t}] (${expr}) du = Λ(${s + t}) − Λ(${s}).`,
            explain: `Λ(${s + t}) − Λ(${s}) = ${fd(cumH(s + t))} − ${fd(cumH(s))} = <b>${fd(lamDiff)}</b> ⇒ P(X &gt; ${s + t} | X &gt; ${s}) = e<sup>−${pf(lamDiff)}</sup> ≈ <b>${f4(condSurv)}</b>.`,
            viz: vCond,
          }),
          choiceStep(
            {
              prompt: `<b>Interpretation (IFR / DFR).</b> Compare P(X &gt; ${s + t} | X &gt; ${s}) ≈ ${f4(condSurv)} with P(X &gt; ${t}) ≈ ${f4(survT)}. Which statement holds for this distribution?`,
              explain: `Since λ(t) = ${expr} is increasing (b = ${pf(b)} &gt; 0), this is an <b>IFR (increasing failure rate)</b> distribution: the instantaneous failure rate grows as the part ages, so P(X &gt; ${s + t} | X &gt; ${s}) &lt; P(X &gt; ${t}).`,
            },
            'Increasing hazard (IFR): an aged part is less likely to survive an extra t time units than a new part',
            [
              'Constant hazard (memoryless): conditional and unconditional survival are equal',
              'Decreasing hazard (DFR): the part becomes more durable as it ages',
            ]
          ),
        ],
        data: { kind, a, b, s, t, lamT, lamDiff, survT, cdfT, condSurv },
        solution: `Λ(${t}) = ${fd(lamT)}, F̄(${t}) = e<sup>−${pf(lamT)}</sup> ≈ <b>${f4(survT)}</b>, P(X &gt; ${s + t} | X &gt; ${s}) = e<sup>−${pf(lamDiff)}</sup> ≈ <b>${f4(condSurv)}</b> (IFR).`,
      };
    }

    if (kind === 'const') {
      const pairs = [
        { lam: Q(1, 4), s: 2, t: 2 },  // λt = 0.5
        { lam: Q(1, 2), s: 3, t: 2 },  // λt = 1
        { lam: Q(1, 2), s: 2, t: 3 },  // λt = 1.5
        { lam: Q(1, 5), s: 5, t: 5 },  // λt = 1
        { lam: Q(1, 10), s: 4, t: 5 }, // λt = 0.5
        { lam: Q(2), s: 1, t: 1 },     // λt = 2 (λ > 1!)
        { lam: Q(3, 2), s: 1, t: 1 },  // λt = 1.5 (λ > 1!)
      ];
      const sp = rng.pick(pairs);
      const { lam, s, t } = sp;
      const mu = lam.mul(t);
      const survT = r4(Math.exp(-mu.toNumber()));
      const cdfT = r4(1 - survT);
      const xmax = Math.max(s + t + 1, 4 / lam.toNumber());
      const vLam = svgCurve(() => lam.toNumber(), 0, xmax, [[0, t]], {
        yLabel: 'λ(t)',
        ymax: Math.max(lam.toNumber() * 1.6, 1),
        ticks: [...new Set([0, t, s + t])].sort((x, y) => x - y),
        caption: `Constant hazard rate λ(t) = ${pf(lam)}`,
        subLabel: 't',
        note: `∫₀ᵗ λ = ${pf(mu)}`,
      });
      return {
        title: 'Hazard Rate · Constant λ(t) = λ and the exponential distribution',
        statement: `<p>The hazard rate function of an electronic component is constant for all t ≥ 0:</p>
          <div class="model">λ(t) = ${pf(lam)},    t ≥ 0</div>
          <p>Identify the distribution of X and compute <b>F̄(${t}) = P(X &gt; ${t})</b>, <b>F(${t})</b> and <b>P(X &gt; ${s + t} | X &gt; ${s})</b>.</p>
          <p class="note">Not in the lecture notes (Ross 5.5.1 · linked to the exponential distribution in 5.5).${lam.gt(1) ? ' Note: λ(t) &gt; 1 is perfectly valid!' : ''}</p>`,
        viz: vLam,
        steps: [
          choiceStep(
            {
              prompt: `<b>Identifying the distribution.</b> If λ(t) = ${pf(lam)} is constant, which distribution does X have?`,
              explain: `F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> ${pf(lam)} ds) = e<sup>−${pf(lam)}t</sup> ⇒ X ~ <b>Exponential(λ = ${pf(lam)})</b>. The only continuous distribution with a constant hazard rate is the exponential distribution.`,
            },
            `Exponential(λ = ${pf(lam)}) — memoryless (CFR)`,
            [
              `Uniform(0, ${pf(ONE.div(lam))}) — because the density is constant`,
              `Gamma(2, ${pf(lam)})`,
              `Invalid; a hazard rate does not determine the distribution`,
            ]
          ),
          numStep({
            prompt: `<b>Survival and CDF.</b> Compute F̄(${t}) = e<sup>−λ·${t}</sup> = e<sup>−${pf(mu)}</sup> and F(${t}) = 1 − F̄(${t}).`,
            fields: [
              { label: `F̄(${t})`, answer: survT, tol: 0.001 },
              { label: `F(${t})`, answer: cdfT, tol: 0.001 },
            ],
            hint: `λt = ${pf(lam)} × ${t} = ${pf(mu)}; F̄(${t}) = exp(−${pf(mu)}).`,
            explain: `F̄(${t}) = e<sup>−${pf(mu)}</sup> ≈ <b>${f4(survT)}</b>; F(${t}) = 1 − e<sup>−${pf(mu)}</sup> ≈ <b>${f4(cdfT)}</b>.`,
          }),
          numStep({
            prompt: `<b>Conditional survival.</b> What is P(X &gt; ${s + t} | X &gt; ${s}) = exp(−∫<sub>${s}</sub><sup>${s + t}</sup> ${pf(lam)} du)?`,
            fields: [{ label: `P(X > ${s + t} | X > ${s})`, answer: survT, tol: 0.001 }],
            hint: 'Constant hazard ⇒ memorylessness: P(X > s + t | X > s) = P(X > t).',
            explain: `∫<sub>${s}</sub><sup>${s + t}</sup> ${pf(lam)} du = ${pf(lam)}·${t} = ${pf(mu)} ⇒ P(X &gt; ${s + t} | X &gt; ${s}) = e<sup>−${pf(mu)}</sup> ≈ <b>${f4(survT)}</b> = F̄(${t})!`,
          }),
        ],
        data: { kind, lam, s, t, mu, survT, cdfT },
        solution: `X ~ Exp(${pf(lam)}); F̄(${t}) = P(X &gt; ${s + t} | X &gt; ${s}) = e<sup>−${pf(mu)}</sup> ≈ <b>${f4(survT)}</b>, F(${t}) ≈ <b>${f4(cdfT)}</b>.`,
      };
    }

    if (kind === 'from-cdf') {
      const sub = rng.pick(['uniform', 'weibull', 'pareto']);
      if (sub === 'uniform') {
        const b = rng.pick([4, 5, 6, 8, 10, 12]);
        const t0 = rng.int(1, b - 1);
        const fVal = Q(1, b);
        const survVal = Q(b - t0, b);
        const hazVal = Q(1, b - t0);
        const vLam = svgCurve((u) => (u < b - 0.15 ? 1 / (b - u) : 1 / 0.15), 0, b - 0.15, [], {
          yLabel: 'λ(t)',
          ticks: [...new Set([0, t0, b])].sort((x, y) => x - y),
          caption: `λ(t) = 1 / (${b} − t) for Uniform(0, ${b})`,
          subLabel: 't',
          note: `λ(${t0}) = ${pf(hazVal)}`,
        });
        return {
          title: `Hazard Rate · Finding λ(t) from a Uniform(0, ${b}) distribution`,
          statement: `<p>Let X ~ <b>Uniform(0, ${b})</b> be a continuous random variable (f(t) = 1/${b}, 0 &lt; t &lt; ${b}).</p>
            <p>At t = <b>${t0}</b>, compute f(${t0}), F̄(${t0}) and the hazard rate <b>λ(${t0}) = f(${t0})/F̄(${t0})</b>. <span class="muted">(exact fraction or 4 decimals)</span></p>
            <p class="note">Not in the lecture notes (Ross 5.5.1).</p>`,
          viz: vLam,
          steps: [
            numStep({
              prompt: `<b>Density and survival.</b> For t = ${t0}, write down f(${t0}) and F̄(${t0}) = 1 − F(${t0}).`,
              fields: [
                { label: `f(${t0})`, answer: fVal },
                { label: `F̄(${t0})`, answer: survVal },
              ],
              hint: `Uniform(0, ${b}): f(t) = 1/${b}, F(t) = t/${b} ⇒ F̄(t) = (${b} − t)/${b}.`,
              explain: `f(${t0}) = <b>${fd(fVal)}</b>; F̄(${t0}) = (${b} − ${t0})/${b} = <b>${fd(survVal)}</b>.`,
            }),
            numStep({
              prompt: `<b>Hazard rate λ(${t0}).</b> Compute λ(${t0}) = f(${t0}) / F̄(${t0}).`,
              fields: [{ label: `λ(${t0})`, answer: hazVal }],
              hint: `The denominator is F̄(${t0}), not F(${t0}): F̄(${t0}) = ${survVal.html()}!`,
              explain: `λ(${t0}) = (1/${b}) / (${b - t0}/${b}) = 1/(${b} − ${t0}) = <b>${fd(hazVal)}</b>.`,
            }),
            choiceStep(
              {
                prompt: `<b>Behavior of λ(t) for Uniform(0, ${b}).</b> How does λ(t) = 1/(${b} − t) change as t goes from 0 toward ${b}?`,
                explain: `As t → ${b}<sup>−</sup>, the denominator (${b} − t) → 0 and λ(t) → +∞ (IFR). Even though the density f(t) = 1/${b} is constant, the hazard rate is not: as t approaches the upper limit, failure becomes almost certain!`,
              },
              `It increases with t (IFR) and goes to +∞ as t → ${b}⁻ (values greater than 1)`,
              [
                `Since f(t) = 1/${b} is constant, λ(t) is also constant over the whole interval`,
                `It decreases with t (DFR) and approaches 0 as t → ${b}⁻`,
              ]
            ),
          ],
          data: { kind, sub, b, t0, fVal, survVal, hazVal },
          solution: `f(${t0}) = ${fd(fVal)}, F̄(${t0}) = ${fd(survVal)}, λ(${t0}) = 1/(${b} − ${t0}) = <b>${fd(hazVal)}</b> (IFR).`,
        };
      }

      if (sub === 'weibull') {
        // F̄(t) = exp(-c t^2) => f(t) = 2 c t exp(-c t^2) => λ(t) = 2 c t
        const c = rng.pick([Q(1, 4), Q(1, 2), Q(1), Q(3, 2)]);
        const t0 = rng.pick([1, 2]);
        const h = 1;
        const cN = c.toNumber();
        const expArg = c.mul(t0 * t0);
        const survVal = r4(Math.exp(-expArg.toNumber()));
        const hazVal = c.mul(2 * t0);
        const fVal = r4(hazVal.toNumber() * Math.exp(-expArg.toNumber()));
        const condArg = c.mul((t0 + h) * (t0 + h) - t0 * t0);
        const condSurv = r4(Math.exp(-condArg.toNumber()));
        const cStr = c.eq(1) ? '' : `${pf(c)}`;
        const vLam = svgCurve((u) => 2 * cN * u, 0, t0 + h + 1, [], {
          yLabel: 'λ(t)',
          ticks: [0, t0, t0 + h, t0 + h + 1],
          caption: `F̄(t) = exp(−${cStr}t²) ⇒ λ(t) = ${pf(c.mul(2))}t`,
          subLabel: 't',
          note: `λ(${t0}) = ${pf(hazVal)}`,
        });
        return {
          title: 'Hazard Rate · Finding λ(t) from a given F(t) (Weibull / Rayleigh)',
          statement: `<p>The CDF of the continuous random variable X is:</p>
            <div class="model">F(t) = 1 − e<sup>−${cStr}t²</sup>,    t ≥ 0</div>
            <p>At t = <b>${t0}</b>, compute the hazard rate <b>λ(${t0})</b> and the conditional survival probability <b>P(X &gt; ${t0 + h} | X &gt; ${t0})</b>.</p>
            <p class="note">Not in the lecture notes (Ross 5.5.1). Hint: λ(t) = f(t)/F̄(t) = −(d/dt) ln F̄(t).</p>`,
          viz: vLam,
          steps: [
            numStep({
              prompt: `<b>Hazard rate λ(${t0}).</b> From f(t) = F'(t) and F̄(t) = 1 − F(t), find <b>λ(${t0})</b>. <span class="muted">(the exponential factor cancels!)</span>`,
              fields: [{ label: `λ(${t0})`, answer: hazVal }],
              hint: `F̄(t) = exp(−${cStr}t²) ⇒ −(d/dt) ln F̄(t) = ${pf(c.mul(2))}t.`,
              explain: `f(t) = ${pf(c.mul(2))}t·e<sup>−${cStr}t²</sup> and F̄(t) = e<sup>−${cStr}t²</sup> ⇒ λ(t) = ${pf(c.mul(2))}t ⇒ λ(${t0}) = <b>${fd(hazVal)}</b> (f(${t0}) ≈ ${f4(fVal)}, F̄(${t0}) ≈ ${f4(survVal)}).`,
            }),
            numStep({
              prompt: `<b>Conditional survival.</b> Compute P(X &gt; ${t0 + h} | X &gt; ${t0}) = F̄(${t0 + h}) / F̄(${t0}).`,
              fields: [{ label: `P(X > ${t0 + h} | X > ${t0})`, answer: condSurv, tol: 0.001 }],
              hint: `F̄(${t0 + h}) / F̄(${t0}) = exp(−${cStr}[(${t0 + h})² − ${t0}²]) = exp(−${pf(condArg)}).`,
              explain: `F̄(${t0 + h})/F̄(${t0}) = e<sup>−${pf(condArg)}</sup> ≈ <b>${f4(condSurv)}</b>.`,
            }),
          ],
          data: { kind, sub, c, t0, h, hazVal, fVal, survVal, condArg, condSurv },
          solution: `λ(t) = ${pf(c.mul(2))}t ⇒ λ(${t0}) = <b>${fd(hazVal)}</b>; P(X &gt; ${t0 + h} | X &gt; ${t0}) = e<sup>−${pf(condArg)}</sup> ≈ <b>${f4(condSurv)}</b>.`,
        };
      }

      // sub === 'pareto': F̄(t) = (c / (c + t))^k => λ(t) = k / (c + t) (DFR)
      const c = rng.pick([1, 2, 3, 4]);
      const k = rng.pick([2, 3, 4]);
      const t0 = rng.pick([1, 2, 3]);
      let survVal = ONE;
      for (let i = 0; i < k; i++) survVal = survVal.mul(Q(c, c + t0));
      const hazVal = Q(k, c + t0);
      const fVal = survVal.mul(hazVal);
      const vLam = svgCurve((u) => k / (c + u), 0, t0 + 4, [], {
        yLabel: 'λ(t)',
        ticks: [0, t0, t0 + 4],
        caption: `Pareto type: λ(t) = ${k} / (${c} + t) (DFR)`,
        subLabel: 't',
        note: `λ(${t0}) = ${pf(hazVal)}`,
      });
      return {
        title: 'Hazard Rate · Finding λ(t) from a Pareto-type distribution (DFR)',
        statement: `<p>The survival function of the positive random variable X is:</p>
          <div class="model">F̄(t) = P{X &gt; t} = ( ${c} / (${c} + t) )<sup>${k}</sup>,    t ≥ 0</div>
          <p>At t = <b>${t0}</b>, compute F̄(${t0}), f(${t0}) = −F̄'(${t0}) and the hazard rate <b>λ(${t0})</b>. <span class="muted">(exact fraction or 4 decimals)</span></p>
          <p class="note">Not in the lecture notes (Ross 5.5.1).</p>`,
        viz: vLam,
        steps: [
          numStep({
            prompt: `<b>Survival and density.</b> For t = ${t0}, compute F̄(${t0}) and f(${t0}) = −F̄'(${t0}).`,
            fields: [
              { label: `F̄(${t0})`, answer: survVal },
              { label: `f(${t0})`, answer: fVal },
            ],
            hint: `F̄'(t) = −${k}·${c}^${k} / (${c} + t)^${k + 1} ⇒ f(t) = ${k}·${c}^${k} / (${c} + t)^${k + 1}.`,
            explain: `F̄(${t0}) = (${c}/${c + t0})<sup>${k}</sup> = <b>${fd(survVal)}</b>; f(${t0}) = ${k}·${c}<sup>${k}</sup>/${c + t0}<sup>${k + 1}</sup> = <b>${fd(fVal)}</b>.`,
          }),
          numStep({
            prompt: `<b>Hazard rate λ(${t0}).</b> Find λ(${t0}) = f(${t0}) / F̄(${t0}) = −(d/dt) ln F̄(t)|<sub>t=${t0}</sub>.`,
            fields: [{ label: `λ(${t0})`, answer: hazVal }],
            hint: `ln F̄(t) = ${k} ln(${c}) − ${k} ln(${c} + t) ⇒ λ(t) = ${k} / (${c} + t).`,
            explain: `λ(t) = ${k}/(${c} + t) ⇒ λ(${t0}) = ${k}/${c + t0} = <b>${fd(hazVal)}</b>.`,
          }),
          choiceStep(
            {
              prompt: `<b>IFR / DFR classification.</b> Which class does the function λ(t) = ${k}/(${c} + t) belong to?`,
              explain: `As t grows, ${k}/(${c} + t) decreases ⇒ <b>DFR (decreasing hazard)</b>. Once early failures have been filtered out, the instantaneous failure rate of the surviving unit falls.`,
            },
            'Decreasing hazard (DFR): the instantaneous failure rate falls as t increases',
            [
              'Increasing hazard (IFR): the instantaneous failure rate rises as t increases',
              'Constant hazard (CFR): the distribution is memoryless',
            ]
          ),
        ],
        data: { kind, sub, c, k, t0, survVal, fVal, hazVal },
        solution: `F̄(${t0}) = ${fd(survVal)}, f(${t0}) = ${fd(fVal)}, λ(${t0}) = <b>${fd(hazVal)}</b> (DFR).`,
      };
    }

    // kind === 'double' (Ross Example 5c: λ₂(t) = k·λ₁(t) ⇒ F̄₂(t) = [F̄₁(t)]^k)
    const mult = rng.pick([2, 2, 3]);
    const p1 = rng.pick([Q(1, 2), Q(3, 5), Q(7, 10), Q(4, 5), Q(9, 10)]);
    const cond1 = rng.pick([Q(4, 5), Q(7, 10), Q(3, 4), Q(9, 10)]);
    let p2 = ONE, cond2 = ONE;
    for (let i = 0; i < mult; i++) { p2 = p2.mul(p1); cond2 = cond2.mul(cond1); }
    const fail2 = ONE.sub(p2);
    const vCmp = svgCurve((u) => Math.exp(-0.35 * u), 0, 5, [], {
      yLabel: 'F̄(t)',
      ymax: 1.08,
      fn2: (u) => Math.exp(-0.35 * mult * u),
      ticks: [0, 1, 2, 3, 4, 5],
      caption: `Solid: F̄₁(t) · Dashed: F̄₂(t) = [F̄₁(t)]^${mult}`,
      subLabel: 't',
      note: `λ₂ = ${mult}λ₁`,
    });
    return {
      title: `Hazard Rate · Proportional hazards (λ₂ = ${mult}λ₁ · Ross Example 5c)`,
      statement: `<p>Of two risk groups (e.g., non-smokers and smokers), the instantaneous death rate (hazard rate) of group 2 at every age is exactly <b>${mult} times</b> that of group 1: <b>λ<sub>2</sub>(t) = ${mult}·λ<sub>1</sub>(t)</b>.</p>
        <p>For an individual in group 1, the probability of living to age 70 is <b>F̄<sub>1</sub>(70) = ${pf(p1)}</b>, and the conditional probability that someone who has reached age 50 lives to 70 is <b>P<sub>1</sub>(X &gt; 70 | X &gt; 50) = ${pf(cond1)}</b>.</p>
        <p>For an individual in group 2, find F̄<sub>2</sub>(70), the probability of dying before age 70, F<sub>2</sub>(70), and the conditional survival probability P<sub>2</sub>(X &gt; 70 | X &gt; 50).</p>
        <p class="note">Not in the lecture notes (Ross 5.5.1, Example 5c).</p>`,
      viz: vCmp,
      steps: [
        choiceStep(
          {
            prompt: `<b>Survival relation.</b> If λ<sub>2</sub>(t) = ${mult}·λ<sub>1</sub>(t), which is the correct relation between F̄<sub>2</sub>(t) and F̄<sub>1</sub>(t)?`,
            explain: `F̄<sub>2</sub>(t) = exp(−∫<sub>0</sub><sup>t</sup> ${mult}λ<sub>1</sub>(s) ds) = [exp(−∫<sub>0</sub><sup>t</sup> λ<sub>1</sub>(s) ds)]<sup>${mult}</sup> = <b>[F̄<sub>1</sub>(t)]<sup>${mult}</sup></b>.`,
          },
          `F̄₂(t) = [F̄₁(t)]<sup>${mult}</sup>`,
          [
            `F̄₂(t) = F̄₁(t) / ${mult}`,
            `F̄₂(t) = 1 − ${mult}·F₁(t)`,
            `F̄₂(t) = ${mult}·F̄₁(t)`,
          ]
        ),
        numStep({
          prompt: `<b>Survival and death probability at age 70.</b> Compute F̄<sub>2</sub>(70) = (${pf(p1)})<sup>${mult}</sup> and F<sub>2</sub>(70) = 1 − F̄<sub>2</sub>(70).`,
          fields: [
            { label: 'F̄₂(70)', answer: p2 },
            { label: 'F₂(70)', answer: fail2 },
          ],
          hint: `F̄₂(70) = (${pf(p1)})^${mult}; F₂(70) = 1 − F̄₂(70).`,
          explain: `F̄<sub>2</sub>(70) = (${pf(p1)})<sup>${mult}</sup> = <b>${fd(p2)}</b>; F<sub>2</sub>(70) = 1 − ${fd(p2)} = <b>${fd(fail2)}</b> (NOT ${mult} times the group-1 value ${pf(ONE.sub(p1))}!).`,
        }),
        numStep({
          prompt: `<b>Conditional survival.</b> Compute P<sub>2</sub>(X &gt; 70 | X &gt; 50).`,
          fields: [{ label: 'P₂(X > 70 | X > 50)', answer: cond2 }],
          hint: `P₂(X > 70 | X > 50) = exp(−∫₅₀⁷⁰ ${mult}λ₁(u) du) = [P₁(X > 70 | X > 50)]^${mult}.`,
          explain: `P<sub>2</sub>(X &gt; 70 | X &gt; 50) = (${pf(cond1)})<sup>${mult}</sup> = <b>${fd(cond2)}</b>.`,
        }),
      ],
      data: { kind, mult, p1, cond1, p2, fail2, cond2 },
      solution: `F̄<sub>2</sub>(70) = <b>${fd(p2)}</b>, F<sub>2</sub>(70) = <b>${fd(fail2)}</b>, P<sub>2</sub>(X &gt; 70 | X &gt; 50) = <b>${fd(cond2)}</b>.`,
    };
  }

  reg({
    id: 'hazard-rate',
    topic: '5.6',
    title: 'Hazard rate (failure rate) · λ(t) ↔ F̄(t) and IFR/DFR',
    description: 'F̄(t) and P(X > s + t | X > s) from a given λ(t) = a + bt or constant λ; finding λ(t) for Uniform/Weibull/Pareto; proportional hazards (λ₂ = cλ₁ ⇒ F̄₂ = F̄₁^c).',
    options: [
      {
        key: 'scenario',
        label: 'Scenario',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'linear', label: 'Linear λ(t) = a + bt' },
          { value: 'const', label: 'Constant λ (Exponential)' },
          { value: 'from-cdf', label: 'Find λ(t) from a given F / f' },
          { value: 'double', label: 'Proportional hazards (Ross Ex. 5c)' },
        ],
      },
    ],
    lib: { gammaVal, halfGammaCoeff, gammaPdf, poissonTailGe },
    generate: genHazardRate,
  });

  // ====================================================================================================
  // 2) gamma-basic (5.7) — Γ(α) values, E/Var/PDF, and recovering (α, λ) from E and Var
  // ====================================================================================================
  function gammaSvg(alpha, lam, segs, caption, note) {
    const mean = alpha / lam;
    const sd = Math.sqrt(alpha) / lam;
    const xmax = Math.max(mean + 4 * sd, 4 / lam);
    return svgCurve((x) => gammaPdf(x, alpha, lam), 0, xmax, segs || [], {
      yLabel: 'f(x)',
      mean,
      ticks: [0, r2(mean), r2(mean + 2 * sd)],
      caption: caption || `Gamma(α = ${alpha}, λ = ${r4(lam)})`,
      subLabel: `E[X] = ${r2(mean)}`,
      note,
    });
  }

  function genGammaBasic(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    const kind = want || rng.pick(['gamma-fn', 'moments', 'inverse']);

    if (kind === 'gamma-fn') {
      const nInt = rng.pick([3, 4, 5, 6, 7]);
      const gInt = F(fact(nInt - 1));
      const kHalf = rng.pick([3, 5, 7]); // Γ(3/2), Γ(5/2), Γ(7/2)
      const cHalf = halfGammaCoeff(kHalf);
      const valHalf = r4(cHalf.toNumber() * Math.sqrt(Math.PI));
      const aRatio = rng.pick([2, 3, 4, 5]);
      // Γ(a + 2) / Γ(a) = a(a + 1)
      const ratioVal = F(aRatio * (aRatio + 1));
      return {
        title: 'Gamma · the Γ(α) function and its recursion',
        statement: `<p>For the gamma function <b>Γ(α) = ∫<sub>0</sub><sup>∞</sup> e<sup>−y</sup> y<sup>α−1</sup> dy</b>, we have the recursion <b>Γ(α) = (α − 1)Γ(α − 1)</b>, <b>Γ(n) = (n − 1)!</b> for integers n ≥ 1, and <b>Γ(1/2) = √π ≈ 1.7725</b>.</p>
          <p>Compute (a) <b>Γ(${nInt})</b>, (b) the fraction <b>c</b> in <b>Γ(${kHalf}/2) = c·√π</b> and its numerical value, and (c) the ratio <b>Γ(${aRatio + 2}) / Γ(${aRatio})</b>.</p>
          <p class="note">Not in the lecture notes (Ross 5.6.1).</p>`,
        steps: [
          numStep({
            prompt: `<b>Integer Γ(${nInt}).</b> Using Γ(n) = (n − 1)!, what is <b>Γ(${nInt})</b>?`,
            fields: [{ label: `Γ(${nInt})`, answer: gInt }],
            hint: `Γ(${nInt}) = (${nInt} − 1)! = ${nInt - 1}! (not ${nInt}!).`,
            explain: `Γ(${nInt}) = ${nInt - 1}! = <b>${gInt.html()}</b>.`,
          }),
          numStep({
            prompt: `<b>Half-integer Γ(${kHalf}/2).</b> Write the rational coefficient <b>c</b> in Γ(${kHalf}/2) = <b>c</b> · √π, and the approximate numerical value.`,
            fields: [
              { label: 'c (coefficient of √π)', answer: cHalf },
              { label: `Γ(${kHalf}/2) numeric`, answer: valHalf, tol: 0.002 },
            ],
            hint: `Apply Γ(α) = (α − 1)Γ(α − 1) repeatedly until you reach Γ(1/2) = √π.`,
            explain: `Γ(${kHalf}/2) = (${cHalf.html()})·√π ⇒ c = <b>${fd(cHalf)}</b>; numerical value ≈ (${cHalf.dec(4)})·1.77245 ≈ <b>${f4(valHalf)}</b>.`,
          }),
          numStep({
            prompt: `<b>Recursion ratio.</b> Compute Γ(${aRatio + 2}) / Γ(${aRatio}).`,
            fields: [{ label: `Γ(${aRatio + 2})/Γ(${aRatio})`, answer: ratioVal }],
            hint: `Γ(a + 2) = (a + 1)·Γ(a + 1) = (a + 1)·a·Γ(a).`,
            explain: `Γ(${aRatio + 2})/Γ(${aRatio}) = (${aRatio + 1})·${aRatio} = <b>${ratioVal.html()}</b>.`,
          }),
        ],
        data: { kind, nInt, gInt, kHalf, cHalf, valHalf, aRatio, ratioVal },
        solution: `Γ(${nInt}) = <b>${gInt.html()}</b>; Γ(${kHalf}/2) = <b>(${cHalf.html()})√π ≈ ${f4(valHalf)}</b>; Γ(${aRatio + 2})/Γ(${aRatio}) = <b>${ratioVal.html()}</b>.`,
      };
    }

    if (kind === 'moments') {
      // α integer (2..5) or half-integer (1/2, 3/2, 5/2); λ a clean fraction or integer
      const alpha = rng.pick([Q(1), Q(2), Q(3), Q(4), Q(5), Q(3, 2), Q(5, 2)]);
      const lam = rng.pick([Q(1, 4), Q(1, 3), Q(1, 2), Q(1), Q(2), Q(3), Q(4)]);
      const ex = alpha.div(lam);
      const vr = alpha.div(lam.mul(lam));
      const ex2 = vr.add(ex.mul(ex));
      const v0 = gammaSvg(alpha.toNumber(), lam.toNumber(), [], `Gamma(α = ${pf(alpha)}, λ = ${pf(lam)})`, `E[X] = ${pf(ex)}`);

      const steps = [
        numStep({
          prompt: `<b>Expected value and variance.</b> For X ~ Gamma(α = ${pf(alpha)}, λ = ${pf(lam)}) (Ross rate parametrization), compute <b>E[X]</b> and <b>Var(X)</b>.`,
          fields: [
            { label: 'E[X]', answer: ex },
            { label: 'Var(X)', answer: vr },
          ],
          hint: `E[X] = α / λ,  Var(X) = α / λ² (λ is the rate parameter!).`,
          explain: `E[X] = (${pf(alpha)}) / (${pf(lam)}) = <b>${fd(ex)}</b>; Var(X) = (${pf(alpha)}) / (${pf(lam)})<sup>2</sup> = <b>${fd(vr)}</b>.`,
          viz: v0,
        }),
        numStep({
          prompt: `<b>Second moment.</b> Compute E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup> = α(α + 1)/λ<sup>2</sup>.`,
          fields: [{ label: 'E[X²]', answer: ex2 }],
          hint: `E[X²] = (${vr.html()}) + (${ex.html()})².`,
          explain: `E[X<sup>2</sup>] = ${vr.html()} + (${ex.html()})<sup>2</sup> = <b>${fd(ex2)}</b>.`,
        }),
      ];

      let pdfConst = null;
      if (alpha.isInt()) {
        const aInt = Number(alpha.n);
        // λ^α / Γ(α) = λ^aInt / (aInt - 1)!
        let lamPow = ONE;
        for (let i = 0; i < aInt; i++) lamPow = lamPow.mul(lam);
        pdfConst = lamPow.div(fact(aInt - 1));
        steps.push(
          numStep({
            prompt: `<b>PDF normalizing constant.</b> When the density is written as f(x) = <b>c</b> · x<sup>${aInt - 1}</sup> e<sup>−${pf(lam)}x</sup> (x ≥ 0), what is <b>c = λ<sup>α</sup> / Γ(α)</b>?`,
            fields: [{ label: 'c', answer: pdfConst }],
            hint: `Γ(${aInt}) = ${aInt - 1}! = ${fact(aInt - 1)}; c = (${pf(lam)})^${aInt} / ${fact(aInt - 1)}.`,
            explain: `c = (${pf(lam)})<sup>${aInt}</sup> / Γ(${aInt}) = (${lamPow.html()}) / ${fact(aInt - 1)} = <b>${fd(pdfConst)}</b>.`,
          })
        );
      } else {
        steps.push(
          choiceStep(
            {
              prompt: `<b>Special-case check.</b> Which of the following is true for the Gamma(α, λ) distribution?`,
              explain: `When α = 1, Gamma(1, λ) = Exponential(λ); when α = n/2 and λ = 1/2, Gamma(n/2, 1/2) is the chi-squared distribution χ<sup>2</sup><sub>n</sub>.`,
            },
            'α = 1 gives Exponential(λ); α = n/2 and λ = 1/2 give the chi-squared χ²ₙ distribution',
            [
              'λ = 1 gives Exponential(α)',
              'α = n and λ = 1/2 give the chi-squared χ²ₙ distribution',
              'The Gamma distribution is defined only for integer α values',
            ]
          )
        );
      }

      return {
        title: `Gamma(${pf(alpha)}, ${pf(lam)}) · E[X], Var(X) and PDF`,
        statement: `<p>Let X ~ <b>Gamma(α = ${pf(alpha)}, λ = ${pf(lam)})</b> (Ross rate parametrization: f(x) = [λ<sup>α</sup>/Γ(α)] x<sup>α−1</sup> e<sup>−λx</sup>, x ≥ 0).</p>
          <p>Compute E[X], Var(X), E[X<sup>2</sup>]${pdfConst ? ', and the PDF constant c' : ''}. <span class="muted">(exact fraction or 4 decimals)</span></p>
          <p class="note">Not in the lecture notes (Ross 5.6.1).</p>`,
        viz: v0,
        steps,
        data: { kind, alpha, lam, ex, vr, ex2, pdfConst },
        solution: `E[X] = <b>${fd(ex)}</b>, Var(X) = <b>${fd(vr)}</b>, E[X<sup>2</sup>] = <b>${fd(ex2)}</b>${pdfConst ? `, c = <b>${fd(pdfConst)}</b>` : ''}.`,
      };
    }

    // kind === 'inverse': recover (α, λ) from E[X] and Var(X)
    const alphaInt = rng.pick([2, 3, 4, 5]);
    const alpha = F(alphaInt);
    const lam = rng.pick([Q(1, 4), Q(1, 3), Q(1, 2), Q(1), Q(2), Q(3)]);
    const ex = alpha.div(lam);
    const vr = alpha.div(lam.mul(lam));
    const ex2 = vr.add(ex.mul(ex));
    let lamPow = ONE;
    for (let i = 0; i < alphaInt; i++) lamPow = lamPow.mul(lam);
    const pdfConst = lamPow.div(fact(alphaInt - 1));
    const v0 = gammaSvg(alphaInt, lam.toNumber(), [], `Gamma(α = ${alphaInt}, λ = ${pf(lam)})`, `E=${pf(ex)}, Var=${pf(vr)}`);

    return {
      title: 'Gamma · Finding the parameters (α, λ) from E[X] and Var(X)',
      statement: `<p>For X ~ <b>Gamma(α, λ)</b> (Ross rate parametrization), the expected value is <b>E[X] = ${pf(ex)}</b> and the variance is <b>Var(X) = ${pf(vr)}</b>.</p>
        <p>First find the parameters <b>λ</b> and <b>α</b>; then compute E[X<sup>2</sup>] and the PDF normalizing constant c = λ<sup>α</sup>/Γ(α).</p>
        <p class="note">Not in the lecture notes (Ross 5.6.1).</p>`,
      steps: [
        numStep({
          prompt: `<b>Recover the parameters.</b> From E[X] = α/λ = ${pf(ex)} and Var(X) = α/λ<sup>2</sup> = ${pf(vr)}, find <b>λ</b> and <b>α</b>.`,
          fields: [
            { label: 'λ', answer: lam },
            { label: 'α', answer: alpha },
          ],
          hint: `E[X] / Var(X) = (α/λ) / (α/λ²) = λ; then α = λ · E[X].`,
          explain: `λ = E[X]/Var(X) = (${pf(ex)}) / (${pf(vr)}) = <b>${fd(lam)}</b>;<br>α = λ·E[X] = (${fd(lam)})·(${pf(ex)}) = <b>${alpha.html()}</b>.`,
          viz: v0,
        }),
        numStep({
          prompt: `<b>E[X<sup>2</sup>] and the PDF constant c.</b> Compute E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup> and c = λ<sup>α</sup>/Γ(α).`,
          fields: [
            { label: 'E[X²]', answer: ex2 },
            { label: 'c = λ^α / Γ(α)', answer: pdfConst },
          ],
          hint: `Γ(${alphaInt}) = ${alphaInt - 1}! = ${fact(alphaInt - 1)}.`,
          explain: `E[X<sup>2</sup>] = ${vr.html()} + (${ex.html()})<sup>2</sup> = <b>${fd(ex2)}</b>; c = (${pf(lam)})<sup>${alphaInt}</sup> / ${fact(alphaInt - 1)} = <b>${fd(pdfConst)}</b>.`,
          viz: v0,
        }),
      ],
      data: { kind, alpha, lam, ex, vr, ex2, pdfConst },
      solution: `λ = <b>${fd(lam)}</b>, α = <b>${alpha.html()}</b>, E[X<sup>2</sup>] = <b>${fd(ex2)}</b>, c = <b>${fd(pdfConst)}</b>.`,
    };
  }

  reg({
    id: 'gamma-basic',
    topic: '5.7',
    title: 'Gamma distribution · Γ(α), E[X], Var(X) and parameter recovery',
    description: 'Integer and half-integer Γ(α) values; expected value, variance and PDF constant of Gamma(α, λ); recovering (α, λ) from E[X] and Var(X).',
    options: [
      {
        key: 'scenario',
        label: 'Scenario',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'gamma-fn', label: 'Γ(α) function values' },
          { value: 'moments', label: 'E[X], Var(X) and PDF' },
          { value: 'inverse', label: 'Find (α, λ) from E and Var' },
        ],
      },
    ],
    lib: { gammaVal, halfGammaCoeff, gammaPdf },
    generate: genGammaBasic,
  });

  // ====================================================================================================
  // 3) gamma-poisson (5.7) — P(T_n ≤ t) via a Poisson sum, for integer α = n ≤ 4
  // ====================================================================================================
  const STORIES = [
    { item: 'failure', unit: 'hour', ctx: 'Failures at a server' },
    { item: 'customer', unit: 'hour', ctx: 'Customers at a service counter' },
    { item: 'call', unit: 'minute', ctx: 'Calls to a support line' },
    { item: 'order', unit: 'hour', ctx: 'Rush orders at a warehouse' },
  ];

  function genGammaPoisson(rng, opts) {
    opts = opts || {};
    const nOpt = opts.n && opts.n !== 'mix' ? Number(opts.n) : null;
    const n = nOpt || rng.pick([2, 3, 4]);
    const story = rng.pick(STORIES);
    const ord = ['', '', '2nd', '3rd', '4th'][n];
    // Clean λ and t choices → clean μ = λt ∈ {1, 1.5, 2, 2.5, 3, 4}
    const pairs = [
      { lam: Q(2), t: Q(1) },      // μ = 2
      { lam: Q(3), t: Q(1) },      // μ = 3
      { lam: Q(1, 2), t: Q(2) },   // μ = 1
      { lam: Q(1, 2), t: Q(4) },   // μ = 2
      { lam: Q(1, 2), t: Q(3) },   // μ = 1.5
      { lam: Q(1, 5), t: Q(15) },  // μ = 3
      { lam: Q(1, 4), t: Q(8) },   // μ = 2
      { lam: Q(2), t: Q(3, 2) },   // μ = 3
      { lam: Q(4), t: Q(1, 2) },   // μ = 2
      { lam: Q(1), t: Q(2) },      // μ = 2
      { lam: Q(1), t: Q(3) },      // μ = 3
      { lam: Q(2), t: Q(2) },      // μ = 4
    ];
    const sp = rng.pick(pairs);
    const { lam, t } = sp;
    const mu = lam.mul(t);
    const ex = F(n).div(lam);
    const vr = F(n).div(lam.mul(lam));

    // Exact fraction S = Σ_{j=0}^{n-1} μ^j / j!
    let polySum = F(0);
    let muPow = ONE;
    const termStrs = [];
    for (let j = 0; j < n; j++) {
      if (j > 0) muPow = muPow.mul(mu);
      const term = muPow.div(fact(j));
      polySum = polySum.add(term);
      termStrs.push(j === 0 ? '1' : j === 1 ? pf(mu) : `${pf(mu)}<sup>${j}</sup>/${j}!`);
    }
    const res = poissonTailGe(n, mu.toNumber());
    const pGt = r4(res.pGt);
    const pLe = r4(res.pLe);

    const v0 = gammaSvg(n, lam.toNumber(), [[0, t.toNumber()]], `T${n} ~ Gamma(${n}, ${pf(lam)}) · P(T${n} ≤ ${pf(t)})`, `≈ ${f4(pLe)}`);
    const vGt = gammaSvg(n, lam.toNumber(), [[t.toNumber(), Math.max(ex.toNumber() + 4 * Math.sqrt(vr.toNumber()), t.toNumber() + 2)]], `P(T${n} > ${pf(t)}) = (${pf(polySum)})e^(−${pf(mu)})`, `≈ ${f4(pGt)}`);

    return {
      title: `Gamma(${n}, ${pf(lam)}) · P(T${n} ≤ ${pf(t)}) via a Poisson sum`,
      statement: `<p>${story.ctx} arrive as a <b>Poisson process</b> at an average rate of <b>λ = ${pf(lam)}</b> per ${story.unit}. The inter-arrival times are independent Exponential(${pf(lam)}), so the total time until the <b>${ord} ${story.item}</b> arrives is <b>T<sub>${n}</sub> ~ Gamma(n = ${n}, λ = ${pf(lam)})</b>.</p>
        <p>(a) Find E[T<sub>${n}</sub>] and Var(T<sub>${n}</sub>).<br>(b) Using a Poisson sum, compute the probability <b>P(T<sub>${n}</sub> ≤ ${pf(t)})</b> that the ${ord} ${story.item} occurs within the first <b>t = ${pf(t)} ${story.unit}</b>.</p>
        <p class="note">Not in the lecture notes (Ross 5.6.1 · P(T<sub>n</sub> ≤ t) = P(N(t) ≥ n)).</p>`,
      viz: v0,
      steps: [
        numStep({
          prompt: `<b>Mean and variance.</b> For T<sub>${n}</sub> ~ Gamma(${n}, ${pf(lam)}), compute <b>E[T<sub>${n}</sub>]</b> and <b>Var(T<sub>${n}</sub>)</b>.`,
          fields: [
            { label: `E[T_${n}]`, answer: ex },
            { label: `Var(T_${n})`, answer: vr },
          ],
          hint: `E[T_n] = n / λ,  Var(T_n) = n / λ².`,
          explain: `E[T<sub>${n}</sub>] = ${n} / (${pf(lam)}) = <b>${fd(ex)}</b> ${story.unit}; Var(T<sub>${n}</sub>) = ${n} / (${pf(lam)})<sup>2</sup> = <b>${fd(vr)}</b> ${story.unit}<sup>2</sup>.`,
        }),
        choiceStep(
          {
            prompt: `<b>Poisson equivalence.</b> Let N(${pf(t)}) ~ Poisson(λt) be the number of events in [0, ${pf(t)}]. Which event is exactly the same as <b>{T<sub>${n}</sub> ≤ ${pf(t)}}</b>?`,
            explain: `The ${ord} event occurring at or before time t = ${pf(t)} is equivalent to at least <b>${n}</b> events occurring in [0, ${pf(t)}]: <b>{T<sub>${n}</sub> ≤ ${pf(t)}} ⇔ {N(${pf(t)}) ≥ ${n}}</b>.`,
          },
          `N(${pf(t)}) ≥ ${n}  (complement: N(${pf(t)}) ≤ ${n - 1})`,
          [
            `N(${pf(t)}) = ${n}  (exactly ${n} events)`,
            `N(${pf(t)}) ≤ ${n}  (at most ${n} events)`,
            `N(${pf(t)}) ≥ ${n + 1}  (complement: N(${pf(t)}) ≤ ${n})`,
          ]
        ),
        numStep({
          prompt: `<b>Poisson parameter and polynomial sum.</b> Compute μ = λt and <b>S = ∑<sub>j=0</sub><sup>${n - 1}</sup> μ<sup>j</sup>/j!</b>, which appears in P(T<sub>${n}</sub> &gt; ${pf(t)}) = e<sup>−μ</sup> · <b>S</b>. <span class="muted">(exact fraction or decimal)</span>`,
          fields: [
            { label: 'μ = λt', answer: mu },
            { label: `S (j=0..${n - 1})`, answer: polySum },
          ],
          hint: `μ = (${pf(lam)})·(${pf(t)}); S = ${termStrs.join(' + ')} (note: the upper limit is n − 1 = ${n - 1}!).`,
          explain: `μ = <b>${fd(mu)}</b>; S = ${termStrs.join(' + ')} = <b>${fd(polySum)}</b>.`,
          viz: vGt,
        }),
        numStep({
          prompt: `<b>Probabilities.</b> Compute P(T<sub>${n}</sub> &gt; ${pf(t)}) = S·e<sup>−μ</sup> and P(T<sub>${n}</sub> ≤ ${pf(t)}) = 1 − S·e<sup>−μ</sup> to 4 decimal places.`,
          fields: [
            { label: `P(T_${n} > ${pf(t)})`, answer: pGt, tol: 0.001 },
            { label: `P(T_${n} ≤ ${pf(t)})`, answer: pLe, tol: 0.001 },
          ],
          hint: `S = ${pf(polySum)}, e^(−${pf(mu)}) ≈ ${f4(Math.exp(-mu.toNumber()))}.`,
          explain: `P(T<sub>${n}</sub> &gt; ${pf(t)}) = (${pf(polySum)})·e<sup>−${pf(mu)}</sup> ≈ <b>${f4(pGt)}</b>;<br>P(T<sub>${n}</sub> ≤ ${pf(t)}) = 1 − (${pf(polySum)})·e<sup>−${pf(mu)}</sup> ≈ <b>${f4(pLe)}</b>.`,
          viz: v0,
        }),
      ],
      data: { n, lam, t, mu, ex, vr, polySum, pGt, pLe },
      solution: `E[T<sub>${n}</sub>] = ${fd(ex)}, Var(T<sub>${n}</sub>) = ${fd(vr)}; μ = ${pf(mu)}, S = ${fd(polySum)}; P(T<sub>${n}</sub> &gt; ${pf(t)}) ≈ <b>${f4(pGt)}</b>, P(T<sub>${n}</sub> ≤ ${pf(t)}) ≈ <b>${f4(pLe)}</b>.`,
    };
  }

  reg({
    id: 'gamma-poisson',
    topic: '5.7',
    title: 'Gamma(n, λ) · P(Tₙ ≤ t) via a Poisson sum',
    description: 'For integer α = n ≤ 4 (sum of n independent Exp(λ)): E[Tₙ], Var(Tₙ) and P(Tₙ ≤ t) = 1 − Σ_{j<n} e⁻λᵗ(λt)ʲ/j!.',
    options: [
      {
        key: 'n',
        label: 'Event index (n = α)',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed (n = 2, 3, 4)' },
          { value: '2', label: 'n = 2' },
          { value: '3', label: 'n = 3' },
          { value: '4', label: 'n = 4' },
        ],
      },
    ],
    lib: { poissonTailGe },
    generate: genGammaPoisson,
  });
})();
