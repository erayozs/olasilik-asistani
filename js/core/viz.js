/* Visualizations (saf SVG/HTML, kütüphane yok; renkler CSS değişkenlerinden → karanlık modda da çalışır).
   Her çizici bir HTML dizgesi döndürür. "viz spec" bir nesne ya da nesne dizisidir:

   { type:'bars',   labels:[str], values:[num], highlight?:[idx], decimals?:3, valueLabels?:[html], yLabel?, caption? }
        PMF / histogram / karşılaştırma çubukları. highlight'lı çubuklar vurgulanır.
   { type:'venn',   sets:['A','B'] | ['A','B','C'], regions?:{ A:html, B:html, AB:html, N:html, ... }, highlight?:[regionKey], caption? }
        Bölge anahtarları (ikili): 'A' (yalnız A), 'B', 'AB' (kesişim), 'N' (hiçbiri).
        Üçlü: 'A','B','C' (yalnız), 'AB','AC','BC' (yalnız o ikili; üçüncüsü hariç), 'ABC', 'N'.
        regions değerleri bölgenin içinde yazan kısa metin (olasılık, eleman sayısı…).
   { type:'tree',   nodes:[{ id, parent:id|null, label?:html, edge?:html, leaf?:html, hl?:bool, dim?:bool }], caption? }
        Olasılık ağacı (soldan sağa). edge = kenardaki olasılık, leaf = yaprağın sağında çarpım/sonuç, hl = vurgulu yol/düğüm.
        Kökün parent'ı null; kökün label'ı genelde 'Başla' olur. Yapraklar yukarıdan aşağıya id sırasıyla dizilir.
   { type:'matrix', rowLabels?, colLabels?, corner?, cells:[[html]], cls?:[[cssClass]], caption? }
        Çapraz tablo / ortak dağılım. Hücre sınıfları: 'hl' (yeşil vurgu), 'sel' (mavi çerçeve), 'dim' (soluk), 'm' (kırmızı).
   { type:'dice',   highlight?:[[i,j]…], given?:[[i,j]…], caption? }
        İki zarın 6×6 örnek uzayı (i = 1. zar, j = 2. zar). given = koşul (indirgenmiş örnek uzay, mavi),
        highlight = olay (yeşil); ikisinin kesişimi koyu yeşil.
   { type:'grid',   cols, rows, via?:[x,y], path?:[[x,y]…], caption? }
        (cols+1)×(rows+1) noktalı kafes; A = (0,0) sol alt, B = (cols,rows) sağ üst. via = "içinden geçmesi gereken" nokta (halkalı).
   { type:'html',   html }
   PT.viz.render(spec|[spec…]) -> html string */
