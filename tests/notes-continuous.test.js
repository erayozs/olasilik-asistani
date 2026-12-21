// Usage: node tests/notes-continuous.test.js
// Bölüm 5 (js/drills/continuous.js) için kapsamlı doğrulama:
//   1) Ross Table 5.1 (350 değer, 0.00..3.49): erf yaklaşımı + bağımsız Simpson sayısal integrali ile birebir doğrulama
//   2) Ders notlarındaki tüm çözümlü örneklerin birebir kontrolü:
//      - 5.1: C(4x−2x²) → C=3/8, P(X>1)=1/2; c(1−x²) → c=3/4; x²/3 on (−1,2) → E=5/4, Var=51/80, E[4X+3]=8, Var(4X+3)=51/5
//      - 5.2: U(0,10) → 3/10, 4/10, 1/2; U(0,30) otobüs → 2/3 ve P(X>25|X>15)=1/3; E=1,Var=3 → (-2,4), P(W<0)=1/3
//      - 5.3: N(300,50²) P(X>362)=0.1075; N(3,9) → 0.3779, 0.8413, 0.0456; Gebelik 0.0241; Ters N(40,6²) → 39.22, 46.48; 1.50±0.392; 70±9.8
//      - 5.4: Bin(40,1/2) P(20)≈0.1272; Bin(450,0.3) P(>150)≈0.0559; Bin(100,0.5) P(≥65)≈0.0019; Bin(1000,1/6) → 0.9258; Bin(800,1/5) → 0.1762
//      - 5.5: Telefon Exp(1/10) → 0.3679, 0.2325; Akü → 0.6065; Çağrı Exp(6) P(>1/4)=0.2231; Anahtar Exp(0.5) → 0.3935, 2.54
//   3) Rastgele seed'lerde bağımsız yeniden hesap, Simpson / Monte Carlo çapraz kontrolü, tolerans ve temiz metin kontrolü
const load = require('./load');
const core = ['ns', 'rng', 'frac', 'comb', 'viz', 'runner'].map((f) => `js/core/${f}.js`);
const PT = load(core.concat(['js/drills/continuous.js']));
const F = PT.F;
const Z = PT.zTable;
const D = (id) => PT.drills[id];

