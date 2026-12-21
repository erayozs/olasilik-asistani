// Usage: node tests/notes-rv-basic.test.js
// js/drills/rv-basic.js (rv-pmf-cdf, rv-cdf-to-pmf, rv-egx, rv-mean-var) ve H6 s.27-72 ders notu örnekleri için:
//   1) Tüm ders notu örneklerinin bağımsız kesin kesir doğrulaması
//   2) notes: true modunda 4 üreticinin ders notu sayılarını birebir üretmesi
//   3) Rastgele modda yüzlerce seed üzerinden bağımsız yeniden hesap ve adım cevapları denetimi
//   4) Sabit seed'li Monte Carlo doğrulaması (E[X], Var(X), E[aX+b], Var(aX+b))
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/rv-basic.js']));
const F = PT.F;
const C = PT.comb.C;

let fails = 0, passes = 0;
function ok(cond, msg) {
  if (cond) passes++;
  else { fails++; if (fails < 40) console.log('✗', msg); }
}
const eqF = (a, b, msg) => ok(F(a).eq(F(b)), `${msg}: got ${F(a).show(4)}, want ${F(b).show(4)}`);
const D = (id) => PT.drills[id];
const nums = (ex) => ex.steps.filter((s) => s.kind === 'number');

// ------------------------------------------------------------------ 1) Ders notundaki tüm örnekler (H6 s.27-72)
console.log('— ders notu örnekleri bağımsız doğrulama (H6 s.27–72)');
{
  // H6 s.28: 3 adil para
  const p3 = [1, 3, 3, 1].map((m) => F(m).div(8));
  eqF(p3.reduce((a, b) => a.add(b), F(0)), 1, '3 para toplam=1');
  // H6 s.29-30: Hayat sigortası
  const py = F('0.05'), po = F('0.10');
  const px0 = F(1).sub(py).mul(F(1).sub(po));
  const px1 = py.mul(F(1).sub(po)).add(F(1).sub(py).mul(po));
  const px2 = py.mul(po);
  eqF(px0, '0.855', 'sigorta P(X=0)');
  eqF(px1, '0.140', 'sigorta P(X=1)');
  eqF(px2, '0.005', 'sigorta P(X=2)');
  eqF(px0.add(px1).add(px2), 1, 'sigorta toplam=1');
  // H6 s.31-32: 20 toptan 4 top, X = en büyük numara
  const denom = F(C(20, 4));
  let pGt10Sum = F(0);
  for (let i = 11; i <= 20; i++) pGt10Sum = pGt10Sum.add(F(C(i - 1, 3)).div(denom));
  const pGt10Direct = F(1).sub(F(C(10, 4)).div(denom));
  eqF(pGt10Sum, pGt10Direct, '20 top P(X>10) iki yol eşit');
  eqF(pGt10Direct, '309/323', '20 top P(X>10) = 309/323');
  // H6 s.33: en çok n atış (düzeltilmiş Ross sonucu P(X=n) = (1-p)^(n-1))
  const p = F('1/3'), n = 5;
  let sumCoin = F(0);
  for (let k = 1; k < n; k++) {
    let qpow = F(1);
    for (let j = 0; j < k - 1; j++) qpow = qpow.mul(F(1).sub(p));
    sumCoin = sumCoin.add(qpow.mul(p));
  }
  let qn1 = F(1);
  for (let j = 0; j < n - 1; j++) qn1 = qn1.mul(F(1).sub(p));
  sumCoin = sumCoin.add(qn1);
  eqF(sumCoin, 1, 'en çok n atış PMF toplamı = 1');
  // H6 s.49-50: Okul otobüsleri (36, 40, 44 / 120)
  const eBus = F(36 * 36 + 40 * 40 + 44 * 44).div(120);
  eqF(eBus, '1208/30', 'okul otobüsü E[X] = 1208/30');
  ok(eBus.gt(40), 'size-biased E[X] > 40');
}

// ------------------------------------------------------------------ 2) notes: true birebir kontrol
console.log('— notes: rv-pmf-cdf (H6 s.40–41 oto galerisi)');
{
  const ex = D('rv-pmf-cdf').generate(PT.rng(1), { notes: true, mode: 'mix' });
  const d = ex.data;
  eqF(d.cVal, '6/31', 'oto galerisi k = 6/31');
  eqF(d.ps[0], '6/31', 'p(1)');
  eqF(d.ps[1], '12/31', 'p(2)');
  eqF(d.ps[2], '9/31', 'p(3)');
  eqF(d.ps[3], '4/31', 'p(4)');
  eqF(d.cdf[0], '6/31', 'F(1)');
  eqF(d.cdf[1], '18/31', 'F(2)');
  eqF(d.cdf[2], '27/31', 'F(3)');
  eqF(d.cdf[3], '1', 'F(4)');
  eqF(d.pGe, '25/31', 'P(X >= 2) = 25/31');
  eqF(d.pInterval, '21/31', 'P(1 < X <= 3) = 21/31');
  eqF(d.fMid, '18/31', 'F(2.5) = 18/31');
  const ns = nums(ex);
  eqF(ns[0].fields[0].answer, '6/31', 'adım 1 k cevabı');
  eqF(ns[2].fields[0].answer, '25/31', 'adım 3 P(X>=2) cevabı');
}

