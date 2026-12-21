<img src="assets/icon.svg" width="64" height="64" alt="">

# Olasılık Asistanı · END252E Vize

İTÜ END252E *Theory of Probability* dersinin Week 1–10 konuları (1. ve 2. Vize) için bağımlılıksız, statik, interaktif çalışma sitesi.
Arayüz ve özetler Türkçe; terimler İngilizce (sınavdaki gibi: *conditional probability*, *Bayes’s formula*, …).

> **Uyarı.** Bu, İTÜ END252E *Theory of Probability* (Doç. Dr. Hatice Tekiner Moğulkoç) Week 1–10 ders notlarına dayanan **gayriresmî** bir çalışma aracıdır;
> hocalar veya İTÜ ile bağlantılı değildir. Bu sitedeki özet ve sorularda hata olabilir; bir yerde emin olamazsan ders notlarını esas al.
> Notlarda formüllerin çoğu görsel olduğundan, sitede standart (Ross) yazımla yeniden yazılmıştır; notlarda olmayan eklemeler “(notlarda yok)” diye işaretlenmiştir.

## Kapsam

Week 1 – Week 10 ders notları. Bölüm 1 – 3.7 = 1. Vize (11 Kasım 2026); 3.8 Independent Events ve Bölüm 4–5 = 2. Vize (23 Aralık 2026).

| Bölüm | Konular |
|---|---|
| 1 · Örnek Uzay ve Sayma | 1.1 örnek uzay ve olaylar · 1.2 temel sayma prensibi · 1.3 permütasyonlar · 1.4 kombinasyonlar, binom teoremi · 1.5 multinomial katsayılar · 1.6 tamsayı çözümleri · 1.7 karma sayma örnekleri |
| 2 · Olasılığın Aksiyomları | 2.1 aksiyomlar · 2.2 temel önermeler, inclusion–exclusion · 2.3 eşit olasılıklı örnek uzaylar · 2.4 Ross tipi alıştırmalar · 2.5 süreklilik özelliği, öznel olasılık |
| 3 · Koşullu Olasılık, Bayes ve Bağımsızlık | 3.1 koşullu olasılık · 3.2 çarpma kuralı · 3.3 toplam olasılık · 3.4 Bayes formülü · 3.5 odds · 3.6 Bayes örnekleri · 3.7 P(·\|F) bir olasılıktır · 3.8 bağımsız olaylar |
| 4 · Kesikli Rastgele Değişkenler | 4.1 RV, PMF, CDF · 4.2 beklenen değer · 4.3 varyans · 4.4 Bernoulli/binom · 4.5 Poisson · 4.6 geometrik, negatif binom · 4.7 hipergeometrik, multinomial · 4.8 toplamların beklenen değeri |
| 5 · Sürekli Rastgele Değişkenler | 5.1 PDF, CDF, E, Var · 5.2 uniform · 5.3 normal · 5.4 binomun normal yaklaşımı · 5.5 üstel · 5.6 hazard rate · 5.7 Gamma (5.6–5.7 notlarda yok; Ross 5.5.1, 5.6.1) |

Her konuda: **özet** (formüller, “sınav tuzakları”), **kavram testi** (açıklamalı çoktan seçmeli) ve çoğunda **problem üreticisi**
(her seferinde yeni sayılar; adım adım, anında kontrol; `#/d/<id>/<seed>` bağlantısı aynı problemi tekrar açar).
Kritik konularda **🧭 Adım Adım** interaktif anlatım (slider/grafik, kendi sayılarınla dene, tuzak quiz'i; `#/t/<id>/adim/<adım>/<seed>`, seed 0 = ders notu örneği).
Ayrıca **Karışık Quiz**, **Formül Kartı** ve konu bazlı **ilerleme tablosu** (tarayıcıda `localStorage`, anahtarlar `prob.*`).

- **🗺️ Problem Map** (`#/map`, 2. Vize: 3.8 ve Bölüm 4–5): her konu için soru şablonları (tanı → yap → tuzak → alıştırma), “hangi dağılım?” tablosu, hesap kısayolları ve cevap kontrolleri. Şablonlar bakmadan çözülebildiğinde işaretlenir (`prob.map.v1`).
- **🎚️ Hazırlık durumu** (`#/ready`, `#/ready/m1`, `#/ready/all`): her konu için kendini 1–4 arası değerlendir — 1 başlamadım · 2 başladım, bitirmedim · 3 içeriği bitirdim, tüm soru tiplerini değil · 4 tüm soru tiplerini bitirdim (`prob.ready.v1`). Özet çubuğu, “sıradaki odak” listesi ve Problem Map işaretleri 3 / 4 kararına yardım eder.

Sayısal cevaplar: kesir (`3/8`), ondalık (`0.375` / `0,375`), yüzde (`37.5%`) ve `e` gösterimi kabul edilir; olasılıklar için tolerans sıkıdır
(≈ 4 ondalık), sayma cevapları tam sayı olmalıdır (`362880` ya da `362,880`).

## Açma

Build yok, bağımlılık yok, internet gerekmez. `index.html` dosyasını doğrudan tarayıcıda aç (`file://` çalışır) ya da:

```sh
python3 -m http.server 8931   # sonra http://localhost:8931
```

## Testler

```sh
export PATH=/opt/homebrew/bin:$PATH
node tests/core.test.js                 # çekirdek: Frac, tolerans, comb, viz
node tests/content.test.js              # özet / kavram sorusu / formül kartı doğrulama
node tests/drills.test.js all 60        # tüm üreticiler × tüm seçenekler × 60 seed
node tests/pages.test.js                # Problem Map + Hazırlık: veri bütünlüğü, iki dilde render
for f in tests/notes-*.test.js tests/walk-*.test.js; do node $f; done   # notlardaki çözümlü örneklerin birebir üretimi + enumerasyon/Monte Carlo
```

## Dil / Language

Arayüz Türkçe ve İngilizce (`TR | EN` anahtarı üst çubukta, tercih `localStorage` `prob.lang` içinde saklanır). Dil `'en'` olduğunda `index.html` yükleyicisi `js/<content|drills|walks>/en/<ad>.js` dosyalarını yükler (henüz çevrilmemiş dosyalar için Türkçesine düşer). İngilizce sürüm testleri:

```sh
PT_LANG=en node tests/core.test.js
PT_LANG=en node tests/content.test.js
PT_LANG=en node tests/drills.test.js all 60
```

## Yapı

```
index.html            # script sırası önemli: core → content (cheatsheet.js önce) → drills → walks → app.js (en son)
css/style.css
js/core/    ns.js (konu listesi) rng.js frac.js comb.js viz.js runner.js app.js
js/content/ cheatsheet.js ch1a.js ch1b.js ch2.js ch3a.js ch3b.js
js/content/ … ch3c.js ch4a.js ch4b.js ch5.js ch5b.js
js/drills/  counting-basic.js counting-adv.js probability.js conditional.js bayes.js bayes-ex.js
            independence.js rv-basic.js discrete-dists.js continuous.js hazard-gamma.js   # topic alanı → konuya otomatik eklenir
js/pages/   map.js ready.js    # #/map ve #/ready; PT.pages[ad].render(main, hashParçaları); iki dil tek dosyada (PT.L)
js/walks/   stars-bars.js incl-excl.js conditional.js bayes-tree.js independence.js
            expectation-variance.js binom-poisson.js normal-z.js          # PT.registerWalk
tests/
```

Ad alanı `window.PT`. Üretilen her problem bir *seed* ile deterministik üretilir (`Math.random` yalnızca yeni seed seçerken kullanılır).
