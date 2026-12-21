// Problem Map (#/map) ve Hazırlık (#/ready) sayfaları: veri bütünlüğü + iki dilde render duman testi.
// Usage: node tests/pages.test.js   |   PT_LANG=en node tests/pages.test.js
const load = require('./load');
const fs = require('fs');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const drills = fs.readdirSync(__dirname + '/../js/drills').filter((f) => f.endsWith('.js')).sort().map((f) => 'js/drills/' + f);
const PT = load(core.concat(drills, ['js/pages/map.js', 'js/pages/ready.js']));
let bad = 0;
const err = (m) => { bad++; console.log('✗', m); };
const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// ---- veri
const tpls = PT.map.templates;
if (new Set(tpls.map((t) => t.id)).size !== tpls.length) err('duplicate template ids');
tpls.forEach((t) => {
  ['name', 'spot', 'doo', 'trap'].forEach((k) => {
    if (!Array.isArray(t[k]) || t[k].length !== 2 || t[k].some((s) => strip(s).length < 8)) err(`${t.id}.${k}: needs [tr, en] strings`);
  });
  if (!t.topics.length || t.topics.some((id) => !PT.topicById(id))) err(`${t.id}: unknown topic ${t.topics}`);
  t.drills.forEach((d) => { if (!PT.drills[d]) err(`${t.id}: unknown drill ${d}`); });
});
// 2. Vize konularının hepsinin en az bir soru şablonu olmalı (4.3, 4.2 ile paylaşılır)
PT.topics.filter(PT.ready.scopes.m2.pick).forEach((t) => { if (!PT.map.forTopic(t.id).length) err(`${t.id}: no question template`); });
// 2. Vize kapsamı = 3.8 + Bölüm 4–5; 1. Vize = geri kalan
const m2 = PT.topics.filter(PT.ready.scopes.m2.pick).map((t) => t.id);
if (m2[0] !== '3.8' || m2.some((id) => !(id === '3.8' || /^[45]\./.test(id)))) err('midterm 2 scope wrong: ' + m2);
if (PT.topics.filter(PT.ready.scopes.m1.pick).some((t) => t.id === '3.8' || t.ch >= 4)) err('midterm 1 scope wrong');
if (PT.ready.LEVELS.length !== 4) err('need 4 levels');

// ---- render duman testi (DOM yok: sahte main)
function fakeMain() {
  const stub = () => ({ textContent: '', dataset: {}, addEventListener() {}, isConnected: false });
  return { innerHTML: '', querySelector: stub, querySelectorAll: () => [] };
}
['map', 'ready', 'ready/m1', 'ready/all'].forEach((r) => {
  const [name, ...rest] = r.split('/');
  const m = fakeMain();
  try {
    PT.pages[name].render(m, rest);
    if (strip(m.innerHTML).length < 300) err(`${r}: empty render`);
    if (/undefined|\[object|NaN/.test(m.innerHTML)) err(`${r}: render contains undefined/NaN`);
  } catch (e) { err(`${r}: ${e.stack}`); }
});
const mm = fakeMain();
PT.pages.map.render(mm);
const nTpl = (mm.innerHTML.match(/class="m-t[ "]/g) || []).length;
if (nTpl !== tpls.length) err(`map renders ${nTpl} templates, data has ${tpls.length}`);
const mr = fakeMain();
PT.pages.ready.render(mr, []);
const nRows = (mr.innerHTML.match(/class="r-row /g) || []).length;
if (nRows !== m2.length) err(`ready renders ${nRows} rows, expected ${m2.length}`);

console.log(`templates: ${tpls.length} · midterm-2 topics: ${m2.length} · lang ${PT.lang}`);
console.log(bad ? `${bad} PROBLEMS` : 'pages OK');
process.exit(bad ? 1 : 0);
