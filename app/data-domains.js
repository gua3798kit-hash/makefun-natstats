// Detailed verified 2018-2025 thematic datasets for Mainland China.
// Lazy-loaded when a user enters any thematic domain view.
import { YEARS_ALL } from './data-overview.js';

export const ECONOMY_DATA = {
  years: YEARS_ALL,
  nominalCnyT: [93.60, 100.59, 103.49, 117.38, 123.40, 129.43, 134.81, 140.19],
  realGrowthPct: [6.75, 6.0, 2.2, 8.1, 3.0, 5.2, 5.0, 5.0],
  gdpPerCapitaCny: [66600, 71336, 73287, 83095, 87409, 91815, 95749, 99665],
  sectorsByYear: {
    '2025': [
      { label: 'Tertiary (Services)', valueCnyT: 80.89, share: 57.7, growth: '+5.4%', color: '#0D5C75' },
      { label: 'Secondary (Industry)', valueCnyT: 49.97, share: 35.6, growth: '+4.5%', color: '#C44530' },
      { label: 'Primary (Agriculture)', valueCnyT: 9.33, share: 6.7, growth: '+3.9%', color: '#25735C' },
    ],
    '2024': [
      { label: 'Tertiary (Services)', valueCnyT: 76.61, share: 56.8, growth: '+5.1%', color: '#0D5C75' },
      { label: 'Secondary (Industry)', valueCnyT: 49.03, share: 36.4, growth: '+5.0%', color: '#C44530' },
      { label: 'Primary (Agriculture)', valueCnyT: 9.16, share: 6.8, growth: '+3.7%', color: '#25735C' },
    ],
  },
  source: 'NBS National Economic Accounting & 2025 Statistical Communique (Feb 2026)',
};

export const POPULATION_DATA = {
  years: YEARS_ALL,
  totalM: [1405.41, 1410.08, 1412.12, 1412.60, 1411.75, 1409.67, 1408.28, 1404.89],
  birthsM: [15.23, 14.65, 12.02, 10.62, 9.56, 9.02, 9.54, 7.92],
  deathsM: [9.93, 9.98, 10.02, 10.14, 10.41, 11.10, 10.93, 11.31],
  natGrowthPermille: [3.81, 3.32, 1.45, 0.34, -0.60, -1.48, -0.99, -2.41],
  urbanizationPct: [59.58, 60.60, 63.89, 64.72, 65.22, 66.16, 67.00, 67.89],
  ageGroups2025: [
    { label: 'Working Age (16–59)', share: 60.6, countM: 851.36, color: '#0D5C75' },
    { label: 'Seniors (60 and over)', share: 23.0, countM: 323.38, color: '#C44530' },
    { label: 'Youth (0–15)', share: 16.4, countM: 230.15, color: '#25735C' },
  ],
  age65Plus2025: { countM: 223.65, share: 15.9 },
  source: 'NBS 2025 Statistical Communique & 2025 1% National Population Sample Survey',
};

export const LABOR_DATA = {
  years: YEARS_ALL,
  urbanUnempPct: [5.0, 5.2, 5.6, 5.1, 5.6, 5.2, 5.1, 5.2],
  incomeNationCny: [28228, 30733, 32189, 35128, 36883, 39218, 41314, 43377],
  incomeUrbanCny: [39251, 42359, 43834, 47412, 49283, 51821, 54188, 56502],
  incomeRuralCny: [14617, 16021, 17131, 18931, 20133, 21691, 23119, 24456],
  incomeComponents2025: [
    { label: 'Wages & Salaries', share: 56.6, cny: 24555, color: '#0D5C75' },
    { label: 'Net Transfers', share: 18.6, cny: 8080, color: '#25735C' },
    { label: 'Net Business Income', share: 16.7, cny: 7252, color: '#B27B1D' },
    { label: 'Net Property Income', share: 8.0, cny: 3490, color: '#694D75' },
  ],
  employment2025: {
    totalEmployedM: 725.04,
    urbanEmployedM: 475.35,
    urbanSharePct: 65.6,
    urbanNewJobsM: 12.67,
    consumptionCny: 29476,
    medianIncomeCny: 36231,
  },
  source: 'NBS Household Income Survey & 2025 Statistical Communique',
};

export const PRICES_DATA = {
  years: YEARS_ALL,
  cpiPct: [2.1, 2.9, 2.5, 0.9, 2.0, 0.2, 0.2, 0.0],
  ppiPct: [3.5, -0.3, -1.8, 8.1, 4.1, -3.0, -2.2, -2.6],
  cpiBasket2025: [
    { label: 'Other Goods & Services', value: 9.3 },
    { label: 'Clothing', value: 1.5 },
    { label: 'Household Daily Articles', value: 0.9 },
    { label: 'Education, Culture & Rec.', value: 0.8 },
    { label: 'Medical & Health Care', value: 0.8 },
    { label: 'Housing & Residence', value: 0.1 },
    { label: 'Food, Tobacco & Alcohol', value: -0.7 },
    { label: 'Transport & Telecom', value: -2.6 },
  ],
  source: 'NBS Monthly Price Survey & 2025 Statistical Communique',
};

