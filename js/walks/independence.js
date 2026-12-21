/* Adım adım interaktif anlatım — 3.8 Bağımsız Olaylar (Independent Events)
   Kaynak: H5 s.24–56; H6 s.1–24.
   PT.registerWalk({ topic: '3.8', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = ders notu örnekleri (52 kart As & Maça, 2 zar E/F/G karşı örneği H5 s.27, paralel sistem H5 s.41–42,
            en az 1 başarı H5 s.32–35, 5 önce 7 = 2/5 H5 s.43–45, Problem of Points, Gambler's Ruin A=5 B=10 H5 s.56);
   başka seed = PT.rng(seed) ile yeni temiz sayılar.
   Saf kısım (scenario, hesaplayıcılar) Node'da test edilir: tests/walk-independence.test.js. DOM yalnız mount() içinde. */
(function () {
  'use strict';
  const PT = window.PT;
  const Frac = PT.Frac;
  const C = PT.comb;
  const F = (a, b) => (b === undefined ? PT.F(a) : new Frac(a, b));
  const ZERO = F(0), ONE = F(1);

  // ------------------------------------------------------------------ saf matematik yardımcıları
  function powF(f, k) {
    f = F(f);
    if (k === 0) return ONE;
    const kb = BigInt(k);
    return new Frac(f.n ** kb, f.d ** kb);
  }
  function pf(x) {
    x = F(x);
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const f4 = (x) => F(x).dec(4);
  const f3 = (x) => Number(x).toFixed(3);
  const f2 = (x) => Number(x).toFixed(2);
  const DICE_WAYS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };

  function sysRel(topo, ps) {
    const fs = ps.map((p) => F(p));
    if (topo === 'parallel') return ONE.sub(fs.reduce((a, p) => a.mul(ONE.sub(p)), ONE));
    if (topo === 'series') return fs.reduce((a, p) => a.mul(p), ONE);
    // par-of-ser: (B1 — B2) || B3
    const top = fs[0].mul(fs[1]);
    return ONE.sub(ONE.sub(top).mul(ONE.sub(fs[2])));
  }
  function pointsProb(n, m, p) {
    p = F(p);
    const q = ONE.sub(p), tot = m + n - 1;
    let s = ZERO;
    for (let k = n; k <= tot; k++) s = s.add(F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)));
    return s;
  }
  function gamblerProb(i, N, p) {
    p = F(p);
    if (p.eq(F(1, 2))) return F(i, N);
    const r = ONE.sub(p).div(p);
    return ONE.sub(powF(r, i)).div(ONE.sub(powF(r, N)));
  }

  // Çoktan seçmeli kurucu: şıkları r ile karıştırır, why haritasını yeni indekse taşır
  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ senaryo parçaları (saf, DOM yok)
  function makeDefQ(r, def) {
    const pE = def ? F('0.4') : F(r.pick(['0.2', '0.3', '0.4', '0.5', '0.6']));
    const pF = def ? F('0.5') : F(r.pick(['0.2', '0.3', '0.4', '0.5', '0.6']));
    const pEF = pE.mul(pF);
    const pEFc = pE.mul(ONE.sub(pF));
    const pUnion = pE.add(pF).sub(pEF);
    const wrongAdd = pE.add(pF);
    const q = `E ve F bağımsız olaylar, P(E) = ${pf(pE)} ve P(F) = ${pf(pF)}. P(EF<sup>c</sup>) kaçtır?`;
    const cands = [
      { v: pf(pEFc), why: null },
      { v: pf(pEF), why: `Bu P(EF) = P(E)P(F). Sorulan P(EF<sup>c</sup>) = P(E)(1 − P(F)) = ${pf(pE)}·${pf(ONE.sub(pF))} = ${pf(pEFc)}.` },
      { v: pf(pUnion), why: `Bu P(E ∪ F) = P(E) + P(F) − P(EF).` },
      { v: pf(ONE.sub(pF)), why: `Bu yalnızca P(F<sup>c</sup>). Prop. 4.1 ile P(E) ile çarpmalısın.` },
    ];
    // Tekrar eden değer varsa alternatife çevir
    const seen = new Set([cands[0].v]);
    const alts = [pf(ONE.sub(pE)), pf(pE), pf(ONE.sub(pEF)), pf(wrongAdd.gt(ONE) ? ONE.sub(pE).mul(ONE.sub(pF)) : wrongAdd)];
    for (let i = 1; i < cands.length; i++) {
      if (seen.has(cands[i].v)) {
        const alt = alts.find((a) => !seen.has(a));
        cands[i] = { v: alt, why: `Doğrusu Prop. 4.1 ile P(EF<sup>c</sup>) = P(E)(1 − P(F)) = ${pf(pEFc)}.` };
      }
      seen.add(cands[i].v);
    }
    const why = {};
    cands.slice(1).forEach((c, i) => { why[i + 1] = c.why; });
    return mcq(r, q, cands.map((c) => c.v), 0,
      `Prop. 4.1 (H5 s.26): E ve F bağımsızsa E ve F<sup>c</sup> de bağımsızdır ⇒ P(EF<sup>c</sup>) = ${pf(pE)} × ${pf(ONE.sub(pF))} = ${pf(pEFc)}.`, why, { optw: 130 });
  }

  function makeTableCheck(r, def) {
    if (def) {
      // 52 iskambil kartı 2×2 tablosu: As (E) vs Maça (F) — H5 s.25
      const a = 1, b = 3, c = 12, d = 36, N = 52;
      const pE = F(4, 52), pF = F(13, 52), pEF = F(1, 52), prod = pE.mul(pF);
      return {
        label: '52 iskambil kartı (H5 s.25): E = As, F = Maça',
        rowLbl: ['As (E)', 'As değil (E<sup>c</sup>)'], colLbl: ['Maça (F)', 'Maça değil (F<sup>c</sup>)'],
        a, b, c, d, N, pE, pF, pEF, prod, indep: true,
        q: mcq(r, '52 kartta As (E) ve Maça (F) olayları hakkında hangisi doğrudur?',
          ['Bağımsızdırlar: P(EF) = 1/52 = (4/52)(13/52) = P(E)P(F)', 'Bağımlıdırlar çünkü Maça Ası ikisinde de var', 'Ayrıktırlar çünkü renk ve değer farklı özelliklerdir', 'P(E|F) = 1/4 ≠ 1/13 olduğundan bağımlıdırlar'],
          0, 'P(EF) = 1/52 = (1/13)(1/4) = P(E)P(F). Ortak eleman (Maça Ası) olması bağımsızlıkla çelişmez — tam tersine şarttır!',
          { 1: 'Ortak eleman olmasa (ayrık olsalar) bağımlı olurlardı! Bağımsızlık için P(EF) = P(E)P(F) > 0 gerekir.', 2: 'Maça Ası iki olayda da var, ayrık değiller.', 3: '13 Maça içinde 1 As vardır ⇒ P(E|F) = 1/13 = P(E).' })
      };
    }
    const wantIndep = r.chance(0.5);
    let a, b, c, d, N;
    for (let t = 0; t < 300; t++) {
      const r1 = r.int(1, 4), r2 = r.int(1, 4), c1 = r.int(1, 4), c2 = r.int(1, 4), k = r.pick([2, 3, 4, 5]);
      if (wantIndep) {
        a = r1 * c1 * k; b = r1 * c2 * k; c = r2 * c1 * k; d = r2 * c2 * k; N = a + b + c + d;
        if (N >= 40 && N <= 200) break;
      } else {
        const dl = r.pick([-1, 1]) * r.int(2, 5) * k;
        a = r1 * c1 * k + dl; b = r1 * c2 * k - dl; c = r2 * c1 * k - dl; d = r2 * c2 * k + dl; N = a + b + c + d;
        if (a > 0 && b > 0 && c > 0 && d > 0 && N >= 40 && N <= 200) {
          const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N);
          if (pEF.sub(pE.mul(pF)).abs().ge(F('0.03'))) break;
        }
      }
    }
    const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N), prod = pE.mul(pF), indep = pEF.eq(prod);
    return {
      label: `Üretim kontrol tablosu (N = ${N}): E = Gündüz, F = Sağlam`,
      rowLbl: ['Gündüz (E)', 'Gece (E<sup>c</sup>)'], colLbl: ['Sağlam (F)', 'Kusurlu (F<sup>c</sup>)'],
      a, b, c, d, N, pE, pF, pEF, prod, indep,
      q: mcq(r, 'Tablodaki E ve F olayları bağımsız mıdır?',
        [
          indep ? `Evet, bağımsız: P(EF) = ${pEF.html()} = P(E)P(F)` : `Hayır, bağımlı: P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()}`,
          indep ? 'Hayır, bağımlı: kesişim boş değil' : `Evet, bağımsız: her hücre pozitif`,
          'Ayrık oldukları için bağımsızdırlar',
          'Tablo tek başına bağımsızlığı göstermez',
        ], 0,
        indep ? `P(EF) = ${pEF.html()} = (${pE.html()})(${pF.html()}) = P(E)P(F) ⇒ bağımsız.` : `P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()} ⇒ bağımlı.`,
        { 1: 'Kesişimin boş olmaması bağımlılık değil, bağımsızlığın ön şartıdır (P > 0 iken).', 2: `a = ${a} > 0 olduğundan ayrık değiller; ayrıca ayrık pozitif olaylar bağımlıdır.`, 3: '2×2 tablo P(E), P(F) ve P(EF)\'nin tamamını verir.' })
    };
  }

  function makeTriple(r, def) {
    const a = def ? 4 : r.int(1, 6), b = 7 - a;
    return {
      a, b,
      q: mcq(r, `İki zarda E = {toplam 7}, F = {1. zar ${a}}, G = {2. zar ${b}} için P(E | FG) ve üçlü bağımsızlık durumu nedir?`,
        [
          'P(E | FG) = 1 ≠ 1/6; ikili bağımsız ama üçlü bağımsız değil',
          'P(E | FG) = 1/6 = P(E); üçlü bağımsız',
          'P(E | FG) = 1/36; ne ikili ne üçlü bağımsız',
          'P(E | FG) = 0; E ile FG ayrık',
        ], 0,
        `FG = {(${a},${b})} olayı gerçekleştiyse toplam kesinlikle ${a}+${b}=7 olur ⇒ P(E|FG) = 1 ≠ P(E) = 1/6 ve P(EFG) = 1/36 ≠ 1/216 (H5 s.27).`,
        { 1: `1. zar ${a} ve 2. zar ${b} ise toplamın 7 olması kesindir (olasılık 1, 1/6 değil).`, 2: 'P(EF)=P(EG)=P(FG)=1/36=(1/6)(1/6) olduğundan ikili bağımsızlık sağlanır.', 3: `(${a},${b}) zaten toplamı 7 olan bir sonuçtur, E ile FG ayrık değil!` })
    };
  }

  function makeSys(r, def) {
    if (def) {
      const ps = [F('0.8'), F('0.7'), F('0.5')];
      return { topo: 'parallel', ps, allFail: F('0.03'), rel: sysRel('parallel', ps) };
    }
    const topo = r.pick(['parallel', 'parallel', 'par-of-ser']);
    const pool = ['0.5', '0.6', '0.7', '0.8', '0.9'];
    const ps = [F(r.pick(pool)), F(r.pick(pool)), F(r.pick(pool))];
    const rel = sysRel(topo, ps);
    const allFail = ps.reduce((a, p) => a.mul(ONE.sub(p)), ONE);
    const b1 = ps[0].mul(ps[1]);
    return { topo, ps, allFail, b1, rel };
  }

  function makeTrials(r, def) {
    const n = def ? 4 : r.pick([3, 4, 5]);
    const p = def ? F('0.2') : F(r.pick(['0.2', '0.25', '0.3', '0.4', '0.5']));
    const q = ONE.sub(p);
    const k = def ? 2 : r.int(1, n - 1);
    const pNone = powF(q, n);
    const pAt1 = ONE.sub(pNone);
    const pK = F(C.C(n, k)).mul(powF(p, k)).mul(powF(q, n - k));
    return { n, p, q, k, pNone, pAt1, pK };
  }

  function makeBeforePoints(r, def) {
    let s1 = 5, s2 = 7;
    if (!def) {
      const sums = [3, 4, 5, 6, 7, 8, 9, 10, 11];
      do { s1 = r.pick(sums); s2 = r.pick(sums); } while (s1 === s2 || DICE_WAYS[s1] === DICE_WAYS[s2]);
    }
    const pE = F(DICE_WAYS[s1], 36), pF = F(DICE_WAYS[s2], 36), pBefore = pE.div(pE.add(pF));
    const pn = def ? 2 : r.pick([2, 3]);
    const pm = def ? 3 : r.pick([2, 3]);
    const pp = def ? F(1, 2) : F(r.pick(['1/2', '1/3', '2/3', '0.4', '0.6']));
    const tot = pn + pm - 1;
    const pPts = pointsProb(pn, pm, pp);
    return { s1, s2, pE, pF, pNeither: ONE.sub(pE).sub(pF), pBefore, pn, pm, pp, tot, pPts };
  }

  function makeGambler(r, def) {
    if (def) {
      const i = 5, B = 10, N = 15, p = F('0.6'), q = F('0.4'), ratio = q.div(p);
      return { i, B, N, p, q, ratio, fair: F(i, N), ans: gamblerProb(i, N, p) };
    }
    const N = r.int(4, 7), i = r.int(1, N - 1), B = N - i;
    const p = F(r.pick(['1/3', '2/3', '2/5', '3/5']));
    const q = ONE.sub(p), ratio = q.div(p);
    return { i, B, N, p, q, ratio, fair: F(i, N), ans: gamblerProb(i, N, p) };
  }

  function makeQuiz(r, def) {
    const out = [];
    const pa = def ? F('0.3') : F(r.pick(['0.2', '0.3', '0.4']));
    const pb = def ? F('0.4') : F(r.pick(['0.3', '0.4', '0.5']));
    out.push(mcq(r, `P(E) = ${pf(pa)} ve P(F) = ${pf(pb)} olan iki olay <b>ayrık (mutually exclusive)</b> ise bağımsızlıkları nedir?`,
      [
        `Bağımlıdırlar: P(EF) = 0 ≠ P(E)P(F) = ${pf(pa.mul(pb))}`,
        'Bağımsızdırlar çünkü ortak sonuçları yoktur',
        `P(E∪F) = ${pf(pa.add(pb))} ≤ 1 olduğu için bağımsızdırlar`,
        'P(E|F) verilmeden belirlenemez',
      ], 0,
      `Pozitif olasılıklı ayrık olaylar asla bağımsız olamaz: P(EF) = 0 ≠ ${pf(pa.mul(pb))}.`,
      { 1: 'Ayrık ≠ bağımsız! Biri olunca diğeri imkânsız hale gelir.', 2: 'P(E∪F) ≤ 1 olması bağımsızlık vermez.', 3: 'Ayrık ⇒ P(E|F) = 0 ≠ P(E) zaten biliniyor!' }));

    const p1 = def ? F('0.8') : F(r.pick(['0.7', '0.8', '0.9']));
    const p2 = def ? F('0.6') : F(r.pick(['0.5', '0.6', '0.7']));
    const par = ONE.sub(ONE.sub(p1).mul(ONE.sub(p2)));
    const ser = p1.mul(p2);
    out.push(mcq(r, `İki bağımsız bileşenin çalışma olasılıkları ${pf(p1)} ve ${pf(p2)}. <b>Paralel</b> sistemin çalışma olasılığı nedir?`,
      [pf(par), pf(ser), pf(ONE.sub(ser)), `${pf(p1)} + ${pf(p2)} = ${pf(p1.add(p2))}`], 0,
      `Paralel = 1 − (1−${pf(p1)})(1−${pf(p2)}) = 1 − ${pf(ONE.sub(p1).mul(ONE.sub(p2)))} = ${pf(par)} (H5 s.42).`,
      { 1: 'Bu seri sistemin olasılığı (ikisi de çalışmalı).', 2: 'Bu 1 − p₁p₂ = "en az biri bozulur", sistemin çalışması değil.', 3: 'Olasılık 1\'i bile aşar! Kesişimi çıkarmadan toplanamaz.' }, { optw: 150 }));

    out.push(mcq(r, 'Üç olay E, F, G ikili olarak bağımsızsa (P(EF)=P(E)P(F), P(EG)=P(E)P(G), P(FG)=P(F)P(G)), üçü birlikte kesinlikle bağımsız mıdır?',
      ['Hayır: P(EFG) = P(E)P(F)P(G) koşulu ayrıca kontrol edilmelidir', 'Evet: üç ikili eşitlik üçlü eşitliği otomatik gerektirir', 'Yalnızca P(E) = P(F) = P(G) ise evet', 'Hayır, çünkü üç olay asla bağımsız olamaz'],
      0, 'H5 s.27–28: İki zarda E={top=7}, F={1.=4}, G={2.=3} ikili bağımsız ama P(EFG) = 1/36 ≠ 1/216.',
      { 1: 'Klasik tuzak! H5 s.27 karşı örneği bunu çürütür.', 2: 'Karşı örnekte zaten P(E)=P(F)=P(G)=1/6 ama yine de üçlü bağımsız değil!', 3: 'Üç adil paranın tura gelmesi üçlü bağımsızdır.' }));

    const nP = def ? 3 : r.int(2, 4);
    let mP = def ? 2 : r.int(2, 4);
    if (nP === 2 && mP === 2) mP = 3;
    out.push(mcq(r, `Puan probleminde (H5 s.46–48) A'ya ${nP} başarı, B'ye ${mP} başarısızlık gerekiyor. Çözümde kaç denemeye bakılır?`,
      [String(nP + mP - 1), String(nP + mP), String(Math.max(nP, mP)), String(nP * mP)],
      0, `m + n − 1 = ${mP} + ${nP} − 1 = ${nP + mP - 1} deneme. Bu sayıda beraberlik mümkün değildir.`,
      { 1: 'm + n değil, m + n − 1! (Bir kişi m + n − 1. denemede kesinlikle hedefe ulaşmıştır.)', 2: 'Sadece büyük olan yetmez; diğeri de o arada puan toplayabilir.', 3: 'Çarpım değil, m + n − 1.' }, { optw: 110 }));

    let gi = 4, gB = 6;
    if (!def) { do { gi = r.int(2, 4); gB = r.int(5, 9); } while (gi * 2 === gB); }
    const gN = gi + gB;
    const fGiN = F(gi, gN), fGiB = F(gi, gB), fGbN = F(gB, gN);
    const lblF = (a, b, f) => (f.html() === `${a}/${b}` ? f.html() : `${a}/${b} = ${f.html()}`);
    out.push(mcq(r, `Gambler's Ruin'de A ${gi} birim, B ${gB} birimle adil parada (p = 1/2) oynuyor. A'nın kazanma olasılığı nedir?`,
      [lblF(gi, gN, fGiN), lblF(gi, gB, fGiB), '1/2', lblF(gB, gN, fGbN)],
      0, `Eq. (4.5): p = 1/2 iken P_i = i / N = ${gi} / (${gi}+${gB}) = ${fGiN.html()}.`,
      { 1: `Payda B = ${gB} değil, toplam para N = i + B = ${gN}!`, 2: '1/2 yalnızca başlangıç paraları eşitse (i = B) geçerlidir.', 3: 'Bu B\'nin kazanma olasılığıdır.' }, { optw: 140 }));

    return out;
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    return {
      seed, def,
      defQ: makeDefQ(rs, def),
      table: makeTableCheck(rs, def),
      triple: makeTriple(rs, def),
      sys: makeSys(r, def),
      trials: makeTrials(r, def),
      bp: makeBeforePoints(r, def),
      gambler: makeGambler(r, def),
      quiz: makeQuiz(rs, def),
    };
  }

  // ================================================================== DOM
  const STEPS = [
    { t: 'Sezgi' },
    { t: 'Tanım ve slider', sc: true },
    { t: 'Bağımsız ≠ Ayrık', sc: true },
    { t: 'İkili ≠ Üçlü', sc: true },
    { t: 'Devre laboratuvarı', sc: true },
    { t: 'En az bir başarı', sc: true },
    { t: 'Önce çıkma · Puan', sc: true },
    { t: 'Kumarbazın iflası', sc: true },
    { t: 'Özet ve test', sc: true },
  ];

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;

  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('walk-indep-css')) return;
    const st = document.createElement('style');
    st.id = 'walk-indep-css';
    st.textContent = `
      .ind-split { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; align-items: start; }
      .ind-stepper { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
      .ind-st { font: 600 12px var(--mono); padding: 3px 8px; border-radius: 6px; background: var(--code); color: var(--muted); border: 1px solid var(--line); cursor: pointer; }
      .ind-st.done { background: var(--good-soft); color: var(--good); border-color: var(--good); }
      .ind-st.now { background: var(--acc); color: #fff; border-color: var(--acc); }
      .ind-st.fail { background: var(--bad-soft); color: var(--bad); border-color: var(--bad); }
      .ind-badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font: 700 12.5px var(--mono); }
      .ind-badge.ok { background: var(--good-soft); color: var(--good); }
      .ind-badge.bad { background: var(--bad-soft); color: var(--bad); }
      .ind-badge.warn { background: var(--warn-soft); color: var(--warn); }
      .ind-kv { display: grid; grid-template-columns: auto 1fr; gap: 3px 12px; font-size: 13.8px; margin: 6px 0; }
      .ind-kv dt { color: var(--muted); } .ind-kv dd { margin: 0; font-family: var(--mono); font-weight: 600; }
    `;
    document.head.appendChild(st);
  }

  // Sayısal giriş: PT.checkNum ile hem kesir (2/5) hem ondalık (0.4) kabul eder
  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="kesir / ondalık" aria-label="cevap">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Kontrol</button><button class="btn ghost sm">Göster</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const r = PT.checkNum(inp.value, sp.ans, sp.tol);
      if (!r.parsed) { fb.className = 'w-fb bad'; fb.innerHTML = 'Geçerli bir sayı yaz (kesir <code>2/5</code> veya ondalık <code>0.4</code>).'; return; }
      if (r.ok) { ok('✓ ' + (sp.ok || 'Doğru!')); return; }
      const u = PT.Frac.parse(inp.value).toNumber();
      const tr = (sp.traps || []).find((t) => t[0](u));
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

  /* ---------------- 1 · Sezgi: Alan diyagramı */
  function s1(el) {
    const PRESETS = [
      { id: 'card', name: '52 kart: As & Maça (H5 s.25)', pE: 4 / 52, pF: 13 / 52, pEF: 1 / 52,
        eL: 'As (E)', fL: 'Maça (F)', txt: 'Destenin 1/13\'ü As. Yalnızca Maçalara baksan da 13 kartın 1\'i (1/13) As! Maça bilgisi As oranını <b>hiç değiştirmedi</b> ⇒ <b>Bağımsız</b>.' },
      { id: 'dice7', name: '2 zar: Toplam 7 & 1. zar 4', pE: 6 / 36, pF: 6 / 36, pEF: 1 / 36,
        eL: 'Toplam 7 (E)', fL: '1. zar 4 (F)', txt: '36 sonucun 6\'sı (1/6) toplam 7. İlk zar 4 iken 6 sonucun 1\'i (1/6) toplam 7: oran aynı ⇒ <b>Bağımsız</b>.' },
      { id: 'dice8', name: '2 zar: Toplam 8 & 1. zar 4', pE: 5 / 36, pF: 6 / 36, pEF: 1 / 36,
        eL: 'Toplam 8 (E)', fL: '1. zar 4 (F)', txt: 'Genelde P(toplam 8) = 5/36 ≈ 0.139. Ama ilk zar 4 ise (4,4) ile oran 1/6 ≈ 0.167\'ye çıkar! Bilgi olasılığı değiştirdi ⇒ <b>Bağımlı</b>.' },
      { id: 'disj', name: '52 kart: As & Papaz (ayrık)', pE: 4 / 52, pF: 4 / 52, pEF: 0,
        eL: 'As (E)', fL: 'Papaz (F)', txt: 'Kart Papaz ise As olma şansı <b>sıfıra iner</b> (0 ≠ 4/52)! Ayrık olaylar birbirini en sert şekilde etkiler ⇒ <b>Bağımlı</b>.' },
    ];
    let cur = 0;
    el.innerHTML = `${kick('Sezgi · H5 s.24–25')}<h2>Yeni bir bilgi olasılığı değiştirmiyorsa: bağımsızlık</h2>
    <p>Koşullu olasılıkta F bilgisini öğrendiğimizde örnek uzay F'ye daralır ve E'nin şansı P(E)'den P(E|F)'ye güncellenir. Peki ya <b>F sütunundaki E oranı, tüm kutudaki E oranıyla birebir aynı</b> kalırsa?</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:10px" id="p1btns">${PRESETS.map((p, i) => `<button class="btn sm ${i === 0 ? 'primary' : 'ghost'}" data-i="${i}">${p.name}</button>`).join('')}</div>
      <svg class="w-chart" id="c1" viewBox="0 0 640 225" role="img" aria-label="Birim kare alan diyagramı"></svg>
      <p id="t1" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>Görsel kural:</b> Sol sütun (F) ve sağ sütundaki (F<sup>c</sup>) yeşil çubukların <b>yükseklikleri eşitse</b> P(E|F) = P(E|F<sup>c</sup>) = P(E) olur; yani E ve F <b>bağımsızdır</b>. Yükseklikler farklıysa <b>bağımlıdır</b>!</div>`;
    function draw() {
      const pr = PRESETS[cur];
      el.querySelectorAll('#p1btns button').forEach((b, i) => { b.className = 'btn sm ' + (i === cur ? 'primary' : 'ghost'); });
      const pEgF = pr.pEF / pr.pF, pEgFc = (pr.pE - pr.pEF) / (1 - pr.pF);
      const indep = Math.abs(pr.pEF - pr.pE * pr.pF) < 1e-9;
      const X0 = 56, Y0 = 28, W = 320, H = 160;
      const wF = W * pr.pF, wFc = W - wF;
      const h1 = H * pEgF, h2 = H * pEgFc, hAvg = H * pr.pE;
      let g = `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>`;
      // F ve F^c bölmesi
      g += `<rect x="${X0}" y="${Y0}" width="${wF}" height="${H}" fill="var(--acc)" opacity=".08"/>`;
      g += `<line x1="${X0 + wF}" x2="${X0 + wF}" y1="${Y0}" y2="${Y0 + H}" stroke="var(--ink)" stroke-width="1.5"/>`;
      // E alanları (alttan yukarı)
      if (h1 > 0.3) g += `<rect x="${X0}" y="${Y0 + H - h1}" width="${wF}" height="${h1}" fill="var(--good)" opacity=".55"/>`;
      if (h2 > 0.3) g += `<rect x="${X0 + wF}" y="${Y0 + H - h2}" width="${wFc}" height="${h2}" fill="var(--good)" opacity=".32"/>`;
      // P(E) kesikli referans çizgisi
      g += `<line x1="${X0 - 6}" x2="${X0 + W + 6}" y1="${Y0 + H - hAvg}" y2="${Y0 + H - hAvg}" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<text x="${X0 - 8}" y="${Y0 + H - hAvg + 4}" text-anchor="end" style="fill:var(--c-acc);font-weight:700">P(E)</text>`;
      // Etiketler
      g += `<text x="${X0 + wF / 2}" y="${Y0 - 8}" text-anchor="middle" style="fill:var(--acc);font-weight:700">${pr.fL} (${f3(pr.pF)})</text>`;
      g += `<text x="${X0 + wF + wFc / 2}" y="${Y0 - 8}" text-anchor="middle">Fᶜ (${f3(1 - pr.pF)})</text>`;
      g += `<text x="${X0 + wF / 2}" y="${Y0 + H + 18}" text-anchor="middle" style="fill:var(--good);font-weight:700">P(E|F) = ${f3(pEgF)}</text>`;
      g += `<text x="${X0 + wF + wFc / 2}" y="${Y0 + H + 18}" text-anchor="middle">P(E|Fᶜ) = ${f3(pEgFc)}</text>`;
      // Sağ bilgi paneli
      const rx = 408;
      g += `<text x="${rx}" y="46" style="fill:var(--ink);font-weight:700;font-size:13px">${pr.eL} &amp; ${pr.fL}</text>`;
      g += `<text x="${rx}" y="72">P(E) = ${f3(pr.pE)}</text>`;
      g += `<text x="${rx}" y="92">P(F) = ${f3(pr.pF)}</text>`;
      g += `<text x="${rx}" y="116" style="fill:var(--acc);font-weight:700">P(E)·P(F) = ${f3(pr.pE * pr.pF)}</text>`;
      g += `<text x="${rx}" y="138" style="fill:var(--good);font-weight:700">P(EF)     = ${f3(pr.pEF)}</text>`;
      g += `<rect x="${rx}" y="156" width="185" height="30" rx="8" fill="${indep ? 'var(--good-soft)' : 'var(--bad-soft)'}" stroke="${indep ? 'var(--good)' : 'var(--bad)'}"/>`;
      g += `<text x="${rx + 92}" y="176" text-anchor="middle" style="fill:${indep ? 'var(--good)' : 'var(--bad)'};font-weight:700;font-size:13px">${indep ? 'BAĞIMSIZ ✓' : pr.pEF === 0 ? 'AYRIK ⇒ BAĞIMLI ✗' : 'BAĞIMLI ✗'}</text>`;
      $(el, '#c1').innerHTML = g;
      $(el, '#t1').innerHTML = pr.txt;
    }
    el.querySelectorAll('#p1btns button').forEach((b) => (b.onclick = () => { cur = +b.dataset.i; draw(); }));
    draw();
  }

  /* ---------------- 2 · Tanım, tıklanabilir formül ve slider laboratuvarı */
  function s2(el, sc) {
    el.innerHTML = `${kick('Tanım · Eq. (4.1) ve Prop. 4.1 (H5 s.24, s.26)')}<h2>Çarpım kuralı: P(EF) = P(E)·P(F)</h2>
    <p>Formülün bir parçasına tıkla, ne anlama geldiğini gör:</p>
    <div class="w-box">
      <div class="w-formula"><span class="w-part w-var" data-p="ef">P(EF)</span> = <span class="w-part w-conf" data-p="e">P(E)</span> · <span class="w-part w-acc" data-p="f">P(F)</span></div>
      <div class="w-cards">
        <div class="w-card" data-p="ef" style="--c:var(--c-var)"><div class="w-var">P(EF) · Kesişim olasılığı</div><p class="w-note">E ve F'nin <i>birlikte</i> gerçekleşme olasılığı. Bağımsızlık varsa bu tam olarak çarpıma eşittir (ayrıkta ise 0 olur!).</p></div>
        <div class="w-card" data-p="e" style="--c:var(--c-conf)"><div class="w-conf">P(E) · Koşulsuz olasılık</div><p class="w-note">P(F) &gt; 0 iken P(E|F) = P(EF)/P(F) = P(E). F bilinse de E'nin şansı değişmez.</p></div>
        <div class="w-card" data-p="f" style="--c:var(--c-acc)"><div class="w-acc">P(F) · Simetri &amp; Prop. 4.1</div><p class="w-note">Formül simetriktir (E ⊥ F ⇔ F ⊥ E). Ayrıca (E, F<sup>c</sup>), (E<sup>c</sup>, F) ve (E<sup>c</sup>, F<sup>c</sup>) de bağımsızdır!</p></div>
      </div>
    </div>
    <p><b>Kaydırıcı laboratuvarı:</b> P(E), P(F) ve ortak alan P(EF) ile oyna; P(EF)'yi tam bağımsızlık noktasına getir veya 0 yapıp ayrık tuzağını gör:</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>P(E) = <b id="v2e">0.40</b><input type="range" id="r2e" min="0.1" max="0.8" step="0.05" value="0.4" aria-label="P(E)"></div>
        <div>P(F) = <b id="v2f">0.50</b><input type="range" id="r2f" min="0.1" max="0.8" step="0.05" value="0.5" aria-label="P(F)"></div>
      </div>
      <div>P(EF) = <b id="v2ef">0.20</b> <span class="w-note" id="rng2"></span><input type="range" id="r2ef" min="0" max="0.4" step="0.01" value="0.2" aria-label="P(EF)"></div>
      <div class="w-row" style="margin:6px 0 10px">
        <button class="btn primary sm" id="b2ind">Bağımsız yap: P(EF) = P(E)P(F)</button>
        <button class="btn ghost sm" id="b2dis">Ayrık yap: P(EF) = 0</button>
      </div>
      <svg class="w-chart" id="c2" viewBox="0 0 640 165" role="img" aria-label="P(EF) ve P(E)P(F) karşılaştırması"></svg>
      <div id="s2msg" style="margin-top:6px"></div>
    </div>
    <div id="m2"></div>`;

    const toggle = (p) => { const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on'); el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p)); };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));

    const re = $(el, '#r2e'), rf = $(el, '#r2f'), ref = $(el, '#r2ef');
    function syncRange(snap) {
      const pe = +re.value, pf_ = +rf.value;
      const lo = Math.max(0, +(pe + pf_ - 1).toFixed(2)), hi = Math.min(pe, pf_);
      ref.min = lo; ref.max = hi;
      if (snap === 'ind') ref.value = (pe * pf_).toFixed(2);
      else if (snap === 'dis') ref.value = lo.toFixed(2);
      else if (+ref.value < lo) ref.value = lo;
      else if (+ref.value > hi) ref.value = hi;
      const pef = +ref.value, prod = pe * pf_, diff = pef - prod;
      $(el, '#v2e').textContent = f2(pe); $(el, '#v2f').textContent = f2(pf_); $(el, '#v2ef').textContent = f2(pef);
      $(el, '#rng2').textContent = `(geçerli aralık: ${f2(lo)} – ${f2(hi)})`;
      // Alan + çubuk karşılaştırma SVG
      const W = 640, H = 165, X0 = 26, Y0 = 22, BW = 250, BH = 118;
      const wF = BW * pf_, h1 = BH * (pef / pf_), h2 = BH * ((pe - pef) / (1 - pf_)), hAvg = BH * pe;
      let g = `<rect x="${X0}" y="${Y0}" width="${BW}" height="${BH}" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.4"/>`;
      g += `<line x1="${X0 + wF}" x2="${X0 + wF}" y1="${Y0}" y2="${Y0 + BH}" stroke="var(--ink)"/>`;
      if (h1 > 0.3) g += `<rect x="${X0}" y="${Y0 + BH - h1}" width="${wF}" height="${h1}" fill="var(--good)" opacity=".55"/>`;
      if (h2 > 0.3) g += `<rect x="${X0 + wF}" y="${Y0 + BH - h2}" width="${BW - wF}" height="${h2}" fill="var(--good)" opacity=".28"/>`;
      g += `<line x1="${X0 - 4}" x2="${X0 + BW + 4}" y1="${Y0 + BH - hAvg}" y2="${Y0 + BH - hAvg}" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="4 3"/>`;
      g += `<text x="${X0 + wF / 2}" y="${Y0 - 6}" text-anchor="middle" style="fill:var(--acc);font-weight:700">F (${f2(pf_)})</text>`;
      g += `<text x="${X0 + wF + (BW - wF) / 2}" y="${Y0 - 6}" text-anchor="middle">Fᶜ</text>`;
      g += `<text x="${X0 + BW / 2}" y="${Y0 + BH + 17}" text-anchor="middle">P(E|F) = ${f3(pef / pf_)} · P(E) = ${f2(pe)}</text>`;
      // Sağda yatay ölçek: P(EF) vs P(E)P(F)
      const lx = 315, lw = 290, sx = (v) => lx + (v / 0.8) * lw;
      g += `<text x="${lx}" y="38" style="fill:var(--ink);font-weight:700">P(EF) vs P(E)·P(F) karşılaştırması</text>`;
      g += `<rect x="${lx}" y="52" width="${Math.max(2, sx(pef) - lx)}" height="22" rx="4" fill="var(--good)" opacity=".8"/>`;
      g += `<text x="${lx + 6}" y="67" style="fill:var(--ink);font-weight:700">P(EF) = ${f3(pef)}</text>`;
      g += `<rect x="${lx}" y="84" width="${Math.max(2, sx(prod) - lx)}" height="22" rx="4" fill="var(--acc)" opacity=".7"/>`;
      g += `<text x="${lx + 6}" y="99" style="fill:var(--ink);font-weight:700">P(E)P(F) = ${f3(prod)}</text>`;
      g += `<line x1="${sx(prod)}" x2="${sx(prod)}" y1="48" y2="112" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="3 2"/>`;
      const isInd = Math.abs(diff) < 0.0051;
      const badge = isInd ? ['ok', 'BAĞIMSIZ ✓ (P(EF) = P(E)P(F))'] : pef < 1e-6 ? ['bad', 'AYRIK ⇒ BAĞIMLI! (P(EF) = 0 ≠ P(E)P(F))'] : diff > 0 ? ['warn', `POZİTİF BAĞIMLI (+${f3(diff)})`] : ['warn', `NEGATİF BAĞIMLI (${f3(diff)})`];
      g += `<text x="${lx}" y="138" style="fill:${badge[0] === 'ok' ? 'var(--good)' : badge[0] === 'bad' ? 'var(--bad)' : 'var(--warn)'};font-weight:700;font-size:13px">${badge[1]}</text>`;
      $(el, '#c2').innerHTML = g;
      $(el, '#s2msg').innerHTML = `<span class="w-note">P(E ∪ F) = P(E) + P(F) − P(EF) = <b>${f3(pe + pf_ - pef)}</b> · P(EF<sup>c</sup>) = <b>${f3(pe - pef)}</b> (bağımsız olsaydı ${f3(pe * (1 - pf_))}).</span>`;
    }
    re.oninput = () => syncRange(); rf.oninput = () => syncRange(); ref.oninput = () => syncRange();
    $(el, '#b2ind').onclick = () => syncRange('ind');
    $(el, '#b2dis').onclick = () => syncRange('dis');
    syncRange('ind');
    mountMcq($(el, '#m2'), sc.defQ);
  }

  /* ---------------- 3 · Bağımsız ≠ Ayrık + Sayısal Kontrol */
  function s3(el, sc) {
    const T = sc.table;
    el.innerHTML = `${kick('Büyük tuzak · Bağımsız ≠ Ayrık')}<h2>İki kavramı asla karıştırma</h2>
    <div class="ind-split">
      <div class="w-box" style="margin:0"><b class="w-bad">Ayrık (Mutually Exclusive)</b>
        <p class="w-note">EF = ∅ ⇒ P(EF) = 0. Kümeler <i>hiç kesişmez</i>. Biri gerçekleştiyse öbürü kesinlikle olamaz (P(E|F) = 0). P(E), P(F) &gt; 0 ise <b>her zaman bağımlıdırlar!</b></p>
        <svg viewBox="0 0 240 105" style="width:100%;max-width:240px;display:block;margin:6px auto">
          <rect x="2" y="2" width="236" height="101" rx="6" fill="none" stroke="var(--line)"/>
          <circle cx="72" cy="54" r="34" fill="var(--bad)" opacity=".2" stroke="var(--bad)" stroke-width="2"/>
          <circle cx="168" cy="54" r="34" fill="var(--acc)" opacity=".2" stroke="var(--acc)" stroke-width="2"/>
          <text x="72" y="58" text-anchor="middle" style="fill:var(--bad);font-weight:700">E</text>
          <text x="168" y="58" text-anchor="middle" style="fill:var(--acc);font-weight:700">F</text>
          <text x="120" y="96" text-anchor="middle">EF = ∅ · P(EF) = 0</text>
        </svg>
      </div>
      <div class="w-box" style="margin:0"><b class="w-ok">Bağımsız (Independent)</b>
        <p class="w-note">P(EF) = P(E)P(F) &gt; 0. Kümeler <i>tam doğru oranda kesişmek zorundadır</i>! F gerçekleştiğinde E'nin olasılığı değişmez: P(E|F) = P(E).</p>
        <svg viewBox="0 0 240 105" style="width:100%;max-width:240px;display:block;margin:6px auto">
          <rect x="2" y="2" width="236" height="101" rx="6" fill="none" stroke="var(--line)"/>
          <circle cx="96" cy="54" r="34" fill="var(--good)" opacity=".2" stroke="var(--good)" stroke-width="2"/>
          <circle cx="144" cy="54" r="34" fill="var(--acc)" opacity=".2" stroke="var(--acc)" stroke-width="2"/>
          <text x="80" y="58" text-anchor="middle" style="fill:var(--good);font-weight:700">E</text>
          <text x="160" y="58" text-anchor="middle" style="fill:var(--acc);font-weight:700">F</text>
          <text x="120" y="96" text-anchor="middle">P(EF) = P(E)·P(F) &gt; 0</text>
        </svg>
      </div>
    </div>
    <p style="margin-top:14px"><b>Şimdi sen test et:</b> ${T.label}</p>
    <div class="w-tblwrap"><table class="w-tbl" style="max-width:460px">
      <tr><th></th><th>${T.colLbl[0]}</th><th>${T.colLbl[1]}</th><th>Toplam</th></tr>
      <tr><th>${T.rowLbl[0]}</th><td class="num hl">${T.a}</td><td class="num">${T.b}</td><td class="num">${T.a + T.b}</td></tr>
      <tr><th>${T.rowLbl[1]}</th><td class="num">${T.c}</td><td class="num">${T.d}</td><td class="num">${T.c + T.d}</td></tr>
      <tr><th>Toplam</th><td class="num">${T.a + T.c}</td><td class="num">${T.b + T.d}</td><td class="num hlx">${T.N}</td></tr>
    </table></div>
    ${qslots(4)}<div id="m3"></div>`;

    const addVal = T.pE.add(T.pF).toNumber();
    chain(el, [
      { label: '① P(E) =', ans: T.pE, show: T.pE.html(), sol: `${T.a + T.b}/${T.N} = ${T.pE.html()}`, ok: `P(E) = ${T.a + T.b}/${T.N} = ${T.pE.html()}` },
      { label: '② P(F) =', ans: T.pF, show: T.pF.html(), sol: `${T.a + T.c}/${T.N} = ${T.pF.html()}`, ok: `P(F) = ${T.a + T.c}/${T.N} = ${T.pF.html()}` },
      { label: '③ P(E)·P(F) =', ans: T.prod, show: T.prod.html(), sol: `(${T.pE.html()})(${T.pF.html()}) = ${T.prod.html()}`, ok: `P(E)·P(F) = ${T.prod.html()}`,
        traps: [[(x) => Math.abs(x - addVal) < 0.002, 'Toplamışsın! Bağımsızlık testinde P(E) ile P(F) <b>çarpılır</b>.']] },
      { label: '④ Tablodan P(EF) =', ans: T.pEF, show: T.pEF.html(), sol: `${T.a}/${T.N} = ${T.pEF.html()}`, ok: `P(EF) = ${T.a}/${T.N} = ${T.pEF.html()} → P(E)P(F) = ${T.prod.html()} ile ${T.indep ? '<b>eşit (bağımsız!)</b>' : '<b>farklı (bağımlı!)</b>'}.` },
    ]);
    mountMcq($(el, '#m3'), T.q);
  }

  /* ---------------- 4 · İkili bağımsız ≠ Üçlü (Adım adım oynatıcı) */
  function s4(el, sc) {
    const a = sc.triple.a, b = sc.triple.b;
    const STAGES = [
      { name: '0 · Olaylar', title: 'Üç olayı 6×6 zar tablosunda tanı', ok: null,
        txt: `<b>E</b> = {toplam 7} (6 yeşil hücre, P = 1/6)<br><b>F</b> = {1. zar ${a}} (${a}. satır, P = 1/6)<br><b>G</b> = {2. zar ${b}} (${b}. sütun, P = 1/6).<br>Üçü de 1/6 olasılıklı. Şimdi 4 bağımsızlık koşulunu sırayla oynatalım.` },
      { name: '1 · EF ✓', title: '1. Koşul: E ve F bağımsız mı?', ok: true,
        txt: `EF = {(${a},${b})} → <b>P(EF) = 1/36</b>.<br>P(E)·P(F) = (1/6)(1/6) = <b>1/36</b>.<br>Eşit! İlk zarın ${a} olması toplamın 7 olma şansını değiştirmez (1/6).` },
      { name: '2 · EG ✓', title: '2. Koşul: E ve G bağımsız mı?', ok: true,
        txt: `EG = {(${a},${b})} → <b>P(EG) = 1/36</b>.<br>P(E)·P(G) = (1/6)(1/6) = <b>1/36</b>.<br>Eşit! İkinci zarın ${b} olması da toplamın 7 olma şansını değiştirmez (1/6).` },
      { name: '3 · FG ✓', title: '3. Koşul: F ve G bağımsız mı?', ok: true,
        txt: `FG = {(${a},${b})} → <b>P(FG) = 1/36</b>.<br>P(F)·P(G) = (1/6)(1/6) = <b>1/36</b>.<br>Eşit! İki farklı zar zaten bağımsız. Yani <b>tüm çiftler ikili bağımsız!</b>` },
      { name: '4 · EFG ✗', title: '4. Koşul: Üçlü çarpım P(EFG) = P(E)P(F)P(G)?', ok: false,
        txt: `EFG = {(${a},${b})} → <b>P(EFG) = 1/36</b>.<br>Oysa P(E)P(F)P(G) = (1/6)<sup>3</sup> = <b>1/216</b>!<br><span class="w-bad">1/36 ≠ 1/216!</span> Üstelik P(E | FG) = 1 ≠ 1/6: 1. zar ${a} VE 2. zar ${b} ise toplam <b>kesinlikle 7</b> olur!` },
    ];
    let st = 0;
    el.innerHTML = `${kick('Üç olay tuzağı · H5 s.27–28')}<h2>İkili bağımsızlık üçlü bağımsızlık için yetmez!</h2>
    <p>E, F'den bağımsız ve E, G'den bağımsız olsa bile E, <b>FG kesişiminden bağımsız olmak zorunda değildir</b>. Ders notundaki (H5 s.27) iki zar karşı örneğini adım adım oynat:</p>
    <div class="w-box">
      <div class="ind-stepper" id="st4"></div>
      <div class="ind-split">
        <svg class="w-chart" id="c4" viewBox="0 0 280 280" style="max-width:280px;margin:0 auto" role="img" aria-label="6x6 iki zar örnek uzayı"></svg>
        <div>
          <h3 id="h4" style="margin:0 0 6px;font-size:16px"></h3>
          <p id="p4"></p>
          <div class="w-row" style="margin-top:10px">
            <button class="btn ghost sm" id="pr4">◀ Önceki</button>
            <button class="btn primary sm" id="nx4">Sonraki koşul ▶</button>
            <button class="btn ghost sm" id="rs4">Başa dön</button>
          </div>
        </div>
      </div>
    </div>
    <div class="w-callout"><b>Tanım (H5 s.28):</b> Üç olayın bağımsız olması için <b>4 eşitliğin hepsi</b> sağlanmalıdır: 3 ikili (EF, EG, FG) <b>ve</b> üçlü (EFG). Genel n olayda <i>her</i> r ≤ n alt küme için çarpım kuralı gerekir (H5 s.30).</div>
    <div id="m4"></div>`;

    function draw() {
      $(el, '#st4').innerHTML = STAGES.map((x, i) => `<button class="ind-st ${i === st ? (x.ok === false ? 'fail' : 'now') : i < st ? 'done' : ''}" data-i="${i}">${x.name}</button>`).join('');
      $(el, '#st4').querySelectorAll('button').forEach((btn) => (btn.onclick = () => { st = +btn.dataset.i; draw(); }));
      $(el, '#h4').textContent = STAGES[st].title;
      $(el, '#p4').innerHTML = STAGES[st].txt;
      $(el, '#pr4').disabled = st === 0;
      $(el, '#nx4').disabled = st === STAGES.length - 1;
      // 6x6 SVG
      const pad = 34, cell = 38;
      let g = `<text x="16" y="20" style="font-size:10px">1↓ 2→</text>`;
      for (let k = 1; k <= 6; k++) {
        g += `<text x="${pad + (k - 0.5) * cell}" y="22" text-anchor="middle" style="font-weight:700">${k}</text>`;
        g += `<text x="18" y="${pad + (k - 0.5) * cell + 4}" text-anchor="middle" style="font-weight:700">${k}</text>`;
      }
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
        const isE = i + j === 7, isF = i === a, isG = j === b;
        const showE = st === 0 || st === 1 || st === 2 || st === 4;
        const showF = st === 0 || st === 1 || st === 3 || st === 4;
        const showG = st === 0 || st === 2 || st === 3 || st === 4;
        const hit = (st === 1 && isE && isF) || (st === 2 && isE && isG) || (st === 3 && isF && isG) || (st === 4 && isE && isF && isG);
        let fill = 'var(--bg)', stroke = 'var(--line)', sw = 1;
        if (hit) { fill = st === 4 ? 'var(--bad-soft)' : 'var(--good-soft)'; stroke = st === 4 ? 'var(--bad)' : 'var(--good)'; sw = 2.4; }
        else if (showE && isE) { fill = 'var(--good-soft)'; stroke = 'var(--good)'; }
        else if ((showF && isF) || (showG && isG)) { fill = 'var(--acc-soft)'; stroke = 'var(--acc)'; }
        const x = pad + (j - 1) * cell, y = pad + (i - 1) * cell;
        g += `<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
        g += `<text x="${x + cell / 2}" y="${y + cell / 2 + 4}" text-anchor="middle" style="font:600 10.5px var(--mono);fill:${hit ? (st === 4 ? 'var(--bad)' : 'var(--good)') : 'var(--ink)'}">${i},${j}</text>`;
      }
      $(el, '#c4').innerHTML = g;
    }
    $(el, '#pr4').onclick = () => { if (st > 0) { st--; draw(); } };
    $(el, '#nx4').onclick = () => { if (st < STAGES.length - 1) { st++; draw(); } };
    $(el, '#rs4').onclick = () => { st = 0; draw(); };
    draw();
    mountMcq($(el, '#m4'), sc.triple.q);
  }

  /* ---------------- 5 · Devre laboratuvarı + simülasyon + sayısal kontrol */
  function s5(el, sc) {
    let topo = sc.sys.topo;
    let ps = sc.sys.ps.map((p) => p.toNumber());
    let states = [1, 1, 1], simN = 0, simOk = 0, simRng = PT.rng(42);

    el.innerHTML = `${kick('Sistem güvenilirliği · H5 s.41–42 (Figure 3.2)')}<h2>Seri ve paralel devrelerde güvenilirlik</h2>
    <p>Bileşenler birbirinden <b>bağımsız</b> çalışır. <b>Paralel sistemde</b> (H5 s.41–42) en az bir yol açıksa akım A'dan B'ye geçer: <b>1 − Π(1 − p<sub>i</sub>)</b>. <b>Seri sistemde</b> <i>(notlarda yok)</i> tamamı çalışmalıdır: <b>Π p<sub>i</sub></b>.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="t5"><button data-t="parallel">Paralel (H5)</button><button data-t="series">Seri</button><button data-t="par-of-ser">Karma (B1—B2 || B3)</button></span>
        <span class="w-row"><button class="btn primary sm" id="sim1">▶ 1 deneme oynat</button><button class="btn ghost sm" id="sim50">+50 deneme</button><button class="btn ghost sm" id="sim0">Sıfırla</button></span>
      </div>
      <svg class="w-chart" id="c5" viewBox="0 0 560 170" role="img" aria-label="İnteraktif devre şeması"></svg>
      <div class="w-grid2" style="margin-top:8px">
        <div>p<sub>1</sub> = <b id="vp1"></b><input type="range" id="rp1" min="0.1" max="0.95" step="0.05" aria-label="p1"></div>
        <div>p<sub>2</sub> = <b id="vp2"></b><input type="range" id="rp2" min="0.1" max="0.95" step="0.05" aria-label="p2"></div>
        <div>p<sub>3</sub> = <b id="vp3"></b><input type="range" id="rp3" min="0.1" max="0.95" step="0.05" aria-label="p3"></div>
        <div id="res5" style="align-self:center"></div>
      </div>
      <p id="sim5txt" class="w-note" style="margin-bottom:0"></p>
    </div>
    <p><b>Kendi hesabın:</b> ${sc.sys.topo === 'parallel' ? 'Paralel sistem (H5 s.41–42)' : 'Karma sistem (B₁—B₂ üst kol || B₃ alt kol, notlarda yok)'} için p<sub>1</sub> = ${pf(sc.sys.ps[0])}, p<sub>2</sub> = ${pf(sc.sys.ps[1])}, p<sub>3</sub> = ${pf(sc.sys.ps[2])}:</p>
    ${qslots(2)}`;

    const works = (st) => topo === 'parallel' ? !!(st[0] || st[1] || st[2]) : topo === 'series' ? !!(st[0] && st[1] && st[2]) : !!((st[0] && st[1]) || st[2]);
    const exactRel = () => topo === 'parallel' ? 1 - (1 - ps[0]) * (1 - ps[1]) * (1 - ps[2]) : topo === 'series' ? ps[0] * ps[1] * ps[2] : 1 - (1 - ps[0] * ps[1]) * (1 - ps[2]);

    function draw() {
      el.querySelectorAll('#t5 button').forEach((b) => b.classList.toggle('on', b.dataset.t === topo));
      [0, 1, 2].forEach((i) => { $(el, '#rp' + (i + 1)).value = ps[i]; $(el, '#vp' + (i + 1)).textContent = f2(ps[i]); });
      const ok = works(states);
      const col = (on) => (on ? 'var(--good)' : 'var(--bad)');
      const sw = (x, y, idx) => {
        const on = states[idx];
        return `<rect x="${x}" y="${y - 16}" width="116" height="32" rx="7" fill="${on ? 'var(--good-soft)' : 'var(--bad-soft)'}" stroke="${col(on)}" stroke-width="2"/>` +
          `<text x="${x + 58}" y="${y + 4}" text-anchor="middle" style="font:700 12px var(--mono);fill:${col(on)}">B${idx + 1}: ${f2(ps[idx])} ${on ? '✓' : '✗'}</text>`;
      };
      const wCol = ok ? 'var(--good)' : 'var(--muted)';
      const line = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c || wCol}" stroke-width="${c === 'var(--good)' || (!c && ok) ? 3 : 2}"/>`;
      let g = '';
      if (topo === 'parallel') {
        g += line(36, 85, 110, 85) + line(450, 85, 524, 85) + line(110, 32, 110, 138) + line(450, 32, 450, 138);
        [32, 85, 138].forEach((y, i) => { g += line(110, y, 222, y, col(states[i])) + line(338, y, 450, y, col(states[i])) + sw(222, y, i); });
      } else if (topo === 'series') {
        g += line(36, 85, 80, 85) + sw(80, 85, 0) + line(196, 85, 222, 85) + sw(222, 85, 1) + line(338, 85, 364, 85) + sw(364, 85, 2) + line(480, 85, 524, 85);
      } else {
        const topOk = states[0] && states[1];
        g += line(36, 85, 92, 85) + line(468, 85, 524, 85) + line(92, 48, 92, 126) + line(468, 48, 468, 126);
        g += line(92, 48, 126, 48, col(topOk)) + sw(126, 48, 0) + line(242, 48, 318, 48, col(topOk)) + sw(318, 48, 1) + line(434, 48, 468, 48, col(topOk));
        g += line(92, 126, 222, 126, col(states[2])) + sw(222, 126, 2) + line(338, 126, 468, 126, col(states[2]));
      }
      g += `<circle cx="36" cy="85" r="6" fill="${wCol}"/><text x="36" y="70" text-anchor="middle" style="fill:var(--ink);font-weight:700">A</text>`;
      g += `<circle cx="524" cy="85" r="6" fill="${wCol}"/><text x="524" y="70" text-anchor="middle" style="fill:var(--ink);font-weight:700">B</text>`;
      g += `<text x="280" y="164" text-anchor="middle" style="fill:${ok ? 'var(--good)' : 'var(--bad)'};font-weight:700">${ok ? '⚡ Akım A → B geçiyor (SİSTEM ÇALIŞIYOR)' : '⊘ Akım kesildi (SİSTEM ARIZALI)'}</text>`;
      $(el, '#c5').innerHTML = g;
      const r = exactRel();
      const formTxt = topo === 'parallel'
        ? `1 − (${f2(1 - ps[0])})(${f2(1 - ps[1])})(${f2(1 - ps[2])})`
        : topo === 'series'
        ? `${f2(ps[0])}·${f2(ps[1])}·${f2(ps[2])}`
        : `1 − (1 − ${f2(ps[0])}·${f2(ps[1])})(1 − ${f2(ps[2])})`;
      $(el, '#res5').innerHTML = `Teorik: <span class="w-big" style="font-size:22px">${f4(r)}</span><br><span class="w-note">${formTxt}</span>`;
      $(el, '#sim5txt').innerHTML = simN ? `Simülasyon: <b>${simOk} / ${simN}</b> çalışıyor (<b>${f3(simOk / simN)}</b>) · teorik: <b>${f3(r)}</b>` : '“1 deneme oynat” ile her bileşeni bağımsız olarak rastgele aç/kapa ve akımı izle.';
    }
    const runSim = (k) => {
      for (let j = 0; j < k; j++) {
        states = ps.map((p) => (simRng() < p ? 1 : 0));
        simN++; if (works(states)) simOk++;
      }
      draw();
    };
    el.querySelectorAll('#t5 button').forEach((b) => (b.onclick = () => { topo = b.dataset.t; simN = simOk = 0; states = [1, 1, 1]; draw(); }));
    [0, 1, 2].forEach((i) => ($(el, '#rp' + (i + 1)).oninput = (e) => { ps[i] = +e.target.value; simN = simOk = 0; draw(); }));
    $(el, '#sim1').onclick = () => runSim(1);
    $(el, '#sim50').onclick = () => runSim(50);
    $(el, '#sim0').onclick = () => { simN = simOk = 0; states = [1, 1, 1]; draw(); };
    draw();

    const S = sc.sys;
    const prodAll = S.ps.reduce((a, p) => a.mul(p), ONE).toNumber();
    if (S.topo === 'parallel') {
      chain(el, [
        { label: '① Tüm bileşenlerin arızalı olma olasılığı Π(1 − pᵢ) =', ans: S.allFail, show: pf(S.allFail),
          sol: `(${pf(ONE.sub(S.ps[0]))})(${pf(ONE.sub(S.ps[1]))})(${pf(ONE.sub(S.ps[2]))}) = ${pf(S.allFail)}`, ok: `Π(1 − pᵢ) = ${pf(S.allFail)}` },
        { label: '② Paralel sistemin çalışma olasılığı 1 − Π(1 − pᵢ) =', ans: S.rel, show: pf(S.rel),
          sol: `1 − ${pf(S.allFail)} = ${pf(S.rel)}`, ok: `1 − ${pf(S.allFail)} = ${pf(S.rel)} ✓`,
          traps: [[(x) => Math.abs(x - prodAll) < 0.002, 'Bu seri sistemin olasılığı (p₁p₂p₃). Paralelde 1 − (1−p₁)(1−p₂)(1−p₃) kullan.']] },
      ]);
    } else {
      chain(el, [
        { label: '① Üst kol (B₁ — B₂ seri) çalışma olasılığı P(K₁) =', ans: S.b1, show: pf(S.b1),
          sol: `${pf(S.ps[0])} × ${pf(S.ps[1])} = ${pf(S.b1)}`, ok: `P(K₁) = ${pf(S.b1)}` },
        { label: '② Toplam sistem (K₁ || B₃) çalışma olasılığı =', ans: S.rel, show: pf(S.rel),
          sol: `1 − (1 − ${pf(S.b1)})(1 − ${pf(S.ps[2])}) = ${pf(S.rel)}`, ok: `P(sistem çalışır) = ${pf(S.rel)} ✓` },
      ]);
    }
  }

  /* ---------------- 6 · Bağımsız denemeler: En az bir & tam k başarı */
  function s6(el, sc) {
    const T = sc.trials;
    let nSl = T.n, pSl = T.p.toNumber();
    el.innerHTML = `${kick('Bağımsız denemeler · H5 s.32–35')}<h2>“En az bir başarı” için tersinden düşün: 1 − (1 − p)ⁿ</h2>
    <p>Her denemede başarı olasılığı p olan n bağımsız denemede “en az bir başarı”yı tek tek k = 1, 2, …, n toplayarak değil, <b>tümleyeninden</b> (k = 0: hiç başarı yok) çıkarmak çok daha hızlıdır.</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>n (deneme) = <b id="v6n">${nSl}</b><input type="range" id="r6n" min="1" max="12" step="1" value="${nSl}" aria-label="deneme sayısı"></div>
        <div>p (başarı) = <b id="v6p">${f2(pSl)}</b><input type="range" id="r6p" min="0.05" max="0.9" step="0.05" value="${pSl}" aria-label="başarı olasılığı"></div>
      </div>
      <svg class="w-chart" id="c6" viewBox="0 0 640 190" role="img" aria-label="k başarı olasılık çubukları"></svg>
      <p id="s6t" style="margin-bottom:0"></p>
    </div>
    <p><b>Hesapla:</b> n = <b>${T.n}</b> bağımsız deneme, her birinde başarı olasılığı <b>p = ${pf(T.p)}</b>:</p>
    ${qslots(3)}
    <p class="w-note">H5 s.35: Sonsuz denemenin <i>tamamının</i> başarı olması olasılığı süreklilik özelliğiyle lim<sub>n→∞</sub> p<sup>n</sup> = 0 (p &lt; 1 iken) ve 1 (p = 1 iken).</p>`;

    function draw() {
      $(el, '#v6n').textContent = nSl; $(el, '#v6p').textContent = f2(pSl);
      const q = 1 - pSl, vals = [];
      let c = 1;
      for (let k = 0; k <= nSl; k++) {
        if (k > 0) c = (c * (nSl - k + 1)) / k;
        vals.push(c * Math.pow(pSl, k) * Math.pow(q, nSl - k));
      }
      const vmax = Math.max(...vals, 0.2) * 1.15;
      const W = 640, H = 190, L = 40, R = 14, T0 = 18, B = 30, bw = (W - L - R) / (nSl + 1);
      const Y = (v) => H - B - (v / vmax) * (H - B - T0);
      let g = `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--ink)"/>`;
      vals.forEach((v, k) => {
        const x = L + k * bw + bw * 0.14, w = bw * 0.72, y = Y(v);
        g += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, H - B - y)}" rx="3" fill="${k === 0 ? 'var(--bad)' : 'var(--good)'}" opacity="${k === 0 ? '.7' : '.75'}"/>`;
        if (nSl <= 10 || k % 2 === 0 || k === 0) g += `<text x="${x + w / 2}" y="${y - 4}" text-anchor="middle" style="font:600 10px var(--mono)">${v >= 0.001 ? v.toFixed(3) : '<.001'}</text>`;
        g += `<text x="${x + w / 2}" y="${H - B + 15}" text-anchor="middle">${k}</text>`;
      });
      g += `<text x="${W - R}" y="${H - 3}" text-anchor="end">başarı sayısı k (kırmızı: k=0, yeşil: en az 1)</text>`;
      $(el, '#c6').innerHTML = g;
      const p0 = vals[0], p1 = 1 - p0;
      $(el, '#s6t').innerHTML = `<span class="w-bad">P(k = 0) = (${f2(q)})<sup>${nSl}</sup> = ${f4(p0)}</span> · <span class="w-ok">P(k ≥ 1) = 1 − ${f4(p0)} = <b>${f4(p1)}</b></span>`;
    }
    $(el, '#r6n').oninput = (e) => { nSl = +e.target.value; draw(); };
    $(el, '#r6p').oninput = (e) => { pSl = +e.target.value; draw(); };
    draw();

    const naive = T.p.mul(T.n).toNumber();
    chain(el, [
      { label: `① Hiç başarı yok: P(k = 0) = (${pf(T.q)})<sup>${T.n}</sup> =`, ans: T.pNone, show: pf(T.pNone), sol: `(${pf(T.q)})^${T.n} = ${pf(T.pNone)}`, ok: `P(hiç yok) = ${pf(T.pNone)}` },
      { label: '② En az 1 başarı: 1 − (1 − p)ⁿ =', ans: T.pAt1, show: pf(T.pAt1), sol: `1 − ${pf(T.pNone)} = ${pf(T.pAt1)}`, ok: `P(en az 1) = ${pf(T.pAt1)} ✓`,
        traps: [[(x) => Math.abs(x - naive) < 0.002, `n·p = ${pf(T.p.mul(T.n))} toplam hatasıdır! Bağımsız denemeler ayrık değildir; 1 − (1−p)ⁿ kullan.`]] },
      { label: `③ Tam k = ${T.k} başarı: C(${T.n},${T.k}) p<sup>${T.k}</sup>(1−p)<sup>${T.n - T.k}</sup> =`, ans: T.pK, show: pf(T.pK), sol: `${C.C(T.n, T.k)}·(${pf(T.p)})^${T.k}·(${pf(T.q)})^${T.n - T.k} = ${pf(T.pK)}`, ok: `P(tam ${T.k}) = ${pf(T.pK)} ✓`,
        traps: [[(x) => Math.abs(x - T.pK.div(C.C(T.n, T.k)).toNumber()) < 0.001, `C(${T.n},${T.k}) = ${C.C(T.n, T.k)} sıralama katsayısını unutma!`]] },
    ]);
  }

  /* ---------------- 7 · Önce çıkma (5 mi 7 mi) & Problem of Points */
  function s7(el, sc) {
    const BP = sc.bp;
    let terms = 1;
    el.innerHTML = `${kick('Önce çıkma & Puan problemi · H5 s.43–48')}<h2>Geometrik seri → P(E) / [P(E) + P(F)]</h2>
    <p>İki adil zar tekrar tekrar atılıyor: toplamın <b>${BP.s1}</b> (olasılık ${BP.pE.html()}) gelmesi toplamın <b>${BP.s2}</b> (olasılık ${BP.pF.html()}) gelmesinden önce mi olur? İlk n−1 atışta ikisi de gelmez (olasılık r = ${BP.pNeither.html()}), n. atışta ${BP.s1} gelir. Adım adım terim ekle:</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:6px">
        <span>Gösterilen atış sayısı: <b id="k7">1</b></span>
        <span class="w-row"><button class="btn primary sm" id="add7">+1 atış ▶</button><button class="btn ghost sm" id="add57">+5 atış</button><button class="btn ghost sm" id="inf7">∞ limiti gör</button><button class="btn ghost sm" id="rst7">Başa dön</button></span>
      </div>
      <svg class="w-chart" id="c7" viewBox="0 0 640 165" role="img" aria-label="Geometrik seri kümülatif toplamı"></svg>
      <p id="t7" class="w-note" style="margin-bottom:0"></p>
    </div>
    <p><b>Puan problemi (Problem of Points, H5 s.46–48):</b> A'nın kazanması için <b>n = ${BP.pn}</b> başarı, B için <b>m = ${BP.pm}</b> başarısızlık gerekiyor (başarı olasılığı <b>p = ${pf(BP.pp)}</b>). İlk <b>m + n − 1</b> denemede en az n başarı olması gerek ve yeter koşuldur.</p>
    ${qslots(3)}`;

    const pEn = BP.pE.toNumber(), rN = BP.pNeither.toNumber(), lim = BP.pBefore.toNumber();
    function draw() {
      $(el, '#k7').textContent = terms >= 99 ? '∞' : terms;
      const showN = Math.min(terms, 12);
      const cum = [];
      let s = 0;
      for (let i = 1; i <= showN; i++) { s += Math.pow(rN, i - 1) * pEn; cum.push(s); }
      const W = 640, H = 165, L = 44, R = 16, T0 = 16, B = 28;
      const ymax = Math.max(lim * 1.25, 0.25);
      const Y = (v) => H - B - (v / ymax) * (H - B - T0);
      const bw = (W - L - R) / 12;
      let g = `<line x1="${L}" x2="${W - R}" y1="${Y(lim)}" y2="${Y(lim)}" stroke="var(--c-acc)" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<text x="${W - R - 4}" y="${Y(lim) - 5}" text-anchor="end" style="fill:var(--c-acc);font-weight:700">limit = P(E)/[P(E)+P(F)] = ${BP.pBefore.html()} (≈${lim.toFixed(4)})</text>`;
      g += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--ink)"/>`;
      for (let i = 0; i < showN; i++) {
        const x = L + i * bw + bw * 0.14, w = bw * 0.72, y = Y(cum[i]);
        g += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, H - B - y)}" rx="3" fill="var(--good)" opacity=".75"/>`;
        g += `<text x="${x + w / 2}" y="${H - B + 15}" text-anchor="middle">${i + 1}</text>`;
      }
      g += `<text x="${L - 6}" y="${Y(lim) + 4}" text-anchor="end">${lim.toFixed(2)}</text>`;
      $(el, '#c7').innerHTML = g;
      const curSum = terms >= 99 ? lim : cum[cum.length - 1];
      $(el, '#t7').innerHTML = terms >= 99
        ? `Sonsuz geometrik seri: (${BP.pE.html()}) / (1 − ${BP.pNeither.html()}) = <b>${BP.pBefore.html()} ≈ ${lim.toFixed(4)}</b> (H5 s.44–45).`
        : `İlk ${showN} atış toplamı: <b>${curSum.toFixed(4)}</b> · limite kalan: ${(lim - curSum).toFixed(4)}`;
    }
    $(el, '#add7').onclick = () => { terms = Math.min(12, terms + 1); draw(); };
    $(el, '#add57').onclick = () => { terms = Math.min(12, terms + 5); draw(); };
    $(el, '#inf7').onclick = () => { terms = 99; draw(); };
    $(el, '#rst7').onclick = () => { terms = 1; draw(); };
    draw();

    chain(el, [
      { label: `① İki zarda ${BP.s1}'in ${BP.s2}'den önce gelme olasılığı P(E)/[P(E)+P(F)] =`, ans: BP.pBefore, show: BP.pBefore.html(),
        sol: `(${BP.pE.html()}) / (${BP.pE.html()} + ${BP.pF.html()}) = ${BP.pBefore.html()}`, ok: `P(${BP.s1} önce ${BP.s2}) = ${BP.pBefore.html()} ≈ ${BP.pBefore.dec(4)} ✓` },
      { label: `② Puan problemi (n=${BP.pn}, m=${BP.pm}): bakılacak deneme sayısı m + n − 1 =`, ans: F(BP.tot), show: String(BP.tot),
        sol: `${BP.pm} + ${BP.pn} − 1 = ${BP.tot}`, ok: `m + n − 1 = ${BP.tot} deneme`,
        traps: [[(x) => x === BP.pn + BP.pm, 'm + n değil, m + n − 1!']] },
      { label: `③ Puan problemi P(${BP.pn},${BP.pm}) = Σ<sub>k=${BP.pn}..${BP.tot}</sub> C(${BP.tot},k)(${pf(BP.pp)})<sup>k</sup>(${pf(ONE.sub(BP.pp))})<sup>${BP.tot}−k</sup> =`, ans: BP.pPts, show: BP.pPts.html(),
        sol: `P(${BP.pn},${BP.pm}) = ${BP.pPts.html()} (≈${BP.pPts.dec(4)})`, ok: `P(${BP.pn},${BP.pm}) = ${BP.pPts.html()} ≈ ${BP.pPts.dec(4)} ✓` },
    ]);
  }

  /* ---------------- 8 · Sıra sende · Gambler's Ruin */
  function s8(el, sc) {
    const G = sc.gambler;
    let pSl = G.p.toNumber();
    el.innerHTML = `${kick(sc.def ? 'Sıra sende · Ders notu H5 s.56' : 'Sıra sende · Gambler\'s Ruin')}<h2>Küçük bir avantaj serveti nasıl değiştirir?</h2>
    <p>A <b>i = ${G.i}</b>, B <b>${G.B}</b> birimle başlıyor (toplam <b>N = ${G.N}</b>). Her atışta tura (olasılık p) gelirse A +1, yazı (q = 1 − p) gelirse A −1. İlk atışa koşullayınca P<sub>i</sub> = pP<sub>i+1</sub> + qP<sub>i−1</sub> (Eq. 4.2) ⇒ Eq. (4.5):</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <span>Para eğilimi: <b>p = <span id="v8p">${f2(pSl)}</span></b> (q/p = <span id="v8r"></span>)</span>
        <span class="w-row"><button class="btn ghost sm" id="b8fair">Adil (p = 0.50)</button><button class="btn primary sm" id="b8not">Soru (p = ${f2(G.p.toNumber())})</button></span>
      </div>
      <input type="range" id="r8p" min="0.35" max="0.65" step="0.01" value="${pSl}" aria-label="tura olasılığı p">
      <svg class="w-chart" id="c8" viewBox="0 0 640 200" role="img" aria-label="Başlangıç servetine göre kazanma olasılığı eğrisi"></svg>
      <p id="t8" style="margin-bottom:0"></p>
    </div>
    <p><b>Adım adım hesapla</b> (i = ${G.i}, B = ${G.B}, p = ${pf(G.p)}):</p>
    ${qslots(3)}<div id="done8"></div>`;

    const calcP = (k, p) => (Math.abs(p - 0.5) < 1e-6 ? k / G.N : (1 - Math.pow((1 - p) / p, k)) / (1 - Math.pow((1 - p) / p, G.N)));
    function draw() {
      $(el, '#r8p').value = pSl;
      $(el, '#v8p').textContent = f2(pSl);
      $(el, '#v8r').textContent = ((1 - pSl) / pSl).toFixed(3);
      const W = 640, H = 200, L = 44, R = 18, T0 = 16, B = 32;
      const X = (k) => L + (k / G.N) * (W - L - R), Y = (v) => H - B - v * (H - B - T0);
      let g = '';
      for (let j = 0; j <= 4; j++) { const v = j * 0.25; g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v.toFixed(2)}</text>`; }
      // Adil referans doğrusu
      g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(G.N)}" y2="${Y(1)}" stroke="var(--muted)" stroke-dasharray="5 4"/>`;
      const pts = [];
      for (let k = 0; k <= G.N; k++) pts.push(`${X(k).toFixed(1)},${Y(calcP(k, pSl)).toFixed(1)}`);
      g += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2.6"/>`;
      const pi = calcP(G.i, pSl);
      g += `<line x1="${X(G.i)}" x2="${X(G.i)}" y1="${Y(0)}" y2="${Y(pi)}" stroke="var(--good)" stroke-dasharray="3 3"/>`;
      g += `<circle cx="${X(G.i)}" cy="${Y(pi)}" r="6" fill="var(--good)" stroke="var(--card)" stroke-width="2"/>`;
      g += `<text x="${X(G.i) + 10}" y="${Math.max(26, Y(pi) - 6)}" style="fill:var(--good);font-weight:700">P_${G.i} = ${pi.toFixed(4)}</text>`;
      [0, G.i, G.N].forEach((k) => { g += `<text x="${X(k)}" y="${H - B + 16}" text-anchor="middle" style="${k === G.i ? 'fill:var(--good);font-weight:700' : ''}">${k}</text>`; });
      g += `<text x="${W - R}" y="${H - 3}" text-anchor="end">A'nın başlangıç parası i (toplam N = ${G.N})</text>`;
      $(el, '#c8').innerHTML = g;
      $(el, '#t8').innerHTML = `Adil oyunda (kesikli doğru): <b>${G.i}/${G.N} = ${(G.i / G.N).toFixed(4)}</b> · p = <b>${f2(pSl)}</b> iken: <b>${pi.toFixed(4)}</b>.`;
    }
    $(el, '#r8p').oninput = (e) => { pSl = +e.target.value; draw(); };
    $(el, '#b8fair').onclick = () => { pSl = 0.5; draw(); };
    $(el, '#b8not').onclick = () => { pSl = G.p.toNumber(); draw(); };
    draw();

    const wrongRatio = G.p.div(G.q).toNumber();
    chain(el, [
      { label: '① Toplam para N = i + B =', ans: F(G.N), show: String(G.N), sol: `${G.i} + ${G.B} = ${G.N}`, ok: `N = ${G.N}`,
        traps: [[(x) => x === G.B, `Bu yalnızca B'nin parası (${G.B}). N = i + B = ${G.i} + ${G.B} = ${G.N}.`]] },
      { label: '② Formüldeki oran q / p =', ans: G.ratio, show: G.ratio.html(), sol: `(${pf(G.q)}) / (${pf(G.p)}) = ${G.ratio.html()}`, ok: `q / p = ${G.ratio.html()}`,
        traps: [[(x) => Math.abs(x - wrongRatio) < 0.005, `Ters yazmışsın (p/q)! Eq. (4.5)'te oran <b>q/p = ${G.ratio.html()}</b>.`]] },
      { label: `③ P(${G.i}) = [1 − (q/p)<sup>${G.i}</sup>] / [1 − (q/p)<sup>${G.N}</sup>] =`, ans: G.ans, tol: sc.def ? 0.001 : undefined, show: G.ans.dec(4),
        sol: `[1 − (${G.ratio.html()})^${G.i}] / [1 − (${G.ratio.html()})^${G.N}] = ${G.ans.html()} ≈ ${G.ans.dec(4)}${sc.def ? ' (H5 s.56: ≈ .87)' : ''}`,
        ok: `P_${G.i} ≈ ${G.ans.dec(4)}! Adil oyundaki ${G.fair.dec(4)} değerinden ${G.ans.gt(G.fair) ? 'çok daha yüksek' : 'çok daha düşük'}.` },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Özet:</b> ${sc.def ? 'H5 s.56: A = 5, B = 10 iken p = 0.50 → 1/3 ≈ 0.333, ama p = 0.60 olunca kazanma şansı <b>0.8703</b>\'e fırlar!' : `N = ${G.N}, q/p = ${G.ratio.html()} ⇒ P_${G.i} = <b>${G.ans.html()} ≈ ${G.ans.dec(4)}</b>.`}</div>`;
    });
  }

  /* ---------------- 9 · Özet ve tuzak testi */
  function s9(el, sc) {
    el.innerHTML = `${kick('Özet')}<h2>Sınavda 6 altın kural (3.8)</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Tanım:</b> E ve F bağımsız ⇔ P(EF) = P(E)P(F) (veya P(E|F) = P(E)). Tümleyen çiftleri de bağımsızdır (Prop. 4.1).</li>
      <li><b>Bağımsız ≠ Ayrık:</b> Pozitif olasılıklı ayrık olaylar (EF = ∅) <b>her zaman bağımlıdır</b>.</li>
      <li><b>Üç olay:</b> İkili bağımsızlık yetmez; 3 ikili + 1 üçlü olmak üzere <b>4 eşitlik</b> gerekir.</li>
      <li><b>En az bir / Paralel:</b> Tümleyeni al → 1 − Π(1 − p<sub>i</sub>). Seri sistemde → Π p<sub>i</sub>.</li>
      <li><b>Önce çıkma &amp; Puan:</b> Ayrık E, F için P(E önce F) = P(E)/[P(E)+P(F)]. Problem of Points: <b>m + n − 1</b> denemede ≥ n başarı.</li>
      <li><b>Gambler's Ruin:</b> N = i + B, oran <b>q/p</b>; p = 1/2 ise P<sub>i</sub> = i/N, değilse [1 − (q/p)<sup>i</sup>]/[1 − (q/p)<sup>N</sup>].</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score9" class="w-note">0 / ${sc.quiz.length} cevaplandı</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/indep-check">🧮 Bağımsızlık kontrolü</a>
      <a class="btn ghost" href="#/d/indep-systems">🧮 Seri–paralel sistemler</a>
      <a class="btn ghost" href="#/d/indep-trials">🧮 Bağımsız denemeler</a>
      <a class="btn ghost" href="#/t/3.8/kavram">✅ 3.8 kavram testi</a>
    </div>
    <p class="w-note">Kaynak: END252E Week 5 s.24–56; Week 6 s.1–24.</p>`;
    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}` : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · hazırsın 🎯' : ' · kırmızı olanlara tekrar bak'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  function mount(host, o) {
    injectCss();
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
    topic: '3.8',
    title: 'Adım adım: bağımsız olaylar',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { powF, sysRel, pointsProb, gamblerProb, DICE_WAYS },
  });
})();
