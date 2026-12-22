/* English translation of ../ch5b.js — keep logic in sync */
/* Chapter 5 (suppl.) · Hazard Rate Function (5.6) and Gamma Distribution (5.7)
   Source: Sheldon M. Ross, A First Course in Probability — 5.5.1 (Hazard Rate Functions) and 5.6.1 (The Gamma Distribution).
   NOT IN THE LECTURE NOTES (Week 10 notes end with Exponential + Laplace); added with a warning box because
   the instructor said you are responsible "up to Gamma" for Midterm 2.
   Notation matches js/content/en/ch5.js (5.5 Exponential): rate parameter λ, F̄(t) = 1 − F(t). */
(function () {
  const PT = window.PT;

  /* ===================================================================== 5.6 */
  PT.content.summaries['5.6'] = `
<h2>5.6 Hazard Rate (Failure Rate) Function</h2>
<div class="warnbox"><b>Warning — not in the lecture notes!</b> This topic is not in the lecture notes. The instructor said you are responsible "up to Gamma" for Midterm 2; this section was added from Ross (<i>A First Course in Probability</i>) <b>5.5.1</b>. Whether it will appear on the exam is uncertain — study the lecture-note topics first.</div>

<h3>Definition and intuition (Ross 5.5.1)</h3>
<p>Let X be a positive continuous lifetime random variable with PDF <b>f(t)</b>, CDF <b>F(t) = P{X ≤ t}</b>, and survival function <b>F̄(t) = 1 − F(t) = P{X &gt; t}</b>. The <b>hazard rate (failure rate)</b> function λ(t) of X is defined as:</p>
<div class="model">Survival function:    F̄(t) = 1 − F(t) = P{X &gt; t}

Hazard rate:          λ(t) = f(t) / F̄(t) = f(t) / (1 − F(t)),      (F̄(t) &gt; 0)

Intuition (conditional instantaneous failure rate):
  P{X ∈ (t, t + dt) | X &gt; t} = P{X ∈ (t, t + dt)} / P{X &gt; t}
                              ≈ f(t) dt / F̄(t) = λ(t) dt</div>
<p>That is, given an item has <b>survived to age t</b>, the conditional probability that it fails in the immediately following infinitesimal interval dt is approximately <b>λ(t) dt</b>. Hence λ(t) is interpreted as the <b>instantaneous failure rate</b> of an item of age t.</p>

<h3>Connection to the Exponential distribution: constant hazard ↔ memorylessness (see 5.5)</h3>
<p>For X ~ Exponential(λ), since f(t) = λe<sup>−λt</sup> and F̄(t) = e<sup>−λt</sup> (see <a href="#/t/5.5">5.5 Exponential distribution</a>):</p>
<div class="model">λ(t) = f(t) / F̄(t) = (λe<sup>−λt</sup>) / e<sup>−λt</sup> = λ    (CONSTANT for all t ≥ 0!)</div>
<p>The <b>memoryless</b> property of the exponential distribution is equivalent to having a constant hazard rate independent of time: a component that has run for 10 hours has the exact same instantaneous failure rate as a brand-new component. Moreover, <b>Exponential(λ) is the only continuous distribution with a constant hazard rate</b>.</p>

<h3>Inverse formula: recovering F̄(t) and F(t) from λ(t)</h3>
<p>The hazard rate function λ(t) <b>uniquely</b> determines the distribution. Since F̄'(t) = −f(t):</p>
<div class="model">λ(t) = f(t) / F̄(t) = −F̄'(t) / F̄(t) = − d/dt [ ln F̄(t) ]

Integrating both sides from 0 to t (F(0) = 0 ⇒ F̄(0) = 1 ⇒ ln F̄(0) = 0):
  ln F̄(t) = −∫<sub>0</sub><sup>t</sup> λ(s) ds

Inverse formulas:
  F̄(t) = P{X &gt; t} = exp( −∫<sub>0</sub><sup>t</sup> λ(s) ds )
  F(t) = P{X ≤ t} = 1 − exp( −∫<sub>0</sub><sup>t</sup> λ(s) ds )
  f(t) = λ(t)·F̄(t) = λ(t)·exp( −∫<sub>0</sub><sup>t</sup> λ(s) ds )

Conditional survival (item of age s surviving t additional units):
  P{X &gt; s + t | X &gt; s} = F̄(s + t) / F̄(s) = exp( −∫<sub>s</sub><sup>s+t</sup> λ(u) du )</div>
<p>Note: For F̄(∞) = 0 (the item eventually fails with probability 1), we need λ(t) ≥ 0 and ∫<sub>0</sub><sup>∞</sup> λ(s) ds = ∞.</p>

<h3>IFR and DFR concepts (brief)</h3>
<ul>
  <li><b>IFR (Increasing Failure Rate):</b> λ(t) increases with t. Items that wear out with age (mechanical fatigue, adult human mortality, linear λ(t) = a + bt with b &gt; 0). In this case P{X &gt; s + t | X &gt; s} &lt; P{X &gt; t}.</li>
  <li><b>DFR (Decreasing Failure Rate):</b> λ(t) decreases with t. Once early failures (infant mortality / manufacturing defects) are weeded out, survivors become more reliable (e.g., Pareto-type λ(t) = k/(c + t)). In this case P{X &gt; s + t | X &gt; s} &gt; P{X &gt; t}.</li>
  <li><b>CFR (Constant Failure Rate):</b> λ(t) = λ constant ⇒ Exponential(λ).</li>
</ul>

<h3>Worked examples (Ross 5.5.1 style)</h3>

<p><b>1) Linearly increasing hazard rate: λ(t) = a + bt (a ≥ 0, b &gt; 0; Ross):</b></p>
<div class="model">∫<sub>0</sub><sup>t</sup> (a + bs) ds = at + (b/2)t<sup>2</sup>
⇒  F̄(t) = exp( −at − bt<sup>2</sup>/2 ),    F(t) = 1 − exp( −at − bt<sup>2</sup>/2 )
⇒  f(t) = (a + bt)·exp( −at − bt<sup>2</sup>/2 )    (t ≥ 0)
   <span class="muted">(Special case a = 0: λ(t) = bt ⇒ f(t) = bt·e<sup>−bt²/2</sup>, the Rayleigh distribution from 5.1!)</span>

Numerical example: for λ(t) = 0.1 + 0.2t (t ≥ 0):
• Λ(2) = ∫<sub>0</sub><sup>2</sup> (0.1 + 0.2s) ds = [0.1s + 0.1s<sup>2</sup>]<sub>0</sub><sup>2</sup> = 0.2 + 0.4 = <b>0.6</b>
  F̄(2) = P{X &gt; 2} = e<sup>−0.6</sup> ≈ <b>0.5488</b>,   F(2) = 1 − e<sup>−0.6</sup> ≈ <b>0.4512</b>
• P{X &gt; 3 | X &gt; 1} = exp( −∫<sub>1</sub><sup>3</sup> (0.1 + 0.2u) du ) = exp( −[(0.3 + 0.9) − (0.1 + 0.1)] )
                   = e<sup>−1</sup> ≈ <b>0.3679</b>   (&lt; P{X &gt; 2} = 0.5488, because IFR!)</div>

<p><b>2) Doubling the hazard rate — smokers vs. nonsmokers example (Ross Example 5c):</b><br>
If two groups satisfy <b>λ<sub>2</sub>(t) = 2λ<sub>1</sub>(t)</b> at every age (in general, λ<sub>2</sub>(t) = c·λ<sub>1</sub>(t)):</p>
<div class="model">F̄<sub>2</sub>(t) = exp( −∫<sub>0</sub><sup>t</sup> 2λ<sub>1</sub>(s) ds ) = [ exp( −∫<sub>0</sub><sup>t</sup> λ<sub>1</sub>(s) ds ) ]<sup>2</sup> = <b>[F̄<sub>1</sub>(t)]<sup>2</sup></b>
In general: λ<sub>2</sub>(t) = c·λ<sub>1</sub>(t)   ⇒   F̄<sub>2</sub>(t) = [F̄<sub>1</sub>(t)]<sup>c</sup>

Smoking example (Ross Example 5c): Suppose smokers have twice the instantaneous death rate
(hazard rate) of nonsmokers at every age (λ<sub>smoker</sub>(t) = 2λ<sub>nonsmoker</sub>(t)):
• If a nonsmoker survives to age 70 with probability F̄<sub>1</sub>(70) = 0.80:
  A smoker survives to age 70 with probability: F̄<sub>2</sub>(70) = 0.80<sup>2</sup> = <b>0.64</b>
  (The probability of dying before 70 rises from 20% to <b>36%</b>, not 40%!)
• If F̄<sub>1</sub>(80) = 0.50 for a nonsmoker, then F̄<sub>2</sub>(80) = 0.50<sup>2</sup> = <b>0.25</b> for a smoker.
• If conditional survival from 50 to 70 is 0.85 for a nonsmoker, it is 0.85<sup>2</sup> = <b>0.7225</b> for a smoker.</div>

<p><b>3) Finding λ(t) from a given F / f (Uniform, Weibull, Pareto):</b></p>
<div class="model">• Uniform(0, b): f(t) = 1/b, F̄(t) = (b − t)/b  ⇒  <b>λ(t) = 1 / (b − t)</b>  (0 &lt; t &lt; b, IFR)
  E.g. for U(0, 10), λ(5) = 1/5 = 0.2; λ(9.5) = 1/0.5 = <b>2 &gt; 1</b>!
• Weibull (k = 2): F̄(t) = e<sup>−t²</sup>, f(t) = 2t·e<sup>−t²</sup>  ⇒  <b>λ(t) = 2t</b>  (t ≥ 0, IFR)
• Pareto: F̄(t) = (2 / (2 + t))<sup>3</sup>, f(t) = 24 / (2 + t)<sup>4</sup>  ⇒  <b>λ(t) = 3 / (2 + t)</b>  (t ≥ 0, DFR)</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>λ(t) is NOT a probability!</b> It is a rate/density and <b>can exceed 1</b> (e.g., λ(t) = 3 for Exp(λ = 3); λ(9.5) = 2 for Uniform(0, 10)). The probability is λ(t) dt.</li>
  <li><b>The denominator is F̄(t) = 1 − F(t), NOT F(t)!</b> Writing f(t)/F(t) instead of f(t)/[1 − F(t)] is the most common formula error.</li>
  <li><b>Constant hazard ↔ memorylessness:</b> Only Exponential(λ) has constant λ(t). For Uniform, even though f(t) is constant, F̄(t) shrinks so λ(t) = 1/(b − t) <b>increases</b>!</li>
  <li><b>Doubling the hazard squares F̄, rather than halving it:</b> F̄<sub>2</sub>(t) = [F̄<sub>1</sub>(t)]<sup>2</sup> (0.80 → 0.64, not 0.40!).</li>
  <li><b>Limits in conditional survival:</b> P{X &gt; s + t | X &gt; s} = exp(−∫<sub><b>s</b></sub><sup><b>s+t</b></sup> λ(u) du); integrate from <b>s to s + t</b>, not from 0 to t!</li>
</ul></div>
`;

  PT.content.concepts['5.6'] = [
    {
      q: 'How is the hazard rate function λ(t) defined for a positive continuous random variable X?',
      options: [
        'λ(t) = f(t) / F̄(t) = f(t) / (1 − F(t))',
        'λ(t) = f(t) / F(t)',
        'λ(t) = F̄(t) / f(t)',
        'λ(t) = (1 − F(t)) · f(t)',
      ],
      answer: 0,
      explain: 'By definition, λ(t) = f(t) / F̄(t) = f(t) / (1 − F(t)). The denominator is the survival probability F̄(t) = P{X &gt; t}, not F(t).',
    },
    {
      q: 'Which statement about the hazard rate function λ(t) is <b>false</b>?',
      options: [
        '0 ≤ λ(t) ≤ 1 must hold for all t ≥ 0',
        'λ(t) dt is the conditional probability that an item reaching age t fails in (t, t + dt)',
        'The function λ(t) uniquely determines the distribution F(t) of X',
        'The identity F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> λ(s) ds) holds',
      ],
      answer: 0,
      explain: 'λ(t) is an <i>instantaneous rate</i>, not a probability, so it can exceed 1 (e.g., λ(t) = 3 for Exp(3), λ(0.9) = 10 for Uniform(0, 1)). The only sign requirement is λ(t) ≥ 0.',
    },
    {
      q: 'If a continuous random variable has a constant hazard rate λ(t) = λ &gt; 0 for all t ≥ 0, which distribution does X follow?',
      options: [
        'Exponential(λ)',
        'Uniform(0, 1/λ)',
        'Gamma(2, λ)',
        'Normal(1/λ, 1/λ<sup>2</sup>)',
      ],
      answer: 0,
      explain: 'F̄(t) = exp(−∫<sub>0</sub><sup>t</sup> λ ds) = e<sup>−λt</sup> ⇒ F(t) = 1 − e<sup>−λt</sup>, so X ~ Exponential(λ). Constant hazard rate is equivalent to the memoryless property.',
    },
    {
      q: 'For X ~ Uniform(0, 10), what is the hazard rate function λ(t) (0 &lt; t &lt; 10), and which class (IFR/DFR/CFR) does it belong to?',
      options: [
        'λ(t) = 1 / (10 − t) — increasing failure rate (IFR)',
        'λ(t) = 1/10 — constant failure rate (CFR)',
        'λ(t) = 1 / t — decreasing failure rate (DFR)',
        'λ(t) = (10 − t) / 10 — decreasing failure rate (DFR)',
      ],
      answer: 0,
      explain: 'f(t) = 1/10 and F̄(t) = (10 − t)/10 ⇒ λ(t) = (1/10) / ((10 − t)/10) = 1/(10 − t). As t increases, the denominator shrinks, so λ(t) increases (IFR) and blows up as t → 10<sup>−</sup>.',
    },
    {
      q: 'Smokers have twice the mortality hazard rate of nonsmokers at every age: λ<sub>2</sub>(t) = 2λ<sub>1</sub>(t). If a nonsmoker survives to age 70 with probability 0.80, what is the probability a smoker survives to age 70? (Ross Example 5c)',
      options: ['0.64', '0.40', '0.60', '0.90'],
      answer: 0,
      explain: 'λ<sub>2</sub>(t) = 2λ<sub>1</sub>(t) ⇒ F̄<sub>2</sub>(t) = exp(−2∫<sub>0</sub><sup>t</sup> λ<sub>1</sub>(s) ds) = [F̄<sub>1</sub>(t)]<sup>2</sup> = 0.80<sup>2</sup> = 0.64. Survival probability is squared, not halved (0.40)!',
    },
    {
      q: 'For X with linear hazard rate λ(t) = 0.1 + 0.2t (t ≥ 0), what is P{X &gt; 2}?',
      options: ['e<sup>−0.6</sup> ≈ 0.5488', 'e<sup>−0.5</sup> ≈ 0.6065', '1 − e<sup>−0.6</sup> ≈ 0.4512', 'e<sup>−1.0</sup> ≈ 0.3679'],
      answer: 0,
      explain: '∫<sub>0</sub><sup>2</sup> (0.1 + 0.2s) ds = [0.1s + 0.1s<sup>2</sup>]<sub>0</sub><sup>2</sup> = 0.2 + 0.4 = 0.6 ⇒ F̄(2) = P{X &gt; 2} = e<sup>−0.6</sup> ≈ 0.5488. (0.5 is λ(2), not the integral!)',
    },
    {
      q: 'For the same λ(t) = 0.1 + 0.2t distribution, what is P{X &gt; 3 | X &gt; 1}, the probability that an item still working at t = 1 hour lasts 2 more hours?',
      options: [
        'e<sup>−1</sup> ≈ 0.3679',
        'e<sup>−0.6</sup> ≈ 0.5488',
        'e<sup>−1.2</sup> ≈ 0.3012',
        'e<sup>−0.2</sup> ≈ 0.8187',
      ],
      answer: 0,
      explain: 'P{X &gt; 3 | X &gt; 1} = exp(−∫<sub>1</sub><sup>3</sup> (0.1 + 0.2u) du) = exp(−[(0.3 + 0.9) − (0.1 + 0.1)]) = e<sup>−1</sup> ≈ 0.3679. Because the distribution is IFR, this is smaller than P{X &gt; 2} = e<sup>−0.6</sup>.',
    },
    {
      q: 'What is the hazard rate λ(t) of a random variable with survival function F̄(t) = e<sup>−c t²</sup> (t ≥ 0, c &gt; 0)?',
      options: ['λ(t) = 2ct', 'λ(t) = ct<sup>2</sup>', 'λ(t) = 2ct·e<sup>−ct²</sup>', 'λ(t) = c'],
      answer: 0,
      explain: 'λ(t) = −(d/dt) ln F̄(t) = −(d/dt)(−ct<sup>2</sup>) = 2ct (or f(t)/F̄(t) = 2ct·e<sup>−ct²</sup>/e<sup>−ct²</sup> = 2ct). 2ct·e<sup>−ct²</sup> is the PDF.',
    },
    {
      q: 'If X has an increasing failure rate (IFR), what relationship holds between P{X &gt; s + t | X &gt; s} and P{X &gt; t} for all s, t &gt; 0?',
      options: [
        'P{X &gt; s + t | X &gt; s} ≤ P{X &gt; t}',
        'P{X &gt; s + t | X &gt; s} ≥ P{X &gt; t}',
        'P{X &gt; s + t | X &gt; s} = P{X &gt; t}',
        'They can only be compared when s &lt; t',
      ],
      answer: 0,
      explain: 'Since λ(u) is increasing, ∫<sub>s</sub><sup>s+t</sup> λ(u) du ≥ ∫<sub>0</sub><sup>t</sup> λ(u) du ⇒ exp(−∫<sub>s</sub><sup>s+t</sup> λ) ≤ exp(−∫<sub>0</sub><sup>t</sup> λ). Thus an aged item has shorter remaining life than a new one.',
    },
    {
      q: 'For F̄(t) = (2 / (2 + t))<sup>3</sup> (t ≥ 0), what is λ(t), and is this distribution IFR or DFR?',
      options: [
        'λ(t) = 3 / (2 + t) — decreasing failure rate (DFR)',
        'λ(t) = 3 / (2 + t) — increasing failure rate (IFR)',
        'λ(t) = 24 / (2 + t)<sup>4</sup> — decreasing failure rate (DFR)',
        'λ(t) = 6 / (2 + t) — decreasing failure rate (DFR)',
      ],
      answer: 0,
      explain: 'ln F̄(t) = 3 ln 2 − 3 ln(2 + t) ⇒ λ(t) = −(d/dt) ln F̄(t) = 3 / (2 + t). Since λ(t) decreases as t grows, this is a DFR distribution.',
    },
  ];

  /* ===================================================================== 5.7 */
  PT.content.summaries['5.7'] = `
<h2>5.7 Gamma Distribution</h2>
<div class="warnbox"><b>Warning — not in the lecture notes!</b> This topic is not in the lecture notes. The instructor said you are responsible "up to Gamma" for Midterm 2; this section was added from Ross (<i>A First Course in Probability</i>) <b>5.6.1</b>. Whether it will appear on the exam is uncertain — study the lecture-note topics first. Also, <b>"up to Gamma" might or might not include Gamma itself; ask the instructor or TA to be sure.</b></div>

<h3>Gamma function Γ(α) and key values (Ross 5.6.1)</h3>
<p>The normalizing constant of the Gamma distribution is the <b>Gamma function Γ(α)</b>, defined for α &gt; 0:</p>
<div class="model">Definition:        Γ(α) = ∫<sub>0</sub><sup>∞</sup> e<sup>−y</sup> y<sup>α−1</sup> dy      (α &gt; 0)

Recursion:         Γ(α) = (α − 1) · Γ(α − 1)      (α &gt; 1, via integration by parts)
Base value:        Γ(1) = ∫<sub>0</sub><sup>∞</sup> e<sup>−y</sup> dy = 1
Integer n ≥ 1:     Γ(n) = (n − 1)!
Half-integers:     Γ(1/2) = √π   ⇒   Γ(3/2) = (1/2)√π,   Γ(5/2) = (3/4)√π,   Γ(7/2) = (15/8)√π</div>

<h3>Gamma(α, λ) distribution: PDF, E[X], and Var(X)</h3>
<p>With parameters <b>α &gt; 0</b> (shape) and <b>λ &gt; 0</b> (rate — same λ as <a href="#/t/5.5">5.5 Exponential distribution</a>), the PDF of <b>Gamma(α, λ)</b> is:</p>
<div class="model">PDF:   f(x) = [ λ e<sup>−λx</sup> (λx)<sup>α−1</sup> ] / Γ(α) = [ λ<sup>α</sup> / Γ(α) ] x<sup>α−1</sup> e<sup>−λx</sup>,     x ≥ 0   (0 for x &lt; 0)

Moment formula:  E[X<sup>k</sup>] = Γ(α + k) / (λ<sup>k</sup> Γ(α))

Expected value:  E[X]   = α / λ
Second moment:   E[X<sup>2</sup>] = α(α + 1) / λ<sup>2</sup>
Variance:        Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = α / λ<sup>2</sup></div>

<h3>Special cases and Poisson process connection (Ross 5.6.1)</h3>
<ul>
  <li><b>α = 1 ⇒ Exponential(λ):</b> f(x) = λe<sup>−λx</sup>/Γ(1) = λe<sup>−λx</sup>, E[X] = 1/λ, Var(X) = 1/λ<sup>2</sup> (see <a href="#/t/5.5">5.5</a>).</li>
  <li><b>Sum of n independent Exponential(λ) ~ Gamma(n, λ):</b> In a Poisson process with rate λ, the interarrival times X<sub>1</sub>, X<sub>2</sub>, …, X<sub>n</sub> are independent Exponential(λ). <b>The arrival time of the n-th event is T<sub>n</sub> = X<sub>1</sub> + … + X<sub>n</sub> ~ Gamma(n, λ)</b>.</li>
  <li><b>Chi-square connection:</b> The chi-square distribution with n degrees of freedom, χ<sup>2</sup><sub>n</sub>, is the special case <b>Gamma(α = n/2, λ = 1/2)</b> (for standard normals Z<sub>i</sub>, ∑<sub>i=1</sub><sup>n</sup> Z<sub>i</sub><sup>2</sup> ~ χ<sup>2</sup><sub>n</sub>).</li>
</ul>

<p>For integer α = n, the event <b>T<sub>n</sub> ≤ t</b> is identical to having <b>at least n</b> events in [0, t] (N(t) ≥ n), where N(t) ~ Poisson(λt). This gives a closed-form CDF without integrating:</p>
<div class="model">T<sub>n</sub> ~ Gamma(n, λ)  (n positive integer),  N(t) ~ Poisson(λt):

  F(t) = P{T<sub>n</sub> ≤ t} = P{N(t) ≥ n} = ∑<sub>j=n</sub><sup>∞</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j! = 1 − ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!

  Right tail:  P{T<sub>n</sub> &gt; t} = P{N(t) &lt; n} = ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!

  (Differentiating yields a telescoping sum that simplifies to f(t) = λe<sup>−λt</sup>(λt)<sup>n−1</sup>/(n − 1)!.)</div>

<h3>Worked examples</h3>

<p><b>1) Gamma function values:</b></p>
<div class="model">• Γ(5) = (5 − 1)! = 4! = <b>24</b>     (NOT 5! = 120!)
• Γ(5/2) = (3/2)·Γ(3/2) = (3/2)·(1/2)·Γ(1/2) = <b>(3/4)√π ≈ 1.3293</b>
• Γ(7/2) = (5/2)·Γ(5/2) = <b>(15/8)√π ≈ 3.3234</b></div>

<p><b>2) Computing P(T<sub>n</sub> ≤ t) and E/Var via Poisson process:</b> Failures arrive at a server according to a Poisson process at rate <b>λ = 2</b> per hour. Time until the 3rd failure is T<sub>3</sub> ~ Gamma(n = 3, λ = 2):</p>
<div class="model">E[T<sub>3</sub>] = α / λ = 3 / 2 = <b>1.5 hours</b>,     Var(T<sub>3</sub>) = α / λ<sup>2</sup> = 3 / 4 = <b>0.75 hours<sup>2</sup></b>

For t = 1 hour, λt = 2·1 = 2:
• P{T<sub>3</sub> &gt; 1} = P{N(1) ≤ 2} = e<sup>−2</sup> (1 + 2 + 2<sup>2</sup>/2!) = 5e<sup>−2</sup> ≈ <b>0.6767</b>
• P{T<sub>3</sub> ≤ 1} = 1 − 5e<sup>−2</sup> ≈ <b>0.3233</b></div>

<p><b>3) 4 independent backup components:</b> Each component has independent Exp(λ = 1/5) lifetime (mean 5 months). Total lifetime of 4 components is T<sub>4</sub> ~ Gamma(4, 1/5):</p>
<div class="model">E[T<sub>4</sub>] = 4 / (1/5) = <b>20 months</b>,     Var(T<sub>4</sub>) = 4 / (1/25) = <b>100 months<sup>2</sup></b> (σ = 10)
All 4 failing within 15 months (λt = 15/5 = 3):
  P{T<sub>4</sub> &gt; 15} = e<sup>−3</sup> (1 + 3 + 3<sup>2</sup>/2! + 3<sup>3</sup>/3!) = e<sup>−3</sup>(1 + 3 + 4.5 + 4.5) = 13e<sup>−3</sup> ≈ <b>0.6472</b>
  P{T<sub>4</sub> ≤ 15} = 1 − 13e<sup>−3</sup> ≈ <b>0.3528</b></div>

<p><b>4) Recovering (α, λ) from E and Var, and recognizing a PDF:</b></p>
<div class="model">• For X ~ Gamma(α, λ) with E[X] = 6 and Var(X) = 12:
  λ = E[X] / Var(X) = 6 / 12 = <b>1/2</b>;    α = λ·E[X] = (1/2)·6 = <b>3</b>.
• f(x) = c·x<sup>2</sup> e<sup>−3x</sup> (x ≥ 0):  x<sup>α−1</sup> ⇒ α − 1 = 2 ⇒ <b>α = 3</b>,  e<sup>−λx</sup> ⇒ <b>λ = 3</b>;
  c = λ<sup>α</sup> / Γ(α) = 3<sup>3</sup> / 2! = <b>27/2</b>;   E[X] = 3/3 = <b>1</b>,   Var(X) = 3/9 = <b>1/3</b>.</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Parameterization (rate λ vs. scale θ = 1/λ):</b> Ross and this course use the <b>rate parameter λ</b>: e<sup>−λx</sup>, E[X] = α/λ, Var(X) = α/λ<sup>2</sup>. Some references use scale θ = 1/λ with E = αθ, Var = αθ<sup>2</sup> — always verify which convention is used!</li>
  <li><b>Γ(n) = (n − 1)!, NOT n!:</b> Γ(5) = 4! = 24 (not 120), Γ(3) = 2! = 2 (not 6).</li>
  <li><b>E[X] = α/λ and Var(X) = α/λ<sup>2</sup>:</b> Do not swap α and λ (not λ/α!), and do not square α in the variance (not α<sup>2</sup>/λ<sup>2</sup>!). Sanity check: setting α = 1 must give 1/λ and 1/λ<sup>2</sup> for Exp(λ).</li>
  <li><b>Poisson sum upper limit is n − 1:</b> P{T<sub>n</sub> &gt; t} = ∑<sub>j=0</sub><sup><b>n−1</b></sup> e<sup>−λt</sup>(λt)<sup>j</sup>/j!. Do not include j = n (T<sub>n</sub> &gt; t ⇔ at most n − 1 events)!</li>
  <li><b>Special cases:</b> Exponential has <b>α = 1</b> (not λ = 1!); χ<sup>2</sup><sub>n</sub> has <b>α = n/2, λ = 1/2</b>.</li>
</ul></div>
`;

  PT.content.concepts['5.7'] = [
    {
      q: 'What are the values of Γ(5) and Γ(5/2), respectively?',
      options: [
        '24 and (3/4)√π',
        '120 and (3/4)√π',
        '24 and (15/8)√π',
        '120 and (5/2)√π',
      ],
      answer: 0,
      explain: 'For integer n, Γ(n) = (n − 1)! ⇒ Γ(5) = 4! = 24 (not 5! = 120!). For half-integers, Γ(5/2) = (3/2)·(1/2)·Γ(1/2) = (3/4)√π.',
    },
    {
      q: 'In Ross\'s rate parameterization, what are E[X] and Var(X) for X ~ Gamma(α, λ)?',
      options: [
        'E[X] = α / λ,   Var(X) = α / λ<sup>2</sup>',
        'E[X] = λ / α,   Var(X) = λ / α<sup>2</sup>',
        'E[X] = α / λ,   Var(X) = α<sup>2</sup> / λ<sup>2</sup>',
        'E[X] = αλ,   Var(X) = αλ<sup>2</sup>',
      ],
      answer: 0,
      explain: 'In Ross, λ is the rate parameter: E[X] = α/λ and Var(X) = α/λ<sup>2</sup>. Check: α = 1 gives 1/λ and 1/λ<sup>2</sup> for Exp(λ). (αλ and αλ<sup>2</sup> are for the scale parameter θ = 1/λ.)',
    },
    {
      q: 'Under what parameter condition does Gamma(α, λ) reduce to Exponential(λ)?',
      options: ['α = 1', 'λ = 1', 'α = λ', 'α = 1/2'],
      answer: 0,
      explain: 'Setting α = 1 gives f(x) = λe<sup>−λx</sup>(λx)<sup>0</sup>/Γ(1) = λe<sup>−λx</sup> (x ≥ 0). The condition is α = 1, not λ = 1.',
    },
    {
      q: 'If X<sub>1</sub>, X<sub>2</sub>, …, X<sub>n</sub> are independent Exponential(λ) random variables, what distribution does the sum T<sub>n</sub> = X<sub>1</sub> + … + X<sub>n</sub> have?',
      options: [
        'Gamma(n, λ)',
        'Exponential(nλ)',
        'Gamma(λ, n)',
        'Gamma(n, nλ)',
      ],
      answer: 0,
      explain: 'The sum of n independent Exp(λ) waiting times is the arrival time of the n-th event in a rate-λ Poisson process: T<sub>n</sub> ~ Gamma(n, λ), with mean n/λ and variance n/λ<sup>2</sup>.',
    },
    {
      q: 'For the n-th event time T<sub>n</sub> ~ Gamma(n, λ) in a rate-λ Poisson process, how is P{T<sub>n</sub> ≤ t} written as a Poisson sum?',
      options: [
        '1 − ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!',
        '1 − ∑<sub>j=0</sub><sup>n</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!',
        '∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup> (λt)<sup>j</sup> / j!',
        'e<sup>−λt</sup> (λt)<sup>n</sup> / n!',
      ],
      answer: 0,
      explain: 'T<sub>n</sub> ≤ t ⇔ at least n events occur in [0, t] (N(t) ≥ n) ⇒ P{T<sub>n</sub> ≤ t} = 1 − P{N(t) ≤ n − 1} = 1 − ∑<sub>j=0</sub><sup>n−1</sup> e<sup>−λt</sup>(λt)<sup>j</sup>/j!.',
    },
    {
      q: 'Failures arrive at a server as a Poisson process with rate λ = 2 per hour. What is P{T<sub>3</sub> ≤ 1}, the probability that the 3rd failure occurs within the first hour?',
      options: [
        '1 − 5e<sup>−2</sup> ≈ 0.3233',
        '5e<sup>−2</sup> ≈ 0.6767',
        '1 − (19/3)e<sup>−2</sup> ≈ 0.1429',
        '1 − e<sup>−2</sup> ≈ 0.8647',
      ],
      answer: 0,
      explain: 'λt = 2, n = 3 ⇒ P{T<sub>3</sub> &gt; 1} = e<sup>−2</sup>(1 + 2 + 2<sup>2</sup>/2!) = 5e<sup>−2</sup> ≈ 0.6767 ⇒ P{T<sub>3</sub> ≤ 1} = 1 − 5e<sup>−2</sup> ≈ 0.3233. Including the j = 3 term (8/6 = 4/3) is a classic trap!',
    },
    {
      q: 'For X ~ Gamma(α, λ), E[X] = 6 and Var(X) = 12. What is the parameter pair (α, λ)?',
      options: [
        'α = 3,  λ = 1/2',
        'α = 3,  λ = 2',
        'α = 12,  λ = 2',
        'α = 6,  λ = 1/2',
      ],
      answer: 0,
      explain: 'E[X]/Var(X) = (α/λ)/(α/λ<sup>2</sup>) = λ ⇒ λ = 6/12 = 1/2. Then α = λ·E[X] = (1/2)·6 = 3. (Check: E = 3/(1/2) = 6, Var = 3/(1/4) = 12.)',
    },
    {
      q: 'For a Gamma random variable with PDF f(x) = c · x<sup>2</sup> e<sup>−3x</sup> (x ≥ 0), what are the normalizing constant c and E[X]?',
      options: [
        'c = 27/2,  E[X] = 1',
        'c = 9/2,  E[X] = 2/3',
        'c = 27/6,  E[X] = 1',
        'c = 27/2,  E[X] = 3',
      ],
      answer: 0,
      explain: 'x<sup>α−1</sup> = x<sup>2</sup> ⇒ α = 3 and e<sup>−λx</sup> = e<sup>−3x</sup> ⇒ λ = 3. c = λ<sup>α</sup>/Γ(α) = 3<sup>3</sup>/Γ(3) = 27/2! = 27/2; E[X] = α/λ = 3/3 = 1.',
    },
    {
      q: 'Which Gamma(α, λ) distribution is equal to the chi-square distribution with n degrees of freedom (χ<sup>2</sup><sub>n</sub>)?',
      options: [
        'Gamma(n/2, 1/2)',
        'Gamma(n, 1/2)',
        'Gamma(n/2, 2)',
        'Gamma(1/2, n/2)',
      ],
      answer: 0,
      explain: 'Ross 5.6.1: χ<sup>2</sup><sub>n</sub> is the special case Gamma(α = n/2, λ = 1/2). Thus E[χ<sup>2</sup><sub>n</sub>] = n and Var(χ<sup>2</sup><sub>n</sub>) = 2n.',
    },
    {
      q: 'Which expression gives E[X<sup>2</sup>] for Gamma(α, λ)?',
      options: [
        'α(α + 1) / λ<sup>2</sup>',
        'α<sup>2</sup> / λ<sup>2</sup>',
        'α / λ<sup>2</sup>',
        '2α / λ<sup>2</sup>',
      ],
      answer: 0,
      explain: 'E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup> = α/λ<sup>2</sup> + α<sup>2</sup>/λ<sup>2</sup> = α(α + 1)/λ<sup>2</sup> (equivalently Γ(α + 2)/(λ<sup>2</sup>Γ(α))). α/λ<sup>2</sup> is the variance, not E[X<sup>2</sup>].',
    },
  ];

  /* ============================================================ Cheatsheet */
  PT.content.cheatsheet += `
<section class="cheat-sec" data-cat="ch5">
<h2>Hazard Rate &amp; Gamma <span class="cheat-badge">5.6 – 5.7 · Ross 5.5.1, 5.6.1</span></h2>
<div class="cheat-grid">
  <div class="cheat-card">
    <div class="cheat-label">5.6 Hazard Rate (Failure Rate) Function</div>
    <div class="cheat-math">
      $\\overline{F}(t) = 1 - F(t) = P\\{X &gt; t\\}, \\quad \\lambda(t) = \\dfrac{f(t)}{\\overline{F}(t)}$<br>
      $P\\{X \\in (t, t+dt) \\mid X &gt; t\\} \\approx \\lambda(t)\\,dt$<br>
      $\\overline{F}(t) = \\exp\\!\\left(-\\displaystyle\\int_0^t \\lambda(s)\\,ds\\right), \\quad f(t) = \\lambda(t)\\overline{F}(t)$<br>
      $P\\{X &gt; s+t \\mid X &gt; s\\} = \\dfrac{\\overline{F}(s+t)}{\\overline{F}(s)} = \\exp\\!\\left(-\\displaystyle\\int_s^{s+t} \\lambda(u)\\,du\\right)$
    </div>
    <div class="cheat-note">$\\lambda(t)=\\lambda \\iff \\text{Exp}(\\lambda)$; $\\lambda_2(t)=c\\lambda_1(t) \\implies \\overline{F}_2(t)=[\\overline{F}_1(t)]^c$; IFR / DFR / CFR.</div>
  </div>
  <div class="cheat-card">
    <div class="cheat-label">5.7 Gamma Distribution (rate $\\lambda$)</div>
    <div class="cheat-math">
      $\\Gamma(\\alpha) = \\displaystyle\\int_0^\\infty e^{-y}y^{\\alpha-1}\\,dy = (\\alpha-1)\\Gamma(\\alpha-1), \\; \\Gamma(n)=(n-1)!, \\; \\Gamma\\!\\left(\\frac{1}{2}\\right)=\\sqrt{\\pi}$<br>
      $f(x) = \\dfrac{\\lambda^\\alpha}{\\Gamma(\\alpha)} x^{\\alpha-1} e^{-\\lambda x} \\; (x \\ge 0)$<br>
      $E[X] = \\dfrac{\\alpha}{\\lambda}, \\quad \\text{Var}(X) = \\dfrac{\\alpha}{\\lambda^2}, \\quad E[X^2] = \\dfrac{\\alpha(\\alpha+1)}{\\lambda^2}$<br>
      $\\alpha=1 \\implies \\text{Exp}(\\lambda), \\quad \\chi^2_n = \\text{Gamma}(\\frac{n}{2}, \\frac{1}{2}), \\quad \\sum_{i=1}^n \\text{Exp}(\\lambda) \\sim \\text{Gamma}(n,\\lambda)$<br>
      $T_n \\sim \\text{Gamma}(n,\\lambda): \\; P\\{T_n \\le t\\} = 1 - \\displaystyle\\sum_{j=0}^{n-1} e^{-\\lambda t}\\frac{(\\lambda t)^j}{j!}$
    </div>
    <div class="cheat-note">Inverse moments: $\\lambda = E/\\text{Var}$, $\\alpha = E^2/\\text{Var}$.</div>
  </div>
</div>
</section>
`;
})();
