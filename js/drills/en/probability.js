/* English translation of ../probability.js — keep logic in sync */
/* Chapter 1.1 / 2.2 / 2.3 / 2.4 — Event operations, inclusion–exclusion, equally likely sample spaces, classic Ross problems.
   Source (PDF page no.): Week 1 p.16–28 (events), Week 2 p.65–76 + Week 3 p.29–30 (basic propositions / inclusion–exclusion),
   Week 2 p.77–97 + Week 3 p.1–15 (equally likely: urn, committee, 10 couples, birthday, hats), Week 2 p.98–109 + Week 3 p.16–28 (Ross exercises).
   Note: Examples 6–13 in the lecture notes give only the problem statements (solutions are from Ross; solved here by standard methods and verified by enumeration).

   Drills (id/topic match ns.js):
   - events-dice      (1.1)  E, F on 6×6 sample space: |E|, |F|, |E∩F|, |E∪F|, |E^c|, verify De Morgan by counting, "which set operation" (choice).
   - incl-excl        (2.2)  P(A∪B)=P(A)+P(B)−P(AB), neither, only A, exactly one; 3 events (class counts): IE vs. direct population count.
   - equally-likely   (2.3)  urn/committee (unordered C vs. ordered P vs. subset enumeration), sum of two dice, k people from c married couples (2^k C(c,k)/C(2c,k)).
   - birthday-matching(2.3)  birthday D·(D−1)···(D−n+1)/D^n (Frac; D=365 or small D) and hat-matching Σ(−1)^k/k! (enumeration: D_N/N!).
   - classic-prob     (2.4)  rooks n!/C(n²,n) (DP/enumeration), blackjack (32/663), shoes (no pair / exact 1 pair), ith position girl g/(b+g), couples in a row (IE vs. (2c)! enumeration).
   Independent Events is not used anywhere. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const K = PT.comb;
  const sub = (t) => `<sub>${t}</sub>`;
  const cpl = (x) => `${x}<sup>c</sup>`;
  const Cn = (n, k) => `C(${n}, ${k})`;
  const fmtI = (b) => K.fmt(b);
  const frac = (n, d) => new PT.Frac(BigInt(n), BigInt(d));
  const uniq = (arr) => new Set(arr).size === arr.length;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const bigF = (n) => K.fact(n);

  // ---- probability formatting / fields
  const tinyV = (f) => !f.isInt() && Math.abs(f.toNumber()) < 0.003;
  const approx = (f) => {
    const v = f.toNumber();
    return v !== 0 && Math.abs(v) < 0.01 ? v.toPrecision(3) : f.dec(4);
  };
  // short fraction: "32/663 ≈ 0.0483"; huge denominator: "0.4927 (approx.)"
  const pTxt = (f) => (f.isInt() ? f.n.toString() : f.d.toString().length <= 12 ? `${f.n}/${f.d} ≈ ${approx(f)}` : `${approx(f)} (approx.)`);
  const pFr = (f) => (f.isInt() || f.d.toString().length <= 12 ? f.html() : approx(f));
  const bigSci = (b) => { const s = b.toString(); return s.length > 12 ? `${s[0]}.${s.slice(1, 3)}×10<sup>${s.length - 1}</sup>` : fmtI(b); };
  const fld = (label, a) => {
    const f = a instanceof PT.Frac ? a : F(a);
    const o = { label, answer: f };
    if (tinyV(f)) o.tol = 0.02 * Math.abs(f.toNumber());
    return o;
  };
  const probNote = (...fs) =>
    fs.some(tinyV)
      ? '<span class="muted">(fraction or 3 sig. figs, e.g., 9.09e-6)</span>'
      : '<span class="muted">(fraction or 4 decimals)</span>';
  const intNote = '<span class="muted">(integer)</span>';

  function mcq(prompt, correct, wrong, explain, extra) {
    const options = [{ html: correct, correct: true }].concat(wrong.map((h) => ({ html: h, correct: false })));
    if (!uniq(options.map((o) => o.html))) throw new Error('duplicate options');
    return Object.assign({ kind: 'choice', prompt, options, explain }, extra || {});
  }
  const memo = {};
  const cached = (key, fn) => (key in memo ? memo[key] : (memo[key] = fn()));
  const pickKind = (rng, opts, all, notesKinds) => {
    const k = opts.kind || 'mix';
    return k === 'mix' ? rng.pick(opts.notes && notesKinds ? notesKinds : all) : k;
  };
  const kindOpt = (choices) => ({ key: 'kind', label: 'Problem type', type: 'select', default: 'mix', choices: [{ value: 'mix', label: 'Mixed' }].concat(choices) });

  // ====================================================================================================================
  // 1) events-dice  (1.1)
  // ====================================================================================================================
  const SPACE = [];
  for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) SPACE.push([i, j]);
  const DEV = [];
  const dadd = (id, desc, f) => DEV.push({ id, desc, f });
  for (let k = 3; k <= 11; k++) dadd(`sum=${k}`, `sum = ${k}`, (i, j) => i + j === k);
  for (let k = 6; k <= 10; k++) dadd(`sum>=${k}`, `sum ≥ ${k}`, (i, j) => i + j >= k);
  for (let k = 4; k <= 8; k++) dadd(`sum<=${k}`, `sum ≤ ${k}`, (i, j) => i + j <= k);
  for (let d = 0; d <= 4; d++) dadd(`diff=${d}`, `difference |i − j| = ${d}`, (i, j) => Math.abs(i - j) === d);
  for (let d = 2; d <= 4; d++) dadd(`diff>=${d}`, `difference |i − j| ≥ ${d}`, (i, j) => Math.abs(i - j) >= d);
  for (let k = 1; k <= 6; k++) dadd(`has${k}`, `at least one die shows ${k}`, (i, j) => i === k || j === k);
  dadd('sumEven', 'sum is even', (i, j) => (i + j) % 2 === 0);
  dadd('sumOdd', 'sum is odd', (i, j) => (i + j) % 2 === 1);
  dadd('firstEven', '1st die is even', (i) => i % 2 === 0);
  dadd('secondOdd', '2nd die is odd', (i, j) => j % 2 === 1);
  dadd('bothEven', 'both dice are even', (i, j) => i % 2 === 0 && j % 2 === 0);
  dadd('bothOdd', 'both dice are odd', (i, j) => i % 2 === 1 && j % 2 === 1);
  dadd('i>j', '1st die is greater than 2nd (i &gt; j)', (i, j) => i > j);
  dadd('prod>=12', 'product i·j ≥ 12', (i, j) => i * j >= 12);

  // tt[r], r = (in E ? 2 : 0) | (in F ? 1 : 0)  →  [neither, F only, E only, both]
  const OPS = [
    { id: 'union', say: 'at least one of E or F occurs', tt: [0, 1, 1, 1], forms: ['E ∪ F'] },
    { id: 'inter', say: 'both E and F occur', tt: [0, 0, 0, 1], forms: ['E ∩ F', 'EF'] },
    { id: 'Eonly', say: 'E occurs but F does not', tt: [0, 0, 1, 0], forms: [`E ∩ ${cpl('F')}`, `E${cpl('F')}`] },
    { id: 'Fonly', say: 'F occurs but E does not', tt: [0, 1, 0, 0], forms: [`${cpl('E')} ∩ F`, `${cpl('E')}F`] },
    { id: 'none', say: 'neither E nor F occurs', tt: [1, 0, 0, 0], forms: [`(E ∪ F)${'<sup>c</sup>'}`, `${cpl('E')} ∩ ${cpl('F')}`] },
    { id: 'notboth', say: 'not both E and F occur (at most one occurs)', tt: [1, 1, 1, 0], forms: [`(E ∩ F)${'<sup>c</sup>'}`, `${cpl('E')} ∪ ${cpl('F')}`] },
    { id: 'exact1', say: 'exactly one of E or F occurs', tt: [0, 1, 1, 0], forms: [`(E ∩ ${cpl('F')}) ∪ (${cpl('E')} ∩ F)`] },
    { id: 'notE', say: 'E does not occur', tt: [1, 1, 0, 0], forms: [cpl('E')] },
    { id: 'notF', say: 'F does not occur', tt: [1, 0, 1, 0], forms: [cpl('F')] },
  ];

  function genDice(rng, opts) {
    const byId = (id) => DEV.find((d) => d.id === id);
    for (let tries = 0; tries < 500; tries++) {
      const E = opts.notes ? byId('sum=7') : rng.pick(DEV);
      const Fv = opts.notes ? byId('has6') : rng.pick(DEV);
      if (E === Fv) continue;
      const inE = SPACE.map(([i, j]) => E.f(i, j));
      const inF = SPACE.map(([i, j]) => Fv.f(i, j));
      const cnt = [0, 0, 0, 0];
      inE.forEach((e, x) => cnt[(e ? 2 : 0) | (inF[x] ? 1 : 0)]++);
      const nE = inE.filter(Boolean).length, nF = inF.filter(Boolean).length;
      const nEF = cnt[3];
      // method 1: region arithmetic; method 2: direct scan of all 36 outcomes
      const nU = nE + nF - nEF;
      const nUdirect = SPACE.filter((p, x) => inE[x] || inF[x]).length;
      const nEc = 36 - nE, nFc = 36 - nF;
      const nEcDirect = inE.filter((e) => !e).length, nFcDirect = inF.filter((f) => !f).length;
      const nEcFc = SPACE.filter((p, x) => !inE[x] && !inF[x]).length;
      const nEcUFc = SPACE.filter((p, x) => !inE[x] || !inF[x]).length;
      if (nU !== nUdirect || nEc !== nEcDirect || nFc !== nFcDirect || nEcFc !== 36 - nU || nEcUFc !== 36 - nEF) throw new Error('events-dice: verification mismatch');
      if (nE < 4 || nE > 26 || nF < 4 || nF > 26) continue;
      if (nEF < 1 || nEF >= nE || nEF >= nF || nU >= 36) continue; // all 4 regions nonempty → operations distinguishable
      return { E, Fv, inE, inF, cnt, nE, nF, nEF, nU, nEc, nFc, nEcFc, nEcUFc };
    }
    throw new Error('no suitable event pair found');
  }

  function buildDice(rng, opts) {
    const g = genDice(rng, opts);
    const { E, Fv, inE, inF, cnt, nE, nF, nEF, nU, nEc, nFc, nEcFc, nEcUFc } = g;
    const pts = (fn) => SPACE.filter((p, x) => fn(inE[x], inF[x]));
    const dv = (hl, given, cap) => ({ type: 'dice', highlight: hl, given: given || [], caption: cap });
    const vEF = dv(pts((e) => e), pts((e, f) => f), 'E (green) · F (blue) · E∩F (dark green)');
    const vC = dv(pts((e) => !e), pts((e, f) => !f), `${cpl('E')} (green) · ${cpl('F')} (blue) · ${cpl('E')}∩${cpl('F')} (dark green)`);
    const rOf = (e, f) => (e ? 2 : 0) | (f ? 1 : 0);
    const opCount = (op) => sum(op.tt.map((t, r) => (t ? cnt[r] : 0)));
    const opDirect = (op) => SPACE.filter((p, x) => op.tt[rOf(inE[x], inF[x])]).length;
    const ops = rng.shuffle(OPS);
    const mkChoice = (op, prompt, explainExtra) => {
      const others = rng.shuffle(OPS.filter((o) => o.id !== op.id)).slice(0, 3);
      const form = (o) => rng.pick(o.forms);
      const correct = form(op);
      return mcq(prompt, correct, others.map(form), `“${op.say}” = ${op.forms.join(' = ')}. ${explainExtra || ''} Regions: E only, F only, E∩F, neither.`, {
        viz: dv(pts((e, f) => op.tt[rOf(e, f)]), [], `Selected event (${op.forms[0]})`),
        hint: 'Think of the 4 regions of E and F: E only, F only, both, neither. Which regions belong to the event?',
      });
    };
    const op1 = ops[0], op2 = ops[1];
    const c1 = opCount(op1), c2 = opCount(op2);
    if (c1 !== opDirect(op1) || c2 !== opDirect(op2)) throw new Error('events-dice: operation count mismatch');
    const p2 = frac(c2, 36);
    const steps = [
      {
        kind: 'number',
        prompt: `First, count the outcomes in each event. What are <b>|E|</b> and <b>|F|</b>? ${intNote}`,
        fields: [{ label: '|E|', answer: F(nE) }, { label: '|F|', answer: F(nF) }],
        hint: 'Count the green / blue cells in the grid on the right (or list the outcomes (i, j) in E).',
        explain: `E: ${E.desc} → |E| = <b>${nE}</b>; F: ${Fv.desc} → |F| = <b>${nF}</b>. There are 36 equally likely pairs in total.`,
        viz: vEF,
      },
      {
        kind: 'number',
        prompt: `What are <b>|E ∩ F|</b> and <b>|E ∪ F|</b>? (For E ∪ F, you can use |E| + |F| − |E ∩ F|.) ${intNote}`,
        fields: [{ label: '|E ∩ F|', answer: F(nEF) }, { label: '|E ∪ F|', answer: F(nU) }],
        hint: 'The overlapping (dark green) cells form E∩F; avoid double-counting them in the union.',
        explain: `|E∩F| = ${nEF} (dark green cells). |E∪F| = |E| + |F| − |E∩F| = ${nE} + ${nF} − ${nEF} = <b>${nU}</b> (scanning all 36 cells also gives ${nU}).`,
        viz: vEF,
      },
      {
        kind: 'number',
        prompt: `Complements: what are <b>|${cpl('E')}|</b> and <b>|${cpl('F')}|</b>?`,
        fields: [{ label: `|${cpl('E')}|`, answer: F(nEc) }, { label: `|${cpl('F')}|`, answer: F(nFc) }],
        hint: '|A<sup>c</sup>| = |S| − |A|, where |S| = 36.',
        explain: `|${cpl('E')}| = 36 − ${nE} = <b>${nEc}</b>, |${cpl('F')}| = 36 − ${nF} = <b>${nFc}</b>.`,
        viz: vC,
      },
      {
        kind: 'number',
        prompt: `<b>De Morgan’s laws:</b> (E ∪ F)<sup>c</sup> = ${cpl('E')} ∩ ${cpl('F')} and (E ∩ F)<sup>c</sup> = ${cpl('E')} ∪ ${cpl('F')}. Verify by counting: what are <b>|${cpl('E')} ∩ ${cpl('F')}|</b> and <b>|${cpl('E')} ∪ ${cpl('F')}|</b>?`,
        fields: [{ label: `|${cpl('E')} ∩ ${cpl('F')}|`, answer: F(nEcFc) }, { label: `|${cpl('E')} ∪ ${cpl('F')}|`, answer: F(nEcUFc) }],
        hint: 'These match (E∪F)<sup>c</sup> and (E∩F)<sup>c</sup>: 36 − |E∪F| and 36 − |E∩F|.',
        explain: `${cpl('E')} ∩ ${cpl('F')}: ${nEcFc} pairs in neither = 36 − |E∪F| = 36 − ${nU} → same set as (E∪F)<sup>c</sup>. ${cpl('E')} ∪ ${cpl('F')}: ${nEcUFc} pairs = 36 − |E∩F| = 36 − ${nEF} → same set as (E∩F)<sup>c</sup>.`,
        viz: dv(pts((e, f) => !e && !f), pts((e, f) => !e || !f), `${cpl('E')}∩${cpl('F')} (dark green) ⊂ ${cpl('E')}∪${cpl('F')} (blue)`),
      },
      mkChoice(op1, `Which set expression represents the following event?<br><b>“${op1.say}”</b>`),
      {
        kind: 'number',
        prompt: `How many outcomes are in this event (“${op1.say}”)? ${intNote}`,
        fields: [{ label: 'number of outcomes', answer: F(c1) }],
        hint: `Region counts: E only = ${cnt[2]}, F only = ${cnt[1]}, E∩F = ${cnt[3]}, neither = ${cnt[0]}.`,
        explain: `Region counts: E only = |E| − |E∩F| = ${cnt[2]}, F only = ${cnt[1]}, E∩F = ${cnt[3]}, neither = ${cnt[0]} (sum 36). Event = <b>${c1}</b> outcomes.`,
        viz: dv(pts((e, f) => op1.tt[rOf(e, f)]), [], `“${op1.say}”`),
      },
      mkChoice(op2, `Now which set expression represents this event?<br><b>“${op2.say}”</b>`),
      {
        kind: 'number',
        prompt: `What is the probability of this event (“${op2.say}”)? ${probNote(p2)}`,
        fields: [fld('P', p2)],
        hint: '36 equally likely outcomes: P = |event| / 36.',
        explain: `P = ${c2}/36 = <b>${pTxt(p2)}</b>.`,
        viz: dv(pts((e, f) => op2.tt[rOf(e, f)]), [], `“${op2.say}”`),
      },
    ];
    const isNotes = !!opts.notes;
    return {
      title: isNotes ? 'Events (Week 1 p.22: A = {sum = 7})' : 'Events and set operations (two dice)',
      statement: `<p>Two fair dice are rolled. Sample space S = {(i, j) : i, j ∈ {1, …, 6}} (i = 1st die, j = 2nd die), |S| = 36, and all outcomes are equally likely.</p>
        <p><b>E:</b> ${E.desc}${isNotes ? ' &nbsp;<span class="muted">(in lecture notes: A = {(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)}; <i>A<sup>c</sup></i> = sum ≠ 7)</span>' : ''}<br><b>F:</b> ${Fv.desc}</p>
        <p class="muted">Enter counts as integers; in the final step enter the probability (fraction or 4 decimals). ${isNotes ? 'F is not in the lecture notes.' : ''}</p>`,
      viz: vEF,
      steps,
      data: { E: E.id, F: Fv.id, nE, nF, nEF, nU, nEc, nFc, nEcFc, nEcUFc, op1: op1.id, c1, op2: op2.id, c2, p2 },
      solution: `|E| = ${nE}, |F| = ${nF}, |E∩F| = ${nEF}, |E∪F| = ${nU}; |${cpl('E')}| = ${nEc}. De Morgan: (E∪F)<sup>c</sup> and ${cpl('E')}∩${cpl('F')} have the same ${nEcFc} pairs.`,
    };
  }

  PT.registerDrill({
    id: 'events-dice',
    topic: '1.1',
    title: 'Events and set operations (two dice)',
    description: 'Two events on a 6×6 sample space: find |E|, |E∩F|, |E∪F|, |E<sup>c</sup>|, verify De Morgan by counting, and translate event descriptions into set operations.',
    options: [{ key: 'notes', label: 'Use lecture notes example (A = {sum = 7}, Week 1 p.22)', type: 'checkbox', default: false }],
    gen: genDice,
    build: buildDice,
    NOTES: { E: 'sum=7', F: 'has6', nE: 6, nEc: 30, nF: 11, nEF: 2, nU: 15 },
    generate: (rng, opts) => buildDice(rng, opts || {}),
  });

  // ====================================================================================================================
  // 2) incl-excl  (2.2)
  // ====================================================================================================================
  const CTX2 = [
    { intro: 'A student is chosen at random.', A: 'passes the first exam', B: 'passes the second exam' },
    { intro: 'An employee is chosen at random.', A: 'drinks coffee in the morning', B: 'drinks tea in the afternoon' },
    { intro: 'A commuter is chosen at random.', A: 'takes the bus', B: 'takes the subway' },
    { intro: 'A week is chosen at random.', A: 'machine 1 breaks down', B: 'machine 2 breaks down' },
    { intro: 'A customer is chosen at random.', A: 'buys product A', B: 'buys product B' },
    { intro: 'A reader is chosen at random.', A: 'reads a newspaper', B: 'reads a magazine' },
  ];
  // region units: u = 1 (percent) or u = 5 (probability = unit·5/100)
  const TWO_NOTES = [
    { id: 'books', fmt: 'decimal', u: 5, intro: 'J is taking two books along on her holiday vacation: the probability that she will like the first book is .5, the second is .4, and both is .3. (Week 2 p.71–72)', A: 'J likes the first book', B: 'J likes the second book', r: { ab: 6, aOnly: 4, bOnly: 2, none: 8 } },
    { id: 'smoke', fmt: 'percent', u: 1, intro: '28% of American men smoke cigarettes, 7% smoke cigars, and 5% smoke both cigars and cigarettes. A man is selected at random. (Week 2 p.101 / Week 3 p.19)', A: 'smokes cigarettes', B: 'smokes cigars', r: { ab: 5, aOnly: 23, bOnly: 2, none: 70 } },
  ];
  const THREE_CTX = [
    { names: ['Spanish', 'French', 'German'], noun: 'class' },
    { names: ['Python', 'Java', 'C++'], noun: 'course' },
    { names: ['Painting', 'Sculpture', 'Ceramics'], noun: 'workshop' },
    { names: ['Chess', 'Drama', 'Music'], noun: 'club' },
    { names: ['Swimming', 'Tennis', 'Archery'], noun: 'class' },
  ];
  const LANG = { id: 'lang', N: 100, ctx: THREE_CTX[0], r: { A: 14, B: 10, C: 8, AB: 10, AC: 2, BC: 4, ABC: 2 } };

  function gen2(rng, opts) {
    if (opts.notes) {
      const n = rng.pick(TWO_NOTES);
      return Object.assign({}, n, { T: 100 / n.u });
    }
    const fmt = rng.chance(0.5) ? 'percent' : 'decimal';
    const ctx = rng.pick(CTX2);
    for (let t = 0; t < 400; t++) {
      let r, u, T;
      if (fmt === 'percent') {
        u = 1; T = 100;
        r = { ab: rng.int(2, 15), aOnly: rng.int(4, 40), bOnly: rng.int(2, 35) };
      } else {
        u = 5; T = 20;
        r = { ab: rng.int(1, 5), aOnly: rng.int(1, 8), bOnly: rng.int(1, 8) };
      }
      r.none = T - r.ab - r.aOnly - r.bOnly;
      if (r.none < (fmt === 'percent' ? 10 : 2) || r.none > (fmt === 'percent' ? 55 : 10)) continue;
      return Object.assign({ id: 'rand', fmt, u, T, r }, ctx);
    }
    throw new Error('no suitable 2-event data found');
  }

  function build2(rng, opts) {
    const g = gen2(rng, opts);
    const { fmt, u, T, r } = g;
    const pct = fmt === 'percent';
    const Q = (x) => (pct ? F(x) : frac(x * u, 100));
    const show = (x) => (pct ? `${x}%` : frac(x * u, 100).dec(2));
    const L = (s) => (pct ? `${s} (%)` : s);
    const note = pct ? '<span class="muted">(enter as a percentage value without %, e.g., 70)</span>' : '<span class="muted">(fraction or decimal, e.g., 0.35)</span>';
    const pA = r.aOnly + r.ab, pB = r.bOnly + r.ab, pAB = r.ab;
    // method 1: formula; method 2: sum of regions
    const uF = pA + pB - pAB, uR = r.aOnly + r.bOnly + r.ab;
    const noneF = T - uF, ex1F = pA + pB - 2 * pAB;
    if (uF !== uR || noneF !== r.none || ex1F !== r.aOnly + r.bOnly || T !== uR + r.none) throw new Error('incl-excl(2): verification mismatch');
    const venn = (regs, hl, cap) => ({ type: 'venn', sets: ['A', 'B'], regions: regs, highlight: hl, caption: cap });
    const known = { AB: show(pAB), A: '?', B: '?', N: '?' };
    const wrong = [`P(A) + P(B)`, `P(A) + P(B) + P(A ∩ B)`, `P(A) + P(B) − 2P(A ∩ B)`, `P(A) − P(B) + P(A ∩ B)`];
    const steps = [
      {
        kind: 'number',
        prompt: `What is <b>P(A ∪ B)</b>? (A, B, or both) ${note}`,
        fields: [{ label: L('P(A ∪ B)'), answer: Q(uF) }],
        hint: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B): subtract the intersection once since it is counted twice.',
        explain: `P(A∪B) = P(A) + P(B) − P(A∩B) = ${show(pA)} + ${show(pB)} − ${show(pAB)} = <b>${show(uF)}</b>.`,
        viz: venn(known, ['A', 'B', 'AB'], 'A ∪ B'),
      },
      {
        kind: 'number',
        prompt: `<b>Neither</b> occurs: what is <b>P(${cpl('A')} ∩ ${cpl('B')})</b>? ${note}`,
        fields: [{ label: L(`P(${cpl('A')} ∩ ${cpl('B')})`), answer: Q(noneF) }],
        hint: '(A ∪ B)<sup>c</sup> = A<sup>c</sup> ∩ B<sup>c</sup> (De Morgan); P(E<sup>c</sup>) = 1 − P(E).',
        explain: `P(A<sup>c</sup>B<sup>c</sup>) = P((A∪B)<sup>c</sup>) = ${pct ? '100%' : '1'} − ${show(uF)} = <b>${show(noneF)}</b>.`,
        viz: venn(Object.assign({}, known, { N: show(noneF) }), ['N'], 'Neither: (A ∪ B)<sup>c</sup>'),
      },
      {
        kind: 'number',
        prompt: `What are the probabilities of <b>only A</b> and <b>only B</b> occurring? (only A = A ∩ B<sup>c</sup>) ${note}`,
        fields: [{ label: L(`P(A ∩ ${cpl('B')})`), answer: Q(r.aOnly) }, { label: L(`P(${cpl('A')} ∩ B)`), answer: Q(r.bOnly) }],
        hint: 'A splits into two disjoint parts, “only A” and “A ∩ B”: P(A) = P(A ∩ B<sup>c</sup>) + P(A ∩ B).',
        explain: `P(AB<sup>c</sup>) = P(A) − P(AB) = ${show(pA)} − ${show(pAB)} = <b>${show(r.aOnly)}</b>; P(A<sup>c</sup>B) = P(B) − P(AB) = ${show(pB)} − ${show(pAB)} = <b>${show(r.bOnly)}</b>.`,
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B'], 'Only A and only B'),
      },
      mcq('Which expression equals P(A ∪ B)?', 'P(A) + P(B) − P(A ∩ B)', wrong.slice(0, 3), `Addition rule: when A and B are not mutually exclusive, P(A) + P(B) counts the intersection twice → subtract it once. P(A)+P(B) holds only when A ∩ B = ∅; P(A)+P(B)−2P(AB) is “exactly one”.`, {
        hint: 'In the Venn diagram, A ∩ B lies inside both A and B.',
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B', 'AB'], 'A ∪ B'),
      }),
      {
        kind: 'number',
        prompt: `<b>Exactly one</b> occurs (A or B, but not both): what is its probability? ${note}`,
        fields: [{ label: L('P(exactly one)'), answer: Q(ex1F) }],
        hint: 'Only A + only B = P(A) + P(B) − 2P(A ∩ B).',
        explain: `P(AB<sup>c</sup>) + P(A<sup>c</sup>B) = ${show(r.aOnly)} + ${show(r.bOnly)} = <b>${show(ex1F)}</b> = P(A) + P(B) − 2P(AB) = ${show(pA)} + ${show(pB)} − 2·${show(pAB)}.`,
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B'], 'Exactly one'),
      },
      {
        kind: 'number',
        prompt: `<b>Not both</b> occur (at least one does not occur): what is <b>P(${cpl('A')} ∪ ${cpl('B')})</b>? ${note}`,
        fields: [{ label: L(`P(${cpl('A')} ∪ ${cpl('B')})`), answer: Q(T - pAB) }],
        hint: '(A ∩ B)<sup>c</sup> = A<sup>c</sup> ∪ B<sup>c</sup> (De Morgan).',
        explain: `P(A<sup>c</sup> ∪ B<sup>c</sup>) = P((A∩B)<sup>c</sup>) = ${pct ? '100%' : '1'} − ${show(pAB)} = <b>${show(T - pAB)}</b> (= only A + only B + neither).`,
        viz: venn({ AB: show(pAB), A: show(r.aOnly), B: show(r.bOnly), N: show(r.none) }, ['A', 'B', 'N'], '(A ∩ B)<sup>c</sup>'),
      },
    ];
    return {
      title: g.id === 'books' ? 'Two events · books (Week 2 p.71–72)' : g.id === 'smoke' ? 'Two events · cigarettes/cigars (Week 2 p.101)' : 'Two events · P(A ∪ B)',
      statement: `<p>${g.intro} <b>A:</b> ${g.A}; <b>B:</b> ${g.B}.</p>
        <p>P(A) = <b>${show(pA)}</b>, P(B) = <b>${show(pB)}</b>, P(A ∩ B) = <b>${show(pAB)}</b>.</p>
        <p class="muted">${pct ? 'Working with percentages (total 100); enter answers as percentage values.' : 'Enter answers as fractions or decimals.'}</p>`,
      viz: venn(known, [], 'Given: only A ∩ B is known'),
      steps,
      data: { id: g.id, fmt, pA, pB, pAB, union: uF, none: noneF, aOnly: r.aOnly, bOnly: r.bOnly, exactlyOne: ex1F, T, u },
      solution: `P(A∪B) = ${show(uF)}, neither = ${show(noneF)}, only A = ${show(r.aOnly)}, only B = ${show(r.bOnly)}, exactly one = ${show(ex1F)}.`,
    };
  }

  function gen3(rng, opts) {
    if (opts.notes) return LANG;
    for (let t = 0; t < 400; t++) {
      const N = rng.pick([60, 80, 100]);
      const r = { ABC: rng.int(1, 4), AB: rng.int(2, 9), AC: rng.int(1, 7), BC: rng.int(2, 9), A: rng.int(6, 18), B: rng.int(5, 16), C: rng.int(4, 14) };
      const none = N - sum(Object.values(r));
      if (none < 8 || none > 0.55 * N) continue;
      return { id: 'rand', N, ctx: rng.pick(THREE_CTX), r };
    }
    throw new Error('no suitable 3-event data found');
  }

  function build3(rng, opts) {
    const g = gen3(rng, opts);
    const { N, r, ctx } = g;
    const nm = ctx.names;
    // given (full intersection sizes)
    const a = r.A + r.AB + r.AC + r.ABC, b = r.B + r.AB + r.BC + r.ABC, c = r.C + r.AC + r.BC + r.ABC;
    const ab = r.AB + r.ABC, ac = r.AC + r.ABC, bc = r.BC + r.ABC, abc = r.ABC;
    const none = N - sum(Object.values(r));
    // method 1: inclusion–exclusion; method 2: direct population count
    const uIE = a + b + c - ab - ac - bc + abc;
    const pop = [];
    Object.keys(r).forEach((k) => { for (let i = 0; i < r[k]; i++) pop.push(k); });
    for (let i = 0; i < none; i++) pop.push('N');
    if (pop.length !== N) throw new Error('incl-excl(3): population size');
    const uDirect = pop.filter((x) => x !== 'N').length;
    const oneDirect = pop.filter((x) => x === 'A' || x === 'B' || x === 'C').length;
    const twoDirect = pop.filter((x) => x === 'AB' || x === 'AC' || x === 'BC').length;
    const oneF = a + b + c - 2 * (ab + ac + bc) + 3 * abc;
    const twoF = ab + ac + bc - 3 * abc;
    let atLeastDirect = 0, pairs = 0;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { pairs++; if (pop[i] !== 'N' || pop[j] !== 'N') atLeastDirect++; }
    const pNone = frac(none, N);
    const pTwoSel = F(1).sub(frac(K.C(none, 2), K.C(N, 2)));
    if (uIE !== uDirect || oneF !== oneDirect || twoF !== twoDirect || !pTwoSel.eq(frac(atLeastDirect, pairs)) || uIE + none !== N) throw new Error('incl-excl(3): verification mismatch');
    const onlyA = a - ab - ac + abc, onlyB = b - ab - bc + abc, onlyC = c - ac - bc + abc;
    if (onlyA !== r.A || onlyB !== r.B || onlyC !== r.C) throw new Error('incl-excl(3): only-X mismatch');
    const pOne = frac(oneF, N), pTwo = frac(twoF, N);
    const full = { A: r.A, B: r.B, C: r.C, AB: r.AB, AC: r.AC, BC: r.BC, ABC: r.ABC, N: none };
    const v3 = (regs, hl, cap) => ({ type: 'venn', sets: ['A', 'B', 'C'], regions: regs, highlight: hl, caption: cap });
    const given = { ABC: String(abc), A: '?', B: '?', C: '?', AB: '?', AC: '?', BC: '?', N: '?' };
    const R2 = ['AB', 'AC', 'BC'];
    const steps = [
      {
        kind: 'number',
        prompt: `What is <b>|A ∪ B ∪ C|</b> (students in at least one of A, B, or C)? Use inclusion–exclusion. ${intNote}`,
        fields: [{ label: '|A ∪ B ∪ C|', answer: F(uIE) }],
        hint: '|A∪B∪C| = |A|+|B|+|C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|.',
        explain: `${a} + ${b} + ${c} − ${ab} − ${ac} − ${bc} + ${abc} = ${a + b + c} − ${ab + ac + bc} + ${abc} = <b>${uIE}</b>. (The triple intersection is added 3 times in the singles and subtracted 3 times in the pairs, giving 0 → add it back once.)`,
        viz: v3(Object.assign({}, given, { N: '?' }), ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'], 'A ∪ B ∪ C'),
      },
      {
        kind: 'number',
        prompt: `What is the probability that a randomly selected student is in <b>none</b> of these? ${probNote(pNone)}`,
        fields: [fld('P(none)', pNone)],
        hint: 'P(none) = 1 − P(A ∪ B ∪ C) = (N − |A∪B∪C|)/N.',
        explain: `Students in none = ${N} − ${uIE} = ${none}; P = ${none}/${N} = <b>${pTxt(pNone)}</b>.`,
        viz: v3(Object.assign({}, given, { N: String(none) }), ['N'], 'None'),
      },
      {
        kind: 'number',
        prompt: `How many students are in <b>only A</b>, <b>only B</b>, and <b>only C</b>? (only A = |A| − |A∩B| − |A∩C| + |A∩B∩C|) ${intNote}`,
        fields: [{ label: 'only A', answer: F(onlyA) }, { label: 'only B', answer: F(onlyB) }, { label: 'only C', answer: F(onlyC) }],
        hint: 'From A, remove elements also in B or C; since A∩B∩C is removed twice, add it back once.',
        explain: `Only A = ${a} − ${ab} − ${ac} + ${abc} = <b>${onlyA}</b>; only B = ${b} − ${ab} − ${bc} + ${abc} = <b>${onlyB}</b>; only C = ${c} − ${ac} − ${bc} + ${abc} = <b>${onlyC}</b>.`,
        viz: v3({ ABC: String(abc), A: String(onlyA), B: String(onlyB), C: String(onlyC), AB: '?', AC: '?', BC: '?', N: String(none) }, ['A', 'B', 'C'], 'Exactly one'),
      },
      {
        kind: 'number',
        prompt: `What is the probability that a randomly selected student is in <b>exactly one</b> of A, B, or C? ${probNote(pOne)}`,
        fields: [fld('P(exactly 1)', pOne)],
        hint: 'Exactly one = only A + only B + only C.',
        explain: `${onlyA} + ${onlyB} + ${onlyC} = ${oneF} students → P = ${oneF}/${N} = <b>${pTxt(pOne)}</b>. (Formula: Σ|A| − 2Σ|AB| + 3|ABC| = ${a + b + c} − ${2 * (ab + ac + bc)} + ${3 * abc} = ${oneF}.)`,
        viz: v3({ ABC: String(abc), A: String(onlyA), B: String(onlyB), C: String(onlyC), AB: '?', AC: '?', BC: '?', N: String(none) }, ['A', 'B', 'C'], 'Exactly one'),
      },
      {
        kind: 'number',
        prompt: `What is the probability of being in <b>exactly two</b> of them? ${probNote(pTwo)}`,
        fields: [fld('P(exactly 2)', pTwo)],
        hint: 'Exactly two = (|A∩B| + |A∩C| + |B∩C|) − 3|A∩B∩C|.',
        explain: `AB only = ${ab} − ${abc} = ${r.AB}, AC only = ${r.AC}, BC only = ${r.BC}; total ${twoF} → P = ${twoF}/${N} = <b>${pTxt(pTwo)}</b>.`,
        viz: v3(full, R2, 'Exactly two'),
      },
      {
        kind: 'number',
        prompt: `If <b>2 students are chosen at random</b> (without replacement) from these ${N} students, what is the probability that <b>at least one</b> is in one of A, B, or C? ${probNote(pTwoSel)}`,
        fields: [fld('P(at least 1)', pTwoSel)],
        hint: `Complement: neither is in any of them. Equally likely pairs: ${Cn(N, 2)}.`,
        explain: `P = 1 − ${Cn(none, 2)}/${Cn(N, 2)} = 1 − ${K.C(none, 2)}/${K.C(N, 2)} = <b>${pTxt(pTwoSel)}</b> (scanning all ${pairs} pairs directly gives ${atLeastDirect}/${pairs}).`,
        viz: v3(full, ['N'], 'Complement: both in “none”'),
      },
      mcq('In inclusion–exclusion for three events, how does the triple intersection |A ∩ B ∩ C| enter?', '+|A ∩ B ∩ C| (added at the end)', ['−|A ∩ B ∩ C| (subtracted at the end)', 'It does not appear; pairwise intersections suffice', '+2|A ∩ B ∩ C| (added twice)'],
        'Σ|A| counts the triple intersection 3 times, subtracting pairwise intersections removes it 3 times → net 0; we add +|ABC| back so it is counted once.', {
          hint: 'Count how many times a student in A ∩ B ∩ C is counted in the single-set and pairwise terms.',
          viz: v3(full, ['ABC'], 'A ∩ B ∩ C'),
        }),
    ];
    const isLang = g.id === 'lang';
    return {
      title: isLang ? 'Three events · language classes (Week 2 p.102 / Week 3 p.20)' : 'Three events · inclusion–exclusion',
      statement: `<p>${isLang ? `An elementary school offers 3 language classes: Spanish, French, and German. These classes are open to any of the <b>${N}</b> students in the school.` : `In a group of <b>${N}</b> students,`} <b>A:</b> ${nm[0]} ${ctx.noun} (${a} students), <b>B:</b> ${nm[1]} ${ctx.noun} (${b}), <b>C:</b> ${nm[2]} ${ctx.noun} (${c}).
        Pairwise intersections: |A∩B| = ${ab}, |A∩C| = ${ac}, |B∩C| = ${bc}; in all three: |A∩B∩C| = ${abc}. A student is chosen at random.</p>
        <p class="muted">Enter counts as integers; probabilities as fractions or 4 decimals.</p>`,
      viz: v3(given, [], 'Given: only A∩B∩C is known'),
      steps,
      data: { id: g.id, N, a, b, c, ab, ac, bc, abc, union: uIE, none, pNone, onlyA, onlyB, onlyC, exactlyOne: oneF, pOne, exactlyTwo: twoF, pTwo, pTwoSel },
      solution: `|A∪B∪C| = ${uIE}; none = ${none} (P = ${pTxt(pNone)}); exactly one = ${oneF} (${pTxt(pOne)}); if 2 students are chosen, at least one in a class = ${pTxt(pTwoSel)}.`,
    };
  }

  PT.registerDrill({
    id: 'incl-excl',
    topic: '2.2',
    title: 'P(A∪B) and inclusion–exclusion',
    description: 'For two events: P(A∪B) = P(A)+P(B)−P(AB), neither, only A, exactly one; for three events (class counts): inclusion–exclusion, exactly one / two classes, and choosing 2 students. With Venn diagrams.',
    options: [
      kindOpt([{ value: 'two', label: '2 events' }, { value: 'three', label: '3 events' }]),
      { key: 'notes', label: 'Use lecture notes example (books · cigarettes/cigars · language classes)', type: 'checkbox', default: false },
    ],
    gen2,
    gen3,
    build2,
    build3,
    NOTES: { books: TWO_NOTES[0], smoke: TWO_NOTES[1], lang: LANG },
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['two', 'three']);
      return kind === 'two' ? build2(rng, opts) : build3(rng, opts);
    },
  });

  // ====================================================================================================================
  // 3) equally-likely  (2.3)
  // ====================================================================================================================
  const HYPER_NOTES = [
    { kind: 'urn', a: 6, b: 5, k: 3, j: 1 },
    { kind: 'committee', a: 6, b: 9, k: 5, j: 3 },
  ];

  function hyperPmf(a, b, k) {
    const out = [];
    for (let j = Math.max(0, k - b); j <= Math.min(a, k); j++) out.push({ j, p: frac(K.C(a, j) * K.C(b, k - j), K.C(a + b, k)) });
    return out;
  }
  function genHyper(rng, opts, kind) {
    if (opts.notes) return Object.assign({}, HYPER_NOTES.find((h) => h.kind === kind));
    for (let t = 0; t < 500; t++) {
      const a = rng.int(3, 8), b = rng.int(3, 9);
      const n = a + b;
      if (n > 14) continue;
      const k = rng.int(2, Math.min(5, n - 1));
      const j = rng.int(1, Math.min(a, k));
      if (k - j < 1 || k - j > b) continue;
      if (kind === 'urn' && b < k) continue; // avoid trivial "at least one white"
      const p = frac(K.C(a, j) * K.C(b, k - j), K.C(n, k));
      if (p.lt(frac(3, 50)) || p.gt(frac(9, 10))) continue;
      return { kind, a, b, k, j };
    }
    throw new Error('no suitable hypergeometric example found');
  }

  function buildHyper(rng, opts, kind) {
    const h = genHyper(rng, opts, kind);
    const { a, b, k, j } = h;
    const n = a + b;
    const T = kind === 'urn'
      ? { A: 'white', B: 'black', Apl: 'white balls', Bpl: 'black balls', set: 'urn', draw: 'draws', item: 'balls' }
      : { A: 'men', B: 'women', Apl: 'men', Bpl: 'women', set: 'group', draw: 'selections', item: 'people' };
    const total = K.C(n, k), fav = K.C(a, j) * K.C(b, k - j);
    const p = frac(fav, total);
    // method 2: ordered sample space
    const ordTotal = K.P(n, k), ordFav = K.C(k, j) * K.P(a, j) * K.P(b, k - j);
    if (!frac(ordFav, ordTotal).eq(p)) throw new Error('equally-likely(hyper): ordered method mismatch');
    // method 3: enumeration of all k-subsets (first a elements are class "A")
    let cntAll = 0, cntFav = 0;
    K.enumSubsets(n, k, (s) => { cntAll++; if (s.filter((x) => x < a).length === j) cntFav++; });
    if (BigInt(cntAll) !== total || BigInt(cntFav) !== fav) throw new Error('equally-likely(hyper): enumeration mismatch');
    // extra question
    let extra, extraAns, extraTxt, extraHint, extraExp;
    if (kind === 'urn') {
      extraAns = F(1).sub(frac(K.C(b, k), total));
      extraTxt = `When ${k} balls are drawn, what is the probability of getting <b>at least one white</b> ball?`;
      extraHint = `Complement: no white balls = all black. P = 1 − ${Cn(b, k)}/${Cn(n, k)}.`;
      extraExp = `P(at least 1 white) = 1 − P(all black) = 1 − ${Cn(b, k)}/${Cn(n, k)} = 1 − ${K.C(b, k)}/${total} = <b>${pTxt(extraAns)}</b>.`;
      let c2 = 0; K.enumSubsets(n, k, (s) => { if (s.some((x) => x < a)) c2++; });
      if (!frac(c2, total).eq(extraAns)) throw new Error('equally-likely(hyper): extra enumeration');
    } else {
      extraAns = frac(K.C(b, k) + K.C(a, 1) * K.C(b, k - 1), total);
      extraTxt = `What is the probability that the committee has <b>at most 1 man</b>?`;
      extraHint = `0 men: ${Cn(b, k)}; 1 man: ${Cn(a, 1)}·${Cn(b, k - 1)}. Total ${Cn(n, k)} committees.`;
      extraExp = `P = [${Cn(b, k)} + ${Cn(a, 1)}·${Cn(b, k - 1)}]/${Cn(n, k)} = (${K.C(b, k)} + ${K.C(a, 1) * K.C(b, k - 1)})/${total} = <b>${pTxt(extraAns)}</b>.`;
      let c2 = 0; K.enumSubsets(n, k, (s) => { if (s.filter((x) => x < a).length <= 1) c2++; });
      if (!frac(c2, total).eq(extraAns)) throw new Error('equally-likely(hyper): extra enumeration');
    }
    const pmf = hyperPmf(a, b, k);
    const bars = { type: 'bars', labels: pmf.map((x) => `${x.j} ${T.A}`), values: pmf.map((x) => x.p.toNumber()), highlight: [pmf.findIndex((x) => x.j === j)], decimals: 3, caption: `Distribution of ${T.Apl} (${k} ${T.draw})` };
    const stmt = kind === 'urn'
      ? `<p>An urn contains <b>${a}</b> white and <b>${b}</b> black balls. If <b>${k}</b> balls are randomly withdrawn (without replacement), what is the probability that exactly <b>${j}</b> of them ${j === 1 ? 'is' : 'are'} white (and the rest black)?${opts.notes ? ' <span class="muted">(Week 2 p.80–83)</span>' : ''}</p>`
      : `<p>A committee of <b>${k}</b> is to be selected at random from a group of ${a} men and ${b} women. What is the probability that the committee consists of exactly <b>${j}</b> ${j === 1 ? 'man' : 'men'} and ${k - j} ${k - j === 1 ? 'woman' : 'women'}?${opts.notes ? ' <span class="muted">(Week 2 p.87–88)</span>' : ''}</p>`;
    const steps = [
      {
        kind: 'number',
        prompt: `Take outcomes as <b>unordered</b> ${k}-element subsets (all equally likely). What is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(total) }],
        hint: `Choose ${k} out of ${n} ${T.item}: ${Cn(n, k)}.`,
        explain: `|S| = ${Cn(n, k)} = <b>${fmtI(total)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `<b>|E|</b>: how many selections contain ${j} ${T.A} and ${k - j} ${T.B}?`,
        fields: [{ label: '|E|', answer: F(fav) }],
        hint: `Choose ${j} from ${a} ${T.Apl}, and ${k - j} from ${b} ${T.Bpl}; multiply (basic counting principle).`,
        explain: `|E| = ${Cn(a, j)}·${Cn(b, k - j)} = ${K.C(a, j)}·${K.C(b, k - j)} = <b>${fmtI(fav)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Probability: what is <b>P(E)</b> = |E| / |S|? ${probNote(p)}`,
        fields: [fld('P(E)', p)],
        hint: 'Equally likely outcomes: P(E) = |E| / |S|.',
        explain: `P(E) = ${fmtI(fav)}/${fmtI(total)} = <b>${pTxt(p)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Solve the same problem using <b>ordered</b> ${T.draw}: ${k} ${T.item} are drawn in order. What are the total ordered outcomes <b>|S<sub>s</sub>|</b> = ${n}·${n - 1}···(${n - k + 1}) and the favorable ordered outcomes <b>|E<sub>s</sub>|</b> with ${j} ${T.A} and ${k - j} ${T.B}? (There are ${Cn(k, j)} choices of positions for the ${T.Apl}.) ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(ordTotal) }, { label: '|E<sub>s</sub>|', answer: F(ordFav) }],
        hint: `|E<sub>s</sub>| = ${Cn(k, j)} · P(${a}, ${j}) · P(${b}, ${k - j}), where P(n, r) = n!/(n−r)!.`,
        explain: `|S<sub>s</sub>| = P(${n}, ${k}) = <b>${fmtI(ordTotal)}</b>; |E<sub>s</sub>| = ${Cn(k, j)}·P(${a}, ${j})·P(${b}, ${k - j}) = ${K.C(k, j)}·${K.P(a, j)}·${K.P(b, k - j)} = <b>${fmtI(ordFav)}</b>. Ratio ${fmtI(ordFav)}/${fmtI(ordTotal)} = ${pTxt(p)}: both approaches give the same answer (numerator and denominator must be counted the <i>same</i> way — both ordered).`,
      },
      {
        kind: 'number',
        prompt: extraTxt + ' ' + probNote(extraAns),
        fields: [fld('P', extraAns)],
        hint: extraHint,
        explain: extraExp,
        viz: bars,
      },
      mcq('How does the probability from the ordered approach compare with the unordered approach?', 'They are identical, provided numerator and denominator use the same sample space (both ordered or both unordered)', ['The ordered approach gives a larger probability because there are more outcomes', 'Mixing an ordered numerator with an unordered denominator still gives the same result', 'The ordered approach only works when drawing with replacement'],
        `Each unordered ${k}-subset corresponds to exactly ${k}! ordered outcomes; multiplying both numerator and denominator by ${k}! leaves the ratio unchanged. Mixing ordered and unordered counts gives the wrong answer.`, {
          hint: 'How many ordered sequences correspond to each unordered subset?',
        }),
    ];
    return {
      title: kind === 'urn' ? 'Drawing balls from an urn (Week 2 p.80–83)' : 'Committee selection (Week 2 p.87–88)',
      statement: stmt + '<p class="muted">We will solve this in <b>two ways</b>: unordered (combinations) and ordered.</p>',
      viz: bars,
      steps,
      data: { kind, a, b, k, j, total, fav, p, ordTotal, ordFav, extra: extraAns },
      solution: `P = ${Cn(a, j)}·${Cn(b, k - j)}/${Cn(n, k)} = ${fmtI(fav)}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  function genDiceSum(rng, opts) {
    const s = opts.notes ? 7 : rng.int(3, 11);
    const ways = SPACE.filter(([i, j]) => i + j === s).length;
    if (ways !== 6 - Math.abs(s - 7)) throw new Error('equally-likely(dice): count mismatch');
    const le = SPACE.filter(([i, j]) => i + j <= s).length;
    return { s, ways, le };
  }
  function buildDiceSum(rng, opts) {
    const { s, ways, le } = genDiceSum(rng, opts);
    const p = frac(ways, 36), pLe = frac(le, 36);
    const vEq = { type: 'dice', highlight: SPACE.filter(([i, j]) => i + j === s), caption: `sum = ${s}` };
    const vLe = { type: 'dice', highlight: SPACE.filter(([i, j]) => i + j <= s), caption: `sum ≤ ${s}` };
    const steps = [
      {
        kind: 'number',
        prompt: `Ordered pairs (i, j) are equally likely. What is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(36) }],
        explain: '6 · 6 = <b>36</b> ordered pairs, each with probability 1/36.',
        viz: vEq,
      },
      {
        kind: 'number',
        prompt: `How many ordered pairs have sum <b>${s}</b>?`,
        fields: [{ label: '|E|', answer: F(ways) }],
        hint: `Pairs (i, j) satisfying i + j = ${s}, 1 ≤ i, j ≤ 6.`,
        explain: `${SPACE.filter(([i, j]) => i + j === s).map(([i, j]) => `(${i},${j})`).join(', ')} → <b>${ways}</b> pairs.`,
        viz: vEq,
      },
      {
        kind: 'number',
        prompt: `What is P(sum = ${s})? ${probNote(p)}`,
        fields: [fld(`P(sum = ${s})`, p)],
        explain: `P = ${ways}/36 = <b>${pTxt(p)}</b>.`,
        viz: vEq,
      },
      mcq(`Why do (3, 4) and (4, 3) count as two distinct outcomes?`, 'The dice are distinguishable: all ordered pairs have probability 1/36, whereas the unordered outcome {3, 4} has probability 2/36', ['Because their sums are different', 'Unordered {3, 4} also has probability 1/36, so all pairs count the same', 'Only non-even outcomes are split into two'],
        'The equally likely assumption applies to ordered pairs (distinguishable dice); unordered sets like {3,4} are not equally likely ({3,3} → 1/36, {3,4} → 2/36).', { hint: 'Which set of 36 outcomes is equally likely?' }),
      {
        kind: 'number',
        prompt: `What is <b>P(sum ≤ ${s})</b>? ${probNote(pLe)}`,
        fields: [fld(`P(sum ≤ ${s})`, pLe)],
        hint: `Count pairs with sum 2, 3, …, ${s} (or use the complement: sum > ${s}).`,
        explain: `Number of pairs with sum ≤ ${s} is <b>${le}</b> (sum ≥ ${s + 1} has ${36 - le}) → P = ${le}/36 = <b>${pTxt(pLe)}</b>.`,
        viz: vLe,
      },
    ];
    return {
      title: opts.notes ? 'Two dice, sum 7 (Week 2 p.78–79)' : 'Sum of two dice',
      statement: `<p>Two fair dice are rolled. What is the probability that the sum of the dice is <b>${s}</b>?${opts.notes ? ' <span class="muted">(Week 2 p.78–79)</span>' : ''}</p>`,
      viz: vEq,
      steps,
      data: { kind: 'dice', s, ways, p, le, pLe },
      solution: `P(sum = ${s}) = ${ways}/36 = ${pTxt(p)}; P(sum ≤ ${s}) = ${le}/36 = ${pTxt(pLe)}.`,
    };
  }

  // 2c people (c married couples), k chosen at random: no married couple selected
  function couplesEnum(c, k) {
    return cached(`cp${c},${k}`, () => {
      let all = 0, none = 0;
      K.enumSubsets(2 * c, k, (s) => {
        all++;
        const seen = new Set(s.map((x) => x >> 1));
        if (seen.size === k) none++;
      });
      return { all, none };
    });
  }
  function genCouples(rng, opts) {
    if (opts.notes) return { c: 10, k: 5 };
    for (let t = 0; t < 400; t++) {
      const c = rng.pick([4, 5, 6, 7, 8, 10]);
      const k = rng.int(2, Math.min(5, c));
      const p = frac(K.pow(2, k) * K.C(c, k), K.C(2 * c, k));
      if (p.gt(frac(19, 20)) || p.lt(frac(1, 10))) continue;
      return { c, k };
    }
    throw new Error('no suitable couples example found');
  }
  function buildCouples(rng, opts) {
    const { c, k } = genCouples(rng, opts);
    const n = 2 * c;
    const total = K.C(n, k), fav = K.pow(2, k) * K.C(c, k);
    const p = frac(fav, total);
    const ordTotal = K.P(n, k), ordFav = K.pow(2, k) * K.P(c, k);
    const en = couplesEnum(c, k);
    if (BigInt(en.all) !== total || BigInt(en.none) !== fav || !frac(ordFav, ordTotal).eq(p)) throw new Error('equally-likely(couples): verification mismatch');
    const pc = F(1).sub(p);
    const tbl = { type: 'matrix', caption: 'Counting scheme', corner: '', colLabels: ['count'], rowLabels: [`All selections ${Cn(n, k)}`, `Which ${k} couples ${Cn(c, k)}`, `One person per couple 2<sup>${k}</sup>`, 'Favorable selections'], cells: [[fmtI(total)], [fmtI(K.C(c, k))], [fmtI(K.pow(2, k))], [fmtI(fav)]], cls: [[''], [''], [''], ['hl']] };
    const steps = [
      {
        kind: 'number',
        prompt: `${k} people are chosen unordered from ${n} people (equally likely). What is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(total) }],
        explain: `|S| = ${Cn(n, k)} = <b>${fmtI(total)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `How many selections contain <b>no married couple</b> (event N)? (First choose which ${k} couples are represented, then choose 1 person from each.)`,
        fields: [{ label: '|N|', answer: F(fav) }],
        hint: `${Cn(c, k)} · 2<sup>${k}</sup>.`,
        explain: `First choose ${k} of the ${c} couples: ${Cn(c, k)} = ${K.C(c, k)}; then 1 of 2 people from each chosen couple: 2<sup>${k}</sup> = ${K.pow(2, k)}. |N| = <b>${fmtI(fav)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `What is <b>P(N)</b> = 2<sup>${k}</sup>·${Cn(c, k)} / ${Cn(n, k)}? ${probNote(p)}`,
        fields: [fld('P(N)', p)],
        explain: `P(N) = ${fmtI(fav)}/${fmtI(total)} = <b>${pTxt(p)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `Find the same probability by <b>ordered</b> selection: ${k} people are chosen in order. What are |S<sub>s</sub>| = P(${n}, ${k}) and |N<sub>s</sub>| = 2<sup>${k}</sup>·P(${c}, ${k})? ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(ordTotal) }, { label: '|N<sub>s</sub>|', answer: F(ordFav) }],
        hint: 'P(n, r) = n(n−1)···(n−r+1).',
        explain: `|S<sub>s</sub>| = <b>${fmtI(ordTotal)}</b>, |N<sub>s</sub>| = ${K.pow(2, k)}·${K.P(c, k)} = <b>${fmtI(ordFav)}</b>; ratio ${pTxt(p)} — same as the unordered method (Week 2 p.84–86).`,
      },
      {
        kind: 'number',
        prompt: `What is the probability that the ${k} chosen people include <b>at least one married couple</b>? ${probNote(pc)}`,
        fields: [fld('P(at least 1 couple)', pc)],
        hint: 'P(N<sup>c</sup>) = 1 − P(N).',
        explain: `P(N<sup>c</sup>) = 1 − ${pTxt(p)} = <b>${pTxt(pc)}</b>.`,
        viz: tbl,
      },
    ];
    return {
      title: opts.notes ? '10 married couples, 5 people (Week 2 p.84–86)' : `${k} people from ${c} married couples`,
      statement: `<p>From a group of ${n} people consisting of ${c} married couples, <b>${k}</b> people are chosen at random. What is the probability that <b>no two of them are married to each other</b> (all unrelated)?${opts.notes ? ' <span class="muted">(Week 2 p.84–86; answer in notes is 2<sup>5</sup>·C(10,5)/C(20,5))</span>' : ''}</p>`,
      viz: tbl,
      steps,
      data: { kind: 'couples', c, k, total, fav, p, ordTotal, ordFav, pc },
      solution: `P(N) = 2<sup>${k}</sup>·${Cn(c, k)}/${Cn(n, k)} = ${fmtI(fav)}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  PT.registerDrill({
    id: 'equally-likely',
    topic: '2.3',
    title: 'Equally likely sample spaces',
    description: 'P(E) = |E|/|S|: drawing from an urn, committee selection, sum of two dice, k people from married couples. Solve each problem using both unordered (combinations) and ordered approaches.',
    options: [
      kindOpt([{ value: 'urn', label: 'Urn' }, { value: 'committee', label: 'Committee' }, { value: 'dice', label: 'Two dice' }, { value: 'couples', label: 'Married couples' }]),
      { key: 'notes', label: 'Use lecture notes example (urn 6W5B, committee 6M9W, 10 couples, sum=7)', type: 'checkbox', default: false },
    ],
    genHyper,
    genDiceSum,
    genCouples,
    NOTES: { urn: HYPER_NOTES[0], committee: HYPER_NOTES[1], couples: { c: 10, k: 5 }, dice: { s: 7 } },
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['urn', 'committee', 'dice', 'couples']);
      if (kind === 'urn' || kind === 'committee') return buildHyper(rng, opts, kind);
      return kind === 'dice' ? buildDiceSum(rng, opts) : buildCouples(rng, opts);
    },
  });

  // ====================================================================================================================
  // 4) birthday-matching  (2.3)
  // ====================================================================================================================
  function genBirthday(rng, opts) {
    if (opts.notes) return { D: 365, n: 23 };
    for (let t = 0; t < 500; t++) {
      const D = rng.pick([10, 12, 15, 20, 24, 30, 365, 365]);
      const n = D === 365 ? rng.int(3, 12) : rng.int(3, Math.min(10, D - 1));
      let p = F(1);
      for (let i = 0; i < n; i++) p = p.mul(frac(D - i, D));
      if (p.lt(frac(3, 100)) || p.gt(frac(199, 200))) continue;
      return { D, n };
    }
    throw new Error('no suitable birthday example found');
  }
  function birthdayNone(D, n) {
    const closed = frac(K.P(D, n), K.pow(D, n));
    let seq = F(1);
    for (let i = 0; i < n; i++) seq = seq.mul(frac(D - i, D));
    if (!closed.eq(seq)) throw new Error('birthday: two methods mismatch');
    if (Math.pow(D, n) <= 30000) { // enumeration
      let all = 0, good = 0;
      const tot = Math.pow(D, n);
      for (let x = 0; x < tot; x++) {
        let y = x; const seen = new Set();
        for (let i = 0; i < n; i++) { seen.add(y % D); y = Math.floor(y / D); }
        all++; if (seen.size === n) good++;
      }
      if (!frac(good, all).eq(closed)) throw new Error('birthday: enumeration mismatch');
    }
    return closed;
  }
  function derangements(N) {
    return cached(`der${N}`, () => {
      let c = 0;
      K.enumPerms(Array.from({ length: N }, (_, i) => i), (p) => { if (p.every((v, i) => v !== i)) c++; });
      return c;
    });
  }
  function hatP(N) {
    let s = F(0);
    for (let i = 0; i <= N; i++) s = s.add(frac(i % 2 ? -1 : 1, bigF(i)));
    return s;
  }
  function genHats(rng, opts) {
    return { N: opts.notes ? 5 : rng.int(3, 7) };
  }

  function buildBirthday(rng, opts) {
    const { D, n } = genBirthday(rng, opts);
    const pNone = birthdayNone(D, n);
    const pMatch = F(1).sub(pNone);
    const total = K.pow(D, n), fav = K.P(D, n);
    const askCounts = total <= 1000000000n;
    // n50 = smallest n with P(match) >= 1/2
    let n50 = 1, pp = F(1), prev = F(1);
    while (true) { prev = pp; pp = pp.mul(frac(D - n50 + 1, D)); if (F(1).sub(pp).ge(frac(1, 2))) break; n50++; if (n50 > D + 1) throw new Error('birthday: n50'); }
    const cap = Math.min(D, Math.max(n, n50) + 3, 30);
    const labels = [], vals = [];
    let q = F(1);
    for (let m = 1; m <= cap; m++) { q = q.mul(frac(D - m + 1, D)); if (m >= 2) { labels.push(String(m)); vals.push(F(1).sub(q).toNumber()); } }
    const hl = [];
    labels.forEach((l, i) => { if (+l === n || +l === n50) hl.push(i); });
    const bars = { type: 'bars', labels, values: vals, highlight: hl, decimals: 2, yLabel: 'P(at least one match)', caption: `${D} days, n people: match probability (highlighted: n = ${n} and smallest n with P ≥ ½)` };
    const prodTxt = n <= 5 ? Array.from({ length: n }, (_, i) => `${D - i}`).join(' · ') : `${D} · ${D - 1} ··· ${D - n + 1}`;
    const pTwo = frac(1, D);
    const steps = [];
    if (askCounts) {
      steps.push({
        kind: 'number',
        prompt: `Each person’s birthday is one of ${D} days; the ordered list of ${n} birthdays is an equally likely outcome. What are the sample space size <b>|S|</b> and the size <b>|E|</b> of the event “all different”? ${intNote}`,
        fields: [{ label: '|S|', answer: F(total) }, { label: '|E|', answer: F(fav) }],
        hint: `|S| = ${D}<sup>${n}</sup>; |E| = ${D}·${D - 1}···${D - n + 1} (people pick distinct days in turn).`,
        explain: `|S| = ${D}<sup>${n}</sup> = <b>${fmtI(total)}</b>; |E| = ${prodTxt} = P(${D}, ${n}) = <b>${fmtI(fav)}</b>.`,
        viz: bars,
      });
    } else {
      steps.push({
        kind: 'info',
        prompt: `${n} people, ${D} days: |S| = ${D}<sup>${n}</sup> ≈ ${bigSci(total)} and “all different” has size |E| = ${D}·${D - 1}···${D - n + 1} ≈ ${bigSci(fav)}. Since the counts are huge, we compute the probability directly (Week 2 p.92–93: (365)(364)···(365−n+1)/(365)<sup>n</sup>).`,
        viz: bars,
      });
    }
    steps.push(
      {
        kind: 'number',
        prompt: `What is the probability that <b>no two people share the same birthday</b>? ${probNote(pNone)}`,
        fields: [fld('P(all different)', pNone)],
        hint: `P = ${D}·${D - 1}···${D - n + 1} / ${D}<sup>${n}</sup>.`,
        explain: `P(all different) = ${prodTxt} / ${D}<sup>${n}</sup> = <b>${pTxt(pNone)}</b>. (The product form ∏<sub>i=0</sub><sup>${n - 1}</sup> (1 − i/${D}) gives the same value.)`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `What is the probability that at least two people have the <b>same</b> birthday? ${probNote(pMatch)}`,
        fields: [fld('P(match)', pMatch)],
        hint: 'Complement: 1 − P(all different).',
        explain: `P(at least one match) = 1 − P(all different) = 1 − ${approx(pNone)} = <b>${pTxt(pMatch)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Quick check: if there were only <b>n = 2</b> people (${D} days), what would be the probability they share a birthday? ${probNote(pTwo)}`,
        fields: [fld('P(n = 2)', pTwo)],
        hint: 'Formula: 1 − D(D−1)/D² = 1/D.',
        explain: `1 − ${D}·${D - 1}/${D}<sup>2</sup> = 1 − ${D - 1}/${D} = <b>${pTxt(pTwo)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `We want the match probability to be <b>at least ½</b>. What is the smallest number of people (n) required? (P(match) increases with n.) ${intNote}`,
        fields: [{ label: 'n', answer: F(n50) }],
        hint: `Compute P(all different) = ∏(1 − i/${D}) for n = 2, 3, … until it drops below ½.`,
        explain: `For n = ${n50 - 1}, P(match) = ${approx(F(1).sub(prev))} &lt; ½; for n = ${n50}, P(match) = ${approx(F(1).sub(pp))} ≥ ½. Answer: <b>${n50}</b>${D === 365 ? ' (the famous “23 people” result — much smaller than intuition suggests)' : ''}.`,
        viz: bars,
      },
    );
    return {
      title: opts.notes ? `Birthday problem (Week 2 p.92–93, n = ${n})` : `Birthday problem (${D} days, ${n} people)`,
      statement: `<p>There are <b>${n}</b> people in a room. All <b>${D}</b> days of the year are equally likely ${D === 365 ? '(ignoring February 29)' : '(a small “year”)'}. What is the probability that no two people have the same birthday?${opts.notes ? ' <span class="muted">(Week 2 p.92–93: general formula (365)(364)···(365−n+1)/(365)<sup>n</sup>; numerical example n = 23 is not in the lecture notes)</span>' : ''}</p>
        <p class="muted">Ordered sample space: each person’s birthday (D<sup>n</sup> equally likely outcomes).</p>`,
      viz: bars,
      steps,
      data: { kind: 'birthday', D, n, pNone, pMatch, n50 },
      solution: `P(all different) = ${prodTxt}/${D}<sup>${n}</sup> = ${pTxt(pNone)}; P(match) = ${pTxt(pMatch)}.`,
    };
  }

  function buildHats(rng, opts) {
    const { N } = genHats(rng, opts);
    const pNone = hatP(N);
    const dN = derangements(N);
    const nf = bigF(N);
    // method 1: Σ(−1)^k/k!; method 2: count of fixed-point-free permutations
    if (!frac(dN, nf).eq(pNone)) throw new Error('hats: enumeration mismatch');
    // P(union) = Σ_{k=1}^N (−1)^{k+1}/k!
    let pu = F(0);
    for (let k = 1; k <= N; k++) pu = pu.add(frac(k % 2 ? 1 : -1, bigF(k)));
    if (!pu.add(pNone).eq(F(1))) throw new Error('hats: union');
    const kk = rng.int(2, 3);
    const p2 = frac(bigF(N - kk), nf); // P(E_i1…E_ik) = (N−k)!/N!
    const sk = frac(K.C(N, kk) * bigF(N - kk), nf); // = 1/k!
    if (!sk.eq(frac(1, bigF(kk)))) throw new Error('hats: Σ P(E…E) ≠ 1/k!');
    const bv = [], bl = [];
    for (let m = 2; m <= 8; m++) { bl.push(`N=${m}`); bv.push(hatP(m).toNumber()); }
    const bars = { type: 'bars', labels: bl, values: bv, highlight: [N - 2], decimals: 4, yLabel: 'P(no one gets own hat)', caption: 'As N grows, the probability rapidly converges to 1/e ≈ 0.3679' };
    const termsTxt = Array.from({ length: N + 1 }, (_, i) => (i === 0 ? '1' : `${i % 2 ? '−' : '+'} 1/${i}!`)).join(' ');
    const steps = [
      {
        kind: 'number',
        prompt: `${N} men throw their hats in the center and each randomly selects one. If an outcome is the ${N}-tuple listing the hat number selected by man i, what is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(nf) }],
        hint: `Assignments of ${N} hats to ${N} men = permutations.`,
        explain: `|S| = ${N}! = <b>${fmtI(nf)}</b> (all equally likely).`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Let E<sub>i</sub> = “man i selects his own hat”. What is the probability <b>P(E<sub>i1</sub>···E<sub>i${kk}</sub>)</b> = (N − ${kk})!/N! that a specified group of ${kk} men all select their own hats? ${probNote(p2)}`,
        fields: [fld(`P(E<sub>i1</sub>···E<sub>i${kk}</sub>)`, p2)],
        hint: `The remaining ${N - kk} men can take the remaining ${N - kk} hats in (${N - kk})! ways.`,
        explain: `Favorable outcomes: (${N} − ${kk})! = ${fmtI(bigF(N - kk))}; P = ${fmtI(bigF(N - kk))}/${fmtI(nf)} = <b>${pTxt(p2)}</b> (Week 2 p.96: P(E<sub>i1</sub>···E<sub>in</sub>) = (N−n)!/N!).`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `Sum these ${kk}-fold intersection probabilities over <b>all ${Cn(N, kk)} choices</b> of ${kk} men: what is Σ<sub>i1&lt;···&lt;i${kk}</sub> P(E<sub>i1</sub>···E<sub>i${kk}</sub>)? ${probNote(sk)}`,
        fields: [fld('sum', sk)],
        hint: `There are ${Cn(N, kk)} terms, each equal to (N−${kk})!/N!.`,
        explain: `${Cn(N, kk)}·(${N - kk})!/${N}! = <b>${pFr(sk)}</b> = 1/${kk}! (independent of N!) (Week 2 p.97).`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `By inclusion–exclusion, what is the probability that <b>at least one man gets his own hat</b>, P(∪E<sub>i</sub>) = 1 − 1/2! + 1/3! − ··· + (−1)<sup>N+1</sup>/N! (for N = ${N})? ${probNote(pu)}`,
        fields: [fld('P(∪E<sub>i</sub>)', pu)],
        hint: `Sum the terms as exact fractions: ${Array.from({ length: N }, (_, i) => `${i % 2 ? '−' : '+'} 1/${i + 1}!`).join(' ')}.`,
        explain: `Σ<sub>k=1</sub><sup>${N}</sup> (−1)<sup>k+1</sup>/k! = ${Array.from({ length: N }, (_, i) => `${i % 2 ? '−' : '+'} 1/${i + 1}!`).join(' ').replace(/^\+ /, '')} = <b>${pTxt(pu)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `What is the probability that <b>none of the men gets his own hat</b>? ${probNote(pNone)}`,
        fields: [fld('P(no match)', pNone)],
        hint: '1 − P(∪E<sub>i</sub>) = Σ<sub>k=0</sub><sup>N</sup> (−1)<sup>k</sup>/k!.',
        explain: `P = 1 − P(∪E<sub>i</sub>) = 1 − ${pFr(pu)} = <b>${pTxt(pNone)}</b>. Direct formula: ${termsTxt}.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `How many <b>permutations</b> (derangements) have no man getting his own hat, D<sub>${N}</sub> = N!·P? ${intNote}`,
        fields: [{ label: `D<sub>${N}</sub>`, answer: F(dN) }],
        hint: 'D<sub>N</sub> = N! × P(no match).',
        explain: `D<sub>${N}</sub> = ${N}!·${pFr(pNone)} = ${fmtI(nf)}·${pFr(pNone)} = <b>${dN}</b>. (Scanning all ${fmtI(nf)} permutations directly also gives ${dN} derangements.)`,
        viz: bars,
      },
      mcq('As N grows large, what does the probability that “no one gets his own hat” approach?', '1/e ≈ 0.3679', ['0 (as N grows, a match becomes inevitable)', '1/2', '1 (matches become increasingly rare)'],
        'Σ(−1)<sup>k</sup>/k! is the partial sum of the Taylor series for e<sup>−1</sup>; even for N = 5 it is 0.3667. The probability barely depends on N.', { hint: 'Recall e<sup>x</sup> = Σ x<sup>k</sup>/k! at x = −1.' }),
    ];
    return {
      title: opts.notes ? `Matching problem (hats) (Week 2 p.94–97, N = ${N})` : `Matching problem (hats) · N = ${N}`,
      statement: `<p><b>${N}</b> men throw their hats in the center of a room; the hats are mixed up and each man randomly selects one. What is the probability that <b>none of the men selects his own hat</b>?${opts.notes ? ' <span class="muted">(Week 2 p.94–97; numerical example N = 5 is not in the lecture notes)</span>' : ''}</p>
        <p class="muted">General result: Σ<sub>i=0</sub><sup>N</sup> (−1)<sup>i</sup>/i!. We build the solution via inclusion–exclusion.</p>`,
      viz: bars,
      steps,
      data: { kind: 'hats', N, pNone, pu, dN, nf: nf, kk, p2, sk },
      solution: `P(no one gets own hat) = ${termsTxt} = ${pTxt(pNone)}; D<sub>${N}</sub> = ${dN}.`,
    };
  }

  PT.registerDrill({
    id: 'birthday-matching',
    topic: '2.3',
    title: 'Birthday and hat-matching problems',
    description: 'No shared birthday among n people D(D−1)···(D−n+1)/D<sup>n</sup> (exact fraction) and the N-hat matching problem Σ(−1)<sup>k</sup>/k!. Verified by enumeration.',
    options: [
      kindOpt([{ value: 'birthday', label: 'Birthday' }, { value: 'hats', label: 'Hats (matching)' }]),
      { key: 'notes', label: 'Use lecture notes formula (birthday n = 23 · hats N = 5)', type: 'checkbox', default: false },
    ],
    genBirthday,
    birthdayNone,
    genHats,
    hatP,
    derangements,
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['birthday', 'hats']);
      return kind === 'birthday' ? buildBirthday(rng, opts) : buildHats(rng, opts);
    },
  });

  // ====================================================================================================================
  // 5) classic-prob  (2.4)
  // ====================================================================================================================
  // ---- rooks
  function rookDP(n) { // number of non-attacking placements of n rooks on n×n board (row-by-row DP; "≤ 1 per row, ≤ 1 per col")
    const memoDP = new Map();
    const pc = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
    const rec = (r, mask) => {
      if (r === n) return pc(mask) === n ? 1 : 0;
      const key = r * 4096 + mask;
      if (memoDP.has(key)) return memoDP.get(key);
      let t = rec(r + 1, mask);
      for (let c = 0; c < n; c++) if (!((mask >> c) & 1)) t += rec(r + 1, mask | (1 << c));
      memoDP.set(key, t);
      return t;
    };
    return rec(0, 0);
  }
  function rookBrute(n) { // scan all C(n², n) placements
    return cached(`rook${n}`, () => {
      let good = 0, total = 0;
      K.enumSubsets(n * n, n, (s) => {
        total++;
        let rm = 0, cm = 0, ok = true;
        for (const x of s) {
          const r = 1 << Math.floor(x / n), c = 1 << (x % n);
          if ((rm & r) || (cm & c)) { ok = false; break; }
          rm |= r; cm |= c;
        }
        if (ok) good++;
      });
      return { good, total };
    });
  }
  function genRooks(rng, opts) {
    const n = opts.notes ? 8 : rng.int(3, 5);
    const total = K.C(n * n, n), good = bigF(n);
    if (BigInt(rookDP(n)) !== good) throw new Error('rooks: DP mismatch');
    const ordTotal = K.P(n * n, n), ordGood = bigF(n) ** 2n;
    if (!frac(ordGood, ordTotal).eq(frac(good, total))) throw new Error('rooks: ordered method mismatch');
    if (n <= 5) {
      const b = rookBrute(n);
      if (BigInt(b.total) !== total || BigInt(b.good) !== good) throw new Error('rooks: enumeration mismatch');
    }
    return { n, total, good, ordTotal, ordGood, p: frac(good, total) };
  }
  function buildRooks(rng, opts) {
    const r = genRooks(rng, opts);
    const { n, total, good, ordTotal, ordGood, p } = r;
    const perm = rng.shuffle(Array.from({ length: n }, (_, i) => i));
    const board = {
      type: 'matrix',
      caption: `${n}×${n} board: a non-attacking placement (one rook per row and column)`,
      corner: '',
      colLabels: Array.from({ length: n }, (_, i) => i + 1),
      rowLabels: Array.from({ length: n }, (_, i) => i + 1),
      cells: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (perm[i] === j ? '♖' : ''))),
      cls: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (perm[i] === j ? 'hl' : ''))),
    };
    const steps = [
      {
        kind: 'number',
        prompt: `${n} rooks are placed at random on <b>${n} distinct squares</b> of an ${n}×${n} board (${n * n} squares; every ${n}-square subset equally likely). What is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(total) }],
        hint: `Choose ${n} squares out of ${n * n}.`,
        explain: `|S| = ${Cn(n * n, n)} = <b>${fmtI(total)}</b>.`,
        viz: board,
      },
      {
        kind: 'number',
        prompt: `For no rook to capture another, there must be <b>exactly one rook in each row and each column</b>. How many such placements <b>|E|</b> exist? (${n} columns for row 1, ${n - 1} left for row 2, …)`,
        fields: [{ label: '|E|', answer: F(good) }],
        hint: `${n}·${n - 1}···2·1.`,
        explain: `Choosing a column row by row: ${Array.from({ length: n }, (_, i) => n - i).join('·')} = ${n}! = <b>${fmtI(good)}</b> (permutation matrices). ${n <= 5 ? `Scanning all ${fmtI(total)} placements also yields ${fmtI(good)} valid ones.` : 'Row-by-row DP yields the same count.'}`,
        viz: board,
      },
      {
        kind: 'number',
        prompt: `What is <b>P(E)</b> = |E| / |S|? ${probNote(p)}`,
        fields: [fld('P(E)', p)],
        hint: `${n}! / ${Cn(n * n, n)}.`,
        explain: `P(E) = ${fmtI(good)}/${fmtI(total)} = <b>${pTxt(p)}</b>${n === 8 ? ' (8 rooks on a chessboard: about 9.1·10<sup>−6</sup>, virtually impossible)' : ''}.`,
        viz: board,
      },
    ];
    if (n <= 5) {
      steps.push({
        kind: 'number',
        prompt: `Find the same probability by <b>ordered</b> placement: rooks are placed one by one on distinct squares. What are |S<sub>s</sub>| = P(${n * n}, ${n}) and the favorable ordered placements |E<sub>s</sub>| = ${n * n}·${(n - 1) * (n - 1)}···1 = (${n}!)<sup>2</sup>? ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(ordTotal) }, { label: '|E<sub>s</sub>|', answer: F(ordGood) }],
        hint: '1st rook: n² squares; 2nd rook: excluding that row/col leaves (n−1)² squares; …',
        explain: `|S<sub>s</sub>| = ${fmtI(ordTotal)}; |E<sub>s</sub>| = ${Array.from({ length: n }, (_, i) => `${n - i}<sup>2</sup>`).join('·')} = ${fmtI(ordGood)}; ratio ${pTxt(p)} (identical).`,
      });
    } else {
      steps.push({
        kind: 'info',
        prompt: `Ordered approach: P = (8·8)(7·7)···(1·1) / (64·63···57) = (8!)<sup>2</sup>/P(64, 8) = ${fmtI(ordGood)}/${fmtI(ordTotal)} = ${pTxt(p)} — same as the unordered result (Ross, Example 5i).`,
      });
    }
    steps.push(mcq(`In general, for n rooks on an n×n board, what is the probability that none can take another?`, `n! / C(n<sup>2</sup>, n)`, [`(n!)<sup>2</sup> / C(n<sup>2</sup>, n)`, `n! / n<sup>n</sup>`, `n<sup>n</sup> / C(n<sup>2</sup>, n)`],
      `There are n! valid placements (permutation matrices) out of C(n², n) total placements. For n = ${n}, ${n}!/${Cn(n * n, n)} = ${pTxt(p)}.`, { hint: 'Numerator: one column per row; denominator: choosing n squares out of n².' }));
    return {
      title: opts.notes ? '8 rooks on a chessboard (Example 6, Week 2 p.103)' : `${n} rooks on an ${n}×${n} board`,
      statement: `<p>${n} rooks (identical pieces) are placed at random on an ${n}×${n} board. What is the probability that none of them can <b>take (capture)</b> another? (No row or column contains more than one rook.)${opts.notes ? ' <span class="muted">(Example 6: 8 rooks on a chessboard; solution not in the lecture notes, standard Ross solution)</span>' : ''}</p>`,
      viz: board,
      steps,
      data: { kind: 'rooks', n, total, good, p },
      solution: `P = ${n}!/${Cn(n * n, n)} = ${fmtI(good)}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  // ---- playing cards (blackjack and similar)
  const DECK = [];
  for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) DECK.push({ r, s });
  // rank 0 = Ace, 9..12 = 10, J, Q, K (10-point cards)
  const CARDV = [
    { id: 'bj', desc: 'one is an <b>ace</b> and the other is a <b>10-point card</b> (10, J, Q, K) — blackjack', f: (x, y) => (x.r === 0 && y.r >= 9) || (y.r === 0 && x.r >= 9), fav: 64n, form: '4·16', formN: 4n * 16n },
    { id: 'aceking', desc: 'one is an <b>ace</b> and the other is a <b>king (K)</b>', f: (x, y) => (x.r === 0 && y.r === 12) || (y.r === 0 && x.r === 12), fav: 16n, form: '4·4', formN: 16n },
    { id: 'pair', desc: 'the two cards have the <b>same rank</b>', f: (x, y) => x.r === y.r, fav: 78n, form: `13·${Cn(4, 2)}`, formN: 13n * K.C(4, 2) },
    { id: 'suited', desc: 'the two cards are of the <b>same suit</b>', f: (x, y) => x.s === y.s, fav: 312n, form: `4·${Cn(13, 2)}`, formN: 4n * K.C(13, 2) },
    { id: 'twoaces', desc: 'both cards are <b>aces</b>', f: (x, y) => x.r === 0 && y.r === 0, fav: 6n, form: Cn(4, 2), formN: K.C(4, 2) },
    { id: 'faces', desc: 'both cards are <b>face cards</b> (J, Q, K)', f: (x, y) => x.r >= 10 && y.r >= 10, fav: 66n, form: Cn(12, 2), formN: K.C(12, 2) },
    { id: 'oneace', desc: '<b>at least one card is an ace</b>', f: (x, y) => x.r === 0 || y.r === 0, fav: 198n, form: `${Cn(52, 2)} − ${Cn(48, 2)}`, formN: K.C(52, 2) - K.C(48, 2) },
  ];
  function cardCount(v) {
    return cached(`card${v.id}`, () => {
      let all = 0n, good = 0n;
      for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) { all++; if (v.f(DECK[i], DECK[j])) good++; }
      return { all, good };
    });
  }
  function genCards(rng, opts) {
    const v = opts.notes ? CARDV[0] : rng.pick(CARDV);
    const e = cardCount(v);
    if (e.all !== K.C(52, 2) || e.good !== v.fav || v.formN !== v.fav) throw new Error('cards: enumeration/formula mismatch');
    const p = frac(v.fav, K.C(52, 2));
    const ordP = frac(2n * v.fav, 52n * 51n);
    if (!p.eq(ordP)) throw new Error('cards: ordered method mismatch');
    return { v, p, total: K.C(52, 2), fav: v.fav };
  }
  function buildCards(rng, opts) {
    const { v, p, total, fav } = genCards(rng, opts);
    const tbl = { type: 'matrix', caption: 'Counting', corner: '', colLabels: ['count'], rowLabels: ['All 2-card hands C(52, 2)', 'Favorable pairs', 'Ordered: all 52·51', 'Ordered: favorable (2 × favorable)'], cells: [[fmtI(total)], [fmtI(fav)], [fmtI(52n * 51n)], [fmtI(2n * fav)]], cls: [[''], ['hl'], [''], ['hl']] };
    const wrongRatio = frac(2n * fav, total);
    const steps = [
      {
        kind: 'number',
        prompt: `2 cards are drawn unordered from a standard 52-card deck (equally likely). What is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(total) }],
        explain: `|S| = ${Cn(52, 2)} = 52·51/2 = <b>${fmtI(total)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `Event: ${v.desc}. What is the number of favorable (unordered) pairs <b>|E|</b>?`,
        fields: [{ label: '|E|', answer: F(fav) }],
        hint: v.id === 'bj' ? 'One ace (4 choices) and one 10-point card (16 choices).' : `Formula: ${v.form}.`,
        explain: `|E| = ${v.form} = <b>${fav}</b>${v.id === 'bj' ? ' (4 aces × 16 ten-point cards: 4 each of 10, J, Q, K)' : ''}. Scanning all ${fmtI(total)} pairs directly also gives ${fav} favorable pairs.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `What is <b>P(E)</b>? ${probNote(p)}`,
        fields: [fld('P(E)', p)],
        hint: '|E| / |S|, simplify.',
        explain: `P(E) = ${fav}/${fmtI(total)} = <b>${pTxt(p)}</b>.`,
        viz: tbl,
      },
      {
        kind: 'number',
        prompt: `Find the same probability using two <b>ordered</b> cards: what are |S<sub>s</sub>| = 52·51 and |E<sub>s</sub>| (favorable ordered pairs; each unordered pair occurs in two orders)? ${intNote}`,
        fields: [{ label: '|S<sub>s</sub>|', answer: F(52n * 51n) }, { label: '|E<sub>s</sub>|', answer: F(2n * fav) }],
        hint: v.id === 'bj' ? 'First card ace, second 10-point: 4·16; reverse order: 16·4. Total 2·4·16.' : '|E<sub>s</sub>| = 2·|E|.',
        explain: `|S<sub>s</sub>| = <b>2652</b>, |E<sub>s</sub>| = 2·${fav} = <b>${2n * fav}</b>; ratio ${2n * fav}/2652 = ${pTxt(p)} (identical).`,
        viz: tbl,
      },
      mcq(`Why is the calculation “${2n * fav}/${fmtI(total)} = ${pTxt(wrongRatio)}” wrong?`, `The numerator (${2n * fav}) is counted as ordered while the denominator (${fmtI(total)}) is unordered; both must use the same sample space: ${2n * fav}/2652 or ${fav}/${fmtI(total)}`, [`Because the numerator is too large and could exceed 1; the only check needed is comparing numerator to denominator`, `The unordered denominator C(52, 2) cannot be used here; the denominator must always be 52·51`, `There is no error: an ordered numerator and an unordered denominator can always be combined`],
        `Probability = (favorable outcomes)/(total outcomes), and both must be counted in the <i>same</i> sample space: either unordered ${fav}/${fmtI(total)} or ordered ${2n * fav}/2652. Mixing them inflates the result by a factor of 2.`, { hint: 'Numerator and denominator must be of the same type (ordered or unordered).' }),
    ];
    return {
      title: v.id === 'bj' ? 'Blackjack (Example 7, Week 2 p.104)' : 'Drawing two cards',
      statement: `<p>Two cards are drawn at random from a standard 52-card deck. ${v.id === 'bj' ? 'What is the probability that they form a <b>blackjack</b>? (One is an ace and the other is a 10, J, Q, or K.)' : `Event: ${v.desc}. What is its probability?`}${opts.notes ? ' <span class="muted">(Example 7: solution not in the lecture notes, standard solution)</span>' : ''}</p>`,
      viz: tbl,
      steps,
      data: { kind: 'cards', id: v.id, total, fav, p },
      solution: `P = ${v.form}/${Cn(52, 2)} = ${fav}/${fmtI(total)} = ${pTxt(p)}.`,
    };
  }

  // ---- shoes
  function shoeHist(c, m) {
    return cached(`shoe${c},${m}`, () => {
      const hist = new Array(Math.floor(m / 2) + 1).fill(0);
      const cnt = new Array(c).fill(0);
      const rec = (start, left, pairs) => {
        if (left === 0) { hist[pairs]++; return; }
        for (let x = start; x <= 2 * c - left; x++) {
          const q = x >> 1;
          cnt[q]++;
          rec(x + 1, left - 1, pairs + (cnt[q] === 2 ? 1 : 0));
          cnt[q]--;
        }
      };
      rec(0, m, 0);
      return hist;
    });
  }
  function genShoes(rng, opts) {
    for (let t = 0; t < 500; t++) {
      const c = opts.notes ? 10 : rng.pick([4, 5, 6, 7, 8, 10]);
      const m = opts.notes ? 8 : rng.int(3, Math.min(c, 8));
      if (K.C(2 * c, m) > 130000n) continue;
      const total = K.C(2 * c, m);
      const none = K.C(c, m) * K.pow(2, m);
      const one = BigInt(c) * K.C(c - 1, m - 2) * K.pow(2, m - 2);
      const h = shoeHist(c, m);
      if (BigInt(h.reduce((a, b) => a + b, 0)) !== total || BigInt(h[0]) !== none || BigInt(h[1]) !== one) throw new Error('shoes: enumeration mismatch');
      const pa = frac(none, total), pb = frac(one, total);
      if (!opts.notes && (pa.lt(frac(1, 50)) || pa.gt(frac(9, 10)) || pb.lt(frac(1, 50)) || pb.gt(frac(9, 10)))) continue;
      return { c, m, total, none, one, pa, pb, hist: h };
    }
    throw new Error('no suitable shoe example found');
  }
  function buildShoes(rng, opts) {
    const g = genShoes(rng, opts);
    const { c, m, total, none, one, pa, pb, hist } = g;
    const pAtLeast = F(1).sub(pa);
    const bars = { type: 'bars', labels: hist.map((_, i) => `${i} ${i === 1 ? 'pair' : 'pairs'}`), values: hist.map((x) => Number(x) / Number(total)), highlight: [0, 1], decimals: 3, caption: `Number of complete pairs in ${m} shoes (highlighted: 0 and 1)` };
    const steps = [
      {
        kind: 'number',
        prompt: `From ${c} pairs (${2 * c} individual shoes), ${m} shoes are chosen at random (unordered, equally likely). What is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(total) }],
        explain: `|S| = ${Cn(2 * c, m)} = <b>${fmtI(total)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `(a) How many selections yield <b>no complete pair</b>? (One shoe from each of ${m} different pairs.)`,
        fields: [{ label: '|E<sub>0</sub>|', answer: F(none) }],
        hint: `Choose ${m} of the ${c} pairs, and from each chosen pair pick 1 of the 2 shoes: ${Cn(c, m)}·2<sup>${m}</sup>.`,
        explain: `|E<sub>0</sub>| = ${Cn(c, m)}·2<sup>${m}</sup> = ${K.C(c, m)}·${K.pow(2, m)} = <b>${fmtI(none)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `What is <b>P(no complete pair)</b>? ${probNote(pa)}`,
        fields: [fld('P(a)', pa)],
        explain: `${fmtI(none)}/${fmtI(total)} = <b>${pTxt(pa)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `(b) How many selections yield <b>exactly 1 complete pair</b>? (First choose which pair is complete; the remaining ${m - 2} shoes come from ${m - 2} distinct pairs among the remaining ${c - 1} pairs.)`,
        fields: [{ label: '|E<sub>1</sub>|', answer: F(one) }],
        hint: `${c}·${Cn(c - 1, m - 2)}·2<sup>${m - 2}</sup>.`,
        explain: `|E<sub>1</sub>| = ${Cn(c, 1)}·${Cn(c - 1, m - 2)}·2<sup>${m - 2}</sup> = ${c}·${K.C(c - 1, m - 2)}·${K.pow(2, m - 2)} = <b>${fmtI(one)}</b>.`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `What is <b>P(exactly 1 complete pair)</b>? ${probNote(pb)}`,
        fields: [fld('P(b)', pb)],
        explain: `${fmtI(one)}/${fmtI(total)} = <b>${pTxt(pb)}</b>. (Scanning all ${fmtI(total)} selections gives the full distribution shown in the chart.)`,
        viz: bars,
      },
      {
        kind: 'number',
        prompt: `What is the probability of having <b>at least one complete pair</b>? ${probNote(pAtLeast)}`,
        fields: [fld('P(at least 1 pair)', pAtLeast)],
        hint: '1 − P(no complete pair).',
        explain: `1 − ${pTxt(pa)} = <b>${pTxt(pAtLeast)}</b>.`,
        viz: bars,
      },
    ];
    return {
      title: opts.notes ? `${c} pairs of shoes, ${m} shoes (Example 12, Week 2 p.109)` : `${m} shoes from ${c} pairs`,
      statement: `<p>A closet contains ${c} pairs of shoes. If <b>${m}</b> shoes are randomly selected, what is the probability that there will be (a) <b>no complete pair</b>, and (b) <b>exactly 1 complete pair</b>?${opts.notes ? ' <span class="muted">(Example 12: solution not in the lecture notes, standard solution)</span>' : ''}</p>`,
      viz: bars,
      steps,
      data: { kind: 'shoes', c, m, total, none, one, pa, pb, hist },
      solution: `(a) ${Cn(c, m)}·2<sup>${m}</sup>/${Cn(2 * c, m)} = ${pTxt(pa)}; (b) ${c}·${Cn(c - 1, m - 2)}·2<sup>${m - 2}</sup>/${Cn(2 * c, m)} = ${pTxt(pb)}.`,
    };
  }

  // ---- girl in i-th position
  function girlEnum(b, g) {
    return cached(`girl${b},${g}`, () => {
      const n = b + g;
      const by = new Array(n).fill(0); // by[i] = arrangements with a girl at position i
      let two = 0, all = 0;
      K.enumPerms(Array.from({ length: n }, (_, i) => i), (p) => {
        all++;
        for (let i = 0; i < n; i++) if (p[i] < g) by[i]++;
        if (p[0] < g && p[1] < g) two++;
      });
      return { all, by, two };
    });
  }
  function genGirl(rng, opts) {
    for (let t = 0; t < 400; t++) {
      const b = rng.int(2, 5), g = rng.int(2, 5);
      if (b + g > 7) continue;
      const n = b + g;
      const i = rng.int(1, n);
      const e = girlEnum(b, g);
      const p = frac(g, n);
      if (e.all !== Number(bigF(n)) || !e.by.every((x) => frac(x, e.all).eq(p))) throw new Error('girl: enumeration mismatch');
      const pTwo = frac(g * (g - 1), n * (n - 1));
      if (!frac(e.two, e.all).eq(pTwo)) throw new Error('girl: two-girl enumeration');
      const posAlt = frac(K.C(n - 1, g - 1), K.C(n, g)); // method 2: set of positions of girls
      if (!posAlt.eq(p)) throw new Error('girl: position method mismatch');
      return { b, g, n, i, p, pTwo };
    }
    throw new Error('no suitable boys/girls example found');
  }
  function buildGirl(rng, opts) {
    const { b, g, n, i, p, pTwo } = genGirl(rng, opts);
    const cells = [Array.from({ length: n }, (_, k) => (k + 1 === i ? '?' : '·'))];
    const row = { type: 'matrix', caption: `${n} positions (left to right); position ${i} highlighted`, corner: '', colLabels: Array.from({ length: n }, (_, k) => k + 1), cells, cls: [Array.from({ length: n }, (_, k) => (k + 1 === i ? 'hl' : ''))] };
    const steps = [
      {
        kind: 'number',
        prompt: `${b} boys and ${g} girls line up in random order; all ${n}! arrangements are equally likely. What is <b>|S|</b>?`,
        fields: [{ label: '|S|', answer: F(bigF(n)) }],
        explain: `|S| = ${n}! = <b>${fmtI(bigF(n))}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `How many arrangements |E| have a <b>girl in position ${i}</b>? (Pick a girl for position ${i}, then arrange the remaining ${n - 1} people.)`,
        fields: [{ label: '|E|', answer: F(BigInt(g) * bigF(n - 1)) }],
        hint: `${g}·${n - 1}!.`,
        explain: `|E| = ${g}·${n - 1}! = ${g}·${fmtI(bigF(n - 1))} = <b>${fmtI(BigInt(g) * bigF(n - 1))}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `What is <b>P(person in position ${i} is a girl)</b>? ${probNote(p)}`,
        fields: [fld('P', p)],
        hint: `${g}·${n - 1}! / ${n}!.`,
        explain: `P = ${g}·${n - 1}!/${n}! = ${g}/${n} = <b>${pTxt(p)}</b>. This does not depend on i (Example 10: g/(b+g)).`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `Second method: consider only the <b>set of positions</b> occupied by the girls. Choose ${g} positions out of ${n}: |S'| = ${Cn(n, g)}; selections where position ${i} goes to a girl: |E'| = ${Cn(n - 1, g - 1)}. What are |S'| and |E'|? ${intNote}`,
        fields: [{ label: "|S'|", answer: F(K.C(n, g)) }, { label: "|E'|", answer: F(K.C(n - 1, g - 1)) }],
        hint: `Reserve position ${i} for a girl, then choose the remaining ${g - 1} girl positions from ${n - 1} positions.`,
        explain: `|S'| = ${Cn(n, g)} = <b>${K.C(n, g)}</b>, |E'| = ${Cn(n - 1, g - 1)} = <b>${K.C(n - 1, g - 1)}</b>; ratio ${pTxt(p)} — same result.`,
        viz: row,
      },
      mcq(`Why is P(person in position ${i} is a girl) = g/(b+g) independent of i?`, 'Symmetry: each person appears in each position in equally many orderings, so the person at position i is equally likely to be any of the (b+g) people, of whom g are girls', [`As i increases, girls are used up in earlier positions, so the probability of a girl decreases later in the line`, `g/(b+g) only holds for position 1; for later positions, removing earlier people changes it to (g−1)/(b+g−1)`, `It equals g/(b+g) when i is odd, whereas when i is even the counts of girls and boys differ`],
        'Without knowing who is in earlier positions, every position plays the same symmetric role: the person in position i is equally likely to be any of the b+g people. (If earlier positions were known, the conditional probability would change; here nothing is given.)', { hint: 'No position is distinguished from any other.' }),
      {
        kind: 'number',
        prompt: `What is the probability that the <b>first two people in line are both girls</b>? ${probNote(pTwo)}`,
        fields: [fld('P', pTwo)],
        hint: `Ordered: ${g}·${g - 1}·${n - 2}! / ${n}!.`,
        explain: `Favorable orderings: ${g}·${g - 1}·${n - 2}!; P = ${g}·${g - 1}/(${n}·${n - 1}) = <b>${pTxt(pTwo)}</b> (scanning all ${fmtI(bigF(n))} permutations agrees).`,
        viz: row,
      },
    ];
    return {
      title: 'Girl at a given position in line (Example 10, Week 2 p.107)',
      statement: `<p>A group of ${b} boys and ${g} girls are lined up in a random order (each of the ${n}! orderings is equally likely). What is the probability that the person in <b>position ${i}</b> is a girl?${opts.notes ? ' <span class="muted">(Example 10: numerical values b, g are randomized)</span>' : ''}</p>`,
      viz: row,
      steps,
      data: { kind: 'girl', b, g, n, i, p, pTwo },
      solution: `P = ${g}/${n} = ${pTxt(p)} (same for every i: g/(b+g)).`,
    };
  }

  // ---- married couples sitting next to each other
  function rowEnum(c) {
    return cached(`row${c}`, () => {
      const n = 2 * c;
      let good = 0, all = 0;
      K.enumPerms(Array.from({ length: n }, (_, i) => i), (p) => {
        all++;
        let ok = true;
        for (let k = 0; k + 1 < n; k++) if ((p[k] >> 1) === (p[k + 1] >> 1)) { ok = false; break; }
        if (ok) good++;
      });
      return { good, all };
    });
  }
  function genRowCouples(rng, opts) {
    const c = opts.notes ? 4 : rng.int(3, 4);
    const n = 2 * c;
    const terms = [];
    let good = 0n;
    for (let k = 0; k <= c; k++) {
      const t = K.C(c, k) * K.pow(2, k) * bigF(n - k);
      terms.push(t);
      good += k % 2 ? -t : t;
    }
    const e = rowEnum(c);
    if (BigInt(e.all) !== bigF(n) || BigInt(e.good) !== good) throw new Error('row-couples: enumeration mismatch');
    return { c, n, terms, good, p: frac(good, bigF(n)) };
  }
  function buildRowCouples(rng, opts) {
    const { c, n, terms, good, p } = genRowCouples(rng, opts);
    const nf = bigF(n);
    const arr = rng.shuffle(Array.from({ length: n }, (_, i) => i));
    const lab = (x) => `${x & 1 ? 'W' : 'H'}${(x >> 1) + 1}`;
    const adj = arr.map((x, k) => (k + 1 < n && (arr[k + 1] >> 1) === (x >> 1)) || (k > 0 && (arr[k - 1] >> 1) === (x >> 1)));
    const row = { type: 'matrix', caption: `Sample seating (H = husband, W = wife; red = adjacent couple)`, corner: '', colLabels: arr.map((_, k) => k + 1), cells: [arr.map(lab)], cls: [adj.map((a) => (a ? 'm' : ''))] };
    const atLeast = good === nf ? 0n : nf - good;
    const pAt = F(1).sub(p);
    const sumTerms = terms.slice(1).reduce((s, t, i) => ((i + 1) % 2 ? s + t : s - t), 0n);
    if (sumTerms !== atLeast) throw new Error('row-couples: IE sum mismatch');
    const steps = [
      {
        kind: 'number',
        prompt: `${c} married couples (${n} people) sit in a row at random. What is <b>|S|</b> = ${n}!?`,
        fields: [{ label: '|S|', answer: F(nf) }],
        explain: `|S| = ${n}! = <b>${fmtI(nf)}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `Let A<sub>i</sub> = “couple i sits next to each other”. Let N<sub>k</sub> = Σ |all k chosen couples sit together| (summing over all ${Cn(c, 'k')} choices of k couples). Treat each adjacent couple as one block (2 internal orders): N<sub>k</sub> = ${Cn(c, 'k')}·2<sup>k</sup>·(${n} − k)!. Enter ${Array.from({ length: c }, (_, i) => `N<sub>${i + 1}</sub>`).join(', ')}. ${intNote}`,
        fields: terms.slice(1).map((t, i) => ({ label: `N<sub>${i + 1}</sub>`, answer: F(t) })),
        hint: `Grouping k couples leaves ${n} − k objects: (${n} − k)! orderings, with 2 orientations per block (2<sup>k</sup>) and C(${c}, k) ways to pick the k couples.`,
        explain: terms.slice(1).map((t, i) => `N<sub>${i + 1}</sub> = ${Cn(c, i + 1)}·2<sup>${i + 1}</sup>·${n - i - 1}! = <b>${fmtI(t)}</b>`).join('<br>'),
        viz: row,
      },
      {
        kind: 'number',
        prompt: `By inclusion–exclusion, how many seatings have at least one couple sitting together: |A<sub>1</sub> ∪ ··· ∪ A<sub>${c}</sub>| = N<sub>1</sub> − N<sub>2</sub> + N<sub>3</sub> − ···? ${intNote}`,
        fields: [{ label: '|∪A<sub>i</sub>|', answer: F(atLeast) }],
        hint: 'Signs alternate: +N₁ − N₂ + N₃ − …',
        explain: `${terms.slice(1).map((t, i) => `${i % 2 ? '−' : ''}${fmtI(t)}`).join(' + ').replace(/\+ −/g, '− ')} = <b>${fmtI(atLeast)}</b>.`,
        viz: row,
      },
      {
        kind: 'number',
        prompt: `What is the probability that <b>no husband sits next to his wife</b>? ${probNote(p)}`,
        fields: [fld('P', p)],
        hint: '1 − |∪A<sub>i</sub>|/n!.',
        explain: `P = (${fmtI(nf)} − ${fmtI(atLeast)})/${fmtI(nf)} = ${fmtI(good)}/${fmtI(nf)} = <b>${pTxt(p)}</b>. (Enumerating all ${fmtI(nf)} permutations gives the same ${fmtI(good)} valid seatings.)`,
        viz: row,
      },
      mcq(`Why is |A<sub>i</sub>| = 2·(${n} − 1)! for the event “couple i sits together”?`, `We treat the couple as a single block (${n} − 1 objects → (${n} − 1)! orderings) with 2 internal orders (husband–wife or wife–husband)`, [`When a couple sits together, the remaining ${n - 2} people are fixed and only the 2 internal orders are counted`, `Sitting together adds no restriction, so all ${n}! orderings are counted without an extra factor`, `Grouping the couple leaves ${n - 2} people outside, giving (${n} − 2)! orderings with no extra factor`],
        `One block = 1 object → ${n} − 1 objects total, (${n} − 1)! arrangements; inside the block the two spouses arrange in 2! = 2 ways. Thus |A<sub>i</sub>| = 2·(${n} − 1)!.`, { hint: 'Treat the two people sitting together as a single unit.' }),
    ];
    return {
      title: opts.notes ? '4 married couples in a row (Example 13, Week 3 p.28)' : `${c} married couples in a row`,
      statement: `<p>${c} married couples are seated at random in a row (all ${n}! seatings are equally likely). What is the probability that <b>no husband sits next to his wife</b>?${opts.notes ? ' <span class="muted">(Example 13: solution not in the lecture notes, standard solution via inclusion–exclusion)</span>' : ''}</p>`,
      viz: row,
      steps,
      data: { kind: 'row-couples', c, n, terms, good, p, atLeast },
      solution: `P = Σ<sub>k=0</sub><sup>${c}</sup> (−1)<sup>k</sup>${Cn(c, 'k')}·2<sup>k</sup>(${n}−k)!/${n}! = ${fmtI(good)}/${fmtI(nf)} = ${pTxt(p)}.`,
    };
  }

  PT.registerDrill({
    id: 'classic-prob',
    topic: '2.4',
    title: 'Classic probability problems (Ross)',
    description: 'Rooks (n!/C(n²,n)), blackjack and two-card draws, shoes (no pair / exact 1 pair), girl at position i in line, married couples in a row. Verified by formula and enumeration.',
    options: [
      kindOpt([{ value: 'rooks', label: 'Rooks' }, { value: 'cards', label: 'Blackjack / playing cards' }, { value: 'shoes', label: 'Shoes' }, { value: 'girl', label: 'Girl in line' }, { value: 'row', label: 'Couples in a row' }]),
      { key: 'notes', label: 'Use lecture notes example (Examples 6, 7, 12, 13)', type: 'checkbox', default: false },
    ],
    genRooks,
    genCards,
    genShoes,
    genGirl,
    genRowCouples,
    rookDP,
    rookBrute,
    NOTES: { rooks: { n: 8 }, cards: { id: 'bj', p: frac(32, 663) }, shoes: { c: 10, m: 8 }, row: { c: 4, p: frac(12, 35) } },
    generate(rng, opts) {
      opts = opts || {};
      const kind = pickKind(rng, opts, ['rooks', 'cards', 'shoes', 'girl', 'row'], ['rooks', 'cards', 'shoes', 'row']);
      switch (kind) {
        case 'rooks': return buildRooks(rng, opts);
        case 'cards': return buildCards(rng, opts);
        case 'shoes': return buildShoes(rng, opts);
        case 'girl': return buildGirl(rng, opts);
        default: return buildRowCouples(rng, opts);
      }
    },
  });
})();
