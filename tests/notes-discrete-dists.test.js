// Usage: node tests/notes-discrete-dists.test.js
// js/drills/discrete-dists.js (4.4–4.8) + ders notu çözümlü örneklerinin birebir doğrulaması:
//   1) Week 6–8 notlarındaki tüm sayısal örnekler (exact Frac / bağımsız hesap)
//   2) Her 6 üretici (notes + rastgele modlar) üzerinde bağımsız yeniden hesap ve adım cevapları denetimi
//   3) Sabit seed'li Monte Carlo doğrulaması (Binom, Geometrik, Negatif Binom, Hipergeometrik, Multinomial, Çok değ. HG, Kutulara top)
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/discrete-dists.js']));
const F = PT.F;
const C = PT.comb.C;
const D = (id) => PT.drills[id];
const lib = D('binomial-prob').lib;

let fails = 0, passes = 0;
function ok(cond, msg) {
  if (cond) passes++;
  else { fails++; if (fails < 40) console.log('✗', msg); }
}
const eqF = (a, b, msg) => ok(F(a).eq(F(b)), `${msg}: got ${F(a).show(6)}, want ${F(b).show(6)}`);
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, want ${b} (±${tol})`);
const nums = (ex) => ex.steps.filter((s) => s.kind === 'number');

// ----------------------------------------------------------------------------- 1) Ders notlarındaki çözümlü örnekler (H6–H8)
console.log('— 1) Ders notu örnekleri (H6–H8)');
{
  // H6 s.76–77: 5 adil para
  const coins = [0, 1, 2, 3, 4, 5].map((k) => lib.binomPmfF(5, F('1/2'), k));
  eqF(coins[0], '1/32', 'H6 s.77 5 coins p(0)');
  eqF(coins[1], '5/32', 'H6 s.77 5 coins p(1)');
  eqF(coins[2], '10/32', 'H6 s.77 5 coins p(2)');
  eqF(coins[3], '10/32', 'H6 s.77 5 coins p(3)');
  eqF(coins.reduce((a, b) => a.add(b), F(0)), 1, 'H6 s.77 sum = 1');

  // H6 s.78–79: Kusurlu vidalar (n=10, p=0.01), P(X>=2) ≈ 0.004
  const exScr = D('binomial-prob').generate(PT.rng(1), { notes: true, mode: 'atleast' });
  const pScr = F(1).sub(lib.binomPmfF(10, F('1/100'), 0)).sub(lib.binomPmfF(10, F('1/100'), 1));
  eqF(exScr.data.prob, pScr, 'H6 s.79 kusurlu vidalar exact');
  near(exScr.data.prob.toNumber(), 0.004266, 1e-5, 'H6 s.79 kusurlu vidalar ≈ 0.004266');

  // H6 s.80–82: 3 zar bahis oyunu E[X] = -17/216
  const p0 = lib.binomPmfF(3, F('1/6'), 0), p1 = lib.binomPmfF(3, F('1/6'), 1), p2 = lib.binomPmfF(3, F('1/6'), 2), p3 = lib.binomPmfF(3, F('1/6'), 3);
  const eDice = p0.mul(-1).add(p1.mul(1)).add(p2.mul(2)).add(p3.mul(3));
  eqF(eDice, '-17/216', 'H6 s.82 3 zar bahis E[X] = -17/216');

  // H6 s.90: Bin(6, 0.4)
  const exBin6 = D('binomial-prob').generate(PT.rng(1), { notes: true, mode: 'atmost' });
  near(exBin6.data.pmf[0].toNumber(), 0.0467, 1e-4, 'H6 s.90 Bin(6,0.4) p(0)');
  near(exBin6.data.pmf[1].toNumber(), 0.1866, 1e-4, 'H6 s.90 Bin(6,0.4) p(1)');
  near(exBin6.data.pmf[2].toNumber(), 0.3110, 1e-4, 'H6 s.90 Bin(6,0.4) p(2)');
  near(exBin6.data.pmf[3].toNumber(), 0.2765, 1e-4, 'H6 s.90 Bin(6,0.4) p(3)');
  near(exBin6.data.pmf[4].toNumber(), 0.1382, 1e-4, 'H6 s.90 Bin(6,0.4) p(4)');
  near(exBin6.data.pmf[5].toNumber(), 0.0369, 1e-4, 'H6 s.90 Bin(6,0.4) p(5)');
  near(exBin6.data.pmf[6].toNumber(), 0.0041, 1e-4, 'H6 s.90 Bin(6,0.4) p(6)');
  ok(exBin6.data.mode === 2, 'H6 s.87/90 Bin(6,0.4) mode = ⌊2.8⌋ = 2');

  // H6 s.102–103: Banach kibrit kutusu N=5 için toplam olasılık = 1
  let banachSum = F(0);
  const Nmatch = 5;
  for (let k = 0; k <= Nmatch; k++) {
    banachSum = banachSum.add(new PT.Frac(C(2 * Nmatch - k, Nmatch), 1n).mul(lib.fracPow(F('1/2'), 2 * Nmatch - k)));
  }
  eqF(banachSum, 1, 'H6 s.103 Banach matchbox PMF sum = 1 (N=5)');

  // H6 s.106: Sigorta yüksek tansiyon (a) Geom p=0.2 P(X=6)=0.065536, (b) NegBin r=3 p=0.2 P(X=6)=0.04096
  const exGeo = D('geom-negbin').generate(PT.rng(1), { notes: true, mode: 'geom' });
  eqF(exGeo.data.p, '1/5', 'H6 s.106(a) p = 0.2');
  eqF(exGeo.data.prob, '65536/1000000', 'H6 s.106(a) P(X=6) = 0.065536');
  eqF(exGeo.data.mean, 5, 'H6 s.106(a) E[X] = 5');
  eqF(exGeo.data.variance, 20, 'H6 s.106(a) Var(X) = 20');
  const exNb = D('geom-negbin').generate(PT.rng(1), { notes: true, mode: 'negbin' });
  eqF(exNb.data.prob, '4096/100000', 'H6 s.106(b) P(X=6) = 0.04096');
  eqF(exNb.data.mean, 15, 'H6 s.106(b) E[X] = 15');
  eqF(exNb.data.variance, 60, 'H6 s.106(b) Var(X) = 60');

  // H7 s.52–53, 63–65: Poisson not örnekleri
  near(1 - lib.poissonPmf(0.5, 0), 1 - Math.exp(-0.5), 1e-12, 'H7 s.53 typo P(X>=1) = 1 - e^{-0.5}');
  near(1 - (lib.poissonPmf(4, 0) + lib.poissonPmf(4, 1) + lib.poissonPmf(4, 2)), 1 - 13 * Math.exp(-4), 1e-12, 'H7 s.64 US eq = 1 - 13e^{-4}');
  near(lib.poissonPmf(2, 0) + lib.poissonPmf(2, 1), 3 * Math.exp(-2), 1e-12, 'H7 s.65 104 eq/yr = 3e^{-2}');
  // H8 s.20: Soğuk algınlığı ilacı Bayes
  const cNum = lib.poissonPmf(3, 2) * 0.75;
  const cDen = cNum + lib.poissonPmf(5, 2) * 0.25;
  near(cNum / cDen, 0.888644, 1e-5, 'H8 s.20 cold drug P(B|C) ≈ 0.889');

  // H7 s.68–69: Parti kontrolü
  const exLot = D('hypergeom-multinom').generate(PT.rng(1), { notes: true, mode: 'hypergeom' });
  eqF(exLot.data.pAcc, '54/100', 'H7 s.69 P(accept) = 54/100');
  eqF(exLot.data.pRej, '46/100', 'H7 s.69 P(reject) = 46/100');

  // H7 s.80–81: Havalimanı 3 pist
  const exAir = D('hypergeom-multinom').generate(PT.rng(1), { notes: true, mode: 'multinom' });
  ok(exAir.data.coeff === 60n, 'H7 s.81 multinomial coeff = 60');
  near(exAir.data.prob.toNumber(), 0.1127, 1e-4, 'H7 s.81 airport P ≈ 0.1127');

  // H7 s.83: Kan grupları
  const exBlood = D('hypergeom-multinom').generate(PT.rng(1), { notes: true, mode: 'multihyper' });
  eqF(exBlood.data.prob, '3/14', 'H7 s.83 blood types = 3/14');

  // H8 s.48–53: Toplamların beklenen değeri
  const exBoxes = D('indicator-expectation').generate(PT.rng(1), { notes: true, mode: 'boxes' });
  near(exBoxes.data.eEmpty.toNumber(), 5 * Math.pow(0.8, 10), 1e-12, 'H8 s.52 10 balls 5 equal boxes E[empty]');
  near(exBoxes.data.eOne.toNumber(), 5 * 10 * 0.2 * Math.pow(0.8, 9), 1e-12, 'H8 s.53 10 balls 5 equal boxes E[exact 1]');
  const seenSum = new Set();
  for (let s = 1; s <= 30; s++) {
    const exS = D('indicator-expectation').generate(PT.rng(s), { notes: true, mode: 'sum' });
    seenSum.add(exS.data.sub);
    if (exS.data.sub === 'highways') eqF(exS.data.total, '3/2', 'H8 s.50 3 highways = 1.5');
    if (exS.data.sub === 'dice') eqF(exS.data.total, 35, 'H8 s.48 10 dice = 35');
  }
  ok(seenSum.has('highways') && seenSum.has('dice'), 'H8 s.48 & s.50 both covered in notes sum mode');
}

// ----------------------------------------------------------------------------- 2) Rastgele egzersizlerin bağımsız yeniden hesabı
console.log('— 2) Bağımsız yeniden hesap (6 üretici × çoklu seed)');
{
  for (let s = 1; s <= 50; s++) {
    // binomial-prob
    const exB = D('binomial-prob').generate(PT.rng(s * 17), { mode: 'mix', notes: false });
    const dB = exB.data;
    const stepNums = nums(exB);
    eqF(stepNums[0].fields[0].answer, dB.p.mul(dB.n), 'binom E[X]');
    eqF(stepNums[0].fields[1].answer, dB.p.mul(dB.n).mul(F(1).sub(dB.p)), 'binom Var(X)');
    eqF(stepNums[1].fields[0].answer, dB.prob, 'binom prob step == data');
    ok(stepNums[2].fields[0].answer.eq(F(Math.floor((dB.n + 1) * dB.p.toNumber()))), 'binom mode step == ⌊(n+1)p⌋');

    // poisson-prob
    const exP = D('poisson-prob').generate(PT.rng(s * 23), { mode: 'mix', notes: false });
    const dP = exP.data;
    near(dP.p0, Math.exp(-dP.lam), 1e-12, 'poisson p0');
    let chk = 0;
    if (dP.kind === 'exact') chk = lib.poissonPmf(dP.lam, dP.k);
    else if (dP.kind === 'atmost') for (let i = 0; i <= dP.k; i++) chk += lib.poissonPmf(dP.lam, i);
    else { chk = 1; for (let i = 0; i < dP.k; i++) chk -= lib.poissonPmf(dP.lam, i); }
    near(dP.prob, chk, 1e-12, 'poisson prob bağımsız');

    // geom-negbin
    const exG = D('geom-negbin').generate(PT.rng(s * 29), { mode: 'mix', notes: false });
    const dG = exG.data;
    const pNum = dG.p.toNumber();
    const expectedP = Number(C(dG.n - 1, dG.r - 1)) * Math.pow(pNum, dG.r) * Math.pow(1 - pNum, dG.n - dG.r);
    near(dG.prob.toNumber(), expectedP, 1e-12, 'geom-negbin prob bağımsız');
    near(dG.mean.toNumber(), dG.r / pNum, 1e-12, 'geom-negbin E[X]');
    near(dG.variance.toNumber(), (dG.r * (1 - pNum)) / (pNum * pNum), 1e-12, 'geom-negbin Var(X)');

    // hypergeom-multinom
    const exH = D('hypergeom-multinom').generate(PT.rng(s * 31), { mode: 'mix', notes: false });
    const dH = exH.data;
    if (dH.mode === 'hypergeom') {
      eqF(dH.prob, new PT.Frac(C(dH.m, dH.i) * C(dH.N - dH.m, dH.n - dH.i), C(dH.N, dH.n)), 'hg prob');
      // PMF toplamı = 1
      let sumHg = F(0);
      for (let x = 0; x <= dH.n; x++) sumHg = sumHg.add(lib.hypergeomPmfF(dH.n, dH.N, dH.m, x));
      eqF(sumHg, 1, 'hg PMF sum = 1');
    } else if (dH.mode === 'multinom') {
      eqF(dH.ps.reduce((a, b) => a.add(b), F(0)), 1, 'multinom sum p = 1');
      ok(dH.xs.reduce((a, b) => a + b, 0) === dH.n, 'multinom sum x = n');
    } else {
      ok(dH.as.reduce((a, b) => a + b, 0) === dH.N && dH.xs.reduce((a, b) => a + b, 0) === dH.n, 'multihyper sums');
    }

    // indicator-expectation
    const exI = D('indicator-expectation').generate(PT.rng(s * 37), { mode: 'mix', notes: false });
    const dI = exI.data;
    if (dI.mode === 'boxes') {
      const eEmp = dI.ps.reduce((acc, p) => acc + Math.pow(1 - p.toNumber(), dI.n), 0);
      const eOne = dI.ps.reduce((acc, p) => acc + dI.n * p.toNumber() * Math.pow(1 - p.toNumber(), dI.n - 1), 0);
      near(dI.eEmpty.toNumber(), eEmp, 1e-12, 'boxes E[empty]');
      near(dI.eOne.toNumber(), eOne, 1e-12, 'boxes E[exact 1]');
    } else {
      const pN = dI.p.toNumber();
      near(dI.total.toNumber(), (dI.nFlips - 1) * (pN * pN + (1 - pN) * (1 - pN)), 1e-12, 'pairs E[X]');
    }
  }

  // which-dist: tüm 9 senaryo üretiliyor mu?
  const seenDists = new Set();
  for (let s = 1; s <= 60; s++) {
    const exW = D('which-dist').generate(PT.rng(s * 41), {});
    ok(exW.steps.length === 4, 'which-dist 4 steps');
    exW.data.picked.forEach((p) => seenDists.add(p.dist));
  }
  ok(seenDists.size === 9, `which-dist covers all 9 story types (got ${seenDists.size}: ${[...seenDists].join(', ')})`);
}

// ----------------------------------------------------------------------------- 3) Sabit seed'li Monte Carlo doğrulaması
console.log('— 3) Monte Carlo doğrulaması (N = 40,000)');
{
  const r = PT.rng(20261221);
  const N = 40000;

  // Negatif Binom (r=3, p=0.2, n=6): P(X=6) = 0.04096, E[X] = 15
  let nbHit = 0, nbSum = 0;
  for (let t = 0; t < N; t++) {
    let succ = 0, trials = 0;
    while (succ < 3) { trials++; if (r() < 0.2) succ++; }
    if (trials === 6) nbHit++;
    nbSum += trials;
  }
  near(nbHit / N, 0.04096, 0.005, 'MC NegBin(3,0.2) P(X=6)');
  near(nbSum / N, 15, 0.2, 'MC NegBin(3,0.2) E[X]=15');

  // Çok değişkenli hipergeometrik (H7 s.83: 3 O, 4 A, 3 B -> 5 çekim: 1 O, 2 A, 2 B = 3/14)
  const pop = [0, 0, 0, 1, 1, 1, 1, 2, 2, 2];
  let mhHit = 0;
  for (let t = 0; t < N; t++) {
    const a = pop.slice();
    const cnt = [0, 0, 0];
    for (let j = 0; j < 5; j++) {
      const k = j + Math.floor(r() * (10 - j));
      [a[j], a[k]] = [a[k], a[j]];
      cnt[a[j]]++;
    }
    if (cnt[0] === 1 && cnt[1] === 2 && cnt[2] === 2) mhHit++;
  }
  near(mhHit / N, 3 / 14, 0.008, 'MC blood types = 3/14');

  // Kutulara top (H8 s.51-53: 10 top, 5 eşit kutu -> E[boş], E[tam 1])
  let empSum = 0, oneSum = 0;
  for (let t = 0; t < N; t++) {
    const b = [0, 0, 0, 0, 0];
    for (let j = 0; j < 10; j++) b[Math.floor(r() * 5)]++;
    for (let i = 0; i < 5; i++) {
      if (b[i] === 0) empSum++;
      if (b[i] === 1) oneSum++;
    }
  }
  near(empSum / N, 5 * Math.pow(0.8, 10), 0.015, 'MC 10 balls 5 boxes E[empty]');
  near(oneSum / N, 10 * Math.pow(0.8, 9), 0.02, 'MC 10 balls 5 boxes E[exact 1]');
}

console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
