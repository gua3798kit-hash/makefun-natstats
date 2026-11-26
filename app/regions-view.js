import { PROVINCES_2025, METHODOLOGY_SOURCES, DEFINITIONS_NOTES } from './data-regions.js';
import { FX_CNY_PER_USD, formatMoneyTrillion, formatMoneyYuan } from './data-overview.js';
import { esc, renderHorizontalBarChart } from './charts.js';

const REGIONS = ['All', 'East', 'Central', 'West', 'Municipality'];

function regionTagClass(region) {
  if (region === 'East') return 'tag tag-east';
  if (region === 'Central') return 'tag tag-central';
  if (region === 'West') return 'tag tag-west';
  return 'tag tag-muni';
}

export function renderRegionsView(state, tr) {
  const { currency, regionFilter, sortKey, sortDir, compareA, compareB } = state;
  const unitSym = currency === 'USD' ? '$' : '¥';
  const scale = currency === 'USD' ? 1 / FX_CNY_PER_USD : 1;

  const filtered = PROVINCES_2025.filter((p) => regionFilter === 'All' || p.region === regionFilter);
  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const barItems = sorted.map((p) => ({
    label: p.name,
    value: Number((p.gdpCnyT * scale).toFixed(2)),
    color: p.color,
    tag: `+${p.growthPct.toFixed(1)}%`,
    extra: `${p.region} · ${p.nationalSharePct}% of China GDP · Pop ${p.popM}M`,
  }));

  const filterChips = REGIONS.map(
    (r) => `<button type="button" class="chip-btn ${regionFilter === r ? 'is-active' : ''}" data-region-filter="${r}">${esc(r)}</button>`
  ).join('');

  const sortArrow = (k) => (sortKey === k ? (sortDir === 'desc' ? ' ▼' : ' ▲') : '');

  const rows = sorted
    .map(
      (p) => `
      <tr>
        <td>${esc(p.name)}</td>
        <td><span class="${regionTagClass(p.region)}">${esc(p.region)}</span></td>
        <td style="font-weight:700">${esc(formatMoneyTrillion(p.gdpCnyT, currency))}</td>
        <td style="color:var(--sage);font-weight:700">+${p.growthPct.toFixed(1)}%</td>
        <td>${p.popM.toFixed(1)}M</td>
        <td>${esc(formatMoneyYuan(p.perCapitaCny, currency))}</td>
        <td>${p.nationalSharePct.toFixed(1)}%</td>
      </tr>`
    )
    .join('');

  const provA = PROVINCES_2025.find((p) => p.name === compareA) || PROVINCES_2025[0];
  const provB = PROVINCES_2025.find((p) => p.name === compareB) || PROVINCES_2025[1];
  const optsFor = (selected) =>
    PROVINCES_2025.map((p) => `<option value="${esc(p.name)}" ${p.name === selected ? 'selected' : ''}>${esc(p.name)} (${p.region})</option>`).join('');

  const maxGdp = Math.max(provA.gdpCnyT, provB.gdpCnyT);
  const maxPc = Math.max(provA.perCapitaCny, provB.perCapitaCny);

  const renderCompareCard = (p, color) => `
    <div class="compare-card" style="border-top:3px solid ${color}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <strong style="font-family:var(--font-serif);font-size:1rem">${esc(p.name)}</strong>
        <span class="${regionTagClass(p.region)}">${esc(p.region)}</span>
      </div>
      <div class="compare-row"><span>2025 Nominal GDP</span><strong>${esc(formatMoneyTrillion(p.gdpCnyT, currency))}</strong></div>
      <div class="bar-meter"><div class="bar-meter-fill" style="width:${((p.gdpCnyT / maxGdp) * 100).toFixed(1)}%;background:${color}"></div></div>
      <div class="compare-row"><span>Real GDP Growth</span><strong style="color:var(--sage)">+${p.growthPct.toFixed(1)}%</strong></div>
      <div class="compare-row"><span>Permanent Population</span><strong>${p.popM.toFixed(1)}M</strong></div>
      <div class="compare-row"><span>GDP per Capita</span><strong>${esc(formatMoneyYuan(p.perCapitaCny, currency))}</strong></div>
      <div class="bar-meter"><div class="bar-meter-fill" style="width:${((p.perCapitaCny / maxPc) * 100).toFixed(1)}%;background:${color}"></div></div>
      <div class="compare-row"><span>Share of China GDP</span><strong>${p.nationalSharePct.toFixed(1)}%</strong></div>
    </div>`;

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('Regional Accounts · 12 Major Economies (2025)'))}</p>
        <h1 class="section-title">${esc(tr('Provincial Economic Atlas & Comparator'))}</h1>
        <p class="section-desc">Filter by macro-region, click any table column to sort, export verified CSV data, or benchmark any two provinces side by side.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>NBS Regional Accounts · 2025</span></div>
    </section>

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Provincial GDP Ranking (${unitSym}T, 2025)</h2>
            <p class="panel-sub">Showing ${sorted.length} economies · filter by macro-region</p>
          </div>
          <div class="panel-actions">${filterChips}</div>
        </div>
        ${renderHorizontalBarChart({
          title: 'Chinese provincial GDP ranking 2025',
          items: barItems,
          fmt: (v) => `${unitSym}${v.toFixed(2)}T`,
          rowHeight: 24,
        })}
        <div class="panel-foot"><span>Top 12 represent 68.5% of Mainland GDP</span><span>Guangdong &amp; Jiangsu lead</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Side-by-Side Province Comparator</h2>
            <p class="panel-sub">Compare economic scale, growth momentum, population &amp; output per resident</p>
          </div>
        </div>
        <div class="tool-box">
          <div class="tool-controls">
            <label class="field" style="flex:1">
              <span>Economy A</span>
              <select id="compare-a">${optsFor(provA.name)}</select>
            </label>
            <label class="field" style="flex:1">
              <span>Economy B</span>
              <select id="compare-b">${optsFor(provB.name)}</select>
            </label>
          </div>
          <div class="compare-grid">
            ${renderCompareCard(provA, '#0D5C75')}
            ${renderCompareCard(provB, '#C44530')}
          </div>
        </div>
        <div class="panel-foot"><span>Output per capita = Regional GDP / Permanent Residents</span><span>2025 Preliminary</span></div>
      </article>
    </section>

    <article class="panel">
      <div class="table-toolbar">
        <div>
          <h2 class="panel-title">Sortable Provincial Accounts Ledger (2025)</h2>
          <p class="panel-sub">Click any column header to sort ascending or descending</p>
        </div>
        <button type="button" class="btn-export" data-export-table="regions-table" data-export-name="china-provinces-2025.csv">${esc(tr('Export CSV'))}</button>
      </div>
      <div class="table-scroll">
        <table id="regions-table" class="data-table">
          <thead>
            <tr>
              <th class="is-sortable" data-sort="name">Province / Municipality${sortArrow('name')}</th>
              <th>Macro-Region</th>
              <th class="is-sortable" data-sort="gdpCnyT">2025 GDP (${currency})${sortArrow('gdpCnyT')}</th>
              <th class="is-sortable" data-sort="growthPct">Real Growth${sortArrow('growthPct')}</th>
              <th class="is-sortable" data-sort="popM">Population${sortArrow('popM')}</th>
              <th class="is-sortable" data-sort="perCapitaCny">GDP / Capita${sortArrow('perCapitaCny')}</th>
              <th class="is-sortable" data-sort="nationalSharePct">National Share${sortArrow('nationalSharePct')}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </article>`;
}

export function renderMethodologyView(state, tr) {
  const sourceCards = METHODOLOGY_SOURCES.map(
    (s) => `
    <article class="panel">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">${esc(s.agency)}</h2>
          <p class="panel-sub">${esc(s.publication)}</p>
        </div>
        <span class="tag tag-east">${esc(s.release)}</span>
      </div>
      <p style="margin:0;font-size:0.81rem;color:var(--ink-secondary)">${esc(s.coverage)}</p>
    </article>`
  ).join('');

  const defRows = DEFINITIONS_NOTES.map(
    (d) => `
    <div class="insight-card" style="border-left-color:var(--accent)">
      <strong>${esc(d.term)}</strong>
      <span>${esc(d.detail)}</span>
    </div>`
  ).join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">Data Provenance &amp; Statistical Standards</p>
        <h1 class="section-title">${esc(tr('Sources'))} &amp; Methodology Ledger</h1>
        <p class="section-desc">Every figure presented in Meridian CN cites its originating statistical bulletin, release year, and coverage scope. All datasets are embedded locally for offline verification.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>Zero External Network Requests</span></div>
    </section>

    <section class="source-grid" style="margin-bottom:14px">
      ${sourceCards}
    </section>

    <article class="panel">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Key Statistical Definitions &amp; Revision Notes</h2>
          <p class="panel-sub">Conventions governing geographic scope, currency conversion, and labor surveys</p>
        </div>
      </div>
      <div class="grid-2" style="margin-bottom:0">
        ${defRows}
      </div>
    </article>`;
}
