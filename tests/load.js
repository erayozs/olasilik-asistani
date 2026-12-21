// Loads the browser scripts into a Node vm context (window stub) for logic tests.
// PT_LANG=en: js/<content|drills|walks>/<f>.js yerine (varsa) js/<...>/en/<f>.js yüklenir ve PT.lang = 'en'.
const fs = require('fs'), path = require('path'), vm = require('vm');
const EN = process.env.PT_LANG === 'en';
module.exports = function load(files) {
  const ctx = { console, Math, BigInt, Number, String, Array, Object, Set, Map, JSON, Error, Infinity };
  ctx.window = ctx; ctx.document = undefined;
  if (EN) ctx.PT = { lang: 'en' };
  vm.createContext(ctx);
  for (let f of files) {
    if (EN) {
      const m = f.match(/^js\/(content|drills|walks)\/([^/]+\.js)$/);
      if (m && fs.existsSync(path.join(__dirname, '..', 'js', m[1], 'en', m[2]))) f = `js/${m[1]}/en/${m[2]}`;
    }
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  return ctx.PT;
};
