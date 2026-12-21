/* English translation of ../counting-adv.js — keep logic in sync */
/* Topic 1.5–1.7 · Advanced counting: multinomial, integer solutions, seating restrictions, lattice paths.
   Lecture notes: 1.5 Week 1 p.77–87; Week 2 p.1–4 · 1.6 Week 1 p.88–97, p.106; Week 2 p.5–14, p.40 · 1.7 Week 1 p.98–106; Week 2 p.24–41.

   Drills (id/topic exact match with ns.js):
   1) multinomial   (1.5)  partition into labeled groups  n!/(n1!…nr!)            [notes: hotel rooms 210, police 2520]
                           unlabeled equal-size groups    (n!/(s!)^k)/k!           [notes: 252 → 126]
                           pairings (2m)!/(2^m m!) and first round with winners (2m)!/m!  [notes: 8 players → 105, 1680]
   2) int-solutions (1.6)  x1+…+xr=n: nonnegative C(n+r−1,r−1), positive C(n−1,r−1), lower bounds (subtract Σai from n),
                           "at most" (slack variable) C(n+r,r); stars-and-bars visual   [notes: x1+x2=3 → 4; investor 1771 / 10626;
                           blackboards 165 / 35; terms in multinomial expansion]
   3) seating       (1.7)  g men + b women in a row: (a) n!  (b) 2·g!·b!  (c) (b+1)!·g!  (d) {2,1,0}·g!·b!   [notes: 3M3W 720/72/144/72]
                           married couples: (a) C(N,k)·2^k  (b) C(N,j)·C(N−j,j) (k=2j)  [Week 2 p.41 only states question; solution "not in the lecture notes"]
   4) lattice-paths (1.7)  A→B: C(c+r,c); through P: C(px+py,px)·C(c−px+r−py, c−px); avoiding = total − through   [notes: 35, 18]

   Quality gates: rejection sampling (throw after ≤400 attempts) · small/readable numbers · every answer via TWO separate methods:
     multinomial: closed form ≡ letter-sequence DP ≡ sequential binomial product / "smallest element" count / (2m−1)!! product
     int-solutions: C(·,·) ≡ variable-by-variable DP (including lower bounds / ≤)
     seating (row): closed form ≡ enumeration of all n! permutations (n ≤ 8) ; (couples) ≡ enumeration of all k-subsets
     lattice: C(·,·) ≡ grid DP (DP with blocked node for "avoiding")
   NO probability; independence is not used. No Math.random — only the provided rng.

   Exposed for tests (on PT.drills[id]):
     multinomial: NOTES, build(spec), gen(rng), calc(spec), brute(spec)
     int-solutions: NOTES, build(spec), gen(rng), closed(r,n,lo,atMost), dp(r,n,lo,atMost), brute(r,n,lo,atMost)
     seating: NOTES, build(spec), gen(rng,opts), rowCalc(g,b,T), rowEnum(g,b), coupleCalc(N,j), coupleEnum(N,j)
     lattice-paths: NOTES, build(spec), gen(rng), calc(spec), dpPaths(cols,rows,blocked), brute(spec)
   Every number step has `key` ('res' = final result, 'mid' = intermediate value) and exercise.data.results (array of strings). */
