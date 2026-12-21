/* English translation of ../bayes-ex.js — keep logic in sync */
/* 3.6 · Bayes examples (Week 5 p.4–22): coin urn + 3-card family, lost plane search, lot inspection.
   Likelihoods are built from conditional probability and the multiplication rule.

   1) 'bayes-coins-urn'  (Week 5 p.4–6, 12, 17–18)
      coins: a type-A coins (heads prob pA) + b type-B coins (pB); one drawn at random and flipped;
             P(A|E) = P(E|A)P(A) / (P(E|A)P(A) + P(E|B)P(B)).   notes: 2×A(1/4)+1×B(3/4), H → P(A|H) = 2/5
      cards: x RR, y BB, z RB cards; top face is color e; P(opposite color on bottom) = z/(2·ER+z) = P(RB | top e).
             notes: x=y=z=1, top red → 1/3
   2) 'plane-search'     (Week 5 p.13–16)
      m ∈ {3,4} regions, priors p_i, region 1 searched and not found (E): P(E|R_1)=β1, P(E|R_j)=1 (j≠1).
      notes: m=3, p=1/3, β1=2/5 → 1/6, 5/12, 5/12.
   3) 'lot-inspection'   (Week 5 p.20–22)
      lot of N items with d ∈ ds defectives (prior π_d), n items tested, k defectives found (k=0 or k=1);
      P(E|L_d) = C(d,k)·C(N−d,n−k)/C(N,n) (hypergeometric).
      notes: N=20, n=2, π=.6/.3/.1, k=0 → P(E|L1)=9/10, P(E|L2)=153/190, P(L0|E)=190/301≈0.6312. */
