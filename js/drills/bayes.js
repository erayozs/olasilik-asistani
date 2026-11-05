/* Bayes ailesi · Bölüm 3.4 (Bayes formülü) ve 3.5 (Odds ve kanıtla güncelleme)
   Notlar: H3 s.54–64 (toplam olasılık, Bayes, çoktan seçmeli test, tanı testi), H4 s.33–39 (doktor–diyabet, müfettiş, ikizler),
           H5 s.1–3 (odds, Eq. 3.3), H5 s.10–12 (Proposition 3.1 / Bayes formülü), H5 s.19 (fener tipleri).

   Üç drill (id/topic ns.js ile birebir):
     'bayes-basic' (3.4)  — 2–4 hipotezli Bayes: P(Fj|E) = P(E|Fj)P(Fj) / Σ P(E|Fi)P(Fi).
         Adımlar: ters yön (P(F|E) mi P(E|F) mi) → ortak olasılıklar P(Fj∩E) → P(E) → posterior(lar) → en olası hipotez → ön/son karşılaştırma.
         Senaryolar: mcq (çoktan seçmeli test, p ve m), insurance (kaza-yatkın), factory (3–4 makine), flashlight (3 fener tipi).
         viz: olasılık ağacı (vurgulu yol) + Bayes tablosu + ön/son çubukları.
     'bayes-test' (3.4)   — tanı testi: duyarlılık, yanlış pozitif oranı, prevalans → P(hasta|+), P(hasta|−);
         "N kişide say" doğal frekans adımı (N = 10 000; notes seçeneğinde 20 000 çünkü 0.5% × 95% için 10 000'de 47.5 kişi çıkar);
         prevalans değişince posterior (çubuklar).
     'odds-update' (3.5)  — O(H) = P(H)/(1−P(H)); yeni odds = eski odds × P(E|H)/P(E|Hᶜ); olasılık↔odds dönüşümü;
         senaryolar: inspector (müfettiş), doctor (doktor–diyabet, eşik %80), twins (ikizler: özdeş oranı 2r−1).

   Formüller: Bayes/odds notlarında kısmen görsel → standart (Ross) yazımla yazıldı.
   Bağımsızlık (Independent Events) hiçbir yerde kullanılmaz (çarpma kuralı P(F∩E) = P(E|F)P(F) koşullu olasılıktan gelir).

   Kalite kapıları (rastgele mod; notes modunda notlardaki sayılar birebir kullanılır):
     • rejection sampling (≤ 500 deneme, sonra throw)
     • posterior hedefi 0.05–0.95; hiçbir posterior ≈0/≈1 değil; en olası hipotez TEK (eşitlik yok); posterior ≠ prior
     • küçük paydalar: posterior paydası ≤ 400 (bayes-basic), ≤ 1500 (bayes-test), ≤ 200 (odds-update)
     • bayes-test: N=10 000'de tüm sayımlar tam sayı, TP ≠ FP, P(hasta|−) ≥ 0.001
     • doctor: posterior ≠ 0.8 (eşik eşitliği belirsiz olurdu)
   Bağımsız doğrulama (uyuşmazlıkta throw): (A) kapalı formül (Frac) · (B) ortak dağılım tablosu / tam sayı sayımı (BigInt, solveTable)
     · (C) odds yolu (odds-update) / doğal frekans sayımı TP/(TP+FP) (bayes-test).
   Test için dışarı açılanlar: PT.drills[id].lib = { solveFormula, solveTable, pf, fd, ... };
     PT.drills['bayes-basic'].scenario(key, opts) / .notesScenario(key); PT.drills['bayes-test'].testModel(pi, se, fp, N);
     PT.drills['odds-update'].oddsSolve(hyps, P); egzersiz nesnesinde `data` alanı (tam Frac sonuçlar) bulunur. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Frac = PT.Frac;
  const S = (t) => `<sub>${t}</sub>`;
  const ONE = F(1);

  // ------------------------------------------------------------------ yardımcılar
  const gcdB = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
  };
  const lcmB = (a, b) => (a / gcdB(a, b)) * b;
  // olasılık gösterimi: sonlu ondalık (≤ 4 hane) ise ondalık, değilse kesir
  function pf(x) {
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const fd = (x) => (x.isInt() ? x.html() : `${x.html()} ≈ ${x.dec(4)}`);
  // "a/b = a'/b' ≈ 0.xxxx" ama a/b zaten sadeyse tekrar etme
  const chain = (a, b, x) => (`${a}/${b}` === x.html() ? fd(x) : `${a}/${b} = ${fd(x)}`);
  const pc = (x) => `%${x.mul(100).dec(2)}`;
  const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '&nbsp;');
  const H = (name, short, prior, like) => ({ name, short, prior: F(prior), like: F(like) });
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) => Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);
  function tagF(hyps) {
    hyps.forEach((h, j) => {
      h.tag = `F${j + 1}`;
      h.htag = `F${S(j + 1)}`;
    });
    return hyps;
  }

  // ------------------------------------------------------------------ motor: iki ayrı hesap yolu
  // (A) kapalı formül — hyps: [{prior, like}] (prior'lar toplamı 1)
  function solveFormula(hyps) {
    const joint = hyps.map((h) => h.prior.mul(h.like));
    const pE = joint.reduce((s, x) => s.add(x), F(0));
    return { joint, pE, post: joint.map((x) => x.div(pE)) };
  }
  // (B) ortak dağılım tablosu: ortak payda L1·L2 kişilik "popülasyon", hücreler tam sayı (BigInt)
  function solveTable(hyps) {
    let L1 = 1n, L2 = 1n;
    hyps.forEach((h) => {
      L1 = lcmB(L1, h.prior.d);
      L2 = lcmB(L2, h.like.d);
    });
    const N = L1 * L2;
    const group = hyps.map((h) => h.prior.n * (L1 / h.prior.d) * L2); // F_j grubundaki kişi sayısı
    const withE = hyps.map((h, i) => (group[i] / L2) * (h.like.n * (L2 / h.like.d))); // F_j ∩ E sayısı
    const tot = withE.reduce((s, x) => s + x, 0n);
    if (group.reduce((s, x) => s + x, 0n) !== N) throw new Error('prior toplamı 1 değil');
    return { N, group, withE, tot, joint: withE.map((x) => new Frac(x, N)), pE: new Frac(tot, N), post: withE.map((x) => new Frac(x, tot)) };
  }
  function solveBoth(hyps) {
    const A = solveFormula(hyps);
    const B = solveTable(hyps);
    const same = A.pE.eq(B.pE) && A.post.every((x, i) => x.eq(B.post[i])) && A.joint.every((x, i) => x.eq(B.joint[i]));
    if (!same) throw new Error('doğrulama hatası: formül ≠ ortak dağılım tablosu');
    return A;
  }

  // ------------------------------------------------------------------ ortak görseller
  // hl: E-yolu vurgulanacak hipotez indeksleri; dimOthers: hl dışındaki yolları soluklaştır
  function treeViz(hyps, ev, o) {
    o = o || {};
    const hl = o.hl || [];
    const nodes = [{ id: 'r', parent: null, label: 'Başla' }];
    hyps.forEach((h, j) => {
      const on = hl.includes(j);
      const dim = !!o.dimOthers && hl.length > 0 && !on;
      nodes.push({ id: 'h' + j, parent: 'r', label: h.short, edge: pf(h.prior), hl: on, dim });
      nodes.push({ id: 'e' + j, parent: 'h' + j, label: ev.short, edge: pf(h.like), leaf: o.leaves ? o.leaves[j] : undefined, hl: on, dim });
      nodes.push({ id: 'n' + j, parent: 'h' + j, label: ev.neg, edge: pf(ONE.sub(h.like)), dim: hl.length > 0 || dim });
    });
    return { type: 'tree', caption: o.caption || 'Olasılık ağacı (kenarlar: koşullu olasılıklar)', nodes };
  }
  function ppBars(hyps, post, caption) {
    const labels = [], values = [], hl = [];
    hyps.forEach((h, j) => {
      labels.push(`${h.tag} ön`);
      values.push(h.prior.toNumber());
      labels.push(`${h.tag} son`);
      values.push(post[j].toNumber());
      hl.push(2 * j + 1);
    });
    return { type: 'bars', labels, values, highlight: hl, decimals: 3, yLabel: 'olasılık', caption: caption || 'Ön (prior) ve sonsal (posterior) olasılıklar' };
  }
  // Bayes tablosu; stage 0: verilenler · 1: + ortak olasılıklar · 2: + P(E) · 3: + posterior
  function bayesTable(hyps, R, stage, t) {
    const q = (c, v) => (c ? v : '?');
    const cells = hyps.map((h, j) => [pf(h.prior), pf(h.like), q(stage >= 1, pf(R.joint[j])), q(stage >= 3, fd(R.post[j]))]);
    cells.push(['1', '—', q(stage >= 2, pf(R.pE)), q(stage >= 3, '1')]);
    const cls = cells.map((r, i) => r.map((c, k) => (c === '—' ? 'dim' : stage >= 3 && i === t && k === 3 ? 'hl' : '')));
    return {
      type: 'matrix',
      caption: 'Bayes tablosu',
      corner: 'Hipotez',
      rowLabels: hyps.map((h) => h.htag).concat(['Toplam']),
      colLabels: ['P(F)', 'P(E | F)', 'P(F ∩ E)', 'P(F | E)'],
      cells,
      cls,
    };
  }
  const modelHtml = (sc) =>
    `<div class="model">E = ${sc.ev.name}<br>${sc.hyps.map((h) => `${h.htag} = ${h.name}: P(${h.htag}) = ${pf(h.prior)}, P(E | ${h.htag}) = ${pf(h.like)}`).join('<br>')}</div>`;

  // ====================================================================================================
  // 1) bayes-basic
  // ====================================================================================================
  function scMcq(p, m) {
    p = F(p);
    return {
      key: 'mcq',
      title: 'Bayes · Çoktan seçmeli test',
      hyps: tagF([H('öğrenci cevabı biliyor', 'Biliyor', p, 1), H('öğrenci tahmin ediyor', 'Tahmin', ONE.sub(p), ONE.div(m))]),
      ev: { name: 'öğrenci doğru cevap verdi', short: 'Doğru', neg: 'Yanlış' },
      target: 0,
      intro: `Çoktan seçmeli bir testte öğrenci bir soruda ya cevabı <b>bilir</b> ya da <b>tahmin eder</b>. Cevabı bilme olasılığı p = ${pf(p)}; tahmin ederse ${m} şıktan birini rastgele seçer, yani doğru olma olasılığı 1/${m}. Öğrenci soruyu <b>doğru</b> cevapladı.`,
      ask: 'Öğrencinin cevabı <b>bildiği</b> olasılık nedir?',
      params: { p, m },
      src: 'H3 s.60–61 (notlarda p ve m sembolik; bu sayısal değerler notlarda yok)',
    };
  }
  function scInsurance(s, a1, a2) {
    s = F(s);
    return {
      key: 'insurance',
      title: 'Bayes · Sigorta (kaza-yatkın)',
      hyps: tagF([H('kaza-yatkın kişi', 'Yatkın', s, a1), H('kaza-yatkın olmayan kişi', 'Normal', ONE.sub(s), a2)]),
      ev: { name: 'poliçe sahibi bir yıl içinde kaza yaptı', short: 'Kaza', neg: 'Kazasız' },
      target: 0,
      intro: `Bir sigorta şirketi insanları <b>kaza-yatkın</b> ve <b>kaza-yatkın olmayan</b> diye ikiye ayırıyor. Kaza-yatkın biri bir yıl içinde ${pf(F(a1))}, olmayan biri ${pf(F(a2))} olasılıkla kaza yapıyor. Nüfusun ${pc(s)}'i kaza-yatkın. Yeni bir poliçe sahibi poliçeyi aldıktan sonraki bir yıl içinde <b>kaza yaptı</b>.`,
      ask: 'Bu kişinin kaza-yatkın olma olasılığı nedir?',
      params: { s, a1: F(a1), a2: F(a2) },
      src: 'H3 s.56 (b şıkkı)',
    };
  }
  function scFactory(units, rates, t) {
    const n = units.length;
    const L = 'ABCD';
    return {
      key: 'factory',
      title: `Bayes · Fabrika (${n} makine)`,
      hyps: tagF(units.map((u, j) => H(`ürün Makine ${L[j]}'de üretildi`, `Makine ${L[j]}`, F(u).div(20), F(rates[j]).div(100)))),
      ev: { name: 'seçilen ürün kusurlu', short: 'Kusurlu', neg: 'Sağlam' },
      target: t,
      intro: `Bir fabrikada ${n} makine var: ${units.map((u, j) => `Makine ${L[j]} üretimin ${pc(F(u).div(20))}'ini`).join(', ')} üretiyor. Kusurlu ürün oranları sırasıyla ${rates.map((r) => pc(F(r).div(100))).join(', ')}. Tüm üretimden rastgele seçilen bir ürün <b>kusurlu</b> çıktı.`,
      ask: `Bu ürünün <b>Makine ${L[t]}</b> tarafından üretilmiş olma olasılığı nedir?`,
      params: { units, rates },
      src: null,
    };
  }
  function scFlashlight(priors, likes, t) {
    return {
      key: 'flashlight',
      title: 'Bayes · Fener tipleri',
      hyps: tagF(priors.map((u, j) => H(`fener Tip ${j + 1}`, `Tip ${j + 1}`, F(u).div(10), F(likes[j]).div(10)))),
      ev: { name: 'fener 100 saatten fazla dayandı', short: '>100 saat', neg: '≤100 saat' },
      target: t,
      intro: `Bir kutuda 3 tip tek kullanımlık fener var. 100 saatten fazla dayanma olasılığı Tip 1 için ${pf(F(likes[0]).div(10))}, Tip 2 için ${pf(F(likes[1]).div(10))}, Tip 3 için ${pf(F(likes[2]).div(10))}. Kutudaki fenerlerin ${pc(F(priors[0]).div(10))}'i Tip 1, ${pc(F(priors[1]).div(10))}'i Tip 2, ${pc(F(priors[2]).div(10))}'i Tip 3. Rastgele seçilen bir fener 100 saatten fazla <b>dayandı</b>.`,
      ask: `Bu fenerin <b>Tip ${t + 1}</b> olma olasılığı nedir? (Ayrıca tüm tipler için hesapla.)`,
      params: { priors, likes },
      src: 'H5 s.19 (a: P(E) = 0.41, b: P(Fj|E))',
    };
  }
  const NOTES_BASIC = {
    mcq: () => scMcq('0.5', 5),
    insurance: () => scInsurance('0.3', '0.4', '0.2'),
    flashlight: () => scFlashlight([2, 3, 5], [7, 4, 3], 0),
  };
  const SCEN_BASIC = ['mcq', 'insurance', 'factory', 'flashlight'];
  const PS = ['0.2', '0.25', '0.3', '0.4', '0.5', '0.6', '0.7', '0.75', '0.8'];
  function randomScenario(key, rng) {
    if (key === 'mcq') return scMcq(rng.pick(PS), rng.int(3, 5));
    if (key === 'insurance') {
      const a1 = rng.pick(['0.3', '0.4', '0.5', '0.6']);
      const a2 = rng.pick(['0.1', '0.2', '0.25', '0.3']);
      return scInsurance(rng.pick(['0.2', '0.25', '0.3', '0.35', '0.4']), a1, a2);
    }
    if (key === 'factory') {
      const n = rng.pick([3, 3, 4]);
      const units = Array(n).fill(2);
      for (let k = 0; k < 20 - 2 * n; k++) units[rng.int(0, n - 1)]++;
      return scFactory(units, units.map(() => rng.int(1, 8)), rng.int(0, n - 1));
    }
    const priors = [1, 1, 1];
    for (let k = 0; k < 7; k++) priors[rng.int(0, 2)]++;
    return scFlashlight(priors, [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)], rng.int(0, 2));
  }
  function okBasic(sc, R) {
    const t = sc.target;
    if (R.pE.d > 10000n || R.post.some((x) => x.d > 400n)) return false;
    if (R.post.some((x) => x.lt(F('0.01')) || x.gt(F('0.99')))) return false;
    if (R.post[t].lt(F('0.05')) || R.post[t].gt(F('0.95'))) return false;
    if (R.post[t].eq(sc.hyps[t].prior)) return false; // posterior ≠ prior (yorum adımı tek cevaplı)
    const top = R.post.slice().sort((a, b) => b.cmp(a));
    if (top[0].eq(top[1])) return false; // en olası hipotez tek olmalı
    return true;
  }

  function basicSteps(sc, R) {
    const { hyps, ev, target: t } = sc;
    const n = hyps.length;
    const ht = hyps[t];
    const leaves = R.joint.map((x) => `= ${pf(x)}`);
    const vTree0 = treeViz(hyps, ev, {});
    const vTreeJ = treeViz(hyps, ev, { leaves, hl: hyps.map((_, j) => j), caption: 'E yolları vurgulu: yaprakta P(F ∩ E)' });
    const vTreeT = treeViz(hyps, ev, { leaves, hl: [t], dimOthers: true, caption: `Vurgulu yol: ${ht.htag} → E` });
    const bars = ppBars(hyps, R.post);
    const topIdx = R.post.reduce((b, x, j) => (x.gt(R.post[b]) ? j : b), 0);
    const priorTop = hyps.reduce((b, h, j) => (h.prior.gt(hyps[b].prior) ? j : b), 0);
    const steps = [];

    steps.push(
      choiceStep(
        {
          prompt: `<b>Soruyu tanı.</b> Soruda hangi olasılık isteniyor? (E: “${ev.name}”, ${ht.htag}: “${ht.name}”)`,
          hint: 'Önce neyin <i>bilindiğine</i> (koşul), sonra neyin <i>sorulduğuna</i> bak: “… olduğuna göre … olasılığı”.',
          explain: `Gözlenen (bilinen) olay E; sorulan ise hipotez ${ht.htag}. İstenen <b>P(${ht.htag} | E)</b>. Verilen P(E | ${ht.htag}) = ${pf(ht.like)} ters yöndedir (P(F|E) ≠ P(E|F)); Bayes formülü bu ikisini birbirine çevirir (H3 s.60–61, H5 s.10–11).`,
        },
        `P(${ht.htag} | E): “${ev.name}” bilindiğine göre “${ht.name}” olasılığı`,
        [
          `P(E | ${ht.htag}): “${ht.name}” bilindiğine göre “${ev.name}” olasılığı`,
          `P(${ht.htag} ∩ E): ikisinin birlikte gerçekleşme olasılığı`,
          `P(E): “${ev.name}” olasılığı`,
        ]
      )
    );

    steps.push(
      numStep({
        prompt: `<b>Ortak olasılıklar.</b> Çarpma kuralıyla her hipotez için P(F<sub>j</sub> ∩ E) = P(E | F<sub>j</sub>)·P(F<sub>j</sub>) değerini hesapla. <span class="muted">(ondalık ya da kesir)</span>`,
        fields: hyps.map((h, j) => ({ label: `P(${h.htag} ∩ E)`, answer: R.joint[j] })),
        hint: 'Ağaçta kök → F<sub>j</sub> → E yolunun kenarlarındaki olasılıkları çarp.',
        explain: hyps.map((h, j) => `P(${h.htag} ∩ E) = ${pf(h.like)} · ${pf(h.prior)} = <b>${pf(R.joint[j])}</b>`).join('<br>') + '<br>(Ağaçta kök → F → E yolunun çarpımı.)',
        vizDuring: [vTree0, bayesTable(hyps, R, 0, t)],
        viz: [vTreeJ, bayesTable(hyps, R, 1, t)],
      })
    );

    steps.push(
      numStep({
        prompt: `<b>Toplam olasılık.</b> ${hyps.map((h) => h.htag).join(', ')} ayrık ve hepsi birlikte tüm olasılığı kapsar; E bunlardan birinin içinden gerçekleşir. P(E) = Σ P(E | F<sub>i</sub>)P(F<sub>i</sub>) nedir? <span class="muted">(ondalık ya da kesir)</span>`,
        fields: [{ label: 'P(E)', answer: R.pE }],
        hint: 'P(E) = Σ<sub>j</sub> P(F<sub>j</sub> ∩ E): bir önceki adımdaki değerleri topla.',
        explain: `P(E) = ${R.joint.map(pf).join(' + ')} = <b>${pf(R.pE)}</b> (law of total probability, H3 s.54–56).`,
        vizDuring: [vTreeJ, bayesTable(hyps, R, 1, t)],
        viz: [vTreeJ, bayesTable(hyps, R, 2, t)],
      })
    );

    const idx = n === 2 ? [t] : hyps.map((_, j) => j);
    steps.push(
      numStep({
        prompt: `<b>Bayes formülü.</b> P(F<sub>j</sub> | E) = P(E | F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i</sub> P(E | F<sub>i</sub>)P(F<sub>i</sub>) = P(F<sub>j</sub> ∩ E) / P(E). ${n === 2 ? `P(${ht.htag} | E)` : 'Tüm P(F<sub>j</sub> | E) değerlerini'} hesapla. <span class="muted">(kesir ya da 4 ondalık)</span>`,
        fields: idx.map((j) => ({ label: `P(${hyps[j].htag} | E)`, answer: R.post[j] })),
        hint: 'Pay: ilgili hipotezin ortak olasılığı. Payda: P(E).',
        explain:
          idx.map((j) => `P(${hyps[j].htag} | E) = ${pf(R.joint[j])} / ${pf(R.pE)} = <b>${fd(R.post[j])}</b>`).join('<br>') +
          (n > 2 ? `<br>Kontrol: posterior'ların toplamı = 1.` : `<br>(Öbür hipotez: 1 − ${R.post[t].html()} = ${ONE.sub(R.post[t]).html()}.)`),
        vizDuring: [vTreeJ, bayesTable(hyps, R, 2, t)],
        viz: [vTreeT, bars, bayesTable(hyps, R, 3, t)],
      })
    );

    steps.push(
      choiceStep(
        {
          prompt: '<b>Karşılaştırma.</b> E gözlendikten sonra hangi hipotez <b>en olasıdır</b>?',
          hint: 'Posterior değerlerini karşılaştır (paydalar aynı, paylara bakmak yeter).',
          explain: `En büyük posterior ${hyps[topIdx].htag}'de: ${fd(R.post[topIdx])}. ` + (topIdx !== priorTop ? `Dikkat: ön olasılıkta en büyük ${hyps[priorTop].htag} idi (${pf(hyps[priorTop].prior)}); kanıt sıralamayı değiştirdi.` : `Ön olasılıkta da en büyük olan buydu (${pf(hyps[priorTop].prior)}).`),
          keepOrder: false,
          viz: [bars, bayesTable(hyps, R, 3, t)],
        },
        hyps[topIdx].name.charAt(0).toUpperCase() + hyps[topIdx].name.slice(1),
        hyps.filter((_, j) => j !== topIdx).map((h) => h.name.charAt(0).toUpperCase() + h.name.slice(1))
      )
    );

    const up = R.post[t].gt(ht.prior);
    steps.push(
      choiceStep(
        {
          prompt: `<b>Yorum.</b> ${ht.htag} için sonsal olasılık P(${ht.htag} | E) = ${fd(R.post[t])}, ön olasılık P(${ht.htag}) = ${pf(ht.prior)}. Kanıt E bu hipotezi nasıl etkiledi?`,
          explain: `${fd(R.post[t])} ${up ? '>' : '<'} ${pf(ht.prior)}: ${up ? `E, ${ht.htag} altında diğer hipotezlerin ortalamasından daha olası olduğu için ${ht.htag}'in olasılığı <b>arttı</b>.` : `E, ${ht.htag} altında diğer hipotezlerin ortalamasından daha az olası olduğu için ${ht.htag}'in olasılığı <b>azaldı</b>.`} (Bayes formülü: kanıt, ön inançları günceller; H5 s.11.)`,
        },
        up ? 'Arttı' : 'Azaldı',
        [up ? 'Azaldı' : 'Arttı', 'Değişmedi']
      )
    );
    return steps;
  }

  const OPT_NOTES_BASIC = { key: 'notes', label: 'Ders notundaki örneği kullan (çoktan seçmeli p=0.5, m=5 · sigorta 6/13 · fener H5 s.19)', type: 'checkbox', default: false };
  const OPT_SCEN_BASIC = {
    key: 'scenario',
    label: 'Senaryo',
    type: 'select',
    default: 'mix',
    choices: [
      { value: 'mix', label: 'Karışık' },
      { value: 'mcq', label: 'Çoktan seçmeli test' },
      { value: 'insurance', label: 'Sigorta' },
      { value: 'factory', label: 'Fabrika (3–4 makine)' },
      { value: 'flashlight', label: 'Fener tipleri' },
    ],
  };

  function genBasic(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    let sc, R;
    if (opts.notes) {
      const key = want && NOTES_BASIC[want] ? want : rng.pick(Object.keys(NOTES_BASIC));
      sc = NOTES_BASIC[key]();
      R = solveBoth(sc.hyps);
    } else {
      for (let tries = 0; tries < 500 && !sc; tries++) {
        const c = randomScenario(want || rng.pick(SCEN_BASIC), rng);
        const r = solveBoth(c.hyps);
        if (!okBasic(c, r)) continue;
        sc = c;
        R = r;
      }
      if (!sc) throw new Error('uygun Bayes problemi bulunamadı');
    }
    const t = sc.target;
    const n = sc.hyps.length;
    const ex = {
      title: sc.title + (opts.notes ? ' (ders notu örneği)' : ''),
      statement: `<p>${sc.intro}</p>${modelHtml(sc)}<p class="note">F<sub>1</sub>, …, F<sub>${n}</sub> ayrık hipotezlerdir ve tüm olasılığı kapsar (toplamları 1).</p><p>${sc.ask} <span class="muted">(kesir ya da 4 ondalık)</span></p>${opts.notes && sc.src ? `<p class="note">Ders notu: ${sc.src}</p>` : ''}`,
      viz: [treeViz(sc.hyps, sc.ev, {}), bayesTable(sc.hyps, R, 0, t)],
      steps: basicSteps(sc, R),
      data: { scenario: sc.key, params: sc.params, priors: sc.hyps.map((h) => h.prior), likes: sc.hyps.map((h) => h.like), joint: R.joint, pE: R.pE, post: R.post, target: t },
      solution: `P(E) = <b>${pf(R.pE)}</b>; ` + R.post.map((x, j) => `P(${sc.hyps[j].htag} | E) = <b>${fd(x)}</b>`).join(', ') + '.',
    };
    return ex;
  }

  PT.registerDrill({
    id: 'bayes-basic',
    topic: '3.4',
    title: 'Bayes formülü · 2–4 hipotez',
    description: 'Ön olasılıklar ve P(E | F<sub>j</sub>) verilir; ters yönü tanı, P(F<sub>j</sub> ∩ E) ve P(E) (toplam olasılık) hesapla, P(F<sub>j</sub> | E) bul, en olası hipotezi seç. Senaryolar: çoktan seçmeli test, sigorta, fabrika, fener tipleri.',
    options: [OPT_NOTES_BASIC, OPT_SCEN_BASIC],
    lib: { solveFormula, solveTable, solveBoth, pf, fd },
    scenario: randomScenario,
    notesScenario: (k) => NOTES_BASIC[k](),
    okBasic,
    generate: genBasic,
  });

  // ====================================================================================================
  // 2) bayes-test (tanı testi)
  // ====================================================================================================
  const PREV = ['0.005', '0.01', '0.02', '0.05', '0.1'];
  const PREV_ALL = ['0.005', '0.01', '0.02', '0.05', '0.1', '0.2', '0.5'];
  const SENS = ['0.8', '0.85', '0.9', '0.92', '0.94', '0.95', '0.96', '0.98', '0.99'];
  const FPR = ['0.01', '0.02', '0.03', '0.05', '0.08', '0.1'];
  // x tam bölünüyorsa N·x (BigInt), değilse null
  function cnt(N, x) {
    const v = BigInt(N) * x.n;
    return v % x.d === 0n ? v / x.d : null;
  }
  function testModel(pi, se, fp, N) {
    pi = F(pi);
    se = F(se);
    fp = F(fp);
    const hyps = [H('kişi hasta', 'Hasta', pi, se), H('kişi sağlıklı', 'Sağlıklı', ONE.sub(pi), fp)];
    hyps.forEach((h, j) => {
      h.tag = j ? 'S' : 'H';
      h.htag = j ? 'S' : 'H';
    });
    const negHyps = hyps.map((h) => Object.assign({}, h, { like: ONE.sub(h.like) }));
    const R = solveBoth(hyps); // hasta|+ (A formül, B tablo)
    const Rn = solveBoth(negHyps); // hasta|−
    // (C) doğal frekans sayımı
    const sick = cnt(N, pi);
    const healthy = sick == null ? null : BigInt(N) - sick;
    const tp = sick == null ? null : cnt(sick, se);
    const fpc = healthy == null ? null : cnt(healthy, fp);
    let counts = null;
    if (tp != null && fpc != null) {
      counts = { N: BigInt(N), sick, healthy, tp, fp: fpc, fn: sick - tp, tn: healthy - fpc, pos: tp + fpc, neg: BigInt(N) - tp - fpc };
      const ppvC = new Frac(counts.tp, counts.pos);
      const npvC = new Frac(counts.fn, counts.neg);
      if (!ppvC.eq(R.post[0]) || !npvC.eq(Rn.post[0]) || !new Frac(counts.pos, counts.N).eq(R.pE)) throw new Error('doğrulama hatası: doğal frekans ≠ formül');
    }
    return { pi, se, fp, N, hyps, negHyps, R, Rn, counts, ppv: R.post[0], pHealthyPos: R.post[1], pDiseaseNeg: Rn.post[0] };
  }
  const ppvAt = (pi, se, fp) => solveBoth([H('h', 'h', pi, se), H('s', 's', ONE.sub(F(pi)), fp)]).post[0];
  const prevLabel = (x) => `${x.mul(100).dec(2)}%`;

  function testSteps(M) {
    const { pi, se, fp, N, hyps, R, Rn, counts: c } = M;
    const ev = { name: 'test pozitif', short: 'Test +', neg: 'Test −' };
    const tbl = (full) => ({
      type: 'matrix',
      caption: `${nf(N)} kişilik doğal frekans tablosu`,
      corner: 'Kişi sayısı',
      rowLabels: ['Hasta', 'Sağlıklı', 'Toplam'],
      colLabels: ['Test +', 'Test −', 'Toplam'],
      cells: full
        ? [[c.tp, c.fn, c.sick], [c.fp, c.tn, c.healthy], [c.pos, c.neg, c.N]].map((r) => r.map(String))
        : [['?', '?', '?'], ['?', '?', '?'], ['?', '?', nf(N)]],
      cls: full ? [['hl', '', ''], ['hl', '', ''], ['sel', '', '']] : undefined,
    });
    const treeNoCount = treeViz(hyps, ev, {});
    const treeCount = treeViz(hyps, ev, { leaves: [`= ${c.tp} kişi`, `= ${c.fp} kişi`], hl: [0, 1], caption: `${nf(N)} kişide ortalama sayılar (yaprak: test +)` });
    const steps = [];

    steps.push(
      choiceStep(
        {
          prompt: '<b>Soruyu tanı.</b> “Testi pozitif çıkan bir kişi gerçekten hasta mı?” sorusu hangi olasılıktır?',
          hint: 'Bilinen olay: test sonucu. Sorulan: hastalık durumu.',
          explain: `Bilinen test sonucu (+); sorulan hastalık. Doğru olasılık P(hasta | test +). Test üreticisinin verdiği ${pc(se)} duyarlılık P(test + | hasta) ters yöndedir ve P(hasta | test +) <b>değildir</b> (H3 s.62–64).`,
        },
        'P(hasta | test +): testi pozitif çıkan kişinin gerçekten hasta olma olasılığı',
        [
          'P(test + | hasta): hasta birinin testinin pozitif çıkma olasılığı (duyarlılık / sensitivity)',
          'P(test + | sağlıklı): sağlıklı birinin testinin pozitif çıkma olasılığı (yanlış pozitif oranı)',
          'P(hasta ∩ test +): hem hasta hem testi pozitif olma olasılığı',
        ]
      )
    );

    steps.push(
      numStep({
        prompt: `<b>Doğal frekans.</b> ${nf(N)} kişilik bir grup düşün (olasılıklar tam sayı kişilere denk gelir). Kaç kişi hasta? Bunların kaçının testi pozitif çıkar (doğru pozitif, TP)? Sağlıklı olanların kaçının testi yanlışlıkla pozitif çıkar (yanlış pozitif, FP)?`,
        fields: [
          { label: 'Hasta kişi sayısı', answer: F(c.sick) },
          { label: 'Hasta ve test + (TP)', answer: F(c.tp) },
          { label: 'Sağlıklı ve test + (FP)', answer: F(c.fp) },
        ],
        hint: `Hasta: ${nf(N)}·prevalans. TP: hastaların duyarlılık kadarı. FP: sağlıklıların yanlış pozitif oranı kadarı.`,
        explain: `Hasta: ${nf(N)} · ${pf(pi)} = <b>${c.sick}</b>; sağlıklı: ${c.healthy}.<br>TP = ${c.sick} · ${pf(se)} = <b>${c.tp}</b>; FP = ${c.healthy} · ${pf(fp)} = <b>${c.fp}</b>.` + (N === 20000 ? `<br><span class="note">Notlardaki sezgi: “ortalama olarak her 200 kişiden 1'i hasta” (H3 s.64). ${nf(N)} kişide bu 100 hasta eder; 10&nbsp;000 alsaydık 0.5%·95% için 47.5 kişi çıkardı.</span>` : ''),
        vizDuring: [treeNoCount, tbl(false)],
        viz: [treeCount, tbl(true)],
      })
    );

    steps.push(
      numStep({
        prompt: '<b>Pozitif sayısı.</b> Toplam kaç kişinin testi pozitif çıkar? Bu, P(test +) olasılığına karşılık gelir; onu da yaz. <span class="muted">(P için kesir ya da 4 ondalık)</span>',
        fields: [
          { label: 'Test + çıkan kişi sayısı', answer: F(c.pos) },
          { label: 'P(test +)', answer: R.pE },
        ],
        hint: 'Pozitifler = TP + FP. P(test +) = pozitif sayısı / toplam kişi.',
        explain: `Pozitifler = TP + FP = ${c.tp} + ${c.fp} = <b>${c.pos}</b>; P(test +) = ${c.pos}/${nf(N)} = <b>${pf(R.pE)}</b>. (Toplam olasılık: ${pf(se)}·${pf(pi)} + ${pf(fp)}·${pf(ONE.sub(pi))} = ${pf(R.pE)}.)`,
        vizDuring: [treeCount, tbl(true)],
        viz: [treeCount, tbl(true)],
      })
    );

    steps.push(
      numStep({
        prompt: '<b>Posterior.</b> Testi pozitif çıkan bir kişinin gerçekten hasta olma olasılığı P(hasta | test +) nedir? <span class="muted">(kesir ya da 4 ondalık)</span>',
        fields: [{ label: 'P(hasta | test +)', answer: M.ppv }],
        hint: 'Pozitif çıkanlar arasında hastaların payı: TP / (TP + FP).',
        explain: `P(hasta | test +) = TP/(TP+FP) = <b>${chain(c.tp, c.pos, M.ppv)}</b>.<br>Bayes formülü ile aynı: ${pf(se)}·${pf(pi)} / (${pf(se)}·${pf(pi)} + ${pf(fp)}·${pf(ONE.sub(pi))}) = ${fd(M.ppv)}.`,
        vizDuring: [treeCount, tbl(true)],
        viz: [treeViz(hyps, ev, { leaves: [`= ${c.tp} kişi`, `= ${c.fp} kişi`], hl: [0], dimOthers: true, caption: 'Vurgulu yol: hasta → test +' }), tbl(true)],
      })
    );

    steps.push(
      numStep({
        prompt: '<b>Negatif sonuç.</b> Kaç kişinin testi negatif çıkar? Testi <b>negatif</b> çıkan bir kişinin yine de hasta olma olasılığı P(hasta | test −) nedir? <span class="muted">(P için kesir ya da 4 ondalık)</span>',
        fields: [
          { label: 'Test − çıkan kişi sayısı', answer: F(c.neg) },
          { label: 'P(hasta | test −)', answer: M.pDiseaseNeg },
        ],
        hint: 'Negatifler arasında hastalar = hasta − TP (yanlış negatifler, FN).',
        explain: `FN = ${c.sick} − ${c.tp} = ${c.fn}; TN = ${c.healthy} − ${c.fp} = ${c.tn}; negatifler = ${c.fn} + ${c.tn} = <b>${c.neg}</b>.<br>P(hasta | test −) = <b>${chain(c.fn, c.neg, M.pDiseaseNeg)}</b>. Negatif sonuç, hastalığı büyük ölçüde dışlar.`,
        viz: [treeCount, tbl(true)],
      })
    );

    const moreTP = c.tp > c.fp;
    steps.push(
      choiceStep(
        {
          prompt: '<b>Neden?</b> Testi pozitif çıkanlar arasında çoğunluk kimlerdir?',
          explain: `TP = ${c.tp}, FP = ${c.fp}: pozitiflerin çoğu ${moreTP ? 'gerçekten hastadır; bu yüzden posterior yüksektir' : 'sağlıklı kişilerdir (yanlış pozitif); hastalık seyrek olduğundan sağlıklıların küçük bir yüzdesi bile hastaların büyük bir yüzdesinden çok kişi eder'}. Bu yüzden P(hasta | test +) = ${fd(M.ppv)}, duyarlılık ${pc(se)} değil (base rate etkisi, H3 s.64).`,
        },
        moreTP ? 'Gerçekten hasta olanlar (TP > FP)' : 'Aslında sağlıklı olanlar (FP > TP)',
        [moreTP ? 'Aslında sağlıklı olanlar (FP > TP)' : 'Gerçekten hasta olanlar (TP > FP)', 'Hasta ve sağlıklı olanlar eşit sayıdadır (TP = FP)']
      )
    );

    // prevalans değişirse
    const alt = PREV_ALL.map(F).filter((p) => !p.eq(pi) && ppvAt(p, se, fp).le(F('0.97')) && ppvAt(p, se, fp).ge(F('0.05')));
    const pi2 = alt[(Number(M.N) + alt.length + Number(c.tp)) % alt.length];
    const ppv2 = ppvAt(pi2, se, fp);
    const allPpv = PREV_ALL.map((p) => ppvAt(p, se, fp));
    const barsAll = (hlIdx) => ({
      type: 'bars',
      labels: PREV_ALL.map((p) => prevLabel(F(p))),
      values: allPpv.map((x) => x.toNumber()),
      highlight: hlIdx,
      decimals: 3,
      yLabel: 'P(hasta | test +)',
      caption: 'Aynı test, farklı prevalans: pozitif testin posterior\'u',
    });
    const iPi = PREV_ALL.findIndex((p) => F(p).eq(pi));
    const iPi2 = PREV_ALL.findIndex((p) => F(p).eq(pi2));
    steps.push(
      numStep({
        prompt: `<b>Prevalans değişirse.</b> Aynı test (duyarlılık ${pc(se)}, yanlış pozitif ${pc(fp)}) prevalansın <b>${pc(pi2)}</b> olduğu bir popülasyonda uygulanıyor. P(hasta | test +) nedir? <span class="muted">(4 ondalık ya da kesir)</span>`,
        fields: [{ label: 'P(hasta | test +)', answer: ppv2 }],
        hint: 'P = se·π / (se·π + fp·(1−π)); yeni π ile.',
        explain: `P(hasta | test +) = ${pf(se)}·${pf(pi2)} / (${pf(se)}·${pf(pi2)} + ${pf(fp)}·${pf(ONE.sub(pi2))}) = <b>${fd(ppv2)}</b>.`,
        vizDuring: barsAll([iPi]),
        viz: barsAll([iPi, iPi2]),
      })
    );

    steps.push(
      choiceStep(
        {
          prompt: '<b>Yorum.</b> Duyarlılık ve yanlış pozitif oranı sabit tutulup prevalans artırılırsa P(hasta | test +) nasıl değişir?',
          explain: 'Prevalans arttıkça hastaların payı büyür: TP artar, FP azalır; böylece pozitifler arasında hasta oranı yükselir. Çubuk grafikte soldan sağa artış görülür. Test aynı, ama sonucun anlamı popülasyona göre değişir (H3 s.62–64; Bayes formülündeki ön olasılık P(F) etkisi).',
          viz: barsAll([iPi, iPi2]),
        },
        'Artar: pozitifler arasında gerçekten hasta olanların payı büyür',
        ['Değişmez: duyarlılık ve yanlış pozitif oranı sabit olduğu için posterior da sabittir', 'Azalır: hasta sayısı arttıkça test daha az güvenilir olur']
      )
    );
    return steps;
  }

  function genTest(rng, opts) {
    opts = opts || {};
    let M;
    if (opts.notes) {
      M = testModel('0.005', '0.95', '0.01', 20000);
      if (!M.counts) throw new Error('notes sayımı tam sayı değil');
    } else {
      for (let tries = 0; tries < 500 && !M; tries++) {
        const m = testModel(rng.pick(PREV), rng.pick(SENS), rng.pick(FPR), 10000);
        if (!m.counts) continue;
        if (m.ppv.lt(F('0.05')) || m.ppv.gt(F('0.95')) || m.ppv.d > 1500n) continue;
        if (m.counts.tp === m.counts.fp) continue;
        if (m.pDiseaseNeg.lt(F('0.001'))) continue;
        M = m;
      }
      if (!M) throw new Error('uygun tanı testi bulunamadı');
    }
    const { pi, se, fp, N } = M;
    return {
      title: 'Bayes · Tanı testi' + (opts.notes ? ' (ders notu örneği)' : ''),
      statement: `<p>Bir hastalık için laboratuvar kan testi: hasta kişilerin <b>${pc(se)}</b>'inde pozitif sonuç verir (duyarlılık / sensitivity); sağlıklı kişilerin <b>${pc(fp)}</b>'inde ise yanlışlıkla pozitif sonuç verir (yanlış pozitif / false positive). Nüfusun <b>${pc(pi)}</b>'i gerçekten hasta (prevalans).</p>
        <div class="model">P(test + | hasta) = ${pf(se)}<br>P(test + | sağlıklı) = ${pf(fp)}<br>P(hasta) = ${pf(pi)}</div>
        <p>Rastgele seçilen bir kişinin testi <b>pozitif</b> çıktı. Bu kişinin gerçekten hasta olma olasılığı nedir? <span class="muted">(kesir ya da 4 ondalık)</span></p>${opts.notes ? '<p class="note">Ders notu: H3 s.62–64 (%95 / %1 / %0.5 → 95/294 ≈ 0.3231; “ortalama olarak 200 kişi” sezgisi).</p>' : ''}`,
      viz: [treeViz(M.hyps, { short: 'Test +', neg: 'Test −' }, {}), { type: 'html', html: '<div class="note">Doğal frekanslar sonraki adımlarda dolacak.</div>' }],
      steps: testSteps(M),
      data: {
        N,
        pi,
        se,
        fp,
        counts: M.counts,
        pPos: M.R.pE,
        ppv: M.ppv,
        pDiseaseNeg: M.pDiseaseNeg,
        joint: M.R.joint,
      },
      solution: `P(hasta | test +) = <b>${chain(M.counts.tp, M.counts.pos, M.ppv)}</b>; P(hasta | test −) = <b>${chain(M.counts.fn, M.counts.neg, M.pDiseaseNeg)}</b>.`,
    };
  }

  PT.registerDrill({
    id: 'bayes-test',
    topic: '3.4',
    title: 'Bayes · Tanı testi (duyarlılık, yanlış pozitif, prevalans)',
    description: 'Duyarlılık, yanlış pozitif oranı ve prevalanstan P(hasta | +) ve P(hasta | −) hesapla; doğal frekansla (10&nbsp;000 kişide say) kontrol et; prevalans değişince posterior\'un nasıl değiştiğini gör.',
    options: [{ key: 'notes', label: 'Ders notundaki örneği kullan (%95 / %1 / %0.5 → 95/294)', type: 'checkbox', default: false }],
    lib: { solveFormula, solveTable, solveBoth, pf, fd, ppvAt },
    testModel,
    generate: genTest,
  });

  // ====================================================================================================
  // 3) odds-update
  // ====================================================================================================
  // hyps = [H, Hᶜ] (like = P(E|·)); P = P(H)
  function oddsSolve(hyps, P) {
    const odds0 = P.div(ONE.sub(P));
    const LR = hyps[0].like.div(hyps[1].like);
    const odds1 = odds0.mul(LR);
    const postA = odds1.div(ONE.add(odds1)); // (C) odds yolu
    const f = solveFormula(hyps); // (A) Bayes formülü
    const tb = solveTable(hyps); // (B) ortak dağılım tablosu
    if (!(postA.eq(f.post[0]) && postA.eq(tb.post[0]) && f.pE.eq(tb.pE))) throw new Error('doğrulama hatası: odds ≠ Bayes ≠ tablo');
    return { odds0, LR, odds1, post: postA, pE: f.pE, joint: f.joint, hyps, P };
  }
  const NM_H = { H: 'H', Hc: 'H<sup>c</sup>', E: 'E' };
  function binHyps(P, pEH, pEHc, nm, names, shorts) {
    P = F(P);
    const hyps = [H(names[0], shorts[0], P, pEH), H(names[1], shorts[1], ONE.sub(P), pEHc)];
    hyps[0].tag = nm.H;
    hyps[1].tag = 'Hᶜ';
    hyps[0].htag = nm.H;
    hyps[1].htag = nm.Hc;
    return hyps;
  }
  function scInspector(P, q) {
    P = F(P);
    q = F(q);
    return {
      key: 'inspector',
      title: 'Odds · Müfettiş ve yeni kanıt',
      P,
      nm: NM_H,
      hyps: binHyps(P, 1, q, NM_H, ['şüpheli suçlu', 'şüpheli suçsuz'], ['Suçlu', 'Suçsuz']),
      ev: { name: 'şüphelide de suçlunun özelliği var', short: 'Özellik var', neg: 'Özellik yok' },
      intro: `Bir soruşturmada müfettiş şüphelinin suçlu olduğundan <b>${pc(P)}</b> emin (H = şüpheli suçlu). Sonra suçlunun belirli bir özelliğe (solaklık, kel olmak, kahverengi saç gibi) sahip olduğunu gösteren yeni bir kanıt bulunuyor. Suçlu bu özelliğe <b>kesinlikle</b> sahip, nüfusun <b>${pc(q)}</b>'i ise bu özelliğe sahip (suçsuz biri için P(E | H<sup>c</sup>) = ${pf(q)}). Şüphelinin de bu özelliğe sahip olduğu anlaşıldı (E).`,
      ask: 'Müfettiş şimdi şüphelinin suçlu olduğundan ne kadar emin olmalı, yani P(H | E) nedir?',
      src: 'H4 s.36–37',
      kind: 'binary',
      params: { P, q },
    };
  }
  function scDoctor(P, f) {
    P = F(P);
    f = F(f);
    return {
      key: 'doctor',
      title: 'Odds · Doktor ve diyabet',
      P,
      nm: NM_H,
      hyps: binHyps(P, 1, f, NM_H, ['Jones hasta', 'Jones sağlıklı'], ['Hasta', 'Sağlıklı']),
      ev: { name: 'A testi pozitif', short: 'Test +', neg: 'Test −' },
      intro: `Bir doktor, hastası Jones'un hastalığa sahip olduğundan başlangıçta <b>${pc(P)}</b> emin (H = Jones hasta). Hastalıklı kişide her zaman pozitif çıkan A testi Jones'ta <b>pozitif</b> çıktı (E). Ancak Jones <b>diyabetik</b>; diyabetik olup hasta olmayan kişilerde A testi <b>${pc(f)}</b> oranında pozitif verir: P(E | H<sup>c</sup>) = ${pf(f)}. Doktorun kuralı: en az <b>%80</b> emin ise ameliyat önerir, değilse ek test ister.`,
      ask: 'P(H | E) nedir ve doktor ne önermelidir?',
      src: 'H4 s.33–35',
      kind: 'binary',
      threshold: F('0.8'),
      params: { P, f },
    };
  }
  function scTwins(r) {
    r = F(r);
    const x = r.mul(2).sub(1);
    const nm = { H: 'I', Hc: 'I<sup>c</sup>', E: 'SS' };
    return {
      key: 'twins',
      title: 'Odds · İkizler (özdeş oranı)',
      P: x,
      r,
      nm,
      hyps: binHyps(x, 1, F(1).div(2), nm, ['ikizler özdeş', 'ikizler kardeş (fraternal)'], ['Özdeş', 'Kardeş']),
      ev: { name: 'ikizler aynı cinsiyette', short: 'Aynı cins.', neg: 'Farklı cins.' },
      intro: `İkizler <b>özdeş</b> (I, monozygotic) ya da <b>kardeş</b> (fraternal) olabilir. Özdeş ikizler <b>her zaman</b> aynı cinsiyettedir; kardeş ikizlerin aynı cinsiyette olma olasılığı <b>1/2</b>dir. Hastane kayıtlarında ikiz doğumların yaklaşık <b>${pc(r)}</b>'i aynı cinsiyette (SS) çıkıyor; özdeş olup olmadıkları bilinmiyor.`,
      ask: `(a) İkiz çiftlerin ne kadarı özdeştir, yani P(I)? (b) Aynı cinsiyetli bir çift gözlendiğinde bu çiftin özdeş olma olasılığı P(I | SS) nedir?`,
      src: 'H4 s.38–39 (notlarda %64 → %28)',
      kind: 'twins',
      params: { r, x },
    };
  }
  const NOTES_ODDS = {
    inspector: () => scInspector('0.6', '0.2'),
    doctor: () => scDoctor('0.6', '0.3'),
    twins: () => scTwins('0.64'),
  };
  function randomOdds(key, rng) {
    if (key === 'inspector') return scInspector(rng.pick(['0.3', '0.4', '0.5', '0.6', '0.7']), rng.pick(['0.1', '0.2', '0.25', '0.3', '0.4', '0.5']));
    if (key === 'doctor') return scDoctor(rng.pick(['0.3', '0.4', '0.5', '0.6', '0.7']), rng.pick(['0.1', '0.2', '0.25', '0.3', '0.4', '0.5']));
    return scTwins(F(rng.int(26, 47)).mul(2).div(100)); // r = 0.52 … 0.94
  }
  function okOdds(sc, R) {
    if (R.post.lt(F('0.05')) || R.post.gt(F('0.95')) || R.post.d > 200n) return false;
    if (R.post.eq(sc.P)) return false;
    if (sc.threshold && R.post.eq(sc.threshold)) return false;
    if (sc.key === 'twins' && (sc.P.lt(F('0.04')) || sc.P.gt(F('0.9')))) return false;
    return true;
  }
  function oddsTable(R, stage, sc) {
    const nm = sc.nm;
    const q = (c, v) => (c ? v : '?');
    return {
      type: 'matrix',
      caption: 'Odds ile güncelleme',
      corner: '',
      rowLabels: ['Ön (prior)', 'Kanıt', 'Sonsal (posterior)'],
      colLabels: [`Odds O(${nm.H})`, `Olasılık P(${nm.H})`],
      cells: [
        [q(stage >= 1, fd(R.odds0)), pf(sc.P)],
        [q(stage >= 2, `× ${fd(R.LR)}`), '—'],
        [q(stage >= 3, fd(R.odds1)), q(stage >= 4, fd(R.post))],
      ],
      cls: [['', ''], [stage >= 2 ? 'sel' : '', 'dim'], [stage >= 3 ? 'hl' : '', stage >= 4 ? 'hl' : '']],
    };
  }
  // ortak 4 adım: ön odds → likelihood ratio → sonsal odds → olasılık
  function chainSteps(sc, R, vizAfter) {
    const nm = sc.nm;
    const P = sc.P;
    const t = (s) => oddsTable(R, s, sc);
    const pEH = sc.hyps[0].like;
    const pEHc = sc.hyps[1].like;
    return [
      numStep({
        prompt: `<b>Ön odds.</b> Odds tanımı: O(${nm.H}) = P(${nm.H}) / (1 − P(${nm.H})) = P(${nm.H}) / P(${nm.Hc}). P(${nm.H}) = ${pf(P)} iken ön odds O(${nm.H}) nedir? <span class="muted">(kesir ya da 4 ondalık)</span>`,
        fields: [{ label: `O(${nm.H})`, answer: R.odds0 }],
        hint: `P(${nm.Hc}) = 1 − P(${nm.H}) = ${pf(ONE.sub(P))}.`,
        explain: `O(${nm.H}) = ${pf(P)} / ${pf(ONE.sub(P))} = <b>${fd(R.odds0)}</b>. (Olasılık → odds; tersi: P = O/(1+O).) H5 s.1–2.`,
        vizDuring: t(0),
        viz: t(1),
      }),
      numStep({
        prompt: `<b>Kanıtın gücü.</b> Likelihood ratio L = P(${nm.E} | ${nm.H}) / P(${nm.E} | ${nm.Hc}) nedir? (P(${nm.E} | ${nm.H}) = ${pf(pEH)}, P(${nm.E} | ${nm.Hc}) = ${pf(pEHc)}) <span class="muted">(kesir ya da 4 ondalık)</span>`,
        fields: [{ label: 'L', answer: R.LR }],
        hint: 'İki koşullu olasılığın oranı: payda H<sup>c</sup> altındaki olasılık.',
        explain: `L = ${pf(pEH)} / ${pf(pEHc)} = <b>${fd(R.LR)}</b>. L ${R.LR.gt(1) ? '> 1: kanıt H lehine' : '< 1: kanıt H aleyhine'} (H5 s.3).`,
        vizDuring: t(1),
        viz: t(2),
      }),
      numStep({
        prompt: `<b>Odds güncellemesi.</b> Yeni odds = eski odds × L, yani O(${nm.H} | ${nm.E}) = O(${nm.H})·P(${nm.E} | ${nm.H}) / P(${nm.E} | ${nm.Hc}). Sonsal odds nedir? <span class="muted">(kesir ya da 4 ondalık)</span>`,
        fields: [{ label: `O(${nm.H} | ${nm.E})`, answer: R.odds1 }],
        hint: 'Önceki iki adımın sonucunu çarp.',
        explain: `O(${nm.H} | ${nm.E}) = ${R.odds0.html()} × ${R.LR.html()} = <b>${fd(R.odds1)}</b> (Ross Eq. 3.3; notlarda görsel, standart yazımla yazıldı).`,
        vizDuring: t(2),
        viz: t(3),
      }),
      numStep({
        prompt: `<b>Odds → olasılık.</b> P(${nm.H} | ${nm.E}) = O / (1 + O) nedir? <span class="muted">(kesir ya da 4 ondalık)</span>`,
        fields: [{ label: `P(${nm.H} | ${nm.E})`, answer: R.post }],
        hint: 'O = a/b ise P = a/(a+b).',
        explain: `P(${nm.H} | ${nm.E}) = ${R.odds1.html()} / (1 + ${R.odds1.html()}) = <b>${fd(R.post)}</b>.`,
        vizDuring: t(3),
        viz: [t(4), vizAfter],
      }),
    ];
  }
  function bayesCheckStep(sc, R, vizAfter) {
    const nm = sc.nm;
    return numStep({
      prompt: `<b>İkinci yoldan doğrula (Bayes formülü).</b> P(${nm.H} ∩ ${nm.E}) = P(${nm.E} | ${nm.H})P(${nm.H}) ve P(${nm.E}) = P(${nm.E} | ${nm.H})P(${nm.H}) + P(${nm.E} | ${nm.Hc})P(${nm.Hc}) değerlerini hesapla; P(${nm.H} | ${nm.E}) = P(${nm.H} ∩ ${nm.E}) / P(${nm.E}) odds yolundaki sonuçla aynı çıkmalı. <span class="muted">(ondalık ya da kesir)</span>`,
      fields: [
        { label: `P(${nm.H} ∩ ${nm.E})`, answer: R.joint[0] },
        { label: `P(${nm.E})`, answer: R.pE },
      ],
      hint: 'P(E) = P(H ∩ E) + P(H<sup>c</sup> ∩ E).',
      explain: `P(${nm.H} ∩ ${nm.E}) = ${pf(sc.hyps[0].like)}·${pf(sc.P)} = <b>${pf(R.joint[0])}</b>; P(${nm.H}<sup>c</sup> ∩ ${nm.E}) = ${pf(R.joint[1])}; P(${nm.E}) = <b>${pf(R.pE)}</b>.<br>P(${nm.H} | ${nm.E}) = ${pf(R.joint[0])} / ${pf(R.pE)} = ${fd(R.joint[0].div(R.pE))} — odds yolundaki ${fd(R.post)} ile <b>aynı</b> (iki yol da doğru).`,
      viz: vizAfter,
    });
  }

  function oddsSteps(sc, R) {
    const nm = sc.nm;
    const vTree = treeViz(sc.hyps, sc.ev, { leaves: R.joint.map((x) => `= ${pf(x)}`), hl: [0], dimOthers: true, caption: 'Vurgulu yol: H → E' });
    const bars = ppBars(sc.hyps, [R.post, ONE.sub(R.post)], 'Ön ve sonsal olasılıklar (H ve H^c)');
    const after = [vTree, bars];
    const steps = [];
    if (sc.kind === 'binary') {
      steps.push(
        choiceStep(
          {
            prompt: `<b>Ön düşünce.</b> P(${nm.E} | ${nm.H}) = 1 olduğuna göre kanıt gözlendiğinde P(${nm.H} | ${nm.E}) = 1 olur mu?`,
            hint: `P(${nm.H} | ${nm.E}) ile P(${nm.E} | ${nm.H}) aynı şey değildir; ${nm.Hc} altında ${nm.E} gözlenebilir mi?`,
            explain: `Hayır. P(${nm.E} | ${nm.H}) = 1 olsa bile P(${nm.E} | ${nm.Hc}) = ${pf(sc.hyps[1].like)} > 0 olduğundan ${nm.E}, ${nm.Hc} altında da gözlenebilir. Doğru değer P(${nm.H} | ${nm.E}) = ${fd(R.post)} < 1 (P(F|E) ≠ P(E|F), H3 s.60–61).`,
          },
          `Hayır: ${nm.Hc} altında da ${nm.E} gözlenebildiği için P(${nm.H} | ${nm.E}) < 1`,
          [`Evet: kanıt ${nm.H} altında kesin olduğundan ${nm.H} de kesindir`, `Evet: P(${nm.H} | ${nm.E}) = P(${nm.E} | ${nm.H}) her zaman geçerlidir`]
        )
      );
    } else {
      steps.push(
        choiceStep(
          {
            prompt: 'İkizler (a): P(SS) toplam olasılık kuralıyla nasıl yazılır? (I: özdeş)',
            hint: 'İkizler ya özdeştir ya kardeş: I ve I<sup>c</sup> bir ayrışım oluşturur.',
            explain: 'P(SS) = P(SS | I)P(I) + P(SS | I<sup>c</sup>)P(I<sup>c</sup>): koşullu olasılıklar, koşul olaylarının olasılıklarıyla ağırlıklandırılır (H3 s.54–55, H4 s.39).',
          },
          'P(SS) = P(SS | I)P(I) + P(SS | I<sup>c</sup>)(1 − P(I))',
          ['P(SS) = P(SS | I) + P(SS | I<sup>c</sup>)', 'P(SS) = P(I | SS)P(I) + P(I<sup>c</sup> | SS)P(I<sup>c</sup>)', 'P(SS) = P(I) + P(I<sup>c</sup>)']
        )
      );
      steps.push(
        numStep({
          prompt: 'Özdeş ikizler her zaman aynı cinsiyette, kardeş ikizler 1/2 olasılıkla aynı cinsiyette. P(SS | I) ve P(SS | I<sup>c</sup>) kaçtır?',
          fields: [
            { label: 'P(SS | I)', answer: ONE },
            { label: 'P(SS | I<sup>c</sup>)', answer: F(1).div(2) },
          ],
          explain: 'Özdeş: P(SS | I) = <b>1</b>. Kardeş: P(SS | I<sup>c</sup>) = <b>1/2</b>.',
        })
      );
      steps.push(
        numStep({
          prompt: `Kayıtlarda P(SS) = ${pf(sc.r)}. Toplam olasılık denklemini x = P(I) için çöz: ${pf(sc.r)} = 1·x + (1/2)(1 − x). Özdeş ikiz oranı x = P(I) nedir? <span class="muted">(kesir ya da 4 ondalık)</span>`,
          fields: [{ label: 'P(I)', answer: sc.P }],
          hint: 'r = x + (1 − x)/2 = (1 + x)/2 ⇒ x = 2r − 1.',
          explain: `r = x + (1 − x)/2 ⇒ x = 2r − 1 = 2·${pf(sc.r)} − 1 = <b>${pf(sc.P)}</b>. Doğrulama: ${pf(sc.P)} + (1 − ${pf(sc.P)})/2 = ${pf(R.pE)} = r ✓.`,
          vizDuring: oddsTable(R, 0, sc),
          viz: oddsTable(R, 0, sc),
        })
      );
    }
    chainSteps(sc, R, bars).forEach((s) => steps.push(s));
    steps.push(bayesCheckStep(sc, R, after));
    if (sc.key === 'doctor') {
      const surgery = R.post.ge(sc.threshold);
      steps.push(
        choiceStep(
          {
            prompt: `<b>Karar.</b> Doktorun kuralı: P(H | E) ≥ 0.8 ise ameliyat, değilse ek test. P(H | E) = ${fd(R.post)} için doktor ne önermeli?`,
            explain: `${fd(R.post)} ${surgery ? '≥' : '<'} 0.8 ⇒ ${surgery ? 'doktor <b>ameliyat</b> önerir' : 'doktor <b>ek test</b> ister'}. (Notlardaki örnekte 5/6 ≈ 0.833 ≥ 0.8 ⇒ ameliyat; H4 s.35.)`,
            viz: after,
          },
          surgery ? 'Ameliyat öner (P(H | E) ≥ 0.8)' : 'Ek test iste (P(H | E) < 0.8)',
          [surgery ? 'Ek test iste (P(H | E) < 0.8)' : 'Ameliyat öner (P(H | E) ≥ 0.8)']
        )
      );
    } else if (sc.key === 'inspector') {
      steps.push(
        choiceStep(
          {
            prompt: `<b>Yorum.</b> Kanıt (özellik) odds'u nasıl değiştirdi?`,
            explain: `Odds ${fd(R.odds0)}'den ${fd(R.odds1)}'e, yani L = ${fd(R.LR)} katına çıktı (L > 1: kanıt suçlu altında daha olası). Olasılık ${pf(sc.P)} → ${fd(R.post)}. Güncelleme <b>çarpımsaldır</b>, olasılığa doğrudan uygulanmaz (H5 s.3).`,
            viz: after,
          },
          `Odds ${fd(R.LR)} ile çarpıldı (çarpımsal güncelleme); olasılık arttı`,
          [`Odds'a ${fd(R.LR)} eklendi (toplamsal güncelleme)`, `P(H) doğrudan ${fd(R.LR)} ile çarpıldı`, 'Odds değişmedi, yalnızca olasılık değişti']
        )
      );
    } else {
      steps.push(
        choiceStep(
          {
            prompt: '<b>Yorum.</b> Aynı cinsiyetli bir çift gözlemek özdeş olma olasılığını nasıl etkiler?',
            explain: `L = P(SS | I)/P(SS | I<sup>c</sup>) = 1/(1/2) = 2 > 1: aynı cinsiyet gözlemi I lehine. P(I) = ${pf(sc.P)} → P(I | SS) = ${fd(R.post)} (odds ×2). Bayes ile: P(I | SS) = P(I)·1/P(SS) = ${pf(sc.P)}/${pf(sc.r)} = ${fd(R.post)} ✓ (H4 s.39).`,
            viz: after,
          },
          'P(I | SS) > P(I): L = 2 > 1 olduğundan arttı',
          ['P(I | SS) = P(I): cinsiyet özdeşlik hakkında bilgi vermez', 'P(I | SS) < P(I): azaldı']
        )
      );
    }
    return steps;
  }

  const OPT_NOTES_ODDS = { key: 'notes', label: 'Ders notundaki örneği kullan (müfettiş 15/17 · doktor 5/6 · ikizler 0.28)', type: 'checkbox', default: false };
  const OPT_SCEN_ODDS = {
    key: 'scenario',
    label: 'Senaryo',
    type: 'select',
    default: 'mix',
    choices: [
      { value: 'mix', label: 'Karışık' },
      { value: 'inspector', label: 'Müfettiş' },
      { value: 'doctor', label: 'Doktor–diyabet' },
      { value: 'twins', label: 'İkizler' },
    ],
  };

  function genOdds(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    let sc, R;
    if (opts.notes) {
      sc = NOTES_ODDS[want || rng.pick(Object.keys(NOTES_ODDS))]();
      R = oddsSolve(sc.hyps, sc.P);
    } else {
      for (let tries = 0; tries < 500 && !sc; tries++) {
        const c = randomOdds(want || rng.pick(['inspector', 'doctor', 'twins']), rng);
        const r = oddsSolve(c.hyps, c.P);
        if (!okOdds(c, r)) continue;
        sc = c;
        R = r;
      }
      if (!sc) throw new Error('uygun odds problemi bulunamadı');
    }
    const nm = sc.nm;
    const formulas = `<div class="model">O(${nm.H}) = P(${nm.H}) / (1 − P(${nm.H}))&nbsp;&nbsp;(olasılık → odds)<br>P(${nm.H}) = O / (1 + O)&nbsp;&nbsp;(odds → olasılık)<br>O(${nm.H} | ${nm.E}) = O(${nm.H}) · P(${nm.E} | ${nm.H}) / P(${nm.E} | ${nm.H}<sup>c</sup>)</div>`;
    return {
      title: sc.title + (opts.notes ? ' (ders notu örneği)' : ''),
      statement: `<p>${sc.intro}</p>${formulas}<p>${sc.ask} <span class="muted">(kesir ya da 4 ondalık)</span></p>${opts.notes ? `<p class="note">Ders notu: ${sc.src}; odds için H5 s.1–3.</p>` : ''}`,
      viz: [treeViz(sc.hyps, sc.ev, {}), oddsTable(R, 0, sc)],
      steps: oddsSteps(sc, R),
      data: { scenario: sc.key, params: sc.params, P: sc.P, odds0: R.odds0, LR: R.LR, odds1: R.odds1, post: R.post, pE: R.pE, joint: R.joint, threshold: sc.threshold || null, surgery: sc.threshold ? R.post.ge(sc.threshold) : null },
      solution: `O(${nm.H}) = ${fd(R.odds0)}, L = ${fd(R.LR)}, O(${nm.H} | ${nm.E}) = ${fd(R.odds1)} ⇒ P(${nm.H} | ${nm.E}) = <b>${fd(R.post)}</b>` + (sc.key === 'twins' ? `; özdeş oranı P(I) = <b>${pf(sc.P)}</b>.` : sc.threshold ? (R.post.ge(sc.threshold) ? ' ⇒ ameliyat.' : ' ⇒ ek test.') : '.'),
    };
  }

  PT.registerDrill({
    id: 'odds-update',
    topic: '3.5',
    title: 'Odds ve kanıtla güncelleme',
    description: 'O(H) = P(H)/(1−P(H)): olasılık ↔ odds dönüşümü, yeni odds = eski odds × P(E|H)/P(E|H<sup>c</sup>); sonucu Bayes formülü ve ortak tabloyla doğrula. Senaryolar: müfettiş, doktor–diyabet, ikizler.',
    options: [OPT_NOTES_ODDS, OPT_SCEN_ODDS],
    lib: { solveFormula, solveTable, solveBoth, pf, fd },
    oddsSolve,
    scenario: randomOdds,
    notesScenario: (k) => NOTES_ODDS[k](),
    generate: genOdds,
  });
})();
