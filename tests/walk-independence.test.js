// Usage: node tests/walk-independence.test.js [seedCount]
// js/walks/independence.js (3.8 adım adım anlatım) için:
//   1) seed 0 = ders notu örnekleri birebir (52 kart As & Maça, H5 s.27 2 zar E/F/G, paralel 0.97,
//      en az 1 başarı 0.5904, 5 önce 7 = 2/5, Problem of Points 11/16, Gambler's Ruin H5 s.56 = 59049/67849 ≈ 0.8703)
//   2) birkaç bin rastgele seed üzerinde tüm üretici kısıtları, bağımsız yeniden hesap, MCQ kalite kontrolü
//   3) determinizm: aynı seed → aynı senaryo
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/core/frac.js', 'js/core/comb.js', 'js/walks/independence.js']);
const W = PT.walks['3.8'];
const X = W._;
const F = (a, b) => (b === undefined ? PT.F(a) : new PT.Frac(a, b));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const eqF = (a, b, m) => ok(a.eq(F(b)), `${m}: got ${a.show(4)}, want ${F(b).show(4)}`);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const rep = (k, v) => (typeof v === 'bigint' ? v.toString() : v);

ok(W && typeof W.mount === 'function' && typeof W.scenario === 'function' && W.steps.length === 9, 'walk 3.8 kayıtlı, 9 adım');

// ---------------------------------------------------------------- 1) seed 0 (ders notu)
{
  const sc = W.scenario(0);
  ok(sc.def && sc.seed === 0, 'seed 0 = ders notu');
  // 52 kart As & Maça
  eqF(sc.table.pE, '4/52', 'seed 0 As');
  eqF(sc.table.pF, '13/52', 'seed 0 Maça');
  eqF(sc.table.pEF, '1/52', 'seed 0 Maça Ası');
  ok(sc.table.indep === true && sc.table.N === 52, 'seed 0 52 kart bağımsız');
  // H5 s.27 2 zar karşı örneği
  ok(sc.triple.a === 4 && sc.triple.b === 3, 'seed 0 H5 s.27 a=4, b=3');
  // H5 s.41–42 paralel sistem
  ok(sc.sys.topo === 'parallel', 'seed 0 paralel sistem');
  eqF(sc.sys.allFail, '0.03', 'seed 0 hepsi arızalı 0.03');
  eqF(sc.sys.rel, '0.97', 'seed 0 paralel 0.97');
  // H5 s.32–35 denemeler
  ok(sc.trials.n === 4 && sc.trials.k === 2, 'seed 0 trials n=4, k=2');
  eqF(sc.trials.pNone, '0.4096', 'seed 0 P(k=0)=0.4096');
  eqF(sc.trials.pAt1, '0.5904', 'seed 0 P(k>=1)=0.5904');
  eqF(sc.trials.pK, '0.1536', 'seed 0 P(k=2)=0.1536');
  // H5 s.43–48 5 önce 7 & Problem of Points
  ok(sc.bp.s1 === 5 && sc.bp.s2 === 7, 'seed 0 5 önce 7');
  eqF(sc.bp.pBefore, '2/5', 'seed 0 P(5 önce 7) = 2/5');
  ok(sc.bp.pn === 2 && sc.bp.pm === 3 && sc.bp.tot === 4, 'seed 0 points n=2,m=3,tot=4');
  eqF(sc.bp.pPts, '11/16', 'seed 0 P(2,3; 1/2) = 11/16');
  // H5 s.56 Gambler's Ruin
  ok(sc.gambler.i === 5 && sc.gambler.B === 10 && sc.gambler.N === 15, 'seed 0 H5 s.56 i=5, B=10, N=15');
  eqF(sc.gambler.ratio, '2/3', 'seed 0 q/p = 2/3');
  eqF(sc.gambler.fair, '1/3', 'seed 0 fair = 1/3');
  eqF(sc.gambler.ans, '59049/67849', 'seed 0 H5 s.56 = 59049/67849');
  ok(Math.abs(sc.gambler.ans.toNumber() - 0.8703) < 1e-4, 'seed 0 ≈ 0.8703');
  // Doğru şık konumları çeşitli
  const pos = [sc.defQ, sc.table.q, sc.triple.q].concat(sc.quiz).map((q) => q.ans);
  ok(new Set(pos).size > 1, `seed 0 doğru şık konumları çeşitli (${pos.join(',')})`);
}

