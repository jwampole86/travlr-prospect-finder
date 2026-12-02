import type { BuildDualAnalysisInput } from './leadDualAnalysis';

export const sellEarnInput: BuildDualAnalysisInput = {
  sale: { valueLow: 780000, valueHigh: 860000 },
  path: {
    eligibility: 'eligible', saleTimelineMonths: 4, propertyReady: true,
    rental: { occupancy: 0.62, adr: 285, windowDays: 120, expenseRatio: 0.44 },
  },
  now: new Date('2026-12-02T00:00:00Z'),
};
