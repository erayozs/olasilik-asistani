// Usage: node tests/notes-probability.test.js
// js/drills/probability.js: notlardaki örnekler birebir (notes seçeneği), kesin değerler, bağımsız enumerasyon,
// sabit seed'li Monte Carlo karşılaştırması ve PT.checkNum davranışı (tolerans) testleri.
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/probability.js']));
const K = PT.comb;
// F(x) = PT.F(x); F(a, b) = tam kesir a/b
const F = (a, b) => (b === undefined ? PT.F(a) : new PT.Frac(BigInt(a), BigInt(b)));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) pass++;
  else { fail++; console.log('✗', name, extra !== undefined ? extra : ''); }
};
const eqF = (name, got, want) => ok(name, F(got).eq(F(want)), `got ${F(got).show()} want ${F(want).show()}`);
const gen = (id, opts, seed) => PT.drills[id].generate(PT.rng(seed), opts);
const fields = (ex) => ex.steps.filter((s) => s.kind === 'number').flatMap((s) => s.fields);
const ansOf = (ex, label) => { const f = fields(ex).find((x) => x.label === label); return f ? f.answer : undefined; };

// Seed'li Monte Carlo: |tahmin − p| ≤ 4.5σ
function mc(name, n, seed, p, trial) {
  const rng = PT.rng(seed);
  let hit = 0;
  for (let i = 0; i < n; i++) if (trial(rng)) hit++;
  const est = hit / n, pv = F(p).toNumber(), tol = 4.5 * Math.sqrt(pv * (1 - pv) / n) + 1e-9;
  ok(`MC ${name}: ${est.toFixed(5)} ≈ ${pv.toFixed(5)}`, Math.abs(est - pv) <= tol, `|Δ|=${Math.abs(est - pv).toFixed(5)} tol=${tol.toFixed(5)}`);
}
const sampleK = (rng, n, k) => rng.shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, k);

// ---------------------------------------------------------------- 1) events-dice (H1 s.22)
{
  const ex = gen('events-dice', { notes: true }, 1);
  const d = ex.data;
  ok('dice notes: E = toplam 7, F = en az bir 6', d.E === 'sum=7' && d.F === 'has6');
  ok('dice notes: |A| = 6, |A^c| = 30', d.nE === 6 && d.nEc === 30);
  ok('dice notes: |F|=11 |A∩F|=2 |A∪F|=15', d.nF === 11 && d.nEF === 2 && d.nU === 15);
  ok('dice notes: De Morgan sayıları 36−15, 36−2', d.nEcFc === 21 && d.nEcUFc === 34);
  ok('dice notes: A elemanları statement\'ta', ex.statement.includes('(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)'));
  eqF('dice notes: |A| alanı', ansOf(ex, '|E|'), 6);
  eqF('dice notes: |E∪F| alanı', ansOf(ex, '|E ∪ F|'), 15);
  // bağımsız enumerasyon
  let A = 0, U = 0;
  for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) { if (i + j === 7) A++; if (i + j === 7 || i === 6 || j === 6) U++; }
  ok('dice notes: elle enumerasyon', A === 6 && U === 15);
  mc('dice P(A∪F)=15/36', 200000, 4242, F(15).div(36), (r) => { const i = r.int(1, 6), j = r.int(1, 6); return i + j === 7 || i === 6 || j === 6; });
  // De Morgan her seed'de (rastgele olay çiftleri)
  for (let s = 1; s <= 60; s++) { const e = gen('events-dice', {}, s).data; ok(`dice De Morgan seed ${s}`, e.nEcFc === 36 - e.nU && e.nEcUFc === 36 - e.nEF && e.nU === e.nE + e.nF - e.nEF); }
}

