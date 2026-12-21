// Usage: node tests/walk-bayes-tree.test.js [seedCount]
// js/walks/bayes-tree.js (3.4 adım adım anlatım) için:
//   1) seed 0 = 1. Vize S6 (a: 3/10, 1/2; b: 257/840, 105/257; c: 31/80, 15/31),
//      H3 s.62–64 nadir hastalık (95/294), H3 s.56 / In-class 3 S2 sigorta (0.26, 6/13),
//      H5 s.19 fener (0.41; 14/41, 12/41, 15/41), H5 s.4–5 madeni paralar (odds 2/3 → 2/5)
//   2) birkaç bin rastgele seed için kesin kesir doğrulaması (Bayes + ortak payda + yeniden normalleştirme + odds)
//   3) tüm MCQ'lar: 4 farklı şık, geçerli ans, NaN/undefined yok, doğru şıkka 'why' bağlanmamış
//   4) determinizm: aynı seed → aynı senaryo
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/core/frac.js', 'js/walks/bayes-tree.js']);
const W = PT.walks['3.4'];
const F = (a, b) => (b === undefined ? PT.F(a) : new PT.Frac(a, b));

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const feq = (a, b, m) => ok(a && b && a.eq(b), `${m}: got ${a}, want ${b}`);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ');

ok(W && typeof W.mount === 'function' && W.steps.length === 9, 'walk 3.4 kayıtlı, 9 adım');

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

  // H3 s.62–64 nadir hastalık testi
  feq(sc.disease.pPos, F(147, 10000), 'H3 s.63 P(+) = 0.0147 = 147/10000');
  feq(sc.disease.ppv, F(95, 294), 'H3 s.63 P(D|+) = 95/294');
  feq(sc.disease.pDgivenNeg, F(5, 19706), 'P(D|-) = 5/19706');

  // H3 s.56 / In-class 3 S2 sigorta
  feq(sc.player.res.pE, F(13, 50), 'Sigorta P(Kaza) = 0.26 = 13/50');
  feq(sc.player.res.posts[0], F(6, 13), 'Sigorta P(Yatkın|Kaza) = 6/13');

  // 1. Vize S6 (DNA / 3 grup)
  const D = sc.dna;
  ok(D.sizes.join(',') === '5,8,7' && D.matches.join(',') === '2,3,1' && D.N === 20, 'Vize S6 boyutlar [5,8,7], eşleşmeler [2,3,1], N=20');
  // (a) Uniform seçim (5/20, 8/20, 7/20)
  feq(D.partA.priors[0], F(5, 20), 'Vize S6a P(E1) = 5/20');
  feq(D.partA.priors[1], F(8, 20), 'Vize S6a P(E2) = 8/20');
  feq(D.partA.priors[2], F(7, 20), 'Vize S6a P(E3) = 7/20');
  feq(D.partA.pE, F(3, 10), 'Vize S6a P(M) = 0.3 = 3/10');
  feq(D.partA.posts[1], F(1, 2), 'Uniform posterior P(E2|M) = 3/6 = 1/2');
  // (b) Eşit öncel (1/3, 1/3, 1/3)
  feq(D.partB.joints[0], F(2, 15), 'Vize S6b P(E1∩M) = 2/15');
  feq(D.partB.joints[1], F(1, 8), 'Vize S6b P(E2∩M) = 1/8');
  feq(D.partB.joints[2], F(1, 21), 'Vize S6b P(E3∩M) = 1/21');
  feq(D.partB.pE, F(257, 840), 'Vize S6b P(M) = 257/840');
  feq(D.partB.posts[0], F(112, 257), 'Vize S6b P(E1|M) = 112/257');
  feq(D.partB.posts[1], F(105, 257), 'Vize S6b P(E2|M) = 105/257');
  feq(D.partB.posts[2], F(40, 257), 'Vize S6b P(E3|M) = 40/257');
  // (c) Grup III elenince (1/2, 1/2)
  feq(D.partC.pE, F(31, 80), 'Vize S6c P(M) = 31/80');
  feq(D.partC.posts[0], F(16, 31), 'Vize S6c P(E1|M) = 16/31');
  feq(D.partC.posts[1], F(15, 31), 'Vize S6c P(E2|M) = 15/31');
  feq(D.partB.posts[1].div(D.partB.posts[0].add(D.partB.posts[1])), F(15, 31), 'Vize S6c yeniden normalleştirme 105/(112+105) = 15/31');

  // H5 s.19 fener
  const FL = sc.flashlight;
  feq(FL.res.pE, F(41, 100), 'Fener P(>100) = 0.41 = 41/100');
  feq(FL.res.posts[0], F(14, 41), 'Fener Tip 1 posterior = 14/41');
  feq(FL.res.posts[1], F(12, 41), 'Fener Tip 2 posterior = 12/41');
  feq(FL.res.posts[2], F(15, 41), 'Fener Tip 3 posterior = 15/41');
  ok(FL.winner === 2 && FL.likeWinner === 0, 'Fener kazanan = Tip 3 (en yüksek likelihood Tip 1 olmasına rağmen!)');

  // H5 s.4–5 madeni paralar (odds)
  const O = sc.odds;
  feq(O.priorOdds, F(2), 'Para eski odds = 2');
  feq(O.lr, F(1, 3), 'Para olabilirlik oranı = 1/3');
  feq(O.postOdds, F(2, 3), 'Para yeni odds = 2/3');
  feq(O.postP, F(2, 5), 'Para P(A|H) = 2/5');
  feq(O.pE, F(5, 12), 'Para P(H) = 5/12');

  // MCQ'lar
  checkMcq(sc.rareQ, 'seed0 rareQ');
  checkMcq(sc.flWinQ, 'seed0 flWinQ');
  sc.trapQuiz.forEach((q, i) => checkMcq(q, `seed0 trap${i}`));
  const pos = [sc.rareQ, sc.flWinQ].concat(sc.trapQuiz).map((q) => q.ans);
  ok(new Set(pos).size > 1, `seed 0 doğru şık konumları çeşitli (${pos.join(',')})`);
}

