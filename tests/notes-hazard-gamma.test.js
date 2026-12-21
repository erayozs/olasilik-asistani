// Usage: node tests/notes-hazard-gamma.test.js
// Bölüm 5 ek konuları (5.6 Hazard Rate & 5.7 Gamma — Ross 5.5.1, 5.6.1) doğrulama testi:
//   1) Gamma PDF sayısal integrali: alan = 1, E[X] = α/λ, Var(X) = α/λ², Γ(α) değerleri, tamsayı α için CDF ↔ Poisson toplamı
//   2) Monte Carlo doğrulaması: n bağımsız Exp(λ) toplamı ↔ Gamma(n, λ) & Poisson formülü; doğrusal hazard ters-CDF örneklemesi & 2λ → F̄²
//   3) Hazard rate ters formülü doğrulaması: −F̄'(t)/F̄(t) = λ(t), ∫₀^∞ λ(t)F̄(t) dt = 1
//   4) 3 üreticinin (hazard-rate, gamma-basic, gamma-poisson) bağımsız yeniden hesabı, metin temizliği ve checkNum toleransları
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/content/cheatsheet.js', 'js/content/ch5b.js', 'js/drills/hazard-gamma.js']));
const F = PT.F;
const Q = (n, d = 1) => new PT.Frac(n, d);
const D = (id) => PT.drills[id];