// ---------------------------------------------------------------- 2) incl-excl
{
  const seen = {};
  for (let s = 1; s <= 80; s++) { const ex = gen('incl-excl', { notes: true, kind: 'two' }, s); seen[ex.data.id] = ex; }
  ok('incl-excl notes: kitaplar ve sigara/puro ikisi de üretildi', !!seen.books && !!seen.smoke);
  const bk = seen.books.data;
  // data.* birim cinsinden (1 birim = .05): P = birim·5/100
  eqF('kitaplar: P(A∪B) = .6', F(bk.union * 5, 100), F(3, 5)); eqF('kitaplar: P(hiçbiri) = .4 (H2 s.72)', F(bk.none * 5, 100), F(2, 5));
  ok('kitaplar: yalnız A=.2, yalnız B=.1, tam biri=.3', bk.aOnly === 4 && bk.bOnly === 2 && bk.exactlyOne === 6);
  eqF('kitaplar: P(A)=.5', F(bk.pA * 5, 100), F(1, 2)); eqF('kitaplar: P(B)=.4', F(bk.pB * 5, 100), F(2, 5)); eqF('kitaplar: P(AB)=.3', F(bk.pAB * 5, 100), F(3, 10));
  // ikinci adımın alan cevabı (decimal): 2/5
  eqF('kitaplar: adım-2 cevabı 2/5', seen.books.steps[1].fields[0].answer, F(2, 5));
  const sm = seen.smoke.data;
  ok('sigara/puro: hiçbiri %70, puro-ama-sigara-değil %2, birleşim %30', sm.none === 70 && sm.bOnly === 2 && sm.union === 30 && sm.pA === 28 && sm.pB === 7 && sm.pAB === 5);
  eqF('sigara/puro: adım-2 cevabı 70', seen.smoke.steps[1].fields[0].answer, 70);
  // dil sınıfları
  const ex = gen('incl-excl', { notes: true, kind: 'three' }, 3);
  const d = ex.data;
  ok('dil: |A|=28 |B|=26 |C|=16 |AB|=12 |AC|=4 |BC|=6 |ABC|=2', d.N === 100 && d.a === 28 && d.b === 26 && d.c === 16 && d.ab === 12 && d.ac === 4 && d.bc === 6 && d.abc === 2);
  ok('dil: |A∪B∪C| = 50', d.union === 50);
  eqF('dil (a): hiçbirinde değil = 1/2', d.pNone, F(1, 2));
  eqF('dil (b): tam bir sınıf = 32/100 = 8/25', d.pOne, F(8, 25));
  eqF('dil (c): 2 öğrenciden en az biri = 149/198', d.pTwoSel, F(149, 198));
  ok('dil: yalnız A,B,C = 14,10,8', d.onlyA === 14 && d.onlyB === 10 && d.onlyC === 8);
  eqF('dil: tam iki', d.pTwo, F(16, 100));
  // bağımsız: popülasyon taraması
  const pop = [];
  const R = { A: 14, B: 10, C: 8, AB: 10, AC: 2, BC: 4, ABC: 2, N: 50 };
  Object.keys(R).forEach((k) => { for (let i = 0; i < R[k]; i++) pop.push(k); });
  ok('dil: popülasyon 100', pop.length === 100);
  let atLeast = 0, pairs = 0;
  for (let i = 0; i < 100; i++) for (let j = i + 1; j < 100; j++) { pairs++; if (pop[i] !== 'N' || pop[j] !== 'N') atLeast++; }
  eqF('dil (c): tüm 4950 çift taraması', F(atLeast, pairs), F(149, 198));
  mc('dil P(hiçbiri)=1/2', 100000, 11, F(1, 2), (r) => pop[r.int(0, 99)] === 'N');
  mc('dil P(tam bir)=8/25', 100000, 12, F(8, 25), (r) => ['A', 'B', 'C'].includes(pop[r.int(0, 99)]));
  mc('dil P(2 öğrenci, en az biri sınıfta)=149/198', 200000, 13, F(149, 198), (r) => { const [i, j] = sampleK(r, 100, 2); return pop[i] !== 'N' || pop[j] !== 'N'; });
  // rastgele 3-olay: Venn bölgeleri negatif değil, IE tutarlı (generate içinde kontrol edilir; throw yok)
  for (let s = 1; s <= 80; s++) { const e = gen('incl-excl', { kind: 'three' }, s).data; ok(`3-olay seed ${s}: IE`, e.union === e.a + e.b + e.c - e.ab - e.ac - e.bc + e.abc && e.onlyA > 0 && e.onlyB > 0 && e.onlyC > 0 && e.N - e.union === e.none); }
}

