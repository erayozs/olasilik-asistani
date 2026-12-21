// Usage: node tests/walk-binom-poisson.test.js [seedCount]
// js/walks/binom-poisson.js (4.5 adım adım anlatım) saf mantık testleri:
//   1) seed 0 = ders notu örnekleri birebir (H7 s.63–64 ABD depremleri, H7 s.65 104 deprem/yıl, H6 s.78–79 vidalar, H8 s.20 soğuk algınlığı ilacı)
//   2) Binom → Poisson yakınsaması: λ sabit, n↑ ⇒ maxDiff azalır; limit çarpanları özdeşliği kesin
//   3) Karar ağacı: tüm 8 yaprak erişilebilir, kırık bağlantı yok
//   4) 2000+ rastgele seed: tüm senaryolar ve MCQ'lar tutarlı, deterministik, NaN/undefined yok
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/walks/binom-poisson.js']);
const W = PT.walks['4.5'];
const X = W._;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b} (±${tol})`);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ');

ok(W && typeof W.mount === 'function' && W.steps.length === 9, 'walk 4.5 kayıtlı, 9 adım');

// ---------------------------------------------------------------- 1) seed 0 (ders notları)
{
  const sc = W.scenario(0);
  ok(sc.def && sc.seed === 0, 'seed 0 = ders notu');
  // H7 s.63–64: Batı ABD depremleri λ=2/hafta, t=2 hafta ⇒ λt=4, P(N(2)≥3) = 1 - 13e^{-4}
  ok(sc.proc.rate === 2 && sc.proc.t === 2 && sc.proc.lam === 4 && sc.proc.k === 3, 'H7 s.63 parametreleri');
  near(sc.proc.p0, Math.exp(-4), 1e-12, 'H7 s.64 P(0) = e^{-4}');
  near(sc.proc.pLe, 13 * Math.exp(-4), 1e-12, 'H7 s.64 P(<=2) = 13e^{-4}');
  near(sc.proc.pGe, 1 - 13 * Math.exp(-4), 1e-12, 'H7 s.64 P(>=3) = 1 - 13e^{-4}');
  near(sc.proc.pWait, Math.exp(-2), 1e-12, 'H7 s.64 P(T>1) = e^{-2}');

  // H6 s.78–79: Kusurlu vidalar n=10, p=0.01 ⇒ λ=0.1
  ok(sc.appr.n === 10 && sc.appr.p === 0.01 && sc.appr.lam === 0.1 && sc.appr.k === 2, 'H6 s.78 vida parametreleri');
  near(sc.appr.pBin, 1 - Math.pow(0.99, 10) - 10 * 0.01 * Math.pow(0.99, 9), 1e-12, 'H6 s.79 kesin binom');
  near(sc.appr.pPois, 1 - Math.exp(-0.1) * 1.1, 1e-12, 'Poisson(0.1) yaklaşımı');

  // H8 s.20: Soğuk algınlığı ilacı Bayes
  ok(sc.bay.prior === 0.75 && sc.bay.lam1 === 3 && sc.bay.lam0 === 5 && sc.bay.k === 2, 'H8 s.20 ilaç parametreleri');
  near(sc.bay.post, 0.888644, 1e-5, 'H8 s.20 P(B|C) ≈ 0.889');

  // H7 s.65 scaleQ doğru cevabı 3e^{-2}
  ok(strip(sc.scaleQ.opts[sc.scaleQ.ans]).includes('3e−2') || strip(sc.scaleQ.opts[sc.scaleQ.ans]).includes('0.406'), 'H7 s.65 scaleQ cevabı 3e^{-2} ≈ 0.406');
}

// ---------------------------------------------------------------- 2) Binom → Poisson yakınsama ve özdeşlikler
{
  const NS = [4, 6, 10, 20, 40, 100, 500];
  for (const lam of [1, 2, 3, 4]) {
    let prev = Infinity;
    for (const n of NS) {
      if (lam >= n) continue;
      const d = X.maxDiff(n, lam / n, lam);
      ok(d < prev, `λ=${lam}: n=${n} hata (${d.toFixed(5)}) < önceki (${prev.toFixed(5)})`);
      prev = d;
      // limit çarpanları kesin özdeşliği (H7 s.49)
      const k = 2;
      const lf = X.limitFactors(n, lam, k);
      const prod = lf.fall * ((Math.pow(lam, k) / 2) * lf.powN) / lf.powK;
      near(prod, lf.binK, 1e-12, `H7 s.49 özdeşlik λ=${lam}, n=${n}, k=${k}`);
    }
    ok(prev < 0.002, `λ=${lam}: n=500'de maks hata < 0.002 (${prev.toFixed(5)})`);
  }
}

// ---------------------------------------------------------------- 3) Karar ağacı denetimi
{
  const T = X.TREE;
  const leaves = new Set();
  const visit = (id, depth) => {
    ok(T[id] && depth < 10, `tree node ${id} valid`);
    if (T[id].leaf) { leaves.add(id); return; }
    ok(Array.isArray(T[id].opts) && T[id].opts.length >= 2, `tree node ${id} has >=2 branches`);
    T[id].opts.forEach((o) => visit(o.next, depth + 1));
  };
  visit('root', 0);
  ok(leaves.size === 8, `karar ağacı tüm 8 yaprağa ulaşır (got ${leaves.size})`);
}

// ---------------------------------------------------------------- 4) Rastgele seed'ler
function checkMcq(q, tag) {
  ok(q && Array.isArray(q.opts) && q.opts.length === 4, `${tag}: 4 şık`);
  ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < 4, `${tag}: ans aralıkta`);
  ok(new Set(q.opts.map(strip)).size === 4, `${tag}: şıklar farklı`);
  const txt = [q.q, q.ex].concat(q.opts, Object.values(q.why || {})).map(strip).join(' ');
  ok(!/NaN|undefined|Infinity/.test(txt), `${tag}: NaN/undefined yok`);
  Object.keys(q.why || {}).forEach((k) => ok(+k !== q.ans, `${tag}: doğru şıkka why bağlı değil`));
}

const N = +(process.argv[2] || 2000);
for (let s = 1; s <= N; s++) {
  const seed = s * 7919;
  const sc = W.scenario(seed);
  const tag = `seed ${seed}`;
  ok(!sc.def && sc.seed === seed, `${tag}: rastgele`);
  ok(sc.proc.lam > 0 && sc.proc.pGe > 0.05 && sc.proc.pGe < 0.99, `${tag}: proc pGe aralıkta`);
  ok(sc.appr.pPois > 0.001 && sc.appr.pPois < 0.99 && Math.abs(sc.appr.pBin - sc.appr.pPois) < 0.02, `${tag}: appr hata < 0.02`);
  ok(sc.bay.post > sc.bay.prior && sc.bay.post < 0.999, `${tag}: bayes posterior > prior`);
  checkMcq(sc.formulaQ, `${tag} formulaQ`);
  checkMcq(sc.scaleQ, `${tag} scaleQ`);
  sc.treeQs.forEach((q, i) => checkMcq(q, `${tag} treeQ${i}`));
  ok(sc.quiz.length === 5, `${tag}: 5 tuzak sorusu`);
  sc.quiz.forEach((q, i) => checkMcq(q, `${tag} quiz${i}`));
  if (s <= 20) ok(JSON.stringify(W.scenario(seed)) === JSON.stringify(sc), `${tag}: deterministik`);
}

console.log(`rastgele: ${N} seed · tüm 9 adım & 8 karar ağacı yaprağı doğrulandı`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
