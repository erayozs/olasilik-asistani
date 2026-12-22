/* English translation of ../ch5.js — keep logic in sync */
/* Chapter 5 · Continuous Random Variables — topics 5.1, 5.2, 5.3, 5.4, 5.5
   Sources: Week 8 p.54–106 (CDF properties, continuous RV, E[X]/Var(X), Uniform),
            Week 9 p.50–85 (Normal, standardization, Table 5.1, normal curve in reverse),
            Week 10 p.1–2, 41–90 (Normal extra examples, Normal approx to Binomial, Exponential, Laplace, Exercises).
   Note: Week 9 p.3–49 repeats Week 8 p.60–106; Week 10 p.4–40 repeats Week 9 p.50–85; first appearance is cited.
   Most formulas in the notes are images; rewritten in standard Ross notation.
   Additions not in the slides are marked "(not in the lecture notes)". All numbers verified with Node/Python. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 5.1 */
  PT.content.summaries['5.1'] = `
<h2>5.1 Continuous Random Variables: PDF, CDF, E[X], Var(X)</h2>
<p class="note">Lecture notes: Week 8 p.54–95; Week 10 p.2, 78–82, 88 (repeated: Week 9 p.3–38). Most formulas in the notes are images; rewritten in standard Ross notation.</p>

<h3>Properties of the CDF (Week 8 p.54–58)</h3>
<p>For <i>any</i> random variable X (discrete or continuous), the cumulative distribution function <b>F(b) = P{X ≤ b}</b> satisfies four properties:</p>
<div class="model">1. F is nondecreasing: a &lt; b ⇒ F(a) ≤ F(b)
2. lim<sub>b→∞</sub> F(b) = 1
3. lim<sub>b→−∞</sub> F(b) = 0
4. F is right continuous: b<sub>n</sub> ↓ b ⇒ lim<sub>n→∞</sub> F(b<sub>n</sub>) = F(b)

Interval probability (Eq. 10.1):  P{a &lt; X ≤ b} = F(b) − F(a)   (for all a &lt; b)
Left limit (at jumps):          P{X &lt; b} = lim<sub>n→∞</sub> F(b − 1/n) = F(b<sup>−</sup>),   P{X = b} = F(b) − F(b<sup>−</sup>)</div>
<p><b>Worked example — piecewise/mixed CDF (Week 8 p.56–58):</b> F(x) = 0 (x &lt; 0), x/2 (0 ≤ x &lt; 1), 2/3 (1 ≤ x &lt; 2), 11/12 (2 ≤ x &lt; 3), 1 (x ≥ 3).</p>
<div class="model">(a) P{X &lt; 3} = lim<sub>n</sub> F(3 − 1/n) = <b>11/12</b>    (jump of 1/12 at x=3!)
(b) P{X = 1} = F(1) − lim<sub>n</sub> F(1 − 1/n) = 2/3 − 1/2 = <b>1/6</b>
(c) P{X &gt; 1/2} = 1 − F(1/2) = 1 − 1/4 = <b>3/4</b>
(d) P{2 &lt; X ≤ 4} = F(4) − F(2) = 1 − 11/12 = <b>1/12</b></div>

<h3>Continuous Random Variables and PDF (Week 8 p.60–62, 70–71)</h3>
<p>When X has an uncountable set of possible values and there exists a nonnegative function <b>f(x) ≥ 0</b> (its <b>probability density function, PDF</b>) giving probabilities over any set B ⊂ ℝ by integration, X is a <b>continuous random variable</b>:</p>
<div class="model">P{X ∈ B} = ∫<sub>B</sub> f(x) dx     (1.1)        Total area: ∫<sub>−∞</sub><sup>∞</sup> f(x) dx = 1
P{a ≤ X ≤ b} = ∫<sub>a</sub><sup>b</sup> f(x) dx  (1.2)        Single point: P{X = a} = ∫<sub>a</sub><sup>a</sup> f(x) dx = 0

Consequence (continuous RVs only):
  P{X &lt; a} = P{X ≤ a} = F(a) = ∫<sub>−∞</sub><sup>a</sup> f(x) dx
  P{a &lt; X &lt; b} = P{a ≤ X ≤ b} = P{a &lt; X ≤ b} = P{a ≤ X &lt; b} = F(b) − F(a)

CDF–PDF relation:  d/da F(a) = f(a)   (where f is continuous)
Intuition (Week 8 p.71): P{a − ε/2 ≤ X ≤ a + ε/2} ≈ ε·f(a)   (f(a) is density, not probability!)</div>

<h3>Expected Value, E[g(X)], and Variance (Week 8 p.75–95)</h3>
<div class="model">Expected value:     E[X] = ∫<sub>−∞</sub><sup>∞</sup> x·f(x) dx
Proposition 2.1:    E[g(X)] = ∫<sub>−∞</sub><sup>∞</sup> g(x)·f(x) dx          (LOTUS)
Lemma 2.1 (Y ≥ 0):  E[Y] = ∫<sub>0</sub><sup>∞</sup> P{Y &gt; y} dy
Corollary 2.1:      E[aX + b] = a·E[X] + b
Variance:           Var(X) = E[(X − μ)<sup>2</sup>] = E[X<sup>2</sup>] − (E[X])<sup>2</sup>
                    Var(aX + b) = a<sup>2</sup>·Var(X)</div>

<h3>Integral refresher — the integrals behind the 5.1 examples <span class="muted">(not in the lecture notes · calculus review)</span></h3>
<div class="tex">
<p>Every integral in the examples below is the same three steps: <b>(1)</b> find the antiderivative $G$, <b>(2)</b> plug in the limits, <i>upper − lower</i>: $\\int_a^b g(x)\\,dx = \\big[G(x)\\big]_a^b = G(b) - G(a)$, <b>(3)</b> simplify. If unsure, differentiate $G$: you must get $g$ back.</p>

<div class="table-wrap"><table>
<thead><tr><th>Type</th><th>$g(x)$</th><th>$\\int g(x)\\,dx$</th><th>Where in 5.1?</th></tr></thead>
<tbody>
<tr><td>Power rule, $n \\ne -1$</td><td>$x^n$</td><td>$\\dfrac{x^{n+1}}{n+1}$</td><td>Examples 1, 5, 6, 8</td></tr>
<tr><td>Constant</td><td>$c$</td><td>$cx$</td><td>Examples 4, 6</td></tr>
<tr><td>Root (still the power rule, $n = \\tfrac12$)</td><td>$\\sqrt{x} = x^{1/2}$</td><td>$\\tfrac23\\,x^{3/2}$</td><td>—</td></tr>
<tr><td>Negative power ($n = -2$)</td><td>$\\dfrac{1}{x^2} = x^{-2}$</td><td>$-\\dfrac{1}{x}$</td><td>Example 3 (radio tube)</td></tr>
<tr><td><b>The exception</b> ($n = -1$)</td><td>$\\dfrac{1}{x}$</td><td>$\\ln|x|$</td><td>Example 4 ($f_Y(y) = 1/y$)</td></tr>
<tr><td>Exponential</td><td>$e^{x}$</td><td>$e^{x}$</td><td>Example 4 ($E[e^X]$)</td></tr>
<tr><td>Exponential with a coefficient</td><td>$e^{ax}$</td><td>$\\dfrac{e^{ax}}{a}$</td><td>Example 2 ($a = -\\tfrac{1}{100}$)</td></tr>
<tr><td>Chain (u-substitution)</td><td>$u'(x)\\,e^{u(x)}$</td><td>$e^{u(x)}$</td><td>Example 4 (Rayleigh)</td></tr>
</tbody></table></div>
<p><b>Linearity:</b> $\\int \\big(a\\,g(x) + b\\,h(x)\\big)\\,dx = a\\int g(x)\\,dx + b\\int h(x)\\,dx$; constants ($C$, $\\lambda$, $\\tfrac38$) move outside the integral. <b>Splitting:</b> $\\int_a^b = \\int_a^c + \\int_c^b$. <b>Single point:</b> $\\int_a^a = 0$ (which is why $P\\{X = a\\} = 0$).</p>

<p><b>A) Polynomials: the “normal” integral, power rule (Examples 1, 5, 8)</b></p>
$$\\int_0^2 (4x - 2x^2)\\,dx = \\Big[2x^2 - \\tfrac23 x^3\\Big]_0^2 = \\Big(8 - \\tfrac{16}{3}\\Big) - 0 = \\tfrac83 \\quad\\Rightarrow\\quad C = \\tfrac38$$
<p>When the lower limit is not 0, evaluate it too and subtract (Example 1b):</p>
$$\\int_1^2 (4x - 2x^2)\\,dx = \\Big(8 - \\tfrac{16}{3}\\Big) - \\Big(2 - \\tfrac23\\Big) = \\tfrac83 - \\tfrac43 = \\tfrac43 \\quad\\Rightarrow\\quad P\\{X &gt; 1\\} = \\tfrac38\\cdot\\tfrac43 = \\tfrac12$$
<p>Write a negative lower limit <b>inside parentheses</b> (Example 8):</p>
$$\\int_{-1}^{1} (1 - x^2)\\,dx = \\Big[x - \\tfrac{x^3}{3}\\Big]_{-1}^{1} = \\Big(1 - \\tfrac13\\Big) - \\Big(-1 + \\tfrac13\\Big) = \\tfrac23 + \\tfrac23 = \\tfrac43$$
$$\\int_{-1}^{2} x\\cdot\\tfrac{x^2}{3}\\,dx = \\Big[\\tfrac{x^4}{12}\\Big]_{-1}^{2} = \\tfrac{16}{12} - \\tfrac{1}{12} = \\tfrac54 \\qquad\\qquad \\int_{-1}^{2} x^2\\cdot\\tfrac{x^2}{3}\\,dx = \\Big[\\tfrac{x^5}{15}\\Big]_{-1}^{2} = \\tfrac{32}{15} - \\Big(-\\tfrac{1}{15}\\Big) = \\tfrac{11}{5}$$
<p>An even power swallows the sign: $(-1)^4 = +1$. An odd power keeps it: $(-1)^5 = -1$, so “minus a minus” becomes a plus.</p>

<p><b>B) The $1/x^2$ type: power rule with a negative exponent (Example 3)</b></p>
$$\\int_{100}^{150} \\frac{100}{x^2}\\,dx = 100\\int_{100}^{150} x^{-2}\\,dx = \\Big[-\\frac{100}{x}\\Big]_{100}^{150} = -\\tfrac{100}{150} - \\Big(-\\tfrac{100}{100}\\Big) = -\\tfrac23 + 1 = \\tfrac13$$
<p>With an infinite upper limit (improper integral), take a limit: $\\int_{100}^{\\infty} \\frac{100}{x^2}\\,dx = \\lim_{b\\to\\infty}\\Big(-\\frac{100}{b} + 1\\Big) = 1$ ✓ (total area 1, so it is a valid PDF).</p>

<p><b>C) The $1/x$ type: logarithm (Example 4)</b></p>
<p>The power rule fails for $n = -1$ ($x^0/0$ is undefined); the answer is the natural log:</p>
$$\\int_1^e \\frac{1}{y}\\,dy = \\big[\\ln y\\big]_1^e = \\ln e - \\ln 1 = 1 - 0 = 1 \\qquad\\qquad P\\{Y \\le 2\\} = \\int_1^2 \\frac{1}{y}\\,dy = \\ln 2 - \\ln 1 \\approx 0.693$$
$$E[Y] = \\int_1^e y\\cdot\\frac{1}{y}\\,dy = \\int_1^e 1\\,dy = \\big[y\\big]_1^e = e - 1$$
<p>The ln rules you need: $\\ln 1 = 0$, $\\ln e = 1$, $\\ln e^k = k$, $\\ln a - \\ln b = \\ln\\frac{a}{b}$, $e^{\\ln y} = y$.</p>

<p><b>D) Integrals with $e$ (Examples 2, 4)</b></p>
$$\\int e^{ax}\\,dx = \\frac{e^{ax}}{a} \\quad\\Rightarrow\\quad \\int e^{-x/100}\\,dx = \\frac{e^{-x/100}}{-1/100} = -100\\,e^{-x/100}$$
<p>Two values cover the limits: $e^{0} = 1$ (not 0!) and $e^{-x} \\to 0$ as $x \\to \\infty$.</p>
$$\\int_0^\\infty \\lambda e^{-x/100}\\,dx = \\lambda\\Big[-100\\,e^{-x/100}\\Big]_0^\\infty = \\lambda\\big(0 - (-100)\\big) = 100\\lambda = 1 \\quad\\Rightarrow\\quad \\lambda = \\tfrac{1}{100}$$
$$\\int_{50}^{150} \\tfrac{1}{100}\\,e^{-x/100}\\,dx = \\Big[-e^{-x/100}\\Big]_{50}^{150} = -e^{-1.5} + e^{-0.5} \\approx 0.6065 - 0.2231 = 0.383$$
$$\\int_0^{100} \\tfrac{1}{100}\\,e^{-x/100}\\,dx = -e^{-1} + e^{0} = 1 - e^{-1} \\approx 0.632 \\qquad\\qquad \\int_0^1 e^x\\,dx = e^1 - e^0 = e - 1$$
<p>Shortcut: $\\int_a^b \\lambda e^{-\\lambda x}\\,dx = e^{-\\lambda a} - e^{-\\lambda b}$ (<i>lower − upper</i>, because of the minus sign).</p>

<p><b>E) Substitution (u-substitution) and the chain rule (Example 4)</b></p>
<p>Pick $u = v^2/2$; then $du = v\\,dv$ and the limits stay $0$ and $\\infty$:</p>
$$\\int_0^\\infty v\\,e^{-v^2/2}\\,dv = \\int_0^\\infty e^{-u}\\,du = \\big[-e^{-u}\\big]_0^\\infty = 0 - (-1) = 1$$
<p>The same rule in reverse: going from a CDF to a PDF, differentiate with the chain rule, i.e. multiply by the derivative of the inside:</p>
$$\\frac{d}{dv}\\Big(1 - e^{-v^2/2}\\Big) = v\\,e^{-v^2/2} \\qquad \\frac{d}{da}F_X\\Big(\\frac{a}{2}\\Big) = \\frac12\\,f_X\\Big(\\frac{a}{2}\\Big) \\qquad \\frac{d}{dy}\\ln y = \\frac{1}{y}$$

<p><b>F) Variable upper limit: finding $F(x)$ (Example 8), and splitting an integral (Example 6)</b></p>
$$F(x) = \\int_{-1}^{x} \\tfrac34\\,(1 - t^2)\\,dt = \\tfrac34\\Big[t - \\tfrac{t^3}{3}\\Big]_{-1}^{x} = \\tfrac34\\Big(x - \\tfrac{x^3}{3} - \\big(-1 + \\tfrac13\\big)\\Big) = \\tfrac34\\Big(x - \\tfrac{x^3}{3} + \\tfrac23\\Big)$$
<p>Use a dummy variable $t$ inside and $x$ in the limit. The $+\\tfrac23$ constant comes from the lower limit. Check: $F(-1) = 0$ and $F(1) = 1$.</p>
$$\\int_0^p (1 - u)\\,du + \\int_p^1 u\\,du = \\Big[u - \\tfrac{u^2}{2}\\Big]_0^p + \\Big[\\tfrac{u^2}{2}\\Big]_p^1 = p - \\tfrac{p^2}{2} + \\tfrac12 - \\tfrac{p^2}{2} = \\tfrac12 + p(1 - p)$$

<p><b>G) The $x\\,e^{-\\lambda x}$ type: $E[X]$, $E[X^2]$ for an exponential density (needed in 5.5)</b></p>
<p>Skip integration by parts ($\\int u\\,dv = uv - \\int v\\,du$) and use the ready-made result:</p>
$$\\int_0^\\infty x^n e^{-\\lambda x}\\,dx = \\frac{n!}{\\lambda^{n+1}} \\quad\\Rightarrow\\quad \\int_0^\\infty x\\cdot\\tfrac{1}{100}\\,e^{-x/100}\\,dx = \\tfrac{1}{100}\\cdot\\frac{1!}{(1/100)^2} = 100$$

<div class="tip"><b>Most common integration mistakes</b>
<ul>
<li>Writing 0 for $e^0 = 1$, or 1 for $\\ln 1 = 0$.</li>
<li><i>Multiplying</i> by $a$ in $\\int e^{ax}\\,dx$. Integrating <b>divides</b> ($e^{ax}/a$); differentiating multiplies.</li>
<li>Trying the power rule on $\\int \\frac{1}{x}\\,dx$. The answer is $\\ln|x|$.</li>
<li>Dropping the minus sign in $\\int \\frac{1}{x^2}\\,dx = -\\frac{1}{x}$.</li>
<li>Signs with a negative lower limit: in $G(b) - G(a)$, put all of $G(a)$ in parentheses.</li>
<li>Integrating to $\\infty$. If the support is $(a, b)$, the integral stops at $b$.</li>
</ul></div>

<p><b>Try it yourself:</b> (a) $\\int_0^1 3x^2\\,dx$   (b) $\\int_1^2 \\frac{2}{x^2}\\,dx$   (c) $\\int_1^{e^2} \\frac{1}{x}\\,dx$   (d) $\\int_0^1 2e^{-2x}\\,dx$   (e) $\\int_1^4 \\sqrt{x}\\,dx$   (f) $\\int_0^2 2x\\,e^{-x^2}\\,dx$   (g) $\\int_0^\\infty x\\,e^{-2x}\\,dx$</p>
<details><summary>Show answers</summary>
<p>(a) $\\big[x^3\\big]_0^1 = 1$   (b) $\\big[-\\tfrac{2}{x}\\big]_1^2 = -1 + 2 = 1$   (c) $\\ln e^2 - \\ln 1 = 2$   (d) $\\big[-e^{-2x}\\big]_0^1 = 1 - e^{-2} \\approx 0.865$   (e) $\\big[\\tfrac23 x^{3/2}\\big]_1^4 = \\tfrac23(8 - 1) = \\tfrac{14}{3}$   (f) $u = x^2$: $\\int_0^4 e^{-u}\\,du = 1 - e^{-4} \\approx 0.982$   (g) $\\tfrac{1!}{2^2} = \\tfrac14$</p>
</details>
</div>

<h3>Worked examples from the lecture notes</h3>
<p><b>1) Polynomial density (Week 8 p.63–64):</b> f(x) = C(4x − 2x<sup>2</sup>), 0 &lt; x &lt; 2 (and 0 otherwise).</p>
<div class="model">(a) C ∫<sub>0</sub><sup>2</sup> (4x − 2x<sup>2</sup>) dx = C [2x<sup>2</sup> − 2x<sup>3</sup>/3]<sub>0</sub><sup>2</sup> = C(8 − 16/3) = (8/3)C = 1  ⇒  <b>C = 3/8</b>
(b) P{X &gt; 1} = (3/8) ∫<sub>1</sub><sup>2</sup> (4x − 2x<sup>2</sup>) dx = (3/8)[(8 − 16/3) − (2 − 2/3)] = (3/8)(4/3) = <b>1/2</b></div>

<p><b>2) Computer failure time (Week 8 p.65–67):</b> f(x) = λe<sup>−x/100</sup> (x ≥ 0).</p>
<div class="model">∫<sub>0</sub><sup>∞</sup> λe<sup>−x/100</sup> dx = 100λ = 1 ⇒ <b>λ = 1/100</b>
(a) P{50 &lt; X &lt; 150} = [−e<sup>−x/100</sup>]<sub>50</sub><sup>150</sup> = e<sup>−1/2</sup> − e<sup>−3/2</sup> ≈ <b>0.383</b>
(b) P{X &lt; 100} = 1 − e<sup>−1</sup> ≈ <b>0.632</b> (63.2%)</div>

<p><b>3) Radio tube + Binomial (Week 8 p.68–69):</b> f(x) = 100/x<sup>2</sup> (x &gt; 100). Probability that exactly 2 of 5 independent tubes fail within the first 150 hours?</p>
<div class="model">P(E<sub>i</sub>) = ∫<sub>100</sub><sup>150</sup> 100x<sup>−2</sup> dx = [−100/x]<sub>100</sub><sup>150</sup> = 1 − 2/3 = <b>1/3</b>
P(exactly 2 tubes) = C(5,2)·(1/3)<sup>2</sup>·(2/3)<sup>3</sup> = 10·8/243 = <b>80/243 ≈ 0.3292</b></div>

<p><b>4) Transformations of variables — CDF method (Week 8 p.72–74, 78; Week 10 p.2, 88):</b></p>
<div class="model">• Y = 2X (Week 8 p.72–74): F<sub>Y</sub>(a) = P{2X ≤ a} = F<sub>X</sub>(a/2)  ⇒  <b>f<sub>Y</sub>(a) = (1/2) f<sub>X</sub>(a/2)</b>
• X ~ U(0,1), Y = e<sup>X</sup> (Week 8 p.77–79, 82; Week 10 p.88): F<sub>Y</sub>(y) = P{X ≤ ln y} = ln y (1 ≤ y ≤ e)
  ⇒ <b>f<sub>Y</sub>(y) = 1/y</b> (1 ≤ y ≤ e);  E[e<sup>X</sup>] = ∫<sub>1</sub><sup>e</sup> y(1/y) dy = ∫<sub>0</sub><sup>1</sup> e<sup>x</sup> dx = <b>e − 1</b>
• F<sub>X</sub>(a) = 1 − e<sup>−λa</sup> (a ≥ 0), Y = √(2λX) (Week 10 p.2):
  F<sub>Y</sub>(v) = P{X ≤ v<sup>2</sup>/(2λ)} = 1 − e<sup>−v²/2</sup>  ⇒  <b>f<sub>Y</sub>(v) = v·e<sup>−v²/2</sup></b> (v ≥ 0, Rayleigh distribution)</div>

<p><b>5) E[X] and Var(X) — f(x) = 2x, 0 ≤ x ≤ 1 (Week 8 p.76, 93–94):</b></p>
<div class="model">E[X] = ∫<sub>0</sub><sup>1</sup> 2x<sup>2</sup> dx = <b>2/3</b>;   E[X<sup>2</sup>] = ∫<sub>0</sub><sup>1</sup> 2x<sup>3</sup> dx = <b>1/2</b>;   Var(X) = 1/2 − (2/3)<sup>2</sup> = <b>1/18</b></div>

<p><b>6) Breaking a stick (Week 8 p.85–87):</b> A stick of length 1 is broken at U ~ U(0,1). Expected length of the piece containing a fixed point p ∈ [0,1], where L<sub>p</sub>(U) = 1 − U (U &lt; p), U (U &gt; p):</p>
<div class="model">E[L<sub>p</sub>(U)] = ∫<sub>0</sub><sup>p</sup> (1 − u) du + ∫<sub>p</sub><sup>1</sup> u du = <b>1/2 + p(1 − p)</b>   (maximized at p = 1/2: 3/4)</div>

<p><b>7) Cost of arriving early/late to an appointment (Week 8 p.88–90):</b> Arriving s min early costs cs; s min late costs ks. Leaving t min before the appointment, the optimal t<sup>*</sup> minimizing expected cost satisfies:</p>
<div class="model">d/dt E[C<sub>t</sub>(X)] = (k + c)F(t) − k = 0  ⇒  <b>F(t<sup>*</sup>) = k / (k + c)</b></div>

<p><b>8) Week 10 exercises (Week 10 p.78–82):</b></p>
<div class="model">• Ex 1 (p.78–79): f(x) = c(1 − x<sup>2</sup>), −1 &lt; x &lt; 1  ⇒  c·(4/3) = 1 ⇒ <b>c = 3/4</b>;
  F(x) = (3/4)(x − x<sup>3</sup>/3 + 2/3)  (−1 &lt; x &lt; 1), 0 (x ≤ −1), 1 (x ≥ 1).
• Ex 2 (p.80–82): f(x) = x<sup>2</sup>/3, −1 &lt; x &lt; 2; g(X) = 4X + 3:
  E[X] = [x<sup>4</sup>/12]<sub>−1</sub><sup>2</sup> = 15/12 = <b>5/4</b>  ⇒  E[4X + 3] = 4(5/4) + 3 = <b>8</b>
  E[X<sup>2</sup>] = [x<sup>5</sup>/15]<sub>−1</sub><sup>2</sup> = 33/15 = <b>11/5</b>  ⇒  Var(X) = 11/5 − (5/4)<sup>2</sup> = <b>51/80</b>
  Var(4X + 3) = 16·Var(X) = 16·(51/80) = <b>51/5</b>
  <span class="muted">(Note: Week 10 p.82 slide has a typo "61/80" on the last line, though the final answer 51/5 is correct.)</span></div>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>f(x) can exceed 1!</b> f(x) is a <i>probability density</i>, not a probability (e.g., f(x) = 2 for U(0, 1/2); f(1) = 2 for f(x) = 2x). The conditions are f(x) ≥ 0 and ∫ f(x) dx = 1.</li>
<li><b>Single-point probability:</b> For a continuous RV, P{X = a} = 0; however, if a piecewise/mixed CDF has a jump (as in Week 8 p.56), P{X = a} = F(a) − F(a<sup>−</sup>) &gt; 0!</li>
<li><b>Integration limits:</b> If f(x) is positive only on (a, b), then for P{X &gt; c} the upper limit is <b>b</b>, not ∞ (e.g., ∫<sub>1</sub><sup>2</sup> in Week 8 p.63).</li>
<li><b>Var(aX + b) = a<sup>2</sup>Var(X):</b> Adding +b does not change variance; multiply by <b>a<sup>2</sup></b>, not a (for 4X + 3, multiply by 16).</li>
<li><b>Lower limit when finding F(x):</b> F(x) = ∫<sub>−∞</sub><sup>x</sup> f(t) dt; if the support is (−1, 1), the lower limit is <b>−1</b>, not 0 (do not forget the +2/3 constant in Week 10 p.79!).</li>
</ul></div>
`;

  PT.content.concepts['5.1'] = [
    {
      q: 'Which statement about the probability density function (PDF) f(x) of a continuous random variable X is <b>false</b>?',
      options: [
        'f(x) ≤ 1 must hold for all x',
        'f(x) ≥ 0 must hold for all x',
        '∫<sub>−∞</sub><sup>∞</sup> f(x) dx = 1 must hold',
        'P{X = a} = 0 holds for every real number a',
      ],
      answer: 0,
      explain: 'f(x) is a <i>density</i>, not a probability, so it can exceed 1 (e.g., f(x) = 2x on [0, 1] has f(1) = 2). Only f(x) ≥ 0 and total integral 1 are required (Week 8 p.60–62).',
    },
    {
      q: 'In the mixed CDF example (Week 8 p.56), F(x) = x/2 (0 ≤ x &lt; 1), 2/3 (1 ≤ x &lt; 2), 11/12 (2 ≤ x &lt; 3), 1 (x ≥ 3). What is P{X = 1}?',
      options: ['1/6', '2/3', '0', '1/2'],
      answer: 0,
      explain: 'P{X = 1} = F(1) − lim<sub>n→∞</sub> F(1 − 1/n) = 2/3 − 1/2 = 1/6 (Week 8 p.58). Because this CDF jumps at x=1, X is not purely continuous; do not fall for 0.',
    },
    {
      q: 'In the same mixed CDF example (Week 8 p.56–58), what is P{X &lt; 3}?',
      options: ['11/12', '1', '1/12', '2/3'],
      answer: 0,
      explain: 'P{X &lt; 3} = lim<sub>n→∞</sub> F(3 − 1/n) = 11/12. F(3) = 1 gives P{X ≤ 3}; the jump of 1/12 at x=3 is excluded.',
    },
    {
      q: 'If f(x) = C(4x − 2x<sup>2</sup>) (0 &lt; x &lt; 2) is a PDF, what is C? (Week 8 p.63–64)',
      options: ['3/8', '8/3', '3/4', '1/2'],
      answer: 0,
      explain: '∫<sub>0</sub><sup>2</sup> (4x − 2x<sup>2</sup>) dx = [2x<sup>2</sup> − 2x<sup>3</sup>/3]<sub>0</sub><sup>2</sup> = 8 − 16/3 = 8/3 ⇒ C = 1/(8/3) = 3/8.',
    },
    {
      q: 'In the radio tube example (Week 8 p.68–69) with f(x) = 100/x<sup>2</sup> (x &gt; 100), what is P{X ≤ 150}, the probability a tube fails within the first 150 hours?',
      options: ['1/3', '2/3', '1/2', '100/150'],
      answer: 0,
      explain: '∫<sub>100</sub><sup>150</sup> 100x<sup>−2</sup> dx = [−100/x]<sub>100</sub><sup>150</sup> = −2/3 + 1 = 1/3. 2/3 is the probability of lasting longer than 150 hours.',
    },
    {
      q: 'If X is continuous with density f<sub>X</sub>, what is the PDF f<sub>Y</sub>(a) of Y = 2X? (Week 8 p.72–74)',
      options: ['(1/2) f<sub>X</sub>(a/2)', '2 f<sub>X</sub>(2a)', 'f<sub>X</sub>(a/2)', '2 f<sub>X</sub>(a/2)'],
      answer: 0,
      explain: 'F<sub>Y</sub>(a) = P{2X ≤ a} = F<sub>X</sub>(a/2). Differentiating by the chain rule gives f<sub>Y</sub>(a) = (1/2)f<sub>X</sub>(a/2).',
    },
    {
      q: 'For X with density f(x) = 2x (0 ≤ x ≤ 1), what are E[X] and Var(X)? (Week 8 p.76, 93–94)',
      options: ['E[X] = 2/3, Var(X) = 1/18', 'E[X] = 1/2, Var(X) = 1/12', 'E[X] = 2/3, Var(X) = 1/2', 'E[X] = 1/3, Var(X) = 1/18'],
      answer: 0,
      explain: 'E[X] = ∫<sub>0</sub><sup>1</sup> 2x<sup>2</sup> dx = 2/3; E[X<sup>2</sup>] = ∫<sub>0</sub><sup>1</sup> 2x<sup>3</sup> dx = 1/2; Var(X) = 1/2 − (2/3)<sup>2</sup> = 1/18. Note that 1/2 is E[X<sup>2</sup>], not Var(X).',
    },
    {
      q: 'For f(x) = c(1 − x<sup>2</sup>) (−1 &lt; x &lt; 1), what are c and F(0)? (Week 10 p.78–79)',
      options: ['c = 3/4, F(0) = 1/2', 'c = 3/2, F(0) = 0', 'c = 3/4, F(0) = 0', 'c = 4/3, F(0) = 1/2'],
      answer: 0,
      explain: '∫<sub>−1</sub><sup>1</sup> (1 − x<sup>2</sup>) dx = 4/3 ⇒ c = 3/4. By symmetry around 0, F(0) = (3/4)(0 − 0 + 2/3) = 1/2 (forgetting the lower limit −1 mistakenly gives 0!).',
    },
    {
      q: 'In Week 10 p.80–82, for f(x) = x<sup>2</sup>/3 (−1 &lt; x &lt; 2), we have E[X] = 5/4 and Var(X) = 51/80. What is Var(4X + 3)?',
      options: ['51/5', '51/20', '51/5 + 3', '51/80'],
      answer: 0,
      explain: 'Var(aX + b) = a<sup>2</sup>Var(X) ⇒ Var(4X + 3) = 16·(51/80) = 51/5. The constant +3 leaves variance unchanged, and we multiply by 4<sup>2</sup> = 16, not 4.',
    },
    {
      q: 'If arriving s min early costs cs and s min late costs ks, what condition determines the departure time t<sup>*</sup> minimizing expected cost? (Week 8 p.88–90)',
      options: ['F(t<sup>*</sup>) = k / (k + c)', 'F(t<sup>*</sup>) = c / (k + c)', 'f(t<sup>*</sup>) = k / (k + c)', 'F(t<sup>*</sup>) = 1/2'],
      answer: 0,
      explain: 'Setting the derivative of E[C<sub>t</sub>(X)] with respect to t to zero gives (k + c)F(t) − k = 0 ⇒ F(t<sup>*</sup>) = k/(k + c). As the lateness penalty k grows, you leave earlier (larger F(t<sup>*</sup>)).',
    },
    {
      q: 'Which of the following always hold for every CDF F(x)? (Week 8 p.54–55)',
      options: [
        'F is nondecreasing (a &lt; b ⇒ F(a) ≤ F(b))',
        'lim<sub>b→∞</sub> F(b) = 1 and lim<sub>b→−∞</sub> F(b) = 0',
        'F is right continuous',
        'F is differentiable everywhere',
      ],
      answer: [0, 1, 2],
      explain: 'The 4 basic properties of a CDF (Week 8 p.54) are: nondecreasing, limits 0 and 1, and right continuous. Discrete/mixed RVs have jumps, so F need not be differentiable everywhere.',
    },
  ];

  /* ===================================================================== 5.2 */
  PT.content.summaries['5.2'] = `
<h2>5.2 Uniform Random Variable</h2>
<p class="note">Lecture notes: Week 8 p.96–106; Week 10 p.1, 83–84 (repeated: Week 9 p.39–49).</p>

<h3>Definition, PDF, CDF, E[X], and Var(X) (Week 8 p.96–101)</h3>
<p>If X is <b>uniformly distributed</b> over the interval (α, β) — denoted X ~ Uniform(α, β) — it has equal density near every point in the interval; the probability of falling in any subinterval is <b>proportional to its length</b>:</p>
<div class="model">PDF (Eq. 3.2):    f(x) = 1 / (β − α),   α &lt; x &lt; β   (0 otherwise)
                  Special case Uniform(0, 1) (Eq. 3.1): f(x) = 1,  0 &lt; x &lt; 1

CDF:              F(a) = 0                  (a ≤ α)
                       = (a − α) / (β − α)  (α &lt; a &lt; β)
                       = 1                  (a ≥ β)

Interval prob.:   P{c &lt; X &lt; d} = (d − c) / (β − α)    (α ≤ c &lt; d ≤ β)

Expected value:   E[X]   = (α + β) / 2                (midpoint of the interval)
Second moment:    E[X<sup>2</sup>] = (α<sup>2</sup> + αβ + β<sup>2</sup>) / 3
Variance:         Var(X) = (β − α)<sup>2</sup> / 12              (squared length / 12)</div>

<h3>Worked examples from the lecture notes</h3>
<p><b>1) Uniform(0, 10) probabilities (Week 8 p.102–103):</b></p>
<div class="model">(a) P{X &lt; 3} = ∫<sub>0</sub><sup>3</sup> (1/10) dx = <b>3/10</b>
(b) P{X &gt; 6} = ∫<sub>6</sub><sup>10</sup> (1/10) dx = <b>4/10 = 2/5</b>
(c) P{3 &lt; X &lt; 8} = ∫<sub>3</sub><sup>8</sup> (1/10) dx = <b>5/10 = 1/2</b></div>

<p><b>2) Buses every 15 minutes (Week 8 p.104–106):</b> Buses arrive at 7:00, 7:15, 7:30, 7:45… A passenger arrives at a uniformly distributed time between 7:00 and 7:30 (X ~ Uniform(0, 30), minutes past 7:00).</p>
<div class="model">(a) Waiting less than 5 min: passenger must arrive in (7:10–7:15) or (7:25–7:30):
    P{10 &lt; X &lt; 15} + P{25 &lt; X &lt; 30} = 5/30 + 5/30 = <b>1/3</b>
(b) Waiting more than 10 min: passenger must arrive in (7:00–7:05) or (7:15–7:20):
    P{0 &lt; X &lt; 5} + P{15 &lt; X &lt; 20} = 5/30 + 5/30 = <b>1/3</b></div>

<p><b>3) Recovering (a, b) from mean and variance (Week 10 p.1):</b> For W ~ Uniform(a, b), E[W] = 1 and Var(W) = 3. Find P{W &lt; 0}.</p>
<div class="model">(a + b)/2 = 1 ⇒ a + b = 2
(b − a)<sup>2</sup>/12 = 3 ⇒ (b − a)<sup>2</sup> = 36 ⇒ b − a = 6   (positive root since b &gt; a)
Solution: <b>a = −2, b = 4</b>  ⇒  P{W &lt; 0} = ∫<sub>−2</sub><sup>0</sup> (1/6) dw = 2/6 = <b>1/3</b></div>

<p><b>4) Bus stop — conditional probability (Week 10 p.83–84, Exercise 3):</b> You arrive at 10:00; the bus arrives uniformly between 10:00 and 10:30: X ~ Uniform(0, 30).</p>
<div class="model">(a) Wait more than 10 min: P{X &gt; 10} = 1 − F(10) = 1 − 10/30 = <b>2/3</b>
(b) If it has not arrived by 10:15 (X &gt; 15), wait at least 10 <i>more</i> min (X &gt; 25):
    P{X &gt; 25 | X &gt; 15} = P{X &gt; 25} / P{X &gt; 15} = (5/30) / (15/30) = <b>1/3</b></div>
<p><i>(not in the lecture notes) Comparison:</i> Initially "waiting &gt; 10 min" was 2/3, whereas after waiting 15 min, "waiting ≥ 10 more min" dropped to 1/3 — showing that <b>the Uniform distribution is NOT memoryless!</b> The remaining wait time behaves like Uniform(0, 15).</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>Variance denominator is 12:</b> Var(X) = (β − α)<sup>2</sup>/12; do not confuse it with (β − α)/12 or (β − α)<sup>2</sup>/4.</li>
<li><b>Conditional probability shortcut:</b> P{X &gt; 25 | X &gt; 15} = P{X &gt; 25}/P{X &gt; 15} = 5/15 = 1/3; Uniform is not memoryless, so this does NOT equal P{X &gt; 10} = 2/3!</li>
<li><b>Intervals extending beyond (α, β):</b> For X ~ U(α, β), if [c, d] extends outside (α, β), take the intersection: P{c &lt; X &lt; d} = [min(d,β) − max(c,α)] / (β − α).</li>
<li><b>Solving for a, b from E and Var:</b> (b − a)<sup>2</sup> = 12·Var(X) ⇒ b − a = √(12·Var(X)) (positive root); then a = E − (b−a)/2, b = E + (b−a)/2.</li>
</ul></div>
`;

  PT.content.concepts['5.2'] = [
    {
      q: 'What are the expected value and variance of X ~ Uniform(α, β)? (Week 8 p.99–101)',
      options: [
        'E[X] = (α + β)/2,  Var(X) = (β − α)<sup>2</sup>/12',
        'E[X] = (β − α)/2,  Var(X) = (β − α)<sup>2</sup>/12',
        'E[X] = (α + β)/2,  Var(X) = (β − α)/12',
        'E[X] = (α + β)/2,  Var(X) = (α + β)<sup>2</sup>/12',
      ],
      answer: 0,
      explain: 'E[X] is the midpoint (α+β)/2, and Var(X) is the squared length divided by 12: (β−α)<sup>2</sup>/12 (Week 8 p.100–101).',
    },
    {
      q: 'For W ~ Uniform(a, b) with E[W] = 1 and Var(W) = 3, what are the interval (a, b) and P{W &lt; 0}? (Week 10 p.1)',
      options: [
        '(−2, 4) and P{W &lt; 0} = 1/3',
        '(−1, 3) and P{W &lt; 0} = 1/4',
        '(−5, 7) and P{W &lt; 0} = 5/12',
        '(0, 2) and P{W &lt; 0} = 0',
      ],
      answer: 0,
      explain: 'a+b = 2 and (b−a)<sup>2</sup> = 36 ⇒ b−a = 6 ⇒ a = −2, b = 4. P{W &lt; 0} = (0 − (−2))/6 = 2/6 = 1/3.',
    },
    {
      q: 'Buses arrive every 15 min at 7:00, 7:15, 7:30…; a passenger arrives uniformly between 7:00 and 7:30. What is the probability of waiting less than 5 min? (Week 8 p.104–105)',
      options: ['1/3', '1/6', '1/2', '5/30 (not 5/15)'],
      answer: 0,
      explain: 'The passenger waits less than 5 min if arriving in (7:10–7:15) or (7:25–7:30): (5 + 5)/30 = 10/30 = 1/3. Counting only one interval gives 5/30 = 1/6 (wrong).',
    },
    {
      q: 'A bus arrives uniformly between 10:00 and 10:30 (X ~ U(0, 30)). If it has not arrived by 10:15, what is P{X &gt; 25 | X &gt; 15}, the probability of waiting at least 10 <i>more</i> min? (Week 10 p.83–84)',
      options: ['1/3', '2/3', '1/6', '1/2'],
      answer: 0,
      explain: 'P{X &gt; 25 | X &gt; 15} = P{X &gt; 25}/P{X &gt; 15} = (5/30)/(15/30) = 1/3. 2/3 is P{X &gt; 10} — Uniform is not memoryless!',
    },
    {
      q: 'For X ~ Uniform(0, 10), what are P{3 &lt; X &lt; 8} and P{X = 5}, respectively? (Week 8 p.102–103)',
      options: ['1/2 and 0', '1/2 and 1/10', '3/5 and 0', '4/10 and 1/10'],
      answer: 0,
      explain: 'P{3 &lt; X &lt; 8} = (8 − 3)/10 = 1/2. Since X is continuous, P{X = 5} = 0 (1/10 is the PDF height, not a point probability).',
    },
    {
      q: 'For X ~ Uniform(2, 6), what are F(8) and F(1), respectively?',
      options: ['1 and 0', '3/2 and −1/4', '1 and 1/4', '0 and 1'],
      answer: 0,
      explain: 'By definition of the CDF, F(a) = 1 for a ≥ β and F(a) = 0 for a ≤ α (Week 8 p.97). The formula (a−α)/(β−α) applies only when α &lt; a &lt; β.',
    },
    {
      q: 'If X ~ Uniform(0, 1), what is the distribution of Y = a + (b − a)X (b &gt; a)? (not in the lecture notes; linear transformation)',
      options: ['Uniform(a, b)', 'Uniform(0, b − a)', 'Uniform(a, b − a)', 'Normal(a, (b − a)<sup>2</sup>)'],
      answer: 0,
      explain: 'F<sub>Y</sub>(y) = P{X ≤ (y − a)/(b − a)} = (y − a)/(b − a) for a &lt; y &lt; b ⇒ Y ~ Uniform(a, b).',
    },
    {
      q: 'What is E[X<sup>2</sup>] for X ~ Uniform(0, 1)? (Week 8 p.101)',
      options: ['1/3', '1/4', '1/12', '1/2'],
      answer: 0,
      explain: 'E[X<sup>2</sup>] = (α<sup>2</sup> + αβ + β<sup>2</sup>)/3 = (0 + 0 + 1)/3 = 1/3. (Check: Var(X) = 1/3 − (1/2)<sup>2</sup> = 1/12.)',
    },
    {
      q: 'For X ~ Uniform(−3, 5), what is P{|X| &lt; 2}? (not in the lecture notes)',
      options: ['1/2', '1/4', '5/8', '3/8'],
      answer: 0,
      explain: '|X| &lt; 2 ⇔ −2 &lt; X &lt; 2, which lies inside (−3, 5). Length = 4, total length = 8 ⇒ P = 4/8 = 1/2.',
    },
    {
      q: 'For X ~ Uniform(0, 1), what is P{X &lt; 0.4 | X &lt; 0.8}?',
      options: ['1/2', '0.4', '0.32', '2/5'],
      answer: 0,
      explain: 'P{X &lt; 0.4 ∩ X &lt; 0.8} / P{X &lt; 0.8} = 0.4 / 0.8 = 1/2. Conditioning a Uniform RV on a subinterval yields a Uniform distribution on that subinterval.',
    },
  ];

  /* ===================================================================== 5.3 */
  PT.content.summaries['5.3'] = `
<h2>5.3 Normal Random Variable (Standardization, Z-Table, Reverse Use)</h2>
<p class="note">Lecture notes: Week 9 p.50–85; Week 10 p.41–42, 55 (repeated: Week 10 p.4–40). Z-table = Ross Table 5.1 (Week 9 p.61).</p>

<h3>Definition, linear transformation, and standardization (Week 9 p.50–60)</h3>
<p>Introduced by DeMoivre (1733) to approximate binomial probabilities and extended by Laplace (Central Limit Theorem, Week 9 p.52). For X ~ N(μ, σ<sup>2</sup>) (parameters: mean μ and variance σ<sup>2</sup>), the PDF is:</p>
<div class="model">f(x) = [ 1 / (√(2π)·σ) ] · exp( −(x − μ)<sup>2</sup> / (2σ<sup>2</sup>) ),     −∞ &lt; x &lt; ∞

Linear transformation (Week 9 p.53):
  X ~ N(μ, σ<sup>2</sup>)  ⇒  Y = aX + b ~ N(aμ + b, a<sup>2</sup>σ<sup>2</sup>)   (a ≠ 0)

Standardization (Week 9 p.54):
  Z = (X − μ) / σ  ~  N(0, 1)        (standard / unit normal RV; E[Z] = 0, Var(Z) = 1)
  Inverse transform:  X = μ + σ·Z    ⇒  E[X] = μ,  Var(X) = σ<sup>2</sup>

Standard normal CDF — Φ(x) (Week 9 p.58–60):
  Φ(x) = P{Z ≤ x} = (1/√(2π)) ∫<sub>−∞</sub><sup>x</sup> e<sup>−y²/2</sup> dy     (Table 5.1: for x ≥ 0)
  Symmetry (Eq. 4.1): Φ(−x) = 1 − Φ(x)   ⇔   P{Z ≤ −x} = P{Z &gt; x}
  General Normal CDF: F<sub>X</sub>(a) = P{X ≤ a} = Φ( (a − μ) / σ )
  Interval:           P{a &lt; X &lt; b} = Φ((b − μ)/σ) − Φ((a − μ)/σ)</div>

<h3>Worked examples from the lecture notes (forward use)</h3>
<p><b>1) X ~ N(300, 50<sup>2</sup>), P{X &gt; 362} (Week 9 p.63–65):</b></p>
<div class="model">z = (362 − 300) / 50 = 62 / 50 = 1.24
P{X &gt; 362} = P{Z &gt; 1.24} = 1 − Φ(1.24) = 1 − 0.8925 = <b>0.1075</b></div>

<p><b>2) X ~ N(μ = 3, σ<sup>2</sup> = 9) — watch out, σ = 3! (Week 9 p.71–77):</b></p>
<div class="model">(a) P{2 &lt; X &lt; 5} = P{−1/3 &lt; Z &lt; 2/3} = Φ(2/3) − [1 − Φ(1/3)]
    Table 5.1: Φ(0.67) + Φ(0.33) − 1 = 0.7486 + 0.6293 − 1 = <b>0.3779</b>
(b) P{X &gt; 0} = P{Z &gt; −1} = 1 − Φ(−1) = Φ(1) ≈ <b>0.8413</b>
(c) P{|X − 3| &gt; 6} = P{X &gt; 9} + P{X &lt; −3} = P{Z &gt; 2} + P{Z &lt; −2}
    = 2[1 − Φ(2)] = 2(1 − 0.9772) = <b>0.0456</b></div>

<p><b>3) Grading "on the curve" (Week 9 p.78–79):</b></p>
<div class="model">A (X &gt; μ+σ):          1 − Φ(1) ≈ 0.1587 (~16%)
B (μ &lt; X &lt; μ+σ):      Φ(1) − Φ(0) ≈ 0.3413 (~34%)
C (μ−σ &lt; X &lt; μ):      Φ(0) − Φ(−1) ≈ 0.3413 (~34%)
D (μ−2σ &lt; X &lt; μ−σ):   Φ(2) − Φ(1) ≈ 0.1359 (~14%)
F (X &lt; μ−2σ):         Φ(−2) ≈ 0.0228 (~2%)</div>

<p><b>4) Paternity suit / pregnancy duration (Week 9 p.80–81):</b> X ~ N(μ = 270, σ<sup>2</sup> = 100) ⇒ σ = 10 days.</p>
<div class="model">P{X &gt; 290 or X &lt; 240} = P{Z &gt; 2} + P{Z &lt; −3}
  = (1 − Φ(2)) + (1 − Φ(3)) = (1 − 0.9772) + (1 − 0.9987) = 0.0228 + 0.0013 = <b>0.0241</b></div>

<p><b>5) Binary transmission and channel noise (Week 9 p.82–83):</b> Signal +2 is sent for message 1, −2 for message 0; R = x + N, N ~ N(0, 1). Decision rule: R ≥ 0.5 ⇒ 1, R &lt; 0.5 ⇒ 0.</p>
<div class="model">P{error | message 1} = P{2 + N &lt; 0.5} = P{N &lt; −1.5} = 1 − Φ(1.5) = 1 − 0.9332 = <b>0.0668</b>
P{error | message 0} = P{−2 + N ≥ 0.5} = P{N ≥ 2.5} = 1 − Φ(2.5) = 1 − 0.9938 = <b>0.0062</b></div>

<h3>Normal Curve in Reverse (Week 9 p.66–70, 84–85; Week 10 p.41, 55)</h3>
<p>Given a probability (area) and asked for <b>x</b>: (1) find the left-tail area, (2) look up the closest probability <i>inside</i> Table 5.1 to read z (if area &lt; 0.5, look up 1 − area and negate z), (3) compute <b>x = μ + z·σ</b>.</p>
<div class="model">• N(40, 6<sup>2</sup>) (Week 9 p.66–70):
  (a) 45% area to the left: P{Z &lt; z} = 0.45 ⇒ Φ(|z|) = 0.55 ⇒ Table 5.1: Φ(0.13) = 0.5517 ⇒ z = −0.13
      x = 40 + 6(−0.13) = <b>39.22</b>
  (b) 14% area to the right ⇒ 0.86 to the left: Table 5.1: Φ(1.08) = 0.8599 ⇒ z = 1.08
      x = 40 + 6(1.08) = <b>46.48</b>

• Value at Risk — VAR (Week 9 p.84–85): Gain X ~ N(μ, σ<sup>2</sup>), loss −X ~ N(−μ, σ<sup>2</sup>).
  P{−X &gt; v} = 0.01 ⇒ 1 − Φ((v + μ)/σ) = 0.01 ⇒ Φ((v + μ)/σ) = 0.99 ⇒ (v + μ)/σ = 2.33
  <b>VAR = v = 2.33σ − μ</b>   (smallest VAR = largest μ − 2.33σ)

• Quality tolerance (Week 10 p.41): μ = 1.50, σ = 0.2; 1.50 ± d covers 95%:
  P{−1.96 &lt; Z &lt; 1.96} = 0.95 ⇒ d/0.2 = 1.96 ⇒ <b>d = 0.392</b>

• Salmon length (Week 10 p.55): μ = 70 cm, σ = 5 cm; [70 − c, 70 + c] covers 95%:
  P{Z ≤ c/5} = 0.975 ⇒ c/5 = 1.96 ⇒ <b>c = 9.8 cm</b></div>

<p><b>Lawyer's commute time (Week 10 p.42; solution not in the lecture notes):</b> Commute ~ N(24, 3.8<sup>2</sup>) min. Long trip (≥ 30 min): z = (30 − 24)/3.8 ≈ 1.58 ⇒ p = 1 − Φ(1.58) = 1 − 0.9429 = <b>0.0571</b>. <i>(not in the lecture notes)</i> (a) 2 of next 3 trips are long: Bin(3, p) ⇒ C(3,2)p<sup>2</sup>(1−p) ≈ <b>0.0092</b>; (b) 3rd long trip occurs on the 20th trip: NegBin ⇒ C(19,2)p<sup>3</sup>(1−p)<sup>17</sup> ≈ <b>0.0117</b>; (c) at least 1 long trip in 200 trips (Poisson λ = 200p ≈ 11.42): 1 − e<sup>−11.42</sup> ≈ <b>0.99999</b>.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>Do not divide by σ<sup>2</sup> instead of σ!</b> In N(3, 9), 9 is the <i>variance</i> (σ<sup>2</sup> = 9 ⇒ <b>σ = 3</b>). Week 9 p.71 and Week 9 p.80 (σ<sup>2</sup> = 100 ⇒ σ = 10) are classic exam traps!</li>
<li><b>Do not forget 1 − for right tails:</b> Table 5.1 always gives the <i>left-tail</i> area Φ(z) = P{Z ≤ z}. P{X &gt; a} = 1 − Φ((a − μ)/σ).</li>
<li><b>Symmetry for negative z:</b> Φ(−z) = 1 − Φ(z). E.g., P{Z &gt; −1} = 1 − Φ(−1) = Φ(1) = 0.8413 (not 1 − 0.8413!).</li>
<li><b>Two-sided 95% uses z = 1.96:</b> Leaving 95% in the middle leaves 2.5% in each tail ⇒ left area <b>0.975</b> ⇒ z = 1.96 (not 0.95 ⇒ 1.645!).</li>
<li><b>When given a right-tail area in reverse:</b> Convert to left-tail area via 1 − (right area) first (Week 9 p.69: right 0.14 ⇒ left 0.86 ⇒ z = +1.08).</li>
</ul></div>
`;

  PT.content.concepts['5.3'] = [
    {
      q: 'When computing the z-score for X ~ N(μ = 3, σ<sup>2</sup> = 9), what goes in the denominator? (Week 9 p.71–72)',
      options: ['σ = 3', 'σ<sup>2</sup> = 9', '√3', '9<sup>2</sup> = 81'],
      answer: 0,
      explain: 'The second parameter of the Normal distribution is the variance σ<sup>2</sup> = 9; standardization Z = (X − μ)/σ = (X − 3)/3 uses σ = √9 = 3.',
    },
    {
      q: 'If X ~ N(μ, σ<sup>2</sup>), what distribution does Y = aX + b (a ≠ 0) follow? (Week 9 p.53)',
      options: [
        'N(aμ + b, a<sup>2</sup>σ<sup>2</sup>)',
        'N(aμ + b, aσ<sup>2</sup>)',
        'N(aμ + b, a<sup>2</sup>σ<sup>2</sup> + b)',
        'N(aμ, a<sup>2</sup>σ<sup>2</sup>)',
      ],
      answer: 0,
      explain: 'A linear transformation of a normal RV is still normal, with mean aμ + b and variance a<sup>2</sup>σ<sup>2</sup> (+b does not affect variance).',
    },
    {
      q: 'For X ~ N(300, 50<sup>2</sup>), what is P{X &gt; 362}? (Φ(1.24) = 0.8925; Week 9 p.63–64)',
      options: ['0.1075', '0.8925', '0.1240', '0.3925'],
      answer: 0,
      explain: 'z = (362 − 300)/50 = 1.24; right tail P{Z &gt; 1.24} = 1 − Φ(1.24) = 1 − 0.8925 = 0.1075.',
    },
    {
      q: 'For X ~ N(3, σ<sup>2</sup> = 9), what is P{X &gt; 0}? (Φ(1) = 0.8413; Week 9 p.74)',
      options: ['0.8413', '0.1587', '0.6293', '0.5000'],
      answer: 0,
      explain: 'P{X &gt; 0} = P{Z &gt; (0 − 3)/3} = P{Z &gt; −1} = 1 − Φ(−1) = Φ(1) = 0.8413. 0.1587 is P{X &lt; 0}.',
    },
    {
      q: 'For X ~ N(3, σ<sup>2</sup> = 9), what is P{|X − 3| &gt; 6}? (Φ(2) = 0.9772; Week 9 p.76)',
      options: ['0.0456', '0.0228', '0.9544', '0.9772'],
      answer: 0,
      explain: '|X − 3| &gt; 6 ⇔ |Z| &gt; 2 ⇒ P{Z &gt; 2} + P{Z &lt; −2} = 2[1 − Φ(2)] = 2(0.0228) = 0.0456. 0.0228 is only a single tail.',
    },
    {
      q: 'Reverse use (Week 9 p.66–69): For X ~ N(40, 6<sup>2</sup>), what value x leaves 14% of the area to its right? (Φ(1.08) = 0.8599)',
      options: ['46.48', '33.52', '40.86', '48.40'],
      answer: 0,
      explain: '0.14 to the right ⇒ 0.86 to the left ⇒ z = +1.08 ⇒ x = 40 + 6(1.08) = 46.48. 33.52 comes from mistakenly using negative z (−1.08).',
    },
    {
      q: 'Reverse use (Week 9 p.67): For X ~ N(40, 6<sup>2</sup>), what value x leaves 45% of the area to its left? (Φ(0.13) = 0.5517)',
      options: ['39.22', '40.78', '36.70', '39.87'],
      answer: 0,
      explain: 'Left area 0.45 &lt; 0.5 means z is negative: Φ(|z|) = 1 − 0.45 = 0.55 ⇒ |z| ≈ 0.13 ⇒ z = −0.13 ⇒ x = 40 + 6(−0.13) = 39.22.',
    },
    {
      q: 'In the paternity suit example (Week 9 p.80–81) with X ~ N(270, σ<sup>2</sup> = 100), what is P{X &gt; 290 or X &lt; 240}? (Φ(2) = 0.9772, Φ(3) = 0.9987)',
      options: ['0.0241', '0.0456', '0.0026', '0.9759'],
      answer: 0,
      explain: 'σ = 10; P{Z &gt; 2} + P{Z &lt; −3} = (1 − 0.9772) + (1 − 0.9987) = 0.0228 + 0.0013 = 0.0241.',
    },
    {
      q: 'Measurements follow N(1.50, 0.2<sup>2</sup>). What must d be so that the tolerance interval 1.50 ± d covers 95% of measurements? (Week 10 p.41)',
      options: ['0.392', '0.329', '0.196', '0.0784'],
      answer: 0,
      explain: '95% in the middle ⇒ 5% in both tails combined ⇒ 2.5% per tail ⇒ Φ(1.96) = 0.975 ⇒ d = 1.96 × 0.2 = 0.392. 0.329 comes from erroneously using z = 1.645 (one-sided).',
    },
    {
      q: 'Value at Risk (VAR · Week 9 p.84–85): If gain is X ~ N(μ, σ<sup>2</sup>), what is the formula for v = VAR such that the loss exceeds v with probability 1%? (Φ(2.33) = 0.99)',
      options: ['v = 2.33σ − μ', 'v = μ + 2.33σ', 'v = μ − 2.33σ', 'v = 2.33σ<sup>2</sup> − μ'],
      answer: 0,
      explain: 'Loss −X ~ N(−μ, σ<sup>2</sup>). P{−X &gt; v} = 1 − Φ((v + μ)/σ) = 0.01 ⇒ (v + μ)/σ = 2.33 ⇒ v = 2.33σ − μ.',
    },
    {
      q: 'Which of the following are true for the standard normal distribution? (Week 9 p.58–60)',
      options: [
        'Φ(−z) = 1 − Φ(z)',
        'P{Z &gt; −z} = Φ(z)',
        'P{−z &lt; Z &lt; z} = 2Φ(z) − 1   (z &gt; 0)',
        'Φ(0) = 0',
      ],
      answer: [0, 1, 2],
      explain: 'By symmetry, Φ(−z) = 1 − Φ(z), P{Z &gt; −z} = Φ(z), and P{|Z| &lt; z} = Φ(z) − (1 − Φ(z)) = 2Φ(z) − 1. Φ(0) = 0.5, not 0!',
    },
  ];

  /* ===================================================================== 5.4 */
  PT.content.summaries['5.4'] = `
<h2>5.4 Normal Approximation to the Binomial (DeMoivre–Laplace &amp; Continuity Correction)</h2>
<p class="note">Lecture notes: Week 10 p.43–59, 76, 85–87.</p>

<h3>DeMoivre–Laplace Limit Theorem (Week 10 p.43–46)</h3>
<p>Let S<sub>n</sub> ~ Binomial(n, p) (n independent trials, success probability p). With mean μ = np and variance σ<sup>2</sup> = np(1 − p), its standardized version converges to a standard normal as n → ∞:</p>
<div class="model">P{ a ≤ (S<sub>n</sub> − np) / √(np(1 − p)) ≤ b }  →  Φ(b) − Φ(a)     (n → ∞)

When is it accurate? (Week 10 p.45):
  • Normal approximation:  np(1 − p) ≥ 10   (n large, p moderate; Figure 5.6)
  • Poisson approximation: n large, p small (λ = np moderate/small)</div>

<h3>Continuity correction (Week 10 p.48)</h3>
<p>The Binomial is a discrete distribution taking <i>integer</i> values, whereas the Normal is continuous. Each integer i occupies a bar of width <b>(i − 0.5, i + 0.5)</b> on the continuous axis. Thus, before switching to the normal approximation, we shift endpoints by <b>±0.5</b>:</p>
<div class="model">P{X = i}       ≈ P{i − 0.5 &lt; Y &lt; i + 0.5}
P{a ≤ X ≤ b}   ≈ P{a − 0.5 &lt; Y &lt; b + 0.5}
P{X ≤ k}       ≈ P{Y &lt; k + 0.5}          P{X &lt; k} = P{X ≤ k − 1} ≈ P{Y &lt; k − 0.5}
P{X ≥ k}       ≈ P{Y &gt; k − 0.5}          P{X &gt; k} = P{X ≥ k + 1} ≈ P{Y &gt; k + 0.5}
  (where Y ~ N(np, np(1 − p)))</div>
<p>Rule of thumb: If the event <b>includes</b> integer k, expand outward by 0.5 to enclose k; if it <b>excludes</b> k, shrink inward by 0.5 to leave k out.</p>

<h3>Worked examples from the lecture notes</h3>
<p><b>1) 40 fair coin tosses — P{X = 20} (Week 10 p.47–49):</b> X ~ Bin(40, 1/2), μ = 20, σ = √10 ≈ 3.1623.</p>
<div class="model">P{X = 20} ≈ P{19.5 &lt; Y &lt; 20.5} = P{−0.5/√10 &lt; Z &lt; 0.5/√10}
          ≈ P{−0.16 &lt; Z &lt; 0.16} = Φ(0.16) − Φ(−0.16) = 2(0.5636) − 1 = <b>0.1272</b>
Exact Binomial value: C(40, 20)·(1/2)<sup>40</sup> ≈ <b>0.1254</b></div>

<p><b>2) University enrollment (Week 10 p.50–51):</b> 450 students are admitted, and each enrolls independently with probability p = 0.3. Probability that more than 150 students enroll, P{X &gt; 150}?</p>
<div class="model">μ = 450(0.3) = 135,   σ = √(450·0.3·0.7) = √94.5 ≈ 9.7211
P{X &gt; 150} = P{X ≥ 151} ≈ P{Y ≥ 150.5} = P{Z ≥ (150.5 − 135)/9.7211}
           ≈ P{Z ≥ 1.59} = 1 − Φ(1.59) = 1 − 0.9441 = <b>0.0559</b> (under 6%)</div>

<p><b>3) Cholesterol diet trial (Week 10 p.52–53):</b> 100 subjects; if the diet has no effect, p = 1/2. The diet is approved if at least 65% (X ≥ 65) show a reduction:</p>
<div class="model">μ = 50,  σ = √(100·0.5·0.5) = 5
P{X ≥ 65} ≈ P{Y ≥ 64.5} = P{Z ≥ (64.5 − 50)/5} = P{Z ≥ 2.9} = 1 − Φ(2.9) = <b>0.0019</b></div>

<p><b>4) New York smoking ban poll (Week 10 p.54, 58–59):</b> 52% of the population favors the ban (large N ⇒ hypergeometric ≈ Bin(n, 0.52)). P{S<sub>n</sub> &gt; 0.5n}?</p>
<div class="model">σ = √(n·0.52·0.48) ≈ 0.5√n  ⇒  (0.5n − 0.52n) / (0.5√n) = −0.04√n
P{S<sub>n</sub> &gt; 0.5n} ≈ Φ(0.04√n):
  (a) n = 11:   Φ(0.1328) ≈ <b>0.5528</b>
  (b) n = 101:  Φ(0.4020) ≈ <b>0.6562</b>
  (c) n = 1001: Φ(1.2665) ≈ <b>0.8973</b>
Require this probability &gt; 0.95 ⇒ 0.04√n &gt; 1.645 ⇒ n ≥ 1691.27 ⇒ at least <b>n = 1692</b></div>

<p><b>5) Catching salmon — Normal + Binomial + Normal approximation (Week 10 p.56–57):</b> Length ~ N(70, 5<sup>2</sup>). p = P{65 ≤ X ≤ 78} = Φ(1.6) − Φ(−1) = 0.7865. Out of 10 salmon, Y ~ Bin(10, 0.7865):</p>
<div class="model">• Poisson approximation (p.56): P{Y = 3} ≈ e<sup>−7.865</sup>·7.865<sup>3</sup>/3! ≈ <b>0.0311</b>
• Normal approximation (p.57): μ = 7.865, σ = √(10·0.7865·0.2135) ≈ 1.296
  P{Y &gt; 3} ≈ P{Y ≥ 3.5} = P{Z &gt; (3.5 − 7.865)/1.296} = P{Z &gt; −3.37} = <b>0.9996</b>
  <span class="muted">(Note: here np(1−p) = 1.68 &lt; 10 so the normal approximation is rough; also P{Y &gt; 3} = P{Y ≥ 4} uses continuity correction 3.5.)</span></div>

<p><b>6) 1000 fair die rolls — Bin(1000, 1/6) and conditional Bin(800, 1/5) (Week 10 p.85–87, Exercise 4):</b></p>
<div class="model">(a) Number of 6's between 150 and 200 (inclusive): Y ~ Bin(1000, 1/6)
    μ = 1000/6 ≈ 166.67,   σ = √(1000·(1/6)·(5/6)) = √(5000/36) ≈ 11.7851
    P{150 ≤ Y ≤ 200} ≈ P{149.5 &lt; X &lt; 200.5}
      = P{−1.46 &lt; Z &lt; 2.87} = Φ(2.87) + Φ(1.46) − 1 = 0.9979 + 0.9279 − 1 = <b>0.9258</b>

(b) Given 6 occurred exactly 200 times, each of the remaining <b>800</b> rolls is equally likely from {1,2,3,4,5}:
    Y<sub>5</sub> ~ Bin(800, <b>1/5</b>)   ⇒  μ = 160,  σ = √(800·(1/5)·(4/5)) = √128 ≈ 11.3137
    P{Y<sub>5</sub> &lt; 150} = P{Y<sub>5</sub> ≤ 149} ≈ P{X ≤ 149.5}
      = P{Z &lt; (149.5 − 160)/11.3137} = P{Z &lt; −0.93} = 1 − Φ(0.93) = 1 − 0.8238 = <b>0.1762</b></div>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>Strict &lt; vs. ≤ is CRITICAL in continuity correction!</b> Use <b>149.5</b> for P{X &lt; 150} (150 excluded), <b>150.5</b> for P{X ≤ 150} (150 included), <b>150.5</b> for P{X &gt; 150}, and <b>149.5</b> for P{X ≥ 150}.</li>
<li><b>P{X = k} is NOT zero!</b> Binomial is discrete: with continuity correction, approximate it by P{k − 0.5 &lt; Y &lt; k + 0.5} (Week 10 p.48).</li>
<li><b>Do not forget the square root for σ:</b> σ = √(np(1−p)); np(1−p) is the variance, not the standard deviation!</li>
<li><b>Conditional die example (Week 10 p.87):</b> If 6 occurs 200 times, the probability of rolling a 5 on each of the remaining n = <b>800</b> rolls is <b>1/5</b>, not 1/6!</li>
<li><b>Poisson vs. Normal?</b> Use Normal when np(1−p) ≥ 10; use Poisson when n is large and p is very small (small np) (Week 10 p.45).</li>
</ul></div>
`;

  PT.content.concepts['5.4'] = [
    {
      q: 'According to the lecture notes (Week 10 p.45), under what condition is the normal approximation to the Binomial distribution generally good?',
      options: ['np(1 − p) ≥ 10', 'np ≤ 5', 'n ≥ 10 and p ≤ 0.01', 'p must equal 0.5'],
      answer: 0,
      explain: 'Lecture notes (Week 10 p.45): "The normal approximation will, in general, be quite good for values of n satisfying np(1 − p) ≥ 10." When n is large and p is very small, the Poisson approximation is preferred.',
    },
    {
      q: 'For discrete X ~ Bin(n, p), which continuous probability approximates P{X &gt; 150} using the continuity correction? (Week 10 p.51)',
      options: ['P{Y ≥ 150.5}', 'P{Y ≥ 149.5}', 'P{Y ≥ 150}', 'P{Y ≥ 151.5}'],
      answer: 0,
      explain: 'X &gt; 150 ⇔ X ≥ 151 (150 excluded, 151 included). To include 151 and exclude 150, the cutoff is 150.5.',
    },
    {
      q: 'With continuity correction, which cutoff is used for P{X ≥ 65} (cholesterol diet, Week 10 p.53)?',
      options: ['64.5 (P{Y ≥ 64.5})', '65.5 (P{Y ≥ 65.5})', '65 (P{Y ≥ 65})', '64 (P{Y ≥ 64})'],
      answer: 0,
      explain: 'Because 65 is included, we must capture the entire bar [64.5, 65.5] representing 65 ⇒ Y ≥ 64.5.',
    },
    {
      q: 'With continuity correction, what interval approximates P{150 ≤ Y ≤ 200} (1000 die rolls, Week 10 p.86)?',
      options: ['P{149.5 &lt; X &lt; 200.5}', 'P{150.5 &lt; X &lt; 199.5}', 'P{149.5 &lt; X &lt; 199.5}', 'P{150 &lt; X &lt; 200}'],
      answer: 0,
      explain: 'Since both 150 and 200 are included ("inclusively"), extend the lower bound down by 0.5 (149.5) and the upper bound up by 0.5 (200.5).',
    },
    {
      q: 'In 40 fair coin tosses, how is P{X = 20} approximated using the normal approximation? (Week 10 p.47–48)',
      options: [
        'P{19.5 &lt; Y &lt; 20.5} ≈ Φ(0.16) − Φ(−0.16) = 0.1272',
        '0, because the normal distribution is continuous',
        'P{20 &lt; Y &lt; 20.5} ≈ 0.0636',
        'P{19 &lt; Y &lt; 21} ≈ 0.2510',
      ],
      answer: 0,
      explain: 'The discrete event P{X = 20} is approximated by the continuous interval [19.5, 20.5]: ±0.5/√10 ≈ ±0.16 ⇒ 2Φ(0.16) − 1 = 0.1272 (exact value 0.1254).',
    },
    {
      q: 'In 1000 fair die rolls, it is known that 6 appeared exactly 200 times. When finding the probability that 5 appears fewer than 150 times, what distribution does Y<sub>5</sub> follow? (Week 10 p.85, 87)',
      options: [
        'Binomial(n = 800, p = 1/5)',
        'Binomial(n = 800, p = 1/6)',
        'Binomial(n = 1000, p = 1/6)',
        'Binomial(n = 1000, p = 1/5)',
      ],
      answer: 0,
      explain: 'Removing the 200 rolls that landed on 6 leaves 800 rolls, each equally likely to be in {1,2,3,4,5} ⇒ p = 1/5, n = 800.',
    },
    {
      q: 'In the conditional die example above (Y<sub>5</sub> ~ Bin(800, 1/5)), what is the normal approximation to P{Y<sub>5</sub> &lt; 150}? (Φ(0.93) = 0.8238; Week 10 p.87)',
      options: ['0.1762', '0.8238', '0.1977', '0.1587'],
      answer: 0,
      explain: 'μ = 160, σ = √(800·0.2·0.8) = √128 ≈ 11.3137. P{Y<sub>5</sub> &lt; 150} ≈ P{X ≤ 149.5} ⇒ z = −10.5/11.3137 ≈ −0.93 ⇒ 1 − Φ(0.93) = 0.1762.',
    },
    {
      q: 'In the cholesterol diet example (n = 100, p = 0.5), what are the z-score and probability for P{X ≥ 65}? (Φ(2.90) = 0.9981; Week 10 p.52–53)',
      options: [
        'z = 2.90 and P ≈ 0.0019',
        'z = 3.00 and P ≈ 0.0013',
        'z = 3.10 and P ≈ 0.0010',
        'z = 2.90 and P ≈ 0.9981',
      ],
      answer: 0,
      explain: 'μ = 50, σ = 5; with continuity correction, (64.5 − 50)/5 = 2.90 ⇒ 1 − Φ(2.90) = 0.0019. z = 3.00 omits the correction, and z = 3.10 applies it in the wrong direction (+0.5).',
    },
    {
      q: 'In the New York smoking ban poll (p = 0.52; Week 10 p.54, 59), what is the minimum sample size n needed so that the probability exceeds 0.95 that more than 50% of the sample favors the ban? (Φ(1.645) = 0.95)',
      options: ['1692', '1001', '2401', '846'],
      answer: 0,
      explain: 'Φ(0.04√n) &gt; 0.95 ⇒ 0.04√n &gt; 1.645 ⇒ n &gt; (1.645/0.04)<sup>2</sup> ≈ 1691.27 ⇒ at least n = 1692.',
    },
    {
      q: 'In the university enrollment example (n = 450, p = 0.3; Week 10 p.50–51), what are μ and σ approximately?',
      options: [
        'μ = 135,  σ = √94.5 ≈ 9.72',
        'μ = 135,  σ = 94.5',
        'μ = 150,  σ = √94.5 ≈ 9.72',
        'μ = 135,  σ = √135 ≈ 11.62',
      ],
      answer: 0,
      explain: 'μ = np = 450(0.3) = 135; σ = √(np(1−p)) = √(450·0.3·0.7) = √94.5 ≈ 9.7211. 94.5 is the variance!',
    },
  ];

  /* ===================================================================== 5.5 */
  PT.content.summaries['5.5'] = `
<h2>5.5 Exponential Random Variable and Memorylessness</h2>
<p class="note">Lecture notes: Week 10 p.60–77, 89–90 (including Laplace / double exponential: Week 10 p.73–74).</p>

<h3>Definition, PDF, CDF, E[X], and Var(X) (Week 10 p.60–64)</h3>
<p>To model the waiting time until an event occurs (earthquakes, time between calls, component lifetimes, etc.), we use <b>Exponential(λ)</b> (with rate parameter λ &gt; 0):</p>
<div class="model">PDF:             f(x) = λe<sup>−λx</sup>   (x ≥ 0),   0 (x &lt; 0)
CDF:             F(a) = P{X ≤ a} = 1 − e<sup>−λa</sup>   (a ≥ 0)
Right tail:      P{X &gt; a} = 1 − F(a) = e<sup>−λa</sup>   (a ≥ 0)
Interval:        P{a &lt; X &lt; b} = e<sup>−λa</sup> − e<sup>−λb</sup>

Moment recursion (Week 10 p.62): E[X<sup>n</sup>] = (n / λ)·E[X<sup>n−1</sup>]
Expected value:  E[X] = 1 / λ         (mean = reciprocal of λ!)
Second moment:   E[X<sup>2</sup>] = 2 / λ<sup>2</sup>
Variance:        Var(X) = 1 / λ<sup>2</sup> = (E[X])<sup>2</sup>   (standard deviation σ = 1/λ = E[X])</div>

<h3>Memoryless property (Week 10 p.67–72)</h3>
<p>A nonnegative random variable X is said to be <b>memoryless</b> if for all s, t ≥ 0:</p>
<div class="model">P{X &gt; s + t | X &gt; t} = P{X &gt; s}     (Eq. 5.1)
Equivalent: P{X &gt; s + t} = P{X &gt; s}·P{X &gt; t}     (Eq. 5.2)</div>
<p>Since e<sup>−λ(s+t)</sup> = e<sup>−λs</sup>·e<sup>−λt</sup>, the exponential distribution is memoryless. Moreover (Week 10 p.68), <b>the exponential distribution is the ONLY continuous memoryless distribution!</b> (Among discrete distributions, the unique memoryless one is the Geometric.)</p>
<p>Meaning: If a component has lasted t units of time, its remaining lifetime has the <b>exact same distribution</b> as that of a brand-new component — it does not "age".</p>

<h3>Laplace (Double Exponential) Distribution (Week 10 p.73–74)</h3>
<p>A random variable that is equally likely (probability 1/2) to be positive or negative and whose absolute value is Exponential(λ) has the <b>Laplace (double exponential)</b> distribution:</p>
<div class="model">PDF:   f(x) = (1/2) λ e<sup>−λ|x|</sup>,      −∞ &lt; x &lt; ∞   (λ &gt; 0)
CDF:   F(x) = (1/2) e<sup>λx</sup>             (x &lt; 0)
            = 1 − (1/2) e<sup>−λx</sup>        (x ≥ 0)
<span class="muted">(not in the lecture notes) By symmetry, E[X] = 0; E[X<sup>2</sup>] = E[|X|<sup>2</sup>] = 2/λ<sup>2</sup> ⇒ Var(X) = 2/λ<sup>2</sup>.</span></div>

<h3>Worked examples from the lecture notes</h3>
<p><b>1) Telephone call length (Week 10 p.65–66):</b> Call duration X ~ Exp(λ = 1/10) (mean 10 min).</p>
<div class="model">(a) P{X &gt; 10} = e<sup>−10·(1/10)</sup> = e<sup>−1</sup> ≈ <b>0.368</b> (0.3679)
(b) P{10 &lt; X &lt; 20} = F(20) − F(10) = e<sup>−1</sup> − e<sup>−2</sup> ≈ <b>0.233</b> (0.2325)</div>

<p><b>2) Two clerks at the post office (Week 10 p.69–70):</b> When Mr. Smith arrives, Ms. Jones and Mr. Brown are being served by two clerks; Smith will go to whichever clerk finishes first. Service times are independent Exp(λ). Probability that Smith is the last of the three to leave?</p>
<div class="model">At the moment Smith begins service, the remaining service time of the other customer is still Exp(λ)
by memorylessness — just as if they had started at that instant! By symmetry, the probability that Smith
finishes after the other customer is exactly <b>1/2</b>.</div>

<p><b>3) Car battery (Week 10 p.71–72):</b> Lifetime ~ Exp(mean 10,000 miles) ⇒ in thousands of miles, λ = 1/10. Probability of completing a 5,000-mile trip without replacing the battery?</p>
<div class="model">By memorylessness, we do not need to know how many miles the battery has already been used:
P{remaining life &gt; 5} = e<sup>−5/10</sup> = e<sup>−1/2</sup> ≈ <b>0.607</b> (0.6065)
If the lifetime were not exponential: P{X &gt; t + 5 | X &gt; t} = [1 − F(t + 5)] / [1 − F(t)] would require knowing t!</div>

<p><b>4) Electrical switch — Exp + Binomial + Normal + Geometric (Week 10 p.75–77):</b> Switch lifetime T ~ Exp(E[T] = 2 years) ⇒ λ = 1/2 = 0.5. Probability of failure within 1 year is p = P{T ≤ 1} = 1 − e<sup>−0.5</sup> ≈ <b>0.3935</b>.</p>
<div class="model">(a) At most 1 of 5 independent switches fails in year 1: X ~ Bin(5, 0.3935)
    P{X ≤ 1} = (1 − 0.3935)<sup>5</sup> + 5(0.3935)(1 − 0.3935)<sup>4</sup> ≈ <b>0.3483</b>
    <span class="muted">(Note: Week 10 p.75 slide prints 0.3395; exact calculation gives 0.3483.)</span>
(b) More than 50 of 100 switches fail: μ = 39.35, σ = √(100·0.3935·0.6065) ≈ <b>4.885</b>
    (Week 10 p.76 slide uses σ ≈ 4.93 to get z = (50.5 − 39.35)/4.93 ≈ 2.26 ⇒ 1 − Φ(2.26) = <b>0.0119</b>;
    exact σ = 4.885 gives z ≈ 2.28 ⇒ 1 − Φ(2.28) = <b>0.0113</b>.)
(c) Expected number of systems inspected until the first defective switch (Geometric):
    E = 1 / p = 1 / 0.3935 ≈ <b>2.54</b></div>

<p><b>5) Interarrival time between Poisson calls (Week 10 p.89–90, Exercise 6):</b> Calls arrive at rate λ = 6 per hour (Poisson process) ⇒ time between consecutive calls X ~ Exp(λ = 6) hours. Probability of waiting more than 15 minutes (1/4 hour):</p>
<div class="model">P{X &gt; 1/4} = ∫<sub>1/4</sub><sup>∞</sup> 6e<sup>−6x</sup> dx = e<sup>−6·(1/4)</sup> = e<sup>−1.5</sup> ≈ <b>0.2231</b> (0.223 in the notes)</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>Do not confuse λ with the mean 1/λ!</b> "Mean lifetime is 2 years" means <b>λ = 1/2 = 0.5</b>, NOT λ = 2 (Week 10 p.75)!</li>
<li><b>Match time units:</b> If rate is λ = 6 per hour and the question gives "15 minutes", convert to <b>1/4 hour</b>, not 15 (Week 10 p.90); otherwise you get e<sup>−90</sup>!</li>
<li><b>P{X &gt; a} = e<sup>−λa</sup>, P{X ≤ a} = 1 − e<sup>−λa</sup>:</b> Do not swap the right and left tails!</li>
<li><b>Memorylessness uses &gt;:</b> P{X &gt; s + t | X &gt; t} = P{X &gt; s}. Uniform and Normal are NOT memoryless!</li>
<li><b>1/2 factor in Laplace PDF:</b> To integrate to 1 over (−∞, ∞), f(x) = <b>(1/2)</b>λe<sup>−λ|x|</sup> (Week 10 p.73).</li>
</ul></div>
`;

  PT.content.concepts['5.5'] = [
    {
      q: 'What are E[X] and Var(X) for X ~ Exponential(λ)? (Week 10 p.61–63)',
      options: [
        'E[X] = 1/λ,  Var(X) = 1/λ<sup>2</sup>',
        'E[X] = λ,  Var(X) = λ',
        'E[X] = 1/λ,  Var(X) = 1/λ',
        'E[X] = 1/λ,  Var(X) = 2/λ<sup>2</sup>',
      ],
      answer: 0,
      explain: 'E[X] = 1/λ, E[X<sup>2</sup>] = 2/λ<sup>2</sup> ⇒ Var(X) = 2/λ<sup>2</sup> − 1/λ<sup>2</sup> = 1/λ<sup>2</sup>. The variance equals the square of the mean.',
    },
    {
      q: 'If an electrical switch has an exponential lifetime with <b>mean 2 years</b>, what are λ and P{T ≤ 1}, the probability of failure within 1 year? (Week 10 p.75)',
      options: [
        'λ = 0.5 and 1 − e<sup>−0.5</sup> ≈ 0.3935',
        'λ = 2 and 1 − e<sup>−2</sup> ≈ 0.8647',
        'λ = 0.5 and e<sup>−0.5</sup> ≈ 0.6065',
        'λ = 2 and e<sup>−2</sup> ≈ 0.1353',
      ],
      answer: 0,
      explain: 'E[T] = 1/λ = 2 ⇒ λ = 0.5. Failure probability is the left tail F(1) = 1 − e<sup>−0.5</sup> ≈ 0.3935 (e<sup>−0.5</sup> is the survival probability).',
    },
    {
      q: 'For a phone call lasting X ~ Exp(λ = 1/10) min, what is P{10 &lt; X &lt; 20}? (Week 10 p.65–66)',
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
      q: 'Which equation expresses the memoryless property (Eq. 5.1–5.2 · Week 10 p.67–68)?',
      options: [
        'P{X &gt; s + t | X &gt; t} = P{X &gt; s}  (for all s, t ≥ 0)',
        'P{X &lt; s + t | X &lt; t} = P{X &lt; s}',
        'P{X &gt; s + t} = P{X &gt; s} + P{X &gt; t}',
        'E[X | X &gt; t] = E[X] − t',
      ],
      answer: 0,
      explain: 'Eq. 5.1: P{X &gt; s + t | X &gt; t} = P{X &gt; s} ⇔ P{X &gt; s + t} = P{X &gt; s}·P{X &gt; t}. Also, E[X | X &gt; t] = t + E[X], not E[X] − t.',
    },
    {
      q: 'In the post office example (Week 10 p.69–70), two clerks serve Jones and Brown for independent Exp(λ) times; Smith waits and takes the first free clerk. What is the probability that Smith is the last of the three to leave?',
      options: ['1/2', '1/3', '2/3', '1 − e<sup>−1</sup>'],
      answer: 0,
      explain: 'When Smith starts service, by memorylessness the remaining service time of the other customer is again Exp(λ). By symmetry, Smith finishes last with probability 1/2.',
    },
    {
      q: 'A car battery\'s lifetime is Exp(mean 10,000 miles). Even if it is known to have been used for 8,000 miles already, what is the probability it lasts through a 5,000-mile trip? (Week 10 p.71–72)',
      options: ['e<sup>−0.5</sup> ≈ 0.6065', 'e<sup>−1.3</sup> ≈ 0.2725', '1 − e<sup>−0.5</sup> ≈ 0.3935', 'Cannot be found; prior mileage affects it'],
      answer: 0,
      explain: 'Because the exponential distribution is memoryless, the prior 8,000 miles do not affect remaining lifetime: P{X &gt; 8 + 5 | X &gt; 8} = P{X &gt; 5} = e<sup>−5/10</sup> = e<sup>−0.5</sup> ≈ 0.6065.',
    },
    {
      q: 'Calls arrive at a switchboard as a Poisson process at rate λ = 6 per hour. What is the probability of waiting <b>more than 15 minutes</b> between two consecutive calls? (Week 10 p.89–90)',
      options: ['e<sup>−1.5</sup> ≈ 0.2231', 'e<sup>−90</sup> ≈ 0', '1 − e<sup>−1.5</sup> ≈ 0.7769', 'e<sup>−6/15</sup> ≈ 0.6703'],
      answer: 0,
      explain: 'Interarrival time X ~ Exp(6) hours. 15 minutes = 1/4 hour ⇒ P{X &gt; 1/4} = e<sup>−6·(1/4)</sup> = e<sup>−1.5</sup> ≈ 0.2231.',
    },
    {
      q: 'What are the PDF and the CDF for x &lt; 0 of the Laplace (double exponential) distribution? (Week 10 p.73–74)',
      options: [
        'f(x) = (1/2)λe<sup>−λ|x|</sup>,  F(x) = (1/2)e<sup>λx</sup> (x &lt; 0)',
        'f(x) = λe<sup>−λ|x|</sup>,  F(x) = e<sup>λx</sup> (x &lt; 0)',
        'f(x) = (1/2)λe<sup>−λx</sup>,  F(x) = 1 − e<sup>−λx</sup> (x &lt; 0)',
        'f(x) = (1/2)λe<sup>−λ|x|</sup>,  F(x) = 1 − (1/2)e<sup>−λx</sup> (x &lt; 0)',
      ],
      answer: 0,
      explain: 'Week 10 p.73–74: f(x) = (1/2)λe<sup>−λ|x|</sup> (−∞ &lt; x &lt; ∞); F(x) = (1/2)e<sup>λx</sup> for x &lt; 0, and F(x) = 1 − (1/2)e<sup>−λx</sup> for x ≥ 0.',
    },
    {
      q: 'Which statement is true about continuous distributions with the memoryless property? (Week 10 p.68)',
      options: [
        'The exponential distribution is the unique continuous memoryless distribution',
        'Both the exponential and uniform distributions are memoryless',
        'Both the exponential and normal distributions are memoryless',
        'No continuous distribution can satisfy the memoryless property',
      ],
      answer: 0,
      explain: 'Week 10 p.68: "not only is the exponential distribution memoryless, but it is also the unique [continuous] distribution possessing this property."',
    },
    {
      q: 'What is the median m (satisfying P{X ≤ m} = 1/2) of X ~ Exp(λ)? (not in the lecture notes)',
      options: ['(ln 2) / λ ≈ 0.693 / λ', '1 / λ', '1 / (2λ)', 'λ · ln 2'],
      answer: 0,
      explain: '1 − e<sup>−λm</sup> = 1/2 ⇒ e<sup>−λm</sup> = 1/2 ⇒ m = (ln 2)/λ ≈ 0.693/λ. Because the distribution is right-skewed, the median is smaller than the mean (1/λ).',
    },
  ];

  /* ============================================================ Cheatsheet */
  PT.content.cheatsheet += `
<section class="cheat-sec" data-cat="ch5">
<h2>Chapter 5 · Continuous Random Variables <span class="cheat-badge">5.1 – 5.5</span></h2>
<div class="cheat-grid">
  <div class="cheat-card">
    <div class="cheat-label">5.1 PDF, CDF &amp; Moments</div>
    <div class="cheat-math">
      $f(x) \\ge 0, \\quad \\displaystyle\\int_{-\\infty}^\\infty f(x)\\,dx = 1, \\quad P\\{X=a\\} = 0$<br>
      $F(a) = \\displaystyle\\int_{-\\infty}^a f(x)\\,dx, \\quad f(x) = F'(x), \\quad F(-\\infty)=0, \\; F(\\infty)=1$<br>
      $P\\{a \\le X \\le b\\} = \\displaystyle\\int_a^b f(x)\\,dx = F(b) - F(a)$<br>
      $E[g(X)] = \\displaystyle\\int_{-\\infty}^\\infty g(x)f(x)\\,dx, \\quad Y \\ge 0 \\implies E[Y] = \\int_0^\\infty P\\{Y&gt;y\\}\\,dy$<br>
      $E[aX+b]=aE[X]+b, \\quad \\text{Var}(aX+b)=a^2\\text{Var}(X)$
    </div>
  </div>
  <div class="cheat-card">
    <div class="cheat-label">5.3–5.4 Normal, Continuity Corr. &amp; Memorylessness</div>
    <div class="cheat-math">
      $Z = \\dfrac{X-\\mu}{\\sigma} \\sim N(0,1), \\quad X = \\mu + z\\sigma, \\quad aX+b \\sim N(a\\mu+b, a^2\\sigma^2)$<br>
      $\\Phi(-z) = 1-\\Phi(z), \\quad P\\{-z&lt;Z&lt;z\\} = 2\\Phi(z)-1$<br>
      $S_n \\approx N(np, np(1-p))$ when $np(1-p) \\ge 10$<br>
      Exp. memoryless: $P\\{X &gt; s+t \\mid X &gt; t\\} = P\\{X &gt; s\\}$
    </div>
    <div class="cheat-note">Cont. corr.: $P\\{X=k\\}\\to(k-.5,k+.5)$; $X\\le k\\to &lt;k+.5$; $X&lt;k\\to &lt;k-.5$; $X\\ge k\\to &gt;k-.5$; $X&gt;k\\to &gt;k+.5$.</div>
  </div>
</div>

<h3>5.2–5.5 Core Continuous Distributions</h3>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>Distribution</th><th>PDF $f(x)$</th><th>CDF $F(x)$</th><th>$E[X]$</th><th>$\\text{Var}(X)$</th></tr>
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

<h3>Table 5.1 Summary — Standard Normal $\\Phi(z) = P\\{Z \\le z\\}$</h3>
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
<p class="muted">Two-sided coverage: 68.3% ($\\pm 1\\sigma$) · 90% ($\\pm 1.645\\sigma$) · 95% ($\\pm 1.96\\sigma$) · 95.4% ($\\pm 2\\sigma$) · 99% ($\\pm 2.576\\sigma$) · 99.7% ($\\pm 3\\sigma$).</p>
</section>
`;
})();
