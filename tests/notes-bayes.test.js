// Usage: node tests/notes-bayes.test.js
// js/drills/bayes.js (bayes-basic, bayes-test, odds-update) için:
//   1) notes seçeneği ders notlarındaki sayıları BİREBİR üretiyor mu (6/13, 14/41·12/41·15/41, 95/294, 15/17, 5/6, 0.28 ...)
//   2) egzersizdeki adım cevapları == tam hesap (ikinci, test içi bağımsız yeniden hesapla)
//   3) sabit seed'li Monte Carlo (yalnızca PT.rng) ile posterior karşılaştırması
//   4) rastgele modda kalite kapıları, bağımsızlık sözcüğü yok, checkNum toleransı
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/bayes.js']));
const F = PT.F;
let fails = 0, passes = 0;
function ok(cond, msg) {
  if (cond) passes++;
  else { fails++; console.log('✗', msg); }
}
const eqF = (a, b, msg) => ok(a.eq(F(b)), `${msg}: got ${a.show(4)}, expected ${F(b).show(4)}`);
const D = (id) => PT.drills[id];
const rep = (k, v) => (typeof v === 'bigint' ? v.toString() : v);
const nums = (ex) => ex.steps.filter((s) => s.kind === 'number');
const textOf = (ex) => JSON.stringify({ t: ex.title, s: ex.statement, st: ex.steps, so: ex.solution }, rep);

