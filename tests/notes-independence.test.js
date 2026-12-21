// Usage: node tests/notes-independence.test.js
// js/drills/independence.js (indep-check, indep-systems, indep-trials) için:
//   1) ders notlarındaki tüm örneklerin (H5 s.24–56; H6 s.1–24) birebir tam kesir doğrulaması
//   2) yüzlerce rastgele seed üzerinden bağımsız yeniden hesap (enumerasyon, DP, lineer sistem)
//   3) sabit seed'li Monte Carlo doğrulaması (yalnızca PT.rng)
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/independence.js']));
const F = (a, b) => (b === undefined ? PT.F(a) : new PT.Frac(a, b));
const D = (id) => PT.drills[id];
let fails = 0, passes = 0;
function ok(cond, msg) {
  if (cond) passes++;
  else { fails++; if (fails < 40) console.log('✗', msg); }
}
const eqF = (a, b, msg) => ok(a.eq(F(b)), `${msg}: got ${a.show(4)}, expected ${F(b).show(4)}`);

// ----------------------------------------------------------------------------- 1) Ders notu örnekleri
console.log('— notes: indep-check (H5 s.25, s.27–28)');
{
  // 52 kart As & Maça ve 2 para (mix + notes)
  const seen = new Set();
  for (let s = 1; s <= 40; s++) {
    const ex = D('indep-check').generate(PT.rng(s), { notes: true, scenario: 'dice' });
    const d = ex.data;
    seen.add(d.scenario);
    if (d.scenario === 'cards') {
      eqF(d.pE, '4/52', 'cards P(As)');
      eqF(d.pF, '13/52', 'cards P(Maça)');
      eqF(d.pEF, '1/52', 'cards P(Maça Ası)');
      ok(d.indep === true && d.pEF.eq(d.pE.mul(d.pF)), 'cards bağımsız');
    } else if (d.scenario === 'coins') {
      eqF(d.pE, '1/2', 'coins P(H1)');
      eqF(d.pF, '1/2', 'coins P(T2)');
      eqF(d.pEF, '1/4', 'coins P(H1,T2)');
      ok(d.indep === true, 'coins bağımsız');
    }
  }
  ok(seen.has('cards') && seen.has('coins'), 'notes dice/card her iki örneği de üretir: ' + [...seen]);

  // H5 s.27: 2 zar E={top=7}, F={1.=4}, G={2.=3}
  const ex3 = D('indep-check').generate(PT.rng(1), { notes: true, scenario: 'triple' });
  const d3 = ex3.data;
  eqF(d3.pE, '1/6', 'H5 s.27 P(E)');
  eqF(d3.pF, '1/6', 'H5 s.27 P(F)');
  eqF(d3.pG, '1/6', 'H5 s.27 P(G)');
  eqF(d3.pEF, '1/36', 'H5 s.27 P(EF)');
  eqF(d3.pEG, '1/36', 'H5 s.27 P(EG)');
  eqF(d3.pFG, '1/36', 'H5 s.27 P(FG)');
  eqF(d3.pEFG, '1/36', 'H5 s.27 P(EFG)');
  eqF(d3.prod3, '1/216', 'H5 s.27 P(E)P(F)P(G)');
  eqF(d3.pEgivenFG, '1', 'H5 s.27 P(E|FG) = 1');
  ok(d3.pairwise === true && d3.mutual === false, 'H5 s.27 ikili bağımsız ama üçlü değil');
}

console.log('— notes: indep-systems (H5 s.41–42)');
{
  const ex = D('indep-systems').generate(PT.rng(1), { notes: true });
  const d = ex.data;
  ok(d.topo === 'parallel' && d.ps.length === 3, 'notes parallel 3 bileşen');
  eqF(d.R.allFail, '0.03', 'P(hepsi arızalı) = 0.2*0.3*0.5 = 0.03');
  eqF(d.rel, '0.97', 'P(paralel çalışır) = 0.97');
}

