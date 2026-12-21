// Usage: node tests/walk-expectation-variance.test.js [seedCount]
// js/walks/expectation-variance.js (4.3 adım adım anlatım: 4.2 + 4.3) için:
//   1) seed 0 = ders notu örnekleri birebir: Şekil 4.4 (0.9, 1.8, 0.99), Oto galerisi (73/31, 115/31, 199/31, 840/961, 3360/961),
//      Hilesiz zar (7/2, 91/6, 35/12), H6 s.53 E[X²]=0.5 != (E[X])²=0.01
//   2) 2000+ rastgele seed: PMF toplamı = 1, Var tanım == kısayol > 0, E[aX+b] ve Var(aX+b) = a²Var(X) doğru
//   3) Çoktan seçmeli sorular: 4 farklı şık, tek doğru, why doğru şıkta yok, NaN/undefined/Infinity yok
//   4) Determinizm: aynı seed -> aynı senaryo
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/core/frac.js', 'js/walks/expectation-variance.js']);
const W = PT.walks['4.3'];
const X = W._;
const F = PT.F;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const eqF = (a, b, m) => ok(F(a).eq(F(b)), `${m}: got ${F(a).show(4)}, want ${F(b).show(4)}`);
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

ok(W && typeof W.mount === 'function' && W.steps.length === 9, 'walk 4.3 kayıtlı, 9 adım');

// ------------------------------------------------------------------ 1) seed 0 (ders notu örnekleri)
{
  const sc = W.scenario(0);
  ok(sc.def && sc.seed === 0, 'seed 0 = ders notu');

  // Şekil 4.4 (H6 s.51)
  eqF(sc.shortSt.mu, '9/10', 'Şek. 4.4 E[X] = 0.9');
  eqF(sc.shortSt.ex2, '9/5', 'Şek. 4.4 E[X²] = 1.8');
  eqF(sc.shortSt.vari, '99/100', 'Şek. 4.4 Var(X) = 0.99');

  // Oto galerisi (H6 s.40, 71–72)
  const N = sc.noteEx;
  ok(N.isDealer, 'seed 0 not örneği = oto galerisi');
  eqF(N.st.mu, '73/31', 'oto E[X] = 73/31');
  eqF(N.st.ex2, '199/31', 'oto E[X²] = 199/31');
  eqF(N.st.vari, '840/961', 'oto Var(X) = 840/961');
  eqF(N.eLin, '115/31', 'oto E[2X-1] = 115/31');
  eqF(N.vLin, '3360/961', 'oto Var(-2X-3) = 3360/961');
  near(N.vLin.toNumber(), 3.4964, 0.0001, 'oto Var(-2X-3) ≈ 3.4964');

  // Hilesiz zar (H6 s.44, 67–68) + Y = -2X + 5
  const P = sc.practice;
  eqF(P.st.mu, '7/2', 'zar E[X] = 7/2');
  eqF(P.st.ex2, '91/6', 'zar E[X²] = 91/6');
  eqF(P.st.vari, '35/12', 'zar Var(X) = 35/12');
  eqF(P.eLin, -2, 'zar E[-2X+5] = -2');
  eqF(P.vLin, '35/3', 'zar Var(-2X+5) = 35/3');

  // H6 s.53-54 formulaQ
  ok(sc.formulaQ.opts[sc.formulaQ.ans] === '0.5', 'seed 0 formulaQ = 0.5');

  // transform saf fonksiyonu
  const st0 = X.stats([1, 2, 3], [0.2, 0.5, 0.3]);
  near(st0.mu, 2.1, 1e-12, 's6 baz mu = 2.1');
  near(st0.vari, 0.49, 1e-12, 's6 baz var = 0.49');
  const tr = X.transform(st0, -2, -3);
  near(tr.muY, -7.2, 1e-12, 's6 transform muY = -7.2');
  near(tr.varY, 1.96, 1e-12, 's6 transform varY = 1.96');
  near(tr.sdY, 1.4, 1e-12, 's6 transform sdY = 1.4');
}

// ------------------------------------------------------------------ 2–4) 2000+ rastgele seed
function checkMcq(q, tag) {
  ok(q && Array.isArray(q.opts) && q.opts.length === 4, `${tag}: 4 şık`);
  ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < 4, `${tag}: ans aralıkta`);
  ok(new Set(q.opts.map(strip)).size === 4, `${tag}: şıklar benzersiz -> ${q.opts.join(' | ')}`);
  const txt = [q.q, q.ex].concat(q.opts, Object.values(q.why || {})).map(strip).join(' ');
  ok(!/NaN|undefined|Infinity/.test(txt), `${tag}: NaN/undefined yok`);
  Object.keys(q.why || {}).forEach((k) => ok(+k !== q.ans, `${tag}: doğru şıkta why yok`));
}

function checkDist(st, tag) {
  const sumP = st.ps.reduce((a, b) => a.add(b), F(0));
  eqF(sumP, 1, `${tag}: PMF toplam=1`);
  const mu = st.xs.reduce((s, x, i) => s.add(F(x).mul(st.ps[i])), F(0));
  const ex2 = st.xs.reduce((s, x, i) => s.add(F(x * x).mul(st.ps[i])), F(0));
  const vDef = st.xs.reduce((s, x, i) => {
    const df = F(x).sub(mu);
    return s.add(df.mul(df).mul(st.ps[i]));
  }, F(0));
  eqF(st.mu, mu, `${tag}: mu`);
  eqF(st.ex2, ex2, `${tag}: ex2`);
  eqF(st.vari, ex2.sub(mu.mul(mu)), `${tag}: var shortcut`);
  eqF(st.vari, vDef, `${tag}: var def == shortcut`);
  ok(st.vari.gt(0), `${tag}: var > 0`);
}

const N = +(process.argv[2] || 2000);
for (let s = 1; s <= N; s++) {
  const seed = s * 7919;
  const sc = W.scenario(seed);
  const tag = `seed ${seed}`;
  ok(!sc.def, `${tag}: rastgele`);
  checkDist(sc.shortSt, `${tag} short`);
  checkDist(sc.noteEx.st, `${tag} noteEx`);
  checkDist(sc.practice.st, `${tag} practice`);
  eqF(sc.noteEx.eLin, F(sc.noteEx.aE).mul(sc.noteEx.st.mu).add(sc.noteEx.bE), `${tag} noteEx eLin`);
  eqF(sc.noteEx.vLin, F(sc.noteEx.aV * sc.noteEx.aV).mul(sc.noteEx.st.vari), `${tag} noteEx vLin`);
  eqF(sc.practice.eLin, F(sc.practice.a).mul(sc.practice.st.mu).add(sc.practice.b), `${tag} practice eLin`);
  eqF(sc.practice.vLin, F(sc.practice.a * sc.practice.a).mul(sc.practice.st.vari), `${tag} practice vLin`);

  checkMcq(sc.formulaQ, `${tag} formulaQ`);
  ok(sc.quiz.length === 5, `${tag} 5 quiz sorusu`);
  sc.quiz.forEach((q, i) => checkMcq(q, `${tag} quiz${i + 1}`));

  if (s <= 20) {
    const rep = (k, v) => (typeof v === 'bigint' ? v.toString() : v);
    ok(JSON.stringify(W.scenario(seed), rep) === JSON.stringify(sc, rep), `${tag}: deterministik`);
  }
}

console.log(`rastgele: ${N} seed · 9 adım · tüm kontroller tamamlandı`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
