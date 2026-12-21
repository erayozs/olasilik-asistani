/* Problem Map (Vize 2): soru tipi haritası — #/map
   Her konu için soru şablonları: nasıl tanınır → ne yapılır → klasik tuzak → ilgili alıştırma.
   Tek dosyada iki dil (PT.L); ders notlarından değil, sitenin özet / "Sınav tuzakları" bölümlerinden derlenmiştir.
   Kapsam: 3.8 ve Bölüm 4–5 (2. Vize). Tik durumu localStorage 'prob.map.v1'. */
(function () {
  const PT = window.PT;
  const L = PT.L;
  PT.pages = PT.pages || {};

  const KEY = 'prob.map.v1';
  const readTicks = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const writeTicks = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* ignore */ } };

  // [tr, en] çiftleri; formüller iki dilde aynıdır.
  const T = (id, topics, name, spot, doo, trap, drills) => ({ id, topics, name, spot, doo, trap, drills: drills || [] });

  const SECTIONS = [
    {
      key: 'indep',
      title: ['Bağımsız olaylar', 'Independent events'],
      lede: ['3.8 sorularının çoğu bir çarpım ya da tümleyen hesabına iner.', 'Almost every 3.8 question reduces to a product of probabilities or a complement.'],
      items: [
        T('ind-check', ['3.8'],
          ['Bağımsızlık kontrolü', 'Check whether events are independent'],
          ['“E ve F bağımsız mı?” (zar, kart, tablo).', '"Are E and F independent?" with dice, cards or a table.'],
          [`<code>P(EF)</code> ile <code>P(E)P(F)</code>'yi karşılaştır. Üç olayda üç ikiliyi <i>ve</i> <code>P(EFG)=P(E)P(F)P(G)</code> koşulunu kontrol et.`,
           `Compare <code>P(EF)</code> with <code>P(E)P(F)</code>. For three events check all three pairs <i>and</i> <code>P(EFG)=P(E)P(F)P(G)</code>.`],
          ['Pozitif olasılıklı ayrık (disjoint) olaylar asla bağımsız değildir. İkili bağımsızlık, karşılıklı bağımsızlık demek değildir.',
           'Disjoint events with positive probability are never independent. Pairwise independence does not imply mutual independence.'],
          ['indep-check']),
        T('ind-sys', ['3.8'],
          ['Seri ve paralel sistemler', 'Series and parallel systems'],
          ['Bileşenler “birbirinden bağımsız çalışır”, devre şeması.', 'Components that "work independently", circuit diagram.'],
          [`Seri: <code>Π pᵢ</code>. Paralel: <code>1 − Π(1−pᵢ)</code>. Karışık sistemde en içteki bloğu tek bileşene indir, dışa doğru ilerle. n'den k: binom kuyruğu.`,
           `Series: <code>Π pᵢ</code>. Parallel: <code>1 − Π(1−pᵢ)</code>. For mixed systems, collapse the innermost block first, then work outward. k-out-of-n: binomial tail.`],
          ['Paralel sistemde olasılıkları toplamak (toplam 1’i aşabilir).', 'Adding probabilities for a parallel system (the sum can exceed 1).'],
          ['indep-systems']),
        T('ind-trials', ['3.8'],
          ['Tekrarlı denemeler: en az bir, E F’den önce, puan problemi', 'Repeated trials: at least one, E before F, problem of points'],
          ['“… olana kadar at”, “n denemede en az bir”, “m başarısızlıktan önce n başarı”.', '"Keep rolling until…", "at least one in n tries", "n successes before m failures".'],
          [`En az bir: <code>1−(1−p)ⁿ</code>. E, F’den önce (ayrık): <code>P(E)/(P(E)+P(F))</code>. Puan problemi: <code>m+n−1</code> denemeye bak, en az n başarılı olanları topla.`,
           `At least one: <code>1−(1−p)ⁿ</code>. E before F (disjoint): <code>P(E)/(P(E)+P(F))</code>. Points: look at <code>m+n−1</code> trials and sum the binomial terms with ≥ n successes.`],
          ['m + n − 1 yerine m + n deneme almak.', 'Using m + n trials instead of m + n − 1.'],
          ['indep-trials']),
        T('ind-ruin', ['3.8'],
          ['Gambler’s ruin', 'Gambler’s ruin'],
          ['İki oyuncu, her turda p olasılıkla biri 1 birim kazanır, biri batana kadar.', 'Two players, each round one wins 1 unit with probability p, until one is ruined.'],
          [`<code>Pᵢ = (1−(q/p)ⁱ)/(1−(q/p)ᴺ)</code>; N <i>toplam</i> paradır (iki oyuncununki). p = 1/2 ise <code>i/N</code>.`,
           `<code>Pᵢ = (1−(q/p)ⁱ)/(1−(q/p)ᴺ)</code>, where N is the <i>total</i> money of both players. If p = 1/2, use <code>i/N</code>.`],
          ['q/p yerine p/q yazmak; N yerine yalnızca B’nin parasını kullanmak.', 'Writing p/q instead of q/p, or using only B’s money as N.']),
      ],
    },
    {
      key: 'discrete',
      title: ['Kesikli rastgele değişkenler', 'Discrete random variables'],
      lede: ['Model adlandırıldıktan sonra iş neredeyse mekaniktir. Hız; E ve Var formüllerini ezbere bilmekten ve tümleyen kullanmaktan gelir.',
             'Once the model is named the work is mostly mechanical. Speed comes from knowing E and Var by heart and using complements.'],
      items: [
        T('d-pmf', ['4.1'],
          ['PMF’yi kur, PMF ↔ CDF dönüşümü', 'Build the PMF, convert PMF ↔ CDF'],
          ['Bir deneyin sonucundan X’in dağılımı isteniyor ya da F verilip p(x) isteniyor.', 'X’s distribution from an experiment, or p(x) from a given F.'],
          [`X’in alabileceği her değeri yaz, olasılığı say, <code>Σp = 1</code> kontrol et. CDF: kümülatif toplam, değerler arasında düz. F’den p: sıçrama <code>F(xᵢ) − F(xᵢ₋₁)</code>.`,
           `List every value X can take, find each probability by counting, check <code>Σp = 1</code>. CDF: running sum, flat between jumps. PMF from CDF: jump size <code>F(xᵢ) − F(xᵢ₋₁)</code>.`],
          [`<code>F(b)−F(a) = P(a&lt;X≤b)</code>; a dahil değil. Tamsayı X için <code>P(X≥2) = 1−F(1)</code>, 1−F(2) değil.`,
           `<code>F(b)−F(a) = P(a&lt;X≤b)</code>, so a is excluded. For integer X, <code>P(X≥2) = 1−F(1)</code>, not 1−F(2).`],
          ['rv-pmf-cdf', 'rv-cdf-to-pmf']),
        T('d-egx', ['4.2', '4.3'],
          ['Tablodan E[X], E[g(X)], Var(X)', 'E[X], E[g(X)], Var(X) from a table'],
          ['Değer–olasılık tablosu verilmiş; ortalama, varyans, sapma isteniyor.', 'A value–probability table is given; mean, variance or SD asked.'],
          [`x, p, xp, x²p sütunlu tek tablo kur. <code>Var = E[X²] − (E[X])²</code>. aX + b için: <code>E → aE+b</code>, <code>Var → a²Var</code>, <code>SD → |a|SD</code>.`,
           `Make one table with columns x, p, xp, x²p. Then <code>Var = E[X²] − (E[X])²</code>. For aX + b: <code>E → aE+b</code>, <code>Var → a²Var</code>, <code>SD → |a|SD</code>.`],
          ['Doğrusal olmayan g için <code>E[g(X)] ≠ g(E[X])</code>. Negatif varyans çıktıysa aritmetik hata vardır.',
           '<code>E[g(X)] ≠ g(E[X])</code> unless g is linear. A negative variance means an arithmetic slip.'],
          ['rv-egx', 'rv-mean-var']),
        T('d-dec', ['4.2'],
          ['Karar problemleri: yarışma sırası, optimal stok', 'Decision problems: quiz show order, optimal stocking'],
          ['“Hangi soruyla başlamalı?”, “kaç adet stoklamalı?”.', '"Which question first?", "how many to stock?".'],
          [`Her seçeneğin beklenen kazancını yaz, karşılaştır. Yarışma: <code>VᵢPᵢ/(1−Pᵢ)</code> büyük olan önce. Stok: <code>F(s) &lt; b/(b+ℓ)</code> koşulunu sağlayan en büyük s*’ı bul, <code>s*+1</code> stokla.`,
           `Write the expected gain of each option and compare. Quiz show: answer first the question with the larger <code>VᵢPᵢ/(1−Pᵢ)</code>. Stocking: find the largest s* with <code>F(s) &lt; b/(b+ℓ)</code> and stock <code>s*+1</code>.`],
          ['Yalnızca VᵢPᵢ’ye göre sıralamak; s* yerine s*+1 yazmamak.', 'Ranking by VᵢPᵢ alone, or stocking s* instead of s* + 1.']),
        T('d-bin', ['4.4'],
          ['Binom: tam k, en az k, en olası değer, adil oyun', 'Binomial: exactly k, at least k, most likely value, fair game'],
          ['Bağımsız n deneme, başarı sayısı.', 'n independent trials, count the successes.'],
          [`“En az 1” → <code>1−(1−p)ⁿ</code>. Büyük k’lı “en az k”: kısa tarafı topla ya da tümleyen al. Mod = <code>⌊(n+1)p⌋</code>. Adil oyun: E[kazanç] = 0 koy, çöz.`,
           `"At least 1" → <code>1−(1−p)ⁿ</code>. "At least k" with large k: sum the shorter side or use the complement. Mode = <code>⌊(n+1)p⌋</code>. Fair game: set E[winnings] = 0 and solve.`],
          ['C(n, k) çarpanını unutmak. İadesiz çekimde binom kullanmak (hipergeometriktir).', 'Forgetting the C(n, k) factor. Using binomial when draws are without replacement (that is hypergeometric).'],
          ['binomial-prob']),
        T('d-poi', ['4.5'],
          ['Poisson: zaman penceresindeki sayım, binom yaklaşımı, Poisson + Bayes', 'Poisson: counts in a window, binomial approximation, Poisson inside Bayes'],
          ['“Saatte/haftada ortalama … olay”, n büyük p küçük.', '"On average … events per hour/week", n large and p small.'],
          [`Önce ölçekle: hız × süre = λt. Yaklaşım: <code>λ = np</code>. Poisson + Bayes: her dalda Poisson PMF’si likelihood’dur.`,
           `Rescale first: rate × window length = λt. Approximation: <code>λ = np</code>. Poisson + Bayes: the Poisson PMF is the likelihood in each branch.`],
          ['Zaman birimini ölçeklememek (haftada 2, 2 haftada λt = 4). SD = √λ, λ değil.', 'Not rescaling the time unit (2/week over 2 weeks gives λt = 4). SD = √λ, not λ.'],
          ['poisson-prob']),
        T('d-geo', ['4.6'],
          ['Geometrik / negatif binom, kuyruklar, Banach kibrit kutusu', 'Geometric / negative binomial, tails, Banach matchbox'],
          ['“İlk / r-inci başarıya kadar deneme sayısı”.', '"Number of trials until the first / r-th success".'],
          [`Geometrik kuyruklar: <code>P(X&gt;k) = (1−p)ᵏ</code>, <code>P(X≥k) = (1−p)ᵏ⁻¹</code>. Neg. binom: son deneme başarı, <code>C(n−1, r−1)</code>. Kibrit kutusu: <code>2·C(2N−k, N)(1/2)^(2N−k+1)</code>.`,
           `Geometric tails: <code>P(X&gt;k) = (1−p)ᵏ</code>, <code>P(X≥k) = (1−p)ᵏ⁻¹</code>. Neg. binomial: the last trial is a success, so <code>C(n−1, r−1)</code>. Matchbox: <code>2·C(2N−k, N)(1/2)^(2N−k+1)</code>.`],
          ['Ders toplam deneme sayısını sayar (destek r’den başlar), başarısızlık sayısını değil. Kibrit kutusunda boşluk N+1. çekimde anlaşılır; ×2’yi unutma.',
           'The course counts total trials, not failures (support starts at r). Matchbox: emptiness is found on draw N + 1. Do not forget the ×2.'],
          ['geom-negbin']),
        T('d-hyp', ['4.7'],
          ['İadesiz örnekleme, parti kontrolü, k kategori', 'Sampling without replacement, lot inspection, k categories'],
          ['“Torbadan iadesiz n tane çek”, “kabul / ret”, “k çeşit”.', '"Draw n without replacement", "accept / reject", "k kinds".'],
          [`2×2 kuralı: 2 çeşit / k çeşit × iadeli / iadesiz → Binom, Multinomial, Hipergeometrik, Çok değişkenli hipergeometrik. Parti kontrolü: toplam olasılık içinde hipergeometrik.`,
           `The 2×2 rule: 2 kinds / k kinds × with / without replacement → Binomial, Multinomial, Hypergeometric, Multivariate hypergeometric. Lot acceptance: hypergeometric inside total probability.`],
          ['Payın üst indisleri toplamı N, alt indisleri toplamı n olmalı. Kabul mü ret mi sorulduğuna bak.', 'Top indices of the numerator must sum to N and bottom ones to n. Check whether the question asks for accepted or rejected.'],
          ['hypergeom-multinom', 'which-dist']),
        T('d-ind', ['4.8'],
          ['“Beklenen sayı …” (boş kutu, eşleşme)', 'Expected number of… (empty boxes, matches)'],
          ['Dağılımı bulmak zor, yalnızca ortalama isteniyor.', 'The distribution is hard to find and only the mean is asked.'],
          [`X = Σ Iᵢ yaz, <code>E[X] = Σ P(Aᵢ)</code>. n top m eşit olasılıklı kutu, boş kutu sayısı: <code>m(1−1/m)ⁿ</code>. Şapka probleminde beklenen eşleşme: 1.`,
           `Write X = Σ Iᵢ, then <code>E[X] = Σ P(Aᵢ)</code>. n balls into m equally likely boxes, empty boxes: <code>m(1−1/m)ⁿ</code>. Expected matches in the hat problem: 1.`],
          ['Doğru nesneler üzerinden indeksle (toplar değil kutular). E toplamı bağımsızlık istemez, varyans toplamı ister.', 'Index over the right objects (boxes, not balls). Linearity of E needs no independence; adding variances does.'],
          ['indicator-expectation']),
      ],
    },
    {
      key: 'continuous',
      title: ['Sürekli rastgele değişkenler', 'Continuous random variables'],
      lede: ['Toplamlar integrale dönüşür. Kayıpların çoğu integral sınırlarından, σ ile σ² karışıklığından ve λ ile 1/λ karışıklığından gelir.',
             'Sums become integrals. Most lost marks come from integration limits, σ vs σ², and λ vs 1/λ.'],
      items: [
        T('c-pdf', ['5.1'],
          ['c’yi bul, sonra P(a<X<b), F(x), E[X], Var(X)', 'Find c, then P(a<X<b), F(x), E[X], Var(X)'],
          ['Parçalı ya da sabitli bir f(x) verilmiş.', 'A piecewise f(x) or one with an unknown constant.'],
          [`Önce destek (support). <code>∫f = 1</code> ile c. <code>F(x) = ∫ desteğin sol ucundan x’e</code>, parçalı: öncesi 0, sonrası 1. <code>F′ = f</code>. Medyan: <code>F(m) = 1/2</code>.`,
           `Write the support first. <code>∫f = 1</code> gives c. <code>F(x) = ∫ from the left end of the support to x</code>, piecewise: 0 before, 1 after. <code>F′ = f</code>. Median: <code>F(m) = 1/2</code>.`],
          ['Destek b’de bitiyorsa ∞’a integral almak. f(x) 1’i aşabilir. Sıçramalı karma CDF’de P(X = a) &gt; 0 olur.', 'Integrating to ∞ when the support ends at b. f(x) may exceed 1. A mixed CDF with a jump gives P(X = a) &gt; 0.'],
          ['cont-pdf']),
        T('c-uni', ['5.2'],
          ['Uniform: aralık uzunluğu, bekleme, koşullu uniform', 'Uniform: interval length, waiting, conditional uniform'],
          ['“(a, b) aralığında rastgele bir an”, otobüs/tren bekleme.', '"A random time in (a, b)", bus / train waiting.'],
          [`Olasılık = örtüşen uzunluk / (b − a). Koşullu: <code>P(X&gt;25 | X&gt;15) = P(X&gt;25)/P(X&gt;15)</code>. E ve Var verilmişse <code>b−a = √(12·Var)</code>.`,
           `Probability = overlap length / (b − a). Conditional: <code>P(X&gt;25 | X&gt;15) = P(X&gt;25)/P(X&gt;15)</code>. Given E and Var: <code>b−a = √(12·Var)</code>.`],
          ['Uniform hafızasız değildir. Var = (b − a)² / 12.', 'Uniform is not memoryless. Var = (b − a)² / 12.'],
          ['uniform-dist']),
        T('c-nfwd', ['5.3'],
          ['Normal, ileri yön: x verilmiş, olasılık isteniyor', 'Normal, forward: given x, find a probability'],
          ['“X ~ N(μ, σ²), P(X &gt; a) nedir?”', '"X ~ N(μ, σ²), what is P(X &gt; a)?"'],
          [`<code>z = (x−μ)/σ</code>, Φ(z)’yi tablodan oku. Sağ kuyruk: <code>1−Φ</code>. Negatif z: <code>Φ(−z) = 1−Φ(z)</code>. Her seferinde çan eğrisini çiz ve boya; 5 saniye sürer.`,
           `<code>z = (x−μ)/σ</code>, look up Φ(z). Right tail: <code>1−Φ</code>. Negative z: <code>Φ(−z) = 1−Φ(z)</code>. Draw the bell curve and shade it every time; it takes 5 seconds.`],
          ['N(3, 9) ise σ² = 9, yani σ = 3. Varyansa bölmek klasik hatadır.', 'N(3, 9) means σ² = 9, so σ = 3. Dividing by the variance is the classic mistake.'],
          ['normal-forward']),
        T('c-nrev', ['5.3'],
          ['Normal, ters yön: olasılık verilmiş, x isteniyor', 'Normal, reverse: given a probability, find x'],
          ['“En üst %10 için eşik”, “μ ya da σ bilinmiyor”.', '"Cutoff for the top 10%", "μ or σ unknown".'],
          [`Sol kuyruk alanına çevir, tablodan z oku, sonra <code>x = μ + zσ</code>. İki bilinmeyen: iki böyle denklem yazıp birlikte çöz.`,
           `Convert to a left-tail area, read z from the table, then <code>x = μ + zσ</code>. Two unknowns: write two such equations and solve them together.`],
          ['İki yanlı %95 için z = 1.96 (1.645 değil). Sağ kuyruk alanını önce 1 − alan yap.', 'Two-sided 95% means z = 1.96, not 1.645. Convert a right-tail area to 1 − area first.'],
          ['normal-reverse']),
        T('c-cc', ['5.4'],
          ['Binomun normal yaklaşımı, süreklilik düzeltmesi', 'Normal approximation to the binomial, continuity correction'],
          ['Binom, n büyük, np(1−p) ≥ 10.', 'Binomial with large n, np(1−p) ≥ 10.'],
          [`<code>μ = np</code>, <code>σ = √(np(1−p))</code>. Düzeltme: <code>&lt;150 → 149.5</code>, <code>≤150 → 150.5</code>, <code>&gt;150 → 150.5</code>, <code>≥150 → 149.5</code>, <code>=k → k±0.5</code>.`,
           `<code>μ = np</code>, <code>σ = √(np(1−p))</code>. Correction: <code>&lt;150 → 149.5</code>, <code>≤150 → 150.5</code>, <code>&gt;150 → 150.5</code>, <code>≥150 → 149.5</code>, <code>=k → k±0.5</code>.`],
          ['σ olarak np(1−p) kullanmak. Yanlış yarım adım: “150 dahil mi?” diye düşün.', 'Using np(1−p) as σ. Wrong half-step: ask "is 150 included?"'],
          ['binom-normal-approx']),
        T('c-exp', ['5.5'],
          ['Üstel: ömür, bekleme, hafızasızlık', 'Exponential: lifetimes, waiting times, memorylessness'],
          ['“Ortalama ömür …”, “… saat çalıştıktan sonra”.', '"Mean lifetime …", "given it has lasted … hours".'],
          [`<code>P(X&gt;a) = e^(−λa)</code>. “Zaten t yaşadı” → hafızasızlık: <code>P(X&gt;s+t | X&gt;t) = P(X&gt;s)</code>. Laplace: <code>(λ/2)e^(−λ|x|)</code>.`,
           `<code>P(X&gt;a) = e^(−λa)</code>. "Already lasted t" → memoryless: <code>P(X&gt;s+t | X&gt;t) = P(X&gt;s)</code>. Laplace: <code>(λ/2)e^(−λ|x|)</code>.`],
          ['“Ortalama 2 yıl” λ = 1/2 demektir. Zaman birimlerini eşle (λ saat başınaysa 15 dk = 1/4 saat).', '"Mean 2 years" means λ = 1/2. Match time units (15 min = 1/4 h when λ is per hour).'],
          ['exponential-dist']),
        T('c-haz', ['5.6'],
          ['Hazard rate: f’den λ(t), λ(t)’den sağkalım', 'Hazard rate: λ(t) from f, survival from λ(t)'],
          ['“Failure rate”, sigara içen / içmeyen karşılaştırması.', '"Failure rate", smoker vs. nonsmoker comparison.'],
          [`<code>λ(t) = f(t)/(1−F(t))</code>. <code>1−F(t) = exp(−∫₀ᵗ λ(u)du)</code>. Koşullu sağkalım: s’den s+t’ye integral al. Hazard c katına çıkarsa sağkalım c. kuvvete çıkar.`,
           `<code>λ(t) = f(t)/(1−F(t))</code>. <code>1−F(t) = exp(−∫₀ᵗ λ(u)du)</code>. Conditional survival: integrate from s to s + t. Hazard × c means survival raised to the power c.`],
          ['1 − F yerine F’ye bölmek. Hazard’ı ikiye katlamak sağkalımın karesini alır (0.80 → 0.64, 0.40 değil).', 'Dividing by F instead of 1 − F. Doubling the hazard squares survival (0.80 → 0.64, not 0.40).'],
          ['hazard-rate']),
        T('c-gam', ['5.7'],
          ['Gamma: n. olayın zamanı, Gamma ↔ Poisson bağı', 'Gamma: time of the n-th event, Gamma ↔ Poisson link'],
          ['“n. arızaya kadar geçen süre”.', '"Time until the n-th failure".'],
          [`<code>P(Tₙ &gt; t) = Σ_{j=0}^{n−1} e^(−λt)(λt)ʲ/j!</code>; yani t’ye kadar n’den az olay. <code>Γ(n) = (n−1)!</code>, <code>Γ(1/2) = √π</code>.`,
           `<code>P(Tₙ &gt; t) = Σ_{j=0}^{n−1} e^(−λt)(λt)ʲ/j!</code>, which says "fewer than n events by time t". <code>Γ(n) = (n−1)!</code>, <code>Γ(1/2) = √π</code>.`],
          ['j = n terimini toplamaya katmak. Γ(5) = 24 (120 değil). Kontrol: α = 1 koyunca Exp(λ) çıkmalı.', 'Including the j = n term. Γ(5) = 24, not 120. Check: setting α = 1 must give Exp(λ).'],
          ['gamma-basic', 'gamma-poisson']),
      ],
    },
  ];

  const ALL = SECTIONS.flatMap((s) => s.items);

  // ---- hangi dağılım? tablosu
  const WHICH = [
    [['n bağımsız deneme, başarıları say', 'n independent trials, count successes'], 'Binomial(n, p)', 'C(n,k) pᵏ(1−p)ⁿ⁻ᵏ', 'np · np(1−p)'],
    [['Zaman/alan başına nadir olaylar, ya da n büyük p küçük', 'Rare events per time/area, or n large, p small'], 'Poisson(λt)', 'e^(−λ) λᵏ/k!', 'λ · λ'],
    [['İlk başarıya kadar deneme', 'Trials until first success'], 'Geometric(p)', '(1−p)ⁿ⁻¹ p', '1/p · (1−p)/p²'],
    [['r. başarıya kadar deneme', 'Trials until r-th success'], 'Neg. binomial(r, p)', 'C(n−1,r−1) pʳ(1−p)ⁿ⁻ʳ', 'r/p · r(1−p)/p²'],
    [['İadesiz n çekim, 2 çeşit', 'Draw n without replacement, 2 kinds'], 'Hypergeometric', 'C(m,i)C(N−m,n−i)/C(N,n)', 'nm/N · n(m/N)(1−m/N)(N−n)/(N−1)'],
    [['n bağımsız deneme, k sonuç çeşidi', 'n independent trials, k outcome types'], 'Multinomial', 'n!/(x₁!⋯x_k!) · Π pᵢ^xᵢ', ['her xᵢ ~ Bin(n, pᵢ)', 'each xᵢ ~ Bin(n, pᵢ)']],
    [['(a, b) içinde “her yerde eşit olasılıklı”', '"Equally likely anywhere in (a, b)"'], 'Uniform(a, b)', '1/(b−a)', '(a+b)/2 · (b−a)²/12'],
    [['Boy, not, “çan eğrisi”, μ ve σ verilmiş', 'Heights, scores, "bell-shaped", μ and σ given'], 'Normal(μ, σ²)', ['standartlaştır z=(X−μ)/σ', 'standardize z=(X−μ)/σ'], 'μ · σ²'],
    [['Bekleme süresi, ömür, “hafızasız”', 'Waiting time, lifetime, "memoryless"'], 'Exponential(λ)', 'λe^(−λx), P(X>a)=e^(−λa)', '1/λ · 1/λ²'],
    [['n. Poisson olayına kadar geçen süre', 'Time until the n-th Poisson event'], 'Gamma(n, λ)', 'λe^(−λx)(λx)^(α−1)/Γ(α)', 'α/λ · α/λ²'],
  ];

  const TRICKS = [
    [['Çekirdeği tanı, integral alma', 'Recognize kernels instead of integrating'],
     [`<code>∫₀^∞ xⁿ e^(−λx) dx = n!/λⁿ⁺¹</code>. Genel: <code>∫₀^∞ x^(α−1)e^(−λx)dx = Γ(α)/λ^α</code>. Kısmi integrasyon gerekmez.`,
      `<code>∫₀^∞ xⁿ e^(−λx) dx = n!/λⁿ⁺¹</code>. More generally <code>∫₀^∞ x^(α−1)e^(−λx)dx = Γ(α)/λ^α</code>. No integration by parts needed.`]],
    [['Önce tümleyen', 'Complement first'],
     ['“En az bir”, “2’den fazla”, “hepsi değil”: kısa tarafı hesapla, 1’den çıkar.', '"At least one", "more than 2", "not all": compute the short side and subtract from 1.']],
    [['E için kuyruk formülü', 'Tail formula for E'],
     [`X ≥ 0 için <code>E[X] = ∫₀^∞ P(X&gt;x) dx</code>. Sağkalım fonksiyonu elindeyse hızlıdır.`,
      `For X ≥ 0, <code>E[X] = ∫₀^∞ P(X&gt;x) dx</code>. Fast when you already have the survival function.`]],
    [['Bilinen E ve Var’ı yeniden kullan', 'Reuse known E and Var'],
     [`<code>E[X²] = Var + μ²</code> yaz ve dağılımdan oku. Exp(λ) için <code>E[X²] = 2/λ²</code>.`,
      `Write <code>E[X²] = Var + μ²</code> and read it off the distribution. For Exp(λ): <code>E[X²] = 2/λ²</code>.`]],
    [['Simetri', 'Symmetry'],
     [`Tek fonksiyonun simetrik aralıkta integrali 0. <code>Φ(−z) = 1−Φ(z)</code>. Bin(n, 1/2) n/2 etrafında simetriktir.`,
      `An odd function over a symmetric interval integrates to 0. <code>Φ(−z) = 1−Φ(z)</code>. Bin(n, 1/2) is symmetric about n/2.`]],
    [['Geometrik seri ve üstel seri', 'Geometric and exponential series'],
     [`<code>Σ_{k≥0} rᵏ = 1/(1−r)</code>, <code>Σ_{k≥1} k rᵏ⁻¹ = 1/(1−r)²</code>, <code>Σ λᵏ/k! = e^λ</code>. Kesikli normalizasyon sabitlerinin ve ortalamaların çoğu buradan çıkar.`,
      `<code>Σ_{k≥0} rᵏ = 1/(1−r)</code>, <code>Σ_{k≥1} k rᵏ⁻¹ = 1/(1−r)²</code>, <code>Σ λᵏ/k! = e^λ</code>. These give most discrete normalizing constants and means.`]],
    [['Ardışık terim oranı', 'Ratio of consecutive terms'],
     [`Binom: <code>p(k)/p(k−1) = (n−k+1)p / (k(1−p))</code>. Poisson: <code>p(k) = p(k−1)·λ/k</code>. Kümülatif toplamlarda faktöriyelleri baştan hesaplamaktan hızlıdır.`,
      `Binomial: <code>p(k)/p(k−1) = (n−k+1)p / (k(1−p))</code>. Poisson: <code>p(k) = p(k−1)·λ/k</code>. Faster than recomputing factorials for cumulative sums.`]],
    [['“Beklenen sayı” için indikatör', 'Indicators for "expected number"'],
     ['Yalnızca ortalama gerekiyorsa sayımın dağılımını bulma. Tek tek öğelerin olasılıklarını topla.', 'Never find the distribution of a count if you only need its mean. Sum the single-item probabilities.']],
    [['Tam biçimi sona kadar taşı', 'Keep exact forms'],
     [`<code>5e^(−2)</code> ya da <code>C(10,3)/C(20,3)</code> ifadesini son satıra kadar taşı. Yalnızca bir kez, 4 ondalığa yuvarla.`,
      `Carry <code>5e^(−2)</code> or <code>C(10,3)/C(20,3)</code> until the last line. Round once, to 4 decimals.`]],
  ];

  const CHECKS = [
    [['Aralık', 'Range'], ['Olasılıklar [0, 1] içinde. Varyans ≥ 0. E[X] destek içinde.', 'Probabilities lie in [0, 1]. Variance ≥ 0. E[X] lies inside the support.']],
    [['Normalizasyon', 'Normalization'], [`c’n <code>∫f = 1</code> yapıyor. PMF’nin toplamı 1. F, 0’dan 1’e çıkıyor ve azalmıyor.`, `Your c makes <code>∫f = 1</code>. Your PMF sums to 1. F goes from 0 to 1 and never decreases.`]],
    [['Özel durum', 'Special case'], ['Gamma’da α = 1, negatif binomda r = 1, gambler’s ruin’de p = 1/2 koy. Formül bildiğin sonuca iniyor mu?', 'Set α = 1 in Gamma, r = 1 in negative binomial, p = 1/2 in gambler’s ruin. Does the formula reduce to what you know?']],
    [['Kabaca büyüklük', 'Rough size'], ['Normal cevabın çizdiğin şekille uyuşmalı. Boyalı alanın %70’i sağdaysa P = 0.12 olamaz.', 'The normal answer should match your sketch. If 70% of the shaded area is to the right, P is not 0.12.']],
  ];

  // ---- dışa açık yardımcılar (hazırlık sayfası kullanır)
  PT.map = {
    templates: ALL,
    forTopic: (id) => ALL.filter((t) => t.topics.includes(id)),
    isDone: (tplId) => !!readTicks()[tplId],
    name: (t) => L(t.name[0], t.name[1]),
  };

  // ---- sayfa
  const esc = PT.util.esc;
  const pick = (pair) => L(pair[0], pair[1]);
  const topicLinks = (ids) => ids.map((id) => `<a href="#/t/${id}">${id}</a>`).join(' · ');

  function tplHtml(t, ticks) {
    const done = !!ticks[t.id];
    const drills = t.drills.map((d) => PT.drills[d]
      ? `<a class="m-drill" href="#/d/${d}">🧮 ${esc(PT.drills[d].title)}</a>`
      : `<span class="m-drill muted">${esc(d)}</span>`).join('');
    return `<div class="m-t${done ? ' done' : ''}" data-id="${t.id}">
      <input type="checkbox" id="mt-${t.id}" ${done ? 'checked' : ''}>
      <div class="m-body">
        <label class="m-name" for="mt-${t.id}">${esc(pick(t.name))}</label>
        <div class="m-row"><span>${L('Tanı', 'Spot')}</span><span>${pick(t.spot)}</span></div>
        <div class="m-row"><span>${L('Yap', 'Do')}</span><span>${pick(t.doo)}</span></div>
        <div class="m-row trap"><span>${L('Tuzak', 'Trap')}</span><span>${pick(t.trap)}</span></div>
        ${drills ? `<div class="m-drills">${drills}</div>` : ''}
      </div></div>`;
  }

  function render(main) {
    const ticks = readTicks();
    const secHtml = SECTIONS.map((s) => {
      // aynı konu kümesindeki şablonları başlık altında topla
      const groups = [];
      s.items.forEach((t) => {
        const k = t.topics.join(',');
        let g = groups.find((x) => x.k === k);
        if (!g) groups.push((g = { k, topics: t.topics, items: [] }));
        g.items.push(t);
      });
      return `<section class="m-sec" id="m-${s.key}">
        <h2 class="sec">${pick(s.title)}</h2>
        <p class="m-lede">${pick(s.lede)}</p>
        ${groups.map((g) => {
          const t0 = PT.topicById(g.topics[0]);
          return `<h3 class="m-h3"><span class="m-tid">${topicLinks(g.topics)}</span>${esc(PT.topicTitle(t0))}</h3>${g.items.map((t) => tplHtml(t, ticks)).join('')}`;
        }).join('')}
      </section>`;
    }).join('');

    const which = `<section class="m-sec" id="m-which">
      <h2 class="sec">${L('İlk 30 saniye: hangi dağılım?', 'The first 30 seconds: which distribution?')}</h2>
      <p class="m-lede">${L('Chapter 4–5 sorusunun büyük kısmı modeli adlandırmaktır. Formül yazmadan önce hikâyedeki anahtar kelimeyi bu tabloyla eşle.', 'Most of a Chapter 4–5 question is naming the model. Match the keywords in the story to this table before you write any formula.')}</p>
      <div class="m-tablewrap"><table class="m-tbl"><thead><tr><th>${L('Soru şunu diyorsa…', 'Story says…')}</th><th>${L('Model', 'Model')}</th><th>PMF / PDF</th><th>E · Var</th></tr></thead><tbody>
      ${WHICH.map((r) => `<tr><td>${pick(r[0])}</td><td><b>${r[1]}</b></td><td><code>${Array.isArray(r[2]) ? pick(r[2]) : r[2]}</code></td><td><code>${Array.isArray(r[3]) ? pick(r[3]) : r[3]}</code></td></tr>`).join('')}
      </tbody></table></div></section>`;

    const cards = (arr) => `<div class="m-cards">${arr.map((c) => `<div class="m-card"><b>${pick(c[0])}</b><p>${pick(c[1])}</p></div>`).join('')}</div>`;
    const tricks = `<section class="m-sec" id="m-tricks"><h2 class="sec">${L('Hesap kısayolları', 'Computational tricks')}</h2>
      <p class="m-lede">${L('Uzun bir hesabı birkaç satıra indiren kısayollar.', 'Shortcuts that turn a long calculation into a few lines.')}</p>${cards(TRICKS)}</section>`;
    const checks = `<section class="m-sec" id="m-checks"><h2 class="sec">${L('Cevabını kontrol et (her biri 10 sn)', 'Check your answer (10 s each)')}</h2>${cards(CHECKS)}</section>`;

    const jumps = [
      ['m-which', L('Hangi dağılım?', 'Which distribution?')],
      ['m-indep', '3.8'], ['m-discrete', L('Bölüm 4', 'Ch 4')], ['m-continuous', L('Bölüm 5', 'Ch 5')],
      ['m-tricks', L('Kısayollar', 'Tricks')], ['m-checks', L('Kontrol', 'Checks')],
    ];

    main.innerHTML = `
      <h1 class="ttl">🗺️ ${L('Problem Map', 'Problem Map')} <small>${L('2. Vize · 3.8 ve Bölüm 4–5', 'Midterm 2 · 3.8 and Ch. 4–5')}</small></h1>
      <p class="m-lede">${L(
        'Her soru tipi için: nasıl tanınır, ne yapılır, hangi tuzak puan kaybettirir. Bir şablonu, bakmadan yeni bir soruyu çözebildiğinde işaretle. İşaretler bu tarayıcıda saklanır ve <a href="#/ready">Hazırlık</a> sayfasındaki 3 / 4 kararına yardım eder.',
        'For every problem type: how to spot it, what to do, and which trap costs marks. Tick a template once you can solve a fresh one without looking. Ticks are saved in this browser and help you choose between 3 and 4 on the <a href="#/ready">Readiness</a> page.'
      )}</p>
      <div class="m-bar">
        <span class="m-count" id="m-count"></span>
        <span class="m-jumps">${jumps.map((j) => `<button type="button" class="btn ghost sm" data-jump="${j[0]}">${j[1]}</button>`).join('')}</span>
        <button type="button" class="btn ghost sm" id="m-reset">${L('İşaretleri temizle', 'Clear ticks')}</button>
      </div>
      ${which}${secHtml}${tricks}${checks}`;

    const count = () => {
      const t = readTicks();
      const n = ALL.filter((x) => t[x.id]).length;
      main.querySelector('#m-count').textContent = L(`${n} / ${ALL.length} şablon tamam`, `${n} / ${ALL.length} templates solid`);
    };
    count();
    main.querySelectorAll('.m-t input[type=checkbox]').forEach((cb) =>
      cb.addEventListener('change', () => {
        const t = readTicks();
        const id = cb.closest('.m-t').dataset.id;
        if (cb.checked) t[id] = 1; else delete t[id];
        writeTicks(t);
        cb.closest('.m-t').classList.toggle('done', cb.checked);
        count();
      })
    );
    main.querySelectorAll('[data-jump]').forEach((b) =>
      b.addEventListener('click', () => {
        const el = document.getElementById(b.dataset.jump);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
    );
    main.querySelector('#m-reset').addEventListener('click', () => {
      const btn = main.querySelector('#m-reset');
      if (btn.dataset.armed) { writeTicks({}); render(main); return; }
      btn.dataset.armed = '1';
      btn.textContent = L('Emin misin? Tekrar tıkla', 'Sure? Click again');
      setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = L('İşaretleri temizle', 'Clear ticks'); } }, 3000);
    });
  }

  PT.pages.map = { render };
})();
