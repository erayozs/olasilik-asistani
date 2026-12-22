/* Bölüm 5 (ek) · Hazard Rate Fonksiyonu (5.6) ve Gamma Dağılımı (5.7)
   Kaynak: Sheldon M. Ross, A First Course in Probability — 5.5.1 (Hazard Rate Functions) ve 5.6.1 (The Gamma Distribution).
   DERS NOTLARINDA YOKTUR (Week 10 notları Exponential + Laplace ile biter); hoca 2. vize için
   "Gamma'ya kadar sorumlusunuz" dediği için uyarı kutusuyla eklenmiştir.
   Gösterim js/content/ch5.js (5.5 Exponential) ile birebir uyumludur: hız parametresi λ, F̄(t) = 1 − F(t). */
(function () {
  const PT = window.PT;

  /* ===================================================================== 5.6 */
  PT.content.summaries['5.6'] = `
<h2>5.6 Hazard rate (failure rate) fonksiyonu</h2>
<div class="warnbox"><b>Uyarı — ders notlarında yok!</b> Bu konu ders notlarında yok. Hoca 2. vize için "Gamma'ya kadar sorumlusunuz" dedi; bu bölüm Ross (<i>A First Course in Probability</i>) <b>5.5.1</b>'den eklendi. Sınavda çıkıp çıkmayacağı belirsiz — önce notlardaki konulara çalış.</div>

<h3>Tanım ve sezgi (Ross 5.5.1)</h3>
<p>Pozitif sürekli bir ömür (lifetime) rastgele değişkeni X'in yoğunluk fonksiyonu <b>f(t)</b>, CDF'i <b>F(t) = P{X ≤ t}</b> ve sağkalım (survival) fonksiyonu <b>F̄(t) = 1 − F(t) = P{X &gt; t}</b> olsun. X'in <b>hazard rate (failure rate / bozulma hızı)</b> fonksiyonu λ(t) şöyle tanımlanır:</p>
<div class="model">Sağkalım fonksiyonu:  F̄(t) = 1 − F(t) = P{X &gt; t}

Hazard rate:          λ(t) = f(t) / F̄(t) = f(t) / (1 − F(t)),      (F̄(t) &gt; 0)

Sezgi (koşullu anlık bozulma hızı):
  P{X ∈ (t, t + dt) | X &gt; t} = P{X ∈ (t, t + dt)} / P{X &gt; t}
                              ≈ f(t) dt / F̄(t) = λ(t) dt</div>
<p>Yani <b>t yaşına kadar sağlam kalmış</b> bir parçanın hemen ardından gelen çok küçük dt aralığında bozulma koşullu olasılığı yaklaşık <b>λ(t) dt</b>'dir. Bu nedenle λ(t), t yaşındaki bir öğenin <b>anlık bozulma hızı</b> olarak yorumlanır.</p>

<h3>Üstel dağılımla bağlantı: sabit hazard ↔ hafızasızlık (bkz. 5.5)</h3>
<p>X ~ Exponential(λ) için f(t) = λe<sup>−λt</sup> ve F̄(t) = e<sup>−λt</sup> olduğundan (bkz. <a href="#/t/5.5">5.5 Üstel dağılım</a>):</p>
<div class="model">λ(t) = f(t) / F̄(t) = (λe<sup>−λt</sup>) / e<sup>−λt</sup> = λ    (tüm t ≥ 0 için SABİT!)</div>
<p>Üstel dağılımın <b>hafızasız (memoryless)</b> olması tam olarak hazard rate'in zamandan bağımsız sabit olmasıyla eşdeğerdir: 10 saat çalışmış bir parçanın anlık bozulma hızı yeni bir parçanınkiyle aynıdır. Üstelik <b>sabit hazard rate'e sahip tek sürekli dağılım Exponential(λ)</b>'dır.</p>

<h3>Ters formül: λ(t)'den F̄(t) ve F(t)'yi bulma</h3>
<p>Hazard rate fonksiyonu λ(t), dağılımı <b>tek türlü (uniquely)</b> belirler. F̄'(t) = −f(t) olduğundan:</p>
<div class="model">λ(t) = f(t) / F̄(t) = −F̄'(t) / F̄(t) = − d/dt [ ln F̄(t) ]

İki tarafı 0'dan t'ye integre edelim (F(0) = 0 ⇒ F̄(0) = 1 ⇒ ln F̄(0) = 0):
  ln F̄(t) = −∫<sub>0</sub><sup>t</sup> λ(s) ds

Ters formüller:
  F̄(t) = P{X &gt; t} = exp( −∫<sub>0</sub><sup>t</sup> λ(s) ds )
  F(t) = P{X ≤ t} = 1 − exp( −∫<sub>0</sub><sup>t</sup> λ(s) ds )
  f(t) = λ(t)·F̄(t) = λ(t)·exp( −∫<sub>0</sub><sup>t</sup> λ(s) ds )

Koşullu sağkalım (s yaşına ulaşmış parçanın t süre daha dayanması):
  P{X &gt; s + t | X &gt; s} = F̄(s + t) / F̄(s) = exp( −∫<sub>s</sub><sup>s+t</sup> λ(u) du )</div>
<p>Not: F̄(∞) = 0 (parçanın eninde sonunda bozulması) için λ(t) ≥ 0 ve ∫<sub>0</sub><sup>∞</sup> λ(s) ds = ∞ gerekir.</p>

<h3>IFR ve DFR kavramları (kısa)</h3>
<ul>
  <li><b>IFR (Increasing Failure Rate — artan hazard):</b> λ(t), t ile artar. Yaşlandıkça yıpranan parçalar (mekanik aşınma, ileri yaşlarda insan ömrü, doğrusal λ(t) = a + bt, b &gt; 0). Bu durumda P{X &gt; s + t | X &gt; s} &lt; P{X &gt; t}.</li>
  <li><b>DFR (Decreasing Failure Rate — azalan hazard):</b> λ(t), t ile azalır. Erken arızalar (bebek ölümü / kusurlu üretim) elendikten sonra kalanlar daha dayanıklı hale gelir (ör. Pareto tipi λ(t) = k/(c + t)). Bu durumda P{X &gt; s + t | X &gt; s} &gt; P{X &gt; t}.</li>
  <li><b>CFR (Constant Failure Rate — sabit hazard):</b> λ(t) = λ sabit ⇒ Exponential(λ).</li>
</ul>

<h3>Çözümlü örnekler (Ross 5.5.1 tarzı)</h3>

<p><b>1) Doğrusal artan hazard rate: λ(t) = a + bt (a ≥ 0, b &gt; 0; Ross):</b></p>
<div class="model">∫<sub>0</sub><sup>t</sup> (a + bs) ds = at + (b/2)t<sup>2</sup>
⇒  F̄(t) = exp( −at − bt<sup>2</sup>/2 ),    F(t) = 1 − exp( −at − bt<sup>2</sup>/2 )
⇒  f(t) = (a + bt)·exp( −at − bt<sup>2</sup>/2 )    (t ≥ 0)
   <span class="muted">(Özel durum a = 0: λ(t) = bt ⇒ f(t) = bt·e<sup>−bt²/2</sup>, 5.1'deki Rayleigh dağılımı!)</span>

Sayısal örnek: λ(t) = 0.1 + 0.2t (t ≥ 0) için:
• Λ(2) = ∫<sub>0</sub><sup>2</sup> (0.1 + 0.2s) ds = [0.1s + 0.1s<sup>2</sup>]<sub>0</sub><sup>2</sup> = 0.2 + 0.4 = <b>0.6</b>
  F̄(2) = P{X &gt; 2} = e<sup>−0.6</sup> ≈ <b>0.5488</b>,   F(2) = 1 − e<sup>−0.6</sup> ≈ <b>0.4512</b>
• P{X &gt; 3 | X &gt; 1} = exp( −∫<sub>1</sub><sup>3</sup> (0.1 + 0.2u) du ) = exp( −[(0.3 + 0.9) − (0.1 + 0.1)] )
                   = e<sup>−1</sup> ≈ <b>0.3679</b>   (&lt; P{X &gt; 2} = 0.5488, çünkü IFR!)</div>

<p><b>2) Hazard rate iki katına çıkarsa — sigara içen / içmeyen örneği (Ross Example 5c):</b><br>
İki grubun hazard rate'leri arasında her yaşta <b>λ<sub>2</sub>(t) = 2λ<sub>1</sub>(t)</b> ilişkisi varsa (genel olarak λ<sub>2</sub>(t) = c·λ<sub>1</sub>(t)):</p>
<div class="model">F̄<sub>2</sub>(t) = exp( −∫<sub>0</sub><sup>t</sup> 2λ<sub>1</sub>(s) ds ) = [ exp( −∫<sub>0</sub><sup>t</sup> λ<sub>1</sub>(s) ds ) ]<sup>2</sup> = <b>[F̄<sub>1</sub>(t)]<sup>2</sup></b>
Genel:  λ<sub>2</sub>(t) = c·λ<sub>1</sub>(t)   ⇒   F̄<sub>2</sub>(t) = [F̄<sub>1</sub>(t)]<sup>c</sup>

Sigara örneği (Ross Example 5c): Sigara içenlerin her yaştaki anlık ölüm oranı (hazard rate)
içmeyenlerin 2 katı olsun (λ<sub>içen</sub>(t) = 2λ<sub>içmeyen</sub>(t)):
• İçmeyen birinin 70 yaşına kadar yaşama olasılığı F̄<sub>1</sub>(70) = 0.80 ise:
  Sigara içenin 70 yaşına ulaşma olasılığı: F̄<sub>2</sub>(70) = 0.80<sup>2</sup> = <b>0.64</b>
  (70'ten önce ölme olasılığı %20'den %40'a değil <b>%36</b>'ya çıkar!)
• İçmeyen için F̄<sub>1</sub>(80) = 0.50 ise, içen için F̄<sub>2</sub>(80) = 0.50<sup>2</sup> = <b>0.25</b>.
• 50'den 70'e koşullu sağkalım içmeyende 0.85 ise, içende 0.85<sup>2</sup> = <b>0.7225</b>.</div>

<p><b>3) Verilen F / f'den λ(t) bulma (Uniform, Weibull, Pareto):</b></p>
<div class="model">• Uniform(0, b): f(t) = 1/b, F̄(t) = (b − t)/b  ⇒  <b>λ(t) = 1 / (b − t)</b>  (0 &lt; t &lt; b, IFR)
  Ör. U(0, 10) için λ(5) = 1/5 = 0.2; λ(9.5) = 1/0.5 = <b>2 &gt; 1</b>!
• Weibull (k = 2): F̄(t) = e<sup>−t²</sup>, f(t) = 2t·e<sup>−t²</sup>  ⇒  <b>λ(t) = 2t</b>  (t ≥ 0, IFR)
• Pareto: F̄(t) = (2 / (2 + t))<sup>3</sup>, f(t) = 24 / (2 + t)<sup>4</sup>  ⇒  <b>λ(t) = 3 / (2 + t)</b>  (t ≥ 0, DFR)</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>λ(t) bir olasılık DEĞİLDİR!</b> Bir yoğunluk/hızdır; <b>1'den büyük olabilir</b> (ör. Exp(λ = 3) için λ(t) = 3; Uniform(0, 10) için λ(9.5) = 2). Olasılık olan λ(t) dt'dir.</li>
  <li><b>Payda F̄(t) = 1 − F(t)'dir, F(t) değil!</b> λ(t) = f(t)/[1 − F(t)] yerine f(t)/F(t) yazmak en sık yapılan formül hatasıdır.</li>
  <li><b>Sabit hazard ↔ hafızasızlık:</b> Yalnızca Exponential(λ) dağılımında λ(t) sabittir. Uniform'da f(t) sabit olsa da F̄(t) azaldığı için λ(t) = 1/(b − t) <b>artar</b>!</li>
  <li><b>Hazard 2 katına çıkınca F̄ yarıya düşmez, karesine gider:</b> F̄<sub>2</sub>(t) = [F̄<sub>1</sub>(t)]<sup>2</sup> (0.80 → 0.64, 0.40 değil!).</li>
  <li><b>Koşullu sağkalım sınırları:</b> P{X &gt; s + t | X &gt; s} = exp(−∫<sub><b>s</b></sub><sup><b>s+t</b></sup> λ(u) du); integrali 0'dan t'ye değil <b>s'den s + t'ye</b> al!</li>
</ul></div>
`;

  PT.content.concepts['5.6'] = [
    {
      q: 'Pozitif sürekli bir rastgele değişken X için hazard rate fonksiyonu λ(t) nasıl tanımlanır?',
      options: [
        'λ(t) = f(t) / F̄(t) = f(t) / (1 − F(t))',
        'λ(t) = f(t) / F(t)',
        'λ(t) = F̄(t) / f(t)',
        'λ(t) = (1 − F(t)) · f(t)',
      ],
      answer: 0,
      explain: 'Hazard rate tanımı λ(t) = f(t) / F̄(t) = f(t) / (1 − F(t)) şeklindedir. Payda t anına kadar hayatta kalma olasılığı F̄(t) = P{X &gt; t}\'dir; F(t) değil.',
    },
    {
      q: 'Hazard rate fonksiyonu λ(t) için aşağıdakilerden hangisi <b>yanlıştır</b>?',
      options: [
        'Her t ≥ 0 için 0 ≤ λ(t) ≤ 1 olmak zorundadır',
        'λ(t) dt, t yaşına ulaşmış bir parçanın (t, t + dt) aralığında bozulma koşullu olasılığıdır',
        'λ(t) fonksiyonu X\'in dağılım fonksiyonu F(t)\'yi tek türlü belirler',
        'F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> λ(s) ds) eşitliği geçerlidir',
      ],
      answer: 0,
      explain: 'λ(t) bir olasılık değil <i>anlık hız</i>dır; dolayısıyla 1\'den büyük olabilir (ör. Exp(3) için λ(t) = 3, Uniform(0, 1) için λ(0.9) = 10). Gereken tek işaret koşulu λ(t) ≥ 0\'dır.',
    },
    {
      q: 'Bir sürekli rastgele değişkenin hazard rate fonksiyonu tüm t ≥ 0 için sabit λ(t) = λ &gt; 0 ise X hangi dağılıma sahiptir?',
      options: [
        'Exponential(λ)',
        'Uniform(0, 1/λ)',
        'Gamma(2, λ)',
        'Normal(1/λ, 1/λ<sup>2</sup>)',
      ],
      answer: 0,
      explain: 'F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> λ ds) = e<sup>−λt</sup> ⇒ F(t) = 1 − e<sup>−λt</sup>, yani X ~ Exponential(λ). Sabit hazard rate, hafızasızlık özelliğinin eşdeğeridir.',
    },
    {
      q: 'X ~ Uniform(0, 10) için hazard rate fonksiyonu λ(t) (0 &lt; t &lt; 10) nedir ve IFR/DFR/CFR sınıflarından hangisine girer?',
      options: [
        'λ(t) = 1 / (10 − t) — artan hazard (IFR)',
        'λ(t) = 1/10 — sabit hazard (CFR)',
        'λ(t) = 1 / t — azalan hazard (DFR)',
        'λ(t) = (10 − t) / 10 — azalan hazard (DFR)',
      ],
      answer: 0,
      explain: 'f(t) = 1/10 ve F̄(t) = (10 − t)/10 ⇒ λ(t) = (1/10) / ((10 − t)/10) = 1/(10 − t). t arttıkça payda küçüldüğünden λ(t) artar (IFR) ve t → 10<sup>−</sup> iken ∞\'a gider.',
    },
    {
      q: 'Sigara içenlerin her yaştaki ölüm hazard rate\'i içmeyenlerin 2 katıdır: λ<sub>2</sub>(t) = 2λ<sub>1</sub>(t). İçmeyen birinin 70 yaşına kadar yaşama olasılığı 0.80 ise, sigara içenin 70 yaşına kadar yaşama olasılığı kaçtır? (Ross Example 5c)',
      options: ['0.64', '0.40', '0.60', '0.90'],
      answer: 0,
      explain: 'λ<sub>2</sub>(t) = 2λ<sub>1</sub>(t) ⇒ F̄<sub>2</sub>(t) = exp(−2∫<sub>0</sub><sup>t</sup> λ<sub>1</sub>(s) ds) = [F̄<sub>1</sub>(t)]<sup>2</sup> = 0.80<sup>2</sup> = 0.64. Sağkalım olasılığı yarıya (0.40) düşmez, karesine gider!',
    },
    {
      q: 'λ(t) = 0.1 + 0.2t (t ≥ 0) doğrusal hazard rate\'ine sahip X için P{X &gt; 2} kaçtır?',
      options: ['e<sup>−0.6</sup> ≈ 0.5488', 'e<sup>−0.5</sup> ≈ 0.6065', '1 − e<sup>−0.6</sup> ≈ 0.4512', 'e<sup>−1.0</sup> ≈ 0.3679'],
      answer: 0,
      explain: '∫<sub>0</sub><sup>2</sup> (0.1 + 0.2s) ds = [0.1s + 0.1s<sup>2</sup>]<sub>0</sub><sup>2</sup> = 0.2 + 0.4 = 0.6 ⇒ F̄(2) = P{X &gt; 2} = e<sup>−0.6</sup> ≈ 0.5488. (0.5 değeri λ(2)\'dir, integral değil!)',
    },
    {
      q: 'Aynı λ(t) = 0.1 + 0.2t dağılımı için t = 1 saat yaşamış bir parçanın 2 saat daha dayanma olasılığı P{X &gt; 3 | X &gt; 1} hangisidir?',
      options: [
        'e<sup>−1</sup> ≈ 0.3679',
        'e<sup>−0.6</sup> ≈ 0.5488',
        'e<sup>−1.2</sup> ≈ 0.3012',
        'e<sup>−0.2</sup> ≈ 0.8187',
      ],
      answer: 0,
      explain: 'P{X &gt; 3 | X &gt; 1} = exp(−∫<sub>1</sub><sup>3</sup> (0.1 + 0.2u) du) = exp(−[(0.3 + 0.9) − (0.1 + 0.1)]) = e<sup>−1</sup> ≈ 0.3679. Dağılım IFR olduğundan P{X &gt; 2} = e<sup>−0.6</sup>\'dan küçüktür.',
    },
    {
      q: 'F̄(t) = e<sup>−c t²</sup> (t ≥ 0, c &gt; 0) sağkalım fonksiyonuna sahip rastgele değişkenin hazard rate\'i λ(t) nedir?',
      options: ['λ(t) = 2ct', 'λ(t) = ct<sup>2</sup>', 'λ(t) = 2ct·e<sup>−ct²</sup>', 'λ(t) = c'],
      answer: 0,
      explain: 'λ(t) = −(d/dt) ln F̄(t) = −(d/dt)(−ct<sup>2</sup>) = 2ct (ya da f(t)/F̄(t) = 2ct·e<sup>−ct²</sup>/e<sup>−ct²</sup> = 2ct). 2ct·e<sup>−ct²</sup> ise PDF\'tir.',
    },
    {
      q: 'X, artan hazard rate (IFR) özelliğine sahipse tüm s, t &gt; 0 için P{X &gt; s + t | X &gt; s} ile P{X &gt; t} arasında hangi ilişki vardır?',
      options: [
        'P{X &gt; s + t | X &gt; s} ≤ P{X &gt; t}',
        'P{X &gt; s + t | X &gt; s} ≥ P{X &gt; t}',
        'P{X &gt; s + t | X &gt; s} = P{X &gt; t}',
        'Sadece s &lt; t iken karşılaştırılabilir',
      ],
      answer: 0,
      explain: 'λ(u) artan olduğundan ∫<sub>s</sub><sup>s+t</sup> λ(u) du ≥ ∫<sub>0</sub><sup>t</sup> λ(u) du ⇒ exp(−∫<sub>s</sub><sup>s+t</sup> λ) ≤ exp(−∫<sub>0</sub><sup>t</sup> λ). Yani yaşlanmış parça yeni parçaya göre daha az dayanır.',
    },
    {
      q: 'F̄(t) = (2 / (2 + t))<sup>3</sup> (t ≥ 0) için λ(t) nedir ve bu dağılım IFR mi DFR midir?',
      options: [
        'λ(t) = 3 / (2 + t) — azalan hazard (DFR)',
        'λ(t) = 3 / (2 + t) — artan hazard (IFR)',
        'λ(t) = 24 / (2 + t)<sup>4</sup> — azalan hazard (DFR)',
        'λ(t) = 6 / (2 + t) — azalan hazard (DFR)',
      ],
      answer: 0,
      explain: 'ln F̄(t) = 3 ln 2 − 3 ln(2 + t) ⇒ λ(t) = −(d/dt) ln F̄(t) = 3 / (2 + t). t büyüdükçe λ(t) küçüldüğü için DFR (azalan hazard) dağılımıdır.',
    },
  ];

  /* ===================================================================== 5.7 */
  PT.content.summaries['5.7'] = `
<h2>5.7 Gamma dağılımı</h2>
<div class="warnbox"><b>Uyarı — ders notlarında yok!</b> Bu konu ders notlarında yok. Hoca 2. vize için "Gamma'ya kadar sorumlusunuz" dedi; bu bölüm Ross (<i>A First Course in Probability</i>) <b>5.6.1</b>'den eklendi. Sınavda çıkıp çıkmayacağı belirsiz — önce notlardaki konulara çalış. Ayrıca <b>"Gamma'ya kadar" ifadesi Gamma'yı kapsamıyor da olabilir; emin olmak için hocaya/asistana sor.</b></div>

<h3>Gamma fonksiyonu Γ(α) ve temel değerler (Ross 5.6.1)</h3>
<p>Gamma dağılımının normalleştirme sabiti, pozitif reel α &gt; 0 için tanımlı <b>Gamma fonksiyonu Γ(α)</b>'dır:</p>
<div class="model">Tanım:             Γ(α) = ∫<sub>0</sub><sup>∞</sup> e<sup>−y</sup> y<sup>α−1</sup> dy      (α &gt; 0)

Özyineleme:        Γ(α) = (α − 1) · Γ(α − 1)      (α &gt; 1, kısmi integrasyon ile)
Başlangıç değeri:  Γ(1) = ∫<sub>0</sub><sup>∞</sup> e<sup>−y</sup> dy = 1
Tamsayı n ≥ 1:     Γ(n) = (n − 1)!
Yarım tamsayı:     Γ(1/2) = √π   ⇒   Γ(3/2) = (1/2)√π,   Γ(5/2) = (3/4)√π,   Γ(7/2) = (15/8)√π</div>

<h3>Gamma(α, λ) dağılımı: PDF, E[X] ve Var(X)</h3>
<p>Parametreleri <b>α &gt; 0</b> (şekil / shape) ve <b>λ &gt; 0</b> (hız / rate — <a href="#/t/5.5">5.5 Üstel dağılım</a> ile aynı λ) olan <b>Gamma(α, λ)</b> rastgele değişkeninin yoğunluğu:</p>
<div class="model">PDF:   f(x) = [ λ e<sup>−λx</sup> (λx)<sup>α−1</sup> ] / Γ(α) = [ λ<sup>α</sup> / Γ(α) ] x<sup>α−1</sup> e<sup>−λx</sup>,     x ≥ 0   (x &lt; 0 için 0)

Moment formülü:  E[X<sup>k</sup>] = Γ(α + k) / (λ<sup>k</sup> Γ(α))

Beklenen değer:  E[X]   = α / λ
İkinci moment:   E[X<sup>2</sup>] = α(α + 1) / λ<sup>2</sup>
Varyans:         Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = α / λ<sup>2</sup></div>

<h3>Özel durumlar ve Poisson süreci bağlantısı (Ross 5.6.1)</h3>
<ul>
  <li><b>α = 1 ⇒ Exponential(λ):</b> f(x) = λe<sup>−λx</sup>/Γ(1) = λe<sup>−λx</sup>, E[X] = 1/λ, Var(X) = 1/λ<sup>2</sup> (bkz. <a href="#/t/5.5">5.5</a>).</li>
  <li><b>n bağımsız Exponential(λ)'nın toplamı ~ Gamma(n, λ):</b> Hızı λ olan bir Poisson sürecinde ardışık olaylar arası süreler X<sub>1</sub>, X<sub>2</sub>, …, X<sub>n</sub> bağımsız Exponential(λ) dağılımlıdır. <b>n. olayın gerçekleşme zamanı T<sub>n</sub> = X<sub>1</sub> + … + X<sub>n</sub> ~ Gamma(n, λ)</b> olur.</li>
  <li><b>Ki-kare (chi-square) bağlantısı:</b> n serbestlik dereceli ki-kare dağılımı χ<sup>2</sup><sub>n</sub>, <b>Gamma(α = n/2, λ = 1/2)</b> dağılımının özel durumudur (standart normal Z<sub>i</sub>'ler için ∑<sub>i=1</sub><sup>n</sup> Z<sub>i</sub><sup>2</sup> ~ χ<sup>2</sup><sub>n</sub>).</li>
</ul>

<p>Tamsayı α = n için <b>T<sub>n</sub> ≤ t</b> olayı, [0, t] aralığında gerçekleşen olay sayısı N(t) ~ Poisson(λt)'nin <b>en az n</b> olmasıyla (N(t) ≥ n) birebir aynıdır! Bu sayede integral almadan kapalı formda CDF yazılır:</p>
<div class="model">T<sub>n</sub> ~ Gamma(n, λ)  (n pozitif tamsayı),  N(t) ~ Poisson(λt):

  F(t) = P{T<sub>n</sub> ≤ t} = P{N(t) ≥ n} = ∑<sub>j=n</sub><sup>∞</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j! = 1 − ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!

  Sağ kuyruk:  P{T<sub>n</sub> &gt; t} = P{N(t) &lt; n} = ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!

  (Türev alınca teleskopik toplam sadeleşir ve f(t) = λe<sup>−λt</sup>(λt)<sup>n−1</sup>/(n − 1)! elde edilir.)</div>

<h3>Çözümlü örnekler</h3>

<p><b>1) Gamma fonksiyonu değerleri:</b></p>
<div class="model">• Γ(5) = (5 − 1)! = 4! = <b>24</b>     (5! = 120 DEĞİL!)
• Γ(5/2) = (3/2)·Γ(3/2) = (3/2)·(1/2)·Γ(1/2) = <b>(3/4)√π ≈ 1.3293</b>
• Γ(7/2) = (5/2)·Γ(5/2) = <b>(15/8)√π ≈ 3.3234</b></div>

<p><b>2) Poisson süreciyle P(T<sub>n</sub> ≤ t) ve E/Var hesabı:</b> Bir sunucuya arızalar saatte ortalama <b>λ = 2</b> hızla (Poisson süreci) geliyor. 3. arızanın gerçekleşme zamanı T<sub>3</sub> ~ Gamma(n = 3, λ = 2):</p>
<div class="model">E[T<sub>3</sub>] = α / λ = 3 / 2 = <b>1.5 saat</b>,     Var(T<sub>3</sub>) = α / λ<sup>2</sup> = 3 / 4 = <b>0.75 saat<sup>2</sup></b>

t = 1 saat için λt = 2·1 = 2:
• P{T<sub>3</sub> &gt; 1} = P{N(1) ≤ 2} = e<sup>−2</sup> (1 + 2 + 2<sup>2</sup>/2!) = 5e<sup>−2</sup> ≈ <b>0.6767</b>
• P{T<sub>3</sub> ≤ 1} = 1 − 5e<sup>−2</sup> ≈ <b>0.3233</b></div>

<p><b>3) 4 bağımsız yedek bileşen:</b> Her bileşenin ömrü bağımsız Exp(λ = 1/5) (ortalama 5 ay). 4 bileşenin toplam ömrü T<sub>4</sub> ~ Gamma(4, 1/5):</p>
<div class="model">E[T<sub>4</sub>] = 4 / (1/5) = <b>20 ay</b>,     Var(T<sub>4</sub>) = 4 / (1/25) = <b>100 ay<sup>2</sup></b> (σ = 10)
15 ayda 4 bileşenin de tükenmesi (λt = 15/5 = 3):
  P{T<sub>4</sub> &gt; 15} = e<sup>−3</sup> (1 + 3 + 3<sup>2</sup>/2! + 3<sup>3</sup>/3!) = e<sup>−3</sup>(1 + 3 + 4.5 + 4.5) = 13e<sup>−3</sup> ≈ <b>0.6472</b>
  P{T<sub>4</sub> ≤ 15} = 1 − 13e<sup>−3</sup> ≈ <b>0.3528</b></div>

<p><b>4) E ve Var'dan (α, λ) geri bulma ve PDF tanıma:</b></p>
<div class="model">• X ~ Gamma(α, λ) için E[X] = 6 ve Var(X) = 12 veriliyor:
  λ = E[X] / Var(X) = 6 / 12 = <b>1/2</b>;    α = λ·E[X] = (1/2)·6 = <b>3</b>.
• f(x) = c·x<sup>2</sup> e<sup>−3x</sup> (x ≥ 0):  x<sup>α−1</sup> ⇒ α − 1 = 2 ⇒ <b>α = 3</b>,  e<sup>−λx</sup> ⇒ <b>λ = 3</b>;
  c = λ<sup>α</sup> / Γ(α) = 3<sup>3</sup> / 2! = <b>27/2</b>;   E[X] = 3/3 = <b>1</b>,   Var(X) = 3/9 = <b>1/3</b>.</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Parametrizasyon (rate λ vs scale θ = 1/λ):</b> Ross ve bu ders <b>hız parametresi λ</b> kullanır: e<sup>−λx</sup>, E[X] = α/λ, Var(X) = α/λ<sup>2</sup>. Bazı kaynaklar ölçek parametresi θ = 1/λ ile E = αθ, Var = αθ<sup>2</sup> yazar — hangisinin verildiğini mutlaka kontrol et!</li>
  <li><b>Γ(n) = (n − 1)!, n! DEĞİL:</b> Γ(5) = 4! = 24 (120 değil), Γ(3) = 2! = 2 (6 değil).</li>
  <li><b>E[X] = α/λ ve Var(X) = α/λ<sup>2</sup>:</b> α ile λ'yı ters yazma (λ/α değil!) ve varyansta α'nın karesini alma (α<sup>2</sup>/λ<sup>2</sup> değil!). Kontrol: α = 1 yazınca Exp(λ) için 1/λ ve 1/λ<sup>2</sup> çıkmalı.</li>
  <li><b>Poisson toplamında üst sınır n − 1'dir:</b> P{T<sub>n</sub> &gt; t} = ∑<sub>j=0</sub><sup><b>n−1</b></sup> e<sup>−λt</sup>(λt)<sup>j</sup>/j!. j = n terimini dahil etme (T<sub>n</sub> &gt; t ⇔ en çok n − 1 olay)!</li>
  <li><b>Özel durumlar:</b> Exponential için <b>α = 1</b> (λ = 1 değil!); χ<sup>2</sup><sub>n</sub> için <b>α = n/2, λ = 1/2</b>.</li>
</ul></div>
`;

  PT.content.concepts['5.7'] = [
    {
      q: 'Γ(5) ve Γ(5/2) değerleri sırasıyla hangisidir?',
      options: [
        '24 ve (3/4)√π',
        '120 ve (3/4)√π',
        '24 ve (15/8)√π',
        '120 ve (5/2)√π',
      ],
      answer: 0,
      explain: 'Tamsayı n için Γ(n) = (n − 1)! ⇒ Γ(5) = 4! = 24 (5! = 120 değil!). Yarım tamsayıda Γ(5/2) = (3/2)·(1/2)·Γ(1/2) = (3/4)√π.',
    },
    {
      q: 'Ross\'un hız (rate) parametrizasyonunda X ~ Gamma(α, λ) için E[X] ve Var(X) nedir?',
      options: [
        'E[X] = α / λ,   Var(X) = α / λ<sup>2</sup>',
        'E[X] = λ / α,   Var(X) = λ / α<sup>2</sup>',
        'E[X] = α / λ,   Var(X) = α<sup>2</sup> / λ<sup>2</sup>',
        'E[X] = αλ,   Var(X) = αλ<sup>2</sup>',
      ],
      answer: 0,
      explain: 'Ross\'ta λ hız (rate) parametresidir: E[X] = α/λ, Var(X) = α/λ<sup>2</sup>. Kontrol: α = 1 ⇒ Exp(λ) için 1/λ ve 1/λ<sup>2</sup> verir. (αλ ve αλ<sup>2</sup> ölçek parametresi θ = 1/λ içindir.)',
    },
    {
      q: 'X ~ Gamma(α, λ) hangi parametre koşulunda Exponential(λ) dağılımına indirgenir?',
      options: ['α = 1', 'λ = 1', 'α = λ', 'α = 1/2'],
      answer: 0,
      explain: 'α = 1 yazılınca f(x) = λe<sup>−λx</sup>(λx)<sup>0</sup>/Γ(1) = λe<sup>−λx</sup> (x ≥ 0) elde edilir. λ = 1 değil, α = 1 şartı gerekir.',
    },
    {
      q: 'X<sub>1</sub>, X<sub>2</sub>, …, X<sub>n</sub> bağımsız ve aynı Exponential(λ) dağılımlı ise toplam T<sub>n</sub> = X<sub>1</sub> + … + X<sub>n</sub> hangi dağılıma sahiptir?',
      options: [
        'Gamma(n, λ)',
        'Exponential(nλ)',
        'Gamma(λ, n)',
        'Gamma(n, nλ)',
      ],
      answer: 0,
      explain: 'n bağımsız Exp(λ) bekleme süresinin toplamı, hızı λ olan Poisson sürecinde n. olayın zamanıdır: T<sub>n</sub> ~ Gamma(n, λ). Ortalaması n/λ, varyansı n/λ<sup>2</sup> olur.',
    },
    {
      q: 'Hızı λ olan bir Poisson sürecinde n. olayın zamanı T<sub>n</sub> ~ Gamma(n, λ) için P{T<sub>n</sub> ≤ t} olasılığı Poisson toplamıyla nasıl yazılır?',
      options: [
        '1 − ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!',
        '1 − ∑<sub>j=0</sub><sup>n</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!',
        '∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!',
        'e<sup>−λt</sup> (λt)<sup>n</sup> / n!',
      ],
      answer: 0,
      explain: 'T<sub>n</sub> ≤ t ⇔ [0, t] aralığında en az n olay gerçekleşti (N(t) ≥ n) ⇒ P{T<sub>n</sub> ≤ t} = 1 − P{N(t) ≤ n − 1} = 1 − ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup>(λt)<sup>j</sup>/j!.',
    },
    {
      q: 'Bir sunucuya saatte ortalama λ = 2 arıza geliyor (Poisson süreci). 3. arızanın ilk 1 saat içinde gerçekleşme olasılığı P{T<sub>3</sub> ≤ 1} hangisidir?',
      options: [
        '1 − 5e<sup>−2</sup> ≈ 0.3233',
        '5e<sup>−2</sup> ≈ 0.6767',
        '1 − (19/3)e<sup>−2</sup> ≈ 0.1429',
        '1 − e<sup>−2</sup> ≈ 0.8647',
      ],
      answer: 0,
      explain: 'λt = 2, n = 3 ⇒ P{T<sub>3</sub> &gt; 1} = e<sup>−2</sup>(1 + 2 + 2<sup>2</sup>/2!) = 5e<sup>−2</sup> ≈ 0.6767 ⇒ P{T<sub>3</sub> ≤ 1} = 1 − 5e<sup>−2</sup> ≈ 0.3233. j = 3 terimini (8/6 = 4/3) eklemek klasik tuzaktır!',
    },
    {
      q: 'X ~ Gamma(α, λ) rastgele değişkeninin E[X] = 6 ve Var(X) = 12 olduğu biliniyor. (α, λ) parametre çifti nedir?',
      options: [
        'α = 3,  λ = 1/2',
        'α = 3,  λ = 2',
        'α = 12,  λ = 2',
        'α = 6,  λ = 1/2',
      ],
      answer: 0,
      explain: 'E[X]/Var(X) = (α/λ)/(α/λ<sup>2</sup>) = λ ⇒ λ = 6/12 = 1/2. Sonra α = λ·E[X] = (1/2)·6 = 3. (Kontrol: E = 3/(1/2) = 6, Var = 3/(1/4) = 12.)',
    },
    {
      q: 'Yoğunluk fonksiyonu f(x) = c · x<sup>2</sup> e<sup>−3x</sup> (x ≥ 0) olan Gamma dağılımı için normalleştirme sabiti c ve E[X] nedir?',
      options: [
        'c = 27/2,  E[X] = 1',
        'c = 9/2,  E[X] = 2/3',
        'c = 27/6,  E[X] = 1',
        'c = 27/2,  E[X] = 3',
      ],
      answer: 0,
      explain: 'x<sup>α−1</sup> = x<sup>2</sup> ⇒ α = 3 ve e<sup>−λx</sup> = e<sup>−3x</sup> ⇒ λ = 3. c = λ<sup>α</sup>/Γ(α) = 3<sup>3</sup>/Γ(3) = 27/2! = 27/2; E[X] = α/λ = 3/3 = 1.',
    },
    {
      q: 'n serbestlik dereceli ki-kare (chi-square, χ<sup>2</sup><sub>n</sub>) dağılımı hangi Gamma(α, λ) dağılımına eşittir?',
      options: [
        'Gamma(n/2, 1/2)',
        'Gamma(n, 1/2)',
        'Gamma(n/2, 2)',
        'Gamma(1/2, n/2)',
      ],
      answer: 0,
      explain: 'Ross 5.6.1: χ<sup>2</sup><sub>n</sub> dağılımı Gamma(α = n/2, λ = 1/2) özel durumudur. Dolayısıyla E[χ<sup>2</sup><sub>n</sub>] = n ve Var(χ<sup>2</sup><sub>n</sub>) = 2n çıkar.',
    },
    {
      q: 'Gamma(α, λ) dağılımı için E[X<sup>2</sup>] ifadesi aşağıdakilerden hangisidir?',
      options: [
        'α(α + 1) / λ<sup>2</sup>',
        'α<sup>2</sup> / λ<sup>2</sup>',
        'α / λ<sup>2</sup>',
        '2α / λ<sup>2</sup>',
      ],
      answer: 0,
      explain: 'E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup> = α/λ<sup>2</sup> + α<sup>2</sup>/λ<sup>2</sup> = α(α + 1)/λ<sup>2</sup> (aynı zamanda Γ(α + 2)/(λ<sup>2</sup>Γ(α))). α/λ<sup>2</sup> varyanstır, E[X<sup>2</sup>] değil.',
    },
  ];

  /* ============================================================ Formül kartı */
  PT.content.cheatsheet += `
<section class="cheat-sec" data-cat="ch5">
<h2>Hazard Rate ve Gamma <span class="cheat-badge">5.6 – 5.7 · Ross 5.5.1, 5.6.1</span></h2>
<div class="cheat-grid">
  <div class="cheat-card">
    <div class="cheat-label">5.6 Hazard Rate (Failure Rate) Fonksiyonu</div>
    <div class="cheat-math">
      $\\overline{F}(t) = 1 - F(t) = P\\{X &gt; t\\}, \\quad \\lambda(t) = \\dfrac{f(t)}{\\overline{F}(t)}$<br>
      $P\\{X \\in (t, t+dt) \\mid X &gt; t\\} \\approx \\lambda(t)\\,dt$<br>
      $\\overline{F}(t) = \\exp\\!\\left(-\\displaystyle\\int_0^t \\lambda(s)\\,ds\\right), \\quad f(t) = \\lambda(t)\\overline{F}(t)$<br>
      $P\\{X &gt; s+t \\mid X &gt; s\\} = \\dfrac{\\overline{F}(s+t)}{\\overline{F}(s)} = \\exp\\!\\left(-\\displaystyle\\int_s^{s+t} \\lambda(u)\\,du\\right)$
    </div>
    <div class="cheat-note">$\\lambda(t)=\\lambda \\iff \\text{Exp}(\\lambda)$; $\\lambda_2(t)=c\\lambda_1(t) \\implies \\overline{F}_2(t)=[\\overline{F}_1(t)]^c$; IFR / DFR / CFR.</div>
  </div>
  <div class="cheat-card">
    <div class="cheat-label">5.7 Gamma Dağılımı (hız $\\lambda$)</div>
    <div class="cheat-math">
      $\\Gamma(\\alpha) = \\displaystyle\\int_0^\\infty e^{-y}y^{\\alpha-1}\\,dy = (\\alpha-1)\\Gamma(\\alpha-1), \\; \\Gamma(n)=(n-1)!, \\; \\Gamma\\!\\left(\\frac{1}{2}\\right)=\\sqrt{\\pi}$<br>
      $f(x) = \\dfrac{\\lambda^\\alpha}{\\Gamma(\\alpha)} x^{\\alpha-1} e^{-\\lambda x} \\; (x \\ge 0)$<br>
      $E[X] = \\dfrac{\\alpha}{\\lambda}, \\quad \\text{Var}(X) = \\dfrac{\\alpha}{\\lambda^2}, \\quad E[X^2] = \\dfrac{\\alpha(\\alpha+1)}{\\lambda^2}$<br>
      $\\alpha=1 \\implies \\text{Exp}(\\lambda), \\quad \\chi^2_n = \\text{Gamma}(\\frac{n}{2}, \\frac{1}{2}), \\quad \\sum_{i=1}^n \\text{Exp}(\\lambda) \\sim \\text{Gamma}(n,\\lambda)$<br>
      $T_n \\sim \\text{Gamma}(n,\\lambda): \\; P\\{T_n \\le t\\} = 1 - \\displaystyle\\sum_{j=0}^{n-1} e^{-\\lambda t}\\frac{(\\lambda t)^j}{j!}$
    </div>
    <div class="cheat-note">Ters momentler: $\\lambda = E/\\text{Var}$, $\\alpha = E^2/\\text{Var}$.</div>
  </div>
</div>
</section>
`;
})();
