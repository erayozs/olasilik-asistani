/* Adım adım interaktif anlatım — 4.5 Binomdan Poisson'a (H6 s.73–90; H7 s.47–66; H8 s.20).
   PT.registerWalk({ topic: '4.5', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = ders notu örnekleri (H7 s.63–64 ABD depremleri, H7 s.65 yılda 104 deprem, H6 s.78–79 kusurlu vidalar, H8 s.20 soğuk algınlığı ilacı);
   başka seed = PT.rng(seed) ile yeni temiz sayılar (🎲 düğmesi).
   Saf kısım (PMF hesapları, yakınsama metrikleri, scenario) Node'da test edilir: tests/walk-binom-poisson.test.js.
   DOM yalnızca mount() içinde kullanılır. */
(function () {
  const PT = window.PT;

  // ------------------------------------------------------------------ saf matematik yardımcıları
  function logFact(n) {
    let s = 0;
    for (let i = 2; i <= n; i++) s += Math.log(i);
    return s;
  }
  function binomPmf(n, p, k) {
    if (k < 0 || k > n) return 0;
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    const lp = logFact(n) - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p);
    return Math.exp(lp);
  }
  function poissonPmf(lam, k) {
    if (k < 0 || lam < 0) return 0;
    if (lam === 0) return k === 0 ? 1 : 0;
    let term = Math.exp(-lam);
    for (let i = 1; i <= k; i++) term = (term * lam) / i;
    return term;
  }
  function binomCdf(n, p, k) {
    let s = 0;
    for (let i = 0; i <= Math.min(n, k); i++) s += binomPmf(n, p, i);
    return Math.min(1, s);
  }
  function poissonCdf(lam, k) {
    let s = 0;
    for (let i = 0; i <= k; i++) s += poissonPmf(lam, i);
    return Math.min(1, s);
  }
  function maxDiff(n, p, lam) {
    const hi = Math.max(n, Math.ceil(lam + 6 * Math.sqrt(Math.max(lam, 1)) + 8));
    let m = 0;
    for (let k = 0; k <= Math.min(hi, 120); k++) {
      const d = Math.abs(binomPmf(n, p, k) - poissonPmf(lam, k));
      if (d > m) m = d;
    }
    return m;
  }
  // H7 s.49 limit çarpanları: P_Bin(k) = A(n,k) * (lam^k/k!) * B(n) / C(n,k)
  function limitFactors(n, lam, k) {
    const p = lam / n;
    let fall = 1;
    for (let j = 0; j < k; j++) fall *= (n - j) / n;
    const powN = Math.pow(1 - p, n);
    const powK = Math.pow(1 - p, k);
    const exactLam = Math.exp(-lam);
    return { p, fall, powN, powK, exactLam, binK: binomPmf(n, p, k), poisK: poissonPmf(lam, k) };
  }
  function bayesPoisson(prior, lam1, lam0, k) {
    const l1 = poissonPmf(lam1, k);
    const l0 = poissonPmf(lam0, k);
    const num = l1 * prior;
    const den = num + l0 * (1 - prior);
    return { l1, l0, num, den, post: num / den, lr: l1 / l0 };
  }

  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  const f4 = (x) => Number(x).toFixed(4);
  const f3 = (x) => Number(x).toFixed(3);
  const f2 = (x) => Number(x).toFixed(2);
  const dec = (x, p = 4) => String(parseFloat(Number(x).toFixed(p)));

  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ senaryo üreticisi (saf, DOM yok)
  const DEF_PROCESS = {
    ctx: 'Batı ABD\'de depremler (H7 s.63–64)',
    rate: 2, rateUnit: 'hafta', t: 2, tLabel: '2 hafta', lam: 4, k: 3, waitT: 1,
  };
  const DEF_APPROX = {
    ctx: 'Kusurlu vidalar (H6 s.78–79)',
    item: 'vida', succ: 'kusurlu', n: 10, p: 0.01, lam: 0.1, k: 2,
  };
  const DEF_BAYES = {
    ctx: 'Soğuk algınlığı ilacı (H8 s.20)',
    evName: 'ilaç yararlı (B)', obsName: 'bir yılda 2 nezle (C)',
    prior: 0.75, lam1: 3, lam0: 5, k: 2,
  };

  function makeFormulaQ(r, def) {
    const bank = [
      {
        q: 'X ~ Poisson(λ) için "hiç olay olmaması" olasılığı P(X = 0) aşağıdakilerden hangisidir?',
        opts: ['e<sup>−λ</sup>', '0', '1 − e<sup>−λ</sup>', 'λ · e<sup>−λ</sup>'],
        ans: 0,
        ex: 'k = 0 koyulunca λ<sup>0</sup> = 1 ve 0! = 1 olur ⇒ P(X = 0) = e<sup>−λ</sup> (H7 s.47).',
        why: { 1: '0! = 1 ve λ<sup>0</sup> = 1 olduğundan sonuç 0 değil e<sup>−λ</sup>\'dır.', 2: '1 − e<sup>−λ</sup> "en az 1 olay" P(X ≥ 1) olasılığıdır.', 3: 'λ·e<sup>−λ</sup>, P(X = 1)\'dir.' },
      },
      {
        q: 'X ~ Poisson(λ = 3) için P(X = 2) biliniyorsa özyinelemeyle (Eq. 7.6) P(X = 3) nasıl bulunur?',
        opts: ['P(X = 3) = (3 / 3) · P(X = 2) = P(X = 2)', 'P(X = 3) = (3 / 2) · P(X = 2)', 'P(X = 3) = 3 · P(X = 2)', 'P(X = 3) = e<sup>−3</sup> · P(X = 2)'],
        ans: 0,
        ex: 'Eq. (7.6): P(X = i + 1) = [λ/(i + 1)] P(X = i). i = 2, λ = 3 için çarpan 3/3 = 1 ⇒ P(3) = P(2)!',
        why: { 1: 'Payda i değil i + 1 = 3 olmalıdır.', 2: '(i + 1) = 3\'e bölmeyi unutma.', 3: 'e<sup>−λ</sup> tüm terimlerde ortaktır, oranda sadeleşir.' },
      },
      {
        q: 'Poisson(λ) formülündeki k! paydası sezgisel olarak nereden gelir?',
        opts: [
          'k olayın zaman aralığı ya da n deneme içindeki sırasının önemsiz olmasından (C(n, k) içindeki 1/k!)',
          'E[X] = λ değerini büyütmek için',
          'Varyansın λ² olmasını sağlamak için',
          'Yalnızca k ≥ 2 iken tanımlı olmasından',
        ],
        ans: 0,
        ex: 'Binom katsayısı C(n, k) = n(n−1)⋯(n−k+1) / k! içindeki 1/k!, k olayın hangi sırada geldiğini dikkate almadığımız için kalır (H7 s.49).',
        why: { 1: 'k! toplam olasılığı 1 yapan seri katsayısıdır ve sıra düzeltmesinden gelir.', 2: 'Poisson varyansı λ² değil λ\'dır.', 3: '0! = 1 ve 1! = 1 olduğu için her k ≥ 0 için tanımlıdır.' },
      },
    ];
    const item = def ? bank[0] : r.pick(bank);
    return mcq(r, item.q, item.opts, item.ans, item.ex, item.why, { optw: 180 });
  }

  function makeScaleQ(r, def) {
    if (def) {
      return mcq(
        r,
        'Ders notu (H7 s.65): Bir bölgede depremler yılda ortalama <b>104 deprem</b> hızıyla Poisson süreci oluşturuyor (1 yıl = 52 hafta). Belirli bir haftada en çok 1 deprem olma olasılığı nedir?',
        ['3e<sup>−2</sup> ≈ 0.406', '105e<sup>−104</sup>', '2e<sup>−2</sup> ≈ 0.271', '1 − 3e<sup>−2</sup> ≈ 0.594'],
        0,
        'λ = 104/yıl ve t = 1/52 yıl ⇒ λt = 2. P(X ≤ 1) = e<sup>−2</sup> + 2e<sup>−2</sup> = 3e<sup>−2</sup> ≈ 0.406 (H7 s.65).',
        {
          1: 'Zaman birimini haftaya ölçeklemeyi unuttun: t = 1/52 yıl ⇒ λt = 104/52 = 2.',
          2: 'P(X = 0) = e<sup>−2</sup> terimini unuttun; 2e<sup>−2</sup> yalnızca P(X = 1)\'dir.',
          3: '1 − 3e<sup>−2</sup>, P(X ≥ 2) (en az 2 deprem) olasılığıdır.',
        },
        { optw: 160 }
      );
    }
    const sc = r.pick([
      { rate: 6, rUnit: 'saat', tTxt: '20 dakika (1/3 saat)', tNum: '1/3', lam: 2 },
      { rate: 12, rUnit: 'saat', tTxt: '15 dakika (1/4 saat)', tNum: '1/4', lam: 3 },
      { rate: 1.5, rUnit: 'gün', tTxt: '2 gün', tNum: '2', lam: 3 },
      { rate: 0.5, rUnit: 'hafta', tTxt: '4 hafta', tNum: '4', lam: 2 },
    ]);
    const pLe1 = (1 + sc.lam) * Math.exp(-sc.lam);
    return mcq(
      r,
      `Bir çağrı merkezine hızı <b>λ = ${sc.rate} / ${sc.rUnit}</b> olan Poisson süreciyle arama geliyor. <b>${sc.tTxt}</b> içinde en çok 1 arama gelme olasılığı nedir?`,
      [
        `${1 + sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(pLe1)}`,
        `${1 + sc.rate}e<sup>−${sc.rate}</sup> (ölçeklemeden)`,
        `${sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(sc.lam * Math.exp(-sc.lam))}`,
        `1 − ${1 + sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(1 - pLe1)}`,
      ],
      0,
      `λt = ${sc.rate} × (${sc.tNum}) = ${sc.lam} ⇒ P(X ≤ 1) = e<sup>−${sc.lam}</sup> + ${sc.lam}e<sup>−${sc.lam}</sup> = ${1 + sc.lam}e<sup>−${sc.lam}</sup> ≈ ${f3(pLe1)}.`,
      {
        1: `Zaman birimini ölçeklemeyi unuttun: λt = ${sc.rate} × ${sc.tNum} = ${sc.lam}.`,
        2: `P(X = 0) = e<sup>−${sc.lam}</sup> terimini eklemeyi unuttun.`,
        3: `Bu P(X ≥ 2) olasılığıdır; "en çok 1" = P(0) + P(1).`,
      },
      { optw: 170 }
    );
  }

  function genProcess(r) {
    const bank = [
      { ctx: 'Bir kavşakta arıza bildirimleri', rate: 1.5, rateUnit: 'gün', t: 2, tLabel: '2 gün', lam: 3, k: 2, waitT: 1 },
      { ctx: 'Sunucuya gelen kritik hata kayıtları', rate: 1, rateUnit: 'saat', t: 2, tLabel: '2 saat', lam: 2, k: 2, waitT: 1 },
      { ctx: 'Acil servise gelen ambulanslar', rate: 0.5, rateUnit: 'saat', t: 3, tLabel: '3 saat', lam: 1.5, k: 2, waitT: 2 },
      { ctx: 'Bir şantiyede küçük ekipman arızaları', rate: 2.5, rateUnit: 'hafta', t: 2, tLabel: '2 hafta', lam: 5, k: 3, waitT: 1 },
      { ctx: 'Bir limana gelen yük gemileri', rate: 1, rateUnit: 'gün', t: 3, tLabel: '3 gün', lam: 3, k: 3, waitT: 1 },
    ];
    return Object.assign({}, r.pick(bank));
  }

  function genApprox(r) {
    const bank = [
      { ctx: 'Üretim hattı kontrolü', item: 'çip', succ: 'kusurlu', n: 100, p: 0.015, lam: 1.5, k: 2 },
      { ctx: 'Baskı kalite denetimi', item: 'sayfa', succ: 'hatalı', n: 200, p: 0.01, lam: 2, k: 2 },
      { ctx: 'Sigorta portföyü', item: 'poliçe', succ: 'hasarlı', n: 250, p: 0.008, lam: 2, k: 3 },
      { ctx: 'E-ticaret paketleme', item: 'koli', succ: 'eksik', n: 100, p: 0.01, lam: 1, k: 2 },
      { ctx: 'Sunucu bellek modülleri', item: 'modül', succ: 'arızalı', n: 400, p: 0.005, lam: 2, k: 2 },
    ];
    return Object.assign({}, r.pick(bank));
  }

  function genBayes(r) {
    const bank = [
      { ctx: 'Yeni kalite filtresi (not kalıbı)', evName: 'filtre etkili (B)', obsName: 'bir günde 1 arıza (C)', prior: 0.6, lam1: 1, lam0: 3, k: 1 },
      { ctx: 'Ağ güvenlik yaması (not kalıbı)', evName: 'yama etkili (B)', obsName: 'bir haftada 2 saldırı (C)', prior: 0.7, lam1: 2, lam0: 4, k: 2 },
      { ctx: 'İki farklı mevsim (not kalıbı)', evName: 'sakin sezon (B)', obsName: 'bir günde 1 talep (C)', prior: 0.5, lam1: 1, lam0: 4, k: 1 },
      { ctx: 'Yeni bakım programı (not kalıbı)', evName: 'program başarılı (B)', obsName: 'bir ayda 2 duruş (C)', prior: 0.8, lam1: 2, lam0: 5, k: 2 },
    ];
    return Object.assign({}, r.pick(bank));
  }

  function makeTreeQs(r, def) {
    const pool = [
      {
        q: 'Bir torbada 12 kırmızı, 8 mavi top var. <b>Yerine koymadan</b> 5 top seçildiğinde kırmızı sayısı X hangi dağılıma uyar?',
        opts: ['Hypergeometric(5, 20, 12)', 'Binomial(5, 0.6)', 'Poisson(3)', 'Negative Binomial(5, 0.6)'],
        ans: 0,
        ex: 'Sabit n = 5, 2 renk ama <b>yerine koymadan</b> (bağımlı) ⇒ Hypergeometric.',
        why: { 1: 'Yerine koymadan çekimde olasılık her çekimde değişir, binom olmaz.', 2: 'N = 20 küçük ve p = 0.6 büyük; nadir olay değil.', 3: 'Deneme sayısı sabit (5), belirli başarı sayısına kadar bekleme yok.' },
      },
      {
        q: 'Bir sunucuya dakikada ortalama 2.4 istek geliyor (sabit hız, ayrık aralıklar bağımsız). Gelecek 5 dakikadaki istek sayısı hangi dağılıma uyar?',
        opts: ['Poisson(λt = 12)', 'Binomial(5, 2.4)', 'Geometric(1/2.4)', 'Multinomial'],
        ans: 0,
        ex: 'Sabit hızla sürekli zaman aralığında sayım ⇒ Poisson(λt = 2.4 × 5 = 12).',
        why: { 1: 'Olasılık p = 2.4 olamaz (p ≤ 1)!', 2: 'Geometrik ilk başarıya kadar kesikli deneme sayısını sayar.', 3: 'Kategorilere ayırma yok, zaman aralığında toplam sayım var.' },
      },
      {
        q: 'Her atışta bağımsız olarak 0.25 olasılıkla isabet sağlayan sporcunun <b>3. isabeti</b> bulana kadar yaptığı toplam atış sayısı hangi dağılıma uyar?',
        opts: ['Negative Binomial(r = 3, p = 0.25)', 'Binomial(n = 3, p = 0.25)', 'Geometric(p = 0.25)', 'Hypergeometric'],
        ans: 0,
        ex: 'r = 3. başarıya kadar toplam deneme sayısı ⇒ Negative Binomial(3, 0.25).',
        why: { 1: 'Binomial sabit 3 atıştaki isabet sayısını sayar; burada atış sayısı rastgele.', 2: 'Geometrik yalnız ilk başarı (r = 1) içindir.', 3: 'Sonlu kitleden iadesiz çekim yok.' },
      },
      {
        q: 'Bir kutuda 4 kırmızı, 5 beyaz, 6 siyah top var. <b>Yerine koymadan</b> 4 top seçildiğinde renk sayıları (X₁, X₂, X₃) hangi dağılıma uyar?',
        opts: ['Multivariate Hypergeometric', 'Multinomial', 'Hypergeometric (2 sınıflı)', 'Poisson'],
        ans: 0,
        ex: 'k = 3 kategori + <b>iadesiz</b> seçim ⇒ Multivariate Hypergeometric (H7 s.82).',
        why: { 1: 'Multinomial iadeli / bağımsız denemeler içindir.', 2: '3 renk olduğu için 2 sınıflı hipergeometrik yetmez.', 3: 'Sonlu kitleden iadesiz çekim.' },
      },
    ];
    const picked = def ? [pool[0], pool[1]] : r.shuffle(pool).slice(0, 2);
    return picked.map((p) => mcq(r, p.q, p.opts, p.ans, p.ex, p.why, { optw: 190 }));
  }

  function makeQuiz(r, def) {
    const lamA = def ? 2 : r.pick([1.5, 2, 3]);
    const tA = def ? 3 : r.pick([2, 3, 4]);
    const lamB = def ? 4 : r.pick([4, 9, 16]);
    const sdB = Math.sqrt(lamB);
    const nC = def ? 20 : r.pick([16, 20, 30]);
    const pC = 0.5;
    const lamD = def ? 0.5 : r.pick([0.5, 1, 2]);
    return [
      mcq(
        r,
        `Bir süreçte hız λ = ${lamA} / saat. Gelecek <b>${tA} saatte</b> hiç olay olmama olasılığı P(N(${tA}) = 0) nedir?`,
        [`e<sup>−${dec(lamA * tA)}</sup>`, `e<sup>−${dec(lamA)}</sup>`, `1 − e<sup>−${dec(lamA * tA)}</sup>`, `${dec(lamA * tA)}e<sup>−${dec(lamA * tA)}</sup>`],
        0,
        `λt = ${lamA} × ${tA} = ${dec(lamA * tA)} ⇒ P(N(${tA}) = 0) = e<sup>−${dec(lamA * tA)}</sup>.`,
        {
          1: `Süre t = ${tA} saat ile çarpmayı unuttun!`,
          2: `1 − e<sup>−λt</sup> "en az 1 olay" olasılığıdır.`,
          3: `Bu P(N(${tA}) = 1) olasılığıdır.`,
        },
        { optw: 150 }
      ),
      mcq(
        r,
        `X ~ Binomial(n = ${nC}, p = ${pC}) için Poisson(λ = ${nC * pC}) yaklaşımı neden <b>uygun değildir</b>?`,
        [
          `p = ${pC} küçük değildir; binom varyansı ${nC * pC * (1 - pC)} iken Poisson varyansı ${nC * pC} olur (iki kat fazla!)`,
          `n = ${nC} tek sayı olmadığı için`,
          `λ = ${nC * pC} tam sayı olduğu için`,
          `Aslında mükemmel bir yaklaşımdır, her zaman kullanılabilir`,
        ],
        0,
        `Poisson yaklaşımı için p küçük olmalıdır; p = 0.5 iken np(1−p) = 0.5·np ≠ np olduğundan yayılım ciddi biçimde bozulur.`,
        {
          1: 'n\'nin tek/çift olmasıyla ilgisi yoktur.',
          2: 'λ tam sayı olabilir (ör. λ = 2, 4); sorun p\'nin büyük olmasıdır.',
          3: 'p büyükse Poisson yaklaşımı ciddi hata verir!',
        }
      ),
      mcq(
        r,
        `X ~ Poisson(λ = ${lamB}) rastgele değişkeninin <b>standart sapması SD(X)</b> kaçtır?`,
        [String(sdB), String(lamB), String(lamB * lamB), String(1 / sdB)],
        0,
        `Poisson(λ) için Var(X) = λ = ${lamB} ⇒ SD(X) = √λ = √${lamB} = ${sdB}.`,
        {
          1: `${lamB} varyanstır (Var(X) = λ); standart sapma için karekök al!`,
          2: 'Karesi değil karekökü alınır.',
          3: 'Tersi değil √λ alınır.',
        },
        { optw: 120 }
      ),
      mcq(
        r,
        `X ~ Poisson(λ = ${lamD}) iken "en az 1 olay" olasılığı P(X ≥ 1) hangisidir?`,
        [`1 − e<sup>−${lamD}</sup>`, `e<sup>−${lamD}</sup>`, `1 − ${lamD}e<sup>−${lamD}</sup>`, `${lamD}e<sup>−${lamD}</sup>`],
        0,
        `P(X ≥ 1) = 1 − P(X = 0) = 1 − e<sup>−${lamD}</sup> (H7 s.53).`,
        {
          1: 'Bu P(X = 0) (hiç olay olmaması).',
          2: '1 − P(X = 1) değil 1 − P(X = 0) alınır.',
          3: 'Bu P(X = 1) olasılığıdır.',
        },
        { optw: 140 }
      ),
      mcq(
        r,
        'Bir mağazaya gelen müşterilerin sayısı saatte ortalama 4 (Poisson). İlk 2 saatte hiç müşteri gelmemiş olması, 3. saatte gelecek müşteri sayısının dağılımını nasıl etkiler?',
        [
          'Etkilemez: 3. saatteki müşteri sayısı yine Poisson(4) dağılır (ayrık aralıklar bağımsızdır)',
          '3. saatte ortalama 12 müşteri beklenir (telafi etkisi)',
          '3. saatte ortalama 0\'a düşer',
          'Binomial dağılıma dönüşür',
        ],
        0,
        'Poisson sürecinin 3. varsayımı (H7 s.60–61): çakışmayan (nonoverlapping) aralıklardaki olay sayıları birbirinden bağımsızdır.',
        {
          1: 'Sürecin "telafi etme" hafızası yoktur; ayrık aralıklar bağımsızdır.',
          2: 'Önceki aralıkta 0 olması sonraki aralığın hızını değiştirmez.',
          3: 'Aynı Poisson(4) dağılımı geçerlidir.',
        }
      ),
    ];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    const proc = def ? Object.assign({}, DEF_PROCESS) : genProcess(r);
    const appr = def ? Object.assign({}, DEF_APPROX) : genApprox(r);
    const bay = def ? Object.assign({}, DEF_BAYES) : genBayes(r);

    // Türetilmiş kesin değerler
    const procP0 = poissonPmf(proc.lam, 0);
    const procP1 = poissonPmf(proc.lam, 1);
    const procP2 = poissonPmf(proc.lam, 2);
    const procLe = poissonCdf(proc.lam, proc.k - 1);
    const procGe = 1 - procLe;
    const procWait = Math.exp(-proc.rate * proc.waitT);

    const apprBin = 1 - binomCdf(appr.n, appr.p, appr.k - 1);
    const apprPois = 1 - poissonCdf(appr.lam, appr.k - 1);
    const apprP0 = poissonPmf(appr.lam, 0);

    const bayRes = bayesPoisson(bay.prior, bay.lam1, bay.lam0, bay.k);

    return {
      seed, def,
      proc: Object.assign(proc, { p0: procP0, p1: procP1, p2: procP2, pLe: procLe, pGe: procGe, pWait: procWait }),
      appr: Object.assign(appr, { pBin: apprBin, pPois: apprPois, p0: apprP0 }),
      bay: Object.assign(bay, bayRes),
      formulaQ: makeFormulaQ(rs, def),
      scaleQ: makeScaleQ(rs, def),
      treeQs: makeTreeQs(rs, def),
      quiz: makeQuiz(rs, def),
    };
  }

  // ================================================================== DOM
  const STEPS = [
    { t: 'Neden Poisson?' },
    { t: 'Canlı yakınsama' },
    { t: 'Formül parçaları', sc: true },
    { t: 'Zaman ölçekleme (λt)', sc: true },
    { t: 'Not örneği', sc: true },
    { t: 'Kendi sayılarınla dene', sc: true },
    { t: 'Poisson + Bayes', sc: true },
    { t: 'Karar ağacı', sc: true },
    { t: 'Özet ve tuzak testi', sc: true },
  ];

  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('bp-walk-style')) return;
    const st = document.createElement('style');
    st.id = 'bp-walk-style';
    st.textContent = `
      .bp-stat { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 8px; margin: 10px 0; }
      .bp-stat > div { background: var(--bg); border: 1px solid var(--line); border-radius: 9px; padding: 7px 10px; }
      .bp-stat .k { font-size: 11.5px; color: var(--muted); display: block; }
      .bp-stat .v { font: 700 16px var(--mono); color: var(--ink); }
      .bp-leg { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12.5px; color: var(--muted); margin: 4px 0 8px; align-items: center; }
      .bp-sw { display: inline-block; width: 12px; height: 12px; border-radius: 3px; vertical-align: -2px; margin-right: 4px; }
      .bp-sw.bin { background: var(--c-conf); opacity: 0.72; }
      .bp-sw.pois { border: 2px solid var(--c-acc); background: transparent; }
      .bp-frames { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0; }
      .bp-frames button { font: 600 12px var(--mono); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); cursor: pointer; }
      .bp-frames button.on { background: var(--acc); border-color: var(--acc); color: #fff; }
      .bp-tree-node { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 12px; margin: 8px 0; }
      .bp-tree-path { font-size: 12.5px; color: var(--muted); margin-bottom: 6px; }
      .bp-tree-ans { border-left: 4px solid var(--good); background: var(--good-soft); padding: 10px 12px; border-radius: 0 9px 9px 0; margin-top: 8px; }
      .bp-badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 650; }
      .bp-badge.ok { background: var(--good-soft); color: var(--good); }
      .bp-badge.mid { background: var(--warn-soft); color: var(--warn); }
      .bp-badge.bad { background: var(--bad-soft); color: var(--bad); }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;
  const frac = (a, b) => `<span class="w-frac"><span>${a}</span><span>${b}</span></span>`;
  const num = (v) => {
    const s = String(v).trim().replace(',', '.');
    if (s === '') return NaN;
    if (s.includes('/')) {
      const parts = s.split('/');
      if (parts.length === 2) {
        const a = Number(parts[0]), b = Number(parts[1]);
        if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) return a / b;
      }
    }
    const x = Number(s);
    return Number.isFinite(x) ? x : NaN;
  };
  const near = (x, a, tol) => Math.abs(x - a) <= tol;

  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="?" aria-label="cevap">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Kontrol</button><button class="btn ghost sm">Göster</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const x = num(inp.value);
      if (Number.isNaN(x)) { fb.className = 'w-fb bad'; fb.innerHTML = 'Geçerli bir sayı yaz (ondalık ya da a/b kesir olur).'; return; }
      if (near(x, sp.ans, sp.tol || 1e-6)) { ok('✓ ' + (sp.ok || 'Doğru!')); return; }
      const tr = (sp.traps || []).find((t) => t[0](x));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Henüz değil, tekrar dene.');
    };
    bs[0].onclick = check;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    bs[1].onclick = () => { inp.value = sp.show; ok('→ ' + sp.sol); };
  }

  function mountMcq(slot, sp, onFirst) {
    slot.className = 'w-mcq';
    slot.innerHTML = `<div class="w-mq">${sp.q}</div><div class="w-opts"${sp.optw ? ` style="--optw:${sp.optw}px"` : ''}>${sp.opts.map((o, i) => `<button class="w-opt" data-i="${i}">${o}</button>`).join('')}</div><div class="w-fb"></div>`;
    const fb = slot.querySelector('.w-fb');
    let first = true;
    slot.querySelectorAll('.w-opt').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, right = i === sp.ans;
      slot.querySelectorAll('.w-opt').forEach((x) => x.classList.remove('right', 'wrong'));
      b.classList.add(right ? 'right' : 'wrong');
      fb.className = 'w-fb ' + (right ? 'ok' : 'bad');
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Bu değil, tekrar dene.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chain(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountQ($(el, '#wq' + (i + 1)), sp, () => { if (sp.after) sp.after(); if (++solved === specs.length && done) done(); }));
  }
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  // Binom + (isteğe bağlı) Poisson karşılaştırma SVG çizici
  function drawBarsSvg(svg, cfg) {
    const ks = cfg.ks, bin = cfg.bin, pois = cfg.pois, hl = new Set(cfg.hl || []);
    const W = 680, H = 225, L = 44, R = 14, T = 18, B = 34;
    const maxV = Math.max(0.05, ...bin, ...(pois || [0])) * 1.15;
    const bw = (W - L - R) / ks.length;
    const Y = (v) => T + (1 - v / maxV) * (H - T - B);
    let g = '';
    for (let j = 0; j <= 4; j++) {
      const v = (maxV * j) / 4;
      g += `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)"/>`;
      g += `<text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v.toFixed(2)}</text>`;
    }
    const pts = [];
    ks.forEach((k, i) => {
      const x0 = L + i * bw;
      const pad = bw * 0.14;
      const w = Math.max(3, bw - 2 * pad);
      const bv = bin[i] || 0;
      const yB = Y(bv), hB = Math.max(0, H - B - yB);
      const fill = hl.has(k) ? 'var(--good)' : 'var(--c-conf)';
      g += `<rect x="${(x0 + pad).toFixed(1)}" y="${yB.toFixed(1)}" width="${w.toFixed(1)}" height="${hB.toFixed(1)}" rx="2.5" fill="${fill}" opacity="${hl.has(k) ? '0.88' : '0.68'}"/>`;
      if (pois) {
        const pv = pois[i] || 0;
        const yP = Y(pv), hP = Math.max(0, H - B - yP);
        g += `<rect x="${(x0 + pad * 1.6).toFixed(1)}" y="${yP.toFixed(1)}" width="${Math.max(2, bw - 3.2 * pad).toFixed(1)}" height="${hP.toFixed(1)}" rx="2" fill="none" stroke="var(--c-acc)" stroke-width="2"/>`;
        pts.push(`${(x0 + bw / 2).toFixed(1)},${yP.toFixed(1)}`);
      }
      if (ks.length <= 16 || k % 2 === 0) {
        g += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${H - B + 16}" text-anchor="middle">${k}</text>`;
      }
    });
    if (pois && pts.length > 1) {
      g += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--c-acc)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.8"/>`;
    }
    g += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--muted)"/>`;
    g += `<text x="${W - R}" y="${H - 4}" text-anchor="end">k (başarı / olay sayısı)</text><text x="4" y="12">P(X = k)</text>`;
    svg.innerHTML = g;
  }

  // ---------------- 1 · Neden Poisson? (n, p slider'ları + Binom çubuk grafiği)
  function s1(el) {
    el.innerHTML = `${kick('Sezgi · Binomun sınırı')}<h2>Neden Poisson dağılımına ihtiyaç var?</h2>
    <p>Bir kitap sayfasında <b>n = 1000</b> harf olduğunu ve her harfin binde 2 (<b>p = 0.002</b>) olasılıkla yanlış basıldığını düşün. Binom formülü <code>C(1000, k)·0.002<sup>k</sup>·0.998<sup>1000−k</sup></code> gerektirir — hem <code>1000!</code> dev gibi, hem çoğu zaman gerçek <code>n</code>'yi bile bilmeyiz (ör. bir günde postaneye <i>gelebilecek</i> toplam kişi sayısı kaç?).</p>
    <p>Aşağıdaki <b>n</b> ve <b>p</b> kaydırıcılarıyla Binom çubuk grafiğini oyna. <b>n büyüyüp p küçüldüğünde</b> kırmızı çerçeveli Poisson(λ = np) dağılımının binomun üstüne nasıl oturduğunu izle:</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>n (deneme sayısı) = <b id="vn1">20</b><input type="range" id="rn1" min="5" max="100" step="1" value="20" aria-label="n"></div>
        <div>p (başarı olasılığı) = <b id="vp1">0.10</b><input type="range" id="rp1" min="0.01" max="0.50" step="0.01" value="0.10" aria-label="p"></div>
      </div>
      <div class="w-row" style="margin:6px 0 8px">
        <button class="btn ghost sm" data-pre="10,0.5">Yazı-tura (10, 0.50)</button>
        <button class="btn ghost sm" data-pre="40,0.05">Nadir olay (40, 0.05)</button>
        <button class="btn ghost sm" data-pre="100,0.02">Çok nadir (100, 0.02)</button>
      </div>
      <div class="bp-leg"><span><i class="bp-sw bin"></i>Binomial(n, p)</span><span><i class="bp-sw pois"></i>Poisson(λ = np)</span><span id="q1"></span></div>
      <svg class="w-chart" id="c1" viewBox="0 0 680 225" role="img" aria-label="Binom ve Poisson PMF karşılaştırması"></svg>
      <div class="bp-stat" id="st1"></div>
    </div>
    <div class="w-callout"><b>İpucu:</b> Binomun varyansı <b>np(1 − p)</b>, Poisson'unki ise <b>λ = np</b>'dir. <b>p küçükken</b> (1 − p) ≈ 1 olur, dolayısıyla iki dağılımın hem ortalaması hem yayılımı neredeyse çakışır! p = 0.50 dene: varyanslar yarı yarıya farklıdır.</div>`;

    function draw() {
      const n = +$(el, '#rn1').value, p = +$(el, '#rp1').value;
      const lam = n * p, vBin = lam * (1 - p), mode = Math.floor((n + 1) * p);
      $(el, '#vn1').textContent = n;
      $(el, '#vp1').textContent = p.toFixed(2);
      const kMax = Math.min(n, Math.max(10, Math.ceil(lam + 4 * Math.sqrt(Math.max(lam, 1)) + 2)));
      const ks = [], bin = [], pois = [];
      for (let k = 0; k <= kMax; k++) { ks.push(k); bin.push(binomPmf(n, p, k)); pois.push(poissonPmf(lam, k)); }
      drawBarsSvg($(el, '#c1'), { ks, bin, pois });
      const err = maxDiff(n, p, lam);
      const badge = err < 0.01 ? '<span class="bp-badge ok">Harika yaklaşım ✓</span>' : err < 0.03 ? '<span class="bp-badge mid">Orta yaklaşım</span>' : '<span class="bp-badge bad">p çok büyük — yaklaşım kötü</span>';
      $(el, '#q1').innerHTML = badge;
      $(el, '#st1').innerHTML = `
        <div><span class="k">λ = np (E[X])</span><span class="v">${f2(lam)}</span></div>
        <div><span class="k">Var<sub>Bin</sub> = np(1−p)</span><span class="v">${f2(vBin)}</span></div>
        <div><span class="k">En olası k* = ⌊(n+1)p⌋</span><span class="v">${mode}</span></div>
        <div><span class="k">Maks. |Bin − Pois|</span><span class="v">${f4(err)}</span></div>`;
    }
    $(el, '#rn1').oninput = draw;
    $(el, '#rp1').oninput = draw;
    el.querySelectorAll('[data-pre]').forEach((b) => (b.onclick = () => {
      const [n, p] = b.dataset.pre.split(',');
      $(el, '#rn1').value = n; $(el, '#rp1').value = p; draw();
    }));
    draw();
  }

  // ---------------- 2 · Canlı yakınsama (λ sabit, n↑ p↓, "adım adım oynat")
  function s2(el, sc, regTimer) {
    const NS = [4, 6, 10, 20, 40, 100, 500];
    let lam = 2, idx = 0, playing = false, timer = null;

    el.innerHTML = `${kick('Yakınsama oynatıcısı · H7 s.48–50')}<h2>λ = np sabit kalsın: n ↑, p ↓ olunca ne olur?</h2>
    <p>Ortalamayı (<b>λ = np</b>) sabit tutup deneme sayısını <b>n ↑</b> artırdıkça her denemenin başarı olasılığı <b>p = λ/n ↓</b> küçülür. <b>"Adım adım oynat"</b> düğmesine bas ve Binom çubuklarının Poisson çerçevesine nasıl kilitlendiğini izle:</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <div class="w-row"><span>Sabit ortalama <b>λ = np</b>:</span><span class="w-seg" id="lseg">${[1, 2, 3, 4].map((v) => `<button data-l="${v}" class="${v === lam ? 'on' : ''}">${v}</button>`).join('')}</span></div>
        <div class="w-row">
          <button class="btn ghost sm" id="pPrev">◀ Önceki</button>
          <button class="btn primary sm" id="pPlay">▶ Adım adım oynat</button>
          <button class="btn ghost sm" id="pNext">Sonraki ▶</button>
        </div>
      </div>
      <div class="bp-frames" id="frames"></div>
      <div class="bp-leg"><span><i class="bp-sw bin"></i>Binomial(n, λ/n)</span><span><i class="bp-sw pois"></i>Limit: Poisson(λ)</span></div>
      <svg class="w-chart" id="c2" viewBox="0 0 680 225" role="img" aria-label="Binomun Poissona yakınsaması"></svg>
      <div class="bp-stat" id="st2"></div>
      <div class="w-callout" id="alg2" style="margin-bottom:0"></div>
    </div>`;

    const stop = () => { playing = false; if (timer) { clearInterval(timer); timer = null; } const b = $(el, '#pPlay'); if (b) b.textContent = '▶ Adım adım oynat'; };
    regTimer(stop);

    function draw() {
      const n = NS[idx], p = lam / n, kFocus = Math.min(2, n);
      const kMax = Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam) + 1));
      const ks = [], bin = [], pois = [];
      for (let k = 0; k <= kMax; k++) { ks.push(k); bin.push(binomPmf(n, p, k)); pois.push(poissonPmf(lam, k)); }
      drawBarsSvg($(el, '#c2'), { ks, bin, pois });
      $(el, '#frames').innerHTML = NS.map((v, j) => `<button class="${j === idx ? 'on' : ''}" data-j="${j}">n=${v}</button>`).join('');
      el.querySelectorAll('#frames button').forEach((b) => (b.onclick = () => { stop(); idx = +b.dataset.j; draw(); }));
      const err = maxDiff(n, p, lam);
      const lf = limitFactors(n, lam, kFocus);
      $(el, '#st2').innerHTML = `
        <div><span class="k">n (deneme)</span><span class="v">${n}</span></div>
        <div><span class="k">p = λ/n</span><span class="v">${p < 0.01 ? p.toFixed(4) : p.toFixed(3)}</span></div>
        <div><span class="k">Var<sub>Bin</sub> → λ</span><span class="v">${f3(lam * (1 - p))} → ${lam}</span></div>
        <div><span class="k">Maks. hata</span><span class="v" style="color:${err < 0.01 ? 'var(--good)' : 'var(--ink)'}">${f4(err)}</span></div>`;
      $(el, '#alg2').innerHTML = `<b>H7 s.49 limit çarpanları (k = ${kFocus} için):</b><br>
        <code>n(n−1)/n² = <b>${f4(lf.fall)}</b> → 1</code> · <code>(1 − λ/n)<sup>n</sup> = <b>${f4(lf.powN)}</b> → e<sup>−${lam}</sup> = ${f4(lf.exactLam)}</code> · <code>(1 − λ/n)<sup>${kFocus}</sup> = <b>${f4(lf.powK)}</b> → 1</code><br>
        <span class="w-note">Sonuç: P<sub>Bin</sub>(${kFocus}) = <b>${f4(lf.binK)}</b> · P<sub>Pois</sub>(${kFocus}) = <b>${f4(lf.poisK)}</b> (fark ${f4(Math.abs(lf.binK - lf.poisK))}).</span>`;
      $(el, '#pPrev').disabled = idx === 0;
      $(el, '#pNext').disabled = idx === NS.length - 1;
    }

    el.querySelectorAll('#lseg button').forEach((b) => (b.onclick = () => {
      stop(); lam = +b.dataset.l;
      el.querySelectorAll('#lseg button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    $(el, '#pPrev').onclick = () => { stop(); if (idx > 0) { idx--; draw(); } };
    $(el, '#pNext').onclick = () => { stop(); if (idx < NS.length - 1) { idx++; draw(); } };
    $(el, '#pPlay').onclick = () => {
      if (playing) { stop(); return; }
      if (idx === NS.length - 1) idx = 0;
      playing = true;
      $(el, '#pPlay').textContent = '⏸ Durdur';
      draw();
      timer = setInterval(() => {
        if (idx < NS.length - 1) { idx++; draw(); }
        else stop();
      }, 900);
    };
    draw();
  }

  // ---------------- 3 · Formül parçaları (tıklanabilir e^{-λ}, λ^k, k!)
  function s3(el, sc) {
    el.innerHTML = `${kick('Formül anatomisi · H7 s.47, 54–57, 66')}<h2>Poisson PMF'inin üç tıklanabilir parçası</h2>
    <p>Formüldeki herhangi bir parçaya dokun; ne anlama geldiğini ve Binom limitinin neresinden çıktığını gör:</p>
    <div class="w-box">
      <div class="w-formula">P(X = k) = <span class="w-part w-conf" data-p="exp">e<sup>−λ</sup></span> · ${frac('<span class="w-part w-var" data-p="pow">λ<sup>k</sup></span>', '<span class="w-part w-acc" data-p="fac">k!</span>')}</div>
      <div class="w-cards">
        <div class="w-card" data-p="exp" style="--c:var(--c-conf)"><div class="w-conf">e<sup>−λ</sup> · Hiç olay olmama çarpanı</div><p class="w-note">P(X = 0) = e<sup>−λ</sup>. Binomdaki (1 − λ/n)<sup>n</sup> limitinden gelir; tüm k = 0,1,2,… toplamının 1 olmasını sağlar (e<sup>−λ</sup>·e<sup>λ</sup> = 1).</p></div>
        <div class="w-card" data-p="pow" style="--c:var(--c-var)"><div class="w-var">λ<sup>k</sup> · Beklenen hızın k. kuvveti</div><p class="w-note">Her bir olay λ ağırlığı taşır. λ = E[X] = Var(X) (süreçte λt). k = 0 için λ<sup>0</sup> = 1 olur.</p></div>
        <div class="w-card" data-p="fac" style="--c:var(--c-acc)"><div class="w-acc">k! · Sıra düzeltmesi</div><p class="w-note">k olayın hangi sırada geldiği önemli değildir (C(n,k)'daki 1/k! paydası). 0! = 1 olduğu için k = 0 sorunsuz çalışır.</p></div>
      </div>
      <div class="w-row" style="margin-top:12px;justify-content:center;gap:14px">
        <label class="w-row" style="gap:6px">λ = <input class="w-in" id="fLam" type="text" value="2" style="width:68px"></label>
        <label class="w-row" style="gap:6px">k = <input class="w-in" id="fK" type="text" value="3" style="width:60px"></label>
        <span id="fOut" class="mono"></span>
      </div>
    </div>
    <div class="w-callout"><b>Hızlı özyineleme (Eq. 7.6, H7 s.66):</b> P(X = 0) = e<sup>−λ</sup> ile başla, sonraki her terim <code>P(k + 1) = [λ / (k + 1)] · P(k)</code>. Hesap makinesinde faktöriyel tekrarlamadan saniyeler içinde tablo çıkarır!</div>
    <div id="m3"></div>`;

    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    const upd = () => {
      const l = num($(el, '#fLam').value), k = Math.round(num($(el, '#fK').value));
      if (!(l > 0) || !(k >= 0) || k > 40) { $(el, '#fOut').textContent = 'λ > 0 ve 0 ≤ k ≤ 40 gir'; return; }
      const pv = poissonPmf(l, k);
      $(el, '#fOut').innerHTML = `e<sup>−${dec(l)}</sup>·${dec(l)}<sup>${k}</sup>/${k}! = <b>${f4(pv)}</b>`;
    };
    $(el, '#fLam').oninput = upd; $(el, '#fK').oninput = upd; upd();
    mountMcq($(el, '#m3'), sc.formulaQ);
  }

  // ---------------- 4 · Zaman ölçekleme (λt)
  function s4(el, sc) {
    el.innerHTML = `${kick('Poisson süreci · H7 s.59–65')}<h2>Süre t katına çıkarsa parametre λt olur</h2>
    <p>Olaylar zaman ekseninde sabit <b>λ</b> hızıyla, aynı anda iki olay olmayacak şekilde ve çakışmayan aralıklarda bağımsız olarak geliyorsa (H7 s.60–62), uzunluğu <b>t</b> olan herhangi bir aralıktaki olay sayısı <code>N(t) ~ Poisson(λt)</code> olur.</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Hız <b>λ</b> = <b id="rl4">2.0</b> olay / birim zaman<input type="range" id="sl4" min="0.5" max="4" step="0.5" value="2" aria-label="hız lambda"></div>
        <div>Pencere uzunluğu <b>t</b> = <b id="rt4">1.5</b> birim<input type="range" id="st4" min="0.5" max="4" step="0.5" value="1.5" aria-label="pencere t"></div>
      </div>
      <svg class="w-chart" id="tl4" viewBox="0 0 680 80" role="img" aria-label="Poisson süreci zaman çizgisi"></svg>
      <svg class="w-chart" id="c4" viewBox="0 0 680 205" role="img" aria-label="N(t) dağılımı"></svg>
      <p id="o4" class="w-note" style="margin-bottom:0"></p>
    </div>
    <div id="m4"></div>`;

    // Deterministik örnek olay zamanları (hız 1 için üstel aralıklar, ölçeklenecek)
    const r = PT.rng(4501);
    const unitEvs = [];
    let acc = 0;
    while (acc < 25) { acc += -Math.log(Math.max(1e-6, r())); unitEvs.push(acc); }

    function draw() {
      const rate = +$(el, '#sl4').value, t = +$(el, '#st4').value, lt = rate * t;
      $(el, '#rl4').textContent = rate.toFixed(1);
      $(el, '#rt4').textContent = t.toFixed(1);
      // zaman çizgisi [0, 4]
      const W = 680, L = 24, R = 24, X = (u) => L + (u / 4) * (W - L - R);
      let tg = `<rect x="${L}" y="16" width="${(X(t) - L).toFixed(1)}" height="36" rx="5" fill="var(--c-conf)" opacity="0.16" stroke="var(--c-conf)"/>`;
      tg += `<line x1="${L}" x2="${W - R}" y1="34" y2="34" stroke="var(--muted)" stroke-width="1.5"/>`;
      for (let u = 0; u <= 4; u++) tg += `<line x1="${X(u)}" x2="${X(u)}" y1="29" y2="39" stroke="var(--muted)"/><text x="${X(u)}" y="68" text-anchor="middle">t = ${u}</text>`;
      let inside = 0;
      unitEvs.forEach((z) => {
        const tm = z / rate;
        if (tm <= 4) {
          const inW = tm <= t;
          if (inW) inside++;
          tg += `<circle cx="${X(tm).toFixed(1)}" cy="34" r="4.5" fill="${inW ? 'var(--good)' : 'var(--muted)'}"/>`;
        }
      });
      tg += `<text x="${X(t) + 6}" y="27" style="fill:var(--c-conf);font-weight:700">[0, ${t.toFixed(1)}] · örnekte ${inside} olay</text>`;
      $(el, '#tl4').innerHTML = tg;

      const kMax = Math.max(8, Math.ceil(lt + 3.5 * Math.sqrt(lt) + 2));
      const ks = [], pv = [];
      for (let k = 0; k <= kMax; k++) { ks.push(k); pv.push(poissonPmf(lt, k)); }
      drawBarsSvg($(el, '#c4'), { ks, bin: pv, hl: [0] });
      $(el, '#o4').innerHTML = `Etkin parametre <b>λt = ${dec(lt)}</b> · E[N(t)] = Var(N(t)) = <b>${dec(lt)}</b> · <b>P(N(t) = 0) = e<sup>−${dec(lt)}</sup> = ${f4(Math.exp(-lt))}</b> (aynı zamanda ilk olaya kadar bekleme süresinin t'den büyük olma olasılığı P(T &gt; t), H7 s.64).`;
    }
    $(el, '#sl4').oninput = draw; $(el, '#st4').oninput = draw; draw();
    mountMcq($(el, '#m4'), sc.scaleQ);
  }

  // ---------------- 5 · Ders notu örneği adım adım (H7 s.63–64 / yeni seed)
  function s5(el, sc) {
    const P = sc.proc;
    const compKs = Array.from({ length: P.k }, (_, i) => i);
    el.innerHTML = `${kick(sc.def ? 'Ders notu örneği · H7 s.63–64' : 'Adım adım problem · H7 s.63 kalıbı (notlarda yok)')}<h2>${P.ctx}</h2>
    <div class="w-quote">Olaylar hızı <b>λ = ${P.rate} / ${P.rateUnit}</b> olan bir Poisson süreciyle oluşuyor. Gelecek <b>t = ${P.tLabel}</b> içinde <b>en az ${P.k} olay</b> (N(${P.t}) ≥ ${P.k}) olma olasılığını hesapla.</div>
    <div class="w-tblwrap"><table class="w-tbl" id="tbl5">
      <tr><th>k</th>${compKs.map((i) => `<th>k = ${i}</th>`).join('')}<th>Toplam P(X ≤ ${P.k - 1})</th><th>İstenen P(X ≥ ${P.k})</th></tr>
      <tr><th>P(X = k)</th>${compKs.map((i) => `<td class="num" id="t5_${i}">?</td>`).join('')}<td class="num" id="t5_le">?</td><td class="num hl" id="t5_ge">?</td></tr>
    </table></div>
    ${qslots(4)}<div id="done5"></div>`;

    const wrongUnscaled = 1 - poissonCdf(P.rate, P.k - 1);
    const wrongIncludeK = 1 - poissonCdf(P.lam, P.k);
    const specs = [
      {
        label: `① ${P.tLabel} için etkin parametre λt =`,
        ans: P.lam, tol: 0.005, show: dec(P.lam),
        sol: `λt = ${P.rate} × ${P.t} = ${dec(P.lam)}`,
        ok: `λt = ${dec(P.lam)}. Artık X ~ Poisson(${dec(P.lam)}) ile çalışıyoruz.`,
        traps: [[(x) => near(x, P.rate, 0.01) && P.t !== 1, `Hızı (λ = ${P.rate}) süreyle (t = ${P.t}) çarpmayı unuttun!`]],
      },
      {
        label: `② Başlangıç terimi P(X = 0) = e<sup>−${dec(P.lam)}</sup> =`,
        ans: P.p0, tol: 0.0015, show: f4(P.p0),
        sol: `e<sup>−${dec(P.lam)}</sup> ≈ ${f4(P.p0)}`,
        ok: `P(X = 0) ≈ ${f4(P.p0)}.`,
        traps: [
          [(x) => near(x, 0, 1e-4), '0! = 1 ve λ⁰ = 1 olduğundan P(X = 0) = e^{−λ} > 0.'],
          [(x) => near(x, Math.exp(-P.rate), 0.002) && P.t !== 1, `e^{−${P.rate}} yerine ölçeklenmiş e^{−${dec(P.lam)}} kullan.`],
        ],
        after: () => { $(el, '#t5_0').textContent = f4(P.p0); },
      },
      {
        label: `③ Tümleyen toplamı P(X ≤ ${P.k - 1}) = ${compKs.map((i) => `P(${i})`).join(' + ')} =`,
        ans: P.pLe, tol: 0.002, show: f4(P.pLe),
        sol: `${compKs.map((i) => f4(poissonPmf(P.lam, i))).join(' + ')} ≈ ${f4(P.pLe)}`,
        ok: `P(X ≤ ${P.k - 1}) ≈ ${f4(P.pLe)}. Tabloyu doldurdum.`,
        traps: [
          [(x) => near(x, poissonCdf(P.lam, P.k), 0.002), `k = ${P.k} istenen olayın içinde! Tümleyende yalnızca k = 0, …, ${P.k - 1} toplanır.`],
          [(x) => near(x, P.pLe - P.p0, 0.002), 'P(X = 0) terimini toplama katmayı unuttun!'],
        ],
        after: () => {
          compKs.forEach((i) => { $(el, '#t5_' + i).textContent = f4(poissonPmf(P.lam, i)); });
          $(el, '#t5_le').textContent = f4(P.pLe);
        },
      },
      {
        label: `④ İstenen P(X ≥ ${P.k}) = 1 − P(X ≤ ${P.k - 1}) =`,
        ans: P.pGe, tol: 0.002, show: f4(P.pGe),
        sol: `1 − ${f4(P.pLe)} ≈ ${f4(P.pGe)}${sc.def ? ' (= 1 − 13e⁻⁴)' : ''}`,
        ok: `P(X ≥ ${P.k}) ≈ ${f4(P.pGe)}!`,
        traps: [
          [(x) => near(x, P.pLe, 0.002), 'Bu tümleyen olasılık! 1\'den çıkarmayı unutma.'],
          [(x) => near(x, wrongIncludeK, 0.002), `P(X ≥ ${P.k}) = 1 − P(X ≤ ${P.k - 1}) olmalı, P(X = ${P.k}) çıkarılmaz.`],
          [(x) => near(x, wrongUnscaled, 0.002) && P.t !== 1, 'Ölçeklenmemiş λ ile hesaplamışsın; λt kullan.'],
        ],
        after: () => { $(el, '#t5_ge').textContent = f4(P.pGe); },
      },
    ];
    chain(el, specs, () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Tam çözüm:</b> λt = ${dec(P.lam)} ⇒ <b>P(N(${P.t}) ≥ ${P.k}) ≈ ${f4(P.pGe)}</b>${sc.def ? ' (notlarda 1 − 13e<sup>−4</sup> ≈ 0.7619)' : ''}. Ayrıca şimdiden sonraki olaya kadar geçen süre T için <code>P(T &gt; ${P.waitT}) = e<sup>−${dec(P.rate * P.waitT)}</sup> ≈ ${f4(P.pWait)}</code>.</div>`;
    });
  }

  // ---------------- 6 · Kendi sayılarınla dene (serbest laboratuvar + Binom→Poisson alıştırma)
  function s6(el, sc) {
    const A = sc.appr;
    el.innerHTML = `${kick('Kendi sayılarınla dene · Laboratuvar + Uygulama')}<h2>Binom mu, Poisson yaklaşımı mı? Kendin test et</h2>
    <div class="w-box">
      <p style="margin-top:0">İstediğin <b>n</b>, <b>p</b> ve eşik <b>k</b> değerlerini gir; kesin Binom ile Poisson(λ = np) yaklaşımını anında kıyasla:</p>
      <div class="w-row" style="gap:12px">
        <label class="w-row" style="gap:5px">n = <input class="w-in" id="ln" type="text" value="${A.n}" style="width:74px"></label>
        <label class="w-row" style="gap:5px">p = <input class="w-in" id="lp" type="text" value="${A.p}" style="width:74px"></label>
        <label class="w-row" style="gap:5px">k = <input class="w-in" id="lk" type="text" value="${A.k}" style="width:60px"></label>
      </div>
      <div class="w-tblwrap" style="margin-top:10px" id="ltbl"></div>
      <svg class="w-chart" id="c6" viewBox="0 0 680 190" role="img" aria-label="Serbest binom ve poisson karşılaştırması" style="margin-top:8px"></svg>
    </div>
    <p><b>Sıra sende (${sc.def ? 'H6 s.78–79 kusurlu vidalar kalıbı' : A.ctx + ' · notlarda yok'}):</b> Bağımsız <b>n = ${A.n}</b> ${A.item} içinde her birinin ${A.succ} olma olasılığı <b>p = ${A.p}</b>. <b>Poisson yaklaşımı</b> ile en az ${A.k} ${A.succ} ${A.item} (X ≥ ${A.k}) bulunma olasılığını hesapla:</p>
    ${qslots(3)}<div id="done6"></div>`;

    function updLab() {
      const n = Math.round(num($(el, '#ln').value)), p = num($(el, '#lp').value), k = Math.round(num($(el, '#lk').value));
      if (!(n >= 1 && n <= 2000) || !(p > 0 && p < 1) || !(k >= 0 && k <= n)) {
        $(el, '#ltbl').innerHTML = '<p class="w-note">1 ≤ n ≤ 2000, 0 &lt; p &lt; 1 ve 0 ≤ k ≤ n gir.</p>';
        return;
      }
      const lam = n * p;
      const bEq = binomPmf(n, p, k), pEq = poissonPmf(lam, k);
      const bLe = binomCdf(n, p, k), pLe = poissonCdf(lam, k);
      const bGe = 1 - binomCdf(n, p, k - 1), pGe = 1 - poissonCdf(lam, k - 1);
      $(el, '#ltbl').innerHTML = `<table class="w-tbl">
        <tr><th>Olasılık (λ = ${dec(lam, 4)})</th><th>Kesin Bin(${n}, ${p})</th><th>Poisson(${dec(lam, 4)})</th><th>Mutlak fark</th></tr>
        <tr><td>P(X = ${k})</td><td class="num">${f4(bEq)}</td><td class="num">${f4(pEq)}</td><td class="num">${f4(Math.abs(bEq - pEq))}</td></tr>
        <tr><td>P(X ≤ ${k})</td><td class="num">${f4(bLe)}</td><td class="num">${f4(pLe)}</td><td class="num">${f4(Math.abs(bLe - pLe))}</td></tr>
        <tr><td>P(X ≥ ${k})</td><td class="num">${f4(bGe)}</td><td class="num">${f4(pGe)}</td><td class="num">${f4(Math.abs(bGe - pGe))}</td></tr>
      </table>`;
      const kMax = Math.min(n, Math.max(8, k + 3, Math.ceil(lam + 4 * Math.sqrt(Math.max(lam, 1)) + 1)));
      const ks = [], bin = [], pois = [], hl = [];
      for (let i = 0; i <= Math.min(kMax, 24); i++) {
        ks.push(i); bin.push(binomPmf(n, p, i)); pois.push(poissonPmf(lam, i));
        if (i >= k) hl.push(i);
      }
      drawBarsSvg($(el, '#c6'), { ks, bin, pois, hl });
    }
    ['#ln', '#lp', '#lk'].forEach((id) => ($(el, id).oninput = updLab));
    updLab();

    chain(el, [
      { label: '① Yaklaşım parametresi λ = n · p =', ans: A.lam, tol: 0.001, show: dec(A.lam), sol: `${A.n} × ${A.p} = ${dec(A.lam)}`, ok: `λ = ${dec(A.lam)}.` },
      { label: `② P<sub>Pois</sub>(X = 0) = e<sup>−${dec(A.lam)}</sup> =`, ans: A.p0, tol: 0.0015, show: f4(A.p0), sol: `e<sup>−${dec(A.lam)}</sup> ≈ ${f4(A.p0)}`, ok: `P(X = 0) ≈ ${f4(A.p0)}.` },
      {
        label: `③ Poisson yaklaşımıyla P(X ≥ ${A.k}) =`, ans: A.pPois, tol: 0.0015, show: f4(A.pPois),
        sol: `1 − P<sub>Pois</sub>(X ≤ ${A.k - 1}) ≈ ${f4(A.pPois)}`,
        ok: `Poisson yaklaşımı ≈ ${f4(A.pPois)} (kesin binom: ${f4(A.pBin)}, fark yalnız ${f4(Math.abs(A.pPois - A.pBin))})!`,
        traps: [
          [(x) => near(x, 1 - A.pPois, 0.002), 'Bu P(X ≤ ' + (A.k - 1) + ')! En az ' + A.k + ' için 1\'den çıkar.'],
          [(x) => near(x, A.pBin, 0.0004) && !near(A.pBin, A.pPois, 0.0015), `Bu kesin binom değeri (${f4(A.pBin)}); burada Poisson(${dec(A.lam)}) yaklaşımını (${f4(A.pPois)}) bulmanı istiyoruz.`],
        ],
      },
    ], () => {
      $(el, '#done6').innerHTML = `<div class="w-callout"><b>Karşılaştırma:</b> Kesin Bin(${A.n}, ${A.p}) = <b>${f4(A.pBin)}</b> · Poisson(${dec(A.lam)}) = <b>${f4(A.pPois)}</b> · fark = <b>${f4(Math.abs(A.pBin - A.pPois))}</b>.</div>`;
    });
  }

  // ---------------- 7 · Poisson + Bayes (H8 s.20)
  function s7(el, sc) {
    const B = sc.bay;
    el.innerHTML = `${kick(sc.def ? 'Sınav tipi kombinasyon · H8 s.20' : 'Sınav tipi kombinasyon · H8 s.20 kalıbı (notlarda yok)')}<h2>Poisson + Bayes: ${B.ctx}</h2>
    <div class="w-quote">Bir olay normalde (<b>B<sup>c</sup></b>, nüfusun <b>%${Math.round((1 - B.prior) * 100)}</b>'i) <b>λ<sub>0</sub> = ${B.lam0}</b> parametreli Poisson dağılıyor. <b>${B.evName}</b> grubunda (nüfusun <b>%${Math.round(B.prior * 100)}</b>'i) parametre <b>λ<sub>1</sub> = ${B.lam1}</b>'e düşüyor. Rastgele bir gözlemde <b>${B.obsName}</b> (X = ${B.k}) gerçekleşti. <b>P(B | C)</b> kaçtır?</div>
    <div class="w-box">
      <div class="w-formula" style="font-size:17px">P(B | C) = ${frac('P(C | B) · P(B)', 'P(C | B) · P(B) + P(C | B<sup>c</sup>) · P(B<sup>c</sup>)')}</div>
      <p class="w-note" style="text-align:center;margin:0">Olabilirlikler (likelihoods) doğrudan Poisson PMF'inden gelir: P(C | B) = e<sup>−${B.lam1}</sup>·${B.lam1}<sup>${B.k}</sup>/${B.k}!, P(C | B<sup>c</sup>) = e<sup>−${B.lam0}</sup>·${B.lam0}<sup>${B.k}</sup>/${B.k}!</p>
    </div>
    ${qslots(3)}<div id="done7"></div>`;

    chain(el, [
      { label: `① P(C | B) = P(X = ${B.k} | λ = ${B.lam1}) =`, ans: B.l1, tol: 0.0015, show: f4(B.l1), sol: `e<sup>−${B.lam1}</sup>·${B.lam1}<sup>${B.k}</sup>/${B.k}! ≈ ${f4(B.l1)}`, ok: `P(C | B) ≈ ${f4(B.l1)}.` },
      { label: `② P(C | B<sup>c</sup>) = P(X = ${B.k} | λ = ${B.lam0}) =`, ans: B.l0, tol: 0.0015, show: f4(B.l0), sol: `e<sup>−${B.lam0}</sup>·${B.lam0}<sup>${B.k}</sup>/${B.k}! ≈ ${f4(B.l0)}`, ok: `P(C | B<sup>c</sup>) ≈ ${f4(B.l0)}.` },
      {
        label: '③ Bayes posterior P(B | C) =', ans: B.post, tol: 0.0025, show: f4(B.post),
        sol: `(${f4(B.l1)}×${B.prior}) / (${f4(B.l1)}×${B.prior} + ${f4(B.l0)}×${dec(1 - B.prior)}) ≈ ${f4(B.post)}${sc.def ? ' (notlarda 0.672/0.756 ≈ 0.889)' : ''}`,
        ok: `P(B | C) ≈ ${f4(B.post)}! Gözlem küçük sayı (${B.k}) olduğu için olasılık %${Math.round(B.prior * 100)}'ten %${(B.post * 100).toFixed(1)}'e yükseldi.`,
        traps: [
          [(x) => near(x, B.l1 / (B.l1 + B.l0), 0.003), `Prior olasılıkları (${B.prior} ve ${dec(1 - B.prior)}) çarpmayı unuttun!`],
          [(x) => near(x, B.num, 0.002), 'Bu yalnızca pay P(B∩C); toplam olasılık P(C)\'ye bölmelisin.'],
        ],
      },
    ], () => {
      $(el, '#done7').innerHTML = `<div class="w-callout"><b>Yorum:</b> Olabilirlik oranı P(C|B)/P(C|B<sup>c</sup>) ≈ <b>${B.lr.toFixed(2)}</b> &gt; 1 olduğu için posterior prior'ın üstüne çıktı (${B.prior} → <b>${f3(B.post)}</b>).</div>`;
    });
  }

  // ---------------- 8 · Hangi dağılım? Karar ağacı
  const TREE = {
    root: {
      q: '1. Soru: Deneyin yapısı hangisine uyuyor?',
      opts: [
        { lbl: 'Sabit n adet deneme / seçim var', next: 'fixed_k' },
        { lbl: 'Belirli sayıda başarıya ulaşana kadar devam ediliyor', next: 'wait_r' },
        { lbl: 'Belirli bir zaman veya uzay aralığında olay sayısı sayılıyor', next: 'ans_pois' },
      ],
    },
    fixed_k: {
      q: '2. Soru: Her denemenin kaç farklı kategorisi / sonucu var?',
      opts: [
        { lbl: 'Yalnızca 2 sonuç (başarı / başarısızlık)', next: 'fixed_2_rep' },
        { lbl: 'k ≥ 3 kategori (ör. 3 pist, 3 kan grubu)', next: 'fixed_k_rep' },
      ],
    },
    fixed_2_rep: {
      q: '3. Soru: Denemeler bağımsız (iadeli / sabit p) mi, yoksa sonlu kitleden iadesiz mi?',
      opts: [
        { lbl: 'Bağımsız / iadeli (veya tek deneme n = 1)', next: 'ans_bin' },
        { lbl: 'Bağımsız ama n çok büyük, p çok küçük (np orta)', next: 'ans_pois_app' },
        { lbl: 'Sonlu kitleden yerine koymadan (iadesiz)', next: 'ans_hg' },
      ],
    },
    fixed_k_rep: {
      q: '3. Soru: k kategorili çekim bağımsız (iadeli) mi, yoksa sonlu kitleden iadesiz mi?',
      opts: [
        { lbl: 'Bağımsız / iadeli (sabit p₁, …, pₖ)', next: 'ans_mult' },
        { lbl: 'Sonlu kitleden yerine koymadan (iadesiz)', next: 'ans_mhg' },
      ],
    },
    wait_r: {
      q: '2. Soru: İlk başarıya (r = 1) mı, yoksa r. başarıya (r ≥ 2) mı bakılıyor?',
      opts: [
        { lbl: 'İlk başarıya kadar toplam deneme sayısı (r = 1)', next: 'ans_geom' },
        { lbl: 'r. başarıya kadar toplam deneme sayısı (r ≥ 2)', next: 'ans_nb' },
      ],
    },
    ans_bin: { leaf: 'Bernoulli(p) [n=1] veya Binomial(n, p)', formula: 'C(n, i) p^i (1−p)^{n−i} · E = np, Var = np(1−p)', ref: 'Konu 4.4 (H6 s.73–90)' },
    ans_pois_app: { leaf: 'Binoma Poisson(λ = np) yaklaşımı', formula: 'e^{−λ} λ^i / i! · λ = np (n büyük, p küçük)', ref: 'Konu 4.5 (H7 s.48–51)' },
    ans_hg: { leaf: 'Hypergeometric(n, N, m)', formula: 'C(m, i) C(N−m, n−i) / C(N, n) · E = nm/N', ref: 'Konu 4.7 (H7 s.67–75)' },
    ans_mult: { leaf: 'Multinomial(n; p₁, …, pₖ)', formula: '[n! / (x₁!⋯xₖ!)] p₁^{x₁}⋯pₖ^{xₖ}', ref: 'Konu 4.7 (H7 s.76–81)' },
    ans_mhg: { leaf: 'Multivariate Hypergeometric', formula: 'C(a₁, x₁)⋯C(aₖ, xₖ) / C(N, n)', ref: 'Konu 4.7 (H7 s.82–83)' },
    ans_geom: { leaf: 'Geometric(p)', formula: '(1−p)^{n−1} p (n = 1, 2, …) · E = 1/p', ref: 'Konu 4.6 (H6 s.91–98)' },
    ans_nb: { leaf: 'Negative Binomial(r, p)', formula: 'C(n−1, r−1) p^r (1−p)^{n−r} (n = r, r+1, …) · E = r/p', ref: 'Konu 4.6 (H6 s.99–106)' },
    ans_pois: { leaf: 'Poisson(λt) süreci', formula: 'e^{−λt} (λt)^k / k! · E = Var = λt', ref: 'Konu 4.5 (H7 s.59–65)' },
  };

  function s8(el, sc) {
    let cur = 'root', trail = [];
    el.innerHTML = `${kick('Karar ağacı · 8 kesikli dağılım')}<h2>Hangi dağılımı seçeceğim?</h2>
    <p>Sınavda soruyu okuyunca bu 3 soruyu sırayla yanıtla. Aşağıdaki ağacı tıklayarak dene:</p>
    <div class="w-box" id="treeHost"></div>
    <p><b>Hemen uygula:</b></p>
    <div id="tq0"></div><div id="tq1"></div>`;

    function drawTree() {
      const node = TREE[cur];
      const pathHtml = trail.length ? `<div class="bp-tree-path">${trail.join(' → ')}</div>` : '';
      if (node.leaf) {
        $(el, '#treeHost').innerHTML = `${pathHtml}<div class="bp-tree-ans"><b>${node.leaf}</b><br><code>${node.formula}</code><br><span class="w-note">${node.ref}</span></div><div class="w-row" style="margin-top:10px"><button class="btn ghost sm" id="tReset">↺ Başa dön</button></div>`;
        $(el, '#tReset').onclick = () => { cur = 'root'; trail = []; drawTree(); };
        return;
      }
      $(el, '#treeHost').innerHTML = `${pathHtml}<div class="bp-tree-node"><b>${node.q}</b><div class="w-opts" style="margin-top:8px">${node.opts.map((o, i) => `<button class="w-opt" data-i="${i}">${o.lbl}</button>`).join('')}</div></div>${trail.length ? '<button class="btn ghost sm" id="tReset">↺ Başa dön</button>' : ''}`;
      el.querySelectorAll('#treeHost .w-opt').forEach((b) => (b.onclick = () => {
        const o = node.opts[+b.dataset.i];
        trail.push(o.lbl); cur = o.next; drawTree();
      }));
      const rst = $(el, '#tReset');
      if (rst) rst.onclick = () => { cur = 'root'; trail = []; drawTree(); };
    }
    drawTree();
    sc.treeQs.forEach((q, i) => mountMcq($(el, '#tq' + i), q));
  }

  // ---------------- 9 · Özet ve tuzak testi
  function s9(el, sc) {
    el.innerHTML = `${kick('Özet ve tuzak testi')}<h2>Sınavda 5 adımda Poisson çöz</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Modeli doğrula:</b> Zaman/uzay aralığında olay sayımı mı (süreç), yoksa <b>n büyük &amp; p küçük</b> binom yaklaşımı mı?</li>
      <li><b>Etkin parametreyi yaz:</b> Süreçte <b>λ<sub>etkin</sub> = λ·t</b> (birimleri eşitle!), yaklaşımda <b>λ = np</b>.</li>
      <li><b>Başlangıç ve özyineleme:</b> <code>P(0) = e<sup>−λ</sup></code>, <code>P(k + 1) = [λ/(k + 1)]·P(k)</code>.</li>
      <li><b>Tümleyen kullan:</b> "En az k" = <code>1 − P(X ≤ k − 1)</code> (P(0)'ı asla unutma!).</li>
      <li><b>Momentleri karıştırma:</b> <code>E[X] = λ</code>, <code>Var(X) = λ</code>, <code>SD(X) = √λ</code>.</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score" class="w-note">0 / ${sc.quiz.length} cevaplandı</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/poisson-prob">🧮 Poisson alıştırması</a>
      <a class="btn ghost" href="#/d/which-dist">🧭 Hangi dağılım? alıştırması</a>
      <a class="btn ghost" href="#/t/4.5/kavram">✅ 4.5 kavram testi</a>
    </div>
    <p class="w-note">Kaynak: END252E H6 s.73–90, H7 s.47–66, H8 s.20. ${sc.def ? 'Ders notundaki sayılar kullanıldı.' : 'Bu sayılar rastgele üretildi; notlarda yok.'}</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score').innerHTML = ans < N ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}` : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · hazırsın 🎯' : ' · kırmızı olanlara bir daha bak'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  function mount(host, o) {
    ensureStyle();
    o = o || {};
    let sc = scenario(o.seed || 0);
    let cur = Math.max(0, Math.min(STEPS.length - 1, o.step || 0));
    const seen = new Set();
    let cleanup = null;
    host.classList.add('walk');

    function go(i, scroll) {
      if (cleanup) { cleanup(); cleanup = null; }
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      seen.add(cur);
      const st = STEPS[cur];
      host.innerHTML = `<div class="w-bar"><div class="w-dots">${STEPS.map((s, j) => `<button class="w-dot ${j === cur ? 'cur' : seen.has(j) ? 'seen' : ''}" data-j="${j}" title="${j + 1}. ${s.t}" aria-label="Adım ${j + 1}: ${s.t}"></button>`).join('')}</div><span class="w-cnt">${cur + 1} / ${STEPS.length}</span></div>
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Sayılar: ders notu örneği' : `🎲 Sayılar: yeni üretildi <span class="seed" title="Bu bağlantı aynı sayıları tekrar açar">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 Yeni sayılar</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Ders notu örneğine dön</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Geri</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 Bu adım, yeni sayılarla</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Yeni sayılarla baştan ↺' : 'İleri: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
      host.querySelectorAll('.w-dot').forEach((d) => (d.onclick = () => go(+d.dataset.j, true)));
      host.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        const w = b.dataset.w;
        if (w === 'prev') go(cur - 1, true);
        else if (w === 'next') { if (cur === STEPS.length - 1) { sc = scenario(PT.newSeed()); go(0, true); } else go(cur + 1, true); }
        else if (w === 'renew') { sc = scenario(PT.newSeed()); go(cur, false); }
        else if (w === 'def') { sc = scenario(0); go(cur, false); }
      }));
      RENDER[cur](host.querySelector('.w-stage'), sc, (fn) => { cleanup = fn; });
      if (o.onState) o.onState(cur, sc.seed);
      if (scroll && typeof window.scrollTo === 'function') {
        const y = host.getBoundingClientRect().top + window.scrollY - 70;
        if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      }
    }
    go(cur, false);
  }

  PT.registerWalk({
    topic: '4.5',
    title: 'Adım adım: binomdan Poisson\'a',
    steps: STEPS.map((s) => s.t),
    scenario, mount,
    _: { binomPmf, poissonPmf, binomCdf, poissonCdf, maxDiff, limitFactors, bayesPoisson, DEF_PROCESS, DEF_APPROX, DEF_BAYES, TREE },
  });
})();