// ---------------------------------------------------------------- 2) Rastgele seed'ler
const N = +(process.argv[2] || 2500);
const stats = { dnaCtx: new Set(), flWinners: new Set(), maxDenB: 0n, maxDenC: 0n };

for (let s = 1; s <= N; s++) {
  const seed = s * 7919;
  const sc = W.scenario(seed);
  const tag = `seed ${seed}`;
  ok(!sc.def && sc.seed === seed, `${tag}: rastgele`);

  // Player (2-dal) bağımsız doğrulaması
  const P = sc.player.res;
  const pE_chk = P.priors[0].mul(P.likes[0]).add(P.priors[1].mul(P.likes[1]));
  feq(P.pE, pE_chk, `${tag}: player P(E)`);
  feq(P.posts[0], P.priors[0].mul(P.likes[0]).div(pE_chk), `${tag}: player post[0]`);
  feq(P.posts[0].add(P.posts[1]), F(1), `${tag}: player post toplamı 1`);

  // DNA (Vize S6 kalıbı) bağımsız doğrulaması
  const D = sc.dna;
  const Ntot = D.sizes[0] + D.sizes[1] + D.sizes[2];
  const Mtot = D.matches[0] + D.matches[1] + D.matches[2];
  ok(D.N === Ntot && D.totalMatch === Mtot, `${tag}: DNA toplamlar`);
  feq(D.partA.pE, F(Mtot, Ntot), `${tag}: DNA (a) P(M) = Σm/Σn`);
  feq(D.partA.posts[1], F(D.matches[1], Mtot), `${tag}: DNA (a) P(E2|M) = m2/Σm`);

  const l0 = F(D.matches[0], D.sizes[0]), l1 = F(D.matches[1], D.sizes[1]), l2 = F(D.matches[2], D.sizes[2]);
  const pMB = l0.add(l1).add(l2).div(3);
  feq(D.partB.pE, pMB, `${tag}: DNA (b) P(M)`);
  feq(D.partB.posts[1], l1.div(3).div(pMB), `${tag}: DNA (b) P(E2|M)`);
  feq(D.partB.posts[0].add(D.partB.posts[1]).add(D.partB.posts[2]), F(1), `${tag}: DNA (b) posterior toplamı 1`);

  const pMC = l0.add(l1).div(2);
  feq(D.partC.pE, pMC, `${tag}: DNA (c) P(M)`);
  feq(D.partC.posts[1], l1.div(2).div(pMC), `${tag}: DNA (c) P(E2|M)`);
  // Grup III elenince yeniden normalleştirme özdeşliği
  feq(D.partC.posts[1], D.partB.posts[1].div(D.partB.posts[0].add(D.partB.posts[1])), `${tag}: DNA (c) renorm özdeşliği`);
  ok(!D.partA.pE.eq(D.partB.pE) && !D.partA.posts[1].eq(D.partB.posts[1]), `${tag}: (a) ≠ (b)`);
  ok(D.partC.posts[1].gt(D.partB.posts[1]), `${tag}: Grup III elenince P(E2|M) artar`);
  stats.dnaCtx.add(D.ctx.id);
  if (D.partB.posts[1].d > stats.maxDenB) stats.maxDenB = D.partB.posts[1].d;
  if (D.partC.posts[1].d > stats.maxDenC) stats.maxDenC = D.partC.posts[1].d;

  // Fener (3-hipotez) bağımsız doğrulaması
  const FL = sc.flashlight;
  const fR = FL.res;
  feq(fR.priors[0].add(fR.priors[1]).add(fR.priors[2]), F(1), `${tag}: fl prior toplamı 1`);
  feq(fR.posts[0].add(fR.posts[1]).add(fR.posts[2]), F(1), `${tag}: fl post toplamı 1`);
  for (let i = 0; i < 3; i++) {
    if (i !== FL.winner) ok(fR.posts[FL.winner].gt(fR.posts[i]), `${tag}: fl tek kazanan`);
  }
  stats.flWinners.add(FL.winner);

  // Odds bağımsız doğrulaması
  const O = sc.odds;
  const pA = F(O.nA, O.nA + O.nB), pB = F(O.nB, O.nA + O.nB);
  const direct = pA.mul(O.lA).div(pA.mul(O.lA).add(pB.mul(O.lB)));
  feq(O.postP, direct, `${tag}: odds = doğrudan Bayes`);
  feq(O.postOdds.div(F(1).add(O.postOdds)), direct, `${tag}: α/(1+α) = Bayes`);

  // MCQ'lar
  checkMcq(sc.rareQ, `${tag} rareQ`);
  checkMcq(sc.flWinQ, `${tag} flWinQ`);
  sc.trapQuiz.forEach((q, i) => checkMcq(q, `${tag} trap${i}`));

  // Determinizm
  if (s <= 25) {
    const sc2 = W.scenario(seed);
    ok(sc2.dna.partB.posts[1].eq(D.partB.posts[1]) && sc2.dna.partC.posts[1].eq(D.partC.posts[1]) && sc2.odds.postP.eq(O.postP) && sc2.trapQuiz[0].ans === sc.trapQuiz[0].ans, `${tag}: deterministik`);
  }
}

console.log(`walk-bayes-tree: ${N} seed · dnaCtx={${[...stats.dnaCtx].join(',')}} · flWinners={${[...stats.flWinners].sort().join(',')}} · maxDenB=${stats.maxDenB} · maxDenC=${stats.maxDenC}`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
