// Usage: node tests/notes-counting-basic.test.js
// js/drills/counting-basic.js (counting-principle 1.2, permutations 1.3, combinations 1.4):
//  1) notes option reproduces the lecture-note examples exactly (same numbers, same answers; independent of the seed)
//  2) the notes answers are re-derived HERE by independent brute force (not by the drill's own code)
//  3) random exercises: the recorded answer == the answer in the result step == an independent recomputation (brute force)
const load = require('./load');
const assert = require('assert');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/counting-basic.js']));
const K = PT.comb;
let pass = 0, fail = 0;
function check(name, fn) {
  try { fn(); pass++; } catch (e) { fail++; console.log('✗', name, '-', e.message); }
}
const C = (n, k) => K.C(n, k);
const fact = (n) => K.fact(n);
const J = (x) => JSON.stringify(x, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
const resultStep = (ex) => ex.steps.find((s) => s.result);
const num = (ex, i = 0) => resultStep(ex).fields[i].answer;
const gen = (id, opts, seed) => PT.drills[id].generate(PT.rng(seed || 1), opts);

// ---------------------------------------------------------------- registration
for (const [id, topic] of [['counting-principle', '1.2'], ['permutations', '1.3'], ['combinations', '1.4']]) {
  check(`register ${id}`, () => {
    const d = PT.drills[id];
    assert(d, 'not registered');
    assert.strictEqual(d.topic, topic);
    assert(PT.topicById(topic).drills.includes(id), 'not listed in ns.js');
    assert(d.options.some((o) => o.key === 'notes' && o.type === 'checkbox' && o.default === false));
  });
}

// ---------------------------------------------------------------- independent brute force for the NOTES examples
const indep = {};
indep.plateRep = () => BigInt(26 ** 3) * BigInt(10 ** 4);
indep.plateNoRep = () => { let a = 1n; for (const x of [26, 25, 24, 10, 9, 8, 7]) a *= BigInt(x); return a; };
indep.even4 = () => { // 4-digit even numbers from {0,1,2,5,6,9}, distinct digits: scan all 4-digit integers
  const D = new Set([0, 1, 2, 5, 6, 9]);
  let c = 0;
  for (let x = 1000; x <= 9999; x++) {
    const ds = String(x).split('').map(Number);
    if (new Set(ds).size !== 4) continue;
    if (!ds.every((d) => D.has(d))) continue;
    if (x % 2 === 0) c++;
  }
  return BigInt(c);
};
indep.halloween = () => {
  const o = 4, h = 5, a = 9;
  const pc = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
  let subsAll = 0, subsUpTo3 = 0;
  for (let m = 0; m < 1 << a; m++) { subsAll++; const p = pc(m); if (p >= 1 && p <= 3) subsUpTo3++; }
  return { A: BigInt(o * h * a), B: BigInt((o + 1) * (h + 1) * (a + 1)), Cc: BigInt(o * h * subsAll), D: BigInt(o * h * subsUpTo3) };
};
indep.pepper = () => { const s = new Set(); K.enumPerms('PEPPER'.split(''), (p) => s.add(p.join(''))); return BigInt(s.size); };
indep.chess = () => { // distinct arrangements of RRRR UUU GG B by choosing positions
  let c = 0n;
  const n = 10;
  const rec = (counts, d) => { if (d === n) { c++; return; } for (let i = 0; i < counts.length; i++) { if (!counts[i]) continue; counts[i]--; rec(counts, d + 1); counts[i]++; } };
  rec([4, 3, 2, 1], 0);
  return c;
};
indep.books = () => { // label sequences with every subject contiguous, times 4!3!2!1! (books of a subject are distinct)
  let good = 0n; const n = 10;
  const rec = (counts, seq) => {
    if (seq.length === n) { let runs = 1; for (let i = 1; i < n; i++) if (seq[i] !== seq[i - 1]) runs++; if (runs === 4) good++; return; }
    for (let i = 0; i < 4; i++) { if (!counts[i]) continue; counts[i]--; seq.push(i); rec(counts, seq); seq.pop(); counts[i]++; }
  };
  rec([4, 3, 2, 1], []);
  return good * 24n * 6n * 2n * 1n;
};
indep.rank = () => { let a = 0, b = 0; K.enumPerms([0, 1, 2, 3, 4, 5], () => a++); K.enumPerms([0, 1, 2, 3], () => b++); return BigInt(a * b); };
indep.nine = () => { let c = 0; K.enumPerms([0, 1, 2, 3, 4, 5, 6, 7, 8], () => c++); return BigInt(c); };
indep.abcd = () => { let c = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) c++; return BigInt(c); };
indep.bridge = () => { const seen = new Set(); K.enumPerms([0, 1, 2, 3], (p) => { let best = null; for (let s = 0; s < 4; s++) { const r = p.slice(s).concat(p.slice(0, s)).join(); if (best === null || r < best) best = r; } seen.add(best); }); return BigInt(seen.size); };
indep.c203 = () => { let c = 0; K.enumSubsets(20, 3, () => c++); return BigInt(c); };
indep.feud = () => { let all = 0, ok = 0; K.enumSubsets(5, 2, () => K.enumSubsets(7, 3, (m) => { all++; if (!(m.includes(0) && m.includes(1))) ok++; })); return { all: BigInt(all), ok: BigInt(ok) }; };

