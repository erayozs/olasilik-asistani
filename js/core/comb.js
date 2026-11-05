/* Combinatorics helpers (BigInt, exact). Loaded after frac.js.
   PT.comb.fact(n)            n!                      -> BigInt
   PT.comb.C(n, k)            "n choose k" (0 if k<0 or k>n)
   PT.comb.P(n, k)            n!/(n-k)!  (k-permutations)
   PT.comb.multinomial(n, ks) n!/(k1!k2!…kr!)  (Σki must equal n)
   PT.comb.pow(b, e)          b^e
   PT.comb.compositions(n, r) # of nonneg integer solutions of x1+…+xr = n  = C(n+r-1, r-1)
   PT.comb.positive(n, r)     # of positive integer solutions of x1+…+xr = n = C(n-1, r-1)
   PT.comb.fmt(bigint)        "362,880" (Ross/notlardaki gibi binlik virgüllü gösterim, HTML güvenli)
   PT.comb.frac(a, b)         Frac(a/b) — BigInt|number argümanlar
   PT.comb.enumSubsets(n,k,fn)   {1..n} içindeki k-elemanlı alt kümeleri gezer (test/enumerasyon için), fn(arrayOfIndices)
   PT.comb.enumPerms(arr, fn)    arr'ın tüm permütasyonlarını gezer (küçük n için!) */
(function () {
  const PT = window.PT;
  const B = (x) => (typeof x === 'bigint' ? x : BigInt(x));
  const fact = (n) => {
    n = B(n);
    if (n < 0n) throw new Error('fact(<0)');
    let r = 1n;
    for (let i = 2n; i <= n; i++) r *= i;
    return r;
  };
  const C = (n, k) => {
    n = B(n); k = B(k);
    if (k < 0n || k > n || n < 0n) return 0n;
    if (k > n - k) k = n - k;
    let r = 1n;
    for (let i = 1n; i <= k; i++) r = (r * (n - k + i)) / i;
    return r;
  };
  const P = (n, k) => {
    n = B(n); k = B(k);
    if (k < 0n || k > n) return 0n;
    let r = 1n;
    for (let i = 0n; i < k; i++) r *= n - i;
    return r;
  };
  const multinomial = (n, ks) => {
    n = B(n);
    const s = ks.reduce((a, b) => a + B(b), 0n);
    if (s !== n) throw new Error('multinomial: sum(ks) != n');
    let r = fact(n);
    for (const k of ks) r /= fact(k);
    return r;
  };
  const pow = (b, e) => B(b) ** B(e);
  const fmt = (x) => B(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const enumSubsets = (n, k, fn) => {
    const cur = [];
    (function rec(start) {
      if (cur.length === k) return fn(cur.slice());
      for (let i = start; i < n; i++) { cur.push(i); rec(i + 1); cur.pop(); }
    })(0);
  };
  const enumPerms = (arr, fn) => {
    const a = arr.slice();
    (function rec(i) {
      if (i === a.length) return fn(a.slice());
      for (let j = i; j < a.length; j++) { [a[i], a[j]] = [a[j], a[i]]; rec(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    })(0);
  };
  PT.comb = {
    fact, C, P, multinomial, pow, fmt, enumSubsets, enumPerms,
    compositions: (n, r) => C(B(n) + B(r) - 1n, B(r) - 1n),
    positive: (n, r) => C(B(n) - 1n, B(r) - 1n),
    frac: (a, b) => new PT.Frac(B(a), B(b)),
  };
})();