// ---------------------------------------------------------------- 2–3) rastgele seed'ler
function checkMcq(q, tag) {
  ok(q && Array.isArray(q.opts) && q.opts.length === 4, `${tag}: 4 şık`);
  ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < 4, `${tag}: ans aralıkta`);
  const clean = q.opts.map(strip);
  ok(new Set(clean).size === 4, `${tag}: şıklar farklı → ${clean.join(' | ')}`);
  const txt = [q.q, q.ex].concat(q.opts, Object.values(q.why || {})).map(strip).join(' ');
  ok(!/NaN|undefined|Infinity/.test(txt), `${tag}: NaN/undefined yok`);
  Object.keys(q.why || {}).forEach((k) => ok(+k !== q.ans, `${tag}: doğru şıkta why yok`));
}
function enumSys3(topo, ps) {
  let tot = F(0);
  for (let m = 0; m < 8; m++) {
    const b0 = m & 1, b1 = (m >> 1) & 1, b2 = (m >> 2) & 1;
    const works = topo === 'parallel' ? (b0 || b1 || b2) : topo === 'series' ? (b0 && b1 && b2) : ((b0 && b1) || b2);
    if (!works) continue;
    let w = F(1);
    [b0, b1, b2].forEach((b, idx) => { w = w.mul(b ? ps[idx] : F(1).sub(ps[idx])); });
    tot = tot.add(w);
  }
  return tot;
}
function dpPoints(n, m, p) {
  const q = F(1).sub(p), memo = {};
  const go = (a, b) => a === 0 ? F(1) : b === 0 ? F(0) : memo[a + ',' + b] || (memo[a + ',' + b] = p.mul(go(a - 1, b)).add(q.mul(go(a, b - 1))));
  return go(n, m);
}

const N = +(process.argv[2] || 2500);
let indepCnt = 0, parCnt = 0;
for (let s = 1; s <= N; s++) {
  const seed = s * 7919;
  const sc = W.scenario(seed);
  const tag = `seed ${seed}`;
  ok(!sc.def && sc.seed === seed, `${tag}: rastgele`);
  // Tablo
  const T = sc.table;
  ok(T.a > 0 && T.b > 0 && T.c > 0 && T.d > 0 && T.a + T.b + T.c + T.d === T.N, `${tag}: tablo pozitif`);
  ok(T.indep === (T.a * T.d === T.b * T.c), `${tag}: tablo bağımsızlık === ad==bc`);
  ok(T.pEF.eq(F(T.a, T.N)) && T.prod.eq(T.pE.mul(T.pF)), `${tag}: tablo olasılıkları`);
  if (T.indep) indepCnt++;
  // Üçlü karşı örnek
  ok(sc.triple.a >= 1 && sc.triple.a <= 6 && sc.triple.a + sc.triple.b === 7, `${tag}: a+b=7`);
  // Sistem
  ok(sc.sys.rel.eq(enumSys3(sc.sys.topo, sc.sys.ps)), `${tag}: sistem == 2^3 enum`);
  if (sc.sys.topo === 'parallel') parCnt++;
  // Denemeler
  const Tr = sc.trials;
  ok(Tr.pAt1.eq(F(1).sub(Tr.pNone)) && Tr.pK.gt(F(0)) && Tr.pK.lt(F(1)), `${tag}: denemeler`);
  // Önce çıkma + Puan
  const BP = sc.bp;
  ok(BP.pBefore.eq(BP.pE.div(BP.pE.add(BP.pF))), `${tag}: before formül`);
  ok(BP.tot === BP.pn + BP.pm - 1 && BP.pPts.eq(dpPoints(BP.pn, BP.pm, BP.pp)), `${tag}: points == DP`);
  // Kumarbazın iflası: özyineleme P_i = p P_{i+1} + q P_{i-1}
  const G = sc.gambler;
  const pPrev = G.i === 1 ? F(0) : X.gamblerProb(G.i - 1, G.N, G.p);
  const pNext = G.i === G.N - 1 ? F(1) : X.gamblerProb(G.i + 1, G.N, G.p);
  ok(G.ans.eq(G.p.mul(pNext).add(G.q.mul(pPrev))), `${tag}: gambler Eq.(4.2) recurrence`);
  // Tüm MCQ'lar
  checkMcq(sc.defQ, `${tag} defQ`);
  checkMcq(sc.table.q, `${tag} tableQ`);
  checkMcq(sc.triple.q, `${tag} tripleQ`);
  sc.quiz.forEach((q, idx) => checkMcq(q, `${tag} quiz${idx}`));
  // Determinizm
  if (s <= 25) ok(JSON.stringify(W.scenario(seed), rep) === JSON.stringify(sc, rep), `${tag}: deterministik`);
}
console.log(`rastgele: ${N} seed · bağımsız tablo: ${indepCnt} · paralel devre: ${parCnt}`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
