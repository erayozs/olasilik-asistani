/* App shell: layout, hash router, topic pages, drill pages, mixed quiz, progress. Loaded LAST. */
(function () {
  const PT = window.PT;
  const L = PT.L;
  const esc = (s) => PT.util.esc(s);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = PT.lang;
    document.title = L('Olasılık Asistanı · END252E Vize', 'Probability Assistant · END252E Midterm');
  }

  // js/drills/*.js içinde topic alanı verilen alıştırmalar, ns.js'teki drills listesinde yoksa da konuya eklenir
  Object.values(PT.drills).forEach((d) => {
    const t = PT.topicById(d.topic);
    if (t && !t.drills.includes(d.id)) t.drills.push(d.id);
  });

  // ------------------------------------------------------------ progress (localStorage)
  const PKEY = 'prob.progress.v1';
  const OKEY = 'prob.drillopts.v1';
  const store = {
    read(k) {
      try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; }
    },
    write(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ }
    },
  };
  PT.progress = {
    all: () => store.read(PKEY),
    get: (key) => store.read(PKEY)[key],
    add(key, c, t) {
      const p = store.read(PKEY);
      const e = p[key] || { c: 0, t: 0, n: 0 };
      e.c += c; e.t += t; e.n += 1; e.last = Date.now();
      p[key] = e;
      store.write(PKEY, p);
      renderNav();
    },
    reset() { store.write(PKEY, {}); renderNav(); },
  };
  PT.drillOpts = {
    get(id) {
      const d = PT.drills[id];
      const saved = store.read(OKEY)[id] || {};
      const out = {};
      (d.options || []).forEach((o) => { out[o.key] = saved[o.key] !== undefined ? saved[o.key] : o.default; });
      return out;
    },
    set(id, opts) {
      const all = store.read(OKEY);
      all[id] = opts;
      store.write(OKEY, all);
    },
  };
  // 'H1 s.16–28; H2 s.43–55' -> 'Week 1 s.16–28; Week 2 s.43–55' (EN: 'Week 1 p.16–28; ...')
  const pageLabel = (p) => {
    let s = esc(p).replace(/H(\d+)/g, 'Week $1');
    if (PT.lang === 'en') {
      s = s.replace(/\bs\.(\d)/g, 'p.$1').replace('notlarda yok', 'not in the lecture notes');
    }
    return s;
  };
  const pct = (e) => (e && e.t ? Math.round((100 * e.c) / e.t) : null);
  const topicScore = (t) => {
    const p = PT.progress.all();
    let c = 0, tt = 0;
    const keys = ['concept:' + t.id].concat(t.drills.map((d) => 'drill:' + d));
    keys.forEach((k) => { if (p[k]) { c += p[k].c; tt += p[k].t; } });
    return tt ? Math.round((100 * c) / tt) : null;
  };
  PT.topicScore = topicScore;

  // ------------------------------------------------------------ layout
  let side, main;
  function shell() {
    document.body.innerHTML = `
      <header class="top">
        <button class="menu" aria-label="${L('Menü', 'Menu')}">☰</button>
        <a href="#/" class="brand"><span class="logo">P</span><span class="bt">${L('Olasılık Asistanı', 'Probability Assistant')} <small>${L('END252E · Vize', 'END252E · Midterm')}</small></span></a>
        <div class="lang-sw" role="group" aria-label="${L('Dil seçimi', 'Language')}">
          <button type="button" class="lang-btn${PT.lang === 'tr' ? ' active' : ''}" data-lang="tr" aria-pressed="${PT.lang === 'tr'}">TR</button>
          <span class="lang-sep" aria-hidden="true">|</span>
          <button type="button" class="lang-btn${PT.lang === 'en' ? ' active' : ''}" data-lang="en" aria-pressed="${PT.lang === 'en'}">EN</button>
        </div>
        <button type="button" class="theme-btn" aria-label="" title="" aria-pressed="false"></button>
        <nav class="topnav">
          <a href="#/quiz">🎯 ${L('Karışık Quiz', 'Mixed Quiz')}</a>
          <a href="#/cheat">📇 ${L('Formül Kartı', 'Formula Sheet')}</a>
        </nav>
      </header>
      <div class="layout">
        <aside class="side"></aside>
        <main class="main" id="main"></main>
      </div>`;
    side = document.querySelector('.side');
    main = document.querySelector('#main');
    document.querySelector('.menu').addEventListener('click', () => document.body.classList.toggle('nav-open'));
    const themeButton = document.querySelector('.theme-btn');
    const updateThemeButton = () => {
      const dark = document.documentElement.dataset.theme === 'dark'
        || (!document.documentElement.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
      const label = dark ? L('Açık temaya geç', 'Switch to light mode') : L('Koyu temaya geç', 'Switch to dark mode');
      themeButton.innerHTML = `<span aria-hidden="true">${dark ? '☀' : '☾'}</span><span>${dark ? L('Açık', 'Light') : L('Koyu', 'Dark')}</span>`;
      themeButton.setAttribute('aria-label', label);
      themeButton.title = label;
      themeButton.setAttribute('aria-pressed', String(dark));
    };
    updateThemeButton();
    themeButton.addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme === 'dark'
        || (!document.documentElement.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
      const theme = dark ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('prob.theme.v1', theme); } catch (e) { /* keep the selection for this page */ }
      updateThemeButton();
    });
    document.querySelectorAll('.lang-btn').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.lang !== PT.lang) PT.setLang(b.dataset.lang);
      })
    );
  }

  function renderNav() {
    if (!side) return;
    const cur = location.hash;
    let h = `<a class="nav-home" href="#/">🏠 ${L('Ana sayfa', 'Home')}</a>`;
    Object.keys(PT.chapters).map(Number).forEach((ch) => {
      h += `<div class="nav-ch">${PT.chapterTitle(ch)}</div>`;
      PT.topics.filter((t) => t.ch === ch).forEach((t) => {
        const sc = topicScore(t);
        const badge = sc === null ? '' : `<span class="badge ${sc >= 80 ? 'hi' : sc >= 50 ? 'mid' : 'lo'}">${L(`%${sc}`, `${sc}%`)}</span>`;
        const active = cur.startsWith('#/t/' + t.id + '/') || cur === '#/t/' + t.id || (cur.startsWith('#/d/') && t.drills.includes(cur.split('/')[2]));
        h += `<a class="nav-t${active ? ' active' : ''}" href="#/t/${t.id}"><span class="tid">${PT.topicLabel(t)}</span><span class="tt">${esc(PT.topicTitle(t))}</span>${badge}</a>`;
      });
    });
    h += `<div class="nav-ch">${L('Diğer', 'Other')}</div>
      <a class="nav-t${cur.startsWith('#/quiz') ? ' active' : ''}" href="#/quiz"><span class="tid">🎯</span><span class="tt">${L('Karışık Quiz', 'Mixed Quiz')}</span></a>
      <a class="nav-t${cur.startsWith('#/cheat') ? ' active' : ''}" href="#/cheat"><span class="tid">📇</span><span class="tt">${L('Formül Kartı', 'Formula Sheet')}</span></a>
      <a class="nav-t${cur.startsWith('#/map') ? ' active' : ''}" href="#/map"><span class="tid">🗺️</span><span class="tt">${L('Problem Map (2. Vize)', 'Problem Map (Midterm 2)')}</span></a>
      <a class="nav-t${cur.startsWith('#/ready') ? ' active' : ''}" href="#/ready"><span class="tid">🎚️</span><span class="tt">${L('Hazırlık durumu', 'Exam readiness')}</span></a>`;
    side.innerHTML = h;
  }

  // ------------------------------------------------------------ pages
  function examBanner() {
    // syllabus: Midterm 1 = 11 Kasım 2026, Midterm 2 = 23 Aralık 2026 (syllabus'ta "Midterm 1 - Dec 23" diye yazılmış)
    const exams = [
      { d: new Date(2026, 10, 11), n: 'Midterm 1', t: L('11 Kasım 2026', 'Nov 11, 2026') },
      { d: new Date(2026, 11, 23), n: 'Midterm 2', t: L('23 Aralık 2026', 'Dec 23, 2026') },
    ];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const e = exams.find((x) => x.d >= today) || exams[exams.length - 1];
    const days = Math.ceil((e.d - today) / 86400000);
    const txt = days > 1
      ? L(`${e.n}'ye <b>${days} gün</b> kaldı`, `<b>${days} days</b> left until ${e.n}`)
      : days === 1
        ? L(`<b>${e.n} yarın</b>`, `<b>${e.n} is tomorrow</b>`)
        : days === 0
          ? L(`<b>${e.n} bugün</b> — başarılar!`, `<b>${e.n} is today</b> — good luck!`)
          : L('Vize tarihleri geçti', 'Midterm dates have passed');
    return `<p class="exambar">📅 ${txt} · ${e.n}: <b>${e.t}</b> <span class="muted">(syllabus)</span></p>`;
  }
  function home() {
    const drillCards = Object.keys(PT.chapters).map(Number).map((ch) => {
      const ids = PT.topics.filter((t) => t.ch === ch).flatMap((t) => t.drills).filter((id) => PT.drills[id]);
      return ids.length ? `<h3 class="subsec">${PT.chapterTitle(ch)}</h3><div class="cards">${ids.map((id) => drillCard(PT.drills[id])).join('')}</div>` : '';
    }).join('');
    const chapterCards = Object.keys(PT.chapters).map(Number).map((ch) => {
      const ts = PT.topics.filter((t) => t.ch === ch);
      const nq = ts.reduce((n, t) => n + (PT.content.concepts[t.id] || []).length, 0);
      const nd = ts.flatMap((t) => t.drills).filter((id) => PT.drills[id]).length;
      const [, name] = PT.chapterTitle(ch).split(' · ');
      return `<a class="dcard" href="#/t/${ts[0].id}">
        <div class="dtop"><span class="dtopic">${L(`Bölüm ${ch}`, `Chapter ${ch}`)}</span></div>
        <div class="dtitle">${esc(name || PT.chapterTitle(ch))}</div>
        <div class="ddesc">${L(
          `${ts.length} konu · ${nq} kavram sorusu${nd ? ` · ${nd} alıştırma` : ''}`,
          `${ts.length} topics · ${nq} concept questions${nd ? ` · ${nd} exercises` : ''}`
        )}</div>
        <div class="dgo">${L('Başla →', 'Start →')}</div></a>`;
    }).join('');
    const p = PT.progress.all();
    const rows = PT.topics
      .map((t) => {
        const c = p['concept:' + t.id];
        const ds = t.drills.map((d) => p['drill:' + d]).filter(Boolean);
        const dc = ds.reduce((s, e) => s + e.c, 0), dt = ds.reduce((s, e) => s + e.t, 0);
        const cell = (v, n) => (v === null ? '<td class="muted">—</td>' : `<td><span class="badge ${v >= 80 ? 'hi' : v >= 50 ? 'mid' : 'lo'}">${L(`%${v}`, `${v}%`)}</span> <small class="muted">${n}</small></td>`);
        return `<tr><td><a href="#/t/${t.id}">${PT.topicLabel(t)} ${esc(PT.topicTitle(t))}</a></td>${cell(pct(c), c ? c.t + L(' soru', ' questions') : '')}${cell(dt ? Math.round((100 * dc) / dt) : null, dt ? dt + L(' adım', ' steps') : '')}</tr>`;
      })
      .join('');
    main.innerHTML = `
      <section class="hero">
        <h1>${L('Olasılık Asistanı', 'Probability Assistant')}</h1>
        <p>${L(
          'END252E <b>Theory of Probability</b> · Week 1 – Week 10: <b>sayma</b>, <b>olasılık aksiyomları</b>, <b>koşullu olasılık ve Bayes</b> (1. Vize, Bölüm 1–3.7); <b>bağımsız olaylar</b>, <b>kesikli</b> ve <b>sürekli rastgele değişkenler</b> (2. Vize, 3.8 ve Bölüm 4–5).',
          'END252E <b>Theory of Probability</b> · Week 1 – Week 10: <b>counting</b>, <b>axioms of probability</b>, <b>conditional probability and Bayes</b> (Midterm 1, Ch. 1–3.7); <b>independent events</b>, <b>discrete</b> and <b>continuous random variables</b> (Midterm 2, 3.8 and Ch. 4–5).'
        )}</p>
        ${examBanner()}
        <div class="how">
          <div><b>${L('1 · Özet', '1 · Summary')}</b><br>${L('Her konunun kısa, Türkçe özeti (terimler İngilizce, sınavdaki gibi).', 'Concise summary of each topic with key formulas and exam traps.')}</div>
          <div><b>${L('🧭 Adım Adım', '🧭 Step by Step')}</b><br>${L('Kritik konularda tıklayarak ilerleyen, kendi sayılarınla denenen interaktif anlatım.', 'Interactive step-by-step walkthroughs on key topics where you can try your own numbers.')}</div>
          <div><b>${L('2 · Kavram Testi', '2 · Concept Check')}</b><br>${L('Notlardaki tanım, teorem ve örneklere dayalı çoktan seçmeli sorular.', 'Multiple-choice questions based on definitions, theorems, and examples from the lecture notes.')}</div>
          <div><b>${L('3 · Alıştırma', '3 · Practice')}</b><br>${L('Her seferinde <b>yeni sayılarla üretilen</b> problemler; adım adım çözülür, anında kontrol edilir.', 'Problems <b>generated with new numbers</b> every time; solved step by step with instant feedback.')}</div>
          <div><b>${L('4 · Karışık Quiz', '4 · Mixed Quiz')}</b><br>${L('Seçtiğin konulardan rastgele soru + üretilmiş problemlerle deneme sınavı.', 'Practice exam combining random concept questions and generated problems from selected topics.')}</div>
        </div>
        <div class="herobtns"><a class="btn primary" href="#/t/1.1">${L('Baştan başla →', 'Start from beginning →')}</a><a class="btn ghost" href="#/quiz">🎯 ${L('Karışık quiz', 'Mixed quiz')}</a><a class="btn ghost" href="#/cheat">📇 ${L('Formül kartı', 'Formula sheet')}</a><a class="btn ghost" href="#/map">🗺️ Problem Map</a><a class="btn ghost" href="#/ready">🎚️ ${L('Hazırlık durumu', 'Exam readiness')}</a></div>
        <p class="disclaimer">${L(
          'Bu, İTÜ END252E <i>Theory of Probability</i> (Doç. Dr. Hatice Tekiner Moğulkoç) Week 1–10 ders notlarına dayanan, <b>gayriresmî</b> bir çalışma aracıdır; hocalar veya İTÜ ile bağlantılı değildir. Notlar Ross, <i>A First Course in Probability</i> kitabını izler. Notlarda formüllerin çoğu görsel olduğundan, bu sitede standart yazımla yeniden yazılmıştır; notlarda olmayan eklemeler “(notlarda yok)” diye işaretlenmiştir. Bu sitedeki özet ve sorularda hata olabilir; bir yerde emin olamazsan ders notlarını esas al.',
          'This is an <b>unofficial</b> study tool based on the ITU END252E <i>Theory of Probability</i> (Assoc. Prof. Hatice Tekiner Moğulkoç) Week 1–10 lecture notes; it is not affiliated with the instructors or ITU. The notes follow Ross, <i>A First Course in Probability</i>. Since many formulas in the notes are images, they have been rewritten here in standard notation; additions not in the notes are marked “(not in the lecture notes)”. Summaries and questions on this site may contain errors; if in doubt, refer to the official lecture notes.'
        )}</p>
      </section>
      <h2 class="sec">📚 ${L('Bölümler', 'Chapters')}</h2>
      <div class="cards">${chapterCards}</div>
      <h2 class="sec">🧮 ${L('Problem üreticileri', 'Problem generators')}</h2>
      ${drillCards || `<p class="muted">${L('Yükleniyor…', 'Loading…')}</p>`}
      <h2 class="sec">📈 ${L('İlerleme', 'Progress')}</h2>
      <table class="prog"><tr><th>${L('Konu', 'Topic')}</th><th>${L('Kavram testi', 'Concept check')}</th><th>${L('Alıştırmalar', 'Practice')}</th></tr>${rows}</table>
      <p><button class="btn ghost sm" id="resetp">${L('İlerlemeyi sıfırla', 'Reset progress')}</button></p>`;
    document.getElementById('resetp').addEventListener('click', () => {
      if (confirm(L('Tüm ilerleme kaydı silinsin mi?', 'Delete all saved progress?'))) { PT.progress.reset(); home(); }
    });
  }

  function drillCard(d) {
    const t = PT.topicById(d.topic);
    return `<a class="dcard" href="#/d/${d.id}">
      <div class="dtop"><span class="dtopic">${t ? t.id : ''}</span>${(() => { const e = PT.progress.get('drill:' + d.id); return e ? `<span class="badge ${pct(e) >= 80 ? 'hi' : pct(e) >= 50 ? 'mid' : 'lo'}">${L(`%${pct(e)}`, `${pct(e)}%`)} · ${e.n}×</span>` : ''; })()}</div>
      <div class="dtitle">${esc(d.title)}</div>
      <div class="ddesc">${d.description || ''}</div>
      <div class="dgo">${L('Başla →', 'Start →')}</div></a>`;
  }

  function topicNavLinks(t) {
    const i = PT.topics.indexOf(t);
    const prev = PT.topics[i - 1], next = PT.topics[i + 1];
    return `<div class="pn">${prev ? `<a class="btn ghost" href="#/t/${prev.id}">← ${PT.topicLabel(prev)} ${esc(PT.topicTitle(prev))}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#/t/${next.id}">${next.id} ${esc(PT.topicTitle(next))} →</a>` : ''}</div>`;
  }

  function topicPage(id, tab, rest) {
    const t = PT.topicById(id);
    if (!t) return home();
    const concepts = PT.content.concepts[id] || [];
    const drills = t.drills.filter((d) => PT.drills[d]);
    const walk = PT.walks && PT.walks[id];
    tab = tab || 'ozet';
    if (tab === 'adim' && !walk) tab = 'ozet';
    const tabs = `
      <div class="tabs">
        <a class="tab ${tab === 'ozet' ? 'active' : ''}" href="#/t/${id}/ozet">📖 ${L('Özet', 'Summary')}</a>
        ${walk ? `<a class="tab ${tab === 'adim' ? 'active' : ''}" href="#/t/${id}/adim">🧭 ${L('Adım Adım', 'Step by Step')} <span class="cnt">${walk.steps.length}</span></a>` : ''}
        <a class="tab ${tab === 'kavram' ? 'active' : ''}" href="#/t/${id}/kavram">✅ ${L('Kavram Testi', 'Concept Check')} <span class="cnt">${concepts.length}</span></a>
        ${drills.length ? `<a class="tab ${tab === 'alistirma' ? 'active' : ''}" href="#/t/${id}/alistirma">🧮 ${L('Alıştırma', 'Practice')} <span class="cnt">${drills.length}</span></a>` : ''}
      </div>`;
    main.innerHTML = `
      <div class="crumb">${PT.chapterTitle(t.ch)} › ${PT.topicLabel(t)}</div>
      <h1 class="ttl">${PT.topicLabel(t)} · ${esc(PT.topicTitle(t))} <small>${L('ders notu', 'lecture notes')}: ${pageLabel(t.page)}</small></h1>
      ${tabs}
      <div class="tabbody"></div>`;
    const body = main.querySelector('.tabbody');
    if (tab === 'ozet') {
      const s = PT.content.summaries[id];
      body.innerHTML = `<article class="summary card">${s || `<p class="muted">${L('Bu konunun özeti henüz eklenmedi.', 'Summary for this topic has not been added yet.')}</p>`}</article>
        <div class="after">
          ${walk ? `<a class="btn primary" href="#/t/${id}/adim">🧭 ${L('Adım adım interaktif anlatım →', 'Interactive step-by-step walkthrough →')}</a>` : ''}
          ${concepts.length ? `<a class="btn ${walk ? 'ghost' : 'primary'}" href="#/t/${id}/kavram">${L(`Kavram testine geç (${concepts.length} soru) →`, `Go to concept check (${concepts.length} questions) →`)}</a>` : ''}
          ${drills.map((d) => `<a class="btn ${concepts.length ? 'ghost' : 'primary'}" href="#/d/${d}">🧮 ${esc(PT.drills[d].title)}</a>`).join('')}
        </div>
        ${topicNavLinks(t)}`;
      renderTexBlocks(body);
    } else if (tab === 'adim') {
      // #/t/<id>/adim/<adım 1..N>/<seed> — seed 0/yok = ders notu örneği; replaceState hashchange tetiklemez
      const host = document.createElement('div');
      body.appendChild(host);
      walk.mount(host, {
        step: Math.max(0, (parseInt((rest || [])[0], 10) || 1) - 1),
        seed: parseInt((rest || [])[1], 10) || 0,
        onState: (step, seed) => {
          const h = `#/t/${id}/adim/${step + 1}${seed ? '/' + seed : ''}`;
          if (location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { /* ignore */ } }
        },
      });
      body.insertAdjacentHTML('beforeend', topicNavLinks(t));
    } else if (tab === 'kavram') {
      if (!concepts.length) {
        body.innerHTML = `<p class="muted">${L('Bu konu için kavram sorusu yok.', 'No concept questions for this topic.')}</p>`;
        return;
      }
      const ex = PT.runner.mcqExercise(
        L(`Kavram Testi · ${PT.topicLabel(t)}`, `Concept Check · ${PT.topicLabel(t)}`),
        L(
          `${concepts.length} soru. Her sorunun ardından açıklama gösterilir. Puan, <b>ilk denemedeki</b> doğrulara göre hesaplanır.`,
          `${concepts.length} questions. An explanation is shown after each question. Score is based on <b>first-attempt</b> answers.`
        ),
        concepts
      );
      const host = document.createElement('div');
      body.appendChild(host);
      PT.runner.mount(host, ex, {
        onDone: (r) => { if (!r.revealed) PT.progress.add('concept:' + id, r.correct, r.total); },
        onNew: () => topicPage(id, 'kavram'),
        noFocus: true,
      });
      body.insertAdjacentHTML('beforeend', topicNavLinks(t));
    } else {
      body.innerHTML = `<div class="cards">${drills.map((d) => drillCard(PT.drills[d])).join('')}</div>${topicNavLinks(t)}`;
    }
  }

  function optionsForm(d, opts) {
    if (!d.options || !d.options.length) return '';
    return `<form class="dopts">${d.options
      .map((o) => {
        if (o.type === 'checkbox')
          return `<label class="dopt"><input type="checkbox" name="${o.key}" ${opts[o.key] ? 'checked' : ''}> ${o.label}</label>`;
        return `<label class="dopt">${o.label} <select name="${o.key}">${o.choices
          .map((c) => `<option value="${esc(c.value)}" ${String(opts[o.key]) === String(c.value) ? 'selected' : ''}>${esc(c.label)}</option>`)
          .join('')}</select></label>`;
      })
      .join('')}</form>`;
  }

  function drillPage(id, seedStr) {
    const d = PT.drills[id];
    if (!d) {
      main.innerHTML = `<p>${L('Alıştırma bulunamadı', 'Exercise not found')}: ${esc(id)}</p>`;
      return;
    }
    const seed = seedStr ? parseInt(seedStr, 10) : PT.newSeed();
    if (!seedStr) {
      history.replaceState(null, '', `#/d/${id}/${seed}`);
    }
    const t = PT.topicById(d.topic);
    const opts = PT.drillOpts.get(id);
    main.innerHTML = `
      <div class="crumb">${t ? `<a href="#/t/${t.id}">${PT.topicLabel(t)} ${esc(PT.topicTitle(t))}</a> › ${L('Alıştırma', 'Practice')}` : ''}</div>
      ${d.description ? `<p class="ddesc-top">${d.description}</p>` : ''}
      ${optionsForm(d, opts)}
      <div class="drillhost"></div>`;
    const form = main.querySelector('.dopts');
    if (form)
      form.addEventListener('change', () => {
        const o = {};
        d.options.forEach((op) => {
          const el = form.elements[op.key];
          o[op.key] = op.type === 'checkbox' ? el.checked : el.value;
        });
        PT.drillOpts.set(id, o);
        drillPage(id, String(seed));
      });
    const host = main.querySelector('.drillhost');
    let ex;
    try {
      ex = d.generate(PT.rng(seed), opts);
    } catch (e) {
      console.error(e);
      host.innerHTML = `<div class="card err">${L('Problem üretilemedi', 'Could not generate problem')} (${esc(e.message)}). <a href="#/d/${id}/${PT.newSeed()}">${L('Tekrar dene', 'Try again')}</a></div>`;
      return;
    }
    PT.runner.mount(host, ex, {
      meta: `<span class="seed" title="${L('Bu bağlantı aynı problemi tekrar açar', 'This link reopens the exact same problem')}">#${seed}</span>`,
      onDone: (r) => { if (!r.revealed) PT.progress.add('drill:' + id, r.correct, r.total); },
      onNew: () => { location.hash = `#/d/${id}/${PT.newSeed()}`; },
    });
  }

  // ------------------------------------------------------------ mixed quiz
  let quizSession = null;
  function quizPage() {
    const tIdx = (id) => PT.topics.findIndex((t) => t.id === id);
    const allDrills = Object.values(PT.drills).sort((a, b) => tIdx(a.topic) - tIdx(b.topic));
    main.innerHTML = `
      <h1 class="ttl">🎯 ${L('Karışık Quiz', 'Mixed Quiz')}</h1>
      <p class="muted">${L('Seçtiğin konulardan rastgele kavram soruları + (istersen) üretilmiş problemler. Deneme sınavı gibi kullan.', 'Random concept questions + (optional) generated problems from your selected topics. Use it like a practice exam.')}</p>
      <form class="card quizform">
        <div class="qcol">
          <div class="qh">${L('Konular', 'Topics')} <button type="button" class="btn ghost sm" data-sel="all">${L('Tümü', 'All')}</button>${Object.keys(PT.chapters).map((ch) => `<button type="button" class="btn ghost sm" data-sel="ch${ch}">${L(`Bölüm ${ch}`, `Ch. ${ch}`)}</button>`).join('')}<button type="button" class="btn ghost sm" data-sel="none">${L('Hiçbiri', 'None')}</button></div>
          ${PT.topics
            .map((t) => `<label class="qt"><input type="checkbox" name="topic" value="${t.id}" checked> ${PT.topicLabel(t)} ${esc(PT.topicTitle(t))} <small class="muted">(${(PT.content.concepts[t.id] || []).length})</small></label>`)
            .join('')}
        </div>
        <div class="qcol">
          <div class="qh">${L('Ayarlar', 'Settings')}</div>
          <label class="dopt">${L('Kavram sorusu sayısı', 'Number of concept questions')} <input type="number" name="n" value="12" min="0" max="80"></label>
          <div class="qh" style="margin-top:14px">${L('Eklenecek üretilmiş problemler', 'Generated problems to include')}</div>
          ${allDrills
            .map((d) => `<label class="qt"><input type="checkbox" name="drill" value="${d.id}" ${['counting-principle', 'combinations', 'equally-likely', 'multiplication-rule', 'bayes-basic', 'bayes-test'].includes(d.id) ? 'checked' : ''}> ${esc(d.title)} <small class="muted">(${d.topic})</small></label>`)
            .join('')}
          <button class="btn primary" type="submit" style="margin-top:16px">${L("Quiz'i başlat →", 'Start quiz →')}</button>
        </div>
      </form>`;
    const form = main.querySelector('form');
    form.querySelectorAll('[data-sel]').forEach((b) =>
      b.addEventListener('click', () => {
        const m = b.dataset.sel;
        form.querySelectorAll('input[name=topic]').forEach((c) => {
          const t = PT.topicById(c.value);
          c.checked = m === 'all' || m === 'ch' + t.ch;
        });
      })
    );
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const topics = [...form.querySelectorAll('input[name=topic]:checked')].map((c) => c.value);
      const drills = [...form.querySelectorAll('input[name=drill]:checked')].map((c) => c.value);
      const n = Math.max(0, parseInt(form.elements.n.value, 10) || 0);
      const rng = PT.rng(PT.newSeed());
      const pool = [];
      topics.forEach((id) => (PT.content.concepts[id] || []).forEach((q) => pool.push(Object.assign({ _t: id }, q))));
      const picked = rng.shuffle(pool).slice(0, n);
      const items = [];
      if (picked.length) items.push({ key: 'quiz:mcq', make: () => PT.runner.mcqExercise(L(`Kavram soruları (${picked.length})`, `Concept questions (${picked.length})`), L('Karışık konulardan.', 'From mixed topics.'), picked, rng) });
      rng.shuffle(drills).forEach((id) =>
        items.push({ key: 'drill:' + id, make: () => PT.drills[id].generate(PT.rng(PT.newSeed()), PT.drillOpts.get(id)) })
      );
      if (!items.length) return alert(L('En az bir konu/soru ya da problem seç.', 'Select at least one topic/question or problem.'));
      quizSession = { items, i: 0, scores: [] };
      runQuizItem();
    });
  }
  function runQuizItem() {
    const s = quizSession;
    if (!s) return quizPage();
    if (s.i >= s.items.length) {
      const c = s.scores.reduce((a, r) => a + r.correct, 0), t = s.scores.reduce((a, r) => a + r.total, 0);
      const p = t ? Math.round((100 * c) / t) : 0;
      main.innerHTML = `<h1 class="ttl">🎯 ${L('Quiz sonucu', 'Quiz results')}</h1>
        <div class="card endcard"><div class="score ${p >= 80 ? 'hi' : p >= 50 ? 'mid' : 'lo'}">${c}/${t} <small>${L(`%${p}`, `${p}%`)}</small></div>
        <table class="prog">${s.scores.map((r) => `<tr><td>${esc(r.title)}</td><td>${r.correct}/${r.total}</td></tr>`).join('')}</table>
        <div class="endbtns"><a class="btn primary" href="#/quiz">${L('Yeni quiz', 'New quiz')}</a><a class="btn ghost" href="#/">${L('Ana sayfa', 'Home')}</a></div></div>`;
      quizSession = null;
      return;
    }
    const item = s.items[s.i];
    let ex;
    try { ex = item.make(); } catch (e) { console.error(e); s.i++; return runQuizItem(); }
    main.innerHTML = `<div class="crumb">🎯 ${L('Karışık Quiz', 'Mixed Quiz')} › ${L(`Bölüm ${s.i + 1}/${s.items.length}`, `Part ${s.i + 1}/${s.items.length}`)}</div><div class="drillhost"></div>`;
    PT.runner.mount(main.querySelector('.drillhost'), ex, {
      noFocus: true,
      onDone: (r) => {
        s.scores[s.i] = { title: ex.title, correct: r.correct, total: r.total };
        if (item.key.startsWith('drill:') && !r.revealed) PT.progress.add(item.key, r.correct, r.total);
      },
      nextLabel: s.i + 1 < s.items.length ? L('Sonraki bölüm →', 'Next part →') : L('Sonucu gör →', 'See results →'),
      onNext: () => { s.i++; runQuizItem(); window.scrollTo(0, 0); },
    });
  }

  function renderCheatMath(el) {
    if (typeof renderMathInElement === 'function') {
      renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
        ],
        throwOnError: false,
      });
    }
  }

  // Özetlerde KaTeX yalnızca class="tex" bloklarında çalışır: bazı özetlerde ($ para birimi gibi) düz $ var,
  // tüm özeti taramak onları bozar. KaTeX defer ile yüklendiğinden ilk açılışta load olayını da bekler.
  function renderTexBlocks(root) {
    const run = () => root.querySelectorAll('.tex').forEach(renderCheatMath);
    run();
    if (typeof renderMathInElement !== 'function') window.addEventListener('load', run, { once: true });
  }

  function cheatPage() {
    main.innerHTML = `<h1 class="ttl">📇 ${L('Formül Kartı', 'Formula Sheet')}</h1><article class="summary card cheat-sheet">${PT.content.cheatsheet || `<p class="muted">${L('Henüz eklenmedi.', 'Not added yet.')}</p>`}</article>`;
    const tabs = main.querySelectorAll('.cheat-tab');
    const secs = main.querySelectorAll('.cheat-sec');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.getAttribute('data-target');
        secs.forEach((sec) => {
          if (target === 'all') sec.classList.remove('hidden');
          else {
            const cats = (sec.getAttribute('data-cat') || '').split(/\s+/);
            sec.classList.toggle('hidden', !cats.includes(target));
          }
        });
      });
    });
    renderCheatMath(main);
    if (typeof renderMathInElement !== 'function') {
      window.addEventListener('load', () => renderCheatMath(main), { once: true });
    }
  }

  // ------------------------------------------------------------ router
  function route() {
    const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
    document.body.classList.remove('nav-open');
    if (!parts.length) home();
    else if (parts[0] === 't') topicPage(parts[1], parts[2], parts.slice(3));
    else if (parts[0] === 'd') drillPage(parts[1], parts[2]);
    else if (parts[0] === 'quiz') { if (quizSession && parts[1] === 'run') runQuizItem(); else quizPage(); }
    else if (parts[0] === 'cheat') cheatPage();
    else if (PT.pages && PT.pages[parts[0]]) PT.pages[parts[0]].render(main, parts.slice(1));
    else home();
    renderNav();
    window.scrollTo(0, 0);
  }

  document.addEventListener('DOMContentLoaded', () => {
    shell();
    window.addEventListener('hashchange', route);
    route();
  });
})();
