// Notes testi: js/drills/conditional.js  (3.1 cond-prob-table, cond-prob-dice · 3.2 multiplication-rule · 3.3 total-probability)
//   1) "notes" seçeneği ders notundaki örnekleri BİREBİR üretir (aynı sayılar/aynı cevap; H3 s.38–56, H4 s.14–24, H5 s.19)
//   2) Rastgele örneklerde üreticinin cevabı, BU DOSYADAKİ bağımsız brute-force (enumerasyon/sayma) ile eşleşir
//   3) Sabit seed'li Monte Carlo (yalnızca PT.rng) notlardaki cevaplara ±tolerans içinde yakınsar
// Kullanım:  node tests/notes-conditional.test.js
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/conditional.js']));
const fr = (a, b) => new PT.Frac(a, b);
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL', m); } };
const eq = (a, b, m) => { checks++; if (String(a) !== String(b)) { fails++; console.log('FAIL', m, 'got', String(a), 'want', String(b)); } };
const feq = (a, b, m) => eq(PT.F(a).toString(), PT.F(b).toString(), m);
const near = (a, b, tol, m) => { checks++; if (!(Math.abs(a - b) <= tol)) { fails++; console.log('FAIL', m, 'got', a.toFixed(5), 'want', b.toFixed(5), '±', tol); } else console.log('  MC', m.padEnd(46), 'est', a.toFixed(4), 'exact', b.toFixed(4)); };
const answers = (ex) => ex.steps.filter((s) => s.kind === 'number').flatMap((s) => s.fields.map((f) => PT.F(f.answer)));
const has = (ex, f, m) => ok(answers(ex).some((a) => a.eq(PT.F(f))), `${m}: cevap listesinde ${PT.F(f)} yok (${answers(ex).map(String).join(', ')})`);
const D = (id) => PT.drills[id];
const gen = (id, seed, opts) => D(id).generate(PT.rng(seed), opts);

