/* English translation of ../cheatsheet.js — keep logic in sync */
/* Formula sheet — main file. Chapter files append their sections with
   `PT.content.cheatsheet += \`<h3>…</h3>…\``; this file is loaded FIRST. */
(function () {
  const PT = window.PT;
  PT.content.cheatsheet = `
    <p class="muted">END252E · Week 1 – Week 10 (Midterm 1: Chapter 1 – 3.7; Midterm 2: 3.8 Independence, Chapters 4–5). Formulas are given in standard notation;
    since many formulas in the lecture notes are images, they have been rewritten here. If you spot an error, rely on the lecture notes.</p>
    <h2>Notation</h2>
    <table>
      <tr><td><b>S</b></td><td>sample space</td><td><b>E<sup>c</sup></b></td><td>complement of E</td></tr>
      <tr><td><b>E ∪ F</b></td><td>union: E or F (or both)</td><td><b>EF = E ∩ F</b></td><td>intersection: E and F</td></tr>
      <tr><td><b>∅</b></td><td>null (empty) event</td><td><b>EF = ∅</b></td><td>E and F are mutually exclusive</td></tr>
    </table>
  `;
})();
