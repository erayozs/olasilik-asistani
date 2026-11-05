/* Konu 1.5–1.7 · İleri sayma: multinomial, tamsayı çözümleri, sıralama kısıtları, kafes yolları.
   Ders notu: 1.5 H1 s.77–87; H2 s.1–4 · 1.6 H1 s.88–97, s.106; H2 s.5–14, s.40 · 1.7 H1 s.98–106; H2 s.24–41.

   Drill'ler (id/topic ns.js ile birebir):
   1) multinomial   (1.5)  etiketli gruplara bölme  n!/(n1!…nr!)            [notlar: otel odaları 210, polis 2520]
                           etiketsiz eşit gruplar   (n!/(s!)^k)/k!           [notlar: 252 → 126]
                           eşleştirme (2m)!/(2^m m!) ve kazananlı ilk tur (2m)!/m!  [notlar: 8 oyuncu → 105, 1680]
   2) int-solutions (1.6)  x1+…+xr=n: negatif olmayan C(n+r−1,r−1), pozitif C(n−1,r−1), alt sınırlar (n'den Σai çıkar),
                           "en çok" (kayıp değişken) C(n+r,r); yıldız-çubuk görseli   [notlar: x1+x2=3 → 4; yatırımcı 1771 / 10626;
                           karatahta 165 / 35; çok terimli açılımda terim sayısı]
   3) seating       (1.7)  g erkek + b kadın sırada: (a) n!  (b) 2·g!·b!  (c) (b+1)!·g!  (d) {2,1,0}·g!·b!   [notlar: 3E3K 720/72/144/72]
                           evli çiftler: (a) C(N,k)·2^k  (b) C(N,j)·C(N−j,j) (k=2j)  [H2 s.41'de yalnız soru var; çözüm "notlarda yok"]
   4) lattice-paths (1.7)  A→B: C(c+r,c); P'den geçen: C(px+py,px)·C(c−px+r−py, c−px); geçmeyen = toplam − geçen   [notlar: 35, 18]

   Kalite kapıları: rejection sampling (≤400 deneme sonra throw) · sayılar küçük/okunaklı · her cevap İKİ bağımsız yoldan:
     multinomial: kapalı formül ≡ harf-dizisi DP'si ≡ ardışık binom çarpımı / "en küçük eleman" sayımı / (2m−1)!! çarpımı
     int-solutions: C(·,·) ≡ değişken-değişken DP (alt sınır / ≤ dahil)
     seating (sıra): kapalı formül ≡ tüm n! permütasyonun enumerasyonu (n ≤ 8) ; (çiftler) ≡ tüm k-alt kümelerin enumerasyonu
     lattice: C(·,·) ≡ kafes DP'si (engelli düğümlü DP ile "geçmeyen")
   Olasılık YOK; bağımsızlık (Independent Events) kullanılmaz. Math.random yok — yalnızca verilen rng.

   Test için dışarı açılanlar (PT.drills[id] üzerinde):
     multinomial: NOTES, build(spec), gen(rng), calc(spec), brute(spec)
     int-solutions: NOTES, build(spec), gen(rng), closed(r,n,lo,atMost), dp(r,n,lo,atMost), brute(r,n,lo,atMost)
     seating: NOTES, build(spec), gen(rng,opts), rowCalc(g,b,T), rowEnum(g,b), coupleCalc(N,j), coupleEnum(N,j)
     lattice-paths: NOTES, build(spec), gen(rng), calc(spec), dpPaths(cols,rows,blocked), brute(spec)
   Her number adımında `key` ('res' = nihai sonuç, 'mid' = ara değer) ve exercise.data.results (string dizisi) vardır. */
