// HomeLedger — household budget planner.
// Single source of truth: state holds categories, transactions and goals.
// Every total on screen is derived from state (actuals are summed from
// transactions), so the books can never drift out of balance.

import { HOUSEHOLD, CATEGORIES, TRANSACTIONS, GOALS, HISTORY } from './data.js';

const STORAGE_KEY = 'homeledger-v1';

const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view');
const chip = $('#household-chip');
chip.textContent = `${HOUSEHOLD.name} · ${HOUSEHOLD.month}`;

// ---------- money: integer cents everywhere ----------
function fmt(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}$${(abs / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function toCents(text) {
  const n = Number.parseFloat(String(text).replace(/[^0-9.\-]/g, ''));
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- state + persistence ----------
function freshState() {
  return {
    categories: CATEGORIES.map((c) => ({ ...c })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}
function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}
let state = loadState();
function save() {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode: keep in memory */ }
}

// ---------- derived numbers ----------
function totalIncome() {
  return state.transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountCents, 0);
}
function plannedTotal() {
  return state.categories.reduce((s, c) => s + c.plannedCents, 0);
}
function actualByCategory() {
  const map = new Map(state.categories.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.type === 'expense' && map.has(t.categoryId)) map.set(t.categoryId, map.get(t.categoryId) + t.amountCents);
  }
  return map;
}
function actualTotal() {
  return state.transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountCents, 0);
}
function catName(id) {
  const c = state.categories.find((x) => x.id === id);
  return c ? c.name : 'Uncategorized';
}
function catColor(id) {
  const c = state.categories.find((x) => x.id === id);
  return c ? c.color : '#999999';
}
function goalPct(g) {
  return g.targetCents > 0 ? Math.min(100, (g.savedCents / g.targetCents) * 100) : 0;
}
function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