// ----------------------------------------------------------------------------- 1) notlardaki örnekler
console.log('— notes: bayes-basic');
{
  const g = (sc) => D('bayes-basic').generate(PT.rng(1), { notes: true, scenario: sc });
  let ex = g('mcq'), d = ex.data;
  ok(d.scenario === 'mcq', 'mcq scenario');
  eqF(d.params.p, '1/2', 'mcq p'); ok(d.params.m === 5, 'mcq m');
  eqF(d.pE, '3/5', 'mcq P(E)');
  eqF(d.post[0], '5/6', 'mcq posterior = p/(p+(1-p)/m)');
  // genel formül
  eqF(d.post[0], d.params.p.div(d.params.p.add(F(1).sub(d.params.p).div(d.params.m))), 'mcq genel formül');

  ex = g('insurance'); d = ex.data;
  eqF(d.pE, '13/50', 'insurance P(accident) = 0.26');
  eqF(d.post[0], '6/13', 'insurance P(prone | accident) = 6/13');
  eqF(d.post[1], '7/13', 'insurance complement');

  ex = g('flashlight'); d = ex.data;
  eqF(d.pE, '41/100', 'flashlight P(E) = 0.41');
  eqF(d.post[0], '14/41', 'flashlight type 1');
  eqF(d.post[1], '12/41', 'flashlight type 2');
  eqF(d.post[2], '15/41', 'flashlight type 3');
  // adım cevapları (3 hipotez → posterior adımında 3 alan)
  const n = nums(ex);
  ok(n[2].fields.length === 3 && n[2].fields[0].answer.eq(F('14/41')) && n[2].fields[2].answer.eq(F('15/41')), 'flashlight posterior step fields');
  // 'karışık' + notes: üç notes örneği de görünür
  const keys = new Set();
  for (let s = 1; s <= 40; s++) keys.add(D('bayes-basic').generate(PT.rng(s), { notes: true, scenario: 'mix' }).data.scenario);
  ok(keys.has('mcq') && keys.has('insurance') && keys.has('flashlight') && keys.size === 3, 'notes mix covers 3 examples: ' + [...keys]);
}
console.log('— notes: bayes-test');
{
  const ex = D('bayes-test').generate(PT.rng(7), { notes: true }), d = ex.data;
  eqF(d.ppv, '95/294', 'P(hasta|+) = 95/294');
  ok(Math.abs(d.ppv.toNumber() - 0.3231) < 5e-5, 'ppv ≈ 0.3231');
  eqF(d.pPos, '147/10000', 'P(+) = 0.0147');
  eqF(d.pDiseaseNeg, '5/19706', 'P(hasta|−) = 5/19706');
  ok(d.counts.sick === 100n && d.counts.tp === 95n && d.counts.fp === 199n && d.counts.pos === 294n, 'sayımlar: 100 hasta, 95 TP, 199 FP, 294 pozitif');
  // notlardaki sezgi: 1 hasta / 199 sağlıklı → .95 : 199·.01  =  95 : 199
  eqF(F('0.95').div(F('0.95').add(F(199).mul('0.01'))), '95/294', 'notlardaki sezgi (200 kişi): .95/(.95+199·.01)');
  const n = nums(ex);
  ok(n[0].fields[1].answer.eq(F(95)) && n[0].fields[2].answer.eq(F(199)) && n[2].fields[0].answer.eq(F('95/294')), 'adım cevapları (TP=95, FP=199, posterior 95/294)');
}
console.log('— notes: odds-update');
{
  const g = (sc) => D('odds-update').generate(PT.rng(3), { notes: true, scenario: sc });
  let d = g('inspector').data;
  eqF(d.odds0, '3/2', 'müfettiş ön odds'); eqF(d.LR, '5', 'müfettiş L = 1/0.2'); eqF(d.odds1, '15/2', 'müfettiş sonsal odds'); eqF(d.post, '15/17', 'müfettiş P(H|E) = 15/17');
  d = g('doctor').data;
  eqF(d.odds0, '3/2', 'doktor ön odds'); eqF(d.LR, '10/3', 'doktor L = 1/0.3'); eqF(d.odds1, '5', 'doktor sonsal odds'); eqF(d.post, '5/6', 'doktor P(D|E) = 5/6');
  ok(d.surgery === true && d.post.ge(F('0.8')), 'doktor: 5/6 ≥ 0.8 ⇒ ameliyat');
  let ex = g('twins'); d = ex.data;
  eqF(d.P, '0.28', 'ikizler P(I) = 2r−1 = 0.28'); eqF(d.pE, '0.64', 'ikizler P(SS) = r'); eqF(d.LR, '2', 'ikizler L = 1/(1/2)');
  eqF(d.odds0, '7/18', 'ikizler ön odds'); eqF(d.post, '7/16', 'ikizler P(I|SS) = 0.28/0.64 = 7/16');
  ok(nums(ex)[1].fields[0].answer.eq(F('0.28')), 'ikizler P(I) adım cevabı');
  // r ↔ x ilişkisi: x = 2r − 1, birçok r için
  for (let r100 = 52; r100 <= 94; r100 += 2) {
    const t = D('odds-update').scenario('twins', { int: () => r100 / 2 }); // r = 2·(r100/2)/100
    eqF(t.r, F(r100).div(100), 'twins r');
    eqF(t.P, F(r100).div(50).sub(1), `twins x = 2r−1 (r = ${r100 / 100})`);
  }
  const keys = new Set();
  for (let s = 1; s <= 40; s++) keys.add(D('odds-update').generate(PT.rng(s), { notes: true, scenario: 'mix' }).data.scenario);
  ok(keys.size === 3, 'odds notes mix covers 3 examples: ' + [...keys]);
}

