/* Bölüm 3 · Koşullu olasılık — problem üreticileri (Week 3–5).
   Konular / ders notu sayfaları (PDF sayfa no):
     3.1 cond-prob-table  — iki yönlü çapraz tablo: P(X|Y) = P(XY)/P(Y), P(Y|X), marjinaller, P(X|Y) ≠ P(Y|X).
                            Notlardaki örnek: M/E tablosu 460·40·140·260, P(M|E) = 460/600 = 23/30  (H3 s.44; H4 s.14).
     3.1 cond-prob-dice   — indirgenmiş örnek uzay: iki zar (ilk zar 3 ⇒ toplam 8 → 1/6; H3 s.38), iki/üç madeni para
                            (ilk atış tura ⇒ ikisi de tura 1/2; en az bir tura ⇒ 1/3; H3 s.47), ağırlıklı zar (çiftler tek sayıların
                            k katı; B = tam kare, A = {4,5,6} → 2/5; H3 s.41–43), Joe'nun anahtarı (%40/%40; solda yok ⇒ sağda 2/3; H3 s.45–46).
     3.2 multiplication-rule — P(E1E2…En) = P(E1)P(E2|E1)…P(En|E1…En−1) (H3 s.48–53; H4 s.19–24):
                            koymadan çekiliş (8K 4B → 14/33), ağırlıklı çekiliş (ağırlık r / w), Celine P(CA) = P(C)P(A|C) = 1/3,
                            52 kart 4 el 13'er: her elde tam 1 as = 2197/20825 (çözüm H4 s.24: C(4,1)C(48,12)/C(52,13) · C(3,1)C(36,12)/C(39,13) · C(2,1)C(24,12)/C(26,13) · 1).
     3.3 total-probability — P(E) = Σ P(E|Fi)P(Fi), {Fi} partition (H3 s.54–56; H5 s.19): sigorta (.3/.7; .4/.2 → 0.26), fener (.2/.3/.5; .7/.4/.3 → 0.41).
   Bağımsızlık (Independent Events) KULLANILMAZ; hiçbir adım/çözüm bağımsızlık varsayımına dayanmaz.

   Kalite kapıları:
     • rejection sampling (≤ 500 deneme, sonra throw) · tüm hesap tam kesirle (PT.F / PT.Frac) · rng yalnızca verilen rng
     • cevap iki bağımsız yoldan hesaplanır ve eşitliği kontrol edilir:
         table  : sayımlar (nXY/nY)  ↔  ortak olasılık tablosu P(XY)/P(Y)  ↔  P(Y|X)P(X)/P(Y)
         dice   : kapalı formül  ↔  36 (ya da 2^n) sonucun enumerasyonu;  ağırlıklı zar: olasılıklar  ↔  tamsayı ağırlıklar (w)
         mult.  : çarpma kuralı  ↔  saymayla (hipergeometrik / multinomial / sıralı yerleştirme / ortak ağırlık toplamı / nüfus sayımı)
         total  : Σ P(Fi)P(E|Fi)  ↔  tamsayı yüzdelerle Σ pᵢqᵢ/10⁴ (ortak dağılım sayımı) ve 1 − P(Eᶜ)
     • küçük payda / okunaklı sayılar, 0 ya da 1 cevaplar elenir, "hangisi büyük / baskın" sorularında eşitlik elenir.
   Testlere açılan: PT.drills[id].{NOTES / gen* fonksiyonları}; her egzersizde ex.data = { ...spec, answer }.
     cond-prob-table      : generate(rng,{notes})                          → ex.data = {kind, counts, X, Y, answer}
     cond-prob-dice       : generate(rng,{notes, scenario, which})         → ex.data = {kind, spec, answer}
                            scenario: mix | dice | coins | weighted | key ; which (notes+coins): 'a' | 'b'
     multiplication-rule  : generate(rng,{notes, scenario})                → scenario: mix | urn | weighted | course | aces
     total-probability    : generate(rng,{notes})                          → ex.data = {ctx, shares(%), rates(%), answer}
   Viz notu: SVG metinleri (tree/bars) HTML etiket taşıyamaz → orada Unicode alt indis/ᶜ kullanılır. */
