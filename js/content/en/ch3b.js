/* English translation of ../ch3b.js — keep logic in sync */
/* Chapter 3b · Odds, Bayes examples, P(·|F)  — topics 3.5, 3.6, 3.7
   Source: Week 3 p.65; Week 4 p.33–39; Week 5 p.1–23 (Week 5 p.24 onward is outside Midterm 1, covered in ch3c).
   Most formulas in the notes are images; rewritten and labeled in standard (Ross) notation.
   Any added computation not in the notes is labeled "(not in the lecture notes)". All numbers verified with node.
   NOTE: In the lot inspection example, the notes write P(T|D2)=153/190 "= 0.81"; 153/190 = 0.8053… (0.81 is rounded).
         The notes give 600/951 ≈ 0.631; exact fraction is 190/301 ≈ 0.6312 (both ≈ 0.63). */
(function () {
  const PT = window.PT;

  /* ===================================================================== 3.5 */
  PT.content.summaries['3.5'] = `
<h2>3.5 Odds and updating with evidence</h2>
<p class="note">Lecture notes: Week 3 p.65; Week 4 p.33–39; Week 5 p.1–3 (most formulas are images in the notes; written here in standard notation)</p>

<p>When new <b>evidence</b> arrives, we can express the change in a <b>hypothesis</b>'s probability compactly in terms of the change in its <b>odds</b>.</p>

<h3>Definition of odds (Week 3 p.65, Week 5 p.1)</h3>
<div class="model">odds(A) = P(A) / P(A<sup>c</sup>) = P(A) / (1 − P(A))
P(A) = 2/3  ⇒  P(A) = 2·P(A<sup>c</sup>)  ⇒  odds = 2   ("2 to 1" in favor)
Reverse: if odds = α, then P(A) = α / (1 + α)</div>
<p>The odds tell us <b>how much more likely</b> it is that A occurs than that it does not occur. When odds = α, we say the odds are "α to 1 in favor of the hypothesis."</p>

<h3>Updating with evidence — Eq. (3.3) (Week 5 p.2–3)</h3>
<p>Let H be a hypothesis and E be new evidence. Since P(H|E) = P(E|H)P(H)/P(E) and P(H<sup>c</sup>|E) = P(E|H<sup>c</sup>)P(H<sup>c</sup>)/P(E), P(E) cancels:</p>
<div class="model">P(H|E)          P(H)     P(E|H)
────────── =  ───────  ·  ──────────        (3.3)
P(H<sup>c</sup>|E)         P(H<sup>c</sup>)    P(E|H<sup>c</sup>)

new odds = old odds × likelihood ratio P(E|H)/P(E|H<sup>c</sup>)</div>
<p>Interpretation (Week 5 p.3): if the evidence is <b>more likely</b> when H is true than when H is false, the odds (and hence P(H)) <b>increase</b>; if it is more likely when H is false, they <b>decrease</b>. If the ratio equals 1, the odds stay unchanged.</p>

<h3>Worked examples</h3>
<p><b>Doctor – diabetic patient (Week 4 p.33–35).</b> D: patient has the disease; E: test A is positive. Prior P(D) = 0.6. The test is <b>always</b> positive when the disease is present: P(E|D) = 1; in a healthy <b>diabetic</b> patient it is positive 30% of the time: P(E|D<sup>c</sup>) = 0.3. The doctor recommends surgery if P(D|E) ≥ 0.8.</p>
<div class="model">P(D|E) = P(E|D)P(D) / [P(E|D)P(D) + P(E|D<sup>c</sup>)P(D<sup>c</sup>)]
       = (0.6)(1) / [(1)(0.6) + (0.3)(0.4)] = 0.6/0.72 = 5/6 ≈ 0.833 &gt; 0.8  ⇒ surgery</div>
<p>The notes compute P(E) by <b>conditioning</b> on D and D<sup>c</sup>; learning the patient is diabetic does not change P(D) = 0.6, it only changes how the test is interpreted (P(E|D<sup>c</sup>) = 0.3). <i>(not in the lecture notes) Verification via Eq. (3.3):</i> old odds 0.6/0.4 = 3/2; likelihood ratio 1/0.3 = 10/3; new odds = 5 ⇒ P = 5/6.</p>

<p><b>Inspector (Week 4 p.36–37).</b> G: suspect is guilty, C: suspect has the criminal's trait (left-handed, bald, etc.). P(G) = 0.6; 20% of the population has this trait and for an innocent suspect P(C|G<sup>c</sup>) = 0.2; for the guilty person P(C|G) = 1.</p>
<div class="model">P(G|C) = (1)(0.6) / [(1)(0.6) + (0.2)(0.4)] = 0.6/0.68 = 15/17 ≈ 0.882</div>
<p><i>(not in the lecture notes) Using odds:</i> old odds 3/2 × ratio 1/0.2 = 5 ⇒ 15/2 ⇒ P = (15/2)/(17/2) = 15/17.</p>

<p><b>Twins (Week 4 p.38–39).</b> Identical twins are always the same sex; fraternal twins are the same sex with probability 1/2. Let I: identical twin pair, SS: same sex. Data gives P(SS) ≈ 0.64. By <b>total probability</b>:</p>
<div class="model">P(SS) = P(SS|I)P(I) + P(SS|I<sup>c</sup>)P(I<sup>c</sup>) = 1·P(I) + (1/2)[1 − P(I)] = 1/2 + (1/2)P(I)
0.64 = 1/2 + P(I)/2  ⇒  P(I) = 2(0.64) − 1 = 0.28</div>
<p><i>(not in the lecture notes) Intuitive check:</i> out of 100 twin pairs, 28 are identical (all same sex) + half of the 72 fraternal pairs = 36 ⇒ 28 + 36 = 64 same-sex pairs.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>Odds ≠ probability:</b> if P = 2/3, odds = 2 (not 2/3). Remember how to convert back: P = odds/(1 + odds).</li>
<li>In updating, multiply the <b>old odds</b> by <b>P(E|H)/P(E|H<sup>c</sup>)</b>. Do not invert the ratio: the likelihood under H goes in the numerator and under H<sup>c</sup> in the denominator.</li>
<li>P(E|H) = 1 does <b>not</b> mean P(H|E) = 1 (in the doctor example, P(D|E) = 5/6): false positives (P(E|D<sup>c</sup>) &gt; 0) increase the denominator.</li>
<li>Do not confuse P(E|H) and P(H|E): P(H|E) ≠ P(E|H).</li>
<li>Remember P(H<sup>c</sup>) = 1 − P(H) (such as 0.4, 0.4); do not plug 0.6 into the denominator instead of 0.4.</li>
</ul></div>
`;

  PT.content.concepts['3.5'] = [
    {
      q: 'According to the definition in the notes, what are the <b>odds</b> of an event A with P(A) = 2/3?',
      options: ['2', '2/3', '1/2', '3/2'],
      answer: 0,
      explain: 'odds(A) = P(A)/P(A<sup>c</sup>) = (2/3)/(1/3) = 2; the notes write "P(A) = 2P(A<sup>c</sup>), odds 2" (Week 3 p.65, Week 5 p.1).',
    },
    {
      q: 'If P(A) = 1/5, what are the odds of A?',
      options: ['1/4', '1/5', '4', '4/5'],
      answer: 0,
      explain: 'odds = P(A)/(1 − P(A)) = (1/5)/(4/5) = 1/4. 4 is the inverted ratio (the odds of A<sup>c</sup>).',
    },
    {
      q: 'If the odds of a hypothesis are 3 ("3 to 1 in favor"), what is its probability?',
      options: ['3/4', '1/3', '2/3', '1/4'],
      answer: 0,
      explain: 'If odds = α, then P = α/(1+α) = 3/4. Check: (3/4)/(1/4) = 3. 1/3 corresponds to odds 1/2.',
    },
    {
      q: 'When new evidence E arrives, which equation is Eq. (3.3) for the updated odds of hypothesis H?',
      options: [
        'P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(E|H)/P(E|H<sup>c</sup>)]',
        'P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(E|H<sup>c</sup>)/P(E|H)]',
        'P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(H|E)/P(H<sup>c</sup>|E)]',
        'P(H|E)/P(H<sup>c</sup>|E) = [P(E|H)/P(E|H<sup>c</sup>)] · [P(H<sup>c</sup>)/P(H)]',
      ],
      answer: 0,
      explain: 'New odds = old odds × P(E|H)/P(E|H<sup>c</sup>) (likelihood ratio). P(E) cancels from both ratios (Week 5 p.2–3, Eq. 3.3; image in the notes, written in standard notation).',
    },
    {
      q: 'In the doctor example (P(D)=0.6, P(E|D)=1, P(E|D<sup>c</sup>)=0.3), what is P(D|E) given a positive test?',
      options: ['5/6 ≈ 0.833', '0.6', '2/3 ≈ 0.667', '0.9'],
      answer: 0,
      explain: 'P(D|E) = (0.6)(1)/[(1)(0.6) + (0.3)(0.4)] = 0.6/0.72 = 5/6 ≈ 0.833 (Week 4 p.34). 2/3 is the error you get if you omit the 0.4 factor in the denominator (0.6/(0.6+0.3)).',
    },
    {
      q: 'In the doctor example, P(D|E) ≈ 0.833; the doctor recommends surgery if at least 80% sure. What should the decision be?',
      options: [
        'Recommend surgery: 0.833 &gt; 0.8',
        'Recommend another test: since healthy diabetics test positive 30% of the time, P(D|E) falls below 0.8',
        'Recommend surgery: because P(E|D) = 1 implies P(D|E) = 1',
        'Cannot decide: knowing the patient is diabetic changes P(D) from 0.6',
      ],
      answer: 0,
      explain: 'Notes: "the doctor should now be more than 80% certain and recommend surgery" (Week 4 p.35). Diabetes does not change P(D); it only sets P(E|D<sup>c</sup>) = 0.3, which is already included.',
    },
    {
      q: 'When solving the doctor example with odds (old odds 0.6/0.4 = 3/2, P(E|D)=1, P(E|D<sup>c</sup>)=0.3), what are the new odds?',
      options: ['5', '0.45', '10/3', '5/6'],
      answer: 0,
      explain: 'New odds = (3/2)·(1/0.3) = (3/2)(10/3) = 5 ⇒ P = 5/(1+5) = 5/6. 5/6 is the new <i>probability</i>, not the odds; 0.45 comes from inverting the ratio (not in the lecture notes; check via Eq. 3.3).',
    },
    {
      q: 'In the inspector example (P(G)=0.6; the criminal has the trait; 20% of the population has it and P(C|G<sup>c</sup>)=0.2 for an innocent suspect), what is P(G|C) after the suspect is found to have the trait?',
      options: ['15/17 ≈ 0.882', '0.6', '0.8', '(0.6)(0.8) = 0.48'],
      answer: 0,
      explain: 'P(G|C) = (1)(0.6)/[(1)(0.6) + (0.2)(0.4)] = 0.6/0.68 = 15/17 ≈ 0.882 (Week 4 p.37). Since the trait is rarer among innocents (0.2), the probability rises above 0.6.',
    },
    {
      q: 'In the inspector example, what is the likelihood ratio P(C|G)/P(C|G<sup>c</sup>) and how do the odds change?',
      options: [
        'Ratio is 5; odds increase from 3/2 to 15/2',
        'Ratio is 1/5; odds drop from 3/2 to 3/10',
        'Ratio is 5; odds increase from 0.6 to 3',
        'Ratio is 0.2; odds do not change',
      ],
      answer: 0,
      explain: 'Ratio = 1/0.2 = 5; old odds = 0.6/0.4 = 3/2; new odds = 15/2 ⇒ P = 15/17 (not in the lecture notes; check via Eq. 3.3). Since the ratio exceeds 1, the odds increase.',
    },
    {
      q: 'In the twins example, using P(SS) ≈ 0.64, what is the estimated proportion of identical twins P(I)?',
      options: ['0.28', '0.36', '0.64', '0.14'],
      answer: 0,
      explain: 'P(SS) = P(I) + (1/2)(1 − P(I)) = 1/2 + P(I)/2 ⇒ P(I) = 2(0.64) − 1 = 0.28 (Week 4 p.38–39). 0.14 confuses P(I) with P(I)/2; 0.36 = 1 − 0.64.',
    },
    {
      q: 'In the twins example, how did the statistician express P(SS)?',
      options: [
        'By conditioning on P(I) and P(I<sup>c</sup>) (total probability): P(SS|I)P(I) + P(SS|I<sup>c</sup>)P(I<sup>c</sup>)',
        'By computing the posterior P(I|SS) with Bayes\'s formula',
        'By using inclusion–exclusion for unions of events',
        'By setting P(SS) = P(SS|I) directly',
      ],
      answer: 0,
      explain: 'Notes: "she computed P(SS) by conditioning on whether the twin pair was identical" (Week 4 p.39); P(SS|I) = 1 and P(SS|I<sup>c</sup>) = 1/2.',
    },
    {
      q: 'Which of the following are true? (H: hypothesis, E: evidence)',
      options: [
        'If P(E|H) &gt; P(E|H<sup>c</sup>), then P(H|E) &gt; P(H) (odds increase)',
        'If P(E|H) &lt; P(E|H<sup>c</sup>), then odds decrease',
        'If P(E|H) = P(E|H<sup>c</sup>), then odds stay unchanged',
        'Whenever P(E|H) is large (e.g., 0.99), P(H|E) must be large',
      ],
      answer: [0, 1, 2],
      explain: 'The updating factor is P(E|H)/P(E|H<sup>c</sup>): &gt;1 increases odds, &lt;1 decreases odds, =1 leaves them unchanged (Week 5 p.3). P(E|H) alone is not enough; it must be compared with P(E|H<sup>c</sup>).',
    },
    {
      q: 'In the doctor example, even though P(E|D) = 1, why is P(D|E) not 1?',
      options: [
        'Healthy (diabetic) patients also test positive 30% of the time; these false positives increase P(E)',
        'Because P(D) = 0.6 is small and Bayes\'s formula can never equal 1',
        'Because P(E|D) and P(D|E) must be equal by definition',
        'Because knowing the patient is diabetic makes P(E|D) smaller than 1',
      ],
      answer: 0,
      explain: 'P(D|E) = P(E|D)P(D)/P(E), and since P(E) = 1(0.6) + 0.3(0.4) = 0.72 &gt; 0.6, P(D|E) = 0.6/0.72 &lt; 1. Remember P(E|D) ≠ P(D|E) (Week 4 p.34–35).',
    },
    {
      q: 'In the doctor example, what does the information "the patient is diabetic" change?',
      options: [
        'Only the interpretation of the test: the false-positive rate becomes P(E|D<sup>c</sup>) = 0.3, while P(D) = 0.6 stays the same',
        'Both P(D) and P(E|D<sup>c</sup>)',
        'Only P(D)',
        'Nothing; being diabetic is irrelevant',
      ],
      answer: 0,
      explain: 'Notes: this information "does not change the original 60% estimate, but it affects the interpretation of the test result" (Week 4 p.33). Thus P(E|D<sup>c</sup>) becomes 0.3 instead of ≈ 0, lowering P(D|E).',
    },
  ];

  /* ===================================================================== 3.6 */
  PT.content.summaries['3.6'] = `
<h2>3.6 Bayes examples (coins, missing plane, 3 cards, flashlight, lot inspection)</h2>
<p class="note">Lecture notes: Week 5 p.4–22 (most formulas are images in the notes; written here in standard notation). The flashlight example has no solution in the notes (p.19 has only the question); the standard solution is given with "(not in the lecture notes)".</p>

<h3>Tools first (Week 5 p.7–12)</h3>
<p><b>Law of total probability.</b> If F<sub>1</sub>,…,F<sub>n</sub> are <b>mutually exclusive</b> and their union is S (exactly one occurs — a partition):</p>
<div class="model">P(E) = P(EF) + P(EF<sup>c</sup>) = P(E|F)P(F) + P(E|F<sup>c</sup>)[1 − P(F)]       (3.1)
P(E) = Σ<sub>i=1..n</sub> P(EF<sub>i</sub>) = Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)                      (3.4)</div>
<p>P(E) is the weighted average of P(E|F<sub>i</sub>) with weights P(F<sub>i</sub>). <b>Bayes's formula (Proposition 3.1, Eq. 3.5):</b></p>
<div class="model">P(F<sub>j</sub>|E) = P(EF<sub>j</sub>)/P(E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i=1..n</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)</div>
<p>P(F<sub>j</sub>) is the <b>prior</b>, and P(F<sub>j</sub>|E) is the <b>updated / posterior</b> probability (Week 5 p.11).</p>

<h3>Worked examples</h3>
<p><b>1) Coins in a bag (Week 5 p.4–6, 12–13).</b> 2 type-A coins (P(heads) = 1/4) and 1 type-B coin (P(heads) = 3/4); one coin is picked at random and flipped, landing <b>heads</b>. P(A|heads)?</p>
<div class="model">Solution 1 (conditional probability, not in the lecture notes): P(A∩H) = (2/3)(1/4) = 1/6; P(B∩H) = (1/3)(3/4) = 1/4;
P(H) = 1/6 + 1/4 = 5/12  ⇒  P(A|H) = (1/6)/(5/12) = 2/5
Solution 2 (Eq. 3.3, in the notes): P(A|H)/P(A<sup>c</sup>|H) = (2/3)/(1/3) · (1/4)/(3/4) = 2 · 1/3 = 2/3  (odds)
                                ⇒ P(A|H) = (2/3)/(1 + 2/3) = 2/5</div>

<p><b>2) Missing plane (Week 5 p.14–16).</b> A plane is equally likely (1/3) to be in each of 3 regions. If it is in region i, it is found with probability 1 − β<sub>i</sub> (β<sub>i</sub> = <b>overlook probability</b>). Let E: search of region 1 is <b>unsuccessful</b>, and R<sub>i</sub>: plane is in region i.</p>
<div class="model">P(R<sub>1</sub>|E) = β<sub>1</sub>(1/3) / [β<sub>1</sub>(1/3) + 1(1/3) + 1(1/3)] = β<sub>1</sub>/(β<sub>1</sub> + 2)
P(R<sub>j</sub>|E) = 1/(β<sub>1</sub> + 2),  j = 2, 3</div>
<p>Interpretation (p.16): P(R<sub>1</sub>|E) is below the prior 1/3 (for β<sub>1</sub> &lt; 1), while P(R<sub>j</sub>|E) (j ≠ 1) is above 1/3; P(R<sub>1</sub>|E) is an <b>increasing</b> function of β<sub>1</sub> and P(R<sub>j</sub>|E) is <b>decreasing</b> ("bad luck" explanation). <i>(not in the lecture notes) E.g. β<sub>1</sub> = 1/2: 0.2, 0.4, 0.4 (sum 1); β<sub>1</sub> = 1 ⇒ all stay 1/3 (search is uninformative).</i></p>

<p><b>3) Three cards (Week 5 p.17–18).</b> Card 1: red–red, Card 2: black–black, Card 3: red–black. A card is chosen at random and placed on the ground; the upper side is <b>red</b>. The probability the lower side is black is <b>1/3</b>.</p>
<div class="model">6 equally likely faces: R1, R2 (two sides of Card 1), B1, B2 (Card 2), R3, B3 (Card 3)
Upper side is red: {R1, R2, R3}; lower side is black only for R3  ⇒  P = 1/3</div>
<p>Many students mistakenly answer 1/2, thinking "either the red–red card or the red–black card, two equally likely possibilities"; those two possibilities are <b>not</b> equally likely (red–red shows red with probability 1, red–black with probability 1/2 ⇒ 2:1). <i>(not in the lecture notes) Bayes: P(Card 3|red up) = (1/3)(1/2)/[(1/3)(1) + 0 + (1/3)(1/2)] = (1/6)/(1/2) = 1/3.</i></p>

<p><b>4) Flashlight (Week 5 p.19; solution not in the lecture notes).</b> 3 types of flashlights; probabilities of lasting over 100 hours are 0.7/0.4/0.3 for types 1/2/3; proportions in the bin are 20%/30%/50%.</p>
<div class="model">(a) P(&gt;100) = 0.7(0.2) + 0.4(0.3) + 0.3(0.5) = 0.14 + 0.12 + 0.15 = 0.41
(b) P(type j | &gt;100) = 0.14/0.41, 0.12/0.41, 0.15/0.41  ≈ 0.341, 0.293, 0.366  (sum 1)</div>
<p>Watch out: even though type 1 lasts longest, the most likely posterior type is <b>type 3</b> (because its prior is 50%).</p>

<p><b>5) Electronic lot inspection (Week 5 p.20–22).</b> Lots of 20 items have 0 defectives (D<sub>0</sub>) 60% of the time, 1 defective (D<sub>1</sub>) 30%, and 2 defectives (D<sub>2</sub>) 10%. Two items are drawn at random <b>without replacement</b> and tested; both are acceptable (T). What is P(D<sub>0</sub>|T)?</p>
<div class="model">P(T|D<sub>0</sub>) = 1;  P(T|D<sub>1</sub>) = C(19,2)/C(20,2) = 171/190 = 0.9;  P(T|D<sub>2</sub>) = C(18,2)/C(20,2) = 153/190
P(D<sub>0</sub>|T) = (1)(0.60) / [(1)(0.60) + (0.90)(0.30) + P(T|D<sub>2</sub>)(0.10)]
The notes use 0.81 for P(T|D<sub>2</sub>): 60/(60 + 27 + 8.1) = 600/951 ≈ 0.631</div>
<p><b>Note:</b> 153/190 = 0.8053…; "0.81" in the notes is a rounded value. With the exact fraction, P(D<sub>0</sub>|T) = 60/(60 + 27 + 1530/190) = <b>190/301 ≈ 0.6312</b> (not in the lecture notes); the notes' 600/951 ≈ 0.6309. Both round to ≈ <b>0.63</b>. The posterior exceeds the prior (0.60): two good items support the "zero-defective lot" hypothesis.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>Do not write P(A|heads) = 2/3:</b> 2/3 is the <i>odds</i>; the probability is 2/5. In Bayes, the denominator must sum all weighted terms (5/12).</li>
<li>Write the denominator as P(E) = ΣP(E|F<sub>i</sub>)P(F<sub>i</sub>); <b>do not omit</b> the P(F<sub>i</sub>) weights (averaging with 1/2 is wrong; P(heads) = 5/12).</li>
<li>Partition requirement: F<sub>i</sub> must be disjoint and union to S (probabilities sum to 1: 0.6 + 0.3 + 0.1).</li>
<li><b>3 cards:</b> answer is 1/3, not 1/2; count 6 equally likely <i>faces</i>, not 3 cards.</li>
<li><b>Flashlight:</b> the highest posterior type is not necessarily the one with the highest likelihood; multiply by the prior.</li>
<li><b>Lot inspection:</b> without replacement, P(T|D<sub>1</sub>) = C(19,2)/C(20,2) = 0.9 (not 0.9<sup>2</sup>; 0.81 is just the rounded approximation of 153/190 for P(T|D<sub>2</sub>)).</li>
<li>Plane search: P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub>+2), not 1/3; it equals 1/3 only when β<sub>1</sub> = 1 (uninformative search).</li>
</ul></div>
`;

  PT.content.concepts['3.6'] = [
    {
      q: 'A bag has 2 type-A coins (P(heads) = 1/4) and 1 type-B coin (P(heads) = 3/4); one coin is chosen at random and flipped, landing heads. What is P(A|heads)?',
      options: ['2/5', '2/3', '1/4', '1/2'],
      answer: 0,
      explain: 'P(H) = (2/3)(1/4) + (1/3)(3/4) = 5/12; P(A|H) = (1/6)/(5/12) = 2/5 (Week 5 p.5). 2/3 is the posterior <i>odds</i>, not the probability.',
    },
    {
      q: 'In the same coin example, what is P(heads)?',
      options: ['5/12', '1/2', '7/12', '1/3'],
      answer: 0,
      explain: 'Total probability: P(H) = P(H|A)P(A) + P(H|B)P(B) = (1/4)(2/3) + (3/4)(1/3) = 1/6 + 1/4 = 5/12. 1/2 is the <i>unweighted</i> average of 1/4 and 3/4; 7/12 is P(tails).',
    },
    {
      q: 'When solving the coin example with Eq. (3.3), what are the odds P(A|heads)/P(A<sup>c</sup>|heads)?',
      options: ['2/3', '2', '1/3', '3/2'],
      answer: 0,
      explain: 'Old odds P(A)/P(B) = (2/3)/(1/3) = 2; ratio P(heads|A)/P(heads|B) = (1/4)/(3/4) = 1/3; new odds = 2/3, giving probability (2/3)/(1+2/3) = 2/5 (Week 5 p.5).',
    },
    {
      q: 'For the law of total probability (Eq. 3.4) P(E) = ΣP(E|F<sub>i</sub>)P(F<sub>i</sub>), what is required of events F<sub>1</sub>,…,F<sub>n</sub>?',
      options: [
        'They must be mutually exclusive and their union must equal S (exactly one occurs)',
        'They only need to be mutually exclusive; their union need not be S',
        'Each must have the same probability',
        'E must be mutually exclusive with each F<sub>i</sub>',
      ],
      answer: 0,
      explain: 'Notes: "exactly one of the events F<sub>1</sub>,…,F<sub>n</sub> must occur" (Week 5 p.8). If the union is not S, part of E lies outside all F<sub>i</sub> and the sum undercounts P(E); equal probabilities are not required.',
    },
    {
      q: 'In Bayes\'s formula (Eq. 3.5) for P(F<sub>j</sub>|E), what goes in the denominator?',
      options: [
        'Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>) = P(E)',
        'Σ<sub>i</sub> P(E|F<sub>i</sub>)',
        'Σ<sub>i</sub> P(F<sub>i</sub>|E) (always 1)',
        'Σ<sub>i</sub> P(F<sub>i</sub>)P(F<sub>j</sub>)',
      ],
      answer: 0,
      explain: 'P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>)/P(E), where P(E) = Σ P(E|F<sub>i</sub>)P(F<sub>i</sub>) by total probability (Week 5 p.10). The prior weights P(F<sub>i</sub>) must be included.',
    },
    {
      q: 'In Bayes\'s formula, what names do the notes use for P(F<sub>j</sub>) and P(F<sub>j</sub>|E)?',
      options: [
        'P(F<sub>j</sub>) is the prior; P(F<sub>j</sub>|E) is the updated (posterior) probability',
        'P(F<sub>j</sub>) is the posterior; P(F<sub>j</sub>|E) is the prior probability',
        'Both are called prior probabilities',
        'P(F<sub>j</sub>) is marginal likelihood; P(F<sub>j</sub>|E) is evidence',
      ],
      answer: 0,
      explain: 'Notes: "Initial probabilities P(F<sub>j</sub>) are referred to as prior probabilities… the conditional probability of F<sub>j</sub> given E is the updated or posterior probability" (Week 5 p.11).',
    },
    {
      q: 'In the missing plane example with 3 equally likely regions and β<sub>1</sub> = 1/2, given that the search of region 1 is <b>unsuccessful</b>, what is P(R<sub>1</sub>|E)?',
      options: ['1/5', '1/3', '1/4', '1/2'],
      answer: 0,
      explain: 'P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub> + 2) = (1/2)/(5/2) = 1/5 (Week 5 p.15). The other two regions have 1/(β<sub>1</sub>+2) = 2/5 each (1/5 + 2/5 + 2/5 = 1).',
    },
    {
      q: 'From the missing plane results (P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub>+2); P(R<sub>j</sub>|E) = 1/(β<sub>1</sub>+2) for j=2,3), which statements are true? (Assume β<sub>1</sub> &lt; 1)',
      options: [
        'P(R<sub>1</sub>|E) is less than the prior probability 1/3',
        'P(R<sub>j</sub>|E), j ≠ 1, is greater than the prior probability 1/3',
        'P(R<sub>1</sub>|E) is an increasing function of β<sub>1</sub>',
        'P(R<sub>j</sub>|E), j ≠ 1, is an increasing function of β<sub>1</sub>',
      ],
      answer: [0, 1, 2],
      explain: 'Notes (Week 5 p.16): an unsuccessful search lowers region 1\'s probability and raises the others; as β<sub>1</sub> grows, failure is more easily explained by "bad luck," so P(R<sub>1</sub>|E) increases while P(R<sub>j</sub>|E) decreases.',
    },
    {
      q: 'In the missing plane example, if β<sub>1</sub> = 1 (even if the plane is in region 1, a search can never find it), what would the posteriors be? (not in the lecture notes)',
      options: [
        'P(R<sub>1</sub>|E) = P(R<sub>2</sub>|E) = P(R<sub>3</sub>|E) = 1/3; the search gives no information',
        'P(R<sub>1</sub>|E) = 0',
        'P(R<sub>1</sub>|E) = 1',
        'P(R<sub>1</sub>|E) = 1/2',
      ],
      answer: 0,
      explain: 'β<sub>1</sub>/(β<sub>1</sub>+2) = 1/3 and 1/(1+2) = 1/3. Since the likelihood ratio is 1, the odds do not change and the posterior equals the prior (same principle as Eq. 3.3).',
    },
    {
      q: 'In the three-cards example (red–red, black–black, red–black), the upper side is red. What is the probability the lower side is black?',
      options: ['1/3', '1/2', '2/3', '1/6'],
      answer: 0,
      explain: 'There are 6 equally likely faces (R1,R2,B1,B2,R3,B3); upper side red means {R1,R2,R3}; only R3 has black on the bottom ⇒ 1/3 (Week 5 p.18). 1/2 comes from wrongly treating the two candidate cards as equally likely.',
    },
    {
      q: 'In the three-cards example, given the upper side is red, what is the probability the chosen card is the <b>red–red</b> card?',
      options: ['2/3', '1/2', '1/3', '1'],
      answer: 0,
      explain: 'The red–red card shows red on top with probability 1, while red–black does so with probability 1/2: P = (1/3)(1)/[(1/3)(1) + (1/3)(1/2)] = (1/3)/(1/2) = 2/3. Thus the two cards are not equally likely and 1/2 is wrong (not in the lecture notes; consistent with p.18).',
    },
    {
      q: 'In the flashlight example (P(&gt;100 hrs) = 0.7/0.4/0.3 for types 1/2/3; proportions 20%/30%/50%), what is the probability a randomly selected flashlight lasts over 100 hours?',
      options: ['0.41', '0.47', '0.5', '0.14'],
      answer: 0,
      explain: 'Total probability: 0.7(0.2) + 0.4(0.3) + 0.3(0.5) = 0.14 + 0.12 + 0.15 = 0.41 (Week 5 p.19; solution not in the lecture notes). 0.47 is the unweighted average ((0.7+0.4+0.3)/3).',
    },
    {
      q: 'In the flashlight example, given that a flashlight lasts over 100 hours, which type is <b>most likely</b>?',
      options: [
        'Type 3 (0.15/0.41 ≈ 0.366), because it has the largest prior (50%)',
        'Type 1 (0.14/0.41 ≈ 0.341), because it has the highest probability of lasting',
        'Type 2 (0.12/0.41 ≈ 0.293)',
        'All three are equally likely',
      ],
      answer: 0,
      explain: 'P(type j|&gt;100) = 0.14/0.41, 0.12/0.41, 0.15/0.41 (sum 1). Even though type 3 has the lowest survival probability (0.3), its high prior gives it the largest posterior (not in the lecture notes; standard solution).',
    },
    {
      q: 'In the lot inspection example, when a lot of 20 has 1 defective (D<sub>1</sub>), what is P(T|D<sub>1</sub>), the probability that 2 items drawn without replacement are both acceptable?',
      options: ['9/10 = C(19,2)/C(20,2)', '81/100', '19/20', '1/10'],
      answer: 0,
      explain: 'P(T|D<sub>1</sub>) = C(19,2)/C(20,2) = 171/190 = 0.9 (Week 5 p.22). 19/20 is for drawing only <i>one</i> item; 81/100 would be for sampling with replacement.',
    },
    {
      q: 'In the lot inspection example, which expression is correct for P(T|D<sub>2</sub>)?',
      options: [
        'C(18,2)/C(20,2) = 153/190 ≈ 0.805 (the notes round this to ≈ 0.81)',
        'C(19,2)/C(20,2) = 0.9',
        '1/10',
        'C(2,2)/C(20,2) = 1/190',
      ],
      answer: 0,
      explain: 'A lot with 2 defectives has 18 good items; the probability both drawn items are good is C(18,2)/C(20,2) = 153/190 = 0.8053… The notes write "0.81" as a rounded value; the final answer ≈ 0.63 is unchanged (Week 5 p.22).',
    },
    {
      q: 'In the lot inspection example, after observing 2 acceptable items, what happens to P(D<sub>0</sub>|T), the probability the lot has zero defectives?',
      options: [
        'It increases above the prior 0.60: ≈ 0.63 (600/951 in the notes)',
        'It decreases below the prior 0.60',
        'It stays unchanged at 0.60',
        'It becomes 1, since both tested items were acceptable',
      ],
      answer: 0,
      explain: 'Since P(T|D<sub>0</sub>) = 1 &gt; P(T|D<sub>1</sub>) = 0.9 &gt; P(T|D<sub>2</sub>), evidence updates in favor of D<sub>0</sub>: 60/(60+27+8.1) = 600/951 ≈ 0.631 (Week 5 p.22). Exact fraction is 190/301 ≈ 0.6312. It is not 1 because defective lots can still yield two good items.',
    },
  ];

  /* ===================================================================== 3.7 */
  PT.content.summaries['3.7'] = `
<h2>3.7 P(·|F) is a probability</h2>
<p class="note">Lecture notes: Week 5 p.23 (Proposition 5.1; formulas are images in the notes, written here in standard notation). The consequences and examples below follow Ross Section 3.5; only Proposition 5.1 appears in the notes, and derived items are labeled "(not in the lecture notes)".</p>

<p>Let F be a fixed event with P(F) &gt; 0. The mapping <b>E ↦ P(E|F)</b> satisfies all the axioms of probability on S; thus P(·|F) is itself a genuine <b>probability function</b>.</p>

<h3>Proposition 5.1 (Week 5 p.23)</h3>
<div class="model">(a) 0 ≤ P(E|F) ≤ 1
(b) P(S|F) = 1
(c) If E<sub>1</sub>, E<sub>2</sub>, … are mutually exclusive, then  P(∪<sub>i</sub> E<sub>i</sub> | F) = Σ<sub>i</sub> P(E<sub>i</sub> | F)</div>
<p>Proof idea: P(E|F) = P(EF)/P(F); since EF ⊂ F, 0 ≤ P(EF) ≤ P(F); S∩F = F ⇒ P(S|F) = P(F)/P(F) = 1; if the E<sub>i</sub> are disjoint, so are E<sub>i</sub>F ⇒ additivity <i>(proof not in the lecture notes)</i>.</p>

<h3>Consequences: every rule for P(·) also holds for P(·|F) (not in the lecture notes)</h3>
<div class="model">P(E<sub>1</sub> ∪ E<sub>2</sub> | F) = P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F)
P(E<sup>c</sup> | F) = 1 − P(E|F)
E<sub>1</sub> ⊂ E<sub>2</sub> ⇒ P(E<sub>1</sub>|F) ≤ P(E<sub>2</sub>|F)</div>
<p>Rule of thumb: replace P(·) by P(·|F); keep "|F" attached to <b>every term</b>.</p>

<h3>Two-stage conditioning: P(E<sub>1</sub>|E<sub>2</sub>F) (not in the lecture notes; Ross Section 3.5)</h3>
<p>Because P(·|F) is a probability, we can condition it further: condition first on F, then on E<sub>2</sub>.</p>
<div class="model">P(E<sub>1</sub> | E<sub>2</sub>F) = P(E<sub>1</sub>E<sub>2</sub> | F) / P(E<sub>2</sub> | F)
P(E<sub>1</sub> | E<sub>2</sub>) = P(E<sub>1</sub> | E<sub>2</sub>F)·P(F | E<sub>2</sub>) + P(E<sub>1</sub> | E<sub>2</sub>F<sup>c</sup>)·P(F<sup>c</sup> | E<sub>2</sub>)</div>
<p><i>(not in the lecture notes) Numerical check: fair die, F = {2,4,6}, E<sub>1</sub> = {1,2,3}, E<sub>2</sub> = {2,4}.</i> P(E<sub>1</sub>|F) = 1/3, P(E<sub>2</sub>|F) = 2/3, P(E<sub>1</sub>E<sub>2</sub>|F) = P({2}|F) = 1/3. Union: P(E<sub>1</sub>∪E<sub>2</sub>|F) = 1/3 + 2/3 − 1/3 = 2/3 (directly: (E<sub>1</sub>∪E<sub>2</sub>)∩F = {2,4} ⇒ 2/3). Complement: P(E<sub>1</sub><sup>c</sup>|F) = 1 − 1/3 = 2/3. Two-stage: E<sub>1</sub> = {2}, E<sub>2</sub> = {2,4}: P(E<sub>1</sub>|E<sub>2</sub>F) = (1/6)/(2/6) = 1/2 = P({2}|{2,4}) ✓.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
<li><b>P(E|F) + P(E|F<sup>c</sup>) ≠ 1</b> (for E = S, the sum is 2). The true identity is P(E|F) + P(E<sup>c</sup>|F) = 1 (complement is taken on <i>E</i> while keeping the condition F fixed).</li>
<li>Keep the conditioning bar in unions: P(E<sub>1</sub>∪E<sub>2</sub>|F) = P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F); omitting the subtraction term is only valid for <b>mutually exclusive</b> events.</li>
<li>P(E|F) ≠ P(F|E) and P(E|F) ≠ P(EF) (do not forget to divide by P(F)).</li>
<li>Do not confuse P(E<sub>1</sub>|E<sub>2</sub>F) with P(E<sub>1</sub>|E<sub>2</sub>): the first also conditions on F.</li>
<li>Proposition 5.1 (c) holds for countably infinitely many mutually exclusive events; if EF = ∅ then P(E|F) = 0, and if F ⊂ E then P(E|F) = 1.</li>
</ul></div>
`;

  PT.content.concepts['3.7'] = [
    {
      q: 'By Proposition 5.1, when P(F) &gt; 0, which of the following hold for P(·|F)?',
      options: [
        '0 ≤ P(E|F) ≤ 1 for every E',
        'P(S|F) = 1',
        'If E<sub>i</sub> are mutually exclusive, P(∪E<sub>i</sub>|F) = ΣP(E<sub>i</sub>|F)',
        'P(S|F) = P(F)',
      ],
      answer: [0, 1, 2],
      explain: 'Proposition 5.1 (a), (b), (c) (Week 5 p.23): P(·|F) satisfies the probability axioms. P(S|F) = P(SF)/P(F) = P(F)/P(F) = 1, not P(F).',
    },
    {
      q: 'Which is the correct formula for P(E<sub>1</sub>∪E<sub>2</sub>|F)?',
      options: [
        'P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>)',
        'P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F)·P(E<sub>2</sub>|F)',
      ],
      answer: 0,
      explain: 'Since P(·|F) is a probability, the addition rule applies with every term conditioned on F (not in the lecture notes; Ross Section 3.5, consequence of Proposition 5.1).',
    },
    {
      q: 'What does P(E<sup>c</sup>|F) equal?',
      options: [
        '1 − P(E|F)',
        '1 − P(E)',
        '1 − P(F|E)',
        'P(E|F<sup>c</sup>)',
      ],
      answer: 0,
      explain: 'Since P(S|F) = 1 and E, E<sup>c</sup> are mutually exclusive, P(E|F) + P(E<sup>c</sup>|F) = 1 (Proposition 5.1 (b), (c); not in the lecture notes: corollary).',
    },
    {
      q: 'Which identity holds for <b>every</b> E and F (0 &lt; P(F) &lt; 1)?',
      options: [
        'P(E|F) + P(E<sup>c</sup>|F) = 1',
        'P(E|F) + P(E|F<sup>c</sup>) = 1',
        'P(E|F) + P(F|E) = 1',
        'P(E|F) + P(E<sup>c</sup>|F<sup>c</sup>) = 1',
      ],
      answer: 0,
      explain: 'The complement is taken on the event side while the condition (F) stays fixed. Counterexample: for E = S, P(E|F) + P(E|F<sup>c</sup>) = 2 ≠ 1 (not in the lecture notes).',
    },
    {
      q: 'A fair die is rolled; F = {2,4,6}, E<sub>1</sub> = {1,2,3}, E<sub>2</sub> = {2,4}. What is P(E<sub>1</sub>∪E<sub>2</sub>|F)?',
      options: ['2/3', '1', '1/3', '1/2'],
      answer: 0,
      explain: 'P(E<sub>1</sub>|F) = 1/3, P(E<sub>2</sub>|F) = 2/3, P(E<sub>1</sub>E<sub>2</sub>|F) = P({2}|F) = 1/3 ⇒ 1/3 + 2/3 − 1/3 = 2/3. Directly: (E<sub>1</sub>∪E<sub>2</sub>)∩F = {2,4} ⇒ 2/3. Forgetting to subtract the intersection gives 1 (not in the lecture notes).',
    },
    {
      q: 'In the same die roll (F = {2,4,6}, E<sub>1</sub> = {1,2,3}), what is P(E<sub>1</sub><sup>c</sup>|F)?',
      options: ['2/3', '1/2', '1/3', '5/6'],
      answer: 0,
      explain: 'P(E<sub>1</sub><sup>c</sup>|F) = 1 − P(E<sub>1</sub>|F) = 1 − 1/3 = 2/3. Directly: E<sub>1</sub><sup>c</sup> = {4,5,6}, ∩F = {4,6} ⇒ 2/3. Unconditional P(E<sub>1</sub><sup>c</sup>) = 1/2 is different (not in the lecture notes).',
    },
    {
      q: 'If E<sub>1</sub> ⊂ E<sub>2</sub>, which holds for P(·|F)?',
      options: [
        'P(E<sub>1</sub>|F) ≤ P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) ≥ P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) = P(E<sub>2</sub>|F)',
        'Cannot be determined; depends on F',
      ],
      answer: 0,
      explain: 'Since P(·|F) is a probability, monotonicity holds: E<sub>1</sub>F ⊂ E<sub>2</sub>F ⇒ P(E<sub>1</sub>F) ≤ P(E<sub>2</sub>F); dividing by P(F) preserves the inequality (not in the lecture notes).',
    },
    {
      q: 'If EF = ∅ (E and F are mutually exclusive) and P(F) &gt; 0, what is P(E|F)?',
      options: ['0', 'P(E)', '1', 'P(F)'],
      answer: 0,
      explain: 'P(E|F) = P(EF)/P(F) = P(∅)/P(F) = 0 (definition on Week 5 p.23; not in the lecture notes: direct consequence).',
    },
    {
      q: 'If F ⊂ E and P(F) &gt; 0, what is P(E|F)?',
      options: ['1', 'P(E)', 'P(F)', 'P(E)/P(F)'],
      answer: 0,
      explain: 'F ⊂ E ⇒ EF = F ⇒ P(E|F) = P(F)/P(F) = 1 (not in the lecture notes; consistent with Proposition 5.1 (b): P(S|F) = 1).',
    },
    {
      q: 'Which expression equals P(E<sub>1</sub>|E<sub>2</sub>F)? (conditioning the probability P(·|F) further on E<sub>2</sub>)',
      options: [
        'P(E<sub>1</sub>E<sub>2</sub>|F) / P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>E<sub>2</sub>|F) · P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|F) / P(E<sub>2</sub>|F)',
        'P(E<sub>1</sub>|E<sub>2</sub>) · P(E<sub>1</sub>|F)',
      ],
      answer: 0,
      explain: 'Because P(·|F) is a probability, conditioning on E<sub>2</sub> inside it gives P(E<sub>1</sub>E<sub>2</sub>|F)/P(E<sub>2</sub>|F), which equals P(E<sub>1</sub>E<sub>2</sub>F)/P(E<sub>2</sub>F) (not in the lecture notes; Ross Section 3.5).',
    },
    {
      q: 'For a fair die with F = {2,4,6}, E<sub>2</sub> = {2,4}, and E<sub>1</sub> = {2}, what is P(E<sub>1</sub>|E<sub>2</sub>F)?',
      options: ['1/2', '1/3', '1/6', '2/3'],
      answer: 0,
      explain: 'P(E<sub>1</sub>E<sub>2</sub>|F) = P({2}|F) = 1/3, P(E<sub>2</sub>|F) = 2/3 ⇒ (1/3)/(2/3) = 1/2. Directly: {2} inside E<sub>2</sub>F = {2,4} gives 1/2 (not in the lecture notes).',
    },
    {
      q: 'Which is the correct expansion of P(E<sub>1</sub>|E<sub>2</sub>) by conditioning on F?',
      options: [
        'P(E<sub>1</sub>|E<sub>2</sub>F)P(F|E<sub>2</sub>) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)P(F<sup>c</sup>|E<sub>2</sub>)',
        'P(E<sub>1</sub>|E<sub>2</sub>F)P(F) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)P(F<sup>c</sup>)',
        'P(E<sub>1</sub>|F)P(F|E<sub>2</sub>) + P(E<sub>1</sub>|F<sup>c</sup>)P(F<sup>c</sup>|E<sub>2</sub>)',
        'P(E<sub>1</sub>|E<sub>2</sub>F) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)',
      ],
      answer: 0,
      explain: 'Total probability is applied to the probability measure P(·|E<sub>2</sub>), so the weights are P(F|E<sub>2</sub>) and P(F<sup>c</sup>|E<sub>2</sub>), not P(F). Die check (F={2,4,6}, E<sub>1</sub>={2}, E<sub>2</sub>={1,2,3,4}): (1/2)(1/2) + 0·(1/2) = 1/4 = P({2}|E<sub>2</sub>) ✓ (not in the lecture notes).',
    },
    {
      q: 'Which expansion is correct for P(E<sub>1</sub>∪E<sub>2</sub>∪E<sub>3</sub>|F)?',
      options: [
        'ΣP(E<sub>i</sub>|F) − ΣP(E<sub>i</sub>E<sub>j</sub>|F) + P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
        'ΣP(E<sub>i</sub>|F) − ΣP(E<sub>i</sub>E<sub>j</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
        'ΣP(E<sub>i</sub>|F) + ΣP(E<sub>i</sub>E<sub>j</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
        'ΣP(E<sub>i</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>E<sub>3</sub>|F)',
      ],
      answer: 0,
      explain: 'Inclusion–exclusion holds for P(·|F) just as for P(·) (signs +, −, +). Die check: F={2,4,6}, E<sub>1</sub>={1,2,3}, E<sub>2</sub>={2,4}, E<sub>3</sub>={3,4}: 1/3+2/3+1/3 − 1/3 − 0 − 1/3 + 0 = 2/3 = P({2,4}|F) ✓ (not in the lecture notes).',
    },
  ];

  /* ============================================================ Cheatsheet */
  PT.content.cheatsheet += `
<h2>Chapter 3b · Odds, Bayes examples, P(·|F)</h2>
<p class="muted">Source: Week 3 p.65; Week 4 p.33–39; Week 5 p.1–23. Most formulas are images in the notes; written here in standard notation.</p>

<h3>Odds and updating with evidence (3.5)</h3>
<table>
  <tr><td><b>odds(A)</b></td><td>P(A)/P(A<sup>c</sup>) = P(A)/(1 − P(A))</td></tr>
  <tr><td><b>odds → P</b></td><td>odds = α ⇒ P = α/(1+α)   (P = 2/3 ⇒ odds 2)</td></tr>
  <tr><td><b>Eq. (3.3)</b></td><td>P(H|E)/P(H<sup>c</sup>|E) = [P(H)/P(H<sup>c</sup>)] · [P(E|H)/P(E|H<sup>c</sup>)]</td></tr>
  <tr><td><b>Interpretation</b></td><td>P(E|H) &gt; P(E|H<sup>c</sup>) ⇒ odds increase; &lt; ⇒ decrease; = ⇒ unchanged</td></tr>
</table>
<table>
  <tr><th>Example (notes)</th><th>Data</th><th>Result</th></tr>
  <tr><td>Doctor – diabetic (Week 4 p.33–35)</td><td>P(D)=.6, P(E|D)=1, P(E|D<sup>c</sup>)=.3</td><td>P(D|E) = .6/(.6+.4·.3) = 5/6 ≈ .833 &gt; .8 ⇒ surgery</td></tr>
  <tr><td>Inspector (Week 4 p.36–37)</td><td>P(G)=.6, P(C|G)=1, P(C|G<sup>c</sup>)=.2</td><td>P(G|C) = .6/(.6+.4·.2) = 15/17 ≈ .882</td></tr>
  <tr><td>Twins (Week 4 p.38–39)</td><td>P(SS|I)=1, P(SS|I<sup>c</sup>)=1/2, P(SS)≈.64</td><td>P(SS) = 1/2 + P(I)/2 ⇒ P(I) ≈ .28</td></tr>
</table>

<h3>Total probability and Bayes (3.6)</h3>
<div class="model">P(E) = P(E|F)P(F) + P(E|F<sup>c</sup>)[1 − P(F)]                  (3.1)
P(E) = Σ P(E|F<sub>i</sub>)P(F<sub>i</sub>)   (F<sub>i</sub> disjoint, ∪F<sub>i</sub> = S)         (3.4)
P(F<sub>j</sub>|E) = P(E|F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i</sub> P(E|F<sub>i</sub>)P(F<sub>i</sub>)      (3.5, Bayes)
P(F<sub>j</sub>) = prior,  P(F<sub>j</sub>|E) = posterior</div>
<table>
  <tr><th>Example (Week 5)</th><th>Result</th></tr>
  <tr><td>Coins: 2 type-A (heads 1/4), 1 type-B (3/4); heads</td><td>P(heads) = 5/12; P(A|heads) = 2/5 (odds 2/3)</td></tr>
  <tr><td>Missing plane: 3 regions, overlook β<sub>i</sub>; region 1 search failed</td><td>P(R<sub>1</sub>|E) = β<sub>1</sub>/(β<sub>1</sub>+2); P(R<sub>j</sub>|E) = 1/(β<sub>1</sub>+2), j=2,3</td></tr>
  <tr><td>3 cards (RR, BB, RB); upper side red</td><td>P(lower side black) = 1/3 (6 equally likely faces; 1/2 is wrong)</td></tr>
  <tr><td>Flashlight: 0.7/0.4/0.3; proportions 20%/30%/50% (solution not in notes)</td><td>(a) 0.41  (b) 0.14/0.41, 0.12/0.41, 0.15/0.41</td></tr>
  <tr><td>Lot (20 items; D<sub>0</sub>,D<sub>1</sub>,D<sub>2</sub> = 60,30,10%); 2 items acceptable</td><td>P(T|D<sub>0</sub>)=1; P(T|D<sub>1</sub>)=C(19,2)/C(20,2)=0.9; P(T|D<sub>2</sub>)=C(18,2)/C(20,2)=153/190 (notes ≈0.81); P(D<sub>0</sub>|T) = 600/951 ≈ 0.63 (exact: 190/301 ≈ 0.6312)</td></tr>
</table>

<h3>P(·|F) is a probability (3.7)</h3>
<div class="model">0 ≤ P(E|F) ≤ 1;  P(S|F) = 1;  disjoint E<sub>i</sub> ⇒ P(∪E<sub>i</sub>|F) = ΣP(E<sub>i</sub>|F)    (Prop. 5.1)
P(E<sub>1</sub>∪E<sub>2</sub>|F) = P(E<sub>1</sub>|F) + P(E<sub>2</sub>|F) − P(E<sub>1</sub>E<sub>2</sub>|F)
P(E<sup>c</sup>|F) = 1 − P(E|F)           (do not confuse with P(E|F<sup>c</sup>)!)
P(E<sub>1</sub>|E<sub>2</sub>F) = P(E<sub>1</sub>E<sub>2</sub>|F)/P(E<sub>2</sub>|F)
P(E<sub>1</sub>|E<sub>2</sub>) = P(E<sub>1</sub>|E<sub>2</sub>F)P(F|E<sub>2</sub>) + P(E<sub>1</sub>|E<sub>2</sub>F<sup>c</sup>)P(F<sup>c</sup>|E<sub>2</sub>)     (not in the lecture notes; Ross §3.5)</div>
`;
})();
