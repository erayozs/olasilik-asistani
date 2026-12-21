/* Bölüm 3.8 · Bağımsız olaylar (Independent Events) — problem üreticileri (Week 5–6).
   Kaynak: H5 s.24–56; H6 s.1–24.
   Üç drill (topic: '3.8'):
     1) 'indep-check'   — Bağımsızlık kontrolü: 2×2 çapraz tablo, iki zar / 52 kart / 2 para ve 3 olayda ikili vs üçlü bağımsızlık.
                          Notlar: As & Maça (H5 s.25), 2 para (H5 s.25), 2 zar E={top=7}, F={1.=4}, G={2.=3} (H5 s.27–28).
     2) 'indep-systems' — Seri–paralel sistem güvenilirliği (inline SVG devre şeması ile):
                          Paralel 1 − Π(1 − pᵢ) (H5 s.41–42), seri Π pᵢ (notlarda yok), karma seri–paralel (notlarda yok).
                          Bağımsız doğrulama: tüm 2ⁿ bileşen durumunun tam enumerasyonu.
     3) 'indep-trials'  — Bağımsız denemeler:
                          • at-least-one: 1 − (1−p)ⁿ ve C(n,k)pᵏ(1−p)ⁿ⁻ᵏ (H5 s.32–35)
                          • before: ayrık E, F için P(E, F'den önce) = P(E)/(P(E)+P(F)) (H5 s.43–45; notlar: 5 önce 7 = 2/5)
                          • points: Problem of Points Pₙ,ₘ (H5 s.46–48; doğrulama: özyinelemeli DP)
                          • gambler: Gambler's Ruin Eq. (4.5) (H5 s.49–56; notlar: A=5, B=10, p=1/2 → 1/3 ve p=0.6 → 59049/67849 ≈ 0.8703;
                                     doğrulama: tam Frac lineer denklem sistemi Pᵢ = pPᵢ₊₁ + qPᵢ₋₁)
                          • channel: Gürültülü ikili iletişim kanalı (H5 s.36–40; doğrulama: 16 durum enumerasyonu).

   Tüm hesaplar tam kesirle (PT.F / PT.Frac) ve iki bağımsız yoldan doğrulanarak yapılır.
   Test için dışarı açılan: PT.drills[id].lib ve her egzersizde ex.data. */
