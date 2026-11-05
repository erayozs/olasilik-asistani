/* Bölüm 3a · Koşullu olasılık, çarpma kuralı, toplam olasılık, Bayes — özet, kavram soruları, formül kartı bölümü.
   Konular: 3.1 (H3 s.36–47), 3.2 (H3 s.48–53; H4 s.24 çözüm slaytı), 3.3 (H3 s.54–59; H5 s.7–9), 3.4 (H3 s.60–64; H5 s.10–12).
   Notlardaki formüllerin çoğu görsel; standart (Ross) yazımla yazıldı. Notlarda cevabı verilmeyen (yalnızca soru olan) örneklerin
   cevapları burada hesaplanmıştır ve "(notlarda yok)" / "(çözüm notlarda görünmüyor)" diye etiketlenmiştir.
   Tüm sayılar node ile doğrulandı (kesirli aritmetik + enumerasyon). Klasik script; window.PT.content'e ekler. */
(function () {
  const PT = window.PT;

  /* ------------------------------------------------------------------ 3.1 */
  PT.content.summaries['3.1'] = `
<h2>3.1 Koşullu olasılık (Conditional probability)</h2>
<p class="note">Ders notu: H3 s.36–47 (H4 s.6–17 tekrarı)</p>

<h3>Neden önemli? (H3 s.36–37)</h3>
<p>Uygulamada çoğu zaman belirli bir kısıt/grup altındaki olasılıkla ilgileniriz. Örnek (epidemiyoloji): genel nüfusta diyabet olasılığı yerine "35–50 yaş arası Asyalı kadınlarda" diyabet olasılığı daha anlamlıdır — bu bir <b>conditional probability</b>'dir. Önemi iki yönlüdür: (1) deney sonucu hakkında <b>kısmi bilgi</b> varsa istenen olasılıklar zaten koşulludur; (2) kısmi bilgi olmasa bile, bir olasılığı koşullu olasılıklar üzerinden hesaplamak çoğu zaman <b>daha kolaydır</b> (3.2 ve 3.3'te göreceğiz).</p>

<h3>İki zar: indirgenmiş örnek uzay (H3 s.38–39)</h3>
<p>İki zar atılıyor, 36 sonucun her biri 1/36. İlk zar 3 geldiği biliniyorsa, toplamın 8 olma olasılığı? Geriye yalnızca (3,1), (3,2), (3,3), (3,4), (3,5), (3,6) kalır; bunlar başta eşit olasılıklıydı, şimdi de eşittir: her biri 1/6, diğer 30 noktanın koşullu olasılığı 0. Dolayısıyla istenen olasılık <b>1/6</b> (sadece (3,5) uygun). E = "toplam 8", F = "ilk zar 3" ise bu değer P(E|F) ile gösterilir. F gerçekleşince F yeni (reduced) sample space olur; E'nin gerçekleşmesi için sonucun hem E'de hem F'de, yani EF'de olması gerekir.</p>

<h3>Tanım (Definition, Eq. 2.1 — H3 s.40)</h3>
<div class="model">P(F) &gt; 0 ise:   P(E|F) = P(EF) / P(F)          (2.1)</div>
<p>Eşit olasılıklı sonuçlarda bu, P(E|F) = |EF| / |F| demektir (sayma ile). Tanım yalnızca <b>P(F) &gt; 0</b> iken geçerlidir.</p>

<h3>Hileli zar: yeniden normalizasyon (H3 s.41–43)</h3>
<p>Çift sayılar tek sayıların 2 katı olasılıklı: tek sayılara 1/9, çiftlere 2/9 verilir. B = "tam kare" = {1, 4}, P(B) = 1/9 + 2/9 = 1/3. Zarın 3'ten büyük geldiği bilinsin: indirgenmiş uzay A = {4, 5, 6}. A içindeki noktalara özgün olasılıklarıyla <b>orantılı</b> yeni olasılıklar atanır: 5'e w, 4 ve 6'ya 2w; 5w = 1 ⇒ w = 1/5. B|A = {4} ⇒ P(B|A) = 2w = <b>2/5</b>. Aynı sonuç Eq. 2.1 ile: P(AB) = P({4}) = 2/9, P(A) = 5/9 ⇒ (2/9)/(5/9) = 2/5. Ders: aynı olay farklı örnek uzaylarında farklı olasılığa sahip olabilir (P(B) = 1/3, P(B|A) = 2/5). <span class="muted">(P(B|A) formülü notlarda görsel; standart yazımla yazıldı.)</span></p>

<h3>Tablo örneği (H3 s.44)</h3>
<p>Küçük bir kasabadaki üniversite mezunu yetişkinler cinsiyet ve istihdama göre sınıflandırılmış (tablo notlarda görsel; sayılar tablodan okundu). M: seçilen erkek, E: seçilen kişi çalışıyor. Slaytta yalnızca soru var; çözüm burada hesaplandı (notlarda yok):</p>
<table>
  <tr><th></th><th>Employed</th><th>Unemployed</th><th>Total</th></tr>
  <tr><td>Male</td><td>460</td><td>40</td><td>500</td></tr>
  <tr><td>Female</td><td>140</td><td>260</td><td>400</td></tr>
  <tr><td>Total</td><td>600</td><td>300</td><td>900</td></tr>
</table>
<div class="model">P(M|E) = P(ME)/P(E) = (460/900) / (600/900) = 460/600 = 23/30 ≈ 0.7667
(ters yön, notlarda yok:  P(E|M) = 460/500 = 23/25 = 0.92)</div>

<h3>Joe'nun anahtarı (H3 s.45–46)</h3>
<p>Joe anahtarın ceketin iki cebinden birinde olduğundan %80 emin: sol cepte %40, sağ cepte %40. Sol cep aranınca anahtar bulunmuyor. L: sol cepte, R: sağ cepte. İstenen P(R|L<sup>c</sup>):</p>
<div class="model">P(R|L<sup>c</sup>) = P(RL<sup>c</sup>) / P(L<sup>c</sup>) = P(R) / (1 − P(L)) = 0.4 / 0.6 = 2/3</div>
<p>(R ⊂ L<sup>c</sup> olduğundan RL<sup>c</sup> = R.)</p>

<h3>İki madeni para (H3 s.47)</h3>
<p>Para iki kez atılıyor, 4 nokta eşit olasılıklı. Slaytta yalnızca soru var, çözüm burada (notlarda yok): (a) ilk atış <b>tura (H)</b> ise indirgenmiş uzay {HH, HT} ⇒ P(HH | ilk H) = <b>1/2</b>. (b) en az bir H ise uzay {HH, HT, TH} ⇒ P(HH | en az bir H) = <b>1/3</b>. İki farklı koşul, iki farklı cevap.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>P(E|F) ≠ P(F|E).</b> Tabloda P(M|E) = 23/30 iken P(E|M) = 23/25. Payda her zaman <i>koşul</i> olayının olasılığıdır.</li>
  <li><b>P(F) &gt; 0</b> koşulu unutulmasın; tanım P(F) = 0 için kullanılamaz.</li>
  <li>Koşullama sonrası olasılıklar <b>yeniden normalize</b> edilmelidir: hileli zarda A = {4, 5, 6} noktaları eşit olasılıklı <i>değildir</i> (2/5, 1/5, 2/5). Eşit varsayarsan 1/3 bulursun (yanlış).</li>
  <li>"İlk atış H" ile "en az bir H" farklı koşullardır: 1/2 ≠ 1/3. Koşulu doğru kümeye çevir.</li>
  <li>Joe örneğinde cevap 0.4 değil <b>2/3</b>: payda 1 − P(L) = 0.6, koşul L<sup>c</sup> olduğu için.</li>
</ul></div>
`;

  PT.content.concepts['3.1'] = [
    {
      q: `Conditional probability tanımı P(E|F) = P(EF)/P(F) hangi koşulda tanımlıdır?`,
      options: [`P(E) &gt; 0`, `P(F) &gt; 0`, `P(EF) &gt; 0`, `P(E) + P(F) = 1`],
      answer: 1,
      explain: `Eq. 2.1 (H3 s.40) yalnızca P(F) > 0 iken geçerlidir; payda koşul olayının olasılığıdır, sıfır olamaz.`,
    },
    {
      q: `İki zar atılıyor (36 sonuç eşit olasılıklı). İlk zarın 3 geldiği biliniyor. Toplamın 8 olma olasılığı nedir?`,
      options: [`1/6`, `5/36`, `1/36`, `1/5`],
      answer: 0,
      explain: `İndirgenmiş uzay {(3,1),…,(3,6)} 6 eşit olasılıklı noktadır; yalnızca (3,5) toplamı 8 yapar ⇒ 1/6 (H3 s.38). 5/36 koşulsuz P(toplam=8)'dir; 1/5 ise ters yöndeki P(ilk=3 | toplam=8)'dir.`,
    },
    {
      q: `F olayı gerçekleştiği bilindiğinde aşağıdakilerden hangileri doğrudur? (Çoklu seçim)`,
      options: [
        `F yeni (reduced) sample space olur`,
        `F dışındaki sonuçların koşullu olasılığı 0 olur`,
        `F içindeki bir ω noktasının koşullu olasılığı P(ω)/P(F) olur`,
        `Her olay için P(E|F) = P(E) olur`,
      ],
      answer: [0, 1, 2],
      explain: `H3 s.39: F gerçekleşince örnek uzay F'ye indirgenir, olasılıklar P(F)'ye bölünerek yeniden normalize edilir. P(E|F) genel olarak P(E)'den farklıdır (ör. hileli zar: 2/5 ≠ 1/3).`,
    },
    {
      q: `Çift sayıların tek sayıların 2 katı olasılıklı olduğu zarda (tek: 1/9, çift: 2/9), B = "tam kare" ve A = {4, 5, 6} olsun. P(B|A) = ?`,
      options: [`1/3`, `2/5`, `2/9`, `1/2`],
      answer: 1,
      explain: `P(AB) = P({4}) = 2/9, P(A) = 1/9 + 2/9 + 2/9 = 5/9 ⇒ P(B|A) = (2/9)/(5/9) = 2/5 (H3 s.41–43). 1/3 koşulsuz P(B)'dir; A'nın noktalarını eşit alırsan da 1/3 bulursun (yanlış).`,
    },
    {
      q: `Aynı hileli zarda A = {4, 5, 6} verildiğinde "5 gelmesi"nin koşullu olasılığı nedir?`,
      options: [`1/9`, `1/3`, `1/5`, `2/5`],
      answer: 2,
      explain: `Yeniden normalizasyon: 5'e w, 4 ve 6'ya 2w; 5w = 1 ⇒ w = 1/5 (H3 s.42). Özgün 1/9 ve eşit paylaşım 1/3 yanlıştır; 2/5 çift sayıların (4 veya 6) tek tek değeridir.`,
    },
    {
      q: `Tablo örneğinde (Male: 460 employed, 40 unemployed; Female: 140 employed, 260 unemployed; toplam 900) P(M|E) nedir? (E: seçilen çalışıyor)`,
      options: [`23/25`, `23/45`, `5/9`, `23/30`],
      answer: 3,
      explain: `P(M|E) = P(ME)/P(E) = 460/600 = 23/30 ≈ 0.7667 (H3 s.44; tablo notlarda görsel). 23/25 = 460/500 ters yöndeki P(E|M)'dir; 23/45 = 460/900 = P(ME) birleşik olasılıktır; 5/9 = P(M)'dir.`,
    },
    {
      q: `Aynı tabloda P(E|M) (seçilen erkek ise çalışıyor olma olasılığı) nedir? (notlarda yok; tablodan hesaplanır)`,
      options: [`23/30`, `23/25`, `23/45`, `2/3`],
      answer: 1,
      explain: `Koşul "erkek" ⇒ payda 500: P(E|M) = 460/500 = 23/25 = 0.92. P(M|E) = 23/30 ile karıştırılmamalı: P(E|F) ≠ P(F|E).`,
    },
    {
      q: `Joe anahtarın sol cepte olma olasılığını %40, sağ cepte olma olasılığını %40 sanıyor. Sol cep aranıp anahtar bulunmadı. Sağ cepte olma (koşullu) olasılığı nedir?`,
      options: [`0.4`, `1/2`, `2/3`, `0.8`],
      answer: 2,
      explain: `P(R|L^c) = P(RL^c)/P(L^c) = P(R)/(1 − P(L)) = 0.4/0.6 = 2/3 (H3 s.46). 0.4 koşulsuz değerdir; 0.8 ise anahtarın iki cepten birinde olma olasılığıdır.`,
    },
    {
      q: `Joe örneğinde pay P(RL<sup>c</sup>) neden doğrudan P(R)'ye eşittir?`,
      options: [
        `Çünkü R ⊂ L<sup>c</sup>: anahtar sağ cepteyse zaten sol cepte değildir`,
        `Çünkü P(L<sup>c</sup>) = 1 olur`,
        `Çünkü L ile R aynı olaydır`,
        `Çünkü P(L) = 0 kabul edilir`,
      ],
      answer: 0,
      explain: `Sağ cepte olan anahtar sol cepte olamaz, yani R ⊂ L^c ve RL^c = R (H3 s.46). Böylece P(R|L^c) = P(R)/P(L^c) = 0.4/0.6 olur.`,
    },
    {
      q: `Bir madeni para iki kez atılıyor (4 nokta eşit olasılıklı). İlk atışın tura (H) geldiği bilindiğine göre iki atışın da H olma olasılığı nedir?`,
      options: [`1/4`, `1/3`, `2/3`, `1/2`],
      answer: 3,
      explain: `İndirgenmiş uzay {HH, HT}; yalnızca HH uygundur ⇒ 1/2 (H3 s.47a). P(HH|ilk H) = (1/4)/(1/2) = 1/2.`,
    },
    {
      q: `İki atışta "en az bir H geldiği" bilindiğine göre her iki atışın da H olma olasılığı nedir?`,
      options: [`1/3`, `1/2`, `1/4`, `2/3`],
      answer: 0,
      explain: `İndirgenmiş uzay {HH, HT, TH} (3 nokta); yalnızca HH uygun ⇒ P = (1/4)/(3/4) = 1/3 (H3 s.47b). "İlk atış H" koşulundan (1/2) farklıdır: koşul kümesi farklı.`,
    },
    {
      q: `Koşullu olasılığın önemine dair H3 s.37'de verilen gerekçeler hangileridir? (Çoklu seçim)`,
      options: [
        `Deney sonucu hakkında kısmi bilgi varken istenen olasılıklar zaten koşulludur`,
        `Kısmi bilgi olmasa bile olasılıkları koşullu olasılıklar üzerinden hesaplamak çoğu zaman daha kolaydır`,
        `Koşullu olasılık her zaman koşulsuz olasılıktan büyüktür`,
        `Koşullu olasılık yalnızca eşit olasılıklı örnek uzaylarda tanımlıdır`,
      ],
      answer: [0, 1],
      explain: `H3 s.37 iki gerekçe verir: kısmi bilgi durumu ve hesabı kolaylaştırma. Koşullu olasılık koşulsuzdan küçük de büyük de olabilir ve herhangi bir olasılık uzayında tanımlıdır (P(F) > 0 ise).`,
    },
    {
      q: `P(E) = 0.4, P(F) = 0.2 ve P(EF) = 0.1 olsun. P(E|F) nedir?`,
      options: [`0.25`, `0.5`, `0.1`, `0.4`],
      answer: 1,
      explain: `P(E|F) = P(EF)/P(F) = 0.1/0.2 = 0.5. 0.25 = P(EF)/P(E) = P(F|E)'dir (ters yön tuzağı); 0.4 koşulsuz P(E)'dir.`,
    },
    {
      q: `İki zar atıldı ve toplamın 8 olduğu biliniyor (5 eşit olasılıklı sonuç: (2,6),(3,5),(4,4),(5,3),(6,2)). İlk zarın 3 olma olasılığı nedir? (notlarda yok)`,
      options: [`1/6`, `1/5`, `5/36`, `1/36`],
      answer: 1,
      explain: `Eşit olasılıklı sonuçlarda P(E|F) = |EF|/|F| = 1/5. Bu, ters yöndeki P(toplam=8 | ilk=3) = 1/6'dan farklıdır — P(E|F) ≠ P(F|E).`,
    },
    {
      q: `Hileli zar örneği (H3 s.43) hangi noktayı örnekler?`,
      options: [
        `Aynı olay, farklı örnek uzaylarına göre farklı olasılığa sahip olabilir (P(B) = 1/3 iken P(B|A) = 2/5)`,
        `Koşullu olasılık her zaman koşulsuz olasılığa eşittir`,
        `Koşul olayının olasılığı payda'da yer almaz`,
        `Koşullama yapılırken noktalara eşit olasılık verilmelidir`,
      ],
      answer: 0,
      explain: `H3 s.43: "events may have different probabilities when considered relative to different sample spaces". P(B|A), orijinal S'deki P(AB)/P(A) ile hesaplanır; noktalar eşit olasılıklı yapılmaz, orantılı kalır.`,
    },
  ];

  /* ------------------------------------------------------------------ 3.2 */
  PT.content.summaries['3.2'] = `
<h2>3.2 Çarpma kuralı (Multiplication rule)</h2>
<p class="note">Ders notu: H3 s.48–53 (H4 s.18–24 tekrarı; kart örneğinin çözüm slaytı H4 s.24'te)</p>

<h3>İki olay için (Eq. 2.2 — H3 s.48)</h3>
<p>Koşullu olasılık tanımının (Eq. 2.1) her iki tarafını P(F) ile çarparsak E ve F'nin birlikte gerçekleşme olasılığı elde edilir: "F'nin olasılığı × F verilmişken E'nin olasılığı". Kesişim olasılığını hesaplamada çok kullanışlıdır.</p>
<div class="model">P(EF) = P(F) · P(E|F)          (2.2)
(roller değişince:  P(EF) = P(E) · P(F|E), P(E) &gt; 0)</div>

<h3>Örnek: Celine (H3 s.49–50)</h3>
<p>Celine Fransızca ya da kimya dersi seçecek; A alma olasılığı Fransızcada 1/2, kimyada 2/3. Karar adil bir yazı-tura ile veriliyor. C: kimyayı seçer, A: A notu alır. İstenen P(CA):</p>
<div class="model">P(CA) = P(C) · P(A|C) = (1/2)(2/3) = 1/3</div>
<p>(notlarda yok, ek hesap: Fransızcadan A alma olasılığı (1/2)(1/2) = 1/4, kimyadan 1/3 ⇒ toplam P(A) = 7/12; bu 3.3'teki toplam olasılık kanunudur.)</p>

<h3>Örnek: urn, 8 kırmızı 4 beyaz top (H3 s.51)</h3>
<p>Yerine koymadan 2 top çekiliyor. Slaytta yalnızca soru var; çözüm burada hesaplandı (notlarda yok). R<sub>i</sub>: i. çekilen kırmızı.</p>
<div class="model">(a) Her top eşit olasılıklı seçilir:
    P(R<sub>1</sub>R<sub>2</sub>) = P(R<sub>1</sub>) P(R<sub>2</sub>|R<sub>1</sub>) = (8/12)(7/11) = 14/33 ≈ 0.4242
    (kontrol: C(8,2)/C(12,2) = 28/66 = 14/33)
(b) Kırmızı ağırlığı r, beyaz ağırlığı w; seçilme olasılığı = ağırlık / urndaki toplam ağırlık:
    P(R<sub>1</sub>) = 8r/(8r + 4w);  P(R<sub>2</sub>|R<sub>1</sub>) = 7r/(7r + 4w)
    P(R<sub>1</sub>R<sub>2</sub>) = [8r/(8r + 4w)] · [7r/(7r + 4w)]
    Örnek: r = 2, w = 1 ⇒ (16/20)(14/18) = 28/45 ≈ 0.6222;  r = w ⇒ 14/33 (a şıkkına döner)</div>

<h3>Genel çarpma kuralı (H3 s.52)</h3>
<div class="model">P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>···E<sub>n</sub>) = P(E<sub>1</sub>) P(E<sub>2</sub>|E<sub>1</sub>) P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>) ··· P(E<sub>n</sub>|E<sub>1</sub>···E<sub>n−1</sub>)</div>
<p>Her çarpan, <b>kendisinden önceki tüm olaylar verilmişken</b> hesaplanır. (Eq. 2.1'in tekrarlı uygulanmasıyla çarpımın teleskopik olarak sadeleştiği görülür.)</p>

<h3>Örnek: 52 kart, 4 el, her elde bir as (H3 s.53; çözüm H4 s.24)</h3>
<p>Deste rastgele 13'er kartlık 4 ele bölünüyor. E<sub>i</sub>: i. elde tam 1 as var. p = P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>E<sub>4</sub>):</p>
<div class="model">P(E<sub>1</sub>) = C(4,1)·C(48,12) / C(52,13) ≈ 0.4388
P(E<sub>2</sub>|E<sub>1</sub>) = C(3,1)·C(36,12) / C(39,13) ≈ 0.4623
P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>) = C(2,1)·C(24,12) / C(26,13) = 13/25 = 0.52
P(E<sub>4</sub>|E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>) = 1
p = çarpım = (39·26·13)/(51·50·49) = 2197/20825 ≈ 0.1055   (sadeleşmiş biçim notlarda yok; hesaplandı)</div>
<p>Dördüncü el: ilk üçünde birer as varsa kalan 13 kartta tam bir as vardır, olasılık 1.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li>Çarpanlar <b>koşullu</b> olmalı: P(E<sub>1</sub>E<sub>2</sub>) = P(E<sub>1</sub>)·P(E<sub>2</sub>|E<sub>1</sub>); ikinci çarpan P(E<sub>2</sub>) <i>değildir</i>. Yerine koymadan çekimde 2. çekimin olasılığı 1. çekimin sonucuna göre değişir.</li>
  <li>Urn (a): doğru 14/33; yerine koymalı hesap (8/12)² = 4/9 ya da yalnızca 7/11 yazmak yanlış.</li>
  <li>Ağırlıklı urn (b): ikinci çarpanın paydası <b>7r + 4w</b>'dir (çekilen kırmızı top toplam ağırlıktan r düşürür), 8r + 4w değil.</li>
  <li>P(CA) = 1/3 ile P(A|C) = 2/3'ü karıştırma: P(CA) yazı-tura faktörü 1/2'yi de içerir.</li>
  <li>Kart örneğinde son çarpan P(E<sub>4</sub>|E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>) = 1'dir; çarpımda yer alır, ancak değeri değiştirmez — gerekçesi (kalan 13 kartta tam 1 as) söylenmelidir.</li>
</ul></div>
`;

  PT.content.concepts['3.2'] = [
    {
      q: `Çarpma kuralı (Eq. 2.2) ile aşağıdaki eşitliklerden hangileri geçerlidir? (Çoklu seçim; P(E) &gt; 0, P(F) &gt; 0)`,
      options: [
        `P(EF) = P(F) P(E|F)`,
        `P(EF) = P(E) P(F|E)`,
        `P(EF) = P(E|F) / P(F)`,
        `P(EF) = P(E) + P(F|E)`,
      ],
      answer: [0, 1],
      explain: `Eq. 2.1'i P(F) ile (ya da roller değişince P(E) ile) çarparak P(EF) = P(F)P(E|F) = P(E)P(F|E) elde edilir (H3 s.48). Diğer iki ifade boyut/biçim olarak yanlıştır.`,
    },
    {
      q: `Celine adil bir yazı-tura ile ders seçiyor (Fransızca/kimya). A alma olasılığı Fransızcada 1/2, kimyada 2/3. P(kimya seçer ve A alır) = ?`,
      options: [`2/3`, `7/12`, `1/2`, `1/3`],
      answer: 3,
      explain: `P(CA) = P(C)P(A|C) = (1/2)(2/3) = 1/3 (H3 s.50). 2/3 yalnızca P(A|C)'dir; 7/12 ise ders fark etmeksizin A alma olasılığıdır (3.3).`,
    },
    {
      q: `Celine örneğinde P(CA) = 1/3 iken neden P(A|C) = 2/3'ten küçüktür?`,
      options: [
        `Çünkü P(CA), kimyayı seçme olasılığı P(C) = 1/2 ile çarpılmış değerdir`,
        `Çünkü yazı-tura hileli olduğu için`,
        `Çünkü P(A|C), P(CA)'ya bölünerek bulunur`,
        `Çünkü Celine kimyada daha az başarılıdır`,
      ],
      answer: 0,
      explain: `P(CA) = P(C)·P(A|C) = (1/2)(2/3). Koşullu olasılık "kimya seçildiği biliniyor" varsayar; birleşik olasılık ise seçimin kendisinin olasılığını da içerir (H3 s.50).`,
    },
    {
      q: `8 kırmızı, 4 beyaz top içeren urndan yerine koymadan 2 top çekiliyor ve her top eşit olasılıklı seçiliyor. İkisinin de kırmızı olma olasılığı nedir?`,
      options: [`4/9`, `14/33`, `7/11`, `2/3`],
      answer: 1,
      explain: `P(R1R2) = (8/12)(7/11) = 14/33 ≈ 0.4242; kontrol: C(8,2)/C(12,2) = 28/66 (H3 s.51; çözüm notlarda yok). 4/9 yerine koymalı çekilişin sonucudur.`,
    },
    {
      q: `Ağırlıklı urn: her kırmızı topun ağırlığı r, her beyazın w; bir topun seçilme olasılığı ağırlığı / urndaki toplam ağırlık. Her iki topun da kırmızı olma olasılığı hangisidir? (8 kırmızı, 4 beyaz, yerine koymadan 2 çekiliş)`,
      options: [
        `[8r/(8r + 4w)] · [8r/(8r + 4w)]`,
        `[8r/(8r + 4w)] · [7r/(7r + 4w)]`,
        `[8r/(8r + 4w)] · [7r/(8r + 4w − 1)]`,
        `(8/12)(7/11)`,
      ],
      answer: 1,
      explain: `İlk çekimden sonra toplam ağırlık 8r + 4w − r = 7r + 4w, kırmızı ağırlığı 7r olur: P(R2|R1) = 7r/(7r + 4w) (H3 s.51; çözüm notlarda yok). Son seçenek yalnızca r = w özel durumunda geçerlidir.`,
    },
    {
      q: `Ağırlıklı urnda r = 2, w = 1 için P(R1R2) nedir? (notlarda yok)`,
      options: [`14/33`, `16/25`, `2/3`, `28/45`],
      answer: 3,
      explain: `(16/20)(14/18) = (4/5)(7/9) = 28/45 ≈ 0.6222. 16/25 yerine koymalı çekilişin (4/5)² değeridir; 14/33 ise ağırlıksız (r = w) durumdur.`,
    },
    {
      q: `Ağırlıklı urnda r = w olursa P(R1R2) neye döner?`,
      options: [`1/2`, `14/33`, `4/9`, `1`],
      answer: 1,
      explain: `r = w ise [8r/(12r)]·[7r/(11r)] = (8/12)(7/11) = 14/33; yani ağırlıksız (a) şıkkı elde edilir (H3 s.51).`,
    },
    {
      q: `Genel çarpma kuralına (H3 s.52) göre P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>) hangisine eşittir?`,
      options: [
        `P(E<sub>1</sub>) P(E<sub>2</sub>|E<sub>1</sub>) P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>)`,
        `P(E<sub>1</sub>) P(E<sub>2</sub>|E<sub>1</sub>) P(E<sub>3</sub>|E<sub>2</sub>)`,
        `P(E<sub>1</sub>) + P(E<sub>2</sub>|E<sub>1</sub>) + P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>)`,
        `P(E<sub>1</sub>) P(E<sub>2</sub>) P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>)`,
      ],
      answer: 0,
      explain: `Her çarpan, öncekilerin hepsi verilmişken hesaplanır: P(E1)P(E2|E1)P(E3|E1E2). P(E3|E2) yalnızca E2 verir, E1'i atlar; toplam ise kesişim olasılığı vermez.`,
    },
    {
      q: `52 kartlık deste 13'er kartlık 4 ele bölünüyor. İlk üç elde birer as olduğu biliniyor. Dördüncü elde tam bir as olma olasılığı nedir?`,
      options: [`1/4`, `13/52`, `1/13`, `1`],
      answer: 3,
      explain: `Dört as ilk üç ele birer tane dağıldıysa kalan 13 kartın (4. el) içinde tam bir as kalır: P(E4|E1E2E3) = 1 (H4 s.24).`,
    },
    {
      q: `Kart örneğinde (H4 s.24) P(E<sub>2</sub>|E<sub>1</sub>) = C(3,1)·C(36,12) / C(39,13) ifadesi nasıl yorumlanır?`,
      options: [
        `1. el çıkarıldıktan sonra 39 kart kalır; bunların 3'ü as, 36'sı as değildir; 2. el 1 as + 12 as-olmayan kart almalıdır`,
        `52 kartın tamamından 13 kart seçilir, 3 as bulunur`,
        `1. elde 3 as, 2. elde 36 kart vardır`,
        `Kalan 39 kartta 4 as vardır, 13 kart seçilir`,
      ],
      answer: 0,
      explain: `E1 gerçekleştiyse 1. elde tam 1 as vardır; kalan 39 kartta 3 as ve 36 as-olmayan kart bulunur. 2. elin tam 1 asa sahip olma olasılığı C(3,1)C(36,12)/C(39,13) ≈ 0.4623'tür.`,
    },
    {
      q: `52 kartlık destenin 4 ele bölünmesinde her elde tam bir as bulunma olasılığı p kaçtır?`,
      options: [`3/32 (= 4!/4⁴)`, `2197/20825 ≈ 0.1055`, `1/4`, `1/24`],
      answer: 1,
      explain: `Çarpma kuralı: p = (39·26·13)/(51·50·49) = 2197/20825 ≈ 0.1055 (H3 s.53, H4 s.24; sadeleşmiş biçim burada hesaplandı). 3/32 = 0.09375 yakın ama yanlış bir sezgisel değerdir.`,
    },
    {
      q: `Çarpma kuralı hangi durumda özellikle kullanışlıdır? (H3 s.48)`,
      options: [
        `Koşullu olasılıklar biliniyorken kesişimin (ve çok olayın birlikte gerçekleşmesinin) olasılığını hesaplarken`,
        `P(F) = 0 olduğunda P(E|F)'yi hesaplarken`,
        `Birleşimin olasılığını doğrudan bulmak için`,
        `P(E|F)'yi her zaman P(E)'ye eşitlemek için`,
      ],
      answer: 0,
      explain: `H3 s.48: Eq. 2.2 "is often quite useful in computing the probability of the intersection of events". Birleşim için toplama kuralı, P(F) = 0 için ise tanım uygulanamaz.`,
    },
    {
      q: `8 kırmızı, 4 beyaz top içeren urndan (eşit olasılıklı, yerine koymadan) 3 top çekiliyor. Üçünün de kırmızı olma olasılığı nedir? (notlarda yok)`,
      options: [`8/27`, `14/33`, `14/55`, `6/10`],
      answer: 2,
      explain: `Genel çarpma kuralı: (8/12)(7/11)(6/10) = 336/1320 = 14/55 ≈ 0.2545; kontrol: C(8,3)/C(12,3) = 56/220 = 14/55. 8/27 yerine koymalı (2/3)³'tür.`,
    },
  ];

  /* ------------------------------------------------------------------ 3.3 */
  PT.content.summaries['3.3'] = `
<h2>3.3 Toplam olasılık kanunu (Law of total probability)</h2>
<p class="note">Ders notu: H3 s.54–59; H5 s.7–9 (H4 s.25–27 ilk kısmın tekrarı)</p>

<h3>İki parçalı biçim (H3 s.54–55, Eq. 3.1)</h3>
<p>E ve F olayları için E = EF ∪ EF<sup>c</sup> yazılır: bir sonucun E'de olması için ya hem E hem F'de ya da E'de ama F'de olmaması gerekir (Figure 3.1). EF ve EF<sup>c</sup> açıkça <b>mutually exclusive</b> olduğundan Axiom 3'ten:</p>
<div class="model">P(E) = P(EF) + P(EF<sup>c</sup>)
     = P(E|F) P(F) + P(E|F<sup>c</sup>) P(F<sup>c</sup>)
     = P(E|F) P(F) + P(E|F<sup>c</sup>) [1 − P(F)]          (3.1)</div>
<p>Yorum (H3 s.55): P(E), "F oldu" ve "F olmadı" koşullu olasılıklarının <b>ağırlıklı ortalamasıdır</b>; her koşullu olasılık, koşul olayının kendi olasılığı kadar ağırlık alır. Bir olasılığı doğrudan hesaplamak zorken, ikinci bir olayın olup olmamasına <i>koşullayarak</i> hesaplamak kolaylaşır.</p>

<h3>Örnek: sigorta (H3 s.56)</h3>
<p>Nüfusun %30'u kaza yatkın (accident prone). Bir yıl içinde kaza olasılığı yatkınlar için 0.4, yatkın olmayanlar için 0.2. A: yeni poliçe sahibi 1 yıl içinde kaza yapar, F: yatkın.</p>
<div class="model">(a) P(A) = P(A|F)P(F) + P(A|F<sup>c</sup>)P(F<sup>c</sup>) = (0.4)(0.3) + (0.2)(0.7) = 0.12 + 0.14 = 0.26
(b) (slaytta soru var; çözüm Bayes ile, notlarda yok)
    P(F|A) = P(A|F)P(F)/P(A) = 0.12/0.26 = 6/13 ≈ 0.4615</div>
<p>P(A) = 0.26, 0.2 ile 0.4 arasındadır — ağırlıklı ortalama olduğu için. Kaza yapınca yatkın olma olasılığı %30'dan %46'ya yükselir.</p>

<h3>Örnek: as-pika oyunu (H3 s.57–59)</h3>
<p>Deste karılıyor, kartlar tek tek açılıyor. Oyuncu istediği anda "sıradaki kart maça ası" diye tahmin edebilir; doğruysa kazanır. Hiç tahmin yapılmadıysa ve son kart kaldıysa da kazanmış sayılır. Hangi strateji iyi, hangisi kötü? <b>Her strateji 1/52 olasılıkla kazanır!</b> Kanıt (tümevarım): n kartlık, içinde maça ası bulunan deste için kazanma olasılığı strateji ne olursa olsun 1/n. n = 1 için açık. n − 1 için doğru varsayılsın; strateji ilk kartı tahmin etme olasılığı p olan bir strateji olsun, G: ilk kart tahmin edilir. G ise kazanma olasılığı 1/n. G<sup>c</sup> ise: ilk kartın maça ası olmama olasılığı (n−1)/n, bundan sonra kalan n−1 kartlık destede tümevarım varsayımıyla kazanma 1/(n−1):</p>
<div class="model">P{win | G<sup>c</sup>} = ((n−1)/n)(1/(n−1)) = 1/n
P{win} = P{win|G}P(G) + P{win|G<sup>c</sup>}(1 − P(G)) = (1/n)p + (1/n)(1 − p) = 1/n</div>

<h3>Genel biçim: partition (H5 s.7–9, Eq. 3.4)</h3>
<p>F<sub>1</sub>, …, F<sub>n</sub> <b>mutually exclusive</b> olaylar ve ∪F<sub>i</sub> = S (tam olarak biri gerçekleşir: <b>exhaustive</b>) ise E = ∪ EF<sub>i</sub> ve EF<sub>i</sub>'ler ayrıktır:</p>
<div class="model">P(E) = Σ<sub>i=1..n</sub> P(EF<sub>i</sub>) = Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>) P(F<sub>i</sub>)          (3.4)</div>
<p>Eq. 3.4'e <b>law of total probability</b> denir; P(E), P(E|F<sub>i</sub>)'lerin P(F<sub>i</sub>) ağırlıklı ortalamasıdır. Ek örnek (notlarda yok): 3 fabrika üretimin %50, %30, %20'sini yapıyor, kusur oranları %2, %3, %5 ⇒ P(kusurlu) = 0.5·0.02 + 0.3·0.03 + 0.2·0.05 = 0.029.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Ağırlıkları unutma:</b> P(E) ≠ P(E|F) + P(E|F<sup>c</sup>) (0.4 + 0.2 = 0.6, oysa P(A) = 0.26). Koşullu olasılıklar P(F) ve P(F<sup>c</sup>) ile çarpılıp toplanır.</li>
  <li>Parçalar hem <b>mutually exclusive</b> hem <b>exhaustive</b> olmalı; biri eksikse formül yanlış olur. Ağırlıklar toplamı 1'dir: P(F) + P(F<sup>c</sup>) = 1.</li>
  <li>Doğru ağırlık P(F<sup>c</sup>) = 1 − P(F) = 0.7'dir; P(F) = 0.3'ü iki kez kullanma.</li>
  <li>P(A) = 0.26 koşulsuz kaza olasılığıdır; P(F|A) = 6/13 posterior'dur (3.4). İkisini karıştırma.</li>
  <li>As-pika oyununda "akıllı strateji" yoktur: sonuç 1/52'dir; tümevarım adımında P{win|G<sup>c</sup>} = 1/n bulunduğuna dikkat.</li>
</ul></div>
`;

  PT.content.concepts['3.3'] = [
    {
      q: `E ve F olayları için law of total probability'nin (Eq. 3.1) iki parçalı biçimi hangisidir?`,
      options: [
        `P(E) = P(E|F) + P(E|F<sup>c</sup>)`,
        `P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)P(F)`,
        `P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)P(F<sup>c</sup>)`,
        `P(E) = P(F|E)P(F) + P(F|E<sup>c</sup>)P(F<sup>c</sup>)`,
      ],
      answer: 2,
      explain: `E = EF ∪ EF^c ayrık birleşimdir; Axiom 3 ve çarpma kuralıyla P(E) = P(E|F)P(F) + P(E|F^c)P(F^c) (H3 s.54, Eq. 3.1). Diğer biçimlerde ağırlıklar yanlış ya da hiç yoktur.`,
    },
    {
      q: `E = EF ∪ EF<sup>c</sup> yazıldıktan sonra P(E) = P(EF) + P(EF<sup>c</sup>) eşitliği hangi aksiyomdan gelir? (H3 s.54)`,
      options: [`Axiom 1 (0 ≤ P(E) ≤ 1)`, `Axiom 2 (P(S) = 1)`, `Axiom 3 (ayrık olayların birleşiminin olasılığı toplamdır)`, `Bayes formülü`],
      answer: 2,
      explain: `EF ve EF^c ortak nokta içermez (mutually exclusive); H3 s.54: "by Axiom 3" P(EF ∪ EF^c) = P(EF) + P(EF^c).`,
    },
    {
      q: `Sigorta örneği: nüfusun %30'u kaza yatkın; bir yıl içinde kaza olasılığı yatkınlar için 0.4, yatkın olmayanlar için 0.2. Yeni bir poliçe sahibinin 1 yıl içinde kaza yapma olasılığı nedir?`,
      options: [`0.6`, `0.26`, `0.3`, `0.12`],
      answer: 1,
      explain: `P(A) = (0.4)(0.3) + (0.2)(0.7) = 0.12 + 0.14 = 0.26 (H3 s.56). 0.6 ağırlıksız toplamdır (yanlış); 0.12 yalnızca "yatkın ve kaza" kolunun olasılığıdır.`,
    },
    {
      q: `Sigorta örneğinde yeni poliçe sahibi kaza yaptı. Kaza yatkın olma olasılığı nedir? (çözüm notlarda yok; Bayes ile hesaplanır)`,
      options: [`0.4`, `0.3`, `0.12`, `6/13`],
      answer: 3,
      explain: `P(F|A) = P(A|F)P(F)/P(A) = 0.12/0.26 = 6/13 ≈ 0.4615. 0.4 P(A|F)'dir (ters yön), 0.3 ön olasılıktır (prior), 0.12 ise ortak olasılık P(FA).`,
    },
    {
      q: `Eq. 3.1'in yorumu (H3 s.55) aşağıdakilerden hangisidir?`,
      options: [
        `P(E), P(E|F) ve P(E|F<sup>c</sup>) değerlerinin, koşul olaylarının olasılıklarıyla ağırlıklandırılmış ortalamasıdır`,
        `P(E), P(E|F) ve P(E|F<sup>c</sup>)'nin aritmetik ortalamasıdır`,
        `P(E), P(E|F)'ye her zaman eşittir`,
        `P(E), P(E|F) ve P(E|F<sup>c</sup>)'nin toplamıdır`,
      ],
      answer: 0,
      explain: `H3 s.55: her koşullu olasılığa, üzerine koşullandığı olayın gerçekleşme olasılığı kadar ağırlık verilir. Bu yüzden 0.26, 0.2 ile 0.4 arasında kalır; ağırlıklar eşit değilse aritmetik ortalama (0.3) yanlıştır.`,
    },
    {
      q: `Law of total probability (Eq. 3.4) için F<sub>1</sub>, …, F<sub>n</sub> olaylarından hangi özellikler gerekir? (Çoklu seçim)`,
      options: [
        `İkişer ikişer mutually exclusive olmaları`,
        `Birleşimlerinin S'ye eşit olması (exhaustive: biri mutlaka gerçekleşir)`,
        `Olasılıklarının birbirine eşit olması`,
        `n = 2 olması`,
      ],
      answer: [0, 1],
      explain: `H5 s.7–9: F_i'ler mutually exclusive ve ∪F_i = S olmalıdır; böylece E = ∪EF_i ayrık parçalara bölünür. Eşit olasılık ya da n = 2 şartı yoktur.`,
    },
    {
      q: `Üç fabrika üretimin %50, %30 ve %20'sini yapıyor; kusurlu ürün oranları sırasıyla %2, %3 ve %5. Rastgele bir ürünün kusurlu olma olasılığı nedir? (notlarda yok)`,
      options: [`0.029`, `0.033`, `0.10`, `0.02`],
      answer: 0,
      explain: `Eq. 3.4: 0.5·0.02 + 0.3·0.03 + 0.2·0.05 = 0.010 + 0.009 + 0.010 = 0.029. 0.033 oranların ağırlıksız ortalaması (2+3+5)/3 %'dir — yanlış.`,
    },
    {
      q: `P(F) = 0.3 olsun. Eq. 3.1'in üçüncü satırındaki P(E|F<sup>c</sup>) teriminin ağırlığı nedir?`,
      options: [`0.3`, `0.7`, `1`, `0.3 · 0.7`],
      answer: 1,
      explain: `H3 s.54: P(E) = P(E|F)P(F) + P(E|F^c)[1 − P(F)]; ağırlık P(F^c) = 1 − 0.3 = 0.7. İki ağırlığın toplamı 1'dir.`,
    },
    {
      q: `As-pika oyununda (52 kart, maça ası tahmini) stratejiler hakkında doğru ifade hangisidir? (H3 s.57–58)`,
      options: [
        `Her strateji için kazanma olasılığı 1/52'dir; stratejiler arasında fark yoktur`,
        `En son karta kadar beklemek daha iyidir, çünkü deste küçüldükçe olasılık 1/2'ye yaklaşır`,
        `Hemen ilk kartı tahmin etmek, sonradan tahmin etmekten daha iyidir`,
        `Açılan kartlara bakan stratejiler 1/26 olasılıkla kazanır`,
      ],
      answer: 0,
      explain: `Tümevarımla n kartlı destede kazanma olasılığının strateji ne olursa olsun 1/n olduğu gösterilir (H3 s.58–59). Deste küçülse de "ası henüz görmemiş olma" olasılığı da aynı oranda küçülür.`,
    },
    {
      q: `As-pika kanıtında strateji ilk kartı tahmin etmiyorsa (G<sup>c</sup>), kazanma olasılığı nasıl bulunur?`,
      options: [`p/n`, `1/(n−1)`, `((n−1)/n)·(1/(n−1)) = 1/n`, `(n−1)/n`],
      answer: 2,
      explain: `İlk kartın maça ası olmama olasılığı (n−1)/n; bu durumda kalan n−1 kartlı destede tümevarım varsayımıyla kazanma 1/(n−1). Çarpım 1/n'dir (H3 s.58).`,
    },
    {
      q: `As-pika kanıtının son adımı P{win} = P{win|G}P(G) + P{win|G<sup>c</sup>}(1 − P(G)) = (1/n)p + (1/n)(1 − p) = 1/n hangi sonucun uygulamasıdır?`,
      options: [
        `Law of total probability (Eq. 3.1) — G ve G<sup>c</sup> bir partition oluşturur`,
        `Yalnızca tanım P(E|F) = P(EF)/P(F)`,
        `Sadece Axiom 2`,
        `Bayes formülünün posterior hesabı`,
      ],
      answer: 0,
      explain: `G (ilk kart tahmin edilir) ve G^c olayları S'yi ayrık parçalar; kazanma olasılığı Eq. 3.1 ile koşullu olasılıkların ağırlıklı ortalaması olarak yazılır (H3 s.59).`,
    },
    {
      q: `52 kartlık desteden rastgele iki kart çekiliyor (yerine koymadan). İkinci kartın as olma olasılığı nedir? (notlarda yok)`,
      options: [`1/13`, `1/17`, `1/12`, `1/221`],
      answer: 0,
      explain: `İlk kartın as olup olmamasına koşullayalım: (4/52)(3/51) + (48/52)(4/51) = 12/2652 + 192/2652 = 204/2652 = 1/13. Hesap, ilk kartı görmeden de ikinci kartın as olma olasılığının 4/52 olduğunu gösterir.`,
    },
    {
      q: `Urn I'de 3 kırmızı 2 mavi, Urn II'de 1 kırmızı 4 mavi top var. Adil bir yazı-tura ile urn seçiliyor ve urndan rastgele bir top çekiliyor. Kırmızı top çekme olasılığı nedir? (notlarda yok)`,
      options: [`4/5`, `1/2`, `2/5`, `1/5`],
      answer: 2,
      explain: `Eq. 3.1: (1/2)(3/5) + (1/2)(1/5) = 3/10 + 1/10 = 2/5. 4/5 koşullu olasılıkları ağırlıksız toplamanın sonucudur (yanlış).`,
    },
    {
      q: `P(E)'yi doğrudan hesaplamak zor olduğunda toplam olasılık kanunu neden kullanışlıdır? (H3 s.55)`,
      options: [
        `Çünkü bir ikinci olayın gerçekleşip gerçekleşmediğine koşullandığında olasılıkları hesaplamak çoğu zaman çok daha kolaydır`,
        `Çünkü P(E) = P(E|F) olur`,
        `Çünkü P(F) ve P(F<sup>c</sup>) hiç gerekmez`,
        `Çünkü koşullu olasılıklar her zaman 1/2'dir`,
      ],
      answer: 0,
      explain: `H3 s.55: "there are many instances in which it is difficult to compute the probability of an event directly, but it is straightforward to compute it once we know whether or not some second event has occurred".`,
    },
  ];

  /* ------------------------------------------------------------------ 3.4 */
  PT.content.summaries['3.4'] = `
<h2>3.4 Bayes formülü (Bayes's formula)</h2>
<p class="note">Ders notu: H3 s.60–64; H5 s.10–12 (H4 s.28–32 tekrarı)</p>

<h3>Proposition 3.1 / Eq. 3.5 (H5 s.10–11)</h3>
<p>F<sub>1</sub>, …, F<sub>n</sub> mutually exclusive ve exhaustive olsun (tam olarak biri gerçekleşir). E'nin gerçekleştiği biliniyor ve hangi F<sub>j</sub>'nin de gerçekleştiğini merak ediyoruz. Çarpma kuralı payı, Eq. 3.4 (toplam olasılık) paydayı verir:</p>
<div class="model">P(F<sub>j</sub>|E) = P(EF<sub>j</sub>) / P(E)
          = P(E|F<sub>j</sub>) P(F<sub>j</sub>) / Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>) P(F<sub>i</sub>)          (3.5)</div>
<p>Eq. 3.5'e İngiliz filozof Thomas Bayes'in adıyla <b>Bayes's formula</b> denir. F<sub>j</sub>'ler konu hakkındaki "hypothesis"ler olarak düşünülürse, formül deneyden önceki görüşlerin [P(F<sub>j</sub>)] deney kanıtıyla nasıl değişmesi gerektiğini gösterir. P(F<sub>j</sub>) <b>prior</b> (ilk/ön) olasılık, E'nin gözlenmesinden sonraki P(F<sub>j</sub>|E) <b>posterior</b> (güncellenmiş) olasılıktır. (Formül notlarda görsel; standart yazımla yazıldı.) Tüm posterior'ların toplamı 1'dir: Σ<sub>j</sub> P(F<sub>j</sub>|E) = 1.</p>

<h3>Örnek: çoktan seçmeli test (H3 s.60–61)</h3>
<p>Öğrenci soruyu ya bilir (olasılık p) ya da tahmin eder (1 − p); tahmin edenin doğru yapma olasılığı 1/m (m şık sayısı). K: bilir, C: doğru cevap verir. Doğru cevap verdiğine göre bildiğine olasılık:</p>
<div class="model">P(K|C) = P(C|K)P(K) / [P(C|K)P(K) + P(C|K<sup>c</sup>)P(K<sup>c</sup>)]
       = p / [p + (1/m)(1 − p)] = m·p / [1 + (m − 1)p]
m = 5, p = 1/2  ⇒  P(K|C) = 5/6                           (notlardaki örnek)
m = 4, p = 1/5  ⇒  (1/5)/(1/5 + (4/5)(1/4)) = 1/2          (notlarda yok)
m = 3, p = 3/10 ⇒  9/16 = 0.5625                           (notlarda yok)</div>
<p>Yorum: m büyüdükçe tahminle doğru yapma olasılığı düşer, dolayısıyla doğru cevaptan "bildi" sonucuna varmak güçlenir; m = 1 ise P(K|C) = p (doğru cevap hiçbir bilgi vermez).</p>

<h3>Örnek: kan testi (H3 s.62–64)</h3>
<p>Test, hastalık varken %95 etkili (P(+|D) = 0.95); sağlıklı kişilerde %1 "false positive" (P(+|D<sup>c</sup>) = 0.01); nüfusun %0.5'i hasta (P(D) = 0.005). Test pozitif çıktı; hasta olma olasılığı?</p>
<div class="model">P(D|+) = P(+|D)P(D) / [P(+|D)P(D) + P(+|D<sup>c</sup>)P(D<sup>c</sup>)]
       = (.95)(.005) / [(.95)(.005) + (.01)(.995)]
       = 0.00475 / 0.0147 = 95/294 ≈ 0.3231</div>
<p><b>"200 kişi" sezgisi (H3 s.64):</b> %0.5 ⇒ ortalama her 200 kişiden 1'i hasta; test bu kişiyi 0.95 olasılıkla doğrular ⇒ <b>0.95</b> "doğru pozitif". Geri kalan 199 sağlıklı kişide ortalama (199)(.01) = <b>1.99</b> yanlış pozitif çıkar. Pozitif sonucu doğru çıkan oran 0.95/(0.95 + 1.99) = 95/294 ≈ 0.323. Yani testin %95 etkili olmasına rağmen pozitif sonucun doğru olma olasılığı yalnızca ≈ %32'dir, çünkü hastalık nadirdir. (notlarda yok: yaygınlık %5 olsaydı P(D|+) = 5/6 ≈ 0.833 olurdu.)</p>

<h3>H5 s.12: iki tip para (yalnızca soru; çözüm burada)</h3>
<p>Bir urnda 2 tip A ve 1 tip B para var; A için P(tura) = 1/4, B için 3/4. Rastgele bir para seçilip atıldı, tura geldi. A olma olasılığı? (çözüm notlarda görünmüyor; Bayes ile hesaplandı)</p>
<div class="model">P(A|H) = (1/4)(2/3) / [(1/4)(2/3) + (3/4)(1/3)] = (1/6)/(5/12) = 2/5</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>P(E|F) ≠ P(F|E):</b> P(+|D) = 0.95 ama P(D|+) = 0.3231. "Test %95 doğru, o hâlde pozitifse %95 hastayım" demek klasik hatadır.</li>
  <li>Paydada <b>tüm</b> hipotezlerin katkısı bulunur: yalnızca hasta kolunu yazarsan sonuç hep 1 çıkar. Payda = P(E).</li>
  <li><b>Prior'ı (taban oranı) unutma:</b> P(D) = 0.005 küçük olduğu için çok sayıdaki sağlıklı kişinin false positive'leri baskın çıkar.</li>
  <li>Posterior'lar toplamı 1 olmalı (6/13 + 7/13 = 1): kontrol için kullan.</li>
  <li>Çoktan seçmeli testte P(K|C) = p değildir: doğru cevap verdiğini bilmek p'yi p/(p + (1−p)/m)'ye yükseltir.</li>
</ul></div>
`;

  PT.content.concepts['3.4'] = [
    {
      q: `Bayes's formula'nın (Proposition 3.1, Eq. 3.5) doğru yazımı hangisidir? (F<sub>1</sub>, …, F<sub>n</sub> mutually exclusive ve exhaustive)`,
      options: [
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) P(F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>) P(F<sub>i</sub>)`,
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>)`,
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) P(E) / Σ<sub>i</sub> P(F<sub>i</sub>)`,
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) P(F<sub>j</sub>) / P(F<sub>j</sub>)`,
      ],
      answer: 0,
      explain: `H5 s.10: P(Fj|E) = P(EFj)/P(E) = P(E|Fj)P(Fj) / Σ P(E|Fi)P(Fi). Pay çarpma kuralı, payda Eq. 3.4'ten gelir; prior ağırlıklar P(Fi) formülde yer almak zorundadır.`,
    },
    {
      q: `Bayes terminolojisinde prior ve posterior olasılıklar hangileridir? (H5 s.11)`,
      options: [
        `Prior: P(F<sub>j</sub>); posterior: P(F<sub>j</sub>|E)`,
        `Prior: P(F<sub>j</sub>|E); posterior: P(F<sub>j</sub>)`,
        `Prior: P(E|F<sub>j</sub>); posterior: P(F<sub>j</sub>|E)`,
        `Prior: P(E); posterior: P(E|F<sub>j</sub>)`,
      ],
      answer: 0,
      explain: `H5 s.11: başlangıçtaki P(Fj) "prior", E gözlendikten sonraki koşullu P(Fj|E) "updated/posterior" olasılıktır.`,
    },
    {
      q: `Çoktan seçmeli testte öğrenci soruyu p olasılıkla bilir, 1 − p olasılıkla 1/m şansla tahmin eder. m = 5, p = 1/2 iken, doğru cevap veren öğrencinin soruyu gerçekten bilme olasılığı nedir?`,
      options: [`1/2`, `3/5`, `1/5`, `5/6`],
      answer: 3,
      explain: `P(K|C) = mp/(1 + (m−1)p) = (5/2)/(1 + 2) = 5/6 (H3 s.61). 1/2 prior'dır, 3/5 = P(C) = 1/2 + (1/2)(1/5) doğru cevap verme olasılığıdır.`,
    },
    {
      q: `Aynı testte m = 4 şık ve p = 1/5 ise P(bildi | doğru) nedir? (notlarda yok)`,
      options: [`1/5`, `2/5`, `4/5`, `1/2`],
      answer: 3,
      explain: `P(C) = (1/5)(1) + (4/5)(1/4) = 2/5; P(K|C) = (1/5)/(2/5) = 1/2. Formülle de: mp/(1+(m−1)p) = (4/5)/(1 + 3/5) = 1/2.`,
    },
    {
      q: `P(K|C) = mp / [1 + (m − 1)p] için aşağıdakilerden hangileri doğrudur? (Çoklu seçim; 0 &lt; p &lt; 1)`,
      options: [
        `p sabitken m büyüdükçe P(K|C) artar`,
        `m = 1 ise P(K|C) = p olur`,
        `P(K|C) her zaman p'ye eşittir`,
        `P(K|C) her zaman p'den büyük ya da eşittir`,
      ],
      answer: [0, 1, 3],
      explain: `m = 1: p/(1 + 0) = p. m büyüdükçe tahminle doğru yapma şansı (1/m) azalır, posterior p'den uzaklaşıp 1'e yaklaşır; m ≥ 1 için P(K|C) ≥ p'dir. Her zaman p'ye eşit olması iddiası yanlıştır (m = 5, p = 1/2 ⇒ 5/6).`,
    },
    {
      q: `Kan testi: P(+|D) = 0.95, P(+|D<sup>c</sup>) = 0.01, P(D) = 0.005. Test pozitif çıkan bir kişinin hasta olma olasılığı P(D|+) nedir?`,
      options: [`0.95`, `95/294 ≈ 0.3231`, `0.99`, `0.005`],
      answer: 1,
      explain: `P(D|+) = (.95)(.005)/[(.95)(.005) + (.01)(.995)] = 95/294 ≈ 0.323 (H3 s.63). 0.95 ters yöndeki P(+|D)'dir; 0.005 prior'dır.`,
    },
    {
      q: `Aynı kan testinde rastgele seçilen bir kişinin testinin pozitif çıkma olasılığı P(+) nedir?`,
      options: [`0.00475`, `0.00995`, `0.0147`, `0.95`],
      answer: 2,
      explain: `Eq. 3.4: P(+) = P(+|D)P(D) + P(+|D^c)P(D^c) = 0.00475 + 0.00995 = 0.0147. 0.00475 yalnızca "hasta ve pozitif" kolu, 0.00995 yalnızca "sağlıklı ve pozitif" koludur; payda ikisinin toplamıdır.`,
    },
    {
      q: `Kan testinin "200 kişi" sezgisinde (H3 s.64): her 200 kişiden ortalama 1'i hasta, 199'u sağlıklıdır. Bu 199 sağlıklı kişiden ortalama kaçında yanlış pozitif sonuç çıkar?`,
      options: [`0.95`, `0.01`, `199`, `1.99`],
      answer: 3,
      explain: `(199)(.01) = 1.99 yanlış pozitif; hasta kişiden ortalama 0.95 doğru pozitif. Doğru çıkan pozitif oranı 0.95/(0.95 + 1.99) = 95/294 ≈ 0.323.`,
    },
    {
      q: `Kan testi sonucuna göre aşağıdakilerden hangileri doğrudur? (Çoklu seçim)`,
      options: [
        `P(+|D) = 0.95 hastalık varken testin pozitif çıkma olasılığıdır; P(D|+)'den farklı bir niceliktir`,
        `P(D|+) = 0.95'tir`,
        `Hastalık nadir (prior küçük) olduğu için pozitif sonuçların çoğu yanlış pozitiftir; P(D|+) ≈ 0.32 &lt; 0.95`,
        `P(D|+) verilen bilgilerden hesaplanamaz`,
      ],
      answer: [0, 2],
      explain: `P(E|F) ≠ P(F|E). Bayes ile P(D|+) = 95/294 hesaplanır ve çok küçük prior (0.005) yüzünden %95'in epey altındadır (H3 s.62–64).`,
    },
    {
      q: `Aynı test (P(+|D) = 0.95, P(+|D<sup>c</sup>) = 0.01) hastalık yaygınlığı %5 olan bir popülasyonda uygulansaydı P(D|+) ne olurdu? (notlarda yok)`,
      options: [`0.95`, `0.3231`, `5/6 ≈ 0.8333`, `0.5`],
      answer: 2,
      explain: `P(D|+) = (.95)(.05)/[(.95)(.05) + (.01)(.95)] = 0.0475/0.057 = 5/6. Prior büyüdükçe posterior da büyür: aynı test, farklı taban oranında farklı bir cevap verir.`,
    },
    {
      q: `Bayes formülünün paydası olan Σ P(E|F<sub>i</sub>) P(F<sub>i</sub>) neyin ifadesidir?`,
      options: [`P(F<sub>j</sub>)`, `P(E) (law of total probability, Eq. 3.4)`, `Σ P(F<sub>i</sub>|E) = 1`, `P(E|F<sub>j</sub>)`],
      answer: 1,
      explain: `Payda, Eq. 3.4 ile E'nin koşulsuz olasılığıdır: P(E) = Σ P(E|Fi)P(Fi). Paydayı yalnızca ilgilenilen hipotezin terimiyle sınırlamak (ör. sadece hasta kolu) sonucu hatalı biçimde 1 yapar.`,
    },
    {
      q: `Bayes formülünün türetilmesinde hangi araçlar kullanılır? (Çoklu seçim)`,
      options: [
        `Payda için: P(E) = Σ P(E|F<sub>i</sub>) P(F<sub>i</sub>) (law of total probability, Eq. 3.4)`,
        `Pay için: P(EF<sub>j</sub>) = P(E|F<sub>j</sub>) P(F<sub>j</sub>) (çarpma kuralı)`,
        `Koşullu olasılık tanımı P(F<sub>j</sub>|E) = P(EF<sub>j</sub>)/P(E)`,
        `F<sub>j</sub>'lerin eşit olasılıklı olması zorunluluğu`,
      ],
      answer: [0, 1, 2],
      explain: `H5 s.10: P(Fj|E) = P(EFj)/P(E); pay çarpma kuralı, payda Eq. 3.4'tür. F_j'lerin eşit olasılıklı olması gerekmez (sigorta örneğinde 0.3 ve 0.7).`,
    },
    {
      q: `Sigorta örneğinde P(yatkın | kaza) = 6/13 bulunmuştu. Kaza yapan birinin yatkın olmama olasılığı nedir? (notlarda yok)`,
      options: [`0.7`, `0.74`, `6/13`, `7/13`],
      answer: 3,
      explain: `Posterior olasılıklar 1'e toplanır: P(F^c|A) = 1 − 6/13 = 7/13; doğrudan: (0.2)(0.7)/0.26 = 0.14/0.26 = 7/13. 0.7 prior'dır, 0.74 ise P(kaza yok)'tur.`,
    },
    {
      q: `Bir urnda 2 tip A ve 1 tip B para var; A için P(tura) = 1/4, B için 3/4. Rastgele seçilen para atıldı ve tura geldi. Paranın tip A olma olasılığı nedir? (H5 s.12 sorusu; cevap notlarda görünmüyor, Bayes ile hesaplandı)`,
      options: [`2/3`, `1/4`, `2/5`, `1/6`],
      answer: 2,
      explain: `P(A|H) = (1/4)(2/3) / [(1/4)(2/3) + (3/4)(1/3)] = (1/6)/(5/12) = 2/5. 2/3 prior'dır, 1/4 P(H|A)'dır, 1/6 ortak olasılık P(AH)'dir; tura B için daha olası olduğundan A'nın olasılığı 2/3'ten 2/5'e düşer.`,
    },
    {
      q: `Bir deneyde P(E) = 0.2, P(E|F) = 0.5, P(F) = 0.1 olsun. P(F|E) nedir? (P(E|F) ≠ P(F|E) tuzağı)`,
      options: [`0.5`, `0.25`, `0.1`, `0.2`],
      answer: 1,
      explain: `P(F|E) = P(E|F)P(F)/P(E) = (0.5)(0.1)/0.2 = 0.25. P(E|F) = 0.5 verilmişti; P(F|E) farklı bir değerdir. (Bayes'in iki olaylı özel hâli: P(F|E) = P(EF)/P(E).)`,
    },
  ];

  /* --------------------------------------------------------- formül kartı */
  PT.content.cheatsheet += `
<h2>Bölüm 3a · Koşullu olasılık, çarpma kuralı, toplam olasılık, Bayes</h2>
<table>
  <tr><th>Kavram</th><th>Formül</th><th>Not</th></tr>
  <tr><td><b>Conditional probability</b> (Eq. 2.1)</td><td>P(E|F) = P(EF)/P(F)</td><td>P(F) &gt; 0 şart; F yeni sample space; eşit olasılıklıda |EF|/|F|</td></tr>
  <tr><td><b>Multiplication rule</b> (Eq. 2.2)</td><td>P(EF) = P(F)·P(E|F) = P(E)·P(F|E)</td><td>Kesişim; roller değiştirilebilir</td></tr>
  <tr><td><b>Genel çarpma kuralı</b></td><td>P(E<sub>1</sub>E<sub>2</sub>···E<sub>n</sub>) = P(E<sub>1</sub>)P(E<sub>2</sub>|E<sub>1</sub>)···P(E<sub>n</sub>|E<sub>1</sub>···E<sub>n−1</sub>)</td><td>Her çarpan öncekilerin hepsi verilmişken</td></tr>
  <tr><td><b>Total probability</b> (Eq. 3.1)</td><td>P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)P(F<sup>c</sup>)</td><td>Ağırlıklı ortalama; P(F<sup>c</sup>) = 1 − P(F)</td></tr>
  <tr><td><b>Total probability, partition</b> (Eq. 3.4)</td><td>P(E) = Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)</td><td>F<sub>i</sub> mutually exclusive + exhaustive</td></tr>
  <tr><td><b>Bayes's formula</b> (Eq. 3.5)</td><td>P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)</td><td>Prior P(F<sub>j</sub>) → posterior P(F<sub>j</sub>|E)</td></tr>
</table>
<div class="box"><b>Hatırlatma:</b> P(E|F) ≠ P(F|E). Payda daima koşul olayının olasılığıdır. Posterior'lar toplamı 1'dir.</div>
<h3>Sınavda sık kullanılan sayılar (notlardaki örnekler)</h3>
<table>
  <tr><td>İki zar, ilk = 3 ⇒ toplam 8</td><td>1/6</td><td>Hileli zar P(B|A), A = {4,5,6}</td><td>2/5</td></tr>
  <tr><td>Tablo: P(M|E) = 460/600</td><td>23/30 ≈ 0.7667</td><td>Joe'nun anahtarı P(R|L<sup>c</sup>)</td><td>2/3</td></tr>
  <tr><td>Para: P(HH | ilk H)</td><td>1/2</td><td>Para: P(HH | en az bir H)</td><td>1/3</td></tr>
  <tr><td>Celine P(kimya ∩ A) = (1/2)(2/3)</td><td>1/3</td><td>Urn 8K/4B: P(ikisi de kırmızı)</td><td>(8/12)(7/11) = 14/33</td></tr>
  <tr><td>Ağırlıklı urn</td><td colspan="3">[8r/(8r + 4w)] · [7r/(7r + 4w)]</td></tr>
  <tr><td>52 kart, 4 el, her elde 1 as</td><td colspan="3">(39·26·13)/(51·50·49) = 2197/20825 ≈ 0.1055</td></tr>
  <tr><td>Sigorta P(kaza)</td><td>0.26</td><td>Sigorta P(yatkın | kaza)</td><td>6/13</td></tr>
  <tr><td>As-pika, her strateji</td><td>1/52 (n kartta 1/n)</td><td>Çoktan seçmeli P(bildi | doğru)</td><td>p/(p + (1−p)/m) = mp/(1 + (m−1)p); m = 5, p = 1/2 ⇒ 5/6</td></tr>
  <tr><td>Kan testi (.95 / .01 / .005)</td><td colspan="3">P(D|+) = 95/294 ≈ 0.3231 (200 kişide: 0.95 doğru + 1.99 yanlış pozitif)</td></tr>
</table>
`;
})();
