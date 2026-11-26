import {
  ECONOMY_DATA,
  POPULATION_DATA,
  LABOR_DATA,
  PRICES_DATA,
  TRADE_DATA,
  EDUCATION_DATA,
  HEALTH_ENERGY_DATA,
} from './data-domains.js';
import { PROVINCES_2025 } from './data-regions.js';
import {
  FX_CNY_PER_USD,
  formatMoneyTrillion,
  formatMoneyYuan,
  sliceByRange,
} from './data-overview.js';
import {
  esc,
  renderComboChart,
  renderLineChart,
  renderGroupedBarChart,
  renderHorizontalBarChart,
  renderDivergingBarChart,
  renderDonutChart,
} from './charts.js';

function statStrip(items) {
  return `
    <section class="kpi-grid kpi-grid-4">
      ${items
        .map(
          (k) => `
        <div class="kpi-card" data-tone="${k.tone || 'accent'}">
          <div class="kpi-label">${esc(k.label)}</div>
          <div class="kpi-main">
            <span class="kpi-value">${esc(k.value)}</span>
            ${k.delta ? `<span class="kpi-delta delta-${k.deltaTone || 'pos'}">${esc(k.delta)}</span>` : ''}
          </div>
          <div class="kpi-foot"><span>${esc(k.sub)}</span><span>${esc(k.source)}</span></div>
        </div>`
        )
        .join('')}
    </section>`;
}

