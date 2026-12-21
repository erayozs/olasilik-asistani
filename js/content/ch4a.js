/* Bölüm 4a · Kesikli Rastgele Değişkenler, Beklenen Değer ve Varyans — konular 4.1, 4.2, 4.3
   Kaynak: H6 s.27–72; H7 s.1–12 (H7 s.1 = Corollary 4.1, H7 s.2–12 = Variance tekrarı).
   Notlardaki formüllerin çoğu görsel; standart (Ross) yazımla yeniden yazıldı.
   Notlarda olmayan ek açıklama/doğrulamalar "(notlarda yok)" diye işaretlendi.
   NOT: H6 s.33'teki yazı-tura (en çok n atış) örneğinde slaytın son satırında P{X=n} = (1-p)^(n-1) p yazıyor;
        doğru Ross sonucu P{X=n} = (1-p)^(n-1)'dir (n-1 tura sonrası son atış H de olsa T de olsa durulur; toplam 1 eder).
        Özette doğru ifade verilip slayt yazım hatasına not düşülmüştür. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 4.1 */
  PT.content.summaries['4.1'] = `
<h2>4.1 Rastgele değişkenler, PMF ve CDF</h2>
<p class="note">Ders notu: H6 s.27–41 (formüllerin çoğu notlarda görsel; standart Ross yazımıyla yazıldı)</p>

<h3>Rastgele değişken (Random variable — H6 s.27)</h3>
<p>Bir deneyde çoğu zaman deneyin tam çıktısından (outcome) ziyade çıktının <b>sayısal bir fonksiyonu</b> ile ilgileniriz (ör. iki zarın toplamının 7 olması, 3 atıştaki tura sayısı). Biçimsel olarak <b>rastgele değişken (random variable, RV)</b>, örnek uzay <b>S</b> üzerinde tanımlı <b>gerçel değerli bir fonksiyondur</b> (<code>X: S → ℝ</code>). Çıktı olasılıkları üzerinden X'in alabileceği değerlere olasılık atanır.</p>

<h3>Kesikli RV ve olasılık kütle fonksiyonu — PMF (H6 s.34–35)</h3>
<p>En çok <b>sayılabilir</b> (sonlu veya sayılabilir sonsuz) sayıda değer alabilen rastgele değişkene <b>kesikli rastgele değişken (discrete random variable)</b> denir. <b>Olasılık kütle fonksiyonu (probability mass function, PMF)</b>:</p>
<div class="model">p(a) = P{X = a}

Özellikler (X'in alabileceği değerler x<sub>1</sub>, x<sub>2</sub>, …):
  1) p(x<sub>i</sub>) ≥ 0,  i = 1, 2, …   ve   diğer tüm x'ler için p(x) = 0
  2) Σ<sub>i=1..∞</sub> p(x<sub>i</sub>) = 1</div>
<p>Grafik gösterim (H6 s.35, Şekil 4.1–4.2): yatay eksende x<sub>i</sub>, dikey eksende p(x<sub>i</sub>) çubukları. Örn. p(0) = 1/4, p(1) = 1/2, p(2) = 1/4 (2 adil para); iki zarın toplamı X ∈ {2,…,12} için simetrik üçgen biçimli PMF (p(7) = 6/36 en yüksek).</p>

<h3>Birikimli dağılım fonksiyonu — CDF (H6 s.37–39)</h3>
<p>Her gerçel a için <b>birikimli dağılım fonksiyonu (cumulative distribution function, CDF)</b> F(a) = P{X ≤ a} olup PMF cinsinden:</p>
<div class="model">F(a) = P{X ≤ a} = Σ<sub>x ≤ a</sub> p(x)

Özellikler (notlarda basamak yapısı H6 s.37–39; sınır özellikleri Ross §4.1, notlarda yok):
  • x<sub>1</sub> &lt; x<sub>2</sub> &lt; … için F bir <b>basamak fonksiyonudur (step function)</b>:
    (x<sub>i−1</sub>, x<sub>i</sub>) aralıklarında sabit kalır, her x<sub>i</sub> noktasında <b>p(x<sub>i</sub>) kadar yukarı sıçrar</b> (sağdan sürekli).
  • Azalmayan (nondecreasing): a &lt; b ⇒ F(a) ≤ F(b);  0 ≤ F(a) ≤ 1;  F(−∞) = 0, F(+∞) = 1.
  • Aralık olasılıkları (notlarda yok, CDF tanımından):
      P(a &lt; X ≤ b) = F(b) − F(a)
      P(X &gt; a) = 1 − F(a)
      P(a ≤ X ≤ b) = F(b) − F(a<sup>−</sup>)   (tam sayı değerli X için F(b) − F(a − 1))
      p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)   (sıçrama miktarı)</div>

<h3>Notlardaki çözümlü örnekler</h3>
<p><b>1) 3 adil madeni para (H6 s.28).</b> Y = tura sayısı ∈ {0, 1, 2, 3}:</p>
<div class="model">P{Y = 0} = P{(T,T,T)} = 1/8
P{Y = 1} = P{(T,T,H),(T,H,T),(H,T,T)} = 3/8
P{Y = 2} = P{(T,H,H),(H,T,H),(H,H,T)} = 3/8
P{Y = 3} = P{(H,H,H)} = 1/8       (Σ<sub>i=0..3</sub> P{Y = i} = 1 ✓)</div>

<p><b>2) Hayat sigortası (H6 s.29–30).</b> İki yaşlı müşterinin her birinin poliçesi ölümde $100,000 öder. Y (genç) ve O (yaşlı) olayları <b>bağımsız</b>, P(Y) = 0.05, P(O) = 0.10. X = toplam ödeme ($100,000 biriminde) ∈ {0, 1, 2}:</p>
<div class="model">P{X = 0} = P(Y<sup>c</sup>O<sup>c</sup>) = (0.95)(0.90) = 0.855
P{X = 1} = P(YO<sup>c</sup>) + P(Y<sup>c</sup>O) = (0.05)(0.90) + (0.95)(0.10) = 0.045 + 0.095 = 0.140
P{X = 2} = P(YO) = (0.05)(0.10) = 0.005       (toplam = 1.000 ✓)</div>

<p><b>3) 20 top içinden 4 top: en büyük numara (H6 s.31–32).</b> 1–20 numaralı toplardan yerine koymadan 4 top seçiliyor; X = seçilen en büyük numara ∈ {4, 5, …, 20}:</p>
<div class="model">P{X = i} = C(i−1, 3) / C(20, 4),   i = 4, …, 20    (C(20,4) = 4845)
P{X &gt; 10} = Σ<sub>i=11..20</sub> C(i−1, 3) / C(20, 4)
Kısa yol (tümleyen): P{X &gt; 10} = 1 − P{X ≤ 10} = 1 − C(10, 4)/C(20, 4) = 1 − 210/4845 = 309/323 ≈ 0.9567</div>
<p>Kısa yolun mantığı: X ≤ 10 olması, seçilen 4 topun tamamının {1,…,10} içinden gelmesine denktir.</p>

<p><b>4) İlk turaya ya da en çok n atışa kadar (H6 s.33).</b> Tura olasılığı p olan para, tura gelene ya da toplam n atış yapılana kadar atılır. X = atış sayısı ∈ {1, 2, …, n}:</p>
<div class="model">P{X = k} = (1 − p)<sup>k−1</sup>p,   k = 1, 2, …, n − 1
P{X = n} = P{(T,…,T, H) veya (T,…,T, T)} = (1 − p)<sup>n−1</sup>p + (1 − p)<sup>n</sup> = (1 − p)<sup>n−1</sup></div>
<p class="note">Not: H6 s.33 slaydının son satırında yazım hatası olarak (1−p)<sup>n−1</sup>p yazılmıştır; ancak n−1 yazıdan sonra n. atış ne gelirse gelsin deney biter, dolayısıyla doğru değer (1−p)<sup>n−1</sup>'dir (toplam 1 eder).</p>

<p><b>5) Sonsuz PMF — c sabitini bulma (H6 s.36).</b> p(i) = c·λ<sup>i</sup> / i!, i = 0, 1, 2, … (λ &gt; 0). Σ<sub>i=0..∞</sub> p(i) = 1 ve e<sup>λ</sup> = Σ<sub>i=0..∞</sub> λ<sup>i</sup>/i! olduğundan:</p>
<div class="model">c·e<sup>λ</sup> = 1  ⇒  c = e<sup>−λ</sup>
(a) P{X = 0} = e<sup>−λ</sup>·λ<sup>0</sup>/0! = e<sup>−λ</sup>
(b) P{X &gt; 2} = 1 − P{X ≤ 2} = 1 − p(0) − p(1) − p(2) = 1 − e<sup>−λ</sup> − λe<sup>−λ</sup> − (λ<sup>2</sup>/2)e<sup>−λ</sup></div>

<p><b>6) Basamak CDF örneği (H6 s.38–39, Şekil 4.3).</b> p(1) = 1/4, p(2) = 1/2, p(3) = 1/8, p(4) = 1/8 ise:</p>
<div class="model">F(a) = 0   (a &lt; 1)  |  1/4 (1 ≤ a &lt; 2)  |  3/4 (2 ≤ a &lt; 3)  |  7/8 (3 ≤ a &lt; 4)  |  1 (a ≥ 4)</div>
<p><i>(notlarda yok) Örnek okuma:</i> F(2.5) = 3/4, P(1 &lt; X ≤ 3) = F(3) − F(1) = 7/8 − 1/4 = 5/8 = p(2) + p(3); P(X = 2.5) = 0 (2.5'te sıçrama yok).</p>

<p><b>7) Oto galerisi (H6 s.40–41).</b> Haftalık satılan araba sayısı X için p(x) = kx<sup>2</sup> / x!, x = 1, 2, 3, 4 (diğer yerlerde 0):</p>
<div class="model">(a) k bul: k(1/1 + 4/2 + 9/6 + 16/24) = k(1 + 2 + 3/2 + 2/3) = (31/6)k = 1  ⇒  k = 6/31
    PMF: p(1) = 6/31,  p(2) = 12/31,  p(3) = 9/31,  p(4) = 4/31
(b) P(X ≥ 2) = 1 − p(1) = 1 − 6/31 = 25/31
(c) CDF (s.41): F(1) = 6/31,  F(2) = 18/31,  F(3) = 27/31,  F(4) = 31/31 = 1</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>P(a &lt; X ≤ b) vs P(a ≤ X ≤ b):</b> Kesikli RV'de <b>sınır noktaları fark yaratır!</b> F(b) − F(a) yalnız <b>P(a &lt; X ≤ b)</b> verir (a hariç, b dahil). a'yı da dahil etmek için p(a) ekle ya da F(b) − F(a<sup>−</sup>) kullan.</li>
<li><b>F(a) kesikli değerler arasında da tanımlıdır:</b> p(2.5) = 0 olsa bile F(2.5) = F(2) = 3/4'tür; F(a) asla sıfıra düşmez, basamak gibi düz devam eder.</li>
<li><b>F(a)'dan p(x<sub>i</sub>)'yi okuma:</b> p(x<sub>i</sub>) = F(x<sub>i</sub>) <b>değildir</b> (ilk değer hariç); p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>), yani o noktadaki <b>sıçrama yüksekliğidir</b>.</li>
<li><b>Normalizasyon sabiti:</b> Σp(x) = 1 denklemini kurarken x = 0'ın dahil olup olmadığını kontrol et (0! = 1).</li>
<li><b>P(X &gt; k) vs P(X ≥ k):</b> Tam sayı değerli X'te P(X &gt; 2) = 1 − F(2) iken P(X ≥ 2) = 1 − F(1) = 1 − P(X ≤ 1).</li>
</ul></div>
`;

  PT.content.concepts['4.1'] = [
    {
      q: 'Biçimsel olarak bir rastgele değişken (random variable) nedir?',
      options: [
        'Örnek uzay S\'den gerçel sayılar ℝ\'ye tanımlı bir fonksiyon',
        'Değeri her zaman [0, 1] aralığında olan bir olasılık ölçüsü',
        'Örnek uzayın bir alt kümesi (olay)',
        'Yalnızca tam sayı değerler alabilen rastgele bir sayı',
      ],
      answer: 0,
      explain: 'Rastgele değişken, örnek uzay S üzerinde tanımlı gerçel değerli bir fonksiyondur (H6 s.27). Olasılık değil sayısal çıktı üretir; negatif ya da 1\'den büyük değerler alabilir (örn. ödeme, sıcaklık, zar toplamı).',
    },
    {
      q: 'Kesikli bir rastgele değişkenin PMF\'si p(x) için hangisi <b>her zaman</b> sağlanmalıdır?',
      options: [
        'Her x için p(x) ≥ 0 ve tüm olası değerler üzerinden Σ p(x<sub>i</sub>) = 1',
        'Her x için p(x) &gt; 0 ve Σ p(x<sub>i</sub>) ≤ 1',
        'p(x) azalmayan (nondecreasing) bir fonksiyondur',
        'X\'in değerleri negatif olamaz (x<sub>i</sub> ≥ 0)',
      ],
      answer: 0,
      explain: 'PMF negatif olamaz ve toplamı 1 olmalıdır (H6 s.34). Azalmayan olan PMF değil CDF\'dir; X\'in kendisi negatif değerler alabilir (örn. X = −1).',
    },
    {
      q: 'Oto galerisi örneğinde (H6 s.40) p(x) = kx<sup>2</sup>/x!, x = 1, 2, 3, 4 olarak veriliyor. k sabiti ve P(X ≥ 2) kaçtır?',
      options: [
        'k = 6/31 ve P(X ≥ 2) = 25/31',
        'k = 31/6 ve P(X ≥ 2) = 25/31',
        'k = 6/31 ve P(X ≥ 2) = 13/31',
        'k = 1/30 ve P(X ≥ 2) = 29/30',
      ],
      answer: 0,
      explain: 'k(1/1 + 4/2 + 9/6 + 16/24) = k(1 + 2 + 3/2 + 2/3) = (31/6)k = 1 ⇒ k = 6/31. P(X ≥ 2) = 1 − p(1) = 1 − 6/31 = 25/31 (H6 s.40). 13/31 ise P(X &gt; 2) = 1 − F(2)\'dir.',
    },
    {
      q: 'H6 s.38–39 örneğinde p(1) = 1/4, p(2) = 1/2, p(3) = 1/8, p(4) = 1/8 veriliyor. F(2.5) ve P(1 &lt; X ≤ 3) değerleri nedir?',
      options: [
        'F(2.5) = 3/4 ve P(1 &lt; X ≤ 3) = 5/8',
        'F(2.5) = 0 ve P(1 &lt; X ≤ 3) = 5/8',
        'F(2.5) = 3/4 ve P(1 &lt; X ≤ 3) = 7/8',
        'F(2.5) = 7/8 ve P(1 &lt; X ≤ 3) = 1/2',
      ],
      answer: 0,
      explain: 'F(a) = P(X ≤ a) olduğundan 2 ≤ 2.5 &lt; 3 aralığında F(2.5) = p(1)+p(2) = 3/4 (p(2.5)=0 olsa da F sıfır olmaz!). P(1 &lt; X ≤ 3) = F(3) − F(1) = 7/8 − 1/4 = 5/8 = p(2)+p(3).',
    },
    {
      q: 'Tam sayı değerler alan kesikli bir X için P(2 ≤ X ≤ 4) ifadesi CDF cinsinden hangisine eşittir?',
      options: [
        'F(4) − F(1)',
        'F(4) − F(2)',
        'F(3) − F(2)',
        'F(4) − F(2) − p(4)',
      ],
      answer: 0,
      explain: 'F(4) − F(2) = P(2 &lt; X ≤ 4) = p(3)+p(4) verir; X = 2\'yi dışarıda bırakır! 2 dahil olduğundan P(2 ≤ X ≤ 4) = P(1 &lt; X ≤ 4) = F(4) − F(1) = F(4) − F(2) + p(2).',
    },
    {
      q: 'Bir kesikli RV\'nin CDF\'si F(a) şu basamaklara sahip: a &lt; 0 için 0; 0 ≤ a &lt; 2 için 0.3; 2 ≤ a &lt; 5 için 0.75; a ≥ 5 için 1. Buna göre P(X = 2) ve P(X = 3) nedir?',
      options: [
        'P(X = 2) = 0.45 ve P(X = 3) = 0',
        'P(X = 2) = 0.75 ve P(X = 3) = 0.75',
        'P(X = 2) = 0.30 ve P(X = 3) = 0',
        'P(X = 2) = 0.45 ve P(X = 3) = 0.25',
      ],
      answer: 0,
      explain: 'p(x) = F(x) − F(x<sup>−</sup>), yani x noktasındaki sıçrama yüksekliğidir (H6 s.37). x = 2\'de sıçrama 0.75 − 0.30 = 0.45; x = 3\'te F düz devam ettiği için sıçrama 0 ⇒ P(X = 3) = 0.',
    },
    {
      q: 'Hayat sigortası örneğinde (H6 s.29–30) P(Y) = 0.05, P(O) = 0.10 (bağımsız) iken tam bir poliçenin ödenme olasılığı P{X = 1} kaçtır?',
      options: ['0.140', '0.150', '0.005', '0.095'],
      answer: 0,
      explain: 'P{X = 1} = P(YO<sup>c</sup>) + P(Y<sup>c</sup>O) = (0.05)(0.90) + (0.95)(0.10) = 0.045 + 0.095 = 0.140 (H6 s.30). 0.150 = P(Y)+P(O) kesişimi iki kez sayar; 0.005 = P{X=2}\'dir.',
    },
    {
      q: '1–20 numaralı toplardan yerine koymadan 4 top çekiliyor; X = en büyük numara (H6 s.31–32). P{X &gt; 10} için en kısa ifade hangisidir?',
      options: [
        '1 − C(10, 4) / C(20, 4)',
        'C(10, 4) / C(20, 4)',
        '1 − C(9, 3) / C(20, 4)',
        '1 − C(11, 4) / C(20, 4)',
      ],
      answer: 0,
      explain: 'X ≤ 10 olayı, seçilen 4 topun tamamının 1–10 arasından seçilmesidir: P{X ≤ 10} = C(10,4)/C(20,4). Dolayısıyla P{X &gt; 10} = 1 − C(10,4)/C(20,4) = 309/323 ≈ 0.9567 (H6 s.32).',
    },
    {
      q: 'H6 s.36 örneğinde p(i) = c·λ<sup>i</sup> / i! (i = 0, 1, 2, …) verilmiştir. c sabiti ve P{X &gt; 2} hangisidir?',
      options: [
        'c = e<sup>−λ</sup> ve P{X &gt; 2} = 1 − e<sup>−λ</sup>(1 + λ + λ<sup>2</sup>/2)',
        'c = e<sup>λ</sup> ve P{X &gt; 2} = 1 − e<sup>−λ</sup>(1 + λ)',
        'c = e<sup>−λ</sup> ve P{X &gt; 2} = 1 − e<sup>−λ</sup>(λ + λ<sup>2</sup>/2)',
        'c = 1/λ ve P{X &gt; 2} = 1 − e<sup>−λ</sup>(1 + λ + λ<sup>2</sup>)',
      ],
      answer: 0,
      explain: 'Σ<sub>i=0..∞</sub> λ<sup>i</sup>/i! = e<sup>λ</sup> olduğundan c = e<sup>−λ</sup>. P{X &gt; 2} = 1 − p(0) − p(1) − p(2) = 1 − e<sup>−λ</sup> − λe<sup>−λ</sup> − (λ<sup>2</sup>/2)e<sup>−λ</sup> (H6 s.36). p(0) = e<sup>−λ</sup> terimini unutma!',
    },
    {
      q: 'Kesikli bir RV\'nin CDF\'si F(a) hakkında hangileri <b>her zaman</b> doğrudur?',
      options: [
        'F(a) azalmayan (nondecreasing) bir basamak fonksiyonudur',
        'Her sıçrama noktası x<sub>i</sub>\'deki sıçrama yüksekliği p(x<sub>i</sub>)\'ye eşittir',
        'F(a) sağdan süreklidir: x<sub>i</sub> noktasında üst basamağın değerini alır',
        'Her a için F(a) &gt; 0 olmalıdır',
      ],
      answer: [0, 1, 2],
      explain: 'F(a) azalmayan, sağdan sürekli bir basamak fonksiyonudur ve x<sub>i</sub>\'deki sıçrama p(x<sub>i</sub>)\'dir (H6 s.37–39). X\'in en küçük değerinin solunda F(a) = 0 olduğundan "her a için F(a) &gt; 0" yanlıştır.',
    },
  ];

  /* ===================================================================== 4.2 */
  PT.content.summaries['4.2'] = `
<h2>4.2 Beklenen değer ve E[g(X)] (Expected value)</h2>
<p class="note">Ders notu: H6 s.42–61; H7 s.1 (formüllerin çoğu notlarda görsel; standart Ross yazımıyla yazıldı)</p>

<h3>Beklenen değer tanımı ve sezgi (H6 s.42–43, 51)</h3>
<p>Kesikli X'in <b>beklenen değeri (expected value / expectation / mean)</b>, X'in alabileceği değerlerin kendi olasılıklarıyla <b>ağırlıklandırılmış ortalamasıdır</b>:</p>
<div class="model">E[X] = Σ<sub>x: p(x)&gt;0</sub> x · p(x)</div>
<ul>
<li>Eşit olasılıklı durumda (ör. p(0) = p(1) = 1/2) bildiğimiz aritmetik ortalamadır (1/2). Eşit değilse (p(0) = 1/3, p(1) = 2/3) daha olası değer daha ağır basar (E[X] = 2/3, H6 s.43).</li>
<li><b>Fiziksel yorum — ağırlık merkezi (center of gravity, H6 s.51, Şekil 4.4):</b> Ağırlıksız bir çubuğun x<sub>i</sub> noktalarına p(x<sub>i</sub>) kütleleri koyarsak çubuğun <b>denge noktası tam E[X]</b>'tir. Örn. p(−1) = 0.10, p(0) = 0.25, p(1) = 0.30, p(2) = 0.35 ⇒ E[X] = −0.10 + 0 + 0.30 + 0.70 = <b>0.90</b>.</li>
<li>Dikkat: E[X], X'in alabileceği değerlerden biri olmak <b>zorunda değildir</b> (hilesiz zarda E[X] = 7/2 = 3.5).</li>
</ul>

<h3>Bir fonksiyonun beklenen değeri: E[g(X)] — Proposition 4.1 (H6 s.52–56)</h3>
<p>Bir g(X) fonksiyonunun beklenen değerini bulmanın <b>iki yolu</b> vardır:</p>
<ol>
<li><b>Dolaylı yol (önce Y = g(X)'in PMF'sini bul, H6 s.52–54):</b> Aynı g(x) değerini veren x'lerin olasılıklarını toplayıp P{Y = y<sub>j</sub>}'yi oluştur, sonra Σ y<sub>j</sub> P{Y = y<sub>j</sub>} hesapla.</li>
<li><b>Doğrudan yol — Proposition 4.1 (LOTUS, H6 s.55–56):</b> Y'nin dağılımını kurmadan doğrudan X'in PMF'siyle topla:</li>
</ol>
<div class="model">Proposition 4.1:   E[g(X)] = Σ<sub>i</sub> g(x<sub>i</sub>) · p(x<sub>i</sub>)

İspat fikri (H6 s.56): Aynı y<sub>j</sub> = g(x<sub>i</sub>) değerini veren terimleri grupladığında
  Σ<sub>i</sub> g(x<sub>i</sub>)p(x<sub>i</sub>) = Σ<sub>j</sub> y<sub>j</sub> (Σ<sub>i: g(x<sub>i</sub>)=y<sub>j</sub></sub> p(x<sub>i</sub>)) = Σ<sub>j</sub> y<sub>j</sub> P{g(X) = y<sub>j</sub>} = E[g(X)].</div>

<h3>Doğrusallık ve momentler — Corollary 4.1 (H6 s.61, H7 s.1)</h3>
<div class="model">Corollary 4.1 (doğrusallık):   E[aX + b] = a·E[X] + b     (a, b sabit)
Özel hâller: E[b] = b,   E[aX] = a·E[X]

n. moment (nth moment):        E[X<sup>n</sup>] = Σ<sub>x: p(x)&gt;0</sub> x<sup>n</sup> · p(x),   n ≥ 1
(E[X] = 1. moment / mean;  E[X<sup>2</sup>] = 2. moment)</div>

<h3>Notlardaki çözümlü örnekler</h3>
<p><b>1) Hilesiz zar (H6 s.44).</b> p(1)=…=p(6)=1/6 ⇒ E[X] = (1+2+3+4+5+6)/6 = <b>7/2 = 3.5</b>.</p>

<p><b>2) Gösterge değişkeni — Indicator variable (H6 s.45).</b> A gerçekleşirse I = 1, A<sup>c</sup> gerçekleşirse I = 0:</p>
<div class="model">p(1) = P(A),  p(0) = 1 − P(A)  ⇒  E[I] = 1·P(A) + 0·(1 − P(A)) = P(A)</div>
<p>Gösterge değişkeninin beklenen değeri doğrudan olayın olasılığına eşittir (Bölüm 4.8'de toplamların beklenen değerinde çok kullanılacak).</p>

<p><b>3) Bilgi yarışması — soru sırası (H6 s.46–48).</b> Yarışmacı 1. ve 2. sorudan hangisini önce seçeceğine karar verir; ilk soruyu yanlış bilirse ikincisine geçemez. Ödüller V<sub>1</sub>, V<sub>2</sub>; bilme olasılıkları P<sub>1</sub>, P<sub>2</sub> (bağımsız):</p>
<div class="model">Önce 1. soru: E[kazanç] = V<sub>1</sub>P<sub>1</sub>(1 − P<sub>2</sub>) + (V<sub>1</sub> + V<sub>2</sub>)P<sub>1</sub>P<sub>2</sub> = V<sub>1</sub>P<sub>1</sub> + V<sub>2</sub>P<sub>1</sub>P<sub>2</sub>
Önce 2. soru: E[kazanç] = V<sub>2</sub>P<sub>2</sub>(1 − P<sub>1</sub>) + (V<sub>1</sub> + V<sub>2</sub>)P<sub>1</sub>P<sub>2</sub> = V<sub>2</sub>P<sub>2</sub> + V<sub>1</sub>P<sub>1</sub>P<sub>2</sub>

1. soruyu önce seçmek daha iyidir  ⇔  V<sub>1</sub>P<sub>1</sub>(1 − P<sub>2</sub>) ≥ V<sub>2</sub>P<sub>2</sub>(1 − P<sub>1</sub>)  ⇔  V<sub>1</sub>P<sub>1</sub>/(1 − P<sub>1</sub>) ≥ V<sub>2</sub>P<sub>2</sub>/(1 − P<sub>2</sub>)

Sayısal örnek (H6 s.48): V<sub>1</sub> = $200, P<sub>1</sub> = 0.6; V<sub>2</sub> = $100, P<sub>2</sub> = 0.8:
  Soru 2: (100)(0.8)/0.2 = 400  &gt;  Soru 1: (200)(0.6)/0.4 = 300  ⇒  Önce 2. soruyu seç!
  (Kontrol, notlarda yok: Önce 2 ⇒ E = $176; Önce 1 ⇒ E = $168)</div>

<p><b>4) Okul otobüsleri — büyüklük yanlılığı (H6 s.49–50).</b> 120 öğrenci 3 otobüse 36, 40, 44 şeklinde biniyor. Rastgele <b>bir öğrenci</b> seçiliyor; X = o öğrencinin bindiği otobüsteki öğrenci sayısı:</p>
<div class="model">P{X = 36} = 36/120 = 3/10,   P{X = 40} = 40/120 = 1/3,   P{X = 44} = 44/120 = 11/30
E[X] = 36(3/10) + 40(1/3) + 44(11/30) = 1208/30 = 604/15 ≈ 40.2667  &gt;  40 (otobüs ortalaması 120/3)</div>
<p>Neden 40'tan büyük? Kalabalık otobüste daha fazla öğrenci olduğundan rastgele seçilen bir öğrencinin kalabalık otobüsten gelme olasılığı daha yüksektir (size-biased sampling).</p>

<p><b>5) E[X<sup>2</sup>] ≠ (E[X])<sup>2</sup> örneği (H6 s.53–54).</b> X ∈ {−1, 0, 1}, p(−1) = 0.2, p(0) = 0.5, p(1) = 0.3:</p>
<div class="model">Yol 1 (Y = X<sup>2</sup>'nin PMF'si): P{Y = 1} = p(−1) + p(1) = 0.5,  P{Y = 0} = p(0) = 0.5
   ⇒ E[X<sup>2</sup>] = 1(0.5) + 0(0.5) = 0.5
Yol 2 (Prop. 4.1): E[X<sup>2</sup>] = (−1)<sup>2</sup>(0.2) + 0<sup>2</sup>(0.5) + 1<sup>2</sup>(0.3) = 0.2 + 0 + 0.3 = 0.5
Karşılaştırma: E[X] = −0.2 + 0 + 0.3 = 0.1  ⇒  (E[X])<sup>2</sup> = 0.01  ≠  0.5 = E[X<sup>2</sup>]!</div>

<p><b>6) Sezonluk ürün stoklama — beklenen kâr maksimizasyonu (H6 s.57–60, Newsvendor).</b> Satılan her birim +b dolar kâr, sezon sonunda satılmayan her birim −ℓ dolar zarar getirir. Talep X'in PMF'si p(i), i ≥ 0. s birim stoklanırsa kâr P(s) = bX − (s − X)ℓ (X ≤ s ise), sb (X &gt; s ise). Prop. 4.1 ile:</p>
<div class="model">E[P(s)] = sb + (b + ℓ) Σ<sub>i=0..s</sub> (i − s) p(i)
Marjinal kazanç: E[P(s + 1)] − E[P(s)] = b − (b + ℓ) Σ<sub>i=0..s</sub> p(i) = b − (b + ℓ) F(s)

s + 1 stoklamak s'ten daha iyidir  ⇔  F(s) = Σ<sub>i=0..s</sub> p(i) &lt; b / (b + ℓ)      (Eq. 4.1)

Optimum: Eq. (4.1)'i sağlayan <b>en büyük s*</b> bulunur ⇒ optimum stok <b>s* + 1</b> birimdir!
(Eşit ifadeyle: F(s) ≥ b/(b+ℓ) koşulunu sağlayan <b>en küçük</b> s.)</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>E[g(X)] ≠ g(E[X]) (doğrusal olmayan g için):</b> E[X<sup>2</sup>] ≠ (E[X])<sup>2</sup>, E[1/X] ≠ 1/E[X], E[√X] ≠ √E[X]. Yalnızca doğrusal <code>g(x) = ax + b</code> için <code>E[aX + b] = aE[X] + b</code> geçerlidir!</li>
<li><b>Otobüste öğrenci seçmek vs otobüs seçmek:</b> Otobüs rastgele seçilseydi E[Y] = (36+40+44)/3 = 40 olurdu; <i>öğrenci</i> seçildiğinde ağırlıklar n<sub>i</sub>/N olur ve E[X] &gt; 40 çıkar.</li>
<li><b>Yarışma sorusu tuzağı:</b> En yüksek V<sub>i</sub>P<sub>i</sub> olan soruyu değil, <b>V<sub>i</sub>P<sub>i</sub> / (1 − P<sub>i</sub>)</b> oranı en büyük olanı önce seç (örnekte V<sub>1</sub>P<sub>1</sub> = 120 &gt; V<sub>2</sub>P<sub>2</sub> = 80 olmasına rağmen 2. soru önce seçilir!).</li>
<li><b>Stoklama (Eq. 4.1) sınır tuzağı:</b> F(s) &lt; b/(b+ℓ) koşulunu sağlayan en büyük s* değil, <b>s* + 1</b> optimum stoktur!</li>
<li><b>E[X] olası bir değer olmak zorunda değil:</b> 3.5 veya 73/31 gibi kesirli/arada bir değer çıkabilir — yuvarlama!</li>
</ul></div>
`;

  PT.content.concepts['4.2'] = [
    {
      q: 'X ∈ {−1, 0, 1} için p(−1) = 0.2, p(0) = 0.5, p(1) = 0.3 veriliyor (H6 s.53–54). E[X], (E[X])<sup>2</sup> ve E[X<sup>2</sup>] sırasıyla kaçtır?',
      options: [
        '0.1,  0.01  ve  0.5',
        '0.1,  0.01  ve  0.01',
        '0,  0  ve  0.5',
        '0.5,  0.25  ve  0.5',
      ],
      answer: 0,
      explain: 'E[X] = (−1)(0.2) + 0(0.5) + 1(0.3) = 0.1 ⇒ (E[X])<sup>2</sup> = 0.01. E[X<sup>2</sup>] = (−1)<sup>2</sup>(0.2) + 0 + 1<sup>2</sup>(0.3) = 0.5 ≠ 0.01 (H6 s.54).',
    },
    {
      q: 'H6 s.51\'deki ağırlık merkezi (Şekil 4.4) örneğinde p(−1) = 0.10, p(0) = 0.25, p(1) = 0.30, p(2) = 0.35 ise çubuğun denge noktası E[X] kaçtır?',
      options: ['0.90', '0.50', '1.00', '1.10'],
      answer: 0,
      explain: 'E[X] = (−1)(0.10) + 0(0.25) + 1(0.30) + 2(0.35) = −0.10 + 0.30 + 0.70 = 0.90 (H6 s.51). 0.50 ağırlıksız ortalamadır; 1.10 ise (−1)\'in işaretini + almaktan gelir.',
    },
    {
      q: 'Okul otobüsleri örneğinde (3 otobüste 36, 40, 44 öğrenci; toplam 120, H6 s.49–50) rastgele seçilen bir <b>öğrencinin</b> otobüsündeki öğrenci sayısının beklenen değeri E[X] neden 40\'tan büyüktür?',
      options: [
        'Kalabalık otobüslerde daha fazla öğrenci olduğundan, rastgele seçilen öğrencinin kalabalık otobüsten gelme olasılığı daha yüksektir',
        'Çünkü 36, 40, 44 sayılarının aritmetik ortalaması 40\'tan büyüktür',
        'Çünkü öğrenci seçimi yerine koymadan yapılmaktadır',
        'Çünkü otobüsler eşit olasılıkla 1/3 seçilmektedir',
      ],
      answer: 0,
      explain: 'P{X=36}=36/120, P{X=40}=40/120, P{X=44}=44/120 olduğundan kalabalık otobüs daha büyük ağırlık alır: E[X] = 1208/30 ≈ 40.27 &gt; 40 (H6 s.50).',
    },
    {
      q: 'Yarışma örneğinde (H6 s.46–48) 1. soru $200 ve bilme olasılığı 0.6; 2. soru $100 ve bilme olasılığı 0.8 (bağımsız). İlk soruyu bilemeyen ikinciye geçemiyor. Beklenen kazancı maksimize etmek için hangi soru önce seçilmelidir?',
      options: [
        '2. soru: V<sub>2</sub>P<sub>2</sub>/(1−P<sub>2</sub>) = 400 &gt; V<sub>1</sub>P<sub>1</sub>/(1−P<sub>1</sub>) = 300',
        '1. soru: çünkü V<sub>1</sub>P<sub>1</sub> = 120 &gt; V<sub>2</sub>P<sub>2</sub> = 80',
        '1. soru: çünkü ödülü ($200) daha büyüktür',
        'Fark etmez: iki sıranın da beklenen kazancı eşittir',
      ],
      answer: 0,
      explain: 'Kriter V<sub>i</sub>P<sub>i</sub>/(1−P<sub>i</sub>)\'dir: 2. soru için 80/0.2 = 400 &gt; 1. soru için 120/0.4 = 300 (H6 s.48). 2. soru önce seçilince E = $176, 1. soru önce seçilince E = $168 (notlarda yok).',
    },
    {
      q: 'A olayının gösterge değişkeni (indicator variable) I için (A olursa 1, olmazsa 0) E[I] ve E[I<sup>3</sup>] değerleri nedir? (H6 s.45)',
      options: [
        'İkisi de P(A)\'ya eşittir',
        'E[I] = P(A) ve E[I<sup>3</sup>] = (P(A))<sup>3</sup>',
        'E[I] = 1/2 ve E[I<sup>3</sup>] = 1/2',
        'E[I] = P(A) ve E[I<sup>3</sup>] = 3P(A)',
      ],
      answer: 0,
      explain: 'I yalnız 0 ve 1 aldığından I<sup>3</sup> = I (0<sup>3</sup>=0, 1<sup>3</sup>=1); dolayısıyla E[I] = E[I<sup>3</sup>] = 1·P(A) + 0·P(A<sup>c</sup>) = P(A) (H6 s.45; E[I<sup>3</sup>] notlarda yok).',
    },
    {
      q: 'Proposition 4.1 (E[g(X)] = Σ g(x<sub>i</sub>)p(x<sub>i</sub>)) kullanmanın avantajı nedir?',
      options: [
        'Y = g(X)\'in kendi PMF\'sini ayrıca bulmaya gerek kalmadan doğrudan X\'in PMF\'siyle E[g(X)] hesaplanır',
        'E[g(X)] yerine g(E[X]) yazmamıza izin verir',
        'Yalnızca doğrusal g(x) = ax + b fonksiyonları için geçerlidir',
        'Sadece X sonlu sayıda değer alıyorsa geçerlidir',
      ],
      answer: 0,
      explain: 'Proposition 4.1 herhangi bir gerçel g fonksiyonu için Y = g(X)\'in PMF\'sini çıkarmadan doğrudan Σ g(x<sub>i</sub>)p(x<sub>i</sub>) toplamıyla E[g(X)]\'i verir (H6 s.55–56).',
    },
    {
      q: 'E[X] = 73/31 olan bir rastgele değişken için E[2X − 1] ve E[5 − 3X] sırasıyla kaçtır? (H6 s.61, 71)',
      options: [
        '115/31  ve  −64/31',
        '146/31  ve  −219/31',
        '115/31  ve  219/31',
        '72/31  ve  −70/31',
      ],
      answer: 0,
      explain: 'Corollary 4.1: E[aX + b] = aE[X] + b. E[2X − 1] = 2(73/31) − 1 = 115/31 (H6 s.71). E[5 − 3X] = 5 − 3(73/31) = (155 − 219)/31 = −64/31 (notlarda yok).',
    },
    {
      q: 'Sezonluk stoklama örneğinde (H6 s.57–60) satış kârı b = 6, elde kalma zararı ℓ = 4 olsun. Kritik oran b/(b+ℓ) kaçtır ve Eq. (4.1) kuralı nasıl uygulanır?',
      options: [
        '0.6; F(s) &lt; 0.6 sağlayan en büyük s* bulunur ve s* + 1 birim stoklanır',
        '0.6; F(s) &lt; 0.6 sağlayan en büyük s* kadar stoklanır',
        '0.4; F(s) &lt; 0.4 sağlayan en büyük s* + 1 stoklanır',
        '1.5; F(s) &lt; 1.5 sağlayan en büyük s* stoklanır',
      ],
      answer: 0,
      explain: 'b/(b+ℓ) = 6/(6+4) = 0.6. Marjinal kâr E[P(s+1)] − E[P(s)] = b − (b+ℓ)F(s) &gt; 0 ⇔ F(s) &lt; 0.6. Bu eşitsizliği sağlayan en büyük s* için s* + 1 stoklamak en kârlıdır (H6 s.59–60).',
    },
    {
      q: 'Hilesiz bir zar atılıyor (X ∈ {1,…,6}). E[X] = 7/2 bilindiğine göre aşağıdakilerden hangileri doğrudur?',
      options: [
        'E[2X + 3] = 10',
        'E[X − 7/2] = 0',
        'E[X<sup>2</sup>] = (7/2)<sup>2</sup> = 49/4',
        'E[10] = 10',
      ],
      answer: [0, 1, 3],
      explain: 'Doğrusallıkla E[2X+3] = 2(3.5)+3 = 10, E[X − 3.5] = 3.5 − 3.5 = 0, sabit 10\'un beklentisi 10\'dur. Ancak E[X<sup>2</sup>] = 91/6 ≈ 15.17 ≠ 49/4 = 12.25!',
    },
    {
      q: 'Aşağıdaki ifadelerden hangisi her kesikli rastgele değişken X için <b>daima</b> doğrudur?',
      options: [
        'E[aX + b] = aE[X] + b   (a, b sabit)',
        'E[X<sup>2</sup>] = (E[X])<sup>2</sup>',
        'E[X] değeri X\'in pozitif olasılıkla aldığı değerlerden biridir',
        'P(X = E[X]) &gt; 0 olmalıdır',
      ],
      answer: 0,
      explain: 'Corollary 4.1 her zaman geçerlidir (H6 s.61). Diğerleri yanlıştır: zarda E[X] = 3.5 olup P(X = 3.5) = 0\'dır; E[X<sup>2</sup>] = (E[X])<sup>2</sup> yalnızca X sabitken (Var(X) = 0) olur.',
    },
  ];

  /* ===================================================================== 4.3 */
  PT.content.summaries['4.3'] = `
<h2>4.3 Varyans ve Standart Sapma (Variance &amp; Standard Deviation)</h2>
<p class="note">Ders notu: H6 s.62–72; H7 s.2–12 (H7 s.2–12, H6 s.62–72 slaytlarının birebir tekrarıdır; formüller standart Ross yazımıyla yazıldı)</p>

<h3>Neden varyans gerekir? (H6 s.62–64)</h3>
<p>E[X] dağılımın merkezini verir ama <b>yayılımı (variation / spread)</b> göstermez. Notlardaki üç değişkenin hepsinin ortalaması 0'dır ama yayılımları çok farklıdır (H6 s.63):</p>
<div class="model">W = 0 (olasılık 1)                 ⇒ E[W] = 0,   Var(W) = 0        (sabit, yayılım yok)
Y = ±1 (1/2, 1/2 olasılıkla)       ⇒ E[Y] = 0,   Var(Y) = 1
Z = ±100 (1/2, 1/2 olasılıkla)     ⇒ E[Z] = 0,   Var(Z) = 10 000</div>
<p>Ortalamadan sapma E[X − μ] her zaman 0'dır (artı ve eksiler birbirini götürür). Mutlak sapma E[|X − μ|] matematiksel olarak elverişsiz olduğundan, sapmanın <b>karesinin</b> beklenen değeri tanımlanır (H6 s.64–65).</p>

<h3>Tanım, hesap kısayolu, doğrusal dönüşüm ve SD (H6 s.65–70)</h3>
<div class="model">Tanım (H6 s.65):          Var(X) = E[(X − μ)<sup>2</sup>] = Σ<sub>x</sub> (x − μ)<sup>2</sup> p(x)     (μ = E[X])

Kısayol formülü (H6 s.66): Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = E[X<sup>2</sup>] − μ<sup>2</sup>
  (İspat: E[(X−μ)<sup>2</sup>] = E[X<sup>2</sup>] − 2μE[X] + μ<sup>2</sup> = E[X<sup>2</sup>] − μ<sup>2</sup>)

Doğrusal dönüşüm (H6 s.69): Var(aX + b) = a<sup>2</sup> Var(X)     (a, b sabit)
  (b kaydırması hem X'i hem μ'yü aynı miktarda kaydırdığı için farkta sadeleşir; a<sup>2</sup> ≥ 0!)

Standart sapma (H6 s.70):   SD(X) = √Var(X)
  (notlarda yok: SD(aX + b) = |a| · SD(X); birimi X ile aynıdır, Var(X)'in birimi kareli)</div>
<p><b>Temel özellikler (notlarda yok, tanımdan):</b> Var(X) ≥ 0 her zaman; Var(X) = 0 ⇔ X sabit bir değerdir (P(X = c) = 1). Bu aynı zamanda E[X<sup>2</sup>] ≥ (E[X])<sup>2</sup> demektir.</p>

<h3>Notlardaki çözümlü örnekler</h3>
<p><b>1) Hilesiz zar (H6 s.67–68, H7 s.7–8).</b> E[X] = 7/2 biliniyor:</p>
<div class="model">E[X<sup>2</sup>] = (1<sup>2</sup> + 2<sup>2</sup> + 3<sup>2</sup> + 4<sup>2</sup> + 5<sup>2</sup> + 6<sup>2</sup>)/6 = 91/6
Var(X) = 91/6 − (7/2)<sup>2</sup> = 91/6 − 49/4 = (182 − 147)/12 = 35/12 ≈ 2.9167
(notlarda yok) SD(X) = √(35/12) ≈ 1.7078</div>

<p><b>2) Oto galerisi — E[2X − 1] ve Var(−2X − 3) (H6 s.71–72, H7 s.11–12).</b> p(x) = 6x<sup>2</sup>/(31x!), x = 1, 2, 3, 4 (p = 6/31, 12/31, 9/31, 4/31):</p>
<div class="model">E[X] = (6/31)(1<sup>3</sup>/1! + 2<sup>3</sup>/2! + 3<sup>3</sup>/3! + 4<sup>3</sup>/4!) = (6/31)(1 + 4 + 9/2 + 8/3) = (6/31)(73/6) = 73/31 ≈ 2.3548
E[2X − 1] = 2·E[X] − 1 = 2(73/31) − 1 = 115/31 ≈ 3.7097

E[X<sup>2</sup>] = (6/31)(1<sup>4</sup>/1! + 2<sup>4</sup>/2! + 3<sup>4</sup>/3! + 4<sup>4</sup>/4!) = (6/31)(1 + 8 + 27/2 + 32/3) = (6/31)(199/6) = 199/31 ≈ 6.4194
Var(X) = 199/31 − (73/31)<sup>2</sup> = (199·31 − 73<sup>2</sup>) / 31<sup>2</sup> = (6169 − 5329) / 961 = 840/961 ≈ 0.8741
Var(−2X − 3) = (−2)<sup>2</sup> Var(X) = 4 · (840/961) = 3360/961 ≈ 3.4964</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>Var(aX + b) = a<sup>2</sup>Var(X) — iki büyük tuzak:</b> (1) <b>b kaybolur</b>, "+ b" veya "+ b<sup>2</sup>" EKLEME! (2) <b>a'nın karesi</b> alınır: Var(−2X − 3) = <b>+4</b>·Var(X) (−2·Var(X) veya −4·Var(X) DEĞİL; varyans asla negatif olamaz!).</li>
<li><b>E[X<sup>2</sup>] − (E[X])<sup>2</sup>'de kareyi unutma:</b> E[X<sup>2</sup>] − E[X] yazma! Çıkarmada E[X]'in <i>karesini</i> çıkar; sonuç negatif çıkıyorsa kesin işlem hatası yaptın.</li>
<li><b>SD(aX + b) = |a|·SD(X):</b> Standart sapma a<sup>2</sup> ile değil <b>|a|</b> ile ölçeklenir (negatif a'da mutlak değer!).</li>
<li><b>Var(X) vs SD(X):</b> Soru "standard deviation" istiyorsa son adımda karekök almayı unutma; "variance" istiyorsa karekök alma.</li>
<li><b>Var(X) = 0 durumu:</b> Varyans yalnız X sabitken 0 olur; E[X] = 0 olması Var(X) = 0 demek değildir (ör. Y = ±1 için E[Y] = 0 ama Var(Y) = 1).</li>
</ul></div>
`;

  PT.content.concepts['4.3'] = [
    {
      q: 'H6 s.63\'teki W = 0 (olasılık 1), Y ∈ {−1, +1} (1/2, 1/2) ve Z ∈ {−100, +100} (1/2, 1/2) değişkenlerinin varyansları sırasıyla kaçtır?',
      options: [
        '0,  1  ve  10 000',
        '0,  1  ve  100',
        '0,  0  ve  0',
        '0,  2  ve  200',
      ],
      answer: 0,
      explain: 'Üçünün de ortalaması 0\'dır. Var(W) = 0; Var(Y) = E[Y<sup>2</sup>] = 1; Var(Z) = E[Z<sup>2</sup>] = 100<sup>2</sup> = 10 000. 100 değeri SD(Z)\'dir, Var(Z) değil (H6 s.63–65).',
    },
    {
      q: 'Hilesiz bir zar atımında (X ∈ {1,…,6}) E[X] = 7/2 ve E[X<sup>2</sup>] = 91/6\'dır. Var(X) kaçtır? (H6 s.68)',
      options: ['35/12', '70/6', '49/4', '14/12'],
      answer: 0,
      explain: 'Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = 91/6 − (7/2)<sup>2</sup> = 91/6 − 49/4 = (182 − 147)/12 = 35/12 ≈ 2.9167 (H6 s.68). 70/6, (7/2)\'nin karesini almayı unutunca çıkar.',
    },
    {
      q: 'Var(X) = 5 olan bir rastgele değişken için Var(−3X + 7) ve SD(−3X + 7) değerleri nedir?',
      options: [
        'Var = 45  ve  SD = 3√5',
        'Var = −15  ve  SD = −3√5',
        'Var = 52  ve  SD = √52',
        'Var = 15  ve  SD = √15',
      ],
      answer: 0,
      explain: 'Var(aX + b) = a<sup>2</sup>Var(X) = (−3)<sup>2</sup>·5 = 45 (H6 s.69). +7 sabit kaydırma varyansı değiştirmez; (−3)<sup>2</sup> = +9. SD(−3X+7) = √45 = 3√5 = |−3|SD(X).',
    },
    {
      q: 'Oto galerisi örneğinde (H6 s.71–72) E[X] = 73/31 ve E[X<sup>2</sup>] = 199/31 bulunmuştur. Var(X) ve Var(−2X − 3) sırasıyla kaçtır?',
      options: [
        '840/961  ve  3360/961 (≈ 3.4964)',
        '840/961  ve  −3360/961',
        '126/31  ve  504/31',
        '840/961  ve  1680/961',
      ],
      answer: 0,
      explain: 'Var(X) = 199/31 − (73/31)<sup>2</sup> = (6169 − 5329)/961 = 840/961. Var(−2X − 3) = (−2)<sup>2</sup>Var(X) = 4·840/961 = 3360/961 ≈ 3.4964 (H6 s.72). 126/31 karesini almayı unutunca çıkar.',
    },
    {
      q: 'Var(aX + b) = a<sup>2</sup>Var(X) formülünde b sabitinin kaybolmasının sezgisel nedeni nedir? (H6 s.69)',
      options: [
        'Her değere b eklemek hem X\'i hem de ortalama μ\'yü b kadar kaydırır; ortalamadan uzaklık (X − μ) değişmez',
        'Çünkü E[b] = 0\'dır',
        'Çünkü b küçükse ihmal edilebilir',
        'Yalnızca b &gt; 0 olduğunda kaybolur',
      ],
      answer: 0,
      explain: '(aX + b) − E[aX + b] = (aX + b) − (aμ + b) = a(X − μ). Sabit ekleme dağılımı eksen boyunca kaydırır ama yayılımı (genişliği) hiç değiştirmez (H6 s.69).',
    },
    {
      q: 'Bir rastgele değişken için E[X] = 4 ve E[X<sup>2</sup>] = 25 veriliyor. SD(X) kaçtır?',
      options: ['3', '9', '√21', '5'],
      answer: 0,
      explain: 'Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = 25 − 4<sup>2</sup> = 9; SD(X) = √Var(X) = √9 = 3 (H6 s.66, 70). 9 varyanstır; √21 ise 4\'ün karesini almayı unutunca çıkar.',
    },
    {
      q: 'Bir öğrencinin yaptığı hesapta E[X] = 3 ve E[X<sup>2</sup>] = 8 çıktı. Bu sonuç hakkında kesin olarak ne söylenebilir?',
      options: [
        'Hesapta kesin hata vardır; çünkü Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = 8 − 9 = −1 &lt; 0 olamaz',
        'Sorun yoktur; X negatif değerler alıyorsa varyans negatif çıkabilir',
        'Sorun yoktur; SD(X) = √|−1| = 1 alınır',
        'Yalnızca p(x) verilmemişse karar verilemez',
      ],
      answer: 0,
      explain: 'Var(X) = E[(X − μ)<sup>2</sup>] negatif olmayan sayıların ağırlıklı ortalaması olduğundan her zaman ≥ 0\'dır; dolayısıyla E[X<sup>2</sup>] ≥ (E[X])<sup>2</sup> zorunludur.',
    },
    {
      q: 'Neden yayılım ölçüsü olarak doğrudan E[X − μ] kullanılmaz? (H6 s.64)',
      options: [
        'Çünkü E[X − μ] = E[X] − μ = 0; pozitif ve negatif sapmalar her zaman birbirini götürür',
        'Çünkü E[X − μ] her zaman sonsuzdur',
        'Çünkü E[X − μ] hesaplamak için X\'in PMF\'si yetmez',
        'Çünkü E[X − μ] sadece simetrik dağılımlarda tanımlıdır',
      ],
      answer: 0,
      explain: 'Doğrusallıkla E[X − μ] = E[X] − μ = 0 her dağılım için 0 çıkar. Mutlak değer E[|X − μ|] ise matematiksel olarak daha az elverişlidir; bu yüzden kareli sapma E[(X − μ)<sup>2</sup>] seçilir (H6 s.64).',
    },
    {
      q: 'X ∈ {−1, 0, 1} için p(−1) = 0.2, p(0) = 0.5, p(1) = 0.3 veriliyor (H6 s.53). Var(X) ve SD(X) kaçtır?',
      options: [
        'Var(X) = 0.49  ve  SD(X) = 0.7',
        'Var(X) = 0.50  ve  SD(X) = √0.5',
        'Var(X) = 0.40  ve  SD(X) = √0.4',
        'Var(X) = 0.01  ve  SD(X) = 0.1',
      ],
      answer: 0,
      explain: 'H6 s.54\'ten E[X] = 0.1 ve E[X<sup>2</sup>] = 0.5. Var(X) = 0.5 − 0.1<sup>2</sup> = 0.49 ⇒ SD(X) = √0.49 = 0.7 (notlarda yok; iki bölümün birleşimi).',
    },
    {
      q: 'Herhangi bir kesikli X ve c, a, b sabitleri için hangileri <b>her zaman</b> doğrudur?',
      options: [
        'Var(c) = 0',
        'Var(−X) = Var(X)',
        'E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup>',
        'Var(X + b) = Var(X) + b',
      ],
      answer: [0, 1, 2],
      explain: 'Sabitin varyansı 0; (−1)<sup>2</sup> = 1 olduğundan Var(−X) = Var(X); kısayol formülünü yeniden düzenleyince E[X<sup>2</sup>] = Var(X) + μ<sup>2</sup> (sınavlarda çok işe yarar!). Son şık yanlış: b varyansı değiştirmez.',
    },
  ];

  /* ============================================================ Formül kartı */
  PT.content.cheatsheet += `
<h2>Bölüm 4 · Kesikli RV</h2>
<p class="muted">Kaynak: H6 s.27–72; H7 s.1–12 (4.1–4.3). Formüllerin çoğu notlarda görsel; standart Ross yazımıyla yazılmıştır.</p>

<h3>Rastgele değişken, PMF ve CDF (4.1 · H6 s.27–41)</h3>
<div class="model">p(a) = P{X = a};   p(x<sub>i</sub>) ≥ 0,  Σ<sub>i</sub> p(x<sub>i</sub>) = 1
F(a) = P{X ≤ a} = Σ<sub>x ≤ a</sub> p(x)    (sağdan sürekli basamak fonksiyonu; x<sub>i</sub>'de sıçrama = p(x<sub>i</sub>))
P(a &lt; X ≤ b) = F(b) − F(a)   ·   P(X &gt; a) = 1 − F(a)   ·   p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)</div>

<h3>Beklenen değer ve E[g(X)] (4.2 · H6 s.42–61; H7 s.1)</h3>
<div class="model">E[X] = Σ<sub>x</sub> x·p(x)                    (ağırlık merkezi / 1. moment)
E[g(X)] = Σ<sub>x</sub> g(x)·p(x)              (Prop. 4.1)
E[aX + b] = a·E[X] + b              (Cor. 4.1)   ·   E[X<sup>n</sup>] = Σ x<sup>n</sup>p(x)
Gösterge I<sub>A</sub>: E[I<sub>A</sub>] = P(A)
Yarışma (2 soru): önce 1 ⇔ V<sub>1</sub>P<sub>1</sub>/(1−P<sub>1</sub>) ≥ V<sub>2</sub>P<sub>2</sub>/(1−P<sub>2</sub>)
Sezonluk stok (Eq. 4.1): F(s) &lt; b/(b+ℓ) sağlayan en büyük s* ⇒ optimum stok = s* + 1</div>

<h3>Varyans ve Standart Sapma (4.3 · H6 s.62–72; H7 s.2–12)</h3>
<div class="model">Var(X) = E[(X − μ)<sup>2</sup>] = E[X<sup>2</sup>] − (E[X])<sup>2</sup> ≥ 0      (⇒ E[X<sup>2</sup>] = Var(X) + μ<sup>2</sup>)
Var(aX + b) = a<sup>2</sup>·Var(X)                               (b kaybolur, a<sup>2</sup> ≥ 0!)
SD(X) = √Var(X)   ·   SD(aX + b) = |a|·SD(X)</div>
<table>
  <tr><th>Not örneği (H6)</th><th>Veri</th><th>Sonuç</th></tr>
  <tr><td>Oto galerisi (s.40–41, 71–72)</td><td>p(x) = kx<sup>2</sup>/x!, x = 1..4</td><td>k = 6/31; P(X≥2) = 25/31; E[X] = 73/31; E[2X−1] = 115/31; E[X<sup>2</sup>] = 199/31; Var(X) = 840/961; Var(−2X−3) = 3360/961 ≈ 3.4964</td></tr>
  <tr><td>Hilesiz zar (s.44, 67–68)</td><td>p(x) = 1/6, x = 1..6</td><td>E[X] = 7/2; E[X<sup>2</sup>] = 91/6; Var(X) = 35/12 ≈ 2.9167</td></tr>
  <tr><td>Okul otobüsleri (s.49–50)</td><td>120 öğrenci: 36, 40, 44</td><td>E[X] = 1208/30 ≈ 40.2667 (&gt; 40)</td></tr>
  <tr><td>E[X<sup>2</sup>] ≠ (E[X])<sup>2</sup> (s.53–54)</td><td>X ∈ {−1,0,1}; p = .2, .5, .3</td><td>E[X] = 0.1; (E[X])<sup>2</sup> = 0.01 ≠ E[X<sup>2</sup>] = 0.5; Var(X) = 0.49</td></tr>
  <tr><td>Ağırlık merkezi (s.51, Şek. 4.4)</td><td>X ∈ {−1,0,1,2}; p = .10,.25,.30,.35</td><td>E[X] = 0.90 (denge noktası)</td></tr>
</table>
`;
})();
