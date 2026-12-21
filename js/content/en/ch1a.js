/* English translation of ../ch1a.js — keep logic in sync */
/* Chapter 1a · Sample space (1.1), basic principle of counting (1.2), permutations (1.3), combinations + binomial theorem (1.4).
   Source: Week1 p.16–76 (W1) and Week2 p.15–23, 43–55 (W2). Most formulas in the notes are images; written here in standard (Ross) notation.
   Extra examples/solutions not in the notes are tagged "(not in the lecture notes)". All numerical values verified with node (BigInt / enumeration).
   Classic script; appends to window.PT.content. Backticks, dollar-braces, and backslashes are NOT used inside template literals. */
(function () {
  const PT = window.PT;
  const Q = (q, options, answer, explain, hint) => {
    const o = { q, options, answer, explain };
    if (hint) o.hint = hint;
    return o;
  };

  /* ===================================================================== 1.1 */
  PT.content.summaries['1.1'] = `
<h2>1.1 Sample Space and Events</h2>
<p class="note">Lecture notes: Week 1 p.16–28; Week 2 p.43–55</p>

<h3>Experiment, outcome, sample space</h3>
<ul>
  <li><b>Experiment:</b> a set of conditions under which a variable is observed (flipping a coin; measuring the lifetime of a transistor).</li>
  <li><b>Outcome:</b> the result of an observation.</li>
  <li><b>Sample space S:</b> the <b>set of all possible outcomes</b> of an experiment. Each element of S is called a <b>sample point</b>.</li>
</ul>
<p>More than one sample space can be written for the same experiment. Die roll: S<sub>1</sub> = {1, 2, 3, 4, 5, 6} (number on the top face) or S<sub>2</sub> = {even, odd}. If we know which element of S<sub>1</sub> occurred, we know which element of S<sub>2</sub> occurred, but not vice versa → the <b>most informative</b> sample space is preferred (Week 1 p.18).</p>

<h3>Ways to specify S</h3>
<table>
  <tr><th>Method</th><th>When</th><th>Example from the notes</th></tr>
  <tr><td>Listing</td><td>S is finite</td><td>Two coin flips: S = {HH, HT, TH, TT}</td></tr>
  <tr><td>Tree diagram</td><td>Multi-stage experiment, systematic listing</td><td>Flip a coin first; if heads (H), flip again; if tails (T), roll a die: S = {HH, HT, T1, T2, T3, T4, T5, T6} (8 elements). Three items, each D or N: S = {DDD, DDN, DND, DNN, NDD, NDN, NND, NNN} (8 elements)</td></tr>
  <tr><td>Statement or rule</td><td>S is very large / infinite</td><td>Transistor lifetime: S = {x | 0 ≤ x &lt; ∞}; disk of radius 2 centered at origin: S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> ≤ 4}</td></tr>
</table>
<p>Week 2 p.43: in a race of 7 horses, S consists of <b>all 7! permutations</b> of (1,…,7); (2,3,1,6,5,4,7) means "horse 2 finishes first, horse 3 second, …".</p>

<h3>Events and special events</h3>
<ul>
  <li><b>Event = a subset of S.</b> If the outcome lies in E, we say "E has occurred." E.g., for two dice, A = "sum is 7" = {(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)} (6 outcomes); B = "transistor lasts at most 5 hours" = {x | 0 ≤ x ≤ 5}.</li>
  <li><b>Null set / null event ∅:</b> contains no elements. E.g., B = {x | x is an even factor of 7} = ∅ (factors of 7 are 1 and 7, both odd). Also S<sup>c</sup> = ∅ (the experiment must yield some outcome).</li>
  <li>An event may also be the entire sample space S.</li>
</ul>

<h3>Event operations</h3>
<table>
  <tr><th>Operation</th><th>Meaning</th><th>Example from the notes</th></tr>
  <tr><td><b>E<sup>c</sup></b> (complement)</td><td>Outcomes in S that are not in E; E<sup>c</sup> occurs if and only if E does not occur</td><td>R = red card → R<sup>c</sup> = black card. If A = {book, stationery, laptop, paper}, then A<sup>c</sup> = {cell phone, mp3}. Complement of "sum is 7": sum is not 7 (36 − 6 = 30 outcomes)</td></tr>
  <tr><td><b>E ∩ F = EF</b> (intersection)</td><td>Outcomes in both E and F</td><td>Two coins: A = at least 1 heads {HH, HT, TH}, B = at least 1 tails {HT, TH, TT} → AB = {HT, TH}</td></tr>
  <tr><td><b>E ∪ F</b> (union)</td><td>Outcomes in E, in F, or in both</td><td>M = {x | 3 &lt; x &lt; 9}, N = {y | 5 &lt; y &lt; 12} → M ∪ N = {z | 3 &lt; z &lt; 12}</td></tr>
  <tr><td><b>E ⊂ F</b></td><td>Every outcome in E is in F; if E occurs, F must occur. If E ⊂ F and F ⊂ E, then E = F</td><td></td></tr>
  <tr><td><b>Mutually exclusive</b> (disjoint)</td><td>EF = ∅: they cannot occur simultaneously</td><td>V = {a, e, i, o, u}, C = {l, r, s, t} → V ∩ C = ∅</td></tr>
</table>
<p>Unions and intersections extend to more than two events: ∪<sub>n</sub> E<sub>n</sub> = outcomes in at least one E<sub>n</sub>; ∩<sub>n</sub> E<sub>n</sub> = outcomes in all of them (Week 2 p.46).</p>

<h3>Venn diagrams and the algebra of events</h3>
<p>In a Venn diagram, S is a large rectangle and events are circles inside it. Card example (Week 1 p.28): A = card is red; B = card is jack, queen, or king of diamonds; C = card is an ace. Conclusion: <b>B ⊂ A</b>; BC = ∅ (B and C are mutually exclusive); AC ≠ ∅ (there are red aces); A ∪ B = A.</p>
<div class="model">Commutative:  E ∪ F = F ∪ E            EF = FE
Associative:  (E ∪ F) ∪ G = E ∪ (F ∪ G)     (EF)G = E(FG)
Distributive: (E ∪ F)G = EG ∪ FG      EF ∪ G = (E ∪ G)(F ∪ G)

DeMorgan:     (E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup>        (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup>
General:      (∪ E<sub>i</sub>)<sup>c</sup> = ∩ E<sub>i</sub><sup>c</sup>      (∩ E<sub>i</sub>)<sup>c</sup> = ∪ E<sub>i</sub><sup>c</sup></div>
<p class="note">(In the notes these formulas are images; written here in standard notation.) Identities are verified by showing every outcome in the left-hand event is in the right-hand event and vice versa, or via Venn diagrams (Week 2 p.50).</p>

<h3>Worked example · Exercise 1 (Week 2 p.45)</h3>
<p>A programmer wrote a subroutine to solve ax<sup>2</sup> + bx + c = 0. How do we write the sample space for the coefficients and the event E = "two equal roots"? The condition for equal roots is <b>discriminant = 0</b>:</p>
<div class="model">S = {(a, b, c) | a, b, c ∈ R, a ≠ 0}
E = {(a, b, c) | b<sup>2</sup> − 4ac = 0} ⊂ S</div>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li>Choose the <b>most informative</b> sample space: for two coins use {HH, HT, TH, TT} (order matters), not {HH, HT, TT}.</li>
  <li>DeMorgan flips the operation: (E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup> (∪ → ∩); (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup> (∩ → ∪). When distributing the complement, <b>complement every event and flip the operator</b>.</li>
  <li>EF = ∅ (mutually exclusive) and E ⊂ F are different: disjoint events cannot occur together; for E ⊂ F, whenever E occurs, F necessarily occurs.</li>
  <li>Complements are taken with respect to S: if S changes, E<sup>c</sup> changes.</li>
  <li>"Both … and" → intersection EF; "… or …" → union E ∪ F ("or" includes both occurring).</li>
</ul></div>`;

  PT.content.concepts['1.1'] = [
    Q(`Experiment: tossing two coins (order matters). Which is the most informative sample space?`,
      [`S = {HH, HT, TH, TT}`, `S = {HH, HT, TT}`, `S = {H, T}`, `S = {HH, TT}`], 0,
      `Both tosses and their order should be recorded: HT and TH are distinct outcomes (Week 1 p.17). The other choices lose information.`),
    Q(`For rolling a die with S<sub>1</sub> = {1, 2, 3, 4, 5, 6} and S<sub>2</sub> = {even, odd}, which statements are true?`,
      [`If we know which element of S<sub>1</sub> occurred, we also know which element of S<sub>2</sub> occurred`,
       `If we know which element of S<sub>2</sub> occurred, we also know which element of S<sub>1</sub> occurred`,
       `In general, a sample space giving the most information about the outcomes is preferred`,
       `S<sub>2</sub> is an invalid sample space for this experiment`], [0, 2],
      `Week 1 p.18: S<sub>1</sub> provides more information; S<sub>2</sub> is also a valid sample space, though the most informative one is usually chosen.`),
    Q(`A coin is flipped first; if heads (H), the coin is flipped a second time, and if tails (T), a die is rolled. How many elements are in the sample space?`,
      [`6`, `7`, `8`, `12`], 2,
      `S = {HH, HT, T1, T2, T3, T4, T5, T6}: 2 + 6 = 8 elements (Week 1 p.19 tree diagram). The wrong answer 12 = 2·6 comes from multiplying when stages do not have the same number of branches.`),
    Q(`Three items are inspected and each is classified as D (defective) or N (nondefective). How many outcomes are in the event "exactly two items are defective"?`,
      [`1`, `2`, `3`, `4`], 2,
      `S = {DDD, DDN, DND, DNN, NDD, NDN, NND, NNN} (Week 1 p.20); exactly two D's: DDN, DND, NDD → 3 outcomes. (This sub-question is not in the lecture notes; based on S on p.20.)`),
    Q(`How is the set of points on or inside a circle of radius 2 centered at the origin written using the statement-or-rule method?`,
      [`S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> ≤ 4}`, `S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> = 4}`,
       `S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> &lt; 4}`, `S = {(x, y) | x<sup>2</sup> + y<sup>2</sup> ≤ 2}`], 0,
      `Week 1 p.21: "boundary or interior" → ≤ 4 (radius 2 → r<sup>2</sup> = 4). "=" gives only the boundary, "&lt;" gives only the interior; ≤ 2 gives radius √2.`),
    Q(`Which of the following are null events (∅)?`,
      [`B = {x | x is an even factor of 7}`, `A = sum of two rolled dice is 7`, `S<sup>c</sup>`, `EF when E and F are mutually exclusive`], [0, 2, 3],
      `The factors of 7 are 1 and 7 (odd) → B = ∅ (Week 1 p.23). S<sup>c</sup> = ∅ (Week 2 p.47). By definition, mutually exclusive means EF = ∅. "Sum is 7" is a nonempty event with 6 outcomes.`),
    Q(`Two dice are rolled. Let A = "sum is 7". How many outcomes does A<sup>c</sup> contain?`,
      [`6`, `30`, `29`, `36`], 1,
      `|S| = 36 and A = {(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)} has 6 outcomes; A<sup>c</sup> consists of the remaining 36 − 6 = 30 outcomes in S (Week 1 p.22, 24).`),
    Q(`For two coins, A = "at least 1 heads" = {HH, HT, TH} and B = "at least 1 tails" = {HT, TH, TT}. What is AB?`,
      [`{HT, TH}`, `{HH, TT}`, `{HH, HT, TH, TT}`, `∅`], 0,
      `AB = A ∩ B: outcomes belonging to both sets = {HT, TH} (Week 1 p.25). {HH, HT, TH, TT} is A ∪ B = S.`),
    Q(`Which pairs of events are mutually exclusive?`,
      [`V = {a, e, i, o, u} and C = {l, r, s, t}`, `B = "jack, queen, or king of diamonds" and C = "ace" (52-card deck)`,
       `A = "red card" and C = "ace"`, `A = "red card" and B = "jack, queen, or king of diamonds"`], [0, 1],
      `V ∩ C = ∅ (Week 1 p.26) and BC = ∅ (p.28). AC ≠ ∅ (red aces exist); since B ⊂ A, AB = B ≠ ∅.`),
    Q(`In a 52-card deck, let A = red card, B = jack/queen/king of diamonds, C = ace. Which statements are true?`,
      [`B ⊂ A`, `A ∪ B = A`, `AC contains at least one element`, `BC ≠ ∅`], [0, 1, 2],
      `Week 1 p.28: B ⊂ A, A ∪ B = A, AC ≠ ∅ (ace of hearts, ace of diamonds), BC = ∅ (B contains no aces).`),
    Q(`By DeMorgan's law, what does (E ∪ F)<sup>c</sup> equal?`,
      [`E<sup>c</sup>F<sup>c</sup>`, `E<sup>c</sup> ∪ F<sup>c</sup>`, `E<sup>c</sup>F`, `EF`], 0,
      `DeMorgan: (E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup> (Week 2 p.51). The complement of a union is the intersection of the complements; the other identity is for (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup>.`,
      `Distributing the complement turns ∪ into ∩.`),
    Q(`What does the event E<sup>c</sup> ∪ F<sup>c</sup> (= (EF)<sup>c</sup>) mean?`,
      [`At least one of E and F does not occur`, `Neither E nor F occurs`, `E occurs and F does not`, `Either E or F occurs`], 0,
      `(EF)<sup>c</sup> is the opposite of "both occur," meaning at least one did not occur = E<sup>c</sup> ∪ F<sup>c</sup>. "Neither occurs" is E<sup>c</sup>F<sup>c</sup> = (E ∪ F)<sup>c</sup>.`),
    Q(`Which identities hold in the algebra of events (Week 2 p.49)?`,
      [`(E ∪ F)G = EG ∪ FG`, `EF ∪ G = (E ∪ G)(F ∪ G)`, `(E ∪ F)G = E ∪ FG`, `(EF)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup>`], [0, 1],
      `The two distributive laws: (E ∪ F)G = EG ∪ FG and EF ∪ G = (E ∪ G)(F ∪ G). The third distributes G only to F (wrong); the fourth fails to flip ∩ ↔ ∪ in DeMorgan's law.`),
    Q(`For ax<sup>2</sup> + bx + c = 0 with coefficients in S = {(a, b, c) | a, b, c ∈ R, a ≠ 0}, which is the event E = "the equation has two equal roots"?`,
      [`E = {(a, b, c) | b<sup>2</sup> − 4ac = 0}`, `E = {(a, b, c) | b<sup>2</sup> − 4ac &gt; 0}`, `E = {(a, b, c) | b<sup>2</sup> − 4ac &lt; 0}`, `E = {(a, b, c) | b<sup>2</sup> + 4ac = 0}`], 0,
      `Exercise 1 (Week 2 p.45): two equal roots ⇔ discriminant b<sup>2</sup> − 4ac = 0, with E ⊂ S. &gt; 0 gives two distinct real roots; &lt; 0 gives no real roots.`),
    Q(`What does E ⊂ F mean?`,
      [`If E occurs, then F must occur`, `If F occurs, then E must occur`, `E and F cannot occur simultaneously`, `E ∪ F = ∅`], 0,
      `Week 2 p.47: all outcomes in E lie in F, so "E occurring implies F occurs." Inability to occur together is EF = ∅ (mutually exclusive).`),
    Q(`In an experiment of 7 horses racing, the outcome is the order of finish. How many elements are in the sample space?`,
      [`7`, `49`, `5040`, `128`], 2,
      `All permutations of (1, …, 7) → 7! = 5040 (Week 2 p.43).`)
  ];

  /* ===================================================================== 1.2 */
  PT.content.summaries['1.2'] = `
<h2>1.2 Basic Principle of Counting</h2>
<p class="note">Lecture notes: Week 1 p.29–48; Week 2 p.15–23</p>

<h3>Motivation: combinatorial analysis</h3>
<p>Many probability problems reduce to counting <b>how many ways</b> an event can occur; this counting theory is called <b>combinatorial analysis</b> (Week 1 p.29–32). Antenna example: n seemingly identical antennas are lined up; the system is "functional" as long as <b>no two consecutive antennas are defective</b>. If exactly m antennas are defective, what is the probability that the system is functional? For n = 4, m = 2 there are 6 arrangements (1 = working, 0 = defective):</p>
<div class="model">0 1 1 0   0 1 0 1   1 0 1 0   → functional (3)
0 0 1 1   1 0 0 1   1 1 0 0   → not functional (3)
Probability = functional arrangements / total arrangements = 3/6 = 1/2</div>
<p>For general n, m the same idea applies: <b>number of favorable arrangements ÷ total arrangements</b>, which requires an effective counting method. (Not in the lecture notes: closed form is favorable = C(n − m + 1, m), total = C(n, m); for n = 4, m = 2, C(3, 2) / C(4, 2) = 3/6 ✓. For n = 5, m = 2, 6/10 = 3/5, verified by enumeration.)</p>

<h3>Basic principle (Week 1 p.33–34)</h3>
<p>Suppose two experiments are performed. If experiment 1 can result in m outcomes, and <b>for each outcome of experiment 1</b> experiment 2 has n possible outcomes, then together there are <b>mn</b> outcomes. Proof: list the outcomes as pairs (i, j) in an m-row × n-column array → m·n entries.</p>
<div class="model">Generalized basic principle:  n<sub>1</sub> · n<sub>2</sub> · … · n<sub>r</sub>
(Stage 1 has n<sub>1</sub> outcomes; for each, stage 2 has n<sub>2</sub>; for each pair of the first two, stage 3 has n<sub>3</sub>; …)</div>

<h3>Worked examples (from the notes)</h3>
<table>
  <tr><th>Problem</th><th>Solution</th></tr>
  <tr><td>Number of sample points when rolling a pair of dice</td><td>6 · 6 = <b>36</b></td></tr>
  <tr><td>10 women, each with 3 children: one woman and one of her children chosen as "mother and child of the year"</td><td>10 · 3 = <b>30</b></td></tr>
  <tr><td>4-person subcommittee from 3 freshmen, 4 sophomores, 5 juniors, 2 seniors, with 1 from each class</td><td>3 · 4 · 5 · 2 = <b>120</b></td></tr>
  <tr><td>7-character license plates: first 3 letters (26), last 4 digits (10)</td><td>26³ · 10⁴ = <b>175,760,000</b></td></tr>
  <tr><td>Same plates, <b>no repetition</b></td><td>26·25·24 · 10·9·8·7 = <b>78,624,000</b></td></tr>
  <tr><td>Number of functions on {1, …, n} taking values 0 or 1</td><td>2 choices for each f(i) → <b>2<sup>n</sup></b></td></tr>
</table>

<h3>Example: even four-digit numbers (two cases)</h3>
<p>How many even four-digit numbers can be formed from the digits 0, 1, 2, 5, 6, 9 if each digit is used at most once? The units digit must be even (0, 2, 6), while the thousands digit cannot be 0 → split by the units digit:</p>
<div class="model">Units = 0:         (1)(5)(4)(3) = 60
Units ≠ 0 (2 or 6): (2)(4)(4)(3) = 96
Disjoint cases → total 60 + 96 = <b>156</b></div>

<h3>Example: Halloween costumes (Week 2 p.15–23)</h3>
<p>4 outfits, 5 headpieces, 9 accessories:</p>
<ol type="a">
  <li>Exactly 1 from each category: 4 · 5 · 9 = <b>180</b></li>
  <li>Allowed to skip any category ("nothing" is also an option): 5 · 6 · 10 = <b>300</b></li>
  <li>1 outfit, 1 headpiece, any number of accessories (each accessory either included or excluded → 2<sup>9</sup>): 4 · 5 · 2<sup>9</sup> = 10 · 2<sup>9</sup> = <b>10,240</b></li>
  <li>At least one from each category, at most 3 accessories: 4 · 5 · (C(9,1) + C(9,2) + C(9,3)) = 4 · 5 · (9 + 36 + 84) = <b>2,580</b></li>
</ol>
<p class="note">The C(9, k) notation in part (d) is explained in Topic 1.4 (combinations).</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Multiply</b> for sequential stages ("and"); <b>add</b> for mutually exclusive cases ("or"). In the even-number example, the disjoint cases 60 + 96 are added, not multiplied.</li>
  <li>Start with the most restricted position (thousands ≠ 0, units even): count the tightest constraint first; multiplying 3·5·4·3 = 180 ignores the leading-zero constraint (correct answer is 156).</li>
  <li>With replacement (plates 26³·10⁴) differs from without replacement (26·25·24·10·9·8·7); check whether available choices decrease by 1 at each step.</li>
  <li>If "choosing nothing" is allowed, add <b>+1</b> option per category (5·6·10); "each accessory in or out" gives 2<sup>9</sup>, not 9.</li>
  <li>The 36 outcomes in the dice table are ordered pairs (die 1, die 2); counting unordered pairs gives 21, which does not form an equally likely sample space.</li>
</ul></div>`;

  PT.content.concepts['1.2'] = [
    Q(`A pair of distinguishable dice is rolled once. How many outcomes are in the sample space?`,
      [`12`, `36`, `21`, `30`], 1,
      `6 ways for the first die, and for each of those 6 ways for the second → 6·6 = 36 (Week 1 p.35). 21 is the number of unordered pairs (wrong); 12 is an addition error.`),
    Q(`There are 10 women, each with 3 children. One woman and one of her children are to be chosen as "mother and child of the year." How many different choices are possible?`,
      [`13`, `30`, `60`, `1000`], 1,
      `First choose the woman (10), then one of her children (3): 10·3 = 30 (Week 1 p.37). 13 = 10 + 3 is an addition error.`),
    Q(`A 4-person subcommittee is to be formed from 3 freshmen, 4 sophomores, 5 juniors, and 2 seniors, with 1 student from each class. How many subcommittees are possible?`,
      [`14`, `24`, `120`, `1001`], 2,
      `Generalized basic principle: 3·4·5·2 = 120 (Week 1 p.40). 14 is the total number of students, and 1001 = C(14, 4) picks 4 students arbitrarily; both ignore the "1 per class" constraint.`),
    Q(`Which statements are true about the generalized basic principle (n<sub>1</sub>·n<sub>2</sub>···n<sub>r</sub>) and case splitting?`,
      [`It is enough that stage 2 has n<sub>2</sub> choices for every outcome of stage 1`,
       `The objects available at every stage must come from the same set`,
       `Mutually exclusive cases are counted separately and added (such as 60 + 96 in the even-digit example)`,
       `Every count is always multiplied`], [0, 2],
      `The principle only requires the NUMBER of choices at each stage to remain constant across earlier outcomes (Week 1 p.38); disjoint cases are added (p.48). Always multiplying is wrong.`),
    Q(`A 7-place license plate has 3 letters (26) followed by 4 digits (10), with repetition allowed. How many plates are possible?`,
      [`175,760,000`, `78,624,000`, `118`, `17,576,000`], 0,
      `26·26·26·10·10·10·10 = 175,760,000 (Week 1 p.42). 78,624,000 is the count without repetition; 118 = 26·3 + 10·4 is an addition error.`),
    Q(`In the same license plate problem, suppose NO repetition is allowed. How many plates are possible?`,
      [`175,760,000`, `78,624,000`, `15,600,000`, `5,040`], 1,
      `26·25·24·10·9·8·7 = 15,600 · 5,040 = 78,624,000 (Week 1 p.44). 15,600 is only the letter part; 5,040 is only the digit part.`),
    Q(`How many functions taking values 0 or 1 can be defined on the set {1, 2, 3, 4, 5}?`,
      [`10`, `25`, `32`, `120`], 2,
      `2 choices for each f(i) across 5 points: 2<sup>5</sup> = 32; in general 2<sup>n</sup> (Week 1 p.46). 25 = 5<sup>2</sup> swaps base and exponent.`),
    Q(`How many even four-digit numbers can be formed from the digits 0, 1, 2, 5, 6, 9 if each digit can be used at most once?`,
      [`156`, `180`, `144`, `360`], 0,
      `If units = 0: 1·5·4·3 = 60; if units = 2 or 6: 2·4·4·3 = 96 (thousands digit cannot be 0); disjoint cases: 60 + 96 = 156 (Week 1 p.48). 180 = 3·5·4·3 ignores the leading-zero restriction.`,
      `Split the units digit into "0" and "nonzero".`),
    Q(`Halloween example (b): 4 outfits, 5 headpieces, 9 accessories; the child may skip any category (including choosing nothing at all). How many costume combinations are there?`,
      [`180`, `300`, `299`, `96`], 1,
      `"Choosing nothing" adds one extra option to each category: 5·6·10 = 300 (Week 2 p.15, 19). Because choosing nothing at all is included, the answer in the notes is 300, not 299.`),
    Q(`Halloween example (c): 1 outfit and 1 headpiece are chosen, along with any number of accessories (possibly none). How many costumes are there?`,
      [`10,240`, `1,620`, `360`, `7,257,600`], 0,
      `Each accessory has 2 choices ("include/exclude"): 4·5·2<sup>9</sup> = 10,240 (Week 2 p.21). Use 2<sup>9</sup> instead of 9; 4·5·9² or 9! is unrelated.`),
    Q(`Halloween example (d): at least one item from each category, with at most 3 accessories (and at least 1). How many costumes are there?`,
      [`2,580`, `2,600`, `10,080`, `540`], 0,
      `4·5·(C(9,1) + C(9,2) + C(9,3)) = 20·(9 + 36 + 84) = 20·129 = 2,580 (Week 2 p.23). 2,600 mistakenly adds "+1" for zero accessories.`),
    Q(`Antenna example, n = 4, m = 2 (two defective antennas): there are 6 arrangements, and the functional ones (no two consecutive defective) are 0110, 0101, 1010. What is the probability given in the notes?`,
      [`1/2`, `1/3`, `2/3`, `1/6`], 0,
      `3 functional arrangements out of 6 total → 3/6 = 1/2 (Week 1 p.31). Probability = favorable count / total count.`),
    Q(`(Not in the lecture notes) Under the same antenna rule with n = 5, m = 2, what is the probability? (10 total arrangements; 4 have the two defective antennas adjacent and are nonfunctional.)`,
      [`3/5`, `2/5`, `1/2`, `4/5`], 0,
      `Functional = 10 − 4 = 6 (verified by enumeration); probability = 6/10 = 3/5. General formula C(n − m + 1, m)/C(n, m) = C(4, 2)/C(5, 2) = 6/10.`),
    Q(`(Not in the lecture notes) A task can be done either by method A (5 ways) or by method B (4 ways), and the two cannot be used together. How many total ways are there?`,
      [`9`, `20`, `54`, `1`], 0,
      `Mutually exclusive cases are added: 5 + 4 = 9, just like 60 + 96 in the even-number example. Multiplication is for sequential stages.`),
    Q(`How is the basic principle of counting proved in the lecture notes?`,
      [`By arranging outcomes as pairs (i, j) in a table with m rows and n columns`, `By mathematical induction`, `By a Venn diagram`, `By DeMorgan's laws`], 0,
      `Week 1 p.34: rows (1,1), (1,2), …, (1,n) / … / (m,1), …, (m,n) → m rows with n entries each → mn outcomes.`)
  ];

  /* ===================================================================== 1.3 */
  PT.content.summaries['1.3'] = `
<h2>1.3 Permutations</h2>
<p class="note">Lecture notes: Week 1 p.49–64</p>

<h3>Definition and n!</h3>
<p>A <b>permutation</b> is an <b>ordered arrangement</b> of all or part of a set of objects. Permutations of the letters a, b, c: abc, acb, bac, bca, cab, cba → 3·2·1 = 6 (by the basic principle). In general, for n distinguishable objects:</p>
<div class="model">n! = n(n − 1)(n − 2) ··· 2 · 1      (n! = n factorial, 0! = 1)
Number of orderings of n distinct objects = n!</div>

<h3>k-permutations: choosing k of n objects in order</h3>
<p>Choosing 2 letters in order from 4 letters gives ab, ac, ad, ba, bc, bd, ca, cb, cd, da, db, dc → 4·3 = 12.</p>
<div class="model">P(n, k) = n(n − 1)(n − 2) ··· (n − k + 1) = n! / (n − k)!
E.g. P(4, 2) = 12,   P(10, 3) = 10·9·8 = 720</div>
<p class="note">(In the notes the P(n, k) formula is an image; written here in standard notation.)</p>

<h3>Worked examples</h3>
<table>
  <tr><th>Problem</th><th>Solution</th></tr>
  <tr><td>Number of batting orders for a 9-player baseball team</td><td>9! = <b>362,880</b></td></tr>
  <tr><td>Class of 6 men and 4 women ranked by exam score (distinct scores). (a) all rankings (b) men ranked among themselves and women among themselves</td><td>(a) 10! = <b>3,628,800</b>; (b) (6!)(4!) = 720·24 = <b>17,280</b></td></tr>
  <tr><td>10 books: 4 math, 3 chemistry, 2 history, 1 language; books on the same subject must stay together</td><td>4! orders of subjects; within each order 4!·3!·2!·1! → 4! · 4!3!2!1! = <b>6,912</b></td></tr>
</table>

<h3>Permutations with identical objects</h3>
<p>PEPPER: if all letters were distinguishable (P<sub>1</sub>E<sub>1</sub>P<sub>2</sub>P<sub>3</sub>E<sub>2</sub>R), there would be 6! arrangements. However, permuting the P's among themselves (3!) and the E's among themselves (2!) gives the same arrangement (PPEPER), so each distinct arrangement is counted 3!·2! = 12 times:</p>
<div class="model">PEPPER: 6! / (3! 2!) = 720 / 12 = <b>60</b>

n objects of r types: n<sub>1</sub> identical of type 1, …, n<sub>r</sub> identical of type r  (n<sub>1</sub> + … + n<sub>r</sub> = n)
Number of distinct arrangements = n! / (n<sub>1</sub>! n<sub>2</sub>! ··· n<sub>r</sub>!)</div>
<p>Chess tournament: 10 players — 4 Russian, 3 U.S., 2 British, 1 Brazilian; if the scoreboard lists only nationalities in order: 10! / (4! 3! 2! 1!) = 3,628,800 / 288 = <b>12,600</b>.</p>

<h3>Circular permutations</h3>
<p>When objects are arranged in a circle, shifting everyone one seat clockwise does not create a new arrangement. Fix one object and arrange the rest: for 4 bridge players, 3! = <b>6</b> distinct arrangements.</p>
<div class="model">Circular arrangements of n objects = (n − 1)!</div>
<p class="note">(Not in the lecture notes: MISSISSIPPI gives 11!/(1! 4! 4! 2!) = 34,650; 7 people at a round table give 6! = 720. Verified by enumeration.)</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li><b>Order matters</b> → permutation. P(n, k) = n!/(n − k)! and C(n, k) = n!/(k!(n − k)!) are different: C = P / k!. E.g., 3 ordered people from 20 is 6,840; unordered is 1,140.</li>
  <li>With identical objects, <b>remember to divide</b> n!: PEPPER is 60, not 720; the chess scoreboard is 12,600, not 10!.</li>
  <li>In the "books by subject together" example, there are <b>two separate factors</b>: ordering the subjects (4!) and ordering within each subject (4!3!2!1!). 4!3!2!1! = 288 alone is incomplete (answer is 6,912).</li>
  <li>0! = 1 (by definition), not 0.</li>
  <li>On a circle use (n − 1)!, not n! (rotations are identical).</li>
</ul></div>`;

  PT.content.concepts['1.3'] = [
    Q(`What is the value of 0!?`,
      [`0`, `1`, `Undefined`, `n`], 1,
      `Week 1 p.51: n! = n(n − 1)···(2)(1), with the special case 0! = 1 defined by convention.`),
    Q(`How many different ordered arrangements (permutations) of the letters a, b, c exist?`,
      [`3`, `6`, `9`, `8`], 1,
      `n<sub>1</sub>n<sub>2</sub>n<sub>3</sub> = 3·2·1 = 3! = 6: abc, acb, bac, bca, cab, cba (Week 1 p.50).`),
    Q(`How many different batting orders are possible for a 9-player baseball team?`,
      [`9`, `81`, `45`, `362,880`], 3,
      `Orderings of 9 distinct players: 9! = 362,880 (Week 1 p.53). 81 = 9² mistakenly allows repetition.`),
    Q(`A class of 6 men and 4 women is ranked by exam score (no ties). How many rankings are possible if men are ranked only among themselves and women only among themselves?`,
      [`17,280`, `3,628,800`, `744`, `210`], 0,
      `(6!)(4!) = 720·24 = 17,280 (Week 1 p.55). 3,628,800 = 10! is all rankings mixed (part (a)); 744 = 6! + 4! is an addition error.`),
    Q(`A shelf holds 10 books: 4 math, 3 chemistry, 2 history, and 1 language book, with books of the same subject kept together. How many arrangements exist?`,
      [`6912`, `288`, `1152`, `3,628,800`], 0,
      `4! = 24 subject orders, and 4!·3!·2!·1! = 288 arrangements for each subject order → 24·288 = 6,912 (Week 1 p.57). 288 omits the order of subjects; 1,152 = 4·288 replaces 4! by 4.`),
    Q(`What is P(10, 3) (3 ordered objects from 10)?`,
      [`720`, `1000`, `120`, `30`], 0,
      `P(n, k) = n!/(n − k)! → 10·9·8 = 720. 120 = C(10, 3) (unordered), 1000 = 10<sup>3</sup> (with replacement).`),
    Q(`Which expressions equal the number of k-permutations P(n, k)?`,
      [`n(n − 1)(n − 2)···(n − k + 1)`, `n! / (n − k)!`, `n! / (k!(n − k)!)`, `n! / k!`], [0, 1],
      `Week 1 p.58: P(n, k) = n(n − 1)···(n − k + 1) = n!/(n − k)!. n!/(k!(n − k)!) is the unordered combination C(n, k).`),
    Q(`How many different letter arrangements can be formed from the word PEPPER?`,
      [`60`, `720`, `120`, `360`], 0,
      `6!/(3! 2!) = 720/12 = 60 (Week 1 p.60). 120 = 6!/3! treats the E's as distinct; 360 = 6!/2!.`),
    Q(`Why do we use 6!/(3! 2!) instead of 6! in the PEPPER example?`,
      [`Each distinct arrangement is counted 3!·2! = 12 times by permuting the 3 identical P's and 2 identical E's among themselves`,
       `Because the P's and E's cannot be adjacent`,
       `Because the letter R appears once`,
       `Because there are 5 letters`], 0,
      `Week 1 p.60: 3!·2! labeled arrangements such as P<sub>1</sub>P<sub>2</sub>E<sub>1</sub>P<sub>3</sub>E<sub>2</sub>R all produce the same word PPEPER.`),
    Q(`In a 10-player chess tournament there are 4 Russians, 3 Americans, 2 Britons, and 1 Brazilian. If the results list only the nationalities in order, how many outcomes are possible?`,
      [`12,600`, `3,628,800`, `151,200`, `288`], 0,
      `10!/(4! 3! 2! 1!) = 3,628,800/288 = 12,600 (Week 1 p.63). 151,200 = 10!/4! divides only for Russians; 288 is just the denominator.`),
    Q(`(Not in the lecture notes) How many distinct arrangements can be made from the letters of MISSISSIPPI (1 M, 4 I, 4 S, 2 P)?`,
      [`34,650`, `69,300`, `1,663,200`, `39,916,800`], 0,
      `n!/(n<sub>1</sub>!···n<sub>r</sub>!) = 11!/(1! 4! 4! 2!) = 39,916,800/1152 = 34,650. 11! forgets to divide; 69,300 = 11!/(4!4!) forgets to divide by 2! for the P's.`),
    Q(`Four people play bridge at a table; shifting everyone one seat clockwise does not count as a new arrangement. How many arrangements are there?`,
      [`24`, `6`, `12`, `3`], 1,
      `Fix one person and arrange the remaining 3 in 3! = 6 ways; circular permutation (n − 1)! (Week 1 p.64).`),
    Q(`(Not in the lecture notes) Seven people sit around a circular table (rotations are considered the same). How many seating arrangements are there?`,
      [`5040`, `720`, `120`, `49`], 1,
      `(n − 1)! = 6! = 720. 5,040 = 7! is the number of linear arrangements.`),
    Q(`(Numbers not in the lecture notes; situation noted on p.49) From 20 lottery tickets, 2 are drawn in order without replacement. How many outcomes are possible?`,
      [`380`, `190`, `400`, `40`], 0,
      `Ordered selection → P(20, 2) = 20·19 = 380. 190 = C(20, 2) is unordered; 400 = 20² is with replacement.`),
    Q(`For n ≥ 1, what does (n + 1)! / (n − 1)! simplify to? (Not in the lecture notes.)`,
      [`n(n + 1)`, `n<sup>2</sup> − 1`, `n + 1`, `2n`], 0,
      `Since (n + 1)! = (n + 1)·n·(n − 1)!, the ratio is n(n + 1) (e.g., n = 3: 4!/2! = 12 = 3·4).`)
  ];

  /* ===================================================================== 1.4 */
  PT.content.summaries['1.4'] = `
<h2>1.4 Combinations and the Binomial Theorem</h2>
<p class="note">Lecture notes: Week 1 p.65–76</p>

<h3>Combination vs permutation</h3>
<p><b>Combination:</b> selecting r objects from n objects when <b>order does not matter</b>. Analogy in the notes (Week 1 p.66): "My fruit salad is a combination of apples, grapes, and bananas" — order is irrelevant → <b>combination</b>; "the combination to the safe is 472" — 724 or 247 will not open it, order matters → <b>permutation</b>.</p>
<div class="model">C(n, r) = n! / (r!(n − r)!) = P(n, r) / r!        (n ≥ r ≥ 0)
Each group of r objects is counted r! times in P(n, r); divide by r!.

Symmetry:  C(n, r) = C(n, n − r)
Pascal:    C(n, r) = C(n − 1, r − 1) + C(n − 1, r),     1 ≤ r ≤ n</div>
<p class="note">(Formulas are images in the notes; written here in standard notation. C(n, r) appears as (n choose r) in vertical parentheses in the notes.)</p>

<h3>Worked examples (from the notes)</h3>
<ul>
  <li><b>3-person committee from 20 people:</b> C(20, 3) = (20·19·18)/(3·2·1) = <b>1,140</b>.</li>
  <li><b>Committee of 2 women and 3 men from 5 women and 7 men:</b> C(5, 2)·C(7, 3) = 10 · 35 = <b>350</b>.</li>
  <li><b>2 men refuse to serve together:</b> Out of C(7, 3) = 35 groups of 3 men, the ones containing both feuding men number C(2, 2)·C(5, 1) = 5, leaving 35 − 5 = 30 valid male groups. With C(5, 2) = 10 ways to choose the women → 30 · 10 = <b>300</b> committees. (Check: forbidden committees = 5 · 10 = 50, 350 − 50 = 300.)</li>
</ul>

<h3>Example: if C(13,5) + 2·C(13,6) + C(13,7) = C(n, r), find n, r</h3>
<div class="model">C(13,5) + C(13,6) = C(14,6)
C(13,6) + C(13,7) = C(14,7)
C(14,6) + C(14,7) = C(15,7)      →  <b>n = 15, r = 7</b>
Check: 1,287 + 2·1,716 + 1,716 = 6,435 = C(15, 7)</div>
<p>(Since C(15, 8) = C(15, 7), r = 8 gives the same value; the answer in the notes is n = 15, r = 7.)</p>

<h3>Binomial theorem</h3>
<p>The values C(n, k) are called <b>binomial coefficients</b> because of their role in the binomial theorem. Two proofs: mathematical induction and a combinatorial argument (see textbook).</p>
<div class="model">(x + y)<sup>n</sup> = Σ<sub>k=0..n</sub> C(n, k) x<sup>k</sup> y<sup>n−k</sup>      (n + 1 terms)</div>
<ul>
  <li><b>(x + y)<sup>3</sup></b> = C(3,0)x<sup>0</sup>y<sup>3</sup> + C(3,1)x<sup>1</sup>y<sup>2</sup> + C(3,2)x<sup>2</sup>y<sup>1</sup> + C(3,3)x<sup>3</sup>y<sup>0</sup> = y<sup>3</sup> + 3xy<sup>2</sup> + 3x<sup>2</sup>y + x<sup>3</sup> (Week 1 p.75).</li>
  <li><b>Number of subsets of an n-element set:</b> there are C(n, k) subsets of size k; the total is Σ<sub>k=0..n</sub> C(n, k) = (1 + 1)<sup>n</sup> = <b>2<sup>n</sup></b> (Week 1 p.76).</li>
</ul>
<p class="note">(Not in the lecture notes: the coefficient of x<sup>3</sup>y<sup>2</sup> in (x + y)<sup>5</sup> is C(5, 3) = 10.)</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li>First ask: <b>does order matter?</b> Committee, hand of cards → C(n, r); ranking, passcode, podium → P(n, r) or n!. E.g., C(20, 3) = 1,140 whereas P(20, 3) = 6,840.</li>
  <li>For "refuse to serve together," <b>subtract the full committee count</b>: forbidden committees = (both feuding men + 1 other man) × women's choices = 5·10 = 50 (350 − 50 = 300). Subtracting only 5 or 35 gives 345 or 315 (wrong).</li>
  <li>In Pascal's identity, the upper index increases by 1: C(13,5) + C(13,6) = C(14,6), not 5 + 6 below. If a coefficient of 2 appears, combine in two steps.</li>
  <li>The binomial expansion has n + 1 terms (k = 0, …, n), and exponents sum to n in every term; C(n, 2) = n(n − 1)/2, not n(n − 1).</li>
  <li>By symmetry C(n, r) = C(n, n − r), C(20, 17) = C(20, 3) = 1,140; use the smaller lower index when computing.</li>
</ul></div>`;

  PT.content.concepts['1.4'] = [
    Q(`According to the distinction in the notes, which are treated as <b>combinations</b> and which as <b>permutations</b>? Select the correct matches.`,
      [`Fruit salad (apples, grapes, bananas): order irrelevant → combination`, `Safe code 472: order matters → permutation`,
       `Choosing a 3-person committee: permutation`, `Race finishing order: combination`], [0, 1],
      `Week 1 p.66: order irrelevant → combination; order matters → permutation. A committee is unordered (combination); a race ranking is a permutation.`),
    Q(`How many different committees of 3 can be formed from 20 people?`,
      [`1140`, `6840`, `190`, `60`], 0,
      `C(20, 3) = 20·19·18/(3·2·1) = 1,140 (Week 1 p.68). 6,840 = P(20, 3) is ordered selection; 190 = C(20, 2).`),
    Q(`What is the ratio P(n, r) / C(n, r)?`,
      [`r!`, `(n − r)!`, `n!`, `1`], 0,
      `C(n, r) = P(n, r)/r!: each group of r objects is counted in r! different orders inside P(n, r). E.g. P(20,3)/C(20,3) = 6,840/1,140 = 6 = 3!.`),
    Q(`From 5 women and 7 men, how many committees of 2 women and 3 men can be formed?`,
      [`350`, `45`, `792`, `4200`], 0,
      `C(5, 2)·C(7, 3) = 10·35 = 350 (Week 1 p.70). 45 = 10 + 35 adds instead of multiplying; 792 = C(12, 5) ignores gender; 4,200 = P(5,2)·P(7,3) uses ordered selection.`),
    Q(`In the same problem (5 women, 7 men; 2 women + 3 men), 2 of the men refuse to serve together. How many valid committees are there?`,
      [`300`, `345`, `315`, `30`], 0,
      `3-man groups containing both feuding men: C(2,2)·C(5,1) = 5 out of 35 → 30 valid male groups; × C(5,2) = 10 female groups → 300 (Week 1 p.70). 30 is only the number of male groups.`),
    Q(`What is C(20, 17)?`,
      [`1140`, `6840`, `20`, `3`], 0,
      `Symmetry: C(n, r) = C(n, n − r) → C(20, 17) = C(20, 3) = 1,140 (Week 1 p.71).`),
    Q(`By Pascal's identity, what does C(13, 5) + C(13, 6) equal?`,
      [`C(14, 6)`, `C(14, 5)`, `C(26, 11)`, `C(13, 11)`], 0,
      `Using C(n, r) = C(n − 1, r − 1) + C(n − 1, r) with n = 14, r = 6 gives C(14, 6) = 3,003 = 1,287 + 1,716. C(14, 5) would be 2,002.`),
    Q(`If C(13,5) + 2·C(13,6) + C(13,7) = C(n, r), what are n and r (with r ≤ n/2, matching the solution in the notes)?`,
      [`n = 15, r = 7`, `n = 15, r = 6`, `n = 14, r = 7`, `n = 27, r = 18`], 0,
      `Pascal twice: C(14,6) + C(14,7) = C(15,7) = 6,435 (Week 1 p.73). C(15,6) = 5,005; C(14,7) = 3,432. (C(15,8) is also 6,435 by symmetry.)`),
    Q(`By the binomial theorem, what is the expansion of (x + y)<sup>3</sup>?`,
      [`x<sup>3</sup> + 3x<sup>2</sup>y + 3xy<sup>2</sup> + y<sup>3</sup>`, `x<sup>3</sup> + y<sup>3</sup>`, `x<sup>3</sup> + 2x<sup>2</sup>y + 2xy<sup>2</sup> + y<sup>3</sup>`, `x<sup>3</sup> + 6x<sup>2</sup>y + 6xy<sup>2</sup> + y<sup>3</sup>`], 0,
      `Coefficients are C(3, 0) = 1, C(3, 1) = 3, C(3, 2) = 3, C(3, 3) = 1 (Week 1 p.75). x<sup>3</sup> + y<sup>3</sup> omits the cross terms.`),
    Q(`What is the total number of subsets of a 6-element set, Σ<sub>k=0..6</sub> C(6, k)?`,
      [`64`, `36`, `720`, `128`], 0,
      `From the binomial theorem with x = y = 1: Σ C(n, k) = (1 + 1)<sup>n</sup> = 2<sup>n</sup> → 2<sup>6</sup> = 64 (Week 1 p.76). 128 = 2<sup>7</sup>.`),
    Q(`How many terms are in the binomial expansion of (x + y)<sup>n</sup>?`,
      [`n`, `n + 1`, `2<sup>n</sup>`, `n!`], 1,
      `For k = 0, 1, …, n there are n + 1 terms in total (Week 1 p.74); (x + y)<sup>3</sup> has 4 terms.`),
    Q(`(Not in the lecture notes) What is the coefficient of x<sup>3</sup>y<sup>2</sup> in the expansion of (x + y)<sup>5</sup>?`,
      [`10`, `20`, `5`, `32`], 0,
      `The coefficient is C(5, 3) = C(5, 2) = 10. 32 = 2<sup>5</sup> is the sum of all coefficients.`),
    Q(`Which identities hold for every n?`,
      [`C(n, 0) = C(n, n) = 1`, `C(n, 1) = n`, `C(n, 2) = n(n − 1)`, `C(n, r) = C(n, r + 1)`], [0, 1],
      `Choosing none or all can each be done in 1 way; choosing 1 element can be done in n ways. C(n, 2) = n(n − 1)/2 (ordered P(n,2) is n(n−1)); symmetry C(n, r) = C(n, n − r) uses n − r, not r + 1.`),
    Q(`Why do we divide by r! in C(n, r) = P(n, r)/r!?`,
      [`Each group of r chosen objects was counted r! different ways in P(n, r)`, `Because n! is always larger than r!`, `Because the objects are identical`, `Because selection is with replacement`], 0,
      `When order does not matter, all r! permutations of the same r-element group correspond to a single combination; e.g., {a, b, c} gives 3! = 6 permutations.`)
  ];

  /* =================================================================== CHEATSHEET */
  PT.content.cheatsheet += `
<h2>Chapter 1a · Sample space, basic counting, permutations, combinations</h2>

<h3>1.1 Sample space and events</h3>
<div class="model">Event = subset of S · ∅ = null event · S<sup>c</sup> = ∅
EF = ∅  ⇔  mutually exclusive      E ⊂ F: if E occurs, F occurs
(E ∪ F)<sup>c</sup> = E<sup>c</sup>F<sup>c</sup>        (EF)<sup>c</sup> = E<sup>c</sup> ∪ F<sup>c</sup>      (DeMorgan: ∪ ↔ ∩)
(E ∪ F)G = EG ∪ FG      EF ∪ G = (E ∪ G)(F ∪ G)
Two dice: |S| = 36 · "sum is 7" = 6 outcomes · two coins: S = {HH, HT, TH, TT}
Exercise 1: two equal roots → E = {(a, b, c) | b<sup>2</sup> − 4ac = 0} ⊂ S, a ≠ 0</div>

<h3>1.2 Basic principle of counting</h3>
<div class="model">n<sub>1</sub> · n<sub>2</sub> · … · n<sub>r</sub>   (sequential stages: multiply; disjoint cases: add)
Plates 3 letters + 4 digits: 26³·10⁴ = 175,760,000 · no repeats: 26·25·24·10·9·8·7 = 78,624,000
0/1 functions: 2<sup>n</sup> · even 4-digit numbers (0,1,2,5,6,9): 60 + 96 = 156
Halloween (4, 5, 9): (a) 180 · (b) 5·6·10 = 300 · (c) 4·5·2<sup>9</sup> = 10,240 · (d) 4·5·(9 + 36 + 84) = 2,580</div>

<h3>1.3 Permutations</h3>
<table>
  <tr><th>Case</th><th>Formula</th><th>Example</th></tr>
  <tr><td>n distinct objects in order</td><td>n! (0! = 1)</td><td>9! = 362,880</td></tr>
  <tr><td>k ordered from n</td><td>P(n, k) = n!/(n − k)!</td><td>P(10, 3) = 720</td></tr>
  <tr><td>Identical objects (n<sub>1</sub>, …, n<sub>r</sub>)</td><td>n! / (n<sub>1</sub>! ··· n<sub>r</sub>!)</td><td>PEPPER 60 · chess 12,600</td></tr>
  <tr><td>Circle</td><td>(n − 1)!</td><td>Bridge (4 players): 3! = 6</td></tr>
  <tr><td>Groups kept together</td><td>(number of groups)! · ∏ (within group)!</td><td>4!·4!3!2!1! = 6,912; 6M / 4W separate: 6!4! = 17,280</td></tr>
</table>

<h3>1.4 Combinations and binomial theorem</h3>
<div class="model">C(n, r) = n! / (r!(n − r)!) = P(n, r)/r!      C(n, r) = C(n, n − r)
Pascal: C(n, r) = C(n − 1, r − 1) + C(n − 1, r)
C(20, 3) = 1,140 · C(5,2)C(7,3) = 350 · 2 feuding men: 30·10 = 300
C(13,5) + 2C(13,6) + C(13,7) = C(15, 7) = 6,435
(x + y)<sup>n</sup> = Σ<sub>k=0..n</sub> C(n, k) x<sup>k</sup> y<sup>n−k</sup> · Σ C(n, k) = 2<sup>n</sup> (number of subsets)</div>
`;
})();
