/* Adım adım interaktif anlatım — 5.3 Normal dağılım, standardizasyon ve Z tablosu (H9 s.50–85; H10 s.41, 55).
   PT.registerWalk({ topic: '5.3', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = ders notu örnekleri (N(300, 50²) P(X>362), N(3, σ²=9), ters kullanım N(40, 6²), gebelik N(270, 100));
   başka seed = PT.rng(seed) ile yeni temiz sayılar (aynı seed aynı soruları üretir).
   Saf kısım (Z tablosu, erf, solveForward, solveReverse, scenario) Node'da test edilir: tests/walk-normal-z.test.js.
   DOM yalnız mount() içinde kullanılır. */
(function () {
  const PT = window.PT;

  // ------------------------------------------------------------------ Ross Table 5.1 (H9 s.61) + erf
  // 35 satır (0.0 .. 3.4) × 10 sütun (.00 .. .09); değerler Φ(z) × 10000
  const Z_TABLE = [
    [5000, 5040, 5080, 5120, 5160, 5199, 5239, 5279, 5319, 5359], // 0.0
    [5398, 5438, 5478, 5517, 5557, 5596, 5636, 5675, 5714, 5753], // 0.1
    [5793, 5832, 5871, 5910, 5948, 5987, 6026, 6064, 6103, 6141], // 0.2
    [6179, 6217, 6255, 6293, 6331, 6368, 6406, 6443, 6480, 6517], // 0.3
    [6554, 6591, 6628, 6664, 6700, 6736, 6772, 6808, 6844, 6879], // 0.4
    [6915, 6950, 6985, 7019, 7054, 7088, 7123, 7157, 7190, 7224], // 0.5
    [7257, 7291, 7324, 7357, 7389, 7422, 7454, 7486, 7517, 7549], // 0.6
    [7580, 7611, 7642, 7673, 7704, 7734, 7764, 7794, 7823, 7852], // 0.7
    [7881, 7910, 7939, 7967, 7995, 8023, 8051, 8078, 8106, 8133], // 0.8
    [8159, 8186, 8212, 8238, 8264, 8289, 8315, 8340, 8365, 8389], // 0.9
    [8413, 8438, 8461, 8485, 8508, 8531, 8554, 8577, 8599, 8621], // 1.0
    [8643, 8665, 8686, 8708, 8729, 8749, 8770, 8790, 8810, 8830], // 1.1
    [8849, 8869, 8888, 8907, 8925, 8944, 8962, 8980, 8997, 9015], // 1.2
    [9032, 9049, 9066, 9082, 9099, 9115, 9131, 9147, 9162, 9177], // 1.3
    [9192, 9207, 9222, 9236, 9251, 9265, 9279, 9292, 9306, 9319], // 1.4
    [9332, 9345, 9357, 9370, 9382, 9394, 9406, 9418, 9429, 9441], // 1.5
    [9452, 9463, 9474, 9484, 9495, 9505, 9515, 9525, 9535, 9545], // 1.6
    [9554, 9564, 9573, 9582, 9591, 9599, 9608, 9616, 9625, 9633], // 1.7
    [9641, 9649, 9656, 9664, 9671, 9678, 9686, 9693, 9699, 9706], // 1.8
    [9713, 9719, 9726, 9732, 9738, 9744, 9750, 9756, 9761, 9767], // 1.9
    [9772, 9778, 9783, 9788, 9793, 9798, 9803, 9808, 9812, 9817], // 2.0
    [9821, 9826, 9830, 9834, 9838, 9842, 9846, 9850, 9854, 9857], // 2.1
    [9861, 9864, 9868, 9871, 9875, 9878, 9881, 9884, 9887, 9890], // 2.2
    [9893, 9896, 9898, 9901, 9904, 9906, 9909, 9911, 9913, 9916], // 2.3
    [9918, 9920, 9922, 9925, 9927, 9929, 9931, 9932, 9934, 9936], // 2.4
    [9938, 9940, 9941, 9943, 9945, 9946, 9948, 9949, 9951, 9952], // 2.5
    [9953, 9955, 9956, 9957, 9959, 9960, 9961, 9962, 9963, 9964], // 2.6
    [9965, 9966, 9967, 9968, 9969, 9970, 9971, 9972, 9973, 9974], // 2.7
    [9974, 9975, 9976, 9977, 9977, 9978, 9979, 9979, 9980, 9981], // 2.8
    [9981, 9982, 9982, 9983, 9984, 9984, 9985, 9985, 9986, 9986], // 2.9
    [9987, 9987, 9987, 9988, 9988, 9989, 9989, 9989, 9990, 9990], // 3.0
    [9990, 9991, 9991, 9991, 9992, 9992, 9992, 9992, 9993, 9993], // 3.1
    [9993, 9993, 9994, 9994, 9994, 9994, 9994, 9995, 9995, 9995], // 3.2
    [9995, 9995, 9995, 9996, 9996, 9996, 9996, 9996, 9996, 9997], // 3.3
    [9997, 9997, 9997, 9997, 9997, 9997, 9997, 9997, 9997, 9998], // 3.4
  ];

  function erf(x) {
    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
    return sign * y;
  }
  const phiExact = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  const pdfStd = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  const r2 = (x) => Math.round(x * 100) / 100;
  const r4 = (x) => Math.round(x * 10000) / 10000;
  const f2 = (x) => Number(x).toFixed(2);
  const f4 = (x) => Number(x).toFixed(4);
  const dec = (x, p = 4) => String(parseFloat(Number(x).toFixed(p)));

  function phiTable(z) {
    const zr = r2(z);
    if (zr < 0) return r4(1 - phiTable(-zr));
    const idx = Math.round(zr * 100);
    if (idx >= 350) return r4(phiExact(zr));
    return Z_TABLE[Math.floor(idx / 10)][idx % 10] / 10000;
  }

  function invPhiTable(p) {
    if (p === 0.5) return 0;
    if (p < 0.5) return -invPhiTable(1 - p);
    let bestZ = 0, bestD = 1;
    for (let r = 0; r < 35; r++) {
      for (let c = 0; c < 10; c++) {
        const d = Math.abs(Z_TABLE[r][c] / 10000 - p);
        if (d < bestD - 1e-12) { bestD = d; bestZ = (r * 10 + c) / 100; }
      }
    }
    return bestZ;
  }

  // ------------------------------------------------------------------ saf çözücüler & senaryo üreteci
  function solveForward(mu, sd, x, dir) {
    const z = r2((x - mu) / sd);
    const phiZ = phiTable(z);
    const prob = dir === 'left' ? phiZ : r4(1 - phiZ);
    return { mu, sd, x, dir, z, phiAbs: phiTable(Math.abs(z)), phiZ, prob };
  }

  function solveBetween(mu, sd, a, b) {
    const z1 = r2((a - mu) / sd), z2 = r2((b - mu) / sd);
    const p1 = phiTable(z1), p2 = phiTable(z2);
    return { mu, sd, a, b, z1, z2, p1, p2, prob: r4(p2 - p1) };
  }

  function solveReverse(mu, sd, area, side) {
    const leftArea = side === 'left' ? area : r4(1 - area);
    const z = invPhiTable(leftArea);
    const x = r4(mu + z * sd);
    return { mu, sd, area, side, leftArea, z, x };
  }

  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // Adım 4 tablo görevleri için tıklanabilir satırlar (0.0 .. 2.4 arası her zaman tabloda)
  const TABLE_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

  function genTableTasks(r, def) {
    if (def) {
      return [
        { z: 1.24, p: 0.8925, ctx: 'H9 s.64–65 örneği (N(300, 50²), x = 362)' },
        { z: 1.08, p: 0.8599, ctx: 'H9 s.69–70 ters kullanım örneği (sol alan 0.86)' },
      ];
    }
    const r1 = r.int(2, 22), c1 = r.int(1, 9);
    let r2i = r.int(2, 22), c2 = r.int(1, 9);
    if (r2i === r1 && c2 === c1) r2i = (r1 + 5) % 23;
    const z1 = (r1 * 10 + c1) / 100, z2 = (r2i * 10 + c2) / 100;
    return [
      { z: z1, p: phiTable(z1), ctx: `Görev 1 · z = ${f2(z1)}` },
      { z: z2, p: phiTable(z2), ctx: `Görev 2 · z = ${f2(z2)}` },
    ];
  }

  function genSymChecks(r, def) {
    if (def) {
      return { z1: 1.00, z2: 1.50 }; // Φ(−1)=0.1587, P(Z>−1)=0.8413, P(−1.5<Z<1.5)=0.8664
    }
    const z1 = r.pick([0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0]);
    const z2 = r.pick([0.5, 1.0, 1.25, 1.5, 1.75, 2.0].filter((v) => v !== z1));
    return { z1, z2 };
  }

  function genForwardEx(r, def) {
    if (def) {
      return {
        partA: solveForward(300, 50, 362, 'right'), // H9 s.63–65: z=1.24, 0.1075
        partB: { mu: 3, varX: 9, sd: 3, a: 2, b: 5, z1: -0.33, z2: 0.67, p1: phiTable(-0.33), p2: phiTable(0.67), prob: r4(phiTable(0.67) + phiTable(0.33) - 1) }, // H9 s.71–72: 0.3779
      };
    }
    const muA = r.pick([50, 80, 100, 120, 200, 300]);
    const sdA = r.pick([10, 20, 25, 50]);
    const zA = r.pick([0.84, 1.04, 1.15, 1.24, 1.36, 1.48, 1.64, 1.82, 2.05]);
    const dirA = r.pick(['right', 'right', 'left']);
    const xA = r2(muA + zA * sdA);

    const muB = r.pick([10, 20, 30, 50, 70]);
    const sdB = r.pick([4, 5, 6, 8, 10]);
    const z1 = -r.pick([0.5, 0.6, 0.8, 1.0, 1.2]);
    const z2 = r.pick([0.5, 0.8, 1.0, 1.2, 1.5, 1.8]);
    const aB = r2(muB + z1 * sdB), bB = r2(muB + z2 * sdB);
    return {
      partA: solveForward(muA, sdA, xA, dirA),
      partB: Object.assign({ varX: sdB * sdB }, solveBetween(muB, sdB, aB, bB)),
    };
  }

  function genReverseEx(r, def) {
    if (def) {
      return {
        mu: 40, sd: 6,
        partA: solveReverse(40, 6, 0.45, 'left'),  // z=-0.13, x=39.22 (H9 s.67)
        partB: solveReverse(40, 6, 0.14, 'right'), // left=0.86, z=1.08, x=46.48 (H9 s.69)
      };
    }
    const mu = r.pick([30, 40, 50, 60, 80, 100]);
    const sd = r.pick([4, 5, 6, 8, 10, 12]);
    const aL = r.pick([0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45]);
    const aR = r.pick([0.05, 0.10, 0.14, 0.15, 0.20, 0.25]);
    return {
      mu, sd,
      partA: solveReverse(mu, sd, aL, 'left'),
      partB: solveReverse(mu, sd, aR, 'right'),
    };
  }

  function genYourTurn(r, def) {
    if (def) {
      // H9 s.80–81 Gebelik süresi: N(270, σ²=100), P(X>290 veya X<240) = 0.0241
      return {
        mu: 270, varX: 100, sd: 10, lo: 240, hi: 290, zLo: -3, zHi: 2,
        pLo: r4(1 - phiTable(3)), pHi: r4(1 - phiTable(2)),
        prob: r4((1 - phiTable(3)) + (1 - phiTable(2))),
        ctx: 'Gebelik süresi (H9 s.80–81): bir babalık davasında gebelik süresi X ~ N(μ = 270, σ² = 100) gün.',
        ask: 'P(X < 240 veya X > 290)',
      };
    }
    const mu = r.pick([60, 100, 150, 200, 270]);
    const sd = r.pick([5, 8, 10, 15, 20]);
    const kLo = r.pick([1.5, 2.0, 2.5, 3.0]);
    const kHi = r.pick([1.5, 2.0, 2.5].filter((v) => v !== kLo));
    const lo = r2(mu - kLo * sd), hi = r2(mu + kHi * sd);
    const pLo = r4(1 - phiTable(kLo)), pHi = r4(1 - phiTable(kHi));
    return {
      mu, varX: sd * sd, sd, lo, hi, zLo: -kLo, zHi: kHi, pLo, pHi, prob: r4(pLo + pHi),
      ctx: `Bir üretim sürecinde parça ağırlığı X ~ N(μ = ${mu}, σ² = ${sd * sd}) gram; ${lo} g altı veya ${hi} g üstü reddediliyor.`,
      ask: `P(X < ${lo} veya X > ${hi})`,
    };
  }

  function genQuiz(r, rs, def) {
    const mu1 = def ? 3 : r.pick([10, 20, 50]);
    const sd1 = def ? 3 : r.pick([4, 5, 6]);
    const var1 = sd1 * sd1;
    const x1 = mu1 + 2 * sd1;
    const zWrong = dec((x1 - mu1) / var1, 3);

    const z2 = def ? 1.24 : r.pick([0.85, 1.15, 1.35, 1.65, 1.96]);
    const p2 = phiTable(z2), rt2 = r4(1 - p2);

    const z3 = def ? 1.00 : r.pick([0.8, 1.2, 1.5, 2.0]);
    const p3 = phiTable(z3), rt3 = r4(1 - p3);

    const mu4 = def ? 40 : r.pick([50, 80, 100]);
    const sd4 = def ? 6 : r.pick([5, 8, 10]);
    const rArea = def ? 0.14 : r.pick([0.10, 0.15, 0.20]);
    const lArea = r4(1 - rArea);
    const z4 = invPhiTable(lArea);
    const x4Right = r2(mu4 + z4 * sd4);
    const x4WrongSign = r2(mu4 - z4 * sd4);

    return [
      mcq(rs,
        `X ~ N(μ = ${mu1}, σ<sup>2</sup> = ${var1}) veriliyor. x = ${x1} değerinin z-skoru nedir?`,
        ['2.00', zWrong, String(2 * sd1), '0.50'],
        0,
        `İkinci parametre σ<sup>2</sup> = ${var1} (varyans) ⇒ σ = √${var1} = ${sd1}. Dolayısıyla z = (${x1} − ${mu1}) / ${sd1} = 2.00.`,
        {
          1: `Tuzak! σ yerine σ² = ${var1} ile böldün. Payda her zaman standart sapma σ = √${var1} = ${sd1} olmalı.`,
          2: `σ = ${sd1} değerine bölmeyi unuttun; bu yalnızca x − μ farkıdır.`,
          3: `Oranı ters çevirdin: z = (x − μ) / σ = ${x1 - mu1} / ${sd1} = 2.`,
        }, { optw: 130 }),
      mcq(rs,
        `Table 5.1'de Φ(${f2(z2)}) = ${f4(p2)} okudun. P(Z &gt; ${f2(z2)}) kaçtır?`,
        [f4(rt2), f4(p2), f4(r4(p2 - 0.5)), f4(r4(2 * rt2))],
        0,
        `Table 5.1 sol alanı verir: P(Z > ${f2(z2)}) = 1 − Φ(${f2(z2)}) = 1 − ${f4(p2)} = ${f4(rt2)}.`,
        {
          1: `Bu sol alan P(Z ≤ ${f2(z2)}). Sağ kuyruk için 1 − Φ(z) almayı unutma!`,
          2: `0.5 çıkarmak P(0 < Z < ${f2(z2)}) alanını verir, sağ kuyruğu değil.`,
          3: `2 ile çarpmak iki kuyruğu (|Z| > ${f2(z2)}) verir; burada tek kuyruk soruluyor.`,
        }, { optw: 130 }),
      mcq(rs,
        `Φ(${f2(z3)}) = ${f4(p3)} olduğuna göre P(Z &gt; −${f2(z3)}) kaçtır?`,
        [f4(p3), f4(rt3), `−${f4(p3)}`, f4(r4(2 * p3 - 1))],
        0,
        `P(Z > −${f2(z3)}) = 1 − Φ(−${f2(z3)}) = 1 − [1 − Φ(${f2(z3)})] = Φ(${f2(z3)}) = ${f4(p3)}. Eğri 0'a göre simetrik!`,
        {
          1: `Bu P(Z < −${f2(z3)}) = P(Z > ${f2(z3)}) sol kuyruk alanıdır; soruda Z > −${f2(z3)} (eğrinin büyük kısmı) soruluyor.`,
          2: `Olasılık asla negatif olamaz!`,
          3: `Bu P(−${f2(z3)} < Z < ${f2(z3)}) merkez alanıdır.`,
        }, { optw: 130 }),
      mcq(rs,
        `X ~ N(μ, σ<sup>2</sup>) için ortadaki <b>%95</b>'i kapsayan μ ± z·σ aralığında z kaçtır?`,
        ['1.96', '1.645', '2.58', '1.28'],
        0,
        `Ortada %95 varsa iki kuyruğa toplam %5, her kuyruğa %2.5 kalır ⇒ sol alan 0.975 ⇒ Φ(1.96) = 0.975 (H10 s.41, 55).`,
        {
          1: `1.645, sol alanı 0.95 (iki yanlı %90) olan değerdir! Ortada %95 için sol alan 0.975 olmalı.`,
          2: `2.58 iki yanlı %99 içindir (her kuyruk %0.5).`,
          3: `1.28 sol alanı 0.90 (iki yanlı %80) olan değerdir.`,
        }, { optw: 130 }),
      mcq(rs,
        `X ~ N(${mu4}, ${sd4}<sup>2</sup>) için <b>sağında %${Math.round(rArea * 100)}</b> alan bırakan x değeri kaçtır? (Φ(${f2(z4)}) ≈ ${f4(lArea)})`,
        [dec(x4Right, 2), dec(x4WrongSign, 2), dec(mu4 + lArea * sd4, 2), dec(mu4 + rArea * sd4, 2)],
        0,
        `Sağda ${rArea} ⇒ solda ${lArea} > 0.5 ⇒ z = +${f2(z4)} ⇒ x = ${mu4} + ${sd4}(${f2(z4)}) = ${dec(x4Right, 2)}.`,
        {
          1: `İşaret tuzağı! Sağda sadece %${Math.round(rArea * 100)} alan kalıyorsa x ortalamanın SAĞINDADIR (z > 0), solunda değil.`,
          2: `Olasılığın kendisini (${lArea}) z sanıp σ ile çarptın! Önce tablodan z = ${f2(z4)} bulunmalı.`,
          3: `Sağ alanın kendisini (${rArea}) z sanıp σ ile çarptın!`,
        }, { optw: 130 }),
    ];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    const lin = def ? { mu: 20, sd: 4, a: 2, b: 10 } : { mu: r.pick([10, 20, 30, 50]), sd: r.pick([2, 3, 4, 5]), a: r.pick([2, 3, -2]), b: r.pick([5, 10, -5, 15]) };
    const linQ = mcq(rs,
      `X ~ N(μ = ${lin.mu}, σ<sup>2</sup> = ${lin.sd * lin.sd}) ise Y = ${lin.a}X ${lin.b >= 0 ? '+ ' + lin.b : '− ' + Math.abs(lin.b)} hangi dağılıma uyar?`,
      [
        `N(${lin.a * lin.mu + lin.b}, ${lin.a * lin.a * lin.sd * lin.sd})`,
        `N(${lin.a * lin.mu + lin.b}, ${Math.abs(lin.a) * lin.sd * lin.sd})`,
        `N(${lin.a * lin.mu + lin.b}, ${lin.a * lin.a * lin.sd * lin.sd + Math.abs(lin.b)})`,
        `N(${lin.a * lin.mu}, ${lin.a * lin.a * lin.sd * lin.sd})`,
      ],
      0,
      `H9 s.53: Y = aX + b ~ N(aμ + b, a²σ²) ⇒ ortalama ${lin.a}(${lin.mu}) ${lin.b >= 0 ? '+' : '−'} ${Math.abs(lin.b)} = ${lin.a * lin.mu + lin.b}, varyans (${lin.a})²·${lin.sd * lin.sd} = ${lin.a * lin.a * lin.sd * lin.sd}.`,
      {
        1: `Varyans a ile değil a² = ${lin.a * lin.a} ile çarpılır!`,
        2: `Sabit b eklemek eğriyi sadece kaydırır, varyansı değiştirmez!`,
        3: `Ortalamaya +b eklemeyi unuttun.`,
      }, { optw: 170 });

    const stdQ = mcq(rs,
      'Neden her (μ, σ) çifti için ayrı olasılık tablosu yerine tek bir standart normal tablosu (Table 5.1) yeterlidir?',
      [
        'Z = (X − μ)/σ dönüşümü her Normal(μ, σ²) dağılımını alanları koruyarak N(0, 1)\'e çevirir',
        'Tüm normal dağılımların ortalaması zaten 0\'dır',
        'Standardizasyon yalnız σ = 1 olan normal dağılımlarda çalışır',
        'Z = (X − μ)/σ² dönüşümü her sürekli dağılımı normale çevirir',
      ],
      0,
      'X ~ N(μ, σ²) ⇒ Z = (X − μ)/σ ~ N(0, 1) ve P(a ≤ X ≤ b) = P((a−μ)/σ ≤ Z ≤ (b−μ)/σ) (H9 s.54, 60).',
      {
        1: 'Normal dağılımın ortalaması herhangi bir reel sayı μ olabilir.',
        2: 'Her σ > 0 için çalışır: σ\'ya bölerek yayılımı 1\'e ölçekleriz.',
        3: 'İki hata birden: payda σ² değil σ olmalı ve bu özellik normal aileye özgüdür (her sürekli RV\'yi normale çevirmez).',
      });

    return {
      seed, def,
      stdQ,
      tableTasks: genTableTasks(r, def),
      sym: genSymChecks(r, def),
      fwd: genForwardEx(r, def),
      rev: genReverseEx(r, def),
      turn: genYourTurn(r, def),
      lin, linQ,
      quiz: genQuiz(r, rs, def),
    };
  }

  // ================================================================== DOM
  const STEPS = [
    { t: 'Çan eğrisi' },
    { t: 'Standardizasyon' },
    { t: 'Eksen dönüşümü' },
    { t: 'Φ tablosu', sc: true },
    { t: 'Simetri', sc: true },
    { t: 'Not örneği', sc: true },
    { t: 'Ters kullanım', sc: true },
    { t: 'Sıra sende', sc: true },
    { t: 'Y = aX + b', sc: true },
    { t: 'Tuzak testi', sc: true },
  ];

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('nz-walk-style')) return;
    const st = document.createElement('style');
    st.id = 'nz-walk-style';
    st.textContent = `
      .nz-svgwrap { position: relative; touch-action: none; user-select: none; }
      .nz-handle { cursor: ew-resize; }
      .nz-handle circle { fill: var(--card); stroke: var(--acc); stroke-width: 2.5; }
      .nz-handle.nz-b circle { stroke: var(--good); }
      .nz-handle:hover circle { stroke-width: 3.5; }
      .nz-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; margin: 10px 0; }
      .nz-kpi > div { background: var(--bg); border: 1px solid var(--line); border-radius: 9px; padding: 8px 10px; }
      .nz-kpi .k { font-size: 11.5px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
      .nz-kpi .v { font: 700 18px var(--mono); color: var(--ink); margin-top: 2px; }
      .nz-kpi .v.hi { color: var(--good); }
      .nz-kpi .v.ac { color: var(--acc); }
      .nz-ztbl { font-size: 12px !important; }
      .nz-ztbl th, .nz-ztbl td { padding: 3px 5px !important; }
      .nz-ztblwrap { max-height: 320px; overflow: auto; border: 1px solid var(--line); border-radius: 8px; }
      .nz-ztbl thead th { position: sticky; top: 0; z-index: 2; }
      .nz-sand { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; margin: 8px 0; }
      .nz-sand label { display: flex; flex-direction: column; gap: 3px; font-size: 12.5px; font-weight: 600; }
      .nz-sand input, .nz-sand select { font: 14px var(--mono); padding: 5px 7px; border-radius: 7px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); width: 100%; }
      .nz-pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font: 600 12px var(--mono); background: var(--acc-soft); color: var(--acc); }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const frac = (a, b) => `<span class="w-frac"><span>${a}</span><span>${b}</span></span>`;
  const num = (v) => {
    const s = String(v).trim().replace(',', '.').replace(/−/g, '-');
    if (s === '') return NaN;
    if (s.includes('/')) {
      const p = s.split('/');
      if (p.length === 2 && !isNaN(Number(p[0])) && !isNaN(Number(p[1])) && Number(p[1]) !== 0) return Number(p[0]) / Number(p[1]);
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
      if (Number.isNaN(x)) { fb.className = 'w-fb bad'; fb.innerHTML = 'Bir sayı yaz (ondalık için nokta da virgül de olur).'; return; }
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

  // Genel çan eğrisi SVG çizicisi
  function bellSvg(opts) {
    const W = 680, H = opts.H || 230, L = 34, R = 18, T = 22, B = opts.B || 44;
    const xmin = opts.xmin, xmax = opts.xmax;
    const mu = opts.mu, sd = opts.sd;
    const fn = (x) => pdfStd((x - mu) / sd) / sd;
    const ymax = opts.ymax || (pdfStd(0) / sd) * 1.18;
    const X = (v) => L + ((v - xmin) / (xmax - xmin)) * (W - L - R);
    const Y = (v) => H - B - (v / ymax) * (H - T - B);

    let g = '';
    const segs = opts.segs || [];
    segs.forEach((sg) => {
      const sa = Math.max(xmin, sg.a), sb = Math.min(xmax, sg.b);
      if (sb <= sa) return;
      const pts = [`${X(sa).toFixed(1)},${Y(0).toFixed(1)}`];
      const M = 70;
      for (let i = 0; i <= M; i++) {
        const x = sa + ((sb - sa) * i) / M;
        pts.push(`${X(x).toFixed(1)},${Y(fn(x)).toFixed(1)}`);
      }
      pts.push(`${X(sb).toFixed(1)},${Y(0).toFixed(1)}`);
      g += `<polygon points="${pts.join(' ')}" fill="${sg.fill || 'var(--good)'}" opacity="${sg.op || 0.34}"/>`;
      if (sg.label) {
        const xm = (sa + sb) / 2;
        g += `<text x="${X(xm).toFixed(1)}" y="${Math.min(Y(0) - 10, Y(fn(xm) * 0.45)).toFixed(1)}" text-anchor="middle" style="fill:${sg.fill || 'var(--good)'};font-weight:700;font-family:var(--mono)">${sg.label}</text>`;
      }
    });

    const pts = [];
    for (let i = 0; i <= 140; i++) {
      const x = xmin + ((xmax - xmin) * i) / 140;
      pts.push(`${X(x).toFixed(1)},${Y(fn(x)).toFixed(1)}`);
    }
    g += `<line x1="${L}" y1="${Y(0)}" x2="${W - R}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.4"/>`;
    g += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2.6"/>`;

    // ortalama çizgisi
    if (mu >= xmin && mu <= xmax) {
      g += `<line x1="${X(mu).toFixed(1)}" y1="${T}" x2="${X(mu).toFixed(1)}" y2="${Y(0)}" stroke="var(--muted)" stroke-dasharray="4 3"/>`;
    }

    (opts.ticks || []).forEach((tk) => {
      if (tk.v < xmin - 1e-6 || tk.v > xmax + 1e-6) return;
      const px = X(tk.v).toFixed(1);
      g += `<line x1="${px}" y1="${Y(0)}" x2="${px}" y2="${Y(0) + 5}" stroke="var(--ink)"/>`;
      g += `<text x="${px}" y="${Y(0) + 19}" text-anchor="middle" style="font-family:var(--mono);${tk.hl ? 'fill:var(--acc);font-weight:700' : ''}">${tk.lbl}</text>`;
      if (tk.sub != null) {
        g += `<text x="${px}" y="${Y(0) + 34}" text-anchor="middle" style="font-family:var(--mono);fill:var(--c-var);font-weight:600">${tk.sub}</text>`;
      }
    });

    if (opts.extra) g += opts.extra(X, Y, fn);
    return { svg: g, X, Y, W, H, L, R };
  }

  /* ---------------- 1 · Çan eğrisi: μ, σ ve sürüklenebilir [a, b] */
  function s1(el) {
    el.innerHTML = `${kick('Sezgi · Normal dağılım')}<h2>Çan eğrisi: μ merkezi, σ genişliği belirler</h2>
    <p>Normal dağılımda olasılık, eğrinin <b>altındaki alandır</b> (toplam alan her zaman <b>1</b>'dir). Aşağıdaki <b>μ</b> ve <b>σ</b> kaydırıcılarını oynat, grafikteki <b>a</b> ve <b>b</b> tutamaçlarını doğrudan sürükle ve taralı alanın nasıl değiştiğini izle.</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Ortalama <span class="w-conf">μ</span> = <b id="vmu">50</b><input type="range" id="rmu" min="20" max="80" step="1" value="50" aria-label="ortalama mu"></div>
        <div>Standart sapma <span class="w-var">σ</span> = <b id="vsd">10</b> <span class="w-note">(σ² = <span id="vvar">100</span>)</span><input type="range" id="rsd" min="4" max="20" step="1" value="10" aria-label="standart sapma sigma"></div>
      </div>
      <div class="nz-svgwrap"><svg class="w-chart" id="c1" viewBox="0 0 680 235" role="img" aria-label="Normal dağılım çan eğrisi ve sürüklenebilir aralık"></svg></div>
      <div class="w-grid2" style="margin-top:4px">
        <div>Alt sınır <b>a</b> = <b id="va">40</b><input type="range" id="ra" min="0" max="100" step="0.5" value="40" aria-label="alt sınır a"></div>
        <div>Üst sınır <b>b</b> = <b id="vb">60</b><input type="range" id="rb" min="0" max="100" step="0.5" value="60" aria-label="üst sınır b"></div>
      </div>
      <div class="w-row" style="margin-top:8px">
        <button class="btn ghost sm" data-p="1">μ ± 1σ (%68.3)</button>
        <button class="btn ghost sm" data-p="2">μ ± 2σ (%95.4)</button>
        <button class="btn ghost sm" data-p="3">μ ± 3σ (%99.7)</button>
        <button class="btn ghost sm" data-p="r">Sağ kuyruk (X &gt; μ+σ)</button>
      </div>
      <div class="nz-kpi" id="k1"></div>
    </div>
    <div class="w-callout"><b>İki kritik gözlem:</b> (1) <b>σ büyüdükçe</b> eğri yatayda yayılır; toplam alan 1 kaldığı için tepe yüksekliği 1/(√(2π)σ) <b>alçalır</b>. (2) μ ± 1σ, μ ± 2σ ve μ ± 3σ aralıklarındaki alanlar μ ve σ kaç olursa olsun <b>hiç değişmez!</b> İşte standardizasyonun sırrı budur.</div>`;

    let mu = 50, sd = 10, a = 40, b = 60, drag = null;
    const xmin = 0, xmax = 100;
    const svgEl = $(el, '#c1');

    function draw() {
      $(el, '#vmu').textContent = mu;
      $(el, '#vsd').textContent = sd;
      $(el, '#vvar').textContent = sd * sd;
      $(el, '#va').textContent = dec(a, 1);
      $(el, '#vb').textContent = dec(b, 1);
      $(el, '#ra').value = a;
      $(el, '#rb').value = b;

      const lo = Math.min(a, b), hi = Math.max(a, b);
      const z1 = (lo - mu) / sd, z2 = (hi - mu) / sd;
      const area = phiExact(z2) - phiExact(z1);
      const ticks = [0, 20, 40, 60, 80, 100].map((v) => ({ v, lbl: String(v) }));
      const fixedYmax = pdfStd(0) / 4 * 1.1; // σ küçülüp büyürken tepe değişimini gör!
      const res = bellSvg({
        xmin, xmax, mu, sd, ymax: fixedYmax, H: 235, B: 42,
        segs: [{ a: lo, b: hi, fill: 'var(--good)', op: 0.35, label: area > 0.06 ? (area * 100).toFixed(1) + '%' : '' }],
        ticks,
        extra: (X, Y, fn) => {
          const xa = X(lo), xb = X(hi), y0 = Y(0);
          return `
            <line x1="${xa.toFixed(1)}" y1="${Y(fn(lo)).toFixed(1)}" x2="${xa.toFixed(1)}" y2="${y0}" stroke="var(--acc)" stroke-width="2" stroke-dasharray="4 3"/>
            <line x1="${xb.toFixed(1)}" y1="${Y(fn(hi)).toFixed(1)}" x2="${xb.toFixed(1)}" y2="${y0}" stroke="var(--good)" stroke-width="2" stroke-dasharray="4 3"/>
            <g class="nz-handle" data-h="a"><circle cx="${xa.toFixed(1)}" cy="${y0}" r="8"/><text x="${xa.toFixed(1)}" y="${y0 - 12}" text-anchor="middle" style="fill:var(--acc);font-weight:700">a</text></g>
            <g class="nz-handle nz-b" data-h="b"><circle cx="${xb.toFixed(1)}" cy="${y0}" r="8"/><text x="${xb.toFixed(1)}" y="${y0 - 12}" text-anchor="middle" style="fill:var(--good);font-weight:700">b</text></g>
            <text x="${X(mu).toFixed(1)}" y="15" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">μ = ${mu}</text>`;
        },
      });
      svgEl.innerHTML = res.svg;
      $(el, '#k1').innerHTML = `
        <div><div class="k">Taralı alan P(a ≤ X ≤ b)</div><div class="v hi">${f4(area)} <small style="font-size:12px">(%${(area * 100).toFixed(1)})</small></div></div>
        <div><div class="k">z₁ = (a − μ)/σ</div><div class="v ac">${f2(z1)}</div></div>
        <div><div class="k">z₂ = (b − μ)/σ</div><div class="v ac">${f2(z2)}</div></div>
        <div><div class="k">Tepe yüksekliği f(μ)</div><div class="v">${(pdfStd(0) / sd).toFixed(4)}</div></div>`;
    }

    const toX = (ev) => {
      const rc = svgEl.getBoundingClientRect();
      const px = ((ev.clientX - rc.left) / rc.width) * 680;
      const v = xmin + ((px - 34) / (680 - 34 - 18)) * (xmax - xmin);
      return Math.max(xmin, Math.min(xmax, Math.round(v * 2) / 2));
    };
    svgEl.addEventListener('pointerdown', (ev) => {
      const h = ev.target.closest && ev.target.closest('.nz-handle');
      if (h) { drag = h.dataset.h; svgEl.setPointerCapture && svgEl.setPointerCapture(ev.pointerId); }
      else {
        const v = toX(ev);
        drag = Math.abs(v - a) <= Math.abs(v - b) ? 'a' : 'b';
        if (drag === 'a') a = v; else b = v;
        draw();
      }
    });
    svgEl.addEventListener('pointermove', (ev) => {
      if (!drag) return;
      const v = toX(ev);
      if (drag === 'a') a = v; else b = v;
      draw();
    });
    svgEl.addEventListener('pointerup', () => { drag = null; });
    svgEl.addEventListener('pointercancel', () => { drag = null; });

    $(el, '#rmu').oninput = (e) => { const d = +e.target.value - mu; mu = +e.target.value; a = Math.max(0, Math.min(100, a + d)); b = Math.max(0, Math.min(100, b + d)); draw(); };
    $(el, '#rsd').oninput = (e) => { sd = +e.target.value; draw(); };
    $(el, '#ra').oninput = (e) => { a = +e.target.value; draw(); };
    $(el, '#rb').oninput = (e) => { b = +e.target.value; draw(); };
    el.querySelectorAll('[data-p]').forEach((btn) => (btn.onclick = () => {
      const p = btn.dataset.p;
      if (p === 'r') { a = Math.min(100, mu + sd); b = 100; }
      else { const k = +p; a = Math.max(0, mu - k * sd); b = Math.min(100, mu + k * sd); }
      draw();
    }));
    draw();
  }

  /* ---------------- 2 · Standardizasyon formülü (tıklanabilir parçalar) */
  function s2(el, sc) {
    el.innerHTML = `${kick('Formül · H9 s.54, 60')}<h2>Sonsuz sayıda normal eğri, TEK bir tablo</h2>
    <p>Normal yoğunluğun integrali ∫ e<sup>−y²/2</sup> dy temel fonksiyonlarla <b>kapalı olarak alınamaz</b>. Her (μ, σ) ikilisi için ayrı tablo basmak imkânsız olduğundan tüm normal değişkenleri <b>standart normal Z ~ N(0, 1)</b>'e çeviririz. Parçalara tıkla:</p>
    <div class="w-box">
      <div class="w-formula">
        <span class="w-part w-acc" data-p="z">Z</span> = ${frac('<span class="w-part w-conf" data-p="num">X − μ</span>', '<span class="w-part w-var" data-p="den">σ</span>')}
        &nbsp;&nbsp;⟺&nbsp;&nbsp;
        X = μ + <span class="w-part w-acc" data-p="z">Z</span> · <span class="w-part w-var" data-p="den">σ</span>
      </div>
      <div class="w-cards">
        <div class="w-card" data-p="num" style="--c:var(--c-conf)"><div class="w-conf">X − μ · Merkeze kaydır</div><p class="w-note">Ortalamayı çıkararak eğriyi <b>0'ın üzerine</b> taşırız: E[X − μ] = 0. İşaret önemli: x &lt; μ ise z negatif!</p></div>
        <div class="w-card" data-p="den" style="--c:var(--c-var)"><div class="w-var">÷ σ · Standart sapmayla ölçekle</div><p class="w-note">Birimleri "kaç standart sapma uzak?" ölçüsüne çevirir: Var((X−μ)/σ) = 1. <b>Dikkat: σ² değil σ!</b></p></div>
        <div class="w-card" data-p="z" style="--c:var(--c-acc)"><div class="w-acc">Z ~ N(0, 1) · Evrensel ölçü</div><p class="w-note">Artık tüm olasılıklar tek bir fonksiyonla yazılır: F<sub>X</sub>(a) = P(X ≤ a) = <b>Φ((a − μ)/σ)</b>.</p></div>
      </div>
    </div>
    <div class="w-callout"><b>Okunuşu:</b> z = +1.50 demek "x değeri ortalamanın <b>1.50 standart sapma sağında</b>" demektir. Birimi (cm, dakika, TL) tamamen yok olur — saf boyutsuz bir sayı kalır.</div>
    <div id="m2"></div>`;
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    mountMcq($(el, '#m2'), sc.stdQ);
  }

  /* ---------------- 3 · Eksen yeniden etiketleme animasyonu (X → Z) */
  function s3(el) {
    el.innerHTML = `${kick('Görsel sezgi · Eksen yeniden etiketleme')}<h2>Standardizasyon = eğriyi bozmadan ekseni yeniden etiketlemek</h2>
    <p>X ~ N(μ = 300, σ = 50) eğrisinde [250, 362] aralığını düşün. Standardize ettiğimizde aslında <b>alan hiç değişmez</b> — yalnızca alttaki cetveli X biriminden Z birimine ("kaç σ?") çeviririz. Düğmelere bas veya kaydırıcıyı oynat:</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:8px">
        <button class="btn primary sm" id="play3">▶ Animasyonu oynat</button>
        <span class="w-seg" id="st3">
          <button data-t="0" class="on">1 · X ekseni</button>
          <button data-t="0.5">2 · Merkeze al (X − μ)</button>
          <button data-t="1">3 · Z ekseni (÷ σ)</button>
        </span>
      </div>
      <input type="range" id="rt3" min="0" max="1" step="0.01" value="0" aria-label="dönüşüm ilerlemesi">
      <svg class="w-chart" id="c3" viewBox="0 0 680 245" role="img" aria-label="X ekseninden Z eksenine animasyon"></svg>
      <div class="nz-kpi" id="k3"></div>
    </div>
    <div class="w-callout"><b>Ana fikir:</b> Grafikte t = 0'dan t = 1'e geçerken taralı alan <b>milimetresi milimetresine aynı kalır</b> (0.7338). Değişen tek şey eksen üzerindeki etiketlerdir: 250 → −1.00, 300 → 0.00, 362 → +1.24.</div>`;

    let t = 0, animId = null;
    const mu = 300, sd = 50, a = 250, b = 362;
    const za = (a - mu) / sd, zb = (b - mu) / sd;
    const area = phiTable(zb) - phiTable(za);

    function draw() {
      $(el, '#rt3').value = t.toFixed(2);
      el.querySelectorAll('#st3 button').forEach((btn) => btn.classList.toggle('on', Math.abs(+btn.dataset.t - t) < 0.08));
      // İki aşamalı interpolasyon: 0..0.5 kaydırma (X -> X-mu), 0.5..1 ölçekleme ((X-mu) -> (X-mu)/sd)
      const shift = Math.min(1, t * 2);
      const scale = Math.max(0, (t - 0.5) * 2);
      const lblOf = (z) => {
        const xVal = mu + z * sd;
        const shifted = xVal - shift * mu;
        const cur = shifted / (1 + scale * (sd - 1));
        return scale > 0.02 ? cur.toFixed(2) : Math.round(cur).toString();
      };
      const axisName = t < 0.25 ? 'X ekseni (orijinal birim)' : t < 0.75 ? 'X − μ ekseni (0 merkezli)' : 'Z = (X − μ)/σ ekseni (standart normal)';
      const zs = [-3, -2, -1, 0, 1, 2, 3];
      const ticks = zs.map((z) => ({
        v: z,
        lbl: lblOf(z),
        sub: t > 0.05 && t < 0.95 ? `z=${z >= 0 ? '+' : ''}${z}` : (t >= 0.95 ? `x=${mu + z * sd}` : null),
        hl: z === 0,
      }));
      const res = bellSvg({
        xmin: -3.5, xmax: 3.5, mu: 0, sd: 1, H: 245, B: 56,
        segs: [{ a: za, b: zb, fill: 'var(--good)', op: 0.36, label: `Alan = ${f4(area)}` }],
        ticks,
        extra: (X, Y, fn) => {
          const xa = X(za), xb = X(zb), y0 = Y(0);
          const la = lblOf(za), lb = lblOf(zb);
          return `
            <line x1="${xa.toFixed(1)}" y1="${Y(fn(za)).toFixed(1)}" x2="${xa.toFixed(1)}" y2="${y0}" stroke="var(--good)" stroke-width="2" stroke-dasharray="4 3"/>
            <line x1="${xb.toFixed(1)}" y1="${Y(fn(zb)).toFixed(1)}" x2="${xb.toFixed(1)}" y2="${y0}" stroke="var(--good)" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="${xa.toFixed(1)}" y="${Y(fn(za)) - 6}" text-anchor="middle" style="fill:var(--good);font-weight:700;font-family:var(--mono)">${la}</text>
            <text x="${xb.toFixed(1)}" y="${Y(fn(zb)) - 6}" text-anchor="middle" style="fill:var(--good);font-weight:700;font-family:var(--mono)">${lb}</text>
            <text x="340" y="15" text-anchor="middle" style="fill:var(--acc);font-weight:700">${axisName}</text>`;
        },
      });
      $(el, '#c3').innerHTML = res.svg;
      $(el, '#k3').innerHTML = `
        <div><div class="k">Alt sınır (${a})</div><div class="v ac">${lblOf(za)}</div></div>
        <div><div class="k">Merkez (μ = ${mu})</div><div class="v">${lblOf(0)}</div></div>
        <div><div class="k">Üst sınır (${b})</div><div class="v ac">${lblOf(zb)}</div></div>
        <div><div class="k">Alan (değişmez!)</div><div class="v hi">${f4(area)}</div></div>`;
    }

    function play() {
      if (animId) { cancelAnimationFrame(animId); animId = null; }
      t = 0;
      const start = performance.now();
      const dur = 2400;
      const tick = (now) => {
        t = Math.min(1, (now - start) / dur);
        draw();
        if (t < 1 && el.isConnected) animId = requestAnimationFrame(tick);
        else animId = null;
      };
      animId = requestAnimationFrame(tick);
    }

    $(el, '#play3').onclick = play;
    $(el, '#rt3').oninput = (e) => { if (animId) { cancelAnimationFrame(animId); animId = null; } t = +e.target.value; draw(); };
    el.querySelectorAll('#st3 button').forEach((btn) => (btn.onclick = () => { if (animId) { cancelAnimationFrame(animId); animId = null; } t = +btn.dataset.t; draw(); }));
    draw();
  }

  /* ---------------- 4 · Tıklanabilir Φ tablosu (Ross Table 5.1) */
  function s4(el, sc) {
    const tasks = sc.tableTasks;
    el.innerHTML = `${kick('Z tablosunu oku · Ross Table 5.1 (H9 s.61)')}<h2>Satır = ilk ondalık, sütun = ikinci ondalık</h2>
    <ul style="padding-left:20px;margin:6px 0">
      <li>Örneğin <b>z = 1.24</b> için satır <b>1.2</b>, sütun <b>.04</b> kesişimine bakılır → <b>.8925</b>.</li>
      <li>Tablo <b>daima sol alanı</b> verir: Φ(z) = P(Z ≤ z), z ≥ 0.</li>
    </ul>
    <div class="w-callout" id="task4"></div>
    <div class="nz-ztblwrap">
      <table class="w-tbl nz-ztbl" id="zt4">
        <thead><tr><th>z</th>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => `<th>.0${c}</th>`).join('')}</tr></thead>
        <tbody>${TABLE_ROWS.map((r) => `<tr><th>${(r / 10).toFixed(1)}</th>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => `<td class="cell num" data-r="${r}" data-c="${c}">.${String(Z_TABLE[r][c]).padStart(4, '0')}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="w-fb" id="fb4"></div>
    <p class="w-note">Tablo 0.00–2.49 aralığını gösterir (tam Table 5.1, 3.49'a kadar gider; formül kartında ve alıştırmalarda tüm 350 değer mevcuttur).</p>`;

    let ti = 0;
    const taskEl = $(el, '#task4'), fb = $(el, '#fb4');
    const showTask = () => {
      if (ti < tasks.length) {
        const tk = tasks[ti];
        taskEl.innerHTML = `<b>Görev ${ti + 1}/${tasks.length}:</b> <b>z = ${f2(tk.z)}</b> için Φ(${f2(tk.z)}) hücresine tıkla. <span class="w-note">(${tk.ctx})</span>`;
      } else {
        taskEl.innerHTML = '<b>İkisi de tamam!</b> Kural: satır = z\'nin onda biri, sütun = yüzde biri; okunan değer daima sol alan P(Z ≤ z).';
      }
    };
    showTask();

    el.querySelectorAll('#zt4 td.cell').forEach((cell) => (cell.onclick = () => {
      if (ti >= tasks.length) return;
      const tk = tasks[ti];
      const tr = Math.floor(Math.round(tk.z * 100) / 10), tc = Math.round(tk.z * 100) % 10;
      const cr = +cell.dataset.r, cc = +cell.dataset.c;
      el.querySelectorAll('#zt4 td.cell').forEach((x) => x.classList.remove('badc', 'hlx'));
      if (cr === tr && cc === tc) {
        el.querySelectorAll('#zt4 .hl').forEach((x) => x.classList.remove('hl'));
        cell.classList.add('hl');
        cell.parentElement.querySelector('th').classList.add('hl');
        fb.className = 'w-fb ok';
        fb.innerHTML = `✓ Satır <b>${(tr / 10).toFixed(1)}</b>, sütun <b>.0${tc}</b> → <b>Φ(${f2(tk.z)}) = ${f4(tk.p)}</b>.`;
        ti++;
        showTask();
      } else {
        cell.classList.add('badc');
        const msgs = [];
        if (cr !== tr) msgs.push(`Satır <b>${(tr / 10).toFixed(1)}</b> olmalı (sen ${(cr / 10).toFixed(1)} seçtin).`);
        if (cc !== tc) msgs.push(`Sütun <b>.0${tc}</b> olmalı (sen .0${cc} seçtin).`);
        fb.className = 'w-fb bad';
        fb.innerHTML = '✗ ' + msgs.join(' ');
      }
    }));
  }

  /* ---------------- 5 · Simetri: Φ(−z) = 1 − Φ(z) */
  function s5(el, sc) {
    const z1 = sc.sym.z1, z2 = sc.sym.z2;
    const p1 = phiTable(z1), leftNeg1 = r4(1 - p1), mid2 = r4(2 * phiTable(z2) - 1);
    el.innerHTML = `${kick('Simetri · Eq. 4.1 (H9 s.59)')}<h2>Table 5.1 yalnız z ≥ 0 için — negatif z ne olacak?</h2>
    <p>Standart normal eğri <b>0 etrafında tam simetriktir</b>. Bu yüzden sol kuyruktaki alan <b>P(Z ≤ −z)</b>, sağ kuyruktaki alan <b>P(Z &gt; z)</b> ile birebir aynıdır: <b>Φ(−z) = 1 − Φ(z)</b>.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <span><b>z = <span id="vz5">1.00</span></b> <span class="w-note">(Φ(z) = <span id="vp5">0.8413</span>)</span></span>
        <span class="w-seg" id="m5seg">
          <button data-m="ltneg" class="on">P(Z ≤ −z)</button>
          <button data-m="gtneg">P(Z &gt; −z)</button>
          <button data-m="gtpos">P(Z &gt; z)</button>
          <button data-m="mid">P(−z &lt; Z &lt; z)</button>
        </span>
      </div>
      <input type="range" id="rz5" min="0.1" max="3" step="0.05" value="1" aria-label="z değeri">
      <svg class="w-chart" id="c5" viewBox="0 0 680 215" role="img" aria-label="Normal simetri grafiği"></svg>
      <div id="eq5" class="w-callout" style="margin-bottom:0"></div>
    </div>
    <p><b>Hızlı alıştırma</b> (Table 5.1: Φ(${f2(z1)}) = <b>${f4(p1)}</b>, Φ(${f2(z2)}) = <b>${f4(phiTable(z2))}</b>):</p>
    ${qslots(2)}`;

    let z = 1.0, mode = 'ltneg';
    function draw() {
      const p = phiTable(z), tail = r4(1 - p), mid = r4(2 * p - 1);
      $(el, '#vz5').textContent = f2(z);
      $(el, '#vp5').textContent = f4(p);
      let segs = [], eq = '';
      if (mode === 'ltneg') {
        segs = [
          { a: -3.5, b: -z, fill: 'var(--c-acc)', op: 0.45, label: f4(tail) },
          { a: z, b: 3.5, fill: 'var(--c-acc)', op: 0.16, label: 'eş alan' },
        ];
        eq = `<b>Φ(−${f2(z)})</b> = P(Z ≤ −${f2(z)}) = P(Z &gt; ${f2(z)}) = 1 − Φ(${f2(z)}) = 1 − ${f4(p)} = <b>${f4(tail)}</b>`;
      } else if (mode === 'gtneg') {
        segs = [{ a: -z, b: 3.5, fill: 'var(--good)', op: 0.36, label: f4(p) }];
        eq = `<b>P(Z &gt; −${f2(z)})</b> = 1 − Φ(−${f2(z)}) = <b>Φ(${f2(z)}) = ${f4(p)}</b> (simetriden doğrudan tablo değeri!)`;
      } else if (mode === 'gtpos') {
        segs = [{ a: z, b: 3.5, fill: 'var(--c-acc)', op: 0.45, label: f4(tail) }];
        eq = `<b>P(Z &gt; ${f2(z)})</b> = 1 − Φ(${f2(z)}) = 1 − ${f4(p)} = <b>${f4(tail)}</b>`;
      } else {
        segs = [{ a: -z, b: z, fill: 'var(--good)', op: 0.36, label: f4(mid) }];
        eq = `<b>P(−${f2(z)} &lt; Z &lt; ${f2(z)})</b> = Φ(${f2(z)}) − Φ(−${f2(z)}) = <b>2Φ(${f2(z)}) − 1</b> = 2(${f4(p)}) − 1 = <b>${f4(mid)}</b>`;
      }
      const res = bellSvg({
        xmin: -3.5, xmax: 3.5, mu: 0, sd: 1, H: 215, B: 38, segs,
        ticks: [{ v: -z, lbl: `−${f2(z)}`, hl: true }, { v: 0, lbl: '0' }, { v: z, lbl: `+${f2(z)}`, hl: true }],
      });
      $(el, '#c5').innerHTML = res.svg;
      $(el, '#eq5').innerHTML = eq;
    }
    $(el, '#rz5').oninput = (e) => { z = +e.target.value; draw(); };
    el.querySelectorAll('#m5seg button').forEach((b) => (b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('#m5seg button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    draw();

    chain(el, [
      {
        label: `① P(Z ≤ −${f2(z1)}) = Φ(−${f2(z1)}) =`,
        ans: leftNeg1, tol: 0.0006, show: f4(leftNeg1),
        sol: `1 − Φ(${f2(z1)}) = 1 − ${f4(p1)} = ${f4(leftNeg1)}`,
        ok: `1 − ${f4(p1)} = ${f4(leftNeg1)}`,
        traps: [[(x) => near(x, p1, 0.001), `Bu Φ(+${f2(z1)}). Negatif z için 1 − Φ(${f2(z1)}) al.`]],
      },
      {
        label: `② P(−${f2(z2)} < Z < ${f2(z2)}) =`,
        ans: mid2, tol: 0.0008, show: f4(mid2),
        sol: `2Φ(${f2(z2)}) − 1 = 2(${f4(phiTable(z2))}) − 1 = ${f4(mid2)}`,
        ok: `2(${f4(phiTable(z2))}) − 1 = ${f4(mid2)}`,
        traps: [
          [(x) => near(x, phiTable(z2), 0.001), `Bu P(Z < ${f2(z2)}); sol kuyruk Φ(−${f2(z2)}) = ${f4(1 - phiTable(z2))} çıkarılmalı!`],
          [(x) => near(x, 1 - mid2, 0.001), `Bu iki kuyruğun toplamı (dışarısı); içerisi 2Φ(z) − 1.`],
        ],
      },
    ]);
  }

  /* ---------------- 6 · Ders notu örneği (İleri · H9 s.63 & s.71) */
  function s6(el, sc) {
    const A = sc.fwd.partA, B = sc.fwd.partB;
    const askA = A.dir === 'right' ? `P(X &gt; ${A.x})` : `P(X &lt; ${A.x})`;
    el.innerHTML = `${kick(sc.def ? 'Ders notu örneği · H9 s.63–65 ve s.71–72' : 'İleri hesap · Yeni sayılar')}<h2>Adım adım standardizasyon</h2>
    <div class="w-quote"><b>Bölüm A:</b> X ~ Normal(μ = <b>${A.mu}</b>, σ = <b>${A.sd}</b>). <b>${askA}</b> olasılığını bul. <span class="w-note">(Table 5.1: Φ(${f2(Math.abs(A.z))}) = ${f4(A.phiAbs)})</span></div>
    <div class="w-quote"><b>Bölüm B (varyans tuzağı!):</b> X ~ Normal(μ = <b>${B.mu}</b>, <b>σ<sup>2</sup> = ${B.varX}</b>). <b>P(${B.a} &lt; X &lt; ${B.b})</b> olasılığını bul. <span class="w-note">(Table 5.1: Φ(${f2(Math.abs(B.z1))}) = ${f4(phiTable(Math.abs(B.z1)))}, Φ(${f2(B.z2)}) = ${f4(B.p2)})</span></div>
    ${qslots(5)}<div id="done6"></div>`;

    chain(el, [
      {
        label: `① (A) z = (${A.x} − ${A.mu}) / ${A.sd} =`,
        ans: A.z, tol: 0.005, show: f2(A.z),
        sol: `(${A.x} − ${A.mu}) / ${A.sd} = ${f2(A.z)}`,
        ok: `z = ${f2(A.z)}`,
        traps: [[(x) => near(x, (A.x - A.mu) / (A.sd * A.sd), 0.005), `Burada σ = ${A.sd} doğrudan verildi; σ² = ${A.sd * A.sd} ile değil ${A.sd} ile böl!`]],
      },
      {
        label: `② (A) ${askA} =`,
        ans: A.prob, tol: 0.0006, show: f4(A.prob),
        sol: A.dir === 'right' ? `1 − Φ(${f2(A.z)}) = 1 − ${f4(A.phiZ)} = ${f4(A.prob)}` : `Φ(${f2(A.z)}) = ${f4(A.prob)}`,
        ok: `${askA} = ${f4(A.prob)}`,
        traps: [[(x) => near(x, 1 - A.prob, 0.001), A.dir === 'right' ? `Sağ kuyrukta 1 − Φ(z) almayı unuttun!` : `Sol kuyrukta doğrudan Φ(z) alınır, 1 − değil.`]],
      },
      {
        label: `③ (B) Varyans σ² = ${B.varX} verildi; standart sapma σ =`,
        ans: B.sd, tol: 1e-6, show: String(B.sd),
        sol: `σ = √${B.varX} = ${B.sd}`,
        ok: `σ = √${B.varX} = ${B.sd}. Şimdi z sınırlarını bul.`,
        traps: [[(x) => x === B.varX, `${B.varX} varyanstır (σ²)! Karekökünü al: σ = ${B.sd}.`]],
      },
      {
        label: `④ (B) Üst sınır ${B.b} için z₂ = (${B.b} − ${B.mu}) / ${B.sd} =`,
        ans: B.z2, tol: 0.01, show: f2(B.z2),
        sol: `(${B.b} − ${B.mu}) / ${B.sd} ≈ ${f2(B.z2)}`,
        ok: `z₂ ≈ ${f2(B.z2)} (alt sınır z₁ = (${B.a} − ${B.mu})/${B.sd} ≈ ${f2(B.z1)})`,
        traps: [[(x) => near(x, (B.b - B.mu) / B.varX, 0.01), `σ² = ${B.varX} yerine σ = ${B.sd} ile böl!`]],
      },
      {
        label: `⑤ (B) P(${B.a} < X < ${B.b}) = Φ(${f2(B.z2)}) − Φ(${f2(B.z1)}) =`,
        ans: B.prob, tol: 0.001, show: f4(B.prob),
        sol: `Φ(${f2(B.z2)}) + Φ(${f2(Math.abs(B.z1))}) − 1 = ${f4(B.p2)} + ${f4(phiTable(Math.abs(B.z1)))} − 1 = ${f4(B.prob)}`,
        ok: `P(${B.a} < X < ${B.b}) = ${f4(B.prob)}`,
        traps: [[(x) => near(x, B.p2 - phiTable(Math.abs(B.z1)), 0.002), `z₁ negatif! Φ(−|z₁|) = 1 − Φ(|z₁|) ⇒ Φ(z₂) − [1 − Φ(|z₁|)] = Φ(z₂) + Φ(|z₁|) − 1.`]],
      },
    ], () => {
      $(el, '#done6').innerHTML = `<div class="w-callout"><b>Harika!</b> İleri yönde formül zinciri hep aynı: <b>σ'yı kontrol et → z = (x − μ)/σ → Table 5.1 → yön/simetri</b>.</div>`;
    });
  }

  /* ---------------- 7 · Ters kullanım (Normal Curve in Reverse · H9 s.66–70) */
  function s7(el, sc) {
    const R = sc.rev, A = R.partA, B = R.partB;
    el.innerHTML = `${kick(sc.def ? 'Ters kullanım · H9 s.66–70' : 'Ters kullanım · Yeni sayılar')}<h2>Yüzdelikten z'ye, z'den x'e: x = μ + z·σ</h2>
    <p>Bu kez olasılık (alan) verilir, <b>x değeri</b> sorulur. Üç adım: (1) daima <b>sol alana</b> çevir, (2) Table 5.1'in <i>içinden</i> en yakın olasılığa denk gelen z'yi oku (sol alan &lt; 0.5 ise z negatif!), (3) <b>x = μ + z·σ</b>.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <span>Canlı önizleme · N(${R.mu}, ${R.sd}<sup>2</sup>): <b>%<span id="vp7">86</span></b></span>
        <span class="w-seg" id="m7seg"><button data-s="left" class="on">Sol alan</button><button data-s="right">Sağ alan</button></span>
      </div>
      <input type="range" id="rp7" min="2" max="98" step="1" value="86" aria-label="yüzdelik">
      <svg class="w-chart" id="c7" viewBox="0 0 680 205" role="img" aria-label="Ters normal eğri"></svg>
      <div class="nz-kpi" id="k7"></div>
    </div>
    <div class="w-quote"><b>Örnek (N(μ = ${R.mu}, σ = ${R.sd})):</b><br>
      (a) Solunda <b>%${Math.round(A.area * 100)}</b> alan bırakan x nedir? <span class="w-note">(Table 5.1: Φ(${f2(Math.abs(A.z))}) = ${f4(phiTable(Math.abs(A.z)))})</span><br>
      (b) Sağında <b>%${Math.round(B.area * 100)}</b> alan bırakan x nedir? <span class="w-note">(Table 5.1: Φ(${f2(B.z)}) = ${f4(phiTable(B.z))})</span></div>
    ${qslots(4)}<div id="done7"></div>`;

    let pct = 86, side = 'left';
    function draw() {
      const p = pct / 100;
      const leftA = side === 'left' ? p : r4(1 - p);
      const z = invPhiTable(leftA);
      const x = r2(R.mu + z * R.sd);
      $(el, '#vp7').textContent = pct;
      const xmin = R.mu - 3.5 * R.sd, xmax = R.mu + 3.5 * R.sd;
      const segs = side === 'left'
        ? [{ a: xmin, b: x, fill: 'var(--good)', op: 0.36, label: `${pct}%` }]
        : [{ a: x, b: xmax, fill: 'var(--c-acc)', op: 0.4, label: `${pct}%` }];
      const res = bellSvg({
        xmin, xmax, mu: R.mu, sd: R.sd, H: 205, B: 38, segs,
        ticks: [{ v: R.mu - 2 * R.sd, lbl: dec(R.mu - 2 * R.sd, 1) }, { v: R.mu, lbl: `μ=${R.mu}` }, { v: x, lbl: `x=${dec(x, 2)}`, hl: true }, { v: R.mu + 2 * R.sd, lbl: dec(R.mu + 2 * R.sd, 1) }],
      });
      $(el, '#c7').innerHTML = res.svg;
      $(el, '#k7').innerHTML = `
        <div><div class="k">Sol alan Φ(z)</div><div class="v">${f4(leftA)}</div></div>
        <div><div class="k">Table 5.1 → z</div><div class="v ac">${z >= 0 ? '+' : ''}${f2(z)}</div></div>
        <div><div class="k">x = μ + z·σ</div><div class="v hi">${dec(x, 2)}</div></div>`;
    }
    $(el, '#rp7').oninput = (e) => { pct = +e.target.value; draw(); };
    el.querySelectorAll('#m7seg button').forEach((b) => (b.onclick = () => { side = b.dataset.s; el.querySelectorAll('#m7seg button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    draw();

    chain(el, [
      {
        label: `① (a) Sol alan ${A.area} < 0.5 ⇒ z =`,
        ans: A.z, tol: 0.015, show: f2(A.z),
        sol: `1 − ${A.area} = ${r4(1 - A.area)} ⇒ Φ(${f2(-A.z)}) ≈ ${f4(phiTable(-A.z))} ⇒ z = ${f2(A.z)}`,
        ok: `z = ${f2(A.z)} (sol alan < 0.5 olduğundan negatif!)`,
        traps: [[(x) => near(x, -A.z, 0.015), `İşareti unuttun! Sol alan ${A.area} < 0.5 ⇒ x ortalamanın solunda ⇒ z negatif (${f2(A.z)}).`]],
      },
      {
        label: `② (a) x = ${R.mu} + (${f2(A.z)})·${R.sd} =`,
        ans: A.x, tol: Math.max(0.05, 0.016 * R.sd), show: dec(A.x, 2),
        sol: `${R.mu} + (${f2(A.z)})(${R.sd}) = ${dec(A.x, 2)}`,
        ok: `x = ${dec(A.x, 2)}`,
        traps: [[(x) => near(x, R.mu - A.z * R.sd, 0.1), `z negatifti, x ortalamadan (${R.mu}) küçük olmalı!`]],
      },
      {
        label: `③ (b) Sağ alan ${B.area} ⇒ sol alan 1 − ${B.area} = ${B.leftArea} ⇒ z =`,
        ans: B.z, tol: 0.015, show: f2(B.z),
        sol: `Sol alan = ${B.leftArea} ⇒ Table 5.1: Φ(${f2(B.z)}) = ${f4(phiTable(B.z))} ⇒ z = ${f2(B.z)}`,
        ok: `z = +${f2(B.z)}`,
        traps: [[(x) => near(x, -B.z, 0.015), `Sağda yalnız %${Math.round(B.area * 100)} alan varsa x ortalamanın SAĞINDADIR ⇒ z pozitif!`]],
      },
      {
        label: `④ (b) x = ${R.mu} + (${f2(B.z)})·${R.sd} =`,
        ans: B.x, tol: Math.max(0.05, 0.016 * R.sd), show: dec(B.x, 2),
        sol: `${R.mu} + (${f2(B.z)})(${R.sd}) = ${dec(B.x, 2)}`,
        ok: `x = ${dec(B.x, 2)}`,
      },
    ], () => {
      $(el, '#done7').innerHTML = `<div class="w-callout"><b>Ters kullanım tamam!</b> Unutma: alan &lt; 0.5 ise z &lt; 0, sağ alan verildiyse önce 1 − (sağ alan) al.</div>`;
    });
  }

  /* ---------------- 8 · Sıra sende + kendi sayılarınla dene */
  function s8(el, sc) {
    const T = sc.turn;
    el.innerHTML = `${kick(sc.def ? 'Sıra sende · H9 s.80–81 + Hesaplayıcı' : 'Sıra sende · Yeni soru + Hesaplayıcı')}<h2>Sınav sorusu çöz, sonra kendi sayılarınla dene</h2>
    <div class="w-quote">${T.ctx}<br><b>${T.ask}</b> olasılığını bul. <span class="w-note">(Table 5.1: Φ(${f2(Math.abs(T.zLo))}) = ${f4(phiTable(Math.abs(T.zLo)))}, Φ(${f2(T.zHi)}) = ${f4(phiTable(T.zHi))})</span></div>
    ${qslots(3)}<div id="done8"></div>
    <h3 style="margin-top:20px">🧪 Kendi sayılarınla dene (Normal hesaplayıcı)</h3>
    <p class="w-note">Herhangi bir μ, σ ve olay seç — eğri, z-skoru ve Ross Table 5.1 adımı anında hesaplansın.</p>
    <div class="w-box">
      <div class="nz-sand">
        <label>Ortalama μ<input type="number" id="smu" value="100" step="1"></label>
        <label>Standart sapma σ<input type="number" id="ssd" value="15" step="0.5" min="0.1"></label>
        <label>Mod<select id="smod">
          <option value="left">P(X ≤ a)</option>
          <option value="right">P(X ≥ a)</option>
          <option value="between" selected>P(a ≤ X ≤ b)</option>
          <option value="rev">Ters: sol alan = p</option>
        </select></label>
        <label id="slaLbl">a<input type="number" id="sa" value="85" step="1"></label>
        <label id="slbLbl">b<input type="number" id="sb" value="120" step="1"></label>
      </div>
      <svg class="w-chart" id="c8" viewBox="0 0 680 195" role="img" aria-label="Kendi sayılarınla normal dağılım"></svg>
      <div id="so8" class="w-callout" style="margin-bottom:0"></div>
    </div>`;

    chain(el, [
      {
        label: `① σ = √(σ²) =`,
        ans: T.sd, tol: 1e-6, show: String(T.sd),
        sol: `σ = √${T.varX} = ${T.sd}`,
        ok: `σ = ${T.sd}`,
        traps: [[(x) => x === T.varX, `${T.varX} varyanstır (σ²), karekökünü al!`]],
      },
      {
        label: `② Alt sınır ${T.lo} ve üst sınır ${T.hi} için sağ kuyruk P(X > ${T.hi}) = 1 − Φ(${f2(T.zHi)}) =`,
        ans: T.pHi, tol: 0.0006, show: f4(T.pHi),
        sol: `z = (${T.hi} − ${T.mu})/${T.sd} = ${f2(T.zHi)} ⇒ 1 − ${f4(phiTable(T.zHi))} = ${f4(T.pHi)}`,
        ok: `Sağ kuyruk = ${f4(T.pHi)} (sol kuyruk P(Z < ${f2(T.zLo)}) = ${f4(T.pLo)})`,
        traps: [[(x) => near(x, phiTable(T.zHi), 0.001), `Sağ kuyruk için 1 − Φ(${f2(T.zHi)}) al!`]],
      },
      {
        label: `③ Toplam ${T.ask} =`,
        ans: T.prob, tol: 0.0008, show: f4(T.prob),
        sol: `${f4(T.pLo)} + ${f4(T.pHi)} = ${f4(T.prob)}`,
        ok: `${f4(T.pLo)} + ${f4(T.pHi)} = ${f4(T.prob)}`,
        traps: [[(x) => near(x, 1 - T.prob, 0.001), `Bu iki sınırın ARASI; soruda dışarıdaki iki kuyruğun toplamı isteniyor.`]],
      },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Çözüm tamam!</b> Sol kuyruk ${f4(T.pLo)} + sağ kuyruk ${f4(T.pHi)} = <b>${f4(T.prob)}</b>.</div>`;
    });

    function updSand() {
      const mu = parseFloat($(el, '#smu').value);
      const sd = parseFloat($(el, '#ssd').value);
      const mod = $(el, '#smod').value;
      const aEl = $(el, '#sa'), bEl = $(el, '#sb');
      $(el, '#slbLbl').style.display = mod === 'between' ? '' : 'none';
      $(el, '#slaLbl').childNodes[0].textContent = mod === 'rev' ? 'Sol alan p (0.01–0.99)' : 'a';
      if (!(sd > 0) || !Number.isFinite(mu)) { $(el, '#so8').innerHTML = 'Geçerli μ ve σ &gt; 0 gir.'; return; }
      const xmin = mu - 3.5 * sd, xmax = mu + 3.5 * sd;
      const va = parseFloat(aEl.value), vb = parseFloat(bEl.value);
      let segs = [], txt = '', extraTicks = [];
      if (mod === 'rev') {
        const p = Math.min(0.999, Math.max(0.001, Number.isFinite(va) ? (va > 1 ? va / 100 : va) : 0.9));
        const z = invPhiTable(p), x = r4(mu + z * sd);
        segs = [{ a: xmin, b: x, fill: 'var(--good)', op: 0.36, label: `p=${p}` }];
        extraTicks = [{ v: x, lbl: `x=${dec(x, 2)}`, hl: true }];
        txt = `Sol alan <b>${p}</b> ⇒ Table 5.1: <b>z = ${f2(z)}</b> ⇒ x = ${mu} + (${f2(z)})(${sd}) = <b>${dec(x, 3)}</b>`;
      } else if (mod === 'left') {
        const z = r2((va - mu) / sd), p = phiTable(z);
        segs = [{ a: xmin, b: va, fill: 'var(--good)', op: 0.36, label: f4(p) }];
        extraTicks = [{ v: va, lbl: dec(va, 2), hl: true }];
        txt = `z = (${va} − ${mu}) / ${sd} = <b>${f2(z)}</b> ⇒ Table 5.1: P(X ≤ ${va}) = Φ(${f2(z)}) = <b>${f4(p)}</b>`;
      } else if (mod === 'right') {
        const z = r2((va - mu) / sd), p = r4(1 - phiTable(z));
        segs = [{ a: va, b: xmax, fill: 'var(--c-acc)', op: 0.38, label: f4(p) }];
        extraTicks = [{ v: va, lbl: dec(va, 2), hl: true }];
        txt = `z = (${va} − ${mu}) / ${sd} = <b>${f2(z)}</b> ⇒ Table 5.1: P(X ≥ ${va}) = 1 − Φ(${f2(z)}) = <b>${f4(p)}</b>`;
      } else {
        const lo = Math.min(va, vb), hi = Math.max(va, vb);
        const z1 = r2((lo - mu) / sd), z2 = r2((hi - mu) / sd), p = r4(phiTable(z2) - phiTable(z1));
        segs = [{ a: lo, b: hi, fill: 'var(--good)', op: 0.36, label: f4(p) }];
        extraTicks = [{ v: lo, lbl: dec(lo, 2), hl: true }, { v: hi, lbl: dec(hi, 2), hl: true }];
        txt = `z<sub>1</sub> = <b>${f2(z1)}</b>, z<sub>2</sub> = <b>${f2(z2)}</b> ⇒ Φ(${f2(z2)}) − Φ(${f2(z1)}) = <b>${f4(p)}</b>`;
      }
      const res = bellSvg({
        xmin, xmax, mu, sd, H: 195, B: 36, segs,
        ticks: [{ v: mu - 2 * sd, lbl: dec(mu - 2 * sd, 1) }, { v: mu, lbl: `μ=${dec(mu, 1)}` }, { v: mu + 2 * sd, lbl: dec(mu + 2 * sd, 1) }].concat(extraTicks),
      });
      $(el, '#c8').innerHTML = res.svg;
      $(el, '#so8').innerHTML = txt;
    }
    ['#smu', '#ssd', '#smod', '#sa', '#sb'].forEach((id) => {
      $(el, id).addEventListener('input', updSand);
      $(el, id).addEventListener('change', () => {
        if (id === '#smod' && $(el, '#smod').value === 'rev') $(el, '#sa').value = '0.90';
        else if (id === '#smod' && parseFloat($(el, '#sa').value) <= 1) $(el, '#sa').value = '85';
        updSand();
      });
    });
    updSand();
  }

  /* ---------------- 9 · Doğrusal dönüşüm Y = aX + b (H9 s.53) */
  function s9(el, sc) {
    el.innerHTML = `${kick('Doğrusal dönüşüm · H9 s.53')}<h2>Y = aX + b yine Normal'dir!</h2>
    <p>X ~ N(μ, σ<sup>2</sup>) ise <b>Y = aX + b ~ N(aμ + b, a<sup>2</sup>σ<sup>2</sup>)</b> (a ≠ 0). Standart sapma <b>|a|·σ</b> olur; +b sabiti eğriyi yalnız yatay kaydırır, şeklini hiç değiştirmez. Kaydırıcılarla gör:</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Çarpan <span class="w-var">a</span> = <b id="va9">2.0</b><input type="range" id="ra9" min="0.5" max="3" step="0.25" value="2" aria-label="çarpan a"></div>
        <div>Kaydırma <span class="w-conf">b</span> = <b id="vb9">10</b><input type="range" id="rb9" min="-20" max="30" step="2" value="10" aria-label="kaydırma b"></div>
      </div>
      <svg class="w-chart" id="c9" viewBox="0 0 680 210" role="img" aria-label="X ve Y=aX+b çan eğrileri"></svg>
      <div class="nz-kpi" id="k9"></div>
    </div>
    <div id="m9"></div>`;

    const muX = 20, sdX = 5;
    let a = 2, b = 10;
    function draw() {
      $(el, '#va9').textContent = a.toFixed(2);
      $(el, '#vb9').textContent = b;
      const muY = a * muX + b, sdY = Math.abs(a) * sdX;
      const xmin = -20, xmax = 110;
      const ymax = (pdfStd(0) / Math.min(sdX, sdY)) * 1.15;
      const W = 680, H = 210, L = 34, R = 18, T = 20, B = 36;
      const X = (v) => L + ((v - xmin) / (xmax - xmin)) * (W - L - R);
      const Y = (v) => H - B - (v / ymax) * (H - T - B);
      const ptsOf = (m, s) => {
        const pts = [];
        for (let i = 0; i <= 140; i++) {
          const x = xmin + ((xmax - xmin) * i) / 140;
          pts.push(`${X(x).toFixed(1)},${Y(pdfStd((x - m) / s) / s).toFixed(1)}`);
        }
        return pts.join(' ');
      };
      let g = `<line x1="${L}" y1="${Y(0)}" x2="${W - R}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.3"/>`;
      [-20, 0, 20, 40, 60, 80, 100].forEach((v) => {
        g += `<line x1="${X(v)}" y1="${Y(0)}" x2="${X(v)}" y2="${Y(0) + 4}" stroke="var(--ink)"/><text x="${X(v)}" y="${Y(0) + 18}" text-anchor="middle" style="font-family:var(--mono)">${v}</text>`;
      });
      g += `<polyline points="${ptsOf(muX, sdX)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<polyline points="${ptsOf(muY, sdY)}" fill="none" stroke="var(--acc)" stroke-width="2.6"/>`;
      g += `<text x="${X(muX)}" y="14" text-anchor="middle" style="fill:var(--muted);font-weight:600">X ~ N(20, 25)</text>`;
      g += `<text x="${Math.min(W - 80, Math.max(80, X(muY)))}" y="30" text-anchor="middle" style="fill:var(--acc);font-weight:700">Y = ${a}X ${b >= 0 ? '+' : '−'} ${Math.abs(b)}</text>`;
      $(el, '#c9').innerHTML = g;
      $(el, '#k9').innerHTML = `
        <div><div class="k">E[Y] = aμ + b</div><div class="v ac">${dec(muY, 2)}</div></div>
        <div><div class="k">Var(Y) = a²σ²</div><div class="v hi">${dec(sdY * sdY, 2)}</div></div>
        <div><div class="k">σ<sub>Y</sub> = |a|·σ</div><div class="v">${dec(sdY, 2)}</div></div>`;
    }
    $(el, '#ra9').oninput = (e) => { a = +e.target.value; draw(); };
    $(el, '#rb9').oninput = (e) => { b = +e.target.value; draw(); };
    draw();
    mountMcq($(el, '#m9'), sc.linQ);
  }

  /* ---------------- 10 · Özet ve tuzak testi */
  function s10(el, sc) {
    el.innerHTML = `${kick('Özet ve sınav tuzakları')}<h2>Sınavda 5 adımda çöz</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Parametreyi oku:</b> N(μ, σ<sup>2</sup>) ise önce <b>σ = √(σ²)</b> al — asla varyansa bölme!</li>
      <li><b>Eğriyi zihninde çiz:</b> aranan alan sol kuyruk mu, sağ kuyruk mu, ara bölge mi?</li>
      <li><b>Standardize et:</b> z = (x − μ) / σ (ters soruda önce sol alandan z, sonra x = μ + zσ).</li>
      <li><b>Table 5.1 oku:</b> tablo daima sol alanı Φ(z) verir; negatifte <b>Φ(−z) = 1 − Φ(z)</b>, sağ kuyrukta <b>1 − Φ(z)</b>.</li>
      <li><b>Mantık kontrolü:</b> x &gt; μ iken P(X &gt; x) &lt; 0.5, P(X &lt; x) &gt; 0.5 olmalı!</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score10" class="w-note">0 / ${sc.quiz.length} cevaplandı</span></div>
    ${sc.quiz.map((_, i) => `<div id="zq${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:12px">
      <a class="btn ghost" href="#/d/normal-forward">🧮 Normal alıştırması (ileri)</a>
      <a class="btn ghost" href="#/d/normal-reverse">🧮 Normal alıştırması (ters)</a>
      <a class="btn ghost" href="#/t/5.3/kavram">✅ 5.3 kavram testi</a>
    </div>
    <p class="w-note">Kaynak: END252E Week 9 s.50–85; Week 10 s.41, 55 (Ross, Section 5.4, Table 5.1).</p>`;
    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score10').innerHTML = ans < N
        ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}`
        : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · hazırsın 🎯' : ' · kırmızı olanlara bir daha bak'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#zq' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];

  function mount(host, o) {
    o = o || {};
    injectStyle();
    let sc = scenario(o.seed || 0);
    let cur = Math.max(0, Math.min(STEPS.length - 1, o.step || 0));
    const seen = new Set();
    host.classList.add('walk');

    function go(i, scroll) {
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      seen.add(cur);
      const st = STEPS[cur];
      host.innerHTML = `
        <div class="w-bar">
          <div class="w-dots">${STEPS.map((s, j) => `<button class="w-dot ${j === cur ? 'cur' : seen.has(j) ? 'seen' : ''}" data-j="${j}" title="${j + 1}. ${s.t}" aria-label="Adım ${j + 1}: ${s.t}"></button>`).join('')}</div>
          <span class="w-cnt">${cur + 1} / ${STEPS.length}</span>
        </div>
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Sayılar: ders notu örneği' : `🎲 Sayılar: yeni üretildi <span class="seed" title="Bu bağlantı aynı sayıları tekrar açar">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 Yeni sayılar</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Ders notu örneğine dön</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav">
          <button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Geri</button>
          ${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 Bu adım, yeni sayılarla</button>' : ''}
          <button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Yeni sayılarla baştan ↺' : 'İleri: ' + STEPS[cur + 1].t + ' →'}</button>
        </div>`;
      host.querySelectorAll('.w-dot').forEach((d) => (d.onclick = () => go(+d.dataset.j, true)));
      host.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        const w = b.dataset.w;
        if (w === 'prev') go(cur - 1, true);
        else if (w === 'next') { if (cur === STEPS.length - 1) { sc = scenario(PT.newSeed()); go(0, true); } else go(cur + 1, true); }
        else if (w === 'renew') { sc = scenario(PT.newSeed()); go(cur, false); }
        else if (w === 'def') { sc = scenario(0); go(cur, false); }
      }));
      RENDER[cur](host.querySelector('.w-stage'), sc);
      if (o.onState) o.onState(cur, sc.seed);
      if (scroll && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        const y = host.getBoundingClientRect().top + window.scrollY - 70;
        if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      }
    }
    go(cur, false);
  }

  PT.registerWalk({
    topic: '5.3',
    title: 'Adım adım: normal dağılım, standardizasyon ve Z tablosu',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { Z_TABLE, TABLE_ROWS, erf, phiExact, phiTable, invPhiTable, solveForward, solveBetween, solveReverse },
  });
})();
