// Usage: node tests/walk-conditional.test.js [seedCount]
// js/walks/conditional.js (3.1 adım adım anlatım) için:
//   1) seed 0 = Vize S7 (700 yolcu: 9/170, 7/60, 3/10, 2/5), In-class 3 S1 (hileli zar: 3/8, 13/15),
//      H3 s.38 iki zar (1/6), H3 s.51 urn (14/33), H3 s.45 Joe (2/3), H3 s.44 tablo (23/30, 23/25)
//   2) birkaç bin rastgele seed için kesin kesir doğrulaması (bağımsız enumerasyon & çarpma simetrisi)
//   3) tüm MCQ'lar: 4 farklı şık, geçerli ans, NaN/undefined yok, doğru şıkka 'why' bağlanmamış
//   4) determinizm: aynı seed → aynı senaryo
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/core/frac.js', 'js/walks/conditional.js']);
const W = PT.walks['3.1'];
const X = W._;
const F = (a, b) => (b === undefined ? PT.F(a) : new PT.Frac(a, b));

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const feq = (a, b, m) => ok(a && b && a.eq(b), `${m}: got ${a}, want ${b}`);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ');

ok(W && typeof W.mount === 'function' && W.steps.length === 9, 'walk 3.1 kayıtlı, 9 adım');

function checkMcq(q, tag) {
  ok(q && Array.isArray(q.opts) && q.opts.length === 4, `${tag}: 4 şık`);
  ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < q.opts.length, `${tag}: ans aralıkta`);
  ok(new Set(q.opts.map(strip)).size === q.opts.length, `${tag}: şıklar farklı → ${q.opts.join(' | ')}`);
  const txt = [q.q, q.ex].concat(q.opts, Object.values(q.why || {})).map(strip).join(' ');
  ok(!/\bNaN\b|\bundefined\b|\bInfinity\b/.test(txt), `${tag}: NaN/undefined yok`);
  Object.keys(q.why || {}).forEach((k) => ok(+k !== q.ans, `${tag}: doğru şıkka 'why' bağlanmamış`));
}

