/* Adım adım interaktif anlatım — 3.1 Koşullu olasılık (Conditional probability)
   Kaynaklar: H3 s.36–53, H4 s.6–24, H5 s.23; 1. Vize S7 (700 yolcu tablosu); In-class 3 S1 (adil + hileli zar).
   PT.registerWalk({ topic: '3.1', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = vize / ders notu örnekleri (700 yolcu: 9/170, 7/60, 2/5; In-class3: 3/8, 13/15; urn 14/33; Joe 2/3);
   başka seed = PT.rng(seed) ile yeni temiz sayılar (kesin kesirle doğrulanmış).
   Saf kısım Node'da test edilir: tests/walk-conditional.test.js. DOM yalnız mount() içinde. */
(function () {
  'use strict';
  const PT = window.PT;
  const Frac = PT.Frac;
  const F = (a, b) => (b === undefined ? PT.F(a) : new Frac(a, b));
  const ZERO = F(0);
  const ONE = F(1);

  // ------------------------------------------------------------------ saf yardımcılar
  const sumN = (arr) => arr.reduce((a, b) => a + b, 0);
  const sumF = (arr) => arr.reduce((a, b) => a.add(b), ZERO);
  const fStr = (x) => x.toString();
  const fDec = (x, p = 4) => x.dec(p);
  const fPct = (x, p = 1) => `%${x.mul(100).dec(p)}`;
  const fShow = (x, p = 4) => (x.isInt() ? x.toString() : `${x.toString()} (≈ ${x.dec(p)})`);
  const fClean = (x) => {
    if (x.isInt()) return x.toString();
    for (let k = 1; k <= 3; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.toString();
  };
  const fracEq = (a, b) => a && b && a.eq(b);

  // Çoktan seçmeli: r verilirse şıklar karıştırılır (why haritası yeni sıraya taşınır)
  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ 1) Çapraz tablo modeli (Vize S7)
  const TABLE_CTXS = [
    {
      id: 'airline',
      title: 'Bölgesel Havayolu Yolcu Kayıtları',
      intro: 'Bir havayolu analisti Ekim ayı yolcu kayıtlarını uçuş türü ve kabin sınıfına göre sınıflandırmış.',
      unit: 'yolcu',
      rowTitle: 'Uçuş türü',
      colTitle: 'Kabin sınıfı',
      rows: [
        { code: 'D', name: 'İç Hat (Domestic)' },
        { code: 'N', name: 'Dış Hat (International)' },
      ],
      cols: [
        { code: 'E', name: 'Economy' },
        { code: 'B', name: 'Business' },
        { code: 'F', name: 'First Class' },
      ],
      unionName: 'Premium kabin (Business veya First Class)',
      unionCols: [1, 2],
      focusRow: 0,
      focusCol: 2,
    },
    {
      id: 'campus',
      title: 'Kampüs Ulaşım Anketi',
      intro: 'Bir üniversitede öğrenciler öğretim düzeyi ve ulaşım aracına göre sınıflandırılmış.',
      unit: 'öğrenci',
      rowTitle: 'Program',
      colTitle: 'Ulaşım',
      rows: [
        { code: 'D', name: 'Lisans (D)' },
        { code: 'N', name: 'Lisansüstü (N)' },
      ],
      cols: [
        { code: 'E', name: 'Otobüs (E)' },
        { code: 'B', name: 'Metro (B)' },
        { code: 'F', name: 'Bisiklet (F)' },
      ],
      unionName: 'Hızlı/aktif ulaşım (Metro veya Bisiklet)',
      unionCols: [1, 2],
      focusRow: 0,
      focusCol: 2,
    },
    {
      id: 'retail',
      title: 'Mağaza Sipariş Kayıtları',
      intro: 'Bir perakende zinciri siparişleri kanal ve teslimat hızına göre sınıflandırmış.',
      unit: 'sipariş',
      rowTitle: 'Kanal',
      colTitle: 'Teslimat',
      rows: [
        { code: 'D', name: 'Web (D)' },
        { code: 'N', name: 'Mobil (N)' },
      ],
      cols: [
        { code: 'E', name: 'Standart (E)' },
        { code: 'B', name: 'Hızlı (B)' },
        { code: 'F', name: 'Aynı Gün (F)' },
      ],
      unionName: 'Öncelikli teslimat (Hızlı veya Aynı Gün)',
      unionCols: [1, 2],
      focusRow: 0,
      focusCol: 2,
    },
  ];

  // Çapraz tablo çözücü — iki bağımsız yol: (1) indirgenmiş sayım nXY/nY, (2) ortak olasılık P(XY)/P(Y)
  function solveTable(counts, ctx) {
    const rowTot = counts.map(sumN);
    const colTot = counts[0].map((_, j) => sumN(counts.map((r) => r[j])));
    const N = sumN(rowTot);
    const r0 = ctx.focusRow; // 0 = D
    const r1 = 1 - r0;       // 1 = N
    const cF = ctx.focusCol; // 2 = F
    const [u1, u2] = ctx.unionCols; // [1, 2] = B, F

    // Yol 1: doğrudan indirgenmiş sayım
    const pFgivenD = F(counts[r0][cF], rowTot[r0]);
    const pFgivenN = F(counts[r1][cF], rowTot[r1]);
    const pDgivenF = F(counts[r0][cF], colTot[cF]);
    const nUnion = colTot[u1] + colTot[u2];
    const nDUnion = counts[r0][u1] + counts[r0][u2];
    const pDgivenUnion = F(nDUnion, nUnion);
    const pUnionGivenD = F(nDUnion, rowTot[r0]);
    const pFandD = F(counts[r0][cF], N);
    const pD = F(rowTot[r0], N);
    const pN = F(rowTot[r1], N);
    const pF = F(colTot[cF], N);
    const pUnion = F(nUnion, N);
    const pDandUnion = F(nDUnion, N);

    // Yol 2: ortak olasılık / marjinal olasılık doğrulaması
    if (!pFandD.div(pD).eq(pFgivenD)) throw new Error('table check pFgivenD');
    if (!F(counts[r1][cF], N).div(pN).eq(pFgivenN)) throw new Error('table check pFgivenN');
    if (!pFandD.div(pF).eq(pDgivenF)) throw new Error('table check pDgivenF');
    if (!pDandUnion.div(pUnion).eq(pDgivenUnion)) throw new Error('table check pDgivenUnion');
    // Çarpma kuralı simetrisi: P(D)·P(F|D) = P(F)·P(D|F) = P(D∩F)
    if (!pD.mul(pFgivenD).eq(pF.mul(pDgivenF))) throw new Error('table mult symmetry');

    return {
      ctx,
      counts,
      rowTot,
      colTot,
      N,
      nUnion,
      nDUnion,
      pD,
      pN,
      pF,
      pFandD,
      pUnion,
      pDandUnion,
      pFgivenD,
      pFgivenN,
      pDgivenF,
      pDgivenUnion,
      pUnionGivenD,
      pNotFgivenD: ONE.sub(pFgivenD),
    };
  }

  const MIDTERM_S7 = [[224, 98, 18], [186, 132, 42]];

  function genTable(r) {
    for (let tries = 0; tries < 500; tries++) {
      const ctx = r.pick(TABLE_CTXS);
      // Temiz katlar; D satırı ve N satırı toplamı farklı, P(F|N) ≠ P(F|D), P(F|D) ≠ P(D|F)
      const dE = r.int(12, 30) * 6;
      const dB = r.int(5, 16) * 6;
      const dF = r.int(2, 8) * 6;
      const nE = r.int(12, 30) * 6;
      const nB = r.int(6, 18) * 6;
      const nF = r.int(3, 12) * 6;
      const counts = [[dE, dB, dF], [nE, nB, nF]];
      const T = solveTable(counts, ctx);
      if (T.rowTot[0] === T.colTot[2]) continue;
      if (T.pFgivenD.eq(T.pFgivenN)) continue;
      if (T.pFgivenD.eq(T.pDgivenF)) continue;
      if (T.pDgivenUnion.eq(T.pUnionGivenD)) continue;
      if (T.pFgivenD.d > 200n || T.pFgivenN.d > 200n || T.pDgivenF.d > 60n || T.pDgivenUnion.d > 60n) continue;
      if (T.pFgivenD.lt(F(1, 25)) || T.pFgivenD.gt(F(2, 5))) continue;
      if (T.pDgivenF.lt(F(1, 6)) || T.pDgivenF.gt(F(5, 6))) continue;
      return T;
    }
    return solveTable(MIDTERM_S7, TABLE_CTXS[0]);
  }

  // ------------------------------------------------------------------ 2) İki zar (6×6): adil + ağırlıklı (In-class 3)
  // d1 adil (1..6 her biri 1), d2 ağırlıklı (tek=1, çift=k). Toplam ağırlık = 6 * (3 + 3k) = 18(1 + k).
  function diceGrid(k) {
    const cells = [];
    let totalW = 0;
    for (let d1 = 1; d1 <= 6; d1++) {
      for (let d2 = 1; d2 <= 6; d2++) {
        const w = d2 % 2 === 0 ? k : 1;
        totalW += w;
        cells.push({ d1, d2, sum: d1 + d2, prod: d1 * d2, w });
      }
    }
    return { k, cells, totalW };
  }

  function evalDiceEvent(grid, condFn, targetFn) {
    let wCond = 0, wBoth = 0, wTarget = 0;
    let cCond = 0, cBoth = 0, cTarget = 0;
    grid.cells.forEach((c) => {
      const inC = condFn(c);
      const inT = targetFn(c);
      if (inC) { wCond += c.w; cCond++; }
      if (inT) { wTarget += c.w; cTarget++; }
      if (inC && inT) { wBoth += c.w; cBoth++; }
    });
    const pCond = F(wCond, grid.totalW);
    const pBoth = F(wBoth, grid.totalW);
    const pTarget = F(wTarget, grid.totalW);
    const pGiven = wCond > 0 ? F(wBoth, wCond) : ZERO;
    const pRev = wTarget > 0 ? F(wBoth, wTarget) : ZERO;
    // İkinci yol doğrulaması: P(A∩B) / P(B) = wBoth / wCond
    if (wCond > 0 && !pBoth.div(pCond).eq(pGiven)) throw new Error('dice check failed');
    return {
      wCond, wBoth, wTarget, totalW: grid.totalW,
      cCond, cBoth, cTarget,
      pCond, pBoth, pTarget, pGiven, pRev,
      unweighted: cCond > 0 ? F(cBoth, cCond) : ZERO,
    };
  }

  // Adil zar alıştırma görevi (Adım 5)
  function genFairDiceTask(r, def) {
    if (def) {
      const g = diceGrid(1);
      const res = evalDiceEvent(g, (c) => c.d1 === 3, (c) => c.sum === 8);
      return {
        condKey: 'd1eq3',
        targetKey: 'sumeq8',
        condLabel: 'İlk zar 3 geldi (d₁ = 3)',
        targetLabel: 'Toplam 8 (d₁ + d₂ = 8)',
        k1: 3, s: 8,
        res,
        note: 'H3 s.38–39 ders notu örneği',
      };
    }
    const g = diceGrid(1);
    const kind = r.pick(['first-sum', 'first-sumge', 'sum-first']);
    for (let tries = 0; tries < 200; tries++) {
      if (kind === 'first-sum') {
        const k1 = r.int(1, 6), s = r.int(k1 + 1, k1 + 6);
        const res = evalDiceEvent(g, (c) => c.d1 === k1, (c) => c.sum === s);
        if (res.cBoth > 0 && res.cBoth < res.cCond && !res.pGiven.eq(res.pRev)) {
          return { condKey: 'custom', targetKey: 'custom', condLabel: `İlk zar ${k1} (d₁ = ${k1})`, targetLabel: `Toplam ${s} (d₁ + d₂ = ${s})`, k1, s, kind, res, condFn: (c) => c.d1 === k1, targetFn: (c) => c.sum === s };
        }
      } else if (kind === 'first-sumge') {
        const k1 = r.int(2, 5), s = r.int(k1 + 2, k1 + 5);
        const res = evalDiceEvent(g, (c) => c.d1 === k1, (c) => c.sum >= s);
        if (res.cBoth > 0 && res.cBoth < res.cCond) {
          return { condKey: 'custom', targetKey: 'custom', condLabel: `İlk zar ${k1} (d₁ = ${k1})`, targetLabel: `Toplam ≥ ${s}`, k1, s, kind, res, condFn: (c) => c.d1 === k1, targetFn: (c) => c.sum >= s };
        }
      } else {
        const s = r.pick([6, 7, 8, 9]), k1 = r.int(Math.max(1, s - 6), Math.min(6, s - 1));
        const res = evalDiceEvent(g, (c) => c.sum === s, (c) => c.d1 === k1);
        if (res.cBoth > 0 && res.cBoth < res.cCond && !res.pGiven.eq(res.pRev)) {
          return { condKey: 'custom', targetKey: 'custom', condLabel: `Toplam ${s} (d₁ + d₂ = ${s})`, targetLabel: `İlk zar ${k1} (d₁ = ${k1})`, k1, s, kind, res, condFn: (c) => c.sum === s, targetFn: (c) => c.d1 === k1 };
        }
      }
    }
    return genFairDiceTask(r, true);
  }

  // Ağırlıklı zar görevi (Adım 6 — Seed 0 = In-class 3 S1 birebir)
  function solveBiasedDice(k, sumMin) {
    const gBiased = diceGrid(k);
    const gFair = diceGrid(1);
    // (a) B: sum >= sumMin, A: both even
    const partA = evalDiceEvent(gBiased, (c) => c.sum >= sumMin, (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0);
    const partAFair = evalDiceEvent(gFair, (c) => c.sum >= sumMin, (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0);
    // (b) B': product is even, A': d1 != d2
    const partB = evalDiceEvent(gBiased, (c) => c.prod % 2 === 0, (c) => c.d1 !== c.d2);
    const partBFair = evalDiceEvent(gFair, (c) => c.prod % 2 === 0, (c) => c.d1 !== c.d2);
    // Kapalı formül bağımsız doğrulaması (partB):
    // P(prod odd) = (1/2) * (3 / (3 + 3k)) = 1 / (2(1 + k))
    const pOddProd = F(1, 2 * (1 + k));
    const pEvenProd = ONE.sub(pOddProd);
    if (!partB.pCond.eq(pEvenProd)) throw new Error('biased dice partB P(B) mismatch');
    // Identical even pairs: (2,2),(4,4),(6,6), each weight k / (18(1+k))
    const pSameEven = F(3 * k, 18 * (1 + k));
    const pDiffGivenEven = pEvenProd.sub(pSameEven).div(pEvenProd);
    if (!partB.pGiven.eq(pDiffGivenEven)) throw new Error('biased dice partB P(A|B) mismatch');
    return { k, sumMin, totalW: gBiased.totalW, pOddD2: F(1, 3 + 3 * k), pEvenD2: F(k, 3 + 3 * k), partA, partAFair, partB, partBFair };
  }

  function genBiasedDice(r, def) {
    if (def) return solveBiasedDice(2, 9);
    const k = r.pick([2, 3]);
    const sumMin = r.pick([8, 9, 10]);
    return solveBiasedDice(k, sumMin);
  }

  // ------------------------------------------------------------------ 3) Çarpma kuralı: urn (H3 s.51)
  function solveUrn(red, white) {
    const N = red + white;
    const pR1 = F(red, N);
    const pW1 = F(white, N);
    const pR2givenR1 = F(red - 1, N - 1);
    const pW2givenR1 = F(white, N - 1);
    const pR2givenW1 = F(red, N - 1);
    const pW2givenW1 = F(white - 1, N - 1);
    const pRR = pR1.mul(pR2givenR1);
    const pRW = pR1.mul(pW2givenR1);
    const pWR = pW1.mul(pR2givenW1);
    const pWW = pW1.mul(pW2givenW1);
    // Bağımsız kontrol: kombinasyon C(red,2)/C(N,2) ve toplam=1
    const combCheck = F(red * (red - 1), N * (N - 1));
    if (!pRR.eq(combCheck)) throw new Error('urn check failed');
    if (!sumF([pRR, pRW, pWR, pWW]).eq(ONE)) throw new Error('urn sum != 1');
    const pRRwithRep = pR1.mul(pR1);
    return { red, white, N, pR1, pW1, pR2givenR1, pW2givenR1, pR2givenW1, pW2givenW1, pRR, pRW, pWR, pWW, pRRwithRep };
  }

  function genUrn(r, def) {
    if (def) return solveUrn(8, 4);
    for (let tries = 0; tries < 200; tries++) {
      const red = r.int(3, 9), white = r.int(3, 8);
      if (red + white > 15 || red === white) continue;
      const u = solveUrn(red, white);
      if (u.pRR.d <= 120n && u.pRR.gt(F(1, 10)) && u.pRR.lt(F(2, 3))) return u;
    }
    return solveUrn(8, 4);
  }

  // ------------------------------------------------------------------ 4) Kayıp anahtar (Joe, H3 s.45–46) + H3 s.44 tablo
  function solveKey(aPct, bPct) {
    const pL = F(aPct, 100);
    const pR = F(bPct, 100);
    const pO = ONE.sub(pL).sub(pR);
    const pLc = ONE.sub(pL);
    const pRgivenLc = pR.div(pLc);
    const pOgivenLc = pO.div(pLc);
    // İkinci yol: b / (b + o)
    if (!pRgivenLc.eq(F(bPct, 100 - aPct))) throw new Error('key check failed');
    if (!pRgivenLc.add(pOgivenLc).eq(ONE)) throw new Error('key sum != 1');
    return { aPct, bPct, oPct: 100 - aPct - bPct, pL, pR, pO, pLc, pRgivenLc, pOgivenLc };
  }

  function genKey(r, def) {
    if (def) return solveKey(40, 40);
    for (let tries = 0; tries < 200; tries++) {
      const a = r.int(2, 8) * 5;
      const b = r.int(2, 8) * 5;
      if (a + b > 85) continue;
      const k = solveKey(a, b);
      if (k.pRgivenLc.d <= 20n && !k.pRgivenLc.eq(F(1, 2))) return k;
    }
    return solveKey(40, 40);
  }

  // ------------------------------------------------------------------ 5) Tuzak soruları
  function buildQuizzes(T, B, U, K, rs) {
    const r0 = T.ctx.rows[0], cF = T.ctx.cols[2];
    const introQ = mcq(
      rs,
      `Tabloda "${r0.name}" (${r0.code}) olduğu bilindiğinde ${cF.name} (${cF.code}) olasılığını hesaplarken payda neden ${T.N} değil ${T.rowTot[0]} olur?`,
      [
        `${r0.code} gerçekleştiği bilindiği için örnek uzay ${r0.code} satırına (${T.rowTot[0]} ${T.ctx.unit}) daralır`,
        `Çünkü tüm ${T.ctx.unit}ların olasılıkları sıfırlanır ve sadece ${cF.code} sütunu kalır`,
        `Çünkü ${T.N} çok büyük bir sayıdır, yaklaşık hesap için ${T.rowTot[0]} alınır`,
        `Payda aslında ${T.N} kalmalıdır; ${T.rowTot[0]} sadece ara adımdır`,
      ],
      0,
      `Koşul olayı (${r0.code}) yeni örnek uzay olur: P(${cF.code}|${r0.code}) = (${T.counts[0][2]}/${T.N}) / (${T.rowTot[0]}/${T.N}) = ${T.counts[0][2]}/${T.rowTot[0]} = ${fStr(T.pFgivenD)}.`,
      {
        1: `Kalan sütun ${cF.code} değil, koşul olan ${r0.code} satırıdır.`,
        2: `Yaklaşım değil, kesin tanım: P(E|F) = P(EF)/P(F) oranında N sadeleşir.`,
        3: `Payda ${T.N} kalırsa bulduğun şey ortak olasılık P(${cF.code}∩${r0.code}) olur, koşullu olasılık değil.`,
      }
    );

    const defQ = mcq(
      rs,
      'P(F) > 0 iken koşullu olasılık için aşağıdakilerden hangisi HER ZAMAN doğrudur?',
      [
        'P(E | F) + P(Eᶜ | F) = 1',
        'P(E | F) + P(E | Fᶜ) = 1',
        'P(E | F) = P(F | E)',
        'P(E | F) = P(E ∩ F)',
      ],
      0,
      'P(·|F) tek başına bir olasılık fonksiyonudur (Prop. 5.1, H5 s.23): koşul F sabitken olay ve tümleyeni toplamı 1 eder.',
      {
        1: 'Koşulu değiştirip toplamak 1 etmez! Örn. E = S ise P(S|F) + P(S|Fᶜ) = 1 + 1 = 2.',
        2: `Genelde P(E|F) ≠ P(F|E): örneğimizde P(${cF.code}|${r0.code}) = ${fStr(T.pFgivenD)} iken P(${r0.code}|${cF.code}) = ${fStr(T.pDgivenF)}.`,
        3: 'P(F)\'ye bölmeyi unutursan ortak olasılık P(E∩F) bulursun.',
      },
      { optw: 220 }
    );

    const moreInt = T.pFgivenN.gt(T.pFgivenD);
    const s7CompQ = mcq(
      rs,
      `P(${cF.code} | ${r0.code}) = ${fDec(T.pFgivenD)} ve P(${cF.code} | ${T.ctx.rows[1].code}) = ${fDec(T.pFgivenN)}. Hangi grupta ${cF.name} seçilme olasılığı daha yüksektir?`,
      [
        moreInt ? `${T.ctx.rows[1].name} (${fDec(T.pFgivenN)} > ${fDec(T.pFgivenD)})` : `${r0.name} (${fDec(T.pFgivenD)} > ${fDec(T.pFgivenN)})`,
        moreInt ? `${r0.name} (${fDec(T.pFgivenD)} > ${fDec(T.pFgivenN)})` : `${T.ctx.rows[1].name} (${fDec(T.pFgivenN)} > ${fDec(T.pFgivenD)})`,
        'İkisi eşittir; çünkü aynı kabin sütununa bakıyoruz',
        'Karşılaştırılamaz; satır toplamları farklıdır',
      ],
      0,
      `Koşullu olasılıklar her grubu kendi toplamına bölerek oranlar: ${moreInt ? `${fDec(T.pFgivenN)} > ${fDec(T.pFgivenD)}` : `${fDec(T.pFgivenD)} > ${fDec(T.pFgivenN)}`}.`,
      {
        1: 'Sayısal değerleri karşılaştır: büyük olan koşullu olasılık daha yüksek eğilim gösterir.',
        2: 'Aynı sütun olsa da satırlardaki oranlar farklıdır.',
        3: 'Satır toplamları farklı olduğu için zaten ham sayıları değil koşullu olasılıkları karşılaştırıyoruz!',
      }
    );

    // Adım 9: 5 soruluk tuzak quiz'i
    const trapQuiz = [
      // 1. P(F|D) vs P(D|F)
      mcq(
        rs,
        `Tablomuzda n(${cF.code}∩${r0.code}) = ${T.counts[0][2]}, n(${r0.code}) = ${T.rowTot[0]}, n(${cF.code}) = ${T.colTot[2]}, N = ${T.N}. P(${r0.code} | ${cF.code}) nedir?`,
        [
          `${fStr(T.pDgivenF)} (= ${T.counts[0][2]}/${T.colTot[2]})`,
          `${fStr(T.pFgivenD)} (= ${T.counts[0][2]}/${T.rowTot[0]})`,
          `${fStr(T.pFandD)} (= ${T.counts[0][2]}/${T.N})`,
          `${fStr(T.pD)} (= ${T.rowTot[0]}/${T.N})`,
        ],
        0,
        `Koşul sağdaki olaydır (${cF.code}): payda n(${cF.code}) = ${T.colTot[2]} ⇒ ${T.counts[0][2]}/${T.colTot[2]} = ${fStr(T.pDgivenF)}.`,
        {
          1: `Ters yön tuzağı! ${T.counts[0][2]}/${T.rowTot[0]} = P(${cF.code} | ${r0.code}) olur, P(${r0.code} | ${cF.code}) değil.`,
          2: `Ortak olasılık tuzağı! ${T.counts[0][2]}/${T.N} = P(${r0.code} ∩ ${cF.code}); payda N değil n(${cF.code}) olmalı.`,
          3: `Bu koşulsuz marjinal P(${r0.code}) değeridir.`,
        },
        { optw: 190 }
      ),
      // 2. Birleşim koşulu (Vize S7b tuzağı)
      mcq(
        rs,
        `Premium grupta (${T.ctx.cols[1].code} ∪ ${cF.code}, toplam ${T.nUnion} ${T.ctx.unit}) ${r0.code} olma olasılığı P(${r0.code} | ${T.ctx.cols[1].code} ∪ ${cF.code}) için hangi kesir doğrudur?`,
        [
          `${fStr(T.pDgivenUnion)} (= ${T.nDUnion}/${T.nUnion})`,
          `${fStr(T.pDandUnion)} (= ${T.nDUnion}/${T.N})`,
          `${fStr(T.pUnionGivenD)} (= ${T.nDUnion}/${T.rowTot[0]})`,
          `${fStr(T.pUnion)} (= ${T.nUnion}/${T.N})`,
        ],
        0,
        `İki sütun birleşince yeni örnek uzay ${T.nUnion} olur; içindeki ${r0.code} sayısı ${T.nDUnion} ⇒ ${T.nDUnion}/${T.nUnion} = ${fStr(T.pDgivenUnion)}.`,
        {
          1: `Payda ${T.N} olursa ortak olasılık P(${r0.code} ∩ (${T.ctx.cols[1].code}∪${cF.code})) bulunur.`,
          2: `Ters yön: bu P(${T.ctx.cols[1].code} ∪ ${cF.code} | ${r0.code}) olur (payda ${r0.code} toplamı ${T.rowTot[0]}).`,
          3: `Bu yalnızca koşul olayının olasılığı P(${T.ctx.cols[1].code} ∪ ${cF.code}).`,
        },
        { optw: 190 }
      ),
      // 3. Ağırlıklı uzay tuzağı (In-class 3)
      mcq(
        rs,
        `Hileli zarda (d₁ adil, d₂'de çiftler teklerin ${B.k} katı olası) "toplam ≥ ${B.sumMin}" bilindiğinde ikisinin de çift olma olasılığı neden ${fStr(B.partAFair.pGiven)} değil ${fStr(B.partA.pGiven)} olur?`,
        [
          'Koşul kümesindeki sonuçlar eşit olasılıklı değildir; hücre sayısı değil ağırlık toplamları oranlanır',
          'Çünkü koşullu olasılıkta hileli zar adil hale gelir',
          'Çünkü çift sonuçların sayısı değişir ve yeni hücreler eklenir',
          'Çünkü toplam ağırlık her zaman 36 alınır',
        ],
        0,
        `Ağırlıklı uzayda P(A|B) = P(A∩B)/P(B) = (${B.partA.wBoth}/${B.totalW}) / (${B.partA.wCond}/${B.totalW}) = ${B.partA.wBoth}/${B.partA.wCond} = ${fStr(B.partA.pGiven)}. Eşit saysaydın ${B.partAFair.cBoth}/${B.partAFair.cCond} = ${fStr(B.partAFair.pGiven)} bulurdun (yanlış!).`,
        {
          1: 'Koşullama ağırlıkları eşitlemez; A içindeki noktalar orijinal ağırlıklarıyla orantılı kalır (H3 s.42).',
          2: 'Örnek uzayın hücreleri aynı (36 çift), değişen yalnızca hücrelerin ağırlıklarıdır.',
          3: `Bu örnekte toplam ağırlık 6 × (3 + 3·${B.k}) = ${B.totalW}'tür, 36 değil.`,
        }
      ),
      // 4. Çarpma kuralı — yerine koymadan
      mcq(
        rs,
        `${U.red} kırmızı, ${U.white} beyaz toptan yerine koymadan 2 top çekiliyor. İkisinin de kırmızı olma olasılığı P(R₁R₂) hangisidir?`,
        [
          `${fStr(U.pRR)} = (${U.red}/${U.N})·(${U.red - 1}/${U.N - 1})`,
          `${fStr(U.pRRwithRep)} = (${U.red}/${U.N})·(${U.red}/${U.N})`,
          `${fStr(U.pR2givenR1)} = ${U.red - 1}/${U.N - 1}`,
          `${fStr(F(U.red - 1, U.N))} = (${U.red - 1})/${U.N}`,
        ],
        0,
        `Çarpma kuralı: P(R₁R₂) = P(R₁)·P(R₂|R₁) = (${U.red}/${U.N})·(${U.red - 1}/${U.N - 1}) = ${fStr(U.pRR)}.`,
        {
          1: 'Bu yerine KOYARAK çekiliş olur; ilk top geri konmadığı için ikinci çekilişte pay ve payda 1 azalır.',
          2: 'Bu yalnızca 2. adımın koşullu olasılığı P(R₂|R₁); ilk çekiliş P(R₁) ile çarpmayı unutma!',
          3: 'İlk top çıkınca toplam top sayısı da 1 azalır (N − 1), ayrıca P(R₁) ile çarpılmalıdır.',
        },
        { optw: 220 }
      ),
      // 5. İki madeni para (H3 s.47) — koşul kümesi farkı
      mcq(
        rs,
        'Adil bir madeni para 2 kez atılıyor. "İlk atış tura" iken ikisinin de tura olması 1/2, ama "en az bir tura" iken neden 1/3\'tür?',
        [
          'Koşul kümeleri farklıdır: {TT, TY} (2 sonuç) vs {TT, TY, YT} (3 sonuç)',
          'İkinci soruda paranın hileli olduğu varsayılır',
          'Her iki soruda da cevap aslında 1/2\'dir',
          'Çünkü P(TT) = 1/3\'tür',
        ],
        0,
        'Koşulun tam olarak hangi sonuçları içerdiğini yaz: "ilk tura" = {TT, TY} → 1/2; "en az bir tura" = {TT, TY, YT} → 1/3 (H3 s.47).',
        {
          1: 'İki soruda da para adildir ve 4 sonuç eşit olasılıklıdır.',
          2: 'Hayır! {TT, TY, YT} üç eşit olasılıklı sonuç içerir, yalnız TT uygundur ⇒ 1/3.',
          3: 'Koşulsuz P(TT) = 1/4\'tür; 1/3, "en az bir tura" koşulu altındaki değerdir.',
        }
      ),
    ];

    return { introQ, defQ, s7CompQ, trapQuiz };
  }

  // ------------------------------------------------------------------ senaryo üreticisi (saf, DOM yok)
  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;

    const table = def ? solveTable(MIDTERM_S7, TABLE_CTXS[0]) : genTable(r);
    const fairDice = genFairDiceTask(r, def);
    const biasedDice = genBiasedDice(r, def);
    const urn = genUrn(r, def);
    const key = genKey(r, def);
    const quizzes = buildQuizzes(table, biasedDice, urn, key, rs);
    // H3 s.44 kasaba tablosu (sabit karşılaştırma notu)
    const town = { counts: [[460, 40], [140, 260]], pMgivenE: F(23, 30), pEgivenM: F(23, 25) };

    return {
      seed,
      def,
      table,
      fairDice,
      biasedDice,
      urn,
      key,
      town,
      introQ: quizzes.introQ,
      defQ: quizzes.defQ,
      s7CompQ: quizzes.s7CompQ,
      trapQuiz: quizzes.trapQuiz,
    };
  }

  // ================================================================== DOM & Stil
  const STEPS = [
    { t: 'Daralan uzay', sc: true },
    { t: 'Tanım ve formül', sc: true },
    { t: 'P(F|D) vs P(D|F)', sc: true },
    { t: 'Vize S7 · Tablo', sc: true },
    { t: 'İki zar 6×6', sc: true },
    { t: 'Hileli zar · In-class 3', sc: true },
    { t: 'Çarpma kuralı · Ağaç', sc: true },
    { t: 'Sıra sende', sc: true },
    { t: 'Özet ve tuzaklar', sc: true },
  ];

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('walk-cond-css')) return;
    const st = document.createElement('style');
    st.id = 'walk-cond-css';
    st.textContent = `
      .wc-tbl { border-collapse: collapse; width: 100%; font-size: 13.5px; background: var(--card); }
      .wc-tbl th, .wc-tbl td { border: 1px solid var(--line); padding: 6px 8px; text-align: center; transition: opacity .18s, background .18s; }
      .wc-tbl th { background: var(--acc-soft); font-weight: 600; }
      .wc-tbl th.wc-click { cursor: pointer; }
      .wc-tbl th.wc-click:hover { outline: 2px solid var(--acc); outline-offset: -2px; }
      .wc-tbl .wc-dim { opacity: 0.22; }
      .wc-tbl .wc-in { background: var(--acc-soft); color: var(--ink); font-weight: 600; }
      .wc-tbl .wc-hit { background: var(--good-soft); color: var(--good); font-weight: 750; outline: 2px solid var(--good); outline-offset: -2px; }
      .wc-tbl .wc-tot { background: var(--code); font-family: var(--mono); font-weight: 700; }
      .wc-tbl .wc-tot.wc-den { background: var(--acc); color: #fff; }
      .wc-pills { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
      .wc-pill { font: 600 12.5px var(--font); padding: 5px 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
      .wc-pill:hover { border-color: var(--acc); }
      .wc-pill.on { background: var(--acc); border-color: var(--acc); color: #fff; }
      .wc-pill.on-g { background: var(--good); border-color: var(--good); color: #fff; }
      .wc-meter { height: 14px; border-radius: 7px; background: var(--line); overflow: hidden; display: flex; margin: 6px 0; }
      .wc-meter > div { transition: width .25s; height: 100%; }
      .wc-grid6 { border-collapse: collapse; margin: 0 auto; font-family: var(--mono); font-size: 11.5px; }
      .wc-grid6 th, .wc-grid6 td { border: 1px solid var(--line); padding: 3px 5px; text-align: center; min-width: 44px; transition: opacity .15s, background .15s; }
      .wc-grid6 th { background: var(--acc-soft); font-family: var(--font); font-size: 11px; }
      .wc-grid6 td.wc-dim { opacity: 0.2; }
      .wc-grid6 td.wc-cond { background: var(--acc-soft); color: var(--ink); font-weight: 600; }
      .wc-grid6 td.wc-both { background: var(--good-soft); color: var(--good); font-weight: 750; outline: 2px solid var(--good); outline-offset: -2px; }
      .wc-grid6 .wc-wb { display: block; font-size: 9.5px; color: var(--muted); font-weight: 600; }
      .wc-grid6 td.wc-both .wc-wb { color: var(--good); }
      .wc-grid6 td.wc-w2 { box-shadow: inset 0 -3px 0 var(--c-acc); }
      .wc-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; margin: 10px 0; }
      .wc-kpi > div { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; }
      .wc-kpi .kl { font-size: 11.5px; color: var(--muted); }
      .wc-kpi .kv { font: 700 18px var(--mono); margin-top: 2px; }
      .wc-tree-leaf { cursor: pointer; }
      .wc-tree-leaf:hover rect { stroke: var(--acc); stroke-width: 2.2; }
      @media (max-width: 480px) {
        .wc-grid6 th, .wc-grid6 td { min-width: 36px; padding: 2px 3px; font-size: 10.5px; }
        .wc-tbl th, .wc-tbl td { padding: 4px 5px; font-size: 12px; }
      }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const fracHtml = (a, b) => `<span class="w-frac"><span>${a}</span><span>${b}</span></span>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  // Kesir veya 4 ondalık kabul eden girdi kontrolü
  function mountFracQ(slot, sp, onOk) {
    slot.className = 'w-q';
    const ph = sp.intOnly ? 'tam sayı' : 'örn. 9/170 veya 0.0529';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" autocomplete="off" spellcheck="false" placeholder="${ph}" style="width:${sp.intOnly ? '110px' : '165px'}" aria-label="cevap">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Kontrol</button><button class="btn ghost sm">Göster</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const raw = inp.value;
      const parsed = Frac.parse(raw);
      if (!parsed) { fb.className = 'w-fb bad'; fb.innerHTML = 'Geçerli bir kesir (örn. 9/170) ya da sayı (örn. 0.0529) yaz.'; return; }
      const chk = PT.checkNum(raw, sp.ans, sp.tol);
      if (chk.ok) { ok('✓ ' + (sp.ok || `Doğru: ${fShow(F(sp.ans))}`)); return; }
      const tr = (sp.traps || []).find((t) => t[0](parsed));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Henüz değil; pay ve paydayı tekrar kontrol et.');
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

  function chainQ(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountFracQ($(el, '#wq' + (i + 1)), sp, () => {
      if (sp.after) sp.after();
      if (++solved === specs.length && done) done();
    }));
  }

  // Etkileşimli çapraz tablo HTML'i
  function renderCrossTable(T, condKey, targetKey, clickable) {
    const ctx = T.ctx;
    const inCond = (i, j) => {
      if (condKey === 'ALL') return true;
      if (condKey === 'R0') return i === 0;
      if (condKey === 'R1') return i === 1;
      if (condKey === 'C0') return j === 0;
      if (condKey === 'C1') return j === 1;
      if (condKey === 'C2') return j === 2;
      if (condKey === 'U') return j === 1 || j === 2;
      return true;
    };
    const inTarget = (i, j) => {
      if (targetKey === 'R0') return i === 0;
      if (targetKey === 'R1') return i === 1;
      if (targetKey === 'C0') return j === 0;
      if (targetKey === 'C1') return j === 1;
      if (targetKey === 'C2') return j === 2;
      if (targetKey === 'U') return j === 1 || j === 2;
      return false;
    };
    const rowDim = (i) => (condKey === 'R0' && i !== 0) || (condKey === 'R1' && i !== 1);
    const colDim = (j) => (condKey === 'C0' && j !== 0) || (condKey === 'C1' && j !== 1) || (condKey === 'C2' && j !== 2) || (condKey === 'U' && j === 0);
    const clk = clickable ? ' wc-click' : '';

    let h = `<div class="w-tblwrap"><table class="wc-tbl"><thead><tr><th>${ctx.rowTitle} \\ ${ctx.colTitle}</th>`;
    ctx.cols.forEach((c, j) => {
      h += `<th class="${clk}${colDim(j) ? ' wc-dim' : ''}" data-cond="C${j}" title="Koşul olarak seç">${c.name} (${c.code})</th>`;
    });
    h += `<th class="${clk}" data-cond="ALL" title="Tüm örnek uzay">Toplam</th></tr></thead><tbody>`;
    ctx.rows.forEach((rw, i) => {
      h += `<tr><th class="${clk}${rowDim(i) ? ' wc-dim' : ''}" data-cond="R${i}" title="Koşul olarak seç">${rw.name} (${rw.code})</th>`;
      ctx.cols.forEach((_, j) => {
        const cOn = inCond(i, j);
        const tOn = inTarget(i, j);
        const cls = !cOn ? 'wc-dim' : tOn ? 'wc-hit' : condKey !== 'ALL' ? 'wc-in' : '';
        h += `<td class="num ${cls}">${T.counts[i][j]}</td>`;
      });
      const rDen = (condKey === 'R0' && i === 0) || (condKey === 'R1' && i === 1);
      h += `<td class="wc-tot${rowDim(i) ? ' wc-dim' : ''}${rDen ? ' wc-den' : ''}">${T.rowTot[i]}</td></tr>`;
    });
    h += `<tr><th>Toplam</th>`;
    ctx.cols.forEach((_, j) => {
      const cDen = (condKey === 'C0' && j === 0) || (condKey === 'C1' && j === 1) || (condKey === 'C2' && j === 2) || (condKey === 'U' && (j === 1 || j === 2));
      h += `<td class="wc-tot${colDim(j) ? ' wc-dim' : ''}${cDen ? ' wc-den' : ''}">${T.colTot[j]}</td>`;
    });
    h += `<td class="wc-tot${condKey === 'ALL' ? ' wc-den' : ' wc-dim'}">${T.N}</td></tr></tbody></table></div>`;
    return h;
  }

  /* ---------------- 1 · Daralan örnek uzay sezgisi */
  function s1(el, sc) {
    const T = sc.table, ctx = T.ctx;
    const r0 = ctx.rows[0], r1 = ctx.rows[1], c0 = ctx.cols[0], c1 = ctx.cols[1], c2 = ctx.cols[2];
    const conds = [
      { k: 'ALL', lbl: `Tümü (S = ${T.N})`, name: 'S (tüm kayıtlar)', den: T.N, defT: 'C2' },
      { k: 'R0', lbl: `Koşul: ${r0.code} (${T.rowTot[0]})`, name: r0.code, den: T.rowTot[0], defT: 'C2' },
      { k: 'R1', lbl: `Koşul: ${r1.code} (${T.rowTot[1]})`, name: r1.code, den: T.rowTot[1], defT: 'C2' },
      { k: 'C2', lbl: `Koşul: ${c2.code} (${T.colTot[2]})`, name: c2.code, den: T.colTot[2], defT: 'R0' },
      { k: 'U', lbl: `Koşul: ${c1.code}∪${c2.code} (${T.nUnion})`, name: `${c1.code}∪${c2.code}`, den: T.nUnion, defT: 'R0' },
    ];
    let curC = 'R0', curT = 'C2';

    el.innerHTML = `${kick('Sezgi · İndirgenmiş örnek uzay')}<h2>Koşullu olasılık = evreni daraltmak</h2>
      <p>Rastgele bir kişi seçtiğimizde başlangıçta herkes adaydır (<b>${T.N} ${ctx.unit}</b>). Ama bize bir <b>koşul bilgisi</b> verilirse (ör. “uçuş İç Hat”), koşula uymayan herkes <b>elenir</b> ve geriye kalanlar <b>yeni örnek uzay</b> olur.</p>
      <p>${ctx.intro} ${sc.def ? '<span class="w-note">(1. Vize S7 verisi)</span>' : '<span class="w-note">(rastgele üretilen tablo)</span>'} Aşağıda bir <b>koşul olayına</b> tıkla (ya da doğrudan tablonun satır/sütun başlığına bas) — diğer satır/sütunların nasıl söndüğünü ve paydanın nasıl değiştiğini izle:</p>
      <div class="w-box">
        <div class="w-note"><b>1. Koşul olayı (bilinen — payda):</b></div>
        <div class="wc-pills" id="cpills"></div>
        <div id="tbl1"></div>
        <div class="wc-kpi" id="kpi1"></div>
        <div class="w-note" id="barLbl1"></div>
        <div class="wc-meter" id="bar1"></div>
      </div>
      <div class="w-callout"><b>Altın kural:</b> Koşul çizgisinin (<code>|</code>) <b>sağındaki</b> olay yeni evrendir — yani <b>payda</b> daima koşul olayının toplamıdır.</div>
      <div id="m1"></div>`;

    const labelOf = (k) => ({ R0: r0.code, R1: r1.code, C0: c0.code, C1: c1.code, C2: c2.code, U: `${c1.code}∪${c2.code}`, ALL: 'S' }[k]);
    function calcSlice(ck, tk) {
      let den = 0, num = 0;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
        const inC = ck === 'ALL' || (ck === 'R0' && i === 0) || (ck === 'R1' && i === 1) || (ck === 'C0' && j === 0) || (ck === 'C1' && j === 1) || (ck === 'C2' && j === 2) || (ck === 'U' && j >= 1);
        const inT = (tk === 'R0' && i === 0) || (tk === 'R1' && i === 1) || (tk === 'C0' && j === 0) || (tk === 'C1' && j === 1) || (tk === 'C2' && j === 2);
        if (inC) { den += T.counts[i][j]; if (inT) num += T.counts[i][j]; }
      }
      return { num, den, prob: F(num, den) };
    }

    function draw() {
      $(el, '#cpills').innerHTML = conds.map((c) => `<button class="wc-pill${curC === c.k ? ' on' : ''}" data-c="${c.k}">${c.lbl}</button>`).join('');
      $(el, '#tbl1').innerHTML = renderCrossTable(T, curC, curT, true);
      const sl = calcSlice(curC, curT);
      const tLbl = labelOf(curT), cLbl = labelOf(curC);
      const expr = curC === 'ALL' ? `P(${tLbl})` : `P(${tLbl} | ${cLbl})`;
      $(el, '#kpi1').innerHTML = `
        <div><div class="kl">Yeni evren (payda)</div><div class="kv" style="color:var(--acc)">${sl.den} <small class="w-note">/ ${T.N}</small></div></div>
        <div><div class="kl">İstenen kesişim (pay)</div><div class="kv" style="color:var(--good)">${sl.num}</div></div>
        <div><div class="kl">${expr}</div><div class="kv">${fStr(sl.prob)} <small class="w-note">≈ ${fDec(sl.prob)}</small></div></div>`;
      const keepPct = (sl.den / T.N) * 100;
      const hitPct = (sl.num / T.N) * 100;
      $(el, '#barLbl1').innerHTML = `Tüm ${T.N} ${ctx.unit} içinde: <b style="color:var(--good)">${sl.num} hedef∩koşul</b> · <b style="color:var(--acc)">${sl.den - sl.num} kalan koşul</b> · <span class="w-note">${T.N - sl.den} elendi</span>`;
      $(el, '#bar1').innerHTML = `<div style="width:${hitPct}%;background:var(--good)"></div><div style="width:${keepPct - hitPct}%;background:var(--acc);opacity:.45"></div>`;

      el.querySelectorAll('#cpills button').forEach((b) => (b.onclick = () => {
        curC = b.dataset.c;
        const found = conds.find((x) => x.k === curC);
        curT = found ? found.defT : (curC.startsWith('R') ? 'C2' : 'R0');
        draw();
      }));
      el.querySelectorAll('#tbl1 th[data-cond]').forEach((th) => (th.onclick = () => {
        curC = th.dataset.cond;
        curT = curC.startsWith('C') ? 'R0' : 'C2';
        draw();
      }));
    }
    draw();
    mountMcq($(el, '#m1'), sc.introQ);
  }

  /* ---------------- 2 · Tanım ve tıklanabilir formül */
  function s2(el, sc) {
    const T = sc.table, r0 = T.ctx.rows[0].code, c2 = T.ctx.cols[2].code;
    el.innerHTML = `${kick('Tanım · Eq. 2.1 (H3 s.40)')}<h2>Formülün üç parçası</h2>
      <p>Koşullu olasılık tanımı, az önce tabloda gördüğümüz daraltmanın genel hâlidir. Her parçaya dokunarak neyi temsil ettiğini gör:</p>
      <div class="w-box">
        <div class="w-formula">
          <span class="w-part w-conf" data-p="lhs">P(E | F)</span> =
          ${fracHtml('<span class="w-part w-var" data-p="num">P(E ∩ F)</span>', '<span class="w-part w-acc" data-p="den">P(F)</span>')}
          <span class="w-note" style="font-size:13px;margin-left:10px">(P(F) &gt; 0)</span>
        </div>
        <div class="w-cards">
          <div class="w-card" data-p="lhs" style="--c:var(--c-conf)"><div class="w-conf">P(E | F) · Okunuş</div><p class="w-note">“F gerçekleştiği bilindiğine göre E'nin olasılığı.” Çizginin sağı <b>bilinen koşul</b>, solu <b>sorulan olay</b>.</p></div>
          <div class="w-card" data-p="num" style="--c:var(--c-var)"><div class="w-var">P(E ∩ F) · Pay (kesişim)</div><p class="w-note">Hem E hem F'nin birlikte gerçekleşmesi. Tablomuzda ${T.counts[0][2]}/${T.N} = ${fStr(T.pFandD)}.</p></div>
          <div class="w-card" data-p="den" style="--c:var(--c-acc)"><div class="w-acc">P(F) · Payda (yeni evren)</div><p class="w-note">Koşul olayının olasılığı (sıfırdan büyük olmalı). Tablomuzda P(${r0}) = ${T.rowTot[0]}/${T.N} = ${fStr(T.pD)}.</p></div>
        </div>
      </div>
      <div class="w-box">
        <p style="margin-top:0"><b>Neden N sadeleşir?</b> Eşit olasılıklı ${T.N} kayıt üzerinde:</p>
        <div class="w-formula" style="font-size:17px">
          P(${c2} | ${r0}) = ${fracHtml(`${T.counts[0][2]} / ${T.N}`, `${T.rowTot[0]} / ${T.N}`)} = ${fracHtml(T.counts[0][2], T.rowTot[0])} = <b>${fStr(T.pFgivenD)}</b> ≈ ${fDec(T.pFgivenD)}
        </div>
        <p class="w-note" style="margin-bottom:0">Ancak sonuçlar eşit olasılıklı <b>değilse</b> (Adım 6'daki hileli zar gibi) hücre sayıları değil doğrudan olasılıklar/ağırlıklar bölünür!</p>
      </div>
      <details><summary>Proposition 5.1 (H5 s.23): P(· | F) başlı başına bir olasılık fonksiyonudur</summary>
        <p>F sabit tutulduğunda tüm olasılık kuralları geçerlidir: <code>0 ≤ P(E|F) ≤ 1</code>, <code>P(S|F) = 1</code>, <code>P(Eᶜ|F) = 1 − P(E|F)</code>. Örneğimizde P(${c2}ᶜ | ${r0}) = 1 − ${fStr(T.pFgivenD)} = <b>${fStr(T.pNotFgivenD)}</b>. Ama dikkat: <b>P(E|F) + P(E|Fᶜ) ≠ 1</b>!</p>
      </details>
      <div id="m2"></div>`;
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    mountMcq($(el, '#m2'), sc.defQ);
  }

  /* ---------------- 3 · P(F|D) vs P(D|F) aynı tabloda */
  function s3(el, sc) {
    const T = sc.table, r0 = T.ctx.rows[0], c2 = T.ctx.cols[2];
    let dir = 'FD';
    el.innerHTML = `${kick('En büyük sınav tuzağı')}<h2>P(${c2.code} | ${r0.code}) ile P(${r0.code} | ${c2.code}) aynı şey değildir!</h2>
      <p>İki olasılığın <b>payı birebir aynıdır</b> (kesişim hücresi: <b>${T.counts[0][2]}</b> ${T.ctx.unit}). Ama <b>paydaları farklıdır</b>: birinde satıra (${T.rowTot[0]}), diğerinde sütuna (${T.colTot[2]}) böleriz.</p>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="dirSeg">
            <button data-d="FD" class="on">P(${c2.code} | ${r0.code}) · Satır koşulu</button>
            <button data-d="DF">P(${r0.code} | ${c2.code}) · Sütun koşulu</button>
          </span>
          <span class="w-note" id="dirDesc"></span>
        </div>
        <div id="tbl3"></div>
        <svg class="w-chart" id="cmpSvg3" viewBox="0 0 680 115" role="img" aria-label="İki yönün karşılaştırması" style="margin-top:10px"></svg>
      </div>
      <p><b>Şimdi ikisini de hesapla</b> <span class="w-note">(kesir ya da 4 ondalık)</span>:</p>
      ${qslots(2)}<div id="done3"></div>`;

    function drawDir() {
      const isFD = dir === 'FD';
      $(el, '#tbl3').innerHTML = renderCrossTable(T, isFD ? 'R0' : 'C2', isFD ? 'C2' : 'R0', false);
      $(el, '#dirDesc').innerHTML = isFD
        ? `“${r0.name}” satırına (${T.rowTot[0]}) bölünüyor`
        : `“${c2.name}” sütununa (${T.colTot[2]}) bölünüyor`;
      const v1 = T.pFgivenD.toNumber(), v2 = T.pDgivenF.toNumber();
      const maxV = Math.max(v1, v2, 0.35);
      const bx = 175, bw = 390;
      const w1 = Math.max(4, (v1 / maxV) * bw), w2 = Math.max(4, (v2 / maxV) * bw);
      $(el, '#cmpSvg3').innerHTML = `
        <text x="${bx - 10}" y="34" text-anchor="end" style="fill:var(--ink);font-weight:700;font-size:13px">P(${c2.code} | ${r0.code})</text>
        <rect x="${bx}" y="18" width="${bw}" height="24" rx="6" fill="var(--line)" opacity=".45"/>
        <rect x="${bx}" y="18" width="${w1.toFixed(1)}" height="24" rx="6" fill="${isFD ? 'var(--good)' : 'var(--acc)'}" opacity="${isFD ? '0.9' : '0.45'}"/>
        <text x="${(bx + w1 + 8).toFixed(1)}" y="34" style="fill:var(--ink);font-family:var(--mono);font-size:12px;font-weight:700">${T.counts[0][2]}/${T.rowTot[0]} = ${fStr(T.pFgivenD)} (${fPct(T.pFgivenD)})</text>
        <text x="${bx - 10}" y="76" text-anchor="end" style="fill:var(--ink);font-weight:700;font-size:13px">P(${r0.code} | ${c2.code})</text>
        <rect x="${bx}" y="60" width="${bw}" height="24" rx="6" fill="var(--line)" opacity=".45"/>
        <rect x="${bx}" y="60" width="${w2.toFixed(1)}" height="24" rx="6" fill="${!isFD ? 'var(--good)' : 'var(--acc)'}" opacity="${!isFD ? '0.9' : '0.45'}"/>
        <text x="${(bx + w2 + 8).toFixed(1)}" y="76" style="fill:var(--ink);font-family:var(--mono);font-size:12px;font-weight:700">${T.counts[0][2]}/${T.colTot[2]} = ${fStr(T.pDgivenF)} (${fPct(T.pDgivenF)})</text>
        <text x="${bx}" y="104" style="fill:var(--muted);font-size:11.5px">Aynı pay (${T.counts[0][2]}), farklı payda (${T.rowTot[0]} vs ${T.colTot[2]}) → oran ${(Math.max(v1, v2) / Math.min(v1, v2)).toFixed(1)}× farklı!</text>`;
    }
    el.querySelectorAll('#dirSeg button').forEach((b) => (b.onclick = () => {
      dir = b.dataset.d;
      el.querySelectorAll('#dirSeg button').forEach((x) => x.classList.toggle('on', x === b));
      drawDir();
    }));
    drawDir();

    chainQ(el, [
      {
        label: `① P(${c2.code} | ${r0.code}) = (${r0.name} iken ${c2.name} olasılığı) =`,
        ans: T.pFgivenD,
        show: fStr(T.pFgivenD),
        sol: `${T.counts[0][2]}/${T.rowTot[0]} = <b>${fShow(T.pFgivenD)}</b>`,
        ok: `${T.counts[0][2]}/${T.rowTot[0]} = <b>${fShow(T.pFgivenD)}</b>. Payda ${r0.code} toplamı (${T.rowTot[0]}).`,
        traps: [
          [(u) => fracEq(u, T.pDgivenF), `Ters yönü hesapladın! ${fStr(T.pDgivenF)} = P(${r0.code} | ${c2.code}). Burada koşul ${r0.code} (${T.rowTot[0]}).`],
          [(u) => fracEq(u, T.pFandD), `Bu ortak olasılık P(${c2.code}∩${r0.code}) = ${T.counts[0][2]}/${T.N}. Koşul ${r0.code} olduğu için payda ${T.rowTot[0]}.`],
        ],
      },
      {
        label: `② P(${r0.code} | ${c2.code}) = (${c2.name} iken ${r0.name} olasılığı) =`,
        ans: T.pDgivenF,
        show: fStr(T.pDgivenF),
        sol: `${T.counts[0][2]}/${T.colTot[2]} = <b>${fShow(T.pDgivenF)}</b>`,
        ok: `${T.counts[0][2]}/${T.colTot[2]} = <b>${fShow(T.pDgivenF)}</b>. Aynı pay (${T.counts[0][2]}), ama payda ${c2.code} toplamı (${T.colTot[2]}).`,
        traps: [
          [(u) => fracEq(u, T.pFgivenD), `Ters yön! Koşul şimdi ${c2.code} (toplam ${T.colTot[2]}).`],
          [(u) => fracEq(u, T.pFandD), `Payda ${T.N} değil ${T.colTot[2]} olmalı.`],
        ],
      },
    ], () => {
      $(el, '#done3').innerHTML = `<div class="w-callout"><b>Önemli sonuç:</b> P(${c2.code}|${r0.code}) = ${fStr(T.pFgivenD)} ≠ P(${r0.code}|${c2.code}) = ${fStr(T.pDgivenF)}. Sınavda “given that …” (… olduğu bilindiğine göre) ifadesini her zaman <b>paydaya</b> yaz!</div>`;
    });
  }

  /* ---------------- 4 · Vize S7 tam çözüm (a ve b: birleşim koşulu) */
  function s4(el, sc) {
    const T = sc.table, ctx = T.ctx;
    const r0 = ctx.rows[0], r1 = ctx.rows[1], c1 = ctx.cols[1], c2 = ctx.cols[2];
    el.innerHTML = `${kick(sc.def ? '1. Vize S7 · Birebir çözüm' : 'Vize S7 kalıbı · Yeni sayılar')}<h2>Birleşim koşulu: P(${r0.code} | ${c1.code} ∪ ${c2.code})</h2>
      <div class="w-quote"><b>(a)</b> P(${c2.code} | ${r0.code}) ve P(${c2.code} | ${r1.code}) değerlerini bul ve karşılaştır.<br>
      <b>(b)</b> ${ctx.unionName} (${c1.code} ∪ ${c2.code}) grubundaki tüm ${ctx.unit}lar arasından seçilen birinin ${r0.name} olma olasılığı P(${r0.code} | ${c1.code} ∪ ${c2.code}) nedir?</div>
      <div class="w-box">
        <div class="w-row" style="margin-bottom:8px">
          <span class="w-note">Tabloda odaklan:</span>
          <span class="w-seg" id="v4Seg">
            <button data-v="R0">(a) ${r0.code} satırı</button>
            <button data-v="R1">(a) ${r1.code} satırı</button>
            <button data-v="U" class="on">(b) ${c1.code} ∪ ${c2.code} sütunları</button>
          </span>
        </div>
        <div id="tbl4"></div>
      </div>
      <p><b>Adım adım çöz:</b></p>
      ${qslots(4)}
      <div id="m4"></div>
      <div id="done4"></div>`;

    const drawTbl = (v) => {
      $(el, '#tbl4').innerHTML = renderCrossTable(T, v, v === 'U' ? 'R0' : 'C2', false);
    };
    el.querySelectorAll('#v4Seg button').forEach((b) => (b.onclick = () => {
      el.querySelectorAll('#v4Seg button').forEach((x) => x.classList.toggle('on', x === b));
      drawTbl(b.dataset.v);
    }));
    drawTbl('U');

    chainQ(el, [
      {
        label: `① (a) P(${c2.code} | ${r1.code}) =`,
        ans: T.pFgivenN,
        show: fStr(T.pFgivenN),
        sol: `${T.counts[1][2]}/${T.rowTot[1]} = <b>${fShow(T.pFgivenN)}</b>`,
        ok: `${T.counts[1][2]}/${T.rowTot[1]} = <b>${fShow(T.pFgivenN)}</b> (önceki adımda P(${c2.code}|${r0.code}) = ${fShow(T.pFgivenD)} bulmuştuk).`,
        traps: [
          [(u) => fracEq(u, F(T.counts[1][2], T.colTot[2])), `Ters yön! Bu P(${r1.code} | ${c2.code}). Payda ${r1.code} satır toplamı (${T.rowTot[1]}) olmalı.`],
          [(u) => fracEq(u, F(T.counts[1][2], T.N)), `Payda ${T.N} değil ${T.rowTot[1]} olmalı.`],
        ],
      },
      {
        label: `② (b) Ayrık iki sütun: n(${c1.code} ∪ ${c2.code}) = n(${c1.code}) + n(${c2.code}) =`,
        ans: F(T.nUnion),
        intOnly: true,
        unit: ctx.unit,
        show: String(T.nUnion),
        sol: `${T.colTot[1]} + ${T.colTot[2]} = <b>${T.nUnion}</b>`,
        ok: `${T.colTot[1]} + ${T.colTot[2]} = <b>${T.nUnion}</b> (bir ${ctx.unit} aynı anda iki sınıfta olamaz ⇒ ayrık).`,
        traps: [[(u) => fracEq(u, F(T.N)), `Tüm tablo ${T.N}; burada sadece ${c1.code} ve ${c2.code} sütunlarını topluyoruz.`]],
      },
      {
        label: `③ (b) Bu gruptaki ${r0.code} sayısı: n(${r0.code} ∩ (${c1.code} ∪ ${c2.code})) =`,
        ans: F(T.nDUnion),
        intOnly: true,
        unit: ctx.unit,
        show: String(T.nDUnion),
        sol: `${T.counts[0][1]} + ${T.counts[0][2]} = <b>${T.nDUnion}</b>`,
        ok: `${T.counts[0][1]} + ${T.counts[0][2]} = <b>${T.nDUnion}</b>.`,
        traps: [[(u) => fracEq(u, F(T.rowTot[0])), `${T.rowTot[0]} tüm ${r0.code} satırı (Economy dahil). Yalnız ${c1.code} ve ${c2.code} sütunlarını topla.`]],
      },
      {
        label: `④ (b) P(${r0.code} | ${c1.code} ∪ ${c2.code}) =`,
        ans: T.pDgivenUnion,
        show: fStr(T.pDgivenUnion),
        sol: `${T.nDUnion}/${T.nUnion} = <b>${fShow(T.pDgivenUnion)}</b>`,
        ok: `${T.nDUnion}/${T.nUnion} = <b>${fShow(T.pDgivenUnion)}</b>!`,
        traps: [
          [(u) => fracEq(u, T.pDandUnion), `Bu ortak olasılık ${T.nDUnion}/${T.N}! Koşul ${c1.code}∪${c2.code} olduğundan payda ${T.nUnion}.`],
          [(u) => fracEq(u, T.pUnionGivenD), `Ters yön P(${c1.code}∪${c2.code} | ${r0.code}) = ${T.nDUnion}/${T.rowTot[0]}! Koşul premium grup (${T.nUnion}).`],
        ],
      },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>Tam çözüm:</b> (a) P(${c2.code}|${r0.code}) = <b>${fStr(T.pFgivenD)}</b>, P(${c2.code}|${r1.code}) = <b>${fStr(T.pFgivenN)}</b> · (b) P(${r0.code}|${c1.code}∪${c2.code}) = ${T.nDUnion}/${T.nUnion} = <b>${fStr(T.pDgivenUnion)}</b> (≈ ${fDec(T.pDgivenUnion)}).</div>`;
    });
    mountMcq($(el, '#m4'), sc.s7CompQ);
  }

  /* ---------------- 5 · İki zar 6×6 ızgarası (adil zar) */
  function s5(el, sc) {
    const task = sc.fairDice;
    const grid = diceGrid(1);
    const CONDS = [
      { id: 'd1eq3', lbl: 'İlk zar = 3 (H3 s.38)', fn: (c) => c.d1 === 3 },
      { id: 'sumge9', lbl: 'Toplam ≥ 9', fn: (c) => c.sum >= 9 },
      { id: 'prodeven', lbl: 'Çarpım çift', fn: (c) => c.prod % 2 === 0 },
      { id: 'sumeq8', lbl: 'Toplam = 8', fn: (c) => c.sum === 8 },
      { id: 'diff', lbl: 'İki zar farklı', fn: (c) => c.d1 !== c.d2 },
    ];
    const TARGETS = [
      { id: 'sumeq8', lbl: 'Toplam = 8', fn: (c) => c.sum === 8 },
      { id: 'botheven', lbl: 'İkisi de çift', fn: (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0 },
      { id: 'diff', lbl: 'İki zar farklı', fn: (c) => c.d1 !== c.d2 },
      { id: 'd1eq3', lbl: 'İlk zar = 3', fn: (c) => c.d1 === 3 },
    ];
    if (task.condKey === 'custom') {
      CONDS.unshift({ id: 'custom', lbl: `Görev: ${task.condLabel}`, fn: task.condFn });
      TARGETS.unshift({ id: 'custom', lbl: `Görev: ${task.targetLabel}`, fn: task.targetFn });
    }
    let cid = task.condKey, tid = task.targetKey;

    el.innerHTML = `${kick('Eşit olasılıklı uzay · 36 sonuç')}<h2>İki zar 6×6 ızgarasında daraltma</h2>
      <p>İki adil zar atıldığında <b>36 sıralı ikili</b> <code>(d₁, d₂)</code> eşit olasılıklıdır (her biri 1/36). Bu yüzden koşul olayı <b>F</b> bilindiğinde, geriye kalan hücreler yine eşit olasılıklı olur ve <b>P(E | F) = |E ∩ F| / |F|</b> sadece <b>hücre sayarak</b> bulunur.</p>
      <div class="w-box">
        <div class="w-note"><b>Koşul olayı F (mavi — yeni evren):</b></div>
        <div class="wc-pills" id="d5c"></div>
        <div class="w-note"><b>Hedef olay E (yeşil = E ∩ F):</b></div>
        <div class="wc-pills" id="d5t"></div>
        <div class="w-tblwrap" id="g5"></div>
        <div class="wc-kpi" id="kpi5"></div>
      </div>
      <p><b>Hücreleri sayarak çöz</b> (${sc.def ? 'H3 s.38–39 ders notu örneği' : 'bu seed\'in görevi'}):<br>
      Koşul <b>F</b>: ${task.condLabel} · Hedef <b>E</b>: ${task.targetLabel}</p>
      ${qslots(3)}<div id="done5"></div>`;

    function draw() {
      const Cobj = CONDS.find((x) => x.id === cid) || CONDS[0];
      const Tobj = TARGETS.find((x) => x.id === tid) || TARGETS[0];
      $(el, '#d5c').innerHTML = CONDS.map((x) => `<button class="wc-pill${cid === x.id ? ' on' : ''}" data-c="${x.id}">${x.lbl}</button>`).join('');
      $(el, '#d5t').innerHTML = TARGETS.map((x) => `<button class="wc-pill${tid === x.id ? ' on-g' : ''}" data-t="${x.id}">${x.lbl}</button>`).join('');
      const ev = evalDiceEvent(grid, Cobj.fn, Tobj.fn);
      let tb = '<table class="wc-grid6"><tr><th>d₁ \\ d₂</th>' + [1, 2, 3, 4, 5, 6].map((j) => `<th>${j}</th>`).join('') + '</tr>';
      for (let i = 1; i <= 6; i++) {
        tb += `<tr><th>${i}</th>`;
        for (let j = 1; j <= 6; j++) {
          const c = grid.cells[(i - 1) * 6 + (j - 1)];
          const inC = Cobj.fn(c), inT = Tobj.fn(c);
          const cls = !inC ? 'wc-dim' : inT ? 'wc-both' : 'wc-cond';
          tb += `<td class="${cls}">(${i},${j})</td>`;
        }
        tb += '</tr>';
      }
      tb += '</table>';
      $(el, '#g5').innerHTML = tb;
      $(el, '#kpi5').innerHTML = `
        <div><div class="kl">|F| (koşul hücresi)</div><div class="kv" style="color:var(--acc)">${ev.cCond} <small class="w-note">/ 36</small></div></div>
        <div><div class="kl">|E ∩ F| (yeşil)</div><div class="kv" style="color:var(--good)">${ev.cBoth}</div></div>
        <div><div class="kl">P(E | F)</div><div class="kv">${fStr(ev.pGiven)} <small class="w-note">≈ ${fDec(ev.pGiven)}</small></div></div>
        <div><div class="kl">Ters yön P(F | E)</div><div class="kv">${fStr(ev.pRev)} <small class="w-note">(|E|=${ev.cTarget})</small></div></div>`;
      el.querySelectorAll('#d5c button').forEach((b) => (b.onclick = () => { cid = b.dataset.c; draw(); }));
      el.querySelectorAll('#d5t button').forEach((b) => (b.onclick = () => { tid = b.dataset.t; draw(); }));
    }
    draw();

    const R = task.res;
    chainQ(el, [
      { label: `① Koşul kümesinde kaç hücre var? |F| =`, ans: F(R.cCond), intOnly: true, show: String(R.cCond), sol: `|F| = <b>${R.cCond}</b> hücre`, ok: `|F| = <b>${R.cCond}</b> hücre.` },
      { label: `② Bunların kaçında E de sağlanır? |E ∩ F| =`, ans: F(R.cBoth), intOnly: true, show: String(R.cBoth), sol: `|E ∩ F| = <b>${R.cBoth}</b>`, ok: `|E ∩ F| = <b>${R.cBoth}</b>.` },
      {
        label: `③ P(E | F) = |E ∩ F| / |F| =`,
        ans: R.pGiven,
        show: fStr(R.pGiven),
        sol: `${R.cBoth}/${R.cCond} = <b>${fShow(R.pGiven)}</b>`,
        ok: `${R.cBoth}/${R.cCond} = <b>${fShow(R.pGiven)}</b> (ters yön P(F|E) = ${fStr(R.pRev)}).`,
        traps: [
          [(u) => fracEq(u, R.pBoth), `Bu koşulsuz P(E∩F) = ${R.cBoth}/36! Payda 36 değil |F| = ${R.cCond}.`],
          [(u) => fracEq(u, R.pRev) && !R.pRev.eq(R.pGiven), `Ters yön P(F|E) = ${fStr(R.pRev)}! Payda |F| = ${R.cCond} olmalı.`],
        ],
      },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Hazırsın!</b> Adil zarda her hücre 1/36 olduğundan hücre saymak yetti. Şimdi sıradaki adımda zarlardan biri <b>hileli</b> olursa ne değişir bakalım (In-class 3).</div>`;
    });
  }

  /* ---------------- 6 · Ağırlıklı (hileli) zar — In-class 3 S1 */
  function s6(el, sc) {
    const B = sc.biasedDice;
    let mode = 'biased'; // 'biased' | 'fair'
    let sub = 'a';       // 'a' (sum>=s, both even) | 'b' (prod even, diff)

    el.innerHTML = `${kick(sc.def ? 'In-class 3 S1 · Hileli zar' : 'Hileli zar · Yeni sayılar')}<h2>Hücreler eşit ağırlıklı değilse ne olur?</h2>
      <p>İki zar atılıyor: <b>d₁ adil</b> (her yüz 1/6), <b>d₂ hileli</b> — çift sayılar tek sayıların <b>${B.k} katı</b> olası!
      d₂ için <code>3p + 3(${B.k}p) = 1 ⇒ p = ${fStr(B.pOddD2)}</code> (tek), çift = <code>${fStr(B.pEvenD2)}</code>.</p>
      <div class="w-callout"><b>İkili ağırlıkları:</b> d₂ tekse <code>(1/6)·(${fStr(B.pOddD2)}) = 1/${B.totalW}</code> (<b>1 birim</b>) · d₂ çiftse <code>(1/6)·(${fStr(B.pEvenD2)}) = ${B.k}/${B.totalW}</code> (<b>${B.k} birim</b>). Toplam ağırlık = <b>${B.totalW}</b>.</div>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="m6Seg">
            <button data-m="biased" class="on">Hileli (çift = ${B.k}×tek)</button>
            <button data-m="fair">Adil karşılaştırma (1:1)</button>
          </span>
          <span class="w-seg" id="p6Seg">
            <button data-p="a" class="on">(a) Toplam ≥ ${B.sumMin} → ikisi çift</button>
            <button data-p="b">(b) Çarpım çift → zarlar farklı</button>
          </span>
        </div>
        <div class="w-tblwrap" id="g6"></div>
        <div class="wc-kpi" id="kpi6"></div>
        <p class="w-note" id="cmp6" style="margin-bottom:0"></p>
      </div>
      <p><b>Hileli zar için hesapla</b> (her hücrenin altındaki ağırlığı topla, hücre sayısını değil!):</p>
      ${qslots(4)}
      <div id="done6"></div>
      <details><summary>Tek hileli zar bağlantısı (H3 s.41–43)</summary>
        <p>Ders notunda tek hileli zar (tek 1/9, çift 2/9) için A = {4, 5, 6}, B = tam kare = {1, 4}: <code>P(A) = 2/9 + 1/9 + 2/9 = 5/9</code>, <code>P(AB) = 2/9</code> ⇒ <code>P(B|A) = 2/5</code> (eşit saysaydın 1/3 çıkardı — yanlış!). Burada da aynı ilke geçerli: ağırlıkları topla ve oranla.</p>
      </details>`;

    function draw() {
      const k = mode === 'biased' ? B.k : 1;
      const g = diceGrid(k);
      const condFn = sub === 'a' ? (c) => c.sum >= B.sumMin : (c) => c.prod % 2 === 0;
      const targFn = sub === 'a' ? (c) => c.d1 % 2 === 0 && c.d2 % 2 === 0 : (c) => c.d1 !== c.d2;
      const ev = evalDiceEvent(g, condFn, targFn);

      let tb = '<table class="wc-grid6"><tr><th>d₁ \\ d₂</th>' + [1, 2, 3, 4, 5, 6].map((j) => `<th>${j}${mode === 'biased' ? `<br><small>${j % 2 === 0 ? B.k + 'w' : '1w'}</small>` : ''}</th>`).join('') + '</tr>';
      for (let i = 1; i <= 6; i++) {
        tb += `<tr><th>${i}</th>`;
        for (let j = 1; j <= 6; j++) {
          const c = g.cells[(i - 1) * 6 + (j - 1)];
          const inC = condFn(c), inT = targFn(c);
          const cls = (!inC ? 'wc-dim' : inT ? 'wc-both' : 'wc-cond') + (mode === 'biased' && c.w > 1 ? ' wc-w2' : '');
          tb += `<td class="${cls}">(${i},${j})<span class="wc-wb">${c.w}/${g.totalW}</span></td>`;
        }
        tb += '</tr>';
      }
      tb += '</table>';
      $(el, '#g6').innerHTML = tb;
      $(el, '#kpi6').innerHTML = `
        <div><div class="kl">Koşul ağırlığı P(B)</div><div class="kv" style="color:var(--acc)">${ev.wCond}/${g.totalW} <small class="w-note">(${ev.cCond} hücre)</small></div></div>
        <div><div class="kl">Kesişim P(A ∩ B)</div><div class="kv" style="color:var(--good)">${ev.wBoth}/${g.totalW} <small class="w-note">(${ev.cBoth} hücre)</small></div></div>
        <div><div class="kl">P(A | B)</div><div class="kv">${fStr(ev.pGiven)} <small class="w-note">≈ ${fDec(ev.pGiven)}</small></div></div>`;
      const refA = sub === 'a' ? B.partA : B.partB;
      const refF = sub === 'a' ? B.partAFair : B.partBFair;
      $(el, '#cmp6').innerHTML = `Karşılaştırma: adil zarda hücre sayarak <b>${fStr(refF.pGiven)}</b> (≈ ${fDec(refF.pGiven)}), hileli zarda ağırlık toplayarak <b>${fStr(refA.pGiven)}</b> (≈ ${fDec(refA.pGiven)}). Alt çizgili sütunlar (${B.k}w) ${B.k} kat ağırlıklı!`;
    }
    el.querySelectorAll('#m6Seg button').forEach((b) => (b.onclick = () => {
      mode = b.dataset.m;
      el.querySelectorAll('#m6Seg button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    el.querySelectorAll('#p6Seg button').forEach((b) => (b.onclick = () => {
      sub = b.dataset.p;
      el.querySelectorAll('#p6Seg button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    const A = B.partA, Bp = B.partB;
    chainQ(el, [
      {
        label: `① (a) P(Toplam ≥ ${B.sumMin}) = (ağırlık toplamı / ${B.totalW}) =`,
        ans: A.pCond,
        show: `${A.wCond}/${B.totalW}`,
        sol: `${A.wCond}/${B.totalW} = <b>${fShow(A.pCond)}</b>`,
        ok: `${A.wCond}/${B.totalW} = <b>${fShow(A.pCond)}</b> (${A.cCond} hücrenin ağırlıkları toplamı = ${A.wCond}).`,
        traps: [[(u) => fracEq(u, F(A.cCond, 36)), `Bu adil zar değeri (${A.cCond}/36). Hileli zarda d₂ çift olan hücreler ${B.k} ağırlıklıdır, payda ${B.totalW}.`]],
      },
      {
        label: `② (a) P(İkisi de çift | Toplam ≥ ${B.sumMin}) =`,
        ans: A.pGiven,
        show: fStr(A.pGiven),
        sol: `(${A.wBoth}/${B.totalW}) / (${A.wCond}/${B.totalW}) = ${A.wBoth}/${A.wCond} = <b>${fShow(A.pGiven)}</b>`,
        ok: `${A.wBoth}/${A.wCond} = <b>${fShow(A.pGiven)}</b>!`,
        traps: [
          [(u) => fracEq(u, B.partAFair.pGiven), `Ağırlıksız sayım tuzağı! ${A.cBoth}/${A.cCond} = ${fStr(B.partAFair.pGiven)} adil zar içindir; hileli zarda ${A.wBoth}/${A.wCond} = ${fStr(A.pGiven)}.`],
          [(u) => fracEq(u, A.pBoth), `Bu ortak olasılık P(A∩B) = ${A.wBoth}/${B.totalW}; P(B) = ${A.wCond}/${B.totalW} ile böl.`],
        ],
      },
      {
        label: `③ (b) P(Çarpım çift) = 1 − P(ikisi de tek) =`,
        ans: Bp.pCond,
        show: fStr(Bp.pCond),
        sol: `1 − (1/2)·(3/${3 + 3 * B.k}) = ${Bp.wCond}/${B.totalW} = <b>${fShow(Bp.pCond)}</b>`,
        ok: `1 − ${B.totalW - Bp.wCond}/${B.totalW} = ${Bp.wCond}/${B.totalW} = <b>${fShow(Bp.pCond)}</b> (tümleyenle çok hızlı!).`,
        traps: [[(u) => fracEq(u, F(3, 4)), `3/4 adil zar içindir! Burada P(d₂ tek) = 3/${3 + 3 * B.k} = ${fStr(F(1, 1 + B.k))}.`]],
      },
      {
        label: `④ (b) P(Zarlar farklı | Çarpım çift) =`,
        ans: Bp.pGiven,
        show: fStr(Bp.pGiven),
        sol: `Çift ve aynı: (2,2),(4,4),(6,6) → ağırlık ${3 * B.k}/${B.totalW} ⇒ (${Bp.wCond} − ${3 * B.k})/${Bp.wCond} = ${Bp.wBoth}/${Bp.wCond} = <b>${fShow(Bp.pGiven)}</b>`,
        ok: `(${Bp.wCond} − ${3 * B.k})/${Bp.wCond} = ${Bp.wBoth}/${Bp.wCond} = <b>${fShow(Bp.pGiven)}</b>!`,
        traps: [
          [(u) => fracEq(u, B.partBFair.pGiven), `Bu adil zar sonucu (${fStr(B.partBFair.pGiven)}). Hileli zarda (2,2),(4,4),(6,6) her biri ${B.k} ağırlıklı!`],
          [(u) => fracEq(u, Bp.pBoth), `Bu P(A∩B) = ${Bp.wBoth}/${B.totalW}; P(B) = ${Bp.wCond}/${B.totalW} ile böl.`],
        ],
      },
    ], () => {
      $(el, '#done6').innerHTML = `<div class="w-callout"><b>Harika!</b> Hileli zarda (a) <b>${fStr(A.pGiven)}</b>, (b) <b>${fStr(Bp.pGiven)}</b>. Kural her zaman aynı: P(A|B) = P(A∩B)/P(B).</div>`;
    });
  }

  /* ---------------- 7 · Çarpma kuralı P(EF) = P(E)·P(F|E) ile ağaç */
  function s7(el, sc) {
    const U = sc.urn, T = sc.table;
    let withRep = false;
    let selLeaf = 'RR';

    el.innerHTML = `${kick('Çarpma kuralı · Eq. 2.2 (H3 s.48–51)')}<h2>Kesişim olasılığını ağaçla çarp</h2>
      <p>Koşullu olasılık tanımının iki yanını P(E) ile çarparsak <b>çarpma kuralı</b> (multiplication rule) gelir:</p>
      <div class="w-formula" style="font-size:19px">P(E ∩ F) = P(E) · P(F | E) = P(F) · P(E | F)</div>
      <p>Örnek ${sc.def ? '(H3 s.51 ders notu)' : '(yeni sayılar)'}: Torbada <b>${U.red} kırmızı (R)</b> ve <b>${U.white} beyaz (W)</b> top var (toplam ${U.N}). Art arda 2 top çekiliyor. Bir yaprağa tıkla ve dalları çarp; sonra “yerine koymadan / yerine koyarak” geçişini dene:</p>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="repSeg">
            <button data-r="0" class="on">Yerine koymadan (bağımlı)</button>
            <button data-r="1">Yerine koyarak</button>
          </span>
          <span class="w-note">Herhangi bir yaprağa tıkla</span>
        </div>
        <svg class="w-chart" id="tree7" viewBox="0 0 680 260" role="img" aria-label="Çarpma kuralı olasılık ağacı"></svg>
        <div class="w-callout" id="leafInfo7" style="margin-bottom:0"></div>
      </div>
      <div class="w-box">
        <p style="margin:0"><b>Çift yönlü köprü (Vize S7 tablosuyla aynı kural!):</b><br>
        <code>P(${T.ctx.rows[0].code}) · P(${T.ctx.cols[2].code} | ${T.ctx.rows[0].code}) = (${T.rowTot[0]}/${T.N}) · (${T.counts[0][2]}/${T.rowTot[0]}) = <b>${fStr(T.pFandD)}</b></code><br>
        <code>P(${T.ctx.cols[2].code}) · P(${T.ctx.rows[0].code} | ${T.ctx.cols[2].code}) = (${T.colTot[2]}/${T.N}) · (${T.counts[0][2]}/${T.colTot[2]}) = <b>${fStr(T.pFandD)}</b></code><br>
        <span class="w-note">İki çarpım aynı kesişimi verir — bir sonraki konudaki <b>Bayes formülü</b> tam olarak bu eşitlikten doğar!</span></p>
      </div>
      <p><b>Yerine koymadan çekiliş için hesapla:</b></p>
      ${qslots(3)}<div id="done7"></div>`;

    function drawTree() {
      const pR1 = U.pR1, pW1 = U.pW1;
      const pR2R = withRep ? U.pR1 : U.pR2givenR1;
      const pW2R = withRep ? U.pW1 : U.pW2givenR1;
      const pR2W = withRep ? U.pR1 : U.pR2givenW1;
      const pW2W = withRep ? U.pW1 : U.pW2givenW1;
      const leaves = [
        { id: 'RR', y: 40, p1: pR1, p2: pR2R, joint: pR1.mul(pR2R), n1: 'R₁', n2: 'R₂', parent: 'R', raw2: withRep ? `${U.red}/${U.N}` : `${U.red - 1}/${U.N - 1}` },
        { id: 'RW', y: 98, p1: pR1, p2: pW2R, joint: pR1.mul(pW2R), n1: 'R₁', n2: 'W₂', parent: 'R', raw2: withRep ? `${U.white}/${U.N}` : `${U.white}/${U.N - 1}` },
        { id: 'WR', y: 164, p1: pW1, p2: pR2W, joint: pW1.mul(pR2W), n1: 'W₁', n2: 'R₂', parent: 'W', raw2: withRep ? `${U.red}/${U.N}` : `${U.red}/${U.N - 1}` },
        { id: 'WW', y: 222, p1: pW1, p2: pW2W, joint: pW1.mul(pW2W), n1: 'W₁', n2: 'W₂', parent: 'W', raw2: withRep ? `${U.white}/${U.N}` : `${U.white - 1}/${U.N - 1}` },
      ];
      const sw = (p) => (1.5 + p.toNumber() * 7).toFixed(1);
      const selObj = leaves.find((l) => l.id === selLeaf) || leaves[0];
      const rx = 56, ry = 131, mx = 240, lx = 455;
      const myR = 69, myW = 193;

      let g = '';
      // Seviye 1 dalları
      const rHL = selObj.parent === 'R';
      g += `<line x1="${rx}" y1="${ry}" x2="${mx}" y2="${myR}" stroke="${rHL ? 'var(--good)' : 'var(--muted)'}" stroke-width="${sw(pR1)}" opacity="${rHL ? 0.9 : 0.4}"/>`;
      g += `<line x1="${rx}" y1="${ry}" x2="${mx}" y2="${myW}" stroke="${!rHL ? 'var(--good)' : 'var(--muted)'}" stroke-width="${sw(pW1)}" opacity="${!rHL ? 0.9 : 0.4}"/>`;
      g += `<text x="142" y="84" text-anchor="middle" style="fill:${rHL ? 'var(--good)' : 'var(--acc)'};font-family:var(--mono);font-weight:700;font-size:12px">${U.red}/${U.N}</text>`;
      g += `<text x="142" y="182" text-anchor="middle" style="fill:${!rHL ? 'var(--good)' : 'var(--acc)'};font-family:var(--mono);font-weight:700;font-size:12px">${U.white}/${U.N}</text>`;

      // Seviye 2 dalları ve yapraklar
      leaves.forEach((lf) => {
        const py = lf.parent === 'R' ? myR : myW;
        const on = lf.id === selLeaf;
        g += `<line x1="${mx}" y1="${py}" x2="${lx}" y2="${lf.y}" stroke="${on ? 'var(--good)' : 'var(--muted)'}" stroke-width="${sw(lf.p2)}" opacity="${on ? 0.95 : 0.35}"/>`;
        const lxMid = (mx + lx) / 2, lyMid = (py + lf.y) / 2 - 6;
        g += `<text x="${lxMid}" y="${lyMid}" text-anchor="middle" style="fill:${on ? 'var(--good)' : 'var(--muted)'};font-family:var(--mono);font-weight:700;font-size:11.5px">${lf.raw2}</text>`;
        g += `<g class="wc-tree-leaf" data-lf="${lf.id}">
          <rect x="${lx}" y="${lf.y - 16}" width="210" height="32" rx="8" fill="${on ? 'var(--good-soft)' : 'var(--card)'}" stroke="${on ? 'var(--good)' : 'var(--line)'}" stroke-width="${on ? 2 : 1.2}"/>
          <text x="${lx + 10}" y="${lf.y + 4}" style="fill:${on ? 'var(--good)' : 'var(--ink)'};font-weight:700;font-size:12px">${lf.n1}∩${lf.n2}</text>
          <text x="${lx + 200}" y="${lf.y + 4}" text-anchor="end" style="fill:${on ? 'var(--good)' : 'var(--ink)'};font-family:var(--mono);font-weight:700;font-size:12px">${fStr(lf.joint)} (${fPct(lf.joint)})</text>
        </g>`;
      });

      // Düğümler
      g += `<circle cx="${rx}" cy="${ry}" r="22" fill="var(--card)" stroke="var(--acc)" stroke-width="2"/><text x="${rx}" y="${ry + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:11px">Başla</text>`;
      [[myR, 'R₁', rHL], [myW, 'W₁', !rHL]].forEach(([y, lab, on]) => {
        g += `<rect x="${mx - 24}" y="${y - 15}" width="48" height="30" rx="8" fill="${on ? 'var(--good-soft)' : 'var(--card)'}" stroke="${on ? 'var(--good)' : 'var(--line)'}" stroke-width="${on ? 2 : 1.5}"/>`;
        g += `<text x="${mx}" y="${y + 4}" text-anchor="middle" style="fill:${on ? 'var(--good)' : 'var(--ink)'};font-weight:700;font-size:12px">${lab}</text>`;
      });

      $(el, '#tree7').innerHTML = g;
      $(el, '#leafInfo7').innerHTML = `<b>Seçili yol (${selObj.n1} → ${selObj.n2}):</b> P(${selObj.n1}∩${selObj.n2}) = P(${selObj.n1}) · P(${selObj.n2} | ${selObj.n1}) = <b>(${selObj.parent === 'R' ? U.red : U.white}/${U.N}) · (${selObj.raw2}) = ${fShow(selObj.joint)}</b>.${withRep ? ' <span class="w-note">(Yerine koyduğumuz için 2. çekilişin paydası ' + U.N + ' kaldı!)</span>' : ' <span class="w-note">(İlk top geri konmadığı için payda ' + (U.N - 1) + '\'e düştü!)</span>'}`;
      el.querySelectorAll('.wc-tree-leaf').forEach((n) => (n.onclick = () => { selLeaf = n.dataset.lf; drawTree(); }));
    }
    el.querySelectorAll('#repSeg button').forEach((b) => (b.onclick = () => {
      withRep = b.dataset.r === '1';
      el.querySelectorAll('#repSeg button').forEach((x) => x.classList.toggle('on', x === b));
      drawTree();
    }));
    drawTree();

    chainQ(el, [
      { label: '① 1. top kırmızı: P(R₁) =', ans: U.pR1, show: fStr(U.pR1), sol: `${U.red}/${U.N} = <b>${fShow(U.pR1)}</b>`, ok: `${U.red}/${U.N} = <b>${fShow(U.pR1)}</b>.` },
      {
        label: '② 1. top kırmızı geldiyse 2. topun kırmızı olması: P(R₂ | R₁) =',
        ans: U.pR2givenR1,
        show: fStr(U.pR2givenR1),
        sol: `${U.red - 1}/${U.N - 1} = <b>${fShow(U.pR2givenR1)}</b>`,
        ok: `Kalan ${U.N - 1} toptan ${U.red - 1}'i kırmızı ⇒ <b>${fShow(U.pR2givenR1)}</b>.`,
        traps: [[(u) => fracEq(u, U.pR1), `İlk top geri konmuyor! Hem kırmızı sayısı (${U.red - 1}) hem toplam (${U.N - 1}) 1 azalır.`]],
      },
      {
        label: '③ İkisi de kırmızı: P(R₁ ∩ R₂) = P(R₁) · P(R₂ | R₁) =',
        ans: U.pRR,
        show: fStr(U.pRR),
        sol: `(${U.red}/${U.N})·(${U.red - 1}/${U.N - 1}) = <b>${fShow(U.pRR)}</b>`,
        ok: `(${U.red}/${U.N})·(${U.red - 1}/${U.N - 1}) = <b>${fShow(U.pRR)}</b> (kontrol: C(${U.red},2)/C(${U.N},2) = ${fStr(U.pRR)}).`,
        traps: [
          [(u) => fracEq(u, U.pRRwithRep), `Bu yerine koymalı sonuç (${U.red}/${U.N})² = ${fStr(U.pRRwithRep)}. Yerine koymadan payda ${U.N - 1} olur.`],
          [(u) => fracEq(u, U.pR2givenR1), `Yalnız P(R₂|R₁) yazdın; P(R₁) = ${fStr(U.pR1)} ile çarpmayı unutma.`],
        ],
      },
    ], () => {
      $(el, '#done7').innerHTML = `<div class="w-callout"><b>Çarpma kuralı tamam!</b> Genel hâli (H3 s.52): <code>P(E₁E₂···Eₙ) = P(E₁)P(E₂|E₁)···P(Eₙ|E₁···Eₙ₋₁)</code>.</div>`;
    });
  }

  /* ---------------- 8 · Sıra sende: Joe'nun anahtarı (tablo olmadan daraltma) */
  function s8(el, sc) {
    const K = sc.key;
    el.innerHTML = `${kick(sc.def ? 'Sıra sende · H3 s.45–46 (Joe\'nun anahtarı)' : 'Sıra sende · Yeni sayılar')}<h2>Tablo olmadan uzayı daralt</h2>
      <div class="w-quote">Joe kayıp anahtarının <b>%${K.aPct}</b> olasılıkla sol cepte (L), <b>%${K.bPct}</b> olasılıkla sağ cepte (R), kalan <b>%${K.oPct}</b> olasılıkla başka bir yerde (O) olduğunu düşünüyor. Sol cebini arıyor ve <b>anahtarı bulamıyor</b> (Lᶜ). Sağ cepte olma olasılığı <b>P(R | Lᶜ)</b> nedir?</div>
      <div class="w-box">
        <svg class="w-chart" id="keySvg8" viewBox="0 0 680 120" role="img" aria-label="Sol cep elenince sağ cebin payı büyür"></svg>
        <p class="w-note" style="margin:6px 0 0">Sol cep (L) elenince geriye yalnızca <b>R</b> ve <b>O</b> kalır; elenen %${K.aPct} kütlesi kalan iki seçeneğe orantılı dağılır.</p>
      </div>
      ${qslots(3)}<div id="done8"></div>`;

    const drawKey = (solved) => {
      const bx = 20, bw = 640;
      const wL = (K.aPct / 100) * bw, wR = (K.bPct / 100) * bw, wO = (K.oPct / 100) * bw;
      const pR2 = K.pRgivenLc.toNumber(), pO2 = K.pOgivenLc.toNumber();
      $(el, '#keySvg8').innerHTML = `
        <text x="${bx}" y="16" style="fill:var(--muted);font-weight:600;font-size:11.5px">Aramadan önce (toplam = 1)</text>
        <rect x="${bx}" y="22" width="${wL}" height="28" rx="4" fill="var(--bad)" opacity="${solved ? '0.2' : '0.55'}"/>
        <text x="${bx + wL / 2}" y="40" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:12px">L: %${K.aPct}</text>
        <rect x="${bx + wL + 2}" y="22" width="${wR - 2}" height="28" rx="4" fill="var(--good)" opacity="0.65"/>
        <text x="${bx + wL + wR / 2}" y="40" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:12px">R: %${K.bPct}</text>
        <rect x="${bx + wL + wR + 2}" y="22" width="${wO - 2}" height="28" rx="4" fill="var(--muted)" opacity="0.3"/>
        <text x="${bx + wL + wR + wO / 2}" y="40" text-anchor="middle" style="fill:var(--ink);font-size:11.5px">O: %${K.oPct}</text>

        <text x="${bx}" y="74" style="fill:var(--acc);font-weight:700;font-size:11.5px">Sol cep boş çıktı (Lᶜ yeni evren = %${100 - K.aPct} → 1'e ölçeklenir)</text>
        <rect x="${bx}" y="80" width="${(pR2 * bw).toFixed(1)}" height="28" rx="4" fill="var(--good)" opacity="${solved ? '0.85' : '0.35'}"/>
        <text x="${bx + (pR2 * bw) / 2}" y="98" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:12px">R | Lᶜ: ${solved ? fStr(K.pRgivenLc) + ' (' + fPct(K.pRgivenLc) + ')' : '?'}</text>
        <rect x="${bx + pR2 * bw + 2}" y="80" width="${Math.max(2, pO2 * bw - 2).toFixed(1)}" height="28" rx="4" fill="var(--muted)" opacity="0.3"/>
        <text x="${bx + pR2 * bw + (pO2 * bw) / 2}" y="98" text-anchor="middle" style="fill:var(--ink);font-size:11.5px">O | Lᶜ: ${solved ? fStr(K.pOgivenLc) : '?'}</text>`;
    };
    drawKey(false);

    chainQ(el, [
      { label: '① Koşulun olasılığı: P(Lᶜ) = 1 − P(L) =', ans: K.pLc, show: fClean(K.pLc), sol: `1 − ${K.aPct / 100} = <b>${fShow(K.pLc)}</b>`, ok: `P(Lᶜ) = <b>${fShow(K.pLc)}</b>.` },
      { label: '② Kesişim: P(R ∩ Lᶜ) = (sağ cepteyse zaten solda değildir) =', ans: K.pR, show: fClean(K.pR), sol: `R ⊂ Lᶜ ⇒ P(R ∩ Lᶜ) = P(R) = <b>${fShow(K.pR)}</b>`, ok: `R ⊂ Lᶜ olduğu için P(R∩Lᶜ) = P(R) = <b>${fShow(K.pR)}</b>.` },
      {
        label: '③ Koşullu olasılık: P(R | Lᶜ) = P(R ∩ Lᶜ) / P(Lᶜ) =',
        ans: K.pRgivenLc,
        show: fStr(K.pRgivenLc),
        sol: `${K.bPct / 100} / ${(100 - K.aPct) / 100} = <b>${fShow(K.pRgivenLc)}</b>`,
        ok: `${K.bPct}/${100 - K.aPct} = <b>${fShow(K.pRgivenLc)}</b>! Sol cepte olmaması sağ cebin şansını %${K.bPct}'ten ${fPct(K.pRgivenLc)}'e yükseltti.`,
        traps: [
          [(u) => fracEq(u, K.pR), `Bu koşulsuz P(R) = %${K.bPct}! Sol cep elenince payda P(Lᶜ) = ${fClean(K.pLc)} olur.`],
          [(u) => fracEq(u, F(1, 2)) && !K.pRgivenLc.eq(F(1, 2)), '1/2 değil: anahtarın başka bir yerde (O) olma ihtimali de hâlâ duruyor!'],
        ],
        after: () => drawKey(true),
      },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Kontrol:</b> P(R|Lᶜ) + P(O|Lᶜ) = ${fStr(K.pRgivenLc)} + ${fStr(K.pOgivenLc)} = 1 ✓.${sc.def ? ` Ayrıca H3 s.44 tablosunda P(M|E) = ${fStr(sc.town.pMgivenE)}, P(E|M) = ${fStr(sc.town.pEgivenM)}.` : ''}</div>`;
    });
  }

  /* ---------------- 9 · Özet ve tuzak quiz'i */
  function s9(el, sc) {
    el.innerHTML = `${kick('Özet ve sınav kontrolü')}<h2>Sınavda 5 adımda koşullu olasılık</h2>
      <div class="w-box"><ol class="w-steps">
        <li><b>Koşulu bul:</b> “given that / … olduğu biliniyorsa” → çizginin <b>sağına</b> ve <b>paydaya</b> yaz.</li>
        <li><b>Yönü kontrol et:</b> <code>P(E|F) ≠ P(F|E)</code>; aynı kesişim ama farklı payda!</li>
        <li><b>Eşit olasılıklı mı, ağırlıklı mı?</b> Adil tablo/zarda <code>|EF|/|F|</code>, hileli uzayda <b>ağırlık toplamları</b> <code>P(EF)/P(F)</code>.</li>
        <li><b>Birleşim koşulu:</b> <code>B ∪ F</code> gibi ayrık sütun/olaylarda yeni payda iki toplamın birleşimidir.</li>
        <li><b>Çarpma kuralı:</b> Kesişim sorulursa <code>P(EF) = P(E)P(F|E)</code> (yerine koymadan payda her adımda 1 azalır).</li>
      </ol></div>
      <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score9" class="w-note">0 / ${sc.trapQuiz.length} cevaplandı</span></div>
      ${sc.trapQuiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
      <div class="w-row" style="margin-top:10px">
        <a class="btn primary" href="#/t/3.4/adim">🧭 Sonraki anlatım: 3.4 Toplam Olasılık &amp; Bayes →</a>
        <a class="btn ghost" href="#/d/cond-prob-table">🧮 Çapraz tablo alıştırması</a>
        <a class="btn ghost" href="#/d/cond-prob-dice">🧮 Zar &amp; indirgenmiş uzay alıştırması</a>
        <a class="btn ghost" href="#/t/3.1/kavram">✅ 3.1 kavram testi</a>
      </div>
      <p class="w-note">Kaynak: END252E H3 s.36–53, H4 s.6–24, H5 s.23; 1. Vize S7; In-class 3 S1. ${sc.def ? 'Seed 0 = sınav ve ders notu sayıları birebir.' : 'Bu sayılar rastgele üretildi.'}</p>`;

    const N = sc.trapQuiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}` : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · tüm tuzakları aştın 🎯' : ' · kırmızı olanlara tekrar bak'}`;
    };
    sc.trapQuiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  function mount(host, o) {
    injectStyle();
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
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Sayılar: vize / ders notu örneği' : `🎲 Sayılar: yeni üretildi <span class="seed" title="Bu bağlantı aynı sayıları tekrar açar">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 Yeni sayılar</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Ders notu / vize örneğine dön</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Geri</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 Yeni sayılarla</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Yeni sayılarla baştan ↺' : 'İleri: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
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
    topic: '3.1',
    title: 'Adım adım: koşullu olasılık ve daralan örnek uzay',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { solveTable, diceGrid, evalDiceEvent, solveBiasedDice, solveUrn, solveKey, MIDTERM_S7, TABLE_CTXS },
  });
})();
