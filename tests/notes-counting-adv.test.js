// Usage: node tests/notes-counting-adv.test.js
// counting-adv.js (konu 1.5–1.7): notlardaki örneklerin BİREBİR üretimi + cevapların testin KENDİ bağımsız enumerasyonuyla eşitliği.
const assert = require('assert');
const fs = require('fs');
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/counting-adv.js']));
const K = PT.comb;
let passed = 0;
const t = (name, fn) => { try { fn(); passed++; console.log('  ✓', name); } catch (e) { console.log('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };
const B = (x) => BigInt(x);

// ---- yardımcılar
// NOT: drill kodu vm bağlamında çalışır → dizileri ana realm'e kopyala (deepStrictEqual prototip farkına takılmasın)
const results = (ex) => Array.from(ex.steps.filter((s) => s.key === 'res').map((s) => PT.F(s.fields[0].answer).show()));
const dataRes = (ex) => Array.from(ex.data.results);
const gen = (id, opts, seed) => PT.drills[id].generate(PT.rng(seed), opts);
const tagged = (ex, key) => ex.steps.filter((s) => s.key === key);

// ---- bağımsız enumerasyonlar (drill kodundan bağımsız yazıldı)
function enumWords(ks) { // n kişiyi etiketli gruplara ata (kaba kuvvet)
  const n = ks.reduce((a, b) => a + b, 0), cnt = ks.map(() => 0);
  let out = 0;
  (function rec(i) { if (i === n) { if (cnt.every((c, g) => c === ks[g])) out++; return; } for (let g = 0; g < ks.length; g++) { cnt[g]++; if (cnt[g] <= ks[g]) rec(i + 1); cnt[g]--; } })(0);
  return out;
}
function enumPairings(n) { let c = 0; (function rec(used, left) { if (!left) { c++; return; } let a = 0; while (used & (1 << a)) a++; for (let b = a + 1; b < n; b++) if (!(used & (1 << b))) rec(used | (1 << a) | (1 << b), left - 2); })(0, n); return c; }
function enumSplitUnlabeled(n, k, s) { // etiketsiz: her bölüntüyü kanonik (grupların en küçük elemanına göre sıralı) say
  const grp = new Array(n).fill(-1), sizes = new Array(k).fill(0);
  let out = 0;
  (function rec(i, used) { if (i === n) { if (sizes.every((z) => z === s)) out++; return; } for (let g = 0; g <= Math.min(used, k - 1); g++) { if (sizes[g] >= s) continue; sizes[g]++; grp[i] = g; rec(i + 1, Math.max(used, g + 1)); sizes[g]--; } })(0, 0);
  return out;
}
function enumSolutions(r, n, lo, atMost) { let c = 0; (function rec(i, s) { if (i === r) { if (atMost ? s <= n : s === n) c++; return; } for (let x = lo[i]; s + x <= n; x++) rec(i + 1, s + x); })(0, 0); return c; }
function enumSeating(g, b) { // tüm permütasyonlar; id < g erkek
  const n = g + b, ids = Array.from({ length: n }, (_, i) => i), o = { a: 0, both: 0, men: 0, women: 0, alt: 0 };
  (function rec(i) {
    if (i === n) {
      const man = ids.map((v) => v < g);
      o.a++;
      const mp = man.map((m, p) => (m ? p : -1)).filter((p) => p >= 0), wp = man.map((m, p) => (!m ? p : -1)).filter((p) => p >= 0);
      const menT = mp[mp.length - 1] - mp[0] === g - 1, womT = wp[wp.length - 1] - wp[0] === b - 1;
      if (menT) o.men++;
      if (womT) o.women++;
      if (menT && womT) o.both++;
      if (man.every((m, p) => p === 0 || m !== man[p - 1])) o.alt++;
      return;
    }
    for (let j = i; j < n; j++) { [ids[i], ids[j]] = [ids[j], ids[i]]; rec(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  })(0);
  return o;
}
function enumCouples(N, k, j) { // maske ile: kişi 2c = koca, 2c+1 = eş
  let a = 0, b = 0;
  const tot = 2 * N;
  (function rec(start, picked, mask, men) {
    if (picked === k) { a++; if (men === j) b++; return; }
    for (let p = start; p < tot; p++) {
      if (mask & (1 << (p >> 1))) continue; // aynı çiftten ikinci kişi yasak
      rec(p + 1, picked + 1, mask | (1 << (p >> 1)), men + ((p & 1) === 0 ? 1 : 0));
    }
  })(0, 0, 0, 0);
  return { a, b };
}
function enumLattice(cols, rows, via) {
  let total = 0, thr = 0;
  (function rec(x, y, hit) { const h = hit || (x === via[0] && y === via[1]); if (x === cols && y === rows) { total++; if (h) thr++; return; } if (x < cols) rec(x + 1, y, h); if (y < rows) rec(x, y + 1, h); })(0, 0, false);
  return { total, thr, avoid: total - thr };
}

console.log('counting-adv · notes + enumerasyon testleri');

// ======================================================================================= kayıt
t('4 drill kayıtlı, id/topic ns.js ile aynı, notes seçeneği var', () => {
  const want = { multinomial: '1.5', 'int-solutions': '1.6', seating: '1.7', 'lattice-paths': '1.7' };
  for (const [id, topic] of Object.entries(want)) {
    const d = PT.drills[id];
    assert(d, id + ' kayıtlı değil');
    assert.strictEqual(d.topic, topic);
    assert(PT.topicById(topic).drills.includes(id), id + ' ns.js listesinde değil');
    assert(d.options.some((o) => o.key === 'notes' && o.type === 'checkbox' && o.default === false), id + ' notes seçeneği yok');
  }
});
t('Math.random kullanılmıyor, bağımsızlık konusuna girilmiyor', () => {
  const src = fs.readFileSync(__dirname + '/../js/drills/counting-adv.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''); // yorumlar hariç
  assert(!/Math\.random/.test(src));
  assert(!/Independent Events|bağımsız olay/i.test(src));
});

// ======================================================================================= 1.5 multinomial
const MD = PT.drills['multinomial'];
t('multinomial: notes örnekleri — otel 210, polis 2520, çocuklar 252/126, turnuva 105/1680', () => {
  const expect = [['210'], ['2520'], ['252', '126'], ['105', '1680']];
  MD.NOTES.forEach((spec, i) => {
    const ex = MD.build(spec, PT.rng(5));
    assert.deepStrictEqual(results(ex).length ? dataRes(ex) : [], expect[i], 'spec ' + i);
    assert.deepStrictEqual(results(ex).map((s) => s.replace(/ \(.*/, '')), expect[i].length === 2 ? expect[i] : expect[i], 'adım cevapları ' + i);
  });
  // ifadeler notlardaki sayılarla
  const hotel = MD.build(MD.NOTES[0], PT.rng(1));
  assert(/7 yüksek lisans öğrencisi|7 graduate students/.test(hotel.statement) && /1 üçlü ve 2 ikili|1 triple and 2 double/.test(hotel.statement));
  const police = MD.build(MD.NOTES[1], PT.rng(1));
  assert(/10 (memur|officers)/.test(police.statement) && /5 (memur|officers)/.test(police.statement));
});
t('multinomial: notes seçeneği tüm 4 notlar örneğini üretiyor (seed taraması)', () => {
  const seen = new Set();
  for (let s = 1; s <= 120; s++) { const ex = gen('multinomial', { notes: true }, s); seen.add(dataRes(ex).join('/')); }
  assert.deepStrictEqual([...seen].sort(), ['105/1680', '210', '2520', '252/126'].sort());
});
t('multinomial: notes cevapları bağımsız enumerasyonla (kaba kuvvet) aynı', () => {
  assert.strictEqual(enumWords([3, 2, 2]), 210);
  assert.strictEqual(enumWords([5, 2, 3]), 2520);
  assert.strictEqual(enumWords([5, 5]), 252);
  assert.strictEqual(enumSplitUnlabeled(10, 2, 5), 126);
  assert.strictEqual(enumPairings(8), 105);
  assert.strictEqual(enumPairings(8) * 16, 1680);
  assert.strictEqual(K.fact(8) / K.fact(4), 1680n); // 8!/4!
  assert.strictEqual(K.fact(8), 40320n); // tüm turnuva
});
t('multinomial: 80 rastgele problem — adım cevapları enumerasyonla eşit', () => {
  for (let s = 1; s <= 80; s++) {
    const rng = PT.rng(s * 31);
    const spec = MD.gen(rng);
    const ex = MD.build(spec, PT.rng(s));
    let brute;
    if (spec.kind === 'labeled') brute = [enumWords(spec.ks)];
    else if (spec.kind === 'unlabeled') { let lab = 1; { const n = spec.n; lab = Number(K.multinomial(n, new Array(spec.k).fill(spec.s))); } brute = [lab, enumSplitUnlabeled(spec.n, spec.k, spec.s)]; }
    else { const p = enumPairings(2 * spec.m); brute = [p, p * 2 ** spec.m]; }
    assert.deepStrictEqual(dataRes(ex), brute.map(String), JSON.stringify(spec));
  }
});

// ======================================================================================= 1.6 int-solutions
const ID = PT.drills['int-solutions'];
t('int-solutions: notes — karatahta 165/35, yatırım 1771/10626, x1+x2=3 → 4, (x1+x2+x3)^4 → 15 terim', () => {
  const exp = [['165', '35'], ['1771', '10626'], ['4'], ['15']];
  ID.NOTES.forEach((spec, i) => assert.deepStrictEqual(dataRes(ID.build(spec, PT.rng(3))), exp[i], 'spec ' + i));
  const seen = new Set();
  for (let s = 1; s <= 120; s++) seen.add(dataRes(gen('int-solutions', { notes: true }, s)).join('/'));
  assert.deepStrictEqual([...seen].sort(), ['15', '165/35', '1771/10626', '4'].sort());
});
t('int-solutions: notes sayıları bağımsız enumerasyonla aynı', () => {
  assert.strictEqual(enumSolutions(4, 8, [0, 0, 0, 0], false), 165);
  assert.strictEqual(enumSolutions(4, 8, [1, 1, 1, 1], false), 35);
  assert.strictEqual(enumSolutions(2, 3, [0, 0], false), 4);
  assert.strictEqual(enumSolutions(4, 20, [0, 0, 0, 0], false), 1771);
  assert.strictEqual(enumSolutions(4, 20, [0, 0, 0, 0], true), 10626); // x5 rezerv ≡ toplam ≤ 20
  assert.strictEqual(enumSolutions(3, 4, [0, 0, 0], false), 15);
  assert.strictEqual(K.C(11, 3), 165n); assert.strictEqual(K.C(7, 3), 35n);
  assert.strictEqual(K.C(23, 3), 1771n); assert.strictEqual(K.C(24, 4), 10626n);
});
t('int-solutions: 150 rastgele problem — formül = DP = kaba kuvvet; yıldız-çubuk cevapları toplamı n', () => {
  for (let s = 1; s <= 150; s++) {
    const spec = ID.gen(PT.rng(s * 17));
    const ex = ID.build(spec, PT.rng(s));
    spec.parts.forEach((p, i) => assert.strictEqual(dataRes(ex)[i], String(enumSolutions(spec.r, spec.n, p.lo, !!p.atMost)), JSON.stringify(spec)));
    const dec = ex.steps.find((st) => st.kind === 'number' && st.fields.length >= spec.r && /Yıldız-çubuk|Stars &amp; bars|Stars & bars/.test(st.prompt));
    const vals = dec.fields.map((f) => Number(PT.F(f.answer).n));
    assert.strictEqual(vals.reduce((a, b) => a + b, 0), spec.n);
    vals.slice(0, spec.r).forEach((v, i) => assert(v >= spec.parts[0].lo[i]));
  }
});

// ======================================================================================= 1.7 seating
const SD = PT.drills['seating'];
t('seating: notes 3E3K → 720/72/144/72 (H1 s.99); 10 çift, 6 kişi → 13440 ve 3E3K → 4200', () => {
  const row = SD.build(SD.NOTES[0], PT.rng(2));
  assert.deepStrictEqual(dataRes(row), ['720', '72', '144', '72']);
  assert.deepStrictEqual(results(row), ['720', '72', '144', '72']);
  assert(/3<\/b> (erkek ve <b>3<\/b> kadın|men and <b>3<\/b> women)/.test(row.statement));
  const cp = SD.build(SD.NOTES[1], PT.rng(2));
  assert.deepStrictEqual(dataRes(cp), ['13440', '4200']);
  assert.strictEqual(K.C(10, 6) * 64n, 13440n); // C(10,6)·2^6
  assert.strictEqual(K.C(10, 3) * K.C(7, 3), 4200n);
});
t('seating: notes seçeneği iki örneği de üretiyor; family=row/couples süzgeci çalışıyor', () => {
  const seen = new Set();
  for (let s = 1; s <= 60; s++) seen.add(dataRes(gen('seating', { notes: true, family: 'mix' }, s)).join('/'));
  assert.deepStrictEqual([...seen].sort(), ['13440/4200', '720/72/144/72'].sort());
  assert.deepStrictEqual(dataRes(gen('seating', { notes: true, family: 'row' }, 4)), ['720', '72', '144', '72']);
  assert.deepStrictEqual(dataRes(gen('seating', { notes: true, family: 'couples' }, 4)), ['13440', '4200']);
});
t('seating: notes sayıları testin kendi enumerasyonuyla (720 permütasyon; C(20,6) alt küme)', () => {
  const e = enumSeating(3, 3);
  assert.deepStrictEqual([e.a, e.both, e.men, e.alt], [720, 72, 144, 72]);
  const c = enumCouples(10, 6, 3);
  assert.deepStrictEqual([c.a, c.b], [13440, 4200]);
});
t('seating: tüm (g,b), g,b ∈ 2..5, n ≤ 8 — kapalı formül = enumerasyon (her iki "bir arada" cinsi için)', () => {
  for (let g = 2; g <= 5; g++) for (let b = 2; b <= 5; b++) {
    if (g + b > 8) continue;
    const e = enumSeating(g, b);
    for (const T of ['E', 'K']) {
      const ex = SD.build({ family: 'row', g, b, together: T }, PT.rng(7));
      assert.deepStrictEqual(dataRes(ex), [e.a, e.both, T === 'E' ? e.men : e.women, e.alt].map(String), `g=${g} b=${b} T=${T}`);
    }
  }
});
t('seating: evli çiftler N=4..8, j ≤ N/2 — formül = bağımsız alt küme enumerasyonu', () => {
  for (let N = 4; N <= 8; N++) for (let j = 2; j <= Math.floor(N / 2); j++) {
    const c = enumCouples(N, 2 * j, j);
    assert.deepStrictEqual(dataRes(SD.build({ family: 'couples', N, j }, PT.rng(9))), [String(c.a), String(c.b)], `N=${N} j=${j}`);
  }
});

// ======================================================================================= 1.7 lattice
const LD = PT.drills['lattice-paths'];
t('lattice: notes 4 sağ 3 yukarı → 35; (2,2) halkalı noktadan geçen 6·3 = 18; geçmeyen 17; viz grid {cols, rows, via}', () => {
  const ex = LD.build(LD.NOTES[0], PT.rng(1));
  assert.deepStrictEqual(dataRes(ex), ['35', '18', '17']);
  assert.deepStrictEqual(results(ex), ['35', '18', '17']);
  const mid = ex.steps.find((s) => s.key === 'mid');
  assert.deepStrictEqual(Array.from(mid.fields.map((f) => PT.F(f.answer).show())), ['6', '3']); // 4!/(2!2!) ve 3!/(2!1!)
  assert.strictEqual(JSON.stringify([ex.viz.type, ex.viz.cols, ex.viz.rows, ex.viz.via]), JSON.stringify(['grid', 4, 3, [2, 2]]));
  assert.deepStrictEqual(dataRes(gen('lattice-paths', { notes: true }, 11)), ['35', '18', '17']);
  const e = enumLattice(4, 3, [2, 2]);
  assert.deepStrictEqual([e.total, e.thr, e.avoid], [35, 18, 17]);
});
t('lattice: tüm kafesler (1..6 × 1..5) ve tüm iç noktalar — kapalı formül = DP = yol enumerasyonu', () => {
  for (let cols = 2; cols <= 6; cols++) for (let rows = 2; rows <= 5; rows++) for (let px = 1; px < cols; px++) for (let py = 1; py < rows; py++) {
    const e = enumLattice(cols, rows, [px, py]);
    const ex = LD.build({ cols, rows, via: [px, py] }, PT.rng(3));
    assert.deepStrictEqual(dataRes(ex), [e.total, e.thr, e.avoid].map(String), `${cols}x${rows} via ${px},${py}`);
  }
});

// ======================================================================================= yapı
t('adım düzeni: kurulum (choice) → ara/sonuç (number) → yorum (choice); ort. ≥ 4.5 adım; determinizm', () => {
  for (const id of ['multinomial', 'int-solutions', 'seating', 'lattice-paths']) {
    let total = 0;
    for (let s = 1; s <= 40; s++) for (const notes of [false, true]) {
      const ex = gen(id, { notes }, s);
      assert.strictEqual(ex.steps[0].kind, 'choice', id + ' ilk adım');
      assert.strictEqual(ex.steps[ex.steps.length - 1].kind, 'choice', id + ' son adım');
      assert(ex.steps.some((st) => st.kind === 'number' && st.key === 'res'), id + ' sonuç adımı');
      assert(ex.steps.filter((st) => st.kind === 'number').every((st) => st.explain && st.explain.length >= 15));
      total += ex.steps.length;
      const a = JSON.stringify(ex, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
      const b = JSON.stringify(gen(id, { notes }, s), (k, v) => (typeof v === 'bigint' ? v.toString() : v));
      assert.strictEqual(a, b, id + ' deterministik değil');
    }
    assert(total / 80 >= 4.5, id + ' ortalama adım ' + total / 80);
  }
});
t('rastgele problemler notlardaki örnekleri tekrar etmiyor (notes yalnız checkbox ile) ve choice tek doğru', () => {
  for (let s = 1; s <= 120; s++) {
    { const v = gen('lattice-paths', {}, s).viz; assert(!(v.cols === 4 && v.rows === 3 && v.via[0] === 2 && v.via[1] === 2), 'notlardaki kafes notes dışı üretildi'); } // (3×4, P=(2,2)) transpoz farklı problemdir
    for (const id of ['multinomial', 'int-solutions', 'seating', 'lattice-paths']) {
      gen(id, {}, s).steps.filter((st) => st.kind === 'choice').forEach((st) => assert.strictEqual(st.options.filter((o) => o.correct).length, 1));
    }
  }
});

t('HTML etiket dengesi: sub/sup/b/p/span/br — statement, prompt, explain, seçenekler, viz html', () => {
  const bal = (h, where) => {
    const st = [];
    for (const m of String(h).matchAll(/<(\/?)(sub|sup|b|p|span|div|ol|ul|li)\b[^>]*>/g)) {
      if (m[1]) assert.strictEqual(st.pop(), m[2], 'kapanış uyuşmuyor: ' + where + ' :: ' + h);
      else st.push(m[2]);
    }
    assert.strictEqual(st.length, 0, 'kapanmamış etiket: ' + where + ' :: ' + h);
  };
  const vizHtml = (v) => (Array.isArray(v) ? v : v ? [v] : []).forEach((x) => x.type === 'html' && bal(x.html, 'viz'));
  for (const id of ['multinomial', 'int-solutions', 'seating', 'lattice-paths']) {
    for (let s = 1; s <= 80; s++) for (const notes of [false, true]) {
      const ex = gen(id, { notes }, s);
      bal(ex.statement, id + ' statement'); bal(ex.solution, id + ' solution'); vizHtml(ex.viz);
      for (const st of ex.steps) {
        bal(st.prompt, id + ' prompt'); if (st.explain) bal(st.explain, id + ' explain'); if (st.hint) bal(st.hint, id + ' hint');
        (st.options || []).forEach((o) => bal(o.html, id + ' option')); (st.fields || []).forEach((f) => bal(f.label, id + ' label'));
        vizHtml(st.viz); vizHtml(st.vizDuring);
      }
    }
  }
});
t('evli çiftler: üretilen problemlerde k = 2j < N ve C(N−j, j) > 1 (dejenere değil)', () => {
  for (let s = 1; s <= 200; s++) { const sp = SD.gen(PT.rng(s), { family: 'couples' }); assert(2 * sp.j < sp.N && sp.N - sp.j > sp.j, JSON.stringify(sp)); }
});

console.log(process.exitCode ? 'FAILED' : `notes OK (${passed} test)`);