function renderEconomy(state, tr) {
  const { currency, range, sectorMode } = state;
  const unitSym = currency === 'USD' ? '$' : '¥';
  const years = sliceByRange(ECONOMY_DATA.years, range);
  const gdpVals = sliceByRange(ECONOMY_DATA.nominalCnyT, range).map((v) =>
    currency === 'USD' ? Number((v / FX_CNY_PER_USD).toFixed(2)) : v
  );
  const growthVals = sliceByRange(ECONOMY_DATA.realGrowthPct, range);
  const perCapVals = sliceByRange(ECONOMY_DATA.gdpPerCapitaCny, range);
  const activeSectors = ECONOMY_DATA.sectorsByYear[sectorMode] || ECONOMY_DATA.sectorsByYear['2025'];
  const totalSector = sectorMode === '2024' ? 134.81 : 140.19;

  const topProvinces = PROVINCES_2025.slice(0, 8).map((p) => ({
    label: p.name,
    value: currency === 'USD' ? Number((p.gdpCnyT / FX_CNY_PER_USD).toFixed(2)) : p.gdpCnyT,
    color: p.color,
    tag: `+${p.growthPct.toFixed(1)}%`,
    extra: `${p.region} · Pop ${p.popM}M · ${formatMoneyYuan(p.perCapitaCny, currency)}/capita`,
  }));

  const rows = ECONOMY_DATA.years
    .map((yr, i) => {
      const nom = formatMoneyTrillion(ECONOMY_DATA.nominalCnyT[i], currency);
      const pc = formatMoneyYuan(ECONOMY_DATA.gdpPerCapitaCny[i], currency);
      const note = yr === 2023 ? '5th Census rev.' : yr === 2024 ? 'Final verified' : yr === 2025 ? 'Preliminary' : 'Historical';
      return `<tr><td>${yr}</td><td>${esc(nom)}</td><td>+${ECONOMY_DATA.realGrowthPct[i].toFixed(2)}%</td><td>${esc(pc)}</td><td><span class="tag">${note}</span></td></tr>`;
    })
    .reverse()
    .join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('Macroeconomic Accounts · 2018–2025'))}</p>
        <h1 class="section-title">${esc(tr('Gross Domestic Product & Sector Structure'))}</h1>
        <p class="section-desc">National accounts updated with the 5th National Economic Census revision (2023), final verification (2024), and preliminary full-year 2025 accounting.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>NBS · Released Feb 2026</span></div>
    </section>

    ${statStrip([
      { label: '2025 Nominal GDP', value: formatMoneyTrillion(140.19, currency), delta: '+5.0% real', sub: '1st time > ¥140T', source: 'NBS 2025', tone: 'accent' },
      { label: 'GDP per Capita', value: formatMoneyYuan(99665, currency), delta: '+5.1% real', sub: 'NBS preliminary', source: 'NBS 2025', tone: 'sage' },
      { label: 'Tertiary (Services)', value: formatMoneyTrillion(80.89, currency), delta: '57.7% share', sub: '+5.4% real YoY', source: 'NBS 2025', tone: 'ochre' },
      { label: 'Secondary (Industry)', value: formatMoneyTrillion(49.97, currency), delta: '35.6% share', sub: '+4.5% real YoY', source: 'NBS 2025', tone: 'vermilion' },
    ])}

    <section class="grid-hero">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Nominal GDP (${unitSym}T) &amp; Real Growth Rate (${years[0]}–2025)</h2>
            <p class="panel-sub">Bars show current-price output; line shows constant-price annual expansion</p>
          </div>
        </div>
        ${renderComboChart({
          title: 'China GDP nominal and real growth',
          labels: years.map(String),
          bars: gdpVals,
          line: growthVals,
          barLabel: `Nominal GDP (${currency})`,
          lineLabel: 'Real Growth',
          barFmt: (v, s) => (s ? `${unitSym}${Math.round(v)}T` : `${unitSym}${v.toFixed(2)}T`),
          lineFmt: (v) => `${v.toFixed(1)}%`,
          height: 224,
        })}
        <div class="panel-foot"><span>${esc(ECONOMY_DATA.source)}</span><span>Per capita 2025: ${esc(formatMoneyYuan(perCapVals[perCapVals.length - 1], currency))}</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Three-Industry Composition (${sectorMode})</h2>
            <p class="panel-sub">Toggle 2024 verified vs. 2025 preliminary structure</p>
          </div>
          <div class="panel-actions">
            <button type="button" class="chip-btn ${sectorMode === '2025' ? 'is-active' : ''}" data-sector-mode="2025">2025</button>
            <button type="button" class="chip-btn ${sectorMode === '2024' ? 'is-active' : ''}" data-sector-mode="2024">2024</button>
          </div>
        </div>
        ${renderDonutChart({
          title: `China GDP sector composition in ${sectorMode}`,
          slices: activeSectors.map((s) => ({
            label: s.label,
            share: s.share,
            color: s.color,
            detail: `${formatMoneyTrillion(s.valueCnyT, currency)} · ${s.growth} real`,
          })),
          centerTop: formatMoneyTrillion(totalSector, currency),
          centerBottom: `${sectorMode} Total`,
        })}
        <div class="panel-foot"><span>NBS National Accounts</span><span>Primary 6.7% · Sec. 35.6% · Tert. 57.7%</span></div>
      </article>
    </section>

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Top 8 Provincial Economies (2025 GDP)</h2>
            <p class="panel-sub">Output in ${unitSym} trillions with 2025 real YoY growth rate</p>
          </div>
          <a class="panel-link" href="#/regions">Compare 12 Provinces →</a>
        </div>
        ${renderHorizontalBarChart({
          title: 'Top 8 Chinese provinces by 2025 GDP',
          items: topProvinces,
          fmt: (v) => `${unitSym}${v.toFixed(2)}T`,
          rowHeight: 29,
        })}
        <div class="panel-foot"><span>NBS &amp; Provincial Statistical Communiques · 2025</span><span>Shandong crossed ¥10T in 2025</span></div>
      </article>

      <article class="panel">
        <div class="table-toolbar">
          <div>
            <h2 class="panel-title">Annual GDP Ledger (2018–2025)</h2>
            <p class="panel-sub">Verified historical sequence in ${currency}</p>
          </div>
          <button type="button" class="btn-export" data-export-table="econ-table" data-export-name="china-gdp-2018-2025.csv">${esc(tr('Export CSV'))}</button>
        </div>
        <div class="table-scroll">
          <table id="econ-table" class="data-table">
            <thead><tr><th>Year</th><th>Nominal GDP</th><th>Real Growth</th><th>GDP / Capita</th><th>Status</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>
    </section>`;
}

function renderPopulation(state, tr) {
  const { range } = state;
  const years = sliceByRange(POPULATION_DATA.years, range);
  const births = sliceByRange(POPULATION_DATA.birthsM, range);
  const deaths = sliceByRange(POPULATION_DATA.deathsM, range);
  const urban = sliceByRange(POPULATION_DATA.urbanizationPct, range);

  const rows = POPULATION_DATA.years
    .map(
      (yr, i) => `
      <tr>
        <td>${yr}</td>
        <td>${POPULATION_DATA.totalM[i].toFixed(2)}M</td>
        <td>${POPULATION_DATA.birthsM[i].toFixed(2)}M</td>
        <td>${POPULATION_DATA.deathsM[i].toFixed(2)}M</td>
        <td style="color:${POPULATION_DATA.natGrowthPermille[i] < 0 ? 'var(--vermilion)' : 'var(--sage)'};font-weight:700">${POPULATION_DATA.natGrowthPermille[i] > 0 ? '+' : ''}${POPULATION_DATA.natGrowthPermille[i].toFixed(2)}‰</td>
        <td>${POPULATION_DATA.urbanizationPct[i].toFixed(2)}%</td>
      </tr>`
    )
    .reverse()
    .join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('Demographic Transition · 2018–2025'))}</p>
        <h1 class="section-title">${esc(tr('Population, Aging & Urbanization'))}</h1>
        <p class="section-desc">Mainland China year-end permanent resident statistics tracking natural growth inflection, cohort aging, and steady urban migration.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>NBS Communique &amp; 1% Survey · 2025</span></div>
    </section>

    ${statStrip([
      { label: 'Total Population', value: '1,404.89M', delta: '-3.39M YoY', deltaTone: 'neg', sub: 'Natural growth -2.41‰', source: 'NBS 2025', tone: 'vermilion' },
      { label: 'Annual Births', value: '7.92M', delta: '5.63‰ rate', deltaTone: 'neg', sub: 'Deaths: 11.31M (8.04‰)', source: 'NBS 2025', tone: 'ochre' },
      { label: 'Aged 60 & Over', value: '323.38M', delta: '23.0% share', deltaTone: 'flat', sub: 'Age 65+: 223.65M (15.9%)', source: 'NBS 2025', tone: 'plum' },
      { label: 'Urbanization Rate', value: '67.89%', delta: '+0.89 pp', deltaTone: 'pos', sub: '+8.31 pp since 2018', source: 'NBS 2025', tone: 'sage' },
    ])}

    <section class="grid-hero">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Annual Births vs. Deaths (${years[0]}–2025)</h2>
            <p class="panel-sub">Millions of live births and deaths; deaths surpassed births starting in 2022</p>
          </div>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-line" style="background:#0D5C75"></span>Live Births (M)</span>
          <span class="legend-item"><span class="legend-line" style="background:#C44530"></span>Deaths (M)</span>
        </div>
        ${renderLineChart({
          title: 'China births vs deaths 2018-2025',
          labels: years.map(String),
          series: [
            { name: 'Births', values: births, color: '#0D5C75', area: true },
            { name: 'Deaths', values: deaths, color: '#C44530' },
          ],
          unit: 'M',
          yMinOverride: 6,
          callout: { label: '2022', text: '2022 Inflection' },
          height: 224,
        })}
        <div class="panel-foot"><span>${esc(POPULATION_DATA.source)}</span><span>Birth rate 5.63‰ vs. Death rate 8.04‰</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Population Age Structure (Year-End 2025)</h2>
            <p class="panel-sub">Three-tier demographic distribution across 1,404.89M residents</p>
          </div>
        </div>
        ${renderDonutChart({
          title: 'China population age structure 2025',
          slices: POPULATION_DATA.ageGroups2025.map((a) => ({
            label: a.label,
            share: a.share,
            color: a.color,
            detail: `${a.countM.toFixed(2)}M residents`,
          })),
          centerTop: '23.0%',
          centerBottom: 'Age 60+ Share',
        })}
        <div class="panel-foot"><span>NBS 2025 Communique</span><span>Age 65+: 223.65M (15.9%)</span></div>
      </article>
    </section>

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Urbanization Trajectory (${years[0]}–2025)</h2>
            <p class="panel-sub">Permanent urban residents as percentage of total population</p>
          </div>
        </div>
        ${renderLineChart({
          title: 'China urbanization rate percentage',
          labels: years.map(String),
          series: [{ name: 'Urban Share', values: urban, color: '#25735C', area: true }],
          unit: '%',
          yMinOverride: 56,
          height: 204,
        })}
        <div class="panel-foot"><span>NBS Permanent Resident Urbanization</span><span>~954M urban residents in 2025</span></div>
      </article>

      <article class="panel">
        <div class="table-toolbar">
          <div>
            <h2 class="panel-title">Vital Statistics &amp; Urbanization Table</h2>
            <p class="panel-sub">Mainland China annual year-end accounts</p>
          </div>
          <button type="button" class="btn-export" data-export-table="pop-table" data-export-name="china-population-2018-2025.csv">${esc(tr('Export CSV'))}</button>
        </div>
        <div class="table-scroll">
          <table id="pop-table" class="data-table">
            <thead><tr><th>Year</th><th>Population</th><th>Births</th><th>Deaths</th><th>Nat. Growth</th><th>Urban %</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>
    </section>`;
}

