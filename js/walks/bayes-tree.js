/* Adım adım interaktif anlatım — 3.4 Toplam olasılık ve Bayes formülü
   Kaynaklar: H3 s.54–64, H4 s.25–39, H5 s.1–22; 1. Vize S6 (DNA / 3 grup — a: uniform 5/20,8/20,7/20, b: eşit öncel 1/3 → 257/840, 105/257, c: Grup III elenince → 31/80, 15/31); In-class 3 S2.
   PT.registerWalk({ topic: '3.4', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = vize / ders notu örnekleri birebir; başka seed = PT.rng(seed) ile yeni temiz senaryolar.
   Saf kısım Node'da test edilir: tests/walk-bayes-tree.test.js. DOM yalnız mount() içinde. */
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

  const gcdB = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
  };
  const lcmB = (a, b) => (a / gcdB(a, b)) * b;

  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ saf Bayes motoru (iki bağımsız yol)
  // priors: Frac[], likes: Frac[]
  function solveBayes(priors, likes) {
    const n = priors.length;
    if (!sumF(priors).eq(ONE)) throw new Error('priors sum != 1');
    // Yol 1: doğrudan çarpma + toplam olasılık + Bayes
    const joints = priors.map((p, i) => p.mul(likes[i]));
    const pE = sumF(joints);
    if (pE.isZero()) throw new Error('P(E) = 0');
    const posts = joints.map((j) => j.div(pE));
    if (!sumF(posts).eq(ONE)) throw new Error('posteriors sum != 1');

    // Yol 2: ortak payda tam sayı popülasyon sayımı (BigInt)
    let L1 = 1n, L2 = 1n;
    for (let i = 0; i < n; i++) {
      L1 = lcmB(L1, priors[i].d);
      L2 = lcmB(L2, likes[i].d);
    }
    const popN = L1 * L2;
    const withE = priors.map((p, i) => (p.n * (L1 / p.d)) * (likes[i].n * (L2 / likes[i].d)));
    const totE = withE.reduce((a, b) => a + b, 0n);
    const pE2 = new Frac(totE, popN);
    if (!pE.eq(pE2)) throw new Error('Bayes check P(E) mismatch');
    for (let i = 0; i < n; i++) {
      if (!posts[i].eq(new Frac(withE[i], totE))) throw new Error('Bayes check post mismatch');
    }
    return { priors, likes, joints, pE, posts };
  }

  // ------------------------------------------------------------------ 1) Nadir hastalık modeli (H3 s.62–64)
  function solveDisease(prev, sens, fpr) {
    const pD = F(prev), pPosD = F(sens), pPosDc = F(fpr);
    const res = solveBayes([pD, ONE.sub(pD)], [pPosD, pPosDc]);
    const negRes = solveBayes([pD, ONE.sub(pD)], [ONE.sub(pPosD), ONE.sub(pPosDc)]);
    return {
      pD,
      pDc: ONE.sub(pD),
      pPosD,
      pPosDc,
      tpJoint: res.joints[0],
      fpJoint: res.joints[1],
      pPos: res.pE,
      ppv: res.posts[0],
      pDcGivenPos: res.posts[1],
      pDgivenNeg: negRes.posts[0],
    };
  }

  // ------------------------------------------------------------------ 2) 4 Adımlı Ağaç Oynatıcı (Seed 0 = Sigorta H3 s.56 / In-class 3 S2)
  function genPlayer(r, def) {
    if (def) {
      const res = solveBayes([F(3, 10), F(7, 10)], [F(4, 10), F(2, 10)]);
      return {
        title: 'Sigorta · Kaza-yatkınlık (H3 s.56 / In-class 3 S2)',
        intro: 'Nüfusun %30\'u kaza-yatkın (A), %70\'i normal (Aᶜ). Bir yıl içinde kaza olasılığı yatkınlarda 0.40, normallerde 0.20. Poliçe sahibi 1. yılda kaza yaptı (E).',
        hNames: ['Kaza-yatkın (A)', 'Normal (Aᶜ)'],
        hShort: ['A', 'Aᶜ'],
        evName: 'Kaza (E)',
        evNeg: 'Kazasız (Eᶜ)',
        target: 0,
        res,
      };
    }
    for (let tries = 0; tries < 200; tries++) {
      const p1 = F(r.pick([2, 3, 4]), 10);
      const l1 = F(r.pick([4, 5, 6, 7]), 10);
      const l2 = F(r.pick([1, 2, 3]), 10);
      if (l1.eq(l2)) continue;
      const res = solveBayes([p1, ONE.sub(p1)], [l1, l2]);
      if (res.posts[0].d <= 50n) {
        return {
          title: 'Sigorta · Yeni oranlar',
          intro: `Nüfusun ${fPct(p1, 0)}'i kaza-yatkın (A), ${fPct(ONE.sub(p1), 0)}'i normal (Aᶜ). Bir yılda kaza olasılığı yatkınlarda ${fClean(l1)}, normallerde ${fClean(l2)}. Yeni poliçe sahibi kaza yaptı (E).`,
          hNames: ['Kaza-yatkın (A)', 'Normal (Aᶜ)'],
          hShort: ['A', 'Aᶜ'],
          evName: 'Kaza (E)',
          evNeg: 'Kazasız (Eᶜ)',
          target: 0,
          res,
        };
      }
    }
    return genPlayer(r, true);
  }

  // ------------------------------------------------------------------ 3) Vize S6: 3 Grup DNA (a / b / c)
  const DNA_CTXS = [
    {
      id: 'dna',
      title: 'Adli DNA Veritabanı (3 Şüpheli Grubu)',
      item: 'şüpheli',
      evWord: 'DNA eşleşti',
      evCode: 'M',
      groups: ['Grup I', 'Grup II', 'Grup III'],
      gCodes: ['E₁', 'E₂', 'E₃'],
    },
    {
      id: 'warehouse',
      title: 'Kalite Kontrol · 3 Depo Partisi',
      item: 'ürün',
      evWord: 'sensör arızalı',
      evCode: 'M',
      groups: ['Depo I', 'Depo II', 'Depo III'],
      gCodes: ['E₁', 'E₂', 'E₃'],
    },
  ];

  // sizes: [n1, n2, n3], matches: [m1, m2, m3]
  function solveDna(sizes, matches, ctx) {
    const N = sumN(sizes);
    const totalMatch = sumN(matches);
    const likes = sizes.map((n, i) => F(matches[i], n));
    // (a) Uniform selection over all N suspects: priors = [n1/N, n2/N, n3/N]
    const uniformPriors = sizes.map((n) => F(n, N));
    const partA = solveBayes(uniformPriors, likes);
    // Bağımsız kontrol: uniform seçimde P(M) = totalMatch / N ve P(E2|M) = matches[1] / totalMatch
    if (!partA.pE.eq(F(totalMatch, N))) throw new Error('DNA partA P(M) check');
    if (!partA.posts[1].eq(F(matches[1], totalMatch))) throw new Error('DNA partA post check');

    // (b) Equal priors on the 3 groups: [1/3, 1/3, 1/3]
    const equalPriors3 = [F(1, 3), F(1, 3), F(1, 3)];
    const partB = solveBayes(equalPriors3, likes);

    // (c) Group III ruled out -> restricted to Groups I & II with equal priors [1/2, 1/2]
    const equalPriors2 = [F(1, 2), F(1, 2)];
    const partC = solveBayes(equalPriors2, [likes[0], likes[1]]);

    // Bağımsız yeniden normalleştirme kontrolü: partB posteriors[1] / (partB.posts[0] + partB.posts[1]) === partC.posts[1]
    const renormCheck = partB.posts[1].div(partB.posts[0].add(partB.posts[1]));
    if (!partC.posts[1].eq(renormCheck)) throw new Error('DNA partC renorm check failed');

    return { ctx, sizes, matches, N, totalMatch, likes, partA, partB, partC };
  }

  function genDna(r, def) {
    if (def) return solveDna([5, 8, 7], [2, 3, 1], DNA_CTXS[0]);
    for (let tries = 0; tries < 500; tries++) {
      const n1 = r.int(4, 8), n2 = r.int(5, 10), n3 = r.int(4, 9);
      if (n1 === n2 && n2 === n3) continue; // grup büyüklükleri eşit olmasın ki (a) ≠ (b)!
      const m1 = r.int(1, n1 - 1), m2 = r.int(1, n2 - 1), m3 = r.int(1, n3 - 1);
      const l1 = F(m1, n1), l2 = F(m2, n2), l3 = F(m3, n3);
      if (l1.eq(l2) || l2.eq(l3)) continue;
      const d = solveDna([n1, n2, n3], [m1, m2, m3], r.pick(DNA_CTXS));
      // (a) ≠ (b) ve temiz kesir paydaları
      if (d.partA.pE.eq(d.partB.pE)) continue;
      if (d.partA.posts[1].eq(d.partB.posts[1])) continue;
      if (d.partB.posts[1].eq(d.partC.posts[1])) continue;
      if (d.partB.pE.d > 1000n || d.partB.posts[1].d > 500n || d.partC.posts[1].d > 150n) continue;
      return d;
    }
    return solveDna([5, 8, 7], [2, 3, 1], DNA_CTXS[0]);
  }

  // ------------------------------------------------------------------ 4) 3-Hipotezli Tablo Pratiği (Seed 0 = Fener H5 s.19)
  function genFlashlight(r, def) {
    if (def) {
      const priors = [F(2, 10), F(3, 10), F(5, 10)];
      const likes = [F(7, 10), F(4, 10), F(3, 10)];
      const res = solveBayes(priors, likes);
      return {
        title: 'Fener tipleri (H5 s.19)',
        intro: 'Bir kutuda 3 tip fener var: Tip 1 (%20), Tip 2 (%30), Tip 3 (%50). 100 saatten fazla dayanma olasılıkları sırasıyla 0.7, 0.4 ve 0.3. Rastgele seçilen fener 100 saatten fazla dayandı (E).',
        names: ['Tip 1', 'Tip 2', 'Tip 3'],
        evName: '>100 saat',
        target: 2, // Tip 3 posterior kazananı!
        winner: 2,
        likeWinner: 0,
        res,
      };
    }
    for (let tries = 0; tries < 500; tries++) {
      const u = [1, 1, 1];
      for (let k = 0; k < 7; k++) u[r.int(0, 2)]++;
      const l = [r.int(2, 8), r.int(2, 8), r.int(2, 8)];
      const priors = u.map((x) => F(x, 10));
      const likes = l.map((x) => F(x, 10));
      const res = solveBayes(priors, likes);
      // En olası posterior tek olsun
      const sorted = res.posts.map((v, i) => ({ v, i })).sort((a, b) => b.v.cmp(a.v));
      if (sorted[0].v.eq(sorted[1].v)) continue;
      const likeSorted = likes.map((v, i) => ({ v, i })).sort((a, b) => b.v.cmp(a.v));
      if (likeSorted[0].v.eq(likeSorted[1].v)) continue;
      if (res.posts[sorted[0].i].d > 200n) continue;
      return {
        title: 'Üç tedarikçi · Dayanıklılık',
        intro: `Bir depoda 3 tedarikçinin fenerleri var: Tip 1 (${fPct(priors[0], 0)}), Tip 2 (${fPct(priors[1], 0)}), Tip 3 (${fPct(priors[2], 0)}). 100 saatten fazla dayanma olasılıkları sırasıyla ${fClean(likes[0])}, ${fClean(likes[1])} ve ${fClean(likes[2])}. Rastgele bir fener 100 saatten fazla dayandı (E).`,
        names: ['Tip 1', 'Tip 2', 'Tip 3'],
        evName: '>100 saat',
        target: sorted[0].i,
        winner: sorted[0].i,
        likeWinner: likeSorted[0].i,
        res,
      };
    }
    return genFlashlight(r, true);
  }

  // ------------------------------------------------------------------ 5) Odds kısayolu (Seed 0 = H5 s.4–5 Madeni paralar)
  function solveOdds(nA, nB, pHA, pHB) {
    const priorA = F(nA, nA + nB);
    const priorB = F(nB, nA + nB);
    const lA = F(pHA), lB = F(pHB);
    const priorOdds = priorA.div(priorB);
    const lr = lA.div(lB);
    const postOdds = priorOdds.mul(lr);
    const postP = postOdds.div(ONE.add(postOdds));
    const bayes = solveBayes([priorA, priorB], [lA, lB]);
    if (!postP.eq(bayes.posts[0])) throw new Error('odds != Bayes');
    return { nA, nB, priorA, priorB, lA, lB, priorOdds, lr, postOdds, postP, pE: bayes.pE };
  }

  function genOdds(r, def) {
    if (def) return solveOdds(2, 1, F(1, 4), F(3, 4));
    for (let tries = 0; tries < 200; tries++) {
      const nA = r.int(1, 4), nB = r.int(1, 4);
      const pHA = r.pick([F(1, 4), F(1, 3), F(2, 5), F(1, 5)]);
      const pHB = r.pick([F(3, 4), F(2, 3), F(4, 5), F(3, 5)]);
      if (pHA.eq(pHB)) continue;
      const o = solveOdds(nA, nB, pHA, pHB);
      if (o.postP.d <= 40n && !o.postOdds.eq(o.postP) && o.postOdds.lt(F(5))) return o;
    }
    return solveOdds(2, 1, F(1, 4), F(3, 4));
  }

  // ------------------------------------------------------------------ 6) Tuzak soruları
  function buildQuizzes(dis, dna, fl, od, rs) {
    const rareQ = mcq(
      rs,
      'Kan testinde duyarlılık %95, yanlış pozitif %1, prevalans %0.5. Test pozitif çıktığında hasta olma olasılığı neden %95 değil yaklaşık %32.3\'tür?',
      [
        'Hastalık çok nadir olduğu için çok sayıdaki sağlıklı kişinin %1\'lik yanlış pozitifleri, az sayıdaki hastanın doğru pozitiflerinden daha fazladır',
        'Çünkü %95 ile %1 çarpılıp 3\'e bölünür',
        'Çünkü P(hasta | +) her zaman P(+ | hasta)\'nın üçte biridir',
        'Test aslında bozuktur; duyarlılığı %32.3\'tür',
      ],
      0,
      '1000 kişide ortalama 5 hasta (~4.75 doğru pozitif) ve 995 sağlıklı (~9.95 yanlış pozitif) vardır ⇒ 4.75 / 14.70 = 95/294 ≈ %32.3 (H3 s.64).',
      {
        1: 'Bayes formülü taban oranını (prevalans) pay ve paydada ağırlık olarak kullanır.',
        2: 'Prevalans %5 olsaydı aynı testte posterior %83.3\'e çıkardı — sabit bir oran yoktur.',
        3: 'Testin duyarlılığı P(+|hasta) = %95 doğrudur; değişen ters yöndeki P(hasta|+)\'dır.',
      }
    );

    const flWinQ = mcq(
      rs,
      `Kanıt (${fl.evName}) gözlendikten sonra hangi fener tipi en olasıdır?`,
      fl.names.map((n, i) => `${n} (posterior ${fStr(fl.res.posts[i])} ≈ ${fDec(fl.res.posts[i], 3)})`).concat(['Üçü de eşit olasıdır']),
      fl.winner,
      `En büyük posterior ${fl.names[fl.winner]}'dedir (${fStr(fl.res.posts[fl.winner])}).${fl.winner !== fl.likeWinner ? ` Dikkat: ${fl.names[fl.likeWinner]}'in olabilirliği en yüksek olsa da ${fl.names[fl.winner]}'ün önceli (prior) daha büyük olduğu için öne geçer!` : ''}`,
      (() => {
        const w = {};
        fl.names.forEach((n, i) => {
          if (i !== fl.winner) w[i] = `${n} posterior'ı ${fStr(fl.res.posts[i])} ≈ ${fDec(fl.res.posts[i], 3)}, oysa ${fl.names[fl.winner]} = ${fStr(fl.res.posts[fl.winner])} ≈ ${fDec(fl.res.posts[fl.winner], 3)}.`;
        });
        w[3] = 'Ortak olasılıklar P(Fᵢ∩E) farklı olduğu için posterior\'lar eşit değildir.';
        return w;
      })()
    );

    const trapQuiz = [
      // 1. P(A|B) vs P(B|A)
      mcq(
        rs,
        'Bir hastalık testi için P(+ | Hasta) = 0.95 veriliyor. "Testi pozitif çıkan birinin hasta olma olasılığı" hangisidir?',
        [
          'P(Hasta | +) — Bayes formülü ile öncel P(Hasta) ve yanlış pozitif P(+ | Sağlıklı) kullanılarak hesaplanır',
          'Doğrudan 0.95\'tir, çünkü P(+ | Hasta) = P(Hasta | +)',
          '1 − 0.95 = 0.05\'tir',
          'P(+ | Hasta) × P(Hasta) yeterlidir, P(+)\'ya bölmeye gerek yoktur',
        ],
        0,
        'P(Hasta|+) ≠ P(+|Hasta)! Payda P(+) = P(+|Hasta)P(Hasta) + P(+|Sağlıklı)P(Sağlıklı) mutlaka hesaplanmalıdır (H3 s.62–64).',
        {
          1: 'Klasik ters yön tuzağı (prosecutor\'s / base-rate fallacy): P(A|B) ≠ P(B|A).',
          2: '0.05 = P(− | Hasta), yani yanlış negatif oranıdır.',
          3: 'P(+)\'ya bölmezsen ortak olasılık P(Hasta ∩ +) bulursun, koşullu olasılık değil.',
        }
      ),
      // 2. Vize S6 (a) vs (b): Grup büyüklüğü vs eşit öncel
      mcq(
        rs,
        `3 grupta (${dna.sizes.join(', ')} kişi; toplam ${dna.N}) eşleşenler ${dna.matches.join(', ')}. "Üç grup EŞİT olasılıklı" varsayımı altında P(M) nedir?`,
        [
          `${fStr(dna.partB.pE)} — önceller (1/3, 1/3, 1/3)`,
          `${fStr(dna.partA.pE)} — önceller (${dna.sizes.map((x) => x + '/' + dna.N).join(', ')})`,
          `${fStr(dna.likes[0].add(dna.likes[1]).add(dna.likes[2]))} — koşullu olasılıkların ağırlıksız toplamı`,
          `${fStr(dna.partB.posts[1])} — bu posterior P(E₂|M)`,
        ],
        0,
        `Eşit öncel (1/3) ile P(M) = (1/3)(${dna.matches[0]}/${dna.sizes[0]}) + (1/3)(${dna.matches[1]}/${dna.sizes[1]}) + (1/3)(${dna.matches[2]}/${dna.sizes[2]}) = ${fStr(dna.partB.pE)}.`,
        {
          1: `Grup büyüklüğü tuzağı! ${fStr(dna.partA.pE)}, ${dna.N} kişiden uniform seçim yapıldığında (a şıkkı) çıkar; burada her grup 1/3 öncelli!`,
          2: 'Toplam olasılıkta koşullu olasılıklar öncellerle (1/3) çarpılmadan toplanmaz — yoksa 1\'i bile geçebilir!',
          3: `Bu P(M) değil, Bayes posterior'ı P(E₂|M) = ${fStr(dna.partB.posts[1])}.`,
        }
      ),
      // 3. Vize S6 (c): Grup III elenince yeniden normalleştirme
      mcq(
        rs,
        `Aynı problemde Grup III kesin olarak elendi (kalan Grup I ve II eşit öncelli 1/2, 1/2). Eşleşme bilindiğine göre güncellenen P(E₂ | M) nedir?`,
        [
          `${fStr(dna.partC.posts[1])} (payda yeni P(M) = ${fStr(dna.partC.pE)})`,
          `${fStr(dna.partB.posts[1])} (Grup III elense de P(E₂|M) değişmez)`,
          `${fStr(dna.partB.joints[1].div(dna.partB.pE.sub(dna.partB.joints[2])).div(2))} (yeni öncel 1/2 ile çarpılıp eski payda kullanılır)`,
          `${fStr(dna.likes[1])} (yalnız Grup II'deki eşleşme oranı)`,
        ],
        0,
        `Grup III elenince yeni önceller 1/2, 1/2 ⇒ P(M) = ${fStr(dna.partC.pE)}, P(E₂|M) = ${fStr(dna.partC.posts[1])}. (Aynı sonuç eski posterior'ları yeniden normalleştirerek de çıkar!)`,
        {
          1: 'Bir hipotez elenince kalan hipotezlerin olasılıkları toplamı 1 olacak şekilde yeniden normalleştirilir; P(E₂|M) artar!',
          2: 'Payda da yeni duruma göre güncellenmelidir: yalnız Grup I ve II yaprakları toplanır.',
          3: `Bu ters yön P(M | E₂) = ${fStr(dna.likes[1])}.`,
        }
      ),
      // 4. Toplam olasılık ağırlık tuzağı
      mcq(
        rs,
        'İki ayrık hipotez F ve Fᶜ için P(E|F) = 0.4, P(E|Fᶜ) = 0.2 ve P(F) = 0.3 ise P(E) kaçtır?',
        ['0.26', '0.60', '0.30', '0.12'],
        0,
        'Toplam olasılık ağırlıklı ortalamadır: P(E) = (0.4)(0.3) + (0.2)(0.7) = 0.12 + 0.14 = 0.26 (H3 s.56).',
        {
          1: 'Ağırlıkları unutup 0.4 + 0.2 = 0.60 yaptın! P(F)=0.3 ve P(Fᶜ)=0.7 ile çarpmalısın.',
          2: '0.30 ağırlıksız aritmetik ortalama (0.4+0.2)/2 olur; ancak P(F) = 0.5 iken geçerlidir.',
          3: '0.12 yalnızca P(E ∩ F) koludur; P(E ∩ Fᶜ) = 0.14 kolunu da ekle.',
        },
        { optw: 140 }
      ),
      // 5. En yüksek likelihood ≠ en yüksek posterior
      mcq(
        rs,
        'Bayes güncellemesinde P(E | F₁) diğer tüm hipotezlerden büyükse, P(F₁ | E) kesinlikle en büyük posterior mudur?',
        [
          'Hayır — öncel P(F₁) çok küçükse daha büyük öncelli bir hipotezin P(E|Fᵢ)P(Fᵢ) çarpımı daha büyük olabilir',
          'Evet — kanıtı en iyi açıklayan hipotez her zaman en yüksek posterior\'ı alır',
          'Evet — çünkü payda P(E) herkes için aynıdır ve önceller sadeleşir',
          'Hayır — posterior her zaman öncel P(Fᵢ)\'ye eşittir',
        ],
        0,
        'Örn. Fener (H5 s.19): Tip 1\'in olabilirliği 0.7 ile en büyük, ama Tip 3\'ün önceli %50 olduğu için 0.5·0.3 = 0.15 > 0.2·0.7 = 0.14 ⇒ Tip 3 kazanır!',
        {
          1: 'Öncel olasılıkları ihmal ettin! Pay P(E|Fᵢ)·P(Fᵢ) çarpımıdır.',
          2: 'Önceller yalnızca tüm hipotezler EŞİT öncelliyse sadeleşir.',
          3: 'Kanıt olabilirlikleri farklıysa posterior öncelden farklı olur.',
        }
      ),
      // 6. Odds vs Olasılık
      mcq(
        rs,
        `Güncelleme sonrası bir hipotezin odds'u ${fStr(od.postOdds)} çıktı. Bu hipotezin olasılığı P(H | E) nedir?`,
        [
          `${fStr(od.postP)} (= odds / (1 + odds))`,
          `${fStr(od.postOdds)} (odds zaten olasılıktır)`,
          `${fStr(ONE.sub(od.postP))} (= 1 / (1 + odds))`,
          `${fStr(od.lr)} (olabilirlik oranı)`,
        ],
        0,
        `Odds = α ise olasılık P = α / (1 + α) = (${fStr(od.postOdds)}) / (1 + ${fStr(od.postOdds)}) = ${fStr(od.postP)} (H5 s.5).`,
        {
          1: 'Odds ≠ olasılık! Örn. odds = 2/3 iken olasılık (2/3)/(5/3) = 2/5\'tir (H5 s.5).',
          2: '1 / (1 + odds) tümleyenin olasılığı P(Hᶜ | E)\'dir.',
          3: 'Olabilirlik oranı eski odds\'la çarpılarak yeni odds\'u verir, doğrudan olasılık değildir.',
        },
        { optw: 190 }
      ),
    ];

    return { rareQ, flWinQ, trapQuiz };
  }

  // ------------------------------------------------------------------ senaryo üreticisi (saf, DOM yok)
  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;

    const disease = solveDisease(F(5, 1000), F(95, 100), F(1, 100)); // H3 s.62–64 (95/294)
    const player = genPlayer(r, def);
    const dna = genDna(r, def);
    const flashlight = genFlashlight(r, def);
    const odds = genOdds(r, def);
    const quizzes = buildQuizzes(disease, dna, flashlight, odds, rs);

    return {
      seed,
      def,
      disease,
      player,
      dna,
      flashlight,
      odds,
      rareQ: quizzes.rareQ,
      flWinQ: quizzes.flWinQ,
      trapQuiz: quizzes.trapQuiz,
    };
  }

  // ================================================================== DOM & Stil
  const STEPS = [
    { t: 'Nadir hastalık tuzağı', sc: false },
    { t: '4 adımda ağaç', sc: true },
    { t: 'Canlı laboratuvar', sc: false },
    { t: 'Vize S6 (a) · Uniform', sc: true },
    { t: 'Vize S6 (b) · Eşit öncel', sc: true },
    { t: 'Vize S6 (c) · Grup eleme', sc: true },
    { t: 'Sıra sende · Bayes tablosu', sc: true },
    { t: 'Odds kısayolu', sc: true },
    { t: 'Özet ve tuzaklar', sc: true },
  ];

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('walk-bayes-css')) return;
    const st = document.createElement('style');
    st.id = 'walk-bayes-css';
    st.textContent = `
      .wb-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; margin: 10px 0; }
      .wb-kpi > div { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; }
      .wb-kpi .kl { font-size: 11.5px; color: var(--muted); }
      .wb-kpi .kv { font: 700 18px var(--mono); margin-top: 2px; }
      .wb-split { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); gap: 12px; align-items: start; }
      @media (max-width: 720px) { .wb-split { grid-template-columns: 1fr; } }
      .wb-panel { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 10px; }
      .wb-ptitle { font-size: 12px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px; }
      .wb-sl { display: grid; grid-template-columns: minmax(110px, 1fr) 1.3fr 54px; gap: 6px; align-items: center; font-size: 13px; margin: 4px 0; }
      .wb-sl output { font-family: var(--mono); font-weight: 700; text-align: right; }
      .wb-pills { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
      .wb-pill { font: 600 12px var(--font); padding: 4px 9px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
      .wb-pill:hover { border-color: var(--acc); }
      .wb-pill.on { background: var(--acc); border-color: var(--acc); color: #fff; }
      .wb-stepper { display: flex; flex-wrap: wrap; gap: 5px; margin: 8px 0; }
      .wb-st { font: 600 12px var(--font); padding: 5px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg); color: var(--muted); cursor: pointer; }
      .wb-st.done { background: var(--acc-soft); color: var(--acc); border-color: var(--acc); }
      .wb-st.now { background: var(--acc); color: #fff; border-color: var(--acc); }
      .wb-roster { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px; margin: 10px 0; }
      .wb-grp { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 10px; transition: opacity .2s; }
      .wb-grp.elim { opacity: 0.32; border-style: dashed; }
      .wb-grp-h { font-weight: 700; font-size: 13.5px; margin-bottom: 6px; display: flex; justify-content: space-between; }
      .wb-dots { display: flex; flex-wrap: wrap; gap: 5px; }
      .wb-person { width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font: 700 10.5px var(--mono); border: 1.5px solid var(--line); background: var(--card); color: var(--muted); }
      .wb-person.hit { background: var(--good); border-color: var(--good); color: #fff; }
      .wb-leg { display: flex; flex-wrap: wrap; gap: 6px 12px; font-size: 11.5px; color: var(--muted); margin-top: 6px; }
      .wb-leg i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; vertical-align: -1px; margin-right: 4px; }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const fracHtml = (a, b) => `<span class="w-frac"><span>${a}</span><span>${b}</span></span>`;
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  function mountFracQ(slot, sp, onOk) {
    slot.className = 'w-q';
    const ph = sp.intOnly ? 'tam sayı' : 'örn. 105/257 veya 0.4086';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" autocomplete="off" spellcheck="false" placeholder="${ph}" style="width:${sp.intOnly ? '110px' : '175px'}" aria-label="cevap">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Kontrol</button><button class="btn ghost sm">Göster</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const raw = inp.value;
      const parsed = Frac.parse(raw);
      if (!parsed) { fb.className = 'w-fb bad'; fb.innerHTML = 'Geçerli bir kesir (örn. 105/257) ya da sayı (örn. 0.4086) yaz.'; return; }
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

  // ------------------------------------------------------------------ Ortak SVG bileşenleri
  const H_COLORS = ['var(--good)', 'var(--acc)', 'var(--c-acc)'];

  // Dal kalınlığı olasılıkla orantılı canlı olasılık ağacı (2 veya 3 hipotez)
  // branches: [{ name, prior (num 0..1), priorTxt, like (num 0..1), likeTxt, joint (num), jointTxt, post (num), postTxt, color, elim }]
  // opts: { evName, evNeg, stage (1..4, default 4), focusIdx (-1 or i), compact }
  function renderBayesTreeSVG(branches, opts) {
    opts = opts || {};
    const stage = opts.stage || 4;
    const focusIdx = opts.focusIdx !== undefined ? opts.focusIdx : -1;
    const evName = opts.evName || 'E';
    const evNeg = opts.evNeg || 'Eᶜ';
    const n = branches.length;
    const W = 560, H = n === 2 ? 236 : 312;
    const rx = 42, ry = H / 2, mx = 205, lx = 390;
    const ys = n === 2 ? [66, 170] : [54, 156, 258];
    const dy = n === 2 ? 32 : 25;
    const sw = (p) => (1.2 + Math.max(0, Math.min(1, p)) * 9.5).toFixed(1);

    let g = '';
    branches.forEach((b, i) => {
      const y = ys[i], yE = y - dy, yN = y + dy;
      const col = b.color || H_COLORS[i % H_COLORS.length];
      const dimAll = !!b.elim;
      const dimNonFocus = stage >= 4 && focusIdx >= 0 && focusIdx !== i;
      const opBranch = dimAll ? 0.16 : dimNonFocus ? 0.45 : 0.92;
      const opNeg = dimAll ? 0.1 : stage >= 3 ? 0.2 : 0.55;

      // 1. seviye dalı: kök -> F_i (kalınlık ∝ P(F_i))
      g += `<line x1="${rx}" y1="${ry}" x2="${mx}" y2="${y}" stroke="${col}" stroke-width="${sw(b.prior)}" opacity="${opBranch}" stroke-linecap="round"/>`;
      const p1x = (rx + mx) / 2 - 4, p1y = (ry + y) / 2 - 7;
      g += `<text x="${p1x}" y="${p1y}" text-anchor="middle" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11.5px;opacity:${dimAll ? 0.35 : 1}">${b.priorTxt}</text>`;

      // 2. seviye: F_i -> E (kalınlık ∝ joint veya like)
      g += `<line x1="${mx}" y1="${y}" x2="${lx}" y2="${yE}" stroke="${col}" stroke-width="${sw(Math.max(b.joint, b.like * 0.45))}" opacity="${opBranch}" stroke-linecap="round"/>`;
      const p2x = (mx + lx) / 2, p2y = (y + yE) / 2 - 5;
      g += `<text x="${p2x}" y="${p2y}" text-anchor="middle" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11px;opacity:${dimAll ? 0.35 : 1}">${evName}: ${b.likeTxt}</text>`;

      // 2. seviye: F_i -> E^c
      const negP = Math.max(0, 1 - b.like);
      g += `<line x1="${mx}" y1="${y}" x2="${lx}" y2="${yN}" stroke="var(--muted)" stroke-width="${sw(negP * b.prior)}" opacity="${opNeg}" stroke-dasharray="${stage >= 3 ? '4 3' : ''}"/>`;
      g += `<text x="${(mx + lx) / 2}" y="${(y + yN) / 2 + 12}" text-anchor="middle" style="fill:var(--muted);font-family:var(--mono);font-size:10px;opacity:${opNeg}">${evNeg}: ${(negP * 100).toFixed(negP * 100 % 1 === 0 ? 0 : 1)}%</text>`;

      // Ara düğüm F_i
      g += `<rect x="${mx - 42}" y="${y - 14}" width="84" height="28" rx="8" fill="var(--card)" stroke="${col}" stroke-width="${dimAll ? 1 : 2}" opacity="${dimAll ? 0.35 : 1}"/>`;
      g += `<text x="${mx}" y="${y + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:11.5px;opacity:${dimAll ? 0.45 : 1}">${b.name}</text>`;
      if (dimAll) {
        g += `<line x1="${mx - 44}" y1="${y - 14}" x2="${mx + 44}" y2="${y + 14}" stroke="var(--bad)" stroke-width="2.2"/>`;
      }

      // E yaprağı kutusu (Aşama 2+)
      if (stage >= 2) {
        const hl = !dimAll && (stage === 3 || focusIdx === i || (stage === 4 && focusIdx < 0));
        const txt = stage >= 4 && !dimAll && b.postTxt ? `${b.jointTxt} → ${b.postTxt}` : b.jointTxt;
        g += `<rect x="${lx}" y="${yE - 13}" width="162" height="26" rx="7" fill="${hl ? 'var(--card)' : 'var(--bg)'}" stroke="${col}" stroke-width="${hl ? 2 : 1}" opacity="${opBranch}"/>`;
        g += `<text x="${lx + 8}" y="${yE + 4}" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11px;opacity:${opBranch}">${dimAll ? 'elendi (0)' : txt}</text>`;
      }
      // E^c yaprak etiketi
      g += `<text x="${lx + 6}" y="${yN + 4}" style="fill:var(--muted);font-family:var(--mono);font-size:10px;opacity:${opNeg}">${evNeg}</text>`;
    });

    // Kök düğüm
    g += `<circle cx="${rx}" cy="${ry}" r="20" fill="var(--card)" stroke="var(--acc)" stroke-width="2"/><text x="${rx}" y="${ry + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:11px">Başla</text>`;

    return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Canlı olasılık ağacı">${g}</svg>`;
  }

  // 1000 kişilik "doğal frekans" 50×20 ızgarası (inline SVG)
  // segments: [{ count (0..1000), color, label, faded }] — toplam 1000'e tamamlanır
  function render1000GridSVG(segments) {
    const W = 500, H = 206, cols = 50, rows = 20, cell = 9.4, gap = 1.6, ox = 15, oy = 8;
    const cells = [];
    segments.forEach((s) => {
      const k = Math.max(0, Math.round(s.count));
      for (let i = 0; i < k && cells.length < 1000; i++) cells.push(s);
    });
    while (cells.length < 1000) cells.push({ color: 'var(--line)', faded: true });

    let rects = '';
    for (let idx = 0; idx < 1000; idx++) {
      const r = Math.floor(idx / cols), c = idx % cols;
      const x = ox + c * cell, y = oy + r * cell;
      const s = cells[idx];
      rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cell - gap).toFixed(1)}" height="${(cell - gap).toFixed(1)}" rx="1.6" fill="${s.color}" opacity="${s.faded ? '0.26' : '0.92'}"/>`;
    }
    return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="1000 kişilik doğal frekans ızgarası">${rects}</svg>`;
  }

  // Prior vs Posterior karşılaştırma çubukları (inline SVG)
  function renderPriorPostBars(names, priors, posts, colors) {
    const n = names.length, W = 560, H = 36 + n * 44, bx = 92, bw = 360;
    let g = `<rect x="${bx}" y="6" width="10" height="10" rx="2" fill="var(--muted)" opacity="0.45"/><text x="${bx + 15}" y="15" style="font-size:11px">Öncel (Prior)</text>`;
    g += `<rect x="${bx + 115}" y="6" width="10" height="10" rx="2" fill="var(--acc)"/><text x="${bx + 130}" y="15" style="font-size:11px">Sonsal (Posterior)</text>`;
    names.forEach((nm, i) => {
      const y = 30 + i * 44;
      const col = colors[i % colors.length];
      const wPr = Math.max(2, priors[i] * bw);
      const wPo = Math.max(2, posts[i] * bw);
      g += `<text x="${bx - 8}" y="${y + 18}" text-anchor="end" style="fill:var(--ink);font-weight:700;font-size:12px">${nm}</text>`;
      g += `<rect x="${bx}" y="${y}" width="${wPr.toFixed(1)}" height="12" rx="3" fill="var(--muted)" opacity="0.4"/>`;
      g += `<text x="${(bx + wPr + 6).toFixed(1)}" y="${y + 10}" style="font-family:var(--mono);font-size:10.5px">${(priors[i] * 100).toFixed(1)}%</text>`;
      g += `<rect x="${bx}" y="${y + 15}" width="${wPo.toFixed(1)}" height="14" rx="3" fill="${col}" opacity="0.9"/>`;
      g += `<text x="${(bx + wPo + 6).toFixed(1)}" y="${y + 26}" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11.5px">${(posts[i] * 100).toFixed(1)}%</text>`;
    });
    return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Prior ve posterior karşılaştırması">${g}</svg>`;
  }

  /* ---------------- 1 · Nadir hastalık tuzağı (slider + canlı ağaç + 1000 kişi) */
  function s1(el, sc) {
    let prevPct = 0.5, sensPct = 95, fprPct = 1; // H3 s.62–64 varsayılan

    el.innerHTML = `${kick('Neden Bayes? · H3 s.62–64')}<h2>%95 doğru test pozitif çıktı — gerçekten hasta mısın?</h2>
      <p>Bir kan testi hasta kişilerde <b>%95</b> pozitif veriyor, sağlıklı kişilerde yalnızca <b>%1</b> yanlış pozitif veriyor. Nüfusun <b>%0.5</b>'i hasta. Testin pozitif çıktı! Sezgi “%95 hastayım” der — ama <b>1000 kişiye</b> bakınca gerçek bambaşka:</p>
      <div class="w-box">
        <div class="wb-pills" id="pre1">
          <button class="wb-pill on" data-p="0.5,95,1">📘 Ders notu (%0.5 / %95 / %1)</button>
          <button class="wb-pill" data-p="5,95,1">Yaygın (%5)</button>
          <button class="wb-pill" data-p="25,95,1">Yüksek risk (%25)</button>
          <button class="wb-pill" data-p="0.1,99,1">Çok nadir (%0.1, %99 test)</button>
        </div>
        <div class="wb-sl"><span>Prevalans <b>P(Hasta)</b></span><input type="range" id="rPrev" min="0.1" max="50" step="0.1" value="0.5" aria-label="prevalans"><output id="oPrev">0.5%</output></div>
        <div class="wb-sl"><span>Duyarlılık <b>P(+ | Hasta)</b></span><input type="range" id="rSens" min="50" max="100" step="1" value="95" aria-label="duyarlılık"><output id="oSens">95%</output></div>
        <div class="wb-sl"><span>Yanlış pozitif <b>P(+ | Sağlıklı)</b></span><input type="range" id="rFpr" min="0.5" max="20" step="0.5" value="1" aria-label="yanlış pozitif"><output id="oFpr">1.0%</output></div>

        <div class="wb-kpi" id="kpi1"></div>
        <div class="wb-split">
          <div class="wb-panel"><div class="wb-ptitle">Canlı olasılık ağacı (dal kalınlığı ∝ olasılık)</div><div id="tree1"></div></div>
          <div class="wb-panel"><div class="wb-ptitle">1000 kişilik doğal frekans ızgarası</div><div id="grid1"></div><div class="wb-leg" id="leg1"></div></div>
        </div>
        <div class="w-callout" id="ins1" style="margin-bottom:0"></div>
      </div>
      <div id="m1"></div>`;

    function draw() {
      $(el, '#rPrev').value = prevPct; $(el, '#oPrev').textContent = `${prevPct.toFixed(1)}%`;
      $(el, '#rSens').value = sensPct; $(el, '#oSens').textContent = `${sensPct}%`;
      $(el, '#rFpr').value = fprPct; $(el, '#oFpr').textContent = `${fprPct.toFixed(1)}%`;

      const pD = prevPct / 100, se = sensPct / 100, fp = fprPct / 100;
      const tp = pD * se, fn = pD * (1 - se), fpJ = (1 - pD) * fp, tn = (1 - pD) * (1 - fp);
      const pPos = tp + fpJ;
      const ppv = pPos > 0 ? tp / pPos : 0;

      // Kesin kesir (tam olarak ders notu değerleriyse 95/294 göster!)
      const isNotes = Math.abs(prevPct - 0.5) < 1e-9 && sensPct === 95 && Math.abs(fprPct - 1) < 1e-9;
      const ppvExact = isNotes ? '95/294 ≈ ' : '';

      $(el, '#kpi1').innerHTML = `
        <div><div class="kl">Doğru pozitif (TP / 1000)</div><div class="kv" style="color:var(--good)">${(tp * 1000).toFixed(1)} <small class="w-note">kişi</small></div></div>
        <div><div class="kl">Yanlış pozitif (FP / 1000)</div><div class="kv" style="color:var(--bad)">${(fpJ * 1000).toFixed(1)} <small class="w-note">kişi</small></div></div>
        <div><div class="kl">Toplam pozitif P(+)</div><div class="kv">${(pPos * 100).toFixed(2)}%</div></div>
        <div><div class="kl">P(Hasta | Test +)</div><div class="kv" style="color:var(--acc)">${ppvExact}${(ppv * 100).toFixed(1)}%</div></div>`;

      $(el, '#tree1').innerHTML = renderBayesTreeSVG([
        { name: 'Hasta', prior: pD, priorTxt: `${prevPct.toFixed(1)}%`, like: se, likeTxt: `${sensPct}%`, joint: tp, jointTxt: `${(tp * 100).toFixed(2)}%`, post: ppv, postTxt: `P=${(ppv * 100).toFixed(1)}%`, color: 'var(--good)' },
        { name: 'Sağlıklı', prior: 1 - pD, priorTxt: `${(100 - prevPct).toFixed(1)}%`, like: fp, likeTxt: `${fprPct.toFixed(1)}%`, joint: fpJ, jointTxt: `${(fpJ * 100).toFixed(2)}%`, post: 1 - ppv, postTxt: `P=${((1 - ppv) * 100).toFixed(1)}%`, color: 'var(--bad)' },
      ], { evName: '+', evNeg: '−', stage: 4, focusIdx: 0 });

      // 1000 kişi yuvarlama (toplam tam 1000; TP en az 1 görünür olsun eğer tp > 0)
      const tpC = tp > 0 ? Math.max(1, Math.round(tp * 1000)) : 0;
      const fpC = fpJ > 0 ? Math.max(1, Math.round(fpJ * 1000)) : 0;
      const fnC = Math.round(fn * 1000);
      const tnC = Math.max(0, 1000 - tpC - fpC - fnC);
      $(el, '#grid1').innerHTML = render1000GridSVG([
        { count: tpC, color: 'var(--good)' },
        { count: fpC, color: 'var(--bad)' },
        { count: fnC, color: 'var(--warn)', faded: true },
        { count: tnC, color: 'var(--muted)', faded: true },
      ]);
      $(el, '#leg1').innerHTML = `
        <span><i style="background:var(--good)"></i>Doğru + (~${(tp * 1000).toFixed(1)})</span>
        <span><i style="background:var(--bad)"></i>Yanlış + (~${(fpJ * 1000).toFixed(1)})</span>
        <span><i style="background:var(--warn);opacity:.4"></i>Yanlış − (~${(fn * 1000).toFixed(1)})</span>
        <span><i style="background:var(--muted);opacity:.3"></i>Doğru − (~${(tn * 1000).toFixed(1)})</span>`;

      $(el, '#ins1').innerHTML = fpJ > tp
        ? `<b>Taban oranı tuzağı devrede!</b> Pozitif çıkan ~${(pPos * 1000).toFixed(1)} kişinin çoğunluğu <b>sağlıklı</b> (${(fpJ * 1000).toFixed(1)} yanlış + vs ${(tp * 1000).toFixed(1)} doğru +).${isNotes ? ' Ders notu H3 s.64: 200 kişide 0.95 doğru + / (0.95 + 1.99) = <b>95/294 ≈ %32.31</b>.' : ''} Prevalans kaydırıcısını %5\'e çekip ne olduğuna bak!`
        : `<b>Prevalans yükseldi:</b> Şimdi doğru pozitifler (${(tp * 1000).toFixed(1)}) yanlış pozitifleri (${(fpJ * 1000).toFixed(1)}) geçti ⇒ P(Hasta | +) = <b>${(ppv * 100).toFixed(1)}%</b>. Aynı test, ama farklı popülasyonda bambaşka anlam!`;
    }

    $(el, '#rPrev').oninput = (e) => { prevPct = +e.target.value; draw(); };
    $(el, '#rSens').oninput = (e) => { sensPct = +e.target.value; draw(); };
    $(el, '#rFpr').oninput = (e) => { fprPct = +e.target.value; draw(); };
    el.querySelectorAll('#pre1 button').forEach((b) => (b.onclick = () => {
      const [p, s, f] = b.dataset.p.split(',').map(Number);
      prevPct = p; sensPct = s; fprPct = f;
      el.querySelectorAll('#pre1 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();
    mountMcq($(el, '#m1'), sc.rareQ);
  }

  /* ---------------- 2 · 4 Adımda Ağaç Oynatıcı + Tıklanabilir Formül */
  function s2(el, sc) {
    const P = sc.player, R = P.res;
    let stg = 1;
    const STG_DESC = [
      '<b>Adım 1 · Dalları yaz:</b> Kökten öncel olasılıkları P(Fᵢ), ikinci seviyede koşullu olabilirlikleri P(E | Fᵢ) yaz. Dal kalınlığı olasılıkla orantılı!',
      `<b>Adım 2 · Yaprakları çarp:</b> Çarpma kuralıyla her kanıt yaprağını bul: P(${P.hShort[0]}∩E) = ${fClean(R.priors[0])}·${fClean(R.likes[0])} = <b>${fClean(R.joints[0])}</b>, P(${P.hShort[1]}∩E) = ${fClean(R.priors[1])}·${fClean(R.likes[1])} = <b>${fClean(R.joints[1])}</b>.`,
      `<b>Adım 3 · Kanıtlı yaprakları topla = P(E):</b> Toplam olasılık kanunu (Eq. 3.4): P(E) = ${fClean(R.joints[0])} + ${fClean(R.joints[1])} = <b>${fShow(R.pE)}</b>. Eᶜ dalları artık devre dışı!`,
      `<b>Adım 4 · İlgilenilen yaprak / toplam = Posterior:</b> Bayes formülü (Eq. 3.5): P(${P.hShort[0]} | E) = ${fClean(R.joints[0])} / ${fClean(R.pE)} = <b>${fShow(R.posts[0])}</b> (öncel ${fPct(R.priors[0], 0)} → sonsal ${fPct(R.posts[0], 1)}!).`,
    ];

    el.innerHTML = `${kick('Mekanizma · 4 sabit adım')}<h2>Her Bayes sorusu aynı 4 adımda çözülür</h2>
      <p><b>${P.title}:</b> ${P.intro}</p>
      <div class="w-box">
        <div class="wb-stepper" id="stPills">
          <button class="wb-st" data-s="1">1 · Dalları yaz</button>
          <button class="wb-st" data-s="2">2 · Yaprakları çarp</button>
          <button class="wb-st" data-s="3">3 · Topla = P(E)</button>
          <button class="wb-st" data-s="4">4 · Böl = Posterior</button>
        </div>
        <div id="tree2"></div>
        <div class="w-callout" id="stTxt2"></div>
        <div class="w-row">
          <button class="btn ghost sm" id="p2Prev">◀ Önceki aşama</button>
          <button class="btn primary sm" id="p2Next">Sonraki aşama ▶</button>
        </div>
      </div>

      <div class="w-box">
        <p style="margin-top:0"><b>Bayes formülünün (Eq. 3.5) parçalarına dokun:</b></p>
        <div class="w-formula" style="font-size:19px">
          <span class="w-part w-conf" data-p="post">P(F<sub>j</sub> | E)</span> =
          ${fracHtml('<span class="w-part w-var" data-p="like">P(E | F<sub>j</sub>)</span> · <span class="w-part w-acc" data-p="prior">P(F<sub>j</sub>)</span>', '<span class="w-part w-ok" data-p="ev">Σ<sub>i</sub> P(E | F<sub>i</sub>) · P(F<sub>i</sub>)</span>')}
        </div>
        <div class="w-cards">
          <div class="w-card" data-p="prior" style="--c:var(--c-acc)"><div class="w-acc">P(F<sub>j</sub>) · Öncel (Prior)</div><p class="w-note">Kanıttan <i>önceki</i> inanç / grup payı. Partition oluşturur: Σ P(Fᵢ) = 1.</p></div>
          <div class="w-card" data-p="like" style="--c:var(--c-var)"><div class="w-var">P(E | F<sub>j</sub>) · Olabilirlik</div><p class="w-note">“F<sub>j</sub> doğruysa kanıt E ne kadar olası?” Genelde soruda doğrudan verilir.</p></div>
          <div class="w-card" data-p="ev" style="--c:var(--good)"><div class="w-ok">P(E) · Toplam Olasılık</div><p class="w-note">Tüm E yapraklarının toplamı (Eq. 3.4). Payda tüm hipotezlerde ortaktır.</p></div>
          <div class="w-card" data-p="post" style="--c:var(--c-conf)"><div class="w-conf">P(F<sub>j</sub> | E) · Sonsal (Posterior)</div><p class="w-note">Kanıt E görüldükten <i>sonraki</i> güncellenmiş olasılık. Σ P(F<sub>j</sub>|E) = 1.</p></div>
        </div>
      </div>`;

    const branches = [0, 1].map((i) => ({
      name: P.hNames[i],
      prior: R.priors[i].toNumber(),
      priorTxt: fClean(R.priors[i]),
      like: R.likes[i].toNumber(),
      likeTxt: fClean(R.likes[i]),
      joint: R.joints[i].toNumber(),
      jointTxt: `P=${fClean(R.joints[i])}`,
      post: R.posts[i].toNumber(),
      postTxt: `${fStr(R.posts[i])}`,
      color: H_COLORS[i],
    }));

    function draw() {
      el.querySelectorAll('#stPills button').forEach((b) => {
        const s = +b.dataset.s;
        b.classList.toggle('now', s === stg);
        b.classList.toggle('done', s < stg);
      });
      $(el, '#tree2').innerHTML = renderBayesTreeSVG(branches, {
        evName: P.evName, evNeg: P.evNeg, stage: stg, focusIdx: stg === 4 ? 0 : -1,
      });
      $(el, '#stTxt2').innerHTML = STG_DESC[stg - 1];
      $(el, '#p2Prev').disabled = stg <= 1;
      $(el, '#p2Next').textContent = stg >= 4 ? 'Başa dön ↺' : 'Sonraki aşama ▶';
    }
    el.querySelectorAll('#stPills button').forEach((b) => (b.onclick = () => { stg = +b.dataset.s; draw(); }));
    $(el, '#p2Prev').onclick = () => { stg = Math.max(1, stg - 1); draw(); };
    $(el, '#p2Next').onclick = () => { stg = stg >= 4 ? 1 : stg + 1; draw(); };
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    draw();
  }

  /* ---------------- 3 · Canlı Laboratuvar (3 Hipotez: Prior + Likelihood slider'ları + Ağaç + 1000 kişi) */
  function s3(el) {
    // 3 öncel ağırlığı (otomatik normalize) + 3 olabilirlik (%)
    let w = [10, 10, 10]; // eşit öncel 1/3, 1/3, 1/3
    let l = [40, 38, 14]; // Vize S6 yakın (2/5=40%, 3/8=37.5%, 1/7=14.3%)
    let labels = ['Grup I', 'Grup II', 'Grup III'];

    const PRESETS = [
      { id: 's6b', lbl: '📘 Vize S6 (b) Eşit öncel (1/3)', w: [10, 10, 10], l: [40, 37.5, 14.3], names: ['Grup I', 'Grup II', 'Grup III'] },
      { id: 's6a', lbl: '📘 Vize S6 (a) Grup büyüklüğü (5,8,7)', w: [5, 8, 7], l: [40, 37.5, 14.3], names: ['Grup I', 'Grup II', 'Grup III'] },
      { id: 's6c', lbl: '📘 Vize S6 (c) Grup III = 0', w: [10, 10, 0], l: [40, 37.5, 14.3], names: ['Grup I', 'Grup II', 'Grup III'] },
      { id: 'fl', lbl: '📘 Fener H5 s.19 (%20/%30/%50)', w: [2, 3, 5], l: [70, 40, 30], names: ['Tip 1', 'Tip 2', 'Tip 3'] },
    ];

    el.innerHTML = `${kick('Canlı laboratuvar · 3 hipotez')}<h2>Prior ve Likelihood değişince ağaç ve 1000 kişi nasıl değişir?</h2>
      <p>Hazır bir senaryo seç ya da kaydırıcıları sürükle. Öncel ağırlıklarını (<b>Grup III'ü 0'a indirmeyi dene!</b>) ve olabilirlikleri değiştirirken <b>dal kalınlıklarının</b>, <b>1000 kişilik ızgaranın</b> ve <b>posterior çubuklarının</b> anında nasıl güncellendiğini izle.</p>
      <div class="w-box">
        <div class="wb-pills" id="pre3">${PRESETS.map((p, i) => `<button class="wb-pill${i === 0 ? ' on' : ''}" data-i="${i}">${p.lbl}</button>`).join('')}</div>
        <div class="w-grid2">
          <div>
            <div class="wb-ptitle">Öncel ağırlıkları (otomatik %100'e normalize)</div>
            <div class="wb-sl"><span id="ln0" style="color:var(--good);font-weight:700">Grup I</span><input type="range" id="rw0" min="0" max="20" step="1"><output id="ow0"></output></div>
            <div class="wb-sl"><span id="ln1" style="color:var(--acc);font-weight:700">Grup II</span><input type="range" id="rw1" min="0" max="20" step="1"><output id="ow1"></output></div>
            <div class="wb-sl"><span id="ln2" style="color:var(--c-acc);font-weight:700">Grup III</span><input type="range" id="rw2" min="0" max="20" step="1"><output id="ow2"></output></div>
          </div>
          <div>
            <div class="wb-ptitle">Olabilirlikler P(E | Fᵢ)</div>
            <div class="wb-sl"><span>P(E | F₁)</span><input type="range" id="rl0" min="0" max="100" step="0.5"><output id="ol0"></output></div>
            <div class="wb-sl"><span>P(E | F₂)</span><input type="range" id="rl1" min="0" max="100" step="0.5"><output id="ol1"></output></div>
            <div class="wb-sl"><span>P(E | F₃)</span><input type="range" id="rl2" min="0" max="100" step="0.5"><output id="ol2"></output></div>
          </div>
        </div>
        <div class="wb-kpi" id="kpi3"></div>
        <div class="wb-split">
          <div class="wb-panel"><div class="wb-ptitle">Canlı 3-dallı olasılık ağacı</div><div id="tree3"></div></div>
          <div class="wb-panel"><div class="wb-ptitle">1000 kişilik doğal frekans ızgarası</div><div id="grid3"></div><div class="wb-leg" id="leg3"></div></div>
        </div>
        <div class="wb-panel" style="margin-top:10px"><div class="wb-ptitle">Öncel → Sonsal kayması</div><div id="bars3"></div></div>
      </div>`;

    function draw() {
      const wSum = w[0] + w[1] + w[2] || 1;
      const pr = w.map((x) => x / wSum);
      const lk = l.map((x) => x / 100);
      const jn = pr.map((p, i) => p * lk[i]);
      const pE = jn[0] + jn[1] + jn[2];
      const po = jn.map((x) => (pE > 0 ? x / pE : 0));

      for (let i = 0; i < 3; i++) {
        $(el, '#ln' + i).textContent = labels[i];
        $(el, '#rw' + i).value = w[i];
        $(el, '#ow' + i).textContent = `${(pr[i] * 100).toFixed(1)}%`;
        $(el, '#rl' + i).value = l[i];
        $(el, '#ol' + i).textContent = `${l[i].toFixed(1)}%`;
      }

      const bestI = po.reduce((b, v, i) => (v > po[b] ? i : b), 0);
      $(el, '#kpi3').innerHTML = `
        <div><div class="kl">Toplam olasılık P(E)</div><div class="kv">${(pE * 100).toFixed(2)}%</div></div>
        <div><div class="kl">1000 kişide kanıt (E)</div><div class="kv">${(pE * 1000).toFixed(0)} <small class="w-note">kişi</small></div></div>
        <div><div class="kl">En olası hipotez (Posterior)</div><div class="kv" style="color:${H_COLORS[bestI]}">${labels[bestI]} (${(po[bestI] * 100).toFixed(1)}%)</div></div>`;

      $(el, '#tree3').innerHTML = renderBayesTreeSVG([0, 1, 2].map((i) => ({
        name: labels[i],
        prior: pr[i],
        priorTxt: `${(pr[i] * 100).toFixed(1)}%`,
        like: lk[i],
        likeTxt: `${l[i].toFixed(1)}%`,
        joint: jn[i],
        jointTxt: `${(jn[i] * 100).toFixed(1)}%`,
        post: po[i],
        postTxt: `P=${(po[i] * 100).toFixed(1)}%`,
        color: H_COLORS[i],
        elim: w[i] === 0,
      })), { evName: 'E', evNeg: 'Eᶜ', stage: 4 });

      const cE = jn.map((x) => Math.round(x * 1000));
      const cNeg = Math.max(0, 1000 - cE[0] - cE[1] - cE[2]);
      $(el, '#grid3').innerHTML = render1000GridSVG([
        { count: cE[0], color: H_COLORS[0] },
        { count: cE[1], color: H_COLORS[1] },
        { count: cE[2], color: H_COLORS[2] },
        { count: cNeg, color: 'var(--muted)', faded: true },
      ]);
      $(el, '#leg3').innerHTML = [0, 1, 2].map((i) => `<span><i style="background:${H_COLORS[i]}"></i>${labels[i]}∩E (~${(jn[i] * 1000).toFixed(0)})</span>`).join('') + `<span><i style="background:var(--muted);opacity:.3"></i>Eᶜ (~${cNeg})</span>`;
      $(el, '#bars3').innerHTML = renderPriorPostBars(labels, pr, po, H_COLORS);
    }

    for (let i = 0; i < 3; i++) {
      $(el, '#rw' + i).oninput = (e) => {
        const v = +e.target.value;
        const other = w.reduce((s, x, j) => (j === i ? s : s + x), 0);
        if (v === 0 && other === 0) return; // hepsi 0 olmasın
        w[i] = v; draw();
      };
      $(el, '#rl' + i).oninput = (e) => { l[i] = +e.target.value; draw(); };
    }
    el.querySelectorAll('#pre3 button').forEach((b) => (b.onclick = () => {
      const p = PRESETS[+b.dataset.i];
      w = p.w.slice(); l = p.l.slice(); labels = p.names.slice();
      el.querySelectorAll('#pre3 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();
  }

  // Grup kişi rozetleri (Vize S6 görselleştirme)
  function renderDnaRoster(D, elimIdx) {
    return `<div class="wb-roster">${D.sizes.map((sz, i) => {
      const elim = i === elimIdx;
      const dots = Array.from({ length: sz }, (_, k) => `<span class="wb-person${k < D.matches[i] ? ' hit' : ''}" title="${k < D.matches[i] ? D.ctx.evWord : 'eşleşmedi'}">${k < D.matches[i] ? D.ctx.evCode : '·'}</span>`).join('');
      return `<div class="wb-grp${elim ? ' elim' : ''}">
        <div class="wb-grp-h"><span style="color:${H_COLORS[i]}">${D.ctx.groups[i]} (${D.ctx.gCodes[i]})</span><span class="w-note">${elim ? 'ELENDİ' : `${D.matches[i]}/${sz} eşleşir`}</span></div>
        <div class="wb-dots">${dots}</div>
      </div>`;
    }).join('')}</div>`;
  }

  /* ---------------- 4 · Vize S6 (a): Uniform seçim (grup büyüklüğü önceli) */
  function s4(el, sc) {
    const D = sc.dna, A = D.partA;
    el.innerHTML = `${kick(sc.def ? '1. Vize S6 (a) · Birebir çözüm' : 'Vize S6 (a) kalıbı · Yeni sayılar')}<h2>Öncel = grup büyüklüğü (uniform seçim)</h2>
      <div class="w-quote">Veritabanında 3 grupta toplam <b>${D.N} ${D.ctx.item}</b> var: ${D.ctx.groups.map((g, i) => `<b>${g}</b> (${D.sizes[i]} kişi, ${D.matches[i]} eşleşme)`).join(' · ')}.<br>
      <b>(a)</b> Tüm <b>${D.N} ${D.ctx.item}</b> arasından <b>rastgele biri</b> (uniformly at random) seçilirse, ${D.ctx.evWord} olma olasılığı <b>P(${D.ctx.evCode})</b> nedir?</div>
      ${renderDnaRoster(D, -1)}
      <div class="w-callout"><b>Kritik ayrım:</b> Seçim tüm ${D.N} kişi üzerinden <b>uniform</b> yapıldığı için öncel olasılıklar grup büyüklükleriyle orantılıdır:
      <code>P(E₁) = ${D.sizes[0]}/${D.N}</code>, <code>P(E₂) = ${D.sizes[1]}/${D.N}</code>, <code>P(E₃) = ${D.sizes[2]}/${D.N}</code>.</div>
      ${qslots(3)}<div id="done4"></div>`;

    chainQ(el, [
      { label: `① Uniform seçimde Grup II önceli P(E₂) =`, ans: A.priors[1], show: `${D.sizes[1]}/${D.N}`, sol: `${D.sizes[1]}/${D.N} = <b>${fShow(A.priors[1])}</b>`, ok: `${D.sizes[1]}/${D.N} = <b>${fShow(A.priors[1])}</b>.`,
        traps: [[(u) => fracEq(u, F(1, 3)), `1/3 (b) şıkkındaki “eşit öncelli grup” varsayımıdır! (a) şıkkında tüm ${D.N} kişiden uniform seçiyoruz ⇒ ${D.sizes[1]}/${D.N}.`]] },
      { label: `② Grup II içindeki olabilirlik P(${D.ctx.evCode} | E₂) =`, ans: D.likes[1], show: `${D.matches[1]}/${D.sizes[1]}`, sol: `${D.matches[1]}/${D.sizes[1]} = <b>${fShow(D.likes[1])}</b>`, ok: `${D.matches[1]}/${D.sizes[1]} = <b>${fShow(D.likes[1])}</b>.` },
      {
        label: `③ Toplam olasılık P(${D.ctx.evCode}) = Σ P(${D.ctx.evCode} | Eᵢ)·P(Eᵢ) =`,
        ans: A.pE,
        show: fStr(A.pE),
        sol: D.sizes.map((s, i) => `(${D.matches[i]}/${s})·(${s}/${D.N})`).join(' + ') + ` = ${D.totalMatch}/${D.N} = <b>${fShow(A.pE)}</b>`,
        ok: `Pay ve paydalardaki grup büyüklükleri sadeleşir: (${D.matches.join(' + ')})/${D.N} = ${D.totalMatch}/${D.N} = <b>${fShow(A.pE)}</b>!`,
        traps: [[(u) => fracEq(u, D.partB.pE), `Bu (b) şıkkının eşit öncelli (1/3) cevabı! (a) şıkkında önceller ${D.sizes.map((s) => s + '/' + D.N).join(', ')}.`]],
      },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>(a) tamam:</b> Uniform seçimde P(M) = <b>${fShow(A.pE)}</b> ve bu varsayımda P(E₂|M) = ${D.matches[1]}/${D.totalMatch} = <b>${fStr(A.posts[1])}</b> olurdu. Şimdi (b) şıkkında tanık ifadesi öncelleri <b>1/3, 1/3, 1/3</b> yapınca ne değişiyor görelim!</div>`;
    });
  }

  /* ---------------- 5 · Vize S6 (b): Eşit öncel (1/3) vs Uniform farkı + Bayes */
  function s5(el, sc) {
    const D = sc.dna, A = D.partA, B = D.partB;
    let priorMode = 'equal'; // 'equal' | 'uniform'

    el.innerHTML = `${kick(sc.def ? '1. Vize S6 (b) · Birebir çözüm' : 'Vize S6 (b) kalıbı · Yeni sayılar')}<h2>Öncel değişince (1/3, 1/3, 1/3) sonuç neden değişir?</h2>
      <div class="w-quote"><b>(b)</b> Tanık ifadesine göre failin üç gruptan herhangi birine ait olma olasılığı <b>eşittir (1/3, 1/3, 1/3)</b>. Failin ${D.ctx.evWord} (${D.ctx.evCode}) bilindiğine göre <b>Grup II</b>'ye ait olma olasılığı <b>P(E₂ | ${D.ctx.evCode})</b> nedir?</div>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="pm5">
            <button data-m="equal" class="on">(b) Eşit öncel (1/3, 1/3, 1/3)</button>
            <button data-m="uniform">(a) Grup büyüklüğü (${D.sizes.map((s) => s + '/' + D.N).join(', ')})</button>
          </span>
          <span class="w-note" id="pmLbl5"></span>
        </div>
        <div id="tree5"></div>
        <div class="wb-kpi" id="kpi5"></div>
      </div>
      <p><b>Eşit öncel (1/3) için adım adım kesin kesirle hesapla:</b></p>
      ${qslots(3)}<div id="done5"></div>`;

    function draw() {
      const M = priorMode === 'equal' ? B : A;
      $(el, '#pmLbl5').innerHTML = priorMode === 'equal' ? 'Küçük gruptaki eşleşmelerin kişi başı ağırlığı daha yüksek!' : `Tüm ${D.N} kişi eşit şanslı`;
      $(el, '#tree5').innerHTML = renderBayesTreeSVG([0, 1, 2].map((i) => ({
        name: D.ctx.groups[i],
        prior: M.priors[i].toNumber(),
        priorTxt: priorMode === 'equal' ? '1/3' : `${D.sizes[i]}/${D.N}`,
        like: D.likes[i].toNumber(),
        likeTxt: `${D.matches[i]}/${D.sizes[i]}`,
        joint: M.joints[i].toNumber(),
        jointTxt: `${fStr(M.joints[i])}`,
        post: M.posts[i].toNumber(),
        postTxt: `P=${fStr(M.posts[i])}`,
        color: H_COLORS[i],
      })), { evName: D.ctx.evCode, evNeg: D.ctx.evCode + 'ᶜ', stage: 4, focusIdx: 1 });
      $(el, '#kpi5').innerHTML = `
        <div><div class="kl">P(${D.ctx.evCode}) (toplam olasılık)</div><div class="kv">${fStr(M.pE)} <small class="w-note">≈ ${fDec(M.pE)}</small></div></div>
        <div><div class="kl">P(E₂ ∩ ${D.ctx.evCode}) (Grup II payı)</div><div class="kv" style="color:var(--acc)">${fStr(M.joints[1])}</div></div>
        <div><div class="kl">P(E₂ | ${D.ctx.evCode})</div><div class="kv" style="color:var(--good)">${fStr(M.posts[1])} <small class="w-note">≈ ${fDec(M.posts[1], 3)}</small></div></div>`;
    }
    el.querySelectorAll('#pm5 button').forEach((b) => (b.onclick = () => {
      priorMode = b.dataset.m;
      el.querySelectorAll('#pm5 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    chainQ(el, [
      {
        label: `① Grup II yaprağı: P(E₂ ∩ ${D.ctx.evCode}) = (1/3) · (${D.matches[1]}/${D.sizes[1]}) =`,
        ans: B.joints[1],
        show: fStr(B.joints[1]),
        sol: `(1/3)·(${D.matches[1]}/${D.sizes[1]}) = <b>${fShow(B.joints[1])}</b> (diğerleri: E₁ = ${fStr(B.joints[0])}, E₃ = ${fStr(B.joints[2])})`,
        ok: `<b>${fShow(B.joints[1])}</b> (tüm yapraklar: ${B.joints.map(fStr).join(', ')}).`,
        traps: [[(u) => fracEq(u, A.joints[1]), `Bu uniform öncel (${D.sizes[1]}/${D.N}) çarpımı! Burada öncel 1/3.`]],
      },
      {
        label: `② Toplam olasılık P(${D.ctx.evCode}) = ${B.joints.map(fStr).join(' + ')} =`,
        ans: B.pE,
        show: fStr(B.pE),
        sol: `${B.joints.map(fStr).join(' + ')} = <b>${fShow(B.pE)}</b>`,
        ok: `<b>${fShow(B.pE)}</b>!${sc.def ? ' (1. Vize AK: 257/840 ✓)' : ''}`,
        traps: [
          [(u) => fracEq(u, A.pE), `Bu (a) şıkkındaki uniform seçim sonucu (${fStr(A.pE)})! Burada önceller 1/3, 1/3, 1/3.`],
          [(u) => fracEq(u, sumF(D.likes)), 'Öncel 1/3 ile çarpmayı unuttun! 3 olabilirliğin toplamını 1/3 ile çarp.'],
        ],
      },
      {
        label: `③ Bayes posterior: P(E₂ | ${D.ctx.evCode}) = P(E₂ ∩ ${D.ctx.evCode}) / P(${D.ctx.evCode}) =`,
        ans: B.posts[1],
        show: fStr(B.posts[1]),
        sol: `(${fStr(B.joints[1])}) / (${fStr(B.pE)}) = <b>${fShow(B.posts[1])}</b>`,
        ok: `<b>${fShow(B.posts[1])}</b>!${sc.def ? ' (1. Vize AK: 105/257 ≈ 0.409 ✓)' : ''}`,
        traps: [
          [(u) => fracEq(u, A.posts[1]), `Grup büyüklüğü tuzağı! ${fStr(A.posts[1])} uniform seçim altındaki posterior'dır; eşit öncelde ${fStr(B.posts[1])}.`],
          [(u) => fracEq(u, D.likes[1]), `Ters yön tuzağı! ${fStr(D.likes[1])} = P(${D.ctx.evCode} | E₂), biz P(E₂ | ${D.ctx.evCode}) arıyoruz.`],
        ],
      },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Kontrol:</b> Üç posterior: E₁ = ${fStr(B.posts[0])}, E₂ = <b>${fStr(B.posts[1])}</b>, E₃ = ${fStr(B.posts[2])} — toplam = 1 ✓.</div>`;
    });
  }

  /* ---------------- 6 · Vize S6 (c): Grup III elenince yeniden normalleştirme */
  function s6(el, sc) {
    const D = sc.dna, B = D.partB, C = D.partC;
    let elim = true;

    el.innerHTML = `${kick(sc.def ? '1. Vize S6 (c) · Birebir çözüm' : 'Vize S6 (c) kalıbı · Yeni sayılar')}<h2>Grup III elenince ağaç nasıl güncellenir?</h2>
      <div class="w-quote"><b>(c)</b> Yeni bir tanık failin <b>kesinlikle Grup III'te olmadığını</b> söylüyor. Artık yalnızca Grup I ve Grup II eşit öncelle (<b>1/2, 1/2</b>) mümkün. DNA eşleştiği bilindiğine göre güncellenmiş <b>P(E₂ | ${D.ctx.evCode})</b> nedir?</div>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="el6">
            <button data-e="0">Önce: 3 grup (1/3, 1/3, 1/3)</button>
            <button data-e="1" class="on">Sonra: Grup III elendi (1/2, 1/2)</button>
          </span>
          <span class="w-note" id="elLbl6"></span>
        </div>
        ${renderDnaRoster(D, 2)}
        <div id="tree6"></div>
      </div>
      <p><b>Güncellenmiş değerleri hesapla:</b></p>
      ${qslots(2)}
      <div id="done6"></div>
      <div class="w-callout"><b>İki yol = aynı cevap!</b><br>
        • <b>Yol 1 (yeni ağaç, öncel 1/2):</b> P(E₂|M) = (${fStr(C.joints[1])}) / (${fStr(C.pE)}) = <b>${fStr(C.posts[1])}</b><br>
        • <b>Yol 2 (eski posterior'ları yeniden normalleştir):</b> (b) şıkkındaki Grup I ve II oranları <code>${fStr(B.posts[0])}</code> ve <code>${fStr(B.posts[1])}</code> idi; Grup III'ü atıp kalanları toplamlarına böl: <code>${B.posts[1].n} / (${B.posts[0].n} + ${B.posts[1].n}) = ${B.posts[1].n}/${B.posts[0].n + B.posts[1].n} = <b>${fStr(C.posts[1])}</b></code> ✓!</div>`;

    function draw() {
      $(el, '#elLbl6').innerHTML = elim ? 'Grup III silindi → kalan 2 grup 1/2, 1/2 oldu' : 'Henüz Grup III elenmedi';
      const brs = elim
        ? [
          { name: D.ctx.groups[0], prior: 0.5, priorTxt: '1/2', like: D.likes[0].toNumber(), likeTxt: `${D.matches[0]}/${D.sizes[0]}`, joint: C.joints[0].toNumber(), jointTxt: fStr(C.joints[0]), post: C.posts[0].toNumber(), postTxt: `P=${fStr(C.posts[0])}`, color: H_COLORS[0] },
          { name: D.ctx.groups[1], prior: 0.5, priorTxt: '1/2', like: D.likes[1].toNumber(), likeTxt: `${D.matches[1]}/${D.sizes[1]}`, joint: C.joints[1].toNumber(), jointTxt: fStr(C.joints[1]), post: C.posts[1].toNumber(), postTxt: `P=${fStr(C.posts[1])}`, color: H_COLORS[1] },
          { name: D.ctx.groups[2], prior: 0, priorTxt: '0', like: D.likes[2].toNumber(), likeTxt: `${D.matches[2]}/${D.sizes[2]}`, joint: 0, jointTxt: '0', post: 0, postTxt: '0', color: H_COLORS[2], elim: true },
        ]
        : [0, 1, 2].map((i) => ({
          name: D.ctx.groups[i], prior: 1 / 3, priorTxt: '1/3', like: D.likes[i].toNumber(), likeTxt: `${D.matches[i]}/${D.sizes[i]}`, joint: B.joints[i].toNumber(), jointTxt: fStr(B.joints[i]), post: B.posts[i].toNumber(), postTxt: `P=${fStr(B.posts[i])}`, color: H_COLORS[i],
        }));
      $(el, '#tree6').innerHTML = renderBayesTreeSVG(brs, { evName: D.ctx.evCode, evNeg: D.ctx.evCode + 'ᶜ', stage: 4, focusIdx: 1 });
    }
    el.querySelectorAll('#el6 button').forEach((b) => (b.onclick = () => {
      elim = b.dataset.e === '1';
      el.querySelectorAll('#el6 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    chainQ(el, [
      {
        label: `① Yeni toplam olasılık P(${D.ctx.evCode}) = (1/2)(${D.matches[0]}/${D.sizes[0]}) + (1/2)(${D.matches[1]}/${D.sizes[1]}) =`,
        ans: C.pE,
        show: fStr(C.pE),
        sol: `${fStr(C.joints[0])} + ${fStr(C.joints[1])} = <b>${fShow(C.pE)}</b>`,
        ok: `<b>${fShow(C.pE)}</b>!${sc.def ? ' (1. Vize AK: 31/80 ✓)' : ''}`,
        traps: [[(u) => fracEq(u, B.pE), `Bu 3 gruplu eski P(${D.ctx.evCode})! Grup III elenince önceller 1/2, 1/2 oldu.`]],
      },
      {
        label: `② Güncellenmiş posterior P(E₂ | ${D.ctx.evCode}) =`,
        ans: C.posts[1],
        show: fStr(C.posts[1]),
        sol: `(${fStr(C.joints[1])}) / (${fStr(C.pE)}) = <b>${fShow(C.posts[1])}</b>`,
        ok: `<b>${fShow(C.posts[1])}</b>!${sc.def ? ' (1. Vize AK: 15/31 ≈ 0.484 ✓)' : ''} Grup III elenince Grup II'nin olasılığı ${fPct(B.posts[1])} → ${fPct(C.posts[1])} yükseldi.`,
        traps: [
          [(u) => fracEq(u, B.posts[1]), `Eski 3 gruplu değer (${fStr(B.posts[1])})! Grup III elendiği için yeniden normalleştirmelisin.`],
          [(u) => fracEq(u, D.likes[1]), `Ters yön P(${D.ctx.evCode}|E₂) = ${fStr(D.likes[1])}!`],
        ],
      },
    ], () => {
      $(el, '#done6').innerHTML = `<div class="w-callout"><b>Vize S6 (a)+(b)+(c) tamam!</b> (a) ${fStr(D.partA.pE)} · (b) P(M)=${fStr(B.pE)}, P(E₂|M)=${fStr(B.posts[1])} · (c) P(M)=${fStr(C.pE)}, P(E₂|M)=<b>${fStr(C.posts[1])}</b>.</div>`;
    });
  }

  /* ---------------- 7 · Sıra sende: 4 adımlı Bayes tablosu (Fener H5 s.19) */
  function s7(el, sc) {
    const FL = sc.flashlight, R = FL.res;
    let filled = 0;

    el.innerHTML = `${kick(sc.def ? 'Sıra sende · H5 s.19 (Fener tipleri)' : 'Sıra sende · Yeni sayılar')}<h2>Bayes tablosunu baştan sona doldur</h2>
      <div class="w-quote">${FL.intro}</div>
      <div class="w-tblwrap" id="btbl7"></div>
      ${qslots(3)}
      <div id="m7"></div>
      <div id="bars7" style="margin-top:10px"></div>`;

    function drawTbl() {
      let h = `<table class="w-tbl"><tr><th>Hipotez</th><th>Öncel P(Fᵢ)</th><th>Olabilirlik P(E|Fᵢ)</th><th>Ortak P(Fᵢ∩E)</th><th>Posterior P(Fᵢ|E)</th></tr>`;
      FL.names.forEach((nm, i) => {
        const jTxt = filled >= 1 ? fClean(R.joints[i]) : '?';
        const pTxt = filled >= 3 ? `${fStr(R.posts[i])} (≈${fDec(R.posts[i], 3)})` : '?';
        h += `<tr><th>${nm}</th><td class="num">${fClean(R.priors[i])}</td><td class="num">${fClean(R.likes[i])}</td><td class="num${filled >= 1 ? ' hlx' : ''}">${jTxt}</td><td class="num${filled >= 3 && i === FL.winner ? ' hl' : ''}">${pTxt}</td></tr>`;
      });
      h += `<tr><th>Toplam</th><td class="num">1</td><td class="num">—</td><td class="num${filled >= 2 ? ' hl' : ''}">${filled >= 2 ? fClean(R.pE) : '?'}</td><td class="num">${filled >= 3 ? '1' : '?'}</td></tr></table>`;
      $(el, '#btbl7').innerHTML = h;
      if (filled >= 3) {
        $(el, '#bars7').innerHTML = `<div class="wb-panel"><div class="wb-ptitle">Öncel → Sonsal karşılaştırması</div>${renderPriorPostBars(FL.names, R.priors.map((x) => x.toNumber()), R.posts.map((x) => x.toNumber()), H_COLORS)}</div>`;
      }
    }
    drawTbl();

    const t = FL.target;
    chainQ(el, [
      {
        label: `① ${FL.names[t]} ortak olasılığı: P(${FL.names[t]} ∩ E) = P(${FL.names[t]}) · P(E | ${FL.names[t]}) =`,
        ans: R.joints[t],
        show: fClean(R.joints[t]),
        sol: `${fClean(R.priors[t])} × ${fClean(R.likes[t])} = <b>${fShow(R.joints[t])}</b>`,
        ok: `<b>${fShow(R.joints[t])}</b>. Tüm ortak olasılıklar tabloya işlendi: ${R.joints.map(fClean).join(', ')}.`,
        after: () => { filled = Math.max(filled, 1); drawTbl(); },
      },
      {
        label: `② Toplam olasılık P(E) = Σ P(Fᵢ ∩ E) =`,
        ans: R.pE,
        show: fClean(R.pE),
        sol: `${R.joints.map(fClean).join(' + ')} = <b>${fShow(R.pE)}</b>`,
        ok: `P(E) = <b>${fShow(R.pE)}</b>!`,
        traps: [[(u) => fracEq(u, sumF(R.likes).div(3)), 'Bu ağırlıksız ortalama (öncelleri unuttun)! Öncellerle çarpılmış 3 yaprağı topla.']],
        after: () => { filled = Math.max(filled, 2); drawTbl(); },
      },
      {
        label: `③ Bayes posterior: P(${FL.names[t]} | E) =`,
        ans: R.posts[t],
        show: fStr(R.posts[t]),
        sol: `${fClean(R.joints[t])} / ${fClean(R.pE)} = <b>${fShow(R.posts[t])}</b>`,
        ok: `<b>${fShow(R.posts[t])}</b>! Tüm posterior'lar tabloda açıldı.`,
        traps: [[(u) => fracEq(u, R.likes[t]), `Bu olabilirlik P(E|${FL.names[t]}); P(E) = ${fClean(R.pE)} ile bölmeyi unutma.`]],
        after: () => { filled = 3; drawTbl(); },
      },
    ]);
    mountMcq($(el, '#m7'), sc.flWinQ);
  }

  /* ---------------- 8 · Odds kısayolu (H5 s.1–6, Eq. 3.3) */
  function s8(el, sc) {
    const O = sc.odds;
    el.innerHTML = `${kick(sc.def ? 'Kısayol · H5 s.4–5 (Madeni paralar)' : 'Odds kısayolu · Yeni sayılar')}<h2>İki hipotezde P(E) hesaplamadan güncelle: Odds!</h2>
      <p>İki hipotezli (H ve Hᶜ) sorularda <b>Eq. 3.3</b> paydadaki P(E)'yi sadeleştirir:</p>
      <div class="w-formula" style="font-size:18px">yeni odds = eski odds × ${fracHtml('P(E | H)', 'P(E | Hᶜ)')} &nbsp;&nbsp;⇒&nbsp;&nbsp; P(H | E) = ${fracHtml('yeni odds', '1 + yeni odds')}</div>
      <div class="w-quote">Torbada <b>${O.nA} adet Tip-A</b> (tura olasılığı <b>${fStr(O.lA)}</b>) ve <b>${O.nB} adet Tip-B</b> (tura olasılığı <b>${fStr(O.lB)}</b>) madeni para var. Rastgele bir para seçilip atıldı ve <b>tura (H)</b> geldi. Paranın Tip-A olma olasılığı <b>P(A | tura)</b> nedir?</div>
      ${qslots(3)}<div id="done8"></div>`;

    chainQ(el, [
      { label: `① Eski odds: P(A) / P(B) = (${O.nA}/${O.nA + O.nB}) / (${O.nB}/${O.nA + O.nB}) =`, ans: O.priorOdds, show: fStr(O.priorOdds), sol: `${O.nA}/${O.nB} = <b>${fStr(O.priorOdds)}</b>`, ok: `Eski odds = <b>${fStr(O.priorOdds)}</b>.` },
      {
        label: `② Yeni odds = eski odds × [P(tura|A) / P(tura|B)] =`,
        ans: O.postOdds,
        show: fStr(O.postOdds),
        sol: `(${fStr(O.priorOdds)}) × (${fStr(O.lA)} / ${fStr(O.lB)}) = (${fStr(O.priorOdds)}) × (${fStr(O.lr)}) = <b>${fStr(O.postOdds)}</b>`,
        ok: `Yeni odds = <b>${fStr(O.postOdds)}</b>. (Dikkat: bu henüz <b>odds</b>, olasılık değil!)`,
        traps: [[(u) => fracEq(u, O.priorOdds.div(O.lr)), 'Olabilirlik oranını ters yazdın: payda P(tura|B), pay P(tura|A) olmalı.']],
      },
      {
        label: `③ Olasılığa çevir: P(A | tura) = yeni odds / (1 + yeni odds) =`,
        ans: O.postP,
        show: fStr(O.postP),
        sol: `(${fStr(O.postOdds)}) / (1 + ${fStr(O.postOdds)}) = <b>${fShow(O.postP)}</b>`,
        ok: `<b>${fShow(O.postP)}</b>! (Doğrudan ağaçla kontrol: P(tura) = ${fStr(O.pE)} ⇒ P(A|tura) = ${fStr(O.postP)} ✓.)`,
        traps: [[(u) => fracEq(u, O.postOdds), `Tuzak! ${fStr(O.postOdds)} yeni <b>odds</b>'tur; olasılığa çevirmek için α/(1+α) = ${fStr(O.postP)} yap.`]],
      },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>İpucu:</b> Olabilirlik oranı P(E|H)/P(E|Hᶜ) &gt; 1 ise kanıt H lehinedir (odds artar); &lt; 1 ise H aleyhinedir (odds azalır); = 1 ise kanıt bilgi vermez.</div>`;
    });
  }

  /* ---------------- 9 · Özet ve tuzak quiz'i */
  function s9(el, sc) {
    el.innerHTML = `${kick('Özet ve sınav kontrolü')}<h2>Sınavda 4 adımda Toplam Olasılık &amp; Bayes</h2>
      <div class="w-box"><ol class="w-steps">
        <li><b>Dalları yaz:</b> Öncelleri dikkatli oku — “tüm kişilerden uniform seçim” (grup büyüklüğü) mi, “gruplar eşit olasılıklı” (1/k) mı?</li>
        <li><b>Yaprakları çarp:</b> Her hipotez için <code>P(Fᵢ ∩ E) = P(Fᵢ)·P(E | Fᵢ)</code>.</li>
        <li><b>Kanıtlı yaprakları topla:</b> <code>P(E) = Σ P(Fᵢ ∩ E)</code> (Law of Total Probability — ağırlıkları asla unutma!).</li>
        <li><b>Böl ve kontrol et:</b> <code>P(Fⱼ | E) = P(Fⱼ ∩ E) / P(E)</code>; tüm posterior'ların toplamı <b>1</b> olmalı! Bir grup elenirse kalanları yeniden normalleştir.</li>
      </ol></div>
      <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score9" class="w-note">0 / ${sc.trapQuiz.length} cevaplandı</span></div>
      ${sc.trapQuiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
      <div class="w-row" style="margin-top:10px">
        <a class="btn ghost" href="#/t/3.1/adim">← 3.1 Koşullu Olasılık anlatımı</a>
        <a class="btn primary" href="#/d/bayes-basic">🧮 Bayes alıştırması (2–4 hipotez)</a>
        <a class="btn ghost" href="#/d/bayes-test">🧮 Tanı testi alıştırması</a>
        <a class="btn ghost" href="#/t/3.4/kavram">✅ 3.4 kavram testi</a>
      </div>
      <p class="w-note">Kaynak: END252E H3 s.54–64, H4 s.25–39, H5 s.1–22; 1. Vize S6; In-class 3 S2. ${sc.def ? 'Seed 0 = sınav ve ders notu sayıları birebir.' : 'Bu sayılar rastgele üretildi.'}</p>`;

    const N = sc.trapQuiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}` : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · Bayes tuzaklarına düşmüyorsun 🎯' : ' · kırmızı olanlara tekrar bak'}`;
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
    topic: '3.4',
    title: 'Adım adım: toplam olasılık ve Bayes ağacı',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { solveBayes, solveDisease, solveDna, solveOdds, DNA_CTXS },
  });
})();
