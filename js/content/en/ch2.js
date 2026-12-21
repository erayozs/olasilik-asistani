/* English translation of ../ch2.js — keep logic in sync */
/* Chapter 2 · Axioms of Probability — topics 2.1–2.5: summaries + concept questions + cheatsheet section.
   Classic <script> (no ES modules); appends to window.PT.content. cheatsheet.js must load BEFORE this file.
   Source: END252E lecture notes — Week2 p.56–114, Week3 p.1–35, Week4 p.1–4.
   In the notes: axioms, Prop 4.1–4.4, Prop 6.1, and worked examples (dice, ball draws, married couples, committees,
   special ball, birthday problem, matching/hat problem) are given as images; formulas are rewritten in standard notation.
   Exercise pages (Week 2 p.98–109, Week 3 p.16–28) contain ONLY QUESTIONS; solutions here are the author's derivations,
   each verified with node (formula + brute-force/enumeration) and tagged "(not in the lecture notes)". */
(function () {
  const PT = window.PT;

  /* ===================================================================================================== 2.1 */
  PT.content.summaries['2.1'] = `
<h2>2.1 Axioms of Probability</h2>
<p class="note">Lecture notes: Week 2 p.56–64, 113–114 (repeated in Week 3 p.1–5 and Week 4 p.3–4)</p>

<h3>Relative frequency definition and its flaw</h3>
<p>Suppose an experiment with sample space S is repeated again and again <b>under exactly the same conditions</b>. For each event E, let n(E) be the number of times E occurs in the first n repetitions. Probability is defined as the <b>limiting relative frequency</b> of E:</p>
<div class="model">P(E) = lim<sub>n→∞</sub> n(E) / n
(image in the notes; written here in standard notation)</div>
<p>Intuitively appealing and always worth keeping in mind, yet it has a <b>serious drawback</b>: how do we know that n(E)/n converges to a constant and would converge to the <b>same limit</b> if the experiment were repeated a second time? For instance, in coin tossing it is not self-evident that the proportion of heads approaches a limit as n grows and approaches that same value in a second series of tosses. Proponents call convergence an <b>assumption / axiom</b>, which the notes describe as "an extraordinarily complicated assumption."</p>

<h3>Modern axiomatic approach</h3>
<p>It is more reasonable to assume <b>simpler, more self-evident axioms</b> and attempt to <b>prove</b> from them that a constant limiting frequency exists. This is the approach adopted by the textbook: for every event E of S, we assume a number P(E) exists and satisfies three axioms:</p>
<div class="model">Axiom 1:  0 ≤ P(E) ≤ 1
Axiom 2:  P(S) = 1
Axiom 3:  For any sequence E<sub>1</sub>, E<sub>2</sub>, … with E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j),
          P( ∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub> ) = Σ<sub>i=1</sub><sup>∞</sup> P(E<sub>i</sub>)</div>
<ul>
  <li><b>Axiom 1:</b> the probability that the outcome lies in E is a number between 0 and 1.</li>
  <li><b>Axiom 2:</b> with probability 1, the outcome is a point in S.</li>
  <li><b>Axiom 3:</b> the probability of a union of mutually exclusive events is the sum of their probabilities; this holds for any <b>countably infinite</b> sequence as well.</li>
</ul>
<p><b>P(∅) = 0 (notes p.61):</b> Set E<sub>1</sub> = S and E<sub>i</sub> = ∅ for i &gt; 1. Since the events are mutually exclusive and ∪E<sub>i</sub> = S, Axiom 3 gives P(S) = Σ P(E<sub>i</sub>) = P(S) + Σ<sub>i≥2</sub> P(∅). Hence Σ<sub>i≥2</sub> P(∅) = 0, so <b>P(∅) = 0</b>. This also allows finite additivity to follow from the axioms.</p>

<h3>Examples (notes p.62–63)</h3>
<ul>
  <li><b>Fair coin:</b> assuming heads and tails are equally likely, P({H}) = P({T}) = 1/2.</li>
  <li><b>Biased coin:</b> if heads is twice as likely as tails, P({H}) = 2/3, P({T}) = 1/3 (must sum to 1 by Axiom 2 + Axiom 3).</li>
  <li><b>Die:</b> assuming all six faces are equally likely, P({i}) = 1/6. By Axiom 3, <b>P(even) = P({2,4,6}) = 1/6 + 1/6 + 1/6 = 3/6 = 1/2</b>.</li>
  <li><b>A coin is flipped twice; probability of at least one heads?</b> Question appears in the notes with a blank solution page. Taking S = {HH, HT, TH, TT} as four equally likely outcomes (not in the lecture notes): P(at least one H) = 3/4 (all outcomes except TT). By symmetry, the same value holds for "at least one tails."</li>
</ul>

<h3>Technical remark and subjective view</h3>
<p><b>Technical remark (p.64):</b> when the sample space is <b>uncountably infinite</b>, P(E) is defined only for a class of <b>measurable</b> events; in practice every event of interest is measurable, so this restriction need not concern us.</p>
<p><b>Probability as a measure of belief (p.113–114):</b> statements like "it is 90% probable that Shakespeare wrote Hamlet" or "the probability that Oswald acted alone is 0.8" do not measure the frequency of a repeatable experiment, but an individual's <b>degree of belief</b>: the <b>personal / subjective view</b>. Degrees of belief must still obey the axioms: if we are 70% certain Shakespeare wrote Julius Caesar and 10% certain Marlowe wrote it, we are 80% certain one of the two wrote it. Whether we interpret probability as frequency or belief, its <b>mathematical properties are unchanged</b>.</p>

<div class="warnbox"><b>Exam traps:</b>
<ul>
  <li>Axiom 3 applies only to <b>mutually exclusive</b> (E<sub>i</sub>E<sub>j</sub> = ∅) events; for overlapping events, P(E ∪ F) = P(E) + P(F) is <b>generally false</b> (correction term in 2.2).</li>
  <li>P(E) = 0 does not imply E = ∅; only the converse is guaranteed: P(∅) = 0.</li>
  <li>When flipping a coin twice, the three counts "0, 1, or 2 heads" are <b>not</b> equally likely; the equally likely outcomes are HH, HT, TH, TT.</li>
  <li>Negative values or assignments summing past 1 (e.g., P(H) = 0.5, P(T) = 0.6) violate the axioms: Axiom 2 and Axiom 3 together require P(H) + P(T) = 1.</li>
  <li>These axioms <b>do not assume</b> that a limiting frequency exists; in the modern approach it is derived as a consequence.</li>
</ul></div>
`;

  PT.content.concepts['2.1'] = [
    {
      q: `What is the serious drawback highlighted in the notes for the <b>relative frequency</b> definition of probability?`,
      options: [
        `We do not know in advance that n(E)/n will converge to the same constant limit across different sequences of repetitions; this must be assumed as an axiom`,
        `The limit always equals 1/2, so it only works for symmetric experiments`,
        `n(E) can take negative values`,
        `The definition only makes sense for finite sample spaces`,
      ],
      answer: 0,
      explain: `Week 2 p.57: "How do we know that n(E)/n will converge to some constant limiting value that will be the same for each possible sequence of repetitions?" Convergence and independence of the sequence are assumed rather than proved.`,
    },
    {
      q: `How is the <b>modern axiomatic approach</b> (Ross) summarized?`,
      options: [
        `Take P(E) = n(E)/n as the definition and treat convergence as an axiom`,
        `Use P(E) = |E|/|S| only for equally likely sample spaces`,
        `Assume a number P(E) exists for every event satisfying three axioms, and deduce the existence of a constant limiting frequency from them`,
        `Define probability solely as a person's degree of belief`,
      ],
      answer: 2,
      explain: `Week 2 p.58: assume simpler, more self-evident axioms and try to prove from them that a constant limiting frequency exists; this is the textbook's approach.`,
    },
    {
      q: `Consistent with <b>Axiom 1</b> (0 ≤ P(E) ≤ 1), which values could be the probability of an event? (More than one may be correct.)`,
      options: [`−0.1`, `0`, `1`, `1.2`, `0.35`],
      answer: [1, 2, 4],
      explain: `Axiom 1 restricts probability to [0, 1]: 0, 1, and 0.35 are valid; negative numbers or numbers above 1 violate the axiom. (Week 2 p.59–60)`,
    },
    {
      q: `What does the "<b>mutually exclusive</b>" condition in Axiom 3 mean mathematically?`,
      options: [
        `E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j)`,
        `E<sub>i</sub> = E<sub>j</sub> (i ≠ j)`,
        `P(E<sub>i</sub>) = P(E<sub>j</sub>) (i ≠ j)`,
        `∪E<sub>i</sub> = ∅`,
      ],
      answer: 0,
      explain: `Axiom 3: "events for which E<sub>i</sub>E<sub>j</sub> = Ø when i ≠ j" (Week 2 p.59). Events whose pairwise intersections are empty are mutually exclusive.`,
    },
    {
      q: `How is <b>P(∅) = 0</b> shown in the lecture notes?`,
      options: [
        `From Axiom 1: since 0 ≤ P(∅) ≤ 1, P(∅) must be 0`,
        `Apply Axiom 3 to the sequence E<sub>1</sub> = S and E<sub>i</sub> = ∅ for i &gt; 1: P(S) = P(S) + Σ<sub>i≥2</sub> P(∅), so Σ<sub>i≥2</sub> P(∅) = 0 and P(∅) = 0`,
        `Since the empty event never occurs, its probability is set to 0 by definition with no proof needed`,
        `Assume P(S) = 0 and derive a contradiction`,
      ],
      answer: 1,
      explain: `Week 2 p.61: for the disjoint sequence S, ∅, ∅, …, Axiom 3 gives P(S) = P(S) + Σ P(∅); for the infinite sum to be 0, we need P(∅) = 0. Axiom 1 only bounds it between 0 and 1.`,
    },
    {
      q: `For a biased coin, heads is assumed to be <b>twice</b> as likely as tails. What is P({H})?`,
      options: [`1/2`, `1/3`, `3/4`, `2/3`],
      answer: 3,
      explain: `P({H}) = 2P({T}) and P({H}) + P({T}) = 1 (Axiom 2 + 3) ⇒ 3P({T}) = 1 ⇒ P({T}) = 1/3, P({H}) = 2/3. (Week 2 p.62)`,
    },
    {
      q: `For a fair die, the sum P(even) = P({2,4,6}) = 1/6 + 1/6 + 1/6 = 1/2 relies on which axiom?`,
      options: [
        `Axiom 1`,
        `Axiom 3 (the probability of a union of mutually exclusive events is the sum)`,
        `Axiom 2`,
        `No axiom; it is merely an intuitive rule`,
      ],
      answer: 1,
      explain: `{2}, {4}, {6} are mutually exclusive events; rolling an even number is their union, so Axiom 3 adds their probabilities. (Week 2 p.62)`,
      keepOrder: true,
    },
    {
      q: `A fair coin is tossed <b>twice</b>. What is the probability of getting at least one heads? (S = {HH, HT, TH, TT} equally likely; no solution in the notes.)`,
      options: [`3/4`, `2/3`, `1/2`, `1/4`],
      answer: 0,
      explain: `Three outcomes other than TT are favorable: 3/4. The answer 2/3 comes from mistakenly treating "0, 1, or 2 heads" as equally likely, whereas 1 heads occurs in two ways (HT, TH). (Week 2 p.63)`,
    },
    {
      q: `What does the <b>Technical remark</b> (Week 2 p.64) say?`,
      options: [
        `When the sample space is uncountably infinite, P(E) is defined only for measurable events; in practice all events of interest are measurable`,
        `Every sample space has at least one event with undefined probability`,
        `Probability can only be defined on finite sample spaces`,
        `Measurable events need not satisfy the axioms`,
      ],
      answer: 0,
      explain: `Notes: when the sample space is uncountably infinite, P(E) is defined only for a class of measurable events, and all events of practical interest are measurable, so this restriction does not concern us.`,
    },
    {
      q: `If someone is 70% sure Shakespeare wrote Julius Caesar and 10% sure Marlowe wrote it, what degree of belief should they assign to "one of the two wrote it" to remain consistent with the axioms? (Both cannot be the author.)`,
      options: [`7%`, `60%`, `80%`, `70%`],
      answer: 2,
      explain: `Degrees of belief must satisfy the axioms; the two mutually exclusive options add: 70% + 10% = 80%. (Week 2 p.114)`,
    },
    {
      q: `How is the statement "the probability that Oswald acted alone is 0.8" interpreted according to the notes?`,
      options: [
        `If the same event were repeated many times, Oswald would act alone in 80 out of 100 trials`,
        `A measure of an individual's degree of belief: the personal (subjective) view of probability`,
        `The probability axioms cannot be applied to such statements`,
        `This is a limiting relative frequency`,
      ],
      answer: 1,
      explain: `Week 2 p.113: these probabilities are "measures of the individual's degree of belief"; frequency has no meaning for non-repeatable events. This is called the personal/subjective view.`,
    },
    {
      q: `Which of the following statements are <b>true</b>? (More than one may be correct.)`,
      options: [
        `By Axiom 2, P(S) = 1`,
        `By Axiom 1, every nonempty event must have positive probability`,
        `Axiom 3 gives additivity for countably infinite sequences of mutually exclusive events as well`,
        `For any two events E and F, P(E) + P(F) = 1`,
      ],
      answer: [0, 2],
      explain: `Axiom 2 and Axiom 3 are stated accurately. Axiom 1 only says 0 ≤ P(E) ≤ 1 (not strictly positive); P(E) + P(F) = 1 holds only in special cases like F = E<sup>c</sup>.`,
    },
    {
      q: `A coin is assigned P({H}) = 0.5 and P({T}) = 0.6. Which axiom is violated?`,
      options: [
        `Axiom 1 (one of the values exceeds 1)`,
        `Axiom 2 together with Axiom 3: P(S) = P({H}) + P({T}) = 1.1 ≠ 1`,
        `No axiom is violated; the assignment is valid`,
        `Axiom 3 alone, because H and T are not mutually exclusive`,
      ],
      answer: 1,
      explain: `Since H and T are mutually exclusive, P(S) = P({H} ∪ {T}) = 0.5 + 0.6 = 1.1, while Axiom 2 requires P(S) = 1. Both values lie in [0, 1] (Axiom 1 is not violated).`,
    },
    {
      q: `Let S = {a, b, c} satisfy the axioms. If P({a}) = 0.5 and P({b}) = 0.3, what is P({c})?`,
      options: [`0.15`, `0.8`, `0.2`, `1.8`],
      answer: 2,
      explain: `By Axiom 3, P(S) = 0.5 + 0.3 + P({c}), and Axiom 2 gives P(S) = 1 ⇒ P({c}) = 0.2.`,
    },
  ];

  /* ===================================================================================================== 2.2 */
  PT.content.summaries['2.2'] = `
<h2>2.2 Basic Propositions and Inclusion–Exclusion</h2>
<p class="note">Lecture notes: Week 2 p.65–76; Week 3 p.29–30 (Propositions 4.1–4.4, Theoretical Exercises)</p>

<h3>Propositions 4.1 · 4.2 · 4.3</h3>
<div class="model">Prop 4.1:  P(E<sup>c</sup>) = 1 − P(E)
Prop 4.2:  E ⊂ F  ⇒  P(E) ≤ P(F)
Prop 4.3:  P(E ∪ F) = P(E) + P(F) − P(EF)
Also:      P(E<sup>c</sup>F) = P(F) − P(EF)    and    P(EF<sup>c</sup>) = P(E) − P(EF)</div>
<ul>
  <li><b>4.1:</b> E and E<sup>c</sup> are mutually exclusive and E ∪ E<sup>c</sup> = S, so 1 = P(S) = P(E) + P(E<sup>c</sup>). Example: if heads has probability 3/8, tails has probability 5/8.</li>
  <li><b>4.2:</b> If E ⊂ F, then F = E ∪ E<sup>c</sup>F (disjoint) ⇒ P(F) = P(E) + P(E<sup>c</sup>F) ≥ P(E). Example: P(die shows 1) ≤ P(die shows an odd number).</li>
  <li><b>4.3:</b> E ∪ F = E ∪ E<sup>c</sup>F (disjoint) and F = EF ∪ E<sup>c</sup>F; thus P(E ∪ F) = P(E) + P(E<sup>c</sup>F) and P(E<sup>c</sup>F) = P(F) − P(EF). Venn diagram (Figure 2.5): I = EF<sup>c</sup>, II = EF, III = E<sup>c</sup>F; P(E ∪ F) = P(I) + P(II) + P(III) = P(E) + P(F) − P(II). We subtract P(EF) to avoid double counting.</li>
</ul>

<h3>Worked examples</h3>
<ul>
  <li><b>Books (p.71–72):</b> J. takes two books on vacation: P(B<sub>1</sub>) = .5, P(B<sub>2</sub>) = .4, P(B<sub>1</sub>B<sub>2</sub>) = .3. Then P(B<sub>1</sub> ∪ B<sub>2</sub>) = .5 + .4 − .3 = .6; probability of liking neither is P(B<sub>1</sub><sup>c</sup>B<sub>2</sub><sup>c</sup>) = P((B<sub>1</sub> ∪ B<sub>2</sub>)<sup>c</sup>) = 1 − .6 = <b>.4</b>.<br>Probability of liking exactly one book (not in the lecture notes): P(B<sub>1</sub>) + P(B<sub>2</sub>) − 2P(B<sub>1</sub>B<sub>2</sub>) = .9 − .6 = .3.</li>
  <li><b>Die: even or prime (p.73):</b> even = {2,4,6}, prime = {2,3,5}, intersection = {2}. P = 3/6 + 3/6 − 1/6 = <b>5/6</b> (union is {2,3,4,5,6}).</li>
</ul>

<h3>Three events and general inclusion–exclusion (Proposition 4.4)</h3>
<div class="model">P(A ∪ B ∪ C) = P(A) + P(B) + P(C)
              − P(AB) − P(AC) − P(BC)
              + P(ABC)

P(E<sub>1</sub> ∪ … ∪ E<sub>n</sub>) = Σ P(E<sub>i</sub>) − Σ<sub>i<sub>1</sub>&lt;i<sub>2</sub></sub> P(E<sub>i<sub>1</sub></sub>E<sub>i<sub>2</sub></sub>) + …
   + (−1)<sup>r+1</sup> Σ<sub>i<sub>1</sub>&lt;…&lt;i<sub>r</sub></sub> P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>r</sub></sub>) + … + (−1)<sup>n+1</sup> P(E<sub>1</sub> … E<sub>n</sub>)</div>
<p>The sum of r-fold intersections runs over all <b>C(n, r)</b> subsets of {1, …, n}; the sign is (−1)<sup>r+1</sup> (odd r: +, even r: −). In the three-event diagram (p.75), Venn regions of A, B, C are numbered 1–7. Numerical check (not in the lecture notes): P(A) = .5, P(B) = .4, P(C) = .3, P(AB) = .2, P(AC) = .15, P(BC) = .1, P(ABC) = .05 ⇒ P(A ∪ B ∪ C) = 1.2 − .45 + .05 = <b>.80</b> (regions: ABC only .05, AB only .15, AC only .10, BC only .05, A only .20, B only .15, C only .10; sum .80).</p>

<h3>Union bound (fish example, p.76) and Bonferroni (Week 3 p.29–30)</h3>
<ul>
  <li><b>Fish:</b> the probability that a fish weighs over 10 pounds is 0.01. For 10 fish to weigh over 100 pounds in total, at least one must weigh over 10 pounds: {total &gt; 100} ⊂ ∪<sub>i=1</sub><sup>10</sup> {W<sub>i</sub> &gt; 10}. By Prop 4.2 and 4.4, P(∪A<sub>i</sub>) ≤ Σ P(A<sub>i</sub>) (Boole's inequality / union bound) ⇒ P(total &gt; 100) ≤ 10 · 0.01 = <b>0.1</b>.</li>
  <li><b>Bonferroni (Theoretical Ex. 1):</b> P(EF) = P(E) + P(F) − P(E ∪ F) ≥ P(E) + P(F) − 1 (since P(E ∪ F) ≤ 1). For P(E) = .9, P(F) = .8 ⇒ P(EF) ≥ .9 + .8 − 1 = <b>.7</b>.</li>
  <li><b>Theoretical Ex. 2:</b> P(EF<sup>c</sup>) = P(E) − P(EF), because E = EF ∪ EF<sup>c</sup> is a disjoint union.</li>
</ul>
<p class="note">Proofs of Bonferroni and P(EF<sup>c</sup>) are given only as questions in the notes; the short proofs above are the author's derivations (not in the lecture notes). Boole's inequality in the fish example does not require the events to be mutually exclusive.</p>

<div class="warnbox"><b>Exam traps:</b>
<ul>
  <li>P(E ∪ F) = P(E) + P(F) holds <b>only</b> when EF = ∅; in general −P(EF) is required. (Even ∪ prime: 1/2 + 1/2 = 1 is wrong; correct is 5/6.)</li>
  <li>"Liking neither" = (B<sub>1</sub> ∪ B<sub>2</sub>)<sup>c</sup>; 1 − P(B<sub>1</sub> ∪ B<sub>2</sub>) = 1 − .6 = .4, not a shortcut like 1 − P(B<sub>1</sub>) − P(B<sub>2</sub>).</li>
  <li>The converse of Prop 4.2 is false: P(E) ≤ P(F) does not imply E ⊂ F.</li>
  <li>The union bound is an inequality: saying "= 0.1" for the fish example is wrong; it must be "≤ 0.1".</li>
  <li>In general inclusion–exclusion, signs alternate (+, −, +, …) and the r-th sum has C(n, r) terms.</li>
</ul></div>
`;

  PT.content.concepts['2.2'] = [
    {
      q: `If the probability of heads on a coin is 3/8 (Prop 4.1), what is the probability of tails?`,
      options: [`3/8`, `5/8`, `1/8`, `8/5`],
      answer: 1,
      explain: `P(E<sup>c</sup>) = 1 − P(E) = 1 − 3/8 = 5/8. (Week 2 p.65)`,
    },
    {
      q: `Which is the correct statement of <b>Proposition 4.2</b>?`,
      options: [
        `If P(E) ≤ P(F), then E ⊂ F`,
        `If E ⊂ F, then P(E) ≥ P(F)`,
        `If E ⊂ F, then P(E) ≤ P(F)`,
        `If E ⊂ F, then P(E) = P(F) − 1`,
      ],
      answer: 2,
      explain: `Since F = E ∪ E<sup>c</sup>F is disjoint, P(F) = P(E) + P(E<sup>c</sup>F) ≥ P(E). The converse is false: two disjoint events can satisfy P(E) ≤ P(F) without E ⊂ F. (Week 2 p.66–67)`,
    },
    {
      q: `In the proof of Prop 4.3, how is E ∪ F written as a <b>disjoint</b> union?`,
      options: [
        `E ∪ F = E ∪ F (already disjoint)`,
        `E ∪ F = EF ∪ E<sup>c</sup>F<sup>c</sup>`,
        `E ∪ F = E ∪ E<sup>c</sup>F`,
        `E ∪ F = E<sup>c</sup> ∪ F<sup>c</sup>`,
      ],
      answer: 2,
      explain: `Week 2 p.69: E ∪ F = E ∪ E<sup>c</sup>F; the two pieces are disjoint, so Axiom 3 gives P(E) + P(E<sup>c</sup>F), and P(E<sup>c</sup>F) = P(F) − P(EF).`,
    },
    {
      q: `The probabilities that J. likes two books are .5 and .4, and the probability she likes both is .3. What is the probability she likes <b>neither</b>?`,
      options: [`.6`, `.4`, `.1`, `.3`],
      answer: 1,
      explain: `P(B<sub>1</sub> ∪ B<sub>2</sub>) = .5 + .4 − .3 = .6; its complement is 1 − .6 = .4. The answer .6 is the probability of liking at least one book (forgetting to take the complement). (Week 2 p.72)`,
    },
    {
      q: `In the same book example, what is the probability that J. likes <b>exactly one</b> book? (not in the lecture notes)`,
      options: [`.9`, `.6`, `.2`, `.3`],
      answer: 3,
      explain: `Exactly one book = (B<sub>1</sub> ∪ B<sub>2</sub>) − B<sub>1</sub>B<sub>2</sub> ⇒ .6 − .3 = .3 (= .5 + .4 − 2·.3). .9 double-counts liking both.`,
    },
    {
      q: `A fair die is rolled. What is the probability of rolling an "even <b>or</b> prime" number?`,
      options: [`1`, `2/3`, `5/6`, `1/2`],
      answer: 2,
      explain: `Even = {2,4,6}, prime = {2,3,5}, intersection = {2}: 3/6 + 3/6 − 1/6 = 5/6. 1/2 + 1/2 = 1 double-counts 2. (Week 2 p.73)`,
    },
    {
      q: `If P(A) = .5, P(B) = .4, P(C) = .3, P(AB) = .2, P(AC) = .15, P(BC) = .1, and P(ABC) = .05, what is P(A ∪ B ∪ C)? (not in the lecture notes)`,
      options: [`.75`, `.70`, `.85`, `.80`],
      answer: 3,
      explain: `Three-event inclusion–exclusion: 1.2 − .45 + .05 = .80. Forgetting to add the triple intersection gives .75; subtracting it gives .70. (Week 2 p.75)`,
    },
    {
      q: `In the general inclusion–exclusion identity for n = 5 events, how many terms are in the sum of <b>r = 3</b>-fold intersections, and what is its sign?`,
      options: [
        `C(5, 3) = 10 terms, sign (−1)<sup>3+1</sup> = +`,
        `3 terms, sign −`,
        `5 terms, sign +`,
        `C(5, 3) = 10 terms, sign −`,
      ],
      answer: 0,
      explain: `The sum runs over all C(5,3) = 10 subsets of {1,…,5}; the sign is (−1)<sup>r+1</sup> = (−1)<sup>4</sup> = + (Prop 4.4, Week 2 p.74).`,
    },
    {
      q: `Fish example: each fish has probability 0.01 of weighing over 10 pounds, and 10 fish are caught. How is it shown that P(total weight &gt; 100 pounds) ≤ 0.1?`,
      options: [
        `If total &gt; 100, at least one fish must exceed 10 pounds; the event is a subset of ∪{W<sub>i</sub> &gt; 10}, and P(∪A<sub>i</sub>) ≤ ΣP(A<sub>i</sub>) = 10 · 0.01`,
        `Because each of the 10 fish weighs exactly 10 pounds, giving a total of 100`,
        `Because the events A<sub>i</sub> are disjoint, so P(∪A<sub>i</sub>) = 10 · 0.01 holds with equality`,
        `Because probabilities sum to 1, forcing 0.01 · 10 = 0.1`,
      ],
      answer: 0,
      explain: `Week 2 p.76 + Prop 4.2/4.4: a subset has smaller probability, and the probability of a union never exceeds the sum (union / Boole bound). The A<sub>i</sub> need not be disjoint, and the result is an inequality.`,
    },
    {
      q: `If P(E) = .9 and P(F) = .8, which lower bound on P(EF) is <b>always</b> guaranteed (Bonferroni, Week 3 p.29)?`,
      options: [`P(EF) ≥ .8`, `P(EF) ≥ .7`, `P(EF) ≥ .9`, `P(EF) ≥ .1`],
      answer: 1,
      explain: `P(EF) ≥ P(E) + P(F) − 1 = .9 + .8 − 1 = .7. A lower bound of .8 or .9 is not guaranteed; for example, a model with P(EF) = .7 exists.`,
    },
    {
      q: `Bonferroni's inequality P(EF) ≥ P(E) + P(F) − 1 follows immediately from which two facts?`,
      options: [
        `Prop 4.1 and Axiom 1`,
        `Prop 4.3 (P(EF) = P(E) + P(F) − P(E ∪ F)) and P(E ∪ F) ≤ 1`,
        `Prop 4.2 and P(S) = 0`,
        `Axiom 3 alone`,
      ],
      answer: 1,
      explain: `From Prop 4.3, P(EF) = P(E) + P(F) − P(E ∪ F); since P(E ∪ F) ≤ 1, the subtracted term is at most 1.`,
    },
    {
      q: `If P(E) = .6 and P(EF) = .2, what is P(EF<sup>c</sup>)? (Week 3 p.30)`,
      options: [`.8`, `.4`, `.12`, `.6`],
      answer: 1,
      explain: `P(EF<sup>c</sup>) = P(E) − P(EF) = .6 − .2 = .4, because E = EF ∪ EF<sup>c</sup> is a disjoint union.`,
    },
    {
      q: `Which statements hold for <b>every pair of events E, F</b>? (More than one may be correct.)`,
      options: [
        `P(E<sup>c</sup>F) = P(F) − P(EF)`,
        `P(E ∪ F) ≤ P(E) + P(F)`,
        `P(E ∪ F) = P(E) + P(F)`,
        `P(EF) ≤ min( P(E), P(F) )`,
      ],
      answer: [0, 1, 3],
      explain: `The first appears in the proof of Prop 4.3; the second comes from P(EF) ≥ 0; the fourth comes from Prop 4.2 applied to EF ⊂ E and EF ⊂ F. The third holds only when EF = ∅.`,
    },
    {
      q: `If E and F are <b>mutually exclusive</b> (EF = ∅), P(E) = .3, and P(F) = .5, what is P(E ∪ F)?`,
      options: [`.8`, `.15`, `.2`, `.5`],
      answer: 0,
      explain: `Since P(EF) = P(∅) = 0, Prop 4.3 gives P(E ∪ F) = .3 + .5 = .8. For non-disjoint events, simple addition cannot be relied on.`,
    },
    {
      q: `If P(E) = .6, P(F) = .5, and P(E ∪ F) = .8, what is P(EF)?`,
      options: [`1.1`, `.1`, `0`, `.3`],
      answer: 3,
      explain: `Prop 4.3: .8 = .6 + .5 − P(EF) ⇒ P(EF) = 1.1 − .8 = .3. 1.1 is just P(E) + P(F).`,
    },
    {
      q: `In the Venn diagram from the notes (Figure 2.5) with regions I, II, III, which region is E<sup>c</sup>F and how is P(E ∪ F) written?`,
      options: [
        `Region I; P(E ∪ F) = P(I) + P(II)`,
        `Region II; P(E ∪ F) = P(II)`,
        `Region III; P(E ∪ F) = P(I) + P(II) + P(III) = P(E) + P(F) − P(II)`,
        `Region III; P(E ∪ F) = P(E) + P(F)`,
      ],
      answer: 2,
      explain: `I = EF<sup>c</sup>, II = EF, III = E<sup>c</sup>F (Week 2 p.70). Since P(E) = P(I) + P(II) and P(F) = P(II) + P(III), P(E ∪ F) = P(E) + P(F) − P(II).`,
    },
  ];

  /* ===================================================================================================== 2.3 */
  PT.content.summaries['2.3'] = `
<h2>2.3 Sample Spaces Having Equally Likely Outcomes</h2>
<p class="note">Lecture notes: Week 2 p.77–97; Week 3 p.1–15 (Week 3 p.1–15 repeats the examples from Week 2 p.84–97)</p>

<h3>Basic formula</h3>
<p>If S is finite and every outcome is <b>equally likely</b>, then P({s}) = 1/|S| and for every event E:</p>
<div class="model">P(E) = |E| / |S|        (only when all outcomes are equally likely)</div>
<p>When selecting k items "at random" from a set of n items, two models are valid (p.81): the outcome can be an <b>ordered selection</b> (each pick equally likely among the remaining items) or an <b>unordered subset</b> (all C(n, k) subsets equally likely). What matters is <b>using the same model in both numerator and denominator</b>.</p>

<h3>Worked examples in the notes</h3>
<ul>
  <li><b>Sum of two dice is 7 (p.79):</b> 36 equally likely outcomes; (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) are favorable. P = 6/36 = <b>1/6</b>.</li>
  <li><b>6 white, 5 black balls, 3 drawn; 1 white + 2 black (p.82–83):</b><br>
    <i>Ordered:</i> |S| = 11·10·9 = 990. White-black-black: 6·5·4 = 120; black-white-black: 5·6·4 = 120; black-black-white: 5·4·6 = 120. P = 360/990 = <b>4/11</b>.<br>
    <i>Unordered:</i> C(6,1)·C(5,2) / C(11,3) = 60/165 = <b>4/11</b>. Both models yield the same answer; mixing models like 60/990 or 360/165 is wrong.</li>
  <li><b>10 married couples, 5 people chosen, no married couple: P(N) (p.85–86):</b><br>
    <i>Ordered:</i> P(N) = (20·18·16·14·12) / (20·19·18·17·16) = <b>168/323 ≈ 0.5201</b>.<br>
    <i>Unordered:</i> P(N) = C(10,5)·2<sup>5</sup> / C(20,5) = 252·32/15,504 = 8,064/15,504 = 168/323 (choose 5 couples, 1 spouse from each).</li>
  <li><b>Committee: 6 men, 9 women, 5-person committee, 3M + 2W (p.88):</b> C(6,3)·C(9,2) / C(15,5) = 20·36/3,003 = <b>240/1001 ≈ 0.2398</b>.</li>
  <li><b>Special ball (p.90):</b> an urn of n balls has one special ball; k balls are drawn. P(special ball is selected) = C(1,1)·C(n−1,k−1) / C(n,k) = <b>k/n</b>. Second method: let A<sub>i</sub> = "special ball on draw i"; P(A<sub>i</sub>) = 1/n and the A<sub>i</sub> are disjoint: P(∪A<sub>i</sub>) = Σ<sub>i=1</sub><sup>k</sup> 1/n = k/n.</li>
  <li><b>n red, m blue balls in a row (p.91):</b> probability of a specific color sequence is <b>1 / C(n+m, n)</b> (no solution page in the notes; standard result): all C(n+m, n) color sequences are equally likely. E.g., n = 3, m = 2: 1/10.</li>
  <li><b>Birthday problem (p.93):</b> n people, 365<sup>n</sup> equally likely outcomes (ignoring Feb 29). P(no two share a birthday) = (365)(364)…(365 − n + 1) / 365<sup>n</sup>. Numerical values (not in the lecture notes, via node): n = 22 → P(match) ≈ 0.4757; <b>n = 23 → ≈ 0.5073</b>; n = 30 → ≈ 0.7063; n = 50 → ≈ 0.9704.</li>
</ul>

<h3>Matching (hat) problem (p.94–97)</h3>
<p>N people mix their hats and each randomly picks one; E<sub>i</sub> = "the i-th person picks their own hat." An outcome is an N-tuple, |S| = N!. The number of outcomes in which n specific people (i<sub>1</sub>, …, i<sub>n</sub>) select their own hats is (N − n)!:</p>
<div class="model">P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>n</sub></sub>) = (N − n)! / N!
Σ<sub>i<sub>1</sub>&lt;…&lt;i<sub>n</sub></sub> P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>n</sub></sub>) = C(N, n) · (N − n)!/N! = 1/n!
P(∪E<sub>i</sub>) = 1 − 1/2! + 1/3! − … + (−1)<sup>N+1</sup>/N!
P(no matches) = 1 − 1 + 1/2! − 1/3! + … + (−1)<sup>N</sup>/N! = Σ<sub>i=0</sub><sup>N</sup> (−1)<sup>i</sup>/i!</div>
<p>Values (via node): N = 3 → 1/3; N = 4 → 3/8; N = 5 → 11/30 ≈ 0.3667 (brute force: 44 derangements / 120); N = 10 → ≈ 0.367879; in the limit e<sup>−1</sup> ≈ 0.367879. For N = 3, P(at least one match) = 2/3. (Limiting values are not written in the notes; computed from the series.)</p>

<div class="warnbox"><b>Exam traps:</b>
<ul>
  <li>P(E) = |E|/|S| holds only when all outcomes are <b>equally likely</b>. For the sum of two dice, the eleven values {2, …, 12} are not equally likely; the 36 ordered pairs are.</li>
  <li><b>Do not mix</b> ordered and unordered models: taking an unordered numerator (60) and ordered denominator (990) gives a wrong answer like 2/33.</li>
  <li>Do not confuse sampling "with replacement" and "without replacement": in the committee example, (6/15)<sup>3</sup>(9/15)<sup>2</sup>·C(5,3) = 0.2304, whereas the true value is 240/1001 ≈ 0.2398.</li>
  <li>In the married couples problem, taking 1 − 8,064/15,504 gives "at least one married couple" (155/323), not P(N).</li>
  <li>Matching problem: Σ P(E<sub>i</sub>) = N · (1/N) = 1 does not mean P(∪E<sub>i</sub>) = 1; the events are not disjoint, so inclusion–exclusion corrections are needed.</li>
  <li>Birthday problem: at n = 23 the match probability is ≈ 0.5073; a linear guess like "23/365" is wrong.</li>
</ul></div>
`;

  PT.content.concepts['2.3'] = [
    {
      q: `When can the formula P(E) = |E| / |S| be used?`,
      options: [
        `In every finite sample space`,
        `Only when all outcomes in the sample space are equally likely`,
        `Only when E consists of a single outcome`,
        `Only when S is countably infinite`,
      ],
      answer: 1,
      explain: `The formula relies on the equally-likely assumption: each outcome has probability 1/|S| (Week 2 p.77). For two dice, the sums {2,…,12} are not equally likely, so we cannot divide by 11.`,
    },
    {
      q: `Two fair dice are rolled. What is the probability that the sum of the top faces is <b>7</b>?`,
      options: [`1/11`, `1/6`, `7/36`, `1/12`],
      answer: 1,
      explain: `Out of 36 equally likely ordered pairs, (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) are favorable: 6/36 = 1/6. 1/11 comes from assuming the eleven possible sums are equally likely. (Week 2 p.79)`,
    },
    {
      q: `From 6 white and 5 black balls, 3 are drawn at random. In the <b>ordered</b> model, how many outcomes correspond to "1 white, 2 black" (|S| = 11·10·9 = 990)?`,
      options: [`120`, `3 · 120 = 360`, `990`, `60`],
      answer: 1,
      explain: `The white ball can occupy any of 3 positions; for each position there are 6·5·4 = 120 ordered outcomes. 3·120 = 360, giving P = 360/990 = 4/11. (Week 2 p.82)`,
    },
    {
      q: `In the same problem, which numerator/denominator pairs form a <b>consistent</b> solution yielding 4/11? (More than one may be correct.)`,
      options: [
        `C(6,1)·C(5,2) / C(11,3) = 60/165`,
        `3·(6·5·4) / (11·10·9) = 360/990`,
        `C(6,1)·C(5,2) / (11·10·9) = 60/990`,
        `3·(6·5·4) / C(11,3) = 360/165`,
      ],
      answer: [0, 1],
      explain: `In the unordered model both numerator and denominator count subsets (60/165); in the ordered model both count ordered selections (360/990); both equal 4/11. Mixed ratios give 60/990 = 2/33 and 360/165 = 24/11 > 1. (Week 2 p.82–83)`,
    },
    {
      q: `From 10 married couples (20 people), 5 people are chosen at random. What is the probability P(N) that no married couple is included?`,
      options: [`155/323 ≈ 0.4799`, `168/323 ≈ 0.5201`, `252/15504 ≈ 0.0163`, `1/2`],
      answer: 1,
      explain: `C(10,5)·2<sup>5</sup> / C(20,5) = 252·32/15,504 = 8,064/15,504 = 168/323. 155/323 is "at least one married couple" (complement); 252/15,504 forgets the 2<sup>5</sup> ways to pick a spouse from each chosen couple. (Week 2 p.86)`,
    },
    {
      q: `In the <b>ordered</b> solution to the same problem, why is the numerator 20·18·16·14·12?`,
      options: [
        `The first person can be any of the 20, and each subsequent choice has 18, 16, 14, 12 options because previously chosen people and their spouses are excluded`,
        `Because order does not matter, we take 20·18·16·14·12 / 5!`,
        `Every remaining person is eligible at every step`,
        `Because each of the 5 couples has 2 options`,
      ],
      answer: 0,
      explain: `At each step, both the people already chosen and their spouses are eliminated: 20, 18, 16, 14, 12. Denominator is 20·19·18·17·16; ratio is 168/323 (Week 2 p.85).`,
    },
    {
      q: `A 5-person committee is chosen at random from 6 men and 9 women. What is the probability the committee has 3 men and 2 women?`,
      options: [`240/1001`, `(6/15)<sup>3</sup>(9/15)<sup>2</sup>·10 = 0.2304`, `1/5`, `3/5`],
      answer: 0,
      explain: `C(6,3)·C(9,2) / C(15,5) = 20·36/3,003 = 240/1001 ≈ 0.2398. 0.2304 is the result with replacement; committee members are not put back. (Week 2 p.88)`,
    },
    {
      q: `An urn has n balls, one of which is special; k balls are drawn. What is the probability the special ball is drawn (and what is it for n = 10, k = 4)?`,
      options: [`1/10`, `4/9`, `2/5`, `1/4`],
      answer: 2,
      explain: `C(1,1)·C(n−1,k−1)/C(n,k) = k/n = 4/10 = 2/5. Second method: P(A<sub>i</sub>) = 1/n and the A<sub>i</sub> are disjoint, so their sum is k/n. (Week 2 p.90)`,
    },
    {
      q: `3 red and 2 blue balls are arranged randomly in a line. What is the probability of a <b>specific color sequence</b> (e.g., RRRBB)? (no solution page in the notes)`,
      options: [`1/32`, `1/120`, `1/10`, `1/5`],
      answer: 2,
      explain: `There are C(n+m, n) = C(5,3) = 10 equally likely color sequences, so 1/10. Using distinct balls: n!m!/(n+m)! = 3!2!/5! = 1/10. 1/32 = 2<sup>−5</sup> is wrong.`,
    },
    {
      q: `There are 23 people in a room. Approximately what is the probability that at least two share a birthday (365 equally likely days; computed with node)?`,
      options: [`0.0630 (= 23/365)`, `0.5073`, `0.4927`, `0.2500`],
      answer: 1,
      explain: `P(no match) = 365·364·…·343/365<sup>23</sup> ≈ 0.4927; its complement is ≈ 0.5073. 0.4927 is the probability of no match, and 23/365 is a flawed linear guess. (Week 2 p.93)`,
    },
    {
      q: `In the birthday problem with n people, what is the size of the sample space (365 days; outcome is an ordered vector of the n birthdays)?`,
      options: [`C(365, n)`, `365 · n`, `365!/(365 − n)!`, `365<sup>n</sup>`],
      answer: 3,
      explain: `Each person can be born on any of 365 days and the outcome is an n-tuple, so |S| = 365<sup>n</sup>. The numerator (all distinct) is 365·364·…·(365 − n + 1) = 365!/(365 − n)! (Week 2 p.93).`,
    },
    {
      q: `In the matching (hat) problem (N people), the probability that n specific people all select their own hats is P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>n</sub></sub>) = (N − n)!/N!, and there are C(N, n) such terms. What is their sum?`,
      options: [`1/N!`, `n!`, `(N − n)!/N!`, `1/n!`],
      answer: 3,
      explain: `C(N, n)·(N − n)!/N! = N!/(n!(N − n)!) · (N − n)!/N! = 1/n!. This is the r = n term in Prop 4.4. (Week 2 p.97)`,
    },
    {
      q: `In the matching problem with N = 4 people, what is the probability that <b>nobody selects their own hat</b>?`,
      options: [`11/30`, `1/3`, `3/8`, `1/4`],
      answer: 2,
      explain: `Σ<sub>i=0</sub><sup>4</sup> (−1)<sup>i</sup>/i! = 1 − 1 + 1/2 − 1/6 + 1/24 = 9/24 = 3/8. 1/3 is for N = 3, and 11/30 is for N = 5. (Week 2 p.97)`,
    },
    {
      q: `What is true about the "no matches" probability in the matching problem as N grows?`,
      options: [
        `It approaches 1`,
        `It approaches 0`,
        `It stays near e<sup>−1</sup> ≈ 0.3679, almost independent of N`,
        `It is roughly 1/N`,
      ],
      answer: 2,
      explain: `The series Σ(−1)<sup>i</sup>/i! converges to e<sup>−1</sup>; at N = 5 it is 0.3667, and at N = 10 it is 0.367879 (our own computation; limiting value is not written in the notes).`,
    },
    {
      q: `In the N = 3 matching problem, Σ P(E<sub>i</sub>) = 3·(1/3) = 1. What is P(at least one person selects their own hat)?`,
      options: [`1`, `1/3`, `2/3`, `1/2`],
      answer: 2,
      explain: `The E<sub>i</sub> are not mutually exclusive, so Σ P(E<sub>i</sub>) is not the probability of the union. Inclusion–exclusion gives 1 − 1/2! + 1/3! = 2/3; the no-match probability is 1/3 (2 of 6 permutations). (Week 2 p.97)`,
    },
  ];

  /* ===================================================================================================== 2.4 */
  PT.content.summaries['2.4'] = `
<h2>2.4 Probability Exercises (Ross-type Problems)</h2>
<p class="note">Lecture notes: Week 2 p.98–109; Week 3 p.16–28 (Examples 1–13 and Theoretical Exercises)</p>
<p>These pages in the notes contain only <b>problem statements</b>, without solutions. The solutions below are the author's derivations (<b>not in the lecture notes</b>); each has been verified in node using closed-form formulas and, wherever feasible, brute-force enumeration. They use only counting and Prop 4.1–4.4, without assuming independence.</p>

<h3>General solution outline</h3>
<div class="model">1) Define the sample space (ordered or unordered? with or without replacement?)
2) Count |S| and favorable outcomes in the SAME model  →  P = |E| / |S|
3) "At least one" → complement (Prop 4.1);  "or" → Prop 4.3 / 4.4</div>

<h3>Examples 1–4</h3>
<ul>
  <li><b>Ex. 1 (red/green/blue marbles):</b> with replacement: 3·3 = <b>9</b> outcomes {(r,r), (r,g), …, (b,b)}. Without replacement: 3·2 = <b>6</b> outcomes {(r,g), (r,b), (g,r), (g,b), (b,r), (b,g)}.</li>
  <li><b>Ex. 2 (rolling a die until 6 appears):</b> S = {finite sequences ending in 6 with earlier rolls not 6} (optionally also "the infinite sequence with no 6"). E<sub>n</sub> = "n rolls needed" = (x<sub>1</sub>, …, x<sub>n−1</sub>, 6) with x<sub>i</sub> ∈ {1, …, 5}: <b>5<sup>n−1</sup></b> points; out of 6<sup>n</sup> equally likely sequences of length n, P(E<sub>n</sub>) = 5<sup>n−1</sup>/6<sup>n</sup> (e.g., P(E<sub>3</sub>) = 25/216). Σ P(E<sub>n</sub>) = (1/6)/(1 − 5/6) = 1. Thus (∪E<sub>n</sub>)<sup>c</sup> = "6 never appears": ∅ if S contains only finite sequences, or a nonempty event of <b>probability 0</b> if infinite sequences are included.</li>
  <li><b>Ex. 3 (15-member team, blue/white collar × 3 parties):</b> each member has 2·3 = 6 combinations: (a) |S| = 6<sup>15</sup> = <b>470,184,984,576</b>. (b) at least one blue-collar worker = complement (all white-collar: 3<sup>15</sup> = 14,348,907): 6<sup>15</sup> − 3<sup>15</sup> = <b>470,170,635,669</b>. (c) no Independents: each member has 2·2 = 4 options: 4<sup>15</sup> = <b>1,073,741,824</b>.</li>
  <li><b>Ex. 4 (cigarettes 28%, cigars 7%, both 5%):</b> (a) neither = 1 − (.28 + .07 − .05) = 1 − .30 = <b>70%</b>. (b) cigars but not cigarettes = .07 − .05 = <b>2%</b> (P(EF<sup>c</sup>) = P(E) − P(EF)).</li>
</ul>

<h3>Examples 5–8</h3>
<ul>
  <li><b>Ex. 5 (100 students; Spanish 28, French 26, German 16; SF 12, SG 4, FG 6; all three 2):</b> |S ∪ F ∪ G| = 28 + 26 + 16 − 12 − 4 − 6 + 2 = 50. (a) none of the languages: 50/100 = <b>1/2</b>. (b) exactly one language: S only = 28 − 12 − 4 + 2 = 14, F only = 26 − 12 − 6 + 2 = 10, G only = 16 − 4 − 6 + 2 = 8; total 32 ⇒ <b>32/100 = 8/25</b>. (c) if 2 students are chosen, at least one takes a language: 1 − C(50,2)/C(100,2) = 1 − 1,225/4,950 = <b>149/198 ≈ 0.7525</b>.</li>
  <li><b>Ex. 6 (8 rooks on a chessboard):</b> 8 rooks can be placed on 64 squares in C(64,8) = 4,426,165,368 ways; to be non-attacking, each row and column must hold exactly one rook ⇒ 8! = 40,320 placements. P = 8!/C(64,8) = <b>560/61,474,519 ≈ 9.11·10<sup>−6</sup></b> (≈ 1/109,776). With distinguishable rooks, the same result: (64·49·36·25·16·9·4·1)/(64·63·…·57).</li>
  <li><b>Ex. 7 (blackjack):</b> 4 aces · 16 ten-value cards (10, J, Q, K) = 64 favorable 2-card hands; C(52,2) = 1,326. P = 64/1,326 = <b>32/663 ≈ 0.0483</b>.</li>
  <li><b>Ex. 8 (n cards shuffled by coin flips):</b> cards flipped heads stay in place (preserving relative order), while cards flipped tails move in order to the end. The final order matches the start ⇔ all heads come <b>before</b> all tails, i.e. the flip sequence has the form H…H T…T (k H's followed by n − k T's, k = 0, …, n): <b>n + 1</b> sequences. P = <b>(n + 1) / 2<sup>n</sup></b> (n = 4: 5/16; verified by enumeration for n = 1…10).</li>
</ul>

<h3>Examples 9–13</h3>
<ul>
  <li><b>Ex. 9 (chess clubs of 8 and 9 players, 4 chosen from each; Rebecca and Elise):</b> P(Rebecca chosen) = C(7,3)/C(8,4) = 1/2; P(Elise chosen) = C(8,3)/C(9,4) = 4/9; both chosen = C(7,3)C(8,3)/(C(8,4)C(9,4)) = 2/9. When the chosen players are randomly paired (4! equally likely pairings), the chance Rebecca faces Elise is 1/4: (a) they play each other: 2/9 · 1/4 = <b>1/18</b>. (b) both chosen, do not play each other: 2/9 · 3/4 = <b>1/6</b>. (c) Week 2 p.106 asks "Rebecca <i>or</i> Elise is chosen": at least one = 1/2 + 4/9 − 2/9 = <b>13/18</b>; Week 3 p.24 asks "<i>exactly one</i> of them (not both)": 13/18 − 2/9 = <b>1/2</b>. Both answers are included because the two pages ask different questions.</li>
  <li><b>Ex. 10 (b boys, g girls in a random line):</b> the probability that the i-th person in line is a girl is <b>g/(b+g)</b>, the same for every i (by symmetry, every person is equally likely in any position; g·(b+g−1)!/(b+g)!). E.g., b = 5, g = 3, i = 7: 3/8.</li>
  <li><b>Ex. 11 (4 TV repairers, 4 breakdowns):</b> assumption: each breakdown goes to any of the 4 repairers with equal probability; 4<sup>4</sup> = 256 equally likely outcomes. Exactly i repairers called: C(4,i)·(surjective assignments of 4 breakdowns onto i repairers): i = 1: 4/256 = <b>1/64</b>; i = 2: 6·14 = 84 ⇒ <b>21/64</b>; i = 3: 4·36 = 144 ⇒ <b>9/16</b>; i = 4: 4! = 24 ⇒ <b>3/32</b>. Sum 256/256 = 1 ✓.</li>
  <li><b>Ex. 12 (10 pairs of shoes, 8 shoes selected):</b> |S| = C(20,8) = 125,970. (a) no complete pair: choose 8 distinct pairs, 1 shoe from each: C(10,8)·2<sup>8</sup> = 11,520 ⇒ <b>384/4199 ≈ 0.0915</b>. (b) exactly one complete pair: choose the pair (10), then 1 shoe from each of 6 of the remaining 9 pairs (C(9,6)·2<sup>6</sup>): 10·84·64 = 53,760 ⇒ <b>1792/4199 ≈ 0.4268</b> (11,520 and 53,760 verified by enumerating all 8-element subsets).</li>
  <li><b>Ex. 13 (Week 3 p.28: 4 married couples in a row, no husband next to his wife):</b> 8! = 40,320 arrangements. Let E<sub>i</sub> = "couple i sits together": arrangements with k given couples together number (8 − k)!·2<sup>k</sup>: 10,080, 2,880, 960, 384 ⇒ probabilities 1/4, 1/14, 1/42, 1/105. Prop 4.4: P(∪E<sub>i</sub>) = 4·(1/4) − 6·(1/14) + 4·(1/42) − 1/105 = 23/35. Answer: <b>P = 12/35 ≈ 0.3429</b> (13,824 valid arrangements; verified across all 8! permutations). Note: ΣP(E<sub>i</sub>) = 1 does not mean P(∪E<sub>i</sub>) = 1.</li>
</ul>

<h3>Theoretical Exercises (Week 3 p.29–30)</h3>
<p>Bonferroni: P(EF) ≥ P(E) + P(F) − 1 (P(E) = .9, P(F) = .8 ⇒ ≥ .7); P(EF<sup>c</sup>) = P(E) − P(EF). Details are in 2.2.</p>

<div class="warnbox"><b>Exam traps:</b>
<ul>
  <li>Do not mix ordered/unordered models (Ex. 7: counting only "ace first" gives 16/663; both orders count ⇒ 32/663).</li>
  <li>Take the complement instead of directly counting "at least one" (Ex. 3b, Ex. 5c). Counting 15·6<sup>14</sup> overcounts outcomes and exceeds 6<sup>15</sup>.</li>
  <li>In Ex. 12(b), "1 pair + C(18,6) for the other 6 shoes" allows extra pairs among the remaining shoes and yields 1.47 > 1. The other 6 shoes must come from 6 distinct pairs among the remaining 9.</li>
  <li>In Ex. 11, C(4,2)·2<sup>4</sup> (= 96) double-counts outcomes using only 1 repairer; for exactly 2 repairers, use 2<sup>4</sup> − 2 = 14 (surjections).</li>
  <li>Ex. 9(c): "Rebecca <b>or</b> Elise" (at least one, 13/18) and "exactly one" (1/2) are different questions; read the wording carefully.</li>
  <li>In Ex. 2, even though Σ P(E<sub>n</sub>) = 1, the event "6 never appears" need not be the empty set; it simply has probability 0.</li>
</ul></div>
`;

  PT.content.concepts['2.4'] = [
    {
      q: `A box contains 1 red, 1 green, and 1 blue marble; two marbles are drawn in order. What are the sizes of the sample space <b>with replacement</b> and <b>without replacement</b>, respectively?`,
      options: [`6 and 9`, `9 and 9`, `9 and 6`, `3 and 3`],
      answer: 2,
      explain: `With replacement: 3·3 = 9 ordered pairs; without replacement: 3·2 = 6 (the same marble cannot be drawn twice). (Example 1, Week 2 p.98)`,
    },
    {
      q: `A die is rolled until a 6 appears. For E<sub>n</sub> = "n rolls are required" (first n − 1 rolls are not 6, n-th roll is 6), how many outcomes are in E<sub>n</sub> and what is its probability for n = 3?`,
      options: [
        `5<sup>n−1</sup> outcomes; P(E<sub>3</sub>) = 25/216`,
        `6<sup>n</sup> outcomes; P(E<sub>3</sub>) = 1`,
        `1 outcome; P(E<sub>3</sub>) = 1/216`,
        `5<sup>n</sup> outcomes; P(E<sub>3</sub>) = 125/216`,
      ],
      answer: 0,
      explain: `E<sub>n</sub> = (x<sub>1</sub>,…,x<sub>n−1</sub>,6) with x<sub>i</sub> ∈ {1,…,5}: 5<sup>n−1</sup> points; out of 6<sup>n</sup> equally likely n-roll sequences, P(E<sub>n</sub>) = 5<sup>n−1</sup>/6<sup>n</sup>, which is 25/216 for n = 3 (not in the lecture notes; Example 2, Week 2 p.99).`,
    },
    {
      q: `In the same experiment, since Σ<sub>n≥1</sub> P(E<sub>n</sub>) = Σ (1/6)(5/6)<sup>n−1</sup> = 1, what is the probability of (∪E<sub>n</sub>)<sup>c</sup> ("6 never appears")?`,
      options: [`1/6`, `5/6`, `1`, `0`],
      answer: 3,
      explain: `The E<sub>n</sub> are disjoint; since P(∪E<sub>n</sub>) = 1, Prop 4.1 gives P((∪E<sub>n</sub>)<sup>c</sup>) = 0. If infinite sequences are included, the event is nonempty yet has probability 0 (not in the lecture notes; Example 2).`,
    },
    {
      q: `Each of 15 team members is classified by job type (blue/white collar) and party (Republican, Democratic, Independent). How many outcomes are in the event "<b>at least one member is blue-collar</b>"?`,
      options: [
        `6<sup>15</sup> − 3<sup>15</sup> = 470,170,635,669`,
        `15·6<sup>14</sup>`,
        `6<sup>15</sup> − 2<sup>15</sup>`,
        `3<sup>15</sup> = 14,348,907`,
      ],
      answer: 0,
      explain: `|S| = (2·3)<sup>15</sup> = 6<sup>15</sup>; no blue-collar (all white-collar) has 3<sup>15</sup> outcomes, so the complement has 6<sup>15</sup> − 3<sup>15</sup>. 15·6<sup>14</sup> = 1,175,462,461,440 exceeds 6<sup>15</sup> because it overcounts outcomes. (Example 3b)`,
    },
    {
      q: `In the same team, how many outcomes are in the event "no member is an Independent"?`,
      options: [`3<sup>15</sup>`, `4<sup>15</sup> = 1,073,741,824`, `6<sup>15</sup> − 2<sup>15</sup>`, `2<sup>15</sup>·15`],
      answer: 1,
      explain: `Each member has 2 job types × 2 parties (excluding Independent) = 4 choices: 4<sup>15</sup>. (Example 3c, Week 2 p.100)`,
    },
    {
      q: `Among American males, 28% smoke cigarettes, 7% smoke cigars, and 5% smoke both. What percentage smoke <b>neither</b>?`,
      options: [`65`, `72`, `70`, `30`],
      answer: 2,
      explain: `P(cigarette ∪ cigar) = .28 + .07 − .05 = .30, so its complement is 70%. 65% forgets to subtract the overlap (100 − 35). Those smoking cigars but not cigarettes are 2%. (Example 4, Week 2 p.101)`,
    },
    {
      q: `In a school of 100 students, 28 take Spanish, 26 take French, and 16 take German; 12 take SF, 4 take SG, 6 take FG, and 2 take all three. What is the probability a randomly chosen student takes <b>exactly one</b> language?`,
      options: [`50/100`, `32/100`, `70/100`, `44/100`],
      answer: 1,
      explain: `S only = 28 − 12 − 4 + 2 = 14, F only = 26 − 12 − 6 + 2 = 10, G only = 16 − 4 − 6 + 2 = 8; total 32. 50/100 take none; 70 = 28 + 26 + 16 multiple-counts enrollments. (Example 5b, no solution in notes)`,
    },
    {
      q: `From the same school, 2 students are chosen at random. What is the probability at least one is in a language class? (50 students take no language.)`,
      options: [`3/4`, `49/198`, `149/198`, `1/2`],
      answer: 2,
      explain: `1 − C(50,2)/C(100,2) = 1 − 1,225/4,950 = 149/198 ≈ 0.7525. 49/198 is the probability neither takes a language; 3/4 would be for sampling with replacement. (Example 5c, no solution in notes)`,
    },
    {
      q: `8 rooks are placed randomly on a chessboard (64 squares) so none can capture another. Treating the rooks as indistinguishable subsets, what is the number of valid placements and the ratio with C(64,8)?`,
      options: [
        `8<sup>8</sup> placements`,
        `8! = 40,320 placements; P = 8!/C(64,8) ≈ 9.11·10<sup>−6</sup>`,
        `64·49·36·25·16·9·4·1 placements (with denominator C(64,8))`,
        `1 placement`,
      ],
      answer: 1,
      explain: `One rook per row and column ⇒ a permutation assigning columns to rows: 8!. C(64,8) = 4,426,165,368 ⇒ 560/61,474,519. 64·49·…·1 = (8!)<sup>2</sup> is for distinguishable rooks, which requires denominator 64·63·…·57 (Example 6, no solution in notes).`,
    },
    {
      q: `Two cards are drawn from a standard deck. What is the probability of <b>blackjack</b> (an ace and a 10/J/Q/K)?`,
      options: [`16/663`, `32/663`, `64/663`, `1/13`],
      answer: 1,
      explain: `4·16 = 64 favorable 2-card hands; C(52,2) = 1,326; 64/1,326 = 32/663 ≈ 0.0483. 16/663 counts only "ace first" and misses "ten-value card first." (Example 7, Week 2 p.104)`,
    },
    {
      q: `In a card-shuffling scheme for n cards (flip a coin for each card; tails moves the card to the end), what is the probability the order after one round is the <b>same</b> as the start? What is it for n = 4?`,
      options: [
        `1/2<sup>n</sup>; 1/16 for n = 4`,
        `(n + 1)/2<sup>n</sup>; 5/16 for n = 4`,
        `n/2<sup>n</sup>; 1/4 for n = 4`,
        `1/2; 1/2 for n = 4`,
      ],
      answer: 1,
      explain: `Cards flipped heads stay in place in relative order, while tails move to the end in order. The initial order is preserved iff all H's precede all T's (H…HT…T): n + 1 sequences (k = 0, …, n). 1/2<sup>n</sup> counts only "all H." Verified by enumeration for n = 1…10. (Example 8, no solution in notes)`,
    },
    {
      q: `Rebecca (8-person club) and her sister Elise (9-person club) are at different schools; 4 players are chosen from each club and randomly paired. What is the probability <b>both are chosen but do not play each other</b>?`,
      options: [`1/18`, `1/4`, `1/6`, `2/9`],
      answer: 2,
      explain: `P(both chosen) = C(7,3)C(8,3)/(C(8,4)C(9,4)) = 2/9. Once chosen and paired, Rebecca faces Elise with probability 1/4 and someone else with probability 3/4: 2/9·3/4 = 1/6. Part (a) "they play each other" is 2/9·1/4 = 1/18. (Example 9, Week 2 p.106)`,
    },
    {
      q: `In the same problem, which option correctly matches (c) on Week 2 p.106 ("Rebecca <b>or</b> Elise is chosen") and (c) on Week 3 p.24 ("<b>exactly one</b> of them is chosen")? (More than one may be correct.)`,
      options: [
        `"Rebecca or Elise" (at least one) = 1/2 + 4/9 − 2/9 = 13/18`,
        `"Exactly one" = 13/18 − 2/9 = 1/2`,
        `"At least one" = 1/2`,
        `"Exactly one" = 13/18`,
      ],
      answer: [0, 1],
      explain: `Prop 4.3: P(R ∪ E) = P(R) + P(E) − P(RE) = 1/2 + 4/9 − 2/9 = 13/18. For exactly one, subtract the overlap (RE): 13/18 − 2/9 = 1/2. The two pages ask different questions. (Example 9c)`,
    },
    {
      q: `b = 5 boys and g = 3 girls stand in a random line. What is the probability that the 7th person in line is a <b>girl</b>?`,
      options: [`3/7`, `3/5`, `3/8`, `1/8`],
      answer: 2,
      explain: `Every person is equally likely to be in any position: P(i-th person is a girl) = g/(b+g) = 3/8 (same for all i). 3/7 erroneously assumes knowledge of the first six positions. (Example 10, Week 2 p.107)`,
    },
    {
      q: `There are 4 TV repairers and 4 breakdowns (each breakdown goes equally likely to one of the 4 repairers, 4<sup>4</sup> = 256 equally likely outcomes). What is the probability <b>exactly 2 repairers</b> are called?`,
      options: [`3/8`, `21/64`, `9/16`, `1/64`],
      answer: 1,
      explain: `C(4,2) = 6 pairs of repairers; ways to assign 4 breakdowns so both in the pair are called: 2<sup>4</sup> − 2 = 14. 6·14/256 = 84/256 = 21/64. 3/8 = 6·16/256 double-counts single-repairer outcomes. For i = 1..4: 1/64, 21/64, 9/16, 3/32. (Example 11, no solution in notes)`,
    },
    {
      q: `A closet contains 10 pairs of shoes, and 8 shoes are chosen at random. What is the probability of getting <b>no complete pair</b>?`,
      options: [`384/4199 ≈ 0.0915`, `45/125970`, `1792/4199 ≈ 0.4268`, `1/2`],
      answer: 0,
      explain: `Choose 8 distinct pairs (C(10,8) = 45) and 1 shoe from each (2<sup>8</sup>): 11,520/C(20,8) = 11,520/125,970 = 384/4,199. 45/125,970 omits choosing which shoe from each pair; 1,792/4,199 is for exactly one pair. (Example 12a)`,
    },
    {
      q: `In the same shoe problem, what is the probability of getting <b>exactly one complete pair</b>, and what error gives an invalid answer?`,
      options: [
        `1792/4199; 10·C(18,6)/C(20,8) is wrong because it allows additional pairs among the remaining shoes`,
        `1792/4199; 10·C(9,6)/C(20,8) is right`,
        `10·C(18,6)/C(20,8) ≈ 1.47`,
        `384/4199`,
      ],
      answer: 0,
      explain: `Correct count: choose the pair (10), then 1 shoe from each of 6 of the other 9 pairs: C(9,6)·2<sup>6</sup>: 10·84·64 = 53,760; 53,760/125,970 = 1,792/4,199. Using C(18,6) gives ≈ 1.47 > 1, impossible for a probability. (Example 12b)`,
    },
    {
      q: `4 married couples sit randomly in a row of 8 chairs. What is the probability that no husband sits next to his wife? (only the question is in the notes)`,
      options: [
        `12/35 ≈ 0.3429 (inclusion–exclusion: 1 − (1 − 3/7 + 2/21 − 1/105))`,
        `0 (because 4·(1/4) = 1)`,
        `1/2`,
        `23/35`,
      ],
      answer: 0,
      explain: `Probability k given couples sit together: 1/4, 1/14, 1/42, 1/105; Prop 4.4: P(∪E<sub>i</sub>) = 4/4 − 6/14 + 4/42 − 1/105 = 23/35; answer 1 − 23/35 = 12/35 (13,824/40,320, verified by enumeration). 23/35 is the probability at least one couple sits together. (Example 13, Week 3 p.28)`,
    },
  ];

  /* ===================================================================================================== 2.5 */
  PT.content.summaries['2.5'] = `
<h2>2.5 Continuity Property and Subjective Probability</h2>
<p class="note">Lecture notes: Week 2 p.110–114; Week 4 p.1–4 (repeated in Week 3 p.31–34)</p>

<h3>Increasing and decreasing sequences of events</h3>
<p>Let {E<sub>n</sub>, n ≥ 1} be a sequence of events. The sequence is <b>increasing</b> if E<sub>1</sub> ⊂ E<sub>2</sub> ⊂ … ⊂ E<sub>n</sub> ⊂ E<sub>n+1</sub> ⊂ …; it is <b>decreasing</b> if E<sub>1</sub> ⊃ E<sub>2</sub> ⊃ … ⊃ E<sub>n</sub> ⊃ E<sub>n+1</sub> ⊃ … In these two cases, the limit event is defined as:</p>
<div class="model">Increasing:  lim<sub>n→∞</sub> E<sub>n</sub> = ∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>
Decreasing:  lim<sub>n→∞</sub> E<sub>n</sub> = ∩<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>

Proposition 6.1:  If {E<sub>n</sub>, n ≥ 1} is either an increasing or a decreasing sequence of events, then
                  lim<sub>n→∞</sub> P(E<sub>n</sub>) = P( lim<sub>n→∞</sub> E<sub>n</sub> )</div>
<p class="note">These statements appear as images in the notes (p.110–112; the proof of Proposition 6.1 is omitted in the notes); written here in standard notation. This property describes probability as a <b>continuous set function</b>: P commutes with limits of monotone sequences of events.</p>

<h3>Examples (not in the lecture notes; computed with node)</h3>
<ul>
  <li><b>Increasing sequence:</b> roll a die; E<sub>n</sub> = "at least one 6 in the first n rolls." Then E<sub>n</sub> ⊂ E<sub>n+1</sub> and ∪E<sub>n</sub> = "a 6 eventually appears." P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup> (n = 1: 0.1667; n = 5: 0.5981; n = 10: 0.8385; n = 13: 0.9065; n = 20: 0.9739), lim P(E<sub>n</sub>) = 1 = P(∪E<sub>n</sub>). Smallest n with P(E<sub>n</sub>) ≥ 0.9 is n = 13.</li>
  <li><b>Decreasing sequence:</b> F<sub>n</sub> = "no 6 in the first n rolls" = E<sub>n</sub><sup>c</sup>. Then F<sub>n</sub> ⊃ F<sub>n+1</sub>, ∩F<sub>n</sub> = "6 never appears," and P(F<sub>n</sub>) = (5/6)<sup>n</sup> → 0 = P(∩F<sub>n</sub>) (consistent with Example 2 in 2.4).</li>
  <li><b>On the natural numbers:</b> S = {1, 2, 3, …}; A<sub>n</sub> = {1, …, n} is increasing with lim A<sub>n</sub> = S; B<sub>n</sub> = {n, n+1, …} is decreasing with lim B<sub>n</sub> = ∩B<sub>n</sub> = ∅ ⇒ P(B<sub>n</sub>) → P(∅) = 0.</li>
  <li><b>A disjoint sequence is not increasing:</b> the events C<sub>n</sub> = {n} are mutually exclusive (Axiom 3); neither increasing nor decreasing, so Prop 6.1 does not directly apply.</li>
</ul>

<h3>Probability as a measure of belief (Week 2 p.113–114; Week 4 p.3–4)</h3>
<p>We first interpreted probability as "how often an event occurs if the experiment is repeated continually"; yet we also make statements like "it is 90% probable that Shakespeare wrote Hamlet" or "the probability that Oswald acted alone is .8." These measure a person's <b>degree of belief</b>: the <b>personal (subjective) view</b>. A measure of belief must still obey the axioms: if we are 70% sure Shakespeare wrote Julius Caesar and 10% sure Marlowe wrote it, we are 80% sure it was "Shakespeare or Marlowe." Whether probability is interpreted as relative frequency or belief, <b>its mathematical properties are the same</b>.</p>

<div class="warnbox"><b>Exam traps:</b>
<ul>
  <li>Prop 6.1 applies only to <b>increasing or decreasing</b> sequences; for an arbitrary sequence of events, lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>) is generally meaningless.</li>
  <li>The limit is a <b>union</b> (∪) for increasing sequences and an <b>intersection</b> (∩) for decreasing sequences; do not mix them up.</li>
  <li>Do not confuse a mutually exclusive sequence with an increasing sequence: Axiom 3 is for disjoint sequences, Prop 6.1 is for monotone sequences.</li>
  <li>P(lim E<sub>n</sub>) = 0 does not mean the limit event is empty (as in "never rolling a 6" in infinite die rolls); it only has probability 0.</li>
  <li>Subjective probability must still satisfy the axioms; only the interpretation differs, the formulas are identical.</li>
</ul></div>
`;

  PT.content.concepts['2.5'] = [
    {
      q: `For a sequence of events {E<sub>n</sub>, n ≥ 1}, which is the definition of an <b>increasing</b> sequence?`,
      options: [
        `E<sub>1</sub> ⊃ E<sub>2</sub> ⊃ … ⊃ E<sub>n</sub> ⊃ E<sub>n+1</sub> ⊃ …`,
        `E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j)`,
        `P(E<sub>1</sub>) ≤ P(E<sub>2</sub>) ≤ …`,
        `E<sub>1</sub> ⊂ E<sub>2</sub> ⊂ … ⊂ E<sub>n</sub> ⊂ E<sub>n+1</sub> ⊂ …`,
      ],
      answer: 3,
      explain: `Increasing sequence: each event is a subset of the next (Week 2 p.111). The first option is decreasing, the second is mutually exclusive, and increasing probabilities do not mean the events are nested.`,
    },
    {
      q: `How is the limit event lim<sub>n→∞</sub> E<sub>n</sub> defined for a <b>decreasing</b> sequence of events?`,
      options: [
        `∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>`,
        `∩<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>`,
        `E<sub>1</sub>`,
        `∅ (always)`,
      ],
      answer: 1,
      explain: `According to the notes, the limit is the union for an increasing sequence and the intersection for a decreasing sequence (Week 2 p.111). For a decreasing sequence, the union is just E<sub>1</sub>; the intersection may be empty, though not always.`,
    },
    {
      q: `For which sequences of events does Proposition 6.1 state that lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>)?`,
      options: [
        `For every sequence of events`,
        `Only for mutually exclusive sequences`,
        `Only for increasing or decreasing sequences`,
        `Only for sequences whose probabilities converge to 1/2`,
      ],
      answer: 2,
      explain: `Proposition 6.1 (Week 2 p.112): "If {E<sub>n</sub>, n ≥ 1} is either an increasing or a decreasing sequence of events, then lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>)." This is why probability is called a "continuous set function."`,
    },
    {
      q: `A die is rolled repeatedly, and E<sub>n</sub> = "at least one 6 in the first n rolls." What is true about this sequence and what is lim P(E<sub>n</sub>)? (not in the lecture notes)`,
      options: [
        `The sequence is decreasing; lim P(E<sub>n</sub>) = 0`,
        `The sequence is increasing; lim P(E<sub>n</sub>) = 1 − 0 = 1 (P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup>)`,
        `The sequence is mutually exclusive; lim P(E<sub>n</sub>) = 1/6`,
        `The sequence is neither increasing nor decreasing; the limit is undefined`,
      ],
      answer: 1,
      explain: `If a 6 appeared in the first n rolls, it also appeared in the first n + 1 rolls: E<sub>n</sub> ⊂ E<sub>n+1</sub>. P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup> → 1 = P(∪E<sub>n</sub>) = P("a 6 eventually appears").`,
    },
    {
      q: `Let F<sub>n</sub> = "<b>no</b> 6 in the first n rolls" (P(F<sub>n</sub>) = (5/6)<sup>n</sup>). What are lim P(F<sub>n</sub>) and lim F<sub>n</sub>? (not in the lecture notes)`,
      options: [
        `lim P(F<sub>n</sub>) = 0; lim F<sub>n</sub> = ∩F<sub>n</sub> = "6 never appears" with probability 0`,
        `lim P(F<sub>n</sub>) = 1; lim F<sub>n</sub> = S`,
        `lim P(F<sub>n</sub>) = 5/6; lim F<sub>n</sub> = F<sub>1</sub>`,
        `No limit exists because the sequence is increasing`,
      ],
      answer: 0,
      explain: `F<sub>n</sub> ⊃ F<sub>n+1</sub> (decreasing), the limit is the intersection, and by Prop 6.1 P(∩F<sub>n</sub>) = lim (5/6)<sup>n</sup> = 0. Since F<sub>n</sub> = E<sub>n</sub><sup>c</sup>, this agrees with 1 − lim P(E<sub>n</sub>) = 0.`,
    },
    {
      q: `On S = {1, 2, 3, …}, which of the following is an <b>increasing</b> sequence of events?`,
      options: [
        `B<sub>n</sub> = {n, n+1, n+2, …}`,
        `C<sub>n</sub> = {n}`,
        `A<sub>n</sub> = {1, 2, …, n}`,
        `D<sub>n</sub> = {n+1, n+2, …}`,
      ],
      answer: 2,
      explain: `Since A<sub>n</sub> ⊂ A<sub>n+1</sub>, it is increasing with lim A<sub>n</sub> = ∪A<sub>n</sub> = S. B<sub>n</sub> and D<sub>n</sub> are decreasing; C<sub>n</sub> are disjoint events, neither increasing nor decreasing.`,
    },
    {
      q: `For S = {1, 2, 3, …} and B<sub>n</sub> = {n, n+1, n+2, …}, what are lim B<sub>n</sub> and lim P(B<sub>n</sub>)? (not in the lecture notes)`,
      options: [
        `lim B<sub>n</sub> = S; lim P(B<sub>n</sub>) = 1`,
        `lim B<sub>n</sub> = {1}; lim P(B<sub>n</sub>) = P({1})`,
        `lim B<sub>n</sub> = ∅; lim P(B<sub>n</sub>) = P(∅) = 0`,
        `lim B<sub>n</sub> is undefined`,
      ],
      answer: 2,
      explain: `B<sub>n</sub> is decreasing and no k belongs to B<sub>n</sub> for n &gt; k: ∩B<sub>n</sub> = ∅. By Prop 6.1, lim P(B<sub>n</sub>) = P(∅) = 0: if Σ<sub>k</sub> P({k}) = 1, the tail probability goes to 0 as n grows.`,
    },
    {
      q: `If E<sub>n</sub> is an increasing sequence of events with P(E<sub>n</sub>) = n/(n+1), what is P(∪<sub>n=1</sub><sup>∞</sup> E<sub>n</sub>)?`,
      options: [`0`, `1/2`, `1`, `∞`],
      answer: 2,
      explain: `Prop 6.1: P(∪E<sub>n</sub>) = lim P(E<sub>n</sub>) = lim n/(n+1) = 1. Probability cannot exceed 1 (Axiom 1), so ∞ is impossible.`,
    },
    {
      q: `For E<sub>n</sub> = "at least one 6 in the first n die rolls," what is the <b>smallest n</b> satisfying P(E<sub>n</sub>) ≥ 0.9? (P(E<sub>n</sub>) = 1 − (5/6)<sup>n</sup>; computed with node)`,
      options: [`10`, `12`, `13`, `14`],
      answer: 2,
      explain: `n = 12 gives 0.8878; n = 13 gives 0.9065 ≥ 0.9 (not in the lecture notes). Probabilities of an increasing sequence approach 1 without equaling 1 for any finite n.`,
    },
    {
      q: `Which statements accurately describe the <b>subjective</b> view of probability? (More than one may be correct.)`,
      options: [
        `Probability is a measure of an individual's degree of belief in a statement`,
        `Degrees of belief must still satisfy the axioms of probability`,
        `Probability is defined only for experiments repeatable under identical conditions`,
        `Its mathematical properties (such as Prop 4.1–4.4) differ from those in the frequency interpretation`,
      ],
      answer: [0, 1],
      explain: `Week 2 p.113–114: "measure of the degree of one's belief" must satisfy the axioms; Shakespeare 70% + Marlowe 10% = 80%. Mathematical properties are identical under frequency or belief interpretations.`,
    },
    {
      q: `Why is the relative frequency definition unsuitable for the sentence "the probability that Oswald acted alone is .8"?`,
      options: [
        `Because the number .8 is greater than 1`,
        `Because the event is not a repeatable experiment; here probability is a degree of belief (subjective view)`,
        `Because probability can never be applied to historical events`,
        `Because this event might not be measurable (technical remark)`,
      ],
      answer: 1,
      explain: `For a unique historical event, there is no limit of n(E)/n; the notes interpret such probabilities via the "personal or subjective view" (Week 2 p.113).`,
    },
    {
      q: `Why is Proposition 6.1 referred to as "probability as a <b>continuous set function</b>"?`,
      options: [
        `Because probability is defined for continuous random variables`,
        `Because P is a continuous function on every event`,
        `Because P can be interchanged with the limit of an increasing or decreasing sequence of events: lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>), just like a continuous function commutes with limits`,
        `Because probability is defined only on intervals`,
      ],
      answer: 2,
      explain: `Continuity means the function commutes with taking limits; here the function is P and the argument is a sequence of events. It has nothing to do with random variables or intervals (Week 2 p.110–112).`,
    },
  ];

  /* ===================================================================================================== cheatsheet */
  PT.content.cheatsheet += `
    <h2>Chapter 2 · Axioms of Probability</h2>
    <h3>2.1 Axioms</h3>
    <div class="model">Axiom 1:  0 ≤ P(E) ≤ 1
Axiom 2:  P(S) = 1
Axiom 3:  E<sub>i</sub>E<sub>j</sub> = ∅ (i ≠ j) ⇒ P(∪<sub>i=1</sub><sup>∞</sup> E<sub>i</sub>) = Σ<sub>i=1</sub><sup>∞</sup> P(E<sub>i</sub>)
Result:   P(∅) = 0   (using sequence E<sub>1</sub> = S, E<sub>i</sub> = ∅)
Relative frequency: P(E) = lim n(E)/n  (existence of limit is taken as an axiom)</div>
    <p class="note">Subjective view: probability = degree of belief; axioms are the same. Example: .70 + .10 = .80 (Shakespeare/Marlowe).</p>

    <h3>2.2 Basic propositions</h3>
    <table>
      <tr><td><b>Prop 4.1</b></td><td>P(E<sup>c</sup>) = 1 − P(E)</td></tr>
      <tr><td><b>Prop 4.2</b></td><td>E ⊂ F ⇒ P(E) ≤ P(F)</td></tr>
      <tr><td><b>Prop 4.3</b></td><td>P(E ∪ F) = P(E) + P(F) − P(EF)</td></tr>
      <tr><td><b>Difference</b></td><td>P(EF<sup>c</sup>) = P(E) − P(EF);  P(E<sup>c</sup>F) = P(F) − P(EF)</td></tr>
      <tr><td><b>Union bound</b></td><td>P(∪A<sub>i</sub>) ≤ Σ P(A<sub>i</sub>)  (fish example: ≤ 10·0.01 = 0.1)</td></tr>
      <tr><td><b>Bonferroni</b></td><td>P(EF) ≥ P(E) + P(F) − 1  (.9, .8 ⇒ ≥ .7)</td></tr>
    </table>
    <div class="model">3 events: P(A ∪ B ∪ C) = ΣP(A) − ΣP(AB) + P(ABC)
Prop 4.4: P(∪<sub>i=1</sub><sup>n</sup> E<sub>i</sub>) = Σ<sub>r=1</sub><sup>n</sup> (−1)<sup>r+1</sup> Σ<sub>i<sub>1</sub>&lt;…&lt;i<sub>r</sub></sub> P(E<sub>i<sub>1</sub></sub> … E<sub>i<sub>r</sub></sub>)   (C(n, r) terms in r-th sum)
Books: .5 + .4 − .3 = .6 ⇒ liking neither = .4;   even or prime = 5/6</div>

    <h3>2.3 Equally likely outcomes</h3>
    <div class="model">P(E) = |E| / |S|      (equally likely outcomes only)
Two dice sum 7: 6/36 = 1/6
6W+5B balls, 3 drawn, 1W2B: C(6,1)C(5,2)/C(11,3) = 60/165 = 360/990 = 4/11
10 couples, 5 people, no couple: C(10,5)·2<sup>5</sup>/C(20,5) = 168/323 ≈ 0.5201
Committee 6M 9W, 3M2W: C(6,3)C(9,2)/C(15,5) = 240/1001
Special ball (n balls, k drawn): k/n      Color sequence (n red, m blue): 1/C(n+m, n)
Birthday: P(no match) = 365·364·…·(365 − n + 1)/365<sup>n</sup>;  n = 23 ⇒ match ≈ 0.5073
Matching: P(no match) = Σ<sub>i=0</sub><sup>N</sup> (−1)<sup>i</sup>/i!  (N = 3: 1/3, N = 4: 3/8, N = 5: 11/30) → e<sup>−1</sup></div>

    <h3>2.4 Exercise answers (not in the lecture notes; verified with node)</h3>
    <table>
      <tr><td>Ex. 1</td><td>with replacement 9 outcomes; without 6</td></tr>
      <tr><td>Ex. 2</td><td>|E<sub>n</sub>| = 5<sup>n−1</sup>, P(E<sub>n</sub>) = 5<sup>n−1</sup>/6<sup>n</sup>; P((∪E<sub>n</sub>)<sup>c</sup>) = 0</td></tr>
      <tr><td>Ex. 3</td><td>6<sup>15</sup> = 470,184,984,576;  6<sup>15</sup> − 3<sup>15</sup> = 470,170,635,669;  4<sup>15</sup> = 1,073,741,824</td></tr>
      <tr><td>Ex. 4</td><td>70% (neither);  2% (cigars, not cigarettes)</td></tr>
      <tr><td>Ex. 5</td><td>50/100;  32/100;  1 − C(50,2)/C(100,2) = 149/198</td></tr>
      <tr><td>Ex. 6</td><td>8!/C(64,8) = 560/61,474,519 ≈ 9.11·10<sup>−6</sup></td></tr>
      <tr><td>Ex. 7</td><td>4·16/C(52,2) = 32/663 ≈ 0.0483</td></tr>
      <tr><td>Ex. 8</td><td>(n + 1)/2<sup>n</sup></td></tr>
      <tr><td>Ex. 9</td><td>(a) 1/18;  (b) 1/6;  (c) at least one 13/18, exactly one 1/2</td></tr>
      <tr><td>Ex. 10</td><td>g/(b + g)</td></tr>
      <tr><td>Ex. 11</td><td>i = 1, 2, 3, 4: 1/64, 21/64, 9/16, 3/32</td></tr>
      <tr><td>Ex. 12</td><td>(a) 384/4199 ≈ 0.0915;  (b) 1792/4199 ≈ 0.4268</td></tr>
      <tr><td>Ex. 13</td><td>12/35 ≈ 0.3429</td></tr>
    </table>

    <h3>2.5 Continuity and subjective probability</h3>
    <div class="model">Increasing: E<sub>1</sub> ⊂ E<sub>2</sub> ⊂ …   lim E<sub>n</sub> = ∪E<sub>i</sub>
Decreasing: E<sub>1</sub> ⊃ E<sub>2</sub> ⊃ …   lim E<sub>n</sub> = ∩E<sub>i</sub>
Prop 6.1 (for increasing or decreasing sequence): lim P(E<sub>n</sub>) = P(lim E<sub>n</sub>)</div>
    <p class="note">Prop 6.1 is an image in the notes; written here in standard notation.</p>
    <div class="warnbox"><b>Reminder:</b> P(E ∪ F) = P(E) + P(F) only when EF = ∅; use complement for "at least one"; do not mix ordered and unordered models; Σ P(E<sub>i</sub>) is not the probability of the union.</div>
  `;
})();