export const TRADE_DATA = {
  years: YEARS_ALL,
  totalCnyT: [30.51, 31.55, 32.16, 39.10, 42.07, 41.76, 43.85, 45.47],
  exportsCnyT: [16.42, 17.23, 17.93, 21.73, 23.97, 23.77, 25.45, 26.99],
  importsCnyT: [14.09, 14.32, 14.23, 17.37, 18.10, 17.99, 18.39, 18.48],
  surplusCnyT: [2.33, 2.92, 3.70, 4.36, 5.87, 5.78, 7.06, 8.51],
  partners2025: [
    { label: 'Belt & Road Partners', valueCnyT: 23.60, growth: '+6.3%', color: '#0D5C75', extra: '51.9% of total trade' },
    { label: 'ASEAN Bloc (#1)', valueCnyT: 7.55, growth: '+8.0%', color: '#25735C', extra: 'Largest trading bloc' },
    { label: 'European Union (#2)', valueCnyT: 5.93, growth: '+6.0%', color: '#B27B1D', extra: '13.0% of total trade' },
    { label: 'United States', valueCnyT: 4.03, growth: 'Tariff headwinds', color: '#C44530', extra: '~$560B bilateral goods' },
    { label: 'South Korea', valueCnyT: 2.38, growth: 'Tech supply chain', color: '#694D75', extra: '~$330B bilateral goods' },
    { label: 'Japan', valueCnyT: 2.22, growth: 'Machinery & parts', color: '#4B6B8A', extra: '~$308B bilateral goods' },
  ],
  exportStructure2025: [
    { label: 'Machinery & Electronics', share: 61.0, detail: '¥16.47T (EVs, ICs, PV, batteries)', color: '#0D5C75' },
    { label: 'Other Manufactured & Goods', share: 39.0, detail: '¥10.52T (Textiles, chemicals, steel)', color: '#B27B1D' },
  ],
  source: 'General Administration of Customs of China (GACC), Jan 2026 Release',
};

export const EDUCATION_DATA = {
  years: YEARS_ALL,
  rdIntensityPct: [2.10, 2.20, 2.36, 2.38, 2.49, 2.58, 2.69, 2.80],
  rdSpendCnyT: [1.97, 2.21, 2.44, 2.80, 3.09, 3.34, 3.61, 3.93],
  tertiaryGrossPct: [48.1, 51.6, 54.4, 57.8, 59.6, 60.2, 60.8, 61.3],
  highlights2025: {
    totalHigherEdM: 48.73,
    undergradVocM: 39.54,
    postgradM: 4.30,
    avgSchoolingYrs: 11.3,
    enterpriseRdSharePct: 77.0,
  },
  source: 'Ministry of Education (MOE) & NBS Science and Technology Bulletin, 2025',
};

export const HEALTH_ENERGY_DATA = {
  health2025: {
    lifeExpectancyYrs: 79.25,
    lifeExpectancy2024: 79.0,
    totalBedsM: 10.09,
    hospitalBedsM: 7.99,
    townshipBedsM: 1.44,
    personnelM: 13.40,
    physiciansM: 5.29,
    nursesM: 6.03,
    visitsB: 10.58,
    spendCnyT: 9.34,
    spendGdpPct: 6.7,
  },
  healthPersonnelSplit: [
    { label: 'Registered Nurses', share: 45.0, detail: '6.03M personnel', color: '#0D5C75' },
    { label: 'Licensed Physicians', share: 39.5, detail: '5.29M doctors & asst.', color: '#25735C' },
    { label: 'Other Health Techs', share: 15.5, detail: '2.08M pharmacists & lab', color: '#B27B1D' },
  ],
  powerMix2025: [
    { label: 'Thermal & Other', gw: 1525.0, share: 39.2, color: '#647488', detail: 'Coal, gas & other' },
    { label: 'Solar Power (PV)', gw: 1201.7, share: 30.9, color: '#B27B1D', detail: '1,201.7 GW (+35.4%)' },
    { label: 'Wind Power', gw: 640.0, share: 16.4, color: '#25735C', detail: '640.0 GW (+22.9%)' },
    { label: 'Hydro & Nuclear', gw: 524.6, share: 13.5, color: '#0D5C75', detail: '524.6 GW baseload clean' },
  ],
  totalPowerGw: 3891.3,
  source: 'National Health Commission (NHC), NBS & National Energy Administration (NEA), 2025',
};