(function () {
  const PT = window.PT;
  const L = PT.L;
  const esc = (s) => PT.util.esc(s);
  let uid = 0;
  const cap = (spec) => (spec.caption ? `<div class="viz-cap">${spec.caption}</div>` : '');

  // ------------------------------------------------------------------ bars
  function bars(spec) {
    const labels = spec.labels || [], vals = spec.values || [];
    if (!labels.length || labels.length !== vals.length) throw new Error('bars: labels/values length mismatch');
    const hl = new Set(spec.highlight || []);
    const dec = spec.decimals != null ? spec.decimals : 3;
    const n = vals.length;
    const W = Math.max(280, Math.min(460, 40 + n * 38)), H = 190, padL = 38, padB = 30, padT = 18, padR = 8;
    const vmax = Math.max(...vals, 1e-9) * 1.12;
    const bw = (W - padL - padR) / n;
    const Y = (v) => H - padB - (v / vmax) * (H - padB - padT);
    let svg = `<svg class="vz-bars" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
    for (let g = 0; g <= 4; g++) {
      const v = (vmax * g) / 4;
      svg += `<line class="vz-grid" x1="${padL}" y1="${Y(v)}" x2="${W - padR}" y2="${Y(v)}"/><text class="vz-tick" x="${padL - 4}" y="${Y(v) + 3}" text-anchor="end">${+v.toFixed(Math.min(dec, 3))}</text>`;
    }
    vals.forEach((v, i) => {
      const x = padL + i * bw + bw * 0.14, w = bw * 0.72;
      svg += `<rect class="vz-bar${hl.has(i) ? ' hl' : ''}" x="${x}" y="${Y(v)}" width="${w}" height="${Math.max(0, H - padB - Y(v))}" rx="2"/>`;
      const lab = spec.valueLabels ? spec.valueLabels[i] : +v.toFixed(dec);
      svg += `<text class="vz-val" x="${x + w / 2}" y="${Y(v) - 4}" text-anchor="middle">${lab}</text>`;
      svg += `<text class="vz-lab" x="${x + w / 2}" y="${H - padB + 14}" text-anchor="middle">${labels[i]}</text>`;
    });
    svg += `<line class="vz-axis" x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}"/><line class="vz-axis" x1="${padL}" y1="${padT - 4}" x2="${padL}" y2="${H - padB}"/>`;
    if (spec.yLabel) svg += `<text class="vz-tick" x="${padL + 4}" y="${padT - 6}">${spec.yLabel}</text>`;
    svg += `</svg>`;
    return `<div class="viz viz-bars">${cap(spec)}${svg}</div>`;
  }

  // ------------------------------------------------------------------ venn
  function venn(spec) {
    const sets = spec.sets || ['A', 'B'];
    const three = sets.length === 3;
    const regions = spec.regions || {};
    const hl = new Set(spec.highlight || []);
    const id = ++uid;
    const W = 300, H = three ? 235 : 190;
    const circ = three
      ? [{ x: 112, y: 85, r: 62 }, { x: 188, y: 85, r: 62 }, { x: 150, y: 148, r: 62 }]
      : [{ x: 112, y: 92, r: 66 }, { x: 188, y: 92, r: 66 }];
    const pos = three
      ? { A: [84, 70], B: [216, 70], C: [150, 178], AB: [150, 60], AC: [114, 128], BC: [186, 128], ABC: [150, 103], N: [24, 222] }
      : { A: [76, 96], B: [224, 96], AB: [150, 96], N: [24, 178] };
    const letters = three ? ['A', 'B', 'C'] : ['A', 'B'];
    // üyelik vektörü: 'AB' (ikili) -> {A:1,B:1}; üçlüde 'AB' = A,B içinde C dışında; 'ABC' hepsi; 'A' yalnız A; 'N' hiçbiri
    const member = (key) => letters.map((L) => (key === 'N' ? false : key.includes(L)));
    let defs = '';
    circ.forEach((c, i) => {
      defs += `<clipPath id="vc${id}_${i}"><circle cx="${c.x}" cy="${c.y}" r="${c.r}"/></clipPath>`;
      defs += `<mask id="vm${id}_${i}"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="#000"/></mask>`;
    });
    let shade = '';
    const keys = three ? ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC', 'N'] : ['A', 'B', 'AB', 'N'];
    keys.forEach((k) => {
      if (!hl.has(k)) return;
      const m = member(k);
      // iç içe: önce "içinde olması gerekenler" clip, "dışında olması gerekenler" mask
      let inner = `<rect class="vz-shade" width="${W}" height="${H}"`;
      const outs = m.map((v, i) => (!v ? i : -1)).filter((i) => i >= 0);
      let g = '';
      let open = '', close = '';
      m.forEach((v, i) => { if (v) { open += `<g clip-path="url(#vc${id}_${i})">`; close += '</g>'; } });
      let rect = inner + '/>';
      outs.forEach((i) => { rect = `<g mask="url(#vm${id}_${i})">${rect}</g>`; });
      shade += open + rect + close;
    });
    let svg = `<svg class="vz-venn" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>`;
    svg += `<rect class="vz-frame" x="2" y="2" width="${W - 4}" height="${H - 4}" rx="6"/>`;
    svg += shade;
    circ.forEach((c) => (svg += `<circle class="vz-circle" cx="${c.x}" cy="${c.y}" r="${c.r}"/>`));
    const nameAt = three ? [[70, 22], [230, 22], [150, 228]] : [[84, 22], [216, 22]];
    sets.forEach((s, i) => (svg += `<text class="vz-setname" x="${nameAt[i][0]}" y="${nameAt[i][1]}" text-anchor="middle">${esc(s)}</text>`));
    Object.keys(regions).forEach((k) => {
      if (!pos[k]) return;
      svg += `<text class="vz-reg" x="${pos[k][0]}" y="${pos[k][1]}" text-anchor="${k === 'N' ? 'start' : 'middle'}">${regions[k]}</text>`;
    });
    svg += `</svg>`;
    return `<div class="viz viz-venn">${cap(spec)}${svg}</div>`;
  }

  // ------------------------------------------------------------------ probability tree (left → right)
  function tree(spec) {
    const nodes = spec.nodes || [];
    if (!nodes.length) return '';
    const byId = {};
    nodes.forEach((n) => (byId[n.id] = Object.assign({ kids: [] }, n)));
    let root = null;
    nodes.forEach((n) => {
      if (n.parent != null && byId[n.parent]) byId[n.parent].kids.push(byId[n.id]);
      else if (!root) root = byId[n.id];
    });
    if (!root) throw new Error('tree: no root');
    const LEVEL = 128, ROW = 34, NW = 84, NH = 22, padL = 6, padT = 10;
    let slot = 0, maxD = 0;
    const place = (n, d) => {
      n.d = d; maxD = Math.max(maxD, d);
      if (!n.kids.length) n.y = slot++ * ROW;
      else { n.kids.forEach((k) => place(k, d + 1)); n.y = (n.kids[0].y + n.kids[n.kids.length - 1].y) / 2; }
      n.x = d * LEVEL;
    };
    place(root, 0);
    const hasLeaf = nodes.some((n) => n.leaf);
    const W = padL + maxD * LEVEL + NW + (hasLeaf ? 110 : 10), H = padT * 2 + Math.max(1, slot) * ROW;
    let svg = `<svg class="vz-tree" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
    const all = Object.values(byId);
    all.forEach((n) => n.kids.forEach((k) => {
      const x1 = padL + n.x + NW, y1 = padT + n.y + NH / 2, x2 = padL + k.x, y2 = padT + k.y + NH / 2;
      svg += `<line class="vz-edge${k.hl ? ' hl' : ''}${k.dim ? ' dim' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (k.edge != null) svg += `<text class="vz-elabel${k.hl ? ' hl' : ''}" x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 3}" text-anchor="middle">${k.edge}</text>`;
    }));
    all.forEach((n) => {
      const x = padL + n.x, y = padT + n.y;
      svg += `<g class="vz-node${n.hl ? ' hl' : ''}${n.dim ? ' dim' : ''}"><rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="6"/><text x="${x + NW / 2}" y="${y + NH / 2 + 4}" text-anchor="middle">${n.label != null ? n.label : ''}</text></g>`;
      if (n.leaf) svg += `<text class="vz-leaf${n.hl ? ' hl' : ''}" x="${x + NW + 8}" y="${y + NH / 2 + 4}">${n.leaf}</text>`;
    });
    svg += `</svg>`;
    return `<div class="viz viz-tree">${cap(spec)}<div class="tree-scroll">${svg}</div></div>`;
  }

  // ------------------------------------------------------------------ matrix / table
  function matrix(spec) {
    const cls = spec.cls || [];
    let h = `<table class="mtx">`;
    if (spec.colLabels) h += `<tr><th>${spec.corner || ''}</th>${spec.colLabels.map((c) => `<th>${c}</th>`).join('')}</tr>`;
    spec.cells.forEach((row, i) => {
      h += `<tr>${spec.rowLabels ? `<th>${spec.rowLabels[i]}</th>` : ''}${row.map((c, j) => `<td class="${(cls[i] && cls[i][j]) || ''}">${c}</td>`).join('')}</tr>`;
    });
    h += `</table>`;
    return `<div class="viz viz-matrix">${cap(spec)}${h}</div>`;
  }

  // ------------------------------------------------------------------ two dice sample space
  function dice(spec) {
    const key = (p) => p[0] + ',' + p[1];
    const hl = new Set((spec.highlight || []).map(key)), gv = new Set((spec.given || []).map(key));
    let h = `<table class="mtx dice"><tr><th class="corner">${L('1.↓ 2.→', '1st↓ 2nd→')}</th>${[1, 2, 3, 4, 5, 6].map((j) => `<th>${j}</th>`).join('')}</tr>`;
    for (let i = 1; i <= 6; i++) {
      h += `<tr><th>${i}</th>`;
      for (let j = 1; j <= 6; j++) {
        const k = i + ',' + j;
        const c = (gv.has(k) ? ' gv' : '') + (hl.has(k) ? ' ev' : '');
        h += `<td class="${c.trim()}">${i},${j}</td>`;
      }
      h += `</tr>`;
    }
    h += `</table>`;
    const leg = `<div class="viz-legend"><span class="lg lgev"></span>${L('olay', 'event')} <span class="lg lggv"></span>${L('koşul / indirgenmiş örnek uzay', 'condition / reduced sample space')}</div>`;
    return `<div class="viz viz-dice">${cap(spec)}${h}${leg}</div>`;
  }

  // ------------------------------------------------------------------ lattice (paths A → B)
  function grid(spec) {
    const cols = spec.cols, rows = spec.rows;
    if (!(cols >= 1 && rows >= 1)) throw new Error('grid: cols/rows');
    const S = 38, pad = 24, W = pad * 2 + cols * S, H = pad * 2 + rows * S;
    const X = (x) => pad + x * S, Y = (y) => H - pad - y * S;
    let svg = `<svg class="vz-grid-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
    for (let x = 0; x <= cols; x++) svg += `<line class="vz-lat" x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(rows)}"/>`;
    for (let y = 0; y <= rows; y++) svg += `<line class="vz-lat" x1="${X(0)}" y1="${Y(y)}" x2="${X(cols)}" y2="${Y(y)}"/>`;
    if (spec.path && spec.path.length > 1) svg += `<polyline class="vz-path" fill="none" points="${spec.path.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
    for (let x = 0; x <= cols; x++) for (let y = 0; y <= rows; y++) svg += `<circle class="vz-pt" cx="${X(x)}" cy="${Y(y)}" r="3.2"/>`;
    if (spec.via) svg += `<circle class="vz-via" cx="${X(spec.via[0])}" cy="${Y(spec.via[1])}" r="9"/>`;
    svg += `<text class="vz-ab" x="${X(0) - 4}" y="${Y(0) + 17}" text-anchor="end">A</text><text class="vz-ab" x="${X(cols) + 6}" y="${Y(rows) - 7}">B</text></svg>`;
    return `<div class="viz viz-grid">${cap(spec)}${svg}</div>`;
  }

  function render(spec) {
    if (!spec) return '';
    if (Array.isArray(spec)) return spec.map(render).join('');
    switch (spec.type) {
      case 'bars': return bars(spec);
      case 'venn': return venn(spec);
      case 'tree': return tree(spec);
      case 'matrix': return matrix(spec);
      case 'dice': return dice(spec);
      case 'grid': return grid(spec);
      case 'html': return `<div class="viz viz-html">${spec.html}</div>`;
      default: throw new Error('unknown viz type: ' + spec.type);
    }
  }

  PT.viz = { render, bars, venn, tree, matrix, dice, grid };
})();
