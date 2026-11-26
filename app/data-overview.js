// Verified 2018-2025 headline indicators for Mainland China.
// Sources: National Bureau of Statistics of China (NBS Statistical Communique 2025,
// released Feb 28, 2026; 5th National Economic Census revisions) and
// General Administration of Customs of China (GACC 2025).

export const FX_CNY_PER_USD = 7.19;

export const YEARS_ALL = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

export const HEADLINE_KPIS = [
  {
    id: 'gdp',
    route: '#/economy',
    label: 'Nominal GDP',
    valueCny: 140.19,
    unitType: 'trillion',
    delta: '+5.0% real',
    deltaTone: 'pos',
    tone: 'accent',
    source: 'NBS · 2025',
    sub: '¥99,665 / capita',
    series: [93.60, 100.59, 103.49, 117.38, 123.40, 129.43, 134.81, 140.19],
  },
  {
    id: 'pop',
    route: '#/population',
    label: 'Total Population',
    display: '1,404.89M',
    delta: '-2.41‰',
    deltaTone: 'neg',
    tone: 'vermilion',
    source: 'NBS · 2025',
    sub: '7.92M births',
    series: [1405.41, 1410.08, 1412.12, 1412.60, 1411.75, 1409.67, 1408.28, 1404.89],
  },
  {
    id: 'urban',
    route: '#/population',
    label: 'Urbanization',
    display: '67.89%',
    delta: '+0.89 pp',
    deltaTone: 'pos',
    tone: 'sage',
    source: 'NBS · 2025',
    sub: '~954M urban',
    series: [59.58, 60.60, 63.89, 64.72, 65.22, 66.16, 67.00, 67.89],
  },
  {
    id: 'unemp',
    route: '#/labor',
    label: 'Urban Unemp.',
    display: '5.2%',
    delta: '5.1% Dec',
    deltaTone: 'flat',
    tone: 'ochre',
    source: 'NBS · 2025',
    sub: '12.67M new jobs',
    series: [5.0, 5.2, 5.6, 5.1, 5.6, 5.2, 5.1, 5.2],
  },
  {
    id: 'cpi',
    route: '#/prices',
    label: 'Consumer Prices',
    display: '0.0%',
    delta: 'PPI -2.6%',
    deltaTone: 'flat',
    tone: 'plum',
    source: 'NBS · 2025',
    sub: 'Annual CPI YoY',
    series: [2.1, 2.9, 2.5, 0.9, 2.0, 0.2, 0.2, 0.0],
  },
  {
    id: 'trade',
    route: '#/trade',
    label: 'Goods Trade',
    valueCny: 45.47,
    unitType: 'trillion',
    delta: '+3.8% YoY',
    deltaTone: 'pos',
    tone: 'accent',
    source: 'GACC · 2025',
    sub: '+¥8.51T surplus',
    series: [30.51, 31.55, 32.16, 39.10, 42.07, 41.76, 43.85, 45.47],
  },
];

export const GDP_OVERVIEW_SERIES = {
  years: YEARS_ALL,
  nominalCnyT: [93.60, 100.59, 103.49, 117.38, 123.40, 129.43, 134.81, 140.19],
  realGrowthPct: [6.75, 6.0, 2.2, 8.1, 3.0, 5.2, 5.0, 5.0],
  source: 'National Bureau of Statistics of China (NBS), 2018–2025 (2023–24 revised via 5th Economic Census)',
};

export const INDUSTRY_SHARE_2025 = [
  { id: 'tertiary', label: 'Services (Tertiary)', valueCnyT: 80.89, share: 57.7, growth: '+5.4%', color: '#0D5C75' },
  { id: 'secondary', label: 'Industry & Constr.', valueCnyT: 49.97, share: 35.6, growth: '+4.5%', color: '#C44530' },
  { id: 'primary', label: 'Agriculture (Primary)', valueCnyT: 9.33, share: 6.7, growth: '+3.9%', color: '#25735C' },
];

export const VITAL_OVERVIEW_SERIES = {
  years: YEARS_ALL,
  birthsM: [15.23, 14.65, 12.02, 10.62, 9.56, 9.02, 9.54, 7.92],
  deathsM: [9.93, 9.98, 10.02, 10.14, 10.41, 11.10, 10.93, 11.31],
  source: 'NBS China Statistical Yearbook & 2025 Statistical Communique',
};

export const TRADE_OVERVIEW_SERIES = {
  years: YEARS_ALL,
  exportsCnyT: [16.42, 17.23, 17.93, 21.73, 23.97, 23.77, 25.45, 26.99],
  importsCnyT: [14.09, 14.32, 14.23, 17.37, 18.10, 17.99, 18.39, 18.48],
  source: 'General Administration of Customs (GACC), 2018–2025',
};

export const DOMAIN_DIRECTORY = [
  { route: '#/economy', title: 'GDP & Economy', stat: '¥140.19T', meta: '5.0% real · NBS 2025' },
  { route: '#/population', title: 'Population', stat: '23.0% age 60+', meta: '323.4M seniors · NBS 2025' },
  { route: '#/labor', title: 'Employment & Income', stat: '¥43,377 / yr', meta: '+5.0% real · NBS 2025' },
  { route: '#/prices', title: 'Prices & Inflation', stat: 'CPI 0.0%', meta: 'PPI -2.6% · NBS 2025' },
  { route: '#/trade', title: 'Foreign Trade', stat: '¥8.51T surplus', meta: 'ASEAN #1 · GACC 2025' },
  { route: '#/education', title: 'Education & R&D', stat: '2.80% R&D/GDP', meta: '61.3% tertiary · MOE 2025' },
  { route: '#/health', title: 'Health & Energy', stat: '79.25 yrs', meta: '1,842 GW wind+solar · 2025' },
  { route: '#/regions', title: 'Provincial Atlas', stat: '12 Economies', meta: 'Guangdong ¥14.58T · 2025' },
];

