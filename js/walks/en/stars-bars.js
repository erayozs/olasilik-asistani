/* English translation of ../stars-bars.js — keep logic in sync */
/* Interactive walkthrough — 1.6 Integer Solutions of Equations (Stars & Bars).
   Source: Week 1 p.88–97, p.106; Week 2 p.5–14, p.40; Fall 2026 Midterm 1 Q3a–c.
   PT.registerWalk({ topic: '1.6', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = lecture notes & Midterm 1 Q3a–c values verbatim; other seeds = fresh clean numbers via PT.rng(seed).
   Pure part (computations, scenario, IE terms) tested in Node: tests/walk-stars-bars.test.js. DOM only inside mount(). */
(function () {
  const PT = window.PT;
  const K = PT.comb;
  const C = (n, k) => K.C(n, k);
  const fmt = (x) => K.fmt(x);

  // ================================================================== pure math helpers
  // x_1 + ... + x_r = n, x_i >= lo[i] (or scalar lo), optional atMost (<= n -> add slack)
  function solveLower(r, n, lo, atMost) {
    const arr = Array.isArray(lo) ? lo.slice() : Array(r).fill(lo || 0);
    const sumLo = arr.reduce((a, b) => a + b, 0);
    const nRem = n - sumLo;
    const vars = atMost ? r + 1 : r;
    if (nRem < 0) return { r, n, lo: arr, sumLo, nRem, vars, ans: 0n };
    return { r, n, lo: arr, sumLo, nRem, vars, ans: C(nRem + vars - 1, vars - 1) };
  }

  // Upper bound: x_1 + ... + x_r = n, 0 <= x_i <= c
  // Inclusion-exclusion terms: k = 0..floor(n/(c+1)), (-1)^k * C(r, k) * C(n - k*(c+1) + r - 1, r - 1)
  function solveUpperIE(r, n, c) {
    const terms = [];
    let total = 0n;
    const maxK = Math.min(r, Math.floor(n / (c + 1)));
    for (let k = 0; k <= maxK; k++) {
      const rem = n - k * (c + 1);
      const chooseBoxes = C(r, k);
      const ways = C(rem + r - 1, r - 1);
      const mag = chooseBoxes * ways;
      const sign = k % 2 === 0 ? 1n : -1n;
      const signed = sign * mag;
      total += signed;
      terms.push({
        k,
        sign: k % 2 === 0 ? 1 : -1,
        chooseBoxes,
        rem,
        top: rem + r - 1,
        bot: r - 1,
        ways,
        mag,
        signed,
        cum: total,
      });
    }
    const slackSum = r * c - n;
    const canComplement = slackSum >= 0 && slackSum <= c;
    const compAns = canComplement ? C(slackSum + r - 1, r - 1) : null;
    return { r, n, c, terms, ans: total, slackSum, canComplement, compAns };
  }

  // General interval solver: lo <= x_i <= hi (hi === null means no upper bound), atMost (<= n)
  function solveGeneral(r, n, lo, hi, atMost) {
    const nRem = n - r * lo;
    if (nRem < 0) return { ans: 0n, nRem, cap: hi == null ? null : hi - lo, ie: null };
    if (hi != null && hi < lo) return { ans: 0n, nRem, cap: hi - lo, ie: null };
    if (hi == null) {
      const vars = atMost ? r + 1 : r;
      return { ans: C(nRem + vars - 1, vars - 1), nRem, cap: null, vars, ie: null };
    }
    const cap = hi - lo;
    if (!atMost) {
      const ie = solveUpperIE(r, nRem, cap);
      return { ans: ie.ans, nRem, cap, vars: r, ie };
    }
    // <= n and lo <= x_i <= hi: sum over s = 0..nRem (for the lab)
    let sum = 0n;
    for (let s = 0; s <= nRem; s++) sum += solveUpperIE(r, s, cap).ans;
    return { ans: sum, nRem, cap, vars: r + 1, ie: null };
  }

  // Small list of sample solutions (up to limit)
  function sampleSolutions(r, n, lo, hi, atMost, limit) {
    const out = [];
    const cur = [];
    const hiVal = hi == null ? n : hi;
    (function rec(idx, left) {
      if (out.length >= limit) return;
      if (idx === r) {
        if (atMost || left === 0) out.push(cur.slice());
        return;
      }
      const remBoxes = r - idx - 1;
      const minHere = Math.max(lo, atMost ? lo : left - remBoxes * hiVal);
      const maxHere = Math.min(hiVal, left - remBoxes * lo);
      for (let v = minHere; v <= maxHere && out.length < limit; v++) {
        cur.push(v);
        rec(idx + 1, left - v);
        cur.pop();
      }
    })(0, n);
    return out;
  }

  // Multiple-choice builder
  function mcq(rng, q, opts, ans, ex, why, extra) {
    const idx = rng ? rng.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ================================================================== scenario generation
  // seed 0 = Lecture notes (Week 1 p.90–96, p.106) + Midterm 1 Q3a–c verbatim
  const DEF_POS = { r: 4, n: 10, item: 'fish', group: 'fish species', nonneg: true, note: 'Week 1 p.94 (4 fish species, 10 fish total)' };
  const DEF_LOW = { r: 5, n: 13, k: 2, eq: 'x₁ + x₂ + x₃ + x₄ + x₅ = 13', note: 'Midterm 1 Q3b' };
  const DEF_SLACK = { r: 4, n: 20, unit: '$1,000', item: 'thousand dollars', group: 'investments', note: 'Week 1 p.96 (investor: $20,000, 4 investments)' };
  const DEF_Q3 = { r: 5, n: 13, k: 2, c: 3, note: 'Fall 2026 Midterm 1 · Question 3' };

  const SLACK_THEMES = [
    { item: 'thousand dollars', group: 'investments', verb: 'invested' },
    { item: 'identical boxes', group: 'warehouses', verb: 'placed' },
    { item: 'identical scholarship points', group: 'departments', verb: 'allocated' },
    { item: 'identical tablets', group: 'classrooms', verb: 'distributed' },
  ];
  const POS_THEMES = [
    { item: 'identical blackboards', group: 'schools' },
    { item: 'identical balls', group: 'boxes' },
    { item: 'identical pencils', group: 'students' },
    { item: 'identical tickets', group: 'counters' },
  ];

  function genPosQ(rng, def) {
    if (def) {
      const n = DEF_POS.n, r = DEF_POS.r;
      const ans = C(n + r - 1, r - 1); // 286
      const posAns = C(n - 1, r - 1);  // 84
      const wrongR = C(n + r - 1, r);  // 715
      const powAns = BigInt(r) ** BigInt(n); // 1,048,576
      return Object.assign({ n, r, nonneg: true, count: ans, posAns }, mcq(
        rng,
        `A lake has <b>${r} different species</b> of fish, and a total of <b>${n}</b> fish are caught (some species may not be caught at all). How many different outcome vectors (x₁, x₂, x₃, x₄) are possible? <span class="w-note">(Week 1 p.94)</span>`,
        [
          `C(${n + r - 1}, ${r - 1}) = ${fmt(ans)}`,
          `C(${n - 1}, ${r - 1}) = ${fmt(posAns)}`,
          `C(${n + r - 1}, ${r}) = ${fmt(wrongR)}`,
          `${r}<sup>${n}</sup> = ${fmt(powAns)}`,
        ],
        0,
        `Since 0 fish of some species may be caught, xᵢ ≥ 0 (Prop. 6.2): C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1}) = <b>${fmt(ans)}</b>.`,
        {
          1: `C(${n - 1}, ${r - 1}) = ${fmt(posAns)} is for <b>at least 1</b> of each species (xᵢ ≥ 1, Prop. 6.1).`,
          2: `To separate r = ${r} boxes you need <b>r − 1 = ${r - 1}</b> bars, not ${r}.`,
          3: `${r}<sup>${n}</sup> counts the <i>order</i> of the caught fish; here only the counts per species (identical stars) matter.`,
        },
        { optw: 185 }
      ));
    }
    const th = rng.pick(POS_THEMES);
    const r = rng.int(3, 5);
    const nonneg = rng.chance(0.5);
    const n = rng.int(r + 2, r + 7);
    const cNon = C(n + r - 1, r - 1);
    const cPos = C(n - 1, r - 1);
    const cWrongR = nonneg ? C(n + r - 1, r) : C(n - 1, r);
    const cOff = nonneg ? C(n + r, r - 1) : C(n, r - 1);
    const ans = nonneg ? cNon : cPos;
    const condTxt = nonneg ? 'some may remain empty (xᵢ ≥ 0)' : 'each must receive <b>at least 1</b> (xᵢ ≥ 1)';
    const formName = nonneg ? `C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1})` : `C(${n} − 1, ${r} − 1) = C(${n - 1}, ${r - 1})`;
    const other = nonneg ? `C(${n - 1}, ${r - 1}) = ${fmt(cPos)}` : `C(${n + r - 1}, ${r - 1}) = ${fmt(cNon)}`;
    const wrongRLbl = nonneg ? `C(${n + r - 1}, ${r}) = ${fmt(cWrongR)}` : `C(${n - 1}, ${r}) = ${fmt(cWrongR)}`;
    const offLbl = nonneg ? `C(${n + r}, ${r - 1}) = ${fmt(cOff)}` : `C(${n}, ${r - 1}) = ${fmt(cOff)}`;
    return Object.assign({ n, r, nonneg, count: ans, posAns: cPos, nonnegAns: cNon }, mcq(
      rng,
      `<b>${n} ${th.item}</b> are to be distributed among <b>${r} ${th.group}</b>; ${condTxt}. How many distinct distributions are there?`,
      [`${nonneg ? `C(${n + r - 1}, ${r - 1})` : `C(${n - 1}, ${r - 1})`} = ${fmt(ans)}`, other, wrongRLbl, offLbl],
      0,
      `${nonneg ? 'Prop. 6.2 (xᵢ ≥ 0)' : 'Prop. 6.1 (xᵢ ≥ 1)'}: ${formName} = <b>${fmt(ans)}</b>.`,
      {
        1: nonneg ? 'This is the positive (xᵢ ≥ 1) formula; here 0 is allowed.' : 'This is the nonnegative (xᵢ ≥ 0) formula; here each box must get at least 1.',
        2: `The bottom number must be the number of bars r − 1 = ${r - 1}, not r = ${r}.`,
        3: `The top number of positions must be ${nonneg ? `n + r − 1 = ${n + r - 1}` : `n − 1 = ${n - 1}`}.`,
      },
      { optw: 185 }
    ));
  }

  function genQ3(rng) {
    // Midterm 1 Q3 pattern: r in {4, 5}, k >= 1 lower bound, c upper bound:
    // Clean numbers where both the complement shortcut works (1 <= r*c - n <= c) and IE has at least 2 overflow terms (n >= 2*(c+1)).
    for (let tries = 0; tries < 500; tries++) {
      const r = rng.pick([4, 5]);
      const c = rng.int(3, 5);
      const slack = rng.int(2, Math.min(c, 4)); // y_1+...+y_r = slack, 2 <= slack <= c
      const n = r * c - slack;
      const k = rng.int(1, Math.min(3, Math.floor((n - 2) / r)));
      if (n < 2 * (c + 1)) continue; // IE should open at least k=0, 1, 2
      const qa = solveLower(r, n, 0, false);
      const qb = solveLower(r, n, k, false);
      const qc = solveUpperIE(r, n, c);
      if (qa.ans < 50n || qa.ans > 25000n) continue;
      if (qb.ans < 5n || qb.ans > 500n) continue;
      if (qc.ans < 5n || qc.ans > 120n) continue;
      if (!qc.canComplement || qc.compAns !== qc.ans) continue;
      return { r, n, k, c, qa, qb, qc };
    }
    return {
      r: DEF_Q3.r, n: DEF_Q3.n, k: DEF_Q3.k, c: DEF_Q3.c,
      qa: solveLower(5, 13, 0, false),
      qb: solveLower(5, 13, 2, false),
      qc: solveUpperIE(5, 13, 3),
    };
  }

  function genSlack(rng) {
    const th = rng.pick(SLACK_THEMES);
    const r = rng.int(3, 5);
    const n = rng.int(8, 16);
    const eq = solveLower(r, n, 0, false);
    const leq = solveLower(r, n, 0, true);
    return { r, n, item: th.item, group: th.group, verb: th.verb, eq, leq };
  }

  function genQuiz(rng, def) {
    // 5 trap questions (fresh per seed; fixed lecture-notes/exam values for seed 0)
    const p1 = def ? { r: 4, n: 8 } : { r: rng.int(3, 5), n: rng.int(7, 11) };
    const c1Pos = C(p1.n - 1, p1.r - 1);
    const c1Non = C(p1.n + p1.r - 1, p1.r - 1);
    const c1Wr = C(p1.n - 1, p1.r);
    const c1Up = C(p1.n, p1.r - 1);

    const p2 = def ? { r: 5, n: 13, k: 2 } : (() => {
      const r = rng.int(3, 5), k = rng.int(2, 3), rem = rng.int(2, 5);
      return { r, n: r * k + rem, k };
    })();
    const rem2 = p2.n - p2.r * p2.k;
    const ans2 = C(rem2 + p2.r - 1, p2.r - 1);
    const forgetAll2 = C(p2.n + p2.r - 1, p2.r - 1);
    const onlyOneK2 = C(p2.n - p2.k + p2.r - 1, p2.r - 1);
    const posWrong2 = C(rem2 - 1, p2.r - 1);
    const altWrong2 = posWrong2 > 0n && posWrong2 !== ans2 ? `C(${rem2 - 1}, ${p2.r - 1}) = ${fmt(posWrong2)}` : `C(${rem2 + p2.r - 1}, ${p2.r}) = ${fmt(C(rem2 + p2.r - 1, p2.r))}`;
    const altWhy2 = posWrong2 > 0n && posWrong2 !== ans2
      ? `After substituting yᵢ = xᵢ − ${p2.k}, we have yᵢ ≥ 0 (not positive!). So use Prop. 6.2: C(${rem2 + p2.r - 1}, ${p2.r - 1}).`
      : `The bottom entry must be r − 1 = ${p2.r - 1}, not r = ${p2.r}.`;

    const p3 = def ? { r: 4, n: 20 } : { r: rng.int(3, 5), n: rng.int(9, 15) };
    const ans3 = C(p3.n + p3.r, p3.r);
    const noSlack3 = C(p3.n + p3.r - 1, p3.r - 1);
    const wrongBot3 = C(p3.n + p3.r, p3.r - 1);
    const wrongTop3 = C(p3.n + p3.r - 1, p3.r);

    const p4 = def ? { r: 5, n: 13, c: 3 } : (() => {
      const r = rng.int(4, 5), c = rng.int(3, 5), n = r * c - rng.int(2, 3);
      return { r, n, c };
    })();

    const p5 = def ? { r: 4, n: 8 } : { r: rng.int(3, 4), n: rng.int(5, 7) };
    const idAns = C(p5.n + p5.r - 1, p5.r - 1);
    const distAns = BigInt(p5.r) ** BigInt(p5.n);

    return [
      mcq(
        rng,
        `<b>Trap 1 · Positive vs. nonnegative:</b> How many <b>positive</b> (xᵢ ≥ 1) integer solutions does x₁ + … + x<sub>${p1.r}</sub> = ${p1.n} have?`,
        [
          `C(${p1.n - 1}, ${p1.r - 1}) = ${fmt(c1Pos)}`,
          `C(${p1.n + p1.r - 1}, ${p1.r - 1}) = ${fmt(c1Non)}`,
          `C(${p1.n - 1}, ${p1.r}) = ${fmt(c1Wr)}`,
          `C(${p1.n}, ${p1.r - 1}) = ${fmt(c1Up)}`,
        ],
        0,
        `For positive solutions (Prop. 6.1), we choose ${p1.r - 1} of the ${p1.n - 1} gaps between ${p1.n} zeros: C(${p1.n - 1}, ${p1.r - 1}) = <b>${fmt(c1Pos)}</b>.`,
        {
          1: `C(${p1.n + p1.r - 1}, ${p1.r - 1}) = ${fmt(c1Non)} is the number of <b>nonnegative</b> (xᵢ ≥ 0) solutions.`,
          2: `For r = ${p1.r} boxes you need r − 1 = ${p1.r - 1} dividers, not ${p1.r}.`,
          3: `Between n zeros there are <b>n − 1 = ${p1.n - 1}</b> interior gaps, not n.`,
        },
        { optw: 195 }
      ),
      mcq(
        rng,
        `<b>Trap 2 · Lower-bound shift:</b> x₁ + … + x<sub>${p2.r}</sub> = ${p2.n} with <b>xᵢ ≥ ${p2.k}</b> for every i. How many integer solutions are there?`,
        [
          `C(${rem2 + p2.r - 1}, ${p2.r - 1}) = ${fmt(ans2)}`,
          `C(${p2.n + p2.r - 1}, ${p2.r - 1}) = ${fmt(forgetAll2)}`,
          `C(${p2.n - p2.k + p2.r - 1}, ${p2.r - 1}) = ${fmt(onlyOneK2)}`,
          altWrong2,
        ],
        0,
        `Subtract ${p2.k} from each variable: Σyᵢ = ${p2.n} − ${p2.r}·${p2.k} = ${rem2}, yᵢ ≥ 0 ⇒ C(${rem2} + ${p2.r} − 1, ${p2.r} − 1) = <b>${fmt(ans2)}</b>.`,
        {
          1: `You didn't subtract the lower bounds at all! Subtract ${p2.k} from each of the ${p2.r} variables so n becomes ${p2.n} − ${p2.r * p2.k} = ${rem2}.`,
          2: `You subtracted ${p2.k} only once. There are ${p2.r} variables: subtract ${p2.r} × ${p2.k} = ${p2.r * p2.k}!`,
          3: altWhy2,
        },
        { optw: 195 }
      ),
      mcq(
        rng,
        `<b>Trap 3 · "≤ n" inequality (slack):</b> How many integer solutions does x₁ + … + x<sub>${p3.r}</sub> <b>≤ ${p3.n}</b>, xᵢ ≥ 0 have?`,
        [
          `C(${p3.n + p3.r}, ${p3.r}) = ${fmt(ans3)}`,
          `C(${p3.n + p3.r - 1}, ${p3.r - 1}) = ${fmt(noSlack3)}`,
          `C(${p3.n + p3.r}, ${p3.r - 1}) = ${fmt(wrongBot3)}`,
          `C(${p3.n + p3.r - 1}, ${p3.r}) = ${fmt(wrongTop3)}`,
        ],
        0,
        `Adding a slack variable x<sub>${p3.r + 1}</sub> ≥ 0 turns the inequality into an equality in ${p3.r + 1} variables: C(${p3.n} + ${p3.r + 1} − 1, ${p3.r + 1} − 1) = C(${p3.n + p3.r}, ${p3.r}) = <b>${fmt(ans3)}</b>.`,
        {
          1: `This only counts the equality “= ${p3.n}”; you forgot to add the slack variable.`,
          2: `When the number of variables rises to ${p3.r + 1}, the bottom entry also becomes (${p3.r + 1}) − 1 = <b>${p3.r}</b>!`,
          3: `The top entry also becomes n + (r + 1) − 1 = <b>${p3.n + p3.r}</b>.`,
        },
        { optw: 195 }
      ),
      mcq(
        rng,
        `<b>Trap 4 · Upper-bound violation threshold:</b> When solving x₁ + … + x<sub>${p4.r}</sub> = ${p4.n} with <b>0 ≤ xᵢ ≤ ${p4.c}</b> by inclusion–exclusion, what is the violation event “box i breaks the bound (Aᵢ)”?`,
        [
          `xᵢ ≥ ${p4.c + 1} (subtract ${p4.c + 1} from the sum)`,
          `xᵢ ≥ ${p4.c} (subtract ${p4.c} from the sum)`,
          `xᵢ = ${p4.c} (exclude only xᵢ = ${p4.c})`,
          `xᵢ ≤ ${p4.c - 1} (subtract ${p4.c - 1} from the sum)`,
        ],
        0,
        `The complement of xᵢ ≤ ${p4.c} is <b>xᵢ ≥ ${p4.c + 1}</b>. So when a box overflows, we subtract <b>${p4.c + 1}</b> from the sum, not ${p4.c}!`,
        {
          1: `xᵢ = ${p4.c} is a valid solution! Violating values are xᵢ > ${p4.c}, i.e. <b>xᵢ ≥ ${p4.c + 1}</b>.`,
          2: `xᵢ = ${p4.c} is allowed; the violating values are ${p4.c + 1}, ${p4.c + 2}, …`,
          3: `xᵢ ≤ ${p4.c - 1} satisfies the constraint; it is not a violation event.`,
        },
        { optw: 220 }
      ),
      mcq(
        rng,
        `<b>Trap 5 · Identical vs. distinct:</b> What is the difference between distributing <b>${p5.n} identical</b> objects vs. <b>${p5.n} distinct</b> objects into ${p5.r} distinct boxes (empty boxes allowed)?`,
        [
          `Identical: C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)} · Distinct: ${p5.r}<sup>${p5.n}</sup> = ${fmt(distAns)}`,
          `Both are C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)}`,
          `Identical: ${p5.r}<sup>${p5.n}</sup> = ${fmt(distAns)} · Distinct: C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)}`,
          `Identical: C(${p5.n - 1}, ${p5.r - 1}) = ${fmt(C(p5.n - 1, p5.r - 1))} · Distinct: ${p5.n}!`,
        ],
        0,
        `Stars & bars only counts box counts (x₁,…,x<sub>${p5.r}</sub>) for <b>identical</b> objects: C(${p5.n + p5.r - 1}, ${p5.r - 1}) = ${fmt(idAns)}. When objects are <b>distinct</b>, each object chooses one of ${p5.r} boxes: ${p5.r}<sup>${p5.n}</sup> = ${fmt(distAns)}.`,
        {
          1: `When objects are distinct, which object goes into which box also matters — the count is much larger (${fmt(distAns)}).`,
          2: `Reversed! Identical objects use stars & bars (C), while distinct objects use the multiplication rule (${p5.r}<sup>${p5.n}</sup>).`,
          3: `Empty boxes are allowed (xᵢ ≥ 0), and distinct objects each pick a box giving ${p5.r}<sup>${p5.n}</sup>.`,
        },
        { optw: 240 }
      ),
    ];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    const posQ = genPosQ(rs, def);
    const q3 = def
      ? {
          r: DEF_Q3.r, n: DEF_Q3.n, k: DEF_Q3.k, c: DEF_Q3.c,
          qa: solveLower(5, 13, 0, false),
          qb: solveLower(5, 13, 2, false),
          qc: solveUpperIE(5, 13, 3),
        }
      : genQ3(r);
    const slack = def
      ? Object.assign({}, DEF_SLACK, { eq: solveLower(4, 20, 0, false), leq: solveLower(4, 20, 0, true), verb: 'invested' })
      : genSlack(r);
    const quiz = genQuiz(rs, def);
    return { seed, def, posQ, q3, slack, quiz };
  }

  // ================================================================== CSS (.sb- prefixed, light/dark compatible)
  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('pt-walk-sb-css')) return;
    const st = document.createElement('style');
    st.id = 'pt-walk-sb-css';
    st.textContent = `
      .sb-track { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; align-items:center; padding:12px 8px; background:var(--bg); border:1px solid var(--line); border-radius:10px; user-select:none; touch-action:none; }
      .sb-slot { width:34px; height:42px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:700; cursor:pointer; border:1.5px solid var(--line); background:var(--card); transition:transform .12s, border-color .12s, background .12s; position:relative; }
      .sb-slot.star { color:var(--c-acc); }
      .sb-slot.bar { background:var(--c-conf); color:#fff; border-color:var(--c-conf); width:26px; font-family:var(--mono); cursor:grab; }
      .sb-slot.bar.sel { outline:3px solid var(--c-acc); outline-offset:2px; transform:scale(1.08); }
      .sb-slot.drop { border-color:var(--c-conf); border-style:dashed; background:var(--acc-soft); }
      .sb-slot.ghost { opacity:.45; border-style:dashed; }
      .sb-boxes { display:grid; grid-template-columns:repeat(auto-fit, minmax(84px, 1fr)); gap:8px; margin-top:12px; }
      .sb-box { border:1.5px solid var(--line); border-radius:10px; padding:8px 6px; text-align:center; background:var(--bg); transition:border-color .2s, background .2s; }
      .sb-box.zero { border-style:dashed; border-color:var(--muted); opacity:.82; }
      .sb-box.slack { border-color:var(--c-var); background:var(--good-soft); }
      .sb-box.over { border-color:var(--bad); background:var(--bad-soft); }
      .sb-box .sb-blab { font:600 12px var(--mono); color:var(--muted); }
      .sb-box .sb-bval { font:750 20px var(--mono); color:var(--ink); line-height:1.2; }
      .sb-box .sb-bstars { min-height:22px; font-size:15px; letter-spacing:1px; color:var(--c-acc); word-break:break-all; }
      .sb-tray { display:flex; flex-wrap:wrap; gap:3px; justify-content:center; margin-top:4px; min-height:24px; }
      .sb-cell { width:18px; height:18px; border-radius:4px; border:1.5px solid var(--line); display:inline-flex; align-items:center; justify-content:center; font-size:12px; transition:all .25s; }
      .sb-cell.req { border-color:var(--c-conf); border-style:dashed; background:var(--acc-soft); color:var(--c-conf); font-weight:700; }
      .sb-cell.locked { border-color:var(--c-conf); background:var(--c-conf); color:#fff; font-weight:700; }
      .sb-cell.free { border-color:var(--c-acc); background:var(--warn-soft); color:var(--c-acc); font-weight:700; }
      .sb-cell.empty { border-color:var(--c-var); border-style:dashed; background:var(--good-soft); color:var(--c-var); font-weight:700; }
      .sb-gaps { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:2px; padding:12px 6px; background:var(--bg); border:1px solid var(--line); border-radius:10px; }
      .sb-z { width:26px; height:32px; display:inline-flex; align-items:center; justify-content:center; font:700 17px var(--mono); color:var(--ink); border-radius:6px; background:var(--card); border:1px solid var(--line); }
      .sb-z.phantom { border-style:dashed; color:var(--c-var); background:var(--good-soft); }
      .sb-gap { width:22px; height:32px; border:1.5px dashed var(--line); border-radius:6px; background:transparent; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; font:700 16px var(--mono); color:var(--muted); padding:0; }
      .sb-gap:hover { border-color:var(--c-conf); }
      .sb-gap.on { background:var(--c-conf); color:#fff; border-color:var(--c-conf); border-style:solid; }
      .sb-ie-pills { display:flex; flex-wrap:wrap; gap:6px; margin:8px 0; }
      .sb-ie-pill { border:1px solid var(--line); background:var(--bg); color:var(--ink); border-radius:8px; padding:5px 10px; font:600 12.5px var(--mono); cursor:pointer; }
      .sb-ie-pill.on { border-color:var(--acc); background:var(--acc-soft); color:var(--acc); }
      .sb-ie-pill.pos { border-left:3px solid var(--good); }
      .sb-ie-pill.neg { border-left:3px solid var(--bad); }
      .sb-eq { font:650 15px var(--mono); text-align:center; padding:8px 10px; border-radius:8px; background:var(--code); margin:8px 0; overflow-x:auto; }
      .sb-samples { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
      .sb-samples code { font:12.5px var(--mono); padding:3px 7px; border-radius:6px; background:var(--code); }
      @media (max-width:440px) { .sb-slot { width:28px; height:36px; font-size:17px; } .sb-slot.bar { width:22px; } }
    `;
    document.head.appendChild(st);
  }

  // ================================================================== DOM helpers
  const STEPS = [
    { t: 'Stars & Bars' },
    { t: 'Positive vs ≥ 0', sc: true },
    { t: 'Lower bound (xᵢ ≥ k)', sc: true },
    { t: '≤ n and Slack', sc: true },
    { t: 'Upper bound · Way 1', sc: true },
    { t: 'Upper bound · Way 2 (IE)', sc: true },
    { t: 'Your turn (Q3)', sc: true },
    { t: 'Interactive Lab' },
    { t: 'Summary & traps', sc: true },
  ];
  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;
  const sub = (i) => `<sub>${i}</sub>`;
  const eqVars = (r, name) => Array.from({ length: r }, (_, i) => `${name || 'x'}${sub(i + 1)}`).join(' + ');

  // Integer input check (supports PT.Frac.parse, cleans thousand commas/spaces)
  function parseIntInput(v) {
    const f = PT.Frac.parse(v);
    if (!f || !f.isInt()) return null;
    return f.n;
  }

  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="?" aria-label="answer">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Check</button><button class="btn ghost sm">Show</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ans = BigInt(sp.ans);
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const x = parseIntInput(inp.value);
      if (x === null) { fb.className = 'w-fb bad'; fb.innerHTML = 'Enter an integer (e.g., 35 or 2,380).'; return; }
      if (x === ans) { ok('✓ ' + (sp.ok || 'Correct!')); return; }
      const tr = (sp.traps || []).find((t) => t[0](x));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Not quite yet, try again.');
    };
    bs[0].onclick = check;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    bs[1].onclick = () => { inp.value = fmt(ans); ok('→ ' + sp.sol); };
  }

  function mountMcq(slot, sp, onFirst) {
    slot.className = 'w-mcq';
    slot.innerHTML = `<div class="w-mq">${sp.q}</div><div class="w-opts"${sp.optw ? ` style="--optw:${sp.optw}px"` : ''}>${sp.opts.map((o, i) => `<button class="w-opt" data-i="${i}">${o}</button>`).join('')}</div><div class="w-fb"></div>`;
    const fb = slot.querySelector('.w-fb');
    let first = true;
    slot.querySelectorAll('.w-opt').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, right = i === sp.ans;
      slot.querySelectorAll('.w-opt').forEach((x) => x.classList.remove('right', 'wrong'));
      b.classList.add(right ? 'right' : 'wrong');
      fb.className = 'w-fb ' + (right ? 'ok' : 'bad');
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Not this one, try again.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chain(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountQ($(el, '#wq' + (i + 1)), sp, () => { if (sp.after) sp.after(); if (++solved === specs.length && done) done(); }));
  }
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  // ================================================================== STEPS

  /* ---------------- 1 · Stars & Bars (live click + drag) */
  function s1(el) {
    let n = 6, r = 3;
    // bars: sorted indices of r - 1 bars within n + r - 1 slots
    let bars = [2, 5];
    let selectedBar = null; // for click-to-move
    let dragBar = null;     // for dragging

    el.innerHTML = `${kick('Intuition · Stars & Bars')}<h2>Why C(n + r − 1, r − 1)?</h2>
    <p>You have <b>n identical stars</b> (<span class="w-acc">★</span>) and <b>r distinct boxes</b> (x₁ + … + x<sub>r</sub> = n, xᵢ ≥ 0).
    Instead of listing cases one by one, use this trick: line up the stars and place <b>r − 1 bars</b> (<span class="w-conf">|</span>) between them!</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Number of stars <b class="w-acc">n = <span id="vn1">6</span></b><input type="range" id="rn1" min="2" max="10" value="6" aria-label="number of stars"></div>
        <div>Number of boxes <b class="w-conf">r = <span id="vr1">3</span></b> <span class="w-note">(r − 1 = <span id="vb1">2</span> bars)</span><input type="range" id="rr1" min="2" max="5" value="3" aria-label="number of boxes"></div>
      </div>
      <p class="w-note" style="margin:6px 0"><b>Click</b> (or <b>drag</b>) a <b class="w-conf">|</b> bar and drop it into another slot — the (x₁, …, x<sub>r</sub>) solution below updates immediately.</p>
      <div class="sb-track" id="trk1"></div>
      <div class="sb-boxes" id="bxs1"></div>
      <div class="sb-eq" id="eq1"></div>
      <div class="w-row" style="justify-content:space-between;margin-top:8px">
        <div class="w-row">
          <button class="btn ghost sm" id="rnd1">🎲 Random layout</button>
          <button class="btn ghost sm" id="z1">Example with empty box (0)</button>
        </div>
        <span id="tot1" class="w-note"></span>
      </div>
    </div>
    <div class="w-callout"><b>The secret behind the single formula:</b> There are <b>n + (r − 1)</b> slots in total. Once you choose which <b>r − 1</b> slots hold the bars, all remaining slots automatically become ★ and determine a unique (x₁, …, x<sub>r</sub>) solution. Hence the number of solutions is exactly <b>C(n + r − 1, r − 1)</b> = C(n + r − 1, n).</div>`;

    const resetBars = (mode) => {
      const len = n + r - 1;
      selectedBar = null;
      if (mode === 'zero') {
        bars = Array.from({ length: r - 1 }, (_, i) => Math.min(len - (r - 1 - i), i === 0 ? 1 : i === 1 ? 2 : 2 + i));
        return;
      }
      if (mode === 'rand') {
        const idx = Array.from({ length: len }, (_, i) => i);
        const rng = PT.rng(PT.newSeed());
        bars = rng.shuffle(idx).slice(0, r - 1).sort((a, b) => a - b);
        return;
      }
      // Balanced start
      bars = Array.from({ length: r - 1 }, (_, i) => Math.round(((i + 1) * len) / r));
      // Prevent collisions
      for (let i = 1; i < bars.length; i++) if (bars[i] <= bars[i - 1]) bars[i] = bars[i - 1] + 1;
      for (let i = bars.length - 1; i >= 0; i--) if (bars[i] >= len - (bars.length - 1 - i)) bars[i] = len - 1 - (bars.length - 1 - i);
    };

    const countsFromBars = () => {
      const len = n + r - 1;
      const out = [];
      let prev = -1;
      for (const b of bars) { out.push(b - prev - 1); prev = b; }
      out.push(len - prev - 1);
      return out;
    };

    const moveBarTo = (barPos, targetIdx) => {
      if (barPos === targetIdx || bars.includes(targetIdx)) return false;
      bars = bars.map((b) => (b === barPos ? targetIdx : b)).sort((a, b) => a - b);
      selectedBar = null;
      return true;
    };

    function render() {
      const len = n + r - 1;
      $(el, '#vn1').textContent = n;
      $(el, '#vr1').textContent = r;
      $(el, '#vb1').textContent = r - 1;
      const barSet = new Set(bars);
      const trk = $(el, '#trk1');
      trk.innerHTML = Array.from({ length: len }, (_, i) => {
        const isBar = barSet.has(i);
        const cls = isBar
          ? `sb-slot bar${selectedBar === i ? ' sel' : ''}`
          : `sb-slot star${selectedBar !== null ? ' drop' : ''}`;
        return `<button type="button" class="${cls}" data-i="${i}" aria-label="${isBar ? 'Bar' : 'Star'} position ${i + 1}">${isBar ? '|' : '★'}</button>`;
      }).join('');

      const xs = countsFromBars();
      $(el, '#bxs1').innerHTML = xs.map((v, i) => `
        <div class="sb-box${v === 0 ? ' zero' : ''}">
          <div class="sb-blab">x${sub(i + 1)}</div>
          <div class="sb-bval">${v}</div>
          <div class="sb-bstars">${v ? '★'.repeat(v) : '<span class="w-note">empty</span>'}</div>
        </div>`).join('');

      $(el, '#eq1').innerHTML = `(${xs.join(', ')}) &nbsp;⇒&nbsp; ${xs.join(' + ')} = <b>${n}</b>${xs.includes(0) ? ' &nbsp;<span class="w-note">(adjacent bars / bar at an end ⇒ box gets 0!)</span>' : ''}`;
      const tot = C(n + r - 1, r - 1);
      $(el, '#tot1').innerHTML = `Choosing <b>${r - 1}</b> bars from <b>${len}</b> slots: <b>C(${len}, ${r - 1}) = ${fmt(tot)}</b> solutions`;

      // Bind click and pointer drag
      trk.querySelectorAll('.sb-slot').forEach((btn) => {
        const idx = +btn.dataset.i;
        btn.addEventListener('click', () => {
          if (barSet.has(idx)) {
            selectedBar = selectedBar === idx ? null : idx;
            render();
          } else if (selectedBar !== null) {
            if (moveBarTo(selectedBar, idx)) render();
          } else {
            // If a star is clicked, move the nearest bar there (quick interaction)
            let nearest = bars[0], best = Math.abs(bars[0] - idx);
            bars.forEach((b) => { if (Math.abs(b - idx) < best) { best = Math.abs(b - idx); nearest = b; } });
            if (moveBarTo(nearest, idx)) render();
          }
        });
        btn.addEventListener('pointerdown', (ev) => {
          if (!barSet.has(idx)) return;
          dragBar = idx;
          try { btn.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
        });
        btn.addEventListener('pointermove', (ev) => {
          if (dragBar === null) return;
          const under = document.elementFromPoint(ev.clientX, ev.clientY);
          const slotEl = under && under.closest && under.closest('.sb-slot');
          if (!slotEl || !trk.contains(slotEl)) return;
          const ti = +slotEl.dataset.i;
          if (!bars.includes(ti)) {
            if (moveBarTo(dragBar, ti)) { dragBar = ti; render(); }
          }
        });
        btn.addEventListener('pointerup', () => { dragBar = null; });
        btn.addEventListener('pointercancel', () => { dragBar = null; });
      });
    }

    $(el, '#rn1').oninput = () => { n = +$(el, '#rn1').value; resetBars(); render(); };
    $(el, '#rr1').oninput = () => { r = +$(el, '#rr1').value; resetBars(); render(); };
    $(el, '#rnd1').onclick = () => { resetBars('rand'); render(); };
    $(el, '#z1').onclick = () => { resetBars('zero'); render(); };
    render();
  }

  /* ---------------- 2 · Positive (Prop 6.1) vs Nonnegative (Prop 6.2) */
  function s2(el, sc) {
    let mode = 'pos'; // 'pos' | 'nonneg'
    const n0 = 8, r0 = 3;
    let dots = [1, 5]; // 0.0000.000 => (1, 4, 3) (Week 1 p.90 verbatim!)

    el.innerHTML = `${kick('Two core formulas · Prop. 6.1 and Prop. 6.2')}<h2>The single difference between xᵢ ≥ 1 and xᵢ ≥ 0</h2>
    <p>In the lecture notes (Week 1 p.90), Ross starts with <b>positive</b> solutions (xᵢ ≥ 1): write n <code>0</code>s in a row and place dots (dividers) in r − 1 of the <b>n − 1 interior gaps</b>. Because two dots cannot share a gap or sit at the ends, every group has size at least 1.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="m2seg"><button data-m="pos" class="on">Positive (xᵢ ≥ 1 · Prop 6.1)</button><button data-m="nonneg">Nonnegative (xᵢ ≥ 0 · Prop 6.2)</button></span>
        <span class="w-note">n = 8, r = 3 (Week 1 p.90)</span>
      </div>
      <p class="w-note" id="desc2" style="margin:6px 0"></p>
      <div class="sb-gaps" id="gaps2"></div>
      <div class="sb-eq" id="eq2"></div>
    </div>
    <p>Click parts of the formula to compare the two side by side:</p>
    <div class="w-box">
      <div class="w-formula" style="font-size:19px">
        <span class="w-part w-conf" data-p="pos">C(n − 1, r − 1)</span>
        &nbsp;&nbsp;vs&nbsp;&nbsp;
        <span class="w-part w-var" data-p="shift">yᵢ = xᵢ + 1</span>
        &nbsp;⇒&nbsp;
        <span class="w-part w-acc" data-p="non">C(n + r − 1, r − 1)</span>
      </div>
      <div class="w-cards">
        <div class="w-card" data-p="pos" style="--c:var(--c-conf)"><div class="w-conf">Prop. 6.1 · Positive (xᵢ ≥ 1)</div><p class="w-note">There are n − 1 interior gaps between n zeros; choose r − 1 gaps. If n &lt; r, there are 0 solutions.</p></div>
        <div class="w-card" data-p="shift" style="--c:var(--c-var)"><div class="w-var">Substitution · yᵢ = xᵢ + 1</div><p class="w-note">For every xᵢ ≥ 0, we have yᵢ = xᵢ + 1 ≥ 1. The sum rises to n + r (we add r phantom zeros).</p></div>
        <div class="w-card" data-p="non" style="--c:var(--c-acc)"><div class="w-acc">Prop. 6.2 · Nonnegative (xᵢ ≥ 0)</div><p class="w-note">Positive solutions to y₁+…+y<sub>r</sub> = n + r: C((n + r) − 1, r − 1) = C(n + r − 1, r − 1).</p></div>
      </div>
    </div>
    <div id="mcq2"></div>`;

    const draw = () => {
      const totalZeros = mode === 'pos' ? n0 : n0 + r0; // 8 or 11
      const maxGap = totalZeros - 1;
      dots = dots.map((g) => Math.min(maxGap, Math.max(1, g))).sort((a, b) => a - b);
      if (dots[0] === dots[1]) dots = [1, Math.min(maxGap, 2)];

      $(el, '#desc2').innerHTML = mode === 'pos'
        ? `There are <b>7 interior gaps</b> between <b>8 zeros</b>. Click <b>2</b> gaps → the chosen dots (<code>·</code>) split the zeros into 3 positive parts.`
        : `With <code>yᵢ = xᵢ + 1</code>, we add 1 <b class="w-var">phantom zero</b> to each box: now there are <b>8 + 3 = 11 zeros</b> and <b>10 interior gaps</b>! Removing 1 phantom zero from each part yields xᵢ ≥ 0.`;

      let html = '';
      for (let i = 1; i <= totalZeros; i++) {
        // Show the zero at the end of each part as phantom in nonneg mode
        const isEndOfPart = (mode === 'nonneg') && (i === dots[0] || i === dots[1] || i === totalZeros);
        html += `<span class="sb-z${isEndOfPart ? ' phantom' : ''}" title="${isEndOfPart ? 'Phantom (+1) zero' : 'Real zero'}">0</span>`;
        if (i < totalZeros) {
          const on = dots.includes(i);
          html += `<button type="button" class="sb-gap${on ? ' on' : ''}" data-g="${i}" aria-label="Gap ${i}">${on ? '·' : ''}</button>`;
        }
      }
      $(el, '#gaps2').innerHTML = html;

      const y = [dots[0], dots[1] - dots[0], totalZeros - dots[1]];
      if (mode === 'pos') {
        $(el, '#eq2').innerHTML = `<code>${'0'.repeat(y[0])}.${'0'.repeat(y[1])}.${'0'.repeat(y[2])}</code> &nbsp;⇒&nbsp; (x₁, x₂, x₃) = <b>(${y.join(', ')})</b> &nbsp;·&nbsp; Total: C(7, 2) = <b>21</b>`;
      } else {
        const x = y.map((v) => v - 1);
        $(el, '#eq2').innerHTML = `y = (${y.join(', ')}) → <b>x = y − 1 = (${x.join(', ')})</b> &nbsp;·&nbsp; ${x.join(' + ')} = 8 &nbsp;·&nbsp; Total: C(10, 2) = <b>45</b>`;
      }

      $(el, '#gaps2').querySelectorAll('.sb-gap').forEach((b) => {
        b.onclick = () => {
          const g = +b.dataset.g;
          if (dots.includes(g)) return;
          // Move the nearest dot to this gap
          const d0 = Math.abs(dots[0] - g), d1 = Math.abs(dots[1] - g);
          if (d0 <= d1) dots[0] = g; else dots[1] = g;
          dots.sort((a, b2) => a - b2);
          draw();
        };
      });
    };

    $(el, '#m2seg').querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m;
        $(el, '#m2seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
        dots = mode === 'pos' ? [1, 5] : [1, 6]; // nice starting point to show x1=0 in nonneg mode!
        draw();
      };
    });
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    draw();
    mountMcq($(el, '#mcq2'), sc.posQ);
  }

  /* ---------------- 3 · Lower-Bound Substitution (x_i >= k -> y_i = x_i - k animation) */
  function s3(el, sc) {
    const Q = sc.q3;
    const { r, n, k, qb } = Q;
    const pre = r * k;
    const rem = n - pre;
    let phase = 0; // 0: start, 1: pre-allocate (k stars locked), 2: y_i >= 0 free distribution
    let timer = null;

    el.innerHTML = `${kick(sc.def ? 'Lower-bound substitution · Midterm 1 Q3b' : 'Lower-bound substitution · Fresh numbers')}<h2>Distribute the required shares first: yᵢ = xᵢ − ${k}</h2>
    <p>Equation: <b>${eqVars(r)} = ${n}</b>, with <b>xᵢ ≥ ${k}</b> for every box. Each box is guaranteed at least ${k} stars. Don't memorize a separate formula — <b>pre-allocate ${k} stars to each box first!</b></p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <span class="w-seg" id="ph3">
          <button data-p="0" class="on">1. Start</button>
          <button data-p="1">2. Pre-allocate (−${pre})</button>
          <button data-p="2">3. Solve remainder (yᵢ ≥ 0)</button>
        </span>
        <button class="btn primary sm" id="play3">▶ Play animation</button>
      </div>
      <div class="sb-eq" id="st3" style="margin-top:10px"></div>
      <div id="pool3" style="text-align:center;margin:8px 0;min-height:26px"></div>
      <div class="sb-boxes" id="bxs3"></div>
      <p class="w-note" id="cap3" style="margin:8px 0 0"></p>
    </div>
    <details><summary>What if the lower bounds differ (x₁ ≥ a₁, x₂ ≥ a₂, …)? <span class="w-note">(generalization)</span></summary>
      <p>Same idea! Pre-allocate each box's required share (aᵢ), and subtract <b>Σaᵢ</b> from the total: yᵢ = xᵢ − aᵢ ≥ 0 and Σyᵢ = n − Σaᵢ ⇒ <b>C(n − Σaᵢ + r − 1, r − 1)</b>. Example: x₁+x₂+x₃ = 10, x₁ ≥ 2, x₂ ≥ 1, x₃ ≥ 0 ⇒ Σyᵢ = 10 − 3 = 7 ⇒ C(9, 2) = <b>36</b>.</p>
    </details>
    ${qslots(3)}<div id="done3"></div>`;

    // Sample free distribution (for phase 2 visual)
    const freeDist = Array(r).fill(0);
    for (let i = 0; i < rem; i++) freeDist[i % r]++;

    const drawPhase = () => {
      $(el, '#ph3').querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.p === phase));
      if (phase === 0) {
        $(el, '#st3').innerHTML = `${eqVars(r)} = <b>${n}</b> &nbsp; (xᵢ ≥ ${k})`;
        $(el, '#pool3').innerHTML = `<b>${n}</b> stars in pool: <span style="color:var(--c-acc);letter-spacing:1px">${'★'.repeat(n)}</span>`;
        $(el, '#cap3').innerHTML = `Each box has <b>${k}</b> required slots at the base (dashed blue). No stars have been distributed yet.`;
      } else if (phase === 1) {
        $(el, '#st3').innerHTML = `${Array.from({ length: r }, (_, i) => `(x${sub(i + 1)} − ${k})`).join(' + ')} = ${n} − <b>${pre}</b> = <b>${rem}</b>`;
        $(el, '#pool3').innerHTML = `Pre-allocated: <b class="w-conf">${r} × ${k} = ${pre}</b> · Free stars left in pool: <b class="w-acc">${rem}</b> <span style="color:var(--c-acc)">${'★'.repeat(rem)}</span>`;
        $(el, '#cap3').innerHTML = `${k} stars are now locked into every box! No box can violate its lower bound anymore.`;
      } else {
        $(el, '#st3').innerHTML = `${eqVars(r, 'y')} = <b>${rem}</b> &nbsp; (yᵢ ≥ 0) &nbsp;⇒&nbsp; C(${rem} + ${r} − 1, ${r} − 1) = C(${rem + r - 1}, ${r - 1}) = <b>${fmt(qb.ans)}</b>`;
        $(el, '#pool3').innerHTML = `Sample solution: y = (${freeDist.join(', ')}) ⇒ x = y + ${k} = <b>(${freeDist.map((v) => v + k).join(', ')})</b>`;
        $(el, '#cap3').innerHTML = `We freely distribute the remaining ${rem} stars (orange) into ${r} boxes (yᵢ ≥ 0) — the standard Prop. 6.2!`;
      }
      $(el, '#bxs3').innerHTML = Array.from({ length: r }, (_, i) => {
        let cells = '';
        for (let j = 0; j < k; j++) cells += `<span class="sb-cell ${phase === 0 ? 'req' : 'locked'}">${phase === 0 ? '?' : '★'}</span>`;
        if (phase === 2) for (let j = 0; j < freeDist[i]; j++) cells += `<span class="sb-cell free">★</span>`;
        const val = phase === 0 ? `≥ ${k}` : phase === 1 ? `${k} + y${sub(i + 1)}` : `${k} + ${freeDist[i]} = ${k + freeDist[i]}`;
        return `<div class="sb-box"><div class="sb-blab">x${sub(i + 1)}</div><div class="sb-bval" style="font-size:15px">${val}</div><div class="sb-tray">${cells}</div></div>`;
      }).join('');
    };

    $(el, '#ph3').querySelectorAll('button').forEach((b) => (b.onclick = () => { if (timer) clearInterval(timer); phase = +b.dataset.p; drawPhase(); }));
    $(el, '#play3').onclick = () => {
      if (timer) clearInterval(timer);
      phase = 0; drawPhase();
      timer = setInterval(() => {
        phase++;
        drawPhase();
        if (phase >= 2) { clearInterval(timer); timer = null; }
      }, 1150);
    };
    drawPhase();

    const forgetAll = C(n + r - 1, r - 1);
    const onlyOneK = C(n - k + r - 1, r - 1);
    const posRem = C(rem - 1, r - 1);
    chain(el, [
      { label: `① Total stars pre-allocated to ${r} boxes (r · ${k}) =`, ans: pre, sol: `${r} × ${k} = ${pre}`, ok: `${r} × ${k} = ${pre} stars locked in.`,
        traps: [[(x) => x === BigInt(k), `Not just one box — we give ${k} stars to <b>each</b> of the ${r} boxes: ${r} × ${k}.`]] },
      { label: `② Remaining free stars (n' = ${n} − ${pre}) =`, ans: rem, sol: `${n} − ${pre} = ${rem}`, ok: `New equation: ${eqVars(r, 'y')} = ${rem}, yᵢ ≥ 0.`,
        traps: [[(x) => x === BigInt(n - k), `Don't subtract just ${k}; subtract ${pre}: ${n} − ${pre} = ${rem}.`]] },
      { label: `③ Number of solutions C(${rem} + ${r} − 1, ${r} − 1) = C(${rem + r - 1}, ${r - 1}) =`, ans: qb.ans, sol: `C(${rem + r - 1}, ${r - 1}) = ${fmt(qb.ans)}`, ok: `C(${rem + r - 1}, ${r - 1}) = <b>${fmt(qb.ans)}</b> solutions!`,
        traps: [
          [(x) => x === forgetAll, `You computed C(${n + r - 1}, ${r - 1}) without subtracting the lower bounds. The remaining sum is n' = ${rem}!`],
          [(x) => x === onlyOneK, `You subtracted ${k} only once from n; subtract ${r}×${k} = ${pre} and compute C(${rem + r - 1}, ${r - 1}).`],
          [(x) => posRem > 0n && x === posRem, `Since yᵢ ≥ 0, use the nonnegative formula C(${rem + r - 1}, ${r - 1}), not the positive formula C(${rem - 1}, ${r - 1}).`],
        ] },
    ], () => {
      $(el, '#done3').innerHTML = `<div class="w-callout"><b>Done!</b> Once each box gets ${k} upfront, the problem reduces immediately to standard yᵢ ≥ 0 → <b>${fmt(qb.ans)}</b> solutions.</div>`;
    });
  }

  /* ---------------- 4 · Inequality (<= n) and Slack Variable */
  function s4(el, sc) {
    const S = sc.slack;
    const { r, n, eq, leq } = S;
    // Live mini slider: adjust first boxes, remainder flows automatically into slack
    const vals = Array(r).fill(0);
    vals[0] = Math.min(3, n);
    vals[1] = Math.min(2, n - vals[0]);

    el.innerHTML = `${kick(sc.def ? 'Inequality · Lecture notes Week 1 p.96' : 'Inequality · Slack variable')}<h2>“Not everything must be allocated” ⇒ Add 1 more box!</h2>
    <p>${sc.def
      ? `An investor has <b>$20,000</b> to invest in <b>4 possible investments</b> in units of $1,000 (Week 1 p.96).`
      : `A total of <b>${n} ${S.item}</b> are to be ${S.verb} across <b>${r} ${S.group}</b>.`}
    If we do not have to use the entire amount, the equation becomes <b>${eqVars(r)} ≤ ${n}</b>. To convert the inequality into stars &amp; bars, we add a <b>slack variable x<sub>${r + 1}</sub> ≥ 0</b> holding the unused amount:</p>
    <div class="sb-eq">${eqVars(r)} + <span class="w-var">x${sub(r + 1)}</span> = ${n} &nbsp;&nbsp;(now <b>${r + 1}</b> boxes!)</div>
    <div class="w-box">
      <p class="w-note" style="margin-top:0">Use the sliders to allocate shares to the ${r} boxes — watch the unused amount flow into the <b class="w-var">Reserve (x${sub(r + 1)})</b> box:</p>
      <div class="w-grid2" id="sl4"></div>
      <div class="sb-boxes" id="bxs4"></div>
    </div>
    ${qslots(2)}<div id="done4"></div>`;

    const slHost = $(el, '#sl4');
    slHost.innerHTML = Array.from({ length: r }, (_, i) => `
      <div>x${sub(i + 1)} = <b id="v4_${i}">${vals[i]}</b>
      <input type="range" id="r4_${i}" min="0" max="${n}" value="${vals[i]}" aria-label="x${i + 1}"></div>`).join('');

    function drawBoxes() {
      const sumUsed = vals.reduce((a, b) => a + b, 0);
      const slackVal = n - sumUsed;
      $(el, '#bxs4').innerHTML = vals.map((v, i) => `
        <div class="sb-box"><div class="sb-blab">x${sub(i + 1)}</div><div class="sb-bval">${v}</div></div>`).join('')
        + `<div class="sb-box slack"><div class="sb-blab" style="color:var(--c-var)">x${sub(r + 1)} (Reserve)</div><div class="sb-bval" style="color:var(--c-var)">${slackVal}</div><div class="w-note">total = ${n}</div></div>`;
    }
    for (let i = 0; i < r; i++) {
      const inp = $(el, `#r4_${i}`);
      inp.oninput = () => {
        const want = +inp.value;
        const other = vals.reduce((a, b, j) => a + (j === i ? 0 : b), 0);
        const clamped = Math.min(want, n - other);
        vals[i] = clamped;
        inp.value = clamped;
        $(el, `#v4_${i}`).textContent = clamped;
        drawBoxes();
      };
    }
    drawBoxes();

    const wrongBot = C(n + r, r - 1);
    const wrongTop = C(n + r - 1, r);
    chain(el, [
      { label: `① If the entire amount must be allocated (${eqVars(r)} = ${n}, xᵢ ≥ 0):`, ans: eq.ans, sol: `C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1}) = ${fmt(eq.ans)}`, ok: `C(${n + r - 1}, ${r - 1}) = <b>${fmt(eq.ans)}</b>.`,
        traps: [[(x) => x === C(n - 1, r - 1), `Since 0 is allowed, use Prop. 6.2: C(${n + r - 1}, ${r - 1}).`]] },
      { label: `② If not all of it has to be allocated (${eqVars(r)} ≤ ${n}):`, ans: leq.ans, sol: `${r + 1} variables with slack x${sub(r + 1)}: C(${n} + ${r + 1} − 1, ${r + 1} − 1) = C(${n + r}, ${r}) = ${fmt(leq.ans)}`, ok: `C(${n + r}, ${r}) = <b>${fmt(leq.ans)}</b>! Adding one variable increases both top and bottom by 1.`,
        traps: [
          [(x) => x === eq.ans, `That is the “= ${n}” answer. Add a slack variable x${sub(r + 1)} and solve with r + 1 = ${r + 1} variables.`],
          [(x) => x === wrongBot, `Don't forget to increase the bottom entry by 1 too: (${r + 1}) − 1 = <b>${r}</b> → C(${n + r}, ${r}).`],
          [(x) => x === wrongTop, `The top entry also becomes n + (${r + 1}) − 1 = <b>${n + r}</b> → C(${n + r}, ${r}).`],
        ] },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>Rule:</b> x₁ + … + x<sub>r</sub> ≤ n (xᵢ ≥ 0) always gives <b>C(n + r, r)</b> — add a slack variable to turn it into an equality!</div>`;
    });
  }

  /* ---------------- 5 · Upper Bound — Way 1: Complement Substitution (y_i = c - x_i) */
  function s5(el, sc) {
    const { r, n, c, qc } = sc.q3;
    const capTot = r * c;
    const slackSum = capTot - n;
    let view = 'x'; // 'x' (filled stars) | 'y' (empty slots)
    // Sample valid solution (all x_i <= c)
    const exSol = sampleSolutions(r, n, 0, c, false, 1)[0] || Array(r).fill(0);

    el.innerHTML = `${kick(sc.def ? 'Upper bound · Way 1 (Midterm 1 Q3c)' : 'Upper bound · Way 1 (Complement shortcut)')}<h2>Count the empty seats instead of the filled stars!</h2>
    <p>Equation: <b>${eqVars(r)} = ${n}</b>, with each box holding at most <b>${c}</b> (<b>0 ≤ xᵢ ≤ ${c}</b>).
    If each of the ${r} boxes has ${c} seats, total capacity is <b>${r} × ${c} = ${capTot}</b>. Placing ${n} stars means leaving only <b>${capTot} − ${n} = ${slackSum}</b> seats empty!</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="v5seg">
          <button data-v="x" class="on">Filled stars (xᵢ)</button>
          <button data-v="y">Empty seats (yᵢ = ${c} − xᵢ)</button>
        </span>
        <span class="w-note">Capacity: ${r} × ${c} = ${capTot}</span>
      </div>
      <div class="sb-boxes" id="bxs5"></div>
      <div class="sb-eq" id="eq5"></div>
      <p class="w-note" style="margin:6px 0 0">Here Σyᵢ = <b>${slackSum} ≤ ${c}</b>, so no yᵢ can ever exceed ${c} — the upper bound vanishes automatically! Only yᵢ ≥ 0 remains.</p>
    </div>
    <div class="w-callout"><b>When does it finish in one step?</b> Whenever total slack <b>r·c − n ≤ c</b>, the bound yᵢ ≤ c holds automatically and the answer is immediately <b>C((r·c − n) + r − 1, r − 1)</b>. If r·c − n &gt; c, you need the general method in the next step (Inclusion–Exclusion)!</div>
    ${sc.def ? `<details><summary>Alternative 1 from the Midterm answer key (case counting)</summary><p>Sum 13 with each ≤ 3 → total deficit of 2 occurs in two ways: (1) one box has 1 and four boxes have 3: C(5,1) = 5 ways; (2) two boxes have 2 and three boxes have 3: C(5,2) = 10 ways ⇒ 5 + 10 = <b>15</b>.</p></details>` : ''}
    ${qslots(2)}<div id="done5"></div>`;

    const draw = () => {
      $(el, '#bxs5').innerHTML = exSol.map((xv, i) => {
        const yv = c - xv;
        let cells = '';
        for (let j = 0; j < c; j++) {
          const filled = j < xv;
          if (view === 'x') cells += `<span class="sb-cell ${filled ? 'free' : ''}">${filled ? '★' : ''}</span>`;
          else cells += `<span class="sb-cell ${filled ? '' : 'empty'}">${filled ? '·' : '○'}</span>`;
        }
        return `<div class="sb-box"><div class="sb-blab">${view === 'x' ? `x${sub(i + 1)}` : `y${sub(i + 1)} = ${c} − x${sub(i + 1)}`}</div><div class="sb-bval">${view === 'x' ? xv : yv}</div><div class="sb-tray">${cells}</div></div>`;
      }).join('');
      $(el, '#eq5').innerHTML = view === 'x'
        ? `Sample solution: x = (${exSol.join(', ')}) · total <b>${n}</b> stars (0 ≤ xᵢ ≤ ${c})`
        : `Same solution via empty seats: y = (${exSol.map((v) => c - v).join(', ')}) · total <b>${slackSum}</b> empty seats (yᵢ ≥ 0)`;
    };
    $(el, '#v5seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      view = b.dataset.v;
      $(el, '#v5seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    chain(el, [
      { label: `① With yᵢ = ${c} − xᵢ, the new sum is Σyᵢ = ${r}·${c} − ${n} =`, ans: slackSum, sol: `${capTot} − ${n} = ${slackSum}`, ok: `${eqVars(r, 'y')} = ${slackSum}, yᵢ ≥ 0 (and since ${slackSum} ≤ ${c}, no upper bound is needed).`,
        traps: [[(x) => x === BigInt(n - c), `Subtract from the total capacity of all ${r} boxes (${r}×${c} = ${capTot}), not a single box: ${capTot} − ${n}.`]] },
      { label: `② Number of solutions C(${slackSum} + ${r} − 1, ${r} − 1) = C(${slackSum + r - 1}, ${r - 1}) =`, ans: qc.ans, sol: `C(${slackSum + r - 1}, ${r - 1}) = ${fmt(qc.ans)}`, ok: `C(${slackSum + r - 1}, ${r - 1}) = <b>${fmt(qc.ans)}</b>!`,
        traps: [
          [(x) => x === C(n + r - 1, r - 1), `That's the unbounded total (xᵢ ≥ 0). Use the new sum ${slackSum}: C(${slackSum + r - 1}, ${r - 1}).`],
          [(x) => x === C(slackSum - 1, r - 1) && C(slackSum - 1, r - 1) !== qc.ans, `yᵢ = 0 is allowed (a completely full box!), so use Prop. 6.2: C(${slackSum + r - 1}, ${r - 1}).`],
        ] },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Great!</b> Because ${capTot} − ${n} = ${slackSum} is small, we got <b>${fmt(qc.ans)}</b> in one shot. Now let's solve the same problem with the general method that always works (Inclusion–Exclusion)!</div>`;
    });
  }

  /* ---------------- 6 · Upper Bound — Way 2: Step-by-step Inclusion–Exclusion player */
  function s6(el, sc) {
    const { r, n, c, qc } = sc.q3;
    const terms = qc.terms;
    let curK = 0;

    el.innerHTML = `${kick(sc.def ? 'Upper bound · Way 2 (Midterm 1 Q3c Alternative 2)' : 'Upper bound · Way 2 (Inclusion–Exclusion)')}<h2>General method: subtract overflowing boxes, add back over-subtractions</h2>
    <p>Equation: <b>${eqVars(r)} = ${n}</b>, <b>0 ≤ xᵢ ≤ ${c}</b>. Let <b>Aᵢ = { xᵢ ≥ ${c + 1} }</b> (“box i overflows”) for each i. The solutions where no box overflows are:</p>
    <div class="sb-eq">Σ<sub>k=0</sub><sup>${terms.length - 1}</sup> (−1)<sup>k</sup> · C(${r}, k) · C(${n} − ${c + 1}k + ${r - 1}, ${r - 1})</div>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between">
        <div class="w-row">
          <button class="btn ghost sm" id="iePrev">◀ Previous term</button>
          <button class="btn primary sm" id="ieNext">Next term ▶</button>
          <button class="btn ghost sm" id="ieAll">Reveal all</button>
        </div>
        <span class="w-note" id="ieCnt"></span>
      </div>
      <div class="sb-ie-pills" id="iePills"></div>
      <div id="ieDetail" class="w-callout" style="margin:10px 0"></div>
      <svg class="w-chart" id="ieSvg" viewBox="0 0 640 165" role="img" aria-label="Inclusion-exclusion cumulative sum"></svg>
      <div class="sb-eq" id="ieSum"></div>
    </div>
    <div class="w-callout"><b>Both ways agree:</b> Way 1 (complement yᵢ = ${c} − xᵢ) = <b>${fmt(qc.compAns)}</b> · Way 2 (Inclusion–Exclusion) = <b>${fmt(qc.ans)}</b> — always identical! Moreover, when r·c − n &gt; c (e.g. x₁+x₂+x₃+x₄ = 10, xᵢ ≤ 4), the complement doesn't finish in one step, whereas Inclusion–Exclusion always works.</div>`;

    const draw = () => {
      $(el, '#ieCnt').textContent = `Terms revealed: ${curK + 1} / ${terms.length}`;
      $(el, '#iePrev').disabled = curK === 0;
      $(el, '#ieNext').disabled = curK === terms.length - 1;

      $(el, '#iePills').innerHTML = terms.map((t, i) => `
        <button type="button" class="sb-ie-pill ${t.sign > 0 ? 'pos' : 'neg'}${i <= curK ? ' on' : ''}" data-k="${i}">
          k=${t.k}: ${t.sign > 0 ? '+' : '−'}${fmt(t.mag)}
        </button>`).join('');
      $(el, '#iePills').querySelectorAll('button').forEach((b) => (b.onclick = () => { curK = +b.dataset.k; draw(); }));

      const t = terms[curK];
      const whyTxt = t.k === 0
        ? `Ignore the upper bound and count all xᵢ ≥ 0 solutions: <b>C(${t.top}, ${t.bot}) = ${fmt(t.mag)}</b>. (Includes overflowing solutions!)`
        : t.sign < 0
          ? `Choose <b>${t.k}</b> boxes (C(${r}, ${t.k}) = ${fmt(t.chooseBoxes)}), give each <b>${c + 1}</b> stars → distribute the remaining ${t.rem} stars (C(${t.top}, ${t.bot}) = ${fmt(t.ways)}). Subtract: <b>− ${fmt(t.mag)}</b>.`
          : `Solutions where at least <b>${t.k}</b> boxes overflowed together were subtracted too many times! Add back C(${r}, ${t.k}) · C(${t.top}, ${t.bot}) = ${fmt(t.chooseBoxes)} × ${fmt(t.ways)} = <b>+ ${fmt(t.mag)}</b>.`;
      $(el, '#ieDetail').innerHTML = `<b>Step k = ${t.k} (${t.sign > 0 ? '+' : '−'}):</b> ${whyTxt}`;

      const shown = terms.slice(0, curK + 1);
      const expr = shown.map((u, i) => `${i === 0 ? '' : u.sign > 0 ? ' + ' : ' − '}${fmt(u.mag)}`).join('');
      const finalCum = shown[shown.length - 1].cum;
      $(el, '#ieSum').innerHTML = `${expr} = <b style="color:${curK === terms.length - 1 ? 'var(--good)' : 'var(--ink)'}">${fmt(finalCum)}</b>${curK === terms.length - 1 ? ' ✓ (final answer!)' : ' <span class="w-note">(not finished yet, keep going)</span>'}`;

      // Cumulative oscillation chart (inline SVG)
      const W = 640, H = 165, L = 64, R = 22, T = 20, B = 32;
      const vals = terms.map((u) => Number(u.cum));
      const maxAbs = Math.max(10, ...vals.map(Math.abs));
      const yMin = Math.min(0, ...vals) - maxAbs * 0.12;
      const yMax = Math.max(0, ...vals) + maxAbs * 0.15;
      const X = (i) => L + (terms.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (terms.length - 1));
      const Y = (v) => T + ((yMax - v) / (yMax - yMin)) * (H - T - B);
      let g = `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)" stroke-dasharray="4 3"/>`;
      g += `<text x="${L - 6}" y="${Y(0) + 4}" text-anchor="end">0</text>`;
      // Target line
      const ansN = Number(qc.ans);
      g += `<line x1="${L}" x2="${W - R}" y1="${Y(ansN)}" y2="${Y(ansN)}" stroke="var(--good)" opacity=".5" stroke-dasharray="2 3"/>`;
      const pts = [];
      for (let i = 0; i <= curK; i++) {
        const cx = X(i), cy = Y(Number(terms[i].cum));
        pts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
      }
      if (pts.length > 1) g += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`;
      terms.forEach((u, i) => {
        const cx = X(i), cy = Y(Number(u.cum));
        const active = i <= curK;
        g += `<text x="${cx}" y="${H - 8}" text-anchor="middle">k = ${u.k}</text>`;
        if (active) {
          const isLast = i === terms.length - 1 && curK === terms.length - 1;
          g += `<circle cx="${cx}" cy="${cy}" r="${i === curK ? 6 : 4.5}" fill="${isLast ? 'var(--good)' : u.sign > 0 ? 'var(--c-conf)' : 'var(--bad)'}" stroke="var(--card)" stroke-width="2"/>`;
          const ly = cy < T + 18 ? cy + 16 : cy - 10;
          g += `<text x="${cx}" y="${ly}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${fmt(u.cum)}</text>`;
        } else {
          g += `<circle cx="${cx}" cy="${Y(0)}" r="3" fill="var(--line)"/>`;
        }
      });
      $(el, '#ieSvg').innerHTML = g;
    };

    $(el, '#iePrev').onclick = () => { if (curK > 0) { curK--; draw(); } };
    $(el, '#ieNext').onclick = () => { if (curK < terms.length - 1) { curK++; draw(); } };
    $(el, '#ieAll').onclick = () => { curK = terms.length - 1; draw(); };
    draw();
  }

  /* ---------------- 7 · Your Turn — Midterm 1 Q3a, 3b, 3c */
  function s7(el, sc) {
    const { r, n, k, c, qa, qb, qc } = sc.q3;
    const remB = n - r * k;
    const slackC = r * c - n;
    el.innerHTML = `${kick(sc.def ? 'Your turn · Midterm 1 Q3 (verbatim)' : 'Your turn · Midterm 1 Q3 pattern (fresh numbers)')}<h2>One equation, three constraints</h2>
    <div class="w-quote"><i>How many integer solutions are there to the equation <b>${eqVars(r)} = ${n}</b>, where (a) x<sub>k</sub> ≥ 0, (b) x<sub>k</sub> ≥ ${k}, (c) 0 ≤ x<sub>k</sub> ≤ ${c} for each x<sub>k</sub>?</i></div>
    ${qslots(3)}<div id="done7"></div>`;

    chain(el, [
      { label: `(a) Number of solutions for xₖ ≥ 0:`, ans: qa.ans, sol: `C(${n} + ${r} − 1, ${r} − 1) = C(${n + r - 1}, ${r - 1}) = ${fmt(qa.ans)}`, ok: `C(${n + r - 1}, ${r - 1}) = <b>${fmt(qa.ans)}</b>.`,
        traps: [
          [(x) => x === C(n - 1, r - 1), `That's the answer for xₖ ≥ 1 (positive)! For xₖ ≥ 0 use C(${n + r - 1}, ${r - 1}).`],
          [(x) => x === C(n + r - 1, r), `The bottom entry is r − 1 = ${r - 1}, not r = ${r}.`],
        ] },
      { label: `(b) Number of solutions for xₖ ≥ ${k}:`, ans: qb.ans, sol: `yₖ = xₖ − ${k} ⇒ Σyₖ = ${n} − ${r * k} = ${remB} ⇒ C(${remB + r - 1}, ${r - 1}) = ${fmt(qb.ans)}`, ok: `C(${remB + r - 1}, ${r - 1}) = <b>${fmt(qb.ans)}</b>.`,
        traps: [
          [(x) => x === qa.ans, `You forgot to subtract the lower bound! Subtract ${k} from each variable: ${n} − ${r * k} = ${remB}.`],
          [(x) => x === C(n - k + r - 1, r - 1), `Subtract ${k} a total of ${r} times, not once: ${n} − ${r}·${k} = ${remB}.`],
        ] },
      { label: `(c) Number of solutions for 0 ≤ xₖ ≤ ${c}:`, ans: qc.ans,
        sol: `Way 1 (yₖ = ${c} − xₖ): Σyₖ = ${r * c} − ${n} = ${slackC} ⇒ C(${slackC + r - 1}, ${r - 1}) = ${fmt(qc.ans)}. Way 2 (IE): ${qc.terms.map((t, i) => `${i ? (t.sign > 0 ? ' + ' : ' − ') : ''}${fmt(t.mag)}`).join('')} = ${fmt(qc.ans)}.`,
        ok: `<b>${fmt(qc.ans)}</b>! (Matches both complement and inclusion–exclusion.)`,
        traps: [
          [(x) => qc.terms.length > 1 && x === qc.terms[0].mag - qc.terms[1].mag, `You only subtracted single-box overflows (k = 1); don't forget to add back two-or-more-box overflows (+ k = 2, …)!`],
          [(x) => x === C(r * c - n - 1, r - 1) && C(r * c - n - 1, r - 1) !== qc.ans, `yₖ = ${c} − xₖ ≥ 0 (can be zero!), so use C(${slackC + r - 1}, ${r - 1}).`],
        ] },
    ], () => {
      $(el, '#done7').innerHTML = `<div class="w-callout"><b>Full score on Midterm Q3!</b> (a) <b>${fmt(qa.ans)}</b> · (b) <b>${fmt(qb.ans)}</b> · (c) <b>${fmt(qc.ans)}</b>.</div>`;
    });
  }

  /* ---------------- 8 · Interactive Lab with Custom Numbers */
  function s8(el) {
    let P = { r: 4, n: 10, lo: 0, hiOn: false, hi: 4, atMost: false };

    el.innerHTML = `${kick('Interactive Lab')}<h2>Build your own equation, solve instantly</h2>
    <p>Adjust the parameters to see the exact formula, the Inclusion–Exclusion expansion (when applicable), and sample solutions.</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Boxes <b>r = <span id="lr">4</span></b><input type="range" id="sr" min="2" max="6" value="4" aria-label="number of boxes"></div>
        <div>Total <b>n = <span id="ln">10</span></b><input type="range" id="sn" min="1" max="20" value="10" aria-label="total sum"></div>
        <div>Lower bound <b>xᵢ ≥ <span id="llo">0</span></b><input type="range" id="slo" min="0" max="4" value="0" aria-label="lower bound"></div>
        <div><label class="w-row" style="gap:6px"><input type="checkbox" id="shiOn"> Upper bound <b>xᵢ ≤ <span id="lhi">4</span></b></label><input type="range" id="shi" min="1" max="10" value="4" disabled aria-label="upper bound"></div>
      </div>
      <div class="w-row" style="margin-top:8px;justify-content:space-between">
        <span class="w-seg" id="eqSeg"><button data-m="eq" class="on">= n (equality)</button><button data-m="le">≤ n (add slack)</button></span>
        <div class="w-row">
          <button class="btn ghost sm" data-pr="fish">Fish (Week 1 p.94)</button>
          <button class="btn ghost sm" data-pr="inv">Investor ≤20</button>
          <button class="btn ghost sm" data-pr="s3c">Midterm Q3c</button>
          <button class="btn ghost sm" data-pr="ie">General IE (4,10,≤4)</button>
        </div>
      </div>
      <div class="sb-eq" id="labEq" style="margin-top:10px"></div>
      <div class="w-row" style="justify-content:center;align-items:baseline;gap:10px;margin:8px 0">
        <span class="w-big" id="labAns">–</span><span class="w-note">integer solutions</span>
      </div>
      <div id="labDetail" class="w-note"></div>
      <div id="labSmp" class="sb-samples"></div>
    </div>`;

    const render = () => {
      $(el, '#lr').textContent = P.r; $(el, '#sr').value = P.r;
      $(el, '#ln').textContent = P.n; $(el, '#sn').value = P.n;
      $(el, '#llo').textContent = P.lo; $(el, '#slo').value = P.lo;
      $(el, '#lhi').textContent = P.hi; $(el, '#shi').value = P.hi;
      $(el, '#shiOn').checked = P.hiOn; $(el, '#shi').disabled = !P.hiOn;
      $(el, '#eqSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.m === 'le') === P.atMost));

      const hi = P.hiOn ? P.hi : null;
      const cond = hi != null ? `${P.lo} ≤ xᵢ ≤ ${hi}` : `xᵢ ≥ ${P.lo}`;
      $(el, '#labEq').innerHTML = `${eqVars(P.r)} ${P.atMost ? '≤' : '='} ${P.n}, &nbsp; ${cond}`;

      const res = solveGeneral(P.r, P.n, P.lo, hi, P.atMost);
      $(el, '#labAns').textContent = fmt(res.ans);

      let det = '';
      if (res.nRem < 0 || (hi != null && hi < P.lo)) {
        det = `No solutions: ${hi != null && hi < P.lo ? 'upper bound is smaller than lower bound' : `minimum sum r·${P.lo} = ${P.r * P.lo} > ${P.n}`}.`;
      } else if (hi == null) {
        const shift = P.lo > 0 ? `With yᵢ = xᵢ − ${P.lo}, new sum n' = ${res.nRem}. ` : '';
        const slk = P.atMost ? `${P.r + 1} variables with slack variable x${sub(P.r + 1)}. ` : '';
        det = `${shift}${slk}Formula: <b>C(${res.nRem + res.vars - 1}, ${res.vars - 1}) = ${fmt(res.ans)}</b>.`;
      } else if (!P.atMost && res.ie) {
        const ie = res.ie;
        const shift = P.lo > 0 ? `First yᵢ = xᵢ − ${P.lo} ⇒ Σyᵢ = ${res.nRem}, 0 ≤ yᵢ ≤ ${res.cap}. ` : '';
        const compNote = ie.canComplement ? `Complement shortcut works: C(${ie.slackSum + P.r - 1}, ${P.r - 1}) = <b>${fmt(ie.compAns)}</b>. ` : `r·c − n' = ${ie.slackSum} &gt; ${res.cap} (complement does not finish in one step → IE needed). `;
        const expr = ie.terms.map((t, i) => `${i ? (t.sign > 0 ? ' + ' : ' − ') : ''}${t.k ? `C(${P.r},${t.k})·` : ''}C(${t.top},${t.bot})`).join('');
        const nums = ie.terms.map((t, i) => `${i ? (t.sign > 0 ? ' + ' : ' − ') : ''}${fmt(t.mag)}`).join('');
        det = `${shift}${compNote}<br>IE: <code>${expr} = ${nums} = <b>${fmt(ie.ans)}</b></code>.`;
      } else {
        det = `Upper-bounded inequality: sum of upper-bounded solutions over totals s = ${P.r * P.lo}…${P.n} = <b>${fmt(res.ans)}</b>.`;
      }
      $(el, '#labDetail').innerHTML = det;

      const smps = sampleSolutions(P.r, P.n, P.lo, hi, P.atMost, 10);
      $(el, '#labSmp').innerHTML = smps.length
        ? `<span class="w-note" style="width:100%">Sample solutions${res.ans > BigInt(smps.length) ? ` (first ${smps.length} / ${fmt(res.ans)})` : ''}:</span>`
          + smps.map((v) => `<code>(${v.join(',')})</code>`).join('')
        : '';
    };

    $(el, '#sr').oninput = () => { P.r = +$(el, '#sr').value; render(); };
    $(el, '#sn').oninput = () => { P.n = +$(el, '#sn').value; render(); };
    $(el, '#slo').oninput = () => { P.lo = +$(el, '#slo').value; render(); };
    $(el, '#shiOn').onchange = () => { P.hiOn = $(el, '#shiOn').checked; render(); };
    $(el, '#shi').oninput = () => { P.hi = +$(el, '#shi').value; render(); };
    $(el, '#eqSeg').querySelectorAll('button').forEach((b) => (b.onclick = () => { P.atMost = b.dataset.m === 'le'; render(); }));
    el.querySelectorAll('[data-pr]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.pr;
      if (k === 'fish') P = { r: 4, n: 10, lo: 0, hiOn: false, hi: 4, atMost: false };
      if (k === 'inv') P = { r: 4, n: 20, lo: 0, hiOn: false, hi: 4, atMost: true };
      if (k === 's3c') P = { r: 5, n: 13, lo: 0, hiOn: true, hi: 3, atMost: false };
      if (k === 'ie') P = { r: 4, n: 10, lo: 0, hiOn: true, hi: 4, atMost: false };
      render();
    }));
    render();
  }

  /* ---------------- 9 · Exam Summary + Trap Quiz */
  function s9(el, sc) {
    el.innerHTML = `${kick('Summary & Trap Quiz')}<h2>4-step exam decision tree</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Identical objects?</b> Identical objects → stars &amp; bars; distinct objects → multiplication rule (r<sup>n</sup>).</li>
      <li><b>Inequality (≤ n)?</b> Add a slack variable x<sub>r+1</sub> ≥ 0 → C(n + r, r).</li>
      <li><b>Lower bounds (xᵢ ≥ aᵢ)?</b> Pre-allocate with yᵢ = xᵢ − aᵢ → new sum n' = n − Σaᵢ, yᵢ ≥ 0 → C(n' + r − 1, r − 1). (Special case xᵢ ≥ 1 ⇒ C(n − 1, r − 1).)</li>
      <li><b>Upper bounds (xᵢ ≤ c)?</b> First check if r·c − n' ≤ c (if so, finish in one step via yᵢ = c − xᵢ!); otherwise expand Inclusion–Exclusion with Aᵢ = { xᵢ ≥ <b>c + 1</b> }.</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Trap quiz</b><span id="score9" class="w-note">0 / ${sc.quiz.length} answered</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/int-solutions">🧮 More practice: Integer solutions drill</a>
      <a class="btn ghost" href="#/t/1.6/kavram">✅ 1.6 concept check</a>
    </div>
    <p class="w-note">Source: END252E Week 1 p.88–97, p.106; Week 2 p.5–14, p.40; Fall 2026 Midterm 1 Q3a–c.</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N
        ? `${ans} / ${N} answered · correct on first try: ${right}`
        : `<b style="color:var(--ink)">${right} / ${N} correct on first try</b>${right === N ? ' · ready 🎯' : ' · review the red ones'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  // ================================================================== mount
  function mount(host, o) {
    ensureStyle();
    o = o || {};
    let sc = scenario(o.seed || 0);
    let cur = Math.max(0, Math.min(STEPS.length - 1, o.step || 0));
    const seen = new Set();
    host.classList.add('walk');
    function go(i, scroll) {
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      seen.add(cur);
      const st = STEPS[cur];
      host.innerHTML = `<div class="w-bar"><div class="w-dots">${STEPS.map((s, j) => `<button class="w-dot ${j === cur ? 'cur' : seen.has(j) ? 'seen' : ''}" data-j="${j}" title="${j + 1}. ${s.t}" aria-label="Step ${j + 1}: ${s.t}"></button>`).join('')}</div><span class="w-cnt">${cur + 1} / ${STEPS.length}</span></div>
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Numbers: lecture notes & Midterm 1 example' : `🎲 Numbers: freshly generated <span class="seed" title="This link reopens the same numbers">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 New numbers</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Back to notes / exam example</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Back</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 This step, new numbers</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Restart with new numbers ↺' : 'Next: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
      host.querySelectorAll('.w-dot').forEach((d) => (d.onclick = () => go(+d.dataset.j, true)));
      host.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        const w = b.dataset.w;
        if (w === 'prev') go(cur - 1, true);
        else if (w === 'next') { if (cur === STEPS.length - 1) { sc = scenario(PT.newSeed()); go(0, true); } else go(cur + 1, true); }
        else if (w === 'renew') { sc = scenario(PT.newSeed()); go(cur, false); }
        else if (w === 'def') { sc = scenario(0); go(cur, false); }
      }));
      RENDER[cur](host.querySelector('.w-stage'), sc);
      if (o.onState) o.onState(cur, sc.seed);
      if (scroll && typeof window.scrollTo === 'function') {
        const y = host.getBoundingClientRect().top + window.scrollY - 70;
        if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      }
    }
    go(cur, false);
  }

  PT.registerWalk({
    topic: '1.6',
    title: 'Walkthrough: Stars & Bars and Integer Solutions',
    steps: STEPS.map((s) => s.t),
    scenario, mount,
    _: { solveLower, solveUpperIE, solveGeneral, sampleSolutions, DEF_POS, DEF_LOW, DEF_SLACK, DEF_Q3 },
  });
})();