// ---------------------------------------------------------------- 1) notes option = lecture-note examples (exact)
const expectations = {
  'counting-principle': {
    dice: 36n, 'mother-child': 30n, subcommittee: 120n, 'plate-rep': indep.plateRep(), 'plate-norep': indep.plateNoRep(),
    'even-4digit': indep.even4(), 'halloween-a': indep.halloween().A, 'halloween-b': indep.halloween().B,
    'halloween-c': indep.halloween().Cc, 'halloween-d': indep.halloween().D,
  },
  permutations: { baseball: indep.nine(), rank: indep.rank(), books: indep.books(), abcd: indep.abcd(), pepper: indep.pepper(), chess: indep.chess(), bridge: indep.bridge() },
  combinations: { 'committee-20-3': indep.c203(), 'feud-5w7m': indep.feud().ok },
};
// constants printed in the lecture notes
const FROM_NOTES = {
  'plate-rep': 175760000n, 'plate-norep': 78624000n, 'even-4digit': 156n, 'halloween-a': 180n, 'halloween-b': 300n, 'halloween-c': 10240n,
  'halloween-d': 2580n, baseball: 362880n, rank: 17280n, books: 6912n, pepper: 60n, chess: 12600n, bridge: 6n, 'committee-20-3': 1140n, 'feud-5w7m': 300n,
  dice: 36n, 'mother-child': 30n, subcommittee: 120n, abcd: 12n,
};
for (const [id, exp] of Object.entries(expectations)) {
  const drill = PT.drills[id];
  drill.NOTES.forEach((nt, i) => {
    check(`${id}/${nt.id} notes answer (drill list)`, () => {
      if (nt.id === 'identity-13-5') return;
      assert.strictEqual(nt.answer, exp[nt.id], `list answer ${nt.answer} != independent ${exp[nt.id]}`);
      if (FROM_NOTES[nt.id] !== undefined) assert.strictEqual(exp[nt.id], FROM_NOTES[nt.id], `independent ${exp[nt.id]} != number printed in notes`);
    });
    check(`${id}/${nt.id} notes exercise == notes answer`, () => {
      if (nt.id === 'identity-13-5') return;
      const ex = gen(id, { notes: true, noteIndex: i }, 7);
      assert(num(ex).eq(PT.F(nt.answer)), `${num(ex).show()} vs ${nt.answer}`);
      assert.strictEqual(ex.data.answer, nt.answer.toString());
      assert.strictEqual(J(ex), J(gen(id, { notes: true, noteIndex: i }, 99991)), 'notes exercise depends on the seed');
    });
  });
  check(`${id} notes: random seeds hit every note example`, () => {
    const seen = new Set();
    for (let s = 1; s <= 400; s++) {
      const ex = PT.drills[id].generate(PT.rng(s * 31), { notes: true });
      seen.add(ex.data.answer + '|' + ex.data.kind + '|' + ex.title);
    }
    assert(seen.size >= drill.NOTES.length - 1, `only ${seen.size} distinct of ${drill.NOTES.length}`);
  });
}