export const SEARCH_INDEX = [
  { title: 'Nominal GDP (2025)', value: '¥140.19T (+5.0%)', domain: 'GDP & Economy', route: '#/economy', keywords: 'gdp economy output trillion growth' },
  { title: 'GDP per Capita (2025)', value: '¥99,665 (+5.1%)', domain: 'GDP & Economy', route: '#/economy', keywords: 'gdp per capita income output' },
  { title: 'Services Sector Share', value: '57.7% (¥80.89T)', domain: 'GDP & Economy', route: '#/economy', keywords: 'tertiary services industry structure' },
  { title: 'Total Population (2025)', value: '1,404.89M (-2.41‰)', domain: 'Population', route: '#/population', keywords: 'population demographics people total' },
  { title: 'Annual Births & Deaths', value: '7.92M / 11.31M', domain: 'Population', route: '#/population', keywords: 'births deaths fertility mortality natural growth' },
  { title: 'Population Aged 60+', value: '323.38M (23.0%)', domain: 'Population', route: '#/population', keywords: 'aging elderly seniors 60 65 age structure' },
  { title: 'Urbanization Rate', value: '67.89% (+0.89 pp)', domain: 'Population', route: '#/population', keywords: 'urbanization cities urban rural population' },
  { title: 'Surveyed Urban Unemployment', value: '5.2% (5.1% Dec)', domain: 'Employment & Income', route: '#/labor', keywords: 'unemployment jobs labor workforce' },
  { title: 'Total Employed Persons', value: '725.04M (65.6% urban)', domain: 'Employment & Income', route: '#/labor', keywords: 'employment workers urban new jobs 12.67m' },
  { title: 'Disposable Income Nationwide', value: '¥43,377 (+5.0%)', domain: 'Employment & Income', route: '#/labor', keywords: 'income wages disposable household urban rural' },
  { title: 'Consumer Price Index (CPI)', value: '0.0% YoY (2025)', domain: 'Prices & CPI', route: '#/prices', keywords: 'cpi inflation prices consumer basket calculator' },
  { title: 'Producer Price Index (PPI)', value: '-2.6% YoY (2025)', domain: 'Prices & CPI', route: '#/prices', keywords: 'ppi factory gate deflation industrial prices' },
  { title: 'Foreign Goods Trade Total', value: '¥45.47T (+3.8%)', domain: 'Foreign Trade', route: '#/trade', keywords: 'trade exports imports surplus customs gacc' },
  { title: 'ASEAN Bilateral Trade', value: '¥7.55T (+8.0%)', domain: 'Foreign Trade', route: '#/trade', keywords: 'asean eu us trade partners belt road' },
  { title: 'R&D Expenditure Intensity', value: '2.80% of GDP (¥3.93T)', domain: 'Education & R&D', route: '#/education', keywords: 'r&d research innovation science spending' },
  { title: 'Higher Education Enrollment', value: '61.3% (48.73M)', domain: 'Education & R&D', route: '#/education', keywords: 'education university students undergraduate postgraduate' },
  { title: 'Life Expectancy at Birth', value: '79.25 years (2025)', domain: 'Health & Energy', route: '#/health', keywords: 'health life expectancy hospitals beds doctors nurses' },
  { title: 'Solar & Wind Power Capacity', value: '1,841.7 GW (47.3%)', domain: 'Health & Energy', route: '#/health', keywords: 'energy solar wind renewable power electricity grid' },
  { title: 'Guangdong Provincial GDP', value: '¥14.58T (+3.9%)', domain: 'Provinces', route: '#/regions', keywords: 'guangdong province region gdp compare' },
  { title: 'Jiangsu Provincial GDP', value: '¥14.24T (+5.3%)', domain: 'Provinces', route: '#/regions', keywords: 'jiangsu province region gdp compare' },
  { title: 'Shandong Provincial GDP', value: '¥10.32T (+5.5%)', domain: 'Provinces', route: '#/regions', keywords: 'shandong province region gdp compare' },
  { title: 'Shanghai & Beijing GDP', value: '¥5.67T / ¥5.21T', domain: 'Provinces', route: '#/regions', keywords: 'shanghai beijing municipality gdp per capita' },
];

export function formatMoneyTrillion(cnyVal, currency, digits = 2) {
  if (currency === 'USD') {
    return `$${(cnyVal / FX_CNY_PER_USD).toFixed(digits)}T`;
  }
  return `¥${cnyVal.toFixed(digits)}T`;
}

export function formatMoneyYuan(cnyVal, currency) {
  if (currency === 'USD') {
    return `$${Math.round(cnyVal / FX_CNY_PER_USD).toLocaleString('en-US')}`;
  }
  return `¥${Math.round(cnyVal).toLocaleString('en-US')}`;
}

export function sliceByRange(arr, range) {
  return range === '5y' ? arr.slice(-5) : arr;
}
