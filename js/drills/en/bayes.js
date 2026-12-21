/* English translation of ../bayes.js — keep logic in sync */
/* Bayes family · Section 3.4 (Bayes's formula) and 3.5 (Odds and updating with evidence)
   Notes: Week 3 p.54–64 (total probability, Bayes, multiple-choice test, diagnostic test),
          Week 4 p.33–39 (doctor–diabetes, inspector, twins),
          Week 5 p.1–3 (odds, Eq. 3.3), Week 5 p.10–12 (Proposition 3.1 / Bayes's formula), Week 5 p.19 (flashlight types).

   Three drills (id/topic match ns.js):
     'bayes-basic' (3.4)  — Bayes with 2–4 hypotheses: P(Fj|E) = P(E|Fj)P(Fj) / Σ P(E|Fi)P(Fi).
     'bayes-test'  (3.4)  — Diagnostic test: sensitivity, false-positive rate, prevalence → P(sick|+), P(sick|−);
         natural frequency step ("count out of N people"; N = 10,000, or 20,000 in notes mode);
         posterior as prevalence varies.
     'odds-update' (3.5)  — O(H) = P(H)/(1−P(H)); new odds = old odds × P(E|H)/P(E|Hᶜ); probability ↔ odds;
         scenarios: inspector, doctor (80% threshold), twins (identical proportion 2r−1). */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Frac = PT.Frac;
  const S = (t) => `<sub>${t}</sub>`;
  const ONE = F(1);

  // ------------------------------------------------------------------ helpers
  const gcdB = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
  };
  const lcmB = (a, b) => (a / gcdB(a, b)) * b;
  // probability formatting: terminating decimal (≤ 4 digits) if exact, otherwise fraction
  function pf(x) {
    if (x.isInt()) return x.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.html();
  }
  const fd = (x) => (x.isInt() ? x.html() : `${x.html()} ≈ ${x.dec(4)}`);
  // "a/b = a'/b' ≈ 0.xxxx" without repeating if a/b is already reduced
  const chain = (a, b, x) => (`${a}/${b}` === x.html() ? fd(x) : `${a}/${b} = ${fd(x)}`);
  const pc = (x) => `${x.mul(100).dec(2)}%`;
  const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const H = (name, short, prior, like) => ({ name, short, prior: F(prior), like: F(like) });
  const opt = (html, correct) => ({ html, correct: !!correct });
  const numStep = (o) => Object.assign({ kind: 'number' }, o);
  const choiceStep = (o, correct, wrong) => Object.assign({ kind: 'choice', options: [opt(correct, true)].concat(wrong.map((w) => opt(w, false))) }, o);
  function tagF(hyps) {
    hyps.forEach((h, j) => {
      h.tag = `F${j + 1}`;
      h.htag = `F${S(j + 1)}`;
    });
    return hyps;
  }

  // ------------------------------------------------------------------ engine: two separate calculation paths
  // (A) closed-form formula — hyps: [{prior, like}] (priors sum to 1)
  function solveFormula(hyps) {
    const joint = hyps.map((h) => h.prior.mul(h.like));
    const pE = joint.reduce((s, x) => s.add(x), F(0));
    return { joint, pE, post: joint.map((x) => x.div(pE)) };
  }
  // (B) joint distribution table: common-denominator population of L1·L2 individuals, integer counts (BigInt)
  function solveTable(hyps) {
    let L1 = 1n, L2 = 1n;
    hyps.forEach((h) => {
      L1 = lcmB(L1, h.prior.d);
      L2 = lcmB(L2, h.like.d);
    });
    const N = L1 * L2;
    const group = hyps.map((h) => h.prior.n * (L1 / h.prior.d) * L2); // count in group F_j
    const withE = hyps.map((h, i) => (group[i] / L2) * (h.like.n * (L2 / h.like.d))); // count in F_j ∩ E
    const tot = withE.reduce((s, x) => s + x, 0n);
    if (group.reduce((s, x) => s + x, 0n) !== N) throw new Error('priors do not sum to 1');
    return { N, group, withE, tot, joint: withE.map((x) => new Frac(x, N)), pE: new Frac(tot, N), post: withE.map((x) => new Frac(x, tot)) };
  }
  function solveBoth(hyps) {
    const A = solveFormula(hyps);
    const B = solveTable(hyps);
    const same = A.pE.eq(B.pE) && A.post.every((x, i) => x.eq(B.post[i])) && A.joint.every((x, i) => x.eq(B.joint[i]));
    if (!same) throw new Error('verification error: formula ≠ joint distribution table');
    return A;
  }

  // ------------------------------------------------------------------ shared visuals
  // hl: hypothesis indices whose E-branch is highlighted; dimOthers: dim paths outside hl
  function treeViz(hyps, ev, o) {
    o = o || {};
    const hl = o.hl || [];
    const nodes = [{ id: 'r', parent: null, label: 'Start' }];
    hyps.forEach((h, j) => {
      const on = hl.includes(j);
      const dim = !!o.dimOthers && hl.length > 0 && !on;
      nodes.push({ id: 'h' + j, parent: 'r', label: h.short, edge: pf(h.prior), hl: on, dim });
      nodes.push({ id: 'e' + j, parent: 'h' + j, label: ev.short, edge: pf(h.like), leaf: o.leaves ? o.leaves[j] : undefined, hl: on, dim });
      nodes.push({ id: 'n' + j, parent: 'h' + j, label: ev.neg, edge: pf(ONE.sub(h.like)), dim: hl.length > 0 || dim });
    });
    return { type: 'tree', caption: o.caption || 'Probability tree (edges: conditional probabilities)', nodes };
  }
  function ppBars(hyps, post, caption) {
    const labels = [], values = [], hl = [];
    hyps.forEach((h, j) => {
      labels.push(`${h.tag} pri`);
      values.push(h.prior.toNumber());
      labels.push(`${h.tag} post`);
      values.push(post[j].toNumber());
      hl.push(2 * j + 1);
    });
    return { type: 'bars', labels, values, highlight: hl, decimals: 3, yLabel: 'probability', caption: caption || 'Prior and posterior probabilities' };
  }
  // Bayes table; stage 0: given · 1: + joint probabilities · 2: + P(E) · 3: + posterior
  function bayesTable(hyps, R, stage, t) {
    const q = (c, v) => (c ? v : '?');
    const cells = hyps.map((h, j) => [pf(h.prior), pf(h.like), q(stage >= 1, pf(R.joint[j])), q(stage >= 3, fd(R.post[j]))]);
    cells.push(['1', '—', q(stage >= 2, pf(R.pE)), q(stage >= 3, '1')]);
    const cls = cells.map((r, i) => r.map((c, k) => (c === '—' ? 'dim' : stage >= 3 && i === t && k === 3 ? 'hl' : '')));
    return {
      type: 'matrix',
      caption: 'Bayes table',
      corner: 'Hypothesis',
      rowLabels: hyps.map((h) => h.htag).concat(['Total']),
      colLabels: ['P(F)', 'P(E | F)', 'P(F ∩ E)', 'P(F | E)'],
      cells,
      cls,
    };
  }
  const modelHtml = (sc) =>
    `<div class="model">E = ${sc.ev.name}<br>${sc.hyps.map((h) => `${h.htag} = ${h.name}: P(${h.htag}) = ${pf(h.prior)}, P(E | ${h.htag}) = ${pf(h.like)}`).join('<br>')}</div>`;

  // ====================================================================================================
  // 1) bayes-basic
  // ====================================================================================================
  function scMcq(p, m) {
    p = F(p);
    return {
      key: 'mcq',
      title: 'Bayes · Multiple-choice test',
      hyps: tagF([H('the student knows the answer', 'Knows', p, 1), H('the student guesses', 'Guesses', ONE.sub(p), ONE.div(m))]),
      ev: { name: 'the student answered correctly', short: 'Correct', neg: 'Wrong' },
      target: 0,
      intro: `On a multiple-choice test, a student either <b>knows</b> the answer to a question or <b>guesses</b>. The probability of knowing the answer is p = ${pf(p)}; if the student guesses, they choose one of ${m} options at random, so the probability of being correct is 1/${m}. The student answered the question <b>correctly</b>.`,
      ask: 'What is the probability that the student actually <b>knew</b> the answer?',
      params: { p, m },
      src: 'Week 3 p.60–61 (symbolic p and m in the lecture notes; these numerical values are not in the lecture notes)',
    };
  }
  function scInsurance(s, a1, a2) {
    s = F(s);
    return {
      key: 'insurance',
      title: 'Bayes · Insurance (accident-prone)',
      hyps: tagF([H('accident-prone person', 'Prone', s, a1), H('non-accident-prone person', 'Normal', ONE.sub(s), a2)]),
      ev: { name: 'the policyholder has an accident within a year', short: 'Accident', neg: 'No acc.' },
      target: 0,
      intro: `An insurance company classifies people as either <b>accident-prone</b> or <b>not accident-prone</b>. An accident-prone person has an accident within a year with probability ${pf(F(a1))}, whereas a non-accident-prone person has one with probability ${pf(F(a2))}. ${pc(s)} of the population is accident-prone. A new policyholder <b>has an accident</b> within a year of purchasing a policy.`,
      ask: 'What is the probability that this policyholder is accident-prone?',
      params: { s, a1: F(a1), a2: F(a2) },
      src: 'Week 3 p.56 (part b)',
    };
  }
  function scFactory(units, rates, t) {
    const n = units.length;
    const L = 'ABCD';
    return {
      key: 'factory',
      title: `Bayes · Factory (${n} machines)`,
      hyps: tagF(units.map((u, j) => H(`item was produced by Machine ${L[j]}`, `Machine ${L[j]}`, F(u).div(20), F(rates[j]).div(100)))),
      ev: { name: 'the selected item is defective', short: 'Defective', neg: 'Good' },
      target: t,
      intro: `A factory has ${n} machines: ${units.map((u, j) => `Machine ${L[j]} produces ${pc(F(u).div(20))} of total output`).join(', ')}. Their defective item rates are ${rates.map((r) => pc(F(r).div(100))).join(', ')}, respectively. An item selected at random from total production is found to be <b>defective</b>.`,
      ask: `What is the probability that this item was produced by <b>Machine ${L[t]}</b>?`,
      params: { units, rates },
      src: null,
    };
  }
  function scFlashlight(priors, likes, t) {
    return {
      key: 'flashlight',
      title: 'Bayes · Flashlight types',
      hyps: tagF(priors.map((u, j) => H(`Type ${j + 1} flashlight`, `Type ${j + 1}`, F(u).div(10), F(likes[j]).div(10)))),
      ev: { name: 'the flashlight lasts more than 100 hours', short: '>100 hr', neg: '≤100 hr' },
      target: t,
      intro: `A bin contains 3 types of disposable flashlights. The probability of lasting more than 100 hours is ${pf(F(likes[0]).div(10))} for Type 1, ${pf(F(likes[1]).div(10))} for Type 2, and ${pf(F(likes[2]).div(10))} for Type 3. In the bin, ${pc(F(priors[0]).div(10))} are Type 1, ${pc(F(priors[1]).div(10))} are Type 2, and ${pc(F(priors[2]).div(10))} are Type 3. A randomly chosen flashlight <b>lasted more than 100 hours</b>.`,
      ask: `What is the probability that it is <b>Type ${t + 1}</b>? (Also compute the posterior for all types.)`,
      params: { priors, likes },
      src: 'Week 5 p.19 (a: P(E) = 0.41, b: P(Fj|E))',
    };
  }
  const NOTES_BASIC = {
    mcq: () => scMcq('0.5', 5),
    insurance: () => scInsurance('0.3', '0.4', '0.2'),
    flashlight: () => scFlashlight([2, 3, 5], [7, 4, 3], 0),
  };
  const SCEN_BASIC = ['mcq', 'insurance', 'factory', 'flashlight'];
  const PS = ['0.2', '0.25', '0.3', '0.4', '0.5', '0.6', '0.7', '0.75', '0.8'];
  function randomScenario(key, rng) {
    if (key === 'mcq') return scMcq(rng.pick(PS), rng.int(3, 5));
    if (key === 'insurance') {
      const a1 = rng.pick(['0.3', '0.4', '0.5', '0.6']);
      const a2 = rng.pick(['0.1', '0.2', '0.25', '0.3']);
      return scInsurance(rng.pick(['0.2', '0.25', '0.3', '0.35', '0.4']), a1, a2);
    }
    if (key === 'factory') {
      const n = rng.pick([3, 3, 4]);
      const units = Array(n).fill(2);
      for (let k = 0; k < 20 - 2 * n; k++) units[rng.int(0, n - 1)]++;
      return scFactory(units, units.map(() => rng.int(1, 8)), rng.int(0, n - 1));
    }
    const priors = [1, 1, 1];
    for (let k = 0; k < 7; k++) priors[rng.int(0, 2)]++;
    return scFlashlight(priors, [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)], rng.int(0, 2));
  }
  function okBasic(sc, R) {
    const t = sc.target;
    if (R.pE.d > 10000n || R.post.some((x) => x.d > 400n)) return false;
    if (R.post.some((x) => x.lt(F('0.01')) || x.gt(F('0.99')))) return false;
    if (R.post[t].lt(F('0.05')) || R.post[t].gt(F('0.95'))) return false;
    if (R.post[t].eq(sc.hyps[t].prior)) return false; // posterior ≠ prior (so interpretation step has a single answer)
    const top = R.post.slice().sort((a, b) => b.cmp(a));
    if (top[0].eq(top[1])) return false; // most likely hypothesis must be unique
    return true;
  }

  function basicSteps(sc, R) {
    const { hyps, ev, target: t } = sc;
    const n = hyps.length;
    const ht = hyps[t];
    const leaves = R.joint.map((x) => `= ${pf(x)}`);
    const vTree0 = treeViz(hyps, ev, {});
    const vTreeJ = treeViz(hyps, ev, { leaves, hl: hyps.map((_, j) => j), caption: 'E paths highlighted: leaf shows P(F ∩ E)' });
    const vTreeT = treeViz(hyps, ev, { leaves, hl: [t], dimOthers: true, caption: `Highlighted path: ${ht.htag} → E` });
    const bars = ppBars(hyps, R.post);
    const topIdx = R.post.reduce((b, x, j) => (x.gt(R.post[b]) ? j : b), 0);
    const priorTop = hyps.reduce((b, h, j) => (h.prior.gt(hyps[b].prior) ? j : b), 0);
    const steps = [];

    steps.push(
      choiceStep(
        {
          prompt: `<b>Identify the question.</b> Which probability is asked for? (E: “${ev.name}”, ${ht.htag}: “${ht.name}”)`,
          hint: 'First check what is <i>given</i> (the condition), then what is <i>asked</i>: “probability of … given …”.',
          explain: `The observed (given) event is E; the unknown being asked about is hypothesis ${ht.htag}. We want <b>P(${ht.htag} | E)</b>. The given P(E | ${ht.htag}) = ${pf(ht.like)} goes in the reverse direction (P(F|E) ≠ P(E|F)); Bayes's formula converts between the two (Week 3 p.60–61, Week 5 p.10–11).`,
        },
        `P(${ht.htag} | E): probability of “${ht.name}” given “${ev.name}”`,
        [
          `P(E | ${ht.htag}): probability of “${ev.name}” given “${ht.name}”`,
          `P(${ht.htag} ∩ E): probability that both occur together`,
          `P(E): probability of “${ev.name}”`,
        ]
      )
    );

    steps.push(
      numStep({
        prompt: `<b>Joint probabilities.</b> Use the multiplication rule to compute P(F<sub>j</sub> ∩ E) = P(E | F<sub>j</sub>)·P(F<sub>j</sub>) for each hypothesis. <span class="muted">(decimal or fraction)</span>`,
        fields: hyps.map((h, j) => ({ label: `P(${h.htag} ∩ E)`, answer: R.joint[j] })),
        hint: 'Multiply the edge probabilities along the path root → F<sub>j</sub> → E in the tree.',
        explain: hyps.map((h, j) => `P(${h.htag} ∩ E) = ${pf(h.like)} · ${pf(h.prior)} = <b>${pf(R.joint[j])}</b>`).join('<br>') + '<br>(Product along the path root → F → E in the tree.)',
        vizDuring: [vTree0, bayesTable(hyps, R, 0, t)],
        viz: [vTreeJ, bayesTable(hyps, R, 1, t)],
      })
    );

    steps.push(
      numStep({
        prompt: `<b>Total probability.</b> ${hyps.map((h) => h.htag).join(', ')} are mutually exclusive and exhaustive; E must occur through one of them. What is P(E) = Σ P(E | F<sub>i</sub>)P(F<sub>i</sub>)? <span class="muted">(decimal or fraction)</span>`,
        fields: [{ label: 'P(E)', answer: R.pE }],
        hint: 'P(E) = Σ<sub>j</sub> P(F<sub>j</sub> ∩ E): sum the values from the previous step.',
        explain: `P(E) = ${R.joint.map(pf).join(' + ')} = <b>${pf(R.pE)}</b> (law of total probability, Week 3 p.54–56).`,
        vizDuring: [vTreeJ, bayesTable(hyps, R, 1, t)],
        viz: [vTreeJ, bayesTable(hyps, R, 2, t)],
      })
    );

    const idx = n === 2 ? [t] : hyps.map((_, j) => j);
    steps.push(
      numStep({
        prompt: `<b>Bayes's formula.</b> P(F<sub>j</sub> | E) = P(E | F<sub>j</sub>)P(F<sub>j</sub>) / Σ<sub>i</sub> P(E | F<sub>i</sub>)P(F<sub>i</sub>) = P(F<sub>j</sub> ∩ E) / P(E). Compute ${n === 2 ? `P(${ht.htag} | E)` : 'all P(F<sub>j</sub> | E) values'}. <span class="muted">(fraction or 4 decimals)</span>`,
        fields: idx.map((j) => ({ label: `P(${hyps[j].htag} | E)`, answer: R.post[j] })),
        hint: 'Numerator: joint probability of that hypothesis. Denominator: P(E).',
        explain:
          idx.map((j) => `P(${hyps[j].htag} | E) = ${pf(R.joint[j])} / ${pf(R.pE)} = <b>${fd(R.post[j])}</b>`).join('<br>') +
          (n > 2 ? `<br>Check: the posteriors sum to 1.` : `<br>(Other hypothesis: 1 − ${R.post[t].html()} = ${ONE.sub(R.post[t]).html()}.)`),
        vizDuring: [vTreeJ, bayesTable(hyps, R, 2, t)],
        viz: [vTreeT, bars, bayesTable(hyps, R, 3, t)],
      })
    );

    steps.push(
      choiceStep(
        {
          prompt: '<b>Comparison.</b> After observing E, which hypothesis is <b>most likely</b>?',
          hint: 'Compare the posterior probabilities (same denominator, so just compare numerators).',
          explain: `The largest posterior is at ${hyps[topIdx].htag}: ${fd(R.post[topIdx])}. ` + (topIdx !== priorTop ? `Note: in the prior probabilities, ${hyps[priorTop].htag} was largest (${pf(hyps[priorTop].prior)}); the evidence reversed the ranking.` : `This was also the largest in the prior probabilities (${pf(hyps[priorTop].prior)}).`),
          keepOrder: false,
          viz: [bars, bayesTable(hyps, R, 3, t)],
        },
        hyps[topIdx].name.charAt(0).toUpperCase() + hyps[topIdx].name.slice(1),
        hyps.filter((_, j) => j !== topIdx).map((h) => h.name.charAt(0).toUpperCase() + h.name.slice(1))
      )
    );

    const up = R.post[t].gt(ht.prior);
    steps.push(
      choiceStep(
        {
          prompt: `<b>Interpretation.</b> For ${ht.htag}, the posterior is P(${ht.htag} | E) = ${fd(R.post[t])} and the prior is P(${ht.htag}) = ${pf(ht.prior)}. How did evidence E affect this hypothesis?`,
          explain: `${fd(R.post[t])} ${up ? '>' : '<'} ${pf(ht.prior)}: ${up ? `because E is more likely under ${ht.htag} than on average across the other hypotheses, the probability of ${ht.htag} <b>increased</b>.` : `because E is less likely under ${ht.htag} than on average across the other hypotheses, the probability of ${ht.htag} <b>decreased</b>.`} (Bayes's formula: evidence updates prior beliefs; Week 5 p.11.)`,
        },
        up ? 'Increased' : 'Decreased',
        [up ? 'Decreased' : 'Increased', 'Unchanged']
      )
    );
    return steps;
  }

  const OPT_NOTES_BASIC = { key: 'notes', label: 'Use lecture notes example (multiple-choice p=0.5, m=5 · insurance 6/13 · flashlight Week 5 p.19)', type: 'checkbox', default: false };
  const OPT_SCEN_BASIC = {
    key: 'scenario',
    label: 'Scenario',
    type: 'select',
    default: 'mix',
    choices: [
      { value: 'mix', label: 'Mixed' },
      { value: 'mcq', label: 'Multiple-choice test' },
      { value: 'insurance', label: 'Insurance' },
      { value: 'factory', label: 'Factory (3–4 machines)' },
      { value: 'flashlight', label: 'Flashlight types' },
    ],
  };

  function genBasic(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    let sc, R;
    if (opts.notes) {
      const key = want && NOTES_BASIC[want] ? want : rng.pick(Object.keys(NOTES_BASIC));
      sc = NOTES_BASIC[key]();
      R = solveBoth(sc.hyps);
    } else {
      for (let tries = 0; tries < 500 && !sc; tries++) {
        const c = randomScenario(want || rng.pick(SCEN_BASIC), rng);
        const r = solveBoth(c.hyps);
        if (!okBasic(c, r)) continue;
        sc = c;
        R = r;
      }
      if (!sc) throw new Error('could not find a suitable Bayes problem');
    }
    const t = sc.target;
    const n = sc.hyps.length;
    const ex = {
      title: sc.title + (opts.notes ? ' (lecture notes example)' : ''),
      statement: `<p>${sc.intro}</p>${modelHtml(sc)}<p class="note">F<sub>1</sub>, …, F<sub>${n}</sub> are mutually exclusive and exhaustive hypotheses (their probabilities sum to 1).</p><p>${sc.ask} <span class="muted">(fraction or 4 decimals)</span></p>${opts.notes && sc.src ? `<p class="note">Lecture notes: ${sc.src}</p>` : ''}`,
      viz: [treeViz(sc.hyps, sc.ev, {}), bayesTable(sc.hyps, R, 0, t)],
      steps: basicSteps(sc, R),
      data: { scenario: sc.key, params: sc.params, priors: sc.hyps.map((h) => h.prior), likes: sc.hyps.map((h) => h.like), joint: R.joint, pE: R.pE, post: R.post, target: t },
      solution: `P(E) = <b>${pf(R.pE)}</b>; ` + R.post.map((x, j) => `P(${sc.hyps[j].htag} | E) = <b>${fd(x)}</b>`).join(', ') + '.',
    };
    return ex;
  }

  PT.registerDrill({
    id: 'bayes-basic',
    topic: '3.4',
    title: "Bayes's formula · 2–4 hypotheses",
    description: 'Given priors and P(E | F<sub>j</sub>), identify the reverse conditional, compute P(F<sub>j</sub> ∩ E) and P(E) (law of total probability), find P(F<sub>j</sub> | E), and pick the most likely hypothesis. Scenarios: multiple-choice test, insurance, factory, flashlight types.',
    options: [OPT_NOTES_BASIC, OPT_SCEN_BASIC],
    lib: { solveFormula, solveTable, solveBoth, pf, fd },
    scenario: randomScenario,
    notesScenario: (k) => NOTES_BASIC[k](),
    okBasic,
    generate: genBasic,
  });

  // ====================================================================================================
  // 2) bayes-test (diagnostic test)
  // ====================================================================================================
  const PREV = ['0.005', '0.01', '0.02', '0.05', '0.1'];
  const PREV_ALL = ['0.005', '0.01', '0.02', '0.05', '0.1', '0.2', '0.5'];
  const SENS = ['0.8', '0.85', '0.9', '0.92', '0.94', '0.95', '0.96', '0.98', '0.99'];
  const FPR = ['0.01', '0.02', '0.03', '0.05', '0.08', '0.1'];
  // N·x (BigInt) if x divides evenly, else null
  function cnt(N, x) {
    const v = BigInt(N) * x.n;
    return v % x.d === 0n ? v / x.d : null;
  }
  function testModel(pi, se, fp, N) {
    pi = F(pi);
    se = F(se);
    fp = F(fp);
    const hyps = [H('person is sick', 'Sick', pi, se), H('person is healthy', 'Healthy', ONE.sub(pi), fp)];
    hyps.forEach((h, j) => {
      h.tag = j ? 'S' : 'H';
      h.htag = j ? 'S' : 'H';
    });
    const negHyps = hyps.map((h) => Object.assign({}, h, { like: ONE.sub(h.like) }));
    const R = solveBoth(hyps); // sick|+ (A formula, B table)
    const Rn = solveBoth(negHyps); // sick|−
    // (C) natural frequency counts
    const sick = cnt(N, pi);
    const healthy = sick == null ? null : BigInt(N) - sick;
    const tp = sick == null ? null : cnt(sick, se);
    const fpc = healthy == null ? null : cnt(healthy, fp);
    let counts = null;
    if (tp != null && fpc != null) {
      counts = { N: BigInt(N), sick, healthy, tp, fp: fpc, fn: sick - tp, tn: healthy - fpc, pos: tp + fpc, neg: BigInt(N) - tp - fpc };
      const ppvC = new Frac(counts.tp, counts.pos);
      const npvC = new Frac(counts.fn, counts.neg);
      if (!ppvC.eq(R.post[0]) || !npvC.eq(Rn.post[0]) || !new Frac(counts.pos, counts.N).eq(R.pE)) throw new Error('verification error: natural frequency ≠ formula');
    }
    return { pi, se, fp, N, hyps, negHyps, R, Rn, counts, ppv: R.post[0], pHealthyPos: R.post[1], pDiseaseNeg: Rn.post[0] };
  }
  const ppvAt = (pi, se, fp) => solveBoth([H('h', 'h', pi, se), H('s', 's', ONE.sub(F(pi)), fp)]).post[0];
  const prevLabel = (x) => `${x.mul(100).dec(2)}%`;

  function testSteps(M) {
    const { pi, se, fp, N, hyps, R, Rn, counts: c } = M;
    const ev = { name: 'test is positive', short: 'Test +', neg: 'Test −' };
    const tbl = (full) => ({
      type: 'matrix',
      caption: `Natural frequency table for ${nf(N)} people`,
      corner: 'Count',
      rowLabels: ['Sick', 'Healthy', 'Total'],
      colLabels: ['Test +', 'Test −', 'Total'],
      cells: full
        ? [[c.tp, c.fn, c.sick], [c.fp, c.tn, c.healthy], [c.pos, c.neg, c.N]].map((r) => r.map(String))
        : [['?', '?', '?'], ['?', '?', '?'], ['?', '?', nf(N)]],
      cls: full ? [['hl', '', ''], ['hl', '', ''], ['sel', '', '']] : undefined,
    });
    const treeNoCount = treeViz(hyps, ev, {});
    const treeCount = treeViz(hyps, ev, { leaves: [`= ${c.tp} people`, `= ${c.fp} people`], hl: [0, 1], caption: `Expected counts out of ${nf(N)} people (leaf: Test +)` });
    const steps = [];

    steps.push(
      choiceStep(
        {
          prompt: '<b>Identify the question.</b> “Is a person who tests positive actually sick?” corresponds to which probability?',
          hint: 'Given event: the test result. Asked about: disease status.',
          explain: `The test result (+) is given; disease status is asked. The desired probability is P(sick | test +). The sensitivity ${pc(se)} reported by the manufacturer is P(test + | sick), which goes in the reverse direction and is <b>not</b> P(sick | test +) (Week 3 p.62–64).`,
        },
        'P(sick | test +): probability that a person who tests positive actually has the disease',
        [
          'P(test + | sick): probability that a sick person tests positive (sensitivity)',
          'P(test + | healthy): probability that a healthy person tests positive (false-positive rate)',
          'P(sick ∩ test +): probability of being both sick and testing positive',
        ]
      )
    );

    steps.push(
      numStep({
        prompt: `<b>Natural frequencies.</b> Consider a population of ${nf(N)} people (probabilities yield exact integer counts). How many people are sick? How many of them test positive (true positives, TP)? How many healthy people falsely test positive (false positives, FP)?`,
        fields: [
          { label: 'Number of sick people', answer: F(c.sick) },
          { label: 'Sick and test + (TP)', answer: F(c.tp) },
          { label: 'Healthy and test + (FP)', answer: F(c.fp) },
        ],
        hint: `Sick: ${nf(N)}·prevalence. TP: sensitivity × sick. FP: false-positive rate × healthy.`,
        explain: `Sick: ${nf(N)} · ${pf(pi)} = <b>${c.sick}</b>; healthy: ${c.healthy}.<br>TP = ${c.sick} · ${pf(se)} = <b>${c.tp}</b>; FP = ${c.healthy} · ${pf(fp)} = <b>${c.fp}</b>.` + (N === 20000 ? `<br><span class="note">Lecture-notes intuition: “on average, 1 in every 200 people is sick” (Week 3 p.64). Out of ${nf(N)} people that is 100 sick; using 10,000 would give 47.5 people for 0.5% × 95%.</span>` : ''),
        vizDuring: [treeNoCount, tbl(false)],
        viz: [treeCount, tbl(true)],
      })
    );

    steps.push(
      numStep({
        prompt: '<b>Positive count.</b> How many people in total test positive? This corresponds to P(test +); compute that as well. <span class="muted">(fraction or 4 decimals for P)</span>',
        fields: [
          { label: 'People with test +', answer: F(c.pos) },
          { label: 'P(test +)', answer: R.pE },
        ],
        hint: 'Positives = TP + FP. P(test +) = positive count / total people.',
        explain: `Positives = TP + FP = ${c.tp} + ${c.fp} = <b>${c.pos}</b>; P(test +) = ${c.pos}/${nf(N)} = <b>${pf(R.pE)}</b>. (Law of total probability: ${pf(se)}·${pf(pi)} + ${pf(fp)}·${pf(ONE.sub(pi))} = ${pf(R.pE)}.)`,
        vizDuring: [treeCount, tbl(true)],
        viz: [treeCount, tbl(true)],
      })
    );

    steps.push(
      numStep({
        prompt: '<b>Posterior.</b> What is the probability P(sick | test +) that a person who tests positive is actually sick? <span class="muted">(fraction or 4 decimals)</span>',
        fields: [{ label: 'P(sick | test +)', answer: M.ppv }],
        hint: 'Share of sick people among all positive tests: TP / (TP + FP).',
        explain: `P(sick | test +) = TP/(TP+FP) = <b>${chain(c.tp, c.pos, M.ppv)}</b>.<br>Same as Bayes's formula: ${pf(se)}·${pf(pi)} / (${pf(se)}·${pf(pi)} + ${pf(fp)}·${pf(ONE.sub(pi))}) = ${fd(M.ppv)}.`,
        vizDuring: [treeCount, tbl(true)],
        viz: [treeViz(hyps, ev, { leaves: [`= ${c.tp} people`, `= ${c.fp} people`], hl: [0], dimOthers: true, caption: 'Highlighted path: sick → test +' }), tbl(true)],
      })
    );

    steps.push(
      numStep({
        prompt: '<b>Negative result.</b> How many people test negative? What is P(sick | test −), the probability that someone who tests <b>negative</b> is still sick? <span class="muted">(fraction or 4 decimals for P)</span>',
        fields: [
          { label: 'People with test −', answer: F(c.neg) },
          { label: 'P(sick | test −)', answer: M.pDiseaseNeg },
        ],
        hint: 'Sick people among negative tests = sick − TP (false negatives, FN).',
        explain: `FN = ${c.sick} − ${c.tp} = ${c.fn}; TN = ${c.healthy} − ${c.fp} = ${c.tn}; negatives = ${c.fn} + ${c.tn} = <b>${c.neg}</b>.<br>P(sick | test −) = <b>${chain(c.fn, c.neg, M.pDiseaseNeg)}</b>. A negative result strongly rules out the disease.`,
        viz: [treeCount, tbl(true)],
      })
    );

    const moreTP = c.tp > c.fp;
    steps.push(
      choiceStep(
        {
          prompt: '<b>Why?</b> Among those who test positive, who makes up the majority?',
          explain: `TP = ${c.tp}, FP = ${c.fp}: most positive results come from ${moreTP ? 'truly sick people, which is why the posterior is high' : 'healthy people (false positives); because the disease is rare, even a small percentage of the large healthy group outnumbers a large percentage of the small sick group'}. Thus P(sick | test +) = ${fd(M.ppv)}, not sensitivity ${pc(se)} (base-rate effect, Week 3 p.64).`,
        },
        moreTP ? 'Truly sick people (TP > FP)' : 'Actually healthy people (FP > TP)',
        [moreTP ? 'Actually healthy people (FP > TP)' : 'Truly sick people (TP > FP)', 'Sick and healthy people are in equal numbers (TP = FP)']
      )
    );

    // if prevalence changes
    const alt = PREV_ALL.map(F).filter((p) => !p.eq(pi) && ppvAt(p, se, fp).le(F('0.97')) && ppvAt(p, se, fp).ge(F('0.05')));
    const pi2 = alt[(Number(M.N) + alt.length + Number(c.tp)) % alt.length];
    const ppv2 = ppvAt(pi2, se, fp);
    const allPpv = PREV_ALL.map((p) => ppvAt(p, se, fp));
    const barsAll = (hlIdx) => ({
      type: 'bars',
      labels: PREV_ALL.map((p) => prevLabel(F(p))),
      values: allPpv.map((x) => x.toNumber()),
      highlight: hlIdx,
      decimals: 3,
      yLabel: 'P(sick | test +)',
      caption: 'Same test, different prevalence: posterior of a positive test',
    });
    const iPi = PREV_ALL.findIndex((p) => F(p).eq(pi));
    const iPi2 = PREV_ALL.findIndex((p) => F(p).eq(pi2));
    steps.push(
      numStep({
        prompt: `<b>Changing prevalence.</b> The same test (sensitivity ${pc(se)}, false positive ${pc(fp)}) is applied to a population where prevalence is <b>${pc(pi2)}</b>. What is P(sick | test +)? <span class="muted">(4 decimals or fraction)</span>`,
        fields: [{ label: 'P(sick | test +)', answer: ppv2 }],
        hint: 'P = se·π / (se·π + fp·(1−π)); using the new π.',
        explain: `P(sick | test +) = ${pf(se)}·${pf(pi2)} / (${pf(se)}·${pf(pi2)} + ${pf(fp)}·${pf(ONE.sub(pi2))}) = <b>${fd(ppv2)}</b>.`,
        vizDuring: barsAll([iPi]),
        viz: barsAll([iPi, iPi2]),
      })
    );

    steps.push(
      choiceStep(
        {
          prompt: '<b>Interpretation.</b> Keeping sensitivity and false-positive rate fixed, how does P(sick | test +) change as prevalence increases?',
          explain: 'As prevalence rises, the share of sick individuals grows: TP increases and FP decreases, so a larger fraction of positive tests are true positives. The bar chart rises from left to right. The test is identical, yet the meaning of a positive result depends on the population (Week 3 p.62–64; effect of the prior P(F) in Bayes\'s formula).',
          viz: barsAll([iPi, iPi2]),
        },
        'Increases: the share of truly sick people among positive tests grows',
        ['Stays the same: since sensitivity and false-positive rate are fixed, the posterior is fixed', 'Decreases: as more people are sick, the test becomes less reliable']
      )
    );
    return steps;
  }

  function genTest(rng, opts) {
    opts = opts || {};
    let M;
    if (opts.notes) {
      M = testModel('0.005', '0.95', '0.01', 20000);
      if (!M.counts) throw new Error('notes count is not an integer');
    } else {
      for (let tries = 0; tries < 500 && !M; tries++) {
        const m = testModel(rng.pick(PREV), rng.pick(SENS), rng.pick(FPR), 10000);
        if (!m.counts) continue;
        if (m.ppv.lt(F('0.05')) || m.ppv.gt(F('0.95')) || m.ppv.d > 1500n) continue;
        if (m.counts.tp === m.counts.fp) continue;
        if (m.pDiseaseNeg.lt(F('0.001'))) continue;
        M = m;
      }
      if (!M) throw new Error('could not find a suitable diagnostic test problem');
    }
    const { pi, se, fp, N } = M;
    return {
      title: 'Bayes · Diagnostic test' + (opts.notes ? ' (lecture notes example)' : ''),
      statement: `<p>A laboratory blood test for a disease gives a positive result for <b>${pc(se)}</b> of people who have the disease (sensitivity), and falsely gives a positive result for <b>${pc(fp)}</b> of healthy people (false-positive rate). In the population, <b>${pc(pi)}</b> actually have the disease (prevalence).</p>
        <div class="model">P(test + | sick) = ${pf(se)}<br>P(test + | healthy) = ${pf(fp)}<br>P(sick) = ${pf(pi)}</div>
        <p>A randomly selected person tests <b>positive</b>. What is the probability that this person actually has the disease? <span class="muted">(fraction or 4 decimals)</span></p>${opts.notes ? '<p class="note">Lecture notes: Week 3 p.62–64 (95% / 1% / 0.5% → 95/294 ≈ 0.3231; “1 out of 200 people on average” intuition).</p>' : ''}`,
      viz: [treeViz(M.hyps, { short: 'Test +', neg: 'Test −' }, {}), { type: 'html', html: '<div class="note">Natural frequencies will fill in over the next steps.</div>' }],
      steps: testSteps(M),
      data: {
        N,
        pi,
        se,
        fp,
        counts: M.counts,
        pPos: M.R.pE,
        ppv: M.ppv,
        pDiseaseNeg: M.pDiseaseNeg,
        joint: M.R.joint,
      },
      solution: `P(sick | test +) = <b>${chain(M.counts.tp, M.counts.pos, M.ppv)}</b>; P(sick | test −) = <b>${chain(M.counts.fn, M.counts.neg, M.pDiseaseNeg)}</b>.`,
    };
  }

  PT.registerDrill({
    id: 'bayes-test',
    topic: '3.4',
    title: 'Bayes · Diagnostic test (sensitivity, false positive, prevalence)',
    description: 'Compute P(sick | +) and P(sick | −) from sensitivity, false-positive rate, and prevalence; check using natural frequencies (count out of 10,000 people); see how the posterior changes with prevalence.',
    options: [{ key: 'notes', label: 'Use lecture notes example (95% / 1% / 0.5% → 95/294)', type: 'checkbox', default: false }],
    lib: { solveFormula, solveTable, solveBoth, pf, fd, ppvAt },
    testModel,
    generate: genTest,
  });

  // ====================================================================================================
  // 3) odds-update
  // ====================================================================================================
  // hyps = [H, Hᶜ] (like = P(E|·)); P = P(H)
  function oddsSolve(hyps, P) {
    const odds0 = P.div(ONE.sub(P));
    const LR = hyps[0].like.div(hyps[1].like);
    const odds1 = odds0.mul(LR);
    const postA = odds1.div(ONE.add(odds1)); // (C) odds path
    const f = solveFormula(hyps); // (A) Bayes's formula
    const tb = solveTable(hyps); // (B) joint distribution table
    if (!(postA.eq(f.post[0]) && postA.eq(tb.post[0]) && f.pE.eq(tb.pE))) throw new Error('verification error: odds ≠ Bayes ≠ table');
    return { odds0, LR, odds1, post: postA, pE: f.pE, joint: f.joint, hyps, P };
  }
  const NM_H = { H: 'H', Hc: 'H<sup>c</sup>', E: 'E' };
  function binHyps(P, pEH, pEHc, nm, names, shorts) {
    P = F(P);
    const hyps = [H(names[0], shorts[0], P, pEH), H(names[1], shorts[1], ONE.sub(P), pEHc)];
    hyps[0].tag = nm.H;
    hyps[1].tag = 'Hᶜ';
    hyps[0].htag = nm.H;
    hyps[1].htag = nm.Hc;
    return hyps;
  }
  function scInspector(P, q) {
    P = F(P);
    q = F(q);
    return {
      key: 'inspector',
      title: 'Odds · Inspector and new evidence',
      P,
      nm: NM_H,
      hyps: binHyps(P, 1, q, NM_H, ['suspect is guilty', 'suspect is innocent'], ['Guilty', 'Innocent']),
      ev: { name: 'suspect possesses the criminal\'s trait', short: 'Has trait', neg: 'No trait' },
      intro: `In an investigation, an inspector is <b>${pc(P)}</b> certain that a suspect is guilty (H = suspect is guilty). New evidence reveals that the criminal has a specific characteristic (such as being left-handed, bald, or brown-haired). The criminal <b>certainly</b> has this characteristic, while <b>${pc(q)}</b> of the population possesses it (for an innocent person, P(E | H<sup>c</sup>) = ${pf(q)}). It is found that the suspect also has this characteristic (E).`,
      ask: 'How certain should the inspector now be that the suspect is guilty—that is, what is P(H | E)?',
      src: 'Week 4 p.36–37',
      kind: 'binary',
      params: { P, q },
    };
  }
  function scDoctor(P, f) {
    P = F(P);
    f = F(f);
    return {
      key: 'doctor',
      title: 'Odds · Doctor and diabetes',
      P,
      nm: NM_H,
      hyps: binHyps(P, 1, f, NM_H, ['Jones has the disease', 'Jones is healthy'], ['Sick', 'Healthy']),
      ev: { name: 'test A is positive', short: 'Test +', neg: 'Test −' },
      intro: `A doctor initially believes with probability <b>${pc(P)}</b> that patient Jones has a certain disease (H = Jones has the disease). Test A, which is always positive when a patient has the disease, comes back <b>positive</b> for Jones (E). However, Jones is <b>diabetic</b>; among diabetic patients who do not have the disease, test A gives a positive result <b>${pc(f)}</b> of the time: P(E | H<sup>c</sup>) = ${pf(f)}. The doctor's decision rule: recommend surgery if at least <b>80%</b> certain, otherwise order additional tests.`,
      ask: 'What is P(H | E) and what should the doctor recommend?',
      src: 'Week 4 p.33–35',
      kind: 'binary',
      threshold: F('0.8'),
      params: { P, f },
    };
  }
  function scTwins(r) {
    r = F(r);
    const x = r.mul(2).sub(1);
    const nm = { H: 'I', Hc: 'I<sup>c</sup>', E: 'SS' };
    return {
      key: 'twins',
      title: 'Odds · Twins (proportion of identical twins)',
      P: x,
      r,
      nm,
      hyps: binHyps(x, 1, F(1).div(2), nm, ['twins are identical', 'twins are fraternal'], ['Identical', 'Fraternal']),
      ev: { name: 'twins are of the same sex', short: 'Same sex', neg: 'Diff. sex' },
      intro: `Twins can be <b>identical</b> (I, monozygotic) or <b>fraternal</b>. Identical twins are <b>always</b> of the same sex, whereas fraternal twins are of the same sex with probability <b>1/2</b>. Hospital records show that approximately <b>${pc(r)}</b> of twin births are of the same sex (SS), without recording whether they are identical or fraternal.`,
      ask: `(a) What proportion of twin pairs are identical, i.e., P(I)? (b) Given that a twin pair is of the same sex, what is the probability P(I | SS) that they are identical?`,
      src: 'Week 4 p.38–39 (64% → 28% in the lecture notes)',
      kind: 'twins',
      params: { r, x },
    };
  }
  const NOTES_ODDS = {
    inspector: () => scInspector('0.6', '0.2'),
    doctor: () => scDoctor('0.6', '0.3'),
    twins: () => scTwins('0.64'),
  };
  function randomOdds(key, rng) {
    if (key === 'inspector') return scInspector(rng.pick(['0.3', '0.4', '0.5', '0.6', '0.7']), rng.pick(['0.1', '0.2', '0.25', '0.3', '0.4', '0.5']));
    if (key === 'doctor') return scDoctor(rng.pick(['0.3', '0.4', '0.5', '0.6', '0.7']), rng.pick(['0.1', '0.2', '0.25', '0.3', '0.4', '0.5']));
    return scTwins(F(rng.int(26, 47)).mul(2).div(100)); // r = 0.52 … 0.94
  }
  function okOdds(sc, R) {
    if (R.post.lt(F('0.05')) || R.post.gt(F('0.95')) || R.post.d > 200n) return false;
    if (R.post.eq(sc.P)) return false;
    if (sc.threshold && R.post.eq(sc.threshold)) return false;
    if (sc.key === 'twins' && (sc.P.lt(F('0.04')) || sc.P.gt(F('0.9')))) return false;
    return true;
  }
  function oddsTable(R, stage, sc) {
    const nm = sc.nm;
    const q = (c, v) => (c ? v : '?');
    return {
      type: 'matrix',
      caption: 'Updating with odds',
      corner: '',
      rowLabels: ['Prior', 'Evidence', 'Posterior'],
      colLabels: [`Odds O(${nm.H})`, `Probability P(${nm.H})`],
      cells: [
        [q(stage >= 1, fd(R.odds0)), pf(sc.P)],
        [q(stage >= 2, `× ${fd(R.LR)}`), '—'],
        [q(stage >= 3, fd(R.odds1)), q(stage >= 4, fd(R.post))],
      ],
      cls: [['', ''], [stage >= 2 ? 'sel' : '', 'dim'], [stage >= 3 ? 'hl' : '', stage >= 4 ? 'hl' : '']],
    };
  }
  // common 4 steps: prior odds → likelihood ratio → posterior odds → probability
  function chainSteps(sc, R, vizAfter) {
    const nm = sc.nm;
    const P = sc.P;
    const t = (s) => oddsTable(R, s, sc);
    const pEH = sc.hyps[0].like;
    const pEHc = sc.hyps[1].like;
    return [
      numStep({
        prompt: `<b>Prior odds.</b> Definition of odds: O(${nm.H}) = P(${nm.H}) / (1 − P(${nm.H})) = P(${nm.H}) / P(${nm.Hc}). With P(${nm.H}) = ${pf(P)}, what are the prior odds O(${nm.H})? <span class="muted">(fraction or 4 decimals)</span>`,
        fields: [{ label: `O(${nm.H})`, answer: R.odds0 }],
        hint: `P(${nm.Hc}) = 1 − P(${nm.H}) = ${pf(ONE.sub(P))}.`,
        explain: `O(${nm.H}) = ${pf(P)} / ${pf(ONE.sub(P))} = <b>${fd(R.odds0)}</b>. (Probability → odds; inverse: P = O/(1+O).) Week 5 p.1–2.`,
        vizDuring: t(0),
        viz: t(1),
      }),
      numStep({
        prompt: `<b>Strength of evidence.</b> What is the likelihood ratio L = P(${nm.E} | ${nm.H}) / P(${nm.E} | ${nm.Hc})? (P(${nm.E} | ${nm.H}) = ${pf(pEH)}, P(${nm.E} | ${nm.Hc}) = ${pf(pEHc)}) <span class="muted">(fraction or 4 decimals)</span>`,
        fields: [{ label: 'L', answer: R.LR }],
        hint: 'Ratio of the two conditional probabilities: denominator is the probability under H<sup>c</sup>.',
        explain: `L = ${pf(pEH)} / ${pf(pEHc)} = <b>${fd(R.LR)}</b>. L ${R.LR.gt(1) ? '> 1: evidence favors H' : '< 1: evidence argues against H'} (Week 5 p.3).`,
        vizDuring: t(1),
        viz: t(2),
      }),
      numStep({
        prompt: `<b>Odds update.</b> New odds = old odds × L, i.e., O(${nm.H} | ${nm.E}) = O(${nm.H})·P(${nm.E} | ${nm.H}) / P(${nm.E} | ${nm.Hc}). What are the posterior odds? <span class="muted">(fraction or 4 decimals)</span>`,
        fields: [{ label: `O(${nm.H} | ${nm.E})`, answer: R.odds1 }],
        hint: 'Multiply the results of the previous two steps.',
        explain: `O(${nm.H} | ${nm.E}) = ${R.odds0.html()} × ${R.LR.html()} = <b>${fd(R.odds1)}</b> (Ross Eq. 3.3).`,
        vizDuring: t(2),
        viz: t(3),
      }),
      numStep({
        prompt: `<b>Odds → probability.</b> What is P(${nm.H} | ${nm.E}) = O / (1 + O)? <span class="muted">(fraction or 4 decimals)</span>`,
        fields: [{ label: `P(${nm.H} | ${nm.E})`, answer: R.post }],
        hint: 'If O = a/b, then P = a/(a+b).',
        explain: `P(${nm.H} | ${nm.E}) = ${R.odds1.html()} / (1 + ${R.odds1.html()}) = <b>${fd(R.post)}</b>.`,
        vizDuring: t(3),
        viz: [t(4), vizAfter],
      }),
    ];
  }
  function bayesCheckStep(sc, R, vizAfter) {
    const nm = sc.nm;
    return numStep({
      prompt: `<b>Verify via a second method (Bayes's formula).</b> Compute P(${nm.H} ∩ ${nm.E}) = P(${nm.E} | ${nm.H})P(${nm.H}) and P(${nm.E}) = P(${nm.E} | ${nm.H})P(${nm.H}) + P(${nm.E} | ${nm.Hc})P(${nm.Hc}); P(${nm.H} | ${nm.E}) = P(${nm.H} ∩ ${nm.E}) / P(${nm.E}) should match the odds method. <span class="muted">(decimal or fraction)</span>`,
      fields: [
        { label: `P(${nm.H} ∩ ${nm.E})`, answer: R.joint[0] },
        { label: `P(${nm.E})`, answer: R.pE },
      ],
      hint: 'P(E) = P(H ∩ E) + P(H<sup>c</sup> ∩ E).',
      explain: `P(${nm.H} ∩ ${nm.E}) = ${pf(sc.hyps[0].like)}·${pf(sc.P)} = <b>${pf(R.joint[0])}</b>; P(${nm.H}<sup>c</sup> ∩ ${nm.E}) = ${pf(R.joint[1])}; P(${nm.E}) = <b>${pf(R.pE)}</b>.<br>P(${nm.H} | ${nm.E}) = ${pf(R.joint[0])} / ${pf(R.pE)} = ${fd(R.joint[0].div(R.pE))} — <b>identical</b> to ${fd(R.post)} from the odds method (both ways agree).`,
      viz: vizAfter,
    });
  }

  function oddsSteps(sc, R) {
    const nm = sc.nm;
    const vTree = treeViz(sc.hyps, sc.ev, { leaves: R.joint.map((x) => `= ${pf(x)}`), hl: [0], dimOthers: true, caption: 'Highlighted path: H → E' });
    const bars = ppBars(sc.hyps, [R.post, ONE.sub(R.post)], 'Prior and posterior probabilities (H and H^c)');
    const after = [vTree, bars];
    const steps = [];
    if (sc.kind === 'binary') {
      steps.push(
        choiceStep(
          {
            prompt: `<b>First check.</b> Since P(${nm.E} | ${nm.H}) = 1, does observing the evidence imply P(${nm.H} | ${nm.E}) = 1?`,
            hint: `P(${nm.H} | ${nm.E}) is not the same as P(${nm.E} | ${nm.H}); can ${nm.E} also occur under ${nm.Hc}?`,
            explain: `No. Even though P(${nm.E} | ${nm.H}) = 1, we have P(${nm.E} | ${nm.Hc}) = ${pf(sc.hyps[1].like)} > 0, so ${nm.E} can also be observed under ${nm.Hc}. The true value is P(${nm.H} | ${nm.E}) = ${fd(R.post)} < 1 (P(F|E) ≠ P(E|F), Week 3 p.60–61).`,
          },
          `No: since ${nm.E} can also occur under ${nm.Hc}, P(${nm.H} | ${nm.E}) < 1`,
          [`Yes: since the evidence is certain under ${nm.H}, ${nm.H} is certain as well`, `Yes: P(${nm.H} | ${nm.E}) = P(${nm.E} | ${nm.H}) always holds`]
        )
      );
    } else {
      steps.push(
        choiceStep(
          {
            prompt: 'Twins (a): How is P(SS) written by the law of total probability? (I: identical)',
            hint: 'Twins are either identical or fraternal: I and I<sup>c</sup> form a partition.',
            explain: 'P(SS) = P(SS | I)P(I) + P(SS | I<sup>c</sup>)P(I<sup>c</sup>): conditional probabilities are weighted by the probabilities of the conditioning events (Week 3 p.54–55, Week 4 p.39).',
          },
          'P(SS) = P(SS | I)P(I) + P(SS | I<sup>c</sup>)(1 − P(I))',
          ['P(SS) = P(SS | I) + P(SS | I<sup>c</sup>)', 'P(SS) = P(I | SS)P(I) + P(I<sup>c</sup> | SS)P(I<sup>c</sup>)', 'P(SS) = P(I) + P(I<sup>c</sup>)']
        )
      );
      steps.push(
        numStep({
          prompt: 'Identical twins are always of the same sex, and fraternal twins are of the same sex with probability 1/2. What are P(SS | I) and P(SS | I<sup>c</sup>)?',
          fields: [
            { label: 'P(SS | I)', answer: ONE },
            { label: 'P(SS | I<sup>c</sup>)', answer: F(1).div(2) },
          ],
          explain: 'Identical: P(SS | I) = <b>1</b>. Fraternal: P(SS | I<sup>c</sup>) = <b>1/2</b>.',
        })
      );
      steps.push(
        numStep({
          prompt: `Records give P(SS) = ${pf(sc.r)}. Solve the total probability equation for x = P(I): ${pf(sc.r)} = 1·x + (1/2)(1 − x). What is the proportion of identical twins x = P(I)? <span class="muted">(fraction or 4 decimals)</span>`,
          fields: [{ label: 'P(I)', answer: sc.P }],
          hint: 'r = x + (1 − x)/2 = (1 + x)/2 ⇒ x = 2r − 1.',
          explain: `r = x + (1 − x)/2 ⇒ x = 2r − 1 = 2·${pf(sc.r)} − 1 = <b>${pf(sc.P)}</b>. Check: ${pf(sc.P)} + (1 − ${pf(sc.P)})/2 = ${pf(R.pE)} = r ✓.`,
          vizDuring: oddsTable(R, 0, sc),
          viz: oddsTable(R, 0, sc),
        })
      );
    }
    chainSteps(sc, R, bars).forEach((s) => steps.push(s));
    steps.push(bayesCheckStep(sc, R, after));
    if (sc.key === 'doctor') {
      const surgery = R.post.ge(sc.threshold);
      steps.push(
        choiceStep(
          {
            prompt: `<b>Decision.</b> Doctor's rule: recommend surgery if P(H | E) ≥ 0.8, otherwise order additional tests. With P(H | E) = ${fd(R.post)}, what should the doctor recommend?`,
            explain: `${fd(R.post)} ${surgery ? '≥' : '<'} 0.8 ⇒ the doctor recommends <b>${surgery ? 'surgery' : 'additional tests'}</b>. (In the lecture notes example, 5/6 ≈ 0.833 ≥ 0.8 ⇒ surgery; Week 4 p.35.)`,
            viz: after,
          },
          surgery ? 'Recommend surgery (P(H | E) ≥ 0.8)' : 'Order additional tests (P(H | E) < 0.8)',
          [surgery ? 'Order additional tests (P(H | E) < 0.8)' : 'Recommend surgery (P(H | E) ≥ 0.8)']
        )
      );
    } else if (sc.key === 'inspector') {
      steps.push(
        choiceStep(
          {
            prompt: `<b>Interpretation.</b> How did the evidence (trait) change the odds?`,
            explain: `The odds increased from ${fd(R.odds0)} to ${fd(R.odds1)}, i.e., by a factor of L = ${fd(R.LR)} (L > 1: the evidence is more likely if guilty). Probability went from ${pf(sc.P)} to ${fd(R.post)}. Updating is <b>multiplicative</b> on odds, not applied directly to probability (Week 5 p.3).`,
            viz: after,
          },
          `Odds were multiplied by ${fd(R.LR)} (multiplicative update); probability increased`,
          [`${fd(R.LR)} was added to the odds (additive update)`, `P(H) was multiplied directly by ${fd(R.LR)}`, 'Odds did not change, only probability changed']
        )
      );
    } else {
      steps.push(
        choiceStep(
          {
            prompt: '<b>Interpretation.</b> How does observing a same-sex pair affect the probability of being identical?',
            explain: `L = P(SS | I)/P(SS | I<sup>c</sup>) = 1/(1/2) = 2 > 1: same-sex observation favors I. P(I) = ${pf(sc.P)} → P(I | SS) = ${fd(R.post)} (odds ×2). By Bayes: P(I | SS) = P(I)·1/P(SS) = ${pf(sc.P)}/${pf(sc.r)} = ${fd(R.post)} ✓ (Week 4 p.39).`,
            viz: after,
          },
          'P(I | SS) > P(I): it increased because L = 2 > 1',
          ['P(I | SS) = P(I): sex gives no information about identicalness', 'P(I | SS) < P(I): it decreased']
        )
      );
    }
    return steps;
  }

  const OPT_NOTES_ODDS = { key: 'notes', label: 'Use lecture notes example (inspector 15/17 · doctor 5/6 · twins 0.28)', type: 'checkbox', default: false };
  const OPT_SCEN_ODDS = {
    key: 'scenario',
    label: 'Scenario',
    type: 'select',
    default: 'mix',
    choices: [
      { value: 'mix', label: 'Mixed' },
      { value: 'inspector', label: 'Inspector' },
      { value: 'doctor', label: 'Doctor–diabetes' },
      { value: 'twins', label: 'Twins' },
    ],
  };

  function genOdds(rng, opts) {
    opts = opts || {};
    const want = opts.scenario && opts.scenario !== 'mix' ? opts.scenario : null;
    let sc, R;
    if (opts.notes) {
      sc = NOTES_ODDS[want || rng.pick(Object.keys(NOTES_ODDS))]();
      R = oddsSolve(sc.hyps, sc.P);
    } else {
      for (let tries = 0; tries < 500 && !sc; tries++) {
        const c = randomOdds(want || rng.pick(['inspector', 'doctor', 'twins']), rng);
        const r = oddsSolve(c.hyps, c.P);
        if (!okOdds(c, r)) continue;
        sc = c;
        R = r;
      }
      if (!sc) throw new Error('could not find a suitable odds problem');
    }
    const nm = sc.nm;
    const formulas = `<div class="model">O(${nm.H}) = P(${nm.H}) / (1 − P(${nm.H}))&nbsp;&nbsp;(probability → odds)<br>P(${nm.H}) = O / (1 + O)&nbsp;&nbsp;(odds → probability)<br>O(${nm.H} | ${nm.E}) = O(${nm.H}) · P(${nm.E} | ${nm.H}) / P(${nm.E} | ${nm.H}<sup>c</sup>)</div>`;
    return {
      title: sc.title + (opts.notes ? ' (lecture notes example)' : ''),
      statement: `<p>${sc.intro}</p>${formulas}<p>${sc.ask} <span class="muted">(fraction or 4 decimals)</span></p>${opts.notes ? `<p class="note">Lecture notes: ${sc.src}; see Week 5 p.1–3 for odds.</p>` : ''}`,
      viz: [treeViz(sc.hyps, sc.ev, {}), oddsTable(R, 0, sc)],
      steps: oddsSteps(sc, R),
      data: { scenario: sc.key, params: sc.params, P: sc.P, odds0: R.odds0, LR: R.LR, odds1: R.odds1, post: R.post, pE: R.pE, joint: R.joint, threshold: sc.threshold || null, surgery: sc.threshold ? R.post.ge(sc.threshold) : null },
      solution: `O(${nm.H}) = ${fd(R.odds0)}, L = ${fd(R.LR)}, O(${nm.H} | ${nm.E}) = ${fd(R.odds1)} ⇒ P(${nm.H} | ${nm.E}) = <b>${fd(R.post)}</b>` + (sc.key === 'twins' ? `; identical proportion P(I) = <b>${pf(sc.P)}</b>.` : sc.threshold ? (R.post.ge(sc.threshold) ? ' ⇒ surgery.' : ' ⇒ additional tests.') : '.'),
    };
  }

  PT.registerDrill({
    id: 'odds-update',
    topic: '3.5',
    title: 'Odds and updating with evidence',
    description: 'O(H) = P(H)/(1−P(H)): convert between probability and odds, update via new odds = old odds × P(E|H)/P(E|H<sup>c</sup>), and verify with Bayes\'s formula and a joint table. Scenarios: inspector, doctor–diabetes, twins.',
    options: [OPT_NOTES_ODDS, OPT_SCEN_ODDS],
    lib: { solveFormula, solveTable, solveBoth, pf, fd },
    oddsSolve,
    scenario: randomOdds,
    notesScenario: (k) => NOTES_ODDS[k](),
    generate: genOdds,
  });
})();