// ---------------------------------------------------------------- 1) seed 0 = vize / ders notları birebir
{
  const sc = W.scenario(0);
  ok(sc.def && sc.seed === 0, 'seed 0 = vize/notlar');

  // 1. Vize S7 (700 yolcu)
  const T = sc.table;
  ok(T.N === 700, 'Vize S7 toplam 700 yolcu');
  ok(T.rowTot[0] === 340 && T.rowTot[1] === 360, 'Vize S7 satır toplamları 340, 360');
  ok(T.colTot[0] === 410 && T.colTot[1] === 230 && T.colTot[2] === 60, 'Vize S7 sütun toplamları 410, 230, 60');
  ok(T.nUnion === 290 && T.nDUnion === 116, 'Vize S7b premium = 290, iç hat premium = 116');
  feq(T.pFgivenD, F(9, 170), 'Vize S7a P(F|D) = 9/170');
  feq(T.pFgivenN, F(7, 60), 'Vize S7a P(F|N) = 7/60');
  feq(T.pDgivenF, F(3, 10), 'Ters yön P(D|F) = 18/60 = 3/10');
  feq(T.pDgivenUnion, F(2, 5), 'Vize S7b P(D|B∪F) = 116/290 = 2/5');
  feq(T.pFandD, F(9, 350), 'Ortak P(F∩D) = 18/700 = 9/350');

  // H3 s.38 iki adil zar
  feq(sc.fairDice.res.pGiven, F(1, 6), 'H3 s.38 P(toplam=8 | ilk=3) = 1/6');
  feq(sc.fairDice.res.pRev, F(1, 5), 'Ters yön P(ilk=3 | toplam=8) = 1/5');

  // In-class 3 S1 hileli zar (k=2, d1 adil, d2 çift = 2×tek)
  const B = sc.biasedDice;
  ok(B.k === 2 && B.sumMin === 9 && B.totalW === 54, 'In-class 3 S1 k=2, toplam≥9, payda 54');
  feq(B.pOddD2, F(1, 9), 'd2 tek = 1/9');
  feq(B.pEvenD2, F(2, 9), 'd2 çift = 2/9');
  feq(B.partA.pCond, F(16, 54), 'In-class 3a P(Sum≥9) = 16/54 = 8/27');
  feq(B.partA.pBoth, F(6, 54), 'In-class 3a P(ikisi çift ∩ Sum≥9) = 6/54 = 1/9');
  feq(B.partA.pGiven, F(3, 8), 'In-class 3a P(ikisi çift | Sum≥9) = 3/8');
  feq(B.partAFair.pGiven, F(3, 10), 'Adil zar karşılaştırması P(ikisi çift | Sum≥9) = 3/10');
  feq(B.partB.pCond, F(45, 54), 'In-class 3b P(çarpım çift) = 45/54 = 5/6');
  feq(B.partB.pBoth, F(39, 54), 'In-class 3b P(farklı ∩ çarpım çift) = 39/54 = 13/18');
  feq(B.partB.pGiven, F(13, 15), 'In-class 3b P(farklı | çarpım çift) = 13/15');
  feq(B.partBFair.pGiven, F(8, 9), 'Adil zar karşılaştırması P(farklı | çarpım çift) = 24/27 = 8/9');

  // H3 s.51 urn (8 kırmızı, 4 beyaz)
  const U = sc.urn;
  ok(U.red === 8 && U.white === 4, 'H3 s.51 urn 8K 4B');
  feq(U.pR1, F(2, 3), 'P(R1) = 8/12 = 2/3');
  feq(U.pR2givenR1, F(7, 11), 'P(R2|R1) = 7/11');
  feq(U.pRR, F(14, 33), 'P(R1R2) = 14/33');
  feq(U.pRRwithRep, F(4, 9), 'Yerine koymalı (8/12)² = 4/9');

  // H3 s.45–46 Joe'nun anahtarı & H3 s.44 tablo
  feq(sc.key.pRgivenLc, F(2, 3), 'Joe P(R|Lᶜ) = 2/3');
  feq(sc.key.pOgivenLc, F(1, 3), 'Joe P(O|Lᶜ) = 1/3');
  feq(sc.town.pMgivenE, F(23, 30), 'H3 s.44 P(M|E) = 23/30');
  feq(sc.town.pEgivenM, F(23, 25), 'H3 s.44 P(E|M) = 23/25');

  // Seed 0 MCQ kontrolü
  checkMcq(sc.introQ, 'seed0 introQ');
  checkMcq(sc.defQ, 'seed0 defQ');
  checkMcq(sc.s7CompQ, 'seed0 s7CompQ');
  sc.trapQuiz.forEach((q, i) => checkMcq(q, `seed0 trap${i}`));
  const pos = [sc.introQ, sc.defQ, sc.s7CompQ].concat(sc.trapQuiz).map((q) => q.ans);
  ok(new Set(pos).size > 1, `seed 0 doğru şık konumları çeşitli (${pos.join(',')})`);
}

// ---------------------------------------------------------------- 2) Rastgele seed'ler
const N = +(process.argv[2] || 2500);
const stats = { ctxs: new Set(), ks: new Set(), sumMins: new Set() };

