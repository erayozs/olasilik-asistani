// Usage: node tests/walk-stars-bars.test.js [seedCount]
// js/walks/stars-bars.js (1.6 adım adım anlatım) için:
//   1) seed 0 = ders notu (H1 s.90–96, s.106) + 1. Vize Soru 3a–c birebir (2380, 35, 15; IE: 2380 − 3575 + 1260 − 50 = 15)
//   2) birkaç bin seed: bağımsız brute-force enumerasyon & DP ile birebir doğrulama
//   3) çoktan seçmeli denetimleri: 4 farklı şık, geçerli ans, NaN/undefined yok, why doğru şıkta değil
//   4) determinizm: aynı seed -> aynı senaryo
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/core/frac.js', 'js/core/comb.js', 'js/walks/stars-bars.js']);
const W = PT.walks['1.6'];
const X = W._;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ');

// Bağımsız brute-force tamsayı çözümleri enumerasyonu: x_1+...+x_r = n (veya <= n), lo <= x_i <= hi
function bruteCount(r, n, lo, hi, atMost) {
  let count = 0n;
  const hiVal = hi == null ? n : hi;
  (function rec(idx, left) {
    if (idx === r) {
      if (atMost || left === 0) count++;
      return;
    }
    const rem = r - idx - 1;
    const minV = Math.max(lo, atMost ? lo : left - rem * hiVal);
    const maxV = Math.min(hiVal, left - rem * lo);
    for (let v = minV; v <= maxV; v++) rec(idx + 1, left - v);
  })(0, n);
  return count;
}

// Bağımsız DP çözücü (büyük sayılar için hızlı ve tam kesin)
function dpCount(r, n, lo, hi, atMost) {
  const hiVal = hi == null ? n : hi;
  let dp = Array(n + 1).fill(0n);
  dp[0] = 1n;
  for (let box = 0; box < r; box++) {
    const ndp = Array(n + 1).fill(0n);
    for (let s = 0; s <= n; s++) {
      if (dp[s] === 0n) continue;
      const lim = Math.min(hiVal, n - s);
      for (let v = lo; v <= lim; v++) ndp[s + v] += dp[s];
    }
    dp = ndp;
  }
  if (!atMost) return dp[n];
  return dp.reduce((a, b) => a + b, 0n);
}

ok(W && typeof W.mount === 'function' && W.steps.length === 9, 'walk 1.6 kayıtlı, 9 adım');

// ---------------------------------------------------------------- 1) seed 0 (notlar + 1. Vize S3a–c)
{
  const sc = W.scenario(0);
  ok(sc.def && sc.seed === 0, 'seed 0 = ders notu & vize');

  // H1 s.94 balık örneği: 4 tür, 10 balık -> C(13,3) = 286
  ok(sc.posQ.n === 10 && sc.posQ.r === 4 && sc.posQ.count === 286n, 'H1 s.94 balık: C(13,3) = 286');
  ok(sc.posQ.opts[sc.posQ.ans].includes('286'), 'balık doğru şık 286');
  ok(bruteCount(4, 10, 0, null, false) === 286n, 'balık brute-force = 286');

  // H1 s.96 yatırımcı örneği: 4 yatırım, 20 birim -> =20: 1771, <=20: 10,626
  ok(sc.slack.r === 4 && sc.slack.n === 20, 'H1 s.96 yatırımcı parametreleri');
  ok(sc.slack.eq.ans === 1771n && dpCount(4, 20, 0, null, false) === 1771n, 'yatırımcı (=20): 1771');
  ok(sc.slack.leq.ans === 10626n && dpCount(4, 20, 0, null, true) === 10626n, 'yatırımcı (<=20, slack): 10,626');

  // 1. Vize Soru 3a, 3b, 3c: x1+x2+x3+x4+x5 = 13
  const Q = sc.q3;
  ok(Q.r === 5 && Q.n === 13 && Q.k === 2 && Q.c === 3, 'Vize S3 parametreleri');
  ok(Q.qa.ans === 2380n && bruteCount(5, 13, 0, null, false) === 2380n, 'Vize S3a (x_k >= 0): 2380 (brute-force)');
  ok(Q.qb.ans === 35n && bruteCount(5, 13, 2, null, false) === 35n, 'Vize S3b (x_k >= 2): 35 (brute-force)');
  ok(Q.qc.ans === 15n && Q.qc.compAns === 15n && Q.qc.canComplement, 'Vize S3c (0 <= x_k <= 3): 15 (tümleyen + IE)');
  ok(bruteCount(5, 13, 0, 3, false) === 15n, 'Vize S3c brute-force enumerasyon = 15');

  // Vize S3c IE terimleri birebir: 2380 − 3575 + 1260 − 50 = 15
  const signedVals = Q.qc.terms.map((t) => Number(t.signed));
  ok(JSON.stringify(signedVals) === JSON.stringify([2380, -3575, 1260, -50]), `Vize S3c IE terimleri [2380, -3575, 1260, -50] (got ${JSON.stringify(signedVals)})`);
  const cums = Q.qc.terms.map((t) => Number(t.cum));
  ok(JSON.stringify(cums) === JSON.stringify([2380, -1195, 65, 15]), `Vize S3c kümülatif [2380, -1195, 65, 15]`);

  // Genel çözücü kontrolleri: H1 s.106 karatahta (165 / 35), genel IE (r=4, n=10, c=4), üst sınırlı <=
  ok(X.solveGeneral(4, 8, 0, null, false).ans === 165n, 'H1 s.106 karatahta kısıtsız = 165');
  ok(X.solveGeneral(4, 8, 1, null, false).ans === 35n, 'H1 s.106 karatahta en az 1 = 35');
  const genIE = X.solveUpperIE(4, 10, 4);
  ok(!genIE.canComplement && genIE.ans === bruteCount(4, 10, 0, 4, false) && genIE.ans === 68n, 'genel IE (4,10,<=4): 68 (tümleyen tek adımda bitmez, brute-force = 68)');
  const leqUp = X.solveGeneral(3, 7, 1, 3, true);
  ok(leqUp.ans === bruteCount(3, 7, 1, 3, true), `üst sınırlı <= (3,7,1..3): ${leqUp.ans}`);

  // Örnek çözümler gerçekten koşulları sağlıyor mu?
  const smps = X.sampleSolutions(5, 13, 0, 3, false, 20);
  ok(smps.length === 15 && smps.every((v) => v.length === 5 && v.reduce((a, b) => a + b, 0) === 13 && v.every((x) => x >= 0 && x <= 3)), 'Vize S3c 15 çözümün tamamı sampleSolutions ile üretildi');
}

