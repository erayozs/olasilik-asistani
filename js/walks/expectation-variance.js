/* Adım adım interaktif anlatım — 4.2 + 4.3 Beklenen Değer ve Varyans (topic: '4.3')
   Kaynak: H6 s.40–72; H7 s.1–12 (Şekil 4.4 denge noktası, W/Y/Z yayılım karşılaştırması,
   E[X²] ≠ (E[X])², hilesiz zar Var=35/12, oto galerisi E[2X−1]=115/31 ve Var(−2X−3)=3360/961).

   PT.registerWalk({ topic: '4.3', title, steps, scenario(seed), mount(host, { step, seed, onState }) })
   seed 0 = ders notu örnekleri; seed > 0 = PT.rng(seed) ile yeni temiz sayılar.
   Saf kısım (stats, scenario, quiz) Node'da test edilir: tests/walk-expectation-variance.test.js.
   DOM yalnız mount() içinde kullanılır. */
(function () {
  const PT = window.PT;
  const F = PT.F;

  // ------------------------------------------------------------------ saf hesap motoru
  function stats(xs, ps) {
    const sumP = ps.reduce((s, p) => s + p, 0);
    if (Math.abs(sumP - 1) > 1e-9) throw new Error('PMF sum != 1: ' + sumP);
    const mu = xs.reduce((s, x, i) => s + x * ps[i], 0);
    const ex2 = xs.reduce((s, x, i) => s + x * x * ps[i], 0);
    const varDef = xs.reduce((s, x, i) => s + (x - mu) * (x - mu) * ps[i], 0);
    const varShort = ex2 - mu * mu;
    if (Math.abs(varDef - varShort) > 1e-9) throw new Error('Var def != shortcut');
    const vari = Math.max(0, varDef);
    const sd = Math.sqrt(vari);
    return { xs, ps, mu, ex2, vari, sd };
  }

  function statsFrac(xs, psStr) {
    const ps = psStr.map((p) => F(p));
    const sum = ps.reduce((a, b) => a.add(b), F(0));
    if (!sum.eq(F(1))) throw new Error('Frac PMF sum != 1');
    const mu = xs.reduce((s, x, i) => s.add(F(x).mul(ps[i])), F(0));
    const ex2 = xs.reduce((s, x, i) => s.add(F(x * x).mul(ps[i])), F(0));
    const varShort = ex2.sub(mu.mul(mu));
    const varDef = xs.reduce((s, x, i) => {
      const d = F(x).sub(mu);
      return s.add(d.mul(d).mul(ps[i]));
    }, F(0));
    if (!varShort.eq(varDef)) throw new Error('Frac Var mismatch');
    return { xs, ps, mu, ex2, vari: varShort, sd: Math.sqrt(varShort.toNumber()) };
  }

  function transform(st, a, b) {
    const muY = a * st.mu + b;
    const varY = a * a * st.vari;
    const sdY = Math.abs(a) * st.sd;
    return { a, b, muY, varY, sdY };
  }

  const dec = (x, p = 4) => {
    let s = Number(x).toFixed(p);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s === '-0' ? '0' : s;
  };
  const fStr = (fr) => (fr.isInt() ? fr.n.toString() : `${fr.n}/${fr.d}`);
  const fDec = (fr, p = 4) => {
    if (fr.isInt()) return fr.n.toString();
    for (let k = 1; k <= 4; k++) if (10n ** BigInt(k) % fr.d === 0n) return fr.dec(k);
    return `${fr.n}/${fr.d}`;
  };
  const linTxt = (a, b) => {
    const ax = a === 1 ? 'X' : a === -1 ? '−X' : `${a < 0 ? '−' + Math.abs(a) : a}X`;
    const bs = b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`;
    return ax + bs;
  };

  function mcq(r, q, opts, ans, ex, why, extra) {
    const idx = r ? r.shuffle(opts.map((_, i) => i)) : opts.map((_, i) => i);
    const w = {};
    idx.forEach((o, i) => { if (why && why[o]) w[i] = why[o]; });
    return Object.assign({ q, opts: idx.map((i) => opts[i]), ans: idx.indexOf(ans), ex, why: w }, extra || {});
  }

  // ------------------------------------------------------------------ Ders notu sabitleri (seed 0)
  // Şekil 4.4 (H6 s.51): ağırlık merkezi
  const FIG44 = { xs: [-1, 0, 1, 2], ps: ['1/10', '1/4', '3/10', '7/20'] };
  // Oto galerisi (H6 s.40, 71–72): p(x) = 6x²/(31x!), x = 1..4
  const DEALER = {
    xs: [1, 2, 3, 4],
    ps: ['6/31', '12/31', '9/31', '4/31'],
    aE: 2, bE: -1,
    aV: -2, bV: -3,
    label: 'Oto galerisi (H6 s.40, 71–72): p(x) = 6x² / (31·x!), x = 1, 2, 3, 4',
  };
  // Hilesiz zar (H6 s.44, 67–68)
  const FAIR_DIE = {
    xs: [1, 2, 3, 4, 5, 6],
    ps: ['1/6', '1/6', '1/6', '1/6', '1/6', '1/6'],
    a: -2, b: 5,
    label: 'Hilesiz zar (H6 s.44, 67–68): p(x) = 1/6, x = 1,…,6',
  };

  function genCleanDist(r, allowNeg) {
    const n = r.pick([4, 4, 5]);
    const start = allowNeg ? r.pick([-1, 0, 1]) : r.pick([0, 1]);
    const xs = Array.from({ length: n }, (_, i) => start + i);
    const denom = r.pick([5, 8, 10]);
    for (let t = 0; t < 200; t++) {
      const parts = Array(n).fill(1);
      for (let k = 0; k < denom - n; k++) parts[r.int(0, n - 1)]++;
      const ps = parts.map((m) => `${m}/${denom}`);
      const sf = statsFrac(xs, ps);
      if (sf.vari.gt(F('1/5')) && !sf.mu.isZero() && sf.vari.d <= 100n) return { xs, ps };
    }
    return { xs: [0, 1, 2, 3], ps: ['1/10', '3/10', '4/10', '2/10'] };
  }

  function buildFormulaQ(r, def) {
    if (def) {
      // H6 s.53–54 örneği üzerinden E[X²] ≠ (E[X])²
      return mcq(
        r,
        'H6 s.53 örneğinde X ∈ {−1, 0, 1} için p = (0.2, 0.5, 0.3) ve E[X] = 0.1. Buna göre E[X²] kaçtır?',
        ['0.5', '0.01', '0.1', '−0.1'],
        0,
        'E[X²] = (−1)²(0.2) + 0²(0.5) + 1²(0.3) = 0.5. (E[X])² = 0.01 ≠ E[X²]!',
        {
          1: '0.01 = (E[X])² değeridir! Önce kare alıp sonra ağırlıklı ortalama almalısın: E[X²] = Σ x²p(x).',
          2: '0.1 = E[X] değeridir, karelerini almayı unuttun.',
          3: 'Karelerin ağırlıklı ortalaması negatif olamaz (X² ≥ 0).',
        },
        { optw: 120 }
      );
    }
    const pNeg = r.pick([2, 3, 4]) / 10;
    const pPos = r.pick([1, 2, 3, 4].filter((v) => v / 10 !== pNeg && v / 10 + pNeg <= 0.8)) / 10;
    const pZero = Math.round((1 - pNeg - pPos) * 10) / 10;
    const ex = Math.round((pPos - pNeg) * 10) / 10;
    const ex2 = Math.round((pNeg + pPos) * 10) / 10;
    const exSq = Math.round(ex * ex * 100) / 100;
    return mcq(
      r,
      `X ∈ {−1, 0, 1} için p(−1) = ${dec(pNeg)}, p(0) = ${dec(pZero)}, p(1) = ${dec(pPos)} veriliyor (E[X] = ${dec(ex)}). E[X²] kaçtır?`,
      [dec(ex2), dec(exSq), dec(Math.abs(ex)), '−' + dec(Math.abs(ex))],
      0,
      `E[X²] = (−1)²(${dec(pNeg)}) + 0²(${dec(pZero)}) + 1²(${dec(pPos)}) = ${dec(ex2)} ≠ (E[X])² = ${dec(exSq)}.`,
      {
        1: `Bu (E[X])² = (${dec(ex)})² = ${dec(exSq)}. E[X²] için kareyi beklentinin içine al: Σ x²p(x).`,
        2: `Bu |E[X]|; her x'in karesini p(x) ile çarpmalısın.`,
        3: `Karelerin ağırlıklı ortalaması negatif olamaz (X² ≥ 0).`,
      },
      { optw: 120 }
    );
  }

  function buildTrapQuiz(r, def) {
    const a1 = def ? -2 : r.pick([-4, -3, -2, -5]);
    const b1 = def ? -3 : r.pick([-7, -5, -3, 4, 6, 9]);
    const v1 = def ? 4 : r.pick([3, 4, 5, 6]);
    const ans1 = a1 * a1 * v1;

    const a2 = def ? -3 : r.pick([-4, -3, -2, -5]);
    const sd2 = def ? 2 : r.pick([2, 3, 4, 5]);
    const ans2 = Math.abs(a2) * sd2;
    const b2Pool = [5, 7, 10, -6, -9].filter((b) => ans2 + Math.abs(b) !== a2 * a2 * sd2);
    const b2 = def ? 10 : r.pick(b2Pool);

    const mu3 = def ? 3 : r.pick([2, 3, 4, 5]);
    const ex2_3 = def ? 13 : mu3 * mu3 + r.pick([4, 9, 16]);
    const var3 = ex2_3 - mu3 * mu3;

    const mu4 = def ? 5 : r.pick([4, 5, 6]);
    const badEx2 = mu4 * mu4 - r.pick([1, 2, 3]);

    const q1 = mcq(
      r,
      `Var(X) = ${v1} ise <b>Var(${linTxt(a1, b1)})</b> kaçtır?`,
      [String(ans1), String(a1 * v1), String(ans1 + Math.abs(b1)), String(-ans1)],
      0,
      `Var(aX + b) = a²·Var(X) = (${a1})²·${v1} = ${a1 * a1}·${v1} = ${ans1}. Sabit ${b1} kaybolur, (${a1})² pozitiftir.`,
      {
        1: `a'nın karesini almayı unuttun (ve varyans asla negatif olamaz!): (${a1})² = +${a1 * a1}.`,
        2: `Sabit b = ${b1} dağılımı sadece kaydırır; varyansa eklenmez!`,
        3: `Varyans asla negatif olamaz: (−|a|)² = +a².`,
      },
      { optw: 130 }
    );

    const q2 = mcq(
      r,
      `SD(X) = ${sd2} ise <b>SD(${linTxt(a2, b2)})</b> kaçtır?`,
      [String(ans2), String(a2 * a2 * sd2), String(a2 * sd2), String(ans2 + Math.abs(b2))],
      0,
      `SD(aX + b) = |a|·SD(X) = |${a2}|·${sd2} = ${ans2}. Varyans a² ile, standart sapma |a| ile ölçeklenir.`,
      {
        1: `a² = ${a2 * a2} çarpanı <b>varyans</b> içindir; standart sapmada karekök alındığı için |a| = ${Math.abs(a2)} kullanılır.`,
        2: `Standart sapma negatif olamaz: mutlak değer |${a2}| = ${Math.abs(a2)} alınır.`,
        3: `Sabit b = ${b2} standart sapmayı değiştirmez.`,
      },
      { optw: 130 }
    );

    const q3 = mcq(
      r,
      `E[X] = ${mu3} ve E[X²] = ${ex2_3} veriliyor. <b>Var(X)</b> kaçtır?`,
      [String(var3), String(ex2_3 - mu3), String(ex2_3 + mu3 * mu3), String(Math.sqrt(var3))],
      0,
      `Var(X) = E[X²] − (E[X])² = ${ex2_3} − ${mu3}² = ${ex2_3} − ${mu3 * mu3} = ${var3}.`,
      {
        1: `E[X]'in <b>karesini</b> çıkarmayı unuttun (${ex2_3} − ${mu3} değil, ${ex2_3} − ${mu3}²).`,
        2: `Toplama değil çıkarma: E[X²] − (E[X])².`,
        3: `Bu SD(X) = √Var(X); soru varyansı soruyor.`,
      },
      { optw: 130 }
    );

    const q4 = mcq(
      r,
      `Bir öğrencinin hesabında E[X] = ${mu4} ve E[X²] = ${badEx2} çıktı. Ne diyebilirsin?`,
      [
        `Hesap kesin hatalıdır: E[X²] − (E[X])² = ${badEx2 - mu4 * mu4} &lt; 0 olamaz`,
        `Normaldir: X negatif değerler alıyorsa E[X²] &lt; (E[X])² olabilir`,
        `Var(X) = |${badEx2 - mu4 * mu4}| = ${mu4 * mu4 - badEx2} alınır`,
        `PMF verilmeden karar verilemez`,
      ],
      0,
      `Her rastgele değişken için Var(X) = E[(X−μ)²] ≥ 0 olduğundan E[X²] ≥ (E[X])² zorunludur (${badEx2} &lt; ${mu4 * mu4} imkânsız).`,
      {
        1: `X negatif olsa bile (X−μ)² ≥ 0 olduğundan Var(X) ≥ 0, yani E[X²] ≥ (E[X])² her zaman sağlanır.`,
        2: `Mutlak değer alınmaz; negatif varyans kesin işlem hatasının göstergesidir.`,
        3: `PMF'yi bilmeden de E[X²] ≥ (E[X])² eşitsizliği bozulduğu için hata olduğu kesindir.`,
      }
    );

    const q5 = mcq(
      r,
      'Doğrusal olmayan bir g fonksiyonu (ör. g(x) = x² veya 1/x) için hangisi doğrudur?',
      [
        'Genelde E[g(X)] ≠ g(E[X]); doğru yol Proposition 4.1 ile Σ g(x)p(x) hesaplamaktır',
        'Her fonksiyon için E[g(X)] = g(E[X]) geçerlidir',
        'E[aX + b] de aE[X] + b\'ye eşit değildir',
        'E[X − μ] her zaman Var(X)\'e eşittir',
      ],
      0,
      'E[aX + b] = aE[X] + b yalnız doğrusal dönüşümde geçerlidir. Doğrusal olmayan g için Σ g(x)p(x) (Prop. 4.1) kullanılır; E[X − μ] ise daima 0\'dır.',
      {
        1: 'Hayır! Örn. H6 s.54\'te E[X²] = 0.5 iken (E[X])² = 0.01 çıktı.',
        2: 'Doğrusal fonksiyonlarda Corollary 4.1 ile E[aX+b] = aE[X]+b her zaman doğrudur.',
        3: 'E[X − μ] = E[X] − μ = 0\'dır; varyans kareli sapmanın beklentisidir: E[(X−μ)²].',
      }
    );

    return [q1, q2, q3, q4, q5];
  }

  function scenario(seed) {
    seed = seed ? seed >>> 0 : 0;
    const def = !seed;
    const r = PT.rng(def ? 1 : seed);
    const rs = def ? PT.rng(1) : r;

    // Adım 5 (kısayol tablosu): seed 0 = Şekil 4.4 (H6 s.51)
    const shortRaw = def ? FIG44 : genCleanDist(r, true);
    const shortSt = statsFrac(shortRaw.xs, shortRaw.ps);

    // Adım 7 (not örneği oynatıcı): seed 0 = Oto galerisi (H6 s.40, 71–72)
    let noteEx;
    if (def) {
      const st = statsFrac(DEALER.xs, DEALER.ps);
      noteEx = {
        xs: DEALER.xs,
        ps: DEALER.ps,
        st,
        aE: DEALER.aE,
        bE: DEALER.bE,
        aV: DEALER.aV,
        bV: DEALER.bV,
        eLin: F(DEALER.aE).mul(st.mu).add(DEALER.bE),
        vLin: F(DEALER.aV * DEALER.aV).mul(st.vari),
        label: DEALER.label,
        isDealer: true,
      };
    } else {
      const raw = genCleanDist(r, false);
      const st = statsFrac(raw.xs, raw.ps);
      const aE = r.pick([2, 3, -2]);
      const bE = r.pick([-3, -1, 2, 4]);
      const aV = r.pick([-3, -2, 2, 3]);
      const bV = r.pick([-4, -2, 3, 5]);
      noteEx = {
        xs: raw.xs,
        ps: raw.ps,
        st,
        aE,
        bE,
        aV,
        bV,
        eLin: F(aE).mul(st.mu).add(bE),
        vLin: F(aV * aV).mul(st.vari),
        label: `Rastgele üretim #${seed}: X ∈ {${raw.xs.join(', ')}}`,
        isDealer: false,
      };
    }

    // Adım 8 (sıra sende): seed 0 = Hilesiz zar (H6 s.67–68) + Y = −2X + 5
    let practice;
    if (def) {
      const st = statsFrac(FAIR_DIE.xs, FAIR_DIE.ps);
      practice = {
        xs: FAIR_DIE.xs,
        ps: FAIR_DIE.ps,
        st,
        a: FAIR_DIE.a,
        b: FAIR_DIE.b,
        eLin: F(FAIR_DIE.a).mul(st.mu).add(FAIR_DIE.b),
        vLin: F(FAIR_DIE.a * FAIR_DIE.a).mul(st.vari),
        label: FAIR_DIE.label,
      };
    } else {
      const raw = genCleanDist(r, true);
      const st = statsFrac(raw.xs, raw.ps);
      const a = r.pick([-3, -2, 2, 3]);
      const b = r.pick([-4, -2, 1, 3, 5]);
      practice = {
        xs: raw.xs,
        ps: raw.ps,
        st,
        a,
        b,
        eLin: F(a).mul(st.mu).add(b),
        vLin: F(a * a).mul(st.vari),
        label: `Kesikli dağılım (seed #${seed})`,
      };
    }

    return {
      seed,
      def,
      shortSt,
      noteEx,
      practice,
      formulaQ: buildFormulaQ(rs, def),
      quiz: buildTrapQuiz(rs, def),
    };
  }

  // ================================================================== DOM
  const STEPS = [
    { t: 'Denge noktası' },
    { t: 'Neden varyans?' },
    { t: 'Formül parçaları', sc: true },
    { t: 'Kare alanlar' },
    { t: 'Kısayol E[X²]−μ²', sc: true },
    { t: 'aX + b laboratuvarı' },
    { t: 'Not örneği', sc: true },
    { t: 'Sıra sende', sc: true },
    { t: 'Özet ve tuzaklar', sc: true },
  ];

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('ev-walk-style')) return;
    const st = document.createElement('style');
    st.id = 'ev-walk-style';
    st.textContent = `
      .ev-sliders { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px 12px; margin-top: 10px; }
      .ev-sl { background: var(--bg); border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; font-size: 13px; }
      .ev-sl .ev-sltop { display: flex; justify-content: space-between; font-family: var(--mono); font-weight: 600; }
      .ev-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(115px, 1fr)); gap: 8px; margin: 10px 0; }
      .ev-kpi { background: var(--bg); border: 1px solid var(--line); border-radius: 9px; padding: 8px 10px; text-align: center; }
      .ev-kpi .ev-klab { font-size: 11.5px; color: var(--muted); font-weight: 600; }
      .ev-kpi .ev-kval { font: 700 18px var(--mono); margin-top: 2px; }
      .ev-drag { cursor: ns-resize; touch-action: none; }
      .ev-drag:hover { opacity: 0.85; }
      .ev-stepper { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; }
      .ev-steppill { font: 600 12px var(--mono); padding: 3px 9px; border-radius: 999px; border: 1px solid var(--line); background: var(--bg); color: var(--muted); cursor: pointer; }
      .ev-steppill.done { background: var(--good-soft); border-color: var(--good); color: var(--good); }
      .ev-steppill.now { background: var(--acc); border-color: var(--acc); color: #fff; }
      .ev-fbox { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 14px; align-items: baseline; font-size: 19px; padding: 10px 4px; }
      .ev-cmp { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin: 10px 0; }
      .ev-ccard { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; }
      .ev-ccard.on { border-color: var(--acc); box-shadow: 0 0 0 2px var(--acc-soft); }
      .ev-mono { font-family: var(--mono); }
    `;
    document.head.appendChild(st);
  }

  const $ = (el, s) => el.querySelector(s);
  const kick = (s) => `<div class="w-kicker">${s}</div>`;
  const qslots = (n) => Array.from({ length: n }, (_, i) => `<div id="wq${i + 1}"></div>`).join('');
  const near = (x, a, tol) => Math.abs(x - a) <= tol;

  function parseUserNum(v) {
    const p = PT.Frac.parse(v);
    return p ? p.toNumber() : NaN;
  }

  function mountQ(slot, sp, onOk) {
    slot.className = 'w-q';
    slot.innerHTML = `<label>${sp.label}</label><div class="w-row"><input class="w-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="ör. 35/12" aria-label="cevap">${sp.unit ? `<span class="w-note">${sp.unit}</span>` : ''}<button class="btn primary sm">Kontrol</button><button class="btn ghost sm">Göster</button></div><div class="w-fb"></div>`;
    const inp = slot.querySelector('input');
    const bs = slot.querySelectorAll('button');
    const fb = slot.querySelector('.w-fb');
    let done = false;
    const ok = (html) => {
      fb.className = 'w-fb ok';
      fb.innerHTML = html;
      slot.classList.add('solved');
      if (!done) {
        done = true;
        if (onOk) onOk();
      }
    };
    const check = () => {
      const x = parseUserNum(inp.value);
      if (Number.isNaN(x)) {
        fb.className = 'w-fb bad';
        fb.innerHTML = 'Geçerli bir sayı ya da kesir yaz (ör. <code>73/31</code> veya <code>2.3548</code>).';
        return;
      }
      if (near(x, sp.ans, sp.tol != null ? sp.tol : 0.002)) {
        ok('✓ ' + (sp.ok || 'Doğru!'));
        return;
      }
      const tr = (sp.traps || []).find((t) => t[0](x));
      fb.className = 'w-fb bad';
      fb.innerHTML = '✗ ' + (tr ? tr[1] : sp.hint || 'Henüz değil, tekrar dene.');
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
      const i = +b.dataset.i;
      const right = i === sp.ans;
      slot.querySelectorAll('.w-opt').forEach((x) => x.classList.remove('right', 'wrong'));
      b.classList.add(right ? 'right' : 'wrong');
      fb.className = 'w-fb ' + (right ? 'ok' : 'bad');
      fb.innerHTML = right ? '✓ ' + sp.ex : '✗ ' + ((sp.why && sp.why[i]) || 'Bu değil, tekrar dene.');
      if (first) { first = false; if (onFirst) onFirst(right); }
    }));
  }

  function chain(el, specs, done) {
    let solved = 0;
    specs.forEach((sp, i) => mountQ($(el, '#wq' + (i + 1)), sp, () => {
      if (sp.after) sp.after();
      if (++solved === specs.length && done) done();
    }));
  }

  /* ---------------- 1 · Sezgi: E[X] = Denge noktası (tahterevalli) */
  function s1(el) {
    const xs = [-1, 0, 1, 2];
    let w = [10, 25, 30, 35]; // H6 s.51 Şekil 4.4 başlangıcı
    el.innerHTML = `${kick('Adım 1 · Sezgi (4.2)')}<h2>E[X] = Dağılımın denge noktası (tahterevalli)</h2>
    <p>Kesikli bir rastgele değişkenin beklenen değeri <b>E[X] = Σ x·p(x)</b>, fizikteki <b>ağırlık merkezi</b> (center of gravity, H6 s.51 Şekil 4.4) ile birebir aynıdır: ağırlıksız bir çubuğun <b>x<sub>i</sub></b> noktalarına <b>p(x<sub>i</sub>)</b> kütleleri koysan, çubuk tam <b>E[X]</b> üzerinde dengede durur.</p>
    <p class="w-note">Çubukların tepesinden <b>yukarı/aşağı sürükle</b> ya da aşağıdaki kaydırıcılarla oyna (olasılıklar otomatik olarak toplamı 1 olacak biçimde normalize edilir):</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:8px">
        <button class="btn ghost sm" data-p="fig44">📘 Şekil 4.4 (H6 s.51)</button>
        <button class="btn ghost sm" data-p="sym">Simetrik</button>
        <button class="btn ghost sm" data-p="right">Sağa yığılı</button>
        <button class="btn ghost sm" data-p="ends">Uçlara yığılı</button>
      </div>
      <svg class="w-chart" id="svg1" viewBox="0 0 640 285" role="img" aria-label="PMF çubukları ve denge noktası tahterevallisi"></svg>
      <div class="ev-sliders" id="sl1">
        ${xs.map((x, i) => `<div class="ev-sl"><div class="ev-sltop"><span>x = ${x}</span><span id="pv${i}"></span></div><input type="range" id="sr${i}" min="0" max="100" step="1" value="${w[i]}" aria-label="x=${x} ağırlığı"></div>`).join('')}
      </div>
      <div class="ev-kpis">
        <div class="ev-kpi"><div class="ev-klab">Denge noktası E[X] = μ</div><div class="ev-kval w-conf" id="kmu"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Sol tork Σ<sub>x&lt;μ</sub> (μ−x)p(x)</div><div class="ev-kval w-var" id="kl"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Sağ tork Σ<sub>x&gt;μ</sub> (x−μ)p(x)</div><div class="ev-kval w-var" id="kr"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Varyans Var(X)</div><div class="ev-kval w-acc" id="kvr"></div></div>
      </div>
      <p class="w-note" id="note1" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>İki kritik gözlem:</b> (1) Sol tork daima sağ torka eşittir — yani <b>E[X − μ] = 0</b>! (2) <b>E[X]</b> olası değerlerden biri olmak zorunda değildir (Şekil 4.4'te μ = 0.90, oysa X ∈ {−1, 0, 1, 2}).</div>`;

    const W = 640, L = 70, R = 570, barTop = 26, barBot = 176, barH = barBot - barTop;
    const beamY = 214;
    const X = (v) => L + ((v - (-1)) / 3) * (R - L);
    const svg = $(el, '#svg1');
    let dragging = -1;

    function psOf() {
      const s = w.reduce((a, b) => a + b, 0);
      return s > 0 ? w.map((v) => v / s) : xs.map(() => 0.25);
    }

    function draw() {
      const ps = psOf();
      const st = stats(xs, ps);
      const maxP = Math.max(0.55, ...ps) * 1.15;
      const Yp = (p) => barBot - (p / maxP) * barH;
      let g = '';
      // Kılavuz çizgiler
      [0, 0.25, 0.5, 0.75].filter((v) => v <= maxP).forEach((v) => {
        g += `<line x1="${L - 26}" x2="${R + 26}" y1="${Yp(v)}" y2="${Yp(v)}" stroke="var(--line)"/>`;
        g += `<text x="${L - 32}" y="${Yp(v) + 4}" text-anchor="end">${v.toFixed(2)}</text>`;
      });
      // Eksen
      g += `<line x1="${L - 26}" x2="${R + 26}" y1="${barBot}" y2="${barBot}" stroke="var(--ink)" stroke-width="1.3"/>`;
      // μ dikey çizgisi
      const mx = X(st.mu);
      g += `<line x1="${mx}" x2="${mx}" y1="${barTop - 6}" y2="${beamY}" stroke="var(--c-conf)" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<text x="${mx}" y="${barTop - 10}" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">μ = ${dec(st.mu, 3)}</text>`;

      // Sürüklenebilir PMF çubukları
      xs.forEach((x, i) => {
        const cx = X(x);
        const top = Yp(ps[i]);
        const h = Math.max(2, barBot - top);
        g += `<rect class="ev-drag" data-i="${i}" x="${cx - 28}" y="${top}" width="56" height="${h}" rx="5" fill="var(--acc)" opacity="0.55" stroke="var(--acc)" stroke-width="1.6"/>`;
        g += `<rect class="ev-drag" data-i="${i}" x="${cx - 18}" y="${top - 5}" width="36" height="10" rx="4" fill="var(--acc)"/>`;
        g += `<text x="${cx}" y="${top - 10}" text-anchor="middle" style="fill:var(--ink);font-weight:700">${dec(ps[i], 3)}</text>`;
        g += `<text x="${cx}" y="${barBot + 16}" text-anchor="middle" style="fill:var(--ink);font-weight:600">x = ${x}</text>`;
      });

      // Tahterevalli (çubuk + kütle daireleri + dayanak üçgeni)
      g += `<line x1="${L - 18}" x2="${R + 18}" y1="${beamY}" y2="${beamY}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`;
      xs.forEach((x, i) => {
        const cx = X(x);
        const rad = 4 + Math.sqrt(ps[i]) * 16;
        g += `<circle cx="${cx}" cy="${beamY - rad - 1}" r="${rad.toFixed(1)}" fill="var(--c-var)" opacity="0.88"/>`;
      });
      // Dayanak üçgeni (fulcrum)
      g += `<polygon points="${mx},${beamY + 2} ${mx - 14},${beamY + 28} ${mx + 14},${beamY + 28}" fill="var(--c-conf)"/>`;
      g += `<line x1="${L - 30}" x2="${R + 30}" y1="${beamY + 29}" y2="${beamY + 29}" stroke="var(--muted)" stroke-width="1.5"/>`;
      g += `<text x="${mx}" y="${beamY + 46}" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">▲ Denge noktası E[X] = ${dec(st.mu, 3)}</text>`;
      svg.innerHTML = g;

      // Sol/sağ tork
      let lt = 0, rt = 0;
      xs.forEach((x, i) => {
        if (x < st.mu) lt += (st.mu - x) * ps[i];
        else if (x > st.mu) rt += (x - st.mu) * ps[i];
      });
      $(el, '#kmu').textContent = dec(st.mu, 3);
      $(el, '#kl').textContent = dec(lt, 3);
      $(el, '#kr').textContent = dec(rt, 3);
      $(el, '#kvr').textContent = dec(st.vari, 3);
      xs.forEach((_, i) => {
        $(el, '#pv' + i).textContent = dec(ps[i], 3);
        $(el, '#sr' + i).value = w[i];
      });
      $(el, '#note1').innerHTML = `E[X] = ${xs.map((x, i) => `(${x})(${dec(ps[i], 2)})`).join(' + ')} = <b>${dec(st.mu, 3)}</b>`;
    }

    function updateFromPointer(ev) {
      if (dragging < 0) return;
      const rect = svg.getBoundingClientRect();
      const py = ((ev.clientY - rect.top) / rect.height) * 285;
      const fracH = Math.max(0, Math.min(1, (barBot - py) / barH));
      w[dragging] = Math.round(fracH * 100);
      if (w.every((v) => v === 0)) w[dragging] = 1;
      draw();
    }
    svg.addEventListener('pointerdown', (ev) => {
      const t = ev.target.closest('.ev-drag');
      if (!t) return;
      dragging = +t.dataset.i;
      svg.setPointerCapture(ev.pointerId);
      updateFromPointer(ev);
    });
    svg.addEventListener('pointermove', updateFromPointer);
    svg.addEventListener('pointerup', () => { dragging = -1; });
    svg.addEventListener('pointercancel', () => { dragging = -1; });

    xs.forEach((_, i) => {
      $(el, '#sr' + i).oninput = (ev) => {
        w[i] = +ev.target.value;
        if (w.every((v) => v === 0)) w[i] = 1;
        draw();
      };
    });
    const presets = { fig44: [10, 25, 30, 35], sym: [20, 30, 30, 20], right: [5, 10, 25, 60], ends: [45, 5, 5, 45] };
    el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { w = presets[b.dataset.p].slice(); draw(); }));
    draw();
  }

  /* ---------------- 2 · Neden varyans? (Ross W, Y, Z) */
  function s2(el) {
    let pick = 'Y';
    const items = {
      W: { name: 'W = 0 (kesin)', xs: [0], ps: [1], vari: 0, sd: 0, desc: 'Sabit rastgele değişken: hiç sapma yok, Var(W) = 0.' },
      Y: { name: 'Y = ±1 (1/2, 1/2)', xs: [-1, 1], ps: [0.5, 0.5], vari: 1, sd: 1, desc: 'Ortalamadan her zaman 1 birim uzakta: Var(Y) = 1²(1/2) + (−1)²(1/2) = 1.' },
      Z: { name: 'Z = ±100 (1/2, 1/2)', xs: [-100, 100], ps: [0.5, 0.5], vari: 10000, sd: 100, desc: 'Ortalamadan 100 birim uzakta: Var(Z) = 100² = 10 000, SD(Z) = 100!' },
    };
    el.innerHTML = `${kick('Adım 2 · Neden varyans? (4.3 · H6 s.62–64)')}<h2>Aynı ortalama (μ = 0), bambaşka yayılım</h2>
    <p>Ders notlarındaki üç rastgele değişkenin (W, Y, Z — H6 s.63) hepsinin beklenen değeri <b>E = 0</b>. Sadece ortalamaya bakarsan üçünü de aynı sanırsın. Birine tıkla ve farkı gör:</p>
    <div class="ev-cmp">
      ${Object.keys(items).map((k) => `<div class="ev-ccard" data-k="${k}" style="cursor:pointer"><div class="w-conf">${items[k].name}</div><div class="ev-mono" style="margin-top:4px">E[${k}] = <b>0</b> · Var(${k}) = <b class="w-acc">${items[k].vari}</b></div><div class="w-note">SD(${k}) = ${items[k].sd}</div></div>`).join('')}
    </div>
    <div class="w-box">
      <svg class="w-chart" id="svg2" viewBox="0 0 640 140" role="img" aria-label="W, Y ve Z yayılım karşılaştırması"></svg>
      <p id="d2" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>Neden (X − μ)²?</b> (1) <b>E[X − μ]</b> her zaman <b>0</b> çıkar (artı ve eksiler birbirini götürür). (2) <b>E[|X − μ|]</b> mutlak değer yüzünden türev/cebirde zordur (H6 s.64). (3) Karesi hem negatifleri pozitif yapar hem de <b>E[X²] − μ²</b> gibi çok temiz cebirsel kurallar verir!</div>`;

    function draw() {
      el.querySelectorAll('.ev-ccard').forEach((c) => c.classList.toggle('on', c.dataset.k === pick));
      const it = items[pick];
      const L = 40, R = 600, mid = (L + R) / 2, Y0 = 86;
      const scale = pick === 'Z' ? 110 : 3;
      const X = (v) => mid + (v / scale) * (mid - L);
      let g = `<line x1="${L}" x2="${R}" y1="${Y0}" y2="${Y0}" stroke="var(--muted)" stroke-width="1.5"/>`;
      g += `<line x1="${mid}" x2="${mid}" y1="16" y2="${Y0 + 18}" stroke="var(--c-conf)" stroke-dasharray="4 3" stroke-width="2"/>`;
      g += `<text x="${mid}" y="12" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">μ = 0</text>`;
      const ticks = pick === 'Z' ? [-100, -50, 0, 50, 100] : [-2, -1, 0, 1, 2];
      ticks.forEach((t) => {
        g += `<line x1="${X(t)}" x2="${X(t)}" y1="${Y0 - 4}" y2="${Y0 + 4}" stroke="var(--muted)"/>`;
        g += `<text x="${X(t)}" y="${Y0 + 22}" text-anchor="middle">${t}</text>`;
      });
      it.xs.forEach((x, i) => {
        const cx = X(x);
        const h = it.ps[i] * 56;
        g += `<rect x="${cx - 16}" y="${Y0 - h}" width="32" height="${h}" rx="4" fill="var(--c-acc)" opacity="0.75"/>`;
        g += `<text x="${cx}" y="${Y0 - h - 6}" text-anchor="middle" style="fill:var(--ink);font-weight:700">p=${it.ps[i]}</text>`;
      });
      if (it.xs.length === 2) {
        g += `<line x1="${X(it.xs[0])}" x2="${X(it.xs[1])}" y1="${Y0 + 38}" y2="${Y0 + 38}" stroke="var(--c-acc)" stroke-width="2.5"/>`;
        g += `<text x="${mid}" y="${Y0 + 51}" text-anchor="middle" style="fill:var(--c-acc);font-weight:700">ortalamadan uzaklık = ±${it.sd}  →  kare uzaklık = ${it.vari}</text>`;
      }
      $(el, '#svg2').innerHTML = g;
      $(el, '#d2').innerHTML = `<b>${it.name}:</b> ${it.desc}`;
    }
    el.querySelectorAll('.ev-ccard').forEach((c) => (c.onclick = () => { pick = c.dataset.k; draw(); }));
    draw();
  }

  /* ---------------- 3 · Formül parçaları (tıklanabilir) */
  function s3(el, sc) {
    el.innerHTML = `${kick('Adım 3 · Formüller (4.2 & 4.3)')}<h2>Dört temel formül — bir parçaya tıkla</h2>
    <p>Her parçanın rolünü görmek için renkli parçalara veya alttaki kartlara tıkla:</p>
    <div class="w-box">
      <div class="ev-fbox">
        <span><span class="w-part w-conf" data-p="mu">E[X] = Σ x·p(x)</span></span>
        <span>·</span>
        <span><span class="w-part w-var" data-p="gx">E[g(X)] = Σ g(x)·p(x)</span></span>
      </div>
      <div class="ev-fbox" style="border-top:1px dashed var(--line)">
        <span><span class="w-part w-acc" data-p="var">Var(X) = E[(X−μ)²] = E[X²] − μ²</span></span>
        <span>·</span>
        <span><span class="w-part w-ok" data-p="lin">Var(aX+b) = a²·Var(X)</span></span>
      </div>
      <div class="w-cards" style="margin-top:10px">
        <div class="w-card" data-p="mu" style="--c:var(--c-conf)"><div class="w-conf">E[X] = μ (1. moment)</div><p class="w-note">Ağırlıklı ortalama / denge noktası. Doğrusaldır: E[aX+b] = aE[X]+b (Cor. 4.1).</p></div>
        <div class="w-card" data-p="gx" style="--c:var(--c-var)"><div class="w-var">E[g(X)] (Prop. 4.1)</div><p class="w-note">Y = g(X)'in PMF'sini kurmadan doğrudan X'in p(x)'i ile topla. Özel hâl: E[X²] = Σ x²p(x).</p></div>
        <div class="w-card" data-p="var" style="--c:var(--c-acc)"><div class="w-acc">Var(X) ve SD(X)</div><p class="w-note">Ortalamadan kareli sapmanın beklentisi ≥ 0. Kısayol: E[X²] − (E[X])². SD(X) = √Var(X).</p></div>
        <div class="w-card" data-p="lin" style="--c:var(--good)"><div class="w-ok">Doğrusal dönüşüm</div><p class="w-note">b kaydırması varyansı değiştirmez! a çarpanı karesiyle (a² ≥ 0) çıkar; SD için |a|.</p></div>
      </div>
    </div>
    <div id="m3"></div>`;
    const toggle = (p) => {
      const on = !el.querySelector(`.w-card[data-p="${p}"]`).classList.contains('on');
      el.querySelectorAll('.w-card,.w-part').forEach((x) => x.classList.toggle('on', on && x.dataset.p === p));
    };
    el.querySelectorAll('.w-part,.w-card').forEach((x) => (x.onclick = () => toggle(x.dataset.p)));
    mountMcq($(el, '#m3'), sc.formulaQ);
  }

  /* ---------------- 4 · Varyansı gör: kare alanlar */
  function s4(el) {
    // Simetrik dağılımın yayılımını kaydırıcıyla aç/kapa: x = {3-d, 3, 3+d} veya asimetrik
    let d = 1.5;
    let pMid = 0.4;
    el.innerHTML = `${kick('Adım 4 · Geometrik sezgi (4.3)')}<h2>Varyans = Ortalamadan uzaklığın karesi (alanların ortalaması)</h2>
    <p>Her <b>x<sub>i</sub></b> değerinin ortalamadan uzaklığı <b>|x<sub>i</sub> − μ|</b> kadar bir kenar oluşturur; <b>(x<sub>i</sub> − μ)²</b> bu kenar üzerine kurulan <b>karenin alanıdır</b>. Varyans, bu kare alanların <b>p(x<sub>i</sub>)</b> ağırlıklı ortalamasıdır!</p>
    <div class="w-box">
      <div class="w-grid2">
        <div>Uç noktaların μ = 3'ten uzaklığı: <b class="w-acc">d = <span id="vd4">1.5</span></b><input type="range" id="rd4" min="0.5" max="3" step="0.5" value="1.5" aria-label="uzaklık d"></div>
        <div>Ortadaki olasılık p(3): <b class="w-var"><span id="vp4">0.40</span></b> (uçlara yarısı)<input type="range" id="rp4" min="0" max="0.9" step="0.1" value="0.4" aria-label="merkez olasılık"></div>
      </div>
      <svg class="w-chart" id="svg4" viewBox="0 0 640 245" role="img" aria-label="Kare sapma alanları ve varyans"></svg>
      <div class="ev-kpis">
        <div class="ev-kpi"><div class="ev-klab">Kenar uzaklığı d</div><div class="ev-kval w-conf" id="k4d"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Kare alanı d²</div><div class="ev-kval w-acc" id="k4sq"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Var(X) = Σ(x−μ)²p(x)</div><div class="ev-kval w-acc" id="k4v"></div></div>
        <div class="ev-kpi"><div class="ev-klab">SD(X) = √Var(X)</div><div class="ev-kval w-var" id="k4s"></div></div>
      </div>
      <p class="w-note" id="n4" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>Dene:</b> d'yi <b>1 → 2</b> (iki katına) çıkar: her karenin alanı <b>1 → 4</b> (dört katına), dolayısıyla <b>Var(X) 4 katına</b> çıkar! Şimdi p(3)'ü 0.90'a çek: kütle merkeze toplandıkça varyans sıfıra yaklaşır.</div>`;

    function draw() {
      const pSide = (1 - pMid) / 2;
      const xs = [3 - d, 3, 3 + d];
      const ps = [pSide, pMid, pSide];
      const st = stats(xs, ps);
      $(el, '#vd4').textContent = dec(d, 1);
      $(el, '#vp4').textContent = pMid.toFixed(2);
      $(el, '#k4d').textContent = dec(d, 1);
      $(el, '#k4sq').textContent = dec(d * d, 2);
      $(el, '#k4v').textContent = dec(st.vari, 3);
      $(el, '#k4s').textContent = dec(st.sd, 3);

      const L = 50, R = 590, Y0 = 195;
      const X = (v) => L + (v / 6) * (R - L);
      const pxPerUnit = (R - L) / 6;
      const muX = X(3);
      const sidePx = d * pxPerUnit;
      const sqTop = Math.max(12, Y0 - sidePx);
      const sqH = Y0 - sqTop; // aynı ölçek (max d=3 => 270px'e taşmasın diye dikey ölçekle orantılı)
      const capSide = Math.min(sidePx, 155);

      let g = `<line x1="${L}" x2="${R}" y1="${Y0}" y2="${Y0}" stroke="var(--ink)" stroke-width="1.4"/>`;
      for (let t = 0; t <= 6; t++) {
        g += `<line x1="${X(t)}" x2="${X(t)}" y1="${Y0 - 4}" y2="${Y0 + 4}" stroke="var(--muted)"/>`;
        g += `<text x="${X(t)}" y="${Y0 + 18}" text-anchor="middle">${t}</text>`;
      }
      // Sol kare: (3-d) ile 3 arası
      g += `<rect x="${muX - capSide}" y="${Y0 - capSide}" width="${capSide}" height="${capSide}" fill="var(--c-acc)" opacity="${(0.14 + 0.55 * pSide).toFixed(2)}" stroke="var(--c-acc)" stroke-width="2"/>`;
      // Sağ kare: 3 ile (3+d) arası
      g += `<rect x="${muX}" y="${Y0 - capSide}" width="${capSide}" height="${capSide}" fill="var(--c-acc)" opacity="${(0.14 + 0.55 * pSide).toFixed(2)}" stroke="var(--c-acc)" stroke-width="2"/>`;
      // Kare etiketleri
      if (capSide > 36) {
        g += `<text x="${muX - capSide / 2}" y="${Y0 - capSide / 2 + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700">alan = ${dec(d * d, 2)}</text>`;
        g += `<text x="${muX + capSide / 2}" y="${Y0 - capSide / 2 + 4}" text-anchor="middle" style="fill:var(--ink);font-weight:700">alan = ${dec(d * d, 2)}</text>`;
      }
      // μ çizgisi
      g += `<line x1="${muX}" x2="${muX}" y1="12" y2="${Y0 + 26}" stroke="var(--c-conf)" stroke-width="2.2" stroke-dasharray="5 3"/>`;
      g += `<text x="${muX}" y="${Y0 + 40}" text-anchor="middle" style="fill:var(--c-conf);font-weight:700">μ = 3 (kare alanı = 0)</text>`;
      // Kütle noktaları
      xs.forEach((x, i) => {
        const cx = i === 0 ? muX - capSide : i === 2 ? muX + capSide : muX;
        const rad = 4 + Math.sqrt(ps[i]) * 12;
        g += `<circle cx="${cx}" cy="${Y0}" r="${rad.toFixed(1)}" fill="var(--c-var)"/>`;
        g += `<text x="${cx}" y="${Y0 - capSide - 6}" text-anchor="middle" style="fill:var(--c-var);font-weight:700">${i === 1 ? `p(3)=${dec(ps[i], 2)}` : `p(${dec(x, 1)})=${dec(ps[i], 2)}`}</text>`;
      });
      $(el, '#svg4').innerHTML = g;
      $(el, '#n4').innerHTML = `Var(X) = (${dec(d * d, 2)})(${dec(pSide, 2)}) + (0)(${dec(pMid, 2)}) + (${dec(d * d, 2)})(${dec(pSide, 2)}) = <b>${dec(st.vari, 3)}</b>`;
    }
    $(el, '#rd4').oninput = (e) => { d = +e.target.value; draw(); };
    $(el, '#rp4').oninput = (e) => { pMid = +e.target.value; draw(); };
    draw();
  }

  /* ---------------- 5 · Kısayol E[X²] − μ² tablo ile adım adım */
  function s5(el, sc) {
    const S = sc.shortSt;
    const xs = S.xs, ps = S.ps;
    const muN = S.mu.toNumber(), ex2N = S.ex2.toNumber(), varN = S.vari.toNumber();
    el.innerHTML = `${kick('Adım 5 · Hesap kısayolu (H6 s.66)')}<h2>Tanım yerine kısayol: Var(X) = E[X²] − μ²</h2>
    <p>Tanım <b>Σ(x − μ)²p(x)</b> her satırda kesirli <b>μ</b> çıkarmayı gerektirir. Kısayol <b>E[X²] − (E[X])²</b> ise önce sade tamsayı kareleriyle <b>E[X²]</b>'yi toplar, en sonda tek kez <b>μ²</b> çıkarır. ${sc.def ? '<span class="w-note">(H6 s.51 Şekil 4.4 verisi)</span>' : '<span class="w-note">(yeni üretilen veri)</span>'}</p>
    <div class="w-tblwrap"><table class="w-tbl" id="t5">
      <tr><th>x</th><th>p(x)</th><th>x·p(x)</th><th>x²</th><th>x²·p(x)</th><th>(x − μ)²·p(x)</th></tr>
      ${xs.map((x, i) => `<tr><td class="num">${x}</td><td class="num">${fDec(ps[i])}</td><td class="num c1">·</td><td class="num">${x * x}</td><td class="num c2">·</td><td class="num c3">·</td></tr>`).join('')}
      <tr><th>Σ</th><td class="num">1</td><td class="num c1" id="s5m">?</td><td class="num">—</td><td class="num c2" id="s5e2">?</td><td class="num c3" id="s5v">?</td></tr>
    </table></div>
    ${qslots(3)}<div id="done5"></div>`;

    const fillCol = (cls, vals, tot) => {
      const cells = el.querySelectorAll('#t5 td.' + cls);
      vals.forEach((v, i) => { cells[i].textContent = v; });
      cells[cells.length - 1].textContent = tot;
      cells[cells.length - 1].classList.add('hl');
    };
    const xp = xs.map((x, i) => F(x).mul(ps[i]));
    const x2p = xs.map((x, i) => F(x * x).mul(ps[i]));
    const dev2p = xs.map((x, i) => { const df = F(x).sub(S.mu); return df.mul(df).mul(ps[i]); });

    chain(el, [
      {
        label: '① 1. moment: μ = E[X] = Σ x·p(x) =',
        ans: muN,
        tol: 0.001,
        show: fDec(S.mu),
        sol: `E[X] = ${xp.map(fDec).join(' + ')} = ${fDec(S.mu)}`,
        ok: `μ = ${fDec(S.mu)}. Tabloda x·p(x) sütunu doldu!`,
        after: () => fillCol('c1', xp.map(fDec), fDec(S.mu)),
      },
      {
        label: '② 2. moment: E[X²] = Σ x²·p(x) =',
        ans: ex2N,
        tol: 0.001,
        show: fDec(S.ex2),
        sol: `E[X²] = ${x2p.map(fDec).join(' + ')} = ${fDec(S.ex2)}`,
        ok: `E[X²] = ${fDec(S.ex2)} (dikkat: μ² = ${fDec(S.mu.mul(S.mu))} değerinden büyük!).`,
        traps: [
          [(x) => near(x, muN * muN, 0.002), `Bu (E[X])² = ${dec(muN * muN, 4)}. E[X²] için her x²'yi p(x) ile çarpıp topla.`],
        ],
        after: () => fillCol('c2', x2p.map(fDec), fDec(S.ex2)),
      },
      {
        label: '③ Kısayol: Var(X) = E[X²] − μ² =',
        ans: varN,
        tol: 0.001,
        show: fDec(S.vari),
        sol: `Var(X) = ${fDec(S.ex2)} − (${fDec(S.mu)})² = ${fDec(S.vari)} (≈ ${dec(varN, 4)})`,
        ok: `Var(X) = ${fDec(S.vari)}! Son sütuna bak: tanım Σ(x−μ)²p(x) de birebir aynı sonucu verdi ✓.`,
        traps: [
          [(x) => near(x, ex2N - muN, 0.003) && !near(muN, muN * muN, 0.01), `μ'nün <b>karesini</b> çıkarmayı unuttun! E[X²] − μ değil, E[X²] − μ².`],
          [(x) => x < 0, 'Varyans asla negatif olamaz; çıkarma sırası E[X²] − μ².'],
        ],
        after: () => fillCol('c3', dev2p.map((v) => dec(v.toNumber(), 4)), dec(varN, 4)),
      },
    ], () => {
      $(el, '#done5').innerHTML = `<div class="w-callout"><b>İki yol da eşit:</b> Tanım Σ(x−μ)²p(x) = <b>${dec(varN, 4)}</b> ve kısayol E[X²] − μ² = ${fDec(S.ex2)} − (${fDec(S.mu)})² = <b>${fDec(S.vari)}</b>. Sınavda kısayol çok daha hızlı ve hatasızdır.</div>`;
    });
  }

  /* ---------------- 6 · aX + b doğrusal dönüşüm laboratuvarı */
  function s6(el) {
    // Temiz referans X: p(1)=0.2, p(2)=0.5, p(3)=0.3 => mu = 2.1, Var = 0.49, SD = 0.7
    const xs = [1, 2, 3];
    const ps = [0.2, 0.5, 0.3];
    const stX = stats(xs, ps);
    let a = -2, b = -3; // Oto galerisi dönüşümüyle başla!
    el.innerHTML = `${kick('Adım 6 · Doğrusal dönüşüm laboratuvarı (H6 s.61, 69)')}<h2>Y = aX + b: b kaydırır, a ölçekler (varyansı a² ile!)</h2>
    <p>Başlangıç dağılımımız <b>X ∈ {1, 2, 3}</b>, p = (0.2, 0.5, 0.3): <b>E[X] = 2.1</b>, <b>Var(X) = 0.49</b>, <b>SD(X) = 0.7</b>. Aşağıdaki kaydırıcılarla <b>Y = aX + b</b> oluştur ve iki dağılımı aynı sayı doğrusunda karşılaştır:</p>
    <div class="w-box">
      <div class="w-row" style="margin-bottom:8px">
        <button class="btn ghost sm" data-ab="-2,-3">📘 −2X − 3 (H6 s.72)</button>
        <button class="btn ghost sm" data-ab="1,4">Yalnız kaydır: X + 4</button>
        <button class="btn ghost sm" data-ab="-1,0">Ayna yansıması: −X</button>
        <button class="btn ghost sm" data-ab="2,0">İkiye katla: 2X</button>
        <button class="btn ghost sm" data-ab="1,0">Sıfırla: X</button>
      </div>
      <div class="w-grid2">
        <div>Çarpan <b class="w-acc">a = <span id="va6">−2</span></b><input type="range" id="ra6" min="-3" max="3" step="0.5" value="-2" aria-label="a çarpanı"></div>
        <div>Kaydırma <b class="w-conf">b = <span id="vb6">−3</span></b><input type="range" id="rb6" min="-5" max="5" step="0.5" value="-3" aria-label="b kaydırması"></div>
      </div>
      <svg class="w-chart" id="svg6" viewBox="0 0 640 215" role="img" aria-label="X ve Y=aX+b karşılaştırması"></svg>
      <div class="ev-kpis">
        <div class="ev-kpi"><div class="ev-klab">E[Y] = a·E[X] + b</div><div class="ev-kval w-conf" id="k6m"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Var(Y) = a²·Var(X)</div><div class="ev-kval w-acc" id="k6v"></div></div>
        <div class="ev-kpi"><div class="ev-klab">SD(Y) = |a|·SD(X)</div><div class="ev-kval w-var" id="k6s"></div></div>
        <div class="ev-kpi"><div class="ev-klab">Ölçek oranı Var(Y)/Var(X)</div><div class="ev-kval w-ok" id="k6r"></div></div>
      </div>
      <p class="w-note" id="n6" style="margin-bottom:0"></p>
    </div>
    <div class="w-callout"><b>İki şeyi gözünle gör:</b> (1) <b>b</b>'yi oynat: çubuklar sağa sola kayar ama aralarındaki mesafe hiç değişmez ⇒ <b>Var(X + b) = Var(X)</b>. (2) <b>a = −2</b> yap: dağılım ters döner (yansır) ama genişliği yine <b>2 kat</b> olur ⇒ <b>Var(−2X + b) = (−2)²Var(X) = +4·Var(X)</b>!</div>`;

    function draw() {
      $(el, '#ra6').value = a;
      $(el, '#rb6').value = b;
      $(el, '#va6').textContent = dec(a, 1);
      $(el, '#vb6').textContent = dec(b, 1);
      const tr = transform(stX, a, b);
      const ys = xs.map((x) => a * x + b);
      $(el, '#k6m').textContent = dec(tr.muY, 3);
      $(el, '#k6v').textContent = dec(tr.varY, 4);
      $(el, '#k6s').textContent = dec(tr.sdY, 3);
      $(el, '#k6r').textContent = `×${dec(a * a, 2)}`;

      const L = 38, R = 602, lo = -14, hi = 14;
      const X = (v) => L + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (R - L);
      const yTop = 82, yBot = 176;
      let g = '';
      // Ortak sayı doğrusu kılavuzları
      for (let t = -12; t <= 12; t += 4) {
        g += `<line x1="${X(t)}" x2="${X(t)}" y1="22" y2="${yBot + 6}" stroke="var(--line)"/>`;
        g += `<text x="${X(t)}" y="${yBot + 22}" text-anchor="middle">${t}</text>`;
      }
      g += `<line x1="${L}" x2="${R}" y1="${yTop}" y2="${yTop}" stroke="var(--muted)"/>`;
      g += `<line x1="${L}" x2="${R}" y1="${yBot}" y2="${yBot}" stroke="var(--ink)" stroke-width="1.3"/>`;
      g += `<text x="${L}" y="18" style="fill:var(--muted);font-weight:700">Orijinal X (μ = 2.1, Var = 0.49)</text>`;
      g += `<text x="${L}" y="${yTop + 26}" style="fill:var(--c-acc);font-weight:700">Dönüşmüş Y = ${linTxt(a, b)} (μ = ${dec(tr.muY, 2)}, Var = ${dec(tr.varY, 3)})</text>`;

      // Orijinal X çubukları
      xs.forEach((x, i) => {
        const cx = X(x), h = ps[i] * 92;
        g += `<rect x="${cx - 7}" y="${yTop - h}" width="14" height="${h}" rx="3" fill="var(--acc)" opacity="0.5"/>`;
      });
      g += `<polygon points="${X(stX.mu)},${yTop + 1} ${X(stX.mu) - 6},${yTop + 11} ${X(stX.mu) + 6},${yTop + 11}" fill="var(--c-conf)"/>`;

      // Dönüşmüş Y çubukları
      ys.forEach((y, i) => {
        const cx = X(y), h = ps[i] * 92;
        g += `<rect x="${cx - 7}" y="${yBot - h}" width="14" height="${h}" rx="3" fill="var(--c-acc)" opacity="0.85"/>`;
      });
      g += `<polygon points="${X(tr.muY)},${yBot + 1} ${X(tr.muY) - 7},${yBot + 12} ${X(tr.muY) + 7},${yBot + 12}" fill="var(--c-acc)"/>`;
      // SD(Y) genişlik göstergesi
      if (tr.sdY > 0.01) {
        g += `<line x1="${X(tr.muY - tr.sdY)}" x2="${X(tr.muY + tr.sdY)}" y1="${yBot - 52}" y2="${yBot - 52}" stroke="var(--c-var)" stroke-width="2.5"/>`;
        g += `<text x="${X(tr.muY)}" y="${yBot - 58}" text-anchor="middle" style="fill:var(--c-var);font-weight:700">±SD(Y) = ±${dec(tr.sdY, 2)}</text>`;
      }
      $(el, '#svg6').innerHTML = g;
      $(el, '#n6').innerHTML = `E[${linTxt(a, b)}] = (${dec(a, 1)})(2.1)${b === 0 ? '' : b > 0 ? ' + ' + dec(b, 1) : ' − ' + dec(Math.abs(b), 1)} = <b>${dec(tr.muY, 3)}</b> · Var(${linTxt(a, b)}) = (${dec(a, 1)})²(0.49) = <b>${dec(tr.varY, 4)}</b>${a === 0 ? ' (sabit ⇒ varyans 0!)' : ''}`;
    }

    $(el, '#ra6').oninput = (e) => { a = +e.target.value; draw(); };
    $(el, '#rb6').oninput = (e) => { b = +e.target.value; draw(); };
    el.querySelectorAll('[data-ab]').forEach((btn) => (btn.onclick = () => {
      const [na, nb] = btn.dataset.ab.split(',').map(Number);
      a = na; b = nb; draw();
    }));
    draw();
  }

  /* ---------------- 7 · Ders notu örneği adım adım oynatıcı */
  function s7(el, sc) {
    const N = sc.noteEx;
    const S = N.st;
    let stp = 0;
    const stages = [
      {
        title: '1. PMF tablosunu yaz',
        body: N.isDealer
          ? `p(x) = 6x²/(31·x!) formülünde x = 1, 2, 3, 4 koyulur: p(1)=6/31, p(2)=12/31, p(3)=9/31, p(4)=4/31. Kontrol: (6+12+9+4)/31 = 31/31 = <b>1 ✓</b>.`
          : `Olasılıklar: ${N.xs.map((x, i) => `p(${x}) = ${fDec(S.ps[i])}`).join(', ')} (toplam = 1 ✓).`,
      },
      {
        title: '2. E[X] hesapla',
        body: `E[X] = Σ x·p(x) = ${N.xs.map((x, i) => `${x}(${fStr(S.ps[i])})`).join(' + ')} = <b>${fStr(S.mu)}</b> (≈ ${dec(S.mu.toNumber(), 4)}).`,
      },
      {
        title: `3. E[${linTxt(N.aE, N.bE)}] (Cor. 4.1)`,
        body: `Doğrusallıkla: E[${linTxt(N.aE, N.bE)}] = (${N.aE})·E[X]${N.bE >= 0 ? ' + ' + N.bE : ' − ' + Math.abs(N.bE)} = (${N.aE})(${fStr(S.mu)})${N.bE >= 0 ? ' + ' + N.bE : ' − ' + Math.abs(N.bE)} = <b>${fStr(N.eLin)}</b> (≈ ${dec(N.eLin.toNumber(), 4)}).`,
      },
      {
        title: '4. E[X²] hesapla (Prop. 4.1)',
        body: `E[X²] = Σ x²·p(x) = ${N.xs.map((x, i) => `${x * x}(${fStr(S.ps[i])})`).join(' + ')} = <b>${fStr(S.ex2)}</b> (≈ ${dec(S.ex2.toNumber(), 4)}).`,
      },
      {
        title: '5. Var(X) = E[X²] − (E[X])²',
        body: `Var(X) = ${fStr(S.ex2)} − (${fStr(S.mu)})² = ${fStr(S.ex2)} − ${fStr(S.mu.mul(S.mu))} = <b>${fStr(S.vari)}</b> (≈ ${dec(S.vari.toNumber(), 4)}).`,
      },
      {
        title: `6. Var(${linTxt(N.aV, N.bV)}) = a²·Var(X)`,
        body: `Sabit ${N.bV} kaybolur, (${N.aV})² = <b>+${N.aV * N.aV}</b> gelir: Var(${linTxt(N.aV, N.bV)}) = ${N.aV * N.aV}·(${fStr(S.vari)}) = <b>${fStr(N.vLin)}</b> (≈ <b>${dec(N.vLin.toNumber(), 4)}</b>).`,
      },
    ];

    el.innerHTML = `${kick(sc.def ? 'Adım 7 · Ders notu örneği (H6 s.40, 71–72)' : 'Adım 7 · Çözümlü örnek (yeni sayılar)')}<h2>Adım adım oynat: ${N.isDealer ? 'Oto galerisi' : 'Tam çözüm'}</h2>
    <p>${N.label}. İstenenler: <b>E[${linTxt(N.aE, N.bE)}]</b> ve <b>Var(${linTxt(N.aV, N.bV)})</b>.</p>
    <div class="w-box">
      <div class="ev-stepper" id="sp7">${stages.map((s, i) => `<button class="ev-steppill" data-s="${i}">${i + 1}</button>`).join('')}</div>
      <div class="w-tblwrap"><table class="w-tbl" id="tb7">
        <tr><th>x</th>${N.xs.map((x) => `<th>${x}</th>`).join('')}<th>Toplam</th></tr>
        <tr><th>p(x)</th>${S.ps.map((p) => `<td class="num">${fStr(p)}</td>`).join('')}<td class="num">1</td></tr>
        <tr id="r7x"><th>x·p(x)</th>${N.xs.map(() => '<td class="num">·</td>').join('')}<td class="num">·</td></tr>
        <tr id="r7x2"><th>x²·p(x)</th>${N.xs.map(() => '<td class="num">·</td>').join('')}<td class="num">·</td></tr>
      </table></div>
      <div class="w-callout" id="txt7" style="margin-top:12px"></div>
      <div class="w-row">
        <button class="btn ghost sm" id="p7prev">◀ Önceki</button>
        <button class="btn primary sm" id="p7next">Sonraki adım ▶</button>
        <button class="btn ghost sm" id="p7all">Hepsini göster</button>
      </div>
    </div>`;

    function draw() {
      el.querySelectorAll('.ev-steppill').forEach((b, i) => {
        b.classList.toggle('now', i === stp);
        b.classList.toggle('done', i < stp);
      });
      const rx = $(el, '#r7x').querySelectorAll('td');
      const rx2 = $(el, '#r7x2').querySelectorAll('td');
      N.xs.forEach((x, i) => {
        rx[i].textContent = stp >= 1 ? fStr(F(x).mul(S.ps[i])) : '·';
        rx2[i].textContent = stp >= 3 ? fStr(F(x * x).mul(S.ps[i])) : '·';
      });
      rx[N.xs.length].textContent = stp >= 1 ? fStr(S.mu) : '·';
      rx[N.xs.length].classList.toggle('hl', stp >= 1);
      rx2[N.xs.length].textContent = stp >= 3 ? fStr(S.ex2) : '·';
      rx2[N.xs.length].classList.toggle('hl', stp >= 3);

      $(el, '#txt7').innerHTML = `<b>${stages[stp].title}:</b> ${stages[stp].body}`;
      $(el, '#p7prev').disabled = stp === 0;
      $(el, '#p7next').disabled = stp === stages.length - 1;
    }
    el.querySelectorAll('.ev-steppill').forEach((b) => (b.onclick = () => { stp = +b.dataset.s; draw(); }));
    $(el, '#p7prev').onclick = () => { if (stp > 0) { stp--; draw(); } };
    $(el, '#p7next').onclick = () => { if (stp < stages.length - 1) { stp++; draw(); } };
    $(el, '#p7all').onclick = () => { stp = stages.length - 1; draw(); };
    draw();
  }

  /* ---------------- 8 · Sıra sende: kendi sayılarınla çöz */
  function s8(el, sc) {
    const P = sc.practice;
    const S = P.st;
    const muN = S.mu.toNumber(), ex2N = S.ex2.toNumber(), varN = S.vari.toNumber();
    const eLinN = P.eLin.toNumber(), vLinN = P.vLin.toNumber();
    const expr = linTxt(P.a, P.b);

    el.innerHTML = `${kick(sc.def ? 'Adım 8 · Sıra sende (H6 s.67–68 Hilesiz zar)' : 'Adım 8 · Sıra sende (yeni sayılar)')}<h2>Şimdi sen çöz: kesir veya ondalık yaz</h2>
    <p>${P.label}. <b>Y = ${expr}</b> olarak tanımlanıyor. Beş adımı sırayla doldur (<code>35/12</code> gibi kesir ya da 4 ondalık yazabilirsin):</p>
    <div class="w-tblwrap"><table class="w-tbl">
      <tr><th>x</th>${P.xs.map((x) => `<th>${x}</th>`).join('')}</tr>
      <tr><th>p(x)</th>${S.ps.map((p) => `<td class="num">${fDec(p)}</td>`).join('')}</tr>
    </table></div>
    ${qslots(5)}<div id="done8"></div>`;

    chain(el, [
      {
        label: '① E[X] =',
        ans: muN,
        tol: 0.002,
        show: fDec(S.mu),
        sol: `E[X] = ${fStr(S.mu)} ≈ ${dec(muN, 4)}`,
        ok: `E[X] = ${fDec(S.mu)} ✓`,
      },
      {
        label: '② E[X²] =',
        ans: ex2N,
        tol: 0.002,
        show: fDec(S.ex2),
        sol: `E[X²] = ${fStr(S.ex2)} ≈ ${dec(ex2N, 4)}`,
        ok: `E[X²] = ${fDec(S.ex2)} ✓`,
        traps: [[(x) => near(x, muN * muN, 0.005), 'Bu (E[X])²! Önce x karelerini al, sonra p(x) ile çarpıp topla.']],
      },
      {
        label: '③ Var(X) = E[X²] − (E[X])² =',
        ans: varN,
        tol: 0.002,
        show: fDec(S.vari),
        sol: `Var(X) = ${fStr(S.ex2)} − (${fStr(S.mu)})² = ${fStr(S.vari)} ≈ ${dec(varN, 4)}`,
        ok: `Var(X) = ${fDec(S.vari)} (SD(X) ≈ ${dec(S.sd, 4)}) ✓`,
        traps: [
          [(x) => near(x, ex2N - muN, 0.005), 'E[X]\'in karesini çıkarmayı unuttun!'],
          [(x) => near(x, S.sd, 0.005), 'Bu SD(X) = √Var(X); soru varyansı istiyor.'],
          [(x) => x < 0, 'Varyans negatif olamaz!'],
        ],
      },
      {
        label: `④ E[${expr}] =`,
        ans: eLinN,
        tol: 0.002,
        show: fDec(P.eLin),
        sol: `E[${expr}] = (${P.a})(${fStr(S.mu)})${P.b >= 0 ? ' + ' + P.b : ' − ' + Math.abs(P.b)} = ${fStr(P.eLin)}`,
        ok: `E[${expr}] = ${fDec(P.eLin)} ✓`,
        traps: [[(x) => near(x, P.a * muN, 0.005), `Sabit b = ${P.b} terimini beklenen değere eklemeyi unutma!`]],
      },
      {
        label: `⑤ Var(${expr}) =`,
        ans: vLinN,
        tol: 0.003,
        show: fDec(P.vLin),
        sol: `Var(${expr}) = (${P.a})²·(${fStr(S.vari)}) = ${fStr(P.vLin)} ≈ ${dec(vLinN, 4)}`,
        ok: `Var(${expr}) = ${fDec(P.vLin)} ✓`,
        traps: [
          [(x) => near(x, P.a * varN, 0.005) || near(x, Math.abs(P.a) * varN, 0.005), `a'nın <b>karesini</b> almalısın: (${P.a})² = ${P.a * P.a}!`],
          [(x) => near(x, vLinN + P.b, 0.005) || near(x, vLinN + P.b * P.b, 0.005), `Sabit b = ${P.b} varyansta tamamen kaybolur!`],
          [(x) => x < 0, 'Varyans asla negatif olamaz: (−|a|)² = +a².'],
        ],
      },
    ], () => {
      $(el, '#done8').innerHTML = `<div class="w-callout"><b>Harika!</b> E[X] = ${fDec(S.mu)}, Var(X) = ${fDec(S.vari)}, E[${expr}] = ${fDec(P.eLin)}, Var(${expr}) = ${fDec(P.vLin)}. İstediğin zaman 🎲 <b>Yeni sayılar</b> ile tekrar deneyebilirsin.</div>`;
    });
  }

  /* ---------------- 9 · Özet ve tuzak testi */
  function s9(el, sc) {
    el.innerHTML = `${kick('Adım 9 · Sınav özeti ve tuzak testi')}<h2>Sınavda 6 kural + 5 klasik tuzak</h2>
    <div class="w-box"><ol class="w-steps">
      <li><b>E[X] = Σ x·p(x)</b>: ağırlık merkezi; X'in olası bir değeri olmak zorunda değil.</li>
      <li><b>E[g(X)] = Σ g(x)·p(x)</b> (Prop. 4.1): doğrusal olmayan g için <b>E[g(X)] ≠ g(E[X])</b>.</li>
      <li><b>E[aX + b] = a·E[X] + b</b> (Cor. 4.1): b eklenir, a işaretiyle çarpılır.</li>
      <li><b>Var(X) = E[X²] − (E[X])² ≥ 0</b>: μ'nün karesini çıkarmayı unutma; negatif çıkarsa kesin hata!</li>
      <li><b>Var(aX + b) = a²·Var(X)</b>: <b>b kaybolur</b>, <b>a²</b> daima pozitiftir.</li>
      <li><b>SD(aX + b) = |a|·SD(X)</b>: varyansta a², standart sapmada <b>|a|</b>!</li>
    </ol></div>
    <div class="w-row" style="justify-content:space-between"><b>Tuzak testi</b><span id="score9" class="w-note">0 / ${sc.quiz.length} cevaplandı</span></div>
    ${sc.quiz.map((_, i) => `<div id="z${i + 1}"></div>`).join('')}
    <div class="w-row" style="margin-top:10px">
      <a class="btn ghost" href="#/d/rv-mean-var">🧮 Varyans &amp; aX+b alıştırması</a>
      <a class="btn ghost" href="#/d/rv-egx">🧮 E[g(X)] alıştırması</a>
      <a class="btn ghost" href="#/t/4.3/kavram">✅ 4.3 kavram testi</a>
    </div>
    <p class="w-note">Kaynak: END252E H6 s.40–72; H7 s.1–12. ${sc.def ? 'Seed 0: ders notu örnekleri.' : `Seed #${sc.seed}: rastgele üretildi (notlarda yok).`}</p>`;

    const N = sc.quiz.length;
    let ans = 0, right = 0;
    const scr = (ok) => {
      ans++; if (ok) right++;
      $(el, '#score9').innerHTML = ans < N
        ? `${ans} / ${N} cevaplandı · ilk denemede doğru: ${right}`
        : `<b style="color:var(--ink)">İlk denemede ${right} / ${N} doğru</b>${right === N ? ' · tuzaklara düşmedin 🎯' : ' · kırmızı olanlara tekrar bak'}`;
    };
    sc.quiz.forEach((z, i) => mountMcq($(el, '#z' + (i + 1)), z, scr));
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
      host.innerHTML = `<div class="w-bar"><div class="w-dots">${STEPS.map((s, j) => `<button class="w-dot ${j === cur ? 'cur' : seen.has(j) ? 'seen' : ''}" data-j="${j}" title="${j + 1}. ${s.t}" aria-label="Adım ${j + 1}: ${s.t}"></button>`).join('')}</div><span class="w-cnt">${cur + 1} / ${STEPS.length}</span></div>
        ${st.sc ? `<div class="w-scn">${sc.def ? '📘 Sayılar: ders notu örneği' : `🎲 Sayılar: yeni üretildi <span class="seed" title="Bu bağlantı aynı sayıları tekrar açar">#${sc.seed}</span>`}<button class="btn ghost sm" data-w="renew">🎲 Yeni sayılar</button>${sc.def ? '' : '<button class="btn ghost sm" data-w="def">📘 Ders notu örneğine dön</button>'}</div>` : ''}
        <div class="w-stage"></div>
        <div class="w-nav"><button class="btn ghost" data-w="prev" ${cur === 0 ? 'disabled' : ''}>← Geri</button>${st.sc ? '<button class="btn ghost sm" data-w="renew">🎲 Bu adım, yeni sayılarla</button>' : ''}<button class="btn primary" data-w="next">${cur === STEPS.length - 1 ? 'Yeni sayılarla baştan ↺' : 'İleri: ' + STEPS[cur + 1].t + ' →'}</button></div>`;
      host.querySelectorAll('.w-dot').forEach((d) => (d.onclick = () => go(+d.dataset.j, true)));
      host.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
        const w = b.dataset.w;
        if (w === 'prev') go(cur - 1, true);
        else if (w === 'next') {
          if (cur === STEPS.length - 1) { sc = scenario(PT.newSeed()); go(0, true); }
          else go(cur + 1, true);
        } else if (w === 'renew') { sc = scenario(PT.newSeed()); go(cur, false); }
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
    topic: '4.3',
    title: 'Adım adım: beklenen değer ve varyans',
    steps: STEPS.map((s) => s.t),
    scenario,
    mount,
    _: { stats, statsFrac, transform, FIG44, DEALER, FAIR_DIE, linTxt },
  });
})();
