/* English translation of ../ch3c.js — keep logic in sync */
/* Chapter 3c · Independent Events — topic 3.8
   Source: Week 5 p.24–56; Week 6 p.1–24 (Week 6 p.25 repeats P(·|F); Week 6 p.26–27 starts Random Variables).
   Most formulas in the notes are images; rewritten in standard (Ross) notation.
   Additions not in the notes are labeled "(not in the lecture notes)". All numbers verified with node. */
(function () {
  const PT = window.PT;

  /* ===================================================================== 3.8 */
  PT.content.summaries['3.8'] = `
<h2>3.8 Independent Events</h2>
<p class="note">Lecture notes: Week 5 p.24–56; Week 6 p.1–24 (Week 6 p.1–24 repeats slides from Week 5 p.28–56; the communication channel example appears only in Week 5 p.36–40. Most formulas are images in the notes, written here in standard Ross notation.)</p>

<p>In general, knowing that F has occurred changes the probability of E: P(E|F) ≠ P(E). In the special case where <b>knowing F does not change the probability of E</b> — i.e., P(E|F) = P(E) — E and F are called <b>independent</b>. Since P(E|F) = P(EF)/P(F), this yields a symmetric definition that also covers P(F) = 0.</p>

<h3>Independence of two events and complements (Week 5 p.24–26)</h3>
<div class="model"><b>Definition — Eq. (4.1):</b>  P(EF) = P(E)P(F)   ⇔   E and F are independent
Otherwise E and F are called <b>dependent</b>.
Symmetry: if E is independent of F, then F is independent of E.

<b>Proposition 4.1 (Week 5 p.26):</b>  If E and F are independent, then so are:
  • E and F<sup>c</sup>       (proof: E = EF ∪ EF<sup>c</sup> disjoint ⇒ P(EF<sup>c</sup>) = P(E) − P(E)P(F) = P(E)P(F<sup>c</sup>))
  • E<sup>c</sup> and F
  • E<sup>c</sup> and F<sup>c</sup></div>

<p><b>Basic examples (Week 5 p.25):</b></p>
<ul>
  <li><b>52 playing cards:</b> E = Ace (P(E) = 4/52 = 1/13), F = Spade (P(F) = 13/52 = 1/4). Intersection is Ace of Spades: P(EF) = 1/52 = (4/52)(13/52) ⇒ <b>independent</b>.</li>
  <li><b>Two coins:</b> 4 equally likely outcomes {(H,H), (H,T), (T,H), (T,T)}. E = first coin is heads ({(H,H),(H,T)}, P(E) = 1/2), F = second coin is tails ({(H,T),(T,T)}, P(F) = 1/2). P(EF) = P({(H,T)}) = 1/4 = (1/2)(1/2) ⇒ <b>independent</b>.</li>
</ul>

<div class="box"><b>Critical distinction · Independent ≠ Mutually exclusive:</b>
Two <b>mutually exclusive</b> events (EF = ∅) with P(E) &gt; 0 and P(F) &gt; 0 can <b>never be independent!</b> Because if they are disjoint, P(EF) = 0, whereas P(E)P(F) &gt; 0. Intuition: knowing F occurred tells you E definitely did not occur (P(E|F) = 0) — so F gives maximal information about E (extreme negative dependence).
<i>(not in the lecture notes)</i> They can be both mutually exclusive and independent only if P(E) = 0 or P(F) = 0 (an event with P = 0 or P = 1 is independent of every event).</div>

<h3>Independence of three and n events — pairwise independence is not enough! (Week 5 p.27–30; Week 6 p.1–3)</h3>
<p>Even if E is independent of F and of G separately, E <b>need not be independent of FG</b> (Week 5 p.27):</p>
<p><b>Classic counterexample (Week 5 p.27, two fair dice):</b> Let E = sum is 7, F = first die is 4, G = second die is 3.</p>
<div class="model">P(E) = 6/36 = 1/6,   P(F) = 6/36 = 1/6,   P(G) = 6/36 = 1/6
Pairwise checks:
  P(EF) = P({(4,3)}) = 1/36 = (1/6)(1/6) = P(E)P(F)   ✓  (E, F independent)
  P(EG) = P({(4,3)}) = 1/36 = (1/6)(1/6) = P(E)P(G)   ✓  (E, G independent)
  P(FG) = P({(4,3)}) = 1/36 = (1/6)(1/6) = P(F)P(G)   ✓  (F, G independent)
Triple check:
  P(EFG) = P({(4,3)}) = 1/36  ≠  (1/6)<sup>3</sup> = 1/216 = P(E)P(F)P(G)   ✗
  (Also P(E | FG) = 1 ≠ 1/6: if die 1 is 4 and die 2 is 3, the sum is certainly 7!)</div>

<p>Thus independence of three (or n) events requires the product rule for <b>every subset</b> (Week 5 p.28–30; Week 6 p.1–3):</p>
<div class="model"><b>Three events (Week 5 p.28):</b> E, F, G are independent  ⇔  <b>all 4 equations</b> hold:
  P(EFG) = P(E)P(F)P(G),   P(EF) = P(E)P(F),   P(EG) = P(E)P(G),   P(FG) = P(F)P(G)

<b>Consequence (Week 5 p.29):</b> If E, F, G are independent, then E is independent of <i>any</i> event formed from F and G.
  E.g., P[E(F ∪ G)] = P(EF ∪ EG) = P(EF) + P(EG) − P(EFG)
                    = P(E)[P(F) + P(G) − P(FG)] = P(E)P(F ∪ G)

<b>n events (Week 5 p.30):</b> E<sub>1</sub>,…,E<sub>n</sub> are independent ⇔ for every subset {E<sub>1'</sub>,…,E<sub>r'</sub>} (2 ≤ r ≤ n),
  P(E<sub>1'</sub>E<sub>2'</sub>⋯E<sub>r'</sub>) = P(E<sub>1'</sub>)P(E<sub>2'</sub>)⋯P(E<sub>r'</sub>)     <i>(2<sup>n</sup> − n − 1 equations in total — not in the lecture notes)</i>
<b>Infinite set of events:</b> independent if every <i>finite</i> subset is independent.</div>

<h3>Independent trials and "at least one" (Week 5 p.31–35; Week 6 p.4–8)</h3>
<p>When an experiment consists of a sequence of subexperiments and the outcome of any collection of subexperiments does not affect the probabilities of the others, the subexperiments are called <b>independent</b>; when each subexperiment has the same set of possible outcomes, they are called <b>trials</b> (Week 5 p.31).</p>
<p><b>Example (Week 5 p.32–35):</b> Infinite sequence of independent trials with success probability p and failure probability 1 − p on each trial (E<sub>i</sub> = failure on trial i):</p>
<div class="model">(a) <b>At least 1 success</b> in the first n trials:  1 − P(E<sub>1</sub>⋯E<sub>n</sub>) = 1 − (1 − p)<sup>n</sup>
(b) <b>Exactly k successes</b> in the first n trials:   C(n, k) p<sup>k</sup> (1 − p)<sup>n−k</sup>
(c) <b>All (infinitely many) trials succeed</b>: P(∩<sub>i=1..∞</sub> E<sub>i</sub><sup>c</sup>) = lim<sub>n→∞</sub> p<sup>n</sup> = { 0 (p &lt; 1);  1 (p = 1) }</div>
<p>Part (c) uses the <b>continuity property of probability</b> from Section 2.5 (limit of a decreasing sequence of events).</p>

<h3>Noisy binary communication channel and conditional independence (Week 5 p.36–40)</h3>
<p>A source (S) sends each symbol as 0 (probability p) or 1 (probability 1 − p); the receiver (R) misreads 0 as 1 with probability ε<sub>0</sub> and 1 as 0 with probability ε<sub>1</sub>. Errors on different bits are <b>independent</b>. Events: S = "1 sent," R = "1 received" (so S<sup>c</sup> = "0 sent," R<sup>c</sup> = "0 received"):</p>
<div class="model">(a) <b>Probability a symbol is received correctly (Week 5 p.36–37):</b>
    P(SR) + P(S<sup>c</sup>R<sup>c</sup>) = P(R|S)P(S) + P(R<sup>c</sup>|S<sup>c</sup>)P(S<sup>c</sup>)
                      = (1 − ε<sub>1</sub>)(1 − p) + (1 − ε<sub>0</sub>)p = 1 − ε<sub>1</sub> + (ε<sub>1</sub> − ε<sub>0</sub>)p

(b) <b>1011 sent ⇒ 1011 received (Week 5 p.38):</b>
    P(1011 received | 1011 sent) = P(R|S)P(R<sup>c</sup>|S<sup>c</sup>)P(R|S)P(R|S) = (1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>)

(c) <b>3-fold repetition + majority decoding (0 → 000; decoded as 0 if at least two 0s received, Week 5 p.39):</b>
    P(E | S<sup>c</sup>) = P(R<sup>c</sup>R<sup>c</sup>R<sup>c</sup> ∪ R<sup>c</sup>R<sup>c</sup>R ∪ R<sup>c</sup>RR<sup>c</sup> ∪ RR<sup>c</sup>R<sup>c</sup> | S<sup>c</sup>)
             = (1 − ε<sub>0</sub>)<sup>3</sup> + 3(1 − ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub> = (1 − ε<sub>0</sub>)<sup>2</sup>[(1 − ε<sub>0</sub>) + 3ε<sub>0</sub>]

(d) <b>Probability 0 was sent given 101 received (Bayes + conditional independence, Week 5 p.40):</b>
    P(S<sup>c</sup> | RR<sup>c</sup>R) = ε<sub>0</sub><sup>2</sup>(1 − ε<sub>0</sub>)p / [ ε<sub>0</sub><sup>2</sup>(1 − ε<sub>0</sub>)p + (1 − ε<sub>1</sub>)<sup>2</sup>ε<sub>1</sub>(1 − p) ]</div>
<p><i>(not in the lecture notes)</i> <b>Conditional independence:</b> E and F are conditionally independent given C if P(EF | C) = P(E | C)P(F | C). In parts (c)–(d) above, given the transmitted bit (under S or S<sup>c</sup>), the three received bits are conditionally independent; unconditionally (without knowing the transmitted bit), they are <b>dependent</b> (because all three are copies of the same bit). Similarly, in In-class 3, given a person's group, accidents in two years are conditionally independent.</p>

<h3>System reliability: parallel and series systems (Week 5 p.41–42; Week 6 p.9–10)</h3>
<p>Component i functions independently with probability p<sub>i</sub> (A<sub>i</sub> = component i functions):</p>
<div class="model"><b>Parallel system (Week 5 p.41–42, Figure 3.2):</b> Current flows from A to B if at least one component functions:
  P{system functions} = 1 − P(∩<sub>i=1..n</sub> A<sub>i</sub><sup>c</sup>) = 1 − Π<sub>i=1..n</sub> (1 − p<sub>i</sub>)

<b>Series system <i>(not in the lecture notes)</i>:</b> Current flows only if <i>all</i> components function:
  P{system functions} = P(∩<sub>i=1..n</sub> A<sub>i</sub>) = Π<sub>i=1..n</sub> p<sub>i</sub>

<b>Mixed series–parallel <i>(not in the lecture notes)</i>:</b> Solve by collapsing sub-blocks into single equivalent components.</div>

<h3>Classic independent trials problems (Week 5 p.43–56; Week 6 p.11–24)</h3>

<p><b>1) Which comes first: 5 before 7 with two dice (Week 5 p.43–45; Week 6 p.11–13).</b> Let E<sub>n</sub> = neither 5 nor 7 occurs on the first n − 1 rolls, and 5 occurs on roll n. P(5) = 4/36, P(7) = 6/36, P(neither 5 nor 7) = 1 − 10/36 = 13/18:</p>
<div class="model">P(∪<sub>n=1..∞</sub> E<sub>n</sub>) = Σ<sub>n=1..∞</sub> (13/18)<sup>n−1</sup> · (4/36) = (1/9) · 1 / (1 − 13/18) = 2/5

<b>General rule (Week 5 p.45):</b> If E and F are <b>mutually exclusive</b>, in independent trials the probability E occurs before F is:
  P(E before F) = P(E) / [P(E) + P(F)]</div>

<p><b>2) Problem of Points (Week 5 p.46–48; Week 6 p.14–16).</b> Each trial succeeds with probability p; A wins if n successes occur before B gets m failures. Getting n successes before m failures ⇔ having <b>at least n successes</b> in the first <b>m + n − 1</b> trials (imagine continuing the remaining trials even if the game ends early; at least n successes means at most m − 1 failures):</p>
<div class="model">P<sub>n,m</sub> = Σ<sub>k=n..m+n−1</sub> C(m + n − 1, k) p<sup>k</sup> (1 − p)<sup>m+n−1−k</sup></div>

<p><b>3) Gambler's Ruin (Week 5 p.49–56; Week 6 p.17–24).</b> A starts with i units, B with N − i units. On each coin flip, A wins 1 unit if heads (probability p) and loses 1 unit if tails (q = 1 − p); play continues until one player is ruined. Let P<sub>i</sub> = probability A wins all the money. Conditioning on the first flip: P<sub>i</sub> = p P<sub>i+1</sub> + q P<sub>i−1</sub> (Eq. 4.2), with boundaries P<sub>0</sub> = 0 and P<sub>N</sub> = 1 ⇒ P<sub>i+1</sub> − P<sub>i</sub> = (q/p)(P<sub>i</sub> − P<sub>i−1</sub>) (Eq. 4.3), telescoping sum (Eq. 4.4):</p>
<div class="model"><b>Eq. (4.5):</b>
  P<sub>i</sub> = [ 1 − (q/p)<sup>i</sup> ] / [ 1 − (q/p)<sup>N</sup> ]    (p ≠ 1/2)
  P<sub>i</sub> = i / N                              (p = 1/2, fair game)

<b>Numerical example (Week 5 p.56; Week 6 p.24):</b> A = 5 units, B = 10 units (N = 15):
  • If p = 1/2: P<sub>5</sub> = 5/15 = 1/3 ≈ 0.333
  • If p = 0.6: q/p = 2/3  ⇒  P<sub>5</sub> = [1 − (2/3)<sup>5</sup>] / [1 − (2/3)<sup>15</sup>] = 59049/67849 ≈ 0.8703 (notes give ≈ .87)</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Independent ≠ Mutually exclusive:</b> Disjoint events (EF = ∅) with positive probabilities are <b>never</b> independent! P(E∪F) = P(E)+P(F) is for disjoint events; for independent events, write P(E∪F) = P(E)+P(F)−P(E)P(F) = 1−(1−P(E))(1−P(F)).</li>
  <li><b>Pairwise ≠ Mutual independence:</b> For three events, checking only P(EF)=P(E)P(F), P(EG)=P(E)P(G), P(FG)=P(F)P(G) is not enough; P(EFG) = P(E)P(F)P(G) is also required (nor is P(EFG)=P(E)P(F)P(G) alone enough!).</li>
  <li><b>Adding probabilities in parallel systems:</b> In a parallel system, P(works) ≠ p<sub>1</sub> + p<sub>2</sub> (that can even exceed 1!). The right formula is 1 − (1−p<sub>1</sub>)(1−p<sub>2</sub>)⋯(1−p<sub>n</sub>).</li>
  <li><b>Mixing up series and parallel:</b> Series = all must work (Π p<sub>i</sub>); Parallel = at least one must work (1 − Π(1 − p<sub>i</sub>)).</li>
  <li><b>Number of trials in Problem of Points:</b> Look at <b>m + n − 1</b> trials, not m + n (no tie is possible in m + n − 1 trials).</li>
  <li><b>Gambler's Ruin ratio:</b> The ratio in the formula is <b>q/p</b>, not p/q! Also N is the <b>total fortune (i + B's money)</b>, not B's money alone; on Week 5 p.56, A=5, B=10 ⇒ N=15. At p = 1/2 the formula is 0/0; use P<sub>i</sub> = i/N.</li>
  <li><b>Channel direction:</b> 0 → S<sup>c</sup> (probability p), 1 → S (probability 1 − p). Receiving 101 when 000 was sent means <b>two errors (ε<sub>0</sub><sup>2</sup>) and one correct bit (1 − ε<sub>0</sub>)</b>.</li>
</ul></div>
`;

  PT.content.concepts['3.8'] = [
    {
      q: 'If two events with P(E) = 0.4 and P(F) = 0.5 are <b>mutually exclusive</b>, what can be said about their independence?',
      options: [
        'They are dependent: since they are mutually exclusive, P(EF) = 0 ≠ P(E)P(F) = 0.20',
        'They are independent: having no outcomes in common means they do not affect each other',
        'They are both mutually exclusive and independent: P(E∪F) = 0.9 &lt; 1',
        'Cannot be decided without knowing P(E|F)',
      ],
      answer: 0,
      explain: 'Mutually exclusive events with positive probabilities can NEVER be independent: EF = ∅ ⇒ P(EF) = 0 ≠ P(E)P(F) = 0.20. If F occurs, E is impossible (P(E|F) = 0 ≠ 0.4).',
    },
    {
      q: 'If E and F are independent events with P(E) = 0.3 and P(F) = 0.4, what are P(E ∪ F) and P(E ∩ F<sup>c</sup>) respectively?',
      options: [
        '0.58 and 0.18',
        '0.70 and 0.18',
        '0.58 and 0.12',
        '0.70 and 0.30',
      ],
      answer: 0,
      explain: 'By independence, P(EF) = (0.3)(0.4) = 0.12 ⇒ P(E∪F) = 0.3 + 0.4 − 0.12 = 0.58. Proposition 4.1 (Week 5 p.26): E and F<sup>c</sup> are also independent ⇒ P(EF<sup>c</sup>) = 0.3 × 0.6 = 0.18. 0.70 is the trap of treating them as disjoint.',
    },
    {
      q: 'Two fair dice are rolled: E = {sum is 7}, F = {1st die is 4}, G = {2nd die is 3} (Week 5 p.27). Which statement is true?',
      options: [
        'E, F, and G are pairwise independent, but not mutually independent (P(EFG) = 1/36 ≠ 1/216)',
        'E, F, and G are mutually independent because every pair is independent',
        'E is independent of neither F nor G because the sum depends on both dice',
        'They are mutually independent because P(EFG) = 1/216',
      ],
      answer: 0,
      explain: 'P(E)=P(F)=P(G)=1/6 and P(EF)=P(EG)=P(FG)=1/36=(1/6)(1/6) (pairwise independent). However, EFG = {(4,3)} ⇒ P(EFG) = 1/36 ≠ (1/6)<sup>3</sup> = 1/216 and P(E|FG) = 1 ≠ 1/6 (Week 5 p.27).',
    },
    {
      q: 'How many equations must hold for events E, F, and G to be mutually independent? (Week 5 p.28)',
      options: [
        '4 equations: all three pairwise products (EF, EG, FG) and the triple product P(EFG) = P(E)P(F)P(G)',
        'Only 1 equation: P(EFG) = P(E)P(F)P(G)',
        'Only the 3 pairwise equations: EF, EG, and FG',
        '2 equations: P(EF) = P(E)P(F) and P(FG) = P(F)P(G)',
      ],
      answer: 0,
      explain: 'Definition (Week 5 p.28; Week 6 p.1): all three pairwise equations AND the triple equation P(EFG)=P(E)P(F)P(G) must hold. In general, n events require 2<sup>n</sup> − n − 1 equations (not in the lecture notes).',
    },
    {
      q: 'If E, F, and G are independent events, which of the following must be true? (Week 5 p.26, p.29)',
      options: [
        'E is independent of (F ∪ G): P(E(F ∪ G)) = P(E)P(F ∪ G)',
        'F and G must be mutually exclusive',
        'P(E ∪ F ∪ G) = P(E) + P(F) + P(G)',
        'E<sup>c</sup> and F<sup>c</sup> may be dependent',
      ],
      answer: 0,
      explain: 'Week 5 p.29 (Week 6 p.2): if E, F, G are independent, E is independent of any event formed from F and G; P[E(F∪G)] = P(EF)+P(EG)−P(EFG) = P(E)[P(F)+P(G)−P(FG)] = P(E)P(F∪G). Also complements are independent by Prop. 4.1.',
    },
    {
      q: 'What is the reliability of a <b>parallel system</b> of three independent components with working probabilities p<sub>1</sub> = 0.8, p<sub>2</sub> = 0.7, p<sub>3</sub> = 0.5? (Week 5 p.41–42)',
      options: [
        '1 − (0.2)(0.3)(0.5) = 0.97',
        '(0.8)(0.7)(0.5) = 0.28',
        '0.8 + 0.7 + 0.5 (capped at 1)',
        '1 − (0.8)(0.7)(0.5) = 0.72',
      ],
      answer: 0,
      explain: 'A parallel system works if at least one component works: 1 − Π(1 − p<sub>i</sub>) = 1 − (0.2)(0.3)(0.5) = 1 − 0.03 = 0.97 (Week 5 p.42). 0.28 is for a series system; 0.72 is the probability at least one fails.',
    },
    {
      q: 'An infinite sequence of independent trials is performed, each succeeding with probability p = 0.2. Which statements are true? (Week 5 p.32–35)',
      options: [
        'The probability of at least one success in the first 4 trials is 1 − (0.8)<sup>4</sup> = 0.5904',
        'The probability of exactly 2 successes in the first 4 trials is C(4,2)(0.2)<sup>2</sup>(0.8)<sup>2</sup> = 0.1536',
        'The probability that all infinitely many trials succeed is lim<sub>n→∞</sub> (0.2)<sup>n</sup> = 0',
        'The probability of at least one success in the first 4 trials is 4 × 0.2 = 0.8',
      ],
      answer: [0, 1, 2],
      explain: 'Week 5 p.33–35 (Week 6 p.6–8): (a) 1−(1−p)<sup>n</sup> = 1−0.4096 = 0.5904; (b) C(4,2)(0.2)<sup>2</sup>(0.8)<sup>2</sup> = 6×0.04×0.64 = 0.1536; (c) since p &lt; 1, lim p<sup>n</sup> = 0. 4 × 0.2 = 0.8 mistakenly adds probabilities of independent events.',
    },
    {
      q: 'Two fair dice are rolled independently and repeatedly. What is the probability that a sum of <b>5</b> appears before a sum of <b>7</b>? (Week 5 p.43–45)',
      options: [
        '2/5 = 4/10',
        '4/36 = 1/9',
        '5/12',
        '3/5',
      ],
      answer: 0,
      explain: 'P(sum 5) = 4/36, P(sum 7) = 6/36, and the two events are mutually exclusive. General rule P(E)/(P(E)+P(F)) = (4/36)/(10/36) = 4/10 = 2/5 (Week 5 p.44–45). 3/5 is the probability that 7 appears before 5.',
    },
    {
      q: 'In the Problem of Points (Week 5 p.46–48), A needs <b>n</b> successes and B needs <b>m</b> failures to win. Why does the solution examine exactly <b>m + n − 1</b> trials?',
      options: [
        'Getting at least n successes in m + n − 1 trials is necessary and sufficient for n successes to occur before m failures (no tie is possible)',
        'The game always ends on exactly trial m + n − 1',
        'Success probabilities cannot be computed over m + n trials',
        'Because each trial is equally likely, p = 1/2 is required',
      ],
      answer: 0,
      explain: 'Week 5 p.47 (Week 6 p.15): in m + n − 1 trials, ≥ n successes implies at most m − 1 failures (A wins), while &lt; n successes implies at least m failures (B wins). Imagining extra trials after an early finish does not change who won.',
    },
    {
      q: 'In the Gambler\'s Ruin example (Week 5 p.56), A starts with <b>5</b> units and B with <b>10</b> units (N = 15). What is A\'s probability of winning all the money with a fair coin (p = 1/2) and a biased coin (p = 0.6)?',
      options: [
        '1/3 ≈ 0.333 for p = 1/2;  [1 − (2/3)<sup>5</sup>]/[1 − (2/3)<sup>15</sup>] ≈ 0.870 for p = 0.6',
        '1/2 = 0.500 for p = 1/2;  0.600 for p = 0.6',
        '5/10 = 0.500 for p = 1/2;  [1 − (3/2)<sup>5</sup>]/[1 − (3/2)<sup>10</sup>] for p = 0.6',
        '1/3 for p = 1/2;  (0.6)<sup>5</sup> ≈ 0.078 for p = 0.6',
      ],
      answer: 0,
      explain: 'Week 5 p.55–56 (Eq. 4.5): N = 5 + 10 = 15. For p = 1/2, i/N = 5/15 = 1/3. For p = 0.6, q/p = 0.4/0.6 = 2/3 ⇒ [1−(2/3)<sup>5</sup>]/[1−(2/3)<sup>15</sup>] = 59049/67849 ≈ 0.8703 (notes give ≈ .87). A small edge (0.5 → 0.6) dramatically boosts win probability.',
    },
    {
      q: 'In a noisy binary channel (Week 5 p.36–40), bit 0 flips with probability ε<sub>0</sub> and bit 1 flips with probability ε<sub>1</sub>; errors on different bits are conditionally independent. What is the probability that <b>1011</b> is received given <b>1011</b> was sent?',
      options: [
        '(1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>)',
        '(1 − ε<sub>0</sub>)<sup>3</sup>(1 − ε<sub>1</sub>)',
        'ε<sub>1</sub><sup>3</sup> ε<sub>0</sub>',
        '(1 − ε<sub>1</sub>)(1 − p) + (1 − ε<sub>0</sub>)p',
      ],
      answer: 0,
      explain: 'Week 5 p.38: 1011 has three 1s (each received correctly with 1 − ε<sub>1</sub>) and one 0 (received correctly with 1 − ε<sub>0</sub>). Conditional independence gives the product (1 − ε<sub>1</sub>)<sup>3</sup>(1 − ε<sub>0</sub>).',
    },
    {
      q: 'In the noisy channel with 3-fold repetition (0 → 000, 1 → 111), given that 0 was sent (S<sup>c</sup>), what is P(E | S<sup>c</sup>), the probability the receiver sees at least two 0s and decodes correctly? (Week 5 p.39)',
      options: [
        '(1 − ε<sub>0</sub>)<sup>3</sup> + 3(1 − ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub> = (1 − ε<sub>0</sub>)<sup>2</sup>(1 + 2ε<sub>0</sub>)',
        '(1 − ε<sub>0</sub>)<sup>3</sup>',
        '1 − ε<sub>0</sub><sup>3</sup>',
        '3(1 − ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub>',
      ],
      answer: 0,
      explain: 'Week 5 p.39: either 000 (probability (1−ε<sub>0</sub>)<sup>3</sup>) or two 0s and one 1 (3 orders: 001, 010, 100; total 3(1−ε<sub>0</sub>)<sup>2</sup>ε<sub>0</sub>). Sum = (1−ε<sub>0</sub>)<sup>2</sup>[(1−ε<sub>0</sub>) + 3ε<sub>0</sub>] = (1−ε<sub>0</sub>)<sup>2</sup>(1 + 2ε<sub>0</sub>). 1 − ε<sub>0</sub><sup>3</sup> is "at least one 0," not majority decoding.',
    },
  ];

  /* ============================================================ Cheatsheet */
  PT.content.cheatsheet += `
<h2>Chapter 3c · Independent Events (3.8)</h2>
<p class="muted">Source: Week 5 p.24–56; Week 6 p.1–24. Most formulas are images in the notes; written here in standard Ross notation.</p>

<div class="model"><b>Two events (Eq. 4.1, Week 5 p.24):</b>  P(EF) = P(E)P(F)  ⇔  P(E|F) = P(E)  (P(F) &gt; 0)
<b>Prop. 4.1 (Week 5 p.26):</b>          E, F independent ⇒ (E, F<sup>c</sup>), (E<sup>c</sup>, F), (E<sup>c</sup>, F<sup>c</sup>) also independent
<b>Disjoint ≠ Independent:</b>           EF = ∅ and P(E), P(F) &gt; 0 ⇒ P(EF) = 0 ≠ P(E)P(F) ⇒ <b>dependent!</b>
<b>Three events (Week 5 p.28):</b>        4 equations: EF, EG, FG (pairwise) <b>and</b> P(EFG) = P(E)P(F)P(G)
<b>n events (Week 5 p.30):</b>            Every subset r ≤ n satisfies P(E<sub>1'</sub>⋯E<sub>r'</sub>) = Π P(E<sub>i'</sub>)
<b>Independent trials (Week 5 p.32):</b> At least 1 success: 1 − (1−p)<sup>n</sup> · Exactly k successes: C(n,k)p<sup>k</sup>(1−p)<sup>n−k</sup>
<b>Parallel system (Week 5 p.41–42):</b> P(works) = 1 − Π<sub>i=1..n</sub> (1 − p<sub>i</sub>)   (at least 1 must work)
<b>Series system (not in notes):</b>      P(works) = Π<sub>i=1..n</sub> p<sub>i</sub>              (all must work)
<b>First to occur (Week 5 p.43–45):</b>   Disjoint E, F ⇒ P(E before F) = P(E) / [P(E) + P(F)]
<b>Problem of points (Week 5 p.46):</b>   P<sub>n,m</sub> = Σ<sub>k=n..m+n−1</sub> C(m+n−1, k) p<sup>k</sup> (1−p)<sup>m+n−1−k</sup>
<b>Gambler's ruin (Eq. 4.5):</b>          P<sub>i</sub> = [1 − (q/p)<sup>i</sup>] / [1 − (q/p)<sup>N</sup>] (p ≠ 1/2);  i/N (p = 1/2)</div>

<table>
  <tr><th>Example (Week 5 / Week 6)</th><th>Data</th><th>Result</th></tr>
  <tr><td>Card &amp; Coin (Week 5 p.25)</td><td>Ace (4/52) &amp; Spade (13/52); 2 coins (H<sub>1</sub>, T<sub>2</sub>)</td><td>P(EF) = 1/52 = (4/52)(13/52); 1/4 = (1/2)(1/2) ⇒ independent</td></tr>
  <tr><td>Pairwise ≠ Mutual (Week 5 p.27)</td><td>2 dice: E={sum=7}, F={1st=4}, G={2nd=3}</td><td>Pairwise independent (1/36), but P(EFG)=1/36 ≠ 1/216, P(E|FG)=1</td></tr>
  <tr><td>Comm. channel (Week 5 p.36–40)</td><td>P(0)=p, error ε<sub>0</sub>, ε<sub>1</sub>; 3-fold repeat</td><td>Correct: 1−ε<sub>1</sub>+(ε<sub>1</sub>−ε<sub>0</sub>)p · 1011: (1−ε<sub>1</sub>)<sup>3</sup>(1−ε<sub>0</sub>) · Majority: (1−ε<sub>0</sub>)<sup>2</sup>(1+2ε<sub>0</sub>)</td></tr>
  <tr><td>5 or 7? (Week 5 p.43–45)</td><td>2 fair dice, P(5)=4/36, P(7)=6/36</td><td>P(5 before 7) = (4/36)/(10/36) = 2/5</td></tr>
  <tr><td>Gambler's Ruin (Week 5 p.56)</td><td>A=5, B=10 (N=15); p=1/2 and p=0.6</td><td>p=1/2 ⇒ 1/3; p=0.6 ⇒ [1−(2/3)<sup>5</sup>]/[1−(2/3)<sup>15</sup>] = 59049/67849 ≈ 0.87</td></tr>
</table>
`;
})();
