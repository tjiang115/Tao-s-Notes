/*
  Shared helpers for the linear algebra pages.
  - Frac: exact fractions (BigInt), so steps show 1/3 rather than 0.3333
  - MX.setup: size picker, example buttons, matrix inputs, decimal toggle
  - MX.mat: draws a matrix (optionally augmented, with highlighted rows)
  - MX.reduce: row reduction that records every row operation
  - MX.steps: draws a list of recorded row operations
*/
const MX = (() => {
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };

  class Frac {
    constructor(n, d = 1n) {
      if (d === 0n) throw new Error("Division by zero");
      if (d < 0n) { n = -n; d = -d; }
      const g = gcd(n, d) || 1n;
      this.n = n / g; this.d = d / g;
    }
    static of(x) { return x instanceof Frac ? x : Frac.parse(String(x)); }
    static parse(s) {
      s = String(s).trim().replace(/−/g, "-");
      let m = s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
      if (m) return BigInt(m[2]) === 0n ? null : new Frac(BigInt(m[1]), BigInt(m[2]));
      m = s.match(/^([+-]?)(\d*)(?:\.(\d+))?$/);
      if (!m || (m[2] === "" && !m[3])) return null;
      const dec = m[3] || "";
      const n = BigInt((m[2] || "0") + dec) * (m[1] === "-" ? -1n : 1n);
      return new Frac(n, 10n ** BigInt(dec.length));
    }
    add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
    div(o) { return new Frac(this.n * o.d, this.d * o.n); }
    neg() { return new Frac(-this.n, this.d); }
    abs() { return new Frac(this.n < 0n ? -this.n : this.n, this.d); }
    isZero() { return this.n === 0n; }
    isOne() { return this.n === 1n && this.d === 1n; }
    isNeg() { return this.n < 0n; }
    num() { return Number(this.n) / Number(this.d); }
  }
  const ZERO = new Frac(0n), ONE = new Frac(1n);

  let mode = "frac";
  const fmt = x => {
    if (mode === "dec") {
      const r = Math.round(x.num() * 1e4) / 1e4;
      return (r === 0 ? 0 : r).toString().replace("-", "−");
    }
    return (x.d === 1n ? x.n.toString() : `${x.n}/${x.d}`).replace("-", "−");
  };
  const par = x => (x.isNeg() || (mode === "frac" && x.d !== 1n)) ? `(${fmt(x)})` : fmt(x);
  const clone = M => M.map(r => r.slice());
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function mat(M, { aug = null, hl = [] } = {}) {
    return `<table class="mat">` + M.map((r, i) =>
      `<tr${hl.includes(i) ? ' class="hl"' : ""}>` +
      r.map((x, j) => `<td${aug !== null && j === aug ? ' class="sep"' : ""}>${fmt(x)}</td>`).join("") +
      `</tr>`).join("") + `</table>`;
  }

  const R = i => `R${i + 1}`;
  function reduce(M0, ncols, { full = false, normalize = false } = {}) {
    const M = clone(M0), rows = M.length, steps = [], pivots = [];
    let r = 0, swaps = 0;
    for (let c = 0; c < ncols && r < rows; c++) {
      let p = -1;
      for (let i = r; i < rows; i++) if (!M[i][c].isZero()) { p = i; break; }
      if (p < 0) continue;
      if (p !== r) {
        [M[p], M[r]] = [M[r], M[p]]; swaps++;
        const rr = r, pp = p;
        steps.push({ op: () => `${R(rr)} ↔ ${R(pp)}`, why: `Swap rows so the pivot in column ${c + 1} is not zero.`, M: clone(M), hl: [r, p], kind: "swap" });
      }
      if (normalize && !M[r][c].isOne()) {
        const k = M[r][c], rr = r;
        M[r] = M[r].map(x => x.div(k));
        steps.push({ op: () => `${R(rr)} → ${R(rr)} ÷ ${par(k)}`, why: `Divide so the pivot becomes 1.`, M: clone(M), hl: [r], kind: "scale" });
      }
      for (let i = full ? 0 : r + 1; i < rows; i++) {
        if (i === r || M[i][c].isZero()) continue;
        const f = M[i][c].div(M[r][c]);
        M[i] = M[i].map((x, j) => x.sub(f.mul(M[r][j])));
        const rr = r, ii = i;
        steps.push({
          op: () => `${R(ii)} → ${R(ii)} ${f.isNeg() ? "+" : "−"} ${f.abs().isOne() ? "" : par(f.abs()) + "·"}${R(rr)}`,
          why: `Clear the entry in row ${i + 1}, column ${c + 1}.`, M: clone(M), hl: [i], kind: "elim"
        });
      }
      pivots.push([r, c]); r++;
    }
    return { M, steps, swaps, pivots, rank: r };
  }

  function steps(list, aug = null) {
    if (!list.length) return `<p>No row operations needed: the matrix is already in the required form.</p>`;
    return `<div class="ops">` + list.map((s, k) => `
      <div class="rowop">
        <div class="op"><span class="k">${k + 1}</span>${s.op()}</div>
        <div class="why">${s.why}</div>
        ${mat(s.M, { aug, hl: s.hl })}
      </div>`).join("") + `</div>`;
  }

  function det(M) {
    const n = M.length;
    if (n === 1) return M[0][0];
    if (n === 2) return M[0][0].mul(M[1][1]).sub(M[0][1].mul(M[1][0]));
    let s = ZERO;
    for (let j = 0; j < n; j++) {
      if (M[0][j].isZero()) continue;
      const t = M[0][j].mul(det(minor(M, 0, j)));
      s = j % 2 ? s.sub(t) : s.add(t);
    }
    return s;
  }
  const minor = (M, r, c) => M.filter((_, i) => i !== r).map(row => row.filter((_, j) => j !== c));
  const mulMat = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s.add(x.mul(B[k][j])), ZERO)));
  const identity = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? ONE : ZERO));

  function setup(o) {
    const root = o.root;
    let n = o.size;
    root.innerHTML = `
      <div class="btns"><span>Size:</span>${o.sizes.map(s => `<button class="size-btn" data-n="${s}">${s} × ${s}</button>`).join("")}</div>
      <div class="btns mx-presets"></div>
      <div class="matrix-wrap"><span class="m-label">${o.label}</span><div class="mx-box"><div class="mx-head"></div><div class="mx-grid"></div></div></div>
      <div class="err" aria-live="polite"></div>
      <label class="toggle"><input type="checkbox" class="mx-dec"> Show decimals instead of fractions</label>`;
    const grid = root.querySelector(".mx-grid"), head = root.querySelector(".mx-head"), err = root.querySelector(".err");
    let inputs = [];

    function build() {
      const cols = n + (o.aug ? 1 : 0);
      const tmpl = o.aug ? `repeat(${n}, var(--cell)) 2px var(--cell)` : `repeat(${n}, var(--cell))`;
      grid.style.gridTemplateColumns = head.style.gridTemplateColumns = tmpl;
      grid.innerHTML = ""; inputs = [];
      if (o.colLabels) {
        const labs = o.colLabels(n);
        head.innerHTML = labs.map((l, j) => (o.aug && j === n ? "<span></span>" : "") + `<span>${l}</span>`).join("");
      } else head.innerHTML = "";
      for (let i = 0; i < n; i++) for (let j = 0; j < cols; j++) {
        if (o.aug && j === n) grid.appendChild(Object.assign(document.createElement("div"), { className: "bar" }));
        const inp = document.createElement("input");
        inp.type = "text"; inp.inputMode = "decimal";
        inp.setAttribute("aria-label", `Row ${i + 1}, column ${j + 1}`);
        inp.addEventListener("input", update);
        grid.appendChild(inp); inputs.push(inp);
      }
      root.querySelectorAll(".size-btn").forEach(b => b.classList.toggle("on", +b.dataset.n === n));
      root.querySelector(".mx-presets").innerHTML = `<span>Examples:</span>` +
        (o.presets[n] || []).map(([label], k) => `<button data-k="${k}">${label}</button>`).join("") + `<button data-k="rand">Random</button>`;
      root.querySelectorAll(".mx-presets button").forEach(b => b.addEventListener("click", () => {
        if (b.dataset.k === "rand") set(Array.from({ length: n }, () => Array.from({ length: cols }, () => Math.floor(Math.random() * 11) - 5)));
        else set(o.presets[n][+b.dataset.k][1]);
      }));
    }
    function set(M) { M.flat().forEach((v, i) => inputs[i].value = v); update(); }
    function update() {
      const cols = n + (o.aug ? 1 : 0);
      let bad = false;
      const vals = inputs.map(inp => { const f = Frac.parse(inp.value); inp.classList.toggle("bad", !f); if (!f) bad = true; return f; });
      if (bad) { err.textContent = "Enter a number in every cell (whole numbers, decimals like 0.5, or fractions like 2/3)."; return; }
      err.textContent = "";
      const M = Array.from({ length: n }, (_, i) => vals.slice(i * cols, (i + 1) * cols));
      try { o.onChange(M, n); } catch (e) { err.textContent = "Something went wrong with this matrix: " + e.message; }
    }
    root.querySelectorAll(".size-btn").forEach(b => b.addEventListener("click", () => {
      n = +b.dataset.n; build(); set(o.presets[n][0][1]);
    }));
    root.querySelector(".mx-dec").addEventListener("change", e => { mode = e.target.checked ? "dec" : "frac"; update(); });
    build(); set(o.presets[n][0][1]);
  }

  return { Frac, ZERO, ONE, fmt, par, mat, reduce, steps, det, minor, mulMat, identity, setup, esc };
})();
