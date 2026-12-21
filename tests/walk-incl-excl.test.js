// Usage: node tests/walk-incl-excl.test.js [seedCount]
// js/walks/incl-excl.js (2.2 adım adım anlatım) için:
//   1) seed 0 = ders notu (Kitaplar H2 s.71–72, Bonferroni H3 s.29) + 1. Vize Soru 5a–d, S1a ve S1d birebir
//   2) birkaç bin seed: 8 atomik bölge üzerinden tam enumerasyon + komite seçimi için brute-force alt küme enumerasyonu
//   3) 2-küme ve 3-küme Venn sayaçları ve SVG path geometrisi (NaN yok)
//   4) çoktan seçmeli denetimleri + determinizm
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/core/frac.js', 'js/core/comb.js', 'js/walks/incl-excl.js']);
const W = PT.walks['2.2'];
const X = W._;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; if (fails < 40) console.log('✗', m); } };
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ');
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);

// Komite sayımı için bağımsız brute-force alt küme enumerasyonu
function bruteCommittee(nA, nB, nC, k) {
  const N = nA + nB + nC;
  let total = 0n, noA = 0n, noB = 0n, noAB = 0n, valid = 0n;
  PT.comb.enumSubsets(N, k, (sub) => {
    total++;
    const hasA = sub.some((x) => x < nA);
    const hasB = sub.some((x) => x >= nA && x < nA + nB);
    if (!hasA) noA++;
    if (!hasB) noB++;
    if (!hasA && !hasB) noAB++;
    if (hasA && hasB) valid++;
  });
  return { total, noA, noB, noAB, valid };
}

ok(W && typeof W.mount === 'function' && W.steps.length === 8, 'walk 2.2 kayıtlı, 8 adım');

// ---------------------------------------------------------------- 0) Venn sayaçları ve SVG geometrisi
{
  const c2 = X.venn2Counts({ E: true, F: true, EF: true });
  ok(JSON.stringify(c2) === JSON.stringify([0, 1, 1, 1]), '2-küme IE sayaç: [0,1,1,1]');
  const c2mid = X.venn2Counts({ E: true, F: true, EF: false });
  ok(JSON.stringify(c2mid) === JSON.stringify([0, 1, 1, 2]), '2-küme +E+F sayaç: [0,1,1,2]');

  const c3_1 = X.venn3Counts({ A: true, B: true, C: true });
  ok(JSON.stringify(c3_1) === JSON.stringify([0, 1, 1, 2, 1, 2, 2, 3]), '3-küme +tekler: merkez ×3');
  const c3_2 = X.venn3Counts({ A: true, B: true, C: true, AB: true, AC: true, BC: true });
  ok(JSON.stringify(c3_2) === JSON.stringify([0, 1, 1, 1, 1, 1, 1, 0]), '3-küme −ikililer: merkez ×0');
  const c3_3 = X.venn3Counts({ A: true, B: true, C: true, AB: true, AC: true, BC: true, ABC: true });
  ok(JSON.stringify(c3_3) === JSON.stringify([0, 1, 1, 1, 1, 1, 1, 1]), '3-küme +üçlü: tüm 7 bölge ×1');

  // SVG path'lerinde NaN / undefined yok
  Object.values(X.V2.paths).forEach((d, i) => ok(typeof d === 'string' && !/NaN|undefined/.test(d), `V2 path ${i} geçerli`));
  Object.values(X.V3.paths).forEach((d, i) => ok(typeof d === 'string' && !/NaN|undefined/.test(d), `V3 path ${i} geçerli`));
}