// ---------------------------------------------------------------- 3) equally-likely (H2 s.80–88)
{
  const get = (kind, seed) => gen('equally-likely', { notes: true, kind }, seed);
  let ex = get('urn', 1), d = ex.data;
  ok('urn notes: 6B 5S 3 çekiş 1 beyaz', d.a === 6 && d.b === 5 && d.k === 3 && d.j === 1);
  eqF('urn notes: P = 4/11 (H2 s.80–83)', d.p, F(4, 11)); ok('urn notes: |S|=165, |E|=60', d.total === 165n && d.fav === 60n);
  ok('urn notes: sıralı 990/360', d.ordTotal === 990n && d.ordFav === 360n);
  eqF('urn notes: P(en az bir beyaz)=31/33', d.extra, F(31, 33));
  eqF('urn notes: adım-3 cevabı 4/11', ex.steps[2].fields[0].answer, F(4, 11));
  mc('urn 6B5S P(1B2S)=4/11', 200000, 21, F(4, 11), (r) => { const s = sampleK(r, 11, 3); return s.filter((x) => x < 6).length === 1; });
  ex = get('committee', 1); d = ex.data;
  ok('komite notes: 6E 9K, 5 kişi, 3 erkek', d.a === 6 && d.b === 9 && d.k === 5 && d.j === 3);
  eqF('komite notes: P = 240/1001 (H2 s.87–88)', d.p, F(240, 1001)); ok('komite notes: C(15,5)=3003, |E|=720', d.total === 3003n && d.fav === 720n);
  eqF('komite notes: en çok 1 erkek = 294/1001', d.extra, F(294, 1001));
  mc('komite P(3E2K)=240/1001', 200000, 22, F(240, 1001), (r) => { const s = sampleK(r, 15, 5); return s.filter((x) => x < 6).length === 3; });
  ex = get('couples', 1); d = ex.data;
  ok('çift notes: 10 çift, 5 kişi', d.c === 10 && d.k === 5);
  eqF('çift notes: P(N)=2^5 C(10,5)/C(20,5) = 168/323 (H2 s.84–86)', d.p, F(168, 323)); ok('çift notes: 8064/15504', d.fav === 8064n && d.total === 15504n);
  mc('10 çift 5 kişi hiç çift yok', 200000, 23, F(168, 323), (r) => { const s = sampleK(r, 20, 5); return new Set(s.map((x) => x >> 1)).size === 5; });
  ex = get('dice', 1); d = ex.data;
  ok('zar notes: toplam 7', d.s === 7 && d.ways === 6); eqF('zar notes: P = 1/6 (H2 s.78–79)', d.p, F(1, 6)); eqF('zar notes: P(≤7)=7/12', d.pLe, F(7, 12));
  mc('zar toplam 7', 200000, 24, F(1, 6), (r) => r.int(1, 6) + r.int(1, 6) === 7);
  // mix + notes dört türü de üretir
  const kinds = new Set(); for (let s = 1; s <= 60; s++) kinds.add(gen('equally-likely', { notes: true }, s).data.kind);
  ok('equally-likely notes (karışık): 4 tür', kinds.size === 4, [...kinds].join());
  // rastgele: kapalı formül vs enumerasyon generate içinde; burada ek bağımsız kontrol: couples kapalı formül = sıralı çarpım
  for (let s = 1; s <= 60; s++) {
    const e = gen('equally-likely', { kind: 'couples' }, s).data;
    let seq = F(1); for (let i = 0; i < e.k; i++) seq = seq.mul(F(2 * e.c - 2 * i, 2 * e.c - i));
    ok(`çift seed ${s}: sıralı çarpım = kapalı formül`, seq.eq(e.p));
  }
}

