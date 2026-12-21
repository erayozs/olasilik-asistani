/* Bölüm 5 (ek) · Hazard Rate (5.6) ve Gamma Dağılımı (5.7) — Alıştırma Üreticileri
   Kaynak: Ross, A First Course in Probability — 5.5.1 ve 5.6.1 (notlarda yok).
   Kayıtlı 3 üretici:
     1. 'hazard-rate'   (5.6) — λ(t) = a + bt / sabit λ'dan F̄(t), P(X>s+t|X>s), verilen F/f'den λ(t), 2λ → F̄²
     2. 'gamma-basic'   (5.7) — Γ(α) değerleri, Gamma(α, λ) E/Var/PDF, E ve Var'dan (α, λ) geri bulma
     3. 'gamma-poisson' (5.7) — Tamsayı α = n ≤ 4 için Poisson toplamıyla P(T_n ≤ t) ve E/Var

   Not: Bu dosya ns.js'teki topic.drills dizisine dokunmaz; yalnızca PT.registerDrill çağırır. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Q = (n, d = 1) => new PT.Frac(n, d);
  const ONE = Q(1);

  function reg(d) {
    PT.registerDrill(d);
  }

  // ------------------------------------------------------------------ yardımcılar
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
  // Lanczos / özyineleme ile pozitif tamsayı ve yarım tamsayı Γ(α)
  function gammaVal(alpha) {
    if (Math.abs(alpha - Math.round(alpha)) < 1e-12) return fact(Math.round(alpha) - 1);
    const twoA = Math.round(2 * alpha);
    if (Math.abs(2 * alpha - twoA) < 1e-12 && twoA > 0) {
      let v = Math.sqrt(Math.PI);
      for (let k = 1; k < twoA; k += 2) v *= k / 2;
      return v;
    }
    // genel α > 0 için Lanczos (g=7)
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
  // Yarım tamsayı k/2 (k tek ≥ 1) için Γ(k/2) = c * √π olarak kesin kesir c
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

  // ------------------------------------------------------------------ inline SVG çizici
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
  // 1) hazard-rate (5.6) — λ(t) = a + bt, sabit λ, verilen F/f'den λ(t), 2λ → F̄²
  // ====================================================================================================
  function genHazardRate(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    const kind = want || rng.pick(['linear', 'const', 'from-cdf', 'double']);

    if (kind === 'linear') {
      // Temiz doğrusal λ(t) = a + bt (a ≥ 0, b > 0)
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
        caption: `Hazard rate λ(t) = ${expr} · Taralı alan = Λ(${t})`,
        subLabel: 't',
        note: `Λ(${t}) = ${pf(lamT)}`,
      });
      const vCond = svgCurve((u) => aN + bN * u, 0, xmax, [[s, s + t]], {
        yLabel: 'λ(t)',
        ticks: [...new Set([0, s, s + t, xmax])].sort((x, y) => x - y),
        caption: `Koşullu sağkalım alanı: ∫[${s}, ${s + t}] λ(u) du`,
        subLabel: 't',
        note: `P = e^(${pf(lamDiff.neg())}) ≈ ${f4(condSurv)}`,
      });
      const vSurv = svgCurve((u) => Math.exp(-(aN * u + 0.5 * bN * u * u)), 0, xmax, [], {
        yLabel: 'F̄(t)',
        ymax: 1.08,
        ticks: [...new Set([0, s, t, s + t, xmax])].sort((x, y) => x - y),
        caption: `Sağkalım fonksiyonu F̄(t) = exp(−∫₀ᵗ λ(u) du)`,
        subLabel: 't',
        note: `F̄(${t}) ≈ ${f4(survT)}`,
      });
      return {
        title: 'Hazard Rate · Doğrusal λ(t) = a + bt ve ters formül',
        statement: `<p>Bir mekanik parçanın ömrü X'in hazard rate fonksiyonu:</p>
          <div class="model">λ(t) = ${expr},    t ≥ 0</div>
          <p>Ters formül <b>F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> λ(u) du)</b> yardımıyla (a) Λ(${t}) = ∫<sub>0</sub><sup>${t}</sup> λ(u) du değerini, (b) <b>F̄(${t}) = P(X &gt; ${t})</b> ve F(${t}) değerlerini, (c) parça ${s} birim süre dayandıysa ${t} birim daha dayanma olasılığı <b>P(X &gt; ${s + t} | X &gt; ${s})</b>'i hesapla.</p>
          <p class="note">Notlarda yok (Ross 5.5.1). Sayısal cevapları 4 ondalık gir.</p>`,
        viz: vLam,
        steps: [
          numStep({
            prompt: `<b>Birikimli hazard Λ(${t}).</b> ∫<sub>0</sub><sup>${t}</sup> (${expr}) du değerini hesapla. <span class="muted">(kesin kesir veya ondalık)</span>`,
            fields: [{ label: `Λ(${t})`, answer: lamT }],
            hint: `∫₀ᵗ (a + bu) du = at + (b/2)t².`,
            explain: `Λ(${t}) = ${pf(a)}·${t} + (${pf(b)}/2)·${t}<sup>2</sup> = <b>${fd(lamT)}</b>.`,
            vizDuring: vLam,
            viz: vSurv,
          }),
          numStep({
            prompt: `<b>Sağkalım ve CDF.</b> F̄(${t}) = P(X &gt; ${t}) = e<sup>−${pf(lamT)}</sup> ve F(${t}) = 1 − F̄(${t}) değerlerini hesapla.`,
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
            prompt: `<b>Koşullu sağkalım.</b> P(X &gt; ${s + t} | X &gt; ${s}) = exp(−∫<sub>${s}</sub><sup>${s + t}</sup> λ(u) du) için önce üs olan <b>Λ(${s + t}) − Λ(${s})</b> değerini, ardından olasılığı hesapla.`,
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
              prompt: `<b>Yorum (IFR / DFR).</b> P(X &gt; ${s + t} | X &gt; ${s}) ≈ ${f4(condSurv)} ile P(X &gt; ${t}) ≈ ${f4(survT)} değerlerini karşılaştır. Bu dağılım için hangisi doğrudur?`,
              explain: `λ(t) = ${expr} artan (b = ${pf(b)} &gt; 0) olduğundan <b>IFR (artan hazard)</b> dağılımıdır; parça yaşlandıkça anlık bozulma hızı artar ve P(X &gt; ${s + t} | X &gt; ${s}) &lt; P(X &gt; ${t}) olur.`,
            },
            'Artan hazard (IFR): yaşlanan parçanın ek t süre daha dayanma olasılığı yeni parçadan düşüktür',
            [
              'Sabit hazard (hafızasız): koşullu ve koşulsuz sağkalım eşittir',
              'Azalan hazard (DFR): parça yaşlandıkça daha dayanıklı hale gelir',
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
        caption: `Sabit hazard rate λ(t) = ${pf(lam)}`,
        subLabel: 't',
        note: `∫₀ᵗ λ = ${pf(mu)}`,
      });
      return {
        title: 'Hazard Rate · Sabit λ(t) = λ ve üstel dağılım',
        statement: `<p>Bir elektronik bileşenin hazard rate fonksiyonu tüm t ≥ 0 için sabittir:</p>
          <div class="model">λ(t) = ${pf(lam)},    t ≥ 0</div>
          <p>X'in dağılımını belirle; <b>F̄(${t}) = P(X &gt; ${t})</b>, <b>F(${t})</b> ve <b>P(X &gt; ${s + t} | X &gt; ${s})</b> olasılıklarını hesapla.</p>
          <p class="note">Notlarda yok (Ross 5.5.1 · 5.5 Üstel dağılımla bağlantı).${lam.gt(1) ? ' Dikkat: λ(t) &gt; 1 olması tamamen geçerlidir!' : ''}</p>`,
        viz: vLam,
        steps: [
          choiceStep(
            {
              prompt: `<b>Dağılımı tanıma.</b> λ(t) = ${pf(lam)} sabit ise X hangi dağılıma sahiptir?`,
              explain: `F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> ${pf(lam)} ds) = e<sup>−${pf(lam)}t</sup> ⇒ X ~ <b>Exponential(λ = ${pf(lam)})</b>. Sabit hazard rate'e sahip tek sürekli dağılım üstel dağılımdır.`,
            },
            `Exponential(λ = ${pf(lam)}) — hafızasız (CFR)`,
            [
              `Uniform(0, ${pf(ONE.div(lam))}) — çünkü yoğunluk sabittir`,
              `Gamma(2, ${pf(lam)})`,
              `Geçersizdir; hazard rate dağılımı tek türlü belirlemez`,
            ]
          ),
          numStep({
            prompt: `<b>Sağkalım ve CDF.</b> F̄(${t}) = e<sup>−λ·${t}</sup> = e<sup>−${pf(mu)}</sup> ve F(${t}) = 1 − F̄(${t}) değerlerini hesapla.`,
            fields: [
              { label: `F̄(${t})`, answer: survT, tol: 0.001 },
              { label: `F(${t})`, answer: cdfT, tol: 0.001 },
            ],
            hint: `λt = ${pf(lam)} × ${t} = ${pf(mu)}; F̄(${t}) = exp(−${pf(mu)}).`,
            explain: `F̄(${t}) = e<sup>−${pf(mu)}</sup> ≈ <b>${f4(survT)}</b>; F(${t}) = 1 − e<sup>−${pf(mu)}</sup> ≈ <b>${f4(cdfT)}</b>.`,
          }),
          numStep({
            prompt: `<b>Koşullu sağkalım.</b> P(X &gt; ${s + t} | X &gt; ${s}) = exp(−∫<sub>${s}</sub><sup>${s + t}</sup> ${pf(lam)} du) kaçtır?`,
            fields: [{ label: `P(X > ${s + t} | X > ${s})`, answer: survT, tol: 0.001 }],
            hint: 'Sabit hazard ⇒ hafızasızlık: P(X > s + t | X > s) = P(X > t).',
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
          caption: `Uniform(0, ${b}) için λ(t) = 1 / (${b} − t)`,
          subLabel: 't',
          note: `λ(${t0}) = ${pf(hazVal)}`,
        });
        return {
          title: `Hazard Rate · Uniform(0, ${b}) dağılımından λ(t) bulma`,
          statement: `<p>X ~ <b>Uniform(0, ${b})</b> sürekli rastgele değişkeni veriliyor (f(t) = 1/${b}, 0 &lt; t &lt; ${b}).</p>
            <p>t = <b>${t0}</b> noktasında f(${t0}), F̄(${t0}) ve hazard rate <b>λ(${t0}) = f(${t0})/F̄(${t0})</b> değerlerini hesapla. <span class="muted">(kesin kesir veya 4 ondalık)</span></p>
            <p class="note">Notlarda yok (Ross 5.5.1).</p>`,
          viz: vLam,
          steps: [
            numStep({
              prompt: `<b>Yoğunluk ve sağkalım.</b> t = ${t0} için f(${t0}) ve F̄(${t0}) = 1 − F(${t0}) değerlerini yaz.`,
              fields: [
                { label: `f(${t0})`, answer: fVal },
                { label: `F̄(${t0})`, answer: survVal },
              ],
              hint: `Uniform(0, ${b}): f(t) = 1/${b}, F(t) = t/${b} ⇒ F̄(t) = (${b} − t)/${b}.`,
              explain: `f(${t0}) = <b>${fd(fVal)}</b>; F̄(${t0}) = (${b} − ${t0})/${b} = <b>${fd(survVal)}</b>.`,
            }),
            numStep({
              prompt: `<b>Hazard rate λ(${t0}).</b> λ(${t0}) = f(${t0}) / F̄(${t0}) değerini hesapla.`,
              fields: [{ label: `λ(${t0})`, answer: hazVal }],
              hint: `Payda F(${t0}) değil, F̄(${t0}) = ${survVal.html()}!`,
              explain: `λ(${t0}) = (1/${b}) / (${b - t0}/${b}) = 1/(${b} − ${t0}) = <b>${fd(hazVal)}</b>.`,
            }),
            choiceStep(
              {
                prompt: `<b>Uniform(0, ${b}) için λ(t) davranışı.</b> t, 0'dan ${b}'ye yaklaşırken λ(t) = 1/(${b} − t) nasıl değişir?`,
                explain: `t → ${b}<sup>−</sup> iken payda (${b} − t) → 0 olur ve λ(t) → +∞ artar (IFR). Yoğunluk f(t) = 1/${b} sabit olsa da hazard rate sabit değildir — üst sınıra yaklaştıkça bozulma neredeyse kesinleşir!`,
              },
              `t arttıkça artar (IFR) ve t → ${b}⁻ iken +∞'a gider (1'den büyük değerler alır)`,
              [
                `f(t) = 1/${b} sabit olduğu için λ(t) de tüm aralıkta sabittir`,
                `t arttıkça azalır (DFR) ve t → ${b}⁻ iken 0'a yaklaşır`,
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
          title: 'Hazard Rate · Verilen F(t)\'den λ(t) bulma (Weibull / Rayleigh)',
          statement: `<p>X sürekli rastgele değişkeninin CDF'i:</p>
            <div class="model">F(t) = 1 − e<sup>−${cStr}t²</sup>,    t ≥ 0</div>
            <p>t = <b>${t0}</b> noktasında <b>λ(${t0})</b> değerini ve koşullu sağkalım <b>P(X &gt; ${t0 + h} | X &gt; ${t0})</b> olasılığını hesapla.</p>
            <p class="note">Notlarda yok (Ross 5.5.1). İpucu: λ(t) = f(t)/F̄(t) = −(d/dt) ln F̄(t).</p>`,
          viz: vLam,
          steps: [
            numStep({
              prompt: `<b>Hazard rate λ(${t0}).</b> f(t) = F'(t) ve F̄(t) = 1 − F(t) oranından <b>λ(${t0})</b> değerini bul. <span class="muted">(üstel çarpan sadeleşir!)</span>`,
              fields: [{ label: `λ(${t0})`, answer: hazVal }],
              hint: `F̄(t) = exp(−${cStr}t²) ⇒ −(d/dt) ln F̄(t) = ${pf(c.mul(2))}t.`,
              explain: `f(t) = ${pf(c.mul(2))}t·e<sup>−${cStr}t²</sup> ve F̄(t) = e<sup>−${cStr}t²</sup> ⇒ λ(t) = ${pf(c.mul(2))}t ⇒ λ(${t0}) = <b>${fd(hazVal)}</b> (f(${t0}) ≈ ${f4(fVal)}, F̄(${t0}) ≈ ${f4(survVal)}).`,
            }),
            numStep({
              prompt: `<b>Koşullu sağkalım.</b> P(X &gt; ${t0 + h} | X &gt; ${t0}) = F̄(${t0 + h}) / F̄(${t0}) değerini hesapla.`,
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
        caption: `Pareto tipi: λ(t) = ${k} / (${c} + t) (DFR)`,
        subLabel: 't',
        note: `λ(${t0}) = ${pf(hazVal)}`,
      });
      return {
        title: 'Hazard Rate · Pareto tipi dağılımdan λ(t) bulma (DFR)',
        statement: `<p>X pozitif rastgele değişkeninin sağkalım fonksiyonu:</p>
          <div class="model">F̄(t) = P{X &gt; t} = ( ${c} / (${c} + t) )<sup>${k}</sup>,    t ≥ 0</div>
          <p>t = <b>${t0}</b> noktasında F̄(${t0}), f(${t0}) = −F̄'(${t0}) ve hazard rate <b>λ(${t0})</b> değerlerini hesapla. <span class="muted">(kesin kesir veya 4 ondalık)</span></p>
          <p class="note">Notlarda yok (Ross 5.5.1).</p>`,
        viz: vLam,
        steps: [
          numStep({
            prompt: `<b>Sağkalım ve yoğunluk.</b> t = ${t0} için F̄(${t0}) ve f(${t0}) = −F̄'(${t0}) değerlerini hesapla.`,
            fields: [
              { label: `F̄(${t0})`, answer: survVal },
              { label: `f(${t0})`, answer: fVal },
            ],
            hint: `F̄'(t) = −${k}·${c}^${k} / (${c} + t)^${k + 1} ⇒ f(t) = ${k}·${c}^${k} / (${c} + t)^${k + 1}.`,
            explain: `F̄(${t0}) = (${c}/${c + t0})<sup>${k}</sup> = <b>${fd(survVal)}</b>; f(${t0}) = ${k}·${c}<sup>${k}</sup>/${c + t0}<sup>${k + 1}</sup> = <b>${fd(fVal)}</b>.`,
          }),
          numStep({
            prompt: `<b>Hazard rate λ(${t0}).</b> λ(${t0}) = f(${t0}) / F̄(${t0}) = −(d/dt) ln F̄(t)|<sub>t=${t0}</sub> değerini bul.`,
            fields: [{ label: `λ(${t0})`, answer: hazVal }],
            hint: `ln F̄(t) = ${k} ln(${c}) − ${k} ln(${c} + t) ⇒ λ(t) = ${k} / (${c} + t).`,
            explain: `λ(t) = ${k}/(${c} + t) ⇒ λ(${t0}) = ${k}/${c + t0} = <b>${fd(hazVal)}</b>.`,
          }),
          choiceStep(
            {
              prompt: `<b>IFR / DFR sınıflaması.</b> λ(t) = ${k}/(${c} + t) fonksiyonu hangi sınıfa girer?`,
              explain: `t büyüdükçe ${k}/(${c} + t) azalır ⇒ <b>DFR (azalan hazard)</b>. Erken arızalar elendikten sonra hayatta kalan birimin anlık bozulma hızı düşer.`,
            },
            'Azalan hazard (DFR): t arttıkça anlık bozulma hızı düşer',
            [
              'Artan hazard (IFR): t arttıkça anlık bozulma hızı artar',
              'Sabit hazard (CFR): dağılım hafızasızdır',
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
      caption: `Mavi: F̄₁(t) · Turuncu kesikli: F̄₂(t) = [F̄₁(t)]^${mult}`,
      subLabel: 't',
      note: `λ₂ = ${mult}λ₁`,
    });
    return {
      title: `Hazard Rate · Orantılı hazard (λ₂ = ${mult}λ₁ · Ross Example 5c)`,
      statement: `<p>İki risk grubundan (ör. sigara içmeyenler ve içenler) 2. grubun her yaştaki anlık ölüm oranı (hazard rate), 1. grubun tam <b>${mult} katıdır</b>: <b>λ<sub>2</sub>(t) = ${mult}·λ<sub>1</sub>(t)</b>.</p>
        <p>1. gruptaki bir bireyin 70 yaşına kadar yaşama olasılığı <b>F̄<sub>1</sub>(70) = ${pf(p1)}</b>, 50 yaşına ulaşmış birinin 70'e kadar yaşama koşullu olasılığı <b>P<sub>1</sub>(X &gt; 70 | X &gt; 50) = ${pf(cond1)}</b> veriliyor.</p>
        <p>2. gruptaki birey için F̄<sub>2</sub>(70), 70'ten önce ölme olasılığı F<sub>2</sub>(70) ve koşullu sağkalım P<sub>2</sub>(X &gt; 70 | X &gt; 50) değerlerini bul.</p>
        <p class="note">Notlarda yok (Ross 5.5.1, Example 5c).</p>`,
      viz: vCmp,
      steps: [
        choiceStep(
          {
            prompt: `<b>Sağkalım ilişkisi.</b> λ<sub>2</sub>(t) = ${mult}·λ<sub>1</sub>(t) ise F̄<sub>2</sub>(t) ile F̄<sub>1</sub>(t) arasındaki doğru bağlantı hangisidir?`,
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
          prompt: `<b>70 yaşına sağkalım ve ölüm olasılığı.</b> F̄<sub>2</sub>(70) = (${pf(p1)})<sup>${mult}</sup> ve F<sub>2</sub>(70) = 1 − F̄<sub>2</sub>(70) değerlerini hesapla.`,
          fields: [
            { label: 'F̄₂(70)', answer: p2 },
            { label: 'F₂(70)', answer: fail2 },
          ],
          hint: `F̄₂(70) = (${pf(p1)})^${mult}; F₂(70) = 1 − F̄₂(70).`,
          explain: `F̄<sub>2</sub>(70) = (${pf(p1)})<sup>${mult}</sup> = <b>${fd(p2)}</b>; F<sub>2</sub>(70) = 1 − ${fd(p2)} = <b>${fd(fail2)}</b> (1. gruptaki ${pf(ONE.sub(p1))}'nin ${mult} katı DEĞİL!).`,
        }),
        numStep({
          prompt: `<b>Koşullu sağkalım.</b> P<sub>2</sub>(X &gt; 70 | X &gt; 50) olasılığını hesapla.`,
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
    title: 'Hazard rate (failure rate) · λ(t) ↔ F̄(t) ve IFR/DFR',
    description: 'Verilen λ(t) = a + bt veya sabit λ\'dan F̄(t), P(X > s + t | X > s) hesabı; Uniform/Weibull/Pareto için λ(t) bulma; orantılı hazard (λ₂ = cλ₁ ⇒ F̄₂ = F̄₁^c).',
    options: [
      {
        key: 'scenario',
        label: 'Senaryo',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'linear', label: 'Doğrusal λ(t) = a + bt' },
          { value: 'const', label: 'Sabit λ (Üstel)' },
          { value: 'from-cdf', label: 'Verilen F / f\'den λ(t) bul' },
          { value: 'double', label: 'Orantılı hazard (Ross Ex. 5c)' },
        ],
      },
    ],
    lib: { gammaVal, halfGammaCoeff, gammaPdf, poissonTailGe },
    generate: genHazardRate,
  });

  // ====================================================================================================
  // 2) gamma-basic (5.7) — Γ(α) değerleri, E/Var/PDF ve E, Var'dan (α, λ) geri bulma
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
        title: 'Gamma · Γ(α) fonksiyonu ve özyineleme',
        statement: `<p>Gamma fonksiyonu <b>Γ(α) = ∫<sub>0</sub><sup>∞</sup> e<sup>−y</sup> y<sup>α−1</sup> dy</b> için <b>Γ(α) = (α − 1)Γ(α − 1)</b>, tamsayı n ≥ 1 için <b>Γ(n) = (n − 1)!</b> ve <b>Γ(1/2) = √π ≈ 1.7725</b> veriliyor.</p>
          <p>(a) <b>Γ(${nInt})</b> değerini, (b) <b>Γ(${kHalf}/2) = c·√π</b> yazılışındaki <b>c</b> kesrini ve sayısal değerini, (c) <b>Γ(${aRatio + 2}) / Γ(${aRatio})</b> oranını hesapla.</p>
          <p class="note">Notlarda yok (Ross 5.6.1).</p>`,
        steps: [
          numStep({
            prompt: `<b>Tamsayı Γ(${nInt}).</b> Γ(n) = (n − 1)! kuralıyla <b>Γ(${nInt})</b> kaçtır?`,
            fields: [{ label: `Γ(${nInt})`, answer: gInt }],
            hint: `Γ(${nInt}) = (${nInt} − 1)! = ${nInt - 1}! (${nInt}! değil!).`,
            explain: `Γ(${nInt}) = ${nInt - 1}! = <b>${gInt.html()}</b>.`,
          }),
          numStep({
            prompt: `<b>Yarım tamsayı Γ(${kHalf}/2).</b> Γ(${kHalf}/2) = <b>c</b> · √π biçimindeki <b>c</b> rasyonel katsayısını ve yaklaşık sayısal değerini yaz.`,
            fields: [
              { label: 'c (√π katsayısı)', answer: cHalf },
              { label: `Γ(${kHalf}/2) sayısal`, answer: valHalf, tol: 0.002 },
            ],
            hint: `Γ(α) = (α − 1)Γ(α − 1) kuralını Γ(1/2) = √π\'ye ulaşana kadar uygula.`,
            explain: `Γ(${kHalf}/2) = (${cHalf.html()})·√π ⇒ c = <b>${fd(cHalf)}</b>; sayısal değer ≈ (${cHalf.dec(4)})·1.77245 ≈ <b>${f4(valHalf)}</b>.`,
          }),
          numStep({
            prompt: `<b>Özyineleme oranı.</b> Γ(${aRatio + 2}) / Γ(${aRatio}) değerini hesapla.`,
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
      // α tamsayı (2..5) veya yarım tamsayı (1/2, 3/2, 5/2); λ temiz kesir/tamsayı
      const alpha = rng.pick([Q(1), Q(2), Q(3), Q(4), Q(5), Q(3, 2), Q(5, 2)]);
      const lam = rng.pick([Q(1, 4), Q(1, 3), Q(1, 2), Q(1), Q(2), Q(3), Q(4)]);
      const ex = alpha.div(lam);
      const vr = alpha.div(lam.mul(lam));
      const ex2 = vr.add(ex.mul(ex));
      const v0 = gammaSvg(alpha.toNumber(), lam.toNumber(), [], `Gamma(α = ${pf(alpha)}, λ = ${pf(lam)})`, `E[X] = ${pf(ex)}`);

      const steps = [
        numStep({
          prompt: `<b>Beklenen değer ve varyans.</b> X ~ Gamma(α = ${pf(alpha)}, λ = ${pf(lam)}) (Ross hız parametrizasyonu) için <b>E[X]</b> ve <b>Var(X)</b> değerlerini hesapla.`,
          fields: [
            { label: 'E[X]', answer: ex },
            { label: 'Var(X)', answer: vr },
          ],
          hint: `E[X] = α / λ,  Var(X) = α / λ² (λ hız/rate parametresidir!).`,
          explain: `E[X] = (${pf(alpha)}) / (${pf(lam)}) = <b>${fd(ex)}</b>; Var(X) = (${pf(alpha)}) / (${pf(lam)})<sup>2</sup> = <b>${fd(vr)}</b>.`,
          viz: v0,
        }),
        numStep({
          prompt: `<b>İkinci moment.</b> E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup> = α(α + 1)/λ<sup>2</sup> değerini hesapla.`,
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
            prompt: `<b>PDF normalleştirme sabiti.</b> f(x) = <b>c</b> · x<sup>${aInt - 1}</sup> e<sup>−${pf(lam)}x</sup> (x ≥ 0) biçiminde yazıldığında <b>c = λ<sup>α</sup> / Γ(α)</b> kaçtır?`,
            fields: [{ label: 'c', answer: pdfConst }],
            hint: `Γ(${aInt}) = ${aInt - 1}! = ${fact(aInt - 1)}; c = (${pf(lam)})^${aInt} / ${fact(aInt - 1)}.`,
            explain: `c = (${pf(lam)})<sup>${aInt}</sup> / Γ(${aInt}) = (${lamPow.html()}) / ${fact(aInt - 1)} = <b>${fd(pdfConst)}</b>.`,
          })
        );
      } else {
        steps.push(
          choiceStep(
            {
              prompt: `<b>Özel durum kontrolü.</b> Gamma(α, λ) dağılımı için aşağıdakilerden hangisi doğrudur?`,
              explain: `α = 1 iken Gamma(1, λ) = Exponential(λ); α = n/2 ve λ = 1/2 iken Gamma(n/2, 1/2) = χ<sup>2</sup><sub>n</sub> (ki-kare) dağılımıdır.`,
            },
            'α = 1 ise Exponential(λ); α = n/2 ve λ = 1/2 ise ki-kare χ²ₙ elde edilir',
            [
              'λ = 1 ise Exponential(α) elde edilir',
              'α = n ve λ = 1/2 ise ki-kare χ²ₙ elde edilir',
              'Gamma dağılımı yalnız tamsayı α değerleri için tanımlıdır',
            ]
          )
        );
      }

      return {
        title: `Gamma(${pf(alpha)}, ${pf(lam)}) · E[X], Var(X) ve PDF`,
        statement: `<p>X ~ <b>Gamma(α = ${pf(alpha)}, λ = ${pf(lam)})</b> rastgele değişkeni veriliyor (Ross hız parametrizasyonu: f(x) = [λ<sup>α</sup>/Γ(α)] x<sup>α−1</sup> e<sup>−λx</sup>, x ≥ 0).</p>
          <p>E[X], Var(X), E[X<sup>2</sup>]${pdfConst ? ' ve PDF katsayısı c' : ''} değerlerini hesapla. <span class="muted">(kesin kesir veya 4 ondalık)</span></p>
          <p class="note">Notlarda yok (Ross 5.6.1).</p>`,
        viz: v0,
        steps,
        data: { kind, alpha, lam, ex, vr, ex2, pdfConst },
        solution: `E[X] = <b>${fd(ex)}</b>, Var(X) = <b>${fd(vr)}</b>, E[X<sup>2</sup>] = <b>${fd(ex2)}</b>${pdfConst ? `, c = <b>${fd(pdfConst)}</b>` : ''}.`,
      };
    }

    // kind === 'inverse': E[X] ve Var(X)'ten (α, λ) geri bulma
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
      title: 'Gamma · E[X] ve Var(X)\'ten (α, λ) parametrelerini bulma',
      statement: `<p>X ~ <b>Gamma(α, λ)</b> (Ross hız parametrizasyonu) rastgele değişkeninin beklenen değeri <b>E[X] = ${pf(ex)}</b> ve varyansı <b>Var(X) = ${pf(vr)}</b> veriliyor.</p>
        <p>Önce <b>λ</b> ve <b>α</b> parametrelerini geri bul; ardından E[X<sup>2</sup>] ve PDF normalleştirme sabiti c = λ<sup>α</sup>/Γ(α) değerini hesapla.</p>
        <p class="note">Notlarda yok (Ross 5.6.1).</p>`,
      steps: [
        numStep({
          prompt: `<b>Parametreleri geri bul.</b> E[X] = α/λ = ${pf(ex)} ve Var(X) = α/λ<sup>2</sup> = ${pf(vr)} denklemlerinden <b>λ</b> ve <b>α</b> değerlerini bul.`,
          fields: [
            { label: 'λ', answer: lam },
            { label: 'α', answer: alpha },
          ],
          hint: `E[X] / Var(X) = (α/λ) / (α/λ²) = λ; sonra α = λ · E[X].`,
          explain: `λ = E[X]/Var(X) = (${pf(ex)}) / (${pf(vr)}) = <b>${fd(lam)}</b>;<br>α = λ·E[X] = (${fd(lam)})·(${pf(ex)}) = <b>${alpha.html()}</b>.`,
          viz: v0,
        }),
        numStep({
          prompt: `<b>E[X<sup>2</sup>] ve PDF katsayısı c.</b> E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup> ve c = λ<sup>α</sup>/Γ(α) değerlerini hesapla.`,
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
    title: 'Gamma dağılımı · Γ(α), E[X], Var(X) ve parametre bulma',
    description: 'Tamsayı ve yarım tamsayı Γ(α) değerleri, Gamma(α, λ) beklenen değer/varyans/PDF katsayısı ve E[X], Var(X)\'ten (α, λ) geri bulma.',
    options: [
      {
        key: 'scenario',
        label: 'Senaryo',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'gamma-fn', label: 'Γ(α) fonksiyon değerleri' },
          { value: 'moments', label: 'E[X], Var(X) ve PDF' },
          { value: 'inverse', label: 'E ve Var\'dan (α, λ) bul' },
        ],
      },
    ],
    lib: { gammaVal, halfGammaCoeff, gammaPdf },
    generate: genGammaBasic,
  });

  // ====================================================================================================
  // 3) gamma-poisson (5.7) — Tamsayı α = n ≤ 4 için Poisson toplamıyla P(T_n ≤ t)
  // ====================================================================================================
  const STORIES = [
    { item: 'arıza', unit: 'saat', ctx: 'Bir sunucuya arızalar' },
    { item: 'müşteri', unit: 'saat', ctx: 'Bir gişeye müşteriler' },
    { item: 'çağrı', unit: 'dakika', ctx: 'Bir destek hattına çağrılar' },
    { item: 'sipariş', unit: 'saat', ctx: 'Bir depoya acil siparişler' },
  ];

  function genGammaPoisson(rng, opts) {
    opts = opts || {};
    const nOpt = opts.n && opts.n !== 'mix' ? Number(opts.n) : null;
    const n = nOpt || rng.pick([2, 3, 4]);
    const story = rng.pick(STORIES);
    // Temiz λ ve t seçimi → temiz μ = λt ∈ {1, 1.5, 2, 2.5, 3, 4}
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

    // Kesin kesir olarak S = Σ_{j=0}^{n-1} μ^j / j!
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
      title: `Gamma(${n}, ${pf(lam)}) · Poisson toplamıyla P(T${n} ≤ ${pf(t)})`,
      statement: `<p>${story.ctx} ${story.unit} başına ortalama <b>λ = ${pf(lam)}</b> hızla bir <b>Poisson süreci</b> olarak geliyor. Ardışık gelişler arası süreler bağımsız Exponential(${pf(lam)}) olduğundan, <b>${n}. ${story.item}</b> gerçekleşene kadar geçen toplam süre <b>T<sub>${n}</sub> ~ Gamma(n = ${n}, λ = ${pf(lam)})</b> dağılımlıdır.</p>
        <p>(a) E[T<sub>${n}</sub>] ve Var(T<sub>${n}</sub>) değerlerini bul.<br>(b) İlk <b>t = ${pf(t)} ${story.unit}</b> içinde ${n}. olayın gerçekleşme olasılığı <b>P(T<sub>${n}</sub> ≤ ${pf(t)})</b>'yi Poisson toplamıyla hesapla.</p>
        <p class="note">Notlarda yok (Ross 5.6.1 · P(T<sub>n</sub> ≤ t) = P(N(t) ≥ n)).</p>`,
      viz: v0,
      steps: [
        numStep({
          prompt: `<b>Ortalama ve varyans.</b> T<sub>${n}</sub> ~ Gamma(${n}, ${pf(lam)}) için <b>E[T<sub>${n}</sub>]</b> ve <b>Var(T<sub>${n}</sub>)</b> değerlerini hesapla.`,
          fields: [
            { label: `E[T_${n}]`, answer: ex },
            { label: `Var(T_${n})`, answer: vr },
          ],
          hint: `E[T_n] = n / λ,  Var(T_n) = n / λ².`,
          explain: `E[T<sub>${n}</sub>] = ${n} / (${pf(lam)}) = <b>${fd(ex)}</b> ${story.unit}; Var(T<sub>${n}</sub>) = ${n} / (${pf(lam)})<sup>2</sup> = <b>${fd(vr)}</b> ${story.unit}<sup>2</sup>.`,
        }),
        choiceStep(
          {
            prompt: `<b>Poisson eşdeğerliği.</b> N(${pf(t)}) ~ Poisson(λt), [0, ${pf(t)}] aralığındaki olay sayısı olsun. <b>{T<sub>${n}</sub> ≤ ${pf(t)}}</b> olayı hangisiyle birebir aynıdır?`,
            explain: `${n}. olayın t = ${pf(t)} anında veya öncesinde gerçekleşmesi, [0, ${pf(t)}] aralığında <b>en az ${n}</b> olay gerçekleşmesiyle eşdeğerdir: <b>{T<sub>${n}</sub> ≤ ${pf(t)}} ⇔ {N(${pf(t)}) ≥ ${n}}</b>.`,
          },
          `N(${pf(t)}) ≥ ${n}  (tümleyeni: N(${pf(t)}) ≤ ${n - 1})`,
          [
            `N(${pf(t)}) = ${n}  (tam ${n} olay)`,
            `N(${pf(t)}) ≤ ${n}  (en çok ${n} olay)`,
            `N(${pf(t)}) ≥ ${n + 1}  (tümleyeni: N(${pf(t)}) ≤ ${n})`,
          ]
        ),
        numStep({
          prompt: `<b>Poisson parametresi ve polinom toplamı.</b> μ = λt değerini ve P(T<sub>${n}</sub> &gt; ${pf(t)}) = e<sup>−μ</sup> · <b>S</b> yazılışındaki <b>S = ∑<sub>j=0</sub><sup>${n - 1}</sup> μ<sup>j</sup>/j!</b> değerini hesapla. <span class="muted">(kesin kesir veya ondalık)</span>`,
          fields: [
            { label: 'μ = λt', answer: mu },
            { label: `S (j=0..${n - 1})`, answer: polySum },
          ],
          hint: `μ = (${pf(lam)})·(${pf(t)}); S = ${termStrs.join(' + ')} (dikkat: üst sınır n − 1 = ${n - 1}!).`,
          explain: `μ = <b>${fd(mu)}</b>; S = ${termStrs.join(' + ')} = <b>${fd(polySum)}</b>.`,
          viz: vGt,
        }),
        numStep({
          prompt: `<b>Olasılıklar.</b> P(T<sub>${n}</sub> &gt; ${pf(t)}) = S·e<sup>−μ</sup> ve P(T<sub>${n}</sub> ≤ ${pf(t)}) = 1 − S·e<sup>−μ</sup> değerlerini 4 ondalıkla hesapla.`,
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
    title: 'Gamma(n, λ) · Poisson toplamıyla P(Tₙ ≤ t) hesabı',
    description: 'Tamsayı α = n ≤ 4 (n bağımsız Exp(λ) toplamı) için E[Tₙ], Var(Tₙ) ve P(Tₙ ≤ t) = 1 − Σ_{j<n} e⁻λᵗ(λt)ʲ/j! hesabı.',
    options: [
      {
        key: 'n',
        label: 'Olay sırası (n = α)',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık (n = 2, 3, 4)' },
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
