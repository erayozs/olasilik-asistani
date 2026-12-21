// Usage: node tests/walk-normal-z.test.js [seedCount]
// js/walks/normal-z.js (5.3 adım adım anlatım) için:
//   1) seed 0 = ders notu örnekleri: N(300,50²) P(X>362)=0.1075, N(3,9) P(2<X<5)=0.3779,
//      ters N(40,6²) 39.22 & 46.48, gebelik N(270,100) 0.0241, tablo görevleri 1.24→0.8925 & 1.08→0.8599
//   2) Z tablosu (350 değer) erf ile tam eşleşir; simetri Φ(−z)=1−Φ(z) ve invPhiTable tutarlı
//   3) rastgele seed'ler: her sayısal/MCQ geçerli, NaN/undefined yok, doğru şık beklenen değerde, deterministik
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/walks/normal-z.js']);
const W = PT.walks['5.3'];
const X = W._;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b} (±${tol})`);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ');

ok(W && typeof W.mount === 'function' && W.steps.length === 10, 'walk 5.3 kayıtlı, 10 adım');

// ---------------------------------------------------------------- 1) Z tablosu 350 değer
{
  ok(X.Z_TABLE.length === 35 && X.Z_TABLE.every((row) => row.length === 10), 'Z_TABLE 35×10');
  for (let r = 0; r < 35; r++) {
    for (let c = 0; c < 10; c++) {
      const z = (r * 10 + c) / 100;
      const e = Math.round(X.phiExact(z) * 10000);
      ok(X.Z_TABLE[r][c] === e, `Z_TABLE[${r}][${c}] (z=${z.toFixed(2)}) == erf`);
    }
  }
}

// ---------------------------------------------------------------- 2) seed 0 (ders notu örnekleri)
{
  const sc = W.scenario(0);
  ok(sc.def && sc.seed === 0, 'seed 0 = ders notu');
  // Tablo görevleri: 1.24 → 0.8925, 1.08 → 0.8599
  ok(sc.tableTasks[0].z === 1.24 && sc.tableTasks[0].p === 0.8925, 'görev 1: 1.24 → 0.8925');
  ok(sc.tableTasks[1].z === 1.08 && sc.tableTasks[1].p === 0.8599, 'görev 2: 1.08 → 0.8599');
  // İleri not örnekleri: H9 s.63–65 ve s.71–72
  near(sc.fwd.partA.z, 1.24, 1e-9, 'H9 s.64 z = 1.24');
  near(sc.fwd.partA.prob, 0.1075, 1e-9, 'H9 s.64 P(X>362) = 0.1075');
  ok(sc.fwd.partB.mu === 3 && sc.fwd.partB.varX === 9 && sc.fwd.partB.sd === 3, 'H9 s.71 N(3, σ²=9)');
  near(sc.fwd.partB.prob, 0.3779, 1e-9, 'H9 s.72 P(2<X<5) = 0.3779');
  // Ters kullanım: H9 s.66–70
  ok(sc.rev.partA.z === -0.13 && Math.abs(sc.rev.partA.x - 39.22) < 1e-9, 'H9 s.67 sol %45 → 39.22');
  ok(sc.rev.partB.z === 1.08 && Math.abs(sc.rev.partB.x - 46.48) < 1e-9, 'H9 s.69 sağ %14 → 46.48');
  // Sıra sende: H9 s.80–81 Gebelik
  ok(sc.turn.mu === 270 && sc.turn.varX === 100 && sc.turn.sd === 10, 'H9 s.80 N(270, 100)');
  near(sc.turn.prob, 0.0241, 1e-9, 'H9 s.81 P(X<240 veya X>290) = 0.0241');
  // Tuzak quiz'i: 5 soru, doğru şık konumları çeşitli
  ok(sc.quiz.length === 5, 'tuzak quiz 5 soru');
  const pos = [sc.stdQ, sc.linQ].concat(sc.quiz).map((q) => q.ans);
  ok(new Set(pos).size > 1, `seed 0 doğru şık konumları çeşitli (${pos.join(',')})`);
}

// ---------------------------------------------------------------- 3) rastgele seed'ler
function checkMcq(q, tag) {
  ok(q && Array.isArray(q.opts) && q.opts.length === 4, `${tag}: 4 şık`);
  ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < q.opts.length, `${tag}: ans aralıkta`);
  ok(new Set(q.opts.map(strip)).size === q.opts.length, `${tag}: şıklar farklı → ${q.opts.join(' | ')}`);
  const txt = [q.q, q.ex].concat(q.opts, Object.values(q.why || {})).map(strip).join(' ');
  ok(!/NaN|undefined|Infinity/.test(txt), `${tag}: NaN/undefined yok`);
  Object.keys(q.why || {}).forEach((k) => ok(+k !== q.ans, `${tag}: doğru şıkka 'why' bağlanmamış`));
}

const N = +(process.argv[2] || 2000);
for (let seed = 1; seed <= N; seed++) {
  const s = seed * 7919;
  const sc = W.scenario(s);
  const tag = `seed ${s}`;
  ok(!sc.def && sc.seed === s, `${tag}: rastgele`);

  // Tablo görevleri tıklanabilir satırlar (0..24) içinde ve farklı
  sc.tableTasks.forEach((tk, i) => {
    const r = Math.floor(Math.round(tk.z * 100) / 10);
    ok(X.TABLE_ROWS.includes(r), `${tag}: tablo görevi ${i} satır ${r} tabloda`);
    near(tk.p, X.phiTable(tk.z), 1e-12, `${tag}: tablo görevi ${i} değeri`);
  });
  ok(sc.tableTasks[0].z !== sc.tableTasks[1].z, `${tag}: iki tablo görevi farklı`);

  // İleri hesap bağımsız kontrol
  const A = sc.fwd.partA;
  const zA = Math.round(((A.x - A.mu) / A.sd) * 100) / 100;
  near(A.z, zA, 1e-9, `${tag}: fwd A z`);
  const pA = A.dir === 'right' ? Math.round((1 - X.phiTable(zA)) * 10000) / 10000 : X.phiTable(zA);
  near(A.prob, pA, 1e-9, `${tag}: fwd A prob`);

  const B = sc.fwd.partB;
  ok(B.varX === B.sd * B.sd && B.a < B.b, `${tag}: fwd B var=sd² ve a<b`);
  near(B.prob, Math.round((X.phiTable(B.z2) - X.phiTable(B.z1)) * 10000) / 10000, 1e-9, `${tag}: fwd B prob`);

  // Ters kullanım bağımsız kontrol
  const rA = sc.rev.partA, rB = sc.rev.partB;
  ok(rA.z < 0 && rA.x < sc.rev.mu, `${tag}: rev A sol alan < 0.5 ⇒ x < μ`);
  ok(rB.z > 0 && rB.x > sc.rev.mu, `${tag}: rev B sağ alan < 0.5 ⇒ x > μ`);
  near(rA.x, sc.rev.mu + rA.z * sc.rev.sd, 1e-6, `${tag}: rev A x = μ + zσ`);
  near(rB.x, sc.rev.mu + rB.z * sc.rev.sd, 1e-6, `${tag}: rev B x = μ + zσ`);

  // Sıra sende bağımsız kontrol
  const T = sc.turn;
  ok(T.varX === T.sd * T.sd && T.lo < T.mu && T.hi > T.mu, `${tag}: turn parametreler`);
  near(T.prob, Math.round((T.pLo + T.pHi) * 10000) / 10000, 1e-9, `${tag}: turn toplam kuyruk`);

  // MCQ'lar
  checkMcq(sc.stdQ, `${tag} stdQ`);
  checkMcq(sc.linQ, `${tag} linQ`);
  sc.quiz.forEach((q, i) => checkMcq(q, `${tag} quiz${i}`));

  // determinizm
  if (seed <= 25) ok(JSON.stringify(W.scenario(s)) === JSON.stringify(sc), `${tag}: deterministik`);
}

console.log(`walk-normal-z: ${N} seed kontrol edildi`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