let fails = 0, passes = 0;
function ok(cond, msg) {
  if (cond) passes++;
  else { fails++; if (fails < 60) console.log('✗', msg); }
}
const eqF = (a, b, msg) => ok(F(a).eq(F(b)), `${msg}: got ${F(a).show(4)}, want ${F(b).show(4)}`);
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, want ${b} (±${tol})`);
const rep = (k, v) => (typeof v === 'bigint' ? v.toString() : v);
const textOf = (ex) => JSON.stringify({ t: ex.title, s: ex.statement, st: ex.steps, so: ex.solution }, rep);

// Bağımsız bileşik Simpson integrali
function simpson(fn, a, b, N = 2000) {
  const h = (b - a) / N;
  let s = fn(a) + fn(b);
  for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * fn(a + i * h);
  return (s * h) / 3;
}
function fact(n) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
// Γ(α) bağımsız sayısal integral (y = u^2 dönüşümüyle α = 1/2'deki tekillik kalkar: Γ(α) = 2 ∫₀^∞ u^(2α−1) e^(−u²) du)
function gammaIntegral(alpha) {
  const uMax = Math.sqrt(Math.max(40, alpha + 25));
  return simpson((u) => 2 * Math.pow(u, 2 * alpha - 1) * Math.exp(-u * u), 0, uMax, 3000);
}
// Bağımsız Poisson toplamı: P(T_n ≤ t) = 1 − Σ_{j=0}^{n-1} e^(−λt)(λt)^j/j!
function poissonGammaCdf(n, lam, t) {
  const mu = lam * t;
  let s = 0;
  for (let j = 0; j < n; j++) s += Math.pow(mu, j) / fact(j);
  return 1 - Math.exp(-mu) * s;
}

// ----------------------------------------------------------------------------- 1) Gamma fonksiyonu ve Gamma PDF sayısal integrali
console.log('— Gamma fonksiyonu ve PDF sayısal integrali');
{
  // Tamsayı Γ(n) = (n-1)!
  for (const n of [1, 2, 3, 4, 5, 6]) {
    near(gammaIntegral(n), fact(n - 1), 1e-6 * fact(n - 1), `Γ(${n}) = ${n - 1}!`);
  }
  // Yarım tamsayılar: Γ(1/2)=√π, Γ(3/2)=√π/2, Γ(5/2)=3√π/4, Γ(7/2)=15√π/8
  const sqPi = Math.sqrt(Math.PI);
  near(gammaIntegral(0.5), sqPi, 1e-6, 'Γ(1/2) = √π');
  near(gammaIntegral(1.5), 0.5 * sqPi, 1e-6, 'Γ(3/2) = (1/2)√π');
  near(gammaIntegral(2.5), 0.75 * sqPi, 1e-6, 'Γ(5/2) = (3/4)√π');
  near(gammaIntegral(3.5), (15 / 8) * sqPi, 1e-6, 'Γ(7/2) = (15/8)√π');

  // Gamma(α, λ) PDF integrali = 1, E[X] = α/λ, Var(X) = α/λ² (x = u² dönüşümüyle)
  const cases = [
    [0.5, 0.5], [1, 2], [1.5, 0.5], [2, 3], [2.5, 1.5], [3, 2], [4, 0.2], [5, 1],
  ];
  for (const [alpha, lam] of cases) {
    const gA = gammaIntegral(alpha);
    const uMax = Math.sqrt((alpha + 30) / lam);
    const c = Math.pow(lam, alpha) / gA;
    // ∫₀^∞ x^m f(x) dx = 2c ∫₀^∞ u^(2(α+m)−1) e^(−λu²) du
    const mom = (m) => simpson((u) => 2 * c * Math.pow(u, 2 * (alpha + m) - 1) * Math.exp(-lam * u * u), 0, uMax, 3000);
    const area = mom(0);
    const ex = mom(1);
    const ex2 = mom(2);
    const vr = ex2 - ex * ex;
    near(area, 1, 1e-6, `Gamma(${alpha},${lam}) ∫f(x)dx = 1`);
    near(ex, alpha / lam, 1e-5 * Math.max(1, alpha / lam), `Gamma(${alpha},${lam}) E[X] = α/λ`);
    near(vr, alpha / (lam * lam), 1e-4 * Math.max(1, alpha / (lam * lam)), `Gamma(${alpha},${lam}) Var(X) = α/λ²`);
  }

  // Tamsayı α = n için sayısal ∫₀^t f(x) dx ↔ Poisson toplamı
  const cdfCases = [
    [2, 2, 1], [3, 2, 1], [4, 0.2, 15], [3, 0.5, 4], [4, 1.5, 2],
  ];
  for (const [n, lam, t] of cdfCases) {
    const f = (x) => (Math.pow(lam, n) / fact(n - 1)) * Math.pow(x, n - 1) * Math.exp(-lam * x);
    const numCdf = simpson(f, 0, t, 2000);
    const poisCdf = poissonGammaCdf(n, lam, t);
    near(numCdf, poisCdf, 1e-7, `Gamma(${n},${lam}) CDF(${t}): Simpson ↔ Poisson`);
  }
  // Özet örnekleri birebir: T₃ ~ Gamma(3, 2) P(≤1)=1−5e⁻²≈0.3233; T₄ ~ Gamma(4, 1/5) P(≤15)=1−13e⁻³≈0.3528
  near(poissonGammaCdf(3, 2, 1), 1 - 5 * Math.exp(-2), 1e-12, 'Özet örnek 2: 1 − 5e⁻²');
  near(1 - 5 * Math.exp(-2), 0.32332358, 1e-6, 'Özet örnek 2 sayısal ≈ 0.3233');
  near(poissonGammaCdf(4, 0.2, 15), 1 - 13 * Math.exp(-3), 1e-12, 'Özet örnek 3: 1 − 13e⁻³');
  near(1 - 13 * Math.exp(-3), 0.35276811, 1e-6, 'Özet örnek 3 sayısal ≈ 0.3528');
}

// ----------------------------------------------------------------------------- 2) Hazard rate ters formülü doğrulaması
console.log('— Hazard rate ters formülü doğrulaması');
{
  const families = [
    { name: 'linear 0.1+0.2t', lam: (t) => 0.1 + 0.2 * t, cum: (t) => 0.1 * t + 0.1 * t * t, tmax: 20 },
    { name: 'const Exp(2)', lam: () => 2, cum: (t) => 2 * t, tmax: 15 },
    { name: 'Weibull 2ct (c=0.5)', lam: (t) => t, cum: (t) => 0.5 * t * t, tmax: 12 },
    { name: 'Pareto 3/(2+t)', lam: (t) => 3 / (2 + t), cum: (t) => 3 * Math.log((2 + t) / 2), tmax: 400 },
  ];
  const eps = 1e-6;
  for (const fam of families) {
    const surv = (t) => Math.exp(-fam.cum(t));
    // −F̄'(t)/F̄(t) == λ(t) birkaç noktada
    for (const t of [0.5, 1.2, 2.5, 4.0]) {
      const dSurv = (surv(t + eps) - surv(t - eps)) / (2 * eps);
      const rec = -dSurv / surv(t);
      near(rec, fam.lam(t), 1e-5, `${fam.name} −F̄'(${t})/F̄(${t}) = λ(${t})`);
    }
    // ∫₀^∞ λ(t) F̄(t) dt = 1 (Pareto'nun kuyruğu 2³/(2+400)³ ≈ 1.2e-7)
    const area = simpson((t) => fam.lam(t) * surv(t), 0, fam.tmax, 4000);
    near(area, 1, 1e-4, `${fam.name} ∫₀^∞ λ(t)F̄(t) dt = 1`);
  }
  // Özet örneği: λ(t)=0.1+0.2t ⇒ F̄(2)=e⁻⁰·⁶≈0.5488, P(X>3|X>1)=e⁻¹≈0.3679
  near(Math.exp(-0.6), 0.54881164, 1e-6, 'Özet 5.6: F̄(2) = e⁻⁰·⁶ ≈ 0.5488');
  near(Math.exp(-1), 0.36787944, 1e-6, 'Özet 5.6: P(X>3|X>1) = e⁻¹ ≈ 0.3679');
  // Sigara örneği: 0.80² = 0.64, 0.85² = 0.7225
  near(0.8 * 0.8, 0.64, 1e-12, 'Ross Ex 5c: 0.80² = 0.64');
  near(0.85 * 0.85, 0.7225, 1e-12, 'Ross Ex 5c koşullu: 0.85² = 0.7225');
}