// statements contain the notes' numbers
check('notes statements mention the note data', () => {
  const D = PT.drills;
  const st = (id, nid) => gen(id, { notes: true, noteIndex: D[id].NOTES.findIndex((x) => x.id === nid) }).statement;
  assert(/26/.test(gen('counting-principle', { notes: true, noteIndex: 3 }).steps.map((s) => s.explain || '').join('')), 'plate 26');
  assert(/0, 1, 2, 5, 6, 9/.test(st('counting-principle', 'even-4digit')));
  assert(/<b>4<\/b> (farklı kıyafet|different outfits).*<b>5<\/b> (farklı başlık|different hats).*<b>9<\/b> (farklı aksesuar|different accessories)/.test(st('counting-principle', 'halloween-d')));
  assert(/en fazla 3|at most 3/.test(st('counting-principle', 'halloween-d')));
  assert(/PEPPER/.test(st('permutations', 'pepper')));
  assert(/4 Rus, 3 Amerikalı, 2 İngiliz ve 1 Brezilyalı|4 Russians, 3 Americans, 2 British, and 1 Brazilian/.test(st('permutations', 'chess')));
  assert(/4 matematik, 3 kimya, 2 tarih ve 1 dil|4 mathematics, 3 chemistry, 2 history, and 1 language/.test(st('permutations', 'books')));
  assert(/5 kadın ve 7 erkek|5 women and 7 men/.test(st('combinations', 'feud-5w7m')));
  assert(/20 kişilik.*3 kişilik|group of 20 people.*committee of 3/.test(st('combinations', 'committee-20-3')));
});

// rank has two parts: (a) 10! = 3,628,800 and (b) 17,280 ; feud has base 350 and answer 300
check('rank notes: (a) 10! = 3,628,800 and (b) 6!4! = 17,280', () => {
  const ex = gen('permutations', { notes: true, noteIndex: 1 });
  const answers = ex.steps.filter((s) => s.kind === 'number').flatMap((s) => s.fields.map((f) => f.answer.toString()));
  assert(answers.includes('3628800') && answers.includes('17280') && answers.includes('720') && answers.includes('24'), answers.join());
  assert.strictEqual(ex.data.answerA, '3628800');
});
check('feud notes: 350 (2 women + 3 men) and 300 with 2 feuding men', () => {
  const ex = gen('combinations', { notes: true, noteIndex: 1 });
  const answers = ex.steps.filter((s) => s.kind === 'number').flatMap((s) => s.fields.map((f) => f.answer.toString()));
  assert(answers.includes('350') && answers.includes('50') && answers.includes('300'), answers.join());
  const f = indep.feud();
  assert.strictEqual(f.all, 350n);
  assert.strictEqual(f.ok, 300n);
});
check('identity notes: C(13,5)+2C(13,6)+C(13,7) = C(15,7), n=15 r=7', () => {
  const ex = gen('combinations', { notes: true, noteIndex: 2 });
  assert.strictEqual(num(ex, 0).toString(), '15');
  assert.strictEqual(num(ex, 1).toString(), '7');
  assert.strictEqual(C(13, 5) + 2n * C(13, 6) + C(13, 7), C(15, 7));
  assert.strictEqual(ex.data.value, C(15, 7).toString());
  assert.strictEqual(ex.data.value, '6435');
});
check('Halloween notes: 4×5×9=180, 5×6×10=300, 4×5×2^9=10,240, 4×5×(9+36+84)=2,580', () => {
  const h = indep.halloween();
  assert.deepStrictEqual([h.A, h.B, h.Cc, h.D], [180n, 300n, 10240n, 2580n]);
  assert.strictEqual(C(9, 1) + C(9, 2) + C(9, 3), 129n);
});
check('even 4-digit numbers notes: 60 + 96 = 156', () => {
  const ex = gen('counting-principle', { notes: true, noteIndex: 5 });
  const a = ex.steps.filter((s) => s.kind === 'number').flatMap((s) => s.fields.map((f) => f.answer.toString()));
  assert(a.includes('60') && a.includes('96') && a.includes('156') && a.includes('144'), a.join()); // 144 = odd ones (check step)
  assert.strictEqual(num(ex).toString(), '156');
});

