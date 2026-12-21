/* English translation of ../ch1b.js — keep logic in sync */
/* Chapter 1b · Multinomial coefficients (1.5), Integer solutions of equations (1.6), Mixed counting examples (1.7)
   Classic script (no ES modules). Appends to window.PT.content.
   Source: Week1 PDF p.77–106, Week2 PDF p.1–14 and p.24–41.
   Most formulas in the notes (Ross) are images; rewritten here in standard notation and flagged.
   Examples that have ONLY questions (no solutions) in the notes: subset identity (Week 2 p.34), Σ(−1)^i C(n,i)=0 (Week 2 p.35),
   10 married couples (Week 2 p.41; p.42 is the Chapter 2 cover). Their solutions are derived here and tagged "(not in the lecture notes)".
   All numbers are verified with node (closed-form + brute-force). */
(function () {
  const PT = window.PT;

  /* ===================================================================================================
     1.5 Multinomial coefficients
     =================================================================================================== */
  PT.content.summaries['1.5'] = `
<h2>1.5 Multinomial Coefficients</h2>
<p class="note">Lecture notes: Week 1 p.77–87; Week 2 p.1–4. Formulas are images in the notes; written here in standard (Ross) notation.</p>

<h3>Problem and solution idea</h3>
<p>A set of n <b>distinct</b> objects is to be divided into r <b>distinct</b> groups of respective sizes n<sub>1</sub>, n<sub>2</sub>, …, n<sub>r</sub> (with n<sub>1</sub> + … + n<sub>r</sub> = n). How many divisions are possible? Fill the groups sequentially and apply the <b>generalized basic counting principle</b>: C(n, n<sub>1</sub>) choices for the first group, for each of those C(n − n<sub>1</sub>, n<sub>2</sub>) choices for the second, and so on. The product telescopes:</p>
<div class="model">C(n, n<sub>1</sub>) · C(n − n<sub>1</sub>, n<sub>2</sub>) · … · C(n − n<sub>1</sub> − … − n<sub>r−1</sub>, n<sub>r</sub>)
   = n! / (n<sub>1</sub>! n<sub>2</sub>! … n<sub>r</sub>!)

Multinomial coefficient:  (n; n<sub>1</sub>, n<sub>2</sub>, …, n<sub>r</sub>) = n! / (n<sub>1</sub>! n<sub>2</sub>! … n<sub>r</sub>!),   n<sub>1</sub> + … + n<sub>r</sub> = n</div>
<p>Thus (n; n<sub>1</sub>,…,n<sub>r</sub>) is the number of divisions of n distinct objects into r distinct groups of sizes n<sub>1</sub>,…,n<sub>r</sub>. For r = 2, this reduces to C(n, k) = (n; k, n − k).</p>

<h3>Multinomial theorem</h3>
<div class="model">(x<sub>1</sub> + x<sub>2</sub> + … + x<sub>r</sub>)<sup>n</sup> = Σ (n; n<sub>1</sub>,…,n<sub>r</sub>) · x<sub>1</sub><sup>n<sub>1</sub></sup> x<sub>2</sub><sup>n<sub>2</sub></sup> … x<sub>r</sub><sup>n<sub>r</sub></sup></div>
<p>The sum runs over <b>all nonnegative integer vectors</b> (n<sub>1</sub>,…,n<sub>r</sub>) satisfying n<sub>1</sub> + … + n<sub>r</sub> = n. Example (not in the lecture notes): in (x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup>, the coefficient of x<sub>1</sub><sup>2</sup>x<sub>2</sub>x<sub>3</sub> is 4!/(2! 1! 1!) = 12; the sum of all coefficients (setting x<sub>i</sub> = 1) is 3<sup>4</sup> = 81.</p>

<h3>Worked examples in the notes</h3>
<table>
  <tr><th>Example</th><th>Setup</th><th>Result</th></tr>
  <tr><td>7 graduate students, 1 triple + 2 double hotel rooms (Week 1 p.80)</td><td>7!/(3! 2! 2!) = 5040/24</td><td><b>210</b></td></tr>
  <tr><td>Police: 10 officers → 5 street patrol, 2 full-time station, 3 reserve (Week 1 p.81)</td><td>10!/(5! 2! 3!) = 3,628,800/1440</td><td><b>2,520</b></td></tr>
  <tr><td>10 children, Team A and Team B of 5 each, different leagues (Week 1 p.82–83 a)</td><td>10!/(5! 5!)</td><td><b>252</b></td></tr>
  <tr><td>10 children, two unlabeled teams for basketball (b)</td><td>(10!/(5! 5!)) / 2!</td><td><b>126</b></td></tr>
</table>
<p><b>Why divide by 2!?</b> In (b) there are no "A" and "B" labels; the split {1,2,3,4,5} | {6,7,8,9,10} and its swap are the same partition. The count in (a) counted each partition 2! times, hence 252/2! = 126.</p>

<h3>Knockout tournament (n = 2<sup>m</sup> players), n = 8 (Week 1 p.84–87; Week 2 p.1–4)</h3>
<ul>
  <li><b>(a) First round:</b> splitting 8 players into 4 unordered pairings: 8!/(2<sup>4</sup> · 4!) = <b>105</b> pairings. Each match has 2 possible winners → <b>105 · 2<sup>4</sup> = 8!/4! = 1,680</b> possible "first-round outcomes." (Second method in the notes: choose 4 winners C(8,4), match 4 winners against 4 losers in 4! ways → 4!·C(8,4) = 8!/4! = 1,680.)</li>
  <li><b>(b) Entire tournament:</b> round 1 gives 8!/4!, round 2 gives 4!/2!, round 3 (final) gives 2!/1!. Product: (8!/4!)(4!/2!)(2!/1!) = <b>8! = 40,320</b>. In general, a tournament with n = 2<sup>m</sup> players has n! possible outcomes.</li>
</ul>
<div class="box"><b>Note:</b> in the lecture notes, 105 is only the number of <i>pairings</i>; because a "first-round outcome" includes the winners, the answer is 1,680 (Week 1 p.85).</div>

<h3>Labeled vs. unlabeled groups</h3>
<p>The formula treats groups as <b>distinct</b> (rooms, assignments, Team A/B). If k groups of the same size are <b>unlabeled</b>, divide by k!. Groups of different sizes are already distinguished by their sizes, so no extra division is needed. Example (not in the lecture notes): dividing 6 people into 3 labeled pairs gives 6!/(2!2!2!) = 90; unlabeled gives 90/3! = 15.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li>Σ n<sub>i</sub> must equal n; otherwise the multinomial coefficient is undefined.</li>
  <li>Writing C(n, n<sub>1</sub>)·C(n, n<sub>2</sub>)·… is wrong: the pool shrinks at every step (n − n<sub>1</sub>, …).</li>
  <li>If groups are labeled, do not divide; if k same-sized groups are unlabeled (like basketball teams), divide by k!.</li>
  <li>Do not confuse 105 (pairings), 1,680 (first-round outcomes with winners), and 8! (entire tournament).</li>
  <li>Multiply, do not add: the number of divisions is the <i>product</i> of C(·,·)'s, not their <i>sum</i>.</li>
</ul></div>
`;

  PT.content.concepts['1.5'] = [
    {
      q: 'In how many ways can 7 graduate students be assigned to 1 triple and 2 double hotel rooms (rooms are considered distinguishable)?',
      options: ['210', '105', '420', '5040'],
      answer: 0,
      explain: 'Multinomial coefficient: 7!/(3! 2! 2!) = 5040/24 = 210 (Week 1 p.80). 5,040 counts orderings; since order within rooms does not matter, divide by 3!·2!·2! = 24.',
      hint: 'First choose C(7,3) for the triple room, then C(4,2) from the remaining 4 for the first double room.'
    },
    {
      q: 'A city police department has 10 officers: 5 patrol the streets, 2 work full time at the station, and 3 are on reserve. How many divisions of the 10 officers into these 3 groups are possible?',
      options: ['2520', '417', '1,360,800', '1260'],
      answer: 0,
      explain: '10!/(5! 2! 3!) = 3,628,800/1,440 = 2,520 (Week 1 p.81). 417 = C(10,5)+C(10,2)+C(10,3) is an addition error; 1,360,800 = C(10,5)C(10,2)C(10,3) forgets to shrink the pool.'
    },
    {
      q: 'For n = 9, which of the following notations (n; n<sub>1</sub>, n<sub>2</sub>, n<sub>3</sub>) represent a <b>valid (defined)</b> multinomial coefficient? (More than one may be correct.)',
      options: ['(9; 3, 3, 3)', '(9; 4, 3, 2)', '(9; 5, 4, 1)', '(9; 4, 4, 2)'],
      answer: [0, 1],
      explain: 'By definition n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub> = n (Week 1 p.78). 3+3+3 = 9 and 4+3+2 = 9 are valid; 5+4+1 = 10 and 4+4+2 = 10 do not equal 9. The valid values are 1,680 and 1,260.'
    },
    {
      q: '10 children are divided into 5-person Team A and Team B (playing in different leagues) → 252 divisions. If they are divided into two unlabeled basketball teams, the answer is 126. Why?',
      options: [
        'Swapping the two teams gives the same partition, so 252 counted each partition 2! times; we divide by 2!',
        'Because the order of the 5 players within a basketball team matters',
        'Because 10!/(5! 5!) is invalid for unlabeled teams and C(10,5)/5 is used instead',
        'Because one team chooses a captain, eliminating half the divisions'
      ],
      answer: 0,
      explain: 'Without "A/B" labels, {1..5 | 6..10} and {6..10 | 1..5} are the same partition; (a) counted each partition 2! times: 252/2! = 126 (Week 1 p.83).'
    },
    {
      q: '(Not in the lecture notes; same logic as (b).) In how many ways can 6 people be divided into 3 unlabeled groups of 2 (3 pairs)?',
      options: ['15', '90', '45', '30'],
      answer: 0,
      explain: 'For labeled groups: 6!/(2!2!2!) = 90; since the 3 groups have equal size and are unlabeled, divide by 3! = 6: 90/6 = 15.'
    },
    {
      q: 'What is the coefficient of x<sub>1</sub><sup>2</sup> x<sub>2</sub> x<sub>3</sub> in the expansion of (x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup>? (Application not in the lecture notes; theorem on Week 1 p.79.)',
      options: ['12', '24', '6', '4'],
      answer: 0,
      explain: 'Multinomial theorem: coefficient is (4; 2, 1, 1) = 4!/(2! 1! 1!) = 24/2 = 12.'
    },
    {
      q: 'Which statements are true for the expansion of (x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup>? (More than one may be correct.)',
      options: [
        'The sum of the coefficients is 3<sup>4</sup> = 81 (by setting x<sub>i</sub> = 1)',
        'The coefficient of x<sub>1</sub><sup>4</sup> is (4; 4, 0, 0) = 1',
        'The expansion has C(6, 2) = 15 distinct terms',
        'The coefficient of x<sub>1</sub> x<sub>2</sub> x<sub>3</sub><sup>2</sup> is 24'
      ],
      answer: [0, 1, 2],
      explain: 'Setting x<sub>i</sub> = 1 gives (1+1+1)<sup>4</sup> = 81; x<sub>1</sub><sup>4</sup> has coefficient 4!/(4!0!0!) = 1; number of terms by Prop. 6.2 is C(4+3−1, 2) = 15. The fourth is false: 4!/(1!1!2!) = 12.'
    },
    {
      q: 'In an 8-player knockout tournament, how many <b>possible first-round outcomes</b> (who plays whom and who wins each match) are there? (Sample outcome: 1 beats 2, 3 beats 4, 5 beats 6, 7 beats 8.)',
      options: ['1680', '105', '40320', '840'],
      answer: 0,
      explain: 'Unordered pairings of 8 players: 8!/(2<sup>4</sup>·4!) = 105; each match has 2 possible winners → 105·2<sup>4</sup> = 1,680 = 8!/4! (Week 1 p.84–85). 105 counts pairings only.'
    },
    {
      q: 'In the 8-player knockout tournament, the results (pairings and winners) of the 4 first-round matches are given. How many outcomes are possible for the 2nd round (4 players remaining)?',
      options: ['12', '6', '24', '3'],
      answer: 0,
      explain: 'Unordered pairings of 4 players into 2 matches: 4!/(2²·2!) = 3; each match has 2 possible winners → 3·2² = 12 = 4!/2! (Week 1 p.87).',
      hint: 'General pattern: one round of k players yields k!/(k/2)! outcomes.'
    },
    {
      q: 'In an 8-player knockout tournament, how many complete tournament outcomes (specifying all rounds) are possible?',
      options: ['40320 = 8!', '1680', '2<sup>7</sup> = 128', '8!/4! · 4!/2! = 1680·12'],
      answer: 0,
      explain: 'Multiply across rounds: (8!/4!)(4!/2!)(2!/1!) = 8! = 40,320 (Week 1 p.87). In general an n = 2<sup>m</sup>-player tournament has n! outcomes. The last option covers only the first two rounds (20,160).'
    },
    {
      q: 'Which of the following is <b>equal</b> to C(n, k)?',
      options: ['(n; k, n − k)', '(n; k, k)', '(n; k, n)', '(n; 1, k, n − k)'],
      answer: 0,
      explain: 'For r = 2, (n; k, n − k) = n!/(k!(n−k)!) = C(n, k). In the others the lower numbers do not sum to n (or only do so when n = 2k) → undefined.'
    },
    {
      q: '6 students are split into three (distinguishable) groups of sizes 1, 2, and 3. Which expression gives the correct count (60)?',
      options: [
        'C(6,1) · C(5,2) · C(3,3)',
        'C(6,1) · C(6,2) · C(6,3)',
        'C(6,1) + C(5,2) + C(3,3)',
        '6!/(1 + 2 + 3)'
      ],
      answer: 0,
      explain: '6·10·1 = 60 = 6!/(1!2!3!) = 720/12. The second fails to shrink the pool, the third adds instead of multiplying, and the fourth divides by a sum instead of factorials.'
    },
    {
      q: '(Not in the lecture notes.) In the Week 1 p.80 example, if the two double rooms were <b>identical (indistinguishable)</b>, in how many ways could the 7 students be placed in 1 triple + 2 double rooms?',
      options: ['105', '210', '420', '35'],
      answer: 0,
      explain: 'The triple room is already distinguished by size; the two double rooms can be swapped → 210/2! = 105. Check: C(7,3) = 35 and splitting the remaining 4 into 2 unordered pairs gives 3 → 35·3 = 105.'
    },
    {
      q: '(Not in the lecture notes; generalizing knockout part (a).) In how many ways can 10 players be divided into 5 unordered pairs (matches)?',
      options: ['945', '113,400', '3,628,800', '4725'],
      answer: 0,
      explain: '10!/(2<sup>5</sup>·5!) = 3,628,800/(32·120) = 945. 10!/2<sup>5</sup> = 113,400 still counts the order of the 5 pairs (missing 5!); 3,628,800 = 10!.'
    }
  ];

  /* ===================================================================================================
     1.6 Integer solutions of equations
     =================================================================================================== */
  PT.content.summaries['1.6'] = `
<h2>1.6 Integer Solutions of Equations</h2>
<p class="note">Lecture notes: Week 1 p.88–97 (examples p.95–97, plus p.106); Week 2 p.5–14 (blackboard example Week 2 p.40). Formulas are images in the notes; written here in standard notation.</p>

<h3>Problem</h3>
<p>A lake has 4 types of fish (trout, catfish, bass, bluefish) and a total of 10 fish are caught. An outcome is a vector (x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>, x<sub>4</sub>); how many distinct outcomes are possible? In general, we count <b>ordered vector</b> solutions to:</p>
<div class="model">x<sub>1</sub> + x<sub>2</sub> + … + x<sub>r</sub> = n      (6.1)</div>
<p>Note that (1, 2) and (2, 1) are distinct solutions.</p>

<h3>Proposition 6.1 (positive solutions) and stars-and-bars</h3>
<p>Line up n zeros in a row. There are <b>n − 1 spaces</b> between adjacent zeros; choosing r − 1 of these spaces to place dividers sets x<sub>1</sub> = zeros before the first divider, x<sub>2</sub> = zeros between the first and second, …, x<sub>r</sub> = zeros after the last divider. Because each part contains at least 1 zero, the solution is <b>positive</b>. Example (n = 8, r = 3): <code>0.0000.000</code> ⇒ (x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>) = (1, 4, 3).</p>
<div class="model">Prop. 6.1:  x<sub>1</sub> + … + x<sub>r</sub> = n,  x<sub>i</sub> &gt; 0   ⇒   C(n − 1, r − 1) solutions</div>

<h3>Proposition 6.2 (nonnegative solutions)</h3>
<p>Under the substitution y<sub>i</sub> = x<sub>i</sub> + 1, nonnegative solutions of x<sub>1</sub> + … + x<sub>r</sub> = n correspond one-to-one to positive solutions of y<sub>1</sub> + … + y<sub>r</sub> = n + r. By Prop. 6.1:</p>
<div class="model">Prop. 6.2:  x<sub>1</sub> + … + x<sub>r</sub> = n,  x<sub>i</sub> ≥ 0   ⇒   C(n + r − 1, r − 1) solutions</div>

<h3>Worked examples in the notes</h3>
<table>
  <tr><th>Example</th><th>Setup</th><th>Result</th></tr>
  <tr><td>Fish: r = 4 types, total n = 10 (Week 1 p.94)</td><td>nonnegative → C(10 + 4 − 1, 3) = C(13, 3)</td><td><b>286</b></td></tr>
  <tr><td>x<sub>1</sub> + x<sub>2</sub> = 3, nonnegative (Week 1 p.95)</td><td>C(3 + 2 − 1, 1) = C(4, 1)</td><td><b>4</b>: (0,3), (1,2), (2,1), (3,0)</td></tr>
  <tr><td>Investor: $20,000, 4 investments, $1,000 units, all invested (Week 1 p.96)</td><td>x<sub>1</sub>+…+x<sub>4</sub> = 20, x<sub>i</sub> ≥ 0 → C(23, 3)</td><td><b>1,771</b></td></tr>
  <tr><td>Same, not all money need be invested (x<sub>5</sub> = reserve)</td><td>x<sub>1</sub>+…+x<sub>5</sub> = 20 → C(24, 4)</td><td><b>10,626</b></td></tr>
  <tr><td>How many terms in the multinomial expansion (x<sub>1</sub>+…+x<sub>r</sub>)<sup>n</sup>? (Week 1 p.97)</td><td>nonnegative solutions to n<sub>1</sub>+…+n<sub>r</sub> = n</td><td><b>C(n + r − 1, r − 1)</b></td></tr>
  <tr><td>8 identical blackboards, 4 schools: (a) unrestricted (b) ≥ 1 per school (Week 1 p.106; Week 2 p.40)</td><td>(a) nonnegative C(11, 3); (b) positive C(7, 3)</td><td>(a) <b>165</b>, (b) <b>35</b></td></tr>
</table>

<h3>Lower-bound variation (not in the lecture notes)</h3>
<p>With x<sub>i</sub> ≥ a<sub>i</sub>, shift via y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub>: the new sum is n − Σa<sub>i</sub> and we count y<sub>i</sub> ≥ 0. Example: x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 10 with x<sub>1</sub> ≥ 2, x<sub>2</sub> ≥ 1, x<sub>3</sub> ≥ 0 ⇒ y sum is 7, giving C(7 + 3 − 1, 2) = C(9, 2) = <b>36</b>.</p>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li>Do not mix up <b>positive</b> (x<sub>i</sub> &gt; 0 ⇒ C(n − 1, r − 1)) and <b>nonnegative</b> (x<sub>i</sub> ≥ 0 ⇒ C(n + r − 1, r − 1)). "At least 1" means positive; "possibly 0" means nonnegative.</li>
  <li>For r variables, the bottom index is <b>r − 1</b> (not r).</li>
  <li>Distributing <b>identical</b> objects is an integer-solution problem (8 identical boards → C(11, 3) = 165); <b>distinct</b> objects use the product rule such as 4<sup>8</sup>.</li>
  <li>"Need not distribute everything" ⇒ add a <i>slack</i> variable (r + 1 variables, equality).</li>
  <li>If n &lt; r, there are no positive solutions: C(n − 1, r − 1) = 0.</li>
</ul></div>
`;

  PT.content.concepts['1.6'] = [
    {
      q: 'How many <b>positive</b> integer solutions does x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 8 have?',
      options: ['21', '45', '56', '28'],
      answer: 0,
      explain: 'Proposition 6.1: C(n − 1, r − 1) = C(7, 2) = 21 (Week 1 p.91). 45 is the number of nonnegative solutions; 56 = C(8,3) and 28 = C(8,2) use the wrong formula.'
    },
    {
      q: 'How many <b>nonnegative</b> integer solutions does x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 8 have?',
      options: ['45', '21', '120', '36'],
      answer: 0,
      explain: 'Proposition 6.2: C(n + r − 1, r − 1) = C(10, 2) = 45 (Week 1 p.93). 21 is the number of positive solutions.'
    },
    {
      q: 'How is Proposition 6.2 derived from Proposition 6.1?',
      options: [
        'With y<sub>i</sub> = x<sub>i</sub> + 1, nonnegative solutions in x correspond 1-to-1 to positive solutions of y<sub>1</sub> + … + y<sub>r</sub> = n + r',
        'With y<sub>i</sub> = x<sub>i</sub> − 1, solutions map to positive solutions of y<sub>1</sub> + … + y<sub>r</sub> = n − r',
        'Each solution is counted r! times, so C(n + r − 1, r − 1) is divided by r!',
        'Variables with x<sub>i</sub> = 0 are dropped and Prop. 6.1 is applied to the remaining r − 1 variables'
      ],
      answer: 0,
      explain: 'In the notes (Week 1 p.92): y<sub>i</sub> = x<sub>i</sub> + 1 adds 1 to each variable, so the sum becomes n + r; Prop. 6.1 gives C(n + r − 1, r − 1). Solutions are ordered vectors, so there is no division by r!.'
    },
    {
      q: 'Lake Ticonderoga has 4 species of fish (trout, catfish, bass, bluefish) and 10 fish are caught. How many distinct outcome vectors (x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>, x<sub>4</sub>) are possible?',
      options: ['286', '84', '715', '1,048,576'],
      answer: 0,
      explain: 'Some species may have 0 fish caught → nonnegative solutions: C(10 + 4 − 1, 3) = C(13, 3) = 286 (Week 1 p.94). 84 = C(9,3) counts positive solutions; 4<sup>10</sup> = 1,048,576 counts ordered catch sequences.'
    },
    {
      q: 'An investor has $20,000 to invest among 4 possible investments in $1,000 units. If <b>all the money</b> must be invested, how many strategies are there?',
      options: ['1771', '10,626', '8855', '2024'],
      answer: 0,
      explain: 'x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> + x<sub>4</sub> = 20, x<sub>i</sub> ≥ 0 → C(23, 3) = 1,771 (Week 1 p.96). 10,626 is for when not all the money need be invested.'
    },
    {
      q: 'For the same investor, if not all the money <b>needs to be invested</b>, how many strategies are there?',
      options: ['10,626', '1771', '8855', '2024'],
      answer: 0,
      explain: 'Let x<sub>5</sub> be the uninvested reserve: x<sub>1</sub> + … + x<sub>5</sub> = 20, x<sub>i</sub> ≥ 0 → C(24, 4) = 10,626 (Week 1 p.96). Adding a variable changes both n + r − 1 and r − 1.'
    },
    {
      q: '8 identical blackboards are to be distributed among 4 schools; a school may receive none. How many distributions are possible?',
      options: ['165', '35', '65,536', '70'],
      answer: 0,
      explain: 'x<sub>1</sub> + … + x<sub>4</sub> = 8, x<sub>i</sub> ≥ 0 → C(11, 3) = 165 (Week 1 p.106; Week 2 p.40). 35 is when every school gets at least 1; 65,536 = 4<sup>8</sup> would be for distinct boards.'
    },
    {
      q: 'If the same 8 identical blackboards are distributed among 4 schools so that <b>each school receives at least 1</b>, how many distributions are possible?',
      options: ['35', '165', '70', '28'],
      answer: 0,
      explain: 'Positive solutions: C(8 − 1, 4 − 1) = C(7, 3) = 35 (Week 1 p.106). Equivalently, give 1 board to each school and distribute the remaining 4 freely: C(4 + 3, 3) = 35.'
    },
    {
      q: 'How many terms are in the multinomial expansion of (x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> + x<sub>4</sub>)<sup>6</sup>?',
      options: ['84', '4096', '120', '15'],
      answer: 0,
      explain: 'Terms correspond to nonnegative solutions of n<sub>1</sub> + … + n<sub>4</sub> = 6: C(6 + 4 − 1, 3) = C(9, 3) = 84 (Week 1 p.97). 4<sup>6</sup> = 4,096 is the number of uncollected ordered products.'
    },
    {
      q: 'In the divider notation for n = 8, r = 3, which positive solution corresponds to <code>00.0.00000</code> (8 zeros; dots mark chosen spaces)?',
      options: ['(2, 1, 5)', '(2, 2, 4)', '(1, 2, 5)', '(2, 1, 6)'],
      answer: 0,
      explain: 'Zeros before the first dot give x<sub>1</sub> = 2, between dots give x<sub>2</sub> = 1, after the second dot give x<sub>3</sub> = 5 (notation of Week 1 p.90: 0.0000.000 ⇒ (1, 4, 3)). Sum must be 8; (2,1,6) sums to 9.',
      hint: 'Count the zeros in each of the three segments separated by the dots.'
    },
    {
      q: '(Not in the lecture notes; lower-bound variation.) How many integer solutions satisfy x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 10 with x<sub>1</sub> ≥ 2, x<sub>2</sub> ≥ 1, x<sub>3</sub> ≥ 0?',
      options: ['36', '66', '45', '28'],
      answer: 0,
      explain: 'Set y<sub>1</sub> = x<sub>1</sub> − 2, y<sub>2</sub> = x<sub>2</sub> − 1 so the sum is 7 with y ≥ 0: C(7 + 3 − 1, 2) = C(9, 2) = 36. 66 = C(12, 2) ignores the lower bounds (x ≥ 0, sum 10); 45 = C(10, 2) and 28 = C(8, 2) come from mis-shifting.'
    },
    {
      q: 'How many <b>positive</b> integer solutions does x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 2 have?',
      options: ['0', '1', '3', '6'],
      answer: 0,
      explain: 'C(n − 1, r − 1) = C(1, 2) = 0: if each of the three variables is at least 1, their sum is at least 3 and cannot equal 2. There are C(4, 2) = 6 nonnegative solutions.'
    },
    {
      q: 'Which of the following statements are true? (More than one may be correct.)',
      options: [
        'There are C(11, 3) = 165 ways to distribute 8 identical blackboards among 4 schools (empty allowed)',
        '(Not in the lecture notes) There are 4<sup>8</sup> = 65,536 ways to distribute 8 <i>distinct</i> boards among 4 schools (each board goes to one school)',
        'For x<sub>1</sub> + x<sub>2</sub> = 3, (1, 2) and (2, 1) are different solutions; there are 4 nonnegative solutions',
        'The number of positive solutions to x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 8 is C(8, 3) = 56'
      ],
      answer: [0, 1, 2],
      explain: 'Identical objects → integer solutions (C(11,3)); distinct objects → 4 choices per object (4<sup>8</sup>). For x<sub>1</sub> + x<sub>2</sub> = 3: (0,3),(1,2),(2,1),(3,0) = 4 (Week 1 p.95). The fourth is false: positive solutions number C(7,2) = 21.'
    }
  ];

  /* ===================================================================================================
     1.7 Mixed counting examples
     =================================================================================================== */
  PT.content.summaries['1.7'] = `
<h2>1.7 Mixed Counting Examples</h2>
<p class="note">Lecture notes: Week 1 p.98–106; Week 2 p.24–41. Solutions in the notes are largely visual; numbers have been recomputed and verified.</p>

<h3>Toolkit</h3>
<div class="model">Product rule:   sequential choices → multiply
Addition:       disjoint cases → add
Complement:     desired = total − undesired
P(n, k) = n!/(n − k)!       C(n, k) = n!/(k!(n − k)!)</div>

<h3>Seating in a row: 3 boys, 3 girls (Week 1 p.98–99; Week 2 p.30–31)</h3>
<table>
  <tr><th>Part</th><th>Setup</th><th>Result</th></tr>
  <tr><td>(a) no restrictions</td><td>6!</td><td><b>720</b></td></tr>
  <tr><td>(b) boys sit together and girls sit together</td><td>2 (block order) · 3! · 3!</td><td><b>72</b></td></tr>
  <tr><td>(c) only the boys must sit together</td><td>boys block + 3 girls = 4 units: 4! · (3! inside block)</td><td><b>144</b></td></tr>
  <tr><td>(d) no two people of the same sex sit next to each other</td><td>BGBGBG or GBGBGB: 2 · 3! · 3! (notes: 6·3·2·2·1·1)</td><td><b>72</b></td></tr>
</table>

<h3>Halloween (Week 2 p.24–29)</h3>
<p>There are 11 children and 6 adults.</p>
<ul>
  <li><b>(e)</b> Each group has 3–5 people and must contain at least 1 adult and at least 1 child. Unrestricted: C(17,3) + C(17,4) + C(17,5) = 680 + 2,380 + 6,188 = 9,248. Children only: C(11,3) + C(11,4) + C(11,5) = 165 + 330 + 462 = 957. Adults only: C(6,3) + C(6,4) + C(6,5) = 20 + 15 + 6 = 41. Answer (complement): 9,248 − 957 − 41 = <b>8,250</b>.</li>
  <li><b>(f)</b> 1st, 2nd, and 3rd place certificates (order matters, partial permutation): 11 · 10 · 9 = P(11, 3) = <b>990</b>.</li>
  <li><b>(g)</b> A ranking for every child (no ties): 11! = <b>39,916,800</b>.</li>
</ul>

<h3>Committee: 8 women, 6 men; 3 men + 3 women (Week 1 p.100–101; Week 2 p.32–33)</h3>
<p>Unrestricted total: C(8,3)·C(6,3) = 56·20 = 1,120.</p>
<ul>
  <li><b>(a) 2 men refuse to serve together:</b> C(8,3)C(4,3) + C(8,3)C(2,1)C(4,2) = 224 + 672 = <b>896</b> (neither serves + exactly one serves). By complement: 1,120 − 56·C(4,1) = 896.</li>
  <li><b>(b) 2 women refuse to serve together:</b> C(6,3)C(6,3) + C(2,1)C(6,2)C(6,3) = 400 + 600 = <b>1,000</b>.</li>
  <li><b>(c) 1 man and 1 woman refuse to serve together:</b> C(7,3)C(5,3) + C(7,2)C(5,3) + C(7,3)C(5,2) = 350 + 210 + 350 = <b>910</b>. By complement: 1,120 − C(7,2)C(5,2) = 1,120 − 210 = 910.</li>
</ul>

<h3>Lattice paths (Week 1 p.102–105; Week 2 p.36–39)</h3>
<p>From A to B, each step goes 1 right or 1 up; reaching B takes 4 right steps and 3 up steps. Each path is an arrangement of 4 r's and 3 u's:</p>
<div class="model">Number of paths = 7!/(4! 3!) = C(7, 3) = 35
Paths passing through a marked point (Week 1 p.104–105): A → circle: 4!/(2!2!) = 6;  circle → B: 3!/(2!1!) = 3  ⇒  6 · 3 = 18</div>

<h3>Subset identity (Week 2 p.34; only the question appears in the notes, no solution)</h3>
<p>In {1, …, n}: (a) the number of k-element subsets whose largest element is i is C(i − 1, k − 1) (choose i, then the other k − 1 elements from {1,…,i−1}). (b) Total k-element subsets is C(n, k). (c) Partitioning by largest element (i = k, …, n) yields:</p>
<div class="model">C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k − 1)</div>
<p>Numerical check: n = 7, k = 3 → C(2,2) + C(3,2) + C(4,2) + C(5,2) + C(6,2) = 1 + 3 + 6 + 10 + 15 = 35 = C(7,3). Another identity on Week 2 p.35: for n &gt; 0, Σ<sub>i=0</sub><sup>n</sup> (−1)<sup>i</sup> C(n, i) = 0 (e.g. n = 4: 1 − 4 + 6 − 4 + 1 = 0; from the binomial theorem (1 − 1)<sup>n</sup> = 0).</p>

<h3>10 married couples (Week 2 p.41; no solution in the notes → solution below is ours, not in the notes)</h3>
<ul>
  <li><b>(a)</b> Group of 6 with no married couple: choose which 6 couples contribute one person C(10,6) = 210, then choose 1 of the 2 spouses in each couple 2<sup>6</sup> = 64 ⇒ <b>13,440</b>.</li>
  <li><b>(b)</b> Also consisting of 3 men and 3 women: choose 3 men C(10,3) = 120; choose the 3 women from the 7 women not married to those men C(7,3) = 35 ⇒ <b>4,200</b>.</li>
</ul>

<div class="warnbox"><b>Exam traps</b>
<ul>
  <li>"Must sit together" ⇒ treat the group as <i>one block</i>, then multiply by the internal ordering of the block. In (b), also ×2 for the order of the two blocks.</li>
  <li>For "at least one …," the <b>complement</b> is usually shorter (Halloween (e): 9,248 − 957 − 41).</li>
  <li>Does order matter? Certificate rankings (990, 11!) are permutations; group selection (committees, 8,250) is combinations.</li>
  <li>When excluding a forbidden pair on a committee, split into disjoint cases "neither present" + "exactly one present," or subtract the "both present" count (giving 896, 1,000, 910).</li>
  <li>Lattice: choose positions of up-steps out of total steps (4+3): C(7,3). Passing through a waypoint ⇒ <b>multiply</b> the path counts of the two legs (18), do not add.</li>
</ul></div>
`;

  PT.content.concepts['1.7'] = [
    {
      q: 'In how many ways can 3 boys and 3 girls sit in a row with no restrictions?',
      options: ['720', '36', '12', '120'],
      answer: 0,
      explain: 'Arranging 6 distinct people in a row: 6! = 720 (Week 1 p.98–99).'
    },
    {
      q: 'In how many ways can 3 boys and 3 girls sit in a row if <b>all boys sit together and all girls sit together</b>?',
      options: ['72', '36', '144', '720'],
      answer: 0,
      explain: 'Two blocks (boys, girls) can be ordered in 2 ways; boys within their block in 3!, girls in 3!: 2·3!·3! = 72 (Week 1 p.99). Forgetting the factor of 2 for block order gives 36.'
    },
    {
      q: 'In how many ways can 3 boys and 3 girls sit in a row if <b>only the boys</b> must sit together (no restriction on the girls)?',
      options: ['144', '72', '24', '720'],
      answer: 0,
      explain: '1 boys-block + 3 girls = 4 units: 4!; within the boys block 3! → 4!·3! = 144 (Week 1 p.99).',
      hint: 'Treat the block of boys as a single object.'
    },
    {
      q: 'In how many ways can 3 boys and 3 girls sit in a row if <b>no two people of the same sex sit next to each other</b>?',
      options: ['72', '144', '36', '720'],
      answer: 0,
      explain: 'The pattern must be BGBGBG or GBGBGB: 2·3!·3! = 72 (notes write 6·3·2·2·1·1 = 72, Week 1 p.99). Arrange boys (3!), arrange girls (3!), 2 patterns.'
    },
    {
      q: 'Halloween (e): 11 children and 6 adults; each group has 3–5 people and must include at least one adult and at least one child. How many groups are possible?',
      options: ['8250', '9248', '8291', '9207'],
      answer: 0,
      explain: 'Unrestricted 9,248; children-only 957; adults-only 41 → 9,248 − 957 − 41 = 8,250 (Week 2 p.25). 8,291 subtracts only children-only groups; 9,207 subtracts only adults-only groups.'
    },
    {
      q: 'Halloween (f): 1st, 2nd, and 3rd place certificates are awarded to the 11 children who collect the most candy. How many outcomes are possible?',
      options: ['990', '165', '1331', '39,916,800'],
      answer: 0,
      explain: 'Order matters (partial permutation): 11·10·9 = 990 (Week 2 p.27). C(11,3) = 165 ignores order; 11<sup>3</sup> lets the same child win multiple prizes.'
    },
    {
      q: 'Halloween (g): Every child receives a certificate with their name and rank (no ties). How many outcomes are possible?',
      options: ['11! = 39,916,800', '990', '11<sup>11</sup>', 'C(11, 3) = 165'],
      answer: 0,
      explain: 'Ranking all 11 children: 11! = 39,916,800 (Week 2 p.29).'
    },
    {
      q: 'A committee of 3 men and 3 women is formed from 8 women and 6 men. <b>2 men refuse to serve together</b>. How many committees are possible?',
      options: ['896', '1120', '224', '672'],
      answer: 0,
      explain: 'C(8,3)C(4,3) + C(8,3)C(2,1)C(4,2) = 224 + 672 = 896 (Week 1 p.101). 1,120 is unrestricted; 224 is only the "neither serves" case.'
    },
    {
      q: 'In the same committee problem, suppose instead that <b>2 women refuse to serve together</b>. How many committees are possible?',
      options: ['1000', '1120', '400', '600'],
      answer: 0,
      explain: 'C(6,3)C(6,3) + C(2,1)C(6,2)C(6,3) = 400 + 600 = 1,000 (Week 1 p.101). By complement: 1,120 − 20·C(6,1) = 1,000.'
    },
    {
      q: 'In the same committee problem, suppose <b>1 man and 1 woman refuse to serve together</b>. How many committees are possible?',
      options: ['910', '1120', '210', '350'],
      answer: 0,
      explain: 'Three disjoint cases: neither serves C(7,3)C(5,3) = 350, only the woman serves C(7,2)C(5,3) = 210, only the man serves C(7,3)C(5,2) = 350 → 910 (Week 1 p.101). Complement: 1,120 − C(7,2)C(5,2) = 1,120 − 210.'
    },
    {
      q: 'Which of the following are <b>valid</b> ways to count part (a) of the committee problem (2 men cannot serve together, answer 896)? (More than one may be correct.)',
      options: [
        'C(8,3)·C(6,3) − C(8,3)·C(4,1)',
        'C(8,3)·C(4,3) + C(8,3)·C(2,1)·C(4,2)',
        'C(8,3)·C(4,3)',
        'C(8,3)·C(6,3) − C(8,3)·C(2,2)'
      ],
      answer: [0, 1],
      explain: 'The first uses the complement: committees with both men pick the third man from 4 → 56·4 = 224, 1,120 − 224 = 896. The second sums disjoint cases. The third counts only "neither serves" (224); the fourth subtracts only 56 (1,064).'
    },
    {
      q: 'On a grid, we travel from A to B by taking steps of 1 right or 1 up; reaching B requires 4 steps right and 3 steps up. How many paths are there?',
      options: ['35', '70', '12', '5040'],
      answer: 0,
      explain: 'Each path is an ordering of 4 r\'s and 3 u\'s: 7!/(4!3!) = C(7,3) = 35 (Week 1 p.103). 70 = C(8,4) uses the wrong number of steps.'
    },
    {
      q: 'On the same grid (4 right, 3 up), how many paths from A to B pass through the marked point located 2 steps right and 2 steps up from A?',
      options: ['18', '17', '9', '35'],
      answer: 0,
      explain: 'A → circle: 4!/(2!2!) = 6; circle → B (2 right, 1 up): 3!/(2!1!) = 3; by the basic counting principle, 6·3 = 18 (Week 1 p.105). 9 = 6+3 adds instead of multiplying.'
    },
    {
      q: '(Only the question is in the notes; solution is ours.) In {1, …, n}, how many k-element subsets have <b>largest element i</b>? Example: how many for k = 3, i = 5?',
      options: ['C(i − 1, k − 1); 6 for k = 3, i = 5', 'C(i, k); 10 for k = 3, i = 5', 'i · C(i − 1, k − 1); 30 for k = 3, i = 5', 'C(i − 1, k); 4 for k = 3, i = 5'],
      answer: 0,
      explain: 'i is in the subset and is largest; choosing the other k − 1 elements from {1,…,i−1} takes C(i − 1, k − 1) ways. For k = 3, i = 5: C(4,2) = 6 ({1,2,5},{1,3,5},{1,4,5},{2,3,5},{2,4,5},{3,4,5}).'
    },
    {
      q: '(Only the question is in the notes.) In the previous problem, partitioning by the largest element i (i = k, …, n) yields which identity?',
      options: [
        'C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k − 1)',
        'C(n, k) = Σ<sub>i=1</sub><sup>n</sup> C(i, k)',
        'C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i, k − 1)',
        'C(n, k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k)'
      ],
      answer: 0,
      explain: 'Every k-element subset has a unique largest element i; summing over these disjoint classes gives C(n, k). Check (n = 3, k = 2): C(1,1) + C(2,1) = 1 + 2 = 3 = C(3,2). The others give 4, 5, and 1.'
    },
    {
      q: 'For n &gt; 0, what does Σ<sub>i=0</sub><sup>n</sup> (−1)<sup>i</sup> C(n, i) equal (Week 2 p.35)? Check with n = 5.',
      options: ['0', '1', '2<sup>n</sup>', '−1'],
      answer: 0,
      explain: 'For n = 5: 1 − 5 + 10 − 10 + 5 − 1 = 0. By the binomial theorem, (1 − 1)<sup>n</sup> = 0; equivalently, there are equally many even-sized and odd-sized subsets (solution not in the notes).'
    },
    {
      q: '(Only the question is in the notes; solution is ours.) From 10 married couples, how many ways can a group of 6 people be chosen containing <b>no married couple</b>?',
      options: ['13,440', '210', '38,760', '6720'],
      answer: 0,
      explain: 'Choose 6 couples C(10,6) = 210, and 1 of the 2 people from each couple 2<sup>6</sup> = 64 → 13,440. 38,760 = C(20,6) is unrestricted; 6,720 is half the answer.'
    },
    {
      q: '(Only the question is in the notes; solution is ours.) From 10 married couples, how many ways can a group of <b>3 men and 3 women</b> be chosen containing no married couple?',
      options: ['4200', '13,440', '14,400', '2100'],
      answer: 0,
      explain: 'Choose 3 men C(10,3) = 120; choose the 3 women from the 7 women not married to those men C(7,3) = 35 → 4,200. 14,400 = 120·120 fails to exclude spouses.'
    }
  ];

  /* ===================================================================================================
     Cheatsheet section
     =================================================================================================== */
  PT.content.cheatsheet += `
    <h2>Chapter 1b · Multinomial, integer solutions, mixed counting</h2>
    <h3>1.5 Multinomial</h3>
    <div class="model">(n; n<sub>1</sub>,…,n<sub>r</sub>) = n! / (n<sub>1</sub>! … n<sub>r</sub>!),   Σ n<sub>i</sub> = n
(x<sub>1</sub>+…+x<sub>r</sub>)<sup>n</sup> = Σ (n; n<sub>1</sub>,…,n<sub>r</sub>) x<sub>1</sub><sup>n<sub>1</sub></sup>…x<sub>r</sub><sup>n<sub>r</sub></sup>
Unlabeled, k equal-sized groups: ÷ k!        r = 2: C(n, k) = (n; k, n − k)</div>
    <table>
      <tr><th>Example</th><th>Result</th></tr>
      <tr><td>7 students, 3+2+2 rooms</td><td>7!/(3!2!2!) = 210</td></tr>
      <tr><td>10 officers, 5/2/3</td><td>10!/(5!2!3!) = 2,520</td></tr>
      <tr><td>10 children, Team A–B / 2 unlabeled teams</td><td>252 / 126</td></tr>
      <tr><td>8 players: pairings / 1st round / full tournament</td><td>105 / 8!/4! = 1,680 / 8! = 40,320</td></tr>
    </table>
    <h3>1.6 Integer solutions x<sub>1</sub>+…+x<sub>r</sub> = n</h3>
    <table>
      <tr><td>Positive (x<sub>i</sub> &gt; 0), Prop. 6.1</td><td><b>C(n − 1, r − 1)</b></td></tr>
      <tr><td>Nonnegative (x<sub>i</sub> ≥ 0), Prop. 6.2</td><td><b>C(n + r − 1, r − 1)</b></td></tr>
      <tr><td>Lower bound x<sub>i</sub> ≥ a<sub>i</sub> (not in the lecture notes)</td><td>replace n with n − Σa<sub>i</sub>, nonnegative formula</td></tr>
      <tr><td>Number of terms in (x<sub>1</sub>+…+x<sub>r</sub>)<sup>n</sup></td><td>C(n + r − 1, r − 1)</td></tr>
      <tr><td>Fish 4 types 10 total / invest $20k in 4 options</td><td>286 / 1,771 (with reserve 10,626)</td></tr>
      <tr><td>8 identical boards, 4 schools: unrestricted / ≥ 1</td><td>165 / 35</td></tr>
    </table>
    <h3>1.7 Mixed counting</h3>
    <table>
      <tr><td>3B+3G row: (a) (b) (c) (d)</td><td>720 · 72 · 144 · 72</td></tr>
      <tr><td>Halloween (e) (f) (g)</td><td>8,250 · 990 · 11! = 39,916,800</td></tr>
      <tr><td>Committee (8W,6M; 3M+3W) (a) (b) (c)</td><td>896 · 1,000 · 910 (total 1,120)</td></tr>
      <tr><td>Lattice A→B (4 right, 3 up) / via waypoint</td><td>C(7,3) = 35 / 6·3 = 18</td></tr>
      <tr><td>Subset identity (no solution in notes)</td><td>C(n,k) = Σ<sub>i=k</sub><sup>n</sup> C(i − 1, k − 1)</td></tr>
      <tr><td>10 couples, 6 people, no couple / 3M+3W (no solution in notes)</td><td>C(10,6)·2<sup>6</sup> = 13,440 / C(10,3)·C(7,3) = 4,200</td></tr>
    </table>
  `;
})();
