/* Bölüm 3c · Bağımsız olaylar (Independent Events) — konu 3.8
   Kaynak: H5 s.24–56; H6 s.1–24 (H6 s.25 P(·|F) tekrarıdır; H6 s.26–27 Random Variables başlar).
   Notlardaki formüllerin çoğu görsel; standart (Ross) yazımla yazıldı.
   Notlarda olmayan eklemeler "(notlarda yok)" etiketlidir. Tüm sayılar node ile doğrulandı. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 3.8 */
  PT.content.summaries['3.8'] = `
<h2>3.8 Bağımsız olaylar (Independent Events)</h2>
<p class="note">Ders notu: H5 s.24–56; H6 s.1–24 (H6 s.1–24, H5 s.28–56'daki slaytların tekrarıdır; iletişim kanalı örneği yalnızca H5 s.36–40'ta yer alır. Formüllerin çoğu notlarda görseldir, standart Ross yazımıyla verilmiştir.)</p>

<p>Genel olarak F'nin gerçekleştiğini bilmek E'nin olasılığını değiştirir: P(E|F) ≠ P(E). Özel olarak <b>F bilgisinin E'nin olasılığını değiştirmediği</b> durumda — yani P(E|F) = P(E) olduğunda — E ve F <b>bağımsız (independent)</b> denir. P(E|F) = P(EF)/P(F) olduğundan bu eşitlik P(F) = 0 durumunu da kapsayan simetrik bir tanıma dönüşür.</p>

<h3>İki olayın bağımsızlığı ve tümleyenler (H5 s.24–26)</h3>
<div class="model"><b>Tanım — Eq. (4.1):</b>  P(EF) = P(E)P(F)   ⇔   E ve F bağımsız (independent)
Sağlanmıyorsa E ve F <b>bağımlı (dependent)</b> denir.
Simetri: E, F'den bağımsızsa F de E'den bağımsızdır.

<b>Proposition 4.1 (H5 s.26):</b>  E ve F bağımsızsa şu çiftler de bağımsızdır:
  • E ve F<sup>c</sup>       (kanıt: E = EF ∪ EF<sup>c</sup> ayrık ⇒ P(EF<sup>c</sup>) = P(E) − P(E)P(F) = P(E)P(F<sup>c</sup>))
  • E<sup>c</sup> ve F
  • E<sup>c</sup> ve F<sup>c</sup></div>

<p><b>Temel örnekler (H5 s.25):</b></p>
<ul>
  <li><b>52 iskambil kartı:</b> E = As (P(E) = 4/52 = 1/13), F = Maça (P(F) = 13/52 = 1/4). Kesişim Maça Ası: P(EF) = 1/52 = (4/52)(13/52) ⇒ <b>bağımsız</b>.</li>
  <li><b>İki madeni para:</b> 4 eşit olası sonuç {(H,H), (H,T), (T,H), (T,T)}. E = ilk para tura ({(H,H),(H,T)}, P(E) = 1/2), F = ikinci para yazı ({(H,T),(T,T)}, P(F) = 1/2). P(EF) = P({(H,T)}) = 1/4 = (1/2)(1/2) ⇒ <b>bağımsız</b>.</li>
</ul>

<div class="box"><b>Kritik ayrım · Bağımsız (independent) ≠ Ayrık (mutually exclusive):</b>
P(E) &gt; 0 ve P(F) &gt; 0 olan <b>ayrık</b> iki olay (EF = ∅) <b>asla bağımsız olamaz!</b> Çünkü ayrık olduklarında P(EF) = 0, oysa P(E)P(F) &gt; 0'dır. Sezgi: F'nin gerçekleştiğini bilmek, E'nin kesinlikle gerçekleşmediğini (P(E|F) = 0) söyler — yani F, E hakkında en güçlü bilgiyi verir (uç negatif bağımlılık).
<i>(notlarda yok)</i> Yalnızca P(E) = 0 veya P(F) = 0 ise hem ayrık hem bağımsız olabilirler (P = 0 veya P = 1 olan olay her olaydan bağımsızdır).</div>

<h3>Üç ve n olayın bağımsızlığı — ikili bağımsızlık yetmez! (H5 s.27–30; H6 s.1–3)</h3>
<p>E hem F'den hem G'den bağımsız olsa bile E, <b>FG kesişiminden bağımsız olmak zorunda değildir</b> (H5 s.27):</p>
<p><b>Klasik karşı örnek (H5 s.27, iki adil zar):</b> E = zarların toplamı 7, F = ilk zar 4, G = ikinci zar 3 olsun.</p>
<div class="model">P(E) = 6/36 = 1/6,   P(F) = 6/36 = 1/6,   P(G) = 6/36 = 1/6
İkili kontroller:
  P(EF) = P({(4,3)}) = 1/36 = (1/6)(1/6) = P(E)P(F)   ✓  (E, F bağımsız)
  P(EG) = P({(4,3)}) = 1/36 = (1/6)(1/6) = P(E)P(G)   ✓  (E, G bağımsız)
  P(FG) = P({(4,3)}) = 1/36 = (1/6)(1/6) = P(F)P(G)   ✓  (F, G bağımsız)
Üçlü kontrol:
  P(EFG) = P({(4,3)}) = 1/36  ≠  (1/6)<sup>3</sup> = 1/216 = P(E)P(F)P(G)   ✗
  (Ayrıca P(E | FG) = 1 ≠ 1/6: ilk zar 4 ve ikinci zar 3 ise toplam kesinlikle 7'dir!)</div>

<p>Bu yüzden üç (ve n) olayın bağımsızlığı için <b>tüm alt kümelerde</b> çarpım kuralı gerekir (H5 s.28–30; H6 s.1–3):</p>
<div class="model"><b>Üç olay (H5 s.28):</b> E, F, G bağımsızdır  ⇔  <b>4 eşitliğin hepsi</b> sağlanır:
  P(EFG) = P(E)P(F)P(G),   P(EF) = P(E)P(F),   P(EG) = P(E)P(G),   P(FG) = P(F)P(G)

<b>Sonuç (H5 s.29):</b> E, F, G bağımsızsa E, F ve G'den türetilen <i>her</i> olaydan bağımsızdır.
  Örn. P[E(F ∪ G)] = P(EF ∪ EG) = P(EF) + P(EG) − P(EFG)
                   = P(E)[P(F) + P(G) − P(FG)] = P(E)P(F ∪ G)

<b>n olay (H5 s.30):</b> E<sub>1</sub>,…,E<sub>n</sub> bağımsızdır ⇔ her alt küme {E<sub>1'</sub>,…,E<sub>r'</sub>} (2 ≤ r ≤ n) için
  P(E<sub>1'</sub>E<sub>2'</sub>⋯E<sub>r'</sub>) = P(E<sub>1'</sub>)P(E<sub>2'</sub>)⋯P(E<sub>r'</sub>)     <i>(toplam 2<sup>n</sup> − n − 1 eşitlik — notlarda yok)</i>
<b>Sonsuz olay kümesi:</b> her <i>sonlu</i> alt kümesi bağımsızsa bağımsızdır.</div>

<h3>Bağımsız denemeler (Independent trials) ve "en az bir" (H5 s.31–35; H6 s.4–8)</h3>
<p>Bir deney alt deneyler (subexperiments) dizisinden oluşuyorsa ve herhangi bir alt deney grubunun sonucu diğerlerinin olasılıklarını etkilemiyorsa alt deneyler <b>bağımsız</b> denir; her alt deney aynı sonuç kümesine sahipse bunlara <b>deneme (trial)</b> denir (H5 s.31).</p>
<p><b>Örnek (H5 s.32–35):</b> Her denemede başarı olasılığı p, başarısızlık 1 − p olan sonsuz bağımsız deneme dizisi (E<sub>i</sub> = i. denemede başarısızlık):</p>
<div class="model">(a) İlk n denemede <b>en az 1 başarı</b>:  1 − P(E<sub>1</sub>⋯E<sub>n</sub>) = 1 − (1 − p)<sup>n</sup>
(b) İlk n denemede <b>tam k başarı</b>:   C(n, k) p<sup>k</sup> (1 − p)<sup>n−k</sup>
(c) <b>Tüm (sonsuz) denemeler başarı</b>: P(∩<sub>i=1..∞</sub> E<sub>i</sub><sup>c</sup>) = lim<sub>n→∞</sub> p<sup>n</sup> = { 0 (p &lt; 1);  1 (p = 1) }</div>
<p>Part (c)'de Bölüm 2.5'teki olasılığın <b>süreklilik özelliği</b> (azalan olay dizisinin limiti) kullanılır.</p>

<h3>Gürültülü ikili iletişim kanalı ve koşullu bağımsızlık (H5 s.36–40)</h3>
<p>Kaynak (S) her sembolü 0 (olasılık p) veya 1 (olasılık 1 − p) olarak gönderiyor; alıcı (R) 0'ı ε<sub>0</sub> olasılıkla 1, 1'i ε<sub>1</sub> olasılıkla 0 olarak yanlış alıyor. Farklı bitlerdeki hatalar <b>bağımsız</b>. Olaylar: S = "1 gönderildi", R = "1 alındı" (yani S<sup>c</sup> = "0 gönderildi", R<sup>c</sup> = "0 alındı"):</p>
<div class="model">(a) <b>Bir sembolün doğru alınması (H5 s.36–37):</b>
    P(SR) + P(S<sup>c</sup>R<sup>c</sup>) = P(R|S)P(S) + P(R<sup>c</sup>|S<sup>c</sup>)P(S<sup>c</sup>)
                      = (1 − ε<sub>1</sub>)(1 − p) + (1 − ε<sub>0</sub>)p = 1 − ε<sub>1</sub> + (ε<sub>1</sub> − ε<sub>0</sub>)p

(b) <b>1011 gönderilince 1011 alınması (H5 s.38):</b>
    P(1011 alındı | 1011 gönderildi) = P(R|S)P(R<sup>c</sup>|S<sup>c</sup>)P(R|S)P(R|S) = (1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>)

(c) <b>3'lü tekrar + çoğunluk kuralı (0 → 000; en az iki 0 alınırsa 0 çözülür, H5 s.39):</b>
    P(E | S<sup>c</sup>) = P(R<sup>c</sup>R<sup>c</sup>R<sup>c</sup> ∪ R<sup>c</sup>R<sup>c</sup>R ∪ R<sup>c</sup>RR<sup>c</sup> ∪ RR<sup>c</sup>R<sup>c</sup> | S<sup>c</sup>)
             = (1 − ε<sub>0</sub>)<sup>3</sup> + 3(1 − ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub> = (1 − ε<sub>0</sub>)<sup>2</sup>[(1 − ε<sub>0</sub>) + 3ε<sub>0</sub>]

(d) <b>101 alındığında 0 gönderilmiş olma olasılığı (Bayes + koşullu bağımsızlık, H5 s.40):</b>
    P(S<sup>c</sup> | RR<sup>c</sup>R) = ε<sub>0</sub><sup>2</sup>(1 − ε<sub>0</sub>)p / [ ε<sub>0</sub><sup>2</sup>(1 − ε<sub>0</sub>)p + (1 − ε<sub>1</sub>)<sup>2</sup>ε<sub>1</sub>(1 − p) ]</div>
<p><i>(notlarda yok)</i> <b>Koşullu bağımsızlık (conditional independence):</b> C olayı verildiğinde P(EF | C) = P(E | C)P(F | C) ise E ve F, C'ye göre koşullu bağımsızdır. Yukarıdaki (c)–(d) şıklarında gönderilen bit sabitken (S veya S<sup>c</sup> altında) üç iletimin çıktıları koşullu bağımsızdır; ama gönderilen bit bilinmeden (koşulsuz) çıktılar <b>bağımlıdır</b> (çünkü hepsi aynı bitin kopyasıdır). Benzer biçimde In-class 3'te bir kişinin grubu bilindiğinde iki yıldaki kazalar koşullu bağımsızdır.</p>

<h3>Sistem güvenilirliği: paralel ve seri sistemler (H5 s.41–42; H6 s.9–10)</h3>
<p>Bileşen i diğerlerinden bağımsız olarak p<sub>i</sub> olasılıkla çalışıyor (A<sub>i</sub> = i. bileşen çalışıyor):</p>
<div class="model"><b>Paralel sistem (H5 s.41–42, Figure 3.2):</b> En az bir bileşen çalışırsa akım A'dan B'ye geçer:
  P{sistem çalışır} = 1 − P(∩<sub>i=1..n</sub> A<sub>i</sub><sup>c</sup>) = 1 − Π<sub>i=1..n</sub> (1 − p<sub>i</sub>)

<b>Seri sistem <i>(notlarda yok)</i>:</b> Akımın geçmesi için <i>tüm</i> bileşenler çalışmalı:
  P{sistem çalışır} = P(∩<sub>i=1..n</sub> A<sub>i</sub>) = Π<sub>i=1..n</sub> p<sub>i</sub>

<b>Karma seri–paralel <i>(notlarda yok)</i>:</b> Alt blokları tek eşdeğer bileşene indirgeyerek çöz.</div>

<h3>Klasik bağımsız deneme problemleri (H5 s.43–56; H6 s.11–24)</h3>

<p><b>1) Önce çıkma: İki zarda 5'in 7'den önce gelmesi (H5 s.43–45; H6 s.11–13).</b> E<sub>n</sub> = ilk n − 1 atışta ne 5 ne 7 gelir ve n. atışta 5 gelir. P(5) = 4/36, P(7) = 6/36, P(ne 5 ne 7) = 1 − 10/36 = 13/18:</p>
<div class="model">P(∪<sub>n=1..∞</sub> E<sub>n</sub>) = Σ<sub>n=1..∞</sub> (13/18)<sup>n−1</sup> · (4/36) = (1/9) · 1 / (1 − 13/18) = 2/5

<b>Genel kural (H5 s.45):</b> E ve F <b>ayrık</b> olaylarsa bağımsız denemelerde E'nin F'den önce gelme olasılığı:
  P(E, F'den önce) = P(E) / [P(E) + P(F)]</div>

<p><b>2) Puan problemi (Problem of Points, H5 s.46–48; H6 s.14–16).</b> Her denemede başarı olasılığı p; A'nın kazanması için n başarı, B'nin kazanması için m başarısızlık gerekiyor. n başarının m başarısızlıktan önce gelmesi ⇔ ilk <b>m + n − 1</b> denemede <b>en az n başarı</b> olmasıdır (oyun erken bitse bile kalan denemelerin yapıldığını hayal et; en az n başarı varsa en çok m − 1 başarısızlık olur):</p>
<div class="model">P<sub>n,m</sub> = Σ<sub>k=n..m+n−1</sub> C(m + n − 1, k) p<sup>k</sup> (1 − p)<sup>m+n−1−k</sup></div>

<p><b>3) Kumarbazın iflası (Gambler's Ruin, H5 s.49–56; H6 s.17–24).</b> A i birim, B ise N − i birimle başlıyor. Her yazı-turada tura (olasılık p) gelirse A 1 birim kazanır, yazı (q = 1 − p) gelirse A 1 birim verir; biri bitene kadar oynanır. P<sub>i</sub> = A'nın tüm parayı kazanma olasılığı. İlk atışa koşullama: P<sub>i</sub> = p P<sub>i+1</sub> + q P<sub>i−1</sub> (Eq. 4.2), sınırlar P<sub>0</sub> = 0 ve P<sub>N</sub> = 1 ⇒ P<sub>i+1</sub> − P<sub>i</sub> = (q/p)(P<sub>i</sub> − P<sub>i−1</sub>) (Eq. 4.3), teleskopik toplam (Eq. 4.4):</p>
<div class="model"><b>Eq. (4.5):</b>
  P<sub>i</sub> = [ 1 − (q/p)<sup>i</sup> ] / [ 1 − (q/p)<sup>N</sup> ]    (p ≠ 1/2)
  P<sub>i</sub> = i / N                              (p = 1/2, adil oyun)

<b>Sayısal örnek (H5 s.56; H6 s.24):</b> A = 5 birim, B = 10 birim (N = 15):
  • p = 1/2 ise P<sub>5</sub> = 5/15 = 1/3 ≈ 0.333
  • p = 0.6 ise q/p = 2/3  ⇒  P<sub>5</sub> = [1 − (2/3)<sup>5</sup>] / [1 − (2/3)<sup>15</sup>] = 59049/67849 ≈ 0.8703 (notlarda ≈ .87)</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
  <li><b>Bağımsız ≠ Ayrık:</b> Pozitif olasılıklı ayrık olaylar (EF = ∅) <b>asla</b> bağımsız değildir! P(E∪F) = P(E)+P(F) ayrık olayların formülüdür; bağımsız olaylarda P(E∪F) = P(E)+P(F)−P(E)P(F) = 1−(1−P(E))(1−P(F)) yazılır.</li>
  <li><b>İkili bağımsızlık ≠ Üçlü bağımsızlık:</b> Üç olay için yalnızca P(EF)=P(E)P(F), P(EG)=P(E)P(G), P(FG)=P(F)P(G) yetmez; P(EFG) = P(E)P(F)P(G) de şarttır (tersi de yetmez: tek başına P(EFG)=P(E)P(F)P(G) üçlü bağımsızlığı garantilemez!).</li>
  <li><b>Paralel sistemde toplama hatası:</b> Paralel sistemde P(çalışır) ≠ p<sub>1</sub> + p<sub>2</sub> (bu 1'i bile aşabilir!). Doğrusu 1 − (1−p<sub>1</sub>)(1−p<sub>2</sub>)⋯(1−p<sub>n</sub>)'dir.</li>
  <li><b>Seri vs Paralel karıştırma:</b> Seri = hepsi çalışmalı (Π p<sub>i</sub>); Paralel = en az biri çalışmalı (1 − Π(1 − p<sub>i</sub>)).</li>
  <li><b>Problem of points deneme sayısı:</b> Toplam m + n değil, <b>m + n − 1</b> denemeye bakılır (m + n − 1 denemede beraberlik mümkün değildir).</li>
  <li><b>Gambler's Ruin oranı:</b> Formüldeki oran p/q değil <b>q/p</b>'dir! Ayrıca N, B'nin parası değil <b>toplam para (i + B'nin parası)</b>dır; H5 s.56'da A=5, B=10 ⇒ N=15. p = 1/2 durumunda 0/0 belirsizliği çıkar; o zaman P<sub>i</sub> = i/N kullanılır.</li>
  <li><b>İletişim kanalında yön:</b> 0 → S<sup>c</sup> (olasılık p), 1 → S (olasılık 1 − p). 101 alındığında 000 gönderildiyse <b>iki hata (ε<sub>0</sub><sup>2</sup>) ve bir doğru (1 − ε<sub>0</sub>)</b> olur.</li>
</ul></div>
`;

  PT.content.concepts['3.8'] = [
    {
      q: 'P(E) = 0.4 ve P(F) = 0.5 olan iki olay <b>ayrık (mutually exclusive)</b> ise bağımsızlıkları hakkında ne söylenebilir?',
      options: [
        'Bağımlıdırlar: ayrık olduklarından P(EF) = 0 ≠ P(E)P(F) = 0.20',
        'Bağımsızdırlar: ortak elemanları olmadığı için birbirlerini etkilemezler',
        'Hem ayrık hem bağımsızdırlar: P(E∪F) = 0.9 &lt; 1',
        'P(E|F) verilmeden karar verilemez',
      ],
      answer: 0,
      explain: 'Pozitif olasılıklı ayrık olaylar ASLA bağımsız olamaz: EF = ∅ ⇒ P(EF) = 0 ≠ P(E)P(F) = 0.20. F gerçekleştiyse E imkânsızdır (P(E|F) = 0 ≠ 0.4).',
    },
    {
      q: 'E ve F bağımsız olaylar, P(E) = 0.3 ve P(F) = 0.4 ise P(E ∪ F) ve P(E ∩ F<sup>c</sup>) sırasıyla kaçtır?',
      options: [
        '0.58 ve 0.18',
        '0.70 ve 0.18',
        '0.58 ve 0.12',
        '0.70 ve 0.30',
      ],
      answer: 0,
      explain: 'Bağımsızlıkla P(EF) = (0.3)(0.4) = 0.12 ⇒ P(E∪F) = 0.3 + 0.4 − 0.12 = 0.58. Proposition 4.1 (H5 s.26): E ve F<sup>c</sup> de bağımsız ⇒ P(EF<sup>c</sup>) = 0.3 × 0.6 = 0.18. 0.70, olayları yanlışlıkla ayrık sayan tuzaktır.',
    },
    {
      q: 'İki adil zar atılıyor: E = {toplam 7}, F = {1. zar 4}, G = {2. zar 3} (H5 s.27). Hangisi doğrudur?',
      options: [
        'E, F ve G ikili olarak bağımsızdır ama üçü birlikte bağımsız değildir (P(EFG) = 1/36 ≠ 1/216)',
        'E, F ve G üçü birlikte bağımsızdır çünkü her çift bağımsızdır',
        'E ne F ile ne G ile bağımsızdır çünkü toplam iki zara da bağlıdır',
        'P(EFG) = 1/216 olduğundan üçü birlikte bağımsızdır',
      ],
      answer: 0,
      explain: 'P(E)=P(F)=P(G)=1/6 ve P(EF)=P(EG)=P(FG)=1/36=(1/6)(1/6) (ikili bağımsız). Ama EFG = {(4,3)} ⇒ P(EFG) = 1/36 ≠ (1/6)<sup>3</sup> = 1/216 ve P(E|FG) = 1 ≠ 1/6 (H5 s.27).',
    },
    {
      q: 'E, F ve G olaylarının bağımsız (mutually independent) olması için kaç eşitlik sağlanmalıdır? (H5 s.28)',
      options: [
        '4 eşitlik: üç ikili çarpım (EF, EG, FG) ve üçlü çarpım P(EFG) = P(E)P(F)P(G)',
        'Yalnızca 1 eşitlik: P(EFG) = P(E)P(F)P(G)',
        'Yalnızca 3 ikili eşitlik: EF, EG ve FG',
        '2 eşitlik: P(EF) = P(E)P(F) ve P(FG) = P(F)P(G)',
      ],
      answer: 0,
      explain: 'Tanım (H5 s.28; H6 s.1): hem üç ikili eşitlik hem de üçlü eşitlik P(EFG)=P(E)P(F)P(G) birlikte sağlanmalıdır. Genel olarak n olay için 2<sup>n</sup> − n − 1 eşitlik gerekir (notlarda yok).',
    },
    {
      q: 'E, F ve G bağımsız olaylar ise aşağıdakilerden hangisi kesinlikle doğrudur? (H5 s.26, s.29)',
      options: [
        'E, (F ∪ G) olayından bağımsızdır: P(E(F ∪ G)) = P(E)P(F ∪ G)',
        'F ve G mutlaka ayrıktır',
        'P(E ∪ F ∪ G) = P(E) + P(F) + P(G)',
        'E<sup>c</sup> ve F<sup>c</sup> bağımlı olabilir',
      ],
      answer: 0,
      explain: 'H5 s.29 (H6 s.2): E, F, G bağımsızsa E, F ve G\'den türetilen her olaydan bağımsızdır; P[E(F∪G)] = P(EF)+P(EG)−P(EFG) = P(E)[P(F)+P(G)−P(FG)] = P(E)P(F∪G). Ayrıca Prop. 4.1 ile tümleyenler de bağımsızdır.',
    },
    {
      q: 'Üç bağımsız bileşenin çalışma olasılıkları p<sub>1</sub> = 0.8, p<sub>2</sub> = 0.7, p<sub>3</sub> = 0.5 olan bir <b>paralel sistemin</b> çalışma olasılığı nedir? (H5 s.41–42)',
      options: [
        '1 − (0.2)(0.3)(0.5) = 0.97',
        '(0.8)(0.7)(0.5) = 0.28',
        '0.8 + 0.7 + 0.5 (1 ile sınırlandırılmış)',
        '1 − (0.8)(0.7)(0.5) = 0.72',
      ],
      answer: 0,
      explain: 'Paralel sistemde en az bir bileşen çalışırsa sistem çalışır: 1 − Π(1 − p<sub>i</sub>) = 1 − (0.2)(0.3)(0.5) = 1 − 0.03 = 0.97 (H5 s.42). 0.28 seri sistemin güvenilirliğidir; 0.72 ise "en az biri bozulur" olasılığıdır.',
    },
    {
      q: 'Her denemede başarı olasılığı p = 0.2 olan sonsuz bağımsız denemeler yapılıyor. Hangileri doğrudur? (H5 s.32–35)',
      options: [
        'İlk 4 denemede en az bir başarı olasılığı 1 − (0.8)<sup>4</sup> = 0.5904\'tür',
        'İlk 4 denemede tam 2 başarı olasılığı C(4,2)(0.2)<sup>2</sup>(0.8)<sup>2</sup> = 0.1536\'dır',
        'Sonsuz denemenin tamamının başarı olma olasılığı lim<sub>n→∞</sub> (0.2)<sup>n</sup> = 0\'dır',
        'İlk 4 denemede en az bir başarı olasılığı 4 × 0.2 = 0.8\'dir',
      ],
      answer: [0, 1, 2],
      explain: 'H5 s.33–35 (H6 s.6–8): (a) 1−(1−p)<sup>n</sup> = 1−0.4096 = 0.5904; (b) C(4,2)(0.2)<sup>2</sup>(0.8)<sup>2</sup> = 6×0.04×0.64 = 0.1536; (c) p &lt; 1 olduğundan lim p<sup>n</sup> = 0. 4 × 0.2 = 0.8 bağımsız olayların olasılıklarını yanlışlıkla toplama hatasıdır.',
    },
    {
      q: 'İki adil zar bağımsız olarak tekrar tekrar atılıyor. Toplamın <b>5</b> gelmesinin toplamın <b>7</b> gelmesinden önce olma olasılığı nedir? (H5 s.43–45)',
      options: [
        '2/5 = 4/10',
        '4/36 = 1/9',
        '5/12',
        '3/5',
      ],
      answer: 0,
      explain: 'P(toplam 5) = 4/36, P(toplam 7) = 6/36 ve iki olay ayrık. Genel kural P(E)/(P(E)+P(F)) = (4/36)/(10/36) = 4/10 = 2/5 (H5 s.44–45). 3/5 ise 7\'nin 5\'ten önce gelme olasılığıdır.',
    },
    {
      q: 'Puan probleminde (Problem of Points, H5 s.46–48) A\'nın kazanması için <b>n</b> başarı, B\'nin kazanması için <b>m</b> başarısızlık gerekiyor. Çözümde neden tam olarak <b>m + n − 1</b> deneme düşünülür?',
      options: [
        'm + n − 1 denemede en az n başarı olması, n başarının m başarısızlıktan önce gelmesi için gerek ve yeter koşuldur (beraberlik olamaz)',
        'Oyun her zaman tam m + n − 1 denemede biter',
        'm + n denemede başarı olasılığı hesaplanamaz',
        'Her deneme eşit olasılıklı olduğu için p = 1/2 gerekir',
      ],
      answer: 0,
      explain: 'H5 s.47 (H6 s.15): m + n − 1 denemede ≥ n başarı varsa en çok m − 1 başarısızlık vardır (A kazanır); &lt; n başarı varsa en az m başarısızlık vardır (B kazanır). Oyun erken bitse bile hayali ek denemeler sonucu değiştirmez.',
    },
    {
      q: 'Kumarbazın iflası (Gambler\'s Ruin, H5 s.56) örneğinde A <b>5</b> birim, B <b>10</b> birimle başlıyor (N = 15). Adil parada (p = 1/2) ve hileli parada (p = 0.6) A\'nın tüm parayı kazanma olasılığı yaklaşık kaçtır?',
      options: [
        'p = 1/2 iken 1/3 ≈ 0.333; p = 0.6 iken [1 − (2/3)<sup>5</sup>]/[1 − (2/3)<sup>15</sup>] ≈ 0.870',
        'p = 1/2 iken 1/2 = 0.500; p = 0.6 iken 0.600',
        'p = 1/2 iken 5/10 = 0.500; p = 0.6 iken [1 − (3/2)<sup>5</sup>]/[1 − (3/2)<sup>10</sup>]',
        'p = 1/2 iken 1/3; p = 0.6 iken (0.6)<sup>5</sup> ≈ 0.078',
      ],
      answer: 0,
      explain: 'H5 s.55–56 (Eq. 4.5): N = 5 + 10 = 15. p = 1/2 ⇒ i/N = 5/15 = 1/3. p = 0.6 ⇒ q/p = 0.4/0.6 = 2/3 ⇒ [1−(2/3)<sup>5</sup>]/[1−(2/3)<sup>15</sup>] = 59049/67849 ≈ 0.8703 (notlarda ≈ .87). Küçük bir avantaj (0.5 → 0.6) kazanma olasılığını dramatik biçimde artırır.',
    },
    {
      q: 'Gürültülü ikili kanalda (H5 s.36–40) 0 hata olasılığı ε<sub>0</sub>, 1 hata olasılığı ε<sub>1</sub>; farklı bit iletimleri koşullu bağımsızdır. <b>1011</b> gönderildiğinde yine <b>1011</b> alınması olasılığı nedir?',
      options: [
        '(1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>)',
        '(1 − ε<sub>0</sub>)<sup>3</sup>(1 − ε<sub>1</sub>)',
        'ε<sub>1</sub><sup>3</sup> ε<sub>0</sub>',
        '(1 − ε<sub>1</sub>)(1 − p) + (1 − ε<sub>0</sub>)p',
      ],
      answer: 0,
      explain: 'H5 s.38: 1011 dizisinde üç adet 1 (her biri 1 − ε<sub>1</sub> ile doğru alınır) ve bir adet 0 (1 − ε<sub>0</sub> ile doğru alınır) vardır. Koşullu bağımsızlıkla çarpım (1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>) olur.',
    },
    {
      q: 'Gürültülü kanalda 3\'lü tekrar kuralı (0 → 000, 1 → 111) kullanılıyor. 0 gönderildiğinde (S<sup>c</sup>) alıcının en az iki 0 görüp doğru çözme olasılığı P(E | S<sup>c</sup>) hangisidir? (H5 s.39)',
      options: [
        '(1 − ε<sub>0</sub>)<sup>3</sup> + 3(1 − ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub> = (1 − ε<sub>0</sub>)<sup>2</sup>(1 + 2ε<sub>0</sub>)',
        '(1 − ε<sub>0</sub>)<sup>3</sup>',
        '1 − ε<sub>0</sub><sup>3</sup>',
        '3(1 − ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub>',
      ],
      answer: 0,
      explain: 'H5 s.39: 000 (olasılık (1−ε<sub>0</sub>)<sup>3</sup>) veya iki 0 ve bir 1 (3 farklı sıra: 001, 010, 100; toplam 3(1−ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub>). Toplam = (1−ε<sub>0</sub>)<sup>2</sup>[(1−ε<sub>0</sub>) + 3ε<sub>0</sub>] = (1−ε<sub>0</sub>)<sup>2</sup>(1 + 2ε<sub>0</sub>). 1 − ε<sub>0</sub><sup>3</sup> "en az bir 0" olasılığıdır, çoğunluk kuralı değil.',
    },
  ];

  /* ============================================================ Formül kartı */
  PT.content.cheatsheet += `
<h2>Bölüm 3c · Bağımsız Olaylar (3.8)</h2>
<p class="muted">Kaynak: H5 s.24–56; H6 s.1–24. Formüllerin çoğu notlarda görsel; standart Ross yazımıyla verilmiştir.</p>

<div class="model"><b>İki olay (Eq. 4.1, H5 s.24):</b>  P(EF) = P(E)P(F)  ⇔  P(E|F) = P(E)  (P(F) &gt; 0)
<b>Prop. 4.1 (H5 s.26):</b>          E, F bağımsız ⇒ (E, F<sup>c</sup>), (E<sup>c</sup>, F), (E<sup>c</sup>, F<sup>c</sup>) de bağımsız
<b>Ayrık ≠ Bağımsız:</b>             EF = ∅ ve P(E), P(F) &gt; 0 ⇒ P(EF) = 0 ≠ P(E)P(F) ⇒ <b>bağımlı!</b>
<b>Üç olay (H5 s.28):</b>            4 eşitlik: EF, EG, FG (ikili) <b>ve</b> P(EFG) = P(E)P(F)P(G)
<b>n olay (H5 s.30):</b>             Her alt küme r ≤ n için P(E<sub>1'</sub>⋯E<sub>r'</sub>) = Π P(E<sub>i'</sub>)
<b>Bağımsız denemeler (H5 s.32):</b> En az 1 başarı: 1 − (1−p)<sup>n</sup> · Tam k başarı: C(n,k)p<sup>k</sup>(1−p)<sup>n−k</sup>
<b>Paralel sistem (H5 s.41–42):</b>  P(çalışır) = 1 − Π<sub>i=1..n</sub> (1 − p<sub>i</sub>)   (en az 1 çalışmalı)
<b>Seri sistem (notlarda yok):</b>   P(çalışır) = Π<sub>i=1..n</sub> p<sub>i</sub>              (hepsi çalışmalı)
<b>Önce çıkma (H5 s.43–45):</b>      Ayrık E, F ⇒ P(E, F'den önce) = P(E) / [P(E) + P(F)]
<b>Problem of points (H5 s.46):</b>  P<sub>n,m</sub> = Σ<sub>k=n..m+n−1</sub> C(m+n−1, k) p<sup>k</sup> (1−p)<sup>m+n−1−k</sup>
<b>Gambler's ruin (Eq. 4.5):</b>     P<sub>i</sub> = [1 − (q/p)<sup>i</sup>] / [1 − (q/p)<sup>N</sup>] (p ≠ 1/2);  i/N (p = 1/2)</div>

<table>
  <tr><th>Örnek (H5 / H6)</th><th>Veri</th><th>Sonuç</th></tr>
  <tr><td>Kart &amp; Para (H5 s.25)</td><td>As (4/52) &amp; Maça (13/52); 2 para (H<sub>1</sub>, T<sub>2</sub>)</td><td>P(EF) = 1/52 = (4/52)(13/52); 1/4 = (1/2)(1/2) ⇒ bağımsız</td></tr>
  <tr><td>İkili ≠ Üçlü (H5 s.27)</td><td>2 zar: E={top=7}, F={1.=4}, G={2.=3}</td><td>İkili bağımsız (1/36), ama P(EFG)=1/36 ≠ 1/216, P(E|FG)=1</td></tr>
  <tr><td>İletişim kanalı (H5 s.36–40)</td><td>P(0)=p, hata ε<sub>0</sub>, ε<sub>1</sub>; 3'lü tekrar</td><td>Doğru: 1−ε<sub>1</sub>+(ε<sub>1</sub>−ε<sub>0</sub>)p · 1011: (1−ε<sub>1</sub>)<sup>3</sup>(1−ε<sub>0</sub>) · Çoğunluk: (1−ε<sub>0</sub>)<sup>2</sup>(1+2ε<sub>0</sub>)</td></tr>
  <tr><td>5 mi 7 mi? (H5 s.43–45)</td><td>2 adil zar, P(5)=4/36, P(7)=6/36</td><td>P(5 önce 7) = (4/36)/(10/36) = 2/5</td></tr>
  <tr><td>Gambler's Ruin (H5 s.56)</td><td>A=5, B=10 (N=15); p=1/2 ve p=0.6</td><td>p=1/2 ⇒ 1/3; p=0.6 ⇒ [1−(2/3)<sup>5</sup>]/[1−(2/3)<sup>15</sup>] = 59049/67849 ≈ 0.87</td></tr>
</table>
`;
})();