// ---------------------------------------------------------------- 4) birthday-matching (H2 s.92–97)
{
  let ex = gen('birthday-matching', { notes: true, kind: 'birthday' }, 1), d = ex.data;
  ok('doğum günü notes: D=365, n=23', d.D === 365 && d.n === 23);
  let p = F(1); for (let i = 0; i < 23; i++) p = p.mul(F(365 - i, 365));
  ok('doğum günü n=23: P(farklı) = 365·364···343/365^23', d.pNone.eq(p) && d.pNone.eq(F(K.P(365, 23), K.pow(365, 23))));
  ok('doğum günü n=23: ≈ 0.4927 (eşleşme ≈ 0.5073)', Math.abs(d.pNone.toNumber() - 0.492703) < 1e-6 && Math.abs(d.pMatch.toNumber() - 0.507297) < 1e-6);
  ok('doğum günü D=365: P ≥ ½ için en az n = 23', d.n50 === 23);
  mc('doğum günü n=23 hepsi farklı', 200000, 31, d.pNone, (r) => { const seen = new Set(); for (let i = 0; i < 23; i++) seen.add(r.int(0, 364)); return seen.size === 23; });
  // küçük D: enumerasyon
  ex = gen('birthday-matching', { kind: 'birthday' }, 5); d = ex.data;
  ok('doğum günü rastgele: 3 ≤ n', d.n >= 3);
  let enumOK = true;
  for (const [D, n] of [[5, 3], [6, 4], [10, 4], [7, 5]]) {
    let all = 0, good = 0;
    const tot = Math.pow(D, n);
    for (let x = 0; x < tot; x++) { let y = x; const seen = new Set(); for (let i = 0; i < n; i++) { seen.add(y % D); y = Math.floor(y / D); } all++; if (seen.size === n) good++; }
    if (!PT.drills['birthday-matching'].birthdayNone(D, n).eq(F(good, all))) enumOK = false;
  }
  ok('doğum günü: birkaç (D, n) için tam enumerasyon = formül', enumOK);
  // şapka
  ex = gen('birthday-matching', { notes: true, kind: 'hats' }, 1); d = ex.data;
  ok('şapka notes: N=5', d.N === 5);
  eqF('şapka N=5: P = 11/30', d.pNone, F(11, 30)); ok('şapka N=5: D_5 = 44', d.dN === 44);
  const known = { 2: [1, 2], 3: [1, 3], 4: [3, 8], 5: [11, 30], 6: [53, 144], 7: [103, 280] };
  for (const N of [2, 3, 4, 5, 6, 7]) eqF(`şapka P_${N}`, PT.drills['birthday-matching'].hatP(N), F(known[N][0], known[N][1]));
  const Dn = { 2: 1, 3: 2, 4: 9, 5: 44, 6: 265, 7: 1854 };
  for (const N of [2, 3, 4, 5, 6, 7]) ok(`şapka D_${N} (enumerasyon) = ${Dn[N]}`, PT.drills['birthday-matching'].derangements(N) === Dn[N] && F(Dn[N], K.fact(N)).eq(known[N] ? F(known[N][0], known[N][1]) : 0));
  eqF('şapka: Σ P(E…E) = 1/k!', gen('birthday-matching', { notes: true, kind: 'hats' }, 2).data.sk, F(1, K.fact(gen('birthday-matching', { notes: true, kind: 'hats' }, 2).data.kk)));
  mc('şapka N=5 kimse kendi şapkasını almaz', 200000, 32, F(11, 30), (r) => r.shuffle([0, 1, 2, 3, 4]).every((v, i) => v !== i));
  mc('şapka N=7', 200000, 33, F(103, 280), (r) => r.shuffle([0, 1, 2, 3, 4, 5, 6]).every((v, i) => v !== i));
  ok('şapka: 1/e\'ye yakınlık (N=7)', Math.abs(PT.drills['birthday-matching'].hatP(7).toNumber() - Math.exp(-1)) < 1 / 5040 + 1e-9);
}

