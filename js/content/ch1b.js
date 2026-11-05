/* Bölüm 1b · Multinomial katsayılar (1.5), Denklemlerin tamsayı çözümleri (1.6), Karma sayma örnekleri (1.7)
   Klasik script (ES module yok). window.PT.content'e ekler.
   Kaynak: Week1 PDF s.77–106, Week2 PDF s.1–14 ve s.24–41.
   Notlardaki formüllerin çoğu görsel (Ross); burada standart yazımla yeniden yazıldı ve işaretlendi.
   Notlarda yalnızca SORUSU olan (çözümü olmayan) örnekler: alt küme özdeşliği (H2 s.34), Σ(−1)^i C(n,i)=0 (H2 s.35),
   10 evli çift (H2 s.41; s.42 Chapter 2 kapağıdır). Bunların çözümleri bu dosyada türetilmiş ve "(notlarda yok)" etiketlidir.
   Tüm sayılar node ile (kapalı formül + brute-force) doğrulanmıştır. */
(function () {
  const PT = window.PT;

  /* ===================================================================================================
     1.5 Multinomial katsayılar
     =================================================================================================== */
  PT.content.summaries['1.5'] = `
<h2>1.5 Multinomial katsayılar</h2>
<p class="note">Ders notu: H1 s.77–87; H2 s.1–4. Formüller notlarda görsel; standart (Ross) yazımla yazıldı.</p>

<h3>Problem ve çözüm fikri</h3>
<p>n tane <b>ayırt edilebilir (distinct)</b> nesne, boyutları n<sub>1</sub>, n<sub>2</sub>, …, n<sub>r</sub> olan (n<sub>1</sub> + … + n<sub>r</sub> = n) r tane <b>ayırt edilebilir</b> gruba bölünecek. Kaç farklı bölünme vardır? Gruplar sırayla doldurulur ve <b>generalized basic counting principle</b> uygulanır: birinci grup için C(n, n<sub>1</sub>) seçim, her biri için ikinci grup C(n − n<sub>1</sub>, n<sub>2</sub>) seçim, … Çarpım teleskopik biçimde sadeleşir:</p>
<div class="model">C(n, n<sub>1</sub>) · C(n − n<sub>1</sub>, n<sub>2</sub>) · … · C(n − n<sub>1</sub> − … − n<sub>r−1</sub>, n<sub>r</sub>)
   = n! / (n<sub>1</sub>! n<sub>2</sub>! … n<sub>r</sub>!)

Multinomial katsayı:  (n; n<sub>1</sub>, n<sub>2</sub>, …, n<sub>r</sub>) = n! / (n<sub>1</sub>! n<sub>2</sub>! … n<sub>r</sub>!),   n<sub>1</sub> + … + n<sub>r</sub> = n</div>
<p>Yani (n; n<sub>1</sub>,…,n<sub>r</sub>), n ayırt edilebilir nesnenin boyutları n<sub>1</sub>,…,n<sub>r</sub> olan r ayırt edilebilir gruba bölünme sayısıdır. r = 2 için C(n, k) = (n; k, n − k) elde edilir.</p>

<h3>Multinomial theorem</h3>
<div class="model">(x<sub>1</sub> + x<sub>2</sub> + … + x<sub>r</sub>)<sup>n</sup> = Σ (n; n<sub>1</sub>,…,n<sub>r</sub>) · x<sub>1</sub><sup>n<sub>1</sub></sup> x<sub>2</sub><sup>n<sub>2</sub></sup> … x<sub>r</sub><sup>n<sub>r</sub></sup></div>
<p>Toplam, n<sub>1</sub> + … + n<sub>r</sub> = n koşulunu sağlayan <b>tüm negatif olmayan tamsayı vektörleri</b> (n<sub>1</sub>,…,n<sub>r</sub>) üzerindendir. Örnek (notlarda yok): (x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup> açılımında x<sub>1</sub><sup>2</sup>x<sub>2</sub>x<sub>3</sub> teriminin katsayısı 4!/(2! 1! 1!) = 12; tüm katsayıların toplamı (x<sub>i</sub> = 1) 3<sup>4</sup> = 81.</p>

<h3>Notlardaki çözümlü örnekler</h3>
<table>
  <tr><th>Örnek</th><th>Kurulum</th><th>Sonuç</th></tr>
  <tr><td>7 lisansüstü öğrenci, 1 üç kişilik + 2 iki kişilik otel odası (H1 s.80)</td><td>7!/(3! 2! 2!) = 5040/24</td><td><b>210</b></td></tr>
  <tr><td>Polis: 10 memur → 5 sokak, 2 istasyonda tam gün, 3 yedek (H1 s.81)</td><td>10!/(5! 2! 3!) = 3628800/1440</td><td><b>2520</b></td></tr>
  <tr><td>10 çocuk, A takımı ve B takımı (5'er, farklı ligler) (H1 s.82–83 a)</td><td>10!/(5! 5!)</td><td><b>252</b></td></tr>
  <tr><td>10 çocuk, basketbol için iki takım (etiket yok) (b)</td><td>(10!/(5! 5!)) / 2!</td><td><b>126</b></td></tr>
</table>
<p><b>Neden 2! ile bölünür?</b> (b)'de "A" ve "B" etiketi yok; {1,2,3,4,5} | {6,7,8,9,10} bölünmesi ile onun tersi aynı bölünmedir. (a)'daki sayım her bölünmeyi 2! kez saymıştır, o yüzden 252/2! = 126.</p>

<h3>Knockout turnuvası (n = 2<sup>m</sup> oyuncu), n = 8 (H1 s.84–87; H2 s.1–4)</h3>
<ul>
  <li><b>(a) İlk tur:</b> 8 oyuncuyu (sırasız) 4 eşleşmeye bölme: 8!/(2<sup>4</sup> · 4!) = <b>105</b> eşleştirme. Her maçın 2 olası kazananı var → <b>105 · 2<sup>4</sup> = 8!/4! = 1680</b> olası "1. tur sonucu". (Notlardaki ikinci yol: 4 kazananı seç C(8,4), 4 kazananı 4 kaybedenle eşle 4! → 4!·C(8,4) = 8!/4! = 1680.)</li>
  <li><b>(b) Tüm turnuva:</b> 1. tur 8!/4!, 2. tur 4!/2!, 3. tur (final) 2!/1!. Çarpım: (8!/4!)(4!/2!)(2!/1!) = <b>8! = 40 320</b>. Genel olarak n = 2<sup>m</sup> oyunculu turnuvanın n! olası sonucu vardır.</li>
</ul>
<div class="box"><b>Dikkat:</b> notlarda 105 yalnızca <i>eşleştirme</i> sayısıdır; "ilk turun sonucu" kazananları da içerdiği için cevap 1680'dir (H1 s.85).</div>

<h3>Etiketli ve etiketsiz gruplar</h3>
<p>Formül, grupları <b>ayırt edilebilir</b> sayar (oda, görev, A/B takımı). Aynı boyutta k tane grup <b>etiketsizse</b> sonuç k! ile bölünür. Boyutlar farklıysa gruplar boyutlarıyla zaten ayırt edilir, ek bölme gerekmez. Örnek (notlarda yok): 6 kişiyi 2'şer kişilik 3 etiketli gruba bölme 6!/(2!2!2!) = 90; etiketsiz 90/3! = 15.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li>Σ n<sub>i</sub> = n olmalı; yoksa multinomial katsayı tanımsızdır.</li>
  <li>C(n, n<sub>1</sub>)·C(n, n<sub>2</sub>)·… yazmak yanlıştır: her adımda havuz küçülür (n − n<sub>1</sub>, …).</li>
  <li>Gruplar etiketliyse bölme yok; aynı boyutlu etiketsiz gruplarda (basketbol takımları gibi) k! ile böl.</li>
  <li>105 (eşleştirme) ile 1680 (kazananlarla 1. tur sonucu) ve 8! (tüm turnuva) karıştırılmasın.</li>
  <li>Toplamlar değil çarpım: bölünme sayısı C(·,·)'ların <i>toplamı</i> değil <i>çarpımıdır</i>.</li>
</ul></div>
`;

  PT.content.concepts['1.5'] = [
    {
      q: '7 lisansüstü öğrenci bir konferansta 1 üç kişilik ve 2 iki kişilik otel odasına (odalar ayırt edilebilir sayılıyor) kaç farklı şekilde yerleştirilebilir?',
      options: ['210', '105', '420', '5040'],
      answer: 0,
      explain: 'Multinomial katsayı: 7!/(3! 2! 2!) = 5040/24 = 210 (H1 s.80). 5040 sıra sayısıdır; gruplar içindeki sıra önemsiz olduğundan 3!·2!·2! = 24 ile bölünür.',
      hint: 'Önce üçlü odaya C(7,3), sonra kalan 4 kişiden ilk ikiliye C(4,2).'
    },
    {
      q: 'Bir şehir polisi 10 memurdan oluşuyor: 5 memur sokakta devriye, 2 memur istasyonda tam gün, 3 memur istasyonda yedek. 10 memurun 3 gruba kaç farklı bölünmesi vardır?',
      options: ['2520', '417', '1,360,800', '1260'],
      answer: 0,
      explain: '10!/(5! 2! 3!) = 3628800/1440 = 2520 (H1 s.81). 417 = C(10,5)+C(10,2)+C(10,3) toplama hatasıdır; 1,360,800 = C(10,5)C(10,2)C(10,3) havuzu küçültmeyi unutur.'
    },
    {
      q: 'n = 9 için aşağıdaki (n; n<sub>1</sub>, n<sub>2</sub>, n<sub>3</sub>) gösterimlerinden hangileri <b>tanımlı</b> bir multinomial katsayıdır? (Birden fazla doğru olabilir.)',
      options: ['(9; 3, 3, 3)', '(9; 4, 3, 2)', '(9; 5, 4, 1)', '(9; 4, 4, 2)'],
      answer: [0, 1],
      explain: 'Tanım gereği n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub> = n olmalı (H1 s.78). 3+3+3 = 9 ve 4+3+2 = 9 geçerli; 5+4+1 = 10 ve 4+4+2 = 10 ise 9\'a eşit değil. Değerleri 1680 ve 1260.'
    },
    {
      q: '10 çocuk 5\'er kişilik A takımı ve B takımına bölünüyor (A bir ligde, B başka ligde oynuyor) → 252 bölünme. Basketbol için etiketsiz iki takıma bölünürlerse cevap 126 olur. Bunun nedeni nedir?',
      options: [
        'İki takımın yer değiştirmesi aynı bölünme olduğundan 252 sayımı her bölünmeyi 2! kez saymıştır, 2! ile bölünür',
        'Basketbolda 5 oyuncunun kendi içindeki sırası önemli olduğu için',
        'Etiketsiz durumda 10!/(5! 5!) formülü geçerli değildir, yerine C(10,5)/5 kullanılır',
        'Takımlardan biri kaptan seçildiği için yarısı elenir'
      ],
      answer: 0,
      explain: '"A/B" etiketi kalkınca {1..5 | 6..10} ile {6..10 | 1..5} aynı bölünme olur; (a) her bölünmeyi 2! kez saymıştı: 252/2! = 126 (H1 s.83).'
    },
    {
      q: '(Notlarda yok; (b) ile aynı mantık.) 6 kişi, etiketsiz 3 tane ikili gruba (3 çift) kaç farklı şekilde bölünebilir?',
      options: ['15', '90', '45', '30'],
      answer: 0,
      explain: 'Etiketli gruplar için 6!/(2!2!2!) = 90; üç grup aynı boyutlu ve etiketsiz olduğundan 3! = 6 ile bölünür: 90/6 = 15.'
    },
    {
      q: '(x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup> açılımında x<sub>1</sub><sup>2</sup> x<sub>2</sub> x<sub>3</sub> teriminin katsayısı nedir? (Uygulama notlarda yok; teorem H1 s.79.)',
      options: ['12', '24', '6', '4'],
      answer: 0,
      explain: 'Multinomial theorem: katsayı (4; 2, 1, 1) = 4!/(2! 1! 1!) = 24/2 = 12.'
    },
    {
      q: '(x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup> açılımı için hangi ifadeler doğrudur? (Birden fazla doğru olabilir.)',
      options: [
        'Katsayıların toplamı 3<sup>4</sup> = 81\'dir (x<sub>i</sub> = 1 koyarak)',
        'x<sub>1</sub><sup>4</sup> teriminin katsayısı (4; 4, 0, 0) = 1\'dir',
        'Açılımda C(6, 2) = 15 farklı terim vardır',
        'x<sub>1</sub> x<sub>2</sub> x<sub>3</sub><sup>2</sup> teriminin katsayısı 24\'tür'
      ],
      answer: [0, 1, 2],
      explain: 'x<sub>i</sub> = 1 için (1+1+1)<sup>4</sup> = 81; x<sub>1</sub><sup>4</sup> katsayısı 4!/(4!0!0!) = 1; terim sayısı Prop. 6.2 ile C(4+3−1, 2) = 15. Dördüncüsü yanlış: 4!/(1!1!2!) = 12.'
    },
    {
      q: '8 oyunculu bir knockout turnuvasında <b>ilk turun olası sonuçları</b> (kim kimle eşleşti ve her maçı kim kazandı) kaç tanedir? (Örnek sonuç: 1, 2\'yi; 3, 4\'ü; 5, 6\'yı; 7, 8\'i yendi.)',
      options: ['1680', '105', '40320', '840'],
      answer: 0,
      explain: '8 oyuncunun sırasız eşleştirme sayısı 8!/(2<sup>4</sup>·4!) = 105; her maçın 2 olası kazananı var → 105·2<sup>4</sup> = 1680 = 8!/4! (H1 s.84–85). 105 yalnızca eşleştirmedir.'
    },
    {
      q: '8 oyunculu knockout turnuvasının 1. turundaki 4 maçta sonuçlar (eşleşme ve kazananlar) belli. Bu durumda 2. turun (4 oyuncu kalmıştır) olası sonuç sayısı kaçtır?',
      options: ['12', '6', '24', '3'],
      answer: 0,
      explain: '4 oyuncunun sırasız 2 eşleşmeye bölünmesi 4!/(2²·2!) = 3; her maçın 2 olası kazananı var → 3·2² = 12 = 4!/2! (H1 s.87).',
      hint: 'Genel kalıp: k oyuncunun bir turu k!/(k/2)! sonuç verir.'
    },
    {
      q: '8 oyunculu knockout turnuvasında tüm turların bilgisini içeren olası turnuva sonuçlarının sayısı nedir?',
      options: ['40320 = 8!', '1680', '2<sup>7</sup> = 128', '8!/4! · 4!/2! = 1680·12'],
      answer: 0,
      explain: 'Turlar çarpılır: (8!/4!)(4!/2!)(2!/1!) = 8! = 40 320 (H1 s.87). Genel olarak n = 2<sup>m</sup> oyunculu turnuvanın n! sonucu vardır. Son seçenek yalnız ilk iki turu (20 160) verir.'
    },
    {
      q: 'Aşağıdakilerden hangisi C(n, k)\'ya <b>eşittir</b>?',
      options: ['(n; k, n − k)', '(n; k, k)', '(n; k, n)', '(n; 1, k, n − k)'],
      answer: 0,
      explain: 'r = 2 için (n; k, n − k) = n!/(k!(n−k)!) = C(n, k). Diğerlerinde n<sub>i</sub> toplamı n\'e eşit değil (ya da yalnızca n = 2k iken geçerli) → tanımsız.'
    },
    {
      q: '6 öğrenci 1, 2 ve 3 kişilik (ayırt edilebilir) üç gruba ayrılacak. Hangi ifade doğru sayıyı (60) verir?',
      options: [
        'C(6,1) · C(5,2) · C(3,3)',
        'C(6,1) · C(6,2) · C(6,3)',
        'C(6,1) + C(5,2) + C(3,3)',
        '6!/(1 + 2 + 3)'
      ],
      answer: 0,
      explain: '6·10·1 = 60 = 6!/(1!2!3!) = 720/12. İkinci seçenek havuzu küçültmez, üçüncüsü toplar, dördüncüsü faktöriyelleri toplayarak bölmez.'
    },
    {
      q: '(Notlarda yok.) H1 s.80 örneğinde iki tane iki kişilik oda <b>birbirinin aynısı (ayırt edilemez)</b> olsaydı, 7 öğrencinin üçlü + iki ikili odaya yerleşme sayısı kaç olurdu?',
      options: ['105', '210', '420', '35'],
      answer: 0,
      explain: 'Boyutu 3 olan grup zaten ayırt edilir; iki ikili grup ise yer değiştirebilir → 210/2! = 105. Doğrulama: C(7,3) = 35 ve kalan 4 kişinin sırasız 2 çifte bölünmesi 3 → 35·3 = 105.'
    },
    {
      q: '(Notlarda yok; knockout (a) mantığının genellemesi.) 10 oyuncu sırasız 5 eşleşmeye (5 çift) kaç farklı şekilde bölünebilir?',
      options: ['945', '113,400', '3,628,800', '4725'],
      answer: 0,
      explain: '10!/(2<sup>5</sup>·5!) = 3628800/(32·120) = 945. 10!/2<sup>5</sup> = 113,400 çiftlerin sırasını da saymış olur (5! eksik); 3,628,800 = 10!.'
    }
  ];

  /* ===================================================================================================
     1.6 Denklemlerin tamsayı çözümleri
     =================================================================================================== */
  PT.content.summaries['1.6'] = `
<h2>1.6 Denklemlerin tamsayı çözümleri (Integer solutions)</h2>
<p class="note">Ders notu: H1 s.88–97 (örnekler s.95–97, ayrıca s.106); H2 s.5–14 (blackboard örneği H2 s.40). Formüller notlarda görsel; standart yazımla yazıldı.</p>

<h3>Problem</h3>
<p>Gölde 4 tür balık var (trout, catfish, bass, bluefish) ve toplam 10 balık tutuldu. Sonuç (x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>, x<sub>4</sub>) vektörüdür; kaç farklı sonuç vardır? Genel olarak:</p>
<div class="model">x<sub>1</sub> + x<sub>2</sub> + … + x<sub>r</sub> = n      (6.1)</div>
<p>denkleminin <b>sıralı vektör</b> çözümleri sayılır: (1, 2) ile (2, 1) farklı çözümlerdir.</p>

<h3>Proposition 6.1 (pozitif çözümler) ve yıldız-çubuk mantığı</h3>
<p>n tane sıfırı yan yana dizin. Komşu sıfırlar arasında <b>n − 1 boşluk</b> vardır; bunlardan r − 1 tanesini seçip "bölücü" koyarsanız, x<sub>1</sub> = ilk bölücüden önceki sıfırlar, x<sub>2</sub> = ilk ve ikinci bölücü arası, …, x<sub>r</sub> = son bölücüden sonrakiler olur. Her parça en az 1 sıfır içerdiğinden çözüm <b>pozitiftir</b>. Örnek (n = 8, r = 3): <code>0.0000.000</code> ⇒ (x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>) = (1, 4, 3).</p>
<div class="model">Prop. 6.1:  x<sub>1</sub> + … + x<sub>r</sub> = n,  x<sub>i</sub> &gt; 0   ⇒   C(n − 1, r − 1) çözüm</div>

<h3>Proposition 6.2 (negatif olmayan çözümler)</h3>
<p>y<sub>i</sub> = x<sub>i</sub> + 1 dönüşümüyle, x<sub>1</sub> + … + x<sub>r</sub> = n'nin negatif olmayan çözümleri y<sub>1</sub> + … + y<sub>r</sub> = n + r'nin pozitif çözümlerine birebir karşılık gelir. Prop. 6.1'den:</p>
<div class="model">Prop. 6.2:  x<sub>1</sub> + … + x<sub>r</sub> = n,  x<sub>i</sub> ≥ 0   ⇒   C(n + r − 1, r − 1) çözüm</div>

<h3>Notlardaki çözümlü örnekler</h3>
<table>
  <tr><th>Örnek</th><th>Kurulum</th><th>Sonuç</th></tr>
  <tr><td>Balık: r = 4, toplam n = 10 (H1 s.94)</td><td>negatif olmayan → C(10 + 4 − 1, 3) = C(13, 3)</td><td><b>286</b></td></tr>
  <tr><td>x<sub>1</sub> + x<sub>2</sub> = 3, negatif olmayan (H1 s.95)</td><td>C(3 + 2 − 1, 1) = C(4, 1)</td><td><b>4</b>: (0,3), (1,2), (2,1), (3,0)</td></tr>
  <tr><td>Yatırımcı: 20.000$, 4 yatırım, 1000$'lık birimler, hepsi yatırılacak (H1 s.96)</td><td>x<sub>1</sub>+…+x<sub>4</sub> = 20, x<sub>i</sub> ≥ 0 → C(23, 3)</td><td><b>1771</b></td></tr>
  <tr><td>Aynı, paranın hepsi yatırılmak zorunda değil (x<sub>5</sub> = yedekte kalan)</td><td>x<sub>1</sub>+…+x<sub>5</sub> = 20 → C(24, 4)</td><td><b>10 626</b></td></tr>
  <tr><td>(x<sub>1</sub>+…+x<sub>r</sub>)<sup>n</sup> multinomial açılımında kaç terim var? (H1 s.97)</td><td>n<sub>1</sub>+…+n<sub>r</sub> = n negatif olmayan çözümleri</td><td><b>C(n + r − 1, r − 1)</b></td></tr>
  <tr><td>8 özdeş karatahta, 4 okul: (a) kısıtsız (b) her okula en az 1 (H1 s.106; H2 s.40)</td><td>(a) negatif olmayan C(11, 3); (b) pozitif C(7, 3)</td><td>(a) <b>165</b>, (b) <b>35</b></td></tr>
</table>

<h3>Alt sınırlı çeşitleme (notlarda yok)</h3>
<p>x<sub>i</sub> ≥ a<sub>i</sub> koşulunda y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub> ile kaydırın: toplam n − Σa<sub>i</sub> olur ve y<sub>i</sub> ≥ 0 çözümleri sayılır. Örnek: x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 10, x<sub>1</sub> ≥ 2, x<sub>2</sub> ≥ 1, x<sub>3</sub> ≥ 0 ⇒ y toplamı 7, C(7 + 3 − 1, 2) = C(9, 2) = <b>36</b>.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Pozitif</b> (x<sub>i</sub> &gt; 0 ⇒ C(n − 1, r − 1)) ile <b>negatif olmayan</b> (x<sub>i</sub> ≥ 0 ⇒ C(n + r − 1, r − 1)) formüllerini karıştırmayın. Soru "en az 1" diyorsa pozitif; "olmayabilir" diyorsa negatif olmayan.</li>
  <li>r değişkenli denklemde alt kısım <b>r − 1</b>'dir (r değil).</li>
  <li><b>Özdeş</b> nesneleri dağıtmak çözüm sayma problemidir (8 özdeş tahta → C(11, 3) = 165); <b>farklı</b> nesneler 4<sup>8</sup> gibi çarpım ilkesiyle sayılır.</li>
  <li>"Hepsi dağıtılmak zorunda değil" ⇒ bir <i>artık (slack)</i> değişkeni ekleyin (r + 1 değişken, eşitlik).</li>
  <li>n &lt; r ise pozitif çözüm yoktur: C(n − 1, r − 1) = 0.</li>
</ul></div>
`;

  PT.content.concepts['1.6'] = [
    {
      q: 'x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 8 denkleminin <b>pozitif</b> tamsayı çözümlerinin sayısı nedir?',
      options: ['21', '45', '56', '28'],
      answer: 0,
      explain: 'Proposition 6.1: C(n − 1, r − 1) = C(7, 2) = 21 (H1 s.91). 45 negatif olmayan çözüm sayısıdır; 56 = C(8,3), 28 = C(8,2) yanlış kalıplardır.'
    },
    {
      q: 'x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 8 denkleminin <b>negatif olmayan</b> tamsayı çözümlerinin sayısı nedir?',
      options: ['45', '21', '120', '36'],
      answer: 0,
      explain: 'Proposition 6.2: C(n + r − 1, r − 1) = C(10, 2) = 45 (H1 s.93). 21 pozitif çözümlerin sayısıdır.'
    },
    {
      q: 'Proposition 6.2, Proposition 6.1\'den nasıl elde edilir?',
      options: [
        'y<sub>i</sub> = x<sub>i</sub> + 1 ile x\'lerin negatif olmayan çözümleri, y<sub>1</sub> + … + y<sub>r</sub> = n + r\'nin pozitif çözümlerine birebir karşılık gelir',
        'y<sub>i</sub> = x<sub>i</sub> − 1 ile çözümler y<sub>1</sub> + … + y<sub>r</sub> = n − r denkleminin pozitif çözümlerine dönüşür',
        'Her çözüm r! kez sayıldığından C(n + r − 1, r − 1) r! ile bölünür',
        'x<sub>i</sub> = 0 olan değişkenler atılır ve geri kalan r − 1 değişkene Prop. 6.1 uygulanır'
      ],
      answer: 0,
      explain: 'Notlarda (H1 s.92): y<sub>i</sub> = x<sub>i</sub> + 1 her değişkene 1 ekler, toplam n + r olur; Prop. 6.1 → C(n + r − 1, r − 1). Çözümler sıralı vektör olduğu için r! ile bölme yoktur.'
    },
    {
      q: 'Lake Ticonderoga\'da 4 tür balık var (trout, catfish, bass, bluefish) ve toplam 10 balık tutuluyor. Kaç farklı sonuç vektörü (x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>, x<sub>4</sub>) vardır?',
      options: ['286', '84', '715', '1,048,576'],
      answer: 0,
      explain: 'Hiç balık tutulmayan türler olabilir → negatif olmayan çözümler: C(10 + 4 − 1, 3) = C(13, 3) = 286 (H1 s.94). 84 = C(9,3) pozitif çözüm sayısıdır; 4<sup>10</sup> = 1,048,576 sıralı tutma dizilerini sayar.'
    },
    {
      q: 'Bir yatırımcının 20.000$\'ı var ve 4 olası yatırıma 1000$\'lık birimlerle yatırım yapacak. <b>Paranın tamamı</b> yatırılacaksa kaç farklı strateji vardır?',
      options: ['1771', '10,626', '8855', '2024'],
      answer: 0,
      explain: 'x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> + x<sub>4</sub> = 20, x<sub>i</sub> ≥ 0 → C(23, 3) = 1771 (H1 s.96). 10,626 paranın bir kısmının yatırılmayabildiği durumun cevabıdır.'
    },
    {
      q: 'Aynı yatırımcı için paranın <b>tamamının yatırılması gerekmiyorsa</b> strateji sayısı nedir?',
      options: ['10,626', '1771', '8855', '2024'],
      answer: 0,
      explain: 'Yedekte kalan miktar x<sub>5</sub> olsun: x<sub>1</sub> + … + x<sub>5</sub> = 20, x<sub>i</sub> ≥ 0 → C(24, 4) = 10 626 (H1 s.96). Bir değişken eklemek hem n + r − 1\'i hem r − 1\'i değiştirir.'
    },
    {
      q: '8 özdeş (identical) karatahta 4 okula dağıtılacak; bir okula hiç verilmeyebilir. Kaç farklı dağıtım vardır?',
      options: ['165', '35', '65,536', '70'],
      answer: 0,
      explain: 'x<sub>1</sub> + … + x<sub>4</sub> = 8, x<sub>i</sub> ≥ 0 → C(11, 3) = 165 (H1 s.106; H2 s.40). 35 her okula en az 1 verilen durumdur; 65,536 = 4<sup>8</sup> tahtalar farklı olsaydı.'
    },
    {
      q: 'Aynı 8 özdeş karatahta 4 okula dağıtılırken <b>her okul en az 1 tahta</b> alacaksa kaç dağıtım vardır?',
      options: ['35', '165', '70', '28'],
      answer: 0,
      explain: 'Pozitif çözümler: C(8 − 1, 4 − 1) = C(7, 3) = 35 (H1 s.106). Alternatif: her okula 1 tahta ver, kalan 4\'ü serbestçe dağıt: C(4 + 3, 3) = 35.'
    },
    {
      q: '(x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> + x<sub>4</sub>)<sup>6</sup> multinomial açılımında kaç terim vardır?',
      options: ['84', '4096', '120', '15'],
      answer: 0,
      explain: 'Terimler n<sub>1</sub> + … + n<sub>4</sub> = 6 negatif olmayan çözümlerine karşılık gelir: C(6 + 4 − 1, 3) = C(9, 3) = 84 (H1 s.97). 4<sup>6</sup> = 4096 çarpılmamış, sıralı seçimlerin sayısıdır.'
    },
    {
      q: 'n = 8, r = 3 için "çubuk" gösteriminde <code>00.0.00000</code> (8 sıfır; noktalar seçilen boşluklar) hangi pozitif çözüme karşılık gelir?',
      options: ['(2, 1, 5)', '(2, 2, 4)', '(1, 2, 5)', '(2, 1, 6)'],
      answer: 0,
      explain: 'Noktalardan önceki sıfırlar x<sub>1</sub> = 2, noktalar arası x<sub>2</sub> = 1, sonrası x<sub>3</sub> = 5 (H1 s.90 gösterimiyle: 0.0000.000 ⇒ (1, 4, 3)). Toplam 8 olmalı: (2,1,6) toplamı 9.',
      hint: 'Sıfırları noktalara göre üç parçaya ayırıp say.'
    },
    {
      q: '(Notlarda yok; alt sınır çeşitlemesi.) x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 10, x<sub>1</sub> ≥ 2, x<sub>2</sub> ≥ 1, x<sub>3</sub> ≥ 0 koşullarını sağlayan tamsayı çözümlerinin sayısı kaçtır?',
      options: ['36', '66', '45', '28'],
      answer: 0,
      explain: 'y<sub>1</sub> = x<sub>1</sub> − 2, y<sub>2</sub> = x<sub>2</sub> − 1 ile toplam 7 olur ve y ≥ 0: C(7 + 3 − 1, 2) = C(9, 2) = 36. 66 = C(12, 2) alt sınırları yok sayıp x ≥ 0 (toplam 10) çözer; 45 = C(10, 2) ve 28 = C(8, 2) yanlış kaydırma sonuçlarıdır.'
    },
    {
      q: 'x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 2 denkleminin <b>pozitif</b> tamsayı çözümlerinin sayısı nedir?',
      options: ['0', '1', '3', '6'],
      answer: 0,
      explain: 'C(n − 1, r − 1) = C(1, 2) = 0: üç değişkenin her biri en az 1 olursa toplam en az 3 olur, 2\'ye ulaşılamaz. Negatif olmayan çözümler ise C(4, 2) = 6 tanedir.'
    },
    {
      q: 'Aşağıdaki ifadelerden hangileri doğrudur? (Birden fazla doğru olabilir.)',
      options: [
        '8 özdeş karatahtayı 4 okula dağıtmanın (boş kalabilir) C(11, 3) = 165 yolu vardır',
        '(Notlarda yok) 8 <i>birbirinden farklı</i> tahtayı 4 okula (her tahta bir okula) dağıtmanın 4<sup>8</sup> = 65,536 yolu vardır',
        'x<sub>1</sub> + x<sub>2</sub> = 3 için (1, 2) ve (2, 1) farklı çözümlerdir; negatif olmayan çözüm sayısı 4\'tür',
        'x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 8 denkleminin pozitif çözüm sayısı C(8, 3) = 56\'dır'
      ],
      answer: [0, 1, 2],
      explain: 'Özdeş nesneler → çözüm sayma (C(11,3)); farklı nesneler → her biri için 4 seçim (4<sup>8</sup>). x<sub>1</sub> + x<sub>2</sub> = 3: (0,3),(1,2),(2,1),(3,0) = 4 (H1 s.95). Dördüncüsü yanlış: pozitif çözümler C(7,2) = 21.'
    }
  ];

  /* ===================================================================================================
     1.7 Karma sayma örnekleri
     =================================================================================================== */
  PT.content.summaries['1.7'] = `
<h2>1.7 Karma sayma örnekleri</h2>
<p class="note">Ders notu: H1 s.98–106; H2 s.24–41. Notlarda çözümler çoğunlukla görsel; sayılar yeniden hesaplanarak doğrulandı.</p>

<h3>Kullanılan araçlar</h3>
<div class="model">Çarpım ilkesi:  ardışık seçimler → çarp
Toplama:        ayrık durumlar → topla
Tümleyen:       istenen = toplam − istenmeyen
P(n, k) = n!/(n − k)!       C(n, k) = n!/(k!(n − k)!)</div>

<h3>Oturma düzeni: 3 erkek (boys), 3 kadın (girls) bir sırada (H1 s.98–99; H2 s.30–31)</h3>
<table>
  <tr><th>Şık</th><th>Kurulum</th><th>Sonuç</th></tr>
  <tr><td>(a) kısıt yok</td><td>6!</td><td><b>720</b></td></tr>
  <tr><td>(b) erkekler bir arada ve kadınlar bir arada</td><td>2 (blok sırası) · 3! · 3!</td><td><b>72</b></td></tr>
  <tr><td>(c) yalnızca erkekler bir arada</td><td>erkek bloğu + 3 kadın = 4 birim: 4! · (blok içi 3!)</td><td><b>144</b></td></tr>
  <tr><td>(d) aynı cinsiyetten iki kişi yan yana oturmasın</td><td>BGBGBG veya GBGBGB: 2 · 3! · 3! (notlar: 6·3·2·2·1·1)</td><td><b>72</b></td></tr>
</table>

<h3>Halloween (H2 s.24–29)</h3>
<p>11 çocuk (children) ve 6 yetişkin (adults) var.</p>
<ul>
  <li><b>(e)</b> Her grup 3–5 kişilik, en az 1 yetişkin ve en az 1 çocuk içersin. Kısıtsız: C(17,3) + C(17,4) + C(17,5) = 680 + 2380 + 6188 = 9248. Yalnız çocuk: C(11,3) + C(11,4) + C(11,5) = 165 + 330 + 462 = 957. Yalnız yetişkin: C(6,3) + C(6,4) + C(6,5) = 20 + 15 + 6 = 41. Cevap (tümleyen ilkesi): 9248 − 957 − 41 = <b>8250</b>.</li>
  <li><b>(f)</b> 1., 2., 3. sertifikalar (sıra önemli, kısmi permütasyon): 11 · 10 · 9 = P(11, 3) = <b>990</b>.</li>
  <li><b>(g)</b> Her çocuk için bir sıra (beraberlik yok): 11! = <b>39 916 800</b>.</li>
</ul>

<h3>Komite: 8 kadın, 6 erkek; 3 erkek + 3 kadın (H1 s.100–101; H2 s.32–33)</h3>
<p>Kısıtsız toplam C(8,3)·C(6,3) = 56·20 = 1120.</p>
<ul>
  <li><b>(a) 2 erkek birlikte çalışmayı reddediyor:</b> C(8,3)C(4,3) + C(8,3)C(2,1)C(4,2) = 224 + 672 = <b>896</b> (ikisi de yok + tam biri var). Tümleyenle: 1120 − 56·C(4,1) = 896.</li>
  <li><b>(b) 2 kadın birlikte çalışmayı reddediyor:</b> C(6,3)C(6,3) + C(2,1)C(6,2)C(6,3) = 400 + 600 = <b>1000</b>.</li>
  <li><b>(c) 1 erkek ve 1 kadın birlikte çalışmayı reddediyor:</b> C(7,3)C(5,3) + C(7,2)C(5,3) + C(7,3)C(5,2) = 350 + 210 + 350 = <b>910</b>. Tümleyenle: 1120 − C(7,2)C(5,2) = 1120 − 210 = 910.</li>
</ul>

<h3>Kafes yolları (lattice paths) (H1 s.102–105; H2 s.36–39)</h3>
<p>A noktasından B noktasına, her hamlede 1 adım sağa ya da 1 adım yukarı; B'ye 4 sağ ve 3 yukarı adımla ulaşılır. Her yol, 4 tane r ve 3 tane u'nun bir dizilişidir:</p>
<div class="model">Yol sayısı = 7!/(4! 3!) = C(7, 3) = 35
Belirli bir noktadan geçen yollar (H1 s.104–105): A → daire: 4!/(2!2!) = 6;  daire → B: 3!/(2!1!) = 3  ⇒  6 · 3 = 18</div>

<h3>Alt küme özdeşliği (H2 s.34; notlarda yalnızca soru var, çözüm notlarda yok)</h3>
<p>{1, …, n} kümesinde: (a) en büyük elemanı i olan k elemanlı alt küme sayısı C(i − 1, k − 1) (i seçilir, kalan k − 1 eleman {1,…,i−1}'den). (b) Toplam k elemanlı alt küme sayısı C(n, k). (c) En büyük elemana göre sınıflandırırsak (i = k, …, n):</p>
<div class="model">C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k − 1)</div>
<p>Sayısal kontrol: n = 7, k = 3 → C(2,2) + C(3,2) + C(4,2) + C(5,2) + C(6,2) = 1 + 3 + 6 + 10 + 15 = 35 = C(7,3). H2 s.35'teki bir başka özdeşlik: n &gt; 0 için Σ<sub>i=0</sub><sup>n</sup> (−1)<sup>i</sup> C(n, i) = 0 (örn. n = 4: 1 − 4 + 6 − 4 + 1 = 0; binom teoreminden (1 − 1)<sup>n</sup> = 0).</p>

<h3>10 evli çift (H2 s.41; notlarda çözüm yok → aşağıdaki çözüm bize ait, notlarda yok)</h3>
<ul>
  <li><b>(a)</b> 6 kişilik, evli çift içermeyen grup: hangi 6 çiftten birer kişi geleceğini seç C(10,6) = 210, her çiftten 2 kişiden birini seç 2<sup>6</sup> = 64 ⇒ <b>13 440</b>.</li>
  <li><b>(b)</b> Üstelik 3 erkek + 3 kadın: 3 erkeği seç C(10,3) = 120; kadınlar, seçilen erkeklerin eşleri dışındaki 7 kadından seçilir C(7,3) = 35 ⇒ <b>4200</b>.</li>
</ul>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li>"Bir arada otursun" ⇒ grubu <i>bir blok</i> say, sonra blok içi sıralamayla çarp. (b)'de iki blok sırası için ayrıca ×2.</li>
  <li>"En az bir …" sorularında çoğu zaman <b>tümleyen</b> daha kısadır (Halloween (e): 9248 − 957 − 41).</li>
  <li>Sıra önemli mi? Sertifika sıralaması (990, 11!) permütasyondur; grup seçimi (komite, 8250) kombinasyondur.</li>
  <li>Komitede kaçınılan çifti sayarken "ikisi de yok" + "tam biri var" durumlarını ayrı ve ayrık ele alın; ikisi birden durumunu dışlamayı unutmayın (896, 1000, 910 yolları).</li>
  <li>Kafes: toplam adım (4+3) içinden yukarı adımların konumunu seç: C(7,3). Belirli noktadan geçmek ⇒ iki parçanın yol sayılarını <b>çarp</b> (18), toplama.</li>
</ul></div>
`;

  PT.content.concepts['1.7'] = [
    {
      q: '3 erkek ve 3 kadın bir sırada kaç farklı şekilde oturabilir (kısıt yok)?',
      options: ['720', '36', '12', '120'],
      answer: 0,
      explain: '6 ayırt edilebilir kişinin sıralaması 6! = 720 (H1 s.98–99).'
    },
    {
      q: '3 erkek ve 3 kadın bir sırada, <b>erkekler bir arada ve kadınlar bir arada</b> oturacak şekilde kaç farklı şekilde oturabilir?',
      options: ['72', '36', '144', '720'],
      answer: 0,
      explain: 'İki blok (erkekler, kadınlar) iki sırayla dizilir: 2; erkek bloğu içi 3!, kadın bloğu içi 3!: 2·3!·3! = 72 (H1 s.99). Blok sırası çarpanı 2 unutulursa 36 çıkar.'
    },
    {
      q: '3 erkek ve 3 kadın bir sırada, <b>yalnızca erkeklerin</b> bir arada oturması koşuluyla (kadınlar için koşul yok) kaç şekilde oturabilir?',
      options: ['144', '72', '24', '720'],
      answer: 0,
      explain: 'Erkek bloğu 1 birim + 3 kadın = 4 birim: 4!; blok içinde 3! → 4!·3! = 144 (H1 s.99).',
      hint: 'Erkek bloğunu tek bir nesne gibi düşün.'
    },
    {
      q: '3 erkek ve 3 kadın bir sırada, <b>aynı cinsiyetten iki kişi yan yana oturmayacak</b> şekilde kaç farklı şekilde oturabilir?',
      options: ['72', '144', '36', '720'],
      answer: 0,
      explain: 'Düzen ya BGBGBG ya GBGBGB: 2·3!·3! = 72 (notlarda 6·3·2·2·1·1 = 72, H1 s.99). Erkekleri sırala 3!, kadınları sırala 3!, 2 desen.'
    },
    {
      q: 'Halloween (e): 11 çocuk ve 6 yetişkin, her grup 3–5 kişilik ve en az bir yetişkin ve en az bir çocuk içermeli. Kaç farklı grup mümkündür?',
      options: ['8250', '9248', '8291', '9207'],
      answer: 0,
      explain: 'Kısıtsız 9248; yalnız çocuk 957; yalnız yetişkin 41 → 9248 − 957 − 41 = 8250 (H2 s.25). 8291 yalnız çocuk gruplarını, 9207 yalnız yetişkin gruplarını çıkarır.'
    },
    {
      q: 'Halloween (f): 11 çocuk arasından en çok şeker toplayana 1., 2. ve 3. sertifikalar veriliyor. Bu birincilik-ikincilik-üçüncülük yarışı kaç farklı şekilde sonuçlanabilir?',
      options: ['990', '165', '1331', '39,916,800'],
      answer: 0,
      explain: 'Sıra önemli (kısmi permütasyon): 11·10·9 = 990 (H2 s.27). C(11,3) = 165 sırayı yok sayar; 11<sup>3</sup> aynı çocuğun birden çok ödül almasına izin verir.'
    },
    {
      q: 'Halloween (g): Her çocuğa adı ve sırası yazılı bir sertifika verilecek (beraberlik yok). Kaç farklı sonuç vardır?',
      options: ['11! = 39,916,800', '990', '11<sup>11</sup>', 'C(11, 3) = 165'],
      answer: 0,
      explain: 'Tüm 11 çocuğun sıralaması: 11! = 39 916 800 (H2 s.29).'
    },
    {
      q: '8 kadın ve 6 erkekten 3 erkek + 3 kadınlık bir komite kurulacak. <b>2 erkek birlikte çalışmayı reddediyor</b>. Kaç farklı komite mümkündür?',
      options: ['896', '1120', '224', '672'],
      answer: 0,
      explain: 'C(8,3)C(4,3) + C(8,3)C(2,1)C(4,2) = 224 + 672 = 896 (H1 s.101). 1120 kısıtsız toplam; 224 yalnız "ikisi de yok" durumudur.'
    },
    {
      q: 'Aynı komite sorusunda bu kez <b>2 kadın birlikte çalışmayı reddediyor</b>. Kaç farklı komite mümkündür?',
      options: ['1000', '1120', '400', '600'],
      answer: 0,
      explain: 'C(6,3)C(6,3) + C(2,1)C(6,2)C(6,3) = 400 + 600 = 1000 (H1 s.101). Tümleyenle: 1120 − 20·C(6,1) = 1000.'
    },
    {
      q: 'Aynı komite sorusunda bu kez <b>1 erkek ve 1 kadın birlikte çalışmayı reddediyor</b>. Kaç farklı komite mümkündür?',
      options: ['910', '1120', '210', '350'],
      answer: 0,
      explain: 'Üç ayrık durum: ikisi de yok C(7,3)C(5,3) = 350, yalnız kadın var C(7,2)C(5,3) = 210, yalnız erkek var C(7,3)C(5,2) = 350 → 910 (H1 s.101). Tümleyen: 1120 − C(7,2)C(5,2) = 1120 − 210.'
    },
    {
      q: 'Aşağıdakilerden hangileri komite sorusundaki (a) şıkkının (2 erkek birlikte olamaz, cevap 896) <b>doğru</b> sayım yollarıdır? (Birden fazla doğru olabilir.)',
      options: [
        'C(8,3)·C(6,3) − C(8,3)·C(4,1)',
        'C(8,3)·C(4,3) + C(8,3)·C(2,1)·C(4,2)',
        'C(8,3)·C(4,3)',
        'C(8,3)·C(6,3) − C(8,3)·C(2,2)'
      ],
      answer: [0, 1],
      explain: 'İlki tümleyen: ikisinin de bulunduğu komiteler = üçüncü erkek 4 kişiden → 56·4 = 224, 1120 − 224 = 896. İkincisi ayrık durumlar toplamı. Üçüncüsü yalnız "ikisi de yok" (224); dördüncüsü yalnız 56 çıkarır (1064).'
    },
    {
      q: 'Bir kafeste (grid) A noktasından B\'ye her adımda 1 sağa veya 1 yukarı giderek ulaşılıyor; B\'ye ulaşmak için 4 adım sağa ve 3 adım yukarı gerekiyor. Kaç farklı yol vardır?',
      options: ['35', '70', '12', '5040'],
      answer: 0,
      explain: 'Her yol 4 r ve 3 u\'nun bir dizilişi: 7!/(4!3!) = C(7,3) = 35 (H1 s.103). 70 = C(8,4) yanlış adım sayısına dayanır.'
    },
    {
      q: 'Aynı kafeste (4 sağ, 3 yukarı) A\'dan B\'ye giden ve A\'dan 2 sağ + 2 yukarıdaki işaretli noktadan geçen yolların sayısı kaçtır?',
      options: ['18', '17', '9', '35'],
      answer: 0,
      explain: 'A → daire: 4!/(2!2!) = 6; daire → B (2 sağ, 1 yukarı): 3!/(2!1!) = 3; temel sayma ilkesiyle 6·3 = 18 (H1 s.105). 9 = 6+3 çarpma yerine toplamadır.'
    },
    {
      q: '(Notlarda yalnız soru var; çözüm bize ait.) {1, …, n} kümesinde, <b>en büyük elemanı i olan</b> k elemanlı alt küme sayısı nedir? Örnek: k = 3, i = 5 için kaç alt küme vardır?',
      options: ['C(i − 1, k − 1); k = 3, i = 5 için 6', 'C(i, k); k = 3, i = 5 için 10', 'i · C(i − 1, k − 1); k = 3, i = 5 için 30', 'C(i − 1, k); k = 3, i = 5 için 4'],
      answer: 0,
      explain: 'i alt kümede bulunur ve en büyüktür; kalan k − 1 elemanı {1,…,i−1}\'den seçmek C(i − 1, k − 1) yoldur. k = 3, i = 5: C(4,2) = 6 ({1,2,5},{1,3,5},{1,4,5},{2,3,5},{2,4,5},{3,4,5}).'
    },
    {
      q: '(Notlarda yalnız soru var.) Bir önceki soruda en büyük elemana göre sınıflandırma (i = k, …, n) hangi özdeşliği verir?',
      options: [
        'C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k − 1)',
        'C(n, k) = Σ<sub>i=1</sub><sup>n</sup> C(i, k)',
        'C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i, k − 1)',
        'C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k)'
      ],
      answer: 0,
      explain: 'Her k elemanlı alt küme tam bir "en büyük eleman" i\'ye sahiptir; i\'ye göre ayrık sınıflar toplanır. Kontrol (n = 3, k = 2): C(1,1) + C(2,1) = 1 + 2 = 3 = C(3,2). Diğerleri bu değeri vermez (4, 5 ve 1).'
    },
    {
      q: 'n &gt; 0 için Σ<sub>i=0</sub><sup>n</sup> (−1)<sup>i</sup> C(n, i) toplamı (H2 s.35) kaça eşittir? n = 5 ile kontrol edin.',
      options: ['0', '1', '2<sup>n</sup>', '−1'],
      answer: 0,
      explain: 'n = 5: 1 − 5 + 10 − 10 + 5 − 1 = 0. Binom teoreminden (1 − 1)<sup>n</sup> = 0; eşdeğer olarak çift sayıda ve tek sayıda elemanlı alt kümelerin sayıları eşittir (çözüm notlarda yok).'
    },
    {
      q: '(Notlarda yalnız soru var, çözüm bize ait.) 10 evli çiftten, <b>evli çift içermeyen</b> 6 kişilik bir grup kaç farklı şekilde seçilebilir?',
      options: ['13,440', '210', '38,760', '6720'],
      answer: 0,
      explain: 'Hangi 6 çiftten birer kişi geleceği C(10,6) = 210; her çiftten 2 kişiden biri 2<sup>6</sup> = 64 → 13 440. 38,760 = C(20,6) kısıtsız seçimdir; 6720 yarısıdır.'
    },
    {
      q: '(Notlarda yalnız soru var, çözüm bize ait.) 10 evli çiftten, evli çift içermeyen ve <b>3 erkek + 3 kadından</b> oluşan grup kaç farklı şekilde seçilebilir?',
      options: ['4200', '13,440', '14,400', '2100'],
      answer: 0,
      explain: '3 erkek C(10,3) = 120; kadınlar, seçilen erkeklerin eşleri dışındaki 7 kadından C(7,3) = 35 → 4200. 14,400 = 120·120 çiftleri dışlamaz.'
    }
  ];

  /* ===================================================================================================
     Formül kartı bölümü
     =================================================================================================== */
  PT.content.cheatsheet += `
    <h2>Bölüm 1b · Multinomial, tamsayı çözümleri, karma sayma</h2>
    <h3>1.5 Multinomial</h3>
    <div class="model">(n; n<sub>1</sub>,…,n<sub>r</sub>) = n! / (n<sub>1</sub>! … n<sub>r</sub>!),   Σ n<sub>i</sub> = n
(x<sub>1</sub>+…+x<sub>r</sub>)<sup>n</sup> = Σ (n; n<sub>1</sub>,…,n<sub>r</sub>) x<sub>1</sub><sup>n<sub>1</sub></sup>…x<sub>r</sub><sup>n<sub>r</sub></sup>
Etiketsiz, aynı boyutlu k grup: ÷ k!        r = 2: C(n, k) = (n; k, n − k)</div>
    <table>
      <tr><th>Örnek</th><th>Sonuç</th></tr>
      <tr><td>7 öğrenci, 3+2+2 oda</td><td>7!/(3!2!2!) = 210</td></tr>
      <tr><td>10 memur, 5/2/3</td><td>10!/(5!2!3!) = 2520</td></tr>
      <tr><td>10 çocuk, A–B takımı / etiketsiz 2 takım</td><td>252 / 126</td></tr>
      <tr><td>8 oyuncu: eşleştirme / 1. tur sonucu / tüm turnuva</td><td>105 / 8!/4! = 1680 / 8! = 40 320</td></tr>
    </table>
    <h3>1.6 Tamsayı çözümleri x<sub>1</sub>+…+x<sub>r</sub> = n</h3>
    <table>
      <tr><td>Pozitif (x<sub>i</sub> &gt; 0), Prop. 6.1</td><td><b>C(n − 1, r − 1)</b></td></tr>
      <tr><td>Negatif olmayan (x<sub>i</sub> ≥ 0), Prop. 6.2</td><td><b>C(n + r − 1, r − 1)</b></td></tr>
      <tr><td>Alt sınır x<sub>i</sub> ≥ a<sub>i</sub> (notlarda yok)</td><td>n yerine n − Σa<sub>i</sub>, negatif olmayan formül</td></tr>
      <tr><td>(x<sub>1</sub>+…+x<sub>r</sub>)<sup>n</sup> terim sayısı</td><td>C(n + r − 1, r − 1)</td></tr>
      <tr><td>Balık 4 tür 10 adet / yatırım 20 bin 4 yer</td><td>286 / 1771 (yedekle 10 626)</td></tr>
      <tr><td>8 özdeş tahta 4 okul: kısıtsız / en az 1</td><td>165 / 35</td></tr>
    </table>
    <h3>1.7 Karma sayma</h3>
    <table>
      <tr><td>3E+3K sıra: (a) (b) (c) (d)</td><td>720 · 72 · 144 · 72</td></tr>
      <tr><td>Halloween (e) (f) (g)</td><td>8250 · 990 · 11! = 39 916 800</td></tr>
      <tr><td>Komite (8K,6E; 3E+3K) (a) (b) (c)</td><td>896 · 1000 · 910 (toplam 1120)</td></tr>
      <tr><td>Kafes A→B (4 sağ, 3 yukarı) / belirli noktadan</td><td>C(7,3) = 35 / 6·3 = 18</td></tr>
      <tr><td>Alt küme özdeşliği (notlarda çözüm yok)</td><td>C(n,k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k − 1)</td></tr>
      <tr><td>10 çift, 6 kişi, çift yok / 3E+3K (notlarda çözüm yok)</td><td>C(10,6)·2<sup>6</sup> = 13 440 / C(10,3)·C(7,3) = 4200</td></tr>
    </table>
  `;
})();
