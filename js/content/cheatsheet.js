/* Formül kartı — ana dosya. Bölüm dosyaları (ch1a, ch1b, ch2, ch3a, ch3b) kendi bölümlerini
   `PT.content.cheatsheet += \`<h3>…</h3>…\`` ile ekler; bu dosya ÖNCE yüklenir. */
(function () {
  const PT = window.PT;
  PT.content.cheatsheet = `
    <div class="cheat-toolbar">
      <p class="muted" style="margin:0">END252E · Hafta 1 – 10 (1. Vize: Bölüm 1–3.7; 2. Vize: 3.8, Bölüm 4–5). Standart Ross yazımı.</p>
      <div class="cheat-tabs">
        <button class="cheat-tab active" data-target="all">Tümü</button>
        <button class="cheat-tab" data-target="ch1">Bölüm 1 · Sayma</button>
        <button class="cheat-tab" data-target="ch2">Bölüm 2 · Aksiyomlar</button>
        <button class="cheat-tab" data-target="ch3">Bölüm 3 · Koşullu &amp; Bayes</button>
        <button class="cheat-tab" data-target="ch4">Bölüm 4 · Kesikli RV</button>
        <button class="cheat-tab" data-target="ch5">Bölüm 5 · Sürekli RV</button>
      </div>
    </div>
    <section class="cheat-sec" data-cat="ch1 ch2">
      <h2>Gösterim ve Küme Özdeşlikleri <span class="cheat-badge">Temel</span></h2>
      <div class="cheat-grid">
        <div class="cheat-card">
          <div class="cheat-label">Örnek Uzay ve Olaylar</div>
          <div class="cheat-math">
            $S$: örnek uzay, $\\quad \\emptyset$: boş olay, $\\quad S^c = \\emptyset$<br>
            $E^c$: $E$'nin tümleyeni, $\\quad EF = E \\cap F$: kesişim<br>
            $E \\cup F$: birleşim, $\\quad EF = \\emptyset \\iff$ ayrık (mutually exclusive)<br>
            $E \\subset F$: $E$ oluşursa $F$ oluşur
          </div>
        </div>
        <div class="cheat-card">
          <div class="cheat-label">De Morgan ve Dağılma Kuralları</div>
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