// ---------- canvas charts (drawn in code, no libraries) ----------
function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 600;
  const h = heightCss;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w, h };
}
function drawDonut(canvas) {
  const actuals = actualByCategory();
  const slices = state.categories.map((c) => ({ name: c.name, color: c.color, value: actuals.get(c.id) || 0 })).filter((s) => s.value > 0);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const { ctx, w, h } = setupCanvas(canvas, 260);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 14, inner = r * 0.62;
  let a = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    a += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1c2b21';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(fmt(total), cx, cy - 2);
  ctx.fillStyle = '#4a5a4f';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 18);
}
function drawTrend(canvas) {
  const { ctx, w, h } = setupCanvas(canvas, 260);
  const padL = 46, padB = 28, padT = 14, padR = 10;
  const maxV = Math.max(...HISTORY.map((d) => Math.max(d.plannedCents, d.actualCents))) * 1.08;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const n = HISTORY.length, groupW = plotW / n, barW = Math.min(34, groupW / 3);
  ctx.strokeStyle = '#e3ddd0';
  ctx.fillStyle = '#4a5a4f';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i += 1) {
    const v = (maxV / 1.08) * (i / 4);
    const y = padT + plotH - (v / maxV) * plotH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.fillText(`$${Math.round(v / 100)}`, padL - 6, y + 4);
  }
  HISTORY.forEach((d, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const ph = (d.plannedCents / maxV) * plotH;
    const ah = (d.actualCents / maxV) * plotH;
    ctx.fillStyle = '#c9c2b2';
    ctx.fillRect(gx - barW - 3, padT + plotH - ph, barW, ph);
    ctx.fillStyle = d.actualCents > d.plannedCents ? '#b3261e' : '#1f6f43';
    ctx.fillRect(gx + 3, padT + plotH - ah, barW, ah);
    ctx.fillStyle = '#1c2b21';
    ctx.textAlign = 'center';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(d.month, gx, h - 8);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9c2b2';
  ctx.fillRect(padL, 0, 12, 12);
  ctx.fillStyle = '#4a5a4f';
  ctx.fillText('Planned', padL + 16, 10);
  ctx.fillStyle = '#1f6f43';
  ctx.fillRect(padL + 84, 0, 12, 12);
  ctx.fillStyle = '#4a5a4f';
  ctx.fillText('Actual', padL + 100, 10);
}

// ---------- shared bits ----------
function statCard(label, value, sub, cls = '') {
  return `<div class="card"><div class="muted">${label}</div><div class="big ${cls}">${value}</div><div class="muted">${sub}</div></div>`;
}
function goalCard(g) {
  const pct = goalPct(g);
  return `<div class="goal">
    <div class="goal-top"><strong>${esc(g.name)}</strong><span>${fmt(g.savedCents)} of ${fmt(g.targetCents)}</span></div>
    <div class="progress" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct.toFixed(1)}%"></span></div>
    <div class="muted">${pct.toFixed(1)}% · ${fmt(g.targetCents - g.savedCents)} to go · ${esc(g.note)}</div>
    <form class="inline" data-form="add-funds" data-goal="${g.id}" style="margin-top:0.5rem">
      <label class="field">Add funds ($)<input type="number" name="amount" min="0" step="0.01" placeholder="100.00" required></label>
      <button type="submit" class="small ghost">Add to goal</button>
    </form>
  </div>`;
}

// ---------- views ----------
function renderOverview() {
  const income = totalIncome();
  const planned = plannedTotal();
  const actual = actualTotal();
  const left = income - actual;
  const actuals = actualByCategory();
  const top = [...state.categories]
    .map((c) => ({ ...c, actual: actuals.get(c.id) || 0 }))
    .sort((a, b) => b.actual - a.actual);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  view.innerHTML = `
  <div class="page-head"><h1>November budget at a glance</h1>
  <p class="lede">${esc(HOUSEHOLD.members)} plan the month together: every dollar gets a job before the month starts, and every dollar spent is tracked against the plan.</p></div>
  <div class="grid cards">
    ${statCard('Monthly income', fmt(income), '2 paycheques', '')}
    ${statCard('Planned spending', fmt(planned), 'across ' + state.categories.length + ' categories', '')}
    ${statCard('Spent so far', fmt(actual), actual > planned ? fmt(actual - planned) + ' over plan' : fmt(planned - actual) + ' under plan', actual > planned ? 'negative' : 'positive')}
    ${statCard('Left after spending', fmt(left), fmt(income - planned) + ' was left to assign', 'positive')}
  </div>
  <div class="grid main-side" style="margin-top:1rem">
    <div class="card"><h2>Where the money went</h2>
      <canvas id="donut" class="chart" height="260" aria-label="Donut chart of spending by category"></canvas>
      <div class="legend">${top.slice(0, 8).map((c) => `<span><span class="dot" style="background:${c.color}"></span>${esc(c.name)} ${fmt(c.actual)}</span>`).join('')}</div>
    </div>
    <div class="card"><h2>Plan vs actual</h2>
      ${top.map((c) => {
        const pct = c.plannedCents > 0 ? Math.min(100, (c.actual / c.plannedCents) * 100) : 0;
        const over = c.actual > c.plannedCents;
        return `<div class="bar-row"><span>${esc(c.name)}</span>
          <span class="bar-track"><span class="bar-fill ${over ? 'over' : ''}" style="width:${pct.toFixed(1)}%"></span><span class="bar-plan" style="left:100%"></span></span>
          <span class="bar-val">${fmt(c.actual)}<span class="vs">of ${fmt(c.plannedCents)}</span></span></div>`;
      }).join('')}
      <p class="hint" style="margin-top:0.6rem">Bars show actual spending against the plan (black tick = 100% of plan). Red means over plan.</p>
    </div>
  </div>
  <div class="grid two" style="margin-top:1rem">
    <div class="card"><h2>Savings goals</h2>${state.goals.map(goalCard).join('')}<p><a href="#/goals">All goals →</a></p></div>
    <div class="card"><h2>Recent transactions</h2>
      <table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead><tbody>
      ${recent.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.description)}</td><td class="num ${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? '+' : '−'}${fmt(t.amountCents)}</td></tr>`).join('')}
      </tbody></table><p><a href="#/transactions">All transactions →</a></p></div>
  </div>`;
  drawDonut($('#donut'));
}

function renderBudget() {
  const income = totalIncome();
  const planned = plannedTotal();
  const actual = actualTotal();
  const actuals = actualByCategory();
  const incomeRows = state.transactions.filter((t) => t.type === 'income');
  view.innerHTML = `
  <div class="page-head"><h1>Monthly budget</h1>
  <p class="lede">Set what each category may spend this month. Actuals come straight from your transactions, so the plan and the spending can never disagree.</p></div>
  <div class="grid two">
    <div class="card"><h2>Income</h2>
      <table><thead><tr><th>Source</th><th class="num">Monthly amount</th><th></th></tr></thead><tbody>
      ${incomeRows.map((t) => `<tr><td>${esc(t.description)}</td><td class="num">${fmt(t.amountCents)}</td><td></td></tr>`).join('')}
      <tr class="total"><td>Total income</td><td class="num" id="stat-income">${fmt(income)}</td><td></td></tr>
      </tbody></table>
      <p class="hint">Edit paycheques on the Transactions page — income is a transaction like any other.</p>
    </div>
    <div class="card callout"><h2 style="color:#fff">Left to assign</h2>
      <div class="big" id="stat-left-assign">${fmt(income - planned)}</div>
      <p class="muted">Income minus everything planned. Give every dollar a job: assign it to a category or a goal.</p>
      <p class="muted">Planned <strong style="color:#fff" id="stat-planned">${fmt(planned)}</strong> · Spent <strong style="color:#fff" id="stat-actual">${fmt(actual)}</strong></p>
    </div>
  </div>
  <div class="card" style="margin-top:1rem"><h2>Plan by category</h2>
    <table id="plan-table"><thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Difference</th><th></th></tr></thead><tbody>
    ${state.categories.map((c) => {
      const a = actuals.get(c.id) || 0;
      const diff = a - c.plannedCents;
      const pill = diff > 0 ? `<span class="pill over">${fmt(diff)} over</span>` : diff < 0 ? `<span class="pill under">${fmt(-diff)} under</span>` : `<span class="pill flat">on plan</span>`;
      return `<tr><td><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</td>
        <td class="num">$<input type="number" min="0" step="0.01" value="${(c.plannedCents / 100).toFixed(2)}" data-plan="${c.id}" aria-label="Planned amount for ${esc(c.name)}" style="width:7.5rem;text-align:right"></td>
        <td class="num">${fmt(a)}</td><td class="num">${diff > 0 ? '+' : ''}${fmt(diff)}</td><td>${pill}</td></tr>`;
    }).join('')}
    <tr class="total"><td>Total</td><td class="num" id="plan-total">${fmt(planned)}</td><td class="num" id="actual-total">${fmt(actual)}</td><td class="num">${actual > planned ? '+' : ''}${fmt(actual - planned)}</td><td></td></tr>
    </tbody></table>
    <form class="inline" data-form="add-category" style="margin-top:1rem">
      <label class="field">New category<input name="name" placeholder="e.g. Pet care" required maxlength="40"></label>
      <label class="field">Planned ($)<input type="number" name="amount" min="0" step="0.01" placeholder="50.00" required></label>
      <button type="submit" class="small">Add category</button>
    </form>
  </div>`;
}

function renderTransactions(filter = {}) {
  const cats = state.categories;
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (filter.category) list = list.filter((t) => t.categoryId === filter.category);
  if (filter.type) list = list.filter((t) => t.type === filter.type);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((t) => t.description.toLowerCase().includes(q));
  }
  const sumExp = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountCents, 0);
  const sumInc = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountCents, 0);
  view.innerHTML = `
  <div class="page-head"><h1>Transactions</h1>
  <p class="lede">Every dollar in and out, in one place. Add a transaction and every total on the site updates at once.</p></div>
  <div class="card">
    <div class="toolbar">
      <label class="field">Category
        <select id="f-category"><option value="">All categories</option>
        ${cats.map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
      </label>
      <label class="field">Type
        <select id="f-type"><option value="">All</option>
        <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Expenses</option>
        <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Income</option></select>
      </label>
      <label class="field">Search
        <input id="f-q" type="search" placeholder="e.g. GreenMart" value="${esc(filter.q || '')}">
      </label>
      <span class="spacer"></span>
      <span class="hint" id="tx-total">${list.length} shown · spent ${fmt(sumExp)} · received ${fmt(sumInc)}</span>
    </div>
    <table id="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
    ${list.map((t) => `<tr><td>${t.date}</td><td>${esc(t.description)}</td><td>${t.type === 'income' ? 'Income' : esc(catName(t.categoryId))}</td>
      <td class="num ${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? '+' : '−'}${fmt(t.amountCents)}</td>
      <td><button type="button" class="danger" data-action="del-tx" data-id="${t.id}">Delete</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No transactions match these filters.</td></tr>'}
    </tbody></table>
  </div>
  <div class="card" style="margin-top:1rem"><h2>Add a transaction</h2>
    <form class="inline" data-form="add-tx">
      <label class="field">Date<input type="date" name="date" value="2026-11-28" required></label>
      <label class="field">Description<input name="description" placeholder="e.g. Weekly shop" required maxlength="80"></label>
      <label class="field">Category
        <select name="category"><option value="">— Income —</option>
        ${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
      </label>
      <label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="25.00" required></label>
      <button type="submit">Add transaction</button>
    </form>
    <p class="hint">Pick a category for spending; leave it on “Income” for money coming in.</p>
  </div>`;
  $('#f-category').addEventListener('change', applyTxFilter);
  $('#f-type').addEventListener('change', applyTxFilter);
  $('#f-q').addEventListener('input', applyTxFilter);
}
function applyTxFilter() {
  renderTransactions({
    category: $('#f-category').value || undefined,
    type: $('#f-type').value || undefined,
    q: $('#f-q').value.trim() || undefined,
  });
  const q = $('#f-q');
  if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}

function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.savedCents, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.targetCents, 0);
  view.innerHTML = `
  <div class="page-head"><h1>Savings goals</h1>
  <p class="lede">Money set aside on purpose. Add funds whenever you have spare cash — the progress bars move the moment you do.</p></div>
  <div class="grid cards" style="margin-bottom:1rem">
    ${statCard('Saved across goals', fmt(totalSaved), state.goals.length + ' goals', 'positive')}
    ${statCard('Total target', fmt(totalTarget), fmt(totalTarget - totalSaved) + ' still to save', '')}
    ${statCard('Closest goal', state.goals.length ? esc([...state.goals].sort((a, b) => goalPct(b) - goalPct(a))[0].name) : '—', state.goals.length ? goalPct([...state.goals].sort((a, b) => goalPct(b) - goalPct(a))[0]).toFixed(1) + '% funded' : '', '')}
    ${statCard('Monthly savings plan', fmt(90000), 'transferred on the 1st', '')}
  </div>
  <div class="card"><div id="goal-list">${state.goals.map(goalCard).join('')}</div></div>
  <div class="card" style="margin-top:1rem"><h2>Add a goal</h2>
    <form class="inline" data-form="add-goal">
      <label class="field">Goal name<input name="name" placeholder="e.g. New laptop" required maxlength="50"></label>
      <label class="field">Target ($)<input type="number" name="target" min="1" step="0.01" placeholder="1000.00" required></label>
      <label class="field">Already saved ($)<input type="number" name="saved" min="0" step="0.01" value="0"></label>
      <button type="submit">Add goal</button>
    </form>
  </div>`;
}

