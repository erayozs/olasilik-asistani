/* English translation of ../ch4b.js — keep logic in sync */
/* Chapter 4b · Special discrete distributions and expected value of sums — topics 4.4, 4.5, 4.6, 4.7, 4.8
   Sources:
     4.4 Bernoulli and Binomial          : Week 6 p.73–90  (repeated: Week 7 p.13–30)
     4.5 Poisson                         : Week 7 p.47–66; Week 8 p.20 (repeated: Week 8 p.1–21)
     4.6 Geometric and Negative Binomial : Week 6 p.91–106 (repeated: Week 7 p.31–46)
     4.7 Hypergeometric and Multinomial  : Week 7 p.67–83  (repeated: Week 8 p.22–38)
     4.8 Expected Value of Sums          : Week 8 p.39–53
   Most formulas in the slides are images; rewritten in standard Ross notation.
   Any extra notes/examples not in the slides are marked "(not in the lecture notes)". All numbers verified with Node. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 4.4 */
  PT.content.summaries['4.4'] = `
<h2>4.4 Bernoulli and Binomial Random Variables</h2>
<p class="note">Lecture notes: Week 6 p.73–90 (repeated: Week 7 p.13–30). Most formulas in the notes are images; rewritten in standard notation.</p>

<h3>When to use?</h3>
<ul>
  <li><b>Bernoulli(p) (Week 6 p.73):</b> A single trial whose outcome is either <i>success</i> (X = 1) or <i>failure</i> (X = 0), with success probability p ∈ (0, 1).</li>
  <li><b>Binomial(n, p) (Week 6 p.74):</b> The <b>total number of successes X</b> in <b>n independent</b> Bernoulli trials, each having the same success probability p. Bernoulli(p) is the special case Binomial(1, p).</li>
</ul>

<div class="model">Bernoulli(p) — Eq. (6.1):
  p(1) = P(X = 1) = p,    p(0) = P(X = 0) = 1 − p
  E[X] = p,               Var(X) = p(1 − p)

Binomial(n, p) — Eq. (6.2):
  p(i) = P(X = i) = C(n, i) · p<sup>i</sup> · (1 − p)<sup>n−i</sup>,    i = 0, 1, …, n
  Σ<sub>i=0..n</sub> p(i) = [p + (1 − p)]<sup>n</sup> = 1        (Binomial theorem, Week 6 p.75)
  E[X] = np,              Var(X) = np(1 − p)         (Week 6 p.83–86)</div>

<h3>Properties of the Binomial: most likely value and recursion (Week 6 p.87–90)</h3>
<ul>
  <li><b>Proposition 6.1 (Monotonicity &amp; mode, Week 6 p.87–88):</b> For X ~ Binomial(n, p) (0 &lt; p &lt; 1), as k goes from 0 to n, P(X = k) first <b>monotonically increases</b> and then <b>monotonically decreases</b>, reaching its maximum at the <b>largest integer less than or equal to (n + 1)p</b>, i.e., <code>k = ⌊(n + 1)p⌋</code>. <i>(not in the lecture notes)</i> If (n + 1)p is an integer, both (n + 1)p − 1 and (n + 1)p tie for the maximum probability. Example (Figure 4.6, Week 6 p.88): for Bin(10, 1/2), (10 + 1)(1/2) = 5.5 ⇒ most likely value k = 5, with p(5) = 252/1024 ≈ 0.2461.</li>
  <li><b>Recursive computation — Eq. (6.3) (Week 6 p.89):</b> When computing the CDF P(X ≤ i), instead of expanding combinations every time, use the successive ratio:</li>
</ul>
<div class="model">P(X = k + 1) = [ p / (1 − p) ] · [ (n − k) / (k + 1) ] · P(X = k)        (6.3)
Base case: P(X = 0) = (1 − p)<sup>n</sup></div>

<h3>Worked examples</h3>
<p><b>1) Five fair coins (Week 6 p.76–77).</b> 5 fair coins are tossed independently; X = number of heads ~ Bin(5, 1/2):</p>
<div class="model">p(0) = C(5,0)(1/2)<sup>5</sup> = 1/32,   p(1) = 5/32,   p(2) = 10/32,
p(3) = 10/32,   p(4) = 5/32,   p(5) = 1/32      (sum = 32/32 = 1)</div>

<p><b>2) Defective screws and warranty (Week 6 p.78–79).</b> Screws are independently defective with probability p = 0.01. Packs of 10 carry a "no more than 1 defective" guarantee. Fraction of packs that must be replaced (X ≥ 2):</p>
<div class="model">X ~ Bin(10, 0.01)
P(X ≥ 2) = 1 − P(X = 0) − P(X = 1)
         = 1 − C(10,0)(0.01)<sup>0</sup>(0.99)<sup>10</sup> − C(10,1)(0.01)<sup>1</sup>(0.99)<sup>9</sup>
         = 1 − 0.90438 − 0.09135 = 0.00427 ≈ 0.004  (~0.4% of packs)</div>

<p><b>3) Three-dice betting game (Week 6 p.80–82).</b> A player picks a number from 1 to 6, and 3 fair dice are rolled. If the chosen number appears i times (i = 1, 2, 3), the player wins i units; if it does not appear (0 times), the player loses 1 unit. For the winnings X:</p>
<div class="model">Count of the chosen number ~ Bin(3, 1/6):
P(X = −1) = C(3,0)(1/6)<sup>0</sup>(5/6)<sup>3</sup> = 125/216
P(X = 1)  = C(3,1)(1/6)<sup>1</sup>(5/6)<sup>2</sup> = 75/216
P(X = 2)  = C(3,2)(1/6)<sup>2</sup>(5/6)<sup>1</sup> = 15/216
P(X = 3)  = C(3,3)(1/6)<sup>3</sup>(5/6)<sup>0</sup> = 1/216
E[X] = (−125 + 75 + 30 + 3) / 216 = −17/216 ≈ −0.0787</div>
<p>The game is <b>not fair</b>: in the long run, the player loses an average of 17 units every 216 games.</p>

<p><b>4) Bin(6, 0.4) via recursion (Week 6 p.90).</b> With p/(1 − p) = 0.4/0.6 = 4/6 and P(X = 0) = 0.6<sup>6</sup> ≈ 0.0467:</p>
<div class="model">p(0) = 0.6<sup>6</sup> ≈ 0.0467,   p(1) = (4/6)(6/1)p(0) ≈ 0.1866,   p(2) = (4/6)(5/2)p(1) ≈ 0.3110,
p(3) = (4/6)(4/3)p(2) ≈ 0.2765,   p(4) = (4/6)(3/4)p(3) ≈ 0.1382,
p(5) = (4/6)(2/5)p(4) ≈ 0.0369,   p(6) = (4/6)(1/6)p(5) ≈ 0.0041</div>
<p><i>Check:</i> (n + 1)p = 7 × 0.4 = 2.8 ⇒ most likely value k = ⌊2.8⌋ = 2 (p(2) ≈ 0.3110).</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Sampling without replacement is NOT binomial:</b> If draws are made from a finite population <i>without replacement</i>, the trials are dependent ⇒ use <b>hypergeometric</b> (4.7).</li>
  <li><b>"At least k" vs. "at most k":</b> "At most 1" = {0, 1}; its complement is "at least 2" = {2, …, n}. "At least 1" = 1 − P(X = 0); do not forget P(X = 0)!</li>
  <li><b>Mode formula:</b> The most likely value is <code>⌊(n + 1)p⌋</code>, not <code>⌊np⌋</code>. E.g., for n = 6, p = 0.4, np = 2.4 but (n + 1)p = 2.8; for n = 4, p = 0.6, np = 2.4 but (n + 1)p = 3 ⇒ k = 2 and 3 tie for the maximum.</li>
  <li><b>Do not forget the C(n, i) factor:</b> p<sup>i</sup>(1 − p)<sup>n−i</sup> is the probability of a single sequence; multiply by C(n, i) to account for all orderings.</li>
  <li><b>Fair game condition:</b> E[winnings] = 0 is required. In the 3-dice game, 0 appearances has payoff <b>−1</b>, not 0.</li>
</ul></div>
`;

  PT.content.concepts['4.4'] = [
    {
      q: 'Which conditions are required for a random variable to follow a Binomial(n, p) distribution?',
      options: [
        'A fixed number n of independent trials, each with two outcomes (success/failure) and constant success probability p',
        'Independent trials repeated until the first success with constant success probability p',
        'Selecting n items without replacement from a finite urn',
        'Events occurring in a continuous time interval at a constant rate λ',
      ],
      answer: 0,
      explain: 'Binomial(n, p) counts the successes in a fixed number n of independent Bernoulli(p) trials (Week 6 p.74). Trials until the first success is Geometric, sampling without replacement is Hypergeometric, and counts in a time interval are Poisson.',
    },
    {
      q: 'For X ~ Binomial(n, p), what are E[X] and Var(X), respectively?',
      options: ['np and np(1 − p)', 'np and np', 'p and p(1 − p)', 'n/p and n(1 − p)/p<sup>2</sup>'],
      answer: 0,
      explain: 'For Binomial(n, p), E[X] = np and Var(X) = np(1 − p) (Week 6 p.86). p and p(1−p) are for Bernoulli(p); np and np apply to the Poisson approximation.',
    },
    {
      q: 'In the defective screws example (n = 10, p = 0.01), the company guarantees "at most 1 defective". How is the fraction of packs to be replaced expressed?',
      options: [
        '1 − P(X = 0) − P(X = 1) ≈ 0.004',
        'P(X = 0) + P(X = 1) ≈ 0.996',
        '1 − P(X = 0) ≈ 0.096',
        'P(X = 2) ≈ 0.0042',
      ],
      answer: 0,
      explain: 'Violating the guarantee means "at least 2 defectives" (X ≥ 2): P(X ≥ 2) = 1 − P(X = 0) − P(X = 1) ≈ 0.00427 ≈ 0.004 (Week 6 p.78–79). 1 − P(X=0) would also replace packs with 1 defective screw.',
    },
    {
      q: 'In the three-dice betting game (+i units if the chosen number appears i times, −1 if 0 times), what is the expected payoff E[X]?',
      options: ['−17/216 (unfair game)', '0 (fair game)', '+17/216 (in favor of the player)', '−1/6'],
      answer: 0,
      explain: 'E[X] = (−1)(125/216) + 1(75/216) + 2(15/216) + 3(1/216) = (−125 + 75 + 30 + 3)/216 = −17/216 ≈ −0.0787 (Week 6 p.80–82). In the long run, the player loses 17 units per 216 games.',
    },
    {
      q: 'By Proposition 6.1, for X ~ Binomial(10, 1/2), at which value of k does P(X = k) attain its maximum?',
      options: ['k = 5', 'k = 4 and k = 5 tie for maximum', 'k = 6', 'k = 10'],
      answer: 0,
      explain: '(n + 1)p = 11 × (1/2) = 5.5; the largest integer ≤ 5.5 is k = 5 (Week 6 p.87–88, Figure 4.6). P(X=5) = 252/1024.',
    },
    {
      q: 'For X ~ Binomial(9, 0.3), what is the most likely value(s) by Proposition 6.1?',
      options: ['k = 2 and k = 3 tie for maximum', 'Only k = 3', 'Only k = 2', 'k = 4'],
      answer: 0,
      explain: '(n + 1)p = 10 × 0.3 = 3 is an integer! By Eq. (6.3), P(X=3)/P(X=2) = (0.3/0.7)·(7/3) = 1 ⇒ P(X=2) = P(X=3) ≈ 0.2668 both achieve the maximum.',
    },
    {
      q: 'Which formula is the Binomial recursion relation Eq. (6.3)?',
      options: [
        'P(X = k + 1) = [p/(1 − p)] · [(n − k)/(k + 1)] · P(X = k)',
        'P(X = k + 1) = [(1 − p)/p] · [(n − k)/(k + 1)] · P(X = k)',
        'P(X = k + 1) = [p/(1 − p)] · [(k + 1)/(n − k)] · P(X = k)',
        'P(X = k + 1) = [np/(k + 1)] · P(X = k)',
      ],
      answer: 0,
      explain: 'C(n,k+1)/C(n,k) = (n−k)/(k+1) and p^{k+1}(1−p)^{n−k−1} / [p^k(1−p)^{n−k}] = p/(1−p) (Week 6 p.89). The last option is the Poisson recursion.',
    },
    {
      q: 'For what value of p is the variance p(1 − p) of a Bernoulli(p) random variable maximized?',
      options: ['p = 1/2 (Var = 1/4)', 'p = 1 (Var = 1)', 'p = 0 (Var = 0)', 'p = 1/4 (Var = 3/16)'],
      answer: 0,
      explain: 'The parabola f(p) = p(1 − p) = p − p² attains its maximum value of 1/4 at p = 1/2; at p = 0 and p = 1 the outcome is deterministic, so the variance is 0.',
    },
    {
      q: 'When 5 fair coins are tossed, what is the probability of getting at least 4 heads?',
      options: ['6/32 = 3/16', '5/32', '1/32', '16/32 = 1/2'],
      answer: 0,
      explain: 'P(X ≥ 4) = P(X = 4) + P(X = 5) = 5/32 + 1/32 = 6/32 = 3/16 (Week 6 p.77). 5/32 is only the probability of "exactly 4 heads".',
    },
  ];

  /* ===================================================================== 4.5 */
  PT.content.summaries['4.5'] = `
<h2>4.5 Poisson Random Variable</h2>
<p class="note">Lecture notes: Week 7 p.47–66 and Week 8 p.20 (repeated: Week 8 p.1–21). Most formulas are images; rewritten in standard notation.</p>

<h3>When to use? (Two main stories)</h3>
<ol>
  <li><b>Rare-event approximation to the Binomial (Week 7 p.48–51):</b> When there are many independent (or weakly dependent — <i>Poisson Paradigm</i>, Week 7 p.58) trials (<b>large n</b>), each with a very small event probability (<b>small p</b>), and a moderate expected count <b>λ = np</b>, the number of successes is approximately Poisson(λ). Examples (Week 7 p.51): misprints on a page, people living to age 100, wrong telephone numbers dialed per day, customers entering a post office, α-particles emitted by radioactive material.</li>
  <li><b>Poisson process (Week 7 p.59–62):</b> The number of events occurring at random points in a fixed interval of time (or space), such as earthquakes or customer arrivals. Under 3 assumptions:
    <ul>
      <li>(1) In a very small interval of length h, P(exactly 1 event) = λh + o(h),</li>
      <li>(2) P(2 or more events in length h) = o(h) (no simultaneous events),</li>
      <li>(3) Counts in nonoverlapping intervals are independent,</li>
    </ul>
    then <b>the number of events in any interval of length t follows N(t) ~ Poisson(λt)</b> (where λ is the rate per unit time).</li>
</ol>

<div class="model">Poisson(λ) — Eq. (7.1) (λ &gt; 0):
  p(i) = P(X = i) = e<sup>−λ</sup> · λ<sup>i</sup> / i!,        i = 0, 1, 2, …
  Σ<sub>i=0..∞</sub> p(i) = e<sup>−λ</sup> · e<sup>λ</sup> = 1
  E[X] = λ,       Var(X) = λ                  (mean = variance = λ, Week 7 p.54–57)

Poisson process (rate λ, duration t) — Eq. (7.5):
  P(N(t) = k) = e<sup>−λt</sup> · (λt)<sup>k</sup> / k!,    k = 0, 1, 2, …

Recursion — Eq. (7.6) (Week 7 p.66):
  P(X = i + 1) = [ λ / (i + 1) ] · P(X = i),   P(X = 0) = e<sup>−λ</sup>

Poisson Paradigm (Week 7 p.58):
  n events, each p<sub>i</sub> small, independent or at most weakly dependent  ⇒  sum ≈ Poisson(Σ<sub>i=1..n</sub> p<sub>i</sub>)</div>

<h3>Convergence from Binomial to Poisson (Week 7 p.48–50)</h3>
<p>If X ~ Bin(n, p) with λ = np held constant as n → ∞ and p = λ/n → 0:</p>
<div class="model">P(X = i) = [ n(n−1)⋯(n−i+1) / n<sup>i</sup> ] · (λ<sup>i</sup> / i!) · (1 − λ/n)<sup>n</sup> / (1 − λ/n)<sup>i</sup>
           ───────────→ 1                    ────────→ e<sup>−λ</sup>   ──────→ 1
⇒  P(X = i) ≈ e<sup>−λ</sup> · λ<sup>i</sup> / i!</div>
<p>The same limit intuition explains E[X] and Var(X) (Week 7 p.54): np = λ and np(1 − p) = λ(1 − p) ≈ λ (since p is small).</p>

<h3>Worked examples</h3>
<p><b>1) Misprints on a page (Week 7 p.52–53).</b> The number of misprints on a single page is X ~ Poisson(λ = 1/2). Probability of at least 1 misprint:</p>
<div class="model">P(X ≥ 1) = 1 − P(X = 0) = 1 − e<sup>−1/2</sup> ≈ 1 − 0.6065 = 0.3935 ≈ 0.393</div>

<p><b>2) Earthquakes in Western US — Poisson process (Week 7 p.63–64).</b> Earthquakes occur according to a Poisson process at rate λ = 2 per week.</p>
<div class="model">(a) At least 3 earthquakes in the next t = 2 weeks: N(2) ~ Poisson(λt = 2·2 = 4)
    P(N(2) ≥ 3) = 1 − P(0) − P(1) − P(2)
                = 1 − e<sup>−4</sup> − 4e<sup>−4</sup> − (4<sup>2</sup>/2!)e<sup>−4</sup> = 1 − 13e<sup>−4</sup> ≈ 0.7619

(b) Time X (weeks) from now until the next earthquake:
    P(X &gt; t) = P(N(t) = 0) = e<sup>−λt</sup> = e<sup>−2t</sup>
    F(t) = P(X ≤ t) = 1 − e<sup>−2t</sup>   (t ≥ 0; exponential distribution, Section 5.5)</div>

<p><b>3) 104 earthquakes per year (Week 7 p.65).</b> Average 104 earthquakes/year (λ = 104/year). Probability of at most 1 earthquake in a given week (t = 1/52 year):</p>
<div class="model">λt = 104 × (1/52) = 2  ⇒  X ~ Poisson(2)
P(X ≤ 1) = P(X = 0) + P(X = 1) = e<sup>−2</sup>·2<sup>0</sup>/0! + e<sup>−2</sup>·2<sup>1</sup>/1! = 3e<sup>−2</sup> ≈ 0.4060 ≈ 0.41</div>

<p><b>4) Common cold drug + Bayes (Week 8 p.20).</b> Normally, the number of colds in a year is Poisson(5). A new drug reduces the parameter to λ = 3 in 75% of the population (event B: beneficial), and has no effect in 25% (B<sup>c</sup>, λ = 5). Someone who tries the drug for 1 year gets 2 colds (event C). Probability P(B | C) that the drug is beneficial for this person:</p>
<div class="model">P(C | B) = e<sup>−3</sup>·3<sup>2</sup>/2! = 4.5e<sup>−3</sup> ≈ 0.2240,    P(C | B<sup>c</sup>) = e<sup>−5</sup>·5<sup>2</sup>/2! = 12.5e<sup>−5</sup> ≈ 0.0842
P(B | C) = [P(C|B)·0.75] / [P(C|B)·0.75 + P(C|B<sup>c</sup>)·0.25]
         = (0.1680) / (0.1680 + 0.0211) = 0.672 / 0.756 ≈ 0.889  (exact: 0.8886)</div>
<p class="note">The 0.672/0.756 in the lecture notes is the same ratio obtained by dividing numerator and denominator by 0.25 (multiplying by 4).</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Do not forget to scale the time unit!</b> If the rate is λ = 2 per week, over 2 weeks the parameter is <b>λt = 4</b> (not 2!). If given "104 per year" and asked about "one week", use λt = 104/52 = 2.</li>
  <li><b>0! = 1 and λ<sup>0</sup> = 1 (not 0):</b> P(X = 0) = e<sup>−λ</sup> (not 0 or 1). "At least 1" = 1 − e<sup>−λ</sup>.</li>
  <li><b>Binomial–Poisson approximation condition:</b> If p is large (e.g., n = 10, p = 0.5), the Poisson approximation is <b>poor</b> (binomial variance is np(1−p) = 2.5 whereas Poisson variance is λ = 5!). We need n large and p small.</li>
  <li><b>Standard deviation ≠ λ:</b> Var(X) = λ, so SD(X) = <b>√λ</b>.</li>
  <li><b>Poisson + Bayes combination (Week 8 p.20):</b> When the Poisson parameter depends on the group, plug the Poisson PMF as the likelihood into Bayes's formula.</li>
</ul></div>
`;

  PT.content.concepts['4.5'] = [
    {
      q: 'For X ~ Poisson(λ), what are E[X], Var(X), and SD(X), respectively?',
      options: ['λ, λ, and √λ', 'λ, λ<sup>2</sup>, and λ', 'λ, λ(1 − λ), and √(λ(1 − λ))', '1/λ, 1/λ<sup>2</sup>, and 1/λ'],
      answer: 0,
      explain: 'For Poisson(λ), E[X] = Var(X) = λ (Week 7 p.54–57); hence the standard deviation is SD(X) = √λ. 1/λ and 1/λ² belong to the exponential distribution.',
    },
    {
      q: 'When is the Poisson(λ = np) approximation to Binomial(n, p) accurate?',
      options: [
        'When n is large, p is small, and np is moderate',
        'When n is small and p ≈ 0.5',
        'When n is large and p ≈ 0.5',
        'When p is very close to 1',
      ],
      answer: 0,
      explain: 'The Poisson approximation holds when n → ∞, p → 0, and λ = np stays fixed/moderate (Week 7 p.48–50). When p ≈ 0.5, np(1−p) ≈ np/2 ≠ np, so the approximation breaks down.',
    },
    {
      q: 'If the number of misprints on a page is X ~ Poisson(λ = 1/2), what is the probability of at least 1 misprint on the page?',
      options: ['1 − e<sup>−1/2</sup> ≈ 0.393', 'e<sup>−1/2</sup> ≈ 0.607', '1 − (1/2)e<sup>−1/2</sup> ≈ 0.697', '(1/2)e<sup>−1/2</sup> ≈ 0.303'],
      answer: 0,
      explain: 'P(X ≥ 1) = 1 − P(X = 0) = 1 − e<sup>−1/2</sup> ≈ 0.3935 (Week 7 p.52–53). e<sup>−1/2</sup> is the probability of zero misprints.',
    },
    {
      q: 'Earthquakes occur as a Poisson process with rate λ = 2 per week. What is the probability of at least 3 earthquakes in the next 2 weeks?',
      options: ['1 − 13e<sup>−4</sup>', '1 − 5e<sup>−2</sup>', '1 − 13e<sup>−2</sup>', '8e<sup>−4</sup>'],
      answer: 0,
      explain: 'For t = 2 weeks, λt = 4. P(N(2) ≥ 3) = 1 − e<sup>−4</sup>(1 + 4 + 4²/2!) = 1 − (1 + 4 + 8)e<sup>−4</sup> = 1 − 13e<sup>−4</sup> ≈ 0.7619 (Week 7 p.63–64).',
    },
    {
      q: 'In a region with an average of 104 earthquakes per year (Poisson process), what is the probability of at most 1 earthquake in a given week?',
      options: ['3e<sup>−2</sup> ≈ 0.406', '2e<sup>−2</sup> ≈ 0.271', 'e<sup>−2</sup> ≈ 0.135', '1 − 3e<sup>−2</sup> ≈ 0.594'],
      answer: 0,
      explain: 't = 1/52 year ⇒ λt = 104/52 = 2. P(X ≤ 1) = P(0) + P(1) = e<sup>−2</sup> + 2e<sup>−2</sup> = 3e<sup>−2</sup> ≈ 0.4060 (Week 7 p.65).',
    },
    {
      q: 'In a Poisson process with rate λ = 2 per week, what is P(X &gt; t) for the time X from now until the next earthquake?',
      options: ['e<sup>−2t</sup>', '1 − e<sup>−2t</sup>', '2e<sup>−2t</sup>', 'e<sup>−2</sup>·2<sup>t</sup>/t!'],
      answer: 0,
      explain: 'X &gt; t occurs if and only if there are 0 earthquakes in the first t weeks: P(X &gt; t) = P(N(t) = 0) = e<sup>−λt</sup> = e<sup>−2t</sup> (Week 7 p.64). 1 − e<sup>−2t</sup> is the CDF F(t) = P(X ≤ t).',
    },
    {
      q: 'In the cold drug example (Week 8 p.20; 75% beneficial with λ = 3, 25% ineffective with λ = 5), why does the probability that the drug is beneficial increase from 75% to ~88.9% after observing 2 colds in a year?',
      options: [
        'Observing 2 colds is much more likely under λ = 3 (≈0.224) than under λ = 5 (≈0.084)',
        'Because λ = 3 < λ = 5, the posterior always increases regardless of the observation',
        'Because in a Poisson distribution P(X = 2) is always greater than 3/4',
        'Because we take the sum of two Poisson random variables',
      ],
      answer: 0,
      explain: 'Bayesian updating is driven by the likelihood ratio: P(X=2|λ=3)/P(X=2|λ=5) = (4.5e<sup>−3</sup>)/(12.5e<sup>−5</sup>) ≈ 2.66 &gt; 1; hence the odds rise from 3 to ~8 and the probability from 0.75 to ~0.889 (Week 8 p.20). (For e.g. 8 colds, the posterior would drop.)',
    },
    {
      q: 'Using the Poisson recursion Eq. (7.6), given P(X = 3), how do you compute P(X = 4)?',
      options: [
        'P(X = 4) = (λ / 4) · P(X = 3)',
        'P(X = 4) = (λ / 3) · P(X = 3)',
        'P(X = 4) = (4 / λ) · P(X = 3)',
        'P(X = 4) = λ · e<sup>−λ</sup> · P(X = 3)',
      ],
      answer: 0,
      explain: 'P(X = i + 1) = [λ / (i + 1)] · P(X = i) (Week 7 p.66). For i = 3, the multiplier is λ/4.',
    },
    {
      q: 'What does the Poisson Paradigm (Week 7 p.58) state?',
      options: [
        'If n events each have small p<sub>i</sub> and are independent or at most weakly dependent, the number of events that occur is approximately Poisson(Σ p<sub>i</sub>)',
        'All p<sub>i</sub> must be strictly equal and the events completely independent, otherwise Poisson cannot be used',
        'A Poisson process is defined only in discrete time steps',
        'For large λ, the Poisson distribution always approaches a uniform distribution',
      ],
      answer: 0,
      explain: 'The Poisson Paradigm states that even if success probabilities p<sub>i</sub> differ and the events are weakly dependent, as long as each p<sub>i</sub> is small, the sum is approximately Poisson(Σ p<sub>i</sub>) (Week 7 p.58).',
    },
  ];

  /* ===================================================================== 4.6 */
  PT.content.summaries['4.6'] = `
<h2>4.6 Geometric and Negative Binomial Random Variables</h2>
<p class="note">Lecture notes: Week 6 p.91–106 (repeated: Week 7 p.31–46). Most formulas are images; rewritten in standard notation.</p>

<h3>When to use?</h3>
<p>Independent trials, each with success probability p ∈ (0, 1), are performed one after another:</p>
<ul>
  <li><b>Geometric(p) (Week 6 p.91):</b> X = <b>total number of trials until the first success</b> (first n − 1 trials are failures, n-th trial is a success). Support: <code>n = 1, 2, 3, …</code></li>
  <li><b>Negative Binomial(r, p) (Week 6 p.99–101):</b> X = <b>total number of trials until the r-th success</b> (r − 1 successes in the first n − 1 trials, and the r-th success on trial n). Support: <code>n = r, r + 1, …</code>. Special case: <b>r = 1 ⇒ Geometric(p)</b>.</li>
</ul>

<div class="model">Geometric(p) — Eq. (8.1) (Week 6 p.91–98):
  P(X = n) = (1 − p)<sup>n−1</sup> · p,           n = 1, 2, …
  P(X ≥ k) = (1 − p)<sup>k−1</sup>                  (first k − 1 trials all fail, Week 6 p.94)
  E[X] = 1 / p,      Var(X) = (1 − p) / p<sup>2</sup>

Negative Binomial(r, p) — Eq. (8.2) (Week 6 p.99–105):
  P(X = n) = C(n − 1, r − 1) · p<sup>r</sup> · (1 − p)<sup>n−r</sup>,    n = r, r + 1, …
  E[X] = r / p,      Var(X) = r(1 − p) / p<sup>2</sup></div>

<div class="tip"><b>Memoryless property — (not in the lecture notes):</b> The geometric random variable is memoryless:
<code>P(X &gt; m + k | X &gt; m) = P(X &gt; k) = (1 − p)<sup>k</sup></code>. Given that the first m trials failed, waiting for the first success from then on is just like starting from scratch. (Negative Binomial with r ≥ 2 is not memoryless.)</div>

<h3>Worked examples</h3>
<p><b>1) Drawing a black ball with replacement (Week 6 p.92–94).</b> An urn contains N white and M black balls; balls are drawn one by one <b>with replacement</b> until a black ball appears. With p = M/(M + N) and 1 − p = N/(M + N):</p>
<div class="model">(a) Exactly n draws needed:    P(X = n) = [N / (M + N)]<sup>n−1</sup> · [M / (M + N)] = M·N<sup>n−1</sup> / (M + N)<sup>n</sup>
(b) At least k draws needed:   P(X ≥ k) = [N / (M + N)]<sup>k−1</sup></div>

<p><b>2) Banach's matchbox problem (Week 6 p.102–103).</b> A pipe-smoking mathematician carries two matchboxes, one in his left pocket and one in his right, each initially holding N matches; each time he needs a match he picks a pocket with probability 1/2. What is the probability that <b>when he first discovers one box is empty</b>, the other box contains exactly k matches (k = 0, 1, …, N)?</p>
<div class="model">Event E (right box is first discovered empty):
  When the right pocket is chosen for the (N + 1)-st time, the left pocket has been chosen (N − k) times
  ⇒ total trials n = (N + 1) + (N − k) = 2N − k + 1,  r = N + 1,  p = 1/2
  P(E) = C(2N − k, N) · (1/2)<sup>2N−k+1</sup>
Since either box (right or left) can be discovered empty first (mutually exclusive and equally likely):
  2·P(E) = C(2N − k, N) · (1/2)<sup>2N−k</sup></div>

<p><b>3) Insurance hypertension screening (Week 6 p.106).</b> Let X = trial number of the first person with high blood pressure. Given E[X] = 5 ⇒ 1/p = 5 ⇒ <b>p = 0.2</b>.</p>
<div class="model">(a) 6th person tested is the <i>first</i> with high blood pressure (Geometric, p = 0.2):
    P(X = 6) = 0.8<sup>5</sup> · 0.2 = 0.065536 ≈ 0.06554

(b) 6th person tested is the <i>third</i> with high blood pressure (Negative Binomial, r = 3, p = 0.2):
    P(X = 6) = C(6 − 1, 3 − 1) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = C(5, 2) · 0.16<sup>3</sup> = 10 × 0.004096 = 0.04096</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Do not confuse the two definitions of Negative Binomial!</b> Some texts define it as "number of <i>failures</i> Y = X − r before the r-th success" (support 0, 1, … and E[Y] = r(1−p)/p). <b>END252E / Ross always uses total number of trials X:</b> support n = r, r+1, …, PMF <b>C(n − 1, r − 1) p<sup>r</sup> (1 − p)<sup>n−r</sup></b>, E[X] = <b>r/p</b>.</li>
  <li><b>C(n − 1, r − 1), not C(n, r):</b> The last (n-th) trial <i>must</i> be a success; we only choose the positions of the r − 1 successes among the first n − 1 trials.</li>
  <li><b>P(X ≥ k) vs. P(X &gt; k) (Geometric):</b> P(X ≥ k) = (1 − p)<sup>k−1</sup> (first k − 1 trials fail), whereas P(X &gt; k) = P(X ≥ k + 1) = (1 − p)<sup>k</sup>.</li>
  <li><b>Matchbox trap:</b> Discovering a box is empty happens on the <b>(N + 1)-st</b> selection, not the N-th (taking the N-th match does not reveal the box is empty!). Also remember the <b>×2</b> factor from left/right symmetry.</li>
  <li><b>Invert E[X] to get p:</b> E[X] = 5 ⇒ p = 1/5 = 0.2 (not p = 5!).</li>
</ul></div>
`;

  PT.content.concepts['4.6'] = [
    {
      q: 'According to the lecture notes definition, what does X ~ Geometric(p) count and what is its PMF?',
      options: [
        'Total number of trials up to and including the first success; P(X = n) = (1 − p)<sup>n−1</sup>p, n = 1, 2, …',
        'Number of failures before the first success; P(X = n) = (1 − p)<sup>n</sup>p, n = 0, 1, …',
        'Probability that the first success occurs within n trials; P(X = n) = p<sup>n</sup>',
        'Continuous waiting time until the first success; f(t) = pe<sup>−pt</sup>',
      ],
      answer: 0,
      explain: 'In Ross / END252E, Geometric(p) is the total number of trials including the first success (n = 1, 2, …): the first n−1 trials fail and trial n succeeds (Week 6 p.91, Eq. 8.1).',
    },
    {
      q: 'For X ~ Geometric(p), what is P(X ≥ k), the probability that at least k trials are needed for the first success?',
      options: ['(1 − p)<sup>k−1</sup>', '(1 − p)<sup>k</sup>', '1 − (1 − p)<sup>k−1</sup>', '(1 − p)<sup>k−1</sup>p'],
      answer: 0,
      explain: 'Needing at least k trials means the first k − 1 trials are all failures: P(X ≥ k) = (1 − p)<sup>k−1</sup> (Week 6 p.93–94). (1 − p)<sup>k</sup> is P(X &gt; k).',
    },
    {
      q: 'For X ~ Negative Binomial(r, p) (lecture definition: total trials until the r-th success), what are E[X] and Var(X)?',
      options: [
        'E[X] = r/p,  Var(X) = r(1 − p)/p<sup>2</sup>',
        'E[X] = r(1 − p)/p,  Var(X) = r(1 − p)/p<sup>2</sup>',
        'E[X] = rp,  Var(X) = rp(1 − p)',
        'E[X] = 1/p,  Var(X) = (1 − p)/p<sup>2</sup>',
      ],
      answer: 0,
      explain: 'Week 6 p.104–105: E[X] = r/p and Var(X) = r(1 − p)/p<sup>2</sup>. (The second option is the mean of the failure-count convention; the notes use total trials.)',
    },
    {
      q: 'Why does the Negative Binomial PMF have the coefficient C(n − 1, r − 1) instead of C(n, r)?',
      options: [
        'The r-th success must occur on trial n; the remaining r − 1 successes are placed among the first n − 1 trials',
        'The first trial must always be a failure',
        'n and r are always shifted down by 1 by convention',
        'C(n, r) would make the probabilities sum to more than 1, so it is arbitrarily reduced',
      ],
      answer: 0,
      explain: 'For the r-th success to occur on trial n, there must be exactly r − 1 successes in the first n − 1 trials and a success on trial n (Week 6 p.100).',
    },
    {
      q: 'In the insurance hypertension screening example (Week 6 p.106), E[X] = 5 for the trial number of the first positive case. What is the probability that the 6th person tested is the <i>first</i> with high blood pressure?',
      options: ['0.8<sup>5</sup> · 0.2 ≈ 0.06554', '0.8<sup>6</sup> · 0.2 ≈ 0.05243', 'C(6, 1) · 0.2 · 0.8<sup>5</sup> ≈ 0.3932', '0.2<sup>5</sup> · 0.8 ≈ 0.00026'],
      answer: 0,
      explain: 'E[X] = 1/p = 5 ⇒ p = 0.2. P(X = 6) = (1 − 0.2)<sup>5</sup>(0.2) = 0.8<sup>5</sup>(0.2) = 0.065536 ≈ 0.06554 (Week 6 p.106). The C(6,1) factor is for the binomial (1 success in any position).',
    },
    {
      q: 'In the same insurance example (p = 0.2), what is the probability that the 6th person tested is the <i>third</i> person with high blood pressure?',
      options: [
        'C(5, 2) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.04096',
        'C(6, 3) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.08192',
        'C(5, 3) · 0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.04096 (wrong formula)',
        '0.2<sup>3</sup> · 0.8<sup>3</sup> = 0.004096',
      ],
      answer: 0,
      explain: 'Negative Binomial (r = 3, p = 0.2, n = 6): C(6−1, 3−1) · 0.2³ · 0.8³ = C(5, 2) · 0.16³ = 10 × 0.004096 = 0.04096 (Week 6 p.106). C(6,3) is binomial (does not require the 6th person to be positive).',
    },
    {
      q: 'In Banach\'s matchbox problem (N matches in each pocket), why is r = N + 1 used when a box is <i>first discovered</i> to be empty?',
      options: [
        'Taking the N-th match empties the box, but it is only discovered empty on the (N + 1)-st reach into that pocket',
        'Each box actually starts with N + 1 matches',
        'To account for the 1 remaining match in the other pocket',
        'Because there are two pockets, 1 is added to N',
      ],
      answer: 0,
      explain: 'If a box holds N matches, the N-th selection removes the last match; emptiness is only discovered on the (N + 1)-st selection from that pocket (Week 6 p.102–103). Meanwhile N − k matches were taken from the other pocket.',
    },
    {
      q: 'In the urn drawing example with replacement (N white, M black), what is E[X] for the number of draws X until the first black ball?',
      options: ['(M + N) / M', 'M / (M + N)', '(M + N) / N', 'N / M'],
      answer: 0,
      explain: 'Since the probability of drawing black is p = M/(M + N), X ~ Geometric(p) and E[X] = 1/p = (M + N)/M = 1 + N/M (Week 6 p.92–96).',
    },
    {
      q: 'By the memoryless property (not in the lecture notes), in a Geometric(p = 0.25) experiment, given that the first 4 trials failed, what is the probability P(X &gt; 6 | X &gt; 4) of needing <i>at least 3 more</i> trials for the first success?',
      options: ['(0.75)<sup>2</sup> = 9/16', '(0.75)<sup>6</sup>', '(0.75)<sup>3</sup>', '(0.75)<sup>2</sup>(0.25)'],
      answer: 0,
      explain: 'Memorylessness: P(X &gt; 4 + 2 | X &gt; 4) = P(X &gt; 2) = P(X ≥ 3) = (1 − p)<sup>2</sup> = 0.75<sup>2</sup> = 9/16. The first 4 failures are forgotten.',
    },
  ];

  /* ===================================================================== 4.7 */
  PT.content.summaries['4.7'] = `
<h2>4.7 Hypergeometric and Multinomial Distributions</h2>
<p class="note">Lecture notes: Week 7 p.67–83 (repeated: Week 8 p.22–38). Most formulas are images; rewritten in standard notation.</p>

<h3>1) Hypergeometric Distribution — Hypergeometric(n, N, m) (Week 7 p.67–75)</h3>
<p><b>When to use?</b> An urn contains <b>N</b> balls in total: <b>m</b> white and <b>N − m</b> black. When <b>n</b> balls are selected randomly <b>without replacement</b>, the number of white balls chosen X follows a hypergeometric distribution.</p>
<div class="model">Hypergeometric(n, N, m) — Eq. (8.4):
  P(X = i) = [ C(m, i) · C(N − m, n − i) ] / C(N, n)
  Support: max(0, n − (N − m)) ≤ i ≤ min(n, m)       (or i = 0, …, n with C(a,b)=0)

  Letting p = m / N:
  E[X]   = n · (m / N) = np                          (Week 7 p.72–73)
  Var(X) = np(1 − p) · [ 1 − (n − 1)/(N − 1) ]
         = np(1 − p) · [ (N − n) / (N − 1) ]         (Week 7 p.74–75)</div>

<p><b>Hypergeometric vs. Binomial (Week 7 p.70–71):</b></p>
<ul>
  <li><b>With replacement</b> ⇒ independent trials ⇒ <b>Binomial(n, p = m/N)</b>. <b>Without replacement</b> ⇒ dependent draws ⇒ <b>Hypergeometric(n, N, m)</b>.</li>
  <li>Both share the exact same expected value: <b>E[X] = np</b>.</li>
  <li>Because of the finite population correction factor <code>(N − n)/(N − 1)</code>, the hypergeometric variance is <b>strictly smaller</b> than the binomial variance for n ≥ 2. (For n = 1, the factor is 1; with/without replacement makes no difference for a single draw!)</li>
  <li><b>Binomial approximation (Week 7 p.70–71):</b> If N and m are very large compared to n (small sample relative to population), the probability of white stays close to p = m/N on every draw, so Hypergeometric(n, N, m) ≈ Binomial(n, m/N).</li>
</ul>

<p><b>Example 1 — Electronic lot acceptance (Week 7 p.68–69).</b> From a lot of 10 items, 3 are randomly tested without replacement; the lot is accepted if all 3 are nondefective (0 defectives). 30% of lots contain 4 defectives, and 70% contain 1 defective. What proportion of lots are rejected?</p>
<div class="model">P(accept) = P(accept | 4 defectives)·(3/10) + P(accept | 1 defective)·(7/10)
          = [ C(4,0)C(6,3) / C(10,3) ]·(3/10) + [ C(1,0)C(9,3) / C(10,3) ]·(7/10)
          = (20/120)(0.3) + (84/120)(0.7) = 0.05 + 0.49 = 54/100 = 0.54
⇒  Proportion rejected = 1 − 0.54 = 0.46 (46%)</div>

<h3>2) Multinomial Distribution (Week 7 p.76–81)</h3>
<p><b>When to use?</b> Generalizes the binomial from 2 outcomes to <b>k possible outcomes</b>. In <b>n</b> independent trials, each trial produces outcome E<sub>1</sub>, …, E<sub>k</sub> with probabilities p<sub>1</sub>, …, p<sub>k</sub> (Σp<sub>j</sub> = 1). If X<sub>j</sub> = number of times E<sub>j</sub> occurs (Σx<sub>j</sub> = n):</p>
<div class="model">Multinomial(n; p<sub>1</sub>, …, p<sub>k</sub>):
  f(x<sub>1</sub>, …, x<sub>k</sub>; p<sub>1</sub>, …, p<sub>k</sub>, n) = [ n! / (x<sub>1</sub>! x<sub>2</sub>! ⋯ x<sub>k</sub>!) ] · p<sub>1</sub><sup>x<sub>1</sub></sup> p<sub>2</sub><sup>x<sub>2</sub></sup> ⋯ p<sub>k</sub><sup>x<sub>k</sub></sup>
  (Σx<sub>j</sub> = n,  Σp<sub>j</sub> = 1)
  (not in the lecture notes) Marginally, each X<sub>j</sub> ~ Bin(n, p<sub>j</sub>) ⇒ E[X<sub>j</sub>] = np<sub>j</sub>, Var(X<sub>j</sub>) = np<sub>j</sub>(1 − p<sub>j</sub>)</div>

<p><b>Example 2 — 3 airport runways (Week 7 p.80–81).</b> Arriving planes use runways 1, 2, 3 with probabilities p<sub>1</sub> = 2/9, p<sub>2</sub> = 1/6, p<sub>3</sub> = 11/18 (sum = 4/18 + 3/18 + 11/18 = 1). Probability that 6 randomly arriving planes distribute as (2, 1, 3):</p>
<div class="model">f(2, 1, 3; 2/9, 1/6, 11/18, 6) = [ 6! / (2! 1! 3!) ] · (2/9)<sup>2</sup> · (1/6)<sup>1</sup> · (11/18)<sup>3</sup>
                               = 60 · (4/81) · (1/6) · (1331/5832) = 13310 / 118098 ≈ 0.1127</div>

<h3>3) Multivariate Hypergeometric Distribution (Week 7 p.82–83)</h3>
<p><b>When to use?</b> Generalizes the hypergeometric from 2 classes to <b>k classes</b> (the <b>without-replacement</b> counterpart of the multinomial). N items are partitioned into k classes of sizes a<sub>1</sub>, …, a<sub>k</sub> (Σa<sub>j</sub> = N); when n items are chosen without replacement, the probability of getting x<sub>1</sub>, …, x<sub>k</sub> items from the classes (Σx<sub>j</sub> = n) is:</p>
<div class="model">Multivariate Hypergeometric:
  f(x<sub>1</sub>, …, x<sub>k</sub>; a<sub>1</sub>, …, a<sub>k</sub>, N, n) = [ C(a<sub>1</sub>, x<sub>1</sub>) · C(a<sub>2</sub>, x<sub>2</sub>) ⋯ C(a<sub>k</sub>, x<sub>k</sub>) ] / C(N, n)
  (Σx<sub>j</sub> = n,  Σa<sub>j</sub> = N)</div>

<p><b>Example 3 — Blood types (Week 7 p.83).</b> In a group of 10 people, 3 have type O, 4 have type A, and 3 have type B. Probability that a random sample of 5 (without replacement) contains 1 O, 2 A, and 2 B:</p>
<div class="model">f(1, 2, 2; 3, 4, 3, 10, 5) = [ C(3,1) · C(4,2) · C(3,2) ] / C(10,5)
                           = (3 · 6 · 3) / 252 = 54 / 252 = 3 / 14 ≈ 0.2143</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>With vs. without replacement (2×2 matrix):</b>
    2 classes + with replacement = <b>Binomial</b> · 2 classes + without replacement = <b>Hypergeometric</b> · k classes + with replacement/independent = <b>Multinomial</b> · k classes + without replacement = <b>Multivariate Hypergeometric</b>.</li>
  <li><b>Numerator-denominator sanity check:</b> In hypergeometric and multivariate hypergeometric formulas, the top indices in the numerator must sum to N, and the bottom indices must sum to n!</li>
  <li><b>Accept vs. Reject:</b> In the lot inspection example (Week 7 p.68–69), 0.54 is the <i>acceptance</i> probability; because the question asks for the <b>rejected</b> fraction, the answer is 1 − 0.54 = 0.46.</li>
  <li><b>Do not forget the multinomial coefficient:</b> p<sub>1</sub><sup>x<sub>1</sub></sup>⋯p<sub>k</sub><sup>x<sub>k</sub></sup> is the probability of one specific sequence; multiply by n!/(x<sub>1</sub>!⋯x<sub>k</sub>!).</li>
  <li><b>Hypergeometric variance correction factor:</b> The denominator is <b>N − 1</b>, not N: (N − n)/(N − 1) = 1 − (n − 1)/(N − 1).</li>
</ul></div>
`;

  PT.content.concepts['4.7'] = [
    {
      q: 'From an urn with N = 20 balls (m = 8 white, 12 black), n = 5 balls are drawn <i>without replacement</i>. What are the distribution and E[X] of the number of white balls X?',
      options: [
        'Hypergeometric(5, 20, 8), E[X] = 5 · (8/20) = 2',
        'Binomial(5, 8/20), E[X] = 2',
        'Hypergeometric(5, 20, 8), E[X] = 8/5 = 1.6',
        'Multinomial(5; 8/20, 12/20), E[X] = 2',
      ],
      answer: 0,
      explain: 'Sampling without replacement ⇒ Hypergeometric(n=5, N=20, m=8). Expected value E[X] = nm/N = 5×8/20 = 2 (Week 7 p.67, 73).',
    },
    {
      q: 'For the same n and p = m/N (with n ≥ 2), how do the mean and variance of Hypergeometric(n, N, m) compare to those of Binomial(n, p)?',
      options: [
        'Their means are equal (np); the hypergeometric variance is smaller by the factor (N − n)/(N − 1)',
        'Both their means and variances are equal',
        'The hypergeometric variance is larger than the binomial variance',
        'The hypergeometric mean is np(N − n)/(N − 1)',
      ],
      answer: 0,
      explain: 'E[X] = np is identical in both; Var<sub>HG</sub> = np(1 − p)(N − n)/(N − 1) &lt; np(1 − p) (for n ≥ 2, N &gt; 1) (Week 7 p.73–75). Sampling without replacement depletes the population and reduces variability.',
    },
    {
      q: 'Under what condition is Hypergeometric(n, N, m) well approximated by Binomial(n, p = m/N)?',
      options: [
        'When N and m are very large relative to the sample size n',
        'When n is very close to N (n ≈ N)',
        'When p = m/N is very small while N is also small',
        'Never',
      ],
      answer: 0,
      explain: 'When the population N (and m) is large relative to n, the composition barely changes across draws and the hypergeometric approaches Bin(n, m/N) (Week 7 p.70–71). When n = N, Var<sub>HG</sub> = 0!',
    },
    {
      q: 'In the electronic lot inspection example (Week 7 p.68–69; N = 10, n = 3, 30% have 4 defectives, 70% have 1 defective; accepted if 0 defectives found), what proportion of lots are rejected?',
      options: ['0.46 (46%)', '0.54 (54%)', '0.30 (30%)', '0.167'],
      answer: 0,
      explain: 'P(accept) = [C(6,3)/C(10,3)](0.3) + [C(9,3)/C(10,3)](0.7) = (20/120)(0.3) + (84/120)(0.7) = 0.05 + 0.49 = 0.54 ⇒ P(reject) = 1 − 0.54 = 0.46 (Week 7 p.69).',
    },
    {
      q: 'What are the two key features that distinguish the Multinomial distribution from the Hypergeometric distribution?',
      options: [
        'There are k ≥ 2 outcome categories and the trials are independent (constant probabilities / with replacement)',
        'There are only 2 outcome categories and sampling is without replacement',
        'The number of trials is random',
        'The probabilities may sum to Σ p<sub>j</sub> &gt; 1',
      ],
      answer: 0,
      explain: 'Multinomial: n independent trials, k categories, constant p<sub>1</sub>,…,p<sub>k</sub> (Σp<sub>j</sub> = 1) (Week 7 p.76–79). The without-replacement k-category model is Multivariate Hypergeometric.',
    },
    {
      q: 'In the airport runway example (Week 7 p.80–81; p<sub>1</sub> = 2/9, p<sub>2</sub> = 1/6, p<sub>3</sub> = 11/18), what is the multinomial coefficient 6!/(2!1!3!) for 6 planes distributing as (2, 1, 3)?',
      options: ['60', '120', '30', '20'],
      answer: 0,
      explain: '6!/(2!1!3!) = 720 / (2 · 1 · 6) = 60. Each of these 60 sequences has probability (2/9)²(1/6)(11/18)³ ⇒ total ≈ 0.1127 (Week 7 p.81).',
    },
    {
      q: 'In the blood type example (Week 7 p.83; 3 O, 4 A, 3 B — 10 people total), what is the probability that 5 people chosen without replacement have 1 O, 2 A, and 2 B?',
      options: ['3/14 ≈ 0.2143', '1/14', '9/14', '30 · (0.3)(0.4)<sup>2</sup>(0.3)<sup>2</sup>'],
      answer: 0,
      explain: 'Multivariate Hypergeometric: C(3,1)C(4,2)C(3,2)/C(10,5) = (3·6·3)/252 = 54/252 = 3/14 (Week 7 p.83). Option D is the with-replacement (multinomial) formula.',
    },
    {
      q: 'What mistake is made if Multinomial is used instead of Multivariate Hypergeometric when choosing n = 5 people without replacement from 10 people (3 O, 4 A, 3 B)?',
      options: [
        'It models without-replacement sampling as independent (with replacement), allowing the same person to be chosen multiple times',
        'It ignores the ordering of the categories',
        'The total probabilities exceed 1',
        'No mistake; both formulas always give the same answer',
      ],
      answer: 0,
      explain: 'Since N = 10 is small and n = 5 is half the population, draws without replacement are strongly dependent. Multinomial gives 30·(0.3)(0.4)²(0.3)² = 0.1296 whereas the exact answer is 3/14 ≈ 0.2143.',
    },
    {
      q: 'In a hypergeometric experiment with N = 10, m = 4, and n = 10 (all balls are drawn), what is the variance of X?',
      options: ['0', '10 · (0.4)(0.6) = 2.4', '4', '0.24'],
      answer: 0,
      explain: 'When n = N = 10, all balls are drawn so X is deterministically 4 (no randomness), and the correction factor (N − n)/(N − 1) = 0/9 = 0 ⇒ Var(X) = 0 (Week 7 p.75).',
    },
  ];

  /* ===================================================================== 4.8 */
  PT.content.summaries['4.8'] = `
<h2>4.8 Expected Value of Sums of Random Variables</h2>
<p class="note">Lecture notes: Week 8 p.39–53. Most formulas are images; rewritten in standard notation.</p>

<h3>Core theorems (Week 8 p.43–47)</h3>
<p>On a finite or countable sample space S where each outcome s ∈ S has probability p(s) = P({s}):</p>
<div class="model">Proposition 9.1 (Week 8 p.43–44):
  E[X] = Σ<sub>s∈S</sub> X(s) · p(s)          (weighted average directly over sample space outcomes)

Corollary 9.2 — Linearity of expectation (Week 8 p.46–47):
  E[ X<sub>1</sub> + X<sub>2</sub> + ⋯ + X<sub>n</sub> ] = E[X<sub>1</sub>] + E[X<sub>2</sub>] + ⋯ + E[X<sub>n</sub>]</div>
<div class="tip"><b>Most powerful property:</b> Corollary 9.2 <b>DOES NOT require independence</b> of X<sub>1</sub>, …, X<sub>n</sub>! No matter how dependent they are, the expected value of a sum is always the sum of the expected values. (This also holds in general continuous settings, Week 8 p.39.)</div>

<h3>Indicator Random Variables Method</h3>
<p>In many complex "expected count" problems, finding the PMF of X is very hard; however, writing X as a sum of 0–1 <b>indicator</b> random variables reduces the solution to a single line:</p>
<div class="model">I<sub>i</sub> = 1 (if the i-th event occurs),  0 (otherwise)
⇒  E[I<sub>i</sub>] = 1 · P(I<sub>i</sub> = 1) + 0 · P(I<sub>i</sub> = 0) = P(I<sub>i</sub> = 1)
⇒  X = Σ<sub>i</sub> I<sub>i</sub>  ⇒  E[X] = Σ<sub>i</sub> P(I<sub>i</sub> = 1)</div>

<h3>Worked examples</h3>
<p><b>1) Splitting 5 coin tosses (Week 8 p.41) and 2 coin tosses (Week 8 p.45).</b> In 5 tosses, if X = heads in the first 3 tosses and Y = heads in the last 2 tosses, then Z = X + Y is total heads; e.g., for s = (h,t,h,t,h), Z(s) = 2 + 1 = 3. In 2 tosses (Week 8 p.45), by Proposition 9.1: E[X] = 2p<sup>2</sup> + 1·p(1−p) + 1·(1−p)p + 0·(1−p)<sup>2</sup> = 2p.</p>

<p><b>2) Sum of n fair dice (Week 8 p.48).</b> X<sub>i</sub> = outcome of the i-th die ⇒ E[X<sub>i</sub>] = (1+2+3+4+5+6)/6 = 21/6 = 7/2 = 3.5:</p>
<div class="model">E[X] = E[ Σ<sub>i=1..n</sub> X<sub>i</sub> ] = Σ<sub>i=1..n</sub> E[X<sub>i</sub>] = 3.5n</div>

<p><b>3) Daily accidents on three highways (Week 8 p.49–50).</b> Daily accident counts on three highways follow Poisson(0.3), Poisson(0.5), and Poisson(0.7), respectively. Expected total accidents today:</p>
<div class="model">E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = E[X<sub>1</sub>] + E[X<sub>2</sub>] + E[X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = 1.5</div>

<p><b>4) Balls into boxes — indicator variables (Week 8 p.51–53).</b> 10 balls are tossed into 5 boxes; each ball independently lands in box i with probability p<sub>i</sub> (Σ<sub>i=1..5</sub> p<sub>i</sub> = 1). The number of balls in any box i is ~ Bin(10, p<sub>i</sub>).</p>
<div class="model">(a) Expected number of empty boxes:
    X<sub>i</sub> = 1 (if box i is empty), 0 (otherwise).  P(X<sub>i</sub> = 1) = (1 − p<sub>i</sub>)<sup>10</sup>
    E[ Σ<sub>i=1..5</sub> X<sub>i</sub> ] = Σ<sub>i=1..5</sub> E[X<sub>i</sub>] = Σ<sub>i=1..5</sub> (1 − p<sub>i</sub>)<sup>10</sup>

(b) Expected number of boxes with exactly 1 ball:
    Y<sub>i</sub> = 1 (if box i has exactly 1 ball), 0 (otherwise).  P(Y<sub>i</sub> = 1) = C(10, 1) p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup> = 10 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup>
    E[ Σ<sub>i=1..5</sub> Y<sub>i</sub> ] = Σ<sub>i=1..5</sub> E[Y<sub>i</sub>] = Σ<sub>i=1..5</sub> 10 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup></div>
<p><i>(not in the lecture notes) Equal-probability check (p<sub>i</sub> = 1/5):</i> Expected empty boxes = 5(0.8)<sup>10</sup> ≈ 0.5369; expected boxes with exactly 1 ball = 5·10·(0.2)(0.8)<sup>9</sup> = 10(0.8)<sup>9</sup> ≈ 1.3422. Note: X<sub>1</sub>, …, X<sub>5</sub> are <b>dependent</b> (they cannot all equal 1 simultaneously!), yet E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] is exact.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>No independence needed for E — but YES for Var!</b> <code>E[X + Y] = E[X] + E[Y]</code> always holds. However, <code>Var(X + Y) = Var(X) + Var(Y)</code> <i>(not in the lecture notes)</i> holds only when X and Y are independent (or uncorrelated)! In the balls-in-boxes problem, the X<sub>i</sub>'s are dependent, so you cannot simply add their variances.</li>
  <li><b>Expectation ≠ product:</b> In general, E[X · Y] ≠ E[X] · E[Y] (equality holds under independence, not in general).</li>
  <li><b>Index indicators over the right objects:</b> When asked for "expected number of empty boxes", index over <b>boxes</b> (i = 1..5), not over <i>balls</i>; compute the single-box probability and sum.</li>
  <li><b>Ball count in a single box is binomial:</b> With n balls and probability p<sub>i</sub> for box i, the count in box i is Bin(n, p<sub>i</sub>); "exactly k balls" has probability C(n, k) p<sub>i</sub><sup>k</sup> (1 − p<sub>i</sub>)<sup>n−k</sup>.</li>
  <li><b>Symmetric sum for equal probabilities:</b> When p<sub>i</sub> = 1/m, Σ<sub>i=1..m</sub> of identical terms equals m × (single-box probability).</li>
</ul></div>
`;

  PT.content.concepts['4.8'] = [
    {
      q: 'When does Corollary 9.2 (E[X<sub>1</sub> + ⋯ + X<sub>n</sub>] = E[X<sub>1</sub>] + ⋯ + E[X<sub>n</sub>]) hold?',
      options: [
        'Always (provided expectations are finite; X<sub>1</sub>, …, X<sub>n</sub> do not need to be independent)',
        'Only when X<sub>1</sub>, …, X<sub>n</sub> are mutually independent',
        'Only when all X<sub>i</sub> have the same distribution',
        'Only when X<sub>i</sub> take nonnegative integer values',
      ],
      answer: 0,
      explain: 'Linearity of expectation does not require independence! The proof in Week 8 p.46–47 only uses the definition E[X] = Σ X(s)p(s).',
    },
    {
      q: '10 balls are tossed independently into 5 boxes (with probability p<sub>i</sub> for box i). What is true about the empty-box indicators X<sub>1</sub>, …, X<sub>5</sub>?',
      options: [
        'The X<sub>i</sub> are dependent, yet E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] still holds exactly',
        'The X<sub>i</sub> are independent, which allows E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>]',
        'Because X<sub>i</sub> are dependent, E[Σ X<sub>i</sub>] = Σ E[X<sub>i</sub>] is only an approximation',
        'Var(Σ X<sub>i</sub>) = Σ Var(X<sub>i</sub>) also holds despite the dependence',
      ],
      answer: 0,
      explain: 'All five boxes cannot be empty at once (P(X<sub>1</sub>=…=X<sub>5</sub>=1) = 0 ≠ Π P(X<sub>i</sub>=1)), so the X<sub>i</sub> are dependent; however, Corollary 9.2 does not require independence (Week 8 p.51–52).',
    },
    {
      q: 'When 10 balls are tossed independently into 5 boxes (probability p<sub>i</sub> for box i), what is the expected number of empty boxes?',
      options: [
        'Σ<sub>i=1..5</sub> (1 − p<sub>i</sub>)<sup>10</sup>',
        'Σ<sub>i=1..5</sub> p<sub>i</sub><sup>10</sup>',
        '5 · (1 − p<sub>1</sub>)<sup>10</sup>',
        '(1 − Σ<sub>i=1..5</sub> p<sub>i</sub>)<sup>10</sup>',
      ],
      answer: 0,
      explain: 'Box i is empty if none of the 10 balls land in it: P(X<sub>i</sub> = 1) = (1 − p<sub>i</sub>)<sup>10</sup>. Summing gives Σ<sub>i=1..5</sub> (1 − p<sub>i</sub>)<sup>10</sup> (Week 8 p.52).',
    },
    {
      q: 'In the same problem (10 balls, 5 boxes, probabilities p<sub>i</sub>), what is the expected number of boxes containing exactly 1 ball?',
      options: [
        'Σ<sub>i=1..5</sub> 10 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup>',
        'Σ<sub>i=1..5</sub> p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup>',
        'Σ<sub>i=1..5</sub> 5 p<sub>i</sub> (1 − p<sub>i</sub>)<sup>4</sup>',
        '10 · Σ<sub>i=1..5</sub> p<sub>i</sub> = 10',
      ],
      answer: 0,
      explain: 'The number of balls in box i is Bin(10, p<sub>i</sub>), so P(Y<sub>i</sub> = 1) = C(10, 1) p<sub>i</sub> (1 − p<sub>i</sub>)<sup>9</sup> = 10 p<sub>i</sub>(1 − p<sub>i</sub>)<sup>9</sup> (Week 8 p.53). Option B misses the C(10,1) = 10 ways to pick the ball.',
    },
    {
      q: 'Daily accident counts on three highways are Poisson(0.3), Poisson(0.5), and Poisson(0.7). What is the expected total number of accidents today?',
      options: ['1.5', '0.5', '0.105', 'Cannot be determined without knowing if they are independent'],
      answer: 0,
      explain: 'E[X<sub>1</sub> + X<sub>2</sub> + X<sub>3</sub>] = 0.3 + 0.5 + 0.7 = 1.5 (Week 8 p.49–50). Independence is not needed!',
    },
    {
      q: 'When n fair dice are rolled, what is the expected value of the sum of the outcomes?',
      options: ['3.5n', '3n', '6n', '3.5'],
      answer: 0,
      explain: 'For each die, E[X<sub>i</sub>] = (1+2+3+4+5+6)/6 = 7/2 = 3.5 ⇒ E[Σ<sub>i=1..n</sub> X<sub>i</sub>] = 3.5n (Week 8 p.48).',
    },
    {
      q: 'If I is the indicator random variable for event A (1 if A occurs, 0 otherwise), what is E[I]?',
      options: ['P(A)', '1 − P(A)', 'P(A)(1 − P(A))', '1/P(A)'],
      answer: 0,
      explain: 'E[I] = 1·P(A) + 0·P(A<sup>c</sup>) = P(A). This turns the expectation of a counting random variable into a sum of event probabilities (Week 8 p.52).',
    },
    {
      q: 'When 10 balls are tossed into 5 boxes <i>equally likely</i> (p<sub>i</sub> = 1/5), what is the expected number of empty boxes?',
      options: ['5 · (4/5)<sup>10</sup> ≈ 0.537', '(4/5)<sup>10</sup> ≈ 0.107', '5 · (1/5)<sup>10</sup>', '10 · (4/5)<sup>5</sup>'],
      answer: 0,
      explain: 'Each box stays empty with probability (1 − 1/5)<sup>10</sup> = 0.8<sup>10</sup>; summing over 5 boxes gives 5 × 0.8<sup>10</sup> ≈ 0.5369 (special case p<sub>i</sub>=1/5 of Week 8 p.52).',
    },
    {
      q: 'What does Proposition 9.1 (E[X] = Σ<sub>s∈S</sub> X(s)p(s)) state?',
      options: [
        'E[X] can be computed as a weighted average directly over all sample space outcomes s, rather than grouping by values of X',
        'Every outcome in the sample space must be equally likely',
        'The variance of X equals Σ X(s)<sup>2</sup>p(s)',
        'It applies only to continuous random variables',
      ],
      answer: 0,
      explain: 'Grouping outcomes s that yield the same x<sub>i</sub> gives Σ x<sub>i</sub> P(X=x<sub>i</sub>) = Σ<sub>s∈S</sub> X(s)p(s), which is the foundation of the proof of E[X+Y] = E[X]+E[Y] (Week 8 p.43–47).',
    },
  ];

  /* ===================================================================== CHEATSHEET */
  PT.content.cheatsheet += `
    <h2>Chapter 4b · Special Discrete Distributions and Expected Value of Sums</h2>
    <table>
      <tr>
        <th>Distribution</th>
        <th>When to use? (Story)</th>
        <th>PMF and support</th>
        <th>E[X]</th>
        <th>Var(X)</th>
      </tr>
      <tr>
        <td><b>Bernoulli(p)</b><br><small>Week 6 p.73</small></td>
        <td>Single success/failure trial</td>
        <td><code>p<sup>x</sup>(1−p)<sup>1−x</sup></code>, x ∈ {0, 1}</td>
        <td><code>p</code></td>
        <td><code>p(1−p)</code></td>
      </tr>
      <tr>
        <td><b>Binomial(n, p)</b><br><small>Week 6 p.74–90</small></td>
        <td>Number of successes in n independent trials (with replacement / constant p)</td>
        <td><code>C(n, i) p<sup>i</sup>(1−p)<sup>n−i</sup></code>, i = 0,…,n<br><small>Mode: ⌊(n+1)p⌋</small></td>
        <td><code>np</code></td>
        <td><code>np(1−p)</code></td>
      </tr>
      <tr>
        <td><b>Poisson(λ)</b><br><small>Week 7 p.47–66</small></td>
        <td>Rare events (Binomial approx λ=np) or process events at rate λ over time t (λt)</td>
        <td><code>e<sup>−λ</sup> λ<sup>i</sup> / i!</code>, i = 0, 1, 2,…<br><small>In process: λ → λt</small></td>
        <td><code>λ</code></td>
        <td><code>λ</code></td>
      </tr>
      <tr>
        <td><b>Geometric(p)</b><br><small>Week 6 p.91–98</small></td>
        <td><b>Total trials</b> until the first success</td>
        <td><code>(1−p)<sup>n−1</sup> p</code>, n = 1, 2,…<br><small>P(X≥k) = (1−p)<sup>k−1</sup></small></td>
        <td><code>1/p</code></td>
        <td><code>(1−p)/p<sup>2</sup></code></td>
      </tr>
      <tr>
        <td><b>Negative Binomial(r, p)</b><br><small>Week 6 p.99–106</small></td>
        <td><b>Total trials</b> until the r-th success (r=1 ⇒ Geom)</td>
        <td><code>C(n−1, r−1) p<sup>r</sup>(1−p)<sup>n−r</sup></code>, n = r, r+1,…</td>
        <td><code>r/p</code></td>
        <td><code>r(1−p)/p<sup>2</sup></code></td>
      </tr>
      <tr>
        <td><b>Hypergeometric(n, N, m)</b><br><small>Week 7 p.67–75</small></td>
        <td>White balls in n draws <b>without replacement</b> from N balls (m white)</td>
        <td><code>C(m,i)C(N−m,n−i) / C(N,n)</code><br><small>p = m/N</small></td>
        <td><code>nm/N = np</code></td>
        <td><code>np(1−p)·(N−n)/(N−1)</code></td>
      </tr>
      <tr>
        <td><b>Multinomial(n; p<sub>1</sub>,…,p<sub>k</sub>)</b><br><small>Week 7 p.76–81</small></td>
        <td>Counts in n <b>independent</b> trials with k categories (Σx<sub>j</sub>=n, Σp<sub>j</sub>=1)</td>
        <td><code>[n!/(x<sub>1</sub>!⋯x<sub>k</sub>!)] p<sub>1</sub><sup>x<sub>1</sub></sup>⋯p<sub>k</sub><sup>x<sub>k</sub></sup></code></td>
        <td><code>E[X<sub>j</sub>]=np<sub>j</sub></code><br><small>(not in the lecture notes)</small></td>
        <td><code>np<sub>j</sub>(1−p<sub>j</sub>)</code><br><small>(not in the lecture notes)</small></td>
      </tr>
      <tr>
        <td><b>Multivariate Hypergeom.</b><br><small>Week 7 p.82–83</small></td>
        <td>Class counts in n draws <b>without replacement</b> from N items (sizes a<sub>1</sub>,…,a<sub>k</sub>)</td>
        <td><code>[C(a<sub>1</sub>,x<sub>1</sub>)⋯C(a<sub>k</sub>,x<sub>k</sub>)] / C(N,n)</code></td>
        <td><code>E[X<sub>j</sub>]=na<sub>j</sub>/N</code><br><small>(not in the lecture notes)</small></td>
        <td>—</td>
      </tr>
    </table>
    <div class="model">Approximations &amp; Recursions:
  Bin(n, p) ≈ Poisson(λ = np)      [n large, p small, np moderate]
  HG(n, N, m) ≈ Bin(n, p = m/N)    [N and m large relative to n]
  Binomial recursion: P(X=k+1) = [p/(1−p)] · [(n−k)/(k+1)] · P(X=k)
  Poisson recursion:  P(X=i+1) = [λ/(i+1)] · P(X=i)

Expected Value of Sums (Week 8 p.39–53):
  E[X<sub>1</sub> + ⋯ + X<sub>n</sub>] = E[X<sub>1</sub>] + ⋯ + E[X<sub>n</sub>]      (NO INDEPENDENCE NEEDED!)
  Indicator: I<sub>i</sub> ∈ {0, 1}  ⇒  E[I<sub>i</sub>] = P(I<sub>i</sub> = 1)  ⇒  E[Σ I<sub>i</sub>] = Σ P(I<sub>i</sub> = 1)</div>
  `;
})();
