/* Six Sigma Green Belt Toolkit - shared library (no dependencies) */
(function (global) {
  'use strict';
  const ROOT = new URL('../', document.currentScript.src).href;

  /* ------------------------------------------------------------------ registry */
  const PHASES = {
    def: { name: 'Define', color: 'var(--def)', q: 'What problem are we solving, for whom, and is it worth it?' },
    mea: { name: 'Measure', color: 'var(--mea)', q: 'How is the process performing today, and can we trust the data?' },
    ana: { name: 'Analyze', color: 'var(--ana)', q: 'What are the verified root causes of the gap?' },
    imp: { name: 'Improve', color: 'var(--imp)', q: 'Which solutions fix the causes and are proven in a pilot?' },
    con: { name: 'Control', color: 'var(--con)', q: 'How do we hold the gain after we leave?' },
    ref: { name: 'Reference', color: 'var(--gen)', q: 'Quick lookups and exam preparation.' }
  };
  const TOOLS = [
    { id: 'charter', phase: 'def', title: 'Project Charter', desc: 'Problem, goal, scope, team, milestones, risks. Print-ready.' },
    { id: 'project-selection', phase: 'def', title: 'Project Selection Matrix', desc: 'Score candidate projects on impact, effort and strategic fit.' },
    { id: 'sipoc', phase: 'def', title: 'SIPOC Builder', desc: 'Suppliers, inputs, process, outputs, customers on one page.' },
    { id: 'voc-ctq', phase: 'def', title: 'VOC to CTQ Translator', desc: 'Turn customer words into measurable CTQ specs with Kano class.' },
    { id: 'sigma-calculator', phase: 'mea', title: 'Sigma / DPMO / RTY Calculator', desc: 'DPU, DPO, DPMO, yield, sigma level, rolled throughput yield.' },
    { id: 'sampling', phase: 'mea', title: 'Sample Size & Data Collection Plan', desc: 'How many samples, plus a ready data collection plan.' },
    { id: 'msa', phase: 'mea', title: 'Gage R&R (MSA)', desc: 'Average and range Gage R&R with %GRR, ndc and verdict.' },
    { id: 'data-explorer', phase: 'mea', title: 'Data Explorer', desc: 'Descriptive stats, histogram, run chart, normality test.' },
    { id: 'capability', phase: 'mea', title: 'Process Capability', desc: 'Cp, Cpk, Pp, Ppk, ppm and sigma level against spec limits.' },
    { id: 'lean-calculators', phase: 'mea', title: 'Lean Calculators', desc: 'Takt, PCE, Little\'s Law, OEE, COPQ, payback and NPV.' },
    { id: 'pareto', phase: 'ana', title: 'Pareto Chart', desc: 'Rank causes or defects and find the vital few.' },
    { id: 'root-cause', phase: 'ana', title: 'Fishbone + 5 Whys', desc: 'Structured cause brainstorming and drill-down to root cause.' },
    { id: 'hypothesis', phase: 'ana', title: 'Hypothesis Tests', desc: 'Test picker plus t, 2-sample t, paired, proportion, ANOVA, F, chi-square.' },
    { id: 'regression', phase: 'ana', title: 'Correlation & Regression', desc: 'Scatter, r, R squared, equation, p-value and prediction.' },
    { id: 'fmea', phase: 'ana', title: 'FMEA', desc: 'Failure modes ranked by RPN with action tracking.' },
    { id: 'doe', phase: 'imp', title: 'DOE (2-level factorial)', desc: 'Full factorial 2 to 3 factors: effects, interactions, best settings.' },
    { id: 'solution-matrix', phase: 'imp', title: 'Solution Selection Matrix', desc: 'Weighted criteria scoring and effort/impact view.' },
    { id: 'control-charts', phase: 'con', title: 'Control Charts', desc: 'I-MR, Xbar-R, Xbar-S, p, np, c, u with out-of-control rules.' },
    { id: 'control-plan', phase: 'con', title: 'Control Plan', desc: 'Who checks what, how often, and the reaction plan.' },
    { id: 'dmaic-gates', phase: 'ref', title: 'DMAIC Tollgate Checklists', desc: 'Pass/fail gate review for each phase, saved in your browser.' }
  ];
  const byId = id => TOOLS.find(t => t.id === id);
  const toolUrl = id => ROOT + 'tools/' + id + '.html';

  /* ------------------------------------------------------------------ math */
  const sum = a => a.reduce((x, y) => x + y, 0);
  const mean = a => sum(a) / a.length;
  const variance = (a, ddof = 1) => { const m = mean(a); return sum(a.map(x => (x - m) ** 2)) / (a.length - ddof); };
  const sd = a => Math.sqrt(variance(a));
  const quantile = (a, p) => { const s = [...a].sort((x, y) => x - y); const h = (s.length - 1) * p; const lo = Math.floor(h); return s[lo] + (h - lo) * ((s[lo + 1] ?? s[lo]) - s[lo]); };
  const median = a => quantile(a, .5);

  function erfcc(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  const normCdf = z => 0.5 * erfcc(-z / Math.SQRT2);
  function normInv(p) {
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    const pl = 0.02425; let q, r;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  function lgamma(x) {
    const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015;
    for (let j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betacf(a, b, x) {
    const FP = 1e-30; let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function igam(a, x) {
    if (x <= 0) return 0; const gln = lgamma(a);
    if (x < a + 1) { let ap = a, del = 1 / a, s = del; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 1e-13) break; } return s * Math.exp(-x + a * Math.log(x) - gln); }
    let b = x + 1 - a, c = 1 / 1e-30, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-30) d = 1e-30; c = b + an / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-13) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - gln) * h;
  }
  const tCdf = (t, df) => { const p = 0.5 * ibeta(df / (df + t * t), df / 2, 0.5); return t > 0 ? 1 - p : p; };
  const fCdf = (f, d1, d2) => f <= 0 ? 0 : ibeta(d1 * f / (d1 * f + d2), d1 / 2, d2 / 2);
  const chi2Cdf = (x, k) => igam(k / 2, x / 2);
  function bisect(cdf, p, lo, hi) { for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (cdf(mid) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; }
  const tInv = (p, df) => bisect(x => tCdf(x, df), p, -1e3, 1e3);
  const fInv = (p, d1, d2) => bisect(x => fCdf(x, d1, d2), p, 0, 1e4);
  const chi2Inv = (p, k) => bisect(x => chi2Cdf(x, k), p, 0, 1e4);

  function adNormality(data) {
    const n = data.length; if (n < 8) return null;
    const m = mean(data), s = sd(data); if (!s) return null;
    const z = [...data].sort((a, b) => a - b).map(x => normCdf((x - m) / s));
    const cl = v => Math.min(Math.max(v, 1e-12), 1 - 1e-12);
    let S = 0; for (let i = 0; i < n; i++) S += (2 * i + 1) * (Math.log(cl(z[i])) + Math.log(1 - cl(z[n - 1 - i])));
    const A2 = -n - S / n, A = A2 * (1 + 0.75 / n + 2.25 / (n * n));
    let p;
    if (A >= 0.6) p = Math.exp(1.2937 - 5.709 * A + 0.0186 * A * A);
    else if (A > 0.34) p = Math.exp(0.9177 - 4.279 * A - 1.38 * A * A);
    else if (A > 0.2) p = 1 - Math.exp(-8.318 + 42.796 * A - 59.938 * A * A);
    else p = 1 - Math.exp(-13.436 + 101.14 * A - 223.73 * A * A);
    return { A, p: Math.min(1, Math.max(0, p)) };
  }
  function linreg(x, y) {
    const n = x.length, mx = mean(x), my = mean(y);
    let sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
    const b = sxy / sxx, a = my - b * mx, r = sxy / Math.sqrt(sxx * syy), r2 = r * r;
    const sse = syy - b * sxy, se = Math.sqrt(sse / (n - 2)), seb = se / Math.sqrt(sxx);
    const t = b / seb, p = 2 * (1 - tCdf(Math.abs(t), n - 2));
    return { n, a, b, r, r2, se, seb, t, p, mx, sxx, predict: v => a + b * v };
  }
  // control chart constants, indexed by subgroup size n (n = 2..10)
  const CC = {
    A2: [0, 0, 1.880, 1.023, 0.729, 0.577, 0.483, 0.419, 0.373, 0.337, 0.308],
    D3: [0, 0, 0, 0, 0, 0, 0, 0.076, 0.136, 0.184, 0.223],
    D4: [0, 0, 3.267, 2.574, 2.282, 2.114, 2.004, 1.924, 1.864, 1.816, 1.777],
    d2: [0, 0, 1.128, 1.693, 2.059, 2.326, 2.534, 2.704, 2.847, 2.970, 3.078],
    A3: [0, 0, 2.659, 1.954, 1.628, 1.427, 1.287, 1.182, 1.099, 1.032, 0.975],
    B3: [0, 0, 0, 0, 0, 0, 0.030, 0.118, 0.185, 0.239, 0.284],
    B4: [0, 0, 3.267, 2.568, 2.266, 2.089, 1.970, 1.882, 1.815, 1.761, 1.716],
    c4: [0, 0, 0.7979, 0.8862, 0.9213, 0.9400, 0.9515, 0.9594, 0.9650, 0.9693, 0.9727]
  };

  /* ------------------------------------------------------------------ helpers */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in (attrs || {})) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else if (k === 'html') e.innerHTML = attrs[k]; else e.setAttribute(k, attrs[k]); }
    kids.flat().forEach(c => e.append(c.nodeType ? c : document.createTextNode(c)));
    return e;
  }
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function nums(text) { return String(text || '').split(/[\s,;]+/).map(Number).filter((v, i, a) => Number.isFinite(v) && String(text).trim() !== ''); }
  function numsStrict(text) { return String(text || '').split(/[\s,;]+/).filter(s => s !== '').map(Number).filter(Number.isFinite); }
  function matrix(text) { return String(text || '').split(/\n/).map(l => l.split(/[\s,;\t]+/).filter(s => s !== '').map(Number).filter(Number.isFinite)).filter(r => r.length); }
  const fmt = (x, d = 3) => (x === null || x === undefined || !Number.isFinite(x)) ? '-' : (Math.abs(x) >= 1e6 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(2) : (+x.toFixed(d)).toString();
  const fmtP = p => p < 0.0001 ? '< 0.0001' : p.toFixed(4);
  const kpi = (label, value, cls = '') => `<div class="kpi ${cls}"><b>${value}</b><span>${label}</span></div>`;
  const verdict = (cls, text) => `<div class="verdict ${cls}">${text}</div>`;

  /* local persistence */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('sssgb:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('sssgb:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  // auto-save all inputs that have an id on this page
  function persist(page) {
    const key = 'form:' + page;
    const saved = store.get(key, {});
    const els = $$('input[id],select[id],textarea[id]').filter(e => e.type !== 'file' && e.type !== 'button');
    els.forEach(e => { if (saved[e.id] !== undefined) { e.type === 'checkbox' ? e.checked = saved[e.id] : e.value = saved[e.id]; } });
    const save = () => { const o = {}; els.forEach(e => o[e.id] = e.type === 'checkbox' ? e.checked : e.value); store.set(key, o); };
    els.forEach(e => e.addEventListener('input', save)); els.forEach(e => e.addEventListener('change', save));
    return { save, els, clear() { store.set(key, {}); } };
  }
  function download(name, text, type = 'text/plain') {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove();
  }
  const toCSV = rows => rows.map(r => r.map(c => { const s = String(c ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');

  /* editable table: Tbl(host,{key,cols,rows,onChange}) cols:{k,label,type,options,calc,w,ph} */
  function Tbl(host, o) {
    let data = store.get('tbl:' + o.key, null) || JSON.parse(JSON.stringify(o.rows || []));
    const blank = () => { const r = {}; o.cols.forEach(c => r[c.k] = c.type === 'num' ? '' : (c.def ?? '')); return r; };
    function recalc() { $$('[data-calc]', host).forEach(s => { const [ri, ck] = s.dataset.calc.split('|'); const col = o.cols.find(c => c.k === ck); s.textContent = col.calc(data[ri], data); }); }
    function changed() { store.set('tbl:' + o.key, data); recalc(); o.onChange && o.onChange(data); }
    function render() {
      host.innerHTML = '';
      const t = h('table'), head = h('tr'); o.cols.forEach(c => head.append(h('th', { style: c.w ? 'width:' + c.w : '' }, c.label))); head.append(h('th', { style: 'width:34px' }, '')); t.append(h('thead', {}, head));
      const tb = h('tbody');
      data.forEach((row, ri) => {
        const tr = h('tr');
        o.cols.forEach(c => {
          const td = h('td');
          if (c.calc) { td.append(h('span', { 'data-calc': ri + '|' + c.k, class: 'r-calc' }, c.calc(row, data))); }
          else {
            let inp;
            if (c.type === 'select') { inp = h('select', {}, ...c.options.map(op => h('option', { value: op }, op))); inp.value = row[c.k] ?? c.options[0]; }
            else if (c.type === 'area') { inp = h('textarea', { placeholder: c.ph || '' }); inp.value = row[c.k] ?? ''; }
            else { inp = h('input', { type: c.type === 'num' ? 'number' : 'text', step: 'any', placeholder: c.ph || '' }); inp.value = row[c.k] ?? ''; }
            inp.addEventListener('input', () => { row[c.k] = c.type === 'num' ? (inp.value === '' ? '' : +inp.value) : inp.value; changed(); });
            td.append(inp);
          }
          tr.append(td);
        });
        tr.append(h('td', {}, h('button', { class: 'sm noprint', title: 'Delete row', onclick: () => { data.splice(ri, 1); render(); changed(); } }, '×')));
        tb.append(tr);
      });
      t.append(tb); host.append(h('div', { class: 'tblwrap' }, t));
      host.append(h('div', { class: 'row noprint', style: 'margin-top:8px' },
        h('button', { class: 'sm', onclick: () => { data.push(blank()); render(); changed(); } }, '+ Add row'),
        h('button', { class: 'sm', onclick: () => { if (confirm('Clear this table?')) { data = []; render(); changed(); } } }, 'Clear'),
        h('button', { class: 'sm', onclick: () => download(o.key + '.csv', toCSV([o.cols.map(c => c.label), ...data.map(r => o.cols.map(c => c.calc ? c.calc(r, data) : r[c.k]))]), 'text/csv') }, 'Export CSV')));
      recalc();
    }
    render();
    return { get: () => data, set: d => { data = d; render(); changed(); }, render, reset: () => { data = JSON.parse(JSON.stringify(o.rows || [])); render(); changed(); } };
  }

  /* ------------------------------------------------------------------ charts */
  function ticks(min, max, n = 5) {
    if (min === max) { min -= 1; max += 1; }
    const span = max - min, s0 = span / n, mag = 10 ** Math.floor(Math.log10(s0)), norm = s0 / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, out = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
    return out;
  }
  function tf(t) { const st = Math.abs((t[1] ?? 1) - t[0]) || 1; const d = Math.min(8, Math.max(0, Math.ceil(-Math.log10(st) + 1e-9))); return v => Math.abs(v) < st * 1e-9 ? '0' : v.toFixed(d); }
  function frame(o) {
    const W = o.w || 720, H = o.h || 320, m = { l: 54, r: o.r2 ? 46 : 16, t: o.title ? 28 : 14, b: o.xlabel ? 46 : 32 };
    const yt = ticks(o.ymin, o.ymax), yf = tf(yt), y0 = yt[0], y1 = yt[yt.length - 1];
    const sx = v => m.l + (v - o.xmin) / ((o.xmax - o.xmin) || 1) * (W - m.l - m.r);
    const sy = v => H - m.b - (v - y0) / ((y1 - y0) || 1) * (H - m.t - m.b);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || 'chart')}">`;
    if (o.title) s += `<text x="${W / 2}" y="16" text-anchor="middle" style="font-weight:600;font-size:13px">${esc(o.title)}</text>`;
    yt.forEach(v => { s += `<line class="gridl" x1="${m.l}" x2="${W - m.r}" y1="${sy(v)}" y2="${sy(v)}"/><text x="${m.l - 6}" y="${sy(v) + 4}" text-anchor="end">${yf(v)}</text>`; });
    s += `<line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}"/><line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
    if (o.xlabel) s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle">${esc(o.xlabel)}</text>`;
    if (o.ylabel) s += `<text transform="rotate(-90)" x="${-(H - m.b + m.t) / 2}" y="12" text-anchor="middle">${esc(o.ylabel)}</text>`;
    return { W, H, m, sx, sy, y0, y1, s, close: () => s + '</svg>' };
  }
  const COL = { main: '#2563eb', bad: '#dc2626', ok: '#16a34a', warn: '#d97706', mute: '#94a3b8' };

  function lineChart(o) {
    const y = o.y, n = y.length;
    const lines = (o.lines || []);
    let all = [...y]; (o.hlines || []).forEach(l => all.push(l.y)); lines.forEach(l => l.y.forEach(v => Number.isFinite(v) && all.push(v)));
    const f = frame({ ...o, xmin: 1, xmax: Math.max(n, 2), ymin: o.ymin ?? Math.min(...all), ymax: o.ymax ?? Math.max(...all) });
    let s = f.s;
    (o.hlines || []).forEach(l => { s += `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${f.sy(l.y)}" y2="${f.sy(l.y)}" stroke="${l.color || COL.mute}" stroke-width="1.3" ${l.dash === false ? '' : 'stroke-dasharray="6 4"'}/><text x="${f.W - f.m.r - 2}" y="${f.sy(l.y) - 3}" text-anchor="end" style="fill:${l.color || COL.mute}">${esc(l.label || '')} ${+l.y.toPrecision(4)}</text>`; });
    lines.forEach(l => { let d = ''; l.y.forEach((v, i) => { if (Number.isFinite(v)) d += (d ? 'L' : 'M') + f.sx(i + 1) + ' ' + f.sy(v); }); s += `<path d="${d}" fill="none" stroke="${l.color || COL.mute}" stroke-width="1.3" stroke-dasharray="6 4"/>`; });
    s += `<path d="${y.map((v, i) => (i ? 'L' : 'M') + f.sx(i + 1) + ' ' + f.sy(v)).join('')}" fill="none" stroke="${COL.main}" stroke-width="1.6"/>`;
    const flags = o.flags || new Set();
    y.forEach((v, i) => { s += `<circle cx="${f.sx(i + 1)}" cy="${f.sy(v)}" r="${flags.has(i) ? 5 : 3}" fill="${flags.has(i) ? COL.bad : COL.main}"><title>#${i + 1}: ${+v.toPrecision(5)}</title></circle>`; });
    const step = Math.max(1, Math.ceil(n / 15)); for (let i = 0; i < n; i += step) s += `<text x="${f.sx(i + 1)}" y="${f.H - f.m.b + 14}" text-anchor="middle">${(o.xticks && o.xticks[i]) ?? i + 1}</text>`;
    return s + '</svg>';
  }
  function barChart(o) { // o.labels,o.values,o.cum (bool, pareto), o.colors
    const n = o.values.length, tot = sum(o.values.map(Math.abs)); const vmin = Math.min(0, ...o.values), vmax = Math.max(...o.values);
    const f = frame({ ...o, xmin: 0, xmax: n, ymin: vmin, ymax: vmax, r2: o.cum });
    let s = f.s; const bw = (f.W - f.m.l - f.m.r) / n * 0.7;
    o.values.forEach((v, i) => { const x = f.sx(i + 0.5) - bw / 2, y0 = f.sy(0), y1 = f.sy(v); s += `<rect x="${x}" y="${Math.min(y0, y1)}" width="${bw}" height="${Math.abs(y0 - y1)}" fill="${(o.colors && o.colors[i]) || COL.main}"><title>${esc(o.labels[i])}: ${+v.toPrecision(5)}</title></rect>`; const lab = String(o.labels[i]); s += `<text x="${f.sx(i + 0.5)}" y="${f.H - f.m.b + 13}" text-anchor="middle">${esc(lab.length > 12 ? lab.slice(0, 11) + '…' : lab)}</text>`; });
    if (o.cum) {
      let c = 0; const pts = o.values.map((v, i) => { c += v; return [f.sx(i + 0.5), f.m.t + (1 - c / tot) * (f.H - f.m.t - f.m.b)]; });
      s += `<path d="M${f.sx(0)} ${f.sy(0)}L` + pts.map(p => p.join(' ')).join('L') + `" fill="none" stroke="${COL.warn}" stroke-width="2"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${COL.warn}"/>`).join('');
      [0, 20, 40, 60, 80, 100].forEach(p => { s += `<text x="${f.W - f.m.r + 6}" y="${f.m.t + (1 - p / 100) * (f.H - f.m.t - f.m.b) + 4}">${p}%</text>`; });
      const y80 = f.m.t + 0.2 * (f.H - f.m.t - f.m.b); s += `<line x1="${f.m.l}" x2="${f.W - f.m.r}" y1="${y80}" y2="${y80}" stroke="${COL.warn}" stroke-dasharray="3 4" opacity=".6"/>`;
    }
    return s + '</svg>';
  }
  function histChart(o) { // data, bins, lsl, usl, target, curve
    const d = o.data, mn = Math.min(...d), mx = Math.max(...d); let k = o.bins || Math.max(5, Math.min(30, Math.ceil(Math.sqrt(d.length))));
    let lo = mn, hi = mx; [o.lsl, o.usl].forEach(v => { if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } });
    const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad; const bw = (mx - mn) / k || 1; const e0 = mn - 0.0001; const cnt = Array(k).fill(0);
    d.forEach(v => { let i = Math.floor((v - e0) / bw); i = Math.min(Math.max(i, 0), k - 1); cnt[i]++; });
    const m = mean(d), s = sd(d); const dens = x => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI)) * d.length * bw;
    const ymax = Math.max(...cnt, o.curve && s ? dens(m) : 0);
    const f = frame({ ...o, xmin: lo, xmax: hi, ymin: 0, ymax });
    let g = f.s; const xa = ticks(lo, hi, 8), xf = tf(xa); xa.filter(v => v >= lo && v <= hi).forEach(v => g += `<text x="${f.sx(v)}" y="${f.H - f.m.b + 14}" text-anchor="middle">${xf(v)}</text>`);
    cnt.forEach((c, i) => { const x0 = f.sx(mn + i * bw), x1 = f.sx(mn + (i + 1) * bw); g += `<rect x="${x0 + 1}" y="${f.sy(c)}" width="${Math.max(1, x1 - x0 - 2)}" height="${f.sy(0) - f.sy(c)}" fill="${COL.main}" opacity=".75"><title>${c} in [${+(mn + i * bw).toPrecision(4)}, ${+(mn + (i + 1) * bw).toPrecision(4)}]</title></rect>`; });
    if (o.curve && s) { let p = ''; for (let i = 0; i <= 100; i++) { const x = lo + (hi - lo) * i / 100; p += (i ? 'L' : 'M') + f.sx(x) + ' ' + f.sy(dens(x)); } g += `<path d="${p}" fill="none" stroke="${COL.warn}" stroke-width="2"/>`; }
    [['LSL', o.lsl, COL.bad], ['Target', o.target, COL.ok], ['USL', o.usl, COL.bad]].forEach(([n, v, c]) => { if (Number.isFinite(v)) g += `<line x1="${f.sx(v)}" x2="${f.sx(v)}" y1="${f.m.t}" y2="${f.sy(0)}" stroke="${c}" stroke-width="2" stroke-dasharray="6 4"/><text x="${f.sx(v)}" y="${f.m.t + 10}" text-anchor="middle" style="fill:${c};font-weight:700">${n}</text>`; });
    return g + '</svg>';
  }
  function scatterChart(o) {
    const x = o.x, y = o.y; const px = (Math.max(...x) - Math.min(...x)) * .05 || 1, py = (Math.max(...y) - Math.min(...y)) * .05 || 1;
    const f = frame({ ...o, xmin: Math.min(...x) - px, xmax: Math.max(...x) + px, ymin: Math.min(...y) - py, ymax: Math.max(...y) + py });
    let s = f.s; const xa = ticks(Math.min(...x) - px, Math.max(...x) + px, 6), xf = tf(xa); xa.forEach(v => { if (v >= Math.min(...x) - px && v <= Math.max(...x) + px) s += `<text x="${f.sx(v)}" y="${f.H - f.m.b + 14}" text-anchor="middle">${xf(v)}</text>`; });
    if (o.fit) { const xa = Math.min(...x) - px, xb = Math.max(...x) + px; s += `<line x1="${f.sx(xa)}" y1="${f.sy(o.fit.predict(xa))}" x2="${f.sx(xb)}" y2="${f.sy(o.fit.predict(xb))}" stroke="${COL.warn}" stroke-width="2"/>`; }
    x.forEach((v, i) => s += `<circle cx="${f.sx(v)}" cy="${f.sy(y[i])}" r="4" fill="${COL.main}" opacity=".8"><title>(${v}, ${y[i]})</title></circle>`);
    return s + '</svg>';
  }

  /* ------------------------------------------------------------------ page chrome */
  function chrome(toolId) {
    const t = byId(toolId), ph = t ? PHASES[t.phase] : PHASES.ref;
    if (t) document.body.classList.add('phase-' + t.phase);
    const hd = h('header', { class: 'top' }, h('div', { class: 'wrap' },
      h('a', { class: 'brand', href: ROOT + 'index.html' }, 'Six Sigma Green Belt ', h('span', {}, 'Toolkit')),
      t ? h('span', { class: 'chip' }, ph.name) : '', h('span', { class: 'spacer' }),
      h('a', { class: 'small', href: ROOT + 'index.html#tools' }, 'All tools'),
      h('a', { class: 'small', href: ROOT + 'exam/index.html' }, 'Exam prep')));
    document.body.prepend(hd);
    const i = TOOLS.findIndex(x => x.id === toolId);
    const main = $('main') || document.body;
    if (i >= 0) {
      const prev = TOOLS[i - 1], next = TOOLS[i + 1];
      main.append(h('div', { class: 'pager noprint' },
        prev ? h('a', { class: 'btn', href: toolUrl(prev.id) }, '← ' + prev.title) : h('span'),
        next ? h('a', { class: 'btn primary', href: toolUrl(next.id) }, next.title + ' →') : h('span')));
    }
    document.body.append(h('footer', {}, h('div', { class: 'wrap' }, 'Runs fully in your browser. Nothing is uploaded; entries are saved only on this device. Verify critical decisions with your Master Black Belt / Quality lead.')));
  }
  function howto(el, steps) { el.innerHTML = '<ol class="steps">' + steps.map(s => `<li>${s}</li>`).join('') + '</ol>'; }
  function printBtn() { return h('button', { class: 'noprint', onclick: () => window.print() }, 'Print / Save PDF'); }

  global.SS = { ROOT, PHASES, TOOLS, byId, toolUrl, sum, mean, variance, sd, median, quantile, normCdf, normInv, tCdf, fCdf, chi2Cdf, tInv, fInv, chi2Inv, adNormality, linreg, CC, $, $$, h, esc, nums: numsStrict, matrix, fmt, fmtP, kpi, verdict, store, persist, download, toCSV, Tbl, charts: { line: lineChart, bars: barChart, hist: histChart, scatter: scatterChart, ticks, COL }, chrome, howto, printBtn };
})(window);
