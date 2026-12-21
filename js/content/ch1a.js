/* Bölüm 1a · Örnek uzay (1.1), temel sayma prensibi (1.2), permütasyonlar (1.3), kombinasyonlar + binom teoremi (1.4).
   Kaynak: Week1 s.16–76 (H1) ve Week2 s.15–23, 43–55 (H2). Notlardaki formüllerin çoğu görsel; standart (Ross) yazımla yazıldı.
   Notlarda olmayan ek örnek/çözümler "(notlarda yok)" ile etiketlidir. Tüm sayısal değerler node ile (BigInt / enumerasyon) doğrulandı.
   Klasik script; window.PT.content'e ekler. Şablon dizgelerinde ters tırnak, dolar-süslü ve ters eğik çizgi KULLANILMAZ. */
(function () {
  const PT = window.PT;
  const Q = (q, options, answer, explain, hint) => {
    const o = { q, options, answer, explain };
    if (hint) o.hint = hint;
    return o;
  };

  /* ===================================================================== 1.1 */
  PT.content.summaries['1.1'] = `
<h2>1.1 Örnek uzay ve olaylar (Sample space, events)</h2>
<p class="note">Ders notu: H1 s.16–28; H2 s.43–55</p>

<h3>Experiment, outcome, sample space</h3>
<ul>
  <li><b>Experiment:</b> bir değişkenin gözlendiği koşullar kümesi (yazı-tura atmak; bir transistörün ömrünü ölçmek).</li>
  <li><b>Outcome:</b> gözlemin sonucu.</li>
  <li><b>Sample space S:</b> bir deneyin <b>tüm olası sonuçlarının kümesi</b>. S'nin her elemanına <b>sample point</b> denir.</li>
</ul>
<p>Aynı deney için birden fazla sample space yazılabilir. Zar: S<sub>1</sub> = {1, 2, 3, 4, 5, 6} (üst yüzdeki sayı) ya da S<sub>2</sub> = {even, odd}. S<sub>1</sub>'de hangi elemanın oluştuğunu bilirsek S<sub>2</sub>'dekini de biliriz, tersi doğru değil → <b>en çok bilgi veren</b> sample space tercih edilir (H1 s.18).</p>

<h3>S'yi yazma yolları</h3>
<table>
  <tr><th>Yöntem</th><th>Ne zaman</th><th>Notlardaki örnek</th></tr>
  <tr><td>Liste</td><td>S sonlu</td><td>İki yazı-tura: S = {HH, HT, TH, TT}</td></tr>
  <tr><td>Tree diagram</td><td>Aşamalı deney, sistematik listeleme</td><td>Önce yazı-tura; tura (H) gelirse tekrar at, yazı (T) gelirse zar at: S = {HH, HT, T1, T2, T3, T4, T5, T6} (8 eleman). Üç ürün, her biri D/N: S = {DDD, DDN, DND, DNN, NDD, NDN, NND, NNN} (8 eleman)</td></tr>
  <tr><td>Statement or rule</td><td>S çok büyük / sonsuz</td><td>Transistör ömrü: S = {x | 0 ≤ x &lt; ∞}; yarıçapı 2 olan çember ve içi: S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> ≤ 4}</td></tr>
</table>
<p>H2 s.43: 7 atın varış sırası deneyinde S = (1,…,7)'nin <b>tüm 7! permütasyonu</b>; (2,3,1,6,5,4,7) "2 numaralı at birinci, 3 numaralı ikinci, …" demektir.</p>

<h3>Event (olay) ve özel olaylar</h3>
<ul>
  <li><b>Event = S'nin bir alt kümesi.</b> Sonuç E'nin içindeyse "E oluştu" deriz. Örn. iki zar için A = "toplam 7" = {(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)} (6 sonuç); B = "transistör 5 saati geçmez" = {x | 0 ≤ x ≤ 5}.</li>
  <li><b>Null set / null event ∅:</b> hiç eleman içermez. Örn. B = {x | x, 7'nin çift çarpanı} = ∅ (7'nin çarpanları 1 ve 7, ikisi de tek). Ayrıca S<sup>c</sup> = ∅ (deney mutlaka bir sonuç verir).</li>
  <li>Bir olay S'nin tamamı da olabilir.</li>
</ul>

<h3>Olay işlemleri</h3>
<table>
  <tr><th>İşlem</th><th>Anlamı</th><th>Notlardaki örnek</th></tr>
  <tr><td><b>E<sup>c</sup></b> (complement)</td><td>S'de olup E'de olmayan sonuçlar; E<sup>c</sup> ancak ve ancak E oluşmazsa oluşur</td><td>R = kırmızı kağıt → R<sup>c</sup> = siyah kağıt. A = {kitap, kırtasiye, laptop, kağıt} ise A<sup>c</sup> = {cep telefonu, mp3}. "Toplam 7" tümleyeni: toplamın 7 olmadığı olay (36 − 6 = 30 sonuç)</td></tr>
  <tr><td><b>E ∩ F = EF</b> (intersection)</td><td>Hem E'de hem F'de olan sonuçlar</td><td>İki para: A = en az 1 tura {HH, HT, TH}, B = en az 1 yazı {HT, TH, TT} → AB = {HT, TH}</td></tr>
  <tr><td><b>E ∪ F</b> (union)</td><td>E'de veya F'de veya ikisinde olan sonuçlar</td><td>M = {x | 3 &lt; x &lt; 9}, N = {y | 5 &lt; y &lt; 12} → M ∪ N = {z | 3 &lt; z &lt; 12}</td></tr>
  <tr><td><b>E ⊂ F</b></td><td>E'nin her sonucu F'dedir; E oluşursa F de oluşur. E ⊂ F ve F ⊂ E ise E = F</td><td></td></tr>
  <tr><td><b>Mutually exclusive</b> (disjoint)</td><td>EF = ∅: aynı anda oluşamazlar</td><td>V = {a, e, i, o, u}, C = {l, r, s, t} → V ∩ C = ∅</td></tr>
</table>
<p>Birleşim ve kesişim ikiden fazla olaya genişler: ∪<sub>n</sub> E<sub>n</sub> = en az bir E<sub>n</sub>'de olan sonuçlar; ∩<sub>n</sub> E<sub>n</sub> = hepsinde olan sonuçlar (H2 s.46).</p>

<h3>Venn diyagramı ve olay cebiri</h3>
<p>Venn diyagramında S büyük bir dikdörtgen, olaylar içindeki daireler. H1 s.28 kart örneği: A = kart kırmızı; B = kart karo valesi, kızı veya papazı; C = kart as. Sonuç: <b>B ⊂ A</b>; BC = ∅ (B ve C ayrık); AC ≠ ∅ (kırmızı as var); A ∪ B = A.</p>
<div class="model">Değişme:      E ∪ F = F ∪ E            EF = FE
Birleşme:     (E ∪ F) ∪ G = E ∪ (F ∪ G)     (EF)G = E(FG)
Dağılma:      (E ∪ F)G = EG ∪ FG      EF ∪ G = (E ∪ G)(F ∪ G)

DeMorgan:     (E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup>        (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup>
Genel:        (∪ E<sub>i</sub>)<sup>c</sup> = ∩ E<sub>i</sub><sup>c</sup>      (∩ E<sub>i</sub>)<sup>c</sup> = ∪ E<sub>i</sub><sup>c</sup></div>
<p class="note">(Notlarda bu formüller görsel; standart yazımla yazıldı.) Eşitlikler "soldaki olaydaki her sonuç sağdadır ve tersi" göstererek veya Venn diyagramıyla doğrulanır (H2 s.50).</p>

<h3>Çözümlü örnek · Exercise 1 (H2 s.45)</h3>
<p>Bir programcı ax<sup>2</sup> + bx + c = 0 denklemini çözen altprogram yazmış. Katsayılar için sample space ve "iki eşit kök" olayı E nasıl yazılır? Eşit köklerin şartı <b>discriminant = 0</b>:</p>
<div class="model">S = {(a, b, c) | a, b, c ∈ R, a ≠ 0}
E = {(a, b, c) | b<sup>2</sup> − 4ac = 0} ⊂ S</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li>Sample space'i <b>en çok bilgi verecek</b> şekilde seç: iki para için {HH, HT, TH, TT} (sıra önemli), {HH, HT, TT} değil.</li>
  <li>DeMorgan'da işaret değişir: (E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup> (∪ → ∩); (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup> (∩ → ∪). Tümleyeni içeri alırken <b>her olayın tümleyenini al ve işlemi çevir</b>.</li>
  <li>EF = ∅ (mutually exclusive) ile E ⊂ F farklı şeylerdir: ayrık olaylar birlikte oluşmaz; E ⊂ F'de E oluşursa F kesinlikle oluşur.</li>
  <li>Tümleyen S'ye göre alınır: S değişirse E<sup>c</sup> değişir.</li>
  <li>"Hem … hem" → kesişim EF; "… veya …" → birleşim E ∪ F ("veya" ikisinin birden olmasını da içerir).</li>
</ul></div>`;

  PT.content.concepts['1.1'] = [
    Q(`Deney: iki para atmak (sıra önemli). Hangisi en çok bilgi veren sample space'tir?`,
      [`S = {HH, HT, TH, TT}`, `S = {HH, HT, TT}`, `S = {H, T}`, `S = {HH, TT}`], 0,
      `İki atışın ikisi de ve sırası kaydedilmeli: HT ile TH farklı sonuçlardır (Week 1 s.17). Diğer seçenekler sonuç kaybeder.`),
    Q(`Zar atışında S<sub>1</sub> = {1, 2, 3, 4, 5, 6} ve S<sub>2</sub> = {even, odd} için hangileri doğrudur?`,
      [`S<sub>1</sub>'de hangi elemanın oluştuğunu bilirsek S<sub>2</sub>'dekini de biliriz`,
       `S<sub>2</sub>'de hangi elemanın oluştuğunu bilirsek S<sub>1</sub>'dekini de biliriz`,
       `Genelde deneyin sonuçları hakkında en çok bilgi veren sample space tercih edilir`,
       `S<sub>2</sub> bu deney için yanlış bir sample space'tir`], [0, 2],
      `Week 1 s.18: S<sub>1</sub> daha çok bilgi verir; S<sub>2</sub> da geçerli bir sample space'tir ama çoğu zaman en bilgilendirici olan seçilir.`),
    Q(`Önce bir para atılıyor; tura (H) gelirse para ikinci kez atılıyor, yazı (T) gelirse bir zar atılıyor. Sample space kaç elemanlıdır?`,
      [`6`, `7`, `8`, `12`], 2,
      `S = {HH, HT, T1, T2, T3, T4, T5, T6}: 2 + 6 = 8 eleman (Week 1 s.19 tree diagram). 12 = 2·6 yanlışı, aşamaların dal sayısı eşit olmadığında çarpım yapmaktan gelir.`),
    Q(`Üç ürün incelenip her biri D (defective) veya N (nondefective) olarak sınıflanıyor. "Tam iki ürün defective" olayında kaç sonuç vardır?`,
      [`1`, `2`, `3`, `4`], 2,
      `S = {DDD, DDN, DND, DNN, NDD, NDN, NND, NNN} (Week 1 s.20); tam iki D: DDN, DND, NDD → 3 sonuç. (Bu alt-soru notlarda yok; s.20'deki S üzerinden.)`),
    Q(`Yarıçapı 2 olan, merkezi orijinde bir çemberin sınırı ve içindeki noktaların kümesi statement-or-rule yöntemiyle nasıl yazılır?`,
      [`S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> ≤ 4}`, `S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> = 4}`,
       `S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> &lt; 4}`, `S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> ≤ 2}`], 0,
      `Week 1 s.21: "sınır veya iç" → ≤ 4 (yarıçap 2 → r<sup>2</sup> = 4). "=" yalnızca sınırı, "&lt;" yalnızca içi verir; ≤ 2 yarıçapı √2 yapar.`),
    Q(`Hangileri null event (∅) olur?`,
      [`B = {x | x, 7'nin çift bir çarpanı}`, `A = iki zar atıldığında toplamın 7 olması`, `S<sup>c</sup>`, `E ve F mutually exclusive iken EF`], [0, 2, 3],
      `7'nin çarpanları 1 ve 7 (tek) → B = ∅ (Week 1 s.23). S<sup>c</sup> = ∅ (Week 2 s.47). Mutually exclusive tanımı EF = ∅. "Toplam 7" ise 6 sonuçlu boş olmayan bir olaydır.`),
    Q(`İki zar atılıyor. A = "toplam 7" olayı. A<sup>c</sup> kaç sonuç içerir?`,
      [`6`, `30`, `29`, `36`], 1,
      `|S| = 36 ve A = {(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)} 6 sonuçlu; A<sup>c</sup> S'deki geri kalan 36 − 6 = 30 sonuçtur (Week 1 s.22, 24).`),
    Q(`A = "en az 1 tura" = {HH, HT, TH}, B = "en az 1 yazı" = {HT, TH, TT} (iki para). AB nedir?`,
      [`{HT, TH}`, `{HH, TT}`, `{HH, HT, TH, TT}`, `∅`], 0,
      `AB = A ∩ B: iki kümede de bulunan sonuçlar = {HT, TH} (Week 1 s.25). {HH, HT, TH, TT} ise A ∪ B = S'dir.`),
    Q(`Hangi olay çiftleri mutually exclusive'dir?`,
      [`V = {a, e, i, o, u} ve C = {l, r, s, t}`, `B = "karo vale/kız/papaz" ve C = "as" (52'lik deste)`,
       `A = "kart kırmızı" ve C = "as"`, `A = "kart kırmızı" ve B = "karo vale/kız/papaz"`], [0, 1],
      `V ∩ C = ∅ (Week 1 s.26) ve BC = ∅ (s.28). AC ≠ ∅ (kırmızı as var); B ⊂ A olduğundan AB = B ≠ ∅.`),
    Q(`52'lik destede A = kart kırmızı, B = karo vale/kız/papaz, C = as. Hangileri doğrudur?`,
      [`B ⊂ A`, `A ∪ B = A`, `AC en az bir eleman içerir`, `BC ≠ ∅`], [0, 1, 2],
      `Week 1 s.28: B ⊂ A, A ∪ B = A, AC ≠ ∅ (kupa ası, karo ası), BC = ∅ (B'de as yok).`),
    Q(`(E ∪ F)<sup>c</sup> neye eşittir (DeMorgan)?`,
      [`E<sup>c</sup>F<sup>c</sup>`, `E<sup>c</sup> ∪ F<sup>c</sup>`, `E<sup>c</sup>F`, `EF`], 0,
      `DeMorgan: (E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup> (Week 2 s.51). Birleşimin tümleyeni, tümleyenlerin kesişimidir; diğer eşitlik (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup> içindir.`,
      `Birleşimi tümleyenin içine alınca ∪ → ∩ olur.`),
    Q(`E<sup>c</sup> ∪ F<sup>c</sup> olayı (= (EF)<sup>c</sup>) ne anlama gelir?`,
      [`E ve F'nin en az biri gerçekleşmez`, `E de F de gerçekleşmez`, `E gerçekleşir, F gerçekleşmez`, `E veya F gerçekleşir`], 0,
      `(EF)<sup>c</sup>: "ikisi birden oldu" olayının tersi, yani en az biri olmadı = E<sup>c</sup> ∪ F<sup>c</sup>. "İkisi de olmadı" ise E<sup>c</sup>F<sup>c</sup> = (E ∪ F)<sup>c</sup>'dir.`),
    Q(`Hangi eşitlikler olay cebirinde (Week 2 s.49) geçerlidir?`,
      [`(E ∪ F)G = EG ∪ FG`, `EF ∪ G = (E ∪ G)(F ∪ G)`, `(E ∪ F)G = E ∪ FG`, `(EF)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup>`], [0, 1],
      `İki dağılma kuralı: (E ∪ F)G = EG ∪ FG ve EF ∪ G = (E ∪ G)(F ∪ G). Üçüncüsü G'yi yalnızca F'ye dağıtır (yanlış); dördüncüsü DeMorgan'da ∪ ↔ ∩ çevrilmediği için yanlış.`),
    Q(`a ≠ 0 olmak üzere S = {(a, b, c) | a, b, c ∈ R} katsayılı ax<sup>2</sup> + bx + c = 0 denkleminde E = "denklemin iki eşit kökü var" olayı hangisidir?`,
      [`E = {(a, b, c) | b<sup>2</sup> − 4ac = 0}`, `E = {(a, b, c) | b<sup>2</sup> − 4ac &gt; 0}`, `E = {(a, b, c) | b<sup>2</sup> − 4ac &lt; 0}`, `E = {(a, b, c) | b<sup>2</sup> + 4ac = 0}`], 0,
      `Exercise 1 (Week 2 s.45): iki eşit kök ⇔ discriminant b<sup>2</sup> − 4ac = 0 ve E ⊂ S. &gt; 0 iki farklı gerçek kök, &lt; 0 gerçek kök yok demektir.`),
    Q(`E ⊂ F ne demektir?`,
      [`E oluşursa F de kesinlikle oluşur`, `F oluşursa E de kesinlikle oluşur`, `E ve F aynı anda oluşamaz`, `E ∪ F = ∅`], 0,
      `Week 2 s.47: E'nin tüm sonuçları F'dedir; "E oluşması F'nin oluşmasını gerektirir". Aynı anda oluşamama EF = ∅ (mutually exclusive) ile ifade edilir.`),
    Q(`7 atın yarıştığı bir deneyde sonuç varış sırasıdır. Sample space kaç elemanlıdır?`,
      [`7`, `49`, `5040`, `128`], 2,
      `S = (1, …, 7)'nin tüm permütasyonları → 7! = 5040 (Week 2 s.43).`)
  ];

  /* ===================================================================== 1.2 */
  PT.content.summaries['1.2'] = `
<h2>1.2 Sayma: temel prensip (Basic principle of counting)</h2>
<p class="note">Ders notu: H1 s.29–48; H2 s.15–23</p>

<h3>Motivasyon: combinatorial analysis</h3>
<p>Birçok olasılık problemi, bir olayın <b>kaç farklı biçimde</b> oluşabileceğini saymaya iner; bu sayma teorisine <b>combinatorial analysis</b> denir (H1 s.29–32). Antenna örneği: n görünüşte aynı anten doğrusal dizilecek; sistem, <b>iki ardışık anten bozuk olmadıkça</b> "functional" sayılır. Tam m anten bozuksa sistemin functional olma olasılığı nedir? n = 4, m = 2 için 6 olası diziliş vardır (1 = çalışıyor, 0 = bozuk):</p>
<div class="model">0 1 1 0   0 1 0 1   1 0 1 0   → functional (3)
0 0 1 1   1 0 0 1   1 1 0 0   → functional değil (3)
Olasılık = functional diziliş sayısı / toplam diziliş sayısı = 3/6 = 1/2</div>
<p>Genel n, m için de aynı yöntem: <b>uygun diziliş sayısı ÷ tüm diziliş sayısı</b>; bunun için etkin bir sayma yöntemi gerekir. (Notlarda yok: kapalı form uygun sayı = C(n − m + 1, m), toplam C(n, m); n = 4, m = 2 için C(3, 2) / C(4, 2) = 3/6 ✓. n = 5, m = 2 için 6/10 = 3/5, enumerasyonla doğrulandı.)</p>

<h3>Basic principle (H1 s.33–34)</h3>
<p>İki deney yapılacak. Deney 1 m sonuçtan birini, <b>deney 1'in her sonucu için</b> deney 2 n sonuçtan birini verebiliyorsa, birlikte <b>mn</b> sonuç vardır. İspat: sonuçları (i, j) çiftleri olarak m satır × n sütunluk tabloda sıralamak → m·n eleman.</p>
<div class="model">Generalized basic principle:  n<sub>1</sub> · n<sub>2</sub> · … · n<sub>r</sub>
(1. aşama n<sub>1</sub> sonuç; her biri için 2. aşama n<sub>2</sub>; ilk ikisinin her biri için 3. aşama n<sub>3</sub>; …)</div>

<h3>Çözümlü örnekler (notlardaki)</h3>
<table>
  <tr><th>Soru</th><th>Çözüm</th></tr>
  <tr><td>Bir çift zar atılınca sample point sayısı</td><td>6 · 6 = <b>36</b></td></tr>
  <tr><td>10 kadın, her birinin 3 çocuğu: bir kadın ve onun bir çocuğu "yılın anne-çocuğu" seçiliyor</td><td>10 · 3 = <b>30</b></td></tr>
  <tr><td>3 birinci, 4 ikinci, 5 üçüncü, 2 dördüncü sınıf öğrencili komiteden her sınıftan 1 kişilik 4 kişilik alt komite</td><td>3 · 4 · 5 · 2 = <b>120</b></td></tr>
  <tr><td>7 yerli plaka: ilk 3 harf, son 4 rakam (26 harf)</td><td>26³ · 10⁴ = <b>175,760,000</b></td></tr>
  <tr><td>Aynı plaka, <b>tekrar yok</b></td><td>26·25·24 · 10·9·8·7 = <b>78,624,000</b></td></tr>
  <tr><td>{1, …, n} üzerinde değerleri 0 veya 1 olan fonksiyon sayısı</td><td>her f(i) için 2 seçenek → <b>2<sup>n</sup></b></td></tr>
</table>

<h3>Örnek: çift dört basamaklı sayılar (iki durum)</h3>
<p>0, 1, 2, 5, 6, 9 rakamlarıyla, her rakam bir kez kullanılarak kaç çift dört basamaklı sayı yazılır? Birler basamağı çift olmalı (0, 2, 6) ama binler basamağı 0 olamaz → birler basamağını ikiye ayır:</p>
<div class="model">Birler = 0:       (1)(5)(4)(3) = 60
Birler ≠ 0 (2 veya 6):  (2)(4)(4)(3) = 96
Durumlar ayrık → toplam 60 + 96 = <b>156</b></div>

<h3>Örnek: Halloween kostümleri (H2 s.15–23)</h3>
<p>4 kıyafet, 5 başlık, 9 aksesuar:</p>
<ol type="a">
  <li>Her kategoriden tam 1 tane: 4 · 5 · 9 = <b>180</b></li>
  <li>Her kategoriden bir şey almayı atlamak serbest ("hiçbir şey" de bir seçenek): 5 · 6 · 10 = <b>300</b></li>
  <li>Kıyafet 1, başlık 1, aksesuar herhangi sayıda (her aksesuar ya dahil ya hariç → 2<sup>9</sup>): 4 · 5 · 2<sup>9</sup> = 10 · 2<sup>9</sup> = <b>10,240</b></li>
  <li>Her kategoriden en az bir tane, en çok 3 aksesuar: 4 · 5 · (C(9,1) + C(9,2) + C(9,3)) = 4 · 5 · (9 + 36 + 84) = <b>2,580</b></li>
</ol>
<p class="note">(d) şıkkındaki C(9, k) gösterimi Konu 1.4'te (kombinasyon) açıklanır.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Çarpma</b> = ardışık aşamalar (ve her aşama); <b>toplama</b> = birbirini dışlayan durumlar (veya). Çift sayı örneğinde durumlar ayrılınca 60 + 96 toplanır, çarpılmaz.</li>
  <li>Kısıtlı basamaktan (binler ≠ 0, birler çift) başla: önce en kısıtlı aşamayı say; 3·5·4·3 = 180 gibi kısıtı yok sayan çarpım yanlıştır (doğrusu 156).</li>
  <li>Yerine koymalı (plaka 26³·10⁴) ile koymasız (26·25·24·10·9·8·7) farklıdır; her aşamada seçenek sayısı bir azalıyor mu kontrol et.</li>
  <li>"Hiçbirini seçmeme" izinliyse her kategoriye <b>+1</b> seçenek ekle (5·6·10); "her aksesuar ya var ya yok" 2<sup>9</sup> verir, 9 değil.</li>
  <li>Tabloda 36 sonuç sıralı (zar 1, zar 2) çiftlerdir; sırasız sayarsanız 21 elde edersiniz ve bu sample space'e uymaz.</li>
</ul></div>`;

  PT.content.concepts['1.2'] = [
    Q(`Bir çift zar bir kez atılıyor (iki zar ayırt edilebilir). Sample space kaç sonuç içerir?`,
      [`12`, `36`, `21`, `30`], 1,
      `Birinci zar 6, her biri için ikinci zar 6 yolla → 6·6 = 36 (Week 1 s.35). 21 sırasız çiftlerin sayısı, yanlış; 12 toplama yanılgısı.`),
    Q(`10 kadının her birinin 3 çocuğu var. Bir kadın ve onun çocuklarından biri "yılın anne-çocuğu" seçilecek. Kaç farklı seçim vardır?`,
      [`13`, `30`, `60`, `1000`], 1,
      `Önce kadın (10), sonra o kadının çocuğu (3): 10·3 = 30 (Week 1 s.37). 13 = 10 + 3 toplama hatası.`),
    Q(`3 birinci, 4 ikinci, 5 üçüncü ve 2 dördüncü sınıf öğrencisi arasından her sınıftan 1 kişi seçilerek 4 kişilik alt komite kurulacak. Kaç farklı alt komite vardır?`,
      [`14`, `24`, `120`, `1001`], 2,
      `Generalized basic principle: 3·4·5·2 = 120 (Week 1 s.40). 14 = toplam kişi sayısı, 1001 = 14'ten rastgele 4 kişi seçme sayısıdır; kısıt "her sınıftan 1" olduğu için ikisi de yanlış.`),
    Q(`Generalized basic principle (n<sub>1</sub>·n<sub>2</sub>···n<sub>r</sub>) ve durumlara ayırma hakkında hangileri doğrudur?`,
      [`2. aşamanın, 1. aşamanın her sonucu için n<sub>2</sub> seçeneği olması yeter`,
       `Her aşamada seçilebilen nesnelerin aynı kümeden olması şarttır`,
       `Birbirini dışlayan durumlar ayrı ayrı sayılıp toplanır (çift sayı örneğinde 60 + 96)`,
       `Sayılan her şey her zaman çarpılır`], [0, 2],
      `Prensip yalnızca seçenek SAYISININ aşamadan aşamaya sabit olmasını ister (Week 1 s.38); ayrık durumlar toplanır (s.48). Her zaman çarpmak yanlıştır.`),
    Q(`Yedi yerli plakanın ilk 3 yeri harf (26), son 4 yeri rakam (10) ve tekrarlara izin var. Kaç plaka vardır?`,
      [`175,760,000`, `78,624,000`, `118`, `17,576,000`], 0,
      `26·26·26·10·10·10·10 = 175,760,000 (Week 1 s.42). 78,624,000 tekrarsız sayıdır; 118 = 26·3 + 10·4 toplama hatası.`),
    Q(`Aynı plaka sorusunda bu kez tekrar YOK. Kaç plaka vardır?`,
      [`175,760,000`, `78,624,000`, `15,600,000`, `5,040`], 1,
      `26·25·24·10·9·8·7 = 15,600 · 5,040 = 78,624,000 (Week 1 s.44). 15,600 = yalnızca harf kısmı; 5,040 yalnızca rakam kısmı.`),
    Q(`{1, 2, 3, 4, 5} kümesi üzerinde değerleri 0 veya 1 olan kaç fonksiyon tanımlanabilir?`,
      [`10`, `25`, `32`, `120`], 2,
      `Her f(i) için 2 seçenek ve 5 nokta: 2<sup>5</sup> = 32; genelde 2<sup>n</sup> (Week 1 s.46). 25 = 5<sup>2</sup> kuvvet tabanını ters yazmaktır.`),
    Q(`0, 1, 2, 5, 6, 9 rakamlarıyla, her rakam bir kez kullanılarak kaç çift dört basamaklı sayı yazılabilir?`,
      [`156`, `180`, `144`, `360`], 0,
      `Birler 0 ise 1·5·4·3 = 60; birler 2 veya 6 ise 2·4·4·3 = 96 (binler basamağı 0 olamaz); ayrık durumlar: 60 + 96 = 156 (Week 1 s.48). 180 = 3·5·4·3 binler ≠ 0 kısıtını yok sayar.`,
      `Birler basamağını "0" ve "0 değil" diye ikiye ayır.`),
    Q(`Halloween örneği (b): 4 kıyafet, 5 başlık, 9 aksesuar; çocuk her kategoriden bir şeyi atlayabilir (hiçbir şey seçmeme dahil). Kaç kostüm kombinasyonu vardır?`,
      [`180`, `300`, `299`, `96`], 1,
      `"Hiçbir şey seçmeme" her kategoride fazladan bir seçenek: 5·6·10 = 300 (Week 2 s.15, 19). Hiçbir şey seçmeme de dahil olduğu için notlardaki cevap 299 değil 300'dür.`),
    Q(`Halloween örneği (c): her kategoriden en az bir kıyafet ve bir başlık seçiliyor, aksesuarlardan ise herhangi bir sayıda (hiç olmayabilir) alınabiliyor. Kaç kostüm vardır?`,
      [`10,240`, `1,620`, `360`, `7,257,600`], 0,
      `Her aksesuar için "dahil/hariç" = 2 seçenek: 4·5·2<sup>9</sup> = 10,240 (Week 2 s.21). 9 yerine 2<sup>9</sup> konur; 4·5·9² ya da 9! alakasızdır.`),
    Q(`Halloween örneği (d): her kategoriden en az bir şey seçilmeli, aksesuar en çok 3 tane (en az 1). Kaç kostüm vardır?`,
      [`2,580`, `2,600`, `10,080`, `540`], 0,
      `4·5·(C(9,1) + C(9,2) + C(9,3)) = 20·(9 + 36 + 84) = 20·129 = 2,580 (Week 2 s.23). 2,600 "hiç aksesuar yok"u (+1) yanlışlıkla ekler.`),
    Q(`Antenna örneği, n = 4, m = 2 (iki bozuk anten): 6 olası diziliş var ve ardışık iki bozuk anten bulunmayan (functional) dizilişler 0110, 0101, 1010'dur. Notlarda önerilen olasılık nedir?`,
      [`1/2`, `1/3`, `2/3`, `1/6`], 0,
      `Functional diziliş sayısı 3, toplam 6 → 3/6 = 1/2 (Week 1 s.31). Olasılık = uygun sayı / toplam sayı.`),
    Q(`(Notlarda yok) Aynı antenna kuralı ile n = 5, m = 2 için olasılık nedir? (Toplam diziliş 10; bozuk iki antenin yan yana olduğu 4 diziliş functional değil.)`,
      [`3/5`, `2/5`, `1/2`, `4/5`], 0,
      `Functional = 10 − 4 = 6 (enumerasyonla doğrulandı); olasılık 6/10 = 3/5. Genel formül C(n − m + 1, m)/C(n, m) = C(4, 2)/C(5, 2) = 6/10.`),
    Q(`(Notlarda yok) Bir iş ya A yöntemiyle (5 yol) ya B yöntemiyle (4 yol) yapılabiliyor; ikisi birden uygulanamaz. Toplam kaç farklı yol vardır?`,
      [`9`, `20`, `54`, `1`], 0,
      `İkisi aynı anda yapılamayan (ayrık) durumlar toplanır: 5 + 4 = 9, tıpkı çift sayı örneğindeki 60 + 96 gibi. Çarpım ardışık aşamalar içindir.`),
    Q(`Basic principle'ın ispatı notlarda nasıl yapılır?`,
      [`Sonuçları (i, j) çiftleri olarak m satır, n sütunlu bir tabloda sıralamak`, `Tümevarımla`, `Venn diyagramıyla`, `DeMorgan yasalarıyla`], 0,
      `Week 1 s.34: (1,1), (1,2), …, (1,n) / … / (m,1), …, (m,n) satırları → m satır, her satırda n eleman → mn sonuç.`)
  ];

  /* ===================================================================== 1.3 */
  PT.content.summaries['1.3'] = `
<h2>1.3 Permütasyonlar (Permutations)</h2>
<p class="note">Ders notu: H1 s.49–64</p>

<h3>Tanım ve n!</h3>
<p><b>Permutation</b> bir nesne kümesinin tamamının ya da bir kısmının <b>sıralı dizilişidir</b>. a, b, c harflerinin permütasyonları: abc, acb, bac, bca, cab, cba → 3·2·1 = 6 (basic principle ile). Genelde n farklı (distinguishable) nesne:</p>
<div class="model">n! = n(n − 1)(n − 2) ··· 2 · 1      (n! = n factorial, 0! = 1)
n farklı nesnenin sıralanışı = n!</div>

<h3>k-permütasyon: n nesneden k'sı sıralı seçilir</h3>
<p>Dört harften ikişer sıralı alınırsa ab, ac, ad, ba, bc, bd, ca, cb, cd, da, db, dc → 4·3 = 12.</p>
<div class="model">P(n, k) = n(n − 1)(n − 2) ··· (n − k + 1) = n! / (n − k)!
Örn. P(4, 2) = 12,   P(10, 3) = 10·9·8 = 720</div>
<p class="note">(Notlarda P(n, k) formülü görsel; standart yazımla yazıldı.)</p>

<h3>Çözümlü örnekler</h3>
<table>
  <tr><th>Soru</th><th>Çözüm</th></tr>
  <tr><td>9 oyunculu beyzbol takımının batting order sayısı</td><td>9! = <b>362,880</b></td></tr>
  <tr><td>6 erkek, 4 kadın sınav sıralaması (ayrı puanlar). (a) tüm sıralamalar (b) erkekler kendi içinde, kadınlar kendi içinde sıralanıyor</td><td>(a) 10! = <b>3,628,800</b>; (b) (6!)(4!) = 720·24 = <b>17,280</b></td></tr>
  <tr><td>10 kitap: 4 matematik, 3 kimya, 2 tarih, 1 dil; aynı konudaki kitaplar bir arada</td><td>Konu sırası 4! kadar; her sıra için 4!·3!·2!·1! → 4! · 4!3!2!1! = <b>6912</b></td></tr>
</table>

<h3>Özdeş nesneli permütasyonlar</h3>
<p>PEPPER: harfler ayırt edilebilir olsaydı (P<sub>1</sub>E<sub>1</sub>P<sub>2</sub>P<sub>3</sub>E<sub>2</sub>R) 6! olurdu. Ama P'ler kendi aralarında (3!) ve E'ler kendi aralarında (2!) yer değiştirince aynı dizilim (PPEPER) elde edilir; yani her dizilim 3!·2! = 12 kez sayılmıştır:</p>
<div class="model">PEPPER: 6! / (3! 2!) = 720 / 12 = <b>60</b>

n nesne, r tür: n<sub>1</sub> özdeş tür-1, …, n<sub>r</sub> özdeş tür-r  (n<sub>1</sub> + … + n<sub>r</sub> = n)
Farklı dizilim sayısı = n! / (n<sub>1</sub>! n<sub>2</sub>! ··· n<sub>r</sub>!)</div>
<p>Satranç turnuvası: 10 yarışmacı, 4 Rus, 3 ABD'li, 2 İngiliz, 1 Brezilyalı; sonuç listesi yalnızca uyrukları sırayla gösteriyor: 10! / (4! 3! 2! 1!) = 3,628,800 / 288 = <b>12,600</b>.</p>

<h3>Circular permutation</h3>
<p>Nesneler çember üzerinde dizilirse, hepsi saat yönünde bir yer kaydığında yeni dizilim oluşmaz. Birini sabitleyip diğerlerini sıralarız: 4 kişilik bridge için 3! = <b>6</b> farklı dizilim.</p>
<div class="model">n nesnenin çember üzerinde dizilişi = (n − 1)!</div>
<p class="note">(Notlarda yok: MISSISSIPPI için 11!/(1! 4! 4! 2!) = 34,650; 7 kişi yuvarlak masada 6! = 720. Enumerasyonla doğrulandı.)</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Sıra önemli</b> → permütasyon. P(n, k) = n!/(n − k)! ve C(n, k) = n!/(k!(n − k)!) farklıdır: C = P / k!. Örn. 20 kişiden sıralı 3 kişi 6840, sırasız 1140.</li>
  <li>Özdeş nesneler varsa n! ile <b>bölmeyi unutma</b>: PEPPER 720 değil 60; satranç sonucu 10! değil 12,600.</li>
  <li>Aynı konudaki kitaplar bir arada örneğinde <b>iki ayrı çarpan</b> vardır: konuların kendi arasındaki sıra (4!) ve her konunun iç sıralaması (4!3!2!1!). 4!3!2!1! = 288 tek başına yetmez (cevap 6912).</li>
  <li>0! = 1 (tanım); 0 değil.</li>
  <li>Çemberde (n − 1)! kullan, n! değil (dönme ile aynı sayılır).</li>
</ul></div>`;

  PT.content.concepts['1.3'] = [
    Q(`0! değeri nedir?`,
      [`0`, `1`, `Tanımsız`, `n`], 1,
      `Week 1 s.51: n! = n(n − 1)···(2)(1) ve özel durum 0! = 1 olarak tanımlanır.`),
    Q(`a, b, c harflerinin kaç farklı sıralı dizilişi (permütasyonu) vardır?`,
      [`3`, `6`, `9`, `8`], 1,
      `n<sub>1</sub>n<sub>2</sub>n<sub>3</sub> = 3·2·1 = 3! = 6: abc, acb, bac, bca, cab, cba (Week 1 s.50).`),
    Q(`9 oyunculu bir beyzbol takımının kaç farklı batting order'ı vardır?`,
      [`9`, `81`, `45`, `362,880`], 3,
      `9 farklı oyuncunun sıralanışı 9! = 362,880 (Week 1 s.53). 81 = 9² yerine koymalı yanılgısıdır.`),
    Q(`6 erkek ve 4 kadından oluşan sınıfta öğrenciler sınav puanına göre sıralanıyor (eşit puan yok). Erkekler yalnızca kendi arasında, kadınlar yalnızca kendi arasında sıralanırsa kaç sıralama vardır?`,
      [`17,280`, `3,628,800`, `744`, `210`], 0,
      `(6!)(4!) = 720·24 = 17,280 (Week 1 s.55). 3,628,800 = 10! (karışık sıralama, şık (a)); 744 = 6! + 4! toplama hatası.`),
    Q(`10 kitaplık raf: 4 matematik, 3 kimya, 2 tarih, 1 dil kitabı; aynı konudaki kitaplar yan yana olacak. Kaç dizilim vardır?`,
      [`6912`, `288`, `1152`, `3,628,800`], 0,
      `Konu sırası 4! = 24 ve her konu sırası için 4!·3!·2!·1! = 288 dizilim → 24·288 = 6912 (Week 1 s.57). 288 konuların sırasını, 1152 = 4·288 ise 4! yerine 4 koymayı gösterir.`),
    Q(`P(10, 3) (10 nesneden sıralı 3 nesne) kaçtır?`,
      [`720`, `1000`, `120`, `30`], 0,
      `P(n, k) = n!/(n − k)! → 10·9·8 = 720. 120 = C(10, 3) (sırasız), 1000 = 10<sup>3</sup> (yerine koymalı).`),
    Q(`k-permütasyon sayısı P(n, k) için hangileri doğrudur?`,
      [`n(n − 1)(n − 2)···(n − k + 1)`, `n! / (n − k)!`, `n! / (k!(n − k)!)`, `n! / k!`], [0, 1],
      `Week 1 s.58: P(n, k) = n(n − 1)···(n − k + 1) = n!/(n − k)!. n!/(k!(n − k)!) sırasız kombinasyon C(n, k)'dir.`),
    Q(`PEPPER sözcüğünün harfleriyle kaç farklı dizilim yazılır?`,
      [`60`, `720`, `120`, `360`], 0,
      `6!/(3! 2!) = 720/12 = 60 (Week 1 s.60). 120 = 6!/3! (E'leri ayırt edilebilir saymak), 360 = 6!/2!.`),
    Q(`PEPPER örneğinde neden 6! yerine 6!/(3! 2!) kullanılır?`,
      [`Her farklı dizilim, 3 özdeş P'nin ve 2 özdeş E'nin kendi aralarındaki 3!·2! yer değiştirmesiyle tam 12 kez sayılmıştır`,
       `Çünkü P'ler ve E'ler yan yana gelemez`,
       `Çünkü R harfi bir kez geçer`,
       `Çünkü harf sayısı 5'tir`], 0,
      `Week 1 s.60: P<sub>1</sub>P<sub>2</sub>E<sub>1</sub>P<sub>3</sub>E<sub>2</sub>R gibi 3!·2! etiketli dizilim aynı PPEPER görünümünü verir.`),
    Q(`10 yarışmacılı satranç turnuvasında 4 Rus, 3 ABD'li, 2 İngiliz, 1 Brezilyalı var. Sonuç listesi yalnızca uyrukları sırayla yazıyorsa kaç farklı sonuç mümkündür?`,
      [`12,600`, `3,628,800`, `151,200`, `288`], 0,
      `10!/(4! 3! 2! 1!) = 3,628,800/288 = 12,600 (Week 1 s.63). 151,200 = 10!/4! (yalnızca Rusları böler), 288 = paydadaki çarpım.`),
    Q(`(Notlarda yok) MISSISSIPPI sözcüğündeki (1 M, 4 I, 4 S, 2 P) harflerle kaç farklı dizilim yazılır?`,
      [`34,650`, `69,300`, `1,663,200`, `39,916,800`], 0,
      `n!/(n<sub>1</sub>!···n<sub>r</sub>!) = 11!/(1! 4! 4! 2!) = 39,916,800/1152 = 34,650. 11! hiç bölmemek, 69,300 = 11!/(4!4!) ise P'leri bölmemektir.`),
    Q(`4 kişi bir masada bridge oynuyor; hepsi saat yönünde bir koltuk kayınca yeni bir dizilim sayılmıyor. Kaç farklı dizilim vardır?`,
      [`24`, `6`, `12`, `3`], 1,
      `Bir kişiyi sabitleyip kalan 3'ü 3! = 6 yolla dizeriz; çember permütasyonu (n − 1)! (Week 1 s.64).`),
    Q(`(Notlarda yok) 7 kişi yuvarlak bir masaya oturacak (dönmeyle aynı olanlar tek sayılıyor). Kaç farklı oturma düzeni vardır?`,
      [`5040`, `720`, `120`, `49`], 1,
      `(n − 1)! = 6! = 720. 5040 = 7! doğrusal dizilişin sayısıdır.`),
    Q(`(Sayı notlarda yok; durum s.49'da anılır) 20 loto biletinden 2'si, çekiliş sırası önemli olacak şekilde ve yerine konmadan çekiliyor. Kaç farklı sonuç vardır?`,
      [`380`, `190`, `400`, `40`], 0,
      `Sıralı seçim → P(20, 2) = 20·19 = 380. 190 = C(20, 2) sırasız, 400 = 20² yerine koymalı.`),
    Q(`n ≥ 1 için (n + 1)! / (n − 1)! ifadesi neye eşittir? (Notlarda yok.)`,
      [`n(n + 1)`, `n<sup>2</sup> − 1`, `n + 1`, `2n`], 0,
      `(n + 1)! = (n + 1)·n·(n − 1)! olduğundan oran n(n + 1)'dir (örn. n = 3: 4!/2! = 12 = 3·4).`)
  ];

  /* ===================================================================== 1.4 */
  PT.content.summaries['1.4'] = `
<h2>1.4 Kombinasyonlar ve binom teoremi (Combinations, Binomial theorem)</h2>
<p class="note">Ders notu: H1 s.65–76</p>

<h3>Combination vs permutation</h3>
<p><b>Combination:</b> n nesneden r nesnenin <b>sırası önemsiz</b> seçilmesi. Notlardaki benzetme (H1 s.66): "meyve salatası elma, üzüm ve muz karışımıdır" — sıra önemsiz → <b>combination</b>; "kasanın şifresi 472" — 724 veya 247 açmaz, sıra önemli → <b>permutation</b>.</p>
<div class="model">C(n, r) = n! / (r!(n − r)!) = P(n, r) / r!        (n ≥ r ≥ 0)
Her r'li grup r! farklı sırayla P(n, r)'de sayılmıştır; r! ile bölünür.

Simetri:   C(n, r) = C(n, n − r)
Pascal:    C(n, r) = C(n − 1, r − 1) + C(n − 1, r),     1 ≤ r ≤ n</div>
<p class="note">(Notlarda formüller görsel; standart yazımla yazıldı. C(n, r) notlarda (n r) biçiminde.)</p>

<h3>Çözümlü örnekler (notlardaki)</h3>
<ul>
  <li><b>20 kişiden 3 kişilik komite:</b> C(20, 3) = (20·19·18)/(3·2·1) = <b>1140</b>.</li>
  <li><b>5 kadın, 7 erkekten 2 kadın + 3 erkek komite:</b> C(5, 2)·C(7, 3) = 10 · 35 = <b>350</b>.</li>
  <li><b>2 erkek küs (birlikte yer almak istemiyor):</b> 3 erkeklik C(7, 3) = 35 grubun, ikisi de küs erkekleri içerenleri C(2, 2)·C(5, 1) = 5; geriye 35 − 5 = 30 grup. Kadınlar için C(5, 2) = 10 yol → 30 · 10 = <b>300</b> komite. (Kontrol: yasak komite sayısı 5 · 10 = 50, 350 − 50 = 300.)</li>
</ul>

<h3>Örnek: C(13,5) + 2·C(13,6) + C(13,7) = C(n, r) ise n, r?</h3>
<div class="model">C(13,5) + C(13,6) = C(14,6)
C(13,6) + C(13,7) = C(14,7)
C(14,6) + C(14,7) = C(15,7)      →  <b>n = 15, r = 7</b>
Kontrol: 1287 + 2·1716 + 1716 = 6435 = C(15, 7)</div>
<p>(C(15, 8) = C(15, 7) olduğundan r = 8 de aynı değeri verir; notlardaki cevap n = 15, r = 7.)</p>

<h3>Binomial theorem</h3>
<p>C(n, k) değerleri, binom teoremindeki yerleri nedeniyle <b>binomial coefficients</b> olarak anılır. İki ispat yolu: matematiksel tümevarım ve combinatorial argüman (kitaba bakınız).</p>
<div class="model">(x + y)<sup>n</sup> = Σ<sub>k=0..n</sub> C(n, k) x<sup>k</sup> y<sup>n−k</sup>      (n + 1 terim)</div>
<ul>
  <li><b>(x + y)<sup>3</sup></b> = C(3,0)x<sup>0</sup>y<sup>3</sup> + C(3,1)x<sup>1</sup>y<sup>2</sup> + C(3,2)x<sup>2</sup>y<sup>1</sup> + C(3,3)x<sup>3</sup>y<sup>0</sup> = y<sup>3</sup> + 3xy<sup>2</sup> + 3x<sup>2</sup>y + x<sup>3</sup> (H1 s.75).</li>
  <li><b>n elemanlı bir kümenin alt küme sayısı:</b> k elemanlı C(n, k) alt küme vardır; toplam Σ<sub>k=0..n</sub> C(n, k) = (1 + 1)<sup>n</sup> = <b>2<sup>n</sup></b> (H1 s.76).</li>
</ul>
<p class="note">(Notlarda yok: (x + y)<sup>5</sup>'te x<sup>3</sup>y<sup>2</sup> katsayısı C(5, 3) = 10.)</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li>Önce <b>sıra önemli mi?</b> sor: komite, el seçimi → C(n, r); sıralama, şifre, derece → P(n, r) veya n!. Örn. C(20, 3) = 1140 ama P(20, 3) = 6840.</li>
  <li>Küs/yasak koşulunda <b>seçenek hesabını tek tek çıkar</b>: yasak komiteler = (küs ikisi + 1 başka erkek) × kadın seçimi = 5·10 = 50 (350 − 50 = 300). Yalnızca 5 veya 35 çıkarmak 345 ya da 315 verir (yanlış).</li>
  <li>Pascal özdeşliğinde üstler toplanır: C(13,5) + C(13,6) = C(14,6), "alt" indeks 5 + 6 değil. Toplamda katsayı 2 varsa iki adımda birleştir.</li>
  <li>Binom teoreminde terimler n + 1 tanedir (k = 0, …, n) ve üslerin toplamı her terimde n'dir; C(n, 2) = n(n − 1)/2, n(n − 1) değil.</li>
  <li>C(n, r) = C(n, n − r) simetrisinden C(20, 17) = C(20, 3) = 1140; büyük r'li hesapta daha küçük olanı kullan.</li>
</ul></div>`;

  PT.content.concepts['1.4'] = [
    Q(`Hangileri notlardaki ayrıma göre <b>combination</b>, hangileri <b>permutation</b> olarak ele alınır? Doğru eşleştirmeleri seçin.`,
      [`Meyve salatası (elma, üzüm, muz): sıra önemsiz → combination`, `Kasa şifresi 472: sıra önemli → permutation`,
       `Komiteye 3 kişi seçmek: permutation`, `Yarış sıralaması: combination`], [0, 1],
      `Week 1 s.66: sıra önemli değilse combination, önemliyse permutation. Komite sırasızdır (combination); sıralama ise permütasyondur.`),
    Q(`20 kişiden 3 kişilik bir komite kaç farklı biçimde kurulabilir?`,
      [`1140`, `6840`, `190`, `60`], 0,
      `C(20, 3) = 20·19·18/(3·2·1) = 1140 (Week 1 s.68). 6840 = P(20, 3) sıralı seçim; 190 = C(20, 2).`),
    Q(`P(n, r) ile C(n, r) arasındaki oran P(n, r) / C(n, r) nedir?`,
      [`r!`, `(n − r)!`, `n!`, `1`], 0,
      `C(n, r) = P(n, r)/r!: her r'li grup r! farklı sırada P(n, r) içinde sayılır. Örn. P(20,3)/C(20,3) = 6840/1140 = 6 = 3!.`),
    Q(`5 kadın ve 7 erkek arasından 2 kadın ve 3 erkekten oluşan kaç komite kurulabilir?`,
      [`350`, `45`, `792`, `4200`], 0,
      `C(5, 2)·C(7, 3) = 10·35 = 350 (Week 1 s.70). 45 = 10 + 35 toplamı, 792 = C(12, 5) kısıtsız, 4200 = P(5,2)·P(7,3) sıralı seçim.`),
    Q(`Aynı soruda (5 kadın, 7 erkek; 2 kadın + 3 erkek) erkeklerden ikisi birlikte komitede yer almak istemiyor. Kaç komite vardır?`,
      [`300`, `345`, `315`, `30`], 0,
      `Küs ikisini içeren 3'lü erkek grupları C(2,2)·C(5,1) = 5, toplam 35 → 30 uygun erkek grubu; × C(5,2) = 10 kadın → 300 (Week 1 s.70). 30 yalnızca erkek grubu sayısıdır.`),
    Q(`C(20, 17) kaçtır?`,
      [`1140`, `6840`, `20`, `3`], 0,
      `Simetri: C(n, r) = C(n, n − r) → C(20, 17) = C(20, 3) = 1140 (Week 1 s.71).`),
    Q(`Pascal özdeşliğine göre C(13, 5) + C(13, 6) neye eşittir?`,
      [`C(14, 6)`, `C(14, 5)`, `C(26, 11)`, `C(13, 11)`], 0,
      `C(n, r) = C(n − 1, r − 1) + C(n − 1, r) ile n = 14, r = 6: C(14, 6) = 3003 = 1287 + 1716. C(14, 5) = 2002 olurdu.`),
    Q(`C(13,5) + 2·C(13,6) + C(13,7) = C(n, r) ise (r ≤ n/2 olan, notlardaki çözümü veren) n ve r nedir?`,
      [`n = 15, r = 7`, `n = 15, r = 6`, `n = 14, r = 7`, `n = 27, r = 18`], 0,
      `Pascal iki kez: C(14,6) + C(14,7) = C(15,7) = 6435 (Week 1 s.73). C(15,6) = 5005, C(14,7) = 3432. (C(15,8) de 6435'tir; simetri.)`),
    Q(`Binomial theorem'e göre (x + y)<sup>3</sup> açılımı hangisidir?`,
      [`x<sup>3</sup> + 3x<sup>2</sup>y + 3xy<sup>2</sup> + y<sup>3</sup>`, `x<sup>3</sup> + y<sup>3</sup>`, `x<sup>3</sup> + 2x<sup>2</sup>y + 2xy<sup>2</sup> + y<sup>3</sup>`, `x<sup>3</sup> + 6x<sup>2</sup>y + 6xy<sup>2</sup> + y<sup>3</sup>`], 0,
      `Katsayılar C(3, 0) = 1, C(3, 1) = 3, C(3, 2) = 3, C(3, 3) = 1 (Week 1 s.75). x<sup>3</sup> + y<sup>3</sup> orta terimleri unutur.`),
    Q(`6 elemanlı bir kümenin tüm alt kümelerinin sayısı, Σ<sub>k=0..6</sub> C(6, k), kaçtır?`,
      [`64`, `36`, `720`, `128`], 0,
      `Binom teoremiyle x = y = 1: Σ C(n, k) = (1 + 1)<sup>n</sup> = 2<sup>n</sup> → 2<sup>6</sup> = 64 (Week 1 s.76). 128 = 2<sup>7</sup>.`),
    Q(`(x + y)<sup>n</sup> binom açılımında kaç terim vardır?`,
      [`n`, `n + 1`, `2<sup>n</sup>`, `n!`], 1,
      `k = 0, 1, …, n için toplam n + 1 terim vardır (Week 1 s.74); (x + y)<sup>3</sup>'te 4 terim.`),
    Q(`(Notlarda yok) (x + y)<sup>5</sup> açılımında x<sup>3</sup>y<sup>2</sup> teriminin katsayısı kaçtır?`,
      [`10`, `20`, `5`, `32`], 0,
      `Katsayı C(5, 3) = C(5, 2) = 10. 32 = 2<sup>5</sup> tüm katsayıların toplamıdır.`),
    Q(`Hangi eşitlikler her n için doğrudur?`,
      [`C(n, 0) = C(n, n) = 1`, `C(n, 1) = n`, `C(n, 2) = n(n − 1)`, `C(n, r) = C(n, r + 1)`], [0, 1],
      `Boş seçim ve hepsini seçme tek biçimdedir; bir elemanı n yolla seçeriz. C(n, 2) = n(n − 1)/2 (sıralı P(n,2) n(n−1)'dir); C(n, r) = C(n, n − r) simetrisi r + 1 ile değil n − r ile ilgilidir.`),
    Q(`C(n, r) = P(n, r)/r! formülünde r! ile bölmenin nedeni nedir?`,
      [`Seçilen r nesnenin her grubu P(n, r) içinde r! farklı sırayla sayılmıştır`, `Çünkü n! her zaman r!'den büyüktür`, `Çünkü nesneler özdeştir`, `Çünkü seçim yerine koymalıdır`], 0,
      `Sıra önemsizse aynı r'li grubun r! sıralaması tek combination'dır; örn. {a, b, c} grubu 3! = 6 permütasyon verir.`)
  ];

  /* =================================================================== CHEATSHEET */
  PT.content.cheatsheet += `
<h2>Bölüm 1a · Örnek uzay, temel sayma, permütasyon, kombinasyon</h2>

<h3>1.1 Örnek uzay ve olaylar</h3>
<div class="model">Event = S'nin alt kümesi · ∅ = null event · S<sup>c</sup> = ∅
EF = ∅  ⇔  mutually exclusive      E ⊂ F: E oluşursa F oluşur
(E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup>        (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup>      (DeMorgan: ∪ ↔ ∩)
(E ∪ F)G = EG ∪ FG      EF ∪ G = (E ∪ G)(F ∪ G)
İki zar: |S| = 36 · "toplam 7" = 6 sonuç · iki para: S = {HH, HT, TH, TT}
Exercise 1: iki eşit kök → E = {(a, b, c) | b<sup>2</sup> − 4ac = 0} ⊂ S, a ≠ 0</div>

<h3>1.2 Temel sayma prensibi</h3>
<div class="model">n<sub>1</sub> · n<sub>2</sub> · … · n<sub>r</sub>   (ardışık aşamalar: çarpma; ayrık durumlar: toplama)
Plaka 3 harf + 4 rakam: 26³·10⁴ = 175,760,000 · tekrarsız: 26·25·24·10·9·8·7 = 78,624,000
0/1 fonksiyon: 2<sup>n</sup> · çift dört basamaklı (0,1,2,5,6,9): 60 + 96 = 156
Halloween (4, 5, 9): (a) 180 · (b) 5·6·10 = 300 · (c) 4·5·2<sup>9</sup> = 10,240 · (d) 4·5·(9 + 36 + 84) = 2,580</div>

<h3>1.3 Permütasyonlar</h3>
<table>
  <tr><th>Durum</th><th>Formül</th><th>Örnek</th></tr>
  <tr><td>n farklı nesne sıralanışı</td><td>n! (0! = 1)</td><td>9! = 362,880</td></tr>
  <tr><td>n'den k sıralı</td><td>P(n, k) = n!/(n − k)!</td><td>P(10, 3) = 720</td></tr>
  <tr><td>Özdeşler (n<sub>1</sub>, …, n<sub>r</sub>)</td><td>n! / (n<sub>1</sub>! ··· n<sub>r</sub>!)</td><td>PEPPER 60 · satranç 12,600</td></tr>
  <tr><td>Çember</td><td>(n − 1)!</td><td>Bridge (4 kişi): 3! = 6</td></tr>
  <tr><td>Gruplar bir arada</td><td>(grup sayısı)! · ∏ (grup içi)!</td><td>4!·4!3!2!1! = 6912; 6 E / 4 K ayrı: 6!4! = 17,280</td></tr>
</table>

<h3>1.4 Kombinasyonlar ve binom teoremi</h3>
<div class="model">C(n, r) = n! / (r!(n − r)!) = P(n, r)/r!      C(n, r) = C(n, n − r)
Pascal: C(n, r) = C(n − 1, r − 1) + C(n − 1, r)
C(20, 3) = 1140 · C(5,2)C(7,3) = 350 · küs 2 erkek: 30·10 = 300
C(13,5) + 2C(13,6) + C(13,7) = C(15, 7) = 6435
(x + y)<sup>n</sup> = Σ<sub>k=0..n</sub> C(n, k) x<sup>k</sup> y<sup>n−k</sup> · Σ C(n, k) = 2<sup>n</sup> (alt küme sayısı)</div>
`;
})();
