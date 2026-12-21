/* Bölüm 4b · Özel kesikli dağılımlar ve toplamların beklenen değeri — konular 4.4, 4.5, 4.6, 4.7, 4.8
   Kaynak:
     4.4 Bernoulli ve binom             : H6 s.73–90  (tekrar: H7 s.13–30)
     4.5 Poisson                        : H7 s.47–66; H8 s.20 (tekrar: H8 s.1–21)
     4.6 Geometrik ve negatif binom     : H6 s.91–106 (tekrar: H7 s.31–46)
     4.7 Hipergeometrik ve multinomial  : H7 s.67–83  (tekrar: H8 s.22–38)
     4.8 Toplamların beklenen değeri    : H8 s.39–53
   Notlardaki formüllerin çoğu görsel; standart (Ross) yazımla yazıldı.
   Notlarda olmayan her ek bilgi/örnek "(notlarda yok)" diye işaretlenmiştir. Tüm sayılar Node ile doğrulandı. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 4.4 */
  PT.content.summaries['4.4'] = `
<h2>4.4 Bernoulli ve binom rastgele değişkenleri (Bernoulli &amp; Binomial)</h2>
<p class="note">Ders notu: H6 s.73–90 (tekrar: H7 s.13–30). Formüllerin çoğu notlarda görseldir; standart yazımla yazıldı.</p>

<h3>Ne zaman kullanılır?</h3>
<ul>
  <li><b>Bernoulli(p) (H6 s.73):</b> Sonucu yalnızca <i>başarı (success, X = 1)</i> veya <i>başarısızlık (failure, X = 0)</i> olan tek bir deneme. Başarı olasılığı p ∈ (0, 1).</li>
  <li><b>Binomial(n, p) (H6 s.74):</b> Her biri aynı p olasılıkla başarı veren <b>n bağımsız</b> Bernoulli denemesindeki <b>toplam başarı sayısı X</b>. Bernoulli(p), özel olarak Binomial(1, p)'dir.</li>
</ul>

<div class="model">Bernoulli(p) — Eq. (6.1):
  p(1) = P(X = 1) = p,    p(0) = P(X = 0) = 1 − p
  E[X] = p,               Var(X) = p(1 − p)

Binomial(n, p) — Eq. (6.2):
  p(i) = P(X = i) = C(n, i) · p<sup>i</sup> · (1 − p)<sup>n−i</sup>,    i = 0, 1, …, n
  Σ<sub>i=0..n</sub> p(i) = [p + (1 − p)]<sup>n</sup> = 1        (Binom teoremi, H6 s.75)
  E[X] = np,              Var(X) = np(1 − p)         (H6 s.83–86)</div>

<h3>Binomun özellikleri: en olası değer ve özyineleme (H6 s.87–90)</h3>
<ul>
  <li><b>Proposition 6.1 (Monotonluk ve mod, H6 s.87–88):</b> X ~ Binomial(n, p) (0 &lt; p &lt; 1) iken k = 0'dan n'ye giderken P(X = k) önce <b>monoton artar</b>, sonra <b>monoton azalır</b> ve en büyük değerine <b>(n + 1)p'den küçük veya eşit en büyük tam sayıda</b>, yani <code>k = ⌊(n + 1)p⌋</code> değerinde ulaşır. <i>(notlarda yok)</i> (n + 1)p tam sayıysa, hem (n + 1)p − 1 hem (n + 1)p eşit maksimum olasılığa sahiptir. Örnek (Figure 4.6, H6 s.88): Bin(10, 1/2) için (10 + 1)(1/2) = 5.5 ⇒ en olası değer k = 5, p(5) = 252/1024 ≈ 0.2461.</li>
  <li><b>Özyinelemeli hesaplama — Eq. (6.3) (H6 s.89):</b> CDF P(X ≤ i) hesabında her seferinde kombinasyon açmak yerine ardışık oran kullanılır:</li>
</ul>
<div class="model">P(X = k + 1) = [ p / (1 − p) ] · [ (n − k) / (k + 1) ] · P(X = k)        (6.3)
Başlangıç: P(X = 0) = (1 − p)<sup>n</sup></div>

<h3>Çözümlü örnekler</h3>
<p><b>1) Beş adil madeni para (H6 s.76–77).</b> 5 adil para bağımsız atılıyor; X = tura sayısı ~ Bin(5, 1/2):</p>
<div class="model">p(0) = C(5,0)(1/2)<sup>5</sup> = 1/32,   p(1) = 5/32,   p(2) = 10/32,
p(3) = 10/32,   p(4) = 5/32,   p(5) = 1/32      (toplam = 32/32 = 1)</div>

<p><b>2) Kusurlu vidalar ve garanti (H6 s.78–79).</b> Bir vidanın kusurlu olma olasılığı bağımsız olarak p = 0.01. 10'luk paketlerde "en çok 1 kusurlu" garantisi veriliyor. Değiştirilecek paket oranı (X ≥ 2):</p>
<div class="model">X ~ Bin(10, 0.01)
P(X ≥ 2) = 1 − P(X = 0) − P(X = 1)
         = 1 − C(10,0)(0.01)<sup>0</sup>(0.99)<sup>10</sup> − C(10,1)(0.01)<sup>1</sup>(0.99)<sup>9</sup>
         = 1 − 0.90438 − 0.09135 = 0.00427 ≈ 0.004  (paketlerin ~%0.4'ü)</div>

<p><b>3) Üç zar bahis oyunu (H6 s.80–82).</b> Oyuncu 1–6 arası bir sayı seçer, 3 adil zar atılır. Seçilen sayı i kez (i = 1, 2, 3) gelirse i birim kazanır; hiç gelmezse (0 kez) 1 birim kaybeder. Kazanç X için:</p>
<div class="model">Seçilen sayının görünme sayısı ~ Bin(3, 1/6):
P(X = −1) = C(3,0)(1/6)<sup>0</sup>(5/6)<sup>3</sup> = 125/216
P(X = 1)  = C(3,1)(1/6)<sup>1</sup>(5/6)<sup>2</sup> = 75/216
P(X = 2)  = C(3,2)(1/6)<sup>2</sup>(5/6)<sup>1</sup> = 15/216
P(X = 3)  = C(3,3)(1/6)<sup>3</sup>(5/6)<sup>0</sup> = 1/216
E[X] = (−125 + 75 + 30 + 3) / 216 = −17/216 ≈ −0.0787</div>
<p>Oyun <b>adil değildir</b>: uzun vadede oyuncu her 216 oyunda ortalama 17 birim kaybeder.</p>

<p><b>4) Özyineleme ile Bin(6, 0.4) (H6 s.90).</b> p/(1 − p) = 0.4/0.6 = 4/6 ve P(X = 0) = 0.6<sup>6</sup> ≈ 0.0467:</p>
<div class="model">p(0) = 0.6<sup>6</sup> ≈ 0.0467,   p(1) = (4/6)(6/1)p(0) ≈ 0.1866,   p(2) = (4/6)(5/2)p(1) ≈ 0.3110,
p(3) = (4/6)(4/3)p(2) ≈ 0.2765,   p(4) = (4/6)(3/4)p(3) ≈ 0.1382,
p(5) = (4/6)(2/5)p(4) ≈ 0.0369,   p(6) = (4/6)(1/6)p(5) ≈ 0.0041</div>
<p><i>Kontrol:</i> (n + 1)p = 7 × 0.4 = 2.8 ⇒ en olası değer k = ⌊2.8⌋ = 2 (p(2) ≈ 0.3110).</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>İadesiz çekim binom değildir:</b> Sonlu kitleden <i>yerine koymadan</i> çekim yapılıyorsa denemeler bağımsız değildir ⇒ <b>hipergeometrik</b> kullan (4.7).</li>
  <li><b>"En az k" vs "en çok k":</b> "En çok 1" = {0, 1}; bunun tümleyeni "en az 2" = {2, …, n}. "En az 1" = 1 − P(X = 0); P(X = 0)'ı unutma!</li>
  <li><b>Mod formülü:</b> En olası değer <code>⌊np⌋</code> değil <code>⌊(n + 1)p⌋</code>'dir. Örn. n = 6, p = 0.4 için np = 2.4 ama (n + 1)p = 2.8; n = 4, p = 0.6 için np = 2.4 ama (n + 1)p = 3 ⇒ k = 2 ve 3 berabere maksimumdur.</li>
  <li><b>C(n, i) çarpanını unutma:</b> p<sup>i</sup>(1 − p)<sup>n−i</sup> tek bir dizilişin olasılığıdır; tüm dizilişler için C(n, i) ile çarpılır.</li>
  <li><b>Oyun adilliği (fair game):</b> E[kazanç] = 0 olmalıdır. 3 zar oyununda 0 görünme kazancı 0 değil <b>−1</b>'dir.</li>
</ul></div>
`;

  PT.content.concepts['4.4'] = [
    {
      q: 'Bir rastgele değişkenin Binomial(n, p) olabilmesi için hangi koşullar gereklidir?',
      options: [
        'Sabit n adet bağımsız deneme, her denemede iki sonuç (başarı/başarısızlık) ve sabit başarı olasılığı p',
        'İlk başarıya kadar tekrarlanan bağımsız denemeler ve sabit başarı olasılığı p',
        'Sonlu bir torbadan yerine koymadan n seçim yapılması',
        'Sürekli bir zaman aralığında sabit λ hızıyla olayların gelmesi',
      ],
      answer: 0,
      explain: 'Binomial(n, p): sabit n bağımsız Bernoulli(p) denemesindeki başarı sayısıdır (H6 s.74). İlk başarıya kadar deneme sayısı Geometrik, yerine koymasız çekim Hipergeometrik, zaman aralığında sayım Poisson\'dur.',
    },
    {
      q: 'X ~ Binomial(n, p) için E[X] ve Var(X) sırasıyla nedir?',
      options: ['np ve np(1 − p)', 'np ve np', 'p ve p(1 − p)', 'n/p ve n(1 − p)/p<sup>2</sup>'],
      answer: 0,
      explain: 'Binomial(n, p) için E[X] = np ve Var(X) = np(1 − p) (H6 s.86). p ve p(1−p) Bernoulli(1, p) içindir; np ve np Poisson yaklaşımında geçerlidir.',
    },
    {
      q: 'Kusurlu vida örneğinde (n = 10, p = 0.01) şirket "en çok 1 kusurlu" garantisi veriyor. Değiştirilmesi gereken paket oranı nasıl ifade edilir?',
      options: [
        '1 − P(X = 0) − P(X = 1) ≈ 0.004',
        'P(X = 0) + P(X = 1) ≈ 0.996',
        '1 − P(X = 0) ≈ 0.096',
        'P(X = 2) ≈ 0.0042',
      ],
      answer: 0,
      explain: 'Garanti ihlali "en az 2 kusurlu" (X ≥ 2) demektir: P(X ≥ 2) = 1 − P(X = 0) − P(X = 1) ≈ 0.00427 ≈ 0.004 (H6 s.78–79). 1 − P(X=0), 1 kusurlu paketleri de değiştirir.',
    },
    {
      q: 'Üç zar bahis oyununda (seçilen sayı i kez gelirse +i, hiç gelmezse −1 birim) beklenen kazanç E[X] kaçtır?',
      options: ['−17/216 (oyun adil değil)', '0 (oyun adildir)', '+17/216 (oyuncu lehine)', '−1/6'],
      answer: 0,
      explain: 'E[X] = (−1)(125/216) + 1(75/216) + 2(15/216) + 3(1/216) = (−125 + 75 + 30 + 3)/216 = −17/216 ≈ −0.0787 (H6 s.80–82). Uzun vadede her 216 oyunda 17 birim kayıp.',
    },
    {
      q: 'Proposition 6.1\'e göre X ~ Binomial(10, 1/2) için P(X = k) en büyük değerini hangi k\'da alır?',
      options: ['k = 5', 'k = 4 ve k = 5 eşit maksimum', 'k = 6', 'k = 10'],
      answer: 0,
      explain: '(n + 1)p = 11 × (1/2) = 5.5; bundan küçük veya eşit en büyük tam sayı k = 5\'tir (H6 s.87–88, Figure 4.6). P(X=5) = 252/1024.',
    },
    {
      q: 'X ~ Binomial(9, 0.3) için Proposition 6.1\'e göre en olası değer(ler) hangisidir?',
      options: ['k = 2 ve k = 3 eşit maksimum', 'Yalnızca k = 3', 'Yalnızca k = 2', 'k = 4'],
      answer: 0,
      explain: '(n + 1)p = 10 × 0.3 = 3 tam sayıdır! Eq. (6.3) ile P(X=3)/P(X=2) = (0.3/0.7)·(7/3) = 1 ⇒ P(X=2) = P(X=3) ≈ 0.2668 ikisi de maksimumdur.',
    },
    {
      q: 'Binom özyineleme bağıntısı Eq. (6.3) hangisidir?',
      options: [
        'P(X = k + 1) = [p/(1 − p)] · [(n − k)/(k + 1)] · P(X = k)',
        'P(X = k + 1) = [(1 − p)/p] · [(n − k)/(k + 1)] · P(X = k)',
        'P(X = k + 1) = [p/(1 − p)] · [(k + 1)/(n − k)] · P(X = k)',
        'P(X = k + 1) = [np/(k + 1)] · P(X = k)',
      ],
      answer: 0,
      explain: 'C(n,k+1)/C(n,k) = (n−k)/(k+1) ve p^{k+1}(1−p)^{n−k−1} / [p^k(1−p)^{n−k}] = p/(1−p) (H6 s.89). Son şık Poisson özyinelemesidir.',
    },
    {
      q: 'Bernoulli(p) rastgele değişkeninin varyansı p(1 − p) hangi p değerinde en büyüktür?',
      options: ['p = 1/2 (Var = 1/4)', 'p = 1 (Var = 1)', 'p = 0 (Var = 0)', 'p = 1/4 (Var = 3/16)'],
      answer: 0,
      explain: 'f(p) = p(1 − p) = p − p² parabolü p = 1/2\'de maksimum 1/4 değerini alır; p = 0 ve p = 1\'de sonuç kesindir, varyans 0\'dır.',
    },
    {
      q: 'Beş adil para atıldığında en az 4 tura gelme olasılığı kaçtır?',
      options: ['6/32 = 3/16', '5/32', '1/32', '16/32 = 1/2'],
      answer: 0,
      explain: 'P(X ≥ 4) = P(X = 4) + P(X = 5) = 5/32 + 1/32 = 6/32 = 3/16 (H6 s.77). 5/32 yalnızca "tam 4 tura" olasılığıdır.',
    },
  ];

  /* ===================================================================== 4.5 */
  PT.content.summaries['4.5'] = `
<h2>4.5 Poisson rastgele değişkeni (Poisson Random Variable)</h2>
<p class="note">Ders notu: H7 s.47–66 ve H8 s.20 (tekrar: H8 s.1–21). Formüllerin çoğu görseldir; standart yazımla yazıldı.</p>

<h3>Ne zaman kullanılır? (İki temel hikâye)</h3>
<ol>
  <li><b>Binomun nadir olay yaklaşımı (H7 s.48–51):</b> Çok sayıda bağımsız (veya zayıf bağımlı — <i>Poisson Paradigm</i>, H7 s.58) deneme var (<b>n büyük</b>), her birinde olay olma olasılığı çok küçük (<b>p küçük</b>) ve beklenen sayı <b>λ = np orta büyüklükte</b> ise, başarı sayısı yaklaşık Poisson(λ) dağılır. Örnekler (H7 s.51): bir sayfadaki yazım hatası sayısı, 100 yaşına ulaşan kişi sayısı, günde yanlış çevrilen telefon numarası, postaneye giren müşteri sayısı, radyoaktif maddeden salınan α-parçacığı sayısı.</li>
  <li><b>Poisson süreci (Poisson process, H7 s.59–62):</b> Sabit bir zaman (veya uzay) aralığında rastgele noktalarda meydana gelen olayların sayısı (deprem, müşteri gelişi vb.). 3 varsayım sağlanırsa:
    <ul>
      <li>(1) Çok küçük h aralığında tam 1 olay olasılığı = λh + o(h),</li>
      <li>(2) h aralığında 2 veya daha fazla olay olasılığı = o(h) (aynı anda iki olay olmaz),</li>
      <li>(3) Çakışmayan (nonoverlapping) aralıklardaki olay sayıları bağımsızdır,</li>
    </ul>
    o halde <b>t uzunluğundaki herhangi bir aralıktaki olay sayısı N(t) ~ Poisson(λt)</b> olur (λ = birim zamandaki hız/rate).</li>
</ol>

<div class="model">Poisson(λ) — Eq. (7.1) (λ &gt; 0):
  p(i) = P(X = i) = e<sup>−λ</sup> · λ<sup>i</sup> / i!,        i = 0, 1, 2, …
  Σ<sub>i=0..∞</sub> p(i) = e<sup>−λ</sup> · e<sup>λ</sup> = 1
  E[X] = λ,       Var(X) = λ                  (ortalama = varyans = λ, H7 s.54–57)

Poisson süreci (hız λ, süre t) — Eq. (7.5):
  P(N(t) = k) = e<sup>−λt</sup> · (λt)<sup>k</sup> / k!,    k = 0, 1, 2, …

Özyineleme — Eq. (7.6) (H7 s.66):
  P(X = i + 1) = [ λ / (i + 1) ] · P(X = i),   P(X = 0) = e<sup>−λ</sup>

Poisson Paradigması (H7 s.58):
  n olay, her p<sub>i</sub> küçük ve bağımsız / en fazla zayıf bağımlı  ⇒  toplam ≈ Poisson(Σ<sub>i=1..n</sub> p<sub>i</sub>)</div>

<h3>Binomdan Poisson'a yakınsama (H7 s.48–50)</h3>
<p>X ~ Bin(n, p) ve λ = np sabit tutularak n → ∞, p = λ/n → 0 alındığında:</p>
<div class="model">P(X = i) = [ n(n−1)⋯(n−i+1) / n<sup>i</sup> ] · (λ<sup>i</sup> / i!) · (1 − λ/n)<sup>n</sup> / (1 − λ/n)<sup>i</sup>
           ───────────→ 1                    ────────→ e<sup>−λ</sup>   ──────→ 1
⇒  P(X = i) ≈ e<sup>−λ</sup> · λ<sup>i</sup> / i!</div>
<p>Aynı limit sezgisi E[X] ve Var(X)'i de açıklar (H7 s.54): np = λ ve np(1 − p) = λ(1 − p) ≈ λ (p küçük olduğu için).</p>

<h3>Çözümlü örnekler</h3>
<p><b>1) Sayfadaki yazım hataları (H7 s.52–53).</b> Tek bir sayfadaki hata sayısı X ~ Poisson(λ = 1/2). En az 1 hata olma olasılığı:</p>
<div class="model">P(X ≥ 1) = 1 − P(X = 0) = 1 − e<sup>−1/2</sup> ≈ 1 − 0.6065 = 0.3935 ≈ 0.393</div>

<p><b>2) Batı ABD depremleri — Poisson süreci (H7 s.63–64).</b> Depremler hızı λ = 2 / hafta olan bir Poisson süreciyle oluyor.</p>
<div class="model">(a) Gelecek t = 2 haftada en az 3 deprem: N(2) ~ Poisson(λt = 2·2 = 4)
    P(N(2) ≥ 3) = 1 − P(0) − P(1) − P(2)
                = 1 − e<sup>−4</sup> − 4e<sup>−4</sup> − (4<sup>2</sup>/2!)e<sup>−4</sup> = 1 − 13e<sup>−4</sup> ≈ 0.7619

(b) Şimdiden bir sonraki depreme kadar geçen süre X (hafta):
    P(X &gt; t) = P(N(t) = 0) = e<sup>−λt</sup> = e<sup>−2t</sup>
    F(t) = P(X ≤ t) = 1 − e<sup>−2t</sup>   (t ≥ 0; üstel dağılım, Bölüm 5.5)</div>

<p><b>3) Yılda 104 deprem (H7 s.65).</b> Ortalama 104 deprem/yıl (λ = 104/yıl). Belirli bir haftada (t = 1/52 yıl) en çok 1 deprem olma olasılığı:</p>
<div class="model">λt = 104 × (1/52) = 2  ⇒  X ~ Poisson(2)
P(X ≤ 1) = P(X = 0) + P(X = 1) = e<sup>−2</sup>·2<sup>0</sup>/0! + e<sup>−2</sup>·2<sup>1</sup>/1! = 3e<sup>−2</sup> ≈ 0.4060 ≈ 0.41</div>

<p><b>4) Soğuk algınlığı ilacı + Bayes (H8 s.20).</b> Bir yıldaki nezle sayısı normalde Poisson(5). Yeni bir ilaç nüfusun %75'inde parametreyi λ = 3'e indiriyor (olay B: yararlı), %25'inde etkisiz (B<sup>c</sup>, λ = 5). İlacı 1 yıl deneyen bir kişi 2 kez nezle oldu (olay C). İlacın bu kişi için yararlı olma olasılığı P(B | C):</p>
<div class="model">P(C | B) = e<sup>−3</sup>·3<sup>2</sup>/2! = 4.5e<sup>−3</sup> ≈ 0.2240,    P(C | B<sup>c</sup>) = e<sup>−5</sup>·5<sup>2</sup>/2! = 12.5e<sup>−5</sup> ≈ 0.0842
P(B | C) = [P(C|B)·0.75] / [P(C|B)·0.75 + P(C|B<sup>c</sup>)·0.25]
         = (0.1680) / (0.1680 + 0.0211) = 0.672 / 0.756 ≈ 0.889  (tam: 0.8886)</div>
<p class="note">Notlardaki 0.672/0.756, pay ve paydanın 0.25'e bölünmesiyle (yani 4 ile çarpılmasıyla) elde edilen aynı orandır.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Zaman birimini ölçeklemeyi unutma!</b> Hız λ "haftada 2" ise 2 haftada parametre <b>λt = 4</b>'tür (2 değil!). "Yılda 104" verilip "bir haftada" sorulursa λt = 104/52 = 2 olur.</li>
  <li><b>0! = 1 ve 0<sup>0</sup> değil λ<sup>0</sup> = 1:</b> P(X = 0) = e<sup>−λ</sup>'dır (0 ya da 1 değil). "En az 1" = 1 − e<sup>−λ</sup>.</li>
  <li><b>Binom–Poisson yaklaşım şartı:</b> p büyükse (ör. n = 10, p = 0.5) Poisson yaklaşımı <b>kötüdür</b> (binom varyansı np(1−p) = 2.5 iken Poisson varyansı λ = 5 olur!). n büyük, p küçük olmalıdır.</li>
  <li><b>Standart sapma ≠ λ:</b> Var(X) = λ, ama SD(X) = <b>√λ</b>'dır.</li>
  <li><b>Poisson + Bayes kombinasyonu (H8 s.20):</b> Parametresi gruba göre değişen Poisson problemlerinde likelihood olarak Poisson PMF'ini Bayes formülüne koy.</li>
</ul></div>
`;

  PT.content.concepts['4.5'] = [
    {
      q: 'X ~ Poisson(λ) için E[X], Var(X) ve SD(X) sırasıyla nedir?',
      options: ['λ, λ ve √λ', 'λ, λ<sup>2</sup> ve λ', 'λ, λ(1 − λ) ve √(λ(1 − λ))', '1/λ, 1/λ<sup>2</sup> ve 1/λ'],
      answer: 0,
      explain: 'Poisson(λ) için E[X] = Var(X) = λ (H7 s.54–57); dolayısıyla standart sapma SD(X) = √λ\'dır. 1/λ ve 1/λ² üstel (exponential) dağılım içindir.',
    },
    {
      q: 'Binomial(n, p) dağılımına Poisson(λ = np) yaklaşımı hangi durumda iyidir?',
      options: [
        'n büyük, p küçük ve np orta büyüklükteyken',
        'n küçük ve p ≈ 0.5 iken',
        'n büyük ve p ≈ 0.5 iken',
        'p, 1\'e çok yakınken',
      ],
      answer: 0,
      explain: 'Poisson yaklaşımı n → ∞, p → 0 ve λ = np sabit (orta büyüklükte) iken geçerlidir (H7 s.48–50). p ≈ 0.5 iken np(1−p) ≈ np/2 ≠ np olduğundan yaklaşım bozulur.',
    },
    {
      q: 'Bir sayfadaki yazım hatası sayısı X ~ Poisson(λ = 1/2) ise sayfada en az 1 hata bulunma olasılığı kaçtır?',
      options: ['1 − e<sup>−1/2</sup> ≈ 0.393', 'e<sup>−1/2</sup> ≈ 0.607', '1 − (1/2)e<sup>−1/2</sup> ≈ 0.697', '(1/2)e<sup>−1/2</sup> ≈ 0.303'],
      answer: 0,
      explain: 'P(X ≥ 1) = 1 − P(X = 0) = 1 − e<sup>−1/2</sup> ≈ 0.3935 (H7 s.52–53). e<sup>−1/2</sup> hiç hata olmama olasılığıdır.',
    },
    {
      q: 'Depremler hızı λ = 2 / hafta olan bir Poisson süreciyle oluşuyor. Gelecek 2 haftada en az 3 deprem olma olasılığı hangisidir?',
      options: ['1 − 13e<sup>−4</sup>', '1 − 5e<sup>−2</sup>', '1 − 13e<sup>−2</sup>', '8e<sup>−4</sup>'],
      answer: 0,
      explain: 't = 2 hafta için parametre λt = 4. P(N(2) ≥ 3) = 1 − e<sup>−4</sup>(1 + 4 + 4²/2!) = 1 − (1 + 4 + 8)e<sup>−4</sup> = 1 − 13e<sup>−4</sup> ≈ 0.7619 (H7 s.63–64).',
    },
    {
      q: 'Yılda ortalama 104 deprem olan bir bölgede (Poisson süreci), belirli bir haftada en çok 1 deprem olma olasılığı nedir?',
      options: ['3e<sup>−2</sup> ≈ 0.406', '2e<sup>−2</sup> ≈ 0.271', 'e<sup>−2</sup> ≈ 0.135', '1 − 3e<sup>−2</sup> ≈ 0.594'],
      answer: 0,
      explain: 't = 1/52 yıl ⇒ λt = 104/52 = 2. P(X ≤ 1) = P(0) + P(1) = e<sup>−2</sup> + 2e<sup>−2</sup> = 3e<sup>−2</sup> ≈ 0.4060 (H7 s.65).',
    },
    {
      q: 'Hızı λ = 2 / hafta olan bir Poisson sürecinde şimdiden bir sonraki depreme kadar geçen süre X için P(X &gt; t) nedir?',
      options: ['e<sup>−2t</sup>', '1 − e<sup>−2t</sup>', '2e<sup>−2t</sup>', 'e<sup>−2</sup>·2<sup>t</sup>/t!'],
      answer: 0,
      explain: 'X &gt; t olması ancak ve ancak ilk t haftada 0 deprem olmasıyla eşdeğerdir: P(X &gt; t) = P(N(t) = 0) = e<sup>−λt</sup> = e<sup>−2t</sup> (H7 s.64). 1 − e<sup>−2t</sup> ise CDF F(t) = P(X ≤ t)\'dir.',
    },
    {
      q: 'Soğuk algınlığı ilacı örneğinde (H8 s.20; %75 yararlı λ = 3, %25 etkisiz λ = 5) bir kişi yılda 2 kez nezle olursa ilacın yararlı olma olasılığı neden %75\'ten ~%88.9\'a yükselir?',
      options: [
        '2 nezle gözlemi λ = 3 altında (≈0.224) λ = 5 altındakinden (≈0.084) çok daha olasıdır',
        'Çünkü λ = 3 < λ = 5 olduğundan her gözlemde posterior artar',
        'Çünkü Poisson dağılımında P(X = 2) her zaman 3/4\'ten büyüktür',
        'Çünkü iki Poisson rastgele değişkeninin toplamı alınmıştır',
      ],
      answer: 0,
      explain: 'Bayes güncellemesi olabilirlik oranıyla belirlenir: P(X=2|λ=3)/P(X=2|λ=5) = (4.5e<sup>−3</sup>)/(12.5e<sup>−5</sup>) ≈ 2.66 &gt; 1; dolayısıyla odds 3\'ten ~8\'e, olasılık 0.75\'ten ~0.889\'a çıkar (H8 s.20). (Örneğin 8 nezle olsaydı posterior düşerdi.)',
    },
    {
      q: 'Poisson özyinelemesi Eq. (7.6) kullanılarak P(X = 3) biliniyorken P(X = 4) nasıl bulunur?',
      options: [
        'P(X = 4) = (λ / 4) · P(X = 3)',
        'P(X = 4) = (λ / 3) · P(X = 3)',
        'P(X = 4) = (4 / λ) · P(X = 3)',
        'P(X = 4) = λ · e<sup>−λ</sup> · P(X = 3)',
      ],
      answer: 0,
      explain: 'P(X = i + 1) = [λ / (i + 1)] · P(X = i) (H7 s.66). i = 3 için çarpan λ/4\'tür.',
    },
    {
      q: 'Poisson Paradigması (H7 s.58) ne söyler?',
      options: [
        'Her p<sub>i</sub> küçük ve n olay bağımsız ya da en fazla zayıf bağımlıysa, gerçekleşen olay sayısı yaklaşık Poisson(Σ p<sub>i</sub>) dağılır',
        'Tüm p<sub>i</sub>\'ler kesinlikle eşit ve olaylar tam bağımsız olmalıdır, yoksa Poisson kullanılamaz',
        'Poisson süreci yalnızca ayrık zaman adımlarında tanımlıdır',
        'λ büyükken Poisson dağılımı her zaman üniform dağılıma yaklaşır',
      ],
      answer: 0,
      explain: 'Poisson Paradigması, başarı olasılıkları farklı (p<sub>i</sub>) ve olaylar en fazla zayıf bağımlı olsa bile hepsi küçükse toplamın yaklaşık Poisson(Σ p<sub>i</sub>) olacağını söyler (H7 s.58).',
    },
  ];

  /* ===================================================================== 4.6 */
  PT.content.summaries['4.6'] = `
<h2>4.6 Geometrik ve negatif binom (Geometric &amp; Negative Binomial)</h2>
<p class="note">Ders notu: H6 s.91–106 (tekrar: H7 s.31–46). Formüllerin çoğu görseldir; standart yazımla yazıldı.</p>

<h3>Ne zaman kullanılır?</h3>
<p>Her biri bağımsız ve p ∈ (0, 1) başarı olasılıklı denemeler arka arkaya yapılıyor:</p>
<ul>
  <li><b>Geometric(p) (H6 s.91):</b> X = <b>ilk başarıya kadar gereken toplam deneme sayısı</b> (ilk n − 1 deneme başarısızlık, n. deneme başarı). Destek: <code>n = 1, 2, 3, …</code></li>
  <li><b>Negative Binomial(r, p) (H6 s.99–101):</b> X = <b>r. başarıya kadar gereken toplam deneme sayısı</b> (ilk n − 1 denemede r − 1 başarı, n. deneme r. başarı). Destek: <code>n = r, r + 1, …</code>. Özel durum: <b>r = 1 ⇒ Geometric(p)</b>.</li>
</ul>

<div class="model">Geometric(p) — Eq. (8.1) (H6 s.91–98):
  P(X = n) = (1 − p)<sup>n−1</sup> · p,           n = 1, 2, …
  P(X ≥ k) = (1 − p)<sup>k−1</sup>                  (ilk k − 1 denemenin hepsi başarısızlık, H6 s.94)
  E[X] = 1 / p,      Var(X) = (1 − p) / p<sup>2</sup>

Negative Binomial(r, p) — Eq. (8.2) (H6 s.99–105):
  P(X = n) = C(n − 1, r − 1) · p<sup>r</sup> · (1 − p)<sup>n−r</sup>,    n = r, r + 1, …
  E[X] = r / p,      Var(X) = r(1 − p) / p<sup>2</sup></div>

<div class="tip"><b>Hafızasızlık özelliği (memorylessness) — (notlarda yok):</b> Geometrik rastgele değişken hafızasızdır:
<code>P(X &gt; m + k | X &gt; m) = P(X &gt; k) = (1 − p)<sup>k</sup></code>. İlk m deneme başarısız olduysa, bundan sonra ilk başarıyı beklemek sanki deneye sıfırdan başlıyormuş gibidir. (Negatif binom r ≥ 2 için hafızasız değildir.)</div>

<h3>Çözümlü örnekler</h3>
<p><b>1) Torbadan siyah top çekme — iadeli (H6 s.92–94).</b> Torbada N beyaz, M siyah top var; her çekilen top <b>geri konarak</b> ilk siyah gelene kadar çekiliyor. p = M/(M + N), 1 − p = N/(M + N):</p>
<div class="model">(a) Tam n çekim gerekmesi:    P(X = n) = [N / (M + N)]<sup>n−1</sup> · [M / (M + N)] = M·N<sup>n−1</sup> / (M + N)<sup>n</sup>
(b) En az k çekim gerekmesi:  P(X ≥ k) = [N / (M + N)]<sup>k−1</sup></div>

<p><b>2) Banach'ın kibrit kutusu problemi (H6 s.102–103).</b> Pipo içen bir matematikçi sol ve sağ cebinde başlangıçta N'şer kibritlik iki kutu taşır; her seferinde 1/2 olasılıkla bir cebi seçer. Kutulardan birinin <b>boş olduğunu ilk fark ettiği anda</b> diğer kutuda tam k (k = 0, 1, …, N) kibrit kalma olasılığı nedir?</p>
<div class="model">Sağ kutunun ilk boş fark edilmesi (olay E):
  Sağ cep (N + 1). kez seçildiğinde sol cep (N − k) kez seçilmiş olmalı
  ⇒ toplam deneme n = (N + 1) + (N − k) = 2N − k + 1,  r = N + 1,  p = 1/2
  P(E) = C(2N − k, N) · (1/2)<sup>2N−k+1</sup>
İki kutu da (sağ veya sol) ilk boş bulunabileceğinden (ayrık ve eşit olasılıklı):
  2·P(E) = C(2N − k, N) · (1/2)<sup>2N−k</sup></div>

<p><b>3) Sigorta yüksek tansiyon testi (H6 s.106).</b> X = ilk yüksek tansiyonlu kişinin bulunduğu test sayısı. E[X] = 5 veriliyor ⇒ 1/p = 5 ⇒ <b>p = 0.2</b>.</p>
<div class="model">(a) 6. test edilen kişi <i>ilk</i> yüksek tansiyonlu (Geometrik, p = 0.2):
    P(X = 6) = 0.8<sup>5</sup> · 0.2 = 0.065536 ≈ 0.06554

(b) 6. test edilen kişi <i>üçüncü</i> yüksek tansiyonlu (Negatif Binom, r = 3, p = 0.2):
    P(X = 6) = C(6 − 1, 3 − 1) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = C(5, 2) · 0.16<sup>3</sup> = 10 × 0.004096 = 0.04096</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Negatif binomun iki tanımını karıştırma!</b> Bazı kaynaklar "r. başarıya kadar <i>başarısızlık</i> sayısı Y = X − r" tanımını kullanır (destek 0, 1, … ve E[Y] = r(1−p)/p). <b>END252E / Ross notları her zaman toplam deneme sayısı X tanımını kullanır:</b> destek n = r, r+1, …, PMF <b>C(n − 1, r − 1) p<sup>r</sup> (1 − p)<sup>n−r</sup></b>, E[X] = <b>r/p</b>.</li>
  <li><b>C(n, r) değil C(n − 1, r − 1):</b> Son (n.) deneme <i>mutlaka</i> başarıdır; yerleri seçilen yalnızca ilk n − 1 denemedeki r − 1 başarıdır.</li>
  <li><b>P(X ≥ k) vs P(X &gt; k) (Geometrik):</b> P(X ≥ k) = (1 − p)<sup>k−1</sup> (ilk k − 1 deneme başarısız), ama P(X &gt; k) = P(X ≥ k + 1) = (1 − p)<sup>k</sup>.</li>
  <li><b>Kibrit kutusu tuzağı:</b> Boş olduğunu <i>fark etme</i> anı N. değil <b>(N + 1).</b> seçiştir (N. kibriti aldığında henüz boş olduğunu fark etmez!). Ayrıca sağ/sol simetrisinden gelen <b>×2</b> çarpanını unutma.</li>
  <li><b>E[X] verildiğinde p'yi ters al:</b> E[X] = 5 ⇒ p = 1/5 = 0.2 (p = 5 değil!).</li>
</ul></div>
`;

  PT.content.concepts['4.6'] = [
    {
      q: 'Notlardaki tanıma göre X ~ Geometric(p) neyi sayar ve PMF\'i nedir?',
      options: [
        'İlk başarıya kadar gereken toplam deneme sayısı; P(X = n) = (1 − p)<sup>n−1</sup>p, n = 1, 2, …',
        'İlk başarıdan önceki başarısızlık sayısı; P(X = n) = (1 − p)<sup>n</sup>p, n = 0, 1, …',
        'n denemede ilk başarının gelme olasılığı; P(X = n) = p<sup>n</sup>',
        'İlk başarıya kadar geçen sürekli zaman; f(t) = pe<sup>−pt</sup>',
      ],
      answer: 0,
      explain: 'Ross / END252E notlarında Geometric(p) ilk başarı dahil toplam deneme sayısıdır (n = 1, 2, …): ilk n−1 deneme başarısızlık, n. deneme başarı (H6 s.91, Eq. 8.1).',
    },
    {
      q: 'X ~ Geometric(p) için "ilk başarı için en az k deneme gerekmesi" P(X ≥ k) olasılığı nedir?',
      options: ['(1 − p)<sup>k−1</sup>', '(1 − p)<sup>k</sup>', '1 − (1 − p)<sup>k−1</sup>', '(1 − p)<sup>k−1</sup>p'],
      answer: 0,
      explain: 'En az k deneme gerekmesi, ilk k − 1 denemenin tamamının başarısız olması demektir: P(X ≥ k) = (1 − p)<sup>k−1</sup> (H6 s.93–94). (1 − p)<sup>k</sup> ise P(X &gt; k)\'dir.',
    },
    {
      q: 'X ~ Negative Binomial(r, p) için (notlardaki tanım: r. başarıya kadar deneme sayısı) E[X] ve Var(X) nedir?',
      options: [
        'E[X] = r/p,  Var(X) = r(1 − p)/p<sup>2</sup>',
        'E[X] = r(1 − p)/p,  Var(X) = r(1 − p)/p<sup>2</sup>',
        'E[X] = rp,  Var(X) = rp(1 − p)',
        'E[X] = 1/p,  Var(X) = (1 − p)/p<sup>2</sup>',
      ],
      answer: 0,
      explain: 'H6 s.104–105: E[X] = r/p ve Var(X) = r(1 − p)/p<sup>2</sup>. (B şıkkı başarısızlık sayısı tanımının ortalamasıdır; notlardaki tanım toplam deneme sayısıdır.)',
    },
    {
      q: 'Negative Binomial PMF\'inde neden C(n, r) yerine C(n − 1, r − 1) katsayısı vardır?',
      options: [
        'r. başarı kesinlikle n. denemede gerçekleşir; kalan r − 1 başarı ilk n − 1 denemeye yerleşir',
        'İlk deneme mutlaka başarısızlık olmak zorundadır',
        'n ve r değerleri her zaman 1 eksiltilerek tanımlanır',
        'C(n, r) olasılıklar toplamının 1\'i aşmasına yol açar, keyfi olarak küçültülür',
      ],
      answer: 0,
      explain: 'r. başarının tam n. denemede gelmesi için ilk n − 1 denemede tam r − 1 başarı olmalı ve n. deneme başarı olmalıdır (H6 s.100).',
    },
    {
      q: 'Sigorta tansiyon testi örneğinde (H6 s.106) ilk yüksek tansiyonlu kişinin bulunduğu test sayısı X için E[X] = 5 veriliyor. 6. kişinin <i>ilk</i> yüksek tansiyonlu olma olasılığı kaçtır?',
      options: ['0.8<sup>5</sup> · 0.2 ≈ 0.06554', '0.8<sup>6</sup> · 0.2 ≈ 0.05243', 'C(6, 1) · 0.2 · 0.8<sup>5</sup> ≈ 0.3932', '0.2<sup>5</sup> · 0.8 ≈ 0.00026'],
      answer: 0,
      explain: 'E[X] = 1/p = 5 ⇒ p = 0.2. P(X = 6) = (1 − 0.2)<sup>5</sup>(0.2) = 0.8<sup>5</sup>(0.2) = 0.065536 ≈ 0.06554 (H6 s.106). C(6,1) çarpanı binom (herhangi bir sırada 1 başarı) içindir.',
    },
    {
      q: 'Aynı sigorta örneğinde (p = 0.2), 6. test edilen kişinin <i>üçüncü</i> yüksek tansiyonlu kişi olma olasılığı nedir?',
      options: [
        'C(5, 2) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.04096',
        'C(6, 3) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.08192',
        'C(5, 3) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.04096 (formül yanlış)',
        '0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.004096',
      ],
      answer: 0,
      explain: 'Negatif binom (r = 3, p = 0.2, n = 6): C(6−1, 3−1) · 0.2³ · 0.8³ = C(5, 2) · 0.16³ = 10 × 0.004096 = 0.04096 (H6 s.106). C(6,3) binomdur (6. kişinin pozitif olmasını zorunlu kılmaz).',
    },
    {
      q: 'Banach\'ın kibrit kutusu probleminde (her iki cepte N kibrit) bir kutunun boş olduğu <i>ilk fark edildiğinde</i> neden r = N + 1 alınır?',
      options: [
        'N. kibrit alındığında kutu boşalır ama boş olduğu ancak o cebe (N + 1). kez el atıldığında fark edilir',
        'Her kutuda aslında N + 1 kibrit vardır',
        'Diğer cepte kalan 1 kibriti eklemek için',
        'İki cep olduğu için N\'ye 1 eklenir',
      ],
      answer: 0,
      explain: 'Bir kutuda N kibrit varsa, N kez seçildiğinde son kibrit alınır; boş olduğu ancak (N + 1). seçimde anlaşılır (H6 s.102–103). Bu sırada diğer cepten N − k kibrit alınmıştır.',
    },
    {
      q: 'Torbadan iadeli çekim örneğinde (N beyaz, M siyah) ilk siyah topa kadar çekim sayısı X için E[X] nedir?',
      options: ['(M + N) / M', 'M / (M + N)', '(M + N) / N', 'N / M'],
      answer: 0,
      explain: 'Siyah çekme olasılığı p = M/(M + N) olduğundan X ~ Geometric(p) ve E[X] = 1/p = (M + N)/M = 1 + N/M (H6 s.92–96).',
    },
    {
      q: 'Hafızasızlık özelliğine göre (notlarda yok), p = 0.25\'lik geometrik deneyde ilk 4 deneme başarısız olduysa, ilk başarı için <i>ek olarak</i> en az 3 deneme daha gerekmesi olasılığı P(X &gt; 6 | X &gt; 4) nedir?',
      options: ['(0.75)<sup>2</sup> = 9/16', '(0.75)<sup>6</sup>', '(0.75)<sup>3</sup>', '(0.75)<sup>2</sup>(0.25)'],
      answer: 0,
      explain: 'Hafızasızlık: P(X &gt; 4 + 2 | X &gt; 4) = P(X &gt; 2) = P(X ≥ 3) = (1 − p)<sup>2</sup> = 0.75<sup>2</sup> = 9/16. İlk 4 başarısızlık unutulur.',
    },
  ];

  /* ===================================================================== 4.7 */
  PT.content.summaries['4.7'] = `
<h2>4.7 Hipergeometrik ve multinomial dağılımlar</h2>
<p class="note">Ders notu: H7 s.67–83 (tekrar: H8 s.22–38). Formüllerin çoğu görseldir; standart yazımla yazıldı.</p>

<h3>1) Hipergeometrik dağılım — Hypergeometric(n, N, m) (H7 s.67–75)</h3>
<p><b>Ne zaman kullanılır?</b> İçinde toplam <b>N</b> top bulunan bir torbada <b>m</b> beyaz, <b>N − m</b> siyah top vardır. <b>Yerine koymadan (without replacement)</b> rastgele <b>n</b> top seçildiğinde beyaz top sayısı X hipergeometrik dağılır.</p>
<div class="model">Hypergeometric(n, N, m) — Eq. (8.4):
  P(X = i) = [ C(m, i) · C(N − m, n − i) ] / C(N, n)
  Destek: max(0, n − (N − m)) ≤ i ≤ min(n, m)       (C(a,b)=0 kuralıyla i = 0, …, n)

  p = m / N  olmak üzere:
  E[X]   = n · (m / N) = np                          (H7 s.72–73)
  Var(X) = np(1 − p) · [ 1 − (n − 1)/(N − 1) ]
         = np(1 − p) · [ (N − n) / (N − 1) ]         (H7 s.74–75)</div>

<p><b>Hipergeometrik vs Binom (H7 s.70–71):</b></p>
<ul>
  <li><b>İadeli çekim</b> ⇒ denemeler bağımsız ⇒ <b>Binomial(n, p = m/N)</b>. <b>İadesiz çekim</b> ⇒ çekimler bağımlı ⇒ <b>Hypergeometric(n, N, m)</b>.</li>
  <li>İkisinin de beklenen değeri aynıdır: <b>E[X] = np</b>.</li>
  <li>Hipergeometrik varyansı, sonlu kitle düzeltme çarpanı <code>(N − n)/(N − 1)</code> yüzünden (n ≥ 2 iken) binom varyansından <b>küçüktür</b>. (n = 1 iken çarpan 1 olur; tek çekimde iadeli/iadesiz fark etmez!)</li>
  <li><b>Binom yaklaşımı (H7 s.70–71):</b> N ve m, n'ye göre çok büyükse (örneklem kitleye göre küçükse), her çekimde beyaz olasılığı ≈ p = m/N kalır ve Hypergeometric(n, N, m) ≈ Binomial(n, m/N).</li>
</ul>

<p><b>Örnek 1 — Elektronik parti kabulü (H7 s.68–69).</b> 10'luk partiden rastgele 3 parça iadesiz test ediliyor; 3'ü de sağlamsa (0 kusurlu) parti kabul ediliyor. Partilerin %30'unda 4 kusurlu, %70'inde 1 kusurlu var. Reddedilen parti oranı nedir?</p>
<div class="model">P(kabul) = P(kabul | 4 kusurlu)·(3/10) + P(kabul | 1 kusurlu)·(7/10)
         = [ C(4,0)C(6,3) / C(10,3) ]·(3/10) + [ C(1,0)C(9,3) / C(10,3) ]·(7/10)
         = (20/120)(0.3) + (84/120)(0.7) = 0.05 + 0.49 = 54/100 = 0.54
⇒  Reddedilen parti oranı = 1 − 0.54 = 0.46 (%46)</div>

<h3>2) Multinomial dağılım (H7 s.76–81)</h3>
<p><b>Ne zaman kullanılır?</b> Binomun 2 yerine <b>k olası sonuçlu</b> genellemesidir. Her biri bağımsız olan <b>n</b> denemenin her birinde E<sub>1</sub>, …, E<sub>k</sub> sonuçları p<sub>1</sub>, …, p<sub>k</sub> (Σp<sub>j</sub> = 1) olasılıklarla oluşur. X<sub>j</sub> = E<sub>j</sub>'nin görülme sayısı (Σx<sub>j</sub> = n):</p>
<div class="model">Multinomial(n; p<sub>1</sub>, …, p<sub>k</sub>):
  f(x<sub>1</sub>, …, x<sub>k</sub>; p<sub>1</sub>, …, p<sub>k</sub>, n) = [ n! / (x<sub>1</sub>! x<sub>2</sub>! ⋯ x<sub>k</sub>!) ] · p<sub>1</sub><sup>x<sub>1</sub></sup> p<sub>2</sub><sup>x<sub>2</sub></sup> ⋯ p<sub>k</sub><sup>x<sub>k</sub></sup>
  (Σx<sub>j</sub> = n,  Σp<sub>j</sub> = 1)
  (notlarda yok) Marjinal olarak her X<sub>j</sub> ~ Bin(n, p<sub>j</sub>) ⇒ E[X<sub>j</sub>] = np<sub>j</sub>, Var(X<sub>j</sub>) = np<sub>j</sub>(1 − p<sub>j</sub>)</div>

<p><b>Örnek 2 — Havalimanı 3 pist (H7 s.80–81).</b> Gelen bir uçağın pist 1, 2, 3'ü kullanma olasılıkları sırasıyla p<sub>1</sub> = 2/9, p<sub>2</sub> = 1/6, p<sub>3</sub> = 11/18 (toplam = 4/18 + 3/18 + 11/18 = 1). Rastgele gelen 6 uçağın (2, 1, 3) biçiminde dağılma olasılığı:</p>
<div class="model">f(2, 1, 3; 2/9, 1/6, 11/18, 6) = [ 6! / (2! 1! 3!) ] · (2/9)<sup>2</sup> · (1/6)<sup>1</sup> · (11/18)<sup>3</sup>
                               = 60 · (4/81) · (1/6) · (1331/5832) = 13310 / 118098 ≈ 0.1127</div>

<h3>3) Çok değişkenli hipergeometrik — Multivariate Hypergeometric (H7 s.82–83)</h3>
<p><b>Ne zaman kullanılır?</b> Hipergeometrik dağılımın 2 yerine <b>k sınıflı</b> genellemesidir (multinomial'in <b>iadesiz</b> karşılığı). N nesne büyüklükleri a<sub>1</sub>, …, a<sub>k</sub> (Σa<sub>j</sub> = N) olan k sınıfa ayrılmıştır; yerine koymadan n nesne seçildiğinde sınıflardan x<sub>1</sub>, …, x<sub>k</sub> (Σx<sub>j</sub> = n) adet gelme olasılığı:</p>
<div class="model">Multivariate Hypergeometric:
  f(x<sub>1</sub>, …, x<sub>k</sub>; a<sub>1</sub>, …, a<sub>k</sub>, N, n) = [ C(a<sub>1</sub>, x<sub>1</sub>) · C(a<sub>2</sub>, x<sub>2</sub>) ⋯ C(a<sub>k</sub>, x<sub>k</sub>) ] / C(N, n)
  (Σx<sub>j</sub> = n,  Σa<sub>j</sub> = N)</div>

<p><b>Örnek 3 — Kan grupları (H7 s.83).</b> 10 kişilik grupta 3 kişi O, 4 kişi A, 3 kişi B grubunda. İadesiz 5 kişilik örneklemde 1 O, 2 A, 2 B bulunma olasılığı:</p>
<div class="model">f(1, 2, 2; 3, 4, 3, 10, 5) = [ C(3,1) · C(4,2) · C(3,2) ] / C(10,5)
                           = (3 · 6 · 3) / 252 = 54 / 252 = 3 / 14 ≈ 0.2143</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>İadeli vs İadesiz (4'lü matris):</b>
    2 sınıf + iadeli = <b>Binom</b> · 2 sınıf + iadesiz = <b>Hipergeometrik</b> · k sınıf + iadeli/bağımsız = <b>Multinomial</b> · k sınıf + iadesiz = <b>Multivariate Hypergeometric</b>.</li>
  <li><b>Payda kontrolü:</b> Hipergeometrik ve çok değişkenli hipergeometrikte paydaki tüm üst sayılar toplamı N, tüm alt sayılar toplamı n olmalıdır!</li>
  <li><b>Kabul vs Red:</b> Parti örneğinde (H7 s.68–69) 0.54 <i>kabul</i> olasılığıdır; soru <b>reddedilen</b> oranı sorduğu için 1 − 0.54 = 0.46 cevap olur.</li>
  <li><b>Multinomial katsayısını unutma:</b> p<sub>1</sub><sup>x<sub>1</sub></sup>⋯p<sub>k</sub><sup>x<sub>k</sub></sup> tek bir dizilişin olasılığıdır; n!/(x<sub>1</sub>!⋯x<sub>k</sub>!) ile çarpılmalıdır.</li>
  <li><b>Hipergeometrik varyans düzeltme çarpanı:</b> Payda N değil <b>N − 1</b>'dir: (N − n)/(N − 1) = 1 − (n − 1)/(N − 1).</li>
</ul></div>
`;

  PT.content.concepts['4.7'] = [
    {
      q: 'N = 20 topluk (m = 8 beyaz, 12 siyah) bir torbadan <i>yerine koymadan</i> n = 5 top seçiliyor. Beyaz sayısı X\'in dağılımı ve E[X]\'i nedir?',
      options: [
        'Hypergeometric(5, 20, 8), E[X] = 5 · (8/20) = 2',
        'Binomial(5, 8/20), E[X] = 2',
        'Hypergeometric(5, 20, 8), E[X] = 8/5 = 1.6',
        'Multinomial(5; 8/20, 12/20), E[X] = 2',
      ],
      answer: 0,
      explain: 'Yerine koymadan çekim ⇒ Hypergeometric(n=5, N=20, m=8). Beklenen değer E[X] = nm/N = 5×8/20 = 2 (H7 s.67, 73).',
    },
    {
      q: 'Aynı n ve p = m/N değerleri için (n ≥ 2) Hypergeometric(n, N, m) ile Binomial(n, p) dağılımlarının ortalama ve varyansları nasıl karşılaştırılır?',
      options: [
        'Ortalamaları eşittir (np); hipergeometrik varyansı (N − n)/(N − 1) çarpanı kadar küçüktür',
        'Hem ortalamaları hem varyansları eşittir',
        'Hipergeometrik varyansı binom varyansından büyüktür',
        'Hipergeometrik ortalaması np(N − n)/(N − 1)\'dir',
      ],
      answer: 0,
      explain: 'E[X] = np ikisinde de aynıdır; Var<sub>HG</sub> = np(1 − p)(N − n)/(N − 1) &lt; np(1 − p) (n ≥ 2, N &gt; 1) (H7 s.73–75). İadesiz çekim kitleyi tükettiği için oynaklık azalır.',
    },
    {
      q: 'Hipergeometrik dağılım hangi koşulda Binomial(n, p = m/N) ile iyi yakınsanır?',
      options: [
        'N ve m, örneklem büyüklüğü n\'ye göre çok büyükken',
        'n, N\'ye çok yakınken (n ≈ N)',
        'p = m/N çok küçük ama N de küçükken',
        'Hiçbir zaman yakınsanamaz',
      ],
      answer: 0,
      explain: 'Kitle N (ve m), çekilen n\'ye göre büyükse çekimler arası bileşim neredeyse değişmez ve hipergeometrik Bin(n, m/N)\'ye yaklaşır (H7 s.70–71). n = N iken Var<sub>HG</sub> = 0 olur!',
    },
    {
      q: 'Elektronik parti kontrolü örneğinde (H7 s.68–69; N = 10, n = 3, %30\'unda 4 kusurlu, %70\'inde 1 kusurlu; 0 kusurlu çıkarsa kabul) reddedilen parti oranı kaçtır?',
      options: ['0.46 (%46)', '0.54 (%54)', '0.30 (%30)', '0.167'],
      answer: 0,
      explain: 'P(kabul) = [C(6,3)/C(10,3)](0.3) + [C(9,3)/C(10,3)](0.7) = (20/120)(0.3) + (84/120)(0.7) = 0.05 + 0.49 = 0.54 ⇒ P(red) = 1 − 0.54 = 0.46 (H7 s.69).',
    },
    {
      q: 'Multinomial dağılımı hipergeometrikten ayıran iki temel özellik nedir?',
      options: [
        'k ≥ 2 sonuç kategorisi vardır ve denemeler bağımsızdır (sabit olasılıklarla / iadeli)',
        'Yalnızca 2 sonuç kategorisi vardır ve çekim iadesizdir',
        'Deneme sayısı rastgeledir',
        'Olasılıklar toplamı Σ p<sub>j</sub> &gt; 1 olabilir',
      ],
      answer: 0,
      explain: 'Multinomial: n bağımsız deneme, k kategori, sabit p<sub>1</sub>,…,p<sub>k</sub> (Σp<sub>j</sub> = 1) (H7 s.76–79). İadesiz k-kategorili model Multivariate Hypergeometric\'tir.',
    },
    {
      q: 'Havalimanı pist örneğinde (H7 s.80–81; p<sub>1</sub> = 2/9, p<sub>2</sub> = 1/6, p<sub>3</sub> = 11/18) 6 uçağın (2, 1, 3) dağılma olasılığındaki multinomial katsayısı 6!/(2!1!3!) kaçtır?',
      options: ['60', '120', '30', '20'],
      answer: 0,
      explain: '6!/(2!1!3!) = 720 / (2 · 1 · 6) = 60. Bu 60 farklı dizilişin her biri (2/9)²(1/6)(11/18)³ olasılıklıdır ⇒ toplam ≈ 0.1127 (H7 s.81).',
    },
    {
      q: 'Kan grubu örneğinde (H7 s.83; 3 O, 4 A, 3 B — toplam 10 kişi) iadesiz seçilen 5 kişide 1 O, 2 A, 2 B bulunma olasılığı kaçtır?',
      options: ['3/14 ≈ 0.2143', '1/14', '9/14', '30 · (0.3)(0.4)<sup>2</sup>(0.3)<sup>2</sup>'],
      answer: 0,
      explain: 'Multivariate Hypergeometric: C(3,1)C(4,2)C(3,2)/C(10,5) = (3·6·3)/252 = 54/252 = 3/14 (H7 s.83). D şıkkı iadeli (multinomial) formülüdür.',
    },
    {
      q: '10 kişiden (3 O, 4 A, 3 B) iadesiz n = 5 kişi seçilirken Multivariate Hypergeometric yerine Multinomial kullanılırsa ne hata yapılmış olur?',
      options: [
        'İadesiz seçimi iadeli (bağımsız) gibi modellemiş olur; aynı kişi birden fazla kez seçilebilir gibi hesaplar',
        'Kategorilerin sırası dikkate alınmamış olur',
        'Toplam olasılıklar 1\'i aşar',
        'Hiçbir hata yoktur, iki formül her zaman aynı sonucu verir',
      ],
      answer: 0,
      explain: 'N = 10 küçük bir kitle ve n = 5 yarısı olduğu için iadesiz çekim bağımlıdır. Multinomial: 30·(0.3)(0.4)²(0.3)² = 0.1296 verirken doğru cevap 3/14 ≈ 0.2143\'tür.',
    },
    {
      q: 'Bir hipergeometrik deneyde N = 10, m = 4 ve n = 10 (tüm toplar seçiliyor) ise X\'in varyansı kaç olur?',
      options: ['0', '10 · (0.4)(0.6) = 2.4', '4', '0.24'],
      answer: 0,
      explain: 'n = N = 10 ise tüm toplar seçilmiştir, X kesinlikle 4 olur (rassallık kalmaz) ve düzeltme çarpanı (N − n)/(N − 1) = 0/9 = 0 ⇒ Var(X) = 0 (H7 s.75).',
    },
  ];

  /* ===================================================================== 4.8 */
  PT.content.summaries['4.8'] = `
<h2>4.8 Toplamların beklenen değeri (Expected Value of Sums of RVs)</h2>
<p class="note">Ders notu: H8 s.39–53. Formüllerin çoğu görseldir; standart yazımla yazıldı.</p>

<h3>Temel teoremler (H8 s.43–47)</h3>
<p>Sonlu ya da sayılabilir örnek uzay S üzerinde her s ∈ S sonucunun olasılığı p(s) = P({s}) olsun:</p>
<div class="model">Proposition 9.1 (H8 s.43–44):
  E[X] = Σ<sub>s∈S</sub> X(s) · p(s)          (örnek uzay sonuçları üzerinden ağırlıklı ortalama)

Corollary 9.2 — Beklenen değerin doğrusallığı (H8 s.46–47):
  E[ X<sub>1</sub> + X<sub>2</sub> + ⋯ + X<sub>n</sub> ] = E[X<sub>1</sub>] + E[X<sub>2</sub>] + ⋯ + E[X<sub>n</sub>]</div>
<div class="tip"><b>En güçlü özellik:</b> Corollary 9.2 için X<sub>1</sub>, …, X<sub>n</sub> rastgele değişkenlerinin <b>bağımsız olması GEREKMEZ!</b> İstedikleri kadar bağımlı olsunlar, toplamın beklenen değeri her zaman beklenen değerlerin toplamına eşittir. (Genel sürekli durumlar için de geçerlidir, H8 s.39.)</div>

<h3>Gösterge değişkenleri (Indicator RVs) yöntemi</h3>
<p>Birçok karmaşık "beklenen sayı" probleminde X'in PMF'ini bulmak çok zordur; ama X'i 0–1 değerli <b>gösterge (indicator)</b> değişkenlerinin toplamı olarak yazarsak çözüm tek satıra iner:</p>
<div class="model">I<sub>i</sub> = 1 (i. olay gerçekleşirse),  0 (gerçekleşmezse)
⇒  E[I<sub>i</sub>] = 1 · P(I<sub>i</sub> = 1) + 0 · P(I<sub>i</sub> = 0) = P(I<sub>i</sub> = 1)
⇒  X = Σ<sub>i</sub> I<sub>i</sub>  ⇒  E[X] = Σ<sub>i</sub> P(I<sub>i</sub> = 1)</div>

<h3>Çözümlü örnekler</h3>
<p><b>1) 5 yazı-tura parçalanması (H8 s.41) ve 2 yazı-tura (H8 s.45).</b> 5 atışta X = ilk 3 atıştaki tura, Y = son 2 atıştaki tura ise Z = X + Y toplam tura sayısıdır; ör. s = (h,t,h,t,h) için Z(s) = 2 + 1 = 3. İki atışta (H8 s.45) Proposition 9.1 ile: E[X] = 2p<sup>2</sup> + 1·p(1−p) + 1·(1−p)p + 0·(1−p)<sup>2</sup> = 2p.</p>

<p><b>2) n adil zarın toplamı (H8 s.48).</b> X<sub>i</sub> = i. zarın üst yüzü ⇒ E[X<sub>i</sub>] = (1+2+3+4+5+6)/6 = 21/6 = 7/2 = 3.5:</p>
<div class="model">E[X] = E[ Σ<sub>i=1..n</sub> X<sub>i</sub> ] = Σ<sub>i=1..n</sub> E[X<sub>i</sub>] = 3.5n</div>

<p><b>3) Üç otoyolda günlük kazalar (H8 s.49–50).</b> Üç otoyoldaki günlük kaza sayıları sırasıyla Poisson(0.3), Poisson(0.5), Poisson(0.7). Bugünkü toplam beklenen kaza sayısı:</p>
<div class="model">E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = E[X<sub>1</sub>] + E[X<sub>2</sub>] + E[X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = 1.5</div>

<p><b>4) Kutulara top — gösterge değişkenleri (H8 s.51–53).</b> 10 top 5 kutuya atılıyor; her top diğerlerinden bağımsız olarak i. kutuya p<sub>i</sub> olasılıkla giriyor (Σ<sub>i=1..5</sub> p<sub>i</sub> = 1). Herhangi bir i kutusuna giren top sayısı ~ Bin(10, p<sub>i</sub>)'dir.</p>
<div class="model">(a) Boş kutuların beklenen sayısı:
    X<sub>i</sub> = 1 (kutu i boşsa), 0 (değilse).  P(X<sub>i</sub> = 1) = (1 − p<sub>i</sub>)<sup>10</sup>
    E[ Σ<sub>i=1..5</sub> X<sub>i</sub> ] = Σ<sub>i=1..5</sub> E[X<sub>i</sub>] = Σ<sub>i=1..5</sub> (1 − p<sub>i</sub>)<sup>10</sup>

(b) Tam 1 top içeren kutuların beklenen sayısı:
    Y<sub>i</sub> = 1 (kutu i'de tam 1 top varsa), 0 (değilse).  P(Y<sub>i</sub> = 1) = C(10, 1) p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup> = 10 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup>
    E[ Σ<sub>i=1..5</sub> Y<sub>i</sub> ] = Σ<sub>i=1..5</sub> E[Y<sub>i</sub>] = Σ<sub>i=1..5</sub> 10 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup></div>
<p><i>(notlarda yok) Eşit olasılık kontrolü (p<sub>i</sub> = 1/5):</i> Boş kutu ortalaması 5(0.8)<sup>10</sup> ≈ 0.5369; tam 1 toplu kutu ortalaması 5·10·(0.2)(0.8)<sup>9</sup> = 10(0.8)<sup>9</sup> ≈ 1.3422. Dikkat: X<sub>1</sub>, …, X<sub>5</sub> <b>bağımlıdır</b> (hepsi birden 1 olamaz!), ama yine de E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] tam doğrudur.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Bağımsızlık gerekmez — ama VARYANS için gerekir!</b> <code>E[X + Y] = E[X] + E[Y]</code> her zaman doğrudur. Ancak <code>Var(X + Y) = Var(X) + Var(Y)</code> <i>(notlarda yok)</i> yalnızca X ve Y bağımsızsa (veya kovaryansı 0'sa) doğrudur! Kutulara top örneğindeki X<sub>i</sub>'ler bağımlıdır, varyanslarını direkt toplayamazsın.</li>
  <li><b>Beklenen değer ≠ çarpım:</b> E[X · Y] genellikle E[X] · E[Y]'ye eşit <b>değildir</b> (yalnızca bağımsızlıkta eşittir).</li>
  <li><b>Gösterge değişkenini doğru tanımla:</b> "Boş kutu sayısı" soruluyorsa indisi <i>toplar</i> üzerinden değil <b>kutular</b> (i = 1..5) üzerinden kur; her kutu için tekil olasılığı bulup topla.</li>
  <li><b>Kutu içindeki top sayısı binomdur:</b> n top, kutu i olasılığı p<sub>i</sub> ise kutu i'deki top sayısı Bin(n, p<sub>i</sub>)'dir; "tam k top" olasılığı C(n, k) p<sub>i</sub><sup>k</sup> (1 − p<sub>i</sub>)<sup>n−k</sup> olur.</li>
  <li><b>"Eşit olasılıklı" ise toplam simetriktir:</b> p<sub>i</sub> = 1/m iken Σ<sub>i=1..m</sub> aynı terim = m × (tek kutu olasılığı).</li>
</ul></div>
`;

  PT.content.concepts['4.8'] = [
    {
      q: 'Corollary 9.2 (E[X<sub>1</sub> + ⋯ + X<sub>n</sub>] = E[X<sub>1</sub>] + ⋯ + E[X<sub>n</sub>]) ne zaman geçerlidir?',
      options: [
        'Her zaman (beklenen değerler sonluysa; X<sub>i</sub>\'lerin bağımsız olması gerekmez)',
        'Yalnızca X<sub>1</sub>, …, X<sub>n</sub> birbirinden bağımsızsa',
        'Yalnızca X<sub>i</sub>\'ler aynı dağılıma sahipse',
        'Yalnızca X<sub>i</sub>\'ler negatif olmayan tam sayılar alıyorsa',
      ],
      answer: 0,
      explain: 'Beklenen değerin doğrusallığı bağımsızlık gerektirmez! H8 s.46–47\'deki ispat yalnızca E[X] = Σ X(s)p(s) tanımını kullanır.',
    },
    {
      q: '10 top 5 kutuya bağımsız olarak (kutu i olasılığı p<sub>i</sub>) atılıyor. Kutu i\'nin boş olup olmadığını gösteren X<sub>1</sub>, …, X<sub>5</sub> göstergeleri hakkında hangisi doğrudur?',
      options: [
        'X<sub>i</sub>\'ler bağımlıdır, ancak E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] yine de tam doğrudur',
        'X<sub>i</sub>\'ler bağımsızdır, bu yüzden E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] yazılabilir',
        'X<sub>i</sub>\'ler bağımlı olduğundan E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] yalnızca yaklaşım verir',
        'Var(Σ X<sub>i</sub>) = Σ Var(X<sub>i</sub>) formülü de bağımlılığa rağmen doğrudur',
      ],
      answer: 0,
      explain: 'Beş kutunun hepsi aynı anda boş olamaz (P(X<sub>1</sub>=…=X<sub>5</sub>=1) = 0 ≠ Π P(X<sub>i</sub>=1)), yani X<sub>i</sub>\'ler bağımlıdır; fakat Corollary 9.2 bağımsızlık istemez (H8 s.51–52).',
    },
    {
      q: '10 top 5 kutuya (kutu i olasılığı p<sub>i</sub>) bağımsız atıldığında boş kutuların beklenen sayısı nedir?',
      options: [
        'Σ<sub>i=1..5</sub> (1 − p<sub>i</sub>)<sup>10</sup>',
        'Σ<sub>i=1..5</sub> p<sub>i</sub><sup>10</sup>',
        '5 · (1 − p<sub>1</sub>)<sup>10</sup>',
        '(1 − Σ<sub>i=1..5</sub> p<sub>i</sub>)<sup>10</sup>',
      ],
      answer: 0,
      explain: 'Kutu i\'nin boş kalması 10 topun hiçbirinin kutu i\'ye girmemesidir: P(X<sub>i</sub> = 1) = (1 − p<sub>i</sub>)<sup>10</sup>. Toplam: Σ<sub>i=1..5</sub> (1 − p<sub>i</sub>)<sup>10</sup> (H8 s.52).',
    },
    {
      q: 'Aynı problemde (10 top, 5 kutu, olasılıklar p<sub>i</sub>) tam 1 top içeren kutuların beklenen sayısı nedir?',
      options: [
        'Σ<sub>i=1..5</sub> 10 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup>',
        'Σ<sub>i=1..5</sub> p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup>',
        'Σ<sub>i=1..5</sub> 5 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>4</sup>',
        '10 · Σ<sub>i=1..5</sub> p<sub>i</sub> = 10',
      ],
      answer: 0,
      explain: 'Kutu i\'deki top sayısı Bin(10, p<sub>i</sub>) olduğundan P(Y<sub>i</sub> = 1) = C(10, 1) p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup> = 10 p<sub>i</sub>(1 − p<sub>i</sub>)<sup>9</sup> (H8 s.53). B şıkkında hangi topun gireceğinin C(10,1) = 10 seçimi unutulmuş.',
    },
    {
      q: 'Üç otoyoldaki günlük kaza sayıları Poisson(0.3), Poisson(0.5) ve Poisson(0.7) ise bugünkü toplam beklenen kaza sayısı kaçtır?',
      options: ['1.5', '0.5', '0.105', 'Bağımsız oldukları verilmediği için bulunamaz'],
      answer: 0,
      explain: 'E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = 1.5 (H8 s.49–50). Bağımsızlık bilgisine ihtiyaç yoktur!',
    },
    {
      q: 'n adet adil zar atıldığında üst yüzlerin toplamının beklenen değeri nedir?',
      options: ['3.5n', '3n', '6n', '3.5'],
      answer: 0,
      explain: 'Her zar için E[X<sub>i</sub>] = (1+2+3+4+5+6)/6 = 7/2 = 3.5 ⇒ E[Σ<sub>i=1..n</sub> X<sub>i</sub>] = 3.5n (H8 s.48).',
    },
    {
      q: 'I, bir A olayının gösterge değişkeni (A olursa 1, olmazsa 0) ise E[I] neye eşittir?',
      options: ['P(A)', '1 − P(A)', 'P(A)(1 − P(A))', '1/P(A)'],
      answer: 0,
      explain: 'E[I] = 1·P(A) + 0·P(A<sup>c</sup>) = P(A). Bu sayede bir sayma değişkeninin beklenen değeri kolayca olay olasılıkları toplamına dönüşür (H8 s.52).',
    },
    {
      q: '10 top 5 kutuya <i>eşit olasılıkla</i> (p<sub>i</sub> = 1/5) atıldığında beklenen boş kutu sayısı hangisine eşittir?',
      options: ['5 · (4/5)<sup>10</sup> ≈ 0.537', '(4/5)<sup>10</sup> ≈ 0.107', '5 · (1/5)<sup>10</sup>', '10 · (4/5)<sup>5</sup>'],
      answer: 0,
      explain: 'Her kutunun boş kalma olasılığı (1 − 1/5)<sup>10</sup> = 0.8<sup>10</sup>; 5 kutu toplandığında 5 × 0.8<sup>10</sup> ≈ 0.5369 (H8 s.52 formülünün p<sub>i</sub>=1/5 özel durumu).',
    },
    {
      q: 'Proposition 9.1 (E[X] = Σ<sub>s∈S</sub> X(s)p(s)) ne anlatır?',
      options: [
        'X\'in beklenen değeri, X\'in aldığı değerler üzerinden değil doğrudan örnek uzaydaki tüm s sonuçları üzerinden ağırlıklı ortalama alınarak da hesaplanabilir',
        'Örnek uzaydaki her sonuç eşit olasılıklı olmak zorundadır',
        'X\'in varyansı Σ X(s)<sup>2</sup>p(s)\'ye eşittir',
        'Yalnızca sürekli rastgele değişkenler için geçerlidir',
      ],
      answer: 0,
      explain: 'Aynı x<sub>i</sub> değerini veren s\'ler toplanarak Σ x<sub>i</sub> P(X=x<sub>i</sub>) = Σ<sub>s∈S</sub> X(s)p(s) elde edilir; bu da E[X+Y] = E[X]+E[Y] ispatının temelidir (H8 s.43–47).',
    },
  ];

  /* ===================================================================== CHEATSHEET */
  PT.content.cheatsheet += `
    <h2>Bölüm 4b · Özel Kesikli Dağılımlar ve Toplamların Beklenen Değeri</h2>
    <table>
      <tr>
        <th>Dağılım</th>
        <th>Ne zaman kullanılır? (Hikâye)</th>
        <th>PMF ve destek</th>
        <th>E[X]</th>
        <th>Var(X)</th>
      </tr>
      <tr>
        <td><b>Bernoulli(p)</b><br><small>H6 s.73</small></td>
        <td>Tek başarı/başarısızlık denemesi</td>
        <td><code>p<sup>x</sup>(1−p)<sup>1−x</sup></code>, x ∈ {0, 1}</td>
        <td><code>p</code></td>
        <td><code>p(1−p)</code></td>
      </tr>
      <tr>
        <td><b>Binomial(n, p)</b><br><small>H6 s.74–90</small></td>
        <td>n bağımsız denemede başarı sayısı (iadeli / sabit p)</td>
        <td><code>C(n, i) p<sup>i</sup>(1−p)<sup>n−i</sup></code>, i = 0,…,n<br><small>Mod: ⌊(n+1)p⌋</small></td>
        <td><code>np</code></td>
        <td><code>np(1−p)</code></td>
      </tr>
      <tr>
        <td><b>Poisson(λ)</b><br><small>H7 s.47–66</small></td>
        <td>Nadir olay sayısı (Binom yaklaşımı λ=np) veya hız λ süreçte t sürede olay (λt)</td>
        <td><code>e<sup>−λ</sup> λ<sup>i</sup> / i!</code>, i = 0, 1, 2,…<br><small>Süreçte λ → λt</small></td>
        <td><code>λ</code></td>
        <td><code>λ</code></td>
      </tr>
      <tr>
        <td><b>Geometric(p)</b><br><small>H6 s.91–98</small></td>
        <td>İlk başarıya kadar gereken <b>toplam deneme</b> sayısı</td>
        <td><code>(1−p)<sup>n−1</sup> p</code>, n = 1, 2,…<br><small>P(X≥k) = (1−p)<sup>k−1</sup></small></td>
        <td><code>1/p</code></td>
        <td><code>(1−p)/p<sup>2</sup></code></td>
      </tr>
      <tr>
        <td><b>Negative Binomial(r, p)</b><br><small>H6 s.99–106</small></td>
        <td>r. başarıya kadar gereken <b>toplam deneme</b> sayısı (r=1 ⇒ Geom)</td>
        <td><code>C(n−1, r−1) p<sup>r</sup>(1−p)<sup>n−r</sup></code>, n = r, r+1,…</td>
        <td><code>r/p</code></td>
        <td><code>r(1−p)/p<sup>2</sup></code></td>
      </tr>
      <tr>
        <td><b>Hypergeometric(n, N, m)</b><br><small>H7 s.67–75</small></td>
        <td>N toptan (m beyaz) <b>iadesiz</b> n çekimde beyaz sayısı</td>
        <td><code>C(m,i)C(N−m,n−i) / C(N,n)</code><br><small>p = m/N</small></td>
        <td><code>nm/N = np</code></td>
        <td><code>np(1−p)·(N−n)/(N−1)</code></td>
      </tr>
      <tr>
        <td><b>Multinomial(n; p<sub>1</sub>,…,p<sub>k</sub>)</b><br><small>H7 s.76–81</small></td>
        <td>k kategorili n <b>bağımsız</b> denemede sayımlar (Σx<sub>j</sub>=n, Σp<sub>j</sub>=1)</td>
        <td><code>[n!/(x<sub>1</sub>!⋯x<sub>k</sub>!)] p<sub>1</sub><sup>x<sub>1</sub></sup>⋯p<sub>k</sub><sup>x<sub>k</sub></sup></code></td>
        <td><code>E[X<sub>j</sub>]=np<sub>j</sub></code><br><small>(notlarda yok)</small></td>
        <td><code>np<sub>j</sub>(1−p<sub>j</sub>)</code><br><small>(notlarda yok)</small></td>
      </tr>
      <tr>
        <td><b>Multivariate Hypergeom.</b><br><small>H7 s.82–83</small></td>
        <td>N nesneden (a<sub>1</sub>,…,a<sub>k</sub> sınıf) <b>iadesiz</b> n seçimde sayımlar</td>
        <td><code>[C(a<sub>1</sub>,x<sub>1</sub>)⋯C(a<sub>k</sub>,x<sub>k</sub>)] / C(N,n)</code></td>
        <td><code>E[X<sub>j</sub>]=na<sub>j</sub>/N</code><br><small>(notlarda yok)</small></td>
        <td>—</td>
      </tr>
    </table>
    <div class="model">Yaklaşımlar &amp; Özyinelemeler:
  Bin(n, p) ≈ Poisson(λ = np)      [n büyük, p küçük, np orta]
  HG(n, N, m) ≈ Bin(n, p = m/N)    [N ve m, n'ye göre büyük]
  Binom özyineleme:   P(X=k+1) = [p/(1−p)] · [(n−k)/(k+1)] · P(X=k)
  Poisson özyineleme: P(X=i+1) = [λ/(i+1)] · P(X=i)

Toplamların Beklenen Değeri (H8 s.39–53):
  E[X<sub>1</sub> + ⋯ + X<sub>n</sub>] = E[X<sub>1</sub>] + ⋯ + E[X<sub>n</sub>]      (BAĞIMSIZLIK GEREKMEZ!)
  Gösterge (indicator): I<sub>i</sub> ∈ {0, 1}  ⇒  E[I<sub>i</sub>] = P(I<sub>i</sub> = 1)  ⇒  E[Σ I<sub>i</sub>] = Σ P(I<sub>i</sub> = 1)</div>
  `;
})();