console.log('— notes: indep-trials (H5 s.32–56)');
{
  // (a) En az 1 başarı & tam k başarı (H5 s.32–35)
  const exA = D('indep-trials').generate(PT.rng(1), { notes: true, scenario: 'at-least-one' });
  eqF(exA.data.pNone, '256/625', 'at-least-one (0.8)^4 = 0.4096');
  eqF(exA.data.pAtLeast1, '369/625', 'at-least-one 1-(0.8)^4 = 0.5904');
  eqF(exA.data.pExactK, '96/625', 'at-least-one C(4,2)(0.2)^2(0.8)^2 = 0.1536');

  // (b) 5 önce 7 = 2/5 (H5 s.43–45)
  const exB = D('indep-trials').generate(PT.rng(1), { notes: true, scenario: 'before' });
  ok(exB.data.s1 === 5 && exB.data.s2 === 7, 'H5 s.43: 5 before 7');
  eqF(exB.data.pE, '4/36', 'P(5) = 4/36');
  eqF(exB.data.pF, '6/36', 'P(7) = 6/36');
  eqF(exB.data.pNeither, '13/18', 'P(ne 5 ne 7) = 13/18');
  eqF(exB.data.ans, '2/5', 'H5 s.44: P(5 önce 7) = 2/5');

  // (c) Problem of Points (H5 s.46–48)
  const exP = D('indep-trials').generate(PT.rng(1), { notes: true, scenario: 'points' });
  ok(exP.data.n === 2 && exP.data.m === 3 && exP.data.tot === 4, 'points n=2, m=3 → tot=4');
  eqF(exP.data.ans, '11/16', 'points P(2,3; 1/2) = 11/16');
  // Ek kontrol: n=3, m=2, p=0.6
  eqF(D('indep-trials').lib.pointsFormula(3, 2, '0.6'), '297/625', 'points P(3,2; 0.6) = 297/625');
  eqF(D('indep-trials').lib.pointsDP(3, 2, '0.6'), '297/625', 'points DP P(3,2; 0.6) = 297/625');

  // (d) Gambler's Ruin (H5 s.56: A=5, B=10, N=15)
  const exG = D('indep-trials').generate(PT.rng(1), { notes: true, scenario: 'gambler' });
  ok(exG.data.i === 5 && exG.data.B === 10 && exG.data.N === 15, 'H5 s.56: i=5, B=10, N=15');
  eqF(exG.data.r, '2/3', 'H5 s.56: q/p = 2/3');
  eqF(exG.data.fair, '1/3', 'H5 s.56: adil p=1/2 ⇒ 1/3');
  eqF(exG.data.ans, '59049/67849', 'H5 s.56: p=0.6 ⇒ 59049/67849');
  ok(Math.abs(exG.data.ans.toNumber() - 0.8703) < 1e-4, 'H5 s.56: ≈ 0.8703 (notlarda ≈ .87)');

  // (e) Gürültülü iletişim kanalı (H5 s.36–40)
  const exC = D('indep-trials').generate(PT.rng(1), { notes: true, scenario: 'channel' });
  eqF(exC.data.pCorr, '21/25', 'channel P(doğru) = 0.84');
  // Cebirsel özdeşlik: 1 - e1 + (e1 - e0)p
  const altCorr = F(1).sub(exC.data.e1).add(exC.data.e1.sub(exC.data.e0).mul(exC.data.p));
  eqF(altCorr, exC.data.pCorr, 'channel 1 - e1 + (e1 - e0)p özdeşliği');
  eqF(exC.data.p1011, '288/625', 'channel P(1011|1011) = 0.4608');
  eqF(exC.data.pMaj0, '243/250', 'channel P(0 çözüldü | 0) = 0.972');
  eqF(exC.data.p0given101, '3/67', 'channel P(0 gönderildi | 101) = 3/67');
}