function renderLabor(state, tr) {
  const { currency, range } = state;
  const years = sliceByRange(LABOR_DATA.years, range);
  const unemp = sliceByRange(LABOR_DATA.urbanUnempPct, range);
  const unitSym = currency === 'USD' ? '$' : '¥';
  const scale = currency === 'USD' ? 1 / FX_CNY_PER_USD : 1;

  const urbInc = sliceByRange(LABOR_DATA.incomeUrbanCny, range).map((v) => Math.round(v * scale));
  const natInc = sliceByRange(LABOR_DATA.incomeNationCny, range).map((v) => Math.round(v * scale));
  const rurInc = sliceByRange(LABOR_DATA.incomeRuralCny, range).map((v) => Math.round(v * scale));

  const rows = LABOR_DATA.years
    .map((yr, i) => {
      const ratio = (LABOR_DATA.incomeUrbanCny[i] / LABOR_DATA.incomeRuralCny[i]).toFixed(2);
      return `<tr><td>${yr}</td><td>${LABOR_DATA.urbanUnempPct[i].toFixed(1)}%</td><td>${esc(formatMoneyYuan(LABOR_DATA.incomeNationCny[i], currency))}</td><td>${esc(formatMoneyYuan(LABOR_DATA.incomeUrbanCny[i], currency))}</td><td>${esc(formatMoneyYuan(LABOR_DATA.incomeRuralCny[i], currency))}</td><td>${ratio}×</td></tr>`;
    })
    .reverse()
    .join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('Labor Market & Living Standards · 2018–2025'))}</p>
        <h1 class="section-title">${esc(tr('Employment & Household Disposable Income'))}</h1>
        <p class="section-desc">Urban labor market resilience, new job creation, and narrowing urban-rural disposable income disparities across Mainland China.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>NBS Household &amp; Labor Survey · 2025</span></div>
    </section>

    ${statStrip([
      { label: 'Total Employed', value: '725.04M', delta: '65.6% urban', sub: '475.35M urban workers', source: 'NBS 2025', tone: 'accent' },
      { label: 'Urban Unemp. Rate', value: '5.2%', delta: '5.1% Dec', deltaTone: 'flat', sub: '12.67M new urban jobs', source: 'NBS 2025', tone: 'ochre' },
      { label: 'Disposable Income', value: formatMoneyYuan(43377, currency), delta: '+5.0% real', sub: `Median: ${formatMoneyYuan(36231, currency)}`, source: 'NBS 2025', tone: 'sage' },
      { label: 'Urban / Rural Ratio', value: '2.31×', delta: '-0.38 since ’18', deltaTone: 'pos', sub: `Rural +6.0% real (${formatMoneyYuan(24456, currency)})`, source: 'NBS 2025', tone: 'plum' },
    ])}

    <section class="grid-hero">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Per Capita Disposable Income: Urban, National &amp; Rural (${years[0]}–2025)</h2>
            <p class="panel-sub">Annual per capita disposable income in ${currency} (${unitSym})</p>
          </div>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-line" style="background:#0D5C75"></span>Urban Residents</span>
          <span class="legend-item"><span class="legend-line" style="background:#B27B1D"></span>Nationwide Avg</span>
          <span class="legend-item"><span class="legend-line" style="background:#25735C"></span>Rural Residents</span>
        </div>
        ${renderLineChart({
          title: 'China urban, nationwide, and rural per capita disposable income',
          labels: years.map(String),
          series: [
            { name: 'Urban', values: urbInc, color: '#0D5C75' },
            { name: 'Nationwide', values: natInc, color: '#B27B1D', dashed: true },
            { name: 'Rural', values: rurInc, color: '#25735C', area: true },
          ],
          unit: '',
          yMinOverride: 0,
          height: 222,
        })}
        <div class="panel-foot"><span>${esc(LABOR_DATA.source)}</span><span>Consumption expenditure 2025: ${esc(formatMoneyYuan(29476, currency))}</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Household Income Sources (2025)</h2>
            <p class="panel-sub">Composition of ¥43,377 nationwide per capita income</p>
          </div>
        </div>
        ${renderDonutChart({
          title: 'China 2025 household income composition',
          slices: LABOR_DATA.incomeComponents2025.map((c) => ({
            label: c.label,
            share: c.share,
            color: c.color,
            detail: `${formatMoneyYuan(c.cny, currency)} / person`,
          })),
          centerTop: formatMoneyYuan(43377, currency),
          centerBottom: 'Per Capita',
        })}
        <div class="panel-foot"><span>NBS 2025 Household Survey</span><span>Wages remain 56.6% core</span></div>
      </article>
    </section>

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Surveyed Urban Unemployment Rate (${years[0]}–2025)</h2>
            <p class="panel-sub">Annual average percentage of urban labor force</p>
          </div>
        </div>
        ${renderLineChart({
          title: 'China annual urban surveyed unemployment rate',
          labels: years.map(String),
          series: [{ name: 'Urban Unemployment', values: unemp, color: '#C44530', area: true }],
          unit: '%',
          yMinOverride: 4,
          height: 196,
        })}
        <div class="panel-foot"><span>NBS Monthly Labor Survey (includes migrant workers)</span><span>Target ceiling: ~5.5%</span></div>
      </article>

      <article class="panel">
        <div class="table-toolbar">
          <div>
            <h2 class="panel-title">Labor &amp; Income Series (2018–2025)</h2>
            <p class="panel-sub">Disposable income displayed in ${currency}</p>
          </div>
          <button type="button" class="btn-export" data-export-table="labor-table" data-export-name="china-labor-income-2018-2025.csv">${esc(tr('Export CSV'))}</button>
        </div>
        <div class="table-scroll">
          <table id="labor-table" class="data-table">
            <thead><tr><th>Year</th><th>Unemp.</th><th>Nationwide</th><th>Urban</th><th>Rural</th><th>U/R Ratio</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>
    </section>`;
}

function computeCpiEquivalent(amount, startYear) {
  let factor = 1;
  for (let i = 0; i < PRICES_DATA.years.length; i++) {
    if (PRICES_DATA.years[i] > startYear) {
      factor *= 1 + PRICES_DATA.cpiPct[i] / 100;
    }
  }
  return { equivalent: amount * factor, cumPct: (factor - 1) * 100 };
}

function renderPrices(state, tr) {
  const { range, calcAmount, calcYear } = state;
  const years = sliceByRange(PRICES_DATA.years, range);
  const cpi = sliceByRange(PRICES_DATA.cpiPct, range);
  const ppi = sliceByRange(PRICES_DATA.ppiPct, range);
  const calc = computeCpiEquivalent(calcAmount, calcYear);

  const yearOptions = PRICES_DATA.years
    .slice(0, -1)
    .map((yr) => `<option value="${yr}" ${yr === calcYear ? 'selected' : ''}>${yr}</option>`)
    .join('');

  const rows = PRICES_DATA.years
    .map(
      (yr, i) => `
      <tr>
        <td>${yr}</td>
        <td style="font-weight:700;color:${PRICES_DATA.cpiPct[i] > 0 ? 'var(--accent)' : 'var(--ink)'}">${PRICES_DATA.cpiPct[i] > 0 ? '+' : ''}${PRICES_DATA.cpiPct[i].toFixed(1)}%</td>
        <td style="font-weight:700;color:${PRICES_DATA.ppiPct[i] < 0 ? 'var(--vermilion)' : 'var(--sage)'}">${PRICES_DATA.ppiPct[i] > 0 ? '+' : ''}${PRICES_DATA.ppiPct[i].toFixed(1)}%</td>
        <td>${(PRICES_DATA.cpiPct[i] - PRICES_DATA.ppiPct[i]).toFixed(1)} pp</td>
      </tr>`
    )
    .reverse()
    .join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('Price Stability & Purchasing Power · 2018–2025'))}</p>
        <h1 class="section-title">${esc(tr('Consumer (CPI) & Producer (PPI) Price Indices'))}</h1>
        <p class="section-desc">Annual CPI/PPI trajectories, 2025 eight-category consumer basket breakdown, and offline CPI purchasing-power calculator.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>NBS Price Survey · 2025</span></div>
    </section>

    ${statStrip([
      { label: '2025 Annual CPI', value: '0.0%', delta: 'Flat YoY', deltaTone: 'flat', sub: '2024 was +0.2%', source: 'NBS 2025', tone: 'accent' },
      { label: '2025 Annual PPI', value: '-2.6%', delta: '3rd neg. year', deltaTone: 'neg', sub: 'Factory-gate prices', source: 'NBS 2025', tone: 'vermilion' },
      { label: 'Food & Tobacco CPI', value: '-0.7%', delta: 'Declined', deltaTone: 'pos', sub: 'Largest basket drag', source: 'NBS 2025', tone: 'sage' },
      { label: 'Transport & Telecom', value: '-2.6%', delta: 'Energy/auto', deltaTone: 'pos', sub: 'Other services +9.3%', source: 'NBS 2025', tone: 'ochre' },
    ])}

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">CPI vs. PPI Annual Change (${years[0]}–2025)</h2>
            <p class="panel-sub">Year-on-year percentage change; dashed axis marks 0.0%</p>
          </div>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-line" style="background:#0D5C75"></span>Consumer Price Index (CPI)</span>
          <span class="legend-item"><span class="legend-line" style="background:#C44530"></span>Producer Price Index (PPI)</span>
        </div>
        ${renderLineChart({
          title: 'China CPI and PPI annual percentage change',
          labels: years.map(String),
          series: [
            { name: 'CPI', values: cpi, color: '#0D5C75' },
            { name: 'PPI', values: ppi, color: '#C44530', area: true },
          ],
          unit: '%',
          zeroLine: true,
          height: 162,
        })}
        <div class="panel-foot"><span>${esc(PRICES_DATA.source)}</span><span>PPI peaked at +8.1% in 2021</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">2025 CPI Basket by Major Category</h2>
            <p class="panel-sub">Annual YoY change (%) across the 8 official NBS consumer groups</p>
          </div>
        </div>
        ${renderDivergingBarChart({
          title: 'China 2025 CPI breakdown by category',
          items: PRICES_DATA.cpiBasket2025,
          unit: '%',
          rowHeight: 22,
        })}
        <div class="panel-foot"><span>NBS Statistical Communique · 2025</span><span>Headline CPI average: 0.0%</span></div>
      </article>
    </section>

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Interactive CPI Purchasing-Power Calculator</h2>
            <p class="panel-sub">Compound official NBS annual CPI rates from any base year (2018–2024) into 2025 yuan</p>
          </div>
        </div>
        <div class="tool-box">
          <div class="tool-controls">
            <label class="field">
              <span>Amount (¥ CNY)</span>
              <input id="cpi-amount" type="number" min="1" max="100000000" step="100" value="${calcAmount}">
            </label>
            <label class="field">
              <span>Base Year</span>
              <select id="cpi-year">${yearOptions}</select>
            </label>
          </div>
          <div class="calc-result">
            <div>
              <div style="font-size:0.75rem;color:var(--ink-secondary)">¥${calcAmount.toLocaleString('en-US')} in ${calcYear} equals in 2025 purchasing power:</div>
              <div class="calc-big">¥${Math.round(calc.equivalent).toLocaleString('en-US')}</div>
            </div>
            <div style="text-align:right">
              <div style="font-size:0.74rem;color:var(--ink-muted)">Cumulative CPI (${calcYear}–2025)</div>
              <div style="font-weight:800;color:var(--ink)">+${calc.cumPct.toFixed(2)}%</div>
            </div>
          </div>
        </div>
        <div class="panel-foot"><span>Calculated offline directly from NBS annual CPI series</span><span>Zero network calls</span></div>
      </article>

      <article class="panel">
        <div class="table-toolbar">
          <div>
            <h2 class="panel-title">CPI &amp; PPI Annual Ledger (2018–2025)</h2>
            <p class="panel-sub">Consumer vs. industrial producer price spread</p>
          </div>
          <button type="button" class="btn-export" data-export-table="prices-table" data-export-name="china-cpi-ppi-2018-2025.csv">${esc(tr('Export CSV'))}</button>
        </div>
        <div class="table-scroll">
          <table id="prices-table" class="data-table">
            <thead><tr><th>Year</th><th>CPI YoY</th><th>PPI YoY</th><th>CPI − PPI Spread</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>
    </section>`;
}

