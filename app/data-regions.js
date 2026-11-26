// Verified 2025 provincial/municipal accounts & official methodology ledger.
// Sources: National Bureau of Statistics of China (NBS) & Provincial Statistical Communiques 2025.

export const PROVINCES_2025 = [
  { name: 'Guangdong', region: 'East', gdpCnyT: 14.58, growthPct: 3.9, popM: 127.1, color: '#0D5C75' },
  { name: 'Jiangsu', region: 'East', gdpCnyT: 14.24, growthPct: 5.3, popM: 85.2, color: '#0D5C75' },
  { name: 'Shandong', region: 'East', gdpCnyT: 10.32, growthPct: 5.5, popM: 101.2, color: '#0D5C75' },
  { name: 'Zhejiang', region: 'East', gdpCnyT: 9.45, growthPct: 5.5, popM: 66.3, color: '#0D5C75' },
  { name: 'Sichuan', region: 'West', gdpCnyT: 6.77, growthPct: 5.5, popM: 83.7, color: '#25735C' },
  { name: 'Henan', region: 'Central', gdpCnyT: 6.66, growthPct: 5.6, popM: 98.2, color: '#B27B1D' },
  { name: 'Hubei', region: 'Central', gdpCnyT: 6.27, growthPct: 5.5, popM: 58.4, color: '#B27B1D' },
  { name: 'Fujian', region: 'East', gdpCnyT: 6.02, growthPct: 5.0, popM: 41.9, color: '#0D5C75' },
  { name: 'Shanghai', region: 'Municipality', gdpCnyT: 5.67, growthPct: 5.4, popM: 24.9, color: '#C44530' },
  { name: 'Hunan', region: 'Central', gdpCnyT: 5.53, growthPct: 4.8, popM: 65.7, color: '#B27B1D' },
  { name: 'Anhui', region: 'Central', gdpCnyT: 5.30, growthPct: 5.8, popM: 61.2, color: '#B27B1D' },
  { name: 'Beijing', region: 'Municipality', gdpCnyT: 5.21, growthPct: 5.4, popM: 21.9, color: '#C44530' },
].map((p) => ({
  ...p,
  perCapitaCny: Math.round((p.gdpCnyT * 1e12) / (p.popM * 1e6)),
  nationalSharePct: Number(((p.gdpCnyT / 140.19) * 100).toFixed(1)),
}));

export const METHODOLOGY_SOURCES = [
  {
    agency: 'National Bureau of Statistics of China (NBS)',
    publication: 'Statistical Communique on the 2025 National Economic and Social Development',
    release: 'February 28, 2026',
    coverage: 'GDP, three-industry value added, population, vital rates, urbanization, CPI/PPI, household income, employment, R&D intensity, installed power capacity.',
  },
  {
    agency: 'NBS Fifth National Economic Census & Final Verification',
    publication: 'Revised 2023 GDP Accounting & 2024 Final Verified National Accounts',
    release: 'December 2024 – December 2025',
    coverage: 'Incorporated updated urban residential housing service methodology, revising 2023 GDP to ¥129.43T and finalizing 2024 GDP at ¥134.81T.',
  },
  {
    agency: 'NBS National Population Sample Survey',
    publication: 'Communiqué of the 2025 1% National Population Sample Survey',
    release: 'Early 2026 (Ref: Nov 1, 2025)',
    coverage: 'Detailed age-cohort verification confirming aging transition (23.0% aged 60+ at year-end, 15.9% aged 65+).',
  },
  {
    agency: 'General Administration of Customs of China (GACC)',
    publication: '2025 Annual Import & Export Customs Statistics Bulletin',
    release: 'January 2026',
    coverage: 'Merchandise trade totals (¥45.47T), exports (¥26.99T), imports (¥18.48T), trade surplus (¥8.51T), partner blocs (ASEAN, EU, BRI), and electromechanical share (61.0%).',
  },
  {
    agency: 'Ministry of Education of China (MOE)',
    publication: '2025 National Education Development Statistical Bulletin',
    release: '2026',
    coverage: 'Higher education gross enrollment ratio (61.3%), total enrollment (48.73M), undergraduate/vocational (39.54M), postgraduate (4.30M), and schooling attainment (11.3 yrs).',
  },
  {
    agency: 'National Health Commission (NHC) & NEA',
    publication: '2025 Public Health Bulletin & National Electric Power Industry Statistics',
    release: 'Early 2026',
    coverage: 'Life expectancy (79.25 yrs), 10.09M beds, 13.40M health technical personnel, 10.58B medical visits, and 3,891.3 GW total power capacity (1,201.7 GW solar, 640.0 GW wind).',
  },
];

export const DEFINITIONS_NOTES = [
  {
    term: 'Geographic Scope',
    detail: 'All national totals reflect Mainland China (31 provinces, autonomous regions, and direct-administered municipalities), excluding Hong Kong SAR, Macao SAR, and Taiwan unless explicitly listed in bilateral trade.',
  },
  {
    term: 'Real vs. Nominal Growth',
    detail: 'GDP levels are reported at current prices (nominal), while annual GDP growth rates are calculated at constant prices (real). Currency conversion to USD uses the 2025 annual average reference rate of ¥7.19 per USD for uniform comparison.',
  },
  {
    term: 'Surveyed Urban Unemployment',
    detail: 'Derived from monthly NBS household labor force surveys covering permanent urban residents regardless of hukou registration status, thereby capturing urban migrant workers.',
  },
  {
    term: 'Independent Reference Status',
    detail: 'Meridian CN is an independent, offline-first statistical reference application built for open public inspection. It is not affiliated with or endorsed by any government bureau.',
  },
];
