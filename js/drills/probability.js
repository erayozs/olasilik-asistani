/* Bölüm 1.1 / 2.2 / 2.3 / 2.4 — Olay işlemleri, inclusion–exclusion, eşit olasılıklı örnek uzaylar, klasik Ross problemleri.
   Kaynak (PDF sayfa no): H1 s.16–28 (events), H2 s.65–76 + H3 s.29–30 (basit önermeler / inclusion–exclusion),
   H2 s.77–97 + H3 s.1–15 (eşit olasılıklı: torba, komite, 10 çift, doğum günü, şapka), H2 s.98–109 + H3 s.16–28 (Ross alıştırmaları).
   Not: notlardaki Example 6–13 yalnızca soru metni (çözümler Ross'tan; burada standart yöntemle çözülür ve enumerasyonla doğrulanır).

   Drill'ler (id/topic ns.js ile aynı):
   - events-dice      (1.1)  6×6 örnek uzayda E, F: |E|, |F|, |E∩F|, |E∪F|, |E^c|, De Morgan, "hangi küme işlemi" (choice).
                              Doğrulama: bölge aritmetiği (|E|+|F|−|EF|, 36−|E|) vs. 36 sonucun doğrudan taranması. Notes: A = {toplam = 7} (H1 s.22).
   - incl-excl        (2.2)  P(A∪B)=P(A)+P(B)−P(AB), hiçbiri, yalnız A, tam bir; 3 olay (sınıf sayıları): IE vs. popülasyonun doğrudan sayımı.
                              Notes: kitaplar (.5/.4/.3), sigara/puro (28/7/5), dil sınıfları (100; 28/26/16; 12/4/6; 2).
   - equally-likely   (2.3)  torba/komite (sırasız C vs. sıralı P yolu vs. alt küme enumerasyonu), iki zar toplamı, evli çiftlerden k kişi (2^k C(c,k)/C(2c,k)).
                              Notes: 6B5S 3 top → 4/11; komite 6E9K 3E2K → 240/1001; 10 çift 5 kişi → 168/323; zar toplamı 7 → 1/6.
   - birthday-matching(2.3)  doğum günü D·(D−1)···(D−n+1)/D^n (Frac; D=365 ya da küçük D) ve şapka Σ(−1)^k/k! (enumerasyon: D_N/N!). Notes: D=365,n=23; N=5.
   - classic-prob     (2.4)  kaleler n!/C(n²,n) (DP/enumerasyon), blackjack (32/663), ayakkabı (hiç çift yok / tam 1 çift), i. sırada kız g/(b+g), evli çiftler dizilişi (IE vs. (2c)! enumerasyonu).
                              Notes: Example 6 (8 kale), 7 (blackjack), 12 (10 çift ayakkabı, 8 ayakkabı), 13 (4 çift sırada).
   Kalite kapıları: rejection sampling (≤500 deneme), cevaplar tam Frac/BigInt, küçük okunaklı sayılar, 0/1'e yakın olasılıklar elenir (notes hariç),
   çok küçük cevaplarda (<0.003) göreli %2 tolerans (PT.checkNum varsayılanı "0"ı kabul etmesin), seed'li determinizm (yalnız verilen rng).
   Test için açılanlar: PT.drills[id].gen (örnek üretimi), .build (steps), .NOTES, ve her exercise'ın `data` alanı (düz sayı/Frac).
   Bağımsızlık (Independent Events) hiçbir yerde kullanılmaz. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const K = PT.comb;
  const sub = (t) => `<sub>${t}</sub>`;
  const cpl = (x) => `${x}<sup>c</sup>`;
  const Cn = (n, k) => `C(${n}, ${k})`;
  const fmtI = (b) => K.fmt(b);
  const frac = (n, d) => new PT.Frac(BigInt(n), BigInt(d));
  const uniq = (arr) => new Set(arr).size === arr.length;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const bigF = (n) => K.fact(n);

  // ---- olasılık gösterimi / alanları
  const tinyV = (f) => !f.isInt() && Math.abs(f.toNumber()) < 0.003;
  const approx = (f) => {
    const v = f.toNumber();
    return v !== 0 && Math.abs(v) < 0.01 ? v.toPrecision(3) : f.dec(4);
  };
  // kısa kesir: "32/663 ≈ 0.0483"; dev kesir: yalnız "0.4927 (yaklaşık)"
  const pTxt = (f) => (f.isInt() ? f.n.toString() : f.d.toString().length <= 12 ? `${f.n}/${f.d} ≈ ${approx(f)}` : `${approx(f)} (yaklaşık)`);
  const pFr = (f) => (f.isInt() || f.d.toString().length <= 12 ? f.html() : approx(f)); // zincirlerde: yalnız kesir
  const bigSci = (b) => { const s = b.toString(); return s.length > 12 ? `${s[0]}.${s.slice(1, 3)}×10<sup>${s.length - 1}</sup>` : fmtI(b); };
  const fld = (label, a) => {
    const f = a instanceof PT.Frac ? a : F(a);
    const o = { label, answer: f };
    if (tinyV(f)) o.tol = 0.02 * Math.abs(f.toNumber());
    return o;
  };
  const probNote = (...fs) =>
    fs.some(tinyV)
      ? '<span class="muted">(kesir ya da 3 anlamlı basamak, örn. 9.09e-6)</span>'
      : '<span class="muted">(kesir ya da 4 ondalık)</span>';
  const intNote = '<span class="muted">(tam sayı)</span>';

  function mcq(prompt, correct, wrong, explain, extra) {
    const options = [{ html: correct, correct: true }].concat(wrong.map((h) => ({ html: h, correct: false })));
    if (!uniq(options.map((o) => o.html))) throw new Error('duplicate options');
    return Object.assign({ kind: 'choice', prompt, options, explain }, extra || {});
  }
  const memo = {};
  const cached = (key, fn) => (key in memo ? memo[key] : (memo[key] = fn()));
  const pickKind = (rng, opts, all, notesKinds) => {
    const k = opts.kind || 'mix';
    return k === 'mix' ? rng.pick(opts.notes && notesKinds ? notesKinds : all) : k;
  };
  const kindOpt = (choices) => ({ key: 'kind', label: 'Problem türü', type: 'select', default: 'mix', choices: [{ value: 'mix', label: 'Karışık' }].concat(choices) });

  // ====================================================================================================================
  // 1) events-dice  (1.1)
  // ====================================================================================================================
  const SPACE = [];
  for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) SPACE.push([i, j]);
  const DEV = [];
  const dadd = (id, desc, f) => DEV.push({ id, desc, f });
  for (let k = 3; k <= 11; k++) dadd(`sum=${k}`, `toplam = ${k}`, (i, j) => i + j === k);
  for (let k = 6; k <= 10; k++) dadd(`sum>=${k}`, `toplam ≥ ${k}`, (i, j) => i + j >= k);
  for (let k = 4; k <= 8; k++) dadd(`sum<=${k}`, `toplam ≤ ${k}`, (i, j) => i + j <= k);
  for (let d = 0; d <= 4; d++) dadd(`diff=${d}`, `iki zarın farkı |i − j| = ${d}`, (i, j) => Math.abs(i - j) === d);
  for (let d = 2; d <= 4; d++) dadd(`diff>=${d}`, `iki zarın farkı |i − j| ≥ ${d}`, (i, j) => Math.abs(i - j) >= d);
  for (let k = 1; k <= 6; k++) dadd(`has${k}`, `en az bir zar ${k} gelir`, (i, j) => i === k || j === k);
  dadd('sumEven', 'toplam çift', (i, j) => (i + j) % 2 === 0);
  dadd('sumOdd', 'toplam tek', (i, j) => (i + j) % 2 === 1);
  dadd('firstEven', '1. zar çift', (i) => i % 2 === 0);
  dadd('secondOdd', '2. zar tek', (i, j) => j % 2 === 1);
  dadd('bothEven', 'iki zar da çift', (i, j) => i % 2 === 0 && j % 2 === 0);
  dadd('bothOdd', 'iki zar da tek', (i, j) => i % 2 === 1 && j % 2 === 1);
  dadd('i>j', '1. zar 2. zardan büyük (i &gt; j)', (i, j) => i > j);
  dadd('prod>=12', 'çarpım i·j ≥ 12', (i, j) => i * j >= 12);

  // tt[r], r = (E içinde ? 2 : 0) | (F içinde ? 1 : 0)  →  [ne E ne F, yalnız F, yalnız E, ikisi]
  const OPS = [
    { id: 'union', say: 'E ve F olaylarından en az biri gerçekleşir', tt: [0, 1, 1, 1], forms: ['E ∪ F'] },
    { id: 'inter', say: 'E ve F birlikte gerçekleşir', tt: [0, 0, 0, 1], forms: ['E ∩ F', 'EF'] },
    { id: 'Eonly', say: 'E gerçekleşir ama F gerçekleşmez', tt: [0, 0, 1, 0], forms: [`E ∩ ${cpl('F')}`, `E${cpl('F')}`] },
    { id: 'Fonly', say: 'F gerçekleşir ama E gerçekleşmez', tt: [0, 1, 0, 0], forms: [`${cpl('E')} ∩ F`, `${cpl('E')}F`] },
    { id: 'none', say: 'ne E ne de F gerçekleşir', tt: [1, 0, 0, 0], forms: [`(E ∪ F)${'<sup>c</sup>'}`, `${cpl('E')} ∩ ${cpl('F')}`] },
    { id: 'notboth', say: 'E ve F birlikte gerçekleşmez (en çok biri gerçekleşir)', tt: [1, 1, 1, 0], forms: [`(E ∩ F)${'<sup>c</sup>'}`, `${cpl('E')} ∪ ${cpl('F')}`] },
    { id: 'exact1', say: 'E ve F olaylarından tam olarak biri gerçekleşir', tt: [0, 1, 1, 0], forms: [`(E ∩ ${cpl('F')}) ∪ (${cpl('E')} ∩ F)`] },
    { id: 'notE', say: 'E gerçekleşmez', tt: [1, 1, 0, 0], forms: [cpl('E')] },
    { id: 'notF', say: 'F gerçekleşmez', tt: [1, 0, 1, 0], forms: [cpl('F')] },
  ];

  function genDice(rng, opts) {
    const byId = (id) => DEV.find((d) => d.id === id);
    for (let tries = 0; tries < 500; tries++) {
      const E = opts.notes ? byId('sum=7') : rng.pick(DEV);
      const Fv = opts.notes ? byId('has6') : rng.pick(DEV);
      if (E === Fv) continue;
      const inE = SPACE.map(([i, j]) => E.f(i, j));
      const inF = SPACE.map(([i, j]) => Fv.f(i, j));
      const cnt = [0, 0, 0, 0];
      inE.forEach((e, x) => cnt[(e ? 2 : 0) | (inF[x] ? 1 : 0)]++);
      const nE = inE.filter(Boolean).length, nF = inF.filter(Boolean).length;
      const nEF = cnt[3];
      // yol 1: bölge aritmetiği; yol 2: 36 sonucun doğrudan taranması
      const nU = nE + nF - nEF;
      const nUdirect = SPACE.filter((p, x) => inE[x] || inF[x]).length;
      const nEc = 36 - nE, nFc = 36 - nF;
      const nEcDirect = inE.filter((e) => !e).length, nFcDirect = inF.filter((f) => !f).length;
      const nEcFc = SPACE.filter((p, x) => !inE[x] && !inF[x]).length;
      const nEcUFc = SPACE.filter((p, x) => !inE[x] || !inF[x]).length;
      if (nU !== nUdirect || nEc !== nEcDirect || nFc !== nFcDirect || nEcFc !== 36 - nU || nEcUFc !== 36 - nEF) throw new Error('events-dice: doğrulama tutmadı');
      if (nE < 4 || nE > 26 || nF < 4 || nF > 26) continue;
      if (nEF < 1 || nEF >= nE || nEF >= nF || nU >= 36) continue; // dört bölge de dolu → işlemler ayırt edilir
      return { E, Fv, inE, inF, cnt, nE, nF, nEF, nU, nEc, nFc, nEcFc, nEcUFc };
    }
    throw new Error('uygun olay çifti bulunamadı');
  }

  function buildDice(rng, opts) {
    const g = genDice(rng, opts);
    const { E, Fv, inE, inF, cnt, nE, nF, nEF, nU, nEc, nFc, nEcFc, nEcUFc } = g;
    const pts = (fn) => SPACE.filter((p, x) => fn(inE[x], inF[x]));
    const dv = (hl, given, cap) => ({ type: 'dice', highlight: hl, given: given || [], caption: cap });
    const vEF = dv(pts((e) => e), pts((e, f) => f), 'E (yeşil) · F (mavi) · E∩F (koyu yeşil)');
    const vC = dv(pts((e) => !e), pts((e, f) => !f), `${cpl('E')} (yeşil) · ${cpl('F')} (mavi) · ${cpl('E')}∩${cpl('F')} (koyu yeşil)`);
    const rOf = (e, f) => (e ? 2 : 0) | (f ? 1 : 0);
    const opCount = (op) => sum(op.tt.map((t, r) => (t ? cnt[r] : 0)));
    const opDirect = (op) => SPACE.filter((p, x) => op.tt[rOf(inE[x], inF[x])]).length;
    const ops = rng.shuffle(OPS);
    const mkChoice = (op, prompt, explainExtra) => {
      const others = rng.shuffle(OPS.filter((o) => o.id !== op.id)).slice(0, 3);
      const form = (o) => rng.pick(o.forms);
      const correct = form(op);
      return mcq(prompt, correct, others.map(form), `“${op.say}” = ${op.forms.join(' = ')}. ${explainExtra || ''} Bölgeler: yalnız E, yalnız F, E∩F, hiçbiri.`, {
        viz: dv(pts((e, f) => op.tt[rOf(e, f)]), [], `Seçilen olay (${op.forms[0]})`),
        hint: 'E ve F’nin 4 bölgesini düşün: yalnız E, yalnız F, ikisi de, hiçbiri. Olay hangi bölgeleri kapsıyor?',
      });
    };
    const op1 = ops[0], op2 = ops[1];
    const c1 = opCount(op1), c2 = opCount(op2);
    if (c1 !== opDirect(op1) || c2 !== opDirect(op2)) throw new Error('events-dice: işlem sayımı tutmadı');
    const p2 = frac(c2, 36);
    const steps = [
      {
        kind: 'number',
        prompt: `Önce olayları say. <b>|E|</b> ve <b>|F|</b> kaçtır? ${intNote}`,
        fields: [{ label: '|E|', answer: F(nE) }, { label: '|F|', answer: F(nF) }],
        hint: 'Sağdaki tabloda yeşil / mavi hücreleri say (ya da E’nin elemanlarını (i, j) olarak yaz).',
        explain: `E: ${E.desc} → |E| = <b>${nE}</b>; F: ${Fv.desc} → |F| = <b>${nF}</b>. Sonuçlar 36 eşit olasılıklı çiftten oluşur.`,
        viz: vEF,
      },
      {
        kind: 'number',
        prompt: `<b>|E ∩ F|</b> ve <b>|E ∪ F|</b> kaçtır? (E ∪ F için |E| + |F| − |E ∩ F| kullanabilirsin.) ${intNote}`,
        fields: [{ label: '|E ∩ F|', answer: F(nEF) }, { label: '|E ∪ F|', answer: F(nU) }],
        hint: 'İki rengin üst üste geldiği (koyu yeşil) hücreler E∩F’dir; birleşimde ortaklar iki kez sayılmasın.',
        explain: `|E∩F| = ${nEF} (koyu hücreler). |E∪F| = |E| + |F| − |E∩F| = ${nE} + ${nF} − ${nEF} = <b>${nU}</b> (36 hücre taranınca da ${nU}).`,
        viz: vEF,
      },
      {
        kind: 'number',
        prompt: `Tümleyenler: <b>|${cpl('E')}|</b> ve <b>|${cpl('F')}|</b> kaçtır?`,
        fields: [{ label: `|${cpl('E')}|`, answer: F(nEc) }, { label: `|${cpl('F')}|`, answer: F(nFc) }],
        hint: '|A<sup>c</sup>| = |S| − |A|, |S| = 36.',
        explain: `|${cpl('E')}| = 36 − ${nE} = <b>${nEc}</b>, |${cpl('F')}| = 36 − ${nF} = <b>${nFc}</b>.`,
        viz: vC,
      },
      {
        kind: 'number',
        prompt: `<b>De Morgan:</b> (E ∪ F)<sup>c</sup> = ${cpl('E')} ∩ ${cpl('F')} ve (E ∩ F)<sup>c</sup> = ${cpl('E')} ∪ ${cpl('F')}. Sayarak doğrula: <b>|${cpl('E')} ∩ ${cpl('F')}|</b> ve <b>|${cpl('E')} ∪ ${cpl('F')}|</b> kaçtır?`,
        fields: [{ label: `|${cpl('E')} ∩ ${cpl('F')}|`, answer: F(nEcFc) }, { label: `|${cpl('E')} ∪ ${cpl('F')}|`, answer: F(nEcUFc) }],
        hint: 'Sol taraf (E∪F)<sup>c</sup> ve (E∩F)<sup>c</sup> kümeleriyle aynı sayıdadır: 36 − |E∪F| ve 36 − |E∩F|.',
        explain: `${cpl('E')} ∩ ${cpl('F')}: hiçbirine girmeyen ${nEcFc} çift = 36 − |E∪F| = 36 − ${nU} → (E∪F)<sup>c</sup> ile aynı küme. ${cpl('E')} ∪ ${cpl('F')}: ${nEcUFc} çift = 36 − |E∩F| = 36 − ${nEF} → (E∩F)<sup>c</sup> ile aynı küme.`,
        viz: dv(pts((e, f) => !e && !f), pts((e, f) => !e || !f), `${cpl('E')}∩${cpl('F')} (koyu yeşil) ⊂ ${cpl('E')}∪${cpl('F')} (mavi)`),
      },
      mkChoice(op1, `Aşağıdaki olay hangi küme işlemiyle yazılır?<br><b>“${op1.say}”</b>`),
      {
        kind: 'number',
        prompt: `Bu olay (“${op1.say}”) kaç sonuçtan oluşur? ${intNote}`,
        fields: [{ label: 'eleman sayısı', answer: F(c1) }],
        hint: `Dört bölgenin sayıları: yalnız E = ${cnt[2]}, yalnız F = ${cnt[1]}, E∩F = ${cnt[3]}, hiçbiri = ${cnt[0]}.`,
        explain: `Bölge sayıları: yalnız E = |E| − |E∩F| = ${cnt[2]}, yalnız F = ${cnt[1]}, E∩F = ${cnt[3]}, hiçbiri = ${cnt[0]} (toplam 36). Olay = <b>${c1}</b> sonuç.`,
        viz: dv(pts((e, f) => op1.tt[rOf(e, f)]), [], `“${op1.say}”`),
      },
      mkChoice(op2, `Şimdi bu olay hangi küme işlemiyle yazılır?<br><b>“${op2.say}”</b>`),
      {
        kind: 'number',
        prompt: `Bu olayın (“${op2.say}”) olasılığı nedir? ${probNote(p2)}`,
        fields: [fld('P', p2)],
        hint: 'Eşit olasılıklı 36 sonuç: P = |olay| / 36.',
        explain: `P = ${c2}/36 = <b>${pTxt(p2)}</b>.`,
        viz: dv(pts((e, f) => op2.tt[rOf(e, f)]), [], `“${op2.say}”`),
      },
    ];
    const isNotes = !!opts.notes;
    return {
      title: isNotes ? 'Olaylar (H1 s.22: A = {toplam = 7})' : 'Olaylar ve küme işlemleri (iki zar)',
      statement: `<p>İki adil zar atılıyor. Örnek uzay S = {(i, j) : i, j ∈ {1, …, 6}} (i = 1. zar, j = 2. zar), |S| = 36 ve tüm sonuçlar eşit olasılıklıdır.</p>
        <p><b>E:</b> ${E.desc}${isNotes ? ' &nbsp;<span class="muted">(notlardaki A = {(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)}; <i>A<sup>c</sup></i> = toplam ≠ 7)</span>' : ''}<br><b>F:</b> ${Fv.desc}</p>
        <p class="muted">Eleman sayıları tam sayı; son adımda olasılık (kesir ya da 4 ondalık). ${isNotes ? 'F seçimi notlarda yok.' : ''}</p>`,
      viz: vEF,
      steps,
      data: { E: E.id, F: Fv.id, nE, nF, nEF, nU, nEc, nFc, nEcFc, nEcUFc, op1: op1.id, c1, op2: op2.id, c2, p2 },
      solution: `|E| = ${nE}, |F| = ${nF}, |E∩F| = ${nEF}, |E∪F| = ${nU}; |${cpl('E')}| = ${nEc}. De Morgan: (E∪F)<sup>c</sup> ve ${cpl('E')}∩${cpl('F')} aynı ${nEcFc} çift.`,
    };
  }

  PT.registerDrill({
    id: 'events-dice',
    topic: '1.1',
    title: 'Olaylar ve küme işlemleri (iki zar)',
    description: '6×6 örnek uzayda iki olay: |E|, |E∩F|, |E∪F|, |E<sup>c</sup>|, De Morgan\'ı sayarak doğrula, “hangi küme işlemi bu olay” sorularını çöz.',
    options: [{ key: 'notes', label: 'Ders notundaki örneği kullan (A = {toplam = 7}, H1 s.22)', type: 'checkbox', default: false }],
    gen: genDice,
    build: buildDice,
    NOTES: { E: 'sum=7', F: 'has6', nE: 6, nEc: 30, nF: 11, nEF: 2, nU: 15 },
    generate: (rng, opts) => buildDice(rng, opts || {}),
  });

  // ====================================================================================================================
  // 2) incl-excl  (2.2)
  // ====================================================================================================================
  const CTX2 = [
    { intro: 'Bir öğrenci rastgele seçiliyor.', A: 'birinci sınavı geçer', B: 'ikinci sınavı geçer' },
    { intro: 'Bir çalışan rastgele seçiliyor.', A: 'sabah kahve içer', B: 'öğleden sonra çay içer' },
    { intro: 'Bir yolcu rastgele seçiliyor.', A: 'otobüsle gelir', B: 'metroyla gelir' },
    { intro: 'Rastgele bir hafta seçiliyor.', A: '1. makine arızalanır', B: '2. makine arızalanır' },
    { intro: 'Bir müşteri rastgele seçiliyor.', A: 'A ürününü alır', B: 'B ürününü alır' },
    { intro: 'Bir okurdan rastgele biri seçiliyor.', A: 'gazete okur', B: 'dergi okur' },
  ];
  // bölge birimleri: u = 1 (yüzde) ya da u = 5 (olasılık = birim·5/100)
  const TWO_NOTES = [
    { id: 'books', fmt: 'decimal', u: 5, intro: 'J tatilde yanına iki kitap alıyor: birinci kitabı beğenme olasılığı .5, ikincisini .4, ikisini birden beğenme olasılığı .3. (H2 s.71–72)', A: 'J birinci kitabı beğenir', B: 'J ikinci kitabı beğenir', r: { ab: 6, aOnly: 4, bOnly: 2, none: 8 } },
    { id: 'smoke', fmt: 'percent', u: 1, intro: 'Amerikalı erkeklerin %28’i sigara, %7’si puro, %5’i hem puro hem sigara içiyor. Rastgele bir erkek seçiliyor. (H2 s.101 / H3 s.19)', A: 'sigara içer', B: 'puro içer', r: { ab: 5, aOnly: 23, bOnly: 2, none: 70 } },
  ];
  const THREE_CTX = [
    { names: ['İspanyolca', 'Fransızca', 'Almanca'], noun: 'sınıfı' },
    { names: ['Python', 'Java', 'C++'], noun: 'kursu' },
    { names: ['Resim', 'Heykel', 'Seramik'], noun: 'atölyesi' },
    { names: ['Satranç', 'Tiyatro', 'Müzik'], noun: 'kulübü' },
    { names: ['Yüzme', 'Tenis', 'Okçuluk'], noun: 'kursu' },
  ];
  const LANG = { id: 'lang', N: 100, ctx: THREE_CTX[0], r: { A: 14, B: 10, C: 8, AB: 10, AC: 2, BC: 4, ABC: 2 } };

  function gen2(rng, opts) {
    if (opts.notes) {
      const n = rng.pick(TWO_NOTES);
      return Object.assign({}, n, { T: 100 / n.u });
    }
    const fmt = rng.chance(0.5) ? 'percent' : 'decimal';
    const ctx = rng.pick(CTX2);
    for (let t = 0; t < 400; t++) {
      let r, u, T;
      if (fmt === 'percent') {
        u = 1; T = 100;
        r = { ab: rng.int(2, 15), aOnly: rng.int(4, 40), bOnly: rng.int(2, 35) };
      } else {
        u = 5; T = 20;
        r = { ab: rng.int(1, 5), aOnly: rng.int(1, 8), bOnly: rng.int(1, 8) };
      }
      r.none = T - r.ab - r.aOnly - r.bOnly;
      if (r.none < (fmt === 'percent' ? 10 : 2) || r.none > (fmt === 'percent' ? 55 : 10)) continue;
      return Object.assign({ id: 'rand', fmt, u, T, r }, ctx);
    }
    throw new Error('uygun 2-olay verisi bulunamadı');
  }

  function build2(rng, opts) {
    const g = gen2(rng, opts);
    const { fmt, u, T, r } = g;
    const pct = fmt === 'percent';
    const Q = (x) => (pct ? F(x) : frac(x * u, 100));
    const show = (x) => (pct ? `%${x}` : frac(x * u, 100).dec(2));
    const L = (s) => (pct ? `${s} (%)` : s);
    const note = pct ? '<span class="muted">(yüzde değeri olarak yaz, % işareti olmadan; örn. 70)</span>' : '<span class="muted">(kesir ya da ondalık, örn. 0.35)</span>';
    const pA = r.aOnly + r.ab, pB = r.bOnly + r.ab, pAB = r.ab;
    // yol 1: formül; yol 2: bölge toplamı
    const uF = pA + pB - pAB, uR = r.aOnly + r.bOnly + r.ab;
    const noneF = T - uF, ex1F = pA + pB - 2 * pAB;
    if (uF !== uR || noneF !== r.none || ex1F !== r.aOnly + r.bOnly || T !== uR + r.none) throw new Error('incl-excl(2): doğrulama tutmadı');
    const venn = (regs, hl, cap) => ({ type: 'venn', sets: ['A', 'B'], regions: regs, highlight: hl, caption: cap });
    const known = { AB: show(pAB), A: '?', B: '?', N: '?' };
    const wrong = [`P(A) + P(B)`, `P(A) + P(B) + P(A ∩ B)`, `P(A) + P(B) − 2P(A ∩ B)`, `P(A) − P(B) + P(A ∩ B)`];
    const steps = [
      {
        kind: 'number',
        prompt: `<b>P(A ∪ B)</b> nedir? (A ya da B ya da her ikisi) ${note}`,
        fields: [{ label: L('P(A ∪ B)'), answer: Q(uF) }],
        hint: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B): kesişim iki kez sayıldığı için bir kez çıkarılır.',
        explain: `P(A∪B) = P(A) + P(B) − P(A∩B) = ${show(pA)} + ${show(pB)} − ${show(pAB)} = <b>${show(uF)}</b>.`,
        viz: venn(known, ['A', 'B', 'AB'], 'A ∪ B'),
      },
      {
        kind: 'number',
        prompt: `<b>Hiçbiri</b> gerçekleşmez: <b>P(${cpl('A')} ∩ ${cpl('B')})</b> nedir? ${note}`,
        fields: [{ label: L(`P(${cpl('A')} ∩ ${cpl('B')})`), answer: Q(noneF) }],
        hint: '(A ∪ B)<sup>c</sup> = A<sup>c</sup> ∩ B<sup>c</sup> (De Morgan); P(E<sup>c</sup>) = 1 − P(E).',
        explain: `P(A<sup>c</sup>B<sup>c</sup>) = P((A∪B)<sup>c</sup>) = ${pct ? '100' : '1'} − ${show(uF)} = <b>${show(noneF)}</b>.`,
        viz: venn(Object.assign({}, known, { N: show(noneF) }), ['N'], 'Hiçbiri: (A ∪ B)<sup>c</sup>'),
      },
      {
        kind: 'number',
        prompt: `<b>Yalnız A</b> ve <b>yalnız B</b> gerçekleşme olasılıkları nedir? (yalnız A = A ∩ B<sup>c</sup>) ${note}`,
        fields: [{ label: L(`P(A ∩ ${cpl('B')})`), answer: Q(r.aOnly) }, { label: L(`P(${cpl('A')} ∩ B)`), answer: Q(r.bOnly) }],
        hint: 'A, “yalnız A” ve “A ∩ B” olarak iki ayrık parçaya bölünür: P(A) = P(A ∩ B<sup>c</sup>) + P(A ∩ B).',
        explain: `P(AB<sup>c</sup>) = P(A) − P(AB) = ${show(pA)} − ${show(pAB)} = <b>${show(r.aOnly)}</b>; P(A<sup>c</sup>B) = P(B) − P(AB) = ${show(pB)} − ${show(pAB)} = <b>${show(r.bOnly)}</b>.`,
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B'], 'Yalnız A ve yalnız B'),
      },
      mcq('P(A ∪ B) hangi ifadeye eşittir?', 'P(A) + P(B) − P(A ∩ B)', wrong.slice(0, 3), `Toplama kuralı: A ve B ayrık olmadığında P(A) + P(B) kesişimi iki kez sayar → bir kez çıkar. P(A)+P(B) yalnız A ∩ B = ∅ iken doğrudur; P(A)+P(B)−2P(AB) “tam olarak biri”dir.`, {
        hint: 'Venn’de A ∩ B bölgesi hem A’nın hem B’nin içinde.',
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B', 'AB'], 'A ∪ B'),
      }),
      {
        kind: 'number',
        prompt: `<b>Tam olarak biri</b> gerçekleşir (A ya da B, ikisi birden değil): olasılığı nedir? ${note}`,
        fields: [{ label: L('P(tam biri)'), answer: Q(ex1F) }],
        hint: 'Yalnız A + yalnız B = P(A) + P(B) − 2P(A ∩ B).',
        explain: `P(AB<sup>c</sup>) + P(A<sup>c</sup>B) = ${show(r.aOnly)} + ${show(r.bOnly)} = <b>${show(ex1F)}</b> = P(A) + P(B) − 2P(AB) = ${show(pA)} + ${show(pB)} − 2·${show(pAB)}.`,
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B'], 'Tam olarak biri'),
      },
      {
        kind: 'number',
        prompt: `<b>İkisi birden gerçekleşmez</b> (en az biri gerçekleşmez): <b>P(${cpl('A')} ∪ ${cpl('B')})</b> nedir? ${note}`,
        fields: [{ label: L(`P(${cpl('A')} ∪ ${cpl('B')})`), answer: Q(T - pAB) }],
        hint: '(A ∩ B)<sup>c</sup> = A<sup>c</sup> ∪ B<sup>c</sup> (De Morgan).',
        explain: `P(A<sup>c</sup> ∪ B<sup>c</sup>) = P((A∩B)<sup>c</sup>) = ${pct ? '100' : '1'} − ${show(pAB)} = <b>${show(T - pAB)}</b> (= yalnız A + yalnız B + hiçbiri).`,
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B', 'N'], '(A ∩ B)<sup>c</sup>'),
      },
    ];
    return {
      title: g.id === 'books' ? 'İki olay · kitaplar (H2 s.71–72)' : g.id === 'smoke' ? 'İki olay · sigara/puro (H2 s.101)' : 'İki olay · P(A ∪ B)',
      statement: `<p>${g.intro} <b>A:</b> ${g.A}; <b>B:</b> ${g.B}.</p>
        <p>P(A) = <b>${show(pA)}</b>, P(B) = <b>${show(pB)}</b>, P(A ∩ B) = <b>${show(pAB)}</b>.</p>
        <p class="muted">${pct ? 'Yüzdelerle çalışıyoruz (toplam 100); cevapları yüzde değeri olarak yaz.' : 'Cevaplar kesir ya da ondalık.'}</p>`,
      viz: venn(known, [], 'Verilenler: yalnız A ∩ B bilinir'),
      steps,
      data: { id: g.id, fmt, pA, pB, pAB, union: uF, none: noneF, aOnly: r.aOnly, bOnly: r.bOnly, exactlyOne: ex1F, T, u },
      solution: `P(A∪B) = ${show(uF)}, hiçbiri = ${show(noneF)}, yalnız A = ${show(r.aOnly)}, yalnız B = ${show(r.bOnly)}, tam biri = ${show(ex1F)}.`,
    };
  }

  function gen3(rng, opts) {
    if (opts.notes) return LANG;
    for (let t = 0; t < 400; t++) {
      const N = rng.pick([60, 80, 100]);
      const r = { ABC: rng.int(1, 4), AB: rng.int(2, 9), AC: rng.int(1, 7), BC: rng.int(2, 9), A: rng.int(6, 18), B: rng.int(5, 16), C: rng.int(4, 14) };
      const none = N - sum(Object.values(r));
      if (none < 8 || none > 0.55 * N) continue;
      return { id: 'rand', N, ctx: rng.pick(THREE_CTX), r };
    }
    throw new Error('uygun 3-olay verisi bulunamadı');
  }

  function build3(rng, opts) {
    const g = gen3(rng, opts);
    const { N, r, ctx } = g;
    const nm = ctx.names;
    // verilenler (tam kesişim büyüklükleri)
    const a = r.A + r.AB + r.AC + r.ABC, b = r.B + r.AB + r.BC + r.ABC, c = r.C + r.AC + r.BC + r.ABC;
    const ab = r.AB + r.ABC, ac = r.AC + r.ABC, bc = r.BC + r.ABC, abc = r.ABC;
    const none = N - sum(Object.values(r));
    // yol 1: inclusion–exclusion; yol 2: popülasyonun doğrudan sayımı
    const uIE = a + b + c - ab - ac - bc + abc;
    const pop = [];
    Object.keys(r).forEach((k) => { for (let i = 0; i < r[k]; i++) pop.push(k); });
    for (let i = 0; i < none; i++) pop.push('N');
    if (pop.length !== N) throw new Error('incl-excl(3): popülasyon boyutu');
    const uDirect = pop.filter((x) => x !== 'N').length;
    const oneDirect = pop.filter((x) => x === 'A' || x === 'B' || x === 'C').length;
    const twoDirect = pop.filter((x) => x === 'AB' || x === 'AC' || x === 'BC').length;
    const oneF = a + b + c - 2 * (ab + ac + bc) + 3 * abc;
    const twoF = ab + ac + bc - 3 * abc;
    let atLeastDirect = 0, pairs = 0;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { pairs++; if (pop[i] !== 'N' || pop[j] !== 'N') atLeastDirect++; }
    const pNone = frac(none, N);
    const pTwoSel = F(1).sub(frac(K.C(none, 2), K.C(N, 2)));
    if (uIE !== uDirect || oneF !== oneDirect || twoF !== twoDirect || !pTwoSel.eq(frac(atLeastDirect, pairs)) || uIE + none !== N) throw new Error('incl-excl(3): doğrulama tutmadı');
    const onlyA = a - ab - ac + abc, onlyB = b - ab - bc + abc, onlyC = c - ac - bc + abc;
    if (onlyA !== r.A || onlyB !== r.B || onlyC !== r.C) throw new Error('incl-excl(3): yalnız-X tutmadı');
    const pOne = frac(oneF, N), pTwo = frac(twoF, N);
    const full = { A: r.A, B: r.B, C: r.C, AB: r.AB, AC: r.AC, BC: r.BC, ABC: r.ABC, N: none };
    const v3 = (regs, hl, cap) => ({ type: 'venn', sets: ['A', 'B', 'C'], regions: regs, highlight: hl, caption: cap });
    const given = { ABC: String(abc), A: '?', B: '?', C: '?', AB: '?', AC: '?', BC: '?', N: '?' };
    const R2 = ['AB', 'AC', 'BC'];
    const steps = [
      {
        kind: 'number',
        prompt: `<b>|A ∪ B ∪ C|</b> (A, B, C’den en az birine katılanlar) kaçtır? Inclusion–exclusion kullan. ${intNote}`,
        fields: [{ label: '|A ∪ B ∪ C|', answer: F(uIE) }],
        hint: '|A∪B∪C| = |A|+|B|+|C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|.',
        explain: `${a} + ${b} + ${c} − ${ab} − ${ac} − ${bc} + ${abc} = ${a + b + c} − ${ab + ac + bc} + ${abc} = <b>${uIE}</b>. (Üçlü kesişim ilk üç terimde 3 kez eklenip ikililerde 3 kez çıkarıldığı için sıfır kez sayılır → bir kez geri eklenir.)`,
        viz: v3(Object.assign({}, given, { N: '?' }), ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'], 'A ∪ B ∪ C'),
      },
      {
        kind: 'number',
        prompt: `Rastgele seçilen bir öğrencinin <b>hiçbirinde olmama</b> olasılığı nedir? ${probNote(pNone)}`,
        fields: [fld('P(hiçbiri)', pNone)],
        hint: 'P(hiçbiri) = 1 − P(A ∪ B ∪ C) = (N − |A∪B∪C|)/N.',
        explain: `Hiçbirinde olmayan = ${N} − ${uIE} = ${none}; P = ${none}/${N} = <b>${pTxt(pNone)}</b>.`,
        viz: v3(Object.assign({}, given, { N: String(none) }), ['N'], 'Hiçbiri'),
      },
      {
        kind: 'number',
        prompt: `<b>Yalnız A</b>, <b>yalnız B</b>, <b>yalnız C</b> olan öğrenci sayıları kaçtır? (yalnız A = |A| − |A∩B| − |A∩C| + |A∩B∩C|) ${intNote}`,
        fields: [{ label: 'yalnız A', answer: F(onlyA) }, { label: 'yalnız B', answer: F(onlyB) }, { label: 'yalnız C', answer: F(onlyC) }],
        hint: 'A içinden B’ye de C’ye de ait olanları at; A∩B∩C iki kez atıldığı için bir kez geri ekle.',
        explain: `Yalnız A = ${a} − ${ab} − ${ac} + ${abc} = <b>${onlyA}</b>; yalnız B = ${b} − ${ab} − ${bc} + ${abc} = <b>${onlyB}</b>; yalnız C = ${c} − ${ac} − ${bc} + ${abc} = <b>${onlyC}</b>.`,
        viz: v3({ ABC: String(abc), A: String(onlyA), B: String(onlyB), C: String(onlyC), AB: '?', AC: '?', BC: '?', N: String(none) }, ['A', 'B', 'C'], 'Yalnız bir tane'),
      },
      {
        kind: 'number',
        prompt: `Rastgele seçilen öğrencinin A, B, C’den <b>tam olarak birine</b> katılma olasılığı nedir? ${probNote(pOne)}`,
        fields: [fld('P(tam bir)', pOne)],
        hint: 'Tam bir = yalnız A + yalnız B + yalnız C.',
        explain: `${onlyA} + ${onlyB} + ${onlyC} = ${oneF} öğrenci → P = ${oneF}/${N} = <b>${pTxt(pOne)}</b>. (Formül: Σ|A| − 2Σ|AB| + 3|ABC| = ${a + b + c} − ${2 * (ab + ac + bc)} + ${3 * abc} = ${oneF}.)`,
        viz: v3({ ABC: String(abc), A: String(onlyA), B: String(onlyB), C: String(onlyC), AB: '?', AC: '?', BC: '?', N: String(none) }, ['A', 'B', 'C'], 'Tam bir'),
      },
      {
        kind: 'number',
        prompt: `Tam olarak <b>ikisine</b> katılma olasılığı nedir? ${probNote(pTwo)}`,
        fields: [fld('P(tam iki)', pTwo)],
        hint: 'Tam iki = (|A∩B| + |A∩C| + |B∩C|) − 3|A∩B∩C|.',
        explain: `Yalnız AB = ${ab} − ${abc} = ${r.AB}, yalnız AC = ${r.AC}, yalnız BC = ${r.BC}; toplam ${twoF} → P = ${twoF}/${N} = <b>${pTxt(pTwo)}</b>.`,
        viz: v3(full, R2, 'Tam iki'),
      },
      {
        kind: 'number',
        prompt: `Bu ${N} öğrenciden <b>2 öğrenci rastgele</b> (yerine koymadan) seçiliyor. <b>En az birinin</b> A, B, C’den birine katılma olasılığı nedir? ${probNote(pTwoSel)}`,
        fields: [fld('P(en az biri)', pTwoSel)],
        hint: `Tümleyen: ikisi de hiçbirinde olmayan. Eşit olasılıklı çiftler: ${Cn(N, 2)}.`,
        explain: `P = 1 − ${Cn(none, 2)}/${Cn(N, 2)} = 1 − ${K.C(none, 2)}/${K.C(N, 2)} = <b>${pTxt(pTwoSel)}</b> (tüm ${pairs} çift doğrudan taranınca ${atLeastDirect}/${pairs} aynı çıkar).`,
        viz: v3(full, ['N'], 'Tümleyen: ikisi de “hiçbiri”'),
      },
      mcq('Üç olay için inclusion–exclusion’da üçlü kesişim |A ∩ B ∩ C| terimi nasıl yer alır?', '+|A ∩ B ∩ C| (en sonda, toplanır)', ['−|A ∩ B ∩ C| (en sonda, çıkarılır)', 'Hiç yer almaz; ikili kesişimler yeterlidir', '+2|A ∩ B ∩ C| (iki kez toplanır)'],
        'Σ|A| üçlü kesişimi 3 kez sayar, ikili kesişimlerin çıkarılması 3 kez çıkarır → net 0; birleşimde 1 kez olması için +|ABC| gerekir.', {
          hint: 'A ∩ B ∩ C’deki bir öğrenciyi ilk üç terimde ve ikili terimlerde kaç kez saydığını say.',
          viz: v3(full, ['ABC'], 'A ∩ B ∩ C'),
        }),
    ];
    const isLang = g.id === 'lang';
    return {
      title: isLang ? 'Üç olay · dil sınıfları (H2 s.102 / H3 s.20)' : 'Üç olay · inclusion–exclusion',
      statement: `<p>${isLang ? 'Bir ilkokulda 3 dil sınıfı var: İspanyolca, Fransızca, Almanca. Sınıflar okuldaki' : `Bir grupta`} <b>${N}</b> öğrenci${isLang ? 'nin hepsine açık' : ' var'}. <b>A:</b> ${nm[0]} ${ctx.noun} (${a} öğrenci), <b>B:</b> ${nm[1]} ${ctx.noun} (${b}), <b>C:</b> ${nm[2]} ${ctx.noun} (${c}).
        İkili kesişimler: |A∩B| = ${ab}, |A∩C| = ${ac}, |B∩C| = ${bc}; üçüne de katılan: |A∩B∩C| = ${abc}. Öğrenci rastgele seçiliyor.</p>
        <p class="muted">Sayılar tam sayı; olasılıklar kesir ya da 4 ondalık.</p>`,
      viz: v3(given, [], 'Verilenler: yalnız A∩B∩C bilinir'),
      steps,
      data: { id: g.id, N, a, b, c, ab, ac, bc, abc, union: uIE, none, pNone, onlyA, onlyB, onlyC, exactlyOne: oneF, pOne, exactlyTwo: twoF, pTwo, pTwoSel },
      solution: `|A∪B∪C| = ${uIE}; hiçbiri = ${none} (P = ${pTxt(pNone)}); tam bir = ${oneF} (${pTxt(pOne)}); 2 öğrenci seçilirse en az biri sınıfta = ${pTxt(pTwoSel)}.`,
    };
  }

  PT.registerDrill({
    id: 'incl-excl',
    topic: '2.2',
    title: 'P(A∪B) ve inclusion–exclusion',
    description: 'İki olayda P(A∪B) = P(A)+P(B)−P(AB), hiçbiri, yalnız A, tam biri; üç olayda (sınıf sayıları) inclusion–exclusion, tam bir / tam iki sınıf ve 2 öğrenci seçimi. Venn diyagramlı.',
    options: [
      kindOpt([{ value: 'two', label: '2 olay' }, { value: 'three', label: '3 olay' }]),
      { key: 'notes', label: 'Ders notundaki örneği kullan (kitaplar · sigara/puro · dil sınıfları)', type: 'checkbox', default: false },
    ],
    gen2,
    gen3,
    build2,
    build3,
    NOTES: { books: TWO_NOTES[0], smoke: TWO_NOTES[1], lang: LANG },
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['two', 'three']);
      return kind === 'two' ? build2(rng, opts) : build3(rng, opts);
    },
  });

  // ====================================================================================================================
  // 3) equally-likely  (2.3)
  // ====================================================================================================================
  const HYPER_NOTES = [
    { kind: 'urn', a: 6, b: 5, k: 3, j: 1 },
    { kind: 'committee', a: 6, b: 9, k: 5, j: 3 },
  ];

  function hyperPmf(a, b, k) {
    const out = [];
    for (let j = Math.max(0, k - b); j <= Math.min(a, k); j++) out.push({ j, p: frac(K.C(a, j) * K.C(b, k - j), K.C(a + b, k)) });
    return out;
  }
  function genHyper(rng, opts, kind) {
    if (opts.notes) return Object.assign({}, HYPER_NOTES.find((h) => h.kind === kind));
    for (let t = 0; t < 500; t++) {
      const a = rng.int(3, 8), b = rng.int(3, 9);
      const n = a + b;
      if (n > 14) continue;
      const k = rng.int(2, Math.min(5, n - 1));
      const j = rng.int(1, Math.min(a, k));
      if (k - j < 1 || k - j > b) continue;
      if (kind === 'urn' && b < k) continue; // “en az bir beyaz” sıradan olmasın
      const p = frac(K.C(a, j) * K.C(b, k - j), K.C(n, k));
      if (p.lt(frac(3, 50)) || p.gt(frac(9, 10))) continue;
      return { kind, a, b, k, j };
    }
    throw new Error('uygun hypergeometric örnek bulunamadı');
  }

  function buildHyper(rng, opts, kind) {
    const h = genHyper(rng, opts, kind);
    const { a, b, k, j } = h;
    const n = a + b;
    const T = kind === 'urn'
      ? { A: 'beyaz', B: 'siyah', set: 'torba', draw: 'çekiliş' }
      : { A: 'erkek', B: 'kadın', set: 'grup', draw: 'seçim' };
    const total = K.C(n, k), fav = K.C(a, j) * K.C(b, k - j);
    const p = frac(fav, total);
    // yol 2: sıralı çekiliş uzayı
    const ordTotal = K.P(n, k), ordFav = K.C(k, j) * K.P(a, j) * K.P(b, k - j);
    if (!frac(ordFav, ordTotal).eq(p)) throw new Error('equally-likely(hyper): sıralı yol tutmadı');
    // yol 3: tüm k-alt kümelerin enumerasyonu (a elemanı “A” sınıfı)
    let cntAll = 0, cntFav = 0;
    K.enumSubsets(n, k, (s) => { cntAll++; if (s.filter((x) => x < a).length === j) cntFav++; });
    if (BigInt(cntAll) !== total || BigInt(cntFav) !== fav) throw new Error('equally-likely(hyper): enumerasyon tutmadı');
    // ek soru
    let extra, extraAns, extraTxt, extraHint, extraExp;
    if (kind === 'urn') {
      extraAns = F(1).sub(frac(K.C(b, k), total));
      extraTxt = `${k} top çekildiğinde <b>en az bir ${T.A}</b> top gelme olasılığı nedir?`;
      extraHint = `Tümleyen: hiç ${T.A} yok = hepsi ${T.B}. P = 1 − ${Cn(b, k)}/${Cn(n, k)}.`;
      extraExp = `P(en az bir ${T.A}) = 1 − P(hepsi ${T.B}) = 1 − ${Cn(b, k)}/${Cn(n, k)} = 1 − ${K.C(b, k)}/${total} = <b>${pTxt(extraAns)}</b>.`;
      let c2 = 0; K.enumSubsets(n, k, (s) => { if (s.some((x) => x < a)) c2++; });
      if (!frac(c2, total).eq(extraAns)) throw new Error('equally-likely(hyper): ek soru enumerasyonu');
    } else {
      extraAns = frac(K.C(b, k) + K.C(a, 1) * K.C(b, k - 1), total);
      extraTxt = `Komitede <b>en çok 1 erkek</b> olma olasılığı nedir?`;
      extraHint = `0 erkek: ${Cn(b, k)}; 1 erkek: ${Cn(a, 1)}·${Cn(b, k - 1)}. Toplam ${Cn(n, k)} komite.`;
      extraExp = `P = [${Cn(b, k)} + ${Cn(a, 1)}·${Cn(b, k - 1)}]/${Cn(n, k)} = (${K.C(b, k)} + ${K.C(a, 1) * K.C(b, k - 1)})/${total} = <b>${pTxt(extraAns)}</b>.`;
      let c2 = 0; K.enumSubsets(n, k, (s) => { if (s.filter((x) => x < a).length <= 1) c2++; });
      if (!frac(c2, total).eq(extraAns)) throw new Error('equally-likely(hyper): ek soru enumerasyonu');
    }
    const pmf = hyperPmf(a, b, k);
    const bars = { type: 'bars', labels: pmf.map((x) => `${x.j} ${T.A}`), values: pmf.map((x) => x.p.toNumber()), highlight: [pmf.findIndex((x) => x.j === j)], decimals: 3, caption: `${T.A} sayısının dağılımı (${k} ${T.draw})` };
    const stmt = kind === 'urn'
      ? `<p>Bir torbada <b>${a}</b> beyaz ve <b>${b}</b> siyah top var. Torbadan <b>${k}</b> top rastgele (yerine koymadan) çekiliyor. Tam <b>${j}</b> topun beyaz (geri kalanın siyah) olma olasılığı nedir?${opts.notes ? ' <span class="muted">(H2 s.80–83)</span>' : ''}</p>`
      : `<p>${a} erkek ve ${b} kadından oluşan bir gruptan rastgele <b>${k}</b> kişilik bir komite seçiliyor. Komitenin tam <b>${j}</b> erkek ve ${k - j} kadından oluşma olasılığı nedir?${opts.notes ? ' <span class="muted">(H2 s.87–88)</span>' : ''}</p>`;
    const steps = [
      {
        kind: 'number',
        prompt: `Sonuçları <b>sırasız</b> ${k}’li alt kümeler olarak alalım (hepsi eşit olasılıklı). <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(total) }],
        hint: `${n} nesneden ${k} tanesi seçilir: ${Cn(n, k)}.`,
        explain: `|S| = ${Cn(n, k)} = <b>${fmtI(total)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `<b>|E|</b>: tam ${j} ${T.A}, ${k - j} ${T.B} içeren seçimlerin sayısı kaçtır?`,
        fields: [{ label: '|E|', answer: F(fav) }],
        hint: `${a} ${T.A} içinden ${j}, ${b} ${T.B} içinden ${k - j} seç; çarp (temel sayma prensibi).`,
        explain: `|E| = ${Cn(a, j)}·${Cn(b, k - j)} = ${K.C(a, j)}·${K.C(b, k - j)} = <b>${fmtI(fav)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Olasılık: <b>P(E)</b> = |E| / |S| nedir? ${probNote(p)}`,
        fields: [fld('P(E)', p)],
        hint: 'Eşit olasılıklı sonuçlar: P(E) = |E| / |S|.',
        explain: `P(E) = ${fmtI(fav)}/${fmtI(total)} = <b>${pTxt(p)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Aynı problemi <b>sıralı</b> ${T.draw} ile çöz: ${k} nesne sırayla çekilir. Sıralı sonuç sayısı <b>|S<sub>s</sub>|</b> = ${n}·${n - 1}···(${n - k + 1}) ve “${j} ${T.A} ${k - j} ${T.B}” içeren sıralı sonuç sayısı <b>|E<sub>s</sub>|</b> kaçtır? (${T.A} nesnelerin yerleri için ${Cn(k, j)} seçim var.) ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(ordTotal) }, { label: '|E<sub>s</sub>|', answer: F(ordFav) }],
        hint: `|E<sub>s</sub>| = ${Cn(k, j)} · P(${a}, ${j}) · P(${b}, ${k - j}), P(n, r) = n!/(n−r)!.`,
        explain: `|S<sub>s</sub>| = P(${n}, ${k}) = <b>${fmtI(ordTotal)}</b>; |E<sub>s</sub>| = ${Cn(k, j)}·P(${a}, ${j})·P(${b}, ${k - j}) = ${K.C(k, j)}·${K.P(a, j)}·${K.P(b, k - j)} = <b>${fmtI(ordFav)}</b>. Oran ${fmtI(ordFav)}/${fmtI(ordTotal)} = ${pTxt(p)}: iki yol aynı sonucu verir (pay ve payda <i>aynı</i> türde — ikisi de sıralı — sayılmalı).`,
      },
      {
        kind: 'number',
        prompt: extraTxt + ' ' + probNote(extraAns),
        fields: [fld('P', extraAns)],
        hint: extraHint,
        explain: extraExp,
        viz: bars,
      },
      mcq('Sıralı yaklaşımla bulunan olasılık sırasız yaklaşımdakinden nasıl farklıdır?', 'Aynıdır; yeter ki pay ve payda aynı örnek uzayda (ikisi de sıralı ya da ikisi de sırasız) sayılsın', ['Sıralı yaklaşımda olasılık daha büyük çıkar, çünkü sonuç sayısı daha fazladır', 'Pay sıralı, payda sırasız sayılırsa da aynı sonuç çıkar', 'Sıralı yaklaşım yalnız yerine koyarak çekilişte kullanılabilir'],
        `Her sırasız ${k}’lı alt küme tam ${k}! sıralı sonuca karşılık gelir; hem pay hem payda ${k}! ile çarpıldığı için oran değişmez. Karışık (pay sıralı, payda sırasız) kullanmak ise yanlış sonuç verir.`, {
          hint: 'Her sırasız alt küme kaç sıralı diziye karşılık gelir?',
        }),
    ];
    return {
      title: kind === 'urn' ? 'Torbadan top çekme (H2 s.80–83)' : 'Komite seçimi (H2 s.87–88)',
      statement: stmt + '<p class="muted">Çözümü <b>iki yolla</b> yapacağız: sırasız (kombinasyon) ve sıralı.</p>',
      viz: bars,
      steps,
      data: { kind, a, b, k, j, total, fav, p, ordTotal, ordFav, extra: extraAns },
      solution: `P = ${Cn(a, j)}·${Cn(b, k - j)}/${Cn(n, k)} = ${fmtI(fav)}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  function genDiceSum(rng, opts) {
    const s = opts.notes ? 7 : rng.int(3, 11);
    const ways = SPACE.filter(([i, j]) => i + j === s).length;
    if (ways !== 6 - Math.abs(s - 7)) throw new Error('equally-likely(dice): zar sayımı');
    const le = SPACE.filter(([i, j]) => i + j <= s).length;
    return { s, ways, le };
  }
  function buildDiceSum(rng, opts) {
    const { s, ways, le } = genDiceSum(rng, opts);
    const p = frac(ways, 36), pLe = frac(le, 36);
    const vEq = { type: 'dice', highlight: SPACE.filter(([i, j]) => i + j === s), caption: `toplam = ${s}` };
    const vLe = { type: 'dice', highlight: SPACE.filter(([i, j]) => i + j <= s), caption: `toplam ≤ ${s}` };
    const steps = [
      {
        kind: 'number',
        prompt: `Sıralı çiftler (i, j) eşit olasılıklıdır. <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(36) }],
        explain: '6 · 6 = <b>36</b> sıralı çift; her biri 1/36 olasılıklı.',
        viz: vEq,
      },
      {
        kind: 'number',
        prompt: `Toplamı <b>${s}</b> yapan sıralı çift sayısı kaçtır?`,
        fields: [{ label: '|E|', answer: F(ways) }],
        hint: `i + j = ${s} denklemini sağlayan (i, j), 1 ≤ i, j ≤ 6.`,
        explain: `${SPACE.filter(([i, j]) => i + j === s).map(([i, j]) => `(${i},${j})`).join(', ')} → <b>${ways}</b> çift.`,
        viz: vEq,
      },
      {
        kind: 'number',
        prompt: `P(toplam = ${s}) nedir? ${probNote(p)}`,
        fields: [fld(`P(toplam = ${s})`, p)],
        explain: `P = ${ways}/36 = <b>${pTxt(p)}</b>.`,
        viz: vEq,
      },
      mcq(`(3, 4) ve (4, 3) neden iki ayrı sonuç sayılır?`, 'Zarlar ayırt edilir: sıralı çiftlerin hepsi 1/36 olasılıklı; sırasız {3, 4} olayı ise 2/36 olasılıklıdır', ['Çünkü toplamları farklıdır', 'Sırasız {3, 4} da 1/36 olasılıklıdır, bu yüzden hepsi aynı sayılır', 'Yalnız çift olmayan sonuçlar ikiye bölünür'],
        'Eşit olasılık varsayımı sıralı çiftler (ayırt edilebilir zarlar) için geçerlidir; {3,4} gibi sırasız sonuçlar eşit olasılıklı değildir ({3,3} → 1/36, {3,4} → 2/36).', { hint: '36 sonucun hangi kümesi eşit olasılıklı?' }),
      {
        kind: 'number',
        prompt: `<b>P(toplam ≤ ${s})</b> nedir? ${probNote(pLe)}`,
        fields: [fld(`P(toplam ≤ ${s})`, pLe)],
        hint: `Toplamı 2, 3, …, ${s} olan çiftleri say (ya da tümleyeni: toplam > ${s}).`,
        explain: `Toplam ≤ ${s} olan çift sayısı = <b>${le}</b> (toplam ≥ ${s + 1} olanlar ${36 - le}) → P = ${le}/36 = <b>${pTxt(pLe)}</b>.`,
        viz: vLe,
      },
    ];
    return {
      title: opts.notes ? 'İki zar, toplam 7 (H2 s.78–79)' : 'İki zar toplamı',
      statement: `<p>İki adil zar atılıyor. Zarların toplamının <b>${s}</b> olma olasılığı nedir?${opts.notes ? ' <span class="muted">(H2 s.78–79)</span>' : ''}</p>`,
      viz: vEq,
      steps,
      data: { kind: 'dice', s, ways, p, le, pLe },
      solution: `P(toplam = ${s}) = ${ways}/36 = ${pTxt(p)}; P(toplam ≤ ${s}) = ${le}/36 = ${pTxt(pLe)}.`,
    };
  }

  // 2c kişi (c evli çift), k kişi rastgele: hiç evli çift yok
  function couplesEnum(c, k) {
    return cached(`cp${c},${k}`, () => {
      let all = 0, none = 0;
      K.enumSubsets(2 * c, k, (s) => {
        all++;
        const seen = new Set(s.map((x) => x >> 1));
        if (seen.size === k) none++;
      });
      return { all, none };
    });
  }
  function genCouples(rng, opts) {
    if (opts.notes) return { c: 10, k: 5 };
    for (let t = 0; t < 400; t++) {
      const c = rng.pick([4, 5, 6, 7, 8, 10]);
      const k = rng.int(2, Math.min(5, c));
      const p = frac(K.pow(2, k) * K.C(c, k), K.C(2 * c, k));
      if (p.gt(frac(19, 20)) || p.lt(frac(1, 10))) continue;
      return { c, k };
    }
    throw new Error('uygun evli çift örneği bulunamadı');
  }
  function buildCouples(rng, opts) {
    const { c, k } = genCouples(rng, opts);
    const n = 2 * c;
    const total = K.C(n, k), fav = K.pow(2, k) * K.C(c, k);
    const p = frac(fav, total);
    const ordTotal = K.P(n, k), ordFav = K.pow(2, k) * K.P(c, k);
    const en = couplesEnum(c, k);
    if (BigInt(en.all) !== total || BigInt(en.none) !== fav || !frac(ordFav, ordTotal).eq(p)) throw new Error('equally-likely(couples): doğrulama tutmadı');
    const pc = F(1).sub(p);
    const tbl = { type: 'matrix', caption: 'Sayım şeması', corner: '', colLabels: ['sayı'], rowLabels: [`Tüm seçimler ${Cn(n, k)}`, `Hangi ${k} çiftten seçilecek ${Cn(c, k)}`, `Her çiftten bir kişi 2<sup>${k}</sup>`, 'Uygun seçimler'], cells: [[fmtI(total)], [fmtI(K.C(c, k))], [fmtI(K.pow(2, k))], [fmtI(fav)]], cls: [[''], [''], [''], ['hl']] };
    const steps = [
      {
        kind: 'number',
        prompt: `${n} kişiden ${k} kişi sırasız seçilir (eşit olasılıklı). <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(total) }],
        explain: `|S| = ${Cn(n, k)} = <b>${fmtI(total)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `<b>Hiçbir evli çift</b> seçilmemesi (N olayı) için uygun seçim sayısı <b>|N|</b> kaçtır? (Önce hangi ${k} çiftten kişi seçileceğine, sonra her çiftten hangi kişinin seçileceğine karar ver.)`,
        fields: [{ label: '|N|', answer: F(fav) }],
        hint: `${Cn(c, k)} · 2<sup>${k}</sup>.`,
        explain: `Önce ${c} çiftten ${k}’sini seç: ${Cn(c, k)} = ${K.C(c, k)}; her seçilen çiftten 2 kişiden biri: 2<sup>${k}</sup> = ${K.pow(2, k)}. |N| = <b>${fmtI(fav)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `<b>P(N)</b> = 2<sup>${k}</sup>·${Cn(c, k)} / ${Cn(n, k)} nedir? ${probNote(p)}`,
        fields: [fld('P(N)', p)],
        explain: `P(N) = ${fmtI(fav)}/${fmtI(total)} = <b>${pTxt(p)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `Aynı olasılığı <b>sıralı</b> seçimle bul: ${k} kişi sırayla seçilir. |S<sub>s</sub>| = P(${n}, ${k}) ve |N<sub>s</sub>| = 2<sup>${k}</sup>·P(${c}, ${k}) kaçtır? ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(ordTotal) }, { label: '|N<sub>s</sub>|', answer: F(ordFav) }],
        hint: 'P(n, r) = n(n−1)···(n−r+1).',
        explain: `|S<sub>s</sub>| = <b>${fmtI(ordTotal)}</b>, |N<sub>s</sub>| = ${K.pow(2, k)}·${K.P(c, k)} = <b>${fmtI(ordFav)}</b>; oran ${pTxt(p)} — sırasız yolla aynı (H2 s.84–86).`,
      },
      {
        kind: 'number',
        prompt: `Seçilen ${k} kişi içinde <b>en az bir evli çift</b> bulunma olasılığı nedir? ${probNote(pc)}`,
        fields: [fld('P(en az bir çift)', pc)],
        hint: 'P(N<sup>c</sup>) = 1 − P(N).',
        explain: `P(N<sup>c</sup>) = 1 − ${pTxt(p)} = <b>${pTxt(pc)}</b>.`,
        viz: tbl,
      },
    ];
    return {
      title: opts.notes ? '10 evli çift, 5 kişi (H2 s.84–86)' : `${c} evli çiftten ${k} kişi`,
      statement: `<p>${c} evli çiftten oluşan ${n} kişilik bir gruptan rastgele <b>${k}</b> kişi seçiliyor. Seçilenler arasında <b>hiçbir evli çift olmaması</b> (hepsi birbirinden “ilişkisiz”) olasılığı nedir?${opts.notes ? ' <span class="muted">(H2 s.84–86; notlarda cevap 2<sup>5</sup>·C(10,5)/C(20,5))</span>' : ''}</p>`,
      viz: tbl,
      steps,
      data: { kind: 'couples', c, k, total, fav, p, ordTotal, ordFav, pc },
      solution: `P(N) = 2<sup>${k}</sup>·${Cn(c, k)}/${Cn(n, k)} = ${fmtI(fav)}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  PT.registerDrill({
    id: 'equally-likely',
    topic: '2.3',
    title: 'Eşit olasılıklı örnek uzaylar',
    description: 'P(E) = |E|/|S|: torbadan top çekme, komite seçimi, iki zar toplamı, evli çiftlerden k kişi. Her problemi sırasız (kombinasyon) ve sıralı yaklaşımla çöz.',
    options: [
      kindOpt([{ value: 'urn', label: 'Torba' }, { value: 'committee', label: 'Komite' }, { value: 'dice', label: 'İki zar' }, { value: 'couples', label: 'Evli çiftler' }]),
      { key: 'notes', label: 'Ders notundaki örneği kullan (torba 6B5S, komite 6E9K, 10 çift, zar=7)', type: 'checkbox', default: false },
    ],
    genHyper,
    genDiceSum,
    genCouples,
    NOTES: { urn: HYPER_NOTES[0], committee: HYPER_NOTES[1], couples: { c: 10, k: 5 }, dice: { s: 7 } },
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['urn', 'committee', 'dice', 'couples']);
      if (kind === 'urn' || kind === 'committee') return buildHyper(rng, opts, kind);
      return kind === 'dice' ? buildDiceSum(rng, opts) : buildCouples(rng, opts);
    },
  });

  // ====================================================================================================================
  // 4) birthday-matching  (2.3)
  // ====================================================================================================================
  function genBirthday(rng, opts) {
    if (opts.notes) return { D: 365, n: 23 };
    for (let t = 0; t < 500; t++) {
      const D = rng.pick([10, 12, 15, 20, 24, 30, 365, 365]);
      const n = D === 365 ? rng.int(3, 12) : rng.int(3, Math.min(10, D - 1));
      let p = F(1);
      for (let i = 0; i < n; i++) p = p.mul(frac(D - i, D));
      if (p.lt(frac(3, 100)) || p.gt(frac(199, 200))) continue;
      return { D, n };
    }
    throw new Error('uygun doğum günü örneği bulunamadı');
  }
  function birthdayNone(D, n) {
    const closed = frac(K.P(D, n), K.pow(D, n));
    let seq = F(1);
    for (let i = 0; i < n; i++) seq = seq.mul(frac(D - i, D));
    if (!closed.eq(seq)) throw new Error('birthday: iki yol tutmadı');
    if (Math.pow(D, n) <= 30000) { // enumerasyon
      let all = 0, good = 0;
      const tot = Math.pow(D, n);
      for (let x = 0; x < tot; x++) {
        let y = x; const seen = new Set();
        for (let i = 0; i < n; i++) { seen.add(y % D); y = Math.floor(y / D); }
        all++; if (seen.size === n) good++;
      }
      if (!frac(good, all).eq(closed)) throw new Error('birthday: enumerasyon tutmadı');
    }
    return closed;
  }
  function derangements(N) {
    return cached(`der${N}`, () => {
      let c = 0;
      K.enumPerms(Array.from({ length: N }, (_, i) => i), (p) => { if (p.every((v, i) => v !== i)) c++; });
      return c;
    });
  }
  function hatP(N) {
    let s = F(0);
    for (let i = 0; i <= N; i++) s = s.add(frac(i % 2 ? -1 : 1, bigF(i)));
    return s;
  }
  function genHats(rng, opts) {
    return { N: opts.notes ? 5 : rng.int(3, 7) };
  }

  function buildBirthday(rng, opts) {
    const { D, n } = genBirthday(rng, opts);
    const pNone = birthdayNone(D, n);
    const pMatch = F(1).sub(pNone);
    const total = K.pow(D, n), fav = K.P(D, n);
    const askCounts = total <= 1000000000n;
    // n50 = P(eşleşme) ≥ 1/2 olan en küçük n; pp = P(hepsi farklı | n50), prev = P(hepsi farklı | n50 − 1)
    let n50 = 1, pp = F(1), prev = F(1);
    while (true) { prev = pp; pp = pp.mul(frac(D - n50 + 1, D)); if (F(1).sub(pp).ge(frac(1, 2))) break; n50++; if (n50 > D + 1) throw new Error('birthday: n50'); }
    const cap = Math.min(D, Math.max(n, n50) + 3, 30);
    const labels = [], vals = [];
    let q = F(1);
    for (let m = 1; m <= cap; m++) { q = q.mul(frac(D - m + 1, D)); if (m >= 2) { labels.push(String(m)); vals.push(F(1).sub(q).toNumber()); } }
    const hl = [];
    labels.forEach((l, i) => { if (+l === n || +l === n50) hl.push(i); });
    const bars = { type: 'bars', labels, values: vals, highlight: hl, decimals: 2, yLabel: 'P(en az bir eşleşme)', caption: `${D} gün, n kişi: eşleşme olasılığı (vurgulu: n = ${n} ve P ≥ ½ olan en küçük n)` };
    const prodTxt = n <= 5 ? Array.from({ length: n }, (_, i) => `${D - i}`).join(' · ') : `${D} · ${D - 1} ··· ${D - n + 1}`;
    const pTwo = frac(1, D);
    const steps = [];
    if (askCounts) {
      steps.push({
        kind: 'number',
        prompt: `Her kişinin doğum günü ${D} günden biridir; ${n} kişinin doğum günlerinin sıralı listesi eşit olasılıklı bir sonuçtur. Sonuç uzayı <b>|S|</b> ve “hepsi farklı” olayının <b>|E|</b> büyüklüğü kaçtır? ${intNote}`,
        fields: [{ label: '|S|', answer: F(total) }, { label: '|E|', answer: F(fav) }],
        hint: `|S| = ${D}<sup>${n}</sup>; |E| = ${D}·${D - 1}···${D - n + 1} (kişiler sırayla farklı günler seçer).`,
        explain: `|S| = ${D}<sup>${n}</sup> = <b>${fmtI(total)}</b>; |E| = ${prodTxt} = P(${D}, ${n}) = <b>${fmtI(fav)}</b>.`,
        viz: bars,
      });
    } else {
      steps.push({
        kind: 'info',
        prompt: `${n} kişi, ${D} gün: |S| = ${D}<sup>${n}</sup> ≈ ${bigSci(total)} ve “hepsi farklı” olayının büyüklüğü |E| = ${D}·${D - 1}···${D - n + 1} ≈ ${bigSci(fav)}. Sayılar çok büyük olduğundan doğrudan olasılığı hesaplayacağız (H2 s.92–93: (365)(364)···(365−n+1)/(365)<sup>n</sup>).`,
        viz: bars,
      });
    }
    steps.push(
      {
        kind: 'number',
        prompt: `<b>Hiçbir iki kişinin doğum günü aynı olmama</b> olasılığı nedir? ${probNote(pNone)}`,
        fields: [fld('P(hepsi farklı)', pNone)],
        hint: `P = ${D}·${D - 1}···${D - n + 1} / ${D}<sup>${n}</sup>.`,
        explain: `P(hepsi farklı) = ${prodTxt} / ${D}<sup>${n}</sup> = <b>${pTxt(pNone)}</b>. (Çarpım biçimi ∏<sub>i=0</sub><sup>${n - 1}</sup> (1 − i/${D}) aynı değeri verir.)`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `En az iki kişinin doğum gününün <b>aynı</b> olma olasılığı nedir? ${probNote(pMatch)}`,
        fields: [fld('P(eşleşme)', pMatch)],
        hint: 'Tümleyen: 1 − P(hepsi farklı).',
        explain: `P(en az bir eşleşme) = 1 − P(hepsi farklı) = 1 − ${approx(pNone)} = <b>${pTxt(pMatch)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Küçük bir kontrol: yalnız <b>n = 2</b> kişi olsaydı (${D} gün) doğum günlerinin aynı olma olasılığı nedir? ${probNote(pTwo)}`,
        fields: [fld('P(n = 2)', pTwo)],
        hint: 'Formül: 1 − D(D−1)/D² = 1/D.',
        explain: `1 − ${D}·${D - 1}/${D}<sup>2</sup> = 1 − ${D - 1}/${D} = <b>${pTxt(pTwo)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Eşleşme olasılığı <b>en az ½</b> olsun istiyoruz. En küçük kaç kişi (n) gerekir? (n arttıkça P(eşleşme) artar.) ${intNote}`,
        fields: [{ label: 'n', answer: F(n50) }],
        hint: `n = 2, 3, … için P(hepsi farklı) = ∏(1 − i/${D}) değerlerini azalarak ½’nin altına inene kadar hesapla.`,
        explain: `n = ${n50 - 1} için P(eşleşme) = ${approx(F(1).sub(prev))} &lt; ½; n = ${n50} için P(eşleşme) = ${approx(F(1).sub(pp))} ≥ ½. Yanıt <b>${n50}</b>${D === 365 ? ' (ünlü “23 kişi” sonucu: sezgiden çok daha küçük)' : ''}.`,
        viz: bars,
      },
    );
    return {
      title: opts.notes ? `Doğum günü problemi (H2 s.92–93, n = ${n})` : `Doğum günü problemi (${D} gün, ${n} kişi)`,
      statement: `<p>Bir odada <b>${n}</b> kişi var. Yılın <b>${D}</b> günü eşit olasılıklıdır ${D === 365 ? '(29 Şubat yok sayılır)' : '(küçük bir “yıl”)'}. Hiçbir iki kişinin doğum günü aynı değilse bu olayın olasılığı nedir?${opts.notes ? ' <span class="muted">(H2 s.92–93: genel formül (365)(364)···(365−n+1)/(365)<sup>n</sup>; n = 23 sayısal örneği notlarda yok)</span>' : ''}</p>
        <p class="muted">Sıralı sonuç uzayı: her kişinin doğum günü (D<sup>n</sup> eşit olasılıklı sonuç).</p>`,
      viz: bars,
      steps,
      data: { kind: 'birthday', D, n, pNone, pMatch, n50 },
      solution: `P(hepsi farklı) = ${prodTxt}/${D}<sup>${n}</sup> = ${pTxt(pNone)}; P(eşleşme) = ${pTxt(pMatch)}.`,
    };
  }

  function buildHats(rng, opts) {
    const { N } = genHats(rng, opts);
    const pNone = hatP(N);
    const dN = derangements(N);
    const nf = bigF(N);
    // yol 1: Σ(−1)^k/k!; yol 2: fixed-point-free permütasyonların sayımı
    if (!frac(dN, nf).eq(pNone)) throw new Error('hats: enumerasyon tutmadı');
    // P(birleşim) = Σ_{k=1}^N (−1)^{k+1}/k!
    let pu = F(0);
    for (let k = 1; k <= N; k++) pu = pu.add(frac(k % 2 ? 1 : -1, bigF(k)));
    if (!pu.add(pNone).eq(F(1))) throw new Error('hats: birleşim');
    const kk = rng.int(2, 3);
    const p2 = frac(bigF(N - kk), nf); // P(E_i1…E_ik) = (N−k)!/N!
    const sk = frac(K.C(N, kk) * bigF(N - kk), nf); // = 1/k!
    if (!sk.eq(frac(1, bigF(kk)))) throw new Error('hats: Σ P(E…E) ≠ 1/k!');
    const bv = [], bl = [];
    for (let m = 2; m <= 8; m++) { bl.push(`N=${m}`); bv.push(hatP(m).toNumber()); }
    const bars = { type: 'bars', labels: bl, values: bv, highlight: [N - 2], decimals: 4, yLabel: 'P(kimse kendi şapkasını almaz)', caption: 'N arttıkça olasılık 1/e ≈ 0.3679’a hızla yaklaşır' };
    const termsTxt = Array.from({ length: N + 1 }, (_, i) => (i === 0 ? '1' : `${i % 2 ? '−' : '+'} 1/${i}!`)).join(' ');
    const steps = [
      {
        kind: 'number',
        prompt: `${N} adam şapkalarını ortaya atıp rastgele birer şapka alıyor. Sonuç, i. adamın aldığı şapkanın numarası olan ${N}’li vektör ise <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(nf) }],
        hint: `${N} şapkanın ${N} adama dağılımları = permütasyonlar.`,
        explain: `|S| = ${N}! = <b>${fmtI(nf)}</b> (hepsi eşit olasılıklı).`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `E<sub>i</sub> = “i. adam kendi şapkasını alır”. Belirli ${kk} adamın hepsinin kendi şapkasını alma olasılığı <b>P(E<sub>i1</sub>···E<sub>i${kk}</sub>)</b> = (N − ${kk})!/N! nedir? ${probNote(p2)}`,
        fields: [fld(`P(E<sub>i1</sub>···E<sub>i${kk}</sub>)`, p2)],
        hint: `Kalan ${N - kk} adam ${N - kk} şapkayı (${N - kk})! farklı biçimde alabilir.`,
        explain: `Uygun sonuç sayısı (${N} − ${kk})! = ${fmtI(bigF(N - kk))}; P = ${fmtI(bigF(N - kk))}/${fmtI(nf)} = <b>${pTxt(p2)}</b> (H2 s.96: P(E<sub>i1</sub>···E<sub>in</sub>) = (N−n)!/N!).`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Bu türden ${kk}’li kesişimlerin olasılıklarını <b>tüm ${Cn(N, kk)} seçim</b> üzerinden topla: Σ<sub>i1&lt;···&lt;i${kk}</sub> P(E<sub>i1</sub>···E<sub>i${kk}</sub>) nedir? ${probNote(sk)}`,
        fields: [fld('toplam', sk)],
        hint: `${Cn(N, kk)} terim var, her biri (N−${kk})!/N!.`,
        explain: `${Cn(N, kk)}·(${N - kk})!/${N}! = <b>${pFr(sk)}</b> = 1/${kk}! (N’den bağımsız!) (H2 s.97).`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Inclusion–exclusion ile <b>en az bir adamın kendi şapkasını alma</b> olasılığı P(∪E<sub>i</sub>) = 1 − 1/2! + 1/3! − ··· + (−1)<sup>N+1</sup>/N! nedir (N = ${N})? ${probNote(pu)}`,
        fields: [fld('P(∪E<sub>i</sub>)', pu)],
        hint: `Terimleri tam kesirle topla: ${Array.from({ length: N }, (_, i) => `${i % 2 ? '−' : '+'} 1/${i + 1}!`).join(' ')}.`,
        explain: `Σ<sub>k=1</sub><sup>${N}</sup> (−1)<sup>k+1</sup>/k! = ${Array.from({ length: N }, (_, i) => `${i % 2 ? '−' : '+'} 1/${i + 1}!`).join(' ').replace(/^\+ /, '')} = <b>${pTxt(pu)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `<b>Kimsenin kendi şapkasını almama</b> olasılığı nedir? ${probNote(pNone)}`,
        fields: [fld('P(hiç eşleşme yok)', pNone)],
        hint: '1 − P(∪E<sub>i</sub>) = Σ<sub>k=0</sub><sup>N</sup> (−1)<sup>k</sup>/k!.',
        explain: `P = 1 − P(∪E<sub>i</sub>) = 1 − ${pFr(pu)} = <b>${pTxt(pNone)}</b>. Doğrudan formül: ${termsTxt}.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Kimsenin kendi şapkasını almadığı <b>permütasyon sayısı</b> (derangement) D<sub>${N}</sub> = N!·P kaçtır? ${intNote}`,
        fields: [{ label: `D<sub>${N}</sub>`, answer: F(dN) }],
        hint: 'D<sub>N</sub> = N! × P(hiç eşleşme yok).',
        explain: `D<sub>${N}</sub> = ${N}!·${pFr(pNone)} = ${fmtI(nf)}·${pFr(pNone)} = <b>${dN}</b>. (${fmtI(nf)} permütasyonun hepsi tek tek taranınca da sabit noktasız olanlar ${dN} tanedir.)`,
        viz: bars,
      },
      mcq('N büyüdükçe “kimse kendi şapkasını almaz” olasılığı neye yaklaşır?', '1/e ≈ 0.3679', ['0’a (adam sayısı arttıkça eşleşme kaçınılmaz olur)', '1/2’ye', '1’e (eşleşme giderek nadirleşir)'],
        'Σ(−1)<sup>k</sup>/k! = e<sup>−1</sup>’in Taylor serisinin kısmi toplamıdır; N = 5 için bile 0.3667. Olasılık N’ye hemen hemen bağlı değildir.', { hint: 'e<sup>x</sup> = Σ x<sup>k</sup>/k! serisinde x = −1.' }),
    ];
    return {
      title: opts.notes ? `Şapka (matching) problemi (H2 s.94–97, N = ${N})` : `Şapka (matching) problemi · N = ${N}`,
      statement: `<p><b>${N}</b> adam şapkalarını odanın ortasına atıyor; şapkalar karıştırılıp her adam rastgele birini alıyor. <b>Hiç kimsenin kendi şapkasını almama</b> olasılığı nedir?${opts.notes ? ' <span class="muted">(H2 s.94–97; N = 5 sayısal örneği notlarda yok)</span>' : ''}</p>
        <p class="muted">Genel sonuç: Σ<sub>i=0</sub><sup>N</sup> (−1)<sup>i</sup>/i!. Çözümü inclusion–exclusion ile kuruyoruz.</p>`,
      viz: bars,
      steps,
      data: { kind: 'hats', N, pNone, pu, dN, nf: nf, kk, p2, sk },
      solution: `P(kimse kendi şapkasını almaz) = ${termsTxt} = ${pTxt(pNone)}; D<sub>${N}</sub> = ${dN}.`,
    };
  }

  PT.registerDrill({
    id: 'birthday-matching',
    topic: '2.3',
    title: 'Doğum günü ve şapka (matching) problemleri',
    description: 'n kişide hiç ortak doğum günü olmaması D(D−1)···(D−n+1)/D<sup>n</sup> (tam kesir) ve N şapka problemi Σ(−1)<sup>k</sup>/k!. Sonuçlar enumerasyonla doğrulanır.',
    options: [
      kindOpt([{ value: 'birthday', label: 'Doğum günü' }, { value: 'hats', label: 'Şapka' }]),
      { key: 'notes', label: 'Ders notundaki genel formülü kullan (doğum günü n = 23 · şapka N = 5)', type: 'checkbox', default: false },
    ],
    genBirthday,
    birthdayNone,
    genHats,
    hatP,
    derangements,
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['birthday', 'hats']);
      return kind === 'birthday' ? buildBirthday(rng, opts) : buildHats(rng, opts);
    },
  });

  // ====================================================================================================================
  // 5) classic-prob  (2.4)
  // ====================================================================================================================
  // ---- kaleler
  function rookDP(n) { // n×n tahtada n karşılıklı-saldırmayan kale yerleştirme sayısı (satır-satır DP; “satır başına ≤ 1, sütun başına ≤ 1”)
    const memoDP = new Map();
    const pc = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
    const rec = (r, mask) => {
      if (r === n) return pc(mask) === n ? 1 : 0;
      const key = r * 4096 + mask;
      if (memoDP.has(key)) return memoDP.get(key);
      let t = rec(r + 1, mask);
      for (let c = 0; c < n; c++) if (!((mask >> c) & 1)) t += rec(r + 1, mask | (1 << c));
      memoDP.set(key, t);
      return t;
    };
    return rec(0, 0);
  }
  function rookBrute(n) { // tüm C(n², n) yerleşimi tara
    return cached(`rook${n}`, () => {
      let good = 0, total = 0;
      K.enumSubsets(n * n, n, (s) => {
        total++;
        let rm = 0, cm = 0, ok = true;
        for (const x of s) {
          const r = 1 << Math.floor(x / n), c = 1 << (x % n);
          if ((rm & r) || (cm & c)) { ok = false; break; }
          rm |= r; cm |= c;
        }
        if (ok) good++;
      });
      return { good, total };
    });
  }
  function genRooks(rng, opts) {
    const n = opts.notes ? 8 : rng.int(3, 5);
    const total = K.C(n * n, n), good = bigF(n);
    if (BigInt(rookDP(n)) !== good) throw new Error('rooks: DP tutmadı');
    const ordTotal = K.P(n * n, n), ordGood = bigF(n) ** 2n;
    if (!frac(ordGood, ordTotal).eq(frac(good, total))) throw new Error('rooks: sıralı yol tutmadı');
    if (n <= 5) {
      const b = rookBrute(n);
      if (BigInt(b.total) !== total || BigInt(b.good) !== good) throw new Error('rooks: enumerasyon tutmadı');
    }
    return { n, total, good, ordTotal, ordGood, p: frac(good, total) };
  }
  function buildRooks(rng, opts) {
    const r = genRooks(rng, opts);
    const { n, total, good, ordTotal, ordGood, p } = r;
    const perm = rng.shuffle(Array.from({ length: n }, (_, i) => i));
    const board = {
      type: 'matrix',
      caption: `${n}×${n} tahta: birbirini almayan bir yerleşim (her satır ve sütunda tek kale)`,
      corner: '',
      colLabels: Array.from({ length: n }, (_, i) => i + 1),
      rowLabels: Array.from({ length: n }, (_, i) => i + 1),
      cells: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (perm[i] === j ? '♖' : ''))),
      cls: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (perm[i] === j ? 'hl' : ''))),
    };
    const steps = [
      {
        kind: 'number',
        prompt: `${n} kale ${n}×${n} tahtada ${n * n} kareden <b>${n} farklı kareye</b> rastgele yerleştiriliyor (her ${n}’li kare kümesi eşit olasılıklı). <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(total) }],
        hint: `${n * n} kareden ${n} tanesi seçilir.`,
        explain: `|S| = ${Cn(n * n, n)} = <b>${fmtI(total)}</b>.`,
        viz: board,
      },
      {
        kind: 'number',
        prompt: `Hiçbir kale diğerini alamıyorsa <b>her satırda ve her sütunda tam bir kale</b> vardır. Bu tür yerleşimlerin sayısı <b>|E|</b> kaçtır? (1. satırdaki kale için ${n} sütun, 2. satır için kalan ${n - 1}, …)`,
        fields: [{ label: '|E|', answer: F(good) }],
        hint: `${n}·${n - 1}···2·1.`,
        explain: `Satır satır sütun seçimi: ${Array.from({ length: n }, (_, i) => n - i).join('·')} = ${n}! = <b>${fmtI(good)}</b> (permütasyon matrisleri). ${n <= 5 ? `Tüm ${fmtI(total)} yerleşim taranınca da ${fmtI(good)} uygun çıkar.` : 'Satır-satır DP ile sayınca da aynı çıkar.'}`,
        viz: board,
      },
      {
        kind: 'number',
        prompt: `<b>P(E)</b> = |E| / |S| nedir? ${probNote(p)}`,
        fields: [fld('P(E)', p)],
        hint: `${n}! / ${Cn(n * n, n)}.`,
        explain: `P(E) = ${fmtI(good)}/${fmtI(total)} = <b>${pTxt(p)}</b>${n === 8 ? ' (satranç tahtasında 8 kale: yaklaşık 9.1·10<sup>−6</sup>, yani neredeyse imkânsız)' : ''}.`,
        viz: board,
      },
    ];
    if (n <= 5) {
      steps.push({
        kind: 'number',
        prompt: `Aynı olasılığı <b>sıralı</b> yerleştirmeyle bul: kaleler sırayla farklı karelere konur. |S<sub>s</sub>| = P(${n * n}, ${n}) ve uygun sıralı yerleşimler |E<sub>s</sub>| = ${n * n}·${(n - 1) * (n - 1)}···1 = (${n}!)<sup>2</sup> kaçtır? ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(ordTotal) }, { label: '|E<sub>s</sub>|', answer: F(ordGood) }],
        hint: 'İlk kale: n² kare; ikinci kale: aynı satır/sütun hariç (n−1)² kare; …',
        explain: `|S<sub>s</sub>| = ${fmtI(ordTotal)}; |E<sub>s</sub>| = ${Array.from({ length: n }, (_, i) => `${n - i}<sup>2</sup>`).join('·')} = ${fmtI(ordGood)}; oran ${pTxt(p)} (aynı).`,
      });
    } else {
      steps.push({
        kind: 'info',
        prompt: `Sıralı yoldan: P = (8·8)(7·7)···(1·1) / (64·63···57) = (8!)<sup>2</sup>/P(64, 8) = ${fmtI(ordGood)}/${fmtI(ordTotal)} = ${pTxt(p)} — sırasız sonuçla aynı (Ross, Example 5i).`,
      });
    }
    steps.push(mcq(`Genel olarak n kale n×n tahtada, hiçbiri diğerini alamama olasılığı hangisidir?`, `n! / C(n<sup>2</sup>, n)`, [`(n!)<sup>2</sup> / C(n<sup>2</sup>, n)`, `n! / n<sup>n</sup>`, `n<sup>n</sup> / C(n<sup>2</sup>, n)`],
      `Uygun yerleşimler n! (permütasyon matrisleri), tüm yerleşimler C(n², n). n = ${n} için ${n}!/${Cn(n * n, n)} = ${pTxt(p)}.`, { hint: 'Pay: satır başına bir sütun seçimi; payda: n² kareden n kare.' }));
    return {
      title: opts.notes ? 'Satranç tahtasında 8 kale (Example 6, H2 s.103)' : `${n} kale, ${n}×${n} tahta`,
      statement: `<p>${n} kale (hazır taş) ${n}×${n}'lik tahtaya rastgele yerleştiriliyor. Hiçbirinin diğerini <b>alamama</b> olasılığı nedir? (Hiçbir satır ya da sütunda birden fazla kale olmaması.)${opts.notes ? ' <span class="muted">(Example 6: 8 kale, satranç tahtası; çözüm notlarda yok, standart Ross çözümü)</span>' : ''}</p>`,
      viz: board,
      steps,
      data: { kind: 'rooks', n, total, good, p },
      solution: `P = ${n}!/${Cn(n * n, n)} = ${fmtI(good)}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  // ---- iskambil (blackjack ve benzeri)
  const DECK = [];
  for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) DECK.push({ r, s });
  // rank 0 = As, 9..12 = 10, J, Q, K (10 değerli)
  const CARDV = [
    { id: 'bj', desc: 'biri <b>as</b>, diğeri <b>10 değerli</b> kart (10, J, Q, K) — blackjack', f: (x, y) => (x.r === 0 && y.r >= 9) || (y.r === 0 && x.r >= 9), fav: 64n, form: '4·16', formN: 4n * 16n },
    { id: 'aceking', desc: 'biri <b>as</b>, diğeri <b>papaz (K)</b>', f: (x, y) => (x.r === 0 && y.r === 12) || (y.r === 0 && x.r === 12), fav: 16n, form: '4·4', formN: 16n },
    { id: 'pair', desc: 'iki kart <b>aynı değerde</b> (aynı sayı/figür)', f: (x, y) => x.r === y.r, fav: 78n, form: `13·${Cn(4, 2)}`, formN: 13n * K.C(4, 2) },
    { id: 'suited', desc: 'iki kart <b>aynı takımdan</b>', f: (x, y) => x.s === y.s, fav: 312n, form: `4·${Cn(13, 2)}`, formN: 4n * K.C(13, 2) },
    { id: 'twoaces', desc: 'iki kart da <b>as</b>', f: (x, y) => x.r === 0 && y.r === 0, fav: 6n, form: Cn(4, 2), formN: K.C(4, 2) },
    { id: 'faces', desc: 'iki kart da <b>figür</b> (J, Q, K)', f: (x, y) => x.r >= 10 && y.r >= 10, fav: 66n, form: Cn(12, 2), formN: K.C(12, 2) },
    { id: 'oneace', desc: '<b>en az biri as</b>', f: (x, y) => x.r === 0 || y.r === 0, fav: 198n, form: `${Cn(52, 2)} − ${Cn(48, 2)}`, formN: K.C(52, 2) - K.C(48, 2) },
  ];
  function cardCount(v) {
    return cached(`card${v.id}`, () => {
      let all = 0n, good = 0n;
      for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) { all++; if (v.f(DECK[i], DECK[j])) good++; }
      return { all, good };
    });
  }
  function genCards(rng, opts) {
    const v = opts.notes ? CARDV[0] : rng.pick(CARDV);
    const e = cardCount(v);
    if (e.all !== K.C(52, 2) || e.good !== v.fav || v.formN !== v.fav) throw new Error('cards: enumerasyon/formül tutmadı');
    const p = frac(v.fav, K.C(52, 2));
    const ordP = frac(2n * v.fav, 52n * 51n);
    if (!p.eq(ordP)) throw new Error('cards: sıralı yol tutmadı');
    return { v, p, total: K.C(52, 2), fav: v.fav };
  }
  function buildCards(rng, opts) {
    const { v, p, total, fav } = genCards(rng, opts);
    const tbl = { type: 'matrix', caption: 'Sayım', corner: '', colLabels: ['sayı'], rowLabels: ['Tüm kart çiftleri C(52, 2)', 'Uygun çiftler', 'Sıralı: tüm 52·51', 'Sıralı: uygun (2 × uygun)'], cells: [[fmtI(total)], [fmtI(fav)], [fmtI(52n * 51n)], [fmtI(2n * fav)]], cls: [[''], ['hl'], [''], ['hl']] };
    const wrongRatio = frac(2n * fav, total);
    const steps = [
      {
        kind: 'number',
        prompt: `Desteden (52 kart) 2 kart sırasız seçilir (eşit olasılıklı). <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(total) }],
        explain: `|S| = ${Cn(52, 2)} = 52·51/2 = <b>${fmtI(total)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `Olay: ${v.desc}. Uygun (sırasız) kart çifti sayısı <b>|E|</b> kaçtır?`,
        fields: [{ label: '|E|', answer: F(fav) }],
        hint: v.id === 'bj' ? 'Bir as (4 seçenek) ve bir 10 değerli kart (16 seçenek).' : `Formül: ${v.form}.`,
        explain: `|E| = ${v.form} = <b>${fav}</b>${v.id === 'bj' ? ' (4 as × 16 on değerli: 10, J, Q, K’nın her takımdan 4’ü)' : ''}. Tüm ${fmtI(total)} çift doğrudan taranınca da ${fav} uygun çift çıkar.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `<b>P(E)</b> nedir? ${probNote(p)}`,
        fields: [fld('P(E)', p)],
        hint: '|E| / |S|, sadeleştir.',
        explain: `P(E) = ${fav}/${fmtI(total)} = <b>${pTxt(p)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `Aynı olasılığı <b>sıralı</b> iki kartla bul: |S<sub>s</sub>| = 52·51 ve |E<sub>s</sub>| (uygun sıralı çiftler; her sırasız çift iki sırada gelebilir) kaçtır? ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(52n * 51n) }, { label: '|E<sub>s</sub>|', answer: F(2n * fav) }],
        hint: v.id === 'bj' ? 'İlk kart as, ikinci 10 değerli: 4·16; ters sıra: 16·4. Toplam 2·4·16.' : '|E<sub>s</sub>| = 2·|E|.',
        explain: `|S<sub>s</sub>| = <b>2652</b>, |E<sub>s</sub>| = 2·${fav} = <b>${2n * fav}</b>; oran ${2n * fav}/2652 = ${pTxt(p)} (aynı).`,
        viz: tbl,
      },
      mcq(`“${2n * fav}/${fmtI(total)} = ${pTxt(wrongRatio)}” hesabı neden yanlıştır?`, `Pay sıralı (${2n * fav}), payda sırasız (${fmtI(total)}) sayılmış; aynı örnek uzayda sayılmalı: ${2n * fav}/2652 ya da ${fav}/${fmtI(total)}`, [`Pay çok büyük olduğu için olasılık 1’i geçebilir; asıl hata payın payda ile karşılaştırılmasındadır`, `Sırasız payda C(52, 2) bu tür sorularda kullanılamaz; payda her zaman 52·51 olmak zorundadır`, `Hata yoktur: sıralı bir pay ile sırasız bir payda her zaman birlikte kullanılabilir`],
        `Olasılık = (uygun sonuçlar)/(tüm sonuçlar), ikisi de <i>aynı</i> örnek uzayda sayılmalı: ya sırasız ${fav}/${fmtI(total)} ya sıralı ${2n * fav}/2652. Karışık kullanım sonucu iki kat şişirir.`, { hint: 'Pay ve payda aynı türde (sıralı/sırasız) olmalı.' }),
    ];
    return {
      title: v.id === 'bj' ? 'Blackjack (Example 7, H2 s.104)' : 'İki kart çekme',
      statement: `<p>Standart 52 kartlık desteden <b>2 kart</b> rastgele seçiliyor. ${v.id === 'bj' ? 'Bunların <b>blackjack</b> oluşturma olasılığı nedir? (Biri as, diğeri 10, J, Q ya da K.)' : `Olay: ${v.desc}. Olasılığı nedir?`}${opts.notes ? ' <span class="muted">(Example 7: çözüm notlarda yok, standart çözüm)</span>' : ''}</p>`,
      viz: tbl,
      steps,
      data: { kind: 'cards', id: v.id, total, fav, p },
      solution: `P = ${v.form}/${Cn(52, 2)} = ${fav}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  // ---- ayakkabılar
  function shoeHist(c, m) {
    return cached(`shoe${c},${m}`, () => {
      const hist = new Array(Math.floor(m / 2) + 1).fill(0);
      const cnt = new Array(c).fill(0);
      const rec = (start, left, pairs) => {
        if (left === 0) { hist[pairs]++; return; }
        for (let x = start; x <= 2 * c - left; x++) {
          const q = x >> 1;
          cnt[q]++;
          rec(x + 1, left - 1, pairs + (cnt[q] === 2 ? 1 : 0));
          cnt[q]--;
        }
      };
      rec(0, m, 0);
      return hist;
    });
  }
  function genShoes(rng, opts) {
    for (let t = 0; t < 500; t++) {
      const c = opts.notes ? 10 : rng.pick([4, 5, 6, 7, 8, 10]);
      const m = opts.notes ? 8 : rng.int(3, Math.min(c, 8));
      if (K.C(2 * c, m) > 130000n) continue;
      const total = K.C(2 * c, m);
      const none = K.C(c, m) * K.pow(2, m);
      const one = BigInt(c) * K.C(c - 1, m - 2) * K.pow(2, m - 2);
      const h = shoeHist(c, m);
      if (BigInt(h.reduce((a, b) => a + b, 0)) !== total || BigInt(h[0]) !== none || BigInt(h[1]) !== one) throw new Error('shoes: enumerasyon tutmadı');
      const pa = frac(none, total), pb = frac(one, total);
      if (!opts.notes && (pa.lt(frac(1, 50)) || pa.gt(frac(9, 10)) || pb.lt(frac(1, 50)) || pb.gt(frac(9, 10)))) continue;
      return { c, m, total, none, one, pa, pb, hist: h };
    }
    throw new Error('uygun ayakkabı örneği bulunamadı');
  }
  function buildShoes(rng, opts) {
    const g = genShoes(rng, opts);
    const { c, m, total, none, one, pa, pb, hist } = g;
    const pAtLeast = F(1).sub(pa);
    const bars = { type: 'bars', labels: hist.map((_, i) => `${i} çift`), values: hist.map((x) => Number(x) / Number(total)), highlight: [0, 1], decimals: 3, caption: `${m} ayakkabıda tam çift sayısı (vurgulu: 0 ve 1)` };
    const steps = [
      {
        kind: 'number',
        prompt: `${c} çift (${2 * c}) ayakkabıdan ${m} tanesi rastgele seçiliyor (sırasız, eşit olasılıklı). <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(total) }],
        explain: `|S| = ${Cn(2 * c, m)} = <b>${fmtI(total)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `(a) <b>Hiç tam çift olmaması</b> için uygun seçim sayısı kaçtır? (${m} farklı çiftten birer ayakkabı.)`,
        fields: [{ label: '|E<sub>0</sub>|', answer: F(none) }],
        hint: `${c} çiftten ${m}’ini seç, her seçilen çiftte iki ayakkabıdan birini al: ${Cn(c, m)}·2<sup>${m}</sup>.`,
        explain: `|E<sub>0</sub>| = ${Cn(c, m)}·2<sup>${m}</sup> = ${K.C(c, m)}·${K.pow(2, m)} = <b>${fmtI(none)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `<b>P(hiç tam çift yok)</b> nedir? ${probNote(pa)}`,
        fields: [fld('P(a)', pa)],
        explain: `${fmtI(none)}/${fmtI(total)} = <b>${pTxt(pa)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `(b) <b>Tam olarak 1 tam çift</b> olması için uygun seçim sayısı kaçtır? (Önce hangi çiftin tam geleceğini seç; kalan ${m - 2} ayakkabı kalan ${c - 1} çiftten, hepsi farklı çiftlerden.)`,
        fields: [{ label: '|E<sub>1</sub>|', answer: F(one) }],
        hint: `${c}·${Cn(c - 1, m - 2)}·2<sup>${m - 2}</sup>.`,
        explain: `|E<sub>1</sub>| = ${Cn(c, 1)}·${Cn(c - 1, m - 2)}·2<sup>${m - 2}</sup> = ${c}·${K.C(c - 1, m - 2)}·${K.pow(2, m - 2)} = <b>${fmtI(one)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `<b>P(tam 1 çift)</b> nedir? ${probNote(pb)}`,
        fields: [fld('P(b)', pb)],
        explain: `${fmtI(one)}/${fmtI(total)} = <b>${pTxt(pb)}</b>. (Tüm ${fmtI(total)} seçim taranınca tam çift sayısı dağılımı grafikte.)`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `<b>En az bir tam çift</b> bulunma olasılığı nedir? ${probNote(pAtLeast)}`,
        fields: [fld('P(en az 1 çift)', pAtLeast)],
        hint: '1 − P(hiç tam çift yok).',
        explain: `1 − ${pTxt(pa)} = <b>${pTxt(pAtLeast)}</b>.`,
        viz: bars,
      },
    ];
    return {
      title: opts.notes ? `${c} çift ayakkabı, ${m} ayakkabı (Example 12, H2 s.109)` : `${c} çift ayakkabıdan ${m} ayakkabı`,
      statement: `<p>Bir dolapta ${c} çift ayakkabı var. Rastgele <b>${m}</b> ayakkabı seçiliyorsa (a) <b>hiç tam çift</b> olmaması, (b) <b>tam 1 tam çift</b> olması olasılıkları nedir?${opts.notes ? ' <span class="muted">(Example 12: çözüm notlarda yok, standart çözüm)</span>' : ''}</p>`,
      viz: bars,
      steps,
      data: { kind: 'shoes', c, m, total, none, one, pa, pb, hist },
      solution: `(a) ${Cn(c, m)}·2<sup>${m}</sup>/${Cn(2 * c, m)} = ${pTxt(pa)}; (b) ${c}·${Cn(c - 1, m - 2)}·2<sup>${m - 2}</sup>/${Cn(2 * c, m)} = ${pTxt(pb)}.`,
    };
  }

  // ---- i. sırada kız
  function girlEnum(b, g) {
    return cached(`girl${b},${g}`, () => {
      const n = b + g;
      const by = new Array(n).fill(0); // by[i] = i. konumda kız olan dizilişler
      let two = 0, all = 0;
      K.enumPerms(Array.from({ length: n }, (_, i) => i), (p) => {
        all++;
        for (let i = 0; i < n; i++) if (p[i] < g) by[i]++;
        if (p[0] < g && p[1] < g) two++;
      });
      return { all, by, two };
    });
  }
  function genGirl(rng, opts) {
    for (let t = 0; t < 400; t++) {
      const b = rng.int(2, 5), g = rng.int(2, 5);
      if (b + g > 7) continue;
      const n = b + g;
      const i = rng.int(1, n);
      const e = girlEnum(b, g);
      const p = frac(g, n);
      if (e.all !== Number(bigF(n)) || !e.by.every((x) => frac(x, e.all).eq(p))) throw new Error('girl: enumerasyon tutmadı');
      const pTwo = frac(g * (g - 1), n * (n - 1));
      if (!frac(e.two, e.all).eq(pTwo)) throw new Error('girl: iki kız enumerasyonu');
      const posAlt = frac(K.C(n - 1, g - 1), K.C(n, g)); // yol 2: kızların konum kümesi
      if (!posAlt.eq(p)) throw new Error('girl: konum yolu tutmadı');
      return { b, g, n, i, p, pTwo };
    }
    throw new Error('uygun kız/erkek örneği bulunamadı');
  }
  function buildGirl(rng, opts) {
    const { b, g, n, i, p, pTwo } = genGirl(rng, opts);
    const cells = [Array.from({ length: n }, (_, k) => (k + 1 === i ? '?' : '·'))];
    const row = { type: 'matrix', caption: `${n} konum (soldan sağa); ${i}. konum işaretli`, corner: '', colLabels: Array.from({ length: n }, (_, k) => k + 1), cells, cls: [Array.from({ length: n }, (_, k) => (k + 1 === i ? 'hl' : ''))] };
    const steps = [
      {
        kind: 'number',
        prompt: `${b} erkek ve ${g} kız bir sıraya rastgele dizilir; ${n}! dizilişin hepsi eşit olasılıklıdır. <b>|S|</b> kaçtır?`,
        fields: [{ label: '|S|', answer: F(bigF(n)) }],
        explain: `|S| = ${n}! = <b>${fmtI(bigF(n))}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `${i}. konumda <b>kız</b> olan dizilişlerin sayısı |E| kaçtır? (${i}. konuma bir kız seç, kalan ${n - 1} kişiyi diz.)`,
        fields: [{ label: '|E|', answer: F(BigInt(g) * bigF(n - 1)) }],
        hint: `${g}·${n - 1}!.`,
        explain: `|E| = ${g}·${n - 1}! = ${g}·${fmtI(bigF(n - 1))} = <b>${fmtI(BigInt(g) * bigF(n - 1))}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `<b>P(${i}. konumdaki kişi kız)</b> nedir? ${probNote(p)}`,
        fields: [fld('P', p)],
        hint: `${g}·${n - 1}! / ${n}!.`,
        explain: `P = ${g}·${n - 1}!/${n}! = ${g}/${n} = <b>${pTxt(p)}</b>. Bu değer i’ye bağlı değildir (Example 10: g/(b+g)).`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `İkinci yol: yalnız kızların <b>konum kümesi</b>ne bak. ${n} konumdan kızlara ${g} konum seçilir: |S'| = ${Cn(n, g)}; ${i}. konumun kızlar arasında olduğu seçimler |E'| = ${Cn(n - 1, g - 1)}. |S'| ve |E'| kaçtır? ${intNote}`,
        fields: [{ label: "|S'|", answer: F(K.C(n, g)) }, { label: "|E'|", answer: F(K.C(n - 1, g - 1)) }],
        hint: `${i}. konumu kızlara ayır, kalan ${g - 1} kız konumu ${n - 1} konumdan seçilir.`,
        explain: `|S'| = ${Cn(n, g)} = <b>${K.C(n, g)}</b>, |E'| = ${Cn(n - 1, g - 1)} = <b>${K.C(n - 1, g - 1)}</b>; oran ${pTxt(p)} — aynı sonuç.`,
        viz: row,
      },
      mcq(`P(${i}. konumdaki kişi kız) = g/(b+g) neden ${i}’den bağımsızdır?`, 'Simetri: her kişi her konumda eşit sayıda dizilişte bulunur; belirli bir konumdaki kişi (b+g) kişiden eşit olasılıkla biridir, g tanesi kız', [`i arttıkça önceki konumlarda kızlar tükendiği için, sıranın ilerisindeki konumlarda kız olasılığı giderek azalır`, `Yalnızca 1. konum için g/(b+g) doğrudur; sonraki konumlarda önceki kişi çıkarıldığı için (g−1)/(b+g−1) olur`, `i tek olduğunda g/(b+g) bulunur, çift olduğunda kız ve erkek sayıları değiştiği için sonuç farklı çıkar`],
        'Kimin hangi konumda olduğunu bilmeden bakıldığında, her konum aynı rolde: i. konumdaki kişi tüm kişiler arasında eşit olasılıklıdır. (Öncekilerin kim olduğu bilinseydi durum değişirdi; burada bilinmiyor.)', { hint: 'Hiçbir konum diğerinden ayırt edilmiyor.' }),
      {
        kind: 'number',
        prompt: `<b>İlk iki konumdaki ikisi de kız</b> olma olasılığı nedir? ${probNote(pTwo)}`,
        fields: [fld('P', pTwo)],
        hint: `Sıralı: ${g}·${g - 1}·${n - 2}! / ${n}!.`,
        explain: `Uygun dizilişler: ${g}·${g - 1}·${n - 2}!; P = ${g}·${g - 1}/(${n}·${n - 1}) = <b>${pTxt(pTwo)}</b> (tüm ${fmtI(bigF(n))} dizilişin taranması da aynı).`,
        viz: row,
      },
    ];
    return {
      title: 'Sırada kız olma olasılığı (Example 10, H2 s.107)',
      statement: `<p>${b} erkek ve ${g} kızdan oluşan bir grup rastgele sıraya diziliyor (her biri eşit olasılıklı ${n}! dizilişten biri). <b>${i}. konumdaki</b> kişinin kız olma olasılığı nedir?${opts.notes ? ' <span class="muted">(Example 10: sayısal b, g değerleri rastgele)</span>' : ''}</p>`,
      viz: row,
      steps,
      data: { kind: 'girl', b, g, n, i, p, pTwo },
      solution: `P = ${g}/${n} = ${pTxt(p)} (her i için aynı: g/(b+g)).`,
    };
  }

  // ---- evli çiftler yan yana
  function rowEnum(c) {
    return cached(`row${c}`, () => {
      const n = 2 * c;
      let good = 0, all = 0;
      K.enumPerms(Array.from({ length: n }, (_, i) => i), (p) => {
        all++;
        let ok = true;
        for (let k = 0; k + 1 < n; k++) if ((p[k] >> 1) === (p[k + 1] >> 1)) { ok = false; break; }
        if (ok) good++;
      });
      return { good, all };
    });
  }
  function genRowCouples(rng, opts) {
    const c = opts.notes ? 4 : rng.int(3, 4);
    const n = 2 * c;
    const terms = [];
    let good = 0n;
    for (let k = 0; k <= c; k++) {
      const t = K.C(c, k) * K.pow(2, k) * bigF(n - k);
      terms.push(t);
      good += k % 2 ? -t : t;
    }
    const e = rowEnum(c);
    if (BigInt(e.all) !== bigF(n) || BigInt(e.good) !== good) throw new Error('row-couples: enumerasyon tutmadı');
    return { c, n, terms, good, p: frac(good, bigF(n)) };
  }
  function buildRowCouples(rng, opts) {
    const { c, n, terms, good, p } = genRowCouples(rng, opts);
    const nf = bigF(n);
    const arr = rng.shuffle(Array.from({ length: n }, (_, i) => i));
    const lab = (x) => `${x & 1 ? 'K' : 'E'}${(x >> 1) + 1}`;
    const adj = arr.map((x, k) => (k + 1 < n && (arr[k + 1] >> 1) === (x >> 1)) || (k > 0 && (arr[k - 1] >> 1) === (x >> 1)));
    const row = { type: 'matrix', caption: `Örnek dizilim (E = koca, K = karısı; kırmızı = bitişik çift)`, corner: '', colLabels: arr.map((_, k) => k + 1), cells: [arr.map(lab)], cls: [adj.map((a) => (a ? 'm' : ''))] };
    const atLeast = good === nf ? 0n : nf - good;
    const pAt = F(1).sub(p);
    const sumTerms = terms.slice(1).reduce((s, t, i) => ((i + 1) % 2 ? s + t : s - t), 0n);
    if (sumTerms !== atLeast) throw new Error('row-couples: IE toplamı');
    const steps = [
      {
        kind: 'number',
        prompt: `${c} evli çift (${n} kişi) bir sıraya rastgele diziliyor. <b>|S|</b> = ${n}! kaçtır?`,
        fields: [{ label: '|S|', answer: F(nf) }],
        explain: `|S| = ${n}! = <b>${fmtI(nf)}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `A<sub>i</sub> = “i. çift yan yana oturur”. N<sub>k</sub> = Σ |belirli k çiftin hepsi yan yana| (tüm ${c} çift arasından k seçilerek). Her bitişik çifti tek blok say (blok içinde 2 sıralama): N<sub>k</sub> = ${Cn(c, 'k')}·2<sup>k</sup>·(${n} − k)!. ${Array.from({ length: c }, (_, i) => `N<sub>${i + 1}</sub>`).join(', ')} değerlerini yaz. ${intNote}`,
        fields: terms.slice(1).map((t, i) => ({ label: `N<sub>${i + 1}</sub>`, answer: F(t) })),
        hint: `k çifti bloklaştırınca ${n} − k nesne kalır: (${n} − k)! dizilim, her blokta 2 yön: 2<sup>k</sup>; k çifti ${c}’den seçme: C(${c}, k).`,
        explain: terms.slice(1).map((t, i) => `N<sub>${i + 1}</sub> = ${Cn(c, i + 1)}·2<sup>${i + 1}</sup>·${n - i - 1}! = <b>${fmtI(t)}</b>`).join('<br>'),
        viz: row,
      },
      {
        kind: 'number',
        prompt: `En az bir çiftin yan yana oturduğu dizilişlerin sayısı |A<sub>1</sub> ∪ ··· ∪ A<sub>${c}</sub>| = N<sub>1</sub> − N<sub>2</sub> + N<sub>3</sub> − ··· (inclusion–exclusion) kaçtır? ${intNote}`,
        fields: [{ label: '|∪A<sub>i</sub>|', answer: F(atLeast) }],
        hint: 'İşaretler değişir: +N₁ − N₂ + N₃ − …',
        explain: `${terms.slice(1).map((t, i) => `${i % 2 ? '−' : ''}${fmtI(t)}`).join(' + ').replace(/\+ −/g, '− ')} = <b>${fmtI(atLeast)}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `<b>Hiçbir kocanın karısının yanında oturmama</b> olasılığı nedir? ${probNote(p)}`,
        fields: [fld('P', p)],
        hint: '1 − |∪A<sub>i</sub>|/n!.',
        explain: `P = (${fmtI(nf)} − ${fmtI(atLeast)})/${fmtI(nf)} = ${fmtI(good)}/${fmtI(nf)} = <b>${pTxt(p)}</b>. (Tüm ${fmtI(nf)} dizilişi tek tek taramak da ${fmtI(good)} uygun dizilişi verir.)`,
        viz: row,
      },
      mcq(`“i. çift yan yana” olayı için |A<sub>i</sub>| neden 2·(${n} − 1)! olur?`, `Çifti tek blok sayarız (${n} − 1 nesne → (${n} − 1)! dizilim) ve blok içinde koca-karı ya da karı-koca olmak üzere 2 sıralama vardır`, [`Çift yan yana oturduğunda kalan ${n - 2} kişinin dizilişi sabitlenir ve yalnızca blok içindeki 2 sıralama sayılır`, `Yan yana olmak ek bir kısıt koymadığı için ${n}! diziliminin hepsi sayılır ve ek çarpan gerekmez`, `Çifti blok sayınca blok dışında ${n - 2} kişi kalır, dolayısıyla (${n} − 2)! dizilim vardır ve ek çarpan yoktur`],
        `Blok = 1 nesne → toplam ${n} − 1 nesne, (${n} − 1)! sıralama; blok içinde iki kişi 2! = 2 şekilde dizilir. Dolayısıyla |A<sub>i</sub>| = 2·(${n} − 1)!.`, { hint: 'Yan yana duran iki kişiyi tek nesne say.' }),
    ];
    return {
      title: opts.notes ? '4 evli çift sırada (Example 13, H3 s.28)' : `${c} evli çift sırada`,
      statement: `<p>${c} evli çift bir sıraya rastgele diziliyor (${n}! dizilişin hepsi eşit olasılıklı). <b>Hiçbir kocanın karısının yanında oturmama</b> olasılığı nedir?${opts.notes ? ' <span class="muted">(Example 13: çözüm notlarda yok, inclusion–exclusion ile standart çözüm)</span>' : ''}</p>`,
      viz: row,
      steps,
      data: { kind: 'row-couples', c, n, terms, good, p, atLeast },
      solution: `P = Σ<sub>k=0</sub><sup>${c}</sup> (−1)<sup>k</sup>${Cn(c, 'k')}·2<sup>k</sup>(${n}−k)!/${n}! = ${fmtI(good)}/${fmtI(nf)} = ${pTxt(p)}.`,
    };
  }

  PT.registerDrill({
    id: 'classic-prob',
    topic: '2.4',
    title: 'Klasik olasılık problemleri (Ross)',
    description: 'Kaleler (n!/C(n²,n)), blackjack ve iki kart çekme, ayakkabılar (hiç çift yok / tam 1 çift), sırada kız olma olasılığı, sırada evli çiftler. Her problem formül ve enumerasyonla doğrulanır.',
    options: [
      kindOpt([{ value: 'rooks', label: 'Kaleler' }, { value: 'cards', label: 'Blackjack / iskambil' }, { value: 'shoes', label: 'Ayakkabılar' }, { value: 'girl', label: 'Sırada kız' }, { value: 'row', label: 'Evli çiftler sırada' }]),
      { key: 'notes', label: 'Ders notundaki örneği kullan (Example 6, 7, 12, 13)', type: 'checkbox', default: false },
    ],
    genRooks,
    genCards,
    genShoes,
    genGirl,
    genRowCouples,
    rookDP,
    rookBrute,
    NOTES: { rooks: { n: 8 }, cards: { id: 'bj', p: frac(32, 663) }, shoes: { c: 10, m: 8 }, row: { c: 4, p: frac(12, 35) } },
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['rooks', 'cards', 'shoes', 'girl', 'row'], ['rooks', 'cards', 'shoes', 'row']);
      switch (kind) {
        case 'rooks': return buildRooks(rng, opts);
        case 'cards': return buildCards(rng, opts);
        case 'shoes': return buildShoes(rng, opts);
        case 'girl': return buildGirl(rng, opts);
        default: return buildRowCouples(rng, opts);
      }
    },
  });
})();