(function () {
  const PT = window.PT;
  const F = PT.F;
  const Fr = PT.Frac;
  const C = PT.comb.C;
  const q = (a, b) => new Fr(a, b);
  const ONE = F(1);
  const sub = (t) => `<sub>${t}</sub>`;
  const sd = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d]);
  const fh = (x) => x.html();
  const fs = (x) => x.show(4);
  const sumF = (a) => a.reduce((x, y) => x.add(y), F(0));
  const NOTE4 = '<span class="muted">(fraction or 4 decimals)</span>';
  const choice = (prompt, opts, extra) =>
    Object.assign({ kind: 'choice', prompt, options: opts.map(([html, correct]) => ({ html, correct: !!correct })) }, extra);

  // Index of maximum element; returns -1 if difference with second largest < margin (single-answer gate)
  function argmaxUnique(vals, margin) {
    let bi = 0;
    vals.forEach((v, i) => { if (v.gt(vals[bi])) bi = i; });
    for (let i = 0; i < vals.length; i++) if (i !== bi && vals[bi].toNumber() - vals[i].toNumber() < margin) return -1;
    return bi;
  }
  const inRange = (x, lo, hi) => x.toNumber() >= lo && x.toNumber() <= hi;

  // =====================================================================================================
  // 1) COINS + CARDS
  // =====================================================================================================
  const COIN_P = ['1/10', '1/5', '1/4', '3/10', '1/3', '2/5', '1/2', '3/5', '2/3', '7/10', '3/4', '4/5', '9/10'].map((s) => F(s));
  const SEQ_TXT = {
    H: 'heads (H)',
    T: 'tails (T)',
    HH: 'two heads in two flips (HH)',
    TT: 'two tails in two flips (TT)',
    HT: 'heads on the first flip, tails on the second (H then T)',
  };
  const seqLik = (p, seq) => [...seq].reduce((r, c) => r.mul(c === 'H' ? p : ONE.sub(p)), ONE);

  function solveCoins(P) {
    const n = P.a + P.b;
    const prior = [q(P.a, n), q(P.b, n)];
    const lik = [seqLik(P.pA, P.ev), seqLik(P.pB, P.ev)];
    const joint = [lik[0].mul(prior[0]), lik[1].mul(prior[1])];
    const pe = joint[0].add(joint[1]);
    const post = [joint[0].div(pe), joint[1].div(pe)];
    return { prior, lik, joint, pe, post };
  }
  // Second method: enumerate each coin individually; joint distribution of (coin, flip sequence); condition on E.
  function tableCoins(P) {
    const coins = [];
    for (let i = 0; i < P.a; i++) coins.push({ t: 0, p: P.pA });
    for (let i = 0; i < P.b; i++) coins.push({ t: 1, p: P.pB });
    const n = coins.length;
    const L = P.ev.length;
    const seqs = [];
    (function rec(s) {
      if (s.length === L) return seqs.push(s);
      rec(s + 'H');
      rec(s + 'T');
    })('');
    const cell = (coin, s) => q(1, n).mul([...s].reduce((r, c) => r.mul(c === 'H' ? coin.p : ONE.sub(coin.p)), ONE));
    let total = F(0);
    seqs.forEach((s) => coins.forEach((c) => (total = total.add(cell(c, s)))));
    if (!total.eq(1)) throw new Error('coins: joint table sum is not 1');
    const num = [F(0), F(0)];
    coins.forEach((c) => (num[c.t] = num[c.t].add(cell(c, P.ev))));
    const pe = num[0].add(num[1]);
    return { pe, post: [num[0].div(pe), num[1].div(pe)] };
  }

  const KF = [2, 0, 1]; // number of red faces in types KK (R-R), SS (B-B), KS (R-B)
  function solveCards(P) {
    const cnt = [P.x, P.y, P.z];
    const n = P.x + P.y + P.z;
    const prior = cnt.map((c) => q(c, n));
    const eF = KF.map((k) => (P.e === 'K' ? k : 2 - k)); // number of color-e faces per card
    const lik = eF.map((f) => q(f, 2));
    const joint = prior.map((p, i) => p.mul(lik[i]));
    const pe = sumF(joint);
    const post = joint.map((j) => j.div(pe));
    return { prior, lik, joint, pe, post, ans: post[2], eF, n };
  }
  // Second method: 2n equally likely faces; fraction of color-e faces whose opposite side is the other color.
  function facesCards(P) {
    const cards = [];
    for (let i = 0; i < P.x; i++) cards.push(['K', 'K']);
    for (let i = 0; i < P.y; i++) cards.push(['S', 'S']);
    for (let i = 0; i < P.z; i++) cards.push(['K', 'S']);
    let m = 0, opp = 0;
    cards.forEach((c) => [0, 1].forEach((s) => {
      if (c[s] === P.e) { m++; if (c[1 - s] !== P.e) opp++; }
    }));
    return { cards, nFaces: cards.length * 2, m, opp, ans: q(opp, m) };
  }

  function genCoins(rng, notes) {
    if (notes) return { kind: 'coins', a: 2, b: 1, pA: q(1, 4), pB: q(3, 4), ev: 'H', target: 'A', notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const a = rng.int(1, 4), b = rng.int(1, 4);
      if (a + b < 3 || a + b > 6) continue;
      const pA = rng.pick(COIN_P), pB = rng.pick(COIN_P);
      if (pA.eq(pB) || Math.abs(pA.toNumber() - pB.toNumber()) < 0.2) continue;
      const ev = rng.chance(0.6) ? rng.pick(['H', 'T']) : rng.pick(['HH', 'TT', 'HT']);
      const target = rng.pick(['A', 'B']);
      const P = { kind: 'coins', a, b, pA, pB, ev, target, notes: false };
      const R = solveCoins(P);
      const t = target === 'A' ? 0 : 1;
      if (!inRange(R.pe, 0.06, 0.94)) continue;
      if (!inRange(R.post[t], 0.08, 0.92)) continue;
      if (Math.abs(R.post[t].toNumber() - R.prior[t].toNumber()) < 0.05) continue;
      if (R.post[0].eq(R.post[1])) continue;
      if (R.post[t].d > 120n) continue;
      const T = tableCoins(P);
      if (!T.post[0].eq(R.post[0]) || !T.post[1].eq(R.post[1]) || !T.pe.eq(R.pe)) throw new Error('coins: two methods disagree');
      return P;
    }
    throw new Error('could not find a suitable coin problem');
  }
  function genCards(rng, notes) {
    if (notes) return { kind: 'cards', x: 1, y: 1, z: 1, e: 'K', notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const x = rng.int(1, 3), y = rng.int(1, 3), z = rng.int(1, 3);
      if (x + y + z > 7 || (x === 1 && y === 1 && z === 1)) continue;
      const e = rng.pick(['K', 'S']);
      const P = { kind: 'cards', x, y, z, e, notes: false };
      const R = solveCards(P);
      if (R.ans.eq(q(1, 2))) continue;
      if (!inRange(R.ans, 0.1, 0.9)) continue;
      const Fc = facesCards(P);
      if (!Fc.ans.eq(R.ans)) throw new Error('cards: two methods disagree');
      return P;
    }
    throw new Error('could not find a suitable card problem');
  }

  // ---- coins: viz
  function coinTree(P, R, lvl) {
    const evL = P.ev === 'HT' ? 'H→T' : P.ev;
    const nodes = [{ id: 'r', parent: null, label: 'Start' }];
    ['A', 'B'].forEach((t, i) => {
      nodes.push({ id: t, parent: 'r', label: `Type ${t}`, edge: lvl >= 1 ? fh(R.prior[i]) : '?' });
      nodes.push({ id: t + 'E', parent: t, label: evL, edge: lvl >= 2 ? fh(R.lik[i]) : '?', hl: true, leaf: lvl >= 3 ? `= ${fh(R.joint[i])}` : undefined });
      nodes.push({ id: t + 'N', parent: t, label: 'Other', edge: lvl >= 2 ? fh(ONE.sub(R.lik[i])) : '?', dim: true, leaf: lvl >= 3 ? `= ${fh(R.prior[i].sub(R.joint[i]))}` : undefined });
    });
    return { type: 'tree', caption: lvl >= 4 ? `Probability tree · P(E) = ${fh(R.pe)}` : 'Probability tree (E = observed outcome)', nodes };
  }
  function coinMatrix(R) {
    const row = (i) => [fh(R.joint[i]), fh(R.prior[i].sub(R.joint[i])), fh(R.prior[i])];
    return {
      type: 'matrix',
      caption: 'Joint distribution: P(type ∩ outcome)',
      corner: '',
      rowLabels: ['Type A', 'Type B', 'Total'],
      colLabels: ['E', 'E<sup>c</sup>', 'Total'],
      cells: [row(0), row(1), [fh(R.pe), fh(ONE.sub(R.pe)), '1']],
      cls: [['hl', '', ''], ['hl', '', ''], ['sel', '', '']],
    };
  }
  // ---- cards: viz
  const dispC = (c) => (c === 'K' ? 'R' : 'B');
  function cardsTree(P, R, lvl) {
    const names = ['R–R', 'B–B', 'R–B'];
    const cnt = [P.x, P.y, P.z];
    const nodes = [{ id: 'r', parent: null, label: 'Start' }];
    names.forEach((nm, i) => {
      nodes.push({ id: 't' + i, parent: 'r', label: `${nm} (${cnt[i]})`, edge: lvl >= 1 ? fh(R.prior[i]) : '?', hl: lvl >= 5 && i === 2 });
      ['K', 'S'].forEach((c) => {
        const kf = c === 'K' ? KF[i] : 2 - KF[i];
        const isE = c === P.e;
        nodes.push({
          id: `t${i}${c}`, parent: 't' + i, label: `Top: ${dispC(c)}`, edge: lvl >= 2 ? fh(q(kf, 2)) : '?', hl: isE, dim: !isE,
          leaf: lvl >= 3 ? `= ${fh(R.prior[i].mul(q(kf, 2)))}` : undefined,
        });
      });
    });
    return { type: 'tree', caption: lvl >= 4 ? `Probability tree · P(top ${dispC(P.e)}) = ${fh(R.pe)}` : 'Probability tree (R = red, B = black)', nodes };
  }
  function cardsFaces(P, Fc, mark) {
    return {
      type: 'matrix',
      caption: `${Fc.nFaces} equally likely faces${mark ? ` · highlighted: top face ${dispC(P.e)}` : ''}`,
      corner: 'Card',
      rowLabels: Fc.cards.map((_, i) => i + 1),
      colLabels: ['Face 1', 'Face 2'],
      cells: Fc.cards.map((c) => c.map(dispC)),
      cls: Fc.cards.map((c) => c.map((f) => (mark && f === P.e ? 'hl' : ''))),
    };
  }

  function likLine(p, name, ev) {
    const terms = [...ev].map((c) => (c === 'H' ? p : ONE.sub(p)));
    const prod = seqLik(p, ev);
    if (ev.length === 1) {
      return `P(${ev} | ${name}) = ${ev === 'H' ? fh(p) : `1 − ${fh(p)} = ${fh(prod)}`}`;
    }
    const mul = terms.map(fh).join(' · ');
    const rule = ev === 'HT'
      ? `P(H${sub(1)} | ${name}) · P(T${sub(2)} | H${sub(1)} ∩ ${name})`
      : `P(${ev[0]}${sub(1)} | ${name}) · P(${ev[1]}${sub(2)} | ${ev[0]}${sub(1)} ∩ ${name})`;
    return `P(${ev} | ${name}) = ${rule} = ${mul} = ${fh(prod)}`;
  }

  function buildCoins(P) {
    const R = solveCoins(P);
    const n = P.a + P.b;
    const t = P.target === 'A' ? 0 : 1;
    const nameT = P.target, nameU = P.target === 'A' ? 'B' : 'A';
    const one = P.ev.length === 1;
    const flip = one
      ? `The chosen coin is flipped once and lands <b>${SEQ_TXT[P.ev]}</b>.`
      : `The chosen coin is flipped <b>twice</b> in succession (for a given coin type, the probability of heads stays the same on each flip and earlier outcomes do not alter it), yielding <b>${SEQ_TXT[P.ev]}</b>.`;
    const statement = `${P.notes ? '<p class="note">Lecture notes example: Week 5 p.4–6, 12 (Bayes’s Formula).</p>' : ''}
      <p>An urn contains <b>${P.a}</b> <b>type A</b> coins and <b>${P.b}</b> <b>type B</b> coins. A type A coin lands heads (H) with probability <b>${fh(P.pA)}</b> on a single flip, while a type B coin lands heads with probability <b>${fh(P.pB)}</b>. One coin is drawn at random from the urn (each coin is equally likely). ${flip}</p>
      <p><b>Question:</b> Given this result, what is the probability P(${nameT} | E) that the drawn coin is <b>type ${nameT}</b>? ${NOTE4}</p>`;
    const steps = [];
    steps.push({
      kind: 'number',
      prompt: `<b>Prior probabilities.</b> There are ${P.a} type A and ${P.b} type B coins in the urn, drawn at random. What are P(A) and P(B)? ${NOTE4}`,
      fields: [{ label: 'P(A)', answer: R.prior[0] }, { label: 'P(B)', answer: R.prior[1] }],
      hint: 'Every coin is equally likely to be drawn: count of that type / total coins.',
      explain: `Total ${n} coins: P(A) = ${P.a}/${n} = ${fs(R.prior[0])}, P(B) = ${P.b}/${n} = ${fs(R.prior[1])}. These are the <b>prior</b> probabilities before observing the flip outcome.`,
      vizDuring: coinTree(P, R, 0),
      viz: coinTree(P, R, 1),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Likelihoods.</b> Let E = “${SEQ_TXT[P.ev]}”. What are the conditional probabilities P(E | A) and P(E | B) given that the coin is type A or type B? ${NOTE4}`,
      fields: [{ label: 'P(E | A)', answer: R.lik[0] }, { label: 'P(E | B)', answer: R.lik[1] }],
      hint: one ? 'p for heads, 1 − p for tails.' : 'Multiplication rule: P(first flip) · P(second flip | first flip, type). The flip probability is constant for a given coin type.',
      explain: `${likLine(P.pA, 'A', P.ev)}<br>${likLine(P.pB, 'B', P.ev)}`,
      viz: coinTree(P, R, 2),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Joint probabilities.</b> Use the multiplication rule to find P(E ∩ A) = P(E | A)·P(A) and P(E ∩ B) = P(E | B)·P(B). ${NOTE4}`,
      fields: [{ label: 'P(E ∩ A)', answer: R.joint[0] }, { label: 'P(E ∩ B)', answer: R.joint[1] }],
      explain: `P(E ∩ A) = ${fh(R.lik[0])} · ${fh(R.prior[0])} = <b>${fh(R.joint[0])}</b>; P(E ∩ B) = ${fh(R.lik[1])} · ${fh(R.prior[1])} = <b>${fh(R.joint[1])}</b>. These are the probabilities of the two paths to E in the tree.`,
      viz: coinTree(P, R, 3),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Total probability.</b> By the law of total probability, what is P(E) = P(E ∩ A) + P(E ∩ B)? ${NOTE4}`,
      fields: [{ label: 'P(E)', answer: R.pe }],
      explain: `A and B are mutually exclusive and exhaustive (the drawn coin is either A or B): P(E) = ${fh(R.joint[0])} + ${fh(R.joint[1])} = <b>${fs(R.pe)}</b>.`,
      viz: coinTree(P, R, 4),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior.</b> Bayes's formula: P(${nameT} | E) = P(E ∩ ${nameT}) / P(E). Compute its value. ${NOTE4}`,
      fields: [{ label: `P(${nameT} | E)`, answer: R.post[t] }],
      hint: 'Numerator: path to E through that coin type; denominator: sum of all paths to E.',
      explain: `P(${nameT} | E) = ${fh(R.joint[t])} / ${fh(R.pe)} = <b>${fs(R.post[t])}</b>. Also P(${nameU} | E) = 1 − P(${nameT} | E) = ${fs(R.post[1 - t])}.${P.notes ? ' <i>(In the lecture notes: P(A | H) = 2/5.)</i>' : ''}`,
      viz: coinTree(P, R, 5),
    });
    steps.push(choice(
      `<b>Interpretation.</b> After observing E, which coin type is more likely?`,
      [['Type A', R.post[0].gt(R.post[1])], ['Type B', R.post[1].gt(R.post[0])]],
      { keepOrder: true, explain: `Posteriors: P(A | E) = ${fs(R.post[0])}, P(B | E) = ${fs(R.post[1])}; the larger is ${R.post[0].gt(R.post[1]) ? 'type A' : 'type B'}.` },
    ));
    const up = R.post[t].gt(R.prior[t]);
    steps.push(choice(
      `How does P(${nameT} | E) compare to the prior P(${nameT}) = ${fh(R.prior[t])}?`,
      [[`P(${nameT} | E) &gt; P(${nameT})`, up], [`P(${nameT} | E) &lt; P(${nameT})`, !up], [`P(${nameT} | E) = P(${nameT})`, false]],
      {
        keepOrder: true,
        explain: `${fs(R.post[t])} ${up ? '&gt;' : '&lt;'} ${fs(R.prior[t])}: the probability of E is P(E | ${nameT}) = ${fh(R.lik[t])} for type ${nameT} versus P(E) = ${fh(R.pe)} overall; E is evidence ${up ? `in favor of type ${nameT} (P(E | type) &gt; P(E))` : `against type ${nameT} (P(E | type) &lt; P(E))`}. Bayes updates priors with evidence.`,
      },
    ));
    steps.push({
      kind: 'info',
      prompt: `<b>Second method (joint table).</b> Treat the ${n} coins individually: each coin is drawn with probability 1/${n}, and the probability of the ${one ? 'single' : 'two-flip'} outcome sequence multiplies by coin type. In this ${n}${one ? '×2' : '×4'} joint table, the fraction of cells matching E that belong to type ${nameT} is also <b>${fs(R.post[t])}</b> (verified automatically when generating this problem). Below is the summary table by coin type.`,
      viz: coinMatrix(R),
    });
    return {
      title: P.notes ? 'Bayes · Coin urn (Lecture notes example)' : 'Bayes · Coin urn',
      statement,
      viz: coinTree(P, R, 0),
      steps,
      data: { P, R },
      solution: `P(E) = ${fs(R.pe)}; <b>P(${nameT} | E) = ${fs(R.post[t])}</b> (P(${nameU} | E) = ${fs(R.post[1 - t])}).`,
    };
  }

  function buildCards(P) {
    const R = solveCards(P);
    const Fc = facesCards(P);
    const n = R.n;
    const eName = P.e === 'K' ? 'red' : 'black';
    const oName = P.e === 'K' ? 'black' : 'red';
    const ER = P.e === 'K' ? P.x : P.y; // number of cards with both faces of color e
    const naive = q(P.z, ER + P.z);
    const kName = dispC;
    const samePair = P.e === 'K' ? 'R–R' : 'B–B';
    const statement = `${P.notes ? '<p class="note">Lecture notes example: Week 5 p.17–18 (3-card problem).</p>' : ''}
      <p>A hat contains identical-looking cards: <b>${P.x}</b> card${P.x > 1 ? 's' : ''} red on both sides (R–R), <b>${P.y}</b> card${P.y > 1 ? 's' : ''} black on both sides (B–B), and <b>${P.z}</b> card${P.z > 1 ? 's' : ''} red on one side and black on the other (R–B). A card is drawn at random from the hat and placed on a table, and its <b>top face is seen to be ${eName}</b>.</p>
      <p><b>Question:</b> What is the probability that the <b>bottom face is ${oName}</b>? ${NOTE4}</p>`;
    const steps = [];
    steps.push({
      kind: 'number',
      prompt: `<b>Equally likely faces.</b> There are ${n} cards in total and each has 2 faces; since both the card and which face is on top are random, every <i>face</i> is equally likely. How many total faces are there, and how many of them are ${eName}?`,
      fields: [{ label: 'Total number of faces', answer: Fc.nFaces }, { label: `Number of ${eName} faces`, answer: Fc.m }],
      hint: `An R–R card has 2 red faces, a B–B card has 0, and an R–B card has 1 (and conversely for black).`,
      explain: `Total faces = 2·${n} = ${Fc.nFaces}. ${eName[0].toUpperCase() + eName.slice(1)} faces: ${ER} card${ER > 1 ? 's' : ''} × 2 + ${P.z} (from R–B cards) = ${Fc.m}. P(top face ${eName}) = ${Fc.m}/${Fc.nFaces} = ${fh(R.pe)}.`,
      vizDuring: cardsFaces(P, Fc, false),
      viz: cardsFaces(P, Fc, true),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>First method (counting faces).</b> Out of the ${Fc.m} faces whose top is ${eName}, how many have a ${oName} opposite side? Hence, what is P(bottom ${oName} | top ${eName})? ${NOTE4}`,
      fields: [{ label: `faces with ${oName} back`, answer: Fc.opp }, { label: `P(bottom ${oName} | top ${eName})`, answer: Fc.ans }],
      hint: `Only the ${eName} face of an R–B card has the opposite color on the back.`,
      explain: `Out of ${Fc.m} equally likely ${eName} faces, only the ${eName} faces of the R–B cards (${P.z} of them) have ${oName} on the reverse: ${Fc.opp}/${Fc.m} = <b>${fs(Fc.ans)}</b>.${P.notes ? ' Using R<sub>1</sub>, R<sub>2</sub>, R<sub>3</sub> from the lecture notes: P(R<sub>3</sub> | R<sub>1</sub> or R<sub>2</sub> or R<sub>3</sub>) = 1/3.' : ''}`,
      viz: cardsFaces(P, Fc, true),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Second method (Bayes) – priors.</b> What are the prior probabilities P(R–R), P(B–B), and P(R–B) for the type of the drawn card? ${NOTE4}`,
      fields: [{ label: 'P(R–R)', answer: R.prior[0] }, { label: 'P(B–B)', answer: R.prior[1] }, { label: 'P(R–B)', answer: R.prior[2] }],
      explain: `Cards are drawn equally likely: ${P.x}/${n}, ${P.y}/${n}, ${P.z}/${n} → ${fh(R.prior[0])}, ${fh(R.prior[1])}, ${fh(R.prior[2])}.`,
      vizDuring: cardsTree(P, R, 0),
      viz: cardsTree(P, R, 1),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Likelihoods.</b> Given each card type, what is the probability that the top face is ${eName}? ${NOTE4}`,
      fields: [{ label: `P(top ${kName(P.e)} | R–R)`, answer: R.lik[0] }, { label: `P(top ${kName(P.e)} | B–B)`, answer: R.lik[1] }, { label: `P(top ${kName(P.e)} | R–B)`, answer: R.lik[2] }],
      hint: `The card is placed with a random face up: (number of ${eName} faces on the card) / 2.`,
      explain: `R–R: ${R.eF[0]}/2 = ${fh(R.lik[0])}; B–B: ${R.eF[1]}/2 = ${fh(R.lik[1])}; R–B: ${R.eF[2]}/2 = ${fh(R.lik[2])}.`,
      viz: cardsTree(P, R, 2),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Total probability.</b> What is P(top face ${eName}) = Σ P(top ${kName(P.e)} | type)·P(type)? ${NOTE4}`,
      fields: [{ label: `P(top ${kName(P.e)})`, answer: R.pe }],
      explain: `${R.joint.map((j, i) => `${fh(R.lik[i])}·${fh(R.prior[i])} = ${fh(j)}`).join(' ; ')} → sum <b>${fh(R.pe)}</b>. (Matches ${Fc.m}/${Fc.nFaces} from the first method.)`,
      viz: cardsTree(P, R, 3),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Result by Bayes's formula.</b> The bottom face is ${oName} only if the card is R–B. Compute P(R–B | top ${kName(P.e)}) = P(top ${kName(P.e)} | R–B)·P(R–B) / P(top ${kName(P.e)}) and compare with the first method. ${NOTE4}`,
      fields: [{ label: `P(R–B | top ${kName(P.e)})`, answer: R.ans }],
      explain: `${fh(R.joint[2])} / ${fh(R.pe)} = <b>${fs(R.ans)}</b>; matches the face-counting method (${Fc.opp}/${Fc.m}).`,
      viz: cardsTree(P, R, 5),
    });
    const lowNaive = [`Because cards must be counted by card count rather than ${eName} face count, giving ${fh(naive)}`,
      `Because if the top face is ${eName}, the bottom face is certainly ${oName}`,
      `Because P(R–B | top ${kName(P.e)}) must equal P(top ${kName(P.e)} | R–B)`];
    steps.push(choice(
      `<b>Common misconception.</b> Why is “top face is ${eName} ⇒ the card is either ${samePair} or R–B, so both are equally likely: 1/2” (or ${fh(naive)} by card counts) wrong?`,
      [
        [`The ${ER} ${samePair} card${ER > 1 ? 's' : ''} contribute ${2 * ER} ${eName} faces while the ${P.z} R–B card${P.z > 1 ? 's' : ''} contribute ${P.z} ${eName} face${P.z > 1 ? 's' : ''}; probabilities are proportional to ${eName} face counts (${2 * ER} : ${P.z})`, true],
        [lowNaive[0], false],
        [lowNaive[1], false],
        [lowNaive[2], false],
      ],
      { explain: `P(${samePair} | top ${kName(P.e)}) : P(R–B | top ${kName(P.e)}) = (${ER}·1) : (${P.z}·½) = ${2 * ER} : ${P.z}. The two cases are <b>not</b> equally likely; the answer is ${fs(R.ans)} (Week 5 p.18).` },
    ));
    return {
      title: P.notes ? 'Bayes · 3-card problem (Lecture notes example)' : 'Bayes · Card problem (two-colored cards)',
      statement,
      viz: cardsTree(P, R, 0),
      steps,
      data: { P, R: Object.assign({}, R, { faces: { m: Fc.m, opp: Fc.opp } }) },
      solution: `P(bottom ${oName}) = <b>${fs(R.ans)}</b> (face counting: ${Fc.opp}/${Fc.m}; Bayes: (${fh(R.joint[2])}) / (${fh(R.pe)})).`,
    };
  }

  PT.registerDrill({
    id: 'bayes-coins-urn',
    topic: '3.6',
    title: 'Bayes · Coin urn and 3 cards',
    description: 'Draw and flip a coin from an urn or draw a two-sided card from a hat: compute priors, likelihoods, total probability, and Bayes posterior, and verify via a second method (joint table / face counting).',
    options: [
      { key: 'notes', label: 'Use lecture notes example (2×A + 1×B → 2/5; 3 cards → 1/3)', type: 'checkbox', default: false },
      {
        key: 'variant',
        label: 'Problem type',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'coins', label: 'Coin urn' },
          { value: 'cards', label: 'Card problem (two-colored cards)' },
        ],
      },
    ],
    solveCoins, tableCoins, solveCards, facesCards, genCoins, genCards,
    generate(rng, opts) {
      opts = opts || {};
      const variant = opts.variant || 'mix';
      const kind = variant === 'mix' ? (rng.chance(0.6) ? 'coins' : 'cards') : variant;
      return kind === 'coins' ? buildCoins(genCoins(rng, !!opts.notes)) : buildCards(genCards(rng, !!opts.notes));
    },
  });

  // =====================================================================================================
  // 2) PLANE SEARCH
  // =====================================================================================================
  // P = { m, p:[Frac], beta:Frac (β1), equal:bool, notes }
  function solvePlane(P) {
    const rest = sumF(P.p.slice(1));
    const pe = P.beta.mul(P.p[0]).add(rest); // P(E)
    const joint = P.p.map((pi, i) => (i === 0 ? P.beta.mul(pi) : pi));
    const post = joint.map((j) => j.div(pe));
    return { pe, joint, post, lik: P.p.map((_, i) => (i === 0 ? P.beta : ONE)) };
  }
  // Second method: (region × {not found, found}) joint table; E = "not found" column.
  function tablePlane(P) {
    const cells = P.p.map((pi, i) => (i === 0 ? { nf: pi.mul(P.beta), f: pi.mul(ONE.sub(P.beta)) } : { nf: pi, f: F(0) }));
    const tot = sumF(cells.map((c) => c.nf.add(c.f)));
    if (!tot.eq(1)) throw new Error('plane: joint table sum is not 1');
    const colNF = sumF(cells.map((c) => c.nf));
    return { pe: colNF, post: cells.map((c) => c.nf.div(colNF)), cells };
  }
  function genPlane(rng, notes, priorOpt) {
    if (notes) return { m: 3, p: [q(1, 3), q(1, 3), q(1, 3)], beta: q(2, 5), equal: true, notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const m = rng.chance(0.55) ? 3 : 4;
      const equal = priorOpt === 'equal' ? true : priorOpt === 'unequal' ? false : rng.chance(0.5);
      let p;
      if (equal) p = Array.from({ length: m }, () => q(1, m));
      else if (m === 3) {
        const a = rng.int(1, 8), b = rng.int(1, 9 - a);
        p = [a, b, 10 - a - b].map((v) => q(v, 10));
      } else {
        const a = rng.int(1, 7), b = rng.int(1, 8 - a), c = rng.int(1, 9 - a - b);
        p = [a, b, c, 10 - a - b - c].map((v) => q(v, 10));
      }
      const beta = q(rng.int(1, 9), 10);
      const P = { m, p, beta, equal, notes: false };
      const R = solvePlane(P);
      if (!inRange(R.pe, 0.3, 0.97)) continue;
      if (P.p[0].toNumber() - R.post[0].toNumber() < 0.03) continue;
      if (R.post.some((v) => v.d > 400n)) continue;
      if (!equal && argmaxUnique(R.post, 0.02) < 0) continue;
      const T = tablePlane(P);
      if (!T.pe.eq(R.pe) || T.post.some((v, i) => !v.eq(R.post[i]))) throw new Error('plane: two methods disagree');
      return P;
    }
    throw new Error('could not find a suitable plane search problem');
  }

  function planeBars(P, R, withPost) {
    const labels = P.p.map((_, i) => `R${sd(i + 1)}`);
    const values = P.p.map((v) => v.toNumber());
    const vl = P.p.map(fh);
    if (withPost) {
      P.p.forEach((_, i) => { labels.push(`R${sd(i + 1)}|E`); values.push(R.post[i].toNumber()); vl.push(fh(R.post[i])); });
    }
    return {
      type: 'bars', labels, values, valueLabels: vl, decimals: 3,
      highlight: withPost ? P.p.map((_, i) => P.m + i) : [],
      caption: withPost ? 'Prior P(R<sub>i</sub>) (light) and posterior P(R<sub>i</sub> | E) (highlighted)' : 'Prior P(R<sub>i</sub>)',
    };
  }
  function planeMatrix(P, R) {
    const T = tablePlane(P);
    return {
      type: 'matrix',
      caption: 'Joint distribution: P(region ∩ search outcome)',
      corner: '',
      rowLabels: P.p.map((_, i) => `R<sub>${i + 1}</sub>`).concat(['Total']),
      colLabels: ['Not found (E)', 'Found (E<sup>c</sup>)', 'Total'],
      cells: T.cells.map((c, i) => [fh(c.nf), fh(c.f), fh(P.p[i])]).concat([[fh(R.pe), fh(ONE.sub(R.pe)), '1']]).map((r) => r),
      cls: P.p.map(() => ['hl', '', '']).concat([['sel', '', '']]),
    };
  }

  function buildPlane(P) {
    const R = solvePlane(P);
    const m = P.m;
    const b1 = P.beta;
    const idx = Array.from({ length: m }, (_, i) => i + 1);
    const priorTxt = P.equal ? `each region is equally likely: P(R${sub('i')}) = 1/${m}` : `the prior probabilities are ${P.p.map((v, i) => `P(R${sub(i + 1)}) = ${fh(v)}`).join(', ')}`;
    const statement = `${P.notes ? '<p class="note">Lecture notes example: Week 5 p.13–16 (missing plane).</p>' : ''}
      <p>A plane has gone missing and is assumed to have crashed in one of ${m} possible regions; ${priorTxt}. If the plane is in region i, a search of region i finds it with probability <b>1 − β${sub('i')}</b> (where β${sub('i')} is the <i>overlook</i> probability). For region 1, β${sub(1)} = <b>${fh(b1)}</b> (= ${b1.dec(1)}).</p>
      <p>Region 1 was searched and the plane was <b>not found</b> (event E). Let R${sub('i')} = “the plane is in region i”. <b>Question:</b> Find P(R${sub('j')} | E) for j = 1, …, ${m}, and decide which region to search next. Answer format: ${NOTE4}</p>`;
    const steps = [];
    const lk = (i) => `P(E | R${sub(i)})`;
    steps.push({
      kind: 'number',
      prompt: `<b>Likelihoods.</b> Let E = “search of region 1 fails to find the plane”. What are P(E | R${sub(1)}) and, for any other region j ≠ 1, P(E | R${sub('j')})? ${NOTE4}`,
      fields: [{ label: lk(1), answer: R.lik[0] }, { label: `${lk('j')}, j ≠ 1`, answer: R.lik[1] }],
      hint: 'If the plane is in region 1, failing to find it means overlooking it; if it is elsewhere, searching region 1 cannot find it.',
      explain: `If the plane is in region 1, failing to find it is the overlook event: ${lk(1)} = β${sub(1)} = <b>${fh(b1)}</b> (detection probability 1 − β${sub(1)} = ${fh(ONE.sub(b1))}). If it is in another region, it is certain not to be found in region 1: ${lk('j')} = <b>1</b>.`,
      vizDuring: planeBars(P, R, false),
      viz: planeBars(P, R, false),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Joint probabilities.</b> Find P(R${sub('i')} ∩ E) = P(E | R${sub('i')})·P(R${sub('i')}) for i = 1, …, ${m}. ${NOTE4}`,
      fields: idx.map((i) => ({ label: `P(R${sub(i)} ∩ E)`, answer: R.joint[i - 1] })),
      explain: idx.map((i) => (i === 1 ? `P(R${sub(1)} ∩ E) = β${sub(1)}·p${sub(1)} = ${fh(b1)}·${fh(P.p[0])} = ${fh(R.joint[0])}` : `P(R${sub(i)} ∩ E) = 1·p${sub(i)} = ${fh(R.joint[i - 1])}`)).join('<br>'),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Total probability.</b> R${sub(1)}, …, R${sub(m)} are mutually exclusive and exhaustive. What is P(E) = β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')}? ${NOTE4}`,
      fields: [{ label: 'P(E)', answer: R.pe }],
      explain: `P(E) = ${fh(R.joint[0])} + ${P.p.slice(1).map(fh).join(' + ')} = <b>${fs(R.pe)}</b>. (Equivalently: 1 − p${sub(1)}(1 − β${sub(1)}) = 1 − ${fh(P.p[0].mul(ONE.sub(b1)))}.)`,
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior (region 1).</b> Bayes: P(R${sub(1)} | E) = β${sub(1)}p${sub(1)} / (β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')}). Compute its value. ${NOTE4}`,
      fields: [{ label: `P(R${sub(1)} | E)`, answer: R.post[0] }],
      explain: `P(R${sub(1)} | E) = ${fh(R.joint[0])} / ${fh(R.pe)} = <b>${fs(R.post[0])}</b>.${P.equal ? ` For equal priors, the general form is β${sub(1)}/(β${sub(1)} + ${m - 1}) = ${fh(b1)}/(${fh(b1)} + ${m - 1}) = ${fh(R.post[0])}.` : ''}${P.notes ? ' <i>(In the lecture notes for m = 3: β<sub>1</sub>/(β<sub>1</sub> + 2); β<sub>1</sub> = 0.4 ⇒ 1/6.)</i>' : ''}`,
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior (other regions).</b> Find P(R${sub('j')} | E) = p${sub('j')} / (β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')}) for j = 2, …, ${m}. ${NOTE4}`,
      fields: idx.slice(1).map((j) => ({ label: `P(R${sub(j)} | E)`, answer: R.post[j - 1] })),
      explain: `${idx.slice(1).map((j) => `P(R${sub(j)} | E) = ${fh(P.p[j - 1])} / ${fh(R.pe)} = <b>${fs(R.post[j - 1])}</b>`).join('<br>')}<br>Check: ${R.post.map(fh).join(' + ')} = ${fh(sumF(R.post))}.${P.equal ? ` With equal priors: 1/(β${sub(1)} + ${m - 1}) = ${fh(R.post[1])}.` : ''}${P.notes ? ' <i>(Lecture notes: for m = 3, 1/(β<sub>1</sub> + 2); β<sub>1</sub> = 0.4 ⇒ 5/12.)</i>' : ''}`,
      viz: planeBars(P, R, true),
    });
    steps.push(choice(
      `<b>Interpretation.</b> After the plane is not found in region 1, how do the probabilities change (prior → posterior)?`,
      [
        [`The probability of R${sub(1)} decreases; all other regions increase`, true],
        [`The probability of R${sub(1)} increases; the other regions decrease`, false],
        ['None of the probabilities change (the search outcome gives no information about the plane\'s location)', false],
        ['All regions decrease in the same proportion', false],
      ],
      { explain: `P(R${sub(1)} | E) = ${fs(R.post[0])} &lt; ${fh(P.p[0])} = P(R${sub(1)}); for j ≠ 1, P(R${sub('j')} | E) = p${sub('j')}/P(E) &gt; p${sub('j')} since P(E) = ${fh(R.pe)} &lt; 1 (Week 5 p.16).`, viz: planeBars(P, R, true) },
    ));
    if (P.equal) {
      const opts = idx.map((i) => [`R${sub(i)}`, i !== 1]);
      steps.push({
        kind: 'multi',
        prompt: `<b>Decision.</b> Select all regions with the <i>largest posterior</i> for the next search (simple rule: search where the plane is most likely to be).`,
        options: opts.map(([html, correct]) => ({ html, correct })),
        keepOrder: true,
        explain: `Under equal priors, P(R${sub('j')} | E) = ${fs(R.post[1])} for all j ≠ 1 are tied and exceed P(R${sub(1)} | E) = ${fs(R.post[0])}; thus every region except region 1 (${idx.slice(1).join(', ')}) is tied as most likely, and region 1 is least likely.`,
      });
    } else {
      const bi = argmaxUnique(R.post, 0.02);
      steps.push(choice(
        `<b>Decision.</b> Assuming similar search difficulties across regions, which region has the <i>largest posterior</i> for the next search?`,
        idx.map((i) => [`R${sub(i)}`, i - 1 === bi]),
        { keepOrder: true, explain: `Posteriors: ${R.post.map((v, i) => `P(R${sub(i + 1)} | E) = ${fs(v)}`).join('; ')}. Largest: <b>R${sub(bi + 1)}</b>.` },
      ));
    }
    steps.push(choice(
      `<b>Sensitivity.</b> If β${sub(1)} (the overlook probability in region 1) increases, how do P(R${sub(1)} | E) and P(R${sub('j')} | E) for j ≠ 1 change?`,
      [
        [`P(R${sub(1)} | E) increases, P(R${sub('j')} | E) decreases`, true],
        [`P(R${sub(1)} | E) decreases, P(R${sub('j')} | E) increases`, false],
        ['Both increase', false],
        ['Neither changes', false],
      ],
      { explain: `P(R${sub(1)} | E) = β${sub(1)}p${sub(1)} / (β${sub(1)}p${sub(1)} + Σ${sub('k≠1')} p${sub('k')}) increases as the numerator increases: we attribute “not found” more readily to an overlook. Meanwhile P(R${sub('j')} | E) decreases because the denominator grows (Week 5 p.16).` },
    ));
    steps.push({
      kind: 'info',
      prompt: `<b>Second method (joint table).</b> Fill in the (found / not found) cells for each region: P(R${sub(1)} ∩ found) = p${sub(1)}(1 − β${sub(1)}) = ${fh(P.p[0].mul(ONE.sub(b1)))}, P(R${sub(1)} ∩ E) = ${fh(R.joint[0])}, and for j ≠ 1, P(R${sub('j')} ∩ E) = p${sub('j')} with P(R${sub('j')} ∩ found) = 0. Conditioning on column E yields the same posteriors (${R.post.map(fh).join(', ')}).`,
      viz: planeMatrix(P, R),
    });
    return {
      title: P.notes ? 'Bayes · Missing plane (Lecture notes example)' : 'Bayes · Missing plane search',
      statement,
      viz: planeBars(P, R, false),
      steps,
      data: { P, R },
      solution: `P(E) = ${fs(R.pe)}; posteriors: ${R.post.map((v, i) => `P(R${sub(i + 1)} | E) = ${fs(v)}`).join('; ')}.`,
    };
  }

  PT.registerDrill({
    id: 'plane-search',
    topic: '3.6',
    title: 'Bayes · Missing plane search (overlook probability)',
    description: 'A missing plane is in one of m regions; region 1 is searched and not found. Compute P(E) and posteriors P(R<sub>j</sub> | E), interpret the prior-to-posterior update, and choose the next region to search.',
    options: [
      { key: 'notes', label: 'Use lecture notes example (m = 3, equal priors, β₁ = 0.4)', type: 'checkbox', default: false },
      {
        key: 'prior',
        label: 'Prior probabilities',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'equal', label: 'Equal' },
          { value: 'unequal', label: 'Unequal' },
        ],
      },
    ],
    solvePlane, tablePlane, genPlane,
    generate(rng, opts) {
      opts = opts || {};
      return buildPlane(genPlane(rng, !!opts.notes, opts.prior || 'mix'));
    },
  });

  // =====================================================================================================
  // 3) LOT INSPECTION
  // =====================================================================================================
  // P = { N, n, ds:[int], prior:[Frac], k (0|1), ti (target index), notes }
  const favor = (N, n, k, d) => C(d, k) * C(N - d, n - k);
  const likClosed = (N, n, k, d) => new Fr(favor(N, n, k, d), C(N, n));
  function solveLot(P) {
    const lik = P.ds.map((d) => likClosed(P.N, P.n, P.k, d));
    const joint = P.prior.map((pr, i) => pr.mul(lik[i]));
    const pe = sumF(joint);
    const post = joint.map((j) => j.div(pe));
    return { lik, joint, pe, post };
  }
  // Second method: enumerate all n-subsets (defectives at indices 0..d-1). P(E|L_d) = (# subsets with k defectives)/C(N,n).
  function enumLot(P) {
    const cnt = P.ds.map(() => 0);
    let tot = 0;
    PT.comb.enumSubsets(P.N, P.n, (s) => {
      tot++;
      P.ds.forEach((d, i) => {
        let def = 0;
        for (const x of s) if (x < d) def++;
        if (def === P.k) cnt[i]++;
      });
    });
    const lik = cnt.map((c) => new Fr(c, tot));
    const joint = P.prior.map((pr, i) => pr.mul(lik[i]));
    const pe = sumF(joint);
    return { lik, pe, post: joint.map((j) => j.div(pe)), tot, cnt };
  }
  function genLot(rng, notes, evOpt) {
    if (notes) return { N: 20, n: 2, ds: [0, 1, 2], prior: [q(6, 10), q(3, 10), q(1, 10)], k: 0, ti: 0, notes: true };
    for (let tries = 0; tries < 500; tries++) {
      const N = rng.pick([10, 12, 15, 20]);
      const n = rng.chance(0.6) ? 2 : 3;
      if (n === 3 && N > 12) continue; // C(N,3) ≤ 220 so denominators stay readable
      const ds = rng.pick([[0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 3], [1, 2, 3], [0, 2, 4]]);
      const a = rng.int(1, 8), b = rng.int(1, 9 - a);
      const prior = [a, b, 10 - a - b].map((v) => q(v, 10));
      const k = evOpt === 'good' ? 0 : evOpt === 'one' ? 1 : rng.chance(0.7) ? 0 : 1;
      const P = { N, n, ds, prior, k, ti: 0, notes: false };
      const R = solveLot(P);
      const cand = P.ds.map((_, i) => i).filter((i) => R.post[i].toNumber() >= 0.05 && R.post[i].toNumber() <= 0.95 && Math.abs(R.post[i].toNumber() - prior[i].toNumber()) >= 0.03);
      if (!cand.length) continue;
      if (!inRange(R.pe, 0.05, 0.97)) continue;
      if (R.lik.some((l) => l.isZero()) && k === 0) continue;
      if (argmaxUnique(R.post, 0.02) < 0) continue;
      P.ti = rng.pick(cand);
      if (R.post[P.ti].d > 6000n) continue;
      const E = enumLot(P);
      if (!E.pe.eq(R.pe) || E.post.some((v, i) => !v.eq(R.post[i])) || E.lik.some((v, i) => !v.eq(R.lik[i]))) throw new Error('lot: two methods disagree');
      return P;
    }
    throw new Error('could not find a suitable lot inspection problem');
  }

  function lotTree(P, R, lvl) {
    const evL = P.k === 0 ? 'E' : 'E (k=1)';
    const nodes = [{ id: 'r', parent: null, label: 'Lot' }];
    P.ds.forEach((d, i) => {
      nodes.push({ id: 'L' + d, parent: 'r', label: `L${sd(d)} (d=${d})`, edge: lvl >= 1 ? fh(P.prior[i]) : '?' });
      nodes.push({ id: 'E' + d, parent: 'L' + d, label: evL, edge: lvl >= 2 ? fh(R.lik[i]) : '?', hl: true, leaf: lvl >= 3 ? `= ${fh(R.joint[i])}` : undefined });
      nodes.push({ id: 'N' + d, parent: 'L' + d, label: 'Other', edge: lvl >= 2 ? fh(ONE.sub(R.lik[i])) : '?', dim: true, leaf: lvl >= 3 ? `= ${fh(P.prior[i].sub(R.joint[i]))}` : undefined });
    });
    return { type: 'tree', caption: lvl >= 4 ? `Probability tree · P(E) = ${fh(R.pe)}` : 'Probability tree (L_d: d defectives in lot; E: test outcome)', nodes };
  }
  function lotBars(P, R, withPost) {
    const labels = P.ds.map((d) => `L${sd(d)}`);
    const values = P.prior.map((v) => v.toNumber());
    const vl = P.prior.map(fh);
    if (withPost) P.ds.forEach((d, i) => { labels.push(`L${sd(d)}|E`); values.push(R.post[i].toNumber()); vl.push(fh(R.post[i])); });
    return {
      type: 'bars', labels, values, valueLabels: vl, decimals: 3,
      highlight: withPost ? P.ds.map((_, i) => P.ds.length + i) : [],
      caption: withPost ? 'Prior π<sub>d</sub> (light) and posterior P(L<sub>d</sub> | E) (highlighted)' : 'Prior π<sub>d</sub> = P(L<sub>d</sub>)',
    };
  }
  function lotMatrix(P, R) {
    return {
      type: 'matrix',
      caption: 'Joint distribution: P(L_d ∩ test outcome)',
      corner: '',
      rowLabels: P.ds.map((d) => `L<sub>${d}</sub>`).concat(['Total']),
      colLabels: ['E', 'E<sup>c</sup>', 'Total'],
      cells: P.ds.map((_, i) => [fh(R.joint[i]), fh(P.prior[i].sub(R.joint[i])), fh(P.prior[i])]).concat([[fh(R.pe), fh(ONE.sub(R.pe)), '1']]),
      cls: P.ds.map(() => ['hl', '', '']).concat([['sel', '', '']]),
    };
  }

  function buildLot(P) {
    const R = solveLot(P);
    const { N, n, k, ds } = P;
    const E = enumLot(P);
    const loose = P.notes ? 6e-4 : undefined; // notes round 0.81, 0.951, 0.63
    const likTol = P.notes ? 0.005 : undefined;
    const t = P.ti, dT = ds[t];
    const L = (d) => `L${sub(d)}`;
    const evTxt = k === 0 ? `<b>none</b> of the ${n} selected items are defective` : `<b>exactly 1</b> of the ${n} selected items is defective`;
    const priorTxt = ds.map((d, i) => `${P.prior[i].mul(100).dec(0)}% ${d === 0 ? 'contain no defectives' : d === 1 ? 'contain 1 defective' : `contain ${d} defectives`}`).join(', ');
    const statement = `${P.notes ? '<p class="note">Lecture notes example: Week 5 p.20–22 (lot inspection).</p>' : ''}
      <p>A manufacturer ships items in <b>lots of ${N}</b>. Of these lots, ${priorTxt}. A lot is selected, <b>${n} items</b> are chosen at random (without order) from the lot and tested, and ${evTxt}. Let L${sub('d')} = “the lot contains d defective items”, and E = test outcome.</p>
      <p><b>Question:</b> What is P(${L(dT)} | E)? ${NOTE4}</p>`;
    const steps = [];
    const hyper = k === 0
      ? `P(E | ${L('d')}) = C(${N} − d, ${n}) / C(${N}, ${n})`
      : `P(E | ${L('d')}) = C(d, 1)·C(${N} − d, ${n - 1}) / C(${N}, ${n})`;
    steps.push({
      kind: 'number',
      prompt: `<b>Sample space.</b> Since ${n} items are chosen at random from the lot, all ${n}-element subsets of the ${N} items are equally likely. How many such subsets are there? C(${N}, ${n}) = ?`,
      fields: [{ label: `C(${N}, ${n})`, answer: F(C(N, n)) }],
      explain: `C(${N}, ${n}) = <b>${C(N, n)}</b>. Each subset has probability 1/${C(N, n)}; the likelihoods will be “(favorable subsets) / ${C(N, n)}” (hypergeometric).`,
      vizDuring: lotTree(P, R, 0),
      viz: lotTree(P, R, 0),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Likelihoods.</b> Given L${sub('d')} (d defective, ${N} − d non-defective), the probability of E is hypergeometric: ${hyper}. Find P(E | ${L('d')}) for each d. ${NOTE4}`,
      fields: ds.map((d, i) => ({ label: `P(E | ${L(d)})`, answer: R.lik[i], tol: likTol })),
      hint: k === 0 ? `All ${n} chosen items must come from the N − d non-defective items.` : `Choose 1 from the d defectives and n − 1 from the N − d non-defectives.`,
      explain: ds.map((d, i) => (k === 0
        ? `d = ${d}: C(${N - d}, ${n}) / C(${N}, ${n}) = ${C(N - d, n)}/${C(N, n)} = <b>${fs(R.lik[i])}</b>`
        : `d = ${d}: C(${d}, 1)·C(${N - d}, ${n - 1}) / C(${N}, ${n}) = ${favor(N, n, k, d)}/${C(N, n)} = <b>${fs(R.lik[i])}</b>`)).join('<br>')
        + (P.notes ? '<br><i>In the lecture notes, P(E | L<sub>2</sub>) = 153/190 ≈ 0.8053 is rounded to “0.81”.</i>' : ''),
      viz: lotTree(P, R, 2),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Joint probabilities.</b> Find P(E ∩ ${L('d')}) = P(E | ${L('d')})·π${sub('d')}. ${NOTE4}`,
      fields: ds.map((d, i) => ({ label: `P(E ∩ ${L(d)})`, answer: R.joint[i], tol: loose })),
      explain: ds.map((d, i) => `P(E ∩ ${L(d)}) = ${fh(R.lik[i])} · ${fh(P.prior[i])} = <b>${fh(R.joint[i])}</b>`).join('<br>'),
      viz: lotTree(P, R, 3),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Total probability.</b> ${ds.map((d) => L(d)).join(', ')} are mutually exclusive and exhaustive: what is P(E) = Σ P(E | ${L('d')})π${sub('d')}? ${NOTE4}`,
      fields: [{ label: 'P(E)', answer: R.pe, tol: loose }],
      explain: `P(E) = ${R.joint.map(fh).join(' + ')} = <b>${fs(R.pe)}</b>.${P.notes ? ' <i>The lecture notes round P(E | L<sub>2</sub>) to 0.81 and write 0.6 + 0.27 + 0.081 = 0.951; the exact fraction is 903/950 ≈ 0.9505.</i>' : ''}`,
      viz: lotTree(P, R, 4),
    });
    steps.push({
      kind: 'number',
      prompt: `<b>Posterior.</b> Bayes: P(${L(dT)} | E) = P(E | ${L(dT)})π${sub(dT)} / P(E). Compute its value. ${NOTE4}`,
      fields: [{ label: `P(${L(dT)} | E)`, answer: R.post[t], tol: loose }],
      explain: `P(${L(dT)} | E) = ${fh(R.joint[t])} / ${fh(R.pe)} = <b>${fs(R.post[t])}</b>.${P.notes ? ` <i>Lecture notes: (1)(0.60)/((1)(0.60)+(0.90)(0.30)+(0.10)(0.81)) = 600/951 ≈ 0.6309 ≈ 0.63; exact fraction is 190/301 ≈ 0.6312 (difference solely from rounding 0.81).</i>` : ''}`,
      viz: lotTree(P, R, 5),
    });
    const others = ds.map((d, i) => i).filter((i) => i !== t);
    steps.push({
      kind: 'number',
      prompt: `<b>Remaining posteriors.</b> Find P(L${sub('d')} | E) for the remaining hypotheses. ${NOTE4}`,
      fields: others.map((i) => ({ label: `P(${L(ds[i])} | E)`, answer: R.post[i], tol: loose })),
      explain: `${others.map((i) => `P(${L(ds[i])} | E) = ${fh(R.joint[i])} / ${fh(R.pe)} = <b>${fs(R.post[i])}</b>`).join('<br>')}<br>Check: ${R.post.map(fh).join(' + ')} = ${fh(sumF(R.post))}.`,
      viz: lotBars(P, R, true),
    });
    const bi = argmaxUnique(R.post, 0.02);
    steps.push(choice(
      `<b>Interpretation.</b> Given the test result, which lot composition is most likely (how many defectives)?`,
      ds.map((d, i) => [`d = ${d}`, i === bi]),
      { keepOrder: true, explain: `Posteriors: ${ds.map((d, i) => `d = ${d}: ${fs(R.post[i])}`).join('; ')}. Largest: <b>d = ${ds[bi]}</b>.` },
    ));
    const up = R.post[t].gt(P.prior[t]);
    steps.push(choice(
      `How does P(${L(dT)} | E) compare to the prior π${sub(dT)} = ${fh(P.prior[t])}?`,
      [[`P(${L(dT)} | E) &gt; π${sub(dT)}`, up], [`P(${L(dT)} | E) &lt; π${sub(dT)}`, !up], [`P(${L(dT)} | E) = π${sub(dT)}`, false]],
      { keepOrder: true, explain: `${fs(R.post[t])} ${up ? '&gt;' : '&lt;'} ${fs(P.prior[t])}: since P(E | ${L(dT)}) = ${fh(R.lik[t])} ${up ? '&gt;' : '&lt;'} P(E) = ${fh(R.pe)}, E ${up ? 'supports' : 'weakens'} this hypothesis.` },
    ));
    steps.push({
      kind: 'info',
      prompt: `<b>Second method (enumeration).</b> Number the ${N} items and place the defectives at indices 1..d; count all C(${N}, ${n}) = ${E.tot} subsets: counts with exactly ${k} defective(s) are ${ds.map((d, i) => `d = ${d}: ${E.cnt[i]}`).join(', ')}, giving likelihoods ${E.lik.map(fh).join(', ')}, identical to the closed-form formula (verified automatically on generation). Below is the joint distribution table.`,
      viz: lotMatrix(P, R),
    });
    return {
      title: P.notes ? 'Bayes · Lot inspection (Lecture notes example)' : 'Bayes · Lot inspection (hypergeometric)',
      statement,
      viz: [lotTree(P, R, 0), lotBars(P, R, false)],
      steps,
      data: { P, R },
      solution: `P(E) = ${fs(R.pe)}; posteriors: ${ds.map((d, i) => `P(L${sub(d)} | E) = ${fs(R.post[i])}`).join('; ')}.`,
    };
  }

  PT.registerDrill({
    id: 'lot-inspection',
    topic: '3.6',
    title: 'Bayes · Lot inspection (hypergeometric)',
    description: 'Given priors for d defectives in a lot of N items, n items are tested. Compute hypergeometric likelihoods, P(E), and posteriors P(L<sub>d</sub> | E).',
    options: [
      { key: 'notes', label: 'Use lecture notes example (N = 20, n = 2, .6/.3/.1)', type: 'checkbox', default: false },
      {
        key: 'evidence',
        label: 'Test outcome',
        type: 'select',
        default: 'mix',
        choices: [
          { value: 'mix', label: 'Mixed' },
          { value: 'good', label: 'All non-defective' },
          { value: 'one', label: 'Exactly 1 defective' },
        ],
      },
    ],
    solveLot, enumLot, genLot,
    generate(rng, opts) {
      opts = opts || {};
      return buildLot(genLot(rng, !!opts.notes, opts.evidence || 'mix'));
    },
  });
})();