// ----------------------------------------------------------------------------- 2) bağımsız yeniden hesap (ham olasılık atomlarının numaralandırılması)
// Her (hipotez, kanıt∈{E,Eᶜ}) atomunun ağırlığı → posterior = ağırlık(Fj,E)/Σ ağırlık(·,E). Egzersiz adımlarındaki cevaplarla karşılaştır.
function enumPost(priors, likes) {
  const atoms = [];
  priors.forEach((p, j) => { atoms.push({ j, e: true, w: p.mul(likes[j]) }); atoms.push({ j, e: false, w: p.mul(F(1).sub(likes[j])) }); });
  const total = atoms.reduce((s, a) => s.add(a.w), F(0));
  const wE = atoms.filter((a) => a.e);
  const pE = wE.reduce((s, a) => s.add(a.w), F(0));
  return { total, pE, joint: wE.map((a) => a.w), post: wE.map((a) => a.w.div(pE)) };
}
console.log('— bağımsız yeniden hesap: bayes-basic');
{
  let cnt = 0;
  const seen = {};
  for (const sc of ['mix', 'mcq', 'insurance', 'factory', 'flashlight'])
    for (const notes of [false, true])
      for (let s = 1; s <= 80; s++) {
        const ex = D('bayes-basic').generate(PT.rng(s * 31 + 5), { scenario: sc, notes });
        const d = ex.data, e = enumPost(d.priors, d.likes);
        seen[d.scenario] = (seen[d.scenario] || 0) + 1;
        ok(e.total.eq(F(1)), 'atom toplamı 1');
        ok(d.priors.reduce((a, b) => a.add(b), F(0)).eq(F(1)), 'prior toplamı 1');
        ok(e.pE.eq(d.pE) && e.post.every((x, j) => x.eq(d.post[j])) && e.joint.every((x, j) => x.eq(d.joint[j])), `enum == data (${d.scenario}, seed ${s})`);
        ok(d.post.reduce((a, b) => a.add(b), F(0)).eq(F(1)), 'posterior toplamı 1');
        const n = nums(ex);
        ok(n[0].fields.every((f, j) => f.answer.eq(e.joint[j])), 'adım 2 cevapları = ortak olasılıklar');
        ok(n[1].fields[0].answer.eq(e.pE), 'adım 3 cevabı = P(E)');
        const t = d.target;
        const pf = n[2].fields;
        ok(pf.length === (d.priors.length === 2 ? 1 : d.priors.length), 'posterior alan sayısı');
        ok(d.priors.length === 2 ? pf[0].answer.eq(e.post[t]) : pf.every((f, j) => f.answer.eq(e.post[j])), 'adım 4 cevapları = posterior');
        // en olası hipotez: doğru seçenek metni gerçekten maksimum posterior'a ait
        const top = e.post.reduce((b, x, j) => (x.gt(e.post[b]) ? j : b), 0);
        ok(e.post.filter((x) => x.eq(e.post[top])).length === 1, 'en olası hipotez tek');
        const ch = ex.steps.find((st) => st.kind === 'choice' && /en olasıdır|most likely/.test(st.prompt));
        const correctTxt = ch.options.find((o) => o.correct).html.toLowerCase();
        ok(ch.options.length === d.priors.length && /./.test(correctTxt), 'argmax şık sayısı');
        // yorum adımı: arttı/azaldı
        const dir = ex.steps[ex.steps.length - 1].options.find((o) => o.correct).html;
        ok((dir === 'Arttı' || dir === 'Increased') === e.post[t].gt(d.priors[t]), 'yorum adımı yönü');
        cnt++;
      }
  console.log(`   ${cnt} egzersiz; senaryolar:`, JSON.stringify(seen));
  ok(Object.keys(seen).length === 4, 'dört senaryo da üretiliyor');
}
console.log('— bağımsız yeniden hesap: bayes-test');
{
  let cnt = 0;
  for (const notes of [false, true])
    for (let s = 1; s <= 150; s++) {
      const ex = D('bayes-test').generate(PT.rng(s * 17 + 1), { notes }), d = ex.data;
      // ham float hesap
      const pi = d.pi.toNumber(), se = d.se.toNumber(), fp = d.fp.toNumber();
      const ppv = (se * pi) / (se * pi + fp * (1 - pi));
      const npv = ((1 - se) * pi) / ((1 - se) * pi + (1 - fp) * (1 - pi));
      ok(Math.abs(ppv - d.ppv.toNumber()) < 1e-12 && Math.abs(npv - d.pDiseaseNeg.toNumber()) < 1e-12, `float == Frac (seed ${s})`);
      // N kişilik sayım (3. yol)
      const c = d.counts, N = Number(c.N);
      ok(c.sick + c.healthy === c.N && c.tp + c.fn === c.sick && c.fp + c.tn === c.healthy && c.pos + c.neg === c.N, 'sayım tutarlılığı');
      ok(Number(c.tp) / Number(c.pos) === d.ppv.toNumber() || Math.abs(Number(c.tp) / Number(c.pos) - d.ppv.toNumber()) < 1e-12, 'TP/(TP+FP) = ppv');
      ok(N === (notes ? 20000 : 10000), 'N = ' + N);
      if (!notes) {
        ok(d.ppv.ge(F('0.05')) && d.ppv.le(F('0.95')), `0.05 ≤ ppv ≤ 0.95 (${d.ppv.show(4)})`);
        ok(c.tp !== c.fp, 'TP ≠ FP');
        ok(d.pDiseaseNeg.ge(F('0.001')), 'P(hasta|−) ≥ 0.001');
      }
      const n = nums(ex);
      ok(n[0].fields[0].answer.eq(F(c.sick)) && n[0].fields[1].answer.eq(F(c.tp)) && n[0].fields[2].answer.eq(F(c.fp)), 'doğal frekans adımı');
      ok(n[1].fields[0].answer.eq(F(c.pos)) && n[1].fields[1].answer.eq(d.pPos), 'pozitif sayısı / P(+)');
      ok(n[2].fields[0].answer.eq(d.ppv), 'posterior adımı');
      ok(n[3].fields[0].answer.eq(F(c.neg)) && n[3].fields[1].answer.eq(d.pDiseaseNeg), 'negatif adımı');
      // prevalans değişimi adımı: bağımsız hesap
      const pi2 = F(((m) => m[1] || m[2])(ex.steps[ex.steps.length - 2].prompt.match(/(?:%([0-9.]+)|([0-9.]+)%)<\/b>/))).div(100);
      const alt = (se * pi2.toNumber()) / (se * pi2.toNumber() + fp * (1 - pi2.toNumber()));
      ok(Math.abs(alt - n[4].fields[0].answer.toNumber()) < 1e-12, `prevalans değişimi adımı (π' = ${pi2.show(4)})`);
      cnt++;
    }
  console.log(`   ${cnt} egzersiz`);
}
console.log('— bağımsız yeniden hesap: odds-update');
{
  let cnt = 0;
  const seen = {};
  for (const sc of ['mix', 'inspector', 'doctor', 'twins'])
    for (const notes of [false, true])
      for (let s = 1; s <= 80; s++) {
        const ex = D('odds-update').generate(PT.rng(s * 13 + 9), { scenario: sc, notes }), d = ex.data;
        seen[d.scenario] = (seen[d.scenario] || 0) + 1;
        const P = d.P;
        const pEH = F(1), pEHc = d.scenario === 'twins' ? F(1).div(2) : (d.params.q || d.params.f);
        // 3 yol: odds, Bayes, atom numaralandırması
        const odds0 = P.div(F(1).sub(P)), LR = pEH.div(pEHc), odds1 = odds0.mul(LR);
        const viaOdds = odds1.div(F(1).add(odds1));
        const viaBayes = pEH.mul(P).div(pEH.mul(P).add(pEHc.mul(F(1).sub(P))));
        const e = enumPost([P, F(1).sub(P)], [pEH, pEHc]);
        ok(viaOdds.eq(viaBayes) && viaBayes.eq(e.post[0]) && d.post.eq(viaOdds), `odds = Bayes = enum (${d.scenario}, seed ${s})`);
        ok(d.odds0.eq(odds0) && d.LR.eq(LR) && d.odds1.eq(odds1) && d.pE.eq(e.pE), 'ara değerler');
        // olasılık ↔ odds dönüşümü gidiş-dönüş
        ok(odds0.div(F(1).add(odds0)).eq(P) && d.odds1.div(F(1).add(d.odds1)).eq(d.post), 'P → O → P');
        if (d.scenario === 'twins') {
          ok(d.P.eq(d.pE.mul(2).sub(1)), 'twins: P(I) = 2r − 1'); // pE = r
          ok(d.pE.eq(d.P.add(F(1).sub(d.P).div(2))), 'twins: r = x + (1−x)/2');
        }
        if (d.scenario === 'doctor') ok(!d.post.eq(F('0.8')) && d.surgery === d.post.ge(F('0.8')), 'doctor eşik eşitliği yok');
        const n = nums(ex);
        const flat = n.flatMap((st) => st.fields.map((f) => f.answer));
        ok(flat.some((a) => a.eq(odds0)) && flat.some((a) => a.eq(LR)) && flat.some((a) => a.eq(odds1)) && flat.some((a) => a.eq(d.post)), 'odds zinciri cevapları adımlarda var');
        if (!notes) ok(d.post.ge(F('0.05')) && d.post.le(F('0.95')), `0.05 ≤ posterior ≤ 0.95 (${d.post.show(4)})`);
        cnt++;
      }
  console.log(`   ${cnt} egzersiz; senaryolar:`, JSON.stringify(seen));
  ok(Object.keys(seen).length === 3, 'üç senaryo da üretiliyor');
}