// ----------------------------------------------------------------------------- 3) Monte Carlo doğrulaması
console.log('— Monte Carlo doğrulaması');
{
  const r = PT.rng(20261221);
  const expSample = (lam) => {
    let u = r();
    while (u <= 0) u = r();
    return -Math.log(u) / lam;
  };

  // (a) n bağımsız Exp(λ) toplamı ↔ Gamma(n, λ) & Poisson CDF
  const mcCases = [
    { n: 3, lam: 2, t: 1 },
    { n: 4, lam: 0.2, t: 15 },
    { n: 2, lam: 1.5, t: 1 },
  ];
  const M = 150000;
  for (const { n, lam, t } of mcCases) {
    let sum = 0, sum2 = 0, cntLe = 0;
    for (let i = 0; i < M; i++) {
      let x = 0;
      for (let k = 0; k < n; k++) x += expSample(lam);
      sum += x;
      sum2 += x * x;
      if (x <= t) cntLe++;
    }
    const meanMC = sum / M;
    const varMC = sum2 / M - meanMC * meanMC;
    const pLeMC = cntLe / M;
    const exactMean = n / lam;
    const exactVar = n / (lam * lam);
    const exactPLe = poissonGammaCdf(n, lam, t);
    near(meanMC, exactMean, 0.02 * exactMean, `MC Gamma(${n},${lam}) E[T_${n}]`);
    near(varMC, exactVar, 0.03 * exactVar, `MC Gamma(${n},${lam}) Var(T_${n})`);
    near(pLeMC, exactPLe, 0.008, `MC Gamma(${n},${lam}) P(T_${n}≤${t}) ↔ Poisson`);
  }

  // (b) Doğrusal hazard λ(t) = 0.1 + 0.2t ters-CDF simülasyonu ve 2λ ⇒ F̄² kontrolü
  // Λ(t) = a t + (b/2) t² = E ~ Exp(1) ⇒ t = (-a + √(a² + 2bE)) / b
  const sampleLin = (a, b) => {
    const e = expSample(1);
    return (-a + Math.sqrt(a * a + 2 * b * e)) / b;
  };
  let gt2 = 0, gt1 = 0, gt3 = 0, gt2Double = 0;
  for (let i = 0; i < M; i++) {
    const x1 = sampleLin(0.1, 0.2);
    if (x1 > 2) gt2++;
    if (x1 > 1) { gt1++; if (x1 > 3) gt3++; }
    const x2 = sampleLin(0.2, 0.4); // 2 * λ(t)
    if (x2 > 2) gt2Double++;
  }
  near(gt2 / M, Math.exp(-0.6), 0.008, 'MC doğrusal hazard F̄(2) = e⁻⁰·⁶');
  near(gt3 / gt1, Math.exp(-1.0), 0.008, 'MC doğrusal hazard P(X>3|X>1) = e⁻¹');
  near(gt2Double / M, Math.pow(Math.exp(-0.6), 2), 0.008, 'MC 2λ(t) ⇒ F̄₂(2) = [F̄₁(2)]²');
}