// ---------------------------------------------------------------- 1) seed 0 (notlar + 1. Vize S5, S1a, S1d)
{
  const sc = W.scenario(0);
  ok(sc.def && sc.seed === 0, 'seed 0 = ders notu & vize');

  // H2 s.71–72 Kitaplar
  const M2 = sc.m2;
  near(M2.pE, 0.5, 1e-12, 'Kitaplar P(B1)=0.5');
  near(M2.pF, 0.4, 1e-12, 'Kitaplar P(B2)=0.4');
  near(M2.pEF, 0.3, 1e-12, 'Kitaplar P(B1B2)=0.3');
  near(M2.union, 0.6, 1e-12, 'Kitaplar P(B1∪B2)=0.6');
  near(M2.none, 0.4, 1e-12, 'Kitaplar P(hiçbiri)=0.4');
  near(M2.exact1, 0.3, 1e-12, 'Kitaplar P(tam 1)=0.3');

  // 1. Vize Soru 5 birebir
  const M3 = sc.m3;
  near(M3.pA, 0.50, 1e-12, 'Vize S5 P(A)=0.50');
  near(M3.pB, 0.40, 1e-12, 'Vize S5 P(B)=0.40');
  near(M3.pC, 0.30, 1e-12, 'Vize S5 P(C)=0.30');
  near(M3.pAB, 0.20, 1e-12, 'Vize S5 P(AB)=0.20');
  near(M3.pAC, 0.10, 1e-12, 'Vize S5 P(AC)=0.10');
  near(M3.pBC, 0.15, 1e-12, 'Vize S5 P(BC)=0.15');
  near(M3.pABC, 0.05, 1e-12, 'Vize S5 P(ABC)=0.05');
  near(M3.union, 0.80, 1e-12, 'Vize S5a P(A∪B∪C)=0.80');
  near(M3.none, 0.20, 1e-12, 'Vize S5b P(A^c∩B^c∩C^c)=0.20');
  near(M3.exact2, 0.30, 1e-12, 'Vize S5c ara adım P(tam 2)=0.30');
  near(M3.exact1, 0.45, 1e-12, 'Vize S5c P(tam 1)=0.45');
  near(M3.onlyBC, 0.10, 1e-12, 'Vize S5d P(B∩C∩A^c)=0.10');
  ok(JSON.stringify(M3.atomsPct) === JSON.stringify([20, 10, 10, 10, 25, 5, 15, 5]), 'Vize S5 8 atomik bölge');

  // 1. Vize Soru 1a birebir
  const K0 = sc.comm;
  ok(K0.nA === 3 && K0.nB === 2 && K0.nC === 2 && K0.k === 3, 'Vize S1a parametreleri');
  ok(K0.total === 35n && K0.noA === 4n && K0.noB === 10n && K0.noAB === 0n && K0.valid === 21n, 'Vize S1a: 35 − (4+10−0) = 21');
  const b1a = bruteCommittee(3, 2, 2, 3);
  ok(b1a.total === 35n && b1a.noA === 4n && b1a.noB === 10n && b1a.noAB === 0n && b1a.valid === 21n, 'Vize S1a brute-force = 21');

  // 1. Vize Soru 1d birebir
  ok(sc.m1d.day1All === 495n && sc.m1d.day1NoE === 35n && sc.m1d.day1NoA === 70n && sc.m1d.day1NoEA === 0n && sc.m1d.day1Valid === 390n && sc.m1d.total === 27300n, 'Vize S1d: (495 − 105) × 70 = 27,300');

  // Bonferroni H3 s.29
  near(sc.bonf.pE, 0.9, 1e-12, 'Bonferroni P(E)=0.9');
  near(sc.bonf.pF, 0.8, 1e-12, 'Bonferroni P(F)=0.8');
  near(sc.bonf.lb, 0.7, 1e-12, 'Bonferroni alt sınır=0.7');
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
const stat = { commNonZeroAB: 0, commZeroAB: 0, maxTotal: 0n };
for (let i = 1; i <= N; i++) {
  const seed = i * 7919;
  const sc = W.scenario(seed);
  const tag = `seed ${seed}`;
  ok(!sc.def && sc.seed === seed, `${tag}: rastgele`);

  // 2-küme atomik doğrulama
  const m2 = sc.m2;
  ok(m2.pct.onlyE > 0 && m2.pct.onlyF > 0 && m2.pct.pEF > 0 && m2.pct.none > 0, `${tag}: 2-küme 4 bölge > 0`);
  ok(m2.pct.onlyE + m2.pct.onlyF + m2.pct.pEF + m2.pct.none === 100, `${tag}: 2-küme toplam = 100%`);
  ok(m2.pct.union === m2.pct.pE + m2.pct.pF - m2.pct.pEF, `${tag}: 2-küme IE`);
  ok(m2.pct.exact1 === m2.pct.onlyE + m2.pct.onlyF, `${tag}: 2-küme tam 1`);

  // 3-küme 8 atomik bölge üzerinden tam enumerasyon doğrulaması
  const m3 = sc.m3;
  const a = m3.atomsPct;
  ok(a.length === 8 && a.every((v) => Number.isInteger(v) && v > 0), `${tag}: 8 bölge pozitif tam yüzde`);
  ok(a.reduce((s, v) => s + v, 0) === 100, `${tag}: 8 bölge toplamı = 100%`);
  // Bağımsız 8-durumlu örnek uzay taraması
  let eU = 0, e0 = 0, e1 = 0, e2 = 0, e3 = 0, eBCnA = 0;
  for (let mask = 0; mask < 8; mask++) {
    const bits = ((mask & 4) ? 1 : 0) + ((mask & 2) ? 1 : 0) + ((mask & 1) ? 1 : 0);
    if (bits >= 1) eU += a[mask];
    if (bits === 0) e0 += a[mask];
    if (bits === 1) e1 += a[mask];
    if (bits === 2) e2 += a[mask];
    if (bits === 3) e3 += a[mask];
    if ((mask & 2) && (mask & 1) && !(mask & 4)) eBCnA += a[mask];
  }
  ok(m3.pct.union === eU && m3.pct.none === e0 && m3.pct.exact1 === e1 && m3.pct.exact2 === e2 && m3.pct.pABC === e3, `${tag}: 3-küme IE ≡ 8-durum enumerasyonu`);
  ok(Math.round(m3.onlyBC * 100) === eBCnA, `${tag}: B∩C∩A^c ≡ enumerasyon`);
  ok(m3.pct.exact1 === m3.pct.pA + m3.pct.pB + m3.pct.pC - 2 * (m3.pct.pAB + m3.pct.pAC + m3.pct.pBC) + 3 * m3.pct.pABC, `${tag}: tam 1 alternatif IE kimliği`);

  // Komite (S1a kalıbı) brute-force alt küme enumerasyonu doğrulaması
  const K0 = sc.comm;
  const br = bruteCommittee(K0.nA, K0.nB, K0.nC, K0.k);
  ok(K0.total === br.total && K0.noA === br.noA && K0.noB === br.noB && K0.noAB === br.noAB && K0.valid === br.valid, `${tag}: komite IE ≡ brute-force`);
  if (K0.noAB > 0n) stat.commNonZeroAB++; else stat.commZeroAB++;
  if (K0.total > stat.maxTotal) stat.maxTotal = K0.total;

  // Bonferroni
  near(sc.bonf.lb, sc.bonf.pE + sc.bonf.pF - 1, 1e-9, `${tag}: Bonferroni`);
  ok(sc.bonf.lb > 0 && sc.bonf.lb < Math.min(sc.bonf.pE, sc.bonf.pF), `${tag}: Bonferroni anlamlı aralık`);

  // Quiz
  ok(sc.quiz.length === 5, `${tag}: 5 quiz sorusu`);
  sc.quiz.forEach((q, j) => checkMcq(q, `${tag} quiz${j}`));

  // Determinizm
  if (i <= 25) {
    const s2 = W.scenario(seed);
    const ser = (o) => JSON.stringify(o, (_, v) => (typeof v === 'bigint' ? v.toString() + 'n' : v));
    ok(ser(sc) === ser(s2), `${tag}: deterministik`);
  }
}

console.log(`incl-excl: ${N} seed · komite |E₀∩D₀|>0: ${stat.commNonZeroAB}, =0: ${stat.commZeroAB} · max |S|: ${stat.maxTotal}`);
console.log(fails ? `${fails} FAILURES (${passes} ok)` : `ALL OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