(function () {
  const PT = window.PT;
  const K = PT.comb;
  const sub = (t) => `<sub>${t}</sub>`;
  const sup = (t) => `<sup>${t}</sup>`;
  const fm = (x) => K.fmt(x);
  const fa = (n) => K.fact(n);
  const sumA = (a) => a.reduce((x, y) => x + y, 0);
  const NUM = (x) => (typeof x === 'bigint' ? x : BigInt(x));

  // Tek doğru seçenekli choice: yanlışlar arasında doğruyla AYNI sayısal değeri olanlar (val) ve 0 değerliler elenir.
  function mkOptions(rng, correct, wrongs, want) {
    want = want || 3;
    const seen = new Set([correct.html]);
    const ok = [];
    for (const w of wrongs) {
      if (w.val !== undefined && (w.val === correct.val || w.val === 0n)) continue;
      if (seen.has(w.html)) continue;
      seen.add(w.html);
      ok.push(w);
    }
    if (ok.length < 2) throw new Error('yeterli çeldirici yok');
    const pick = rng.shuffle(ok).slice(0, want);
    return [{ html: correct.html, correct: true }].concat(pick.map((w) => ({ html: w.html, correct: false })));
  }
  const NS = (prompt, fields, explain, extra) => Object.assign({ kind: 'number', prompt, fields, explain }, extra || {});
  const CS = (prompt, options, explain, extra) => Object.assign({ kind: 'choice', prompt, options, explain }, extra || {});
  const model = (h) => `<div class="model">${h}</div>`;
  const srcNote = (s) => (s ? `<p class="note">Ders notu: ${s}</p>` : '');
  const resMatrix = (caption, corner, rowLabels, colLabels, cells, hlRows) => ({
    type: 'matrix', caption, corner, rowLabels, colLabels, cells,
    cls: hlRows ? cells.map((row, i) => row.map(() => (hlRows.includes(i) ? 'hl' : ''))) : undefined,
  });

  // ====================================================================================================
  // 1) multinomial · 1.5
  // ====================================================================================================
  const M_CTX = [
    { noun: 'öğrenci', names: ['A projesi', 'B projesi', 'C projesi', 'D projesi'] },
    { noun: 'memur', names: ['sokak devriyesi', 'karakolda tam gün', 'yedek', 'trafik'] },
    { noun: 'teknisyen', names: ['1. vardiya', '2. vardiya', '3. vardiya', '4. vardiya'] },
    { noun: 'yolcu', names: ['1. araç', '2. araç', '3. araç', '4. araç'] },
  ];
  const MNOTES = [
    {
      kind: 'labeled', n: 7, ks: [3, 2, 2], names: ['Üçlü oda', 'İkili oda 1', 'İkili oda 2'], src: 'H1 s.80',
      stmt: '<p>7 yüksek lisans öğrencisi bir konferans sırasında 1 üçlü ve 2 ikili otel odasına yerleştirilecek. Kaç farklı yerleştirme yapılabilir? <span class="muted">(Odalar birbirinden ayırt edilir.)</span></p>',
    },
    {
      kind: 'labeled', n: 10, ks: [5, 2, 3], names: ['Sokak devriyesi', 'Karakolda tam gün', 'Karakolda yedek'], src: 'H1 s.81',
      stmt: '<p>Küçük bir şehrin polis teşkilatında 10 memur var. Politika: 5 memur sokakta devriye gezer, 2 memur karakolda tam gün çalışır, 3 memur karakolda yedekte bekler. 10 memurun bu 3 gruba kaç farklı bölünmesi mümkündür?</p>',
    },
    {
      kind: 'unlabeled', n: 10, k: 2, s: 5, src: 'H1 s.82–83',
      stmt: '<p>(a) On çocuk 5’er kişilik bir A takımına ve bir B takımına ayrılacak; A takımı bir ligde, B takımı başka bir ligde oynayacak. Kaç farklı bölüşüm mümkündür?</p><p>(b) Basketbol oynamak için oyun alanındaki 10 çocuk 5’er kişilik iki takıma ayrılıyor (A/B etiketi yok). Kaç farklı bölüşüm mümkündür?</p>',
    },
    { kind: 'pairing', m: 4, src: 'H1 s.84–87; H2 s.1–4' },
  ];

  // --- bağımsız ikinci yollar
  function wordsDP(ks) { // ks[i] kopya i harfi içeren, uzunluğu n olan dizilerin sayısı (= kişi→grup atamaları)
    const memo = new Map();
    const f = (c) => {
      const key = c.join(',');
      if (memo.has(key)) return memo.get(key);
      if (sumA(c) === 0) return 1n;
      let s = 0n;
      for (let i = 0; i < c.length; i++) if (c[i] > 0) { c[i]--; s += f(c); c[i]++; }
      memo.set(key, s);
      return s;
    };
    return f(ks.slice());
  }
  const smallestPath = (n, s, k) => { // "en küçük kalan eleman hangi gruptaysa o grubu seç"
    let r = 1n;
    for (let j = 0; j < k; j++) r *= K.C(n - j * s - 1, s - 1);
    return r;
  };
  const oddProduct = (m) => { let r = 1n; for (let i = 1; i <= m; i++) r *= BigInt(2 * i - 1); return r; };

  function mCalc(spec) {
    if (spec.kind === 'labeled') {
      const t = K.multinomial(spec.n, spec.ks);
      if (t !== wordsDP(spec.ks)) throw new Error('multinomial: DP uyuşmuyor');
      return { total: t, results: [t] };
    }
    if (spec.kind === 'unlabeled') {
      const L = K.multinomial(spec.n, new Array(spec.k).fill(spec.s));
      const U = L / fa(spec.k);
      if (L % fa(spec.k) !== 0n || U !== smallestPath(spec.n, spec.s, spec.k)) throw new Error('etiketsiz bölme: ikinci yol uyuşmuyor');
      return { L, U, results: [L, U] };
    }
    const m = spec.m;
    const ordered = K.multinomial(2 * m, new Array(m).fill(2));
    const pairs = ordered / fa(m);
    const round1 = pairs * (1n << BigInt(m));
    if (pairs !== oddProduct(m) || round1 !== K.C(2 * m, m) * fa(m)) throw new Error('eşleştirme: ikinci yol uyuşmuyor');
    return { ordered, pairs, round1, results: [pairs, round1] };
  }
  // yalnızca test için: saf enumerasyon
  function mBrute(spec) {
    if (spec.kind === 'labeled') {
      const { n, ks } = spec;
      const r = ks.length;
      const cnt = new Array(r).fill(0);
      let out = 0;
      (function rec(i) {
        if (i === n) { if (cnt.every((c, g) => c === ks[g])) out++; return; }
        for (let g = 0; g < r; g++) { if (cnt[g] >= ks[g]) continue; cnt[g]++; rec(i + 1); cnt[g]--; }
      })(0);
      return [BigInt(out)];
    }
    if (spec.kind === 'unlabeled') {
      const { n, k, s } = spec;
      const cnt = new Array(k).fill(0);
      let lab = 0, unl = 0;
      (function rec(i, used) { // used = şu ana kadar açılan grup sayısı (restricted growth → etiketsiz bölüntü)
        if (i === n) { if (cnt.every((c) => c === s)) unl++; return; }
        for (let g = 0; g < Math.min(k, used + 1); g++) { if (cnt[g] >= s) continue; cnt[g]++; rec(i + 1, Math.max(used, g + 1)); cnt[g]--; }
      })(0, 0);
      const c2 = new Array(k).fill(0);
      (function rec(i) {
        if (i === n) { lab++; return; }
        for (let g = 0; g < k; g++) { if (c2[g] >= s) continue; c2[g]++; rec(i + 1); c2[g]--; }
      })(0);
      return [BigInt(lab), BigInt(unl)];
    }
    const m = spec.m;
    let pairs = 0;
    (function rec(left) {
      if (!left.length) { pairs++; return; }
      for (let j = 1; j < left.length; j++) rec(left.filter((_, t) => t !== 0 && t !== j));
    })(Array.from({ length: 2 * m }, (_, i) => i));
    return [BigInt(pairs), BigInt(pairs) * (1n << BigInt(m))];
  }

  function groupsRows(names, ks, seq, shown) {
    return {
      type: 'matrix', caption: 'Gruplar sırayla doldurulur', corner: 'Grup', rowLabels: names,
      colLabels: ['Boyut', 'Seçim sayısı', 'Kalan kişi'],
      cells: ks.map((k, i) => [k, i < shown ? `C(${seq[i].rem}, ${k}) = ${seq[i].c}` : '?', i < shown ? seq[i].rem - k : '?']),
    };
  }

  function buildLabeled(spec, rng) {
    const { n, ks } = spec;
    const r = ks.length;
    const names = spec.names;
    const t = mCalc(spec).total;
    let rem = n, prod = 1n;
    const seq = ks.map((k) => { const c = K.C(rem, k); const o = { rem, k, c }; prod *= c; rem -= k; return o; });
    if (prod !== t) throw new Error('ardışık binom çarpımı uyuşmuyor');
    const den = ks.map((k) => `${k}!`).join('·');
    const ctx = spec.noun ? spec.noun : 'kişi';
    const stmt = spec.stmt || `<p><b>${n}</b> ${ctx}, ${r} farklı gruba bölünecek: ${names.map((nm, i) => `${nm}: <b>${ks[i]}</b> kişi`).join(', ')}. Gruplar birbirinden ayırt edilebilir (etiketli) ve herkes tam bir gruba girer. Kaç farklı bölüşüm mümkündür?</p>`;
    const steps = [];
    steps.push(CS(
      '<b>Kurulum.</b> Gruplar etiketli ve boyutları belli. Hangi ifade bölüşüm sayısını verir?',
      mkOptions(rng,
        { html: `${n}!/(${den})`, val: t },
        [
          { html: `${n}!`, val: fa(n) },
          { html: `C(${n}, ${ks[0]})`, val: K.C(n, ks[0]) },
          { html: `${r}${sup(n)}`, val: BigInt(r) ** BigInt(n) },
          { html: `${n}!·${den}`, val: fa(n) * ks.reduce((a, k) => a * fa(k), 1n) },
        ]),
      `Multinomial katsayı: n kişiyi n${sub('1')}, …, n${sub('r')} boyutlu <b>etiketli</b> gruplara ayıran bölüşüm sayısı n!/(n${sub('1')}!·…·n${sub('r')}!). Burada ${n}!/(${den}).`,
      { hint: 'Ya grupları sırayla seç (C(kalan, boyut) çarpımı) ya da n! sıralamayı grup içi sıralara böl.', viz: groupsRows(names, ks, seq, 0) },
    ));
    const fields = seq.slice(0, r - 1).map((o, i) => ({ label: `${names[i]}: C(${o.rem}, ${o.k})`, answer: o.c }));
    steps.push(NS(
      `<b>Ardışık seçim.</b> Grupları sırayla doldur: önce ilk grup için ${n} kişiden ${ks[0]} kişi, sonra kalanlardan ikinci grup, … Son grup kalan kişilerden oluşur (1 yol). Her adımdaki seçim sayısını yaz.`,
      fields,
      seq.slice(0, r - 1).map((o, i) => `${names[i]}: C(${o.rem}, ${o.k}) = <b>${fm(o.c)}</b>`).join('<br>') + `<br>Son grup: C(${seq[r - 1].rem}, ${seq[r - 1].k}) = 1.`,
      { hint: 'C(n, k) = n!/(k!(n−k)!). Seçimden sonra kalan kişi sayısı = n − k.', key: 'mid', viz: groupsRows(names, ks, seq, r) },
    ));
    steps.push(NS(
      '<b>Sonuç.</b> Temel sayma ilkesi: seçim sayılarını çarp (eşdeğeri n!/(n<sub>1</sub>!·…·n<sub>r</sub>!)). Kaç farklı bölüşüm var?',
      [{ label: 'Bölüşüm sayısı', answer: t }],
      `${seq.map((o) => fm(o.c)).join(' × ')} = <b>${fm(t)}</b>. Aynı sonuç ${n}!/(${den}) = ${fm(fa(n))}/${fm(ks.reduce((a, k) => a * fa(k), 1n))} ile bulunur.`,
      { hint: `${n}! = ${fm(fa(n))}`, key: 'res', viz: { type: 'html', html: model(`${n}! / (${den}) = ${fm(t)}`) } },
    ));
    steps.push(CS(
      `<b>Yorum.</b> ${n}!/(${den}) ifadesinde paydaki k! çarpanları neyi eler?`,
      mkOptions(rng,
        { html: 'Her grubun içindeki üyelerin sıralamasını: grup içinde sıra önemli değil' },
        [
          { html: 'Grupların kendi aralarındaki sıralamasını (gruplar etiketli olduğu için zaten ayırt edilir)' },
          { html: 'Boş kalan grupları' },
          { html: 'Aynı boyutlu grupların birbirinden ayırt edilmesini' },
        ]),
      `n! tüm kişi sıralamalarını sayar; ardışık ${ks[0]} … kişi bir grup olarak okunursa, her grubun içindeki k! sıralama aynı bölüşümü verir → k!'lere bölünür. Gruplar etiketli olduğundan grup sırasına bölünmez.`,
    ));
    return {
      title: 'Multinomial katsayı · etiketli gruplara bölme',
      statement: stmt + srcNote(spec.src),
      viz: groupsRows(names, ks, seq, 0),
      steps,
      data: { results: [t.toString()] },
      solution: `<b>${n}!/(${den}) = ${fm(t)}</b> farklı bölüşüm.`,
    };
  }

  function buildUnlabeled(spec, rng) {
    const { n, k, s } = spec;
    const c = mCalc(spec);
    const kf = fa(k);
    const lbl = ['A', 'B', 'C', 'D'].slice(0, k);
    const stmt = spec.stmt || `<p><b>${n}</b> çocuk, her grupta ${s} kişi olacak şekilde <b>${k}</b> gruba ayrılacak.</p>
      <p>(a) Gruplar etiketli (${lbl.join(', ')} grupları; her biri farklı bir ligde oynuyor): kaç farklı bölüşüm vardır?</p>
      <p>(b) Etiket yok; yalnızca "${k} gruplu bir bölüntü" önemli: kaç farklı bölüşüm vardır?</p>`;
    const grp = (perm) => perm.map((g) => `{${Array.from({ length: s }, (_, i) => g * s + i + 1).join(',')}}`).join(' | ');
    const ident = Array.from({ length: k }, (_, i) => i);
    const swapped = ident.slice().reverse();
    const vz = {
      type: 'html',
      html: `<p class="note">Etiketli sayımda bu iki yerleşim farklı, etiketsizde <b>aynı</b> bölüntü:</p>${model(`${lbl.join(' | ')} ← ${grp(ident)}<br>${lbl.join(' | ')} ← ${grp(swapped)}`)}`,
    };
    const steps = [];
    steps.push(CS(
      '<b>Kurulum.</b> (b) kısmında gruplar etiketsiz ve aynı boyutta. Nasıl sayılır?',
      mkOptions(rng,
        { html: 'Önce etiketli say (n!/(s!)<sup>k</sup>), sonra k! ile böl' },
        [
          { html: 'Etiketli sayıyı olduğu gibi kullan' },
          { html: 'Etiketli sayıyı k! ile çarp' },
          { html: 'Etiketli sayıdan k çıkar' },
        ]),
      `Etiket yokken her bölüntü, k grubu k! farklı sırayla etiketlemekle etiketli sayımda tam k! kez sayılmıştır; bu yüzden etiketli sayı k!'e bölünür (notlar H1 s.83: "overcounting each division by 2!").`,
      { hint: 'Etiketsiz bir bölüntüyü kaç farklı biçimde "A, B, …" ile adlandırabilirsin?', viz: vz },
    ));
    steps.push(NS(
      `<b>(a) Etiketli.</b> ${k} etiketli gruba ${s}'er kişi: n!/(s!)<sup>${k}</sup> = ${n}!/(${new Array(k).fill(`${s}!`).join('·')}) kaçtır?`,
      [{ label: '(a) etiketli bölüşüm', answer: c.L }],
      `${n}!/(${new Array(k).fill(`${s}!`).join('·')}) = <b>${fm(c.L)}</b> (multinomial katsayı).`,
      { hint: 'Ardışık: C(n, s)·C(n−s, s)·…', key: 'res', viz: resMatrix('Sayım', 'Durum', ['Etiketli (a)'], ['Sayı'], [[fm(c.L)]]) },
    ));
    steps.push(NS(
      '<b>Fazla sayma.</b> Her etiketsiz bölüntü, etiketli sayımda kaç kez sayılmıştır?',
      [{ label: 'Tekrar sayısı', answer: kf }],
      `${k} grubu ${k} farklı etiketle adlandırmanın ${k}! = <b>${kf}</b> yolu var; her etiketsiz bölüntü etiketli sayımda ${kf} kez geçer.`,
      { hint: 'k farklı nesnenin sıralanışı kaç tane?', key: 'mid' },
    ));
    steps.push(NS(
      '<b>(b) Etiketsiz.</b> Etiketsiz bölüşüm sayısı kaçtır?',
      [{ label: '(b) etiketsiz bölüşüm', answer: c.U }],
      `${fm(c.L)}/${k}! = ${fm(c.L)}/${kf} = <b>${fm(c.U)}</b>. Bağımsız kontrol: "en küçük numaralı çocuğun grubunu seç" yöntemi ${new Array(k).fill(0).map((_, j) => `C(${n - j * s - 1}, ${s - 1})`).join('·')} = ${fm(c.U)}.`,
      { hint: 'Etiketli sayıyı tekrar sayısına böl.', key: 'res', viz: resMatrix('Etiketli → etiketsiz', 'Durum', ['Etiketli (a)', `÷ ${k}!`, 'Etiketsiz (b)'], ['Sayı'], [[fm(c.L)], [kf.toString()], [fm(c.U)]], [2]) },
    ));
    steps.push(CS(
      '<b>Yorum.</b> k!\'e bölme ne zaman gerekmez?',
      mkOptions(rng,
        { html: 'Grup boyutları farklıysa (gruplar boyutlarıyla zaten ayırt edilir) ya da gruplar etiketliyse' },
        [
          { html: 'Hiçbir zaman; her bölüşüm k!\'e bölünür' },
          { html: 'Grup sayısı k tek olduğunda' },
          { html: 'Çocuk sayısı n çok büyük olduğunda' },
        ]),
      `Örneğin 10 çocuğu 3 + 7 kişilik iki gruba ayırırsak gruplar boyutlarıyla ayırt edildiği için C(10, 3) = 120 bölüşüm vardır (2!'e bölünmez). Bölme yalnız <b>aynı boyutlu etiketsiz</b> grupların yer değiştirmesini eler; k'nın tek/çift olması fark etmez.`,
    ));
    return {
      title: 'Multinomial katsayı · etiketli / etiketsiz eşit gruplar',
      statement: stmt + srcNote(spec.src),
      viz: vz,
      steps,
      data: { results: [c.L.toString(), c.U.toString()] },
      solution: `(a) <b>${fm(c.L)}</b> · (b) ${fm(c.L)}/${k}! = <b>${fm(c.U)}</b>.`,
    };
  }

  function buildPairing(spec, rng) {
    const m = spec.m, n = 2 * m;
    const c = mCalc(spec);
    const players = Array.from({ length: m }, (_, i) => `${2 * i + 1}–${2 * i + 2}`).join('  ');
    const vz = { type: 'html', html: `<p class="note">Bir eşleşme örneği (${m} çift):</p>${model(players)}` };
    const pow = 1n << BigInt(m);
    const tour = m === 2 || m === 4; // n = 4, 8: tüm turnuva n! (notlar)
    const steps = [];
    steps.push(CS(
      `<b>Kurulum.</b> ${n} oyuncuyu ${m} çifte ayırmanın (çiftlerin sırası önemsiz) yolu hangi ifadeyle verilir?`,
      mkOptions(rng,
        { html: `${n}!/(2${sup(m)}·${m}!)`, val: c.pairs },
        [
          { html: `${n}!/2${sup(m)}`, val: c.ordered },
          { html: `${n}!/${m}!`, val: fa(n) / fa(m) },
          { html: `C(${n}, 2)`, val: K.C(n, 2) },
          { html: `${n}!`, val: fa(n) },
        ]),
      `Önce "1. çift, 2. çift, …" diye sıralı çiftlere böl: ${n}!/(2!)${sup(m)} = ${n}!/2${sup(m)}. Çiftlerin sırası önemsiz olduğu için m! ile böl: ${n}!/(2${sup(m)}·${m}!).`,
      { hint: 'Önce çiftleri etiketli (1. çift, 2. çift, …) say; sonra etiketi kaldır.', viz: vz },
    ));
    steps.push(NS(
      `<b>Sıralı çiftler.</b> ${n} oyuncuyu "${m === 2 ? '1. çift, 2. çift' : `1. çift, 2. çift, …, ${m}. çift`}" diye sıralı ${m} çifte bölmenin yolu (multinomial ${n}!/(2!)${sup(m)}) kaçtır?`,
      [{ label: 'Sıralı çift bölüşümü', answer: c.ordered }],
      `${n}!/2${sup(m)} = ${fm(fa(n))}/${fm(1n << BigInt(m))} = <b>${fm(c.ordered)}</b>.`,
      { hint: `2^${m} = ${fm(1n << BigInt(m))}`, key: 'mid' },
    ));
    steps.push(NS(
      `<b>(a) Eşleşmeler.</b> Çiftlerin sırası önemsizse ${m}! farklı sıralama aynı eşleşmeyi verir. Kaç farklı eşleşme vardır?`,
      [{ label: '(a) eşleşme sayısı', answer: c.pairs }],
      `${fm(c.ordered)}/${m}! = ${fm(c.ordered)}/${fm(fa(m))} = <b>${fm(c.pairs)}</b>. Kontrol: oyuncu 1 için ${n - 1} eş, sonraki serbest oyuncu için ${n - 3}, … → ${Array.from({ length: m }, (_, i) => 2 * i + 1).reverse().join('·')} = ${fm(c.pairs)}.`,
      { hint: 'Sıralı sayıyı m! ile böl.', key: 'res', viz: resMatrix('Eşleşme sayısı', 'Adım', ['Sıralı çiftler', `÷ ${m}!`, 'Eşleşmeler'], ['Sayı'], [[fm(c.ordered)], [fm(fa(m))], [fm(c.pairs)]], [2]) },
    ));
    steps.push(NS(
      `<b>(b) Kazananlarla ilk tur.</b> Her eşleşmede her maçın 2 olası kazananı var. İlk turun (kazananlar dahil) kaç farklı sonucu vardır?`,
      [{ label: '(b) ilk tur sonuçları', answer: c.round1 }],
      `${fm(c.pairs)} · 2${sup(m)} = ${fm(c.pairs)} · ${fm(pow)} = <b>${fm(c.round1)}</b> (= ${n}!/${m}!). Notlardaki ikinci yol: ${m} kazananı C(${n}, ${m}) = ${fm(K.C(n, m))} yolla seç, kazananları kaybedenlerle ${m}! = ${fm(fa(m))} yolla eşle → ${fm(K.C(n, m))}·${fm(fa(m))} = ${fm(c.round1)}.${tour ? ` Tüm turnuvanın sonuç sayısı ${n}! = ${fm(fa(n))} (n = 2<sup>m</sup> oyunculu eleme turnuvası, notlar H1 s.87).` : ''}`,
      { hint: 'Eşleşme sayısını 2^m ile çarp.', key: 'res' },
    ));
    steps.push(CS(
      `<b>Yorum.</b> ${n}!/2${sup(m)} neden bir kez daha ${m}!'e bölünüyor?`,
      mkOptions(rng,
        { html: 'Çiftlerin sırası (1. çift, 2. çift, …) önemsiz; aynı eşleşme m! farklı sırayla sayılmıştı' },
        [
          { html: 'Her çiftin içindeki iki oyuncunun sırası önemsiz olduğu için' },
          { html: 'Kazananı belirlemek için' },
          { html: 'Çift sayısı m tek olabileceği için' },
        ]),
      'Çift içi sıra zaten 2<sup>m</sup> ile ((2!)<sup>m</sup>) elendi. Kalan fazlalık, çiftlerin birbirine göre sıralanışı: m! kadar.',
    ));
    return {
      title: 'Multinomial katsayı · eşleştirme (turnuva ilk tur)',
      statement: `<p>Bir eleme turnuvasının ilk turunda <b>${n}</b> oyuncu ${m} çifte ayrılır ve her çift bir maç oynar.</p>
        <p>(a) Oyuncuları ${m} çifte kaç farklı biçimde eşleştirebiliriz (çiftlerin sırası önemsiz)?</p>
        <p>(b) Hangi oyuncunun kazandığını da sayarsak ilk turun kaç farklı sonucu vardır?</p>` + srcNote(spec.src),
      viz: vz,
      steps,
      data: { results: [c.pairs.toString(), c.round1.toString()] },
      solution: `(a) <b>${fm(c.pairs)}</b> · (b) <b>${fm(c.round1)}</b>.`,
    };
  }

  function mBuild(spec, rng) {
    if (spec.kind === 'labeled') return buildLabeled(spec, rng);
    if (spec.kind === 'unlabeled') return buildUnlabeled(spec, rng);
    return buildPairing(spec, rng);
  }

  function mGen(rng) {
    const roll = rng();
    for (let t = 0; t < 400; t++) {
      if (roll < 0.5) {
        const r = rng.pick([2, 3, 3, 3, 4]);
        const n = rng.int(Math.max(5, r + 2), 10);
        const ks = [];
        let left = n;
        for (let i = 0; i < r - 1; i++) { const mx = left - (r - 1 - i); const v = rng.int(1, Math.max(1, Math.min(mx, 5))); ks.push(v); left -= v; }
        ks.push(left);
        if (left < 1 || ks.some((k) => k > 6)) continue;
        if (ks.filter((k) => k >= 2).length < 2) continue;
        const total = K.multinomial(n, ks);
        if (total < 20n || total > 25200n) continue;
        const ctx = rng.pick(M_CTX);
        return { kind: 'labeled', n, ks, names: ctx.names.slice(0, r), noun: ctx.noun };
      }
      if (roll < 0.8) {
        const k = rng.pick([2, 2, 2, 3, 4]);
        const s = k === 2 ? rng.int(2, 5) : k === 3 ? rng.int(2, 3) : 2;
        return { kind: 'unlabeled', n: k * s, k, s };
      }
      return { kind: 'pairing', m: rng.int(3, 5) };
    }
    throw new Error('uygun multinomial problemi bulunamadı');
  }

  PT.registerDrill({
    id: 'multinomial',
    topic: '1.5',
    title: 'Multinomial katsayılar · gruplara bölme',
    description: 'n kişiyi etiketli gruplara bölme (n!/(n₁!…n_r!)), etiketsiz eşit gruplara bölme (k!\'e bölme) ve turnuva ilk tur eşleştirmeleri ((2m)!/(2^m m!)).',
    options: [{ key: 'notes', label: 'Ders notundaki örnekleri kullan (H1 s.77–87; H2 s.1–4)', type: 'checkbox', default: false }],
    NOTES: MNOTES,
    build: (spec, rng) => mBuild(spec, rng || PT.rng(1)),
    gen: mGen,
    calc: mCalc,
    brute: mBrute,
    generate(rng, opts) {
      opts = opts || {};
      const spec = opts.notes ? rng.pick(MNOTES) : mGen(rng);
      return mBuild(spec, rng);
    },
  });

  // ====================================================================================================
  // 2) int-solutions · 1.6
  // ====================================================================================================
  function isDP(r, n, lo, atMost) {
    let dp = new Array(n + 1).fill(0n);
    dp[0] = 1n;
    for (let i = 0; i < r; i++) {
      const nd = new Array(n + 1).fill(0n);
      for (let s = 0; s <= n; s++) if (dp[s]) for (let x = lo[i]; s + x <= n; x++) nd[s + x] += dp[s];
      dp = nd;
    }
    return atMost ? dp.reduce((a, b) => a + b, 0n) : dp[n];
  }
  function isClosed(r, n, lo, atMost) {
    const m = n - sumA(lo);
    if (m < 0) return 0n;
    return atMost ? K.C(m + r, r) : K.C(m + r - 1, r - 1);
  }
  function isBrute(r, n, lo, atMost) {
    let cnt = 0n;
    (function rec(i, s) {
      if (i === r) { if (atMost ? s <= n : s === n) cnt++; return; }
      for (let x = lo[i]; s + x <= n; x++) rec(i + 1, s + x);
    })(0, 0);
    return cnt;
  }
  const allEq = (lo, v) => lo.every((a) => a === v);
  const partKind = (p) => (p.atMost ? 'atmost' : allEq(p.lo, 0) ? 'nonneg' : allEq(p.lo, 1) ? 'positive' : 'lower');
  const stars = (y) => y.map((c) => '★'.repeat(c)).join(' | ');
  function randComp(rng, m, rr) { // m yıldız, rr−1 çubuk
    const slots = rng.shuffle(Array.from({ length: m + rr - 1 }, (_, i) => i)).slice(0, rr - 1).sort((a, b) => a - b);
    const y = [];
    let prev = -1;
    for (const p of slots) { y.push(p - prev - 1); prev = p; }
    y.push(m + rr - 1 - prev - 1);
    return y;
  }

  const ISNOTES = [
    {
      r: 4, n: 8, parts: [{ lo: [0, 0, 0, 0] }, { lo: [1, 1, 1, 1] }], ctx: 'notes', src: 'H1 s.106; H2 s.40',
      stmt: '<p>8 özdeş karatahta 4 okula bölüştürülecek.</p><p>(a) Kaç farklı bölüşüm mümkündür?</p><p>(b) Her okul en az 1 karatahta alacaksa kaç bölüşüm mümkündür?</p>',
    },
    {
      r: 4, n: 20, parts: [{ lo: [0, 0, 0, 0] }, { lo: [0, 0, 0, 0], atMost: true }], ctx: 'notes', src: 'H1 s.96; H2 s.13',
      stmt: '<p>Bir yatırımcının 20.000 $\'ı var ve 4 olası yatırımı var. Her yatırım 1000 $\'lık birimler halinde yapılmalı. x<sub>i</sub> = i. yatırıma yatırılan bin dolar sayısı.</p><p>(a) 20.000 $\'ın tamamı yatırılacaksa kaç farklı yatırım stratejisi vardır?</p><p>(b) Paranın tamamının yatırılması gerekmiyorsa (kalan, x<sub>5</sub> olarak rezervde tutulur) kaç strateji vardır?</p>',
    },
    {
      r: 2, n: 3, parts: [{ lo: [0, 0] }], ctx: 'notes', src: 'H1 s.95; H2 s.12',
      stmt: '<p>x<sub>1</sub> + x<sub>2</sub> = 3 denkleminin negatif olmayan tamsayı değerli kaç farklı çözümü vardır?</p>',
    },
    {
      r: 3, n: 4, parts: [{ lo: [0, 0, 0] }], ctx: 'notes', v: 'n', src: 'H1 s.97; H2 s.14 (notlarda genel n ve r; burada n = 4, r = 3)',
      stmt: '<p>(x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup> çok terimli (multinomial) açılımında kaç terim vardır? <span class="muted">Her terim x<sub>1</sub><sup>n<sub>1</sub></sup>x<sub>2</sub><sup>n<sub>2</sub></sup>x<sub>3</sub><sup>n<sub>3</sub></sup> biçimindedir, n<sub>1</sub> + n<sub>2</sub> + n<sub>3</sub> = 4.</span></p>',
    },
  ];
  const IS_ITEMS = ['karatahta', 'bilgisayar', 'sandalye', 'kitap'];
  const IS_RECV = [{ nom: 'okul', dat: 'okula' }, { nom: 'sınıf', dat: 'sınıfa' }, { nom: 'laboratuvar', dat: 'laboratuvara' }, { nom: 'şube', dat: 'şubeye' }];

  function isFormulaOptions(rng, kind, r, n, lo) {
    const c = (a, b) => ({ html: `C(${a}, ${b})`, val: K.C(a, b) });
    const m = n - sumA(lo);
    if (kind === 'nonneg') return mkOptions(rng, c(n + r - 1, r - 1), [c(n - 1, r - 1), c(n + r - 1, r), c(n, r - 1), c(n + r, r)]);
    if (kind === 'positive') return mkOptions(rng, c(n - 1, r - 1), [c(n + r - 1, r - 1), c(n - 1, r), c(n, r - 1), c(n + r - 1, r)]);
    if (kind === 'lower') return mkOptions(rng, c(m + r - 1, r - 1), [c(n + r - 1, r - 1), c(m - 1, r - 1), c(m + r - 1, r), c(n - 1, r - 1)]);
    return mkOptions(rng, c(n + r, r), [c(n + r - 1, r - 1), c(n + r - 1, r), c(n + r, r - 1), c(n, r)]);
  }
  const IS_YORUM = {
    nonneg: {
      q: 'Negatif olmayan çözümlerde yıldız-çubuk dizilişinde çubuklar nasıl yerleşebilir?',
      ok: 'Çubuklar yan yana olabilir ve uçlarda durabilir (boş değişken = 0); n yıldız + (r−1) çubuk = n+r−1 konumdan çubukların yeri seçilir',
      bad: ['Çubuklar yan yana olamaz; n−1 aralıktan r−1 tanesi seçilir', 'Çubuklar yalnızca uçlara konabilir', 'n+r konumdan r çubuk seçilir'],
      ex: 'Her çözüm n ★ ve r−1 | içeren bir dizilişe bire bir karşılık gelir; dizilişin n+r−1 konumundan çubukların yerini seçmek C(n+r−1, r−1) verir (Prop. 6.2).',
    },
    positive: {
      q: 'Her x<sub>i</sub> ≥ 1 ise çubuklar nereye konabilir?',
      ok: 'Yalnızca n yıldız arasındaki n−1 boşluğa, aynı boşlukta en fazla bir çubuk (uçlarda ve yan yana yok): C(n−1, r−1)',
      bad: ['Uçlara da yan yana da konabilir: C(n+r−1, r−1)', 'Yalnızca uçlara konabilir', 'Yalnızca yan yana konabilir'],
      ex: 'Pozitif çözümde hiçbir değişken boş olamaz: ardışık iki çubuk ya da uçtaki çubuk yasak. n−1 iç boşluktan r−1 tanesini seçeriz (Prop. 6.1). Aynısı y<sub>i</sub> = x<sub>i</sub> − 1 dönüşümüyle de bulunur.',
    },
    lower: {
      q: 'x<sub>i</sub> ≥ a<sub>i</sub> koşulunda neden önce a<sub>i</sub>\'leri toplam n\'den çıkarıp negatif olmayan formülü kullanırız?',
      ok: 'y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub> ≥ 0 dönüşümü, çözümleri y<sub>1</sub>+…+y<sub>r</sub> = n − Σa<sub>i</sub> denkleminin negatif olmayan çözümleriyle bire bir eşler',
      bad: ['Çünkü a<sub>i</sub> değerleri her zaman 0 olur', 'Çünkü yalnızca ilk değişkenin alt sınırı sayılır', 'Çünkü Σa<sub>i</sub> toplamı daima n\'e eşittir'],
      ex: 'Alt sınırlar "garanti" edilmiş birimlerdir; kalan n − Σa<sub>i</sub> birim serbestçe dağıtılır → C(n − Σa<sub>i</sub> + r − 1, r − 1).',
    },
    atmost: {
      q: 'x<sub>1</sub>+…+x<sub>r</sub> ≤ n koşulundaki kayıp (slack) değişken x<sub>r+1</sub> neyi temsil eder?',
      ok: 'x<sub>r+1</sub> = n − (x<sub>1</sub>+…+x<sub>r</sub>) ≥ 0: kullanılmayan (rezerv) miktar; böylece x<sub>1</sub>+…+x<sub>r+1</sub> = n eşitliği elde edilir',
      bad: ['Sabit bir değer: x<sub>r+1</sub> = n + 1', 'Çözüm sayısını ikiye katlayan bir çarpan', 'r. değişkenin üst sınırı'],
      ex: 'Eşitsizlik, r+1 değişkenli eşitliğe dönüşür; negatif olmayan çözüm sayısı C(n + (r+1) − 1, (r+1) − 1) = C(n+r, r). Notlardaki yatırım örneğinde x<sub>5</sub> rezerv (H1 s.96).',
    },
  };

  function isBuild(spec, rng) {
    const { r, n, parts } = spec;
    const v = spec.v || 'x';
    const vname = (i) => `${v}${sub(i)}`;
    const results = parts.map((p) => {
      const cl = isClosed(r, n, p.lo, !!p.atMost);
      if (cl !== isDP(r, n, p.lo, !!p.atMost)) throw new Error('int-solutions: DP uyuşmuyor');
      return cl;
    });
    const lhs = Array.from({ length: r }, (_, i) => vname(i + 1)).join(' + ');
    const partText = (p) => {
      const kd = partKind(p);
      if (spec.ctx === 'story') {
        const it = spec.item, rc = spec.recv;
        if (kd === 'nonneg') return 'Kaç farklı dağıtım mümkündür?';
        if (kd === 'positive') return `Her ${rc.nom} en az 1 ${it} alacaksa kaç dağıtım mümkündür?`;
        if (kd === 'atmost') return `Hepsini dağıtmak zorunda değilsek (en çok ${n} ${it} dağıtılır) kaç dağıtım mümkündür?`;
        const need = p.lo.map((a, i) => (a > 0 ? `${i + 1}. ${rc.nom} en az ${a}` : null)).filter(Boolean).join(', ');
        return `${need} ${it} almalıysa (diğerleri için koşul yok) kaç dağıtım mümkündür?`;
      }
      if (spec.ctx === 'budget') {
        if (kd === 'nonneg') return `Bütçenin tamamı dağıtılacaksa kaç strateji vardır?`;
        return 'Bütçenin tamamının dağıtılması gerekmiyorsa (artan kısım rezervde) kaç strateji vardır?';
      }
      if (kd === 'nonneg') return `${lhs} = ${n}, ${v}${sub('i')} ≥ 0 tamsayı: kaç çözüm vardır?`;
      if (kd === 'positive') return `${lhs} = ${n}, ${v}${sub('i')} ≥ 1 (pozitif tamsayı): kaç çözüm vardır?`;
      if (kd === 'atmost') return `${lhs} ≤ ${n}, ${v}${sub('i')} ≥ 0 tamsayı: kaç çözüm vardır?`;
      const need = p.lo.map((a, i) => (a > 0 ? `${vname(i + 1)} ≥ ${a}` : null)).filter(Boolean).join(', ');
      return `${lhs} = ${n}, ${need}, diğerleri ≥ 0 tamsayı: kaç çözüm vardır?`;
    };
    let stmt = spec.stmt;
    if (!stmt) {
      let head = '';
      if (spec.ctx === 'story') head = `<p>Elinizde <b>${n}</b> özdeş ${spec.item} var; bunlar <b>${r}</b> farklı ${spec.recv.dat} dağıtılacak (alıcılar birbirinden ayırt edilir, nesneler özdeştir).</p>`;
      else if (spec.ctx === 'budget') head = `<p>Bir yönetici, <b>${n}</b> birimlik bir bütçeyi ${r} projeye bölüştürecek; her proje bütçeden tamsayı birim alır (x<sub>i</sub> = i. projenin payı).</p>`;
      const body = parts.map((p, i) => `<p>${parts.length > 1 ? `(${'ab'[i]}) ` : ''}${partText(p)}</p>`).join('');
      stmt = head + body;
    }
    const steps = [];
    const p0 = parts[0], k0 = partKind(p0);
    const eqBox = (extra) => ({ type: 'html', html: `${model(`${lhs} ${p0.atMost ? '≤' : '='} ${n}`)}${extra || '<p class="note">Yıldız-çubuk: n ★ ve (değişken sayısı − 1) | ile her çözüm bir diziliş.</p>'}` });
    steps.push(CS(
      `<b>Kurulum.</b> ${k0 === 'nonneg' ? 'Negatif olmayan çözümler.' : k0 === 'positive' ? 'Pozitif çözümler (her değişken ≥ 1).' : k0 === 'lower' ? 'Bazı değişkenler için alt sınır var.' : 'Toplam en çok n (≤).'} ${parts.length > 1 ? '(a) kısmı için ' : ''}Hangi ifade doğru sayıyı verir? (n = ${n}, r = ${r}${k0 === 'lower' ? `, alt sınırların toplamı ${sumA(p0.lo)}` : ''})`,
      isFormulaOptions(rng, k0, r, n, p0.lo),
      k0 === 'nonneg' ? `Negatif olmayan çözüm sayısı C(n+r−1, r−1) (Prop. 6.2) = C(${n + r - 1}, ${r - 1}).`
        : k0 === 'positive' ? `Pozitif çözüm sayısı C(n−1, r−1) (Prop. 6.1) = C(${n - 1}, ${r - 1}).`
          : k0 === 'lower' ? `y${sub('i')} = x${sub('i')} − a${sub('i')} → toplam ${n} − ${sumA(p0.lo)} = ${n - sumA(p0.lo)}, r = ${r}: C(${n - sumA(p0.lo) + r - 1}, ${r - 1}).`
            : `Kayıp değişkenle r+1 değişkenli eşitlik: C(n+r, r) = C(${n + r}, ${r}).`,
      { hint: k0 === 'atmost' ? 'Eşitsizliği eşitliğe çevirmek için bir "kayıp" değişken ekle.' : k0 === 'lower' ? 'Önce y = x − a dönüşümüyle alt sınırları sıfırla.' : 'Yıldız-çubuk: n yıldız, r−1 çubuk.', viz: eqBox() },
    ));
    const reduce = (p, idx) => {
      const kd = partKind(p);
      const m = n - sumA(p.lo), rr = p.atMost ? r + 1 : r;
      if (m === n && rr === r) return null;
      const tag = parts.length > 1 ? `(${'ab'[idx]}) ` : '';
      return NS(
        `<b>${tag}Dönüşüm.</b> ${kd === 'positive' ? `y<sub>i</sub> = x<sub>i</sub> − 1 ≥ 0 dönüşümüyle` : kd === 'lower' ? `y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub> ≥ 0 dönüşümüyle` : `Kayıp değişken x${sub(r + 1)} ekleyerek`} problemi negatif olmayan çözümler problemine indir. Yeni denklemin toplamı ve değişken sayısı nedir?`,
        [{ label: 'Yeni toplam m', answer: m }, { label: 'Değişken sayısı r′', answer: rr }],
        kd === 'atmost' ? `Kayıp değişken eklenince x${sub(1)}+…+x${sub(r)}+x${sub(r + 1)} = ${n}: toplam <b>${m}</b>, değişken sayısı <b>${rr}</b>.`
          : `Toplam ${n} − ${sumA(p.lo)} = <b>${m}</b>, değişken sayısı <b>${rr}</b>.`,
        { hint: kd === 'atmost' ? 'Toplam değişmez, değişken sayısı bir artar.' : 'Alt sınırların toplamı n\'den düşer, değişken sayısı değişmez.', key: 'mid' },
      );
    };
    const r0 = reduce(p0, 0);
    if (r0) steps.push(r0);
    // yıldız-çubuk çözme
    const m0 = n - sumA(p0.lo), rr0 = p0.atMost ? r + 1 : r;
    const y = randComp(rng, m0, rr0);
    const xs = y.map((c, i) => (i < r ? c + p0.lo[i] : c));
    const pic = stars(y);
    const decodeFields = xs.map((val, i) => ({ label: i < r ? vname(i + 1) : `${vname(r + 1)} (kullanılmayan)`, answer: val }));
    steps.push(NS(
      `<b>Yıldız-çubuk.</b> Aşağıdaki dizilişte ${m0} ★ ve ${rr0 - 1} | var; çubuklar arasındaki ★ sayıları ${k0 === 'nonneg' ? 'x değişkenlerinin ' : k0 === 'atmost' ? 'y değişkenlerinin (son grup = kullanılmayan miktar) ' : 'y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub> değişkenlerinin '}değerlerini verir. ${k0 === 'lower' || k0 === 'positive' ? 'Karşılık gelen orijinal çözümü (x<sub>i</sub>) yaz.' : 'Karşılık gelen çözümü yaz.'}${model(pic)}`,
      decodeFields,
      `${xs.map((val, i) => `${i < r ? vname(i + 1) : vname(r + 1)} = ${val}`).join(', ')}; toplam ${sumA(xs)} = ${n}${p0.atMost ? ' (kayıp değişken dahil)' : ''}.${k0 === 'lower' || k0 === 'positive' ? ` (x${sub('i')} = y${sub('i')} + a${sub('i')})` : ''}`,
      { hint: 'Soldan sağa: ilk çubuğa kadar olan yıldızlar 1. değişken, ilk ve ikinci çubuk arası 2. değişken, … İki çubuk yan yana ise o değişken 0 (boş).', key: 'mid', viz: { type: 'html', html: `<p class="note">Yıldız-çubuk dizilişi:</p>${model(pic)}<p class="note">${xs.join(' + ')} = ${sumA(xs)}</p>` } },
    ));
    const colRows = [];
    parts.forEach((p, idx) => {
      const kd = partKind(p);
      if (idx > 0) { const rd = reduce(p, idx); if (rd) steps.push(rd); }
      const m = n - sumA(p.lo), rr = p.atMost ? r + 1 : r;
      const tag = parts.length > 1 ? `(${'ab'[idx]}) ` : '';
      const formula = p.atMost ? `C(${m + r}, ${r})` : `C(${m + rr - 1}, ${rr - 1})`;
      colRows.push([kd === 'nonneg' ? 'x ≥ 0' : kd === 'positive' ? 'x ≥ 1' : kd === 'atmost' ? 'toplam ≤ n' : 'alt sınırlı', formula, fm(results[idx])]);
      steps.push(NS(
        `<b>${tag}Sonuç.</b> Çözüm sayısı ${formula} kaçtır?`,
        [{ label: `${tag}çözüm sayısı`, answer: results[idx] }],
        `${formula} = <b>${fm(results[idx])}</b>. Bağımsız kontrol (değişken değişken dinamik programlama sayımı) aynı değeri verir.`,
        { hint: 'C(n, k) = n!/(k!(n−k)!)', key: 'res', viz: resMatrix('Sonuçlar', 'Kısım', parts.slice(0, idx + 1).map((_, i) => (parts.length > 1 ? 'ab'[i] : 'sonuç')), ['Koşul', 'Formül', 'Sayı'], colRows.slice(), [idx]) },
      ));
    });
    const ym = IS_YORUM[partKind(parts[parts.length - 1])];
    steps.push(CS(
      `<b>Yorum.</b> ${ym.q}`,
      mkOptions(rng, { html: ym.ok }, ym.bad.map((h) => ({ html: h }))),
      ym.ex,
    ));
    return {
      title: 'Denklemlerin tamsayı çözümleri · stars & bars',
      statement: stmt + srcNote(spec.src),
      viz: eqBox(),
      steps,
      data: { results: results.map((x) => x.toString()) },
      solution: parts.map((p, i) => `${parts.length > 1 ? `(${'ab'[i]}) ` : ''}<b>${fm(results[i])}</b>`).join(' · '),
    };
  }

  function isGen(rng) {
    for (let t = 0; t < 400; t++) {
      const kind = rng.pick(['nonneg', 'positive', 'lower', 'atmost', 'objects', 'invest', 'lower']);
      let r, n, parts, ctx = rng.chance(0.55) ? 'story' : 'eq';
      if (kind === 'nonneg') { r = rng.int(2, 5); n = rng.int(r + 1, 12); parts = [{ lo: new Array(r).fill(0) }]; }
      else if (kind === 'positive') { r = rng.int(3, 5); n = rng.int(r + 2, 12); parts = [{ lo: new Array(r).fill(1) }]; }
      else if (kind === 'lower') {
        r = rng.int(3, 5);
        const lo = Array.from({ length: r }, () => rng.pick([0, 0, 1, 2, 3]));
        n = rng.int(r + 3, 13);
        if (sumA(lo) === 0 || sumA(lo) > n - 2 || allEq(lo, 1)) continue;
        parts = [{ lo }];
      } else if (kind === 'atmost') { r = rng.int(2, 4); n = rng.int(4, 10); parts = [{ lo: new Array(r).fill(0), atMost: true }]; }
      else if (kind === 'objects') { r = rng.int(3, 5); n = rng.int(r + 2, 11); parts = [{ lo: new Array(r).fill(0) }, { lo: new Array(r).fill(1) }]; ctx = 'story'; }
      else { r = rng.int(3, 4); n = rng.int(5, 12); parts = [{ lo: new Array(r).fill(0) }, { lo: new Array(r).fill(0), atMost: true }]; ctx = 'budget'; }
      const res = parts.map((p) => isClosed(r, n, p.lo, !!p.atMost));
      if (res.some((x) => x < 6n || x > 6000n)) continue;
      if (res.length === 2 && res[0] === res[1]) continue;
      const spec = { r, n, parts, ctx };
      if (ctx === 'story') { spec.item = rng.pick(IS_ITEMS); spec.recv = rng.pick(IS_RECV); }
      return spec;
    }
    throw new Error('uygun tamsayı-çözüm problemi bulunamadı');
  }

  PT.registerDrill({
    id: 'int-solutions',
    topic: '1.6',
    title: 'Denklemlerin tamsayı çözümleri (stars & bars)',
    description: 'x₁+…+x_r = n: negatif olmayan, pozitif, alt sınırlı ve "en çok" tipi çözüm sayıları; özdeş nesneleri farklı kutulara dağıtma. Yıldız-çubuk görseliyle.',
    options: [{ key: 'notes', label: 'Ders notundaki örnekleri kullan (H1 s.88–97, s.106; H2 s.5–14, s.40)', type: 'checkbox', default: false }],
    NOTES: ISNOTES,
    build: (spec, rng) => isBuild(spec, rng || PT.rng(1)),
    gen: isGen,
    closed: isClosed,
    dp: isDP,
    brute: isBrute,
    generate(rng, opts) {
      opts = opts || {};
      const spec = opts.notes ? rng.pick(ISNOTES) : isGen(rng);
      return isBuild(spec, rng);
    },
  });

  // ====================================================================================================
  // 3) seating · 1.7
  // ====================================================================================================
  const patterns = (g, b) => (g === b ? 2 : Math.abs(g - b) === 1 ? 1 : 0);
  function rowCalc(g, b, T) {
    const n = g + b;
    const pat = patterns(g, b);
    return {
      a: fa(n),
      b: 2n * fa(g) * fa(b),
      c: T === 'K' ? fa(g + 1) * fa(b) : fa(b + 1) * fa(g),
      pat,
      d: BigInt(pat) * fa(g) * fa(b),
    };
  }
  // tüm n! permütasyon (kişiler farklı); id < g erkek
  function rowEnum(g, b) {
    const n = g + b;
    const ids = Array.from({ length: n }, (_, i) => i);
    const out = { a: 0, b: 0, men: 0, women: 0, d: 0 };
    (function rec(i) {
      if (i === n) {
        out.a++;
        let ch = 0, mn = n, mx = -1, wn = n, wx = -1;
        for (let p = 0; p < n; p++) {
          const man = ids[p] < g;
          if (p > 0 && (ids[p - 1] < g) !== man) ch++;
          if (man) { mn = Math.min(mn, p); mx = Math.max(mx, p); } else { wn = Math.min(wn, p); wx = Math.max(wx, p); }
        }
        if (ch === 1) out.b++;
        if (mx - mn === g - 1) out.men++;
        if (wx - wn === b - 1) out.women++;
        if (ch === n - 1) out.d++;
        return;
      }
      for (let j = i; j < n; j++) { [ids[i], ids[j]] = [ids[j], ids[i]]; rec(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    })(0);
    return { a: BigInt(out.a), b: BigInt(out.b), men: BigInt(out.men), women: BigInt(out.women), d: BigInt(out.d) };
  }
  function coupleCalc(N, j) {
    const k = 2 * j;
    return { a: K.C(N, k) * (1n << BigInt(k)), b: K.C(N, j) * K.C(N - j, j) };
  }
  // k-alt kümeleri: kişi 2c = koca, 2c+1 = eş
  function coupleEnum(N, j) {
    const k = 2 * j;
    let a = 0, b = 0;
    K.enumSubsets(2 * N, k, (sel) => {
      const seen = new Array(N).fill(false);
      let ok = true, men = 0;
      for (const p of sel) {
        const c = p >> 1;
        if (seen[c]) { ok = false; break; }
        seen[c] = true;
        if ((p & 1) === 0) men++;
      }
      if (!ok) return;
      a++;
      if (men === j) b++;
    });
    return { a: BigInt(a), b: BigInt(b) };
  }
  const SNOTES = [
    { family: 'row', g: 3, b: 3, together: 'E', src: 'H1 s.98–99; H2 s.30–31' },
    { family: 'couples', N: 10, j: 3, src: 'H2 s.41' },
  ];
  const sx = (T) => (T === 'E' ? 'erkekler' : 'kadınlar');
  const sxAcc = (T) => (T === 'E' ? 'erkekleri' : 'kadınları');

  function sample(g, b, T) {
    const E = (i) => `E${sub(i)}`, Kk = (i) => `K${sub(i)}`;
    const men = Array.from({ length: g }, (_, i) => E(i + 1)), wom = Array.from({ length: b }, (_, i) => Kk(i + 1));
    const free = [];
    for (let i = 0; i < Math.max(g, b); i++) { if (i < g) free.push(men[i]); if (i < b) free.push(wom[i]); }
    const both = `[${men.join(' ')}] [${wom.join(' ')}]`;
    const tg = T === 'E' ? men : wom, ot = T === 'E' ? wom : men;
    const one = `${ot[0]} [${tg.join(' ')}] ${ot.slice(1).join(' ')}`;
    let alt = [];
    const first = g >= b ? 'E' : 'K';
    const big = g >= b ? men : wom, small = g >= b ? wom : men;
    for (let i = 0; i < big.length; i++) { alt.push(big[i]); if (i < small.length) alt.push(small[i]); }
    void first;
    return { free: free.join(' '), both, one, alt: alt.join(' ') };
  }

  function seatRowBuild(spec, rng) {
    const g = spec.g, b = spec.b, T = spec.together || 'E';
    const n = g + b;
    const c = rowCalc(g, b, T);
    const en = rowEnum(g, b);
    if (en.a !== c.a || en.b !== c.b || (T === 'E' ? en.men : en.women) !== c.c || en.d !== c.d) throw new Error('seating: enumerasyon uyuşmuyor');
    const sm = sample(g, b, T);
    const tg = T === 'E' ? g : b, ot = T === 'E' ? b : g;
    const mtx = (shown) => resMatrix('Koşullar ve sayılar', 'Kısım', ['(a)', '(b)', '(c)', '(d)'], ['Koşul', 'Sayı'],
      [['serbest', shown >= 1 ? fm(c.a) : '?'], ['iki cins ayrı bloklar', shown >= 2 ? fm(c.b) : '?'], [`yalnız ${sx(T)} bir arada`, shown >= 3 ? fm(c.c) : '?'], ['aynı cins yan yana değil', shown >= 4 ? fm(c.d) : '?']],
      shown ? [shown - 1] : undefined);
    const stmt = `<p><b>${g}</b> erkek ve <b>${b}</b> kadın (hepsi farklı kişiler) bir sırada oturacak.</p>
      <p>(a) Kaç farklı oturma düzeni vardır?<br>(b) Erkekler birlikte, kadınlar da birlikte (her iki cins ayrı bir blokta) oturacaksa?<br>(c) Yalnızca ${sx(T)} bir arada (yan yana) oturacaksa?<br>(d) Aynı cinsten iki kişi yan yana oturamıyorsa?</p>`;
    const steps = [];
    steps.push(CS(
      `<b>Kurulum (yapıştırma).</b> (c) için ${sxAcc(T)} tek bir "blok" gibi düşün. g = erkek sayısı = ${g}, b = kadın sayısı = ${b}. Hangi ifade (c)'nin sayısını verir?`,
      mkOptions(rng,
        { html: T === 'E' ? '(b + 1)! · g!' : '(g + 1)! · b!', val: c.c },
        [
          { html: T === 'E' ? '(b + 1)!' : '(g + 1)!', val: T === 'E' ? fa(b + 1) : fa(g + 1) },
          { html: 'g! · b!', val: fa(g) * fa(b) },
          { html: T === 'E' ? '(g + 1)! · b!' : '(b + 1)! · g!', val: T === 'E' ? fa(g + 1) * fa(b) : fa(b + 1) * fa(g) },
          { html: '2 · g! · b!', val: 2n * fa(g) * fa(b) },
        ]),
      `${sx(T)[0].toUpperCase() + sx(T).slice(1)} (${tg} kişi) tek blok sayılınca blok + ${ot} diğer kişi = ${ot + 1} nesne → (${ot}+1)! sıralama; blok içinde ${tg}! sıralama daha var.`,
      { hint: 'Birlikte oturanlar tek bir nesne gibi sıralanır; sonra blok içi sıra çarpılır.', viz: { type: 'html', html: `<p class="note">Örnek düzen (c):</p>${model(sm.one)}` } },
    ));
    steps.push(NS(
      `<b>(a) Serbest.</b> ${n} farklı kişi bir sırada: kaç düzen?`,
      [{ label: '(a)', answer: c.a }],
      `${n}! = <b>${fm(c.a)}</b>.`,
      { hint: 'n farklı kişinin sıralanışı n!.', key: 'res', viz: [mtx(1), { type: 'html', html: model(sm.free) }] },
    ));
    steps.push(NS(
      `<b>(b) İki ayrı blok.</b> Erkekler bir blokta (${g}! iç sıra), kadınlar bir blokta (${b}! iç sıra); iki bloğun sırası (hangisi solda) 2 farklı. Kaç düzen?`,
      [{ label: '(b)', answer: c.b }],
      `2 · ${g}! · ${b}! = 2 · ${fm(fa(g))} · ${fm(fa(b))} = <b>${fm(c.b)}</b>.`,
      { hint: 'Blok sırası × erkek iç sırası × kadın iç sırası.', key: 'res', viz: [mtx(2), { type: 'html', html: model(sm.both) }] },
    ));
    steps.push(NS(
      `<b>(c) Yalnız ${sx(T)} bir arada.</b> Bu ${tg} kişi tek blok + ${ot} diğer kişi = ${ot + 1} nesne sıralanır; blok içinde ${tg}! sıra. Kaç düzen?`,
      [{ label: '(c)', answer: c.c }],
      `(${ot}+1)! · ${tg}! = ${fm(fa(ot + 1))} · ${fm(fa(tg))} = <b>${fm(c.c)}</b>. (b) ⊂ (c) ⊂ (a) olduğundan ${fm(c.b)} &lt; ${fm(c.c)} &lt; ${fm(c.a)}.`,
      { hint: `Nesneler: 1 blok + ${ot} kişi.`, key: 'res', viz: [mtx(3), { type: 'html', html: model(sm.one) }] },
    ));
    steps.push(NS(
      `<b>Cinsiyet deseni.</b> Aynı cinsten iki kişi yan yana olamıyorsa E/K deseni dönüşümlü olmalıdır (EKEK… ya da KEKE…). ${g} E ve ${b} K ile kaç farklı <b>desen</b> mümkündür? (Kişiler henüz ayırt edilmiyor.)`,
      [{ label: 'Geçerli desen sayısı', answer: c.pat }],
      g === b ? `Eşit sayıda olduklarından iki desen: ${'EK'.repeat(g)} ve ${'KE'.repeat(g)} → <b>2</b>.`
        : Math.abs(g - b) === 1 ? `Sayılar 1 fark ettiğinden çoğunluk cins iki ucu da tutmalı: tek desen → <b>1</b>.`
          : `Sayılar ${Math.abs(g - b)} fark ediyor: dönüşümlü dizilemez → <b>0</b> desen (hiçbir düzen yok).`,
      { hint: 'Dönüşümlü dizilişte iki cinsin sayısı en çok 1 farklı olabilir.', key: 'mid' },
    ));
    steps.push(NS(
      `<b>(d) Aynı cins yan yana değil.</b> Desen sayısı × erkekleri desene yerleştirme (${g}!) × kadınları yerleştirme (${b}!) kaçtır?`,
      [{ label: '(d)', answer: c.d }],
      `${c.pat} · ${g}! · ${b}! = ${c.pat} · ${fm(fa(g))} · ${fm(fa(b))} = <b>${fm(c.d)}</b>.${g === b && g === 3 ? ' (Notlardaki yazım: 6·3·2·2·1·1 = 72.)' : ''} Tüm ${fm(c.a)} düzen enumerasyonla sayılınca da ${fm(en.d)} bulunur.`,
      { hint: 'Desen belirlenince kişiler kendi cinsinin konumlarına g! ve b! yolla yerleşir.', key: 'res', viz: [mtx(4), { type: 'html', html: model(sm.alt) }] },
    ));
    steps.push(CS(
      '<b>Yorum.</b> (a), (b), (c) sayıları arasında hangi ilişki daima doğrudur?',
      mkOptions(rng,
        { html: '(b) &lt; (c) &lt; (a): her "iki ayrı blok" düzeni aynı zamanda "yalnız bir cins bir arada" düzenidir' },
        [
          { html: '(c) &lt; (b) &lt; (a)' },
          { html: '(a) &lt; (c) &lt; (b)' },
          { html: '(b) &lt; (a) &lt; (c)' },
        ]),
      `Koşullar iç içedir: (b) ⊂ (c) ⊂ (a). Burada ${fm(c.b)} &lt; ${fm(c.c)} &lt; ${fm(c.a)}.`,
    ));
    return {
      title: 'Sıralama kısıtları · erkek / kadın sırada',
      statement: stmt + srcNote(spec.src),
      viz: [mtx(0), { type: 'html', html: model(sm.free) }],
      steps,
      data: { results: [c.a, c.b, c.c, c.d].map((x) => x.toString()) },
      solution: `(a) <b>${fm(c.a)}</b> · (b) <b>${fm(c.b)}</b> · (c) <b>${fm(c.c)}</b> · (d) <b>${fm(c.d)}</b>.`,
    };
  }

  function seatCoupleBuild(spec, rng) {
    const N = spec.N, j = spec.j, k = 2 * j;
    const c = coupleCalc(N, j);
    const en = coupleEnum(N, j);
    if (en.a !== c.a || en.b !== c.b) throw new Error('evli çiftler: enumerasyon uyuşmuyor');
    const people = Array.from({ length: N }, (_, i) => `(E${sub(i + 1)}, K${sub(i + 1)})`).join(' ');
    const vz = { type: 'html', html: `<p class="note">${N} evli çift (E = koca, K = eş):</p>${model(people)}` };
    const mtx = (shown) => resMatrix('Sonuçlar', 'Kısım', ['(a)', '(b)'], ['Koşul', 'Sayı'],
      [[`${k} kişi, evli çift yok`, shown >= 1 ? fm(c.a) : '?'], [`${j} erkek + ${j} kadın, evli çift yok`, shown >= 2 ? fm(c.b) : '?']], shown ? [shown - 1] : undefined);
    const stmt = `<p><b>${N}</b> evli çiftten, <b>evli bir çift içermeyen</b> ${k} kişilik bir grup seçilecek.</p>
      <p>(a) Kaç farklı seçim vardır?<br>(b) Grup ayrıca ${j} erkek ve ${j} kadından oluşmak zorundaysa kaç seçim vardır?</p>` + (spec.src ? `<p class="note">Ders notu: ${spec.src} (slayt yalnızca soruyu veriyor; çözüm standart yöntemle yazıldı — notlarda yok).</p>` : '');
    const steps = [];
    steps.push(CS(
      `<b>Kurulum.</b> (a) için yöntem: N = ${N} çift, k = ${k} kişi. Hangi ifade doğru sayıyı verir?`,
      mkOptions(rng,
        { html: 'C(N, k) · 2<sup>k</sup>', val: c.a },
        [
          { html: 'C(2N, k)', val: K.C(2 * N, k) },
          { html: 'C(N, k)', val: K.C(N, k) },
          { html: 'C(2N, k) − N', val: K.C(2 * N, k) - BigInt(N) },
          { html: 'C(2N, k) − N · C(2N − 2, k − 2)', val: K.C(2 * N, k) - BigInt(N) * K.C(2 * N - 2, k - 2) },
        ]),
      `Önce grubun hangi k çiftten geleceğini seç (C(N, k)); sonra her seçilen çiftten kocayı ya da eşi al (her biri 2 yol): C(N, k)·2${sup('k')}.`,
      { hint: 'Evli çift içermiyorsa k kişi k farklı çiftten gelir.', viz: vz },
    ));
    steps.push(NS(
      `<b>(a) Ara değerler.</b> ${N} çiftten ${k} tanesini seçmenin yolu ve seçilen her çiftten bir kişi seçmenin toplam yolu (2<sup>${k}</sup>) kaçtır?`,
      [{ label: `C(${N}, ${k})`, answer: K.C(N, k) }, { label: `2^${k}`, answer: 1n << BigInt(k) }],
      `C(${N}, ${k}) = <b>${fm(K.C(N, k))}</b>, 2${sup(k)} = <b>${fm(1n << BigInt(k))}</b>.`,
      { hint: `2^${k} = ${fm(1n << BigInt(k))}`, key: 'mid' },
    ));
    steps.push(NS(
      '<b>(a) Sonuç.</b> Evli çift içermeyen grupların sayısı kaçtır?',
      [{ label: '(a)', answer: c.a }],
      `${fm(K.C(N, k))} · ${fm(1n << BigInt(k))} = <b>${fm(c.a)}</b>. Tüm ${fm(K.C(2 * N, k))} alt kümeyi tek tek tarayarak da ${fm(en.a)} bulunur.`,
      { hint: 'Çarp.', key: 'res', viz: mtx(1) },
    ));
    steps.push(NS(
      `<b>(b) Ara değerler.</b> Önce ${j} erkeği ${N} koca arasından seç. Sonra ${j} kadın, bu erkeklerin <b>eşleri hariç</b> kalan çiftlerin kadınları arasından seçilir. İki seçimin yol sayısı kaçtır?`,
      [{ label: `Erkekler: C(${N}, ${j})`, answer: K.C(N, j) }, { label: `Kadınlar: C(${N - j}, ${j})`, answer: K.C(N - j, j) }],
      `Erkekler: C(${N}, ${j}) = <b>${fm(K.C(N, j))}</b>. Seçilen ${j} erkeğin eşleri yasak → ${N - j} çiftin kadınlarından ${j} tane: C(${N - j}, ${j}) = <b>${fm(K.C(N - j, j))}</b>.`,
      { hint: 'Kadınlar için N − j uygun kadın kalır.', key: 'mid' },
    ));
    steps.push(NS(
      '<b>(b) Sonuç.</b> Erkek-kadın dengeli, evli çift içermeyen grup sayısı kaçtır?',
      [{ label: '(b)', answer: c.b }],
      `${fm(K.C(N, j))} · ${fm(K.C(N - j, j))} = <b>${fm(c.b)}</b>. Enumerasyonla (tam ${j} koca, ${j} eş, evli çift yok) da ${fm(en.b)}.`,
      { hint: 'İki seçimi çarp.', key: 'res', viz: mtx(2) },
    ));
    steps.push(CS(
      `<b>Yorum.</b> (b)'de kadınlar neden C(${N}, ${j}) yerine C(${N - j}, ${j}) yolla seçilir?`,
      mkOptions(rng,
        { html: `Seçilen ${j} erkeğin eşleri yasak; kadınlar kalan ${N - j} çiftin kadınları arasından seçilmeli` },
        [
          { html: `Grupta ${N - j} kadın bulunması gerektiği için` },
          { html: `Kadınlar erkeklerden bağımsız olarak ${N} kadın arasından seçilir` },
          { html: `Kadınlar C(${2 * N - j}, ${j}) kişi arasından seçilir` },
        ]),
      `Eşi seçilmiş bir kadın da seçilirse evli çift oluşur. Bu yüzden ${j} kadının eşleri, seçilen ${j} koca dışındaki ${N - j} koca olmalı: C(${N - j}, ${j}).`,
    ));
    return {
      title: 'Evli çiftler · evli çift içermeyen grup',
      statement: stmt,
      viz: vz,
      steps,
      data: { results: [c.a.toString(), c.b.toString()] },
      solution: `(a) <b>${fm(c.a)}</b> · (b) <b>${fm(c.b)}</b>.`,
    };
  }

  function seatBuild(spec, rng) {
    return spec.family === 'row' ? seatRowBuild(spec, rng) : seatCoupleBuild(spec, rng);
  }
  function seatGen(rng, opts) {
    opts = opts || {};
    const fam = opts.family === 'row' || opts.family === 'couples' ? opts.family : (rng.chance(0.65) ? 'row' : 'couples');
    for (let t = 0; t < 400; t++) {
      if (fam === 'row') {
        const g = rng.int(2, 5), b = rng.int(2, 5);
        if (g + b > 8) continue;
        if (Math.abs(g - b) > 1 && !rng.chance(0.2)) continue; // (d) = 0 nadir
        return { family: 'row', g, b, together: rng.pick(['E', 'K']) };
      }
      const N = rng.int(5, 8), j = rng.int(2, Math.floor((N - 1) / 2)); // k = 2j < N ve N − j > j (C(·,·) > 1)
      return { family: 'couples', N, j };
    }
    throw new Error('uygun sıralama problemi bulunamadı');
  }

  PT.registerDrill({
    id: 'seating',
    topic: '1.7',
    title: 'Sıralama kısıtları · yapıştırma tekniği ve evli çiftler',
    description: 'g erkek + b kadın sırada: serbest, iki ayrı blok, yalnız bir cins bir arada, aynı cins yan yana değil. Ayrıca evli çift içermeyen grup seçimi. Enumerasyonla doğrulanır.',
    options: [
      { key: 'notes', label: 'Ders notundaki örnekleri kullan (3E3K: H1 s.98–99; 10 çift: H2 s.41)', type: 'checkbox', default: false },
      { key: 'family', label: 'Problem türü', type: 'select', default: 'mix', choices: [{ value: 'mix', label: 'Karışık' }, { value: 'row', label: 'Sırada oturma' }, { value: 'couples', label: 'Evli çiftler' }] },
    ],
    NOTES: SNOTES,
    build: (spec, rng) => seatBuild(spec, rng || PT.rng(1)),
    gen: seatGen,
    rowCalc,
    rowEnum,
    coupleCalc,
    coupleEnum,
    generate(rng, opts) {
      opts = opts || {};
      let spec;
      if (opts.notes) {
        const pool = opts.family === 'row' ? [SNOTES[0]] : opts.family === 'couples' ? [SNOTES[1]] : SNOTES;
        spec = rng.pick(pool);
      } else spec = seatGen(rng, opts);
      return seatBuild(spec, rng);
    },
  });

  // ====================================================================================================
  // 4) lattice-paths · 1.7
  // ====================================================================================================
  function dpPaths(cols, rows, blocked) {
    const f = [];
    for (let x = 0; x <= cols; x++) {
      f.push([]);
      for (let y = 0; y <= rows; y++) {
        if (blocked && blocked[0] === x && blocked[1] === y) { f[x].push(0n); continue; }
        f[x].push(x === 0 && y === 0 ? 1n : (x > 0 ? f[x - 1][y] : 0n) + (y > 0 ? f[x][y - 1] : 0n));
      }
    }
    return f;
  }
  function latCalc(spec) {
    const { cols, rows } = spec, [px, py] = spec.via;
    const total = K.C(cols + rows, cols);
    const first = K.C(px + py, px), second = K.C(cols - px + rows - py, cols - px);
    const through = first * second, avoid = total - through;
    // ikinci yol: DP
    const f = dpPaths(cols, rows);
    const dpThrough = f[px][py] * dpPaths(cols - px, rows - py)[cols - px][rows - py];
    if (f[cols][rows] !== total || dpThrough !== through || dpPaths(cols, rows, spec.via)[cols][rows] !== avoid) throw new Error('lattice: DP uyuşmuyor');
    return { total, first, second, through, avoid };
  }
  function latBrute(spec) { // yalnız test: tüm yolları say
    const { cols, rows } = spec, [px, py] = spec.via;
    let total = 0, through = 0;
    (function rec(x, y, hit) {
      if (x === cols && y === rows) { total++; if (hit) through++; return; }
      const h = hit || (x === px && y === py);
      if (x < cols) rec(x + 1, y, (x + 1 === px && y === py) || h);
      if (y < rows) rec(x, y + 1, (x === px && y + 1 === py) || h);
    })(0, 0, false);
    return { total: BigInt(total), through: BigInt(through), avoid: BigInt(total - through) };
  }
  const LNOTES = [{ cols: 4, rows: 3, via: [2, 2], src: 'H1 s.102–105; H2 s.36–39' }];

  function dpMatrix(spec, c) {
    const f = dpPaths(spec.cols, spec.rows);
    const ys = Array.from({ length: spec.rows + 1 }, (_, i) => spec.rows - i);
    const xs = Array.from({ length: spec.cols + 1 }, (_, i) => i);
    return {
      type: 'matrix', caption: "A'dan her noktaya giden yol sayısı (soldan + alttan gelenlerin toplamı)", corner: 'y \\ x',
      rowLabels: ys, colLabels: xs,
      cells: ys.map((y) => xs.map((x) => f[x][y].toString())),
      cls: ys.map((y) => xs.map((x) => (x === spec.via[0] && y === spec.via[1] ? 'hl' : ''))),
    };
  }

  function latBuild(spec, rng) {
    const { cols, rows } = spec;
    const [px, py] = spec.via;
    const c = latCalc(spec);
    const path = [[0, 0], [px, 0], [px, py], [cols, py], [cols, rows]];
    const g0 = { type: 'grid', cols, rows, via: spec.via, caption: 'Halkalı nokta P' };
    const g1 = { type: 'grid', cols, rows, via: spec.via, path, caption: `Örnek bir yol (P'den geçiyor)` };
    const mtx = (shown) => resMatrix('Sonuçlar', 'Kısım', ['(a)', '(b)', '(c)'], ['Koşul', 'Sayı'],
      [['tüm yollar', shown >= 1 ? fm(c.total) : '?'], ["P'den geçen", shown >= 2 ? fm(c.through) : '?'], ["P'den geçmeyen", shown >= 3 ? fm(c.avoid) : '?']], shown ? [shown - 1] : undefined);
    const stmt = `<p>Şekildeki kafes noktalarında A (sol alt) noktasından başlıyorsun; her hamlede <b>bir adım sağa</b> ya da <b>bir adım yukarı</b> gidiyorsun ve B (sağ üst) noktasına ulaşınca duruyorsun. A'dan B'ye ${cols} sağ ve ${rows} yukarı adım gerekir. Halkalı nokta P = (${px}, ${py}) (A'dan ${px} sağ, ${py} yukarı).</p>
      <p>(a) A'dan B'ye kaç farklı yol vardır?<br>(b) P noktasından geçen kaç yol vardır?<br>(c) P noktasından geçmeyen kaç yol vardır?</p>`;
    const steps = [];
    steps.push(CS(
      `<b>Kurulum.</b> Her yol ${cols} sağ (R) ve ${rows} yukarı (U) adımın bir dizilişidir (örn. ${'R'.repeat(Math.min(2, cols))}${'U'.repeat(Math.min(2, rows))}…). Yolların sayısı hangi ifadedir?`,
      mkOptions(rng,
        { html: `C(${cols + rows}, ${cols})`, val: c.total },
        [
          { html: `${cols}·${rows}`, val: BigInt(cols * rows) },
          { html: `${cols + rows}!`, val: fa(cols + rows) },
          { html: `2${sup(cols + rows)}`, val: 1n << BigInt(cols + rows) },
          { html: `C(${cols + rows}, 2)`, val: K.C(cols + rows, 2) },
        ]),
      `${cols + rows} adımın hangi ${cols} tanesi sağa gidiyor? → C(${cols + rows}, ${cols}) = ${cols + rows}!/(${cols}!·${rows}!) (notlarda: 4 R ve 3 U'nun doğrusal dizilişi, H1 s.103).`,
      { hint: 'Yol = R ve U harflerinden oluşan bir dizi.', viz: g0 },
    ));
    steps.push(NS(
      `<b>(a) Tüm yollar.</b> ${cols + rows}!/(${cols}!·${rows}!) kaçtır?`,
      [{ label: '(a) toplam yol', answer: c.total }],
      `C(${cols + rows}, ${cols}) = <b>${fm(c.total)}</b>. Kafes üzerinde "soldan + alttan" toplamlarıyla (DP) aynı sayı çıkar.`,
      { hint: `${cols + rows}! / (${cols}!·${rows}!)`, key: 'res', viz: [g1, dpMatrix(spec, c)] },
    ));
    steps.push(NS(
      `<b>P için iki parça.</b> A'dan P'ye (${px} sağ, ${py} yukarı) ve P'den B'ye (${cols - px} sağ, ${rows - py} yukarı) kaç yol vardır?`,
      [{ label: "A → P", answer: c.first }, { label: 'P → B', answer: c.second }],
      `A→P: ${px + py}!/(${px}!·${py}!) = C(${px + py}, ${px}) = <b>${fm(c.first)}</b>. P→B: ${cols - px + rows - py}!/(${cols - px}!·${rows - py}!) = C(${cols - px + rows - py}, ${cols - px}) = <b>${fm(c.second)}</b>.`,
      { hint: 'Her parça kendi başına bir R/U dizilişi sayımıdır.', key: 'mid', viz: [g1, dpMatrix(spec, c)] },
    ));
    steps.push(NS(
      `<b>(b) P'den geçen yollar.</b> Parçaları birleştir: P'den geçen yol sayısı kaçtır?`,
      [{ label: "(b) P'den geçen", answer: c.through }],
      `Her A→P yolu her P→B yolu ile uç uca eklenebilir (temel sayma ilkesi): ${fm(c.first)} · ${fm(c.second)} = <b>${fm(c.through)}</b>.`,
      { hint: 'Çarp.', key: 'res', viz: [mtx(2), g1] },
    ));
    steps.push(NS(
      `<b>(c) P'den geçmeyen yollar.</b> Tümleyen: her yol P'den ya geçer ya geçmez. Geçmeyen yol sayısı kaçtır?`,
      [{ label: "(c) P'den geçmeyen", answer: c.avoid }],
      `${fm(c.total)} − ${fm(c.through)} = <b>${fm(c.avoid)}</b>. P'yi engelli sayan DP de ${fm(c.avoid)} verir.`,
      { hint: 'Toplam − geçen.', key: 'res', viz: [mtx(3), g0] },
    ));
    steps.push(CS(
      `<b>Yorum.</b> P'den geçen yollar sayılırken iki parçanın yol sayıları neden çarpılır?`,
      mkOptions(rng,
        { html: 'Her A→P yolu, her P→B yolu ile birleştirilebilir; seçimler çarpılır (temel sayma ilkesi)' },
        [
          { html: 'İki sayı toplanır, çünkü yol ya ilk parçada ya ikinci parçada bitmiştir' },
          { html: "Çünkü P'den geçen yollar, toplam yolların her zaman yarısıdır" },
          { html: 'Çünkü P→B yolları A→P yollarının tersidir' },
        ]),
      'Yolun ilk parçasını seçmek ve ikinci parçasını seçmek ardışık iki seçimdir; aynı yolun iki parçası olduğundan toplanmaz, çarpılır.',
    ));
    return {
      title: 'Kafes yolları · A → B',
      statement: stmt + srcNote(spec.src),
      viz: g0,
      steps,
      data: { results: [c.total, c.through, c.avoid].map((x) => x.toString()) },
      solution: `(a) <b>${fm(c.total)}</b> · (b) ${fm(c.first)}·${fm(c.second)} = <b>${fm(c.through)}</b> · (c) <b>${fm(c.avoid)}</b>.`,
    };
  }

  function latGen(rng) {
    for (let t = 0; t < 400; t++) {
      const cols = rng.int(3, 6), rows = rng.int(2, 5);
      if (cols + rows > 9) continue;
      const via = [rng.int(1, cols - 1), rng.int(1, rows - 1)];
      const c = latCalc({ cols, rows, via });
      if (c.through * 5n < c.total || c.through * 5n > c.total * 4n) continue; // %20–%80
      if (c.through === c.avoid) continue;
      if (cols === 4 && rows === 3 && via[0] === 2 && via[1] === 2) continue; // notlardaki örnek yalnız "notes" ile
      return { cols, rows, via };
    }
    throw new Error('uygun kafes problemi bulunamadı');
  }

  PT.registerDrill({
    id: 'lattice-paths',
    topic: '1.7',
    title: 'Kafes yolları · A → B',
    description: 'Sağ/yukarı adımlı kafes yolları: C(r+u, r); belirli noktadan geçen (iki parçanın çarpımı) ve geçmeyen (tümleyen) yollar. Kafes DP\'siyle doğrulanır.',
    options: [{ key: 'notes', label: 'Ders notundaki örneği kullan (4 sağ, 3 yukarı; H1 s.102–105)', type: 'checkbox', default: false }],
    NOTES: LNOTES,
    build: (spec, rng) => latBuild(spec, rng || PT.rng(1)),
    gen: latGen,
    calc: latCalc,
    dpPaths,
    brute: latBrute,
    generate(rng, opts) {
      opts = opts || {};
      const spec = opts.notes ? LNOTES[0] : latGen(rng);
      return latBuild(spec, rng);
    },
  });
})();
