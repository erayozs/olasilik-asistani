// node tests/notes-bayes-ex.test.js
// js/drills/bayes-ex.js için: notlardaki örneklerin birebir üretimi (H5 s.4–22), iki bağımsız yol (formül vs. enumerasyon/tablo),
// sabit seed'li Monte Carlo karşılaştırması (rng yalnızca PT.rng), tek-doğru-cevap kapıları, cevap girişi toleransı.
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/bayes-ex.js']));
const F = PT.F;
let bad = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { bad++; console.log('✗', msg); } };
const eqF = (a, b, msg) => ok(F(a).eq(F(b)), `${msg}: ${F(a).show(6)} ≠ ${F(b).show(6)}`);
const close = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b} (tol ${tol})`);
const D = (id) => PT.drills[id];
const gen = (id, seed, opts) => D(id).generate(PT.rng(seed), opts || {});
const fieldsOf = (ex) => ex.steps.filter((s) => s.kind === 'number').flatMap((s) => s.fields);

// ------------------------------------------------------------------ 1) Notlardaki örnekler (notes: true)
{
  // madeni para: 2×A(1/4) + 1×B(3/4), H → P(A|H) = 2/5  (H5 s.4–6, 12)
  const ex = gen('bayes-coins-urn', 1, { notes: true, variant: 'coins' });
  const { P, R } = ex.data;
  ok(P.a === 2 && P.b === 1 && P.ev === 'H' && P.target === 'A', 'coins notes parametreleri');
  eqF(R.pe, '5/12', 'coins P(H)'); eqF(R.post[0], '2/5', 'coins P(A|H)'); eqF(R.post[1], '3/5', 'coins P(B|H)');
  eqF(R.joint[0], '1/6', 'coins P(H∩A)'); eqF(R.joint[1], '1/4', 'coins P(H∩B)');
  eqF(ex.steps[4].fields[0].answer, '2/5', 'coins adım: posterior alanı');
  // 3 kart: üst kırmızı → alt siyah = 1/3  (H5 s.17–18)
  const ec = gen('bayes-coins-urn', 2, { notes: true, variant: 'cards' });
  eqF(ec.data.R.ans, '1/3', 'cards notes 1/3');
  eqF(ec.data.R.pe, '1/2', 'cards P(üst K)');
  ok(ec.data.R.faces.m === 3 && ec.data.R.faces.opp === 1, 'cards notes: 3 kırmızı yüz, 1 tanesinin arkası siyah (R3)');
  eqF(ec.steps[1].fields[1].answer, '1/3', 'cards yüz sayma adımı');
  eqF(ec.steps[5].fields[0].answer, '1/3', 'cards Bayes adımı');
}
{
  // kayıp uçak: m=3 eşit prior, β1 = 0.4 → P(R1|E)=β/(β+2)=1/6, P(Rj|E)=1/(β+2)=5/12  (H5 s.13–16)
  const ex = gen('plane-search', 3, { notes: true });
  const { P, R } = ex.data;
  ok(P.m === 3 && P.equal && P.beta.eq(F('2/5')), 'plane notes parametreleri');
  eqF(R.pe, '4/5', 'plane P(E)');
  const b = P.beta;
  eqF(R.post[0], b.div(b.add(2)), 'plane P(R1|E) = β/(β+2)');
  eqF(R.post[1], F(1).div(b.add(2)), 'plane P(R2|E) = 1/(β+2)');
  eqF(R.post[0], '1/6', 'plane P(R1|E)=1/6'); eqF(R.post[1], '5/12', 'plane P(R2|E)=5/12'); eqF(R.post[2], '5/12', 'plane P(R3|E)=5/12');
  // genel β1 için kapalı biçim (β1 ∈ {0.1..0.9}, m=3 ve m=4 eşit prior)
  for (const m of [3, 4]) for (let k = 1; k <= 9; k++) {
    const Q = { m, p: Array.from({ length: m }, () => PT.comb.frac(1, m)), beta: PT.comb.frac(k, 10), equal: true };
    const r = D('plane-search').solvePlane(Q);
    eqF(r.post[0], Q.beta.div(Q.beta.add(m - 1)), `plane m=${m} β=${k}/10 P(R1|E)`);
    eqF(r.post[1], F(1).div(Q.beta.add(m - 1)), `plane m=${m} β=${k}/10 P(Rj|E)`);
    eqF(r.post.reduce((a, c) => a.add(c), F(0)), 1, `plane m=${m} β=${k}/10 Σ posterior`);
  }
}
{
  // parti kontrolü: N=20, n=2, .6/.3/.1, ikisi sağlam  (H5 s.20–22)
  const ex = gen('lot-inspection', 4, { notes: true });
  const { P, R } = ex.data;
  ok(P.N === 20 && P.n === 2 && P.k === 0 && P.ds.join() === '0,1,2', 'lot notes parametreleri');
  eqF(R.lik[0], 1, 'lot P(E|L0)'); eqF(R.lik[1], '9/10', 'lot P(E|L1)=0.9'); eqF(R.lik[2], '153/190', 'lot P(E|L2)=153/190');
  close(R.lik[2].toNumber(), 0.8053, 5e-5, 'lot 153/190 ≈ 0.8053 (notlarda 0.81 olarak yuvarlanmış)');
  eqF(R.pe, '903/950', 'lot P(E) tam kesir');
  eqF(R.post[0], '190/301', 'lot P(L0|E) tam kesir = 190/301');
  close(R.post[0].toNumber(), 0.6312, 5e-5, 'lot P(L0|E) ≈ 0.6312');
  // Notlardaki yuvarlanmış zincir: 0.81 ile 600/951
  const rounded = F('0.6').div(F('0.6').add(F('0.9').mul('0.3')).add(F('0.1').mul('0.81')));
  eqF(rounded, '600/951', 'notlardaki yuvarlanmış zincir = 600/951');
  close(rounded.toNumber(), 0.6309, 5e-5, '600/951 ≈ 0.6309 (≈ 0.63)');
  ok(Math.abs(rounded.toNumber() - R.post[0].toNumber()) < 4e-4, 'yuvarlanmış (600/951) ile tam (190/301) fark < 4e-4');
  // cevap girişi: notes modunda tam kesir, 4 ondalık ve notlardaki 600/951 kabul; 0.63 ve 0.60 kabul değil
  const fld = ex.steps[4].fields[0];
  ok(PT.checkNum('190/301', fld.answer, fld.tol).ok, 'notes: 190/301 kabul');
  ok(PT.checkNum('0.6312', fld.answer, fld.tol).ok, 'notes: 0.6312 kabul');
  ok(PT.checkNum('0.6309', fld.answer, fld.tol).ok, 'notes: 0.6309 (600/951) kabul');
  ok(PT.checkNum('600/951', fld.answer, fld.tol).ok, 'notes: 600/951 kabul');
  ok(!PT.checkNum('0.63', fld.answer, fld.tol).ok, 'notes: 0.63 (2 hane) kabul değil');
  ok(!PT.checkNum('0.60', fld.answer, fld.tol).ok, 'notes: 0.60 kabul değil');
  const likFlds = ex.steps[1].fields;
  ok(PT.checkNum('0.81', likFlds[2].answer, likFlds[2].tol).ok && PT.checkNum('153/190', likFlds[2].answer, likFlds[2].tol).ok, 'notes: P(E|L2) için 0.81 ve 153/190 kabul');
  ok(!PT.checkNum('0.9', likFlds[2].answer, likFlds[2].tol).ok, 'notes: P(E|L2)=0.9 kabul değil');
  ok(likFlds[1].answer.eq(F('9/10')), 'notes: P(E|L1) alanı 9/10');
  // enumerasyon yolu notlardaki sayıları da verir
  const E = D('lot-inspection').enumLot(P);
  ok(E.tot === 190 && E.cnt.join() === '190,171,153', `enumSubsets: ${E.tot} alt küme, uygun ${E.cnt.join()}`);
  eqF(E.post[0], '190/301', 'enum P(L0|E)');
}

// ------------------------------------------------------------------ 2) Çok seed × seçenek: iki yol, kapılar, cevap girişi
const SEEDS = 120;
let nNum = 0, nTies = 0;
for (const id of ['bayes-coins-urn', 'plane-search', 'lot-inspection']) {
  for (let s = 1; s <= SEEDS; s++) for (const notes of [false, true]) {
    const ex = gen(id, s * 7919, { notes });
    const tag = `${id} seed=${s} notes=${notes}`;
    // adımlardaki her sayısal cevap: tam kesir ve 4 ondalık yuvarlaması kabul; 0 / 1 gibi uzak değerler kabul değil
    for (const f of fieldsOf(ex)) {
      nNum++;
      const a = F(f.answer);
      ok(PT.checkNum(a.toString(), a, f.tol).ok, `${tag}: tam kesir ${a} kabul`);
      if (!a.isInt()) {
        ok(PT.checkNum(a.toNumber().toFixed(4), a, f.tol).ok, `${tag}: 4 ondalık ${a.toNumber().toFixed(4)} kabul (${a})`);
        ok(!PT.checkNum(String(a.toNumber() + 0.01), a, f.tol).ok, `${tag}: +0.01 kabul değil`);
      }
    }
    // choice: tam 1 doğru; multi ≥1 doğru
    ex.steps.forEach((st, i) => {
      if (st.kind === 'choice') ok(st.options.filter((o) => o.correct).length === 1, `${tag} adım ${i}: choice tam 1 doğru`);
      if (st.kind === 'multi') ok(st.options.filter((o) => o.correct).length >= 1, `${tag} adım ${i}: multi ≥1 doğru`);
    });
  }
}
// madeni para / kart: Bayes ≡ ortak tablo (para tek tek) ≡ yüz sayma; tüm olası (a,b,pA,pB,ev) kümesinde
{
  const d = D('bayes-coins-urn');
  let n = 0;
  for (const p of [F('1/4'), F('3/4'), F('1/3'), F('1/10')]) for (const pb of [F('1/2'), F('2/3'), F('4/5')]) for (let a = 1; a <= 4; a++) for (let b = 1; b <= 3; b++) for (const ev of ['H', 'T', 'HH', 'TT', 'HT']) {
    const P = { a, b, pA: p, pB: pb, ev };
    const R = d.solveCoins(P), T = d.tableCoins(P);
    ok(R.post[0].eq(T.post[0]) && R.post[1].eq(T.post[1]) && R.pe.eq(T.pe), `coins ${JSON.stringify([a, b, String(p), String(pb), ev])} Bayes ≡ tablo`);
    n++;
  }
  for (let x = 1; x <= 4; x++) for (let y = 0; y <= 4; y++) for (let z = 1; z <= 4; z++) for (const e of ['K', 'S']) {
    if ((e === 'K' && x === 0) || (e === 'S' && y === 0)) continue;
    const P = { x, y, z, e };
    ok(d.solveCards(P).ans.eq(d.facesCards(P).ans), `cards ${x},${y},${z},${e} Bayes ≡ yüz sayma`);
    n++;
  }
  console.log(`coins/cards iki yol: ${n} örnek`);
}
// uçak: tek doğru cevap kapısı (eşit olmayan prior ⇒ tek en büyük posterior), tablo ≡ formül
{
  const d = D('plane-search');
  let uneq = 0, eq = 0;
  for (let s = 1; s <= 300; s++) {
    const ex = gen('plane-search', s * 104729, {});
    const { P, R } = ex.data;
    const T = d.tablePlane(P);
    ok(T.post.every((v, i) => v.eq(R.post[i])) && T.pe.eq(R.pe), `plane seed=${s} tablo ≡ formül`);
    ok(R.post[0].lt(P.p[0]) && R.post.slice(1).every((v, i) => v.gt(P.p[i + 1])), `plane seed=${s}: R1 azalır, diğerleri artar`);
    ok(R.post.reduce((a, c) => a.add(c), F(0)).eq(1), `plane seed=${s}: Σ posterior = 1`);
    const sorted = R.post.map((v) => v.toNumber()).sort((x, y) => y - x);
    if (P.equal) {
      eq++;
      const dec = ex.steps.find((st) => st.kind === 'multi');
      ok(!!dec && dec.options.map((o) => o.correct).join() === P.p.map((_, i) => i !== 0).join(), `plane seed=${s}: eşit prior ⇒ doğru küme {2..m}`);
      ok(sorted[0] - sorted[sorted.length - 1] > 0, 'plane: eşit prior posterior aralığı');
    } else {
      uneq++;
      ok(sorted[0] - sorted[1] >= 0.02, `plane seed=${s}: en büyük posterior tek (fark ${(sorted[0] - sorted[1]).toFixed(3)})`);
      const dec = ex.steps.filter((st) => st.kind === 'choice')[1];
      const iCorrect = dec.options.findIndex((o) => o.correct);
      ok(iCorrect === R.post.map((v) => v.toNumber()).indexOf(sorted[0]), `plane seed=${s}: karar adımı doğru bölge`);
      if (sorted[0] - sorted[1] < 0.02) nTies++;
    }
  }
  console.log(`plane: ${eq} eşit-prior, ${uneq} eşit-olmayan-prior örnek; eşitlik/belirsizlik: ${nTies}`);
}
// parti: kapalı hipergeometrik ≡ enumSubsets; posterior ≡ ortak tablo; tek en büyük posterior
{
  const d = D('lot-inspection');
  let n = 0;
  for (let s = 1; s <= 200; s++) {
    const ex = gen('lot-inspection', s * 15485863, {});
    const { P, R } = ex.data;
    const E = d.enumLot(P);
    ok(R.lik.every((v, i) => v.eq(E.lik[i])) && R.post.every((v, i) => v.eq(E.post[i])) && R.pe.eq(E.pe), `lot seed=${s} formül ≡ enumerasyon`);
    const sorted = R.post.map((v) => v.toNumber()).sort((x, y) => y - x);
    ok(sorted[0] - sorted[1] >= 0.02, `lot seed=${s}: en büyük posterior tek`);
    ok(R.post[P.ti].toNumber() >= 0.05 && R.post[P.ti].toNumber() <= 0.95, `lot seed=${s}: hedef posterior uç değerde değil`);
    ok(R.post.reduce((a, c) => a.add(c), F(0)).eq(1), `lot seed=${s}: Σ posterior = 1`);
    n++;
  }
  // doğrudan hipergeometrik özdeşlik: C(N−d,n)/C(N,n) = enumerasyon (tüm N,n,d,k küçük)
  for (const N of [6, 8, 10, 12]) for (const n of [1, 2, 3]) for (let dd = 0; dd <= 4; dd++) for (const k of [0, 1, 2]) {
    if (k > n || n > N || dd > N) continue;
    if (PT.comb.C(dd, k) * PT.comb.C(N - dd, n - k) === 0n) continue; // P(E)=0 ⇒ posterior tanımsız
    const P ={ N, n, ds: [dd], prior: [F(1)], k };
    ok(d.solveLot(P).lik[0].eq(d.enumLot(P).lik[0]), `lot N=${N} n=${n} d=${dd} k=${k}: formül ≡ enum`);
  }
  console.log(`lot iki yol: ${n} rastgele örnek`);
}

// ------------------------------------------------------------------ 3) Sabit seed'li Monte Carlo (yalnızca PT.rng)
const TRIALS = 200000;
function mcCheck(tag, est, exact, nCond) {
  const sigma = Math.sqrt(Math.max(exact * (1 - exact), 1e-4) / Math.max(nCond, 1));
  ok(Math.abs(est - exact) <= 5 * sigma + 1e-3, `${tag}: MC ${est.toFixed(4)} vs tam ${exact.toFixed(4)} (5σ=${(5 * sigma).toFixed(4)}, n=${nCond})`);
}
function mcCoins(P, seed) {
  const r = PT.rng(seed);
  const n = P.a + P.b;
  let nE = 0, nA = 0;
  for (let i = 0; i < TRIALS; i++) {
    const idx = r.int(0, n - 1);
    const p = (idx < P.a ? P.pA : P.pB).toNumber();
    let s = '';
    for (let j = 0; j < P.ev.length; j++) s += r() < p ? 'H' : 'T';
    if (s === P.ev) { nE++; if (idx < P.a) nA++; }
  }
  return { est: nA / nE, nE };
}
function mcCards(P, seed) {
  const r = PT.rng(seed);
  const cards = [];
  for (let i = 0; i < P.x; i++) cards.push(['K', 'K']);
  for (let i = 0; i < P.y; i++) cards.push(['S', 'S']);
  for (let i = 0; i < P.z; i++) cards.push(['K', 'S']);
  let nE = 0, nOpp = 0;
  for (let i = 0; i < TRIALS; i++) {
    const c = cards[r.int(0, cards.length - 1)];
    const s = r() < 0.5 ? 0 : 1;
    if (c[s] === P.e) { nE++; if (c[1 - s] !== P.e) nOpp++; }
  }
  return { est: nOpp / nE, nE };
}
function mcPlane(P, seed) {
  const r = PT.rng(seed);
  const cum = [];
  P.p.reduce((a, v, i) => (cum[i] = a + v.toNumber()), 0);
  const cnt = P.p.map(() => 0);
  let nE = 0;
  for (let i = 0; i < TRIALS; i++) {
    const u = r();
    let reg = cum.findIndex((c) => u < c);
    if (reg < 0) reg = P.p.length - 1;
    const found = reg === 0 && r() < 1 - P.beta.toNumber();
    if (!found) { nE++; cnt[reg]++; }
  }
  return { est: cnt.map((c) => c / nE), nE };
}
function mcLot(P, seed) {
  const r = PT.rng(seed);
  const cum = [];
  P.prior.reduce((a, v, i) => (cum[i] = a + v.toNumber()), 0);
  const cnt = P.ds.map(() => 0);
  let nE = 0;
  for (let i = 0; i < TRIALS; i++) {
    const u = r();
    let h = cum.findIndex((c) => u < c);
    if (h < 0) h = P.ds.length - 1;
    const d = P.ds[h];
    const chosen = new Set();
    while (chosen.size < P.n) chosen.add(r.int(0, P.N - 1));
    let def = 0;
    chosen.forEach((x) => { if (x < d) def++; });
    if (def === P.k) { nE++; cnt[h]++; }
  }
  return { est: cnt.map((c) => c / nE), nE };
}
{
  // notlardaki örnekler
  let ex = gen('bayes-coins-urn', 5, { notes: true, variant: 'coins' });
  let m = mcCoins(ex.data.P, 101);
  mcCheck('MC coins notes P(A|H)=2/5', m.est, 0.4, m.nE);
  ex = gen('bayes-coins-urn', 5, { notes: true, variant: 'cards' });
  m = mcCards(ex.data.P, 102);
  mcCheck('MC 3 kart notes =1/3', m.est, 1 / 3, m.nE);
  ex = gen('plane-search', 5, { notes: true });
  m = mcPlane(ex.data.P, 103);
  [1 / 6, 5 / 12, 5 / 12].forEach((v, i) => mcCheck(`MC plane notes R${i + 1}`, m.est[i], v, m.nE));
  ex = gen('lot-inspection', 5, { notes: true });
  m = mcLot(ex.data.P, 104);
  [190 / 301, 513 / 1806, 153 / 1806].forEach((v, i) => mcCheck(`MC lot notes L${i}`, m.est[i], v, m.nE));
  // rastgele örnekler (sabit seed)
  for (let s = 1; s <= 6; s++) {
    ex = gen('bayes-coins-urn', 31 * s, { variant: 'coins' });
    const P = ex.data.P, R = ex.data.R;
    m = mcCoins(P, 200 + s);
    mcCheck(`MC coins seed ${s} ${P.a}A+${P.b}B ${P.ev}`, m.est, R.post[0].toNumber(), m.nE);

    ex = gen('bayes-coins-urn', 37 * s, { variant: 'cards' });
    m = mcCards(ex.data.P, 300 + s);
    mcCheck(`MC cards seed ${s}`, m.est, ex.data.R.ans.toNumber(), m.nE);

    ex = gen('plane-search', 41 * s, {});
    m = mcPlane(ex.data.P, 400 + s);
    ex.data.R.post.forEach((v, i) => mcCheck(`MC plane seed ${s} R${i + 1}`, m.est[i], v.toNumber(), m.nE));

    ex = gen('lot-inspection', 43 * s, {});
    m = mcLot(ex.data.P, 500 + s);
    ex.data.R.post.forEach((v, i) => mcCheck(`MC lot seed ${s} d=${ex.data.P.ds[i]}`, m.est[i], v.toNumber(), m.nE));
  }
}

// ------------------------------------------------------------------ 4) Determinizm ve Math.random
{
  const js = (x) => JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
  for (const id of ['bayes-coins-urn', 'plane-search', 'lot-inspection'])
    for (const notes of [false, true]) ok(js(gen(id, 777, { notes })) === js(gen(id, 777, { notes })), `${id} notes=${notes}: aynı seed → aynı egzersiz`);
  const src = require('fs').readFileSync(__dirname + '/../js/drills/bayes-ex.js', 'utf8');
  ok(!/Math\.random/.test(src), 'bayes-ex.js içinde Math.random yok');
  ok(!/[Bb]ağımsız/.test(src.replace(/Bağımsızlık \(Independent Events\) KULLANILMAZ/, '')), 'bayes-ex.js içinde “bağımsız” anlatımı yok (yalnızca başlık yorumu)');
  ok(!/Independent/.test(src.replace(/Independent Events/, '')), 'Independent Events anlatımı yok');
}

console.log(`${checks} kontrol, ${nNum} sayısal alan`);
console.log(bad ? `${bad} FAIL` : 'notes-bayes-ex OK');
process.exit(bad ? 1 : 0);
