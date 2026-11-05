/* 3.6 · Bayes örnekleri (H5 s.4–22): madeni para torbası + 3 kart ailesi, kayıp uçak arama, parti kontrolü.
   Bağımsızlık (Independent Events) KULLANILMAZ: olabilirlikler koşullu olasılık + çarpma kuralıyla kurulur.

   1) 'bayes-coins-urn'  (H5 s.4–6, 12, 17–18)
      coins: a tip-A (tura olasılığı pA) + b tip-B (pB) para; rastgele biri çekilip atılır; sonuç ev ∈ {H,T,HH,TT,HT} verilir;
             P(A|E) = P(E|A)P(A) / (P(E|A)P(A) + P(E|B)P(B)).   notes: 2×A(1/4)+1×B(3/4), H  → P(A|H) = 2/5
      cards: x tane KK, y tane SS, z tane KS kart ("k çift renkli kart"); üst yüz e rengi; alt yüz karşıt renk olasılığı = z/(2·ER+z)
             (yüz sayma yolu) = P(KS | üst e) (Bayes yolu).   notes: x=y=z=1, üst kırmızı → 1/3
      İki yol: Bayes formülü vs. (coins) tek tek para × sonuç ortak tablosu / (cards) eşit olası yüzlerin sayımı.
   2) 'plane-search'      (H5 s.13–16)
      m ∈ {3,4} bölge, önseller p_i (eşit ya da eşit değil), bölge 1 arandı ve bulunamadı (E): P(E|R_1)=β1, P(E|R_j)=1 (j≠1);
      P(E) = β1·p1 + Σ_{k≠1} p_k;  P(R_1|E) = β1p1/P(E),  P(R_j|E) = p_j/P(E).   notes: m=3, p=1/3, β1=2/5 → 1/6, 5/12, 5/12
      İki yol: formül vs. (bölge × bulundu/bulunamadı) ortak tablosu.  Kalite kapısı: unequal ⇒ en büyük posterior TEK; equal ⇒ {2..m} (eşitlik kasıtlı, multi soru).
   3) 'lot-inspection'    (H5 s.20–22)
      N'lik parti, d ∈ ds kusurlu (önsel π_d), n bileşen test edilir, tam k kusurlu (k=0 "hepsi sağlam" ya da k=1) bulunur;
      P(E|L_d) = C(d,k)·C(N−d,n−k)/C(N,n) (hipergeometrik);  P(L_d|E) = π_d·P(E|L_d)/Σ.
      notes: N=20, n=2, π=.6/.3/.1, k=0 → P(E|L1)=9/10, P(E|L2)=153/190, P(L0|E)=190/301≈0.6312.
      !! Notlardaki 600/951≈0.63 değeri P(E|L2)=153/190=0.8053'ün 0.81'e YUVARLANMASINDAN gelir (0.081 ≈ 0.0805); tam kesir 190/301.
         notes modunda kabul toleransı gevşetilir (posterior/joint 6e-4, olabilirlik 5e-3) ki notlardaki yuvarlak değerler de geçsin.
      İki yol: kapalı hipergeometrik formül vs. PT.comb.enumSubsets ile tüm n-alt kümelerin sayımı.
   Kalite kapıları: rejection sampling (500 deneme sonra throw); tek doğru cevap; P(E)/posterior uç değerlerde değil, posterior ≠ prior;
   posterior paydası sınırlı; kapalı formül ≡ ikinci yol (uyuşmazlıkta Error: kod hatası). Tüm hesap tam kesir (PT.F). rng: yalnız verilen rng.
   Viz etiketleri düz metin/Unicode alt indis (SVG içinde <sub> yok).
   Test için dışarı açılanlar: PT.drills['bayes-coins-urn'].{solveCoins,tableCoins,solveCards,facesCards,genCoins,genCards},
     ['plane-search'].{solvePlane,tablePlane,genPlane}, ['lot-inspection'].{solveLot,enumLot,genLot}. exercise.data = {P, R}. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Fr = PT.Frac;
  const C = PT.comb.C;
  const q = (a, b) => new Fr(a, b);
  const ONE = F(1);
  const sub = (t) => `<sub>${t}</sub>`;
  const sd = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d]);
  const fh = (x) => x.html();
  const fs = (x) => x.show(4);
  const sumF = (a) => a.reduce((x, y) => x.add(y), F(0));
  const NOTE4 = '<span class="muted">(kesir ya da 4 ondalık)</span>';
  const choice = (prompt, opts, extra) =>
    Object.assign({ kind: 'choice', prompt, options: opts.map(([html, correct]) => ({ html, correct: !!correct })) }, extra);

  // En büyük elemanın indisi; ikinci en büyükle fark < margin ise -1 (tek doğru cevap kapısı)
  function argmaxUnique(vals, margin) {
    let bi = 0;
    vals.forEach((v, i) => { if (v.gt(vals[bi])) bi = i; });
    for (let i = 0; i < vals.length; i++) if (i !== bi && vals[bi].toNumber() - vals[i].toNumber() < margin) return -1;
    return bi;
  }
  const inRange = (x, lo, hi) => x.toNumber() >= lo && x.toNumber() <= hi;

  // =====================================================================================================
  // 1) COINS + CARDS
  // =====================================================================================================
  const COIN_P = ['1/10', '1/5', '1/4', '3/10', '1/3', '2/5', '1/2', '3/5', '2/3', '7/10', '3/4', '4/5', '9/10'].map((s) => F(s));
  const SEQ_TXT = {
    H: 'tura (H)',
    T: 'yazı (T)',
    HH: 'iki atışın ikisi de tura (HH)',
    TT: 'iki atışın ikisi de yazı (TT)',
    HT: 'ilk atış tura, ikinci atış yazı (H sonra T)',
  };
  const seqLik = (p, seq) => [...seq].reduce((r, c) => r.mul(c === 'H' ? p : ONE.sub(p)), ONE);

  function solveCoins(P) {
    const n = P.a + P.b;
    const prior = [q(P.a, n), q(P.b, n)];
    const lik = [seqLik(P.pA, P.ev), seqLik(P.pB, P.ev)];
    const joint = [lik[0].mul(prior[0]), lik[1].mul(prior[1])];
    const pe = joint[0].add(joint[1]);
    const post = [joint[0].div(pe), joint[1].div(pe)];
    return { prior, lik, joint, pe, post };
  }
  // İkinci yol: her parayı tek tek say; (para, sonuç dizisi) ortak dağılımı; E'ye uyan hücrelerden koşullandır.
  function tableCoins(P) {
    const coins = [];
    for (let i = 0; i < P.a; i++) coins.push({ t: 0, p: P.pA });
    for (let i = 0; i < P.b; i++) coins.push({ t: 1, p: P.pB });
    const n = coins.length;
    const L = P.ev.length;
    const seqs = [];
    (function rec(s) {
      if (s.length === L) return seqs.push(s);
      rec(s + 'H');
      rec(s + 'T');
    })('');
    const cell = (coin, s) => q(1, n).mul([...s].reduce((r, c) => r.mul(c === 'H' ? coin.p : ONE.sub(coin.p)), ONE));
    let total = F(0);
    seqs.forEach((s) => coins.forEach((c) => (total = total.add(cell(c, s)))));
    if (!total.eq(1)) throw new Error('coins: ortak tablo toplamı 1 değil');
    const num = [F(0), F(0)];
    coins.forEach((c) => (num[c.t] = num[c.t].add(cell(c, P.ev))));
    const pe = num[0].add(num[1]);
    return { pe, post: [num[0].div(pe), num[1].div(pe)] };
  }

  const KF = [2, 0, 1]; // tip KK, SS, KS'deki kırmızı yüz sayısı
  function solveCards(P) {
    const cnt = [P.x, P.y, P.z];
    const n = P.x + P.y + P.z;
    const prior = cnt.map((c) => q(c, n));
    const eF = KF.map((k) => (P.e === 'K' ? k : 2 - k)); // üst yüz e rengi olabilecek yüz sayısı (kart başına)
    const lik = eF.map((f) => q(f, 2));
    const joint = prior.map((p, i) => p.mul(lik[i]));
    const pe = sumF(joint);
    const post = joint.map((j) => j.div(pe));
    return { prior, lik, joint, pe, post, ans: post[2], eF, n };
  }
  // İkinci yol: 2n eşit olası yüz; üst yüzü e olanlar arasında arkası karşıt renk olanların oranı.
  function facesCards(P) {
    const cards = [];
    for (let i = 0; i < P.x; i++) cards.push(['K', 'K']);
    for (let i = 0; i < P.y; i++) cards.push(['S', 'S']);
    for (let i = 0; i < P.z; i++) cards.push(['K', 'S']);
    let m = 0, opp = 0;
    cards.forEach((c) => [0, 1].forEach((s) => {
      if (c[s] === P.e) { m++; if (c[1 - s] !== P.e) opp++; }
    }));
    return { cards, nFaces: cards.length * 2, m, opp, ans: q(opp, m) };
  }

  function genCoins(rng, notes) {
    if (notes) return { kind: 'coins', a: 2, b: 1, pA: q(1, 4), pB: q(3, 4), ev: 'H', target: 'A', notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const a = rng.int(1, 4), b = rng.int(1, 4);
      if (a + b < 3 || a + b > 6) continue;
      const pA = rng.pick(COIN_P), pB = rng.pick(COIN_P);
      if (pA.eq(pB) || Math.abs(pA.toNumber() - pB.toNumber()) < 0.2) continue;
      const ev = rng.chance(0.6) ? rng.pick(['H', 'T']) : rng.pick(['HH', 'TT', 'HT']);
      const target = rng.pick(['A', 'B']);
      const P = { kind: 'coins', a, b, pA, pB, ev, target, notes: false };
      const R = solveCoins(P);
      const t = target === 'A' ? 0 : 1;
      if (!inRange(R.pe, 0.06, 0.94)) continue;
      if (!inRange(R.post[t], 0.08, 0.92)) continue;
      if (Math.abs(R.post[t].toNumber() - R.prior[t].toNumber()) < 0.05) continue;
      if (R.post[0].eq(R.post[1])) continue;
      if (R.post[t].d > 120n) continue;
      const T = tableCoins(P);
      if (!T.post[0].eq(R.post[0]) || !T.post[1].eq(R.post[1]) || !T.pe.eq(R.pe)) throw new Error('coins: iki yol uyuşmuyor');
      return P;
    }
    throw new Error('uygun madeni para problemi bulunamadı');
  }
  function genCards(rng, notes) {
    if (notes) return { kind: 'cards', x: 1, y: 1, z: 1, e: 'K', notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const x = rng.int(1, 3), y = rng.int(1, 3), z = rng.int(1, 3);
      if (x + y + z > 7 || (x === 1 && y === 1 && z === 1)) continue;
      const e = rng.pick(['K', 'S']);
      const P = { kind: 'cards', x, y, z, e, notes: false };
      const R = solveCards(P);
      if (R.ans.eq(q(1, 2))) continue;
      if (!inRange(R.ans, 0.1, 0.9)) continue;
      const Fc = facesCards(P);
      if (!Fc.ans.eq(R.ans)) throw new Error('cards: iki yol uyuşmuyor');
      return P;
    }
    throw new Error('uygun kart problemi bulunamadı');
  }

  // ---- coins: viz
  function coinTree(P, R, lvl) {
    const evL = P.ev === 'HT' ? 'H→T' : P.ev;
    const nodes = [{ id: 'r', parent: null, label: 'Başla' }];
    ['A', 'B'].forEach((t, i) => {
      nodes.push({ id: t, parent: 'r', label: `Tip ${t}`, edge: lvl >= 1 ? fh(R.prior[i]) : '?' });
      nodes.push({ id: t + 'E', parent: t, label: evL, edge: lvl >= 2 ? fh(R.lik[i]) : '?', hl: true, leaf: lvl >= 3 ? `= ${fh(R.joint[i])}` : undefined });
      nodes.push({ id: t + 'N', parent: t, label: 'Diğer', edge: lvl >= 2 ? fh(ONE.sub(R.lik[i])) : '?', dim: true, leaf: lvl >= 3 ? `= ${fh(R.prior[i].sub(R.joint[i]))}` : undefined });
    });
    return { type: 'tree', caption: lvl >= 4 ? `Olasılık ağacı · P(E) = ${fh(R.pe)}` : 'Olasılık ağacı (E = gözlenen sonuç)', nodes };
  }
  function coinMatrix(R) {
    const row = (i) => [fh(R.joint[i]), fh(R.prior[i].sub(R.joint[i])), fh(R.prior[i])];
    return {
      type: 'matrix',
      caption: 'Ortak dağılım: P(tip ∩ sonuç)',
      corner: '',
      rowLabels: ['Tip A', 'Tip B', 'Toplam'],
      colLabels: ['E', 'E<sup>c</sup>', 'Toplam'],
      cells: [row(0), row(1), [fh(R.pe), fh(ONE.sub(R.pe)), '1']],
      cls: [['hl', '', ''], ['hl', '', ''], ['sel', '', '']],
    };
  }
  // ---- cards: viz
  function cardsTree(P, R, lvl) {
    const names = ['K–K', 'S–S', 'K–S'];
    const cnt = [P.x, P.y, P.z];
    const nodes = [{ id: 'r', parent: null, label: 'Başla' }];
    names.forEach((nm, i) => {
      nodes.push({ id: 't' + i, parent: 'r', label: `${nm} (${cnt[i]})`, edge: lvl >= 1 ? fh(R.prior[i]) : '?', hl: lvl >= 5 && i === 2 });
      ['K', 'S'].forEach((c) => {
        const kf = c === 'K' ? KF[i] : 2 - KF[i];
        const isE = c === P.e;
        nodes.push({
          id: `t${i}${c}`, parent: 't' + i, label: `Üst: ${c}`, edge: lvl >= 2 ? fh(q(kf, 2)) : '?', hl: isE, dim: !isE,
          leaf: lvl >= 3 ? `= ${fh(R.prior[i].mul(q(kf, 2)))}` : undefined,
        });
      });
    });
    return { type: 'tree', caption: lvl >= 4 ? `Olasılık ağacı · P(üst ${P.e}) = ${fh(R.pe)}` : 'Olasılık ağacı (K = kırmızı, S = siyah)', nodes };
  }
  function cardsFaces(P, Fc, mark) {
    return {
      type: 'matrix',
      caption: `${Fc.nFaces} eşit olası yüz${mark ? ` · vurgulu: üst yüz ${P.e}` : ''}`,
      corner: 'Kart',
      rowLabels: Fc.cards.map((_, i) => i + 1),
      colLabels: ['Yüz 1', 'Yüz 2'],
      cells: Fc.cards.map((c) => c.slice()),
      cls: Fc.cards.map((c) => c.map((f) => (mark && f === P.e ? 'hl' : ''))),
    };
  }

  function likLine(p, name, ev) {
    const terms = [...ev].map((c) => (c === 'H' ? p : ONE.sub(p)));
    const prod = seqLik(p, ev);
    if (ev.length === 1) {
      return `P(${ev} | ${name}) = ${ev === 'H' ? fh(p) : `1 − ${fh(p)} = ${fh(prod)}`}`;
    }
    const mul = terms.map(fh).join(' · ');
    const rule = ev === 'HT'
      ? `P(H${sub(1)} | ${name}) · P(T${sub(2)} | H${sub(1)} ∩ ${name})`
      : `P(${ev[0]}${sub(1)} | ${name}) · P(${ev[1]}${sub(2)} | ${ev[0]}${sub(1)} ∩ ${name})`;
    return `P(${ev} | ${name}) = ${rule} = ${mul} = ${fh(prod)}`;
  }

  function buildCoins(P) {
    const R = solveCoins(P);
    const n = P.a + P.b;
    const t = P.target === 'A' ? 0 : 1;
    const nameT = P.target, nameU = P.target === 'A' ? 'B' : 'A';
    const one = P.ev.length === 1;
    const flip = one
      ? `Seçilen para bir kez atılıyor ve sonuç <b>${SEQ_TXT[P.ev]}</b> geliyor.`
      : `Seçilen para art arda <b>iki kez</b> atılıyor (her atışta tura olasılığı para tipine göre sabittir; önceki atışların sonucu bunu değiştirmez) ve sonuç: <b>${SEQ_TXT[P.ev]}</b>.`;
    const statement = `${P.notes ? '<p class="note">Ders notu örneği: H5 s.4–6, 12 (Bayes’s Formula).</p>' : ''}
      <p>Bir torbada <b>${P.a}</b> tane <b>tip A</b> ve <b>${P.b}</b> tane <b>tip B</b> madeni para var. Tip A para bir atışta <b>${fh(P.pA)}</b> olasılıkla tura (H) gelir, tip B para <b>${fh(P.pB)}</b> olasılıkla. Torbadan rastgele bir para çekiliyor (her para eşit olasılıklı). ${flip}</p>
      <p><b>Soru:</b> Bu sonuç verildiğinde çekilen paranın <b>tip ${nameT}</b> olma olasılığı P(${nameT} | E) nedir? ${NOTE4}</p>`;
    const steps = [];
    steps.push({
      kind: 'number',
      prompt: `<b>Önsel olasılıklar.</b> Torbada ${P.a} tip A ve ${P.b} tip B para var, çekim rastgele. P(A) ve P(B) nedir? ${NOTE4}`,
      fields: [{ label: 'P(A)', answer: R.prior[0] }, { label: 'P(B)', answer: R.prior[1] }],
      hint: 'Her para aynı olasılıkla çekilir: tip sayısı / toplam para sayısı.',
      explain: `Toplam ${n} para: P(A) = ${P.a}/${n} = ${fs(R.prior[0])}, P(B) = ${P.b}/${n} = ${fs(R.prior[1])}. Bunlar sonuç gözlenmeden önceki <b>prior</b> olasılıklardır.`,
      vizDuring: coinTree(P, R, 0),
      viz: coinTree(P, R, 1),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Olabilirlikler.</b> E = “${SEQ_TXT[P.ev]}” olayı olsun. Çekilen para tip A iken ve tip B iken E’nin olasılıkları P(E | A), P(E | B) nedir? ${NOTE4}`,
      fields: [{ label: 'P(E | A)', answer: R.lik[0] }, { label: 'P(E | B)', answer: R.lik[1] }],
      hint: one ? 'Tura için p, yazı için 1 − p.' : 'Çarpma kuralı: P(ilk atış) · P(ikinci atış | ilk atış, tip). Atış olasılığı para tipine göre sabittir.',
      explain: `${likLine(P.pA, 'A', P.ev)}<br>${likLine(P.pB, 'B', P.ev)}`,
      viz: coinTree(P, R, 2),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Ortak olasılıklar.</b> Çarpma kuralıyla P(E ∩ A) = P(E | A)·P(A) ve P(E ∩ B) = P(E | B)·P(B) değerlerini bul. ${NOTE4}`,
      fields: [{ label: 'P(E ∩ A)', answer: R.joint[0] }, { label: 'P(E ∩ B)', answer: R.joint[1] }],
      explain: `P(E ∩ A) = ${fh(R.lik[0])} · ${fh(R.prior[0])} = <b>${fh(R.joint[0])}</b>; P(E ∩ B) = ${fh(R.lik[1])} · ${fh(R.prior[1])} = <b>${fh(R.joint[1])}</b>. Bunlar ağaçta E’ye giden iki yolun olasılığıdır.`,
      viz: coinTree(P, R, 3),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Toplam olasılık.</b> Law of total probability ile P(E) = P(E ∩ A) + P(E ∩ B) nedir? ${NOTE4}`,
      fields: [{ label: 'P(E)', answer: R.pe }],
      explain: `A ve B ayrık ve tümü kapsar (torbadan çekilen para ya A ya B’dir): P(E) = ${fh(R.joint[0])} + ${fh(R.joint[1])} = <b>${fs(R.pe)}</b>.`,
      viz: coinTree(P, R, 4),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior.</b> Bayes formülü: P(${nameT} | E) = P(E ∩ ${nameT}) / P(E). Değerini hesapla. ${NOTE4}`,
      fields: [{ label: `P(${nameT} | E)`, answer: R.post[t] }],
      hint: 'Pay: E’ye giden yollardan ilgili tipin yolu; payda: E’ye giden tüm yolların toplamı.',
      explain: `P(${nameT} | E) = ${fh(R.joint[t])} / ${fh(R.pe)} = <b>${fs(R.post[t])}</b>. Aynı zamanda P(${nameU} | E) = 1 − P(${nameT} | E) = ${fs(R.post[1 - t])}.${P.notes ? ' <i>(Ders notunda: P(A | H) = 2/5.)</i>' : ''}`,
      viz: coinTree(P, R, 5),
    });
    steps.push(choice(
      `<b>Yorum.</b> E gözlendikten sonra hangi tip daha olasıdır?`,
      [['Tip A', R.post[0].gt(R.post[1])], ['Tip B', R.post[1].gt(R.post[0])]],
      { keepOrder: true, explain: `Posterior’lar: P(A | E) = ${fs(R.post[0])}, P(B | E) = ${fs(R.post[1])}; büyük olan ${R.post[0].gt(R.post[1]) ? 'tip A' : 'tip B'}.` },
    ));
    const up = R.post[t].gt(R.prior[t]);
    steps.push(choice(
      `P(${nameT} | E) ile prior P(${nameT}) = ${fh(R.prior[t])} karşılaştırması nasıldır?`,
      [[`P(${nameT} | E) &gt; P(${nameT})`, up], [`P(${nameT} | E) &lt; P(${nameT})`, !up], [`P(${nameT} | E) = P(${nameT})`, false]],
      {
        keepOrder: true,
        explain: `${fs(R.post[t])} ${up ? '&gt;' : '&lt;'} ${fs(R.prior[t])}: E’nin olasılığı tip ${nameT} için P(E | ${nameT}) = ${fh(R.lik[t])}, bütün para havuzu için P(E) = ${fh(R.pe)}; E, tip ${nameT} lehine ${up ? '(P(E | tip) &gt; P(E))' : 'değil (P(E | tip) &lt; P(E))'} bir kanıttır. Bayes: kanıt prior’ları günceller.`,
      },
    ));
    steps.push({
      kind: 'info',
      prompt: `<b>İkinci yol (ortak tablo).</b> ${n} parayı tek tek ele al: her para 1/${n} olasılıkla çekilir ve ${one ? 'bir' : 'iki'} atışın sonuç dizisi paraya göre çarpılır. Bu ${n}${one ? '×2' : '×4'} hücrelik ortak tabloda E’ye uyan hücrelerden tip ${nameT}’ya ait olanların oranı da <b>${fs(R.post[t])}</b> çıkar (bu sayfa bu eşitliği üretirken kontrol etti). Aşağıda tip bazında özet tablo var.`,
      viz: coinMatrix(R),
    });
    return {
      title: P.notes ? 'Bayes · Madeni para torbası (Ders notu örneği)' : 'Bayes · Madeni para torbası',
      statement,
      viz: coinTree(P, R, 0),
      steps,
      data: { P, R },
      solution: `P(E) = ${fs(R.pe)}; <b>P(${nameT} | E) = ${fs(R.post[t])}</b> (P(${nameU} | E) = ${fs(R.post[1 - t])}).`,
    };
  }

  function buildCards(P) {
    const R = solveCards(P);
    const Fc = facesCards(P);
    const n = R.n;
    const eName = P.e === 'K' ? 'kırmızı' : 'siyah';
    const oName = P.e === 'K' ? 'siyah' : 'kırmızı';
    const ER = P.e === 'K' ? P.x : P.y; // iki yüzü de e rengi olan kart sayısı
    const naive = q(P.z, ER + P.z);
    const kName = (c) => (c === 'K' ? 'K' : 'S');
    const statement = `${P.notes ? '<p class="note">Ders notu örneği: H5 s.17–18 (3 kart problemi).</p>' : ''}
      <p>Bir şapkada birbirinin aynı görünen kartlar var: <b>${P.x}</b> kartın iki yüzü de kırmızı (K–K), <b>${P.y}</b> kartın iki yüzü de siyah (S–S) ve <b>${P.z}</b> kartın bir yüzü kırmızı, diğeri siyah (K–S). Şapkadan rastgele bir kart çekilip masaya bırakılıyor ve <b>üst yüzünün ${eName}</b> olduğu görülüyor.</p>
      <p><b>Soru:</b> Kartın <b>alt yüzünün ${oName}</b> olma olasılığı nedir? ${NOTE4}</p>`;
    const steps = [];
    steps.push({
      kind: 'number',
      prompt: `<b>Eşit olası yüzler.</b> Toplam ${n} kart var ve her kartın 2 yüzü var; kart ve üst yüz rastgele seçildiğinden her <i>yüz</i> eşit olasılıklıdır. Toplam kaç yüz var ve bunlardan kaçı ${eName}dir?`,
      fields: [{ label: 'Toplam yüz sayısı', answer: Fc.nFaces }, { label: `${eName} yüz sayısı`, answer: Fc.m }],
      hint: `K–K kartta 2, S–S kartta 2, K–S kartta 1 kırmızı yüz vardır (siyah için tersi).`,
      explain: `Yüz sayısı = 2·${n} = ${Fc.nFaces}. ${eName[0].toUpperCase() + eName.slice(1)} yüzler: ${ER} kart × 2 + ${P.z} (K–S kartlardan) = ${Fc.m}. P(üst yüz ${eName}) = ${Fc.m}/${Fc.nFaces} = ${fh(R.pe)}.`,
      vizDuring: cardsFaces(P, Fc, false),
      viz: cardsFaces(P, Fc, true),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Birinci yol (yüz sayma).</b> Üst yüzü ${eName} olan ${Fc.m} yüzden kaçının arkası ${oName}dir? Buna göre P(alt yüz ${oName} | üst yüz ${eName}) nedir? ${NOTE4}`,
      fields: [{ label: `arkası ${oName} olan yüz`, answer: Fc.opp }, { label: `P(alt ${oName} | üst ${eName})`, answer: Fc.ans }],
      hint: 'Arkası karşıt renk olan yüz yalnızca K–S kartların e rengindeki yüzüdür.',
      explain: `Üst yüzü ${eName} olan ${Fc.m} eşit olası yüzden yalnızca K–S kartların ${eName} yüzlerinin (${P.z} tane) arkası ${oName}dir: ${Fc.opp}/${Fc.m} = <b>${fs(Fc.ans)}</b>.${P.notes ? ' Notlardaki R<sub>1</sub>, R<sub>2</sub>, R<sub>3</sub> yaklaşımı: cevap R<sub>3</sub> / (R<sub>1</sub> veya R<sub>2</sub> veya R<sub>3</sub>) = 1/3.' : ''}`,
      viz: cardsFaces(P, Fc, true),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>İkinci yol (Bayes) – prior.</b> Çekilen kartın tipine göre önsel olasılıklar P(K–K), P(S–S), P(K–S) nedir? ${NOTE4}`,
      fields: [{ label: 'P(K–K)', answer: R.prior[0] }, { label: 'P(S–S)', answer: R.prior[1] }, { label: 'P(K–S)', answer: R.prior[2] }],
      explain: `Kartlar eşit olasılıkla çekilir: ${P.x}/${n}, ${P.y}/${n}, ${P.z}/${n} → ${fh(R.prior[0])}, ${fh(R.prior[1])}, ${fh(R.prior[2])}.`,
      vizDuring: cardsTree(P, R, 0),
      viz: cardsTree(P, R, 1),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Olabilirlikler.</b> Kart tipi verildiğinde üst yüzün ${eName} olma olasılıkları nedir? ${NOTE4}`,
      fields: [{ label: `P(üst ${kName(P.e)} | K–K)`, answer: R.lik[0] }, { label: `P(üst ${kName(P.e)} | S–S)`, answer: R.lik[1] }, { label: `P(üst ${kName(P.e)} | K–S)`, answer: R.lik[2] }],
      hint: 'Kart masaya rastgele bir yüzü üstte olacak şekilde konur: kartın e rengindeki yüz sayısı / 2.',
      explain: `K–K: ${R.eF[0]}/2 = ${fh(R.lik[0])}; S–S: ${R.eF[1]}/2 = ${fh(R.lik[1])}; K–S: ${R.eF[2]}/2 = ${fh(R.lik[2])}.`,
      viz: cardsTree(P, R, 2),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Toplam olasılık.</b> P(üst yüz ${eName}) = Σ P(üst ${kName(P.e)} | tip)·P(tip) nedir? ${NOTE4}`,
      fields: [{ label: `P(üst ${kName(P.e)})`, answer: R.pe }],
      explain: `${R.joint.map((j, i) => `${fh(R.lik[i])}·${fh(R.prior[i])} = ${fh(j)}`).join(' ; ')} → toplam <b>${fh(R.pe)}</b>. (Birinci yoldaki ${Fc.m}/${Fc.nFaces} ile aynı.)`,
      viz: cardsTree(P, R, 3),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Bayes ile sonuç.</b> Alt yüz ${oName} ancak kart K–S ise olur. P(K–S | üst ${kName(P.e)}) = P(üst ${kName(P.e)} | K–S)·P(K–S) / P(üst ${kName(P.e)}) değerini hesapla ve birinci yolla karşılaştır. ${NOTE4}`,
      fields: [{ label: `P(K–S | üst ${kName(P.e)})`, answer: R.ans }],
      explain: `${fh(R.joint[2])} / ${fh(R.pe)} = <b>${fs(R.ans)}</b>; yüz sayma yoluyla aynı sonuç (${Fc.opp}/${Fc.m}).`,
      viz: cardsTree(P, R, 5),
    });
    const lowNaive = [`Çünkü kartlar “kırmızı yüz sayısına” göre değil “kart sayısına” göre sayılmalı: cevap ${fh(naive)}`,
      `Çünkü üst yüz ${eName} ise alt yüz kesinlikle ${oName}dir`,
      `Çünkü P(K–S | üst ${kName(P.e)}) = P(üst ${kName(P.e)} | K–S) olmak zorundadır`];
    steps.push(choice(
      `<b>Yaygın hata.</b> “Üst yüz ${eName} ⇒ kart ya ${P.e === 'K' ? 'K–K' : 'S–S'} ya K–S, yani iki olasılık eşit: 1/2” (ya da kart sayısına göre ${fh(naive)}) neden yanlıştır?`,
      [
        [`${ER} tane ${P.e === 'K' ? 'K–K' : 'S–S'} kartın toplam ${2 * ER} ${eName} yüzü, ${P.z} tane K–S kartın ise ${P.z} ${eName} yüzü vardır; kartlar ${eName} yüz sayısıyla orantılı olasılık alır (${2 * ER} : ${P.z})`, true],
        [lowNaive[0], false],
        [lowNaive[1], false],
        [lowNaive[2], false],
      ],
      { explain: `P(${P.e === 'K' ? 'K–K' : 'S–S'} | üst ${kName(P.e)}) : P(K–S | üst ${kName(P.e)}) = (${ER}·1) : (${P.z}·½) = ${2 * ER} : ${P.z}. İki durum eşit olasılıklı <b>değil</b>; sonuç ${fs(R.ans)} (Week 5 s.18).` },
    ));
    return {
      title: P.notes ? 'Bayes · 3 kart problemi (Ders notu örneği)' : 'Bayes · Kart problemi (k çift renkli kart)',
      statement,
      viz: cardsTree(P, R, 0),
      steps,
      data: { P, R: Object.assign({}, R, { faces: { m: Fc.m, opp: Fc.opp } }) },
      solution: `Alt yüz ${oName} olasılığı = <b>${fs(R.ans)}</b> (yüz sayma: ${Fc.opp}/${Fc.m}; Bayes: (${fh(R.joint[2])}) / (${fh(R.pe)})).`,
    };
  }

  PT.registerDrill({
    id: 'bayes-coins-urn',
    topic: '3.6',
    title: 'Bayes · madeni para torbası ve 3 kart',
    description: 'Torbadan rastgele para çekilip atılıyor ya da şapkadan rastgele kart çekiliyor: prior, olabilirlik, toplam olasılık ve Bayes ile posterior hesapla; sonucu ikinci bir yolla (ortak tablo / yüz sayma) doğrula.',
    options: [
      { key: 'notes', label: 'Ders notundaki örneği kullan (2×A + 1×B → 2/5; 3 kart → 1/3)', type: 'checkbox', default: false },
      {
        key: 'variant',
        label: 'Problem türü',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'coins', label: 'Madeni para torbası' },
          { value: 'cards', label: 'Kart problemi (k çift renkli kart)' },
        ],
      },
    ],
    solveCoins, tableCoins, solveCards, facesCards, genCoins, genCards,
    generate(rng, opts) {
      opts = opts || {};
      const variant = opts.variant || 'mix';
      const kind = variant === 'mix' ? (rng.chance(0.6) ? 'coins' : 'cards') : variant;
      return kind === 'coins' ? buildCoins(genCoins(rng, !!opts.notes)) : buildCards(genCards(rng, !!opts.notes));
    },
  });

  // =====================================================================================================
  // 2) PLANE SEARCH
  // =====================================================================================================
  // P = { m, p:[Frac], beta:Frac (β1), equal:bool, notes }
  function solvePlane(P) {
    const rest = sumF(P.p.slice(1));
    const pe = P.beta.mul(P.p[0]).add(rest); // P(E)
    const joint = P.p.map((pi, i) => (i === 0 ? P.beta.mul(pi) : pi));
    const post = joint.map((j) => j.div(pe));
    return { pe, joint, post, lik: P.p.map((_, i) => (i === 0 ? P.beta : ONE)) };
  }
  // İkinci yol: (bölge × {bulunamadı, bulundu}) ortak tablosu; E = "bulunamadı" sütunu.
  function tablePlane(P) {
    const cells = P.p.map((pi, i) => (i === 0 ? { nf: pi.mul(P.beta), f: pi.mul(ONE.sub(P.beta)) } : { nf: pi, f: F(0) }));
    const tot = sumF(cells.map((c) => c.nf.add(c.f)));
    if (!tot.eq(1)) throw new Error('plane: ortak tablo toplamı 1 değil');
    const colNF = sumF(cells.map((c) => c.nf));
    return { pe: colNF, post: cells.map((c) => c.nf.div(colNF)), cells };
  }
  function genPlane(rng, notes, priorOpt) {
    if (notes) return { m: 3, p: [q(1, 3), q(1, 3), q(1, 3)], beta: q(2, 5), equal: true, notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const m = rng.chance(0.55) ? 3 : 4;
      const equal = priorOpt === 'equal' ? true : priorOpt === 'unequal' ? false : rng.chance(0.5);
      let p;
      if (equal) p = Array.from({ length: m }, () => q(1, m));
      else if (m === 3) {
        const a = rng.int(1, 8), b = rng.int(1, 9 - a);
        p = [a, b, 10 - a - b].map((v) => q(v, 10));
      } else {
        const a = rng.int(1, 7), b = rng.int(1, 8 - a), c = rng.int(1, 9 - a - b);
        p = [a, b, c, 10 - a - b - c].map((v) => q(v, 10));
      }
      const beta = q(rng.int(1, 9), 10);
      const P = { m, p, beta, equal, notes: false };
      const R = solvePlane(P);
      if (!inRange(R.pe, 0.3, 0.97)) continue;
      if (P.p[0].toNumber() - R.post[0].toNumber() < 0.03) continue;
      if (R.post.some((v) => v.d > 400n)) continue;
      if (!equal && argmaxUnique(R.post, 0.02) < 0) continue;
      const T = tablePlane(P);
      if (!T.pe.eq(R.pe) || T.post.some((v, i) => !v.eq(R.post[i]))) throw new Error('plane: iki yol uyuşmuyor');
      return P;
    }
    throw new Error('uygun uçak arama problemi bulunamadı');
  }

  function planeBars(P, R, withPost) {
    const labels = P.p.map((_, i) => `R${sd(i + 1)}`);
    const values = P.p.map((v) => v.toNumber());
    const vl = P.p.map(fh);
    if (withPost) {
      P.p.forEach((_, i) => { labels.push(`R${sd(i + 1)}|E`); values.push(R.post[i].toNumber()); vl.push(fh(R.post[i])); });
    }
    return {
      type: 'bars', labels, values, valueLabels: vl, decimals: 3,
      highlight: withPost ? P.p.map((_, i) => P.m + i) : [],
      caption: withPost ? 'Prior P(R<sub>i</sub>) (açık) ve posterior P(R<sub>i</sub> | E) (vurgulu)' : 'Prior P(R<sub>i</sub>)',
    };
  }
  function planeMatrix(P, R) {
    const T = tablePlane(P);
    return {
      type: 'matrix',
      caption: 'Ortak dağılım: P(bölge ∩ arama sonucu)',
      corner: '',
      rowLabels: P.p.map((_, i) => `R<sub>${i + 1}</sub>`),
      colLabels: ['Bulunamadı (E)', 'Bulundu (E<sup>c</sup>)', 'Toplam'],
      cells: T.cells.map((c, i) => [fh(c.nf), fh(c.f), fh(P.p[i])]).concat([[fh(R.pe), fh(ONE.sub(R.pe)), '1']]).map((r) => r),
      cls: P.p.map(() => ['hl', '', '']).concat([['sel', '', '']]),
    };
  }

  function buildPlane(P) {
    const R = solvePlane(P);
    const m = P.m;
    const b1 = P.beta;
    const idx = Array.from({ length: m }, (_, i) => i + 1);
    const restSum = sumF(P.p.slice(1));
    const priorTxt = P.equal ? `uçağın her bölgede olma olasılığı eşittir: P(R${sub('i')}) = 1/${m}` : `önsel olasılıklar ${P.p.map((v, i) => `P(R${sub(i + 1)}) = ${fh(v)}`).join(', ')}`;
    const statement = `${P.notes ? '<p class="note">Ders notu örneği: H5 s.13–16 (kayıp uçak).</p>' : ''}
      <p>Bir uçak kayboluyor ve ${m} olası bölgeden birinde düştüğü varsayılıyor; ${priorTxt}. Uçak bölge i’deyken bölge i’nin aranmasında bulunma olasılığı <b>1 − β${sub('i')}</b>’dir (β${sub('i')} = <i>overlook</i> olasılığı). Bölge 1 için β${sub(1)} = <b>${fh(b1)}</b> (= ${b1.dec(1)}).</p>
      <p>Bölge 1 arandı ve uçak <b>bulunamadı</b> (olay E). R${sub('i')} = “uçak bölge i’de”. <b>Soru:</b> P(R${sub('j')} | E) (j = 1, …, ${m}) olasılıklarını bul ve sonraki aramayı hangi bölgeden sürdüreceğine karar ver. Cevap biçimi: ${NOTE4}</p>`;
    const steps = [];
    const lk = (i) => `P(E | R${sub(i)})`;
    steps.push({
      kind: 'number',
      prompt: `<b>Olabilirlikler.</b> E = “bölge 1’in araması başarısız”. Uçak bölge 1’deyken E’nin olasılığı P(E | R${sub(1)}) ve uçak başka bir bölgedeyken (j ≠ 1) P(E | R${sub('j')}) nedir? ${NOTE4}`,
      fields: [{ label: lk(1), answer: R.lik[0] }, { label: `${lk('j')}, j ≠ 1`, answer: R.lik[1] }],
      hint: 'Uçak bölge 1’deyse bulunamama = overlook; başka bölgedeyse bölge 1’in araması zaten bir şey bulamaz.',
      explain: `Uçak bölge 1’deyse aramada bulunamaması overlook demektir: ${lk(1)} = β${sub(1)} = <b>${fh(b1)}</b> (bulunma olasılığı 1 − β${sub(1)} = ${fh(ONE.sub(b1))}). Uçak başka bir bölgedeyse bölge 1’de bulunamaması kesindir: ${lk('j')} = <b>1</b>.`,
      vizDuring: planeBars(P, R, false),
      viz: planeBars(P, R, false),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Ortak olasılıklar.</b> P(R${sub('i')} ∩ E) = P(E | R${sub('i')})·P(R${sub('i')}) değerlerini bul (i = 1, …, ${m}). ${NOTE4}`,
      fields: idx.map((i) => ({ label: `P(R${sub(i)} ∩ E)`, answer: R.joint[i - 1] })),
      explain: idx.map((i) => (i === 1 ? `P(R${sub(1)} ∩ E) = β${sub(1)}·p${sub(1)} = ${fh(b1)}·${fh(P.p[0])} = ${fh(R.joint[0])}` : `P(R${sub(i)} ∩ E) = 1·p${sub(i)} = ${fh(R.joint[i - 1])}`)).join('<br>'),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Toplam olasılık.</b> R${sub(1)}, …, R${sub(m)} ayrık ve tümü kapsar. P(E) = β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')} nedir? ${NOTE4}`,
      fields: [{ label: 'P(E)', answer: R.pe }],
      explain: `P(E) = ${fh(R.joint[0])} + ${P.p.slice(1).map(fh).join(' + ')} = <b>${fs(R.pe)}</b>. (Eşdeğer: 1 − p${sub(1)}(1 − β${sub(1)}) = 1 − ${fh(P.p[0].mul(ONE.sub(b1)))}.)`,
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior (bölge 1).</b> Bayes: P(R${sub(1)} | E) = β${sub(1)}p${sub(1)} / (β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')}). Değerini bul. ${NOTE4}`,
      fields: [{ label: `P(R${sub(1)} | E)`, answer: R.post[0] }],
      explain: `P(R${sub(1)} | E) = ${fh(R.joint[0])} / ${fh(R.pe)} = <b>${fs(R.post[0])}</b>.${P.equal ? ` Eşit prior’da genel biçim: β${sub(1)}/(β${sub(1)} + ${m - 1}) = ${fh(b1)}/(${fh(b1)} + ${m - 1}) = ${fh(R.post[0])}.` : ''}${P.notes ? ' <i>(Notlarda genel formül m = 3 için β<sub>1</sub>/(β<sub>1</sub> + 2); β<sub>1</sub> = 0.4 ⇒ 1/6.)</i>' : ''}`,
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior (diğer bölgeler).</b> P(R${sub('j')} | E) = p${sub('j')} / (β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')}) değerlerini j = 2, …, ${m} için bul. ${NOTE4}`,
      fields: idx.slice(1).map((j) => ({ label: `P(R${sub(j)} | E)`, answer: R.post[j - 1] })),
      explain: `${idx.slice(1).map((j) => `P(R${sub(j)} | E) = ${fh(P.p[j - 1])} / ${fh(R.pe)} = <b>${fs(R.post[j - 1])}</b>`).join('<br>')}<br>Kontrol: ${R.post.map(fh).join(' + ')} = ${fh(sumF(R.post))}.${P.equal ? ` Eşit prior’da: 1/(β${sub(1)} + ${m - 1}) = ${fh(R.post[1])}.` : ''}${P.notes ? ' <i>(Notlar: m = 3 için 1/(β<sub>1</sub> + 2); β<sub>1</sub> = 0.4 ⇒ 5/12.)</i>' : ''}`,
      viz: planeBars(P, R, true),
    });
    steps.push(choice(
      `<b>Yorum.</b> Bölge 1’de bulunamayınca olasılıklar (prior → posterior) nasıl değişir?`,
      [
        [`R${sub(1)}’in olasılığı azalır; diğer bütün bölgelerinki artar`, true],
        [`R${sub(1)}’in olasılığı artar; diğer bölgelerinki azalır`, false],
        ['Hiçbir bölgenin olasılığı değişmez (arama sonucu uçağın yeri hakkında bilgi vermez)', false],
        ['Bütün bölgelerin olasılığı aynı oranda azalır', false],
      ],
      { explain: `P(R${sub(1)} | E) = ${fs(R.post[0])} &lt; ${fh(P.p[0])} = P(R${sub(1)}); j ≠ 1 için P(R${sub('j')} | E) = p${sub('j')}/P(E) &gt; p${sub('j')} çünkü P(E) = ${fh(R.pe)} &lt; 1 (Week 5 s.16).`, viz: planeBars(P, R, true) },
    ));
    if (P.equal) {
      const opts = idx.map((i) => [`R${sub(i)}`, i !== 1]);
      steps.push({
        kind: 'multi',
        prompt: `<b>Karar.</b> Bir sonraki arama için <i>posterior’u en büyük</i> olan bölgeleri seç (basit kural: uçağın en olası olduğu yer aranır).`,
        options: opts.map(([html, correct]) => ({ html, correct })),
        keepOrder: true,
        explain: `Eşit prior’da P(R${sub('j')} | E) = ${fs(R.post[1])} (j ≠ 1) hepsi birbirine eşit ve P(R${sub(1)} | E) = ${fs(R.post[0])}’den büyüktür; yani bölge 1 dışındaki bütün bölgeler (${idx.slice(1).join(', ')}) aynı ölçüde en olasıdır; bölge 1 en az olasıdır.`,
      });
    } else {
      const bi = argmaxUnique(R.post, 0.02);
      steps.push(choice(
        `<b>Karar.</b> Bir sonraki aramada (diğer bölgelerin aranma güçlükleri benzer varsayılırsa) <i>posterior’u en büyük</i> bölge hangisidir?`,
        idx.map((i) => [`R${sub(i)}`, i - 1 === bi]),
        { keepOrder: true, explain: `Posterior’lar: ${R.post.map((v, i) => `P(R${sub(i + 1)} | E) = ${fs(v)}`).join('; ')}. En büyük: <b>R${sub(bi + 1)}</b>.` },
      ));
    }
    steps.push(choice(
      `<b>Duyarlılık.</b> β${sub(1)} (bölge 1’in overlook olasılığı) büyürse P(R${sub(1)} | E) ve P(R${sub('j')} | E), j ≠ 1, nasıl değişir?`,
      [
        [`P(R${sub(1)} | E) artar, P(R${sub('j')} | E) azalır`, true],
        [`P(R${sub(1)} | E) azalır, P(R${sub('j')} | E) artar`, false],
        ['Her ikisi de artar', false],
        ['Hiçbiri değişmez', false],
      ],
      { explain: `P(R${sub(1)} | E) = β${sub(1)}p${sub(1)} / (β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')}) pay arttıkça artan bir fonksiyondur; “bulunamadı” sonucunu daha çok “kötü şansa” (overlook) bağlarız. P(R${sub('j')} | E) ise payda büyüdüğü için azalır (Week 5 s.16).` },
    ));
    steps.push({
      kind: 'info',
      prompt: `<b>İkinci yol (ortak tablo).</b> Her bölge için (bulundu / bulunamadı) hücrelerini yaz: P(R${sub(1)} ∩ bulundu) = p${sub(1)}(1 − β${sub(1)}) = ${fh(P.p[0].mul(ONE.sub(b1)))}, P(R${sub(1)} ∩ E) = ${fh(R.joint[0])}, j ≠ 1 için P(R${sub('j')} ∩ E) = p${sub('j')} ve P(R${sub('j')} ∩ bulundu) = 0. E sütunundan koşullandırınca aynı posterior’lar çıkar (${R.post.map(fh).join(', ')}).`,
      viz: planeMatrix(P, R),
    });
    return {
      title: P.notes ? 'Bayes · Kayıp uçak (Ders notu örneği)' : 'Bayes · Kayıp uçak arama',
      statement,
      viz: planeBars(P, R, false),
      steps,
      data: { P, R },
      solution: `P(E) = ${fs(R.pe)}; posterior’lar: ${R.post.map((v, i) => `P(R${sub(i + 1)} | E) = ${fs(v)}`).join('; ')}.`,
    };
  }

  PT.registerDrill({
    id: 'plane-search',
    topic: '3.6',
    title: 'Bayes · kayıp uçak arama (overlook olasılığı)',
    description: 'Kayıp uçak m bölgeden birinde; bölge 1 arandı ve bulunamadı. P(E), posterior P(R<sub>j</sub> | E) değerlerini hesapla, prior–posterior değişimini yorumla ve sonraki bölgeyi seç.',
    options: [
      { key: 'notes', label: 'Ders notundaki örneği kullan (m = 3, eşit prior, β₁ = 0.4)', type: 'checkbox', default: false },
      {
        key: 'prior',
        label: 'Önsel olasılıklar',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'equal', label: 'Eşit' },
          { value: 'unequal', label: 'Eşit değil' },
        ],
      },
    ],
    solvePlane, tablePlane, genPlane,
    generate(rng, opts) {
      opts = opts || {};
      return buildPlane(genPlane(rng, !!opts.notes, opts.prior || 'mix'));
    },
  });

  // =====================================================================================================
  // 3) LOT INSPECTION
  // =====================================================================================================
  // P = { N, n, ds:[int], prior:[Frac], k (0|1), ti (hedef indeks), notes }
  const favor = (N, n, k, d) => C(d, k) * C(N - d, n - k);
  const likClosed = (N, n, k, d) => new Fr(favor(N, n, k, d), C(N, n));
  function solveLot(P) {
    const lik = P.ds.map((d) => likClosed(P.N, P.n, P.k, d));
    const joint = P.prior.map((pr, i) => pr.mul(lik[i]));
    const pe = sumF(joint);
    const post = joint.map((j) => j.div(pe));
    return { lik, joint, pe, post };
  }
  // İkinci yol: tüm n-alt kümeleri say (kusurlular ilk d indeks). P(E|L_d) = (tam k kusurlu içeren alt küme)/C(N,n).
  function enumLot(P) {
    const cnt = P.ds.map(() => 0);
    let tot = 0;
    PT.comb.enumSubsets(P.N, P.n, (s) => {
      tot++;
      P.ds.forEach((d, i) => {
        let def = 0;
        for (const x of s) if (x < d) def++;
        if (def === P.k) cnt[i]++;
      });
    });
    const lik = cnt.map((c) => new Fr(c, tot));
    const joint = P.prior.map((pr, i) => pr.mul(lik[i]));
    const pe = sumF(joint);
    return { lik, pe, post: joint.map((j) => j.div(pe)), tot, cnt };
  }
  function genLot(rng, notes, evOpt) {
    if (notes) return { N: 20, n: 2, ds: [0, 1, 2], prior: [q(6, 10), q(3, 10), q(1, 10)], k: 0, ti: 0, notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const N = rng.pick([10, 12, 15, 20]);
      const n = rng.chance(0.6) ? 2 : 3;
      if (n === 3 && N > 12) continue; // C(N,3) ≤ 220: paydalar okunaklı kalsın
      const ds =rng.pick([[0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 3], [1, 2, 3], [0, 2, 4]]);
      const a = rng.int(1, 8), b = rng.int(1, 9 - a);
      const prior = [a, b, 10 - a - b].map((v) => q(v, 10));
      const k = evOpt === 'good' ? 0 : evOpt === 'one' ? 1 : rng.chance(0.7) ? 0 : 1;
      const P = { N, n, ds, prior, k, ti: 0, notes: false };
      const R = solveLot(P);
      const cand = P.ds.map((_, i) => i).filter((i) => R.post[i].toNumber() >= 0.05 && R.post[i].toNumber() <= 0.95 && Math.abs(R.post[i].toNumber() - prior[i].toNumber()) >= 0.03);
      if (!cand.length) continue;
      if (!inRange(R.pe, 0.05, 0.97)) continue;
      if (R.lik.some((l) => l.isZero()) && k === 0) continue;
      if (argmaxUnique(R.post, 0.02) < 0) continue;
      P.ti = rng.pick(cand);
      if (R.post[P.ti].d > 6000n) continue;
      const E = enumLot(P);
      if (!E.pe.eq(R.pe) || E.post.some((v, i) => !v.eq(R.post[i])) || E.lik.some((v, i) => !v.eq(R.lik[i]))) throw new Error('lot: iki yol uyuşmuyor');
      return P;
    }
    throw new Error('uygun parti kontrolü problemi bulunamadı');
  }

  function lotTree(P, R, lvl) {
    const evL = P.k === 0 ? 'E' : 'E (k=1)';
    const nodes = [{ id: 'r', parent: null, label: 'Parti' }];
    P.ds.forEach((d, i) => {
      nodes.push({ id: 'L' + d, parent: 'r', label: `L${sd(d)} (d=${d})`, edge: lvl >= 1 ? fh(P.prior[i]) : '?' });
      nodes.push({ id: 'E' + d, parent: 'L' + d, label: evL, edge: lvl >= 2 ? fh(R.lik[i]) : '?', hl: true, leaf: lvl >= 3 ? `= ${fh(R.joint[i])}` : undefined });
      nodes.push({ id: 'N' + d, parent: 'L' + d, label: 'Diğer', edge: lvl >= 2 ? fh(ONE.sub(R.lik[i])) : '?', dim: true, leaf: lvl >= 3 ? `= ${fh(P.prior[i].sub(R.joint[i]))}` : undefined });
    });
    return { type: 'tree', caption: lvl >= 4 ? `Olasılık ağacı · P(E) = ${fh(R.pe)}` : 'Olasılık ağacı (L_d: partide d kusurlu; E: test sonucu)', nodes };
  }
  function lotBars(P, R, withPost) {
    const labels = P.ds.map((d) => `L${sd(d)}`);
    const values = P.prior.map((v) => v.toNumber());
    const vl = P.prior.map(fh);
    if (withPost) P.ds.forEach((d, i) => { labels.push(`L${sd(d)}|E`); values.push(R.post[i].toNumber()); vl.push(fh(R.post[i])); });
    return {
      type: 'bars', labels, values, valueLabels: vl, decimals: 3,
      highlight: withPost ? P.ds.map((_, i) => P.ds.length + i) : [],
      caption: withPost ? 'Prior π<sub>d</sub> (açık) ve posterior P(L<sub>d</sub> | E) (vurgulu)' : 'Prior π<sub>d</sub> = P(L<sub>d</sub>)',
    };
  }
  function lotMatrix(P, R) {
    return {
      type: 'matrix',
      caption: 'Ortak dağılım: P(L_d ∩ test sonucu)',
      corner: '',
      rowLabels: P.ds.map((d) => `L<sub>${d}</sub>`).concat(['Toplam']),
      colLabels: ['E', 'E<sup>c</sup>', 'Toplam'],
      cells: P.ds.map((_, i) => [fh(R.joint[i]), fh(P.prior[i].sub(R.joint[i])), fh(P.prior[i])]).concat([[fh(R.pe), fh(ONE.sub(R.pe)), '1']]),
      cls: P.ds.map(() => ['hl', '', '']).concat([['sel', '', '']]),
    };
  }

  function buildLot(P) {
    const R = solveLot(P);
    const { N, n, k, ds } = P;
    const E = enumLot(P);
    const loose = P.notes ? 6e-4 : undefined; // notlarda 0.81, 0.951, 0.63 yuvarlamaları
    const likTol = P.notes ? 0.005 : undefined;
    const t = P.ti, dT = ds[t];
    const L = (d) => `L${sub(d)}`;
    const evTxt = k === 0 ? `seçilen ${n} bileşenin <b>hiçbiri kusurlu değil</b>` : `seçilen ${n} bileşenden <b>tam olarak 1’i kusurlu</b>`;
    const priorTxt = ds.map((d, i) => `%${P.prior[i].mul(100).dec(0)} ${d === 0 ? 'hiç kusurlu içermez' : d === 1 ? '1 kusurlu içerir' : `${d} kusurlu içerir`}`).join(', ');
    const statement = `${P.notes ? '<p class="note">Ders notu örneği: H5 s.20–22 (parti kontrolü).</p>' : ''}
      <p>Bir üretici bileşenleri <b>${N}’lik partiler</b> halinde gönderiyor. Partilerin ${priorTxt}. Bir parti seçiliyor, partiden rastgele (sırasız) <b>${n} bileşen</b> alınıp test ediliyor ve ${evTxt}. L${sub('d')} = “partide d kusurlu bileşen var”, E = test sonucu.</p>
      <p><b>Soru:</b> P(${L(dT)} | E) nedir? ${NOTE4}</p>`;
    const steps = [];
    const hyper = k === 0
      ? `P(E | ${L('d')}) = C(${N} − d, ${n}) / C(${N}, ${n})`
      : `P(E | ${L('d')}) = C(d, 1)·C(${N} − d, ${n - 1}) / C(${N}, ${n})`;
    steps.push({
      kind: 'number',
      prompt: `<b>Örnek uzay.</b> Partiden ${n} bileşen rastgele seçildiğinden ${N} bileşenin tüm ${n}’li alt kümeleri eşit olasılıklıdır. Kaç farklı alt küme vardır? C(${N}, ${n}) = ?`,
      fields: [{ label: `C(${N}, ${n})`, answer: F(C(N, n)) }],
      explain: `C(${N}, ${n}) = <b>${C(N, n)}</b>. Her alt küme olasılığı 1/${C(N, n)}; olabilirlikler “uygun alt küme sayısı / ${C(N, n)}” olacak (hipergeometrik).`,
      vizDuring: lotTree(P, R, 0),
      viz: lotTree(P, R, 0),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Olabilirlikler.</b> L${sub('d')} verildiğinde (d kusurlu, ${N} − d sağlam) E’nin olasılığı hipergeometriktir: ${hyper}. Her d için P(E | ${L('d')}) bul. ${NOTE4}`,
      fields: ds.map((d, i) => ({ label: `P(E | ${L(d)})`, answer: R.lik[i], tol: likTol })),
      hint: k === 0 ? 'Seçilen bütün bileşenler sağlam olan N − d bileşenden gelmeli.' : 'Kusurlu d bileşenden 1, sağlam N − d bileşenden n − 1 seç.',
      explain: ds.map((d, i) => (k === 0
        ? `d = ${d}: C(${N - d}, ${n}) / C(${N}, ${n}) = ${C(N - d, n)}/${C(N, n)} = <b>${fs(R.lik[i])}</b>`
        : `d = ${d}: C(${d}, 1)·C(${N - d}, ${n - 1}) / C(${N}, ${n}) = ${favor(N, n, k, d)}/${C(N, n)} = <b>${fs(R.lik[i])}</b>`)).join('<br>')
        + (P.notes ? '<br><i>Notlarda P(E | L<sub>2</sub>) = 153/190 ≈ 0.8053, “0.81” olarak yuvarlanmıştır.</i>' : ''),
      viz: lotTree(P, R, 2),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Ortak olasılıklar.</b> P(E ∩ ${L('d')}) = P(E | ${L('d')})·π${sub('d')} değerlerini bul. ${NOTE4}`,
      fields: ds.map((d, i) => ({ label: `P(E ∩ ${L(d)})`, answer: R.joint[i], tol: loose })),
      explain: ds.map((d, i) => `P(E ∩ ${L(d)}) = ${fh(R.lik[i])} · ${fh(P.prior[i])} = <b>${fh(R.joint[i])}</b>`).join('<br>'),
      viz: lotTree(P, R, 3),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Toplam olasılık.</b> ${ds.map((d) => L(d)).join(', ')} ayrık ve tümü kapsar: P(E) = Σ P(E | ${L('d')})π${sub('d')} nedir? ${NOTE4}`,
      fields: [{ label: 'P(E)', answer: R.pe, tol: loose }],
      explain: `P(E) = ${R.joint.map(fh).join(' + ')} = <b>${fs(R.pe)}</b>.${P.notes ? ' <i>Notlar P(E | L<sub>2</sub>)’yi 0.81 yuvarlayıp 0.6 + 0.27 + 0.081 = 0.951 yazar; tam kesirle 903/950 ≈ 0.9505.</i>' : ''}`,
      viz: lotTree(P, R, 4),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior.</b> Bayes: P(${L(dT)} | E) = P(E | ${L(dT)})π${sub(dT)} / P(E). Değerini hesapla. ${NOTE4}`,
      fields: [{ label: `P(${L(dT)} | E)`, answer: R.post[t], tol: loose }],
      explain: `P(${L(dT)} | E) = ${fh(R.joint[t])} / ${fh(R.pe)} = <b>${fs(R.post[t])}</b>.${P.notes ? ` <i>Notlar: (1)(0.60)/((1)(0.60)+(0.90)(0.30)+(0.10)(0.81)) = 600/951 ≈ 0.6309 ≈ 0.63; tam kesirle 190/301 ≈ 0.6312 (fark yalnızca 0.81 yuvarlamasından).</i>` : ''}`,
      viz: lotTree(P, R, 5),
    });
    const others = ds.map((d, i) => i).filter((i) => i !== t);
    steps.push({
      kind: 'number',
      prompt: `<b>Diğer posterior’lar.</b> Kalan hipotezler için P(L${sub('d')} | E) değerlerini bul. ${NOTE4}`,
      fields: others.map((i) => ({ label: `P(${L(ds[i])} | E)`, answer: R.post[i], tol: loose })),
      explain: `${others.map((i) => `P(${L(ds[i])} | E) = ${fh(R.joint[i])} / ${fh(R.pe)} = <b>${fs(R.post[i])}</b>`).join('<br>')}<br>Kontrol: ${R.post.map(fh).join(' + ')} = ${fh(sumF(R.post))}.`,
      viz: lotBars(P, R, true),
    });
    const bi = argmaxUnique(R.post, 0.02);
    steps.push(choice(
      `<b>Yorum.</b> Test sonucundan sonra en olası parti türü hangisidir (kaç kusurlu)?`,
      ds.map((d, i) => [`d = ${d}`, i === bi]),
      { keepOrder: true, explain: `Posterior’lar: ${ds.map((d, i) => `d = ${d}: ${fs(R.post[i])}`).join('; ')}. En büyük: <b>d = ${ds[bi]}</b>.` },
    ));
    const up = R.post[t].gt(P.prior[t]);
    steps.push(choice(
      `P(${L(dT)} | E) ile prior π${sub(dT)} = ${fh(P.prior[t])} karşılaştırması nasıldır?`,
      [[`P(${L(dT)} | E) &gt; π${sub(dT)}`, up], [`P(${L(dT)} | E) &lt; π${sub(dT)}`, !up], [`P(${L(dT)} | E) = π${sub(dT)}`, false]],
      { keepOrder: true, explain: `${fs(R.post[t])} ${up ? '&gt;' : '&lt;'} ${fs(P.prior[t])}: P(E | ${L(dT)}) = ${fh(R.lik[t])} ${up ? '&gt;' : '&lt;'} P(E) = ${fh(R.pe)} olduğundan E bu hipotezi ${up ? 'güçlendirir' : 'zayıflatır'}.` },
    ));
    steps.push({
      kind: 'info',
      prompt: `<b>İkinci yol (enumerasyon).</b> ${N} bileşeni numaralayıp kusurluları ilk d tanesi say; tüm C(${N}, ${n}) = ${E.tot} alt kümeyi say: tam ${k} kusurlu içeren alt küme sayıları ${ds.map((d, i) => `d = ${d}: ${E.cnt[i]}`).join(', ')} → olabilirlikler ${E.lik.map(fh).join(', ')}; kapalı formülle aynıdır. Bu eşitlik üretim sırasında kontrol edildi. Aşağıda ortak dağılım tablosu var.`,
      viz: lotMatrix(P, R),
    });
    return {
      title: P.notes ? 'Bayes · Parti kontrolü (Ders notu örneği)' : 'Bayes · Parti kontrolü (hipergeometrik)',
      statement,
      viz: [lotTree(P, R, 0), lotBars(P, R, false)],
      steps,
      data: { P, R },
      solution: `P(E) = ${fs(R.pe)}; posterior’lar: ${ds.map((d, i) => `P(L${sub(d)} | E) = ${fs(R.post[i])}`).join('; ')}.`,
    };
  }

  PT.registerDrill({
    id: 'lot-inspection',
    topic: '3.6',
    title: 'Bayes · parti kontrolü (hipergeometrik)',
    description: 'N’lik partilerde d kusurlu için önseller verilir; n bileşen test edilir. Hipergeometrik olabilirlikleri, P(E) ve posterior P(L<sub>d</sub> | E) değerlerini hesapla.',
    options: [
      { key: 'notes', label: 'Ders notundaki örneği kullan (N = 20, n = 2, .6/.3/.1)', type: 'checkbox', default: false },
      {
        key: 'evidence',
        label: 'Test sonucu',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Karışık' },
          { value: 'good', label: 'Hepsi sağlam' },
          { value: 'one', label: 'Tam 1 kusurlu' },
        ],
      },
    ],
    solveLot, enumLot, genLot,
    generate(rng, opts) {
      opts = opts || {};
      return buildLot(genLot(rng, !!opts.notes, opts.evidence || 'mix'));
    },
  });
})();