for (let s = 1; s <= N; s++) {
  const seed = s * 7919;
  const sc = W.scenario(seed);
  const tag = `seed ${seed}`;
  ok(!sc.def && sc.seed === seed, `${tag}: rastgele`);

  // Tablo bağımsız kesin kesir doğrulaması
  const T = sc.table;
  const r0 = T.counts[0][0] + T.counts[0][1] + T.counts[0][2];
  const r1 = T.counts[1][0] + T.counts[1][1] + T.counts[1][2];
  const c2 = T.counts[0][2] + T.counts[1][2];
  const uTot = T.counts[0][1] + T.counts[0][2] + T.counts[1][1] + T.counts[1][2];
  const dU = T.counts[0][1] + T.counts[0][2];
  ok(T.N === r0 + r1 && T.rowTot[0] === r0 && T.rowTot[1] === r1, `${tag}: tablo toplamları`);
  feq(T.pFgivenD, F(T.counts[0][2], r0), `${tag}: P(F|D)`);
  feq(T.pFgivenN, F(T.counts[1][2], r1), `${tag}: P(F|N)`);
  feq(T.pDgivenF, F(T.counts[0][2], c2), `${tag}: P(D|F)`);
  feq(T.pDgivenUnion, F(dU, uTot), `${tag}: P(D|B∪F)`);
  feq(T.pD.mul(T.pFgivenD), T.pF.mul(T.pDgivenF), `${tag}: çarpma kuralı simetrisi`);
  ok(!T.pFgivenD.eq(T.pDgivenF), `${tag}: P(F|D) ≠ P(D|F)`);
  ok(!T.pFgivenD.eq(T.pFgivenN), `${tag}: P(F|D) ≠ P(F|N)`);
  stats.ctxs.add(T.ctx.id);

  // Hileli zar bağımsız 36-hücre enumerasyonu
  const B = sc.biasedDice;
  let wSumGe = 0, wBothEvenGe = 0, wProdEven = 0, wDiffEven = 0, totW = 0;
  for (let d1 = 1; d1 <= 6; d1++) {
    for (let d2 = 1; d2 <= 6; d2++) {
      const w = d2 % 2 === 0 ? B.k : 1;
      totW += w;
      if (d1 + d2 >= B.sumMin) {
        wSumGe += w;
        if (d1 % 2 === 0 && d2 % 2 === 0) wBothEvenGe += w;
      }
      if ((d1 * d2) % 2 === 0) {
        wProdEven += w;
        if (d1 !== d2) wDiffEven += w;
      }
    }
  }
  ok(B.totalW === totW, `${tag}: toplam ağırlık`);
  feq(B.partA.pCond, F(wSumGe, totW), `${tag}: hileli P(B)`);
  feq(B.partA.pGiven, F(wBothEvenGe, wSumGe), `${tag}: hileli P(A|B)`);
  feq(B.partB.pCond, F(wProdEven, totW), `${tag}: hileli P(B')`);
  feq(B.partB.pGiven, F(wDiffEven, wProdEven), `${tag}: hileli P(A'|B')`);
  ok(!B.partA.pGiven.eq(B.partAFair.pGiven), `${tag}: hileli ≠ adil (a)`);
  stats.ks.add(B.k); stats.sumMins.add(B.sumMin);

  // Urn bağımsız doğrulaması
  const U = sc.urn;
  feq(U.pRR, F(U.red * (U.red - 1), U.N * (U.N - 1)), `${tag}: urn C(r,2)/C(N,2)`);
  feq(U.pRR.add(U.pRW).add(U.pWR).add(U.pWW), F(1), `${tag}: urn yaprakları toplamı 1`);

  // Anahtar bağımsız doğrulaması
  const K = sc.key;
  feq(K.pRgivenLc, F(K.bPct, 100 - K.aPct), `${tag}: key P(R|Lᶜ)`);
  feq(K.pRgivenLc.add(K.pOgivenLc), F(1), `${tag}: key toplam 1`);

  // MCQ'lar
  checkMcq(sc.introQ, `${tag} introQ`);
  checkMcq(sc.defQ, `${tag} defQ`);
  checkMcq(sc.s7CompQ, `${tag} s7CompQ`);
  sc.trapQuiz.forEach((q, i) => checkMcq(q, `${tag} trap${i}`));

  // Determinizm (ilk 25 seed)
  if (s <= 25) {
    const sc2 = W.scenario(seed);
    ok(sc2.table.pFgivenD.eq(T.pFgivenD) && sc2.biasedDice.partA.pGiven.eq(B.partA.pGiven) && sc2.urn.pRR.eq(U.pRR) && sc2.trapQuiz[0].ans === sc.trapQuiz[0].ans, `${tag}: deterministik`);
  }
}

console.log(`walk-conditional: ${N} seed · tablolar={${[...stats.ctxs].join(',')}} · k∈{${[...stats.ks].sort().join(',')}} · sumMin∈{${[...stats.sumMins].sort().join(',')}}`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