(function () {
  const PT = window.PT;
  const K = PT.comb;
  const sub = (t) => `<sub>${t}</sub>`;
  const sup = (t) => `<sup>${t}</sup>`;
  const fm = (x) => K.fmt(x);
  const fa = (n) => K.fact(n);
  const sumA = (a) => a.reduce((x, y) => x + y, 0);
  const NUM = (x) => (typeof x === 'bigint' ? x : BigInt(x));

  // Single-answer choice: distractors with the SAME numeric value (val) as the right answer and 0-valued ones are dropped.
  function mkOptions(rng, correct, wrongs, want) {
    want = want || 3;
    const seen = new Set([correct.html]);
    const ok = [];
    for (const w of wrongs) {
      if (w.val !== undefined && (w.val === correct.val || w.val === 0n)) continue;
      if (seen.has(w.html)) continue;
      seen.add(w.html);
      ok.push(w);
    }
    if (ok.length < 2) throw new Error('insufficient distractors');
    const pick = rng.shuffle(ok).slice(0, want);
    return [{ html: correct.html, correct: true }].concat(pick.map((w) => ({ html: w.html, correct: false })));
  }
  const NS = (prompt, fields, explain, extra) => Object.assign({ kind: 'number', prompt, fields, explain }, extra || {});
  const CS = (prompt, options, explain, extra) => Object.assign({ kind: 'choice', prompt, options, explain }, extra || {});
  const model = (h) => `<div class="model">${h}</div>`;
  const srcNote = (s) => (s ? `<p class="note">Lecture notes: ${s}</p>` : '');
  const resMatrix = (caption, corner, rowLabels, colLabels, cells, hlRows) => ({
    type: 'matrix', caption, corner, rowLabels, colLabels, cells,
    cls: hlRows ? cells.map((row, i) => row.map(() => (hlRows.includes(i) ? 'hl' : ''))) : undefined,
  });

  // ====================================================================================================
  // 1) multinomial · 1.5
  // ====================================================================================================
  const M_CTX = [
    { noun: 'students', names: ['Project A', 'Project B', 'Project C', 'Project D'] },
    { noun: 'officers', names: ['street patrol', 'station full-time', 'reserve', 'traffic'] },
    { noun: 'technicians', names: ['Shift 1', 'Shift 2', 'Shift 3', 'Shift 4'] },
    { noun: 'passengers', names: ['Car 1', 'Car 2', 'Car 3', 'Car 4'] },
  ];
  const MNOTES = [
    {
      kind: 'labeled', n: 7, ks: [3, 2, 2], names: ['Triple room', 'Double room 1', 'Double room 2'], src: 'Week 1 p.80',
      stmt: '<p>7 graduate students are to be assigned to 1 triple and 2 double hotel rooms during a conference. How many different room assignments are possible? <span class="muted">(The rooms are distinguishable.)</span></p>',
    },
    {
      kind: 'labeled', n: 10, ks: [5, 2, 3], names: ['Street patrol', 'Station full-time', 'Station reserve'], src: 'Week 1 p.81',
      stmt: '<p>The police department of a small city consists of 10 officers. Department policy requires 5 officers to patrol the streets, 2 officers to work full-time at the station, and 3 officers to be on reserve at the station. How many different divisions of the 10 officers into these 3 groups are possible?</p>',
    },
    {
      kind: 'unlabeled', n: 10, k: 2, s: 5, src: 'Week 1 p.82–83',
      stmt: '<p>(a) Ten children are to be divided into team A and team B of 5 children each; team A will play in one league and team B in another. How many different divisions are possible?</p><p>(b) To play basketball on a playground, 10 children are divided into two teams of 5 (no A/B labels). How many different divisions are possible?</p>',
    },
    { kind: 'pairing', m: 4, src: 'Week 1 p.84–87; Week 2 p.1–4' },
  ];

  // --- second methods
  function wordsDP(ks) { // number of length-n sequences with ks[i] copies of letter i (= person→group assignments)
    const memo = new Map();
    const f = (c) => {
      const key = c.join(',');
      if (memo.has(key)) return memo.get(key);
      if (sumA(c) === 0) return 1n;
      let s = 0n;
      for (let i = 0; i < c.length; i++) if (c[i] > 0) { c[i]--; s += f(c); c[i]++; }
      memo.set(key, s);
      return s;
    };
    return f(ks.slice());
  }
  const smallestPath = (n, s, k) => { // "pick the group containing the smallest remaining element"
    let r = 1n;
    for (let j = 0; j < k; j++) r *= K.C(n - j * s - 1, s - 1);
    return r;
  };
  const oddProduct = (m) => { let r = 1n; for (let i = 1; i <= m; i++) r *= BigInt(2 * i - 1); return r; };

  function mCalc(spec) {
    if (spec.kind === 'labeled') {
      const t = K.multinomial(spec.n, spec.ks);
      if (t !== wordsDP(spec.ks)) throw new Error('multinomial: DP mismatch');
      return { total: t, results: [t] };
    }
    if (spec.kind === 'unlabeled') {
      const L = K.multinomial(spec.n, new Array(spec.k).fill(spec.s));
      const U = L / fa(spec.k);
      if (L % fa(spec.k) !== 0n || U !== smallestPath(spec.n, spec.s, spec.k)) throw new Error('unlabeled split: second method mismatch');
      return { L, U, results: [L, U] };
    }
    const m = spec.m;
    const ordered = K.multinomial(2 * m, new Array(m).fill(2));
    const pairs = ordered / fa(m);
    const round1 = pairs * (1n << BigInt(m));
    if (pairs !== oddProduct(m) || round1 !== K.C(2 * m, m) * fa(m)) throw new Error('pairing: second method mismatch');
    return { ordered, pairs, round1, results: [pairs, round1] };
  }
  // for tests only: pure enumeration
  function mBrute(spec) {
    if (spec.kind === 'labeled') {
      const { n, ks } = spec;
      const r = ks.length;
      const cnt = new Array(r).fill(0);
      let out = 0;
      (function rec(i) {
        if (i === n) { if (cnt.every((c, g) => c === ks[g])) out++; return; }
        for (let g = 0; g < r; g++) { if (cnt[g] >= ks[g]) continue; cnt[g]++; rec(i + 1); cnt[g]--; }
      })(0);
      return [BigInt(out)];
    }
    if (spec.kind === 'unlabeled') {
      const { n, k, s } = spec;
      const cnt = new Array(k).fill(0);
      let lab = 0, unl = 0;
      (function rec(i, used) { // used = groups opened so far (restricted growth → unlabeled partition)
        if (i === n) { if (cnt.every((c) => c === s)) unl++; return; }
        for (let g = 0; g < Math.min(k, used + 1); g++) { if (cnt[g] >= s) continue; cnt[g]++; rec(i + 1, Math.max(used, g + 1)); cnt[g]--; }
      })(0, 0);
      const c2 = new Array(k).fill(0);
      (function rec(i) {
        if (i === n) { lab++; return; }
        for (let g = 0; g < k; g++) { if (c2[g] >= s) continue; c2[g]++; rec(i + 1); c2[g]--; }
      })(0);
      return [BigInt(lab), BigInt(unl)];
    }
    const m = spec.m;
    let pairs = 0;
    (function rec(left) {
      if (!left.length) { pairs++; return; }
      for (let j = 1; j < left.length; j++) rec(left.filter((_, t) => t !== 0 && t !== j));
    })(Array.from({ length: 2 * m }, (_, i) => i));
    return [BigInt(pairs), BigInt(pairs) * (1n << BigInt(m))];
  }

  function groupsRows(names, ks, seq, shown) {
    return {
      type: 'matrix', caption: 'Groups filled sequentially', corner: 'Group', rowLabels: names,
      colLabels: ['Size', 'Number of choices', 'Remaining'],
      cells: ks.map((k, i) => [k, i < shown ? `C(${seq[i].rem}, ${k}) = ${seq[i].c}` : '?', i < shown ? seq[i].rem - k : '?']),
    };
  }

  function buildLabeled(spec, rng) {
    const { n, ks } = spec;
    const r = ks.length;
    const names = spec.names;
    const t = mCalc(spec).total;
    let rem = n, prod = 1n;
    const seq = ks.map((k) => { const c = K.C(rem, k); const o = { rem, k, c }; prod *= c; rem -= k; return o; });
    if (prod !== t) throw new Error('sequential binomial product mismatch');
    const den = ks.map((k) => `${k}!`).join('·');
    const ctx = spec.noun ? spec.noun : 'people';
    const stmt = spec.stmt || `<p><b>${n}</b> ${ctx} are to be divided into ${r} distinct groups: ${names.map((nm, i) => `${nm}: <b>${ks[i]}</b>`).join(', ')}. The groups are distinguishable (labeled), and each person enters exactly one group. How many different divisions are possible?</p>`;
    const steps = [];
    steps.push(CS(
      '<b>Setup.</b> The groups are labeled and their sizes are fixed. Which expression gives the number of divisions?',
      mkOptions(rng,
        { html: `${n}!/(${den})`, val: t },
        [
          { html: `${n}!`, val: fa(n) },
          { html: `C(${n}, ${ks[0]})`, val: K.C(n, ks[0]) },
          { html: `${r}${sup(n)}`, val: BigInt(r) ** BigInt(n) },
          { html: `${n}!·${den}`, val: fa(n) * ks.reduce((a, k) => a * fa(k), 1n) },
        ]),
      `Multinomial coefficient: the number of divisions of n items into <b>labeled</b> groups of sizes n${sub('1')}, …, n${sub('r')} is n!/(n${sub('1')}!·…·n${sub('r')}!). Here ${n}!/(${den}).`,
      { hint: 'Either choose groups sequentially (product of C(remaining, size)) or divide n! orderings by within-group orderings.', viz: groupsRows(names, ks, seq, 0) },
    ));
    const fields = seq.slice(0, r - 1).map((o, i) => ({ label: `${names[i]}: C(${o.rem}, ${o.k})`, answer: o.c }));
    steps.push(NS(
      `<b>Sequential selection.</b> Fill the groups one by one: first choose ${ks[0]} out of ${n} for the first group, then the second group from the remaining people, etc. The last group takes the remaining people (1 way). Enter the number of choices at each step.`,
      fields,
      seq.slice(0, r - 1).map((o, i) => `${names[i]}: C(${o.rem}, ${o.k}) = <b>${fm(o.c)}</b>`).join('<br>') + `<br>Last group: C(${seq[r - 1].rem}, ${seq[r - 1].k}) = 1.`,
      { hint: 'C(n, k) = n!/(k!(n−k)!). Remaining people after selection = n − k.', key: 'mid', viz: groupsRows(names, ks, seq, r) },
    ));
    steps.push(NS(
      '<b>Result.</b> Basic principle of counting: multiply the step counts (equivalently n!/(n<sub>1</sub>!·…·n<sub>r</sub>!)). How many divisions are there?',
      [{ label: 'Number of divisions', answer: t }],
      `${seq.map((o) => fm(o.c)).join(' × ')} = <b>${fm(t)}</b>. The same result comes from ${n}!/(${den}) = ${fm(fa(n))}/${fm(ks.reduce((a, k) => a * fa(k), 1n))}.`,
      { hint: `${n}! = ${fm(fa(n))}`, key: 'res', viz: { type: 'html', html: model(`${n}! / (${den}) = ${fm(t)}`) } },
    ));
    steps.push(CS(
      `<b>Interpretation.</b> What do the k! factors in the denominator of ${n}!/(${den}) eliminate?`,
      mkOptions(rng,
        { html: 'The ordering of members within each group: order inside a group does not matter' },
        [
          { html: 'The ordering of the groups themselves (since groups are labeled, they are already distinct)' },
          { html: 'Empty groups' },
          { html: 'Distinguishing between equal-sized groups' },
        ]),
      `n! counts all orderings of the people; reading the first ${ks[0]}, … as the respective groups counts every within-group k! ordering as the same division → divide by each k!. Because groups are labeled, we do not divide by the ordering of groups.`,
    ));
    return {
      title: 'Multinomial coefficient · partition into labeled groups',
      statement: stmt + srcNote(spec.src),
      viz: groupsRows(names, ks, seq, 0),
      steps,
      data: { results: [t.toString()] },
      solution: `<b>${n}!/(${den}) = ${fm(t)}</b> distinct divisions.`,
    };
  }

  function buildUnlabeled(spec, rng) {
    const { n, k, s } = spec;
    const c = mCalc(spec);
    const kf = fa(k);
    const lbl = ['A', 'B', 'C', 'D'].slice(0, k);
    const stmt = spec.stmt || `<p><b>${n}</b> children are to be divided into <b>${k}</b> groups of ${s} children each.</p>
      <p>(a) The groups are labeled (groups ${lbl.join(', ')}, each playing in a different league): how many divisions are possible?</p>
      <p>(b) No labels; only the “partition into ${k} groups” matters: how many divisions are possible?</p>`;
    const grp = (perm) => perm.map((g) => `{${Array.from({ length: s }, (_, i) => g * s + i + 1).join(',')}}`).join(' | ');
    const ident = Array.from({ length: k }, (_, i) => i);
    const swapped = ident.slice().reverse();
    const vz = {
      type: 'html',
      html: `<p class="note">Different in the labeled count, but the <b>same</b> partition when unlabeled:</p>${model(`${lbl.join(' | ')} ← ${grp(ident)}<br>${lbl.join(' | ')} ← ${grp(swapped)}`)}`,
    };
    const steps = [];
    steps.push(CS(
      '<b>Setup.</b> In part (b), the groups are unlabeled and equal in size. How do we count them?',
      mkOptions(rng,
        { html: 'Count the labeled divisions first (n!/(s!)<sup>k</sup>), then divide by k!' },
        [
          { html: 'Use the labeled count as is' },
          { html: 'Multiply the labeled count by k!' },
          { html: 'Subtract k from the labeled count' },
        ]),
      `Without labels, each partition was counted exactly k! times in the labeled count (by assigning labels in k! ways), so we divide the labeled count by k! (notes Week 1 p.83: “overcounting each division by 2!”).`,
      { hint: 'In how many ways can an unlabeled partition be given labels “A, B, …”?', viz: vz },
    ));
    steps.push(NS(
      `<b>(a) Labeled.</b> ${s} people into each of ${k} labeled groups: what is n!/(s!)<sup>${k}</sup> = ${n}!/(${new Array(k).fill(`${s}!`).join('·')})?`,
      [{ label: '(a) labeled divisions', answer: c.L }],
      `${n}!/(${new Array(k).fill(`${s}!`).join('·')}) = <b>${fm(c.L)}</b> (multinomial coefficient).`,
      { hint: `Sequential: C(n, s)·C(n−s, s)·…`, key: 'res', viz: resMatrix('Count', 'Case', ['Labeled (a)'], ['Count'], [[fm(c.L)]]) },
    ));
    steps.push(NS(
      '<b>Overcounting factor.</b> How many times is each unlabeled partition counted in the labeled count?',
      [{ label: 'Overcount factor', answer: kf }],
      `There are ${k}! = <b>${kf}</b> ways to assign ${k} distinct labels to ${k} groups; each unlabeled partition appears ${kf} times in the labeled count.`,
      { hint: 'How many permutations of k distinct labels?', key: 'mid' },
    ));
    steps.push(NS(
      '<b>(b) Unlabeled.</b> How many unlabeled divisions are there?',
      [{ label: '(b) unlabeled divisions', answer: c.U }],
      `${fm(c.L)}/${k}! = ${fm(c.L)}/${kf} = <b>${fm(c.U)}</b>. Cross-check (“choose the group of the lowest-numbered remaining child”): ${new Array(k).fill(0).map((_, j) => `C(${n - j * s - 1}, ${s - 1})`).join('·')} = ${fm(c.U)}.`,
      { hint: 'Divide the labeled count by the overcount factor.', key: 'res', viz: resMatrix('Labeled → unlabeled', 'Case', ['Labeled (a)', `÷ ${k}!`, 'Unlabeled (b)'], ['Count'], [[fm(c.L)], [kf.toString()], [fm(c.U)]], [2]) },
    ));
    steps.push(CS(
      '<b>Interpretation.</b> When is dividing by k! NOT needed?',
      mkOptions(rng,
        { html: 'When the group sizes are different (size distinguishes the groups) or when the groups are labeled' },
        [
          { html: 'Never; every division is divided by k!' },
          { html: 'When the number of groups k is odd' },
          { html: 'When the number of children n is very large' },
        ]),
      `For example, splitting 10 children into groups of sizes 3 and 7 already distinguishes the groups by size, giving C(10, 3) = 120 divisions (no division by 2!). Dividing by k! only removes permutations of <b>equal-sized unlabeled</b> groups; the parity of k does not matter.`,
    ));
    return {
      title: 'Multinomial coefficient · labeled / unlabeled equal groups',
      statement: stmt + srcNote(spec.src),
      viz: vz,
      steps,
      data: { results: [c.L.toString(), c.U.toString()] },
      solution: `(a) <b>${fm(c.L)}</b> · (b) ${fm(c.L)}/${k}! = <b>${fm(c.U)}</b>.`,
    };
  }

  function buildPairing(spec, rng) {
    const m = spec.m, n = 2 * m;
    const c = mCalc(spec);
    const players = Array.from({ length: m }, (_, i) => `${2 * i + 1}–${2 * i + 2}`).join('  ');
    const vz = { type: 'html', html: `<p class="note">An example pairing (${m} pairs):</p>${model(players)}` };
    const pow = 1n << BigInt(m);
    const tour = m === 2 || m === 4; // n = 4, 8: full tournament n! (notes)
    const steps = [];
    steps.push(CS(
      `<b>Setup.</b> Which expression gives the number of ways to pair ${n} players into ${m} unordered pairs?`,
      mkOptions(rng,
        { html: `${n}!/(2${sup(m)}·${m}!)`, val: c.pairs },
        [
          { html: `${n}!/2${sup(m)}`, val: c.ordered },
          { html: `${n}!/${m}!`, val: fa(n) / fa(m) },
          { html: `C(${n}, 2)`, val: K.C(n, 2) },
          { html: `${n}!`, val: fa(n) },
        ]),
      `First divide into ordered pairs (“pair 1, pair 2, …”): ${n}!/(2!)${sup(m)} = ${n}!/2${sup(m)}. Since the order of the pairs does not matter, divide by m!: ${n}!/(2${sup(m)}·${m}!).`,
      { hint: 'First count labeled pairs (pair 1, pair 2, …); then remove the labels.', viz: vz },
    ));
    steps.push(NS(
      `<b>Ordered pairs.</b> How many ways are there to divide ${n} players into ${m} ordered pairs (${m === 2 ? 'pair 1, pair 2' : `pair 1, pair 2, …, pair ${m}`}) — multinomial ${n}!/(2!)${sup(m)}?`,
      [{ label: 'Ordered-pair divisions', answer: c.ordered }],
      `${n}!/2${sup(m)} = ${fm(fa(n))}/${fm(1n << BigInt(m))} = <b>${fm(c.ordered)}</b>.`,
      { hint: `2^${m} = ${fm(1n << BigInt(m))}`, key: 'mid' },
    ));
    steps.push(NS(
      `<b>(a) Pairings.</b> Since the order of the pairs does not matter, ${m}! orderings yield the same pairing. How many pairings are possible?`,
      [{ label: '(a) pairings', answer: c.pairs }],
      `${fm(c.ordered)}/${m}! = ${fm(c.ordered)}/${fm(fa(m))} = <b>${fm(c.pairs)}</b>. Check: player 1 has ${n - 1} opponents, next unpaired player has ${n - 3}, … → ${Array.from({ length: m }, (_, i) => 2 * i + 1).reverse().join('·')} = ${fm(c.pairs)}.`,
      { hint: 'Divide the ordered count by m!.', key: 'res', viz: resMatrix('Pairing count', 'Step', ['Ordered pairs', `÷ ${m}!`, 'Pairings'], ['Count'], [[fm(c.ordered)], [fm(fa(m))], [fm(c.pairs)]], [2]) },
    ));
    steps.push(NS(
      `<b>(b) First round with winners.</b> Each match has 2 possible winners. How many different outcomes (pairings plus winners) are possible for the first round?`,
      [{ label: '(b) first-round outcomes', answer: c.round1 }],
      `${fm(c.pairs)} · 2${sup(m)} = ${fm(c.pairs)} · ${fm(pow)} = <b>${fm(c.round1)}</b> (= ${n}!/${m}!). Second method from notes: choose ${m} winners in C(${n}, ${m}) = ${fm(K.C(n, m))} ways and pair them with the ${m} losers in ${m}! = ${fm(fa(m))} ways → ${fm(K.C(n, m))}·${fm(fa(m))} = ${fm(c.round1)}.${tour ? ` Total outcomes of the full tournament: ${n}! = ${fm(fa(n))} (knockout tournament with n = 2<sup>m</sup> players, Week 1 p.87).` : ''}`,
      { hint: 'Multiply the number of pairings by 2^m.', key: 'res' },
    ));
    steps.push(CS(
      `<b>Interpretation.</b> Why is ${n}!/2${sup(m)} divided again by ${m}!?`,
      mkOptions(rng,
        { html: 'The order of the pairs (pair 1, pair 2, …) does not matter; each pairing was counted m! times' },
        [
          { html: 'Because the order of the two players inside each pair does not matter' },
          { html: 'To determine the winner of each match' },
          { html: 'Because the number of pairs m might be odd' },
        ]),
      'The order within each pair was already removed by 2<sup>m</sup> (= (2!)<sup>m</sup>). The remaining overcounting is the ordering of the m pairs among themselves: m!.',
    ));
    return {
      title: 'Multinomial coefficient · pairings (tournament first round)',
      statement: `<p>In the first round of a knockout tournament, <b>${n}</b> players are paired into ${m} matches.</p>
        <p>(a) In how many ways can the players be paired into ${m} matches (order of matches does not matter)?</p>
        <p>(b) How many different first-round outcomes are possible if we also record who wins each match?</p>` + srcNote(spec.src),
      viz: vz,
      steps,
      data: { results: [c.pairs.toString(), c.round1.toString()] },
      solution: `(a) <b>${fm(c.pairs)}</b> · (b) <b>${fm(c.round1)}</b>.`,
    };
  }

  function mBuild(spec, rng) {
    if (spec.kind === 'labeled') return buildLabeled(spec, rng);
    if (spec.kind === 'unlabeled') return buildUnlabeled(spec, rng);
    return buildPairing(spec, rng);
  }

  function mGen(rng) {
    const roll = rng();
    for (let t = 0; t < 400; t++) {
      if (roll < 0.5) {
        const r = rng.pick([2, 3, 3, 3, 4]);
        const n = rng.int(Math.max(5, r + 2), 10);
        const ks = [];
        let left = n;
        for (let i = 0; i < r - 1; i++) { const mx = left - (r - 1 - i); const v = rng.int(1, Math.max(1, Math.min(mx, 5))); ks.push(v); left -= v; }
        ks.push(left);
        if (left < 1 || ks.some((k) => k > 6)) continue;
        if (ks.filter((k) => k >= 2).length < 2) continue;
        const total = K.multinomial(n, ks);
        if (total < 20n || total > 25200n) continue;
        const ctx = rng.pick(M_CTX);
        return { kind: 'labeled', n, ks, names: ctx.names.slice(0, r), noun: ctx.noun };
      }
      if (roll < 0.8) {
        const k = rng.pick([2, 2, 2, 3, 4]);
        const s = k === 2 ? rng.int(2, 5) : k === 3 ? rng.int(2, 3) : 2;
        return { kind: 'unlabeled', n: k * s, k, s };
      }
      return { kind: 'pairing', m: rng.int(3, 5) };
    }
    throw new Error('no suitable multinomial problem found');
  }

  PT.registerDrill({
    id: 'multinomial',
    topic: '1.5',
    title: 'Multinomial coefficients · group partitions',
    description: 'Dividing n people into labeled groups (n!/(n₁!…n_r!)), into unlabeled equal-size groups (dividing by k!), and first-round tournament pairings ((2m)!/(2^m m!)).',
    options: [{ key: 'notes', label: 'Use lecture-note examples (Week 1 p.77–87; Week 2 p.1–4)', type: 'checkbox', default: false }],
    NOTES: MNOTES,
    build: (spec, rng) => mBuild(spec, rng || PT.rng(1)),
    gen: mGen,
    calc: mCalc,
    brute: mBrute,
    generate(rng, opts) {
      opts = opts || {};
      const spec = opts.notes ? rng.pick(MNOTES) : mGen(rng);
      return mBuild(spec, rng);
    },
  });

  // ====================================================================================================
  // 2) int-solutions · 1.6
  // ====================================================================================================
  function isDP(r, n, lo, atMost) {
    let dp = new Array(n + 1).fill(0n);
    dp[0] = 1n;
    for (let i = 0; i < r; i++) {
      const nd = new Array(n + 1).fill(0n);
      for (let s = 0; s <= n; s++) if (dp[s]) for (let x = lo[i]; s + x <= n; x++) nd[s + x] += dp[s];
      dp = nd;
    }
    return atMost ? dp.reduce((a, b) => a + b, 0n) : dp[n];
  }
  function isClosed(r, n, lo, atMost) {
    const m = n - sumA(lo);
    if (m < 0) return 0n;
    return atMost ? K.C(m + r, r) : K.C(m + r - 1, r - 1);
  }
  function isBrute(r, n, lo, atMost) {
    let cnt = 0n;
    (function rec(i, s) {
      if (i === r) { if (atMost ? s <= n : s === n) cnt++; return; }
      for (let x = lo[i]; s + x <= n; x++) rec(i + 1, s + x);
    })(0, 0);
    return cnt;
  }
  const allEq = (lo, v) => lo.every((a) => a === v);
  const partKind = (p) => (p.atMost ? 'atmost' : allEq(p.lo, 0) ? 'nonneg' : allEq(p.lo, 1) ? 'positive' : 'lower');
  const stars = (y) => y.map((c) => '★'.repeat(c)).join(' | ');
  function randComp(rng, m, rr) { // m stars, rr−1 bars
    const slots = rng.shuffle(Array.from({ length: m + rr - 1 }, (_, i) => i)).slice(0, rr - 1).sort((a, b) => a - b);
    const y = [];
    let prev = -1;
    for (const p of slots) { y.push(p - prev - 1); prev = p; }
    y.push(m + rr - 1 - prev - 1);
    return y;
  }

  const ISNOTES = [
    {
      r: 4, n: 8, parts: [{ lo: [0, 0, 0, 0] }, { lo: [1, 1, 1, 1] }], ctx: 'notes', src: 'Week 1 p.106; Week 2 p.40',
      stmt: '<p>8 identical blackboards are to be divided among 4 schools.</p><p>(a) How many divisions are possible?</p><p>(b) How many divisions are possible if each school must receive at least 1 blackboard?</p>',
    },
    {
      r: 4, n: 20, parts: [{ lo: [0, 0, 0, 0] }, { lo: [0, 0, 0, 0], atMost: true }], ctx: 'notes', src: 'Week 1 p.96; Week 2 p.13',
      stmt: '<p>An investor has $20,000 to invest among 4 possible investments. Each investment must be in units of $1,000. Let x<sub>i</sub> = the number of thousands of dollars invested in investment i.</p><p>(a) How many different investment strategies are possible if all $20,000 must be invested?</p><p>(b) How many strategies are possible if not all the money needs to be invested (the remainder is kept in reserve as x<sub>5</sub>)?</p>',
    },
    {
      r: 2, n: 3, parts: [{ lo: [0, 0] }], ctx: 'notes', src: 'Week 1 p.95; Week 2 p.12',
      stmt: '<p>How many nonnegative integer-valued solutions are there to x<sub>1</sub> + x<sub>2</sub> = 3?</p>',
    },
    {
      r: 3, n: 4, parts: [{ lo: [0, 0, 0] }], ctx: 'notes', v: 'n', src: 'Week 1 p.97; Week 2 p.14 (general n and r in notes; here n = 4, r = 3)',
      stmt: '<p>How many terms are there in the multinomial expansion of (x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub>)<sup>4</sup>? <span class="muted">Each term has the form x<sub>1</sub><sup>n<sub>1</sub></sup>x<sub>2</sub><sup>n<sub>2</sub></sup>x<sub>3</sub><sup>n<sub>3</sub></sup> with n<sub>1</sub> + n<sub>2</sub> + n<sub>3</sub> = 4.</span></p>',
    },
  ];
  const IS_ITEMS = [
    { sg: 'blackboard', pl: 'blackboards' },
    { sg: 'computer', pl: 'computers' },
    { sg: 'chair', pl: 'chairs' },
    { sg: 'book', pl: 'books' },
  ];
  const IS_RECV = [
    { sg: 'school', pl: 'schools' },
    { sg: 'classroom', pl: 'classrooms' },
    { sg: 'laboratory', pl: 'laboratories' },
    { sg: 'branch', pl: 'branches' },
  ];

  function isFormulaOptions(rng, kind, r, n, lo) {
    const c = (a, b) => ({ html: `C(${a}, ${b})`, val: K.C(a, b) });
    const m = n - sumA(lo);
    if (kind === 'nonneg') return mkOptions(rng, c(n + r - 1, r - 1), [c(n - 1, r - 1), c(n + r - 1, r), c(n, r - 1), c(n + r, r)]);
    if (kind === 'positive') return mkOptions(rng, c(n - 1, r - 1), [c(n + r - 1, r - 1), c(n - 1, r), c(n, r - 1), c(n + r - 1, r)]);
    if (kind === 'lower') return mkOptions(rng, c(m + r - 1, r - 1), [c(n + r - 1, r - 1), c(m - 1, r - 1), c(m + r - 1, r), c(n - 1, r - 1)]);
    return mkOptions(rng, c(n + r, r), [c(n + r - 1, r - 1), c(n + r - 1, r), c(n + r, r - 1), c(n, r)]);
  }
  const IS_YORUM = {
    nonneg: {
      q: 'In the stars-and-bars representation for nonnegative solutions, where can the bars be placed?',
      ok: 'Bars may be adjacent and at the ends (giving 0 for a variable); choose the bar positions out of n stars + (r−1) bars = n+r−1 slots',
      bad: ['Bars cannot be adjacent; choose r−1 out of n−1 gaps', 'Bars can only be placed at the ends', 'Choose r bars out of n+r slots'],
      ex: 'Each solution corresponds bijectively to an arrangement of n ★ and r−1 |; choosing the bar slots from n+r−1 positions gives C(n+r−1, r−1) (Prop. 6.2).',
    },
    positive: {
      q: 'If every x<sub>i</sub> ≥ 1, where can the bars be placed?',
      ok: 'Only in the n−1 gaps between the n stars, at most one bar per gap (none at the ends or adjacent): C(n−1, r−1)',
      bad: ['At the ends or adjacent as well: C(n+r−1, r−1)', 'Only at the ends', 'Only adjacent to each other'],
      ex: 'In a positive solution no variable can be 0: adjacent bars or bars at the ends are forbidden. We choose r−1 of the n−1 internal gaps (Prop. 6.1). Setting y<sub>i</sub> = x<sub>i</sub> − 1 gives the same result.',
    },
    lower: {
      q: 'When x<sub>i</sub> ≥ a<sub>i</sub>, why do we subtract the a<sub>i</sub> from n first and then apply the nonnegative formula?',
      ok: 'The substitution y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub> ≥ 0 puts solutions in bijection with nonnegative solutions of y<sub>1</sub>+…+y<sub>r</sub> = n − Σa<sub>i</sub>',
      bad: ['Because the values a<sub>i</sub> are always 0', 'Because only the first variable’s lower bound counts', 'Because Σa<sub>i</sub> always equals n'],
      ex: 'The lower bounds are “guaranteed” units; the remaining n − Σa<sub>i</sub> units are distributed freely → C(n − Σa<sub>i</sub> + r − 1, r − 1).',
    },
    atmost: {
      q: 'What does the slack variable x<sub>r+1</sub> represent in x<sub>1</sub>+…+x<sub>r</sub> ≤ n?',
      ok: 'x<sub>r+1</sub> = n − (x<sub>1</sub>+…+x<sub>r</sub>) ≥ 0: the unused (reserve) amount, turning the inequality into x<sub>1</sub>+…+x<sub>r+1</sub> = n',
      bad: ['A fixed constant: x<sub>r+1</sub> = n + 1', 'A factor that doubles the number of solutions', 'An upper bound on the r-th variable'],
      ex: 'The inequality becomes an equality in r+1 variables; the number of nonnegative solutions is C(n + (r+1) − 1, (r+1) − 1) = C(n+r, r). In the investment example from the notes, x<sub>5</sub> is the reserve (Week 1 p.96).',
    },
  };

  function isBuild(spec, rng) {
    const { r, n, parts } = spec;
    const v = spec.v || 'x';
    const vname = (i) => `${v}${sub(i)}`;
    const results = parts.map((p) => {
      const cl = isClosed(r, n, p.lo, !!p.atMost);
      if (cl !== isDP(r, n, p.lo, !!p.atMost)) throw new Error('int-solutions: DP mismatch');
      return cl;
    });
    const lhs = Array.from({ length: r }, (_, i) => vname(i + 1)).join(' + ');
    const partText = (p) => {
      const kd = partKind(p);
      if (spec.ctx === 'story') {
        const it = spec.item, rc = spec.recv;
        if (kd === 'nonneg') return 'How many different distributions are possible?';
        if (kd === 'positive') return `If each ${rc.sg} must receive at least 1 ${it.sg}, how many distributions are possible?`;
        if (kd === 'atmost') return `If we do not have to distribute all of them (at most ${n} ${it.pl} are given out), how many distributions are possible?`;
        const need = p.lo.map((a, i) => (a > 0 ? `${rc.sg} ${i + 1} receives at least ${a} ${a === 1 ? it.sg : it.pl}` : null)).filter(Boolean).join(', ');
        return `If ${need} (no restriction on the others), how many distributions are possible?`;
      }
      if (spec.ctx === 'budget') {
        if (kd === 'nonneg') return `How many strategies are possible if the entire budget must be allocated?`;
        return 'How many strategies are possible if not all of the budget needs to be allocated (any remainder stays in reserve)?';
      }
      if (kd === 'nonneg') return `${lhs} = ${n}, ${v}${sub('i')} ≥ 0 integers: how many solutions are there?`;
      if (kd === 'positive') return `${lhs} = ${n}, ${v}${sub('i')} ≥ 1 (positive integers): how many solutions are there?`;
      if (kd === 'atmost') return `${lhs} ≤ ${n}, ${v}${sub('i')} ≥ 0 integers: how many solutions are there?`;
      const need = p.lo.map((a, i) => (a > 0 ? `${vname(i + 1)} ≥ ${a}` : null)).filter(Boolean).join(', ');
      return `${lhs} = ${n}, ${need}, all other variables ≥ 0 integers: how many solutions are there?`;
    };
    let stmt = spec.stmt;
    if (!stmt) {
      let head = '';
      if (spec.ctx === 'story') head = `<p>You have <b>${n}</b> identical ${spec.item.pl} to distribute among <b>${r}</b> distinct ${spec.recv.pl} (the recipients are distinguishable, the objects are identical).</p>`;
      else if (spec.ctx === 'budget') head = `<p>A manager will allocate a budget of <b>${n}</b> units across ${r} projects; each project receives an integer number of units (x<sub>i</sub> = share of project i).</p>`;
      const body = parts.map((p, i) => `<p>${parts.length > 1 ? `(${'ab'[i]}) ` : ''}${partText(p)}</p>`).join('');
      stmt = head + body;
    }
    const steps = [];
    const p0 = parts[0], k0 = partKind(p0);
    const eqBox = (extra) => ({ type: 'html', html: `${model(`${lhs} ${p0.atMost ? '≤' : '='} ${n}`)}${extra || '<p class="note">Stars &amp; bars: each solution corresponds to an arrangement of n ★ and (variables − 1) |.</p>'}` });
    steps.push(CS(
      `<b>Setup.</b> ${k0 === 'nonneg' ? 'Nonnegative solutions.' : k0 === 'positive' ? 'Positive solutions (each variable ≥ 1).' : k0 === 'lower' ? 'Some variables have lower bounds.' : 'Sum is at most n (≤).'} ${parts.length > 1 ? 'For part (a), which' : 'Which'} expression gives the right count? (n = ${n}, r = ${r}${k0 === 'lower' ? `, sum of lower bounds = ${sumA(p0.lo)}` : ''})`,
      isFormulaOptions(rng, k0, r, n, p0.lo),
      k0 === 'nonneg' ? `Number of nonnegative solutions is C(n+r−1, r−1) (Prop. 6.2) = C(${n + r - 1}, ${r - 1}).`
        : k0 === 'positive' ? `Number of positive solutions is C(n−1, r−1) (Prop. 6.1) = C(${n - 1}, ${r - 1}).`
          : k0 === 'lower' ? `y${sub('i')} = x${sub('i')} − a${sub('i')} → sum ${n} − ${sumA(p0.lo)} = ${n - sumA(p0.lo)}, r = ${r}: C(${n - sumA(p0.lo) + r - 1}, ${r - 1}).`
            : `With a slack variable we get an equality in r+1 variables: C(n+r, r) = C(${n + r}, ${r}).`,
      { hint: k0 === 'atmost' ? 'Add a “slack” variable to turn the inequality into an equality.' : k0 === 'lower' ? 'First shift the lower bounds to zero via y = x − a.' : 'Stars & bars: n stars, r−1 bars.', viz: eqBox() },
    ));
    const reduce = (p, idx) => {
      const kd = partKind(p);
      const m = n - sumA(p.lo), rr = p.atMost ? r + 1 : r;
      if (m === n && rr === r) return null;
      const tag = parts.length > 1 ? `(${'ab'[idx]}) ` : '';
      return NS(
        `<b>${tag}Reduction.</b> ${kd === 'positive' ? `Using y<sub>i</sub> = x<sub>i</sub> − 1 ≥ 0` : kd === 'lower' ? `Using y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub> ≥ 0` : `Adding a slack variable x${sub(r + 1)}`}, reduce to a nonnegative-solutions problem. What are the new sum and number of variables?`,
        [{ label: 'New sum m', answer: m }, { label: 'Number of variables r′', answer: rr }],
        kd === 'atmost' ? `With the slack variable, x${sub(1)}+…+x${sub(r)}+x${sub(r + 1)} = ${n}: sum <b>${m}</b>, variables <b>${rr}</b>.`
          : `Sum ${n} − ${sumA(p.lo)} = <b>${m}</b>, variables <b>${rr}</b>.`,
        { hint: kd === 'atmost' ? 'The sum stays the same, the number of variables increases by 1.' : 'Subtract the sum of lower bounds from n; the number of variables stays the same.', key: 'mid' },
      );
    };
    const r0 = reduce(p0, 0);
    if (r0) steps.push(r0);
    // decode stars & bars
    const m0 = n - sumA(p0.lo), rr0 = p0.atMost ? r + 1 : r;
    const y = randComp(rng, m0, rr0);
    const xs = y.map((c, i) => (i < r ? c + p0.lo[i] : c));
    const pic = stars(y);
    const decodeFields = xs.map((val, i) => ({ label: i < r ? vname(i + 1) : `${vname(r + 1)} (unused)`, answer: val }));
    steps.push(NS(
      `<b>Stars &amp; bars.</b> The arrangement below has ${m0} ★ and ${rr0 - 1} |; the number of ★ between bars gives ${k0 === 'nonneg' ? 'the x variables' : k0 === 'atmost' ? 'the variables (last group = unused amount)' : 'the shifted variables y<sub>i</sub> = x<sub>i</sub> − a<sub>i</sub>'}. ${k0 === 'lower' || k0 === 'positive' ? 'Enter the corresponding original solution (x<sub>i</sub>).' : 'Enter the corresponding solution.'}${model(pic)}`,
      decodeFields,
      `${xs.map((val, i) => `${i < r ? vname(i + 1) : vname(r + 1)} = ${val}`).join(', ')}; total ${sumA(xs)} = ${n}${p0.atMost ? ' (including slack variable)' : ''}.${k0 === 'lower' || k0 === 'positive' ? ` (x${sub('i')} = y${sub('i')} + a${sub('i')})` : ''}`,
      { hint: 'Left to right: stars before the 1st bar give variable 1, between 1st and 2nd give variable 2, … Adjacent bars mean 0 (empty).', key: 'mid', viz: { type: 'html', html: `<p class="note">Stars-and-bars arrangement:</p>${model(pic)}<p class="note">${xs.join(' + ')} = ${sumA(xs)}</p>` } },
    ));
    const colRows = [];
    parts.forEach((p, idx) => {
      const kd = partKind(p);
      if (idx > 0) { const rd = reduce(p, idx); if (rd) steps.push(rd); }
      const m = n - sumA(p.lo), rr = p.atMost ? r + 1 : r;
      const tag = parts.length > 1 ? `(${'ab'[idx]}) ` : '';
      const formula = p.atMost ? `C(${m + r}, ${r})` : `C(${m + rr - 1}, ${rr - 1})`;
      colRows.push([kd === 'nonneg' ? 'x ≥ 0' : kd === 'positive' ? 'x ≥ 1' : kd === 'atmost' ? 'sum ≤ n' : 'lower-bounded', formula, fm(results[idx])]);
      steps.push(NS(
        `<b>${tag}Result.</b> What is the number of solutions ${formula}?`,
        [{ label: `${tag}number of solutions`, answer: results[idx] }],
        `${formula} = <b>${fm(results[idx])}</b>. Cross-check via variable-by-variable dynamic programming agrees.`,
        { hint: 'C(n, k) = n!/(k!(n−k)!)', key: 'res', viz: resMatrix('Results', 'Part', parts.slice(0, idx + 1).map((_, i) => (parts.length > 1 ? 'ab'[i] : 'result')), ['Condition', 'Formula', 'Count'], colRows.slice(), [idx]) },
      ));
    });
    const ym = IS_YORUM[partKind(parts[parts.length - 1])];
    steps.push(CS(
      `<b>Interpretation.</b> ${ym.q}`,
      mkOptions(rng, { html: ym.ok }, ym.bad.map((h) => ({ html: h }))),
      ym.ex,
    ));
    return {
      title: 'Integer solutions to equations · stars & bars',
      statement: stmt + srcNote(spec.src),
      viz: eqBox(),
      steps,
      data: { results: results.map((x) => x.toString()) },
      solution: parts.map((p, i) => `${parts.length > 1 ? `(${'ab'[i]}) ` : ''}<b>${fm(results[i])}</b>`).join(' · '),
    };
  }

  function isGen(rng) {
    for (let t = 0; t < 400; t++) {
      const kind = rng.pick(['nonneg', 'positive', 'lower', 'atmost', 'objects', 'invest', 'lower']);
      let r, n, parts, ctx = rng.chance(0.55) ? 'story' : 'eq';
      if (kind === 'nonneg') { r = rng.int(2, 5); n = rng.int(r + 1, 12); parts = [{ lo: new Array(r).fill(0) }]; }
      else if (kind === 'positive') { r = rng.int(3, 5); n = rng.int(r + 2, 12); parts = [{ lo: new Array(r).fill(1) }]; }
      else if (kind === 'lower') {
        r = rng.int(3, 5);
        const lo = Array.from({ length: r }, () => rng.pick([0, 0, 1, 2, 3]));
        n = rng.int(r + 3, 13);
        if (sumA(lo) === 0 || sumA(lo) > n - 2 || allEq(lo, 1)) continue;
        parts = [{ lo }];
      } else if (kind === 'atmost') { r = rng.int(2, 4); n = rng.int(4, 10); parts = [{ lo: new Array(r).fill(0), atMost: true }]; }
      else if (kind === 'objects') { r = rng.int(3, 5); n = rng.int(r + 2, 11); parts = [{ lo: new Array(r).fill(0) }, { lo: new Array(r).fill(1) }]; ctx = 'story'; }
      else { r = rng.int(3, 4); n = rng.int(5, 12); parts = [{ lo: new Array(r).fill(0) }, { lo: new Array(r).fill(0), atMost: true }]; ctx = 'budget'; }
      const res = parts.map((p) => isClosed(r, n, p.lo, !!p.atMost));
      if (res.some((x) => x < 6n || x > 6000n)) continue;
      if (res.length === 2 && res[0] === res[1]) continue;
      const spec = { r, n, parts, ctx };
      if (ctx === 'story') { spec.item = rng.pick(IS_ITEMS); spec.recv = rng.pick(IS_RECV); }
      return spec;
    }
    throw new Error('no suitable integer-solutions problem found');
  }

  PT.registerDrill({
    id: 'int-solutions',
    topic: '1.6',
    title: 'Integer solutions to equations (stars & bars)',
    description: 'x₁+…+x_r = n: nonnegative, positive, lower-bounded, and “at most” solution counts; distributing identical objects into distinct boxes. With stars-and-bars visualization.',
    options: [{ key: 'notes', label: 'Use lecture-note examples (Week 1 p.88–97, p.106; Week 2 p.5–14, p.40)', type: 'checkbox', default: false }],
    NOTES: ISNOTES,
    build: (spec, rng) => isBuild(spec, rng || PT.rng(1)),
    gen: isGen,
    closed: isClosed,
    dp: isDP,
    brute: isBrute,
    generate(rng, opts) {
      opts = opts || {};
      const spec = opts.notes ? rng.pick(ISNOTES) : isGen(rng);
      return isBuild(spec, rng);
    },
  });

  // ====================================================================================================
  // 3) seating · 1.7
  // ====================================================================================================
  const patterns = (g, b) => (g === b ? 2 : Math.abs(g - b) === 1 ? 1 : 0);
  function rowCalc(g, b, T) {
    const n = g + b;
    const pat = patterns(g, b);
    return {
      a: fa(n),
      b: 2n * fa(g) * fa(b),
      c: T === 'K' ? fa(g + 1) * fa(b) : fa(b + 1) * fa(g),
      pat,
      d: BigInt(pat) * fa(g) * fa(b),
    };
  }
  // all n! permutations (people are distinct); id < g are men
  function rowEnum(g, b) {
    const n = g + b;
    const ids = Array.from({ length: n }, (_, i) => i);
    const out = { a: 0, b: 0, men: 0, women: 0, d: 0 };
    (function rec(i) {
      if (i === n) {
        out.a++;
        let ch = 0, mn = n, mx = -1, wn = n, wx = -1;
        for (let p = 0; p < n; p++) {
          const man = ids[p] < g;
          if (p > 0 && (ids[p - 1] < g) !== man) ch++;
          if (man) { mn = Math.min(mn, p); mx = Math.max(mx, p); } else { wn = Math.min(wn, p); wx = Math.max(wx, p); }
        }
        if (ch === 1) out.b++;
        if (mx - mn === g - 1) out.men++;
        if (wx - wn === b - 1) out.women++;
        if (ch === n - 1) out.d++;
        return;
      }
      for (let j = i; j < n; j++) { [ids[i], ids[j]] = [ids[j], ids[i]]; rec(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    })(0);
    return { a: BigInt(out.a), b: BigInt(out.b), men: BigInt(out.men), women: BigInt(out.women), d: BigInt(out.d) };
  }
  function coupleCalc(N, j) {
    const k = 2 * j;
    return { a: K.C(N, k) * (1n << BigInt(k)), b: K.C(N, j) * K.C(N - j, j) };
  }
  // k-subsets: person 2c = husband, 2c+1 = wife
  function coupleEnum(N, j) {
    const k = 2 * j;
    let a = 0, b = 0;
    K.enumSubsets(2 * N, k, (sel) => {
      const seen = new Array(N).fill(false);
      let ok = true, men = 0;
      for (const p of sel) {
        const c = p >> 1;
        if (seen[c]) { ok = false; break; }
        seen[c] = true;
        if ((p & 1) === 0) men++;
      }
      if (!ok) return;
      a++;
      if (men === j) b++;
    });
    return { a: BigInt(a), b: BigInt(b) };
  }
  const SNOTES = [
    { family: 'row', g: 3, b: 3, together: 'E', src: 'Week 1 p.98–99; Week 2 p.30–31' },
    { family: 'couples', N: 10, j: 3, src: 'Week 2 p.41' },
  ];
  const sx = (T) => (T === 'E' ? 'men' : 'women');
  const sxCap = (T) => (T === 'E' ? 'Men' : 'Women');

  function sample(g, b, T) {
    const M = (i) => `M${sub(i)}`, W = (i) => `W${sub(i)}`;
    const men = Array.from({ length: g }, (_, i) => M(i + 1)), wom = Array.from({ length: b }, (_, i) => W(i + 1));
    const free = [];
    for (let i = 0; i < Math.max(g, b); i++) { if (i < g) free.push(men[i]); if (i < b) free.push(wom[i]); }
    const both = `[${men.join(' ')}] [${wom.join(' ')}]`;
    const tg = T === 'E' ? men : wom, ot = T === 'E' ? wom : men;
    const one = `${ot[0]} [${tg.join(' ')}] ${ot.slice(1).join(' ')}`;
    let alt = [];
    const big = g >= b ? men : wom, small = g >= b ? wom : men;
    for (let i = 0; i < big.length; i++) { alt.push(big[i]); if (i < small.length) alt.push(small[i]); }
    return { free: free.join(' '), both, one, alt: alt.join(' ') };
  }

  function seatRowBuild(spec, rng) {
    const g = spec.g, b = spec.b, T = spec.together || 'E';
    const n = g + b;
    const c = rowCalc(g, b, T);
    const en = rowEnum(g, b);
    if (en.a !== c.a || en.b !== c.b || (T === 'E' ? en.men : en.women) !== c.c || en.d !== c.d) throw new Error('seating: enumeration mismatch');
    const sm = sample(g, b, T);
    const tg = T === 'E' ? g : b, ot = T === 'E' ? b : g;
    const mtx = (shown) => resMatrix('Conditions and counts', 'Part', ['(a)', '(b)', '(c)', '(d)'], ['Condition', 'Count'],
      [['unrestricted', shown >= 1 ? fm(c.a) : '?'], ['two separate blocks', shown >= 2 ? fm(c.b) : '?'], [`only ${sx(T)} together`, shown >= 3 ? fm(c.c) : '?'], ['no two of same gender adjacent', shown >= 4 ? fm(c.d) : '?']],
      shown ? [shown - 1] : undefined);
    const stmt = `<p><b>${g}</b> men and <b>${b}</b> women (all distinct individuals) are to sit in a row.</p>
      <p>(a) How many different seating arrangements are possible?<br>(b) If all the men sit together and all the women sit together (two separate gender blocks)?<br>(c) If only the ${sx(T)} must sit together (side by side)?<br>(d) If no two people of the same gender may sit next to each other?</p>`;
    const steps = [];
    steps.push(CS(
      `<b>Setup (gluing method).</b> For (c), treat the ${sx(T)} as a single “block.” Let g = number of men = ${g}, b = number of women = ${b}. Which expression gives the count for (c)?`,
      mkOptions(rng,
        { html: T === 'E' ? '(b + 1)! · g!' : '(g + 1)! · b!', val: c.c },
        [
          { html: T === 'E' ? '(b + 1)!' : '(g + 1)!', val: T === 'E' ? fa(b + 1) : fa(g + 1) },
          { html: 'g! · b!', val: fa(g) * fa(b) },
          { html: T === 'E' ? '(g + 1)! · b!' : '(b + 1)! · g!', val: T === 'E' ? fa(g + 1) * fa(b) : fa(b + 1) * fa(g) },
          { html: '2 · g! · b!', val: 2n * fa(g) * fa(b) },
        ]),
      `Treating the ${sx(T)} (${tg} people) as one block gives 1 block + ${ot} other people = ${ot + 1} objects → (${ot}+1)! arrangements; inside the block there are ${tg}! internal orderings.`,
      { hint: 'Arrange the glued group as a single object, then multiply by the internal arrangements.', viz: { type: 'html', html: `<p class="note">Example arrangement for (c):</p>${model(sm.one)}` } },
    ));
    steps.push(NS(
      `<b>(a) Unrestricted.</b> ${n} distinct people in a row: how many arrangements?`,
      [{ label: '(a)', answer: c.a }],
      `${n}! = <b>${fm(c.a)}</b>.`,
      { hint: 'The number of orderings of n distinct people is n!.', key: 'res', viz: [mtx(1), { type: 'html', html: model(sm.free) }] },
    ));
    steps.push(NS(
      `<b>(b) Two separate blocks.</b> The men form one block (${g}! internal orders), the women form one block (${b}! internal orders), and the two blocks can be ordered in 2 ways (left/right). How many arrangements?`,
      [{ label: '(b)', answer: c.b }],
      `2 · ${g}! · ${b}! = 2 · ${fm(fa(g))} · ${fm(fa(b))} = <b>${fm(c.b)}</b>.`,
      { hint: 'Block order × men internal order × women internal order.', key: 'res', viz: [mtx(2), { type: 'html', html: model(sm.both) }] },
    ));
    steps.push(NS(
      `<b>(c) Only ${sx(T)} together.</b> Those ${tg} people as one block + ${ot} others = ${ot + 1} objects arranged, times ${tg}! internal orders. How many arrangements?`,
      [{ label: '(c)', answer: c.c }],
      `(${ot}+1)! · ${tg}! = ${fm(fa(ot + 1))} · ${fm(fa(tg))} = <b>${fm(c.c)}</b>. Since (b) ⊂ (c) ⊂ (a), ${fm(c.b)} &lt; ${fm(c.c)} &lt; ${fm(c.a)}.`,
      { hint: `Objects: 1 block + ${ot} individuals.`, key: 'res', viz: [mtx(3), { type: 'html', html: model(sm.one) }] },
    ));
    steps.push(NS(
      `<b>Gender pattern.</b> If no two people of the same gender can be adjacent, the M/W pattern must alternate (MWMW… or WMWM…). With ${g} M and ${b} W, how many valid <b>patterns</b> exist? (Individuals are not distinguished yet.)`,
      [{ label: 'Valid patterns', answer: c.pat }],
      g === b ? `Since counts are equal, there are two patterns: ${'MW'.repeat(g)} and ${'WM'.repeat(g)} → <b>2</b>.`
        : Math.abs(g - b) === 1 ? `Since the counts differ by 1, the majority gender must occupy both ends: one pattern → <b>1</b>.`
          : `The counts differ by ${Math.abs(g - b)}: no alternating pattern exists → <b>0</b> patterns (impossible).`,
      { hint: 'In an alternating row, the two gender counts can differ by at most 1.', key: 'mid' },
    ));
    steps.push(NS(
      `<b>(d) No two of same gender adjacent.</b> Number of patterns × placing the men (${g}!) × placing the women (${b}!) equals what?`,
      [{ label: '(d)', answer: c.d }],
      `${c.pat} · ${g}! · ${b}! = ${c.pat} · ${fm(fa(g))} · ${fm(fa(b))} = <b>${fm(c.d)}</b>.${g === b && g === 3 ? ' (In the notes: 6·3·2·2·1·1 = 72.)' : ''} Enumerating all ${fm(c.a)} permutations confirms ${fm(en.d)}.`,
      { hint: 'Once the pattern is fixed, individuals fill their gender slots in g! and b! ways.', key: 'res', viz: [mtx(4), { type: 'html', html: model(sm.alt) }] },
    ));
    steps.push(CS(
      '<b>Interpretation.</b> Which inequality always holds among (a), (b), and (c)?',
      mkOptions(rng,
        { html: '(b) &lt; (c) &lt; (a): every “two separate blocks” arrangement also satisfies “only one gender together”' },
        [
          { html: '(c) &lt; (b) &lt; (a)' },
          { html: '(a) &lt; (c) &lt; (b)' },
          { html: '(b) &lt; (a) &lt; (c)' },
        ]),
      `The conditions are nested: (b) ⊂ (c) ⊂ (a). Here ${fm(c.b)} &lt; ${fm(c.c)} &lt; ${fm(c.a)}.`,
    ));
    return {
      title: 'Seating restrictions · men / women in a row',
      statement: stmt + srcNote(spec.src),
      viz: [mtx(0), { type: 'html', html: model(sm.free) }],
      steps,
      data: { results: [c.a, c.b, c.c, c.d].map((x) => x.toString()) },
      solution: `(a) <b>${fm(c.a)}</b> · (b) <b>${fm(c.b)}</b> · (c) <b>${fm(c.c)}</b> · (d) <b>${fm(c.d)}</b>.`,
    };
  }

  function seatCoupleBuild(spec, rng) {
    const N = spec.N, j = spec.j, k = 2 * j;
    const c = coupleCalc(N, j);
    const en = coupleEnum(N, j);
    if (en.a !== c.a || en.b !== c.b) throw new Error('married couples: enumeration mismatch');
    const people = Array.from({ length: N }, (_, i) => `(H${sub(i + 1)}, W${sub(i + 1)})`).join(' ');
    const vz = { type: 'html', html: `<p class="note">${N} married couples (H = husband, W = wife):</p>${model(people)}` };
    const mtx = (shown) => resMatrix('Results', 'Part', ['(a)', '(b)'], ['Condition', 'Count'],
      [[`${k} people, no married couple`, shown >= 1 ? fm(c.a) : '?'], [`${j} men + ${j} women, no married couple`, shown >= 2 ? fm(c.b) : '?']], shown ? [shown - 1] : undefined);
    const stmt = `<p>From <b>${N}</b> married couples, a group of ${k} people is to be chosen containing <b>no married couple</b>.</p>
      <p>(a) How many choices are possible?<br>(b) How many choices are possible if the group must also consist of ${j} men and ${j} women?</p>` + (spec.src ? `<p class="note">Lecture notes: ${spec.src} (slide states the question only; solution written using the standard method — not in the lecture notes).</p>` : '');
    const steps = [];
    steps.push(CS(
      `<b>Setup.</b> Method for (a): N = ${N} couples, k = ${k} people. Which expression gives the right count?`,
      mkOptions(rng,
        { html: 'C(N, k) · 2<sup>k</sup>', val: c.a },
        [
          { html: 'C(2N, k)', val: K.C(2 * N, k) },
          { html: 'C(N, k)', val: K.C(N, k) },
          { html: 'C(2N, k) − N', val: K.C(2 * N, k) - BigInt(N) },
          { html: 'C(2N, k) − N · C(2N − 2, k − 2)', val: K.C(2 * N, k) - BigInt(N) * K.C(2 * N - 2, k - 2) },
        ]),
      `First choose which k couples will be represented (C(N, k)); then from each chosen couple pick either the husband or the wife (2 ways each): C(N, k)·2${sup('k')}.`,
      { hint: 'If no married couple is included, the k people must come from k distinct couples.', viz: vz },
    ));
    steps.push(NS(
      `<b>(a) Intermediate values.</b> How many ways can ${k} couples be chosen from ${N}, and how many ways can one person be chosen from each of those ${k} couples (2<sup>${k}</sup>)?`,
      [{ label: `C(${N}, ${k})`, answer: K.C(N, k) }, { label: `2^${k}`, answer: 1n << BigInt(k) }],
      `C(${N}, ${k}) = <b>${fm(K.C(N, k))}</b>, 2${sup(k)} = <b>${fm(1n << BigInt(k))}</b>.`,
      { hint: `2^${k} = ${fm(1n << BigInt(k))}`, key: 'mid' },
    ));
    steps.push(NS(
      '<b>(a) Result.</b> How many groups of size ' + k + ' contain no married couple?',
      [{ label: '(a)', answer: c.a }],
      `${fm(K.C(N, k))} · ${fm(1n << BigInt(k))} = <b>${fm(c.a)}</b>. Scanning all ${fm(K.C(2 * N, k))} subsets also yields ${fm(en.a)}.`,
      { hint: 'Multiply.', key: 'res', viz: mtx(1) },
    ));
    steps.push(NS(
      `<b>(b) Intermediate values.</b> First choose ${j} men from the ${N} husbands. Then choose ${j} women from the wives of the <b>remaining</b> couples (excluding the wives of those ${j} men). What are the two counts?`,
      [{ label: `Men: C(${N}, ${j})`, answer: K.C(N, j) }, { label: `Women: C(${N - j}, ${j})`, answer: K.C(N - j, j) }],
      `Men: C(${N}, ${j}) = <b>${fm(K.C(N, j))}</b>. The wives of those ${j} men are forbidden → choose ${j} from the ${N - j} remaining couples’ wives: C(${N - j}, ${j}) = <b>${fm(K.C(N - j, j))}</b>.`,
      { hint: 'N − j eligible women remain.', key: 'mid' },
    ));
    steps.push(NS(
      '<b>(b) Result.</b> How many gender-balanced groups contain no married couple?',
      [{ label: '(b)', answer: c.b }],
      `${fm(K.C(N, j))} · ${fm(K.C(N - j, j))} = <b>${fm(c.b)}</b>. Enumeration (exact ${j} husbands, ${j} wives, no married couple) also gives ${fm(en.b)}.`,
      { hint: 'Multiply the two counts.', key: 'res', viz: mtx(2) },
    ));
    steps.push(CS(
      `<b>Interpretation.</b> In (b), why are the women chosen in C(${N - j}, ${j}) ways instead of C(${N}, ${j})?`,
      mkOptions(rng,
        { html: `The wives of the ${j} chosen men are excluded; the women must come from the remaining ${N - j} couples` },
        [
          { html: `Because the group must contain ${N - j} women` },
          { html: `The women are chosen separately from all ${N} women` },
          { html: `The women are chosen from C(${2 * N - j}, ${j}) people` },
        ]),
      `If the wife of an already chosen man were also picked, they would form a married couple. Hence the ${j} women must be married to the ${N - j} unchosen husbands: C(${N - j}, ${j}).`,
    ));
    return {
      title: 'Married couples · group with no married couple',
      statement: stmt,
      viz: vz,
      steps,
      data: { results: [c.a.toString(), c.b.toString()] },
      solution: `(a) <b>${fm(c.a)}</b> · (b) <b>${fm(c.b)}</b>.`,
    };
  }

  function seatBuild(spec, rng) {
    return spec.family === 'row' ? seatRowBuild(spec, rng) : seatCoupleBuild(spec, rng);
  }
  function seatGen(rng, opts) {
    opts = opts || {};
    const fam = opts.family === 'row' || opts.family === 'couples' ? opts.family : (rng.chance(0.65) ? 'row' : 'couples');
    for (let t = 0; t < 400; t++) {
      if (fam === 'row') {
        const g = rng.int(2, 5), b = rng.int(2, 5);
        if (g + b > 8) continue;
        if (Math.abs(g - b) > 1 && !rng.chance(0.2)) continue; // (d) = 0 rare
        return { family: 'row', g, b, together: rng.pick(['E', 'K']) };
      }
      const N = rng.int(5, 8), j = rng.int(2, Math.floor((N - 1) / 2)); // k = 2j < N and N − j > j (C(·,·) > 1)
      return { family: 'couples', N, j };
    }
    throw new Error('no suitable seating problem found');
  }

  PT.registerDrill({
    id: 'seating',
    topic: '1.7',
    title: 'Seating restrictions · gluing method and married couples',
    description: 'g men + b women in a row: unrestricted, two blocks, one gender together, no two of same gender adjacent. Also choosing a group with no married couple. Verified by enumeration.',
    options: [
      { key: 'notes', label: 'Use lecture-note examples (3M3W: Week 1 p.98–99; 10 couples: Week 2 p.41)', type: 'checkbox', default: false },
      { key: 'family', label: 'Problem type', type: 'select', default: 'mix', choices: [{ value: 'mix', label: 'Mixed' }, { value: 'row', label: 'Seating in a row' }, { value: 'couples', label: 'Married couples' }] },
    ],
    NOTES: SNOTES,
    build: (spec, rng) => seatBuild(spec, rng || PT.rng(1)),
    gen: seatGen,
    rowCalc,
    rowEnum,
    coupleCalc,
    coupleEnum,
    generate(rng, opts) {
      opts = opts || {};
      let spec;
      if (opts.notes) {
        const pool = opts.family === 'row' ? [SNOTES[0]] : opts.family === 'couples' ? [SNOTES[1]] : SNOTES;
        spec = rng.pick(pool);
      } else spec = seatGen(rng, opts);
      return seatBuild(spec, rng);
    },
  });

  // ====================================================================================================
  // 4) lattice-paths · 1.7
  // ====================================================================================================
  function dpPaths(cols, rows, blocked) {
    const f = [];
    for (let x = 0; x <= cols; x++) {
      f.push([]);
      for (let y = 0; y <= rows; y++) {
        if (blocked && blocked[0] === x && blocked[1] === y) { f[x].push(0n); continue; }
        f[x].push(x === 0 && y === 0 ? 1n : (x > 0 ? f[x - 1][y] : 0n) + (y > 0 ? f[x][y - 1] : 0n));
      }
    }
    return f;
  }
  function latCalc(spec) {
    const { cols, rows } = spec, [px, py] = spec.via;
    const total = K.C(cols + rows, cols);
    const first = K.C(px + py, px), second = K.C(cols - px + rows - py, cols - px);
    const through = first * second, avoid = total - through;
    // second method: DP
    const f = dpPaths(cols, rows);
    const dpThrough = f[px][py] * dpPaths(cols - px, rows - py)[cols - px][rows - py];
    if (f[cols][rows] !== total || dpThrough !== through || dpPaths(cols, rows, spec.via)[cols][rows] !== avoid) throw new Error('lattice: DP mismatch');
    return { total, first, second, through, avoid };
  }
  function latBrute(spec) { // test only: count all paths
    const { cols, rows } = spec, [px, py] = spec.via;
    let total = 0, through = 0;
    (function rec(x, y, hit) {
      if (x === cols && y === rows) { total++; if (hit) through++; return; }
      const h = hit || (x === px && y === py);
      if (x < cols) rec(x + 1, y, (x + 1 === px && y === py) || h);
      if (y < rows) rec(x, y + 1, (x === px && y + 1 === py) || h);
    })(0, 0, false);
    return { total: BigInt(total), through: BigInt(through), avoid: BigInt(total - through) };
  }
  const LNOTES = [{ cols: 4, rows: 3, via: [2, 2], src: 'Week 1 p.102–105; Week 2 p.36–39' }];

  function dpMatrix(spec, c) {
    const f = dpPaths(spec.cols, spec.rows);
    const ys = Array.from({ length: spec.rows + 1 }, (_, i) => spec.rows - i);
    const xs = Array.from({ length: spec.cols + 1 }, (_, i) => i);
    return {
      type: 'matrix', caption: 'Number of paths from A to each point (sum of left + below)', corner: 'y \\ x',
      rowLabels: ys, colLabels: xs,
      cells: ys.map((y) => xs.map((x) => f[x][y].toString())),
      cls: ys.map((y) => xs.map((x) => (x === spec.via[0] && y === spec.via[1] ? 'hl' : ''))),
    };
  }

  function latBuild(spec, rng) {
    const { cols, rows } = spec;
    const [px, py] = spec.via;
    const c = latCalc(spec);
    const path = [[0, 0], [px, 0], [px, py], [cols, py], [cols, rows]];
    const g0 = { type: 'grid', cols, rows, via: spec.via, caption: 'Circled point P' };
    const g1 = { type: 'grid', cols, rows, via: spec.via, path, caption: `Sample path (passing through P)` };
    const mtx = (shown) => resMatrix('Results', 'Part', ['(a)', '(b)', '(c)'], ['Condition', 'Count'],
      [['all paths', shown >= 1 ? fm(c.total) : '?'], ['through P', shown >= 2 ? fm(c.through) : '?'], ['avoiding P', shown >= 3 ? fm(c.avoid) : '?']], shown ? [shown - 1] : undefined);
    const stmt = `<p>On the grid shown, you start at A (bottom-left); at each move you take <b>one step right</b> or <b>one step up</b>, stopping when you reach B (top-right). Going from A to B requires ${cols} steps right and ${rows} steps up. The circled point is P = (${px}, ${py}) (${px} right, ${py} up from A).</p>
      <p>(a) How many different paths are there from A to B?<br>(b) How many paths pass through P?<br>(c) How many paths do not pass through P?</p>`;
    const steps = [];
    steps.push(CS(
      `<b>Setup.</b> Every path is a sequence of ${cols} right (R) and ${rows} up (U) steps (e.g., ${'R'.repeat(Math.min(2, cols))}${'U'.repeat(Math.min(2, rows))}…). Which expression gives the number of paths?`,
      mkOptions(rng,
        { html: `C(${cols + rows}, ${cols})`, val: c.total },
        [
          { html: `${cols}·${rows}`, val: BigInt(cols * rows) },
          { html: `${cols + rows}!`, val: fa(cols + rows) },
          { html: `2${sup(cols + rows)}`, val: 1n << BigInt(cols + rows) },
          { html: `C(${cols + rows}, 2)`, val: K.C(cols + rows, 2) },
        ]),
      `Choose which ${cols} of the ${cols + rows} steps go right → C(${cols + rows}, ${cols}) = ${cols + rows}!/(${cols}!·${rows}!) (in the notes: linear arrangements of 4 R’s and 3 U’s, Week 1 p.103).`,
      { hint: 'Path = sequence of letters R and U.', viz: g0 },
    ));
    steps.push(NS(
      `<b>(a) All paths.</b> What is ${cols + rows}!/(${cols}!·${rows}!)?`,
      [{ label: '(a) total paths', answer: c.total }],
      `C(${cols + rows}, ${cols}) = <b>${fm(c.total)}</b>. Matches the grid “left + below” sums (DP).`,
      { hint: `${cols + rows}! / (${cols}!·${rows}!)`, key: 'res', viz: [g1, dpMatrix(spec, c)] },
    ));
    steps.push(NS(
      `<b>Two segments via P.</b> How many paths are there from A to P (${px} right, ${py} up) and from P to B (${cols - px} right, ${rows - py} up)?`,
      [{ label: 'A → P', answer: c.first }, { label: 'P → B', answer: c.second }],
      `A→P: ${px + py}!/(${px}!·${py}!) = C(${px + py}, ${px}) = <b>${fm(c.first)}</b>. P→B: ${cols - px + rows - py}!/(${cols - px}!·${rows - py}!) = C(${cols - px + rows - py}, ${cols - px}) = <b>${fm(c.second)}</b>.`,
      { hint: 'Each segment is its own R/U sequence count.', key: 'mid', viz: [g1, dpMatrix(spec, c)] },
    ));
    steps.push(NS(
      `<b>(b) Paths through P.</b> Combine the segments: how many paths pass through P?`,
      [{ label: '(b) through P', answer: c.through }],
      `Any A→P path can be paired with any P→B path (basic principle of counting): ${fm(c.first)} · ${fm(c.second)} = <b>${fm(c.through)}</b>.`,
      { hint: 'Multiply.', key: 'res', viz: [mtx(2), g1] },
    ));
    steps.push(NS(
      `<b>(c) Paths avoiding P.</b> Complement: every path either passes through P or avoids P. How many paths avoid P?`,
      [{ label: '(c) avoiding P', answer: c.avoid }],
      `${fm(c.total)} − ${fm(c.through)} = <b>${fm(c.avoid)}</b>. DP with P blocked also yields ${fm(c.avoid)}.`,
      { hint: 'Total − through P.', key: 'res', viz: [mtx(3), g0] },
    ));
    steps.push(CS(
      `<b>Interpretation.</b> Why are the path counts of the two segments multiplied when counting paths through P?`,
      mkOptions(rng,
        { html: 'Every A→P path can be combined with every P→B path; choices multiply (basic principle of counting)' },
        [
          { html: 'They are added because the path ends either in the first segment or in the second' },
          { html: 'Because paths through P are always half of all paths' },
          { html: 'Because P→B paths are the reverse of A→P paths' },
        ]),
      'Choosing the first segment and choosing the second segment are two sequential choices forming one complete path, so they multiply rather than add.',
    ));
    return {
      title: 'Lattice paths · A → B',
      statement: stmt + srcNote(spec.src),
      viz: g0,
      steps,
      data: { results: [c.total, c.through, c.avoid].map((x) => x.toString()) },
      solution: `(a) <b>${fm(c.total)}</b> · (b) ${fm(c.first)}·${fm(c.second)} = <b>${fm(c.through)}</b> · (c) <b>${fm(c.avoid)}</b>.`,
    };
  }

  function latGen(rng) {
    for (let t = 0; t < 400; t++) {
      const cols = rng.int(3, 6), rows = rng.int(2, 5);
      if (cols + rows > 9) continue;
      const via = [rng.int(1, cols - 1), rng.int(1, rows - 1)];
      const c = latCalc({ cols, rows, via });
      if (c.through * 5n < c.total || c.through * 5n > c.total * 4n) continue; // 20%–80%
      if (c.through === c.avoid) continue;
      if (cols === 4 && rows === 3 && via[0] === 2 && via[1] === 2) continue; // lecture-note example only with "notes"
      return { cols, rows, via };
    }
    throw new Error('no suitable lattice problem found');
  }

  PT.registerDrill({
    id: 'lattice-paths',
    topic: '1.7',
    title: 'Lattice paths · A → B',
    description: 'Grid paths with right/up steps: C(r+u, r); paths through a given point (product of two segments) and paths avoiding it (complement). Verified by grid DP.',
    options: [{ key: 'notes', label: 'Use lecture-note example (4 right, 3 up; Week 1 p.102–105)', type: 'checkbox', default: false }],
    NOTES: LNOTES,
    build: (spec, rng) => latBuild(spec, rng || PT.rng(1)),
    gen: latGen,
    calc: latCalc,
    dpPaths,
    brute: latBrute,
    generate(rng, opts) {
      opts = opts || {};
      const spec = opts.notes ? LNOTES[0] : latGen(rng);
      return latBuild(spec, rng);
    },
  });
})();
