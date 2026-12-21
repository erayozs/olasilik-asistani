/* English translation of ../ch4a.js — keep logic in sync */
/* Chapter 4a · Discrete Random Variables, Expected Value, and Variance — topics 4.1, 4.2, 4.3
   Source: Week 6 p.27–72; Week 7 p.1–12 (Week 7 p.1 = Corollary 4.1, Week 7 p.2–12 = Variance repeated).
   Most formulas in the notes are images; rewritten in standard (Ross) notation.
   Added explanations/verifications not in the notes are labeled "(not in the lecture notes)".
   NOTE: In Week 6 p.33 (coin flips up to at most n tosses), the last line of the slide writes P{X=n} = (1-p)^(n-1) p;
         the true Ross result is P{X=n} = (1-p)^(n-1) (after n-1 tails, the experiment stops on flip n whether H or T; sums to 1).
         The summary gives the correct expression and notes the slide typo. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 4.1 */
  PT.content.summaries['4.1'] = `
<h2>4.1 Random variables, PMF, and CDF</h2>
<p class="note">Lecture notes: Week 6 p.27–41 (most formulas are images in the notes; written here in standard Ross notation)</p>

<h3>Random variable (Week 6 p.27)</h3>
<p>In an experiment, we are often interested not in the full outcome itself, but in some <b>numerical function</b> of the outcome (e.g., whether the sum of two dice is 7, or the number of heads in 3 flips). Formally, a <b>random variable (RV)</b> is a <b>real-valued function defined on the sample space S</b> (<code>X: S → ℝ</code>). The probabilities of outcomes induce probabilities on the values that X can take.</p>

<h3>Discrete RV and probability mass function — PMF (Week 6 p.34–35)</h3>
<p>A random variable that can take on at most a <b>countable</b> (finite or countably infinite) number of possible values is called a <b>discrete random variable</b>. Its <b>probability mass function (PMF)</b> is:</p>
<div class="model">p(a) = P{X = a}

Properties (possible values of X are x<sub>1</sub>, x<sub>2</sub>, …):
  1) p(x<sub>i</sub>) ≥ 0,  i = 1, 2, …   and   p(x) = 0 for all other x
  2) Σ<sub>i=1..∞</sub> p(x<sub>i</sub>) = 1</div>
<p>Graphical representation (Week 6 p.35, Figures 4.1–4.2): x<sub>i</sub> on the horizontal axis and vertical bars of height p(x<sub>i</sub>). E.g., p(0) = 1/4, p(1) = 1/2, p(2) = 1/4 (2 fair coins); for the sum of two dice X ∈ {2,…,12}, a symmetric triangular PMF (highest at p(7) = 6/36).</p>

<h3>Cumulative distribution function — CDF (Week 6 p.37–39)</h3>
<p>For any real a, the <b>cumulative distribution function (CDF)</b> is F(a) = P{X ≤ a}, given in terms of the PMF by:</p>
<div class="model">F(a) = P{X ≤ a} = Σ<sub>x ≤ a</sub> p(x)

Properties (step structure in notes Week 6 p.37–39; limit properties from Ross §4.1, not in the lecture notes):
  • For x<sub>1</sub> &lt; x<sub>2</sub> &lt; …, F is a <b>step function</b>:
    constant on (x<sub>i−1</sub>, x<sub>i</sub>), jumping upward by <b>p(x<sub>i</sub>)</b> at each x<sub>i</sub> (right-continuous).
  • Nondecreasing: a &lt; b ⇒ F(a) ≤ F(b);  0 ≤ F(a) ≤ 1;  F(−∞) = 0, F(+∞) = 1.
  • Interval probabilities (not in the lecture notes, from CDF definition):
      P(a &lt; X ≤ b) = F(b) − F(a)
      P(X &gt; a) = 1 − F(a)
      P(a ≤ X ≤ b) = F(b) − F(a<sup>−</sup>)   (for integer-valued X, F(b) − F(a − 1))
      p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)   (jump size)</div>

<h3>Worked examples from the lecture notes</h3>
<p><b>1) 3 fair coins (Week 6 p.28).</b> Y = number of heads ∈ {0, 1, 2, 3}:</p>
<div class="model">P{Y = 0} = P{(T,T,T)} = 1/8
P{Y = 1} = P{(T,T,H),(T,H,T),(H,T,T)} = 3/8
P{Y = 2} = P{(T,H,H),(H,T,H),(H,H,T)} = 3/8
P{Y = 3} = P{(H,H,H)} = 1/8       (Σ<sub>i=0..3</sub> P{Y = i} = 1 ✓)</div>

<p><b>2) Life insurance (Week 6 p.29–30).</b> Two elderly clients each have a policy paying $100,000 upon death. Events Y (younger) and O (older) are <b>independent</b>, with P(Y) = 0.05 and P(O) = 0.10. Let X = total payout (in units of $100,000) ∈ {0, 1, 2}:</p>
<div class="model">P{X = 0} = P(Y<sup>c</sup>O<sup>c</sup>) = (0.95)(0.90) = 0.855
P{X = 1} = P(YO<sup>c</sup>) + P(Y<sup>c</sup>O) = (0.05)(0.90) + (0.95)(0.10) = 0.045 + 0.095 = 0.140
P{X = 2} = P(YO) = (0.05)(0.10) = 0.005       (sum = 1.000 ✓)</div>

<p><b>3) 4 balls from 20: largest number (Week 6 p.31–32).</b> 4 balls are drawn without replacement from balls numbered 1–20; X = largest number drawn ∈ {4, 5, …, 20}:</p>
<div class="model">P{X = i} = C(i−1, 3) / C(20, 4),   i = 4, …, 20    (C(20,4) = 4845)
P{X &gt; 10} = Σ<sub>i=11..20</sub> C(i−1, 3) / C(20, 4)
Shortcut (complement): P{X &gt; 10} = 1 − P{X ≤ 10} = 1 − C(10, 4)/C(20, 4) = 1 − 210/4845 = 309/323 ≈ 0.9567</div>
<p>Idea behind the shortcut: X ≤ 10 holds if and only if all 4 selected balls come from {1,…,10}.</p>

<p><b>4) Until first heads or at most n flips (Week 6 p.33).</b> A coin with probability p of heads is flipped until heads appears or a total of n flips are made. X = number of flips ∈ {1, 2, …, n}:</p>
<div class="model">P{X = k} = (1 − p)<sup>k−1</sup>p,   k = 1, 2, …, n − 1
P{X = n} = P{(T,…,T, H) or (T,…,T, T)} = (1 − p)<sup>n−1</sup>p + (1 − p)<sup>n</sup> = (1 − p)<sup>n−1</sup></div>
<p class="note">Note: the last line of slide Week 6 p.33 has a typo writing (1−p)<sup>n−1</sup>p; after n−1 tails, the experiment ends on flip n regardless of outcome, so the correct probability is (1−p)<sup>n−1</sup> (which makes the PMF sum to 1).</p>

<p><b>5) Infinite PMF — finding c (Week 6 p.36).</b> p(i) = c·λ<sup>i</sup> / i!, i = 0, 1, 2, … (λ &gt; 0). Since Σ<sub>i=0..∞</sub> p(i) = 1 and e<sup>λ</sup> = Σ<sub>i=0..∞</sub> λ<sup>i</sup>/i!:</p>
<div class="model">c·e<sup>λ</sup> = 1  ⇒  c = e<sup>−λ</sup>
(a) P{X = 0} = e<sup>−λ</sup>·λ<sup>0</sup>/0! = e<sup>−λ</sup>
(b) P{X &gt; 2} = 1 − P{X ≤ 2} = 1 − p(0) − p(1) − p(2) = 1 − e<sup>−λ</sup> − λe<sup>−λ</sup> − (λ<sup>2</sup>/2)e<sup>−λ</sup></div>

<p><b>6) Step CDF example (Week 6 p.38–39, Figure 4.3).</b> If p(1) = 1/4, p(2) = 1/2, p(3) = 1/8, p(4) = 1/8, then:</p>
<div class="model">F(a) = 0   (a &lt; 1)  |  1/4 (1 ≤ a &lt; 2)  |  3/4 (2 ≤ a &lt; 3)  |  7/8 (3 ≤ a &lt; 4)  |  1 (a ≥ 4)</div>
<p><i>(not in the lecture notes) Reading values:</i> F(2.5) = 3/4, P(1 &lt; X ≤ 3) = F(3) − F(1) = 7/8 − 1/4 = 5/8 = p(2) + p(3); P(X = 2.5) = 0 (no jump at 2.5).</p>

<p><b>7) Car dealership (Week 6 p.40–41).</b> Weekly cars sold X has p(x) = kx<sup>2</sup> / x!, x = 1, 2, 3, 4 (0 elsewhere):</p>
<div class="model">(a) Find k: k(1/1 + 4/2 + 9/6 + 16/24) = k(1 + 2 + 3/2 + 2/3) = (31/6)k = 1  ⇒  k = 6/31
    PMF: p(1) = 6/31,  p(2) = 12/31,  p(3) = 9/31,  p(4) = 4/31
(b) P(X ≥ 2) = 1 − p(1) = 1 − 6/31 = 25/31
(c) CDF (p.41): F(1) = 6/31,  F(2) = 18/31,  F(3) = 27/31,  F(4) = 31/31 = 1</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>P(a &lt; X ≤ b) vs. P(a ≤ X ≤ b):</b> For a discrete RV, <b>endpoints matter!</b> F(b) − F(a) gives only <b>P(a &lt; X ≤ b)</b> (a excluded, b included). To include a, add p(a) or use F(b) − F(a<sup>−</sup>).</li>
  <li><b>F(a) is defined between discrete values too:</b> even though p(2.5) = 0, F(2.5) = F(2) = 3/4; F(a) never drops to zero — it stays flat between jumps.</li>
  <li><b>Reading p(x<sub>i</sub>) from F(a):</b> p(x<sub>i</sub>) is <b>not</b> F(x<sub>i</sub>) (except at the first value); p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>), the <b>jump height</b> at that point.</li>
  <li><b>Normalization constant:</b> when setting Σp(x) = 1, double-check whether x = 0 is included (0! = 1).</li>
  <li><b>P(X &gt; k) vs. P(X ≥ k):</b> for integer-valued X, P(X &gt; 2) = 1 − F(2), whereas P(X ≥ 2) = 1 − F(1) = 1 − P(X ≤ 1).</li>
</ul></div>
`;

  PT.content.concepts['4.1'] = [
    {
      q: 'Formally, what is a random variable?',
      options: [
        'A real-valued function defined on the sample space S (mapping S → ℝ)',
        'A probability measure whose values always lie in [0, 1]',
        'A subset of the sample space (an event)',
        'A random number that can only take integer values',
      ],
      answer: 0,
      explain: 'A random variable is a real-valued function defined on the sample space S (Week 6 p.27). It produces numerical values rather than probabilities and can take negative values or values greater than 1 (e.g., payout, temperature, dice sum).',
    },
    {
      q: 'Which condition must <b>always</b> hold for the PMF p(x) of a discrete random variable?',
      options: [
        'p(x) ≥ 0 for all x, and Σ p(x<sub>i</sub>) = 1 over all possible values',
        'p(x) &gt; 0 for all x, and Σ p(x<sub>i</sub>) ≤ 1',
        'p(x) is a nondecreasing function',
        'Values of X must be nonnegative (x<sub>i</sub> ≥ 0)',
      ],
      answer: 0,
      explain: 'A PMF must be nonnegative and sum to 1 (Week 6 p.34). It is the CDF that is nondecreasing, not the PMF; X itself can take negative values (e.g., X = −1).',
    },
    {
      q: 'In the car dealership example (Week 6 p.40), p(x) = kx<sup>2</sup>/x! for x = 1, 2, 3, 4. What are k and P(X ≥ 2)?',
      options: [
        'k = 6/31 and P(X ≥ 2) = 25/31',
        'k = 31/6 and P(X ≥ 2) = 25/31',
        'k = 6/31 and P(X ≥ 2) = 13/31',
        'k = 1/30 and P(X ≥ 2) = 29/30',
      ],
      answer: 0,
      explain: 'k(1/1 + 4/2 + 9/6 + 16/24) = k(1 + 2 + 3/2 + 2/3) = (31/6)k = 1 ⇒ k = 6/31. P(X ≥ 2) = 1 − p(1) = 1 − 6/31 = 25/31 (Week 6 p.40). 13/31 is P(X &gt; 2) = 1 − F(2).',
    },
    {
      q: 'In Week 6 p.38–39, p(1) = 1/4, p(2) = 1/2, p(3) = 1/8, p(4) = 1/8. What are F(2.5) and P(1 &lt; X ≤ 3)?',
      options: [
        'F(2.5) = 3/4 and P(1 &lt; X ≤ 3) = 5/8',
        'F(2.5) = 0 and P(1 &lt; X ≤ 3) = 5/8',
        'F(2.5) = 3/4 and P(1 &lt; X ≤ 3) = 7/8',
        'F(2.5) = 7/8 and P(1 &lt; X ≤ 3) = 1/2',
      ],
      answer: 0,
      explain: 'Since F(a) = P(X ≤ a), for 2 ≤ 2.5 &lt; 3 we have F(2.5) = p(1)+p(2) = 3/4 (F does not drop to 0 even though p(2.5)=0!). P(1 &lt; X ≤ 3) = F(3) − F(1) = 7/8 − 1/4 = 5/8 = p(2)+p(3).',
    },
    {
      q: 'For an integer-valued discrete RV X, which CDF expression equals P(2 ≤ X ≤ 4)?',
      options: [
        'F(4) − F(1)',
        'F(4) − F(2)',
        'F(3) − F(2)',
        'F(4) − F(2) − p(4)',
      ],
      answer: 0,
      explain: 'F(4) − F(2) = P(2 &lt; X ≤ 4) = p(3)+p(4) leaves out X = 2! Since 2 is included, P(2 ≤ X ≤ 4) = P(1 &lt; X ≤ 4) = F(4) − F(1) = F(4) − F(2) + p(2).',
    },
    {
      q: 'A discrete RV has CDF F(a): 0 for a &lt; 0; 0.3 for 0 ≤ a &lt; 2; 0.75 for 2 ≤ a &lt; 5; 1 for a ≥ 5. What are P(X = 2) and P(X = 3)?',
      options: [
        'P(X = 2) = 0.45 and P(X = 3) = 0',
        'P(X = 2) = 0.75 and P(X = 3) = 0.75',
        'P(X = 2) = 0.30 and P(X = 3) = 0',
        'P(X = 2) = 0.45 and P(X = 3) = 0.25',
      ],
      answer: 0,
      explain: 'p(x) = F(x) − F(x<sup>−</sup>), the jump height at x (Week 6 p.37). At x = 2 the jump is 0.75 − 0.30 = 0.45; at x = 3, F is flat so the jump is 0 ⇒ P(X = 3) = 0.',
    },
    {
      q: 'In the life insurance example (Week 6 p.29–30) with P(Y) = 0.05 and P(O) = 0.10 (independent), what is P{X = 1}, the probability that exactly one policy pays out?',
      options: ['0.140', '0.150', '0.005', '0.095'],
      answer: 0,
      explain: 'P{X = 1} = P(YO<sup>c</sup>) + P(Y<sup>c</sup>O) = (0.05)(0.90) + (0.95)(0.10) = 0.045 + 0.095 = 0.140 (Week 6 p.30). 0.150 = P(Y)+P(O) double-counts the intersection; 0.005 = P{X=2}.',
    },
    {
      q: '4 balls are drawn without replacement from balls numbered 1–20; X = largest number drawn (Week 6 p.31–32). Which is the quickest expression for P{X &gt; 10}?',
      options: [
        '1 − C(10, 4) / C(20, 4)',
        'C(10, 4) / C(20, 4)',
        '1 − C(9, 3) / C(20, 4)',
        '1 − C(11, 4) / C(20, 4)',
      ],
      answer: 0,
      explain: 'The event X ≤ 10 means all 4 drawn balls come from 1–10: P{X ≤ 10} = C(10,4)/C(20,4). Hence P{X &gt; 10} = 1 − C(10,4)/C(20,4) = 309/323 ≈ 0.9567 (Week 6 p.32).',
    },
    {
      q: 'In Week 6 p.36, p(i) = c·λ<sup>i</sup> / i! (i = 0, 1, 2, …). What are the constant c and P{X &gt; 2}?',
      options: [
        'c = e<sup>−λ</sup> and P{X &gt; 2} = 1 − e<sup>−λ</sup>(1 + λ + λ<sup>2</sup>/2)',
        'c = e<sup>λ</sup> and P{X &gt; 2} = 1 − e<sup>−λ</sup>(1 + λ)',
        'c = e<sup>−λ</sup> and P{X &gt; 2} = 1 − e<sup>−λ</sup>(λ + λ<sup>2</sup>/2)',
        'c = 1/λ and P{X &gt; 2} = 1 − e<sup>−λ</sup>(1 + λ + λ<sup>2</sup>)',
      ],
      answer: 0,
      explain: 'Since Σ<sub>i=0..∞</sub> λ<sup>i</sup>/i! = e<sup>λ</sup>, c = e<sup>−λ</sup>. P{X &gt; 2} = 1 − p(0) − p(1) − p(2) = 1 − e<sup>−λ</sup> − λe<sup>−λ</sup> − (λ<sup>2</sup>/2)e<sup>−λ</sup> (Week 6 p.36). Do not forget p(0) = e<sup>−λ</sup>!',
    },
    {
      q: 'Which properties are <b>always</b> true of the CDF F(a) of a discrete RV?',
      options: [
        'F(a) is a nondecreasing step function',
        'At every jump point x<sub>i</sub>, the jump height equals p(x<sub>i</sub>)',
        'F(a) is right-continuous: at x<sub>i</sub> it takes the value of the upper step',
        'F(a) &gt; 0 for every real a',
      ],
      answer: [0, 1, 2],
      explain: 'F(a) is a nondecreasing, right-continuous step function whose jump at x<sub>i</sub> is p(x<sub>i</sub>) (Week 6 p.37–39). To the left of the smallest value of X, F(a) = 0, so "F(a) &gt; 0 for all a" is false.',
    },
  ];

  /* ===================================================================== 4.2 */
  PT.content.summaries['4.2'] = `
<h2>4.2 Expected value and E[g(X)]</h2>
<p class="note">Lecture notes: Week 6 p.42–61; Week 7 p.1 (most formulas are images in the notes; written here in standard Ross notation)</p>

<h3>Definition of expected value and intuition (Week 6 p.42–43, 51)</h3>
<p>The <b>expected value</b> (expectation / mean) of a discrete RV X is the <b>weighted average</b> of the values X can take, weighted by their probabilities:</p>
<div class="model">E[X] = Σ<sub>x: p(x)&gt;0</sub> x · p(x)</div>
<ul>
<li>When values are equally likely (e.g., p(0) = p(1) = 1/2), this is the ordinary arithmetic average (1/2). When unequal (p(0) = 1/3, p(1) = 2/3), the more likely value gets greater weight (E[X] = 2/3, Week 6 p.43).</li>
<li><b>Physical interpretation — center of gravity (Week 6 p.51, Figure 4.4):</b> If masses p(x<sub>i</sub>) are placed at positions x<sub>i</sub> along a weightless rod, the <b>balance point is exactly E[X]</b>. E.g., p(−1) = 0.10, p(0) = 0.25, p(1) = 0.30, p(2) = 0.35 ⇒ E[X] = −0.10 + 0 + 0.30 + 0.70 = <b>0.90</b>.</li>
<li>Note: E[X] <b>need not</b> be a possible value of X (for a fair die, E[X] = 7/2 = 3.5).</li>
</ul>

<h3>Expected value of a function: E[g(X)] — Proposition 4.1 (Week 6 p.52–56)</h3>
<p>There are <b>two ways</b> to compute the expected value of g(X):</p>
<ol>
<li><b>Indirect method (first find the PMF of Y = g(X), Week 6 p.52–54):</b> sum the probabilities of all x yielding each value y<sub>j</sub> = g(x) to get P{Y = y<sub>j</sub>}, then compute Σ y<sub>j</sub> P{Y = y<sub>j</sub>}.</li>
<li><b>Direct method — Proposition 4.1 (LOTUS, Week 6 p.55–56):</b> compute directly from X's PMF without finding Y's distribution:</li>
</ol>
<div class="model">Proposition 4.1:   E[g(X)] = Σ<sub>i</sub> g(x<sub>i</sub>) · p(x<sub>i</sub>)

Proof idea (Week 6 p.56): Grouping terms that produce the same y<sub>j</sub> = g(x<sub>i</sub>),
  Σ<sub>i</sub> g(x<sub>i</sub>)p(x<sub>i</sub>) = Σ<sub>j</sub> y<sub>j</sub> (Σ<sub>i: g(x<sub>i</sub>)=y<sub>j</sub></sub> p(x<sub>i</sub>)) = Σ<sub>j</sub> y<sub>j</sub> P{g(X) = y<sub>j</sub>} = E[g(X)].</div>

<h3>Linearity and moments — Corollary 4.1 (Week 6 p.61, Week 7 p.1)</h3>
<div class="model">Corollary 4.1 (linearity):   E[aX + b] = a·E[X] + b     (a, b constants)
Special cases: E[b] = b,   E[aX] = a·E[X]

nth moment:                  E[X<sup>n</sup>] = Σ<sub>x: p(x)&gt;0</sub> x<sup>n</sup> · p(x),   n ≥ 1
(E[X] = 1st moment / mean;  E[X<sup>2</sup>] = 2nd moment)</div>

<h3>Worked examples from the lecture notes</h3>
<p><b>1) Fair die (Week 6 p.44).</b> p(1)=…=p(6)=1/6 ⇒ E[X] = (1+2+3+4+5+6)/6 = <b>7/2 = 3.5</b>.</p>

<p><b>2) Indicator variable (Week 6 p.45).</b> I = 1 if event A occurs, I = 0 if A<sup>c</sup> occurs:</p>
<div class="model">p(1) = P(A),  p(0) = 1 − P(A)  ⇒  E[I] = 1·P(A) + 0·(1 − P(A)) = P(A)</div>
<p>The expectation of an indicator variable equals the probability of the event (used heavily in Section 4.8 for expectations of sums).</p>

<p><b>3) Quiz show — question order (Week 6 p.46–48).</b> A contestant chooses whether to answer question 1 or question 2 first; if the first chosen question is missed, the contestant does not proceed to the second. Prizes V<sub>1</sub>, V<sub>2</sub>; probabilities of knowing the answers P<sub>1</sub>, P<sub>2</sub> (independent):</p>
<div class="model">Question 1 first: E[winnings] = V<sub>1</sub>P<sub>1</sub>(1 − P<sub>2</sub>) + (V<sub>1</sub> + V<sub>2</sub>)P<sub>1</sub>P<sub>2</sub> = V<sub>1</sub>P<sub>1</sub> + V<sub>2</sub>P<sub>1</sub>P<sub>2</sub>
Question 2 first: E[winnings] = V<sub>2</sub>P<sub>2</sub>(1 − P<sub>1</sub>) + (V<sub>1</sub> + V<sub>2</sub>)P<sub>1</sub>P<sub>2</sub> = V<sub>2</sub>P<sub>2</sub> + V<sub>1</sub>P<sub>1</sub>P<sub>2</sub>

Choosing 1 first is better  ⇔  V<sub>1</sub>P<sub>1</sub>(1 − P<sub>2</sub>) ≥ V<sub>2</sub>P<sub>2</sub>(1 − P<sub>1</sub>)  ⇔  V<sub>1</sub>P<sub>1</sub>/(1 − P<sub>1</sub>) ≥ V<sub>2</sub>P<sub>2</sub>/(1 − P<sub>2</sub>)

Numerical example (Week 6 p.48): V<sub>1</sub> = $200, P<sub>1</sub> = 0.6; V<sub>2</sub> = $100, P<sub>2</sub> = 0.8:
  Question 2: (100)(0.8)/0.2 = 400  &gt;  Question 1: (200)(0.6)/0.4 = 300  ⇒  Choose question 2 first!
  (Check, not in the lecture notes: Question 2 first ⇒ E = $176; Question 1 first ⇒ E = $168)</div>

<p><b>4) School buses — size-biased sampling (Week 6 p.49–50).</b> 120 students ride 3 buses with 36, 40, and 44 students. One <b>student</b> is chosen at random; X = number of students on that student's bus:</p>
<div class="model">P{X = 36} = 36/120 = 3/10,   P{X = 40} = 40/120 = 1/3,   P{X = 44} = 44/120 = 11/30
E[X] = 36(3/10) + 40(1/3) + 44(11/30) = 1208/30 = 604/15 ≈ 40.2667  &gt;  40 (bus average 120/3)</div>
<p>Why greater than 40? Crowded buses contain more students, so a randomly selected student is more likely to come from a crowded bus (size-biased sampling).</p>

<p><b>5) E[X<sup>2</sup>] ≠ (E[X])<sup>2</sup> example (Week 6 p.53–54).</b> X ∈ {−1, 0, 1}, p(−1) = 0.2, p(0) = 0.5, p(1) = 0.3:</p>
<div class="model">Method 1 (PMF of Y = X<sup>2</sup>): P{Y = 1} = p(−1) + p(1) = 0.5,  P{Y = 0} = p(0) = 0.5
   ⇒ E[X<sup>2</sup>] = 1(0.5) + 0(0.5) = 0.5
Method 2 (Prop. 4.1): E[X<sup>2</sup>] = (−1)<sup>2</sup>(0.2) + 0<sup>2</sup>(0.5) + 1<sup>2</sup>(0.3) = 0.2 + 0 + 0.3 = 0.5
Comparison: E[X] = −0.2 + 0 + 0.3 = 0.1  ⇒  (E[X])<sup>2</sup> = 0.01  ≠  0.5 = E[X<sup>2</sup>]!</div>

<p><b>6) Stocking a seasonal item — maximizing expected profit (Week 6 p.57–60, Newsvendor).</b> Each unit sold earns +b dollars profit; each unsold unit at season's end loses ℓ dollars. Demand X has PMF p(i), i ≥ 0. If s units are stocked, profit is P(s) = bX − (s − X)ℓ (if X ≤ s), or sb (if X &gt; s). By Prop. 4.1:</p>
<div class="model">E[P(s)] = sb + (b + ℓ) Σ<sub>i=0..s</sub> (i − s) p(i)
Marginal gain: E[P(s + 1)] − E[P(s)] = b − (b + ℓ) Σ<sub>i=0..s</sub> p(i) = b − (b + ℓ) F(s)

Stocking s + 1 is better than s  ⇔  F(s) = Σ<sub>i=0..s</sub> p(i) &lt; b / (b + ℓ)      (Eq. 4.1)

Optimum: find the <b>largest s*</b> satisfying Eq. (4.1) ⇒ optimal stock is <b>s* + 1</b> units!
(Equivalently: the <b>smallest</b> s such that F(s) ≥ b/(b+ℓ).)</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>E[g(X)] ≠ g(E[X]) for nonlinear g:</b> E[X<sup>2</sup>] ≠ (E[X])<sup>2</sup>, E[1/X] ≠ 1/E[X], E[√X] ≠ √E[X]. Only linear functions <code>g(x) = ax + b</code> satisfy <code>E[aX + b] = aE[X] + b</code>!</li>
<li><b>Picking a student vs. picking a bus:</b> if a bus were chosen at random, E[Y] = (36+40+44)/3 = 40; when a <i>student</i> is chosen at random, weights are n<sub>i</sub>/N and E[X] &gt; 40.</li>
<li><b>Quiz show trap:</b> do not choose the question with the highest V<sub>i</sub>P<sub>i</sub>; choose the one with the largest ratio <b>V<sub>i</sub>P<sub>i</sub> / (1 − P<sub>i</sub>)</b> (in the example, V<sub>1</sub>P<sub>1</sub> = 120 &gt; V<sub>2</sub>P<sub>2</sub> = 80, yet question 2 goes first!).</li>
<li><b>Stocking (Eq. 4.1) off-by-one trap:</b> the optimal stock is <b>s* + 1</b>, not s*, where s* is the largest value satisfying F(s) &lt; b/(b+ℓ)!</li>
<li><b>E[X] need not be a possible value:</b> fractions or values between points like 3.5 or 73/31 are completely normal — do not round them!</li>
</ul></div>
`;

  PT.content.concepts['4.2'] = [
    {
      q: 'For X ∈ {−1, 0, 1} with p(−1) = 0.2, p(0) = 0.5, p(1) = 0.3 (Week 6 p.53–54), what are E[X], (E[X])<sup>2</sup>, and E[X<sup>2</sup>] respectively?',
      options: [
        '0.1,  0.01,  and  0.5',
        '0.1,  0.01,  and  0.01',
        '0,  0,  and  0.5',
        '0.5,  0.25,  and  0.5',
      ],
      answer: 0,
      explain: 'E[X] = (−1)(0.2) + 0(0.5) + 1(0.3) = 0.1 ⇒ (E[X])<sup>2</sup> = 0.01. E[X<sup>2</sup>] = (−1)<sup>2</sup>(0.2) + 0 + 1<sup>2</sup>(0.3) = 0.5 ≠ 0.01 (Week 6 p.54).',
    },
    {
      q: 'In the center-of-gravity example (Week 6 p.51, Figure 4.4) with p(−1) = 0.10, p(0) = 0.25, p(1) = 0.30, p(2) = 0.35, what is the balance point E[X]?',
      options: ['0.90', '0.50', '1.00', '1.10'],
      answer: 0,
      explain: 'E[X] = (−1)(0.10) + 0(0.25) + 1(0.30) + 2(0.35) = −0.10 + 0.30 + 0.70 = 0.90 (Week 6 p.51). 0.50 is the unweighted mean of {−1,0,1,2}; 1.10 comes from taking +1 instead of −1.',
    },
    {
      q: 'In the school bus example (3 buses with 36, 40, 44 students; total 120, Week 6 p.49–50), why is E[X] (the expected number of students on a randomly chosen <b>student\'s</b> bus) greater than 40?',
      options: [
        'Because crowded buses hold more students, so a randomly selected student is more likely to come from a crowded bus',
        'Because the arithmetic mean of 36, 40, 44 is greater than 40',
        'Because students are sampled without replacement',
        'Because each bus is chosen with equal probability 1/3',
      ],
      answer: 0,
      explain: 'Since P{X=36}=36/120, P{X=40}=40/120, P{X=44}=44/120, the larger bus receives more weight: E[X] = 1208/30 ≈ 40.27 &gt; 40 (Week 6 p.50).',
    },
    {
      q: 'In the quiz show example (Week 6 p.46–48), Q1 pays $200 with know-probability 0.6; Q2 pays $100 with know-probability 0.8 (independent). Missing the first question ends the game. Which question should be chosen first to maximize expected winnings?',
      options: [
        'Question 2: V<sub>2</sub>P<sub>2</sub>/(1−P<sub>2</sub>) = 400 &gt; V<sub>1</sub>P<sub>1</sub>/(1−P<sub>1</sub>) = 300',
        'Question 1: because V<sub>1</sub>P<sub>1</sub> = 120 &gt; V<sub>2</sub>P<sub>2</sub> = 80',
        'Question 1: because its prize ($200) is larger',
        'Either order gives the same expected winnings',
      ],
      answer: 0,
      explain: 'The decision criterion is V<sub>i</sub>P<sub>i</sub>/(1−P<sub>i</sub>): for Q2, 80/0.2 = 400 &gt; for Q1, 120/0.4 = 300 (Week 6 p.48). Answering Q2 first gives E = $176 vs. $168 for Q1 first (not in the lecture notes).',
    },
    {
      q: 'For the indicator variable I of event A (1 if A occurs, 0 otherwise), what are E[I] and E[I<sup>3</sup>]? (Week 6 p.45)',
      options: [
        'Both equal P(A)',
        'E[I] = P(A) and E[I<sup>3</sup>] = (P(A))<sup>3</sup>',
        'E[I] = 1/2 and E[I<sup>3</sup>] = 1/2',
        'E[I] = P(A) and E[I<sup>3</sup>] = 3P(A)',
      ],
      answer: 0,
      explain: 'Since I only takes values 0 and 1, I<sup>3</sup> = I (0<sup>3</sup>=0, 1<sup>3</sup>=1); hence E[I] = E[I<sup>3</sup>] = 1·P(A) + 0·P(A<sup>c</sup>) = P(A) (Week 6 p.45; E[I<sup>3</sup>] not in the lecture notes).',
    },
    {
      q: 'What is the advantage of Proposition 4.1 (E[g(X)] = Σ g(x<sub>i</sub>)p(x<sub>i</sub>))?',
      options: [
        'E[g(X)] is computed directly using the PMF of X, without first finding the PMF of Y = g(X)',
        'It allows replacing E[g(X)] with g(E[X])',
        'It only applies to linear functions g(x) = ax + b',
        'It only applies when X takes finitely many values',
      ],
      answer: 0,
      explain: 'Proposition 4.1 computes E[g(X)] directly as Σ g(x<sub>i</sub>)p(x<sub>i</sub>) for any real function g, without needing the PMF of Y = g(X) (Week 6 p.55–56).',
    },
    {
      q: 'For a random variable with E[X] = 73/31, what are E[2X − 1] and E[5 − 3X] respectively? (Week 6 p.61, 71)',
      options: [
        '115/31  and  −64/31',
        '146/31  and  −219/31',
        '115/31  and  219/31',
        '72/31  and  −70/31',
      ],
      answer: 0,
      explain: 'Corollary 4.1: E[aX + b] = aE[X] + b. E[2X − 1] = 2(73/31) − 1 = 115/31 (Week 6 p.71). E[5 − 3X] = 5 − 3(73/31) = (155 − 219)/31 = −64/31 (not in the lecture notes).',
    },
    {
      q: 'In the seasonal stocking problem (Week 6 p.57–60), profit per sold unit is b = 6 and loss per unsold unit is ℓ = 4. What is the critical ratio b/(b+ℓ) and how is Eq. (4.1) applied?',
      options: [
        '0.6; find the largest s* satisfying F(s) &lt; 0.6 and stock s* + 1 units',
        '0.6; stock s* units, the largest s satisfying F(s) &lt; 0.6',
        '0.4; find the largest s* satisfying F(s) &lt; 0.4 and stock s* + 1',
        '1.5; stock the largest s* satisfying F(s) &lt; 1.5',
      ],
      answer: 0,
      explain: 'b/(b+ℓ) = 6/(6+4) = 0.6. Marginal profit E[P(s+1)] − E[P(s)] = b − (b+ℓ)F(s) &gt; 0 ⇔ F(s) &lt; 0.6. For the largest s* meeting this inequality, stocking s* + 1 is optimal (Week 6 p.59–60).',
    },
    {
      q: 'A fair die is rolled (X ∈ {1,…,6}). Given E[X] = 7/2, which statements are true?',
      options: [
        'E[2X + 3] = 10',
        'E[X − 7/2] = 0',
        'E[X<sup>2</sup>] = (7/2)<sup>2</sup> = 49/4',
        'E[10] = 10',
      ],
      answer: [0, 1, 3],
      explain: 'By linearity, E[2X+3] = 2(3.5)+3 = 10, E[X − 3.5] = 3.5 − 3.5 = 0, and the expectation of constant 10 is 10. However, E[X<sup>2</sup>] = 91/6 ≈ 15.17 ≠ 49/4 = 12.25!',
    },
    {
      q: 'Which statement is <b>always</b> true for every discrete random variable X?',
      options: [
        'E[aX + b] = aE[X] + b   (a, b constants)',
        'E[X<sup>2</sup>] = (E[X])<sup>2</sup>',
        'E[X] must be one of the values that X takes with positive probability',
        'P(X = E[X]) &gt; 0',
      ],
      answer: 0,
      explain: 'Corollary 4.1 holds universally (Week 6 p.61). The others are false: for a die, E[X] = 3.5 yet P(X = 3.5) = 0; E[X<sup>2</sup>] = (E[X])<sup>2</sup> holds only when X is constant (Var(X) = 0).',
    },
  ];

  /* ===================================================================== 4.3 */
  PT.content.summaries['4.3'] = `
<h2>4.3 Variance and Standard Deviation</h2>
<p class="note">Lecture notes: Week 6 p.62–72; Week 7 p.2–12 (Week 7 p.2–12 repeats Week 6 p.62–72 verbatim; formulas written in standard Ross notation)</p>

<h3>Why do we need variance? (Week 6 p.62–64)</h3>
<p>E[X] locates the center of a distribution, but does not measure its <b>variation / spread</b>. All three variables in the notes have mean 0, yet very different spreads (Week 6 p.63):</p>
<div class="model">W = 0 (with probability 1)             ⇒ E[W] = 0,   Var(W) = 0        (constant, no spread)
Y = ±1 (probabilities 1/2, 1/2)       ⇒ E[Y] = 0,   Var(Y) = 1
Z = ±100 (probabilities 1/2, 1/2)     ⇒ E[Z] = 0,   Var(Z) = 10 000</div>
<p>The average deviation E[X − μ] is always 0 (positive and negative deviations cancel). Since the absolute deviation E[|X − μ|] is mathematically inconvenient, we define variance as the expected <b>squared</b> deviation from the mean (Week 6 p.64–65).</p>

<h3>Definition, shortcut formula, linear transformation, and SD (Week 6 p.65–70)</h3>
<div class="model">Definition (Week 6 p.65):          Var(X) = E[(X − μ)<sup>2</sup>] = Σ<sub>x</sub> (x − μ)<sup>2</sup> p(x)     (μ = E[X])

Shortcut formula (Week 6 p.66):    Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = E[X<sup>2</sup>] − μ<sup>2</sup>
  (Proof: E[(X−μ)<sup>2</sup>] = E[X<sup>2</sup>] − 2μE[X] + μ<sup>2</sup> = E[X<sup>2</sup>] − μ<sup>2</sup>)

Linear transformation (Week 6 p.69): Var(aX + b) = a<sup>2</sup> Var(X)     (a, b constants)
  (Adding b shifts both X and μ by b, so it cancels in X − μ; note a<sup>2</sup> ≥ 0!)

Standard deviation (Week 6 p.70):  SD(X) = √Var(X)
  (not in the lecture notes: SD(aX + b) = |a| · SD(X); has the same units as X, whereas Var(X) has squared units)</div>
<p><b>Key properties (not in the lecture notes, from definition):</b> Var(X) ≥ 0 always; Var(X) = 0 ⇔ X is constant (P(X = c) = 1). This also implies E[X<sup>2</sup>] ≥ (E[X])<sup>2</sup>.</p>

<h3>Worked examples from the lecture notes</h3>
<p><b>1) Fair die (Week 6 p.67–68, Week 7 p.7–8).</b> We know E[X] = 7/2:</p>
<div class="model">E[X<sup>2</sup>] = (1<sup>2</sup> + 2<sup>2</sup> + 3<sup>2</sup> + 4<sup>2</sup> + 5<sup>2</sup> + 6<sup>2</sup>)/6 = 91/6
Var(X) = 91/6 − (7/2)<sup>2</sup> = 91/6 − 49/4 = (182 − 147)/12 = 35/12 ≈ 2.9167
(not in the lecture notes) SD(X) = √(35/12) ≈ 1.7078</div>

<p><b>2) Car dealership — E[2X − 1] and Var(−2X − 3) (Week 6 p.71–72, Week 7 p.11–12).</b> p(x) = 6x<sup>2</sup>/(31x!), x = 1, 2, 3, 4 (p = 6/31, 12/31, 9/31, 4/31):</p>
<div class="model">E[X] = (6/31)(1<sup>3</sup>/1! + 2<sup>3</sup>/2! + 3<sup>3</sup>/3! + 4<sup>3</sup>/4!) = (6/31)(1 + 4 + 9/2 + 8/3) = (6/31)(73/6) = 73/31 ≈ 2.3548
E[2X − 1] = 2·E[X] − 1 = 2(73/31) − 1 = 115/31 ≈ 3.7097

E[X<sup>2</sup>] = (6/31)(1<sup>4</sup>/1! + 2<sup>4</sup>/2! + 3<sup>4</sup>/3! + 4<sup>4</sup>/4!) = (6/31)(1 + 8 + 27/2 + 32/3) = (6/31)(199/6) = 199/31 ≈ 6.4194
Var(X) = 199/31 − (73/31)<sup>2</sup> = (199·31 − 73<sup>2</sup>) / 31<sup>2</sup> = (6169 − 5329) / 961 = 840/961 ≈ 0.8741
Var(−2X − 3) = (−2)<sup>2</sup> Var(X) = 4 · (840/961) = 3360/961 ≈ 3.4964</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>Var(aX + b) = a<sup>2</sup>Var(X) — two major traps:</b> (1) <b>b drops out</b>, do NOT add "+ b" or "+ b<sup>2</sup>"! (2) <b>a is squared</b>: Var(−2X − 3) = <b>+4</b>·Var(X) (NOT −2·Var(X) or −4·Var(X); variance can never be negative!).</li>
<li><b>Do not forget the square in E[X<sup>2</sup>] − (E[X])<sup>2</sup>:</b> never write E[X<sup>2</sup>] − E[X]! Subtract the <i>square</i> of E[X]; if you get a negative result, you made an arithmetic error.</li>
<li><b>SD(aX + b) = |a|·SD(X):</b> standard deviation scales by <b>|a|</b>, not a<sup>2</sup> (take the absolute value when a is negative!).</li>
<li><b>Var(X) vs. SD(X):</b> if asked for "standard deviation," take the square root at the end; if asked for "variance," do not take the square root.</li>
<li><b>When Var(X) = 0:</b> variance is 0 only when X is constant; E[X] = 0 does not imply Var(X) = 0 (e.g., Y = ±1 has E[Y] = 0 but Var(Y) = 1).</li>
</ul></div>
`;

  PT.content.concepts['4.3'] = [
    {
      q: 'In Week 6 p.63, W = 0 (with prob. 1), Y ∈ {−1, +1} (1/2, 1/2), and Z ∈ {−100, +100} (1/2, 1/2). What are their variances respectively?',
      options: [
        '0,  1,  and  10 000',
        '0,  1,  and  100',
        '0,  0,  and  0',
        '0,  2,  and  200',
      ],
      answer: 0,
      explain: 'All three have mean 0. Var(W) = 0; Var(Y) = E[Y<sup>2</sup>] = 1; Var(Z) = E[Z<sup>2</sup>] = 100<sup>2</sup> = 10 000. 100 is SD(Z), not Var(Z) (Week 6 p.63–65).',
    },
    {
      q: 'For a fair die roll (X ∈ {1,…,6}), E[X] = 7/2 and E[X<sup>2</sup>] = 91/6. What is Var(X)? (Week 6 p.68)',
      options: ['35/12', '70/6', '49/4', '14/12'],
      answer: 0,
      explain: 'Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = 91/6 − (7/2)<sup>2</sup> = 91/6 − 49/4 = (182 − 147)/12 = 35/12 ≈ 2.9167 (Week 6 p.68). 70/6 happens if you forget to square 7/2.',
    },
    {
      q: 'If Var(X) = 5, what are Var(−3X + 7) and SD(−3X + 7)?',
      options: [
        'Var = 45  and  SD = 3√5',
        'Var = −15  and  SD = −3√5',
        'Var = 52  and  SD = √52',
        'Var = 15  and  SD = √15',
      ],
      answer: 0,
      explain: 'Var(aX + b) = a<sup>2</sup>Var(X) = (−3)<sup>2</sup>·5 = 45 (Week 6 p.69). The constant shift +7 does not affect variance; (−3)<sup>2</sup> = +9. SD(−3X+7) = √45 = 3√5 = |−3|SD(X).',
    },
    {
      q: 'In the car dealership example (Week 6 p.71–72), E[X] = 73/31 and E[X<sup>2</sup>] = 199/31. What are Var(X) and Var(−2X − 3) respectively?',
      options: [
        '840/961  and  3360/961 (≈ 3.4964)',
        '840/961  and  −3360/961',
        '126/31  and  504/31',
        '840/961  and  1680/961',
      ],
      answer: 0,
      explain: 'Var(X) = 199/31 − (73/31)<sup>2</sup> = (6169 − 5329)/961 = 840/961. Var(−2X − 3) = (−2)<sup>2</sup>Var(X) = 4·840/961 = 3360/961 ≈ 3.4964 (Week 6 p.72). 126/31 results from forgetting to square E[X].',
    },
    {
      q: 'Intuitively, why does the constant b disappear in Var(aX + b) = a<sup>2</sup>Var(X)? (Week 6 p.69)',
      options: [
        'Adding b shifts both X and its mean μ by b, so the deviations from the mean (X − μ) are unchanged',
        'Because E[b] = 0',
        'Because b is negligible if small',
        'It disappears only when b &gt; 0',
      ],
      answer: 0,
      explain: '(aX + b) − E[aX + b] = (aX + b) − (aμ + b) = a(X − μ). Adding a constant translates the distribution along the axis without changing its spread (Week 6 p.69).',
    },
    {
      q: 'A random variable has E[X] = 4 and E[X<sup>2</sup>] = 25. What is SD(X)?',
      options: ['3', '9', '√21', '5'],
      answer: 0,
      explain: 'Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = 25 − 4<sup>2</sup> = 9; SD(X) = √Var(X) = √9 = 3 (Week 6 p.66, 70). 9 is the variance; √21 results from forgetting to square 4.',
    },
    {
      q: 'A student calculates E[X] = 3 and E[X<sup>2</sup>] = 8. What can be concluded with certainty?',
      options: [
        'There is definitely an error in the calculation, because Var(X) = E[X<sup>2</sup>] − (E[X])<sup>2</sup> = 8 − 9 = −1 &lt; 0 is impossible',
        'It is fine; variance can be negative if X takes negative values',
        'It is fine; one simply sets SD(X) = √|−1| = 1',
        'Cannot be judged unless p(x) is given',
      ],
      answer: 0,
      explain: 'Since Var(X) = E[(X − μ)<sup>2</sup>] is a weighted average of nonnegative quantities, it is always ≥ 0; therefore E[X<sup>2</sup>] ≥ (E[X])<sup>2</sup> must always hold.',
    },
    {
      q: 'Why is E[X − μ] not used as a measure of spread? (Week 6 p.64)',
      options: [
        'Because E[X − μ] = E[X] − μ = 0; positive and negative deviations always cancel out',
        'Because E[X − μ] is always infinite',
        'Because knowing the PMF of X is not enough to compute E[X − μ]',
        'Because E[X − μ] is only defined for symmetric distributions',
      ],
      answer: 0,
      explain: 'By linearity, E[X − μ] = E[X] − μ = 0 for every distribution. Absolute deviation E[|X − μ|] is mathematically awkward, so squared deviation E[(X − μ)<sup>2</sup>] is used instead (Week 6 p.64).',
    },
    {
      q: 'For X ∈ {−1, 0, 1} with p(−1) = 0.2, p(0) = 0.5, p(1) = 0.3 (Week 6 p.53), what are Var(X) and SD(X)?',
      options: [
        'Var(X) = 0.49  and  SD(X) = 0.7',
        'Var(X) = 0.50  and  SD(X) = √0.5',
        'Var(X) = 0.40  and  SD(X) = √0.4',
        'Var(X) = 0.01  and  SD(X) = 0.1',
      ],
      answer: 0,
      explain: 'From Week 6 p.54, E[X] = 0.1 and E[X<sup>2</sup>] = 0.5. Var(X) = 0.5 − 0.1<sup>2</sup> = 0.49 ⇒ SD(X) = √0.49 = 0.7 (not in the lecture notes; combining both sections).',
    },
    {
      q: 'For any discrete RV X and constants c, a, b, which statements are <b>always</b> true?',
      options: [
        'Var(c) = 0',
        'Var(−X) = Var(X)',
        'E[X<sup>2</sup>] = Var(X) + (E[X])<sup>2</sup>',
        'Var(X + b) = Var(X) + b',
      ],
      answer: [0, 1, 2],
      explain: 'The variance of a constant is 0; since (−1)<sup>2</sup> = 1, Var(−X) = Var(X); rearranging the shortcut formula gives E[X<sup>2</sup>] = Var(X) + μ<sup>2</sup> (very handy on exams!). The last choice is false: b does not change variance.',
    },
  ];

  /* ============================================================ Cheatsheet */
  PT.content.cheatsheet += `
<h2>Chapter 4 · Discrete RVs</h2>
<p class="muted">Source: Week 6 p.27–72; Week 7 p.1–12 (4.1–4.3). Most formulas are images in the notes; written here in standard Ross notation.</p>

<h3>Random variable, PMF, and CDF (4.1 · Week 6 p.27–41)</h3>
<div class="model">p(a) = P{X = a};   p(x<sub>i</sub>) ≥ 0,  Σ<sub>i</sub> p(x<sub>i</sub>) = 1
F(a) = P{X ≤ a} = Σ<sub>x ≤ a</sub> p(x)    (right-continuous step function; jump at x<sub>i</sub> = p(x<sub>i</sub>))
P(a &lt; X ≤ b) = F(b) − F(a)   ·   P(X &gt; a) = 1 − F(a)   ·   p(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)</div>

<h3>Expected value and E[g(X)] (4.2 · Week 6 p.42–61; Week 7 p.1)</h3>
<div class="model">E[X] = Σ<sub>x</sub> x·p(x)                    (center of gravity / 1st moment)
E[g(X)] = Σ<sub>x</sub> g(x)·p(x)              (Prop. 4.1)
E[aX + b] = a·E[X] + b              (Cor. 4.1)   ·   E[X<sup>n</sup>] = Σ x<sup>n</sup>p(x)
Indicator I<sub>A</sub>: E[I<sub>A</sub>] = P(A)
Quiz show (2 Qs): Q1 first ⇔ V<sub>1</sub>P<sub>1</sub>/(1−P<sub>1</sub>) ≥ V<sub>2</sub>P<sub>2</sub>/(1−P<sub>2</sub>)
Seasonal stock (Eq. 4.1): largest s* with F(s) &lt; b/(b+ℓ) ⇒ optimal stock = s* + 1</div>

<h3>Variance and Standard Deviation (4.3 · Week 6 p.62–72; Week 7 p.2–12)</h3>
<div class="model">Var(X) = E[(X − μ)<sup>2</sup>] = E[X<sup>2</sup>] − (E[X])<sup>2</sup> ≥ 0      (⇒ E[X<sup>2</sup>] = Var(X) + μ<sup>2</sup>)
Var(aX + b) = a<sup>2</sup>·Var(X)                               (b drops out, a<sup>2</sup> ≥ 0!)
SD(X) = √Var(X)   ·   SD(aX + b) = |a|·SD(X)</div>
<table>
  <tr><th>Note example (Week 6)</th><th>Data</th><th>Result</th></tr>
  <tr><td>Car dealership (p.40–41, 71–72)</td><td>p(x) = kx<sup>2</sup>/x!, x = 1..4</td><td>k = 6/31; P(X≥2) = 25/31; E[X] = 73/31; E[2X−1] = 115/31; E[X<sup>2</sup>] = 199/31; Var(X) = 840/961; Var(−2X−3) = 3360/961 ≈ 3.4964</td></tr>
  <tr><td>Fair die (p.44, 67–68)</td><td>p(x) = 1/6, x = 1..6</td><td>E[X] = 7/2; E[X<sup>2</sup>] = 91/6; Var(X) = 35/12 ≈ 2.9167</td></tr>
  <tr><td>School buses (p.49–50)</td><td>120 students: 36, 40, 44</td><td>E[X] = 1208/30 ≈ 40.2667 (&gt; 40)</td></tr>
  <tr><td>E[X<sup>2</sup>] ≠ (E[X])<sup>2</sup> (p.53–54)</td><td>X ∈ {−1,0,1}; p = .2, .5, .3</td><td>E[X] = 0.1; (E[X])<sup>2</sup> = 0.01 ≠ E[X<sup>2</sup>] = 0.5; Var(X) = 0.49</td></tr>
  <tr><td>Center of gravity (p.51, Fig. 4.4)</td><td>X ∈ {−1,0,1,2}; p = .10,.25,.30,.35</td><td>E[X] = 0.90 (balance point)</td></tr>
</table>
`;
})();
