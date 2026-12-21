/* English translation of ../ch3a.js — keep logic in sync */
/* Chapter 3a · Conditional probability, multiplication rule, total probability, Bayes — summaries, concept questions, cheatsheet section.
   Topics: 3.1 (Week 3 p.36–47), 3.2 (Week 3 p.48–53; Week 4 p.24 solution slide), 3.3 (Week 3 p.54–59; Week 5 p.7–9), 3.4 (Week 3 p.60–64; Week 5 p.10–12).
   Most formulas in the notes are images; rewritten in standard (Ross) notation. Examples with no solution given in the notes
   are solved here and labeled "(not in the lecture notes)" / "(solution not shown in the lecture notes)".
   All numbers verified with node (exact fraction arithmetic + enumeration). Classic script; attaches to window.PT.content. */
(function () {
  const PT = window.PT;

  /* ------------------------------------------------------------------ 3.1 */
  PT.content.summaries['3.1'] = `
<h2>3.1 Conditional probability</h2>
<p class="note">Lecture notes: Week 3 p.36–47 (repeated in Week 4 p.6–17)</p>

<h3>Why is it important? (Week 3 p.36–37)</h3>
<p>In practice we are often interested in the probability under a specific restriction or subgroup. Example (epidemiology): rather than the probability of diabetes in the general population, the probability "among Asian women aged 35–50" is more meaningful — this is a <b>conditional probability</b>. It matters for two reasons: (1) when we have <b>partial information</b> about the outcome of an experiment, the probabilities we want are inherently conditional; (2) even without partial information, it is often <b>easier</b> to compute a probability by conditioning on another event (as we will see in Sections 3.2 and 3.3).</p>

<h3>Two dice: reduced sample space (Week 3 p.38–39)</h3>
<p>Two dice are rolled, each of the 36 outcomes having probability 1/36. Given that the first die is 3, what is the probability that the sum is 8? Only (3,1), (3,2), (3,3), (3,4), (3,5), (3,6) remain; they were equally likely originally and remain equally likely: each has conditional probability 1/6, while the other 30 outcomes have conditional probability 0. Hence the desired probability is <b>1/6</b> (only (3,5) works). Writing E = "sum is 8" and F = "first die is 3", we denote this by P(E|F). Once F occurs, F becomes the new (reduced) sample space; for E to occur, the outcome must lie in both E and F, i.e., in EF.</p>

<h3>Definition (Eq. 2.1 — Week 3 p.40)</h3>
<div class="model">If P(F) &gt; 0:   P(E|F) = P(EF) / P(F)          (2.1)</div>
<p>For equally likely outcomes, this reduces to P(E|F) = |EF| / |F| (by counting). The definition is valid only when <b>P(F) &gt; 0</b>.</p>

<h3>Loaded die: renormalization (Week 3 p.41–43)</h3>
<p>Even numbers are twice as likely as odd numbers: odd faces have probability 1/9 and even faces have 2/9. Let B = "perfect square" = {1, 4}, so P(B) = 1/9 + 2/9 = 1/3. Suppose we know the die landed greater than 3: the reduced sample space is A = {4, 5, 6}. Points in A receive new probabilities <b>proportional</b> to their original probabilities: w for 5, and 2w for 4 and 6; 5w = 1 ⇒ w = 1/5. Since B ∩ A = {4}, P(B|A) = 2w = <b>2/5</b>. Same result via Eq. 2.1: P(AB) = P({4}) = 2/9, P(A) = 5/9 ⇒ (2/9)/(5/9) = 2/5. Lesson: the same event can have different probabilities relative to different sample spaces (P(B) = 1/3 vs. P(B|A) = 2/5). <span class="muted">(The formula for P(B|A) is an image in the notes; written here in standard notation.)</span></p>

<h3>Table example (Week 3 p.44)</h3>
<p>College-educated adults in a small town are classified by gender and employment (the table is an image in the notes; numbers read from it). M: selected person is male, E: selected person is employed. Only the question appears on the slide; solved here (not in the lecture notes):</p>
<table>
  <tr><th></th><th>Employed</th><th>Unemployed</th><th>Total</th></tr>
  <tr><td>Male</td><td>460</td><td>40</td><td>500</td></tr>
  <tr><td>Female</td><td>140</td><td>260</td><td>400</td></tr>
  <tr><td>Total</td><td>600</td><td>300</td><td>900</td></tr>
</table>
<div class="model">P(M|E) = P(ME)/P(E) = (460/900) / (600/900) = 460/600 = 23/30 ≈ 0.7667
(reverse direction, not in the lecture notes:  P(E|M) = 460/500 = 23/25 = 0.92)</div>

<h3>Joe's key (Week 3 p.45–46)</h3>
<p>Joe is 80% sure his key is in one of two pockets of his coat: 40% in the left pocket, 40% in the right pocket. He checks the left pocket and does not find the key. Let L: in left pocket, R: in right pocket. We want P(R|L<sup>c</sup>):</p>
<div class="model">P(R|L<sup>c</sup>) = P(RL<sup>c</sup>) / P(L<sup>c</sup>) = P(R) / (1 − P(L)) = 0.4 / 0.6 = 2/3</div>
<p>(Since R ⊂ L<sup>c</sup>, RL<sup>c</sup> = R.)</p>

<h3>Two coins (Week 3 p.47)</h3>
<p>A coin is flipped twice, with 4 equally likely outcomes. Only the question is on the slide; solved here (not in the lecture notes): (a) given the first flip is <b>heads (H)</b>, the reduced space is {HH, HT} ⇒ P(HH | first is H) = <b>1/2</b>. (b) given at least one H, the reduced space is {HH, HT, TH} ⇒ P(HH | at least one H) = <b>1/3</b>. Two different conditions, two different answers.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>P(E|F) ≠ P(F|E).</b> In the table, P(M|E) = 23/30 whereas P(E|M) = 23/25. The denominator is always the probability of the <i>conditioning</i> event.</li>
  <li>Do not forget <b>P(F) &gt; 0</b>; the definition cannot be used when P(F) = 0.</li>
  <li>After conditioning, probabilities must be <b>renormalized</b>: in the loaded die, points in A = {4, 5, 6} are <i>not</i> equally likely (2/5, 1/5, 2/5). Assuming they are equal gives 1/3 (wrong).</li>
  <li>"First flip is H" vs. "at least one H" are different conditions: 1/2 ≠ 1/3. Translate the condition to the exact event set.</li>
  <li>In Joe's example, the answer is <b>2/3</b>, not 0.4: the denominator is 1 − P(L) = 0.6 because the condition is L<sup>c</sup>.</li>
</ul></div>
`;

  PT.content.concepts['3.1'] = [
    {
      q: `Under what condition is the definition of conditional probability P(E|F) = P(EF)/P(F) valid?`,
      options: [`P(E) &gt; 0`, `P(F) &gt; 0`, `P(EF) &gt; 0`, `P(E) + P(F) = 1`],
      answer: 1,
      explain: `Eq. 2.1 (Week 3 p.40) requires P(F) > 0; the denominator is the probability of the conditioning event, which cannot be zero.`,
    },
    {
      q: `Two dice are rolled (36 equally likely outcomes). Given that the first die is 3, what is the probability that the sum is 8?`,
      options: [`1/6`, `5/36`, `1/36`, `1/5`],
      answer: 0,
      explain: `The reduced sample space {(3,1),…,(3,6)} has 6 equally likely outcomes; only (3,5) sums to 8 ⇒ 1/6 (Week 3 p.38). 5/36 is the unconditional P(sum=8); 1/5 is the reverse P(first=3 | sum=8).`,
    },
    {
      q: `When event F is known to have occurred, which of the following are true? (Multiple choice)`,
      options: [
        `F becomes the new (reduced) sample space`,
        `Outcomes outside F have conditional probability 0`,
        `An outcome ω inside F has conditional probability P(ω)/P(F)`,
        `P(E|F) = P(E) holds for every event E`,
      ],
      answer: [0, 1, 2],
      explain: `Week 3 p.39: once F occurs, the sample space shrinks to F and probabilities are renormalized by dividing by P(F). In general P(E|F) differs from P(E) (e.g., loaded die: 2/5 ≠ 1/3).`,
    },
    {
      q: `In the loaded die where even numbers are twice as likely as odd numbers (odd: 1/9, even: 2/9), let B = "perfect square" and A = {4, 5, 6}. What is P(B|A)?`,
      options: [`1/3`, `2/5`, `2/9`, `1/2`],
      answer: 1,
      explain: `P(AB) = P({4}) = 2/9, P(A) = 1/9 + 2/9 + 2/9 = 5/9 ⇒ P(B|A) = (2/9)/(5/9) = 2/5 (Week 3 p.41–43). 1/3 is the unconditional P(B), and also what you wrongly get if you treat points in A as equally likely.`,
    },
    {
      q: `In the same loaded die, given A = {4, 5, 6}, what is the conditional probability of rolling a 5?`,
      options: [`1/9`, `1/3`, `1/5`, `2/5`],
      answer: 2,
      explain: `Renormalization: weight w for 5, 2w for 4 and 6; 5w = 1 ⇒ w = 1/5 (Week 3 p.42). The original 1/9 and uniform 1/3 are wrong; 2/5 is the conditional probability of 4 or 6 individually.`,
    },
    {
      q: `In the town table (Male: 460 employed, 40 unemployed; Female: 140 employed, 260 unemployed; total 900), what is P(M|E)? (E: selected person is employed)`,
      options: [`23/25`, `23/45`, `5/9`, `23/30`],
      answer: 3,
      explain: `P(M|E) = P(ME)/P(E) = 460/600 = 23/30 ≈ 0.7667 (Week 3 p.44; table is an image in the notes). 23/25 = 460/500 is the reverse P(E|M); 23/45 = 460/900 = P(ME); 5/9 = P(M).`,
    },
    {
      q: `In the same table, what is P(E|M) (probability that a randomly selected male is employed)? (not in the lecture notes; computed from the table)`,
      options: [`23/30`, `23/25`, `23/45`, `2/3`],
      answer: 1,
      explain: `Conditioning on "male" puts 500 in the denominator: P(E|M) = 460/500 = 23/25 = 0.92. Do not confuse with P(M|E) = 23/30: P(E|F) ≠ P(F|E).`,
    },
    {
      q: `Joe thinks his key is in the left pocket with probability 40% and in the right pocket with probability 40%. He searches the left pocket and does not find it. What is the conditional probability it is in the right pocket?`,
      options: [`0.4`, `1/2`, `2/3`, `0.8`],
      answer: 2,
      explain: `P(R|L^c) = P(RL^c)/P(L^c) = P(R)/(1 − P(L)) = 0.4/0.6 = 2/3 (Week 3 p.46). 0.4 is the unconditional probability; 0.8 is the probability it is in one of the two pockets.`,
    },
    {
      q: `In Joe's example, why is the numerator P(RL<sup>c</sup>) equal to P(R)?`,
      options: [
        `Because R ⊂ L<sup>c</sup>: if the key is in the right pocket, it cannot be in the left pocket`,
        `Because P(L<sup>c</sup>) = 1`,
        `Because L and R are the same event`,
        `Because P(L) is assumed to be 0`,
      ],
      answer: 0,
      explain: `A key in the right pocket is not in the left pocket, so R ⊂ L^c and RL^c = R (Week 3 p.46). Thus P(R|L^c) = P(R)/P(L^c) = 0.4/0.6.`,
    },
    {
      q: `A coin is flipped twice (4 equally likely outcomes). Given that the first flip is heads (H), what is the probability that both flips are H?`,
      options: [`1/4`, `1/3`, `2/3`, `1/2`],
      answer: 3,
      explain: `Reduced sample space is {HH, HT}; only HH satisfies both H ⇒ 1/2 (Week 3 p.47a). P(HH|first is H) = (1/4)/(1/2) = 1/2.`,
    },
    {
      q: `Given that "at least one flip is H" in two coin flips, what is the probability that both flips are H?`,
      options: [`1/3`, `1/2`, `1/4`, `2/3`],
      answer: 0,
      explain: `Reduced sample space is {HH, HT, TH} (3 points); only HH has both H ⇒ P = (1/4)/(3/4) = 1/3 (Week 3 p.47b). Differs from "first flip is H" (1/2) because the conditioning event is different.`,
    },
    {
      q: `Which reasons are given in Week 3 p.37 for why conditional probability is important? (Multiple choice)`,
      options: [
        `When partial information about an experiment's outcome is available, the desired probabilities are inherently conditional`,
        `Even without partial information, it is often much easier to compute probabilities by conditioning on another event`,
        `Conditional probability is always greater than unconditional probability`,
        `Conditional probability is only defined on equally likely sample spaces`,
      ],
      answer: [0, 1],
      explain: `Week 3 p.37 gives two reasons: partial information and simplifying computation. Conditional probability can be smaller or larger than unconditional probability, and is defined on any probability space with P(F) > 0.`,
    },
    {
      q: `Suppose P(E) = 0.4, P(F) = 0.2, and P(EF) = 0.1. What is P(E|F)?`,
      options: [`0.25`, `0.5`, `0.1`, `0.4`],
      answer: 1,
      explain: `P(E|F) = P(EF)/P(F) = 0.1/0.2 = 0.5. 0.25 = P(EF)/P(E) = P(F|E) (reverse direction trap); 0.4 is the unconditional P(E).`,
    },
    {
      q: `Two dice are rolled and the sum is known to be 8 (5 equally likely outcomes: (2,6),(3,5),(4,4),(5,3),(6,2)). What is the probability that the first die is 3? (not in the lecture notes)`,
      options: [`1/6`, `1/5`, `5/36`, `1/36`],
      answer: 1,
      explain: `With equally likely outcomes, P(E|F) = |EF|/|F| = 1/5. This differs from the reverse P(sum=8 | first=3) = 1/6 — P(E|F) ≠ P(F|E).`,
    },
    {
      q: `What point does the loaded die example (Week 3 p.43) illustrate?`,
      options: [
        `The same event can have different probabilities relative to different sample spaces (P(B) = 1/3 vs. P(B|A) = 2/5)`,
        `Conditional probability always equals unconditional probability`,
        `The probability of the conditioning event does not appear in the denominator`,
        `When conditioning, outcomes inside the condition must be assigned equal probabilities`,
      ],
      answer: 0,
      explain: `Week 3 p.43: "events may have different probabilities when considered relative to different sample spaces." P(B|A) is computed via P(AB)/P(A) in the original S; points keep proportional weights, not equal ones.`,
    },
  ];

  /* ------------------------------------------------------------------ 3.2 */
  PT.content.summaries['3.2'] = `
<h2>3.2 Multiplication rule</h2>
<p class="note">Lecture notes: Week 3 p.48–53 (repeated in Week 4 p.18–24; solution slide for the card example is on Week 4 p.24)</p>

<h3>Two events (Eq. 2.2 — Week 3 p.48)</h3>
<p>Multiplying both sides of the conditional probability definition (Eq. 2.1) by P(F) gives the probability that both E and F occur: "probability of F × probability of E given F." Very useful for computing the probability of an intersection.</p>
<div class="model">P(EF) = P(F) · P(E|F)          (2.2)
(swapping roles:  P(EF) = P(E) · P(F|E), P(E) &gt; 0)</div>

<h3>Example: Celine (Week 3 p.49–50)</h3>
<p>Celine is undecided between taking a French or a chemistry course; her probability of getting an A is 1/2 in French and 2/3 in chemistry. She decides by flipping a fair coin. Let C: chooses chemistry, A: gets an A. We want P(CA):</p>
<div class="model">P(CA) = P(C) · P(A|C) = (1/2)(2/3) = 1/3</div>
<p>(not in the lecture notes, extra calculation: probability of an A from French is (1/2)(1/2) = 1/4, from chemistry 1/3 ⇒ total P(A) = 7/12; this is the law of total probability in Section 3.3.)</p>

<h3>Example: urn, 8 red and 4 white balls (Week 3 p.51)</h3>
<p>2 balls are drawn without replacement. Only the question is on the slide; solved here (not in the lecture notes). Let R<sub>i</sub>: ith ball drawn is red.</p>
<div class="model">(a) Each ball in the urn is equally likely to be chosen:
    P(R<sub>1</sub>R<sub>2</sub>) = P(R<sub>1</sub>) P(R<sub>2</sub>|R<sub>1</sub>) = (8/12)(7/11) = 14/33 ≈ 0.4242
    (check: C(8,2)/C(12,2) = 28/66 = 14/33)
(b) Red balls have weight r, white balls weight w; draw probability = weight / total weight in urn:
    P(R<sub>1</sub>) = 8r/(8r + 4w);  P(R<sub>2</sub>|R<sub>1</sub>) = 7r/(7r + 4w)
    P(R<sub>1</sub>R<sub>2</sub>) = [8r/(8r + 4w)] · [7r/(7r + 4w)]
    Example: r = 2, w = 1 ⇒ (16/20)(14/18) = 28/45 ≈ 0.6222;  r = w ⇒ 14/33 (reduces to part (a))</div>

<h3>General multiplication rule (Week 3 p.52)</h3>
<div class="model">P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>···E<sub>n</sub>) = P(E<sub>1</sub>) P(E<sub>2</sub>|E<sub>1</sub>) P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>) ··· P(E<sub>n</sub>|E<sub>1</sub>···E<sub>n−1</sub>)</div>
<p>Each factor is conditioned on <b>all preceding events</b>. (Repeated application of Eq. 2.1 telescopes cleanly to yield the intersection probability.)</p>

<h3>Example: 52 cards, 4 hands, one ace in each (Week 3 p.53; solution Week 4 p.24)</h3>
<p>An ordinary deck is randomly divided into 4 piles of 13 cards each. Let E<sub>i</sub>: pile i has exactly 1 ace. Then p = P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>E<sub>4</sub>):</p>
<div class="model">P(E<sub>1</sub>) = C(4,1)·C(48,12) / C(52,13) ≈ 0.4388
P(E<sub>2</sub>|E<sub>1</sub>) = C(3,1)·C(36,12) / C(39,13) ≈ 0.4623
P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>) = C(2,1)·C(24,12) / C(26,13) = 13/25 = 0.52
P(E<sub>4</sub>|E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>) = 1
p = product = (39·26·13)/(51·50·49) = 2197/20825 ≈ 0.1055   (simplified form not in the lecture notes; computed here)</div>
<p>Fourth hand: if each of the first three piles has 1 ace, the remaining 13 cards must contain exactly 1 ace, so the conditional probability is 1.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li>Factors must be <b>conditional</b>: P(E<sub>1</sub>E<sub>2</sub>) = P(E<sub>1</sub>)·P(E<sub>2</sub>|E<sub>1</sub>); the second factor is <i>not</i> P(E<sub>2</sub>). Without replacement, the second draw's probabilities depend on the first draw.</li>
  <li>Urn (a): correct answer is 14/33; sampling with replacement (8/12)² = 4/9 or writing only 7/11 is wrong.</li>
  <li>Weighted urn (b): the denominator of the second factor is <b>7r + 4w</b> (drawing a red ball removes weight r from the total), not 8r + 4w.</li>
  <li>Do not confuse P(CA) = 1/3 with P(A|C) = 2/3: P(CA) also includes the coin-flip factor 1/2.</li>
  <li>In the card example, the final factor is P(E<sub>4</sub>|E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>) = 1; it belongs in the product even though its value is 1 — state why (1 ace remains in the last 13 cards).</li>
</ul></div>
`;

  PT.content.concepts['3.2'] = [
    {
      q: `By the multiplication rule (Eq. 2.2), which of the following equalities are valid? (Multiple choice; P(E) &gt; 0, P(F) &gt; 0)`,
      options: [
        `P(EF) = P(F) P(E|F)`,
        `P(EF) = P(E) P(F|E)`,
        `P(EF) = P(E|F) / P(F)`,
        `P(EF) = P(E) + P(F|E)`,
      ],
      answer: [0, 1],
      explain: `Multiplying Eq. 2.1 by P(F) (or by P(E) with roles swapped) gives P(EF) = P(F)P(E|F) = P(E)P(F|E) (Week 3 p.48). The other two expressions have the wrong form.`,
    },
    {
      q: `Celine chooses a course with a fair coin flip (French/chemistry). Her probability of an A is 1/2 in French and 2/3 in chemistry. What is P(chooses chemistry and gets an A)?`,
      options: [`2/3`, `7/12`, `1/2`, `1/3`],
      answer: 3,
      explain: `P(CA) = P(C)P(A|C) = (1/2)(2/3) = 1/3 (Week 3 p.50). 2/3 is only P(A|C); 7/12 is the overall probability of getting an A regardless of course (Section 3.3).`,
    },
    {
      q: `In Celine's example, why is P(CA) = 1/3 smaller than P(A|C) = 2/3?`,
      options: [
        `Because P(CA) multiplies P(A|C) by P(C) = 1/2, the probability of choosing chemistry`,
        `Because the coin is biased`,
        `Because P(A|C) is obtained by dividing by P(CA)`,
        `Because Celine performs worse in chemistry`,
      ],
      answer: 0,
      explain: `P(CA) = P(C)·P(A|C) = (1/2)(2/3). The conditional probability assumes chemistry was chosen; the joint probability also accounts for the probability of choosing it (Week 3 p.50).`,
    },
    {
      q: `Two balls are drawn without replacement from an urn containing 8 red and 4 white balls, each ball equally likely. What is the probability that both are red?`,
      options: [`4/9`, `14/33`, `7/11`, `2/3`],
      answer: 1,
      explain: `P(R1R2) = (8/12)(7/11) = 14/33 ≈ 0.4242; check: C(8,2)/C(12,2) = 28/66 (Week 3 p.51; solution not in the lecture notes). 4/9 is for sampling with replacement.`,
    },
    {
      q: `Weighted urn: each red ball has weight r and each white ball weight w; a ball is chosen with probability proportional to its weight. What is the probability both balls are red? (8 red, 4 white, 2 draws without replacement)`,
      options: [
        `[8r/(8r + 4w)] · [8r/(8r + 4w)]`,
        `[8r/(8r + 4w)] · [7r/(7r + 4w)]`,
        `[8r/(8r + 4w)] · [7r/(8r + 4w − 1)]`,
        `(8/12)(7/11)`,
      ],
      answer: 1,
      explain: `After the first red ball is drawn, the remaining total weight is 8r + 4w − r = 7r + 4w and red weight is 7r: P(R2|R1) = 7r/(7r + 4w) (Week 3 p.51; solution not in the lecture notes). The last option only holds when r = w.`,
    },
    {
      q: `In the weighted urn with r = 2 and w = 1, what is P(R1R2)? (not in the lecture notes)`,
      options: [`14/33`, `16/25`, `2/3`, `28/45`],
      answer: 3,
      explain: `(16/20)(14/18) = (4/5)(7/9) = 28/45 ≈ 0.6222. 16/25 = (4/5)² is with replacement; 14/33 is the unweighted case (r = w).`,
    },
    {
      q: `In the weighted urn, what does P(R1R2) reduce to when r = w?`,
      options: [`1/2`, `14/33`, `4/9`, `1`],
      answer: 1,
      explain: `When r = w, [8r/(12r)]·[7r/(11r)] = (8/12)(7/11) = 14/33, recovering the equally likely case (a) (Week 3 p.51).`,
    },
    {
      q: `By the general multiplication rule (Week 3 p.52), which expression equals P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>)?`,
      options: [
        `P(E<sub>1</sub>) P(E<sub>2</sub>|E<sub>1</sub>) P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>)`,
        `P(E<sub>1</sub>) P(E<sub>2</sub>|E<sub>1</sub>) P(E<sub>3</sub>|E<sub>2</sub>)`,
        `P(E<sub>1</sub>) + P(E<sub>2</sub>|E<sub>1</sub>) + P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>)`,
        `P(E<sub>1</sub>) P(E<sub>2</sub>) P(E<sub>3</sub>|E<sub>1</sub>E<sub>2</sub>)`,
      ],
      answer: 0,
      explain: `Each factor conditions on all preceding events: P(E1)P(E2|E1)P(E3|E1E2). P(E3|E2) drops E1; sums do not give intersection probabilities.`,
    },
    {
      q: `A 52-card deck is dealt into 4 hands of 13 cards. Given that the first three hands each contain one ace, what is the probability that the fourth hand has exactly one ace?`,
      options: [`1/4`, `13/52`, `1/13`, `1`],
      answer: 3,
      explain: `If three aces went into the first three hands, the remaining 13 cards (hand 4) must contain the single remaining ace: P(E4|E1E2E3) = 1 (Week 4 p.24).`,
    },
    {
      q: `In the card example (Week 4 p.24), how is P(E<sub>2</sub>|E<sub>1</sub>) = C(3,1)·C(36,12) / C(39,13) interpreted?`,
      options: [
        `After removing hand 1, 39 cards remain (3 aces, 36 non-aces); hand 2 must receive 1 ace and 12 non-aces`,
        `13 cards are drawn from all 52 cards, with 3 aces present`,
        `Hand 1 has 3 aces and hand 2 has 36 cards`,
        `The remaining 39 cards contain 4 aces, and 13 cards are drawn`,
      ],
      answer: 0,
      explain: `Given E1, hand 1 took 1 ace and 12 non-aces, leaving 39 cards with 3 aces and 36 non-aces. Hand 2 having 1 ace has probability C(3,1)C(36,12)/C(39,13) ≈ 0.4623.`,
    },
    {
      q: `When dealing a 52-card deck into 4 hands of 13 cards, what is the probability p that each hand has exactly one ace?`,
      options: [`3/32 (= 4!/4⁴)`, `2197/20825 ≈ 0.1055`, `1/4`, `1/24`],
      answer: 1,
      explain: `Multiplication rule: p = (39·26·13)/(51·50·49) = 2197/20825 ≈ 0.1055 (Week 3 p.53, Week 4 p.24; simplified fraction computed here). 3/32 = 0.09375 is a close but incorrect heuristic.`,
    },
    {
      q: `When is the multiplication rule particularly useful? (Week 3 p.48)`,
      options: [
        `For computing the probability of an intersection (and joint occurrence of many events) when conditional probabilities are known`,
        `For computing P(E|F) when P(F) = 0`,
        `For finding the probability of a union directly`,
        `For making P(E|F) always equal to P(E)`,
      ],
      answer: 0,
      explain: `Week 3 p.48: Eq. 2.2 "is often quite useful in computing the probability of the intersection of events." Unions use addition/inclusion–exclusion, and P(F) = 0 is undefined.`,
    },
    {
      q: `Three balls are drawn without replacement (equally likely) from an urn with 8 red and 4 white balls. What is the probability that all three are red? (not in the lecture notes)`,
      options: [`8/27`, `14/33`, `14/55`, `6/10`],
      answer: 2,
      explain: `General multiplication rule: (8/12)(7/11)(6/10) = 336/1320 = 14/55 ≈ 0.2545; check: C(8,3)/C(12,3) = 56/220 = 14/55. 8/27 = (2/3)³ is with replacement.`,
    },
  ];

  /* ------------------------------------------------------------------ 3.3 */
  PT.content.summaries['3.3'] = `
<h2>3.3 Law of total probability</h2>
<p class="note">Lecture notes: Week 3 p.54–59; Week 5 p.7–9 (Week 4 p.25–27 repeats the first part)</p>

<h3>Two-part form (Week 3 p.54–55, Eq. 3.1)</h3>
<p>For any events E and F, we can write E = EF ∪ EF<sup>c</sup>: an outcome is in E if it is in both E and F, or in E but not in F (Figure 3.1). Since EF and EF<sup>c</sup> are clearly <b>mutually exclusive</b>, Axiom 3 gives:</p>
<div class="model">P(E) = P(EF) + P(EF<sup>c</sup>)
     = P(E|F) P(F) + P(E|F<sup>c</sup>) P(F<sup>c</sup>)
     = P(E|F) P(F) + P(E|F<sup>c</sup>) [1 − P(F)]          (3.1)</div>
<p>Interpretation (Week 3 p.55): P(E) is a <b>weighted average</b> of the conditional probabilities given F and given F<sup>c</sup>, each weighted by the probability of the event conditioned on. Even when P(E) is hard to compute directly, conditioning on whether a second event occurs often makes it straightforward.</p>

<h3>Example: insurance (Week 3 p.56)</h3>
<p>30% of the population is accident prone. The probability of an accident within 1 year is 0.4 for accident-prone people and 0.2 for non-accident-prone people. Let A: new policyholder has an accident within 1 year, F: accident prone.</p>
<div class="model">(a) P(A) = P(A|F)P(F) + P(A|F<sup>c</sup>)P(F<sup>c</sup>) = (0.4)(0.3) + (0.2)(0.7) = 0.12 + 0.14 = 0.26
(b) (question on slide; solved via Bayes, not in the lecture notes)
    P(F|A) = P(A|F)P(F)/P(A) = 0.12/0.26 = 6/13 ≈ 0.4615</div>
<p>Notice P(A) = 0.26 lies between 0.2 and 0.4, as a weighted average must. After an accident, the probability of being accident prone increases from 30% to about 46%.</p>

<h3>Example: Ace of Spades game (Week 3 p.57–59)</h3>
<p>A deck is shuffled and cards are turned up one by one. At any time, the player may declare "the next card is the ace of spades" and wins if correct; if no prediction was made before the last card, that card is the guess. Which strategy is best? <b>Every strategy wins with probability 1/52!</b> Proof (induction): for an n-card deck containing the ace of spades, the winning probability is 1/n regardless of strategy. Clear for n = 1. Assume true for n − 1; consider a strategy that predicts the first card with probability p, and let G be the event it predicts the first card. Given G, win probability is 1/n. Given G<sup>c</sup>, the first card is not the ace of spades with probability (n−1)/n, and then by the induction hypothesis on the remaining n−1 cards, the win probability is 1/(n−1):</p>
<div class="model">P{win | G<sup>c</sup>} = ((n−1)/n)(1/(n−1)) = 1/n
P{win} = P{win|G}P(G) + P{win|G<sup>c</sup>}(1 − P(G)) = (1/n)p + (1/n)(1 − p) = 1/n</div>

<h3>General form: partition (Week 5 p.7–9, Eq. 3.4)</h3>
<p>If F<sub>1</sub>, …, F<sub>n</sub> are <b>mutually exclusive</b> and <b>exhaustive</b> (∪F<sub>i</sub> = S, so exactly one occurs), then E = ∪ EF<sub>i</sub> with disjoint pieces:</p>
<div class="model">P(E) = Σ<sub>i=1..n</sub> P(EF<sub>i</sub>) = Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>) P(F<sub>i</sub>)          (3.4)</div>
<p>Eq. 3.4 is the <b>law of total probability</b>: P(E) is a weighted average of P(E|F<sub>i</sub>) with weights P(F<sub>i</sub>). Extra example (not in the lecture notes): 3 factories produce 50%, 30%, 20% of output with defect rates 2%, 3%, 5% ⇒ P(defective) = 0.5·0.02 + 0.3·0.03 + 0.2·0.05 = 0.029.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Do not forget the weights:</b> P(E) ≠ P(E|F) + P(E|F<sup>c</sup>) (0.4 + 0.2 = 0.6, whereas P(A) = 0.26). Conditional probabilities must be multiplied by P(F) and P(F<sup>c</sup>).</li>
  <li>The pieces must be both <b>mutually exclusive</b> and <b>exhaustive</b>; if either fails, the formula breaks. Weights sum to 1: P(F) + P(F<sup>c</sup>) = 1.</li>
  <li>The second weight is P(F<sup>c</sup>) = 1 − P(F) = 0.7; do not use P(F) = 0.3 twice.</li>
  <li>P(A) = 0.26 is the unconditional accident probability; P(F|A) = 6/13 is the posterior (Section 3.4). Do not mix them up.</li>
  <li>In the Ace of Spades game, there is no "clever strategy": the answer is 1/52; note how P{win|G<sup>c</sup>} = 1/n works in the induction step.</li>
</ul></div>
`;

  PT.content.concepts['3.3'] = [
    {
      q: `Which expression is the two-part form of the law of total probability (Eq. 3.1) for events E and F?`,
      options: [
        `P(E) = P(E|F) + P(E|F<sup>c</sup>)`,
        `P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)P(F)`,
        `P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)P(F<sup>c</sup>)`,
        `P(E) = P(F|E)P(F) + P(F|E<sup>c</sup>)P(F<sup>c</sup>)`,
      ],
      answer: 2,
      explain: `E = EF ∪ EF^c is a disjoint union; Axiom 3 and the multiplication rule give P(E) = P(E|F)P(F) + P(E|F^c)P(F^c) (Week 3 p.54, Eq. 3.1). The other forms omit or mismatch the weights.`,
    },
    {
      q: `After writing E = EF ∪ EF<sup>c</sup>, which axiom justifies P(E) = P(EF) + P(EF<sup>c</sup>)? (Week 3 p.54)`,
      options: [`Axiom 1 (0 ≤ P(E) ≤ 1)`, `Axiom 2 (P(S) = 1)`, `Axiom 3 (probability of a union of mutually exclusive events is the sum)`, `Bayes's formula`],
      answer: 2,
      explain: `EF and EF^c have no outcomes in common (mutually exclusive); Week 3 p.54 explicitly cites Axiom 3: P(EF ∪ EF^c) = P(EF) + P(EF^c).`,
    },
    {
      q: `Insurance example: 30% of the population is accident prone; 1-year accident probability is 0.4 for accident-prone and 0.2 for non-accident-prone. What is the probability a new policyholder has an accident within 1 year?`,
      options: [`0.6`, `0.26`, `0.3`, `0.12`],
      answer: 1,
      explain: `P(A) = (0.4)(0.3) + (0.2)(0.7) = 0.12 + 0.14 = 0.26 (Week 3 p.56). 0.6 is the unweighted sum (wrong); 0.12 is only the "accident prone and accident" branch.`,
    },
    {
      q: `In the insurance example, suppose a new policyholder has an accident. What is the probability that this person is accident prone? (solution not in the lecture notes; solved via Bayes)`,
      options: [`0.4`, `0.3`, `0.12`, `6/13`],
      answer: 3,
      explain: `P(F|A) = P(A|F)P(F)/P(A) = 0.12/0.26 = 6/13 ≈ 0.4615. 0.4 is P(A|F) (reverse direction), 0.3 is the prior, and 0.12 is the joint probability P(FA).`,
    },
    {
      q: `Which statement describes the interpretation of Eq. 3.1 (Week 3 p.55)?`,
      options: [
        `P(E) is a weighted average of P(E|F) and P(E|F<sup>c</sup>), weighted by the probabilities of the conditioning events`,
        `P(E) is the simple arithmetic average of P(E|F) and P(E|F<sup>c</sup>)`,
        `P(E) is always equal to P(E|F)`,
        `P(E) is the sum of P(E|F) and P(E|F<sup>c</sup>)`,
      ],
      answer: 0,
      explain: `Week 3 p.55: each conditional probability receives weight equal to the probability of the event conditioned on. That is why 0.26 lies between 0.2 and 0.4; an unweighted average (0.3) is wrong when weights differ.`,
    },
    {
      q: `What properties must F<sub>1</sub>, …, F<sub>n</sub> satisfy for the law of total probability (Eq. 3.4)? (Multiple choice)`,
      options: [
        `They are pairwise mutually exclusive`,
        `Their union equals S (exhaustive: exactly one must occur)`,
        `They all have equal probability`,
        `n must equal 2`,
      ],
      answer: [0, 1],
      explain: `Week 5 p.7–9: the F_i must be mutually exclusive and ∪F_i = S so that E = ∪EF_i splits into disjoint parts. Equal probabilities or n = 2 are not required.`,
    },
    {
      q: `Three factories produce 50%, 30%, and 20% of output, with defect rates 2%, 3%, and 5% respectively. What is the probability a randomly chosen item is defective? (not in the lecture notes)`,
      options: [`0.029`, `0.033`, `0.10`, `0.02`],
      answer: 0,
      explain: `Eq. 3.4: 0.5·0.02 + 0.3·0.03 + 0.2·0.05 = 0.010 + 0.009 + 0.010 = 0.029. 0.033 is the unweighted average (2+3+5)/3 % — wrong.`,
    },
    {
      q: `Suppose P(F) = 0.3. In the third line of Eq. 3.1, what is the weight of the P(E|F<sup>c</sup>) term?`,
      options: [`0.3`, `0.7`, `1`, `0.3 · 0.7`],
      answer: 1,
      explain: `Week 3 p.54: P(E) = P(E|F)P(F) + P(E|F^c)[1 − P(F)]; the weight is P(F^c) = 1 − 0.3 = 0.7. The two weights sum to 1.`,
    },
    {
      q: `In the Ace of Spades game (52 cards, predicting the ace of spades), which statement about strategies is correct? (Week 3 p.57–58)`,
      options: [
        `Every strategy wins with probability 1/52; no strategy is better than another`,
        `Waiting until the very last card is better, since the shrinking deck pushes the probability toward 1/2`,
        `Guessing the very first card is better than guessing later`,
        `Strategies that watch the revealed cards win with probability 1/26`,
      ],
      answer: 0,
      explain: `By induction, in an n-card deck the win probability is 1/n for every strategy (Week 3 p.58–59). Even as the deck shrinks, the chance that the ace has not yet appeared shrinks proportionally.`,
    },
    {
      q: `In the Ace of Spades proof, if the strategy does not predict the first card (G<sup>c</sup>), how is the win probability found?`,
      options: [`p/n`, `1/(n−1)`, `((n−1)/n)·(1/(n−1)) = 1/n`, `(n−1)/n`],
      answer: 2,
      explain: `The first card is not the ace with probability (n−1)/n; by the induction hypothesis on the remaining n−1 cards, the win probability is then 1/(n−1). The product is 1/n (Week 3 p.58).`,
    },
    {
      q: `The final step of the Ace of Spades proof, P{win} = P{win|G}P(G) + P{win|G<sup>c</sup>}(1 − P(G)) = (1/n)p + (1/n)(1 − p) = 1/n, is an application of which result?`,
      options: [
        `Law of total probability (Eq. 3.1) — G and G<sup>c</sup> form a partition`,
        `Only the definition P(E|F) = P(EF)/P(F)`,
        `Only Axiom 2`,
        `Posterior update in Bayes's formula`,
      ],
      answer: 0,
      explain: `G (first card predicted) and G^c partition S; the win probability is written via Eq. 3.1 as a weighted average of conditional probabilities (Week 3 p.59).`,
    },
    {
      q: `Two cards are drawn at random without replacement from a 52-card deck. What is the probability the second card is an ace? (not in the lecture notes)`,
      options: [`1/13`, `1/17`, `1/12`, `1/221`],
      answer: 0,
      explain: `Condition on whether the first card is an ace: (4/52)(3/51) + (48/52)(4/51) = 12/2652 + 192/2652 = 204/2652 = 1/13. Before seeing the first card, the second card is still equally likely to be any card.`,
    },
    {
      q: `Urn I has 3 red and 2 blue balls; Urn II has 1 red and 4 blue balls. An urn is chosen by a fair coin flip and one ball is drawn at random. What is the probability of drawing a red ball? (not in the lecture notes)`,
      options: [`4/5`, `1/2`, `2/5`, `1/5`],
      answer: 2,
      explain: `Eq. 3.1: (1/2)(3/5) + (1/2)(1/5) = 3/10 + 1/10 = 2/5. 4/5 is the result of adding the conditional probabilities without weights (wrong).`,
    },
    {
      q: `Why is the law of total probability useful when P(E) is hard to compute directly? (Week 3 p.55)`,
      options: [
        `Because once we know whether or not some second event has occurred, the conditional probabilities are often straightforward to compute`,
        `Because it forces P(E) = P(E|F)`,
        `Because P(F) and P(F<sup>c</sup>) are never needed`,
        `Because conditional probabilities are always 1/2`,
      ],
      answer: 0,
      explain: `Week 3 p.55: "there are many instances in which it is difficult to compute the probability of an event directly, but it is straightforward to compute it once we know whether or not some second event has occurred."`,
    },
  ];

  /* ------------------------------------------------------------------ 3.4 */
  PT.content.summaries['3.4'] = `
<h2>3.4 Bayes's formula</h2>
<p class="note">Lecture notes: Week 3 p.60–64; Week 5 p.10–12 (repeated in Week 4 p.28–32)</p>

<h3>Proposition 3.1 / Eq. 3.5 (Week 5 p.10–11)</h3>
<p>Let F<sub>1</sub>, …, F<sub>n</sub> be mutually exclusive and exhaustive (exactly one occurs). Suppose E has occurred and we want to know which F<sub>j</sub> occurred. The multiplication rule gives the numerator, and Eq. 3.4 (total probability) gives the denominator:</p>
<div class="model">P(F<sub>j</sub>|E) = P(EF<sub>j</sub>) / P(E)
          = P(E|F<sub>j</sub>) P(F<sub>j</sub>) / Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>) P(F<sub>i</sub>)          (3.5)</div>
<p>Eq. 3.5 is known as <b>Bayes's formula</b> (after English philosopher Thomas Bayes). Thinking of F<sub>j</sub> as "hypotheses," it shows how prior beliefs [P(F<sub>j</sub>)] should change in light of experimental evidence E. P(F<sub>j</sub>) is the <b>prior</b> probability, and P(F<sub>j</sub>|E) after observing E is the <b>posterior</b> (updated) probability. <span class="muted">(The formula is an image in the notes; written here in standard notation.)</span> The posteriors always sum to 1: Σ<sub>j</sub> P(F<sub>j</sub>|E) = 1.</p>

<h3>Example: multiple-choice test (Week 3 p.60–61)</h3>
<p>A student either knows the answer (probability p) or guesses (1 − p), guessing correctly with probability 1/m (m choices). Let K: knows, C: answers correctly. Given a correct answer, the probability the student knew it is:</p>
<div class="model">P(K|C) = P(C|K)P(K) / [P(C|K)P(K) + P(C|K<sup>c</sup>)P(K<sup>c</sup>)]
       = p / [p + (1/m)(1 − p)] = m·p / [1 + (m − 1)p]
m = 5, p = 1/2  ⇒  P(K|C) = 5/6                           (example in the notes)
m = 4, p = 1/5  ⇒  (1/5)/(1/5 + (4/5)(1/4)) = 1/2          (not in the lecture notes)
m = 3, p = 3/10 ⇒  9/16 = 0.5625                           (not in the lecture notes)</div>
<p>Interpretation: as m grows, guessing right becomes less likely, so a correct answer gives stronger evidence of knowing; if m = 1, P(K|C) = p (a correct answer gives no information).</p>

<h3>Example: blood test (Week 3 p.62–64)</h3>
<p>A blood test is 95% effective when the disease is present (P(+|D) = 0.95), has a 1% false-positive rate on healthy people (P(+|D<sup>c</sup>) = 0.01), and 0.5% of the population has the disease (P(D) = 0.005). Given a positive test, what is the probability the person has the disease?</p>
<div class="model">P(D|+) = P(+|D)P(D) / [P(+|D)P(D) + P(+|D<sup>c</sup>)P(D<sup>c</sup>)]
       = (.95)(.005) / [(.95)(.005) + (.01)(.995)]
       = 0.00475 / 0.0147 = 95/294 ≈ 0.3231</div>
<p><b>"200 people" intuition (Week 3 p.64):</b> 0.5% means on average 1 out of 200 people has the disease; the test detects that person with probability 0.95 ⇒ <b>0.95</b> true positives. Among the remaining 199 healthy people, on average (199)(.01) = <b>1.99</b> false positives occur. The fraction of positives that are true positives is 0.95/(0.95 + 1.99) = 95/294 ≈ 0.323. Even though the test is 95% accurate, a positive result only means ≈ 32% chance of disease because the disease is rare. (not in the lecture notes: if prevalence were 5%, P(D|+) = 5/6 ≈ 0.833.)</p>

<h3>Week 5 p.12: two types of coins (question only; solved here)</h3>
<p>An urn contains 2 type-A coins and 1 type-B coin; P(heads) = 1/4 for A and 3/4 for B. One coin is chosen at random and flipped, landing heads. Probability it is type A? (solution not shown in the lecture notes; solved via Bayes)</p>
<div class="model">P(A|H) = (1/4)(2/3) / [(1/4)(2/3) + (3/4)(1/3)] = (1/6)/(5/12) = 2/5</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>P(E|F) ≠ P(F|E):</b> P(+|D) = 0.95, but P(D|+) = 0.3231. Concluding "the test is 95% accurate, so if positive I have a 95% chance of disease" is the classic fallacy.</li>
  <li>Include <b>all</b> hypotheses in the denominator: writing only the diseased branch always gives 1. The denominator is P(E).</li>
  <li><b>Do not ignore the prior (base rate):</b> because P(D) = 0.005 is tiny, false positives from the large healthy group dominate.</li>
  <li>Posteriors must sum to 1 (e.g., 6/13 + 7/13 = 1): use this as a sanity check.</li>
  <li>In the multiple-choice problem, P(K|C) ≠ p: knowing the student answered correctly increases p to p/(p + (1−p)/m).</li>
</ul></div>
`;

  PT.content.concepts['3.4'] = [
    {
      q: `Which expression is Bayes's formula (Proposition 3.1, Eq. 3.5)? (F<sub>1</sub>, …, F<sub>n</sub> mutually exclusive and exhaustive)`,
      options: [
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) P(F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>) P(F<sub>i</sub>)`,
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>)`,
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) P(E) / Σ<sub>i</sub> P(F<sub>i</sub>)`,
        `P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>) P(F<sub>j</sub>) / P(F<sub>j</sub>)`,
      ],
      answer: 0,
      explain: `Week 5 p.10: P(Fj|E) = P(EFj)/P(E) = P(E|Fj)P(Fj) / Σ P(E|Fi)P(Fi). The numerator comes from the multiplication rule and the denominator from Eq. 3.4; the prior weights P(Fi) must be included.`,
    },
    {
      q: `In Bayes's terminology, which are the prior and posterior probabilities? (Week 5 p.11)`,
      options: [
        `Prior: P(F<sub>j</sub>); posterior: P(F<sub>j</sub>|E)`,
        `Prior: P(F<sub>j</sub>|E); posterior: P(F<sub>j</sub>)`,
        `Prior: P(E|F<sub>j</sub>); posterior: P(F<sub>j</sub>|E)`,
        `Prior: P(E); posterior: P(E|F<sub>j</sub>)`,
      ],
      answer: 0,
      explain: `Week 5 p.11: initial probabilities P(Fj) are "prior" probabilities, and conditional probabilities P(Fj|E) after observing E are "updated/posterior" probabilities.`,
    },
    {
      q: `On a multiple-choice test, a student knows the answer with probability p and guesses among m choices (1/m chance) with probability 1 − p. When m = 5 and p = 1/2, given a correct answer, what is the probability the student knew it?`,
      options: [`1/2`, `3/5`, `1/5`, `5/6`],
      answer: 3,
      explain: `P(K|C) = mp/(1 + (m−1)p) = (5/2)/(1 + 2) = 5/6 (Week 3 p.61). 1/2 is the prior, and 3/5 = P(C) = 1/2 + (1/2)(1/5) is the probability of answering correctly.`,
    },
    {
      q: `In the same test with m = 4 choices and p = 1/5, what is P(knew | correct)? (not in the lecture notes)`,
      options: [`1/5`, `2/5`, `4/5`, `1/2`],
      answer: 3,
      explain: `P(C) = (1/5)(1) + (4/5)(1/4) = 2/5; P(K|C) = (1/5)/(2/5) = 1/2. Also by formula: mp/(1+(m−1)p) = (4/5)/(1 + 3/5) = 1/2.`,
    },
    {
      q: `For P(K|C) = mp / [1 + (m − 1)p], which statements are true? (Multiple choice; 0 &lt; p &lt; 1)`,
      options: [
        `For fixed p, P(K|C) increases as m increases`,
        `When m = 1, P(K|C) = p`,
        `P(K|C) is always equal to p`,
        `P(K|C) is always greater than or equal to p`,
      ],
      answer: [0, 1, 3],
      explain: `For m = 1: p/(1 + 0) = p. As m increases, guessing right (1/m) becomes less likely, so the posterior increases toward 1; for m ≥ 1, P(K|C) ≥ p. Claiming it always equals p is false (e.g., m = 5, p = 1/2 ⇒ 5/6).`,
    },
    {
      q: `Blood test: P(+|D) = 0.95, P(+|D<sup>c</sup>) = 0.01, P(D) = 0.005. What is P(D|+), the probability a person who tests positive actually has the disease?`,
      options: [`0.95`, `95/294 ≈ 0.3231`, `0.99`, `0.005`],
      answer: 1,
      explain: `P(D|+) = (.95)(.005)/[(.95)(.005) + (.01)(.995)] = 95/294 ≈ 0.323 (Week 3 p.63). 0.95 is the reverse P(+|D); 0.005 is the prior.`,
    },
    {
      q: `In the same blood test, what is P(+), the probability that a randomly selected person tests positive?`,
      options: [`0.00475`, `0.00995`, `0.0147`, `0.95`],
      answer: 2,
      explain: `Eq. 3.4: P(+) = P(+|D)P(D) + P(+|D^c)P(D^c) = 0.00475 + 0.00995 = 0.0147. 0.00475 is only "diseased and positive," 0.00995 is only "healthy and positive"; the denominator is their sum.`,
    },
    {
      q: `In the "200 people" intuition for the blood test (Week 3 p.64): on average 1 of 200 people has the disease and 199 are healthy. On average, how many of the 199 healthy people test false positive?`,
      options: [`0.95`, `0.01`, `199`, `1.99`],
      answer: 3,
      explain: `(199)(.01) = 1.99 false positives, vs. 0.95 true positives from the diseased person. Thus the fraction of true positives among all positives is 0.95/(0.95 + 1.99) = 95/294 ≈ 0.323.`,
    },
    {
      q: `Regarding the blood test result, which of the following are true? (Multiple choice)`,
      options: [
        `P(+|D) = 0.95 is the probability of a positive test given the disease; it differs from P(D|+)`,
        `P(D|+) = 0.95`,
        `Because the disease is rare (small prior), most positive results are false positives, making P(D|+) ≈ 0.32 &lt; 0.95`,
        `P(D|+) cannot be determined from the given information`,
      ],
      answer: [0, 2],
      explain: `P(E|F) ≠ P(F|E). Bayes's formula gives P(D|+) = 95/294, which is well below 95% due to the small prior (0.005) (Week 3 p.62–64).`,
    },
    {
      q: `If the same test (P(+|D) = 0.95, P(+|D<sup>c</sup>) = 0.01) were used in a population with 5% prevalence, what would P(D|+) be? (not in the lecture notes)`,
      options: [`0.95`, `0.3231`, `5/6 ≈ 0.8333`, `0.5`],
      answer: 2,
      explain: `P(D|+) = (.95)(.05)/[(.95)(.05) + (.01)(.95)] = 0.0475/0.057 = 5/6. A larger prior yields a larger posterior: the same test produces different posteriors at different base rates.`,
    },
    {
      q: `What does the denominator Σ P(E|F<sub>i</sub>) P(F<sub>i</sub>) in Bayes's formula represent?`,
      options: [`P(F<sub>j</sub>)`, `P(E) (law of total probability, Eq. 3.4)`, `Σ P(F<sub>i</sub>|E) = 1`, `P(E|F<sub>j</sub>)`],
      answer: 1,
      explain: `By Eq. 3.4, the denominator is the unconditional probability P(E) = Σ P(E|Fi)P(Fi). Including only the target hypothesis term in the denominator erroneously forces the answer to 1.`,
    },
    {
      q: `Which tools are used in deriving Bayes's formula? (Multiple choice)`,
      options: [
        `Denominator: P(E) = Σ P(E|F<sub>i</sub>) P(F<sub>i</sub>) (law of total probability, Eq. 3.4)`,
        `Numerator: P(EF<sub>j</sub>) = P(E|F<sub>j</sub>) P(F<sub>j</sub>) (multiplication rule)`,
        `Definition of conditional probability P(F<sub>j</sub>|E) = P(EF<sub>j</sub>)/P(E)`,
        `Requirement that the F<sub>j</sub> are equally likely`,
      ],
      answer: [0, 1, 2],
      explain: `Week 5 p.10: P(Fj|E) = P(EFj)/P(E); the numerator uses the multiplication rule and the denominator uses Eq. 3.4. The F_j need not be equally likely (e.g., 0.3 and 0.7 in the insurance example).`,
    },
    {
      q: `In the insurance example, we found P(accident prone | accident) = 6/13. What is the probability that a policyholder who had an accident is NOT accident prone? (not in the lecture notes)`,
      options: [`0.7`, `0.74`, `6/13`, `7/13`],
      answer: 3,
      explain: `Posterior probabilities sum to 1: P(F^c|A) = 1 − 6/13 = 7/13; directly: (0.2)(0.7)/0.26 = 0.14/0.26 = 7/13. 0.7 is the prior, and 0.74 is P(no accident).`,
    },
    {
      q: `An urn has 2 type-A coins (P(heads) = 1/4) and 1 type-B coin (P(heads) = 3/4). A randomly selected coin is flipped and lands heads. What is the probability it is type A? (Week 5 p.12 question; solution not shown in notes, solved via Bayes)`,
      options: [`2/3`, `1/4`, `2/5`, `1/6`],
      answer: 2,
      explain: `P(A|H) = (1/4)(2/3) / [(1/4)(2/3) + (3/4)(1/3)] = (1/6)/(5/12) = 2/5. 2/3 is the prior, 1/4 is P(H|A), and 1/6 is the joint P(AH); since heads is more likely for B, A's probability drops from 2/3 to 2/5.`,
    },
    {
      q: `In an experiment, P(E) = 0.2, P(E|F) = 0.5, and P(F) = 0.1. What is P(F|E)? (P(E|F) ≠ P(F|E) trap)`,
      options: [`0.5`, `0.25`, `0.1`, `0.2`],
      answer: 1,
      explain: `P(F|E) = P(E|F)P(F)/P(E) = (0.5)(0.1)/0.2 = 0.25. P(E|F) = 0.5 was given; P(F|E) is a different quantity. (Two-event special case of Bayes: P(F|E) = P(EF)/P(E).)`,
    },
  ];

  /* --------------------------------------------------------- cheatsheet */
  PT.content.cheatsheet += `
<h2>Chapter 3a · Conditional probability, multiplication rule, total probability, Bayes</h2>
<table>
  <tr><th>Concept</th><th>Formula</th><th>Note</th></tr>
  <tr><td><b>Conditional probability</b> (Eq. 2.1)</td><td>P(E|F) = P(EF)/P(F)</td><td>Requires P(F) &gt; 0; F is new sample space; |EF|/|F| when equally likely</td></tr>
  <tr><td><b>Multiplication rule</b> (Eq. 2.2)</td><td>P(EF) = P(F)·P(E|F) = P(E)·P(F|E)</td><td>Intersection; roles can be swapped</td></tr>
  <tr><td><b>General multiplication rule</b></td><td>P(E<sub>1</sub>E<sub>2</sub>···E<sub>n</sub>) = P(E<sub>1</sub>)P(E<sub>2</sub>|E<sub>1</sub>)···P(E<sub>n</sub>|E<sub>1</sub>···E<sub>n−1</sub>)</td><td>Each factor conditioned on all previous events</td></tr>
  <tr><td><b>Total probability</b> (Eq. 3.1)</td><td>P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)P(F<sup>c</sup>)</td><td>Weighted average; P(F<sup>c</sup>) = 1 − P(F)</td></tr>
  <tr><td><b>Total probability, partition</b> (Eq. 3.4)</td><td>P(E) = Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)</td><td>F<sub>i</sub> mutually exclusive + exhaustive</td></tr>
  <tr><td><b>Bayes's formula</b> (Eq. 3.5)</td><td>P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)</td><td>Prior P(F<sub>j</sub>) → posterior P(F<sub>j</sub>|E)</td></tr>
</table>
<div class="box"><b>Reminder:</b> P(E|F) ≠ P(F|E). The denominator is always the probability of the conditioning event. Posteriors sum to 1.</div>
<h3>Common exam numbers (lecture-note examples)</h3>
<table>
  <tr><td>Two dice, first = 3 ⇒ sum 8</td><td>1/6</td><td>Loaded die P(B|A), A = {4,5,6}</td><td>2/5</td></tr>
  <tr><td>Table: P(M|E) = 460/600</td><td>23/30 ≈ 0.7667</td><td>Joe's key P(R|L<sup>c</sup>)</td><td>2/3</td></tr>
  <tr><td>Coins: P(HH | first H)</td><td>1/2</td><td>Coins: P(HH | at least one H)</td><td>1/3</td></tr>
  <tr><td>Celine P(chem ∩ A) = (1/2)(2/3)</td><td>1/3</td><td>Urn 8R/4W: P(both red)</td><td>(8/12)(7/11) = 14/33</td></tr>
  <tr><td>Weighted urn</td><td colspan="3">[8r/(8r + 4w)] · [7r/(7r + 4w)]</td></tr>
  <tr><td>52 cards, 4 hands, 1 ace each</td><td colspan="3">(39·26·13)/(51·50·49) = 2197/20825 ≈ 0.1055</td></tr>
  <tr><td>Insurance P(accident)</td><td>0.26</td><td>Insurance P(prone | accident)</td><td>6/13</td></tr>
  <tr><td>Ace of Spades, any strategy</td><td>1/52 (1/n for n cards)</td><td>Multiple-choice P(knew | correct)</td><td>p/(p + (1−p)/m) = mp/(1 + (m−1)p); m = 5, p = 1/2 ⇒ 5/6</td></tr>
  <tr><td>Blood test (.95 / .01 / .005)</td><td colspan="3">P(D|+) = 95/294 ≈ 0.3231 (per 200 people: 0.95 true + 1.99 false positives)</td></tr>
</table>
`;
})();
