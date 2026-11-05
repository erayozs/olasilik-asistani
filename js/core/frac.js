/* Exact rational arithmetic (BigInt) + tolerant user-answer parsing.
   PT.F(x) accepts Frac | number | bigint | "a/b" | "3.75" | "3,75". */
(function () {
  const PT = window.PT;

  const babs = (a) => (a < 0n ? -a : a);
  const gcd = (a, b) => {
    a = babs(a);
    b = babs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  };

  class Frac {
    constructor(n, d = 1n) {
      if (typeof n !== 'bigint') n = BigInt(n);
      if (typeof d !== 'bigint') d = BigInt(d);
      if (d === 0n) throw new Error('Frac: division by zero');
      if (d < 0n) {
        n = -n;
        d = -d;
      }
      const g = gcd(n, d) || 1n;
      this.n = n / g;
      this.d = d / g;
    }
    static of(x) {
      if (x instanceof Frac) return x;
      if (typeof x === 'bigint') return new Frac(x);
      if (typeof x === 'number') {
        if (Number.isInteger(x)) return new Frac(BigInt(x));
        const p = Frac.parse(String(x));
        if (p) return p;
        throw new Error('Frac.of: bad number ' + x);
      }
      if (typeof x === 'string') {
        const p = Frac.parse(x);
        if (p) return p;
      }
      throw new Error('Frac.of: cannot convert ' + x);
    }
    // Parses "15/4", "-3", "3.75", "3,75", "1.5/2". Returns null if invalid.
    static parse(s) {
      if (s == null) return null;
      s = String(s).trim().replace(/\s+/g, '').replace(/−/g, '-');
      // binlik ayraç: "362,880" / "1,234,567" (ilk grup 1–3 hane ve sıfır değil) -> tam sayı. "0,375" ondalık kalır.
      if (/^[+-]?[1-9]\d{0,2}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
      s = s.replace(/,/g, '.');
      if (s === '') return null;
      // yüzde: "12.5%" -> 12.5/100
      if (s.endsWith('%')) {
        const p = Frac.parse(s.slice(0, -1));
        return p ? p.div(100) : null;
      }
      // bilimsel gösterim: "1e-3", "2.5E-4", "3e2"
      const em = /^([+-]?(?:\d+\.?\d*|\.\d+))[eE]([+-]?\d+)$/.exec(s);
      if (em) {
        const base = Frac.parse(em[1]);
        const k = parseInt(em[2], 10);
        if (!base || Math.abs(k) > 30) return null;
        return k >= 0 ? base.mul(new Frac(10n ** BigInt(k))) : base.div(new Frac(10n ** BigInt(-k)));
      }
      const dec = (t) => {
        const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(t);
        if (!m || (m[2] === '' && (m[3] === undefined || m[3] === ''))) return null;
        const sign = m[1] === '-' ? -1n : 1n;
        const ip = m[2] || '0';
        const fp = m[3] || '';
        const n = BigInt(ip + fp) * sign;
        const d = 10n ** BigInt(fp.length);
        return new Frac(n, d);
      };
      if (s.includes('/')) {
        const parts = s.split('/');
        if (parts.length !== 2) return null;
        const a = dec(parts[0]);
        const b = dec(parts[1]);
        if (!a || !b || b.n === 0n) return null;
        return a.div(b);
      }
      return dec(s);
    }
    add(o) {
      o = Frac.of(o);
      return new Frac(this.n * o.d + o.n * this.d, this.d * o.d);
    }
    sub(o) {
      o = Frac.of(o);
      return new Frac(this.n * o.d - o.n * this.d, this.d * o.d);
    }
    mul(o) {
      o = Frac.of(o);
      return new Frac(this.n * o.n, this.d * o.d);
    }
    div(o) {
      o = Frac.of(o);
      if (o.n === 0n) throw new Error('Frac: division by zero');
      return new Frac(this.n * o.d, this.d * o.n);
    }
    neg() {
      return new Frac(-this.n, this.d);
    }
    abs() {
      return new Frac(babs(this.n), this.d);
    }
    cmp(o) {
      o = Frac.of(o);
      const l = this.n * o.d;
      const r = o.n * this.d;
      return l < r ? -1 : l > r ? 1 : 0;
    }
    eq(o) { return this.cmp(o) === 0; }
    lt(o) { return this.cmp(o) < 0; }
    le(o) { return this.cmp(o) <= 0; }
    gt(o) { return this.cmp(o) > 0; }
    ge(o) { return this.cmp(o) >= 0; }
    isZero() { return this.n === 0n; }
    isInt() { return this.d === 1n; }
    floor() {
      let q = this.n / this.d;
      if (this.n < 0n && q * this.d !== this.n) q -= 1n;
      return new Frac(q);
    }
    ceil() {
      return this.isInt() ? this : this.floor().add(1);
    }
    frac() {
      return this.sub(this.floor());
    }
    toNumber() {
      return Number(this.n) / Number(this.d);
    }
    // decimal string, rounded to p places, trailing zeros trimmed
    dec(p = 2) {
      const v = this.toNumber();
      let s = v.toFixed(p);
      if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
      if (s === '-0') s = '0';
      return s;
    }
    toString() {
      return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`;
    }
    // "165/4 (≈41.25)" or "41"
    show(p = 2) {
      return this.isInt() ? this.n.toString() : `${this.n}/${this.d} (≈${this.dec(p)})`;
    }
    // compact HTML form, e.g. 165/4
    html() {
      return this.isInt() ? this.n.toString() : `${this.n}/${this.d}`;
    }
    key() {
      return this.toString();
    }
  }

  PT.Frac = Frac;
  PT.F = (x) => Frac.of(x);

  /* Check a user-typed number against the correct value.
     Accepts exact fractions ("3/8"), decimals ("0.375", "0,375"), percents ("37.5%") and e-notation ("3.75e-1").
     Default tolerance is probability-grade (abs 6e-5; relative 5e-4 only when |value|>1). Pass tol for sürekli sonuçlar.
     Returns {ok, parsed:boolean} */
  PT.checkNum = function (userStr, correct, tol) {
    const u = Frac.parse(userStr);
    if (!u) return { ok: false, parsed: false };
    const c = Frac.of(correct);
    if (u.eq(c)) return { ok: true, parsed: true };
    // Olasılık için sıkı tolerans: kullanıcıdan 4 ondalık beklenir (yuvarlama hatası ≤ 0.00005 + göreli 0.0005).
    // 0.004 cevabına "0" GEÇMEZ. Büyük sayılar (sayma sonuçları) tam sayı olduğundan zaten u.eq(c) ile geçer;
    // ondalık cevap gerektiren büyük değerlerde (|c| > 100) göreli bileşen devreye girer.
    // Tam sayı cevap (sayma problemleri vb.) ve tol verilmediyse: yalnızca birebir eşitlik kabul edilir.
    if (tol == null && c.isInt()) return { ok: false, parsed: true };
    const cn = c.toNumber();
    const t = tol != null ? tol : 0.00006 + 0.0005 * Math.abs(cn) * (Math.abs(cn) > 1 ? 1 : 0);
    return { ok: Math.abs(u.toNumber() - cn) <= t, parsed: true };
  };
})();
