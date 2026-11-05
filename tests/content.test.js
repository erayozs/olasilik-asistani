// Validates summaries / concept questions / cheatsheet for every topic.
// Usage: node tests/content.test.js   |   CH=2 node tests/content.test.js   |   CONTENT=ch1a,ch2 node tests/content.test.js
const load = require('./load');
const fs = require('fs');
const files = ['ch1a', 'ch1b', 'ch2', 'ch3a', 'ch3b'];
const use = files.filter((f) => (!process.env.CONTENT || process.env.CONTENT.split(',').includes(f)) && fs.existsSync(__dirname + '/../js/content/' + f + '.js'));
const PT = load(['js/core/ns.js', 'js/content/cheatsheet.js'].concat(use.map((f) => 'js/content/' + f + '.js')));
const CH = process.env.CH ? process.env.CH.split(',').map(Number) : null;
let bad = 0;
const err = (m) => { bad++; console.log('✗', m); };
const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
let total = 0;
const loadedTopics = (t) => !process.env.CONTENT || true;
for (const t of PT.topics.filter((t) => !CH || CH.includes(t.ch))) {
  const s = PT.content.summaries[t.id];
  const c = PT.content.concepts[t.id] || [];
  if (process.env.CONTENT && !s && !c.length) continue; // başka ajanın dosyası, yüklenmedi
  if (!s || strip(s).length < 200) err(`${t.id}: summary missing/short`);
  if (s && !/class="warnbox"/.test(s)) err(`${t.id}: summary has no .warnbox (Sınav tuzakları)`);
  if (s && !/class="model"/.test(s)) err(`${t.id}: summary has no .model (formül bloğu)`);
  if (c.length < 6) err(`${t.id}: only ${c.length} concepts`);
  c.forEach((q, i) => {
    const tag = `${t.id}#${i + 1}`;
    if (!q.q || !Array.isArray(q.options) || q.options.length < 2) return err(`${tag}: bad shape`);
    const ans = Array.isArray(q.answer) ? q.answer : [q.answer];
    if (!ans.length || ans.some((a) => !Number.isInteger(a) || a < 0 || a >= q.options.length)) err(`${tag}: answer out of range`);
    if (new Set(ans).size !== ans.length) err(`${tag}: duplicate answer idx`);
    const o = q.options.map(strip);
    if (new Set(o).size !== o.length) err(`${tag}: duplicate options`);
    if (!q.explain || strip(q.explain).length < 15) err(`${tag}: missing explain`);
    if (/hepsi|all of the above|none of the above|hiçbiri|yukarıdakilerin/i.test(o.join('|')) && !q.keepOrder) err(`${tag}: all/none option without keepOrder`);
  });
  total += c.length;
  console.log(`${t.id.padEnd(6)} summary ${String(strip(s || '').length).padStart(5)} chars · ${c.length} concepts`);
}
// Kapsam dışı konu kalıntısı (Independent Events ve sonrası)
const blob = JSON.stringify(PT.content);
if (/independent events|bağımsız olaylar konusu/i.test(blob)) console.log('⚠ içerikte "Independent Events" geçiyor — yalnızca "kapsam dışı" notu olarak olmalı.');
if (!PT.content.cheatsheet || strip(PT.content.cheatsheet).length < 500) err('cheatsheet missing/short');
console.log(`total concepts: ${total}`);
console.log(bad ? `${bad} PROBLEMS` : 'content OK');
process.exit(bad ? 1 : 0);
