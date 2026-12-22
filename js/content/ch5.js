/* Bölüm 5 · Sürekli Rastgele Değişkenler — konular 5.1, 5.2, 5.3, 5.4, 5.5
   Kaynak: H8 s.54–106 (CDF özellikleri, sürekli RV, E[X]/Var(X), Uniform),
           H9 s.50–85 (Normal, standardizasyon, Table 5.1, ters kullanım),
           H10 s.1–2, 41–90 (Normal ek örnekler, Binomun normal yaklaşımı, Üstel, Laplace, Exercises).
   Not: H9 s.3–49, H8 s.60–106'nın; H10 s.4–40 ise H9 s.50–85'in birebir tekrarıdır; ilk geçtiği yer esas alındı.
   Formüllerin çoğu notlarda görsel; standart (Ross) yazımla yeniden yazıldı.
   Notlarda olmayan eklemeler "(notlarda yok)" diye işaretlendi. Tüm sayılar Node/Python ile doğrulandı. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 5.1 */
  PT.content.summaries['5.1'] = `
<h2>5.1 Sürekli rastgele değişkenler: PDF, CDF, E[X], Var(X)</h2>
<p class="note">Ders notu: H8 s.54–95; H10 s.2, 78–82, 88 (tekrar: H9 s.3–38). Formüller notlarda çoğunlukla görsel; standart Ross yazımıyla yazılmıştır.</p>

<h3>CDF'nin özellikleri (Properties of the CDF · H8 s.54–58)</h3>
<p>Kesikli ya da sürekli <i>herhangi</i> bir rastgele değişken X için birikimli dağılım fonksiyonu <b>F(b) = P{X ≤ b}</b> şu dört özelliği sağlar:</p>
<div class="model">1. F azalmayan (nondecreasing) fonksiyondur: a &lt; b ⇒ F(a) ≤ F(b)
2. lim<sub>b→∞</sub> F(b) = 1
3. lim<sub>b→−∞</sub> F(b) = 0
4. F sağdan süreklidir (right continuous): b<sub>n</sub> ↓ b ⇒ lim<sub>n→∞</sub> F(b<sub>n</sub>) = F(b)

Aralık olasılığı (Eq. 10.1):  P{a &lt; X ≤ b} = F(b) − F(a)   (tüm a &lt; b için)
Sol limit (sıçramalı CDF'de): P{X &lt; b} = lim<sub>n→∞</sub> F(b − 1/n) = F(b<sup>−</sup>),   P{X = b} = F(b) − F(b<sup>−</sup>)</div>
<p><b>Çözümlü örnek — parçalı/karma CDF (H8 s.56–58):</b> F(x) = 0 (x &lt; 0), x/2 (0 ≤ x &lt; 1), 2/3 (1 ≤ x &lt; 2), 11/12 (2 ≤ x &lt; 3), 1 (x ≥ 3).</p>
<div class="model">(a) P{X &lt; 3} = lim<sub>n</sub> F(3 − 1/n) = <b>11/12</b>    (x=3'te 1/12'lik sıçrama var!)
(b) P{X = 1} = F(1) − lim<sub>n</sub> F(1 − 1/n) = 2/3 − 1/2 = <b>1/6</b>
(c) P{X &gt; 1/2} = 1 − F(1/2) = 1 − 1/4 = <b>3/4</b>
(d) P{2 &lt; X ≤ 4} = F(4) − F(2) = 1 − 11/12 = <b>1/12</b></div>

<h3>Sürekli rastgele değişken ve PDF (H8 s.60–62, 70–71)</h3>
<p>Olası değerler kümesi sayılamaz (uncountable) olan X için, her B ⊂ ℝ kümesinde olasılığı integral ile veren negatif olmayan bir <b>f(x) ≥ 0</b> (<b>probability density function, PDF</b>) varsa X <b>sürekli rastgele değişkendir (continuous RV)</b>:</p>
<div class="model">P{X ∈ B} = ∫<sub>B</sub> f(x) dx     (1.1)        Toplam alan: ∫<sub>−∞</sub><sup>∞</sup> f(x) dx = 1
P{a ≤ X ≤ b} = ∫<sub>a</sub><sup>b</sup> f(x) dx  (1.2)        Tek nokta: P{X = a} = ∫<sub>a</sub><sup>a</sup> f(x) dx = 0

Sonuç (yalnız sürekli RV'de):
  P{X &lt; a} = P{X ≤ a} = F(a) = ∫<sub>−∞</sub><sup>a</sup> f(x) dx
  P{a &lt; X &lt; b} = P{a ≤ X ≤ b} = P{a &lt; X ≤ b} = P{a ≤ X &lt; b} = F(b) − F(a)

CDF–PDF ilişkisi:  d/da F(a) = f(a)   (f'nin sürekli olduğu noktalarda)
Sezgi (H8 s.71):   P{a − ε/2 ≤ X ≤ a + ε/2} ≈ ε·f(a)   (f(a) bir olasılık değil, yoğunluktur!)</div>

<h3>Beklenen değer, E[g(X)] ve Varyans (H8 s.75–95)</h3>
<div class="model">Beklenen değer:     E[X] = ∫<sub>−∞</sub><sup>∞</sup> x·f(x) dx
Proposition 2.1:    E[g(X)] = ∫<sub>−∞</sub><sup>∞</sup> g(x)·f(x) dx          (LOTUS)
Lemma 2.1 (Y ≥ 0):  E[Y] = ∫<sub>0</sub><sup>∞</sup> P{Y &gt; y} dy
Corollary 2.1:      E[aX + b] = a·E[X] + b
Varyans:            Var(X) = E[(X − μ)<sup>2</sup>] = E[X<sup>2</sup>] − (E[X])<sup>2</sup>
                    Var(aX + b) = a<sup>2</sup>·Var(X)</div>

<h3>İntegral tazeleme — 5.1 örneklerindeki integraller <span class="muted">(notlarda yok · kalkülüs tekrarı)</span></h3>
<div class="tex">
<p>Aşağıdaki örneklerin hepsinde integral aynı üç adımdır: <b>(1)</b> ters türevi (antiderivative) $G$ bul, <b>(2)</b> sınırları yerine koy, <i>üst − alt</i>: $\\int_a^b g(x)\\,dx = \\big[G(x)\\big]_a^b = G(b) - G(a)$, <b>(3)</b> sadeleştir. Emin değilsen $G$ fonksiyonunun türevini al: $g$ geri gelmelidir.</p>

<div class="table-wrap"><table>
<thead><tr><th>Tip</th><th>$g(x)$</th><th>$\\int g(x)\\,dx$</th><th>5.1'de nerede?</th></tr></thead>
<tbody>
<tr><td>Kuvvet kuralı (power rule), $n \\ne -1$</td><td>$x^n$</td><td>$\\dfrac{x^{n+1}}{n+1}$</td><td>Örnek 1, 5, 6, 8</td></tr>
<tr><td>Sabit</td><td>$c$</td><td>$cx$</td><td>Örnek 4, 6</td></tr>
<tr><td>Kök (yine kuvvet kuralı, $n = \\tfrac12$)</td><td>$\\sqrt{x} = x^{1/2}$</td><td>$\\tfrac23\\,x^{3/2}$</td><td>—</td></tr>
<tr><td>Negatif kuvvet ($n = -2$)</td><td>$\\dfrac{1}{x^2} = x^{-2}$</td><td>$-\\dfrac{1}{x}$</td><td>Örnek 3 (radyo tüpü)</td></tr>
<tr><td><b>İstisna</b> ($n = -1$)</td><td>$\\dfrac{1}{x}$</td><td>$\\ln|x|$</td><td>Örnek 4 ($f_Y(y) = 1/y$)</td></tr>
<tr><td>Üstel</td><td>$e^{x}$</td><td>$e^{x}$</td><td>Örnek 4 ($E[e^X]$)</td></tr>
<tr><td>Üstel, katsayılı</td><td>$e^{ax}$</td><td>$\\dfrac{e^{ax}}{a}$</td><td>Örnek 2 ($a = -\\tfrac{1}{100}$)</td></tr>
<tr><td>Zincir (u-substitution)</td><td>$u'(x)\\,e^{u(x)}$</td><td>$e^{u(x)}$</td><td>Örnek 4 (Rayleigh)</td></tr>
</tbody></table></div>
<p><b>Doğrusallık:</b> $\\int \\big(a\\,g(x) + b\\,h(x)\\big)\\,dx = a\\int g(x)\\,dx + b\\int h(x)\\,dx$; sabitler ($C$, $\\lambda$, $\\tfrac38$) integralin dışına çıkar. <b>Parçalama:</b> $\\int_a^b = \\int_a^c + \\int_c^b$. <b>Tek nokta:</b> $\\int_a^a = 0$ (bu yüzden $P\\{X = a\\} = 0$).</p>

<p><b>A) Polinomlar: “normal” integral, kuvvet kuralı (Örnek 1, 5, 8)</b></p>
$$\\int_0^2 (4x - 2x^2)\\,dx = \\Big[2x^2 - \\tfrac23 x^3\\Big]_0^2 = \\Big(8 - \\tfrac{16}{3}\\Big) - 0 = \\tfrac83 \\quad\\Rightarrow\\quad C = \\tfrac38$$
<p>Alt sınır 0 değilse onu da hesaplayıp çıkar (Örnek 1b):</p>
$$\\int_1^2 (4x - 2x^2)\\,dx = \\Big(8 - \\tfrac{16}{3}\\Big) - \\Big(2 - \\tfrac23\\Big) = \\tfrac83 - \\tfrac43 = \\tfrac43 \\quad\\Rightarrow\\quad P\\{X &gt; 1\\} = \\tfrac38\\cdot\\tfrac43 = \\tfrac12$$
<p>Negatif alt sınırı <b>parantez içinde</b> yaz (Örnek 8):</p>
$$\\int_{-1}^{1} (1 - x^2)\\,dx = \\Big[x - \\tfrac{x^3}{3}\\Big]_{-1}^{1} = \\Big(1 - \\tfrac13\\Big) - \\Big(-1 + \\tfrac13\\Big) = \\tfrac23 + \\tfrac23 = \\tfrac43$$
$$\\int_{-1}^{2} x\\cdot\\tfrac{x^2}{3}\\,dx = \\Big[\\tfrac{x^4}{12}\\Big]_{-1}^{2} = \\tfrac{16}{12} - \\tfrac{1}{12} = \\tfrac54 \\qquad\\qquad \\int_{-1}^{2} x^2\\cdot\\tfrac{x^2}{3}\\,dx = \\Big[\\tfrac{x^5}{15}\\Big]_{-1}^{2} = \\tfrac{32}{15} - \\Big(-\\tfrac{1}{15}\\Big) = \\tfrac{11}{5}$$
<p>Çift kuvvet işareti yutar: $(-1)^4 = +1$. Tek kuvvet korur: $(-1)^5 = -1$, o yüzden “eksi eksi” artıya döner.</p>

<p><b>B) $1/x^2$ tipi: kuvvet kuralı, negatif üs (Örnek 3)</b></p>
$$\\int_{100}^{150} \\frac{100}{x^2}\\,dx = 100\\int_{100}^{150} x^{-2}\\,dx = \\Big[-\\frac{100}{x}\\Big]_{100}^{150} = -\\tfrac{100}{150} - \\Big(-\\tfrac{100}{100}\\Big) = -\\tfrac23 + 1 = \\tfrac13$$
<p>Üst sınır sonsuzsa (improper integral) limit al: $\\int_{100}^{\\infty} \\frac{100}{x^2}\\,dx = \\lim_{b\\to\\infty}\\Big(-\\frac{100}{b} + 1\\Big) = 1$ ✓ (toplam alan 1, yani geçerli bir PDF).</p>

<p><b>C) $1/x$ tipi: logaritma (Örnek 4)</b></p>
<p>Kuvvet kuralı $n = -1$ için çalışmaz ($x^0/0$ tanımsız); cevap doğal logaritmadır:</p>
$$\\int_1^e \\frac{1}{y}\\,dy = \\big[\\ln y\\big]_1^e = \\ln e - \\ln 1 = 1 - 0 = 1 \\qquad\\qquad P\\{Y \\le 2\\} = \\int_1^2 \\frac{1}{y}\\,dy = \\ln 2 - \\ln 1 \\approx 0.693$$
$$E[Y] = \\int_1^e y\\cdot\\frac{1}{y}\\,dy = \\int_1^e 1\\,dy = \\big[y\\big]_1^e = e - 1$$
<p>Gereken ln kuralları: $\\ln 1 = 0$, $\\ln e = 1$, $\\ln e^k = k$, $\\ln a - \\ln b = \\ln\\frac{a}{b}$, $e^{\\ln y} = y$.</p>

<p><b>D) $e$ içeren integraller (Örnek 2, 4)</b></p>
$$\\int e^{ax}\\,dx = \\frac{e^{ax}}{a} \\quad\\Rightarrow\\quad \\int e^{-x/100}\\,dx = \\frac{e^{-x/100}}{-1/100} = -100\\,e^{-x/100}$$
<p>Sınırlarda iki değer yeter: $e^{0} = 1$ (0 değil!) ve $x \\to \\infty$ iken $e^{-x} \\to 0$.</p>
$$\\int_0^\\infty \\lambda e^{-x/100}\\,dx = \\lambda\\Big[-100\\,e^{-x/100}\\Big]_0^\\infty = \\lambda\\big(0 - (-100)\\big) = 100\\lambda = 1 \\quad\\Rightarrow\\quad \\lambda = \\tfrac{1}{100}$$
$$\\int_{50}^{150} \\tfrac{1}{100}\\,e^{-x/100}\\,dx = \\Big[-e^{-x/100}\\Big]_{50}^{150} = -e^{-1.5} + e^{-0.5} \\approx 0.6065 - 0.2231 = 0.383$$
$$\\int_0^{100} \\tfrac{1}{100}\\,e^{-x/100}\\,dx = -e^{-1} + e^{0} = 1 - e^{-1} \\approx 0.632 \\qquad\\qquad \\int_0^1 e^x\\,dx = e^1 - e^0 = e - 1$$
<p>Kısayol: $\\int_a^b \\lambda e^{-\\lambda x}\\,dx = e^{-\\lambda a} - e^{-\\lambda b}$ (eksi işareti yüzünden <i>alt − üst</i>).</p>

<p><b>E) Değişken değiştirme (u-substitution) ve zincir kuralı (Örnek 4)</b></p>
<p>$u = v^2/2$ seç; $du = v\\,dv$ olur, sınırlar $0$ ve $\\infty$ olarak kalır:</p>
$$\\int_0^\\infty v\\,e^{-v^2/2}\\,dv = \\int_0^\\infty e^{-u}\\,du = \\big[-e^{-u}\\big]_0^\\infty = 0 - (-1) = 1$$
<p>Aynı kuralın tersi: CDF'den PDF'e geçerken türevde zincir kuralı, yani “için türevi” ile çarp:</p>
$$\\frac{d}{dv}\\Big(1 - e^{-v^2/2}\\Big) = v\\,e^{-v^2/2} \\qquad \\frac{d}{da}F_X\\Big(\\frac{a}{2}\\Big) = \\frac12\\,f_X\\Big(\\frac{a}{2}\\Big) \\qquad \\frac{d}{dy}\\ln y = \\frac{1}{y}$$

<p><b>F) Üst sınır değişken: $F(x)$ bulmak (Örnek 8) ve integrali bölmek (Örnek 6)</b></p>
$$F(x) = \\int_{-1}^{x} \\tfrac34\\,(1 - t^2)\\,dt = \\tfrac34\\Big[t - \\tfrac{t^3}{3}\\Big]_{-1}^{x} = \\tfrac34\\Big(x - \\tfrac{x^3}{3} - \\big(-1 + \\tfrac13\\big)\\Big) = \\tfrac34\\Big(x - \\tfrac{x^3}{3} + \\tfrac23\\Big)$$
<p>İçeride kukla değişken $t$, sınırda $x$ kullan. $+\\tfrac23$ sabiti alt sınırdan gelir. Kontrol: $F(-1) = 0$ ve $F(1) = 1$.</p>
$$\\int_0^p (1 - u)\\,du + \\int_p^1 u\\,du = \\Big[u - \\tfrac{u^2}{2}\\Big]_0^p + \\Big[\\tfrac{u^2}{2}\\Big]_p^1 = p - \\tfrac{p^2}{2} + \\tfrac12 - \\tfrac{p^2}{2} = \\tfrac12 + p(1 - p)$$

<p><b>G) $x\\,e^{-\\lambda x}$ tipi: üstel yoğunlukta $E[X]$, $E[X^2]$ (5.5'te lazım)</b></p>
<p>Kısmi integrasyon ($\\int u\\,dv = uv - \\int v\\,du$) yerine hazır sonucu kullan:</p>
$$\\int_0^\\infty x^n e^{-\\lambda x}\\,dx = \\frac{n!}{\\lambda^{n+1}} \\quad\\Rightarrow\\quad \\int_0^\\infty x\\cdot\\tfrac{1}{100}\\,e^{-x/100}\\,dx = \\tfrac{1}{100}\\cdot\\frac{1!}{(1/100)^2} = 100$$

<div class="tip"><b>İntegralde en sık yapılan hatalar</b>
<ul>
<li>$e^0 = 1$ yerine 0 yazmak; $\\ln 1 = 0$ yerine 1 yazmak.</li>
<li>$\\int e^{ax}\\,dx$ için $a$ ile <i>çarpmak</i>. İntegralde <b>bölünür</b> ($e^{ax}/a$), türevde çarpılır.</li>
<li>$\\int \\frac{1}{x}\\,dx$ için kuvvet kuralını denemek. Cevap $\\ln|x|$.</li>
<li>$\\int \\frac{1}{x^2}\\,dx = -\\frac{1}{x}$ sonucundaki eksiyi unutmak.</li>
<li>Negatif alt sınırda işaret: $G(b) - G(a)$ yazarken $G(a)$ tamamını paranteze al.</li>
<li>Üst sınırı $\\infty$ almak. Destek $(a, b)$ ise integral $b$ noktasında biter.</li>
</ul></div>

<p><b>Kendini dene:</b> (a) $\\int_0^1 3x^2\\,dx$   (b) $\\int_1^2 \\frac{2}{x^2}\\,dx$   (c) $\\int_1^{e^2} \\frac{1}{x}\\,dx$   (d) $\\int_0^1 2e^{-2x}\\,dx$   (e) $\\int_1^4 \\sqrt{x}\\,dx$   (f) $\\int_0^2 2x\\,e^{-x^2}\\,dx$   (g) $\\int_0^\\infty x\\,e^{-2x}\\,dx$</p>
<details><summary>Cevapları göster</summary>
<p>(a) $\\big[x^3\\big]_0^1 = 1$   (b) $\\big[-\\tfrac{2}{x}\\big]_1^2 = -1 + 2 = 1$   (c) $\\ln e^2 - \\ln 1 = 2$   (d) $\\big[-e^{-2x}\\big]_0^1 = 1 - e^{-2} \\approx 0.865$   (e) $\\big[\\tfrac23 x^{3/2}\\big]_1^4 = \\tfrac23(8 - 1) = \\tfrac{14}{3}$   (f) $u = x^2$: $\\int_0^4 e^{-u}\\,du = 1 - e^{-4} \\approx 0.982$   (g) $\\tfrac{1!}{2^2} = \\tfrac14$</p>
</details>
</div>

<h3>Notlardaki çözümlü örnekler</h3>
<p><b>1) Polinom yoğunluk (H8 s.63–64):</b> f(x) = C(4x − 2x<sup>2</sup>), 0 &lt; x &lt; 2 (aksi halde 0).</p>
<div class="model">(a) C ∫<sub>0</sub><sup>2</sup> (4x − 2x<sup>2</sup>) dx = C [2x<sup>2</sup> − 2x<sup>3</sup>/3]<sub>0</sub><sup>2</sup> = C(8 − 16/3) = (8/3)C = 1  ⇒  <b>C = 3/8</b>
(b) P{X &gt; 1} = (3/8) ∫<sub>1</sub><sup>2</sup> (4x − 2x<sup>2</sup>) dx = (3/8)[(8 − 16/3) − (2 − 2/3)] = (3/8)(4/3) = <b>1/2</b></div>

<p><b>2) Bilgisayar arıza süresi (H8 s.65–67):</b> f(x) = λe<sup>−x/100</sup> (x ≥ 0).</p>
<div class="model">∫<sub>0</sub><sup>∞</sup> λe<sup>−x/100</sup> dx = 100λ = 1 ⇒ <b>λ = 1/100</b>
(a) P{50 &lt; X &lt; 150} = [−e<sup>−x/100</sup>]<sub>50</sub><sup>150</sup> = e<sup>−1/2</sup> − e<sup>−3/2</sup> ≈ <b>0.383</b>
(b) P{X &lt; 100} = 1 − e<sup>−1</sup> ≈ <b>0.632</b> (%63.2)</div>

<p><b>3) Radyo tüpü + Binom (H8 s.68–69):</b> f(x) = 100/x<sup>2</sup> (x &gt; 100). Bağımsız 5 tüpten tam 2'sinin ilk 150 saatte bozulması?</p>
<div class="model">P(E<sub>i</sub>) = ∫<sub>100</sub><sup>150</sup> 100x<sup>−2</sup> dx = [−100/x]<sub>100</sub><sup>150</sup> = 1 − 2/3 = <b>1/3</b>
P(tam 2 tüp) = C(5,2)·(1/3)<sup>2</sup>·(2/3)<sup>3</sup> = 10·8/243 = <b>80/243 ≈ 0.3292</b></div>

<p><b>4) Değişken dönüşümleri — CDF yöntemi (H8 s.72–74, 78; H10 s.2, 88):</b></p>
<div class="model">• Y = 2X (H8 s.72–74): F<sub>Y</sub>(a) = P{2X ≤ a} = F<sub>X</sub>(a/2)  ⇒  <b>f<sub>Y</sub>(a) = (1/2) f<sub>X</sub>(a/2)</b>
• X ~ U(0,1), Y = e<sup>X</sup> (H8 s.77–79, 82; H10 s.88): F<sub>Y</sub>(y) = P{X ≤ ln y} = ln y (1 ≤ y ≤ e)
  ⇒ <b>f<sub>Y</sub>(y) = 1/y</b> (1 ≤ y ≤ e);  E[e<sup>X</sup>] = ∫<sub>1</sub><sup>e</sup> y(1/y) dy = ∫<sub>0</sub><sup>1</sup> e<sup>x</sup> dx = <b>e − 1</b>
• F<sub>X</sub>(a) = 1 − e<sup>−λa</sup> (a ≥ 0), Y = √(2λX) (H10 s.2):
  F<sub>Y</sub>(v) = P{X ≤ v<sup>2</sup>/(2λ)} = 1 − e<sup>−v²/2</sup>  ⇒  <b>f<sub>Y</sub>(v) = v·e<sup>−v²/2</sup></b> (v ≥ 0, Rayleigh dağılımı)</div>

<p><b>5) E[X] ve Var(X) — f(x) = 2x, 0 ≤ x ≤ 1 (H8 s.76, 93–94):</b></p>
<div class="model">E[X] = ∫<sub>0</sub><sup>1</sup> 2x<sup>2</sup> dx = <b>2/3</b>;   E[X<sup>2</sup>] = ∫<sub>0</sub><sup>1</sup> 2x<sup>3</sup> dx = <b>1/2</b>;   Var(X) = 1/2 − (2/3)<sup>2</sup> = <b>1/18</b></div>

<p><b>6) Çubuk kırma (H8 s.85–87):</b> Uzunluğu 1 olan çubuk U ~ U(0,1) noktasından kırılıyor. Sabit p ∈ [0,1] noktasını içeren parçanın beklenen uzunluğu L<sub>p</sub>(U) = 1 − U (U &lt; p), U (U &gt; p):</p>
<div class="model">E[L<sub>p</sub>(U)] = ∫<sub>0</sub><sup>p</sup> (1 − u) du + ∫<sub>p</sub><sup>1</sup> u du = <b>1/2 + p(1 − p)</b>   (en büyük p = 1/2'de: 3/4)</div>

<p><b>7) Randevuya erken/geç varma maliyeti (H8 s.88–90):</b> s dk erken maliyet cs, s dk geç maliyet ks. Randevudan t dk önce çıkılırsa beklenen maliyeti en küçükleyen t<sup>*</sup>:</p>
<div class="model">d/dt E[C<sub>t</sub>(X)] = (k + c)F(t) − k = 0  ⇒  <b>F(t<sup>*</sup>) = k / (k + c)</b></div>

<p><b>8) Week 10 alıştırmaları (H10 s.78–82):</b></p>
<div class="model">• Ex 1 (s.78–79): f(x) = c(1 − x<sup>2</sup>), −1 &lt; x &lt; 1  ⇒  c·(4/3) = 1 ⇒ <b>c = 3/4</b>;
  F(x) = (3/4)(x − x<sup>3</sup>/3 + 2/3)  (−1 &lt; x &lt; 1), 0 (x ≤ −1), 1 (x ≥ 1).
• Ex 2 (s.80–82): f(x) = x<sup>2</sup>/3, −1 &lt; x &lt; 2; g(X) = 4X + 3:
  E[X] = [x<sup>4</sup>/12]<sub>−1</sub><sup>2</sup> = 15/12 = <b>5/4</b>  ⇒  E[4X + 3] = 4(5/4) + 3 = <b>8</b>
  E[X<sup>2</sup>] = [x<sup>5</sup>/15]<sub>−1</sub><sup>2</sup> = 33/15 = <b>11/5</b>  ⇒  Var(X) = 11/5 − (5/4)<sup>2</sup> = <b>51/80</b>
  Var(4X + 3) = 16·Var(X) = 16·(51/80) = <b>51/5</b>
  <span class="muted">(Not: H10 s.82 slaytında son satırda baskı hatasıyla "61/80" yazılmış ama sonuç 51/5 doğru verilmiştir.)</span></div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>f(x) &gt; 1 olabilir!</b> f(x) bir olasılık değil, <i>olasılık yoğunluğu</i>dur (ör. U(0, 1/2) için f(x) = 2; f(x) = 2x için f(1) = 2). Şart: f(x) ≥ 0 ve ∫ f(x) dx = 1.</li>
<li><b>Tek nokta olasılığı:</b> Sürekli RV'de P{X = a} = 0'dır; ancak parçalı/karma CDF'de sıçrama varsa (H8 s.56 gibi) P{X = a} = F(a) − F(a<sup>−</sup>) &gt; 0 olabilir!</li>
<li><b>İntegral sınırları:</b> f(x) yalnızca (a, b) aralığında pozitifse, P{X &gt; c} için üst sınır ∞ değil <b>b</b> olur (ör. H8 s.63'te ∫<sub>1</sub><sup>2</sup>).</li>
<li><b>Var(aX + b) = a<sup>2</sup>Var(X):</b> +b varyansı değiştirmez; katsayı a değil <b>a<sup>2</sup></b> ile çarpılır (4X + 3 için 16·Var(X)).</li>
<li><b>F(x) bulurken alt sınır:</b> F(x) = ∫<sub>−∞</sub><sup>x</sup> f(t) dt; destek (−1, 1) ise alt sınır 0 değil <b>−1</b>'dir (H10 s.79'da +2/3 sabitini unutma!).</li>
</ul></div>
`;

  PT.content.concepts['5.1'] = [
    {
      q: 'Sürekli bir rastgele değişken X\'in olasılık yoğunluk fonksiyonu (PDF) f(x) için hangisi <b>yanlıştır</b>?',
      options: [
        'Her x için f(x) ≤ 1 olmak zorundadır',
        'Her x için f(x) ≥ 0 olmalıdır',
        '∫<sub>−∞</sub><sup>∞</sup> f(x) dx = 1 olmalıdır',
        'P{X = a} = 0 her reel a için geçerlidir',
      ],
      answer: 0,
      explain: 'f(x) bir olasılık değil <i>yoğunluktur</i>, dolayısıyla 1\'den büyük olabilir (ör. f(x) = 2x, 0 ≤ x ≤ 1 için f(1) = 2). Gereken şartlar f(x) ≥ 0 ve toplam alanın 1 olmasıdır (H8 s.60–62).',
    },
    {
      q: 'H8 s.56\'daki karma CDF örneğinde F(x) = x/2 (0 ≤ x &lt; 1), 2/3 (1 ≤ x &lt; 2), 11/12 (2 ≤ x &lt; 3), 1 (x ≥ 3) için P{X = 1} kaçtır?',
      options: ['1/6', '2/3', '0', '1/2'],
      answer: 0,
      explain: 'P{X = 1} = F(1) − lim<sub>n→∞</sub> F(1 − 1/n) = 2/3 − 1/2 = 1/6 (H8 s.58). Bu CDF x=1 noktasında sıçradığı için X saf sürekli değildir; 0 tuzağına düşme.',
    },
    {
      q: 'Aynı karma CDF örneğinde (H8 s.56–58) P{X &lt; 3} kaçtır?',
      options: ['11/12', '1', '1/12', '2/3'],
      answer: 0,
      explain: 'P{X &lt; 3} = lim<sub>n→∞</sub> F(3 − 1/n) = 11/12. F(3) = 1 değeri P{X ≤ 3}\'ü verir; x=3\'teki 1/12\'lik sıçrama hariç tutulur.',
    },
    {
      q: 'f(x) = C(4x − 2x<sup>2</sup>) (0 &lt; x &lt; 2) bir PDF ise C kaçtır? (H8 s.63–64)',
      options: ['3/8', '8/3', '3/4', '1/2'],
      answer: 0,
      explain: '∫<sub>0</sub><sup>2</sup> (4x − 2x<sup>2</sup>) dx = [2x<sup>2</sup> − 2x<sup>3</sup>/3]<sub>0</sub><sup>2</sup> = 8 − 16/3 = 8/3 ⇒ C = 1/(8/3) = 3/8.',
    },
    {
      q: 'Radyo tüpü örneğinde (H8 s.68–69) f(x) = 100/x<sup>2</sup> (x &gt; 100) iken bir tüpün ilk 150 saatte bozulma olasılığı P{X ≤ 150} kaçtır?',
      options: ['1/3', '2/3', '1/2', '100/150'],
      answer: 0,
      explain: '∫<sub>100</sub><sup>150</sup> 100x<sup>−2</sup> dx = [−100/x]<sub>100</sub><sup>150</sup> = −2/3 + 1 = 1/3. 2/3, tüpün 150 saatten uzun dayanma olasılığıdır.',
    },
    {
      q: 'X sürekli ve yoğunluğu f<sub>X</sub> ise Y = 2X rastgele değişkeninin yoğunluk fonksiyonu f<sub>Y</sub>(a) hangisidir? (H8 s.72–74)',
      options: ['(1/2) f<sub>X</sub>(a/2)', '2 f<sub>X</sub>(2a)', 'f<sub>X</sub>(a/2)', '2 f<sub>X</sub>(a/2)'],
      answer: 0,
      explain: 'F<sub>Y</sub>(a) = P{2X ≤ a} = F<sub>X</sub>(a/2). Zincir kuralıyla türev alınınca f<sub>Y</sub>(a) = (1/2)f<sub>X</sub>(a/2) çıkar.',
    },
    {
      q: 'f(x) = 2x (0 ≤ x ≤ 1) yoğunluğuna sahip X için E[X] ve Var(X) nedir? (H8 s.76, 93–94)',
      options: ['E[X] = 2/3, Var(X) = 1/18', 'E[X] = 1/2, Var(X) = 1/12', 'E[X] = 2/3, Var(X) = 1/2', 'E[X] = 1/3, Var(X) = 1/18'],
      answer: 0,
      explain: 'E[X] = ∫<sub>0</sub><sup>1</sup> 2x<sup>2</sup> dx = 2/3; E[X<sup>2</sup>] = ∫<sub>0</sub><sup>1</sup> 2x<sup>3</sup> dx = 1/2; Var(X) = 1/2 − (2/3)<sup>2</sup> = 1/18. 1/2 değeri Var(X) değil E[X<sup>2</sup>]\'dir.',
    },
    {
      q: 'f(x) = c(1 − x<sup>2</sup>) (−1 &lt; x &lt; 1) için c değeri ve F(0) nedir? (H10 s.78–79)',
      options: ['c = 3/4, F(0) = 1/2', 'c = 3/2, F(0) = 0', 'c = 3/4, F(0) = 0', 'c = 4/3, F(0) = 1/2'],
      answer: 0,
      explain: '∫<sub>−1</sub><sup>1</sup> (1 − x<sup>2</sup>) dx = 4/3 ⇒ c = 3/4. Yoğunluk 0 etrafında simetrik olduğundan F(0) = (3/4)(0 − 0 + 2/3) = 1/2 (alt sınır −1 unutulursa 0 çıkar!).',
    },
    {
      q: 'H10 s.80–82 örneğinde f(x) = x<sup>2</sup>/3 (−1 &lt; x &lt; 2) için E[X] = 5/4 ve Var(X) = 51/80 bulunmuştur. Var(4X + 3) kaçtır?',
      options: ['51/5', '51/20', '51/5 + 3', '51/80'],
      answer: 0,
      explain: 'Var(aX + b) = a<sup>2</sup>Var(X) ⇒ Var(4X + 3) = 16·(51/80) = 51/5. +3 sabiti varyansı değiştirmez; 4 ile değil 4<sup>2</sup> = 16 ile çarpılır.',
    },
    {
      q: 'Randevuya s dk erken varma maliyeti cs, s dk geç varma maliyeti ks ise beklenen maliyeti en küçükleyen çıkış süresi t<sup>*</sup> hangi koşulu sağlar? (H8 s.88–90)',
      options: ['F(t<sup>*</sup>) = k / (k + c)', 'F(t<sup>*</sup>) = c / (k + c)', 'f(t<sup>*</sup>) = k / (k + c)', 'F(t<sup>*</sup>) = 1/2'],
      answer: 0,
      explain: 'E[C<sub>t</sub>(X)]\'nin t\'ye göre türevi (k + c)F(t) − k = 0 ⇒ F(t<sup>*</sup>) = k/(k + c). Geç kalma cezası k büyüdükçe daha erken (daha büyük F(t<sup>*</sup>)) çıkılır.',
    },
    {
      q: 'Aşağıdakilerden hangileri her CDF F(x) için her zaman doğrudur? (H8 s.54–55)',
      options: [
        'F azalmayandır (a &lt; b ⇒ F(a) ≤ F(b))',
        'lim<sub>b→∞</sub> F(b) = 1 ve lim<sub>b→−∞</sub> F(b) = 0',
        'F sağdan süreklidir (right continuous)',
        'F her noktada türevlenebilirdir',
      ],
      answer: [0, 1, 2],
      explain: 'CDF\'nin 4 temel özelliği H8 s.54\'te verilir: azalmayan, limitler 0 ve 1, sağdan sürekli. Kesikli/karma RV\'lerde F sıçrama yapar, her noktada türevlenebilir değildir.',
    },
  ];

  /* ===================================================================== 5.2 */
  PT.content.summaries['5.2'] = `
<h2>5.2 Uniform (düzenli) rastgele değişken</h2>
<p class="note">Ders notu: H8 s.96–106; H10 s.1, 83–84 (tekrar: H9 s.39–49).</p>

<h3>Tanım, PDF, CDF, E[X] ve Var(X) (H8 s.96–101)</h3>
<p>X, (α, β) aralığı üzerinde <b>uniform (düzenli) dağılımlı</b> ise — gösterim X ~ Uniform(α, β) — aralıktaki her nokta yakınında eşit yoğunluğa sahiptir; herhangi bir alt aralığa düşme olasılığı o alt aralığın <b>uzunluğuyla orantılıdır</b>:</p>
<div class="model">PDF (Eq. 3.2):    f(x) = 1 / (β − α),   α &lt; x &lt; β   (aksi halde 0)
                  Özel durum Uniform(0, 1) (Eq. 3.1): f(x) = 1,  0 &lt; x &lt; 1

CDF:              F(a) = 0                  (a ≤ α)
                       = (a − α) / (β − α)  (α &lt; a &lt; β)
                       = 1                  (a ≥ β)

Aralık olasılığı: P{c &lt; X &lt; d} = (d − c) / (β − α)    (α ≤ c &lt; d ≤ β)

Beklenen değer:   E[X]   = (α + β) / 2                (aralığın orta noktası)
İkinci moment:    E[X<sup>2</sup>] = (α<sup>2</sup> + αβ + β<sup>2</sup>) / 3
Varyans:          Var(X) = (β − α)<sup>2</sup> / 12              (uzunluğun karesi / 12)</div>

<h3>Notlardaki çözümlü örnekler</h3>
<p><b>1) Uniform(0, 10) olasılıkları (H8 s.102–103):</b></p>
<div class="model">(a) P{X &lt; 3} = ∫<sub>0</sub><sup>3</sup> (1/10) dx = <b>3/10</b>
(b) P{X &gt; 6} = ∫<sub>6</sub><sup>10</sup> (1/10) dx = <b>4/10 = 2/5</b>
(c) P{3 &lt; X &lt; 8} = ∫<sub>3</sub><sup>8</sup> (1/10) dx = <b>5/10 = 1/2</b></div>

<p><b>2) 15 dakikada bir gelen otobüsler (H8 s.104–106):</b> Otobüsler 7:00, 7:15, 7:30, 7:45… saatlerinde geliyor. Yolcu 7:00–7:30 arasında uniform bir anda (X ~ Uniform(0, 30), 7'den sonraki dakika) durağa varıyor.</p>
<div class="model">(a) 5 dk'dan az bekleme: yolcu (7:10–7:15) veya (7:25–7:30) arası gelmeli:
    P{10 &lt; X &lt; 15} + P{25 &lt; X &lt; 30} = 5/30 + 5/30 = <b>1/3</b>
(b) 10 dk'dan fazla bekleme: yolcu (7:00–7:05) veya (7:15–7:20) arası gelmeli:
    P{0 &lt; X &lt; 5} + P{15 &lt; X &lt; 20} = 5/30 + 5/30 = <b>1/3</b></div>

<p><b>3) Ortalama ve varyanstan (a, b) bulma (H10 s.1):</b> W ~ Uniform(a, b) için E[W] = 1 ve Var(W) = 3. P{W &lt; 0}?</p>
<div class="model">(a + b)/2 = 1 ⇒ a + b = 2
(b − a)<sup>2</sup>/12 = 3 ⇒ (b − a)<sup>2</sup> = 36 ⇒ b − a = 6   (b &gt; a olduğundan pozitif kök)
Çözüm: <b>a = −2, b = 4</b>  ⇒  P{W &lt; 0} = ∫<sub>−2</sub><sup>0</sup> (1/6) dw = 2/6 = <b>1/3</b></div>

<p><b>4) Otobüs durağı — koşullu olasılık (H10 s.83–84, Exercise 3):</b> 10:00'da durağa geldin; otobüs 10:00–10:30 arası uniform geliyor: X ~ Uniform(0, 30).</p>
<div class="model">(a) 10 dk'dan fazla bekleme: P{X &gt; 10} = 1 − F(10) = 1 − 10/30 = <b>2/3</b>
(b) 10:15'te hâlâ gelmediyse (X &gt; 15) en az 10 dk <i>daha</i> bekleme (X &gt; 25):
    P{X &gt; 25 | X &gt; 15} = P{X &gt; 25} / P{X &gt; 15} = (5/30) / (15/30) = <b>1/3</b></div>
<p><i>(notlarda yok) Karşılaştırma:</i> Başlangıçta "10 dk'dan fazla bekleme" 2/3 iken, 15 dk bekledikten sonra "en az 10 dk daha bekleme" 1/3'e düştü — yani <b>Uniform dağılım hafızasız DEĞİLDİR!</b> Kalan süre artık Uniform(0, 15) gibi davranır.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>Varyans paydası 12'dir:</b> Var(X) = (β − α)<sup>2</sup>/12; bunu (β − α)/12 ya da (β − α)<sup>2</sup>/4 ile karıştırma.</li>
<li><b>Koşullu olasılıkta kısaltma:</b> P{X &gt; 25 | X &gt; 15} = P{X &gt; 25}/P{X &gt; 15} = 5/15 = 1/3; Uniform hafızasız değildir, P{X &gt; 10} = 2/3 ile eşit değildir!</li>
<li><b>Aralık dışına taşma:</b> X ~ U(α, β) için [c, d] aralığı (α, β) dışına taşıyorsa kesişimi al: P{c &lt; X &lt; d} = [min(d,β) − max(c,α)] / (β − α).</li>
<li><b>E ve Var'dan a, b bulurken:</b> (b − a)<sup>2</sup> = 12·Var(X) ⇒ b − a = √(12·Var(X)) (pozitif kök); sonra a = E − (b−a)/2, b = E + (b−a)/2.</li>
</ul></div>
`;

  PT.content.concepts['5.2'] = [
    {
      q: 'X ~ Uniform(α, β) rastgele değişkeninin beklenen değeri ve varyansı nedir? (H8 s.99–101)',
      options: [
        'E[X] = (α + β)/2,  Var(X) = (β − α)<sup>2</sup>/12',
        'E[X] = (β − α)/2,  Var(X) = (β − α)<sup>2</sup>/12',
        'E[X] = (α + β)/2,  Var(X) = (β − α)/12',
        'E[X] = (α + β)/2,  Var(X) = (α + β)<sup>2</sup>/12',
      ],
      answer: 0,
      explain: 'E[X] aralığın orta noktası (α+β)/2, Var(X) ise uzunluğun karesi bölü 12: (β−α)<sup>2</sup>/12 (H8 s.100–101).',
    },
    {
      q: 'W ~ Uniform(a, b) için E[W] = 1 ve Var(W) = 3 veriliyor. (a, b) aralığı ve P{W &lt; 0} nedir? (H10 s.1)',
      options: [
        '(−2, 4) ve P{W &lt; 0} = 1/3',
        '(−1, 3) ve P{W &lt; 0} = 1/4',
        '(−5, 7) ve P{W &lt; 0} = 5/12',
        '(0, 2) ve P{W &lt; 0} = 0',
      ],
      answer: 0,
      explain: 'a+b = 2 ve (b−a)<sup>2</sup> = 36 ⇒ b−a = 6 ⇒ a = −2, b = 4. P{W &lt; 0} = (0 − (−2))/6 = 2/6 = 1/3.',
    },
    {
      q: 'Otobüsler 7:00, 7:15, 7:30… saatlerinde 15 dk arayla geliyor; yolcu 7:00–7:30 arası uniform bir anda varıyor. 5 dk\'dan az bekleme olasılığı nedir? (H8 s.104–105)',
      options: ['1/3', '1/6', '1/2', '5/15 değil, 5/30'],
      answer: 0,
      explain: 'Yolcu (7:10–7:15) veya (7:25–7:30) arasında gelirse 5 dk\'dan az bekler: (5 + 5)/30 = 10/30 = 1/3. Tek aralığı sayarsan 5/30 = 1/6 çıkar (yanlış).',
    },
    {
      q: 'Otobüs 10:00–10:30 arasında uniform geliyor (X ~ U(0, 30)). Saat 10:15\'te otobüs hâlâ gelmediyse en az 10 dk <i>daha</i> bekleme olasılığı P{X &gt; 25 | X &gt; 15} kaçtır? (H10 s.83–84)',
      options: ['1/3', '2/3', '1/6', '1/2'],
      answer: 0,
      explain: 'P{X &gt; 25 | X &gt; 15} = P{X &gt; 25}/P{X &gt; 15} = (5/30)/(15/30) = 1/3. 2/3, P{X &gt; 10} değeridir — Uniform hafızasız değildir!',
    },
    {
      q: 'X ~ Uniform(0, 10) için P{3 &lt; X &lt; 8} ve P{X = 5} sırasıyla kaçtır? (H8 s.102–103)',
      options: ['1/2 ve 0', '1/2 ve 1/10', '3/5 ve 0', '4/10 ve 1/10'],
      answer: 0,
      explain: 'P{3 &lt; X &lt; 8} = (8 − 3)/10 = 1/2. X sürekli olduğundan P{X = 5} = 0 (1/10 değeri PDF yüksekliğidir, tek nokta olasılığı değil).',
    },
    {
      q: 'X ~ Uniform(2, 6) için F(8) ve F(1) sırasıyla kaçtır?',
      options: ['1 ve 0', '3/2 ve −1/4', '1 ve 1/4', '0 ve 1'],
      answer: 0,
      explain: 'CDF tanımı gereği a ≥ β için F(a) = 1, a ≤ α için F(a) = 0\'dır (H8 s.97). (a−α)/(β−α) formülü yalnız α &lt; a &lt; β için kullanılır.',
    },
    {
      q: 'X ~ Uniform(0, 1) ise Y = a + (b − a)X (b &gt; a) hangi dağılıma sahiptir? (notlarda yok; doğrusal dönüşüm)',
      options: ['Uniform(a, b)', 'Uniform(0, b − a)', 'Uniform(a, b − a)', 'Normal(a, (b − a)<sup>2</sup>)'],
      answer: 0,
      explain: 'F<sub>Y</sub>(y) = P{X ≤ (y − a)/(b − a)} = (y − a)/(b − a) (a &lt; y &lt; b) ⇒ Y ~ Uniform(a, b).',
    },
    {
      q: 'X ~ Uniform(0, 1) için E[X<sup>2</sup>] kaçtır? (H8 s.101)',
      options: ['1/3', '1/4', '1/12', '1/2'],
      answer: 0,
      explain: 'E[X<sup>2</sup>] = (α<sup>2</sup> + αβ + β<sup>2</sup>)/3 = (0 + 0 + 1)/3 = 1/3. (Kontrol: Var(X) = 1/3 − (1/2)<sup>2</sup> = 1/12.)',
    },
    {
      q: 'X ~ Uniform(−3, 5) için P{|X| &lt; 2} kaçtır? (notlarda yok)',
      options: ['1/2', '1/4', '5/8', '3/8'],
      answer: 0,
      explain: '|X| &lt; 2 ⇔ −2 &lt; X &lt; 2; bu aralık (−3, 5) içinde kalır. Uzunluk = 4, toplam uzunluk = 8 ⇒ P = 4/8 = 1/2.',
    },
    {
      q: 'X ~ Uniform(0, 1) için P{X &lt; 0.4 | X &lt; 0.8} kaçtır?',
      options: ['1/2', '0.4', '0.32', '2/5'],
      answer: 0,
      explain: 'P{X &lt; 0.4 ∩ X &lt; 0.8} / P{X &lt; 0.8} = 0.4 / 0.8 = 1/2. Uniform bir alt aralığa koşullanınca o alt aralıkta yine Uniform olur.',
    },
  ];

  /* ===================================================================== 5.3 */
  PT.content.summaries['5.3'] = `
<h2>5.3 Normal rastgele değişken (standardizasyon, Z tablosu, ters kullanım)</h2>
<p class="note">Ders notu: H9 s.50–85; H10 s.41–42, 55 (tekrar: H10 s.4–40). Z tablosu = Ross Table 5.1 (H9 s.61).</p>

<h3>Tanım, doğrusal dönüşüm ve standardizasyon (H9 s.50–60)</h3>
<p>DeMoivre (1733) tarafından binom yaklaşımı için tanıtılmış, Laplace tarafından genişletilmiştir (Central Limit Theorem, H9 s.52). X ~ N(μ, σ<sup>2</sup>) (parametreler: ortalama μ ve varyans σ<sup>2</sup>) için PDF:</p>
<div class="model">f(x) = [ 1 / (√(2π)·σ) ] · exp( −(x − μ)<sup>2</sup> / (2σ<sup>2</sup>) ),     −∞ &lt; x &lt; ∞

Doğrusal dönüşüm (H9 s.53):
  X ~ N(μ, σ<sup>2</sup>)  ⇒  Y = aX + b ~ N(aμ + b, a<sup>2</sup>σ<sup>2</sup>)   (a ≠ 0)

Standardizasyon (H9 s.54):
  Z = (X − μ) / σ  ~  N(0, 1)        (standard / unit normal RV; E[Z] = 0, Var(Z) = 1)
  Ters dönüşüm:  X = μ + σ·Z         ⇒  E[X] = μ,  Var(X) = σ<sup>2</sup>

Standart normal CDF — Φ(x) (H9 s.58–60):
  Φ(x) = P{Z ≤ x} = (1/√(2π)) ∫<sub>−∞</sub><sup>x</sup> e<sup>−y²/2</sup> dy     (Table 5.1: x ≥ 0 için)
  Simetri (Eq. 4.1):  Φ(−x) = 1 − Φ(x)   ⇔   P{Z ≤ −x} = P{Z &gt; x}
  Genel Normal CDF:   F<sub>X</sub>(a) = P{X ≤ a} = Φ( (a − μ) / σ )
  Aralık:             P{a &lt; X &lt; b} = Φ((b − μ)/σ) − Φ((a − μ)/σ)</div>

<h3>Notlardaki çözümlü örnekler (ileri kullanım)</h3>
<p><b>1) X ~ N(300, 50<sup>2</sup>), P{X &gt; 362} (H9 s.63–65):</b></p>
<div class="model">z = (362 − 300) / 50 = 62 / 50 = 1.24
P{X &gt; 362} = P{Z &gt; 1.24} = 1 − Φ(1.24) = 1 − 0.8925 = <b>0.1075</b></div>

<p><b>2) X ~ N(μ = 3, σ<sup>2</sup> = 9) — dikkat σ = 3! (H9 s.71–77):</b></p>
<div class="model">(a) P{2 &lt; X &lt; 5} = P{−1/3 &lt; Z &lt; 2/3} = Φ(2/3) − [1 − Φ(1/3)]
    Table 5.1: Φ(0.67) + Φ(0.33) − 1 = 0.7486 + 0.6293 − 1 = <b>0.3779</b>
(b) P{X &gt; 0} = P{Z &gt; −1} = 1 − Φ(−1) = Φ(1) ≈ <b>0.8413</b>
(c) P{|X − 3| &gt; 6} = P{X &gt; 9} + P{X &lt; −3} = P{Z &gt; 2} + P{Z &lt; −2}
    = 2[1 − Φ(2)] = 2(1 − 0.9772) = <b>0.0456</b></div>

<p><b>3) Çan eğrisiyle notlandırma — grading "on the curve" (H9 s.78–79):</b></p>
<div class="model">A (X &gt; μ+σ):          1 − Φ(1) ≈ 0.1587 (~%16)
B (μ &lt; X &lt; μ+σ):      Φ(1) − Φ(0) ≈ 0.3413 (~%34)
C (μ−σ &lt; X &lt; μ):      Φ(0) − Φ(−1) ≈ 0.3413 (~%34)
D (μ−2σ &lt; X &lt; μ−σ):   Φ(2) − Φ(1) ≈ 0.1359 (~%14)
F (X &lt; μ−2σ):         Φ(−2) ≈ 0.0228 (~%2)</div>

<p><b>4) Babalık davası / gebelik süresi (H9 s.80–81):</b> X ~ N(μ = 270, σ<sup>2</sup> = 100) ⇒ σ = 10 gün.</p>
<div class="model">P{X &gt; 290 veya X &lt; 240} = P{Z &gt; 2} + P{Z &lt; −3}
  = (1 − Φ(2)) + (1 − Φ(3)) = (1 − 0.9772) + (1 − 0.9987) = 0.0228 + 0.0013 = <b>0.0241</b></div>

<p><b>5) İkili mesaj iletimi ve kanal gürültüsü (H9 s.82–83):</b> Mesaj 1 için +2, mesaj 0 için −2 gönderiliyor; R = x + N, N ~ N(0, 1). Eşik: R ≥ 0.5 ⇒ 1, R &lt; 0.5 ⇒ 0.</p>
<div class="model">P{hata | mesaj 1} = P{2 + N &lt; 0.5} = P{N &lt; −1.5} = 1 − Φ(1.5) = 1 − 0.9332 = <b>0.0668</b>
P{hata | mesaj 0} = P{−2 + N ≥ 0.5} = P{N ≥ 2.5} = 1 − Φ(2.5) = 1 − 0.9938 = <b>0.0062</b></div>

<h3>Ters kullanım — Normal Curve in Reverse (H9 s.66–70, 84–85; H10 s.41, 55)</h3>
<p>Olasılık (alan) verilip <b>x</b> istendiğinde: (1) sol alanı bul, (2) Table 5.1'in <i>içinden</i> en yakın olasılığa karşılık gelen z'yi oku (alan &lt; 0.5 ise 1 − alan'ı ara ve z'ye eksi koy), (3) <b>x = μ + z·σ</b>.</p>
<div class="model">• N(40, 6<sup>2</sup>) (H9 s.66–70):
  (a) Solda %45 alan: P{Z &lt; z} = 0.45 ⇒ Φ(|z|) = 0.55 ⇒ Table 5.1: Φ(0.13) = 0.5517 ⇒ z = −0.13
      x = 40 + 6(−0.13) = <b>39.22</b>
  (b) Sağda %14 alan ⇒ solda 0.86: Table 5.1: Φ(1.08) = 0.8599 ⇒ z = 1.08
      x = 40 + 6(1.08) = <b>46.48</b>

• Value at Risk — VAR (H9 s.84–85): Kazanç X ~ N(μ, σ<sup>2</sup>), kayıp −X ~ N(−μ, σ<sup>2</sup>).
  P{−X &gt; v} = 0.01 ⇒ 1 − Φ((v + μ)/σ) = 0.01 ⇒ Φ((v + μ)/σ) = 0.99 ⇒ (v + μ)/σ = 2.33
  <b>VAR = v = 2.33σ − μ</b>   (en küçük VAR = en büyük μ − 2.33σ)

• Kalite toleransı (H10 s.41): μ = 1.50, σ = 0.2; 1.50 ± d aralığı %95'i kapsasın:
  P{−1.96 &lt; Z &lt; 1.96} = 0.95 ⇒ d/0.2 = 1.96 ⇒ <b>d = 0.392</b>

• Somon uzunluğu (H10 s.55): μ = 70 cm, σ = 5 cm; [70 − c, 70 + c] %95'i kapsasın:
  P{Z ≤ c/5} = 0.975 ⇒ c/5 = 1.96 ⇒ <b>c = 9.8 cm</b></div>

<p><b>Avukatın işe gidiş süresi (H10 s.42; çözüm notlarda yok):</b> Süre ~ N(24, 3.8<sup>2</sup>) dk. Uzun yolculuk (≥ 30 dk): z = (30 − 24)/3.8 ≈ 1.58 ⇒ p = 1 − Φ(1.58) = 1 − 0.9429 = <b>0.0571</b>. <i>(notlarda yok)</i> (a) Sonraki 3 seferin 2'si uzun: Bin(3, p) ⇒ C(3,2)p<sup>2</sup>(1−p) ≈ <b>0.0092</b>; (b) 3. uzun yolculuk 20. seferde: NegBin ⇒ C(19,2)p<sup>3</sup>(1−p)<sup>17</sup> ≈ <b>0.0117</b>; (c) 200 seferde en az 1 uzun (Poisson λ = 200p ≈ 11.42): 1 − e<sup>−11.42</sup> ≈ <b>0.99999</b>.</p>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>σ yerine σ<sup>2</sup> ile bölme!</b> N(3, 9) dendiğinde 9 <i>varyanstır</i> (σ<sup>2</sup> = 9 ⇒ <b>σ = 3</b>). H9 s.71 ve H9 s.80 (σ<sup>2</sup> = 100 ⇒ σ = 10) bunun klasik sınav tuzağıdır!</li>
<li><b>Sağ kuyrukta 1 − unutma:</b> Table 5.1 daima <i>sol</i> alanı Φ(z) = P{Z ≤ z} verir. P{X &gt; a} = 1 − Φ((a − μ)/σ).</li>
<li><b>Negatif z'de simetri:</b> Φ(−z) = 1 − Φ(z). Örn. P{Z &gt; −1} = 1 − Φ(−1) = Φ(1) = 0.8413 (1 − 0.8413 değil!).</li>
<li><b>İki yanlı %95 için z = 1.96:</b> Ortada %95 varsa her kuyrukta %2.5 kalır ⇒ sol alan <b>0.975</b> ⇒ z = 1.96 (0.95 ⇒ 1.645 değil!).</li>
<li><b>Ters kullanımda sağ alan verilmişse:</b> Önce 1 − (sağ alan) ile sol alana çevir (H9 s.69: sağ 0.14 ⇒ sol 0.86 ⇒ z = +1.08).</li>
</ul></div>
`;

  PT.content.concepts['5.3'] = [
    {
      q: 'X ~ N(μ = 3, σ<sup>2</sup> = 9) için z-skoru hesaplarken paydaya ne yazılır? (H9 s.71–72)',
      options: ['σ = 3', 'σ<sup>2</sup> = 9', '√3', '9<sup>2</sup> = 81'],
      answer: 0,
      explain: 'Normal dağılımın ikinci parametresi σ<sup>2</sup> = 9 (varyans) olarak verilir; standardizasyon Z = (X − μ)/σ = (X − 3)/3 şeklinde σ = √9 = 3 ile yapılır.',
    },
    {
      q: 'X ~ N(μ, σ<sup>2</sup>) ise Y = aX + b (a ≠ 0) hangi dağılıma uyar? (H9 s.53)',
      options: [
        'N(aμ + b, a<sup>2</sup>σ<sup>2</sup>)',
        'N(aμ + b, aσ<sup>2</sup>)',
        'N(aμ + b, a<sup>2</sup>σ<sup>2</sup> + b)',
        'N(aμ, a<sup>2</sup>σ<sup>2</sup>)',
      ],
      answer: 0,
      explain: 'Normal RV\'nin doğrusal dönüşümü yine normaldir; ortalama aμ + b, varyans ise a<sup>2</sup>σ<sup>2</sup> olur (+b varyansı değiştirmez).',
    },
    {
      q: 'X ~ N(300, 50<sup>2</sup>) için P{X &gt; 362} kaçtır? (Φ(1.24) = 0.8925; H9 s.63–64)',
      options: ['0.1075', '0.8925', '0.1240', '0.3925'],
      answer: 0,
      explain: 'z = (362 − 300)/50 = 1.24; sağ kuyruk P{Z &gt; 1.24} = 1 − Φ(1.24) = 1 − 0.8925 = 0.1075.',
    },
    {
      q: 'X ~ N(3, σ<sup>2</sup> = 9) için P{X &gt; 0} kaçtır? (Φ(1) = 0.8413; H9 s.74)',
      options: ['0.8413', '0.1587', '0.6293', '0.5000'],
      answer: 0,
      explain: 'P{X &gt; 0} = P{Z &gt; (0 − 3)/3} = P{Z &gt; −1} = 1 − Φ(−1) = Φ(1) = 0.8413. 0.1587 ise P{X &lt; 0}\'dır.',
    },
    {
      q: 'X ~ N(3, σ<sup>2</sup> = 9) için P{|X − 3| &gt; 6} kaçtır? (Φ(2) = 0.9772; H9 s.76)',
      options: ['0.0456', '0.0228', '0.9544', '0.9772'],
      answer: 0,
      explain: '|X − 3| &gt; 6 ⇔ |Z| &gt; 2 ⇒ P{Z &gt; 2} + P{Z &lt; −2} = 2[1 − Φ(2)] = 2(0.0228) = 0.0456. 0.0228 yalnızca tek kuyruktur.',
    },
    {
      q: 'Ters kullanım (H9 s.66–69): X ~ N(40, 6<sup>2</sup>) için sağında %14 alan bırakan x değeri kaçtır? (Φ(1.08) = 0.8599)',
      options: ['46.48', '33.52', '40.86', '48.40'],
      answer: 0,
      explain: 'Sağda 0.14 ⇒ solda 0.86 ⇒ z = +1.08 ⇒ x = 40 + 6(1.08) = 46.48. 33.52, z işaretini yanlışlıkla eksi (−1.08) alınca çıkar.',
    },
    {
      q: 'Ters kullanım (H9 s.67): X ~ N(40, 6<sup>2</sup>) için solunda %45 alan bırakan x değeri kaçtır? (Φ(0.13) = 0.5517)',
      options: ['39.22', '40.78', '36.70', '39.87'],
      answer: 0,
      explain: 'Sol alan 0.45 &lt; 0.5 olduğundan z negatiftir: Φ(|z|) = 1 − 0.45 = 0.55 ⇒ |z| ≈ 0.13 ⇒ z = −0.13 ⇒ x = 40 + 6(−0.13) = 39.22.',
    },
    {
      q: 'Babalık davası örneğinde (H9 s.80–81) X ~ N(270, σ<sup>2</sup> = 100) iken P{X &gt; 290 veya X &lt; 240} kaçtır? (Φ(2) = 0.9772, Φ(3) = 0.9987)',
      options: ['0.0241', '0.0456', '0.0026', '0.9759'],
      answer: 0,
      explain: 'σ = 10; P{Z &gt; 2} + P{Z &lt; −3} = (1 − 0.9772) + (1 − 0.9987) = 0.0228 + 0.0013 = 0.0241.',
    },
    {
      q: 'Ölçümler N(1.50, 0.2<sup>2</sup>) dağılımlı; 1.50 ± d tolerans aralığının ölçümlerin %95\'ini kapsaması için d kaç olmalıdır? (H10 s.41)',
      options: ['0.392', '0.329', '0.196', '0.0784'],
      answer: 0,
      explain: 'Ortada %95 ⇒ iki kuyruk toplam %5 ⇒ her kuyruk %2.5 ⇒ Φ(1.96) = 0.975 ⇒ d = 1.96 × 0.2 = 0.392. 0.329 değeri z = 1.645 (yanlışlıkla tek kuyruk) kullanınca çıkar.',
    },
    {
      q: 'Value at Risk (VAR · H9 s.84–85): Kazanç X ~ N(μ, σ<sup>2</sup>) ise kaybın v\'yi aşma olasılığı %1 olacak şekilde v = VAR formülü hangisidir? (Φ(2.33) = 0.99)',
      options: ['v = 2.33σ − μ', 'v = μ + 2.33σ', 'v = μ − 2.33σ', 'v = 2.33σ<sup>2</sup> − μ'],
      answer: 0,
      explain: 'Kayıp −X ~ N(−μ, σ<sup>2</sup>). P{−X &gt; v} = 1 − Φ((v + μ)/σ) = 0.01 ⇒ (v + μ)/σ = 2.33 ⇒ v = 2.33σ − μ.',
    },
    {
      q: 'Standart normal dağılım için aşağıdakilerden hangileri doğrudur? (H9 s.58–60)',
      options: [
        'Φ(−z) = 1 − Φ(z)',
        'P{Z &gt; −z} = Φ(z)',
        'P{−z &lt; Z &lt; z} = 2Φ(z) − 1   (z &gt; 0)',
        'Φ(0) = 0',
      ],
      answer: [0, 1, 2],
      explain: 'Simetri gereği Φ(−z) = 1 − Φ(z), P{Z &gt; −z} = Φ(z) ve P{|Z| &lt; z} = Φ(z) − (1 − Φ(z)) = 2Φ(z) − 1. Φ(0) = 0.5\'tir, 0 değil!',
    },
  ];

  /* ===================================================================== 5.4 */
  PT.content.summaries['5.4'] = `
<h2>5.4 Binomun normal yaklaşımı (DeMoivre–Laplace ve süreklilik düzeltmesi)</h2>
<p class="note">Ders notu: H10 s.43–59, 76, 85–87.</p>

<h3>DeMoivre–Laplace Limit Teoremi (H10 s.43–46)</h3>
<p>S<sub>n</sub> ~ Binomial(n, p) (n bağımsız deneme, başarı olasılığı p) olsun. Ortalaması μ = np, varyansı σ<sup>2</sup> = np(1 − p) olduğundan standardize edilmiş hali n → ∞ iken standart normale yakınsar:</p>
<div class="model">P{ a ≤ (S<sub>n</sub> − np) / √(np(1 − p)) ≤ b }  →  Φ(b) − Φ(a)     (n → ∞)

Ne zaman iyidir? (H10 s.45):
  • Normal yaklaşım:   np(1 − p) ≥ 10   (n büyük, p orta; Figure 5.6)
  • Poisson yaklaşımı: n büyük, p küçük (λ = np sabit/küçük)</div>

<h3>Süreklilik düzeltmesi (Continuity correction · H10 s.48)</h3>
<p>Binom <i>tam sayı</i> değerler alan kesikli bir değişkendir, Normal ise süreklidir. Her tam sayı i, sürekli eksende <b>(i − 0.5, i + 0.5)</b> genişliğinde bir çubuk kaplar. Bu nedenle normal yaklaşıma geçmeden önce sınırları <b>±0.5</b> kaydırırız:</p>
<div class="model">P{X = i}       ≈ P{i − 0.5 &lt; Y &lt; i + 0.5}
P{a ≤ X ≤ b}   ≈ P{a − 0.5 &lt; Y &lt; b + 0.5}
P{X ≤ k}       ≈ P{Y &lt; k + 0.5}          P{X &lt; k} = P{X ≤ k − 1} ≈ P{Y &lt; k − 0.5}
P{X ≥ k}       ≈ P{Y &gt; k − 0.5}          P{X &gt; k} = P{X ≥ k + 1} ≈ P{Y &gt; k + 0.5}
  (burada Y ~ N(np, np(1 − p)))</div>
<p>Pratik kural: Olay <i>k</i> tam sayısını <b>içeriyorsa</b> aralığı k'yı içine alacak biçimde 0.5 dışa genişlet; <b>içermiyorsa</b> k'yı dışarıda bırakacak biçimde 0.5 içe daralt.</p>

<h3>Notlardaki çözümlü örnekler</h3>
<p><b>1) 40 adil para atışı — P{X = 20} (H10 s.47–49):</b> X ~ Bin(40, 1/2), μ = 20, σ = √10 ≈ 3.1623.</p>
<div class="model">P{X = 20} ≈ P{19.5 &lt; Y &lt; 20.5} = P{−0.5/√10 &lt; Z &lt; 0.5/√10}
          ≈ P{−0.16 &lt; Z &lt; 0.16} = Φ(0.16) − Φ(−0.16) = 2(0.5636) − 1 = <b>0.1272</b>
Tam Binom sonucu: C(40, 20)·(1/2)<sup>40</sup> ≈ <b>0.1254</b></div>

<p><b>2) Üniversite kontenjanı (H10 s.50–51):</b> 450 öğrenci kabul ediliyor, her biri p = 0.3 olasılıkla kaydoluyor. 150'den fazla öğrencinin kaydolma olasılığı P{X &gt; 150}?</p>
<div class="model">μ = 450(0.3) = 135,   σ = √(450·0.3·0.7) = √94.5 ≈ 9.7211
P{X &gt; 150} = P{X ≥ 151} ≈ P{Y ≥ 150.5} = P{Z ≥ (150.5 − 135)/9.7211}
           ≈ P{Z ≥ 1.59} = 1 − Φ(1.59) = 1 − 0.9441 = <b>0.0559</b> (%6'dan az)</div>

<p><b>3) Kolesterol diyeti testi (H10 s.52–53):</b> 100 kişi; diyetin etkisi yoksa p = 1/2. En az %65'inde (X ≥ 65) düşüş olursa diyet onaylanıyor:</p>
<div class="model">μ = 50,  σ = √(100·0.5·0.5) = 5
P{X ≥ 65} ≈ P{Y ≥ 64.5} = P{Z ≥ (64.5 − 50)/5} = P{Z ≥ 2.9} = 1 − Φ(2.9) = <b>0.0019</b></div>

<p><b>4) New York sigara yasağı anketi (H10 s.54, 58–59):</b> Nüfusun %52'si yasağı destekliyor (büyük N ⇒ hipergeometrik ≈ Bin(n, 0.52)). P{S<sub>n</sub> &gt; 0.5n}?</p>
<div class="model">σ = √(n·0.52·0.48) ≈ 0.5√n  ⇒  (0.5n − 0.52n) / (0.5√n) = −0.04√n
P{S<sub>n</sub> &gt; 0.5n} ≈ Φ(0.04√n):
  (a) n = 11:   Φ(0.1328) ≈ <b>0.5528</b>
  (b) n = 101:  Φ(0.4020) ≈ <b>0.6562</b>
  (c) n = 1001: Φ(1.2665) ≈ <b>0.8973</b>
Bu olasılık &gt; 0.95 olsun ⇒ 0.04√n &gt; 1.645 ⇒ n ≥ 1691.27 ⇒ en az <b>n = 1692</b></div>

<p><b>5) Somon yakalama — Normal + Binom + Normal yaklaşım (H10 s.56–57):</b> Uzunluk ~ N(70, 5<sup>2</sup>). p = P{65 ≤ X ≤ 78} = Φ(1.6) − Φ(−1) = 0.7865. 10 somondan Y ~ Bin(10, 0.7865):</p>
<div class="model">• Poisson yaklaşımı (s.56): P{Y = 3} ≈ e<sup>−7.865</sup>·7.865<sup>3</sup>/3! ≈ <b>0.0311</b>
• Normal yaklaşım (s.57): μ = 7.865, σ = √(10·0.7865·0.2135) ≈ 1.296
  P{Y &gt; 3} ≈ P{Y ≥ 3.5} = P{Z &gt; (3.5 − 7.865)/1.296} = P{Z &gt; −3.37} = <b>0.9996</b>
  <span class="muted">(Not: burada np(1−p) = 1.68 &lt; 10 olup normal yaklaşım kaba bir tahmindir; ayrıca P{Y &gt; 3} = P{Y ≥ 4} için süreklilik düzeltmesi 3.5 ile yapılmıştır.)</span></div>

<p><b>6) 1000 adil zar atışı — Bin(1000, 1/6) ve koşullu Bin(800, 1/5) (H10 s.85–87, Exercise 4):</b></p>
<div class="model">(a) 6 sayısının 150 ile 200 (dahil) arasında gelmesi: Y ~ Bin(1000, 1/6)
    μ = 1000/6 ≈ 166.67,   σ = √(1000·(1/6)·(5/6)) = √(5000/36) ≈ 11.7851
    P{150 ≤ Y ≤ 200} ≈ P{149.5 &lt; X &lt; 200.5}
      = P{−1.46 &lt; Z &lt; 2.87} = Φ(2.87) + Φ(1.46) − 1 = 0.9979 + 0.9279 − 1 = <b>0.9258</b>

(b) 6 tam 200 kez geldiyse, kalan <b>800</b> atışın her biri {1,2,3,4,5}'ten eşit olasılıkla:
    Y<sub>5</sub> ~ Bin(800, <b>1/5</b>)   ⇒  μ = 160,  σ = √(800·(1/5)·(4/5)) = √128 ≈ 11.3137
    P{Y<sub>5</sub> &lt; 150} = P{Y<sub>5</sub> ≤ 149} ≈ P{X ≤ 149.5}
      = P{Z &lt; (149.5 − 160)/11.3137} = P{Z &lt; −0.93} = 1 − Φ(0.93) = 1 − 0.8238 = <b>0.1762</b></div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>&lt; ile ≤ farkı süreklilik düzeltmesinde KRİTİKTİR!</b> P{X &lt; 150} için sınır <b>149.5</b> (150 hariç), P{X ≤ 150} için <b>150.5</b> (150 dahil). P{X &gt; 150} için <b>150.5</b>, P{X ≥ 150} için <b>149.5</b>.</li>
<li><b>P{X = k} sıfır DEĞİLDİR!</b> Binom kesiklidir: süreklilik düzeltmesiyle P{k − 0.5 &lt; Y &lt; k + 0.5} alınır (H10 s.48).</li>
<li><b>σ'nın karekökünü unutma:</b> σ = √(np(1−p)); np(1−p) varyanstır, standart sapma değil!</li>
<li><b>Koşullu zar örneği (H10 s.87):</b> 6 tam 200 kez geldiyse kalan n = <b>800</b> atışta 5 gelme olasılığı 1/6 değil <b>1/5</b>'tir!</li>
<li><b>Poisson mu Normal mi?</b> np(1−p) ≥ 10 ise Normal; n büyük, p çok küçükse (np küçük) Poisson (H10 s.45).</li>
</ul></div>
`;

  PT.content.concepts['5.4'] = [
    {
      q: 'Notlara göre (H10 s.45) Binom dağılımına normal yaklaşım genel olarak hangi koşulda iyidir?',
      options: ['np(1 − p) ≥ 10', 'np ≤ 5', 'n ≥ 10 ve p ≤ 0.01', 'p = 0.5 olması şarttır'],
      answer: 0,
      explain: 'Notlar (H10 s.45): "The normal approximation will, in general, be quite good for values of n satisfying np(1 − p) ≥ 10." n büyük ve p çok küçükken Poisson yaklaşımı tercih edilir.',
    },
    {
      q: 'Kesikli X ~ Bin(n, p) için süreklilik düzeltmesiyle (continuity correction) P{X &gt; 150} hangi sürekli olasılıkla yaklaşık bulunur? (H10 s.51)',
      options: ['P{Y ≥ 150.5}', 'P{Y ≥ 149.5}', 'P{Y ≥ 150}', 'P{Y ≥ 151.5}'],
      answer: 0,
      explain: 'X &gt; 150 ⇔ X ≥ 151 (150 hariç, 151 dahil). 151\'i dahil edip 150\'yi dışlamak için sınır 150.5 olur.',
    },
    {
      q: 'Süreklilik düzeltmesiyle P{X ≥ 65} (kolesterol diyeti, H10 s.53) için hangi sınır kullanılır?',
      options: ['64.5 (P{Y ≥ 64.5})', '65.5 (P{Y ≥ 65.5})', '65 (P{Y ≥ 65})', '64 (P{Y ≥ 64})'],
      answer: 0,
      explain: '65 dahil olduğu için 65\'in kapladığı [64.5, 65.5] çubuğunun tamamını almak gerekir ⇒ Y ≥ 64.5.',
    },
    {
      q: 'Süreklilik düzeltmesiyle P{150 ≤ Y ≤ 200} (1000 zar atışı, H10 s.86) hangi aralığa dönüşür?',
      options: ['P{149.5 &lt; X &lt; 200.5}', 'P{150.5 &lt; X &lt; 199.5}', 'P{149.5 &lt; X &lt; 199.5}', 'P{150 &lt; X &lt; 200}'],
      answer: 0,
      explain: 'Hem 150 hem 200 dahil (inclusively) olduğundan alt sınır 0.5 aşağı (149.5), üst sınır 0.5 yukarı (200.5) genişletilir.',
    },
    {
      q: '40 adil para atışında tam 20 tura gelme olasılığı P{X = 20} normal yaklaşımla nasıl yazılır? (H10 s.47–48)',
      options: [
        'P{19.5 &lt; Y &lt; 20.5} ≈ Φ(0.16) − Φ(−0.16) = 0.1272',
        '0, çünkü normal dağılım süreklidir',
        'P{20 &lt; Y &lt; 20.5} ≈ 0.0636',
        'P{19 &lt; Y &lt; 21} ≈ 0.2510',
      ],
      answer: 0,
      explain: 'Kesikli P{X = 20} olayı sürekli normalde [19.5, 20.5] aralığıyla yaklaştırılır: ±0.5/√10 ≈ ±0.16 ⇒ 2Φ(0.16) − 1 = 0.1272 (tam değer 0.1254).',
    },
    {
      q: '1000 adil zar atışında 6 sayısının tam 200 kez geldiği biliniyor. 5 sayısının 150\'den az gelme olasılığını bulurken Y<sub>5</sub> hangi dağılıma uyar? (H10 s.85, 87)',
      options: [
        'Binomial(n = 800, p = 1/5)',
        'Binomial(n = 800, p = 1/6)',
        'Binomial(n = 1000, p = 1/6)',
        'Binomial(n = 1000, p = 1/5)',
      ],
      answer: 0,
      explain: '6 gelen 200 atış çıkarılınca kalan 800 atışın her biri {1,2,3,4,5} arasından eşit olasılıkla gelir ⇒ p = 1/5, n = 800.',
    },
    {
      q: 'Yukarıdaki koşullu zar örneğinde (Y<sub>5</sub> ~ Bin(800, 1/5)) P{Y<sub>5</sub> &lt; 150} normal yaklaşımla kaçtır? (Φ(0.93) = 0.8238; H10 s.87)',
      options: ['0.1762', '0.8238', '0.1977', '0.1587'],
      answer: 0,
      explain: 'μ = 160, σ = √(800·0.2·0.8) = √128 ≈ 11.3137. P{Y<sub>5</sub> &lt; 150} ≈ P{X ≤ 149.5} ⇒ z = −10.5/11.3137 ≈ −0.93 ⇒ 1 − Φ(0.93) = 0.1762.',
    },
    {
      q: 'Kolesterol diyeti örneğinde (n = 100, p = 0.5) P{X ≥ 65} için z değeri ve olasılık kaçtır? (Φ(2.90) = 0.9981; H10 s.52–53)',
      options: [
        'z = 2.90 ve P ≈ 0.0019',
        'z = 3.00 ve P ≈ 0.0013',
        'z = 3.10 ve P ≈ 0.0010',
        'z = 2.90 ve P ≈ 0.9981',
      ],
      answer: 0,
      explain: 'μ = 50, σ = 5; süreklilik düzeltmesiyle (64.5 − 50)/5 = 2.90 ⇒ 1 − Φ(2.90) = 0.0019. z = 3.00 düzeltme yapılmadan, z = 3.10 ise yanlış yönde (+0.5) düzeltmeyle çıkar.',
    },
    {
      q: 'New York sigara yasağı örneğinde (p = 0.52; H10 s.54, 59) örneklemin %50\'sinden fazlasının destekleme olasılığının 0.95\'i aşması için n en az kaç olmalıdır? (Φ(1.645) = 0.95)',
      options: ['1692', '1001', '2401', '846'],
      answer: 0,
      explain: 'Φ(0.04√n) &gt; 0.95 ⇒ 0.04√n &gt; 1.645 ⇒ n &gt; (1.645/0.04)<sup>2</sup> ≈ 1691.27 ⇒ en az n = 1692.',
    },
    {
      q: 'Üniversite kontenjanı örneğinde (n = 450, p = 0.3; H10 s.50–51) μ ve σ yaklaşık nedir?',
      options: [
        'μ = 135,  σ = √94.5 ≈ 9.72',
        'μ = 135,  σ = 94.5',
        'μ = 150,  σ = √94.5 ≈ 9.72',
        'μ = 135,  σ = √135 ≈ 11.62',
      ],
      answer: 0,
      explain: 'μ = np = 450(0.3) = 135; σ = √(np(1−p)) = √(450·0.3·0.7) = √94.5 ≈ 9.7211. 94.5 varyanstır!',
    },
  ];

  /* ===================================================================== 5.5 */
  PT.content.summaries['5.5'] = `
<h2>5.5 Üstel (exponential) rastgele değişken ve hafızasızlık</h2>
<p class="note">Ders notu: H10 s.60–77, 89–90 (Laplace / double exponential dahil: H10 s.73–74).</p>

<h3>Tanım, PDF, CDF, E[X] ve Var(X) (H10 s.60–64)</h3>
<p>Bir olayın gerçekleşmesine kadar geçen bekleme süresi (deprem, çağrı arası süre, bileşen ömrü vb.) için <b>Exponential(λ)</b> (λ &gt; 0 hız parametresi) modeli kullanılır:</p>
<div class="model">PDF:             f(x) = λe<sup>−λx</sup>   (x ≥ 0),   0 (x &lt; 0)
CDF:             F(a) = P{X ≤ a} = 1 − e<sup>−λa</sup>   (a ≥ 0)
Sağ kuyruk:      P{X &gt; a} = 1 − F(a) = e<sup>−λa</sup>   (a ≥ 0)
Aralık:          P{a &lt; X &lt; b} = e<sup>−λa</sup> − e<sup>−λb</sup>

Moment özyinelemesi (H10 s.62):  E[X<sup>n</sup>] = (n / λ)·E[X<sup>n−1</sup>]
Beklenen değer:  E[X] = 1 / λ         (ortalama = λ'nın tersi!)
İkinci moment:   E[X<sup>2</sup>] = 2 / λ<sup>2</sup>
Varyans:         Var(X) = 1 / λ<sup>2</sup> = (E[X])<sup>2</sup>   (standart sapma σ = 1/λ = E[X])</div>

<h3>Hafızasızlık özelliği — Memoryless property (H10 s.67–72)</h3>
<p>Negatif olmayan X rastgele değişkeni tüm s, t ≥ 0 için aşağıdaki koşulu sağlarsa <b>hafızasız (memoryless)</b> denir:</p>
<div class="model">P{X &gt; s + t | X &gt; t} = P{X &gt; s}     (Eq. 5.1)
Eşdeğeri:  P{X &gt; s + t} = P{X &gt; s}·P{X &gt; t}     (Eq. 5.2)</div>
<p>Exponential dağılım için e<sup>−λ(s+t)</sup> = e<sup>−λs</sup>·e<sup>−λt</sup> sağlandığından hafızasızdır. Üstelik (H10 s.68) <b>üstel dağılım, hafızasız olan TEK sürekli dağılımdır!</b> (Kesikli tarafta tek hafızasız dağılım Geometrik'tir.)</p>
<p>Anlamı: Cihaz t süre çalışmışsa, kalan ömrünün dağılımı yeni bir cihazın ömrüyle <b>birebir aynıdır</b> — cihaz "yaşlanmaz".</p>

<h3>Laplace (Double Exponential) dağılımı (H10 s.73–74)</h3>
<p>Eşit olasılıkla (1/2) pozitif ya da negatif olan ve mutlak değeri Exponential(λ) dağılan rastgele değişken <b>Laplace (double exponential)</b> dağılımına sahiptir:</p>
<div class="model">PDF:   f(x) = (1/2) λ e<sup>−λ|x|</sup>,      −∞ &lt; x &lt; ∞   (λ &gt; 0)
CDF:   F(x) = (1/2) e<sup>λx</sup>             (x &lt; 0)
            = 1 − (1/2) e<sup>−λx</sup>        (x ≥ 0)
<span class="muted">(notlarda yok) Simetriden E[X] = 0; E[X<sup>2</sup>] = E[|X|<sup>2</sup>] = 2/λ<sup>2</sup> ⇒ Var(X) = 2/λ<sup>2</sup>.</span></div>

<h3>Notlardaki çözümlü örnekler</h3>
<p><b>1) Telefon kulübesi (H10 s.65–66):</b> Görüşme süresi X ~ Exp(λ = 1/10) (ortalama 10 dk).</p>
<div class="model">(a) P{X &gt; 10} = e<sup>−10·(1/10)</sup> = e<sup>−1</sup> ≈ <b>0.368</b> (0.3679)
(b) P{10 &lt; X &lt; 20} = F(20) − F(10) = e<sup>−1</sup> − e<sup>−2</sup> ≈ <b>0.233</b> (0.2325)</div>

<p><b>2) Postanedeki iki memur (H10 s.69–70):</b> Bay Smith geldiğinde Bayan Jones ve Bay Brown iki memur tarafından hizmet alıyor; hangisi önce biterse Smith onun yerine geçecek. Hizmet süreleri bağımsız Exp(λ). Üçü arasında Smith'in en son çıkma olasılığı?</p>
<div class="model">Smith hizmete başladığı anda diğer memurdaki kişinin kalan süresi hafızasızlık gereği
yine Exp(λ)'dır — sanki o anda yeni başlamış gibi! Simetriden Smith'in ondan sonra bitirme
olasılığı tam <b>1/2</b>'dir.</div>

<p><b>3) Araba aküsü (H10 s.71–72):</b> Ömür ~ Exp(ortalama 10,000 mil) ⇒ bin mil cinsinden λ = 1/10. 5000 millik yolculuğu akü değiştirmeden bitirme olasılığı?</p>
<div class="model">Hafızasızlık sayesinde akünün kaç mil kullanıldığını bilmeye gerek yok:
P{kalan ömür &gt; 5} = e<sup>−5/10</sup> = e<sup>−1/2</sup> ≈ <b>0.607</b> (0.6065)
Dağılım üstel olmasaydı: P{X &gt; t + 5 | X &gt; t} = [1 − F(t + 5)] / [1 − F(t)] için t bilinmeliydi!</div>

<p><b>4) Elektrik anahtarı — Exp + Binom + Normal + Geometrik (H10 s.75–77):</b> Anahtar ömrü T ~ Exp(E[T] = 2 yıl) ⇒ λ = 1/2 = 0.5. Bir yılda bozulma olasılığı p = P{T ≤ 1} = 1 − e<sup>−0.5</sup> ≈ <b>0.3935</b>.</p>
<div class="model">(a) 5 bağımsız anahtardan en çok 1'i 1. yılda bozulsun: X ~ Bin(5, 0.3935)
    P{X ≤ 1} = (1 − 0.3935)<sup>5</sup> + 5(0.3935)(1 − 0.3935)<sup>4</sup> ≈ <b>0.3483</b>
    <span class="muted">(Not: H10 s.75 slaytında 0.3395 yazılmış; kesin hesap 0.3483'tür.)</span>
(b) 100 anahtardan 50'den fazlası bozulsun: μ = 39.35, σ = √(100·0.3935·0.6065) ≈ <b>4.885</b>
    (H10 s.76 slaytında σ ≈ 4.93 alınarak z = (50.5 − 39.35)/4.93 ≈ 2.26 ⇒ 1 − Φ(2.26) = <b>0.0119</b>;
    kesin σ = 4.885 ile z ≈ 2.28 ⇒ 1 − Φ(2.28) = <b>0.0113</b>.)
(c) İlk bozuk anahtar bulunana dek incelenecek beklenen sistem sayısı (Geometrik):
    E = 1 / p = 1 / 0.3935 ≈ <b>2.54</b></div>

<p><b>5) Poisson çağrılar arası bekleme süresi (H10 s.89–90, Exercise 6):</b> Saatte ortalama λ = 6 çağrı (Poisson süreci) ⇒ ardışık iki çağrı arası süre X ~ Exp(λ = 6) saat. 15 dakikadan (1/4 saat) fazla bekleme olasılığı:</p>
<div class="model">P{X &gt; 1/4} = ∫<sub>1/4</sub><sup>∞</sup> 6e<sup>−6x</sup> dx = e<sup>−6·(1/4)</sup> = e<sup>−1.5</sup> ≈ <b>0.2231</b> (notlarda 0.223)</div>

<div class="warnbox"><b>Sınav tuzakları</b>
<ul>
<li><b>λ ile ortalama 1/λ'yı karıştırma!</b> "Ortalama ömür 2 yıl" demek λ = 2 değil, <b>λ = 1/2 = 0.5</b> demektir (H10 s.75)!</li>
<li><b>Birim uyumu:</b> Hız saatte λ = 6 iken süre "15 dakika" verilirse 15 değil <b>1/4 saat</b> yaz (H10 s.90); yoksa e<sup>−90</sup> bulursun!</li>
<li><b>P{X &gt; a} = e<sup>−λa</sup>, P{X ≤ a} = 1 − e<sup>−λa</sup>:</b> Sağ ve sol kuyrukları ters yazma!</li>
<li><b>Hafızasızlık yalnız &gt; için geçerlidir:</b> P{X &gt; s + t | X &gt; t} = P{X &gt; s}. Uniform ve Normal hafızasız değildir!</li>
<li><b>Laplace PDF'inde 1/2 çarpanı:</b> (−∞, ∞) üzerinde integrali 1 yapmak için f(x) = <b>(1/2)</b>λe<sup>−λ|x|</sup> (H10 s.73).</li>
</ul></div>
`;

  PT.content.concepts['5.5'] = [
    {
      q: 'X ~ Exponential(λ) için E[X] ve Var(X) nedir? (H10 s.61–63)',
      options: [
        'E[X] = 1/λ,  Var(X) = 1/λ<sup>2</sup>',
        'E[X] = λ,  Var(X) = λ',
        'E[X] = 1/λ,  Var(X) = 1/λ',
        'E[X] = 1/λ,  Var(X) = 2/λ<sup>2</sup>',
      ],
      answer: 0,
      explain: 'E[X] = 1/λ, E[X<sup>2</sup>] = 2/λ<sup>2</sup> ⇒ Var(X) = 2/λ<sup>2</sup> − 1/λ<sup>2</sup> = 1/λ<sup>2</sup>. Varyans ortalamanın karesine eşittir.',
    },
    {
      q: 'Bir elektrik anahtarının ömrü üstel dağılımlı ve <b>ortalama ömrü 2 yıl</b> ise λ parametresi ve 1 yıl içinde bozulma olasılığı P{T ≤ 1} nedir? (H10 s.75)',
      options: [
        'λ = 0.5 ve 1 − e<sup>−0.5</sup> ≈ 0.3935',
        'λ = 2 ve 1 − e<sup>−2</sup> ≈ 0.8647',
        'λ = 0.5 ve e<sup>−0.5</sup> ≈ 0.6065',
        'λ = 2 ve e<sup>−2</sup> ≈ 0.1353',
      ],
      answer: 0,
      explain: 'E[T] = 1/λ = 2 ⇒ λ = 0.5. Bozulma olasılığı sol kuyruk F(1) = 1 − e<sup>−0.5</sup> ≈ 0.3935 (e<sup>−0.5</sup> sağlam kalma olasılığıdır).',
    },
    {
      q: 'Telefon görüşmesi X ~ Exp(λ = 1/10) dk için P{10 &lt; X &lt; 20} hangisidir? (H10 s.65–66)',
      options: [
        'e<sup>−1</sup> − e<sup>−2</sup> ≈ 0.2325',
        'e<sup>−2</sup> − e<sup>−1</sup>',
        '1 − e<sup>−1</sup> ≈ 0.6321',
        'e<sup>−1</sup> ≈ 0.3679',
      ],
      answer: 0,
      explain: 'F(20) − F(10) = (1 − e<sup>−2</sup>) − (1 − e<sup>−1</sup>) = e<sup>−1</sup> − e<sup>−2</sup> ≈ 0.2325.',
    },
    {
      q: 'Hafızasızlık özelliği (Eq. 5.1–5.2 · H10 s.67–68) hangi eşitlikle ifade edilir?',
      options: [
        'P{X &gt; s + t | X &gt; t} = P{X &gt; s}  (tüm s, t ≥ 0)',
        'P{X &lt; s + t | X &lt; t} = P{X &lt; s}',
        'P{X &gt; s + t} = P{X &gt; s} + P{X &gt; t}',
        'E[X | X &gt; t] = E[X] − t',
      ],
      answer: 0,
      explain: 'Eq. 5.1: P{X &gt; s + t | X &gt; t} = P{X &gt; s} ⇔ P{X &gt; s + t} = P{X &gt; s}·P{X &gt; t}. Ayrıca E[X | X &gt; t] = t + E[X] olur, E[X] − t değil.',
    },
    {
      q: 'Postane örneğinde (H10 s.69–70) iki memur Jones ve Brown\'a bağımsız Exp(λ) sürelerle hizmet veriyor; Smith bekleyip ilk boşalan memura geçiyor. Smith\'in üçü arasında en son çıkma olasılığı kaçtır?',
      options: ['1/2', '1/3', '2/3', '1 − e<sup>−1</sup>'],
      answer: 0,
      explain: 'Smith memura geçtiği anda diğer müşterinin kalan hizmet süresi hafızasızlıktan yine Exp(λ) olur. Simetriden Smith\'in en son çıkma olasılığı 1/2\'dir.',
    },
    {
      q: 'Araba aküsünün ömrü Exp(ortalama 10,000 mil). Daha önce 8,000 mil kullanıldığı bilinse bile, 5,000 millik bir yolculuğu bitirme olasılığı kaçtır? (H10 s.71–72)',
      options: ['e<sup>−0.5</sup> ≈ 0.6065', 'e<sup>−1.3</sup> ≈ 0.2725', '1 − e<sup>−0.5</sup> ≈ 0.3935', 'Hesaplanamaz, önceki kilometre etkiler'],
      answer: 0,
      explain: 'Üstel dağılım hafızasız olduğundan önceki 8,000 mil kalan ömrü değiştirmez: P{X &gt; 8 + 5 | X &gt; 8} = P{X &gt; 5} = e<sup>−5/10</sup> = e<sup>−0.5</sup> ≈ 0.6065.',
    },
    {
      q: 'Saatte ortalama λ = 6 çağrı gelen bir santralde (Poisson süreci) iki çağrı arasında <b>15 dakikadan fazla</b> bekleme olasılığı kaçtır? (H10 s.89–90)',
      options: ['e<sup>−1.5</sup> ≈ 0.2231', 'e<sup>−90</sup> ≈ 0', '1 − e<sup>−1.5</sup> ≈ 0.7769', 'e<sup>−6/15</sup> ≈ 0.6703'],
      answer: 0,
      explain: 'Ardışık çağrılar arası süre X ~ Exp(6) saat. 15 dakika = 1/4 saat ⇒ P{X &gt; 1/4} = e<sup>−6·(1/4)</sup> = e<sup>−1.5</sup> ≈ 0.2231.',
    },
    {
      q: 'Laplace (double exponential) dağılımının PDF\'i ve x &lt; 0 için CDF\'i nedir? (H10 s.73–74)',
      options: [
        'f(x) = (1/2)λe<sup>−λ|x|</sup>,  F(x) = (1/2)e<sup>λx</sup> (x &lt; 0)',
        'f(x) = λe<sup>−λ|x|</sup>,  F(x) = e<sup>λx</sup> (x &lt; 0)',
        'f(x) = (1/2)λe<sup>−λx</sup>,  F(x) = 1 − e<sup>−λx</sup> (x &lt; 0)',
        'f(x) = (1/2)λe<sup>−λ|x|</sup>,  F(x) = 1 − (1/2)e<sup>−λx</sup> (x &lt; 0)',
      ],
      answer: 0,
      explain: 'H10 s.73–74: f(x) = (1/2)λe<sup>−λ|x|</sup> (−∞ &lt; x &lt; ∞); x &lt; 0 için F(x) = (1/2)e<sup>λx</sup>, x ≥ 0 için F(x) = 1 − (1/2)e<sup>−λx</sup>.',
    },
    {
      q: 'Hafızasızlık özelliğine sahip sürekli dağılımlar hakkında hangisi doğrudur? (H10 s.68)',
      options: [
        'Üstel (exponential) dağılım, hafızasız olan tek sürekli dağılımdır',
        'Hem üstel hem uniform dağılım hafızasızdır',
        'Hem üstel hem normal dağılım hafızasızdır',
        'Sürekli dağılımlar hafızasızlık özelliğini sağlayamaz',
      ],
      answer: 0,
      explain: 'H10 s.68: "not only is the exponential distribution memoryless, but it is also the unique [continuous] distribution possessing this property."',
    },
    {
      q: 'X ~ Exp(λ) rastgele değişkeninin medyanı (P{X ≤ m} = 1/2 sağlayan m) nedir? (notlarda yok)',
      options: ['(ln 2) / λ ≈ 0.693 / λ', '1 / λ', '1 / (2λ)', 'λ · ln 2'],
      answer: 0,
      explain: '1 − e<sup>−λm</sup> = 1/2 ⇒ e<sup>−λm</sup> = 1/2 ⇒ m = (ln 2)/λ ≈ 0.693/λ. Sağ çarpık olduğu için medyan ortalamadan (1/λ) küçüktür.',
    },
  ];

  /* ============================================================ Formül kartı */
  PT.content.cheatsheet += `
<section class="cheat-sec" data-cat="ch5">
<h2>Bölüm 5 · Sürekli Rastgele Değişkenler <span class="cheat-badge">5.1 – 5.5</span></h2>
<div class="cheat-grid">
  <div class="cheat-card">
    <div class="cheat-label">5.1 PDF, CDF ve Momentler</div>
    <div class="cheat-math">
      $f(x) \\ge 0, \\quad \\displaystyle\\int_{-\\infty}^\\infty f(x)\\,dx = 1, \\quad P\\{X=a\\} = 0$<br>
      $F(a) = \\displaystyle\\int_{-\\infty}^a f(x)\\,dx, \\quad f(x) = F'(x), \\quad F(-\\infty)=0, \\; F(\\infty)=1$<br>
      $P\\{a \\le X \\le b\\} = \\displaystyle\\int_a^b f(x)\\,dx = F(b) - F(a)$<br>
      $E[g(X)] = \\displaystyle\\int_{-\\infty}^\\infty g(x)f(x)\\,dx, \\quad Y \\ge 0 \\implies E[Y] = \\int_0^\\infty P\\{Y&gt;y\\}\\,dy$<br>
      $E[aX+b]=aE[X]+b, \\quad \\text{Var}(aX+b)=a^2\\text{Var}(X)$
    </div>
  </div>
  <div class="cheat-card">
    <div class="cheat-label">5.3–5.4 Normal, Süreklilik Düz. ve Hafızasızlık</div>
    <div class="cheat-math">
      $Z = \\dfrac{X-\\mu}{\\sigma} \\sim N(0,1), \\quad X = \\mu + z\\sigma, \\quad aX+b \\sim N(a\\mu+b, a^2\\sigma^2)$<br>
      $\\Phi(-z) = 1-\\Phi(z), \\quad P\\{-z&lt;Z&lt;z\\} = 2\\Phi(z)-1$<br>
      $np(1-p) \\ge 10 \\implies S_n \\approx N(np, np(1-p))$<br>
      Exp. hafızasızlık: $P\\{X &gt; s+t \\mid X &gt; t\\} = P\\{X &gt; s\\}$
    </div>
    <div class="cheat-note">Süreklilik düz.: $P\\{X=k\\}\\to(k-.5,k+.5)$; $X\\le k\\to &lt;k+.5$; $X&lt;k\\to &lt;k-.5$; $X\\ge k\\to &gt;k-.5$; $X&gt;k\\to &gt;k+.5$.</div>
  </div>
</div>

<h3>5.2–5.5 Temel Sürekli Dağılımlar</h3>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>Dağılım</th><th>PDF $f(x)$</th><th>CDF $F(x)$</th><th>$E[X]$</th><th>$\\text{Var}(X)$</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><b>Uniform$(\\alpha,\\beta)$</b></td>
        <td>$\\dfrac{1}{\\beta-\\alpha}, \\; \\alpha &lt; x &lt; \\beta$</td>
        <td>$\\dfrac{x-\\alpha}{\\beta-\\alpha}$</td>
        <td>$\\dfrac{\\alpha+\\beta}{2}$</td>
        <td>$\\dfrac{(\\beta-\\alpha)^2}{12}$</td>
      </tr>
      <tr>
        <td><b>Normal$(\\mu,\\sigma^2)$</b></td>
        <td>$\\dfrac{1}{\\sigma\\sqrt{2\\pi}} e^{-(x-\\mu)^2/(2\\sigma^2)}$</td>
        <td>$\\Phi\\!\\left(\\dfrac{x-\\mu}{\\sigma}\\right)$</td>
        <td>$\\mu$</td>
        <td>$\\sigma^2$</td>
      </tr>
      <tr>
        <td><b>Exponential$(\\lambda)$</b></td>
        <td>$\\lambda e^{-\\lambda x}, \\; x \\ge 0$</td>
        <td>$1 - e^{-\\lambda x} \\; (P\\{X&gt;x\\}=e^{-\\lambda x})$</td>
        <td>$\\dfrac{1}{\\lambda}$</td>
        <td>$\\dfrac{1}{\\lambda^2}$</td>
      </tr>
      <tr>
        <td><b>Laplace$(\\lambda)$</b></td>
        <td>$\\dfrac{\\lambda}{2} e^{-\\lambda |x|}, \\; x \\in \\mathbb{R}$</td>
        <td>$\\frac{1}{2}e^{\\lambda x}$ ($x&lt;0$); $1-\\frac{1}{2}e^{-\\lambda x}$ ($x\\ge 0$)</td>
        <td>$0$</td>
        <td>$\\dfrac{2}{\\lambda^2}$</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>Table 5.1 Özeti — Standart Normal $\\Phi(z) = P\\{Z \\le z\\}$</h3>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>$z$</th><th>0.00</th><th>0.25</th><th>0.50</th><th>0.67</th><th>0.84</th><th>1.00</th><th>1.28</th><th>1.50</th><th>1.645</th><th>1.96</th><th>2.00</th><th>2.33</th><th>2.58</th><th>3.00</th></tr>
    </thead>
    <tbody>
      <tr><td><b>$\\Phi(z)$</b></td><td>.5000</td><td>.5987</td><td>.6915</td><td>.7486</td><td>.7995</td><td>.8413</td><td>.8997</td><td>.9332</td><td>.9500</td><td>.9750</td><td>.9772</td><td>.9901</td><td>.9951</td><td>.9987</td></tr>
      <tr><td><b>$1-\\Phi(z)$</b></td><td>.5000</td><td>.4013</td><td>.3085</td><td>.2514</td><td>.2005</td><td>.1587</td><td>.1003</td><td>.0668</td><td>.0500</td><td>.0250</td><td>.0228</td><td>.0099</td><td>.0049</td><td>.0013</td></tr>
    </tbody>
  </table>
</div>
<p class="muted">İki yanlı kapsama: %68.3 ($\\pm 1\\sigma$) · %90 ($\\pm 1.645\\sigma$) · %95 ($\\pm 1.96\\sigma$) · %95.4 ($\\pm 2\\sigma$) · %99 ($\\pm 2.576\\sigma$) · %99.7 ($\\pm 3\\sigma$).</p>
</section>
`;
})();
