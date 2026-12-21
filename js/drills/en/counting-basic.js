/* English translation of ../counting-basic.js — keep logic in sync */
/* Chapter 1 · Counting (basic) — three exercise generators
   ─────────────────────────────────────────────────────────────────────────────────────────────
   1) 'counting-principle'  (topic 1.2, Week 1 p.29–48; Week 2 p.15–23)  Generalized basic principle of counting
        kinds: plate (k letters + m digits, with/without repetition) · menu (Halloween: exact 1 / "skip" n+1 / include-exclude 2^n /
        "at most j" ΣC(n,i)) · evenodd (even/odd k-digit number, first digit ≠ 0, no repetition; split into cases) ·
        func (f:{1..n}→{0..m−1}, m^n) · subsets (include/exclude each item; empty set / required item) · stages (multi-stage choice: routes, committee).
        notes (10): pair of dice 36 · mother-child 30 · subcommittee 120 · plate 175,760,000 · plate no-rep 78,624,000 ·
                    even 4-digit {0,1,2,5,6,9} → 156 · Halloween 180 / 300 / 10,240 / 2,580.
   2) 'permutations'  (topic 1.3, Week 1 p.49–64)  n! · P(n,k) = n!/(n−k)! · multiset permutations n!/(n1!…nr!) ·
        ranking within groups (6!·4!) · shelf with grouped subjects (r!·∏gi!) · circular (n−1)!.
        kinds: order · rank · kperm · word · together · circular.
        notes (7): 9! = 362,880 · 10! and 6!4! = 17,280 · bookshelf 6912 · P(4,2) = 12 · PEPPER 60 · chess 12,600 · bridge 6.
   3) 'combinations'  (topic 1.4, Week 1 p.65–76)  C(n,k) = n!/(k!(n−k)!) · two people together / not together · feuding pair ·
        gender distribution C(a,i)C(b,k−i) and "at least one woman" (complement) · Pascal identities ("C(13,5)+2C(13,6)+C(13,7)=C(n,r)") ·
        term coefficient in expansion of (px+qy)^n.
        kinds: committee · pair · feud · gender · identity · binomial.
        notes (3): 3-person committee from 20: 1140 · 5W 7M, 2W3M committee 350 and 2 feuding men → 300 · n=15, r=7.
   Notes: formulas presented visually in slides are written in standard (Ross) notation; binomial expansion numerical examples (not in the lecture notes).

   Quality gates: rejection sampling (400 attempts) · small/readable numbers · every answer computed by BOTH CLOSED FORM and ENUMERATION
   (DFS / enumSubsets / enumPerms / bitmask / polynomial multiplication); mismatch throws Error('cross-check failed…') ·
   no Math.random, only the provided rng · no probability, no independence concepts (counting only).
   Exposed for tests: PT.drills[id].NOTES (list: {id, answer, build}), PT.drills[id].kinds,
   generate(rng, {notes:true, noteIndex:i}) produces the i-th lecture-note example; each exercise has ex.data = {drill, kind, params, answer(string)} and
   the final result step has step.result === true. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const K = PT.comb;
  const S = (t) => `<sub>${t}</sub>`;
  const U = (t) => `<sup>${t}</sup>`;
  const fmt = (x) => K.fmt(x);
  const bi = (x) => (typeof x === 'bigint' ? x : BigInt(x));
  const prod = (a) => a.reduce((x, y) => x * bi(y), 1n);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const rangeN = (n) => Array.from({ length: n }, (_, i) => i);
  const BIGNOTE = '<span class="muted">(You may enter without thousands separators or like 362,880.)</span>';
  const ref = (s) => ` <span class="note">(Lecture notes: ${s})</span>`;
  const NOTE_NO = ' <span class="note">(not in the lecture notes)</span>';
  const times = ' · ';

  function must(a, b, what) {
    if (bi(a) !== bi(b)) throw new Error(`cross-check failed: ${what}: ${a} ≠ ${b}`);
  }

  // ---------------------------------------------------------------- step helpers
  function num(o) {
    const fields = o.fields.map((f) => ({ label: f.label, answer: F(f.answer) }));
    const bigAns = fields.some((f) => f.answer.abs().gt(999));
    const st = { kind: 'number', prompt: o.prompt + (bigAns ? ' ' + BIGNOTE : ''), fields, hint: o.hint, explain: o.explain };
    if (o.viz) st.viz = o.viz;
    if (o.vizDuring) st.vizDuring = o.vizDuring;
    if (o.result) st.result = true;
    return st;
  }
  // right/wrong: {h: html, v?: BigInt|number}; wrong options whose value equals the right one are dropped
  function pick(o) {
    const seen = new Set([o.right.h]);
    const options = [{ html: o.right.h, correct: true }];
    for (const w of o.wrong) {
      if (seen.has(w.h)) continue;
      if (w.v !== undefined && o.right.v !== undefined && bi(w.v) === bi(o.right.v)) continue;
      seen.add(w.h);
      options.push({ html: w.h, correct: false });
    }
    if (options.length < 3) throw new Error('insufficient number of options: ' + o.prompt);
    const st = { kind: 'choice', prompt: o.prompt, options, hint: o.hint, explain: o.explain };
    if (o.viz) st.viz = o.viz;
    if (o.vizDuring) st.vizDuring = o.vizDuring;
    return st;
  }
  const slotsViz = (labels, counts, shown, cap) => ({
    type: 'matrix',
    caption: cap,
    corner: '',
    rowLabels: ['choices'],
    colLabels: labels,
    cells: [counts.map((c, i) => (i < shown ? String(c) : '?'))],
    cls: [counts.map((c, i) => (i < shown ? 'hl' : ''))],
  });
  const model = (h) => ({ type: 'html', html: `<div class="model">${h}</div>` });
  const Csym = (n, k) => `C(${n}, ${k})`;

  // ---------------------------------------------------------------- enumeration helpers (independent of closed forms)
  // number of length-len sequences over N symbols (with / without repetition) by DFS
  function seqCount(N, len, rep) {
    let c = 0;
    const used = Array(N).fill(false);
    (function rec(d) {
      if (d === len) { c++; return; }
      for (let i = 0; i < N; i++) {
        if (!rep && used[i]) continue;
        used[i] = true; rec(d + 1); used[i] = false;
      }
    })(0);
    return BigInt(c);
  }
  // number of distinct arrangements of a multiset given by counts[] (DFS over distinct sequences)
  function multisetLeaves(counts) {
    const n = sum(counts);
    const c = counts.slice();
    let leaves = 0;
    (function rec(d) {
      if (d === n) { leaves++; return; }
      for (let i = 0; i < c.length; i++) {
        if (c[i] === 0) continue;
        c[i]--; rec(d + 1); c[i]++;
      }
    })(0);
    return BigInt(leaves);
  }
  function subsetCount(n, size) {
    let c = 0;
    K.enumSubsets(n, size, () => c++);
    return BigInt(c);
  }

  // =====================================================================================================
  //  DRILL 1 · counting-principle
  // =====================================================================================================

  // ---- plate
  function buildPlate(p) {
    const { k, m, rep } = p;
    const Lc = rangeN(k).map((i) => (rep ? 26 : 26 - i));
    const Dc = rangeN(m).map((i) => (rep ? 10 : 10 - i));
    const Ln = prod(Lc), Dn = prod(Dc), total = Ln * Dn;
    // second method: DFS enumeration of each part, closed forms P(n,k)/n^k for the whole
    must(Ln, seqCount(26, k, rep), 'plate letter part');
    must(Dn, seqCount(10, m, rep), 'plate digit part');
    must(total, rep ? K.pow(26, k) * K.pow(10, m) : K.P(26, k) * K.P(10, m), 'plate total');
    const other = rep ? K.P(26, k) * K.P(10, m) : K.pow(26, k) * K.pow(10, m);
    const labels = rangeN(k).map((i) => `L${i + 1}`).concat(rangeN(m).map((i) => `D${i + 1}`));
    const counts = Lc.concat(Dc);
    const cap = 'Number of choices per position (L = letter, D = digit)';
    const expr = counts.join(times);
    const steps = [
      pick({
        prompt: 'The positions of the license plate are filled sequentially. How are the numbers of choices at each position combined?',
        right: { h: '<b>Multiplied</b>: n<sub>1</sub> ways for the first position, n<sub>2</sub> ways for the next, … (generalized basic principle)' },
        wrong: [
          { h: 'Added: n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub>' },
          { h: `Number of letters times number of digits: 26 · 10 = 260` },
          { h: `Factorial of the number of positions: ${k + m}!` },
        ],
        hint: 'Even if the specific choice changes, the number of choices at each position is known: sequential stages.',
        explain: 'In an r-stage experiment where stage 1 has n<sub>1</sub> outcomes, stage 2 has n<sub>2</sub> outcomes for each outcome of stage 1, etc., there are n<sub>1</sub>·n<sub>2</sub>·…·n<sub>r</sub> total outcomes (Week 1 p.38).',
        vizDuring: slotsViz(labels, counts, 0, cap),
      }),
      num({
        prompt: `First ${k} positions (letters, 26-letter alphabet): ${rep ? 'letters may repeat' : 'no letter may repeat'}. In how many ways can the letter part be filled?`,
        fields: [{ label: 'Letter part', answer: Ln }],
        hint: rep ? `26 choices for each position: 26${U(k)}.` : 'Each position has one fewer choice than the previous: 26 · 25 · 24 · …',
        explain: `${Lc.join(times)} = <b>${fmt(Ln)}</b>.`,
        viz: slotsViz(labels, counts, k, cap),
      }),
      num({
        prompt: `Last ${m} positions (digits 0–9): ${rep ? 'digits may repeat' : 'no digit may repeat'}. In how many ways can the digit part be filled?`,
        fields: [{ label: 'Digit part', answer: Dn }],
        hint: rep ? `10 choices for each position: 10${U(m)}.` : '10 · 9 · 8 · …',
        explain: `${Dc.join(times)} = <b>${fmt(Dn)}</b>.`,
        viz: slotsViz(labels, counts, k + m, cap),
      }),
      num({
        prompt: `How many different ${k + m}-position license plates are there?`,
        fields: [{ label: 'Number of plates', answer: total }],
        hint: 'The letter part and digit part are also sequential stages: multiply the results.',
        explain: `${expr} = ${fmt(Ln)} · ${fmt(Dn)} = <b>${fmt(total)}</b>. Closed form: ${rep ? `26${U(k)} · 10${U(m)}` : `P(26, ${k}) · P(10, ${m})`}.`,
        result: true,
      }),
      pick({
        prompt: `Under the same plate format, if the repetition rule were reversed (${rep ? 'repetition forbidden' : 'repetition allowed'}), how would the number of plates change?`,
        right: { h: rep ? 'Decreases' : 'Increases' },
        wrong: [{ h: rep ? 'Increases' : 'Decreases' }, { h: 'Stays the same' }],
        explain: `Under the reversed rule the result becomes ${fmt(other)} (compare with ${fmt(total)}): forbidding repetition reduces the choices at each position, while allowing it increases them.`,
      }),
    ];
    return {
      title: 'Counting · license plate',
      statement: `<p>In a license plate, the first <b>${k}</b> positions are filled with letters (26-letter alphabet) and the last <b>${m}</b> positions with digits (0–9). ${rep ? 'Letters and digits <b>may repeat</b>.' : '<b>No letter or digit may repeat</b>.'} How many different ${k + m}-position license plates can be made?${p.note ? ref(p.note) : ''}</p>`,
      viz: slotsViz(labels, counts, 0, cap),
      steps,
      solution: `<b>${expr} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'plate', params: { k, m, rep }, answer: total.toString() },
    };
  }
  function genPlate(rng) {
    return { k: rng.int(2, 3), m: rng.int(2, 4), rep: rng.chance(0.5) };
  }

  // ---- menu (Halloween)
  const MENU_THEMES = [
    { intro: 'In a costume chest, there are', names: ['outfit', 'hat', 'accessory'], pl: ['outfits', 'hats', 'accessories'] },
    { intro: 'On a café menu, there are', names: ['main dish', 'drink', 'side'], pl: ['main dishes', 'drinks', 'sides'] },
    { intro: 'At a pizza shop, there are', names: ['crust', 'sauce', 'topping'], pl: ['crusts', 'sauces', 'toppings'] },
    { intro: 'At a phone store, there are', names: ['phone model', 'color', 'accessory'], pl: ['phone models', 'colors', 'accessories'] },
  ];
  function menuFactors(mode, n, j) {
    const fac = n.slice();
    if (mode === 'skip') return n.map((x) => x + 1);
    if (mode === 'subsetLast') fac[2] = 2 ** n[2];
    if (mode === 'upTo') fac[2] = rangeN(j).reduce((a, i) => a + Number(Cb(n[2], i + 1)), 0);
    return fac;
  }
  const Cb = (n, k) => K.C(n, k);
  // independent check: allowed selection SIZES per category, counted with enumSubsets; then leaves of the 3-fold product
  function menuEnum(mode, n, j) {
    const sizes = (i) => {
      if (mode === 'one') return [1];
      if (mode === 'skip') return [0, 1];
      if (i < 2) return [1];
      if (mode === 'subsetLast') return rangeN(n[2] + 1);
      return rangeN(j).map((x) => x + 1);
    };
    const cnt = n.map((ni, i) => Number(sizes(i).reduce((a, s) => a + subsetCount(ni, s), 0n)));
    let leaves = 0;
    for (let a = 0; a < cnt[0]; a++) for (let b = 0; b < cnt[1]; b++) for (let c = 0; c < cnt[2]; c++) leaves++;
    return BigInt(leaves);
  }
  function buildMenu(p) {
    const { mode, sizes: n, names, pl, intro, j } = p;
    const fac = menuFactors(mode, n, j);
    const total = prod(fac);
    must(total, menuEnum(mode, n, j), 'menu total');
    const [c0, c1, c2] = names;
    const [p0, p1, p2] = pl || names;
    const modeText = {
      one: '<b>Exactly one</b> item is chosen from each category.',
      skip: 'One item may be chosen from each category, or <b>none at all</b> (one or more categories may be skipped; skipping all is also a choice).',
      subsetLast: `Exactly one item is chosen from each of the first two categories, while <b>any number</b> of items (including none) may be chosen from the <b>${c2}</b> category.`,
      upTo: `Exactly one item is chosen from each of the first two categories, and at least 1 and <b>at most ${j}</b> items are chosen from the <b>${c2}</b> category.`,
    }[mode];
    const lastFacHtml = {
      one: `${n[2]}`,
      skip: `${n[2]} + 1`,
      subsetLast: `2${U(n[2])}`,
      upTo: rangeN(j).map((i) => Csym(n[2], i + 1)).join(' + '),
    }[mode];
    const forms = {
      one: n.join(' · '),
      skip: n.map((x) => `(${x}+1)`).join(' · '),
      subsetLast: `${n[0]} · ${n[1]} · 2${U(n[2])}`,
      upTo: `${n[0]} · ${n[1]} · [${rangeN(j).map((i) => Csym(n[2], i + 1)).join(' + ')}]`,
    };
    const vals = {
      one: prod(n), skip: prod(n.map((x) => x + 1)), subsetLast: BigInt(n[0] * n[1]) * 2n ** BigInt(n[2]),
      upTo: BigInt(n[0] * n[1]) * BigInt(menuFactors('upTo', n, j)[2]),
    };
    const modes = ['one', 'skip', 'subsetLast', 'upTo'];
    const wrongs = modes.filter((x) => x !== mode).map((x) => ({ h: forms[x], v: vals[x] }));
    wrongs.push({ h: n.join(' + '), v: BigInt(sum(n)) });
    const colLab = [c0, c1, c2];
    const cap = 'Factor per category';
    const vz = (shown) => ({
      type: 'matrix', caption: cap, corner: '', rowLabels: ['items', 'factor'], colLabels: colLab,
      cells: [n.map(String), fac.map((f) => (shown ? String(f) : '?'))],
      cls: [n.map(() => ''), fac.map(() => (shown ? 'hl' : ''))],
    });
    const reasons = {
      one: {
        right: 'The choices are sequential stages, and the number of options at each stage is unaffected by previous choices; therefore they are multiplied.',
        wrong: ['The categories are alternatives to one another, so the counts are added.', 'Only the category with the most items determines the result.', 'Order matters, so factorials are required.'],
      },
      skip: {
        right: '“Choose none” is also a distinct outcome: one “empty” option is added to each category, turning n into n+1.',
        wrong: ['An empty choice does not count as a costume/menu, so n suffices.', 'The “none” option adds +1 once to the final sum across all categories.', 'An extra factor of 2 is needed for each item (include/exclude).'],
      },
      subsetLast: {
        right: `Each ${c2} has two outcomes (included / excluded); for ${n[2]} items that gives 2·2·…·2 = 2${U(n[2])} (including choosing none).`,
        wrong: [`${n[2]}! permutations are required.`, `There are ${n[2]} + 1 choices: how many items to pick.`, `There are 2 · ${n[2]} choices.`],
      },
      upTo: {
        right: `Cases for the number of ${p2} chosen (1, 2, …, ${j}) are mutually exclusive → add them; then multiply by the other categories.`,
        wrong: [`Each case requires another multiplication: ${rangeN(j).map((i) => Csym(n[2], i + 1)).join(' · ')}.`, `Only selections of exactly ${j} items are counted: ${Csym(n[2], j)}.`, 'All item counts are added to get the answer.'],
      },
    }[mode];
    const steps = [
      pick({
        prompt: 'Which expression gives the number of different combinations?',
        right: { h: forms[mode], v: vals[mode] },
        wrong: wrongs,
        hint: { one: 'Three stages: n<sub>i</sub> choices at each stage.', skip: 'Add one extra option to each category.', subsetLast: 'How many options are there for each item?', upTo: 'The number of chosen items can be 1, 2, …, j: split into cases.' }[mode],
        explain: `Generalized basic principle: multiply the stage counts. Here the right expression is <b>${forms[mode]}</b>.`,
        vizDuring: vz(false),
      }),
      num({
        prompt: `Enter <b>how many choices</b> there are for each of the three categories (the factors): ${c0}, ${c1}, ${c2}.`,
        fields: [{ label: c0, answer: fac[0] }, { label: c1, answer: fac[1] }, { label: c2, answer: fac[2] }],
        hint: { one: 'The item counts.', skip: 'Item count + 1 (empty option).', subsetLast: `2${U('n')} for the last category.`, upTo: `Last category: ${rangeN(j).map((i) => Csym(n[2], i + 1)).join(' + ')}.` }[mode],
        explain: `${c0}: ${fac[0]}, ${c1}: ${fac[1]}, ${c2}: ${lastFacHtml}${mode === 'one' ? '' : ' = '}${mode === 'one' ? '' : '<b>' + fac[2] + '</b>'}${mode === 'upTo' ? ` (${rangeN(j).map((i) => Cb(n[2], i + 1)).join(' + ')} = ${fac[2]})` : ''}.`,
        viz: vz(true),
      }),
      num({
        prompt: `How many different combinations are there in total?`,
        fields: [{ label: 'Total', answer: total }],
        explain: `${fac.join(times)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: [vz(true), model(`${forms[mode]} = ${fmt(total)}`)],
      }),
      pick({
        prompt: 'What is the justification for this calculation?',
        right: { h: reasons.right },
        wrong: reasons.wrong.map((h) => ({ h })),
        explain: reasons.right,
      }),
    ];
    return {
      title: p.notes ? 'Counting · Halloween costumes' : 'Counting · menu / combination',
      statement: `<p>${intro} <b>${n[0]}</b> different ${p0}, <b>${n[1]}</b> different ${p1}, and <b>${n[2]}</b> different ${p2}. ${modeText} How many different combinations can be formed?${p.note ? ref(p.note) : ''}</p>`,
      viz: vz(false),
      steps,
      solution: `<b>${forms[mode]} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'menu', params: { mode, sizes: n, j }, answer: total.toString() },
    };
  }
  function genMenu(rng) {
    const mode = rng.pick(['one', 'skip', 'skip', 'subsetLast', 'upTo']);
    const th = rng.pick(MENU_THEMES);
    const n = [rng.int(2, 6), rng.int(2, 6), rng.int(3, mode === 'subsetLast' ? 8 : 9)];
    const j = rng.int(2, 3);
    if (mode === 'upTo' && n[2] <= j + 1) return null;
    if (mode === 'one' && prod(n) < 20n) return null;
    return { mode, sizes: n, names: th.names, pl: th.pl, intro: th.intro, j };
  }

  // ---- even / odd k-digit numbers (no repetition, first digit ≠ 0)
  function bruteNumbers(D, k, parity) {
    let c = 0n;
    const used = Array(D.length).fill(false);
    const cur = [];
    (function rec() {
      if (cur.length === k) {
        if (cur[0] === 0) return;
        if ((cur[k - 1] % 2 === 0) === (parity === 'even')) c++;
        return;
      }
      for (let i = 0; i < D.length; i++) {
        if (used[i]) continue;
        used[i] = true; cur.push(D[i]); rec(); cur.pop(); used[i] = false;
      }
    })();
    return c;
  }
  const PLACES = { 3: ['hundreds', 'tens', 'ones'], 4: ['thousands', 'hundreds', 'tens', 'ones'] };
  function buildEvenOdd(p) {
    const { D, k, parity } = p;
    const d = D.length;
    const ne = D.filter((x) => x !== 0 && x % 2 === 0).length;
    const no = D.filter((x) => x % 2 === 1).length;
    const mid = K.P(d - 2, k - 2);
    const caseA = K.P(d - 1, k - 1);
    const caseB = BigInt(ne) * BigInt(d - 2) * mid;
    const oddN = BigInt(no) * BigInt(d - 2) * mid;
    const evenN = caseA + caseB;
    const total = parity === 'even' ? evenN : oddN;
    const other = parity === 'even' ? oddN : evenN;
    const allN = BigInt(d - 1) * K.P(d - 1, k - 1);
    const bE = bruteNumbers(D, k, 'even'), bO = bruteNumbers(D, k, 'odd');
    must(evenN, bE, 'even numbers (enumeration)');
    must(oddN, bO, 'odd numbers (enumeration)');
    must(evenN + oddN, allN, 'even + odd = all valid numbers');
    const places = PLACES[k];
    const par = parity === 'even' ? 'even' : 'odd';
    const parOther = parity === 'even' ? 'odd' : 'even';
    const dList = D.join(', ');
    const casesViz = (shown) => {
      const rowsA = [d - 1]; for (let i = 1; i < k - 1; i++) rowsA.push(d - 1 - i); rowsA.push(1);
      const rowsB = [d - 2]; for (let i = 0; i < k - 2; i++) rowsB.push(d - 2 - i); rowsB.push(ne);
      if (parity === 'even') {
        return {
          type: 'matrix', caption: 'Choices per position by case', corner: 'Case', colLabels: places,
          rowLabels: ['ones = 0', 'ones ≠ 0 (even)'],
          cells: [rowsA.map((x) => (shown >= 1 ? x : '?')), rowsB.map((x) => (shown >= 2 ? x : '?'))],
          cls: [rowsA.map(() => (shown >= 1 ? 'hl' : '')), rowsB.map(() => (shown >= 2 ? 'hl' : ''))],
        };
      }
      const arr = [d - 2]; for (let i = 0; i < k - 2; i++) arr.push(d - 2 - i); arr.push(no);
      return {
        type: 'matrix', caption: 'Choices per position (ones digit filled first)', corner: '', colLabels: places, rowLabels: ['choices'],
        cells: [arr.map((x) => (shown ? x : '?'))], cls: [arr.map(() => (shown ? 'hl' : ''))],
      };
    };
    const steps = [];
    steps.push(pick({
      prompt: `Which approach is correct? (Constraints: the number must be ${par}, the first digit cannot be 0, and digits cannot repeat.)`,
      right: parity === 'even'
        ? { h: 'Start with the constrained position (ones) and <b>split into two cases</b>: “ones = 0” vs. “ones ≠ 0”; then add the cases.' }
        : { h: 'Start with the constrained position (ones), then choose the first digit (cannot be 0); the result is a single product.' },
      wrong: [
        { h: 'Put d choices in every position left-to-right and multiply; adjust for constraints afterward.' },
        { h: `Count all ${k}-digit numbers first, then divide by 2 (half are ${par}).` },
        parity === 'even'
          ? { h: 'A single product suffices: 3 choices for ones, then decreasing counts for the remaining positions.' }
          : { h: 'Split into two cases: ones = 0 / ones ≠ 0.' },
      ],
      hint: parity === 'even' ? '0 is both an even digit and forbidden in the leading position.' : '0 is not an odd digit: the ones digit never uses 0, but it reduces the choices for the leading digit.',
      explain: parity === 'even'
        ? 'If 0 is used in the ones place, the leading position no longer needs to avoid 0; if 0 is not in the ones place, 0 is still excluded from the leading position. Since the counts differ in the two cases, we split into cases and add (Week 1 p.48).'
        : 'The ones digit is odd (cannot be 0). The first digit cannot be 0 and cannot reuse the ones digit, leaving d−2 choices for the first digit. A single product suffices.',
      vizDuring: casesViz(0),
    }));
    if (parity === 'even') {
      steps.push(num({
        prompt: `<b>Case 1: ones digit is 0.</b> The remaining ${k - 1} positions (${places.slice(0, k - 1).join(', ')}) are filled from the remaining ${d - 1} digits without repetition. How many numbers?`,
        fields: [{ label: 'Case 1', answer: caseA }],
        hint: `1 · ${rangeN(k - 1).map((i) => d - 1 - i).join(' · ')}`,
        explain: `Ones: 1 way (0); then ${rangeN(k - 1).map((i) => d - 1 - i).join(' · ')} → 1 · ${rangeN(k - 1).map((i) => d - 1 - i).join(' · ')} = <b>${caseA}</b>.`,
        viz: casesViz(1),
      }));
      steps.push(num({
        prompt: `<b>Case 2: ones digit is not 0</b> (one of the nonzero even digits). How many choices are there for the ones digit, and how many numbers are obtained in this case? (Fill ones first, then ${places[0]} — cannot be 0 —, then the remaining positions.)`,
        fields: [{ label: 'Choices for ones', answer: ne }, { label: 'Case 2', answer: caseB }],
        hint: `${d - 2} choices remain for the ${places[0]} place (excluding 0 and the ones digit); the remaining ${k - 2} positions come from ${d - 2} digits.`,
        explain: `Ones: ${ne} choices. ${places[0]}: ${d - 2}. Remaining ${k - 2} positions: ${rangeN(k - 2).map((i) => d - 2 - i).join(' · ')} → ${ne} · ${d - 2} · ${rangeN(k - 2).map((i) => d - 2 - i).join(' · ')} = <b>${caseB}</b>.`,
        viz: casesViz(2),
      }));
      steps.push(num({
        prompt: `Since the cases are mutually exclusive, we add them. How many ${par} ${k}-digit numbers are there?`,
        fields: [{ label: 'Total', answer: total }],
        explain: `${caseA} + ${caseB} = <b>${total}</b>.`,
        result: true,
      }));
    } else {
      steps.push(num({
        prompt: `Fill the <b>ones</b> digit first, then the <b>${places[0]}</b> digit. How many choices are there for ones (odd digits), and how many remain for the ${places[0]} digit (cannot be 0 or the ones digit)?`,
        fields: [{ label: 'Choices for ones', answer: no }, { label: `Choices for ${places[0]}`, answer: d - 2 }],
        explain: `Odd digits: ${D.filter((x) => x % 2 === 1).join(', ')} → ${no} choices. Excluding 0 from the remaining ${d - 1} digits leaves ${d - 2} choices for the ${places[0]} place.`,
        viz: casesViz(1),
      }));
      steps.push(num({
        prompt: `The remaining ${k - 2} middle positions (0 may now be used) are filled without repetition from the remaining ${d - 2} digits. In how many ways?`,
        fields: [{ label: 'Middle positions', answer: mid }],
        explain: `The ${k - 2} middle positions are filled without repetition from the remaining ${d - 2} digits (0 is now allowed since the first digit is set): ${rangeN(k - 2).map((i) => d - 2 - i).join(' · ')} = <b>${mid}</b>.`,
      }));
      steps.push(num({
        prompt: `How many ${par} ${k}-digit numbers are there?`,
        fields: [{ label: 'Total', answer: total }],
        explain: `${no} · ${d - 2} · ${mid} = <b>${total}</b>.`,
        result: true,
      }));
    }
    steps.push(num({
      prompt: `<b>Check.</b> Using these digits without repetition and with leading digit ≠ 0, there are (${d - 1}) · P(${d - 1}, ${k - 1}) = ${allN} ${k}-digit numbers in total. How many of them are ${parOther}?`,
      fields: [{ label: `${parOther} numbers`, answer: other }],
      hint: `All numbers − ${par} numbers.`,
      explain: `${allN} − ${total} = <b>${other}</b>. Enumeration agrees: ${par} = ${total}, ${parOther} = ${other}.`,
    }));
    return {
      title: `Counting · ${par} ${k}-digit numbers`,
      statement: `<p>Using the digits <b>${dList}</b> with each digit used <b>at most once</b>, how many <b>${par}</b> ${k}-digit numbers can be formed? (The first digit cannot be 0.)${p.note ? ref(p.note) : ''}</p>`,
      viz: casesViz(0),
      steps,
      solution: parity === 'even' ? `<b>${caseA} + ${caseB} = ${total}</b>` : `<b>${no} · ${d - 2} · ${mid} = ${total}</b>`,
      data: { drill: 'counting-principle', kind: 'evenodd', params: { D, k, parity }, answer: total.toString() },
    };
  }
  function genEvenOdd(rng) {
    const size = rng.int(5, 6);
    const pool = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, size - 1);
    const D = [0].concat(pool).sort((a, b) => a - b);
    const k = rng.pick([3, 4]);
    const parity = rng.pick(['even', 'odd']);
    const ne = D.filter((x) => x !== 0 && x % 2 === 0).length;
    const no = D.filter((x) => x % 2 === 1).length;
    if (ne < 1 || no < 2) return null;
    return { D, k, parity };
  }

  // ---- functions {1..n} → {0..m−1}
  function buildFunc(p) {
    const { n, m } = p;
    const total = BigInt(m) ** BigInt(n);
    // enumeration with an odometer
    let c = 0;
    const dig = Array(n).fill(0);
    for (;;) {
      c++;
      let i = 0;
      while (i < n && ++dig[i] === m) { dig[i] = 0; i++; }
      if (i === n) break;
    }
    must(total, c, 'number of functions (enumeration)');
    const vals = m === 2 ? '{0, 1}' : `{${rangeN(m).join(', ')}}`;
    const one = BigInt(m) ** BigInt(n - 1);
    const steps = [
      pick({
        prompt: `A function f assigns to each of 1, 2, …, ${n} a value from ${vals}. Which expression gives the total number of functions?`,
        right: { h: `${m}${U(n)}`, v: total },
        wrong: [{ h: `${n}${U(m)}`, v: BigInt(n) ** BigInt(m) }, { h: `${m} · ${n}`, v: BigInt(m * n) }, { h: `${n}!`, v: K.fact(n) }, { h: `${m}!`, v: K.fact(m) }],
        hint: 'How many values can be chosen for each point? How many points are there?',
        explain: `There are ${m} choices for f(i) and ${n} points; since the choices are sequential stages, we get ${m} · ${m} · … · ${m} = ${m}${U(n)} (Week 1 p.46).`,
      }),
      num({
        prompt: `Suppose f(1) is already fixed to a value in ${vals}. How many functions remain?`,
        fields: [{ label: 'With f(1) fixed', answer: one }],
        explain: `${n - 1} points remain, each with ${m} choices: ${m}${U(n - 1)} = <b>${fmt(one)}</b>. Each choice for f(1) gives the same number of functions; ${m} values × ${fmt(one)} = ${fmt(total)}.`,
      }),
      num({
        prompt: `How many different functions can be defined in total?`,
        fields: [{ label: 'Number of functions', answer: total }],
        explain: `${m}${U(n)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: model(`${n} points × ${m} values ⇒ ${m}${U(n)} = ${fmt(total)}`),
      }),
      pick({
        prompt: 'If the number of points n increases by 1, how does the number of functions change?',
        right: { h: `Multiplied by ${m}` },
        wrong: [{ h: `Increases by ${m}` }, { h: `Multiplied by (n+1)` }, { h: 'Stays the same' }, { h: m === 2 ? 'Triples' : 'Doubles' }],
        explain: `m${U('n+1')} = m · m${U('n')}: each new point introduces one more factor of m (m = ${m}).`,
      }),
    ];
    return {
      title: 'Counting · number of functions',
      statement: `<p>How many different functions defined on {1, 2, …, ${n}} take values ${m === 2 ? '<b>0 or 1</b>' : `in <b>${vals}</b>`}?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>${m}${U(n)} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'func', params: { n, m }, answer: total.toString() },
    };
  }
  function genFunc(rng) {
    const m = rng.pick([2, 2, 2, 3, 4]);
    const n = m === 2 ? rng.int(5, 12) : m === 3 ? rng.int(3, 6) : rng.int(3, 5);
    return { n, m };
  }

  // ---- subsets (include / exclude)
  function buildSubsets(p) {
    const { n, variant } = p;
    const asked = variant === 'nonempty' ? 2n ** BigInt(n) - 1n : variant === 'must' ? 2n ** BigInt(n - 1) : 2n ** BigInt(n + 1);
    const nn = variant === 'plus' ? n + 1 : n;
    let c = 0n;
    for (let mask = 0; mask < 1 << nn; mask++) {
      if (variant === 'nonempty' && mask === 0) continue;
      if (variant === 'must' && !(mask & 1)) continue;
      c++;
    }
    must(asked, c, 'subset count (bitmask)');
    const base = 2n ** BigInt(n);
    const q = {
      nonempty: `If at least one topping must be chosen (no plain pizza), how many different pizzas can be made?`,
      must: `If one specific topping (say, extra cheese) <b>must</b> be included and the others are optional, how many different pizzas can be made?`,
      plus: `If the shop adds one more topping (total ${n + 1} toppings, all optional), how many different pizzas can be made?`,
    }[variant];
    const steps = [
      pick({
        prompt: 'How many outcomes are there for each topping, and how do the toppings combine?',
        right: { h: '2 outcomes (on the pizza / not on it); since toppings are sequential stages, they multiply: <b>2 · 2 · … · 2</b>.' },
        wrong: [{ h: `Each topping has ${n} outcomes: ${n}${U(n)}.` }, { h: `The number of chosen toppings can be 0, 1, …, ${n}; multiply those ${n + 1} numbers.` }, { h: `Order matters: ${n}! arrangements.` }],
        explain: 'Each topping has two options (“include” or “exclude”). For n toppings → 2·2·…·2 = 2<sup>n</sup> subsets (including the empty set and the full set).',
      }),
      num({
        prompt: `With no restrictions (${n} toppings, all optional), how many different pizzas can be made?`,
        fields: [{ label: 'Unrestricted', answer: base }],
        explain: `2${U(n)} = <b>${fmt(base)}</b>.`,
      }),
      num({
        prompt: q,
        fields: [{ label: 'Result', answer: asked }],
        hint: { nonempty: 'How many empty selections are there? Subtract.', must: 'Only 1 choice remains for the required topping; the other n−1 are free.', plus: 'The new topping adds one more factor of 2.' }[variant],
        explain: {
          nonempty: `2${U(n)} − 1 = ${fmt(base)} − 1 = <b>${fmt(asked)}</b> (choosing no toppings is a single case).`,
          must: `1 choice for the required topping, 2${U(n - 1)} for the other ${n - 1} toppings → <b>${fmt(asked)}</b>.`,
          plus: `2${U(n + 1)} = 2 · 2${U(n)} = <b>${fmt(asked)}</b>.`,
        }[variant],
        result: true,
      }),
      pick({
        prompt: 'How does the empty selection (no toppings) enter this count?',
        right: { h: variant === 'nonempty' ? 'It is 1 outcome and is subtracted.' : variant === 'must' ? 'Since one topping is required, it never occurs.' : 'It is 1 outcome and is included in the count.' },
        wrong: [{ h: 'It is never counted.' }, { h: `It counts as ${n} outcomes (one per topping).` }, { h: 'It is only counted when all toppings are chosen.' }],
        explain: 'The empty set is also a subset, so it is included in 2<sup>n</sup>. When the problem requires “at least one,” subtract 1; when one topping is mandatory, the empty selection cannot occur.',
      }),
    ];
    return {
      title: 'Counting · include / exclude (2ⁿ)',
      statement: `<p>A pizza shop offers <b>${n}</b> different toppings. Each topping is either placed on the pizza or omitted; the set of chosen toppings determines the pizza (order does not matter). ${q}</p>`,
      steps,
      solution: `<b>${fmt(asked)}</b>`,
      data: { drill: 'counting-principle', kind: 'subsets', params: { n, variant }, answer: asked.toString() },
    };
  }
  function genSubsets(rng) {
    return { n: rng.int(4, 9), variant: rng.pick(['nonempty', 'must', 'plus']) };
  }

  // ---- stages (generalized basic principle)
  const STAGE_THEMES = [
    { intro: (n) => `A trip from city A to city ${String.fromCharCode(65 + n.length)} proceeds in ${n.length} consecutive stages: ${n.map((x, i) => `<b>${x}</b> different roads from ${String.fromCharCode(65 + i)} to ${String.fromCharCode(66 + i)}`).join(', ')}.`, q: 'How many different routes are there from A to the last city?', labels: (n) => n.map((x, i) => `${String.fromCharCode(65 + i)}→${String.fromCharCode(66 + i)}`) },
    { intro: (n) => `A committee consists of ${['freshmen', 'sophomores', 'juniors', 'seniors'].slice(0, n.length).map((c, i) => `<b>${n[i]}</b> ${c}`).join(', ')}.`, q: 'How many different subcommittees can be formed with one student from each class?', labels: (n) => n.map((x, i) => ['Freshman', 'Sophomore', 'Junior', 'Senior'][i]) },
  ];
  function buildStages(p) {
    const n = p.sizes;
    const total = prod(n);
    let leaves = 0;
    const walk = (d) => { if (d === n.length) { leaves++; return; } for (let i = 0; i < n[d]; i++) walk(d + 1); };
    walk(0);
    must(total, leaves, 'multi-stage choice (leaf count)');
    const labels = p.labels;
    const vz = (shown) => slotsViz(labels, n, shown, 'Number of choices per stage');
    const steps = [
      pick({
        prompt: 'How are the numbers of choices at each stage combined?',
        right: { h: '<b>Multiplied</b>: n<sub>1</sub> · n<sub>2</sub> · … · n<sub>r</sub> (regardless of the outcome of previous stages, the next stage has n<sub>i</sub> ways).' },
        wrong: [{ h: 'Added: n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub>' }, { h: 'Take the largest number of choices.' }, { h: `Multiply and divide by r! (${n.length}!).` }],
        explain: 'Generalized basic principle (Week 1 p.38): in an r-stage experiment, the total number of outcomes is n<sub>1</sub>·n<sub>2</sub>·…·n<sub>r</sub>.',
        vizDuring: vz(0),
      }),
    ];
    if (n.length > 2) {
      const p2 = n[0] * n[1];
      steps.push(num({
        prompt: `How many combined outcomes are there for the first two stages (${labels[0]} and ${labels[1]})?`,
        fields: [{ label: 'First two stages', answer: p2 }],
        explain: `${n[0]} · ${n[1]} = <b>${p2}</b>. For each of these, the third stage has ${n[2]} ways.`,
        viz: vz(2),
      }));
    }
    steps.push(num({
      prompt: p.q,
      fields: [{ label: 'Total', answer: total }],
      explain: `${n.join(times)} = <b>${fmt(total)}</b>.`,
      result: true,
      viz: [vz(n.length), model(`${n.join(' · ')} = ${fmt(total)}`)],
    }));
    steps.push(pick({
      prompt: 'When would addition be used in counting instead?',
      right: { h: 'When outcomes split into mutually exclusive cases (either this case or that case); each case is counted separately and added.' },
      wrong: [{ h: 'When there are more than three stages.' }, { h: 'When the stage counts are unequal.' }, { h: 'Never; in counting we always multiply.' }],
      explain: 'Sequential stages are multiplied; mutually exclusive cases are added (e.g., Week 1 p.48: ones = 0 vs. ones ≠ 0).',
    }));
    return {
      title: p.title || 'Counting · multi-stage selection',
      statement: `<p>${p.intro} ${p.q}${p.note ? ref(p.note) : ''}</p>`,
      viz: vz(0),
      steps,
      solution: `<b>${n.join(' · ')} = ${fmt(total)}</b>`,
      data: { drill: 'counting-principle', kind: 'stages', params: { sizes: n }, answer: total.toString() },
    };
  }
  function genStages(rng) {
    const th = rng.pick(STAGE_THEMES);
    const r = rng.int(3, 4);
    const sizes = rangeN(r).map(() => rng.int(2, 7));
    const total = Number(prod(sizes));
    if (total < 12 || total > 900) return null;
    return { sizes, intro: th.intro(sizes), q: th.q, labels: th.labels(sizes) };
  }

  // ---- notes list (counting-principle)
  const NOTES1 = [
    { id: 'dice', answer: 36n, build: () => buildStages({ sizes: [6, 6], intro: 'A pair of dice is rolled once: the first die can land in 6 ways, and (in each case) the second die can land in 6 ways.', q: 'How many points are in the sample space?', labels: ['1st die', '2nd die'], title: 'Counting · pair of dice', note: 'Week 1 p.35' }) },
    { id: 'mother-child', answer: 30n, build: () => buildStages({ sizes: [10, 3], intro: 'In a small community there are 10 women, and each woman has 3 children. One woman and one of her children are to be chosen as “Mother and Child of the Year.”', q: 'How many different choices are possible?', labels: ['mother', 'child'], title: 'Counting · mother and child', note: 'Week 1 p.36–37' }) },
    { id: 'subcommittee', answer: 120n, build: () => buildStages({ sizes: [3, 4, 5, 2], intro: 'A planning committee consists of <b>3</b> freshmen, <b>4</b> sophomores, <b>5</b> juniors, and <b>2</b> seniors.', q: 'How many different 4-person subcommittees can be chosen with 1 student from each class?', labels: ['Freshman', 'Sophomore', 'Junior', 'Senior'], title: 'Counting · subcommittee', note: 'Week 1 p.39–40' }) },
    { id: 'plate-rep', answer: 175760000n, build: () => buildPlate({ k: 3, m: 4, rep: true, note: 'Week 1 p.41–42' }) },
    { id: 'plate-norep', answer: 78624000n, build: () => buildPlate({ k: 3, m: 4, rep: false, note: 'Week 1 p.43–44' }) },
    { id: 'even-4digit', answer: 156n, build: () => buildEvenOdd({ D: [0, 1, 2, 5, 6, 9], k: 4, parity: 'even', note: 'Week 1 p.47–48' }) },
    { id: 'halloween-a', answer: 180n, build: () => buildMenu({ mode: 'one', sizes: [4, 5, 9], names: ['outfit', 'hat', 'accessory'], pl: ['outfits', 'hats', 'accessories'], intro: 'In the family’s attic “Halloween costumes” chest, there are', j: 3, notes: true, note: 'Week 2 p.15–17' }) },
    { id: 'halloween-b', answer: 300n, build: () => buildMenu({ mode: 'skip', sizes: [4, 5, 9], names: ['outfit', 'hat', 'accessory'], pl: ['outfits', 'hats', 'accessories'], intro: 'In the family’s attic “Halloween costumes” chest, there are', j: 3, notes: true, note: 'Week 2 p.18–19' }) },
    { id: 'halloween-c', answer: 10240n, build: () => buildMenu({ mode: 'subsetLast', sizes: [4, 5, 9], names: ['outfit', 'hat', 'accessory'], pl: ['outfits', 'hats', 'accessories'], intro: 'In the family’s attic “Halloween costumes” chest, there are', j: 3, notes: true, note: 'Week 2 p.20–21' }) },
    { id: 'halloween-d', answer: 2580n, build: () => buildMenu({ mode: 'upTo', sizes: [4, 5, 9], names: ['outfit', 'hat', 'accessory'], pl: ['outfits', 'hats', 'accessories'], intro: 'In the family’s attic “Halloween costumes” chest, there are', j: 3, notes: true, note: 'Week 2 p.22–23' }) },
  ];
  const KINDS1 = { plate: [genPlate, buildPlate], menu: [genMenu, buildMenu], evenodd: [genEvenOdd, buildEvenOdd], func: [genFunc, buildFunc], subsets: [genSubsets, buildSubsets], stages: [genStages, buildStages] };
  const KIND_W1 = ['plate', 'menu', 'menu', 'evenodd', 'func', 'subsets', 'stages'];

  const NOTES_OPT = { key: 'notes', label: 'Use lecture-note examples', type: 'checkbox', default: false };

  function makeGenerate(notes, kindsMap, weights, label) {
    return function generate(rng, opts) {
      opts = opts || {};
      if (opts.notes) {
        const i = opts.noteIndex != null ? opts.noteIndex : rng.int(0, notes.length - 1);
        return notes[i].build();
      }
      for (let tries = 0; tries < 400; tries++) {
        const kind = rng.pick(weights);
        const p = kindsMap[kind][0](rng);
        if (!p) continue;
        return kindsMap[kind][1](p);
      }
      throw new Error(label + ': no suitable problem found');
    };
  }

  PT.registerDrill({
    id: 'counting-principle',
    topic: '1.2',
    title: 'Basic principle of counting',
    description: 'Multi-stage choices: license plates (letters + digits, with/without repetition), menu and costume combinations (n+1 with “none”, 2<sup>n</sup> include/exclude per item), even/odd k-digit numbers (case split), and 0/1 functions.',
    options: [NOTES_OPT],
    NOTES: NOTES1,
    kinds: Object.keys(KINDS1),
    generate: makeGenerate(NOTES1, KINDS1, KIND_W1, 'counting-principle'),
  });

  // =====================================================================================================
  //  DRILL 2 · permutations
  // =====================================================================================================
  const fact = (n) => K.fact(n);
  const factProd = (a) => a.reduce((x, y) => x * fact(y), 1n);
  const factStr = (a) => a.map((x) => `${x}!`).join(' · ');

  // ---- order: n!
  const ORDER_CTX = [
    (n) => `${n} people are to line up in a queue.`,
    (n) => `${n} distinct books are to be arranged side by side on a shelf.`,
    (n) => `${n} distinct trophies are to be lined up in a display case.`,
  ];
  function buildOrder(p) {
    const n = p.n;
    const total = fact(n);
    must(total, prod(rangeN(n).map((i) => n - i)), 'n! (product)');
    if (n <= 8) { let c = 0; K.enumPerms(rangeN(n), () => c++); must(total, c, 'n! (enumPerms)'); }
    const less = fact(n - 1);
    const steps = [
      pick({
        prompt: 'How many different orderings are there? Which expression is correct?',
        right: { h: `n · (n−1) · … · 2 · 1 = n!`, v: total },
        wrong: [{ h: `n${U('n')}`, v: BigInt(n) ** BigInt(n) }, { h: `2${U('n')}`, v: 2n ** BigInt(n) }, { h: `C(n, 2)`, v: Cb(n, 2) }],
        explain: 'There are n choices for the first position, n−1 for the second (since the used item cannot be reused), …, and 1 for the last: n! (Week 1 p.50–52).',
      }),
      num({
        prompt: `One item has been placed in the first position. In how many ways can the remaining ${n - 1} items be ordered?`,
        fields: [{ label: `${n - 1}!`, answer: less }],
        explain: `(${n} − 1)! = ${rangeN(n - 1).map((i) => n - 1 - i).join(' · ')} = <b>${fmt(less)}</b>.`,
      }),
      num({
        prompt: `${p.ctx} How many different orderings are there?`,
        fields: [{ label: `${n}!`, answer: total }],
        explain: `${n} · ${fmt(less)} = <b>${fmt(total)}</b> (= ${n}!).`,
        result: true,
        viz: slotsViz(rangeN(n).map((i) => `${i + 1}.`), rangeN(n).map((i) => n - i), n, 'Choices per position'),
      }),
      pick({
        prompt: 'Why is the answer n! rather than n<sup>n</sup>?',
        right: { h: 'An item placed in one position is no longer available for later positions (sampling without replacement); the number of choices drops by 1 at each step.' },
        wrong: [{ h: 'All n items can be reused at every position.' }, { h: 'Order does not matter, so division is needed.' }, { h: 'The last position has 0 choices, making the product zero.' }],
        explain: 'Permutation = ordering without replacement: n, n−1, …, 1. With replacement it would be n<sup>n</sup>.',
      }),
    ];
    return {
      title: p.title || 'Permutation · n! orderings',
      statement: `<p>${p.ctx} How many different orderings are there?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>${n}! = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'order', params: { n }, answer: total.toString() },
    };
  }
  function genOrder2(rng) {
    const n = rng.int(5, 8);
    return { n, ctx: rng.pick(ORDER_CTX)(n) };
  }

  // ---- rank: groups ranked among themselves
  function buildRank(p) {
    const [g1, g2] = p.g;
    const [a, b] = p.names;
    const all = fact(g1 + g2);
    const within = fact(g1) * fact(g2);
    let c1 = 0, c2 = 0;
    K.enumPerms(rangeN(g1), () => c1++);
    K.enumPerms(rangeN(g2), () => c2++);
    must(within, BigInt(c1) * BigInt(c2), 'within-group ranking (enumeration)');
    const steps = [
      pick({
        prompt: 'Rankings are counted for “the entire class” and for “each group separately”. Which pairing is correct?',
        right: { h: `(a) ${g1 + g2}!  (b) ${g1}! · ${g2}!` },
        wrong: [{ h: `(a) ${g1}! · ${g2}!  (b) ${g1 + g2}!` }, { h: `(a) ${g1 + g2}!  (b) ${g1}! + ${g2}!` }, { h: `(a) ${g1} · ${g2}  (b) ${g1 + g2}` }],
        explain: `All ${g1 + g2} students have ${g1 + g2}! rankings; ${a} are ranked among themselves in ${g1}! ways, ${b} in ${g2}! ways, and since these are sequential stages they multiply.`,
      }),
      num({
        prompt: `(a) Assuming no ties, how many total rankings of all ${g1 + g2} students are possible?`,
        fields: [{ label: `${g1 + g2}!`, answer: all }],
        explain: `${g1 + g2}! = <b>${fmt(all)}</b>.`,
      }),
      num({
        prompt: `(b) ${a} are ranked among themselves, and ${b} among themselves. First compute ${g1}! and ${g2}!.`,
        fields: [{ label: `${g1}!`, answer: fact(g1) }, { label: `${g2}!`, answer: fact(g2) }],
        explain: `${g1}! = ${fact(g1)}, ${g2}! = ${fact(g2)}.`,
      }),
      num({
        prompt: `(b) How many rankings are possible if ${a} are ranked only among themselves and ${b} only among themselves?`,
        fields: [{ label: `${g1}! · ${g2}!`, answer: within }],
        explain: `${fact(g1)} · ${fact(g2)} = <b>${fmt(within)}</b>.`,
        result: true,
        viz: { type: 'bars', caption: 'Number of rankings', labels: ['(a) all', '(b) within groups'], values: [Number(all), Number(within)], valueLabels: [fmt(all), fmt(within)], decimals: 0, highlight: [1] },
      }),
      pick({
        prompt: 'Why is (b) so much smaller than (a)?',
        right: { h: `In (b), ${a} and ${b} cannot interleave; there are far fewer pairs of “two separate lists” than full ${g1 + g2}-person rankings.` },
        wrong: [{ h: 'In (b), each person is counted twice so it is divided.' }, { h: 'Order does not matter in (b).' }, { h: 'The two numbers are always equal.' }],
        explain: `(a) is ${fmt(all)} while (b) is ${fmt(within)}: forbidding interleaving between groups drastically reduces the count.`,
      }),
    ];
    return {
      title: 'Permutation · ranking within groups',
      statement: `<p>A class has ${g1} ${a} and ${g2} ${b}. After an exam, the students are ranked according to their performance, with no two students achieving the same score.</p><p>(a) How many different rankings are possible? (b) How many different rankings are possible if the ${a} are ranked only among themselves and the ${b} only among themselves?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>(a) ${fmt(all)} · (b) ${fmt(within)}</b>`,
      data: { drill: 'permutations', kind: 'rank', params: { g: p.g }, answer: within.toString(), answerA: all.toString() },
    };
  }
  function genRank(rng) {
    const g1 = rng.int(3, 6), g2 = rng.int(3, 5);
    if (g1 === g2) return null;
    const pair = rng.pick([['men', 'women'], ['freshmen', 'sophomores'], ['domestic students', 'international students']]);
    return { g: [g1, g2], names: pair };
  }

  // ---- kperm
  function buildKPerm(p) {
    const { n, k } = p;
    const total = K.P(n, k);
    let c = 0;
    const used = Array(n).fill(false);
    (function rec(d) {
      if (d === k) { c++; return; }
      for (let i = 0; i < n; i++) { if (used[i]) continue; used[i] = true; rec(d + 1); used[i] = false; }
    })(0);
    must(total, c, 'P(n,k) (DFS)');
    must(total, fact(n) / fact(n - k), 'P(n,k) = n!/(n−k)!');
    const before = K.P(n, k - 1);
    const counts = rangeN(k).map((i) => n - i);
    const labs = rangeN(k).map((i) => `${i + 1}.`);
    const steps = [
      pick({
        prompt: 'Since order matters, how many ordered selections are there? Which expression is correct?',
        right: { h: `P(${n}, ${k}) = ${counts.join(' · ')}`, v: total },
        wrong: [{ h: `C(${n}, ${k})`, v: Cb(n, k) }, { h: `${n}${U(k)}`, v: BigInt(n) ** BigInt(k) }, { h: `${k}!`, v: fact(k) }],
        explain: `Positions are filled sequentially: ${counts.join(' · ')}. This equals n!/(n−k)! = P(n,k) (Week 1 p.58).`,
        vizDuring: slotsViz(labs, counts, 0, 'Choices per position'),
      }),
      num({
        prompt: `How many ways are there to fill the first ${k - 1} positions? (P(${n}, ${k - 1}))`,
        fields: [{ label: `P(${n}, ${k - 1})`, answer: before }],
        explain: `The first ${k - 1} positions are filled sequentially: ${counts.slice(0, k - 1).join(' · ')} = P(${n}, ${k - 1}) = <b>${fmt(before)}</b> ways. For each, ${n - k + 1} choices remain for the last position.`,
        viz: slotsViz(labs, counts, k - 1, 'Choices per position'),
      }),
      num({
        prompt: p.ctx + ' How many different ordered selections are possible?',
        fields: [{ label: `P(${n}, ${k})`, answer: total }],
        explain: `${fmt(before)} · ${n - k + 1} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: slotsViz(labs, counts, k, 'Choices per position'),
      }),
      pick({
        prompt: `If order did not matter, selections of the same ${k} items would be considered identical. By what number would the result be divided?`,
        right: { h: `${k}! = ${fact(k)}`, v: fact(k) },
        wrong: [{ h: `${n}! = ${fact(n)}`, v: fact(n) }, { h: `(${n} − ${k})! = ${fact(n - k)}`, v: fact(n - k) }, { h: `${k}`, v: BigInt(k) }, { h: `${n}`, v: BigInt(n) }, { h: `${n} · ${k} = ${n * k}`, v: BigInt(n * k) }],
        explain: `The ${k}! orderings of the same ${k} items correspond to a single subset: C(${n}, ${k}) = P(${n}, ${k}) / ${k}! = ${fmt(Cb(n, k))}.`,
      }),
    ];
    return {
      title: 'Permutation · P(n, k)',
      statement: `<p>${p.ctx} How many different ordered selections can be made?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>P(${n}, ${k}) = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'kperm', params: { n, k }, answer: total.toString() },
    };
  }
  function genKPerm(rng) {
    const n = rng.int(6, 12), k = rng.int(2, 4);
    const ctxs = [
      `${n} runners compete in a race; the top ${k} finishers (1st, 2nd${k > 2 ? ', 3rd' : ''}${k > 3 ? ', 4th' : ''}) are to be recorded.`,
      `From ${n} candidates, ${k} distinct offices are to be filled (one person per office, no person holds two offices).`,
      `${k}-letter strings with all distinct letters are to be formed from ${n} distinct letters.`,
    ];
    return { n, k, ctx: rng.pick(ctxs) };
  }

  // ---- word (multiset permutations)
  const WORDS = ['PEPPER', 'BANANA', 'LETTER', 'COFFEE', 'KAYAK', 'ANANAS', 'BALLOON', 'STATUS', 'SUCCESS', 'TOMATO', 'ELEMENT', 'PAPAYA', 'MAMMAL', 'TENNESSEE', 'LEVEL', 'COMMITTEE'];
  function wordCounts(w) {
    const m = new Map();
    for (const ch of w) m.set(ch, (m.get(ch) || 0) + 1);
    return [...m.entries()];
  }
  function buildWord(p) {
    const syms = p.symbols, cnt = p.counts;
    const n = sum(cnt);
    const num_ = fact(n);
    const den = factProd(cnt);
    const total = multinomialSafe(n, cnt);
    must(num_ / den, total, 'n!/(n1!…nr!)');
    must(total, multisetLeaves(cnt), 'distinct arrangements (DFS)');
    const wordTxt = p.word ? `“${p.word}”` : null;
    const cap = 'Letter multiplicities';
    const viz = { type: 'matrix', caption: cap, corner: '', rowLabels: ['count'], colLabels: syms, cells: [cnt.map(String)], cls: [cnt.map((c) => (c > 1 ? 'hl' : ''))] };
    const steps = [
      pick({
        prompt: 'Since identical letters are indistinguishable, which formula is correct?',
        right: { h: `n! / (n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>r</sub>!)` },
        wrong: [{ h: 'n!' }, { h: `n! · (n<sub>1</sub>! · … · n<sub>r</sub>!)` }, { h: `n! / n<sub>1</sub>` }, { h: `n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>r</sub>!` }],
        explain: 'First treat all n objects as distinct to get n!; then permuting identical objects of each type among themselves gives no new arrangement, so each arrangement was overcounted n<sub>1</sub>!…n<sub>r</sub>! times (Week 1 p.60–61).',
        vizDuring: viz,
      }),
      num({
        prompt: `There are ${n} objects in total. How many arrangements would there be if all were distinguishable?`,
        fields: [{ label: `${n}!`, answer: num_ }],
        explain: `${n}! = <b>${fmt(num_)}</b>.`,
      }),
      num({
        prompt: `What is the product of the internal permutations of identical types (${cnt.map((c, i) => `${syms[i]}: ${c}`).join(', ')})?`,
        fields: [{ label: factStr(cnt), answer: den }],
        hint: 'Take the factorial of each multiplicity and multiply (1! = 1).',
        explain: `${factStr(cnt)} = ${cnt.map((c) => fact(c)).join(' · ')} = <b>${fmt(den)}</b>.`,
      }),
      num({
        prompt: p.q,
        fields: [{ label: 'Distinct arrangements', answer: total }],
        explain: `${fmt(num_)} / ${fmt(den)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: [viz, model(`${n}! / (${cnt.map((c) => c + '!').join(' · ')}) = ${fmt(total)}`)],
      }),
      pick({
        prompt: 'Why do we divide?',
        right: { h: 'Swapping identical objects among themselves yields the same arrangement; each arrangement was overcounted that many times.' },
        wrong: [{ h: 'Because order does not matter.' }, { h: 'Some of the letters are left unused.' }, { h: 'Identical letters cannot be adjacent.' }],
        explain: 'Division removes the overcounted permutations of indistinguishable objects; order still matters.',
      }),
    ];
    return {
      title: p.ctx === 'chess' ? 'Permutation · results list by nationality' : 'Permutation · arrangements with repeated letters',
      statement: p.ctx === 'chess'
        ? `<p>A chess tournament has 10 players: 4 Russians, 3 Americans, 2 British, and 1 Brazilian. If the tournament result lists only the <b>nationalities</b> of the players in the order in which they place, how many outcomes are possible?${p.note ? ref(p.note) : ''}</p>`
        : `<p>How many different letter arrangements (not necessarily meaningful words) can be formed from the letters of ${wordTxt}?${p.note ? ref(p.note) : ''}</p>`,
      viz,
      steps,
      solution: `<b>${n}! / (${cnt.map((c) => c + '!').join(' · ')}) = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'word', params: { symbols: syms, counts: cnt }, answer: total.toString() },
    };
  }
  function multinomialSafe(n, cnt) { return K.multinomial(n, cnt); }
  function genWord(rng) {
    if (rng.chance(0.65)) {
      const w = rng.pick(WORDS);
      const wc = wordCounts(w);
      const cnt = wc.map((e) => e[1]);
      const n = sum(cnt);
      if (n > 9) return null;
      const total = K.multinomial(n, cnt);
      if (total > 20000n) return null;
      return { word: w, symbols: wc.map((e) => e[0]), counts: cnt, q: 'How many distinct letter arrangements can be formed?' };
    }
    const r = rng.int(2, 3);
    const letters = rng.shuffle(['A', 'B', 'C', 'D', 'E', 'K', 'M', 'R', 'S', 'T']).slice(0, r).sort();
    const cnt = rangeN(r).map(() => rng.int(1, 4));
    const n = sum(cnt);
    if (n < 5 || n > 8 || cnt.every((c) => c === 1) || cnt.filter((c) => c > 1).length < 1) return null;
    // display word: letters in sorted blocks, then deterministic interleave by shuffle
    const bag = [];
    letters.forEach((L, i) => { for (let t = 0; t < cnt[i]; t++) bag.push(L); });
    const word = rng.shuffle(bag).join('');
    return { word, symbols: letters, counts: cnt, q: 'How many distinct letter arrangements can be formed?' };
  }

  // ---- together: groups kept together on a shelf
  function buildTogether(p) {
    const g = p.sizes, names = p.names;
    const r = g.length, n = sum(g);
    const inner = factProd(g);
    const blocks = fact(r);
    const total = blocks * inner;
    // second method: enumerate label sequences (identical books within a subject), keep those with each subject in ONE block, multiply by ∏ gi!
    const c = g.slice();
    let good = 0n;
    const seq = [];
    (function rec() {
      if (seq.length === n) {
        let runs = 1;
        for (let i = 1; i < n; i++) if (seq[i] !== seq[i - 1]) runs++;
        if (runs === r) good++;
        return;
      }
      for (let i = 0; i < r; i++) { if (c[i] === 0) continue; c[i]--; seq.push(i); rec(); seq.pop(); c[i]++; }
    })();
    must(total, good * inner, 'grouped blocks (label sequences)');
    let c2 = 0;
    K.enumPerms(rangeN(r), () => c2++);
    must(blocks, c2, 'block ordering (enumPerms)');
    const viz = { type: 'matrix', caption: 'Subjects and book counts', corner: '', rowLabels: ['books'], colLabels: names, cells: [g.map(String)] };
    const steps = [
      pick({
        prompt: 'If books on the same subject must stand together, which approach is correct?',
        right: { h: `Arrange the subject blocks among themselves (${r}!) and arrange the books within each block (${factStr(g)}); then multiply.` },
        wrong: [{ h: `${n}! (all books arranged freely).` }, { h: `Count only the block orderings: ${r}!.` }, { h: `Count only the within-block orderings: ${factStr(g)}.` }, { h: `Add instead of multiplying: ${r}! + ${factStr(g).replace(/ · /g, ' + ')}.` }],
        explain: 'Treat each subject block as a single “object” to arrange the blocks, then arrange the books inside each block; sequential stages multiply (Week 1 p.57).',
        vizDuring: viz,
      }),
      num({
        prompt: `Once the blocks are in a fixed order (say ${names.join(' → ')}), how many total within-block arrangements of the books are there?`,
        fields: [{ label: factStr(g), answer: inner }],
        explain: `${g.map((x) => fact(x)).join(' · ')} = <b>${fmt(inner)}</b>.`,
      }),
      num({
        prompt: `In how many different orders can the ${r} subject blocks be arranged?`,
        fields: [{ label: `${r}!`, answer: blocks }],
        explain: `Each subject block is treated as one object: ${r}! = ${rangeN(r).map((i) => r - i).join(' · ')} = <b>${fmt(blocks)}</b>.`,
      }),
      num({
        prompt: `How many arrangements keep books on the same subject together?`,
        fields: [{ label: 'Arrangements', answer: total }],
        explain: `${r}! · ${factStr(g)} = ${fmt(blocks)} · ${fmt(inner)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: [viz, model(`${r}! · ${factStr(g)} = ${fmt(total)}`)],
      }),
      pick({
        prompt: 'What would the answer be without the adjacency requirement?',
        right: { h: `${n}! = ${fmt(fact(n))}; the requirement reduces the count.`, v: fact(n) },
        wrong: [{ h: `${fmt(total)} would stay the same.` }, { h: `${fmt(total)} would be multiplied by ${r}!` }, { h: `It would be ${n}! / ${r}!` }],
        explain: `Unrestricted there are ${n}! = ${fmt(fact(n))} arrangements; the adjacency condition allows only ${fmt(total)} of them.`,
      }),
    ];
    return {
      title: 'Permutation · groups together',
      statement: `<p>${p.intro}${p.note ? ref(p.note) : ''}</p>`,
      viz,
      steps,
      solution: `<b>${r}! · ${factStr(g)} = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'together', params: { sizes: g }, answer: total.toString() },
    };
  }
  const SUBJECTS = ['mathematics', 'chemistry', 'physics', 'history', 'language', 'biology', 'geography'];
  function genTogether(rng) {
    const r = rng.int(2, 4);
    const sizes = rangeN(r).map(() => rng.int(1, 3));
    const n = sum(sizes);
    if (n < 5 || n > 8 || sizes.every((x) => x === 1)) return null;
    const names = rng.shuffle(SUBJECTS).slice(0, r);
    const intro = `${n} distinct books are to be arranged on a shelf: ${names.map((s, i) => `${sizes[i]} ${s} ${sizes[i] === 1 ? 'book' : 'books'}`).join(', ')}. Books on the same subject must stand <b>together (adjacent)</b>. How many arrangements are possible?`;
    return { sizes, names, intro };
  }

  // ---- circular
  function buildCircular(p) {
    const n = p.n;
    const total = fact(n - 1);
    const lin = fact(n);
    // second method 1: distinct arrangements up to rotation (canonical = lexicographically smallest rotation)
    const seen = new Set();
    K.enumPerms(rangeN(n), (perm) => {
      let best = null;
      for (let s = 0; s < n; s++) {
        const rot = perm.slice(s).concat(perm.slice(0, s)).join(',');
        if (best === null || rot < best) best = rot;
      }
      seen.add(best);
    });
    must(total, seen.size, 'circular arrangements (equivalence under rotation)');
    // adjacent pair: fix person 0, enumerate the rest
    let adj = 0;
    K.enumPerms(rangeN(n - 1).map((x) => x + 1), (perm) => {
      const arr = [0].concat(perm);
      const i0 = arr.indexOf(0), i1 = arr.indexOf(1);
      const d = Math.abs(i0 - i1);
      if (d === 1 || d === n - 1) adj++;
    });
    const adjF = 2n * fact(n - 2);
    must(adjF, adj, 'two people adjacent (circle)');
    const steps = [
      pick({
        prompt: 'In circular arrangements (only relative order matters; rotating everyone by one seat does not create a new arrangement), which formula is correct?',
        right: { h: `(n − 1)!`, v: total },
        wrong: [{ h: 'n!', v: lin }, { h: `n! · n`, v: lin * BigInt(n) }, { h: `(n + 1)!`, v: fact(n + 1) }],
        explain: 'Fix one person as a reference and arrange the remaining n−1 people in (n−1)! ways; this counts arrangements equivalent by rotation only once (Week 1 p.64).',
      }),
      num({
        prompt: `How many rotated versions of a linear arrangement correspond to the same circular arrangement among the ${n}! linear orderings?`,
        fields: [{ label: 'Rotations', answer: n }],
        explain: `A circle of ${n} people can be rotated by 0, 1, …, ${n - 1} steps: ${n} rotations yield the same circular arrangement. ${fmt(lin)} / ${n} = ${fmt(total)}.`,
      }),
      num({
        prompt: p.ctx + ' How many different circular arrangements are there?',
        fields: [{ label: '(n−1)!', answer: total }],
        explain: `(${n} − 1)! = <b>${fmt(total)}</b>.`,
        result: true,
        viz: { type: 'bars', caption: 'Linear vs. circular arrangements', labels: ['n! (linear)', '(n−1)! (circular)'], values: [Number(lin), Number(total)], valueLabels: [fmt(lin), fmt(total)], decimals: 0, highlight: [1] },
      }),
      num({
        prompt: `<b>Bonus question</b> (not in the lecture notes). If two specific people must sit <b>next to each other</b> around the circle, how many circular arrangements are there? (Hint: treat them as one block and count the internal order of the block.)`,
        fields: [{ label: '2 · (n−2)!', answer: adjF }],
        hint: `Block + ${n - 2} others = ${n - 1} objects in a circle in (${n - 2})! ways; 2 orderings inside the block.`,
        explain: `Block + ${n - 2} people = ${n - 1} objects → (${n - 1} − 1)! = ${fmt(fact(n - 2))}; 2! = 2 inside the block → <b>${fmt(adjF)}</b>.`,
      }),
    ];
    return {
      title: 'Permutation · circular arrangements',
      statement: `<p>${p.ctx} How many different circular arrangements are there? (Two arrangements are considered the same if one can be obtained from the other by rotating everyone by the same number of seats in the same direction.)${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>(${n} − 1)! = ${fmt(total)}</b>`,
      data: { drill: 'permutations', kind: 'circular', params: { n }, answer: total.toString(), answerAdj: adjF.toString() },
    };
  }
  function genCircular(rng) {
    const n = rng.int(4, 7);
    return { n, ctx: rng.pick([`${n} people are to be seated around a round table.`, `${n} friends join hands to dance in a circle.`]) };
  }

  const NOTES2 = [
    { id: 'baseball', answer: 362880n, build: () => buildOrder({ n: 9, ctx: 'A batting order is to be chosen for a 9-player baseball team.', note: 'Week 1 p.53', title: 'Permutation · batting order' }) },
    { id: 'rank', answer: 17280n, build: () => buildRank({ g: [6, 4], names: ['men', 'women'], note: 'Week 1 p.54–55' }) },
    { id: 'books', answer: 6912n, build: () => buildTogether({ sizes: [4, 3, 2, 1], names: ['mathematics', 'chemistry', 'history', 'language'], intro: 'Ms. Jones has 10 books: 4 mathematics, 3 chemistry, 2 history, and 1 language book. In how many different ways can she arrange them on a shelf if all books on the same subject must be together?', note: 'Week 1 p.56–57' }) },
    { id: 'abcd', answer: 12n, build: () => buildKPerm({ n: 4, k: 2, ctx: 'Two-letter strings are to be formed by picking 2 letters at a time (order matters) from a, b, c, d.', note: 'Week 1 p.58' }) },
    { id: 'pepper', answer: 60n, build: () => buildWord({ word: 'PEPPER', symbols: ['P', 'E', 'R'], counts: [3, 2, 1], q: 'How many different letter arrangements can be formed from the letters of PEPPER?', note: 'Week 1 p.59–60' }) },
    { id: 'chess', answer: 12600n, build: () => buildWord({ ctx: 'chess', symbols: ['Rus', 'USA', 'UK', 'Bra'], counts: [4, 3, 2, 1], q: 'How many different outcomes are possible?', note: 'Week 1 p.62–63' }) },
    { id: 'bridge', answer: 6n, build: () => buildCircular({ n: 4, ctx: 'Four people sit around a table to play bridge.', note: 'Week 1 p.64' }) },
  ];
  const KINDS2 = {
    order: [genOrder2, buildOrder], rank: [genRank, buildRank], kperm: [genKPerm, buildKPerm], word: [genWord, buildWord],
    together: [genTogether, buildTogether], circular: [genCircular, buildCircular],
  };
  const KIND_W2 = ['order', 'rank', 'kperm', 'kperm', 'word', 'word', 'together', 'circular'];

  PT.registerDrill({
    id: 'permutations',
    topic: '1.3',
    title: 'Permutations',
    description: 'n! orderings, k-permutations P(n,k), arrangements with repeated letters n!/(n<sub>1</sub>!…n<sub>r</sub>!), grouped bookshelf/ranking problems, and circular arrangements (n−1)!.',
    options: [NOTES_OPT],
    NOTES: NOTES2,
    kinds: Object.keys(KINDS2),
    generate: makeGenerate(NOTES2, KINDS2, KIND_W2, 'permutations'),
  });

  // =====================================================================================================
  //  DRILL 3 · combinations
  // =====================================================================================================
  const Cs = (n, k) => `C(${n}, ${k})`;
  const barsC = (n, hl) => ({
    type: 'bars', caption: `C(${n}, j), j = 0, …, ${n}`, labels: rangeN(n + 1).map(String), values: rangeN(n + 1).map((j) => Number(Cb(n, j))),
    valueLabels: rangeN(n + 1).map((j) => fmt(Cb(n, j))), decimals: 0, highlight: hl === undefined ? [] : [hl],
  });

  // ---- committee
  function buildCommittee(p) {
    const { n, k } = p;
    const total = Cb(n, k);
    must(total, subsetCount(n, k), 'C(n,k) (enumSubsets)');
    must(total, K.P(n, k) / fact(k), 'C(n,k) = P(n,k)/k!');
    const ord = K.P(n, k);
    const steps = [
      pick({
        prompt: 'Members of the committee have no distinct roles or order. Which count applies here?',
        right: { h: 'Combination (order does not matter): C(n, k)' },
        wrong: [{ h: 'Permutation (order matters): P(n, k)' }, { h: 'n! (everyone is ordered)' }, { h: 'n<sup>k</sup> (selection with replacement)' }],
        explain: 'A committee of the same people is the same committee regardless of the order in which they were chosen: when order does not matter, use combinations (Week 1 p.65–66).',
      }),
      num({
        prompt: `First count the ordered selections: in how many ways can ${k} people be chosen in order from ${n}, i.e., P(${n}, ${k})?`,
        fields: [{ label: `P(${n}, ${k})`, answer: ord }],
        explain: `${rangeN(k).map((i) => n - i).join(' · ')} = <b>${fmt(ord)}</b>.`,
      }),
      num({
        prompt: `In how many different orders can the same ${k} people be chosen? (k!)`,
        fields: [{ label: `${k}!`, answer: fact(k) }],
        explain: `${k}! = <b>${fact(k)}</b>: the number of ordered selections giving the same committee.`,
      }),
      num({
        prompt: p.ctx,
        fields: [{ label: Cs(n, k), answer: total }],
        explain: `C(${n}, ${k}) = P(${n}, ${k}) / ${k}! = ${fmt(ord)} / ${fact(k)} = <b>${fmt(total)}</b>.`,
        result: true,
        viz: barsC(n, k),
      }),
      pick({
        prompt: `Why does C(${n}, ${k}) = C(${n}, ${n - k}) hold?`,
        right: { h: `Choosing ${k} people to include is in one-to-one correspondence with choosing ${n - k} people to leave out.` },
        wrong: [{ h: 'Both are divided by n!.' }, { h: 'k and n−k are always equal.' }, { h: 'Because n!/(k!(n−k)!) is only defined for k ≤ n/2.' }],
        explain: `C(n,k) = n!/(k!(n−k)!) is symmetric under k ↔ n−k: C(${n}, ${k}) = C(${n}, ${n - k}) = ${fmt(total)}.`,
      }),
    ];
    return {
      title: 'Combination · committee',
      statement: `<p>${p.ctx}${p.note ? ref(p.note) : ''}</p>`,
      viz: barsC(n),
      steps,
      solution: `<b>C(${n}, ${k}) = ${fmt(total)}</b>`,
      data: { drill: 'combinations', kind: 'committee', params: { n, k }, answer: total.toString() },
    };
  }
  function genCommittee(rng) {
    const n = rng.int(6, 14), k = rng.int(2, 5);
    if (k > n - 2) return null;
    return { n, k, ctx: `From a group of ${n} people, a committee of ${k} (with no distinct roles) is to be formed. How many different committees can be formed?` };
  }

  // ---- pair (two specific persons together / not together)
  function buildPair(p) {
    const { n, k, mode } = p;
    const all = Cb(n, k), tog = Cb(n - 2, k - 2), apart = all - tog;
    // enumeration: persons 0 and 1
    let cT = 0n, cA = 0n;
    K.enumSubsets(n, k, (s) => {
      const both = s.includes(0) && s.includes(1);
      if (both) cT++; else cA++;
    });
    must(tog, cT, 'together (enumeration)');
    must(apart, cA, 'not together (enumeration)');
    const asked = mode === 'together' ? tog : apart;
    const steps = [];
    steps.push(pick({
      prompt: mode === 'together'
        ? 'A and B must serve <b>together</b> on the committee. How are the remaining members chosen?'
        : 'A and B must <b>not</b> serve together on the committee (one may serve, just not both). Which method is correct?',
      right: mode === 'together'
        ? { h: `A and B are already on the committee; choose ${k - 2} people from the remaining ${n - 2}: C(${n - 2}, ${k - 2})` }
        : { h: `Complement: all committees − committees with both A and B = C(${n}, ${k}) − C(${n - 2}, ${k - 2})` },
      wrong: mode === 'together'
        ? [{ h: `C(${n}, ${k}) / 2` }, { h: `C(${n - 2}, ${k})` }, { h: `2 · C(${n - 2}, ${k - 2})` }]
        : [{ h: `C(${n - 2}, ${k})` }, { h: `C(${n}, ${k}) − 2` }, { h: `C(${n}, ${k}) / 2` }],
      explain: mode === 'together'
        ? 'Since two members are fixed, n−2 people and k−2 open seats remain.'
        : 'Direct counting (only A / only B / neither) also works, but the complement is shorter.',
      viz: barsC(n, k),
    }));
    steps.push(num({
      prompt: `How many ${k}-person committees are there with no restrictions?`,
      fields: [{ label: Cs(n, k), answer: all }],
      explain: `C(${n}, ${k}) = <b>${fmt(all)}</b>.`,
    }));
    if (mode === 'together') {
      steps.push(num({
        prompt: p.q,
        fields: [{ label: `A and B together`, answer: tog }],
        explain: `C(${n - 2}, ${k - 2}) = <b>${fmt(tog)}</b>.`,
        result: true,
      }));
      steps.push(num({
        prompt: 'Check: how many committees do <b>not</b> include both A and B (complement)?',
        fields: [{ label: 'Not together', answer: apart }],
        explain: `${fmt(all)} − ${fmt(tog)} = <b>${fmt(apart)}</b>.`,
      }));
    } else {
      steps.push(num({
        prompt: `How many committees include both A and B?`,
        fields: [{ label: Cs(n - 2, k - 2), answer: tog }],
        explain: `C(${n - 2}, ${k - 2}) = <b>${fmt(tog)}</b>.`,
      }));
      steps.push(num({
        prompt: p.q,
        fields: [{ label: 'Not together', answer: apart }],
        explain: `${fmt(all)} − ${fmt(tog)} = <b>${fmt(apart)}</b>.`,
        result: true,
      }));
    }
    steps.push(pick({
      prompt: 'When is the complement method especially useful?',
      right: { h: 'When the desired condition is phrased with “not”; subtracting the unwanted cases from the total requires fewer cases.' },
      wrong: [{ h: 'It is always wrong; count directly instead.' }, { h: 'Only when k = n/2.' }, { h: 'When order matters.' }],
      explain: `Here the complement gives ${fmt(all)} − ${fmt(tog)} = ${fmt(apart)}.`,
    }));
    return {
      title: 'Combination · two people together / not together',
      statement: `<p>A committee of ${k} is to be chosen from a group of ${n} people. A and B are two specific people in the group. ${p.q}</p>`,
      viz: barsC(n),
      steps,
      solution: `<b>${fmt(asked)}</b>`,
      data: { drill: 'combinations', kind: 'pair', params: { n, k, mode }, answer: asked.toString() },
    };
  }
  function genPair(rng) {
    const n = rng.int(6, 12), k = rng.int(3, 5);
    if (k > n - 2) return null;
    const mode = rng.pick(['together', 'apart']);
    return { n, k, mode, q: mode === 'together' ? 'How many committees contain both A and B?' : 'How many committees do not contain both A and B?' };
  }

  // ---- feud (gendered committee, 2 feuding persons)
  function buildFeud(p) {
    const { a, b, w, m, feudIn } = p; // a women, b men; committee w women + m men; feuding pair is among 'feudIn' group
    const base = Cb(a, w) * Cb(b, m);
    const both = feudIn === 'men' ? Cb(a, w) * Cb(b - 2, m - 2) : Cb(a - 2, w - 2) * Cb(b, m);
    const ans = base - both;
    const wSg = w === 1 ? 'woman' : 'women', mSg = m === 1 ? 'man' : 'men';
    // enumeration
    let cb = 0n, ca = 0n;
    K.enumSubsets(a, w, (ws) => K.enumSubsets(b, m, (ms) => {
      cb++;
      const feud = feudIn === 'men' ? ms.includes(0) && ms.includes(1) : ws.includes(0) && ws.includes(1);
      if (!feud) ca++;
    }));
    must(base, cb, 'feud: unrestricted total (enumeration)');
    must(ans, ca, 'feud: result (enumeration)');
    // second closed form by cases (neither / exactly one)
    const alt = feudIn === 'men'
      ? Cb(a, w) * (Cb(b - 2, m) + 2n * Cb(b - 2, m - 1))
      : (Cb(a - 2, w) + 2n * Cb(a - 2, w - 1)) * Cb(b, m);
    must(ans, alt, 'feud: case split');
    const grpPl = feudIn === 'men' ? 'men' : 'women';
    const steps = [
      pick({
        prompt: `The committee will have ${w} ${wSg} and ${m} ${mSg}. Without any feud restriction, which expression is correct?`,
        right: { h: `${Cs(a, w)} · ${Cs(b, m)}`, v: base },
        wrong: [{ h: `${Cs(a + b, w + m)}`, v: Cb(a + b, w + m) }, { h: `${Cs(a, w)} + ${Cs(b, m)}`, v: Cb(a, w) + Cb(b, m) }, { h: `${Cs(a, m)} · ${Cs(b, w)}`, v: Cb(a, m) * Cb(b, w) }],
        explain: `First choose ${w} from the women, then ${m} from the men: two sequential stages → multiply. (Choosing ${w + m} from all ${a + b} people would not enforce the gender split.)`,
      }),
      num({
        prompt: `With no restrictions, how many committees (${w} ${wSg}, ${m} ${mSg}) can be formed?`,
        fields: [{ label: 'Unrestricted', answer: base }],
        explain: `${Cs(a, w)} · ${Cs(b, m)} = ${fmt(Cb(a, w))} · ${fmt(Cb(b, m))} = <b>${fmt(base)}</b>.`,
      }),
      num({
        prompt: `Now suppose 2 of the ${grpPl} are feuding and <b>refuse to serve together</b>. First count the committees that include <b>both</b> of the feuding pair.`,
        fields: [{ label: 'Both feuding included', answer: both }],
        hint: feudIn === 'men' ? `Both are on the committee: choose ${m - 2} from the remaining ${b - 2} men.` : `Both are on the committee: choose ${w - 2} from the remaining ${a - 2} women.`,
        explain: feudIn === 'men'
          ? `${Cs(a, w)} · ${Cs(b - 2, m - 2)} = ${fmt(Cb(a, w))} · ${fmt(Cb(b - 2, m - 2))} = <b>${fmt(both)}</b>.`
          : `${Cs(a - 2, w - 2)} · ${Cs(b, m)} = ${fmt(Cb(a - 2, w - 2))} · ${fmt(Cb(b, m))} = <b>${fmt(both)}</b>.`,
      }),
      num({
        prompt: `How many committees avoid putting the 2 feuding ${grpPl} together?`,
        fields: [{ label: 'No feud together', answer: ans }],
        explain: `${fmt(base)} − ${fmt(both)} = <b>${fmt(ans)}</b>. By cases (neither + exactly one): ${feudIn === 'men'
          ? `${Cs(a, w)} · [${Cs(b - 2, m)} + 2·${Cs(b - 2, m - 1)}] = ${fmt(Cb(a, w))} · ${fmt(Cb(b - 2, m) + 2n * Cb(b - 2, m - 1))}`
          : `[${Cs(a - 2, w)} + 2·${Cs(a - 2, w - 1)}] · ${Cs(b, m)} = ${fmt(Cb(a - 2, w) + 2n * Cb(a - 2, w - 1))} · ${fmt(Cb(b, m))}`} = ${fmt(alt)}.`,
        result: true,
        viz: { type: 'matrix', caption: 'Committee counts', corner: '', rowLabels: ['count'], colLabels: ['unrestricted', 'feuding together', 'valid'], cells: [[fmt(base), fmt(both), fmt(ans)]], cls: [['', 'm', 'hl']] },
      }),
      pick({
        prompt: 'Why do we subtract rather than divide for feuding members?',
        right: { h: 'The unwanted committees (both together) are a subset of the unrestricted committees; we subtract them.' },
        wrong: [{ h: 'The unwanted committees are half of all committees, so we divide by 2.' }, { h: 'A separate C(n,k) is added for each feuding person.' }, { h: 'Multiplication is needed instead of subtraction.' }],
        explain: 'Subtract the count of constraint-violating outcomes from the unrestricted count (complement method).',
      }),
    ];
    return {
      title: 'Combination · gender composition and feuding pair',
      statement: `<p>A committee of ${w} ${wSg} and ${m} ${mSg} is to be formed from ${a} women and ${b} men. (a) How many different committees are possible? (b) How many are possible if 2 of the ${grpPl} are feuding and refuse to serve together?${p.note ? ref(p.note) : ''}</p>`,
      steps,
      solution: `<b>(a) ${fmt(base)} · (b) ${fmt(ans)}</b>`,
      data: { drill: 'combinations', kind: 'feud', params: { a, b, w, m, feudIn }, answer: ans.toString(), answerBase: base.toString() },
    };
  }
  function genFeud(rng) {
    const a = rng.int(3, 6), b = rng.int(4, 8), w = rng.int(1, 3), m = rng.int(2, 4);
    const feudIn = rng.pick(['men', 'men', 'women']);
    if (w > a || m > b) return null;
    if (feudIn === 'men' && (b < 3 || m < 2)) return null;
    if (feudIn === 'women' && (a < 3 || w < 2)) return null;
    return { a, b, w, m, feudIn };
  }

  // ---- gender distribution + at least one woman
  function buildGender(p) {
    const { a, b, k, i } = p;
    const n = a + b;
    const exact = Cb(a, i) * Cb(b, k - i);
    const none = Cb(b, k);
    const atLeast = Cb(n, k) - none;
    const dist = rangeN(k + 1).map((j) => Cb(a, j) * Cb(b, k - j));
    let cE = 0n, cL = 0n, cAll = 0n;
    K.enumSubsets(n, k, (s) => {
      const wc = s.filter((x) => x < a).length;
      cAll++;
      if (wc === i) cE++;
      if (wc >= 1) cL++;
    });
    must(exact, cE, 'exact i women (enumeration)');
    must(atLeast, cL, 'at least one woman (enumeration)');
    must(dist.reduce((x, y) => x + y, 0n), cAll, 'distribution sum = C(n,k)');
    const wWord = i === 1 ? 'woman' : 'women';
    const distViz = { type: 'bars', caption: `Number of committees by number of women (j = 0, …, ${k})`, labels: rangeN(k + 1).map(String), values: dist.map(Number), valueLabels: dist.map(fmt), decimals: 0, highlight: [i] };
    const steps = [
      pick({
        prompt: `A ${k}-person committee from ${a} women and ${b} men must have <b>exactly ${i} ${wWord}</b>. Which expression is correct?`,
        right: { h: `${Cs(a, i)} · ${Cs(b, k - i)}`, v: exact },
        wrong: [{ h: `${Cs(n, k)}`, v: Cb(n, k) }, { h: `${Cs(a, i)} + ${Cs(b, k - i)}`, v: Cb(a, i) + Cb(b, k - i) }, { h: `${Cs(a, k - i)} · ${Cs(b, i)}`, v: Cb(a, k - i) * Cb(b, i) }],
        explain: `Choose ${i} from the women and ${k - i} from the men (sequential stages): C(${a}, ${i}) · C(${b}, ${k - i}).`,
      }),
      num({
        prompt: `How many committees contain exactly ${i} ${wWord}?`,
        fields: [{ label: `Exactly ${i} ${wWord}`, answer: exact }],
        explain: `${fmt(Cb(a, i))} · ${fmt(Cb(b, k - i))} = <b>${fmt(exact)}</b>.`,
        viz: distViz,
      }),
      num({
        prompt: `How many ${k}-person committees contain no women (all men)?`,
        fields: [{ label: Cs(b, k), answer: none }],
        explain: `C(${b}, ${k}) = <b>${fmt(none)}</b>.`,
      }),
      num({
        prompt: `How many ${k}-person committees contain at least one woman? (Use the complement.)`,
        fields: [{ label: 'At least 1 woman', answer: atLeast }],
        hint: 'All committees − all-men committees.',
        explain: `C(${n}, ${k}) − C(${b}, ${k}) = ${fmt(Cb(n, k))} − ${fmt(none)} = <b>${fmt(atLeast)}</b>. Direct sum: ${dist.slice(1).map(fmt).join(' + ')} = ${fmt(atLeast)}.`,
        result: true,
      }),
      pick({
        prompt: 'What is the sum of C(a, j)·C(b, k−j) over all values of j?',
        right: { h: `C(${n}, ${k}) = ${fmt(Cb(n, k))} (all committees)`, v: Cb(n, k) },
        wrong: [{ h: `C(${a}, ${k}) + C(${b}, ${k})`, v: Cb(a, k) + Cb(b, k) }, { h: `2${U(k)}`, v: 2n ** BigInt(k) }, { h: `${fact(k)}`, v: fact(k) }],
        explain: `Every committee has some exact number j of women; summing over j counts every committee once: ${dist.map(fmt).join(' + ')} = ${fmt(Cb(n, k))}.`,
        viz: distViz,
      }),
    ];
    return {
      title: 'Combination · gender composition, “at least one”',
      statement: `<p>A group has ${a} women and ${b} men. A committee of ${k} is to be chosen. (a) How many ways can the committee have exactly ${i} ${wWord}? (b) How many ways can the committee include <b>at least one woman</b>?</p>`,
      viz: distViz,
      steps,
      solution: `<b>(a) ${fmt(exact)} · (b) ${fmt(atLeast)}</b>`,
      data: { drill: 'combinations', kind: 'gender', params: { a, b, k, i }, answer: atLeast.toString(), answerExact: exact.toString() },
    };
  }
  function genGender(rng) {
    const a = rng.int(3, 7), b = rng.int(3, 8), k = rng.int(3, 5);
    if (a + b > 13 || k > a + b - 2) return null;
    const i = rng.int(1, Math.min(a, k - 1));
    if (k - i > b) return null;
    return { a, b, k, i };
  }

  // ---- identity: Pascal
  function buildIdentity(p) {
    const { a, b, variant } = p;
    const dbl = variant === 'double';
    const n = dbl ? a + 2 : a + 1;
    const r = dbl ? b + 2 : b + 1;
    const lhs = dbl ? Cb(a, b) + 2n * Cb(a, b + 1) + Cb(a, b + 2) : Cb(a, b) + Cb(a, b + 1);
    must(lhs, Cb(n, r), 'identity: LHS = C(n,r)');
    if (dbl) {
      must(Cb(a, b) + Cb(a, b + 1), Cb(a + 1, b + 1), 'Pascal 1');
      must(Cb(a, b + 1) + Cb(a, b + 2), Cb(a + 1, b + 2), 'Pascal 2');
      must(Cb(a + 1, b + 1) + Cb(a + 1, b + 2), Cb(a + 2, b + 2), 'Pascal 3');
    } else {
      must(Cb(a, b) + Cb(a, b + 1), Cb(a + 1, b + 1), 'Pascal');
    }
    const lhsTxt = dbl ? `${Cs(a, b)} + 2·${Cs(a, b + 1)} + ${Cs(a, b + 2)}` : `${Cs(a, b)} + ${Cs(a, b + 1)}`;
    const rows = dbl ? [a, a + 1, a + 2] : [a, a + 1];
    const cols = dbl ? [b, b + 1, b + 2] : [b, b + 1];
    const tri = (hl) => ({
      type: 'matrix', caption: 'A slice of Pascal’s triangle: C(n, r)', corner: 'n \\ r', colLabels: cols, rowLabels: rows,
      cells: rows.map((nn) => cols.map((rr) => (rr <= nn ? fmt(Cb(nn, rr)) : '—'))),
      cls: rows.map((nn) => cols.map((rr) => (hl && hl(nn, rr) ? 'hl' : ''))),
    });
    const steps = [
      pick({
        prompt: 'Which identity reduces the sum to a single term C(n, r)?',
        right: { h: 'Pascal’s identity: C(n, r) = C(n−1, r−1) + C(n−1, r)' },
        wrong: [{ h: 'C(n, r) = C(n, n−r)' }, { h: 'C(n, r) = n! / (r! (n−r)!)' }, { h: 'C(n, r) · C(r, 1) = n · C(n−1, r−1)' }],
        explain: 'The sum of two adjacent binomial coefficients is the entry directly below them in the next row (Week 1 p.71–73).',
        vizDuring: tri(null),
      }),
    ];
    if (dbl) {
      steps.push(num({
        prompt: `Write (n<sub>1</sub>, r<sub>1</sub>) and (n<sub>2</sub>, r<sub>2</sub>) so that ${Cs(a, b)} + ${Cs(a, b + 1)} = C(n<sub>1</sub>, r<sub>1</sub>) and ${Cs(a, b + 1)} + ${Cs(a, b + 2)} = C(n<sub>2</sub>, r<sub>2</sub>). (Split the middle term: 2·${Cs(a, b + 1)} = ${Cs(a, b + 1)} + ${Cs(a, b + 1)}.)`,
        fields: [{ label: 'n<sub>1</sub>', answer: a + 1 }, { label: 'r<sub>1</sub>', answer: b + 1 }, { label: 'n<sub>2</sub>', answer: a + 1 }, { label: 'r<sub>2</sub>', answer: b + 2 }],
        explain: `Pascal: ${Cs(a, b)} + ${Cs(a, b + 1)} = ${Cs(a + 1, b + 1)} and ${Cs(a, b + 1)} + ${Cs(a, b + 2)} = ${Cs(a + 1, b + 2)}.`,
        viz: tri((nn, rr) => nn === a + 1 && (rr === b + 1 || rr === b + 2)),
      }));
      steps.push(num({
        prompt: `Now ${Cs(a + 1, b + 1)} + ${Cs(a + 1, b + 2)} collapses once more by Pascal’s identity to C(n, r). Enter the result (with r ≤ n/2).`,
        fields: [{ label: 'n', answer: n }, { label: 'r', answer: r }],
        explain: `${Cs(a + 1, b + 1)} + ${Cs(a + 1, b + 2)} = ${Cs(a + 2, b + 2)} → <b>n = ${n}, r = ${r}</b>. (C(${n}, ${n - r}) has the same value; r ≤ n/2 selects the unique answer.)`,
        result: true,
        viz: tri((nn, rr) => nn === a + 2 && rr === b + 2),
      }));
    } else {
      steps.push(num({
        prompt: `Enter n and r so that ${lhsTxt} = C(n, r) (with r ≤ n/2).`,
        fields: [{ label: 'n', answer: n }, { label: 'r', answer: r }],
        explain: `${Cs(a, b)} + ${Cs(a, b + 1)} = ${Cs(a + 1, b + 1)} → <b>n = ${n}, r = ${r}</b>.`,
        result: true,
        viz: tri((nn, rr) => nn === a + 1 && rr === b + 1),
      }));
    }
    steps.push(num({
      prompt: `Check: what is the numerical value of the expression? (${lhsTxt})`,
      fields: [{ label: 'Value', answer: lhs }],
      hint: 'Compute C(n, r) or evaluate each term separately.',
      explain: `${dbl ? `${fmt(Cb(a, b))} + 2·${fmt(Cb(a, b + 1))} + ${fmt(Cb(a, b + 2))}` : `${fmt(Cb(a, b))} + ${fmt(Cb(a, b + 1))}`} = <b>${fmt(lhs)}</b> = ${Cs(n, r)}.`,
    }));
    steps.push(pick({
      prompt: `Since ${Cs(n, r)} = ${Cs(n, n - r)}, why is the condition “r ≤ n/2” included?`,
      right: { h: 'Otherwise two different values of r (namely r and n−r) give the same value, so the answer would not be unique.' },
      wrong: [{ h: 'C(n, r) is undefined for r > n/2.' }, { h: 'Pascal’s identity holds only for r ≤ n/2.' }, { h: 'C(n, r) is smaller when r ≤ n/2.' }],
      explain: `Symmetry: C(${n}, ${r}) = C(${n}, ${n - r}); choosing the smaller r makes the answer unique.`,
    }));
    return {
      title: 'Combination · binomial coefficient identities',
      statement: `<p>Using Pascal’s identity, find integers n and r satisfying <b>${lhsTxt} = C(n, r)</b> (with r ≤ n/2).${p.note ? ref(p.note) : ''}</p>`,
      viz: tri(null),
      steps,
      solution: `<b>n = ${n}, r = ${r}</b> (value ${fmt(lhs)})`,
      data: { drill: 'combinations', kind: 'identity', params: { a, b, variant }, answer: `${n},${r}`, value: lhs.toString() },
    };
  }
  function genIdentity(rng) {
    const variant = rng.pick(['pascal', 'double']);
    const b = rng.int(1, 5);
    const a = rng.int(2 * b + 2, 14);
    const n = variant === 'double' ? a + 2 : a + 1, r = variant === 'double' ? b + 2 : b + 1;
    if (2 * r > n) return null;
    // sporadic coincidence guard: no other (n', r'), 2 ≤ r' ≤ n'/2, with the same value
    const v = variant === 'double' ? Cb(a, b) + 2n * Cb(a, b + 1) + Cb(a, b + 2) : Cb(a, b) + Cb(a, b + 1);
    for (let r2 = 2; r2 <= 12; r2++) for (let n2 = 2 * r2; n2 <= 400; n2++) {
      const c = Cb(n2, r2);
      if (c > v) break;
      if (c === v && !(n2 === n && r2 === r)) return null;
    }
    return { a, b, variant };
  }

  // ---- binomial theorem
  function polyPow(p, q, n) {
    // coefficients of (p x + q y)^n in x^i y^(n-i), by repeated multiplication
    let poly = [1n];
    for (let t = 0; t < n; t++) {
      const next = Array(poly.length + 1).fill(0n);
      poly.forEach((c, i) => { next[i + 1] += c * BigInt(p); next[i] += c * BigInt(q); }); // index = power of x
      poly = next;
    }
    return poly; // poly[i] = coefficient of x^i y^(n-i)
  }
  function buildBinomial(p) {
    const { n, pc, qc, i } = p;
    const coef = Cb(n, i) * BigInt(pc) ** BigInt(i) * BigInt(qc) ** BigInt(n - i);
    const poly = polyPow(pc, qc, n);
    must(coef, poly[i], 'binomial coefficient (polynomial multiplication)');
    const sumC = BigInt(pc + qc) ** BigInt(n);
    must(sumC, poly.reduce((x, y) => x + y, 0n), 'sum of coefficients (polynomial)');
    const expr = `(${pc === 1 ? '' : pc}x ${qc < 0 ? '−' : '+'} ${Math.abs(qc) === 1 ? '' : Math.abs(qc)}y)${U(n)}`;
    const part = BigInt(pc) ** BigInt(i) * BigInt(qc) ** BigInt(n - i);
    const viz = {
      type: 'matrix', caption: `C(${n}, j), j = 0 … ${n} (highlighted: j = ${i})`, corner: '', colLabels: rangeN(n + 1), rowLabels: ['C(n, j)'],
      cells: [rangeN(n + 1).map((j) => String(Cb(n, j)))], cls: [rangeN(n + 1).map((j) => (j === i ? 'hl' : ''))],
    };
    const steps = [
      pick({
        prompt: `What is the coefficient of x<sup>i</sup> y<sup>n−i</sup> in the expansion of (px + qy)<sup>n</sup>?`,
        right: { h: `C(n, i) · p<sup>i</sup> · q<sup>n−i</sup>` },
        wrong: [{ h: `C(n, i) · (p + q)<sup>n</sup>` }, { h: `C(n, i) + p<sup>i</sup> + q<sup>n−i</sup>` }, { h: `C(n, i) · p<sup>n−i</sup> · q<sup>i</sup>` }],
        explain: 'Binomial theorem: (x+y)<sup>n</sup> = Σ C(n,k) x<sup>k</sup> y<sup>n−k</sup>; for (px) and (qy), p<sup>i</sup> and q<sup>n−i</sup> enter the coefficient (Week 1 p.74).',
        vizDuring: viz,
      }),
      num({
        prompt: `For x<sup>${i}</sup> y<sup>${n - i}</sup> in the expansion of ${expr}, first find the binomial coefficient C(${n}, ${i}).`,
        fields: [{ label: Cs(n, i), answer: Cb(n, i) }],
        explain: `C(${n}, ${i}) = <b>${Cb(n, i)}</b>.`,
        viz,
      }),
      num({
        prompt: `What is p<sup>${i}</sup> · q<sup>${n - i}</sup>? (p = ${pc}, q = ${qc}; watch the sign)`,
        fields: [{ label: `${pc}${U(i)} · (${qc})${U(n - i)}`, answer: part }],
        explain: `${pc}${U(i)} = ${BigInt(pc) ** BigInt(i)}, (${qc})${U(n - i)} = ${BigInt(qc) ** BigInt(n - i)} → <b>${part}</b>.`,
      }),
      num({
        prompt: `What is the coefficient of <b>x<sup>${i}</sup> y<sup>${n - i}</sup></b> in the expansion of ${expr}?`,
        fields: [{ label: 'Coefficient', answer: coef }],
        explain: `${Cb(n, i)} · ${part} = <b>${coef}</b>.${NOTE_NO}`,
        result: true,
      }),
      num({
        prompt: `<b>Check.</b> What is the sum of all coefficients (obtained by setting x = y = 1)?`,
        fields: [{ label: 'Sum of coefficients', answer: sumC }],
        hint: 'Setting x = y = 1 turns the expression into (p + q)<sup>n</sup>.',
        explain: `(${pc} + (${qc}))${U(n)} = ${pc + qc}${U(n)} = <b>${sumC}</b>. Matches polynomial multiplication.`,
      }),
      pick({
        prompt: 'When q is negative, how is the sign of the coefficient determined?',
        right: { h: `The sign is determined by (−1)<sup>n−i</sup>: if the power of y is odd, the coefficient is negative.` },
        wrong: [{ h: 'The coefficient is always positive.' }, { h: 'The sign depends only on whether n is even or odd.' }, { h: 'C(n, i) determines the sign.' }],
        explain: `Here the power of y is ${n - i}: ${qc < 0 ? ((n - i) % 2 === 0 ? 'even, so the coefficient is positive' : 'odd, so the coefficient is negative') : 'q is positive, so the coefficient is positive'}.`,
      }),
    ];
    return {
      title: 'Combination · binomial theorem',
      statement: `<p>What is the coefficient of x<sup>${i}</sup> y<sup>${n - i}</sup> in the expansion of <b>${expr}</b>? <span class="note">(Binomial theorem: Week 1 p.74; numerical examples not in the lecture notes)</span></p>`,
      viz,
      steps,
      solution: `<b>C(${n}, ${i}) · ${pc}${U(i)} · (${qc})${U(n - i)} = ${coef}</b>`,
      data: { drill: 'combinations', kind: 'binomial', params: { n, pc, qc, i }, answer: coef.toString() },
    };
  }
  function genBinomial(rng) {
    const n = rng.int(4, 8);
    const pc = rng.pick([1, 2, 3]);
    const qc = rng.pick([1, -1, 2, -2, 3, -3]);
    const i = rng.int(1, n - 1);
    if (pc + qc === 0) return null;
    const coef = Cb(n, i) * BigInt(pc) ** BigInt(i) * BigInt(qc) ** BigInt(n - i);
    const ab = coef < 0n ? -coef : coef;
    if (ab > 20000n || ab < 10n) return null;
    return { n, pc, qc, i };
  }

  const NOTES3 = [
    { id: 'committee-20-3', answer: 1140n, build: () => buildCommittee({ n: 20, k: 3, ctx: 'From a group of 20 people, a committee of 3 is to be formed. How many different committees are possible?', note: 'Week 1 p.67–68' }) },
    { id: 'feud-5w7m', answer: 300n, build: () => buildFeud({ a: 5, b: 7, w: 2, m: 3, feudIn: 'men', note: 'Week 1 p.69–70' }) },
    { id: 'identity-13-5', answer: 'n=15, r=7', build: () => buildIdentity({ a: 13, b: 5, variant: 'double', note: 'Week 1 p.72–73' }) },
  ];
  const KINDS3 = {
    committee: [genCommittee, buildCommittee], pair: [genPair, buildPair], feud: [genFeud, buildFeud],
    gender: [genGender, buildGender], identity: [genIdentity, buildIdentity], binomial: [genBinomial, buildBinomial],
  };
  const KIND_W3 = ['committee', 'pair', 'feud', 'feud', 'gender', 'gender', 'identity', 'binomial'];

  PT.registerDrill({
    id: 'combinations',
    topic: '1.4',
    title: 'Combinations and binomial theorem',
    description: 'Committee counting with C(n,k); two people together / not together, feuding pair, gender composition and “at least one” (complement); binomial coefficient identities (Pascal) and term coefficients in (px+qy)<sup>n</sup>.',
    options: [NOTES_OPT],
    NOTES: NOTES3,
    kinds: Object.keys(KINDS3),
    generate: makeGenerate(NOTES3, KINDS3, KIND_W3, 'combinations'),
  });
})();
