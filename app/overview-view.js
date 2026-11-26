import {
  HEADLINE_KPIS,
  GDP_OVERVIEW_SERIES,
  INDUSTRY_SHARE_2025,
  VITAL_OVERVIEW_SERIES,
  TRADE_OVERVIEW_SERIES,
  DOMAIN_DIRECTORY,
  FX_CNY_PER_USD,
  formatMoneyTrillion,
  sliceByRange,
} from './data-overview.js';
import {
  esc,
  renderSparkline,
  renderComboChart,
  renderDonutChart,
  renderLineChart,
  renderGroupedBarChart,
} from './charts.js';

const TONE_COLOR = {
  accent: '#0D5C75',
  vermilion: '#C44530',
  sage: '#25735C',
  ochre: '#B27B1D',
  plum: '#694D75',
};

export function renderOverview(state, tr) {
  const { currency, range } = state;
  const years = sliceByRange(GDP_OVERVIEW_SERIES.years, range);
  const gdpVals = sliceByRange(GDP_OVERVIEW_SERIES.nominalCnyT, range).map((v) =>
    currency === 'USD' ? Number((v / FX_CNY_PER_USD).toFixed(2)) : v
  );
  const gdpGrowth = sliceByRange(GDP_OVERVIEW_SERIES.realGrowthPct, range);

  const births = sliceByRange(VITAL_OVERVIEW_SERIES.birthsM, range);
  const deaths = sliceByRange(VITAL_OVERVIEW_SERIES.deathsM, range);

  const exportsVals = sliceByRange(TRADE_OVERVIEW_SERIES.exportsCnyT, range).map((v) =>
    currency === 'USD' ? Number((v / FX_CNY_PER_USD).toFixed(2)) : v
  );
  const importsVals = sliceByRange(TRADE_OVERVIEW_SERIES.importsCnyT, range).map((v) =>
    currency === 'USD' ? Number((v / FX_CNY_PER_USD).toFixed(2)) : v
  );

  const unitSym = currency === 'USD' ? '$' : '¥';
  const kpiCards = HEADLINE_KPIS.map((k) => {
    const val = k.unitType === 'trillion' ? formatMoneyTrillion(k.valueCny, currency) : k.display;
    const sub =
      k.id === 'gdp' && currency === 'USD'
        ? '$13,862 / capita'
        : k.id === 'trade' && currency === 'USD'
          ? '+$1.18T surplus'
          : k.sub;
    const sparkSeries = sliceByRange(k.series, range);
    return `
      <a class="kpi-card" href="${k.route}" data-tone="${k.tone}">
        <div class="kpi-label">${esc(tr(k.label))}</div>
        <div class="kpi-main">
          <span class="kpi-value">${esc(val)}</span>
          <span class="kpi-delta delta-${k.deltaTone}">${esc(k.delta)}</span>
        </div>
        ${renderSparkline(sparkSeries, TONE_COLOR[k.tone])}
        <div class="kpi-foot">
          <span>${esc(sub)}</span>
          <span>${esc(k.source)}</span>
        </div>
      </a>`;
  }).join('');

  const donutSlices = INDUSTRY_SHARE_2025.map((s) => ({
    label: tr(s.label),
    share: s.share,
    color: s.color,
    detail: `${formatMoneyTrillion(s.valueCnyT, currency)} · ${s.growth} real`,
  }));

  const dirCards = DOMAIN_DIRECTORY.map((d) => {
    let stat = d.stat;
    if (currency === 'USD') {
      if (d.route === '#/economy') stat = formatMoneyTrillion(140.19, 'USD');
      if (d.route === '#/labor') stat = '$6,033 / yr';
      if (d.route === '#/trade') stat = `${formatMoneyTrillion(8.51, 'USD')} surplus`;
    }
    return `
      <a class="dir-card" href="${d.route}">
        <span class="dir-card-title">${esc(tr(d.title))}</span>
        <span class="dir-card-stat">${esc(stat)}</span>
        <span class="dir-card-meta">${esc(d.meta)}</span>
      </a>`;
  }).join('');

  return `
    <section class="section-head">
      <div>
        <p class="section-kicker">${esc(tr('National Statistical Portrait · People’s Republic of China'))}</p>
        <h1 class="section-title">${esc(tr('China Key Indicators Dashboard'))}</h1>
        <p class="section-desc">${esc(tr('Verified 2018–2025 official series (NBS, GACC, MOE, NHC, NEA). Toggle currency, window, or click any card.'))}</p>
      </div>
      <div class="edition-badge">
        <span class="edition-dot" aria-hidden="true"></span>
        <span>${esc(tr('Latest Full Year: 2025 · Released Feb 2026'))}</span>
      </div>
    </section>

    <section class="kpi-grid" aria-label="Headline national indicators">
      ${kpiCards}
    </section>

    <section class="grid-hero">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${esc(tr('Gross Domestic Product & Real Growth'))} (${years[0]}–${years[years.length - 1]})</h2>
            <p class="panel-sub">${esc(tr('Nominal output'))} (${unitSym} ${esc(tr('trillions'))}) ${esc(tr('with constant-price annual real growth rate'))} (%)</p>
          </div>
          <div class="panel-actions">
            <a class="panel-link" href="#/economy">${esc(tr('Full Economy'))} →</a>
          </div>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-swatch" style="background:#0D5C75"></span>${esc(tr('Nominal GDP'))} (${unitSym}T)</span>
          <span class="legend-item"><span class="legend-line" style="background:#C44530"></span>${esc(tr('Real GDP Growth'))} (%)</span>
        </div>
        ${renderComboChart({
          title: `China Nominal GDP (${unitSym}T) and Real Growth (%) ${years[0]}-${years[years.length - 1]}`,
          labels: years.map(String),
          bars: gdpVals,
          line: gdpGrowth,
          barLabel: `Nominal GDP (${currency})`,
          lineLabel: 'Real Growth',
          barFmt: (v, short) => (short ? `${unitSym}${Math.round(v)}T` : `${unitSym}${v.toFixed(2)}T`),
          lineFmt: (v) => `${v.toFixed(1)}%`,
          height: 158,
        })}
        <div class="panel-foot">
          <span>${esc(GDP_OVERVIEW_SERIES.source)}</span>
          <span>${esc(tr('2025 crossed ¥140T milestone'))}</span>
        </div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${esc(tr('GDP by Industry Sector (2025)'))}</h2>
            <p class="panel-sub">${esc(tr('Value-added composition & real YoY expansion'))}</p>
          </div>
          <a class="panel-link" href="#/economy">${esc(tr('Sectors'))} →</a>
        </div>
        ${renderDonutChart({
          title: 'China 2025 GDP share by primary, secondary, and tertiary industry',
          slices: donutSlices,
          centerTop: formatMoneyTrillion(140.19, currency),
          centerBottom: '2025 GDP',
          size: 136,
        })}
        <div class="panel-foot">
          <span>NBS Statistical Communique · 2025</span>
          <span>Services +0.9 pp vs 2024</span>
        </div>
      </article>
    </section>

    <section class="grid-3">
      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${esc(tr('Births vs. Deaths'))} (${years[0]}–2025)</h2>
            <p class="panel-sub">${esc(tr('Annual vital events (millions), Mainland China'))}</p>
          </div>
          <a class="panel-link" href="#/population">${esc(tr('Demographics'))} →</a>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-line" style="background:#0D5C75"></span>${esc(tr('Births'))}</span>
          <span class="legend-item"><span class="legend-line" style="background:#C44530"></span>${esc(tr('Deaths'))}</span>
        </div>
        ${renderLineChart({
          title: 'China annual births and deaths in millions',
          labels: years.map(String),
          series: [
            { name: 'Births', values: births, color: '#0D5C75', area: true },
            { name: 'Deaths', values: deaths, color: '#C44530', dashed: false },
          ],
          unit: 'M',
          yMinOverride: 6,
          callout: { label: '2022', text: '2022: -0.60‰ turn' },
          height: 136,
        })}
        <div class="panel-foot">
          <span>NBS · 2018–2025</span>
          <span>2025 gap: −3.39M</span>
        </div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${esc(tr('Foreign Goods Trade'))} (${years[0]}–2025)</h2>
            <p class="panel-sub">${esc(tr('Exports & imports'))} (${unitSym} ${esc(tr('trillions'))})</p>
          </div>
          <a class="panel-link" href="#/trade">${esc(tr('Trade'))} →</a>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-swatch" style="background:#0D5C75"></span>${esc(tr('Exports'))}</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#B27B1D"></span>${esc(tr('Imports'))}</span>
        </div>
        ${renderGroupedBarChart({
          title: 'China annual merchandise exports and imports',
          labels: years.map(String),
          groups: [
            { name: 'Exports', values: exportsVals, color: '#0D5C75' },
            { name: 'Imports', values: importsVals, color: '#B27B1D' },
          ],
          fmt: (v, short) => (short ? `${unitSym}${Math.round(v)}T` : `${unitSym}${v.toFixed(2)}T`),
          height: 136,
        })}
        <div class="panel-foot">
          <span>GACC · 2018–2025</span>
          <span>2025 surplus: ${formatMoneyTrillion(8.51, currency)}</span>
        </div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${esc(tr('Statistical Domains'))}</h2>
            <p class="panel-sub">${esc(tr('Explore detailed series, tables & calculators'))}</p>
          </div>
          <a class="panel-link" href="#/regions">${esc(tr('Provinces'))} →</a>
        </div>
        <div class="dir-list">
          ${dirCards}
        </div>
        <div class="panel-foot">
          <span>8 thematic sections · 12 provinces</span>
          <a href="#/methodology">${esc(tr('Sources'))}</a>
        </div>
      </article>
    </section>

    <section class="insight-strip" aria-label="2025 structural milestones">
      <div class="insight-card">
        <strong>${esc(tr('14th Five-Year Plan Milestone'))}</strong>
        <span>${esc(tr('Nominal GDP reached ¥140.19T in 2025 (5.0% real growth); R&D intensity climbed to 2.80% of GDP (¥3.93T), surpassing the OECD average.'))}</span>
      </div>
      <div class="insight-card" style="border-left-color:var(--sage)">
        <strong>${esc(tr('Clean Power Grid Crossover'))}</strong>
        <span>${esc(tr('Combined solar (1,201.7 GW) and wind (640.0 GW) capacity hit 47.3% of total power capacity (3,891.3 GW), overtaking thermal power for the first time.'))}</span>
      </div>
      <div class="insight-card" style="border-left-color:var(--vermilion)">
        <strong>${esc(tr('Urban-Rural Income Convergence'))}</strong>
        <span>${esc(tr('Rural disposable income rose 6.0% in real terms to ¥24,456 vs. urban ¥56,502 (+4.2%), narrowing the urban-to-rural ratio from 2.69× (2018) to 2.31×.'))}</span>
      </div>
    </section>
  `;
}
