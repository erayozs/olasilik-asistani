/* Adım adım interaktif anlatım — 1.6 Denklemlerin tamsayı çözümleri (Stars & Bars).
   Kaynak: H1 s.88–97, s.106; H2 s.5–14, s.40; 1. Vize 2026 Güz Soru 3a–c.
   PT.registerWalk({ topic: '1.6', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = ders notu & 1. vize S3a–c değerleri birebir; başka seed = PT.rng(seed) ile yeni temiz sayılar.
   Saf kısım (hesaplar, senaryo, IE terimleri) Node'da test edilir: tests/walk-stars-bars.test.js. DOM yalnız mount() içinde. */
(function () {
  const PT = window.PT;
  const K = PT.comb;
  const C = (n, k) => K.C(n, k);
  const fmt = (x) => K.fmt(x);

  // ================================================================== saf matematik yardımcıları
  // x_1 + ... + x_r = n, x_i >= lo[i] (veya tek sayi lo), opsiyonel atMost (<= n -> slack ekle)
  function solveLower(r, n, lo, atMost) {
    const arr = Array.isArray(lo) ? lo.slice() : Array(r).fill(lo || 0);
    const sumLo = arr.reduce((a, b) => a + b, 0);
    const nRem = n - sumLo;
    const vars = atMost ? r + 1 : r;
    if (nRem < 0) return { r, n, lo: arr, sumLo, nRem, vars, ans: 0n };
    return { r, n, lo: arr, sumLo, nRem, vars, ans: C(nRem + vars - 1, vars - 1) };
  }

  // Üst sınır: x_1 + ... + x_r = n, 0 <= x_i <= c
  // Inclusion-exclusion terimleri: k = 0..floor(n/(c+1)), (-1)^k * C(r, k) * C(n - k*(c+1) + r - 1, r - 1)
  function solveUpperIE(r, n, c) {
    const terms = [];
    let total = 0n;
    const maxK = Math.min(r, Math.floor(n / (c + 1)));
    for (let k = 0; k <= maxK; k++) {
      const rem = n - k * (c + 1);
      const chooseBoxes = C(r, k);
      const ways = C(rem + r - 1, r - 1);
      const mag = chooseBoxes * ways;
      const sign = k % 2 === 0 ? 1n : -1n;
      const signed = sign * mag;
      total += signed;
      terms.push({
        k,
        sign: k % 2 === 0 ? 1 : -1,
        chooseBoxes,
        rem,
        top: rem + r - 1,
        bot: r - 1,
        ways,
        mag,
        signed,
        cum: total,
      });
    }
    const slackSum = r * c - n;
    const canComplement = slackSum >= 0 && slackSum <= c;
    const compAns = canComplement ? C(slackSum + r - 1, r - 1) : null;
    return { r, n, c, terms, ans: total, slackSum, canComplement, compAns };
  }

  // Genel aralık çözücü: lo <= x_i <= hi (hi === null ise üst sınır yok), atMost (<= n)
  function solveGeneral(r, n, lo, hi, atMost) {
    const nRem = n - r * lo;
    if (nRem < 0) return { ans: 0n, nRem, cap: hi == null ? null : hi - lo, ie: null };
    if (hi != null && hi < lo) return { ans: 0n, nRem, cap: hi - lo, ie: null };
    if (hi == null) {
      const vars = atMost ? r + 1 : r;
      return { ans: C(nRem + vars - 1, vars - 1), nRem, cap: null, vars, ie: null };
    }
    const cap = hi - lo;
    if (!atMost) {
      const ie = solveUpperIE(r, nRem, cap);
      return { ans: ie.ans, nRem, cap, vars: r, ie };
    }
    // <= n ve lo <= x_i <= hi: toplam s = 0..nRem üzerinden topla (laboratuvar için)
    let sum = 0n;
    for (let s = 0; s <= nRem; s++) sum += solveUpperIE(r, s, cap).ans;
    return { ans: sum, nRem, cap, vars: r + 1, ie: null };
  }

  // Küçük örnek çözüm listesi (en çok limit adet)
  function sampleSolutions(r, n, lo, hi, atMost, limit) {
    const out = [];
    const cur = [];
    const hiVal = hi == null ? n : hi;
    (function rec(idx, left) {
      if (out.length >= limit) return;
      if (idx === r) {
        if (atMost || left === 0) out.push(cur.slice());
        return;
      }
      const remBoxes = r - idx - 1;
      const minHere = Math.max(lo, atMost ? lo : left - remBoxes * hiVal);
      const maxHere = Math.min(hiVal, left - remBoxes * lo);
      for (let v = minHere; v <= maxHere && out.length < limit; v++) {
        cur.push(v);
        rec(idx + 1, left - v);
        cur.pop();
      }
    })(0, n);
    return out;
  }

  // Çoktan seçmeli kurucu (cycles-needed.js deseni)
  function mcq(rng, q, opts, ans, ex, why, extra) {
    const idx = rng ? rng.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ================================================================== senaryo üretimi
  // seed 0 = Ders notları (H1 s.90–96, s.106) + 1. Vize Soru 3a–c birebir
  const DEF_POS = { r: 4, n: 10, item: 'balık', group: 'balık türü', nonneg: true, note: 'H1 s.94 (4 balık türü, toplam 10 balık)' };
  const DEF_LOW = { r: 5, n: 13, k: 2, eq: 'x₁ + x₂ + x₃ + x₄ + x₅ = 13', note: '1. Vize S3b' };
  const DEF_SLACK = { r: 4, n: 20, unit: '1000 $', item: 'bin dolar', group: 'yatırım', note: 'H1 s.96 (yatırımcı: 20.000 $, 4 yatırım)' };
  const DEF_Q3 = { r: 5, n: 13, k: 2, c: 3, note: '1. Vize 2026 Güz · Soru 3' };

  const SLACK_THEMES = [
    { item: 'bin dolar', group: 'yatırım', verb: 'yatırılacak' },
    { item: 'özdeş kutu', group: 'depo', verb: 'yerleştirilecek' },
    { item: 'özdeş burs puanı', group: 'bölüm', verb: 'paylaştırılacak' },
    { item: 'özdeş tablet', group: 'sınıf', verb: 'dağıtılacak' },
  ];
  const POS_THEMES = [
    { item: 'özdeş karatahta', group: 'okul' },
    { item: 'özdeş top', group: 'kutu' },
    { item: 'özdeş kalem', group: 'öğrenci' },
    { item: 'özdeş bilet', group: 'gişe' },
  ];

  function genPosQ(rng, def) {
    if (def) {
      const n = DEF_POS.n, r = DEF_POS.r;
      const ans = C(n + r - 1, r - 1); // 286
      const posAns = C(n - 1, r - 1);  // 84
      const wrongR = C(n + r - 1, r);  // 715
      const powAns = BigInt(r) ** BigInt(n); // 1,048,576
      return Object.assign({ n, r, nonneg: true, count: ans, posAns }, mcq(
        rng,
        `Gölde <b>${r} farklı tür</b> balık var ve toplam <b>${n}</b> balık tutuluyor (bazı türlerden hiç tutulmayabilir). Kaç farklı (x₁, x₂, x₃, x₄) sonuç vektörü mümkündür? <span class="w-note">(H1 s.94)</span>`,
        [
          `C(${n + r - 1}, ${r - 1}) = ${fmt(ans)}`,
          `C(${n - 1}, ${r - 1}) = ${fmt(posAns)}`,
          `C(${n + r - 1}, ${r}) = ${fmt(wrongR)}`,
          `${r}<sup>${n}</sup> = ${fmt(powAns)}`,
        ],
        0,
        `Bazı türlerden 0 tutulabileceği için xᵢ ≥ 0 (Prop. 6.2): C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1}) = <b>${fmt(ans)}</b>.`,
        {
          1: `C(${n - 1}, ${r - 1}) = ${fmt(posAns)} her türden <b>en az 1</b> (xᵢ ≥ 1, Prop. 6.1) koşulunun cevabıdır.`,
          2: `r = ${r} kutuyu ayırmak için ${r} değil <b>r − 1 = ${r - 1}</b> çubuk gerekir.`,
          3: `${r}<sup>${n}</sup> tutulan balıkların <i>sırasını</i> sayar; burada yalnızca tür adetleri (özdeş yıldızlar) önemli.`,
        },
        { optw: 185 }
      ));
    }
    const th = rng.pick(POS_THEMES);
    const r = rng.int(3, 5);
    const nonneg = rng.chance(0.5);
    const n = rng.int(r + 2, r + 7);
    const cNon = C(n + r - 1, r - 1);
    const cPos = C(n - 1, r - 1);
    const cWrongR = nonneg ? C(n + r - 1, r) : C(n - 1, r);
    const cOff = nonneg ? C(n + r, r - 1) : C(n, r - 1);
    const ans = nonneg ? cNon : cPos;
    const condTxt = nonneg ? 'boş kalabilir (xᵢ ≥ 0)' : 'her biri <b>en az 1</b> tane almalı (xᵢ ≥ 1)';
    const formName = nonneg ? `C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1})` : `C(${n} − 1, ${r} − 1) = C(${n - 1}, ${r - 1})`;
    const other = nonneg ? `C(${n - 1}, ${r - 1}) = ${fmt(cPos)}` : `C(${n + r - 1}, ${r - 1}) = ${fmt(cNon)}`;
    const wrongRLbl = nonneg ? `C(${n + r - 1}, ${r}) = ${fmt(cWrongR)}` : `C(${n - 1}, ${r}) = ${fmt(cWrongR)}`;
    const offLbl = nonneg ? `C(${n + r}, ${r - 1}) = ${fmt(cOff)}` : `C(${n}, ${r - 1}) = ${fmt(cOff)}`;
    return Object.assign({ n, r, nonneg, count: ans, posAns: cPos, nonnegAns: cNon }, mcq(
      rng,
      `<b>${n} ${th.item}</b>, <b>${r} ${th.group}</b> arasında dağıtılacak; ${condTxt}. Kaç farklı dağıtım vardır?`,
      [`${nonneg ? `C(${n + r - 1}, ${r - 1})` : `C(${n - 1}, ${r - 1})`} = ${fmt(ans)}`, other, wrongRLbl, offLbl],
      0,
      `${nonneg ? 'Prop. 6.2 (xᵢ ≥ 0)' : 'Prop. 6.1 (xᵢ ≥ 1)'}: ${formName} = <b>${fmt(ans)}</b>.`,
      {
        1: nonneg ? 'Bu pozitif (xᵢ ≥ 1) çözüm formülü; burada 0 olabilir.' : 'Bu negatif olmayan (xᵢ ≥ 0) formülü; burada her kutu en az 1 almalı.',
        2: `Alt kısımda çubuk sayısı r − 1 = ${r - 1} olmalı, r = ${r} değil.`,
        3: `Üstteki toplam konum sayısı ${nonneg ? `n + r − 1 = ${n + r - 1}` : `n − 1 = ${n - 1}`} olmalıdır.`,
      },
      { optw: 185 }
    ));
  }

  function genQ3(rng) {
    // 1. Vize S3 benzeri: r in {4, 5}, k >= 1 alt sınır, c üst sınır:
    // Hem tümleyen kestirmesinin çalıştığı (1 <= r*c - n <= c) hem de IE'nin en az 2 taşma terimine sahip olduğu (n >= 2*(c+1)) temiz sayılar!
    for (let tries = 0; tries < 500; tries++) {
      const r = rng.pick([4, 5]);
      const c = rng.int(3, 5);
      const slack = rng.int(2, Math.min(c, 4)); // y_1+...+y_r = slack, 2 <= slack <= c
      const n = r * c - slack;
      const k = rng.int(1, Math.min(3, Math.floor((n - 2) / r)));
      if (n < 2 * (c + 1)) continue; // IE en az k=0, 1, 2 terimi açsın
      const qa = solveLower(r, n, 0, false);
      const qb = solveLower(r, n, k, false);
      const qc = solveUpperIE(r, n, c);
      if (qa.ans < 50n || qa.ans > 25000n) continue;
      if (qb.ans < 5n || qb.ans > 500n) continue;
      if (qc.ans < 5n || qc.ans > 120n) continue;
      if (!qc.canComplement || qc.compAns !== qc.ans) continue;
      return { r, n, k, c, qa, qb, qc };
    }
    return {
      r: DEF_Q3.r, n: DEF_Q3.n, k: DEF_Q3.k, c: DEF_Q3.c,
      qa: solveLower(5, 13, 0, false),
      qb: solveLower(5, 13, 2, false),
      qc: solveUpperIE(5, 13, 3),
    };
  }

  function genSlack(rng) {
    const th = rng.pick(SLACK_THEMES);
    const r = rng.int(3, 5);
    const n = rng.int(8, 16);
    const eq = solveLower(r, n, 0, false);
    const leq = solveLower(r, n, 0, true);
    return { r, n, item: th.item, group: th.group, verb: th.verb, eq, leq };
  }

  function genQuiz(rng, def) {
    // 5 tuzak sorusu (her seed'de taze, seed 0'da sabit ders notu/vize değerleri)
    const p1 = def ? { r: 4, n: 8 } : { r: rng.int(3, 5), n: rng.int(7, 11) };
    const c1Pos = C(p1.n - 1, p1.r - 1);
    const c1Non = C(p1.n + p1.r - 1, p1.r - 1);
    const c1Wr = C(p1.n - 1, p1.r);
    const c1Up = C(p1.n, p1.r - 1);

    const p2 = def ? { r: 5, n: 13, k: 2 } : (() => {
      const r = rng.int(3, 5), k = rng.int(2, 3), rem = rng.int(2, 5);
      return { r, n: r * k + rem, k };
    })();
    const rem2 = p2.n - p2.r * p2.k;
    const ans2 = C(rem2 + p2.r - 1, p2.r - 1);
    const forgetAll2 = C(p2.n + p2.r - 1, p2.r - 1);
    const onlyOneK2 = C(p2.n - p2.k + p2.r - 1, p2.r - 1);
    const posWrong2 = C(rem2 - 1, p2.r - 1);
    const altWrong2 = posWrong2 > 0n && posWrong2 !== ans2 ? `C(${rem2 - 1}, ${p2.r - 1}) = ${fmt(posWrong2)}` : `C(${rem2 + p2.r - 1}, ${p2.r}) = ${fmt(C(rem2 + p2.r - 1, p2.r))}`;
    const altWhy2 = posWrong2 > 0n && posWrong2 !== ans2
      ? `yᵢ = xᵢ − ${p2.k} dönüşümünden sonra yᵢ ≥ 0 olur (pozitif değil!). Bu yüzden Prop. 6.2 kullan: C(${rem2 + p2.r - 1}, ${p2.r - 1}).`
      : `Alt kısımda r − 1 = ${p2.r - 1} olmalı, r = ${p2.r} değil.`;

    const p3 = def ? { r: 4, n: 20 } : { r: rng.int(3, 5), n: rng.int(9, 15) };
    const ans3 = C(p3.n + p3.r, p3.r);
    const noSlack3 = C(p3.n + p3.r - 1, p3.r - 1);
    const wrongBot3 = C(p3.n + p3.r, p3.r - 1);
    const wrongTop3 = C(p3.n + p3.r - 1, p3.r);

    const p4 = def ? { r: 5, n: 13, c: 3 } : (() => {
      const r = rng.int(4, 5), c = rng.int(3, 5), n = r * c - rng.int(2, 3);
      return { r, n, c };
    })();

    const p5 = def ? { r: 4, n: 8 } : { r: rng.int(3, 4), n: rng.int(5, 7) };
    const idAns = C(p5.n + p5.r - 1, p5.r - 1);
    const distAns = BigInt(p5.r) ** BigInt(p5.n);

    return [
      mcq(
        rng,
        `<b>Tuzak 1 · Pozitif vs negatif olmayan:</b> x₁ + … + x<sub>${p1.r}</sub> = ${p1.n} denkleminin <b>pozitif</b> (xᵢ ≥ 1) tamsayı çözüm sayısı kaçtır?`,
        [
          `C(${p1.n - 1}, ${p1.r - 1}) = ${fmt(c1Pos)}`,
          `C(${p1.n + p1.r - 1}, ${p1.r - 1}) = ${fmt(c1Non)}`,
          `C(${p1.n - 1}, ${p1.r}) = ${fmt(c1Wr)}`,
          `C(${p1.n}, ${p1.r - 1}) = ${fmt(c1Up)}`,
        ],
        0,
        `Pozitif çözümlerde (Prop. 6.1) ${p1.n} sıfır arasındaki ${p1.n - 1} boşluktan ${p1.r - 1} tane seçilir: C(${p1.n - 1}, ${p1.r - 1}) = <b>${fmt(c1Pos)}</b>.`,
        {
          1: `C(${p1.n + p1.r - 1}, ${p1.r - 1}) = ${fmt(c1Non)} <b>negatif olmayan</b> (xᵢ ≥ 0) çözümlerin sayısıdır.`,
          2: `r = ${p1.r} kutu için r − 1 = ${p1.r - 1} bölücü gerekir, ${p1.r} değil.`,
          3: `n tane sıfırın arasında n değil <b>n − 1 = ${p1.n - 1}</b> iç boşluk vardır.`,
        },
        { optw: 195 }
      ),
      mcq(
        rng,
        `<b>Tuzak 2 · Alt sınır kaydırma:</b> x₁ + … + x<sub>${p2.r}</sub> = ${p2.n} ve her i için <b>xᵢ ≥ ${p2.k}</b>. Kaç tamsayı çözüm vardır?`,
        [
          `C(${rem2 + p2.r - 1}, ${p2.r - 1}) = ${fmt(ans2)}`,
          `C(${p2.n + p2.r - 1}, ${p2.r - 1}) = ${fmt(forgetAll2)}`,
          `C(${p2.n - p2.k + p2.r - 1}, ${p2.r - 1}) = ${fmt(onlyOneK2)}`,
          altWrong2,
        ],
        0,
        `Her değişkenden ${p2.k} düşeriz: Σyᵢ = ${p2.n} − ${p2.r}·${p2.k} = ${rem2}, yᵢ ≥ 0 ⇒ C(${rem2} + ${p2.r} − 1, ${p2.r} − 1) = <b>${fmt(ans2)}</b>.`,
        {
          1: `Alt sınırları hiç düşmemişsin! ${p2.r} değişkenin her birinden ${p2.k} çıkarıp n'yi ${p2.n} − ${p2.r * p2.k} = ${rem2} yapmalısın.`,
          2: `Yalnız bir kez ${p2.k} düşmüşsün. Toplam ${p2.r} değişken var: ${p2.r} × ${p2.k} = ${p2.r * p2.k} düşülür!`,
          3: altWhy2,
        },
        { optw: 195 }
      ),
      mcq(
        rng,
        `<b>Tuzak 3 · "≤ n" eşitsizliği (slack):</b> x₁ + … + x<sub>${p3.r}</sub> <b>≤ ${p3.n}</b>, xᵢ ≥ 0 eşitsizliğinin kaç tamsayı çözümü vardır?`,
        [
          `C(${p3.n + p3.r}, ${p3.r}) = ${fmt(ans3)}`,
          `C(${p3.n + p3.r - 1}, ${p3.r - 1}) = ${fmt(noSlack3)}`,
          `C(${p3.n + p3.r}, ${p3.r - 1}) = ${fmt(wrongBot3)}`,
          `C(${p3.n + p3.r - 1}, ${p3.r}) = ${fmt(wrongTop3)}`,
        ],
        0,
        `Artık (slack) değişkeni x<sub>${p3.r + 1}</sub> ≥ 0 eklenince denklem ${p3.r + 1} değişkenli eşitlik olur: C(${p3.n} + ${p3.r + 1} − 1, ${p3.r + 1} − 1) = C(${p3.n + p3.r}, ${p3.r}) = <b>${fmt(ans3)}</b>.`,
        {
          1: `Bu yalnızca “= ${p3.n}” eşitliğinin çözüm sayısıdır; slack değişkeni eklemedin.`,
          2: `Değişken sayısı ${p3.r + 1}'e çıkınca alt kısım da (${p3.r + 1}) − 1 = <b>${p3.r}</b> olur!`,
          3: `Üst kısım da n + (r + 1) − 1 = <b>${p3.n + p3.r}</b> olur.`,
        },
        { optw: 195 }
      ),
      mcq(
        rng,
        `<b>Tuzak 4 · Üst sınırda taşma eşiği:</b> x₁ + … + x<sub>${p4.r}</sub> = ${p4.n} denkleminde <b>0 ≤ xᵢ ≤ ${p4.c}</b> kısıtını inclusion–exclusion ile çözerken “i. kutu kısıtı bozuyor (Aᵢ)” olayı hangisidir?`,
        [
          `xᵢ ≥ ${p4.c + 1} (toplamdan ${p4.c + 1} düşülür)`,
          `xᵢ ≥ ${p4.c} (toplamdan ${p4.c} düşülür)`,
          `xᵢ = ${p4.c} (yalnız ${p4.c} olanlar çıkarılır)`,
          `xᵢ ≤ ${p4.c - 1} (toplamdan ${p4.c - 1} düşülür)`,
        ],
        0,
        `xᵢ ≤ ${p4.c} kısıtının tümleyeni <b>xᵢ ≥ ${p4.c + 1}</b>'dir. Bu yüzden bir kutu taştığında toplamdan ${p4.c} değil <b>${p4.c + 1}</b> düşülür!`,
        {
          1: `xᵢ = ${p4.c} geçerli bir çözümdür! Kısıtı bozan değerler xᵢ > ${p4.c}, yani <b>xᵢ ≥ ${p4.c + 1}</b>'dir.`,
          2: `xᵢ = ${p4.c} geçerlidir; bozanlar ${p4.c + 1}, ${p4.c + 2}, … değerleridir.`,
          3: `xᵢ ≤ ${p4.c - 1} kısıtın içindedir, bozulma olayı değildir.`,
        },
        { optw: 220 }
      ),
      mcq(
        rng,
        `<b>Tuzak 5 · Özdeş mi, farklı mı?:</b> <b>${p5.n} özdeş</b> nesneyi ${p5.r} farklı kutuya (boş kalabilir) dağıtmakla, <b>${p5.n} farklı</b> nesneyi ${p5.r} farklı kutuya dağıtmak arasındaki fark nedir?`,
        [
          `Özdeş: C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)} · Farklı: ${p5.r}<sup>${p5.n}</sup> = ${fmt(distAns)}`,
          `İkisi de C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)}`,
          `Özdeş: ${p5.r}<sup>${p5.n}</sup> = ${fmt(distAns)} · Farklı: C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)}`,
          `Özdeş: C(${p5.n - 1}, ${p5.r - 1}) = ${fmt(C(p5.n - 1, p5.r - 1))} · Farklı: ${p5.n}!`,
        ],
        0,
        `Stars & bars yalnızca <b>özdeş</b> nesnelerde kutu adetlerini (x₁,…,x<sub>${p5.r}</sub>) sayar: C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)}. Nesneler <b>farklıysa</b> her nesne ${p5.r} kutudan birine gider: ${p5.r}<sup>${p5.n}</sup> = ${fmt(distAns)}.`,
        {
          1: `Nesneler farklıysa hangi nesnenin hangi kutuda olduğu da önemlidir — sayı çok daha büyüktür (${fmt(distAns)}).`,
          2: `Ters olmuş! Özdeş nesneler yıldız-çubuk (C), farklı nesneler çarpım ilkesi (${p5.r}<sup>${p5.n}</sup>).`,
          3: `Boş kutuya izin var (xᵢ ≥ 0), ayrıca farklı nesneler kutu seçerken ${p5.r}<sup>${p5.n}</sup> kullanılır.`,
        },
        { optw: 240 }
      ),
    ];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    const posQ = genPosQ(rs, def);
    const q3 = def
      ? {
          r: DEF_Q3.r, n: DEF_Q3.n, k: DEF_Q3.k, c: DEF_Q3.c,
          qa: solveLower(5, 13, 0, false),
          qb: solveLower(5, 13, 2, false),
          qc: solveUpperIE(5, 13, 3),
        }
      : genQ3(r);
    const slack = def
      ? Object.assign({}, DEF_SLACK, { eq: solveLower(4, 20, 0, false), leq: solveLower(4, 20, 0, true), verb: 'yatırılacak' })
      : genSlack(r);
    const quiz = genQuiz(rs, def);
    return { seed, def, posQ, q3, slack, quiz };
  }

  // ================================================================== CSS (kapsamlı, .sb- önekli, açık/koyu tema uyumlu)
  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('pt-walk-sb-css')) return;
    const st = document.createElement('style');
    st.id = 'pt-walk-sb-css';
    st.textContent = `
      .sb-track { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; align-items:center; padding:12px 8px; background:var(--bg); border:1px solid var(--line); border-radius:10px; user-select:none; touch-action:none; }
      .sb-slot { width:34px; height:42px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:700; cursor:pointer; border:1.5px solid var(--line); background:var(--card); transition:transform .12s, border-color .12s, background .12s; position:relative; }
      .sb-slot.star { color:var(--c-acc); }
      .sb-slot.bar { background:var(--c-conf); color:#fff; border-color:var(--c-conf); width:26px; font-family:var(--mono); cursor:grab; }
      .sb-slot.bar.sel { outline:3px solid var(--c-acc); outline-offset:2px; transform:scale(1.08); }
      .sb-slot.drop { border-color:var(--c-conf); border-style:dashed; background:var(--acc-soft); }
      .sb-slot.ghost { opacity:.45; border-style:dashed; }
      .sb-boxes { display:grid; grid-template-columns:repeat(auto-fit, minmax(84px, 1fr)); gap:8px; margin-top:12px; }
      .sb-box { border:1.5px solid var(--line); border-radius:10px; padding:8px 6px; text-align:center; background:var(--bg); transition:border-color .2s, background .2s; }
      .sb-box.zero { border-style:dashed; border-color:var(--muted); opacity:.82; }
      .sb-box.slack { border-color:var(--c-var); background:var(--good-soft); }
      .sb-box.over { border-color:var(--bad); background:var(--bad-soft); }
      .sb-box .sb-blab { font:600 12px var(--mono); color:var(--muted); }
      .sb-box .sb-bval { font:750 20px var(--mono); color:var(--ink); line-height:1.2; }
      .sb-box .sb-bstars { min-height:22px; font-size:15px; letter-spacing:1px; color:var(--c-acc); word-break:break-all; }
      .sb-tray { display:flex; flex-wrap:wrap; gap:3px; justify-content:center; margin-top:4px; min-height:24px; }
      .sb-cell { width:18px; height:18px; border-radius:4px; border:1.5px solid var(--line); display:inline-flex; align-items:center; justify-content:center; font-size:12px; transition:all .25s; }
      .sb-cell.req { border-color:var(--c-conf); border-style:dashed; background:var(--acc-soft); color:var(--c-conf); font-weight:700; }
      .sb-cell.locked { border-color:var(--c-conf); background:var(--c-conf); color:#fff; font-weight:700; }
      .sb-cell.free { border-color:var(--c-acc); background:var(--warn-soft); color:var(--c-acc); font-weight:700; }
      .sb-cell.empty { border-color:var(--c-var); border-style:dashed; background:var(--good-soft); color:var(--c-var); font-weight:700; }
      .sb-gaps { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:2px; padding:12px 6px; background:var(--bg); border:1px solid var(--line); border-radius:10px; }
      .sb-z { width:26px; height:32px; display:inline-flex; align-items:center; justify-content:center; font:700 17px var(--mono); color:var(--ink); border-radius:6px; background:var(--card); border:1px solid var(--line); }
      .sb-z.phantom { border-style:dashed; color:var(--c-var); background:var(--good-soft); }
      .sb-gap { width:22px; height:32px; border:1.5px dashed var(--line); border-radius:6px; background:transparent; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; font:700 16px var(--mono); color:var(--muted); padding:0; }
      .sb-gap:hover { border-color:var(--c-conf); }
      .sb-gap.on { background:var(--c-conf); color:#fff; border-color:var(--c-conf); border-style:solid; }
      .sb-ie-pills { display:flex; flex-wrap:wrap; gap:6px; margin:8px 0; }
      .sb-ie-pill { border:1px solid var(--line); background:var(--bg); color:var(--ink); border-radius:8px; padding:5px 10px; font:600 12.5px var(--mono); cursor:pointer; }
      .sb-ie-pill.on { border-color:var(--acc); background:var(--acc-soft); color:var(--acc); }
      .sb-ie-pill.pos { border-left:3px solid var(--good); }
      .sb-ie-pill.neg { border-left:3px solid var(--bad); }
      .sb-eq { font:650 15px var(--mono); text-align:center; padding:8px 10px; border-radius:8px; background:var(--code); margin:8px 0; overflow-x:auto; }
      .sb-samples { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
      .sb-samples code { font:12.5px var(--mono); padding:3px 7px; border-radius:6px; background:var(--code); }
      @media (max-width:440px) { .sb-slot { width:28px; height:36px; font-size:17px; } .sb-slot.bar { width:22px; } }
    `;
    document.head.appendChild(st);
  }

  // ================================================================== DOM yardımcıları
  const STEPS = [
    { t: 'Yıldız & Çubuk' },
    { t: 'Pozitif vs ≥ 0', sc: true },
    { t: 'Alt sınır (xᵢ ≥ k)', sc: true },
    { t: '≤ n ve Slack', sc: true },
    { t: 'Üst sınır · Yol 1', sc: true },
    { t: 'Üst sınır · Yol 2 (IE)', sc: true },
    { t: 'Sıra sende (S3)', sc: true },
    { t: 'Laboratuvar' },
    { t: 'Özet ve tuzaklar', sc: true },
  ];
  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;
  const sub = (i) => `<sub>${i}</sub>`;
  const eqVars = (r, name) => Array.from({ length: r }, (_, i) => `${name || 'x'}${sub(i + 1)}`).join(' + ');

  // Tam sayı giriş kontrolü (PT.Frac.parse destekli, binlik virgül/boşluk temiz)
  function parseIntInput(v) {
    const f = PT.Frac.parse(v);
    if (!f || !f.isInt()) return null;
    return f.n;
  }

  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="?" aria-label="cevap">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Kontrol</button><button class="btn ghost sm">Göster</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ans = BigInt(sp.ans);
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const x = parseIntInput(inp.value);
      if (x === null) { fb.className = 'w-fb bad'; fb.innerHTML = 'Bir tam sayı yaz (ör. 35 veya 2,380).'; return; }
      if (x === ans) { ok('✓ ' + (sp.ok || 'Doğru!')); return; }
      const tr = (sp.traps || []).find((t) => t[0](x));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Henüz değil, tekrar dene.');
    };
    bs[0].onclick = check;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    bs[1].onclick = () => { inp.value = fmt(ans); ok('→ ' + sp.sol); };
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

  // ================================================================== ADIMLAR

  /* ---------------- 1 · Yıldız & Çubuk (canlı tıklama + sürükleme) */
  function s1(el) {
    let n = 6, r = 3;
    // bars: n + r - 1 yuva içindeki r - 1 çubuk indeksi (sıralı)
    let bars = [2, 5];
    let selectedBar = null; // tıklayarak yer değiştirme için
    let dragBar = null;     // sürükleme için

    el.innerHTML = `${kick('Sezgi · Yıldız ve Çubuk (Stars & Bars)')}<h2>Neden C(n + r − 1, r − 1)?</h2>
    <p>Elinde <b>n özdeş yıldız</b> (<span class="w-acc">★</span>) ve <b>r farklı kutu</b> var (x₁ + … + x<sub>r</sub> = n, xᵢ ≥ 0).
    Tek tek durum saymak yerine şu hileyi yap: yıldızları yan yana diz, aralarına <b>r − 1 tane çubuk</b> (<span class="w-conf">|</span>) koy!</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Yıldız sayısı <b class="w-acc">n = <span id="vn1">6</span></b><input type="range" id="rn1" min="2" max="10" value="6" aria-label="yıldız sayısı"></div>
        <div>Kutu sayısı <b class="w-conf">r = <span id="vr1">3</span></b> <span class="w-note">(r − 1 = <span id="vb1">2</span> çubuk)</span><input type="range" id="rr1" min="2" max="5" value="3" aria-label="kutu sayısı"></div>
      </div>
      <p class="w-note" style="margin:6px 0">Bir <b class="w-conf">|</b> çubuğuna <b>tıkla</b> (veya <b>sürükle</b>), sonra başka bir yuvaya bırak — alttaki (x₁, …, x<sub>r</sub>) çözümü anında değişir.</p>
      <div class="sb-track" id="trk1"></div>
      <div class="sb-boxes" id="bxs1"></div>
      <div class="sb-eq" id="eq1"></div>
      <div class="w-row" style="justify-content:space-between;margin-top:8px">
        <div class="w-row">
          <button class="btn ghost sm" id="rnd1">🎲 Rastgele dizilim</button>
          <button class="btn ghost sm" id="z1">Boş kutulu örnek (0)</button>
        </div>
        <span id="tot1" class="w-note"></span>
      </div>
    </div>
    <div class="w-callout"><b>Tek formülün sırrı:</b> Toplam <b>n + (r − 1)</b> yuva var. Bu yuvalardan hangilerine <b>r − 1</b> çubuk koyacağını seçtiğin an, kalan tüm yuvalar otomatik ★ olur ve tek bir (x₁, …, x<sub>r</sub>) çözümü doğar. Bu yüzden çözüm sayısı tam olarak <b>C(n + r − 1, r − 1)</b> = C(n + r − 1, n)'dir.</div>`;

    const resetBars = (mode) => {
      const len = n + r - 1;
      selectedBar = null;
      if (mode === 'zero') {
        bars = Array.from({ length: r - 1 }, (_, i) => Math.min(len - (r - 1 - i), i === 0 ? 1 : i === 1 ? 2 : 2 + i));
        return;
      }
      if (mode === 'rand') {
        const idx = Array.from({ length: len }, (_, i) => i);
        const rng = PT.rng(PT.newSeed());
        bars = rng.shuffle(idx).slice(0, r - 1).sort((a, b) => a - b);
        return;
      }
      // Dengeli başlangıç
      bars = Array.from({ length: r - 1 }, (_, i) => Math.round(((i + 1) * len) / r));
      // Çakışma engelle
      for (let i = 1; i < bars.length; i++) if (bars[i] <= bars[i - 1]) bars[i] = bars[i - 1] + 1;
      for (let i = bars.length - 1; i >= 0; i--) if (bars[i] >= len - (bars.length - 1 - i)) bars[i] = len - 1 - (bars.length - 1 - i);
    };

    const countsFromBars = () => {
      const len = n + r - 1;
      const out = [];
      let prev = -1;
      for (const b of bars) { out.push(b - prev - 1); prev = b; }
      out.push(len - prev - 1);
      return out;
    };

    const moveBarTo = (barPos, targetIdx) => {
      if (barPos === targetIdx || bars.includes(targetIdx)) return false;
      bars = bars.map((b) => (b === barPos ? targetIdx : b)).sort((a, b) => a - b);
      selectedBar = null;
      return true;
    };

    function render() {
      const len = n + r - 1;
      $(el, '#vn1').textContent = n;
      $(el, '#vr1').textContent = r;
      $(el, '#vb1').textContent = r - 1;
      const barSet = new Set(bars);
      const trk = $(el, '#trk1');
      trk.innerHTML = Array.from({ length: len }, (_, i) => {
        const isBar = barSet.has(i);
        const cls = isBar
          ? `sb-slot bar${selectedBar === i ? ' sel' : ''}`
          : `sb-slot star${selectedBar !== null ? ' drop' : ''}`;
        return `<button type="button" class="${cls}" data-i="${i}" aria-label="${isBar ? 'Çubuk' : 'Yıldız'} konum ${i + 1}">${isBar ? '|' : '★'}</button>`;
      }).join('');

      const xs = countsFromBars();
      $(el, '#bxs1').innerHTML = xs.map((v, i) => `
        <div class="sb-box${v === 0 ? ' zero' : ''}">
          <div class="sb-blab">x${sub(i + 1)}</div>
          <div class="sb-bval">${v}</div>
          <div class="sb-bstars">${v ? '★'.repeat(v) : '<span class="w-note">boş</span>'}</div>
        </div>`).join('');

      $(el, '#eq1').innerHTML = `(${xs.join(', ')}) &nbsp;⇒&nbsp; ${xs.join(' + ')} = <b>${n}</b>${xs.includes(0) ? ' &nbsp;<span class="w-note">(iki çubuk yan yana / uçta ⇒ 0 alan kutu!)</span>' : ''}`;
      const tot = C(n + r - 1, r - 1);
      $(el, '#tot1').innerHTML = `Toplam <b>${len}</b> yuvadan <b>${r - 1}</b> çubuk seçimi: <b>C(${len}, ${r - 1}) = ${fmt(tot)}</b> çözüm`;

      // Tıklama ve pointer drag bağla
      trk.querySelectorAll('.sb-slot').forEach((btn) => {
        const idx = +btn.dataset.i;
        btn.addEventListener('click', () => {
          if (barSet.has(idx)) {
            selectedBar = selectedBar === idx ? null : idx;
            render();
          } else if (selectedBar !== null) {
            if (moveBarTo(selectedBar, idx)) render();
          } else {
            // Yıldız tıklandıysa en yakın çubuğu oraya taşı (hızlı kullanım)
            let nearest = bars[0], best = Math.abs(bars[0] - idx);
            bars.forEach((b) => { if (Math.abs(b - idx) < best) { best = Math.abs(b - idx); nearest = b; } });
            if (moveBarTo(nearest, idx)) render();
          }
        });
        btn.addEventListener('pointerdown', (ev) => {
          if (!barSet.has(idx)) return;
          dragBar = idx;
          try { btn.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
        });
        btn.addEventListener('pointermove', (ev) => {
          if (dragBar === null) return;
          const under = document.elementFromPoint(ev.clientX, ev.clientY);
          const slotEl = under && under.closest && under.closest('.sb-slot');
          if (!slotEl || !trk.contains(slotEl)) return;
          const ti = +slotEl.dataset.i;
          if (!bars.includes(ti)) {
            if (moveBarTo(dragBar, ti)) { dragBar = ti; render(); }
          }
        });
        btn.addEventListener('pointerup', () => { dragBar = null; });
        btn.addEventListener('pointercancel', () => { dragBar = null; });
      });
    }

    $(el, '#rn1').oninput = () => { n = +$(el, '#rn1').value; resetBars(); render(); };
    $(el, '#rr1').oninput = () => { r = +$(el, '#rr1').value; resetBars(); render(); };
    $(el, '#rnd1').onclick = () => { resetBars('rand'); render(); };
    $(el, '#z1').onclick = () => { resetBars('zero'); render(); };
    render();
  }

  /* ---------------- 2 · Pozitif (Prop 6.1) vs Negatif Olmayan (Prop 6.2) */
  function s2(el, sc) {
    let mode = 'pos'; // 'pos' | 'nonneg'
    const n0 = 8, r0 = 3;
    let dots = [1, 5]; // 0.0000.000 => (1, 4, 3) (H1 s.90 birebir!)

    el.innerHTML = `${kick('İki temel formül · Prop. 6.1 ve Prop. 6.2')}<h2>xᵢ ≥ 1 ile xᵢ ≥ 0 arasındaki tek fark</h2>
    <p>Ders notunda (H1 s.90) Ross önce <b>pozitif</b> çözümleri (xᵢ ≥ 1) anlatır: n tane <code>0</code> yan yana dizilir, aralarındaki <b>n − 1 iç boşluktan</b> r − 1 tanesine nokta (bölücü) konur. İki nokta aynı boşluğa ya da uçlara konamadığından her parça en az 1 alır.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="m2seg"><button data-m="pos" class="on">Pozitif (xᵢ ≥ 1 · Prop 6.1)</button><button data-m="nonneg">Negatif olmayan (xᵢ ≥ 0 · Prop 6.2)</button></span>
        <span class="w-note">n = 8, r = 3 (H1 s.90)</span>
      </div>
      <p class="w-note" id="desc2" style="margin:6px 0"></p>
      <div class="sb-gaps" id="gaps2"></div>
      <div class="sb-eq" id="eq2"></div>
    </div>
    <p>Formülün parçalarına tıkla, iki formülü yan yana gör:</p>
    <div class="w-box">
      <div class="w-formula" style="font-size:19px">
        <span class="w-part w-conf" data-p="pos">C(n − 1, r − 1)</span>
        &nbsp;&nbsp;vs&nbsp;&nbsp;
        <span class="w-part w-var" data-p="shift">yᵢ = xᵢ + 1</span>
        &nbsp;⇒&nbsp;
        <span class="w-part w-acc" data-p="non">C(n + r − 1, r − 1)</span>
      </div>
      <div class="w-cards">
        <div class="w-card" data-p="pos" style="--c:var(--c-conf)"><div class="w-conf">Prop. 6.1 · Pozitif (xᵢ ≥ 1)</div><p class="w-note">n sıfır arasında n − 1 iç boşluk var; r − 1 boşluk seçilir. n &lt; r ise 0 çözüm.</p></div>
        <div class="w-card" data-p="shift" style="--c:var(--c-var)"><div class="w-var">Dönüşüm · yᵢ = xᵢ + 1</div><p class="w-note">Her xᵢ ≥ 0 için yᵢ = xᵢ + 1 ≥ 1 olur. Toplam n + r'ye çıkar (r tane hayalet sıfır eklenir).</p></div>
        <div class="w-card" data-p="non" style="--c:var(--c-acc)"><div class="w-acc">Prop. 6.2 · Negatif olmayan (xᵢ ≥ 0)</div><p class="w-note">y₁+…+y<sub>r</sub> = n + r'nin pozitif çözümleri: C((n + r) − 1, r − 1) = C(n + r − 1, r − 1).</p></div>
      </div>
    </div>
    <div id="mcq2"></div>`;

    const draw = () => {
      const totalZeros = mode === 'pos' ? n0 : n0 + r0; // 8 veya 11
      const maxGap = totalZeros - 1;
      dots = dots.map((g) => Math.min(maxGap, Math.max(1, g))).sort((a, b) => a - b);
      if (dots[0] === dots[1]) dots = [1, Math.min(maxGap, 2)];

      $(el, '#desc2').innerHTML = mode === 'pos'
        ? `<b>8 sıfır</b> arasında <b>7 iç boşluk</b> var. <b>2</b> boşluğa tıkla → seçili olanlar (<code>·</code>) sıfırları 3 pozitif parçaya böler.`
        : `<code>yᵢ = xᵢ + 1</code> ile her kutuya 1 <b class="w-var">hayalet sıfır</b> ekledik: artık <b>8 + 3 = 11 sıfır</b>, <b>10 iç boşluk</b> var! Her parçadan 1 hayalet sıfır çıkınca xᵢ ≥ 0 elde edilir.`;

      let html = '';
      for (let i = 1; i <= totalZeros; i++) {
        // Her parçanın sonundaki sıfırı (nonneg modda) hayalet gösterelim
        const isEndOfPart = (mode === 'nonneg') && (i === dots[0] || i === dots[1] || i === totalZeros);
        html += `<span class="sb-z${isEndOfPart ? ' phantom' : ''}" title="${isEndOfPart ? 'Hayalet (+1) sıfır' : 'Gerçek sıfır'}">0</span>`;
        if (i < totalZeros) {
          const on = dots.includes(i);
          html += `<button type="button" class="sb-gap${on ? ' on' : ''}" data-g="${i}" aria-label="Boşluk ${i}">${on ? '·' : ''}</button>`;
        }
      }
      $(el, '#gaps2').innerHTML = html;

      const y = [dots[0], dots[1] - dots[0], totalZeros - dots[1]];
      if (mode === 'pos') {
        $(el, '#eq2').innerHTML = `<code>${'0'.repeat(y[0])}.${'0'.repeat(y[1])}.${'0'.repeat(y[2])}</code> &nbsp;⇒&nbsp; (x₁, x₂, x₃) = <b>(${y.join(', ')})</b> &nbsp;·&nbsp; Toplam: C(7, 2) = <b>21</b>`;
      } else {
        const x = y.map((v) => v - 1);
        $(el, '#eq2').innerHTML = `y = (${y.join(', ')}) → <b>x = y − 1 = (${x.join(', ')})</b> &nbsp;·&nbsp; ${x.join(' + ')} = 8 &nbsp;·&nbsp; Toplam: C(10, 2) = <b>45</b>`;
      }

      $(el, '#gaps2').querySelectorAll('.sb-gap').forEach((b) => {
        b.onclick = () => {
          const g = +b.dataset.g;
          if (dots.includes(g)) return;
          // En yakın noktayı bu boşluğa taşı
          const d0 = Math.abs(dots[0] - g), d1 = Math.abs(dots[1] - g);
          if (d0 <= d1) dots[0] = g; else dots[1] = g;
          dots.sort((a, b2) => a - b2);
          draw();
        };
      });
    };

    $(el, '#m2seg').querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m;
        $(el, '#m2seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
        dots = mode === 'pos' ? [1, 5] : [1, 6]; // nonneg'de x1=0 görünmesi için güzel başlangıç!
        draw();
      };
    });
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    draw();
    mountMcq($(el, '#mcq2'), sc.posQ);
  }

  /* ---------------- 3 · Alt Sınır Dönüşümü (x_i >= k -> y_i = x_i - k animasyonu) */
  function s3(el, sc) {
    const Q = sc.q3;
    const { r, n, k, qb } = Q;
    const pre = r * k;
    const rem = n - pre;
    let phase = 0; // 0: başlangıç, 1: ön dağıtım (k yıldız kilitlenir), 2: y_i >= 0 serbest dağıtım
    let timer = null;

    el.innerHTML = `${kick(sc.def ? 'Alt sınır dönüşümü · 1. Vize S3b' : 'Alt sınır dönüşümü · Yeni sayılar')}<h2>Önce zorunlu payları dağıt: yᵢ = xᵢ − ${k}</h2>
    <p>Denklem: <b>${eqVars(r)} = ${n}</b>, her kutu için <b>xᵢ ≥ ${k}</b>. Her kutunun en az ${k} yıldız alması garanti edilmeli. O zaman formül ezberleme — <b>önce her kutuya ${k}'şer yıldızı peşin ver!</b></p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <span class="w-seg" id="ph3">
          <button data-p="0" class="on">1. Başlangıç</button>
          <button data-p="1">2. Peşin dağıt (−${pre})</button>
          <button data-p="2">3. Kalanı çöz (yᵢ ≥ 0)</button>
        </span>
        <button class="btn primary sm" id="play3">▶ Animasyonu oynat</button>
      </div>
      <div class="sb-eq" id="st3" style="margin-top:10px"></div>
      <div id="pool3" style="text-align:center;margin:8px 0;min-height:26px"></div>
      <div class="sb-boxes" id="bxs3"></div>
      <p class="w-note" id="cap3" style="margin:8px 0 0"></p>
    </div>
    <details><summary>Farklı alt sınırlar olursa (x₁ ≥ a₁, x₂ ≥ a₂, …)? <span class="w-note">(genelleme)</span></summary>
      <p>Aynı fikir! Her kutuya kendi zorunlu payını (aᵢ) peşin ver, toplamdan <b>Σaᵢ</b> düş: yᵢ = xᵢ − aᵢ ≥ 0 ve Σyᵢ = n − Σaᵢ ⇒ <b>C(n − Σaᵢ + r − 1, r − 1)</b>. Örnek: x₁+x₂+x₃ = 10, x₁ ≥ 2, x₂ ≥ 1, x₃ ≥ 0 ⇒ Σyᵢ = 10 − 3 = 7 ⇒ C(9, 2) = <b>36</b>.</p>
    </details>
    ${qslots(3)}<div id="done3"></div>`;

    // Örnek bir serbest dağıtım (phase 2 görseli için)
    const freeDist = Array(r).fill(0);
    for (let i = 0; i < rem; i++) freeDist[i % r]++;

    const drawPhase = () => {
      $(el, '#ph3').querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.p === phase));
      if (phase === 0) {
        $(el, '#st3').innerHTML = `${eqVars(r)} = <b>${n}</b> &nbsp; (xᵢ ≥ ${k})`;
        $(el, '#pool3').innerHTML = `Havuzda <b>${n}</b> yıldız: <span style="color:var(--c-acc);letter-spacing:1px">${'★'.repeat(n)}</span>`;
        $(el, '#cap3').innerHTML = `Her kutunun tabanında <b>${k}</b> zorunlu koltuk var (kesikli mavi). Henüz hiç yıldız dağıtılmadı.`;
      } else if (phase === 1) {
        $(el, '#st3').innerHTML = `${Array.from({ length: r }, (_, i) => `(x${sub(i + 1)} − ${k})`).join(' + ')} = ${n} − <b>${pre}</b> = <b>${rem}</b>`;
        $(el, '#pool3').innerHTML = `Peşin dağıtılan: <b class="w-conf">${r} × ${k} = ${pre}</b> · Havuzda kalan serbest yıldız: <b class="w-acc">${rem}</b> <span style="color:var(--c-acc)">${'★'.repeat(rem)}</span>`;
        $(el, '#cap3').innerHTML = `Her kutuya ${k} yıldız kilitlendi! Artık hiçbir kutunun kısıtı ihlal edilemez.`;
      } else {
        $(el, '#st3').innerHTML = `${eqVars(r, 'y')} = <b>${rem}</b> &nbsp; (yᵢ ≥ 0) &nbsp;⇒&nbsp; C(${rem} + ${r} − 1, ${r} − 1) = C(${rem + r - 1}, ${r - 1}) = <b>${fmt(qb.ans)}</b>`;
        $(el, '#pool3').innerHTML = `Örnek bir çözüm: y = (${freeDist.join(', ')}) ⇒ x = y + ${k} = <b>(${freeDist.map((v) => v + k).join(', ')})</b>`;
        $(el, '#cap3').innerHTML = `Kalan ${rem} serbest yıldızı (turuncu) ${r} kutuya kısıtsız (yᵢ ≥ 0) dağıtıyoruz — bildiğimiz Prop. 6.2!`;
      }
      $(el, '#bxs3').innerHTML = Array.from({ length: r }, (_, i) => {
        let cells = '';
        for (let j = 0; j < k; j++) cells += `<span class="sb-cell ${phase === 0 ? 'req' : 'locked'}">${phase === 0 ? '?' : '★'}</span>`;
        if (phase === 2) for (let j = 0; j < freeDist[i]; j++) cells += `<span class="sb-cell free">★</span>`;
        const val = phase === 0 ? `≥ ${k}` : phase === 1 ? `${k} + y${sub(i + 1)}` : `${k} + ${freeDist[i]} = ${k + freeDist[i]}`;
        return `<div class="sb-box"><div class="sb-blab">x${sub(i + 1)}</div><div class="sb-bval" style="font-size:15px">${val}</div><div class="sb-tray">${cells}</div></div>`;
      }).join('');
    };

    $(el, '#ph3').querySelectorAll('button').forEach((b) => (b.onclick = () => { if (timer) clearInterval(timer); phase = +b.dataset.p; drawPhase(); }));
    $(el, '#play3').onclick = () => {
      if (timer) clearInterval(timer);
      phase = 0; drawPhase();
      timer = setInterval(() => {
        phase++;
        drawPhase();
        if (phase >= 2) { clearInterval(timer); timer = null; }
      }, 1150);
    };
    drawPhase();

    const forgetAll = C(n + r - 1, r - 1);
    const onlyOneK = C(n - k + r - 1, r - 1);
    const posRem = C(rem - 1, r - 1);
    chain(el, [
      { label: `① ${r} kutuya peşin dağıtılan toplam yıldız (r · ${k}) =`, ans: pre, sol: `${r} × ${k} = ${pre}`, ok: `${r} × ${k} = ${pre} yıldız kilitlendi.`,
        traps: [[(x) => x === BigInt(k), `Tek kutuya değil, ${r} kutunun <b>her birine</b> ${k} yıldız veriyoruz: ${r} × ${k}.`]] },
      { label: `② Kalan serbest yıldız sayısı (n' = ${n} − ${pre}) =`, ans: rem, sol: `${n} − ${pre} = ${rem}`, ok: `Yeni denklem: ${eqVars(r, 'y')} = ${rem}, yᵢ ≥ 0.`,
        traps: [[(x) => x === BigInt(n - k), `Yalnız ${k} değil, ${pre} düşmelisin: ${n} − ${pre} = ${rem}.`]] },
      { label: `③ Çözüm sayısı C(${rem} + ${r} − 1, ${r} − 1) = C(${rem + r - 1}, ${r - 1}) =`, ans: qb.ans, sol: `C(${rem + r - 1}, ${r - 1}) = ${fmt(qb.ans)}`, ok: `C(${rem + r - 1}, ${r - 1}) = <b>${fmt(qb.ans)}</b> çözüm!`,
        traps: [
          [(x) => x === forgetAll, `Alt sınırları düşmeden C(${n + r - 1}, ${r - 1}) hesaplamışsın. Kalan toplam n' = ${rem}!`],
          [(x) => x === onlyOneK, `n'den yalnız ${k} düşmüşsün; ${r}×${k} = ${pre} düşülüp C(${rem + r - 1}, ${r - 1}) hesaplanır.`],
          [(x) => posRem > 0n && x === posRem, `yᵢ ≥ 0 olduğu için pozitif formül C(${rem - 1}, ${r - 1}) değil, negatif olmayan formül C(${rem + r - 1}, ${r - 1}) kullanılır.`],
        ] },
    ], () => {
      $(el, '#done3').innerHTML = `<div class="w-callout"><b>Tamam!</b> Her kutuya ${k} peşin verince problem anında yᵢ ≥ 0 standardına indi → <b>${fmt(qb.ans)}</b> çözüm.</div>`;
    });
  }

  /* ---------------- 4 · Eşitsizlik (<= n) ve Slack Değişkeni */
  function s4(el, sc) {
    const S = sc.slack;
    const { r, n, eq, leq } = S;
    // Canlı mini slider: ilk 3 (veya r) kutuyu ayarla, artan otomatik slack'e aksın
    const vals = Array(r).fill(0);
    vals[0] = Math.min(3, n);
    vals[1] = Math.min(2, n - vals[0]);

    el.innerHTML = `${kick(sc.def ? 'Eşitsizlik · Ders notu H1 s.96' : 'Eşitsizlik · Slack değişkeni')}<h2>"Hepsi dağıtılmak zorunda değil" ⇒ 1 kutu daha ekle!</h2>
    <p>${sc.def
      ? `Bir yatırımcının <b>20.000 $</b>'ı var ve <b>4 yatırıma</b> 1000 $'lık birimlerle yatırım yapacak (H1 s.96).`
      : `Toplam <b>${n} ${S.item}</b>, <b>${r} ${S.group}</b> arasında ${S.verb}.`}
    Eğer hepsini kullanmak zorunda değilsek denklem <b>${eqVars(r)} ≤ ${n}</b> olur. Eşitsizliği yıldız-çubuğa çevirmek için kullanılmayan payı tutan bir <b>artık (slack) değişkeni x<sub>${r + 1}</sub> ≥ 0</b> ekleriz:</p>
    <div class="sb-eq">${eqVars(r)} + <span class="w-var">x${sub(r + 1)}</span> = ${n} &nbsp;&nbsp;(artık <b>${r + 1}</b> kutu var!)</div>
    <div class="w-box">
      <p class="w-note" style="margin-top:0">Kaydırıcılarla ${r} kutuya pay dağıt — harcanmayan miktarın otomatik <b class="w-var">Yedek (x${sub(r + 1)})</b> kutusuna aktığını gör:</p>
      <div class="w-grid2" id="sl4"></div>
      <div class="sb-boxes" id="bxs4"></div>
    </div>
    ${qslots(2)}<div id="done4"></div>`;

    const slHost = $(el, '#sl4');
    slHost.innerHTML = Array.from({ length: r }, (_, i) => `
      <div>x${sub(i + 1)} = <b id="v4_${i}">${vals[i]}</b>
      <input type="range" id="r4_${i}" min="0" max="${n}" value="${vals[i]}" aria-label="x${i + 1}"></div>`).join('');

    function drawBoxes() {
      const sumUsed = vals.reduce((a, b) => a + b, 0);
      const slackVal = n - sumUsed;
      $(el, '#bxs4').innerHTML = vals.map((v, i) => `
        <div class="sb-box"><div class="sb-blab">x${sub(i + 1)}</div><div class="sb-bval">${v}</div></div>`).join('')
        + `<div class="sb-box slack"><div class="sb-blab" style="color:var(--c-var)">x${sub(r + 1)} (Yedek)</div><div class="sb-bval" style="color:var(--c-var)">${slackVal}</div><div class="w-note">toplam = ${n}</div></div>`;
    }
    for (let i = 0; i < r; i++) {
      const inp = $(el, `#r4_${i}`);
      inp.oninput = () => {
        const want = +inp.value;
        const other = vals.reduce((a, b, j) => a + (j === i ? 0 : b), 0);
        const clamped = Math.min(want, n - other);
        vals[i] = clamped;
        inp.value = clamped;
        $(el, `#v4_${i}`).textContent = clamped;
        drawBoxes();
      };
    }
    drawBoxes();

    const wrongBot = C(n + r, r - 1);
    const wrongTop = C(n + r - 1, r);
    chain(el, [
      { label: `① Tamamı dağıtılacaksa (${eqVars(r)} = ${n}, xᵢ ≥ 0):`, ans: eq.ans, sol: `C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1}) = ${fmt(eq.ans)}`, ok: `C(${n + r - 1}, ${r - 1}) = <b>${fmt(eq.ans)}</b>.`,
        traps: [[(x) => x === C(n - 1, r - 1), `0 olabileceği için Prop. 6.2 kullan: C(${n + r - 1}, ${r - 1}).`]] },
      { label: `② Tamamı dağıtılmak zorunda değilse (${eqVars(r)} ≤ ${n}):`, ans: leq.ans, sol: `Slack x${sub(r + 1)} ile ${r + 1} değişken: C(${n} + ${r + 1} − 1, ${r + 1} − 1) = C(${n + r}, ${r}) = ${fmt(leq.ans)}`, ok: `C(${n + r}, ${r}) = <b>${fmt(leq.ans)}</b>! Bir değişken eklemek hem üstü hem altı 1 artırır.`,
        traps: [
          [(x) => x === eq.ans, `Bu “= ${n}” cevabı. Slack değişkeni x${sub(r + 1)} ekleyip r + 1 = ${r + 1} değişkenle çöz.`],
          [(x) => x === wrongBot, `Alt kısmı da 1 artırmayı unutma: (${r + 1}) − 1 = <b>${r}</b> → C(${n + r}, ${r}).`],
          [(x) => x === wrongTop, `Üst kısım da n + (${r + 1}) − 1 = <b>${n + r}</b> olur → C(${n + r}, ${r}).`],
        ] },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>Kural:</b> x₁ + … + x<sub>r</sub> ≤ n (xᵢ ≥ 0) her zaman <b>C(n + r, r)</b> verir — bir slack değişkeni ekleyip eşitliğe çevir!</div>`;
    });
  }

  /* ---------------- 5 · Üst Sınır — Yol 1: Tümleyen Dönüşümü (y_i = c - x_i) */
  function s5(el, sc) {
    const { r, n, c, qc } = sc.q3;
    const capTot = r * c;
    const slackSum = capTot - n;
    let view = 'x'; // 'x' (dolu yıldızlar) | 'y' (boş yerler)
    // Örnek bir geçerli çözüm (tüm x_i <= c)
    const exSol = sampleSolutions(r, n, 0, c, false, 1)[0] || Array(r).fill(0);

    el.innerHTML = `${kick(sc.def ? 'Üst sınır · Yol 1 (1. Vize S3c)' : 'Üst sınır · Yol 1 (Tümleyen kestirmesi)')}<h2>Dolu yıldızlar yerine boş koltukları say!</h2>
    <p>Denklem: <b>${eqVars(r)} = ${n}</b> ve her kutu en çok <b>${c}</b> alabilir (<b>0 ≤ xᵢ ≤ ${c}</b>).
    ${r} kutunun her birinde ${c} koltuk varsa toplam kapasite <b>${r} × ${c} = ${capTot}</b>. İçine ${n} yıldız koymak demek, toplam yalnızca <b>${capTot} − ${n} = ${slackSum}</b> koltuğu boş bırakmak demek!</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="v5seg">
          <button data-v="x" class="on">Dolu yıldızlar (xᵢ)</button>
          <button data-v="y">Boş koltuklar (yᵢ = ${c} − xᵢ)</button>
        </span>
        <span class="w-note">Kapasite: ${r} × ${c} = ${capTot}</span>
      </div>
      <div class="sb-boxes" id="bxs5"></div>
      <div class="sb-eq" id="eq5"></div>
      <p class="w-note" style="margin:6px 0 0">Burada Σyᵢ = <b>${slackSum} ≤ ${c}</b> olduğu için hiçbir yᵢ zaten ${c}'yi aşamaz — yani üst sınır kendiliğinden kalkar! Sadece yᵢ ≥ 0 kalır.</p>
    </div>
    <div class="w-callout"><b>Ne zaman tek adımda çalışır?</b> Toplam boşluk <b>r·c − n ≤ c</b> ise üst sınır yᵢ ≤ c otomatik sağlanır ve cevap tek hamlede <b>C((r·c − n) + r − 1, r − 1)</b> olur. Eğer r·c − n &gt; c ise bir sonraki adımdaki genel yöntem (Inclusion–Exclusion) gerekir!</div>
    ${sc.def ? `<details><summary>Vize cevap anahtarındaki Alternatif 1 (durum sayma)</summary><p>Toplam 13 ve en çok 3 → toplam 2 eksiklik iki biçimde dağılır: (1) tek kutu 1, diğer dört kutu 3: C(5,1) = 5 yol; (2) iki kutu 2, diğer üç kutu 3: C(5,2) = 10 yol ⇒ 5 + 10 = <b>15</b>.</p></details>` : ''}
    ${qslots(2)}<div id="done5"></div>`;

    const draw = () => {
      $(el, '#bxs5').innerHTML = exSol.map((xv, i) => {
        const yv = c - xv;
        let cells = '';
        for (let j = 0; j < c; j++) {
          const filled = j < xv;
          if (view === 'x') cells += `<span class="sb-cell ${filled ? 'free' : ''}">${filled ? '★' : ''}</span>`;
          else cells += `<span class="sb-cell ${filled ? '' : 'empty'}">${filled ? '·' : '○'}</span>`;
        }
        return `<div class="sb-box"><div class="sb-blab">${view === 'x' ? `x${sub(i + 1)}` : `y${sub(i + 1)} = ${c} − x${sub(i + 1)}`}</div><div class="sb-bval">${view === 'x' ? xv : yv}</div><div class="sb-tray">${cells}</div></div>`;
      }).join('');
      $(el, '#eq5').innerHTML = view === 'x'
        ? `Örnek çözüm: x = (${exSol.join(', ')}) · toplam <b>${n}</b> yıldız (0 ≤ xᵢ ≤ ${c})`
        : `Aynı çözüm boşluklarla: y = (${exSol.map((v) => c - v).join(', ')}) · toplam <b>${slackSum}</b> boşluk (yᵢ ≥ 0)`;
    };
    $(el, '#v5seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      view = b.dataset.v;
      $(el, '#v5seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    chain(el, [
      { label: `① yᵢ = ${c} − xᵢ dönüşümüyle yeni toplam Σyᵢ = ${r}·${c} − ${n} =`, ans: slackSum, sol: `${capTot} − ${n} = ${slackSum}`, ok: `${eqVars(r, 'y')} = ${slackSum}, yᵢ ≥ 0 (ve ${slackSum} ≤ ${c} olduğundan üst sınır gereksiz).`,
        traps: [[(x) => x === BigInt(n - c), `Tek kutudan değil tüm ${r} kutunun kapasitesi (${r}×${c} = ${capTot}) üzerinden çıkar: ${capTot} − ${n}.`]] },
      { label: `② Çözüm sayısı C(${slackSum} + ${r} − 1, ${r} − 1) = C(${slackSum + r - 1}, ${r - 1}) =`, ans: qc.ans, sol: `C(${slackSum + r - 1}, ${r - 1}) = ${fmt(qc.ans)}`, ok: `C(${slackSum + r - 1}, ${r - 1}) = <b>${fmt(qc.ans)}</b>!`,
        traps: [
          [(x) => x === C(n + r - 1, r - 1), `Bu üst sınırsız (xᵢ ≥ 0) toplam. Yeni toplam ${slackSum} ile C(${slackSum + r - 1}, ${r - 1}) hesapla.`],
          [(x) => x === C(slackSum - 1, r - 1) && C(slackSum - 1, r - 1) !== qc.ans, `yᵢ = 0 olabilir (tam dolu kutu!), o yüzden Prop. 6.2 kullan: C(${slackSum + r - 1}, ${r - 1}).`],
        ] },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Harika!</b> ${capTot} − ${n} = ${slackSum} küçük olduğu için tek hamlede <b>${fmt(qc.ans)}</b> çıktı. Şimdi aynı soruyu her zaman çalışan genel yöntemle (Inclusion–Exclusion) çözelim!</div>`;
    });
  }

  /* ---------------- 6 · Üst Sınır — Yol 2: Inclusion–Exclusion adım adım oynatıcı */
  function s6(el, sc) {
    const { r, n, c, qc } = sc.q3;
    const terms = qc.terms;
    let curK = 0;

    el.innerHTML = `${kick(sc.def ? 'Üst sınır · Yol 2 (1. Vize S3c Alternatif 2)' : 'Üst sınır · Yol 2 (Inclusion–Exclusion)')}<h2>Genel yöntem: taşan kutuları çıkar, fazla çıkanları geri ekle</h2>
    <p>Denklem: <b>${eqVars(r)} = ${n}</b>, <b>0 ≤ xᵢ ≤ ${c}</b>. Her i için <b>Aᵢ = { xᵢ ≥ ${c + 1} }</b> ("i'inci kutu taşıyor") olsun. Hiçbir kutunun taşmadığı çözümler:</p>
    <div class="sb-eq">Σ<sub>k=0</sub><sup>${terms.length - 1}</sup> (−1)<sup>k</sup> · C(${r}, k) · C(${n} − ${c + 1}k + ${r - 1}, ${r - 1})</div>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <div class="w-row">
          <button class="btn ghost sm" id="iePrev">◀ Önceki terim</button>
          <button class="btn primary sm" id="ieNext">Sonraki terim ▶</button>
          <button class="btn ghost sm" id="ieAll">Hepsini aç</button>
        </div>
        <span class="w-note" id="ieCnt"></span>
      </div>
      <div class="sb-ie-pills" id="iePills"></div>
      <div id="ieDetail" class="w-callout" style="margin:10px 0"></div>
      <svg class="w-chart" id="ieSvg" viewBox="0 0 640 165" role="img" aria-label="Inclusion-exclusion kümülatif toplamı"></svg>
      <div class="sb-eq" id="ieSum"></div>
    </div>
    <div class="w-callout"><b>İki yolun buluşması:</b> Yol 1 (tümleyen yᵢ = ${c} − xᵢ) = <b>${fmt(qc.compAns)}</b> · Yol 2 (Inclusion–Exclusion) = <b>${fmt(qc.ans)}</b> — her zaman birebir aynı! Üstelik r·c − n &gt; c olduğunda (ör. x₁+x₂+x₃+x₄ = 10, xᵢ ≤ 4) tümleyen tek adımda bitmez ama Inclusion–Exclusion her zaman çalışır.</div>`;

    const draw = () => {
      $(el, '#ieCnt').textContent = `Açılan terim: ${curK + 1} / ${terms.length}`;
      $(el, '#iePrev').disabled = curK === 0;
      $(el, '#ieNext').disabled = curK === terms.length - 1;

      $(el, '#iePills').innerHTML = terms.map((t, i) => `
        <button type="button" class="sb-ie-pill ${t.sign > 0 ? 'pos' : 'neg'}${i <= curK ? ' on' : ''}" data-k="${i}">
          k=${t.k}: ${t.sign > 0 ? '+' : '−'}${fmt(t.mag)}
        </button>`).join('');
      $(el, '#iePills').querySelectorAll('button').forEach((b) => (b.onclick = () => { curK = +b.dataset.k; draw(); }));

      const t = terms[curK];
      const whyTxt = t.k === 0
        ? `Üst sınırı yok sayıp tüm xᵢ ≥ 0 çözümlerini saydık: <b>C(${t.top}, ${t.bot}) = ${fmt(t.mag)}</b>. (Taşan çözümler de içinde!)`
        : t.sign < 0
          ? `<b>${t.k}</b> kutu seç (C(${r}, ${t.k}) = ${fmt(t.chooseBoxes)}), her birine <b>${c + 1}</b> ver → kalan ${t.rem} yıldızı dağıt (C(${t.top}, ${t.bot}) = ${fmt(t.ways)}). Çıkarıyoruz: <b>− ${fmt(t.mag)}</b>.`
          : `Önceki adımda en az <b>${t.k}</b> kutusu birden taşanlar fazla çıkarılmıştı! C(${r}, ${t.k}) · C(${t.top}, ${t.bot}) = ${fmt(t.chooseBoxes)} × ${fmt(t.ways)} = <b>+ ${fmt(t.mag)}</b> geri eklenir.`;
      $(el, '#ieDetail').innerHTML = `<b>Adım k = ${t.k} (${t.sign > 0 ? '+' : '−'}):</b> ${whyTxt}`;

      const shown = terms.slice(0, curK + 1);
      const expr = shown.map((u, i) => `${i === 0 ? '' : u.sign > 0 ? ' + ' : ' − '}${fmt(u.mag)}`).join('');
      const finalCum = shown[shown.length - 1].cum;
      $(el, '#ieSum').innerHTML = `${expr} = <b style="color:${curK === terms.length - 1 ? 'var(--good)' : 'var(--ink)'}">${fmt(finalCum)}</b>${curK === terms.length - 1 ? ' ✓ (nihai sonuç!)' : ' <span class="w-note">(henüz tamamlanmadı, devam et)</span>'}`;

      // Kümülatif salınım grafiği (inline SVG)
      const W = 640, H = 165, L = 64, R = 22, T = 20, B = 32;
      const vals = terms.map((u) => Number(u.cum));
      const maxAbs = Math.max(10, ...vals.map(Math.abs));
      const yMin = Math.min(0, ...vals) - maxAbs * 0.12;
      const yMax = Math.max(0, ...vals) + maxAbs * 0.15;
      const X = (i) => L + (terms.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (terms.length - 1));
      const Y = (v) => T + ((yMax - v) / (yMax - yMin)) * (H - T - B);
      let g = `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)" stroke-dasharray="4 3"/>`;
      g += `<text x="${L - 6}" y="${Y(0) + 4}" text-anchor="end">0</text>`;
      // Hedef çizgi
      const ansN = Number(qc.ans);
      g += `<line x1="${L}" x2="${W - R}" y1="${Y(ansN)}" y2="${Y(ansN)}" stroke="var(--good)" opacity=".5" stroke-dasharray="2 3"/>`;
      const pts = [];
      for (let i = 0; i <= curK; i++) {
        const cx = X(i), cy = Y(Number(terms[i].cum));
        pts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
      }
      if (pts.length > 1) g += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`;
      terms.forEach((u, i) => {
        const cx = X(i), cy = Y(Number(u.cum));
        const active = i <= curK;
        g += `<text x="${cx}" y="${H - 8}" text-anchor="middle">k = ${u.k}</text>`;
        if (active) {
          const isLast = i === terms.length - 1 && curK === terms.length - 1;
          g += `<circle cx="${cx}" cy="${cy}" r="${i === curK ? 6 : 4.5}" fill="${isLast ? 'var(--good)' : u.sign > 0 ? 'var(--c-conf)' : 'var(--bad)'}" stroke="var(--card)" stroke-width="2"/>`;
          const ly = cy < T + 18 ? cy + 16 : cy - 10;
          g += `<text x="${cx}" y="${ly}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${fmt(u.cum)}</text>`;
        } else {
          g += `<circle cx="${cx}" cy="${Y(0)}" r="3" fill="var(--line)"/>`;
        }
      });
      $(el, '#ieSvg').innerHTML = g;
    };

    $(el, '#iePrev').onclick = () => { if (curK > 0) { curK--; draw(); } };
    $(el, '#ieNext').onclick = () => { if (curK < terms.length - 1) { curK++; draw(); } };
    $(el, '#ieAll').onclick = () => { curK = terms.length - 1; draw(); };
    draw();
  }

  /* ---------------- 7 · Sıra sende — 1. Vize Soru 3a, 3b, 3c */
  function s7(el, sc) {
    const { r, n, k, c, qa, qb, qc } = sc.q3;
    const remB = n - r * k;
    const slackC = r * c - n;
    el.innerHTML = `${kick(sc.def ? 'Sıra sende · 1. Vize Soru 3 (birebir)' : 'Sıra sende · 1. Vize Soru 3 kalıbı (yeni sayılar)')}<h2>Tek denklem, üç farklı kısıt</h2>
    <div class="w-quote"><i>How many integer solutions are there to the equation <b>${eqVars(r)} = ${n}</b>, where (a) x<sub>k</sub> ≥ 0, (b) x<sub>k</sub> ≥ ${k}, (c) 0 ≤ x<sub>k</sub> ≤ ${c} for each x<sub>k</sub>?</i></div>
    ${qslots(3)}<div id="done7"></div>`;

    chain(el, [
      { label: `(a) Her xₖ ≥ 0 için çözüm sayısı:`, ans: qa.ans, sol: `C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1}) = ${fmt(qa.ans)}`, ok: `C(${n + r - 1}, ${r - 1}) = <b>${fmt(qa.ans)}</b>.`,
        traps: [
          [(x) => x === C(n - 1, r - 1), `Bu xₖ ≥ 1 (pozitif) cevabı! xₖ ≥ 0 için C(${n + r - 1}, ${r - 1}) kullanılır.`],
          [(x) => x === C(n + r - 1, r), `Alt kısım r − 1 = ${r - 1}, r = ${r} değil.`],
        ] },
      { label: `(b) Her xₖ ≥ ${k} için çözüm sayısı:`, ans: qb.ans, sol: `yₖ = xₖ − ${k} ⇒ Σyₖ = ${n} − ${r * k} = ${remB} ⇒ C(${remB + r - 1}, ${r - 1}) = ${fmt(qb.ans)}`, ok: `C(${remB + r - 1}, ${r - 1}) = <b>${fmt(qb.ans)}</b>.`,
        traps: [
          [(x) => x === qa.ans, `Alt sınırı düşmeyi unuttun! Her değişkenden ${k} düş: ${n} − ${r * k} = ${remB}.`],
          [(x) => x === C(n - k + r - 1, r - 1), `Yalnız bir kez değil ${r} kez ${k} düş: ${n} − ${r}·${k} = ${remB}.`],
        ] },
      { label: `(c) Her 0 ≤ xₖ ≤ ${c} için çözüm sayısı:`, ans: qc.ans,
        sol: `Yol 1 (yₖ = ${c} − xₖ): Σyₖ = ${r * c} − ${n} = ${slackC} ⇒ C(${slackC + r - 1}, ${r - 1}) = ${fmt(qc.ans)}. Yol 2 (IE): ${qc.terms.map((t, i) => `${i ? (t.sign > 0 ? ' + ' : ' − ') : ''}${fmt(t.mag)}`).join('')} = ${fmt(qc.ans)}.`,
        ok: `<b>${fmt(qc.ans)}</b>! (Hem tümleyen hem inclusion–exclusion ile birebir aynı.)`,
        traps: [
          [(x) => qc.terms.length > 1 && x === qc.terms[0].mag - qc.terms[1].mag, `Yalnız tek kutu taşmasını çıkardın (k = 1); iki ve daha fazla kutu taşmasını geri eklemeyi (+ k = 2, …) unutma!`],
          [(x) => x === C(r * c - n - 1, r - 1) && C(r * c - n - 1, r - 1) !== qc.ans, `yₖ = ${c} − xₖ ≥ 0 (sıfır olabilir!), o yüzden C(${slackC + r - 1}, ${r - 1}) kullan.`],
        ] },
    ], () => {
      $(el, '#done7').innerHTML = `<div class="w-callout"><b>Vize S3 tam puan!</b> (a) <b>${fmt(qa.ans)}</b> · (b) <b>${fmt(qb.ans)}</b> · (c) <b>${fmt(qc.ans)}</b>.</div>`;
    });
  }

  /* ---------------- 8 · Kendi Sayılarınla Laboratuvar */
  function s8(el) {
    let P = { r: 4, n: 10, lo: 0, hiOn: false, hi: 4, atMost: false };

    el.innerHTML = `${kick('Laboratuvar')}<h2>Kendi denklemini kur, anında çöz</h2>
    <p>Parametreleri değiştir; hem tam formülü, hem varsa Inclusion–Exclusion açılımını hem de örnek çözümleri gör.</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Kutu sayısı <b>r = <span id="lr">4</span></b><input type="range" id="sr" min="2" max="6" value="4" aria-label="kutu sayısı"></div>
        <div>Toplam <b>n = <span id="ln">10</span></b><input type="range" id="sn" min="1" max="20" value="10" aria-label="toplam"></div>
        <div>Alt sınır <b>xᵢ ≥ <span id="llo">0</span></b><input type="range" id="slo" min="0" max="4" value="0" aria-label="alt sınır"></div>
        <div><label class="w-row" style="gap:6px"><input type="checkbox" id="shiOn"> Üst sınır <b>xᵢ ≤ <span id="lhi">4</span></b></label><input type="range" id="shi" min="1" max="10" value="4" disabled aria-label="üst sınır"></div>
      </div>
      <div class="w-row" style="margin-top:8px;justify-content:space-between">
        <span class="w-seg" id="eqSeg"><button data-m="eq" class="on">= n (eşitlik)</button><button data-m="le">≤ n (slack ekle)</button></span>
        <div class="w-row">
          <button class="btn ghost sm" data-pr="fish">Balık (H1 s.94)</button>
          <button class="btn ghost sm" data-pr="inv">Yatırımcı ≤20</button>
          <button class="btn ghost sm" data-pr="s3c">Vize S3c</button>
          <button class="btn ghost sm" data-pr="ie">Genel IE (4,10,≤4)</button>
        </div>
      </div>
      <div class="sb-eq" id="labEq" style="margin-top:10px"></div>
      <div class="w-row" style="justify-content:center;align-items:baseline;gap:10px;margin:8px 0">
        <span class="w-big" id="labAns">–</span><span class="w-note">tamsayı çözüm</span>
      </div>
      <div id="labDetail" class="w-note"></div>
      <div id="labSmp" class="sb-samples"></div>
    </div>`;

    const render = () => {
      $(el, '#lr').textContent = P.r; $(el, '#sr').value = P.r;
      $(el, '#ln').textContent = P.n; $(el, '#sn').value = P.n;
      $(el, '#llo').textContent = P.lo; $(el, '#slo').value = P.lo;
      $(el, '#lhi').textContent = P.hi; $(el, '#shi').value = P.hi;
      $(el, '#shiOn').checked = P.hiOn; $(el, '#shi').disabled = !P.hiOn;
      $(el, '#eqSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.m === 'le') === P.atMost));

      const hi = P.hiOn ? P.hi : null;
      const cond = hi != null ? `${P.lo} ≤ xᵢ ≤ ${hi}` : `xᵢ ≥ ${P.lo}`;
      $(el, '#labEq').innerHTML = `${eqVars(P.r)} ${P.atMost ? '≤' : '='} ${P.n}, &nbsp; ${cond}`;

      const res = solveGeneral(P.r, P.n, P.lo, hi, P.atMost);
      $(el, '#labAns').textContent = fmt(res.ans);

      let det = '';
      if (res.nRem < 0 || (hi != null && hi < P.lo)) {
        det = `Çözüm yok: ${hi != null && hi < P.lo ? 'üst sınır alt sınırdan küçük' : `minimum toplam r·${P.lo} = ${P.r * P.lo} > ${P.n}`}.`;
      } else if (hi == null) {
        const shift = P.lo > 0 ? `yᵢ = xᵢ − ${P.lo} ile yeni toplam n' = ${res.nRem}. ` : '';
        const slk = P.atMost ? `Slack değişkeni x${sub(P.r + 1)} ile ${P.r + 1} değişken. ` : '';
        det = `${shift}${slk}Formül: <b>C(${res.nRem + res.vars - 1}, ${res.vars - 1}) = ${fmt(res.ans)}</b>.`;
      } else if (!P.atMost && res.ie) {
        const ie = res.ie;
        const shift = P.lo > 0 ? `Önce yᵢ = xᵢ − ${P.lo} ⇒ Σyᵢ = ${res.nRem}, 0 ≤ yᵢ ≤ ${res.cap}. ` : '';
        const compNote = ie.canComplement ? `Tümleyen kestirmesi çalışır: C(${ie.slackSum + P.r - 1}, ${P.r - 1}) = <b>${fmt(ie.compAns)}</b>. ` : `r·c − n' = ${ie.slackSum} &gt; ${res.cap} (tümleyen tek adımda bitmez → IE gerekir). `;
        const expr = ie.terms.map((t, i) => `${i ? (t.sign > 0 ? ' + ' : ' − ') : ''}${t.k ? `C(${P.r},${t.k})·` : ''}C(${t.top},${t.bot})`).join('');
        const nums = ie.terms.map((t, i) => `${i ? (t.sign > 0 ? ' + ' : ' − ') : ''}${fmt(t.mag)}`).join('');
        det = `${shift}${compNote}<br>IE: <code>${expr} = ${nums} = <b>${fmt(ie.ans)}</b></code>.`;
      } else {
        det = `Üst sınırlı eşitsizlik: s = ${P.r * P.lo}…${P.n} toplamları için üst sınırlı çözümlerin toplamı = <b>${fmt(res.ans)}</b>.`;
      }
      $(el, '#labDetail').innerHTML = det;

      const smps = sampleSolutions(P.r, P.n, P.lo, hi, P.atMost, 10);
      $(el, '#labSmp').innerHTML = smps.length
        ? `<span class="w-note" style="width:100%">Örnek çözümler${res.ans > BigInt(smps.length) ? ` (ilk ${smps.length} / ${fmt(res.ans)})` : ''}:</span>`
          + smps.map((v) => `<code>(${v.join(',')})</code>`).join('')
        : '';
    };

    $(el, '#sr').oninput = () => { P.r = +$(el, '#sr').value; render(); };
    $(el, '#sn').oninput = () => { P.n = +$(el, '#sn').value; render(); };
    $(el, '#slo').oninput = () => { P.lo = +$(el, '#slo').value; render(); };
    $(el, '#shiOn').onchange = () => { P.hiOn = $(el, '#shiOn').checked; render(); };
    $(el, '#shi').oninput = () => { P.hi = +$(el, '#shi').value; render(); };
    $(el, '#eqSeg').querySelectorAll('button').forEach((b) => (b.onclick = () => { P.atMost = b.dataset.m === 'le'; render(); }));
    el.querySelectorAll('[data-pr]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.pr;
      if (k === 'fish') P = { r: 4, n: 10, lo: 0, hiOn: false, hi: 4, atMost: false };
      if (k === 'inv') P = { r: 4, n: 20, lo: 0, hiOn: false, hi: 4, atMost: true };
      if (k === 's3c') P = { r: 5, n: 13, lo: 0, hiOn: true, hi: 3, atMost: false };
      if (k === 'ie') P = { r: 4, n: 10, lo: 0, hiOn: true, hi: 4, atMost: false };
      render();
    }));
    render();
  }

  /* ---------------- 9 · Sınav Özeti + Tuzak Quiz'i */
  function s9(el, sc) {
    el.innerHTML = `${kick('Özet ve Tuzak Quiz’i')}<h2>Sınavda 4 adımlık karar ağacı</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Özdeş mi?</b> Özdeş nesne → stars &amp; bars; farklı nesne → çarpım ilkesi (r<sup>n</sup>).</li>
      <li><b>Eşitsizlik (≤ n) varsa:</b> bir slack değişkeni x<sub>r+1</sub> ≥ 0 ekle → C(n + r, r).</li>
      <li><b>Alt sınır (xᵢ ≥ aᵢ) varsa:</b> yᵢ = xᵢ − aᵢ ile her kutuya peşin dağıt → yeni toplam n' = n − Σaᵢ, yᵢ ≥ 0 → C(n' + r − 1, r − 1). (Özel hâl xᵢ ≥ 1 ⇒ C(n − 1, r − 1).)</li>
      <li><b>Üst sınır (xᵢ ≤ c) varsa:</b> önce r·c − n' ≤ c mi bak (öyleyse yᵢ = c − xᵢ ile tek adımda bitir!); değilse Aᵢ = { xᵢ ≥ <b>c + 1</b> } ile Inclusion–Exclusion aç.</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score9" class="w-note">0 / ${sc.quiz.length} cevaplandı</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/int-solutions">🧮 Daha fazla pratik: Tamsayı çözümleri alıştırması</a>
      <a class="btn ghost" href="#/t/1.6/kavram">✅ 1.6 kavram testi</a>
    </div>
    <p class="w-note">Kaynak: END252E Week 1 s.88–97, s.106; Week 2 s.5–14, s.40; 1. Vize 2026 Güz Soru 3a–c.</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N
        ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}`
        : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · hazırsın 🎯' : ' · kırmızı olanlara bir daha bak'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  // ================================================================== mount
  function mount(host, o) {
    ensureStyle();
    o = o || {};
    let sc = scenario(o.seed || 0);
    let cur = Math.max(0, Math.min(STEPS.length - 1, o.step || 0));
    const seen = new Set();
    host.classList.add('walk');
    function go(i, scroll) {
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      seen.add(cur);
      const st = STEPS[cur];
      host.innerHTML = `<div class="w-bar"><div class="w-dots">${STEPS.map((s, j) => `<button class="w-dot ${j === cur ? 'cur' : seen.has(j) ? 'seen' : ''}" data-j="${j}" title="${j + 1}. ${s.t}" aria-label="Adım ${j + 1}: ${s.t}"></button>`).join('')}</div><span class="w-cnt">${cur + 1} / ${STEPS.length}</span></div>
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Sayılar: ders notu ve 1. vize örneği' : `🎲 Sayılar: yeni üretildi <span class="seed" title="Bu bağlantı aynı sayıları tekrar açar">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 Yeni sayılar</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Ders notu / vize örneğine dön</button>'}</div>` : ''}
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
      RENDER[cur](host.querySelector('.w-stage'), sc);
      if (o.onState) o.onState(cur, sc.seed);
      if (scroll && typeof window.scrollTo === 'function') {
        const y = host.getBoundingClientRect().top + window.scrollY - 70;
        if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      }
    }
    go(cur, false);
  }

  PT.registerWalk({
    topic: '1.6',
    title: 'Adım adım: yıldız-çubuk ve tamsayı çözümleri',
    steps: STEPS.map((s) => s.t),
    scenario, mount,
    _: { solveLower, solveUpperIE, solveGeneral, sampleSolutions, DEF_POS, DEF_LOW, DEF_SLACK, DEF_Q3 },
  });
})();