// ----------------------------------------------------------------------------- 3) Monte Carlo (sabit seed; yalnızca PT.rng)
function mcPosterior(priors, likes, target, trials, seed) {
  const r = PT.rng(seed);
  const cum = [];
  priors.reduce((a, p, j) => (cum[j] = a + p.toNumber()), 0);
  const lk = likes.map((x) => x.toNumber());
  let nE = 0, nTE = 0;
  for (let i = 0; i < trials; i++) {
    const u = r();
    let j = 0;
    while (j < cum.length - 1 && u >= cum[j]) j++;
    if (r() < lk[j]) { nE++; if (j === target) nTE++; }
  }
  return { nE, est: nTE / nE, pE: nE / trials };
}
console.log('— Monte Carlo (sabit seed)');
{
  const cases = [
    ['bayes-basic', { notes: true, scenario: 'mcq' }, 1],
    ['bayes-basic', { notes: true, scenario: 'insurance' }, 2],
    ['bayes-basic', { notes: true, scenario: 'flashlight' }, 3],
  ];
  for (const [id, o, seed] of cases) {
    const d = D(id).generate(PT.rng(1), o).data;
    for (let t = 0; t < d.priors.length; t++) {
      const m = mcPosterior(d.priors, d.likes, t, 200000, seed * 1000 + t);
      ok(Math.abs(m.est - d.post[t].toNumber()) < 0.01 && Math.abs(m.pE - d.pE.toNumber()) < 0.01, `MC ${d.scenario} F${t + 1}: sim ${m.est.toFixed(4)} vs ${d.post[t].toNumber().toFixed(4)}; P(E) sim ${m.pE.toFixed(4)} vs ${d.pE.toNumber().toFixed(4)}`);
    }
  }
  // rastgele seed'lerle, her senaryodan
  for (const sc of ['mcq', 'insurance', 'factory', 'flashlight'])
    for (let s = 1; s <= 3; s++) {
      const d = D('bayes-basic').generate(PT.rng(s * 101), { scenario: sc }).data;
      const m = mcPosterior(d.priors, d.likes, d.target, 200000, 777 + s);
      ok(Math.abs(m.est - d.post[d.target].toNumber()) < 0.012, `MC random ${sc} seed ${s}: sim ${m.est.toFixed(4)} vs ${d.post[d.target].toNumber().toFixed(4)}`);
    }
  // tanı testi (notes): 95/294 ≈ 0.3231
  {
    const d = D('bayes-test').generate(PT.rng(1), { notes: true }).data;
    const m = mcPosterior([d.pi, F(1).sub(d.pi)], [d.se, d.fp], 0, 800000, 4242);
    ok(Math.abs(m.est - 95 / 294) < 0.02 && Math.abs(m.pE - 0.0147) < 0.001, `MC tanı testi (notes): sim ${m.est.toFixed(4)} vs ${(95 / 294).toFixed(4)} (n+ = ${m.nE})`);
  }
  for (let s = 1; s <= 3; s++) {
    const d = D('bayes-test').generate(PT.rng(s * 999), {}).data;
    const m = mcPosterior([d.pi, F(1).sub(d.pi)], [d.se, d.fp], 0, 400000, 9000 + s);
    ok(Math.abs(m.est - d.ppv.toNumber()) < 0.025, `MC tanı testi random seed ${s}: sim ${m.est.toFixed(4)} vs ${d.ppv.toNumber().toFixed(4)}`);
  }
  // odds-update: H|E posterior; ikizlerde P(I|SS)
  for (const sc of ['inspector', 'doctor', 'twins']) {
    const ex = D('odds-update').generate(PT.rng(5), { notes: true, scenario: sc });
    const d = ex.data;
    const pEHc = sc === 'twins' ? F(1).div(2) : (d.params.q || d.params.f);
    const m = mcPosterior([d.P, F(1).sub(d.P)], [F(1), pEHc], 0, 200000, 31337);
    ok(Math.abs(m.est - d.post.toNumber()) < 0.01, `MC odds notes ${sc}: sim ${m.est.toFixed(4)} vs ${d.post.toNumber().toFixed(4)}`);
    if (sc === 'twins') ok(Math.abs(m.pE - 0.64) < 0.01, `MC ikizler: P(SS) sim ${m.pE.toFixed(4)} ≈ 0.64`);
  }
  for (let s = 1; s <= 6; s++) {
    const d = D('odds-update').generate(PT.rng(s * 55), {}).data;
    const pEHc = d.scenario === 'twins' ? F(1).div(2) : (d.params.q || d.params.f);
    const m = mcPosterior([d.P, F(1).sub(d.P)], [F(1), pEHc], 0, 200000, 5150 + s);
    ok(Math.abs(m.est - d.post.toNumber()) < 0.012, `MC odds random ${d.scenario} seed ${s}: sim ${m.est.toFixed(4)} vs ${d.post.toNumber().toFixed(4)}`);
  }
}