let fails = 0, passes = 0;
function ok(cond, msg) {
  if (cond) passes++;
  else { fails++; if (fails < 50) console.log('✗', msg); }
}
const eqF = (a, b, msg) => ok(F(a).eq(F(b)), `${msg}: got ${F(a).show(4)}, want ${F(b).show(4)}`);
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, want ${b} (±${tol})`);
const rep = (k, v) => (typeof v === 'bigint' ? v.toString() : v);
const textOf = (ex) => JSON.stringify({ t: ex.title, s: ex.statement, st: ex.steps, so: ex.solution }, rep);

// Bağımsız sayısal integral (Simpson) ile standart normal CDF doğrulaması
function phiSimpson(z) {
  if (z === 0) return 0.5;
  if (z < 0) return 1 - phiSimpson(-z);
  const N = 400, h = z / N;
  const f = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  let s = f(0) + f(z);
  for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(i * h);
  return 0.5 + (s * h) / 3;
}

// ----------------------------------------------------------------------------- 1) Ross Table 5.1 (350 değer)
console.log('— Ross Table 5.1 (350 değer: erf + Simpson doğrulama)');
{
  ok(Z.raw.length === 35 && Z.raw.every((row) => row.length === 10), 'Table 5.1: 35×10 = 350 hücre');
  let maxErr = 0;
  for (let r = 0; r < 35; r++) {
    for (let c = 0; c < 10; c++) {
      const z = (r * 10 + c) / 100;
      const tbl = Z.raw[r][c] / 10000;
      const exactErf = Z.phiExact(z);
      const exactSimp = phiSimpson(z);
      maxErr = Math.max(maxErr, Math.abs(exactErf - exactSimp));
      ok(Math.round(exactSimp * 10000) === Z.raw[r][c], `Table 5.1 z=${z.toFixed(2)}: ${Z.raw[r][c]} vs Simpson ${Math.round(exactSimp * 10000)}`);
      near(Z.phiTable(z), tbl, 1e-12, `phiTable(${z.toFixed(2)})`);
      near(Z.phiTable(-z), Math.round((1 - tbl) * 10000) / 10000, 1e-12, `simetri Φ(-${z.toFixed(2)}) = 1 - Φ(${z.toFixed(2)})`);
    }
  }
  ok(maxErr < 2e-7, `erf vs Simpson maks fark < 2e-7 (gerçek: ${maxErr.toExponential(2)})`);
  // kritik not değerleri
  near(Z.phiTable(1.24), 0.8925, 1e-12, 'Φ(1.24) = 0.8925');
  near(Z.phiTable(1.08), 0.8599, 1e-12, 'Φ(1.08) = 0.8599');
  near(Z.phiTable(0.13), 0.5517, 1e-12, 'Φ(0.13) = 0.5517');
  near(Z.phiTable(0.67), 0.7486, 1e-12, 'Φ(0.67) = 0.7486');
  near(Z.phiTable(0.33), 0.6293, 1e-12, 'Φ(0.33) = 0.6293');
  near(Z.phiTable(1.96), 0.9750, 1e-12, 'Φ(1.96) = 0.9750');
  near(Z.phiTable(2.00), 0.9772, 1e-12, 'Φ(2.00) = 0.9772');
  near(Z.phiTable(2.33), 0.9901, 1e-12, 'Φ(2.33) = 0.9901');
  near(Z.phiTable(2.87), 0.9979, 1e-12, 'Φ(2.87) = 0.9979');
  near(Z.phiTable(1.46), 0.9279, 1e-12, 'Φ(1.46) = 0.9279');
  near(Z.phiTable(0.93), 0.8238, 1e-12, 'Φ(0.93) = 0.8238');
  near(Z.phiTable(3.00), 0.9987, 1e-12, 'Φ(3.00) = 0.9987');
  ok(Z.invPhiTable(0.45) === -0.13, 'invPhiTable(0.45) = -0.13 (H9 s.67)');
  ok(Z.invPhiTable(0.86) === 1.08, 'invPhiTable(0.86) = 1.08 (H9 s.69)');
  ok(Z.invPhiTable(0.975) === 1.96, 'invPhiTable(0.975) = 1.96 (H10 s.41)');
  ok(Z.invPhiTable(0.99) === 2.33, 'invPhiTable(0.99) = 2.33 (H9 s.85)');
}

// ----------------------------------------------------------------------------- 2) Ders notu örnekleri (tüm 6 üretici)
console.log('— notes: 5.1 cont-pdf');
{
  const seen = {};
  for (let s = 1; s <= 40; s++) {
    const ex = D('cont-pdf').generate(PT.rng(s), { notes: true });
    const d = ex.data;
    seen[d.notesKey] = d;
  }
  ok(seen.h8_63 && seen.h10_78 && seen.h10_80, '3 polinom not örneği de üretiliyor');
  eqF(seen.h8_63.c, '3/8', 'H8 s.63: C = 3/8');
  eqF(seen.h8_63.prob, '1/2', 'H8 s.63: P(X > 1) = 1/2');
  eqF(seen.h8_63.ex, 1, 'H8 s.63: E[X] = 1');
  eqF(seen.h8_63.vr, '1/5', 'H8 s.63: Var(X) = 1/5');

  eqF(seen.h10_78.c, '3/4', 'H10 s.78: c = 3/4');
  eqF(seen.h10_78.prob, '1/2', 'H10 s.78: P(X > 0) = 1/2');
  eqF(seen.h10_78.ex, 0, 'H10 s.78: E[X] = 0');
  eqF(seen.h10_78.vr, '1/5', 'H10 s.78: Var(X) = 1/5');

  eqF(seen.h10_80.c, '1/3', 'H10 s.80: c = 1/3');
  eqF(seen.h10_80.ex, '5/4', 'H10 s.81: E[X] = 5/4');
  eqF(seen.h10_80.ex2, '11/5', 'H10 s.82: E[X²] = 11/5');
  eqF(seen.h10_80.vr, '51/80', 'H10 s.82: Var(X) = 51/80');
  eqF(seen.h10_80.lin.eY, 8, 'H10 s.81: E[4X+3] = 8');
  eqF(seen.h10_80.lin.varY, '51/5', 'H10 s.82: Var(4X+3) = 51/5');
}

console.log('— notes: 5.2 uniform-dist');
{
  let d = D('uniform-dist').generate(PT.rng(1), { notes: true, scenario: 'basic' }).data;
  eqF(d.p1, '3/10', 'H8 s.103: U(0,10) P(X<3)=3/10');
  eqF(d.p2, '2/5', 'H8 s.103: U(0,10) P(X>6)=4/10');
  eqF(d.p3, '1/2', 'H8 s.103: U(0,10) P(3<X<8)=1/2');
  eqF(d.ex, 5, 'U(0,10) E[X]=5');
  eqF(d.vr, '25/3', 'U(0,10) Var(X)=100/12');

  d = D('uniform-dist').generate(PT.rng(1), { notes: true, scenario: 'bus' }).data;
  eqF(d.pA, '2/3', 'H10 s.84: U(0,30) P(X>10)=2/3');
  eqF(d.pCond, '1/3', 'H10 s.84: U(0,30) P(X>25|X>15)=1/3');

  d = D('uniform-dist').generate(PT.rng(1), { notes: true, scenario: 'inverse' }).data;
  ok(d.a === -2 && d.b === 4, 'H10 s.1: E=1, Var=3 ⇒ (-2, 4)');
  eqF(d.pLt, '1/3', 'H10 s.1: P(W<0)=1/3');
}

console.log('— notes: 5.3 normal-forward & normal-reverse');
{
  let d = D('normal-forward').generate(PT.rng(1), { notes: true, scenario: 'right' }).data;
  near(d.z, 1.24, 1e-9, 'H9 s.64: z = 1.24');
  near(d.ans, 0.1075, 1e-9, 'H9 s.64: P(X>362) = 0.1075');

  d = D('normal-forward').generate(PT.rng(1), { notes: true, scenario: 'between' }).data;
  near(d.pA, 0.3779, 1e-9, 'H9 s.72: N(3,9) P(2<X<5) = 0.3779');
  near(d.pB, 0.8413, 1e-9, 'H9 s.74: N(3,9) P(X>0) = 0.8413');
  near(d.pC, 0.0456, 1e-9, 'H9 s.76: N(3,9) P(|X-3|>6) = 0.0456');

  d = D('normal-forward').generate(PT.rng(1), { notes: true, scenario: 'twoTail' }).data;
  near(d.ans, 0.0241, 1e-9, 'H9 s.81: Gebelik P = 0.0241');

  d = D('normal-reverse').generate(PT.rng(1), { notes: true, scenario: 'left' }).data;
  ok(d.z === -0.13 && Math.abs(d.x - 39.22) < 1e-9, 'H9 s.67: N(40,6²) sol %45 ⇒ x = 39.22');

  d = D('normal-reverse').generate(PT.rng(1), { notes: true, scenario: 'right' }).data;
  ok(d.z === 1.08 && Math.abs(d.x - 46.48) < 1e-9, 'H9 s.69: N(40,6²) sağ %14 ⇒ x = 46.48');

  const cenSeen = new Set();
  for (let s = 1; s <= 30; s++) {
    const dc = D('normal-reverse').generate(PT.rng(s), { notes: true, scenario: 'central' }).data;
    cenSeen.add(dc.x);
  }
  ok(cenSeen.has(0.392) && cenSeen.has(9.8), 'H10 s.41 (0.392) ve H10 s.55 (9.8) ikisi de üretiliyor');
}

console.log('— notes: 5.4 binom-normal-approx');
{
  const seen = {};
  for (let s = 1; s <= 80; s++) {
    const d = D('binom-normal-approx').generate(PT.rng(s), { notes: true }).data;
    seen[d.notesKey] = d;
  }
  ok(Object.keys(seen).length === 5, '5 Binom normal yaklaşım not örneği de üretiliyor');
  near(seen.coin40.probTable, 0.1272, 1e-9, 'H10 s.48: Bin(40, 1/2) P(X=20) ≈ 0.1272');
  near(seen.college.probTable, 0.0559, 1e-9, 'H10 s.51: Bin(450, 0.3) P(X>150) ≈ 0.0559');
  near(seen.diet.probTable, 0.0019, 1e-9, 'H10 s.53: Bin(100, 0.5) P(X≥65) ≈ 0.0019');
  near(seen.die1000.probTable, 0.9258, 1e-9, 'H10 s.86: Bin(1000, 1/6) P(150≤Y≤200) ≈ 0.9258');
  near(seen.die800.probTable, 0.1762, 1e-9, 'H10 s.87: Bin(800, 1/5) P(Y<150) ≈ 0.1762');
  // Tam Binom(40, 1/2) P(X=20) kontrolü: C(40,20)/2^40 ≈ 0.1254
  const exact40 = Number(PT.comb.C(40, 20)) / Math.pow(2, 40);
  near(exact40, 0.1254, 0.0001, 'H10 s.49: tam Bin(40,1/2) P(20) ≈ 0.1254');
}

console.log('— notes: 5.5 exponential-dist');
{
  const seen = {};
  for (let s = 1; s <= 60; s++) {
    const d = D('exponential-dist').generate(PT.rng(s), { notes: true }).data;
    seen[d.notesKey] = d;
  }
  ok(seen.phone && seen.battery && seen.calls && seen.switch, '4 üstel not örneği de üretiliyor');
  near(seen.phone.p1, 0.3679, 0.0001, 'H10 s.66: Telefon P(X>10) = e⁻¹ ≈ 0.3679');
  near(seen.phone.p2, 0.2325, 0.0001, 'H10 s.66: Telefon P(10<X<20) = e⁻¹ − e⁻² ≈ 0.2325');
  near(seen.battery.p, 0.6065, 0.0001, 'H10 s.72: Akü P(kalan>5) = e⁻⁰·⁵ ≈ 0.6065');
  near(seen.calls.p, 0.2231, 0.0001, 'H10 s.90: Çağrı P(X>1/4) = e⁻¹·⁵ ≈ 0.2231');
  near(seen.switch.pFail, 0.3935, 0.0001, 'H10 s.75: Anahtar P(T≤1) = 1 − e⁻⁰·⁵ ≈ 0.3935');
  near(seen.switch.eGeom, 2.54, 0.01, 'H10 s.77: İlk bozuk anahtar E = 1/p ≈ 2.54');
}

// ----------------------------------------------------------------------------- 3) Monte Carlo doğrulaması (sabit seed, PT.rng)
console.log('— Monte Carlo doğrulaması');
{
  function boxMuller(r) {
    let u = 0; while (u === 0) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
  }
  // N(3, σ²=9): P(2<X<5) ≈ 0.3781, P(X>0) ≈ 0.8413, P(|X-3|>6) ≈ 0.0455
  const r = PT.rng(2026);
  let cA = 0, cB = 0, cC = 0;
  const M = 250000;
  for (let i = 0; i < M; i++) {
    const x = 3 + 3 * boxMuller(r);
    if (x > 2 && x < 5) cA++;
    if (x > 0) cB++;
    if (Math.abs(x - 3) > 6) cC++;
  }
  near(cA / M, 0.3779, 0.006, 'MC N(3,9) P(2<X<5)');
  near(cB / M, 0.8413, 0.006, 'MC N(3,9) P(X>0)');
  near(cC / M, 0.0456, 0.004, 'MC N(3,9) P(|X-3|>6)');

  // Bin(1000, 1/6) P(150<=Y<=200) ≈ 0.9258 & Bin(800, 1/5) P(Y<150) ≈ 0.1762
  let bA = 0, bB = 0;
  const MB = 20000;
  for (let i = 0; i < MB; i++) {
    let s6 = 0;
    for (let j = 0; j < 1000; j++) if (r() < 1 / 6) s6++;
    if (s6 >= 150 && s6 <= 200) bA++;
    let s5 = 0;
    for (let j = 0; j < 800; j++) if (r() < 1 / 5) s5++;
    if (s5 < 150) bB++;
  }
  near(bA / MB, 0.9258, 0.012, 'MC Bin(1000,1/6) P(150≤Y≤200)');
  near(bB / MB, 0.1762, 0.012, 'MC Bin(800,1/5) P(Y<150)');

  // Exp(λ=1/10) hafızasızlık: P(X > 13 | X > 8) ≈ e^{-0.5} ≈ 0.6065
  let gt8 = 0, gt13 = 0;
  for (let i = 0; i < 200000; i++) {
    const x = -10 * Math.log(1 - r());
    if (x > 8) { gt8++; if (x > 13) gt13++; }
  }
  near(gt13 / gt8, Math.exp(-0.5), 0.01, 'MC Exp(0.1) hafızasızlık P(X>13|X>8) ≈ e⁻⁰·⁵');
}

// ----------------------------------------------------------------------------- 4) Metin temizliği ve checkNum toleransları
console.log('— metin ve checkNum toleransı');
{
  const ids = ['cont-pdf', 'uniform-dist', 'normal-forward', 'normal-reverse', 'binom-normal-approx', 'exponential-dist'];
  let badTxt = 0, tolBad = 0, totalFields = 0;
  for (const id of ids) {
    for (const notes of [false, true]) {
      for (let s = 1; s <= 40; s++) {
        const ex = D(id).generate(PT.rng(s * 97 + 1), { notes });
        const txt = textOf(ex);
        if (/undefined|NaN|Infinity|\[object/.test(txt)) { badTxt++; console.log('   bad text:', id, s); }
        for (const st of ex.steps) {
          if (st.kind !== 'number') continue;
          for (const f of st.fields) {
            totalFields++;
            const val = f.answer instanceof PT.Frac ? f.answer.toNumber() : Number(f.answer);
            const str = f.answer instanceof PT.Frac && f.answer.isInt() ? f.answer.toString() : val.toFixed(4);
            if (!PT.checkNum(str, f.answer, f.tol).ok) tolBad++;
          }
        }
      }
    }
  }
  ok(badTxt === 0, `undefined/NaN/Infinity yok (${badTxt})`);
  ok(tolBad === 0, `4 ondalık yuvarlama tüm alanlarda geçer (${tolBad}/${totalFields} başarısız)`);
  // Normal yaklaşım toleransı hem Table 5.1 hem yuvarlamasız erf cevabını kabul etmeli
  const dieEx = D('binom-normal-approx').generate(PT.rng(1), { notes: true });
  const pStep = dieEx.steps[dieEx.steps.length - 1].fields[0];
  ok(PT.checkNum(dieEx.data.probTable.toFixed(4), pStep.answer, pStep.tol).ok, 'binom-normal-approx Table 5.1 cevabı geçer');
  ok(PT.checkNum(dieEx.data.probExact.toFixed(4), pStep.answer, pStep.tol).ok, 'binom-normal-approx yuvarlamasız erf cevabı da geçer');
}

console.log(fails ? `${fails} FAILED, ${passes} passed` : `notes-continuous OK (${passes} checks)`);
process.exit(fails ? 1 : 0);
