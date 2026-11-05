/* Bölüm 3b · Odds, Bayes örnekleri, P(·|F)  — konular 3.5, 3.6, 3.7
   Kaynak: H3 s.65; H4 s.33–39; H5 s.1–23 (H5 s.24 ve sonrası vize dışı, kullanılmadı).
   Notlardaki formüllerin çoğu görsel; standart (Ross) yazımla yazıldı ve işaretlendi.
   Notlarda olmayan her ek hesap "(notlarda yok)" etiketlidir. Tüm sayılar node ile doğrulandı.
   NOT: Notlarda parti örneğinde P(T|D2)=153/190 "= 0.81" yazıyor; 153/190 = 0.8053… (0.81 yaklaşık/yuvarlama).
        Notlardaki sonuç 600/951 ≈ 0.631; tam kesirle 190/301 ≈ 0.6312 (ikisi de ≈ 0.63). */
(function () {
  const PT = window.PT;

  /* ===================================================================== 3.5 */
  PT.content.summaries['3.5'] = `
<h2>3.5 Odds ve kanıtla güncelleme</h2>
<p class="note">Ders notu: H3 s.65; H4 s.33–39; H5 s.1–3 (formüllerin çoğu notlarda görsel; standart yazımla yazıldı)</p>

<p>Yeni bir <b>kanıt (evidence)</b> geldiğinde bir <b>hipotezin (hypothesis)</b> olasılığındaki değişimi, hipotezin <b>odds</b>'undaki değişim cinsinden kompakt biçimde yazabiliriz.</p>

<h3>Odds tanımı (H3 s.65, H5 s.1)</h3>
<div class="model">odds(A) = P(A) / P(A<sup>c</sup>) = P(A) / (1 − P(A))
P(A) = 2/3  ⇒  P(A) = 2·P(A<sup>c</sup>)  ⇒  odds = 2   ("2 to 1" lehine)
Ters yön: odds = α ise P(A) = α / (1 + α)</div>
<p>Odds, A'nın gerçekleşmesinin gerçekleşmemesinden <b>kaç kat daha olası</b> olduğunu söyler. Odds = α ise "α to 1 in favor of the hypothesis" denir.</p>

<h3>Kanıtla güncelleme — Eq. (3.3) (H5 s.2–3)</h3>
<p>H hipotez, E yeni kanıt olsun. P(H|E) = P(E|H)P(H)/P(E) ve P(H<sup>c</sup>|E) = P(E|H<sup>c</sup>)P(H<sup>c</sup>)/P(E) olduğundan P(E) sadeleşir:</p>
<div class="model">P(H|E)          P(H)     P(E|H)
────────── =  ───────  ·  ──────────        (3.3)
P(H<sup>c</sup>|E)         P(H<sup>c</sup>)    P(E|H<sup>c</sup>)

yeni odds = eski odds × olabilirlik oranı (likelihood ratio) P(E|H)/P(E|H<sup>c</sup>)</div>
<p>Yorum (H5 s.3): kanıt H doğruyken, yanlışken olduğundan <b>daha olasıysa</b> odds (dolayısıyla P(H)) <b>artar</b>; H yanlışken daha olasıysa <b>azalır</b>. Oran 1 ise değişmez.</p>

<h3>Çözümlü örnekler</h3>
<p><b>Doktor – diyabetik hasta (H4 s.33–35).</b> D: hasta hastalıklı; E: A testi pozitif. Başta P(D) = 0.6. Test hastalıkta <b>her zaman</b> pozitif: P(E|D) = 1; sağlıklı <b>diyabetik</b> hastada %30 pozitif: P(E|D<sup>c</sup>) = 0.3. Doktor P(D|E) ≥ 0.8 ise ameliyat öneriyor.</p>
<div class="model">P(D|E) = P(E|D)P(D) / [P(E|D)P(D) + P(E|D<sup>c</sup>)P(D<sup>c</sup>)]
       = (0.6)(1) / [(1)(0.6) + (0.3)(0.4)] = 0.6/0.72 = 5/6 ≈ 0.833 &gt; 0.8  ⇒ ameliyat</div>
<p>Notlar P(E)'yi D ve D<sup>c</sup> üzerine <b>koşullayarak</b> hesaplar; diyabet bilgisi P(D)=0.6'yı değiştirmez, yalnızca testin yorumunu (P(E|D<sup>c</sup>)=0.3) değiştirir. <i>(notlarda yok) Eq. (3.3) ile doğrulama:</i> eski odds 0.6/0.4 = 3/2; olabilirlik oranı 1/0.3 = 10/3; yeni odds = 5 ⇒ P = 5/6.</p>

<p><b>Müfettiş (H4 s.36–37).</b> G: şüpheli suçlu, C: suçlunun özelliği (solaklık, kel olmak vb.) şüphelide de var. P(G) = 0.6; nüfusun %20'sinde bu özellik var ve masumda da P(C|G<sup>c</sup>) = 0.2 alınır; suçluda P(C|G) = 1.</p>
<div class="model">P(G|C) = (1)(0.6) / [(1)(0.6) + (0.2)(0.4)] = 0.6/0.68 = 15/17 ≈ 0.882</div>
<p><i>(notlarda yok) Odds ile:</i> eski odds 3/2 × oran 1/0.2 = 5 ⇒ 15/2 ⇒ P = (15/2)/(17/2) = 15/17.</p>

<p><b>İkizler (H4 s.38–39).</b> Özdeş (identical) ikizler her zaman aynı cinsiyette; kardeş (fraternal) ikizler 1/2 olasılıkla aynı cinsiyette. I: özdeş ikiz çifti, SS: aynı cinsiyet. Veride P(SS) ≈ 0.64. <b>Toplam olasılık</b> ile:</p>
<div class="model">P(SS) = P(SS|I)P(I) + P(SS|I<sup>c</sup>)P(I<sup>c</sup>) = 1·P(I) + (1/2)[1 − P(I)] = 1/2 + (1/2)P(I)
0.64 = 1/2 + P(I)/2  ⇒  P(I) = 2(0.64) − 1 = 0.28</div>
<p><i>(notlarda yok) Sezgisel kontrol:</i> 100 ikizin 28'i özdeş (hepsi aynı cinsiyet) + 72 kardeşin yarısı = 36 ⇒ 28 + 36 = 64 aynı cinsiyetli çift.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>Odds ≠ olasılık:</b> P = 2/3 ise odds = 2 (2/3 değil). Odds'tan P'ye dönmeyi unutma: P = odds/(1+odds).</li>
<li>Güncellemede <b>iki odds'u</b> çarp: eski odds × <b>P(E|H)/P(E|H<sup>c</sup>)</b>. Oranı ters yazma; olabilirlik oranı kanıtın H altındaki olasılığını payda H<sup>c</sup> altındakine böler.</li>
<li>P(E|H) = 1 olması P(H|E) = 1 demek <b>değildir</b> (doktor örneğinde P(D|E) = 5/6): yanlış pozitifler (P(E|D<sup>c</sup>) &gt; 0) paydayı büyütür.</li>
<li>P(E|H) ve P(H|E)'yi karıştırma: P(H|E) ≠ P(E|H).</li>
<li>Her kullanımda P(H<sup>c</sup>) = 1 − P(H) olduğunu (0.4, 0.4 gibi) unutma; paydaya 0.6 yerine 0.4 koyma.</li>
</ul></div>
`;

  PT.content.concepts['3.5'] = [
    {
      q: 'Notlardaki tanıma göre P(A) = 2/3 olan bir olayın <b>odds</b>\'u kaçtır?',
      options: ['2', '2/3', '1/2', '3/2'],
      answer: 0,
      explain: 'odds(A) = P(A)/P(A<sup>c</sup>) = (2/3)/(1/3) = 2; notlarda "P(A) = 2P(A<sup>c</sup>), odds 2" olarak verilir (H3 s.65, H5 s.1).',
    },
    {
      q: 'P(A) = 1/5 ise A\'nın odds\'u kaçtır?',
      options: ['1/4', '1/5', '4', '4/5'],
      answer: 0,
      explain: 'odds = P(A)/(1 − P(A)) = (1/5)/(4/5) = 1/4. 4 değeri ters orandır (A<sup>c</sup>\'nin odds\'u).',
    },
    {
      q: 'Bir hipotezin odds\'u 3 ("3 to 1 in favor") ise olasılığı kaçtır?',
      options: ['3/4', '1/3', '2/3', '1/4'],
      answer: 0,
      explain: 'odds = α ise P = α/(1+α) = 3/4. Kontrol: (3/4)/(1/4) = 3. 1/3 ise odds\'u 1/2 olan olayın olasılığıdır.',
    },
    {
      q: 'Yeni kanıt E geldiğinde H hipotezinin odds\'u için Eq. (3.3) hangisidir?',
      options: [
        'P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(E|H)/P(E|H<sup>c</sup>)]',
        'P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(E|H<sup>c</sup>)/P(E|H)]',
        'P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(H|E)/P(H<sup>c</sup>|E)]',
        'P(H|E)/P(H<sup>c</sup>|E) = [P(E|H)/P(E|H<sup>c</sup>)] · [P(H<sup>c</sup>)/P(H)]',
      ],
      answer: 0,
      explain: 'Yeni odds = eski odds × P(E|H)/P(E|H<sup>c</sup>) (olabilirlik oranı). P(E) iki oranda da sadeleşir (H5 s.2–3, Eq. 3.3; notlarda görsel, standart yazımla yazıldı).',
    },
    {
      q: 'Doktor örneğinde (P(D)=0.6, P(E|D)=1, P(E|D<sup>c</sup>)=0.3) test pozitifken hastalık olasılığı P(D|E) kaçtır?',
      options: ['5/6 ≈ 0.833', '0.6', '2/3 ≈ 0.667', '0.9'],
      answer: 0,
      explain: 'P(D|E) = (0.6)(1)/[(1)(0.6) + (0.3)(0.4)] = 0.6/0.72 = 5/6 ≈ 0.833 (H4 s.34). 2/3, paydadaki 0.4 çarpanı unutulursa çıkan hatalı değerdir (0.6/(0.6+0.3)).',
    },
    {
      q: 'Doktor örneğinde P(D|E) ≈ 0.833 bulundu; doktor "en az %80 eminsem ameliyat" kuralını uyguluyor. Karar ne olmalıdır?',
      options: [
        'Ameliyat önermeli: 0.833 &gt; 0.8',
        'Ek test önermeli: sağlıklı diyabetiklerde de test %30 pozitif olduğundan P(D|E) 0.8\'in altına düşer',
        'Ameliyat önermeli: çünkü P(E|D) = 1 olduğundan P(D|E) = 1\'dir',
        'Karar verilemez: diyabet bilgisi P(D)\'yi 0.6\'dan değiştirir',
      ],
      answer: 0,
      explain: 'Notlar: "doktor artık %80\'den fazla emin olmalı, ameliyat önermeli" (H4 s.35). Diyabet P(D)\'yi değiştirmez; yalnızca P(E|D<sup>c</sup>) = 0.3 olur ve bu zaten hesaba katıldı.',
    },
    {
      q: 'Doktor örneğini odds ile çözerken yeni odds kaçtır? (eski odds 0.6/0.4 = 3/2, P(E|D)=1, P(E|D<sup>c</sup>)=0.3)',
      options: ['5', '0.45', '10/3', '5/6'],
      answer: 0,
      explain: 'Yeni odds = (3/2)·(1/0.3) = (3/2)(10/3) = 5 ⇒ P = 5/(1+5) = 5/6. 5/6 yeni <i>olasılıktır</i>, odds değil; 0.45 oranı ters yazınca çıkar (notlarda yok; Eq. 3.3 ile doğrulama).',
    },
    {
      q: 'Müfettiş örneğinde (P(G)=0.6; suçluda özellik var; nüfusun %20\'sinde var ve masumda P(C|G<sup>c</sup>)=0.2 alınıyor) şüphelide özellik bulunduktan sonra P(G|C) kaçtır?',
      options: ['15/17 ≈ 0.882', '0.6', '0.8', '(0.6)(0.8) = 0.48'],
      answer: 0,
      explain: 'P(G|C) = (1)(0.6)/[(1)(0.6) + (0.2)(0.4)] = 0.6/0.68 = 15/17 ≈ 0.882 (H4 s.37). Kanıt masumda daha seyrek (0.2) olduğundan olasılık 0.6\'dan yükselir.',
    },
    {
      q: 'Müfettiş örneğinde olabilirlik oranı P(C|G)/P(C|G<sup>c</sup>) kaçtır ve odds nasıl değişir?',
      options: [
        'Oran 5; odds 3/2\'den 15/2\'ye çıkar',
        'Oran 1/5; odds 3/2\'den 3/10\'a düşer',
        'Oran 5; odds 0.6\'dan 3\'e çıkar',
        'Oran 0.2; odds değişmez',
      ],
      answer: 0,
      explain: 'Oran = 1/0.2 = 5; eski odds = 0.6/0.4 = 3/2; yeni odds = 15/2 ⇒ P = 15/17 (notlarda yok; Eq. 3.3 ile doğrulama). Oran 1\'den büyük olduğundan odds artar.',
    },
    {
      q: 'İkizler örneğinde P(SS) ≈ 0.64 verisinden özdeş ikiz oranı P(I) kaç bulunur?',
      options: ['0.28', '0.36', '0.64', '0.14'],
      answer: 0,
      explain: 'P(SS) = P(I) + (1/2)(1 − P(I)) = 1/2 + P(I)/2 ⇒ P(I) = 2(0.64) − 1 = 0.28 (H4 s.38–39). 0.14, P(I)/2 terimi ile karıştırılırsa çıkar; 0.36 = 1 − 0.64\'tür.',
    },
    {
      q: 'İkizler örneğinde istatistikçi P(SS)\'yi hangi yöntemle yazmıştır?',
      options: [
        'P(I) ve P(I<sup>c</sup>) üzerine koşullayarak (toplam olasılık): P(SS|I)P(I) + P(SS|I<sup>c</sup>)P(I<sup>c</sup>)',
        'Bayes formülüyle posterior P(I|SS) hesaplayarak',
        'Olayların birleşimi için inclusion–exclusion ile',
        'P(SS) = P(SS|I) ile doğrudan eşitleyerek',
      ],
      answer: 0,
      explain: 'Notlar: "she computed P(SS) by conditioning on whether the twin pair was identical" (H4 s.39); P(SS|I) = 1, P(SS|I<sup>c</sup>) = 1/2.',
    },
    {
      q: 'Aşağıdakilerden hangileri doğrudur? (H: hipotez, E: kanıt)',
      options: [
        'P(E|H) &gt; P(E|H<sup>c</sup>) ise P(H|E) &gt; P(H) (odds artar)',
        'P(E|H) &lt; P(E|H<sup>c</sup>) ise odds azalır',
        'P(E|H) = P(E|H<sup>c</sup>) ise odds değişmez',
        'P(E|H) büyükse (örn. 0.99) P(H|E) mutlaka büyüktür',
      ],
      answer: [0, 1, 2],
      explain: 'Güncelleme çarpanı P(E|H)/P(E|H<sup>c</sup>)\'dir: &gt;1 artış, &lt;1 azalış, =1 değişmez (H5 s.3). P(E|H) tek başına yetmez; P(E|H<sup>c</sup>) ile kıyaslanmalıdır.',
    },
    {
      q: 'Doktor örneğinde P(E|D) = 1 olduğu halde neden P(D|E) = 1 değildir?',
      options: [
        'Hastalıksız (diyabetik) hastalarda da test %30 pozitif çıkar; bu yanlış pozitifler P(E)\'yi büyütür',
        'Çünkü P(D) = 0.6 küçüktür ve Bayes formülü hiçbir zaman 1 vermez',
        'Çünkü P(E|D) ile P(D|E) tanım gereği eşit olmak zorundadır',
        'Çünkü diyabet bilgisi P(E|D)\'yi 1\'den küçük yapar',
      ],
      answer: 0,
      explain: 'P(D|E) = P(E|D)P(D)/P(E) ve P(E) = 1(0.6) + 0.3(0.4) = 0.72 &gt; 0.6 olduğundan P(D|E) = 0.6/0.72 &lt; 1. P(E|D) ≠ P(D|E) (H4 s.34–35).',
    },
    {
      q: 'Doktor örneğinde "diyabetik olduğu öğrenildi" bilgisi hangi değeri değiştirir?',
      options: [
        'Yalnızca testin yorumunu: yanlış pozitif oranı P(E|D<sup>c</sup>) = 0.3 olur; P(D) = 0.6 aynı kalır',
        'Hem P(D)\'yi hem P(E|D<sup>c</sup>)\'yi',
        'Yalnızca P(D)\'yi',
        'Hiçbir değeri; diyabet bilgisi ilgisizdir',
      ],
      answer: 0,
      explain: 'Notlar: bilgi "özgün %60 tahminini değiştirmez, ama testin sonucunun yorumunu etkiler" (H4 s.33). Böylece P(E|D<sup>c</sup>) ≈ 0 yerine 0.3 olur ve P(D|E) düşer.',
    },
  ];

  /* ===================================================================== 3.6 */
  PT.content.summaries['3.6'] = `
<h2>3.6 Bayes örnekleri (madeni para, uçak arama, 3 kart, fener, parti kontrolü)</h2>
<p class="note">Ders notu: H5 s.4–22 (formüllerin çoğu notlarda görsel; standart yazımla yazıldı). Fener örneğinin çözümü notlarda yok (s.19'da yalnızca soru var); standart çözüm "(notlarda yok)" etiketiyle verilmiştir.</p>

<h3>Önce araçlar (H5 s.7–12)</h3>
<p><b>Toplam olasılık (law of total probability).</b> F<sub>1</sub>,…,F<sub>n</sub> <b>ayrık (mutually exclusive)</b> ve birleşimleri S olan (tam olarak biri gerçekleşir) olaylarsa (partition):</p>
<div class="model">P(E) = P(EF) + P(EF<sup>c</sup>) = P(E|F)P(F) + P(E|F<sup>c</sup>)[1 − P(F)]       (3.1)
P(E) = Σ<sub>i=1..n</sub> P(EF<sub>i</sub>) = Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)                      (3.4)</div>
<p>P(E), P(E|F<sub>i</sub>)'lerin P(F<sub>i</sub>) ağırlıklı ortalamasıdır. <b>Bayes formülü (Proposition 3.1, Eq. 3.5):</b></p>
<div class="model">P(F<sub>j</sub>|E) = P(EF<sub>j</sub>)/P(E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)</div>
<p>P(F<sub>j</sub>) <b>prior</b>, P(F<sub>j</sub>|E) <b>updated / posterior</b> olasılıktır (H5 s.11).</p>

<h3>Çözümlü örnekler</h3>
<p><b>1) Torbada madeni paralar (H5 s.4–6, 12–13).</b> 2 tip-A (tura = heads olasılığı 1/4), 1 tip-B (tura 3/4) para; rastgele bir para seçilip atılıyor, <b>tura</b> geldi. P(A|heads)?</p>
<div class="model">Çözüm 1 (koşullu olasılık, notlarda yok): P(A∩H) = (2/3)(1/4) = 1/6; P(B∩H) = (1/3)(3/4) = 1/4;
P(H) = 1/6 + 1/4 = 5/12  ⇒  P(A|H) = (1/6)/(5/12) = 2/5
Çözüm 2 (Eq. 3.3, notlardaki): P(A|H)/P(A<sup>c</sup>|H) = (2/3)/(1/3) · (1/4)/(3/4) = 2 · 1/3 = 2/3  (odds)
                                ⇒ P(A|H) = (2/3)/(1 + 2/3) = 2/5</div>

<p><b>2) Kayıp uçak (H5 s.14–16).</b> Uçak 3 bölgeden birinde eşit olasılıkla (1/3). Bölge i'de uçak varken bulunma olasılığı 1 − β<sub>i</sub> (β<sub>i</sub> = <b>overlook probability</b>). E: bölge 1'in araması <b>başarısız</b>. R<sub>i</sub>: uçak bölge i'de.</p>
<div class="model">P(R<sub>1</sub>|E) = β<sub>1</sub>(1/3) / [β<sub>1</sub>(1/3) + 1(1/3) + 1(1/3)] = β<sub>1</sub>/(β<sub>1</sub> + 2)
P(R<sub>j</sub>|E) = 1/(β<sub>1</sub> + 2),  j = 2, 3</div>
<p>Yorum (s.16): P(R<sub>1</sub>|E) ilk olasılığın (1/3) altında (β<sub>1</sub> &lt; 1 iken), P(R<sub>j</sub>|E) (j≠1) üstünde; P(R<sub>1</sub>|E) β<sub>1</sub>'in <b>artan</b>, P(R<sub>j</sub>|E) <b>azalan</b> fonksiyonu ("bad luck" ile açıklama). <i>(notlarda yok) Örn. β<sub>1</sub> = 1/2: 0.2, 0.4, 0.4 (toplam 1); β<sub>1</sub> = 1 ⇒ hepsi 1/3 (arama bilgi vermez).</i></p>

<p><b>3) Üç kart (H5 s.17–18).</b> Kart 1: kırmızı–kırmızı, kart 2: siyah–siyah, kart 3: kırmızı–siyah. Rastgele bir kart yere konuyor, üst yüz <b>kırmızı</b>. Alt yüzün siyah olma olasılığı <b>1/3</b>'tür.</p>
<div class="model">6 eşit olası sonuç: R1, R2 (kart 1'in iki yüzü), B1, B2 (kart 2), R3, B3 (kart 3)
Üst yüz kırmızı: {R1, R2, R3}; alt yüz siyah yalnız R3'te  ⇒  P = 1/3</div>
<p>Birçok öğrencinin cevabı yanlış olarak 1/2'dir: "kırmızı–kırmızı kart ya da kırmızı–siyah kart, iki eşit olası ihtimal" varsayar; oysa bu iki ihtimal eşit olası <b>değildir</b> (kırmızı–kırmızı kart kırmızıyı 1, kırmızı–siyah kart 1/2 olasılıkla üstte gösterir ⇒ 2:1). <i>(notlarda yok) Bayes: P(kart 3|kırmızı üstte) = (1/3)(1/2)/[(1/3)(1) + 0 + (1/3)(1/2)] = (1/6)/(1/2) = 1/3.</i></p>

<p><b>4) Fener (flashlight) (H5 s.19; çözüm notlarda yok).</b> 3 tip fener; 100 saatten fazla dayanma olasılığı tip 1/2/3 için 0.7/0.4/0.3; kutudaki oranlar %20/%30/%50.</p>
<div class="model">(a) P(&gt;100) = 0.7(0.2) + 0.4(0.3) + 0.3(0.5) = 0.14 + 0.12 + 0.15 = 0.41
(b) P(tip j | &gt;100) = 0.14/0.41, 0.12/0.41, 0.15/0.41  ≈ 0.341, 0.293, 0.366  (toplam 1)</div>
<p>Dikkat: tip 1 en uzun dayanan olsa da, posterior'da en olası <b>tip 3</b>'tür (prior'ı %50).</p>

<p><b>5) Elektronik parti kontrolü (H5 s.20–22).</b> 20'lik partilerin %60'ında kusurlu parça yok (D<sub>0</sub>), %30'unda 1 (D<sub>1</sub>), %10'unda 2 (D<sub>2</sub>) kusurlu var. Partiden rastgele <b>2 parça (yerine koymadan)</b> seçilip test ediliyor, ikisi de sağlam (T). P(D<sub>0</sub>|T)?</p>
<div class="model">P(T|D<sub>0</sub>) = 1;  P(T|D<sub>1</sub>) = C(19,2)/C(20,2) = 171/190 = 0.9;  P(T|D<sub>2</sub>) = C(18,2)/C(20,2) = 153/190
P(D<sub>0</sub>|T) = (1)(0.60) / [(1)(0.60) + (0.90)(0.30) + P(T|D<sub>2</sub>)(0.10)]
Notlar P(T|D<sub>2</sub>) için 0.81 kullanır: 60/(60 + 27 + 8.1) = 600/951 ≈ 0.631</div>
<p><b>Not:</b> 153/190 = 0.8053… ; notlardaki "0.81" yaklaşık değerdir. Tam kesirle P(D<sub>0</sub>|T) = 60/(60 + 27 + 1530/190) = <b>190/301 ≈ 0.6312</b> (notlarda yok); notlardaki 600/951 ≈ 0.6309. İkisi de ≈ <b>0.63</b>. Posterior prior'dan (0.60) büyük: iki sağlam parça "kusursuz parti" hipotezini destekler.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>P(A|heads) = 2/3 yazma:</b> 2/3 <i>odds</i>'tur; olasılık 2/5'tir. Bayes'te paydada tüm ağırlıklı terimler olmalı (5/12).</li>
<li>Paydayı P(E) = ΣP(E|F<sub>i</sub>)P(F<sub>i</sub>) olarak yaz; P(F<sub>i</sub>) ağırlıklarını <b>unutma</b> (ortalama 1/2 kullanmak yanlış, P(heads) = 5/12).</li>
<li>Partition şartı: F<sub>i</sub>'ler ayrık ve birleşimi S olmalı (olasılıkları toplamı 1: 0.6 + 0.3 + 0.1).</li>
<li><b>3 kart:</b> cevap 1/2 değil 1/3; 6 eşit olası <i>yüz</i> ile say, 3 kartla değil.</li>
<li><b>Fener:</b> posterior'da en büyük olan, likelihood'u en büyük olan tip değildir; prior'u çarp.</li>
<li><b>Parti:</b> yerine koymasız seçimde P(T|D<sub>1</sub>) = C(19,2)/C(20,2) = 0.9 (0.9<sup>2</sup> değil; 0.81 yalnızca 153/190'ın yaklaşık değeridir, P(T|D<sub>2</sub>) için).</li>
<li>Uçak: P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub>+2), 1/3 değil; β<sub>1</sub>=1 için 1/3 olur (arama bilgi vermez).</li>
</ul></div>
`;

  PT.content.concepts['3.6'] = [
    {
      q: 'Torbada 2 tip-A (tura olasılığı 1/4) ve 1 tip-B (tura 3/4) para var; rastgele seçilen para atılıyor ve tura geliyor. P(A|heads) kaçtır?',
      options: ['2/5', '2/3', '1/4', '1/2'],
      answer: 0,
      explain: 'P(H) = (2/3)(1/4) + (1/3)(3/4) = 5/12; P(A|H) = (1/6)/(5/12) = 2/5 (H5 s.5). 2/3 posterior <i>odds</i>\'tur; olasılık değil.',
    },
    {
      q: 'Aynı para örneğinde P(heads) kaçtır?',
      options: ['5/12', '1/2', '7/12', '1/3'],
      answer: 0,
      explain: 'Toplam olasılık: P(H) = P(H|A)P(A) + P(H|B)P(B) = (1/4)(2/3) + (3/4)(1/3) = 1/6 + 1/4 = 5/12. 1/2, 1/4 ile 3/4\'ün <i>ağırlıksız</i> ortalamasıdır; 7/12 ise P(tails)\'tir.',
    },
    {
      q: 'Para örneğini Eq. (3.3) ile çözerken P(A|heads)/P(A<sup>c</sup>|heads) odds\'u kaçtır?',
      options: ['2/3', '2', '1/3', '3/2'],
      answer: 0,
      explain: 'Eski odds P(A)/P(B) = (2/3)/(1/3) = 2; oran P(heads|A)/P(heads|B) = (1/4)/(3/4) = 1/3; yeni odds = 2/3, yani olasılık (2/3)/(1+2/3) = 2/5 (H5 s.5).',
    },
    {
      q: 'Law of total probability (Eq. 3.4) P(E) = ΣP(E|F<sub>i</sub>)P(F<sub>i</sub>) için F<sub>1</sub>,…,F<sub>n</sub> olayları hakkında hangisi gerekir?',
      options: [
        'Ayrık (mutually exclusive) olmalı ve birleşimleri S olmalı (tam olarak biri gerçekleşir)',
        'Yalnızca ayrık olmaları yeter; birleşimlerinin S olması gerekmez',
        'Her biri aynı olasılığa sahip olmalı',
        'E, F<sub>i</sub> olaylarının her biriyle ayrık olmalı',
      ],
      answer: 0,
      explain: 'Notlar: "exactly one of the events F<sub>1</sub>,…,F<sub>n</sub> must occur" (H5 s.8). Birleşim S değilse E\'nin bir kısmı hiçbir F<sub>i</sub>\'de olmaz ve toplam P(E)\'yi eksik verir; olasılıkların eşit olması gerekmez.',
    },
    {
      q: 'Bayes formülü (Eq. 3.5) P(F<sub>j</sub>|E) için paydada ne bulunur?',
      options: [
        'Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>) = P(E)',
        'Σ<sub>i</sub> P(E|F<sub>i</sub>)',
        'Σ<sub>i</sub> P(F<sub>i</sub>|E) (her zaman 1)',
        'Σ<sub>i</sub> P(F<sub>i</sub>)P(F<sub>j</sub>)',
      ],
      answer: 0,
      explain: 'P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>)/P(E) ve P(E) toplam olasılıkla Σ P(E|F<sub>i</sub>)P(F<sub>i</sub>) olarak yazılır (H5 s.10). Ağırlıklar P(F<sub>i</sub>) mutlaka bulunmalıdır.',
    },
    {
      q: 'Bayes formülünde P(F<sub>j</sub>) ve P(F<sub>j</sub>|E) için notların kullandığı adlar hangisidir?',
      options: [
        'P(F<sub>j</sub>) prior; P(F<sub>j</sub>|E) updated (posterior) olasılık',
        'P(F<sub>j</sub>) posterior; P(F<sub>j</sub>|E) prior olasılık',
        'İkisi de prior olasılıktır',
        'P(F<sub>j</sub>) marginal likelihood; P(F<sub>j</sub>|E) evidence',
      ],
      answer: 0,
      explain: 'Notlar: "Initial probabilities P(F<sub>j</sub>) are referred to as prior probabilities… the conditional probability of F<sub>j</sub> given E is the updated or posterior probability" (H5 s.11).',
    },
    {
      q: 'Kayıp uçak örneğinde 3 bölge eşit olasılıklı ve β<sub>1</sub> = 1/2 ise, bölge 1 aramasının <b>başarısız</b> olduğu bilindiğinde P(R<sub>1</sub>|E) kaçtır?',
      options: ['1/5', '1/3', '1/4', '1/2'],
      answer: 0,
      explain: 'P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub> + 2) = (1/2)/(5/2) = 1/5 (H5 s.15). Diğer bölgeler 1/(β<sub>1</sub>+2) = 2/5 ve 2/5 (toplam 1/5 + 2/5 + 2/5 = 1).',
    },
    {
      q: 'Uçak örneğindeki sonuçlardan (P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub>+2); P(R<sub>j</sub>|E) = 1/(β<sub>1</sub>+2), j=2,3) hangileri doğrudur? (β<sub>1</sub> &lt; 1 varsay)',
      options: [
        'P(R<sub>1</sub>|E) ilk olasılık 1/3\'ten küçüktür',
        'P(R<sub>j</sub>|E), j ≠ 1, ilk olasılık 1/3\'ten büyüktür',
        'P(R<sub>1</sub>|E) β<sub>1</sub>\'in artan bir fonksiyonudur',
        'P(R<sub>j</sub>|E), j ≠ 1, β<sub>1</sub>\'in artan bir fonksiyonudur',
      ],
      answer: [0, 1, 2],
      explain: 'Notlar (H5 s.16): arama başarısızlığı bölge 1\'in olasılığını düşürür, diğerlerini artırır; β<sub>1</sub> büyüdükçe başarısızlık "kötü şans" ile açıklanabilir ⇒ P(R<sub>1</sub>|E) artar, P(R<sub>j</sub>|E) azalır.',
    },
    {
      q: 'Uçak örneğinde β<sub>1</sub> = 1 olsaydı (bölge 1\'de uçak olsa bile aramada asla bulunamaz) posterior ne olurdu? (notlarda yok)',
      options: [
        'P(R<sub>1</sub>|E) = P(R<sub>2</sub>|E) = P(R<sub>3</sub>|E) = 1/3; arama bilgi vermez',
        'P(R<sub>1</sub>|E) = 0',
        'P(R<sub>1</sub>|E) = 1',
        'P(R<sub>1</sub>|E) = 1/2',
      ],
      answer: 0,
      explain: 'β<sub>1</sub>/(β<sub>1</sub>+2) = 1/3 ve 1/(1+2) = 1/3. Olabilirlik oranı 1 olduğundan odds değişmez; posterior prior\'a eşit kalır (Eq. 3.3 ile aynı mantık).',
    },
    {
      q: 'Üç kart örneğinde (kırmızı–kırmızı, siyah–siyah, kırmızı–siyah) üst yüz kırmızı görüldü. Alt yüzün siyah olma olasılığı nedir?',
      options: ['1/3', '1/2', '2/3', '1/6'],
      answer: 0,
      explain: '6 eşit olası yüz var (R1,R2,B1,B2,R3,B3); üst yüz kırmızı ⇒ {R1,R2,R3}; yalnız R3\'ün altı siyah ⇒ 1/3 (H5 s.18). 1/2, iki ihtimali yanlışlıkla eşit olası sayanların cevabıdır.',
    },
    {
      q: 'Üç kart örneğinde üst yüz kırmızı iken seçilen kartın <b>kırmızı–kırmızı</b> kart olma olasılığı kaçtır?',
      options: ['2/3', '1/2', '1/3', '1'],
      answer: 0,
      explain: 'Kırmızı–kırmızı kart kırmızıyı 1 olasılıkla üstte gösterir, kırmızı–siyah kart 1/2: P = (1/3)(1)/[(1/3)(1) + (1/3)(1/2)] = (1/3)/(1/2) = 2/3. Bu yüzden iki ihtimal eşit olası değildir ve 1/2 yanlıştır (notlarda yok; s.18 ile tutarlı).',
    },
    {
      q: 'Fener örneğinde (tip 1/2/3 için P(&gt;100 saat) = 0.7/0.4/0.3; oranlar %20/%30/%50) rastgele seçilen bir fenerin 100 saatten fazla dayanma olasılığı kaçtır?',
      options: ['0.41', '0.47', '0.5', '0.14'],
      answer: 0,
      explain: 'Toplam olasılık: 0.7(0.2) + 0.4(0.3) + 0.3(0.5) = 0.14 + 0.12 + 0.15 = 0.41 (H5 s.19; çözüm notlarda yok). 0.47, oranları dikkate almayan ağırlıksız ortalamadır ((0.7+0.4+0.3)/3).',
    },
    {
      q: 'Fener örneğinde fenerin 100 saatten fazla dayandığı bilindiğinde hangi tip <b>en olasıdır</b>?',
      options: [
        'Tip 3 (0.15/0.41 ≈ 0.366), çünkü prior\'ı %50 ile en büyük',
        'Tip 1 (0.14/0.41 ≈ 0.341), çünkü dayanma olasılığı en büyük',
        'Tip 2 (0.12/0.41 ≈ 0.293)',
        'Üçü eşit olasıdır',
      ],
      answer: 0,
      explain: 'P(tip j|&gt;100) = 0.14/0.41, 0.12/0.41, 0.15/0.41 (toplam 1). Tip 3\'ün dayanma olasılığı en düşük (0.3) olsa da prior\'ı en yüksek olduğundan posterior en büyüktür (notlarda yok; standart çözüm).',
    },
    {
      q: 'Parti örneğinde bir parti kusurlu parça sayısı 1 (D<sub>1</sub>) iken, partiden (yerine koymadan) seçilen 2 parçanın ikisinin de sağlam olma olasılığı P(T|D<sub>1</sub>) kaçtır?',
      options: ['9/10 = C(19,2)/C(20,2)', '81/100', '19/20', '1/10'],
      answer: 0,
      explain: 'P(T|D<sub>1</sub>) = C(19,2)/C(20,2) = 171/190 = 0.9 (H5 s.22). 19/20 yalnızca <i>bir</i> parça seçmenin sonucudur; 81/100 yerine koymalı seçime ait olurdu.',
    },
    {
      q: 'Parti örneğinde P(T|D<sub>2</sub>) için doğru ifade hangisidir?',
      options: [
        'C(18,2)/C(20,2) = 153/190 ≈ 0.805 (notlar bunu ≈ 0.81 olarak yazar)',
        'C(19,2)/C(20,2) = 0.9',
        '1/10',
        'C(2,2)/C(20,2) = 1/190',
      ],
      answer: 0,
      explain: '2 kusurlu parçalı partide 18 sağlam parça var; ikisi de sağlam seçilme olasılığı C(18,2)/C(20,2) = 153/190 = 0.8053… Notlardaki "0.81" yaklaşık değerdir; sonuç ≈ 0.63 değişmez (H5 s.22).',
    },
    {
      q: 'Parti örneğinde 2 sağlam parça görüldükten sonra "partide hiç kusurlu parça yok" olasılığı P(D<sub>0</sub>|T) için hangisi doğrudur?',
      options: [
        'Prior 0.60\'tan artar: ≈ 0.63 (notlarda 600/951)',
        'Prior 0.60\'tan azalır',
        'Değişmez, 0.60 kalır',
        '1 olur, çünkü iki parça da sağlam çıktı',
      ],
      answer: 0,
      explain: 'P(T|D<sub>0</sub>) = 1 &gt; P(T|D<sub>1</sub>) = 0.9 &gt; P(T|D<sub>2</sub>) olduğundan D<sub>0</sub> lehine güncellenir: 60/(60+27+8.1) = 600/951 ≈ 0.631 (H5 s.22). Tam kesirle 190/301 ≈ 0.6312. 1 olmaz: kusurlu parçalı partilerde de iki sağlam seçmek mümkündür.',
    },
  ];

  /* ===================================================================== 3.7 */
  PT.content.summaries['3.7'] = `
<h2>3.7 P(·|F) bir olasılıktır</h2>
<p class="note">Ders notu: H5 s.23 (Proposition 5.1; notlarda formüller görsel, standart yazımla yazıldı). Aşağıdaki sonuçlar ve örnekler Ross Section 3.5'e dayanır; notlarda yalnızca Proposition 5.1 vardır, türetilenler "(notlarda yok)" etiketlidir.</p>

<p>F, P(F) &gt; 0 olan sabit bir olay olsun. <b>E ↦ P(E|F)</b> eşlemesi, S üzerinde olasılık aksiyomlarını sağlar; yani P(·|F) başlı başına bir <b>olasılık fonksiyonudur</b>.</p>

<h3>Proposition 5.1 (H5 s.23)</h3>
<div class="model">(a) 0 ≤ P(E|F) ≤ 1
(b) P(S|F) = 1
(c) E<sub>1</sub>, E<sub>2</sub>, … ayrık (mutually exclusive) ise  P(∪<sub>i</sub> E<sub>i</sub> | F) = Σ<sub>i</sub> P(E<sub>i</sub> | F)</div>
<p>Kanıt fikri: P(E|F) = P(EF)/P(F); EF ⊂ F olduğundan 0 ≤ P(EF) ≤ P(F); S∩F = F ⇒ P(S|F) = P(F)/P(F) = 1; E<sub>i</sub>'ler ayrıksa E<sub>i</sub>F'ler de ayrıktır ⇒ toplamsallık <i>(kanıt notlarda yok)</i>.</p>

<h3>Sonuçlar: P(·) için bildiğimiz her kural P(·|F) için de geçerlidir (notlarda yok)</h3>
<div class="model">P(E<sub>1</sub> ∪ E<sub>2</sub> | F) = P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F)
P(E<sup>c</sup> | F) = 1 − P(E|F)
E<sub>1</sub> ⊂ E<sub>2</sub> ⇒ P(E<sub>1</sub>|F) ≤ P(E<sub>2</sub>|F)</div>
<p>Kural: P(·) yerine P(·|F) yaz; "|F" çubuğunu <b>her terime</b> ekle.</p>

<h3>İki aşamalı koşullama: P(E<sub>1</sub>|E<sub>2</sub>F) (notlarda yok; Ross Section 3.5)</h3>
<p>P(·|F) bir olasılık olduğundan ona da koşullama uygulanır: önce F'ye, sonra E<sub>2</sub>'ye koşulla.</p>
<div class="model">P(E<sub>1</sub> | E<sub>2</sub>F) = P(E<sub>1</sub>E<sub>2</sub> | F) / P(E<sub>2</sub> | F)
P(E<sub>1</sub> | E<sub>2</sub>) = P(E<sub>1</sub> | E<sub>2</sub>F)·P(F | E<sub>2</sub>) + P(E<sub>1</sub> | E<sub>2</sub>F<sup>c</sup>)·P(F<sup>c</sup> | E<sub>2</sub>)</div>
<p><i>(notlarda yok) Sayısal kontrol: adil zar, F = {2,4,6}, E<sub>1</sub> = {1,2,3}, E<sub>2</sub> = {2,4}.</i> P(E<sub>1</sub>|F) = 1/3, P(E<sub>2</sub>|F) = 2/3, P(E<sub>1</sub>E<sub>2</sub>|F) = P({2}|F) = 1/3. Birleşim: P(E<sub>1</sub>∪E<sub>2</sub>|F) = 1/3 + 2/3 − 1/3 = 2/3 (doğrudan: (E<sub>1</sub>∪E<sub>2</sub>)∩F = {2,4} ⇒ 2/3). Tümleyen: P(E<sub>1</sub><sup>c</sup>|F) = 1 − 1/3 = 2/3. İki aşamalı: E<sub>1</sub> = {2}, E<sub>2</sub> = {2,4}: P(E<sub>1</sub>|E<sub>2</sub>F) = (1/6)/(2/6) = 1/2 = P({2}|{2,4}) ✓.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>P(E|F) + P(E|F<sup>c</sup>) = 1 değildir</b> (E = S için toplam 2). Doğru olan: P(E|F) + P(E<sup>c</sup>|F) = 1 (tümleyen <i>E</i> alınır, koşul F aynı kalır).</li>
<li>Birleşimde çubuğu unutma: P(E<sub>1</sub>∪E<sub>2</sub>|F) = P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F); çıkarma terimi olmadan toplamsallık yalnızca <b>ayrık</b> olaylar için geçerlidir.</li>
<li>P(E|F) ≠ P(F|E) ve P(E|F) ≠ P(EF) (P(F)'ye bölmeyi unutma).</li>
<li>P(E<sub>1</sub>|E<sub>2</sub>F) ile P(E<sub>1</sub>|E<sub>2</sub>)'yi karıştırma: ilkinde F bilgisi de koşulda.</li>
<li>Proposition 5.1 (c) sayılabilir sonsuz ayrık olaylar için geçerlidir; EF = ∅ ise P(E|F) = 0, F ⊂ E ise P(E|F) = 1.</li>
</ul></div>
`;

  PT.content.concepts['3.7'] = [
    {
      q: 'Proposition 5.1\'e göre P(F) &gt; 0 iken P(·|F) için aşağıdakilerden hangileri doğrudur?',
      options: [
        '0 ≤ P(E|F) ≤ 1 her E için',
        'P(S|F) = 1',
        'E<sub>i</sub> ayrık (mutually exclusive) ise P(∪E<sub>i</sub>|F) = ΣP(E<sub>i</sub>|F)',
        'P(S|F) = P(F)',
      ],
      answer: [0, 1, 2],
      explain: 'Proposition 5.1 (a), (b), (c) (H5 s.23): P(·|F) olasılık aksiyomlarını sağlar. P(S|F) = P(SF)/P(F) = P(F)/P(F) = 1, yani P(F) değil.',
    },
    {
      q: 'P(E<sub>1</sub>∪E<sub>2</sub>|F) için doğru formül hangisidir?',
      options: [
        'P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>)',
        'P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F)·P(E<sub>2</sub>|F)',
      ],
      answer: 0,
      explain: 'P(·|F) bir olasılık olduğundan toplam kuralı aynen geçerlidir; kesişim terimi de F\'ye koşullu olmalıdır (notlarda yok; Ross Section 3.5, Proposition 5.1\'in sonucu).',
    },
    {
      q: 'P(E<sup>c</sup>|F) neye eşittir?',
      options: [
        '1 − P(E|F)',
        '1 − P(E)',
        '1 − P(F|E)',
        'P(E|F<sup>c</sup>)',
      ],
      answer: 0,
      explain: 'P(S|F) = 1 ve E, E<sup>c</sup> ayrık olduğundan P(E|F) + P(E<sup>c</sup>|F) = 1 (Proposition 5.1 (b), (c); notlarda yok: sonuç).',
    },
    {
      q: 'Aşağıdaki eşitliklerden hangisi <b>her</b> E ve F (0 &lt; P(F) &lt; 1) için doğrudur?',
      options: [
        'P(E|F) + P(E<sup>c</sup>|F) = 1',
        'P(E|F) + P(E|F<sup>c</sup>) = 1',
        'P(E|F) + P(F|E) = 1',
        'P(E|F) + P(E<sup>c</sup>|F<sup>c</sup>) = 1',
      ],
      answer: 0,
      explain: 'Koşul (F) sabit kalırken tümleyen olay tarafında alınır. Karşı örnek: E = S için P(E|F) + P(E|F<sup>c</sup>) = 2 ≠ 1 (notlarda yok).',
    },
    {
      q: 'Adil bir zar atılıyor; F = {2,4,6}, E<sub>1</sub> = {1,2,3}, E<sub>2</sub> = {2,4}. P(E<sub>1</sub>∪E<sub>2</sub>|F) kaçtır?',
      options: ['2/3', '1', '1/3', '1/2'],
      answer: 0,
      explain: 'P(E<sub>1</sub>|F) = 1/3, P(E<sub>2</sub>|F) = 2/3, P(E<sub>1</sub>E<sub>2</sub>|F) = P({2}|F) = 1/3 ⇒ 1/3 + 2/3 − 1/3 = 2/3. Doğrudan: (E<sub>1</sub>∪E<sub>2</sub>)∩F = {2,4} ⇒ 2/3. Kesişimi çıkarmazsan 1 bulursun (notlarda yok).',
    },
    {
      q: 'Aynı zarda (F = {2,4,6}, E<sub>1</sub> = {1,2,3}) P(E<sub>1</sub><sup>c</sup>|F) kaçtır?',
      options: ['2/3', '1/2', '1/3', '5/6'],
      answer: 0,
      explain: 'P(E<sub>1</sub><sup>c</sup>|F) = 1 − P(E<sub>1</sub>|F) = 1 − 1/3 = 2/3. Doğrudan: E<sub>1</sub><sup>c</sup> = {4,5,6}, ∩F = {4,6} ⇒ 2/3. Koşulsuz P(E<sub>1</sub><sup>c</sup>) = 1/2 farklıdır (notlarda yok).',
    },
    {
      q: 'E<sub>1</sub> ⊂ E<sub>2</sub> ise P(·|F) için hangisi doğrudur?',
      options: [
        'P(E<sub>1</sub>|F) ≤ P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) ≥ P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) = P(E<sub>2</sub>|F)',
        'İlişki kurulamaz, F\'ye bağlıdır',
      ],
      answer: 0,
      explain: 'P(·|F) bir olasılık olduğundan monotonluk geçerlidir: E<sub>1</sub>F ⊂ E<sub>2</sub>F ⇒ P(E<sub>1</sub>F) ≤ P(E<sub>2</sub>F); P(F)\'ye bölmek sıralamayı korur (notlarda yok).',
    },
    {
      q: 'EF = ∅ (E ve F ayrık) ve P(F) &gt; 0 ise P(E|F) kaçtır?',
      options: ['0', 'P(E)', '1', 'P(F)'],
      answer: 0,
      explain: 'P(E|F) = P(EF)/P(F) = P(∅)/P(F) = 0 (H5 s.23\'teki tanım; notlarda yok: doğrudan sonuç).',
    },
    {
      q: 'F ⊂ E ve P(F) &gt; 0 ise P(E|F) kaçtır?',
      options: ['1', 'P(E)', 'P(F)', 'P(E)/P(F)'],
      answer: 0,
      explain: 'F ⊂ E ⇒ EF = F ⇒ P(E|F) = P(F)/P(F) = 1 (notlarda yok; Proposition 5.1 (b) ile uyumlu: P(S|F) = 1).',
    },
    {
      q: 'Hangisi P(E<sub>1</sub>|E<sub>2</sub>F)\'ye eşittir? (P(·|F) olasılığı üzerinde koşullama)',
      options: [
        'P(E<sub>1</sub>E<sub>2</sub>|F) / P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>E<sub>2</sub>|F) · P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) / P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|E<sub>2</sub>) · P(E<sub>1</sub>|F)',
      ],
      answer: 0,
      explain: 'P(·|F) bir olasılık olduğundan "E<sub>2</sub>\'ye koşullama" onun içinde de P(E<sub>1</sub>E<sub>2</sub>|F)/P(E<sub>2</sub>|F) olur; aslında P(E<sub>1</sub>E<sub>2</sub>F)/P(E<sub>2</sub>F) ile aynıdır (notlarda yok; Ross Section 3.5).',
    },
    {
      q: 'Adil zarda F = {2,4,6}, E<sub>2</sub> = {2,4}, E<sub>1</sub> = {2} için P(E<sub>1</sub>|E<sub>2</sub>F) kaçtır?',
      options: ['1/2', '1/3', '1/6', '2/3'],
      answer: 0,
      explain: 'P(E<sub>1</sub>E<sub>2</sub>|F) = P({2}|F) = 1/3, P(E<sub>2</sub>|F) = 2/3 ⇒ (1/3)/(2/3) = 1/2. Doğrudan: E<sub>2</sub>F = {2,4} içinde {2} ⇒ 1/2 (notlarda yok).',
    },
    {
      q: 'P(E<sub>1</sub>|E<sub>2</sub>) için F üzerine koşullamayla yazılan doğru ifade hangisidir?',
      options: [
        'P(E<sub>1</sub>|E<sub>2</sub>F)P(F|E<sub>2</sub>) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)P(F<sup>c</sup>|E<sub>2</sub>)',
        'P(E<sub>1</sub>|E<sub>2</sub>F)P(F) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)P(F<sup>c</sup>)',
        'P(E<sub>1</sub>|F)P(F|E<sub>2</sub>) + P(E<sub>1</sub>|F<sup>c</sup>)P(F<sup>c</sup>|E<sub>2</sub>)',
        'P(E<sub>1</sub>|E<sub>2</sub>F) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)',
      ],
      answer: 0,
      explain: 'Toplam olasılık P(·|E<sub>2</sub>) olasılığına uygulanır; ağırlıklar P(F|E<sub>2</sub>) ve P(F<sup>c</sup>|E<sub>2</sub>)\'dir, P(F) değil. Zar kontrolü (F={2,4,6}, E<sub>1</sub>={2}, E<sub>2</sub>={1,2,3,4}): (1/2)(1/2) + 0·(1/2) = 1/4 = P({2}|E<sub>2</sub>) ✓ (notlarda yok).',
    },
    {
      q: 'Üç olay için P(E<sub>1</sub>∪E<sub>2</sub>∪E<sub>3</sub>|F) açılımında hangisi doğrudur?',
      options: [
        'ΣP(E<sub>i</sub>|F) − ΣP(E<sub>i</sub>E<sub>j</sub>|F) + P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
        'ΣP(E<sub>i</sub>|F) − ΣP(E<sub>i</sub>E<sub>j</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
        'ΣP(E<sub>i</sub>|F) + ΣP(E<sub>i</sub>E<sub>j</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
        'ΣP(E<sub>i</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
      ],
      answer: 0,
      explain: 'Inclusion–exclusion P(·) için olduğu gibi P(·|F) için de geçerlidir (işaretler +, −, +). Zarla kontrol: F={2,4,6}, E<sub>1</sub>={1,2,3}, E<sub>2</sub>={2,4}, E<sub>3</sub>={3,4}: 1/3+2/3+1/3 − 1/3 − 0 − 1/3 + 0 = 2/3 = P({2,4}|F) ✓ (notlarda yok).',
    },
  ];

  /* ============================================================ Formül kartı */
  PT.content.cheatsheet += `
<h2>Bölüm 3b · Odds, Bayes örnekleri, P(·|F)</h2>
<p class="muted">Kaynak: H3 s.65; H4 s.33–39; H5 s.1–23. Formüllerin çoğu notlarda görsel; standart yazımla yazılmıştır.</p>

<h3>Odds ve kanıtla güncelleme (3.5)</h3>
<table>
  <tr><td><b>odds(A)</b></td><td>P(A)/P(A<sup>c</sup>) = P(A)/(1 − P(A))</td></tr>
  <tr><td><b>odds → P</b></td><td>odds = α ⇒ P = α/(1+α)   (P = 2/3 ⇒ odds 2)</td></tr>
  <tr><td><b>Eq. (3.3)</b></td><td>P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(E|H)/P(E|H<sup>c</sup>)]</td></tr>
  <tr><td><b>Yorum</b></td><td>P(E|H) &gt; P(E|H<sup>c</sup>) ⇒ odds artar; &lt; ⇒ azalır; = ⇒ değişmez</td></tr>
</table>
<table>
  <tr><th>Örnek (notlar)</th><th>Veri</th><th>Sonuç</th></tr>
  <tr><td>Doktor – diyabetik (H4 s.33–35)</td><td>P(D)=.6, P(E|D)=1, P(E|D<sup>c</sup>)=.3</td><td>P(D|E) = .6/(.6+.4·.3) = 5/6 ≈ .833 &gt; .8 ⇒ ameliyat</td></tr>
  <tr><td>Müfettiş (H4 s.36–37)</td><td>P(G)=.6, P(C|G)=1, P(C|G<sup>c</sup>)=.2</td><td>P(G|C) = .6/(.6+.4·.2) = 15/17 ≈ .882</td></tr>
  <tr><td>İkizler (H4 s.38–39)</td><td>P(SS|I)=1, P(SS|I<sup>c</sup>)=1/2, P(SS)≈.64</td><td>P(SS) = 1/2 + P(I)/2 ⇒ P(I) ≈ .28</td></tr>
</table>

<h3>Toplam olasılık ve Bayes (3.6)</h3>
<div class="model">P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)[1 − P(F)]                  (3.1)
P(E) = Σ P(E|F<sub>i</sub>)P(F<sub>i</sub>)   (F<sub>i</sub> ayrık, ∪F<sub>i</sub> = S)         (3.4)
P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)      (3.5, Bayes)
P(F<sub>j</sub>) = prior,  P(F<sub>j</sub>|E) = posterior</div>
<table>
  <tr><th>Örnek (H5)</th><th>Sonuç</th></tr>
  <tr><td>Para: 2 tip-A (tura 1/4), 1 tip-B (3/4); tura</td><td>P(heads) = 5/12; P(A|heads) = 2/5 (odds 2/3)</td></tr>
  <tr><td>Kayıp uçak: 3 bölge, overlook β<sub>i</sub>; bölge 1 aramasında bulunamadı</td><td>P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub>+2); P(R<sub>j</sub>|E) = 1/(β<sub>1</sub>+2), j=2,3</td></tr>
  <tr><td>3 kart (KK, SS, KS); üst yüz kırmızı</td><td>P(alt yüz siyah) = 1/3 (6 eşit olası yüz; 1/2 hatalı)</td></tr>
  <tr><td>Fener: 0.7/0.4/0.3; oranlar %20/%30/%50 (çözüm notlarda yok)</td><td>(a) 0.41  (b) 0.14/0.41, 0.12/0.41, 0.15/0.41</td></tr>
  <tr><td>Parti (20'lik; D<sub>0</sub>,D<sub>1</sub>,D<sub>2</sub> = %60,30,10); 2 parça sağlam</td><td>P(T|D<sub>0</sub>)=1; P(T|D<sub>1</sub>)=C(19,2)/C(20,2)=0.9; P(T|D<sub>2</sub>)=C(18,2)/C(20,2)=153/190 (notlarda ≈0.81); P(D<sub>0</sub>|T) = 600/951 ≈ 0.63 (tam: 190/301 ≈ 0.6312)</td></tr>
</table>

<h3>P(·|F) bir olasılıktır (3.7)</h3>
<div class="model">0 ≤ P(E|F) ≤ 1;  P(S|F) = 1;  ayrık E<sub>i</sub> için P(∪E<sub>i</sub>|F) = ΣP(E<sub>i</sub>|F)    (Prop. 5.1)
P(E<sub>1</sub>∪E<sub>2</sub>|F) = P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F)
P(E<sup>c</sup>|F) = 1 − P(E|F)           (P(E|F<sup>c</sup>) ile karıştırma!)
P(E<sub>1</sub>|E<sub>2</sub>F) = P(E<sub>1</sub>E<sub>2</sub>|F)/P(E<sub>2</sub>|F)
P(E<sub>1</sub>|E<sub>2</sub>) = P(E<sub>1</sub>|E<sub>2</sub>F)P(F|E<sub>2</sub>) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)P(F<sup>c</sup>|E<sub>2</sub>)     (notlarda yok; Ross §3.5)</div>
`;
})();
