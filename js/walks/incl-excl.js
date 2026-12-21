/* Adım adım interaktif anlatım — 2.2 Temel önermeler ve inclusion–exclusion.
   Kaynak: H2 s.65–76; H3 s.29–30; 1. Vize 2026 Güz Soru 1a, 1d ve Soru 5a–d.
   PT.registerWalk({ topic: '2.2', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = ders notu (Kitaplar H2 s.71–72, Balıklar s.76, Bonferroni H3 s.29) & 1. vize S5a–d, S1a, S1d birebir;
   başka seed = PT.rng(seed) ile yeni temiz sayılar.
   Saf kısım Node'da test edilir: tests/walk-incl-excl.test.js. DOM yalnız mount() içinde. */
(function () {
  const PT = window.PT;
  const K = PT.comb;
  const C = (n, k) => K.C(n, k);
  const fmt = (x) => K.fmt(x);
  const F = PT.F;

  // ================================================================== saf matematik yardımcıları
  const r2 = (x) => Math.round(x * 100) / 100;
  const p2 = (x) => Number(x).toFixed(2);
  const pClean = (x) => String(parseFloat(Number(x).toFixed(4)));

  // 8 atomik bölge sırası (bitmask: 4=A, 2=B, 1=C):
  // 0: A^c B^c C^c (hiçbiri)
  // 1: A^c B^c C   (yalnız C)
  // 2: A^c B C^c   (yalnız B)
  // 3: A^c B C     (B∩C∩A^c)
  // 4: A B^c C^c   (yalnız A)
  // 5: A B^c C     (A∩C∩B^c)
  // 6: A B C^c     (A∩B∩C^c)
  // 7: A B C       (A∩B∩C)
  // Tüm olasılıkları tam yüzdelik tamsayı (0..100) olarak saklayıp kesin hesaplarız!
  function fromAtomsPct(a) {
    // a: length-8 integer array, sum === 100, all >= 0
    const sum = a.reduce((s, v) => s + v, 0);
    if (sum !== 100) throw new Error('atoms sum != 100');
    const pA = a[4] + a[5] + a[6] + a[7];
    const pB = a[2] + a[3] + a[6] + a[7];
    const pC = a[1] + a[3] + a[5] + a[7];
    const pAB = a[6] + a[7];
    const pAC = a[5] + a[7];
    const pBC = a[3] + a[7];
    const pABC = a[7];
    const union = pA + pB + pC - pAB - pAC - pBC + pABC;
    const none = 100 - union;
    const exact2 = pAB + pAC + pBC - 3 * pABC;
    const exact1 = union - exact2 - pABC;
    const atLeast2 = exact2 + pABC;
    const sc = (v) => v / 100;
    return {
      atomsPct: a.slice(),
      atoms: a.map(sc),
      pA: sc(pA), pB: sc(pB), pC: sc(pC),
      pAB: sc(pAB), pAC: sc(pAC), pBC: sc(pBC), pABC: sc(pABC),
      union: sc(union), none: sc(none),
      exact1: sc(exact1), exact2: sc(exact2), atLeast2: sc(atLeast2),
      onlyA: sc(a[4]), onlyB: sc(a[2]), onlyC: sc(a[1]),
      onlyAB: sc(a[6]), onlyAC: sc(a[5]), onlyBC: sc(a[3]),
      pct: { pA, pB, pC, pAB, pAC, pBC, pABC, union, none, exact1, exact2, atLeast2 },
    };
  }

  // 2 kümeli model (yüzdelik tamsayılar)
  function from2Pct(pE, pF, pEF) {
    const onlyE = pE - pEF, onlyF = pF - pEF, union = pE + pF - pEF, none = 100 - union;
    const exact1 = onlyE + onlyF;
    const sc = (v) => v / 100;
    return {
      pct: { pE, pF, pEF, onlyE, onlyF, union, none, exact1 },
      pE: sc(pE), pF: sc(pF), pEF: sc(pEF),
      onlyE: sc(onlyE), onlyF: sc(onlyF),
      union: sc(union), none: sc(none), exact1: sc(exact1),
    };
  }

  // Sayma versiyonu (Vize S1a kalıbı): nA tip A, nB tip B, nC diğer; k kişilik komite, en az 1 A VE en az 1 B
  function solveCommittee(nA, nB, nC, k) {
    const N = nA + nB + nC;
    const total = C(N, k);
    const noA = C(nB + nC, k);
    const noB = C(nA + nC, k);
    const noAB = C(nC, k);
    const bad = noA + noB - noAB;
    const valid = total - bad;
    return { nA, nB, nC, N, k, total, noA, noB, noAB, bad, valid };
  }

  // 1. Vize S1d doğrulaması: 12 film (5E, 4A, 3Am), 3 gün × 4 film, Gün 1'de en az 1 E ve 1 A
  function solveMidterm1d() {
    const day1All = C(12, 4);
    const day1NoE = C(7, 4);
    const day1NoA = C(8, 4);
    const day1NoEA = C(3, 4);
    const day1Valid = day1All - (day1NoE + day1NoA - day1NoEA);
    const rest = C(8, 4) * C(4, 4);
    return { day1All, day1NoE, day1NoA, day1NoEA, day1Valid, rest, total: day1Valid * rest };
  }

  // 3-küme Venn bölgelerinin seçili terimler altında kaç kez sayıldığı
  // activeTerms: { A, B, C, AB, AC, BC, ABC } -> +1/-1 katsayılar
  function venn3Counts(active) {
    const c = Array(8).fill(0);
    for (let m = 0; m < 8; m++) {
      const hasA = (m & 4) !== 0, hasB = (m & 2) !== 0, hasC = (m & 1) !== 0;
      if (active.A && hasA) c[m] += 1;
      if (active.B && hasB) c[m] += 1;
      if (active.C && hasC) c[m] += 1;
      if (active.AB && hasA && hasB) c[m] -= 1;
      if (active.AC && hasA && hasC) c[m] -= 1;
      if (active.BC && hasB && hasC) c[m] -= 1;
      if (active.ABC && hasA && hasB && hasC) c[m] += 1;
    }
    return c;
  }

  // 2-küme Venn sayaçları (0: hiçbiri, 1: yalnız F, 2: yalnız E, 3: E∩F)
  function venn2Counts(active) {
    const c = [0, 0, 0, 0];
    if (active.E) { c[2] += 1; c[3] += 1; }
    if (active.F) { c[1] += 1; c[3] += 1; }
    if (active.EF) { c[3] -= 1; }
    return c;
  }

  function mcq(rng, q, opts, ans, ex, why, extra) {
    const idx = rng ? rng.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ================================================================== senaryo üretimi
  // seed 0:
  //   - 2-küme: Kitaplar H2 s.71–72: P(B1)=0.50, P(B2)=0.40, P(B1B2)=0.30 -> union=0.60, none=0.40, exact1=0.30
  //   - 3-küme: 1. Vize Soru 5: P(A)=0.5, P(B)=0.4, P(C)=0.3, P(AB)=0.2, P(AC)=0.1, P(BC)=0.15, P(ABC)=0.05
  //       atomlar [none, C, B, BC, A, AC, AB, ABC] = [20, 10, 10, 10, 25, 5, 15, 5]
  //   - Sayma: 1. Vize Soru 1a: 3 eleştirmen, 2 yönetmen, 2 oyuncu; 3 kişilik komite -> 35 - (4 + 10 - 0) = 21
  //   - Bonferroni: H3 s.29: P(E)=0.90, P(F)=0.80 -> P(EF) >= 0.70
  const DEF_2 = from2Pct(50, 40, 30);
  const DEF_3 = fromAtomsPct([20, 10, 10, 10, 25, 5, 15, 5]);
  const DEF_COMM = Object.assign(solveCommittee(3, 2, 2, 3), {
    groupName: 'jüri', roleA: 'film eleştirmeni', roleB: 'yönetmen', roleC: 'oyuncu',
    note: '1. Vize 2026 Güz · Soru 1a',
  });
  const DEF_BONF = { pE: 0.9, pF: 0.8, lb: 0.7 };

  const COMM_THEMES = [
    { groupName: 'komite', roleA: 'mühendis', roleB: 'tasarımcı', roleC: 'analist' },
    { groupName: 'jüri', roleA: 'eleştirmen', roleB: 'yönetmen', roleC: 'oyuncu' },
    { groupName: 'ekip', roleA: 'yazılımcı', roleB: 'veri bilimci', roleC: 'test uzmanı' },
    { groupName: 'kurul', roleA: 'profesör', roleB: 'doçent', roleC: 'araştırma görevlisi' },
  ];

  function gen2(rng) {
    // 5'in katı temiz yüzdeler; dört bölge de > 0
    for (let tries = 0; tries < 400; tries++) {
      const onlyE = rng.int(2, 7) * 5;
      const onlyF = rng.int(2, 7) * 5;
      const both = rng.int(1, 6) * 5;
      const none = 100 - onlyE - onlyF - both;
      if (none < 10 || none > 45) continue;
      if (onlyE === onlyF) continue;
      return from2Pct(onlyE + both, onlyF + both, both);
    }
    return DEF_2;
  }

  function gen3(rng) {
    // 8 bölge de 5'in katı ve >= 5 (yani %5..%30), toplam 100% -> 20 tane %5'lik dilim!
    // 8 pozitif bölge toplam 20 (her biri >= 1) -> çok temiz, 0.05 adımlı ve tüm olasılıklar farklı/okunaklı!
    for (let tries = 0; tries < 500; tries++) {
      // 8 bölgeye 1'er ver, kalan 12 dilimi dağıt
      const u = [1, 1, 1, 1, 1, 1, 1, 1];
      for (let i = 0; i < 12; i++) u[rng.int(0, 7)]++;
      const a = u.map((x) => x * 5);
      // Merkez (ABC) çok büyük olmasın (5 veya 10), hiçbiri 10..30 arasında olsun
      if (a[7] > 10 || a[0] < 10 || a[0] > 30) continue;
      if (a[3] === a[5] && a[5] === a[6]) continue; // ikili yapraklar hepsi aynı olmasın
      const m = fromAtomsPct(a);
      if (m.pct.pA < 30 || m.pct.pB < 25 || m.pct.pC < 25) continue;
      if (m.pct.pA > 70 || m.pct.pB > 70 || m.pct.pC > 70) continue;
      // Tuzak şıklarının karışmaması için exact2 ile pAB+pAC+pBC-pABC farklı olsun (pABC >= 5 zaten sağlar!)
      if (m.pct.exact1 === m.pct.exact2 || m.pct.exact1 === m.pct.none) continue;
      return m;
    }
    return DEF_3;
  }

  function genComm(rng) {
    const th = rng.pick(COMM_THEMES);
    for (let tries = 0; tries < 400; tries++) {
      const k = rng.pick([3, 4]);
      const nA = rng.int(2, 4);
      const nB = rng.int(2, 4);
      const nC = rng.int(k - 1, k + 1); // bazen noAB = 0 (nC < k), bazen noAB > 0 (nC >= k)!
      const N = nA + nB + nC;
      if (N < 7 || N > 11) continue;
      const sol = solveCommittee(nA, nB, nC, k);
      if (sol.valid < 10n || sol.total > 400n) continue;
      return Object.assign(sol, th, { note: 'Yeni üretildi' });
    }
    return DEF_COMM;
  }

  function genBonf(rng) {
    const pE = rng.int(65, 92) / 100;
    const pF = rng.int(60, 90) / 100;
    const lb = r2(pE + pF - 1);
    if (lb <= 0.1 || lb >= 0.85 || pE === pF) return { pE: 0.85, pF: 0.75, lb: 0.6 };
    return { pE: r2(pE), pF: r2(pF), lb };
  }

  function genQuiz(rng, def, m3, comm, bonf) {
    // 5 tuzak sorusu
    const s2 = m3.pct.pAB + m3.pct.pAC + m3.pct.pBC;
    const p3 = m3.pct.pABC;
    const ex2 = m3.pct.exact2; // s2 - 3*p3
    const trap1 = s2 - p3;     // - P(ABC) (en yaygın hata!)
    const trap2 = s2 - 2 * p3; // - 2P(ABC)
    const trap3 = s2;          // hiç çıkarmama
    const fmtP = (pctInt) => p2(pctInt / 100);

    // Soru 2: P(A∪B∪C) ve "hiçbiri"
    const s1 = m3.pct.pA + m3.pct.pB + m3.pct.pC;
    const u3 = m3.pct.union;
    const no3 = m3.pct.none;
    const uNo3 = u3 - p3; // +P(ABC) unutulursa

    // Soru 3: Yalnız A (A∩B^c∩C^c)
    const onlyA = m3.atomsPct[4];
    const noAddABC = m3.pct.pA - m3.pct.pAB - m3.pct.pAC; // +P(ABC) unutulursa (hatta bazen negatif olabilir, bu yüzden güzel tuzak!)
    const onlySubAB = m3.pct.pA - m3.pct.pAB;
    const addDouble = onlyA + p3;

    // Soru 4: De Morgan sayma tümleyeni
    // Soru 5: Bonferroni
    const lb = bonf.lb;
    const minEF = Math.min(bonf.pE, bonf.pF);
    const prod = r2(bonf.pE * bonf.pF);
    const diff = r2(Math.abs(bonf.pE - bonf.pF));

    return [
      mcq(
        rng,
        `<b>Tuzak 1 · “Tam olarak iki olay” katsayısı:</b> P(AB) + P(AC) + P(BC) = ${fmtP(s2)} ve P(ABC) = ${fmtP(p3)}. <b>Tam olarak iki</b> olayın gerçekleşme olasılığı kaçtır?`,
        [
          `${fmtP(ex2)} (= ${fmtP(s2)} − 3 · ${fmtP(p3)})`,
          `${fmtP(trap1)} (= ${fmtP(s2)} − ${fmtP(p3)})`,
          `${fmtP(trap2)} (= ${fmtP(s2)} − 2 · ${fmtP(p3)})`,
          `${fmtP(trap3)} (= P(AB) + P(AC) + P(BC))`,
        ],
        0,
        `P(AB) + P(AC) + P(BC) toplamında merkez bölge ABC <b>3 kez</b> sayılır; “tam iki”de ABC <b>0 kez</b> sayılmalıdır ⇒ <b>3 · P(ABC)</b> çıkarılır: ${fmtP(s2)} − ${fmtP(3 * p3)} = <b>${fmtP(ex2)}</b>.`,
        {
          1: `Yalnız 1 kez çıkarırsan ABC hâlâ 2 kez sayılmış kalır (bu “en az iki”nin katsayısı olan −2P(ABC)'yi bile vermez!).`,
          2: `2 kez çıkarırsan ABC 1 kez kalır — bu “<b>en az</b> iki” olasılığıdır, “<b>tam</b> iki” değil!`,
          3: `İkili kesişimlerin toplamı merkez ABC'yi 3 kez içerir.`,
        },
        { optw: 220 }
      ),
      mcq(
        rng,
        `<b>Tuzak 2 · “En az biri” ile “hiçbiri” ilişkisi:</b> P(A∪B∪C) = ${fmtP(u3)} bulundu (P(A)+P(B)+P(C) = ${fmtP(s1)}). A, B, C'den <b>hiçbirinin</b> gerçekleşmeme olasılığı P(A<sup>c</sup>∩B<sup>c</sup>∩C<sup>c</sup>) nedir?`,
        [
          `1 − P(A∪B∪C) = ${fmtP(no3)}`,
          `P(A∪B∪C) = ${fmtP(u3)}`,
          `P(A∪B∪C) − P(ABC) = ${fmtP(uNo3)}`,
          `1 − P(A) − P(B) − P(C) = ${p2((100 - s1) / 100)}`,
        ],
        0,
        `De Morgan kuralı: A<sup>c</sup>∩B<sup>c</sup>∩C<sup>c</sup> = (A∪B∪C)<sup>c</sup>. Dolayısıyla P(hiçbiri) = 1 − P(en az biri) = 1 − ${fmtP(u3)} = <b>${fmtP(no3)}</b>.`,
        {
          1: `P(A∪B∪C) = ${fmtP(u3)} “<b>en az biri</b> gerçekleşir” olasılığıdır; “hiçbiri” bunun tümleyenidir.`,
          2: `P(ABC) çıkarmak “en az biri ama üçü birden değil” verir, “hiçbiri” değil.`,
          3: `Olaylar ayrık olmadığı için P(A) + P(B) + P(C) toplamı 1'i bile aşabilir! Önce inclusion–exclusion ile birleşimi bul, sonra 1'den çıkar.`,
        },
        { optw: 215 }
      ),
      mcq(
        rng,
        `<b>Tuzak 3 · Yalnız A bölgesi:</b> P(A) = ${fmtP(m3.pct.pA)}, P(AB) = ${fmtP(m3.pct.pAB)}, P(AC) = ${fmtP(m3.pct.pAC)}, P(ABC) = ${fmtP(p3)}. <b>Yalnızca A</b>'nın gerçekleşme olasılığı P(A∩B<sup>c</sup>∩C<sup>c</sup>) nedir?`,
        [
          `P(A) − P(AB) − P(AC) + P(ABC) = ${fmtP(onlyA)}`,
          `P(A) − P(AB) − P(AC) = ${p2(noAddABC / 100)}`,
          `P(A) − P(AB) = ${fmtP(onlySubAB)}`,
          `P(A) − P(AB) − P(AC) + 2P(ABC) = ${fmtP(addDouble)}`,
        ],
        0,
        `P(AB) ve P(AC) ikisi de ABC'yi içerdiği için ikisini çıkarınca ABC <b>2 kez</b> çıkarılmış olur; 1 kez geri eklenir: ${fmtP(m3.pct.pA)} − ${fmtP(m3.pct.pAB)} − ${fmtP(m3.pct.pAC)} + ${fmtP(p3)} = <b>${fmtP(onlyA)}</b>.`,
        {
          1: `P(AB) ve P(AC) birlikte ABC'yi iki kez çıkardı — +P(ABC) geri eklemeyi unuttun!`,
          2: `C ile kesişimi (AC) de çıkarman gerekir; bu yalnızca P(A∩B<sup>c</sup>) verir.`,
          3: `2·P(ABC) eklersen ABC bölgeye +1 kez geri girmiş olur.`,
        },
        { optw: 230 }
      ),
      mcq(
        rng,
        `<b>Tuzak 4 · Saymada “en az 1 X ve en az 1 Y” tümleyeni:</b> E₀ = “hiç ${comm.roleA} yok”, D₀ = “hiç ${comm.roleB} yok” olsun. “En az 1 ${comm.roleA} <b>ve</b> en az 1 ${comm.roleB}” içeren geçerli komiteler hangisidir?`,
        [
          `|S| − |E₀ ∪ D₀| = |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|)`,
          `|S| − |E₀ ∩ D₀|`,
          `|S| − (|E₀| + |D₀| + |E₀ ∩ D₀|)`,
          `|E₀| + |D₀| − |E₀ ∩ D₀|`,
        ],
        0,
        `“Hem X hem Y var” koşulunun tümleyeni “X yok <b>VEYA</b> Y yok”tur (E₀ ∪ D₀). Bu yüzden geçerli sayı = |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|) = <b>${fmt(comm.valid)}</b>.`,
        {
          1: `|E₀ ∩ D₀| yalnızca “ikisi de yok” durumunu çıkarır; tek biri eksik olan geçersiz komiteler içeride kalır!`,
          2: `Birleşimde kesişim eklenmez, <b>çıkarılır</b>: |E₀| + |D₀| − |E₀ ∩ D₀|.`,
          3: `Bu geçersiz komitelerin sayısıdır (|E₀ ∪ D₀| = ${fmt(comm.bad)}); bunu |S| = ${fmt(comm.total)}'ten çıkarmayı unuttun!`,
        },
        { optw: 230 }
      ),
      mcq(
        rng,
        `<b>Tuzak 5 · Bonferroni alt sınırı:</b> P(E) = ${p2(bonf.pE)} ve P(F) = ${p2(bonf.pF)} veriliyor (bağımsızlık bilgisi <b>yok</b>). P(EF) için <b>her zaman</b> garantili alt sınır hangisidir?`,
        [
          `P(EF) ≥ ${p2(lb)} (= P(E) + P(F) − 1)`,
          `P(EF) = ${p2(prod)} (= P(E) · P(F))`,
          `P(EF) ≥ ${p2(minEF)} (= min(P(E), P(F)))`,
          `P(EF) ≥ ${p2(diff)} (= |P(E) − P(F)|)`,
        ],
        0,
        `Prop. 4.3: P(EF) = P(E) + P(F) − P(E∪F). P(E∪F) ≤ 1 olduğundan P(EF) ≥ ${p2(bonf.pE)} + ${p2(bonf.pF)} − 1 = <b>${p2(lb)}</b>.`,
        {
          1: `P(EF) = P(E)·P(F) yalnızca olaylar <b>bağımsızsa</b> geçerlidir; genel durumda garanti değildir!`,
          2: `min(P(E), P(F)) = ${p2(minEF)} kesişim için <b>üst</b> sınırdır (alt sınır değil!).`,
          3: `İki olasılığın farkı alt sınır vermez; doğru formül P(E) + P(F) − 1'dir.`,
        },
        { optw: 215 }
      ),
    ];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    const m2 = def ? DEF_2 : gen2(r);
    const m3 = def ? DEF_3 : gen3(r);
    const comm = def ? DEF_COMM : genComm(r);
    const bonf = def ? DEF_BONF : genBonf(r);
    const quiz = genQuiz(rs, def, m3, comm, bonf);
    return { seed, def, m2, m3, comm, bonf, m1d: solveMidterm1d(), quiz };
  }

  // ================================================================== Exact SVG Venn Geometrisi
  // İki çemberin (aynı yarıçap R) kesişim noktaları
  function circleIntersections(c1, c2, R) {
    const dx = c2.x - c1.x, dy = c2.y - c1.y;
    const d = Math.hypot(dx, dy);
    const mx = (c1.x + c2.x) / 2, my = (c1.y + c2.y) / 2;
    const h = Math.sqrt(Math.max(0, R * R - (d * d) / 4));
    const nx = -dy / d, ny = dx / d;
    return [
      { x: mx + h * nx, y: my + h * ny },
      { x: mx - h * nx, y: my - h * ny },
    ];
  }

  // C merkezli R yarıçaplı çember üzerinde P1 -> P2 yayı (largeArc: 0 kısa, 1 uzun)
  function svgArc(C, R, P1, P2, largeArc) {
    const a1 = Math.atan2(P1.y - C.y, P1.x - C.x);
    const a2 = Math.atan2(P2.y - C.y, P2.x - C.x);
    const cw = ((a2 - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const shortSweep = cw <= Math.PI ? 1 : 0;
    const sweep = largeArc ? 1 - shortSweep : shortSweep;
    return `A ${R} ${R} 0 ${largeArc} ${sweep} ${P2.x.toFixed(2)} ${P2.y.toFixed(2)}`;
  }

  const pt = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;

  // 2-küme Venn: viewBox 0 0 400 220
  function buildVenn2Geom() {
    const E = { x: 152, y: 112 }, F = { x: 248, y: 112 }, R = 74;
    const [pBot, pTop] = circleIntersections(E, F, R); // dy=0, dx>0 -> nx=0, ny=1 => pBot=(200,112+h), pTop=(200,112-h)
    return {
      E, F, R,
      paths: {
        // 2: yalnız E (I)
        2: `M ${pt(pTop)} ${svgArc(E, R, pTop, pBot, 1)} ${svgArc(F, R, pBot, pTop, 0)} Z`,
        // 3: E∩F (II)
        3: `M ${pt(pTop)} ${svgArc(E, R, pTop, pBot, 0)} ${svgArc(F, R, pBot, pTop, 0)} Z`,
        // 1: yalnız F (III)
        1: `M ${pt(pTop)} ${svgArc(F, R, pTop, pBot, 1)} ${svgArc(E, R, pBot, pTop, 0)} Z`,
      },
      labels: {
        2: { x: 120, y: 112 },
        3: { x: 200, y: 112 },
        1: { x: 280, y: 112 },
        0: { x: 356, y: 196 },
      },
    };
  }

  // 3-küme Venn: viewBox 0 0 420 290
  function buildVenn3Geom() {
    const d = 88, R = 82;
    const A = { x: 210 - d / 2, y: 104 }; // (166, 104)
    const B = { x: 210 + d / 2, y: 104 }; // (254, 104)
    const C0 = { x: 210, y: 104 + (d * Math.sqrt(3)) / 2 }; // (210, 180.21)
    const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    const splitInOut = (pts, third) => (dist(pts[0], third) < dist(pts[1], third) ? { in: pts[0], out: pts[1] } : { in: pts[1], out: pts[0] });
    const ab = splitInOut(circleIntersections(A, B, R), C0);
    const ac = splitInOut(circleIntersections(A, C0, R), B);
    const bc = splitInOut(circleIntersections(B, C0, R), A);

    return {
      A, B, C: C0, R,
      paths: {
        // 4: yalnız A (A∩B^c∩C^c)
        4: `M ${pt(ac.out)} ${svgArc(A, R, ac.out, ab.out, 1)} ${svgArc(B, R, ab.out, bc.in, 0)} ${svgArc(C0, R, bc.in, ac.out, 0)} Z`,
        // 2: yalnız B (A^c∩B∩C^c)
        2: `M ${pt(ab.out)} ${svgArc(B, R, ab.out, bc.out, 1)} ${svgArc(C0, R, bc.out, ac.in, 0)} ${svgArc(A, R, ac.in, ab.out, 0)} Z`,
        // 1: yalnız C (A^c∩B^c∩C)
        1: `M ${pt(bc.out)} ${svgArc(C0, R, bc.out, ac.out, 1)} ${svgArc(A, R, ac.out, ab.in, 0)} ${svgArc(B, R, ab.in, bc.out, 0)} Z`,
        // 6: yalnız AB (A∩B∩C^c)
        6: `M ${pt(ab.out)} ${svgArc(A, R, ab.out, ac.in, 0)} ${svgArc(C0, R, ac.in, bc.in, 0)} ${svgArc(B, R, bc.in, ab.out, 0)} Z`,
        // 5: yalnız AC (A∩B^c∩C)
        5: `M ${pt(ac.out)} ${svgArc(C0, R, ac.out, bc.in, 0)} ${svgArc(B, R, bc.in, ab.in, 0)} ${svgArc(A, R, ab.in, ac.out, 0)} Z`,
        // 3: yalnız BC (A^c∩B∩C)
        3: `M ${pt(bc.out)} ${svgArc(B, R, bc.out, ab.in, 0)} ${svgArc(A, R, ab.in, ac.in, 0)} ${svgArc(C0, R, ac.in, bc.out, 0)} Z`,
        // 7: ABC (A∩B∩C)
        7: `M ${pt(ab.in)} ${svgArc(A, R, ab.in, ac.in, 0)} ${svgArc(C0, R, ac.in, bc.in, 0)} ${svgArc(B, R, bc.in, ab.in, 0)} Z`,
      },
      labels: {
        4: { x: 132, y: 84 },
        2: { x: 288, y: 84 },
        1: { x: 210, y: 222 },
        6: { x: 210, y: 76 },
        5: { x: 162, y: 154 },
        3: { x: 258, y: 154 },
        7: { x: 210, y: 130 },
        0: { x: 368, y: 264 },
      },
    };
  }

  const V2 = buildVenn2Geom();
  const V3 = buildVenn3Geom();

  const REG3_META = [
    { m: 0, code: 'Aᶜ∩Bᶜ∩Cᶜ', name: 'Hiçbiri (dış bölge)' },
    { m: 1, code: 'Aᶜ∩Bᶜ∩C', name: 'Yalnız C' },
    { m: 2, code: 'Aᶜ∩B∩Cᶜ', name: 'Yalnız B' },
    { m: 3, code: 'Aᶜ∩B∩C', name: 'Yalnız B ve C (B∩C∩Aᶜ)' },
    { m: 4, code: 'A∩Bᶜ∩Cᶜ', name: 'Yalnız A' },
    { m: 5, code: 'A∩Bᶜ∩C', name: 'Yalnız A ve C (A∩C∩Bᶜ)' },
    { m: 6, code: 'A∩B∩Cᶜ', name: 'Yalnız A ve B (A∩B∩Cᶜ)' },
    { m: 7, code: 'A∩B∩C', name: 'Üçü birden (A∩B∩C)' },
  ];

  // ================================================================== CSS (.ie- önekli)
  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('pt-walk-ie-css')) return;
    const st = document.createElement('style');
    st.id = 'pt-walk-ie-css';
    st.textContent = `
      .ie-svg { width:100%; max-width:440px; height:auto; display:block; margin:0 auto; user-select:none; }
      .ie-reg { cursor:pointer; transition:fill .18s, opacity .18s, stroke-width .15s; stroke:var(--line); stroke-width:1; }
      .ie-reg:hover { filter:brightness(.95); stroke:var(--ink); stroke-width:2; }
      .ie-reg.sel { stroke:var(--ink); stroke-width:2.5; }
      .ie-circ { fill:none; stroke:var(--ink); stroke-opacity:.55; stroke-width:2; pointer-events:none; }
      .ie-setlbl { font:700 15px var(--font); fill:var(--ink); pointer-events:none; }
      .ie-badge { font:700 13px var(--mono); fill:var(--ink); pointer-events:none; }
      .ie-sub { font:600 10px var(--font); fill:var(--muted); pointer-events:none; }
      .ie-frame { fill:var(--bg); stroke:var(--line); stroke-width:1.6; cursor:pointer; }
      .ie-frame.sel { stroke:var(--ink); stroke-width:2.5; }
      .ie-terms { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin:8px 0; }
      .ie-term { border:1px solid var(--line); background:var(--card); color:var(--ink); border-radius:8px; padding:5px 9px; font:600 13px var(--mono); cursor:pointer; }
      .ie-term.on.pos { background:var(--good-soft); border-color:var(--good); color:var(--good); }
      .ie-term.on.neg { background:var(--bad-soft); border-color:var(--bad); color:var(--bad); }
      .ie-legend { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; font-size:12px; color:var(--muted); margin-top:6px; }
      .ie-sw { display:inline-block; width:12px; height:12px; border-radius:3px; vertical-align:-2px; margin-right:4px; border:1px solid var(--line); }
      .ie-eq { font:650 14.5px var(--mono); text-align:center; padding:8px 10px; border-radius:8px; background:var(--code); margin:8px 0; overflow-x:auto; }
      .ie-roster { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin:8px 0; }
      .ie-person { padding:4px 9px; border-radius:999px; font-size:12.5px; font-weight:600; border:1px solid var(--line); }
      .ie-person.a { background:var(--acc-soft); color:var(--c-conf); border-color:var(--c-conf); }
      .ie-person.b { background:var(--good-soft); color:var(--c-var); border-color:var(--c-var); }
      .ie-person.c { background:var(--code); color:var(--muted); }
      .ie-grid4 { display:grid; grid-template-columns:repeat(auto-fit, minmax(145px, 1fr)); gap:8px; }
      .ie-mini { border:1px solid var(--line); border-radius:9px; padding:7px 9px; background:var(--bg); font-size:13px; }
      .ie-mini b { font-family:var(--mono); }
    `;
    document.head.appendChild(st);
  }

  // Sayaç -> renk eşlemesi (açık/koyu tema dostu şeffaflık)
  function countFill(cnt, isOuter) {
    if (isOuter) return cnt === 0 ? 'var(--bg)' : 'var(--acc-soft)';
    if (cnt === 0) return 'var(--card)';
    if (cnt === 1) return 'var(--good-soft)';
    if (cnt === 2) return 'var(--warn-soft)';
    if (cnt >= 3) return 'var(--bad-soft)';
    return 'var(--bad-soft)';
  }
  function countTextColor(cnt) {
    if (cnt === 1) return 'var(--good)';
    if (cnt === 2) return 'var(--warn)';
    if (cnt >= 3 || cnt < 0) return 'var(--bad)';
    return 'var(--muted)';
  }

  // ================================================================== DOM yardımcıları
  const STEPS = [
    { t: '2 Küme (Prop 4.3)', sc: true },
    { t: '3 Küme Sayacı' },
    { t: '8 Bölgeyi Doldur', sc: true },
    { t: '1. Vize Soru 5', sc: true },
    { t: 'Sayma (Vize S1a)', sc: true },
    { t: 'Genel · Union · Bonf.', sc: true },
    { t: 'Venn Laboratuvarı' },
    { t: 'Özet ve tuzaklar', sc: true },
  ];
  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;

  // Ondalık / kesir / yüzde destekli sayısal soru (PT.checkNum kullanarak)
  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    const isInt = sp.int;
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="${isInt ? 'numeric' : 'decimal'}" autocomplete="off" spellcheck="false" placeholder="?" aria-label="cevap">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Kontrol</button><button class="btn ghost sm">Göster</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ansF = F(sp.ans);
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const r = PT.checkNum(inp.value, ansF, sp.tol);
      if (!r.parsed) { fb.className = 'w-fb bad'; fb.innerHTML = isInt ? 'Bir tam sayı yaz.' : 'Bir sayı yaz (ör. 0.45, 0,45 veya 9/20).'; return; }
      if (r.ok) { ok('✓ ' + (sp.ok || 'Doğru!')); return; }
      const uVal = PT.Frac.parse(inp.value);
      const tr = (sp.traps || []).find((t) => t[0](uVal));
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
  const eqF = (a, b) => a && a.eq(F(b));

  // ================================================================== ADIMLAR

  /* ---------------- 1 · 2 Küme Venn Sayaç (Prop 4.3 + Kitaplar H2 s.71–72) */
  function s1(el, sc) {
    const M = sc.m2;
    let stage = 0; // 0: boş, 1: +E, 2: +E+F, 3: +E+F-EF
    let selReg = 3; // seçili bölge (default II = E∩F)
    let timer = null;

    const STAGES2 = [
      { name: 'Başlangıç', active: { E: false, F: false, EF: false }, note: 'Henüz hiçbir terim eklenmedi. Tüm bölgeler 0 kez sayıldı.' },
      { name: '+ P(E)', active: { E: true, F: false, EF: false }, note: 'I (EFᶜ) ve II (EF) bölgeleri <b>1 kez</b> sayıldı.' },
      { name: '+ P(F)', active: { E: true, F: true, EF: false }, note: 'Dikkat! Kesişim bölgesi <b>II (E∩F) artık 2 kez</b> sayıldı (sarı uyarı!).' },
      { name: '− P(EF)', active: { E: true, F: true, EF: true }, note: 'II bölgesini 1 kez çıkardık → I, II ve III bölgelerinin hepsi <b>tam 1 kez</b> sayıldı ✓' },
    ];
    const REG2_NAME = { 0: 'Dış bölge (Eᶜ∩Fᶜ = hiçbiri)', 1: 'III = Eᶜ∩F (yalnız F)', 2: 'I = E∩Fᶜ (yalnız E)', 3: 'II = E∩F (ikisi de)' };

    el.innerHTML = `${kick('Sezgi · 2 Küme (Proposition 4.3, H2 s.68–72)')}<h2>Neden P(E) + P(F) yetmez?</h2>
    <p>E ve F ayrık değilse P(E) + P(F) toplamı kesişim bölgesi <b>II = E∩F</b>'yi <b>iki kez</b> sayar. Adımları oynat veya Venn'de herhangi bir bölgeye tıkla:</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="st2seg">
          ${STAGES2.map((s, i) => `<button data-s="${i}" class="${i === 0 ? 'on' : ''}">${i}. ${s.name}</button>`).join('')}
        </span>
        <button class="btn primary sm" id="play2">▶ Oynat</button>
      </div>
      <svg class="ie-svg" id="svg2" viewBox="0 0 400 220" role="img" aria-label="2 küme Venn diyagramı"></svg>
      <p id="note2" style="margin:8px 0 4px"></p>
      <div class="ie-eq" id="ins2"></div>
    </div>
    <h3>${sc.def ? 'Çözümlü örnek: Kitaplar (H2 s.71–72)' : 'Hızlı uygulama (yeni sayılar)'}</h3>
    <p>${sc.def
      ? `J tatilde iki kitap götürüyor: <b>P(B₁) = 0.50</b>, <b>P(B₂) = 0.40</b>, ikisini de beğenme olasılığı <b>P(B₁B₂) = 0.30</b>.`
      : `İki olay için <b>P(E) = ${p2(M.pE)}</b>, <b>P(F) = ${p2(M.pF)}</b> ve <b>P(EF) = ${p2(M.pEF)}</b> veriliyor.`}</p>
    ${qslots(3)}<div id="done1"></div>`;

    const draw = () => {
      $(el, '#st2seg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.s === stage));
      const act = STAGES2[stage].active;
      const cnt = venn2Counts(act);
      let g = `<rect class="ie-frame${selReg === 0 ? ' sel' : ''}" data-r="0" x="10" y="10" width="380" height="200" rx="10"/>`;
      g += `<text x="22" y="28" class="ie-sub" style="font-size:12px">S (örnek uzay)</text>`;
      [2, 3, 1].forEach((r) => {
        g += `<path class="ie-reg${selReg === r ? ' sel' : ''}" data-r="${r}" d="${V2.paths[r]}" fill="${countFill(cnt[r], false)}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V2.E.x}" cy="${V2.E.y}" r="${V2.R}"/><circle class="ie-circ" cx="${V2.F.x}" cy="${V2.F.y}" r="${V2.R}"/>`;
      g += `<text class="ie-setlbl" x="98" y="42">E</text><text class="ie-setlbl" x="292" y="42">F</text>`;
      [0, 1, 2, 3].forEach((r) => {
        const L = V2.labels[r];
        const roman = r === 2 ? 'I' : r === 3 ? 'II' : r === 1 ? 'III' : 'dış';
        g += `<text class="ie-sub" x="${L.x}" y="${L.y - 11}" text-anchor="middle">${roman}</text>`;
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 7}" text-anchor="middle" style="fill:${countTextColor(cnt[r])}">×${cnt[r]}</text>`;
      });
      $(el, '#svg2').innerHTML = g;
      $(el, '#note2').innerHTML = STAGES2[stage].note;

      // Seçili bölgenin sayım hesabı
      const parts = [];
      if (act.E && (selReg === 2 || selReg === 3)) parts.push('+1 (E)');
      if (act.F && (selReg === 1 || selReg === 3)) parts.push('+1 (F)');
      if (act.EF && selReg === 3) parts.push('−1 (EF)');
      $(el, '#ins2').innerHTML = `Seçili: <b>${REG2_NAME[selReg]}</b> ⇒ ${parts.length ? parts.join(' ') : '0'} = <b style="color:${countTextColor(cnt[selReg])}">×${cnt[selReg]}</b>`;

      $(el, '#svg2').querySelectorAll('[data-r]').forEach((node) => {
        node.onclick = () => { selReg = +node.dataset.r; draw(); };
      });
    };

    $(el, '#st2seg').querySelectorAll('button').forEach((b) => (b.onclick = () => { if (timer) clearInterval(timer); stage = +b.dataset.s; draw(); }));
    $(el, '#play2').onclick = () => {
      if (timer) clearInterval(timer);
      stage = 0; draw();
      timer = setInterval(() => { stage++; draw(); if (stage >= 3) { clearInterval(timer); timer = null; } }, 950);
    };
    draw();

    const lblU = sc.def ? '① En az bir kitabı beğenme olasılığı P(B₁ ∪ B₂) =' : '① P(E ∪ F) =';
    const lblN = sc.def ? '② İkisini de beğenmeme olasılığı P(B₁ᶜB₂ᶜ) =' : '② Hiçbiri P(EᶜFᶜ) =';
    const lbl1 = sc.def ? '③ Tam olarak bir kitabı beğenme olasılığı =' : '③ Tam olarak biri gerçekleşir =';
    chain(el, [
      { label: lblU, ans: p2(M.union), show: p2(M.union), sol: `${p2(M.pE)} + ${p2(M.pF)} − ${p2(M.pEF)} = ${p2(M.union)}`, ok: `${p2(M.pE)} + ${p2(M.pF)} − ${p2(M.pEF)} = <b>${p2(M.union)}</b>.`,
        traps: [[(u) => eqF(u, r2(M.pE + M.pF)), `Kesişim P = ${p2(M.pEF)}'i iki kez saydın! Çıkarmayı unutma.`]] },
      { label: lblN, ans: p2(M.none), show: p2(M.none), sol: `1 − ${p2(M.union)} = ${p2(M.none)}`, ok: `De Morgan: 1 − ${p2(M.union)} = <b>${p2(M.none)}</b>.`,
        traps: [[(u) => eqF(u, r2(1 - M.pE - M.pF)), `1 − P(E) − P(F) yanlış kestirmedir; önce birleşimi bulup 1'den çıkar: 1 − ${p2(M.union)}.`]] },
      { label: lbl1, ans: p2(M.exact1), show: p2(M.exact1), sol: `${p2(M.union)} − ${p2(M.pEF)} = ${p2(M.exact1)} (= ${p2(M.onlyE)} + ${p2(M.onlyF)})`, ok: `I + III = ${p2(M.onlyE)} + ${p2(M.onlyF)} = <b>${p2(M.exact1)}</b> (= P(E)+P(F)−2P(EF)).`,
        traps: [[(u) => eqF(u, M.union), `Bu “en az biri” olasılığı (I + II + III). “Tam biri” için kesişim II'yi (${p2(M.pEF)}) çıkar.`]] },
    ], () => {
      $(el, '#done1').innerHTML = `<div class="w-callout"><b>İki küme tamam!</b> Şimdi asıl sınav yıldızı: 3 kümede “+ tekler, − ikililer, + üçlü” animasyonu.</div>`;
    });
  }

  /* ---------------- 2 · 3 Küme Venn Sayaç Animasyonu ("+ tekler, − ikililer, + üçlü") */
  function s2(el) {
    let active = { A: false, B: false, C: false, AB: false, AC: false, BC: false, ABC: false };
    let selM = 7; // varsayılan merkez ABC
    let stage = 0; // 0, 1, 2, 3, -1 (özel)
    let timer = null;

    const PRESETS = [
      { name: '0. Boş', act: { A: false, B: false, C: false, AB: false, AC: false, BC: false, ABC: false },
        msg: 'Başlangıç: tüm bölgeler 0 kez sayıldı. Hedef: A∪B∪C içindeki <b>7 bölgenin hepsini tam ×1</b> yapmak.' },
      { name: '1. + Tekler', act: { A: true, B: true, C: true, AB: false, AC: false, BC: false, ABC: false },
        msg: '<b>+ P(A) + P(B) + P(C):</b> Yalnız bölgeler ×1 ✓ · İkili yapraklar <b>×2 (fazla!)</b> · Merkez ABC <b>×3 (çok fazla!)</b>.' },
      { name: '2. − İkililer', act: { A: true, B: true, C: true, AB: true, AC: true, BC: true, ABC: false },
        msg: '<b>− P(AB) − P(AC) − P(BC):</b> İkili yapraklar 2 − 1 = <b>×1</b> ✓ · AMA merkez ABC 3 − 3 = <b>×0 (silindi!)</b> — kırmızıya dikkat!' },
      { name: '3. + Üçlü', act: { A: true, B: true, C: true, AB: true, AC: true, BC: true, ABC: true },
        msg: '<b>+ P(ABC):</b> Merkez 0 + 1 = <b>×1</b> ✓ — Artık 7 bölgenin hepsi <b>tam 1 kez</b> sayıldı! (Dış bölge hâlâ ×0.)' },
    ];
    const TERMS = [
      { key: 'A', lbl: '+P(A)', cls: 'pos' },
      { key: 'B', lbl: '+P(B)', cls: 'pos' },
      { key: 'C', lbl: '+P(C)', cls: 'pos' },
      { key: 'AB', lbl: '−P(AB)', cls: 'neg' },
      { key: 'AC', lbl: '−P(AC)', cls: 'neg' },
      { key: 'BC', lbl: '−P(BC)', cls: 'neg' },
      { key: 'ABC', lbl: '+P(ABC)', cls: 'pos' },
    ];

    el.innerHTML = `${kick('3 Küme Inclusion–Exclusion · H2 s.74–75')}<h2>“+ tekler, − ikililer, + üçlü” her bölgeyi nasıl 1’e indirir?</h2>
    <p>Adım adım oynat ve özellikle <b>merkezdeki A∩B∩C bölgesinin</b> <code>0 → 3 → 0 → 1</code> yolculuğunu izle! İstersen terimleri tek tek açıp kapat veya Venn'deki herhangi bir bölgeye tıkla.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="st3seg">
          ${PRESETS.map((p, i) => `<button data-s="${i}" class="${i === 0 ? 'on' : ''}">${p.name}</button>`).join('')}
        </span>
        <button class="btn primary sm" id="play3">▶ Animasyonu oynat</button>
      </div>
      <div class="ie-terms" id="terms3"></div>
      <svg class="ie-svg" id="svg3" viewBox="0 0 420 290" role="img" aria-label="3 küme Venn sayaç diyagramı"></svg>
      <div class="ie-legend">
        <span><span class="ie-sw" style="background:var(--card)"></span>×0 (sayılmadı)</span>
        <span><span class="ie-sw" style="background:var(--good-soft)"></span>×1 (tam!)</span>
        <span><span class="ie-sw" style="background:var(--warn-soft)"></span>×2 (fazla)</span>
        <span><span class="ie-sw" style="background:var(--bad-soft)"></span>×3 veya &lt;0</span>
      </div>
      <p id="msg3" style="margin:10px 0 4px"></p>
      <div class="ie-eq" id="ins3"></div>
    </div>
    <div class="w-callout"><b>Neden her zaman 1 çıkar?</b> k tane kümenin içinde kalan bir bölge, teklerden <b>C(k,1)</b> kez eklenir, ikililerden <b>C(k,2)</b> kez çıkarılır, üçlüden <b>C(k,3)</b> kez eklenir… Binom teoremi (H2 s.35): C(k,1) − C(k,2) + C(k,3) − … = 1 − (1 − 1)<sup>k</sup> = <b>1</b>!</div>`;

    const draw = () => {
      $(el, '#st3seg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.s === stage));
      $(el, '#terms3').innerHTML = TERMS.map((t) => `<button type="button" class="ie-term ${t.cls}${active[t.key] ? ' on' : ''}" data-k="${t.key}">${t.lbl}</button>`).join('');
      $(el, '#terms3').querySelectorAll('button').forEach((b) => (b.onclick = () => {
        if (timer) clearInterval(timer);
        active[b.dataset.k] = !active[b.dataset.k];
        stage = -1;
        draw();
      }));

      const cnt = venn3Counts(active);
      let g = `<rect class="ie-frame${selM === 0 ? ' sel' : ''}" data-m="0" x="10" y="10" width="400" height="270" rx="12"/>`;
      g += `<text x="22" y="28" class="ie-sub" style="font-size:12px">S</text>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        g += `<path class="ie-reg${selM === m ? ' sel' : ''}" data-m="${m}" d="${V3.paths[m]}" fill="${countFill(cnt[m], false)}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        const col = (m === 7 && stage === 2) ? 'var(--bad)' : countTextColor(cnt[m]);
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${col}">×${cnt[m]}</text>`;
      }
      $(el, '#svg3').innerHTML = g;
      $(el, '#svg3').querySelectorAll('[data-m]').forEach((node) => (node.onclick = () => { selM = +node.dataset.m; draw(); }));

      $(el, '#msg3').innerHTML = stage >= 0 ? PRESETS[stage].msg : '<b>Özel terim seçimi:</b> İstediğin terimleri açıp kapatarak sayaçların nasıl değiştiğini incele.';

      // Seçili bölgenin karne hesabı
      const meta = REG3_META[selM];
      const hasA = (selM & 4) !== 0, hasB = (selM & 2) !== 0, hasC = (selM & 1) !== 0;
      const trace = [];
      if (active.A && hasA) trace.push('+1(A)');
      if (active.B && hasB) trace.push('+1(B)');
      if (active.C && hasC) trace.push('+1(C)');
      if (active.AB && hasA && hasB) trace.push('−1(AB)');
      if (active.AC && hasA && hasC) trace.push('−1(AC)');
      if (active.BC && hasB && hasC) trace.push('−1(BC)');
      if (active.ABC && hasA && hasB && hasC) trace.push('+1(ABC)');
      $(el, '#ins3').innerHTML = `<b>${meta.name}</b> (${meta.code}): ${trace.length ? trace.join(' ') : '0'} = <b style="color:${countTextColor(cnt[selM])}">×${cnt[selM]}</b>`;
    };

    $(el, '#st3seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      if (timer) clearInterval(timer);
      stage = +b.dataset.s;
      active = Object.assign({}, PRESETS[stage].act);
      draw();
    }));
    $(el, '#play3').onclick = () => {
      if (timer) clearInterval(timer);
      stage = 0; active = Object.assign({}, PRESETS[0].act); draw();
      timer = setInterval(() => {
        stage++;
        active = Object.assign({}, PRESETS[stage].act);
        draw();
        if (stage >= 3) { clearInterval(timer); timer = null; }
      }, 1250);
    };
    draw();
  }

  /* ---------------- 3 · 8 Venn Bölgesini İçten Dışa Doldurma (Vize S5 verisi!) */
  function s3(el, sc) {
    const M = sc.m3;
    const filled = { 7: true, 6: false, 5: false, 3: false, 4: false, 2: false, 1: false, 0: false };

    el.innerHTML = `${kick(sc.def ? '8 Bölgeyi Doldur · 1. Vize Soru 5 verisi' : '8 Bölgeyi Doldur · Yeni sayılar')}<h2>Altın kural: daima en içten (ABC) dışa doğru doldur!</h2>
    <p>Sınavda verilen olasılıklar örtüşen bütün kümelere aittir. 8 ayrık Venn bölgesini <b>merkezden dışarıya</b> adım adım doldurduğunda, geriye kalan her şık yalnızca toplama olur!</p>
    ${chips([`P(A)=${p2(M.pA)}`, `P(B)=${p2(M.pB)}`, `P(C)=${p2(M.pC)}`, `P(AB)=${p2(M.pAB)}`, `P(AC)=${p2(M.pAC)}`, `P(BC)=${p2(M.pBC)}`, `<b>P(ABC)=${p2(M.pABC)}</b>`])}
    <div class="w-box">
      <svg class="ie-svg" id="svgFill" viewBox="0 0 420 290" role="img" aria-label="8 bölgeli Venn doldurma"></svg>
      <p class="w-note" style="text-align:center;margin:6px 0 0">Merkez <b>P(A∩B∩C) = ${p2(M.pABC)}</b> hazır yerleştirildi. Şimdi sırayla diğer 7 bölgeyi doldur!</p>
    </div>
    ${qslots(7)}<div id="done3"></div>`;

    const drawVenn = () => {
      let g = `<rect class="ie-frame" x="10" y="10" width="400" height="270" rx="12" style="fill:${filled[0] ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      g += `<text x="22" y="28" class="ie-sub" style="font-size:12px">S (toplam = 1.00)</text>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        const fill = m === 7 ? 'var(--acc-soft)' : filled[m] ? 'var(--good-soft)' : 'var(--card)';
        g += `<path class="ie-reg" style="cursor:default" d="${V3.paths[m]}" fill="${fill}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        const txt = filled[m] ? p2(M.atoms[m]) : '?';
        const col = m === 7 ? 'var(--acc)' : filled[m] ? 'var(--good)' : 'var(--muted)';
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${col}">${txt}</text>`;
      }
      $(el, '#svgFill').innerHTML = g;
    };
    drawVenn();

    const mark = (m) => () => { filled[m] = true; drawVenn(); };
    chain(el, [
      { label: `① Yalnız A ve B: P(A∩B∩Cᶜ) = P(AB) − P(ABC) =`, ans: p2(M.onlyAB), show: p2(M.onlyAB),
        sol: `${p2(M.pAB)} − ${p2(M.pABC)} = ${p2(M.onlyAB)}`, ok: `${p2(M.pAB)} − ${p2(M.pABC)} = <b>${p2(M.onlyAB)}</b>.`,
        traps: [[(u) => eqF(u, M.pAB), `P(AB) = ${p2(M.pAB)} merkezi (ABC) de içerir! P(ABC) = ${p2(M.pABC)} çıkar.`]],
        after: mark(6) },
      { label: `② Yalnız A ve C: P(A∩C∩Bᶜ) = P(AC) − P(ABC) =`, ans: p2(M.onlyAC), show: p2(M.onlyAC),
        sol: `${p2(M.pAC)} − ${p2(M.pABC)} = ${p2(M.onlyAC)}`, ok: `${p2(M.pAC)} − ${p2(M.pABC)} = <b>${p2(M.onlyAC)}</b>.`,
        traps: [[(u) => eqF(u, M.pAC), `Merkez ABC'yi (${p2(M.pABC)}) çıkarmayı unutma.`]],
        after: mark(5) },
      { label: `③ Yalnız B ve C: P(B∩C∩Aᶜ) = P(BC) − P(ABC) =`, ans: p2(M.onlyBC), show: p2(M.onlyBC),
        sol: `${p2(M.pBC)} − ${p2(M.pABC)} = ${p2(M.onlyBC)}`, ok: `${p2(M.pBC)} − ${p2(M.pABC)} = <b>${p2(M.onlyBC)}</b> (1. Vize S5d!).`,
        traps: [[(u) => eqF(u, M.pBC), `Merkez ABC'yi (${p2(M.pABC)}) çıkarmayı unutma.`]],
        after: mark(3) },
      { label: `④ Yalnız A: P(A∩Bᶜ∩Cᶜ) = P(A) − (${p2(M.onlyAB)} + ${p2(M.onlyAC)} + ${p2(M.pABC)}) =`, ans: p2(M.onlyA), show: p2(M.onlyA),
        sol: `${p2(M.pA)} − ${p2(M.onlyAB)} − ${p2(M.onlyAC)} − ${p2(M.pABC)} = ${p2(M.onlyA)}`, ok: `Yalnız A = <b>${p2(M.onlyA)}</b> (= P(A) − P(AB) − P(AC) + P(ABC)).`,
        traps: [[(u) => eqF(u, r2(M.pA - M.pAB - M.pAC)), `P(A) − P(AB) − P(AC) yazınca ABC'yi iki kez çıkardın! +P(ABC) = +${p2(M.pABC)} geri ekle.`]],
        after: mark(4) },
      { label: `⑤ Yalnız B: P(Aᶜ∩B∩Cᶜ) =`, ans: p2(M.onlyB), show: p2(M.onlyB),
        sol: `${p2(M.pB)} − ${p2(M.onlyAB)} − ${p2(M.onlyBC)} − ${p2(M.pABC)} = ${p2(M.onlyB)}`, ok: `Yalnız B = <b>${p2(M.onlyB)}</b>.`,
        traps: [[(u) => eqF(u, r2(M.pB - M.pAB - M.pBC)), `ABC'yi iki kez çıkardın; +${p2(M.pABC)} geri ekle.`]],
        after: mark(2) },
      { label: `⑥ Yalnız C: P(Aᶜ∩Bᶜ∩C) =`, ans: p2(M.onlyC), show: p2(M.onlyC),
        sol: `${p2(M.pC)} − ${p2(M.onlyAC)} − ${p2(M.onlyBC)} − ${p2(M.pABC)} = ${p2(M.onlyC)}`, ok: `Yalnız C = <b>${p2(M.onlyC)}</b>.`,
        traps: [[(u) => eqF(u, r2(M.pC - M.pAC - M.pBC)), `ABC'yi iki kez çıkardın; +${p2(M.pABC)} geri ekle.`]],
        after: mark(1) },
      { label: `⑦ Dış bölge (hiçbiri): P(Aᶜ∩Bᶜ∩Cᶜ) = 1 − (7 iç bölgenin toplamı) =`, ans: p2(M.none), show: p2(M.none),
        sol: `1 − ${p2(M.union)} = ${p2(M.none)}`, ok: `1 − ${p2(M.union)} = <b>${p2(M.none)}</b>. Tüm 8 bölgenin toplamı tam 1.00!`,
        traps: [[(u) => eqF(u, M.union), `Bu 7 iç bölgenin toplamı P(A∪B∪C). Dış bölge için 1'den çıkar: 1 − ${p2(M.union)}.`]],
        after: mark(0) },
    ], () => {
      $(el, '#done3').innerHTML = `<div class="w-callout"><b>8/8 bölge tamamlandı!</b> İç bölgeler toplamı = <b>${p2(M.union)}</b>, dış bölge = <b>${p2(M.none)}</b>, genel toplam = <b>1.00 ✓</b>.</div>`;
    });
  }

  /* ---------------- 4 · 1. Vize Soru 5 (a, b, c, d + "tam olarak iki" −3P(ABC) kanıtı) */
  function s4(el, sc) {
    const M = sc.m3;
    let hiMode = 'union';
    const MODES = [
      { id: 'union', lbl: '(a) En az biri', mask: [1, 2, 3, 4, 5, 6, 7], desc: `P(A∪B∪C) = ${p2(M.pA)} + ${p2(M.pB)} + ${p2(M.pC)} − ${p2(M.pAB)} − ${p2(M.pAC)} − ${p2(M.pBC)} + ${p2(M.pABC)} = <b>${p2(M.union)}</b>` },
      { id: 'none', lbl: '(b) Hiçbiri', mask: [0], desc: `P(Aᶜ∩Bᶜ∩Cᶜ) = 1 − P(A∪B∪C) = 1 − ${p2(M.union)} = <b>${p2(M.none)}</b>` },
      { id: 'ex2', lbl: 'Tam olarak 2', mask: [3, 5, 6], desc: `P(tam 2) = P(AB) + P(AC) + P(BC) − <b>3</b>·P(ABC) = ${p2(M.pAB + M.pAC + M.pBC)} − ${p2(3 * M.pABC)} = <b>${p2(M.exact2)}</b>` },
      { id: 'ex1', lbl: '(c) Tam olarak 1', mask: [1, 2, 4], desc: `P(tam 1) = P(A∪B∪C) − P(tam 2) − P(ABC) = ${p2(M.union)} − ${p2(M.exact2)} − ${p2(M.pABC)} = <b>${p2(M.exact1)}</b>` },
      { id: 'bcna', lbl: '(d) B∩C∩Aᶜ', mask: [3], desc: `P(B∩C∩Aᶜ) = P(BC) − P(ABC) = ${p2(M.pBC)} − ${p2(M.pABC)} = <b>${p2(M.onlyBC)}</b> &gt; 0` },
    ];

    el.innerHTML = `${kick(sc.def ? 'Sıra sende · 1. Vize Soru 5 (birebir)' : 'Sıra sende · 1. Vize Soru 5 kalıbı (yeni sayılar)')}<h2>Vize Soru 5: formülle ve Venn'le 4 şıkkı çöz</h2>
    <div class="w-quote"><i>P(A) = ${p2(M.pA)}, P(B) = ${p2(M.pB)}, P(C) = ${p2(M.pC)}, P(A∩B) = ${p2(M.pAB)}, P(A∩C) = ${p2(M.pAC)}, P(B∩C) = ${p2(M.pBC)}, P(A∩B∩C) = ${p2(M.pABC)}.</i></div>
    <div class="w-box">
      <div class="w-row" style="justify-content:center;margin-bottom:8px">
        <span class="w-seg" id="m4seg">${MODES.map((x) => `<button data-m="${x.id}" class="${x.id === hiMode ? 'on' : ''}">${x.lbl}</button>`).join('')}</span>
      </div>
      <svg class="ie-svg" id="svg4" viewBox="0 0 420 290" role="img" aria-label="Soru 5 bölge vurgusu"></svg>
      <p class="w-note" id="desc4" style="text-align:center;margin:6px 0 0"></p>
    </div>
    <div class="w-callout"><b>Sınavda en çok puan götüren nokta (S5c):</b> “Tam olarak iki” = <code>P(AB) + P(AC) + P(BC) − <b>3</b>P(ABC)</code>. Neden <b>3</b>? Çünkü AB, AC ve BC'nin her biri merkez ABC'yi 1'er kez içerir (toplam 3 kez) — oysa “tam iki”de merkez <b>0 kez</b> sayılmalı!</div>
    ${qslots(5)}<div id="done4"></div>`;

    const draw = () => {
      const cur = MODES.find((x) => x.id === hiMode);
      const set = new Set(cur.mask);
      let g = `<rect class="ie-frame" x="10" y="10" width="400" height="270" rx="12" style="fill:${set.has(0) ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        g += `<path class="ie-reg" style="cursor:default" d="${V3.paths[m]}" fill="${set.has(m) ? 'var(--good-soft)' : 'var(--card)'}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${set.has(m) ? 'var(--good)' : 'var(--muted)'}">${p2(M.atoms[m])}</text>`;
      }
      $(el, '#svg4').innerHTML = g;
      $(el, '#desc4').innerHTML = `Vurgulu bölgelerin toplamı: ${cur.desc}`;
    };
    $(el, '#m4seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      hiMode = b.dataset.m;
      $(el, '#m4seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    const s2 = r2(M.pAB + M.pAC + M.pBC);
    chain(el, [
      { label: '(a) En az biri: P(A ∪ B ∪ C) =', ans: p2(M.union), show: p2(M.union),
        sol: `${p2(M.pA)} + ${p2(M.pB)} + ${p2(M.pC)} − ${p2(M.pAB)} − ${p2(M.pAC)} − ${p2(M.pBC)} + ${p2(M.pABC)} = ${p2(M.union)}`,
        ok: `P(A ∪ B ∪ C) = <b>${p2(M.union)}</b>.`,
        traps: [
          [(u) => eqF(u, r2(M.union - M.pABC)), `+ P(ABC) = +${p2(M.pABC)} terimini eklemeyi unuttun!`],
          [(u) => eqF(u, r2(M.union - 2 * M.pABC)), `P(ABC) çıkarılmaz, <b>eklenir</b> (+${p2(M.pABC)}).`],
        ] },
      { label: '(b) Hiçbiri: P(Aᶜ ∩ Bᶜ ∩ Cᶜ) =', ans: p2(M.none), show: p2(M.none),
        sol: `1 − P(A∪B∪C) = 1 − ${p2(M.union)} = ${p2(M.none)}`, ok: `1 − ${p2(M.union)} = <b>${p2(M.none)}</b>.` },
      { label: '(c-1) Ara adım — Tam olarak iki olayın olasılığı =', ans: p2(M.exact2), show: p2(M.exact2),
        sol: `P(AB)+P(AC)+P(BC) − 3P(ABC) = ${p2(s2)} − ${p2(3 * M.pABC)} = ${p2(M.exact2)}`, ok: `<b>${p2(M.exact2)}</b> (merkez 3 kez çıkarıldı!).`,
        traps: [
          [(u) => eqF(u, r2(s2 - M.pABC)), `1·P(ABC) değil <b>3·P(ABC)</b> çıkarılır!`],
          [(u) => eqF(u, r2(s2 - 2 * M.pABC)), `2·P(ABC) çıkarırsan “en az iki” (${p2(M.atLeast2)}) çıkar; “tam iki” için <b>3·P(ABC)</b> çıkar!`],
          [(u) => eqF(u, s2), `P(AB)+P(AC)+P(BC) merkez ABC'yi 3 kez sayar; 3·${p2(M.pABC)} çıkar.`],
        ] },
      { label: '(c-2) Tam olarak bir olayın olasılığı =', ans: p2(M.exact1), show: p2(M.exact1),
        sol: `P(A∪B∪C) − P(tam 2) − P(ABC) = ${p2(M.union)} − ${p2(M.exact2)} − ${p2(M.pABC)} = ${p2(M.exact1)}`, ok: `<b>${p2(M.exact1)}</b> (= ${p2(M.onlyA)} + ${p2(M.onlyB)} + ${p2(M.onlyC)}).`,
        traps: [
          [(u) => eqF(u, r2(M.union - M.exact2)), `P(ABC) = ${p2(M.pABC)}'i de düşmeyi unutma: P(tam 1) = P(∪) − P(tam 2) − P(tam 3).`],
        ] },
      { label: '(d) B ve C gerçekleşir ama A gerçekleşmez: P(B ∩ C ∩ Aᶜ) =', ans: p2(M.onlyBC), show: p2(M.onlyBC),
        sol: `P(B∩C) − P(A∩B∩C) = ${p2(M.pBC)} − ${p2(M.pABC)} = ${p2(M.onlyBC)} > 0 (iddia doğru!)`, ok: `<b>${p2(M.onlyBC)}</b> &gt; 0 ⇒ B ve C, A olmadan gerçekleşebilir!` },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>Soru 5 tam puan!</b> (a) ${p2(M.union)} · (b) ${p2(M.none)} · (c) tam 2 = ${p2(M.exact2)}, tam 1 = ${p2(M.exact1)} · (d) ${p2(M.onlyBC)}.</div>`;
    });
  }

  /* ---------------- 5 · Sayma Versiyonu (1. Vize Soru 1a + 1d özeti) */
  function s5(el, sc) {
    const K0 = sc.comm;
    const M1D = sc.m1d;

    el.innerHTML = `${kick(sc.def ? 'Sayma versiyonu · 1. Vize Soru 1a (birebir)' : 'Sayma versiyonu · 1. Vize S1a kalıbı')}<h2>“En az bir X ve en az bir Y” = Tümleyen + Inclusion–Exclusion</h2>
    <p>Olasılık formülü sayma için de birebir aynıdır: <b>|(E₀ ∪ D₀)ᶜ| = |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|)</b>.</p>
    <div class="w-quote"><i>Toplam <b>${K0.N}</b> kişilik ${K0.groupName}: <b>${K0.nA}</b> ${K0.roleA}, <b>${K0.nB}</b> ${K0.roleB}, <b>${K0.nC}</b> ${K0.roleC}. İçlerinden <b>${K0.k} kişilik</b> bir alt komite seçilecek. Alt komitede <b>en az bir ${K0.roleA} VE en az bir ${K0.roleB}</b> olmalı. Kaç farklı alt komite kurulabilir?</i></div>
    <div class="w-box">
      <div class="ie-roster">
        ${Array.from({ length: K0.nA }, (_, i) => `<span class="ie-person a">${K0.roleA} ${i + 1}</span>`).join('')}
        ${Array.from({ length: K0.nB }, (_, i) => `<span class="ie-person b">${K0.roleB} ${i + 1}</span>`).join('')}
        ${Array.from({ length: K0.nC }, (_, i) => `<span class="ie-person c">${K0.roleC} ${i + 1}</span>`).join('')}
      </div>
      <svg class="ie-svg" id="svg5" viewBox="0 0 400 215" role="img" aria-label="Sayma için 2 küme Venn diyagramı"></svg>
      <p class="w-note" style="text-align:center;margin:4px 0 0"><b>E₀</b>: hiç ${K0.roleA} yok (${K0.nB + K0.nC} kişiden seç) · <b>D₀</b>: hiç ${K0.roleB} yok (${K0.nA + K0.nC} kişiden seç) · <b style="color:var(--good)">Dış bölge</b>: geçerli komiteler!</p>
    </div>
    ${qslots(5)}<div id="done5"></div>
    <details style="margin-top:12px"><summary>Aynı kalıp 1. Vize Soru 1d’de nasıl soruldu? (12 film, 3 gün · cevap 27,300)</summary>
      <p>12 film (5 Avrupa, 4 Asya, 3 Amerika), Gün 1–2–3'e 4'er film atanıyor; kısıt: <b>Gün 1'de en az 1 Avrupa ve en az 1 Asya</b>.
      Gün 1 için: tüm seçimler C(12,4) = ${fmt(M1D.day1All)}; Avrupa yok C(7,4) = ${fmt(M1D.day1NoE)}; Asya yok C(8,4) = ${fmt(M1D.day1NoA)}; ikisi de yok C(3,4) = ${fmt(M1D.day1NoEA)}.
      Geçerli Gün 1: ${fmt(M1D.day1All)} − (${fmt(M1D.day1NoE)} + ${fmt(M1D.day1NoA)} − 0) = <b>${fmt(M1D.day1Valid)}</b>. Kalan 8 film Gün 2 ve 3'e C(8,4)·C(4,4) = ${fmt(M1D.rest)} şekilde dağılır ⇒ ${fmt(M1D.day1Valid)} × ${fmt(M1D.rest)} = <b>${fmt(M1D.total)}</b>!</p>
    </details>`;

    const rev = { tot: false, noA: false, noB: false, noAB: false, val: false };
    const drawV5 = () => {
      let g = `<rect class="ie-frame" x="10" y="10" width="380" height="195" rx="10" style="fill:${rev.val ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      g += `<text x="20" y="28" class="ie-sub" style="font-size:11.5px">|S| = ${rev.tot ? fmt(K0.total) : '?'}</text>`;
      g += `<path class="ie-reg" style="cursor:default" d="${V2.paths[2]}" fill="${rev.noA ? 'var(--bad-soft)' : 'var(--card)'}"/>`;
      g += `<path class="ie-reg" style="cursor:default" d="${V2.paths[3]}" fill="${rev.noAB ? 'var(--warn-soft)' : 'var(--card)'}"/>`;
      g += `<path class="ie-reg" style="cursor:default" d="${V2.paths[1]}" fill="${rev.noB ? 'var(--bad-soft)' : 'var(--card)'}"/>`;
      g += `<circle class="ie-circ" cx="${V2.E.x}" cy="${V2.E.y}" r="${V2.R}"/><circle class="ie-circ" cx="${V2.F.x}" cy="${V2.F.y}" r="${V2.R}"/>`;
      g += `<text class="ie-setlbl" x="96" y="42">E₀</text><text class="ie-setlbl" x="292" y="42">D₀</text>`;
      const onlyNoA = K0.noA - K0.noAB, onlyNoB = K0.noB - K0.noAB;
      g += `<text class="ie-badge" x="${V2.labels[2].x}" y="${V2.labels[2].y + 4}" text-anchor="middle">${rev.noA && rev.noAB ? fmt(onlyNoA) : rev.noA ? fmt(K0.noA) : '?'}</text>`;
      g += `<text class="ie-badge" x="${V2.labels[3].x}" y="${V2.labels[3].y + 4}" text-anchor="middle">${rev.noAB ? fmt(K0.noAB) : '?'}</text>`;
      g += `<text class="ie-badge" x="${V2.labels[1].x}" y="${V2.labels[1].y + 4}" text-anchor="middle">${rev.noB && rev.noAB ? fmt(onlyNoB) : rev.noB ? fmt(K0.noB) : '?'}</text>`;
      g += `<text class="ie-badge" x="348" y="192" text-anchor="middle" style="fill:var(--good)">${rev.val ? fmt(K0.valid) : '?'}</text>`;
      $(el, '#svg5').innerHTML = g;
    };
    drawV5();

    chain(el, [
      { label: `① Kısıtsız toplam alt komite |S| = C(${K0.N}, ${K0.k}) =`, int: true, ans: K0.total, show: fmt(K0.total),
        sol: `C(${K0.N}, ${K0.k}) = ${fmt(K0.total)}`, ok: `C(${K0.N}, ${K0.k}) = <b>${fmt(K0.total)}</b>.`,
        after: () => { rev.tot = true; drawV5(); } },
      { label: `② Hiç ${K0.roleA} olmayanlar |E₀| = C(${K0.nB + K0.nC}, ${K0.k}) =`, int: true, ans: K0.noA, show: fmt(K0.noA),
        sol: `C(${K0.nB + K0.nC}, ${K0.k}) = ${fmt(K0.noA)}`, ok: `|E₀| = <b>${fmt(K0.noA)}</b>.`,
        after: () => { rev.noA = true; drawV5(); } },
      { label: `③ Hiç ${K0.roleB} olmayanlar |D₀| = C(${K0.nA + K0.nC}, ${K0.k}) =`, int: true, ans: K0.noB, show: fmt(K0.noB),
        sol: `C(${K0.nA + K0.nC}, ${K0.k}) = ${fmt(K0.noB)}`, ok: `|D₀| = <b>${fmt(K0.noB)}</b>.`,
        after: () => { rev.noB = true; drawV5(); } },
      { label: `④ İkisi de olmayanlar |E₀ ∩ D₀| = C(${K0.nC}, ${K0.k}) =`, int: true, ans: K0.noAB, show: fmt(K0.noAB),
        sol: `C(${K0.nC}, ${K0.k}) = ${fmt(K0.noAB)}${K0.noAB === 0n ? ` (${K0.nC} kişiden ${K0.k} seçilemez!)` : ''}`, ok: `|E₀ ∩ D₀| = <b>${fmt(K0.noAB)}</b>.`,
        after: () => { rev.noAB = true; drawV5(); } },
      { label: `⑤ Geçerli alt komite sayısı |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|) =`, int: true, ans: K0.valid, show: fmt(K0.valid),
        sol: `${fmt(K0.total)} − (${fmt(K0.noA)} + ${fmt(K0.noB)} − ${fmt(K0.noAB)}) = ${fmt(K0.total)} − ${fmt(K0.bad)} = ${fmt(K0.valid)}`,
        ok: `<b>${fmt(K0.valid)}</b> geçerli alt komite!`,
        traps: [
          [(u) => eqF(u, K0.bad), `Bu geçersiz komite sayısı (|E₀ ∪ D₀| = ${fmt(K0.bad)}). Toplam |S| = ${fmt(K0.total)}'ten çıkar!`],
          [(u) => K0.noAB > 0n && eqF(u, K0.total - K0.noA - K0.noB), `|E₀ ∩ D₀| = ${fmt(K0.noAB)} iki kez çıkarıldı — inclusion–exclusion ile geri ekle!`],
        ],
        after: () => { rev.val = true; drawV5(); } },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Soru 1a tamam!</b> ${fmt(K0.total)} − (${fmt(K0.noA)} + ${fmt(K0.noB)} − ${fmt(K0.noAB)}) = <b>${fmt(K0.valid)}</b>.</div>`;
    });
  }

  /* ---------------- 6 · Genel n Olay, Union Bound ve Bonferroni */
  function s6(el, sc) {
    const B = sc.bonf;
    let pE = B.pE, pF = B.pF;

    el.innerHTML = `${kick('Genelleme ve Sınırlar · H2 s.74–76, H3 s.29')}<h2>Genel n olay, Union Bound ve Bonferroni</h2>
    <p>Formülün parçalarına dokun:</p>
    <div class="w-box">
      <div class="w-formula" style="font-size:17px">
        P(E₁ ∪ … ∪ Eₙ) =
        <span class="w-part w-conf" data-p="s1">Σ P(Eᵢ)</span>
        <span class="w-part w-acc" data-p="s2">− Σ P(EᵢEⱼ)</span>
        <span class="w-part w-var" data-p="sr">+ … + (−1)<sup>r+1</sup> Σ<sub>C(n,r)</sub> P(E<sub>i₁</sub>…E<sub>iᵣ</sub>)</span>
      </div>
      <div class="w-cards">
        <div class="w-card" data-p="s1" style="--c:var(--c-conf)"><div class="w-conf">Union Bound (Boole)</div><p class="w-note">İlk toplam her zaman üst sınırdır: <b>P(∪Eᵢ) ≤ Σ P(Eᵢ)</b>. Balık örneği (H2 s.76): P(toplam &gt; 100) ≤ 10 × 0.01 = 0.10.</p></div>
        <div class="w-card" data-p="s2" style="--c:var(--c-acc)"><div class="w-acc">İkili düzeltme</div><p class="w-note">İki terimle kesersen alt sınır elde edersin: P(∪Eᵢ) ≥ ΣP(Eᵢ) − ΣP(EᵢEⱼ).</p></div>
        <div class="w-card" data-p="sr" style="--c:var(--c-var)"><div class="w-var">Dönüşümlü işaret</div><p class="w-note">Tek r'lerde +, çift r'lerde −; r'li toplamda tam <b>C(n, r)</b> terim vardır.</p></div>
      </div>
    </div>
    <h3>Bonferroni eşitsizliği: P(EF) ≥ P(E) + P(F) − 1 <span class="w-note">(H3 s.29)</span></h3>
    <p>Örnek uzayın uzunluğu <b>1</b>. İki çubuğu (E soldan, F sağdan) <code>[0, 1]</code> içine yerleştirdiğinde toplam uzunlukları 1'i aşıyorsa <b>zorunlu olarak örtüşürler</b>! Kaydırıcılarla dene:</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>P(E) = <b class="w-conf" id="v6e">${p2(pE)}</b><input type="range" id="r6e" min="0.10" max="0.95" step="0.05" value="${p2(pE)}" aria-label="P(E)"></div>
        <div>P(F) = <b class="w-var" id="v6f">${p2(pF)}</b><input type="range" id="r6f" min="0.10" max="0.95" step="0.05" value="${p2(pF)}" aria-label="P(F)"></div>
      </div>
      <svg class="w-chart" id="svgBonf" viewBox="0 0 600 115" role="img" aria-label="Bonferroni örtüşme çubuğu"></svg>
      <p id="resBonf" style="text-align:center;margin:6px 0 0"></p>
    </div>
    <div id="wq1"></div>`;

    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));

    const drawBonf = () => {
      $(el, '#v6e').textContent = p2(pE);
      $(el, '#v6f').textContent = p2(pF);
      const lb = Math.max(0, r2(pE + pF - 1));
      const ub = Math.min(pE, pF);
      const L = 30, W = 540;
      const X = (v) => L + v * W;
      let g = `<rect x="${L}" y="18" width="${W}" height="64" rx="6" fill="var(--bg)" stroke="var(--line)"/>`;
      // E soldan: [0, pE]
      g += `<rect x="${X(0)}" y="22" width="${pE * W}" height="24" rx="4" fill="var(--c-conf)" opacity=".35" stroke="var(--c-conf)"/>`;
      g += `<text x="${X(pE / 2)}" y="38" text-anchor="middle" style="fill:var(--ink);font-weight:700">E (${p2(pE)})</text>`;
      // F sağdan: [1 - pF, 1] -> en az örtüşme konfigürasyonu!
      g += `<rect x="${X(1 - pF)}" y="54" width="${pF * W}" height="24" rx="4" fill="var(--c-var)" opacity=".35" stroke="var(--c-var)"/>`;
      g += `<text x="${X(1 - pF / 2)}" y="70" text-anchor="middle" style="fill:var(--ink);font-weight:700">F (${p2(pF)})</text>`;
      if (lb > 0) {
        g += `<rect x="${X(1 - pF)}" y="18" width="${lb * W}" height="64" fill="var(--c-acc)" opacity=".22" stroke="var(--c-acc)" stroke-dasharray="4 3"/>`;
        g += `<text x="${X(1 - pF + lb / 2)}" y="102" text-anchor="middle" style="fill:var(--c-acc);font-weight:700">Zorunlu örtüşme ≥ ${p2(lb)}</text>`;
      } else {
        g += `<text x="${L + W / 2}" y="102" text-anchor="middle">P(E) + P(F) ≤ 1 → ayrık olabilirler (alt sınır 0)</text>`;
      }
      g += `<text x="${L}" y="12">0</text><text x="${L + W}" y="12" text-anchor="end">1 (örnek uzay S)</text>`;
      $(el, '#svgBonf').innerHTML = g;
      $(el, '#resBonf').innerHTML = `Kesin aralık: <b>${p2(lb)} ≤ P(EF) ≤ ${p2(ub)}</b>`;
    };
    $(el, '#r6e').oninput = () => { pE = +$(el, '#r6e').value; drawBonf(); };
    $(el, '#r6f').oninput = () => { pF = +$(el, '#r6f').value; drawBonf(); };
    drawBonf();

    mountQ($(el, '#wq1'), {
      label: `Kontrol ${sc.def ? '(H3 s.29)' : ''}: P(E) = ${p2(B.pE)} ve P(F) = ${p2(B.pF)} ise Bonferroni eşitsizliğiyle P(EF) en az kaç olabilir?`,
      ans: p2(B.lb), show: p2(B.lb),
      sol: `P(EF) ≥ P(E) + P(F) − 1 = ${p2(B.pE)} + ${p2(B.pF)} − 1 = ${p2(B.lb)}`,
      ok: `P(EF) ≥ ${p2(B.pE)} + ${p2(B.pF)} − 1 = <b>${p2(B.lb)}</b>!`,
      traps: [
        [(u) => eqF(u, r2(B.pE * B.pF)), `Bu bağımsız olay varsayımı (${p2(B.pE)}×${p2(B.pF)}). Bağımsızlık verilmedi; P(E)+P(F)−1 kullan.`],
        [(u) => eqF(u, Math.min(B.pE, B.pF)), `Bu kesişimin <b>üst</b> sınırı; alt sınır P(E) + P(F) − 1'dir.`],
      ],
    });
  }

  /* ---------------- 7 · 3-Küme Venn Laboratuvarı */
  function s7(el) {
    let w = [20, 10, 10, 10, 25, 5, 15, 5]; // ağırlıklar (normalize edilip toplam 100 yapılır ya da tam 100)
    let focus = 'union';
    const EVENTS = [
      { id: 'union', name: 'En az biri (A∪B∪C)', mask: [1, 2, 3, 4, 5, 6, 7], form: 'P(A)+P(B)+P(C)−P(AB)−P(AC)−P(BC)+P(ABC)' },
      { id: 'none', name: 'Hiçbiri (AᶜBᶜCᶜ)', mask: [0], form: '1 − P(A∪B∪C)' },
      { id: 'ex1', name: 'Tam olarak biri', mask: [1, 2, 4], form: 'P(A∪B∪C) − P(tam 2) − P(ABC)' },
      { id: 'ex2', name: 'Tam olarak ikisi', mask: [3, 5, 6], form: 'P(AB) + P(AC) + P(BC) − 3P(ABC)' },
      { id: 'ge2', name: 'En az ikisi', mask: [3, 5, 6, 7], form: 'P(AB) + P(AC) + P(BC) − 2P(ABC)' },
      { id: 'bcna', name: 'B∩C∩Aᶜ', mask: [3], form: 'P(BC) − P(ABC)' },
      { id: 'onlyA', name: 'Yalnız A', mask: [4], form: 'P(A) − P(AB) − P(AC) + P(ABC)' },
    ];

    el.innerHTML = `${kick('Laboratuvar')}<h2>Kendi 3-küme modelini kur, olayları canlı gör</h2>
    <p>Aşağıdaki 8 ayrık bölgeye yüzdelik ağırlık ver (ya da hazır örnek seç); tüm bileşik olasılıklar anında hesaplansın ve seçtiğin olay Venn'de parlasın.</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:8px">
        <button class="btn ghost sm" data-pr="s5">1. Vize S5</button>
        <button class="btn ghost sm" data-pr="lang">Dil sınıfları (Ex.5)</button>
        <button class="btn ghost sm" data-pr="disj">Ayrık kümeler</button>
        <button class="btn ghost sm" data-pr="nest">İç içe (C⊂B⊂A)</button>
        <button class="btn ghost sm" data-pr="rand">🎲 Rastgele</button>
      </div>
      <div class="w-row" style="justify-content:center;margin-bottom:8px">
        <span class="w-seg" id="ev7seg">${EVENTS.map((e) => `<button data-e="${e.id}" class="${e.id === focus ? 'on' : ''}">${e.name}</button>`).join('')}</span>
      </div>
      <svg class="ie-svg" id="svg7" viewBox="0 0 420 290" role="img" aria-label="Venn laboratuvarı"></svg>
      <div class="ie-eq" id="out7"></div>
      <div class="ie-grid4" id="cards7" style="margin:10px 0"></div>
      <details><summary>8 atomik bölgenin ağırlıklarını değiştir</summary>
        <div class="w-grid2" id="sl7" style="margin-top:8px"></div>
      </details>
    </div>`;

    const buildSliders = () => {
      $(el, '#sl7').innerHTML = REG3_META.map((r) => `
        <div>${r.name}: <b id="vw7_${r.m}">${w[r.m]}</b>
        <input type="range" id="rw7_${r.m}" min="0" max="40" step="1" value="${w[r.m]}" aria-label="${r.name}"></div>`).join('');
      for (let m = 0; m < 8; m++) {
        $(el, `#rw7_${m}`).oninput = (ev) => {
          w[m] = +ev.target.value;
          $(el, `#vw7_${m}`).textContent = w[m];
          draw();
        };
      }
    };

    const draw = () => {
      const tot = w.reduce((a, b) => a + b, 0) || 1;
      const p = w.map((v) => v / tot);
      const ev = EVENTS.find((e) => e.id === focus);
      const set = new Set(ev.mask);
      const evProb = ev.mask.reduce((s, m) => s + p[m], 0);

      let g = `<rect class="ie-frame" x="10" y="10" width="400" height="270" rx="12" style="fill:${set.has(0) ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        g += `<path class="ie-reg" style="cursor:default" d="${V3.paths[m]}" fill="${set.has(m) ? 'var(--good-soft)' : 'var(--card)'}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${set.has(m) ? 'var(--good)' : 'var(--muted)'}">${p[m].toFixed(2)}</text>`;
      }
      $(el, '#svg7').innerHTML = g;
      $(el, '#out7').innerHTML = `<b>${ev.name}</b> = ${ev.form} = <b style="color:var(--good)">${evProb.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}</b>`;

      const pA = p[4] + p[5] + p[6] + p[7], pB = p[2] + p[3] + p[6] + p[7], pC = p[1] + p[3] + p[5] + p[7];
      const pAB = p[6] + p[7], pAC = p[5] + p[7], pBC = p[3] + p[7], pABC = p[7];
      $(el, '#cards7').innerHTML = [
        ['P(A)', pA], ['P(B)', pB], ['P(C)', pC], ['P(ABC)', pABC],
        ['P(AB)', pAB], ['P(AC)', pAC], ['P(BC)', pBC], ['P(A∪B∪C)', 1 - p[0]],
      ].map(([k, v]) => `<div class="ie-mini"><span class="w-note">${k}</span><br><b>${v.toFixed(2)}</b></div>`).join('');
    };

    $(el, '#ev7seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      focus = b.dataset.e;
      $(el, '#ev7seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    el.querySelectorAll('[data-pr]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.pr;
      if (k === 's5') w = [20, 10, 10, 10, 25, 5, 15, 5];
      // Ex. 5 Dil sınıfları (H2 s.100): 100 öğrenci -> [none=50, G=8, F=10, FG=4, S=14, SG=2, SF=10, SFG=2]
      if (k === 'lang') w = [50, 8, 10, 4, 14, 2, 10, 2];
      if (k === 'disj') w = [25, 20, 25, 0, 30, 0, 0, 0];
      if (k === 'nest') w = [30, 0, 0, 0, 25, 0, 25, 20];
      if (k === 'rand') w = gen3(PT.rng(PT.newSeed())).atomsPct.slice();
      buildSliders(); draw();
    }));
    buildSliders(); draw();
  }

  /* ---------------- 8 · Özet + Tuzak Quiz'i */
  function s8(el, sc) {
    el.innerHTML = `${kick('Özet ve Tuzak Quiz’i')}<h2>Sınavda 5 altın kural</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Birleşim = “En az biri”:</b> 3 kümede P(A∪B∪C) = (+ tekler) − (ikililer) + (üçlü).</li>
      <li><b>Hiçbiri = Tümleyen:</b> P(Aᶜ∩Bᶜ∩Cᶜ) = 1 − P(A∪B∪C). Asla 1 − P(A) − P(B) − P(C) yazma!</li>
      <li><b>İçten dışa Venn:</b> Önce P(ABC)'yi ortaya yaz, sonra ikili yapraklardan P(ABC) düş, sonra teklerden içtekileri düş.</li>
      <li><b>Tam 2 için −3·P(ABC):</b> P(tam 2) = P(AB) + P(AC) + P(BC) − 3P(ABC); P(tam 1) = P(A∪B∪C) − P(tam 2) − P(ABC).</li>
      <li><b>Sayma sorusunda “en az 1 X ve en az 1 Y”:</b> De Morgan'la tümleyen = “X yok <b>veya</b> Y yok” ⇒ |S| − (|E₀| + |D₀| − |E₀∩D₀|).</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score8" class="w-note">0 / ${sc.quiz.length} cevaplandı</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/incl-excl">🧮 Daha fazla pratik: Inclusion–exclusion alıştırması</a>
      <a class="btn ghost" href="#/t/2.2/kavram">✅ 2.2 kavram testi</a>
    </div>
    <p class="w-note">Kaynak: END252E Week 2 s.65–76; Week 3 s.29–30; 1. Vize 2026 Güz Soru 1a, 1d ve Soru 5a–d.</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score8').innerHTML = ans < N
        ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}`
        : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · hazırsın 🎯' : ' · kırmızı olanlara bir daha bak'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8];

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
    topic: '2.2',
    title: 'Adım adım: inclusion–exclusion ve Venn diyagramları',
    steps: STEPS.map((s) => s.t),
    scenario, mount,
    _: { fromAtomsPct, from2Pct, solveCommittee, solveMidterm1d, venn2Counts, venn3Counts, V2, V3, DEF_2, DEF_3, DEF_COMM, DEF_BONF },
  });
})();
