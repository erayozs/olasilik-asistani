/* English translation of ../incl-excl.js — keep logic in sync */
/* Interactive walkthrough — 2.2 Basic Propositions and Inclusion–Exclusion.
   Source: Week 2 p.65–76; Week 3 p.29–30; Fall 2026 Midterm 1 Q1a, Q1d and Q5a–d.
   PT.registerWalk({ topic: '2.2', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = lecture notes (Books Week 2 p.71–72, Fish p.76, Bonferroni Week 3 p.29) & Midterm 1 Q5a–d, Q1a, Q1d verbatim;
   other seeds = fresh clean numbers via PT.rng(seed).
   Pure part tested in Node: tests/walk-incl-excl.test.js. DOM only inside mount(). */
(function () {
  const PT = window.PT;
  const K = PT.comb;
  const C = (n, k) => K.C(n, k);
  const fmt = (x) => K.fmt(x);
  const F = PT.F;

  // ================================================================== pure math helpers
  const r2 = (x) => Math.round(x * 100) / 100;
  const p2 = (x) => Number(x).toFixed(2);
  const pClean = (x) => String(parseFloat(Number(x).toFixed(4)));

  // Order of 8 atomic regions (bitmask: 4=A, 2=B, 1=C):
  // 0: A^c B^c C^c (neither / none)
  // 1: A^c B^c C   (only C)
  // 2: A^c B C^c   (only B)
  // 3: A^c B C     (B∩C∩A^c)
  // 4: A B^c C^c   (only A)
  // 5: A B^c C     (A∩C∩B^c)
  // 6: A B C^c     (A∩B∩C^c)
  // 7: A B C       (A∩B∩C)
  // Store all probabilities as exact integer percentages (0..100) for exact arithmetic!
  function fromAtomsPct(a) {
    // a: length-8 integer array, sum === 100, all >= 0
    const sum = a.reduce((s, v) => s + v, 0);
    if (sum !== 100) throw new Error('atoms sum != 100');
    const pA = a[4] + a[5] + a[6] + a[7];
    const pB = a[2] + a[3] + a[6] + a[7];
    const pC = a[1] + a[3] + a[5] + a[7];
    const pAB = a[6] + a[7];
    const pAC = a[5] + a[7];
    const pBC = a[3] + a[7];
    const pABC = a[7];
    const union = pA + pB + pC - pAB - pAC - pBC + pABC;
    const none = 100 - union;
    const exact2 = pAB + pAC + pBC - 3 * pABC;
    const exact1 = union - exact2 - pABC;
    const atLeast2 = exact2 + pABC;
    const sc = (v) => v / 100;
    return {
      atomsPct: a.slice(),
      atoms: a.map(sc),
      pA: sc(pA), pB: sc(pB), pC: sc(pC),
      pAB: sc(pAB), pAC: sc(pAC), pBC: sc(pBC), pABC: sc(pABC),
      union: sc(union), none: sc(none),
      exact1: sc(exact1), exact2: sc(exact2), atLeast2: sc(atLeast2),
      onlyA: sc(a[4]), onlyB: sc(a[2]), onlyC: sc(a[1]),
      onlyAB: sc(a[6]), onlyAC: sc(a[5]), onlyBC: sc(a[3]),
      pct: { pA, pB, pC, pAB, pAC, pBC, pABC, union, none, exact1, exact2, atLeast2 },
    };
  }

  // 2-set model (integer percentages)
  function from2Pct(pE, pF, pEF) {
    const onlyE = pE - pEF, onlyF = pF - pEF, union = pE + pF - pEF, none = 100 - union;
    const exact1 = onlyE + onlyF;
    const sc = (v) => v / 100;
    return {
      pct: { pE, pF, pEF, onlyE, onlyF, union, none, exact1 },
      pE: sc(pE), pF: sc(pF), pEF: sc(pEF),
      onlyE: sc(onlyE), onlyF: sc(onlyF),
      union: sc(union), none: sc(none), exact1: sc(exact1),
    };
  }

  // Counting version (Midterm Q1a pattern): nA type A, nB type B, nC other; k-person committee, at least 1 A AND at least 1 B
  function solveCommittee(nA, nB, nC, k) {
    const N = nA + nB + nC;
    const total = C(N, k);
    const noA = C(nB + nC, k);
    const noB = C(nA + nC, k);
    const noAB = C(nC, k);
    const bad = noA + noB - noAB;
    const valid = total - bad;
    return { nA, nB, nC, N, k, total, noA, noB, noAB, bad, valid };
  }

  // Midterm 1 Q1d verification: 12 films (5E, 4A, 3Am), 3 days × 4 films, at least 1 E and 1 A on Day 1
  function solveMidterm1d() {
    const day1All = C(12, 4);
    const day1NoE = C(7, 4);
    const day1NoA = C(8, 4);
    const day1NoEA = C(3, 4);
    const day1Valid = day1All - (day1NoE + day1NoA - day1NoEA);
    const rest = C(8, 4) * C(4, 4);
    return { day1All, day1NoE, day1NoA, day1NoEA, day1Valid, rest, total: day1Valid * rest };
  }

  // How many times each 3-set Venn region is counted under selected terms
  // activeTerms: { A, B, C, AB, AC, BC, ABC } -> +1/-1 coefficients
  function venn3Counts(active) {
    const c = Array(8).fill(0);
    for (let m = 0; m < 8; m++) {
      const hasA = (m & 4) !== 0, hasB = (m & 2) !== 0, hasC = (m & 1) !== 0;
      if (active.A && hasA) c[m] += 1;
      if (active.B && hasB) c[m] += 1;
      if (active.C && hasC) c[m] += 1;
      if (active.AB && hasA && hasB) c[m] -= 1;
      if (active.AC && hasA && hasC) c[m] -= 1;
      if (active.BC && hasB && hasC) c[m] -= 1;
      if (active.ABC && hasA && hasB && hasC) c[m] += 1;
    }
    return c;
  }

  // 2-set Venn counters (0: none, 1: only F, 2: only E, 3: E∩F)
  function venn2Counts(active) {
    const c = [0, 0, 0, 0];
    if (active.E) { c[2] += 1; c[3] += 1; }
    if (active.F) { c[1] += 1; c[3] += 1; }
    if (active.EF) { c[3] -= 1; }
    return c;
  }

  function mcq(rng, q, opts, ans, ex, why, extra) {
    const idx = rng ? rng.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ================================================================== scenario generation
  // seed 0:
  //   - 2-set: Books Week 2 p.71–72: P(B1)=0.50, P(B2)=0.40, P(B1B2)=0.30 -> union=0.60, none=0.40, exact1=0.30
  //   - 3-set: Midterm 1 Q5: P(A)=0.5, P(B)=0.4, P(C)=0.3, P(AB)=0.2, P(AC)=0.1, P(BC)=0.15, P(ABC)=0.05
  //       atoms [none, C, B, BC, A, AC, AB, ABC] = [20, 10, 10, 10, 25, 5, 15, 5]
  //   - Counting: Midterm 1 Q1a: 3 critics, 2 directors, 2 actors; 3-person committee -> 35 - (4 + 10 - 0) = 21
  //   - Bonferroni: Week 3 p.29: P(E)=0.90, P(F)=0.80 -> P(EF) >= 0.70
  const DEF_2 = from2Pct(50, 40, 30);
  const DEF_3 = fromAtomsPct([20, 10, 10, 10, 25, 5, 15, 5]);
  const DEF_COMM = Object.assign(solveCommittee(3, 2, 2, 3), {
    groupName: 'jury', roleA: 'film critic', roleB: 'director', roleC: 'actor',
    note: 'Fall 2026 Midterm 1 · Question 1a',
  });
  const DEF_BONF = { pE: 0.9, pF: 0.8, lb: 0.7 };

  const COMM_THEMES = [
    { groupName: 'committee', roleA: 'engineer', roleB: 'designer', roleC: 'analyst' },
    { groupName: 'jury', roleA: 'critic', roleB: 'director', roleC: 'actor' },
    { groupName: 'team', roleA: 'developer', roleB: 'data scientist', roleC: 'QA engineer' },
    { groupName: 'board', roleA: 'professor', roleB: 'associate professor', roleC: 'research assistant' },
  ];

  function gen2(rng) {
    // Clean multiples of 5%; all four regions > 0
    for (let tries = 0; tries < 400; tries++) {
      const onlyE = rng.int(2, 7) * 5;
      const onlyF = rng.int(2, 7) * 5;
      const both = rng.int(1, 6) * 5;
      const none = 100 - onlyE - onlyF - both;
      if (none < 10 || none > 45) continue;
      if (onlyE === onlyF) continue;
      return from2Pct(onlyE + both, onlyF + both, both);
    }
    return DEF_2;
  }

  function gen3(rng) {
    // All 8 regions are multiples of 5% and >= 5% (5%..30%), summing to 100% -> 20 slices of 5%!
    for (let tries = 0; tries < 500; tries++) {
      // Give 1 slice to each of 8 regions, distribute remaining 12 slices
      const u = [1, 1, 1, 1, 1, 1, 1, 1];
      for (let i = 0; i < 12; i++) u[rng.int(0, 7)]++;
      const a = u.map((x) => x * 5);
      // Keep center (ABC) small (5 or 10), none in 10..30
      if (a[7] > 10 || a[0] < 10 || a[0] > 30) continue;
      if (a[3] === a[5] && a[5] === a[6]) continue; // pairwise leaves shouldn't all be equal
      const m = fromAtomsPct(a);
      if (m.pct.pA < 30 || m.pct.pB < 25 || m.pct.pC < 25) continue;
      if (m.pct.pA > 70 || m.pct.pB > 70 || m.pct.pC > 70) continue;
      // Keep exact1 distinct from exact2 and none so trap options don't collide
      if (m.pct.exact1 === m.pct.exact2 || m.pct.exact1 === m.pct.none) continue;
      return m;
    }
    return DEF_3;
  }

  function genComm(rng) {
    const th = rng.pick(COMM_THEMES);
    for (let tries = 0; tries < 400; tries++) {
      const k = rng.pick([3, 4]);
      const nA = rng.int(2, 4);
      const nB = rng.int(2, 4);
      const nC = rng.int(k - 1, k + 1); // sometimes noAB = 0 (nC < k), sometimes noAB > 0 (nC >= k)!
      const N = nA + nB + nC;
      if (N < 7 || N > 11) continue;
      const sol = solveCommittee(nA, nB, nC, k);
      if (sol.valid < 10n || sol.total > 400n) continue;
      return Object.assign(sol, th, { note: 'Freshly generated' });
    }
    return DEF_COMM;
  }

  function genBonf(rng) {
    const pE = rng.int(65, 92) / 100;
    const pF = rng.int(60, 90) / 100;
    const lb = r2(pE + pF - 1);
    if (lb <= 0.1 || lb >= 0.85 || pE === pF) return { pE: 0.85, pF: 0.75, lb: 0.6 };
    return { pE: r2(pE), pF: r2(pF), lb };
  }

  function genQuiz(rng, def, m3, comm, bonf) {
    // 5 trap questions
    const s2 = m3.pct.pAB + m3.pct.pAC + m3.pct.pBC;
    const p3 = m3.pct.pABC;
    const ex2 = m3.pct.exact2; // s2 - 3*p3
    const trap1 = s2 - p3;     // - P(ABC) (most common mistake!)
    const trap2 = s2 - 2 * p3; // - 2P(ABC)
    const trap3 = s2;          // not subtracting at all
    const fmtP = (pctInt) => p2(pctInt / 100);

    // Q2: P(A∪B∪C) and "none"
    const s1 = m3.pct.pA + m3.pct.pB + m3.pct.pC;
    const u3 = m3.pct.union;
    const no3 = m3.pct.none;
    const uNo3 = u3 - p3; // forgetting +P(ABC)

    // Q3: Only A (A∩B^c∩C^c)
    const onlyA = m3.atomsPct[4];
    const noAddABC = m3.pct.pA - m3.pct.pAB - m3.pct.pAC; // forgetting +P(ABC)
    const onlySubAB = m3.pct.pA - m3.pct.pAB;
    const addDouble = onlyA + p3;

    // Q4: De Morgan counting complement
    // Q5: Bonferroni
    const lb = bonf.lb;
    const minEF = Math.min(bonf.pE, bonf.pF);
    const prod = r2(bonf.pE * bonf.pF);
    const diff = r2(Math.abs(bonf.pE - bonf.pF));

    return [
      mcq(
        rng,
        `<b>Trap 1 · Coefficient in “exactly two events”:</b> Given P(AB) + P(AC) + P(BC) = ${fmtP(s2)} and P(ABC) = ${fmtP(p3)}, what is the probability that <b>exactly two</b> of the events occur?`,
        [
          `${fmtP(ex2)} (= ${fmtP(s2)} − 3 · ${fmtP(p3)})`,
          `${fmtP(trap1)} (= ${fmtP(s2)} − ${fmtP(p3)})`,
          `${fmtP(trap2)} (= ${fmtP(s2)} − 2 · ${fmtP(p3)})`,
          `${fmtP(trap3)} (= P(AB) + P(AC) + P(BC))`,
        ],
        0,
        `In P(AB) + P(AC) + P(BC), the center region ABC is counted <b>3 times</b>; in “exactly two” it must be counted <b>0 times</b> ⇒ subtract <b>3 · P(ABC)</b>: ${fmtP(s2)} − ${fmtP(3 * p3)} = <b>${fmtP(ex2)}</b>.`,
        {
          1: `Subtracting it once leaves ABC counted twice (not even matching “at least two”, which uses −2P(ABC)!).`,
          2: `Subtracting it twice leaves ABC counted once — that gives “<b>at least</b> two”, not “<b>exactly</b> two”!`,
          3: `The sum of pairwise intersections includes the center ABC three times.`,
        },
        { optw: 220 }
      ),
      mcq(
        rng,
        `<b>Trap 2 · “At least one” vs. “none”:</b> You found P(A∪B∪C) = ${fmtP(u3)} (with P(A)+P(B)+P(C) = ${fmtP(s1)}). What is the probability that <b>none</b> of A, B, C occur, P(A<sup>c</sup>∩B<sup>c</sup>∩C<sup>c</sup>)?`,
        [
          `1 − P(A∪B∪C) = ${fmtP(no3)}`,
          `P(A∪B∪C) = ${fmtP(u3)}`,
          `P(A∪B∪C) − P(ABC) = ${fmtP(uNo3)}`,
          `1 − P(A) − P(B) − P(C) = ${p2((100 - s1) / 100)}`,
        ],
        0,
        `De Morgan's law: A<sup>c</sup>∩B<sup>c</sup>∩C<sup>c</sup> = (A∪B∪C)<sup>c</sup>. Therefore P(none) = 1 − P(at least one) = 1 − ${fmtP(u3)} = <b>${fmtP(no3)}</b>.`,
        {
          1: `P(A∪B∪C) = ${fmtP(u3)} is the probability that “<b>at least one</b> occurs”; “none” is its complement.`,
          2: `Subtracting P(ABC) gives “at least one, but not all three”, not “none”.`,
          3: `Because the events are not mutually exclusive, P(A) + P(B) + P(C) can even exceed 1! Find the union via inclusion–exclusion first, then subtract from 1.`,
        },
        { optw: 215 }
      ),
      mcq(
        rng,
        `<b>Trap 3 · The “only A” region:</b> Given P(A) = ${fmtP(m3.pct.pA)}, P(AB) = ${fmtP(m3.pct.pAB)}, P(AC) = ${fmtP(m3.pct.pAC)}, P(ABC) = ${fmtP(p3)}, what is the probability that <b>only A</b> occurs, P(A∩B<sup>c</sup>∩C<sup>c</sup>)?`,
        [
          `P(A) − P(AB) − P(AC) + P(ABC) = ${fmtP(onlyA)}`,
          `P(A) − P(AB) − P(AC) = ${p2(noAddABC / 100)}`,
          `P(A) − P(AB) = ${fmtP(onlySubAB)}`,
          `P(A) − P(AB) − P(AC) + 2P(ABC) = ${fmtP(addDouble)}`,
        ],
        0,
        `Because both P(AB) and P(AC) contain ABC, subtracting both removes ABC <b>twice</b>; add it back once: ${fmtP(m3.pct.pA)} − ${fmtP(m3.pct.pAB)} − ${fmtP(m3.pct.pAC)} + ${fmtP(p3)} = <b>${fmtP(onlyA)}</b>.`,
        {
          1: `P(AB) and P(AC) together subtracted ABC twice — you forgot to add +P(ABC) back!`,
          2: `You also need to subtract the overlap with C (AC); this only gives P(A∩B<sup>c</sup>).`,
          3: `Adding 2·P(ABC) puts ABC back into the region with count +1.`,
        },
        { optw: 230 }
      ),
      mcq(
        rng,
        `<b>Trap 4 · Complement of “at least 1 X and at least 1 Y” in counting:</b> Let E₀ = “no ${comm.roleA}s” and D₀ = “no ${comm.roleB}s”. Which expression counts valid subcommittees containing “at least 1 ${comm.roleA} <b>and</b> at least 1 ${comm.roleB}”?`,
        [
          `|S| − |E₀ ∪ D₀| = |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|)`,
          `|S| − |E₀ ∩ D₀|`,
          `|S| − (|E₀| + |D₀| + |E₀ ∩ D₀|)`,
          `|E₀| + |D₀| − |E₀ ∩ D₀|`,
        ],
        0,
        `The complement of “both X and Y present” is “no X <b>OR</b> no Y” (E₀ ∪ D₀). Thus the valid count is |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|) = <b>${fmt(comm.valid)}</b>.`,
        {
          1: `|E₀ ∩ D₀| only excludes the case where “both are missing”; invalid subcommittees missing just one of them remain inside!`,
          2: `In a union, the intersection is <b>subtracted</b>, not added: |E₀| + |D₀| − |E₀ ∩ D₀|.`,
          3: `That is the number of invalid subcommittees (|E₀ ∪ D₀| = ${fmt(comm.bad)}); you forgot to subtract it from |S| = ${fmt(comm.total)}!`,
        },
        { optw: 230 }
      ),
      mcq(
        rng,
        `<b>Trap 5 · Bonferroni lower bound:</b> Given P(E) = ${p2(bonf.pE)} and P(F) = ${p2(bonf.pF)} (with <b>no</b> independence assumption), which lower bound on P(EF) is <b>always</b> guaranteed?`,
        [
          `P(EF) ≥ ${p2(lb)} (= P(E) + P(F) − 1)`,
          `P(EF) = ${p2(prod)} (= P(E) · P(F))`,
          `P(EF) ≥ ${p2(minEF)} (= min(P(E), P(F)))`,
          `P(EF) ≥ ${p2(diff)} (= |P(E) − P(F)|)`,
        ],
        0,
        `By Prop. 4.3, P(EF) = P(E) + P(F) − P(E∪F). Since P(E∪F) ≤ 1, P(EF) ≥ ${p2(bonf.pE)} + ${p2(bonf.pF)} − 1 = <b>${p2(lb)}</b>.`,
        {
          1: `P(EF) = P(E)·P(F) only holds if the events are <b>independent</b>; it is not guaranteed in general!`,
          2: `min(P(E), P(F)) = ${p2(minEF)} is an <b>upper</b> bound on the intersection (not a lower bound!).`,
          3: `The difference of the two probabilities does not give a lower bound; the right formula is P(E) + P(F) − 1.`,
        },
        { optw: 215 }
      ),
    ];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;
    const m2 = def ? DEF_2 : gen2(r);
    const m3 = def ? DEF_3 : gen3(r);
    const comm = def ? DEF_COMM : genComm(r);
    const bonf = def ? DEF_BONF : genBonf(r);
    const quiz = genQuiz(rs, def, m3, comm, bonf);
    return { seed, def, m2, m3, comm, bonf, m1d: solveMidterm1d(), quiz };
  }

  // ================================================================== Exact SVG Venn Geometry
  // Intersection points of two circles of equal radius R
  function circleIntersections(c1, c2, R) {
    const dx = c2.x - c1.x, dy = c2.y - c1.y;
    const d = Math.hypot(dx, dy);
    const mx = (c1.x + c2.x) / 2, my = (c1.y + c2.y) / 2;
    const h = Math.sqrt(Math.max(0, R * R - (d * d) / 4));
    const nx = -dy / d, ny = dx / d;
    return [
      { x: mx + h * nx, y: my + h * ny },
      { x: mx - h * nx, y: my - h * ny },
    ];
  }

  // Arc P1 -> P2 on circle centered at C with radius R (largeArc: 0 short, 1 long)
  function svgArc(C, R, P1, P2, largeArc) {
    const a1 = Math.atan2(P1.y - C.y, P1.x - C.x);
    const a2 = Math.atan2(P2.y - C.y, P2.x - C.x);
    const cw = ((a2 - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const shortSweep = cw <= Math.PI ? 1 : 0;
    const sweep = largeArc ? 1 - shortSweep : shortSweep;
    return `A ${R} ${R} 0 ${largeArc} ${sweep} ${P2.x.toFixed(2)} ${P2.y.toFixed(2)}`;
  }

  const pt = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;

  // 2-set Venn: viewBox 0 0 400 220
  function buildVenn2Geom() {
    const E = { x: 152, y: 112 }, F = { x: 248, y: 112 }, R = 74;
    const [pBot, pTop] = circleIntersections(E, F, R);
    return {
      E, F, R,
      paths: {
        // 2: only E (I)
        2: `M ${pt(pTop)} ${svgArc(E, R, pTop, pBot, 1)} ${svgArc(F, R, pBot, pTop, 0)} Z`,
        // 3: E∩F (II)
        3: `M ${pt(pTop)} ${svgArc(E, R, pTop, pBot, 0)} ${svgArc(F, R, pBot, pTop, 0)} Z`,
        // 1: only F (III)
        1: `M ${pt(pTop)} ${svgArc(F, R, pTop, pBot, 1)} ${svgArc(E, R, pBot, pTop, 0)} Z`,
      },
      labels: {
        2: { x: 120, y: 112 },
        3: { x: 200, y: 112 },
        1: { x: 280, y: 112 },
        0: { x: 356, y: 196 },
      },
    };
  }

  // 3-set Venn: viewBox 0 0 420 290
  function buildVenn3Geom() {
    const d = 88, R = 82;
    const A = { x: 210 - d / 2, y: 104 }; // (166, 104)
    const B = { x: 210 + d / 2, y: 104 }; // (254, 104)
    const C0 = { x: 210, y: 104 + (d * Math.sqrt(3)) / 2 }; // (210, 180.21)
    const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    const splitInOut = (pts, third) => (dist(pts[0], third) < dist(pts[1], third) ? { in: pts[0], out: pts[1] } : { in: pts[1], out: pts[0] });
    const ab = splitInOut(circleIntersections(A, B, R), C0);
    const ac = splitInOut(circleIntersections(A, C0, R), B);
    const bc = splitInOut(circleIntersections(B, C0, R), A);

    return {
      A, B, C: C0, R,
      paths: {
        // 4: only A (A∩B^c∩C^c)
        4: `M ${pt(ac.out)} ${svgArc(A, R, ac.out, ab.out, 1)} ${svgArc(B, R, ab.out, bc.in, 0)} ${svgArc(C0, R, bc.in, ac.out, 0)} Z`,
        // 2: only B (A^c∩B∩C^c)
        2: `M ${pt(ab.out)} ${svgArc(B, R, ab.out, bc.out, 1)} ${svgArc(C0, R, bc.out, ac.in, 0)} ${svgArc(A, R, ac.in, ab.out, 0)} Z`,
        // 1: only C (A^c∩B^c∩C)
        1: `M ${pt(bc.out)} ${svgArc(C0, R, bc.out, ac.out, 1)} ${svgArc(A, R, ac.out, ab.in, 0)} ${svgArc(B, R, ab.in, bc.out, 0)} Z`,
        // 6: only AB (A∩B∩C^c)
        6: `M ${pt(ab.out)} ${svgArc(A, R, ab.out, ac.in, 0)} ${svgArc(C0, R, ac.in, bc.in, 0)} ${svgArc(B, R, bc.in, ab.out, 0)} Z`,
        // 5: only AC (A∩B^c∩C)
        5: `M ${pt(ac.out)} ${svgArc(C0, R, ac.out, bc.in, 0)} ${svgArc(B, R, bc.in, ab.in, 0)} ${svgArc(A, R, ab.in, ac.out, 0)} Z`,
        // 3: only BC (A^c∩B∩C)
        3: `M ${pt(bc.out)} ${svgArc(B, R, bc.out, ab.in, 0)} ${svgArc(A, R, ab.in, ac.in, 0)} ${svgArc(C0, R, ac.in, bc.out, 0)} Z`,
        // 7: ABC (A∩B∩C)
        7: `M ${pt(ab.in)} ${svgArc(A, R, ab.in, ac.in, 0)} ${svgArc(C0, R, ac.in, bc.in, 0)} ${svgArc(B, R, bc.in, ab.in, 0)} Z`,
      },
      labels: {
        4: { x: 132, y: 84 },
        2: { x: 288, y: 84 },
        1: { x: 210, y: 222 },
        6: { x: 210, y: 76 },
        5: { x: 162, y: 154 },
        3: { x: 258, y: 154 },
        7: { x: 210, y: 130 },
        0: { x: 368, y: 264 },
      },
    };
  }

  const V2 = buildVenn2Geom();
  const V3 = buildVenn3Geom();

  const REG3_META = [
    { m: 0, code: 'Aᶜ∩Bᶜ∩Cᶜ', name: 'None (outer region)' },
    { m: 1, code: 'Aᶜ∩Bᶜ∩C', name: 'Only C' },
    { m: 2, code: 'Aᶜ∩B∩Cᶜ', name: 'Only B' },
    { m: 3, code: 'Aᶜ∩B∩C', name: 'Only B and C (B∩C∩Aᶜ)' },
    { m: 4, code: 'A∩Bᶜ∩Cᶜ', name: 'Only A' },
    { m: 5, code: 'A∩Bᶜ∩C', name: 'Only A and C (A∩C∩Bᶜ)' },
    { m: 6, code: 'A∩B∩Cᶜ', name: 'Only A and B (A∩B∩Cᶜ)' },
    { m: 7, code: 'A∩B∩C', name: 'All three (A∩B∩C)' },
  ];

  // ================================================================== CSS (.ie- prefixed)
  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('pt-walk-ie-css')) return;
    const st = document.createElement('style');
    st.id = 'pt-walk-ie-css';
    st.textContent = `
      .ie-svg { width:100%; max-width:440px; height:auto; display:block; margin:0 auto; user-select:none; }
      .ie-reg { cursor:pointer; transition:fill .18s, opacity .18s, stroke-width .15s; stroke:var(--line); stroke-width:1; }
      .ie-reg:hover { filter:brightness(.95); stroke:var(--ink); stroke-width:2; }
      .ie-reg.sel { stroke:var(--ink); stroke-width:2.5; }
      .ie-circ { fill:none; stroke:var(--ink); stroke-opacity:.55; stroke-width:2; pointer-events:none; }
      .ie-setlbl { font:700 15px var(--font); fill:var(--ink); pointer-events:none; }
      .ie-badge { font:700 13px var(--mono); fill:var(--ink); pointer-events:none; }
      .ie-sub { font:600 10px var(--font); fill:var(--muted); pointer-events:none; }
      .ie-frame { fill:var(--bg); stroke:var(--line); stroke-width:1.6; cursor:pointer; }
      .ie-frame.sel { stroke:var(--ink); stroke-width:2.5; }
      .ie-terms { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin:8px 0; }
      .ie-term { border:1px solid var(--line); background:var(--card); color:var(--ink); border-radius:8px; padding:5px 9px; font:600 13px var(--mono); cursor:pointer; }
      .ie-term.on.pos { background:var(--good-soft); border-color:var(--good); color:var(--good); }
      .ie-term.on.neg { background:var(--bad-soft); border-color:var(--bad); color:var(--bad); }
      .ie-legend { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; font-size:12px; color:var(--muted); margin-top:6px; }
      .ie-sw { display:inline-block; width:12px; height:12px; border-radius:3px; vertical-align:-2px; margin-right:4px; border:1px solid var(--line); }
      .ie-eq { font:650 14.5px var(--mono); text-align:center; padding:8px 10px; border-radius:8px; background:var(--code); margin:8px 0; overflow-x:auto; }
      .ie-roster { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin:8px 0; }
      .ie-person { padding:4px 9px; border-radius:999px; font-size:12.5px; font-weight:600; border:1px solid var(--line); }
      .ie-person.a { background:var(--acc-soft); color:var(--c-conf); border-color:var(--c-conf); }
      .ie-person.b { background:var(--good-soft); color:var(--c-var); border-color:var(--c-var); }
      .ie-person.c { background:var(--code); color:var(--muted); }
      .ie-grid4 { display:grid; grid-template-columns:repeat(auto-fit, minmax(145px, 1fr)); gap:8px; }
      .ie-mini { border:1px solid var(--line); border-radius:9px; padding:7px 9px; background:var(--bg); font-size:13px; }
      .ie-mini b { font-family:var(--mono); }
    `;
    document.head.appendChild(st);
  }

  // Count -> color mapping (light/dark theme friendly)
  function countFill(cnt, isOuter) {
    if (isOuter) return cnt === 0 ? 'var(--bg)' : 'var(--acc-soft)';
    if (cnt === 0) return 'var(--card)';
    if (cnt === 1) return 'var(--good-soft)';
    if (cnt === 2) return 'var(--warn-soft)';
    if (cnt >= 3) return 'var(--bad-soft)';
    return 'var(--bad-soft)';
  }
  function countTextColor(cnt) {
    if (cnt === 1) return 'var(--good)';
    if (cnt === 2) return 'var(--warn)';
    if (cnt >= 3 || cnt < 0) return 'var(--bad)';
    return 'var(--muted)';
  }

  // ================================================================== DOM helpers
  const STEPS = [
    { t: '2 Sets (Prop 4.3)', sc: true },
    { t: '3-Set Counter' },
    { t: 'Fill 8 Regions', sc: true },
    { t: 'Midterm 1 Q5', sc: true },
    { t: 'Counting (Midterm Q1a)', sc: true },
    { t: 'General · Union · Bonf.', sc: true },
    { t: 'Venn Lab' },
    { t: 'Summary & traps', sc: true },
  ];
  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const chips = (arr) => `<div>${arr.map((c) => `<span class="w-chip">${c}</span>`).join('')}</div>`;

  // Decimal / fraction / percentage numeric question (via PT.checkNum)
  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    const isInt = sp.int;
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="${isInt ? 'numeric' : 'decimal'}" autocomplete="off" spellcheck="false" placeholder="?" aria-label="answer">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Check</button><button class="btn ghost sm">Show</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ansF = F(sp.ans);
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const r = PT.checkNum(inp.value, ansF, sp.tol);
      if (!r.parsed) { fb.className = 'w-fb bad'; fb.innerHTML = isInt ? 'Enter an integer.' : 'Enter a number (e.g., 0.45 or 9/20).'; return; }
      if (r.ok) { ok('✓ ' + (sp.ok || 'Correct!')); return; }
      const uVal = PT.Frac.parse(inp.value);
      const tr = (sp.traps || []).find((t) => t[0](uVal));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Not quite yet, try again.');
    };
    bs[0].onclick = check;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    bs[1].onclick = () => { inp.value = sp.show; ok('→ ' + sp.sol); };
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
  const eqF = (a, b) => a && a.eq(F(b));

  // ================================================================== STEPS

  /* ---------------- 1 · 2-Set Venn Counter (Prop 4.3 + Books Week 2 p.71–72) */
  function s1(el, sc) {
    const M = sc.m2;
    let stage = 0; // 0: empty, 1: +E, 2: +E+F, 3: +E+F-EF
    let selReg = 3; // selected region (default II = E∩F)
    let timer = null;

    const STAGES2 = [
      { name: 'Start', active: { E: false, F: false, EF: false }, note: 'No terms added yet. Every region is counted 0 times.' },
      { name: '+ P(E)', active: { E: true, F: false, EF: false }, note: 'Regions I (EFᶜ) and II (EF) are counted <b>1 time</b>.' },
      { name: '+ P(F)', active: { E: true, F: true, EF: false }, note: 'Watch out! The overlap region <b>II (E∩F) is now counted 2 times</b> (yellow warning!).' },
      { name: '− P(EF)', active: { E: true, F: true, EF: true }, note: 'Subtracting II once makes regions I, II, and III all counted <b>exactly 1 time</b> ✓' },
    ];
    const REG2_NAME = { 0: 'Outer region (Eᶜ∩Fᶜ = neither)', 1: 'III = Eᶜ∩F (only F)', 2: 'I = E∩Fᶜ (only E)', 3: 'II = E∩F (both)' };

    el.innerHTML = `${kick('Intuition · 2 Sets (Proposition 4.3, Week 2 p.68–72)')}<h2>Why isn't P(E) + P(F) enough?</h2>
    <p>When E and F are not mutually exclusive, P(E) + P(F) counts the intersection <b>II = E∩F</b> <b>twice</b>. Step through the animation or click any region in the Venn diagram:</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="st2seg">
          ${STAGES2.map((s, i) => `<button data-s="${i}" class="${i === 0 ? 'on' : ''}">${i}. ${s.name}</button>`).join('')}
        </span>
        <button class="btn primary sm" id="play2">▶ Play</button>
      </div>
      <svg class="ie-svg" id="svg2" viewBox="0 0 400 220" role="img" aria-label="2-set Venn diagram"></svg>
      <p id="note2" style="margin:8px 0 4px"></p>
      <div class="ie-eq" id="ins2"></div>
    </div>
    <h3>${sc.def ? 'Worked example: Books (Week 2 p.71–72)' : 'Quick practice (fresh numbers)'}</h3>
    <p>${sc.def
      ? `J takes two books on vacation: <b>P(B₁) = 0.50</b>, <b>P(B₂) = 0.40</b>, and the probability of liking both is <b>P(B₁B₂) = 0.30</b>.`
      : `For two events, <b>P(E) = ${p2(M.pE)}</b>, <b>P(F) = ${p2(M.pF)}</b>, and <b>P(EF) = ${p2(M.pEF)}</b>.`}</p>
    ${qslots(3)}<div id="done1"></div>`;

    const draw = () => {
      $(el, '#st2seg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.s === stage));
      const act = STAGES2[stage].active;
      const cnt = venn2Counts(act);
      let g = `<rect class="ie-frame${selReg === 0 ? ' sel' : ''}" data-r="0" x="10" y="10" width="380" height="200" rx="10"/>`;
      g += `<text x="22" y="28" class="ie-sub" style="font-size:12px">S (sample space)</text>`;
      [2, 3, 1].forEach((r) => {
        g += `<path class="ie-reg${selReg === r ? ' sel' : ''}" data-r="${r}" d="${V2.paths[r]}" fill="${countFill(cnt[r], false)}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V2.E.x}" cy="${V2.E.y}" r="${V2.R}"/><circle class="ie-circ" cx="${V2.F.x}" cy="${V2.F.y}" r="${V2.R}"/>`;
      g += `<text class="ie-setlbl" x="98" y="42">E</text><text class="ie-setlbl" x="292" y="42">F</text>`;
      [0, 1, 2, 3].forEach((r) => {
        const L = V2.labels[r];
        const roman = r === 2 ? 'I' : r === 3 ? 'II' : r === 1 ? 'III' : 'out';
        g += `<text class="ie-sub" x="${L.x}" y="${L.y - 11}" text-anchor="middle">${roman}</text>`;
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 7}" text-anchor="middle" style="fill:${countTextColor(cnt[r])}">×${cnt[r]}</text>`;
      });
      $(el, '#svg2').innerHTML = g;
      $(el, '#note2').innerHTML = STAGES2[stage].note;

      // Count breakdown for selected region
      const parts = [];
      if (act.E && (selReg === 2 || selReg === 3)) parts.push('+1 (E)');
      if (act.F && (selReg === 1 || selReg === 3)) parts.push('+1 (F)');
      if (act.EF && selReg === 3) parts.push('−1 (EF)');
      $(el, '#ins2').innerHTML = `Selected: <b>${REG2_NAME[selReg]}</b> ⇒ ${parts.length ? parts.join(' ') : '0'} = <b style="color:${countTextColor(cnt[selReg])}">×${cnt[selReg]}</b>`;

      $(el, '#svg2').querySelectorAll('[data-r]').forEach((node) => {
        node.onclick = () => { selReg = +node.dataset.r; draw(); };
      });
    };

    $(el, '#st2seg').querySelectorAll('button').forEach((b) => (b.onclick = () => { if (timer) clearInterval(timer); stage = +b.dataset.s; draw(); }));
    $(el, '#play2').onclick = () => {
      if (timer) clearInterval(timer);
      stage = 0; draw();
      timer = setInterval(() => { stage++; draw(); if (stage >= 3) { clearInterval(timer); timer = null; } }, 950);
    };
    draw();

    const lblU = sc.def ? '① Probability of liking at least one book P(B₁ ∪ B₂) =' : '① P(E ∪ F) =';
    const lblN = sc.def ? '② Probability of liking neither book P(B₁ᶜB₂ᶜ) =' : '② Neither P(EᶜFᶜ) =';
    const lbl1 = sc.def ? '③ Probability of liking exactly one book =' : '③ Exactly one occurs =';
    chain(el, [
      { label: lblU, ans: p2(M.union), show: p2(M.union), sol: `${p2(M.pE)} + ${p2(M.pF)} − ${p2(M.pEF)} = ${p2(M.union)}`, ok: `${p2(M.pE)} + ${p2(M.pF)} − ${p2(M.pEF)} = <b>${p2(M.union)}</b>.`,
        traps: [[(u) => eqF(u, r2(M.pE + M.pF)), `You counted the intersection P = ${p2(M.pEF)} twice! Don't forget to subtract it.`]] },
      { label: lblN, ans: p2(M.none), show: p2(M.none), sol: `1 − ${p2(M.union)} = ${p2(M.none)}`, ok: `De Morgan: 1 − ${p2(M.union)} = <b>${p2(M.none)}</b>.`,
        traps: [[(u) => eqF(u, r2(1 - M.pE - M.pF)), `1 − P(E) − P(F) is a false shortcut; find the union first and subtract from 1: 1 − ${p2(M.union)}.`]] },
      { label: lbl1, ans: p2(M.exact1), show: p2(M.exact1), sol: `${p2(M.union)} − ${p2(M.pEF)} = ${p2(M.exact1)} (= ${p2(M.onlyE)} + ${p2(M.onlyF)})`, ok: `I + III = ${p2(M.onlyE)} + ${p2(M.onlyF)} = <b>${p2(M.exact1)}</b> (= P(E)+P(F)−2P(EF)).`,
        traps: [[(u) => eqF(u, M.union), `That is “at least one” (I + II + III). For “exactly one”, subtract the overlap II (${p2(M.pEF)}).`]] },
    ], () => {
      $(el, '#done1').innerHTML = `<div class="w-callout"><b>Two sets done!</b> Now for the exam star: the “+ singles, − pairs, + triple” animation for 3 sets.</div>`;
    });
  }

  /* ---------------- 2 · 3-Set Venn Counter Animation ("+ singles, − pairs, + triple") */
  function s2(el) {
    let active = { A: false, B: false, C: false, AB: false, AC: false, BC: false, ABC: false };
    let selM = 7; // default center ABC
    let stage = 0; // 0, 1, 2, 3, -1 (custom)
    let timer = null;

    const PRESETS = [
      { name: '0. Empty', act: { A: false, B: false, C: false, AB: false, AC: false, BC: false, ABC: false },
        msg: 'Start: all regions counted 0 times. Goal: make all <b>7 regions inside A∪B∪C equal to ×1</b>.' },
      { name: '1. + Singles', act: { A: true, B: true, C: true, AB: false, AC: false, BC: false, ABC: false },
        msg: '<b>+ P(A) + P(B) + P(C):</b> Only-regions ×1 ✓ · Pairwise leaves <b>×2 (too high!)</b> · Center ABC <b>×3 (way too high!)</b>.' },
      { name: '2. − Pairs', act: { A: true, B: true, C: true, AB: true, AC: true, BC: true, ABC: false },
        msg: '<b>− P(AB) − P(AC) − P(BC):</b> Pairwise leaves 2 − 1 = <b>×1</b> ✓ · BUT center ABC becomes 3 − 3 = <b>×0 (erased!)</b> — watch the red center!' },
      { name: '3. + Triple', act: { A: true, B: true, C: true, AB: true, AC: true, BC: true, ABC: true },
        msg: '<b>+ P(ABC):</b> Center 0 + 1 = <b>×1</b> ✓ — Now all 7 regions are counted <b>exactly 1 time</b>! (Outer region stays ×0.)' },
    ];
    const TERMS = [
      { key: 'A', lbl: '+P(A)', cls: 'pos' },
      { key: 'B', lbl: '+P(B)', cls: 'pos' },
      { key: 'C', lbl: '+P(C)', cls: 'pos' },
      { key: 'AB', lbl: '−P(AB)', cls: 'neg' },
      { key: 'AC', lbl: '−P(AC)', cls: 'neg' },
      { key: 'BC', lbl: '−P(BC)', cls: 'neg' },
      { key: 'ABC', lbl: '+P(ABC)', cls: 'pos' },
    ];

    el.innerHTML = `${kick('3-Set Inclusion–Exclusion · Week 2 p.74–75')}<h2>How does “+ singles, − pairs, + triple” bring every region to 1?</h2>
    <p>Play step by step and especially watch the <b>center region A∩B∩C</b> travel <code>0 → 3 → 0 → 1</code>! You can also toggle terms individually or click any region in the Venn diagram.</p>
    <div class="w-box">
      <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
        <span class="w-seg" id="st3seg">
          ${PRESETS.map((p, i) => `<button data-s="${i}" class="${i === 0 ? 'on' : ''}">${p.name}</button>`).join('')}
        </span>
        <button class="btn primary sm" id="play3">▶ Play animation</button>
      </div>
      <div class="ie-terms" id="terms3"></div>
      <svg class="ie-svg" id="svg3" viewBox="0 0 420 290" role="img" aria-label="3-set Venn counter diagram"></svg>
      <div class="ie-legend">
        <span><span class="ie-sw" style="background:var(--card)"></span>×0 (uncounted)</span>
        <span><span class="ie-sw" style="background:var(--good-soft)"></span>×1 (exact!)</span>
        <span><span class="ie-sw" style="background:var(--warn-soft)"></span>×2 (excess)</span>
        <span><span class="ie-sw" style="background:var(--bad-soft)"></span>×3 or &lt;0</span>
      </div>
      <p id="msg3" style="margin:10px 0 4px"></p>
      <div class="ie-eq" id="ins3"></div>
    </div>
    <div class="w-callout"><b>Why does it always equal 1?</b> A region lying in k of the sets is added <b>C(k,1)</b> times by singles, subtracted <b>C(k,2)</b> times by pairs, added <b>C(k,3)</b> times by triples… By the binomial theorem (Week 2 p.35): C(k,1) − C(k,2) + C(k,3) − … = 1 − (1 − 1)<sup>k</sup> = <b>1</b>!</div>`;

    const draw = () => {
      $(el, '#st3seg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.s === stage));
      $(el, '#terms3').innerHTML = TERMS.map((t) => `<button type="button" class="ie-term ${t.cls}${active[t.key] ? ' on' : ''}" data-k="${t.key}">${t.lbl}</button>`).join('');
      $(el, '#terms3').querySelectorAll('button').forEach((b) => (b.onclick = () => {
        if (timer) clearInterval(timer);
        active[b.dataset.k] = !active[b.dataset.k];
        stage = -1;
        draw();
      }));

      const cnt = venn3Counts(active);
      let g = `<rect class="ie-frame${selM === 0 ? ' sel' : ''}" data-m="0" x="10" y="10" width="400" height="270" rx="12"/>`;
      g += `<text x="22" y="28" class="ie-sub" style="font-size:12px">S</text>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        g += `<path class="ie-reg${selM === m ? ' sel' : ''}" data-m="${m}" d="${V3.paths[m]}" fill="${countFill(cnt[m], false)}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        const col = (m === 7 && stage === 2) ? 'var(--bad)' : countTextColor(cnt[m]);
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${col}">×${cnt[m]}</text>`;
      }
      $(el, '#svg3').innerHTML = g;
      $(el, '#svg3').querySelectorAll('[data-m]').forEach((node) => (node.onclick = () => { selM = +node.dataset.m; draw(); }));

      $(el, '#msg3').innerHTML = stage >= 0 ? PRESETS[stage].msg : '<b>Custom term selection:</b> Toggle any terms on and off to see how the counts change.';

      // Tally for selected region
      const meta = REG3_META[selM];
      const hasA = (selM & 4) !== 0, hasB = (selM & 2) !== 0, hasC = (selM & 1) !== 0;
      const trace = [];
      if (active.A && hasA) trace.push('+1(A)');
      if (active.B && hasB) trace.push('+1(B)');
      if (active.C && hasC) trace.push('+1(C)');
      if (active.AB && hasA && hasB) trace.push('−1(AB)');
      if (active.AC && hasA && hasC) trace.push('−1(AC)');
      if (active.BC && hasB && hasC) trace.push('−1(BC)');
      if (active.ABC && hasA && hasB && hasC) trace.push('+1(ABC)');
      $(el, '#ins3').innerHTML = `<b>${meta.name}</b> (${meta.code}): ${trace.length ? trace.join(' ') : '0'} = <b style="color:${countTextColor(cnt[selM])}">×${cnt[selM]}</b>`;
    };

    $(el, '#st3seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      if (timer) clearInterval(timer);
      stage = +b.dataset.s;
      active = Object.assign({}, PRESETS[stage].act);
      draw();
    }));
    $(el, '#play3').onclick = () => {
      if (timer) clearInterval(timer);
      stage = 0; active = Object.assign({}, PRESETS[0].act); draw();
      timer = setInterval(() => {
        stage++;
        active = Object.assign({}, PRESETS[stage].act);
        draw();
        if (stage >= 3) { clearInterval(timer); timer = null; }
      }, 1250);
    };
    draw();
  }

  /* ---------------- 3 · Filling 8 Venn Regions Inside-Out (Midterm Q5 data!) */
  function s3(el, sc) {
    const M = sc.m3;
    const filled = { 7: true, 6: false, 5: false, 3: false, 4: false, 2: false, 1: false, 0: false };

    el.innerHTML = `${kick(sc.def ? 'Fill 8 Regions · Midterm 1 Q5 data' : 'Fill 8 Regions · Fresh numbers')}<h2>Golden rule: always fill inside-out starting from (ABC)!</h2>
    <p>Exam probabilities are given for overlapping whole sets. Once you fill the 8 disjoint Venn regions <b>from the center outward</b>, every remaining question reduces to simple addition!</p>
    ${chips([`P(A)=${p2(M.pA)}`, `P(B)=${p2(M.pB)}`, `P(C)=${p2(M.pC)}`, `P(AB)=${p2(M.pAB)}`, `P(AC)=${p2(M.pAC)}`, `P(BC)=${p2(M.pBC)}`, `<b>P(ABC)=${p2(M.pABC)}</b>`])}
    <div class="w-box">
      <svg class="ie-svg" id="svgFill" viewBox="0 0 420 290" role="img" aria-label="8-region Venn filling"></svg>
      <p class="w-note" style="text-align:center;margin:6px 0 0">Center <b>P(A∩B∩C) = ${p2(M.pABC)}</b> is already placed. Now fill the remaining 7 regions in order!</p>
    </div>
    ${qslots(7)}<div id="done3"></div>`;

    const drawVenn = () => {
      let g = `<rect class="ie-frame" x="10" y="10" width="400" height="270" rx="12" style="fill:${filled[0] ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      g += `<text x="22" y="28" class="ie-sub" style="font-size:12px">S (total = 1.00)</text>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        const fill = m === 7 ? 'var(--acc-soft)' : filled[m] ? 'var(--good-soft)' : 'var(--card)';
        g += `<path class="ie-reg" style="cursor:default" d="${V3.paths[m]}" fill="${fill}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        const txt = filled[m] ? p2(M.atoms[m]) : '?';
        const col = m === 7 ? 'var(--acc)' : filled[m] ? 'var(--good)' : 'var(--muted)';
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${col}">${txt}</text>`;
      }
      $(el, '#svgFill').innerHTML = g;
    };
    drawVenn();

    const mark = (m) => () => { filled[m] = true; drawVenn(); };
    chain(el, [
      { label: `① Only A and B: P(A∩B∩Cᶜ) = P(AB) − P(ABC) =`, ans: p2(M.onlyAB), show: p2(M.onlyAB),
        sol: `${p2(M.pAB)} − ${p2(M.pABC)} = ${p2(M.onlyAB)}`, ok: `${p2(M.pAB)} − ${p2(M.pABC)} = <b>${p2(M.onlyAB)}</b>.`,
        traps: [[(u) => eqF(u, M.pAB), `P(AB) = ${p2(M.pAB)} also includes the center (ABC)! Subtract P(ABC) = ${p2(M.pABC)}.`]],
        after: mark(6) },
      { label: `② Only A and C: P(A∩C∩Bᶜ) = P(AC) − P(ABC) =`, ans: p2(M.onlyAC), show: p2(M.onlyAC),
        sol: `${p2(M.pAC)} − ${p2(M.pABC)} = ${p2(M.onlyAC)}`, ok: `${p2(M.pAC)} − ${p2(M.pABC)} = <b>${p2(M.onlyAC)}</b>.`,
        traps: [[(u) => eqF(u, M.pAC), `Don't forget to subtract center ABC (${p2(M.pABC)}).`]],
        after: mark(5) },
      { label: `③ Only B and C: P(B∩C∩Aᶜ) = P(BC) − P(ABC) =`, ans: p2(M.onlyBC), show: p2(M.onlyBC),
        sol: `${p2(M.pBC)} − ${p2(M.pABC)} = ${p2(M.onlyBC)}`, ok: `${p2(M.pBC)} − ${p2(M.pABC)} = <b>${p2(M.onlyBC)}</b> (Midterm 1 Q5d!).`,
        traps: [[(u) => eqF(u, M.pBC), `Don't forget to subtract center ABC (${p2(M.pABC)}).`]],
        after: mark(3) },
      { label: `④ Only A: P(A∩Bᶜ∩Cᶜ) = P(A) − (${p2(M.onlyAB)} + ${p2(M.onlyAC)} + ${p2(M.pABC)}) =`, ans: p2(M.onlyA), show: p2(M.onlyA),
        sol: `${p2(M.pA)} − ${p2(M.onlyAB)} − ${p2(M.onlyAC)} − ${p2(M.pABC)} = ${p2(M.onlyA)}`, ok: `Only A = <b>${p2(M.onlyA)}</b> (= P(A) − P(AB) − P(AC) + P(ABC)).`,
        traps: [[(u) => eqF(u, r2(M.pA - M.pAB - M.pAC)), `Writing P(A) − P(AB) − P(AC) subtracted ABC twice! Add back +P(ABC) = +${p2(M.pABC)}.`]],
        after: mark(4) },
      { label: `⑤ Only B: P(Aᶜ∩B∩Cᶜ) =`, ans: p2(M.onlyB), show: p2(M.onlyB),
        sol: `${p2(M.pB)} − ${p2(M.onlyAB)} − ${p2(M.onlyBC)} − ${p2(M.pABC)} = ${p2(M.onlyB)}`, ok: `Only B = <b>${p2(M.onlyB)}</b>.`,
        traps: [[(u) => eqF(u, r2(M.pB - M.pAB - M.pBC)), `You subtracted ABC twice; add back +${p2(M.pABC)}.`]],
        after: mark(2) },
      { label: `⑥ Only C: P(Aᶜ∩Bᶜ∩C) =`, ans: p2(M.onlyC), show: p2(M.onlyC),
        sol: `${p2(M.pC)} − ${p2(M.onlyAC)} − ${p2(M.onlyBC)} − ${p2(M.pABC)} = ${p2(M.onlyC)}`, ok: `Only C = <b>${p2(M.onlyC)}</b>.`,
        traps: [[(u) => eqF(u, r2(M.pC - M.pAC - M.pBC)), `You subtracted ABC twice; add back +${p2(M.pABC)}.`]],
        after: mark(1) },
      { label: `⑦ Outer region (none): P(Aᶜ∩Bᶜ∩Cᶜ) = 1 − (sum of 7 inner regions) =`, ans: p2(M.none), show: p2(M.none),
        sol: `1 − ${p2(M.union)} = ${p2(M.none)}`, ok: `1 − ${p2(M.union)} = <b>${p2(M.none)}</b>. All 8 regions sum to exactly 1.00!`,
        traps: [[(u) => eqF(u, M.union), `That's the sum of the 7 inner regions P(A∪B∪C). For the outer region, subtract from 1: 1 − ${p2(M.union)}.`]],
        after: mark(0) },
    ], () => {
      $(el, '#done3').innerHTML = `<div class="w-callout"><b>8/8 regions completed!</b> Inner regions sum = <b>${p2(M.union)}</b>, outer region = <b>${p2(M.none)}</b>, grand total = <b>1.00 ✓</b>.</div>`;
    });
  }

  /* ---------------- 4 · Midterm 1 Question 5 (a, b, c, d + "exactly two" −3P(ABC) proof) */
  function s4(el, sc) {
    const M = sc.m3;
    let hiMode = 'union';
    const MODES = [
      { id: 'union', lbl: '(a) At least one', mask: [1, 2, 3, 4, 5, 6, 7], desc: `P(A∪B∪C) = ${p2(M.pA)} + ${p2(M.pB)} + ${p2(M.pC)} − ${p2(M.pAB)} − ${p2(M.pAC)} − ${p2(M.pBC)} + ${p2(M.pABC)} = <b>${p2(M.union)}</b>` },
      { id: 'none', lbl: '(b) None', mask: [0], desc: `P(Aᶜ∩Bᶜ∩Cᶜ) = 1 − P(A∪B∪C) = 1 − ${p2(M.union)} = <b>${p2(M.none)}</b>` },
      { id: 'ex2', lbl: 'Exactly 2', mask: [3, 5, 6], desc: `P(exact 2) = P(AB) + P(AC) + P(BC) − <b>3</b>·P(ABC) = ${p2(M.pAB + M.pAC + M.pBC)} − ${p2(3 * M.pABC)} = <b>${p2(M.exact2)}</b>` },
      { id: 'ex1', lbl: '(c) Exactly 1', mask: [1, 2, 4], desc: `P(exact 1) = P(A∪B∪C) − P(exact 2) − P(ABC) = ${p2(M.union)} − ${p2(M.exact2)} − ${p2(M.pABC)} = <b>${p2(M.exact1)}</b>` },
      { id: 'bcna', lbl: '(d) B∩C∩Aᶜ', mask: [3], desc: `P(B∩C∩Aᶜ) = P(BC) − P(ABC) = ${p2(M.pBC)} − ${p2(M.pABC)} = <b>${p2(M.onlyBC)}</b> &gt; 0` },
    ];

    el.innerHTML = `${kick(sc.def ? 'Your turn · Midterm 1 Question 5 (verbatim)' : 'Your turn · Midterm 1 Q5 pattern (fresh numbers)')}<h2>Midterm Q5: solve all 4 parts by formula and Venn diagram</h2>
    <div class="w-quote"><i>P(A) = ${p2(M.pA)}, P(B) = ${p2(M.pB)}, P(C) = ${p2(M.pC)}, P(A∩B) = ${p2(M.pAB)}, P(A∩C) = ${p2(M.pAC)}, P(B∩C) = ${p2(M.pBC)}, P(A∩B∩C) = ${p2(M.pABC)}.</i></div>
    <div class="w-box">
      <div class="w-row" style="justify-content:center;margin-bottom:8px">
        <span class="w-seg" id="m4seg">${MODES.map((x) => `<button data-m="${x.id}" class="${x.id === hiMode ? 'on' : ''}">${x.lbl}</button>`).join('')}</span>
      </div>
      <svg class="ie-svg" id="svg4" viewBox="0 0 420 290" role="img" aria-label="Question 5 region highlight"></svg>
      <p class="w-note" id="desc4" style="text-align:center;margin:6px 0 0"></p>
    </div>
    <div class="w-callout"><b>Biggest exam point-loser (Q5c):</b> “Exactly two” = <code>P(AB) + P(AC) + P(BC) − <b>3</b>P(ABC)</code>. Why <b>3</b>? Because AB, AC, and BC each include the center ABC once (3 times total) — whereas “exactly two” must count the center <b>0 times</b>!</div>
    ${qslots(5)}<div id="done4"></div>`;

    const draw = () => {
      const cur = MODES.find((x) => x.id === hiMode);
      const set = new Set(cur.mask);
      let g = `<rect class="ie-frame" x="10" y="10" width="400" height="270" rx="12" style="fill:${set.has(0) ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        g += `<path class="ie-reg" style="cursor:default" d="${V3.paths[m]}" fill="${set.has(m) ? 'var(--good-soft)' : 'var(--card)'}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${set.has(m) ? 'var(--good)' : 'var(--muted)'}">${p2(M.atoms[m])}</text>`;
      }
      $(el, '#svg4').innerHTML = g;
      $(el, '#desc4').innerHTML = `Sum of highlighted regions: ${cur.desc}`;
    };
    $(el, '#m4seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      hiMode = b.dataset.m;
      $(el, '#m4seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    const s2 = r2(M.pAB + M.pAC + M.pBC);
    chain(el, [
      { label: '(a) At least one: P(A ∪ B ∪ C) =', ans: p2(M.union), show: p2(M.union),
        sol: `${p2(M.pA)} + ${p2(M.pB)} + ${p2(M.pC)} − ${p2(M.pAB)} − ${p2(M.pAC)} − ${p2(M.pBC)} + ${p2(M.pABC)} = ${p2(M.union)}`,
        ok: `P(A ∪ B ∪ C) = <b>${p2(M.union)}</b>.`,
        traps: [
          [(u) => eqF(u, r2(M.union - M.pABC)), `You forgot to add + P(ABC) = +${p2(M.pABC)}!`],
          [(u) => eqF(u, r2(M.union - 2 * M.pABC)), `P(ABC) is <b>added</b> (+${p2(M.pABC)}), not subtracted.`],
        ] },
      { label: '(b) None: P(Aᶜ ∩ Bᶜ ∩ Cᶜ) =', ans: p2(M.none), show: p2(M.none),
        sol: `1 − P(A∪B∪C) = 1 − ${p2(M.union)} = ${p2(M.none)}`, ok: `1 − ${p2(M.union)} = <b>${p2(M.none)}</b>.` },
      { label: '(c-1) Intermediate step — Probability of exactly two events =', ans: p2(M.exact2), show: p2(M.exact2),
        sol: `P(AB)+P(AC)+P(BC) − 3P(ABC) = ${p2(s2)} − ${p2(3 * M.pABC)} = ${p2(M.exact2)}`, ok: `<b>${p2(M.exact2)}</b> (center subtracted 3 times!).`,
        traps: [
          [(u) => eqF(u, r2(s2 - M.pABC)), `Subtract <b>3·P(ABC)</b>, not 1·P(ABC)!`],
          [(u) => eqF(u, r2(s2 - 2 * M.pABC)), `Subtracting 2·P(ABC) gives “at least two” (${p2(M.atLeast2)}); for “exactly two”, subtract <b>3·P(ABC)</b>!`],
          [(u) => eqF(u, s2), `P(AB)+P(AC)+P(BC) counts center ABC 3 times; subtract 3·${p2(M.pABC)}.`],
        ] },
      { label: '(c-2) Probability of exactly one event =', ans: p2(M.exact1), show: p2(M.exact1),
        sol: `P(A∪B∪C) − P(exact 2) − P(ABC) = ${p2(M.union)} − ${p2(M.exact2)} − ${p2(M.pABC)} = ${p2(M.exact1)}`, ok: `<b>${p2(M.exact1)}</b> (= ${p2(M.onlyA)} + ${p2(M.onlyB)} + ${p2(M.onlyC)}).`,
        traps: [
          [(u) => eqF(u, r2(M.union - M.exact2)), `Don't forget to also subtract P(ABC) = ${p2(M.pABC)}: P(exact 1) = P(∪) − P(exact 2) − P(exact 3).`],
        ] },
      { label: '(d) B and C occur, but A does not: P(B ∩ C ∩ Aᶜ) =', ans: p2(M.onlyBC), show: p2(M.onlyBC),
        sol: `P(B∩C) − P(A∩B∩C) = ${p2(M.pBC)} − ${p2(M.pABC)} = ${p2(M.onlyBC)} > 0 (claim is true!)`, ok: `<b>${p2(M.onlyBC)}</b> &gt; 0 ⇒ B and C can occur without A!` },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>Full score on Question 5!</b> (a) ${p2(M.union)} · (b) ${p2(M.none)} · (c) exact 2 = ${p2(M.exact2)}, exact 1 = ${p2(M.exact1)} · (d) ${p2(M.onlyBC)}.</div>`;
    });
  }

  /* ---------------- 5 · Counting Version (Midterm 1 Q1a + Q1d summary) */
  function s5(el, sc) {
    const K0 = sc.comm;
    const M1D = sc.m1d;

    el.innerHTML = `${kick(sc.def ? 'Counting version · Midterm 1 Question 1a (verbatim)' : 'Counting version · Midterm 1 Q1a pattern')}<h2>“At least one X and at least one Y” = Complement + Inclusion–Exclusion</h2>
    <p>The probability formula works identically for counting: <b>|(E₀ ∪ D₀)ᶜ| = |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|)</b>.</p>
    <div class="w-quote"><i>A <b>${K0.N}-person</b> ${K0.groupName} consists of <b>${K0.nA}</b> ${K0.roleA}s, <b>${K0.nB}</b> ${K0.roleB}s, and <b>${K0.nC}</b> ${K0.roleC}s. A <b>${K0.k}-person</b> subcommittee is to be chosen. It must contain <b>at least one ${K0.roleA} AND at least one ${K0.roleB}</b>. How many distinct subcommittees can be formed?</i></div>
    <div class="w-box">
      <div class="ie-roster">
        ${Array.from({ length: K0.nA }, (_, i) => `<span class="ie-person a">${K0.roleA} ${i + 1}</span>`).join('')}
        ${Array.from({ length: K0.nB }, (_, i) => `<span class="ie-person b">${K0.roleB} ${i + 1}</span>`).join('')}
        ${Array.from({ length: K0.nC }, (_, i) => `<span class="ie-person c">${K0.roleC} ${i + 1}</span>`).join('')}
      </div>
      <svg class="ie-svg" id="svg5" viewBox="0 0 400 215" role="img" aria-label="2-set Venn diagram for counting"></svg>
      <p class="w-note" style="text-align:center;margin:4px 0 0"><b>E₀</b>: no ${K0.roleA}s (choose from ${K0.nB + K0.nC} people) · <b>D₀</b>: no ${K0.roleB}s (choose from ${K0.nA + K0.nC} people) · <b style="color:var(--good)">Outer region</b>: valid subcommittees!</p>
    </div>
    ${qslots(5)}<div id="done5"></div>
    <details style="margin-top:12px"><summary>How did the same pattern appear in Midterm 1 Q1d? (12 films, 3 days · answer 27,300)</summary>
      <p>12 films (5 European, 4 Asian, 3 American) are assigned to Days 1–2–3 with 4 films per day; constraint: <b>Day 1 has at least 1 European and at least 1 Asian film</b>.
      For Day 1: all choices C(12,4) = ${fmt(M1D.day1All)}; no European C(7,4) = ${fmt(M1D.day1NoE)}; no Asian C(8,4) = ${fmt(M1D.day1NoA)}; neither C(3,4) = ${fmt(M1D.day1NoEA)}.
      Valid Day 1: ${fmt(M1D.day1All)} − (${fmt(M1D.day1NoE)} + ${fmt(M1D.day1NoA)} − 0) = <b>${fmt(M1D.day1Valid)}</b>. The remaining 8 films go to Days 2 and 3 in C(8,4)·C(4,4) = ${fmt(M1D.rest)} ways ⇒ ${fmt(M1D.day1Valid)} × ${fmt(M1D.rest)} = <b>${fmt(M1D.total)}</b>!</p>
    </details>`;

    const rev = { tot: false, noA: false, noB: false, noAB: false, val: false };
    const drawV5 = () => {
      let g = `<rect class="ie-frame" x="10" y="10" width="380" height="195" rx="10" style="fill:${rev.val ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      g += `<text x="20" y="28" class="ie-sub" style="font-size:11.5px">|S| = ${rev.tot ? fmt(K0.total) : '?'}</text>`;
      g += `<path class="ie-reg" style="cursor:default" d="${V2.paths[2]}" fill="${rev.noA ? 'var(--bad-soft)' : 'var(--card)'}"/>`;
      g += `<path class="ie-reg" style="cursor:default" d="${V2.paths[3]}" fill="${rev.noAB ? 'var(--warn-soft)' : 'var(--card)'}"/>`;
      g += `<path class="ie-reg" style="cursor:default" d="${V2.paths[1]}" fill="${rev.noB ? 'var(--bad-soft)' : 'var(--card)'}"/>`;
      g += `<circle class="ie-circ" cx="${V2.E.x}" cy="${V2.E.y}" r="${V2.R}"/><circle class="ie-circ" cx="${V2.F.x}" cy="${V2.F.y}" r="${V2.R}"/>`;
      g += `<text class="ie-setlbl" x="96" y="42">E₀</text><text class="ie-setlbl" x="292" y="42">D₀</text>`;
      const onlyNoA = K0.noA - K0.noAB, onlyNoB = K0.noB - K0.noAB;
      g += `<text class="ie-badge" x="${V2.labels[2].x}" y="${V2.labels[2].y + 4}" text-anchor="middle">${rev.noA && rev.noAB ? fmt(onlyNoA) : rev.noA ? fmt(K0.noA) : '?'}</text>`;
      g += `<text class="ie-badge" x="${V2.labels[3].x}" y="${V2.labels[3].y + 4}" text-anchor="middle">${rev.noAB ? fmt(K0.noAB) : '?'}</text>`;
      g += `<text class="ie-badge" x="${V2.labels[1].x}" y="${V2.labels[1].y + 4}" text-anchor="middle">${rev.noB && rev.noAB ? fmt(onlyNoB) : rev.noB ? fmt(K0.noB) : '?'}</text>`;
      g += `<text class="ie-badge" x="348" y="192" text-anchor="middle" style="fill:var(--good)">${rev.val ? fmt(K0.valid) : '?'}</text>`;
      $(el, '#svg5').innerHTML = g;
    };
    drawV5();

    chain(el, [
      { label: `① Unrestricted total subcommittees |S| = C(${K0.N}, ${K0.k}) =`, int: true, ans: K0.total, show: fmt(K0.total),
        sol: `C(${K0.N}, ${K0.k}) = ${fmt(K0.total)}`, ok: `C(${K0.N}, ${K0.k}) = <b>${fmt(K0.total)}</b>.`,
        after: () => { rev.tot = true; drawV5(); } },
      { label: `② Those with no ${K0.roleA}s |E₀| = C(${K0.nB + K0.nC}, ${K0.k}) =`, int: true, ans: K0.noA, show: fmt(K0.noA),
        sol: `C(${K0.nB + K0.nC}, ${K0.k}) = ${fmt(K0.noA)}`, ok: `|E₀| = <b>${fmt(K0.noA)}</b>.`,
        after: () => { rev.noA = true; drawV5(); } },
      { label: `③ Those with no ${K0.roleB}s |D₀| = C(${K0.nA + K0.nC}, ${K0.k}) =`, int: true, ans: K0.noB, show: fmt(K0.noB),
        sol: `C(${K0.nA + K0.nC}, ${K0.k}) = ${fmt(K0.noB)}`, ok: `|D₀| = <b>${fmt(K0.noB)}</b>.`,
        after: () => { rev.noB = true; drawV5(); } },
      { label: `④ Those missing both |E₀ ∩ D₀| = C(${K0.nC}, ${K0.k}) =`, int: true, ans: K0.noAB, show: fmt(K0.noAB),
        sol: `C(${K0.nC}, ${K0.k}) = ${fmt(K0.noAB)}${K0.noAB === 0n ? ` (cannot choose ${K0.k} from ${K0.nC} people!)` : ''}`, ok: `|E₀ ∩ D₀| = <b>${fmt(K0.noAB)}</b>.`,
        after: () => { rev.noAB = true; drawV5(); } },
      { label: `⑤ Valid subcommittees |S| − (|E₀| + |D₀| − |E₀ ∩ D₀|) =`, int: true, ans: K0.valid, show: fmt(K0.valid),
        sol: `${fmt(K0.total)} − (${fmt(K0.noA)} + ${fmt(K0.noB)} − ${fmt(K0.noAB)}) = ${fmt(K0.total)} − ${fmt(K0.bad)} = ${fmt(K0.valid)}`,
        ok: `<b>${fmt(K0.valid)}</b> valid subcommittees!`,
        traps: [
          [(u) => eqF(u, K0.bad), `That is the number of invalid subcommittees (|E₀ ∪ D₀| = ${fmt(K0.bad)}). Subtract it from |S| = ${fmt(K0.total)}!`],
          [(u) => K0.noAB > 0n && eqF(u, K0.total - K0.noA - K0.noB), `|E₀ ∩ D₀| = ${fmt(K0.noAB)} was subtracted twice — add it back via inclusion–exclusion!`],
        ],
        after: () => { rev.val = true; drawV5(); } },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Question 1a complete!</b> ${fmt(K0.total)} − (${fmt(K0.noA)} + ${fmt(K0.noB)} − ${fmt(K0.noAB)}) = <b>${fmt(K0.valid)}</b>.</div>`;
    });
  }

  /* ---------------- 6 · General n Events, Union Bound, and Bonferroni */
  function s6(el, sc) {
    const B = sc.bonf;
    let pE = B.pE, pF = B.pF;

    el.innerHTML = `${kick('Generalization & Bounds · Week 2 p.74–76, Week 3 p.29')}<h2>General n events, Union Bound, and Bonferroni</h2>
    <p>Tap parts of the formula:</p>
    <div class="w-box">
      <div class="w-formula" style="font-size:17px">
        P(E₁ ∪ … ∪ Eₙ) =
        <span class="w-part w-conf" data-p="s1">Σ P(Eᵢ)</span>
        <span class="w-part w-acc" data-p="s2">− Σ P(EᵢEⱼ)</span>
        <span class="w-part w-var" data-p="sr">+ … + (−1)<sup>r+1</sup> Σ<sub>C(n,r)</sub> P(E<sub>i₁</sub>…E<sub>iᵣ</sub>)</span>
      </div>
      <div class="w-cards">
        <div class="w-card" data-p="s1" style="--c:var(--c-conf)"><div class="w-conf">Union Bound (Boole)</div><p class="w-note">The first sum is always an upper bound: <b>P(∪Eᵢ) ≤ Σ P(Eᵢ)</b>. Fish example (Week 2 p.76): P(total &gt; 100) ≤ 10 × 0.01 = 0.10.</p></div>
        <div class="w-card" data-p="s2" style="--c:var(--c-acc)"><div class="w-acc">Pairwise correction</div><p class="w-note">Truncating after two sums gives a lower bound: P(∪Eᵢ) ≥ ΣP(Eᵢ) − ΣP(EᵢEⱼ).</p></div>
        <div class="w-card" data-p="sr" style="--c:var(--c-var)"><div class="w-var">Alternating signs</div><p class="w-note">+ for odd r, − for even r; the r-tuple sum has exactly <b>C(n, r)</b> terms.</p></div>
      </div>
    </div>
    <h3>Bonferroni inequality: P(EF) ≥ P(E) + P(F) − 1 <span class="w-note">(Week 3 p.29)</span></h3>
    <p>The sample space has length <b>1</b>. When you place two bars (E from the left, F from the right) inside <code>[0, 1]</code>, if their combined length exceeds 1 they <b>must overlap</b>! Try the sliders:</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>P(E) = <b class="w-conf" id="v6e">${p2(pE)}</b><input type="range" id="r6e" min="0.10" max="0.95" step="0.05" value="${p2(pE)}" aria-label="P(E)"></div>
        <div>P(F) = <b class="w-var" id="v6f">${p2(pF)}</b><input type="range" id="r6f" min="0.10" max="0.95" step="0.05" value="${p2(pF)}" aria-label="P(F)"></div>
      </div>
      <svg class="w-chart" id="svgBonf" viewBox="0 0 600 115" role="img" aria-label="Bonferroni overlap bar"></svg>
      <p id="resBonf" style="text-align:center;margin:6px 0 0"></p>
    </div>
    <div id="wq1"></div>`;

    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));

    const drawBonf = () => {
      $(el, '#v6e').textContent = p2(pE);
      $(el, '#v6f').textContent = p2(pF);
      const lb = Math.max(0, r2(pE + pF - 1));
      const ub = Math.min(pE, pF);
      const L = 30, W = 540;
      const X = (v) => L + v * W;
      let g = `<rect x="${L}" y="18" width="${W}" height="64" rx="6" fill="var(--bg)" stroke="var(--line)"/>`;
      // E from left: [0, pE]
      g += `<rect x="${X(0)}" y="22" width="${pE * W}" height="24" rx="4" fill="var(--c-conf)" opacity=".35" stroke="var(--c-conf)"/>`;
      g += `<text x="${X(pE / 2)}" y="38" text-anchor="middle" style="fill:var(--ink);font-weight:700">E (${p2(pE)})</text>`;
      // F from right: [1 - pF, 1] -> minimum overlap configuration!
      g += `<rect x="${X(1 - pF)}" y="54" width="${pF * W}" height="24" rx="4" fill="var(--c-var)" opacity=".35" stroke="var(--c-var)"/>`;
      g += `<text x="${X(1 - pF / 2)}" y="70" text-anchor="middle" style="fill:var(--ink);font-weight:700">F (${p2(pF)})</text>`;
      if (lb > 0) {
        g += `<rect x="${X(1 - pF)}" y="18" width="${lb * W}" height="64" fill="var(--c-acc)" opacity=".22" stroke="var(--c-acc)" stroke-dasharray="4 3"/>`;
        g += `<text x="${X(1 - pF + lb / 2)}" y="102" text-anchor="middle" style="fill:var(--c-acc);font-weight:700">Forced overlap ≥ ${p2(lb)}</text>`;
      } else {
        g += `<text x="${L + W / 2}" y="102" text-anchor="middle">P(E) + P(F) ≤ 1 → can be disjoint (lower bound 0)</text>`;
      }
      g += `<text x="${L}" y="12">0</text><text x="${L + W}" y="12" text-anchor="end">1 (sample space S)</text>`;
      $(el, '#svgBonf').innerHTML = g;
      $(el, '#resBonf').innerHTML = `Exact bounds: <b>${p2(lb)} ≤ P(EF) ≤ ${p2(ub)}</b>`;
    };
    $(el, '#r6e').oninput = () => { pE = +$(el, '#r6e').value; drawBonf(); };
    $(el, '#r6f').oninput = () => { pF = +$(el, '#r6f').value; drawBonf(); };
    drawBonf();

    mountQ($(el, '#wq1'), {
      label: `Check ${sc.def ? '(Week 3 p.29)' : ''}: If P(E) = ${p2(B.pE)} and P(F) = ${p2(B.pF)}, what is the minimum possible value of P(EF) by Bonferroni's inequality?`,
      ans: p2(B.lb), show: p2(B.lb),
      sol: `P(EF) ≥ P(E) + P(F) − 1 = ${p2(B.pE)} + ${p2(B.pF)} − 1 = ${p2(B.lb)}`,
      ok: `P(EF) ≥ ${p2(B.pE)} + ${p2(B.pF)} − 1 = <b>${p2(B.lb)}</b>!`,
      traps: [
        [(u) => eqF(u, r2(B.pE * B.pF)), `That assumes independent events (${p2(B.pE)}×${p2(B.pF)}). Independence is not given; use P(E)+P(F)−1.`],
        [(u) => eqF(u, Math.min(B.pE, B.pF)), `That is the <b>upper</b> bound on the intersection; the lower bound is P(E) + P(F) − 1.`],
      ],
    });
  }

  /* ---------------- 7 · 3-Set Venn Lab */
  function s7(el) {
    let w = [20, 10, 10, 10, 25, 5, 15, 5]; // weights (normalized to sum to 1)
    let focus = 'union';
    const EVENTS = [
      { id: 'union', name: 'At least one (A∪B∪C)', mask: [1, 2, 3, 4, 5, 6, 7], form: 'P(A)+P(B)+P(C)−P(AB)−P(AC)−P(BC)+P(ABC)' },
      { id: 'none', name: 'None (AᶜBᶜCᶜ)', mask: [0], form: '1 − P(A∪B∪C)' },
      { id: 'ex1', name: 'Exactly one', mask: [1, 2, 4], form: 'P(A∪B∪C) − P(exact 2) − P(ABC)' },
      { id: 'ex2', name: 'Exactly two', mask: [3, 5, 6], form: 'P(AB) + P(AC) + P(BC) − 3P(ABC)' },
      { id: 'ge2', name: 'At least two', mask: [3, 5, 6, 7], form: 'P(AB) + P(AC) + P(BC) − 2P(ABC)' },
      { id: 'bcna', name: 'B∩C∩Aᶜ', mask: [3], form: 'P(BC) − P(ABC)' },
      { id: 'onlyA', name: 'Only A', mask: [4], form: 'P(A) − P(AB) − P(AC) + P(ABC)' },
    ];

    el.innerHTML = `${kick('Interactive Lab')}<h2>Build your own 3-set model and see events live</h2>
    <p>Assign percentage weights to the 8 disjoint regions below (or pick a preset); all compound probabilities update immediately and your chosen event lights up on the Venn diagram.</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:8px">
        <button class="btn ghost sm" data-pr="s5">Midterm 1 Q5</button>
        <button class="btn ghost sm" data-pr="lang">Language classes (Ex.5)</button>
        <button class="btn ghost sm" data-pr="disj">Mutually exclusive</button>
        <button class="btn ghost sm" data-pr="nest">Nested (C⊂B⊂A)</button>
        <button class="btn ghost sm" data-pr="rand">🎲 Random</button>
      </div>
      <div class="w-row" style="justify-content:center;margin-bottom:8px">
        <span class="w-seg" id="ev7seg">${EVENTS.map((e) => `<button data-e="${e.id}" class="${e.id === focus ? 'on' : ''}">${e.name}</button>`).join('')}</span>
      </div>
      <svg class="ie-svg" id="svg7" viewBox="0 0 420 290" role="img" aria-label="Venn lab"></svg>
      <div class="ie-eq" id="out7"></div>
      <div class="ie-grid4" id="cards7" style="margin:10px 0"></div>
      <details><summary>Adjust the weights of the 8 atomic regions</summary>
        <div class="w-grid2" id="sl7" style="margin-top:8px"></div>
      </details>
    </div>`;

    const buildSliders = () => {
      $(el, '#sl7').innerHTML = REG3_META.map((r) => `
        <div>${r.name}: <b id="vw7_${r.m}">${w[r.m]}</b>
        <input type="range" id="rw7_${r.m}" min="0" max="40" step="1" value="${w[r.m]}" aria-label="${r.name}"></div>`).join('');
      for (let m = 0; m < 8; m++) {
        $(el, `#rw7_${m}`).oninput = (ev) => {
          w[m] = +ev.target.value;
          $(el, `#vw7_${m}`).textContent = w[m];
          draw();
        };
      }
    };

    const draw = () => {
      const tot = w.reduce((a, b) => a + b, 0) || 1;
      const p = w.map((v) => v / tot);
      const ev = EVENTS.find((e) => e.id === focus);
      const set = new Set(ev.mask);
      const evProb = ev.mask.reduce((s, m) => s + p[m], 0);

      let g = `<rect class="ie-frame" x="10" y="10" width="400" height="270" rx="12" style="fill:${set.has(0) ? 'var(--good-soft)' : 'var(--bg)'};cursor:default"/>`;
      [4, 2, 1, 6, 5, 3, 7].forEach((m) => {
        g += `<path class="ie-reg" style="cursor:default" d="${V3.paths[m]}" fill="${set.has(m) ? 'var(--good-soft)' : 'var(--card)'}"/>`;
      });
      g += `<circle class="ie-circ" cx="${V3.A.x}" cy="${V3.A.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.B.x}" cy="${V3.B.y}" r="${V3.R}"/>`;
      g += `<circle class="ie-circ" cx="${V3.C.x}" cy="${V3.C.y}" r="${V3.R}"/>`;
      g += `<text class="ie-setlbl" x="88" y="42">A</text><text class="ie-setlbl" x="322" y="42">B</text><text class="ie-setlbl" x="210" y="274" text-anchor="middle">C</text>`;
      for (let m = 0; m < 8; m++) {
        const L = V3.labels[m];
        g += `<text class="ie-badge" x="${L.x}" y="${L.y + 4}" text-anchor="middle" style="fill:${set.has(m) ? 'var(--good)' : 'var(--muted)'}">${p[m].toFixed(2)}</text>`;
      }
      $(el, '#svg7').innerHTML = g;
      $(el, '#out7').innerHTML = `<b>${ev.name}</b> = ${ev.form} = <b style="color:var(--good)">${evProb.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}</b>`;

      const pA = p[4] + p[5] + p[6] + p[7], pB = p[2] + p[3] + p[6] + p[7], pC = p[1] + p[3] + p[5] + p[7];
      const pAB = p[6] + p[7], pAC = p[5] + p[7], pBC = p[3] + p[7], pABC = p[7];
      $(el, '#cards7').innerHTML = [
        ['P(A)', pA], ['P(B)', pB], ['P(C)', pC], ['P(ABC)', pABC],
        ['P(AB)', pAB], ['P(AC)', pAC], ['P(BC)', pBC], ['P(A∪B∪C)', 1 - p[0]],
      ].map(([k, v]) => `<div class="ie-mini"><span class="w-note">${k}</span><br><b>${v.toFixed(2)}</b></div>`).join('');
    };

    $(el, '#ev7seg').querySelectorAll('button').forEach((b) => (b.onclick = () => {
      focus = b.dataset.e;
      $(el, '#ev7seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    el.querySelectorAll('[data-pr]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.pr;
      if (k === 's5') w = [20, 10, 10, 10, 25, 5, 15, 5];
      // Ex. 5 Language classes (Week 2 p.100): 100 students -> [none=50, G=8, F=10, FG=4, S=14, SG=2, SF=10, SFG=2]
      if (k === 'lang') w = [50, 8, 10, 4, 14, 2, 10, 2];
      if (k === 'disj') w = [25, 20, 25, 0, 30, 0, 0, 0];
      if (k === 'nest') w = [30, 0, 0, 0, 25, 0, 25, 20];
      if (k === 'rand') w = gen3(PT.rng(PT.newSeed())).atomsPct.slice();
      buildSliders(); draw();
    }));
    buildSliders(); draw();
  }

  /* ---------------- 8 · Summary + Trap Quiz */
  function s8(el, sc) {
    el.innerHTML = `${kick('Summary & Trap Quiz')}<h2>5 golden rules for the exam</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>Union = “At least one”:</b> For 3 sets, P(A∪B∪C) = (+ singles) − (pairs) + (triple).</li>
      <li><b>None = Complement:</b> P(Aᶜ∩Bᶜ∩Cᶜ) = 1 − P(A∪B∪C). Never write 1 − P(A) − P(B) − P(C)!</li>
      <li><b>Inside-out Venn:</b> Fill P(ABC) in the center first, subtract P(ABC) from the pairwise leaves, then subtract the inner pieces from the singles.</li>
      <li><b>−3·P(ABC) for exactly 2:</b> P(exact 2) = P(AB) + P(AC) + P(BC) − 3P(ABC); P(exact 1) = P(A∪B∪C) − P(exact 2) − P(ABC).</li>
      <li><b>“At least 1 X and at least 1 Y” in counting:</b> By De Morgan, complement = “no X <b>or</b> no Y” ⇒ |S| − (|E₀| + |D₀| − |E₀∩D₀|).</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Trap quiz</b><span id="score8" class="w-note">0 / ${sc.quiz.length} answered</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/incl-excl">🧮 More practice: Inclusion–exclusion drill</a>
      <a class="btn ghost" href="#/t/2.2/kavram">✅ 2.2 concept check</a>
    </div>
    <p class="w-note">Source: END252E Week 2 p.65–76; Week 3 p.29–30; Fall 2026 Midterm 1 Q1a, Q1d and Q5a–d.</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score8').innerHTML = ans < N
        ? `${ans} / ${N} answered · correct on first try: ${right}`
        : `<b style="color:var(--ink)">${right} / ${N} correct on first try</b>${right === N ? ' · ready 🎯' : ' · review the red ones'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8];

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
    topic: '2.2',
    title: 'Walkthrough: Inclusion–Exclusion & Venn Diagrams',
    steps: STEPS.map((s) => s.t),
    scenario, mount,
    _: { fromAtomsPct, from2Pct, solveCommittee, solveMidterm1d, venn2Counts, venn3Counts, V2, V3, DEF_2, DEF_3, DEF_COMM, DEF_BONF },
  });
})();
