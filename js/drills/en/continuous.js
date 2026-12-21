/* English translation of ../continuous.js — keep logic in sync */
/* Chapter 5 · Continuous Random Variables — Drill Generators (5.1 – 5.5)
   Source: Week 8 p.54–106; Week 9 p.50–85; Week 10 p.1–2, 41–90.
   Six registered generators:
     1. 'cont-pdf'           (5.1) — Polynomial PDF: find c, P(a<X<b), E[X], Var(X) (exact fraction PT.F)
     2. 'uniform-dist'       (5.2) — Uniform(α,β): probabilities, E/Var, conditional bus waiting, E/Var → (α,β)
     3. 'normal-forward'     (5.3) — Normal standardization and Ross Table 5.1 (forward)
     4. 'normal-reverse'     (5.3) — Inverse normal lookup (percentile → z → x = μ + zσ)
     5. 'binom-normal-approx'(5.4) — Normal approximation to Binomial with continuity correction (±0.5)
     6. 'exponential-dist'   (5.5) — Exponential distribution: P(X>a), interval, memoryless property, Poisson interarrival

   Ross Table 5.1 (Week 9 p.61, z = 0.00 .. 3.49, 350 values) is embedded verbatim and verified
   against erf (PT.zTable). All visuals are pure inline SVG (theme-aware via CSS variables). */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Frac = PT.Frac;
  const ONE = F(1);

  function reg(d) {
    PT.registerDrill(d);
  }

  // ------------------------------------------------------------------ Ross Table 5.1 (Week 9 p.61) + erf
  // 35 rows (0.0 .. 3.4) × 10 cols (.00 .. .09); each entry is integer Φ(z) × 10000
  const Z_TABLE_RAW = [
    [5000, 5040, 5080, 5120, 5160, 5199, 5239, 5279, 5319, 5359], // 0.0
    [5398, 5438, 5478, 5517, 5557, 5596, 5636, 5675, 5714, 5753], // 0.1
    [5793, 5832, 5871, 5910, 5948, 5987, 6026, 6064, 6103, 6141], // 0.2
    [6179, 6217, 6255, 6293, 6331, 6368, 6406, 6443, 6480, 6517], // 0.3
    [6554, 6591, 6628, 6664, 6700, 6736, 6772, 6808, 6844, 6879], // 0.4
    [6915, 6950, 6985, 7019, 7054, 7088, 7123, 7157, 7190, 7224], // 0.5
    [7257, 7291, 7324, 7357, 7389, 7422, 7454, 7486, 7517, 7549], // 0.6
    [7580, 7611, 7642, 7673, 7704, 7734, 7764, 7794, 7823, 7852], // 0.7
    [7881, 7910, 7939, 7967, 7995, 8023, 8051, 8078, 8106, 8133], // 0.8
    [8159, 8186, 8212, 8238, 8264, 8289, 8315, 8340, 8365, 8389], // 0.9
    [8413, 8438, 8461, 8485, 8508, 8531, 8554, 8577, 8599, 8621], // 1.0
    [8643, 8665, 8686, 8708, 8729, 8749, 8770, 8790, 8810, 8830], // 1.1
    [8849, 8869, 8888, 8907, 8925, 8944, 8962, 8980, 8997, 9015], // 1.2
    [9032, 9049, 9066, 9082, 9099, 9115, 9131, 9147, 9162, 9177], // 1.3
    [9192, 9207, 9222, 9236, 9251, 9265, 9279, 9292, 9306, 9319], // 1.4
    [9332, 9345, 9357, 9370, 9382, 9394, 9406, 9418, 9429, 9441], // 1.5
    [9452, 9463, 9474, 9484, 9495, 9505, 9515, 9525, 9535, 9545], // 1.6
    [9554, 9564, 9573, 9582, 9591, 9599, 9608, 9616, 9625, 9633], // 1.7
    [9641, 9649, 9656, 9664, 9671, 9678, 9686, 9693, 9699, 9706], // 1.8
    [9713, 9719, 9726, 9732, 9738, 9744, 9750, 9756, 9761, 9767], // 1.9
    [9772, 9778, 9783, 9788, 9793, 9798, 9803, 9808, 9812, 9817], // 2.0
    [9821, 9826, 9830, 9834, 9838, 9842, 9846, 9850, 9854, 9857], // 2.1
    [9861, 9864, 9868, 9871, 9875, 9878, 9881, 9884, 9887, 9890], // 2.2
    [9893, 9896, 9898, 9901, 9904, 9906, 9909, 9911, 9913, 9916], // 2.3
    [9918, 9920, 9922, 9925, 9927, 9929, 9931, 9932, 9934, 9936], // 2.4
    [9938, 9940, 9941, 9943, 9945, 9946, 9948, 9949, 9951, 9952], // 2.5
    [9953, 9955, 9956, 9957, 9959, 9960, 9961, 9962, 9963, 9964], // 2.6
    [9965, 9966, 9967, 9968, 9969, 9970, 9971, 9972, 9973, 9974], // 2.7
    [9974, 9975, 9976, 9977, 9977, 9978, 9979, 9979, 9980, 9981], // 2.8
    [9981, 9982, 9982, 9983, 9984, 9984, 9985, 9985, 9986, 9986], // 2.9
    [9987, 9987, 9987, 9988, 9988, 9989, 9989, 9989, 9990, 9990], // 3.0
    [9990, 9991, 9991, 9991, 9992, 9992, 9992, 9992, 9993, 9993], // 3.1
    [9993, 9993, 9994, 9994, 9994, 9994, 9994, 9995, 9995, 9995], // 3.2
    [9995, 9995, 9995, 9996, 9996, 9996, 9996, 9996, 9996, 9997], // 3.3
    [9997, 9997, 9997, 9997, 9997, 9997, 9997, 9997, 9997, 9998], // 3.4
  ];

  // Abramowitz & Stegun 7.1.26 (max error < 1.5e-7)
  function erf(x) {
    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
    return sign * y;
  }
  const phiExact = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  const pdfStd = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

  // Ross Table 5.1 lookup: round z to 2 decimals, use 1 − Φ(|z|) when negative
  function phiTable(z) {
    const zr = Math.round(z * 100) / 100;
    if (zr < 0) return Math.round((1 - phiTable(-zr)) * 10000) / 10000;
    const idx = Math.round(zr * 100);
    if (idx >= 350) return Math.round(phiExact(zr) * 10000) / 10000;
    const r = Math.floor(idx / 10);
    const c = idx % 10;
    return Z_TABLE_RAW[r][c] / 10000;
  }

  // Inverse Table 5.1 lookup: nearest 2-decimal z for left area p ∈ (0.0002, 0.9998)
  function invPhiTable(p) {
    if (p === 0.5) return 0;
    if (p < 0.5) return -invPhiTable(1 - p);
    let bestZ = 0, bestDiff = 1;
    for (let r = 0; r < 35; r++) {
      for (let c = 0; c < 10; c++) {
        const v = Z_TABLE_RAW[r][c] / 10000;
        const d = Math.abs(v - p);
        if (d < bestDiff - 1e-12) {
          bestDiff = d;
          bestZ = (r * 10 + c) / 100;
        }
      }
    }
    return bestZ;
  }

  // Verify all 350 values against erf on load
  for (let r = 0; r < 35; r++) {
    for (let c = 0; c < 10; c++) {
      const z = (r * 10 + c) / 100;
      const expected = Math.round(phiExact(z) * 10000);
      if (Z_TABLE_RAW[r][c] !== expected) {
        throw new Error(`Z_TABLE mismatch at z=${z.toFixed(2)}: table=${Z_TABLE_RAW[r][c]} vs erf=${expected}`);
      }
    }
  }
  PT.zTable = { raw: Z_TABLE_RAW, erf, phiExact, phiTable, invPhiTable, pdfStd };

  // ------------------------------------------------------------------ helpers
  const r2 = (x) => Math.round(x * 100) / 100;
  const r4 = (x) => Math.round(x * 10000) / 10000;
  const f2 = (x) => Number(x).toFixed(2);
  const f4 = (x) => Number(x).toFixed(4);
  const sgn = (x) => (x < 0 ? `−${Math.abs(x)}` : String(x));
  function pf(x) {
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const fd = (x) => (x.isInt() ? x.html() : `${x.html()} ≈ ${x.dec(4)}`);
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) =>
    Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);

  // ------------------------------------------------------------------ inline SVG renderers
  // General continuous PDF plot (curve + shaded area)
  function svgPdf(fn, xmin, xmax, shadeA, shadeB, o) {
    o = o || {};
    const W = 380, H = 175, L = 36, R = 14, T = 18, B = 32;
    const N = 120;
    let ymax = 0;
    const xs = [], ys = [];
    for (let i = 0; i <= N; i++) {
      const x = xmin + ((xmax - xmin) * i) / N;
      const y = fn(x);
      xs.push(x); ys.push(y);
      if (y > ymax) ymax = y;
    }
    ymax = (ymax || 1) * 1.18;
    const X = (v) => L + ((v - xmin) / (xmax - xmin)) * (W - L - R);
    const Y = (v) => H - B - (v / ymax) * (H - T - B);
    const curvePts = xs.map((x, i) => `${X(x).toFixed(1)},${Y(ys[i]).toFixed(1)}`).join(' ');

    // shaded regions (single [a,b] or array [[a1,b1], ...])
    const segs = Array.isArray(shadeA) ? shadeA : (shadeA != null && shadeB != null ? [[shadeA, shadeB]] : []);
    let shade = '';
    segs.forEach(([sa, sb]) => {
      const a = Math.max(xmin, sa), b = Math.min(xmax, sb);
      if (b <= a) return;
      const pts = [`${X(a).toFixed(1)},${Y(0).toFixed(1)}`];
      const M = 60;
      for (let i = 0; i <= M; i++) {
        const x = a + ((b - a) * i) / M;
        pts.push(`${X(x).toFixed(1)},${Y(fn(x)).toFixed(1)}`);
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
    // boundary lines
    segs.forEach(([sa, sb]) => {
      [sa, sb].forEach((v) => {
        if (v > xmin + 1e-9 && v < xmax - 1e-9) {
          g += `<line x1="${X(v).toFixed(1)}" y1="${Y(0)}" x2="${X(v).toFixed(1)}" y2="${Y(fn(v)).toFixed(1)}" stroke="var(--good)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
        }
      });
    });
    if (o.mean != null) {
      g += `<line x1="${X(o.mean).toFixed(1)}" y1="${T}" x2="${X(o.mean).toFixed(1)}" y2="${Y(0)}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>`;
    }
    ticks.forEach((v) => {
      const lbl = o.tickFmt ? o.tickFmt(v) : (Number.isInteger(v) ? String(v) : Number(v).toFixed(2).replace(/\.?0+$/, ''));
      g += `<line x1="${X(v).toFixed(1)}" y1="${Y(0)}" x2="${X(v).toFixed(1)}" y2="${Y(0) + 4}" stroke="var(--ink)"/>`;
      g += `<text x="${X(v).toFixed(1)}" y="${Y(0) + 16}" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-family="var(--mono)">${lbl}</text>`;
    });
    if (o.subLabel) {
      g += `<text x="${W / 2}" y="${H - 3}" text-anchor="middle" fill="var(--muted)" font-size="10.5">${o.subLabel}</text>`;
    }
    g += `<text x="${L - 5}" y="${T + 6}" text-anchor="end" fill="var(--muted)" font-size="10">f(x)</text>`;
    if (o.note) g += `<text x="${W - R}" y="${T + 8}" text-anchor="end" fill="var(--good)" font-size="11" font-weight="700" font-family="var(--mono)">${o.note}</text>`;
    g += `</svg>`;
    return { type: 'html', html: `${o.caption ? `<div class="viz-cap">${o.caption}</div>` : ''}${g}` };
  }

  // Relevant rows of Table 5.1 (mini table viz)
  function zTableSnippet(zs, highlight) {
    const rowsSet = new Set();
    const targets = zs.map((z) => {
      const az = Math.min(3.49, Math.max(0, Math.abs(Math.round(z * 100) / 100)));
      const idx = Math.round(az * 100);
      const r = Math.floor(idx / 10), c = idx % 10;
      if (r > 0) rowsSet.add(r - 1);
      rowsSet.add(r);
      if (r < 34) rowsSet.add(r + 1);
      return { r, c };
    });
    const rows = [...rowsSet].sort((a, b) => a - b).slice(0, 6);
    const cols = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const cells = rows.map((r) => cols.map((c) => '.' + String(Z_TABLE_RAW[r][c]).padStart(4, '0')));
    const cls = rows.map((r) =>
      cols.map((c) => (highlight && targets.some((t) => t.r === r && t.c === c) ? 'hl' : ''))
    );
    return {
      type: 'matrix',
      caption: 'Table 5.1 (Ross) · Φ(z) = P(Z ≤ z) relevant rows',
      corner: 'z',
      rowLabels: rows.map((r) => (r / 10).toFixed(1)),
      colLabels: cols.map((c) => '.0' + c),
      cells,
      cls,
    };
  }

  // ====================================================================================================
  // 1) cont-pdf (5.1) — Polynomial PDF: find c, P(a < X < b), E[X], Var(X)  [exact fraction]
  // ====================================================================================================
  // Polynomial p(x) = a0 + a1*x + a2*x^2 (Frac coefficients); exact integrals over [lo, hi]
  function polyPowInt(k, lo, hi) {
    const a = F(lo), b = F(hi);
    let pa = ONE, pb = ONE;
    for (let i = 0; i <= k; i++) { pa = pa.mul(a); pb = pb.mul(b); }
    return pb.sub(pa).div(k + 1);
  }
  function polyInt(coeffs, lo, hi, xPow) {
    xPow = xPow || 0;
    return coeffs.reduce((s, c, k) => s.add(F(c).mul(polyPowInt(k + xPow, lo, hi))), F(0));
  }
  function solvePolyPdf(coeffs, lo, hi, qa, qb, linA, linB) {
    const rawArea = polyInt(coeffs, lo, hi, 0);
    const c = ONE.div(rawArea);
    const scaled = coeffs.map((k) => F(k).mul(c));
    const prob = polyInt(scaled, qa, qb, 0);
    const ex = polyInt(scaled, lo, hi, 1);
    const ex2 = polyInt(scaled, lo, hi, 2);
    const vr = ex2.sub(ex.mul(ex));
    // Independent numerical check (Simpson with 200 subintervals)
    const evalF = (x) => scaled.reduce((s, ck, k) => s + ck.toNumber() * Math.pow(x, k), 0);
    const simpson = (fn, a, b) => {
      const M = 200, h = (b - a) / M;
      let sum = fn(a) + fn(b);
      for (let i = 1; i < M; i++) sum += (i % 2 ? 4 : 2) * fn(a + i * h);
      return (sum * h) / 3;
    };
    const areaNum = simpson(evalF, lo, hi);
    const probNum = simpson(evalF, qa, qb);
    const exNum = simpson((x) => x * evalF(x), lo, hi);
    const ex2Num = simpson((x) => x * x * evalF(x), lo, hi);
    if (Math.abs(areaNum - 1) > 1e-8 || Math.abs(probNum - prob.toNumber()) > 1e-8 || Math.abs(exNum - ex.toNumber()) > 1e-8 || Math.abs(ex2Num - ex2.toNumber()) > 1e-8) {
      throw new Error('cont-pdf verification error: exact fraction != Simpson');
    }
    const lin = linA != null ? { a: linA, b: linB, eY: ex.mul(linA).add(linB), varY: vr.mul(linA * linA) } : null;
    return { coeffs, lo, hi, qa, qb, rawArea, c, scaled, prob, ex, ex2, vr, evalF, lin };
  }

  function polyText(coeffs) {
    const terms = [];
    for (let k = coeffs.length - 1; k >= 0; k--) {
      const v = coeffs[k];
      if (!v) continue;
      const abs = Math.abs(v);
      const sign = v < 0 ? (terms.length ? ' − ' : '−') : (terms.length ? ' + ' : '');
      const xpart = k === 0 ? '' : k === 1 ? 'x' : `x<sup>${k}</sup>`;
      const num = abs === 1 && k > 0 ? '' : String(abs);
      terms.push(`${sign}${num}${xpart}`);
    }
    return terms.join('') || '0';
  }

  const NOTES_PDF = [
    { key: 'h8_63', coeffs: [0, 4, -2], lo: 0, hi: 2, qa: 1, qb: 2, qText: 'P(X > 1)', src: 'Week 8 p.63–64 (C = 3/8, P(X > 1) = 1/2)', linA: null, linB: null },
    { key: 'h10_78', coeffs: [1, 0, -1], lo: -1, hi: 1, qa: 0, qb: 1, qText: 'P(X > 0)', src: 'Week 10 p.78–79 (c = 3/4)', linA: null, linB: null },
    { key: 'h10_80', coeffs: [0, 0, 1], lo: -1, hi: 2, qa: 0, qb: 1, qText: 'P(0 < X < 1)', src: 'Week 10 p.80–82 (c = 1/3, E[X] = 5/4, Var(X) = 51/80, g(X) = 4X + 3)', linA: 4, linB: 3 },
  ];

  function randomPdf(rng) {
    const templates = [
      () => { const b = rng.pick([1, 2, 3, 4]); return { coeffs: [0, 1], lo: 0, hi: b }; }, // c·x
      () => { const b = rng.pick([1, 2, 3]); return { coeffs: [0, 0, 1], lo: 0, hi: b }; }, // c·x²
      () => { const b = rng.pick([2, 3, 4]); return { coeffs: [b, -1], lo: 0, hi: b }; }, // c(b − x)
      () => { const b = rng.pick([1, 2, 3]); return { coeffs: [0, b, -1], lo: 0, hi: b }; }, // c(bx − x²)
      () => { const a = rng.pick([1, 2]), b = rng.pick([1, 2]); return { coeffs: [a, b], lo: 0, hi: rng.pick([1, 2]) }; }, // c(a + bx)
      () => ({ coeffs: [1, 0, -1], lo: -1, hi: 1 }), // c(1 − x²)
      () => ({ coeffs: [0, 0, 1], lo: -1, hi: rng.pick([1, 2]) }), // c·x² on (-1, hi)
    ];
    for (let tries = 0; tries < 200; tries++) {
      const t = rng.pick(templates)();
      const len = t.hi - t.lo;
      // clean subinterval [qa, qb]
      const grid = [];
      for (let k = t.lo * 2; k <= t.hi * 2; k++) grid.push(k / 2);
      const i1 = rng.int(0, grid.length - 2);
      const i2 = rng.int(i1 + 1, grid.length - 1);
      if (i1 === 0 && i2 === grid.length - 1) continue;
      const qa = grid[i1], qb = grid[i2];
      // nonnegativity check (20 points)
      let nonneg = true;
      for (let j = 0; j <= 20; j++) {
        const x = t.lo + (len * j) / 20;
        const v = t.coeffs.reduce((s, ck, k) => s + ck * Math.pow(x, k), 0);
        if (v < -1e-9) nonneg = false;
      }
      if (!nonneg) continue;
      const R = solvePolyPdf(t.coeffs, t.lo, t.hi, qa, qb, rng.chance(0.45) ? rng.pick([2, 3, 4]) : null, rng.pick([1, 2, 3, 5]));
      if (R.c.d > 60n || R.prob.d > 120n || R.vr.d > 240n) continue;
      const qText = qa === t.lo ? `P(X < ${qb})` : qb === t.hi ? `P(X > ${qa})` : `P(${qa} < X < ${qb})`;
      return Object.assign(R, { qText, src: null });
    }
    throw new Error('could not generate suitable polynomial PDF');
  }

  function genContPdf(rng, opts) {
    opts = opts || {};
    let R;
    if (opts.notes) {
      const spec = rng.pick(NOTES_PDF);
      R = Object.assign(solvePolyPdf(spec.coeffs, spec.lo, spec.hi, spec.qa, spec.qb, spec.linA, spec.linB), {
        qText: spec.qText,
        src: spec.src,
        notesKey: spec.key,
      });
    } else {
      R = randomPdf(rng);
    }
    const pTxt = polyText(R.coeffs);
    const singleTerm = R.coeffs.filter((v) => v !== 0).length === 1;
    const fExpr = singleTerm ? `c·${pTxt}` : `c(${pTxt})`;
    const vBase = svgPdf(R.evalF, R.lo - 0.25, R.hi + 0.25, null, null, {
      ticks: [R.lo, R.hi],
      caption: `f(x) = ${fExpr},  ${R.lo} < x < ${R.hi}`,
    });
    const vShade = svgPdf(R.evalF, R.lo - 0.25, R.hi + 0.25, R.qa, R.qb, {
      ticks: [...new Set([R.lo, R.qa, R.qb, R.hi])].sort((a, b) => a - b),
      note: `${R.qText} = ${pf(R.prob)}`,
      caption: `Shaded area: ${R.qText}`,
    });
    const vMean = svgPdf(R.evalF, R.lo - 0.25, R.hi + 0.25, R.qa, R.qb, {
      ticks: [...new Set([R.lo, R.hi])].sort((a, b) => a - b),
      mean: R.ex.toNumber(),
      note: `E[X] = ${pf(R.ex)}`,
      caption: `Mean line E[X] = ${fd(R.ex)}`,
    });

    const steps = [
      numStep({
        prompt: `<b>Normalizing constant c.</b> Use ∫<sub>${R.lo}</sub><sup>${R.hi}</sup> ${fExpr} dx = 1 to find <b>c</b>. <span class="muted">(exact fraction or 4 decimal places)</span>`,
        fields: [{ label: 'c', answer: R.c }],
        hint: `First compute ∫<sub>${R.lo}</sub><sup>${R.hi}</sup> (${pTxt}) dx, then set c = 1 / (that integral).`,
        explain: `∫<sub>${R.lo}</sub><sup>${R.hi}</sup> (${pTxt}) dx = ${R.rawArea.html()} ⇒ c = 1 / (${R.rawArea.html()}) = <b>${fd(R.c)}</b>.`,
        vizDuring: vBase,
        viz: vBase,
      }),
      numStep({
        prompt: `<b>Interval probability.</b> Compute <b>${R.qText}</b> = ∫<sub>${R.qa}</sub><sup>${R.qb}</sup> f(x) dx. <span class="muted">(exact fraction or 4 decimal places)</span>`,
        fields: [{ label: R.qText, answer: R.prob }],
        hint: `Substitute c = ${R.c.html()} and integrate over [${R.qa}, ${R.qb}] (for a continuous RV, < and ≤ give the same probability).`,
        explain: `${R.qText} = (${R.c.html()}) · ∫<sub>${R.qa}</sub><sup>${R.qb}</sup> (${pTxt}) dx = <b>${fd(R.prob)}</b>.`,
        vizDuring: vBase,
        viz: vShade,
      }),
      numStep({
        prompt: `<b>Expected value.</b> Compute E[X] = ∫<sub>${R.lo}</sub><sup>${R.hi}</sup> x·f(x) dx. <span class="muted">(exact fraction or 4 decimal places)</span>`,
        fields: [{ label: 'E[X]', answer: R.ex }],
        hint: `Multiply f(x) by x and integrate over [${R.lo}, ${R.hi}].`,
        explain: `E[X] = (${R.c.html()}) · ∫<sub>${R.lo}</sub><sup>${R.hi}</sup> x(${pTxt}) dx = <b>${fd(R.ex)}</b>.`,
        vizDuring: vShade,
        viz: vMean,
      }),
      numStep({
        prompt: `<b>Second moment and variance.</b> Compute E[X<sup>2</sup>] = ∫<sub>${R.lo}</sub><sup>${R.hi}</sup> x<sup>2</sup>·f(x) dx and Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup>.`,
        fields: [
          { label: 'E[X²]', answer: R.ex2 },
          { label: 'Var(X)', answer: R.vr },
        ],
        hint: `Var(X) = E[X²] − (E[X])²; (E[X])² = (${R.ex.html()})² = ${R.ex.mul(R.ex).html()}.`,
        explain: `E[X<sup>2</sup>] = <b>${fd(R.ex2)}</b>; Var(X) = ${R.ex2.html()} − (${R.ex.html()})<sup>2</sup> = <b>${fd(R.vr)}</b>.`,
        viz: vMean,
      }),
    ];

    if (R.lin) {
      steps.push(
        numStep({
          prompt: `<b>Linear transformation.</b> Find E[Y] and Var(Y) for Y = ${R.lin.a}X + ${R.lin.b}.`,
          fields: [
            { label: `E[${R.lin.a}X+${R.lin.b}]`, answer: R.lin.eY },
            { label: `Var(${R.lin.a}X+${R.lin.b})`, answer: R.lin.varY },
          ],
          hint: `E[aX+b] = a·E[X] + b and Var(aX+b) = a²·Var(X) (the constant +b does not affect variance!).`,
          explain: `E[${R.lin.a}X + ${R.lin.b}] = ${R.lin.a}·(${R.ex.html()}) + ${R.lin.b} = <b>${fd(R.lin.eY)}</b>;<br>Var(${R.lin.a}X + ${R.lin.b}) = ${R.lin.a}<sup>2</sup>·(${R.vr.html()}) = ${R.lin.a * R.lin.a}·(${R.vr.html()}) = <b>${fd(R.lin.varY)}</b>.`,
        })
      );
    }

    return {
      title: 'Polynomial PDF · c, probability, E[X], Var(X)' + (opts.notes ? ' (lecture notes)' : ''),
      statement: `<p>The probability density function (PDF) of a continuous random variable X is:</p>
        <div class="model">f(x) = ${fExpr},    ${R.lo} &lt; x &lt; ${R.hi}   (0 otherwise)</div>
        <p>Find the constant <b>c</b>, the probability <b>${R.qText}</b>, <b>E[X]</b>, and <b>Var(X)</b> in order.${R.lin ? ` The final step asks for E[Y] and Var(Y) where Y = ${R.lin.a}X + ${R.lin.b}.` : ''}</p>
        ${opts.notes && R.src ? `<p class="note">Lecture notes: ${R.src}</p>` : ''}`,
      viz: vBase,
      steps,
      data: { coeffs: R.coeffs, lo: R.lo, hi: R.hi, qa: R.qa, qb: R.qb, c: R.c, prob: R.prob, ex: R.ex, ex2: R.ex2, vr: R.vr, lin: R.lin, notesKey: R.notesKey || null },
      solution: `c = <b>${fd(R.c)}</b>, ${R.qText} = <b>${fd(R.prob)}</b>, E[X] = <b>${fd(R.ex)}</b>, Var(X) = <b>${fd(R.vr)}</b>${R.lin ? `, E[Y] = <b>${fd(R.lin.eY)}</b>, Var(Y) = <b>${fd(R.lin.varY)}</b>` : ''}.`,
    };
  }

  reg({
    id: 'cont-pdf',
    topic: '5.1',
    title: 'Polynomial PDF: find c, P(a < X < b), E[X], Var(X)',
    description: 'For polynomial densities f(x) = c·p(x), compute the normalizing constant c, interval probability, E[X], Var(X), and aX + b transformation (exact fractions).',
    options: [{ key: 'notes', label: 'Use lecture notes examples (Week 8 p.63, Week 10 p.78, Week 10 p.80)', type: 'checkbox', default: false }],
    lib: { polyInt, solvePolyPdf },
    generate: genContPdf,
  });

  // ====================================================================================================
  // 2) uniform-dist (5.2) — Uniform probability, E/Var, conditional bus waiting, E/Var → (α, β)
  // ====================================================================================================
  function unifPdfSvg(a, b, segs, caption, note) {
    const pad = Math.max(1, (b - a) * 0.18);
    const fn = (x) => (x > a && x < b ? 1 / (b - a) : 0);
    const ticks = [...new Set([a, b].concat(segs.flat()))].sort((x, y) => x - y);
    return svgPdf(fn, a - pad, b + pad, segs, null, { ticks, caption, note });
  }

  function genUniform(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    const kind = want || rng.pick(['basic', 'bus', 'inverse']);

    if (kind === 'basic') {
      let a, b, c1, c2, c3;
      if (opts.notes) {
        a = 0; b = 10; c1 = 3; c2 = 6; c3 = 8; // Week 8 p.102–103
      } else {
        a = rng.pick([-4, -2, 0, 0, 2, 4, 5]);
        const len = rng.pick([6, 8, 10, 12, 15, 20]);
        b = a + len;
        c1 = a + rng.int(1, Math.floor(len / 2));
        c2 = a + rng.int(Math.floor(len / 2) + 1, len - 1);
        c3 = Math.min(b - 1, c2 + rng.int(1, Math.max(1, b - c2 - 1)));
        if (c3 <= c1) c3 = Math.min(b - 1, c1 + 2);
      }
      const len = F(b - a);
      const p1 = F(c1 - a).div(len);
      const p2 = F(b - c2).div(len);
      const p3 = F(c3 - c1).div(len);
      const ex = F(a + b).div(2);
      const vr = len.mul(len).div(12);
      const v0 = unifPdfSvg(a, b, [], `Uniform(${a}, ${b}) · f(x) = 1/${b - a}`);
      const v1 = unifPdfSvg(a, b, [[a, c1]], `P(X < ${c1})`, `= ${pf(p1)}`);
      const v3 = unifPdfSvg(a, b, [[c1, c3]], `P(${c1} < X < ${c3})`, `= ${pf(p3)}`);
      return {
        title: `Uniform(${a}, ${b}) · Probabilities, E[X], and Var(X)` + (opts.notes ? ' (lecture notes)' : ''),
        statement: `<p>Given a continuous random variable X ~ Uniform(${a}, ${b}):</p>
          <div class="model">f(x) = 1 / (${b} − ${a < 0 ? `(${a})` : a}) = 1/${b - a},   ${a} &lt; x &lt; ${b}</div>
          <p>Compute the probabilities, expected value, and variance. <span class="muted">(fraction or 4 decimal places)</span></p>
          ${opts.notes ? '<p class="note">Lecture notes: Week 8 p.102–103 (Uniform(0, 10): 3/10, 4/10, 1/2).</p>' : ''}`,
        viz: v0,
        steps: [
          numStep({
            prompt: `<b>One-sided probabilities.</b> Compute P(X &lt; ${c1}) and P(X &gt; ${c2}).`,
            fields: [
              { label: `P(X < ${c1})`, answer: p1 },
              { label: `P(X > ${c2})`, answer: p2 },
            ],
            hint: `For Uniform(α, β), P(X < c) = (c − α)/(β − α) and P(X > d) = (β − d)/(β − α).`,
            explain: `P(X &lt; ${c1}) = (${c1} − ${a})/${b - a} = <b>${fd(p1)}</b>; P(X &gt; ${c2}) = (${b} − ${c2})/${b - a} = <b>${fd(p2)}</b>.`,
            vizDuring: v0,
            viz: v1,
          }),
          numStep({
            prompt: `<b>Interval probability.</b> Compute P(${c1} &lt; X &lt; ${c3}).`,
            fields: [{ label: `P(${c1} < X < ${c3})`, answer: p3 }],
            hint: `Divide the subinterval length by the total length: (${c3} − ${c1}) / (${b} − ${a}).`,
            explain: `P(${c1} &lt; X &lt; ${c3}) = (${c3} − ${c1}) / ${b - a} = <b>${fd(p3)}</b>.`,
            vizDuring: v1,
            viz: v3,
          }),
          numStep({
            prompt: `<b>Expected value and variance.</b> Compute E[X] and Var(X).`,
            fields: [
              { label: 'E[X]', answer: ex },
              { label: 'Var(X)', answer: vr },
            ],
            hint: `E[X] = (α + β)/2 (midpoint), Var(X) = (β − α)² / 12.`,
            explain: `E[X] = (${a} + ${b})/2 = <b>${fd(ex)}</b>; Var(X) = (${b - a})<sup>2</sup> / 12 = <b>${fd(vr)}</b>.`,
            viz: v3,
          }),
        ],
        data: { kind, a, b, c1, c2, c3, p1, p2, p3, ex, vr },
        solution: `P(X &lt; ${c1}) = <b>${fd(p1)}</b>, P(X &gt; ${c2}) = <b>${fd(p2)}</b>, P(${c1} &lt; X &lt; ${c3}) = <b>${fd(p3)}</b>, E[X] = <b>${fd(ex)}</b>, Var(X) = <b>${fd(vr)}</b>.`,
      };
    }

    if (kind === 'bus') {
      let T, t1, tWait, tAdd;
      if (opts.notes) {
        T = 30; t1 = 10; tWait = 15; tAdd = 10; // Week 10 p.83–84
      } else {
        T = rng.pick([20, 24, 30, 40, 60]);
        t1 = rng.pick([Math.floor(T / 4), Math.floor(T / 3), Math.floor(T / 2)]);
        tWait = Math.floor(T / 2);
        tAdd = rng.pick([Math.floor(T / 6), Math.floor(T / 4), Math.floor(T / 3)].filter((v) => v > 0 && tWait + v < T));
      }
      const pA = F(T - t1).div(T);
      const pCond = F(T - (tWait + tAdd)).div(T - tWait);
      const ex = F(T).div(2);
      const vr = F(T * T).div(12);
      const vA = unifPdfSvg(0, T, [[t1, T]], `P(X > ${t1})`, `= ${pf(pA)}`);
      const vB = unifPdfSvg(0, T, [[tWait + tAdd, T]], `Given: X > ${tWait} · Event: X > ${tWait + tAdd}`, `P = ${pf(pCond)}`);
      const endTime = T === 60 ? '11:00' : `10:${String(T).padStart(2, '0')}`;
      return {
        title: 'Uniform · Bus stop and conditional waiting' + (opts.notes ? ' (lecture notes)' : ''),
        statement: `<p>You arrive at a bus stop at 10:00. The bus arrival time X (in minutes past 10:00) is <b>Uniform(0, ${T})</b> (equally likely at any instant between 10:00 and ${endTime}).</p>
          <p>(a) What is the probability that you wait more than ${t1} minutes?<br>(b) If the bus has not arrived in the first ${tWait} minutes, what is the probability that you wait <b>at least ${tAdd} more minutes</b>?</p>
          ${opts.notes ? '<p class="note">Lecture notes: Week 10 p.83–84 (Exercise 3: P(X>10)=2/3, P(X>25|X>15)=1/3).</p>' : ''}`,
        viz: vA,
        steps: [
          numStep({
            prompt: `<b>(a) Unconditional wait.</b> What is P(X &gt; ${t1}) = 1 − F(${t1})?`,
            fields: [{ label: `P(X > ${t1})`, answer: pA }],
            hint: `F(${t1}) = ${t1}/${T}; P(X > ${t1}) = (${T} − ${t1})/${T}.`,
            explain: `P(X &gt; ${t1}) = 1 − ${t1}/${T} = (${T - t1})/${T} = <b>${fd(pA)}</b>.`,
            vizDuring: vA,
            viz: vA,
          }),
          numStep({
            prompt: `<b>(b) Conditional wait.</b> The first ${tWait} minutes have passed (X &gt; ${tWait}). Waiting at least ${tAdd} more minutes means X &gt; ${tWait + tAdd}. What is P(X &gt; ${tWait + tAdd} | X &gt; ${tWait})?`,
            fields: [{ label: `P(X > ${tWait + tAdd} | X > ${tWait})`, answer: pCond }],
            hint: `P(X > ${tWait + tAdd} ∩ X > ${tWait}) / P(X > ${tWait}) = P(X > ${tWait + tAdd}) / P(X > ${tWait}).`,
            explain: `P(X &gt; ${tWait + tAdd}) / P(X &gt; ${tWait}) = (${T - tWait - tAdd}/${T}) / (${T - tWait}/${T}) = ${T - tWait - tAdd}/${T - tWait} = <b>${fd(pCond)}</b>.`,
            vizDuring: vA,
            viz: vB,
          }),
          choiceStep(
            {
              prompt: '<b>Interpretation.</b> What does this tell us about whether the Uniform distribution is memoryless?',
              explain: `Initially, the probability of waiting more than ${tAdd} min was (${T - tAdd})/${T} = ${fd(F(T - tAdd).div(T))}, whereas after waiting ${tWait} min, the probability of waiting ${tAdd} more minutes dropped to ${fd(pCond)}. Uniform is <b>not memoryless</b> — as the upper bound approaches, the remaining wait shrinks!`,
            },
            'The Uniform distribution is not memoryless: as time passes, the probability of waiting an additional duration decreases',
            [
              'The Uniform distribution is memoryless: P(X > t + s | X > t) = P(X > s)',
              'The conditional probability is always larger than the unconditional probability',
            ]
          ),
          numStep({
            prompt: `<b>Mean and variance.</b> For the wait time X ~ Uniform(0, ${T}), what are E[X] and Var(X)?`,
            fields: [
              { label: 'E[X]', answer: ex },
              { label: 'Var(X)', answer: vr },
            ],
            hint: `E[X] = T/2, Var(X) = T²/12.`,
            explain: `E[X] = ${T}/2 = <b>${fd(ex)}</b> min; Var(X) = ${T}<sup>2</sup>/12 = <b>${fd(vr)}</b> min<sup>2</sup>.`,
          }),
        ],
        data: { kind, T, t1, tWait, tAdd, pA, pCond, ex, vr },
        solution: `P(X &gt; ${t1}) = <b>${fd(pA)}</b>; P(X &gt; ${tWait + tAdd} | X &gt; ${tWait}) = <b>${fd(pCond)}</b>; E[X] = <b>${fd(ex)}</b>, Var(X) = <b>${fd(vr)}</b>.`,
      };
    }

    // kind === 'inverse': given E[W] and Var(W) → find (a, b) and P(W < c)
    let a, b, c;
    if (opts.notes) {
      a = -2; b = 4; c = 0; // Week 10 p.1: mean=1, var=3 => (-2, 4), P(W<0)=1/3
    } else {
      const halfL = rng.pick([3, 6, 9]); // b - a = 6, 12, 18 => integer Var = 3, 12, 27
      const mean = rng.int(-3, 5);
      a = mean - halfL;
      b = mean + halfL;
      c = rng.int(a + 1, b - 1);
    }
    const mean = F(a + b).div(2);
    const vr = F((b - a) * (b - a)).div(12);
    const pLt = F(c - a).div(b - a);
    const vSol = unifPdfSvg(a, b, [[a, c]], `Uniform(${a}, ${b}) · P(W < ${c})`, `= ${pf(pLt)}`);
    return {
      title: 'Uniform · Finding the interval from mean and variance' + (opts.notes ? ' (lecture notes)' : ''),
      statement: `<p>W is a <b>Uniform</b> random variable on an interval (a, b) with expected value <b>E[W] = ${mean.html()}</b> and variance <b>Var(W) = ${vr.html()}</b>.</p>
        <p>First find the endpoints a and b, and then compute <b>P(W &lt; ${c})</b>.</p>
        ${opts.notes ? '<p class="note">Lecture notes: Week 10 p.1 (E[W] = 1, Var(W) = 3 ⇒ a = −2, b = 4, P(W < 0) = 1/3).</p>' : ''}`,
      steps: [
        numStep({
          prompt: `<b>Interval sum and length.</b> From E[W] = (a + b)/2 = ${mean.html()} and Var(W) = (b − a)<sup>2</sup>/12 = ${vr.html()}, find <b>a + b</b> and <b>b − a</b> (with b &gt; a).`,
          fields: [
            { label: 'a + b', answer: F(a + b) },
            { label: 'b − a', answer: F(b - a) },
          ],
          hint: `(b − a)² = 12·Var(W) = ${12 * vr.toNumber()} ⇒ b − a = √${12 * vr.toNumber()}.`,
          explain: `a + b = 2·(${mean.html()}) = <b>${a + b}</b>; (b − a)<sup>2</sup> = 12·(${vr.html()}) = ${(b - a) * (b - a)} ⇒ b − a = <b>${b - a}</b>.`,
        }),
        numStep({
          prompt: `<b>Endpoints a and b.</b> Solve the two equations for a and b.`,
          fields: [
            { label: 'a', answer: F(a) },
            { label: 'b', answer: F(b) },
          ],
          hint: `a = [(a+b) − (b−a)] / 2,  b = [(a+b) + (b−a)] / 2.`,
          explain: `a = <b>${a}</b>, b = <b>${b}</b> ⇒ W ~ Uniform(${a}, ${b}).`,
          viz: unifPdfSvg(a, b, [], `Uniform(${a}, ${b})`),
        }),
        numStep({
          prompt: `<b>Probability.</b> For W ~ Uniform(${a}, ${b}), what is <b>P(W &lt; ${c})</b>?`,
          fields: [{ label: `P(W < ${c})`, answer: pLt }],
          hint: `P(W < ${c}) = (${c} − a) / (b − a).`,
          explain: `P(W &lt; ${c}) = (${c} − ${a < 0 ? `(${a})` : a}) / (${b - a}) = ${c - a}/${b - a} = <b>${fd(pLt)}</b>.`,
          viz: vSol,
        }),
      ],
      data: { kind, a, b, c, mean, vr, pLt },
      solution: `a = <b>${a}</b>, b = <b>${b}</b>; P(W &lt; ${c}) = <b>${fd(pLt)}</b>.`,
    };
  }

  reg({
    id: 'uniform-dist',
    topic: '5.2',
    title: 'Uniform distribution · Probabilities, E/Var, and bus waiting',
    description: 'Interval probabilities, E[X], Var(X) for Uniform(α, β), conditional bus-stop waiting (memoryless trap), and recovering (α, β) from E/Var.',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (Week 8 p.102, Week 10 p.1, Week 10 p.83)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Scenario',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'basic', label: 'Basic probabilities + E/Var' },
          { value: 'bus', label: 'Bus stop (conditional)' },
          { value: 'inverse', label: 'Find (a, b) from E and Var' },
        ],
      },
    ],
    generate: genUniform,
  });

  // ====================================================================================================
  // 3) normal-forward (5.3) — Normal standardization and Z table (forward)
  // ====================================================================================================
  function normSvg(mu, sd, segs, caption, note) {
    const fn = (x) => pdfStd((x - mu) / sd) / sd;
    const xmin = mu - 3.5 * sd, xmax = mu + 3.5 * sd;
    const ticks = [mu - 2 * sd, mu - sd, mu, mu + sd, mu + 2 * sd];
    return svgPdf(fn, xmin, xmax, segs, null, { ticks, mean: mu, caption, note, subLabel: `N(μ=${mu}, σ=${sd})` });
  }

  function genNormalForward(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;

    if (opts.notes) {
      const pick = want === 'between' ? 'n3_9' : want === 'twoTail' ? 'gestation' : want === 'right' ? 'n300' : rng.pick(['n300', 'n3_9', 'gestation']);
      if (pick === 'n300') {
        const mu = 300, sd = 50, x = 362, z = 1.24, pz = phiTable(1.24), ans = r4(1 - pz);
        const v0 = normSvg(mu, sd, [[x, mu + 3.5 * sd]], 'P(X > 362) — right tail');
        const v1 = normSvg(mu, sd, [[x, mu + 3.5 * sd]], 'P(X > 362) = P(Z > 1.24)', `= ${f4(ans)}`);
        return {
          title: 'Normal · Standardization and right tail (lecture notes)',
          statement: `<p>Given X ~ Normal(μ = 300, σ = 50), compute <b>P(X &gt; 362)</b> using Table 5.1.</p><p class="note">Lecture notes: Week 9 p.63–65 (z = 1.24 → 1 − 0.8925 = 0.1075).</p>`,
          viz: [v0, zTableSnippet([z], false)],
          steps: [
            numStep({
              prompt: '<b>Standardization.</b> Compute z = (x − μ) / σ for x = 362.',
              fields: [{ label: 'z', answer: F('1.24') }],
              hint: 'z = (362 − 300) / 50.',
              explain: 'z = (362 − 300)/50 = 62/50 = <b>1.24</b>.',
              vizDuring: [v0, zTableSnippet([z], false)],
              viz: [v0, zTableSnippet([z], true)],
            }),
            numStep({
              prompt: '<b>Table lookup and right tail.</b> Read Φ(1.24) from Table 5.1 and compute P(X &gt; 362) = 1 − Φ(1.24).',
              fields: [
                { label: 'Φ(1.24)', answer: pz, tol: 0.0005 },
                { label: 'P(X > 362)', answer: ans, tol: 0.0005 },
              ],
              hint: 'Table 5.1 always gives the left-tail area P(Z ≤ z). For a right tail, take 1 − Φ(z).',
              explain: 'Table 5.1 (row 1.2, col .04): Φ(1.24) = <b>0.8925</b> ⇒ P(X &gt; 362) = 1 − 0.8925 = <b>0.1075</b>.',
              viz: [v1, zTableSnippet([z], true)],
            }),
          ],
          data: { notesKey: 'n300', mu, sd, x, z, pz, ans },
          solution: `z = 1.24, Φ(1.24) = 0.8925 ⇒ P(X &gt; 362) = <b>0.1075</b>.`,
        };
      }
      if (pick === 'n3_9') {
        const mu = 3, varX = 9, sd = 3;
        const pA = r4(phiTable(0.67) + phiTable(0.33) - 1); // 0.3779
        const pB = phiTable(1.0); // 0.8413
        const pC = r4(2 * (1 - phiTable(2.0))); // 0.0456
        const vA = normSvg(mu, sd, [[2, 5]], 'P(2 < X < 5)', `≈ ${f4(pA)}`);
        const vC = normSvg(mu, sd, [[mu - 3.5 * sd, -3], [9, mu + 3.5 * sd]], 'P(|X − 3| > 6)', `≈ ${f4(pC)}`);
        return {
          title: 'Normal · N(μ=3, σ²=9) three parts (lecture notes)',
          statement: `<p>X is a Normal random variable with parameters <b>μ = 3</b> and <b>σ<sup>2</sup> = 9</b>. Using Table 5.1, compute (a) P(2 &lt; X &lt; 5), (b) P(X &gt; 0), and (c) P(|X − 3| &gt; 6).</p><p class="note">Lecture notes: Week 9 p.71–77 (σ² = 9 ⇒ σ = 3! Results: 0.3779, 0.8413, 0.0456).</p>`,
          viz: [vA, zTableSnippet([0.33, 0.67], false)],
          steps: [
            numStep({
              prompt: '<b>Standard deviation.</b> Given σ<sup>2</sup> = 9, what is <b>σ</b> to divide by when standardizing?',
              fields: [{ label: 'σ', answer: F(3) }],
              hint: 'σ = √(σ²). 9 is the variance!',
              explain: 'σ = √9 = <b>3</b>. The most common exam mistake is dividing by 9!',
            }),
            numStep({
              prompt: '<b>(a) Interval: P(2 &lt; X &lt; 5).</b> The Z endpoints are −1/3 ≈ −0.33 and 2/3 ≈ 0.67. Compute Φ(0.67) − Φ(−0.33) = Φ(0.67) + Φ(0.33) − 1.',
              fields: [{ label: 'P(2 < X < 5)', answer: pA, tol: 0.001 }],
              hint: 'Table 5.1: Φ(0.67) = 0.7486, Φ(0.33) = 0.6293.',
              explain: 'Φ(0.67) + Φ(0.33) − 1 = 0.7486 + 0.6293 − 1 = <b>0.3779</b> (exact value 0.3781).',
              vizDuring: [vA, zTableSnippet([0.33, 0.67], true)],
              viz: [vA, zTableSnippet([1.0], true)],
            }),
            numStep({
              prompt: '<b>(b) P(X &gt; 0).</b> Standardize and use symmetry: P(Z &gt; −1) = Φ(1).',
              fields: [{ label: 'P(X > 0)', answer: pB, tol: 0.0005 }],
              hint: '(0 − 3)/3 = −1; P(Z > −1) = 1 − Φ(−1) = Φ(1).',
              explain: 'P(Z &gt; −1) = Φ(1) = <b>0.8413</b>.',
              viz: [vC, zTableSnippet([2.0], true)],
            }),
            numStep({
              prompt: '<b>(c) Two tails: P(|X − 3| &gt; 6).</b> This event is P(X &gt; 9) + P(X &lt; −3) = 2[1 − Φ(2)]. Compute it.',
              fields: [{ label: 'P(|X − 3| > 6)', answer: pC, tol: 0.0005 }],
              hint: 'Table 5.1: Φ(2.00) = 0.9772; multiply by 2 for both tails.',
              explain: '2[1 − Φ(2)] = 2(1 − 0.9772) = 2(0.0228) = <b>0.0456</b>.',
              viz: [vC, zTableSnippet([2.0], true)],
            }),
          ],
          data: { notesKey: 'n3_9', mu, varX, sd, pA, pB, pC },
          solution: `(a) <b>0.3779</b>, (b) <b>0.8413</b>, (c) <b>0.0456</b>.`,
        };
      }
      // gestation Week 9 p.80–81
      const mu = 270, sd = 10, ans = r4((1 - phiTable(2)) + (1 - phiTable(3))); // 0.0241
      const vG = normSvg(mu, sd, [[mu - 3.5 * sd, 240], [290, mu + 3.5 * sd]], 'P(X > 290 or X < 240)', `= ${f4(ans)}`);
      return {
        title: 'Normal · Gestation length / two tails (lecture notes)',
        statement: `<p>Gestation length is X ~ Normal(μ = 270, σ<sup>2</sup> = 100) days. Compute <b>P(X &gt; 290 or X &lt; 240)</b>.</p><p class="note">Lecture notes: Week 9 p.80–81 (σ = 10; 1 − Φ(2) + 1 − Φ(3) = 0.0241).</p>`,
        viz: [vG, zTableSnippet([2.0, 3.0], false)],
        steps: [
          numStep({
            prompt: '<b>Z-scores.</b> With σ = √100 = 10, find the z-scores for x<sub>1</sub> = 240 and x<sub>2</sub> = 290.',
            fields: [
              { label: 'z₁ (240)', answer: F(-3) },
              { label: 'z₂ (290)', answer: F(2) },
            ],
            hint: 'z = (x − 270) / 10.',
            explain: 'z<sub>1</sub> = (240 − 270)/10 = <b>−3</b>, z<sub>2</sub> = (290 − 270)/10 = <b>2</b>.',
            viz: [vG, zTableSnippet([2.0, 3.0], true)],
          }),
          numStep({
            prompt: '<b>Total tail probability.</b> What is P(Z &gt; 2) + P(Z &lt; −3) = [1 − Φ(2)] + [1 − Φ(3)]?',
            fields: [{ label: 'Probability', answer: ans, tol: 0.0005 }],
            hint: 'Table 5.1: Φ(2.00) = 0.9772, Φ(3.00) = 0.9987.',
            explain: '(1 − 0.9772) + (1 − 0.9987) = 0.0228 + 0.0013 = <b>0.0241</b>.',
            viz: [vG, zTableSnippet([2.0, 3.0], true)],
          }),
        ],
        data: { notesKey: 'gestation', mu, sd, ans },
        solution: `P(X &gt; 290 or X &lt; 240) = 0.0228 + 0.0013 = <b>0.0241</b>.`,
      };
    }

    // Random mode: generate clean 2-decimal z-scores
    const kind = want || rng.pick(['right', 'left', 'between', 'twoTail']);
    const mu = rng.pick([20, 40, 50, 60, 70, 80, 100, 120, 200, 300]);
    const sd = rng.pick([4, 5, 8, 10, 20, 25]);
    const giveVar = rng.chance(0.5);
    const paramTxt = giveVar ? `μ = ${mu}, σ<sup>2</sup> = ${sd * sd}` : `μ = ${mu}, σ = ${sd}`;

    if (kind === 'right' || kind === 'left') {
      const z = r2(rng.int(-24, 24) / 10 + rng.pick([0, 0.04, 0.05, 0.08]) * (rng.chance(0.5) ? 1 : -1));
      const zc = Math.abs(z) < 0.15 ? 1.25 : Math.max(-2.8, Math.min(2.8, z));
      const x = r2(mu + zc * sd);
      const phiZ = phiTable(zc);
      const ans = kind === 'left' ? phiZ : r4(1 - phiZ);
      const ask = kind === 'left' ? `P(X < ${x})` : `P(X > ${x})`;
      const seg = kind === 'left' ? [[mu - 3.5 * sd, x]] : [[x, mu + 3.5 * sd]];
      const v0 = normSvg(mu, sd, seg, ask);
      const v1 = normSvg(mu, sd, seg, ask, `= ${f4(ans)}`);
      const steps = [];
      if (giveVar) {
        steps.push(numStep({
          prompt: `<b>Standard deviation.</b> Given variance σ<sup>2</sup> = ${sd * sd}, what is σ?`,
          fields: [{ label: 'σ', answer: F(sd) }],
          hint: 'σ = √(σ²).',
          explain: `σ = √${sd * sd} = <b>${sd}</b>.`,
        }));
      }
      steps.push(
        numStep({
          prompt: `<b>Standardization.</b> Compute z = (x − μ) / σ for x = ${x}.`,
          fields: [{ label: 'z', answer: r2(zc), tol: 0.005 }],
          hint: `z = (${x} − ${mu}) / ${sd}.`,
          explain: `z = (${x} − ${mu}) / ${sd} = <b>${f2(zc)}</b>.`,
          vizDuring: [v0, zTableSnippet([zc], false)],
          viz: [v0, zTableSnippet([zc], true)],
        }),
        numStep({
          prompt: `<b>Probability.</b> Find <b>${ask}</b> using Table 5.1.${zc < 0 ? ' (Symmetry: Φ(−|z|) = 1 − Φ(|z|))' : ''}`,
          fields: [{ label: ask, answer: ans, tol: 0.0006 }],
          hint: kind === 'left'
            ? (zc >= 0 ? `Read Φ(${f2(zc)}) directly from Table 5.1.` : `Negative z: Φ(${f2(zc)}) = 1 − Φ(${f2(-zc)}).`)
            : (zc >= 0 ? `Right tail: 1 − Φ(${f2(zc)}).` : `Symmetry: P(Z > ${f2(zc)}) = Φ(${f2(-zc)}).`),
          explain: `From Table 5.1, Φ(${f2(Math.abs(zc))}) = ${f4(phiTable(Math.abs(zc)))}. ` +
            (kind === 'left'
              ? (zc >= 0 ? `P(Z < ${f2(zc)}) = <b>${f4(ans)}</b>.` : `P(Z < ${f2(zc)}) = 1 − ${f4(phiTable(-zc))} = <b>${f4(ans)}</b>.`)
              : (zc >= 0 ? `P(Z > ${f2(zc)}) = 1 − ${f4(phiTable(zc))} = <b>${f4(ans)}</b>.` : `P(Z > ${f2(zc)}) = Φ(${f2(-zc)}) = <b>${f4(ans)}</b>.`)),
          viz: [v1, zTableSnippet([zc], true)],
        })
      );
      return {
        title: `Normal · ${kind === 'left' ? 'Left' : 'Right'}-tail probability`,
        statement: `<p>Given X ~ Normal(${paramTxt}), find <b>${ask}</b> using Table 5.1.</p>`,
        viz: [v0, zTableSnippet([zc], false)],
        steps,
        data: { kind, mu, sd, giveVar, x, z: zc, ans },
        solution: `z = ${f2(zc)} ⇒ ${ask} = <b>${f4(ans)}</b>.`,
      };
    }

    if (kind === 'between') {
      const z1 = -rng.int(3, 18) / 10;
      const z2 = rng.int(3, 22) / 10;
      const a = r2(mu + z1 * sd), b = r2(mu + z2 * sd);
      const p1 = phiTable(z1), p2 = phiTable(z2), ans = r4(p2 - p1);
      const ask = `P(${a} < X < ${b})`;
      const v0 = normSvg(mu, sd, [[a, b]], ask);
      const v1 = normSvg(mu, sd, [[a, b]], ask, `= ${f4(ans)}`);
      return {
        title: 'Normal · Interval probability P(a < X < b)',
        statement: `<p>Given X ~ Normal(${paramTxt}), compute <b>${ask}</b> using Table 5.1.</p>`,
        viz: [v0, zTableSnippet([z1, z2], false)],
        steps: [
          numStep({
            prompt: `<b>Z endpoints.</b> Compute z<sub>1</sub> and z<sub>2</sub> for a = ${a} and b = ${b}.${giveVar ? ` (Careful: σ = √${sd * sd} = ${sd})` : ''}`,
            fields: [
              { label: 'z₁', answer: z1, tol: 0.005 },
              { label: 'z₂', answer: z2, tol: 0.005 },
            ],
            hint: `z = (x − ${mu}) / ${sd}.`,
            explain: `z<sub>1</sub> = (${a} − ${mu})/${sd} = <b>${f2(z1)}</b>, z<sub>2</sub> = (${b} − ${mu})/${sd} = <b>${f2(z2)}</b>.`,
            viz: [v0, zTableSnippet([z1, z2], true)],
          }),
          numStep({
            prompt: `<b>Interval probability.</b> Compute Φ(${f2(z2)}) − Φ(${f2(z1)}) = Φ(${f2(z2)}) + Φ(${f2(-z1)}) − 1.`,
            fields: [{ label: ask, answer: ans, tol: 0.0006 }],
            hint: `Φ(${f2(z2)}) = ${f4(p2)} and Φ(${f2(z1)}) = 1 − Φ(${f2(-z1)}) = ${f4(p1)}.`,
            explain: `${f4(p2)} − ${f4(p1)} = <b>${f4(ans)}</b>.`,
            viz: [v1, zTableSnippet([z1, z2], true)],
          }),
        ],
        data: { kind, mu, sd, giveVar, a, b, z1, z2, ans },
        solution: `z ∈ (${f2(z1)}, ${f2(z2)}) ⇒ ${ask} = <b>${f4(ans)}</b>.`,
      };
    }

    // twoTail: P(|X − μ| > k)
    const z = rng.pick([1.2, 1.5, 1.6, 1.8, 2.0, 2.2, 2.5]);
    const k = r2(z * sd);
    const ans = r4(2 * (1 - phiTable(z)));
    const ask = `P(|X − ${mu}| > ${k})`;
    const v0 = normSvg(mu, sd, [[mu - 3.5 * sd, mu - k], [mu + k, mu + 3.5 * sd]], ask);
    const v1 = normSvg(mu, sd, [[mu - 3.5 * sd, mu - k], [mu + k, mu + 3.5 * sd]], ask, `= ${f4(ans)}`);
    return {
      title: 'Normal · Symmetric two-tail P(|X − μ| > k)',
      statement: `<p>Given X ~ Normal(${paramTxt}), compute <b>${ask}</b>.</p>`,
      viz: [v0, zTableSnippet([z], false)],
      steps: [
        numStep({
          prompt: `<b>Standardization.</b> The event |X − ${mu}| &gt; ${k} becomes |Z| &gt; z. What is the positive threshold <b>z</b>?`,
          fields: [{ label: 'z', answer: z, tol: 0.005 }],
          hint: `z = ${k} / σ = ${k} / ${sd}.`,
          explain: `z = ${k} / ${sd} = <b>${f2(z)}</b> ⇒ P(|Z| &gt; ${f2(z)}) = 2[1 − Φ(${f2(z)})].`,
          viz: [v0, zTableSnippet([z], true)],
        }),
        numStep({
          prompt: `<b>Two-tail sum.</b> Compute 2[1 − Φ(${f2(z)})].`,
          fields: [{ label: ask, answer: ans, tol: 0.0006 }],
          hint: `Table 5.1: Φ(${f2(z)}) = ${f4(phiTable(z))}; multiply by 2 for both tails.`,
          explain: `2(1 − ${f4(phiTable(z))}) = <b>${f4(ans)}</b>.`,
          viz: [v1, zTableSnippet([z], true)],
        }),
      ],
      data: { kind, mu, sd, giveVar, k, z, ans },
      solution: `|Z| &gt; ${f2(z)} ⇒ ${ask} = 2(1 − ${f4(phiTable(z))}) = <b>${f4(ans)}</b>.`,
    };
  }

  reg({
    id: 'normal-forward',
    topic: '5.3',
    title: 'Normal distribution · Standardization and Z table',
    description: 'For X ~ N(μ, σ²), convert via z = (x − μ)/σ (watching σ vs σ²), look up Ross Table 5.1, and apply Φ(−z) = 1 − Φ(z) symmetry.',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (N(300,50²), N(3,9), gestation)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Event type',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'right', label: 'Right tail P(X > a)' },
          { value: 'left', label: 'Left tail P(X < a)' },
          { value: 'between', label: 'Interval P(a < X < b)' },
          { value: 'twoTail', label: 'Two tails P(|X−μ| > k)' },
        ],
      },
    ],
    lib: { Z_TABLE_RAW, erf, phiExact, phiTable, invPhiTable },
    generate: genNormalForward,
  });

  // ====================================================================================================
  // 4) normal-reverse (5.3) — Inverse Normal lookup (percentile → x)
  // ====================================================================================================
  function genNormalReverse(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;

    let kind, mu, sd, pTarget, z, x, src = null;
    if (opts.notes) {
      const pick = want || rng.pick(['left', 'right', 'central']);
      kind = pick;
      if (pick === 'left') {
        mu = 40; sd = 6; pTarget = 0.45; z = -0.13; x = 39.22; src = 'Week 9 p.66–68 (left 45% ⇒ z = −0.13 ⇒ x = 39.22)';
      } else if (pick === 'right') {
        mu = 40; sd = 6; pTarget = 0.14; z = 1.08; x = 46.48; src = 'Week 9 p.66, 69–70 (right 14% ⇒ left 0.86 ⇒ z = 1.08 ⇒ x = 46.48)';
      } else {
        // central: gauges Week 10 p.41 or salmon Week 10 p.55
        if (rng.chance(0.5)) {
          mu = 1.5; sd = 0.2; pTarget = 0.95; z = 1.96; x = 0.392; src = 'Week 10 p.41 (gauge tolerance 1.50 ± d, 95% ⇒ d = 0.392)';
        } else {
          mu = 70; sd = 5; pTarget = 0.95; z = 1.96; x = 9.8; src = 'Week 10 p.55 (salmon [70−c, 70+c], 95% ⇒ c = 9.8)';
        }
      }
    } else {
      kind = want || rng.pick(['left', 'right', 'central']);
      mu = rng.pick([20, 40, 50, 70, 100, 200]);
      sd = rng.pick([4, 5, 6, 8, 10, 15]);
      if (kind === 'left') {
        pTarget = rng.pick([0.10, 0.15, 0.20, 0.25, 0.30, 0.40, 0.45, 0.60, 0.75, 0.80, 0.90, 0.95]);
        z = invPhiTable(pTarget);
        x = r4(mu + z * sd);
      } else if (kind === 'right') {
        pTarget = rng.pick([0.05, 0.10, 0.14, 0.20, 0.25, 0.30, 0.40, 0.70, 0.80]);
        z = invPhiTable(1 - pTarget);
        x = r4(mu + z * sd);
      } else {
        pTarget = rng.pick([0.80, 0.90, 0.95, 0.98, 0.99]);
        const leftA = r4((1 + pTarget) / 2);
        z = pTarget === 0.90 ? 1.645 : pTarget === 0.99 ? 2.576 : invPhiTable(leftA);
        x = r4(z * sd); // here x = half-width d
      }
    }

    const leftArea = kind === 'left' ? pTarget : kind === 'right' ? r4(1 - pTarget) : r4((1 + pTarget) / 2);
    const pct = Math.round(pTarget * 100);
    const seg = kind === 'left' ? [[mu - 3.5 * sd, mu + z * sd]]
      : kind === 'right' ? [[mu + z * sd, mu + 3.5 * sd]]
      : [[mu - z * sd, mu + z * sd]];
    const v0 = normSvg(mu, sd, seg, kind === 'central' ? `Central ${pct}% area` : `${pct}% area to the ${kind === 'left' ? 'left' : 'right'}`);
    const v1 = normSvg(mu, sd, seg, kind === 'central' ? `d = ${x}` : `x = ${x}`, `z = ${z}`);

    const steps = [
      numStep({
        prompt: `<b>Determine the left-tail area.</b> Table 5.1 always gives the left-tail area Φ(z) = P(Z ≤ z). What is the total area to the <b>left</b> of the sought boundary?`,
        fields: [{ label: 'Left area', answer: leftArea, tol: 0.0005 }],
        hint: kind === 'left'
          ? 'The left area is given directly in the problem!'
          : kind === 'right'
          ? `If ${pTarget} is on the right, then 1 − ${pTarget} is on the left.`
          : `If ${pTarget} is in the middle, the two tails share 1 − ${pTarget} = ${r4(1 - pTarget)}, so each tail has ${r4((1 - pTarget) / 2)}, leaving ${leftArea} to the left of the upper bound.`,
        explain: kind === 'central'
          ? `Central ${pct}% ⇒ both tails total ${100 - pct}% ⇒ each tail is ${(1 - pTarget) / 2}. Area to the left of +z is 1 − ${(1 - pTarget) / 2} = <b>${leftArea}</b>.`
          : `Left area = <b>${leftArea}</b>.`,
        vizDuring: [v0, zTableSnippet([z], false)],
        viz: [v0, zTableSnippet([z], true)],
      }),
      numStep({
        prompt: `<b>Find z from Table 5.1.</b> Read the <b>z</b> value satisfying Φ(z) ≈ ${leftArea}.${leftArea < 0.5 ? ' (Area < 0.5 ⇒ z is negative; look up 1 − area = ' + r4(1 - leftArea) + ' in the table and negate!)' : ''}`,
        fields: [{ label: 'z', answer: z, tol: 0.016 }],
        hint: `Find the cell closest to ${Math.max(leftArea, r4(1 - leftArea))} in the table.`,
        explain: leftArea < 0.5
          ? `1 − ${leftArea} = ${r4(1 - leftArea)} ⇒ in Table 5.1, Φ(${f2(-z)}) = ${f4(phiTable(-z))} ⇒ by symmetry, z = <b>${z}</b>.`
          : `In Table 5.1, Φ(${f2(z)}) ≈ ${f4(phiTable(z))} ⇒ z = <b>${z}</b>.`,
        viz: [v0, zTableSnippet([z], true)],
      }),
      numStep({
        prompt: kind === 'central'
          ? `<b>Half-width d.</b> For the interval μ ± d, compute d = z · σ.`
          : `<b>Find X.</b> Compute x using x = μ + z · σ.`,
        fields: [{ label: kind === 'central' ? 'd' : 'x', answer: x, tol: Math.max(0.01, 0.016 * sd) }],
        hint: kind === 'central' ? `d = ${z} × ${sd}.` : `x = ${mu} + (${z}) × ${sd}.`,
        explain: kind === 'central'
          ? `d = ${z} × ${sd} = <b>${x}</b> ⇒ interval [${r4(mu - x)}, ${r4(mu + x)}].`
          : `x = ${mu} + (${z})(${sd}) = <b>${x}</b>.`,
        viz: [v1, zTableSnippet([z], true)],
      }),
    ];

    const stmt = kind === 'central'
      ? `Given X ~ Normal(μ = ${mu}, σ = ${sd}), what should <b>d</b> be so that the interval <b>${mu} ± d</b> captures the middle <b>${pct}%</b> of the distribution?`
      : `Given X ~ Normal(μ = ${mu}, σ = ${sd}), find the value <b>x</b> that leaves <b>${pct}%</b> of the area under the curve to its <b>${kind === 'left' ? 'left' : 'right'}</b>.`;

    return {
      title: 'Normal · Inverse lookup (x from percentile)' + (opts.notes ? ' (lecture notes)' : ''),
      statement: `<p>${stmt}</p>${opts.notes && src ? `<p class="note">Lecture notes: ${src}</p>` : ''}`,
      viz: [v0, zTableSnippet([z], false)],
      steps,
      data: { kind, mu, sd, pTarget, leftArea, z, x },
      solution: `Left area = ${leftArea} ⇒ z = <b>${z}</b> ⇒ ${kind === 'central' ? 'd' : 'x'} = <b>${x}</b>.`,
    };
  }

  reg({
    id: 'normal-reverse',
    topic: '5.3',
    title: 'Normal distribution · Inverse lookup (finding x from percentile)',
    description: 'From a given left-tail, right-tail, or central percentage, find z via Table 5.1 and convert via x = μ + zσ.',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (Week 9 p.66, Week 10 p.41, Week 10 p.55)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Question type',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'left', label: 'Left area given' },
          { value: 'right', label: 'Right area given' },
          { value: 'central', label: 'Middle % (μ ± d)' },
        ],
      },
    ],
    generate: genNormalReverse,
  });

  // ====================================================================================================
  // 5) binom-normal-approx (5.4) — Normal approximation to Binomial + continuity correction
  // ====================================================================================================
  function binomSolve(spec) {
    const { n, p, kind, k, a, b } = spec;
    const mu = n * p;
    const vr = n * p * (1 - p);
    const sd = Math.sqrt(vr);
    let lo = null, hi = null, askHtml = '', ccHtml = '', wrongCC = [];
    if (kind === 'eq') {
      lo = k - 0.5; hi = k + 0.5;
      askHtml = `P(X = ${k})`; ccHtml = `P(${lo} < Y < ${hi})`;
      wrongCC = [`P(${k} < Y < ${k + 1})`, `P(${k - 1} < Y < ${k + 1})`, `0 (since Normal is continuous)`];
    } else if (kind === 'gt') {
      lo = k + 0.5;
      askHtml = `P(X > ${k})`; ccHtml = `P(Y > ${lo})`;
      wrongCC = [`P(Y > ${k - 0.5})`, `P(Y > ${k})`, `P(Y > ${k + 1.5})`];
    } else if (kind === 'ge') {
      lo = k - 0.5;
      askHtml = `P(X ≥ ${k})`; ccHtml = `P(Y > ${lo})`;
      wrongCC = [`P(Y > ${k + 0.5})`, `P(Y > ${k})`, `P(Y > ${k - 1.5})`];
    } else if (kind === 'lt') {
      hi = k - 0.5;
      askHtml = `P(X < ${k})`; ccHtml = `P(Y < ${hi})`;
      wrongCC = [`P(Y < ${k + 0.5})`, `P(Y < ${k})`, `P(Y < ${k - 1.5})`];
    } else if (kind === 'le') {
      hi = k + 0.5;
      askHtml = `P(X ≤ ${k})`; ccHtml = `P(Y < ${hi})`;
      wrongCC = [`P(Y < ${k - 0.5})`, `P(Y < ${k})`, `P(Y < ${k + 1.5})`];
    } else {
      // between: a <= X <= b
      lo = a - 0.5; hi = b + 0.5;
      askHtml = `P(${a} ≤ X ≤ ${b})`; ccHtml = `P(${lo} < Y < ${hi})`;
      wrongCC = [`P(${a + 0.5} < Y < ${b - 0.5})`, `P(${a} < Y < ${b})`, `P(${a - 0.5} < Y < ${b - 0.5})`];
    }
    const zLo = lo != null ? r2((lo - mu) / sd) : null;
    const zHi = hi != null ? r2((hi - mu) / sd) : null;
    const zLoEx = lo != null ? (lo - mu) / sd : null;
    const zHiEx = hi != null ? (hi - mu) / sd : null;
    let probTable, probExact;
    if (zLo != null && zHi != null) {
      probTable = r4(phiTable(zHi) - phiTable(zLo));
      probExact = r4(phiExact(zHiEx) - phiExact(zLoEx));
    } else if (zLo != null) {
      probTable = r4(1 - phiTable(zLo));
      probExact = r4(1 - phiExact(zLoEx));
    } else {
      probTable = phiTable(zHi);
      probExact = r4(phiExact(zHiEx));
    }
    const tolP = Math.max(0.0012, Math.abs(probTable - probExact) + 0.0008);
    return { n, p, kind, k, a, b, mu, vr, sd, lo, hi, askHtml, ccHtml, wrongCC, zLo, zHi, probTable, probExact, tolP };
  }

  const NOTES_BINOM = [
    { key: 'coin40', title: '40 fair coin flips', intro: 'A fair coin is flipped <b>40 times</b>. The number of heads is X ~ Bin(40, 1/2).', n: 40, p: 0.5, pStr: '1/2', kind: 'eq', k: 20, src: 'Week 10 p.47–49 (P(X=20) ≈ 0.1272; exact value 0.1254)' },
    { key: 'college', title: 'College admissions', intro: 'A college admits <b>450</b> students; each enrolls independently with probability <b>p = 0.3</b>. The number who enroll is X ~ Bin(450, 0.3).', n: 450, p: 0.3, pStr: '0.3', kind: 'gt', k: 150, src: 'Week 10 p.50–51 (P(X>150) ≈ 1 − Φ(1.59) = 0.0559)' },
    { key: 'diet', title: 'Cholesterol diet trial', intro: '<b>100</b> people are placed on a new diet. If the diet has no effect (<b>p = 1/2</b>), what is the probability that at least 65 people show lower cholesterol?', n: 100, p: 0.5, pStr: '1/2', kind: 'ge', k: 65, src: 'Week 10 p.52–53 (P(X≥65) ≈ 1 − Φ(2.90) = 0.0019)' },
    { key: 'die1000', title: '1000 die rolls · number of 6s', intro: 'A fair die is rolled <b>1000 times</b> independently. The number of 6s is X ~ Bin(1000, 1/6).', n: 1000, p: 1 / 6, pStr: '1/6', kind: 'between', a: 150, b: 200, src: 'Week 10 p.85–86 (Exercise 4a: Φ(2.87) + Φ(1.46) − 1 = 0.9258)' },
    { key: 'die800', title: '1000 die rolls · conditional number of 5s', intro: 'In 1000 rolls of a fair die, it is known that 6 appeared exactly 200 times. The number of 5s in the remaining <b>800</b> rolls is X ~ Bin(800, <b>1/5</b>).', n: 800, p: 1 / 5, pStr: '1/5', kind: 'lt', k: 150, src: 'Week 10 p.85, 87 (Exercise 4b: 1 − Φ(0.93) = 0.1762)' },
  ];

  function genBinomNormal(rng, opts) {
    opts = opts || {};
    let spec;
    if (opts.notes) {
      spec = rng.pick(NOTES_BINOM);
    } else {
      for (let tries = 0; tries < 200; tries++) {
        const n = rng.pick([64, 80, 100, 120, 150, 200, 250, 400]);
        const p = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]);
        const vr = n * p * (1 - p);
        if (vr < 10) continue;
        const mu = n * p, sd = Math.sqrt(vr);
        const kind = rng.pick(['gt', 'ge', 'lt', 'le', 'eq', 'between']);
        let k = null, a = null, b = null;
        if (kind === 'eq') k = Math.round(mu + rng.int(-1, 1) * Math.round(sd * 0.5));
        else if (kind === 'between') {
          a = Math.round(mu - rng.pick([0.8, 1.0, 1.3, 1.5]) * sd);
          b = Math.round(mu + rng.pick([0.8, 1.0, 1.4, 1.8]) * sd);
        } else {
          const zShift = rng.pick([-1.8, -1.3, -0.8, 0.8, 1.2, 1.6, 2.0]);
          k = Math.round(mu + zShift * sd);
        }
        const cand = { title: 'Normal approximation to Binomial', intro: `Given X ~ Binomial(n = ${n}, p = ${p}).`, n, p, pStr: String(p), kind, k, a, b, src: null };
        const R = binomSolve(cand);
        if (R.probTable > 0.002 && R.probTable < 0.998) { spec = cand; break; }
      }
      if (!spec) throw new Error('could not generate suitable binomial approximation');
    }

    const R = binomSolve(spec);
    const seg = R.lo != null && R.hi != null ? [[R.lo, R.hi]]
      : R.lo != null ? [[R.lo, R.mu + 3.5 * R.sd]]
      : [[R.mu - 3.5 * R.sd, R.hi]];
    const v0 = normSvg(r2(R.mu), r2(R.sd), seg, `${R.askHtml} ≈ ${R.ccHtml}`);
    const v1 = normSvg(r2(R.mu), r2(R.sd), seg, `${R.askHtml} ≈ ${f4(R.probTable)}`, `≈ ${f4(R.probTable)}`);
    const zs = [R.zLo, R.zHi].filter((v) => v != null);

    const zFields = [];
    if (R.zLo != null) zFields.push({ label: R.zHi != null ? 'z₁ (lower)' : 'z', answer: R.zLo, tol: 0.025 });
    if (R.zHi != null) zFields.push({ label: R.zLo != null ? 'z₂ (upper)' : 'z', answer: R.zHi, tol: 0.025 });

    return {
      title: `Normal Approx. · ${spec.title}` + (opts.notes ? ' (lecture notes)' : ''),
      statement: `<p>${spec.intro}</p>
        <p>Use the normal approximation with <b>continuity correction</b> to approximate <b>${R.askHtml}</b>.</p>
        ${opts.notes && spec.src ? `<p class="note">Lecture notes: ${spec.src}</p>` : ''}`,
      viz: [v0, zTableSnippet(zs, false)],
      steps: [
        numStep({
          prompt: `<b>Parameters.</b> The normal approximation condition np(1 − p) = ${r2(R.vr)} ≥ 10 holds. Compute the mean <b>μ = np</b> and standard deviation <b>σ = √(np(1 − p))</b>.`,
          fields: [
            { label: 'μ', answer: r4(R.mu), tol: Math.max(0.05, 0.002 * R.mu) },
            { label: 'σ', answer: r4(R.sd), tol: Math.max(0.02, 0.005 * R.sd) },
          ],
          hint: `μ = ${R.n} × ${spec.pStr},  σ = √(${R.n} × ${spec.pStr} × (1 − ${spec.pStr})). Don't forget the square root!`,
          explain: `μ = <b>${r2(R.mu)}</b>; σ<sup>2</sup> = ${r2(R.vr)} ⇒ σ = <b>${r4(R.sd)}</b>.`,
        }),
        choiceStep(
          {
            prompt: `<b>Continuity correction (±0.5).</b> How does the discrete event <b>${R.askHtml}</b> translate for the continuous Y ~ N(μ, σ<sup>2</sup>)?`,
            hint: 'If the boundary integer is included in the event, expand outward by 0.5 to include it; if excluded, shift inward by 0.5 to leave it out.',
            explain: `Correct continuity correction: <b>${R.askHtml} ≈ ${R.ccHtml}</b> (Week 10 p.48–53, 86–87).`,
            viz: [v0, zTableSnippet(zs, false)],
          },
          R.ccHtml,
          R.wrongCC
        ),
        numStep({
          prompt: `<b>Standardization.</b> Convert the continuity-corrected boundary/boundaries using z = (bound − μ) / σ.`,
          fields: zFields,
          hint: `Use μ = ${r2(R.mu)}, σ = ${r4(R.sd)}.`,
          explain: (R.zLo != null ? `z${R.zHi != null ? '<sub>1</sub>' : ''} = (${R.lo} − ${r2(R.mu)}) / ${r4(R.sd)} ≈ <b>${f2(R.zLo)}</b>` : '') +
            (R.zLo != null && R.zHi != null ? '; ' : '') +
            (R.zHi != null ? `z${R.zLo != null ? '<sub>2</sub>' : ''} = (${R.hi} − ${r2(R.mu)}) / ${r4(R.sd)} ≈ <b>${f2(R.zHi)}</b>` : '') + '.',
          viz: [v0, zTableSnippet(zs, true)],
        }),
        numStep({
          prompt: `<b>Approximate probability.</b> Compute <b>${R.askHtml}</b> using Table 5.1.`,
          fields: [{ label: R.askHtml, answer: R.probTable, tol: R.tolP }],
          hint: 'Table 5.1 gives the left area Φ(z); for negative z, Φ(−|z|) = 1 − Φ(|z|).',
          explain: `Table 5.1 result: <b>${f4(R.probTable)}</b>${Math.abs(R.probTable - R.probExact) > 0.0002 ? ` (with unrounded z: ${f4(R.probExact)})` : ''}.`,
          viz: [v1, zTableSnippet(zs, true)],
        }),
      ],
      data: Object.assign({ notesKey: spec.key || null }, R),
      solution: `μ = ${r2(R.mu)}, σ = ${r4(R.sd)} · ${R.askHtml} ≈ ${R.ccHtml} ≈ <b>${f4(R.probTable)}</b>.`,
    };
  }

  reg({
    id: 'binom-normal-approx',
    topic: '5.4',
    title: 'Normal approximation to Binomial and continuity correction',
    description: 'For Bin(n, p), compute μ = np, σ = √(np(1−p)), choose the ±0.5 continuity correction, and evaluate using Table 5.1 (40 coins, college, diet, 1000 dice).',
    options: [{ key: 'notes', label: 'Use lecture notes examples (40 coins, college, diet, 1000/800 dice)', type: 'checkbox', default: false }],
    lib: { binomSolve },
    generate: genBinomNormal,
  });

  // ====================================================================================================
  // 6) exponential-dist (5.5) — Exponential distribution: probability, E/Var, and memoryless property
  // ====================================================================================================
  function expSvg(lam, segs, caption, note) {
    const xmax = 4.2 / lam;
    const fn = (x) => (x >= 0 ? lam * Math.exp(-lam * x) : 0);
    const ticks = [...new Set([0, r2(1 / lam), r2(2 / lam), r2(3 / lam)].concat(segs.flat().filter((v) => v <= xmax)))].sort((a, b) => a - b);
    return svgPdf(fn, 0, xmax, segs, null, { ticks, mean: 1 / lam, caption, note, subLabel: `Exp(λ = ${r4(lam)})` });
  }

  function genExponential(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;

    if (opts.notes) {
      const pick = want === 'calls' ? 'calls' : want === 'memoryless' ? 'battery' : want === 'wait' ? 'phone' : rng.pick(['phone', 'battery', 'calls', 'switch']);
      if (pick === 'phone') {
        const lam = 0.1, p1 = r4(Math.exp(-1)), p2 = r4(Math.exp(-1) - Math.exp(-2));
        return {
          title: 'Exponential · Telephone booth (lecture notes)',
          statement: `<p>The length of a phone call (in minutes) is X ~ Exponential(<b>λ = 1/10</b>). Someone has just entered the booth ahead of you.</p><p>(a) What is the probability that you wait more than 10 minutes? (b) What is the probability that you wait between 10 and 20 minutes?</p><p class="note">Lecture notes: Week 10 p.65–66 (e<sup>−1</sup> ≈ 0.3679, e<sup>−1</sup> − e<sup>−2</sup> ≈ 0.2325).</p>`,
          viz: expSvg(lam, [[10, 42]], 'P(X > 10) = e⁻¹'),
          steps: [
            numStep({
              prompt: '<b>Mean and right tail.</b> Compute E[X] = 1/λ and P(X &gt; 10) = e<sup>−10λ</sup>.',
              fields: [
                { label: 'E[X] (min)', answer: F(10) },
                { label: 'P(X > 10)', answer: p1, tol: 0.001 },
              ],
              hint: 'E[X] = 1/(1/10) = 10 min; P(X > 10) = e⁻¹.',
              explain: 'E[X] = <b>10</b> min; P(X &gt; 10) = e<sup>−1</sup> ≈ <b>0.3679</b> (0.368 in the lecture notes).',
              viz: expSvg(lam, [[10, 42]], 'P(X > 10)', '= 0.3679'),
            }),
            numStep({
              prompt: '<b>Interval probability.</b> Compute P(10 &lt; X &lt; 20) = F(20) − F(10) = e<sup>−1</sup> − e<sup>−2</sup>.',
              fields: [{ label: 'P(10 < X < 20)', answer: p2, tol: 0.001 }],
              hint: 'e⁻¹ ≈ 0.3679, e⁻² ≈ 0.1353.',
              explain: 'e<sup>−1</sup> − e<sup>−2</sup> = 0.3679 − 0.1353 = <b>0.2325</b> (0.233 in the lecture notes).',
              viz: expSvg(lam, [[10, 20]], 'P(10 < X < 20)', '= 0.2325'),
            }),
          ],
          data: { notesKey: 'phone', lam, p1, p2 },
          solution: `E[X] = 10 min; P(X &gt; 10) = e<sup>−1</sup> ≈ <b>0.3679</b>; P(10 &lt; X &lt; 20) = e<sup>−1</sup> − e<sup>−2</sup> ≈ <b>0.2325</b>.`,
        };
      }
      if (pick === 'battery') {
        const lam = 0.1, p = r4(Math.exp(-0.5));
        return {
          title: 'Exponential · Car battery and memorylessness (lecture notes)',
          statement: `<p>The lifetime of a car battery (in thousands of miles) is exponentially distributed with <b>mean 10 (10,000 miles)</b>. The battery has already lasted 8,000 miles, and the driver plans a <b>5,000-mile</b> trip.</p><p>What is the probability of completing the trip without replacing the battery?</p><p class="note">Lecture notes: Week 10 p.71–72 (memoryless ⇒ e<sup>−1/2</sup> ≈ 0.6065).</p>`,
          viz: expSvg(lam, [[5, 42]], 'P(remaining life > 5)'),
          steps: [
            numStep({
              prompt: '<b>Rate parameter λ.</b> Given E[X] = 10 (in thousands of miles), what is <b>λ</b>?',
              fields: [{ label: 'λ', answer: F('1/10') }],
              hint: 'E[X] = 1/λ = 10 ⇒ λ = 1/10.',
              explain: 'λ = 1/10 = <b>0.1</b> (per thousand miles).',
            }),
            choiceStep(
              {
                prompt: '<b>Memorylessness.</b> When computing P(X &gt; 8 + 5 | X &gt; 8), how do the previous 8,000 miles affect the probability?',
                explain: 'The exponential distribution is memoryless (Eq. 5.1): P(X > s + t | X > t) = P(X > s). The prior 8,000 miles do not change the remaining lifetime!',
              },
              'They have no effect: by memorylessness, P(X > 13 | X > 8) = P(X > 5)',
              [
                'We must compute e⁻¹³ because the total trip is 13,000 miles',
                'We must multiply by 1 − e⁻⁰·⁸',
              ]
            ),
            numStep({
              prompt: '<b>Probability.</b> Compute P(X &gt; 5) = e<sup>−5λ</sup>.',
              fields: [{ label: 'P(remaining > 5)', answer: p, tol: 0.001 }],
              hint: 'e⁻⁵·⁰·¹ = e⁻⁰·⁵.',
              explain: 'P(remaining life &gt; 5) = e<sup>−0.5</sup> ≈ <b>0.6065</b> (0.607 in the lecture notes).',
              viz: expSvg(lam, [[5, 42]], 'P(X > 5) = e⁻⁰·⁵', '= 0.6065'),
            }),
          ],
          data: { notesKey: 'battery', lam, p },
          solution: `λ = 0.1; by memorylessness, P(remaining &gt; 5) = e<sup>−0.5</sup> ≈ <b>0.6065</b>.`,
        };
      }
      if (pick === 'calls') {
        const lam = 6, p = r4(Math.exp(-1.5));
        return {
          title: 'Exponential · Poisson interarrival wait (lecture notes)',
          statement: `<p>Calls arrive at a switchboard according to a Poisson process at rate <b>λ = 6 per hour</b>. What is the probability of waiting <b>more than 15 minutes</b> between two consecutive calls?</p><p class="note">Lecture notes: Week 10 p.89–90 (Exercise 6: X ~ Exp(6) hours, P(X > 1/4) = e<sup>−1.5</sup> ≈ 0.2231).</p>`,
          viz: expSvg(lam, [[0.25, 0.7]], 'P(X > 1/4 hr)'),
          steps: [
            numStep({
              prompt: '<b>Unit conversion.</b> Since λ = 6 is <i>per hour</i>, express 15 minutes in <b>hours</b>.',
              fields: [{ label: 't (hours)', answer: F('1/4') }],
              hint: '15 / 60 hours.',
              explain: '15 min = 15/60 = <b>1/4 = 0.25 hours</b>.',
            }),
            numStep({
              prompt: '<b>Probability.</b> For X ~ Exp(6), compute P(X &gt; 1/4) = e<sup>−6·(1/4)</sup> = e<sup>−1.5</sup>.',
              fields: [{ label: 'P(X > 1/4)', answer: p, tol: 0.001 }],
              hint: 'Compute e⁻¹·⁵.',
              explain: 'P(X &gt; 1/4) = e<sup>−1.5</sup> ≈ <b>0.2231</b> (0.223 in the lecture notes).',
              viz: expSvg(lam, [[0.25, 0.7]], 'P(X > 0.25) = e⁻¹·⁵', '= 0.2231'),
            }),
          ],
          data: { notesKey: 'calls', lam, p },
          solution: `t = 1/4 hour; P(X &gt; 1/4) = e<sup>−1.5</sup> ≈ <b>0.2231</b>.`,
        };
      }
      // switch Week 10 p.75, 77
      const lam = 0.5, pFail = r4(1 - Math.exp(-0.5)), eGeom = r2(1 / pFail);
      return {
        title: 'Exponential · Electric switch lifetime (lecture notes)',
        statement: `<p>The lifetime T (in years) of an electric switch is exponentially distributed with <b>mean 2 years</b>. What is the probability p = P(T ≤ 1) that it fails within the first year, and what is the expected number of systems inspected until the first failed switch is found (Geometric: 1/p)?</p><p class="note">Lecture notes: Week 10 p.75, 77 (λ = 0.5, p = 0.3935, E = 1/p ≈ 2.54).</p>`,
        viz: expSvg(lam, [[0, 1]], 'P(T ≤ 1) = 1 − e⁻⁰·⁵'),
        steps: [
          numStep({
            prompt: '<b>Parameter and failure probability.</b> E[T] = 2 years ⇒ what is λ? What is the first-year failure probability p = P(T ≤ 1) = 1 − e<sup>−λ</sup>?',
            fields: [
              { label: 'λ', answer: F('1/2') },
              { label: 'p = P(T ≤ 1)', answer: pFail, tol: 0.001 },
            ],
            hint: 'Mean 2 ⇒ λ = 1/2 = 0.5 (not 2!). P(T ≤ 1) = 1 − e⁻⁰·⁵.',
            explain: 'λ = <b>0.5</b>; p = 1 − e<sup>−0.5</sup> ≈ <b>0.3935</b>.',
            viz: expSvg(lam, [[0, 1]], 'P(T ≤ 1)', '= 0.3935'),
          }),
          numStep({
            prompt: '<b>First failed switch (Geometric).</b> Independent systems are inspected at the end of year 1. What is the expected number of systems inspected until finding the first failed switch, E = 1/p?',
            fields: [{ label: 'E = 1/p', answer: eGeom, tol: 0.02 }],
            hint: '1 / 0.3935.',
            explain: 'E = 1 / 0.3935 ≈ <b>2.54</b> systems.',
          }),
        ],
        data: { notesKey: 'switch', lam, pFail, eGeom },
        solution: `λ = 0.5, p = 1 − e<sup>−0.5</sup> ≈ <b>0.3935</b>, E = 1/p ≈ <b>2.54</b>.`,
      };
    }

    // Random mode
    const kind = want || rng.pick(['wait', 'memoryless', 'calls']);
    if (kind === 'calls') {
      const lam = rng.pick([2, 3, 4, 6, 8, 10, 12]); // per hour
      const mins = rng.pick([5, 10, 15, 20, 30]);
      const tHr = F(mins).div(60);
      const pGt = r4(Math.exp(-lam * tHr.toNumber()));
      const pLe = r4(1 - pGt);
      const exMin = F(60).div(lam);
      return {
        title: 'Exponential · Poisson interarrival waiting time',
        statement: `<p>Calls arrive at a call center at an average rate of <b>λ = ${lam} per hour</b> (Poisson process). The time between two calls is X ~ Exponential(${lam}) hours.</p>
          <p>Compute the probability of waiting <b>more than ${mins} minutes</b> for the next call and the mean waiting time (in minutes).</p>`,
        viz: expSvg(lam, [[tHr.toNumber(), 4 / lam]], `P(X > ${mins} min)`),
        steps: [
          numStep({
            prompt: `<b>Unit matching and mean.</b> Express ${mins} minutes in hours and find the mean waiting time in <b>minutes</b>.`,
            fields: [
              { label: 't (hours)', answer: tHr },
              { label: 'E[X] (min)', answer: exMin },
            ],
            hint: `t = ${mins}/60 hours; E[X] = (1/${lam}) hour = 60/${lam} min.`,
            explain: `t = <b>${fd(tHr)}</b> hours; E[X] = 60/${lam} = <b>${fd(exMin)}</b> min.`,
          }),
          numStep({
            prompt: `<b>Probabilities.</b> Compute P(X &gt; ${tHr.html()}) = e<sup>−λt</sup> and P(X ≤ ${tHr.html()}) = 1 − e<sup>−λt</sup>.`,
            fields: [
              { label: `P(X > ${mins} min)`, answer: pGt, tol: 0.001 },
              { label: `P(X ≤ ${mins} min)`, answer: pLe, tol: 0.001 },
            ],
            hint: `λt = ${lam} × (${tHr.html()}) = ${r4(lam * tHr.toNumber())}.`,
            explain: `P(X &gt; ${mins} min) = e<sup>−${r4(lam * tHr.toNumber())}</sup> ≈ <b>${f4(pGt)}</b>; complement <b>${f4(pLe)}</b>.`,
            viz: expSvg(lam, [[tHr.toNumber(), 4 / lam]], `P(X > ${mins} min)`, `= ${f4(pGt)}`),
          }),
        ],
        data: { kind, lam, mins, tHr, exMin, pGt, pLe },
        solution: `t = ${tHr.html()} hours, E[X] = ${fd(exMin)} min; P(X &gt; ${mins} min) ≈ <b>${f4(pGt)}</b>.`,
      };
    }

    // wait or memoryless
    const mean = rng.pick([2, 4, 5, 8, 10, 20]);
    const lam = F(1).div(mean);
    const lamN = lam.toNumber();
    const s = rng.pick([Math.round(mean * 0.5), mean, Math.round(mean * 1.5)].filter((v) => v > 0));
    const t = rng.pick([Math.round(mean * 0.5), mean, Math.round(mean * 2)].filter((v) => v > 0));
    const a = s, b = s + mean;
    const pGtS = r4(Math.exp(-lamN * s));
    const pBand = r4(Math.exp(-lamN * a) - Math.exp(-lamN * b));
    const vr = F(mean * mean);

    return {
      title: kind === 'memoryless' ? 'Exponential · Memoryless property' : 'Exponential · Probabilities, E[X], and Var(X)',
      statement: `<p>The lifetime X of an electronic component is exponentially distributed with <b>mean ${mean} hours</b>.</p>
        <p>(a) What are the rate parameter λ and Var(X)? (b) What are P(X &gt; ${s}) and P(${a} &lt; X &lt; ${b})? (c) If the component has already worked without failure for ${t} hours, what is the probability P(X &gt; ${t + s} | X &gt; ${t}) that it works for at least <b>${s} more hours</b>?</p>`,
      viz: expSvg(lamN, [[s, 4.2 * mean]], `P(X > ${s})`),
      steps: [
        numStep({
          prompt: `<b>Parameter and variance.</b> Given E[X] = ${mean}, find <b>λ</b> and <b>Var(X)</b>.`,
          fields: [
            { label: 'λ', answer: lam },
            { label: 'Var(X)', answer: vr },
          ],
          hint: `E[X] = 1/λ = ${mean} ⇒ λ = 1/${mean}; Var(X) = 1/λ² = (E[X])².`,
          explain: `λ = <b>${fd(lam)}</b>; Var(X) = ${mean}<sup>2</sup> = <b>${mean * mean}</b>.`,
        }),
        numStep({
          prompt: `<b>Right tail and interval.</b> Compute P(X &gt; ${s}) = e<sup>−λ·${s}</sup> and P(${a} &lt; X &lt; ${b}) = e<sup>−λ·${a}</sup> − e<sup>−λ·${b}</sup>.`,
          fields: [
            { label: `P(X > ${s})`, answer: pGtS, tol: 0.001 },
            { label: `P(${a} < X < ${b})`, answer: pBand, tol: 0.001 },
          ],
          hint: `P(X > x) = e⁻ˣ/${mean}; for the interval, e⁻ᵃ/${mean} − e⁻ᵇ/${mean}.`,
          explain: `P(X &gt; ${s}) = e<sup>−${r4(s / mean)}</sup> ≈ <b>${f4(pGtS)}</b>; P(${a} &lt; X &lt; ${b}) ≈ <b>${f4(pBand)}</b>.`,
          viz: expSvg(lamN, [[a, b]], `P(${a} < X < ${b})`, `= ${f4(pBand)}`),
        }),
        numStep({
          prompt: `<b>Memorylessness.</b> Given the component has run for ${t} hours, what is the probability P(X &gt; ${t + s} | X &gt; ${t}) that it lasts at least ${s} more hours?`,
          fields: [{ label: `P(X > ${t + s} | X > ${t})`, answer: pGtS, tol: 0.001 }],
          hint: 'Memoryless property (Eq. 5.1): P(X > t + s | X > t) = P(X > s).',
          explain: `By memorylessness, the past ${t} hours are forgotten: P(X &gt; ${t + s} | X &gt; ${t}) = P(X &gt; ${s}) ≈ <b>${f4(pGtS)}</b>.`,
        }),
      ],
      data: { kind, mean, lam, vr, s, t, a, b, pGtS, pBand },
      solution: `λ = ${lam.html()}, Var(X) = ${mean * mean}; P(X &gt; ${s}) = P(X &gt; ${t + s} | X &gt; ${t}) ≈ <b>${f4(pGtS)}</b>; P(${a} &lt; X &lt; ${b}) ≈ <b>${f4(pBand)}</b>.`,
    };
  }

  reg({
    id: 'exponential-dist',
    topic: '5.5',
    title: 'Exponential distribution · Probabilities and memorylessness',
    description: 'Convert between mean 1/λ and rate λ, compute P(X > a) = e⁻λᵃ, interval probabilities, memorylessness P(X > s + t | X > t), and Poisson interarrival waiting.',
    options: [
      { key: 'notes', label: 'Use lecture notes examples (phone, battery, switchboard, switch)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Scenario',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'wait', label: 'Lifetime & interval probability' },
          { value: 'memoryless', label: 'Memoryless property (conditional)' },
          { value: 'calls', label: 'Poisson interarrival time' },
        ],
      },
    ],
    generate: genExponential,
  });
})();
