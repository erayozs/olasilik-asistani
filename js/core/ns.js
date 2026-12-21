/* Global namespace + topic metadata + registries.
   Loaded FIRST. All other scripts attach to window.PT. Classic scripts (no ES modules) so
   index.html works when opened directly from disk (file://).

   Kapsam: END252E (Theory of Probability) — Week 1 – Week 10 ders notlarının tamamı.
   Bölüm 1–3 (3.7'ye kadar) = 1. Vize kapsamı; 3.8 Independent Events + Bölüm 4–5 = 2. Vize konuları.
   'page' alanı: "H<n> s.<a>–<b>" = Week n PDF'inin sayfa aralığı (PDF sayfa numarası, slayt numarası değil). */
(function () {
  const PT = (window.PT = window.PT || {});

  // ---- Dil / language: 'tr' | 'en'. Tercih localStorage 'prob.lang'; testler PT_LANG=en ile PT.lang'ı önceden verir.
  // İçerik/alıştırma/anlatım dosyalarının İngilizce kopyaları js/<content|drills|walks>/en/<ad>.js (index.html yükleyicisi seçer).
  if (!PT.lang) {
    let l = null;
    try { l = window.localStorage && localStorage.getItem('prob.lang'); } catch (e) { /* ignore */ }
    PT.lang = l === 'en' ? 'en' : 'tr';
  }
  PT.L = (tr, en) => (PT.lang === 'en' && en != null ? en : tr);
  PT.setLang = function (l) {
    try { localStorage.setItem('prob.lang', l); } catch (e) { /* ignore */ }
    location.reload();
  };

  // drills: ids of generated exercises shown on the topic page (registered by js/drills/*.js)
  PT.topics = [
    // ---- Bölüm 1 · Örnek Uzay ve Sayma (Week 1–2)
    { id: '1.1', ch: 1, title: 'Örnek uzay ve olaylar (Sample space, events)', en: 'Sample space and events', page: 'H1 s.16–28; H2 s.43–55', drills: ['events-dice'] },
    { id: '1.2', ch: 1, title: 'Sayma: temel prensip (Basic principle of counting)', en: 'Basic principle of counting', page: 'H1 s.29–48; H2 s.15–23', drills: ['counting-principle'] },
    { id: '1.3', ch: 1, title: 'Permütasyonlar (Permutations)', en: 'Permutations', page: 'H1 s.49–64', drills: ['permutations'] },
    { id: '1.4', ch: 1, title: 'Kombinasyonlar ve binom teoremi (Combinations)', en: 'Combinations and binomial theorem', page: 'H1 s.65–76', drills: ['combinations'] },
    { id: '1.5', ch: 1, title: 'Multinomial katsayılar', en: 'Multinomial coefficients', page: 'H1 s.77–87; H2 s.1–4', drills: ['multinomial'] },
    { id: '1.6', ch: 1, title: 'Denklemlerin tamsayı çözümleri (Integer solutions)', en: 'Integer solutions of equations', page: 'H1 s.88–97; H2 s.5–14', drills: ['int-solutions'] },
    { id: '1.7', ch: 1, title: 'Karma sayma örnekleri', en: 'Mixed counting examples', page: 'H1 s.98–106; H2 s.24–41', drills: ['seating', 'lattice-paths'] },
    // ---- Bölüm 2 · Olasılığın Aksiyomları (Week 2–3)
    { id: '2.1', ch: 2, title: 'Olasılığın tanımı ve aksiyomları (Axioms of probability)', en: 'Definition and axioms of probability', page: 'H2 s.56–64, 113–114', drills: [] },
    { id: '2.2', ch: 2, title: 'Temel önermeler ve inclusion–exclusion', en: 'Basic propositions and inclusion–exclusion', page: 'H2 s.65–76; H3 s.29–30', drills: ['incl-excl'] },
    { id: '2.3', ch: 2, title: 'Eşit olasılıklı örnek uzaylar (Equally likely outcomes)', en: 'Equally likely outcomes', page: 'H2 s.77–97; H3 s.1–15', drills: ['equally-likely', 'birthday-matching'] },
    { id: '2.4', ch: 2, title: 'Olasılık alıştırmaları (Ross tipi problemler)', en: 'Probability exercises (Ross-type problems)', page: 'H2 s.98–109; H3 s.16–28', drills: ['classic-prob'] },
    { id: '2.5', ch: 2, title: 'Süreklilik özelliği ve öznel olasılık', en: 'Continuity property and subjective probability', page: 'H2 s.110–114; H4 s.1–4', drills: [] },
    // ---- Bölüm 3 · Koşullu Olasılık ve Bayes (Week 3–5)
    { id: '3.1', ch: 3, title: 'Koşullu olasılık (Conditional probability)', en: 'Conditional probability', page: 'H3 s.36–47', drills: ['cond-prob-table', 'cond-prob-dice'] },
    { id: '3.2', ch: 3, title: 'Çarpma kuralı (Multiplication rule)', en: 'Multiplication rule', page: 'H3 s.48–53', drills: ['multiplication-rule'] },
    { id: '3.3', ch: 3, title: 'Toplam olasılık kanunu (Law of total probability)', en: 'Law of total probability', page: 'H3 s.54–59; H5 s.7–9', drills: ['total-probability'] },
    { id: '3.4', ch: 3, title: 'Bayes formülü (Bayes’s formula)', en: 'Bayes’s formula', page: 'H3 s.60–64; H5 s.10–12', drills: ['bayes-basic', 'bayes-test'] },
    { id: '3.5', ch: 3, title: 'Odds ve kanıtla güncelleme', en: 'Odds and updating with evidence', page: 'H3 s.65; H4 s.33–39; H5 s.1–3', drills: ['odds-update'] },
    { id: '3.6', ch: 3, title: 'Bayes örnekleri (madeni para, uçak arama, 3 kart, parti kontrolü)', en: 'Bayes examples (coins, plane search, 3 cards, lot inspection)', page: 'H5 s.4–22', drills: ['bayes-coins-urn', 'plane-search', 'lot-inspection'] },
    { id: '3.7', ch: 3, title: 'P(·|F) bir olasılıktır', en: 'P(·|F) is a probability', page: 'H5 s.23', drills: [] },
    { id: '3.8', ch: 3, title: 'Bağımsız olaylar (Independent events)', en: 'Independent events', page: 'H5 s.24–56; H6 s.1–24', drills: ['indep-check', 'indep-systems', 'indep-trials'] },
    // ---- Bölüm 4 · Kesikli Rastgele Değişkenler (Week 6–8)
    // drills: js/drills/*.js içinde topic alanı bu id olan alıştırmalar app.js'te otomatik eklenir
    { id: '4.1', ch: 4, title: 'Rastgele değişkenler, PMF ve CDF', en: 'Random variables, PMF and CDF', page: 'H6 s.27–41', drills: ['rv-pmf-cdf', 'rv-cdf-to-pmf'] },
    { id: '4.2', ch: 4, title: 'Beklenen değer ve E[g(X)] (Expected value)', en: 'Expected value and E[g(X)]', page: 'H6 s.42–61; H7 s.1', drills: ['rv-egx'] },
    { id: '4.3', ch: 4, title: 'Varyans (Variance)', en: 'Variance', page: 'H6 s.62–72; H7 s.2–12', drills: ['rv-mean-var'] },
    { id: '4.4', ch: 4, title: 'Bernoulli ve binom rastgele değişkenleri', en: 'Bernoulli and binomial random variables', page: 'H6 s.73–90; H7 s.13–30', drills: ['binomial-prob'] },
    { id: '4.5', ch: 4, title: 'Poisson rastgele değişkeni', en: 'Poisson random variable', page: 'H7 s.47–66; H8 s.1–21', drills: ['poisson-prob'] },
    { id: '4.6', ch: 4, title: 'Geometrik ve negatif binom', en: 'Geometric and negative binomial', page: 'H6 s.91–106; H7 s.31–46', drills: ['geom-negbin'] },
    { id: '4.7', ch: 4, title: 'Hipergeometrik ve multinomial dağılımlar (multivariate hypergeometric dahil)', en: 'Hypergeometric and multinomial distributions (incl. multivariate hypergeometric)', page: 'H7 s.67–83; H8 s.22–38', drills: ['hypergeom-multinom', 'which-dist'] },
    { id: '4.8', ch: 4, title: 'Toplamların beklenen değeri (Expected value of sums)', en: 'Expected value of sums', page: 'H8 s.39–53', drills: ['indicator-expectation'] },
    // ---- Bölüm 5 · Sürekli Rastgele Değişkenler (Week 8–10)
    { id: '5.1', ch: 5, title: 'Sürekli rastgele değişkenler: PDF, CDF, E[X], Var(X)', en: 'Continuous random variables: PDF, CDF, E[X], Var(X)', page: 'H8 s.54–95; H10 s.2, 78–82, 88', drills: ['cont-pdf'] },
    { id: '5.2', ch: 5, title: 'Uniform rastgele değişken', en: 'Uniform random variable', page: 'H8 s.96–106; H10 s.1, 83–84', drills: ['uniform-dist'] },
    { id: '5.3', ch: 5, title: 'Normal rastgele değişken (standardizasyon, Z tablosu)', en: 'Normal random variable (standardization, Z-table)', page: 'H9 s.50–85; H10 s.41–42, 55', drills: ['normal-forward', 'normal-reverse'] },
    { id: '5.4', ch: 5, title: 'Binomun normal yaklaşımı (süreklilik düzeltmesi)', en: 'Normal approximation to the binomial (continuity correction)', page: 'H10 s.43–59, 76, 85–87', drills: ['binom-normal-approx'] },
    { id: '5.5', ch: 5, title: 'Üstel (exponential) rastgele değişken (hafızasızlık)', en: 'Exponential random variable (memorylessness)', page: 'H10 s.60–77, 89–90', drills: ['exponential-dist'] },
    // 5.6–5.7: notlarda yok — hoca "Gamma'ya kadar sorumlusunuz" dedi; Ross 5.5.1 ve 5.6.1'den eklendi
    { id: '5.6', ch: 5, title: 'Hazard rate (failure rate) fonksiyonu', en: 'Hazard rate (failure rate) function', page: 'notlarda yok · Ross 5.5.1', drills: ['hazard-rate'] },
    { id: '5.7', ch: 5, title: 'Gamma dağılımı', en: 'Gamma distribution', page: 'notlarda yok · Ross 5.6.1', drills: ['gamma-basic', 'gamma-poisson'] },
  ];
  // Kart başlıkları 'Bölüm N · Ad' biçimine bağımlı (app.js split(' · '))
  PT.chapters = {
    1: 'Bölüm 1 · Örnek Uzay ve Sayma',
    2: 'Bölüm 2 · Olasılığın Aksiyomları',
    3: 'Bölüm 3 · Koşullu Olasılık, Bayes ve Bağımsızlık',
    4: 'Bölüm 4 · Kesikli Rastgele Değişkenler',
    5: 'Bölüm 5 · Sürekli Rastgele Değişkenler',
  };
  PT.chaptersEn = {
    1: 'Chapter 1 · Sample Space and Counting',
    2: 'Chapter 2 · Axioms of Probability',
    3: 'Chapter 3 · Conditional Probability, Bayes and Independence',
    4: 'Chapter 4 · Discrete Random Variables',
    5: 'Chapter 5 · Continuous Random Variables',
  };
  PT.topicTitle = (t) => (t ? PT.L(t.title, t.en) : '');
  PT.chapterTitle = (ch) => PT.L(PT.chapters[ch], PT.chaptersEn[ch]);
  PT.topicLabel = (t) => t.id;
  PT.topicById = (id) => PT.topics.find((t) => t.id === id);

  // ---- Content registries (filled by js/content/*.js)
  // summaries[topicId] = html string
  // concepts[topicId]  = [{ q, options:[html], answer: idx | [idx...], explain, hint?, keepOrder? }]
  // cheatsheet         = html string (cheatsheet.js tanımlar; bölüm dosyaları += ile ekler)
  PT.content = { summaries: {}, concepts: {}, cheatsheet: '' };

  // ---- Drill registry (filled by js/drills/*.js)
  // PT.registerDrill({ id, topic, title, description, options?:[...], generate(rng, opts) -> Exercise })
  PT.drills = {};
  PT.registerDrill = function (d) {
    if (!d || !d.id || typeof d.generate !== 'function') throw new Error('bad drill');
    PT.drills[d.id] = d;
  };

  // ---- Adım adım interaktif anlatımlar (js/walks/*.js) — konu sayfasında "🧭 Adım Adım" sekmesi
  // PT.registerWalk({ topic, title, steps:[başlık], scenario(seed), mount(host, { step, seed, onState(step, seed) }) })
  // seed 0 = ders notu örneği; başka seed = PT.rng(seed) ile yeni sayılar. URL: #/t/<id>/adim/<adım>/<seed>
  PT.walks = {};
  PT.registerWalk = function (w) {
    if (!w || !w.topic || typeof w.mount !== 'function' || !Array.isArray(w.steps)) throw new Error('bad walk');
    PT.walks[w.topic] = w;
  };

  // ---- small shared helpers
  PT.util = {
    esc(s) {
      return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    },
    range(n) {
      return Array.from({ length: n }, (_, i) => i);
    },
    // P(A∩B) gibi gösterim yardımcıları (HTML)
    P: (x) => `P(${x})`,
    cap: '∩', cup: '∪',
    // olay tümleyeni: A<sup>c</sup>
    c: (x) => `${x}<sup>c</sup>`,
  };
})();
