/* Formül kartı — ana dosya. Bölüm dosyaları (ch1a, ch1b, ch2, ch3a, ch3b) kendi bölümlerini
   `PT.content.cheatsheet += \`<h3>…</h3>…\`` ile ekler; bu dosya ÖNCE yüklenir. */
(function () {
  const PT = window.PT;
  PT.content.cheatsheet = `
    <p class="muted">END252E · Week 1 – Week 10 (1. Vize: Bölüm 1 – 3.7; 2. Vize: 3.8 Bağımsızlık, Bölüm 4–5). Formüller standart yazımla verilmiştir;
    notlarda formüllerin çoğu görsel olduğundan burada yeniden yazılmıştır. Hata görürsen ders notlarını esas al.</p>
    <h2>Gösterim</h2>
    <table>
      <tr><td><b>S</b></td><td>örnek uzay (sample space)</td><td><b>E<sup>c</sup></b></td><td>E'nin tümleyeni (complement)</td></tr>
      <tr><td><b>E ∪ F</b></td><td>birleşim: E veya F (veya ikisi)</td><td><b>EF = E ∩ F</b></td><td>kesişim: E ve F</td></tr>
      <tr><td><b>∅</b></td><td>boş olay (null event)</td><td><b>EF = ∅</b></td><td>E ve F ayrık (mutually exclusive)</td></tr>
    </table>
  `;
})();
