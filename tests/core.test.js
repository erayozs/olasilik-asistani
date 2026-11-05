// Çekirdek testleri: Frac, checkNum toleransı, comb, viz render, rng determinizmi.
const load = require('./load');
const PT = load(['js/core/ns.js', 'js/core/rng.js', 'js/core/frac.js', 'js/core/comb.js', 'js/core/viz.js', 'js/core/runner.js']);
let fails = 0;
const eq = (a, b, m) => { if (String(a) !== String(b)) { fails++; console.log('FAIL', m, 'got', String(a), 'want', String(b)); } };
// comb
eq(PT.comb.fact(9), 362880n, '9!'); eq(PT.comb.C(52, 5), 2598960n, 'C(52,5)'); eq(PT.comb.P(26, 3) * PT.comb.P(10, 4), 78624000n, 'plates no repeat');
eq(PT.comb.multinomial(10, [4, 3, 2, 1]), 12600n, 'multinomial chess'); eq(PT.comb.fact(4) * PT.comb.fact(4) * PT.comb.fact(3) * PT.comb.fact(2), 6912n, 'books');
eq(PT.comb.compositions(8, 4), 165n, 'nonneg sols'); eq(PT.comb.positive(8, 4), 35n, 'pos sols'); eq(PT.comb.fmt(3628800n), '3,628,800', 'fmt');
// parse / tolerans
eq(PT.Frac.parse('362,880'), '362880', 'thousands comma'); eq(PT.Frac.parse('0,375'), '3/8', 'decimal comma'); eq(PT.Frac.parse('12.5%'), '1/8', 'percent'); eq(PT.Frac.parse('1e-3'), '1/1000', 'e-notation');
eq(PT.checkNum('0', 0.004).ok, false, '0 must not pass for 0.004'); eq(PT.checkNum('0.004', 0.004).ok, true, '0.004 ok');
eq(PT.checkNum('0.3333', '1/3').ok, true, '0.3333~1/3'); eq(PT.checkNum('0.33', '1/3').ok, false, '0.33 !~ 1/3'); eq(PT.checkNum('33.33%', '1/3').ok, true, '33.33% = 0.3333');
eq(PT.checkNum('362,700', 362880).ok, false, 'integer exact'); eq(PT.checkNum('362880', 362880).ok, true, 'integer ok'); eq(PT.checkNum('abc', 1).parsed, false, 'unparsable');
// rng determinizm
const a = PT.rng(42), b = PT.rng(42); eq(a.int(1, 1e6), b.int(1, 1e6), 'rng determinism');
// viz
const specs = [
  { type: 'bars', labels: ['0', '1', '2'], values: [0.2, 0.5, 0.3], highlight: [1] },
  { type: 'venn', sets: ['A', 'B'], regions: { A: '0.2', AB: '0.3', B: '0.1', N: '0.4' }, highlight: ['AB'] },
  { type: 'venn', sets: ['A', 'B', 'C'], regions: { ABC: '2', N: '30' }, highlight: ['A', 'BC', 'N', 'ABC'] },
  { type: 'tree', nodes: [{ id: 0, parent: null, label: 'Başla' }, { id: 1, parent: 0, label: 'D', edge: '0.3' }, { id: 2, parent: 0, label: 'Dᶜ', edge: '0.7', hl: true, leaf: '0.7' }, { id: 3, parent: 1, label: '+', edge: '0.9', leaf: '0.27' }] },
  { type: 'matrix', rowLabels: ['a', 'b'], colLabels: ['x', 'y'], cells: [['1', '2'], ['3', '4']], cls: [['hl', ''], ['', 'sel']] },
  { type: 'dice', highlight: [[3, 5]], given: [[3, 1], [3, 5]] },
  { type: 'grid', cols: 4, rows: 3, via: [2, 1], path: [[0, 0], [1, 0], [1, 1]] },
  { type: 'html', html: '<b>x</b>' },
];
specs.forEach((s, i) => { try { const h = PT.viz.render(s); if (!h || h.length < 20) throw new Error('empty'); } catch (e) { fails++; console.log('FAIL viz', i, e.message); } });
console.log(fails ? fails + ' FAILURES' : 'ALL OK');
process.exit(fails ? 1 : 0);