// ----------------------------------------------------------------------------- 4) Üreticilerin bağımsız yeniden hesabı + metin/tolerans
console.log('— drill üreticileri bağımsız yeniden hesap ve tolerans kontrolü');
{
  // (a) hazard-rate: tüm 4 senaryo
  for (const scenario of ['linear', 'const', 'from-cdf', 'double']) {
    for (let s = 1; s <= 40; s++) {
      const ex = D('hazard-rate').generate(PT.rng(s * 131 + 7), { scenario });
      const d = ex.data;
      if (d.kind === 'linear') {
        const a = d.a.toNumber(), b = d.b.toNumber();
        const cum = (x) => a * x + 0.5 * b * x * x;
        near(d.lamT.toNumber(), cum(d.t), 1e-12, `hazard-rate linear Λ(t) s=${s}`);
        near(d.survT, Math.exp(-cum(d.t)), 0.0001, `hazard-rate linear F̄(t) s=${s}`);
        near(d.cdfT, 1 - d.survT, 1e-9, `hazard-rate linear F(t) s=${s}`);
        near(d.condSurv, Math.exp(-(cum(d.s + d.t) - cum(d.s))), 0.0001, `hazard-rate linear cond s=${s}`);
        ok(d.condSurv < d.survT, `hazard-rate linear IFR: cond < uncond s=${s}`);
      } else if (d.kind === 'const') {
        const mu = d.lam.toNumber() * d.t;
        near(d.mu.toNumber(), mu, 1e-12, `hazard-rate const μ s=${s}`);
        near(d.survT, Math.exp(-mu), 0.0001, `hazard-rate const F̄(t) s=${s}`);
        near(d.cdfT, 1 - d.survT, 1e-9, `hazard-rate const F(t) s=${s}`);
      } else if (d.kind === 'from-cdf') {
        if (d.sub === 'uniform') {
          eqF(d.fVal, Q(1, d.b), `hazard-rate unif f s=${s}`);
          eqF(d.survVal, Q(d.b - d.t0, d.b), `hazard-rate unif F̄ s=${s}`);
          eqF(d.hazVal, Q(1, d.b - d.t0), `hazard-rate unif λ s=${s}`);
          near(d.hazVal.toNumber(), 1 / (d.b - d.t0), 1e-12, `hazard-rate unif λ num s=${s}`);
        } else if (d.sub === 'weibull') {
          eqF(d.hazVal, d.c.mul(2 * d.t0), `hazard-rate weibull λ s=${s}`);
          const cN = d.c.toNumber();
          const wantCond = Math.exp(-cN * ((d.t0 + d.h) ** 2 - d.t0 ** 2));
          near(d.condSurv, wantCond, 0.0001, `hazard-rate weibull cond s=${s}`);
        } else if (d.sub === 'pareto') {
          const wantSurv = Math.pow(d.c / (d.c + d.t0), d.k);
          near(d.survVal.toNumber(), wantSurv, 1e-12, `hazard-rate pareto F̄ s=${s}`);
          eqF(d.hazVal, Q(d.k, d.c + d.t0), `hazard-rate pareto λ s=${s}`);
          near(d.hazVal.toNumber(), d.k / (d.c + d.t0), 1e-12, `hazard-rate pareto λ num s=${s}`);
          eqF(d.fVal, d.survVal.mul(d.hazVal), `hazard-rate pareto f=λF̄ s=${s}`);
        }
      } else if (d.kind === 'double') {
        ok(d.p1.toNumber() > 0 && d.p1.toNumber() < 1, `hazard-rate double p1∈(0,1) s=${s}`);
        near(d.p2.toNumber(), Math.pow(d.p1.toNumber(), d.mult), 1e-12, `hazard-rate double F̄₂ s=${s}`);
        eqF(d.fail2, Q(1).sub(d.p2), `hazard-rate double F₂ s=${s}`);
        near(d.cond2.toNumber(), Math.pow(d.cond1.toNumber(), d.mult), 1e-12, `hazard-rate double cond₂ s=${s}`);
      }
    }
  }

  // (b) gamma-basic: tüm 3 senaryo
  for (const scenario of ['gamma-fn', 'moments', 'inverse']) {
    for (let s = 1; s <= 40; s++) {
      const ex = D('gamma-basic').generate(PT.rng(s * 149 + 3), { scenario });
      const d = ex.data;
      if (d.kind === 'gamma-fn') {
        eqF(d.gInt, fact(d.nInt - 1), `gamma-basic Γ(n) s=${s}`);
        near(d.valHalf, gammaIntegral(d.kHalf / 2), 0.0002, `gamma-basic Γ(k/2) s=${s}`);
        eqF(d.ratioVal, d.aRatio * (d.aRatio + 1), `gamma-basic ratio s=${s}`);
      } else if (d.kind === 'moments' || d.kind === 'inverse') {
        eqF(d.ex, d.alpha.div(d.lam), `gamma-basic E[X] s=${s}`);
        eqF(d.vr, d.alpha.div(d.lam.mul(d.lam)), `gamma-basic Var(X) s=${s}`);
        eqF(d.ex2, d.vr.add(d.ex.mul(d.ex)), `gamma-basic E[X²] s=${s}`);
        if (d.pdfConst) {
          const wantC = Math.pow(d.lam.toNumber(), d.alpha.toNumber()) / fact(Number(d.alpha.n) - 1);
          near(d.pdfConst.toNumber(), wantC, 1e-10, `gamma-basic PDF c s=${s}`);
        }
      }
    }
  }

  // (c) gamma-poisson: n = 2, 3, 4
  for (const nOpt of ['2', '3', '4']) {
    for (let s = 1; s <= 40; s++) {
      const ex = D('gamma-poisson').generate(PT.rng(s * 173 + 5), { n: nOpt });
      const d = ex.data;
      ok(d.n === Number(nOpt), `gamma-poisson n=${nOpt}`);
      eqF(d.ex, F(d.n).div(d.lam), `gamma-poisson E s=${s}`);
      eqF(d.vr, F(d.n).div(d.lam.mul(d.lam)), `gamma-poisson Var s=${s}`);
      eqF(d.mu, d.lam.mul(d.t), `gamma-poisson μ s=${s}`);
      const wantLe = poissonGammaCdf(d.n, d.lam.toNumber(), d.t.toNumber());
      near(d.pLe, wantLe, 0.0001, `gamma-poisson P(T_n ≤ t) s=${s}`);
      near(d.pGt, 1 - wantLe, 0.0001, `gamma-poisson P(T_n > t) s=${s}`);
      near(d.polySum.toNumber() * Math.exp(-d.mu.toNumber()), 1 - wantLe, 1e-10, `gamma-poisson S·e⁻μ s=${s}`);
    }
  }

  // (d) Metin temizliği & PT.checkNum tolerans kontrolü
  let badTxt = 0, tolBad = 0, totalFields = 0;
  for (const id of ['hazard-rate', 'gamma-basic', 'gamma-poisson']) {
    for (let s = 1; s <= 60; s++) {
      const ex = D(id).generate(PT.rng(s * 97 + 11), {});
      const txt = textOf(ex);
      if (/undefined|NaN|Infinity|\[object/.test(txt)) { badTxt++; console.log('   bad text:', id, s); }
      for (const st of ex.steps) {
        if (st.kind !== 'number') continue;
        for (const f of st.fields) {
          totalFields++;
          const val = f.answer instanceof PT.Frac ? f.answer.toNumber() : Number(f.answer);
          const str = f.answer instanceof PT.Frac && f.answer.isInt() ? f.answer.toString() : val.toFixed(4);
          if (!PT.checkNum(str, f.answer, f.tol).ok) {
            tolBad++;
            console.log('   tol fail:', id, s, f.label, str, f.answer, f.tol);
          }
        }
      }
    }
  }
  ok(badTxt === 0, `undefined/NaN/Infinity yok (${badTxt})`);
  ok(tolBad === 0, `4 ondalık yuvarlama tüm alanlarda geçer (${tolBad}/${totalFields} başarısız)`);
}

console.log(fails ? `${fails} FAILED, ${passes} passed` : `notes-hazard-gamma OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