// ---------------------------------------------------------------- 2–4) rastgele seed'ler
function checkMcq(q, tag) {
  ok(q && Array.isArray(q.opts) && q.opts.length === 4, `${tag}: 4 şık`);
  ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < 4, `${tag}: ans aralıkta`);
  ok(new Set(q.opts.map(strip)).size === 4, `${tag}: şıklar farklı -> ${q.opts.join(' | ')}`);
  const txt = [q.q, q.ex].concat(q.opts, Object.values(q.why || {})).map(strip).join(' ');
  ok(!/NaN|undefined|Infinity/.test(txt), `${tag}: NaN/undefined yok`);
  Object.keys(q.why || {}).forEach((k) => ok(+k !== q.ans, `${tag}: doğru şıkka why bağlanmamış`));
}

const N = +(process.argv[2] || 3000);
const stat = { q3r: new Set(), maxIE: 0, maxQc: 0n };
for (let i = 1; i <= N; i++) {
  const seed = i * 7919;
  const sc = W.scenario(seed);
  const tag = `seed ${seed}`;
  ok(!sc.def && sc.seed === seed, `${tag}: rastgele`);

  // Adım 2 MCQ
  checkMcq(sc.posQ, `${tag} posQ`);
  const posExpected = dpCount(sc.posQ.r, sc.posQ.n, sc.posQ.nonneg ? 0 : 1, null, false);
  ok(sc.posQ.count === posExpected, `${tag}: posQ DP doğrulama`);

  // Adım 4 slack
  const sEqDp = dpCount(sc.slack.r, sc.slack.n, 0, null, false);
  const sLeqDp = dpCount(sc.slack.r, sc.slack.n, 0, null, true);
  ok(sc.slack.eq.ans === sEqDp && sc.slack.leq.ans === sLeqDp, `${tag}: slack DP doğrulama`);

  // Adım 3, 5, 6, 7 (Q3a, Q3b, Q3c)
  const Q = sc.q3;
  stat.q3r.add(Q.r);
  stat.maxIE = Math.max(stat.maxIE, Q.qc.terms.length);
  if (Q.qc.ans > stat.maxQc) stat.maxQc = Q.qc.ans;

  ok(Q.qa.ans === dpCount(Q.r, Q.n, 0, null, false), `${tag}: Q3a DP doğrulama`);
  ok(Q.qb.ans === bruteCount(Q.r, Q.n, Q.k, null, false), `${tag}: Q3b brute-force doğrulama`);
  const qcBrute = bruteCount(Q.r, Q.n, 0, Q.c, false);
  ok(Q.qc.ans === qcBrute, `${tag}: Q3c IE === brute-force (${Q.qc.ans} vs ${qcBrute})`);
  ok(Q.qc.canComplement && Q.qc.compAns === qcBrute, `${tag}: Q3c tümleyen === brute-force`);
  ok(Q.qc.terms.length >= 3, `${tag}: IE en az 3 terim açıyor (${Q.qc.terms.length})`);
  ok(Q.qc.terms[Q.qc.terms.length - 1].cum === Q.qc.ans, `${tag}: IE kümülatif son değer`);

  // Quiz
  ok(sc.quiz.length === 5, `${tag}: 5 quiz sorusu`);
  sc.quiz.forEach((q, j) => checkMcq(q, `${tag} quiz${j}`));

  // Determinizm (ilk 25 seed)
  if (i <= 25) {
    const s2 = W.scenario(seed);
    const ser = (o) => JSON.stringify(o, (_, v) => (typeof v === 'bigint' ? v.toString() + 'n' : v));
    ok(ser(sc) === ser(s2), `${tag}: deterministik`);
  }
}

console.log(`stars-bars: ${N} seed · r ∈ {${[...stat.q3r].sort().join(',')}} · max IE terim: ${stat.maxIE} · max Q3c: ${stat.maxQc}`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