// ----------------------------------------------------------------------------- 2) Rastgele seed'lerde bağımsız doğrulama
console.log('— bağımsız doğrulama: rastgele seedler');
{
  for (let s = 1; s <= 120; s++) {
    // indep-check: tablo çapraz çarpım & Prop. 4.1
    const tEx = D('indep-check').generate(PT.rng(s * 17), { scenario: 'table' });
    const [[a, b], [c, d]] = tEx.data.counts;
    ok(tEx.data.indep === (a * d === b * c), `table seed ${s}: ad == bc`);
    ok(tEx.data.pE_Fc.eq(F(b, a + b + c + d)), `table seed ${s}: P(EFc)`);
    if (tEx.data.indep) ok(tEx.data.pE_Fc.eq(tEx.data.pE.mul(F(1).sub(tEx.data.pF))), `table seed ${s}: Prop. 4.1`);

    // indep-systems: tüm topolojiler
    for (const topo of ['parallel', 'series', 'par-of-ser', 'ser-of-par']) {
      const sEx = D('indep-systems').generate(PT.rng(s * 31 + topo.length), { topology: topo });
      const enumR = D('indep-systems').lib.enumSystem(sEx.data.topo, sEx.data.ps);
      ok(sEx.data.rel.eq(enumR), `sys ${topo} seed ${s}: formula == enum`);
    }

    // indep-trials: points (DP) & gambler (lineer sistem)
    const pEx = D('indep-trials').generate(PT.rng(s * 23), { scenario: 'points' });
    const dp = D('indep-trials').lib.pointsDP(pEx.data.n, pEx.data.m, pEx.data.p);
    ok(pEx.data.ans.eq(dp), `points seed ${s}: sum == DP`);

    const gEx = D('indep-trials').generate(PT.rng(s * 29), { scenario: 'gambler' });
    const lin = D('indep-trials').lib.gamblerLinear(gEx.data.i, gEx.data.N, gEx.data.p);
    ok(gEx.data.ans.eq(lin), `gambler seed ${s}: Eq.(4.5) == linear system`);
  }
}

// ----------------------------------------------------------------------------- 3) Monte Carlo (sabit seed)
console.log('— Monte Carlo (sabit seed)');
{
  const r = PT.rng(202638);
  const M = 100000;

  // Paralel sistem [0.8, 0.7, 0.5] → 0.97
  let okSys = 0;
  for (let t = 0; t < M; t++) if (r() < 0.8 || r() < 0.7 || r() < 0.5) okSys++;
  ok(Math.abs(okSys / M - 0.97) < 0.005, `MC parallel: ${(okSys / M).toFixed(4)} vs 0.9700`);

  // 5 önce 7 → 2/5 = 0.40
  let w5 = 0;
  for (let t = 0; t < 40000; t++) {
    while (true) {
      const sum = r.int(1, 6) + r.int(1, 6);
      if (sum === 5) { w5++; break; }
      if (sum === 7) break;
    }
  }
  ok(Math.abs(w5 / 40000 - 0.4) < 0.01, `MC 5 before 7: ${(w5 / 40000).toFixed(4)} vs 0.4000`);

  // Problem of Points n=2, m=3, p=0.5 → 11/16 = 0.6875
  let wPts = 0;
  for (let t = 0; t < M; t++) {
    let a = 0, b = 0;
    while (a < 2 && b < 3) { if (r() < 0.5) a++; else b++; }
    if (a === 2) wPts++;
  }
  ok(Math.abs(wPts / M - 11 / 16) < 0.008, `MC points(2,3,0.5): ${(wPts / M).toFixed(4)} vs 0.6875`);

  // Gambler's Ruin H5 s.56: i=5, N=15, p=0.6 → 59049/67849 ≈ 0.8703
  let wGam = 0;
  for (let t = 0; t < 25000; t++) {
    let k = 5;
    while (k > 0 && k < 15) k += r() < 0.6 ? 1 : -1;
    if (k === 15) wGam++;
  }
  ok(Math.abs(wGam / 25000 - 59049 / 67849) < 0.012, `MC gambler(5,15,0.6): ${(wGam / 25000).toFixed(4)} vs ${(59049 / 67849).toFixed(4)}`);

  // Noisy channel 101 Bayes: p=0.4, e0=0.1, e1=0.2 → 3/67 ≈ 0.0448
  let n101 = 0, n0_101 = 0;
  for (let t = 0; t < 200000; t++) {
    const sent = r() < 0.4 ? 0 : 1;
    const err = sent === 0 ? 0.1 : 0.2;
    const b1 = r() < err ? 1 - sent : sent;
    const b2 = r() < err ? 1 - sent : sent;
    const b3 = r() < err ? 1 - sent : sent;
    if (b1 === 1 && b2 === 0 && b3 === 1) { n101++; if (sent === 0) n0_101++; }
  }
  ok(Math.abs(n0_101 / n101 - 3 / 67) < 0.008, `MC channel P(0|101): ${(n0_101 / n101).toFixed(4)} vs ${(3 / 67).toFixed(4)} (n101=${n101})`);
}

console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
