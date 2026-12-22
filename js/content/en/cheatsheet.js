/* English translation of ../cheatsheet.js — keep logic in sync */
/* Formula sheet — main file. Chapter files append their sections with
   `PT.content.cheatsheet += \`<h3>…</h3>…\``; this file is loaded FIRST. */
(function () {
  const PT = window.PT;
  PT.content.cheatsheet = `
    <div class="cheat-toolbar">
      <p class="muted" style="margin:0">END252E · Week 1 – Week 10 (Midterm 1: Ch 1–3.7; Midterm 2: 3.8, Ch 4–5). Standard Ross notation.</p>
      <div class="cheat-tabs">
        <button class="cheat-tab active" data-target="all">All</button>
        <button class="cheat-tab" data-target="ch1">Ch 1 · Counting</button>
        <button class="cheat-tab" data-target="ch2">Ch 2 · Axioms</button>
        <button class="cheat-tab" data-target="ch3">Ch 3 · Cond. &amp; Bayes</button>
        <button class="cheat-tab" data-target="ch4">Ch 4 · Discrete RVs</button>
        <button class="cheat-tab" data-target="ch5">Ch 5 · Continuous RVs</button>
      </div>
    </div>
    <section class="cheat-sec" data-cat="ch1 ch2">
      <h2>Notation &amp; Set Identities <span class="cheat-badge">Basics</span></h2>
      <div class="cheat-grid">
        <div class="cheat-card">
          <div class="cheat-label">Sample Space &amp; Events</div>
          <div class="cheat-math">
            $S$: sample space, $\\quad \\emptyset$: null event, $\\quad S^c = \\emptyset$<br>
            $E^c$: complement of $E$, $\\quad EF = E \\cap F$: intersection<br>
            $E \\cup F$: union, $\\quad EF = \\emptyset \\iff$ mutually exclusive<br>
            $E \\subset F$: if $E$ occurs, $F$ occurs
          </div>
        </div>
        <div class="cheat-card">
          <div class="cheat-label">De Morgan &amp; Distributive Laws</div>
          <div class="cheat-math">
            $(E \\cup F)^c = E^c F^c, \\qquad (EF)^c = E^c \\cup F^c$<br>
            $(E \\cup F)G = EG \\cup FG$<br>
            $EF \\cup G = (E \\cup G)(F \\cup G)$
          </div>
        </div>
      </div>
    </section>
  `;
})();