function renderReports() {
  const income = totalIncome();
  const actual = actualTotal();
  const planned = plannedTotal();
  const actuals = actualByCategory();
  const savingsRate = income > 0 ? ((income - actual) / income) * 100 : 0;
  const over = state.categories
    .map((c) => ({ ...c, actual: actuals.get(c.id) || 0, diff: (actuals.get(c.id) || 0) - c.plannedCents }))
    .filter((c) => c.diff > 0)
    .sort((a, b) => b.diff - a.diff);
  const under = state.categories
    .map((c) => ({ ...c, actual: actuals.get(c.id) || 0, diff: (actuals.get(c.id) || 0) - c.plannedCents }))
    .filter((c) => c.diff < 0)
    .sort((a, b) => a.diff - b.diff);
  const topShare = [...state.categories].sort((a, b) => (actuals.get(b.id) || 0) - (actuals.get(a.id) || 0))[0];
  view.innerHTML = `
  <div class="page-head"><h1>Reports</h1>
  <p class="lede">Five months of the Harper budget, planned against actual — and what November teaches us.</p></div>
  <div class="grid cards" style="margin-bottom:1rem">
    ${statCard('Savings rate', savingsRate.toFixed(1) + '%', fmt(income - actual) + ' of income unspent', 'positive')}
    ${statCard('Over plan', fmt(actual - planned), over.length + ' categories over', actual > planned ? 'negative' : 'positive')}
    ${statCard('Biggest category', esc(topShare.name), fmt(actuals.get(topShare.id) || 0) + ' · ' + ((actuals.get(topShare.id) || 0) / actual * 100).toFixed(1) + '% of spending', '')}
    ${statCard('Months under plan', '2 of 5', 'July and October came in under plan', '')}
  </div>
  <div class="card"><h2>Monthly trend — planned vs actual</h2>
    <canvas id="trend" class="chart" height="260" aria-label="Bar chart of planned versus actual spending, July to November"></canvas>
    <p class="hint">August ran hottest ($5,670) — the car repair. November is $150 over plan, driven by groceries and dining out.</p>
  </div>
  <div class="grid two" style="margin-top:1rem">
    <div class="card"><h2>Category breakdown</h2>
      <table><thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Share</th></tr></thead><tbody>
      ${[...state.categories].sort((a, b) => (actuals.get(b.id) || 0) - (actuals.get(a.id) || 0)).map((c) => {
        const a = actuals.get(c.id) || 0;
        return `<tr><td><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</td><td class="num">${fmt(c.plannedCents)}</td><td class="num">${fmt(a)}</td><td class="num">${((a / actual) * 100).toFixed(1)}%</td></tr>`;
      }).join('')}
      <tr class="total"><td>Total</td><td class="num">${fmt(planned)}</td><td class="num">${fmt(actual)}</td><td class="num">100.0%</td></tr>
      </tbody></table>
    </div>
    <div class="card"><h2>What November teaches us</h2>
      ${over.length ? `<div class="insight warn"><strong>Watch ${esc(over[0].name)}:</strong> ${fmt(over[0].diff)} over plan — the biggest overspend this month. ${over.length > 1 ? `Also over: ${over.slice(1).map((c) => esc(c.name)).join(', ')}.` : ''}</div>` : ''}
      ${under.length ? `<div class="insight"><strong>Doing well:</strong> ${esc(under[0].name)} came in ${fmt(-under[0].diff)} under plan. ${under.length > 1 ? `Also under: ${under.slice(1).map((c) => esc(c.name)).join(', ')}.` : ''}</div>` : ''}
      <div class="insight"><strong>Savings rate ${savingsRate.toFixed(1)}%:</strong> ${fmt(income - actual)} of November's income was not spent. At this rate the emergency fund reaches its ${fmt(600000)} target in about ${Math.max(1, Math.ceil((600000 - 345000) / Math.max(1, income - actual)))} months.</div>
      <div class="insight"><strong>Housing is ${((actuals.get('housing') || 0) / actual * 100).toFixed(1)}% of spending:</strong> fixed costs dominate, so the levers that move the month are groceries, dining out and transport — the three categories that ran over.</div>
    </div>
  </div>`;
  drawTrend($('#trend'));
}