console.log('— notes: rv-cdf-to-pmf (H6 s.38–39 Şekil 4.3)');
{
  const ex = D('rv-cdf-to-pmf').generate(PT.rng(2), { notes: true });
  const d = ex.data;
  eqF(d.ps[0], '1/4', 'p(1)=1/4');
  eqF(d.ps[1], '1/2', 'p(2)=1/2');
  eqF(d.ps[2], '1/8', 'p(3)=1/8');
  eqF(d.ps[3], '1/8', 'p(4)=1/8');
  eqF(d.cdf[0], '1/4', 'F(1)=1/4');
  eqF(d.cdf[1], '3/4', 'F(2)=3/4');
  eqF(d.cdf[2], '7/8', 'F(3)=7/8');
  eqF(d.cdf[3], '1', 'F(4)=1');
  eqF(d.pOpenClosed, '5/8', 'P(1 < X <= 3) = 5/8');
  eqF(d.pClosed2, '3/4', 'P(2 <= X <= 4) = 3/4');
  eqF(d.pOpen2, '1/4', 'P(X > 2) = 1/4');
}

console.log('— notes: rv-egx (H6 s.46–48 yarışma, s.53–54 E[X²], s.57–60 stok)');
{
  let ex = D('rv-egx').generate(PT.rng(3), { notes: true, scenario: 'quad' });
  let d = ex.data;
  eqF(d.mu, '0.1', 'H6 s.53 E[X] = 0.1');
  eqF(d.eY, '0.5', 'H6 s.54 E[X²] = 0.5');
  eqF(d.gMu, '0.01', 'H6 s.54 (E[X])² = 0.01');

  ex = D('rv-egx').generate(PT.rng(3), { notes: true, scenario: 'quiz' });
  d = ex.data;
  eqF(d.e1, 168, 'yarışma önce 1: $168');
  eqF(d.e2, 176, 'yarışma önce 2: $176');
  eqF(d.crit1, 300, 'yarışma soru 1 oranı = 300');
  eqF(d.crit2, 400, 'yarışma soru 2 oranı = 400');
  ok(d.firstIs1 === false, 'yarışma: önce 2. soru seçilmeli');

  ex = D('rv-egx').generate(PT.rng(3), { notes: true, scenario: 'stock' });
  d = ex.data;
  eqF(d.crit, '3/5', 'stok kritik oranı 6/10 = 0.6');
  ok(d.sStar === 1 && d.optS === 2, 'stok F(1)=0.3 < 0.6 <= F(2)=0.65 => optS=2');
}

console.log('— notes: rv-mean-var (H6 s.51, s.67–68, s.71–72)');
{
  // Oto galerisi (H6 s.71-72)
  let ex = D('rv-mean-var').generate(PT.rng(5), { notes: true, scenario: 'dealer' });
  let d = ex.data;
  eqF(d.mu, '73/31', 'oto E[X] = 73/31');
  eqF(d.ex2, '199/31', 'oto E[X²] = 199/31');
  eqF(d.vari, '840/961', 'oto Var(X) = 840/961');
  eqF(d.eLin, '115/31', 'oto E[2X-1] = 115/31');
  eqF(d.vLin, '3360/961', 'oto Var(-2X-3) = 3360/961');
  ok(Math.abs(d.vLin.toNumber() - 3.4964) < 5e-5, 'oto Var(-2X-3) ≈ 3.4964');

  // Hilesiz zar (H6 s.67-68)
  ex = D('rv-mean-var').generate(PT.rng(5), { notes: true, scenario: 'die' });
  d = ex.data;
  eqF(d.mu, '7/2', 'zar E[X] = 7/2');
  eqF(d.ex2, '91/6', 'zar E[X²] = 91/6');
  eqF(d.vari, '35/12', 'zar Var(X) = 35/12');

  // Şekil 4.4 (H6 s.51)
  ex = D('rv-mean-var').generate(PT.rng(5), { notes: true, scenario: 'general' });
  d = ex.data;
  eqF(d.mu, '0.9', 'Şek. 4.4 E[X] = 0.9');
  eqF(d.ex2, '1.8', 'Şek. 4.4 E[X²] = 1.8');
  eqF(d.vari, '0.99', 'Şek. 4.4 Var(X) = 0.99');
}