// =====================================================================================================
// A) NOTES örnekleri birebir
// =====================================================================================================
// --- 3.1 tablo: H3 s.44 / H4 s.14 — M/E tablosu 460 40 / 140 260, P(M|E) = 460/600 = 23/30
{
  const ex = gen('cond-prob-table', 1, { notes: true });
  eq(JSON.stringify(ex.data.counts), '[[460,40],[140,260]]', 'table notes: sayılar');
  feq(ex.data.answer, '23/30', 'P(M|E)');
  feq(ex.data.reverse, '23/25', 'P(E|M)');
  [500, 600, 900].forEach((v) => has(ex, v, 'table marjinal'));
  has(ex, '5/9', 'P(M)'); has(ex, '2/3', 'P(E)'); has(ex, '23/45', 'P(M∩E)'); has(ex, '7/30', 'P(Mᶜ|E)');
  ok(/P\(M \| E\)/.test(ex.steps[2].prompt), 'table notes: soru P(M | E)');
}
// --- 3.1 zar: ilk zar 3 ⇒ toplam 8 (H3 s.38) = 1/6
{
  const ex = gen('cond-prob-dice', 2, { notes: true, scenario: 'dice' });
  eq(JSON.stringify(ex.data.spec), '{"type":"first-sum","k":3,"s":8}', 'dice notes spec');
  feq(ex.data.answer, '1/6', 'P(toplam 8 | ilk zar 3)');
  has(ex, 6, 'n(F)'); has(ex, 1, 'n(EF)'); has(ex, '1/36', 'P(EF)'); has(ex, '1/5', 'P(F|E)');
}
// --- 3.1 iki madeni para (H3 s.47): ilk atış tura ⇒ 1/2 ; en az bir tura ⇒ 1/3
{
  const a = gen('cond-prob-dice', 3, { notes: true, scenario: 'coins', which: 'a' });
  const b = gen('cond-prob-dice', 3, { notes: true, scenario: 'coins', which: 'b' });
  feq(a.data.answer, '1/2', 'coins a'); feq(b.data.answer, '1/3', 'coins b');
  has(a, 2, 'coins a n(F)'); has(b, 3, 'coins b n(F)'); has(a, 1, 'coins a n(EF)'); has(b, 1, 'coins b n(EF)');
  has(a, '1/4', 'coins a P(EF)'); has(b, '3/4', 'coins b P(F)');
}
// --- 3.1 ağırlıklı zar (H3 s.41–42): çiftler tek sayıların 2 katı, B = tam kare, A = {4,5,6} ⇒ 2/5 ; w = 1/5
{
  const ex = gen('cond-prob-dice', 4, { notes: true, scenario: 'weighted' });
  eq(JSON.stringify(ex.data.spec.B) + JSON.stringify(ex.data.spec.A) + ex.data.spec.k, '[1,4][4,5,6]2', 'weighted notes spec');
  feq(ex.data.answer, '2/5', 'P(B|A)');
  has(ex, '1/9', 'tek'); has(ex, '2/9', 'çift/P(A∩B)'); has(ex, '1/3', 'P(B)=1/3 (notlar)'); has(ex, '5/9', 'P(A)'); has(ex, '1/5', 'w = 1/5');
}
// --- 3.1 Joe'nun anahtarı (H3 s.45–46): 40/40 ⇒ P(R|Lᶜ) = 2/3
{
  const ex = gen('cond-prob-dice', 5, { notes: true, scenario: 'key' });
  eq(JSON.stringify(ex.data.spec), '{"a":40,"b":40,"e":20,"ctx":"joe"}', 'key notes spec');
  feq(ex.data.answer, '2/3', 'P(R|Lᶜ)'); has(ex, '3/5', 'P(Lᶜ)'); has(ex, '2/5', 'P(RLᶜ)=P(R)'); has(ex, '1/3', 'P(başka|Lᶜ)');
}
// mix + notes: seed'ler 4 senaryonun hepsini üretir
{
  const seen = new Set();
  for (let s = 1; s <= 80; s++) { const ex = gen('cond-prob-dice', s, { notes: true }); seen.add(ex.data.kind); }
  eq([...seen].sort().join(','), 'coins,dice,key,weighted', 'dice notes+mix: tüm senaryolar görülür');
}
// --- 3.2 Celine (H3 s.49–50 / H4 s.19): P(CA) = (1/2)(2/3) = 1/3
{
  const ex = gen('multiplication-rule', 6, { notes: true, scenario: 'course' });
  eq(ex.data.ctx, 'celine', 'celine'); feq(ex.data.answer, '1/3', 'P(CA)');
  has(ex, '1/6', 'P(CAᶜ)'); has(ex, '1/4', 'P(FA)=(1/2)(1/2)');
}
// --- 3.2 urn 8K 4B (H3 s.51 / H4 s.20): (a) 8/12·7/11 = 14/33 ; (b) ağırlıklı (notlarda sembolik; r=2, w=1 alındı)
{
  const ex = gen('multiplication-rule', 7, { notes: true, scenario: 'urn' });
  eq(`${ex.data.a},${ex.data.b},${ex.data.n}`, '8,4,2', 'urn notes'); feq(ex.data.answer, '14/33', 'urn (a)');
  has(ex, '2/3', 'P(E1)'); has(ex, '7/11', 'P(E2|E1)'); has(ex, 66, 'C(12,2)'); has(ex, 28, 'C(8,2)');
  const w = gen('multiplication-rule', 7, { notes: true, scenario: 'weighted' });
  eq(`${w.data.a},${w.data.b},${w.data.r},${w.data.w}`, '8,4,2,1', 'wurn notes');
  // (8·2/20)·(7·2/18) = 4/5·7/9 = 28/45 ; r = w olsaydı 14/33
  feq(w.data.answer, '28/45', 'wurn (b)'); has(w, '4/5', 'wurn P(E1)'); has(w, '7/9', 'wurn P(E2|E1)'); has(w, '14/33', 'wurn r=w');
}
// --- 3.2 aslar (H3 s.53; çözüm H4 s.24): p = 2197/20825 ; çarpanlar C(4,1)C(48,12)/C(52,13) · C(3,1)C(36,12)/C(39,13) · C(2,1)C(24,12)/C(26,13) · 1
{
  const ex = gen('multiplication-rule', 8, { notes: true, scenario: 'aces' });
  eq(ex.data.t, 4, 'aces t'); feq(ex.data.answer, '2197/20825', 'aces p');
  const C = PT.comb, big = (x) => BigInt(x);
  const f1 = fr(big(4) * C.C(48, 12), C.C(52, 13)), f2 = fr(big(3) * C.C(36, 12), C.C(39, 13)), f3 = fr(big(2) * C.C(24, 12), C.C(26, 13));
  has(ex, f1, 'P(E1)'); has(ex, f2, 'P(E2|E1)'); has(ex, f3, 'P(E3|E1E2)'); has(ex, 1, 'P(E4|E1E2E3)');
  ok(f1.mul(f2).mul(f3).eq(fr(2197, 20825)), 'aces: çarpım 2197/20825');
  ok(PT.F(1).mul(fr(39, 51)).mul(fr(26, 50)).mul(fr(13, 49)).eq(fr(2197, 20825)), 'aces: 1·39/51·26/50·13/49');
  ok(fr(13n ** 4n, C.C(52, 4)).eq(fr(2197, 20825)), 'aces: 13⁴/C(52,4) (konum yolu)');
}
// --- 3.3 sigorta (H3 s.56) .3/.7 ; .4/.2 → 0.26 ; fener (H5 s.19) .2/.3/.5 ; .7/.4/.3 → 0.41
{
  const a = gen('total-probability', 9, { notes: true, which: 0 }), b = gen('total-probability', 9, { notes: true, which: 1 });
  eq(a.data.ctx, 'insurance', 'ins'); eq(b.data.ctx, 'flashlight', 'flash');
  feq(a.data.answer, '13/50', 'sigorta P(E)=0.26'); feq(b.data.answer, '41/100', 'fener P(E)=0.41');
  has(a, '3/25', '.3·.4'); has(a, '7/50', '.7·.2'); has(a, '37/50', 'P(Eᶜ) sigorta');
  has(b, '7/50', '.2·.7'); has(b, '3/25', '.3·.4'); has(b, '3/20', '.5·.3'); has(b, '59/100', 'P(Eᶜ) fener');
  ok(a.steps[0].options.length === 4 && a.steps[0].options.filter((o) => o.correct).length === 1, 'partition choice tek doğru');
  const seen = new Set(); for (let s = 1; s <= 30; s++) seen.add(gen('total-probability', s, { notes: true }).data.ctx);
  eq([...seen].sort().join(','), 'flashlight,insurance', 'notes mix: iki örnek de görülür');
}

