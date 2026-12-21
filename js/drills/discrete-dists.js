/* Bölüm 4b Alıştırmaları · Özel kesikli dağılımlar ve toplamların beklenen değeri (4.4–4.8)
   Altı üretici:
     1) 'binomial-prob'         (4.4) — Binom olasılığı (tam / en az / en çok), E[X], Var(X), mod ⌊(n+1)p⌋
     2) 'poisson-prob'          (4.5) — Poisson süreci (λt ölçekleme) ve Binom → Poisson yaklaşımı (λ = np)
     3) 'geom-negbin'           (4.6) — Geometrik ve Negatif Binom (notlardaki tanım: r. başarıya kadar deneme)
     4) 'hypergeom-multinom'    (4.7) — Hipergeometrik, Multinomial ve Çok Değişkenli Hipergeometrik
     5) 'which-dist'            (4.7) — "Hangi dağılım?" senaryo tanıma (MCQ; 8 kesikli dağılım)
     6) 'indicator-expectation' (4.8) — Toplamların beklenen değeri ve gösterge (indicator) değişkenleri

   Tüm olasılık ve sayımlar kesin kesir (PT.Frac / BigInt) ya da bağımsız doğrulamalı hesaplarla üretilir.
   Her egzersizde testler için `data` alanı bulunur. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Frac = PT.Frac;
  const C = PT.comb.C;
  const fact = PT.comb.fact;
  const multinomial = PT.comb.multinomial;
  const fmtInt = PT.comb.fmt;
  const ONE = F(1);
  const ZERO = F(0);

  function reg(d) {
    PT.registerDrill(d);
  }

  // ------------------------------------------------------------------ yardımcılar
  function fracPow(f, e) {
    f = F(f);
    if (e < 0) throw new Error('fracPow negative exp');
    if (e === 0) return ONE;
    const ee = BigInt(e);
    return new Frac(f.n ** ee, f.d ** ee);
  }
  function pf(x) {
    x = F(x);
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const fd = (x) => {
    x = F(x);
    if (x.isInt()) return x.html();
    return x.d <= 10000n ? `${x.html()} ≈ ${x.dec(4)}` : `≈ ${x.dec(4)}`;
  };
  const f4 = (x) => Number(x).toFixed(4);
  const f6 = (x) => Number(x).toFixed(6);
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) =>
    Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);

  // ------------------------------------------------------------------ saf matematik çekirdeği
  function binomPmfF(n, p, k) {
    if (k < 0 || k > n) return ZERO;
    p = F(p);
    return new Frac(C(n, k), 1n).mul(fracPow(p, k)).mul(fracPow(ONE.sub(p), n - k));
  }
  function binomPmfNum(n, p, k) {
    if (k < 0 || k > n) return 0;
    return Number(C(n, k)) * Math.pow(p, k) * Math.pow(1 - p, n - k);
  }
  function poissonPmf(lam, k) {
    if (k < 0) return 0;
    let term = Math.exp(-lam);
    for (let i = 1; i <= k; i++) term = (term * lam) / i;
    return term;
  }
  function geomPmfF(p, n) {
    if (n < 1) return ZERO;
    p = F(p);
    return fracPow(ONE.sub(p), n - 1).mul(p);
  }
  function negBinPmfF(r, p, n) {
    if (n < r) return ZERO;
    p = F(p);
    return new Frac(C(n - 1, r - 1), 1n).mul(fracPow(p, r)).mul(fracPow(ONE.sub(p), n - r));
  }
  function hypergeomPmfF(n, N, m, i) {
    if (i < 0 || i > n || i > m || n - i > N - m) return ZERO;
    return new Frac(C(m, i) * C(N - m, n - i), C(N, n));
  }
  function multinomPmfF(n, ps, xs) {
    const coeff = multinomial(n, xs);
    let r = new Frac(coeff, 1n);
    for (let j = 0; j < xs.length; j++) r = r.mul(fracPow(F(ps[j]), xs[j]));
    return r;
  }
  function multiHyperPmfF(as, xs) {
    const N = as.reduce((a, b) => a + b, 0);
    const n = xs.reduce((a, b) => a + b, 0);
    let num = 1n;
    for (let j = 0; j < as.length; j++) num *= C(as[j], xs[j]);
    return new Frac(num, C(N, n));
  }

  // ====================================================================================================
  // 1) binomial-prob (4.4)
  // ====================================================================================================
  const BIN_STORIES = [
    { item: 'parça', succ: 'kusurlu', verb: 'üretiliyor', group: 'parti' },
    { item: 'soru', succ: 'doğru cevaplanan', verb: 'çözülüyor', group: 'test' },
    { item: 'atış', succ: 'isabetli', verb: 'yapılıyor', group: 'seri' },
    { item: 'tohum', succ: 'çimlenen', verb: 'ekiliyor', group: 'deney' },
    { item: 'çağrı', succ: 'satışla sonuçlanan', verb: 'gerçekleşiyor', group: 'vardiya' },
  ];

  function genBinom(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    let n, p, kind, k, storyHtml, title, src = null;

    if (notes) {
      const pick = modeOpt === 'exact' ? 'coins' : modeOpt === 'atmost' ? 'bin6' : modeOpt === 'atleast' ? 'screws' : rng.pick(['screws', 'coins', 'bin6']);
      if (pick === 'screws') {
        n = 10; p = F('1/100'); kind = 'atleast'; k = 2;
        title = 'Binom · Kusurlu vidalar ve garanti (not örneği)';
        storyHtml = `Bir şirketin ürettiği vidalar birbirinden bağımsız olarak <b>p = 0.01</b> olasılıkla kusurludur. Vidalar <b>n = 10</b>'luk paketlerde satılıyor ve "en çok 1 kusurlu" garantisi veriliyor. Bir paketin değiştirilmesi için <b>en az 2 kusurlu</b> vida çıkması gerekir. X = paketteki kusurlu vida sayısı olsun.`;
        src = 'H6 s.78–79';
      } else if (pick === 'coins') {
        n = 5; p = F('1/2'); kind = 'exact'; k = 3;
        title = 'Binom · Beş adil madeni para (not örneği)';
        storyHtml = `<b>n = 5</b> adet adil madeni para bağımsız olarak atılıyor (her atışta tura olasılığı <b>p = 1/2</b>). X = gelen tura sayısı olsun. <b>Tam 3 tura</b> gelme olasılığını bul.`;
        src = 'H6 s.76–77';
      } else {
        n = 6; p = F('2/5'); kind = 'atmost'; k = 2;
        title = 'Binom · Özyineleme örneği Bin(6, 0.4) (not örneği)';
        storyHtml = `X ~ Binomial(<b>n = 6</b>, <b>p = 0.4</b>) rastgele değişkeni veriliyor (H6 s.90). <b>En çok 2 başarı</b>, yani P(X ≤ 2) olasılığını ve dağılımın özetlerini hesapla.`;
        src = 'H6 s.90';
      }
    } else {
      kind = modeOpt === 'mix' ? rng.pick(['exact', 'atmost', 'atleast']) : modeOpt;
      const st = rng.pick(BIN_STORIES);
      const pPool = [F('1/5'), F('1/4'), F('3/10'), F('2/5'), F('1/2'), F('3/5'), F('3/4')];
      // Benzersiz mod olması için (n+1)p tam sayı olmayan parametre seç
      for (let tries = 0; tries < 200; tries++) {
        n = rng.int(5, 8);
        p = rng.pick(pPool);
        const np1 = p.mul(n + 1);
        if (np1.isInt()) continue;
        if (kind === 'exact') k = rng.int(1, n - 1);
        else if (kind === 'atmost') k = rng.int(1, 2);
        else k = rng.int(1, 2); // atleast 1 or 2 -> tümleyenle 1 veya 2 terim
        const evProb = (() => {
          let s = ZERO;
          for (let i = 0; i <= n; i++) {
            const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
            if (inEv) s = s.add(binomPmfF(n, p, i));
          }
          return s;
        })();
        if (evProb.gt(F('0.01')) && evProb.lt(F('0.99'))) break;
      }
      title = `Binom · ${kind === 'exact' ? 'Tam' : kind === 'atmost' ? 'En çok' : 'En az'} ${k} başarı`;
      const evTxt = kind === 'exact' ? `<b>tam ${k}</b>` : kind === 'atmost' ? `<b>en çok ${k}</b> (X ≤ ${k})` : `<b>en az ${k}</b> (X ≥ ${k})`;
      storyHtml = `Bağımsız <b>n = ${n}</b> ${st.item} inceleniyor; her birinin ${st.succ} olma olasılığı <b>p = ${pf(p)}</b>. X = ${st.succ} ${st.item} sayısı olsun. ${evTxt} adet ${st.succ} ${st.item} olma olasılığını hesapla.`;
    }

    const pmf = [];
    for (let i = 0; i <= n; i++) pmf.push(binomPmfF(n, p, i));
    const sumCheck = pmf.reduce((a, b) => a.add(b), ZERO);
    if (!sumCheck.eq(ONE)) throw new Error('binom PMF sum != 1');

    const hl = [];
    let prob = ZERO;
    for (let i = 0; i <= n; i++) {
      const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
      if (inEv) { hl.push(i); prob = prob.add(pmf[i]); }
    }
    // Bağımsız float kontrolü
    let probNum = 0;
    for (let i = 0; i <= n; i++) {
      const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
      if (inEv) probNum += binomPmfNum(n, p.toNumber(), i);
    }
    if (Math.abs(probNum - prob.toNumber()) > 1e-10) throw new Error('binom mismatch');

    const mean = p.mul(n);
    const variance = mean.mul(ONE.sub(p));
    const modeVal = Number(p.mul(n + 1).floor().n);
    const sym = kind === 'exact' ? `P(X = ${k})` : kind === 'atmost' ? `P(X ≤ ${k})` : `P(X ≥ ${k})`;

    const bars0 = {
      type: 'bars',
      caption: `Binomial(${n}, ${pf(p)}) PMF grafiği`,
      labels: pmf.map((_, i) => String(i)),
      values: pmf.map((x) => x.toNumber()),
      decimals: 3,
      yLabel: 'P(X = k)',
    };
    const barsHl = Object.assign({}, bars0, {
      highlight: hl,
      caption: `Vurgulanan olay: ${sym} = ${fd(prob)}`,
    });

    const termStr = (i) => `C(${n},${i})·(${pf(p)})<sup>${i}</sup>·(${pf(ONE.sub(p))})<sup>${n - i}</sup> = ${fd(pmf[i])}`;
    let probExplain;
    if (kind === 'exact') {
      probExplain = `P(X = ${k}) = ${termStr(k)}.`;
    } else if (kind === 'atmost') {
      const parts = [];
      for (let i = 0; i <= k; i++) parts.push(`P(X=${i}) = ${fd(pmf[i])}`);
      probExplain = `P(X ≤ ${k}) = ${parts.join(' + ')} = <b>${fd(prob)}</b>.`;
    } else {
      const compParts = [];
      for (let i = 0; i < k; i++) compParts.push(`P(X=${i}) = ${fd(pmf[i])}`);
      probExplain = `Tümleyenle daha kısa: P(X ≥ ${k}) = 1 − (${compParts.join(' + ')}) = <b>${fd(prob)}</b>.`;
    }

    const compCorrect =
      kind === 'exact'
        ? `Doğrudan tek terim: C(${n}, ${k}) p<sup>${k}</sup> (1−p)<sup>${n - k}</sup>`
        : kind === 'atmost'
        ? `Σ<sub>i=0..${k}</sub> P(X = i) = ${Array.from({ length: k + 1 }, (_, i) => `P(${i})`).join(' + ')}`
        : `Tümleyen: 1 − (${Array.from({ length: k }, (_, i) => `P(${i})`).join(' + ')})`;
    const compWrongs =
      kind === 'exact'
        ? [`p<sup>${k}</sup> (1−p)<sup>${n - k}</sup> (C(${n},${k}) olmadan)`, `1 − P(X = ${k})`, `C(${n}, ${k}) p<sup>${n - k}</sup> (1−p)<sup>${k}</sup>`]
        : kind === 'atmost'
        ? [`Yalnızca P(X = ${k})`, `1 − P(X = ${k})`, `P(X = 1) + ⋯ + P(X = ${k}) (P(0) hariç)`]
        : [`1 − P(X ≤ ${k})`, `Yalnızca P(X = ${k})`, `1 − P(X = ${k})`];

    const steps = [
      numStep({
        prompt: `X ~ Binomial(${n}, ${pf(p)}) için <b>beklenen değer E[X]</b> ve <b>varyans Var(X)</b> değerlerini hesapla.`,
        fields: [
          { label: 'E[X]', answer: mean },
          { label: 'Var(X)', answer: variance },
        ],
        hint: 'Binomial(n, p) için E[X] = np ve Var(X) = np(1 − p).',
        explain: `E[X] = ${n} · ${pf(p)} = <b>${fd(mean)}</b>; Var(X) = ${n} · ${pf(p)} · ${pf(ONE.sub(p))} = <b>${fd(variance)}</b>.`,
      }),
      choiceStep(
        {
          prompt: `İstenen <b>${sym}</b> olasılığı en doğru ve pratik biçimde nasıl kurulur?`,
          explain: `${sym} olayı k ∈ {${hl.join(', ')}} değerlerini kapsar. ${kind === 'atleast' ? 'Tümleyen kullanarak P(X ≤ ' + (k - 1) + ')\'yi 1\'den çıkarmak çok daha kısadır.' : ''}`,
          viz: barsHl,
        },
        compCorrect,
        compWrongs
      ),
      numStep({
        prompt: `<b>${sym}</b> olasılığını hesapla (kesir ya da en az 4 ondalık).`,
        fields: [{ label: sym, answer: prob, tol: prob.d > 100000n ? 0.0005 : undefined }],
        hint: `P(X = i) = C(${n}, i) · (${pf(p)})<sup>i</sup> · (${pf(ONE.sub(p))})<sup>${n}−i</sup>.`,
        explain: probExplain,
      }),
      numStep({
        prompt: `Proposition 6.1'e göre bu dağılımın <b>en olası değeri (mod)</b> kaçtır?`,
        fields: [{ label: 'k*', answer: F(modeVal) }],
        hint: 'k* = ⌊(n + 1)p⌋ formülünü uygula.',
        explain: `(n + 1)p = (${n} + 1) · ${pf(p)} = ${p.mul(n + 1).dec(3)} ⇒ en olası değer k* = <b>${modeVal}</b> (P(X=${modeVal}) = ${fd(pmf[modeVal])}).`,
      }),
    ];

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
      viz: bars0,
      steps,
      solution: `<p><b>Özet:</b> X ~ Bin(${n}, ${pf(p)}) · E[X] = ${fd(mean)} · Var(X) = ${fd(variance)} · <b>${sym} = ${fd(prob)}</b> · mod k* = ${modeVal}.</p>`,
      data: { n, p, kind, k, prob, mean, variance, mode: modeVal, pmf },
    };
  }

  reg({
    id: 'binomial-prob',
    topic: '4.4',
    title: 'Binom olasılığı ve özellikleri',
    description: 'Tam, en az ve en çok olasılıkları; E[X], Var(X) ve en olası değer ⌊(n+1)p⌋.',
    options: [
      { key: 'mode', label: 'Olay tipi', default: 'mix', choices: [{ value: 'mix', label: 'Karışık' }, { value: 'exact', label: 'Tam k' }, { value: 'atmost', label: 'En çok k' }, { value: 'atleast', label: 'En az k' }] },
      { key: 'notes', label: 'Ders notu örnekleri', type: 'checkbox', default: false },
    ],
    generate: genBinom,
  });

  // ====================================================================================================
  // 2) poisson-prob (4.5)
  // ====================================================================================================
  function genPoisson(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    let mode, lam, rate, t, tUnit, rateUnit, n, p, kind, k, title, storyHtml, src = null;

    if (notes) {
      const pick = modeOpt === 'approx' ? 'screws_p' : modeOpt === 'process' ? rng.pick(['typo', 'eq2w', 'eq104']) : rng.pick(['typo', 'eq2w', 'eq104', 'screws_p']);
      if (pick === 'typo') {
        mode = 'process'; rate = 0.5; t = 1; lam = 0.5; kind = 'atleast'; k = 1; rateUnit = 'sayfa'; tUnit = '1 sayfa';
        title = 'Poisson · Sayfadaki yazım hataları (not örneği)';
        storyHtml = `Bir kitabın tek bir sayfasındaki yazım hatası sayısı <b>λ = 1/2 = 0.5</b> parametreli Poisson dağılımına uyuyor. Bu sayfada <b>en az 1 hata</b> (X ≥ 1) olma olasılığını hesapla.`;
        src = 'H7 s.52–53';
      } else if (pick === 'eq2w') {
        mode = 'process'; rate = 2; t = 2; lam = 4; kind = 'atleast'; k = 3; rateUnit = 'hafta'; tUnit = '2 hafta';
        title = 'Poisson süreci · Batı ABD depremleri (not örneği)';
        storyHtml = `Depremler hızı <b>λ = 2 / hafta</b> olan bir Poisson süreciyle gerçekleşiyor. Gelecek <b>t = 2 haftada</b> en az 3 deprem (N(2) ≥ 3) olma olasılığını bul.`;
        src = 'H7 s.63–64';
      } else if (pick === 'eq104') {
        mode = 'process'; rate = 104; t = 1 / 52; lam = 2; kind = 'atmost'; k = 1; rateUnit = 'yıl'; tUnit = '1 hafta (1/52 yıl)';
        title = 'Poisson süreci · Yılda 104 deprem (not örneği)';
        storyHtml = `Bir bölgede depremler yılda ortalama <b>104 deprem</b> hızıyla bir Poisson süreci oluşturuyor. Belirli bir <b>haftada</b> (1 yıl = 52 hafta) en çok 1 deprem (X ≤ 1) olma olasılığını bul.`;
        src = 'H7 s.65';
      } else {
        mode = 'approx'; n = 100; p = 0.01; lam = 1; kind = 'atleast'; k = 2;
        title = 'Poisson yaklaşımı · 100 parçada kusurlu sayısı (not kalıbı)';
        storyHtml = `Her parçanın bağımsız olarak <b>p = 0.01</b> olasılıkla kusurlu olduğu bir süreçte <b>n = 100</b> parçalık bir parti inceleniyor. Binoma Poisson yaklaşımını kullanarak partide <b>en az 2 kusurlu</b> (X ≥ 2) bulunma olasılığını hesapla.`;
        src = 'H7 s.48–50 (Binom→Poisson yaklaşımı)';
      }
    } else {
      mode = modeOpt === 'mix' ? rng.pick(['process', 'process', 'approx']) : modeOpt;
      if (mode === 'process') {
        const sc = rng.pick([
          { ctx: 'Çağrı merkezine gelen aramalar', rateU: 'saat', rates: [1.5, 2, 3, 4], ts: [0.5, 1, 2], tLabel: (x) => (x === 0.5 ? '30 dakika (0.5 saat)' : `${x} saat`) },
          { ctx: 'Bir kavşakta meydana gelen küçük arızalar', rateU: 'hafta', rates: [0.5, 1, 1.5, 2], ts: [1, 2, 3], tLabel: (x) => `${x} hafta` },
          { ctx: 'Web sunucusuna gelen istek hataları', rateU: 'dakika', rates: [0.5, 1, 2, 3], ts: [1, 2], tLabel: (x) => `${x} dakika` },
        ]);
        rate = rng.pick(sc.rates);
        t = rng.pick(sc.ts);
        lam = Math.round(rate * t * 100) / 100;
        rateUnit = sc.rateU;
        tUnit = sc.tLabel(t);
        kind = rng.pick(['exact', 'atmost', 'atleast']);
        k = kind === 'exact' ? rng.int(1, Math.min(4, Math.max(2, Math.round(lam) + 1))) : rng.int(1, 2);
        title = `Poisson süreci · ${kind === 'exact' ? `Tam ${k}` : kind === 'atmost' ? `En çok ${k}` : `En az ${k}`} olay`;
        const evTxt = kind === 'exact' ? `<b>tam ${k}</b>` : kind === 'atmost' ? `<b>en çok ${k}</b> (X ≤ ${k})` : `<b>en az ${k}</b> (X ≥ ${k})`;
        storyHtml = `${sc.ctx} hızı <b>λ = ${rate} / ${rateUnit}</b> olan bir Poisson süreciyle oluşuyor. <b>${tUnit}</b> içinde ${evTxt} olay gerçekleşme olasılığını hesapla.`;
      } else {
        const pair = rng.pick([
          { n: 100, p: 0.02 }, { n: 200, p: 0.01 }, { n: 200, p: 0.015 },
          { n: 250, p: 0.008 }, { n: 500, p: 0.004 }, { n: 400, p: 0.005 },
          { n: 100, p: 0.015 }, { n: 150, p: 0.02 },
        ]);
        n = pair.n; p = pair.p;
        lam = Math.round(n * p * 1000) / 1000;
        kind = rng.pick(['exact', 'atmost', 'atleast']);
        k = kind === 'exact' ? rng.int(1, 3) : rng.int(1, 2);
        title = `Poisson yaklaşımı · Bin(${n}, ${p})`;
        const evTxt = kind === 'exact' ? `<b>tam ${k}</b>` : kind === 'atmost' ? `<b>en çok ${k}</b> (X ≤ ${k})` : `<b>en az ${k}</b> (X ≥ ${k})`;
        storyHtml = `Bir üretim hattında her ürün bağımsız olarak <b>p = ${p}</b> olasılıkla hatalı çıkıyor. <b>n = ${n}</b> ürün kontrol ediliyor. Binom dağılımına <b>Poisson yaklaşımı</b> kullanarak ${evTxt} hatalı ürün çıkma olasılığını bul.`;
      }
    }

    const maxK = Math.max(8, Math.ceil(lam + 4 * Math.sqrt(lam) + 1));
    const pmf = [];
    for (let i = 0; i <= maxK; i++) pmf.push(poissonPmf(lam, i));
    const hl = [];
    let prob = 0;
    if (kind === 'exact') {
      prob = poissonPmf(lam, k);
      hl.push(k);
    } else if (kind === 'atmost') {
      for (let i = 0; i <= k; i++) { prob += poissonPmf(lam, i); hl.push(i); }
    } else {
      let comp = 0;
      for (let i = 0; i < k; i++) comp += poissonPmf(lam, i);
      prob = 1 - comp;
      for (let i = k; i <= maxK; i++) hl.push(i);
    }
    const p0 = Math.exp(-lam);
    const sym = kind === 'exact' ? `P(X = ${k})` : kind === 'atmost' ? `P(X ≤ ${k})` : `P(X ≥ ${k})`;

    const barsSpec = {
      type: 'bars',
      caption: `Poisson(λ = ${lam}) PMF · vurgulanan: ${sym} ≈ ${f4(prob)}`,
      labels: pmf.map((_, i) => String(i)),
      values: pmf,
      highlight: hl,
      decimals: 3,
      yLabel: 'P(X = i)',
    };

    const steps = [];
    if (mode === 'process') {
      steps.push(
        numStep({
          prompt: `İlgili zaman aralığı (<b>${tUnit}</b>) için etkin Poisson parametresi <b>λ<sub>etkin</sub> = λ·t</b> kaçtır?`,
          fields: [{ label: 'λ·t', answer: F(f6(lam)), tol: 0.001 }],
          hint: 'Hız λ\'yı verilen aralığın uzunluğu t ile çarp (birimleri eşitle!).',
          explain: `λ·t = ${rate} × ${t === 1 / 52 ? '(1/52)' : t} = <b>${lam}</b>. Bu aralıkta X ~ Poisson(${lam}) ⇒ E[X] = Var(X) = ${lam}.`,
        })
      );
    } else {
      steps.push(
        numStep({
          prompt: `Binomial(${n}, ${p}) için Poisson yaklaşım parametresi <b>λ = np</b> kaçtır?`,
          fields: [{ label: 'λ = np', answer: F(f6(lam)), tol: 0.001 }],
          hint: 'n büyük, p küçükken λ = np alınır.',
          explain: `λ = np = ${n} × ${p} = <b>${lam}</b>. (Binom varyansı np(1−p) = ${(n * p * (1 - p)).toFixed(4)} ≈ ${lam}.)`,
        })
      );
    }

    steps.push(
      numStep({
        prompt: `Başlangıç terimi <b>P(X = 0) = e<sup>−${lam}</sup></b> değerini hesapla (4 ondalık).`,
        fields: [{ label: 'P(X = 0)', answer: F(f6(p0)), tol: 0.001 }],
        hint: `P(X = 0) = e^{−${lam}} · ${lam}^0 / 0! = e^{−${lam}}.`,
        explain: `P(X = 0) = e<sup>−${lam}</sup> ≈ <b>${f4(p0)}</b>.`,
        viz: barsSpec,
      })
    );

    let probExp;
    if (kind === 'exact') {
      probExp = `P(X = ${k}) = e<sup>−${lam}</sup> · ${lam}<sup>${k}</sup> / ${k}! ≈ <b>${f4(prob)}</b>.`;
    } else if (kind === 'atmost') {
      const terms = Array.from({ length: k + 1 }, (_, i) => `P(${i})=${f4(poissonPmf(lam, i))}`);
      probExp = `P(X ≤ ${k}) = ${terms.join(' + ')} ≈ <b>${f4(prob)}</b>.`;
    } else {
      const terms = Array.from({ length: k }, (_, i) => `P(${i})=${f4(poissonPmf(lam, i))}`);
      probExp = `Tümleyen: P(X ≥ ${k}) = 1 − (${terms.join(' + ')}) ≈ <b>${f4(prob)}</b>.`;
    }

    steps.push(
      numStep({
        prompt: `İstenen <b>${sym}</b> olasılığını hesapla (en az 3–4 ondalık).`,
        fields: [{ label: sym, answer: F(f6(prob)), tol: 0.0015 }],
        hint: kind === 'atleast' ? `Tümleyen kullan: 1 − P(X ≤ ${k - 1}).` : `P(X = i) = e^{−${lam}} · ${lam}^i / i! (özyineleme: P(i+1) = (${lam}/(i+1)) P(i)).`,
        explain: probExp,
      })
    );

    if (mode === 'approx') {
      let exactBin = 0;
      for (let i = 0; i <= n; i++) {
        const inEv = kind === 'exact' ? i === k : kind === 'atmost' ? i <= k : i >= k;
        if (inEv) exactBin += binomPmfNum(n, p, i);
      }
      steps.push(
        choiceStep(
          {
            prompt: `Bin(${n}, ${p}) için gerçek binom olasılığı ≈ <b>${f4(exactBin)}</b>, Poisson(${lam}) yaklaşımı ≈ <b>${f4(prob)}</b>. Poisson yaklaşımının iyi çalışmasının temel sebebi nedir?`,
            explain: `n = ${n} büyük, p = ${p} küçük ve λ = np = ${lam} orta büyüklüktedir (H7 s.48–50). Fark yalnızca |${f4(exactBin)} − ${f4(prob)}| = ${f4(Math.abs(exactBin - prob))}.`,
          },
          'n büyük, p küçük ve λ = np orta büyüklükte olduğu için (1 − λ/n)<sup>n</sup> ≈ e<sup>−λ</sup> olur',
          ['p değeri 0.5\'e yakın olduğu için', 'Binom varyansı np(1−p) her zaman np\'den büyük olduğu için', 'Poisson dağılımı sonlu desteğe sahip olduğu için']
        )
      );
    } else {
      const recIdx = Math.max(1, k);
      const ratioF = F(f6(lam)).div(recIdx + 1);
      steps.push(
        numStep({
          prompt: `Poisson özyinelemesi Eq. (7.6)'ya göre <b>P(X = ${recIdx + 1}) / P(X = ${recIdx})</b> oranı nedir?`,
          fields: [{ label: `P(${recIdx + 1})/P(${recIdx})`, answer: ratioF, tol: 0.001 }],
          hint: 'Eq. (7.6): P(X = i + 1) / P(X = i) = λ / (i + 1).',
          explain: `Oran = λ / (${recIdx} + 1) = ${lam} / ${recIdx + 1} = <b>${ratioF.dec(4)}</b> (H7 s.66).`,
        })
      );
    }

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
      viz: { type: 'bars', caption: `Poisson(λ = ${lam}) PMF`, labels: pmf.map((_, i) => String(i)), values: pmf, decimals: 3, yLabel: 'P(X = i)' },
      steps,
      solution: `<p><b>Özet:</b> λ = ${lam} · P(X = 0) ≈ ${f4(p0)} · <b>${sym} ≈ ${f4(prob)}</b> · E[X] = Var(X) = ${lam}.</p>`,
      data: { mode, lam, rate, t, n, p, kind, k, p0, prob },
    };
  }

  reg({
    id: 'poisson-prob',
    topic: '4.5',
    title: 'Poisson ve binom yaklaşımı',
    description: 'Zaman aralığı ölçekleme (λt), doğrudan Poisson PMF ve Binom → Poisson yaklaşımı.',
    options: [
      { key: 'mode', label: 'Tip', default: 'mix', choices: [{ value: 'mix', label: 'Karışık' }, { value: 'process', label: 'Doğrudan / Süreç (λt)' }, { value: 'approx', label: 'Binom yaklaşımı (λ=np)' }] },
      { key: 'notes', label: 'Ders notu örnekleri', type: 'checkbox', default: false },
    ],
    generate: genPoisson,
  });

  // ====================================================================================================
  // 3) geom-negbin (4.6)
  // ====================================================================================================
  function genGeomNegBin(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    let mode, r, p, n, kTail, title, storyHtml, src = null;

    if (notes) {
      mode = modeOpt === 'geom' ? 'geom' : modeOpt === 'negbin' ? 'negbin' : rng.pick(['geom', 'negbin']);
      p = F('1/5');
      n = 6;
      if (mode === 'geom') {
        r = 1; kTail = 5;
        title = 'Geometrik · Yüksek tansiyon taraması (not örneği)';
        storyHtml = `Sigorta başvuru sürecinde adaylar bağımsız olarak yüksek tansiyon için test ediliyor. X = <b>ilk</b> yüksek tansiyonlu kişinin bulunduğu test sayısı olsun ve <b>E[X] = 5</b> verilsin. (a) Başarı olasılığı p'yi, (b) <b>6. kişinin ilk</b> yüksek tansiyonlu olma olasılığını P(X = 6), (c) en az 5 test gerekmesi olasılığını P(X ≥ 5) bul.`;
        src = 'H6 s.106 (a şıkkı) + s.94';
      } else {
        r = 3;
        title = 'Negatif Binom · Yüksek tansiyon taraması (not örneği)';
        storyHtml = `Sigorta başvuru sürecinde her aday bağımsız olarak <b>p = 0.2</b> olasılıkla yüksek tansiyonludur (E[ilk pozitif] = 5). <b>6. test edilen kişinin 3. yüksek tansiyonlu</b> kişi olma olasılığını (Negative Binomial, r = 3, p = 0.2) ve E[X], Var(X)'i hesapla.`;
        src = 'H6 s.106 (b şıkkı)';
      }
    } else {
      mode = modeOpt === 'mix' ? rng.pick(['geom', 'negbin']) : modeOpt;
      p = rng.pick([F('1/5'), F('1/4'), F('3/10'), F('2/5'), F('1/2')]);
      if (mode === 'geom') {
        r = 1;
        n = rng.int(3, 6);
        kTail = rng.int(3, 6);
        const st = rng.pick([
          'Bir kalite kontrol mühendisi ürünleri tek tek test ediyor',
          'Bir torbadan her çekilen top geri konarak top çekiliyor',
          'Bir satış temsilcisi potansiyel müşterileri sırayla arıyor',
        ]);
        title = `Geometrik · İlk başarı (p = ${pf(p)})`;
        storyHtml = `${st}. Her denemede başarı olasılığı bağımsız olarak <b>p = ${pf(p)}</b>. X = <b>ilk başarıya kadar gereken toplam deneme sayısı</b> olsun. P(X = ${n}), P(X ≥ ${kTail}) ve E[X], Var(X) değerlerini hesapla.`;
      } else {
        r = rng.int(2, 3);
        n = r + rng.int(2, 4);
        const st = rng.pick([
          'Bir laboratuvarda numuneler sırayla test ediliyor',
          'Bir basketbolcu serbest atış kullanıyor',
          'Bir maden mühendisi sondaj kuyuları açıyor',
        ]);
        title = `Negatif Binom · ${r}. başarı (r = ${r}, p = ${pf(p)})`;
        storyHtml = `${st}. Her deneme bağımsız ve başarı olasılığı <b>p = ${pf(p)}</b>. X = <b>${r}. başarıya kadar gereken toplam deneme sayısı</b> olsun (notlardaki tanım). <b>${n}. denemede ${r}. başarının</b> gelme olasılığını P(X = ${n}) ve E[X], Var(X)'i hesapla.`;
      }
    }

    const q = ONE.sub(p);
    const prob = mode === 'geom' ? geomPmfF(p, n) : negBinPmfF(r, p, n);
    const mean = F(r).div(p);
    const variance = F(r).mul(q).div(p.mul(p));
    const coeff = C(n - 1, r - 1);
    const tail = mode === 'geom' ? fracPow(q, kTail - 1) : null;

    // PMF bar chart (support r .. max(n+3, r+6))
    const maxX = Math.max(n + 3, r + 6);
    const labels = [], values = [], hl = [];
    for (let x = r; x <= maxX; x++) {
      labels.push(String(x));
      values.push((mode === 'geom' ? geomPmfF(p, x) : negBinPmfF(r, p, x)).toNumber());
      if (x === n) hl.push(x - r);
    }
    const vizBars = {
      type: 'bars',
      caption: `${mode === 'geom' ? `Geometric(${pf(p)})` : `Negative Binomial(r=${r}, p=${pf(p)})`} PMF · vurgulu: n = ${n}`,
      labels, values, highlight: hl, decimals: 3, yLabel: 'P(X = x)',
    };

    const steps = [];
    if (notes && mode === 'geom') {
      steps.push(
        numStep({
          prompt: `E[X] = 5 verildiğine göre başarı olasılığı <b>p</b> kaçtır?`,
          fields: [{ label: 'p', answer: p }],
          hint: 'Geometrik dağılımda E[X] = 1/p.',
          explain: `E[X] = 1/p = 5 ⇒ p = 1/5 = <b>0.2</b> (H6 s.106).`,
        })
      );
    }
    if (mode === 'negbin') {
      steps.push(
        numStep({
          prompt: `Negative Binomial PMF'indeki kombinasyon katsayısı <b>C(n − 1, r − 1)</b> bu soru için kaçtır?`,
          fields: [{ label: `C(${n - 1}, ${r - 1})`, answer: F(coeff) }],
          hint: `${r}. başarı kesinlikle ${n}. denemede olur; kalan ${r - 1} başarı ilk ${n - 1} denemeye yerleşir.`,
          explain: `C(${n} − 1, ${r} − 1) = C(${n - 1}, ${r - 1}) = <b>${fmtInt(coeff)}</b>. (C(${n},${r}) = ${fmtInt(C(n, r))} binom katsayısıdır, yanlış!)`,
        })
      );
    }
    steps.push(
      numStep({
        prompt: `<b>P(X = ${n})</b> olasılığını hesapla.`,
        fields: [{ label: `P(X = ${n})`, answer: prob, tol: prob.d > 100000n ? 0.0005 : undefined }],
        hint: mode === 'geom' ? `P(X = n) = (1 − p)^{n−1} · p.` : `P(X = n) = C(n−1, r−1) · p^r · (1−p)^{n−r}.`,
        explain:
          mode === 'geom'
            ? `P(X = ${n}) = (${pf(q)})<sup>${n - 1}</sup> · (${pf(p)}) = <b>${fd(prob)}</b>.`
            : `P(X = ${n}) = C(${n - 1},${r - 1}) · (${pf(p)})<sup>${r}</sup> · (${pf(q)})<sup>${n - r}</sup> = ${fmtInt(coeff)} · (${pf(p)})<sup>${r}</sup>(${pf(q)})<sup>${n - r}</sup> = <b>${fd(prob)}</b>.`,
        viz: vizBars,
      })
    );
    if (mode === 'geom') {
      steps.push(
        numStep({
          prompt: `İlk başarı için <b>en az ${kTail} deneme</b> gerekmesi olasılığı <b>P(X ≥ ${kTail})</b> kaçtır?`,
          fields: [{ label: `P(X ≥ ${kTail})`, answer: tail, tol: tail.d > 100000n ? 0.0005 : undefined }],
          hint: 'En az k deneme ⇔ ilk k − 1 denemenin hepsi başarısızlık: P(X ≥ k) = (1 − p)^{k−1}.',
          explain: `P(X ≥ ${kTail}) = (1 − ${pf(p)})<sup>${kTail - 1}</sup> = (${pf(q)})<sup>${kTail - 1}</sup> = <b>${fd(tail)}</b> (H6 s.94).`,
        })
      );
    }
    steps.push(
      numStep({
        prompt: `Bu dağılım için <b>E[X]</b> ve <b>Var(X)</b> değerlerini bul.`,
        fields: [
          { label: 'E[X]', answer: mean },
          { label: 'Var(X)', answer: variance },
        ],
        hint: mode === 'geom' ? 'E[X] = 1/p, Var(X) = (1 − p)/p².' : 'Notlardaki tanım (toplam deneme): E[X] = r/p, Var(X) = r(1 − p)/p².',
        explain: `E[X] = ${r}/${pf(p)} = <b>${fd(mean)}</b>; Var(X) = ${r}·(${pf(q)})/(${pf(p)})<sup>2</sup> = <b>${fd(variance)}</b>.`,
      })
    );

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
      viz: vizBars,
      steps,
      solution: `<p><b>Özet:</b> ${mode === 'geom' ? `Geom(${pf(p)})` : `NegBin(${r}, ${pf(p)})`} · <b>P(X = ${n}) = ${fd(prob)}</b>${tail ? ` · P(X ≥ ${kTail}) = ${fd(tail)}` : ''} · E[X] = ${fd(mean)} · Var(X) = ${fd(variance)}.</p>`,
      data: { mode, r, p, n, kTail, coeff, prob, tail, mean, variance },
    };
  }

  reg({
    id: 'geom-negbin',
    topic: '4.6',
    title: 'Geometrik ve negatif binom',
    description: 'İlk veya r. başarıya kadar gereken toplam deneme sayısı (Ross tanımı), P(X≥k), E[X] ve Var(X).',
    options: [
      { key: 'mode', label: 'Dağılım', default: 'mix', choices: [{ value: 'mix', label: 'Karışık' }, { value: 'geom', label: 'Geometrik' }, { value: 'negbin', label: 'Negatif binom' }] },
      { key: 'notes', label: 'Ders notu örnekleri', type: 'checkbox', default: false },
    ],
    generate: genGeomNegBin,
  });

  // ====================================================================================================
  // 4) hypergeom-multinom (4.7)
  // ====================================================================================================
  function genHyperMulti(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    const mode = modeOpt === 'mix' ? rng.pick(['hypergeom', 'multinom', 'multihyper']) : modeOpt;

    if (mode === 'hypergeom') {
      if (notes) {
        // H7 s.68-69: Elektronik parti kabulü
        const pAcc4 = hypergeomPmfF(3, 10, 4, 0); // 20/120 = 1/6
        const pAcc1 = hypergeomPmfF(3, 10, 1, 0); // 84/120 = 7/10
        const pAcc = pAcc4.mul(F('3/10')).add(pAcc1.mul(F('7/10'))); // 54/100 = 27/50
        const pRej = ONE.sub(pAcc); // 23/50 = 0.46
        const tbl = {
          type: 'matrix',
          caption: 'Parti tipleri ve kabul olasılıkları (N = 10, n = 3)',
          corner: 'Parti tipi',
          rowLabels: ['4 kusurlu (%30)', '1 kusurlu (%70)'],
          colLabels: ['Oran', 'P(0 kusurlu | tip)', 'Katkı'],
          cells: [
            ['0.30', `C(4,0)C(6,3)/C(10,3) = ${pAcc4.html()}`, pAcc4.mul(F('3/10')).dec(4)],
            ['0.70', `C(1,0)C(9,3)/C(10,3) = ${pAcc1.html()}`, pAcc1.mul(F('7/10')).dec(4)],
          ],
        };
        return {
          title: 'Hipergeometrik · Elektronik parti kontrolü (not örneği)',
          statement: `<p>Bir alıcı elektrik parçalarını <b>N = 10</b>'luk partiler halinde alıyor. Her partiden <b>iadesiz n = 3</b> parça test edip <b>3'ü de sağlamsa</b> (0 kusurlu) partiyi kabul ediyor. Partilerin <b>%30'unda 4 kusurlu</b>, <b>%70'inde 1 kusurlu</b> parça vardır. Reddedilen parti oranını hesapla.</p><p class="note">Kaynak: H7 s.68–69</p>`,
          viz: tbl,
          steps: [
            numStep({
              prompt: `4 kusurlu partinin kabul edilme olasılığı P(kabul | 4 kusurlu) ve 1 kusurlu partinin kabul edilme olasılığı P(kabul | 1 kusurlu) nedir?`,
              fields: [
                { label: 'P(kabul | 4)', answer: pAcc4 },
                { label: 'P(kabul | 1)', answer: pAcc1 },
              ],
              hint: 'Hipergeometrik: C(m, 0)·C(10 − m, 3) / C(10, 3), C(10, 3) = 120.',
              explain: `4 kusurlu: C(6,3)/C(10,3) = 20/120 = <b>1/6</b>; 1 kusurlu: C(9,3)/C(10,3) = 84/120 = <b>7/10</b>.`,
            }),
            numStep({
              prompt: `Toplam olasılıkla genel <b>kabul</b> olasılığı P(A) ve <b>red</b> olasılığı P(A<sup>c</sup>) kaçtır?`,
              fields: [
                { label: 'P(kabul)', answer: pAcc },
                { label: 'P(red)', answer: pRej },
              ],
              hint: 'P(kabul) = (0.3)·P(kabul|4) + (0.7)·P(kabul|1); P(red) = 1 − P(kabul).',
              explain: `P(kabul) = (1/6)(0.3) + (7/10)(0.7) = 0.05 + 0.49 = <b>0.54</b> ⇒ reddedilen oran = 1 − 0.54 = <b>0.46 (%46)</b> (H7 s.69).`,
            }),
          ],
          solution: `<p><b>Özet:</b> P(kabul) = 54/100 = 0.54 ⇒ partilerin <b>%46'sı reddedilir</b>.</p>`,
          data: { mode: 'hypergeom', notes: true, pAcc4, pAcc1, pAcc, pRej },
        };
      }

      const N = rng.pick([10, 12, 15, 16, 20]);
      const m = rng.int(3, Math.floor(N / 2));
      const n = rng.int(3, Math.min(5, m));
      const i = rng.int(1, Math.min(n - 1, m - 1));
      const numWays = C(m, i) * C(N - m, n - i);
      const denWays = C(N, n);
      const prob = hypergeomPmfF(n, N, m, i);
      const p = new Frac(BigInt(m), BigInt(N));
      const mean = p.mul(n);
      const fpc = new Frac(BigInt(N - n), BigInt(N - 1));
      const variance = mean.mul(ONE.sub(p)).mul(fpc);

      const pmfVals = [], pmfLabs = [], hl = [];
      for (let x = 0; x <= n; x++) {
        pmfLabs.push(String(x));
        pmfVals.push(hypergeomPmfF(n, N, m, x).toNumber());
        if (x === i) hl.push(x);
      }
      const vizBars = {
        type: 'bars',
        caption: `Hypergeometric(n=${n}, N=${N}, m=${m}) PMF · vurgulu: i = ${i}`,
        labels: pmfLabs, values: pmfVals, highlight: hl, decimals: 3, yLabel: 'P(X = x)',
      };

      return {
        title: `Hipergeometrik · İadesiz seçim (N = ${N}, m = ${m}, n = ${n})`,
        statement: `<p>Bir kutuda toplam <b>N = ${N}</b> parça var; bunların <b>m = ${m}</b> tanesi özel (beyaz), <b>${N - m}</b> tanesi standart (siyah). <b>Yerine koymadan (without replacement)</b> rastgele <b>n = ${n}</b> parça seçiliyor. X = seçilen özel parça sayısı olsun. <b>P(X = ${i})</b>, E[X] ve Var(X) değerlerini hesapla.</p>`,
        viz: vizBars,
        steps: [
          numStep({
            prompt: `İstenen durum sayısı <b>C(${m}, ${i}) · C(${N - m}, ${n - i})</b> ve tüm seçim sayısı <b>C(${N}, ${n})</b> kaçtır?`,
            fields: [
              { label: 'Pay', answer: F(numWays) },
              { label: 'Payda', answer: F(denWays) },
            ],
            hint: `${m} özelden ${i} tane, ${N - m} standarttan ${n - i} tane seçilir; tüm seçimler C(${N}, ${n}).`,
            explain: `Pay = C(${m},${i})·C(${N - m},${n - i}) = ${fmtInt(C(m, i))} × ${fmtInt(C(N - m, n - i))} = <b>${fmtInt(numWays)}</b>; Payda = C(${N},${n}) = <b>${fmtInt(denWays)}</b>.`,
          }),
          numStep({
            prompt: `<b>P(X = ${i})</b> olasılığını bul (kesir veya 4 ondalık).`,
            fields: [{ label: `P(X = ${i})`, answer: prob }],
            hint: 'Pay / Payda.',
            explain: `P(X = ${i}) = ${fmtInt(numWays)} / ${fmtInt(denWays)} = <b>${fd(prob)}</b>.`,
          }),
          numStep({
            prompt: `Bu hipergeometrik dağılımın <b>E[X]</b> ve <b>Var(X)</b> değerlerini hesapla.`,
            fields: [
              { label: 'E[X]', answer: mean },
              { label: 'Var(X)', answer: variance },
            ],
            hint: 'p = m/N olmak üzere E[X] = np ve Var(X) = np(1 − p)·(N − n)/(N − 1).',
            explain: `p = ${m}/${N} = ${pf(p)} ⇒ E[X] = ${n}·(${pf(p)}) = <b>${fd(mean)}</b>; düzeltme çarpanı (N−n)/(N−1) = ${N - n}/${N - 1} ⇒ Var(X) = <b>${fd(variance)}</b>.`,
          }),
        ],
        solution: `<p><b>Özet:</b> HG(${n}, ${N}, ${m}) · <b>P(X = ${i}) = ${fd(prob)}</b> · E[X] = ${fd(mean)} · Var(X) = ${fd(variance)}.</p>`,
        data: { mode: 'hypergeom', n, N, m, i, numWays, denWays, prob, mean, variance },
      };
    }

    if (mode === 'multinom') {
      let n, ps, xs, cats, title, storyHtml, src = null;
      if (notes) {
        n = 6; ps = [F('2/9'), F('1/6'), F('11/18')]; xs = [2, 1, 3];
        cats = ['Pist 1', 'Pist 2', 'Pist 3'];
        title = 'Multinomial · Havalimanı 3 pist (not örneği)';
        storyHtml = `Üç pistli bir havalimanında rastgele gelen bir uçağın pistleri kullanma olasılıkları bağımsız olarak <b>Pist 1: 2/9</b>, <b>Pist 2: 1/6</b>, <b>Pist 3: 11/18</b>'dir. Rastgele gelen <b>n = 6</b> uçağın <b>2, 1, 3</b> biçiminde dağılma olasılığını hesapla.`;
        src = 'H7 s.80–81';
      } else {
        const bank = [
          { ps: [F('1/2'), F('1/3'), F('1/6')], cats: ['Tip A', 'Tip B', 'Tip C'] },
          { ps: [F('1/2'), F('1/4'), F('1/4')], cats: ['Kabul', 'Yeniden işleme', 'Hurda'] },
          { ps: [F('2/5'), F('2/5'), F('1/5')], cats: ['Hafif', 'Orta', 'Ağır'] },
          { ps: [F('1/2'), F('3/10'), F('1/5')], cats: ['Rota 1', 'Rota 2', 'Rota 3'] },
        ];
        const b = rng.pick(bank);
        ps = b.ps; cats = b.cats;
        n = rng.int(5, 6);
        const x1 = rng.int(1, n - 2);
        const x2 = rng.int(1, n - x1 - 1);
        const x3 = n - x1 - x2;
        xs = [x1, x2, x3];
        title = `Multinomial · 3 kategori (n = ${n})`;
        storyHtml = `Bağımsız <b>n = ${n}</b> denemenin her birinde 3 kategori şu olasılıklarla oluşuyor: <b>${cats[0]}: ${pf(ps[0])}</b>, <b>${cats[1]}: ${pf(ps[1])}</b>, <b>${cats[2]}: ${pf(ps[2])}</b> (toplam = 1). Bu ${n} denemede sırasıyla <b>(${xs.join(', ')})</b> adet sonucun gelme olasılığını bul.`;
      }
      const coeff = multinomial(n, xs);
      const prob = multinomPmfF(n, ps, xs);
      const e1 = ps[0].mul(n);
      const tbl = {
        type: 'matrix',
        caption: `Multinomial parametreleri (n = ${n})`,
        corner: 'Kategori',
        rowLabels: cats,
        colLabels: ['p<sub>j</sub>', 'İstenen x<sub>j</sub>'],
        cells: cats.map((_, j) => [pf(ps[j]), String(xs[j])]),
      };
      return {
        title,
        statement: `<p>${storyHtml}</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
        viz: tbl,
        steps: [
          numStep({
            prompt: `Multinomial katsayısı <b>${n}! / (${xs.map((x) => x + '!').join('·')})</b> kaçtır?`,
            fields: [{ label: 'Katsayı', answer: F(coeff) }],
            hint: 'n farklı denemenin x₁, x₂, x₃ büyüklüğünde gruplara bölünme sayısı: n! / (x₁! x₂! x₃!).',
            explain: `${n}! / (${xs.map((x) => x + '!').join('·')}) = ${fmtInt(fact(n))} / (${xs.map((x) => fmtInt(fact(x))).join('·')}) = <b>${fmtInt(coeff)}</b>.`,
          }),
          numStep({
            prompt: `İstenen multinomial olasılığı <b>f(${xs.join(', ')})</b> kaçtır? (Kesir ya da en az 4 ondalık)`,
            fields: [{ label: `f(${xs.join(',')})`, answer: prob, tol: prob.d > 100000n ? 0.0005 : undefined }],
            hint: 'Katsayı × p₁^{x₁} · p₂^{x₂} · p₃^{x₃}.',
            explain: `f(${xs.join(',')}) = ${fmtInt(coeff)} · (${pf(ps[0])})<sup>${xs[0]}</sup>(${pf(ps[1])})<sup>${xs[1]}</sup>(${pf(ps[2])})<sup>${xs[2]}</sup> = <b>${fd(prob)}</b>.`,
          }),
          numStep({
            prompt: `Yalnızca ilk kategori (${cats[0]}) sayısına X<sub>1</sub> dersek, beklenen değer <b>E[X<sub>1</sub>]</b> kaçtır?`,
            fields: [{ label: 'E[X₁]', answer: e1 }],
            hint: 'Marjinal olarak X₁ ~ Binomial(n, p₁) ⇒ E[X₁] = n·p₁.',
            explain: `E[X<sub>1</sub>] = n · p<sub>1</sub> = ${n} · (${pf(ps[0])}) = <b>${fd(e1)}</b>.`,
          }),
        ],
        solution: `<p><b>Özet:</b> Katsayı = ${fmtInt(coeff)} · <b>f(${xs.join(',')}) = ${fd(prob)}</b> · E[X<sub>1</sub>] = ${fd(e1)}.</p>`,
        data: { mode: 'multinom', n, ps, xs, coeff, prob, e1 },
      };
    }

    // multihyper
    let as, xs, cats, title, storyHtml, src = null;
    if (notes) {
      as = [3, 4, 3]; xs = [1, 2, 2]; cats = ['O grubu', 'A grubu', 'B grubu'];
      title = 'Çok değişkenli hipergeometrik · Kan grupları (not örneği)';
      storyHtml = `Biyolojik bir çalışma için <b>10 kişilik</b> grupta <b>3 kişi O</b>, <b>4 kişi A</b> ve <b>3 kişi B</b> kan grubundadır. <b>İadesiz</b> seçilen <b>5 kişilik</b> rastgele örneklemde <b>1 O, 2 A, 2 B</b> bulunma olasılığını hesapla.`;
      src = 'H7 s.83';
    } else {
      const a1 = rng.int(3, 5), a2 = rng.int(3, 5), a3 = rng.int(3, 5);
      as = [a1, a2, a3];
      xs = [rng.int(1, a1 - 1), rng.int(1, a2 - 1), rng.int(1, a3 - 1)];
      if (xs[0] + xs[1] + xs[2] > 6) xs[2] = Math.max(1, 6 - xs[0] - xs[1]);
      cats = ['Kırmızı', 'Mavi', 'Yeşil'];
      const N = as[0] + as[1] + as[2], n = xs[0] + xs[1] + xs[2];
      title = `Çok değişkenli hipergeometrik · 3 renk (N = ${N}, n = ${n})`;
      storyHtml = `Bir torbada <b>${as[0]} ${cats[0]}</b>, <b>${as[1]} ${cats[1]}</b> ve <b>${as[2]} ${cats[2]}</b> (toplam N = ${N}) top var. <b>Yerine koymadan</b> seçilen <b>n = ${n}</b> topta sırasıyla <b>${xs[0]} ${cats[0]}, ${xs[1]} ${cats[1]}, ${xs[2]} ${cats[2]}</b> gelme olasılığını bul.`;
    }
    const N = as.reduce((a, b) => a + b, 0);
    const n = xs.reduce((a, b) => a + b, 0);
    const numWays = as.reduce((p, a, j) => p * C(a, xs[j]), 1n);
    const denWays = C(N, n);
    const prob = multiHyperPmfF(as, xs);
    const tbl = {
      type: 'matrix',
      caption: `Çok değişkenli hipergeometrik (N = ${N}, n = ${n})`,
      corner: 'Sınıf',
      rowLabels: cats,
      colLabels: ['Kitle a<sub>j</sub>', 'Seçim x<sub>j</sub>'],
      cells: cats.map((_, j) => [String(as[j]), String(xs[j])]),
    };

    return {
      title,
      statement: `<p>${storyHtml}</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
      viz: tbl,
      steps: [
        numStep({
          prompt: `Pay <b>${as.map((a, j) => `C(${a},${xs[j]})`).join('·')}</b> ve payda <b>C(${N}, ${n})</b> değerlerini hesapla.`,
          fields: [
            { label: 'Pay', answer: F(numWays) },
            { label: 'Payda', answer: F(denWays) },
          ],
          hint: 'Her sınıftan istenen sayı kombinasyonla seçilir ve çarpılır; payda toplam C(N, n).',
          explain: `Pay = ${as.map((a, j) => fmtInt(C(a, xs[j]))).join(' × ')} = <b>${fmtInt(numWays)}</b>; Payda = C(${N},${n}) = <b>${fmtInt(denWays)}</b>.`,
        }),
        numStep({
          prompt: `İstenen olasılık <b>f(${xs.join(', ')})</b> kaçtır?`,
          fields: [{ label: `f(${xs.join(',')})`, answer: prob }],
          hint: 'Pay / Payda.',
          explain: `f(${xs.join(',')}) = ${fmtInt(numWays)} / ${fmtInt(denWays)} = <b>${fd(prob)}</b>.`,
        }),
        choiceStep(
          {
            prompt: `Bu deney <b>yerine koyarak (iadeli)</b> yapılsaydı hangi dağılım kullanılırdı?`,
            explain: 'k sınıflı + iadeli/bağımsız = Multinomial; k sınıflı + iadesiz = Multivariate Hypergeometric (H7 s.76–83).',
          },
          'Multinomial dağılım',
          ['Poisson dağılımı', 'Negatif binom dağılımı', 'İki sınıflı hipergeometrik dağılım']
        ),
      ],
      solution: `<p><b>Özet:</b> Çok değişkenli hipergeometrik · ${fmtInt(numWays)} / ${fmtInt(denWays)} = <b>${fd(prob)}</b>.</p>`,
      data: { mode: 'multihyper', as, xs, N, n, numWays, denWays, prob },
    };
  }

  reg({
    id: 'hypergeom-multinom',
    topic: '4.7',
    title: 'Hipergeometrik ve multinomial',
    description: 'İadesiz 2 sınıflı (hipergeometrik), bağımsız k sınıflı (multinomial) ve iadesiz k sınıflı seçimler.',
    options: [
      { key: 'mode', label: 'Dağılım', default: 'mix', choices: [{ value: 'mix', label: 'Karışık' }, { value: 'hypergeom', label: 'Hipergeometrik' }, { value: 'multinom', label: 'Multinomial' }, { value: 'multihyper', label: 'Çok değ. hipergeometrik' }] },
      { key: 'notes', label: 'Ders notu örnekleri', type: 'checkbox', default: false },
    ],
    generate: genHyperMulti,
  });

  // ====================================================================================================
  // 5) indicator-expectation (4.8)
  // ====================================================================================================
  function genIndicator(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const modeOpt = opts.mode || 'mix';
    const mode = modeOpt === 'mix' ? rng.pick(['boxes', 'sum']) : modeOpt;

    if (mode === 'boxes') {
      let n, m, ps, equal, title, storyHtml, src = null;
      if (notes) {
        n = 10; m = 5; ps = [F('1/5'), F('1/5'), F('1/5'), F('1/5'), F('1/5')]; equal = true;
        title = 'Gösterge değişkenleri · Kutulara top (not örneği, eşit olasılık)';
        storyHtml = `<b>n = 10</b> top <b>m = 5</b> kutuya atılıyor; her top diğerlerinden bağımsız olarak her kutuya eşit olasılıkla <b>p<sub>i</sub> = 1/5 = 0.2</b> ile giriyor (H8 s.51–53 formülünün eşit olasılıklı sayısal uygulaması). Boş kutuların ve tam 1 top içeren kutuların <b>beklenen sayısını</b> bul.`;
        src = 'H8 s.51–53 (notlarda genel p_i sembolik; p_i = 1/5 sayısal kontrol)';
      } else {
        equal = rng.chance(0.55);
        if (equal) {
          m = rng.pick([4, 5, 6]);
          n = rng.int(m, m + 4);
          ps = Array.from({ length: m }, () => new Frac(1n, BigInt(m)));
          title = `Gösterge değişkenleri · ${n} top, ${m} eşit kutu`;
          storyHtml = `<b>n = ${n}</b> top <b>m = ${m}</b> kutuya atılıyor; her top bağımsız olarak herhangi bir kutuya <b>p = 1/${m}</b> olasılıkla düşüyor. Boş kalan kutuların ve tam 1 top alan kutuların beklenen sayısını hesapla.`;
        } else {
          const pBank = [
            [F('1/2'), F('1/4'), F('1/4')],
            [F('1/2'), F('3/10'), F('1/5')],
            [F('2/5'), F('2/5'), F('1/5')],
            [F('1/2'), F('1/6'), F('1/6'), F('1/6')],
          ];
          ps = rng.pick(pBank);
          m = ps.length;
          n = rng.int(4, 6);
          title = `Gösterge değişkenleri · ${n} top, ${m} farklı olasılıklı kutu`;
          storyHtml = `<b>n = ${n}</b> top <b>m = ${m}</b> kutuya bağımsız olarak atılıyor. Bir topun kutulara düşme olasılıkları sırasıyla <b>(${ps.map(pf).join(', ')})</b> (toplam = 1). Boş kutuların ve tam 1 top içeren kutuların beklenen sayısını hesapla.`;
        }
      }

      // E[boş] = Σ (1 - p_i)^n ; E[tam 1] = Σ n * p_i * (1 - p_i)^{n-1}
      const pEmpty = ps.map((p) => fracPow(ONE.sub(p), n));
      const pOne = ps.map((p) => p.mul(n).mul(fracPow(ONE.sub(p), n - 1)));
      const eEmpty = pEmpty.reduce((a, b) => a.add(b), ZERO);
      const eOne = pOne.reduce((a, b) => a.add(b), ZERO);

      const tbl = {
        type: 'matrix',
        caption: `Kutu başına gösterge olasılıkları (n = ${n} top)`,
        corner: 'Kutu',
        rowLabels: ps.map((_, j) => `Kutu ${j + 1}`),
        colLabels: ['p<sub>i</sub>', 'P(boş) = (1−p<sub>i</sub>)<sup>n</sup>', 'P(tam 1) = n·p<sub>i</sub>(1−p<sub>i</sub>)<sup>n−1</sup>'],
        cells: ps.map((p, j) => [pf(p), pEmpty[j].dec(4), pOne[j].dec(4)]),
      };

      return {
        title,
        statement: `<p>${storyHtml}</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
        viz: tbl,
        steps: [
          numStep({
            prompt: `Kutu 1 için gösterge değişkeni X<sub>1</sub> = 1 (kutu 1 boşsa) olsun. <b>E[X<sub>1</sub>] = P(kutu 1 boş)</b> kaçtır?`,
            fields: [{ label: 'P(kutu 1 boş)', answer: pEmpty[0], tol: pEmpty[0].d > 100000n ? 0.0005 : undefined }],
            hint: `Kutu 1'e giren top sayısı Bin(${n}, ${pf(ps[0])}) ⇒ 0 top olasılığı (1 − p₁)^${n}.`,
            explain: `E[X<sub>1</sub>] = (1 − ${pf(ps[0])})<sup>${n}</sup> = (${pf(ONE.sub(ps[0]))})<sup>${n}</sup> = <b>${fd(pEmpty[0])}</b>.`,
          }),
          numStep({
            prompt: `Tüm ${m} kutu toplanarak <b>beklenen boş kutu sayısı E[Σ X<sub>i</sub>]</b> kaç bulunur?`,
            fields: [{ label: 'E[boş kutu]', answer: eEmpty, tol: eEmpty.d > 100000n ? 0.001 : undefined }],
            hint: equal ? `Tüm kutular simetrik: ${m} × P(kutu 1 boş).` : 'Her kutu için (1 − p_i)^n değerlerini topla.',
            explain: equal
              ? `E[Σ X<sub>i</sub>] = ${m} · (${pf(ONE.sub(ps[0]))})<sup>${n}</sup> = <b>${fd(eEmpty)}</b>.`
              : `E[Σ X<sub>i</sub>] = ${pEmpty.map((x) => x.dec(4)).join(' + ')} = <b>${fd(eEmpty)}</b>.`,
          }),
          numStep({
            prompt: `<b>Tam 1 top içeren kutuların beklenen sayısı E[Σ Y<sub>i</sub>]</b> kaçtır?`,
            fields: [{ label: 'E[tam 1 top]', answer: eOne, tol: eOne.d > 100000n ? 0.001 : undefined }],
            hint: `Kutu i için P(tam 1 top) = C(${n}, 1) · p_i · (1 − p_i)^{${n - 1}} = ${n}·p_i·(1−p_i)^{${n - 1}}; tüm kutular üzerinden topla.`,
            explain: equal
              ? `E[Σ Y<sub>i</sub>] = ${m} · ${n} · (${pf(ps[0])}) · (${pf(ONE.sub(ps[0]))})<sup>${n - 1}</sup> = <b>${fd(eOne)}</b>.`
              : `E[Σ Y<sub>i</sub>] = ${pOne.map((x) => x.dec(4)).join(' + ')} = <b>${fd(eOne)}</b>.`,
          }),
          choiceStep(
            {
              prompt: `X<sub>1</sub>, …, X<sub>${m}</sub> (kutuların boş olma göstergeleri) bağımsız <b>değildir</b> (hepsi birden 1 olamaz). Buna rağmen E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] neden tam olarak doğrudur?`,
              explain: 'Corollary 9.2 (H8 s.46–47): Beklenen değerin doğrusallığı hiçbir bağımsızlık koşulu gerektirmez. (Varyans için ise bağımsızlık gerekir!)',
            },
            'Beklenen değerin doğrusallığı (Corollary 9.2) değişkenler bağımlı olsa da her zaman geçerlidir',
            ['Sadece büyük n için yaklaşık bir sonuçtur', 'Kutular özdeş olduğu için göstergeler aslında bağımsızdır', 'Top sayısı kutu sayısından büyük olduğu için geçerlidir']
          ),
        ],
        solution: `<p><b>Özet:</b> E[boş kutu] = <b>${fd(eEmpty)}</b> · E[tam 1 top] = <b>${fd(eOne)}</b>.</p>`,
        data: { mode: 'boxes', n, m, ps, equal, pEmpty, pOne, eEmpty, eOne },
      };
    }

    // mode === 'sum': otoyollar / zarlar / ardışık aynı atış çiftleri
    if (notes) {
      const pick = rng.pick(['highways', 'dice']);
      if (pick === 'highways') {
        const lams = [F('3/10'), F('5/10'), F('7/10')];
        const total = F('3/2');
        return {
          title: 'Toplamların beklenen değeri · Üç otoyol (not örneği)',
          statement: `<p>Bir ilçede 3 otoyoldaki günlük kaza sayıları sırasıyla <b>Poisson(0.3)</b>, <b>Poisson(0.5)</b> ve <b>Poisson(0.7)</b> rastgele değişkenleridir. Bugün bu üç otoyolda gerçekleşecek <b>toplam beklenen kaza sayısını</b> bul.</p><p class="note">Kaynak: H8 s.49–50</p>`,
          steps: [
            numStep({
              prompt: `Her otoyolun beklenen kaza sayısı ve toplam beklenen kaza sayısı <b>E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>]</b> kaçtır?`,
              fields: [{ label: 'E[toplam]', answer: total }],
              hint: 'Poisson(λ) için E[X] = λ ve E[X₁ + X₂ + X₃] = E[X₁] + E[X₂] + E[X₃].',
              explain: `E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = <b>1.5</b> (H8 s.50).`,
            }),
            choiceStep(
              {
                prompt: `Bu 3 otoyoldaki kazalar aynı hava durumundan etkilendiği için <b>bağımlı</b> olsaydı, E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] değişir miydi?`,
                explain: 'Değişmez! E[Σ X_i] = Σ E[X_i] bağımlılıktan etkilenmez (Corollary 9.2).',
              },
              'Hayır, yine tam 1.5 olur (beklenen değerin doğrusallığı bağımsızlık istemez)',
              ['Evet, pozitif bağımlılıkta 1.5\'ten büyük olur', 'Evet, ortak dağılım bilinmeden hesaplanamaz', 'Hayır, çünkü Poisson değişkenleri her zaman bağımsızdır']
            ),
          ],
          solution: `<p><b>Özet:</b> E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = <b>1.5</b>.</p>`,
          data: { mode: 'sum', sub: 'highways', lams, total },
        };
      }
      const nDice = 10;
      const eOneDie = F('7/2');
      const total = eOneDie.mul(nDice);
      return {
        title: 'Toplamların beklenen değeri · n adil zar (not örneği)',
        statement: `<p><b>n = ${nDice}</b> adet adil zar atılıyor. Üst yüzlerin toplamı X = Σ<sub>i=1..${nDice}</sub> X<sub>i</sub>'nin beklenen değerini bul.</p><p class="note">Kaynak: H8 s.48 (E[X] = 3.5n)</p>`,
        steps: [
          numStep({
            prompt: `Tek bir adil zarın beklenen değeri <b>E[X<sub>1</sub>]</b> ve ${nDice} zarın toplamının beklenen değeri <b>E[X]</b> kaçtır?`,
            fields: [
              { label: 'E[X₁]', answer: eOneDie },
              { label: 'E[X]', answer: total },
            ],
            hint: 'E[X₁] = (1+2+3+4+5+6)/6 = 3.5; E[Σ X_i] = n · 3.5.',
            explain: `E[X<sub>1</sub>] = 21/6 = <b>3.5</b> ⇒ E[X] = ${nDice} × 3.5 = <b>${fd(total)}</b>.`,
          }),
        ],
        solution: `<p><b>Özet:</b> E[X] = 3.5 × ${nDice} = <b>${fd(total)}</b>.</p>`,
        data: { mode: 'sum', sub: 'dice', nDice, eOneDie, total },
      };
    }

    // Rastgele sum: bağımlı göstergeler — n bağımsız para atışında ardışık aynı gelen (TT veya YY) çift sayısı
    const nFlips = rng.int(6, 12);
    const p = rng.pick([F('1/2'), F('3/5'), F('2/5'), F('3/4'), F('1/4')]);
    const q = ONE.sub(p);
    const pPair = p.mul(p).add(q.mul(q)); // P(i ve i+1 aynı) = p^2 + (1-p)^2
    const nPairs = nFlips - 1;
    const total = pPair.mul(nPairs);

    return {
      title: `Gösterge değişkenleri · Ardışık eşleşen çiftler (n = ${nFlips})`,
      statement: `<p>Tura gelme olasılığı <b>p = ${pf(p)}</b> olan bir madeni para bağımsız olarak <b>n = ${nFlips}</b> kez atılıyor. Ardışık iki atışın (i. ve (i+1). atış, i = 1, …, ${nPairs}) <b>aynı gelme</b> (ikisi de tura ya da ikisi de yazı) sayısına X diyelim. Gösterge değişkenleri kullanarak <b>E[X]</b>'i bul.</p>`,
      steps: [
        numStep({
          prompt: `Toplam kaç adet ardışık çift (gösterge değişkeni I<sub>i</sub>) vardır?`,
          fields: [{ label: 'Çift sayısı', answer: F(nPairs) }],
          hint: `1-2, 2-3, …, (${nFlips}−1)-${nFlips} çiftlerini say.`,
          explain: `${nFlips} atışta <b>${nPairs}</b> ardışık çift vardır (i = 1, …, ${nPairs}).`,
        }),
        numStep({
          prompt: `Herhangi bir ardışık çiftin aynı gelme olasılığı <b>E[I<sub>i</sub>] = P(TT veya YY)</b> nedir?`,
          fields: [{ label: 'E[I_i]', answer: pPair }],
          hint: 'P(TT) + P(YY) = p² + (1 − p)².',
          explain: `E[I<sub>i</sub>] = (${pf(p)})<sup>2</sup> + (${pf(q)})<sup>2</sup> = <b>${fd(pPair)}</b>.`,
        }),
        numStep({
          prompt: `Toplam beklenen ardışık aynı çift sayısı <b>E[X] = Σ E[I<sub>i</sub>]</b> kaçtır?`,
          fields: [{ label: 'E[X]', answer: total }],
          hint: 'I_i\'ler komşu oldukları için bağımlıdır ama E[Σ I_i] = Σ E[I_i] yine tam doğrudur!',
          explain: `E[X] = ${nPairs} · (${fd(pPair)}) = <b>${fd(total)}</b>.`,
        }),
      ],
      solution: `<p><b>Özet:</b> ${nPairs} gösterge · her biri ${fd(pPair)} · <b>E[X] = ${fd(total)}</b>.</p>`,
      data: { mode: 'sum', sub: 'pairs', nFlips, p, nPairs, pPair, total },
    };
  }

  reg({
    id: 'indicator-expectation',
    topic: '4.8',
    title: 'Gösterge değişkenleriyle beklenen sayı',
    description: 'E[Σ Xᵢ] = Σ E[Xᵢ] (bağımsızlık gerekmez!): kutulara top, toplam beklenen değer ve ardışık çiftler.',
    options: [
      { key: 'mode', label: 'Problem tipi', default: 'mix', choices: [{ value: 'mix', label: 'Karışık' }, { value: 'boxes', label: 'Kutulara top' }, { value: 'sum', label: 'Toplam / ardışık çiftler' }] },
      { key: 'notes', label: 'Ders notu örnekleri', type: 'checkbox', default: false },
    ],
    generate: genIndicator,
  });

  // ====================================================================================================
  // 6) which-dist (4.7) — "Hangi dağılım?" senaryo tanıma (MCQ)
  // ====================================================================================================
  const DIST_BANK = [
    (rng) => {
      const n = rng.int(8, 20), p = rng.pick(['0.05', '0.15', '0.2', '0.3']);
      return {
        dist: 'Binomial',
        q: `Bir fabrikada her parça bağımsız olarak p = ${p} olasılıkla kusurludur. Rastgele seçilen <b>n = ${n}</b> parçalık bir örneklemdeki kusurlu parça sayısı X hangi dağılıma uyar?`,
        correct: `Binomial(n = ${n}, p = ${p})`,
        wrong: [`Hypergeometric(${n}, …, …)`, `Geometric(p = ${p})`, `Negative Binomial(r = ${n}, p = ${p})`],
        explain: `Sabit n = ${n} bağımsız Bernoulli(${p}) denemesindeki toplam başarı sayısı ⇒ <b>Binomial(${n}, ${p})</b> (H6 s.74).`,
      };
    },
    (rng) => {
      const N = rng.pick([15, 20, 25]), m = rng.int(4, 8), n = rng.int(3, 6);
      return {
        dist: 'Hypergeometric',
        q: `Bir partideki <b>${N}</b> elektronik bileşenin <b>${m}</b> tanesi kusurludur. Kalite kontrol için <b>yerine koymadan ${n}</b> bileşen seçiliyor. Seçilenler arasındaki kusurlu sayısı X hangi dağılıma uyar?`,
        correct: `Hypergeometric(n = ${n}, N = ${N}, m = ${m})`,
        wrong: [`Binomial(n = ${n}, p = ${m}/${N})`, `Negative Binomial(r = ${m}, p = ${n}/${N})`, `Poisson(λ = ${n}·${m}/${N})`],
        explain: `Sonlu kitleden (N = ${N}) <b>yerine koymadan</b> n = ${n} seçim yapıldığı için denemeler bağımlıdır ⇒ <b>Hypergeometric</b> (H7 s.67).`,
      };
    },
    (rng) => {
      const p = rng.pick(['0.1', '0.2', '0.25', '0.3']);
      return {
        dist: 'Geometric',
        q: `Her bir adayın bağımsız olarak p = ${p} olasılıkla işe uygun olduğu bir mülakat sürecinde, <b>ilk</b> uygun adayı bulana kadar yapılan toplam mülakat sayısı X hangi dağılıma uyar?`,
        correct: `Geometric(p = ${p})`,
        wrong: [`Binomial(n = 1, p = ${p})`, `Poisson(λ = ${p})`, `Negative Binomial(r = 2, p = ${p})`],
        explain: `Bağımsız Bernoulli(${p}) denemelerinde <b>ilk başarıya kadar gereken toplam deneme sayısı</b> ⇒ <b>Geometric(${p})</b> (H6 s.91).`,
      };
    },
    (rng) => {
      const r = rng.int(3, 5), p = rng.pick(['0.15', '0.2', '0.25', '0.4']);
      return {
        dist: 'Negative Binomial',
        q: `Bir laboratuvarda her numune bağımsız olarak p = ${p} olasılıkla pozitif çıkıyor. <b>${r}. pozitif numuneyi</b> elde edene kadar test edilen toplam numune sayısı X hangi dağılıma uyar?`,
        correct: `Negative Binomial(r = ${r}, p = ${p})`,
        wrong: [`Binomial(n = ${r}, p = ${p})`, `Geometric(p = ${p})`, `Hypergeometric`],
        explain: `<b>r = ${r}. başarıya kadar gereken toplam deneme sayısı</b> (sabit r, rastgele deneme sayısı n) ⇒ <b>Negative Binomial(r = ${r}, p = ${p})</b> (H6 s.99–101).`,
      };
    },
    (rng) => {
      const rate = rng.pick([2, 3, 4, 5]), t = rng.pick([2, 3]);
      return {
        dist: 'Poisson',
        q: `Bir acil servise hastalar saatte ortalama <b>λ = ${rate}</b> hızıyla bir Poisson süreciyle geliyor. Gelecek <b>${t} saatte</b> gelen hasta sayısı N(${t}) hangi dağılıma uyar?`,
        correct: `Poisson(λt = ${rate * t})`,
        wrong: [`Poisson(λ = ${rate})`, `Geometric(p = 1/${rate})`, `Binomial(n = ${t}, p = ${rate})`],
        explain: `Hızı λ = ${rate}/saat olan Poisson sürecinde t = ${t} saatlik aralıktaki olay sayısı <b>Poisson(λt = ${rate * t})</b> dağılır (H7 s.62).`,
      };
    },
    (rng) => {
      const n = rng.pick([500, 1000, 2000]), p = rng.pick(['0.002', '0.003', '0.005']);
      const lam = +(n * Number(p)).toFixed(2);
      return {
        dist: 'Poisson approx',
        q: `Bir kitapta <b>n = ${n}</b> sayfa var ve her sayfada bağımsız olarak <b>p = ${p}</b> olasılıkla baskı hatası oluyor. Toplam hatalı sayfa sayısını pratik olarak en iyi hangi yaklaşımla modelleyebilirsin?`,
        correct: `Poisson yaklaşımı: λ = np = ${lam}`,
        wrong: [`Geometric(p = ${p})`, `Hypergeometric(${n}, …, …)`, `Multinomial`],
        explain: `n = ${n} büyük, p = ${p} çok küçük ve λ = np = ${lam} orta büyüklükte ⇒ <b>Binomun Poisson(${lam}) yaklaşımı</b> (H7 s.48–51).`,
      };
    },
    (rng) => {
      const n = rng.int(8, 15);
      return {
        dist: 'Multinomial',
        q: `Bir çağrı merkezine gelen her müşteri bağımsız olarak %50 teknik destek, %30 fatura, %20 iptal hattına yönleniyor. Rastgele <b>n = ${n}</b> aramanın bu <b>3 kategoriye</b> dağılımı (X<sub>1</sub>, X<sub>2</sub>, X<sub>3</sub>) hangi dağılıma uyar?`,
        correct: `Multinomial(n = ${n}; 0.5, 0.3, 0.2)`,
        wrong: [`Multivariate Hypergeometric`, `Binomial(n = ${n}, p = 0.5)`, `Poisson(λ = ${n})`],
        explain: `n = ${n} <b>bağımsız</b> deneme ve <b>k = 3</b> kategori (sabit p<sub>1</sub>+p<sub>2</sub>+p<sub>3</sub> = 1) ⇒ <b>Multinomial</b> (H7 s.76–79).`,
      };
    },
    (rng) => {
      const n = rng.int(4, 6);
      return {
        dist: 'Multivariate Hypergeometric',
        q: `Bir kutuda 5 kırmızı, 6 mavi ve 4 sarı bilye (toplam 15) vardır. <b>Yerine koymadan n = ${n}</b> bilye seçildiğinde renk sayıları (X<sub>1</sub>, X<sub>2</sub>, X<sub>3</sub>) hangi dağılıma uyar?`,
        correct: `Multivariate Hypergeometric (a = (5, 6, 4), N = 15, n = ${n})`,
        wrong: [`Multinomial(n = ${n}; 5/15, 6/15, 4/15)`, `Hypergeometric (2 sınıflı)`, `Negative Binomial`],
        explain: `Sonlu kitlede <b>k = 3 sınıf</b> ve <b>yerine koymadan</b> seçim ⇒ <b>Multivariate Hypergeometric</b> (H7 s.82–83). İadeli olsaydı Multinomial olurdu.`,
      };
    },
    (rng) => {
      const p = rng.pick(['0.12', '0.35', '0.6', '0.8']);
      return {
        dist: 'Bernoulli',
        q: `Tek bir ürün kalite testine sokuluyor; sağlam çıkarsa X = 1 (olasılık ${p}), kusurlu çıkarsa X = 0 (olasılık ${(1 - Number(p)).toFixed(2)}). X hangi dağılıma uyar?`,
        correct: `Bernoulli(p = ${p})`,
        wrong: [`Geometric(p = ${p})`, `Poisson(λ = ${p})`, `Hypergeometric`],
        explain: `Tek bir başarı/başarısızlık (0–1) denemesi ⇒ <b>Bernoulli(${p})</b> (yani Binomial(1, ${p}), H6 s.73).`,
      };
    },
  ];

  function genWhichDist(rng) {
    const picked = rng.shuffle(DIST_BANK).slice(0, 4).map((fn) => fn(rng));
    const steps = picked.map((item) =>
      choiceStep(
        {
          prompt: item.q,
          explain: item.explain,
        },
        item.correct,
        item.wrong
      )
    );
    return {
      title: 'Hangi dağılım? · Senaryo tanıma',
      statement: `<p>Aşağıdaki <b>4 senaryonun</b> her biri için uygun kesikli olasılık dağılımını ve parametrelerini seç. <i>İpucu:</i> iadeli/iadesiz, sabit deneme sayısı vs ilk/r. başarı, 2 vs k kategori ve nadir olay / zaman aralığı ipuçlarına dikkat et.</p>`,
      steps,
      solution: `<p><b>Doğru eşleşmeler:</b> ${picked.map((x, i) => `${i + 1}) <b>${x.dist}</b>`).join(' · ')}.</p>`,
      data: { picked: picked.map((x) => ({ dist: x.dist, correct: x.correct })) },
    };
  }

  reg({
    id: 'which-dist',
    topic: '4.7',
    title: 'Hangi dağılım? (Senaryo tanıma)',
    description: 'Verilen hikâyeden 8 kesikli dağılımdan hangisinin ve hangi parametrelerin kullanılacağını tanı.',
    options: [],
    generate: genWhichDist,
  });

  // Testler için saf yardımcıları dışarı aç
  PT.drills['binomial-prob'].lib = { binomPmfF, binomPmfNum, poissonPmf, geomPmfF, negBinPmfF, hypergeomPmfF, multinomPmfF, multiHyperPmfF, fracPow };
})();