// ----------------------------------------------------------------------------- 4) metin ve tolerans kontrolleri
console.log('— metin / tolerans');
{
  let bad = 0;
  for (const id of ['bayes-basic', 'bayes-test', 'odds-update'])
    for (const notes of [false, true])
      for (let s = 1; s <= 40; s++) {
        const txt = textOf(D(id).generate(PT.rng(s), { notes }));
        if (/ba[ğg][ıi]ms[ıi]z|independen/i.test(txt)) bad++;
        if (/undefined|NaN|\[object/.test(txt)) { bad++; console.log('   suspicious text in', id, s); }
      }
  ok(bad === 0, 'bağımsızlık sözcüğü ya da undefined/NaN yok (' + bad + ')');
  ok(PT.checkNum('0.3231', F('95/294'), undefined).ok, '0.3231 → 95/294 kabul');
  ok(PT.checkNum('95/294', F('95/294')).ok && PT.checkNum('32.31%', F('95/294')).ok, '95/294 ve %32.31 kabul');
  ok(!PT.checkNum('0.32', F('95/294')).ok && !PT.checkNum('0.33', F('95/294')).ok, '0.32 / 0.33 reddedilir');
  ok(!PT.checkNum('0', F('5/19706')).ok && PT.checkNum('0.0003', F('5/19706')).ok, '0 → P(hasta|−) reddedilir, 0.0003 kabul');
  ok(PT.checkNum('0.8333', F('5/6')).ok && !PT.checkNum('0.833', F('5/6')).ok && PT.checkNum('0,8333', F('5/6')).ok, '5/6: 0.8333 / 0,8333 kabul, 0.833 red');
  ok(PT.checkNum('15/17', F('15/17')).ok && PT.checkNum('0.8824', F('15/17')).ok, '15/17 ≈ 0.8824');
  // 4 ondalıklı yuvarlama her üretilen cevap için geçmeli
  let roundBad = 0, total = 0;
  for (const id of ['bayes-basic', 'bayes-test', 'odds-update'])
    for (let s = 1; s <= 60; s++) {
      const ex = D(id).generate(PT.rng(s * 3), {});
      for (const st of nums(ex)) for (const f of st.fields) {
        total++;
        if (f.answer.isInt()) continue;
        if (!PT.checkNum(f.answer.toNumber().toFixed(4), f.answer, f.tol).ok) roundBad++;
      }
    }
  ok(roundBad === 0, `4 ondalık yuvarlama tüm cevaplar için geçer (${roundBad}/${total} başarısız)`);
}

console.log(fails ? `${fails} FAILED, ${passes} passed` : `notes-bayes OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
