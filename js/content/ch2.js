/* Bölüm 2 · Olasılığın aksiyomları — konular 2.1–2.5: özet + kavram soruları + formül kartı bölümü.
   Düz <script> (ES module yok); window.PT.content'e ekler. cheatsheet.js bu dosyadan ÖNCE yüklenmiş olmalı.
   Kaynak: END252E ders notları — Week2 s.56–114 (H2), Week3 s.1–35 (H3), Week4 s.1–4 (H4).
   Notlarda: aksiyomlar, Prop 4.1–4.4, Prop 6.1 ve çözümlü örnekler (zarlar, toplu iğne/top çekilişleri, evli çiftler, komite, özel top,
   doğum günü, şapka problemi) görsel olarak verilmiştir; formüller standart yazımla yeniden yazılmıştır.
   Alıştırma sayfalarında (H2 s.98–109, H3 s.16–28) yalnızca SORULAR vardır; oradaki çözümler bu dosyada yazarın hesabıdır
   ve her biri node ile (formül + kaba kuvvet/enumerasyon) doğrulanıp "(notlarda yok)" diye etiketlenmiştir. */
(function () {
  const PT = window.PT;

  /* ===================================================================================================== 2.1 */
  PT.content.summaries['2.1'] = `
<h2>2.1 Olasılığın tanımı ve aksiyomları (Axioms of Probability)</h2>
<p class="note">Ders notu: H2 s.56–64, 113–114 (Week 3 s.1–5 ve Week 4 s.3–4'te tekrar)</p>

<h3>Göreli frekans (relative frequency) tanımı ve sorunu</h3>
<p>Bir deney, S örnek uzayıyla, <b>tamamen aynı koşullarda</b> tekrar tekrar yapılsın. Her E olayı için n(E), ilk n tekrarda E'nin gerçekleştiği sayı olsun. Olasılık, E'nin <b>limit göreli frekansı</b> (limiting relative frequency) olarak tanımlanır:</p>
<div class="model">P(E) = lim<sub>n→∞</sub> n(E) / n
(notlarda görsel; standart yazımla yazıldı)</div>
<p>Sezgisel olarak çekici ve her zaman akılda tutulmalı, ama <b>ciddi bir kusuru var</b>: n(E)/n'in bir sabite yakınsayacağını ve deney ikinci kez tekrarlansa <b>aynı limiti</b> vereceğini nereden biliyoruz? Örneğin madeni para atışında ilk n atıştaki tura oranının n büyürken bir değere yaklaşacağı ve ikinci seride aynı değere gideceği kendiliğinden bilinmez. Savunucular yakınsamanın bir <b>varsayım / aksiyom</b> olduğunu söyler; ama notlara göre bu "olağanüstü karmaşık bir varsayım"dır.</p>

<h3>Modern aksiyomatik yaklaşım</h3>
<p>Daha makul olan, <b>daha basit ve apaçık aksiyomlar</b> varsaymak ve sabit limit frekansın varlığını bunlardan <b>ispatlamaya</b> çalışmaktır. Ders kitabının benimsediği yaklaşım budur: S'nin her E olayı için P(E) sayısının var olduğunu ve şu üç aksiyomu sağladığını varsayarız:</p>
<div class="model">Axiom 1:  0 ≤ P(E) ≤ 1
Axiom 2:  P(S) = 1
Axiom 3:  E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j) olan her E<sub>1</sub>, E<sub>2</sub>, … dizisi için
          P( ∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub> ) = Σ<sub>i=1</sub><sup>∞</sup> P(E<sub>i</sub>)</div>
<ul>
  <li><b>Axiom 1:</b> deney sonucunun E'de olma olasılığı 0 ile 1 arasında bir sayıdır.</li>
  <li><b>Axiom 2:</b> olasılık 1 ile sonuç S'nin bir noktasıdır.</li>
  <li><b>Axiom 3:</b> ayrık (mutually exclusive) olayların birleşiminin olasılığı olasılıkların toplamıdır; bu <b>sayılabilir sonsuz</b> dizi için de geçerlidir.</li>
</ul>
<p><b>P(∅) = 0 (notlarda s.61):</b> E<sub>1</sub> = S ve i &gt; 1 için E<sub>i</sub> = ∅ alalım. Olaylar ayrıktır ve ∪E<sub>i</sub> = S olduğundan Axiom 3'ten P(S) = Σ P(E<sub>i</sub>) = P(S) + Σ<sub>i≥2</sub> P(∅). Buradan Σ<sub>i≥2</sub> P(∅) = 0, yani <b>P(∅) = 0</b>. Bu sonuç sonlu toplamsallığın da aksiyomlardan çıkmasını sağlar.</p>

<h3>Örnekler (notlarda s.62–63)</h3>
<ul>
  <li><b>Adil para:</b> tura ile yazının eşit olasılıklı olduğu varsayılırsa P({H}) = P({T}) = 1/2.</li>
  <li><b>Hileli para:</b> tura, yazıdan 2 kat olası kabul edilirse P({H}) = 2/3, P({T}) = 1/3 (toplam 1 olmalı: Axiom 2 + Axiom 3).</li>
  <li><b>Zar:</b> altı yüzün de eşit olasılıklı olduğu varsayılırsa P({i}) = 1/6. Axiom 3'ten <b>P(çift) = P({2,4,6}) = 1/6 + 1/6 + 1/6 = 3/6 = 1/2</b>.</li>
  <li><b>Para iki kez atılıyor, en az bir tura olasılığı?</b> Notlarda soru var, çözüm sayfası boş. S = {HH, HT, TH, TT} dört eşit olasılıklı sonuç kabul edilirse (notlarda yok): P(en az bir H) = 3/4 (TT dışındaki üç sonuç). Aynı değer, simetriden dolayı "en az bir yazı" için de geçerlidir.</li>
</ul>

<h3>Teknik not ve öznel (subjective) yorum</h3>
<p><b>Technical remark (s.64):</b> örnek uzay <b>sayılamaz sonsuz</b> ise P(E) yalnızca <b>ölçülebilir (measurable)</b> olaylar sınıfı için tanımlanır; pratikte ilgilendiğimiz bütün olaylar ölçülebilirdir, bu kısıtlama bizi ilgilendirmez.</p>
<p><b>Olasılık bir inanç ölçüsü (measure of belief) olarak (s.113–114):</b> "Shakespeare'in Hamlet'i yazmış olması %90 olasıdır" ya da "Oswald'ın tek başına hareket etmiş olması olasılığı 0.8'dir" gibi ifadeler tekrarlanabilir bir deneyin frekansını değil, kişinin <b>inanç derecesini</b> ölçer: <b>personal / subjective view</b>. İnanç dereceleri de aksiyomları sağlamalıdır: Julius Caesar'ı Shakespeare'in yazmış olmasından %70, Marlowe'un yazmış olmasından %10 eminsek, ikisinden birinin yazmış olmasından %80 eminizdir. Yani olasılığı frekans ya da inanç olarak yorumlasak da <b>matematiksel özellikleri değişmez</b>.</p>

<div class="warnbox"><b>Sınav tuzakları:</b>
<ul>
  <li>Axiom 3 yalnızca <b>ayrık</b> (E<sub>i</sub>E<sub>j</sub> = ∅) olaylar içindir; ayrık olmayan olaylarda P(E ∪ F) = P(E) + P(F) <b>genelde yanlıştır</b> (düzeltme terimi 2.2'de).</li>
  <li>P(E) = 0 olması E = ∅ demek değildir; yalnızca tersi kesindir: P(∅) = 0.</li>
  <li>Para iki kez atılınca "0, 1 ya da 2 tura" üç sonucu eşit olasılıklı <b>değildir</b>; eşit olasılıklı olanlar HH, HT, TH, TT'dir.</li>
  <li>Toplamı 1'i aşan ya da negatif atamalar (örn. P(H) = 0.5, P(T) = 0.6) aksiyomları bozar: Axiom 2 ile Axiom 3 birlikte P(H) + P(T) = 1 ister.</li>
  <li>Bu aksiyomlar <b>limit frekansın varlığını varsaymaz</b>; limit frekans modern yaklaşımda bir sonuç olarak beklenir.</li>
</ul></div>
`;

  PT.content.concepts['2.1'] = [
    {
      q: `Olasılığın <b>göreli frekans (relative frequency)</b> tanımının notlarda vurgulanan ciddi kusuru hangisidir?`,
      options: [
        `n(E)/n oranının, deneyin her tekrar dizisi için aynı sabit limite yakınsayacağı baştan bilinmez; bu bir varsayım (aksiyom) olarak kabul edilmek zorunda kalır`,
        `Limit her zaman 1/2 çıkar, bu yüzden yalnızca simetrik deneylerde kullanılabilir`,
        `n(E) negatif değer alabilir`,
        `Tanım yalnızca sonlu örnek uzaylarda anlamlıdır`,
      ],
      answer: 0,
      explain: `Week 2 s.57: "How do we know that n(E)/n will converge to some constant limiting value that will be the same for each possible sequence of repetitions?" Yakınsamanın varlığı ve tekrar dizisinden bağımsızlığı kanıtlanmış değil, varsayılıyor.`,
    },
    {
      q: `Derste (Ross) benimsenen <b>modern aksiyomatik yaklaşım</b> nasıl özetlenir?`,
      options: [
        `P(E) = n(E)/n'i tanım olarak alıp yakınsamayı bir aksiyom saymak`,
        `Yalnızca eşit olasılıklı örnek uzaylarda P(E) = |E|/|S| tanımını kullanmak`,
        `Her olay için bir P(E) sayısının var olduğunu ve üç aksiyomu sağladığını varsaymak; sabit limit frekansın varlığını bunlardan türetmeye çalışmak`,
        `Olasılığı yalnızca bir kişinin inanç derecesi olarak tanımlamak`,
      ],
      answer: 2,
      explain: `Week 2 s.58: daha basit ve apaçık aksiyomlar varsayılıp limit frekansın varlığı bunlardan ispatlanmaya çalışılır; ders kitabının yaklaşımı budur.`,
    },
    {
      q: `<b>Axiom 1</b> (0 ≤ P(E) ≤ 1) ile tutarlı olarak bir olayın olasılığı olabilecek değerler hangileridir? (Birden fazla doğru olabilir.)`,
      options: [`−0.1`, `0`, `1`, `1.2`, `0.35`],
      answer: [1, 2, 4],
      explain: `Axiom 1 olasılığı [0, 1] aralığına koyar: 0, 1 ve 0.35 uygundur; negatif ya da 1'den büyük değerler aksiyomu bozar. (Week 2 s.59–60)`,
    },
    {
      q: `Axiom 3'teki "<b>mutually exclusive</b>" koşulu matematiksel olarak neyi ifade eder?`,
      options: [
        `E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j)`,
        `E<sub>i</sub> = E<sub>j</sub> (i ≠ j)`,
        `P(E<sub>i</sub>) = P(E<sub>j</sub>) (i ≠ j)`,
        `∪E<sub>i</sub> = ∅`,
      ],
      answer: 0,
      explain: `Axiom 3: "events for which E<sub>i</sub>E<sub>j</sub> = Ø when i ≠ j" (Week 2 s.59). İkişer ikişer kesişimleri boş olan olaylar ayrıktır.`,
    },
    {
      q: `Notlarda <b>P(∅) = 0</b> nasıl gösterilir?`,
      options: [
        `Axiom 1'den: 0 ≤ P(∅) ≤ 1 olduğundan P(∅) = 0 olmak zorundadır`,
        `E<sub>1</sub> = S ve i &gt; 1 için E<sub>i</sub> = ∅ dizisine Axiom 3 uygulanır: P(S) = P(S) + Σ<sub>i≥2</sub> P(∅), dolayısıyla Σ<sub>i≥2</sub> P(∅) = 0 ve P(∅) = 0`,
        `Boş olay hiç gerçekleşmediği için olasılığı tanım gereği 0 alınır, ispat gerekmez`,
        `P(S) = 0 varsayılarak çelişkiye ulaşılır`,
      ],
      answer: 1,
      explain: `Week 2 s.61: ayrık dizi S, ∅, ∅, … için Axiom 3 P(S) = P(S) + Σ P(∅) verir; sonsuz toplam 0 olabilmesi için P(∅) = 0 gerekir. Axiom 1 yalnızca 0 ile 1 arasında bir sınır verir, 0 olduğunu kanıtlamaz.`,
    },
    {
      q: `Hileli bir paranın turası yazıdan <b>2 kat</b> olası kabul ediliyor. P({H}) kaçtır?`,
      options: [`1/2`, `1/3`, `3/4`, `2/3`],
      answer: 3,
      explain: `P({H}) = 2P({T}) ve P({H}) + P({T}) = 1 (Axiom 2 + 3) ⇒ 3P({T}) = 1 ⇒ P({T}) = 1/3, P({H}) = 2/3. (Week 2 s.62)`,
    },
    {
      q: `Adil zarda P(çift) = P({2,4,6}) = 1/6 + 1/6 + 1/6 = 1/2 toplamı hangi aksiyoma dayanır?`,
      options: [
        `Axiom 1`,
        `Axiom 3 (ayrık olayların birleşiminin olasılığı toplamdır)`,
        `Axiom 2`,
        `Hiçbir aksiyoma; bu yalnızca sezgisel bir kuraldır`,
      ],
      answer: 1,
      explain: `{2}, {4}, {6} ayrık olaylardır; çift gelme olayı bunların birleşimidir, dolayısıyla Axiom 3 ile olasılıklar toplanır. (Week 2 s.62)`,
      keepOrder: true,
    },
    {
      q: `Adil bir para <b>iki kez</b> atılıyor. En az bir tura gelme olasılığı kaçtır? (S = {HH, HT, TH, TT} eşit olasılıklı; notlarda çözüm yok.)`,
      options: [`3/4`, `2/3`, `1/2`, `1/4`],
      answer: 0,
      explain: `TT dışındaki üç sonuç uygundur: 3/4. 2/3 cevabı, "0, 1, 2 tura" sonuçlarını eşit olasılıklı sanmaktan gelir; oysa 1 tura iki sonuçla (HT, TH) gerçekleşir. (Week 2 s.63)`,
    },
    {
      q: `<b>Technical remark</b> (Week 2 s.64) ne söyler?`,
      options: [
        `Örnek uzay sayılamaz sonsuz ise P(E) yalnızca ölçülebilir (measurable) olaylar için tanımlıdır; pratikte ilgilendiğimiz tüm olaylar ölçülebilirdir`,
        `Her örnek uzayda en az bir olayın olasılığı tanımsızdır`,
        `Olasılık yalnızca sonlu örnek uzaylarda tanımlanabilir`,
        `Ölçülebilir olaylar aksiyomları sağlamak zorunda değildir`,
      ],
      answer: 0,
      explain: `Notlar: örnek uzay sayılamaz sonsuz küme olduğunda P(E) ölçülebilir olaylar sınıfı için tanımlanır ve pratik ilgi alanındaki tüm olaylar ölçülebilirdir; kısıtlama bizi ilgilendirmez.`,
    },
    {
      q: `Julius Caesar'ı Shakespeare'in yazmış olmasından %70, Marlowe'un yazmış olmasından %10 emin olan birinin "ikisinden biri" için inanç derecesi, aksiyomlarla tutarlı olarak kaç olmalıdır? (Marlowe ve Shakespeare aynı anda yazar olamaz.)`,
      options: [`%7`, `%60`, `%80`, `%70`],
      answer: 2,
      explain: `İnanç dereceleri de aksiyomları sağlamalıdır; iki ayrık seçeneğin toplamı alınır: 70 + 10 = %80. (Week 2 s.114)`,
    },
    {
      q: `"Oswald'ın tek başına hareket etmiş olma olasılığı 0.8'dir" ifadesi notlara göre nasıl yorumlanır?`,
      options: [
        `Aynı olay çok kez tekrarlansa 100 olayın 80'inde Oswald tek başına hareket eder`,
        `Kişinin kendi inanç derecesinin bir ölçüsü: personal (subjective) view of probability`,
        `Olasılık aksiyomları bu tür ifadelere uygulanamaz`,
        `Bu bir limit göreli frekanstır`,
      ],
      answer: 1,
      explain: `Week 2 s.113: bu olasılıklar "measures of the individual's degree of belief"; tekrarlanamayan olaylar için frekans anlamı yoktur. Bu görüşe personal/subjective view denir.`,
    },
    {
      q: `Aşağıdaki ifadelerden hangileri <b>doğrudur</b>? (Birden fazla doğru olabilir.)`,
      options: [
        `Axiom 2'ye göre P(S) = 1`,
        `Axiom 1'e göre boş olmayan her olayın olasılığı pozitif olmak zorundadır`,
        `Axiom 3, sayılabilir sonsuz ayrık olay dizileri için de toplamsallığı verir`,
        `Herhangi iki E, F olayı için P(E) + P(F) = 1`,
      ],
      answer: [0, 2],
      explain: `Axiom 2 ve Axiom 3 doğru aktarılmıştır. Axiom 1 yalnızca 0 ≤ P(E) ≤ 1 der (pozitiflik şartı koymaz); P(E) + P(F) = 1 ise yalnızca F = E<sup>c</sup> gibi özel durumlarda olur.`,
    },
    {
      q: `Bir paraya P({H}) = 0.5 ve P({T}) = 0.6 atanıyor. Aksiyomlardan hangisi ihlal edilir?`,
      options: [
        `Axiom 1 (değerlerden biri 1'i aşıyor)`,
        `Axiom 2, Axiom 3 ile birlikte: P(S) = P({H}) + P({T}) = 1.1 ≠ 1`,
        `Hiçbir aksiyom ihlal edilmez; atama geçerlidir`,
        `Axiom 3 tek başına, çünkü H ve T ayrık değildir`,
      ],
      answer: 1,
      explain: `H ve T ayrık olduğundan P(S) = P({H} ∪ {T}) = 0.5 + 0.6 = 1.1; Axiom 2 ise P(S) = 1 ister. Her iki değer de [0, 1] içindedir (Axiom 1 ihlal edilmez).`,
    },
    {
      q: `S = {a, b, c} ve aksiyomlar geçerli. P({a}) = 0.5, P({b}) = 0.3 ise P({c}) kaçtır?`,
      options: [`0.15`, `0.8`, `0.2`, `1.8`],
      answer: 2,
      explain: `Axiom 3 ile P(S) = 0.5 + 0.3 + P({c}) ve Axiom 2'den P(S) = 1 ⇒ P({c}) = 0.2.`,
    },
  ];

  /* ===================================================================================================== 2.2 */
  PT.content.summaries['2.2'] = `
<h2>2.2 Temel önermeler ve inclusion–exclusion</h2>
<p class="note">Ders notu: H2 s.65–76; H3 s.29–30 (Proposition 4.1–4.4, Theoretical Exercises)</p>

<h3>Proposition 4.1 · 4.2 · 4.3</h3>
<div class="model">Prop 4.1:  P(E<sup>c</sup>) = 1 − P(E)
Prop 4.2:  E ⊂ F  ⇒  P(E) ≤ P(F)
Prop 4.3:  P(E ∪ F) = P(E) + P(F) − P(EF)
Ayrıca:    P(E<sup>c</sup>F) = P(F) − P(EF)    ve    P(EF<sup>c</sup>) = P(E) − P(EF)</div>
<ul>
  <li><b>4.1:</b> E ve E<sup>c</sup> ayrık, E ∪ E<sup>c</sup> = S olduğundan 1 = P(S) = P(E) + P(E<sup>c</sup>). Örnek: turanın olasılığı 3/8 ise yazının olasılığı 5/8.</li>
  <li><b>4.2:</b> E ⊂ F ise F = E ∪ E<sup>c</sup>F (ayrık) ⇒ P(F) = P(E) + P(E<sup>c</sup>F) ≥ P(E). Örnek: zarda 1 gelme olasılığı ≤ tek gelme olasılığı.</li>
  <li><b>4.3:</b> E ∪ F = E ∪ E<sup>c</sup>F (ayrık) ve F = EF ∪ E<sup>c</sup>F; yani P(E ∪ F) = P(E) + P(E<sup>c</sup>F) ve P(E<sup>c</sup>F) = P(F) − P(EF). Venn (Figure 2.5): I = EF<sup>c</sup>, II = EF, III = E<sup>c</sup>F; P(E ∪ F) = P(I) + P(II) + P(III) = P(E) + P(F) − P(II). EF'yi iki kez saymamak için çıkarıyoruz.</li>
</ul>

<h3>Çözümlü örnekler</h3>
<ul>
  <li><b>Kitaplar (s.71–72):</b> J tatilde iki kitap götürüyor: P(B<sub>1</sub>) = .5, P(B<sub>2</sub>) = .4, P(B<sub>1</sub>B<sub>2</sub>) = .3. P(B<sub>1</sub> ∪ B<sub>2</sub>) = .5 + .4 − .3 = .6; ikisini de beğenmeme olasılığı P(B<sub>1</sub><sup>c</sup>B<sub>2</sub><sup>c</sup>) = P((B<sub>1</sub> ∪ B<sub>2</sub>)<sup>c</sup>) = 1 − .6 = <b>.4</b>.<br>Tam bir kitabı beğenme olasılığı (notlarda yok): P(B<sub>1</sub>) + P(B<sub>2</sub>) − 2P(B<sub>1</sub>B<sub>2</sub>) = .9 − .6 = .3.</li>
  <li><b>Zar: çift veya asal (s.73):</b> çift = {2,4,6}, asal = {2,3,5}, kesişim = {2}. P = 3/6 + 3/6 − 1/6 = <b>5/6</b> (birleşim {2,3,4,5,6}).</li>
</ul>

<h3>Üç olay ve genel inclusion–exclusion (Proposition 4.4)</h3>
<div class="model">P(A ∪ B ∪ C) = P(A) + P(B) + P(C)
              − P(AB) − P(AC) − P(BC)
              + P(ABC)

P(E<sub>1</sub> ∪ … ∪ E<sub>n</sub>) = Σ P(E<sub>i</sub>) − Σ<sub>i<sub>1</sub>&lt;i<sub>2</sub></sub> P(E<sub>i<sub>1</sub></sub>E<sub>i<sub>2</sub></sub>) + …
   + (−1)<sup>r+1</sup> Σ<sub>i<sub>1</sub>&lt;…&lt;i<sub>r</sub></sub> P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>r</sub></sub>) + … + (−1)<sup>n+1</sup> P(E<sub>1</sub> … E<sub>n</sub>)</div>
<p>r'li kesişimlerin toplamı {1, …, n} kümesinin tüm <b>C(n, r)</b> alt kümesi üzerinden alınır; işaret (−1)<sup>r+1</sup>'dir (tek r: +, çift r: −). Üç olay şemasında (s.75) A, B, C Venn bölgeleri 1–7 numaralıdır. Sayısal deneme (notlarda yok): P(A) = .5, P(B) = .4, P(C) = .3, P(AB) = .2, P(AC) = .15, P(BC) = .1, P(ABC) = .05 ⇒ P(A ∪ B ∪ C) = 1.2 − .45 + .05 = <b>.80</b> (bölgeler: yalnız ABC .05, yalnız AB .15, yalnız AC .10, yalnız BC .05, yalnız A .20, yalnız B .15, yalnız C .10; toplam .80).</p>

<h3>Union bound (balık örneği, s.76) ve Bonferroni (H3 s.29–30)</h3>
<ul>
  <li><b>Balıklar:</b> bir balığın 10 pound'dan ağır olma olasılığı 0.01. 10 balıktan toplam ağırlığın 100 pound'u aşması için en az bir balığın 10 pound'dan ağır olması gerekir: {toplam &gt; 100} ⊂ ∪<sub>i=1</sub><sup>10</sup> {W<sub>i</sub> &gt; 10}. Prop 4.2 ve 4.4'ten P(∪A<sub>i</sub>) ≤ Σ P(A<sub>i</sub>) (Boole / union bound) ⇒ P(toplam &gt; 100) ≤ 10 · 0.01 = <b>0.1</b>.</li>
  <li><b>Bonferroni (Theoretical Ex. 1):</b> P(EF) = P(E) + P(F) − P(E ∪ F) ≥ P(E) + P(F) − 1 (çünkü P(E ∪ F) ≤ 1). P(E) = .9, P(F) = .8 ⇒ P(EF) ≥ .9 + .8 − 1 = <b>.7</b>.</li>
  <li><b>Theoretical Ex. 2:</b> P(EF<sup>c</sup>) = P(E) − P(EF), çünkü E = EF ∪ EF<sup>c</sup> ayrık bir birleşimdir.</li>
</ul>
<p class="note">Bonferroni ve P(EF<sup>c</sup>) için ispatlar notlarda yalnızca soru olarak verilmiştir; yukarıdaki kısa ispatlar yazarın çözümüdür (notlarda yok). Fish örneğindeki eşitsizlik, olayların ayrık olmasını gerektirmez.</p>

<div class="warnbox"><b>Sınav tuzakları:</b>
<ul>
  <li>P(E ∪ F) = P(E) + P(F) <b>yalnızca</b> EF = ∅ iken doğrudur; genel durumda −P(EF) şarttır. (Çift ∪ asal: 1/2 + 1/2 = 1 yanlış; doğrusu 5/6.)</li>
  <li>"İkisini de beğenmeme" = (B<sub>1</sub> ∪ B<sub>2</sub>)<sup>c</sup>; 1 − P(B<sub>1</sub> ∪ B<sub>2</sub>) = 1 − .6 = .4 olur, 1 − P(B<sub>1</sub>) − P(B<sub>2</sub>) gibi bir kısayol değil.</li>
  <li>Prop 4.2'nin tersi yanlıştır: P(E) ≤ P(F) olması E ⊂ F demek değildir.</li>
  <li>Union bound eşitsizliktir: balıklarda "= 0.1" demek yanlıştır, doğrusu "≤ 0.1".</li>
  <li>Genel inclusion–exclusion'da işaretler dönüşümlüdür (+, −, +, …) ve r'li toplamda C(n, r) terim vardır.</li>
</ul></div>
`;

  PT.content.concepts['2.2'] = [
    {
      q: `Bir paranın turasının olasılığı 3/8 ise (Prop 4.1) yazının olasılığı kaçtır?`,
      options: [`3/8`, `5/8`, `1/8`, `8/5`],
      answer: 1,
      explain: `P(E<sup>c</sup>) = 1 − P(E) = 1 − 3/8 = 5/8. (Week 2 s.65)`,
    },
    {
      q: `Aşağıdakilerden hangisi <b>Proposition 4.2</b>'nin doğru ifadesidir?`,
      options: [
        `P(E) ≤ P(F) ise E ⊂ F`,
        `E ⊂ F ise P(E) ≥ P(F)`,
        `E ⊂ F ise P(E) ≤ P(F)`,
        `E ⊂ F ise P(E) = P(F) − 1`,
      ],
      answer: 2,
      explain: `F = E ∪ E<sup>c</sup>F ayrık olduğundan P(F) = P(E) + P(E<sup>c</sup>F) ≥ P(E). Tersi doğru değildir: iki ayrık olay için P(E) ≤ P(F) olabilir ama E ⊂ F olmaz. (Week 2 s.66–67)`,
    },
    {
      q: `Prop 4.3'ün ispatında E ∪ F hangi <b>ayrık</b> birleşim olarak yazılır?`,
      options: [
        `E ∪ F = E ∪ F (zaten ayrıktır)`,
        `E ∪ F = EF ∪ E<sup>c</sup>F<sup>c</sup>`,
        `E ∪ F = E ∪ E<sup>c</sup>F`,
        `E ∪ F = E<sup>c</sup> ∪ F<sup>c</sup>`,
      ],
      answer: 2,
      explain: `Week 2 s.69: E ∪ F = E ∪ E<sup>c</sup>F; iki parça ayrıktır, Axiom 3 P(E) + P(E<sup>c</sup>F) verir ve P(E<sup>c</sup>F) = P(F) − P(EF).`,
    },
    {
      q: `J'nin iki kitabı beğenme olasılıkları .5 ve .4, ikisini birden beğenme olasılığı .3. <b>İkisini de beğenmeme</b> olasılığı kaçtır?`,
      options: [`.6`, `.4`, `.1`, `.3`],
      answer: 1,
      explain: `P(B<sub>1</sub> ∪ B<sub>2</sub>) = .5 + .4 − .3 = .6; tümleyeni 1 − .6 = .4. .6 cevabı, "en az birini beğenme" olasılığıdır (tümleyeni almayı unutmak). (Week 2 s.72)`,
    },
    {
      q: `Aynı kitap örneğinde J'nin <b>tam olarak bir</b> kitabı beğenme olasılığı kaçtır? (notlarda yok)`,
      options: [`.9`, `.6`, `.2`, `.3`],
      answer: 3,
      explain: `Tam bir kitap = (B<sub>1</sub> ∪ B<sub>2</sub>) − B<sub>1</sub>B<sub>2</sub> ⇒ .6 − .3 = .3 (= .5 + .4 − 2·.3). .9 ikisini beğenme durumunu iki kez sayar.`,
    },
    {
      q: `Adil bir zar atılıyor. "Çift <b>veya</b> asal" gelme olasılığı kaçtır?`,
      options: [`1`, `2/3`, `5/6`, `1/2`],
      answer: 2,
      explain: `Çift = {2,4,6}, asal = {2,3,5}, kesişim = {2}: 3/6 + 3/6 − 1/6 = 5/6. 1/2 + 1/2 = 1 cevabı, 2'yi iki kez sayar. (Week 2 s.73)`,
    },
    {
      q: `P(A) = .5, P(B) = .4, P(C) = .3, P(AB) = .2, P(AC) = .15, P(BC) = .1, P(ABC) = .05 ise P(A ∪ B ∪ C) kaçtır? (notlarda yok)`,
      options: [`.75`, `.70`, `.85`, `.80`],
      answer: 3,
      explain: `Üç olay inclusion–exclusion: 1.2 − .45 + .05 = .80. Üçlü kesişimi eklemeyi unutmak .75; onu çıkarmak .70 verir. (Week 2 s.75)`,
    },
    {
      q: `n = 5 olay için genel inclusion–exclusion kimliğinde <b>r = 3</b>'lü kesişimler toplamında kaç terim vardır ve işareti nedir?`,
      options: [
        `C(5, 3) = 10 terim, işaret (−1)<sup>3+1</sup> = +`,
        `3 terim, işaret −`,
        `5 terim, işaret +`,
        `C(5, 3) = 10 terim, işaret −`,
      ],
      answer: 0,
      explain: `Toplam {1,…,5}'in C(5,3) = 10 alt kümesi üzerinden alınır; işaret (−1)<sup>r+1</sup> = (−1)<sup>4</sup> = + (Prop 4.4, Week 2 s.74).`,
    },
    {
      q: `Balık örneği: bir balığın 10 pound'dan ağır olma olasılığı 0.01, 10 balık yakalanıyor. "Toplam ağırlık 100 pound'u aşar" olasılığının ≤ 0.1 olduğu nasıl gösterilir?`,
      options: [
        `Toplam &gt; 100 ise en az bir balık &gt; 10 pound olmalıdır; olay, "bir W<sub>i</sub> &gt; 10" olaylarının birleşiminin alt kümesidir ve P(∪A<sub>i</sub>) ≤ ΣP(A<sub>i</sub>) = 10 · 0.01`,
        `10 balığın her biri tam 10 pound olduğundan toplam 100 olur`,
        `A<sub>i</sub> olayları ayrık olduğundan P(∪A<sub>i</sub>) = 10 · 0.01 eşitliği geçerlidir`,
        `Olasılıklar toplamı 1 olduğundan 0.01 · 10 = 0.1 zorunludur`,
      ],
      answer: 0,
      explain: `Week 2 s.76 + Prop 4.2/4.4: alt küme olasılığı küçüktür, birleşimin olasılığı toplamı aşmaz (union/Boole bound). A<sub>i</sub> olayları ayrık olmak zorunda değildir; sonuç eşitsizliktir.`,
    },
    {
      q: `P(E) = .9 ve P(F) = .8 ise (Bonferroni, H3 s.29) P(EF) için hangi alt sınır <b>her zaman</b> garantilidir?`,
      options: [`P(EF) ≥ .8`, `P(EF) ≥ .7`, `P(EF) ≥ .9`, `P(EF) ≥ .1`],
      answer: 1,
      explain: `P(EF) ≥ P(E) + P(F) − 1 = .9 + .8 − 1 = .7. Alt sınır .8 ya da .9 garanti edilemez; örneğin P(EF) = .7 olan bir model mümkündür.`,
    },
    {
      q: `Bonferroni eşitsizliği P(EF) ≥ P(E) + P(F) − 1 hangi iki sonuçtan hemen türetilir?`,
      options: [
        `Prop 4.1 ve Axiom 1`,
        `Prop 4.3 (P(EF) = P(E) + P(F) − P(E ∪ F)) ve P(E ∪ F) ≤ 1`,
        `Prop 4.2 ve P(S) = 0`,
        `Yalnızca Axiom 3`,
      ],
      answer: 1,
      explain: `Prop 4.3'ten P(EF) = P(E) + P(F) − P(E ∪ F); P(E ∪ F) ≤ 1 olduğundan çıkarılan terim en çok 1'dir.`,
    },
    {
      q: `P(E) = .6 ve P(EF) = .2 ise P(EF<sup>c</sup>) kaçtır? (H3 s.30)`,
      options: [`.8`, `.4`, `.12`, `.6`],
      answer: 1,
      explain: `P(EF<sup>c</sup>) = P(E) − P(EF) = .6 − .2 = .4, çünkü E = EF ∪ EF<sup>c</sup> ayrık birleşimdir.`,
    },
    {
      q: `Aşağıdaki ifadelerden hangileri <b>her E, F olayı için</b> doğrudur? (Birden fazla doğru olabilir.)`,
      options: [
        `P(E<sup>c</sup>F) = P(F) − P(EF)`,
        `P(E ∪ F) ≤ P(E) + P(F)`,
        `P(E ∪ F) = P(E) + P(F)`,
        `P(EF) ≤ min( P(E), P(F) )`,
      ],
      answer: [0, 1, 3],
      explain: `Birinci ifade Prop 4.3 ispatındadır; ikincisi P(EF) ≥ 0'dan; dördüncüsü EF ⊂ E ve EF ⊂ F için Prop 4.2'den gelir. Üçüncüsü yalnızca EF = ∅ iken doğrudur.`,
    },
    {
      q: `E ve F <b>ayrık</b> (EF = ∅), P(E) = .3 ve P(F) = .5 ise P(E ∪ F) kaçtır?`,
      options: [`.8`, `.15`, `.2`, `.5`],
      answer: 0,
      explain: `P(EF) = P(∅) = 0 olduğundan Prop 4.3 P(E ∪ F) = .3 + .5 = .8 verir. Ayrık olmayan olaylarda bu toplama güvenilmez.`,
    },
    {
      q: `P(E) = .6, P(F) = .5 ve P(E ∪ F) = .8 ise P(EF) kaçtır?`,
      options: [`1.1`, `.1`, `0`, `.3`],
      answer: 3,
      explain: `Prop 4.3: .8 = .6 + .5 − P(EF) ⇒ P(EF) = 1.1 − .8 = .3. 1.1 yalnızca P(E) + P(F) toplamıdır.`,
    },
    {
      q: `Notlardaki Venn şemasında (Figure 2.5) bölgeler I, II, III ise E<sup>c</sup>F hangi bölgedir ve P(E ∪ F) nasıl yazılır?`,
      options: [
        `I bölgesi; P(E ∪ F) = P(I) + P(II)`,
        `II bölgesi; P(E ∪ F) = P(II)`,
        `III bölgesi; P(E ∪ F) = P(I) + P(II) + P(III) = P(E) + P(F) − P(II)`,
        `III bölgesi; P(E ∪ F) = P(E) + P(F)`,
      ],
      answer: 2,
      explain: `I = EF<sup>c</sup>, II = EF, III = E<sup>c</sup>F (Week 2 s.70). P(E) = P(I) + P(II), P(F) = P(II) + P(III) olduğundan P(E ∪ F) = P(E) + P(F) − P(II).`,
    },
  ];

  /* ===================================================================================================== 2.3 */
  PT.content.summaries['2.3'] = `
<h2>2.3 Eşit olasılıklı örnek uzaylar (Equally likely outcomes)</h2>
<p class="note">Ders notu: H2 s.77–97; H3 s.1–15 (Week 3 s.1–15, Week 2 s.84–97 ile aynı örnekler)</p>

<h3>Temel formül</h3>
<p>S sonlu ve her sonuç <b>eşit olasılıklı</b> ise P({s}) = 1/|S| ve her E olayı için:</p>
<div class="model">P(E) = |E| / |S|        (yalnızca tüm sonuçlar eşit olasılıklı iken)</div>
<p>k elemanın n elemanlı kümeden "rastgele" seçiminde iki geçerli model vardır (s.81): sonuç <b>sıralı seçim</b> olabilir (her seçim kalanlardan birine eşit olasılıklı) ya da <b>sırasız alt küme</b> olabilir (C(n, k) alt kümenin hepsi eşit olasılıklı). Önemli olan <b>pay ve paydada aynı modeli kullanmaktır</b>.</p>

<h3>Notlardaki çözümlü örnekler</h3>
<ul>
  <li><b>İki zarın toplamı 7 (s.79):</b> 36 eşit olasılıklı sonuç; (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) uygun. P = 6/36 = <b>1/6</b>.</li>
  <li><b>6 beyaz, 5 siyah top, 3 çekiliş; 1 beyaz + 2 siyah (s.82–83):</b><br>
    <i>Sıralı:</i> |S| = 11·10·9 = 990. Beyaz-siyah-siyah: 6·5·4 = 120; siyah-beyaz-siyah: 5·6·4 = 120; siyah-siyah-beyaz: 5·4·6 = 120. P = 360/990 = <b>4/11</b>.<br>
    <i>Sırasız:</i> C(6,1)·C(5,2) / C(11,3) = 60/165 = <b>4/11</b>. İki model aynı sonucu verir; 60/990 ya da 360/165 gibi karışık oranlar hatalıdır.</li>
  <li><b>10 evli çift, 5 kişi, hiçbiri evli çift değil: P(N) (s.85–86):</b><br>
    <i>Sıralı:</i> P(N) = (20·18·16·14·12) / (20·19·18·17·16) = <b>168/323 ≈ 0.5201</b>.<br>
    <i>Sırasız:</i> P(N) = C(10,5)·2<sup>5</sup> / C(20,5) = 252·32/15504 = 8064/15504 = 168/323 (5 çift seç, her çiftten bir kişi).</li>
  <li><b>Komite: 6 erkek, 9 kadın, 5 kişilik komite, 3E + 2K (s.88):</b> C(6,3)·C(9,2) / C(15,5) = 20·36/3003 = <b>240/1001 ≈ 0.2398</b>.</li>
  <li><b>Özel top (s.90):</b> n topluk urn'de bir özel top, k top çekiliyor. P(özel top seçilir) = C(1,1)·C(n−1,k−1) / C(n,k) = <b>k/n</b>. İkinci yol: A<sub>i</sub> = "özel top i'inci çekiliş" olsun; P(A<sub>i</sub>) = 1/n ve A<sub>i</sub>'ler ayrık: P(∪A<sub>i</sub>) = Σ<sub>i=1</sub><sup>k</sup> 1/n = k/n.</li>
  <li><b>n kırmızı, m mavi top sıra halinde (s.91):</b> belirli bir renk dizisinin olasılığı <b>1 / C(n+m, n)</b> (notlarda çözüm sayfası yok; standart sonuç): renk dizilerinin C(n+m, n) tanesi eşit olasılıklıdır. Örn. n = 3, m = 2: 1/10.</li>
  <li><b>Doğum günü (s.93):</b> n kişi, 365<sup>n</sup> eşit olasılıklı sonuç (29 Şubat yok sayılır). P(hiçbir ikisi aynı gün doğmamış) = (365)(364)…(365 − n + 1) / 365<sup>n</sup>. Sayısal (notlarda yok, node ile): n = 22 → P(eşleşme) ≈ 0.4757; <b>n = 23 → ≈ 0.5073</b>; n = 30 → ≈ 0.7063; n = 50 → ≈ 0.9704.</li>
</ul>

<h3>Şapka (matching) problemi (s.94–97)</h3>
<p>N kişi şapkalarını karıştırıp rastgele birer şapka seçiyor; E<sub>i</sub> = "i'inci kişi kendi şapkasını seçer". Sonuç N numaralı vektör, |S| = N!. n kişinin (i<sub>1</sub>, …, i<sub>n</sub>) kendi şapkasını seçme sayısı (N − n)!:</p>
<div class="model">P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>n</sub></sub>) = (N − n)! / N!
Σ<sub>i<sub>1</sub>&lt;…&lt;i<sub>n</sub></sub> P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>n</sub></sub>) = C(N, n) · (N − n)!/N! = 1/n!
P(∪E<sub>i</sub>) = 1 − 1/2! + 1/3! − … + (−1)<sup>N+1</sup>/N!
P(hiç eşleşme yok) = 1 − 1 + 1/2! − 1/3! + … + (−1)<sup>N</sup>/N! = Σ<sub>i=0</sub><sup>N</sup> (−1)<sup>i</sup>/i!</div>
<p>Sayılar (node ile): N = 3 → 1/3; N = 4 → 3/8; N = 5 → 11/30 ≈ 0.3667 (kaba kuvvetle 44 uygun permütasyon / 120); N = 10 → ≈ 0.367879; limitte e<sup>−1</sup> ≈ 0.367879. N = 3 için P(en az bir eşleşme) = 2/3. (Limit değerleri notlarda yazılı değildir; seri toplamından hesaplanmıştır.)</p>

<div class="warnbox"><b>Sınav tuzakları:</b>
<ul>
  <li>P(E) = |E|/|S| yalnızca tüm sonuçlar <b>eşit olasılıklı</b> iken geçerlidir. İki zarın toplamı için {2, …, 12} on bir değeri eşit olasılıklı değildir; eşit olasılıklı olan 36 sıralı çifttir.</li>
  <li>Sıralı ve sırasız modeli <b>karıştırma</b>: payı sırasız (60), paydayı sıralı (990) alırsan 2/33 gibi yanlış bir sonuç çıkar.</li>
  <li>"Yerine koymalı" ile "koymasız" çekilişi karıştırma: komite örneğinde (6/15)<sup>3</sup>(9/15)<sup>2</sup>·C(5,3) = 0.2304, doğru değer 240/1001 ≈ 0.2398.</li>
  <li>Evli çiftlerde 8064/15504 sonucunu 1 − P'ye çevirmek "en az bir evli çift" olasılığıdır (155/323), P(N) değil.</li>
  <li>Şapka problemi: Σ P(E<sub>i</sub>) = N · (1/N) = 1 olması P(∪E<sub>i</sub>) = 1 demek değildir; olaylar ayrık değildir, inclusion–exclusion düzeltmeleri gerekir.</li>
  <li>Doğum günü: n = 23'te eşleşme olasılığı ≈ 0.5073'tür; "23/365" gibi doğrusal tahmin yanlıştır.</li>
</ul></div>
`;

  PT.content.concepts['2.3'] = [
    {
      q: `P(E) = |E| / |S| formülü ne zaman kullanılabilir?`,
      options: [
        `Her sonlu örnek uzayda`,
        `Yalnızca örnek uzayın tüm sonuçları eşit olasılıklı ise`,
        `Yalnızca E bir tek sonuçtan oluşuyorsa`,
        `Yalnızca S sayılabilir sonsuz ise`,
      ],
      answer: 1,
      explain: `Formül eşit olasılıklılık varsayımına dayanır: her sonuç 1/|S| olasılıklıdır (Week 2 s.77). İki zarda toplamların {2,…,12} değerleri eşit olasılıklı olmadığından bu değerlerin sayısıyla bölemeyiz.`,
    },
    {
      q: `İki adil zar atılıyor. Üst yüzlerin toplamının <b>7</b> olma olasılığı kaçtır?`,
      options: [`1/11`, `1/6`, `7/36`, `1/12`],
      answer: 1,
      explain: `36 eşit olasılıklı sıralı çiftten (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) uygun: 6/36 = 1/6. 1/11 cevabı, on bir toplam değerini eşit olasılıklı sanmaktan gelir. (Week 2 s.79)`,
    },
    {
      q: `6 beyaz ve 5 siyah toptan 3 top "rastgele" çekiliyor. <b>Sıralı</b> modelde "1 beyaz, 2 siyah" için uygun sonuç sayısı kaçtır (|S| = 11·10·9 = 990)?`,
      options: [`120`, `3 · 120 = 360`, `990`, `60`],
      answer: 1,
      explain: `Beyaz top 3 konumdan birinde olabilir; her konum için 6·5·4 = 120 sıralı sonuç vardır. 3·120 = 360 ve P = 360/990 = 4/11. (Week 2 s.82)`,
    },
    {
      q: `Aynı problemde hangi pay/payda çiftleri <b>tutarlı</b> bir çözümdür ve 4/11 verir? (Birden fazla doğru olabilir.)`,
      options: [
        `C(6,1)·C(5,2) / C(11,3) = 60/165`,
        `3·(6·5·4) / (11·10·9) = 360/990`,
        `C(6,1)·C(5,2) / (11·10·9) = 60/990`,
        `3·(6·5·4) / C(11,3) = 360/165`,
      ],
      answer: [0, 1],
      explain: `Sırasız modelde hem pay hem payda alt küme sayısıdır (60/165); sıralı modelde ikisi de sıralı sayıdır (360/990); ikisi de 4/11. Karışık oranlar 60/990 = 2/33 ve 360/165 = 24/11 > 1 çıkar. (Week 2 s.82–83)`,
    },
    {
      q: `10 evli çiftten (20 kişi) 5 kişi rastgele seçiliyor. Hiçbirinin eşi seçilenler arasında olmama olasılığı P(N) kaçtır?`,
      options: [`155/323 ≈ 0.4799`, `168/323 ≈ 0.5201`, `252/15504 ≈ 0.0163`, `1/2`],
      answer: 1,
      explain: `C(10,5)·2<sup>5</sup> / C(20,5) = 252·32/15504 = 8064/15504 = 168/323. 155/323 "en az bir evli çift" olasılığıdır (tümleyen); 252/15504 her çiftten hangi kişinin seçildiğini (2<sup>5</sup>) atlar. (Week 2 s.86)`,
    },
    {
      q: `Aynı problemin <b>sıralı</b> çözümünde pay neden 20·18·16·14·12'dir?`,
      options: [
        `İlk kişi 20 kişiden biri, sonraki her kişi daha önce seçilenlerin eşleri dışarıda bırakıldığı için 18, 16, 14, 12 seçeneğe sahiptir`,
        `Seçim sırası önemsiz olduğundan 20·18·16·14·12 / 5! alınır`,
        `Her seçimde kalan herkes uygundur`,
        `Çünkü 5 çiftin her biri için 2 seçenek vardır`,
      ],
      answer: 0,
      explain: `Her yeni seçimde, önceki seçilenlerin eşleri ve seçilenlerin kendileri elenir: 20, 18, 16, 14, 12. Payda 20·19·18·17·16; oran 168/323 (Week 2 s.85).`,
    },
    {
      q: `6 erkek ve 9 kadından 5 kişilik komite rastgele seçiliyor. Komitenin 3 erkek + 2 kadın olma olasılığı nedir?`,
      options: [`240/1001`, `(6/15)<sup>3</sup>(9/15)<sup>2</sup>·10 = 0.2304`, `1/5`, `3/5`],
      answer: 0,
      explain: `C(6,3)·C(9,2) / C(15,5) = 20·36/3003 = 240/1001 ≈ 0.2398. 0.2304 yerine koymalı çekilişin sonucudur; komite için seçilenler geri konmaz. (Week 2 s.88)`,
    },
    {
      q: `n toplu bir urn'de bir özel top var; k top çekiliyor. Özel topun çekilmiş olma olasılığı nedir (n = 10, k = 4 için kaç)?`,
      options: [`1/10`, `4/9`, `2/5`, `1/4`],
      answer: 2,
      explain: `C(1,1)·C(n−1,k−1)/C(n,k) = k/n = 4/10 = 2/5. İkinci yol: P(A<sub>i</sub>) = 1/n ve A<sub>i</sub> ayrık olduğundan toplam k/n. (Week 2 s.90)`,
    },
    {
      q: `3 kırmızı ve 2 mavi top rastgele sıraya diziliyor. <b>Belirli bir renk dizisinin</b> (örn. KKKMM) olasılığı nedir? (notlarda çözüm sayfası yok)`,
      options: [`1/32`, `1/120`, `1/10`, `1/5`],
      answer: 2,
      explain: `Renk dizilerinin sayısı C(n+m, n) = C(5,3) = 10 ve eşit olasılıklıdır, dolayısıyla 1/10. Ayırt edilebilir toplarla n!m!/(n+m)! = 3!2!/5! = 1/10. 1/32 = 2<sup>−5</sup> yanlıştır.`,
    },
    {
      q: `Odada 23 kişi var. En az iki kişinin aynı gün doğmuş olma olasılığı yaklaşık kaçtır (365 eşit olasılıklı gün; node ile hesaplandı)?`,
      options: [`0.0630 (= 23/365)`, `0.5073`, `0.4927`, `0.2500`],
      answer: 1,
      explain: `P(hiç eşleşme yok) = 365·364·…·343/365<sup>23</sup> ≈ 0.4927; tümleyeni ≈ 0.5073. 0.4927 hiç eşleşme olmama olasılığıdır, 23/365 ise yanlış bir doğrusal tahmindir. (Week 2 s.93)`,
    },
    {
      q: `Doğum günü probleminde n kişi için örnek uzayın eleman sayısı (365 gün; sonuç, n kişinin doğum günlerinden oluşan sıralı bir vektör) kaçtır?`,
      options: [`C(365, n)`, `365 · n`, `365!/(365 − n)!`, `365<sup>n</sup>`],
      answer: 3,
      explain: `Her kişi 365 günden birinde doğabilir ve sonuç n kişilik bir vektör olduğundan |S| = 365<sup>n</sup>. Pay (hiçbiri eşleşmiyor) ise 365·364·…·(365 − n + 1) = 365!/(365 − n)! (Week 2 s.93).`,
    },
    {
      q: `Şapka probleminde (N kişi), n kişinin hepsinin kendi şapkasını seçme olasılığı P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>n</sub></sub>) = (N − n)!/N! ve bu tür C(N, n) terim var. Toplamları nedir?`,
      options: [`1/N!`, `n!`, `(N − n)!/N!`, `1/n!`],
      answer: 3,
      explain: `C(N, n)·(N − n)!/N! = N!/(n!(N − n)!) · (N − n)!/N! = 1/n!. Bu, Prop 4.4'teki r = n terimidir. (Week 2 s.97)`,
    },
    {
      q: `N = 4 kişilik şapka probleminde <b>hiç kimsenin kendi şapkasını seçmeme</b> olasılığı kaçtır?`,
      options: [`11/30`, `1/3`, `3/8`, `1/4`],
      answer: 2,
      explain: `Σ<sub>i=0</sub><sup>4</sup> (−1)<sup>i</sup>/i! = 1 − 1 + 1/2 − 1/6 + 1/24 = 9/24 = 3/8. 1/3 N = 3, 11/30 ise N = 5 içindir. (Week 2 s.97)`,
    },
    {
      q: `N büyüdükçe şapka probleminde "hiç eşleşme yok" olasılığı hakkında hangisi doğrudur?`,
      options: [
        `1'e yaklaşır`,
        `0'a yaklaşır`,
        `≈ e<sup>−1</sup> ≈ 0.3679 civarında kalır; N'ye neredeyse bağlı değildir`,
        `Yaklaşık 1/N olur`,
      ],
      answer: 2,
      explain: `Σ(−1)<sup>i</sup>/i! serisi e<sup>−1</sup>'e yakınsar; N = 5'te 0.3667, N = 10'da 0.367879'dur (kendi hesabımız, notlarda limit değeri yazılı değil).`,
    },
    {
      q: `N = 3 kişilik şapka probleminde Σ P(E<sub>i</sub>) = 3·(1/3) = 1 çıkıyor. Buna göre P(en az bir kişi kendi şapkasını seçer) kaçtır?`,
      options: [`1`, `1/3`, `2/3`, `1/2`],
      answer: 2,
      explain: `E<sub>i</sub>'ler ayrık değildir, bu yüzden Σ P(E<sub>i</sub>) birleşimin olasılığı değildir. Inclusion–exclusion: 1 − 1/2! + 1/3! = 2/3; hiç eşleşme olmama olasılığı 1/3 (6 permütasyonun 2'si). (Week 2 s.97)`,
    },
  ];

  /* ===================================================================================================== 2.4 */
  PT.content.summaries['2.4'] = `
<h2>2.4 Olasılık alıştırmaları (Ross tipi problemler)</h2>
<p class="note">Ders notu: H2 s.98–109; H3 s.16–28 (Example 1–13 ve Theoretical Exercises)</p>
<p>Notlarda bu sayfalarda yalnızca <b>soru metinleri</b> vardır; çözümler yoktur. Aşağıdaki çözümler yazarın hesabıdır (<b>notlarda yok</b>); her biri formül ve mümkün olan her yerde kaba kuvvet enumerasyonu ile node'da doğrulanmıştır. Bağımsızlık varsaymayan, yalnızca sayma ve Prop 4.1–4.4'e dayanan yöntemler kullanılmıştır.</p>

<h3>Genel çözüm iskeleti</h3>
<div class="model">1) Örnek uzayı tanımla (sıralı mı, sırasız mı; yerine koymalı mı, koymasız mı?)
2) |S| ve uygun sonuçları AYNI modelde say  →  P = |E| / |S|
3) "En az bir" → tümleyen (Prop 4.1);  "veya" → Prop 4.3 / 4.4</div>

<h3>Example 1–4</h3>
<ul>
  <li><b>Ex. 1 (kırmızı/yeşil/mavi misket):</b> yerine koymalı: 3·3 = <b>9</b> sonuç {(r,r), (r,g), …, (b,b)}. Yerine koymasız: 3·2 = <b>6</b> sonuç {(r,g), (r,b), (g,r), (g,b), (b,r), (b,g)}.</li>
  <li><b>Ex. 2 (6 gelene kadar zar):</b> S = {son atışı 6, öncekiler 6 olmayan sonlu diziler} (istenirse "hiç 6 gelmeyen sonsuz dizi" de eklenir). E<sub>n</sub> = "n atış gerekli" = (x<sub>1</sub>, …, x<sub>n−1</sub>, 6) ile x<sub>i</sub> ∈ {1, …, 5}: <b>5<sup>n−1</sup></b> nokta; n atışlık 6<sup>n</sup> eşit olasılıklı dizi arasından P(E<sub>n</sub>) = 5<sup>n−1</sup>/6<sup>n</sup> (örn. P(E<sub>3</sub>) = 25/216). Σ P(E<sub>n</sub>) = (1/6)/(1 − 5/6) = 1. Dolayısıyla (∪E<sub>n</sub>)<sup>c</sup> = "6 hiç gelmez" olayıdır: S yalnızca sonlu diziler içeriyorsa ∅, sonsuz diziler de içeriyorsa boş olmayan ama <b>olasılığı 0</b> olan bir olaydır.</li>
  <li><b>Ex. 3 (15 kişilik takım, mavi/beyaz yaka × 3 parti):</b> her üye 2·3 = 6 kombinasyon: (a) |S| = 6<sup>15</sup> = <b>470,184,984,576</b>. (b) en az bir mavi yaka = tümleyen (hepsi beyaz yaka: 3<sup>15</sup> = 14,348,907): 6<sup>15</sup> − 3<sup>15</sup> = <b>470,170,635,669</b>. (c) hiç Independent yok: her üye 2·2 = 4: 4<sup>15</sup> = <b>1,073,741,824</b>.</li>
  <li><b>Ex. 4 (sigara %28, puro %7, ikisi %5):</b> (a) ikisini de içmeyen = 1 − (.28 + .07 − .05) = 1 − .30 = <b>%70</b>. (b) puro içip sigara içmeyen = .07 − .05 = <b>%2</b> (P(EF<sup>c</sup>) = P(E) − P(EF)).</li>
</ul>

<h3>Example 5–8</h3>
<ul>
  <li><b>Ex. 5 (100 öğrenci; İspanyolca 28, Fransızca 26, Almanca 16; SF 12, SA 4, FA 6; üçü 2):</b> |S ∪ F ∪ G| = 28 + 26 + 16 − 12 − 4 − 6 + 2 = 50. (a) hiçbir dilde değil: 50/100 = <b>1/2</b>. (b) tam bir dil: yalnız S = 28 − 12 − 4 + 2 = 14, yalnız F = 26 − 12 − 6 + 2 = 10, yalnız G = 16 − 4 − 6 + 2 = 8; toplam 32 ⇒ <b>32/100 = 8/25</b>. (c) iki öğrenci seçilirse en az biri dil sınıfında: 1 − C(50,2)/C(100,2) = 1 − 1225/4950 = <b>149/198 ≈ 0.7525</b>.</li>
  <li><b>Ex. 6 (8 kale, satranç tahtası):</b> kaleler 64 kareden C(64,8) = 4,426,165,368 şekilde yerleşir; birbirini tehdit etmemek için her satır ve sütunda tam bir kale olmalı ⇒ 8! = 40320 yerleşim. P = 8!/C(64,8) = <b>560/61,474,519 ≈ 9.11·10<sup>−6</sup></b> (≈ 1/109,776). Ayırt edilebilir kalelerle aynı sonuç: (64·49·36·25·16·9·4·1)/(64·63·…·57).</li>
  <li><b>Ex. 7 (blackjack):</b> 4 as · 16 on-değerli (10, J, Q, K) = 64 uygun iki kartlık el; C(52,2) = 1326. P = 64/1326 = <b>32/663 ≈ 0.0483</b>.</li>
  <li><b>Ex. 8 (n kart, yazı-tura ile karıştırma):</b> turada tura gelen kartlar yerinde kalır (göreli sıraları korunur), yazı gelenler sırayla sona gider. Son sıra başlangıçla aynı olur ⇔ tüm turalar tüm yazılardan <b>önce</b> geliyor, yani flip dizisi H…H T…T biçiminde (H = heads: yerinde kalır, T = tails: sona gider; k tane H ardından n − k tane T, k = 0, …, n): <b>n + 1</b> dizi. P = <b>(n + 1) / 2<sup>n</sup></b> (n = 4: 5/16; n = 1…10 için enumerasyonla doğrulandı).</li>
</ul>

<h3>Example 9–13</h3>
<ul>
  <li><b>Ex. 9 (satranç kulüpleri 8 ve 9 oyuncu, her birinden 4 seçilir; Rebecca ve Elise):</b> P(Rebecca seçilir) = C(7,3)/C(8,4) = 1/2; P(Elise seçilir) = C(8,3)/C(9,4) = 4/9; ikisi birden = C(7,3)C(8,3)/(C(8,4)C(9,4)) = 2/9. Seçilenler rastgele eşleştirilirse (4! eşleştirme eşit olasılıklı) Rebecca'nın rakibi Elise olma olasılığı 1/4: (a) eşleşirler: 2/9 · 1/4 = <b>1/18</b>. (b) ikisi de seçilir ama eşleşmez: 2/9 · 3/4 = <b>1/6</b>. (c) Week 2 s.106 metni "Rebecca <i>veya</i> Elise seçilir": en az biri = 1/2 + 4/9 − 2/9 = <b>13/18</b>; Week 3 s.24 metni "ikisinden <i>tam biri</i> (ikisi birden değil)": 13/18 − 2/9 = <b>1/2</b>. İki sayfa farklı soru sorduğundan iki cevap da verilmiştir.</li>
  <li><b>Ex. 10 (b erkek, g kız rastgele sıra):</b> sıradaki i'inci kişinin kız olma olasılığı <b>g/(b+g)</b>, her i için aynı (simetri: her kişi her konumda eşit olasılıklı; g·(b+g−1)!/(b+g)!). Örn. b = 5, g = 3, i = 7: 3/8.</li>
  <li><b>Ex. 11 (4 televizyon tamircisi, 4 arıza):</b> varsayım: her arıza 4 tamirciden birine eşit olasılıkla gider; 4<sup>4</sup> = 256 eşit olasılıklı sonuç. Tam i tamirci çağrılır: C(4,i)·(4 arızanın i tamirciye örten dağılımı): i = 1: 4/256 = <b>1/64</b>; i = 2: 6·14 = 84 ⇒ <b>21/64</b>; i = 3: 4·36 = 144 ⇒ <b>9/16</b>; i = 4: 4! = 24 ⇒ <b>3/32</b>. Toplam 256/256 = 1 ✓.</li>
  <li><b>Ex. 12 (10 çift ayakkabı, 8 ayakkabı seçilir):</b> |S| = C(20,8) = 125,970. (a) hiç tam çift yok: 8 farklı çift seç, her çiftten bir ayakkabı: C(10,8)·2<sup>8</sup> = 11,520 ⇒ <b>384/4199 ≈ 0.0915</b>. (b) tam bir çift: çifti seç (10), kalan 6 ayakkabıyı 9 çiftin 6'sından birer tane (C(9,6)·2<sup>6</sup>): 10·84·64 = 53,760 ⇒ <b>1792/4199 ≈ 0.4268</b> (11,520 ve 53,760 değerleri 8'lik alt kümelerin enumerasyonuyla doğrulandı).</li>
  <li><b>Ex. 13 (H3 s.28: 4 evli çift sırada, hiçbir koca karısının yanında oturmuyor):</b> 8! = 40320 sıralama. E<sub>i</sub> = "i'inci çift yan yana": k belirli çiftin yan yana olduğu sıralama sayısı (8 − k)!·2<sup>k</sup>: 10080, 2880, 960, 384 ⇒ olasılıklar 1/4, 1/14, 1/42, 1/105. Prop 4.4: P(∪E<sub>i</sub>) = 4·(1/4) − 6·(1/14) + 4·(1/42) − 1/105 = 23/35. Cevap: <b>P = 12/35 ≈ 0.3429</b> (13,824 uygun sıralama; 8! permütasyonun tamamı taranarak doğrulandı). Not: ΣP(E<sub>i</sub>) = 1 çıkması P(∪E<sub>i</sub>) = 1 demek değildir.</li>
</ul>

<h3>Theoretical Exercises (H3 s.29–30)</h3>
<p>Bonferroni: P(EF) ≥ P(E) + P(F) − 1 (P(E) = .9, P(F) = .8 ⇒ ≥ .7); P(EF<sup>c</sup>) = P(E) − P(EF). Ayrıntı 2.2'dedir.</p>

<div class="warnbox"><b>Sınav tuzakları:</b>
<ul>
  <li>Sıralı/sırasız modeli karıştırma (Ex. 7: sadece "as önce" seçersen 16/663 bulursun; iki sıra da geçerli ⇒ 32/663).</li>
  <li>"En az bir" olaylarını doğrudan saymaya çalışmak yerine tümleyeni al (Ex. 3b, Ex. 5c). 15·6<sup>14</sup> gibi sayım çoğu sonucu birden fazla kez sayar ve 6<sup>15</sup>'i aşar.</li>
  <li>Ex. 12(b)'de "bir çift + kalan 6 ayakkabı için C(18,6)" demek kalan ayakkabılardan da çift çıkmasına izin verir; sonuç 1.47 > 1 çıkar. Kalan ayakkabılar 9 farklı çiftten seçilmelidir.</li>
  <li>Ex. 11'de C(4,2)·2<sup>4</sup> (= 96) tek tamirciye giden dağılımları iki kez sayar; tam 2 tamirci için 2<sup>4</sup> − 2 = 14 (örten dağılım) kullanılır.</li>
  <li>Ex. 9(c): "Rebecca <b>veya</b> Elise" (en az biri, 13/18) ile "tam biri" (1/2) farklı sorulardır; soru metnine bak.</li>
  <li>Ex. 2'de Σ P(E<sub>n</sub>) = 1 olsa da "6 hiç gelmez" olayı boş küme olmayabilir; ama olasılığı 0'dır.</li>
</ul></div>
`;

  PT.content.concepts['2.4'] = [
    {
      q: `Kutuda 1 kırmızı, 1 yeşil, 1 mavi misket var; iki misket sırayla çekiliyor. Örnek uzayın eleman sayısı <b>yerine koymalı</b> ve <b>yerine koymasız</b> durumda sırasıyla kaçtır?`,
      options: [`6 ve 9`, `9 ve 9`, `9 ve 6`, `3 ve 3`],
      answer: 2,
      explain: `Yerine koymalı: 3·3 = 9 sıralı çift; yerine koymasız: 3·2 = 6 (aynı misket iki kez gelmez). (Example 1, H2 s.98)`,
    },
    {
      q: `Zar ilk 6 gelene kadar atılıyor. E<sub>n</sub> = "n atış gerekli" olayında (ilk n − 1 atış 6 değil, n'inci atış 6) kaç nokta vardır ve n = 3 için olasılığı nedir?`,
      options: [
        `5<sup>n−1</sup> nokta; P(E<sub>3</sub>) = 25/216`,
        `6<sup>n</sup> nokta; P(E<sub>3</sub>) = 1`,
        `1 nokta; P(E<sub>3</sub>) = 1/216`,
        `5<sup>n</sup> nokta; P(E<sub>3</sub>) = 125/216`,
      ],
      answer: 0,
      explain: `E<sub>n</sub> = (x<sub>1</sub>,…,x<sub>n−1</sub>,6), x<sub>i</sub> ∈ {1,…,5}: 5<sup>n−1</sup> nokta; n atışlık 6<sup>n</sup> eşit olasılıklı diziden P(E<sub>n</sub>) = 5<sup>n−1</sup>/6<sup>n</sup>, n = 3 için 25/216 (notlarda yok; Example 2, H2 s.99).`,
    },
    {
      q: `Aynı deneyde Σ<sub>n≥1</sub> P(E<sub>n</sub>) = Σ (1/6)(5/6)<sup>n−1</sup> = 1 ise (∪E<sub>n</sub>)<sup>c</sup> ("6 hiç gelmez") olayının olasılığı nedir?`,
      options: [`1/6`, `5/6`, `1`, `0`],
      answer: 3,
      explain: `E<sub>n</sub>'ler ayrık; P(∪E<sub>n</sub>) = 1 olduğundan Prop 4.1 ile P((∪E<sub>n</sub>)<sup>c</sup>) = 0. Olay (sonsuz diziler dahil edilirse) boş küme olmayabilir ama olasılığı 0'dır (notlarda yok; Example 2).`,
    },
    {
      q: `15 kişilik takımda her üyenin iş türü (mavi/beyaz yaka) ve partisi (Republican, Democratic, Independent) belirleniyor. "<b>En az bir üye mavi yakalı</b>" olayında kaç sonuç vardır?`,
      options: [
        `6<sup>15</sup> − 3<sup>15</sup> = 470,170,635,669`,
        `15·6<sup>14</sup>`,
        `6<sup>15</sup> − 2<sup>15</sup>`,
        `3<sup>15</sup> = 14,348,907`,
      ],
      answer: 0,
      explain: `|S| = (2·3)<sup>15</sup> = 6<sup>15</sup>; hiç mavi yaka yok (hepsi beyaz) 3<sup>15</sup> sonuç, tümleyen 6<sup>15</sup> − 3<sup>15</sup>. 15·6<sup>14</sup> = 1,175,462,461,440, 6<sup>15</sup>'ten büyüktür; sonuçları çoklu sayar. (Example 3b)`,
    },
    {
      q: `Aynı takımda "hiçbir üye Independent değil" olayında kaç sonuç vardır?`,
      options: [`3<sup>15</sup>`, `4<sup>15</sup> = 1,073,741,824`, `6<sup>15</sup> − 2<sup>15</sup>`, `2<sup>15</sup>·15`],
      answer: 1,
      explain: `Her üye 2 iş türü × 2 parti (Independent hariç) = 4 seçeneğe sahip: 4<sup>15</sup>. (Example 3c, H2 s.100)`,
    },
    {
      q: `Amerikalı erkeklerin %28'i sigara, %7'si puro, %5'i her ikisini içiyor. <b>Hiçbirini içmeyenlerin</b> yüzdesi kaçtır?`,
      options: [`65`, `72`, `70`, `30`],
      answer: 2,
      explain: `P(sigara ∪ puro) = .28 + .07 − .05 = .30, tümleyeni %70. %65, kesişimi çıkarmayı unutmaktan gelir (100 − 35). Puro içip sigara içmeyenler %2'dir. (Example 4, H2 s.101)`,
    },
    {
      q: `100 öğrencilik okulda İspanyolca 28, Fransızca 26, Almanca 16 kişi; İF 12, İA 4, FA 6; üçü birden 2 kişi. Rastgele seçilen bir öğrencinin <b>tam bir</b> dil sınıfında olma olasılığı kaçtır?`,
      options: [`50/100`, `32/100`, `70/100`, `44/100`],
      answer: 1,
      explain: `Yalnız İ = 28 − 12 − 4 + 2 = 14, yalnız F = 26 − 12 − 6 + 2 = 10, yalnız A = 16 − 4 − 6 + 2 = 8; toplam 32. 50/100 hiçbir dilde olmayanlardır; 70 = 28 + 26 + 16 tüm kayıtları çoklu sayar. (Example 5b, notlarda çözüm yok)`,
    },
    {
      q: `Aynı okuldan 2 öğrenci rastgele seçiliyor. En az birinin dil sınıfında olma olasılığı kaçtır? (50 öğrenci hiçbir dilde değil)`,
      options: [`3/4`, `49/198`, `149/198`, `1/2`],
      answer: 2,
      explain: `1 − C(50,2)/C(100,2) = 1 − 1225/4950 = 149/198 ≈ 0.7525. 49/198 "ikisi de dil almıyor" olasılığıdır; 3/4 ise yerine koymalı seçimin sonucudur. (Example 5c, notlarda çözüm yok)`,
    },
    {
      q: `8 kale rastgele satranç tahtasına (64 kare) yerleştiriliyor; hiçbiri diğerini alamıyor. Kaleler ayırt edilmeyen alt kümeler olarak ele alındığında uygun yerleşim sayısı ve C(64,8) ile oran nedir?`,
      options: [
        `8<sup>8</sup> yerleşim`,
        `8! = 40320 yerleşim; P = 8!/C(64,8) ≈ 9.11·10<sup>−6</sup>`,
        `64·49·36·25·16·9·4·1 yerleşim (C(64,8) paydasıyla)`,
        `1 yerleşim`,
      ],
      answer: 1,
      explain: `Her satır ve sütunda tam bir kale ⇒ satırlara sütunları atayan permütasyon: 8!. C(64,8) = 4,426,165,368 ⇒ 560/61,474,519. 64·49·…·1 = (8!)<sup>2</sup> ayırt edilebilir kale sayısıdır; paydası 64·63·…·57 olmalıdır (Example 6, notlarda çözüm yok).`,
    },
    {
      q: `Desteden iki kart seçiliyor. <b>Blackjack</b> (bir as + bir 10/J/Q/K) olasılığı kaçtır?`,
      options: [`16/663`, `32/663`, `64/663`, `1/13`],
      answer: 1,
      explain: `4·16 = 64 uygun iki kartlık el; C(52,2) = 1326; 64/1326 = 32/663 ≈ 0.0483. 16/663 yalnızca "as önce gelsin" sıralamasını sayar ve diğer sırayı (on-değerli önce) atlar. (Example 7, H2 s.104)`,
    },
    {
      q: `n kartlık desteyi karıştırma tekniğinde (her kart için yazı-tura; yazı gelen kart sona taşınır) bir tur sonunda sıranın başlangıçtakiyle <b>aynı</b> olma olasılığı nedir? n = 4 için kaçtır?`,
      options: [
        `1/2<sup>n</sup>; n = 4 için 1/16`,
        `(n + 1)/2<sup>n</sup>; n = 4 için 5/16`,
        `n/2<sup>n</sup>; n = 4 için 1/4`,
        `1/2; n = 4 için 1/2`,
      ],
      answer: 1,
      explain: `Tura gelenler yerinde ve göreli sırada kalır, yazı gelenler sırayla sona gider. Başlangıç sırası ancak flip dizisi tüm H'lerin (heads) tüm T'lerden (tails) önce geldiği H…HT…T biçiminde ise korunur: n + 1 dizi (k = 0, …, n). 1/2<sup>n</sup> yalnız "hepsi H" durumunu sayar. n = 1…10 için enumerasyonla doğrulandı. (Example 8, notlarda çözüm yok)`,
    },
    {
      q: `Rebecca (8 kişilik kulüp) ve kız kardeşi Elise (9 kişilik kulüp) farklı okullarda; her kulüpten 4 kişi seçilip rastgele eşleştiriliyor. <b>İkisi seçilir ama birbiriyle oynamaz</b> olasılığı kaçtır?`,
      options: [`1/18`, `1/4`, `1/6`, `2/9`],
      answer: 2,
      explain: `P(ikisi de seçilir) = C(7,3)C(8,3)/(C(8,4)C(9,4)) = 2/9. Seçilenler eşleştirilince Rebecca'nın rakibi Elise olma olasılığı 1/4, değil olma olasılığı 3/4: 2/9·3/4 = 1/6. (a) şıkkı eşleşme: 2/9·1/4 = 1/18. (Example 9, H2 s.106)`,
    },
    {
      q: `Aynı soruda Week 2 s.106'daki (c) "Rebecca <b>veya</b> Elise seçilir" ile Week 3 s.24'teki (c) "ikisinden <b>tam biri</b> seçilir" olasılıkları hangi seçenekte doğru eşleşir? (Birden fazla doğru olabilir.)`,
      options: [
        `"Rebecca veya Elise" (en az biri) = 1/2 + 4/9 − 2/9 = 13/18`,
        `"Tam biri" = 13/18 − 2/9 = 1/2`,
        `"En az biri" = 1/2`,
        `"Tam biri" = 13/18`,
      ],
      answer: [0, 1],
      explain: `Prop 4.3: P(R ∪ E) = P(R) + P(E) − P(RE) = 1/2 + 4/9 − 2/9 = 13/18. Tam biri için ortak kısım (RE) çıkarılır: 13/18 − 2/9 = 1/2. İki sayfa farklı soru sorar. (Example 9c)`,
    },
    {
      q: `b = 5 erkek ve g = 3 kız rastgele sıraya diziliyor. 7'inci sıradaki kişinin <b>kız</b> olma olasılığı kaçtır?`,
      options: [`3/7`, `3/5`, `3/8`, `1/8`],
      answer: 2,
      explain: `Her kişi her konumda eşit olasılıklıdır: P(i'inci kişi kız) = g/(b+g) = 3/8 (her i için aynı). 3/7, ilk altı konumun içeriğini bilmeyi varsayan bir sonuçtur. (Example 10, H2 s.107)`,
    },
    {
      q: `4 televizyon tamircisi var, 4 arıza oluyor (her arıza 4 tamirciden birine eşit olasılıkla gidiyor, 4<sup>4</sup> = 256 eşit olasılıklı sonuç). <b>Tam 2 tamircinin</b> çağrılma olasılığı kaçtır?`,
      options: [`3/8`, `21/64`, `9/16`, `1/64`],
      answer: 1,
      explain: `C(4,2) = 6 tamirci çifti; 4 arızayı iki tamirciye, her ikisi de çağrılacak biçimde dağıtma: 2<sup>4</sup> − 2 = 14. 6·14/256 = 84/256 = 21/64. 3/8 = 6·16/256 tek tamirciye giden dağılımları iki kez sayar. Tüm i için: 1/64, 21/64, 9/16, 3/32. (Example 11, notlarda çözüm yok)`,
    },
    {
      q: `Dolapta 10 çift ayakkabı var, 8 ayakkabı rastgele seçiliyor. <b>Hiç tam çift olmama</b> olasılığı kaçtır?`,
      options: [`384/4199 ≈ 0.0915`, `45/125970`, `1792/4199 ≈ 0.4268`, `1/2`],
      answer: 0,
      explain: `8 farklı çift seç (C(10,8) = 45) ve her birinden bir ayakkabı (2<sup>8</sup>): 11,520/C(20,8) = 11,520/125,970 = 384/4199. 45/125970 hangi ayakkabının seçildiğini atlar; 1792/4199 tam bir çift olasılığıdır. (Example 12a)`,
    },
    {
      q: `Aynı ayakkabı probleminde <b>tam bir çift</b> olasılığı kaçtır ve hangi hata yanlış sonuç verir?`,
      options: [
        `1792/4199; 10·C(18,6)/C(20,8) hatalıdır çünkü kalan ayakkabılardan da çift çıkmasına izin verir`,
        `1792/4199; 10·C(9,6)/C(20,8) doğrudur`,
        `10·C(18,6)/C(20,8) ≈ 1.47`,
        `384/4199`,
      ],
      answer: 0,
      explain: `Doğru sayım: çifti seç (10), kalan 6 ayakkabıyı 9 farklı çiftin 6'sından birer tane seç: C(9,6)·2<sup>6</sup>: 10·84·64 = 53,760; 53,760/125,970 = 1792/4199. C(18,6) ile sayım (≈ 1.47 > 1) olasılık olamaz. (Example 12b)`,
    },
    {
      q: `4 evli çift 8 sandalyeli bir sırada rastgele oturuyor. Hiçbir kocanın karısının yanında oturmama olasılığı kaçtır? (notlarda yalnızca soru var)`,
      options: [
        `12/35 ≈ 0.3429 (inclusion–exclusion: 1 − (1 − 3/7 + 2/21 − 1/105))`,
        `0 (çünkü 4·(1/4) = 1)`,
        `1/2`,
        `23/35`,
      ],
      answer: 0,
      explain: `k belirli çiftin yan yana olma olasılığı: 1/4, 1/14, 1/42, 1/105; Prop 4.4: P(∪E<sub>i</sub>) = 4/4 − 6/14 + 4/42 − 1/105 = 23/35; cevap 1 − 23/35 = 12/35 (13,824/40,320, enumerasyonla doğrulandı). 23/35 en az bir çiftin yan yana oturma olasılığıdır. (Example 13, H3 s.28)`,
    },
  ];

  /* ===================================================================================================== 2.5 */
  PT.content.summaries['2.5'] = `
<h2>2.5 Süreklilik özelliği ve öznel olasılık</h2>
<p class="note">Ders notu: H2 s.110–114; H4 s.1–4 (Week 3 s.31–34'te tekrar)</p>

<h3>Artan ve azalan olay dizileri</h3>
<p>{E<sub>n</sub>, n ≥ 1} bir olay dizisi olsun. Dizi <b>artan (increasing)</b> ise E<sub>1</sub> ⊂ E<sub>2</sub> ⊂ … ⊂ E<sub>n</sub> ⊂ E<sub>n+1</sub> ⊂ …; <b>azalan (decreasing)</b> ise E<sub>1</sub> ⊃ E<sub>2</sub> ⊃ … ⊃ E<sub>n</sub> ⊃ E<sub>n+1</sub> ⊃ … Bu iki durumda limit olay şöyle tanımlanır:</p>
<div class="model">Artan:   lim<sub>n→∞</sub> E<sub>n</sub> = ∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>
Azalan:  lim<sub>n→∞</sub> E<sub>n</sub> = ∩<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>

Proposition 6.1:  {E<sub>n</sub>, n ≥ 1} artan ya da azalan bir olay dizisi ise
                  lim<sub>n→∞</sub> P(E<sub>n</sub>) = P( lim<sub>n→∞</sub> E<sub>n</sub> )</div>
<p class="note">Notlarda bu ifadeler görsel olarak verilmiştir (s.110–112; Proposition 6.1'in ispatı notlarda yer almaz); standart yazımla yazılmıştır. Bu özellik olasılığa "probability as a <b>continuous set function</b>" adını verir: P, monoton olay dizilerinin limitiyle yer değiştirebilir.</p>

<h3>Örnekler (notlarda yok; node ile hesaplandı)</h3>
<ul>
  <li><b>Artan dizi:</b> zar atılıyor; E<sub>n</sub> = "ilk n atışta en az bir 6 geldi". E<sub>n</sub> ⊂ E<sub>n+1</sub> ve ∪E<sub>n</sub> = "bir noktada 6 gelir". P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup> (n = 1: 0.1667; n = 5: 0.5981; n = 10: 0.8385; n = 13: 0.9065; n = 20: 0.9739), lim P(E<sub>n</sub>) = 1 = P(∪E<sub>n</sub>). P(E<sub>n</sub>) ≥ 0.9 için en küçük n = 13.</li>
  <li><b>Azalan dizi:</b> F<sub>n</sub> = "ilk n atışta hiç 6 gelmedi" = E<sub>n</sub><sup>c</sup>. F<sub>n</sub> ⊃ F<sub>n+1</sub>, ∩F<sub>n</sub> = "6 hiç gelmez", P(F<sub>n</sub>) = (5/6)<sup>n</sup> → 0 = P(∩F<sub>n</sub>) (2.4'teki Example 2 ile uyumlu).</li>
  <li><b>Doğal sayılar üzerinde:</b> S = {1, 2, 3, …}; A<sub>n</sub> = {1, …, n} artan, lim A<sub>n</sub> = S; B<sub>n</sub> = {n, n+1, …} azalan, lim B<sub>n</sub> = ∩B<sub>n</sub> = ∅ ⇒ P(B<sub>n</sub>) → P(∅) = 0.</li>
  <li><b>Ayrık dizi artan değildir:</b> C<sub>n</sub> = {n} olayları ayrıktır (Axiom 3); ne artan ne azalandır, Prop 6.1 doğrudan uygulanmaz.</li>
</ul>

<h3>Probability as a measure of belief (H2 s.113–114; H4 s.3–4)</h3>
<p>Olasılığı "deney sürekli tekrarlanırsa olayın ne sıklıkla gerçekleştiği" olarak yorumlamıştık; ama "Hamlet'i Shakespeare'in yazmış olması %90 olasıdır" ya da "Oswald'ın tek başına hareket etmiş olma olasılığı .8" gibi ifadeler de kullanırız. Bunlar kişinin <b>inanç derecesinin (degree of belief)</b> ölçüsüdür: <b>personal (subjective) view</b>. İnanç ölçüsü aksiyomları sağlamalıdır: Julius Caesar'ı Shakespeare'in yazmış olmasından %70, Marlowe'un yazmış olmasından %10 emin isek, "Shakespeare veya Marlowe" için %80 eminizdir. Olasılığı göreli frekans ya da inanç olarak yorumlayalım, <b>matematiksel özellikleri değişmez</b>.</p>

<div class="warnbox"><b>Sınav tuzakları:</b>
<ul>
  <li>Prop 6.1 yalnızca <b>artan ya da azalan</b> diziler içindir; rastgele bir olay dizisi için lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>) iddiası genelde bir anlam taşımaz.</li>
  <li>Artanda limit <b>birleşim</b> (∪), azalanda <b>kesişim</b> (∩)'dir; ikisini karıştırma.</li>
  <li>Ayrık (mutually exclusive) olay dizisi ile artan olay dizisini karıştırma: Axiom 3 ayrık diziler, Prop 6.1 monoton diziler içindir.</li>
  <li>P(lim E<sub>n</sub>) = 0 olması limit olayın boş küme olması demek değildir (sonsuz zar atışında "hiç 6 gelmez" olayı gibi); yalnızca olasılığı 0'dır.</li>
  <li>Öznel olasılık da aksiyomlara uymak zorundadır; yalnızca yorum farklıdır, formüller aynıdır.</li>
</ul></div>
`;

  PT.content.concepts['2.5'] = [
    {
      q: `Bir olay dizisi {E<sub>n</sub>, n ≥ 1} için hangisi <b>artan (increasing)</b> dizinin tanımıdır?`,
      options: [
        `E<sub>1</sub> ⊃ E<sub>2</sub> ⊃ … ⊃ E<sub>n</sub> ⊃ E<sub>n+1</sub> ⊃ …`,
        `E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j)`,
        `P(E<sub>1</sub>) ≤ P(E<sub>2</sub>) ≤ …`,
        `E<sub>1</sub> ⊂ E<sub>2</sub> ⊂ … ⊂ E<sub>n</sub> ⊂ E<sub>n+1</sub> ⊂ …`,
      ],
      answer: 3,
      explain: `Artan dizi: her olay bir sonrakinin alt kümesidir (Week 2 s.111). Birinci seçenek azalan diziyi, ikincisi ayrık diziyi verir; olasılıkların artması ise olayların iç içe olması anlamına gelmez.`,
    },
    {
      q: `<b>Azalan</b> bir olay dizisi için lim<sub>n→∞</sub> E<sub>n</sub> olayı nasıl tanımlanır?`,
      options: [
        `∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>`,
        `∩<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>`,
        `E<sub>1</sub>`,
        `∅ (her zaman)`,
      ],
      answer: 1,
      explain: `Notlara göre artan dizide limit birleşim, azalan dizide kesişimdir (Week 2 s.111). Azalan dizide birleşim E<sub>1</sub> olur ve limit gibi davranmaz; kesişim boş küme olabilir ama her zaman değil.`,
    },
    {
      q: `Proposition 6.1 hangi olay dizileri için lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>) der?`,
      options: [
        `Her olay dizisi için`,
        `Yalnızca ayrık (mutually exclusive) diziler için`,
        `Yalnızca artan ya da azalan diziler için`,
        `Yalnızca olasılıkları 1/2'ye yakınsayan diziler için`,
      ],
      answer: 2,
      explain: `Proposition 6.1 (Week 2 s.112): "If {E<sub>n</sub>, n ≥ 1} is either an increasing or a decreasing sequence of events, then lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>)." Bu yüzden olasılığa "continuous set function" denir.`,
    },
    {
      q: `Zar atılıyor, E<sub>n</sub> = "ilk n atışta en az bir 6". Bu dizi hakkında hangisi doğrudur ve lim P(E<sub>n</sub>) kaçtır? (notlarda yok)`,
      options: [
        `Dizi azalandır; lim P(E<sub>n</sub>) = 0`,
        `Dizi artandır; lim P(E<sub>n</sub>) = 1 − 0 = 1 (P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup>)`,
        `Dizi ayrıktır; lim P(E<sub>n</sub>) = 1/6`,
        `Dizi ne artan ne azalandır; limit tanımsızdır`,
      ],
      answer: 1,
      explain: `İlk n atışta 6 gelmişse ilk n + 1 atışta da gelmiştir: E<sub>n</sub> ⊂ E<sub>n+1</sub>. P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup> → 1 = P(∪E<sub>n</sub>) = P("bir noktada 6 gelir").`,
    },
    {
      q: `F<sub>n</sub> = "ilk n atışta <b>hiç</b> 6 gelmedi" olsun (P(F<sub>n</sub>) = (5/6)<sup>n</sup>). lim P(F<sub>n</sub>) ve lim F<sub>n</sub> nedir? (notlarda yok)`,
      options: [
        `lim P(F<sub>n</sub>) = 0; lim F<sub>n</sub> = ∩F<sub>n</sub> = "6 hiç gelmez" ve olasılığı 0`,
        `lim P(F<sub>n</sub>) = 1; lim F<sub>n</sub> = S`,
        `lim P(F<sub>n</sub>) = 5/6; lim F<sub>n</sub> = F<sub>1</sub>`,
        `Limit yoktur çünkü dizi artandır`,
      ],
      answer: 0,
      explain: `F<sub>n</sub> ⊃ F<sub>n+1</sub> (azalan), limit kesişimdir ve Prop 6.1'e göre P(∩F<sub>n</sub>) = lim (5/6)<sup>n</sup> = 0. F<sub>n</sub> = E<sub>n</sub><sup>c</sup> olduğundan 1 − lim P(E<sub>n</sub>) = 0 ile uyumludur.`,
    },
    {
      q: `S = {1, 2, 3, …} üzerinde aşağıdaki dizilerden hangisi <b>artan</b> bir olay dizisidir?`,
      options: [
        `B<sub>n</sub> = {n, n+1, n+2, …}`,
        `C<sub>n</sub> = {n}`,
        `A<sub>n</sub> = {1, 2, …, n}`,
        `D<sub>n</sub> = {n+1, n+2, …}`,
      ],
      answer: 2,
      explain: `A<sub>n</sub> ⊂ A<sub>n+1</sub> olduğundan artandır, lim A<sub>n</sub> = ∪A<sub>n</sub> = S. B<sub>n</sub> ve D<sub>n</sub> azalandır; C<sub>n</sub> ayrık olaylardır, ne artan ne azalan.`,
    },
    {
      q: `S = {1, 2, 3, …} ve B<sub>n</sub> = {n, n+1, n+2, …} için lim B<sub>n</sub> ve lim P(B<sub>n</sub>) nedir? (notlarda yok)`,
      options: [
        `lim B<sub>n</sub> = S; lim P(B<sub>n</sub>) = 1`,
        `lim B<sub>n</sub> = {1}; lim P(B<sub>n</sub>) = P({1})`,
        `lim B<sub>n</sub> = ∅; lim P(B<sub>n</sub>) = P(∅) = 0`,
        `lim B<sub>n</sub> tanımsızdır`,
      ],
      answer: 2,
      explain: `B<sub>n</sub> azalandır ve hiçbir k, n &gt; k için B<sub>n</sub>'de değildir: ∩B<sub>n</sub> = ∅. Prop 6.1'e göre lim P(B<sub>n</sub>) = P(∅) = 0: Σ<sub>k</sub> P({k}) = 1 ise "kuyruk" olasılığı n büyürken 0'a gider.`,
    },
    {
      q: `E<sub>n</sub> artan bir olay dizisi ve P(E<sub>n</sub>) = n/(n+1) ise P(∪<sub>n=1</sub><sup>∞</sup> E<sub>n</sub>) kaçtır?`,
      options: [`0`, `1/2`, `1`, `∞`],
      answer: 2,
      explain: `Prop 6.1: P(∪E<sub>n</sub>) = lim P(E<sub>n</sub>) = lim n/(n+1) = 1. Olasılık 1'i aşamaz (Axiom 1), bu yüzden ∞ mümkün değildir.`,
    },
    {
      q: `Zar atışında E<sub>n</sub> = "ilk n atışta en az bir 6" olayı için P(E<sub>n</sub>) ≥ 0.9 sağlayan <b>en küçük n</b> kaçtır? (P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup>; node ile hesaplandı)`,
      options: [`10`, `12`, `13`, `14`],
      answer: 2,
      explain: `n = 12: 0.8878; n = 13: 0.9065 ≥ 0.9 (notlarda yok). Artan dizi olasılıkları 1'e yaklaşır ama hiçbir n için 1'e eşit olmaz.`,
    },
    {
      q: `Aşağıdakilerden hangileri <b>öznel (subjective) olasılık</b> görüşünü doğru tanımlar? (Birden fazla doğru olabilir.)`,
      options: [
        `Olasılık, kişinin bir ifadeye duyduğu inanç derecesinin ölçüsüdür`,
        `İnanç dereceleri de olasılık aksiyomlarını sağlamalıdır`,
        `Olasılık yalnızca aynı koşullarda tekrarlanabilen deneyler için tanımlıdır`,
        `Matematiksel özellikler (örn. Prop 4.1–4.4) frekans yorumundakinden farklıdır`,
      ],
      answer: [0, 1],
      explain: `Week 2 s.113–114: "measure of the degree of one's belief" aksiyomları sağlamalıdır; Shakespeare %70 + Marlowe %10 = %80. Frekans ya da inanç yorumunda matematiksel özellikler aynıdır.`,
    },
    {
      q: `"Oswald'ın tek başına hareket etmiş olma olasılığı .8'dir" cümlesi için göreli frekans tanımı neden uygun değildir?`,
      options: [
        `Çünkü .8 sayısı 1'den büyüktür`,
        `Çünkü olay tekrarlanabilir bir deney değildir; olasılık burada inanç derecesidir (subjective view)`,
        `Çünkü olasılık hiçbir zaman tarihsel olaylara uygulanamaz`,
        `Çünkü bu olay ölçülebilir olmayabilir (technical remark)`,
      ],
      answer: 1,
      explain: `Tarihsel, tekrarlanamayan bir olay için n(E)/n limitinden söz edilemez; notlar bu tür olasılıkları "personal or subjective view" olarak yorumlar (Week 2 s.113).`,
    },
    {
      q: `Proposition 6.1'e "probability as a <b>continuous set function</b>" denmesinin nedeni nedir?`,
      options: [
        `Olasılığın sürekli rastgele değişkenler için tanımlı olması`,
        `P'nin her olay için sürekli bir fonksiyon olması`,
        `P'nin artan ya da azalan olay dizilerinin limitiyle yer değiştirebilmesi: lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>), tıpkı sürekli bir fonksiyonun limitle yer değiştirmesi gibi`,
        `Olasılığın yalnızca aralıklar üzerinde tanımlı olması`,
      ],
      answer: 2,
      explain: `Süreklilik, fonksiyonun limit işlemiyle sıra değiştirebilmesidir; burada fonksiyon P, argüman olay dizisidir. Rastgele değişkenlerle ya da aralıklarla ilgisi yoktur (Week 2 s.110–112).`,
    },
  ];

  /* ===================================================================================================== formül kartı */
  PT.content.cheatsheet += `
    <h2>Bölüm 2 · Olasılığın aksiyomları</h2>
    <h3>2.1 Aksiyomlar</h3>
    <div class="model">Axiom 1:  0 ≤ P(E) ≤ 1
Axiom 2:  P(S) = 1
Axiom 3:  E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j) ⇒ P(∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>) = Σ<sub>i=1</sub><sup>∞</sup> P(E<sub>i</sub>)
Sonuç:    P(∅) = 0   (E<sub>1</sub> = S, E<sub>i</sub> = ∅ dizisi ile)
Göreli frekans: P(E) = lim n(E)/n  (limitin varlığı aksiyom olarak kabul edilir)</div>
    <p class="note">Öznel (subjective) yorum: olasılık = inanç derecesi; aksiyomlar aynıdır. Örnek: .70 + .10 = .80 (Shakespeare/Marlowe).</p>

    <h3>2.2 Temel önermeler</h3>
    <table>
      <tr><td><b>Prop 4.1</b></td><td>P(E<sup>c</sup>) = 1 − P(E)</td></tr>
      <tr><td><b>Prop 4.2</b></td><td>E ⊂ F ⇒ P(E) ≤ P(F)</td></tr>
      <tr><td><b>Prop 4.3</b></td><td>P(E ∪ F) = P(E) + P(F) − P(EF)</td></tr>
      <tr><td><b>Fark</b></td><td>P(EF<sup>c</sup>) = P(E) − P(EF);  P(E<sup>c</sup>F) = P(F) − P(EF)</td></tr>
      <tr><td><b>Union bound</b></td><td>P(∪A<sub>i</sub>) ≤ Σ P(A<sub>i</sub>)  (balık örneği: ≤ 10·0.01 = 0.1)</td></tr>
      <tr><td><b>Bonferroni</b></td><td>P(EF) ≥ P(E) + P(F) − 1  (.9, .8 ⇒ ≥ .7)</td></tr>
    </table>
    <div class="model">3 olay:  P(A ∪ B ∪ C) = ΣP(A) − ΣP(AB) + P(ABC)
Prop 4.4: P(∪<sub>i=1</sub><sup>n</sup> E<sub>i</sub>) = Σ<sub>r=1</sub><sup>n</sup> (−1)<sup>r+1</sup> Σ<sub>i<sub>1</sub>&lt;…&lt;i<sub>r</sub></sub> P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>r</sub></sub>)   (r'li toplamda C(n, r) terim)
Kitaplar: .5 + .4 − .3 = .6 ⇒ ikisini de beğenmeme = .4;   çift veya asal = 5/6</div>

    <h3>2.3 Eşit olasılıklı sonuçlar</h3>
    <div class="model">P(E) = |E| / |S|      (yalnızca eşit olasılıklı sonuçlar)
İki zar toplam 7: 6/36 = 1/6
6B+5S top, 3 çekiliş, 1B2S: C(6,1)C(5,2)/C(11,3) = 60/165 = 360/990 = 4/11
10 çift, 5 kişi, hiç evli çift yok: C(10,5)·2<sup>5</sup>/C(20,5) = 168/323 ≈ 0.5201
Komite 6E 9K, 3E2K: C(6,3)C(9,2)/C(15,5) = 240/1001
Özel top (n top, k çekiliş): k/n      Renk dizisi (n kırmızı, m mavi): 1/C(n+m, n)
Doğum günü: P(hiç eşleşme yok) = 365·364·…·(365 − n + 1)/365<sup>n</sup>;  n = 23 ⇒ eşleşme ≈ 0.5073
Şapka: P(hiç eşleşme yok) = Σ<sub>i=0</sub><sup>N</sup> (−1)<sup>i</sup>/i!  (N = 3: 1/3, N = 4: 3/8, N = 5: 11/30) → e<sup>−1</sup></div>

    <h3>2.4 Alıştırma cevapları (notlarda yok; node ile doğrulandı)</h3>
    <table>
      <tr><td>Ex. 1</td><td>yerine koymalı 9 sonuç; koymasız 6</td></tr>
      <tr><td>Ex. 2</td><td>|E<sub>n</sub>| = 5<sup>n−1</sup>, P(E<sub>n</sub>) = 5<sup>n−1</sup>/6<sup>n</sup>; P((∪E<sub>n</sub>)<sup>c</sup>) = 0</td></tr>
      <tr><td>Ex. 3</td><td>6<sup>15</sup> = 470,184,984,576;  6<sup>15</sup> − 3<sup>15</sup> = 470,170,635,669;  4<sup>15</sup> = 1,073,741,824</td></tr>
      <tr><td>Ex. 4</td><td>%70 (hiçbirini içmeyen);  %2 (puro içip sigara içmeyen)</td></tr>
      <tr><td>Ex. 5</td><td>50/100;  32/100;  1 − C(50,2)/C(100,2) = 149/198</td></tr>
      <tr><td>Ex. 6</td><td>8!/C(64,8) = 560/61,474,519 ≈ 9.11·10<sup>−6</sup></td></tr>
      <tr><td>Ex. 7</td><td>4·16/C(52,2) = 32/663 ≈ 0.0483</td></tr>
      <tr><td>Ex. 8</td><td>(n + 1)/2<sup>n</sup></td></tr>
      <tr><td>Ex. 9</td><td>(a) 1/18;  (b) 1/6;  (c) en az biri 13/18, tam biri 1/2</td></tr>
      <tr><td>Ex. 10</td><td>g/(b + g)</td></tr>
      <tr><td>Ex. 11</td><td>i = 1, 2, 3, 4: 1/64, 21/64, 9/16, 3/32</td></tr>
      <tr><td>Ex. 12</td><td>(a) 384/4199 ≈ 0.0915;  (b) 1792/4199 ≈ 0.4268</td></tr>
      <tr><td>Ex. 13</td><td>12/35 ≈ 0.3429</td></tr>
    </table>

    <h3>2.5 Süreklilik ve öznel olasılık</h3>
    <div class="model">Artan:  E<sub>1</sub> ⊂ E<sub>2</sub> ⊂ …   lim E<sub>n</sub> = ∪E<sub>i</sub>
Azalan: E<sub>1</sub> ⊃ E<sub>2</sub> ⊃ …   lim E<sub>n</sub> = ∩E<sub>i</sub>
Prop 6.1 (artan ya da azalan dizi için): lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>)</div>
    <p class="note">Prop 6.1 notlarda görsel; standart yazımla yazıldı.</p>
    <div class="warnbox"><b>Hatırlatma:</b> P(E ∪ F) = P(E) + P(F) yalnızca EF = ∅ iken; "en az bir" için tümleyen; sıralı ve sırasız modeli karıştırma; Σ P(E<sub>i</sub>) birleşimin olasılığı değildir.</div>
  `;
})();