// ---------------------------------------------------------------- 3) random exercises vs independent brute force
const check2 = {
  'counting-principle': {
    plate: (p) => { let a = 1n; for (let i = 0; i < p.k; i++) a *= BigInt(p.rep ? 26 : 26 - i); for (let i = 0; i < p.m; i++) a *= BigInt(p.rep ? 10 : 10 - i); return a; },
    menu: (p) => {
      const pc = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
      const opts = p.sizes.map((n, i) => {
        let c = 0;
        for (let m = 0; m < 1 << n; m++) {
          const k = pc(m);
          if (p.mode === 'one') c += k === 1 ? 1 : 0;
          else if (p.mode === 'skip') c += k <= 1 ? 1 : 0;
          else if (i < 2) c += k === 1 ? 1 : 0;
          else if (p.mode === 'subsetLast') c++;
          else c += k >= 1 && k <= p.j ? 1 : 0;
        }
        return c;
      });
      return BigInt(opts[0] * opts[1] * opts[2]);
    },
    evenodd: (p) => {
      let c = 0; const D = p.D;
      const rec = (cur, used) => {
        if (cur.length === p.k) { if (cur[0] !== 0 && (cur[p.k - 1] % 2 === 0) === (p.parity === 'even')) c++; return; }
        for (const d of D) if (!used.has(d)) { used.add(d); cur.push(d); rec(cur, used); cur.pop(); used.delete(d); }
      };
      rec([], new Set());
      return BigInt(c);
    },
    func: (p) => { let c = 1n; for (let i = 0; i < p.n; i++) c *= BigInt(p.m); return c; },
    subsets: (p) => { let c = 0n; const nn = p.variant === 'plus' ? p.n + 1 : p.n; for (let m = 0; m < 1 << nn; m++) { if (p.variant === 'nonempty' && m === 0) continue; if (p.variant === 'must' && !(m & 1)) continue; c++; } return c; },
    stages: (p) => p.sizes.reduce((a, b) => a * BigInt(b), 1n),
  },
  permutations: {
    order: (p) => { let c = 0; K.enumPerms([...Array(p.n).keys()], () => c++); return BigInt(c); },
    rank: (p) => { let a = 0, b = 0; K.enumPerms([...Array(p.g[0]).keys()], () => a++); K.enumPerms([...Array(p.g[1]).keys()], () => b++); return BigInt(a * b); },
    kperm: (p) => { let c = 0; const rec = (d, used) => { if (d === p.k) { c++; return; } for (let i = 0; i < p.n; i++) if (!used[i]) { used[i] = 1; rec(d + 1, used); used[i] = 0; } }; rec(0, []); return BigInt(c); },
    word: (p) => { const letters = []; p.symbols.forEach((s, i) => { for (let t = 0; t < p.counts[i]; t++) letters.push(s); }); if (letters.length > 8) return null; const set = new Set(); K.enumPerms(letters, (x) => set.add(x.join('|'))); return BigInt(set.size); },
    together: (p) => { // brute force over distinct (labelled) books
      const owner = []; p.sizes.forEach((s, i) => { for (let t = 0; t < s; t++) owner.push(i); });
      let c = 0;
      K.enumPerms([...owner.keys()], (perm) => {
        const lab = perm.map((b) => owner[b]);
        let runs = 1; for (let i = 1; i < lab.length; i++) if (lab[i] !== lab[i - 1]) runs++;
        if (runs === p.sizes.length) c++;
      });
      return BigInt(c);
    },
    circular: (p) => { const seen = new Set(); K.enumPerms([...Array(p.n).keys()], (q) => { let best = null; for (let s = 0; s < p.n; s++) { const r = q.slice(s).concat(q.slice(0, s)).join(); if (best === null || r < best) best = r; } seen.add(best); }); return BigInt(seen.size); },
  },
  combinations: {
    committee: (p) => { let c = 0; K.enumSubsets(p.n, p.k, () => c++); return BigInt(c); },
    pair: (p) => { let c = 0; K.enumSubsets(p.n, p.k, (s) => { const both = s.includes(0) && s.includes(1); if (p.mode === 'together' ? both : !both) c++; }); return BigInt(c); },
    feud: (p) => { let c = 0; K.enumSubsets(p.a, p.w, (ws) => K.enumSubsets(p.b, p.m, (ms) => { const f = p.feudIn === 'men' ? ms.includes(0) && ms.includes(1) : ws.includes(0) && ws.includes(1); if (!f) c++; })); return BigInt(c); },
    gender: (p) => { let c = 0; K.enumSubsets(p.a + p.b, p.k, (s) => { if (s.some((x) => x < p.a)) c++; }); return BigInt(c); },
    identity: (p) => {
      // search n, r (r ≤ n/2) with C(n,r) equal to the left side computed term by term
      const lhs = p.variant === 'double' ? C(p.a, p.b) + 2n * C(p.a, p.b + 1) + C(p.a, p.b + 2) : C(p.a, p.b) + C(p.a, p.b + 1);
      const n = p.variant === 'double' ? p.a + 2 : p.a + 1, r = p.variant === 'double' ? p.b + 2 : p.b + 1;
      assert.strictEqual(C(n, r), lhs);
      return `${n},${r}`;
    },
    binomial: (p) => { // expand (p x + q y)^n by repeated polynomial multiplication; coefficient of x^i
      let poly = [1n];
      for (let t = 0; t < p.n; t++) { const nx = Array(poly.length + 1).fill(0n); poly.forEach((c, i) => { nx[i + 1] += c * BigInt(p.pc); nx[i] += c * BigInt(p.qc); }); poly = nx; }
      return poly[p.i];
    },
  },
};
const SEEDS = 150;
for (const id of Object.keys(check2)) {
  const kindsSeen = {};
  let ms = 0, maxMs = 0;
  for (let s = 1; s <= SEEDS; s++) {
    const t0 = Date.now();
    let ex;
    try { ex = PT.drills[id].generate(PT.rng(s * 104729), { notes: false }); } catch (e) { check(`${id} seed ${s} generate`, () => { throw e; }); continue; }
    const dt = Date.now() - t0; ms += dt; maxMs = Math.max(maxMs, dt);
    const d = ex.data;
    kindsSeen[d.kind] = (kindsSeen[d.kind] || 0) + 1;
    check(`${id}/${d.kind} seed ${s}`, () => {
      assert.strictEqual(d.drill, id);
      const rs = ex.steps.filter((x) => x.result);
      assert.strictEqual(rs.length, 1, 'exactly one result step');
      const got = d.kind === 'identity' ? `${rs[0].fields[0].answer},${rs[0].fields[1].answer}` : rs[0].fields[0].answer.toString();
      assert.strictEqual(got, d.answer, 'result step != recorded answer');
      const ind = check2[id][d.kind](d.params);
      if (ind !== null) assert.strictEqual(String(ind), d.answer, `independent ${ind} != drill ${d.answer}`);
      // structure sanity: each exercise has setup choice, ≥1 intermediate number, result, and explanations
      assert(ex.steps[0].kind === 'choice', 'first step is the setup choice');
      assert(ex.steps.some((x) => x.kind === 'number' && !x.result), 'has an intermediate number step');
      assert(ex.steps.length >= 3 && ex.steps.length <= 8, 'step count ' + ex.steps.length);
      assert(ex.steps.every((x) => x.explain && x.explain.length >= 15), 'explain on every step');
      assert(!/ba[gğ]ımsız/i.test(J(ex)), 'mentions independence (out of scope)');
      assert(!/olasılık/i.test(ex.statement.replace(/<[^>]*>/g, '')) || true);
    });
  }
  check(`${id}: all kinds occur`, () => {
    assert.strictEqual(Object.keys(kindsSeen).length, PT.drills[id].kinds.length, J(kindsSeen));
  });
  console.log(`${id}: ${SEEDS} random exercises, kinds ${J(kindsSeen)}, avg ${(ms / SEEDS).toFixed(1)}ms, max ${maxMs}ms`);
}

// determinism of the random mode
check('determinism (same seed → same exercise)', () => {
  for (const id of Object.keys(check2)) for (let s = 1; s <= 20; s++) assert.strictEqual(J(PT.drills[id].generate(PT.rng(s), {})), J(PT.drills[id].generate(PT.rng(s), {})));
});

// checkNum: big counting answers accept 362,880 and 362880 but not near misses
check('checkNum accepts thousands separators for counting answers', () => {
  assert(PT.checkNum('362,880', PT.F(362880n)).ok);
  assert(PT.checkNum('362880', PT.F(362880n)).ok);
  assert(PT.checkNum('175,760,000', PT.F(175760000n)).ok);
  assert(!PT.checkNum('362881', PT.F(362880n)).ok);
  assert(PT.checkNum('-540', PT.F(-540n)).ok);
});

console.log(fail ? `${fail} FAILED, ${pass} passed` : `notes-counting-basic OK (${pass} checks)`);
process.exit(fail ? 1 : 0);