(function () {
  'use strict';
  const PT = window.PT;
  const C = PT.comb;
  const fr = (n, d) => new PT.Frac(n, d === undefined ? 1 : d);
  // F(x) = PT.F(x);  F(a, b) = a/b (PT.F tek argümanlıdır, ikinci argümanı yok sayar)
  const F = (a, b) => (b === undefined ? PT.F(a) : fr(a, b));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const sh = (f) => f.show(4); // "23/30 (≈0.7667)"
  // "n/d" zaten sadeyse tekrar etme: "1/4 (≈0.25)"; sadeleşiyorsa "10/55 = 2/11 (≈0.1818)"
  const nd = (n, d, f) => (f.html() === `${n}/${d}` ? sh(f) : `${n}/${d} = ${sh(f)}`);
  const d4 = (f) => f.dec(4);
  const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆'];
  const fld = (label, answer) => ({ label, answer });
  const NUMNOTE = '<p class="muted">Olasılıkları <b>kesir</b> (örn. 23/30) ya da <b>4 ondalık</b> (örn. 0.7667) olarak gir.</p>';

  const NUM = (prompt, fields, explain, extra) => Object.assign({ kind: 'number', prompt, fields, explain }, extra || {});
  // right = doğru seçenek (html), wrongs = yanlışlar; tam 1 doğru
  const CH = (prompt, right, wrongs, explain, extra) => {
    const all = [right].concat(wrongs);
    if (new Set(all).size !== all.length) throw new Error('duplicate options: ' + all.join(' | '));
    return Object.assign({ kind: 'choice', prompt, options: all.map((h, i) => ({ html: h, correct: i === 0 })), explain }, extra || {});
  };

  /* ====================================================================================================
     3.1 · cond-prob-table
     ==================================================================================================== */
  const TCTX = [
    { id: 'gender-emp', intro: 'Küçük bir kasabada üniversite mezunu yetişkinler cinsiyet ve istihdam durumuna göre sınıflandırılmıştır.',
      rowName: 'cinsiyet', colName: 'istihdam durumu',
      rows: [{ n: 'Erkek', s: 'M' }, { n: 'Kadın', s: 'F' }], cols: [{ n: 'Çalışıyor', s: 'E' }, { n: 'Çalışmıyor', s: 'U' }] },
    { id: 'dept-class', intro: 'Bir fakültedeki öğrenciler bölüm ve sınıf düzeyine göre sınıflandırılmıştır.',
      rowName: 'bölüm', colName: 'sınıf',
      rows: [{ n: 'Endüstri', s: 'I' }, { n: 'Makina', s: 'M' }, { n: 'Elektrik', s: 'E' }],
      cols: [{ n: '3. sınıf', s: 'S<sub>3</sub>' }, { n: '4. sınıf', s: 'S<sub>4</sub>' }] },
    { id: 'campus', intro: 'Bir kampüste anketlenen öğrenciler öğrenim türü ve ulaşım biçimine göre sınıflandırılmıştır.',
      rowName: 'öğrenim türü', colName: 'ulaşım',
      rows: [{ n: 'Lisans', s: 'L' }, { n: 'Yüksek lisans', s: 'Y' }],
      cols: [{ n: 'Otobüs', s: 'B' }, { n: 'Metro', s: 'T' }, { n: 'Yürüyüş', s: 'W' }] },
    { id: 'exam', intro: 'Bir dersin öğrencileri şube ve sınav sonucuna göre sınıflandırılmıştır.',
      rowName: 'şube', colName: 'sonuç',
      rows: [{ n: 'Sabah şubesi', s: 'S' }, { n: 'Akşam şubesi', s: 'A' }, { n: 'Uzaktan şube', s: 'R' }],
      cols: [{ n: 'Geçti', s: 'G' }, { n: 'Kaldı', s: 'K' }, { n: 'Bütünlemeye kaldı', s: 'B' }] },
  ];

  function tableMetrics(T) {
    const { counts, X, Y } = T;
    const rowTot = counts.map(sum);
    const colTot = counts[0].map((_, j) => sum(counts.map((row) => row[j])));
    const N = sum(rowTot);
    const tot = (e) => (e.kind === 'row' ? rowTot[e.k] : colTot[e.k]);
    const ri = X.kind === 'row' ? X.k : Y.k;
    const cj = X.kind === 'col' ? X.k : Y.k;
    return { r: counts.length, c: counts[0].length, rowTot, colTot, N, nX: tot(X), nY: tot(Y), nXY: counts[ri][cj], ri, cj };
  }

  function tableCase(rng, notes) {
    if (notes) {
      const T = { ctx: TCTX[0], counts: [[460, 40], [140, 260]], X: { kind: 'row', k: 0 }, Y: { kind: 'col', k: 0 } };
      T.A = tableMetrics(T);
      return T;
    }
    for (let tries = 0; tries < 500; tries++) {
      const ctx = rng.pick(TCTX);
      const r = rng.int(2, ctx.rows.length), c = rng.int(2, ctx.cols.length);
      const counts = [];
      for (let i = 0; i < r; i++) { const row = []; for (let j = 0; j < c; j++) row.push(rng.int(2, 12) * 5); counts.push(row); }
      const i = rng.int(0, r - 1), j = rng.int(0, c - 1);
      const T = rng.chance(0.5)
        ? { ctx, counts, X: { kind: 'row', k: i }, Y: { kind: 'col', k: j } }
        : { ctx, counts, X: { kind: 'col', k: j }, Y: { kind: 'row', k: i } };
      const A = (T.A = tableMetrics(T));
      if (A.nX === A.nY) continue; // P(X|Y) = P(Y|X) belirsizliği yok
      const cond = F(A.nXY, A.nY), rev = F(A.nXY, A.nX);
      if (cond.lt(F(1, 10)) || cond.gt(F(9, 10))) continue;
      if (cond.d > 40n || rev.d > 40n) continue;
      return T;
    }
    throw new Error('uygun tablo bulunamadı');
  }

  const tEv = (T, e) => (e.kind === 'row' ? T.ctx.rows[e.k] : T.ctx.cols[e.k]);
  const tVar = (T, e) => (e.kind === 'row' ? T.ctx.rowName : T.ctx.colName);

  function tableViz(T, st) {
    const { ctx, counts, X, Y, A } = T;
    const { r, c } = A;
    const rl = ctx.rows.slice(0, r).map((x) => `${x.n} (${x.s})`).concat(['Toplam']);
    const cl = ctx.cols.slice(0, c).map((x) => `${x.n} (${x.s})`).concat(['Toplam']);
    const inLine = (e, i, j) => (e.kind === 'row' ? i === e.k : j === e.k);
    const cells = [], cls = [];
    for (let i = 0; i <= r; i++) {
      cells.push([]); cls.push([]);
      for (let j = 0; j <= c; j++) {
        let v;
        if (i < r && j < c) v = counts[i][j];
        else if (i < r) v = st.tot ? A.rowTot[i] : '?';
        else if (j < c) v = st.tot ? A.colTot[j] : '?';
        else v = st.tot ? A.N : '?';
        let k = '';
        if (st.hl === 'X' && inLine(X, i, j)) k = 'hl';
        if (st.hl === 'Y' && inLine(Y, i, j)) k = 'hl';
        if (st.mark && st.tot && ((i === r || j === c) && (inLine(X, i, j) || inLine(Y, i, j)) && !(i === r && j === c))) k = 'sel';
        if (st.cell && i === A.ri && j === A.cj) k = 'sel';
        cells[i].push(v); cls[i].push(k);
      }
    }
    return { type: 'matrix', caption: st.caption || 'Çapraz tablo (kişi sayıları)', corner: `${ctx.rowName} \\ ${ctx.colName}`, rowLabels: rl, colLabels: cl, cells, cls };
  }

  function tableExercise(T) {
    const { ctx, counts, X, Y, A } = T;
    const r = A.r, c = A.c;
    const xs = tEv(T, X).s, ys = tEv(T, Y).s;
    const xn = tEv(T, X).n, yn = tEv(T, Y).n;
    const xc = `${xs}<sup>c</sup>`;
    const PXY = F(A.nXY, A.N), PY = F(A.nY, A.N), PX = F(A.nX, A.N);
    const cond = F(A.nXY, A.nY), rev = F(A.nXY, A.nX), condC = F(A.nY - A.nXY, A.nY);
    // ikinci yol: ortak olasılık tablosu / Bayes biçimi
    const joint = counts.map((row) => row.map((v) => F(v, A.N)));
    const addAll = (xs) => xs.reduce((a, b) => a.add(b), F(0));
    const PYjoint = Y.kind === 'row' ? addAll(joint[Y.k]) : addAll(joint.map((row) => row[Y.k]));
    const viaJoint = joint[A.ri][A.cj].div(PYjoint);
    const viaBayes = rev.mul(PX).div(PY);
    if (!cond.eq(viaJoint) || !cond.eq(viaBayes)) throw new Error('table: iki yol uyuşmuyor');
    if (!condC.eq(F(1).sub(cond))) throw new Error('table: tümleyen uyuşmuyor');

    const sumLine = (e) => (e.kind === 'row' ? counts[e.k].join(' + ') : counts.map((row) => row[e.k]).join(' + '));
    const html = `<table><tr><th></th>${ctx.cols.slice(0, c).map((x) => `<th>${x.n} (${x.s})</th>`).join('')}</tr>${counts.map((row, i) => `<tr><th>${ctx.rows[i].n} (${ctx.rows[i].s})</th>${row.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
    const statement = `<p>${ctx.intro} Tablodaki sayılar kişi sayısıdır.</p>${html}
      <p>Bu kişiler arasından <b>rastgele biri</b> seçiliyor (her kişi eşit olasılıklı). Olaylar:<br>
      <b>${xs}</b>: ${tVar(T, X)} = <b>${xn}</b> &nbsp;·&nbsp; <b>${ys}</b>: ${tVar(T, Y)} = <b>${yn}</b></p>
      <p><b>Amaç:</b> P(${xs} | ${ys}) ve ters yöndeki P(${ys} | ${xs}) olasılıklarını bulup karşılaştırmak.</p>${NUMNOTE}`;

    const steps = [];
    steps.push(NUM(
      `<b>Marjinal toplamlar.</b> n(${xs}) = ${xs} kategorisinin toplamı, n(${ys}) = ${ys} kategorisinin toplamı ve tüm tablodaki kişi sayısı N nedir?`,
      [fld(`n(${xs})`, A.nX), fld(`n(${ys})`, A.nY), fld('N', A.N)],
      `n(${xs}) = ${sumLine(X)} = <b>${A.nX}</b>; n(${ys}) = ${sumLine(Y)} = <b>${A.nY}</b>; N = <b>${A.N}</b> (tüm hücrelerin toplamı).`,
      { hint: 'Satır ya da sütun toplamları: ilgili satırdaki/sütundaki sayıları topla; N için hepsini topla.',
        viz: tableViz(T, { tot: true, mark: true, caption: `Marjinal toplamlar (mavi: n(${xs}) ve n(${ys}))` }) }
    ));
    steps.push(NUM(
      `<b>Ortak ve marjinal olasılıklar.</b> P(${xs}∩${ys}) = P(${xs}${ys}) (iki özelliğin birlikte olduğu hücre) ve P(${ys}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${xs}∩${ys})`, PXY), fld(`P(${ys})`, PY)],
      `${xs}∩${ys} hücresinde ${A.nXY} kişi var: P(${xs}∩${ys}) = ${A.nXY}/${A.N} = <b>${sh(PXY)}</b>. P(${ys}) = ${A.nY}/${A.N} = <b>${sh(PY)}</b>.`,
      { hint: 'Olasılık = sayı / N (tüm kişiler eşit olasılıklı).', viz: tableViz(T, { tot: true, cell: true, hl: 'Y', caption: `${ys} satır/sütunu (yeşil) ve ${xs}∩${ys} hücresi (mavi)` }) }
    ));
    steps.push(NUM(
      `<b>Koşullu olasılık.</b> Seçilen kişinin ${ys} olduğu biliniyor. P(${xs} | ${ys}) = P(${xs}${ys}) / P(${ys}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${xs} | ${ys})`, cond)],
      `${ys} bilgisi örnek uzayı ${ys} kategorisine (${A.nY} kişi) <b>indirger</b>: P(${xs} | ${ys}) = P(${xs}${ys}) / P(${ys}) = (${A.nXY}/${A.N}) / (${A.nY}/${A.N}) = ${A.nXY}/${A.nY} = <b>${sh(cond)}</b>.`,
      { hint: `Payda P(${ys}); pay P(${xs}${ys}). N sadeleşir: ${A.nXY}/${A.nY}.`, viz: tableViz(T, { tot: true, cell: true, hl: 'Y', caption: `Koşul: ${ys} (indirgenmiş örnek uzay yeşil)` }) }
    ));
    steps.push(NUM(
      `<b>Ters yön.</b> P(${xs}) ve P(${ys} | ${xs}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${xs})`, PX), fld(`P(${ys} | ${xs})`, rev)],
      `P(${xs}) = ${A.nX}/${A.N} = <b>${sh(PX)}</b>. Şimdi koşul ${xs}: P(${ys} | ${xs}) = P(${xs}${ys}) / P(${xs}) = ${A.nXY}/${A.nX} = <b>${sh(rev)}</b>.`,
      { hint: `Bu kez ${xs} kategorisi indirgenmiş örnek uzaydır: pay aynı (${A.nXY}), payda n(${xs}).`, viz: tableViz(T, { tot: true, cell: true, hl: 'X', caption: `Koşul: ${xs} (yeşil)` }) }
    ));
    // P(X|Y) = nXY/nY, P(Y|X) = nXY/nX: payı aynı; PAYDASI KÜÇÜK olan büyüktür ⇒ nY < nX ise P(X|Y) büyük
    const bigger = cond.gt(rev) ? 'X|Y' : 'Y|X';
    if ((A.nY < A.nX) !== cond.gt(rev)) throw new Error('table: karşılaştırma tutarsız');
    const opts = [`P(${xs} | ${ys}) &gt; P(${ys} | ${xs})`, `P(${xs} | ${ys}) &lt; P(${ys} | ${xs})`, `P(${xs} | ${ys}) = P(${ys} | ${xs})`];
    steps.push(CH(
      `<b>Karşılaştırma.</b> P(${xs} | ${ys}) = ${d4(cond)} ve P(${ys} | ${xs}) = ${d4(rev)}. Hangisi doğru?`,
      bigger === 'X|Y' ? opts[0] : opts[1], bigger === 'X|Y' ? [opts[1], opts[2]] : [opts[0], opts[2]],
      `İkisinin payı aynı (P(${xs}${ys})); paydaları P(${ys}) = ${d4(PY)} ve P(${xs}) = ${d4(PX)}. Payda küçük olan oran büyüktür ⇒ <b>P(${xs} | ${ys}) ${bigger === 'X|Y' ? '&gt;' : '&lt;'} P(${ys} | ${xs})</b>. Genel olarak <b>P(A|B) ≠ P(B|A)</b>: hangi olayın "koşul" olduğu önemlidir.`,
      { keepOrder: true }
    ));
    steps.push(NUM(
      `<b>Tümleyen.</b> P(${xc} | ${ys}) nedir? ${xc} = "${xs} değil". <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${xc} | ${ys})`, condC)],
      `${ys} kategorisinde ${xs} olmayanlar: ${A.nY} − ${A.nXY} = ${A.nY - A.nXY} kişi ⇒ ${A.nY - A.nXY}/${A.nY} = <b>${sh(condC)}</b>. Kontrol: 1 − P(${xs} | ${ys}) = 1 − ${d4(cond)} = ${d4(condC)} (P(·|${ys}) bir olasılıktır, toplam 1).`,
      { hint: '1 − P(X | Y) ya da (n(Y) − n(XY)) / n(Y).', viz: tableViz(T, { tot: true, cell: true, hl: 'Y', caption: `${ys} içinde ${xs} olmayanlar` }) }
    ));

    return {
      title: T.ctx.id === 'gender-emp' && T.counts[0][0] === 460 ? 'Çapraz tablo · P(M | E) (Ders notu örneği)' : 'Çapraz tablo · koşullu olasılık',
      statement,
      viz: tableViz(T, { tot: false, caption: 'Çapraz tablo (marjinaller henüz yok)' }),
      steps,
      data: { kind: 'table', ctx: T.ctx.id, counts: T.counts, X, Y, answer: cond, reverse: rev },
      solution: `P(${xs} | ${ys}) = P(${xs}${ys})/P(${ys}) = ${A.nXY}/${A.nY} = <b>${sh(cond)}</b>; P(${ys} | ${xs}) = ${A.nXY}/${A.nX} = <b>${sh(rev)}</b> — P(A|B) ≠ P(B|A).`,
    };
  }

  PT.registerDrill({
    id: 'cond-prob-table',
    topic: '3.1',
    title: 'Çapraz tablodan koşullu olasılık',
    description: 'İki yönlü çapraz tablo (cinsiyet × istihdam, bölüm × sınıf, …): marjinaller, P(A∩B), P(A|B) = P(AB)/P(B), ters yön P(B|A) ve P(A|B) ≠ P(B|A) karşılaştırması.',
    options: [{ key: 'notes', label: 'Ders notundaki örneği kullan (H3 s.44 / H4 s.14: P(M|E))', type: 'checkbox', default: false }],
    generate(rng, opts) {
      opts = opts || {};
      return tableExercise(tableCase(rng, !!opts.notes));
    },
    tableCase,
    tableMetrics,
  });

  /* ====================================================================================================
     3.1 · cond-prob-dice
     ==================================================================================================== */
  const nSum = (s) => 6 - Math.abs(s - 7); // iki zarda toplamı s olan sonuç sayısı (2..12)
  const in6 = (x) => x >= 1 && x <= 6;

  // ---- iki zar
  function diceCase(rng, notes) {
    const T = notes ? 'first-sum' : rng.pick(['first-sum', 'first-sumge', 'sum-first', 'one-sum', 'diff-sum']);
    for (let tries = 0; tries < 400; tries++) {
      let k = rng.int(1, 6), s = rng.int(3, 11), E, Fp, Ed, Fd, closed;
      if (notes) { k = 3; s = 8; }
      if (T === 'first-sum') {
        closed = in6(s - k) ? F(1, 6) : F(0);
        E = (a, b) => a + b === s; Fp = (a) => a === k; Ed = `toplam ${s}`; Fd = `ilk zar ${k}`;
      } else if (T === 'first-sumge') {
        const need = Math.max(1, s - k);
        closed = need > 6 ? F(0) : F(7 - need, 6);
        E = (a, b) => a + b >= s; Fp = (a) => a === k; Ed = `toplam en az ${s}`; Fd = `ilk zar ${k}`;
      } else if (T === 'sum-first') {
        closed = in6(s - k) ? F(1, nSum(s)) : F(0);
        E = (a) => a === k; Fp = (a, b) => a + b === s; Ed = `ilk zar ${k}`; Fd = `toplam ${s}`;
      } else if (T === 'one-sum') {
        closed = in6(s - k) ? F(s === 2 * k ? 1 : 2, 11) : F(0);
        E = (a, b) => a + b === s; Fp = (a, b) => a === k || b === k; Ed = `toplam ${s}`; Fd = `en az bir zar ${k}`;
      } else {
        const odd = s % 2 === 0 && in6(s / 2) ? 1 : 0;
        closed = F(nSum(s) - odd, 30);
        E = (a, b) => a + b === s; Fp = (a, b) => a !== b; Ed = `toplam ${s}`; Fd = 'iki zar farklı';
      }
      if (closed.isZero() || closed.eq(1)) continue;
      const cells = [];
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) cells.push([a, b]);
      const Fc = cells.filter((p) => Fp(p[0], p[1])), EFc = Fc.filter((p) => E(p[0], p[1])), Ec = cells.filter((p) => E(p[0], p[1]));
      const ans = F(EFc.length, Fc.length);
      if (!ans.eq(closed)) throw new Error('dice: kapalı formül ≠ enumerasyon');
      return { kind: 'dice', spec: { type: T, k, s }, Ed, Fd, N: 36, Fc, EFc, Ec, ans };
    }
    throw new Error('uygun zar örneği bulunamadı');
  }
  function diceViz(c, stage) {
    return { type: 'dice', caption: stage ? 'F (mavi) = indirgenmiş örnek uzay; E∩F (yeşil)' : '36 sonucun örnek uzayı', given: stage >= 1 ? c.Fc : [], highlight: stage >= 2 ? c.EFc : [] };
  }

  // ---- madeni paralar
  function coinCase(rng, notes, which) {
    let T, n, m;
    if (notes) { T = which === 'b' ? 'atleast-all' : 'first-all'; n = 2; m = 1; }
    else {
      T = rng.pick(['first-all', 'atleast-all', 'first-exact', 'exact-first']);
      n = rng.pick([2, 3, 3]);
      m = rng.int(1, n);
    }
    for (let tries = 0; tries < 400; tries++) {
      if (!notes && tries > 0) { T = rng.pick(['first-all', 'atleast-all', 'first-exact', 'exact-first']); n = rng.pick([2, 3, 3]); m = rng.int(1, n); }
      let E, Fp, Ed, Fd, closed;
      const all = n === 2 ? 'ikisi de tura' : 'üçü de tura';
      if (T === 'first-all') { closed = F(1, 2 ** (n - 1)); E = (b) => sum(b) === n; Fp = (b) => b[0] === 1; Ed = all; Fd = 'ilk atış tura'; }
      else if (T === 'atleast-all') {
        if (m >= n) continue;
        let d = 0; for (let t = m; t <= n; t++) d += Number(C.C(n, t));
        closed = F(1, d); E = (b) => sum(b) === n; Fp = (b) => sum(b) >= m; Ed = all; Fd = m === 1 ? 'en az bir atış tura' : `en az ${m} atış tura`;
      } else if (T === 'first-exact') {
        closed = F(Number(C.C(n - 1, m - 1)), 2 ** (n - 1)); E = (b) => sum(b) === m; Fp = (b) => b[0] === 1; Ed = `tam ${m} tura`; Fd = 'ilk atış tura';
      } else {
        if (m >= n) continue;
        closed = F(m, n); E = (b) => b[0] === 1; Fp = (b) => sum(b) === m; Ed = 'ilk atış tura'; Fd = `tam ${m} tura`;
      }
      if (closed.isZero() || closed.eq(1)) continue;
      const seqs = [];
      for (let x = 0; x < 2 ** n; x++) { const b = []; for (let i = n - 1; i >= 0; i--) b.push((x >> i) & 1); seqs.push(b); }
      const lab = (b) => b.map((v) => (v ? 'T' : 'Y')).join('');
      const Fc = seqs.filter(Fp).map(lab), EFc = seqs.filter((b) => Fp(b) && E(b)).map(lab), Ec = seqs.filter(E).map(lab);
      const ans = F(EFc.length, Fc.length);
      if (!ans.eq(closed)) throw new Error('coins: kapalı formül ≠ enumerasyon');
      return { kind: 'coins', spec: { type: T, n, m }, Ed, Fd, N: 2 ** n, Fc, EFc, Ec, ans, n };
    }
    throw new Error('uygun madeni para örneği bulunamadı');
  }
  function coinViz(c, stage) {
    const n = c.n, rows = [], cols = ['T', 'Y'];
    for (let x = 0; x < 2 ** (n - 1); x++) { let s = ''; for (let i = n - 2; i >= 0; i--) s += (x >> i) & 1 ? 'T' : 'Y'; rows.push(s); }
    const cells = rows.map((rw) => cols.map((cl) => rw + cl));
    const cls = cells.map((row) => row.map((o) => {
      if (stage >= 2 && c.EFc.includes(o)) return 'hl';
      if (stage >= 1) return c.Fc.includes(o) ? 'sel' : 'dim';
      return '';
    }));
    return { type: 'matrix', caption: `${n} madeni para · T = tura, Y = yazı${stage ? ' · mavi: F, yeşil: E∩F' : ''}`, corner: `ilk ${n - 1} atış ↓ · son atış →`, rowLabels: rows, colLabels: cols, cells, cls };
  }

  // iki zar + madeni para için ortak: sayarak (indirgenmiş örnek uzay) çözüm adımları
  function countingExercise(c, title, statementHtml, vizFn) {
    const nE = c.Ec.length, nF = c.Fc.length, nEF = c.EFc.length, N = c.N;
    const PEF = F(nEF, N), PF = F(nF, N);
    const rev = F(nEF, nE);
    const steps = [];
    steps.push(NUM(
      `<b>İndirgenmiş örnek uzay.</b> F gerçekleştiğine göre geriye kaç sonuç kaldı? n(F) = ?`,
      [fld('n(F)', nF)],
      `F = "${c.Fd}" ile uyumlu sonuçlar: ${nF} tane. F bilindiği için <b>yeni örnek uzay F</b>'dir (her sonuç yine eşit olasılıklı).`,
      { hint: 'Sonuçları tek tek say; mavi hücreler/koşula uyan sonuçlar.', viz: vizFn(c, 1) }
    ));
    steps.push(NUM(
      `F'nin içinde E'ye de uyan sonuç sayısı n(E∩F) = ? <span class="muted">(E: ${c.Ed})</span>`,
      [fld('n(E∩F)', nEF)],
      `F içinde "${c.Ed}" olanlar: ${nEF} tane ⇒ n(E∩F) = <b>${nEF}</b>.`,
      { hint: 'F ile E ortak sonuçları (yeşil).', viz: vizFn(c, 2) }
    ));
    steps.push(NUM(
      `<b>Koşullu olasılık.</b> P(E | F) = n(E∩F) / n(F) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(E | F)', c.ans)],
      `P(E | F) = <b>${nd(nEF, nF, c.ans)}</b>. İndirgenmiş örnek uzayda sonuçlar hâlâ eşit olasılıklıdır.`,
      { hint: 'Yeni örnek uzay F olduğundan payda n(F), pay n(E∩F).', viz: vizFn(c, 2) }
    ));
    steps.push(NUM(
      `<b>Tanım ile kontrol.</b> Orijinal örnek uzayda (${N} eşit olasılıklı sonuç) P(E∩F) ve P(F) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(E∩F)', PEF), fld('P(F)', PF)],
      `P(E∩F) = ${nd(nEF, N, PEF)}; P(F) = ${nd(nF, N, PF)} ⇒ P(E|F) = P(EF)/P(F) = ${sh(c.ans)} (aynı sonuç).`,
      { hint: 'Orijinal örnek uzayda olasılık = sayı / ' + N + '.' }
    ));
    steps.push(CH(
      `Koşullu olasılığın tanımı hangisidir?`,
      'P(E | F) = P(E∩F) / P(F)',
      ['P(E | F) = P(E∩F) / P(E)', 'P(E | F) = P(E) + P(F) − P(E∩F)', 'P(E | F) = P(E) / P(F)'],
      'F biliniyorsa örnek uzay F\'e daralır: E\'nin yalnızca F ile kesişen kısmı sayılır ve F\'nin olasılığına bölünür (Ross, Eq. 2.1; notlarda görsel; standart yazımla yazıldı).',
      { keepOrder: true }
    ));
    steps.push(NUM(
      `<b>Ters yön.</b> P(F | E) = n(E∩F) / n(E) nedir? (E: ${c.Ed}) P(E | F) ile aynı mı? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(F | E)', rev)],
      `n(E) = ${nE} ⇒ P(F | E) = <b>${nd(nEF, nE, rev)}</b>. Genelde P(E|F) ≠ P(F|E): koşul farklı, indirgenmiş örnek uzay farklı${rev.eq(c.ans) ? ' (bu örnekte n(E) = n(F) olduğu için sayılar tesadüfen eşit)' : ''}.`,
      { hint: 'Bu kez E bilinir; payda n(E).' }
    ));
    return {
      title,
      statement: statementHtml + NUMNOTE,
      viz: vizFn(c, 0),
      steps,
      data: { kind: c.kind, spec: c.spec, answer: c.ans, reverse: rev },
      solution: `P(E | F) = n(E∩F)/n(F) = <b>${nd(nEF, nF, c.ans)}</b>.`,
    };
  }

  function diceExercise(c) {
    const isNotes = c.spec.type === 'first-sum' && c.spec.k === 3 && c.spec.s === 8;
    return countingExercise(c, isNotes ? 'İki zar · P(toplam 8 | ilk zar 3) (Ders notu örneği)' : 'İki zar · indirgenmiş örnek uzay',
      `<p>İki hilesiz zar atılıyor; 36 sonucun hepsi eşit olasılıklıdır (her biri 1/36). Olaylar:<br>
       <b>E</b>: ${c.Ed} &nbsp;·&nbsp; <b>F</b>: ${c.Fd}</p>
       <p><b>F gerçekleştiği biliniyorsa</b> E'nin (koşullu) olasılığı P(E | F) nedir?</p>`, diceViz);
  }
  function coinExercise(c) {
    const isNotes = c.n === 2 && ((c.spec.type === 'first-all') || (c.spec.type === 'atleast-all' && c.spec.m === 1));
    return countingExercise(c, isNotes ? 'İki madeni para (Ders notu örneği)' : `${c.n} madeni para · indirgenmiş örnek uzay`,
      `<p>Adil bir madeni para ${c.n} kez atılıyor; ${c.N} sonucun (T = tura, Y = yazı) hepsi eşit olasılıklıdır. Olaylar:<br>
       <b>E</b>: ${c.Ed} &nbsp;·&nbsp; <b>F</b>: ${c.Fd}</p>
       <p><b>F gerçekleştiği biliniyorsa</b> E'nin olasılığı P(E | F) nedir?</p>`, coinViz);
  }

  // ---- ağırlıklı zar (çiftler tek sayıların k katı)
  const WB = [{ n: 'tam kare', set: [1, 4] }, { n: 'asal sayı', set: [2, 3, 5] }, { n: 'çift sayı', set: [2, 4, 6] }, { n: 'tek sayı', set: [1, 3, 5] }, { n: '3\'ün katı', set: [3, 6] }];
  const WA = [{ n: '3\'ten büyük', set: [4, 5, 6] }, { n: '1\'den büyük', set: [2, 3, 4, 5, 6] }, { n: '4\'ten küçük ya da eşit', set: [1, 2, 3, 4] }, { n: '3 ya da daha büyük', set: [3, 4, 5, 6] }, { n: '5\'ten küçük ya da eşit', set: [1, 2, 3, 4, 5] }];
  function weightedCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      let k = rng.pick([2, 3]), B = rng.pick(WB), A = rng.pick(WA);
      if (notes) { k = 2; B = WB[0]; A = WA[0]; }
      const w = (i) => (i % 2 === 1 ? 1 : k);
      const AB = A.set.filter((i) => B.set.includes(i));
      if (!AB.length || AB.length === A.set.length) continue;
      if (!A.set.some((i) => i % 2 === 1)) continue; // w'(tek) tanımlı olsun
      const tot = 3 + 3 * k;
      // yol 1: olasılıklar
      const p = (i) => F(w(i), tot);
      const PA = A.set.map(p).reduce((x, y) => x.add(y), F(0));
      const PB = B.set.map(p).reduce((x, y) => x.add(y), F(0));
      const PAB = AB.map(p).reduce((x, y) => x.add(y), F(0));
      const ans = PAB.div(PA);
      // yol 2: A içinde yeniden normalizasyon (w' : tek sayı başına yeni olasılık)
      const oddA = A.set.filter((i) => i % 2 === 1).length, evenA = A.set.length - oddA;
      const wp = F(1, oddA + k * evenA);
      const ans2 = AB.map((i) => wp.mul(w(i))).reduce((x, y) => x.add(y), F(0));
      if (!ans.eq(ans2)) throw new Error('weighted: iki yol uyuşmuyor');
      if (!PA.eq(F(sum(A.set.map(w)), tot))) throw new Error('weighted: PA');
      if (ans.eq(PB)) continue; // P(B|A) ≠ P(B): "farklı örnek uzay → farklı olasılık"
      if (ans.d > 30n || PA.d > 30n) continue;
      return { kind: 'weighted', spec: { k, B: B.set, A: A.set, Bn: B.n, An: A.n }, k, B, A, AB, tot, p, PA, PB, PAB, ans, wp, oddA, evenA };
    }
    throw new Error('uygun ağırlıklı zar örneği bulunamadı');
  }
  function weightedViz(c, stage) {
    const cells = [[1, 2, 3, 4, 5, 6].map((i) => c.p(i).html()),
      [1, 2, 3, 4, 5, 6].map((i) => (stage >= 2 ? (c.A.set.includes(i) ? c.p(i).div(c.PA).html() : '0') : '?'))];
    const cls = [[1, 2, 3, 4, 5, 6].map((i) => (stage >= 1 ? (c.AB.includes(i) ? 'hl' : c.A.set.includes(i) ? 'sel' : 'dim') : '')),
      [1, 2, 3, 4, 5, 6].map((i) => (stage >= 2 ? (c.AB.includes(i) ? 'hl' : c.A.set.includes(i) ? 'sel' : 'dim') : ''))];
    return { type: 'matrix', caption: 'Zar sonucu için olasılıklar (mavi: A, yeşil: A∩B)', corner: 'sonuç', rowLabels: ['P(i)', 'P(i | A)'], colLabels: ['1', '2', '3', '4', '5', '6'], cells, cls };
  }
  function weightedExercise(c) {
    const isNotes = c.k === 2 && c.B.n === 'tam kare' && c.A.n === '3\'ten büyük';
    const setTxt = (s) => `{${s.join(', ')}}`;
    const steps = [];
    steps.push(NUM(
      `<b>Ağırlıklar.</b> Çift sayılar tek sayıların ${c.k} katı kadar olasıdır. Tek bir tek sayının olasılığı ve tek bir çift sayının olasılığı nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(tek sayı, her biri)', F(1, c.tot)), fld('P(çift sayı, her biri)', F(c.k, c.tot))],
      `3 tek + 3 çift sayı: 3·x + 3·${c.k}x = 1 ⇒ x = 1/${c.tot}. Tek: <b>${sh(F(1, c.tot))}</b>, çift: <b>${sh(F(c.k, c.tot))}</b>.`,
      { hint: `Tek sayıya x, çift sayıya ${c.k}x ver; toplam 1.`, viz: weightedViz(c, 0) }
    ));
    steps.push(NUM(
      `<b>A, B ve kesişim.</b> A = "${c.A.n}" = ${setTxt(c.A.set)}, B = "${c.B.n}" = ${setTxt(c.B.set)}. P(B), P(A) ve P(A∩B) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(B)', c.PB), fld('P(A)', c.PA), fld('P(A∩B)', c.PAB)],
      `P(B) = ${sh(c.PB)}; P(A) = ${sh(c.PA)}; A∩B = ${setTxt(c.AB)} ⇒ P(A∩B) = <b>${sh(c.PAB)}</b>.`,
      { hint: 'Kümelerdeki her sonucun olasılığını (tek ya da çift) topla.', viz: weightedViz(c, 1) }
    ));
    steps.push(NUM(
      `<b>Koşullu olasılık.</b> Zarın sonucunun A'da olduğu biliniyor. P(B | A) = P(A∩B) / P(A) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(B | A)', c.ans)],
      `P(B | A) = P(A∩B)/P(A) = (${c.PAB.html()}) / (${c.PA.html()}) = <b>${sh(c.ans)}</b>. Koşulsuz P(B) = ${sh(c.PB)} idi: aynı olay, farklı örnek uzayda farklı olasılık.`,
      { hint: 'P(A∩B) ve P(A) bir önceki adımda.', viz: weightedViz(c, 1) }
    ));
    steps.push(NUM(
      `<b>Yeniden normalizasyon (ders notundaki yol).</b> A içinde her tek sayıya yeni olasılık <b>w</b>, her çift sayıya ${c.k}w verilir ve toplam 1 olmalıdır. w nedir ve bununla P(B | A) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('w', c.wp), fld('P(B | A)', c.ans)],
      `A'da ${c.oddA} tek ve ${c.evenA} çift sayı var: ${c.oddA}w + ${c.evenA}·${c.k}w = 1 ⇒ w = <b>${sh(c.wp)}</b>. A∩B = ${setTxt(c.AB)} ⇒ P(B | A) = ${c.AB.map((i) => (i % 2 === 1 ? 'w' : c.k + 'w')).join(' + ')} = <b>${sh(c.ans)}</b> (önceki adımla aynı).`,
      { hint: 'Yeni olasılıklar orijinallerle orantılıdır; toplamları A üzerinde 1 olacak şekilde ölçeklenir.', viz: weightedViz(c, 2) }
    ));
    steps.push(CH(
      `Neden A içindeki olasılıkları yeniden ölçekleyip (w ile) toplamı 1 yapmamız gerekir?`,
      'Koşullu olasılıklar A üzerinde bir olasılık dağılımı oluşturur; A içinde orijinal olasılıkların toplamı P(A) &lt; 1 olduğundan P(A)\'ya bölünür',
      ['Koşul verildiğinde zarın ağırlıkları değişir, zar adil hâle gelir', 'Çünkü P(B|A) her zaman P(B)\'den büyüktür', 'Çünkü A dışındaki sonuçların olasılığı artık 1/6 olur'],
      `A bilindiğinde A dışındaki sonuçların koşullu olasılığı 0 olur; A içindeki sonuçlar orijinal olasılıklarıyla orantılı kalır ve toplam 1 olacak şekilde P(A) = ${sh(c.PA)} ile bölünür.`,
      {}
    ));
    return {
      title: isNotes ? 'Ağırlıklı zar · P(tam kare | 3\'ten büyük) (Ders notu örneği)' : 'Ağırlıklı zar · yeniden normalizasyon',
      statement: `<p>Bir zar, <b>çift sayılar tek sayıların ${c.k} katı kadar olası</b> olacak şekilde hazırlanmıştır (örnek uzay S = {1,2,3,4,5,6}).</p>
        <p>B: sonuç <b>${c.B.n}</b> = ${setTxt(c.B.set)}; A: sonuç <b>${c.A.n}</b> = ${setTxt(c.A.set)}.</p>
        <p>Zarın sonucunun A'da olduğu bilindiğine göre B'nin koşullu olasılığı P(B | A) nedir?</p>${NUMNOTE}`,
      viz: weightedViz(c, 0),
      steps,
      data: { kind: 'weighted', spec: c.spec, answer: c.ans },
      solution: `P(B | A) = P(A∩B)/P(A) = ${sh(c.ans)}.`,
    };
  }

  // ---- Joe'nun anahtarı (solda yok ⇒ sağda)
  const KCTX = [
    { id: 'joe', intro: 'Joe kayıp anahtarının asılı ceketinin iki cebinden birinde olduğundan %{S} emin: %{a} ihtimalle sol cepte, %{b} ihtimalle sağ cepte (geri kalan ihtimalle başka bir yerde).',
      A: 'sol cep', Aloc: 'sol cepte', B: 'sağ cep', Bloc: 'sağ cepte', Bgen: 'sağ cebin', As: 'L', Bs: 'R', search: 'Sol cebi arıyor ve anahtarı bulamıyor.', other: 'diğer cepte' },
    { id: 'books', intro: 'Ayşe ders notunun iki rafta olabileceğini düşünüyor: %{a} ihtimalle üst rafta, %{b} ihtimalle alt rafta (geri kalan ihtimalle odada başka bir yerde).',
      A: 'üst raf', Aloc: 'üst rafta', B: 'alt raf', Bloc: 'alt rafta', Bgen: 'alt rafın', As: 'U', Bs: 'D', search: 'Üst rafı arıyor ve notu bulamıyor.', other: 'alt rafta' },
  ];
  function keyCase(rng, notes) {
    for (let tries = 0; tries < 400; tries++) {
      const ctx = notes ? KCTX[0] : rng.pick(KCTX);
      let a = rng.int(2, 8) * 5, b = rng.int(2, 8) * 5; // yüzde
      if (notes) { a = 40; b = 40; }
      if (a + b > 85) continue;
      const e = 100 - a - b;
      // yol 1: P(RL^c)/P(L^c) = P(R)/(1−P(L)); yol 2: üç noktalı örnek uzayda {R,O} üzerine indirgeme
      const ans = fr(b, 100).div(F(1).sub(fr(a, 100)));
      const ans2 = fr(b, b + e);
      if (!ans.eq(ans2)) throw new Error('key: iki yol uyuşmuyor');
      if (ans.eq(F(1, 2)) && !notes) continue;
      if (ans.d > 20n) continue;
      return { kind: 'key', ctx, spec: { a, b, e, ctx: ctx.id }, a, b, e, ans };
    }
    throw new Error('uygun anahtar örneği bulunamadı');
  }
  function keyViz(c, stage) {
    const cond = stage >= 1;
    const vals = cond ? [0, c.b / (c.b + c.e), c.e / (c.b + c.e)] : [c.a / 100, c.b / 100, c.e / 100];
    return { type: 'bars', caption: cond ? `Koşullu dağılım (${c.ctx.A} dışlandı)` : 'Başlangıç olasılıkları', labels: [c.ctx.As, c.ctx.Bs, 'Başka'], values: vals, highlight: [1], decimals: 4, valueLabels: vals.map((v) => (+v.toFixed(4)).toString()) };
  }
  function keyExercise(c) {
    const { ctx } = c;
    const isNotes = ctx.id === 'joe' && c.a === 40 && c.b === 40;
    const Pc = F(1).sub(fr(c.a, 100));
    const steps = [];
    steps.push(NUM(
      `<b>Koşulun olasılığı.</b> ${ctx.A.charAt(0).toUpperCase() + ctx.A.slice(1)} aranıp bulunamadı: olay ${ctx.As}<sup>c</sup> = "${ctx.Aloc} değil". P(${ctx.As}<sup>c</sup>) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${ctx.As}<sup>c</sup>)`, Pc)],
      `P(${ctx.As}<sup>c</sup>) = 1 − P(${ctx.As}) = 1 − ${c.a / 100} = <b>${sh(Pc)}</b>.`,
      { hint: 'Tümleyen kuralı: P(Eᶜ) = 1 − P(E).', viz: keyViz(c, 0) }
    ));
    steps.push(NUM(
      `<b>Kesişim.</b> P(${ctx.Bs}∩${ctx.As}<sup>c</sup>) nedir? (${ctx.B} ile ${ctx.A} aynı anda söz konusu olamaz.) <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${ctx.Bs}${ctx.As}<sup>c</sup>)`, fr(c.b, 100))],
      `${ctx.Bloc} olan anahtar zaten ${ctx.Aloc} değildir: ${ctx.Bs} ⊂ ${ctx.As}<sup>c</sup> ⇒ ${ctx.Bs}∩${ctx.As}<sup>c</sup> = ${ctx.Bs} ve P(${ctx.Bs}${ctx.As}<sup>c</sup>) = P(${ctx.Bs}) = <b>${c.b / 100}</b>.`,
      { hint: `${ctx.Bloc} olmak ${ctx.Aloc} olmamayı içerir.` }
    ));
    steps.push(NUM(
      `<b>Koşullu olasılık.</b> P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = P(${ctx.Bs}${ctx.As}<sup>c</sup>) / P(${ctx.As}<sup>c</sup>) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${ctx.Bs} | ${ctx.As}<sup>c</sup>)`, c.ans)],
      `P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = ${c.b / 100} / ${(100 - c.a) / 100} = <b>${sh(c.ans)}</b>.${isNotes ? ' (Ders notu: P(R|Lᶜ) = P(R)/(1−P(L)) = 2/3.)' : ''}`,
      { hint: 'P(R)/(1 − P(L)).', viz: keyViz(c, 1) }
    ));
    steps.push(NUM(
      `<b>Kontrol.</b> Aynı koşulda anahtarın <b>başka bir yerde</b> olma olasılığı P(başka | ${ctx.As}<sup>c</sup>) nedir? (Koşullu olasılıklar ${ctx.As}<sup>c</sup> içinde toplam 1 yapmalı.) <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(başka | ' + ctx.As + '<sup>c</sup>)', fr(c.e, c.b + c.e))],
      `P(başka ∩ ${ctx.As}<sup>c</sup>) = ${c.e / 100} ⇒ ${c.e / 100} / ${(100 - c.a) / 100} = <b>${sh(fr(c.e, c.b + c.e))}</b>. Toplam: ${sh(c.ans)} + ${sh(fr(c.e, c.b + c.e))} = 1.`,
      { hint: `(Başka yer) + ${ctx.B} = ${ctx.As}<sup>c</sup> kümesinin tamamı.` }
    ));
    steps.push(CH(
      `Yaygın bir yanlış: "Anahtar iki cepten birinde, soldaysa yok ⇒ olasılık 1/2 (ya da hâlâ %${c.b})". Neden yanlıştır?`,
      `Koşul "${ctx.Aloc} değil" bilgisini ekler: örnek uzay ${ctx.As}<sup>c</sup>'ye daralır, payda 1 − P(${ctx.As}) = ${sh(Pc)} olur ve ${ctx.Bgen} olasılığı büyür`,
      ['Koşullu olasılık her zaman koşulsuzdan küçüktür', `Çünkü P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = P(${ctx.Bs})/P(${ctx.As}) olur`, `Çünkü ${ctx.A} aranınca ${ctx.Bgen} olasılığı değişmez (hâlâ %${c.b})`],
      `P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = ${sh(c.ans)} &gt; P(${ctx.Bs}) = ${c.b / 100}: elenen olasılık kütlesi (%${c.a}) kalan seçeneklere orantılı dağıtılır.`,
      {}
    ));
    return {
      title: isNotes ? 'Joe\'nun anahtarı (Ders notu örneği)' : 'Koşullu olasılık · kayıp eşya',
      statement: `<p>${ctx.intro.replace('%{S}', '%' + (c.a + c.b)).replace('%{a}', '%' + c.a).replace('%{b}', '%' + c.b)}</p>
        <p>${ctx.search} Anahtarın (eşyanın) <b>${ctx.other}</b> olma koşullu olasılığı nedir?</p>${NUMNOTE}`,
      viz: keyViz(c, 0),
      steps,
      data: { kind: 'key', spec: c.spec, answer: c.ans },
      solution: `P(${ctx.Bs} | ${ctx.As}<sup>c</sup>) = P(${ctx.Bs})/(1 − P(${ctx.As})) = ${sh(c.ans)}.`,
    };
  }

  const NOTES_DICE_SCEN = ['dice', 'coins', 'weighted', 'key'];
  PT.registerDrill({
    id: 'cond-prob-dice',
    topic: '3.1',
    title: 'Indirgenmiş örnek uzay (zar, madeni para, kayıp anahtar)',
    description: 'İki zar, madeni paralar, ağırlıklı zar ve kayıp eşya: koşul bilgisi örnek uzayı küçültür; sayarak (ve yeniden normalizasyonla) P(E | F) hesapla.',
    options: [
      { key: 'notes', label: 'Ders notundaki örnekleri kullan (zar 1/6, madeni para 1/2 ve 1/3, ağırlıklı zar 2/5, Joe 2/3)', type: 'checkbox', default: false },
      { key: 'scenario', label: 'Senaryo', type: 'select', default: 'mix', choices: [
        { value: 'mix', label: 'Karışık' }, { value: 'dice', label: 'İki zar' }, { value: 'coins', label: 'Madeni paralar' },
        { value: 'weighted', label: 'Ağırlıklı zar' }, { value: 'key', label: 'Kayıp eşya (Joe)' }] },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const notes = !!opts.notes;
      let scen = opts.scenario || 'mix';
      if (scen === 'mix') scen = notes ? rng.pick(NOTES_DICE_SCEN) : rng.pick(['dice', 'dice', 'coins', 'coins', 'weighted', 'key']);
      if (scen === 'dice') return diceExercise(diceCase(rng, notes));
      if (scen === 'coins') return coinExercise(coinCase(rng, notes, opts.which || (notes ? rng.pick(['a', 'b']) : undefined)));
      if (scen === 'weighted') return weightedExercise(weightedCase(rng, notes));
      return keyExercise(keyCase(rng, notes));
    },
    diceCase, coinCase, weightedCase, keyCase,
  });

  /* ====================================================================================================
     3.2 · multiplication-rule
     ==================================================================================================== */
  const E_ = (i) => `E<sub>${i}</sub>`;
  const modelRule = '<div class="model">P(E<sub>1</sub>E<sub>2</sub>…E<sub>n</sub>) = P(E<sub>1</sub>) · P(E<sub>2</sub>|E<sub>1</sub>) · P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>) · … · P(E<sub>n</sub>|E<sub>1</sub>…E<sub>n−1</sub>)</div>';

  function urnTree(a, b, wr, ww, caption, hlPath) {
    // wr, ww: kırmızı / beyaz ağırlık (eşit olasılıklıda 1,1)
    const W0 = a * wr + b * ww;
    const p1 = fr(a * wr, W0), q1 = fr(b * ww, W0);
    const pr_r = fr((a - 1) * wr, W0 - wr), pw_r = fr(b * ww, W0 - wr);
    const pr_w = fr(a * wr, W0 - ww), pw_w = fr((b - 1) * ww, W0 - ww);
    const h = !!hlPath;
    return { type: 'tree', caption, nodes: [
      { id: 0, parent: null, label: 'Başla' },
      { id: 1, parent: 0, label: 'K₁', edge: p1.html(), hl: h },
      { id: 2, parent: 0, label: 'B₁', edge: q1.html() },
      { id: 3, parent: 1, label: 'K₂', edge: pr_r.html(), leaf: `${p1.mul(pr_r).html()}`, hl: h },
      { id: 4, parent: 1, label: 'B₂', edge: pw_r.html(), leaf: `${p1.mul(pw_r).html()}` },
      { id: 5, parent: 2, label: 'K₂', edge: pr_w.html(), leaf: `${q1.mul(pr_w).html()}` },
      { id: 6, parent: 2, label: 'B₂', edge: pw_w.html(), leaf: `${q1.mul(pw_w).html()}` },
    ] };
  }

  function urnCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      let a = rng.int(3, 9), b = rng.int(2, 7), n = rng.pick([2, 2, 3]);
      if (notes) { a = 8; b = 4; n = 2; }
      if (a < n || a + b > 14) continue;
      const cond = [];
      for (let i = 0; i < n; i++) cond.push(F(a - i, a + b - i));
      const ans = cond.reduce((x, y) => x.mul(y), F(1));
      const ans2 = fr(C.C(a, n), C.C(a + b, n)); // hipergeometrik / saymayla
      if (!ans.eq(ans2)) throw new Error('urn: iki yol uyuşmuyor');
      if (ans.lt(F(3, 100)) || ans.gt(F(7, 10)) || ans.d > 400n) continue;
      return { kind: 'urn', a, b, n, cond, ans };
    }
    throw new Error('uygun urn örneği bulunamadı');
  }
  function urnExercise(c) {
    const { a, b, n } = c;
    const isNotes = a === 8 && b === 4 && n === 2;
    const steps = [];
    const tree = (hl) => urnTree(a, b, 1, 1, `Olasılık ağacı (ilk iki çekiliş; K = kırmızı, B = beyaz)${n === 3 ? ' — 3. çekiliş aynı biçimde sürer' : ''}`, hl);
    steps.push(NUM(
      `<b>1. çekiliş.</b> P(${E_(1)}) = P(1. top kırmızı) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${E_(1)})`, c.cond[0])],
      `${a + b} topun ${a}'i kırmızı ve her top eşit olasılıklı ⇒ P(${E_(1)}) = <b>${nd(a, a + b, c.cond[0])}</b>.`,
      { hint: 'Kırmızı top sayısı / toplam top sayısı.', viz: tree(false) }
    ));
    steps.push(CH(
      `2. çekilişte (1. top kırmızı çıktıktan sonra) urn'de ne kalır ve P(${E_(2)}|${E_(1)}) nedir?`,
      `${a - 1} kırmızı + ${b} beyaz = ${a + b - 1} top ⇒ ${a - 1}/${a + b - 1}`,
      [`${a} kırmızı + ${b} beyaz = ${a + b} top ⇒ ${a}/${a + b}`, `${a - 1} kırmızı + ${b - 1} beyaz = ${a + b - 2} top ⇒ ${a - 1}/${a + b - 2}`, `${a} kırmızı + ${b - 1} beyaz = ${a + b - 1} top ⇒ ${a}/${a + b - 1}`],
      `Top geri konmadığı için urn artık ${a + b - 1} toptur ve ${a - 1}'i kırmızıdır: P(${E_(2)}|${E_(1)}) = ${a - 1}/${a + b - 1}. <b>Koşullu olasılık = ${E_(1)}'e göre daralan örnek uzay.</b>`,
      {}
    ));
    for (let i = 1; i < n; i++) {
      steps.push(NUM(
        `<b>${i + 1}. çekiliş.</b> P(${E_(i + 1)} | ${Array.from({ length: i }, (_, t) => E_(t + 1)).join('')}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
        [fld(`P(${E_(i + 1)} | …)`, c.cond[i])],
        `${i} kırmızı çekildi: urn'de ${a - i} kırmızı, ${b} beyaz, toplam ${a + b - i} top ⇒ <b>${sh(c.cond[i])}</b>.`,
        { hint: `Urn'de ${a + b - i} top kaldı; ${a - i} tanesi kırmızı.`, viz: tree(true) }
      ));
    }
    steps.push(NUM(
      `<b>Çarpma kuralı.</b> P(${Array.from({ length: n }, (_, t) => E_(t + 1)).join('')}) = ${Array.from({ length: n }, (_, t) => (t === 0 ? `P(${E_(1)})` : `P(${E_(t + 1)}|${Array.from({ length: t }, (__, u) => E_(u + 1)).join('')})`)).join(' · ')} nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(hepsi kırmızı)', c.ans)],
      `${c.cond.map((x) => x.html()).join(' · ')} = <b>${sh(c.ans)}</b>.${isNotes ? ' (Ders notu: 8/12 · 7/11 = 14/33.)' : ''}`,
      { hint: 'Üç/iki çarpanı çarp, sadeleştir.', viz: tree(true) }
    ));
    steps.push(NUM(
      `<b>İkinci yol (sayma).</b> ${a + b} toptan ${n} top seçmenin kaç yolu var ve bunların kaçında hepsi kırmızı? C(${a + b}, ${n}) ve C(${a}, ${n}) nedir?`,
      [fld(`C(${a + b}, ${n})`, C.C(a + b, n)), fld(`C(${a}, ${n})`, C.C(a, n))],
      `C(${a + b}, ${n}) = ${C.C(a + b, n)}, C(${a}, ${n}) = ${C.C(a, n)} ⇒ ${C.C(a, n)}/${C.C(a + b, n)} = ${sh(c.ans)} — çarpma kuralıyla aynı sonuç (sırasız seçim; her sıralama eşit olasılıklı).`,
      { hint: `Sırasız ${n}'li seçimlerin hepsi eşit olasılıklıdır.` }
    ));
    return {
      title: isNotes ? 'Çarpma kuralı · urn 8K 4B (Ders notu örneği)' : 'Çarpma kuralı · koymadan çekiliş',
      statement: `<p>Bir urn'de <b>${a} kırmızı</b> ve <b>${b} beyaz</b> top vardır. Toplar <b>geri konmadan</b> ${n} kez çekiliyor; her çekilişte urn'deki her top eşit olasılıkla seçilir. ${E_('i')}: i. çekilen top kırmızı. ${n} topun <b>hepsinin kırmızı</b> olma olasılığı nedir?</p>${modelRule}${NUMNOTE}`,
      viz: tree(false),
      steps,
      data: { kind: 'urn', a, b, n, answer: c.ans },
      solution: `P(hepsi kırmızı) = ${c.cond.map((x) => x.html()).join(' · ')} = <b>${sh(c.ans)}</b>.`,
    };
  }

  function wurnCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      let a = rng.int(3, 7), b = rng.int(2, 6), r = rng.int(1, 4), w = rng.int(1, 4);
      if (notes) { a = 8; b = 4; r = 2; w = 1; }
      if (r === w) continue;
      const W0 = a * r + b * w;
      const p1 = F(a * r, W0), p2 = F((a - 1) * r, (a - 1) * r + b * w);
      const ans = p1.mul(p2);
      // ikinci yol: tek tek toplar üzerinde sıralı çiftlerin enumerasyonu (ağırlıklar / kalan ağırlık)
      const wt = [];
      for (let i = 0; i < a; i++) wt.push(r);
      for (let i = 0; i < b; i++) wt.push(w);
      let ans2 = F(0);
      for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) if (i !== j) ans2 = ans2.add(F(wt[i], W0).mul(F(wt[j], W0 - wt[i])));
      if (!ans.eq(ans2)) throw new Error('wurn: iki yol uyuşmuyor');
      if (ans.lt(F(5, 100)) || ans.gt(F(8, 10)) || ans.d > 800n) continue;
      return { kind: 'wurn', a, b, r, w, W0, p1, p2, ans };
    }
    throw new Error('uygun ağırlıklı urn örneği bulunamadı');
  }
  function wurnExercise(c) {
    const { a, b, r, w } = c;
    const isNotes = a === 8 && b === 4 && r === 2 && w === 1;
    const eq = F((a * (a - 1)), (a + b) * (a + b - 1));
    const tree = (hl) => urnTree(a, b, r, w, 'Olasılık ağacı (kenar = ağırlık / kalan toplam ağırlık)', hl);
    const steps = [];
    steps.push(NUM(
      `<b>1. çekiliş.</b> Toplam ağırlık nedir ve P(${E_(1)}) = P(1. top kırmızı) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('Toplam ağırlık W', c.W0), fld(`P(${E_(1)})`, c.p1)],
      `W = ${a}·${r} + ${b}·${w} = <b>${c.W0}</b>; bir topun seçilme olasılığı = ağırlığı / toplam ağırlık ⇒ P(${E_(1)}) = ${a}·${r}/${c.W0} = <b>${sh(c.p1)}</b>.`,
      { hint: 'Kırmızıların toplam ağırlığı a·r, beyazlarınki b·w.', viz: tree(false) }
    ));
    steps.push(NUM(
      `<b>2. çekiliş.</b> 1. top kırmızı çıktı. Kalan toplam ağırlık ve P(${E_(2)}|${E_(1)}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('Kalan toplam ağırlık', c.W0 - r), fld(`P(${E_(2)}|${E_(1)})`, c.p2)],
      `Kalan: ${a - 1} kırmızı, ${b} beyaz ⇒ ağırlık ${c.W0} − ${r} = <b>${c.W0 - r}</b>; kırmızıların ağırlığı ${a - 1}·${r} = ${(a - 1) * r} ⇒ P(${E_(2)}|${E_(1)}) = <b>${sh(c.p2)}</b>.`,
      { hint: 'Çekilen topu çıkar: toplam ağırlık r kadar azalır.', viz: tree(true) }
    ));
    steps.push(NUM(
      `<b>Çarpma kuralı.</b> P(${E_(1)}${E_(2)}) = P(${E_(1)}) · P(${E_(2)}|${E_(1)}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${E_(1)}${E_(2)})`, c.ans)],
      `${c.p1.html()} · ${c.p2.html()} = <b>${sh(c.ans)}</b>. (Kontrol: tüm sıralı kırmızı çiftleri ağırlıklarıyla toplayınca aynı değer çıkar.)`,
      { hint: 'İki çarpanı çarp.', viz: tree(true) }
    ));
    steps.push(NUM(
      `<b>Karşılaştırma.</b> Tüm toplar eşit ağırlıklı (r = w) olsaydı P(iki top da kırmızı) ne olurdu? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P (r = w)', eq)],
      `r = w ise ağırlıklar sadeleşir: ${a}/${a + b} · ${a - 1}/${a + b - 1} = <b>${sh(eq)}</b>${isNotes ? ' (Ders notu (a): 14/33)' : ''}. Ağırlıklı durumda kırmızı ${r > w ? 'daha ağır' : 'daha hafif'} olduğundan ${r > w ? 'daha olası' : 'daha az olası'}: ${sh(c.ans)}.`,
      { hint: 'a/(a+b) · (a−1)/(a+b−1).' }
    ));
    steps.push(CH(
      `Ağırlıklı çekilişte 2. çekilişin olasılığı neden (a−1)/(a+b−1) değildir?`,
      'Seçilme olasılığı ağırlığa bağlıdır: kalan kırmızıların ağırlığı / kalan topların <b>toplam ağırlığı</b> alınır',
      ['Çünkü ağırlıklı çekilişte top geri konur', 'Çünkü çarpma kuralı yalnızca eşit olasılıklı durumda geçerlidir', 'Çünkü P(E₂|E₁) = P(E₂) olur'],
      `Çarpma kuralı her durumda geçerlidir; yalnızca koşullu olasılığın hesabı değişir: P(${E_(2)}|${E_(1)}) = (a−1)r / ((a−1)r + bw).`,
      {}
    ));
    return {
      title: isNotes ? 'Çarpma kuralı · ağırlıklı çekiliş (Ders notu: (b), r=2 w=1 ile)' : 'Çarpma kuralı · ağırlıklı çekiliş',
      statement: `<p>Bir urn'de <b>${a} kırmızı</b> ve <b>${b} beyaz</b> top vardır. Toplar geri konmadan iki kez çekiliyor. Her kırmızı topun ağırlığı <b>r = ${r}</b>, her beyaz topun ağırlığı <b>w = ${w}</b>; urn'deki bir topun sıradaki çekilişte seçilme olasılığı <b>ağırlığı / urn'deki tüm topların ağırlıkları toplamı</b>'dır. İki topun da kırmızı olma olasılığı nedir?</p>
        ${isNotes ? '<p class="note">Ders notunda (H3 s.51) r ve w sembolik; burada r = 2, w = 1 alındı (notlarda sayısal değer yok).</p>' : ''}${modelRule}${NUMNOTE}`,
      viz: tree(false),
      steps,
      data: { kind: 'wurn', a, b, r, w, answer: c.ans },
      solution: `P(E<sub>1</sub>E<sub>2</sub>) = (a r/(a r + b w)) · ((a−1) r/((a−1) r + b w)) = ${c.p1.html()} · ${c.p2.html()} = <b>${sh(c.ans)}</b>.`,
    };
  }

  // ---- P(CA) = P(C) P(A|C): ders seçimi tipi
  const CCTX = [
    { id: 'celine', pick: 'Celine bir Fransızca dersi ile bir kimya dersi arasında kararsızdır.',
      Cs: 'C', Cev: 'kimya dersini alır', Cif: 'Kimya dersini alırsa', Cnoun: 'Kimya dersini alma',
      Fs: 'F', Fev: 'Fransızca dersini alır', Fif: 'Fransızca dersini alırsa',
      As: 'A', Aev: 'A notu alır', Anoun: 'A notu alma', joint: 'kimya dersini alıp A notu alma',
      decide: (p, notes) => (notes ? 'Kararını adil bir madeni para atarak verecek.' : `Kimya dersini alma olasılığı ${p.html()}.`) },
    { id: 'commute', pick: 'Murat işe metro ya da otobüsle gidiyor.',
      Cs: 'M', Cev: 'metroyu seçer', Cif: 'Metroyu seçerse', Cnoun: 'Metroyu seçme',
      Fs: 'B', Fev: 'otobüsü seçer', Fif: 'Otobüsü seçerse',
      As: 'Z', Aev: 'zamanında varır', Anoun: 'zamanında varma', joint: 'metroyu seçip zamanında varma',
      decide: (p) => `Metroyu seçme olasılığı ${p.html()}.` },
    { id: 'quiz', pick: 'Elif bir sınavda iki sorudan birini rastgele seçip çözüyor.',
      Cs: 'S₁', Cev: '1. soruyu seçer', Cif: '1. soruyu seçerse', Cnoun: '1. soruyu seçme',
      Fs: 'S₂', Fev: '2. soruyu seçer', Fif: '2. soruyu seçerse',
      As: 'D', Aev: 'doğru çözer', Anoun: 'doğru çözme', joint: '1. soruyu seçip doğru çözme',
      decide: (p) => `1. soruyu seçme olasılığı ${p.html()}.` },
  ];
  const PCH = [F(1, 2), F(1, 3), F(2, 3), F(1, 4), F(3, 4), F(2, 5), F(3, 5)];
  const QCH = [F(1, 2), F(2, 3), F(1, 3), F(3, 4), F(1, 4), F(3, 5), F(4, 5), F(2, 5)];
  function courseCase(rng, notes) {
    for (let tries = 0; tries < 500; tries++) {
      const ctx = notes ? CCTX[0] : rng.pick(CCTX);
      let p = rng.pick(PCH), q = rng.pick(QCH), qf = rng.pick(QCH);
      if (notes) { p = F(1, 2); q = F(2, 3); qf = F(1, 2); }
      const ans = p.mul(q);
      // ikinci yol: nüfus (sayma) — N kişilik hayali örneklem
      const Npop = p.d * q.d * qf.d;
      const nC = (Npop / p.d) * p.n, nCA = (nC / q.d) * q.n;
      const ans2 = fr(nCA, Npop);
      if (!ans.eq(ans2)) throw new Error('course: iki yol uyuşmuyor');
      if (ans.lt(F(8, 100)) || ans.gt(F(6, 10))) continue;
      const pFA = F(1).sub(p).mul(qf), pCAc = p.mul(F(1).sub(q));
      if (pFA.isZero() || pCAc.isZero()) continue;
      return { kind: 'course', ctx, p, q, qf, ans, pFA, pCAc, Npop };
    }
    throw new Error('uygun ders seçimi örneği bulunamadı');
  }
  function courseTree(c, hl) {
    const { ctx, p, q, qf } = c;
    const one = F(1);
    return { type: 'tree', caption: 'Olasılık ağacı (kenar = koşullu olasılık, yaprak = çarpım)', nodes: [
      { id: 0, parent: null, label: 'Başla' },
      { id: 1, parent: 0, label: ctx.Cs, edge: p.html(), hl },
      { id: 2, parent: 1, label: ctx.As, edge: q.html(), leaf: p.mul(q).html(), hl },
      { id: 3, parent: 1, label: ctx.As + 'ᶜ', edge: one.sub(q).html(), leaf: p.mul(one.sub(q)).html() },
      { id: 4, parent: 0, label: ctx.Fs, edge: one.sub(p).html() },
      { id: 5, parent: 4, label: ctx.As, edge: qf.html(), leaf: one.sub(p).mul(qf).html() },
      { id: 6, parent: 4, label: ctx.As + 'ᶜ', edge: one.sub(qf).html(), leaf: one.sub(p).mul(one.sub(qf)).html() },
    ] };
  }
  function courseExercise(c) {
    const { ctx, p, q, qf } = c;
    const isNotes = ctx.id === 'celine' && p.eq(F(1, 2)) && q.eq(F(2, 3)) && qf.eq(F(1, 2));
    const steps = [];
    steps.push(CH(
      `<b>Hangi çarpım?</b> ${ctx.Cs}: kişi ${ctx.Cev}; ${ctx.As}: kişi ${ctx.Aev}. P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs}∩${ctx.As}) için doğru yazım hangisidir?`,
      `P(${ctx.Cs}) · P(${ctx.As} | ${ctx.Cs})`,
      [`P(${ctx.Cs}) · P(${ctx.Cs} | ${ctx.As})`, `P(${ctx.As} | ${ctx.Cs}) / P(${ctx.Cs})`, `P(${ctx.Cs}) + P(${ctx.As} | ${ctx.Cs})`],
      `Çarpma kuralı (Eq. 2.2): P(EF) = P(F)·P(E|F). Burada önce ${ctx.Cs} gerçekleşir, sonra onun içinde ${ctx.As}: P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs})·P(${ctx.As}|${ctx.Cs}).`,
      { keepOrder: true, viz: courseTree(c, false) }
    ));
    steps.push(NUM(
      `<b>Ana sonuç.</b> P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs}) · P(${ctx.As} | ${ctx.Cs}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${ctx.Cs}${ctx.As})`, c.ans)],
      `P(${ctx.Cs}${ctx.As}) = (${p.html()})(${q.html()}) = <b>${sh(c.ans)}</b>.${isNotes ? ' (Ders notu: (1/2)(2/3) = 1/3.)' : ''}`,
      { hint: 'Verilen iki olasılığı çarp.', viz: courseTree(c, true) }
    ));
    steps.push(NUM(
      `${ctx.Cs} gerçekleşip ${ctx.As} gerçekleşmezse: P(${ctx.Cs}∩${ctx.As}<sup>c</sup>) = P(${ctx.Cs}) · P(${ctx.As}<sup>c</sup> | ${ctx.Cs}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${ctx.Cs}${ctx.As}<sup>c</sup>)`, c.pCAc)],
      `P(${ctx.As}<sup>c</sup> | ${ctx.Cs}) = 1 − ${q.html()} = ${F(1).sub(q).html()} ⇒ ${p.html()} · ${F(1).sub(q).html()} = <b>${sh(c.pCAc)}</b>. Kontrol: P(${ctx.Cs}${ctx.As}) + P(${ctx.Cs}${ctx.As}<sup>c</sup>) = ${sh(c.ans)} + ${sh(c.pCAc)} = ${p.html()} = P(${ctx.Cs}).`,
      { hint: 'P(Aᶜ|C) = 1 − P(A|C).', viz: courseTree(c, true) }
    ));
    steps.push(NUM(
      `Diğer seçenek: P(${ctx.Fs}∩${ctx.As}) (kişi ${ctx.Fev}; sonra ${ctx.Aev}). Bu seçenek için P(${ctx.As} | ${ctx.Fs}) = ${qf.html()} ve P(${ctx.Fs}) = 1 − P(${ctx.Cs}). P(${ctx.Fs}${ctx.As}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(`P(${ctx.Fs}${ctx.As})`, c.pFA)],
      `P(${ctx.Fs}) = 1 − ${p.html()} = ${F(1).sub(p).html()} ⇒ P(${ctx.Fs}${ctx.As}) = ${F(1).sub(p).html()} · ${qf.html()} = <b>${sh(c.pFA)}</b>.`,
      { hint: 'Aynı çarpma kuralı, diğer dal.', viz: courseTree(c, true) }
    ));
    return {
      title: isNotes ? 'Çarpma kuralı · Celine (Ders notu örneği)' : 'Çarpma kuralı · P(CA) = P(C) P(A|C)',
      statement: `<p>${ctx.pick} ${ctx.decide(p, isNotes)} ${ctx.Cif} ${ctx.Anoun} olasılığı <b>${q.html()}</b>; ${ctx.Fif} ${ctx.Anoun} olasılığı <b>${qf.html()}</b>.<br>Olaylar — ${ctx.Cs}: kişi ${ctx.Cev}; ${ctx.Fs}: kişi ${ctx.Fev}; ${ctx.As}: kişi ${ctx.Aev} (hangi seçeneği seçmiş olursa olsun).</p>
        <p>Kişinin <b>${ctx.joint}</b> olasılığı P(${ctx.Cs}${ctx.As}) nedir?</p>${modelRule}${NUMNOTE}`,
      viz: courseTree(c, false),
      steps,
      data: { kind: 'course', ctx: ctx.id, p, q, qf, answer: c.ans },
      solution: `P(${ctx.Cs}${ctx.As}) = P(${ctx.Cs})P(${ctx.As}|${ctx.Cs}) = (${p.html()})(${q.html()}) = <b>${sh(c.ans)}</b>.`,
    };
  }

  // ---- kart destesi: 4 el 13'er, her elde tam 1 as
  const RANKS = [['as'], ['papaz'], ['vale'], ['kız']];
  function acesProduct(t) {
    const out = [];
    let cards = 52, k = 4;
    for (let i = 0; i < t; i++) {
      out.push(fr(BigInt(k) * C.C(cards - k, 12), C.C(cards, 13)));
      cards -= 13; k -= 1;
    }
    return out;
  }
  function acesDirect(t) {
    const f = C.fact;
    const num = (f(4) / f(4 - t)) * (f(48) / (f(12) ** BigInt(t) * f(48 - 12 * t))) * (f(52 - 13 * t) / f(13) ** BigInt(4 - t));
    const den = f(52) / f(13) ** 4n;
    return fr(num, den);
  }
  function acesCase(rng, notes) {
    const t = notes ? 4 : rng.pick([2, 4, 4]);
    const rk = notes ? RANKS[0] : rng.pick(RANKS);
    const cond = acesProduct(t);
    const ans = cond.reduce((x, y) => x.mul(y), F(1));
    const ans2 = acesDirect(t);
    if (!ans.eq(ans2)) throw new Error('aces: iki yol uyuşmuyor');
    if (t === 4) { // üçüncü yol: sıralı yerleştirme (1 · 39/51 · 26/50 · 13/49) ve sonuç 2197/20825
      const seq = F(39, 51).mul(F(26, 50)).mul(F(13, 49));
      if (!ans.eq(seq) || !ans.eq(F(2197, 20825))) throw new Error('aces: sıralı yerleştirme ≠ çarpma');
    }
    return { kind: 'aces', t, rk, cond, ans };
  }
  function acesViz(c, shown) {
    const rows = [], cells = [], cls = [];
    let cards = 52, k = 4;
    for (let i = 0; i < c.t; i++) {
      rows.push(`El ${i + 1}`);
      cells.push([cards, k, i < shown ? sh(c.cond[i]) : '?']);
      cls.push(['', '', i < shown ? 'hl' : '']);
      cards -= 13; k -= 1;
    }
    return { type: 'matrix', caption: 'Dağıtım aşamaları (E<sub>1</sub>…E<sub>i−1</sub> gerçekleştiyse kalan kart / kalan ' + c.rk[0] + ')', corner: 'el', rowLabels: rows, colLabels: ['Kalan kart', `Kalan ${c.rk[0]}`, `P(E<sub>i</sub> | önceki)`], cells, cls };
  }
  function acesExercise(c) {
    const { t, rk, cond, ans } = c;
    const isNotes = t === 4 && rk[0] === 'as';
    const EL = (i) => `P(${E_(i)}${i > 1 ? ' | ' + Array.from({ length: i - 1 }, (_, u) => E_(u + 1)).join('') : ''})`;
    const formulas = [
      `C(4, 1)·C(48, 12) / C(52, 13)`,
      `C(3, 1)·C(36, 12) / C(39, 13)`,
      `C(2, 1)·C(24, 12) / C(26, 13)`,
      `C(1, 1)·C(12, 12) / C(13, 13) = 1`,
    ];
    const steps = [];
    steps.push(NUM(
      `<b>1. el.</b> ${EL(1)} = C(4, 1)·C(48, 12) / C(52, 13) (1. el 13 kart alır; 4 ${rk[0]} kartından tam 1'i, 48 diğer karttan 12'si) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(EL(1), cond[0])],
      `${formulas[0]} = <b>${sh(cond[0])}</b>.`,
      { hint: '1. el için 52 kartın tamamı ve 4 ' + rk[0] + ' söz konusu.', viz: acesViz(c, 0) }
    ));
    steps.push(CH(
      `<b>2. el.</b> E<sub>1</sub> gerçekleşti: 1. elde tam 1 ${rk[0]} var. Geriye 39 kart ve 3 ${rk[0]} kartı kaldı. ${EL(2)} hangisidir?`,
      `C(3, 1)·C(36, 12) / C(39, 13)`,
      [`C(4, 1)·C(48, 12) / C(52, 13)`, `C(3, 1)·C(36, 13) / C(39, 13)`, `C(3, 1)·C(39, 12) / C(39, 13)`],
      `Kalan 39 kartın 3'ü ${rk[0]}; 2. el 13 kart alır, tam 1 ${rk[0]} + 36 diğer karttan 12: ${formulas[1]}. (Koşullu olasılık = E<sub>1</sub>'e göre daralmış örnek uzay.)`,
      { keepOrder: true }
    ));
    steps.push(NUM(
      `${EL(2)} sayısal olarak nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld(EL(2), cond[1])],
      `${formulas[1]} = <b>${sh(cond[1])}</b>.`,
      { hint: 'Kalan 39 kart, 3 ' + rk[0] + '.', viz: acesViz(c, 1) }
    ));
    if (t === 4) {
      steps.push(NUM(
        `${EL(3)} (kalan 26 kart, 2 ${rk[0]}) ve ${EL(4)} (kalan 13 kart, 1 ${rk[0]}) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
        [fld(EL(3), cond[2]), fld(EL(4), cond[3])],
        `${EL(3)} = ${formulas[2]} = <b>${sh(cond[2])}</b>. Son elde kalan 13 kartta yalnızca 1 ${rk[0]} kartı kaldığı için ${EL(4)} = <b>1</b>.`,
        { hint: 'Üçüncü el için 26 kartta 2 ' + rk[0] + '; dördüncü elde 13 kartta tek ' + rk[0] + '.', viz: acesViz(c, 4) }
      ));
    }
    steps.push(NUM(
      `<b>Çarpma kuralı.</b> p = P(${Array.from({ length: t }, (_, i) => E_(i + 1)).join('')}) = ${Array.from({ length: t }, (_, i) => EL(i + 1)).join(' · ')} nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('p', ans)],
      `${cond.map((x) => x.html()).join(' · ')} = <b>${sh(ans)}</b>.${isNotes ? ' (Ders notu H4 s.24: aynı çarpım; sonuç 2197/20825.)' : ''}`,
      { hint: 'Koşullu olasılıkları sırayla çarp; sadeleştir.', viz: acesViz(c, t) }
    ));
    if (t === 4) {
      steps.push(NUM(
        `<b>Sıralı yerleştirme (ikinci yol).</b> 4 ${rk[0]} kartını sırayla yerleştir: 1. kart bir ele gider (olasılık 1); 2. kart <b>farklı</b> bir ele düşmeli: 39/51; 3. kart kalan iki elden birine: 26/50; 4. kart kalan tek ele: 13/49. Çarpım kaçtır? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
        [fld('1 · 39/51 · 26/50 · 13/49', ans)],
        `39·26·13 / (51·50·49) = 13182/124950 = <b>${sh(ans)}</b> — çarpma kuralındaki üç binom kesrinin çarpımıyla aynı. (Konum sayımıyla da: 13⁴ / C(52, 4) = 28 561 / 270 725 = 2197/20825.)`,
        { hint: 'Payda 51·50·49, pay 39·26·13.' }
      ));
    } else {
      steps.push(NUM(
        `<b>Konum sayımıyla ikinci yol.</b> Destenin 52 kart-konumu 4 bloğa (el) ayrılır; 4 ${rk[0]} kartının konumları 52 konumdan seçilen C(52, 4) eşit olasılıklı 4'lüdür. Hem 1. blokta (13 konum) hem 2. blokta tam 1 ${rk[0]} kartı olması için: 13 · 13 · C(26, 2) (kalan 2 kart 3.–4. bloktaki 26 konumdan). p = 13·13·C(26, 2) / C(52, 4) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
        [fld('13·13·C(26,2) / C(52,4)', ans)],
        `13·13·${C.C(26, 2)} = ${13n * 13n * C.C(26, 2)}; C(52, 4) = ${C.C(52, 4)} ⇒ <b>${sh(ans)}</b> — çarpma kuralındaki P(E<sub>1</sub>)·P(E<sub>2</sub>|E<sub>1</sub>) ile aynı.`,
        { hint: 'C(26, 2) = 325; C(52, 4) = 270 725.' }
      ));
    }
    return {
      title: isNotes ? 'Çarpma kuralı · 4 elde birer as (Ders notu örneği)' : `Çarpma kuralı · kart dağıtımı (${rk[0]})`,
      statement: `<p>Standart 52 kartlık deste (4 ${rk[0]} içerir) rastgele <b>4 ele, her ele 13 kart</b> olacak şekilde dağıtılıyor. ${E_('i')}: i. elde <b>tam bir ${rk[0]}</b> var. ${t === 4 ? `<b>Her elde bir ${rk[0]} olma</b>` : `<b>İlk iki elde de tam birer ${rk[0]} olma</b>`} olasılığı p = P(${Array.from({ length: t }, (_, i) => E_(i + 1)).join('')}) nedir? <b>Çarpma kuralını</b> kullan.</p>${modelRule}${NUMNOTE}`,
      viz: acesViz(c, 0),
      steps,
      data: { kind: 'aces', t, answer: ans, parts: cond },
      solution: `p = ${cond.map((x) => x.html()).join(' · ')} = <b>${sh(ans)}</b>.`,
    };
  }

  PT.registerDrill({
    id: 'multiplication-rule',
    topic: '3.2',
    title: 'Çarpma kuralı',
    description: 'P(E₁E₂…Eₙ) = P(E₁)P(E₂|E₁)…: koymadan çekiliş, ağırlıklı çekiliş, P(CA) = P(C)P(A|C) (ders seçimi) ve kart dağıtımı (her elde bir as).',
    options: [
      { key: 'notes', label: 'Ders notundaki örnekleri kullan (Celine 1/3, urn 8K 4B 14/33, ağırlıklı, aslar 2197/20825)', type: 'checkbox', default: false },
      { key: 'scenario', label: 'Senaryo', type: 'select', default: 'mix', choices: [
        { value: 'mix', label: 'Karışık' }, { value: 'urn', label: 'Koymadan çekiliş' }, { value: 'weighted', label: 'Ağırlıklı çekiliş' },
        { value: 'course', label: 'P(CA) = P(C)P(A|C)' }, { value: 'aces', label: 'Kart dağıtımı (aslar)' }] },
    ],
    generate(rng, opts) {
      opts = opts || {};
      const notes = !!opts.notes;
      let scen = opts.scenario || 'mix';
      if (scen === 'mix') scen = notes ? rng.pick(['urn', 'weighted', 'course', 'aces']) : rng.pick(['urn', 'urn', 'weighted', 'course', 'course', 'aces']);
      if (scen === 'urn') return urnExercise(urnCase(rng, notes));
      if (scen === 'weighted') return wurnExercise(wurnCase(rng, notes));
      if (scen === 'course') return courseExercise(courseCase(rng, notes));
      return acesExercise(acesCase(rng, notes));
    },
    urnCase, wurnCase, courseCase, acesCase, acesProduct, acesDirect,
  });

  /* ====================================================================================================
     3.3 · total-probability
     ==================================================================================================== */
  const TPCTX = [
    { id: 'machine', kmin: 2, kmax: 4, parts: ['A makinesi', 'B makinesi', 'C makinesi', 'D makinesi'], short: ['M₁', 'M₂', 'M₃', 'M₄'], sh: ['M<sub>1</sub>', 'M<sub>2</sub>', 'M<sub>3</sub>', 'M<sub>4</sub>'],
      intro: (k) => `Bir fabrikada ürünlerin tamamı ${k} makineden birinde üretiliyor. Rastgele bir ürün seçiliyor.`,
      share: 'üretimdeki payı', rate: 'kusurlu olma olasılığı', E: 'seçilen ürün kusurludur', Ec: 'kusursuzdur', Eq: 'seçilen ürünün kusurlu olma olasılığı' },
    { id: 'insurance', kmin: 2, kmax: 2, parts: ['Kazaya yatkın kişiler', 'Kazaya yatkın olmayanlar'], short: ['Y', 'N'], sh: ['Y', 'N'],
      intro: () => 'Bir sigorta şirketi insanları iki sınıfa ayırıyor: kazaya yatkın olanlar ve olmayanlar. Yeni bir poliçe sahibi rastgele seçiliyor.',
      share: 'nüfustaki oranı', rate: 'bir yıl içinde kaza yapma olasılığı', E: 'kişi bir yıl içinde kaza yapar', Ec: 'kaza yapmaz', Eq: 'yeni poliçe sahibinin bir yıl içinde kaza yapma olasılığı' },
    { id: 'flashlight', kmin: 3, kmax: 3, parts: ['Tip 1 fener', 'Tip 2 fener', 'Tip 3 fener'], short: ['T₁', 'T₂', 'T₃'], sh: ['T<sub>1</sub>', 'T<sub>2</sub>', 'T<sub>3</sub>'],
      intro: () => 'Bir kutuda 3 tip tek kullanımlık fener var. Kutudan rastgele bir fener seçiliyor.',
      share: 'kutudaki oranı', rate: '100 saatten fazla dayanma olasılığı', E: 'seçilen fener 100 saatten fazla dayanır', Ec: '100 saatten fazla dayanmaz', Eq: 'seçilen fenerin 100 saatten fazla dayanma olasılığı' },
    { id: 'supplier', kmin: 2, kmax: 3, parts: ['Tedarikçi X', 'Tedarikçi Y', 'Tedarikçi Z'], short: ['X', 'Y', 'Z'], sh: ['X', 'Y', 'Z'],
      intro: (k) => `Bir işletme malzemeleri ${k} tedarikçiden alıyor. Rastgele bir teslimat seçiliyor.`,
      share: 'teslimatlar içindeki payı', rate: 'zamanında gelme olasılığı', E: 'teslimat zamanında gelir', Ec: 'geç gelir', Eq: 'seçilen teslimatın zamanında gelme olasılığı' },
  ];
  const TP_NOTES = [
    { ctx: 'insurance', shares: [30, 70], rates: [40, 20] },
    { ctx: 'flashlight', shares: [20, 30, 50], rates: [70, 40, 30] },
  ];

  function tpCompute(shares, rates) {
    const k = shares.length;
    const joint = shares.map((s, i) => fr(s * rates[i], 10000)); // P(E∩Fi)
    const PE = joint.reduce((x, y) => x.add(y), F(0));
    // yol 2: tamsayı yüzdelerle ortak dağılım sayımı: 10⁴ kişilik örneklem
    const cnt = shares.map((s, i) => s * rates[i]); // 10⁴ kişi içinde E∩Fi sayısı
    const PE2 = fr(sum(cnt), 10000);
    // yol 3: 1 − P(Eᶜ), P(Eᶜ) = Σ P(Fi) P(Eᶜ|Fi)
    const PEc = shares.map((s, i) => fr(s * (100 - rates[i]), 10000)).reduce((x, y) => x.add(y), F(0));
    if (!PE.eq(PE2) || !F(1).sub(PEc).eq(PE)) throw new Error('total: yollar uyuşmuyor');
    return { k, joint, PE, PEc };
  }
  function tpCase(rng, notes, whichNote) {
    if (notes) {
      const nt = TP_NOTES[whichNote == null ? rng.int(0, 1) : whichNote];
      return Object.assign({ ctx: TPCTX.find((x) => x.id === nt.ctx), shares: nt.shares, rates: nt.rates }, tpCompute(nt.shares, nt.rates));
    }
    for (let tries = 0; tries < 500; tries++) {
      const ctx = rng.pick(TPCTX);
      const k = rng.int(ctx.kmin, ctx.kmax);
      // paylar: 5'in katı, her biri 10..70, toplam 100
      const shares = [];
      let left = 100;
      for (let i = 0; i < k - 1; i++) { const s = rng.int(2, 14) * 5; shares.push(s); left -= s; }
      if (left < 10 || left > 70) continue;
      shares.push(left);
      if (shares.some((s) => s < 10 || s > 70)) continue;
      const rates = shares.map(() => rng.int(2, 18) * 5);
      if (Math.max(...rates) === Math.min(...rates)) continue;
      const m = tpCompute(shares, rates);
      if (m.PE.lt(F(1, 10)) || m.PE.gt(F(9, 10))) continue;
      const sorted = m.joint.slice().sort((x, y) => y.cmp(x));
      if (sorted[0].eq(sorted[1])) continue; // baskın kol tek olsun
      const mean = rates.reduce((x, y) => x + y, 0) / k / 100;
      if (Math.abs(m.PE.toNumber() - mean) < 1e-9) continue; // "basit ortalama" şıkkı yanlış kalsın
      return Object.assign({ ctx, shares, rates }, m);
    }
    throw new Error('uygun toplam olasılık örneği bulunamadı');
  }
  function tpTree(c, hl) {
    const nodes = [{ id: 0, parent: null, label: 'Başla' }];
    let id = 1;
    c.shares.forEach((s, i) => {
      const pid = id++;
      nodes.push({ id: pid, parent: 0, label: c.ctx.short[i], edge: (s / 100).toString() });
      const q = c.rates[i];
      nodes.push({ id: id++, parent: pid, label: 'E', edge: (q / 100).toString(), leaf: d4(c.joint[i]), hl: hl === 'E' });
      nodes.push({ id: id++, parent: pid, label: 'Eᶜ', edge: ((100 - q) / 100).toString(), leaf: d4(fr(s * (100 - q), 10000)) });
    });
    return { type: 'tree', caption: 'Olasılık ağacı (kenar = olasılık; yaprak = çarpım P(Fᵢ)·P(·|Fᵢ))', nodes };
  }
  function tpBars(c) {
    const vals = c.joint.map((x) => x.toNumber());
    const mx = vals.indexOf(Math.max(...vals));
    return { type: 'bars', caption: 'P(E∩Fᵢ) = P(Fᵢ)·P(E|Fᵢ)  (yeşil: en büyük kol)', labels: c.ctx.short.slice(0, vals.length), values: vals, highlight: [mx], decimals: 4, valueLabels: c.joint.map((x) => d4(x)) };
  }
  function tpExercise(c) {
    const { ctx, shares, rates, joint, PE, PEc, k } = c;
    const isNotes = (ctx.id === 'insurance' && shares[0] === 30 && rates[0] === 40) || (ctx.id === 'flashlight' && shares[0] === 20 && rates[0] === 70);
    const names = ctx.sh;
    const steps = [];
    // 1) partition tanıma
    const optCorrect = `{${names.slice(0, k).join(', ')}}`;
    const wrong = [];
    wrong.push(k > 1 ? `{${names.slice(0, k - 1).join(', ')}}` : `{${names[0]}}`); // eksik: birleşim ≠ S
    wrong.push(`{${names[0]}, E}`);                                                // E ile kesişir
    wrong.push(`{${names[0]} ∪ ${names[1]}, ${names[1]}${k > 2 ? ' ∪ ' + names[2] : ''}}`); // örtüşür
    steps.push(CH(
      `<b>Partition.</b> E: "${ctx.E}". Toplam olasılık kanununu uygulamak için hangi olaylar topluluğu bir <b>partition</b> (ayrık olaylar ve birleşimleri tüm örnek uzay) oluşturur?`,
      optCorrect, wrong,
      `${optCorrect}: her ürün/kişi tam olarak bir kısma ait ⇒ F<sub>i</sub>'ler ikişer ikişer ayrık ve ∪F<sub>i</sub> = S, yani ΣP(F<sub>i</sub>) = ${shares.map((x) => '%' + x).join(' + ')} = %100. Diğerlerinde ya birleşim S'yi kapsamıyor ya olaylar örtüşüyor.`,
      { keepOrder: false, viz: tpTree(c, null) }
    ));
    // 2) kollar
    steps.push(NUM(
      `<b>Her kol.</b> P(E∩F<sub>i</sub>) = P(F<sub>i</sub>)·P(E|F<sub>i</sub>) değerlerini bul. <span class="muted">(Ondalık; en çok 4 hane.)</span>`,
      joint.map((x, i) => fld(`P(E∩${names[i]})`, x)),
      joint.map((x, i) => `P(E∩${names[i]}) = ${shares[i] / 100} · ${rates[i] / 100} = <b>${d4(x)}</b>`).join('<br>'),
      { hint: 'Ağacın her dalında kenarlardaki iki olasılığı çarp.', viz: [tpTree(c, 'E'), tpBars(c)] }
    ));
    // 3) toplam
    steps.push(NUM(
      `<b>Toplam olasılık kanunu.</b> P(E) = Σ P(E|F<sub>i</sub>)P(F<sub>i</sub>) nedir? <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(E)', PE)],
      `P(E) = ${joint.map((x) => d4(x)).join(' + ')} = <b>${d4(PE)}</b> (= ${sh(PE)}). E = ∪(E∩F<sub>i</sub>) ayrık parçaların birleşimi olduğundan olasılıklar toplanır.${isNotes ? (ctx.id === 'insurance' ? ' (Ders notu H3 s.56: (.4)(.3) + (.2)(.7) = .26.)' : ' (Ders notu H5 s.19: .41.)') : ''}`,
      { hint: 'Kolları topla.', viz: [tpTree(c, 'E'), tpBars(c)] }
    ));
    // 4) tümleyen
    steps.push(NUM(
      `<b>Tümleyen ile kontrol.</b> Aynı kanunu E<sup>c</sup> için uygula: P(E<sup>c</sup>) = ΣP(E<sup>c</sup>|F<sub>i</sub>)P(F<sub>i</sub>) nedir? P(E) + P(E<sup>c</sup>) = 1 çıkmalı. <span class="muted">(Kesir ya da 4 ondalık.)</span>`,
      [fld('P(Eᶜ)', PEc)],
      `P(E<sup>c</sup>) = ${shares.map((s, i) => `${s / 100}·${(100 - rates[i]) / 100}`).join(' + ')} = <b>${d4(PEc)}</b>; ${d4(PE)} + ${d4(PEc)} = 1.`,
      { hint: 'P(Eᶜ|Fᵢ) = 1 − P(E|Fᵢ).', viz: tpTree(c, null) }
    ));
    // 5) baskın kol
    const mxI = joint.reduce((bi, x, i) => (x.gt(joint[bi]) ? i : bi), 0);
    const domOpts = names.slice(0, k).map((nm) => `${nm} kolu (P(E∩${nm}) en büyük)`);
    steps.push(CH(
      `<b>Hangi kol P(E)'ye en çok katkı yapıyor?</b>`,
      domOpts[mxI], domOpts.filter((_, i) => i !== mxI),
      `Katkılar: ${joint.map((x, i) => `${names[i]}: ${d4(x)}`).join('; ')}. Katkı hem kolun ağırlığı P(F<sub>i</sub>) hem de P(E|F<sub>i</sub>) ile belirlenir — en büyük koşullu olasılığa sahip kol bile küçük payı yüzünden baskın olmayabilir.`,
      { keepOrder: false, viz: tpBars(c) }
    ));
    // 6) ağırlıklı ortalama
    const mean = rates.reduce((x, y) => x + y, 0) / k / 100;
    const lo = Math.min(...rates) / 100, hi = Math.max(...rates) / 100;
    steps.push(CH(
      `P(E|F<sub>i</sub>) değerleri ${rates.map((r) => r / 100).join(', ')}. P(E) için aşağıdakilerden hangisi doğrudur?`,
      `${lo} ≤ P(E) ≤ ${hi}: P(E) koşullu olasılıkların <b>ağırlıklı ortalaması</b>dır (ağırlıklar P(F<sub>i</sub>))`,
      [`P(E) = (${rates.map((r) => r / 100).join(' + ')}) / ${k} = ${+mean.toFixed(4)} (basit ortalama)`, `P(E) = ${rates.map((r) => r / 100).join(' + ')} = ${+(sum(rates) / 100).toFixed(4)} (koşullu olasılıkların toplamı)`, `P(E) &gt; ${hi}`],
      `Ağırlıklar P(F<sub>i</sub>) negatif değil ve toplamları 1 ⇒ P(E) = ΣP(F<sub>i</sub>)P(E|F<sub>i</sub>), en küçük ve en büyük P(E|F<sub>i</sub>) arasındadır. Basit ortalama yalnızca P(F<sub>i</sub>) hepsi eşitse doğrudur (Ross Eq. 3.1: "weighted average").`,
      { keepOrder: false }
    ));
    const lines = ctx.parts.slice(0, k).map((nm, i) => `<li><b>${nm}</b>: ${ctx.share} %${shares[i]}; ${ctx.rate} %${rates[i]}</li>`).join('');
    return {
      title: isNotes ? `Toplam olasılık · ${ctx.id === 'insurance' ? 'sigorta' : 'fener'} (Ders notu örneği)` : 'Toplam olasılık kanunu · partition',
      statement: `<p>${ctx.intro(k)}</p><ul>${lines}</ul>
        <p>E: ${ctx.E}. ${ctx.Eq[0].toUpperCase() + ctx.Eq.slice(1)} P(E) nedir?</p>
        <div class="model">P(E) = Σ<sub>i</sub> P(E | F<sub>i</sub>) P(F<sub>i</sub>)  ({F<sub>i</sub>} bir partition)</div>${NUMNOTE}`,
      viz: tpTree(c, null),
      steps,
      data: { kind: 'total', ctx: ctx.id, shares, rates, answer: PE },
      solution: `P(E) = ${shares.map((s, i) => `(${rates[i] / 100})(${s / 100})`).join(' + ')} = <b>${d4(PE)}</b>.`,
    };
  }

  PT.registerDrill({
    id: 'total-probability',
    topic: '3.3',
    title: 'Toplam olasılık kanunu (partition)',
    description: 'Fabrika/makine, sigorta, fener, tedarikçi: 2–4 kısımlı partition; her kolun çarpımı P(Fᵢ)P(E|Fᵢ), toplam P(E), olasılık ağacı ve çubuk grafik.',
    options: [{ key: 'notes', label: 'Ders notundaki örnekleri kullan (sigorta 0.26, fener 0.41)', type: 'checkbox', default: false }],
    generate(rng, opts) {
      opts = opts || {};
      return tpExercise(tpCase(rng, !!opts.notes, opts.which));
    },
    NOTES: TP_NOTES,
    TPCTX,
    tpCase,
    tpCompute,
  });
})();