// ---------------------------------------------------------------- 5) classic-prob (H2 s.103–109, H3 s.21–28)
{
  const C = PT.drills['classic-prob'];
  // Example 6: 8 kale
  let ex = gen('classic-prob', { notes: true, kind: 'rooks' }, 1), d = ex.data;
  ok('kale notes: n=8', d.n === 8);
  eqF('kale n=8: P = 8!/C(64,8) = 560/61474519', d.p, F(560, 61474519));
  ok('kale n=8: |S|=C(64,8)=4,426,165,368 |E|=40320', d.total === 4426165368n && d.good === 40320n);
  ok('kale n=8: satır-satır DP = 8!', C.rookDP(8) === 40320);
  ok('kale n=8: sıralı yol (8!)²/P(64,8) aynı', F(K.fact(8) ** 2n, K.P(64, 8)).eq(d.p));
  ok('kale n=8: "0" cevabı reddedilir', !PT.checkNum('0', ex.steps[2].fields[0].answer, ex.steps[2].fields[0].tol).ok);
  ok('kale n=8: 9.11e-6 kabul edilir', PT.checkNum('9.11e-6', ex.steps[2].fields[0].answer, ex.steps[2].fields[0].tol).ok);
  ok('kale n=8: kesir 560/61474519 kabul', PT.checkNum('560/61474519', ex.steps[2].fields[0].answer, ex.steps[2].fields[0].tol).ok);
  // n ≤ 6 tam enumerasyon (n=6: 1.9 milyon yerleşim)
  for (const n of [2, 3, 4, 5, 6]) {
    const b = C.rookBrute(n);
    ok(`kale n=${n}: enumerasyon ${b.good}/${b.total} = n!/C(n²,n)`, BigInt(b.good) === K.fact(n) && BigInt(b.total) === K.C(n * n, n) && C.rookDP(n) === Number(K.fact(n)));
  }
  mc('kale n=3 (6/84)', 300000, 41, F(6, 84), (r) => { const s = sampleK(r, 9, 3); return new Set(s.map((x) => Math.floor(x / 3))).size === 3 && new Set(s.map((x) => x % 3)).size === 3; });
  mc('kale n=4 (24/1820)', 600000, 42, F(24, 1820), (r) => { const s = sampleK(r, 16, 4); return new Set(s.map((x) => x >> 2)).size === 4 && new Set(s.map((x) => x & 3)).size === 4; });
  // Example 7: blackjack
  ex = gen('classic-prob', { notes: true, kind: 'cards' }, 1); d = ex.data;
  ok('blackjack notes', d.id === 'bj'); eqF('blackjack = 64/C(52,2) = 32/663 (H2 s.104)', d.p, F(32, 663));
  ok('blackjack: |S|=1326, |E|=64', d.total === 1326n && d.fav === 64n);
  ok('blackjack: brifteki 64/663 DEĞİL (o, pay sıralı payda sırasız karışımı)', !d.p.eq(F(64, 663)) && F(128, 1326).eq(F(64, 663)));
  mc('blackjack', 400000, 51, F(32, 663), (r) => { const [i, j] = sampleK(r, 52, 2); const ra = (x) => x >> 2; const ace = (x) => ra(x) === 0, ten = (x) => ra(x) >= 9; return (ace(i) && ten(j)) || (ace(j) && ten(i)); });
  // Example 12: 10 çift ayakkabı, 8 ayakkabı
  ex = gen('classic-prob', { notes: true, kind: 'shoes' }, 1); d = ex.data;
  ok('ayakkabı notes: 10 çift, 8', d.c === 10 && d.m === 8);
  eqF('ayakkabı (a) hiç çift yok = C(10,8)2^8/C(20,8) = 384/4199', d.pa, F(384, 4199));
  eqF('ayakkabı (b) tam 1 çift = 10·C(9,6)·2^6/C(20,8) = 1792/4199', d.pb, F(1792, 4199));
  ok('ayakkabı: sayılar 11520 ve 53760 / 125970', d.none === 11520n && d.one === 53760n && d.total === 125970n);
  ok('ayakkabı: histogram toplamı C(20,8) ve h0,h1 doğru', d.hist.reduce((a, b) => a + b, 0) === 125970 && d.hist[0] === 11520 && d.hist[1] === 53760);
  const shoeTrial = (r) => { const s = sampleK(r, 20, 8); const cnt = {}; s.forEach((x) => { cnt[x >> 1] = (cnt[x >> 1] || 0) + 1; }); return Object.values(cnt).filter((v) => v === 2).length; };
  mc('ayakkabı (a) 0 çift', 200000, 52, F(384, 4199), (r) => shoeTrial(r) === 0);
  mc('ayakkabı (b) tam 1 çift', 200000, 53, F(1792, 4199), (r) => shoeTrial(r) === 1);
  // Example 13: 4 evli çift
  ex = gen('classic-prob', { notes: true, kind: 'row' }, 1); d = ex.data;
  ok('4 çift notes: c=4', d.c === 4); eqF('4 çift sırada = 13824/40320 = 12/35 (H3 s.28)', d.p, F(12, 35));
  ok('4 çift: IE terimleri N1..N4 = 40320, 17280, 3840, 384', d.terms[1] === 40320n && d.terms[2] === 17280n && d.terms[3] === 3840n && d.terms[4] === 384n);
  ok('4 çift: yan yana en az bir çift = 26496', d.atLeast === 26496n);
  mc('4 çift: kimse eşinin yanında değil', 300000, 54, F(12, 35), (r) => { const a = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7]); for (let k = 0; k < 7; k++) if ((a[k] >> 1) === (a[k + 1] >> 1)) return false; return true; });
  // c = 2 ve c = 3 için enumerasyon sonucu (generate içinde zaten doğrulanıyor): ikisinde de 1/3
  {
    const seenC = {};
    for (let s = 1; s <= 60; s++) { const e = gen('classic-prob', { kind: 'row' }, s).data; seenC[e.c] = e.p; }
    ok('evli çiftler sırada: c=3 ve c=4 üretildi', !!seenC[3] && !!seenC[4]);
    eqF('3 çift sırada: P = 1/3', seenC[3], F(1, 3)); eqF('4 çift sırada (rastgele mod): P = 12/35', seenC[4], F(12, 35));
  }
  // Example 10: i. sırada kız
  for (let s = 1; s <= 40; s++) { const g = gen('classic-prob', { kind: 'girl' }, s).data; eqF(`kız seed ${s}: g/(b+g)`, g.p, F(g.g, g.b + g.g)); }
  const g0 = gen('classic-prob', { kind: 'girl' }, 7).data;
  mc(`kız: b=${g0.b} g=${g0.g}, ${g0.i}. konum`, 200000, 55, g0.p, (r) => r.shuffle(Array.from({ length: g0.n }, (_, i) => i))[g0.i - 1] < g0.g);
  // mix+notes dört türü üretir (girl yok)
  const kinds = new Set(); for (let s = 1; s <= 60; s++) kinds.add(gen('classic-prob', { notes: true }, s).data.kind);
  ok('classic notes (karışık): rooks, cards, shoes, row', kinds.size === 4 && !kinds.has('girl'), [...kinds].join());
}