(function () {
  'use strict';
  const PT = window.PT;
  const Frac = PT.Frac;
  const C = PT.comb;
  const F = (a, b) => (b === undefined ? PT.F(a) : new Frac(a, b));
  const ZERO = F(0), ONE = F(1);

  // ------------------------------------------------------------------ ortak yardımcılar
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
  const fd = (x) => {
    x = F(x);
    return x.isInt() ? x.html() : `${x.html()} (≈${x.dec(4)})`;
  };
  const opt = (html, correct) => ({ html, correct: !!correct });
  const NUM = (prompt, fields, explain, extra) => Object.assign({ kind: 'number', prompt, fields, explain }, extra || {});
  const CH = (prompt, right, wrongs, explain, extra) => {
    const all = [right].concat(wrongs);
    if (new Set(all).size !== all.length) throw new Error('duplicate options: ' + all.join(' | '));
    return Object.assign({ kind: 'choice', prompt, options: all.map((h, i) => opt(h, i === 0)), explain }, extra || {});
  };
  const NUMNOTE = '<p class="muted">Olasılıkları <b>kesir</b> (örn. 2/5) ya da <b>4 ondalık</b> (örn. 0.4) olarak gir.</p>';

  // ------------------------------------------------------------------ devre SVG (indep-systems için)
  function circuitSvg(topo, ps) {
    const W = 380, H = topo === 'parallel' ? 40 + ps.length * 36 : topo === 'series' ? 110 : 165;
    const lbl = (i) => `B${i + 1}: ${pf(ps[i])}`;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;margin:0 auto">`;
    const wire = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="2"/>`;
    const box = (x, y, w, h, txt) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="1.8"/>` +
      `<text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" style="font:600 11.5px var(--mono);fill:var(--ink)">${txt}</text>`;
    const term = (x, y, t) =>
      `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--good)"/><text x="${x}" y="${y - 10}" text-anchor="middle" style="font:700 13px var(--font);fill:var(--good)">${t}</text>`;

    if (topo === 'parallel') {
      const mid = H / 2, xL = 70, xR = 310;
      s += wire(24, mid, xL, mid) + wire(xR, mid, W - 24, mid);
      const yTop = 28, yBot = 28 + (ps.length - 1) * 36;
      s += wire(xL, yTop, xL, yBot) + wire(xR, yTop, xR, yBot);
      ps.forEach((_, i) => {
        const y = 28 + i * 36;
        s += wire(xL, y, 130, y) + wire(250, y, xR, y) + box(130, y - 13, 120, 26, lbl(i));
      });
      s += term(24, mid, 'A') + term(W - 24, mid, 'B');
    } else if (topo === 'series') {
      const y = H / 2, n = ps.length, bw = 72, gap = (W - 60 - n * bw) / (n + 1);
      let x = 24;
      ps.forEach((_, i) => {
        const bx = 30 + gap + i * (bw + gap);
        s += wire(x, y, bx, y) + box(bx, y - 14, bw, 28, lbl(i));
        x = bx + bw;
      });
      s += wire(x, y, W - 24, y) + term(24, y, 'A') + term(W - 24, y, 'B');
    } else if (topo === 'par-of-ser') {
      // Üst kol: B1 — B2 (seri); Alt kol: B3 (veya B3 — B4 seri)
      const mid = H / 2, y1 = 44, y2 = H - 44, xL = 62, xR = W - 62;
      s += wire(22, mid, xL, mid) + wire(xR, mid, W - 22, mid) + wire(xL, y1, xL, y2) + wire(xR, y1, xR, y2);
      s += wire(xL, y1, 90, y1) + box(90, y1 - 14, 86, 28, lbl(0)) + wire(176, y1, 204, y1) + box(204, y1 - 14, 86, 28, lbl(1)) + wire(290, y1, xR, y1);
      if (ps.length === 3) {
        s += wire(xL, y2, 140, y2) + box(140, y2 - 14, 100, 28, lbl(2)) + wire(240, y2, xR, y2);
      } else {
        s += wire(xL, y2, 90, y2) + box(90, y2 - 14, 86, 28, lbl(2)) + wire(176, y2, 204, y2) + box(204, y2 - 14, 86, 28, lbl(3)) + wire(290, y2, xR, y2);
      }
      s += term(22, mid, 'A') + term(W - 22, mid, 'B');
    } else {
      // ser-of-par: B1 — (B2 || B3)  veya  (B1 || B2) — (B3 || B4)
      const mid = H / 2, y1 = 44, y2 = H - 44;
      if (ps.length === 3) {
        s += wire(22, mid, 52, mid) + box(52, mid - 14, 86, 28, lbl(0)) + wire(138, mid, 178, mid);
        s += wire(178, y1, 178, y2) + wire(322, y1, 322, y2);
        s += wire(178, y1, 204, y1) + box(204, y1 - 14, 92, 28, lbl(1)) + wire(296, y1, 322, y1);
        s += wire(178, y2, 204, y2) + box(204, y2 - 14, 92, 28, lbl(2)) + wire(296, y2, 322, y2);
        s += wire(322, mid, W - 22, mid);
      } else {
        s += wire(22, mid, 50, mid) + wire(50, y1, 50, y2) + wire(174, y1, 174, y2);
        s += wire(50, y1, 68, y1) + box(68, y1 - 14, 88, 28, lbl(0)) + wire(156, y1, 174, y1);
        s += wire(50, y2, 68, y2) + box(68, y2 - 14, 88, 28, lbl(1)) + wire(156, y2, 174, y2);
        s += wire(174, mid, 206, mid) + wire(206, y1, 206, y2) + wire(330, y1, 330, y2);
        s += wire(206, y1, 224, y1) + box(224, y1 - 14, 88, 28, lbl(2)) + wire(312, y1, 330, y1);
        s += wire(206, y2, 224, y2) + box(224, y2 - 14, 88, 28, lbl(3)) + wire(312, y2, 330, y2);
        s += wire(330, mid, W - 22, mid);
      }
      s += term(22, mid, 'A') + term(W - 22, mid, 'B');
    }
    s += '</svg>';
    return s;
  }

  // ====================================================================================================
  // 1) indep-check — Bağımsızlık kontrolü (tablo, kart/zar, 3 olay)
  // ====================================================================================================
  const TBL_CTX = [
    { intro: 'Bir fabrikada üretilen parçalar vardiya ve kalite kontrol sonucuna göre sınıflandırılmıştır.', r: ['Gündüz (E)', 'Gece (E<sup>c</sup>)'], c: ['Sağlam (F)', 'Kusurlu (F<sup>c</sup>)'], eName: 'Gündüz vardiyası', fName: 'Sağlam parça' },
    { intro: 'Bir üniversitedeki öğrenciler bölüm ve programlama kursu alma durumuna göre sınıflandırılmıştır.', r: ['Endüstri (E)', 'Diğer (E<sup>c</sup>)'], c: ['Kurs aldı (F)', 'Almadı (F<sup>c</sup>)'], eName: 'Endüstri bölümü', fName: 'Kurs almış olmak' },
    { intro: 'Bir anket çalışmasında katılımcılar yaş grubu ve abonelik tercihine göre sınıflandırılmıştır.', r: ['Genç (E)', 'Diğer (E<sup>c</sup>)'], c: ['Abone (F)', 'Abone değil (F<sup>c</sup>)'], eName: 'Genç grubu', fName: 'Abone olmak' },
  ];

  function genTableCheck(rng) {
    const ctx = rng.pick(TBL_CTX);
    const wantIndep = rng.chance(0.5);
    let a, b, c, d, N;
    for (let tries = 0; tries < 500; tries++) {
      if (wantIndep) {
        const r1 = rng.int(2, 5), r2 = rng.int(2, 5);
        const c1 = rng.int(2, 5), c2 = rng.int(2, 5);
        const k = rng.pick([2, 3, 4, 5]);
        a = r1 * c1 * k; b = r1 * c2 * k; c = r2 * c1 * k; d = r2 * c2 * k;
        N = a + b + c + d;
        if (N >= 40 && N <= 250 && a !== b && a !== c) break;
      } else {
        const r1 = rng.int(2, 5), r2 = rng.int(2, 5);
        const c1 = rng.int(2, 5), c2 = rng.int(2, 5);
        const k = rng.pick([2, 3, 4, 5]);
        const delta = rng.pick([-1, 1]) * rng.int(2, 6) * k;
        a = r1 * c1 * k + delta; b = r1 * c2 * k - delta; c = r2 * c1 * k - delta; d = r2 * c2 * k + delta;
        N = a + b + c + d;
        if (a > 0 && b > 0 && c > 0 && d > 0 && N >= 40 && N <= 250) {
          const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N);
          if (pEF.sub(pE.mul(pF)).abs().ge(F('0.035'))) break;
        }
      }
      if (tries === 499) throw new Error('table check gen failed');
    }
    const pE = F(a + b, N), pF = F(a + c, N), pEF = F(a, N), pE_Fc = F(b, N), prod = pE.mul(pF);
    const indep = pEF.eq(prod);
    // bağımsız doğrulama: a*d === b*c ⇔ bağımsız
    if (indep !== (a * d === b * c)) throw new Error('table cross-product mismatch');
    const pEgivenF = pEF.div(pF);
    if (indep !== pEgivenF.eq(pE)) throw new Error('table cond prob mismatch');

    const tblViz = {
      type: 'matrix',
      caption: `Çapraz tablo (toplam N = ${N})`,
      corner: 'Olay',
      rowLabels: [ctx.r[0], ctx.r[1], 'Toplam'],
      colLabels: [ctx.c[0], ctx.c[1], 'Toplam'],
      cells: [[a, b, a + b], [c, d, c + d], [a + c, b + d, N]],
      cls: [['hl', '', ''], ['', '', ''], ['', '', 'sel']],
    };
    const steps = [
      NUM(
        `<b>Marjinal ve kesişim olasılıkları.</b> Tablodan P(E), P(F) ve P(EF) değerlerini hesapla. ${NUMNOTE}`,
        [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
        `P(E) = ${a + b}/${N} = <b>${fd(pE)}</b>, P(F) = ${a + c}/${N} = <b>${fd(pF)}</b>, P(EF) = ${a}/${N} = <b>${fd(pEF)}</b>.`,
        { hint: `Satır toplamı ${a + b}, sütun toplamı ${a + c}, sol üst hücre ${a}; hepsini N = ${N}'e böl.` }
      ),
      NUM(
        `<b>Çarpım ve koşullu olasılık.</b> P(E)·P(F) çarpımını ve P(E | F) koşullu olasılığını hesapla.`,
        [{ label: 'P(E)·P(F)', answer: prod }, { label: 'P(E | F)', answer: pEgivenF }],
        `P(E)·P(F) = (${pE.html()})(${pF.html()}) = <b>${fd(prod)}</b>.<br>P(E | F) = ${a}/${a + c} = <b>${fd(pEgivenF)}</b>.`
      ),
      CH(
        `<b>Bağımsızlık kararı.</b> E ve F olayları bağımsız mıdır?`,
        indep ? `Evet, bağımsızdır: P(EF) = P(E)P(F) = ${prod.html()} ve P(E|F) = P(E)` : `Hayır, bağımlıdır: P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()}`,
        [
          indep ? `Hayır, bağımlıdır: P(EF) ≠ P(E)P(F)` : `Evet, bağımsızdır: ikisi de pozitif olasılıklıdır`,
          `Evet, bağımsızdır çünkü ayrık değiller`,
          `Hayır, çünkü P(E) + P(F) ≠ 1`,
        ],
        indep
          ? `Tanım (Eq. 4.1, H5 s.24): P(EF) = ${pEF.html()} = P(E)P(F) olduğundan E ve F <b>bağımsızdır</b>. (Prop. 4.1 ile E ve F<sup>c</sup> de bağımsızdır: P(EF<sup>c</sup>) = ${pE_Fc.html()} = P(E)P(F<sup>c</sup>).)`
          : `P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()} (ve P(E|F) = ${pEgivenF.html()} ≠ P(E) = ${pE.html()}) olduğundan E ve F <b>bağımlıdır</b>.`
      ),
      NUM(
        `<b>Tümleyenle kesişim (Prop. 4.1 kontrolü).</b> P(E ∩ F<sup>c</sup>) olasılığı nedir?`,
        [{ label: 'P(EF<sup>c</sup>)', answer: pE_Fc }],
        `Tablodan P(EF<sup>c</sup>) = ${b}/${N} = <b>${fd(pE_Fc)}</b>.` +
          (indep ? ` Bağımsızlık nedeniyle bu aynı zamanda P(E)P(F<sup>c</sup>) = (${pE.html()})(${ONE.sub(pF).html()}) = ${pE_Fc.html()} verir (H5 s.26).` : ` Bağımlı olduklarından bu değer P(E)P(F<sup>c</sup>) = ${pE.mul(ONE.sub(pF)).html()} değerinden farklıdır.`)
      ),
    ];
    return {
      title: 'Bağımsızlık kontrolü · Çapraz tablo',
      statement: `<p>${ctx.intro} E = “${ctx.eName}”, F = “${ctx.fName}” olsun. Tablodaki sayımlardan E ve F'nin bağımsız olup olmadığını test et.</p>`,
      viz: tblViz,
      steps,
      solution: `<div class="model">P(E) = ${fd(pE)}, P(F) = ${fd(pF)}, P(E)P(F) = ${fd(prod)}, P(EF) = ${fd(pEF)} ⇒ <b>${indep ? 'BAĞIMSIZ' : 'BAĞIMLI'}</b></div>`,
      data: { scenario: 'table', counts: [[a, b], [c, d]], N, pE, pF, pEF, prod, pEgivenF, pE_Fc, indep },
    };
  }

  function genDiceCardCheck(rng, notes) {
    if (notes) {
      const which = rng.pick(['cards', 'coins']);
      if (which === 'cards') {
        const pE = F(4, 52), pF = F(13, 52), pEF = F(1, 52), prod = pE.mul(pF);
        if (!pEF.eq(prod)) throw new Error('cards check');
        return {
          title: 'Bağımsızlık · 52 iskambil kartı (H5 s.25)',
          statement: '<p>52 kartlık standart bir desteden rastgele 1 kart seçiliyor. <b>E</b> = kartın As (ace) olması, <b>F</b> = kartın Maça (spade) olması. E ve F bağımsız mıdır?</p>',
          viz: { type: 'venn', sets: ['As (E)', 'Maça (F)'], regions: { A: '3/52', B: '12/52', AB: '1/52', N: '36/52' }, highlight: ['AB'], caption: '52 kart: As ve Maça' },
          steps: [
            NUM(`<b>Olasılıklar.</b> P(E), P(F) ve P(EF) değerlerini gir. ${NUMNOTE}`,
              [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
              'Destede 4 As, 13 Maça ve 1 Maça Ası var: P(E) = 4/52 = 1/13, P(F) = 13/52 = 1/4, P(EF) = 1/52 (H5 s.25).'),
            CH('<b>Karar.</b> P(EF) = P(E)P(F) sağlanıyor mu?',
              'Evet: (4/52)(13/52) = 1/52 = P(EF) ⇒ E ve F bağımsızdır',
              ['Hayır: ortak kart (Maça Ası) olduğu için bağımlıdırlar', 'Hayır: ayrık olmadıkları için bağımsız olamazlar', 'Karar vermek için koşullu olasılık gerekir'],
              'P(EF) = 1/52 = (1/13)(1/4) = P(E)P(F). Kartın Maça olduğunu bilmek As olma olasılığını değiştirmez: 1/13 = 4/52.'),
          ],
          solution: '<div class="model">P(EF) = 1/52 = (4/52)(13/52) = P(E)P(F) ⇒ <b>BAĞIMSIZ</b> (H5 s.25)</div>',
          data: { scenario: 'cards', pE, pF, pEF, prod, indep: true },
        };
      }
      const pE = F(1, 2), pF = F(1, 2), pEF = F(1, 4), prod = pE.mul(pF);
      return {
        title: 'Bağımsızlık · İki madeni para (H5 s.25)',
        statement: '<p>İki adil madeni para atılıyor; 4 sonuç {(H,H), (H,T), (T,H), (T,T)} eşit olasıdır. <b>E</b> = ilk paranın tura (H) gelmesi, <b>F</b> = ikinci paranın yazı (T) gelmesi. E ve F bağımsız mıdır?</p>',
        viz: { type: 'matrix', caption: '4 eşit olası sonuç', corner: '1.↓ / 2.→', rowLabels: ['H (E)', 'T'], colLabels: ['H', 'T (F)'], cells: [['(H,H)', '(H,T)'], ['(T,H)', '(T,T)']], cls: [['', 'hl'], ['', '']] },
        steps: [
          NUM(`<b>Olasılıklar.</b> P(E), P(F) ve P(EF) değerlerini gir. ${NUMNOTE}`,
            [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
            'E = {(H,H),(H,T)} ⇒ P(E) = 2/4 = 1/2; F = {(H,T),(T,T)} ⇒ P(F) = 2/4 = 1/2; EF = {(H,T)} ⇒ P(EF) = 1/4 (H5 s.25).'),
          CH('<b>Karar.</b> E ve F bağımsız mıdır?',
            'Evet: P(EF) = 1/4 = (1/2)(1/2) = P(E)P(F)',
            ['Hayır: ortak sonuç (H,T) olduğu için bağımlı', 'Hayır: P(E) + P(F) = 1 olduğu için ayrık', 'Karar verilemez'],
            'P(EF) = 1/4 = P(E)P(F) ⇒ bağımsız. Ortak sonuç olması bağımsızlıkla çelişmez — tam tersine, bağımsız iki pozitif olayın kesişimi sıfır olamaz!'),
        ],
        solution: '<div class="model">P(EF) = 1/4 = (1/2)(1/2) = P(E)P(F) ⇒ <b>BAĞIMSIZ</b> (H5 s.25)</div>',
        data: { scenario: 'coins', pE, pF, pEF, prod, indep: true },
      };
    }
    // Rastgele iki zar senaryosu
    const defs = [
      { eText: 'zarların toplamı 7', eFn: (i, j) => i + j === 7, fText: 'ilk zar 4', fFn: (i) => i === 4 },
      { eText: 'zarların toplamı 7', eFn: (i, j) => i + j === 7, fText: 'ilk zar çift', fFn: (i) => i % 2 === 0 },
      { eText: 'zarların toplamı 8', eFn: (i, j) => i + j === 8, fText: 'ilk zar 4', fFn: (i) => i === 4 },
      { eText: 'zarların toplamı 6', eFn: (i, j) => i + j === 6, fText: 'ilk zar 2', fFn: (i) => i === 2 },
      { eText: 'zarların toplamı çift', eFn: (i, j) => (i + j) % 2 === 0, fText: 'ilk zar tek', fFn: (i) => i % 2 === 1 },
      { eText: 'en az bir zar 6', eFn: (i, j) => i === 6 || j === 6, fText: 'ilk zar 6', fFn: (i) => i === 6 },
      { eText: 'ilk zar ≤ 3', eFn: (i) => i <= 3, fText: 'ikinci zar ≥ 5', fFn: (_, j) => j >= 5 },
      { eText: 'zarların toplamı 9', eFn: (i, j) => i + j === 9, fText: 'ilk zar ≤ 2', fFn: (i) => i <= 2 },
    ];
    const spec = rng.pick(defs);
    const ePts = [], fPts = [], efPts = [];
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
      const e = spec.eFn(i, j), f = spec.fFn(i, j);
      if (e) ePts.push([i, j]);
      if (f) fPts.push([i, j]);
      if (e && f) efPts.push([i, j]);
    }
    const pE = F(ePts.length, 36), pF = F(fPts.length, 36), pEF = F(efPts.length, 36), prod = pE.mul(pF);
    const indep = pEF.eq(prod);
    const disjoint = efPts.length === 0;
    return {
      title: 'Bağımsızlık kontrolü · İki adil zar',
      statement: `<p>İki adil zar atılıyor (36 eşit olası sonuç). <b>E</b> = “${spec.eText}”, <b>F</b> = “${spec.fText}” olsun. E ve F bağımsız mıdır?</p>`,
      viz: { type: 'dice', highlight: ePts, given: fPts, caption: 'Yeşil = E, mavi = F, koyu yeşil = EF' },
      steps: [
        NUM(`<b>Olasılıklar.</b> 6×6 tablodan sayarak P(E), P(F) ve P(EF) değerlerini hesapla. ${NUMNOTE}`,
          [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(EF)', answer: pEF }],
          `|E| = ${ePts.length} ⇒ P(E) = ${fd(pE)}; |F| = ${fPts.length} ⇒ P(F) = ${fd(pF)}; |EF| = ${efPts.length} ⇒ P(EF) = ${fd(pEF)}.`),
        NUM('<b>Çarpım kontrolü.</b> P(E)·P(F) değerini hesapla.',
          [{ label: 'P(E)·P(F)', answer: prod }],
          `P(E)·P(F) = (${pE.html()})(${pF.html()}) = <b>${fd(prod)}</b>.`),
        CH('<b>Karar.</b> E ve F bağımsız mıdır?',
          indep ? `Evet, bağımsızdır: P(EF) = ${pEF.html()} = P(E)P(F)` : `Hayır, bağımlıdır: P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()}`,
          [
            indep ? 'Hayır, bağımlıdır: iki zar aynı toplamı etkiler' : 'Evet, bağımsızdır: iki zar birbirinden bağımsız atılır',
            disjoint ? 'Evet, ayrık oldukları için bağımsızdırlar' : 'Hayır, çünkü kesişimleri boş değil',
            'Karar vermek için üçüncü bir olay gerekir',
          ],
          indep
            ? `P(EF) = ${pEF.html()} = P(E)P(F) olduğundan E ve F <b>bağımsızdır</b>.`
            : (disjoint ? `EF = ∅ (ayrık!) ⇒ P(EF) = 0 ≠ ${prod.html()}. Pozitif olasılıklı ayrık olaylar asla bağımsız olamaz!` : `P(EF) = ${pEF.html()} ≠ P(E)P(F) = ${prod.html()} ⇒ <b>bağımlıdır</b>.`),
          { keepOrder: false }
        ),
      ],
      solution: `<div class="model">P(E) = ${pE.html()}, P(F) = ${pF.html()}, P(E)P(F) = ${prod.html()}, P(EF) = ${pEF.html()} ⇒ <b>${indep ? 'BAĞIMSIZ' : 'BAĞIMLI'}</b></div>`,
      data: { scenario: 'dice', eCount: ePts.length, fCount: fPts.length, efCount: efPts.length, pE, pF, pEF, prod, indep, disjoint },
    };
  }

  function genTripleCheck(rng, notes) {
    // notes: H5 s.27 (2 zar: E={top=7}, F={1.=4}, G={2.=3})
    // rastgele: (a) 2 zar top=7, 1.=a, 2.=7-a (ikili bağımsız ama üçlü değil), (b) 2 para E={1.H}, F={2.H}, G={aynı yüz} (ikili ama üçlü değil),
    // (c) 3 para E={1.H}, F={2.H}, G={3.H} (tam üçlü bağımsız)
    const kind = notes ? 'dice7' : rng.pick(['dice7', 'coins-xor', 'coins-indep']);
    let stmt, viz, pE, pF, pG, pEF, pEG, pFG, pEFG, pairwise, mutual, eName, fName, gName;
    if (kind === 'dice7') {
      const a = notes ? 4 : rng.int(1, 6), b = 7 - a;
      eName = 'toplam 7'; fName = `1. zar ${a}`; gName = `2. zar ${b}`;
      stmt = `<p>İki adil zar atılıyor (36 eşit olası sonuç). <b>E</b> = {zarların toplamı 7}, <b>F</b> = {ilk zar ${a}}, <b>G</b> = {ikinci zar ${b}} olsun. ${notes ? '<i>(Ders notu H5 s.27)</i>' : ''}</p>`;
      let nE = 0, nF = 0, nG = 0, nEF = 0, nEG = 0, nFG = 0, nEFG = 0;
      const ePts = [], fgPts = [];
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
        const e = i + j === 7, f = i === a, g = j === b;
        if (e) { nE++; ePts.push([i, j]); }
        if (f) nF++;
        if (g) nG++;
        if (e && f) nEF++;
        if (e && g) nEG++;
        if (f && g) { nFG++; fgPts.push([i, j]); }
        if (e && f && g) nEFG++;
      }
      pE = F(nE, 36); pF = F(nF, 36); pG = F(nG, 36);
      pEF = F(nEF, 36); pEG = F(nEG, 36); pFG = F(nFG, 36); pEFG = F(nEFG, 36);
      viz = { type: 'dice', highlight: ePts, given: fgPts, caption: `Yeşil = E (toplam 7), mavi/koyu = FG = {(${a},${b})}` };
    } else if (kind === 'coins-xor') {
      eName = '1. para tura'; fName = '2. para tura'; gName = 'iki para aynı yüz';
      stmt = '<p>İki adil madeni para atılıyor ({HH, HT, TH, TT}). <b>E</b> = {1. para tura}, <b>F</b> = {2. para tura}, <b>G</b> = {iki para da aynı yüz (HH veya TT)} olsun. E, F, G ikili ve üçlü olarak bağımsız mıdır?</p>';
      const S = [[1, 1], [1, 0], [0, 1], [0, 0]];
      const cnt = (fn) => S.filter(fn).length;
      pE = F(cnt(([x]) => x === 1), 4); pF = F(cnt(([, y]) => y === 1), 4); pG = F(cnt(([x, y]) => x === y), 4);
      pEF = F(cnt(([x, y]) => x === 1 && y === 1), 4);
      pEG = F(cnt(([x, y]) => x === 1 && x === y), 4);
      pFG = F(cnt(([x, y]) => y === 1 && x === y), 4);
      pEFG = F(cnt(([x, y]) => x === 1 && y === 1 && x === y), 4);
      viz = { type: 'matrix', caption: 'İki para örnek uzayı', corner: '1.↓ / 2.→', rowLabels: ['H (E)', 'T'], colLabels: ['H (F)', 'T'], cells: [['HH (G)', 'HT'], ['TH', 'TT (G)']], cls: [['hl', ''], ['', 'sel']] };
    } else {
      eName = '1. para tura'; fName = '2. para tura'; gName = '3. para tura';
      stmt = '<p>Üç adil madeni para atılıyor (8 eşit olası sonuç). <b>E</b> = {1. para tura}, <b>F</b> = {2. para tura}, <b>G</b> = {3. para tura} olsun. E, F ve G ikili ve üçlü olarak bağımsız mıdır?</p>';
      const S = [];
      for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) S.push([x, y, z]);
      const cnt = (fn) => S.filter(fn).length;
      pE = F(cnt(([x]) => x === 1), 8); pF = F(cnt(([, y]) => y === 1), 8); pG = F(cnt(([,, z]) => z === 1), 8);
      pEF = F(cnt(([x, y]) => x === 1 && y === 1), 8);
      pEG = F(cnt(([x,, z]) => x === 1 && z === 1), 8);
      pFG = F(cnt(([, y, z]) => y === 1 && z === 1), 8);
      pEFG = F(cnt(([x, y, z]) => x === 1 && y === 1 && z === 1), 8);
      viz = { type: 'venn', sets: ['E (1.H)', 'F (2.H)', 'G (3.H)'], regions: { A: '1/8', B: '1/8', C: '1/8', AB: '1/8', AC: '1/8', BC: '1/8', ABC: '1/8', N: '1/8' }, highlight: ['ABC'], caption: '8 eşit olası sonuç' };
    }
    pairwise = pEF.eq(pE.mul(pF)) && pEG.eq(pE.mul(pG)) && pFG.eq(pF.mul(pG));
    const prod3 = pE.mul(pF).mul(pG);
    mutual = pairwise && pEFG.eq(prod3);
    const pEgivenFG = pEFG.div(pFG);

    const steps = [
      NUM(`<b>Tekil olasılıklar.</b> P(E), P(F) ve P(G) değerlerini hesapla. ${NUMNOTE}`,
        [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(G)', answer: pG }],
        `P(E) = <b>${pE.html()}</b> (${eName}), P(F) = <b>${pF.html()}</b> (${fName}), P(G) = <b>${pG.html()}</b> (${gName}).`),
      NUM('<b>İkili kesişimler.</b> P(EF), P(EG) ve P(FG) değerlerini bul.',
        [{ label: 'P(EF)', answer: pEF }, { label: 'P(EG)', answer: pEG }, { label: 'P(FG)', answer: pFG }],
        `P(EF) = ${pEF.html()} = (${pE.html()})(${pF.html()}), P(EG) = ${pEG.html()} = (${pE.html()})(${pG.html()}), P(FG) = ${pFG.html()} = (${pF.html()})(${pG.html()}). Tüm çiftler <b>ikili bağımsız</b>!`),
      NUM('<b>Üçlü kontrol.</b> P(EFG) ve P(E)P(F)P(G) değerlerini hesapla.',
        [{ label: 'P(EFG)', answer: pEFG }, { label: 'P(E)P(F)P(G)', answer: prod3 }],
        `P(EFG) = <b>${pEFG.html()}</b>; P(E)P(F)P(G) = <b>${prod3.html()}</b>. Ayrıca P(E | FG) = ${pEFG.html()}/${pFG.html()} = <b>${pEgivenFG.html()}</b> (P(E) = ${pE.html()} ile karşılaştır).`),
      CH('<b>Sonuç.</b> E, F ve G olayları üçlü olarak bağımsız (mutually independent) mıdır?',
        mutual
          ? `Evet, bağımsızdır: hem üç ikili eşitlik hem de P(EFG) = P(E)P(F)P(G) = ${prod3.html()} sağlanır`
          : `Hayır: ikili bağımsızdırlar ama P(EFG) = ${pEFG.html()} ≠ P(E)P(F)P(G) = ${prod3.html()} (üçlü bağımsız değil)`,
        [
          mutual ? 'Hayır: üç olay asla aynı anda bağımsız olamaz' : 'Evet: üç çiftin her biri bağımsız olduğu için üçü birlikte de bağımsızdır',
          'Hayır: ikili olarak da bağımlıdırlar',
          'Yalnızca P(EFG) kontrolü yeterlidir, ikililere bakmaya gerek yoktur',
        ],
        mutual
          ? 'H5 s.28 tanımındaki 4 eşitliğin tamamı sağlanır ⇒ E, F, G bağımsızdır.'
          : `H5 s.27–28: İkili bağımsızlık üçlü bağımsızlık için <b>yetmez</b>! FG bilindiğinde E'nin olasılığı P(E|FG) = ${pEgivenFG.html()} ≠ P(E) = ${pE.html()} olur.`
      ),
    ];
    return {
      title: `Üç olayın bağımsızlığı · ${kind === 'dice7' ? 'İki zar' : kind === 'coins-xor' ? 'İki para' : 'Üç para'}`,
      statement: stmt,
      viz,
      steps,
      solution: `<div class="model">İkili bağımsız: ${pairwise ? '✓' : '✗'} · P(EFG) = ${pEFG.html()} ${mutual ? '=' : '≠'} P(E)P(F)P(G) = ${prod3.html()} ⇒ <b>${mutual ? 'ÜÇLÜ BAĞIMSIZ' : 'İKİLİ BAĞIMSIZ AMA ÜÇLÜ DEĞİL'}</b></div>`,
      data: { scenario: 'triple', kind, pE, pF, pG, pEF, pEG, pFG, pEFG, prod3, pEgivenFG, pairwise, mutual },
    };
  }

  PT.registerDrill({
    id: 'indep-check',
    topic: '3.8',
    title: 'Bağımsızlık kontrolü (tablo, zar/kart, üçlü)',
    description: 'P(EF) = P(E)P(F) testi, Prop. 4.1 tümleyen kontrolü ve ikili bağımsızlık ≠ üçlü bağımsızlık karşı örneği (H5 s.24–28).',
    options: [
      { key: 'notes', label: 'Ders notundaki örnekleri kullan (As & Maça · 2 para · 2 zar E,F,G)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Senaryo',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'table', label: '2×2 çapraz tablo' },
          { value: 'dice', label: 'Kart / zar / para' },
          { value: 'triple', label: 'Üç olay (ikili vs üçlü)' },
        ],
      },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
      if (opts.notes) {
        const sc = want === 'triple' ? 'triple' : want === 'dice' ? 'dice' : want === 'table' ? 'table' : rng.pick(['dice', 'dice', 'triple']);
        if (sc === 'triple') return genTripleCheck(rng, true);
        if (sc === 'table') return genTableCheck(rng);
        return genDiceCardCheck(rng, true);
      }
      const sc = want || rng.pick(['table', 'dice', 'triple']);
      if (sc === 'table') return genTableCheck(rng);
      if (sc === 'dice') return genDiceCardCheck(rng, false);
      return genTripleCheck(rng, false);
    },
    lib: { genTableCheck, genDiceCardCheck, genTripleCheck },
  });

  // ====================================================================================================
  // 2) indep-systems — Seri–paralel sistem güvenilirliği
  // ====================================================================================================
  // Tüm 2^n durumu sayarak bağımsız doğrulama
  function enumSystem(topo, ps) {
    const n = ps.length;
    const works = (m) => {
      const bit = (i) => (m >> i) & 1;
      if (topo === 'parallel') { for (let i = 0; i < n; i++) if (bit(i)) return true; return false; }
      if (topo === 'series') { for (let i = 0; i < n; i++) if (!bit(i)) return false; return true; }
      if (topo === 'par-of-ser') {
        const top = bit(0) && bit(1);
        const bot = n === 3 ? bit(2) : (bit(2) && bit(3));
        return !!(top || bot);
      }
      // ser-of-par
      if (n === 3) return !!(bit(0) && (bit(1) || bit(2)));
      return !!((bit(0) || bit(1)) && (bit(2) || bit(3)));
    };
    let tot = ZERO;
    for (let m = 0; m < (1 << n); m++) {
      if (!works(m)) continue;
      let w = ONE;
      for (let i = 0; i < n; i++) w = w.mul(((m >> i) & 1) ? ps[i] : ONE.sub(ps[i]));
      tot = tot.add(w);
    }
    return tot;
  }

  function formulaSystem(topo, ps) {
    const prod = (arr) => arr.reduce((a, b) => a.mul(b), ONE);
    const par = (arr) => ONE.sub(prod(arr.map((p) => ONE.sub(p))));
    if (topo === 'parallel') return { rel: par(ps), allFail: prod(ps.map((p) => ONE.sub(p))) };
    if (topo === 'series') return { rel: prod(ps), anyFail: ONE.sub(prod(ps)) };
    if (topo === 'par-of-ser') {
      const b1 = ps[0].mul(ps[1]);
      const b2 = ps.length === 3 ? ps[2] : ps[2].mul(ps[3]);
      return { b1, b2, rel: ONE.sub(ONE.sub(b1).mul(ONE.sub(b2))) };
    }
    if (ps.length === 3) {
      const b2 = par([ps[1], ps[2]]);
      return { b1: ps[0], b2, rel: ps[0].mul(b2) };
    }
    const b1 = par([ps[0], ps[1]]), b2 = par([ps[2], ps[3]]);
    return { b1, b2, rel: b1.mul(b2) };
  }

  const SYS_PS = ['0.5', '0.6', '0.7', '0.75', '0.8', '0.85', '0.9'];

  function genSystem(rng, opts) {
    opts = opts || {};
    let topo, ps;
    if (opts.notes) {
      topo = 'parallel';
      ps = [F('0.8'), F('0.7'), F('0.5')];
    } else {
      const want = opts.topology && opts.topology !== 'mix' ? opts.topology : null;
      topo = want || rng.pick(['parallel', 'series', 'par-of-ser', 'ser-of-par']);
      const n = topo === 'parallel' || topo === 'series' ? rng.pick([3, 3, 4]) : rng.pick([3, 4]);
      for (let t = 0; t < 200; t++) {
        ps = Array.from({ length: n }, () => F(rng.pick(SYS_PS)));
        const R = formulaSystem(topo, ps);
        if (R.rel.gt(F('0.05')) && R.rel.lt(F('0.999'))) break;
      }
    }
    const R = formulaSystem(topo, ps);
    const check = enumSystem(topo, ps);
    if (!R.rel.eq(check)) throw new Error('system reliability enum mismatch');

    const svgViz = { type: 'html', html: `<div class="viz-cap">Devre şeması (akım A → B geçerse çalışır)</div>${circuitSvg(topo, ps)}` };
    const pList = ps.map((p, i) => `p<sub>${i + 1}</sub> = ${pf(p)}`).join(', ');
    let title, stmt, steps, sol;

    if (topo === 'parallel') {
      title = 'Sistem güvenilirliği · Paralel sistem (H5 s.41–42)';
      stmt = `<p>${ps.length} bağımsız bileşenden oluşan bir <b>paralel sistemde</b> (Figure 3.2, H5 s.41) bileşenlerin çalışma olasılıkları ${pList}. Sistemin çalışması için en az bir bileşenin çalışması yeterlidir.</p>`;
      const qs = ps.map((p) => ONE.sub(p));
      steps = [
        CH('<b>Strateji.</b> Paralel sistemde P(en az biri çalışır) nasıl en kolay hesaplanır?',
          'Tümleyenle: 1 − P(tüm bileşenler arızalı) = 1 − Π(1 − p<sub>i</sub>)',
          ['Bileşen olasılıklarını toplayarak: Σ p<sub>i</sub>', 'Bileşen olasılıklarını çarparak: Π p<sub>i</sub>', '1 − Π p<sub>i</sub> formülüyle'],
          'H5 s.42: A<sub>i</sub> = i. bileşen çalışır ⇒ P(sistem çalışır) = 1 − P(∩ A<sub>i</sub><sup>c</sup>) = 1 − Π(1 − p<sub>i</sub>) (bağımsızlıkla).'),
        NUM(`<b>Tüm bileşenlerin arızalanması.</b> P(∩ A<sub>i</sub><sup>c</sup>) = Π(1 − p<sub>i</sub>) nedir? ${NUMNOTE}`,
          [{ label: 'P(hepsi arızalı)', answer: R.allFail }],
          `Arıza olasılıkları ${qs.map(pf).join(', ')} ⇒ çarpım = ${qs.map(pf).join(' × ')} = <b>${fd(R.allFail)}</b>.`),
        NUM('<b>Sistem güvenilirliği.</b> P(sistem çalışır) = 1 − P(hepsi arızalı) nedir?',
          [{ label: 'P(çalışır)', answer: R.rel }],
          `1 − ${pf(R.allFail)} = <b>${fd(R.rel)}</b>. Paralel yedekleme güvenilirliği her tek bileşenin üzerine çıkarır.`),
      ];
      sol = `<div class="model">P(çalışır) = 1 − ${qs.map(pf).join('·')} = 1 − ${pf(R.allFail)} = <b>${fd(R.rel)}</b></div>`;
    } else if (topo === 'series') {
      title = 'Sistem güvenilirliği · Seri sistem (notlarda yok)';
      stmt = `<p>${ps.length} bağımsız bileşen <b>seri</b> bağlıdır (${pList}). Akımın A'dan B'ye geçmesi için <b>tüm bileşenlerin</b> aynı anda çalışması gerekir. <i>(Seri sistem notlarda ayrıca verilmez; bağımsızlık tanımının doğrudan sonucudur.)</i></p>`;
      steps = [
        CH('<b>Çalışma koşulu.</b> Seri sistem ne zaman çalışır?',
          'Tüm bileşenler çalışırsa: P(∩ A<sub>i</sub>) = Π p<sub>i</sub>',
          ['En az bir bileşen çalışırsa: 1 − Π(1 − p<sub>i</sub>)', 'Bileşenlerin yarısından çoğu çalışırsa', 'Ortalama olasılık (Σ p<sub>i</sub>)/n kadar'],
          'Bileşenler bağımsız olduğundan hepsinin aynı anda çalışması olasılığı Π p<sub>i</sub> olur.'),
        NUM(`<b>Sistem güvenilirliği.</b> P(sistem çalışır) ve P(sistem arızalanır) değerlerini hesapla. ${NUMNOTE}`,
          [{ label: 'P(çalışır)', answer: R.rel }, { label: 'P(arızalanır)', answer: R.anyFail }],
          `P(çalışır) = ${ps.map(pf).join(' × ')} = <b>${fd(R.rel)}</b>; P(arızalanır) = 1 − ${pf(R.rel)} = <b>${fd(R.anyFail)}</b>. Seri bağlantıda sistem güvenilirliği en zayıf bileşenden bile düşüktür.`),
      ];
      sol = `<div class="model">P(çalışır) = ${ps.map(pf).join('·')} = <b>${fd(R.rel)}</b></div>`;
    } else if (topo === 'par-of-ser') {
      const b2Txt = ps.length === 3 ? 'alt kol (tek B<sub>3</sub>)' : 'alt kol (B<sub>3</sub> — B<sub>4</sub> seri)';
      title = 'Sistem güvenilirliği · Karma (paralel iki seri kol, notlarda yok)';
      stmt = `<p>Şekildeki karma sistemde üst kol <b>B<sub>1</sub> ve B<sub>2</sub> seri</b>, ${b2Txt} olmak üzere iki kol birbirine <b>paralel</b> bağlıdır. Bileşenler bağımsızdır: ${pList}.</p>`;
      steps = [
        NUM(`<b>Alt bloklar.</b> Önce üst kolun çalışma olasılığı P(K<sub>1</sub>) ve alt kolun çalışma olasılığı P(K<sub>2</sub>) değerlerini hesapla. ${NUMNOTE}`,
          [{ label: 'P(K<sub>1</sub>)', answer: R.b1 }, { label: 'P(K<sub>2</sub>)', answer: R.b2 }],
          `Üst kol (seri): P(K<sub>1</sub>) = ${pf(ps[0])}·${pf(ps[1])} = <b>${fd(R.b1)}</b>.<br>Alt kol: P(K<sub>2</sub>) = ${ps.length === 3 ? pf(ps[2]) : `${pf(ps[2])}·${pf(ps[3])}`} = <b>${fd(R.b2)}</b>.`),
        NUM('<b>Toplam sistem.</b> K<sub>1</sub> ve K<sub>2</sub> birbirine paralel ve bağımsızdır. P(sistem çalışır) = 1 − (1 − P(K<sub>1</sub>))(1 − P(K<sub>2</sub>)) nedir?',
          [{ label: 'P(çalışır)', answer: R.rel }],
          `1 − (1 − ${pf(R.b1)})(1 − ${pf(R.b2)}) = 1 − (${pf(ONE.sub(R.b1))})(${pf(ONE.sub(R.b2))}) = <b>${fd(R.rel)}</b>.`),
      ];
      sol = `<div class="model">P(K<sub>1</sub>) = ${pf(R.b1)}, P(K<sub>2</sub>) = ${pf(R.b2)} ⇒ P(çalışır) = 1 − (1−${pf(R.b1)})(1−${pf(R.b2)}) = <b>${fd(R.rel)}</b></div>`;
    } else {
      const b1Txt = ps.length === 3 ? 'B<sub>1</sub> tek bileşeni' : '(B<sub>1</sub> || B<sub>2</sub>) paralel bloğu';
      const b2Txt = ps.length === 3 ? '(B<sub>2</sub> || B<sub>3</sub>) paralel bloğu' : '(B<sub>3</sub> || B<sub>4</sub>) paralel bloğu';
      title = 'Sistem güvenilirliği · Karma (seri bağlı paralel bloklar, notlarda yok)';
      stmt = `<p>Şekildeki karma sistemde ${b1Txt} ile ${b2Txt} birbirine <b>seri</b> bağlıdır. Bileşenler bağımsızdır: ${pList}.</p>`;
      steps = [
        NUM(`<b>Alt bloklar.</b> İki bloğun ayrı ayrı çalışma olasılıkları P(M<sub>1</sub>) ve P(M<sub>2</sub>) nedir? ${NUMNOTE}`,
          [{ label: 'P(M<sub>1</sub>)', answer: R.b1 }, { label: 'P(M<sub>2</sub>)', answer: R.b2 }],
          (ps.length === 3
            ? `M<sub>1</sub> tek bileşen: <b>${fd(R.b1)}</b>.<br>M<sub>2</sub> paralel: 1 − (1−${pf(ps[1])})(1−${pf(ps[2])}) = <b>${fd(R.b2)}</b>.`
            : `M<sub>1</sub> paralel: 1 − (1−${pf(ps[0])})(1−${pf(ps[1])}) = <b>${fd(R.b1)}</b>.<br>M<sub>2</sub> paralel: 1 − (1−${pf(ps[2])})(1−${pf(ps[3])}) = <b>${fd(R.b2)}</b>.`)),
        NUM('<b>Toplam sistem.</b> İki blok seri bağlı olduğundan P(sistem çalışır) = P(M<sub>1</sub>)·P(M<sub>2</sub>) nedir?',
          [{ label: 'P(çalışır)', answer: R.rel }],
          `P(çalışır) = (${pf(R.b1)})(${pf(R.b2)}) = <b>${fd(R.rel)}</b>.`),
      ];
      sol = `<div class="model">P(M<sub>1</sub>) = ${pf(R.b1)}, P(M<sub>2</sub>) = ${pf(R.b2)} ⇒ P(çalışır) = ${pf(R.b1)}·${pf(R.b2)} = <b>${fd(R.rel)}</b></div>`;
    }
    return { title, statement: stmt, viz: svgViz, steps, solution: sol, data: { topo, ps, R, rel: R.rel } };
  }

  PT.registerDrill({
    id: 'indep-systems',
    topic: '3.8',
    title: 'Seri–paralel sistem güvenilirliği',
    description: 'Bağımsız bileşenlerden kurulu paralel (H5 s.41–42), seri ve karma seri–paralel devrelerin çalışma olasılığı.',
    options: [
      { key: 'notes', label: 'Ders notundaki paralel sistem kalıbını kullan (H5 s.41–42, 3 bileşen)', type: 'checkbox', default: false },
      {
        key: 'topology',
        label: 'Devre tipi',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'parallel', label: 'Paralel (H5 s.41–42)' },
          { value: 'series', label: 'Seri (notlarda yok)' },
          { value: 'par-of-ser', label: 'Paralel iki seri kol' },
          { value: 'ser-of-par', label: 'Seri bağlı paralel bloklar' },
        ],
      },
    ],
    generate: genSystem,
    lib: { enumSystem, formulaSystem, circuitSvg },
  });

  // ====================================================================================================
  // 3) indep-trials — Bağımsız denemeler (en az bir, önce çıkma, puan, kumarbaz, kanal)
  // ====================================================================================================
  // Problem of points: iki bağımsız yöntem — kapalı toplam ve özyinelemeli DP
  function pointsFormula(n, m, p) {
    p = F(p);
    const q = ONE.sub(p), tot = m + n - 1;
    let s = ZERO;
    for (let k = n; k <= tot; k++) s = s.add(F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)));
    return s;
  }
  function pointsDP(n, m, p) {
    p = F(p);
    const q = ONE.sub(p), memo = {};
    const go = (a, b) => {
      if (a === 0) return ONE;
      if (b === 0) return ZERO;
      const k = a + ',' + b;
      if (memo[k]) return memo[k];
      return (memo[k] = p.mul(go(a - 1, b)).add(q.mul(go(a, b - 1))));
    };
    return go(n, m);
  }

  // Gambler's ruin: Eq. (4.5) ve bağımsız tam Frac lineer sistem çözücüsü (Gauss yok etme)
  function gamblerFormula(i, N, p) {
    p = F(p);
    if (p.eq(F(1, 2))) return F(i, N);
    const r = ONE.sub(p).div(p);
    return ONE.sub(powF(r, i)).div(ONE.sub(powF(r, N)));
  }
  function gamblerLinear(i, N, p) {
    p = F(p);
    const q = ONE.sub(p), m = N - 1;
    // Bilinmeyenler P_1 .. P_{N-1}: P_k - p P_{k+1} - q P_{k-1} = 0, P_0=0, P_N=1
    const A = Array.from({ length: m }, (_, row) => {
      const k = row + 1, arr = Array(m + 1).fill(ZERO);
      arr[row] = ONE;
      if (k > 1) arr[row - 1] = q.neg();
      if (k < m) arr[row + 1] = p.neg();
      if (k === m) arr[m] = p; // p * P_N = p
      return arr;
    });
    for (let c = 0; c < m; c++) {
      const piv = A[c][c];
      for (let j = c; j <= m; j++) A[c][j] = A[c][j].div(piv);
      for (let r = 0; r < m; r++) {
        if (r === c || A[r][c].isZero()) continue;
        const f = A[r][c];
        for (let j = c; j <= m; j++) A[r][j] = A[r][j].sub(f.mul(A[c][j]));
      }
    }
    return A[i - 1][m];
  }

  function genAtLeastOne(rng, notes) {
    const n = notes ? 4 : rng.int(3, 5);
    const p = notes ? F('0.2') : F(rng.pick(['1/4', '1/5', '1/3', '0.2', '0.3', '0.4', '1/6']));
    const q = ONE.sub(p);
    const k = notes ? 2 : rng.int(1, n - 1);
    const pNone = powF(q, n);
    const pAtLeast1 = ONE.sub(pNone);
    const pExactK = F(C.C(n, k)).mul(powF(p, k)).mul(powF(q, n - k));
    // Bağımsız enumerasyon (2^n)
    let eNone = ZERO, eAt1 = ZERO, eK = ZERO;
    for (let mask = 0; mask < (1 << n); mask++) {
      let s = 0, w = ONE;
      for (let b = 0; b < n; b++) {
        if ((mask >> b) & 1) { s++; w = w.mul(p); } else w = w.mul(q);
      }
      if (s === 0) eNone = eNone.add(w);
      if (s >= 1) eAt1 = eAt1.add(w);
      if (s === k) eK = eK.add(w);
    }
    if (!pNone.eq(eNone) || !pAtLeast1.eq(eAt1) || !pExactK.eq(eK)) throw new Error('at-least-one enum mismatch');

    const dist = Array.from({ length: n + 1 }, (_, j) => F(C.C(n, j)).mul(powF(p, j)).mul(powF(q, n - j)).toNumber());
    const viz = { type: 'bars', labels: dist.map((_, j) => `${j}`), values: dist, highlight: Array.from({ length: n }, (_, j) => j + 1), decimals: 3, caption: `n = ${n} denemede başarı sayısı (yeşil = en az 1)` };
    return {
      title: 'Bağımsız denemeler · En az bir ve tam k başarı (H5 s.32–35)',
      statement: `<p>Bağımsız bir deneme dizisinde her deneme <b>p = ${pf(p)}</b> olasılıkla başarı, <b>1 − p = ${pf(q)}</b> olasılıkla başarısızlıkla sonuçlanıyor. İlk <b>n = ${n}</b> denemeyi incele.</p>`,
      viz,
      steps: [
        NUM(`<b>Hiç başarı olmaması.</b> İlk ${n} denemenin tamamının başarısız olması olasılığı (1 − p)<sup>${n}</sup> nedir? ${NUMNOTE}`,
          [{ label: 'P(hiç başarı yok)', answer: pNone }],
          `Bağımsızlıkla P(E<sub>1</sub>⋯E<sub>${n}</sub>) = (${pf(q)})<sup>${n}</sup> = <b>${fd(pNone)}</b> (H5 s.33).`),
        NUM('<b>En az bir başarı.</b> İlk n denemede en az 1 başarı olasılığı 1 − (1 − p)<sup>n</sup> nedir?',
          [{ label: 'P(en az 1)', answer: pAtLeast1 }],
          `1 − ${pf(pNone)} = <b>${fd(pAtLeast1)}</b>. Dikkat: n·p = ${pf(p.mul(n))} yazmak yanlıştır!`),
        NUM(`<b>Tam ${k} başarı.</b> İlk ${n} denemede tam k = ${k} başarı olma olasılığı C(${n},${k}) p<sup>${k}</sup>(1−p)<sup>${n - k}</sup> nedir?`,
          [{ label: `P(tam ${k})`, answer: pExactK }],
          `C(${n},${k}) = ${C.C(n, k)} farklı sıra var; her biri (${pf(p)})<sup>${k}</sup>(${pf(q)})<sup>${n - k}</sup> olasılıklı ⇒ <b>${fd(pExactK)}</b> (H5 s.34).`),
        CH('<b>Sonsuz denemeler (H5 s.35).</b> Denemeler sonsuza kadar sürerse <i>tamamının</i> başarı olma olasılığı nedir?',
          '0 (çünkü p < 1 için lim<sub>n→∞</sub> p<sup>n</sup> = 0)',
          ['p (ilk denemenin olasılığına eşit)', '1 − p', 'Belirsiz, hesaplanamaz'],
          'Süreklilik özelliğiyle P(∩<sub>i=1..∞</sub> başarı<sub>i</sub>) = lim<sub>n→∞</sub> p<sup>n</sup> = 0 (p < 1 iken) ve 1 (p = 1 iken).'),
      ],
      solution: `<div class="model">P(≥1) = 1 − (${pf(q)})<sup>${n}</sup> = <b>${fd(pAtLeast1)}</b> · P(tam ${k}) = <b>${fd(pExactK)}</b></div>`,
      data: { scenario: 'at-least-one', n, p, k, pNone, pAtLeast1, pExactK },
    };
  }

  const DICE_WAYS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
  function genBefore(rng, notes) {
    let s1, s2;
    if (notes) { s1 = 5; s2 = 7; }
    else {
      const sums = [3, 4, 5, 6, 7, 8, 9, 10, 11];
      do { s1 = rng.pick(sums); s2 = rng.pick(sums); } while (s1 === s2 || DICE_WAYS[s1] === DICE_WAYS[s2]);
    }
    const pE = F(DICE_WAYS[s1], 36), pF = F(DICE_WAYS[s2], 36), pNeither = ONE.sub(pE).sub(pF);
    const ans = pE.div(pE.add(pF));
    // Bağımsız doğrulama: geometrik seri toplamı pE / (1 - pNeither)
    const geo = pE.div(ONE.sub(pNeither));
    if (!ans.eq(geo)) throw new Error('before geo mismatch');

    const ePts = [], fPts = [];
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
      if (i + j === s1) ePts.push([i, j]);
      if (i + j === s2) fPts.push([i, j]);
    }
    return {
      title: `Önce çıkma · İki zarda ${s1}, ${s2}'den önce (H5 s.43–45)`,
      statement: `<p>İki adil zar bağımsız olarak tekrar tekrar atılıyor. Zarların toplamının <b>${s1}</b> gelmesinin (E), toplamın <b>${s2}</b> gelmesinden (F) <b>önce</b> gerçekleşme olasılığı nedir?${notes ? ' <i>(Ders notu H5 s.43–45)</i>' : ''}</p>`,
      viz: { type: 'dice', highlight: ePts, given: fPts, caption: `Yeşil = toplam ${s1} (${DICE_WAYS[s1]}/36), mavi = toplam ${s2} (${DICE_WAYS[s2]}/36)` },
      steps: [
        NUM(`<b>Tek atış olasılıkları.</b> Tek bir atışta P(E) = P(toplam ${s1}), P(F) = P(toplam ${s2}) ve P(ne E ne F) değerlerini bul. ${NUMNOTE}`,
          [{ label: 'P(E)', answer: pE }, { label: 'P(F)', answer: pF }, { label: 'P(ne E ne F)', answer: pNeither }],
          `P(E) = ${DICE_WAYS[s1]}/36 = <b>${pE.html()}</b>, P(F) = ${DICE_WAYS[s2]}/36 = <b>${pF.html()}</b>. E ve F ayrık ⇒ P(ne E ne F) = 1 − ${DICE_WAYS[s1] + DICE_WAYS[s2]}/36 = <b>${pNeither.html()}</b>.`),
        NUM(`<b>Geometrik seri / kısa kural.</b> E'nin F'den önce gelme olasılığı P(E) / [P(E) + P(F)] nedir?`,
          [{ label: `P(${s1} önce ${s2})`, answer: ans }],
          `Σ<sub>n=1..∞</sub> (${pNeither.html()})<sup>n−1</sup>·(${pE.html()}) = (${pE.html()}) / (1 − ${pNeither.html()}) = ${DICE_WAYS[s1]}/${DICE_WAYS[s1] + DICE_WAYS[s2]} = <b>${fd(ans)}</b> (H5 s.44–45).`),
      ],
      solution: `<div class="model">P(${s1} önce ${s2}) = P(E)/[P(E)+P(F)] = (${pE.html()})/(${pE.add(pF).html()}) = <b>${fd(ans)}</b></div>`,
      data: { scenario: 'before', s1, s2, pE, pF, pNeither, ans },
    };
  }

  function genPoints(rng, notes) {
    const n = notes ? 2 : rng.pick([2, 3]);
    const m = notes ? 3 : rng.pick([2, 3]);
    const p = notes ? F(1, 2) : F(rng.pick(['1/2', '1/3', '2/3', '2/5', '3/5', '1/4', '3/4']));
    const q = ONE.sub(p), tot = m + n - 1;
    const ans = pointsFormula(n, m, p);
    const dp = pointsDP(n, m, p);
    if (!ans.eq(dp)) throw new Error('points DP mismatch');

    const terms = [];
    for (let k = n; k <= tot; k++) terms.push({ k, v: F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)) });
    const dist = Array.from({ length: tot + 1 }, (_, k) => F(C.C(tot, k)).mul(powF(p, k)).mul(powF(q, tot - k)).toNumber());
    const viz = { type: 'bars', labels: dist.map((_, k) => `${k}`), values: dist, highlight: terms.map((t) => t.k), decimals: 3, caption: `${tot} denemede başarı sayısı (yeşil: k ≥ ${n} ⇒ A kazanır)` };
    return {
      title: 'Puan problemi · Problem of Points (H5 s.46–48)',
      statement: `<p>A ve B bağımsız turlar oynuyor: her turda A <b>p = ${pf(p)}</b> olasılıkla 1 puan, B <b>1 − p = ${pf(q)}</b> olasılıkla 1 puan kazanıyor. Oyun durakladığında A'nın kazanması için <b>n = ${n}</b>, B'nin kazanması için <b>m = ${m}</b> puan daha gerekiyor. A'nın kazanma olasılığı P<sub>${n},${m}</sub> nedir?</p>`,
      viz,
      steps: [
        NUM('<b>Maksimum deneme sayısı.</b> Oyun en geç kaç tur sonra kesinlikle biter (m + n − 1)?',
          [{ label: 'm + n − 1', answer: F(tot) }],
          `${m} + ${n} − 1 = <b>${tot}</b> tur. Bu ${tot} turda en az ${n} başarı olması ⇔ en çok ${m - 1} başarısızlık olması ⇒ A kazanır (H5 s.47).`,
          { hint: 'Beraberlik olmadan birinin hedefe ulaşması için en fazla kaç tur gerekir?' }),
        NUM(`<b>A'nın kazanma olasılığı.</b> P<sub>${n},${m}</sub> = Σ<sub>k=${n}..${tot}</sub> C(${tot}, k) p<sup>k</sup>(1−p)<sup>${tot}−k</sup> değerini hesapla. ${NUMNOTE}`,
          [{ label: `P(${n},${m})`, answer: ans }],
          terms.map((t) => `k=${t.k}: C(${tot},${t.k})(${pf(p)})<sup>${t.k}</sup>(${pf(q)})<sup>${tot - t.k}</sup> = ${t.v.html()}`).join('<br>') + `<br>Toplam: P<sub>${n},${m}</sub> = <b>${fd(ans)}</b>.`),
      ],
      solution: `<div class="model">P<sub>${n},${m}</sub> = Σ<sub>k=${n}..${tot}</sub> C(${tot},k)(${pf(p)})<sup>k</sup>(${pf(q)})<sup>${tot}−k</sup> = <b>${fd(ans)}</b></div>`,
      data: { scenario: 'points', n, m, p, tot, ans },
    };
  }

  function genGambler(rng, notes) {
    let i, B, N, p;
    if (notes) {
      i = 5; B = 10; N = 15; p = F('0.6');
    } else {
      N = rng.int(4, 7);
      i = rng.int(1, N - 1);
      B = N - i;
      p = F(rng.pick(['1/2', '1/3', '2/3', '2/5', '3/5']));
    }
    const q = ONE.sub(p), r = q.div(p);
    const ans = gamblerFormula(i, N, p);
    const lin = gamblerLinear(i, N, p);
    if (!ans.eq(lin)) throw new Error('gambler linear mismatch');
    const fair = F(i, N);

    const vals = Array.from({ length: N + 1 }, (_, k) => (k === 0 ? 0 : k === N ? 1 : gamblerFormula(k, N, p).toNumber()));
    const viz = { type: 'bars', labels: vals.map((_, k) => `${k}`), values: vals, highlight: [i], decimals: 3, caption: `Başlangıç parası k'ya göre P_k (N = ${N}, p = ${pf(p)})` };
    const steps = [
      NUM('<b>Toplam sermaye ve oran.</b> Toplam para N = i + B ve q/p oranını hesapla.',
        [{ label: 'N', answer: F(N) }, { label: 'q / p', answer: r }],
        `N = ${i} + ${B} = <b>${N}</b> (dikkat: B = ${B} değil!). q = 1 − ${pf(p)} = ${pf(q)} ⇒ q/p = <b>${r.html()}</b>.`),
      NUM(`<b>Adil oyun karşılaştırması.</b> Para adil (p = 1/2) olsaydı A'nın kazanma olasılığı i/N ne olurdu? ${NUMNOTE}`,
        [{ label: 'P<sub>i</sub> (adil)', answer: fair }],
        `p = 1/2 iken P<sub>${i}</sub> = ${i}/${N} = <b>${fd(fair)}</b> (Eq. 4.5, H5 s.55).`),
      NUM(
        p.eq(F(1, 2))
          ? `<b>Verilen para (p = 1/2).</b> Bu soruda para zaten adil olduğundan P<sub>${i}</sub> nedir?`
          : `<b>Eq. (4.5) ile P<sub>${i}</sub>.</b> p = ${pf(p)} için [1 − (q/p)<sup>${i}</sup>] / [1 − (q/p)<sup>${N}</sup>] değerini hesapla.${notes ? ' (Notlar ≈ 0.87 yazar; 4 ondalık veya tam kesir gir.)' : ''}`,
        [{ label: `P(${i})`, answer: ans }],
        p.eq(F(1, 2))
          ? `p = 1/2 ⇒ P<sub>${i}</sub> = ${i}/${N} = <b>${fd(ans)}</b>.`
          : `[1 − (${r.html()})<sup>${i}</sup>] / [1 − (${r.html()})<sup>${N}</sup>] = <b>${fd(ans)}</b>${notes ? ' (H5 s.56: ≈ .87)' : ''}.`
      ),
    ];
    return {
      title: `Kumarbazın iflası · Gambler's Ruin${notes ? ' (H5 s.56)' : ''}`,
      statement: `<p>A <b>${i} birim</b>, B <b>${B} birim</b> parayla yazı-tura oynuyor. Her tura (olasılık <b>p = ${pf(p)}</b>) gelince A, B'den 1 birim alır; yazı (q = ${pf(q)}) gelince A, B'ye 1 birim verir. Biri iflas edene kadar sürer. A'nın tüm parayı kazanma olasılığı P<sub>${i}</sub> nedir?</p>`,
      viz,
      steps,
      solution: `<div class="model">N = ${N}, q/p = ${r.html()} ⇒ P<sub>${i}</sub> = <b>${fd(ans)}</b> (adil olsaydı: ${fd(fair)})</div>`,
      data: { scenario: 'gambler', i, B, N, p, q, r, fair, ans },
    };
  }

  function genChannel(rng, notes) {
    const p = notes ? F('0.4') : F(rng.pick(['0.3', '0.4', '0.5', '0.6']));
    const e0 = notes ? F('0.1') : F(rng.pick(['0.1', '0.2']));
    const e1 = notes ? F('0.2') : F(rng.pick(['0.1', '0.2', '0.3']));
    const pCorr = ONE.sub(e1).mul(ONE.sub(p)).add(ONE.sub(e0).mul(p));
    const p1011 = powF(ONE.sub(e1), 3).mul(ONE.sub(e0));
    const pMaj0 = powF(ONE.sub(e0), 3).add(F(3).mul(powF(ONE.sub(e0), 2)).mul(e0));
    const num101 = powF(e0, 2).mul(ONE.sub(e0)).mul(p);
    const den101 = num101.add(powF(ONE.sub(e1), 2).mul(e1).mul(ONE.sub(p)));
    const p0given101 = num101.div(den101);

    // Bağımsız doğrulama: 3-bit tekrar şemasında 2 × 8 = 16 durumun tam enumerasyonu
    let eMaj0 = ZERO, e0_101 = ZERO, eAll_101 = ZERO;
    for (let sent = 0; sent <= 1; sent++) {
      const ps = sent === 0 ? p : ONE.sub(p);
      const err = sent === 0 ? e0 : e1;
      for (let m = 0; m < 8; m++) {
        const bits = [(m >> 2) & 1, (m >> 1) & 1, m & 1];
        let cond = ONE;
        bits.forEach((b) => { cond = cond.mul(b === sent ? ONE.sub(err) : err); });
        const zeros = bits.filter((b) => b === 0).length;
        if (sent === 0 && zeros >= 2) eMaj0 = eMaj0.add(cond);
        if (bits[0] === 1 && bits[1] === 0 && bits[2] === 1) {
          eAll_101 = eAll_101.add(ps.mul(cond));
          if (sent === 0) e0_101 = e0_101.add(ps.mul(cond));
        }
      }
    }
    if (!pMaj0.eq(eMaj0) || !p0given101.eq(e0_101.div(eAll_101))) throw new Error('channel enum mismatch');

    const viz = {
      type: 'tree',
      caption: 'Tek sembol kanalı (Sᶜ=0, S=1)',
      nodes: [
        { id: 'r', parent: null, label: 'Kaynak' },
        { id: 's0', parent: 'r', label: '0 gönder', edge: pf(p) },
        { id: 's1', parent: 'r', label: '1 gönder', edge: pf(ONE.sub(p)) },
        { id: 'r00', parent: 's0', label: '0 alındı ✓', edge: pf(ONE.sub(e0)), hl: true, leaf: pf(p.mul(ONE.sub(e0))) },
        { id: 'r01', parent: 's0', label: '1 (hata)', edge: pf(e0), dim: true },
        { id: 'r10', parent: 's1', label: '0 (hata)', edge: pf(e1), dim: true },
        { id: 'r11', parent: 's1', label: '1 alındı ✓', edge: pf(ONE.sub(e1)), hl: true, leaf: pf(ONE.sub(p).mul(ONE.sub(e1))) },
      ],
    };
    return {
      title: 'Gürültülü ikili iletişim kanalı (H5 s.36–40)',
      statement: `<p>İkili bir iletişim kanalında kaynak <b>0</b>'ı <b>p = ${pf(p)}</b>, <b>1</b>'i <b>1 − p = ${pf(ONE.sub(p))}</b> olasılıkla gönderiyor. Hata olasılıkları: 0 yanlışlıkla 1 alınır <b>ε<sub>0</sub> = ${pf(e0)}</b>, 1 yanlışlıkla 0 alınır <b>ε<sub>1</sub> = ${pf(e1)}</b>. Farklı bitlerdeki hatalar bağımsızdır.${notes ? ' <i>(Formüller H5 s.36–40; bu sayısal değerler notlarda yok)</i>' : ''}</p>`,
      viz,
      steps: [
        NUM(`<b>(a) Tek sembol doğru alımı.</b> P(doğru alındı) = (1 − ε<sub>1</sub>)(1 − p) + (1 − ε<sub>0</sub>)p nedir? ${NUMNOTE}`,
          [{ label: 'P(doğru)', answer: pCorr }],
          `(${pf(ONE.sub(e1))})(${pf(ONE.sub(p))}) + (${pf(ONE.sub(e0))})(${pf(p)}) = <b>${fd(pCorr)}</b> (H5 s.36).`),
        NUM('<b>(b) 1011 dizisi.</b> 1011 gönderildiğinde yine 1011 alınması olasılığı (1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>) nedir?',
          [{ label: 'P(1011|1011)', answer: p1011 }],
          `Üç adet 1 ve bir adet 0 doğru alınmalı: (${pf(ONE.sub(e1))})<sup>3</sup>(${pf(ONE.sub(e0))}) = <b>${fd(p1011)}</b> (H5 s.38).`),
        NUM('<b>(c) 3\'lü tekrar + çoğunluk kodu.</b> 0 → 000 gönderiliyor; en az iki 0 alınırsa 0 çözülür. P(0 çözüldü | 0 gönderildi) nedir?',
          [{ label: 'P(E | S<sup>c</sup>)', answer: pMaj0 }],
          `(1−ε<sub>0</sub>)<sup>3</sup> + 3(1−ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub> = (${pf(ONE.sub(e0))})<sup>2</sup>(${pf(ONE.sub(e0).add(e0.mul(3)))}) = <b>${fd(pMaj0)}</b> (H5 s.39).`),
        NUM('<b>(d) Bayes + koşullu bağımsızlık.</b> 3\'lü tekrar şemasında <b>101</b> alındığında 0 gönderilmiş (000) olma olasılığı P(S<sup>c</sup> | 101) nedir?',
          [{ label: 'P(0 gönderildi | 101)', answer: p0given101 }],
          `Pay: ε<sub>0</sub><sup>2</sup>(1−ε<sub>0</sub>)p = ${pf(num101)}. Payda: ${pf(num101)} + (1−ε<sub>1</sub>)<sup>2</sup>ε<sub>1</sub>(1−p) = ${pf(den101)} ⇒ <b>${fd(p0given101)}</b> (H5 s.40).`),
      ],
      solution: `<div class="model">(a) ${fd(pCorr)} · (b) ${fd(p1011)} · (c) ${fd(pMaj0)} · (d) ${fd(p0given101)}</div>`,
      data: { scenario: 'channel', p, e0, e1, pCorr, p1011, pMaj0, p0given101 },
    };
  }

  PT.registerDrill({
    id: 'indep-trials',
    topic: '3.8',
    title: 'Bağımsız denemeler (en az bir, 5 önce 7, puan, kumarbaz, kanal)',
    description: 'En az 1 başarı, P(E, F\'den önce), Problem of Points, Gambler\'s Ruin ve gürültülü iletişim kanalı (H5 s.32–56).',
    options: [
      { key: 'notes', label: 'Ders notundaki örnekleri kullan (5 önce 7 · Gambler A=5, B=10 · kanal)', type: 'checkbox', default: false },
      {
        key: 'scenario',
        label: 'Senaryo',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'at-least-one', label: 'En az bir & tam k başarı' },
          { value: 'before', label: 'Önce çıkma (5 mi 7 mi)' },
          { value: 'points', label: 'Puan problemi (Problem of Points)' },
          { value: 'gambler', label: 'Kumarbazın iflası (Gambler\'s Ruin)' },
          { value: 'channel', label: 'Gürültülü ikili kanal' },
        ],
      },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
      const sc = want || rng.pick(['at-least-one', 'before', 'points', 'gambler', 'channel']);
      if (sc === 'at-least-one') return genAtLeastOne(rng, !!opts.notes);
      if (sc === 'before') return genBefore(rng, !!opts.notes);
      if (sc === 'points') return genPoints(rng, !!opts.notes);
      if (sc === 'gambler') return genGambler(rng, !!opts.notes);
      return genChannel(rng, !!opts.notes);
    },
    lib: { powF, pointsFormula, pointsDP, gamblerFormula, gamblerLinear },
  });
})();
