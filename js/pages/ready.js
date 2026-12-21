/* Hazırlık / Readiness: konu başına 1–4 öz değerlendirme — #/ready  (#/ready/m1, #/ready/all)
     1 = başlamadım · 2 = başladım, bitirmedim · 3 = içeriği bitirdim, tüm soru tiplerini değil · 4 = tüm soru tiplerini bitirdim
   Seviyeler localStorage 'prob.ready.v1' içinde { '4.4': 3 } biçiminde saklanır (1 varsayılandır, saklanmaz).
   map.js'ten (varsa) soru tipi şablonlarını ve tik durumunu okur: 3 ile 4 arasında karar vermeye yardımcı olur. */
(function () {
  const PT = window.PT;
  const L = PT.L;
  const esc = PT.util.esc;
  PT.pages = PT.pages || {};

  const KEY = 'prob.ready.v1';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* ignore */ } };

  const LEVELS = [
    { v: 1, short: ['Başlamadım', 'Not started'], long: ['Henüz başlamadım.', 'Not started yet.'] },
    { v: 2, short: ['Başladım, bitirmedim', 'Started, not finished'], long: ['Başladım ama içeriği bitirmedim.', 'Started, but have not finished the content.'] },
    { v: 3, short: ['İçerik tamam, soru tipleri eksik', 'Content done, question types missing'], long: ['İçeriği bitirdim ama tüm soru tiplerini değil.', 'Finished the content, but not all question types.'] },
    { v: 4, short: ['Tüm soru tipleri tamam', 'All question types done'], long: ['Tüm soru tiplerini bitirdim.', 'Finished all question types.'] },
  ];
  const lv = (v) => LEVELS[v - 1];

  // 2. Vize = 3.8 ve Bölüm 4–5; 1. Vize = Bölüm 1–3.7
  const examOf = (t) => (t.id === '3.8' || t.ch >= 4 ? 2 : 1);
  const SCOPES = {
    m2: { label: ['2. Vize', 'Midterm 2'], pick: (t) => examOf(t) === 2 },
    m1: { label: ['1. Vize', 'Midterm 1'], pick: (t) => examOf(t) === 1 },
    all: { label: ['Hepsi', 'All'], pick: () => true },
  };
  const getLevel = (levels, id) => Math.min(4, Math.max(1, levels[id] | 0 || 1));

  PT.ready = { LEVELS, examOf, get: (id) => getLevel(read(), id), scopes: SCOPES };

  function render(main, rest) {
    const scopeKey = SCOPES[rest && rest[0]] ? rest[0] : 'm2';
    const scope = SCOPES[scopeKey];
    const levels = read();
    const topics = PT.topics.filter(scope.pick);
    const vals = topics.map((t) => getLevel(levels, t.id));
    const n = topics.length;
    const counts = [1, 2, 3, 4].map((v) => vals.filter((x) => x === v).length);
    const avg = n ? vals.reduce((s, x) => s + x, 0) / n : 0;
    const readiness = n ? Math.round((100 * vals.reduce((s, x) => s + (x - 1), 0)) / (3 * n)) : 0;

    const focus = topics
      .map((t, i) => ({ t, v: vals[i], i }))
      .filter((x) => x.v <= 2)
      .sort((a, b) => a.v - b.v || a.i - b.i)
      .slice(0, 5);

    const tabs = Object.keys(SCOPES).map((k) =>
      `<a class="tab ${k === scopeKey ? 'active' : ''}" href="#/ready${k === 'm2' ? '' : '/' + k}">${L(SCOPES[k].label[0], SCOPES[k].label[1])}</a>`).join('');

    const legend = LEVELS.map((l) =>
      `<div class="r-leg lv${l.v}"><span class="r-pip">${l.v}</span><span>${L(l.long[0], l.long[1])}</span></div>`).join('');

    const bar = counts.map((c, i) => (c ? `<span class="r-seg lv${i + 1}" style="flex:${c}" title="${L(lv(i + 1).short[0], lv(i + 1).short[1])}: ${c}">${c}</span>` : '')).join('');

    const rowHtml = (t) => {
      const v = getLevel(levels, t.id);
      const tpls = PT.map ? PT.map.forTopic(t.id) : [];
      const done = tpls.filter((x) => PT.map.isDone(x.id)).length;
      const sc = PT.topicScore ? PT.topicScore(t) : null;
      const buttons = LEVELS.map((l) =>
        `<button type="button" role="radio" class="r-btn lv${l.v}${v === l.v ? ' on' : ''}" data-topic="${t.id}" data-v="${l.v}" aria-checked="${v === l.v}" aria-label="${l.v}: ${esc(L(l.short[0], l.short[1]))}" title="${esc(L(l.long[0], l.long[1]))}">${l.v}</button>`).join('');
      const detail = tpls.length
        ? `<details class="r-det"><summary>${L('Soru tipleri', 'Question types')} <span class="muted">${done}/${tpls.length}</span></summary>
            <ul>${tpls.map((x) => `<li class="${PT.map.isDone(x.id) ? 'ok' : ''}">${PT.map.isDone(x.id) ? '✓' : '○'} ${esc(PT.map.name(x))}</li>`).join('')}</ul>
            <a href="#/map">${L('Problem Map’te işaretle →', 'Tick them in the Problem Map →')}</a></details>`
        : '';
      return `<div class="r-row lv${v}">
        <div class="r-info">
          <a class="r-title" href="#/t/${t.id}"><span class="r-id">${t.id}</span>${esc(PT.topicTitle(t))}</a>
          <div class="r-state">${L(lv(v).short[0], lv(v).short[1])}${sc !== null ? ` · <span class="badge ${sc >= 80 ? 'hi' : sc >= 50 ? 'mid' : 'lo'}">${sc}%</span> <span class="muted">${L('alıştırma', 'practice')}</span>` : ''}</div>
          ${detail}
        </div>
        <div class="r-seg4" role="radiogroup" aria-label="${esc(PT.topicTitle(t))}">${buttons}</div>
      </div>`;
    };

    const body = Object.keys(PT.chapters).map(Number).map((ch) => {
      const ts = topics.filter((t) => t.ch === ch);
      return ts.length ? `<h3 class="subsec">${PT.chapterTitle(ch)}</h3>${ts.map(rowHtml).join('')}` : '';
    }).join('');

    main.innerHTML = `
      <h1 class="ttl">🎚️ ${L('Hazırlık durumu', 'Exam readiness')} <small>${L('kendini 1–4 arası değerlendir', 'grade yourself 1–4')}</small></h1>
      <div class="tabs">${tabs}</div>
      <div class="r-legend">${legend}</div>
      <div class="card r-sum">
        <div class="r-sumtop">
          <div><div class="r-big">${readiness}%</div><div class="muted">${L('hazırlık (1 → %0, 4 → %100)', 'readiness (level 1 → 0%, 4 → 100%)')}</div></div>
          <div><div class="r-big">${avg.toFixed(1)}<small> / 4</small></div><div class="muted">${L('ortalama seviye', 'average level')} · ${n} ${L('konu', 'topics')}</div></div>
        </div>
        <div class="r-bar" role="img" aria-label="${counts.map((c, i) => `${i + 1}: ${c}`).join(', ')}">${bar}</div>
        ${focus.length ? `<div class="r-focus"><b>${L('Sıradaki odak', 'Focus next')}</b> ${focus.map((x) => `<a class="r-chip lv${x.v}" href="#/t/${x.t.id}">${x.t.id}</a>`).join('')} <span class="muted">${L('(en düşük seviyeden başlar)', '(lowest levels first)')}</span></div>` : `<div class="r-focus"><b>${L('Tüm konular 3 ve üzeri.', 'Every topic is at level 3 or above.')}</b> <span class="muted">${L('Kalan 3’leri 4’e çıkarmak için Problem Map’teki soru tiplerini çöz.', 'Work through the question types in the Problem Map to turn the 3s into 4s.')}</span></div>`}
      </div>
      ${body}
      <p class="r-foot"><a class="btn ghost sm" href="#/map">🗺️ Problem Map</a>
        <button type="button" class="btn ghost sm" id="r-reset">${L('Seviyeleri sıfırla', 'Reset levels')}</button></p>`;

    const rerender = (focusSel) => {
      const y = window.scrollY;
      render(main, rest);
      window.scrollTo(0, y);
      if (focusSel) { const el = main.querySelector(focusSel); if (el) el.focus(); }
    };
    main.querySelectorAll('.r-btn').forEach((b) =>
      b.addEventListener('click', () => {
        const all = read();
        const v = Number(b.dataset.v);
        if (v === 1) delete all[b.dataset.topic]; else all[b.dataset.topic] = v;
        write(all);
        rerender(`.r-btn[data-topic="${b.dataset.topic}"][data-v="${v}"]`);
      })
    );
    main.querySelector('#r-reset').addEventListener('click', () => {
      const btn = main.querySelector('#r-reset');
      if (btn.dataset.armed) { write({}); rerender(); return; }
      btn.dataset.armed = '1';
      btn.textContent = L('Emin misin? Tekrar tıkla', 'Sure? Click again');
      setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = L('Seviyeleri sıfırla', 'Reset levels'); } }, 3000);
    });
  }

  PT.pages.ready = { render };
})();