// ---------------------------------------------------------------- tolerans / cevap biçimi (tüm drill'ler, çok sayıda seed)
{
  let checked = 0, bad = 0;
  const reasons = [];
  for (const id of ['events-dice', 'incl-excl', 'equally-likely', 'birthday-matching', 'classic-prob']) {
    for (const notes of [false, true]) for (let s = 1; s <= 25; s++) {
      const ex = gen(id, { notes }, s * 31);
      for (const f of fields(ex)) {
        const a = F(f.answer);
        checked++;
        const exact = PT.checkNum(a.toString(), a, f.tol).ok;
        let near;
        if (a.isInt()) near = !PT.checkNum(a.add(1).toString(), a, f.tol).ok && PT.checkNum(a.toString(), a, f.tol).ok;
        else if (Math.abs(a.toNumber()) < 0.003) near = PT.checkNum(a.toNumber().toPrecision(3), a, f.tol).ok && !PT.checkNum('0', a, f.tol).ok;
        else near = PT.checkNum(a.dec(4), a, f.tol).ok && !PT.checkNum(a.add(F(1, 100)).dec(4), a, f.tol).ok;
        if (!exact || !near) { bad++; if (reasons.length < 5) reasons.push(`${id} seed ${s * 31} ${f.label} = ${a.show()}`); }
      }
    }
  }
  ok(`checkNum: ${checked} alanda kesir/4 ondalık/3 anlamlı basamak kabul, yakın-yanlış ret`, bad === 0, reasons.join(' | '));
}

console.log(`\nnotes-probability: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
