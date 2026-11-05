/* Bölüm 1 · Sayma (temel) — üç problem üretici
   ─────────────────────────────────────────────────────────────────────────────────────────────
   1) 'counting-principle'  (konu 1.2, H1 s.29–48; H2 s.15–23)  Genelleştirilmiş temel sayma prensibi
        kinds: plate (k harf + m rakam, tekrarlı/tekrarsız) · menu (Halloween: tam 1 / "seçmeme" n+1 / her öğe dahil-hariç 2^n /
        "en fazla j tane" ΣC(n,i)) · evenodd (çift/tek k basamaklı sayı, ilk basamak ≠ 0, tekrarsız; durumlara ayır) ·
        func (f:{1..n}→{0..m−1}, m^n) · subsets (her öğe dahil/hariç; boş küme / zorunlu öğe) · stages (çok aşamalı seçim: yollar, komite).
        notes (10): çift zar 36 · anne-çocuk 30 · alt komite 120 · plaka 175,760,000 · plaka tekrarsız 78,624,000 ·
                    çift 4 basamaklı {0,1,2,5,6,9} → 156 · Halloween 180 / 300 / 10,240 / 2,580.
   2) 'permutations'  (konu 1.3, H1 s.49–64)  n! · P(n,k) = n!/(n−k)! · tekrarlı harf dizilişi n!/(n1!…nr!) ·
        grup içi sıralama (6!·4!) · gruplar bir arada duran raf (r!·∏gi!) · dairesel (n−1)!.
        kinds: order · rank · kperm · word · together · circular.
        notes (7): 9! = 362,880 · 10! ve 6!4! = 17,280 · kitap rafı 6912 · P(4,2) = 12 · PEPPER 60 · satranç 12,600 · bridge 6.
   3) 'combinations'  (konu 1.4, H1 s.65–76)  C(n,k) = n!/(k!(n−k)!) · iki kişi birlikte / birlikte değil · küs iki kişi ·
        cinsiyete göre dağılım C(a,i)C(b,k−i) ve "en az bir kadın" (tümleyen) · Pascal özdeşlikleri ("C(13,5)+2C(13,6)+C(13,7)=C(n,r)") ·
        (px+qy)^n açılımında terim katsayısı.
        kinds: committee · pair · feud · gender · identity · binomial.
        notes (3): 20'den 3 kişilik komite 1140 · 5K 7E, 2K3E komite 350 ve küs 2 erkek → 300 · n=15, r=7.
   Etiketler: notlarda görsel olan formüller standart (Ross) yazımla yazıldı; binom açılımı örnek sayıları (notlarda yok).

   Kalite kapıları: rejection sampling (400 deneme) · sayılar küçük/okunaklı · her cevap KAPALI FORMÜL ve ENUMERASYON (DFS / enumSubsets /
   enumPerms / bit maskesi / polinom çarpımı) ile iki yoldan hesaplanır, uyuşmazsa Error('çapraz doğrulama…') fırlatılır (hata = bug) ·
   Math.random yok, yalnızca verilen rng · olasılık yok, bağımsızlık kavramı yok (yalnızca sayma).
   Test için dışarı açılanlar: PT.drills[id].NOTES (liste: {id, answer, build}), PT.drills[id].kinds,
   generate(rng, {notes:true, noteIndex:i}) i-inci notlar örneğini üretir; her egzersizde ex.data = {drill, kind, params, answer(string)} ve
   sonuç adımında step.result === true. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const K = PT.comb;
  const S = (t) => `<sub>${t}</sub>`;
  const U = (t) => `<sup>${t}</sup>`;
  const fmt = (x) => K.fmt(x);
  const bi = (x) => (typeof x === 'bigint' ? x : BigInt(x));
  const prod = (a) => a.reduce((x, y) => x * bi(y), 1n);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const rangeN = (n) => Array.from({ length: n }, (_, i) => i);
  const BIGNOTE = '<span class="muted">(Binlik ayracı olmadan ya da 362,880 gibi yazabilirsin.)</span>';
  const ref = (s) => ` <span class="note">(Ders notu: ${s})</span>`;
  const NOTE_NO = ' <span class="note">(notlarda yok)</span>';
  const times = ' · ';

  function must(a, b, what) {
    if (bi(a) !== bi(b)) throw new Error(`çapraz doğrulama başarısız: ${what}: ${a} ≠ ${b}`);
  }

  // ---------------------------------------------------------------- step helpers
  function num(o) {
    const fields = o.fields.map((f) => ({ label: f.label, answer: F(f.answer) }));
    const bigAns = fields.some((f) => f.answer.abs().gt(999));
    const st = { kind: 'number', prompt: o.prompt + (bigAns ? ' ' + BIGNOTE : ''), fields, hint: o.hint, explain: o.explain };
    if (o.viz) st.viz = o.viz;
    if (o.vizDuring) st.vizDuring = o.vizDuring;
    if (o.result) st.result = true;
    return st;
  }
  // right/wrong: {h: html, v?: BigInt|number}; wrong options whose value equals the right one are dropped
  function pick(o) {
    const seen = new Set([o.right.h]);
    const options = [{ html: o.right.h, correct: true }];
    for (const w of o.wrong) {
      if (seen.has(w.h)) continue;
      if (w.v !== undefined && o.right.v !== undefined && bi(w.v) === bi(o.right.v)) continue;
      seen.add(w.h);
      options.push({ html: w.h, correct: false });
    }
    if (options.length < 3) throw new Error('seçenek sayısı yetersiz: ' + o.prompt);
    const st = { kind: 'choice', prompt: o.prompt, options, hint: o.hint, explain: o.explain };
    if (o.viz) st.viz = o.viz;
    if (o.vizDuring) st.vizDuring = o.vizDuring;
    return st;
  }
  const slotsViz = (labels, counts, shown, cap) => ({
    type: 'matrix',
    caption: cap,
    corner: '',
    rowLabels: ['seçenek'],
    colLabels: labels,
    cells: [counts.map((c, i) => (i < shown ? String(c) : '?'))],
    cls: [counts.map((c, i) => (i < shown ? 'hl' : ''))],
  });
  const model = (h) => ({ type: 'html', html: `<div class="model">${h}</div>` });
  const Csym = (n, k) => `C(${n}, ${k})`;

  // ---------------------------------------------------------------- enumeration helpers (independent of closed forms)
  // number of length-len sequences over N symbols (with / without repetition) by DFS
  function seqCount(N, len, rep) {
    let c = 0;
    const used = Array(N).fill(false);
    (function rec(d) {
      if (d === len) { c++; return; }
      for (let i = 0; i < N; i++) {
        if (!rep && used[i]) continue;
        used[i] = true; rec(d + 1); used[i] = false;
      }
    })(0);
    return BigInt(c);
  }
  // number of distinct arrangements of a multiset given by counts[] (DFS over distinct sequences)
  function multisetLeaves(counts) {
    const n = sum(counts);
    const c = counts.slice();
    let leaves = 0;
    (function rec(d) {
      if (d === n) { leaves++; return; }
      for (let i = 0; i < c.length; i++) {
        if (c[i] === 0) continue;
        c[i]--; rec(d + 1); c[i]++;
      }
    })(0);
    return BigInt(leaves);
  }
  function subsetCount(n, size) {
    let c = 0;
    K.enumSubsets(n, size, () => c++);
    return BigInt(c);
  }

  // =====================================================================================================
  //  DRILL 1 · counting-principle
  // =====================================================================================================

  // ---- plate
  function buildPlate(p) {
    const { k, m, rep } = p;
    const Lc = rangeN(k).map((i) => (rep ? 26 : 26 - i));
    const Dc = rangeN(m).map((i) => (rep ? 10 : 10 - i));
    const Ln = prod(Lc), Dn = prod(Dc), total = Ln * Dn;
    // second method: DFS enumeration of each part, closed forms P(n,k)/n^k for the whole
    must(Ln, seqCount(26, k, rep), 'plaka harf kısmı');
    must(Dn, seqCount(10, m, rep), 'plaka rakam kısmı');
    must(total, rep ? K.pow(26, k) * K.pow(10, m) : K.P(26, k) * K.P(10, m), 'plaka toplam');
    const other = rep ? K.P(26, k) * K.P(10, m) : K.pow(26, k) * K.pow(10, m);
    const labels = rangeN(k).map((i) => `H${i + 1}`).concat(rangeN(m).map((i) => `R${i + 1}`));
    const counts = Lc.concat(Dc);
    const cap = 'Konum başına seçenek sayısı (H = harf, R = rakam)';
    const expr = counts.join(times);
    const steps = [
      pick({
        prompt: 'Plakanın konumları sırayla doldurulur. Konumlardaki seçenek sayıları nasıl birleştirilir?',
        right: { h: '<b>Çarpılır</b>: ilk konum n<sub>1</sub> yolla, onu izleyen her konum n<sub>2</sub> yolla, … (genelleştirilmiş temel prensip)' },
        wrong: [
          { h: 'Toplanır: n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub>' },
          { h: `Harf sayısı ile rakam sayısı çarpılır: 26 · 10 = 260` },
          { h: `Konum sayısının faktöriyeli alınır: ${k + m}!` },
        ],
        hint: 'Her konumun seçenek sayısı, önceki konumlarda ne seçildiğine bağlı olarak (ama sayısı) belli: ardışık aşamalar.',
        explain: 'r aşamalı bir işlemde 1. aşama n<sub>1</sub>, onu izleyen her sonuç için 2. aşama n<sub>2</sub>, … yolla yapılabiliyorsa toplam n<sub>1</sub>·n<sub>2</sub>·…·n<sub>r</sub> sonuç vardır (Week 1 s.38).',
        vizDuring: slotsViz(labels, counts, 0, cap),
      }),
      num({
        prompt: `İlk ${k} konum (harfler, 26 harflik alfabe): ${rep ? 'harfler tekrar edebilir' : 'hiçbir harf tekrar edemez'}. Harf kısmı kaç farklı biçimde doldurulur?`,
        fields: [{ label: 'Harf kısmı', answer: Ln }],
        hint: rep ? `Her konumda 26 seçenek var: 26${U(k)}.` : 'Her konumda bir önceki kadar az seçenek kalır: 26 · 25 · 24 · …',
        explain: `${Lc.join(times)} = <b>${fmt(Ln)}</b>.`,
        viz: slotsViz(labels, counts, k, cap),
      }),
      num({
        prompt: `Son ${m} konum (rakamlar 0–9): ${rep ? 'rakamlar tekrar edebilir' : 'hiçbir rakam tekrar edemez'}. Rakam kısmı kaç farklı biçimde doldurulur?`,
        fields: [{ label: 'Rakam kısmı', answer: Dn }],
        hint: rep ? `Her konumda 10 seçenek: 10${U(m)}.` : '10 · 9 · 8 · …',
        explain: `${Dc.join(times)} = <b>${fmt(Dn)}</b>.`,
        viz: slotsViz(labels, counts, k + m, cap),
      }),
      num({
        prompt: `Kaç farklı ${k + m} konumlu plaka vardır?`,
        fields: [{ label: 'Plaka sayısı', answer: total }],
        hint: 'Harf kısmı ile rakam kısmı da ardışık aşamalardır: sonuçlar çarpılır.',
        explain: `${expr} = ${fmt(Ln)} · ${fmt(Dn)} = <b>${fmt(total)}</b>. Kapalı gösterim: ${rep ? `26${U(k)} · 10${U(m)}` : `P(26, ${k}) · P(10, ${m})`}.`,
        result: true,
      }),
      pick({
        prompt: `Aynı plaka kuralında tekrar kuralı tersine çevrilirse (${rep ? 'tekrar yasaklanırsa' : 'tekrar serbest bırakılırsa'}) plaka sayısı nasıl değişir?`,
        right: { h: rep ? 'Azalır' : 'Artar' },
        wrong: [{ h: rep ? 'Artar' : 'Azalır' }, { h: 'Aynı kalır' }],
        explain: `Tersine çevrilmiş kuralda sonuç ${fmt(other)} olur (${fmt(total)} ile karşılaştır): tekrar yasağı her konumdaki seçenek sayısını azaltır, serbest bırakmak artırır.`,
      }),
    ];
    return {
      title: 'Sayma · plaka',
      statement: `<p>Bir plakada ilk <b>${k}</b> konum harflerle (26 harflik alfabe), son <b>${m}</b> konum rakamlarla (0–9) doldurulacaktır. ${rep ? 'Harfler ve rakamlar <b>tekrar edebilir</b>.' : '<b>Hiçbir harf ya da rakam tekrar edemez</b>.'} Kaç farklı ${k + m} konumlu plaka yapılabilir?${p.note ? ref(p.note) : ''}</p>`,
      viz: slotsViz(labels, counts, 0, cap),
      steps,
      solution: `<b>${expr} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'plate', params: { k, m, rep }, answer: total.toString() },
    };
  }
  function genPlate(rng) {
    return { k: rng.int(2, 3), m: rng.int(2, 4), rep: rng.chance(0.5) };
  }

  // ---- menu (Halloween)
  const MENU_THEMES = [
    { intro: 'Bir kostüm sandığında', names: ['kıyafet', 'başlık', 'aksesuar'] },
    { intro: 'Bir kafe menüsünde', names: ['ana yemek', 'içecek', 'ek ürün'] },
    { intro: 'Bir pizza dükkânında', names: ['hamur', 'sos', 'ek malzeme'] },
    { intro: 'Bir telefon mağazasında', names: ['telefon modeli', 'renk', 'aksesuar'] },
  ];
  function menuFactors(mode, n, j) {
    const fac = n.slice();
    if (mode === 'skip') return n.map((x) => x + 1);
    if (mode === 'subsetLast') fac[2] = 2 ** n[2];
    if (mode === 'upTo') fac[2] = rangeN(j).reduce((a, i) => a + Number(Cb(n[2], i + 1)), 0);
    return fac;
  }
  const Cb = (n, k) => K.C(n, k);
  // independent: allowed selection SIZES per category, counted with enumSubsets; then leaves of the 3-fold product
  function menuEnum(mode, n, j) {
    const sizes = (i) => {
      if (mode === 'one') return [1];
      if (mode === 'skip') return [0, 1];
      if (i < 2) return [1];
      if (mode === 'subsetLast') return rangeN(n[2] + 1);
      return rangeN(j).map((x) => x + 1);
    };
    const cnt = n.map((ni, i) => Number(sizes(i).reduce((a, s) => a + subsetCount(ni, s), 0n)));
    let leaves = 0;
    for (let a = 0; a < cnt[0]; a++) for (let b = 0; b < cnt[1]; b++) for (let c = 0; c < cnt[2]; c++) leaves++;
    return BigInt(leaves);
  }
  function buildMenu(p) {
    const { mode, sizes: n, names, intro, j } = p;
    const fac = menuFactors(mode, n, j);
    const total = prod(fac);
    must(total, menuEnum(mode, n, j), 'menü toplam');
    const [c0, c1, c2] = names;
    const modeText = {
      one: 'Her kategoriden <b>tam bir</b> öğe seçiliyor.',
      skip: 'Her kategoriden bir öğe seçilebilir ya da <b>hiçbiri seçilmeyebilir</b> (bir veya birkaç kategori atlanabilir; hepsini atlamak da bir seçimdir).',
      subsetLast: `İlk iki kategoriden tam bir öğe seçiliyor; <b>${c2}</b> kategorisinden ise <b>istediğin sayıda</b> öğe (hiç seçmemek de dahil) seçilebiliyor.`,
      upTo: `İlk iki kategoriden tam bir öğe seçiliyor; <b>${c2}</b> kategorisinden en az 1, <b>en fazla ${j}</b> öğe seçiliyor.`,
    }[mode];
    const lastFacHtml = {
      one: `${n[2]}`,
      skip: `${n[2]} + 1`,
      subsetLast: `2${U(n[2])}`,
      upTo: rangeN(j).map((i) => Csym(n[2], i + 1)).join(' + '),
    }[mode];
    const forms = {
      one: n.join(' · '),
      skip: n.map((x) => `(${x}+1)`).join(' · '),
      subsetLast: `${n[0]} · ${n[1]} · 2${U(n[2])}`,
      upTo: `${n[0]} · ${n[1]} · [${rangeN(j).map((i) => Csym(n[2], i + 1)).join(' + ')}]`,
    };
    const vals = {
      one: prod(n), skip: prod(n.map((x) => x + 1)), subsetLast: BigInt(n[0] * n[1]) * 2n ** BigInt(n[2]),
      upTo: BigInt(n[0] * n[1]) * BigInt(menuFactors('upTo', n, j)[2]),
    };
    const modes = ['one', 'skip', 'subsetLast', 'upTo'];
    const wrongs = modes.filter((x) => x !== mode).map((x) => ({ h: forms[x], v: vals[x] }));
    wrongs.push({ h: n.join(' + '), v: BigInt(sum(n)) });
    const colLab = [c0, c1, c2];
    const cap = 'Kategori başına çarpan';
    const vz = (shown) => ({
      type: 'matrix', caption: cap, corner: '', rowLabels: ['öğe sayısı', 'çarpan'], colLabels: colLab,
      cells: [n.map(String), fac.map((f, i) => (shown ? String(f) : '?'))],
      cls: [n.map(() => ''), fac.map(() => (shown ? 'hl' : ''))],
    });
    const reasons = {
      one: {
        right: 'Seçimler ardışık aşamalardır ve her aşamanın seçenek sayısı öncekilerden etkilenmez; bu yüzden çarpılır.',
        wrong: ['Kategoriler birbirinin alternatifi olduğu için seçenek sayıları toplanır.', 'Sadece en çok öğesi olan kategori sonucu belirler.', 'Sıra önemli olduğu için faktöriyel gerekir.'],
      },
      skip: {
        right: '“Hiçbirini seçme” de ayrı bir sonuçtur: her kategoriye bir “boş” seçenek eklenir, yani n yerine n+1 olur.',
        wrong: ['Boş seçim bir kostüm/menü sayılmaz, bu yüzden n yeterlidir.', '“Hiçbiri” seçeneği bütün kategoriler için toplam sonuca yalnızca bir kez (+1) eklenir.', 'Her öğe için dahil/hariç olmak üzere ayrıca 2 çarpanı gerekir.'],
      },
      subsetLast: {
        right: `Her ${c2} için iki sonuç vardır (dahil / hariç); ${n[2]} öğe için 2·2·…·2 = 2${U(n[2])} (boş seçim dahil).`,
        wrong: [`${n[2]}! sıralama sayısı gerekir.`, `${n[2]} + 1 seçenek vardır: kaç tane seçileceği.`, `2 · ${n[2]} seçenek vardır.`],
      },
      upTo: {
        right: `Seçilen ${c2} sayısına göre durumlar (1, 2, …, ${j}) birbirini dışlar → toplanır; elde edilen sayı diğer kategorilerle çarpılır.`,
        wrong: [`Her durum için ayrı çarpan gerekir: ${rangeN(j).map((i) => Csym(n[2], i + 1)).join(' · ')}.`, `Yalnızca tam ${j} öğeli seçimler sayılır: ${Csym(n[2], j)}.`, 'Bütün sayılar (öğe sayıları) toplanıp sonuç bulunur.'],
      },
    }[mode];
    const steps = [
      pick({
        prompt: 'Kaç farklı kombinasyon olduğunu hangi hesap verir?',
        right: { h: forms[mode], v: vals[mode] },
        wrong: wrongs,
        hint: { one: 'Üç aşama: her aşamada n<sub>i</sub> seçenek.', skip: 'Her kategoriye ek bir seçenek ekle.', subsetLast: 'Her öğe için kaç seçenek var?', upTo: 'Seçilen öğe sayısı 1, 2, …, j olabilir: durumları ayır.' }[mode],
        explain: `Genelleştirilmiş temel prensip: aşama sayıları çarpılır. Bu soruda doğru ifade <b>${forms[mode]}</b>.`,
        vizDuring: vz(false),
      }),
      num({
        prompt: `Üç kategorinin her biri için <b>kaç seçenek</b> olduğunu (çarpana giren sayıları) yaz: ${c0}, ${c1}, ${c2}.`,
        fields: [{ label: c0, answer: fac[0] }, { label: c1, answer: fac[1] }, { label: c2, answer: fac[2] }],
        hint: { one: 'Öğe sayıları.', skip: 'Öğe sayısı + 1 (boş seçenek).', subsetLast: `Son kategori için 2${U('n')}.`, upTo: `Son kategori: ${rangeN(j).map((i) => Csym(n[2], i + 1)).join(' + ')}.` }[mode],
        explain: `${c0}: ${fac[0]}, ${c1}: ${fac[1]}, ${c2}: ${lastFacHtml}${mode === 'one' ? '' : ' = '}${mode === 'one' ? '' : '<b>' + fac[2] + '</b>'}${mode === 'upTo' ? ` (${rangeN(j).map((i) => Cb(n[2], i + 1)).join(' + ')} = ${fac[2]})` : ''}.`,
        viz: vz(true),
      }),
      num({
        prompt: `Toplam kaç farklı kombinasyon vardır?`,
        fields: [{ label: 'Toplam', answer: total }],
        explain: `${fac.join(times)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: [vz(true), model(`${forms[mode]} = ${fmt(total)}`)],
      }),
      pick({
        prompt: 'Bu hesabın gerekçesi hangisidir?',
        right: { h: reasons.right },
        wrong: reasons.wrong.map((h) => ({ h })),
        explain: reasons.right,
      }),
    ];
    return {
      title: p.notes ? 'Sayma · Halloween kostümleri' : 'Sayma · menü / kombinasyon',
      statement: `<p>${intro} <b>${n[0]}</b> farklı ${c0}, <b>${n[1]}</b> farklı ${c1} ve <b>${n[2]}</b> farklı ${c2} var. ${modeText} Kaç farklı kombinasyon oluşturulabilir?${p.note ? ref(p.note) : ''}</p>`,
      viz: vz(false),
      steps,
      solution: `<b>${forms[mode]} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'menu', params: { mode, sizes: n, j }, answer: total.toString() },
    };
  }
  function genMenu(rng) {
    const mode = rng.pick(['one', 'skip', 'skip', 'subsetLast', 'upTo']);
    const th = rng.pick(MENU_THEMES);
    const n = [rng.int(2, 6), rng.int(2, 6), rng.int(3, mode === 'subsetLast' ? 8 : 9)];
    const j = rng.int(2, 3);
    if (mode === 'upTo' && n[2] <= j + 1) return null;
    if (mode === 'one' && prod(n) < 20n) return null;
    return { mode, sizes: n, names: th.names, intro: th.intro, j };
  }

  // ---- even / odd k-digit numbers (no repetition, first digit ≠ 0)
  function bruteNumbers(D, k, parity) {
    let c = 0n;
    const used = Array(D.length).fill(false);
    const cur = [];
    (function rec() {
      if (cur.length === k) {
        if (cur[0] === 0) return;
        if ((cur[k - 1] % 2 === 0) === (parity === 'even')) c++;
        return;
      }
      for (let i = 0; i < D.length; i++) {
        if (used[i]) continue;
        used[i] = true; cur.push(D[i]); rec(); cur.pop(); used[i] = false;
      }
    })();
    return c;
  }
  const PLACES = { 3: ['yüzler', 'onlar', 'birler'], 4: ['binler', 'yüzler', 'onlar', 'birler'] };
  function buildEvenOdd(p) {
    const { D, k, parity } = p;
    const d = D.length;
    const ne = D.filter((x) => x !== 0 && x % 2 === 0).length;
    const no = D.filter((x) => x % 2 === 1).length;
    const mid = K.P(d - 2, k - 2);
    const caseA = K.P(d - 1, k - 1);
    const caseB = BigInt(ne) * BigInt(d - 2) * mid;
    const oddN = BigInt(no) * BigInt(d - 2) * mid;
    const evenN = caseA + caseB;
    const total = parity === 'even' ? evenN : oddN;
    const other = parity === 'even' ? oddN : evenN;
    const allN = BigInt(d - 1) * K.P(d - 1, k - 1);
    const bE = bruteNumbers(D, k, 'even'), bO = bruteNumbers(D, k, 'odd');
    must(evenN, bE, 'çift sayılar (enumerasyon)');
    must(oddN, bO, 'tek sayılar (enumerasyon)');
    must(evenN + oddN, allN, 'çift + tek = tüm geçerli sayılar');
    const places = PLACES[k];
    const par = parity === 'even' ? 'çift' : 'tek';
    const parOther = parity === 'even' ? 'tek' : 'çift';
    const dList = D.join(', ');
    const casesViz = (shown) => {
      const rowsA = [d - 1]; for (let i = 1; i < k - 1; i++) rowsA.push(d - 1 - i); rowsA.push(1);
      const rowsB = [d - 2]; for (let i = 0; i < k - 2; i++) rowsB.push(d - 2 - i); rowsB.push(ne);
      if (parity === 'even') {
        return {
          type: 'matrix', caption: 'Durumlara göre konum başına seçenek sayısı', corner: 'Durum', colLabels: places,
          rowLabels: ['birler = 0', 'birler ≠ 0 (çift)'],
          cells: [rowsA.map((x) => (shown >= 1 ? x : '?')), rowsB.map((x) => (shown >= 2 ? x : '?'))],
          cls: [rowsA.map(() => (shown >= 1 ? 'hl' : '')), rowsB.map(() => (shown >= 2 ? 'hl' : ''))],
        };
      }
      const arr = [d - 2]; for (let i = 0; i < k - 2; i++) arr.push(d - 2 - i); arr.push(no);
      return {
        type: 'matrix', caption: 'Konum başına seçenek sayısı (birler önce doldurulur)', corner: '', colLabels: places, rowLabels: ['seçenek'],
        cells: [arr.map((x) => (shown ? x : '?'))], cls: [arr.map(() => (shown ? 'hl' : ''))],
      };
    };
    const steps = [];
    steps.push(pick({
      prompt: `Hangi yaklaşım doğrudur? (Kısıtlar: sayı ${par} olmalı, ilk rakam 0 olamaz, rakamlar tekrar edemez.)`,
      right: parity === 'even'
        ? { h: 'Kısıtlı konumdan (birler) başla ve “birler 0 mı, değil mi?” diye <b>iki duruma ayır</b>; durumlar toplanır.' }
        : { h: 'Kısıtlı konumdan (birler) başla, sonra ilk rakamı seç (0 olamaz); sonuç tek bir çarpımdır.' },
      wrong: [
        { h: 'Soldan sağa her konuma d seçenek yazıp çarp: kısıtlar sonradan düzeltilir.' },
        { h: `Önce tüm ${k} basamaklı sayıları say, ikiye böl (yarısı ${par}).` },
        parity === 'even'
          ? { h: 'Tek bir çarpım yeter: birler için 3 seçenek, kalan konumlar için sırayla azalan seçenek sayıları.' }
          : { h: 'İki duruma ayır: birler 0 / birler 0 değil.' },
      ],
      hint: parity === 'even' ? '0 hem çift bir rakam hem de ilk basamakta kullanılamayan rakam.' : 'Tek rakamlar arasında 0 yok: birler basamağı ilk rakamı etkilemez ama 0\'ı kullanamaz.',
      explain: parity === 'even'
        ? '0, birler basamağında kullanılırsa binler basamağı için “0 olmasın” kısıtı kalmaz; kullanılmazsa binler basamağında 0 elenir. Seçenek sayıları iki durumda farklı olduğu için durumları ayırıp toplarız (Week 1 s.48).'
        : 'Birler basamağı tek bir rakamdır (0 olamaz). İlk rakam 0 olamaz ve birlerde kullanılan rakam kalmaz: ilk rakam için d−2 seçenek kalır. Tek bir çarpım yeterlidir.',
      vizDuring: casesViz(0),
    }));
    if (parity === 'even') {
      steps.push(num({
        prompt: `<b>Durum 1: birler basamağı 0.</b> Geri kalan ${k - 1} konum (${places.slice(0, k - 1).join(', ')}) kalan ${d - 1} rakamdan, tekrarsız doldurulur. Kaç sayı?`,
        fields: [{ label: 'Durum 1', answer: caseA }],
        hint: `1 · ${rangeN(k - 1).map((i) => d - 1 - i).join(' · ')}`,
        explain: `Birler: 1 yol (0); sonra ${rangeN(k - 1).map((i) => d - 1 - i).join(' · ')} → 1 · ${rangeN(k - 1).map((i) => d - 1 - i).join(' · ')} = <b>${caseA}</b>.`,
        viz: casesViz(1),
      }));
      steps.push(num({
        prompt: `<b>Durum 2: birler basamağı 0 değil</b> (0 dışındaki çift rakamlardan biri). Birler için kaç seçenek var ve bu durumda kaç sayı elde edilir? (Önce birler, sonra ${places[0]} basamağı — 0 olamaz —, sonra kalan konumlar.)`,
        fields: [{ label: 'Birler için seçenek', answer: ne }, { label: 'Durum 2', answer: caseB }],
        hint: `${places[0]} basamağı için ${d - 2} seçenek kalır (0 ve birlerde kullanılan rakam hariç); kalan ${k - 2} konum ${d - 2} rakamdan.`,
        explain: `Birler: ${ne} seçenek. ${places[0]}: ${d - 2}. Kalan ${k - 2} konum: ${rangeN(k - 2).map((i) => d - 2 - i).join(' · ')} → ${ne} · ${d - 2} · ${rangeN(k - 2).map((i) => d - 2 - i).join(' · ')} = <b>${caseB}</b>.`,
        viz: casesViz(2),
      }));
      steps.push(num({
        prompt: `Durumlar birbirini dışladığı için toplanır. Kaç tane ${par} ${k} basamaklı sayı vardır?`,
        fields: [{ label: 'Toplam', answer: total }],
        explain: `${caseA} + ${caseB} = <b>${total}</b>.`,
        result: true,
      }));
    } else {
      steps.push(num({
        prompt: `Önce <b>birler</b> basamağını, sonra <b>${places[0]}</b> basamağını doldur. Birler için kaç seçenek (tek rakamlar), ve ${places[0]} basamağı için kaç seçenek kalır (0 olamaz, birlerde kullanılan rakam kalmaz)?`,
        fields: [{ label: 'Birler için seçenek', answer: no }, { label: `${places[0]} için seçenek`, answer: d - 2 }],
        explain: `Tek rakamlar: ${D.filter((x) => x % 2 === 1).join(', ')} → ${no} seçenek. Kalan ${d - 1} rakamdan 0'ı da çıkarınca ${places[0]} için ${d - 2} seçenek kalır.`,
        viz: casesViz(1),
      }));
      steps.push(num({
        prompt: `Geri kalan ${k - 2} orta konum (0 artık kullanılabilir) kalan ${d - 2} rakamdan tekrarsız doldurulur. Kaç biçimde?`,
        fields: [{ label: 'Orta konumlar', answer: mid }],
        explain: `Ortadaki ${k - 2} konum, kalan ${d - 2} rakamdan tekrarsız doldurulur (ilk rakam seçildiği için 0 artık serbesttir): ${rangeN(k - 2).map((i) => d - 2 - i).join(' · ')} = <b>${mid}</b>.`,
      }));
      steps.push(num({
        prompt: `Kaç tane ${par} ${k} basamaklı sayı vardır?`,
        fields: [{ label: 'Toplam', answer: total }],
        explain: `${no} · ${d - 2} · ${mid} = <b>${total}</b>.`,
        result: true,
      }));
    }
    steps.push(num({
      prompt: `<b>Kontrol.</b> Aynı rakamlarla ilk rakamı 0 olmayan tüm ${k} basamaklı (tekrarsız) sayılar (${d - 1}) · P(${d - 1}, ${k - 1}) = ${allN} tanedir. Bunların kaç tanesi ${parOther}tir?`,
      fields: [{ label: `${parOther} sayılar`, answer: other }],
      hint: `Tüm sayılar − ${par} sayılar.`,
      explain: `${allN} − ${total} = <b>${other}</b>. Enumerasyonla da aynı: ${par} = ${total}, ${parOther} = ${other}.`,
    }));
    return {
      title: `Sayma · ${par} ${k} basamaklı sayılar`,
      statement: `<p><b>${dList}</b> rakamları kullanılarak, her rakam <b>en fazla bir kez</b> kullanılmak üzere kaç tane <b>${par}</b> ${k} basamaklı sayı yazılabilir? (Sayının ilk rakamı 0 olamaz.)${p.note ? ref(p.note) : ''}</p>`,
      viz: casesViz(0),
      steps,
      solution: parity === 'even' ? `<b>${caseA} + ${caseB} = ${total}</b>` : `<b>${no} · ${d - 2} · ${mid} = ${total}</b>`,
      data: { drill: 'counting-principle', kind: 'evenodd', params: { D, k, parity }, answer: total.toString() },
    };
  }
  function genEvenOdd(rng) {
    const size = rng.int(5, 6);
    const pool = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, size - 1);
    const D = [0].concat(pool).sort((a, b) => a - b);
    const k = rng.pick([3, 4]);
    const parity = rng.pick(['even', 'odd']);
    const ne = D.filter((x) => x !== 0 && x % 2 === 0).length;
    const no = D.filter((x) => x % 2 === 1).length;
    if (ne < 1 || no < 2) return null;
    return { D, k, parity };
  }

  // ---- functions {1..n} → {0..m−1}
  function buildFunc(p) {
    const { n, m } = p;
    const total = BigInt(m) ** BigInt(n);
    // enumeration with an odometer
    let c = 0;
    const dig = Array(n).fill(0);
    for (;;) {
      c++;
      let i = 0;
      while (i < n && ++dig[i] === m) { dig[i] = 0; i++; }
      if (i === n) break;
    }
    must(total, c, 'fonksiyon sayısı (enumerasyon)');
    const vals = m === 2 ? '{0, 1}' : `{${rangeN(m).join(', ')}}`;
    const one = BigInt(m) ** BigInt(n - 1);
    const steps = [
      pick({
        prompt: `Bir f fonksiyonu, 1, 2, …, ${n} noktalarının her birine ${vals} kümesinden bir değer atar. Toplam fonksiyon sayısı hangi ifadedir?`,
        right: { h: `${m}${U(n)}`, v: total },
        wrong: [{ h: `${n}${U(m)}`, v: BigInt(n) ** BigInt(m) }, { h: `${m} · ${n}`, v: BigInt(m * n) }, { h: `${n}!`, v: K.fact(n) }, { h: `${m}!`, v: K.fact(m) }],
        hint: 'Her nokta için kaç değer seçilebilir? Noktalar kaç tane?',
        explain: `f(i) için ${m} seçenek var ve ${n} nokta var; seçimler ardışık aşamalar olduğundan ${m} · ${m} · … · ${m} = ${m}${U(n)} (Week 1 s.46).`,
      }),
      num({
        prompt: `f(1) değeri ${vals} içinden önceden verilmiş olsun. Geri kalan fonksiyon sayısı kaçtır?`,
        fields: [{ label: 'f(1) sabitken', answer: one }],
        explain: `Geriye ${n - 1} nokta kalır, her biri ${m} seçenekli: ${m}${U(n - 1)} = <b>${fmt(one)}</b>. Her f(1) değeri için aynı sayıda fonksiyon var; ${m} değer × ${fmt(one)} = ${fmt(total)}.`,
      }),
      num({
        prompt: `Toplam kaç farklı fonksiyon tanımlanabilir?`,
        fields: [{ label: 'Fonksiyon sayısı', answer: total }],
        explain: `${m}${U(n)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: model(`${n} nokta × ${m} değer ⇒ ${m}${U(n)} = ${fmt(total)}`),
      }),
      pick({
        prompt: 'Nokta sayısı n bir artarsa fonksiyon sayısı nasıl değişir?',
        right: { h: `${m} katına çıkar` },
        wrong: [{ h: `${m} kadar artar` }, { h: `(n+1) katına çıkar` }, { h: 'Değişmez' }, { h: m === 2 ? 'Üç katına çıkar' : 'İki katına çıkar' }],
        explain: `m${U('n+1')} = m · m${U('n')}: her yeni nokta bir çarpan daha getirir (m = ${m}).`,
      }),
    ];
    return {
      title: 'Sayma · fonksiyon sayısı',
      statement: `<p>{1, 2, …, ${n}} kümesi üzerinde tanımlı, her fonksiyon değeri ${m === 2 ? '<b>0 ya da 1</b>' : `<b>${vals}</b> kümesinden`} olan kaç farklı fonksiyon vardır?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>${m}${U(n)} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'func', params: { n, m }, answer: total.toString() },
    };
  }
  function genFunc(rng) {
    const m = rng.pick([2, 2, 2, 3, 4]);
    const n = m === 2 ? rng.int(5, 12) : m === 3 ? rng.int(3, 6) : rng.int(3, 5);
    return { n, m };
  }

  // ---- subsets (include / exclude)
  function buildSubsets(p) {
    const { n, variant } = p;
    const asked = variant === 'nonempty' ? 2n ** BigInt(n) - 1n : variant === 'must' ? 2n ** BigInt(n - 1) : 2n ** BigInt(n + 1);
    const nn = variant === 'plus' ? n + 1 : n;
    let c = 0n;
    for (let mask = 0; mask < 1 << nn; mask++) {
      if (variant === 'nonempty' && mask === 0) continue;
      if (variant === 'must' && !(mask & 1)) continue;
      c++;
    }
    must(asked, c, 'alt küme sayısı (bit maskesi)');
    const base = 2n ** BigInt(n);
    const q = {
      nonempty: `En az bir malzeme seçilmek zorundaysa (boş pizza yok) kaç farklı pizza yapılabilir?`,
      must: `Malzemelerden biri (örneğin peynir) <b>mutlaka</b> konulacaksa, diğerleri serbestse kaç farklı pizza yapılabilir?`,
      plus: `Dükkân bir malzeme daha eklerse (toplam ${n + 1} malzeme, hepsi serbest) kaç farklı pizza yapılabilir?`,
    }[variant];
    const steps = [
      pick({
        prompt: 'Her malzeme için kaç sonuç vardır ve malzemelerin sonuçları nasıl birleşir?',
        right: { h: '2 sonuç (pizzada var / yok); malzemeler ardışık aşamalar olduğundan <b>2 · 2 · … · 2</b> çarpılır.' },
        wrong: [{ h: `Her malzeme için ${n} sonuç vardır: ${n}${U(n)}.` }, { h: `Seçilen malzeme sayısı 0, 1, …, ${n} olabilir; bu ${n + 1} sayı çarpılır.` }, { h: `Sıra önemlidir: ${n}! farklı dizilim.` }],
        explain: 'Her malzeme için “dahil” ya da “hariç” iki seçenek vardır. n malzeme → 2·2·…·2 = 2<sup>n</sup> alt küme (boş küme ve tüm küme dahil).',
      }),
      num({
        prompt: `Kısıtsız (${n} malzeme, hepsi serbest) kaç farklı pizza yapılabilir?`,
        fields: [{ label: 'Kısıtsız', answer: base }],
        explain: `2${U(n)} = <b>${fmt(base)}</b>.`,
      }),
      num({
        prompt: q,
        fields: [{ label: 'Sonuç', answer: asked }],
        hint: { nonempty: 'Boş seçim kaç tanedir? Çıkar.', must: 'Zorunlu malzeme için tek seçenek kalır; diğer n−1 malzeme serbest.', plus: 'Yeni malzeme bir çarpan daha ekler.' }[variant],
        explain: {
          nonempty: `2${U(n)} − 1 = ${fmt(base)} − 1 = <b>${fmt(asked)}</b> (hiç malzeme seçilmemesi tek bir durumdur).`,
          must: `Zorunlu malzeme için 1 seçenek, diğer ${n - 1} malzeme için 2${U(n - 1)} → <b>${fmt(asked)}</b>.`,
          plus: `2${U(n + 1)} = 2 · 2${U(n)} = <b>${fmt(asked)}</b>.`,
        }[variant],
        result: true,
      }),
      pick({
        prompt: 'Boş seçim (hiç malzeme yok) bu sayıma nasıl girer?',
        right: { h: variant === 'nonempty' ? 'Tam 1 durumdur ve çıkarılır.' : variant === 'must' ? 'Zorunlu malzeme olduğu için hiçbir zaman oluşmaz.' : 'Tam 1 durumdur ve sayıma dahildir.' },
        wrong: [{ h: 'Hiç sayılmaz.' }, { h: `${n} durumdur (her malzeme için bir tane).` }, { h: 'Yalnızca tüm malzemeler seçildiğinde sayılır.' }],
        explain: 'Boş küme de bir alt kümedir: 2<sup>n</sup> sayımına dahildir. Soru “en az bir” diyorsa 1 çıkarılır; bir malzeme zorunluysa boş seçim zaten oluşamaz.',
      }),
    ];
    return {
      title: 'Sayma · dahil / hariç (2ⁿ)',
      statement: `<p>Bir pizza dükkânında <b>${n}</b> farklı ek malzeme var. Her malzeme pizzaya ya konur ya konmaz; hangi malzemelerin konduğu pizzayı belirler (konma sırası önemli değil). ${q}</p>`,
      steps,
      solution: `<b>${fmt(asked)}</b>`,
      data: { drill: 'counting-principle', kind: 'subsets', params: { n, variant }, answer: asked.toString() },
    };
  }
  function genSubsets(rng) {
    return { n: rng.int(4, 9), variant: rng.pick(['nonempty', 'must', 'plus']) };
  }

  // ---- stages (generalized basic principle)
  const STAGE_THEMES = [
    { intro: (n) => `A şehrinden ${String.fromCharCode(65 + n.length)} şehrine, sırayla ${n.length} aşamalı bir yolculuk yapılacak: ${n.map((x, i) => `${String.fromCharCode(65 + i)} → ${String.fromCharCode(66 + i)} arasında <b>${x}</b> farklı yol`).join(', ')}.`, q: 'A\'dan son şehre kaç farklı rota vardır?', labels: (n) => n.map((x, i) => `${String.fromCharCode(65 + i)}→${String.fromCharCode(66 + i)}`) },
    { intro: (n) => `Bir komitede ${['birinci', 'ikinci', 'üçüncü', 'dördüncü'].slice(0, n.length).map((c, i) => `<b>${n[i]}</b> ${c} sınıf öğrencisi`).join(', ')} var.`, q: 'Her sınıftan birer kişi olacak şekilde kaç farklı alt komite seçilebilir?', labels: (n) => n.map((x, i) => ['1. sınıf', '2. sınıf', '3. sınıf', '4. sınıf'][i]) },
  ];
  function buildStages(p) {
    const n = p.sizes;
    const total = prod(n);
    let leaves = 0;
    const walk = (d) => { if (d === n.length) { leaves++; return; } for (let i = 0; i < n[d]; i++) walk(d + 1); };
    walk(0);
    must(total, leaves, 'aşamalı seçim (yaprak sayısı)');
    const labels = p.labels;
    const vz = (shown) => slotsViz(labels, n, shown, 'Aşama başına seçenek sayısı');
    const steps = [
      pick({
        prompt: 'Aşamaların seçenek sayıları nasıl birleştirilir?',
        right: { h: '<b>Çarpılır</b>: n<sub>1</sub> · n<sub>2</sub> · … · n<sub>r</sub> (her aşama bir öncekinin sonucu ne olursa olsun n<sub>i</sub> yolla yapılabilir).' },
        wrong: [{ h: 'Toplanır: n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub>' }, { h: 'En büyük seçenek sayısı alınır.' }, { h: `Çarpılır ve r! ile bölünür (${n.length}!).` }],
        explain: 'Genelleştirilmiş temel prensip (Week 1 s.38): r aşamalı işlemde sonuç sayısı n<sub>1</sub>·n<sub>2</sub>·…·n<sub>r</sub>.',
        vizDuring: vz(0),
      }),
    ];
    if (n.length > 2) {
      const p2 = n[0] * n[1];
      steps.push(num({
        prompt: `İlk iki aşamanın birleşik sonuç sayısı kaçtır (${labels[0]} ve ${labels[1]})?`,
        fields: [{ label: 'İlk iki aşama', answer: p2 }],
        explain: `${n[0]} · ${n[1]} = <b>${p2}</b>. Bu sayıdaki her sonuç için üçüncü aşama ${n[2]} yolla yapılır.`,
        viz: vz(2),
      }));
    }
    steps.push(num({
      prompt: p.q,
      fields: [{ label: 'Toplam', answer: total }],
      explain: `${n.join(times)} = <b>${fmt(total)}</b>.`,
      result: true,
      viz: [vz(n.length), model(`${n.join(' · ')} = ${fmt(total)}`)],
    }));
    steps.push(pick({
      prompt: 'Sayımda hangi durumda toplama kullanılırdı?',
      right: { h: 'Sonuçlar birbirini dışlayan ayrı durumlara bölünüyorsa (ya bu durum ya da şu durum); her durum ayrı sayılıp toplanır.' },
      wrong: [{ h: 'Aşama sayısı üçten fazla ise.' }, { h: 'Seçenek sayıları eşit değilse.' }, { h: 'Hiçbir zaman; sayımda her zaman çarpılır.' }],
      explain: 'Ardışık aşamalar çarpılır; birbirini dışlayan durumlar toplanır (örneğin Week 1 s.48: birler 0 / birler ≠ 0).',
    }));
    return {
      title: p.title || 'Sayma · çok aşamalı seçim',
      statement: `<p>${p.intro} ${p.q}${p.note ? ref(p.note) : ''}</p>`,
      viz: vz(0),
      steps,
      solution: `<b>${n.join(' · ')} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'stages', params: { sizes: n }, answer: total.toString() },
    };
  }
  function genStages(rng) {
    const th = rng.pick(STAGE_THEMES);
    const r = rng.int(3, 4);
    const sizes = rangeN(r).map(() => rng.int(2, 7));
    const total = Number(prod(sizes));
    if (total < 12 || total > 900) return null;
    return { sizes, intro: th.intro(sizes), q: th.q, labels: th.labels(sizes) };
  }

  // ---- notes list (counting-principle)
  const NOTES1 = [
    { id: 'dice', answer: 36n, build: () => buildStages({ sizes: [6, 6], intro: 'Bir çift zar bir kez atılıyor: ilk zar 6, ikinci zar da (her durumda) 6 farklı biçimde düşebilir.', q: 'Örnek uzayda kaç nokta vardır?', labels: ['1. zar', '2. zar'], title: 'Sayma · çift zar', note: 'H1 s.35' }) },
    { id: 'mother-child', answer: 30n, build: () => buildStages({ sizes: [10, 3], intro: 'Küçük bir toplulukta 10 kadın var ve her birinin 3 çocuğu var. Bir kadın ve onun çocuklarından biri “yılın annesi ve çocuğu” seçilecek.', q: 'Kaç farklı seçim yapılabilir?', labels: ['anne', 'çocuk'], title: 'Sayma · anne ve çocuk', note: 'H1 s.36–37' }) },
    { id: 'subcommittee', answer: 120n, build: () => buildStages({ sizes: [3, 4, 5, 2], intro: 'Bir planlama komitesinde <b>3</b> birinci sınıf, <b>4</b> ikinci sınıf, <b>5</b> üçüncü sınıf ve <b>2</b> dördüncü sınıf öğrencisi var.', q: 'Her sınıftan 1 kişi olmak üzere 4 kişilik kaç farklı alt komite seçilebilir?', labels: ['1. sınıf', '2. sınıf', '3. sınıf', '4. sınıf'], title: 'Sayma · alt komite', note: 'H1 s.39–40' }) },
    { id: 'plate-rep', answer: 175760000n, build: () => buildPlate({ k: 3, m: 4, rep: true, note: 'H1 s.41–42' }) },
    { id: 'plate-norep', answer: 78624000n, build: () => buildPlate({ k: 3, m: 4, rep: false, note: 'H1 s.43–44' }) },
    { id: 'even-4digit', answer: 156n, build: () => buildEvenOdd({ D: [0, 1, 2, 5, 6, 9], k: 4, parity: 'even', note: 'H1 s.47–48' }) },
    { id: 'halloween-a', answer: 180n, build: () => buildMenu({ mode: 'one', sizes: [4, 5, 9], names: ['kıyafet', 'başlık', 'aksesuar'], intro: 'Ailenin tavan arasındaki “Halloween kostümleri” sandığında', j: 3, notes: true, note: 'H2 s.15–17' }) },
    { id: 'halloween-b', answer: 300n, build: () => buildMenu({ mode: 'skip', sizes: [4, 5, 9], names: ['kıyafet', 'başlık', 'aksesuar'], intro: 'Ailenin tavan arasındaki “Halloween kostümleri” sandığında', j: 3, notes: true, note: 'H2 s.18–19' }) },
    { id: 'halloween-c', answer: 10240n, build: () => buildMenu({ mode: 'subsetLast', sizes: [4, 5, 9], names: ['kıyafet', 'başlık', 'aksesuar'], intro: 'Ailenin tavan arasındaki “Halloween kostümleri” sandığında', j: 3, notes: true, note: 'H2 s.20–21' }) },
    { id: 'halloween-d', answer: 2580n, build: () => buildMenu({ mode: 'upTo', sizes: [4, 5, 9], names: ['kıyafet', 'başlık', 'aksesuar'], intro: 'Ailenin tavan arasındaki “Halloween kostümleri” sandığında', j: 3, notes: true, note: 'H2 s.22–23' }) },
  ];
  const KINDS1 = { plate: [genPlate, buildPlate], menu: [genMenu, buildMenu], evenodd: [genEvenOdd, buildEvenOdd], func: [genFunc, buildFunc], subsets: [genSubsets, buildSubsets], stages: [genStages, buildStages] };
  const KIND_W1 = ['plate', 'menu', 'menu', 'evenodd', 'func', 'subsets', 'stages'];

  const NOTES_OPT = { key: 'notes', label: 'Ders notundaki örnekleri kullan', type: 'checkbox', default: false };

  function makeGenerate(notes, kindsMap, weights, label) {
    return function generate(rng, opts) {
      opts = opts || {};
      if (opts.notes) {
        const i = opts.noteIndex != null ? opts.noteIndex : rng.int(0, notes.length - 1);
        return notes[i].build();
      }
      for (let tries = 0; tries < 400; tries++) {
        const kind = rng.pick(weights);
        const p = kindsMap[kind][0](rng);
        if (!p) continue;
        return kindsMap[kind][1](p);
      }
      throw new Error(label + ': uygun problem bulunamadı');
    };
  }

  PT.registerDrill({
    id: 'counting-principle',
    topic: '1.2',
    title: 'Temel sayma prensibi',
    description: 'Çok aşamalı seçimler: plaka (harf + rakam, tekrarlı/tekrarsız), menü ve kostüm kombinasyonları ("seçmeme" ile n+1, her öğe için dahil/hariç 2<sup>n</sup>), çift/tek basamaklı sayı yapma (durumlara ayır), 0/1 fonksiyon sayısı.',
    options: [NOTES_OPT],
    NOTES: NOTES1,
    kinds: Object.keys(KINDS1),
    generate: makeGenerate(NOTES1, KINDS1, KIND_W1, 'counting-principle'),
  });

  // =====================================================================================================
  //  DRILL 2 · permutations
  // =====================================================================================================
  const fact = (n) => K.fact(n);
  const factProd = (a) => a.reduce((x, y) => x * fact(y), 1n);
  const factStr = (a) => a.map((x) => `${x}!`).join(' · ');

  // ---- order: n!
  const ORDER_CTX = [
    (n) => `${n} kişi bir kuyruğa girecek.`,
    (n) => `${n} farklı kitap rafa yan yana dizilecek.`,
    (n) => `${n} farklı kupa bir vitrinde sıralanacak.`,
  ];
  function buildOrder(p) {
    const n = p.n;
    const total = fact(n);
    must(total, prod(rangeN(n).map((i) => n - i)), 'n! (çarpım)');
    if (n <= 8) { let c = 0; K.enumPerms(rangeN(n), () => c++); must(total, c, 'n! (enumPerms)'); }
    const less = fact(n - 1);
    const steps = [
      pick({
        prompt: 'Kaç farklı sıralama vardır? Hangi ifade doğrudur?',
        right: { h: `n · (n−1) · … · 2 · 1 = n!`, v: total },
        wrong: [{ h: `n${U('n')}`, v: BigInt(n) ** BigInt(n) }, { h: `2${U('n')}`, v: 2n ** BigInt(n) }, { h: `C(n, 2)`, v: Cb(n, 2) }],
        explain: 'İlk konum için n, ikincisi için (kullanılan nesne kalmadığından) n−1, … son konum için 1 seçenek vardır: n! (Week 1 s.50–52).',
      }),
      num({
        prompt: `İlk konuma bir nesne yerleştirildi. Geri kalan ${n - 1} nesne kaç farklı biçimde sıralanır?`,
        fields: [{ label: `${n - 1}!`, answer: less }],
        explain: `(${n} − 1)! = ${rangeN(n - 1).map((i) => n - 1 - i).join(' · ')} = <b>${fmt(less)}</b>.`,
      }),
      num({
        prompt: `${p.ctx} Kaç farklı sıralama vardır?`,
        fields: [{ label: `${n}!`, answer: total }],
        explain: `${n} · ${fmt(less)} = <b>${fmt(total)}</b> (= ${n}!).`,
        result: true,
        viz: slotsViz(rangeN(n).map((i) => `${i + 1}.`), rangeN(n).map((i) => n - i), n, 'Konum başına seçenek sayısı'),
      }),
      pick({
        prompt: 'Neden n<sup>n</sup> değil de n! bulunur?',
        right: { h: 'Bir konumda kullanılan nesne sonraki konumlar için kalmaz (yerine koymadan seçim); seçenek sayısı her adımda 1 azalır.' },
        wrong: [{ h: 'Her konumda n nesnenin hepsi yeniden kullanılabilir.' }, { h: 'Sıra önemli olmadığı için bölme gerekir.' }, { h: 'Son konumun seçeneği 0 olduğu için çarpım sıfırdır.' }],
        explain: 'Permütasyon = sıralama, yerine koymadan: n, n−1, …, 1. Yerine koyarak olsaydı n<sup>n</sup> olurdu.',
      }),
    ];
    return {
      title: p.title || 'Permütasyon · n! sıralama',
      statement: `<p>${p.ctx} Kaç farklı sıralama vardır?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>${n}! = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'order', params: { n }, answer: total.toString() },
    };
  }
  function genOrder2(rng) {
    const n = rng.int(5, 8);
    return { n, ctx: rng.pick(ORDER_CTX)(n) };
  }

  // ---- rank: groups ranked among themselves
  function buildRank(p) {
    const [g1, g2] = p.g;
    const [a, b] = p.names;
    const all = fact(g1 + g2);
    const within = fact(g1) * fact(g2);
    let c1 = 0, c2 = 0;
    K.enumPerms(rangeN(g1), () => c1++);
    K.enumPerms(rangeN(g2), () => c2++);
    must(within, BigInt(c1) * BigInt(c2), 'grup içi sıralama (enumerasyon)');
    const steps = [
      pick({
        prompt: 'Sıralamalar “tüm sınıf” için ve “gruplar kendi içinde” için ayrı sayılacak. Hangi eşleme doğrudur?',
        right: { h: `(a) ${g1 + g2}!  (b) ${g1}! · ${g2}!` },
        wrong: [{ h: `(a) ${g1}! · ${g2}!  (b) ${g1 + g2}!` }, { h: `(a) ${g1 + g2}!  (b) ${g1}! + ${g2}!` }, { h: `(a) ${g1} · ${g2}  (b) ${g1 + g2}` }],
        explain: `Tüm ${g1 + g2} kişinin sıralaması ${g1 + g2}! tanedir; ${a} grubu kendi içinde ${g1}!, ${b} grubu ${g2}! biçimde sıralanır ve iki sıralama ardışık aşamalar olduğundan çarpılır.`,
      }),
      num({
        prompt: `(a) Not eşitliği olmadığına göre ${g1 + g2} kişinin tüm olası sıralaması kaçtır?`,
        fields: [{ label: `${g1 + g2}!`, answer: all }],
        explain: `${g1 + g2}! = <b>${fmt(all)}</b>.`,
      }),
      num({
        prompt: `(b) ${a} kendi içinde, ${b} kendi içinde sıralanıyor. Önce ${g1}! ve ${g2}! değerlerini yaz.`,
        fields: [{ label: `${g1}!`, answer: fact(g1) }, { label: `${g2}!`, answer: fact(g2) }],
        explain: `${g1}! = ${fact(g1)}, ${g2}! = ${fact(g2)}.`,
      }),
      num({
        prompt: `(b) ${a} yalnızca kendi içinde, ${b} yalnızca kendi içinde sıralanırsa kaç farklı sıralama olur?`,
        fields: [{ label: `${g1}! · ${g2}!`, answer: within }],
        explain: `${fact(g1)} · ${fact(g2)} = <b>${fmt(within)}</b>.`,
        result: true,
        viz: { type: 'bars', caption: 'Sıralama sayıları', labels: ['(a) tümü', '(b) grup içi'], values: [Number(all), Number(within)], valueLabels: [fmt(all), fmt(within)], decimals: 0, highlight: [1] },
      }),
      pick({
        prompt: '(b) neden (a)\'dan çok daha küçüktür?',
        right: { h: `(b)'de ${a} ve ${b} birbirine karışamaz; her ${g1 + g2} kişilik sıralamaya karşılık çok daha az “iki ayrı liste” vardır.` },
        wrong: [{ h: '(b)\'de her kişi iki kez sayıldığı için bölünmüştür.' }, { h: '(b)\'de sıra önemsizdir.' }, { h: 'Bu iki sayı her zaman eşittir.' }],
        explain: `(a) ${fmt(all)} iken (b) ${fmt(within)}: grupların birbirine karışması yasaklanınca seçenekler azalır.`,
      }),
    ];
    return {
      title: 'Permütasyon · gruplar kendi içinde sıralanır',
      statement: `<p>Bir sınıfta ${g1} ${a} ve ${g2} ${b} var. Bir sınav yapılıyor ve öğrenciler başarı sırasına göre sıralanıyor; iki öğrencinin puanı aynı değil.</p><p>(a) Kaç farklı sıralama mümkündür? (b) ${a} yalnızca kendi aralarında, ${b} yalnızca kendi aralarında sıralanırsa kaç farklı sıralama mümkündür?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>(a) ${fmt(all)} · (b) ${fmt(within)}</b>`,
      data: { drill: 'permutations', kind: 'rank', params: { g: p.g }, answer: within.toString(), answerA: all.toString() },
    };
  }
  function genRank(rng) {
    const g1 = rng.int(3, 6), g2 = rng.int(3, 5);
    if (g1 === g2) return null;
    const pair = rng.pick([['erkek', 'kadın'], ['birinci sınıf', 'ikinci sınıf'], ['yerli', 'yabancı']]);
    return { g: [g1, g2], names: pair };
  }

  // ---- kperm
  function buildKPerm(p) {
    const { n, k } = p;
    const total = K.P(n, k);
    let c = 0;
    const used = Array(n).fill(false);
    (function rec(d) {
      if (d === k) { c++; return; }
      for (let i = 0; i < n; i++) { if (used[i]) continue; used[i] = true; rec(d + 1); used[i] = false; }
    })(0);
    must(total, c, 'P(n,k) (DFS)');
    must(total, fact(n) / fact(n - k), 'P(n,k) = n!/(n−k)!');
    const before = K.P(n, k - 1);
    const counts = rangeN(k).map((i) => n - i);
    const labs = rangeN(k).map((i) => `${i + 1}.`);
    const steps = [
      pick({
        prompt: 'Sıra önemli olduğuna göre kaç sıralı seçim vardır? Hangi ifade doğrudur?',
        right: { h: `P(${n}, ${k}) = ${counts.join(' · ')}`, v: total },
        wrong: [{ h: `C(${n}, ${k})`, v: Cb(n, k) }, { h: `${n}${U(k)}`, v: BigInt(n) ** BigInt(k) }, { h: `${k}!`, v: fact(k) }],
        explain: `Konumlar sırayla doldurulur: ${counts.join(' · ')}. Bu, n!/(n−k)! = P(n,k) demektir (Week 1 s.58).`,
        vizDuring: slotsViz(labs, counts, 0, 'Konum başına seçenek sayısı'),
      }),
      num({
        prompt: `İlk ${k - 1} konum doldurulduğunda kaç farklı durum oluşur? (P(${n}, ${k - 1}))`,
        fields: [{ label: `P(${n}, ${k - 1})`, answer: before }],
        explain: `İlk ${k - 1} konum sırayla doldurulur: ${counts.slice(0, k - 1).join(' · ')} = P(${n}, ${k - 1}) = <b>${fmt(before)}</b> yol. Son konum için bunların her birinde ${n - k + 1} seçenek kalır.`,
        viz: slotsViz(labs, counts, k - 1, 'Konum başına seçenek sayısı'),
      }),
      num({
        prompt: p.ctx + ' Kaç farklı sıralı seçim vardır?',
        fields: [{ label: `P(${n}, ${k})`, answer: total }],
        explain: `${fmt(before)} · ${n - k + 1} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: slotsViz(labs, counts, k, 'Konum başına seçenek sayısı'),
      }),
      pick({
        prompt: `Sıra önemsiz olsaydı, aynı ${k} kişiyi içeren sıralı seçimler aynı sayılırdı. Sonuç hangi sayıya bölünürdü?`,
        right: { h: `${k}! = ${fact(k)}`, v: fact(k) },
        wrong: [{ h: `${n}! = ${fact(n)}`, v: fact(n) }, { h: `(${n} − ${k})! = ${fact(n - k)}`, v: fact(n - k) }, { h: `${k}`, v: BigInt(k) }, { h: `${n}`, v: BigInt(n) }, { h: `${n} · ${k} = ${n * k}`, v: BigInt(n * k) }],
        explain: `${k} kişinin ${k}! farklı sıralaması aynı kümeyi verir: C(${n}, ${k}) = P(${n}, ${k}) / ${k}! = ${fmt(Cb(n, k))}.`,
      }),
    ];
    return {
      title: 'Permütasyon · P(n, k)',
      statement: `<p>${p.ctx} Kaç farklı sıralı seçim yapılabilir?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>P(${n}, ${k}) = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'kperm', params: { n, k }, answer: total.toString() },
    };
  }
  function genKPerm(rng) {
    const n = rng.int(6, 12), k = rng.int(2, 4);
    const ctxs = [
      `${n} koşucu yarışıyor; ilk ${k} sırada bitirenler (birinci, ikinci${k > 2 ? ', üçüncü' : ''}${k > 3 ? ', dördüncü' : ''}) belirlenecek.`,
      `${n} adaydan, sırasıyla ${k} farklı göreve (her görev için bir kişi, kimse iki görev alamaz) atama yapılacak.`,
      `${n} farklı harften ${k} harfli, harfleri birbirinden farklı diziler yazılacak.`,
    ];
    return { n, k, ctx: rng.pick(ctxs) };
  }

  // ---- word (multiset permutations)
  const WORDS = ['PEPPER', 'BANANA', 'LETTER', 'COFFEE', 'KAYAK', 'ANANAS', 'BALLOON', 'STATUS', 'SUCCESS', 'TOMATO', 'ELEMENT', 'PAPAYA', 'MAMMAL', 'TENNESSEE', 'LEVEL', 'COMMITTEE'];
  function wordCounts(w) {
    const m = new Map();
    for (const ch of w) m.set(ch, (m.get(ch) || 0) + 1);
    return [...m.entries()];
  }
  function buildWord(p) {
    const syms = p.symbols, cnt = p.counts;
    const n = sum(cnt);
    const num_ = fact(n);
    const den = factProd(cnt);
    const total = multinomialSafe(n, cnt);
    must(num_ / den, total, 'n!/(n1!…nr!)');
    must(total, multisetLeaves(cnt), 'farklı dizilişler (DFS)');
    const wordTxt = p.word ? `“${p.word}”` : null;
    const cap = 'Harflerin tekrar sayıları';
    const viz = { type: 'matrix', caption: cap, corner: '', rowLabels: ['adet'], colLabels: syms, cells: [cnt.map(String)], cls: [cnt.map((c) => (c > 1 ? 'hl' : ''))] };
    const steps = [
      pick({
        prompt: 'Aynı harfler birbirinden ayırt edilemediği için hangi hesap doğrudur?',
        right: { h: `n! / (n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>r</sub>!)` },
        wrong: [{ h: 'n!' }, { h: `n! · (n<sub>1</sub>! · … · n<sub>r</sub>!)` }, { h: `n! / n<sub>1</sub>` }, { h: `n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>r</sub>!` }],
        explain: 'Önce tüm nesneleri ayırt edilebilir sayıp n! bulunur; sonra aynı türden nesneleri kendi aralarında karıştırmak yeni bir dizilim vermediği için her dizilim n<sub>1</sub>!…n<sub>r</sub>! kez fazla sayılmıştır (Week 1 s.60–61).',
        vizDuring: viz,
      }),
      num({
        prompt: `Toplam ${n} nesne. Hepsi ayırt edilebilir olsaydı kaç dizilim olurdu?`,
        fields: [{ label: `${n}!`, answer: num_ }],
        explain: `${n}! = <b>${fmt(num_)}</b>.`,
      }),
      num({
        prompt: `Aynı türden olanların kendi aralarındaki sıralama sayısı çarpımı (${cnt.map((c, i) => `${syms[i]}: ${c}`).join(', ')}) kaçtır?`,
        fields: [{ label: factStr(cnt), answer: den }],
        hint: 'Her tür için tekrar sayısının faktöriyelini al, çarp (1! = 1).',
        explain: `${factStr(cnt)} = ${cnt.map((c) => fact(c)).join(' · ')} = <b>${fmt(den)}</b>.`,
      }),
      num({
        prompt: p.q,
        fields: [{ label: 'Farklı dizilişler', answer: total }],
        explain: `${fmt(num_)} / ${fmt(den)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: [viz, model(`${n}! / (${cnt.map((c) => c + '!').join(' · ')}) = ${fmt(total)}`)],
      }),
      pick({
        prompt: 'Bölme işleminin sebebi nedir?',
        right: { h: 'Aynı türden nesneleri kendi aralarında yer değiştirmek aynı dizilimi verir; her dizilim bu kadar kez fazladan sayılmıştır.' },
        wrong: [{ h: 'Sıra önemsiz olduğu için bölünür.' }, { h: 'Harflerin bir kısmı seçilmez.' }, { h: 'Aynı harfler yan yana olamaz.' }],
        explain: 'Bölme, ayırt edilemeyen nesnelerin fazladan sayılan permütasyonlarını eler; sıra hâlâ önemlidir.',
      }),
    ];
    return {
      title: p.ctx === 'chess' ? 'Permütasyon · uyruklara göre sonuç listesi' : 'Permütasyon · tekrarlı harflerle dizilişler',
      statement: p.ctx === 'chess'
        ? `<p>Bir satranç turnuvasında 10 oyuncu var: 4 Rus, 3 Amerikalı, 2 İngiliz ve 1 Brezilyalı. Turnuva sonucu yalnızca oyuncuların <b>uyruklarını</b> bitiriş sırasına göre listeliyor. Kaç farklı sonuç listesi mümkündür?${p.note ? ref(p.note) : ''}</p>`
        : `<p>${wordTxt} sözcüğünün harfleri yeniden dizilerek (anlamlı olması gerekmez) kaç farklı harf dizisi elde edilir?${p.note ? ref(p.note) : ''}</p>`,
      viz,
      steps,
      solution: `<b>${n}! / (${cnt.map((c) => c + '!').join(' · ')}) = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'word', params: { symbols: syms, counts: cnt }, answer: total.toString() },
    };
  }
  function multinomialSafe(n, cnt) { return K.multinomial(n, cnt); }
  function genWord(rng) {
    if (rng.chance(0.65)) {
      const w = rng.pick(WORDS);
      const wc = wordCounts(w);
      const cnt = wc.map((e) => e[1]);
      const n = sum(cnt);
      if (n > 9) return null;
      const total = K.multinomial(n, cnt);
      if (total > 20000n) return null;
      return { word: w, symbols: wc.map((e) => e[0]), counts: cnt, q: 'Kaç farklı harf dizisi elde edilir?' };
    }
    const r = rng.int(2, 3);
    const letters = rng.shuffle(['A', 'B', 'C', 'D', 'E', 'K', 'M', 'R', 'S', 'T']).slice(0, r).sort();
    const cnt = rangeN(r).map(() => rng.int(1, 4));
    const n = sum(cnt);
    if (n < 5 || n > 8 || cnt.every((c) => c === 1) || cnt.filter((c) => c > 1).length < 1) return null;
    // display word: letters in sorted blocks, then deterministic interleave by shuffle
    const bag = [];
    letters.forEach((L, i) => { for (let t = 0; t < cnt[i]; t++) bag.push(L); });
    const word = rng.shuffle(bag).join('');
    return { word, symbols: letters, counts: cnt, q: 'Kaç farklı harf dizisi elde edilir?' };
  }

  // ---- together: groups kept together on a shelf
  function buildTogether(p) {
    const g = p.sizes, names = p.names;
    const r = g.length, n = sum(g);
    const inner = factProd(g);
    const blocks = fact(r);
    const total = blocks * inner;
    // second method: enumerate label sequences (identical books within a subject), keep those with each subject in ONE block, multiply by ∏ gi!
    const c = g.slice();
    let good = 0n;
    const seq = [];
    (function rec() {
      if (seq.length === n) {
        let runs = 1;
        for (let i = 1; i < n; i++) if (seq[i] !== seq[i - 1]) runs++;
        if (runs === r) good++;
        return;
      }
      for (let i = 0; i < r; i++) { if (c[i] === 0) continue; c[i]--; seq.push(i); rec(); seq.pop(); c[i]++; }
    })();
    must(total, good * inner, 'bir arada duran gruplar (etiket dizileri)');
    let c2 = 0;
    K.enumPerms(rangeN(r), () => c2++);
    must(blocks, c2, 'blok sıralaması (enumPerms)');
    const viz = { type: 'matrix', caption: 'Konular ve kitap sayıları', corner: '', rowLabels: ['kitap'], colLabels: names, cells: [g.map(String)] };
    const steps = [
      pick({
        prompt: 'Aynı konudaki kitaplar bitişik duracaksa hangi yaklaşım doğrudur?',
        right: { h: `Konu blokları kendi aralarında sıralanır (${r}!) ve her blokun içindeki kitaplar da kendi aralarında sıralanır (${factStr(g)}); sonuçlar çarpılır.` },
        wrong: [{ h: `${n}! (bütün kitaplar serbestçe sıralanır).` }, { h: `Yalnızca blokların sırası sayılır: ${r}!.` }, { h: `Yalnızca blok içi sıralar sayılır: ${factStr(g)}.` }, { h: `Çarpılmaz, toplanır: ${r}! + ${factStr(g).replace(/ · /g, ' + ')}.` }],
        explain: 'Her blok bir “nesne” gibi sıralanır, sonra her blokun içindeki kitaplar da kendi aralarında yer değiştirir; ardışık aşamalar çarpılır (Week 1 s.57).',
        vizDuring: viz,
      }),
      num({
        prompt: `Bloklar belli bir sırada duruyorsa (örneğin ${names.join(' → ')}), kitapların blok içi sıralamalarının toplam sayısı kaçtır?`,
        fields: [{ label: factStr(g), answer: inner }],
        explain: `${g.map((x) => fact(x)).join(' · ')} = <b>${fmt(inner)}</b>.`,
      }),
      num({
        prompt: `${r} konu bloğu kendi aralarında kaç farklı sırada dizilebilir?`,
        fields: [{ label: `${r}!`, answer: blocks }],
        explain: `Her konu bloğu tek bir nesne gibi sıralanır: ${r}! = ${rangeN(r).map((i) => r - i).join(' · ')} = <b>${fmt(blocks)}</b>.`,
      }),
      num({
        prompt: `Aynı konudaki kitapların bitişik durduğu kaç farklı dizilim vardır?`,
        fields: [{ label: 'Dizilim sayısı', answer: total }],
        explain: `${r}! · ${factStr(g)} = ${fmt(blocks)} · ${fmt(inner)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: [viz, model(`${r}! · ${factStr(g)} = ${fmt(total)}`)],
      }),
      pick({
        prompt: 'Bitişik olma koşulu olmasaydı sonuç nasıl olurdu?',
        right: { h: `${n}! = ${fmt(fact(n))} olurdu; koşul sonucu küçültür.`, v: fact(n) },
        wrong: [{ h: `${fmt(total)} aynı kalırdı.` }, { h: `${fmt(total)} ile ${r}! çarpılırdı.` }, { h: `${n}! / ${r}! olurdu.` }],
        explain: `Kısıtsız ${n}! = ${fmt(fact(n))} dizilim vardır; bitişiklik koşulu bunların yalnızca ${fmt(total)} tanesine izin verir.`,
      }),
    ];
    return {
      title: 'Permütasyon · gruplar bir arada',
      statement: `<p>${p.intro}${p.note ? ref(p.note) : ''}</p>`,
      viz,
      steps,
      solution: `<b>${r}! · ${factStr(g)} = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'together', params: { sizes: g }, answer: total.toString() },
    };
  }
  const SUBJECTS = ['matematik', 'kimya', 'fizik', 'tarih', 'dil', 'biyoloji', 'coğrafya'];
  function genTogether(rng) {
    const r = rng.int(2, 4);
    const sizes = rangeN(r).map(() => rng.int(1, 3));
    const n = sum(sizes);
    if (n < 5 || n > 8 || sizes.every((x) => x === 1)) return null;
    const names = rng.shuffle(SUBJECTS).slice(0, r);
    const intro = `Bir rafa ${n} farklı kitap dizilecek: ${names.map((s, i) => `${sizes[i]} ${s}`).join(', ')} kitabı. Aynı konudaki kitapların <b>yan yana (bitişik)</b> durması isteniyor. Kaç farklı dizilim vardır?`;
    return { sizes, names, intro };
  }

  // ---- circular
  function buildCircular(p) {
    const n = p.n;
    const total = fact(n - 1);
    const lin = fact(n);
    // second method 1: distinct arrangements up to rotation (canonical = lexicographically smallest rotation)
    const seen = new Set();
    K.enumPerms(rangeN(n), (perm) => {
      let best = null;
      for (let s = 0; s < n; s++) {
        const rot = perm.slice(s).concat(perm.slice(0, s)).join(',');
        if (best === null || rot < best) best = rot;
      }
      seen.add(best);
    });
    must(total, seen.size, 'dairesel dizilişler (dönmeye göre denklik)');
    // adjacent pair: fix person 0, enumerate the rest
    let adj = 0;
    K.enumPerms(rangeN(n - 1).map((x) => x + 1), (perm) => {
      const arr = [0].concat(perm);
      const i0 = arr.indexOf(0), i1 = arr.indexOf(1);
      const d = Math.abs(i0 - i1);
      if (d === 1 || d === n - 1) adj++;
    });
    const adjF = 2n * fact(n - 2);
    must(adjF, adj, 'iki kişi yan yana (daire)');
    const steps = [
      pick({
        prompt: 'Daire etrafında dizilişlerde (yalnızca komşuluk önemli, hepsini bir adım döndürmek yeni dizilim sayılmaz) hangi sonuç doğrudur?',
        right: { h: `(n − 1)!`, v: total },
        wrong: [{ h: 'n!', v: lin }, { h: `n! · n`, v: lin * BigInt(n) }, { h: `(n + 1)!`, v: fact(n + 1) }],
        explain: 'Bir kişiyi sabit tutup diğer n−1 kişiyi (n−1)! biçimde sıralarız; böylece dönmelerle elde edilen dizilimler tek sayılır (Week 1 s.64).',
      }),
      num({
        prompt: `Doğrusal ${n}! dizilimin her biri dairede kaç farklı “döndürülmüş” hâle karşılık gelir (hepsi aynı dairesel dizilimdir)?`,
        fields: [{ label: 'Döndürme sayısı', answer: n }],
        explain: `${n} kişilik daireyi 0, 1, …, ${n - 1} adım döndürebiliriz: ${n} dönme aynı dairesel dizilimi verir. ${fmt(lin)} / ${n} = ${fmt(total)}.`,
      }),
      num({
        prompt: p.ctx + ' Kaç farklı dairesel dizilim vardır?',
        fields: [{ label: '(n−1)!', answer: total }],
        explain: `(${n} − 1)! = <b>${fmt(total)}</b>.`,
        result: true,
        viz: { type: 'bars', caption: 'Doğrusal ve dairesel dizilişler', labels: ['n! (doğrusal)', '(n−1)! (daire)'], values: [Number(lin), Number(total)], valueLabels: [fmt(lin), fmt(total)], decimals: 0, highlight: [1] },
      }),
      num({
        prompt: `<b>Ek soru</b> (notlarda yok). Belirli iki kişi daire etrafında <b>yan yana</b> oturmak zorundaysa kaç dairesel dizilim vardır? (İpucu: ikisini tek bir blok sayıp blok içini de say.)`,
        fields: [{ label: '2 · (n−2)!', answer: adjF }],
        hint: `Blok + diğer ${n - 2} kişi = ${n - 1} nesne dairede (${n - 2})! biçimde; blok içi 2 sıra.`,
        explain: `Blok + ${n - 2} kişi = ${n - 1} nesne → (${n - 1} − 1)! = ${fmt(fact(n - 2))}; blok içi 2! = 2 → <b>${fmt(adjF)}</b>.`,
      }),
    ];
    return {
      title: 'Permütasyon · dairesel dizilişler',
      statement: `<p>${p.ctx} Kaç farklı dairesel dizilim vardır? (İki dizilim, hepsi aynı yönde aynı sayıda kaydırılarak birbirine dönüştürülebiliyorsa aynı kabul edilir.)${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>(${n} − 1)! = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'circular', params: { n }, answer: total.toString(), answerAdj: adjF.toString() },
    };
  }
  function genCircular(rng) {
    const n = rng.int(4, 7);
    return { n, ctx: rng.pick([`${n} kişi yuvarlak bir masanın etrafına oturacak.`, `${n} arkadaş bir halka oluşturarak dans edecek.`]) };
  }

  const NOTES2 = [
    { id: 'baseball', answer: 362880n, build: () => buildOrder({ n: 9, ctx: '9 oyunculu bir beyzbol takımı için vuruş sırası (batting order) belirlenecek.', note: 'H1 s.53', title: 'Permütasyon · vuruş sırası' }) },
    { id: 'rank', answer: 17280n, build: () => buildRank({ g: [6, 4], names: ['erkek', 'kadın'], note: 'H1 s.54–55' }) },
    { id: 'books', answer: 6912n, build: () => buildTogether({ sizes: [4, 3, 2, 1], names: ['matematik', 'kimya', 'tarih', 'dil'], intro: 'Bayan Jones’un 10 kitabı var: 4 matematik, 3 kimya, 2 tarih ve 1 dil kitabı. Aynı konudaki kitapların birlikte durması için kitapları rafa kaç farklı biçimde dizebilir?', note: 'H1 s.56–57' }) },
    { id: 'abcd', answer: 12n, build: () => buildKPerm({ n: 4, k: 2, ctx: 'a, b, c, d harflerinden her seferinde 2 harf alınarak (sıra önemli) iki harfli diziler yazılacak.', note: 'H1 s.58' }) },
    { id: 'pepper', answer: 60n, build: () => buildWord({ word: 'PEPPER', symbols: ['P', 'E', 'R'], counts: [3, 2, 1], q: 'PEPPER sözcüğünün harflerinden kaç farklı harf dizisi elde edilir?', note: 'H1 s.59–60' }) },
    { id: 'chess', answer: 12600n, build: () => buildWord({ ctx: 'chess', symbols: ['Rus', 'ABD', 'İng', 'Bre'], counts: [4, 3, 2, 1], q: 'Kaç farklı sonuç listesi mümkündür?', note: 'H1 s.62–63' }) },
    { id: 'bridge', answer: 6n, build: () => buildCircular({ n: 4, ctx: 'Dört kişi briç oynamak için bir masanın etrafına oturuyor.', note: 'H1 s.64' }) },
  ];
  const KINDS2 = {
    order: [genOrder2, buildOrder], rank: [genRank, buildRank], kperm: [genKPerm, buildKPerm], word: [genWord, buildWord],
    together: [genTogether, buildTogether], circular: [genCircular, buildCircular],
  };
  const KIND_W2 = ['order', 'rank', 'kperm', 'kperm', 'word', 'word', 'together', 'circular'];

  PT.registerDrill({
    id: 'permutations',
    topic: '1.3',
    title: 'Permütasyonlar',
    description: 'n! sıralama, k-permütasyon P(n,k), tekrarlı harflerle kelime dizilişi n!/(n<sub>1</sub>!…n<sub>r</sub>!), gruplar bir arada duran raf/sıralama problemleri ve dairesel dizilişler (n−1)!.',
    options: [NOTES_OPT],
    NOTES: NOTES2,
    kinds: Object.keys(KINDS2),
    generate: makeGenerate(NOTES2, KINDS2, KIND_W2, 'permutations'),
  });

  // =====================================================================================================
  //  DRILL 3 · combinations
  // =====================================================================================================
  const Cs = (n, k) => `C(${n}, ${k})`;
  const barsC = (n, hl) => ({
    type: 'bars', caption: `C(${n}, j), j = 0, …, ${n}`, labels: rangeN(n + 1).map(String), values: rangeN(n + 1).map((j) => Number(Cb(n, j))),
    valueLabels: rangeN(n + 1).map((j) => fmt(Cb(n, j))), decimals: 0, highlight: hl === undefined ? [] : [hl],
  });

  // ---- committee
  function buildCommittee(p) {
    const { n, k } = p;
    const total = Cb(n, k);
    must(total, subsetCount(n, k), 'C(n,k) (enumSubsets)');
    must(total, K.P(n, k) / fact(k), 'C(n,k) = P(n,k)/k!');
    const ord = K.P(n, k);
    const steps = [
      pick({
        prompt: 'Komitede üyelerin sırası/görevi yok. Bu durumda hangi sayım uygundur?',
        right: { h: 'Kombinasyon (sıra önemsiz): C(n, k)' },
        wrong: [{ h: 'Permütasyon (sıra önemli): P(n, k)' }, { h: 'n! (herkes sıralanır)' }, { h: 'n<sup>k</sup> (tekrarlı seçim)' }],
        explain: 'Aynı kişilerden oluşan komite, kişiler hangi sırayla seçilirse seçilsin aynı komitedir: sıra önemsizse kombinasyon kullanılır (Week 1 s.65–66).',
      }),
      num({
        prompt: `Önce sıranın önemli olduğu durumu sayalım: ${n} kişiden sırayla ${k} kişi seçmenin yolu P(${n}, ${k}) kaçtır?`,
        fields: [{ label: `P(${n}, ${k})`, answer: ord }],
        explain: `${rangeN(k).map((i) => n - i).join(' · ')} = <b>${fmt(ord)}</b>.`,
      }),
      num({
        prompt: `Aynı ${k} kişi kaç farklı sırada seçilebilir? (k!)`,
        fields: [{ label: `${k}!`, answer: fact(k) }],
        explain: `${k}! = <b>${fact(k)}</b>: aynı komiteyi veren sıralı seçim sayısı.`,
      }),
      num({
        prompt: p.ctx,
        fields: [{ label: Cs(n, k), answer: total }],
        explain: `C(${n}, ${k}) = P(${n}, ${k}) / ${k}! = ${fmt(ord)} / ${fact(k)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: barsC(n, k),
      }),
      pick({
        prompt: `Neden C(${n}, ${k}) = C(${n}, ${n - k}) eşitliği doğrudur?`,
        right: { h: `${k} kişiyi seçmek, seçilmeyen ${n - k} kişiyi seçmekle bire bir eşleşir.` },
        wrong: [{ h: 'Her ikisi de n!’e bölünür.' }, { h: 'k ve n−k her zaman eşittir.' }, { h: 'Çünkü n!/(k!(n−k)!) yalnızca k ≤ n/2 için tanımlıdır.' }],
        explain: `C(n,k) = n!/(k!(n−k)!) ifadesi k ↔ n−k değişiminde simetriktir: C(${n}, ${k}) = C(${n}, ${n - k}) = ${fmt(total)}.`,
      }),
    ];
    return {
      title: 'Kombinasyon · komite',
      statement: `<p>${p.ctx}${p.note ? ref(p.note) : ''}</p>`,
      viz: barsC(n),
      steps,
      solution: `<b>C(${n}, ${k}) = ${fmt(total)}</b>`,
      data: { drill: 'combinations', kind: 'committee', params: { n, k }, answer: total.toString() },
    };
  }
  function genCommittee(rng) {
    const n = rng.int(6, 14), k = rng.int(2, 5);
    if (k > n - 2) return null;
    return { n, k, ctx: `${n} kişilik bir gruptan, görev ayrımı olmayan ${k} kişilik bir komite seçilecek. Kaç farklı komite oluşturulabilir?` };
  }

  // ---- pair (two specific persons together / not together)
  function buildPair(p) {
    const { n, k, mode } = p;
    const all = Cb(n, k), tog = Cb(n - 2, k - 2), apart = all - tog;
    // enumeration: persons 0 and 1
    let cT = 0n, cA = 0n;
    K.enumSubsets(n, k, (s) => {
      const both = s.includes(0) && s.includes(1);
      if (both) cT++; else cA++;
    });
    must(tog, cT, 'birlikte (enumerasyon)');
    must(apart, cA, 'birlikte değil (enumerasyon)');
    const asked = mode === 'together' ? tog : apart;
    const steps = [];
    steps.push(pick({
      prompt: mode === 'together'
        ? 'A ve B komitede <b>birlikte</b> olmak zorunda. Kalan üyeler nasıl seçilir?'
        : 'A ve B <b>birlikte</b> komitede olmasın (biri olabilir, ikisi birden olamaz). Hangi yöntem doğrudur?',
      right: mode === 'together'
        ? { h: `A ve B zaten komitede; kalan ${n - 2} kişiden ${k - 2} kişi seçilir: C(${n - 2}, ${k - 2})` }
        : { h: `Tümleyen: tüm komiteler − A ve B'nin birlikte olduğu komiteler = C(${n}, ${k}) − C(${n - 2}, ${k - 2})` },
      wrong: mode === 'together'
        ? [{ h: `C(${n}, ${k}) / 2` }, { h: `C(${n - 2}, ${k})` }, { h: `2 · C(${n - 2}, ${k - 2})` }]
        : [{ h: `C(${n - 2}, ${k})` }, { h: `C(${n}, ${k}) − 2` }, { h: `C(${n}, ${k}) / 2` }],
      explain: mode === 'together'
        ? 'İki üye sabit olduğundan geriye n−2 kişi ve k−2 boş yer kalır.'
        : 'Doğrudan saymak (yalnız A / yalnız B / ikisi de değil) da mümkündür; tümleyen daha kısadır.',
      viz: barsC(n, k),
    }));
    steps.push(num({
      prompt: `Kısıtsız kaç ${k} kişilik komite vardır?`,
      fields: [{ label: Cs(n, k), answer: all }],
      explain: `C(${n}, ${k}) = <b>${fmt(all)}</b>.`,
    }));
    if (mode === 'together') {
      steps.push(num({
        prompt: p.q,
        fields: [{ label: `A ve B birlikte`, answer: tog }],
        explain: `C(${n - 2}, ${k - 2}) = <b>${fmt(tog)}</b>.`,
        result: true,
      }));
      steps.push(num({
        prompt: 'Kontrol: A ve B’nin <b>birlikte olmadığı</b> komiteler (tümleyen) kaç tanedir?',
        fields: [{ label: 'Birlikte değil', answer: apart }],
        explain: `${fmt(all)} − ${fmt(tog)} = <b>${fmt(apart)}</b>.`,
      }));
    } else {
      steps.push(num({
        prompt: `A ve B'nin ikisinin de bulunduğu komite sayısı kaçtır?`,
        fields: [{ label: Cs(n - 2, k - 2), answer: tog }],
        explain: `C(${n - 2}, ${k - 2}) = <b>${fmt(tog)}</b>.`,
      }));
      steps.push(num({
        prompt: p.q,
        fields: [{ label: 'Birlikte değil', answer: apart }],
        explain: `${fmt(all)} − ${fmt(tog)} = <b>${fmt(apart)}</b>.`,
        result: true,
      }));
    }
    steps.push(pick({
      prompt: 'Tümleyen yöntemi hangi durumda özellikle kullanışlıdır?',
      right: { h: 'İstenen durum “değil” ile ifade edilince; tüm durumlardan istenmeyeni çıkarmak daha az durum sayımı gerektirir.' },
      wrong: [{ h: 'Her zaman yanlıştır; doğrudan sayılmalıdır.' }, { h: 'Sadece k = n/2 iken.' }, { h: 'Sıra önemli olduğunda.' }],
      explain: `Burada tümleyen: ${fmt(all)} − ${fmt(tog)} = ${fmt(apart)}.`,
    }));
    return {
      title: 'Kombinasyon · iki kişi birlikte / birlikte değil',
      statement: `<p>${n} kişilik bir gruptan ${k} kişilik bir komite seçilecek. A ve B gruptaki belirli iki kişidir. ${p.q}</p>`,
      viz: barsC(n),
      steps,
      solution: `<b>${fmt(asked)}</b>`,
      data: { drill: 'combinations', kind: 'pair', params: { n, k, mode }, answer: asked.toString() },
    };
  }
  function genPair(rng) {
    const n = rng.int(6, 12), k = rng.int(3, 5);
    if (k > n - 2) return null;
    const mode = rng.pick(['together', 'apart']);
    return { n, k, mode, q: mode === 'together' ? 'A ve B’nin ikisinin de bulunduğu kaç farklı komite vardır?' : 'A ve B’nin ikisinin birden bulunmadığı kaç farklı komite vardır?' };
  }

  // ---- feud (gendered committee, 2 feuding persons)
  function buildFeud(p) {
    const { a, b, w, m, feudIn } = p; // a women, b men; committee w women + m men; feuding pair is among 'feudIn' group
    const base = Cb(a, w) * Cb(b, m);
    const both = feudIn === 'men' ? Cb(a, w) * Cb(b - 2, m - 2) : Cb(a - 2, w - 2) * Cb(b, m);
    const ans = base - both;
    const A = 'kadın', B = 'erkek', Ap = 'kadınlar', Bp = 'erkekler';
    // enumeration
    let cb = 0n, ca = 0n;
    K.enumSubsets(a, w, (ws) => K.enumSubsets(b, m, (ms) => {
      cb++;
      const feud = feudIn === 'men' ? ms.includes(0) && ms.includes(1) : ws.includes(0) && ws.includes(1);
      if (!feud) ca++;
    }));
    must(base, cb, 'küs: kısıtsız toplam (enumerasyon)');
    must(ans, ca, 'küs: sonuç (enumerasyon)');
    // second closed form by cases (neither / exactly one)
    const alt = feudIn === 'men'
      ? Cb(a, w) * (Cb(b - 2, m) + 2n * Cb(b - 2, m - 1))
      : (Cb(a - 2, w) + 2n * Cb(a - 2, w - 1)) * Cb(b, m);
    must(ans, alt, 'küs: durumlara ayırma');
    const grp = feudIn === 'men' ? B : A;
    const steps = [
      pick({
        prompt: `Komitede ${w} ${A} ve ${m} ${B} olacak. Kısıt olmasaydı hangi hesap doğru olurdu?`,
        right: { h: `${Cs(a, w)} · ${Cs(b, m)}`, v: base },
        wrong: [{ h: `${Cs(a + b, w + m)}`, v: Cb(a + b, w + m) }, { h: `${Cs(a, w)} + ${Cs(b, m)}`, v: Cb(a, w) + Cb(b, m) }, { h: `${Cs(a, m)} · ${Cs(b, w)}`, v: Cb(a, m) * Cb(b, w) }],
        explain: `Önce ${Ap} arasından ${w}, sonra ${Bp} arasından ${m} kişi seçilir: iki ardışık aşama → çarpılır. (Tüm ${a + b} kişiden ${w + m} seçmek cinsiyet dağılımını garanti etmez.)`,
      }),
      num({
        prompt: `Kısıt yokken kaç farklı komite (${w} ${A}, ${m} ${B}) oluşturulabilir?`,
        fields: [{ label: 'Kısıtsız', answer: base }],
        explain: `${Cs(a, w)} · ${Cs(b, m)} = ${fmt(Cb(a, w))} · ${fmt(Cb(b, m))} = <b>${fmt(base)}</b>.`,
      }),
      num({
        prompt: `Şimdi ${grp} grubundaki belirli iki kişi küs ve birlikte komitede <b>bulunmak istemiyor</b>. Önce, o ikisinin <b>birlikte bulunduğu</b> komiteleri say.`,
        fields: [{ label: 'Küs ikisi birlikte', answer: both }],
        hint: feudIn === 'men' ? `İkisi komitede: kalan ${b - 2} erkekten ${m - 2} kişi seçilir.` : `İkisi komitede: kalan ${a - 2} kadından ${w - 2} kişi seçilir.`,
        explain: feudIn === 'men'
          ? `${Cs(a, w)} · ${Cs(b - 2, m - 2)} = ${fmt(Cb(a, w))} · ${fmt(Cb(b - 2, m - 2))} = <b>${fmt(both)}</b>.`
          : `${Cs(a - 2, w - 2)} · ${Cs(b, m)} = ${fmt(Cb(a - 2, w - 2))} · ${fmt(Cb(b, m))} = <b>${fmt(both)}</b>.`,
      }),
      num({
        prompt: `${grp[0].toUpperCase() + grp.slice(1)} grubundaki küs iki kişinin birlikte bulunmadığı kaç komite vardır?`,
        fields: [{ label: 'Küs yok', answer: ans }],
        explain: `${fmt(base)} − ${fmt(both)} = <b>${fmt(ans)}</b>. Aynı sonuç durumlara ayırarak da bulunur: ikisi de yok + yalnız biri var = ${feudIn === 'men'
          ? `${Cs(a, w)} · [${Cs(b - 2, m)} + 2·${Cs(b - 2, m - 1)}] = ${fmt(Cb(a, w))} · ${fmt(Cb(b - 2, m) + 2n * Cb(b - 2, m - 1))}`
          : `[${Cs(a - 2, w)} + 2·${Cs(a - 2, w - 1)}] · ${Cs(b, m)} = ${fmt(Cb(a - 2, w) + 2n * Cb(a - 2, w - 1))} · ${fmt(Cb(b, m))}`} = ${fmt(alt)}.`,
        result: true,
        viz: { type: 'matrix', caption: 'Komite sayıları', corner: '', rowLabels: ['sayı'], colLabels: ['kısıtsız', 'küsler birlikte', 'küs yok'], cells: [[fmt(base), fmt(both), fmt(ans)]], cls: [['', 'm', 'hl']] },
      }),
      pick({
        prompt: 'Küs kişiler için neden bölme değil çıkarma kullanılır?',
        right: { h: 'İstenmeyen komiteler (ikisi birlikte) kısıtsız sayının bir alt kümesidir; onları çıkarırız.' },
        wrong: [{ h: 'İstenmeyen komiteler tüm komitelerin yarısıdır, bu yüzden ikiye bölünür.' }, { h: 'Her küs kişi için ayrı C(n,k) toplanır.' }, { h: 'Çıkarma yerine çarpma gerekir.' }],
        explain: 'Kısıtsız sayıdan, kısıt çiğneyen durumların sayısı çıkarılır (tümleyen yöntemi).',
      }),
    ];
    return {
      title: 'Kombinasyon · cinsiyet dağılımı ve küs iki kişi',
      statement: `<p>${a} ${A} ve ${b} ${B} arasından ${w} ${A} ve ${m} ${B} içeren komiteler kurulacak. (a) Kaç farklı komite oluşturulabilir? (b) ${grp} grubundaki belirli iki kişi küs olup birlikte komitede bulunmayı reddediyorsa kaç farklı komite oluşturulabilir?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>(a) ${fmt(base)} · (b) ${fmt(ans)}</b>`,
      data: { drill: 'combinations', kind: 'feud', params: { a, b, w, m, feudIn }, answer: ans.toString(), answerBase: base.toString() },
    };
  }
  function genFeud(rng) {
    const a = rng.int(3, 6), b = rng.int(4, 8), w = rng.int(1, 3), m = rng.int(2, 4);
    const feudIn = rng.pick(['men', 'men', 'women']);
    if (w > a || m > b) return null;
    if (feudIn === 'men' && (b < 3 || m < 2)) return null;
    if (feudIn === 'women' && (a < 3 || w < 2)) return null;
    return { a, b, w, m, feudIn };
  }

  // ---- gender distribution + at least one woman
  function buildGender(p) {
    const { a, b, k, i } = p;
    const n = a + b;
    const exact = Cb(a, i) * Cb(b, k - i);
    const none = Cb(b, k);
    const atLeast = Cb(n, k) - none;
    const dist = rangeN(k + 1).map((j) => Cb(a, j) * Cb(b, k - j));
    let cE = 0n, cL = 0n, cAll = 0n;
    K.enumSubsets(n, k, (s) => {
      const wc = s.filter((x) => x < a).length;
      cAll++;
      if (wc === i) cE++;
      if (wc >= 1) cL++;
    });
    must(exact, cE, 'tam i kadın (enumerasyon)');
    must(atLeast, cL, 'en az bir kadın (enumerasyon)');
    must(dist.reduce((x, y) => x + y, 0n), cAll, 'dağılım toplamı = C(n,k)');
    const distViz = { type: 'bars', caption: `Komitedeki kadın sayısına göre komite sayısı (j = 0, …, ${k})`, labels: rangeN(k + 1).map(String), values: dist.map(Number), valueLabels: dist.map(fmt), decimals: 0, highlight: [i] };
    const steps = [
      pick({
        prompt: `${a} kadın ve ${b} erkek arasından ${k} kişilik komitede <b>tam ${i} kadın</b> olsun. Hangi hesap doğrudur?`,
        right: { h: `${Cs(a, i)} · ${Cs(b, k - i)}`, v: exact },
        wrong: [{ h: `${Cs(n, k)}`, v: Cb(n, k) }, { h: `${Cs(a, i)} + ${Cs(b, k - i)}`, v: Cb(a, i) + Cb(b, k - i) }, { h: `${Cs(a, k - i)} · ${Cs(b, i)}`, v: Cb(a, k - i) * Cb(b, i) }],
        explain: `Kadınlar arasından ${i}, erkekler arasından ${k - i} kişi seçilir (ardışık aşamalar): C(${a}, ${i}) · C(${b}, ${k - i}).`,
      }),
      num({
        prompt: `Tam ${i} kadın içeren komite sayısı kaçtır?`,
        fields: [{ label: 'Tam ' + i + ' kadın', answer: exact }],
        explain: `${fmt(Cb(a, i))} · ${fmt(Cb(b, k - i))} = <b>${fmt(exact)}</b>.`,
        viz: distViz,
      }),
      num({
        prompt: `Hiç kadın içermeyen (yalnızca erkeklerden oluşan) ${k} kişilik komite sayısı kaçtır?`,
        fields: [{ label: Cs(b, k), answer: none }],
        explain: `C(${b}, ${k}) = <b>${fmt(none)}</b>.`,
      }),
      num({
        prompt: `En az bir kadın içeren ${k} kişilik komite sayısı kaçtır? (Tümleyeni kullan.)`,
        fields: [{ label: 'En az 1 kadın', answer: atLeast }],
        hint: 'Tüm komiteler − hiç kadın olmayanlar.',
        explain: `C(${n}, ${k}) − C(${b}, ${k}) = ${fmt(Cb(n, k))} − ${fmt(none)} = <b>${fmt(atLeast)}</b>. Doğrudan toplam: ${dist.slice(1).map(fmt).join(' + ')} = ${fmt(atLeast)}.`,
        result: true,
      }),
      pick({
        prompt: 'Bütün j değerleri için C(a, j)·C(b, k−j) toplamı neye eşittir?',
        right: { h: `C(${n}, ${k}) = ${fmt(Cb(n, k))} (tüm komiteler)`, v: Cb(n, k) },
        wrong: [{ h: `C(${a}, ${k}) + C(${b}, ${k})`, v: Cb(a, k) + Cb(b, k) }, { h: `2${U(k)}`, v: 2n ** BigInt(k) }, { h: `${fact(k)}`, v: fact(k) }],
        explain: `Her komitenin tam bir kadın sayısı j vardır; j üzerinden toplam bütün komiteleri verir: ${dist.map(fmt).join(' + ')} = ${fmt(Cb(n, k))}.`,
        viz: distViz,
      }),
    ];
    return {
      title: 'Kombinasyon · cinsiyet dağılımı, “en az bir”',
      statement: `<p>Bir grupta ${a} kadın ve ${b} erkek var. Bu gruptan ${k} kişilik bir komite seçilecek. (a) Komitede tam ${i} kadın olması kaç biçimde olabilir? (b) Komitede <b>en az bir kadın</b> olması kaç biçimde olabilir?</p>`,
      viz: distViz,
      steps,
      solution: `<b>(a) ${fmt(exact)} · (b) ${fmt(atLeast)}</b>`,
      data: { drill: 'combinations', kind: 'gender', params: { a, b, k, i }, answer: atLeast.toString(), answerExact: exact.toString() },
    };
  }
  function genGender(rng) {
    const a = rng.int(3, 7), b = rng.int(3, 8), k = rng.int(3, 5);
    if (a + b > 13 || k > a + b - 2) return null;
    const i = rng.int(1, Math.min(a, k - 1));
    if (k - i > b) return null;
    return { a, b, k, i };
  }

  // ---- identity: Pascal
  function buildIdentity(p) {
    const { a, b, variant } = p;
    const dbl = variant === 'double';
    const n = dbl ? a + 2 : a + 1;
    const r = dbl ? b + 2 : b + 1;
    const lhs = dbl ? Cb(a, b) + 2n * Cb(a, b + 1) + Cb(a, b + 2) : Cb(a, b) + Cb(a, b + 1);
    must(lhs, Cb(n, r), 'özdeşlik: sol taraf = C(n,r)');
    if (dbl) {
      must(Cb(a, b) + Cb(a, b + 1), Cb(a + 1, b + 1), 'Pascal 1');
      must(Cb(a, b + 1) + Cb(a, b + 2), Cb(a + 1, b + 2), 'Pascal 2');
      must(Cb(a + 1, b + 1) + Cb(a + 1, b + 2), Cb(a + 2, b + 2), 'Pascal 3');
    } else {
      must(Cb(a, b) + Cb(a, b + 1), Cb(a + 1, b + 1), 'Pascal');
    }
    const lhsTxt = dbl ? `${Cs(a, b)} + 2·${Cs(a, b + 1)} + ${Cs(a, b + 2)}` : `${Cs(a, b)} + ${Cs(a, b + 1)}`;
    const rows = dbl ? [a, a + 1, a + 2] : [a, a + 1];
    const cols = dbl ? [b, b + 1, b + 2] : [b, b + 1];
    const tri = (hl) => ({
      type: 'matrix', caption: 'Pascal üçgeninden bir kesit: C(n, r)', corner: 'n \\ r', colLabels: cols, rowLabels: rows,
      cells: rows.map((nn) => cols.map((rr) => (rr <= nn ? fmt(Cb(nn, rr)) : '—'))),
      cls: rows.map((nn) => cols.map((rr) => (hl && hl(nn, rr) ? 'hl' : ''))),
    });
    const steps = [
      pick({
        prompt: 'Toplamı tek bir C(n, r) biçimine getirmek için hangi özdeşlik kullanılır?',
        right: { h: 'Pascal özdeşliği: C(n, r) = C(n−1, r−1) + C(n−1, r)' },
        wrong: [{ h: 'C(n, r) = C(n, n−r)' }, { h: 'C(n, r) = n! / (r! (n−r)!)' }, { h: 'C(n, r) · C(r, 1) = n · C(n−1, r−1)' }],
        explain: 'Yan yana iki bitişik binom katsayısının toplamı, bir alttaki satırın ilgili katsayısıdır (Week 1 s.71–73).',
        vizDuring: tri(null),
      }),
    ];
    if (dbl) {
      steps.push(num({
        prompt: `${Cs(a, b)} + ${Cs(a, b + 1)} = C(n<sub>1</sub>, r<sub>1</sub>) ve ${Cs(a, b + 1)} + ${Cs(a, b + 2)} = C(n<sub>2</sub>, r<sub>2</sub>) olacak şekilde (n<sub>1</sub>, r<sub>1</sub>) ve (n<sub>2</sub>, r<sub>2</sub>) yaz. (Orta terim ikiye bölünür: 2·${Cs(a, b + 1)} = ${Cs(a, b + 1)} + ${Cs(a, b + 1)}.)`,
        fields: [{ label: 'n<sub>1</sub>', answer: a + 1 }, { label: 'r<sub>1</sub>', answer: b + 1 }, { label: 'n<sub>2</sub>', answer: a + 1 }, { label: 'r<sub>2</sub>', answer: b + 2 }],
        explain: `Pascal: ${Cs(a, b)} + ${Cs(a, b + 1)} = ${Cs(a + 1, b + 1)} ve ${Cs(a, b + 1)} + ${Cs(a, b + 2)} = ${Cs(a + 1, b + 2)}.`,
        viz: tri((nn, rr) => nn === a + 1 && (rr === b + 1 || rr === b + 2)),
      }));
      steps.push(num({
        prompt: `Şimdi ${Cs(a + 1, b + 1)} + ${Cs(a + 1, b + 2)} toplamı bir kez daha Pascal ile tek terime iner: C(n, r). Sonucu (r ≤ n/2 olacak biçimde) yaz.`,
        fields: [{ label: 'n', answer: n }, { label: 'r', answer: r }],
        explain: `${Cs(a + 1, b + 1)} + ${Cs(a + 1, b + 2)} = ${Cs(a + 2, b + 2)} → <b>n = ${n}, r = ${r}</b>. (C(${n}, ${n - r}) de aynı değerdir; r ≤ n/2 ile tek cevap seçilir.)`,
        result: true,
        viz: tri((nn, rr) => nn === a + 2 && rr === b + 2),
      }));
    } else {
      steps.push(num({
        prompt: `${lhsTxt} = C(n, r) olacak şekilde n ve r'yi yaz (r ≤ n/2).`,
        fields: [{ label: 'n', answer: n }, { label: 'r', answer: r }],
        explain: `${Cs(a, b)} + ${Cs(a, b + 1)} = ${Cs(a + 1, b + 1)} → <b>n = ${n}, r = ${r}</b>.`,
        result: true,
        viz: tri((nn, rr) => nn === a + 1 && rr === b + 1),
      }));
    }
    steps.push(num({
      prompt: `Kontrol: ifadenin sayısal değeri nedir? (${lhsTxt})`,
      fields: [{ label: 'Değer', answer: lhs }],
      hint: 'C(n, r) değerini ya da her terimi ayrı hesapla.',
      explain: `${dbl ? `${fmt(Cb(a, b))} + 2·${fmt(Cb(a, b + 1))} + ${fmt(Cb(a, b + 2))}` : `${fmt(Cb(a, b))} + ${fmt(Cb(a, b + 1))}`} = <b>${fmt(lhs)}</b> = ${Cs(n, r)}.`,
    }));
    steps.push(pick({
      prompt: `${Cs(n, r)} = ${Cs(n, n - r)} olduğuna göre neden “r ≤ n/2” şartı konuldu?`,
      right: { h: 'Aksi halde iki farklı r değeri (r ve n−r) aynı değeri verir ve cevap tek olmaz.' },
      wrong: [{ h: 'r > n/2 için C(n, r) tanımsızdır.' }, { h: 'Pascal özdeşliği yalnızca r ≤ n/2 için doğrudur.' }, { h: 'r ≤ n/2 olunca C(n, r) daha küçük olur.' }],
      explain: `Simetri: C(${n}, ${r}) = C(${n}, ${n - r}); soruyu tek cevaplı yapmak için küçük olan r seçildi.`,
    }));
    return {
      title: 'Kombinasyon · binom katsayısı özdeşlikleri',
      statement: `<p>Pascal özdeşliğini kullanarak <b>${lhsTxt} = C(n, r)</b> eşitliğini sağlayan n ve r tamsayılarını bul (r ≤ n/2 olacak biçimde).${p.note ? ref(p.note) : ''}</p>`,
      viz: tri(null),
      steps,
      solution: `<b>n = ${n}, r = ${r}</b> (değer ${fmt(lhs)})`,
      data: { drill: 'combinations', kind: 'identity', params: { a, b, variant }, answer: `${n},${r}`, value: lhs.toString() },
    };
  }
  function genIdentity(rng) {
    const variant = rng.pick(['pascal', 'double']);
    const b = rng.int(1, 5);
    const a = rng.int(2 * b + 2, 14);
    const n = variant === 'double' ? a + 2 : a + 1, r = variant === 'double' ? b + 2 : b + 1;
    if (2 * r > n) return null;
    // sporadic coincidence guard: no other (n', r'), 2 ≤ r' ≤ n'/2, with the same value
    const v = variant === 'double' ? Cb(a, b) + 2n * Cb(a, b + 1) + Cb(a, b + 2) : Cb(a, b) + Cb(a, b + 1);
    for (let r2 = 2; r2 <= 12; r2++) for (let n2 = 2 * r2; n2 <= 400; n2++) {
      const c = Cb(n2, r2);
      if (c > v) break;
      if (c === v && !(n2 === n && r2 === r)) return null;
    }
    return { a, b, variant };
  }

  // ---- binomial theorem
  function polyPow(p, q, n) {
    // coefficients of (p x + q y)^n in x^i y^(n-i), by repeated multiplication
    let poly = [1n];
    for (let t = 0; t < n; t++) {
      const next = Array(poly.length + 1).fill(0n);
      poly.forEach((c, i) => { next[i + 1] += c * BigInt(p); next[i] += c * BigInt(q); }); // index = power of x
      poly = next;
    }
    return poly; // poly[i] = coefficient of x^i y^(n-i)
  }
  function buildBinomial(p) {
    const { n, pc, qc, i } = p;
    const coef = Cb(n, i) * BigInt(pc) ** BigInt(i) * BigInt(qc) ** BigInt(n - i);
    const poly = polyPow(pc, qc, n);
    must(coef, poly[i], 'binom katsayısı (polinom çarpımı)');
    const sumC = BigInt(pc + qc) ** BigInt(n);
    must(sumC, poly.reduce((x, y) => x + y, 0n), 'katsayılar toplamı (polinom)');
    const expr = `(${pc === 1 ? '' : pc}x ${qc < 0 ? '−' : '+'} ${Math.abs(qc) === 1 ? '' : Math.abs(qc)}y)${U(n)}`;
    const part = BigInt(pc) ** BigInt(i) * BigInt(qc) ** BigInt(n - i);
    const viz = {
      type: 'matrix', caption: `C(${n}, j), j = 0 … ${n} (vurgulu: j = ${i})`, corner: '', colLabels: rangeN(n + 1), rowLabels: ['C(n, j)'],
      cells: [rangeN(n + 1).map((j) => String(Cb(n, j)))], cls: [rangeN(n + 1).map((j) => (j === i ? 'hl' : ''))],
    };
    const steps = [
      pick({
        prompt: `(px + qy)<sup>n</sup> açılımında x<sup>i</sup> y<sup>n−i</sup> teriminin katsayısı hangisidir?`,
        right: { h: `C(n, i) · p<sup>i</sup> · q<sup>n−i</sup>` },
        wrong: [{ h: `C(n, i) · (p + q)<sup>n</sup>` }, { h: `C(n, i) + p<sup>i</sup> + q<sup>n−i</sup>` }, { h: `C(n, i) · p<sup>n−i</sup> · q<sup>i</sup>` }],
        explain: 'Binom teoremi: (x+y)<sup>n</sup> = Σ C(n,k) x<sup>k</sup> y<sup>n−k</sup>; (px) ve (qy) için p<sup>i</sup>, q<sup>n−i</sup> katsayıya girer (Week 1 s.74).',
        vizDuring: viz,
      }),
      num({
        prompt: `${expr} açılımında x<sup>${i}</sup> y<sup>${n - i}</sup> için önce binom katsayısı C(${n}, ${i}) kaçtır?`,
        fields: [{ label: Cs(n, i), answer: Cb(n, i) }],
        explain: `C(${n}, ${i}) = <b>${Cb(n, i)}</b>.`,
        viz,
      }),
      num({
        prompt: `p<sup>${i}</sup> · q<sup>${n - i}</sup> değeri nedir? (p = ${pc}, q = ${qc}; işarete dikkat)`,
        fields: [{ label: `${pc}${U(i)} · (${qc})${U(n - i)}`, answer: part }],
        explain: `${pc}${U(i)} = ${BigInt(pc) ** BigInt(i)}, (${qc})${U(n - i)} = ${BigInt(qc) ** BigInt(n - i)} → <b>${part}</b>.`,
      }),
      num({
        prompt: `${expr} açılımında <b>x<sup>${i}</sup> y<sup>${n - i}</sup></b> teriminin katsayısı kaçtır?`,
        fields: [{ label: 'Katsayı', answer: coef }],
        explain: `${Cb(n, i)} · ${part} = <b>${coef}</b>.${NOTE_NO}`,
        result: true,
      }),
      num({
        prompt: `<b>Kontrol.</b> Bütün katsayıların toplamı (x = y = 1 yazınca) kaçtır?`,
        fields: [{ label: 'Katsayılar toplamı', answer: sumC }],
        hint: 'x = y = 1 yazınca ifade (p + q)<sup>n</sup> olur.',
        explain: `(${pc} + (${qc}))${U(n)} = ${pc + qc}${U(n)} = <b>${sumC}</b>. Polinom çarpımıyla da aynı.`,
      }),
      pick({
        prompt: 'q negatif olduğunda katsayının işareti nasıl belirlenir?',
        right: { h: `İşaret (−1)<sup>n−i</sup> ile belirlenir: y'nin kuvveti tek ise katsayı negatiftir.` },
        wrong: [{ h: 'Katsayı her zaman pozitiftir.' }, { h: 'İşaret yalnızca n çift mi tek mi ona bağlıdır.' }, { h: 'İşareti C(n, i) belirler.' }],
        explain: `Bu soruda y'nin kuvveti ${n - i}: ${qc < 0 ? ((n - i) % 2 === 0 ? 'çift, katsayı pozitif' : 'tek, katsayı negatif') : 'q pozitif, katsayı pozitif'}.`,
      }),
    ];
    return {
      title: 'Kombinasyon · binom teoremi',
      statement: `<p><b>${expr}</b> açılımında x<sup>${i}</sup> y<sup>${n - i}</sup> teriminin katsayısı kaçtır? <span class="note">(Binom teoremi: H1 s.74; sayısal örnekler notlarda yok)</span></p>`,
      viz,
      steps,
      solution: `<b>C(${n}, ${i}) · ${pc}${U(i)} · (${qc})${U(n - i)} = ${coef}</b>`,
      data: { drill: 'combinations', kind: 'binomial', params: { n, pc, qc, i }, answer: coef.toString() },
    };
  }
  function genBinomial(rng) {
    const n = rng.int(4, 8);
    const pc = rng.pick([1, 2, 3]);
    const qc = rng.pick([1, -1, 2, -2, 3, -3]);
    const i = rng.int(1, n - 1);
    if (pc + qc === 0) return null;
    const coef = Cb(n, i) * BigInt(pc) ** BigInt(i) * BigInt(qc) ** BigInt(n - i);
    const ab = coef < 0n ? -coef : coef;
    if (ab > 20000n || ab < 10n) return null;
    return { n, pc, qc, i };
  }

  const NOTES3 = [
    { id: 'committee-20-3', answer: 1140n, build: () => buildCommittee({ n: 20, k: 3, ctx: '20 kişilik bir gruptan 3 kişilik bir komite kurulacak. Kaç farklı komite mümkündür?', note: 'H1 s.67–68' }) },
    { id: 'feud-5w7m', answer: 300n, build: () => buildFeud({ a: 5, b: 7, w: 2, m: 3, feudIn: 'men', note: 'H1 s.69–70' }) },
    { id: 'identity-13-5', answer: 'n=15, r=7', build: () => buildIdentity({ a: 13, b: 5, variant: 'double', note: 'H1 s.72–73' }) },
  ];
  const KINDS3 = {
    committee: [genCommittee, buildCommittee], pair: [genPair, buildPair], feud: [genFeud, buildFeud],
    gender: [genGender, buildGender], identity: [genIdentity, buildIdentity], binomial: [genBinomial, buildBinomial],
  };
  const KIND_W3 = ['committee', 'pair', 'feud', 'feud', 'gender', 'gender', 'identity', 'binomial'];

  PT.registerDrill({
    id: 'combinations',
    topic: '1.4',
    title: 'Kombinasyonlar ve binom teoremi',
    description: 'C(n,k) ile komite sayımı; iki kişi birlikte / birlikte değil, küs iki kişi, cinsiyet dağılımı ve “en az bir” (tümleyen); binom katsayısı özdeşlikleri (Pascal) ve (px+qy)<sup>n</sup> açılımında terim katsayısı.',
    options: [NOTES_OPT],
    NOTES: NOTES3,
    kinds: Object.keys(KINDS3),
    generate: makeGenerate(NOTES3, KINDS3, KIND_W3, 'combinations'),
  });
})();
