/* English translation of ../bayes-tree.js — keep logic in sync */
/* Step-by-step interactive walkthrough — 3.4 Law of Total Probability and Bayes' Formula
   Sources: Week 3 p.54–64, Week 4 p.25–39, Week 5 p.1–22; Midterm 1 Q6 (DNA / 3 groups — a: uniform 5/20,8/20,7/20, b: equal prior 1/3 -> 257/840, 105/257, c: Group III eliminated -> 31/80, 15/31); In-class 3 Q2.
   PT.registerWalk({ topic: '3.4', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = exact exam / lecture notes examples; other seed = fresh clean scenarios via PT.rng(seed).
   Pure part tested in Node: tests/walk-bayes-tree.test.js. DOM only inside mount(). */
(function () {
  'use strict';
  const PT = window.PT;
  const Frac = PT.Frac;
  const F = (a, b) => (b === undefined ? PT.F(a) : new Frac(a, b));
  const ZERO = F(0);
  const ONE = F(1);

  // ------------------------------------------------------------------ pure helpers
  const sumN = (arr) => arr.reduce((a, b) => a + b, 0);
  const sumF = (arr) => arr.reduce((a, b) => a.add(b), ZERO);
  const fStr = (x) => x.toString();
  const fDec = (x, p = 4) => x.dec(p);
  const fPct = (x, p = 1) => `${x.mul(100).dec(p)}%`;
  const fShow = (x, p = 4) => (x.isInt() ? x.toString() : `${x.toString()} (≈ ${x.dec(p)})`);
  const fClean = (x) => {
    if (x.isInt()) return x.toString();
    for (let k = 1; k <= 3; k++) if (10n ** BigInt(k) % x.d === 0n) return x.dec(k);
    return x.toString();
  };
  const fracEq = (a, b) => a && b && a.eq(b);

  const gcdB = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
  };
  const lcmB = (a, b) => (a / gcdB(a, b)) * b;

  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ pure Bayes engine (two independent paths)
  // priors: Frac[], likes: Frac[]
  function solveBayes(priors, likes) {
    const n = priors.length;
    if (!sumF(priors).eq(ONE)) throw new Error('priors sum != 1');
    // Path 1: direct multiply + total probability + Bayes
    const joints = priors.map((p, i) => p.mul(likes[i]));
    const pE = sumF(joints);
    if (pE.isZero()) throw new Error('P(E) = 0');
    const posts = joints.map((j) => j.div(pE));
    if (!sumF(posts).eq(ONE)) throw new Error('posteriors sum != 1');

    // Path 2: common-denominator integer population counting (BigInt)
    let L1 = 1n, L2 = 1n;
    for (let i = 0; i < n; i++) {
      L1 = lcmB(L1, priors[i].d);
      L2 = lcmB(L2, likes[i].d);
    }
    const popN = L1 * L2;
    const withE = priors.map((p, i) => (p.n * (L1 / p.d)) * (likes[i].n * (L2 / likes[i].d)));
    const totE = withE.reduce((a, b) => a + b, 0n);
    const pE2 = new Frac(totE, popN);
    if (!pE.eq(pE2)) throw new Error('Bayes check P(E) mismatch');
    for (let i = 0; i < n; i++) {
      if (!posts[i].eq(new Frac(withE[i], totE))) throw new Error('Bayes check post mismatch');
    }
    return { priors, likes, joints, pE, posts };
  }

  // ------------------------------------------------------------------ 1) Rare disease model (Week 3 p.62–64)
  function solveDisease(prev, sens, fpr) {
    const pD = F(prev), pPosD = F(sens), pPosDc = F(fpr);
    const res = solveBayes([pD, ONE.sub(pD)], [pPosD, pPosDc]);
    const negRes = solveBayes([pD, ONE.sub(pD)], [ONE.sub(pPosD), ONE.sub(pPosDc)]);
    return {
      pD,
      pDc: ONE.sub(pD),
      pPosD,
      pPosDc,
      tpJoint: res.joints[0],
      fpJoint: res.joints[1],
      pPos: res.pE,
      ppv: res.posts[0],
      pDcGivenPos: res.posts[1],
      pDgivenNeg: negRes.posts[0],
    };
  }

  // ------------------------------------------------------------------ 2) 4-Step Tree Player (Seed 0 = Insurance Week 3 p.56 / In-class 3 Q2)
  function genPlayer(r, def) {
    if (def) {
      const res = solveBayes([F(3, 10), F(7, 10)], [F(4, 10), F(2, 10)]);
      return {
        title: 'Insurance · Accident-proneness (Week 3 p.56 / In-class 3 Q2)',
        intro: '30% of the population is accident-prone (A) and 70% is normal (Aᶜ). The probability of an accident within a year is 0.40 for accident-prone people and 0.20 for normal people. A policyholder had an accident in year 1 (E).',
        hNames: ['Accident-prone (A)', 'Normal (Aᶜ)'],
        hShort: ['A', 'Aᶜ'],
        evName: 'Accident (E)',
        evNeg: 'No accident (Eᶜ)',
        target: 0,
        res,
      };
    }
    for (let tries = 0; tries < 200; tries++) {
      const p1 = F(r.pick([2, 3, 4]), 10);
      const l1 = F(r.pick([4, 5, 6, 7]), 10);
      const l2 = F(r.pick([1, 2, 3]), 10);
      if (l1.eq(l2)) continue;
      const res = solveBayes([p1, ONE.sub(p1)], [l1, l2]);
      if (res.posts[0].d <= 50n) {
        return {
          title: 'Insurance · New rates',
          intro: `${fPct(p1, 0)} of the population is accident-prone (A) and ${fPct(ONE.sub(p1), 0)} is normal (Aᶜ). The probability of an accident in a year is ${fClean(l1)} for accident-prone people and ${fClean(l2)} for normal people. A new policyholder had an accident (E).`,
          hNames: ['Accident-prone (A)', 'Normal (Aᶜ)'],
          hShort: ['A', 'Aᶜ'],
          evName: 'Accident (E)',
          evNeg: 'No accident (Eᶜ)',
          target: 0,
          res,
        };
      }
    }
    return genPlayer(r, true);
  }

  // ------------------------------------------------------------------ 3) Midterm 1 Q6: 3-Group DNA (a / b / c)
  const DNA_CTXS = [
    {
      id: 'dna',
      title: 'Forensic DNA Database (3 Suspect Groups)',
      item: 'suspect',
      evWord: 'DNA match',
      evCode: 'M',
      groups: ['Group I', 'Group II', 'Group III'],
      gCodes: ['E₁', 'E₂', 'E₃'],
    },
    {
      id: 'warehouse',
      title: 'Quality Control · 3 Warehouse Lots',
      item: 'item',
      evWord: 'defective sensor',
      evCode: 'M',
      groups: ['Lot I', 'Lot II', 'Lot III'],
      gCodes: ['E₁', 'E₂', 'E₃'],
    },
  ];

  // sizes: [n1, n2, n3], matches: [m1, m2, m3]
  function solveDna(sizes, matches, ctx) {
    const N = sumN(sizes);
    const totalMatch = sumN(matches);
    const likes = sizes.map((n, i) => F(matches[i], n));
    // (a) Uniform selection over all N suspects: priors = [n1/N, n2/N, n3/N]
    const uniformPriors = sizes.map((n) => F(n, N));
    const partA = solveBayes(uniformPriors, likes);
    // Independent check: under uniform selection P(M) = totalMatch / N and P(E2|M) = matches[1] / totalMatch
    if (!partA.pE.eq(F(totalMatch, N))) throw new Error('DNA partA P(M) check');
    if (!partA.posts[1].eq(F(matches[1], totalMatch))) throw new Error('DNA partA post check');

    // (b) Equal priors on the 3 groups: [1/3, 1/3, 1/3]
    const equalPriors3 = [F(1, 3), F(1, 3), F(1, 3)];
    const partB = solveBayes(equalPriors3, likes);

    // (c) Group III ruled out -> restricted to Groups I & II with equal priors [1/2, 1/2]
    const equalPriors2 = [F(1, 2), F(1, 2)];
    const partC = solveBayes(equalPriors2, [likes[0], likes[1]]);

    // Independent renormalization check: partB posteriors[1] / (partB.posts[0] + partB.posts[1]) === partC.posts[1]
    const renormCheck = partB.posts[1].div(partB.posts[0].add(partB.posts[1]));
    if (!partC.posts[1].eq(renormCheck)) throw new Error('DNA partC renorm check failed');

    return { ctx, sizes, matches, N, totalMatch, likes, partA, partB, partC };
  }

  function genDna(r, def) {
    if (def) return solveDna([5, 8, 7], [2, 3, 1], DNA_CTXS[0]);
    for (let tries = 0; tries < 500; tries++) {
      const n1 = r.int(4, 8), n2 = r.int(5, 10), n3 = r.int(4, 9);
      if (n1 === n2 && n2 === n3) continue; // keep group sizes unequal so (a) != (b)
      const m1 = r.int(1, n1 - 1), m2 = r.int(1, n2 - 1), m3 = r.int(1, n3 - 1);
      const l1 = F(m1, n1), l2 = F(m2, n2), l3 = F(m3, n3);
      if (l1.eq(l2) || l2.eq(l3)) continue;
      const d = solveDna([n1, n2, n3], [m1, m2, m3], r.pick(DNA_CTXS));
      // (a) != (b) and clean denominators
      if (d.partA.pE.eq(d.partB.pE)) continue;
      if (d.partA.posts[1].eq(d.partB.posts[1])) continue;
      if (d.partB.posts[1].eq(d.partC.posts[1])) continue;
      if (d.partB.pE.d > 1000n || d.partB.posts[1].d > 500n || d.partC.posts[1].d > 150n) continue;
      return d;
    }
    return solveDna([5, 8, 7], [2, 3, 1], DNA_CTXS[0]);
  }

  // ------------------------------------------------------------------ 4) 3-Hypothesis Table Practice (Seed 0 = Flashlights Week 5 p.19)
  function genFlashlight(r, def) {
    if (def) {
      const priors = [F(2, 10), F(3, 10), F(5, 10)];
      const likes = [F(7, 10), F(4, 10), F(3, 10)];
      const res = solveBayes(priors, likes);
      return {
        title: 'Flashlight types (Week 5 p.19)',
        intro: 'A bin contains 3 types of flashlights: Type 1 (20%), Type 2 (30%), Type 3 (50%). The probabilities they last over 100 hours are 0.7, 0.4, and 0.3, respectively. A randomly chosen flashlight lasted over 100 hours (E).',
        names: ['Type 1', 'Type 2', 'Type 3'],
        evName: '>100 hr',
        target: 2, // Type 3 wins posterior!
        winner: 2,
        likeWinner: 0,
        res,
      };
    }
    for (let tries = 0; tries < 500; tries++) {
      const u = [1, 1, 1];
      for (let k = 0; k < 7; k++) u[r.int(0, 2)]++;
      const l = [r.int(2, 8), r.int(2, 8), r.int(2, 8)];
      const priors = u.map((x) => F(x, 10));
      const likes = l.map((x) => F(x, 10));
      const res = solveBayes(priors, likes);
      // Unique highest posterior
      const sorted = res.posts.map((v, i) => ({ v, i })).sort((a, b) => b.v.cmp(a.v));
      if (sorted[0].v.eq(sorted[1].v)) continue;
      const likeSorted = likes.map((v, i) => ({ v, i })).sort((a, b) => b.v.cmp(a.v));
      if (likeSorted[0].v.eq(likeSorted[1].v)) continue;
      if (res.posts[sorted[0].i].d > 200n) continue;
      return {
        title: 'Three suppliers · Durability',
        intro: `A warehouse stocks flashlights from 3 suppliers: Type 1 (${fPct(priors[0], 0)}), Type 2 (${fPct(priors[1], 0)}), Type 3 (${fPct(priors[2], 0)}). The probabilities they last over 100 hours are ${fClean(likes[0])}, ${fClean(likes[1])}, and ${fClean(likes[2])}, respectively. A random flashlight lasted over 100 hours (E).`,
        names: ['Type 1', 'Type 2', 'Type 3'],
        evName: '>100 hr',
        target: sorted[0].i,
        winner: sorted[0].i,
        likeWinner: likeSorted[0].i,
        res,
      };
    }
    return genFlashlight(r, true);
  }

  // ------------------------------------------------------------------ 5) Odds shortcut (Seed 0 = Week 5 p.4–5 Coins)
  function solveOdds(nA, nB, pHA, pHB) {
    const priorA = F(nA, nA + nB);
    const priorB = F(nB, nA + nB);
    const lA = F(pHA), lB = F(pHB);
    const priorOdds = priorA.div(priorB);
    const lr = lA.div(lB);
    const postOdds = priorOdds.mul(lr);
    const postP = postOdds.div(ONE.add(postOdds));
    const bayes = solveBayes([priorA, priorB], [lA, lB]);
    if (!postP.eq(bayes.posts[0])) throw new Error('odds != Bayes');
    return { nA, nB, priorA, priorB, lA, lB, priorOdds, lr, postOdds, postP, pE: bayes.pE };
  }

  function genOdds(r, def) {
    if (def) return solveOdds(2, 1, F(1, 4), F(3, 4));
    for (let tries = 0; tries < 200; tries++) {
      const nA = r.int(1, 4), nB = r.int(1, 4);
      const pHA = r.pick([F(1, 4), F(1, 3), F(2, 5), F(1, 5)]);
      const pHB = r.pick([F(3, 4), F(2, 3), F(4, 5), F(3, 5)]);
      if (pHA.eq(pHB)) continue;
      const o = solveOdds(nA, nB, pHA, pHB);
      if (o.postP.d <= 40n && !o.postOdds.eq(o.postP) && o.postOdds.lt(F(5))) return o;
    }
    return solveOdds(2, 1, F(1, 4), F(3, 4));
  }

  // ------------------------------------------------------------------ 6) Trap questions
  function buildQuizzes(dis, dna, fl, od, rs) {
    const rareQ = mcq(
      rs,
      'A blood test has 95% sensitivity, 1% false positive rate, and 0.5% prevalence. Why is the probability of actually having the disease given a positive test around 32.3% instead of 95%?',
      [
        'Because the disease is so rare that the 1% false positives from the large healthy population outnumber the true positives from the small diseased group',
        'Because 95% and 1% are multiplied together and divided by 3',
        'Because P(Disease | +) is always one-third of P(+ | Disease)',
        'The test is actually broken; its true sensitivity is 32.3%',
      ],
      0,
      'Out of 1000 people, about 5 are sick (~4.75 true positives) and 995 are healthy (~9.95 false positives) ⇒ 4.75 / 14.70 = 95/294 ≈ 32.3% (Week 3 p.64).',
      {
        1: 'Bayes’ formula weights both the numerator and denominator by the base rate (prevalence).',
        2: 'If prevalence were 5%, the same test would yield a posterior of 83.3% — there is no fixed ratio.',
        3: 'The sensitivity P(+ | Disease) = 95% is accurate; what changes is the reverse conditional probability P(Disease | +).',
      }
    );

    const flWinQ = mcq(
      rs,
      `After observing the evidence (${fl.evName}), which flashlight type is most likely?`,
      fl.names.map((n, i) => `${n} (posterior ${fStr(fl.res.posts[i])} ≈ ${fDec(fl.res.posts[i], 3)})`).concat(['All three are equally likely']),
      fl.winner,
      `The largest posterior belongs to ${fl.names[fl.winner]} (${fStr(fl.res.posts[fl.winner])}).${fl.winner !== fl.likeWinner ? ` Watch out: even though ${fl.names[fl.likeWinner]} has the highest likelihood, ${fl.names[fl.winner]} wins because its prior is larger!` : ''}`,
      (() => {
        const w = {};
        fl.names.forEach((n, i) => {
          if (i !== fl.winner) w[i] = `${n} has posterior ${fStr(fl.res.posts[i])} ≈ ${fDec(fl.res.posts[i], 3)}, whereas ${fl.names[fl.winner]} = ${fStr(fl.res.posts[fl.winner])} ≈ ${fDec(fl.res.posts[fl.winner], 3)}.`;
        });
        w[3] = 'Because the joint probabilities P(Fᵢ ∩ E) differ, the posteriors are not equal.';
        return w;
      })()
    );

    const trapQuiz = [
      // 1. P(A|B) vs P(B|A)
      mcq(
        rs,
        'For a diagnostic test, P(+ | Disease) = 0.95 is given. Which expression represents "the probability that a person who tests positive actually has the disease"?',
        [
          'P(Disease | +) — computed via Bayes’ formula using the prior P(Disease) and false-positive rate P(+ | Healthy)',
          'Directly 0.95, because P(+ | Disease) = P(Disease | +)',
          '1 − 0.95 = 0.05',
          'P(+ | Disease) × P(Disease) is enough; there is no need to divide by P(+)',
        ],
        0,
        'P(Disease | +) ≠ P(+ | Disease)! You must divide by P(+) = P(+|Disease)P(Disease) + P(+|Healthy)P(Healthy) (Week 3 p.62–64).',
        {
          1: 'Classic inverse-probability fallacy (prosecutor’s / base-rate fallacy): P(A|B) ≠ P(B|A).',
          2: '0.05 = P(− | Disease), which is the false-negative rate.',
          3: 'Without dividing by P(+), you only get the joint probability P(Disease ∩ +), not the conditional probability.',
        }
      ),
      // 2. Midterm 1 Q6 (a) vs (b): Group size vs equal prior
      mcq(
        rs,
        `Across 3 groups (${dna.sizes.join(', ')} people; total ${dna.N}), the match counts are ${dna.matches.join(', ')}. Under the assumption that "all three groups are EQUALLY likely", what is P(M)?`,
        [
          `${fStr(dna.partB.pE)} — priors (1/3, 1/3, 1/3)`,
          `${fStr(dna.partA.pE)} — priors (${dna.sizes.map((x) => x + '/' + dna.N).join(', ')})`,
          `${fStr(dna.likes[0].add(dna.likes[1]).add(dna.likes[2]))} — unweighted sum of conditional probabilities`,
          `${fStr(dna.partB.posts[1])} — this is the posterior P(E₂|M)`,
        ],
        0,
        `With equal priors (1/3), P(M) = (1/3)(${dna.matches[0]}/${dna.sizes[0]}) + (1/3)(${dna.matches[1]}/${dna.sizes[1]}) + (1/3)(${dna.matches[2]}/${dna.sizes[2]}) = ${fStr(dna.partB.pE)}.`,
        {
          1: `Group-size trap! ${fStr(dna.partA.pE)} applies when choosing uniformly at random from all ${dna.N} people (part (a)); here each group has prior 1/3!`,
          2: 'In the law of total probability, conditional probabilities must be weighted by their priors (1/3) before summing — otherwise the sum can even exceed 1!',
          3: `This is not P(M), it is the Bayes posterior P(E₂|M) = ${fStr(dna.partB.posts[1])}.`,
        }
      ),
      // 3. Midterm 1 Q6 (c): Renormalization when Group III is eliminated
      mcq(
        rs,
        `In the same problem, Group III is definitely ruled out (remaining Groups I and II have equal priors 1/2, 1/2). Given a match M, what is the updated P(E₂ | M)?`,
        [
          `${fStr(dna.partC.posts[1])} (with new denominator P(M) = ${fStr(dna.partC.pE)})`,
          `${fStr(dna.partB.posts[1])} (P(E₂|M) does not change even if Group III is eliminated)`,
          `${fStr(dna.partB.joints[1].div(dna.partB.pE.sub(dna.partB.joints[2])).div(2))} (multiply by new prior 1/2 and keep the old denominator)`,
          `${fStr(dna.likes[1])} (just the match rate inside Group II)`,
        ],
        0,
        `Once Group III is ruled out, the new priors are 1/2, 1/2 ⇒ P(M) = ${fStr(dna.partC.pE)}, P(E₂|M) = ${fStr(dna.partC.posts[1])}. (Renormalizing the old posteriors gives the exact same result!)`,
        {
          1: 'When a hypothesis is eliminated, the remaining probabilities must be renormalized to sum to 1; P(E₂|M) increases!',
          2: 'The denominator must also reflect the updated situation: sum only the Group I and II leaves.',
          3: `That is the reverse conditional P(M | E₂) = ${fStr(dna.likes[1])}.`,
        }
      ),
      // 4. Law of total probability weight trap
      mcq(
        rs,
        'For two complementary hypotheses F and Fᶜ, P(E|F) = 0.4, P(E|Fᶜ) = 0.2, and P(F) = 0.3. What is P(E)?',
        ['0.26', '0.60', '0.30', '0.12'],
        0,
        'Total probability is a weighted average: P(E) = (0.4)(0.3) + (0.2)(0.7) = 0.12 + 0.14 = 0.26 (Week 3 p.56).',
        {
          1: 'You forgot the weights and just added 0.4 + 0.2 = 0.60! Multiply by P(F)=0.3 and P(Fᶜ)=0.7.',
          2: '0.30 is the unweighted arithmetic mean (0.4+0.2)/2, which only holds when P(F) = 0.5.',
          3: '0.12 is only the P(E ∩ F) branch; remember to add the P(E ∩ Fᶜ) = 0.14 branch.',
        },
        { optw: 140 }
      ),
      // 5. Highest likelihood != highest posterior
      mcq(
        rs,
        'In a Bayes update, if P(E | F₁) is larger than for every other hypothesis, is P(F₁ | E) guaranteed to be the largest posterior?',
        [
          'No — if the prior P(F₁) is very small, another hypothesis with a larger prior can have a larger product P(E|Fᵢ)P(Fᵢ)',
          'Yes — the hypothesis that best explains the evidence always gets the highest posterior',
          'Yes — because the denominator P(E) is identical for all hypotheses and priors cancel out',
          'No — the posterior is always equal to the prior P(Fᵢ)',
        ],
        0,
        'E.g., Flashlights (Week 5 p.19): Type 1 has the highest likelihood 0.7, but Type 3 has prior 50%, so 0.5·0.3 = 0.15 > 0.2·0.7 = 0.14 ⇒ Type 3 wins!',
        {
          1: 'You ignored the prior probabilities! The numerator is the product P(E|Fᵢ)·P(Fᵢ).',
          2: 'Priors only cancel out when all hypotheses have EQUAL priors.',
          3: 'Whenever likelihoods differ, the posterior shifts away from the prior.',
        }
      ),
      // 6. Odds vs Probability
      mcq(
        rs,
        `After updating, the odds of a hypothesis are ${fStr(od.postOdds)}. What is the probability P(H | E) of this hypothesis?`,
        [
          `${fStr(od.postP)} (= odds / (1 + odds))`,
          `${fStr(od.postOdds)} (odds is already a probability)`,
          `${fStr(ONE.sub(od.postP))} (= 1 / (1 + odds))`,
          `${fStr(od.lr)} (the likelihood ratio)`,
        ],
        0,
        `If odds = α, then probability P = α / (1 + α) = (${fStr(od.postOdds)}) / (1 + ${fStr(od.postOdds)}) = ${fStr(od.postP)} (Week 5 p.5).`,
        {
          1: 'Odds ≠ probability! For instance, odds = 2/3 corresponds to probability (2/3)/(5/3) = 2/5 (Week 5 p.5).',
          2: '1 / (1 + odds) is the probability of the complement P(Hᶜ | E).',
          3: 'The likelihood ratio multiplies the prior odds to yield the posterior odds, not the probability itself.',
        },
        { optw: 190 }
      ),
    ];

    return { rareQ, flWinQ, trapQuiz };
  }

  // ------------------------------------------------------------------ scenario generator (pure, no DOM)
  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;

    const disease = solveDisease(F(5, 1000), F(95, 100), F(1, 100)); // Week 3 p.62–64 (95/294)
    const player = genPlayer(r, def);
    const dna = genDna(r, def);
    const flashlight = genFlashlight(r, def);
    const odds = genOdds(r, def);
    const quizzes = buildQuizzes(disease, dna, flashlight, odds, rs);

    return {
      seed,
      def,
      disease,
      player,
      dna,
      flashlight,
      odds,
      rareQ: quizzes.rareQ,
      flWinQ: quizzes.flWinQ,
      trapQuiz: quizzes.trapQuiz,
    };
  }

  // ================================================================== DOM & Styles
  const STEPS = [
    { t: 'Rare disease trap', sc: false },
    { t: '4-step tree', sc: true },
    { t: 'Live lab', sc: false },
    { t: 'Midterm 1 Q6 (a) · Uniform', sc: true },
    { t: 'Midterm 1 Q6 (b) · Equal prior', sc: true },
    { t: 'Midterm 1 Q6 (c) · Elimination', sc: true },
    { t: 'Your turn · Bayes table', sc: true },
    { t: 'Odds shortcut', sc: true },
    { t: 'Summary & traps', sc: true },
  ];

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('walk-bayes-css')) return;
    const st = document.createElement('style');
    st.id = 'walk-bayes-css';
    st.textContent = `
      .wb-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; margin: 10px 0; }
      .wb-kpi > div { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; }
      .wb-kpi .kl { font-size: 11.5px; color: var(--muted); }
      .wb-kpi .kv { font: 700 18px var(--mono); margin-top: 2px; }
      .wb-split { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); gap: 12px; align-items: start; }
      @media (max-width: 720px) { .wb-split { grid-template-columns: 1fr; } }
      .wb-panel { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 10px; }
      .wb-ptitle { font-size: 12px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px; }
      .wb-sl { display: grid; grid-template-columns: minmax(110px, 1fr) 1.3fr 54px; gap: 6px; align-items: center; font-size: 13px; margin: 4px 0; }
      .wb-sl output { font-family: var(--mono); font-weight: 700; text-align: right; }
      .wb-pills { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
      .wb-pill { font: 600 12px var(--font); padding: 4px 9px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
      .wb-pill:hover { border-color: var(--acc); }
      .wb-pill.on { background: var(--acc); border-color: var(--acc); color: #fff; }
      .wb-stepper { display: flex; flex-wrap: wrap; gap: 5px; margin: 8px 0; }
      .wb-st { font: 600 12px var(--font); padding: 5px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg); color: var(--muted); cursor: pointer; }
      .wb-st.done { background: var(--acc-soft); color: var(--acc); border-color: var(--acc); }
      .wb-st.now { background: var(--acc); color: #fff; border-color: var(--acc); }
      .wb-roster { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px; margin: 10px 0; }
      .wb-grp { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 10px; transition: opacity .2s; }
      .wb-grp.elim { opacity: 0.32; border-style: dashed; }
      .wb-grp-h { font-weight: 700; font-size: 13.5px; margin-bottom: 6px; display: flex; justify-content: space-between; }
      .wb-dots { display: flex; flex-wrap: wrap; gap: 5px; }
      .wb-person { width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font: 700 10.5px var(--mono); border: 1.5px solid var(--line); background: var(--card); color: var(--muted); }
      .wb-person.hit { background: var(--good); border-color: var(--good); color: #fff; }
      .wb-leg { display: flex; flex-wrap: wrap; gap: 6px 12px; font-size: 11.5px; color: var(--muted); margin-top: 6px; }
      .wb-leg i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; vertical-align: -1px; margin-right: 4px; }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const fracHtml = (a, b) => `<span class="w-frac"><span>${a}</span><span>${b}</span></span>`;
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');

  function mountFracQ(slot, sp, onOk) {
    slot.className = 'w-q';
    const ph = sp.intOnly ? 'integer' : 'e.g. 105/257 or 0.4086';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" autocomplete="off" spellcheck="false" placeholder="${ph}" style="width:${sp.intOnly ? '110px' : '175px'}" aria-label="answer">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Check</button><button class="btn ghost sm">Show</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input'), bs = slot.querySelectorAll('button'), fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => { fb.className = 'w-fb ok'; fb.innerHTML = html; slot.classList.add('solved'); if (!done) { done = true; if (onOk) onOk(); } };
    const check = () => {
      const raw = inp.value;
      const parsed = Frac.parse(raw);
      if (!parsed) { fb.className = 'w-fb bad'; fb.innerHTML = 'Enter a valid fraction (e.g. 105/257) or decimal (e.g. 0.4086).'; return; }
      const chk = PT.checkNum(raw, sp.ans, sp.tol);
      if (chk.ok) { ok('✓ ' + (sp.ok || `Correct: ${fShow(F(sp.ans))}`)); return; }
      const tr = (sp.traps || []).find((t) => t[0](parsed));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Not yet; double-check the numerator and denominator.');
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
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Not that one — try again.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chainQ(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountFracQ($(el, '#wq' + (i + 1)), sp, () => {
      if (sp.after) sp.after();
      if (++solved === specs.length && done) done();
    }));
  }

  // ------------------------------------------------------------------ Shared SVG components
  const H_COLORS = ['var(--good)', 'var(--acc)', 'var(--c-acc)'];

  // Live probability tree with branch width proportional to probability (2 or 3 hypotheses)
  // branches: [{ name, prior (num 0..1), priorTxt, like (num 0..1), likeTxt, joint (num), jointTxt, post (num), postTxt, color, elim }]
  // opts: { evName, evNeg, stage (1..4, default 4), focusIdx (-1 or i), compact }
  function renderBayesTreeSVG(branches, opts) {
    opts = opts || {};
    const stage = opts.stage || 4;
    const focusIdx = opts.focusIdx !== undefined ? opts.focusIdx : -1;
    const evName = opts.evName || 'E';
    const evNeg = opts.evNeg || 'Eᶜ';
    const n = branches.length;
    const W = 560, H = n === 2 ? 236 : 312;
    const rx = 42, ry = H / 2, mx = 205, lx = 390;
    const ys = n === 2 ? [66, 170] : [54, 156, 258];
    const dy = n === 2 ? 32 : 25;
    const sw = (p) => (1.2 + Math.max(0, Math.min(1, p)) * 9.5).toFixed(1);

    let g = '';
    branches.forEach((b, i) => {
      const y = ys[i], yE = y - dy, yN = y + dy;
      const col = b.color || H_COLORS[i % H_COLORS.length];
      const dimAll = !!b.elim;
      const dimNonFocus = stage >= 4 && focusIdx >= 0 && focusIdx !== i;
      const opBranch = dimAll ? 0.16 : dimNonFocus ? 0.45 : 0.92;
      const opNeg = dimAll ? 0.1 : stage >= 3 ? 0.2 : 0.55;

      // Level 1 branch: root -> F_i (width proportional to P(F_i))
      g += `<line x1="${rx}" y1="${ry}" x2="${mx}" y2="${y}" stroke="${col}" stroke-width="${sw(b.prior)}" opacity="${opBranch}" stroke-linecap="round"/>`;
      const p1x = (rx + mx) / 2 - 4, p1y = (ry + y) / 2 - 7;
      g += `<text x="${p1x}" y="${p1y}" text-anchor="middle" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11.5px;opacity:${dimAll ? 0.35 : 1}">${b.priorTxt}</text>`;

      // Level 2: F_i -> E (width proportional to joint or like)
      g += `<line x1="${mx}" y1="${y}" x2="${lx}" y2="${yE}" stroke="${col}" stroke-width="${sw(Math.max(b.joint, b.like * 0.45))}" opacity="${opBranch}" stroke-linecap="round"/>`;
      const p2x = (mx + lx) / 2, p2y = (y + yE) / 2 - 5;
      g += `<text x="${p2x}" y="${p2y}" text-anchor="middle" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11px;opacity:${dimAll ? 0.35 : 1}">${evName}: ${b.likeTxt}</text>`;

      // Level 2: F_i -> E^c
      const negP = Math.max(0, 1 - b.like);
      g += `<line x1="${mx}" y1="${y}" x2="${lx}" y2="${yN}" stroke="var(--muted)" stroke-width="${sw(negP * b.prior)}" opacity="${opNeg}" stroke-dasharray="${stage >= 3 ? '4 3' : ''}"/>`;
      g += `<text x="${(mx + lx) / 2}" y="${(y + yN) / 2 + 12}" text-anchor="middle" style="fill:var(--muted);font-family:var(--mono);font-size:10px;opacity:${opNeg}">${evNeg}: ${(negP * 100).toFixed(negP * 100 % 1 === 0 ? 0 : 1)}%</text>`;

      // Intermediate node F_i
      g += `<rect x="${mx - 42}" y="${y - 14}" width="84" height="28" rx="8" fill="var(--card)" stroke="${col}" stroke-width="${dimAll ? 1 : 2}" opacity="${dimAll ? 0.35 : 1}"/>`;
      g += `<text x="${mx}" y="${y + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:11.5px;opacity:${dimAll ? 0.45 : 1}">${b.name}</text>`;
      if (dimAll) {
        g += `<line x1="${mx - 44}" y1="${y - 14}" x2="${mx + 44}" y2="${y + 14}" stroke="var(--bad)" stroke-width="2.2"/>`;
      }

      // E leaf box (Stage 2+)
      if (stage >= 2) {
        const hl = !dimAll && (stage === 3 || focusIdx === i || (stage === 4 && focusIdx < 0));
        const txt = stage >= 4 && !dimAll && b.postTxt ? `${b.jointTxt} → ${b.postTxt}` : b.jointTxt;
        g += `<rect x="${lx}" y="${yE - 13}" width="162" height="26" rx="7" fill="${hl ? 'var(--card)' : 'var(--bg)'}" stroke="${col}" stroke-width="${hl ? 2 : 1}" opacity="${opBranch}"/>`;
        g += `<text x="${lx + 8}" y="${yE + 4}" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11px;opacity:${opBranch}">${dimAll ? 'eliminated (0)' : txt}</text>`;
      }
      // E^c leaf label
      g += `<text x="${lx + 6}" y="${yN + 4}" style="fill:var(--muted);font-family:var(--mono);font-size:10px;opacity:${opNeg}">${evNeg}</text>`;
    });

    // Root node
    g += `<circle cx="${rx}" cy="${ry}" r="20" fill="var(--card)" stroke="var(--acc)" stroke-width="2"/><text x="${rx}" y="${ry + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:11px">Start</text>`;

    return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Live probability tree">${g}</svg>`;
  }

  // 1000-person "natural frequency" 50×20 grid (inline SVG)
  // segments: [{ count (0..1000), color, label, faded }] — padded to 1000
  function render1000GridSVG(segments) {
    const W = 500, H = 206, cols = 50, rows = 20, cell = 9.4, gap = 1.6, ox = 15, oy = 8;
    const cells = [];
    segments.forEach((s) => {
      const k = Math.max(0, Math.round(s.count));
      for (let i = 0; i < k && cells.length < 1000; i++) cells.push(s);
    });
    while (cells.length < 1000) cells.push({ color: 'var(--line)', faded: true });

    let rects = '';
    for (let idx = 0; idx < 1000; idx++) {
      const r = Math.floor(idx / cols), c = idx % cols;
      const x = ox + c * cell, y = oy + r * cell;
      const s = cells[idx];
      rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cell - gap).toFixed(1)}" height="${(cell - gap).toFixed(1)}" rx="1.6" fill="${s.color}" opacity="${s.faded ? '0.26' : '0.92'}"/>`;
    }
    return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="1000-person natural frequency grid">${rects}</svg>`;
  }

  // Prior vs Posterior comparison bars (inline SVG)
  function renderPriorPostBars(names, priors, posts, colors) {
    const n = names.length, W = 560, H = 36 + n * 44, bx = 92, bw = 360;
    let g = `<rect x="${bx}" y="6" width="10" height="10" rx="2" fill="var(--muted)" opacity="0.45"/><text x="${bx + 15}" y="15" style="font-size:11px">Prior</text>`;
    g += `<rect x="${bx + 115}" y="6" width="10" height="10" rx="2" fill="var(--acc)"/><text x="${bx + 130}" y="15" style="font-size:11px">Posterior</text>`;
    names.forEach((nm, i) => {
      const y = 30 + i * 44;
      const col = colors[i % colors.length];
      const wPr = Math.max(2, priors[i] * bw);
      const wPo = Math.max(2, posts[i] * bw);
      g += `<text x="${bx - 8}" y="${y + 18}" text-anchor="end" style="fill:var(--ink);font-weight:700;font-size:12px">${nm}</text>`;
      g += `<rect x="${bx}" y="${y}" width="${wPr.toFixed(1)}" height="12" rx="3" fill="var(--muted)" opacity="0.4"/>`;
      g += `<text x="${(bx + wPr + 6).toFixed(1)}" y="${y + 10}" style="font-family:var(--mono);font-size:10.5px">${(priors[i] * 100).toFixed(1)}%</text>`;
      g += `<rect x="${bx}" y="${y + 15}" width="${wPo.toFixed(1)}" height="14" rx="3" fill="${col}" opacity="0.9"/>`;
      g += `<text x="${(bx + wPo + 6).toFixed(1)}" y="${y + 26}" style="fill:${col};font-family:var(--mono);font-weight:700;font-size:11.5px">${(posts[i] * 100).toFixed(1)}%</text>`;
    });
    return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Prior vs posterior comparison">${g}</svg>`;
  }

  /* ---------------- 1 · Rare disease trap (slider + live tree + 1000 people) */
  function s1(el, sc) {
    let prevPct = 0.5, sensPct = 95, fprPct = 1; // Week 3 p.62–64 default

    el.innerHTML = `${kick('Why Bayes? · Week 3 p.62–64')}<h2>A 95%-accurate test came back positive — are you really sick?</h2>
      <p>A blood test detects a disease with <b>95%</b> sensitivity and only a <b>1%</b> false positive rate in healthy people. Only <b>0.5%</b> of the population has the disease. Your test came back positive! Intuition says “95% chance I'm sick” — but looking at <b>1000 people</b> reveals the truth:</p>
      <div class="w-box">
        <div class="wb-pills" id="pre1">
          <button class="wb-pill on" data-p="0.5,95,1">📘 Lecture notes (0.5% / 95% / 1%)</button>
          <button class="wb-pill" data-p="5,95,1">Common (5%)</button>
          <button class="wb-pill" data-p="25,95,1">High risk (25%)</button>
          <button class="wb-pill" data-p="0.1,99,1">Very rare (0.1%, 99% test)</button>
        </div>
        <div class="wb-sl"><span>Prevalence <b>P(Disease)</b></span><input type="range" id="rPrev" min="0.1" max="50" step="0.1" value="0.5" aria-label="prevalence"><output id="oPrev">0.5%</output></div>
        <div class="wb-sl"><span>Sensitivity <b>P(+ | Disease)</b></span><input type="range" id="rSens" min="50" max="100" step="1" value="95" aria-label="sensitivity"><output id="oSens">95%</output></div>
        <div class="wb-sl"><span>False positive <b>P(+ | Healthy)</b></span><input type="range" id="rFpr" min="0.5" max="20" step="0.5" value="1" aria-label="false positive"><output id="oFpr">1.0%</output></div>

        <div class="wb-kpi" id="kpi1"></div>
        <div class="wb-split">
          <div class="wb-panel"><div class="wb-ptitle">Live probability tree (width ∝ probability)</div><div id="tree1"></div></div>
          <div class="wb-panel"><div class="wb-ptitle">1000-person natural frequency grid</div><div id="grid1"></div><div class="wb-leg" id="leg1"></div></div>
        </div>
        <div class="w-callout" id="ins1" style="margin-bottom:0"></div>
      </div>
      <div id="m1"></div>`;

    function draw() {
      $(el, '#rPrev').value = prevPct; $(el, '#oPrev').textContent = `${prevPct.toFixed(1)}%`;
      $(el, '#rSens').value = sensPct; $(el, '#oSens').textContent = `${sensPct}%`;
      $(el, '#rFpr').value = fprPct; $(el, '#oFpr').textContent = `${fprPct.toFixed(1)}%`;

      const pD = prevPct / 100, se = sensPct / 100, fp = fprPct / 100;
      const tp = pD * se, fn = pD * (1 - se), fpJ = (1 - pD) * fp, tn = (1 - pD) * (1 - fp);
      const pPos = tp + fpJ;
      const ppv = pPos > 0 ? tp / pPos : 0;

      // Exact fraction (show 95/294 when matching the lecture notes defaults!)
      const isNotes = Math.abs(prevPct - 0.5) < 1e-9 && sensPct === 95 && Math.abs(fprPct - 1) < 1e-9;
      const ppvExact = isNotes ? '95/294 ≈ ' : '';

      $(el, '#kpi1').innerHTML = `
        <div><div class="kl">True positive (TP / 1000)</div><div class="kv" style="color:var(--good)">${(tp * 1000).toFixed(1)} <small class="w-note">people</small></div></div>
        <div><div class="kl">False positive (FP / 1000)</div><div class="kv" style="color:var(--bad)">${(fpJ * 1000).toFixed(1)} <small class="w-note">people</small></div></div>
        <div><div class="kl">Total positive P(+)</div><div class="kv">${(pPos * 100).toFixed(2)}%</div></div>
        <div><div class="kl">P(Disease | Test +)</div><div class="kv" style="color:var(--acc)">${ppvExact}${(ppv * 100).toFixed(1)}%</div></div>`;

      $(el, '#tree1').innerHTML = renderBayesTreeSVG([
        { name: 'Disease', prior: pD, priorTxt: `${prevPct.toFixed(1)}%`, like: se, likeTxt: `${sensPct}%`, joint: tp, jointTxt: `${(tp * 100).toFixed(2)}%`, post: ppv, postTxt: `P=${(ppv * 100).toFixed(1)}%`, color: 'var(--good)' },
        { name: 'Healthy', prior: 1 - pD, priorTxt: `${(100 - prevPct).toFixed(1)}%`, like: fp, likeTxt: `${fprPct.toFixed(1)}%`, joint: fpJ, jointTxt: `${(fpJ * 100).toFixed(2)}%`, post: 1 - ppv, postTxt: `P=${((1 - ppv) * 100).toFixed(1)}%`, color: 'var(--bad)' },
      ], { evName: '+', evNeg: '−', stage: 4, focusIdx: 0 });

      // Round to 1000 people (ensure TP >= 1 visible if tp > 0)
      const tpC = tp > 0 ? Math.max(1, Math.round(tp * 1000)) : 0;
      const fpC = fpJ > 0 ? Math.max(1, Math.round(fpJ * 1000)) : 0;
      const fnC = Math.round(fn * 1000);
      const tnC = Math.max(0, 1000 - tpC - fpC - fnC);
      $(el, '#grid1').innerHTML = render1000GridSVG([
        { count: tpC, color: 'var(--good)' },
        { count: fpC, color: 'var(--bad)' },
        { count: fnC, color: 'var(--warn)', faded: true },
        { count: tnC, color: 'var(--muted)', faded: true },
      ]);
      $(el, '#leg1').innerHTML = `
        <span><i style="background:var(--good)"></i>True + (~${(tp * 1000).toFixed(1)})</span>
        <span><i style="background:var(--bad)"></i>False + (~${(fpJ * 1000).toFixed(1)})</span>
        <span><i style="background:var(--warn);opacity:.4"></i>False − (~${(fn * 1000).toFixed(1)})</span>
        <span><i style="background:var(--muted);opacity:.3"></i>True − (~${(tn * 1000).toFixed(1)})</span>`;

      $(el, '#ins1').innerHTML = fpJ > tp
        ? `<b>Base-rate fallacy in action!</b> Most of the ~${(pPos * 1000).toFixed(1)} people testing positive are actually <b>healthy</b> (${(fpJ * 1000).toFixed(1)} false + vs ${(tp * 1000).toFixed(1)} true +).${isNotes ? ' Lecture notes Week 3 p.64: out of 200 people, 0.95 true + / (0.95 + 1.99) = <b>95/294 ≈ 32.31%</b>.' : ''} Drag the prevalence slider to 5% and see what happens!`
        : `<b>Prevalence increased:</b> Now true positives (${(tp * 1000).toFixed(1)}) outnumber false positives (${(fpJ * 1000).toFixed(1)}) ⇒ P(Disease | +) = <b>${(ppv * 100).toFixed(1)}%</b>. Same test, completely different meaning in a higher-risk population!`;
    }

    $(el, '#rPrev').oninput = (e) => { prevPct = +e.target.value; draw(); };
    $(el, '#rSens').oninput = (e) => { sensPct = +e.target.value; draw(); };
    $(el, '#rFpr').oninput = (e) => { fprPct = +e.target.value; draw(); };
    el.querySelectorAll('#pre1 button').forEach((b) => (b.onclick = () => {
      const [p, s, f] = b.dataset.p.split(',').map(Number);
      prevPct = p; sensPct = s; fprPct = f;
      el.querySelectorAll('#pre1 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();
    mountMcq($(el, '#m1'), sc.rareQ);
  }

  /* ---------------- 2 · 4-Step Tree Player + Clickable Formula */
  function s2(el, sc) {
    const P = sc.player, R = P.res;
    let stg = 1;
    const STG_DESC = [
      '<b>Step 1 · Label branches:</b> Write the prior probabilities P(Fᵢ) from the root, and the conditional likelihoods P(E | Fᵢ) at the second level. Branch thickness is proportional to probability!',
      `<b>Step 2 · Multiply leaves:</b> Use the multiplication rule to find each evidence leaf: P(${P.hShort[0]}∩E) = ${fClean(R.priors[0])}·${fClean(R.likes[0])} = <b>${fClean(R.joints[0])}</b>, P(${P.hShort[1]}∩E) = ${fClean(R.priors[1])}·${fClean(R.likes[1])} = <b>${fClean(R.joints[1])}</b>.`,
      `<b>Step 3 · Sum evidence leaves = P(E):</b> Law of Total Probability (Eq. 3.4): P(E) = ${fClean(R.joints[0])} + ${fClean(R.joints[1])} = <b>${fShow(R.pE)}</b>. The Eᶜ branches are now inactive!`,
      `<b>Step 4 · Target leaf / total = Posterior:</b> Bayes’ formula (Eq. 3.5): P(${P.hShort[0]} | E) = ${fClean(R.joints[0])} / ${fClean(R.pE)} = <b>${fShow(R.posts[0])}</b> (prior ${fPct(R.priors[0], 0)} → posterior ${fPct(R.posts[0], 1)}!).`,
    ];

    el.innerHTML = `${kick('Mechanism · 4 fixed steps')}<h2>Every Bayes problem solves in the same 4 steps</h2>
      <p><b>${P.title}:</b> ${P.intro}</p>
      <div class="w-box">
        <div class="wb-stepper" id="stPills">
          <button class="wb-st" data-s="1">1 · Label branches</button>
          <button class="wb-st" data-s="2">2 · Multiply leaves</button>
          <button class="wb-st" data-s="3">3 · Sum = P(E)</button>
          <button class="wb-st" data-s="4">4 · Divide = Posterior</button>
        </div>
        <div id="tree2"></div>
        <div class="w-callout" id="stTxt2"></div>
        <div class="w-row">
          <button class="btn ghost sm" id="p2Prev">◀ Previous stage</button>
          <button class="btn primary sm" id="p2Next">Next stage ▶</button>
        </div>
      </div>

      <div class="w-box">
        <p style="margin-top:0"><b>Click any part of Bayes’ formula (Eq. 3.5):</b></p>
        <div class="w-formula" style="font-size:19px">
          <span class="w-part w-conf" data-p="post">P(F<sub>j</sub> | E)</span> =
          ${fracHtml('<span class="w-part w-var" data-p="like">P(E | F<sub>j</sub>)</span> · <span class="w-part w-acc" data-p="prior">P(F<sub>j</sub>)</span>', '<span class="w-part w-ok" data-p="ev">Σ<sub>i</sub> P(E | F<sub>i</sub>) · P(F<sub>i</sub>)</span>')}
        </div>
        <div class="w-cards">
          <div class="w-card" data-p="prior" style="--c:var(--c-acc)"><div class="w-acc">P(F<sub>j</sub>) · Prior</div><p class="w-note">Initial belief / group share <i>before</i> seeing evidence. Forms a partition: Σ P(Fᵢ) = 1.</p></div>
          <div class="w-card" data-p="like" style="--c:var(--c-var)"><div class="w-var">P(E | F<sub>j</sub>) · Likelihood</div><p class="w-note">“If F<sub>j</sub> is true, how likely is evidence E?” Usually given directly in the problem.</p></div>
          <div class="w-card" data-p="ev" style="--c:var(--good)"><div class="w-ok">P(E) · Total Probability</div><p class="w-note">Sum of all E leaves (Eq. 3.4). The same denominator is shared across all hypotheses.</p></div>
          <div class="w-card" data-p="post" style="--c:var(--c-conf)"><div class="w-conf">P(F<sub>j</sub> | E) · Posterior</div><p class="w-note">Updated probability <i>after</i> observing evidence E. Always sums to 1: Σ P(F<sub>j</sub>|E) = 1.</p></div>
        </div>
      </div>`;

    const branches = [0, 1].map((i) => ({
      name: P.hNames[i],
      prior: R.priors[i].toNumber(),
      priorTxt: fClean(R.priors[i]),
      like: R.likes[i].toNumber(),
      likeTxt: fClean(R.likes[i]),
      joint: R.joints[i].toNumber(),
      jointTxt: `P=${fClean(R.joints[i])}`,
      post: R.posts[i].toNumber(),
      postTxt: `${fStr(R.posts[i])}`,
      color: H_COLORS[i],
    }));

    function draw() {
      el.querySelectorAll('#stPills button').forEach((b) => {
        const s = +b.dataset.s;
        b.classList.toggle('now', s === stg);
        b.classList.toggle('done', s < stg);
      });
      $(el, '#tree2').innerHTML = renderBayesTreeSVG(branches, {
        evName: P.evName, evNeg: P.evNeg, stage: stg, focusIdx: stg === 4 ? 0 : -1,
      });
      $(el, '#stTxt2').innerHTML = STG_DESC[stg - 1];
      $(el, '#p2Prev').disabled = stg <= 1;
      $(el, '#p2Next').textContent = stg >= 4 ? 'Restart ↺' : 'Next stage ▶';
    }
    el.querySelectorAll('#stPills button').forEach((b) => (b.onclick = () => { stg = +b.dataset.s; draw(); }));
    $(el, '#p2Prev').onclick = () => { stg = Math.max(1, stg - 1); draw(); };
    $(el, '#p2Next').onclick = () => { stg = stg >= 4 ? 1 : stg + 1; draw(); };
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    draw();
  }

  /* ---------------- 3 · Live Lab (3 Hypotheses: Prior + Likelihood sliders + Tree + 1000 people) */
  function s3(el) {
    // 3 prior weights (auto-normalized) + 3 likelihoods (%)
    let w = [10, 10, 10]; // equal prior 1/3, 1/3, 1/3
    let l = [40, 38, 14]; // close to Midterm 1 Q6 (2/5=40%, 3/8=37.5%, 1/7=14.3%)
    let labels = ['Group I', 'Group II', 'Group III'];

    const PRESETS = [
      { id: 's6b', lbl: '📘 Midterm 1 Q6 (b) Equal prior (1/3)', w: [10, 10, 10], l: [40, 37.5, 14.3], names: ['Group I', 'Group II', 'Group III'] },
      { id: 's6a', lbl: '📘 Midterm 1 Q6 (a) Group size (5,8,7)', w: [5, 8, 7], l: [40, 37.5, 14.3], names: ['Group I', 'Group II', 'Group III'] },
      { id: 's6c', lbl: '📘 Midterm 1 Q6 (c) Group III = 0', w: [10, 10, 0], l: [40, 37.5, 14.3], names: ['Group I', 'Group II', 'Group III'] },
      { id: 'fl', lbl: '📘 Flashlights Week 5 p.19 (20%/30%/50%)', w: [2, 3, 5], l: [70, 40, 30], names: ['Type 1', 'Type 2', 'Type 3'] },
    ];

    el.innerHTML = `${kick('Live lab · 3 hypotheses')}<h2>How do the tree and 1000-person grid respond to Priors and Likelihoods?</h2>
      <p>Pick a preset or drag the sliders. As you adjust the prior weights (<b>try setting Group III to 0!</b>) and likelihoods, watch the <b>branch widths</b>, <b>1000-person grid</b>, and <b>posterior bars</b> update in real time.</p>
      <div class="w-box">
        <div class="wb-pills" id="pre3">${PRESETS.map((p, i) => `<button class="wb-pill${i === 0 ? ' on' : ''}" data-i="${i}">${p.lbl}</button>`).join('')}</div>
        <div class="w-grid2">
          <div>
            <div class="wb-ptitle">Prior weights (auto-normalized to 100%)</div>
            <div class="wb-sl"><span id="ln0" style="color:var(--good);font-weight:700">Group I</span><input type="range" id="rw0" min="0" max="20" step="1"><output id="ow0"></output></div>
            <div class="wb-sl"><span id="ln1" style="color:var(--acc);font-weight:700">Group II</span><input type="range" id="rw1" min="0" max="20" step="1"><output id="ow1"></output></div>
            <div class="wb-sl"><span id="ln2" style="color:var(--c-acc);font-weight:700">Group III</span><input type="range" id="rw2" min="0" max="20" step="1"><output id="ow2"></output></div>
          </div>
          <div>
            <div class="wb-ptitle">Likelihoods P(E | Fᵢ)</div>
            <div class="wb-sl"><span>P(E | F₁)</span><input type="range" id="rl0" min="0" max="100" step="0.5"><output id="ol0"></output></div>
            <div class="wb-sl"><span>P(E | F₂)</span><input type="range" id="rl1" min="0" max="100" step="0.5"><output id="ol1"></output></div>
            <div class="wb-sl"><span>P(E | F₃)</span><input type="range" id="rl2" min="0" max="100" step="0.5"><output id="ol2"></output></div>
          </div>
        </div>
        <div class="wb-kpi" id="kpi3"></div>
        <div class="wb-split">
          <div class="wb-panel"><div class="wb-ptitle">Live 3-branch probability tree</div><div id="tree3"></div></div>
          <div class="wb-panel"><div class="wb-ptitle">1000-person natural frequency grid</div><div id="grid3"></div><div class="wb-leg" id="leg3"></div></div>
        </div>
        <div class="wb-panel" style="margin-top:10px"><div class="wb-ptitle">Prior → Posterior shift</div><div id="bars3"></div></div>
      </div>`;

    function draw() {
      const wSum = w[0] + w[1] + w[2] || 1;
      const pr = w.map((x) => x / wSum);
      const lk = l.map((x) => x / 100);
      const jn = pr.map((p, i) => p * lk[i]);
      const pE = jn[0] + jn[1] + jn[2];
      const po = jn.map((x) => (pE > 0 ? x / pE : 0));

      for (let i = 0; i < 3; i++) {
        $(el, '#ln' + i).textContent = labels[i];
        $(el, '#rw' + i).value = w[i];
        $(el, '#ow' + i).textContent = `${(pr[i] * 100).toFixed(1)}%`;
        $(el, '#rl' + i).value = l[i];
        $(el, '#ol' + i).textContent = `${l[i].toFixed(1)}%`;
      }

      const bestI = po.reduce((b, v, i) => (v > po[b] ? i : b), 0);
      $(el, '#kpi3').innerHTML = `
        <div><div class="kl">Total probability P(E)</div><div class="kv">${(pE * 100).toFixed(2)}%</div></div>
        <div><div class="kl">Evidence (E) per 1000</div><div class="kv">${(pE * 1000).toFixed(0)} <small class="w-note">people</small></div></div>
        <div><div class="kl">Most likely hypothesis (Posterior)</div><div class="kv" style="color:${H_COLORS[bestI]}">${labels[bestI]} (${(po[bestI] * 100).toFixed(1)}%)</div></div>`;

      $(el, '#tree3').innerHTML = renderBayesTreeSVG([0, 1, 2].map((i) => ({
        name: labels[i],
        prior: pr[i],
        priorTxt: `${(pr[i] * 100).toFixed(1)}%`,
        like: lk[i],
        likeTxt: `${l[i].toFixed(1)}%`,
        joint: jn[i],
        jointTxt: `${(jn[i] * 100).toFixed(1)}%`,
        post: po[i],
        postTxt: `P=${(po[i] * 100).toFixed(1)}%`,
        color: H_COLORS[i],
        elim: w[i] === 0,
      })), { evName: 'E', evNeg: 'Eᶜ', stage: 4 });

      const cE = jn.map((x) => Math.round(x * 1000));
      const cNeg = Math.max(0, 1000 - cE[0] - cE[1] - cE[2]);
      $(el, '#grid3').innerHTML = render1000GridSVG([
        { count: cE[0], color: H_COLORS[0] },
        { count: cE[1], color: H_COLORS[1] },
        { count: cE[2], color: H_COLORS[2] },
        { count: cNeg, color: 'var(--muted)', faded: true },
      ]);
      $(el, '#leg3').innerHTML = [0, 1, 2].map((i) => `<span><i style="background:${H_COLORS[i]}"></i>${labels[i]}∩E (~${(jn[i] * 1000).toFixed(0)})</span>`).join('') + `<span><i style="background:var(--muted);opacity:.3"></i>Eᶜ (~${cNeg})</span>`;
      $(el, '#bars3').innerHTML = renderPriorPostBars(labels, pr, po, H_COLORS);
    }

    for (let i = 0; i < 3; i++) {
      $(el, '#rw' + i).oninput = (e) => {
        const v = +e.target.value;
        const other = w.reduce((s, x, j) => (j === i ? s : s + x), 0);
        if (v === 0 && other === 0) return; // avoid all-zero priors
        w[i] = v; draw();
      };
      $(el, '#rl' + i).oninput = (e) => { l[i] = +e.target.value; draw(); };
    }
    el.querySelectorAll('#pre3 button').forEach((b) => (b.onclick = () => {
      const p = PRESETS[+b.dataset.i];
      w = p.w.slice(); l = p.l.slice(); labels = p.names.slice();
      el.querySelectorAll('#pre3 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();
  }

  // Group member badges (Midterm 1 Q6 visualization)
  function renderDnaRoster(D, elimIdx) {
    return `<div class="wb-roster">${D.sizes.map((sz, i) => {
      const elim = i === elimIdx;
      const dots = Array.from({ length: sz }, (_, k) => `<span class="wb-person${k < D.matches[i] ? ' hit' : ''}" title="${k < D.matches[i] ? D.ctx.evWord : 'no match'}">${k < D.matches[i] ? D.ctx.evCode : '·'}</span>`).join('');
      return `<div class="wb-grp${elim ? ' elim' : ''}">
        <div class="wb-grp-h"><span style="color:${H_COLORS[i]}">${D.ctx.groups[i]} (${D.ctx.gCodes[i]})</span><span class="w-note">${elim ? 'ELIMINATED' : `${D.matches[i]}/${sz} match`}</span></div>
        <div class="wb-dots">${dots}</div>
      </div>`;
    }).join('')}</div>`;
  }

  /* ---------------- 4 · Midterm 1 Q6 (a): Uniform selection (group-size prior) */
  function s4(el, sc) {
    const D = sc.dna, A = D.partA;
    el.innerHTML = `${kick(sc.def ? 'Midterm 1 Q6 (a) · Exact solution' : 'Midterm 1 Q6 (a) template · New numbers')}<h2>Prior = group size (uniform selection)</h2>
      <div class="w-quote">A database has <b>${D.N} ${D.ctx.item}s</b> across 3 groups: ${D.ctx.groups.map((g, i) => `<b>${g}</b> (${D.sizes[i]} ${D.ctx.item}s, ${D.matches[i]} ${D.matches[i] === 1 ? 'match' : 'matches'})`).join(' · ')}.<br>
      <b>(a)</b> If <b>one ${D.ctx.item}</b> is chosen <b>uniformly at random</b> from all <b>${D.N}</b>, what is the probability <b>P(${D.ctx.evCode})</b> of a ${D.ctx.evWord}?</div>
      ${renderDnaRoster(D, -1)}
      <div class="w-callout"><b>Key distinction:</b> Because selection is <b>uniform</b> over all ${D.N} ${D.ctx.item}s, the prior probabilities are proportional to group sizes:
      <code>P(E₁) = ${D.sizes[0]}/${D.N}</code>, <code>P(E₂) = ${D.sizes[1]}/${D.N}</code>, <code>P(E₃) = ${D.sizes[2]}/${D.N}</code>.</div>
      ${qslots(3)}<div id="done4"></div>`;

    chainQ(el, [
      { label: `① Under uniform selection, ${D.ctx.groups[1]} prior P(E₂) =`, ans: A.priors[1], show: `${D.sizes[1]}/${D.N}`, sol: `${D.sizes[1]}/${D.N} = <b>${fShow(A.priors[1])}</b>`, ok: `${D.sizes[1]}/${D.N} = <b>${fShow(A.priors[1])}</b>.`,
        traps: [[(u) => fracEq(u, F(1, 3)), `1/3 is the “equally likely groups” assumption in part (b)! In part (a) we pick uniformly from all ${D.N} ⇒ ${D.sizes[1]}/${D.N}.`]] },
      { label: `② Likelihood inside ${D.ctx.groups[1]}, P(${D.ctx.evCode} | E₂) =`, ans: D.likes[1], show: `${D.matches[1]}/${D.sizes[1]}`, sol: `${D.matches[1]}/${D.sizes[1]} = <b>${fShow(D.likes[1])}</b>`, ok: `${D.matches[1]}/${D.sizes[1]} = <b>${fShow(D.likes[1])}</b>.` },
      {
        label: `③ Total probability P(${D.ctx.evCode}) = Σ P(${D.ctx.evCode} | Eᵢ)·P(Eᵢ) =`,
        ans: A.pE,
        show: fStr(A.pE),
        sol: D.sizes.map((s, i) => `(${D.matches[i]}/${s})·(${s}/${D.N})`).join(' + ') + ` = ${D.totalMatch}/${D.N} = <b>${fShow(A.pE)}</b>`,
        ok: `Group sizes cancel in numerators and denominators: (${D.matches.join(' + ')})/${D.N} = ${D.totalMatch}/${D.N} = <b>${fShow(A.pE)}</b>!`,
        traps: [[(u) => fracEq(u, D.partB.pE), `That is part (b)’s equal-prior (1/3) answer! In part (a), the priors are ${D.sizes.map((s) => s + '/' + D.N).join(', ')}.`]],
      },
    ], () => {
      $(el, '#done4').innerHTML = `<div class="w-callout"><b>(a) complete:</b> Under uniform selection, P(M) = <b>${fShow(A.pE)}</b> and P(E₂|M) = ${D.matches[1]}/${D.totalMatch} = <b>${fStr(A.posts[1])}</b>. Now let’s see what changes in part (b) when priors become <b>1/3, 1/3, 1/3</b>!</div>`;
    });
  }

  /* ---------------- 5 · Midterm 1 Q6 (b): Equal prior (1/3) vs Uniform + Bayes */
  function s5(el, sc) {
    const D = sc.dna, A = D.partA, B = D.partB;
    let priorMode = 'equal'; // 'equal' | 'uniform'

    el.innerHTML = `${kick(sc.def ? 'Midterm 1 Q6 (b) · Exact solution' : 'Midterm 1 Q6 (b) template · New numbers')}<h2>Why does the answer change with equal priors (1/3, 1/3, 1/3)?</h2>
      <div class="w-quote"><b>(b)</b> Based on an independent clue, each of the three groups is <b>equally likely (1/3, 1/3, 1/3)</b>. Given a ${D.ctx.evWord} (${D.ctx.evCode}), what is the probability <b>P(E₂ | ${D.ctx.evCode})</b> that it belongs to <b>${D.ctx.groups[1]}</b>?</div>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="pm5">
            <button data-m="equal" class="on">(b) Equal prior (1/3, 1/3, 1/3)</button>
            <button data-m="uniform">(a) Group size (${D.sizes.map((s) => s + '/' + D.N).join(', ')})</button>
          </span>
          <span class="w-note" id="pmLbl5"></span>
        </div>
        <div id="tree5"></div>
        <div class="wb-kpi" id="kpi5"></div>
      </div>
      <p><b>Compute step-by-step with exact fractions for equal priors (1/3):</b></p>
      ${qslots(3)}<div id="done5"></div>`;

    function draw() {
      const M = priorMode === 'equal' ? B : A;
      $(el, '#pmLbl5').innerHTML = priorMode === 'equal' ? 'Matches in smaller groups carry higher per-member weight!' : `All ${D.N} ${D.ctx.item}s equally likely`;
      $(el, '#tree5').innerHTML = renderBayesTreeSVG([0, 1, 2].map((i) => ({
        name: D.ctx.groups[i],
        prior: M.priors[i].toNumber(),
        priorTxt: priorMode === 'equal' ? '1/3' : `${D.sizes[i]}/${D.N}`,
        like: D.likes[i].toNumber(),
        likeTxt: `${D.matches[i]}/${D.sizes[i]}`,
        joint: M.joints[i].toNumber(),
        jointTxt: `${fStr(M.joints[i])}`,
        post: M.posts[i].toNumber(),
        postTxt: `P=${fStr(M.posts[i])}`,
        color: H_COLORS[i],
      })), { evName: D.ctx.evCode, evNeg: D.ctx.evCode + 'ᶜ', stage: 4, focusIdx: 1 });
      $(el, '#kpi5').innerHTML = `
        <div><div class="kl">P(${D.ctx.evCode}) (total probability)</div><div class="kv">${fStr(M.pE)} <small class="w-note">≈ ${fDec(M.pE)}</small></div></div>
        <div><div class="kl">P(E₂ ∩ ${D.ctx.evCode}) (${D.ctx.groups[1]} share)</div><div class="kv" style="color:var(--acc)">${fStr(M.joints[1])}</div></div>
        <div><div class="kl">P(E₂ | ${D.ctx.evCode})</div><div class="kv" style="color:var(--good)">${fStr(M.posts[1])} <small class="w-note">≈ ${fDec(M.posts[1], 3)}</small></div></div>`;
    }
    el.querySelectorAll('#pm5 button').forEach((b) => (b.onclick = () => {
      priorMode = b.dataset.m;
      el.querySelectorAll('#pm5 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    chainQ(el, [
      {
        label: `① ${D.ctx.groups[1]} leaf: P(E₂ ∩ ${D.ctx.evCode}) = (1/3) · (${D.matches[1]}/${D.sizes[1]}) =`,
        ans: B.joints[1],
        show: fStr(B.joints[1]),
        sol: `(1/3)·(${D.matches[1]}/${D.sizes[1]}) = <b>${fShow(B.joints[1])}</b> (others: E₁ = ${fStr(B.joints[0])}, E₃ = ${fStr(B.joints[2])})`,
        ok: `<b>${fShow(B.joints[1])}</b> (all leaves: ${B.joints.map(fStr).join(', ')}).`,
        traps: [[(u) => fracEq(u, A.joints[1]), `That uses the uniform prior (${D.sizes[1]}/${D.N})! Here the prior is 1/3.`]],
      },
      {
        label: `② Total probability P(${D.ctx.evCode}) = ${B.joints.map(fStr).join(' + ')} =`,
        ans: B.pE,
        show: fStr(B.pE),
        sol: `${B.joints.map(fStr).join(' + ')} = <b>${fShow(B.pE)}</b>`,
        ok: `<b>${fShow(B.pE)}</b>!${sc.def ? ' (Midterm 1 Key: 257/840 ✓)' : ''}`,
        traps: [
          [(u) => fracEq(u, A.pE), `That is part (a)’s uniform selection result (${fStr(A.pE)})! Here the priors are 1/3, 1/3, 1/3.`],
          [(u) => fracEq(u, sumF(D.likes)), 'You forgot to multiply by the prior 1/3! Multiply the sum of the 3 likelihoods by 1/3.'],
        ],
      },
      {
        label: `③ Bayes posterior: P(E₂ | ${D.ctx.evCode}) = P(E₂ ∩ ${D.ctx.evCode}) / P(${D.ctx.evCode}) =`,
        ans: B.posts[1],
        show: fStr(B.posts[1]),
        sol: `(${fStr(B.joints[1])}) / (${fStr(B.pE)}) = <b>${fShow(B.posts[1])}</b>`,
        ok: `<b>${fShow(B.posts[1])}</b>!${sc.def ? ' (Midterm 1 Key: 105/257 ≈ 0.409 ✓)' : ''}`,
        traps: [
          [(u) => fracEq(u, A.posts[1]), `Group-size trap! ${fStr(A.posts[1])} is the posterior under uniform selection; with equal priors it is ${fStr(B.posts[1])}.`],
          [(u) => fracEq(u, D.likes[1]), `Reverse-direction trap! ${fStr(D.likes[1])} = P(${D.ctx.evCode} | E₂), while we want P(E₂ | ${D.ctx.evCode}).`],
        ],
      },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>Check:</b> Three posteriors: E₁ = ${fStr(B.posts[0])}, E₂ = <b>${fStr(B.posts[1])}</b>, E₃ = ${fStr(B.posts[2])} — sum = 1 ✓.</div>`;
    });
  }

  /* ---------------- 6 · Midterm 1 Q6 (c): Renormalization when Group III is eliminated */
  function s6(el, sc) {
    const D = sc.dna, B = D.partB, C = D.partC;
    let elim = true;

    el.innerHTML = `${kick(sc.def ? 'Midterm 1 Q6 (c) · Exact solution' : 'Midterm 1 Q6 (c) template · New numbers')}<h2>How does the tree update when ${D.ctx.groups[2]} is ruled out?</h2>
      <div class="w-quote"><b>(c)</b> New evidence rules out <b>${D.ctx.groups[2]} completely</b>. Now only ${D.ctx.groups[0]} and ${D.ctx.groups[1]} remain, with equal priors (<b>1/2, 1/2</b>). Given ${D.ctx.evWord} (${D.ctx.evCode}), what is the updated <b>P(E₂ | ${D.ctx.evCode})</b>?</div>
      <div class="w-box">
        <div class="w-row" style="justify-content:space-between;margin-bottom:8px">
          <span class="w-seg" id="el6">
            <button data-e="0">Before: 3 groups (1/3, 1/3, 1/3)</button>
            <button data-e="1" class="on">After: ${D.ctx.groups[2]} ruled out (1/2, 1/2)</button>
          </span>
          <span class="w-note" id="elLbl6"></span>
        </div>
        ${renderDnaRoster(D, 2)}
        <div id="tree6"></div>
      </div>
      <p><b>Compute the updated values:</b></p>
      ${qslots(2)}
      <div id="done6"></div>
      <div class="w-callout"><b>Two paths = same answer!</b><br>
        • <b>Path 1 (new tree, prior 1/2):</b> P(E₂|M) = (${fStr(C.joints[1])}) / (${fStr(C.pE)}) = <b>${fStr(C.posts[1])}</b><br>
        • <b>Path 2 (renormalize old posteriors):</b> In part (b), the odds of ${D.ctx.groups[0]} and ${D.ctx.groups[1]} were <code>${fStr(B.posts[0])}</code> and <code>${fStr(B.posts[1])}</code>; drop ${D.ctx.groups[2]} and divide by their sum: <code>${B.posts[1].n} / (${B.posts[0].n} + ${B.posts[1].n}) = ${B.posts[1].n}/${B.posts[0].n + B.posts[1].n} = <b>${fStr(C.posts[1])}</b></code> ✓!</div>`;

    function draw() {
      $(el, '#elLbl6').innerHTML = elim ? `${D.ctx.groups[2]} removed → remaining 2 groups become 1/2, 1/2` : `${D.ctx.groups[2]} not eliminated yet`;
      const brs = elim
        ? [
          { name: D.ctx.groups[0], prior: 0.5, priorTxt: '1/2', like: D.likes[0].toNumber(), likeTxt: `${D.matches[0]}/${D.sizes[0]}`, joint: C.joints[0].toNumber(), jointTxt: fStr(C.joints[0]), post: C.posts[0].toNumber(), postTxt: `P=${fStr(C.posts[0])}`, color: H_COLORS[0] },
          { name: D.ctx.groups[1], prior: 0.5, priorTxt: '1/2', like: D.likes[1].toNumber(), likeTxt: `${D.matches[1]}/${D.sizes[1]}`, joint: C.joints[1].toNumber(), jointTxt: fStr(C.joints[1]), post: C.posts[1].toNumber(), postTxt: `P=${fStr(C.posts[1])}`, color: H_COLORS[1] },
          { name: D.ctx.groups[2], prior: 0, priorTxt: '0', like: D.likes[2].toNumber(), likeTxt: `${D.matches[2]}/${D.sizes[2]}`, joint: 0, jointTxt: '0', post: 0, postTxt: '0', color: H_COLORS[2], elim: true },
        ]
        : [0, 1, 2].map((i) => ({
          name: D.ctx.groups[i], prior: 1 / 3, priorTxt: '1/3', like: D.likes[i].toNumber(), likeTxt: `${D.matches[i]}/${D.sizes[i]}`, joint: B.joints[i].toNumber(), jointTxt: fStr(B.joints[i]), post: B.posts[i].toNumber(), postTxt: `P=${fStr(B.posts[i])}`, color: H_COLORS[i],
        }));
      $(el, '#tree6').innerHTML = renderBayesTreeSVG(brs, { evName: D.ctx.evCode, evNeg: D.ctx.evCode + 'ᶜ', stage: 4, focusIdx: 1 });
    }
    el.querySelectorAll('#el6 button').forEach((b) => (b.onclick = () => {
      elim = b.dataset.e === '1';
      el.querySelectorAll('#el6 button').forEach((x) => x.classList.toggle('on', x === b));
      draw();
    }));
    draw();

    chainQ(el, [
      {
        label: `① New total probability P(${D.ctx.evCode}) = (1/2)(${D.matches[0]}/${D.sizes[0]}) + (1/2)(${D.matches[1]}/${D.sizes[1]}) =`,
        ans: C.pE,
        show: fStr(C.pE),
        sol: `${fStr(C.joints[0])} + ${fStr(C.joints[1])} = <b>${fShow(C.pE)}</b>`,
        ok: `<b>${fShow(C.pE)}</b>!${sc.def ? ' (Midterm 1 Key: 31/80 ✓)' : ''}`,
        traps: [[(u) => fracEq(u, B.pE), `That is the old 3-group P(${D.ctx.evCode})! With ${D.ctx.groups[2]} eliminated, the priors are 1/2, 1/2.`]],
      },
      {
        label: `② Updated posterior P(E₂ | ${D.ctx.evCode}) =`,
        ans: C.posts[1],
        show: fStr(C.posts[1]),
        sol: `(${fStr(C.joints[1])}) / (${fStr(C.pE)}) = <b>${fShow(C.posts[1])}</b>`,
        ok: `<b>${fShow(C.posts[1])}</b>!${sc.def ? ' (Midterm 1 Key: 15/31 ≈ 0.484 ✓)' : ''} Eliminating ${D.ctx.groups[2]} raised ${D.ctx.groups[1]}’s probability from ${fPct(B.posts[1])} to ${fPct(C.posts[1])}.`,
        traps: [
          [(u) => fracEq(u, B.posts[1]), `Old 3-group value (${fStr(B.posts[1])})! Since ${D.ctx.groups[2]} was ruled out, you must renormalize.`],
          [(u) => fracEq(u, D.likes[1]), `Reverse direction P(${D.ctx.evCode}|E₂) = ${fStr(D.likes[1])}!`],
        ],
      },
    ], () => {
      $(el, '#done6').innerHTML = `<div class="w-callout"><b>Midterm 1 Q6 (a)+(b)+(c) complete!</b> (a) ${fStr(D.partA.pE)} · (b) P(M)=${fStr(B.pE)}, P(E₂|M)=${fStr(B.posts[1])} · (c) P(M)=${fStr(C.pE)}, P(E₂|M)=<b>${fStr(C.posts[1])}</b>.</div>`;
    });
  }

  /* ---------------- 7 · Your turn: 4-step Bayes table (Flashlights Week 5 p.19) */
  function s7(el, sc) {
    const FL = sc.flashlight, R = FL.res;
    let filled = 0;

    el.innerHTML = `${kick(sc.def ? 'Your turn · Week 5 p.19 (Flashlight types)' : 'Your turn · New numbers')}<h2>Fill in the Bayes table from start to finish</h2>
      <div class="w-quote">${FL.intro}</div>
      <div class="w-tblwrap" id="btbl7"></div>
      ${qslots(3)}
      <div id="m7"></div>
      <div id="bars7" style="margin-top:10px"></div>`;

    function drawTbl() {
      let h = `<table class="w-tbl"><tr><th>Hypothesis</th><th>Prior P(Fᵢ)</th><th>Likelihood P(E|Fᵢ)</th><th>Joint P(Fᵢ∩E)</th><th>Posterior P(Fᵢ|E)</th></tr>`;
      FL.names.forEach((nm, i) => {
        const jTxt = filled >= 1 ? fClean(R.joints[i]) : '?';
        const pTxt = filled >= 3 ? `${fStr(R.posts[i])} (≈${fDec(R.posts[i], 3)})` : '?';
        h += `<tr><th>${nm}</th><td class="num">${fClean(R.priors[i])}</td><td class="num">${fClean(R.likes[i])}</td><td class="num${filled >= 1 ? ' hlx' : ''}">${jTxt}</td><td class="num${filled >= 3 && i === FL.winner ? ' hl' : ''}">${pTxt}</td></tr>`;
      });
      h += `<tr><th>Total</th><td class="num">1</td><td class="num">—</td><td class="num${filled >= 2 ? ' hl' : ''}">${filled >= 2 ? fClean(R.pE) : '?'}</td><td class="num">${filled >= 3 ? '1' : '?'}</td></tr></table>`;
      $(el, '#btbl7').innerHTML = h;
      if (filled >= 3) {
        $(el, '#bars7').innerHTML = `<div class="wb-panel"><div class="wb-ptitle">Prior → Posterior comparison</div>${renderPriorPostBars(FL.names, R.priors.map((x) => x.toNumber()), R.posts.map((x) => x.toNumber()), H_COLORS)}</div>`;
      }
    }
    drawTbl();

    const t = FL.target;
    chainQ(el, [
      {
        label: `① Joint probability of ${FL.names[t]}: P(${FL.names[t]} ∩ E) = P(${FL.names[t]}) · P(E | ${FL.names[t]}) =`,
        ans: R.joints[t],
        show: fClean(R.joints[t]),
        sol: `${fClean(R.priors[t])} × ${fClean(R.likes[t])} = <b>${fShow(R.joints[t])}</b>`,
        ok: `<b>${fShow(R.joints[t])}</b>. All joint probabilities filled in the table: ${R.joints.map(fClean).join(', ')}.`,
        after: () => { filled = Math.max(filled, 1); drawTbl(); },
      },
      {
        label: `② Total probability P(E) = Σ P(Fᵢ ∩ E) =`,
        ans: R.pE,
        show: fClean(R.pE),
        sol: `${R.joints.map(fClean).join(' + ')} = <b>${fShow(R.pE)}</b>`,
        ok: `P(E) = <b>${fShow(R.pE)}</b>!`,
        traps: [[(u) => fracEq(u, sumF(R.likes).div(3)), 'That is the unweighted average (you ignored the priors)! Sum the 3 prior-weighted leaves.']],
        after: () => { filled = Math.max(filled, 2); drawTbl(); },
      },
      {
        label: `③ Bayes posterior: P(${FL.names[t]} | E) =`,
        ans: R.posts[t],
        show: fStr(R.posts[t]),
        sol: `${fClean(R.joints[t])} / ${fClean(R.pE)} = <b>${fShow(R.posts[t])}</b>`,
        ok: `<b>${fShow(R.posts[t])}</b>! All posteriors are now revealed in the table.`,
        traps: [[(u) => fracEq(u, R.likes[t]), `That is the likelihood P(E|${FL.names[t]}); remember to divide by P(E) = ${fClean(R.pE)}.`]],
        after: () => { filled = 3; drawTbl(); },
      },
    ]);
    mountMcq($(el, '#m7'), sc.flWinQ);
  }

  /* ---------------- 8 · Odds shortcut (Week 5 p.1–6, Eq. 3.3) */
  function s8(el, sc) {
    const O = sc.odds;
    el.innerHTML = `${kick(sc.def ? 'Shortcut · Week 5 p.4–5 (Coins)' : 'Odds shortcut · New numbers')}<h2>Update two hypotheses without computing P(E): Odds!</h2>
      <p>With two complementary hypotheses (H and Hᶜ), <b>Eq. 3.3</b> cancels out P(E) in the denominator:</p>
      <div class="w-formula" style="font-size:18px">new odds = old odds × ${fracHtml('P(E | H)', 'P(E | Hᶜ)')} &nbsp;&nbsp;⇒&nbsp;&nbsp; P(H | E) = ${fracHtml('new odds', '1 + new odds')}</div>
      <div class="w-quote">A bag contains <b>${O.nA} Type-A coins</b> (probability of heads <b>${fStr(O.lA)}</b>) and <b>${O.nB} Type-B coin${O.nB === 1 ? '' : 's'}</b> (probability of heads <b>${fStr(O.lB)}</b>). One coin is picked at random, tossed, and lands <b>heads (H)</b>. What is <b>P(A | heads)</b>?</div>
      ${qslots(3)}<div id="done8"></div>`;

    chainQ(el, [
      { label: `① Old odds: P(A) / P(B) = (${O.nA}/${O.nA + O.nB}) / (${O.nB}/${O.nA + O.nB}) =`, ans: O.priorOdds, show: fStr(O.priorOdds), sol: `${O.nA}/${O.nB} = <b>${fStr(O.priorOdds)}</b>`, ok: `Old odds = <b>${fStr(O.priorOdds)}</b>.` },
      {
        label: `② New odds = old odds × [P(heads|A) / P(heads|B)] =`,
        ans: O.postOdds,
        show: fStr(O.postOdds),
        sol: `(${fStr(O.priorOdds)}) × (${fStr(O.lA)} / ${fStr(O.lB)}) = (${fStr(O.priorOdds)}) × (${fStr(O.lr)}) = <b>${fStr(O.postOdds)}</b>`,
        ok: `New odds = <b>${fStr(O.postOdds)}</b>. (Careful: this is still <b>odds</b>, not probability!)`,
        traps: [[(u) => fracEq(u, O.priorOdds.div(O.lr)), 'You inverted the likelihood ratio: P(heads|A) goes in the numerator and P(heads|B) in the denominator.']],
      },
      {
        label: `③ Convert to probability: P(A | heads) = new odds / (1 + new odds) =`,
        ans: O.postP,
        show: fStr(O.postP),
        sol: `(${fStr(O.postOdds)}) / (1 + ${fStr(O.postOdds)}) = <b>${fShow(O.postP)}</b>`,
        ok: `<b>${fShow(O.postP)}</b>! (Check via direct tree: P(heads) = ${fStr(O.pE)} ⇒ P(A|heads) = ${fStr(O.postP)} ✓.)`,
        traps: [[(u) => fracEq(u, O.postOdds), `Trap! ${fStr(O.postOdds)} is the new <b>odds</b>; convert to probability using α/(1+α) = ${fStr(O.postP)}.`]],
      },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Tip:</b> If the likelihood ratio P(E|H)/P(E|Hᶜ) &gt; 1, evidence favors H (odds increase); if &lt; 1, it disfavors H (odds decrease); if = 1, the evidence is uninformative.</div>`;
    });
  }

  /* ---------------- 9 · Summary & trap quiz */
  function s9(el, sc) {
    el.innerHTML = `${kick('Summary & exam check')}<h2>Total Probability &amp; Bayes in 4 steps on the exam</h2>
      <div class="w-box"><ol class="w-steps">
        <li><b>Label branches:</b> Read the priors carefully — is it “uniform selection from all individuals” (group size) or “equally likely groups” (1/k)?</li>
        <li><b>Multiply leaves:</b> Compute <code>P(Fᵢ ∩ E) = P(Fᵢ)·P(E | Fᵢ)</code> for every hypothesis.</li>
        <li><b>Sum evidence leaves:</b> <code>P(E) = Σ P(Fᵢ ∩ E)</code> (Law of Total Probability — never forget the prior weights!).</li>
        <li><b>Divide and check:</b> <code>P(Fⱼ | E) = P(Fⱼ ∩ E) / P(E)</code>; all posteriors must sum to <b>1</b>! If a hypothesis is eliminated, renormalize the remaining ones.</li>
      </ol></div>
      <div class="w-row" style="justify-content:space-between"><b>Trap quiz</b><span id="score9" class="w-note">0 / ${sc.trapQuiz.length} answered</span></div>
      ${sc.trapQuiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
      <div class="w-row" style="margin-top:10px">
        <a class="btn ghost" href="#/t/3.1/adim">← 3.1 Conditional Probability walkthrough</a>
        <a class="btn primary" href="#/d/bayes-basic">🧮 Bayes drill (2–4 hypotheses)</a>
        <a class="btn ghost" href="#/d/bayes-test">🧮 Diagnostic test drill</a>
        <a class="btn ghost" href="#/t/3.4/kavram">✅ 3.4 concept quiz</a>
      </div>
      <p class="w-note">Source: END252E Week 3 p.54–64, Week 4 p.25–39, Week 5 p.1–22; Midterm 1 Q6; In-class 3 Q2. ${sc.def ? 'Seed 0 = exact exam and lecture-note numbers.' : 'These numbers were randomly generated.'}</p>`;

    const N = sc.trapQuiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N ? `${ans} / ${N} answered · first-try correct: ${right}` : `<b style="color:var(--ink)">${right} / ${N} correct on first try</b>${right === N ? ' · immune to Bayes traps 🎯' : ' · review the red ones'}`;
    };
    sc.trapQuiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
  }

  const RENDER = [s1, s2, s3, s4, s5, s6, s7, s8, s9];

  function mount(host, o) {
    injectStyle();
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
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Numbers: exam / lecture notes example' : `🎲 Numbers: newly generated <span class="seed" title="This link reopens the exact same numbers">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 New numbers</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Back to lecture notes / exam example</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Back</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 With new numbers</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Restart with new numbers ↺' : 'Next: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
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
    topic: '3.4',
    title: 'Step-by-step: total probability and Bayes’ tree',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { solveBayes, solveDisease, solveDna, solveOdds, DNA_CTXS },
  });
})();