function renderTrade(state, tr) {
  const { currency, range } = state;
  const unitSym = currency === 'USD' ? '$' : '¥';
  const years = sliceByRange(TRADE_DATA.years, range);
  const scale = currency === 'USD' ? 1 / FX_CNY_PER_USD : 1;
  const expVals = sliceByRange(TRADE_DATA.exportsCnyT, range).map((v) => Number((v * scale).toFixed(2)));
  const impVals = sliceByRange(TRADE_DATA.importsCnyT, range).map((v) => Number((v * scale).toFixed(2)));

  const partnerItems = TRADE_DATA.partners2025.map((p) => ({
    label: p.label,
    value: Number((p.valueCnyT * scale).toFixed(2)),
    color: p.color,
    tag: p.growth,
    extra: p.extra,
  }));

  const rows = TRADE_DATA.years
    .map(
      (yr, i) => `
      <tr>
        <td>${yr}</td>
        <td>${esc(formatMoneyTrillion(TRADE_DATA.totalCnyT[i], currency))}</td>
        <td>${esc(formatMoneyTrillion(TRADE_DATA.exportsCnyT[i], currency))}</td>
        <td>${esc(formatMoneyTrillion(TRADE_DATA.importsCnyT[i], currency))}</td>
        <td style="font-weight:700;color:var(--sage)">+${esc(formatMoneyTrillion(TRADE_DATA.surplusCnyT[i], currency))}</td>
      </tr>`
    )
    .reverse()
    .join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('External Sector · GACC Customs Series'))}</p>
        <h1 class="section-title">${esc(tr('Merchandise Trade, Balance & Key Partners'))}</h1>
        <p class="section-desc">Nine consecutive years of goods-trade expansion culminating in ¥45.47 trillion total trade and a record surplus exceeding US$1 trillion equivalent in 2025.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>GACC · Released Jan 2026</span></div>
    </section>

    ${statStrip([
      { label: 'Total Goods Trade', value: formatMoneyTrillion(45.47, currency), delta: '+3.8% YoY', sub: '9th straight growth year', source: 'GACC 2025', tone: 'accent' },
      { label: 'Total Exports', value: formatMoneyTrillion(26.99, currency), delta: '+6.1% YoY', sub: '61.0% electromechanical', source: 'GACC 2025', tone: 'sage' },
      { label: 'Total Imports', value: formatMoneyTrillion(18.48, currency), delta: '+0.5% YoY', sub: 'Energy, ICs, commodities', source: 'GACC 2025', tone: 'ochre' },
      { label: 'Trade Surplus', value: formatMoneyTrillion(8.51, currency), delta: '> $1T equiv.', sub: 'Record annual balance', source: 'GACC 2025', tone: 'plum' },
    ])}

    <section class="grid-hero">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Merchandise Exports vs. Imports (${years[0]}–2025)</h2>
            <p class="panel-sub">Annual customs flows in ${unitSym} trillions (${currency})</p>
          </div>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-swatch" style="background:#0D5C75"></span>Exports (${unitSym}T)</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#B27B1D"></span>Imports (${unitSym}T)</span>
        </div>
        ${renderGroupedBarChart({
          title: 'China exports and imports 2018-2025',
          labels: years.map(String),
          groups: [
            { name: 'Exports', values: expVals, color: '#0D5C75' },
            { name: 'Imports', values: impVals, color: '#B27B1D' },
          ],
          fmt: (v, s) => (s ? `${unitSym}${Math.round(v)}T` : `${unitSym}${v.toFixed(2)}T`),
          height: 222,
        })}
        <div class="panel-foot"><span>${esc(TRADE_DATA.source)}</span><span>2025 surplus: ${esc(formatMoneyTrillion(8.51, currency))}</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Export Composition (2025)</h2>
            <p class="panel-sub">Electromechanical products led by EVs, solar &amp; ICs</p>
          </div>
        </div>
        ${renderDonutChart({
          title: 'China 2025 merchandise export composition',
          slices: TRADE_DATA.exportStructure2025,
          centerTop: '61.0%',
          centerBottom: 'Tech & Mach.',
        })}
        <div class="panel-foot"><span>GACC Customs Classification · 2025</span><span>¥16.47T electromechanical</span></div>
      </article>
    </section>

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Leading Trading Partners &amp; Blocs (2025)</h2>
            <p class="panel-sub">Bilateral goods volume (${unitSym}T); Belt &amp; Road partners reached 51.9% share</p>
          </div>
        </div>
        ${renderHorizontalBarChart({
          title: 'China major trading partners 2025',
          items: partnerItems,
          fmt: (v) => `${unitSym}${v.toFixed(2)}T`,
          rowHeight: 32,
        })}
        <div class="panel-foot"><span>GACC 2025 Release</span><span>ASEAN #1 bloc · EU #2 bloc</span></div>
      </article>

      <article class="panel">
        <div class="table-toolbar">
          <div>
            <h2 class="panel-title">Foreign Trade Ledger (2018–2025)</h2>
            <p class="panel-sub">Customs totals in ${currency}</p>
          </div>
          <button type="button" class="btn-export" data-export-table="trade-table" data-export-name="china-trade-2018-2025.csv">${esc(tr('Export CSV'))}</button>
        </div>
        <div class="table-scroll">
          <table id="trade-table" class="data-table">
            <thead><tr><th>Year</th><th>Total Trade</th><th>Exports</th><th>Imports</th><th>Surplus</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </article>
    </section>`;
}

function renderEducation(state, tr) {
  const { currency, range } = state;
  const unitSym = currency === 'USD' ? '$' : '¥';
  const scale = currency === 'USD' ? 1 / FX_CNY_PER_USD : 1;
  const years = sliceByRange(EDUCATION_DATA.years, range);
  const rdVals = sliceByRange(EDUCATION_DATA.rdSpendCnyT, range).map((v) => Number((v * scale).toFixed(2)));
  const rdPct = sliceByRange(EDUCATION_DATA.rdIntensityPct, range);
  const enroll = sliceByRange(EDUCATION_DATA.tertiaryGrossPct, range);

  const rows = EDUCATION_DATA.years
    .map(
      (yr, i) => `
      <tr>
        <td>${yr}</td>
        <td>${esc(formatMoneyTrillion(EDUCATION_DATA.rdSpendCnyT[i], currency))}</td>
        <td style="font-weight:700;color:var(--accent)">${EDUCATION_DATA.rdIntensityPct[i].toFixed(2)}%</td>
        <td>${EDUCATION_DATA.tertiaryGrossPct[i].toFixed(1)}%</td>
      </tr>`
    )
    .reverse()
    .join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('Human Capital & Innovation · MOE & NBS'))}</p>
        <h1 class="section-title">${esc(tr('Higher Education & R&D Intensity'))}</h1>
        <p class="section-desc">Universalization of tertiary education (61.3% gross enrollment) alongside record R&amp;D spending reaching 2.80% of GDP in 2025.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>MOE &amp; NBS · 2025</span></div>
    </section>

    ${statStrip([
      { label: 'R&D Intensity', value: '2.80%', delta: '+0.11 pp YoY', sub: 'Above OECD average', source: 'NBS 2025', tone: 'accent' },
      { label: 'R&D Expenditure', value: formatMoneyTrillion(3.93, currency), delta: '+8.2% YoY', sub: '>75% enterprise-led', source: 'NBS 2025', tone: 'sage' },
      { label: 'Higher Ed Enrollment', value: '61.3%', delta: '+13.2 pp vs ’18', sub: '48.73M total students', source: 'MOE 2025', tone: 'ochre' },
      { label: 'Avg. Schooling (16–59)', value: '11.3 yrs', delta: '+0.1 yr YoY', sub: '4.30M postgraduates', source: 'NBS 2025', tone: 'plum' },
    ])}

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">R&amp;D Spending (${unitSym}T) &amp; GDP Intensity (${years[0]}–2025)</h2>
            <p class="panel-sub">Total R&amp;D expenditure bars with percentage-of-GDP intensity curve</p>
          </div>
        </div>
        ${renderComboChart({
          title: 'China R&D spending and intensity percentage of GDP',
          labels: years.map(String),
          bars: rdVals,
          line: rdPct,
          barLabel: `R&D Spend (${currency})`,
          lineLabel: 'R&D / GDP',
          barFmt: (v, s) => (s ? `${unitSym}${v.toFixed(1)}T` : `${unitSym}${v.toFixed(2)}T`),
          lineFmt: (v) => `${v.toFixed(2)}%`,
          height: 224,
        })}
        <div class="panel-foot"><span>${esc(EDUCATION_DATA.source)}</span><span>2025 R&amp;D: ¥3.93T (2.80% GDP)</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Higher Education Gross Enrollment Ratio (${years[0]}–2025)</h2>
            <p class="panel-sub">Crossed 50% universal access threshold in 2019; reached 61.3% in 2025</p>
          </div>
        </div>
        ${renderLineChart({
          title: 'China higher education gross enrollment ratio',
          labels: years.map(String),
          series: [{ name: 'Tertiary Enrollment', values: enroll, color: '#25735C', area: true }],
          unit: '%',
          yMinOverride: 44,
          callout: { label: '2019', text: '>50% Universal' },
          height: 224,
        })}
        <div class="panel-foot"><span>MOE Annual Bulletin · 2025</span><span>39.54M undergrad/vocational · 4.30M postgrad</span></div>
      </article>
    </section>

    <article class="panel">
      <div class="table-toolbar">
        <div>
          <h2 class="panel-title">Education &amp; Innovation Historical Table (2018–2025)</h2>
          <p class="panel-sub">R&amp;D spending displayed in ${currency}</p>
        </div>
        <button type="button" class="btn-export" data-export-table="edu-table" data-export-name="china-education-rd-2018-2025.csv">${esc(tr('Export CSV'))}</button>
      </div>
      <div class="table-scroll">
        <table id="edu-table" class="data-table">
          <thead><tr><th>Year</th><th>Total R&amp;D Spend</th><th>R&amp;D % of GDP</th><th>Higher Ed Gross Enrollment</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </article>`;
}