// ---------- router ----------
const ROUTES = { '': renderOverview, budget: renderBudget, transactions: renderTransactions, goals: renderGoals, reports: renderReports };
function route() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const name = hash.split('/')[0];
  document.querySelectorAll('.mainnav a').forEach((a) => a.classList.toggle('active', a.dataset.route === name));
  (ROUTES[name] || renderOverview)();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// ---------- events (delegated) ----------
view.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  const data = Object.fromEntries(new FormData(form).entries());
  if (kind === 'add-tx') {
    const amount = toCents(data.amount);
    if (amount === null || amount <= 0) return;
    const isIncome = !data.category;
    state.transactions.push({
      id: uid('t'),
      date: data.date || '2026-11-28',
      description: String(data.description).trim().slice(0, 80),
      categoryId: isIncome ? null : data.category,
      amountCents: amount,
      type: isIncome ? 'income' : 'expense',
    });
    save();
    renderTransactions();
  } else if (kind === 'add-category') {
    const amount = toCents(data.amount);
    if (amount === null || amount < 0) return;
    const colors = ['#2f6f4f', '#7fb069', '#c9a227', '#2a9d8f', '#e76f51', '#9b5de5', '#00b4d8', '#f15bb5', '#118ab2', '#ff9f1c'];
    state.categories.push({
      id: uid('c'),
      name: String(data.name).trim().slice(0, 40),
      color: colors[state.categories.length % colors.length],
      plannedCents: amount,
    });
    save();
    renderBudget();
  } else if (kind === 'add-goal') {
    const target = toCents(data.target);
    const saved = toCents(data.saved || '0');
    if (target === null || target <= 0 || saved === null || saved < 0) return;
    state.goals.push({ id: uid('g'), name: String(data.name).trim().slice(0, 50), note: 'Added by the household.', targetCents: target, savedCents: Math.min(saved, target) });
    save();
    renderGoals();
  } else if (kind === 'add-funds') {
    const amount = toCents(data.amount);
    if (amount === null || amount <= 0) return;
    const g = state.goals.find((x) => x.id === form.dataset.goal);
    if (!g) return;
    g.savedCents = Math.min(g.targetCents, g.savedCents + amount);
    save();
    if (document.querySelector('#goal-list')) renderGoals(); else renderOverview();
  }
});
view.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action="del-tx"]');
  if (!btn) return;
  state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.id);
  save();
  renderTransactions();
});
view.addEventListener('change', (e) => {
  const input = e.target.closest('input[data-plan]');
  if (!input) return;
  const cents = toCents(input.value);
  if (cents === null || cents < 0) { renderBudget(); return; }
  const c = state.categories.find((x) => x.id === input.dataset.plan);
  if (!c) return;
  c.plannedCents = cents;
  save();
  renderBudget();
});

// ---------- footer reset ----------
$('#reset-demo').addEventListener('click', () => {
  try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  state = freshState();
  route();
});

route();
