/* Bölüm 4a Alıştırmaları · 4.1 (PMF, CDF), 4.2 (E[X], E[g(X)]), 4.3 (Varyans ve aX+b)
   Kaynak: H6 s.27–72; H7 s.1–12.
   Dört üretici:
     1) 'rv-pmf-cdf'    (4.1) — PMF tablosu/formülü → normalizasyon sabiti c/k, CDF F(a), P(a < X ≤ b) / P(X ≥ m)
     2) 'rv-cdf-to-pmf' (4.1) — CDF basamak tablosundan PMF'yi geri çıkarma, sıçrama vs düz bölge, aralık olasılıkları
     3) 'rv-egx'        (4.2) — E[g(X)] iki yol (Y'nin PMF'si vs Prop. 4.1), sezonluk stok (Eq. 4.1), yarışma sırası (V_i P_i/(1−P_i))
     4) 'rv-mean-var'   (4.3) — E[X], E[X²], Var(X) = E[X²]−μ², SD(X), E[aX+b], Var(aX+b) = a²Var(X)

   Tüm kesin hesaplar PT.Frac (BigInt) ile yapılır ve ikinci bağımsız yolla doğrulanır (uyuşmazlıkta throw).
   Her egzersizde testler için `data` nesnesi ve dışa açık yardımcı `lib` bulunur. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Frac = PT.Frac;
  const ZERO = F(0);
  const ONE = F(1);

  // ------------------------------------------------------------------ yardımcılar
  function pf(x) {
    x = F(x);
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const fd = (x) => {
    x = F(x);
    return x.isInt() ? x.html() : `${x.html()} ≈ ${x.dec(4)}`;
  };
  const sgnB = (b) => (b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`);
  const linStr = (a, b) => {
    const ax = a === 1 ? 'X' : a === -1 ? '−X' : `${a < 0 ? '−' + Math.abs(a) : a}X`;
    return ax + sgnB(b);
  };
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) =>
    Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);

  // Bağımsız istatistik motoru: iki ayrı yolla Var(X) hesaplar ve uyuşmazlıkta throw eder
  function statsExact(xs, ps) {
    const xf = xs.map(F);
    const pfArr = ps.map(F);
    const sumP = pfArr.reduce((s, p) => s.add(p), ZERO);
    if (!sumP.eq(ONE)) throw new Error('PMF toplamı 1 değil: ' + sumP.toString());
    if (pfArr.some((p) => p.lt(ZERO))) throw new Error('Negatif PMF');
    const mu = xf.reduce((s, x, i) => s.add(x.mul(pfArr[i])), ZERO);
    const ex2 = xf.reduce((s, x, i) => s.add(x.mul(x).mul(pfArr[i])), ZERO);
    const varShort = ex2.sub(mu.mul(mu));
    // İkinci yol: doğrudan tanım Σ (x − μ)² p(x)
    const varDef = xf.reduce((s, x, i) => {
      const d = x.sub(mu);
      return s.add(d.mul(d).mul(pfArr[i]));
    }, ZERO);
    if (!varShort.eq(varDef)) throw new Error('Varyans doğrulama uyuşmazlığı');
    if (varShort.lt(ZERO)) throw new Error('Negatif varyans');
    const cdf = [];
    let acc = ZERO;
    for (let i = 0; i < pfArr.length; i++) {
      acc = acc.add(pfArr[i]);
      cdf.push(acc);
    }
    if (!cdf[cdf.length - 1].eq(ONE)) throw new Error('CDF son değer 1 değil');
    return { xs, ps: pfArr, cdf, mu, ex2, vari: varShort, sd: Math.sqrt(varShort.toNumber()) };
  }

  function evalCdf(xs, cdf, a) {
    let v = ZERO;
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] <= a) v = cdf[i];
      else break;
    }
    return v;
  }

  function pmfBars(xs, ps, hl, caption) {
    return {
      type: 'bars',
      labels: xs.map(String),
      values: ps.map((p) => p.toNumber()),
      valueLabels: ps.map(pf),
      highlight: hl || [],
      decimals: 3,
      yLabel: 'p(x)',
      caption: caption || 'Olasılık kütle fonksiyonu p(x)',
    };
  }

  function pmfCdfTable(xs, ps, cdf, stage, hlCol) {
    const q = (show, v) => (show ? v : '?');
    const rowP = ps.map((p) => q(stage >= 1, pf(p)));
    const rowF = cdf.map((c) => q(stage >= 2, pf(c)));
    const cells = [rowP, rowF];
    const cls = [
      xs.map((_, j) => (stage >= 1 && hlCol && hlCol.p && hlCol.p.includes(j) ? 'hl' : '')),
      xs.map((_, j) => (stage >= 2 && hlCol && hlCol.f && hlCol.f.includes(j) ? 'hl' : '')),
    ];
    return {
      type: 'matrix',
      caption: 'PMF ve CDF tablosu',
      corner: 'x',
      colLabels: xs.map(String),
      rowLabels: ['p(x)', 'F(x)'],
      cells,
      cls,
    };
  }

  // =========================================================================
  // 1) rv-pmf-cdf (4.1)
  // =========================================================================
  function fact(n) {
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function genPmfCdf(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const mode = opts.mode || 'mix';

    let xs, weights, formulaDesc, intro, cLabel, src, qKind;
    if (notes) {
      // H6 s.40–41 Oto galerisi: p(x) = k x² / x!, x = 1, 2, 3, 4
      xs = [1, 2, 3, 4];
      weights = xs.map((x) => F(x * x).div(fact(x))); // 1, 2, 3/2, 2/3 -> sum = 31/6
      cLabel = 'k';
      formulaDesc = 'p(x) = k · x<sup>2</sup> / x!, &nbsp; x = 1, 2, 3, 4 &nbsp; (diğer yerlerde 0)';
      intro =
        'Bir oto galerisi haftalık satılan araba sayısı <b>X</b>\'in olasılık kütle fonksiyonunu aşağıdaki gibi modellemiştir (H6 s.40–41):';
      src = 'H6 s.40–41 (oto galerisi)';
      qKind = 'dealer';
    } else {
      const useFormula = mode === 'formula' || (mode === 'mix' && rng.chance(0.55));
      cLabel = useFormula ? 'k' : 'c';
      if (useFormula) {
        const fam = rng.pick(['lin', 'sq', 'inv', 'fact']);
        const n = rng.pick([4, 5]);
        const start = fam === 'inv' || fam === 'fact' ? 1 : rng.pick([0, 1]);
        xs = Array.from({ length: n }, (_, i) => start + i);
        if (fam === 'lin') {
          const d = rng.int(1, 3);
          weights = xs.map((x) => F(x + d));
          formulaDesc = `p(x) = k · (x + ${d}), &nbsp; x ∈ {${xs.join(', ')}}`;
        } else if (fam === 'sq') {
          weights = xs.map((x) => F(x * x + 1));
          formulaDesc = `p(x) = k · (x<sup>2</sup> + 1), &nbsp; x ∈ {${xs.join(', ')}}`;
        } else if (fam === 'inv') {
          weights = xs.map((x) => ONE.div(x));
          formulaDesc = `p(x) = k / x, &nbsp; x ∈ {${xs.join(', ')}}`;
        } else {
          xs = [1, 2, 3, 4];
          const pwr = rng.pick([1, 2]);
          weights = xs.map((x) => F(pwr === 1 ? x : x * x).div(fact(x)));
          formulaDesc = `p(x) = k · ${pwr === 1 ? 'x' : 'x<sup>2</sup>'} / x!, &nbsp; x = 1, 2, 3, 4`;
        }
        intro = 'Kesikli bir rastgele değişken <b>X</b>\'in olasılık kütle fonksiyonu aşağıdaki gibidir:';
        src = null;
        qKind = 'random';
      } else {
        const n = rng.pick([4, 5]);
        const start = rng.pick([0, 1, -1]);
        xs = Array.from({ length: n }, (_, i) => start + i);
        weights = xs.map(() => F(rng.int(1, 5)));
        const rowW = weights.map((w) => (w.eq(ONE) ? 'c' : `${w.html()}c`));
        formulaDesc = `<table class="mtx"><tr><th>x</th>${xs.map((x) => `<th>${x}</th>`).join('')}</tr><tr><th>p(x)</th>${rowW.map((w) => `<td>${w}</td>`).join('')}</tr></table>`;
        intro = 'Kesikli bir rastgele değişken <b>X</b>\'in olasılık kütle fonksiyonu bilinmeyen bir <b>c &gt; 0</b> sabiti cinsinden tabloda verilmiştir:';
        src = null;
        qKind = 'table';
      }
    }

    const sumW = weights.reduce((s, w) => s.add(w), ZERO);
    const cVal = ONE.div(sumW);
    const ps = weights.map((w) => cVal.mul(w));
    const st = statsExact(xs, ps);

    // Bağımsız kontrol: doğrudan paydaların toplamı
    if (!ps.reduce((a, b) => a.add(b), ZERO).eq(ONE)) throw new Error('pmf toplam hatası');

    // Sorulacak CDF ve aralık soruları
    let cdfPts, aIdx, bIdx, geIdx, midPt;
    if (notes) {
      // H6 s.40–41: k = 6/31, P(X ≥ 2) = 25/31, F(1)=6/31, F(2)=18/31, F(3)=27/31, F(4)=1
      cdfPts = [1, 2, 3];
      aIdx = 0; // x=1
      bIdx = 2; // x=3 -> P(1 < X ≤ 3) = F(3) - F(1) = 21/31
      geIdx = 1; // P(X ≥ 2) = 25/31
      midPt = 2.5;
    } else {
      cdfPts = [xs[0], xs[1], xs[xs.length - 2]];
      aIdx = 0;
      bIdx = xs.length - 2;
      geIdx = 1;
      midPt = xs[1] + 0.5;
    }

    const aVal = xs[aIdx];
    const bVal = xs[bIdx];
    const pInterval = st.cdf[bIdx].sub(st.cdf[aIdx]); // P(a < X ≤ b) = F(b) - F(a)
    // Bağımsız kontrol: doğrudan PMF toplamı
    const pIntervalDirect = ps.slice(aIdx + 1, bIdx + 1).reduce((s, p) => s.add(p), ZERO);
    if (!pInterval.eq(pIntervalDirect)) throw new Error('P(a < X ≤ b) uyuşmazlığı');

    const geVal = xs[geIdx];
    const pGe = ONE.sub(st.cdf[geIdx - 1]);
    const pGeDirect = ps.slice(geIdx).reduce((s, p) => s.add(p), ZERO);
    if (!pGe.eq(pGeDirect)) throw new Error('P(X ≥ k) uyuşmazlığı');

    const fMid = evalCdf(xs, st.cdf, midPt);
    const fMidStr = pf(fMid);

    const v0 = {
      type: 'matrix',
      caption: 'Bilinmeyen sabitli PMF',
      corner: 'x',
      colLabels: xs.map(String),
      rowLabels: ['p(x)'],
      cells: [weights.map((w) => (w.eq(ONE) ? cLabel : `${pf(w)}·${cLabel}`))],
    };
    const v1 = [pmfBars(xs, ps, [], 'Normalize edilmiş PMF'), pmfCdfTable(xs, ps, st.cdf, 1)];
    const v2 = [pmfBars(xs, ps, [], 'PMF'), pmfCdfTable(xs, ps, st.cdf, 2)];
    const hlRange = [];
    for (let i = aIdx + 1; i <= bIdx; i++) hlRange.push(i);
    const v3 = [
      pmfBars(xs, ps, hlRange, `Vurgulu: P(${aVal} < X ≤ ${bVal}) = ${pf(pInterval)}`),
      pmfCdfTable(xs, ps, st.cdf, 2, { p: hlRange, f: [aIdx, bIdx] }),
    ];

    const steps = [
      numStep({
        prompt: `PMF koşulunu (Σ p(x) = 1) kullanarak <b>${cLabel}</b> sabitini bul.`,
        fields: [{ label: cLabel, answer: cVal }],
        hint: `Tüm x değerleri için katsayıları topla: (${weights.map(pf).join(' + ')})·${cLabel} = 1.`,
        explain: `Σ p(x) = (${weights.map(pf).join(' + ')})·${cLabel} = (${pf(sumW)})·${cLabel} = 1 ⇒ <b>${cLabel} = ${fd(cVal)}</b>. Böylece p(x) değerleri: ${xs.map((x, i) => `p(${x})=${pf(ps[i])}`).join(', ')}.`,
        vizDuring: v0,
        viz: v1,
      }),
      numStep({
        prompt: `İlk üç noktada birikimli dağılım fonksiyonu <b>F(x) = P(X ≤ x)</b> değerlerini hesapla.`,
        fields: cdfPts.map((x) => ({ label: `F(${x})`, answer: evalCdf(xs, st.cdf, x) })),
        hint: 'F(x<sub>i</sub>) = F(x<sub>i−1</sub>) + p(x<sub>i</sub>) olarak kümülatif topla.',
        explain: xs
          .map((x, i) => `F(${x}) = ${i === 0 ? `p(${x})` : `F(${xs[i - 1]}) + p(${x})`} = <b>${pf(st.cdf[i])}</b>`)
          .join(' · '),
        viz: v2,
      }),
      numStep({
        prompt: notes
          ? `Galerinin bir haftada <b>en az 2 araba</b> satma olasılığı P(X ≥ 2) ile P(${aVal} &lt; X ≤ ${bVal}) değerini hesapla.`
          : `<b>P(X ≥ ${geVal})</b> ve <b>P(${aVal} &lt; X ≤ ${bVal})</b> olasılıklarını bul.`,
        fields: [
          { label: `P(X ≥ ${geVal})`, answer: pGe },
          { label: `P(${aVal} < X ≤ ${bVal})`, answer: pInterval },
        ],
        hint: `Tümleyenle P(X ≥ ${geVal}) = 1 − F(${xs[geIdx - 1]}). Aralık için P(a < X ≤ b) = F(b) − F(a).`,
        explain: `P(X ≥ ${geVal}) = 1 − P(X ≤ ${xs[geIdx - 1]}) = 1 − ${pf(st.cdf[geIdx - 1])} = <b>${fd(pGe)}</b>.<br>P(${aVal} &lt; X ≤ ${bVal}) = F(${bVal}) − F(${aVal}) = ${pf(st.cdf[bIdx])} − ${pf(st.cdf[aIdx])} = <b>${fd(pInterval)}</b>.`,
        viz: v3,
      }),
      choiceStep(
        {
          prompt: `CDF bir basamak fonksiyonudur. <b>F(${midPt})</b> ve <b>P(X = ${midPt})</b> değerleri sırasıyla nedir?`,
          hint: `${midPt} değeri X'in olası değerlerinden biri değildir; ancak X ≤ ${midPt} olayı X ≤ ${xs[1]} ile aynıdır.`,
          explain: `X kesikli olduğundan P(X = ${midPt}) = 0. Ancak F(${midPt}) = P(X ≤ ${midPt}) = P(X ≤ ${xs[1]}) = F(${xs[1]}) = <b>${fMidStr}</b>; CDF basamak aralarında sabit kalır, sıfıra düşmez.`,
        },
        `F(${midPt}) = ${fMidStr} ve P(X = ${midPt}) = 0`,
        [
          `F(${midPt}) = 0 ve P(X = ${midPt}) = 0`,
          `F(${midPt}) = ${pf(st.cdf[2])} ve P(X = ${midPt}) = 0`,
          `F(${midPt}) = ${fMidStr} ve P(X = ${midPt}) = ${pf(ps[1])}`,
        ]
      ),
    ];

    return {
      title: notes ? 'PMF & CDF · Oto galerisi (H6 s.40–41)' : 'PMF sabiti, CDF ve aralık olasılıkları',
      statement: `<p>${intro}</p><div class="model">${formulaDesc}</div>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
      viz: v0,
      steps,
      solution: `<p><b>Özet:</b> ${cLabel} = ${fd(cVal)}; F(${xs[xs.length - 1]}) = 1; P(X ≥ ${geVal}) = ${fd(pGe)}; P(${aVal} &lt; X ≤ ${bVal}) = ${fd(pInterval)}.</p>`,
      data: { xs, weights, cVal, ps, cdf: st.cdf, pGe, pInterval, aVal, bVal, geVal, midPt, fMid, qKind },
    };
  }

  PT.registerDrill({
    id: 'rv-pmf-cdf',
    topic: '4.1',
    title: 'PMF sabiti, CDF ve P(a < X ≤ b)',
    description: 'Verilen PMF tablosu veya formülünden normalizasyon sabitini (c/k), birikimli dağılım fonksiyonunu F(x) ve aralık olasılıklarını bul.',
    options: [
      {
        key: 'mode',
        label: 'Biçim',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'formula', label: 'Formül (k·f(x))' },
          { value: 'table', label: 'Tablo (c\'li)' },
        ],
      },
      { key: 'notes', label: 'Ders notu örneği (H6 s.40–41 oto galerisi)', type: 'checkbox', default: false },
    ],
    generate: genPmfCdf,
    lib: { statsExact, evalCdf, pf },
  });

  // =========================================================================
  // 2) rv-cdf-to-pmf (4.1)
  // =========================================================================
  function genCdfToPmf(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    let xs, ps, src;

    if (notes) {
      // H6 s.38–39 Şekil 4.3: p(1)=1/4, p(2)=1/2, p(3)=1/8, p(4)=1/8
      xs = [1, 2, 3, 4];
      ps = [F('1/4'), F('1/2'), F('1/8'), F('1/8')];
      src = 'H6 s.38–39 (Şekil 4.3)';
    } else {
      const n = rng.pick([4, 4, 5]);
      // Basamak noktaları arasında en az bir boşluk (düz bölge sorusu için)
      const x0 = rng.pick([0, 1, -1]);
      xs = [x0];
      for (let i = 1; i < n; i++) {
        const gap = i === 2 ? 2 : rng.pick([1, 1, 2]);
        xs.push(xs[i - 1] + gap);
      }
      const denom = rng.pick([8, 10, 12, 16, 20]);
      const parts = Array(n).fill(1);
      for (let k = 0; k < denom - n; k++) parts[rng.int(0, n - 1)]++;
      ps = parts.map((m) => F(m).div(denom));
      src = null;
    }

    const st = statsExact(xs, ps);
    const cdf = st.cdf;

    // Parçalı CDF gösterimi
    const pieces = [`0, &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; a &lt; ${xs[0]}`];
    for (let i = 0; i < xs.length - 1; i++) {
      pieces.push(`${pf(cdf[i])}, &nbsp; ${xs[i]} ≤ a &lt; ${xs[i + 1]}`);
    }
    pieces.push(`1, &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; a ≥ ${xs[xs.length - 1]}`);

    const cdfTable = {
      type: 'matrix',
      caption: 'Verilen basamak CDF F(a)',
      corner: 'Aralık',
      colLabels: ['F(a)'],
      rowLabels: [`a < ${xs[0]}`].concat(
        xs.slice(0, -1).map((x, i) => `${x} ≤ a < ${xs[i + 1]}`),
        [`a ≥ ${xs[xs.length - 1]}`]
      ),
      cells: [['0']].concat(cdf.slice(0, -1).map((c) => [pf(c)]), [['1']]),
    };

    // CDF'den PMF'yi geri çıkar: p(x_i) = F(x_i) - F(x_{i-1})
    const recovered = cdf.map((c, i) => (i === 0 ? c : c.sub(cdf[i - 1])));
    if (!recovered.every((p, i) => p.eq(ps[i]))) throw new Error('CDF->PMF geri çıkarma uyuşmazlığı');

    // Aralık ve sınır soruları
    const loIdx = 0;
    const hiIdx = xs.length - 2;
    const a = xs[loIdx];
    const b = xs[hiIdx];
    const pOpenClosed = cdf[hiIdx].sub(cdf[loIdx]); // P(a < X ≤ b) = F(b) - F(a)
    const pClosedClosed = cdf[hiIdx]; // çünkü loIdx === 0 -> P(a ≤ X ≤ b) = F(b) - 0 = F(b)
    // İkinci çift: loIdx2 = 1 -> a2 = xs[1], b2 = xs[xs.length - 1]
    const a2 = xs[1];
    const b2 = xs[xs.length - 1];
    const pOpen2 = ONE.sub(cdf[1]); // P(a2 < X ≤ b2) = P(X > a2) = 1 - F(a2)
    const pClosed2 = ONE.sub(cdf[0]); // P(a2 ≤ X ≤ b2) = F(b2) - F(a2^-) = 1 - F(xs[0])

    // Düz bölge noktası (sıçrama olmayan bir nokta)
    let flatPt = xs[1] + 0.5;
    for (let i = 0; i < xs.length - 1; i++) {
      if (xs[i + 1] - xs[i] >= 2) {
        flatPt = xs[i] + 1;
        break;
      }
    }
    const pFlat = ZERO;

    const vDone = [cdfTable, pmfBars(xs, ps, [], 'Geri çıkarılan PMF (sıçrama yükseklikleri)')];

    const steps = [
      numStep({
        prompt: `Basamak yüksekliklerinden PMF değerlerini geri çıkar: <b>p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)</b>.`,
        fields: xs.map((x, i) => ({ label: `p(${x})`, answer: ps[i] })),
        hint: `Her sıçrama noktasında yeni basamak değerinden bir önceki basamağı çıkar: p(${xs[0]}) = F(${xs[0]}) − 0, p(${xs[1]}) = F(${xs[1]}) − F(${xs[0]}), …`,
        explain: xs
          .map((x, i) => `p(${x}) = ${pf(cdf[i])} − ${i === 0 ? '0' : pf(cdf[i - 1])} = <b>${pf(ps[i])}</b>`)
          .join(' · ') + ' (toplam = 1 ✓).',
        vizDuring: cdfTable,
        viz: vDone,
      }),
      numStep({
        prompt: `Sıçrama olan nokta <b>X = ${xs[1]}</b> ile sıçrama olmayan nokta <b>X = ${flatPt}</b> için olasılıkları bul.`,
        fields: [
          { label: `P(X = ${xs[1]})`, answer: ps[1] },
          { label: `P(X = ${flatPt})`, answer: pFlat },
        ],
        hint: `F'nin düz kaldığı (sıçrama yapmadığı) her noktada P(X = x) = 0'dır.`,
        explain: `x = ${xs[1]}'de sıçrama ${pf(cdf[1])} − ${pf(cdf[0])} = <b>${pf(ps[1])}</b>. x = ${flatPt} noktasında F sabit kaldığından (sıçrama 0) <b>P(X = ${flatPt}) = 0</b>.`,
        viz: [cdfTable, pmfBars(xs, ps, [1], `x = ${xs[1]} noktasındaki sıçrama = ${pf(ps[1])}`)],
      }),
      numStep({
        prompt: `Sınırların dahil olup olmamasına dikkat ederek şu iki olasılığı hesapla: <b>P(${a} &lt; X ≤ ${b})</b> ve <b>P(${a2} ≤ X ≤ ${b2})</b>.`,
        fields: [
          { label: `P(${a} < X ≤ ${b})`, answer: pOpenClosed },
          { label: `P(${a2} ≤ X ≤ ${b2})`, answer: pClosed2 },
        ],
        hint: `P(a < X ≤ b) = F(b) − F(a). Sol uç dahilse P(a ≤ X ≤ b) = F(b) − F(a<sup>−</sup>) = F(b) − F(a) + p(a).`,
        explain: `P(${a} &lt; X ≤ ${b}) = F(${b}) − F(${a}) = ${pf(cdf[hiIdx])} − ${pf(cdf[loIdx])} = <b>${fd(pOpenClosed)}</b>.<br>P(${a2} ≤ X ≤ ${b2}) = F(${b2}) − F(${xs[0]}) = 1 − ${pf(cdf[0])} = <b>${fd(pClosed2)}</b> (dikkat: F(${b2}) − F(${a2}) = ${pf(pOpen2)} olurdu, ${a2}'yi dışarıda bırakırdı!).`,
      }),
      numStep({
        prompt: `Son olarak <b>P(X &gt; ${a2})</b> değerini bul.`,
        fields: [{ label: `P(X > ${a2})`, answer: pOpen2 }],
        hint: `P(X > a) = 1 − P(X ≤ a) = 1 − F(a).`,
        explain: `P(X &gt; ${a2}) = 1 − F(${a2}) = 1 − ${pf(cdf[1])} = <b>${fd(pOpen2)}</b>.`,
      }),
    ];

    return {
      title: notes ? 'CDF → PMF · Basamak fonksiyonu (H6 s.38–39)' : 'CDF basamak fonksiyonundan PMF çıkarma',
      statement: `<p>Kesikli bir rastgele değişken <b>X</b>'in birikimli dağılım fonksiyonu (CDF) aşağıda verilmiştir:</p><div class="model">F(a) =<br>${pieces.map((p) => '  ' + p).join('<br>')}</div>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
      viz: cdfTable,
      steps,
      solution: `<p><b>PMF:</b> ${xs.map((x, i) => `p(${x}) = ${pf(ps[i])}`).join(', ')}. <b>Aralıklar:</b> P(${a} &lt; X ≤ ${b}) = ${fd(pOpenClosed)}, P(${a2} ≤ X ≤ ${b2}) = ${fd(pClosed2)}, P(X &gt; ${a2}) = ${fd(pOpen2)}.</p>`,
      data: { xs, ps, cdf, a, b, a2, b2, flatPt, pOpenClosed, pClosedClosed, pClosed2, pOpen2 },
    };
  }

  PT.registerDrill({
    id: 'rv-cdf-to-pmf',
    topic: '4.1',
    title: 'CDF basamak tablosundan PMF çıkarma',
    description: 'Parçalı CDF F(a) verilir; sıçramalardan PMF\'yi geri çıkar ve sınır dahil/hariç aralık olasılıklarını hesapla.',
    options: [
      { key: 'notes', label: 'Ders notu örneği (H6 s.38–39 Şekil 4.3)', type: 'checkbox', default: false },
    ],
    generate: genCdfToPmf,
    lib: { statsExact, evalCdf, pf },
  });

  // =========================================================================
  // 3) rv-egx (4.2) — E[g(X)] iki yol, sezonluk stoklama, yarışma soru sırası
  // =========================================================================
  function genEgx(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const scOpt = opts.scenario || 'mix';
    const key = scOpt === 'mix' ? rng.pick(['quad', 'stock', 'quiz']) : scOpt;

    if (key === 'quad') {
      let xs, ps, gName, gFn, src;
      if (notes) {
        // H6 s.53–54: X in {-1, 0, 1}, p = 0.2, 0.5, 0.3, g(X) = X²
        xs = [-1, 0, 1];
        ps = [F('0.2'), F('0.5'), F('0.3')];
        gName = 'X<sup>2</sup>';
        gFn = (x) => x * x;
        src = 'H6 s.53–54';
      } else {
        const type = rng.pick(['sq', 'abs', 'shiftSq']);
        if (type === 'sq') {
          xs = rng.pick([
            [-1, 0, 1],
            [-2, -1, 0, 1, 2],
            [-1, 0, 1, 2],
          ]);
          gName = 'X<sup>2</sup>';
          gFn = (x) => x * x;
        } else if (type === 'abs') {
          xs = rng.pick([
            [-2, -1, 0, 1, 2],
            [-2, -1, 1, 2],
          ]);
          gName = '|X|';
          gFn = (x) => Math.abs(x);
        } else {
          xs = [-1, 0, 1, 2];
          gName = '(X − 1)<sup>2</sup>';
          gFn = (x) => (x - 1) * (x - 1);
        }
        const denom = 10;
        const n = xs.length;
        let parts;
        // E[X] ≠ 0 ve g(E[X]) ≠ E[g(X)] olacak temiz ağırlıklar
        for (let tries = 0; tries < 200; tries++) {
          parts = Array(n).fill(1);
          for (let k = 0; k < denom - n; k++) parts[rng.int(0, n - 1)]++;
          const candP = parts.map((m) => F(m).div(denom));
          const mu = xs.reduce((s, x, i) => s.add(F(x).mul(candP[i])), ZERO);
          const eg = xs.reduce((s, x, i) => s.add(F(gFn(x)).mul(candP[i])), ZERO);
          const gMu = gName === 'X<sup>2</sup>' ? mu.mul(mu) : gName === '|X|' ? mu.abs() : mu.sub(1).mul(mu.sub(1));
          if (!mu.isZero() && !eg.eq(gMu)) {
            ps = candP;
            break;
          }
        }
        if (!ps) ps = Array(n).fill(ONE.div(n));
        src = null;
      }

      const st = statsExact(xs, ps);
      // Yol 1: Y = g(X) PMF'si
      const yMap = new Map();
      xs.forEach((x, i) => {
        const y = gFn(x);
        yMap.set(y, (yMap.get(y) || ZERO).add(ps[i]));
      });
      const ys = [...yMap.keys()].sort((a, b) => a - b);
      const py = ys.map((y) => yMap.get(y));
      const eY = ys.reduce((s, y, j) => s.add(F(y).mul(py[j])), ZERO);
      // Yol 2: Prop. 4.1
      const eProp = xs.reduce((s, x, i) => s.add(F(gFn(x)).mul(ps[i])), ZERO);
      if (!eY.eq(eProp)) throw new Error('E[g(X)] iki yol uyuşmazlığı');

      const gMu =
        gName === 'X<sup>2</sup>'
          ? st.mu.mul(st.mu)
          : gName === '|X|'
            ? st.mu.abs()
            : st.mu.sub(1).mul(st.mu.sub(1));

      const tblX = {
        type: 'matrix',
        caption: `X'in PMF'si ve g(x) = ${gName}`,
        corner: 'x',
        colLabels: xs.map(String),
        rowLabels: ['p(x)', 'g(x)'],
        cells: [ps.map(pf), xs.map((x) => String(gFn(x)))],
      };
      const tblY = {
        type: 'matrix',
        caption: `Y = ${gName} dağılımı (Yol 1)`,
        corner: 'y',
        colLabels: ys.map(String),
        rowLabels: ['P(Y = y)'],
        cells: [py.map(pf)],
        cls: [ys.map(() => 'hl')],
      };

      const steps = [
        numStep({
          prompt: `Önce <b>E[X]</b>'i hesapla.`,
          fields: [{ label: 'E[X]', answer: st.mu }],
          hint: 'E[X] = Σ x·p(x). Negatif x değerlerinin işaretine dikkat et.',
          explain: `E[X] = ${xs.map((x, i) => `(${x})(${pf(ps[i])})`).join(' + ')} = <b>${fd(st.mu)}</b>.`,
          vizDuring: [tblX, pmfBars(xs, ps, [], 'X\'in PMF\'si')],
        }),
        numStep({
          prompt: `<b>Yol 1 (Y = ${gName} dağılımını kur):</b> Aynı y değerini veren x'lerin olasılıklarını toplayarak P(Y = y) değerlerini bul.`,
          fields: ys.map((y, j) => ({ label: `P(Y = ${y})`, answer: py[j] })),
          hint: `Her y için g(x) = y sağlayan tüm x'lerin p(x) değerlerini topla.`,
          explain: ys
            .map((y, j) => {
              const srcs = xs.filter((x) => gFn(x) === y);
              return `P(Y = ${y}) = ${srcs.map((x) => `p(${x})`).join(' + ')} = <b>${pf(py[j])}</b>`;
            })
            .join(' · '),
          viz: [tblX, tblY],
        }),
        numStep({
          prompt: `Şimdi <b>E[${gName}]</b>'i hesapla (hem Yol 1: Σ y·P(Y=y) hem Yol 2 / Prop. 4.1: Σ g(x)p(x) aynı sonucu verir!).`,
          fields: [{ label: `E[${gName}]`, answer: eY }],
          hint: `Prop. 4.1 ile doğrudan Σ g(x)p(x) topla; Yol 1 ile de Σ y·P(Y=y) aynı çıkmalı.`,
          explain: `Yol 1: ${ys.map((y, j) => `${y}(${pf(py[j])})`).join(' + ')} = <b>${fd(eY)}</b>.<br>Yol 2 (Prop. 4.1): ${xs.map((x, i) => `${gFn(x)}(${pf(ps[i])})`).join(' + ')} = <b>${fd(eProp)}</b> ✓.`,
          viz: [tblY, pmfBars(ys, py, [], `Y = ${gName} dağılımı (E[Y] = ${pf(eY)})`)],
        }),
        choiceStep(
          {
            prompt: `<b>Karşılaştırma:</b> E[${gName}] = ${pf(eY)} iken g(E[X]) = ${pf(gMu)} çıkar. Bu bize ne gösterir?`,
            explain: `Doğrusal olmayan g fonksiyonları için genel olarak <b>E[g(X)] ≠ g(E[X])</b>'tir (${pf(eY)} ≠ ${pf(gMu)}). Yalnızca doğrusal g(x) = ax + b için E[aX + b] = aE[X] + b geçerlidir (H6 s.54, 61).`,
          },
          `Doğrusal olmayan g için genelde E[g(X)] ≠ g(E[X]) (${pf(eY)} ≠ ${pf(gMu)})`,
          [
            'Her fonksiyon için E[g(X)] = g(E[X]) olmalıydı; yuvarlama farkıdır',
            'E[g(X)] her zaman g(E[X])\'ten küçüktür',
            'Prop. 4.1 yalnızca g doğrusal olduğunda geçerlidir',
          ]
        ),
      ];

      return {
        title: notes ? 'E[g(X)] · E[X²] ≠ (E[X])² (H6 s.53–54)' : `E[g(X)] · İki yol karşılaştırması (${gName})`,
        statement: `<p>Kesikli X'in olasılık kütle fonksiyonu: ${xs.map((x, i) => `<b>p(${x}) = ${pf(ps[i])}</b>`).join(', ')}. <b>Y = g(X) = ${gName}</b> için E[g(X)]'i hem Y'nin dağılımından hem Proposition 4.1'den hesapla.</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
        viz: [tblX, pmfBars(xs, ps, [], 'X\'in PMF\'si')],
        steps,
        solution: `<p>E[X] = ${fd(st.mu)}; E[${gName}] = ${fd(eY)} ≠ g(E[X]) = ${fd(gMu)}.</p>`,
        data: { scenario: 'quad', xs, ps, ys, py, mu: st.mu, eY, gMu },
      };
    }

    if (key === 'quiz') {
      // H6 s.46–48 Yarışma soru sırası
      let v1, p1, v2, p2, src;
      if (notes) {
        v1 = F(200);
        p1 = F('0.6');
        v2 = F(100);
        p2 = F('0.8');
        src = 'H6 s.46–48';
      } else {
        for (let tries = 0; tries < 200; tries++) {
          v1 = F(rng.pick([100, 150, 200, 250, 300]));
          v2 = F(rng.pick([100, 150, 200, 250, 300]));
          p1 = F(rng.pick(['0.4', '0.5', '0.6', '0.7', '0.8']));
          p2 = F(rng.pick(['0.4', '0.5', '0.6', '0.7', '0.8']));
          const r1 = v1.mul(p1).div(ONE.sub(p1));
          const r2 = v2.mul(p2).div(ONE.sub(p2));
          if (!r1.eq(r2) && !v1.eq(v2)) break;
        }
        src = null;
      }
      // E[kazanç | 1 önce] = V1*P1*(1-P2) + (V1+V2)*P1*P2 = V1*P1 + V2*P1*P2
      const e1 = v1.mul(p1).mul(ONE.sub(p2)).add(v1.add(v2).mul(p1).mul(p2));
      const e2 = v2.mul(p2).mul(ONE.sub(p1)).add(v1.add(v2).mul(p1).mul(p2));
      const e1Check = v1.mul(p1).add(v2.mul(p1).mul(p2));
      const e2Check = v2.mul(p2).add(v1.mul(p1).mul(p2));
      if (!e1.eq(e1Check) || !e2.eq(e2Check)) throw new Error('quiz E uyuşmazlığı');

      const crit1 = v1.mul(p1).div(ONE.sub(p1));
      const crit2 = v2.mul(p2).div(ONE.sub(p2));
      const firstIs1 = crit1.gt(crit2);
      if (firstIs1 !== e1.gt(e2)) throw new Error('quiz kriter uyuşmazlığı');

      const tbl = {
        type: 'matrix',
        caption: 'Soru parametreleri',
        corner: 'Soru',
        colLabels: ['Ödül Vᵢ', 'Bilme Pᵢ', 'VᵢPᵢ / (1 − Pᵢ)'],
        rowLabels: ['1. soru', '2. soru'],
        cells: [
          [`$${v1.html()}`, pf(p1), '?'],
          [`$${v2.html()}`, pf(p2), '?'],
        ],
      };
      const tblDone = {
        type: 'matrix',
        caption: 'Karşılaştırma tablosu',
        corner: 'Soru',
        colLabels: ['Ödül Vᵢ', 'Bilme Pᵢ', 'VᵢPᵢ / (1 − Pᵢ)', 'Önce seçilince E'],
        rowLabels: ['1. soru', '2. soru'],
        cells: [
          [`$${v1.html()}`, pf(p1), pf(crit1), `$${pf(e1)}`],
          [`$${v2.html()}`, pf(p2), pf(crit2), `$${pf(e2)}`],
        ],
        cls: [
          ['', '', firstIs1 ? 'hl' : '', firstIs1 ? 'hl' : ''],
          ['', '', !firstIs1 ? 'hl' : '', !firstIs1 ? 'hl' : ''],
        ],
      };

      const steps = [
        numStep({
          prompt: `Önce <b>1. soruyu</b> ve önce <b>2. soruyu</b> seçmenin beklenen kazançlarını (E<sub>1</sub>, E<sub>2</sub>) hesapla.`,
          fields: [
            { label: 'E(önce 1)', answer: e1 },
            { label: 'E(önce 2)', answer: e2 },
          ],
          hint: 'Önce i seçilince: Vᵢ·Pᵢ(1−Pⱼ) + (V₁+V₂)·P₁P₂ = VᵢPᵢ + VⱼP₁P₂.',
          explain: `Önce 1: ${v1.html()}(${pf(p1)})(${pf(ONE.sub(p2))}) + ${v1.add(v2).html()}(${pf(p1.mul(p2))}) = <b>$${pf(e1)}</b>.<br>Önce 2: ${v2.html()}(${pf(p2)})(${pf(ONE.sub(p1))}) + ${v1.add(v2).html()}(${pf(p1.mul(p2))}) = <b>$${pf(e2)}</b>.`,
          vizDuring: tbl,
          viz: tblDone,
        }),
        numStep({
          prompt: `Notlardaki kısa kriter <b>V<sub>i</sub>P<sub>i</sub> / (1 − P<sub>i</sub>)</b> değerlerini iki soru için hesapla.`,
          fields: [
            { label: 'Soru 1 oranı', answer: crit1 },
            { label: 'Soru 2 oranı', answer: crit2 },
          ],
          hint: 'Oran: (Ödül × Bilme olasılığı) / (Yanlış yapma olasılığı).',
          explain: `Soru 1: (${v1.html()})(${pf(p1)}) / ${pf(ONE.sub(p1))} = <b>${fd(crit1)}</b> · Soru 2: (${v2.html()})(${pf(p2)}) / ${pf(ONE.sub(p2))} = <b>${fd(crit2)}</b>.`,
        }),
        choiceStep(
          {
            prompt: 'Beklenen kazancı maksimize etmek için yarışmacı hangi soruyu <b>önce</b> cevaplamalı?',
            explain: `${firstIs1 ? '1.' : '2.'} sorunun oranı daha büyük (${pf(firstIs1 ? crit1 : crit2)} &gt; ${pf(firstIs1 ? crit2 : crit1)}) ve beklenen kazancı da daha yüksektir ($${pf(firstIs1 ? e1 : e2)} &gt; $${pf(firstIs1 ? e2 : e1)}).`,
          },
          firstIs1 ? '1. soruyu önce seçmeli' : '2. soruyu önce seçmeli',
          [firstIs1 ? '2. soruyu önce seçmeli' : '1. soruyu önce seçmeli', 'İki sıranın beklenen kazancı eşittir']
        ),
      ];

      return {
        title: notes ? 'Beklenen kazanç · Bilgi yarışması (H6 s.46–48)' : 'Beklenen kazanç · Yarışma soru sırası',
        statement: `<p>Bir yarışmacı iki sorudan hangisini önce seçeceğine karar verecek; ilkini yanlış bilirse ikinciye geçemiyor. Soruları bilme olayları bağımsızdır: <b>1. soru</b> ödülü $${v1.html()}, bilme olasılığı ${pf(p1)}; <b>2. soru</b> ödülü $${v2.html()}, bilme olasılığı ${pf(p2)}.</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
        viz: tbl,
        steps,
        solution: `<p>E(önce 1) = $${pf(e1)}, E(önce 2) = $${pf(e2)}; oranlar ${pf(crit1)} vs ${pf(crit2)} ⇒ <b>${firstIs1 ? '1.' : '2.'} soru önce</b>.</p>`,
        data: { scenario: 'quiz', v1, p1, v2, p2, e1, e2, crit1, crit2, firstIs1 },
      };
    }

    // key === 'stock' — Sezonluk ürün stoklama (H6 s.57–60, Eq. 4.1)
    // Notlarda sembolik verilir; notes=true da temiz bir örnek kullanır ve Eq. (4.1)'i belirtir
    const xs = [0, 1, 2, 3, 4];
    let ps, bVal, lVal;
    if (notes) {
      ps = [F('0.1'), F('0.2'), F('0.35'), F('0.25'), F('0.1')];
      bVal = F(6);
      lVal = F(4);
    } else {
      for (let tries = 0; tries < 200; tries++) {
        const parts = [1, 1, 1, 1, 1];
        for (let k = 0; k < 15; k++) parts[rng.int(0, 4)]++;
        ps = parts.map((m) => F(m).div(20));
        bVal = F(rng.pick([3, 4, 5, 6, 7, 8]));
        lVal = F(rng.pick([2, 3, 4, 5, 6]));
        const ratio = bVal.div(bVal.add(lVal));
        const stTmp = statsExact(xs, ps);
        // Eşitlik olmasın (tek benzersiz optimum) ve optimum 1..4 arasında olsun
        if (stTmp.cdf.every((c) => !c.eq(ratio)) && stTmp.cdf[0].lt(ratio) && stTmp.cdf[3].gt(ratio)) break;
      }
    }
    const st = statsExact(xs, ps);
    const crit = bVal.div(bVal.add(lVal)); // b / (b + l)

    // Eq. (4.1): F(s) < b/(b+l) sağlayan en büyük s* ⇒ optimum = s* + 1
    let sStar = -1;
    for (let s = 0; s < xs.length; s++) {
      if (st.cdf[s].lt(crit)) sStar = s;
    }
    const optS = sStar + 1;

    // Bağımsız kontrol: her s = 0..4 için doğrudan E[P(s)] = Σ [b·min(i,s) − l·max(0, s−i)] p(i)
    const expProfit = (s) =>
      xs.reduce((acc, i, idx) => {
        const prof = i <= s ? bVal.mul(i).sub(lVal.mul(s - i)) : bVal.mul(s);
        return acc.add(prof.mul(ps[idx]));
      }, ZERO);
    const profits = xs.map(expProfit);
    const bestDirect = profits.reduce((best, v, s) => (v.gt(profits[best]) ? s : best), 0);
    if (bestDirect !== optS) throw new Error('Stok optimum uyuşmazlığı: Eq.4.1=' + optS + ', direct=' + bestDirect);
    // Marjinal fark kontrolü: E[P(s+1)] - E[P(s)] = b - (b+l)F(s)
    for (let s = 0; s < xs.length - 1; s++) {
      const diff1 = profits[s + 1].sub(profits[s]);
      const diff2 = bVal.sub(bVal.add(lVal).mul(st.cdf[s]));
      if (!diff1.eq(diff2)) throw new Error('Marjinal kâr uyuşmazlığı');
    }

    const tblStock = {
      type: 'matrix',
      caption: 'Talep dağılımı ve CDF',
      corner: 'Talep i',
      colLabels: xs.map(String),
      rowLabels: ['p(i)', 'F(i)'],
      cells: [ps.map(pf), st.cdf.map(pf)],
    };
    const tblProf = {
      type: 'matrix',
      caption: `Her stok düzeyi için beklenen kâr E[P(s)] (optimum s = ${optS})`,
      corner: 'Stok s',
      colLabels: xs.map(String),
      rowLabels: ['F(s)', 'E[P(s)]'],
      cells: [st.cdf.map(pf), profits.map((p) => `$${pf(p)}`)],
      cls: [
        xs.map((_, s) => (s === sStar ? 'sel' : '')),
        xs.map((_, s) => (s === optS ? 'hl' : '')),
      ],
    };

    const steps = [
      numStep({
        prompt: `Eq. (4.1) kritik oranını hesapla: <b>b / (b + ℓ)</b>.`,
        fields: [{ label: 'b / (b + ℓ)', answer: crit }],
        hint: `b = ${bVal.html()} (satış kârı), ℓ = ${lVal.html()} (elde kalma zararı).`,
        explain: `b / (b + ℓ) = ${bVal.html()} / (${bVal.html()} + ${lVal.html()}) = <b>${fd(crit)}</b> (H6 s.59, Eq. 4.1).`,
        vizDuring: tblStock,
      }),
      numStep({
        prompt: `F(s) &lt; ${pf(crit)} koşulunu sağlayan <b>en büyük s*</b> değerini ve buna göre <b>optimum stok (s* + 1)</b> miktarını yaz.`,
        fields: [
          { label: 's*', answer: F(sStar) },
          { label: 'Optimum stok', answer: F(optS) },
        ],
        hint: `CDF satırına bak: F(s) < ${pf(crit)} olan en büyük s, s* olur; stoklanacak miktar s* + 1'dir!`,
        explain: `F(${sStar}) = ${pf(st.cdf[sStar])} &lt; ${pf(crit)} ve F(${optS}) = ${pf(st.cdf[optS])} ≥ ${pf(crit)} olduğundan s* = ${sStar} ⇒ optimum stok <b>s* + 1 = ${optS}</b> birim (H6 s.60).`,
        viz: [tblProf, pmfBars(xs, profits.map((p) => (p.gt(ZERO) ? p : ZERO)), [optS], 'Stok düzeyine göre E[P(s)]')],
      }),
      numStep({
        prompt: `Optimum stok <b>s = ${optS}</b> birim için beklenen kâr <b>E[P(${optS})]</b> değerini hesapla.`,
        fields: [{ label: `E[P(${optS})]`, answer: profits[optS] }],
        hint: `P(${optS}) = ${bVal.html()}X − ${lVal.html()}(${optS} − X) (X ≤ ${optS} ise), ${bVal.mul(optS).html()} (X > ${optS} ise). Prop. 4.1 ile Σ P(${optS})·p(i) topla.`,
        explain: `E[P(${optS})] = ${xs
          .map((i, idx) => {
            const pr = i <= optS ? bVal.mul(i).sub(lVal.mul(optS - i)) : bVal.mul(optS);
            return `(${pr.html()})(${pf(ps[idx])})`;
          })
          .join(' + ')} = <b>$${fd(profits[optS])}</b>.`,
      }),
    ];

    return {
      title: 'Beklenen kâr maksimizasyonu · Sezonluk stok (Eq. 4.1)',
      statement: `<p>Sezonluk bir ürünün satılan her birimi <b>b = $${bVal.html()}</b> net kâr, sezon sonunda elde kalan her birimi <b>ℓ = $${lVal.html()}</b> net zarar getiriyor. Talep X'in dağılımı yandaki tablodadır. Beklenen kârı maksimize eden stok miktarını bul.</p><p class="note">Model: H6 s.57–60, Eq. (4.1) (notlarda sembolik; bu sayısal değerler notlarda yok).</p>`,
      viz: tblStock,
      steps,
      solution: `<p>Kritik oran b/(b+ℓ) = ${fd(crit)}; s* = ${sStar} ⇒ optimum stok <b>${optS} birim</b>, maksimum beklenen kâr <b>$${fd(profits[optS])}</b>.</p>`,
      data: { scenario: 'stock', xs, ps, cdf: st.cdf, bVal, lVal, crit, sStar, optS, profits },
    };
  }

  PT.registerDrill({
    id: 'rv-egx',
    topic: '4.2',
    title: 'E[g(X)], yarışma sırası ve beklenen kâr',
    description: 'Proposition 4.1 (Σ g(x)p(x)) ile Y = g(X) dağılımını karşılaştır; yarışma soru sırası ve sezonluk stok kâr maksimizasyonu çöz.',
    options: [
      {
        key: 'scenario',
        label: 'Senaryo',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'quad', label: 'E[g(X)] iki yol' },
          { value: 'quiz', label: 'Yarışma soru sırası' },
          { value: 'stock', label: 'Sezonluk stok (Eq. 4.1)' },
        ],
      },
      { key: 'notes', label: 'Ders notu örneği (H6 s.46–48, 53–54)', type: 'checkbox', default: false },
    ],
    generate: genEgx,
    lib: { statsExact, pf },
  });

  // =========================================================================
  // 4) rv-mean-var (4.3) — E[X], E[X²], Var(X), SD(X), E[aX+b], Var(aX+b)
  // =========================================================================
  function genMeanVar(rng, opts) {
    opts = opts || {};
    const notes = !!opts.notes;
    const scOpt = opts.scenario || 'mix';
    const key = scOpt === 'mix' ? rng.pick(['dealer', 'die', 'general']) : scOpt;

    let xs, ps, a, b, title, intro, src;
    if (notes && key === 'dealer') {
      // H6 s.71–72: p(x) = 6x²/(31x!), x=1..4; E[2X-1] ve Var(-2X-3)
      xs = [1, 2, 3, 4];
      ps = [F('6/31'), F('12/31'), F('9/31'), F('4/31')];
      a = -2;
      b = -3;
      title = 'Varyans & aX+b · Oto galerisi (H6 s.71–72)';
      intro =
        'Oto galerisi örneğinde haftalık satılan araba sayısı X\'in PMF\'si p(x) = 6x<sup>2</sup>/(31x!), x = 1, 2, 3, 4 (p = 6/31, 12/31, 9/31, 4/31). E[X], E[X<sup>2</sup>], Var(X) ve doğrusal dönüşümleri bul.';
      src = 'H6 s.71–72; H7 s.11–12';
    } else if (notes && key === 'die') {
      // H6 s.67–68: Hilesiz zar
      xs = [1, 2, 3, 4, 5, 6];
      ps = xs.map(() => F('1/6'));
      a = 3;
      b = -2;
      title = 'Varyans · Hilesiz zar (H6 s.67–68)';
      intro = 'Hilesiz bir zar atıldığında üst yüze gelen sayı X ∈ {1, 2, 3, 4, 5, 6} olsun (her biri 1/6 olasılıklı).';
      src = 'H6 s.44, 67–68; H7 s.7–8 (aX+b sorusu notlarda yok)';
    } else if (notes) {
      // H6 s.51 Şekil 4.4 (ağırlık merkezi)
      xs = [-1, 0, 1, 2];
      ps = [F('0.10'), F('0.25'), F('0.30'), F('0.35')];
      a = -3;
      b = 5;
      title = 'Beklenen değer ve varyans · Şekil 4.4 (H6 s.51)';
      intro = 'Notlardaki ağırlık merkezi örneğinde (H6 s.51, Şekil 4.4) X ∈ {−1, 0, 1, 2} için p(−1) = 0.10, p(0) = 0.25, p(1) = 0.30, p(2) = 0.35 veriliyor.';
      src = 'H6 s.51, Şekil 4.4 (Var ve aX+b notlarda yok)';
    } else {
      const n = rng.pick([3, 4, 4]);
      const start = rng.pick([-1, 0, 1]);
      xs = Array.from({ length: n }, (_, i) => start + i);
      const denom = rng.pick([4, 5, 8, 10]);
      for (let tries = 0; tries < 200; tries++) {
        const parts = Array(n).fill(1);
        for (let k = 0; k < denom - n; k++) parts[rng.int(0, n - 1)]++;
        ps = parts.map((m) => F(m).div(denom));
        const stTmp = statsExact(xs, ps);
        if (stTmp.vari.gt(ZERO) && stTmp.vari.d <= 200n) break;
      }
      a = rng.pick([-4, -3, -2, 2, 3, 4]);
      b = rng.pick([-5, -3, -2, -1, 1, 2, 3, 5]);
      title = 'E[X], E[X²], Var(X) ve aX + b';
      intro = `Kesikli bir rastgele değişken <b>X</b>'in olasılık kütle fonksiyonu tabloda verilmiştir.`;
      src = null;
    }

    const st = statsExact(xs, ps);
    // Oto galerisi not örneğinde E[2X-1] ve Var(-2X-3) iki farklı dönüşüm; genel halde aynı (a, b) kullanalım ama dealer notlarında ikisini de gösterelim!
    const aE = notes && key === 'dealer' ? 2 : a;
    const bE = notes && key === 'dealer' ? -1 : b;
    const eLin = F(aE).mul(st.mu).add(bE);
    const vLin = F(a * a).mul(st.vari);
    // Bağımsız kontrol: Y = aX + b değerleri üzerinden doğrudan E[Y] ve Var(Y)
    const ysE = xs.map((x) => aE * x + bE);
    const ysV = xs.map((x) => a * x + b);
    const stYE = statsExact(ysE, ps);
    const stYV = statsExact(ysV, ps);
    if (!eLin.eq(stYE.mu)) throw new Error('E[aX+b] uyuşmazlığı');
    if (!vLin.eq(stYV.vari)) throw new Error('Var(aX+b) uyuşmazlığı');

    const sdRounded = F(st.sd.toFixed(4));
    const linEExpr = linStr(aE, bE);
    const linVExpr = linStr(a, b);

    const tbl0 = {
      type: 'matrix',
      caption: 'Verilen PMF',
      corner: 'x',
      colLabels: xs.map(String),
      rowLabels: ['p(x)'],
      cells: [ps.map(pf)],
    };
    const tblFull = {
      type: 'matrix',
      caption: 'Hesap tablosu: x·p(x) ve x²·p(x)',
      corner: 'x',
      colLabels: xs.map(String).concat(['Toplam']),
      rowLabels: ['p(x)', 'x·p(x)', 'x²·p(x)'],
      cells: [
        ps.map(pf).concat(['1']),
        xs.map((x, i) => pf(F(x).mul(ps[i]))).concat([pf(st.mu)]),
        xs.map((x, i) => pf(F(x * x).mul(ps[i]))).concat([pf(st.ex2)]),
      ],
      cls: [
        xs.map(() => '').concat(['dim']),
        xs.map(() => '').concat(['hl']),
        xs.map(() => '').concat(['hl']),
      ],
    };

    const steps = [
      numStep({
        prompt: `<b>1. ve 2. momentleri</b> hesapla: <b>E[X] = Σ x·p(x)</b> ve <b>E[X<sup>2</sup>] = Σ x<sup>2</sup>·p(x)</b>.`,
        fields: [
          { label: 'E[X]', answer: st.mu },
          { label: 'E[X²]', answer: st.ex2 },
        ],
        hint: 'E[X²] için önce her x değerinin karesini al, sonra p(x) ile çarpıp topla (Prop. 4.1).',
        explain: `E[X] = ${xs.map((x, i) => `(${x})(${pf(ps[i])})`).join(' + ')} = <b>${fd(st.mu)}</b>.<br>E[X<sup>2</sup>] = ${xs.map((x, i) => `(${x * x})(${pf(ps[i])})`).join(' + ')} = <b>${fd(st.ex2)}</b>.`,
        vizDuring: [tbl0, pmfBars(xs, ps, [], 'X\'in PMF\'si')],
        viz: [tblFull, pmfBars(xs, ps, [], `E[X] = ${pf(st.mu)}, E[X²] = ${pf(st.ex2)}`)],
      }),
      numStep({
        prompt: `Kısayol formülüyle varyansı ve standart sapmayı hesapla: <b>Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup></b> ve <b>SD(X) = √Var(X)</b>.`,
        fields: [
          { label: 'Var(X)', answer: st.vari },
          { label: 'SD(X)', answer: sdRounded, tol: 0.002 },
        ],
        hint: `E[X]'in karesini çıkarmayı unutma! SD(X) için en az 3–4 ondalık yaz.`,
        explain: `Var(X) = ${pf(st.ex2)} − (${pf(st.mu)})<sup>2</sup> = ${pf(st.ex2)} − ${pf(st.mu.mul(st.mu))} = <b>${fd(st.vari)}</b>.<br>SD(X) = √(${pf(st.vari)}) ≈ <b>${st.sd.toFixed(4)}</b>. (Tanım kontrolü: Σ(x−μ)<sup>2</sup>p(x) = ${pf(st.vari)} ✓.)`,
      }),
      numStep({
        prompt: `Doğrusal dönüşüm kurallarıyla <b>E[${linEExpr}]</b> ve <b>Var(${linVExpr})</b> değerlerini hesapla.`,
        fields: [
          { label: `E[${linEExpr}]`, answer: eLin },
          { label: `Var(${linVExpr})`, answer: vLin },
        ],
        hint: `E[aX + b] = a·E[X] + b. Varyansta b kaybolur, a'nın karesi gelir: Var(aX + b) = a²·Var(X) (her zaman ≥ 0!).`,
        explain: `E[${linEExpr}] = (${aE})(${pf(st.mu)})${sgnB(bE)} = <b>${fd(eLin)}</b>.<br>Var(${linVExpr}) = (${a})<sup>2</sup>·Var(X) = ${a * a}·(${pf(st.vari)}) = <b>${fd(vLin)}</b> (sabit ${b} kaybolur, (${a})<sup>2</sup> = +${a * a}).`,
      }),
      choiceStep(
        {
          prompt: `Y = ${linVExpr} için standart sapma <b>SD(${linVExpr})</b> hangisine eşittir?`,
          hint: 'SD(aX + b) = √(a²·Var(X)) = |a|·SD(X). Negatif işarete dikkat!',
          explain: `SD(${linVExpr}) = √Var(${linVExpr}) = √(${a * a}·Var(X)) = <b>${Math.abs(a)} · SD(X)</b> ≈ ${(Math.abs(a) * st.sd).toFixed(4)}. Sabit ${b} standart sapmayı değiştirmez ve SD asla negatif olamaz.`,
        },
        `${Math.abs(a)} · SD(X)`,
        [
          `${a * a} · SD(X)`,
          a < 0 ? `${a} · SD(X)` : `SD(X) + ${Math.abs(b)}`,
          `${Math.abs(a)} · SD(X) + ${Math.abs(b)}`,
        ]
      ),
    ];

    return {
      title,
      statement: `<p>${intro}</p>${src ? `<p class="note">Kaynak: ${src}</p>` : ''}`,
      viz: [tbl0, pmfBars(xs, ps, [], 'X\'in PMF\'si')],
      steps,
      solution: `<p><b>Özet:</b> E[X] = ${fd(st.mu)}, E[X<sup>2</sup>] = ${fd(st.ex2)}, Var(X) = ${fd(st.vari)}, SD(X) ≈ ${st.sd.toFixed(4)}, E[${linEExpr}] = ${fd(eLin)}, Var(${linVExpr}) = ${fd(vLin)}.</p>`,
      data: {
        scenario: key,
        xs,
        ps,
        mu: st.mu,
        ex2: st.ex2,
        vari: st.vari,
        sd: st.sd,
        aE,
        bE,
        a,
        b,
        eLin,
        vLin,
      },
    };
  }

  PT.registerDrill({
    id: 'rv-mean-var',
    topic: '4.3',
    title: 'E[X], E[X²], Var(X) ve aX + b dönüşümü',
    description: 'Verilen kesikli dağılımda E[X], E[X²], Var(X) = E[X²]−μ², SD(X) ile E[aX+b] ve Var(aX+b) = a²Var(X) hesapla.',
    options: [
      {
        key: 'scenario',
        label: 'Senaryo',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'dealer', label: 'Oto galerisi (H6 s.71–72)' },
          { value: 'die', label: 'Hilesiz zar (H6 s.67–68)' },
          { value: 'general', label: 'Genel tablo / Şek. 4.4' },
        ],
      },
      { key: 'notes', label: 'Ders notu örneği', type: 'checkbox', default: false },
    ],
    generate: genMeanVar,
    lib: { statsExact, pf },
  });
})();