function renderHealthEnergy(state, tr) {
  const { currency } = state;
  const h = HEALTH_ENERGY_DATA.health2025;
  const powerBars = HEALTH_ENERGY_DATA.powerMix2025.map((p) => ({
    label: p.label,
    value: p.gw,
    color: p.color,
    tag: `${p.share}%`,
    extra: p.detail,
  }));

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('Public Health & Clean Energy Transition'))}</p>
        <h1 class="section-title">Healthcare Infrastructure &amp; Power Capacity Mix (2025)</h1>
        <p class="section-desc">Longevity and medical service capacity alongside China’s historic 2025 grid crossover where combined solar and wind capacity surpassed thermal power.</p>
      </div>
      <div class="edition-badge"><span class="edition-dot"></span><span>NHC, NBS &amp; NEA · 2025</span></div>
    </section>

    ${statStrip([
      { label: 'Life Expectancy', value: `${h.lifeExpectancyYrs} yrs`, delta: '+0.25 vs 2024', sub: '2024 official: 79.0 yrs', source: 'NHC/NBS 2025', tone: 'sage' },
      { label: 'Medical Beds', value: `${h.totalBedsM}M`, delta: '7.99M hospital', sub: '1.44M township centers', source: 'NBS 2025', tone: 'accent' },
      { label: 'Health Spending', value: formatMoneyTrillion(h.spendCnyT, currency), delta: `${h.spendGdpPct}% of GDP`, deltaTone: 'flat', sub: '10.58B outpatient visits', source: 'NHC 2025', tone: 'plum' },
      { label: 'Solar + Wind Power', value: '1,841.7 GW', delta: '47.3% of grid', sub: 'Total grid: 3,891.3 GW (+16.1%)', source: 'NBS/NEA 2025', tone: 'ochre' },
    ])}

    <section class="grid-2">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Installed Power Generation Capacity Mix (2025)</h2>
            <p class="panel-sub">Total cumulative grid capacity: 3,891.3 GW (+16.1% YoY); solar +35.4%, wind +22.9%</p>
          </div>
        </div>
        ${renderHorizontalBarChart({
          title: 'China 2025 installed power generation capacity by source in GW',
          items: powerBars,
          fmt: (v) => `${v.toLocaleString('en-US')} GW`,
          rowHeight: 36,
        })}
        <div class="panel-foot"><span>NBS Statistical Communique · 2025</span><span>+430 GW solar &amp; wind added in 2025</span></div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Health Technical Workforce (13.40M, 2025)</h2>
            <p class="panel-sub">Licensed physicians, registered nurses, and allied clinical specialists</p>
          </div>
        </div>
        ${renderDonutChart({
          title: 'China 2025 health technical personnel breakdown',
          slices: HEALTH_ENERGY_DATA.healthPersonnelSplit,
          centerTop: '13.40M',
          centerBottom: 'Personnel',
        })}
        <div class="panel-foot"><span>NBS &amp; NHC 2025</span><span>5.29M physicians · 6.03M nurses</span></div>
      </article>
    </section>

    <article class="panel">
      <div class="table-toolbar">
        <div>
          <h2 class="panel-title">Health &amp; Clean Energy Summary Table (2025)</h2>
          <p class="panel-sub">Verified national infrastructure benchmarks</p>
        </div>
        <button type="button" class="btn-export" data-export-table="health-table" data-export-name="china-health-energy-2025.csv">${esc(tr('Export CSV'))}</button>
      </div>
      <div class="table-scroll">
        <table id="health-table" class="data-table">
          <thead><tr><th>Indicator</th><th>2025 Verified Figure</th><th>Sub-Detail / YoY</th><th>Source</th></tr></thead>
          <tbody>
            <tr><td>Average Life Expectancy</td><td>79.25 years</td><td>Up from 79.0 years in 2024</td><td>NHC / NBS 2025</td></tr>
            <tr><td>Total Medical Beds</td><td>10.09 million</td><td>7.99M hospitals · 1.44M township</td><td>NBS 2025</td></tr>
            <tr><td>Health Technical Personnel</td><td>13.40 million</td><td>5.29M doctors · 6.03M nurses</td><td>NBS 2025</td></tr>
            <tr><td>Annual Medical Visits</td><td>10.58 billion</td><td>0.30B inpatient discharges</td><td>NBS 2025</td></tr>
            <tr><td>National Health Expenditure</td><td>${esc(formatMoneyTrillion(h.spendCnyT, currency))}</td><td>6.7% of GDP</td><td>NHC 2025</td></tr>
            <tr><td>Total Power Generation Capacity</td><td>3,891.3 GW</td><td>+16.1% YoY</td><td>NBS / NEA 2025</td></tr>
            <tr><td>Installed Solar Capacity</td><td>1,201.7 GW</td><td>+35.4% YoY (30.9% of grid)</td><td>NBS / NEA 2025</td></tr>
            <tr><td>Installed Wind Capacity</td><td>640.0 GW</td><td>+22.9% YoY (16.4% of grid)</td><td>NBS / NEA 2025</td></tr>
          </tbody>
        </table>
      </div>
    </article>`;
}

export function renderDomainView(route, state, tr) {
  switch (route) {
    case 'economy':
      return renderEconomy(state, tr);
    case 'population':
      return renderPopulation(state, tr);
    case 'labor':
      return renderLabor(state, tr);
    case 'prices':
      return renderPrices(state, tr);
    case 'trade':
      return renderTrade(state, tr);
    case 'education':
      return renderEducation(state, tr);
    case 'health':
      return renderHealthEnergy(state, tr);
    default:
      return renderEconomy(state, tr);
  }
}