// =====================================================================================================
// B) Bağımsız brute-force (bu dosyada yeniden yazıldı; üretici kodunu kullanmaz)
// =====================================================================================================
const N_SEEDS = 200;
// ---- tablo
for (let s = 1; s <= N_SEEDS; s++) {
  const ex = gen('cond-prob-table', s, {});
  const { counts, X, Y } = ex.data;
  const cell = (i, j) => counts[i][j];
  let nXY = 0, nY = 0, nX = 0, N = 0;
  for (let i = 0; i < counts.length; i++) for (let j = 0; j < counts[0].length; j++) {
    const inX = X.kind === 'row' ? i === X.k : j === X.k, inY = Y.kind === 'row' ? i === Y.k : j === Y.k;
    N += cell(i, j); if (inX) nX += cell(i, j); if (inY) nY += cell(i, j); if (inX && inY) nXY += cell(i, j);
  }
  feq(ex.data.answer, fr(nXY, nY), `table seed ${s}: P(X|Y)`); feq(ex.data.reverse, fr(nXY, nX), `table seed ${s}: P(Y|X)`);
  ok(nX !== nY && !ex.data.answer.eq(ex.data.reverse), `table seed ${s}: P(X|Y) ≠ P(Y|X)`);
  has(ex, fr(nXY, nY), `table seed ${s} adım`); has(ex, fr(nX, N), `table seed ${s} P(X)`); has(ex, N, `table seed ${s} N`);
  // karşılaştırma (choice) adımı: P(X|Y) = nXY/nY  >  P(Y|X) = nXY/nX  ⇔  nY < nX  (doğru şık sayısal olarak doğru olmalı)
  const cmp = ex.steps[4], right = cmp.options.filter((o) => o.correct);
  ok(cmp.kind === 'choice' && right.length === 1, `table seed ${s}: karşılaştırma tek doğru`);
  const claimsGreater = right[0].html.includes('&gt;'), claimsLess = right[0].html.includes('&lt;');
  ok(claimsGreater === (nXY / nY > nXY / nX) && claimsLess === (nXY / nY < nXY / nX), `table seed ${s}: karşılaştırma şıkkı sayısal olarak yanlış (${right[0].html})`);
}
// ---- zar / madeni para / ağırlıklı zar / anahtar
const brute = {
  dice(sp) {
    let f = 0, ef = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
      let E, Fp;
      if (sp.type === 'first-sum') { E = a + b === sp.s; Fp = a === sp.k; }
      else if (sp.type === 'first-sumge') { E = a + b >= sp.s; Fp = a === sp.k; }
      else if (sp.type === 'sum-first') { E = a === sp.k; Fp = a + b === sp.s; }
      else if (sp.type === 'one-sum') { E = a + b === sp.s; Fp = a === sp.k || b === sp.k; }
      else { E = a + b === sp.s; Fp = a !== b; }
      if (Fp) { f++; if (E) ef++; }
    }
    return fr(ef, f);
  },
  coins(sp) {
    let f = 0, ef = 0;
    for (let x = 0; x < (1 << sp.n); x++) {
      const h = x.toString(2).split('').filter((c) => c === '1').length, first = (x >> (sp.n - 1)) & 1;
      let E, Fp;
      if (sp.type === 'first-all') { E = h === sp.n; Fp = first === 1; }
      else if (sp.type === 'atleast-all') { E = h === sp.n; Fp = h >= sp.m; }
      else if (sp.type === 'first-exact') { E = h === sp.m; Fp = first === 1; }
      else { E = first === 1; Fp = h === sp.m; }
      if (Fp) { f++; if (E) ef++; }
    }
    return fr(ef, f);
  },
  weighted(sp) {
    const w = [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 0 ? 0 : i % 2 ? 1 : sp.k));
    const W = (set) => set.reduce((x, i) => x + w[i], 0);
    return fr(W(sp.A.filter((i) => sp.B.includes(i))), W(sp.A));
  },
  key(sp) { return fr(sp.b, 100 - sp.a); },
};
for (const scen of ['dice', 'coins', 'weighted', 'key']) {
  for (let s = 1; s <= N_SEEDS; s++) {
    const ex = gen('cond-prob-dice', s * 13 + 1, { scenario: scen });
    feq(ex.data.answer, brute[scen](ex.data.spec), `${scen} seed ${s}`);
    has(ex, ex.data.answer, `${scen} seed ${s} adım`);
    ok(!ex.data.answer.isZero() && !ex.data.answer.eq(1), `${scen} seed ${s}: 0/1 cevap yok`);
  }
}
// ---- çarpma kuralı
for (let s = 1; s <= N_SEEDS; s++) {
  const u = gen('multiplication-rule', s, { scenario: 'urn' });
  // tüm sıralı çekilişleri say (toplar ayırt edilir)
  const { a, b, n } = u.data;
  const balls = a + b; let cnt = 0, tot = 0;
  const rec = (d, used, allRed) => { // sıralı n-liler: toplam sayı ve hepsi kırmızı olanlar (toplar ayırt edilir; ilk a top kırmızı)
    if (d === n) { tot++; if (allRed) cnt++; return; }
    for (let i = 0; i < balls; i++) if (!(used & (1 << i))) rec(d + 1, used | (1 << i), allRed && i < a);
  };
  rec(0, 0, true);
  feq(u.data.answer, fr(cnt, tot), `urn seed ${s}`);

  const w = gen('multiplication-rule', s, { scenario: 'weighted' });
  const wt = []; for (let i = 0; i < w.data.a; i++) wt.push(w.data.r); for (let i = 0; i < w.data.b; i++) wt.push(w.data.w);
  const W = wt.reduce((x, y) => x + y, 0); let pr = fr(0, 1);
  for (let i = 0; i < w.data.a; i++) for (let j = 0; j < w.data.a; j++) if (i !== j) pr = pr.add(fr(wt[i], W).mul(fr(wt[j], W - wt[i])));
  feq(w.data.answer, pr, `wurn seed ${s}`);

  const c = gen('multiplication-rule', s, { scenario: 'course' });
  feq(c.data.answer, c.data.p.mul(c.data.q), `course seed ${s}`);

  const ac = gen('multiplication-rule', s, { scenario: 'aces' });
  const C = PT.comb;
  // konum yolu: 4 asın 52 kart-konumu arasında C(52,4) eşit olasılıklı alt kümesi; hepsi (ya da ilk t el) için sayım
  const ref = ac.data.t === 4 ? fr(13n ** 4n, C.C(52, 4)) : fr(13n * 13n * C.C(26, 2), C.C(52, 4));
  feq(ac.data.answer, ref, `aces seed ${s} (t=${ac.data.t})`);
}
// ---- toplam olasılık
for (let s = 1; s <= N_SEEDS; s++) {
  const ex = gen('total-probability', s, {});
  const { shares, rates } = ex.data;
  ok(shares.reduce((x, y) => x + y, 0) === 100, `total seed ${s}: paylar 100`);
  const val = shares.reduce((x, p, i) => x + (p / 100) * (rates[i] / 100), 0);
  ok(Math.abs(ex.data.answer.toNumber() - val) < 1e-12, `total seed ${s}: Σ pᵢqᵢ`);
  const pop = shares.reduce((x, p, i) => x + p * rates[i], 0); // 10⁴ kişilik örneklem sayımı
  feq(ex.data.answer, fr(pop, 10000), `total seed ${s}: sayım`);
  // P(E)·100 ondalık en çok 4 hane
  ok(ex.data.answer.d <= 10000n, `total seed ${s}: payda ≤ 10⁴`);
  // choice adımları sayısal olarak doğru mu?
  const names = D('total-probability').TPCTX.find((c) => c.id === ex.data.ctx).sh, k = shares.length;
  const correct = (st) => { const r = ex.steps[st].options.filter((o) => o.correct); ok(r.length === 1, `total seed ${s}: step ${st} tek doğru`); return r[0].html; };
  eq(correct(0), `{${names.slice(0, k).join(', ')}}`, `total seed ${s}: partition şıkkı`);
  const contrib = shares.map((p, i) => p * rates[i]), mx = contrib.indexOf(Math.max(...contrib));
  ok(contrib.filter((c) => c === contrib[mx]).length === 1, `total seed ${s}: baskın kol tek`);
  ok(correct(4).startsWith(names[mx] + ' kolu') || correct(4).startsWith(names[mx] + ' branch'), `total seed ${s}: baskın kol şıkkı (${correct(4)})`);
  const lo = Math.min(...rates) / 100, hi = Math.max(...rates) / 100, meanQ = rates.reduce((x, y) => x + y, 0) / k / 100;
  ok(correct(5).startsWith(`${lo} ≤ P(E) ≤ ${hi}`) && lo <= val + 1e-12 && val <= hi + 1e-12 && Math.abs(val - meanQ) > 1e-9, `total seed ${s}: aralık şıkkı`);
}
// determinizm
for (const id of Object.keys(PT.drills).filter((k) => D(k).topic.startsWith('3.'))) {
  const j = (e) => JSON.stringify(e, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
  ok(j(gen(id, 77, {})) === j(gen(id, 77, {})), `${id}: determinizm`);
}

// =====================================================================================================
// C) Sabit seed'li Monte Carlo (yalnızca PT.rng) — notlardaki cevaplar
// =====================================================================================================
console.log('Monte Carlo (seed sabit):');
function cond(seed, trials, sample) { // sample(r) -> [inF, inE]
  const r = PT.rng(seed); let nF = 0, nEF = 0;
  for (let t = 0; t < trials; t++) { const [f, e] = sample(r); if (f) { nF++; if (e) nEF++; } }
  return nEF / nF;
}
const pick = (r, probs) => { let u = r(), acc = 0; for (let i = 0; i < probs.length; i++) { acc += probs[i]; if (u < acc) return i; } return probs.length - 1; };
const TOL = 0.01;
// tablo: 900 kişi
near(cond(11, 300000, (r) => { const k = pick(r, [460 / 900, 40 / 900, 140 / 900, 260 / 900]); return [k === 0 || k === 2, k === 0]; }), 23 / 30, TOL, 'P(M|E) = 23/30');
// zar
near(cond(12, 300000, (r) => { const a = 1 + Math.floor(r() * 6), b = 1 + Math.floor(r() * 6); return [a === 3, a + b === 8]; }), 1 / 6, TOL, 'ilk zar 3 ⇒ toplam 8 = 1/6');
// iki madeni para
near(cond(13, 200000, (r) => { const x = r() < 0.5, y = r() < 0.5; return [x, x && y]; }), 1 / 2, TOL, 'ilk atış tura ⇒ ikisi tura = 1/2');
near(cond(14, 200000, (r) => { const x = r() < 0.5, y = r() < 0.5; return [x || y, x && y]; }), 1 / 3, TOL, 'en az bir tura ⇒ ikisi tura = 1/3');
// ağırlıklı zar: 1/9, 2/9, ...
near(cond(15, 300000, (r) => { const k = 1 + pick(r, [1 / 9, 2 / 9, 1 / 9, 2 / 9, 1 / 9, 2 / 9]); return [k > 3, k === 1 || k === 4]; }), 2 / 5, TOL, 'ağırlıklı zar P(tam kare | >3) = 2/5');
// Joe: sol 0.4, sağ 0.4, başka 0.2
near(cond(16, 300000, (r) => { const k = pick(r, [0.4, 0.4, 0.2]); return [k !== 0, k === 1]; }), 2 / 3, TOL, 'Joe: P(sağ | solda yok) = 2/3');
// Celine: coin, sonra A notu (kimya 2/3, Fransızca 1/2)
{
  const r = PT.rng(17); let n = 0, h = 0; const T = 300000;
  for (let t = 0; t < T; t++) { const chem = r() < 0.5; const A = r() < (chem ? 2 / 3 : 1 / 2); if (chem && A) h++; n++; }
  near(h / n, 1 / 3, TOL / 2, 'Celine P(kimya ∧ A) = 1/3');
}
// urn 8K4B koymadan 2 çekiliş
{
  const r = PT.rng(18); let h = 0; const T = 300000;
  for (let t = 0; t < T; t++) { const i = Math.floor(r() * 12); let j = Math.floor(r() * 11); if (j >= i) j++; if (i < 8 && j < 8) h++; }
  near(h / T, 14 / 33, TOL / 2, 'urn 8K4B: P(iki kırmızı) = 14/33');
}
// ağırlıklı urn (r=2,w=1): 28/45
{
  const r = PT.rng(19); let h = 0; const T = 300000;
  for (let t = 0; t < T; t++) {
    const wt = []; for (let i = 0; i < 8; i++) wt.push(2); for (let i = 0; i < 4; i++) wt.push(1);
    let W = 20, u = r() * W, i = 0; while (u >= wt[i]) { u -= wt[i]; i++; }
    W -= wt[i]; const red1 = i < 8; wt[i] = 0; u = r() * W; let j = 0; while (u >= wt[j]) { u -= wt[j]; j++; }
    if (red1 && j < 8) h++;
  }
  near(h / T, 28 / 45, TOL / 2, 'ağırlıklı urn (r=2,w=1): 28/45');
}
// aslar: 52 kart, 4 el × 13
{
  const r = PT.rng(20); let h = 0; const T = 120000;
  const deck = []; for (let i = 0; i < 52; i++) deck.push(i < 4 ? 1 : 0);
  for (let t = 0; t < T; t++) {
    const d = r.shuffle(deck); let good = true;
    for (let hnd = 0; hnd < 4 && good; hnd++) { let a = 0; for (let k = 0; k < 13; k++) a += d[hnd * 13 + k]; if (a !== 1) good = false; }
    if (good) h++;
  }
  near(h / T, 2197 / 20825, 0.004, 'aslar: P(her elde 1 as) = 2197/20825');
}
// toplam olasılık
for (const [nm, sh, rt, exact, seed] of [['sigorta', [0.3, 0.7], [0.4, 0.2], 0.26, 21], ['fener', [0.2, 0.3, 0.5], [0.7, 0.4, 0.3], 0.41, 22]]) {
  const r = PT.rng(seed); let h = 0; const T = 300000;
  for (let t = 0; t < T; t++) { const k = pick(r, sh); if (r() < rt[k]) h++; }
  near(h / T, exact, TOL / 2, `toplam olasılık ${nm}: P(E) = ${exact}`);
}

console.log(fails ? `${fails} FAILURES (${checks} checks)` : `ALL OK (${checks} checks)`);
process.exit(fails ? 1 : 0);
