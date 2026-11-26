import { SEARCH_INDEX } from './data-overview.js';
import { renderOverview } from './overview-view.js';
import { attachChartInteractivity, esc } from './charts.js';

const VALID_ROUTES = new Set([
  'overview',
  'economy',
  'population',
  'labor',
  'prices',
  'trade',
  'education',
  'health',
  'regions',
  'methodology',
]);

const state = {
  route: 'overview',
  currency: 'CNY',
  range: '8y',
  lang: 'en',
  theme: 'light',
  regionFilter: 'All',
  sortKey: 'gdpCnyT',
  sortDir: 'desc',
  compareA: 'Guangdong',
  compareB: 'Jiangsu',
  calcAmount: 10000,
  calcYear: 2018,
  sectorMode: '2025',
  tradePartnerMode: 'blocs',
};

let zhDict = null;
const mainEl = document.getElementById('main-content');
const navEl = document.getElementById('domain-nav');
const tooltipEl = document.getElementById('chart-tooltip');
const searchInput = document.getElementById('indicator-search');
const searchBox = document.getElementById('search-results');
const langBtn = document.getElementById('lang-toggle');
const themeBtn = document.getElementById('theme-toggle');

function tr(text) {
  if (state.lang === 'zh' && zhDict && zhDict[text]) {
    return zhDict[text];
  }
  return text;
}

function parseRoute() {
  const raw = (window.location.hash || '#/').replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  return VALID_ROUTES.has(raw) ? raw : 'overview';
}

function syncChrome() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.dataset.theme = state.theme;
  langBtn.textContent = state.lang === 'zh' ? 'EN' : '中文';
  themeBtn.textContent = state.theme === 'dark' ? tr('Paper') : tr('Night');
  themeBtn.setAttribute('aria-pressed', String(state.theme === 'dark'));

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!el.dataset.enText) el.dataset.enText = el.textContent;
    el.textContent = tr(el.dataset.enText);
  });

  navEl.querySelectorAll('.nav-pill').forEach((link) => {
    const active = link.dataset.route === state.route;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  document.querySelectorAll('[data-range]').forEach((btn) => {
    const active = btn.dataset.range === state.range;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-currency]').forEach((btn) => {
    const active = btn.dataset.currency === state.currency;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

async function renderCurrentView() {
  state.route = parseRoute();
  syncChrome();
  tooltipEl.hidden = true;

  if (state.route === 'overview') {
    mainEl.innerHTML = renderOverview(state, tr);
    return;
  }

  if (state.route === 'regions' || state.route === 'methodology') {
    const mod = await import('./regions-view.js');
    mainEl.innerHTML =
      state.route === 'regions' ? mod.renderRegionsView(state, tr) : mod.renderMethodologyView(state, tr);
    return;
  }

  const mod = await import('./domain-views.js');
  mainEl.innerHTML = mod.renderDomainView(state.route, state, tr);
}

function bindGlobalControls() {
  document.querySelectorAll('[data-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.range = btn.dataset.range;
      renderCurrentView();
    });
  });

  document.querySelectorAll('[data-currency]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.currency = btn.dataset.currency;
      renderCurrentView();
    });
  });

  langBtn.addEventListener('click', async () => {
    if (state.lang === 'en') {
      if (!zhDict) {
        const mod = await import('./i18n-zh.js');
        zhDict = mod.ZH_DICT;
      }
      state.lang = 'zh';
    } else {
      state.lang = 'en';
    }
    renderCurrentView();
  });

  themeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    syncChrome();
  });

  const renderSearchList = (q) => {
    const needle = q.trim().toLowerCase();
    if (!needle) {
      searchBox.hidden = true;
      searchBox.innerHTML = '';
      return;
    }
    const matches = SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(needle) ||
        item.domain.toLowerCase().includes(needle) ||
        item.keywords.includes(needle)
    ).slice(0, 7);

    if (!matches.length) {
      searchBox.innerHTML = `<div class="search-item"><span>${esc(tr('No matching indicator found'))}</span></div>`;
      searchBox.hidden = false;
      return;
    }

    searchBox.innerHTML = matches
      .map(
        (m) => `
        <button type="button" class="search-item" role="option" data-jump="${m.route}">
          <span>${esc(tr(m.title))}<span class="search-item-domain">${esc(tr(m.domain))}</span></span>
          <span class="search-item-val">${esc(m.value)}</span>
        </button>`
      )
      .join('');
    searchBox.hidden = false;
  };

  searchInput.addEventListener('input', () => renderSearchList(searchInput.value));
  searchInput.addEventListener('focus', () => {
    if (searchInput.value.trim()) renderSearchList(searchInput.value);
  });

  searchBox.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-jump]');
    if (!btn) return;
    window.location.hash = btn.dataset.jump;
    searchInput.value = '';
    searchBox.hidden = true;
  });

  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('.search-wrap')) {
      searchBox.hidden = true;
    }
  });
}

function bindMainInteractions() {
  mainEl.addEventListener('click', async (ev) => {
    const regionBtn = ev.target.closest('[data-region-filter]');
    if (regionBtn) {
      state.regionFilter = regionBtn.dataset.regionFilter;
      renderCurrentView();
      return;
    }

    const sortTh = ev.target.closest('[data-sort]');
    if (sortTh) {
      const key = sortTh.dataset.sort;
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === 'desc' ? 'asc' : 'desc';
      } else {
        state.sortKey = key;
        state.sortDir = key === 'name' ? 'asc' : 'desc';
      }
      renderCurrentView();
      return;
    }

    const sectorBtn = ev.target.closest('[data-sector-mode]');
    if (sectorBtn) {
      state.sectorMode = sectorBtn.dataset.sectorMode;
      renderCurrentView();
      return;
    }

    const exportBtn = ev.target.closest('[data-export-table]');
    if (exportBtn) {
      const tableId = exportBtn.dataset.exportTable;
      const filename = exportBtn.dataset.exportName || 'meridian-cn-data.csv';
      const mod = await import('./export-csv.js');
      mod.downloadTableAsCsv(tableId, filename, exportBtn);
    }
  });

  mainEl.addEventListener('input', (ev) => {
    if (ev.target.id === 'cpi-amount') {
      const val = Number(ev.target.value);
      state.calcAmount = Number.isFinite(val) && val >= 0 ? val : 0;
      renderCurrentView();
    }
  });

  mainEl.addEventListener('change', (ev) => {
    if (ev.target.id === 'cpi-year') {
      state.calcYear = Number(ev.target.value);
      renderCurrentView();
    } else if (ev.target.id === 'compare-a') {
      state.compareA = ev.target.value;
      renderCurrentView();
    } else if (ev.target.id === 'compare-b') {
      state.compareB = ev.target.value;
      renderCurrentView();
    }
  });
}

attachChartInteractivity(mainEl, tooltipEl);
bindGlobalControls();
bindMainInteractions();
window.addEventListener('hashchange', renderCurrentView);
renderCurrentView();