// ------------------------------------------------------------------ 3) Rastgele mod bağımsız denetim
console.log('— rastgele mod bağımsız yeniden hesap');
function indepStats(xs, ps) {
  let sp = F(0), mu = F(0), ex2 = F(0);
  for (let i = 0; i < xs.length; i++) {
    sp = sp.add(ps[i]);
    mu = mu.add(F(xs[i]).mul(ps[i]));
    ex2 = ex2.add(F(xs[i] * xs[i]).mul(ps[i]));
  }
  let vDef = F(0);
  for (let i = 0; i < xs.length; i++) {
    const df = F(xs[i]).sub(mu);
    vDef = vDef.add(df.mul(df).mul(ps[i]));
  }
  return { sp, mu, ex2, vShort: ex2.sub(mu.mul(mu)), vDef };
}

for (let s = 1; s <= 100; s++) {
  // rv-pmf-cdf
  const ex1 = D('rv-pmf-cdf').generate(PT.rng(s * 97), { mode: 'mix', notes: false });
  const d1 = ex1.data;
  const st1 = indepStats(d1.xs, d1.ps);
  eqF(st1.sp, 1, `pmf-cdf seed=${s} sum=1`);
  const pIntCheck = d1.ps.filter((_, i) => d1.xs[i] > d1.aVal && d1.xs[i] <= d1.bVal).reduce((a, b) => a.add(b), F(0));
  eqF(d1.pInterval, pIntCheck, `pmf-cdf seed=${s} P(a<X<=b)`);

  // rv-cdf-to-pmf
  const ex2 = D('rv-cdf-to-pmf').generate(PT.rng(s * 101), { notes: false });
  const d2 = ex2.data;
  const st2 = indepStats(d2.xs, d2.ps);
  eqF(st2.sp, 1, `cdf-to-pmf seed=${s} sum=1`);
  ok(!d2.xs.includes(d2.flatPt), `cdf-to-pmf seed=${s} flatPt not in support`);

  // rv-egx
  const ex3 = D('rv-egx').generate(PT.rng(s * 103), { scenario: 'mix', notes: false });
  const d3 = ex3.data;
  if (d3.scenario === 'quad') {
    ok(!d3.eY.eq(d3.gMu), `egx quad seed=${s} E[g(X)] != g(E[X])`);
  } else if (d3.scenario === 'stock') {
    const bestP = d3.profits[d3.optS];
    ok(d3.profits.every((p, idx) => idx === d3.optS || bestP.gt(p)), `egx stock seed=${s} unique max profit`);
  } else if (d3.scenario === 'quiz') {
    ok((d3.e1.gt(d3.e2)) === d3.firstIs1, `egx quiz seed=${s} criterion matches E`);
  }

  // rv-mean-var
  const ex4 = D('rv-mean-var').generate(PT.rng(s * 107), { scenario: 'mix', notes: false });
  const d4 = ex4.data;
  const st4 = indepStats(d4.xs, d4.ps);
  eqF(st4.sp, 1, `mean-var seed=${s} sum=1`);
  eqF(d4.mu, st4.mu, `mean-var seed=${s} mu`);
  eqF(d4.ex2, st4.ex2, `mean-var seed=${s} ex2`);
  eqF(d4.vari, st4.vDef, `mean-var seed=${s} varDef == varShort`);
  eqF(d4.eLin, F(d4.aE).mul(st4.mu).add(d4.bE), `mean-var seed=${s} E[aX+b]`);
  eqF(d4.vLin, F(d4.a * d4.a).mul(st4.vDef), `mean-var seed=${s} Var(aX+b)`);
}

// ------------------------------------------------------------------ 4) Sabit seed'li Monte Carlo doğrulaması
console.log('— Monte Carlo doğrulaması (N = 60,000, oto galerisi)');
{
  const ex = D('rv-mean-var').generate(PT.rng(1), { notes: true, scenario: 'dealer' });
  const d = ex.data;
  const cdfNum = [];
  let acc = 0;
  for (const p of d.ps) { acc += p.toNumber(); cdfNum.push(acc); }
  const rng = PT.rng(20261221);
  const N = 60000;
  let sx = 0, sx2 = 0, sy = 0, sy2 = 0;
  for (let k = 0; k < N; k++) {
    const u = rng();
    let idx = 0;
    while (idx < cdfNum.length - 1 && u > cdfNum[idx]) idx++;
    const x = d.xs[idx];
    const y = d.a * x + d.b; // -2X - 3
    sx += x; sx2 += x * x;
    sy += y; sy2 += y * y;
  }
  const mX = sx / N, vX = sx2 / N - mX * mX;
  const mY = sy / N, vY = sy2 / N - mY * mY;
  ok(Math.abs(mX - d.mu.toNumber()) < 0.02, `MC E[X]: ${mX.toFixed(4)} vs ${d.mu.toNumber().toFixed(4)}`);
  ok(Math.abs(vX - d.vari.toNumber()) < 0.03, `MC Var(X): ${vX.toFixed(4)} vs ${d.vari.toNumber().toFixed(4)}`);
  ok(Math.abs(vY - d.vLin.toNumber()) < 0.08, `MC Var(-2X-3): ${vY.toFixed(4)} vs ${d.vLin.toNumber().toFixed(4)}`);
}

console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
