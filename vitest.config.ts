import { defineConfig } from 'vitest/config';
import path from 'node:path';

// Scoped to the AVA assistant for now; the rest of the app has no unit tests yet.
export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  esbuild: { jsx: 'automatic' },
  test: {
    include: ['src/lib/ava/**/*.test.{ts,mjs}', 'src/lib/seller/**/*.test.ts', 'src/lib/auth/**/*.test.ts', 'src/app/api/sms/**/*.test.ts', 'src/lib/services/sourceCircuit.test.ts', 'src/lib/services/hotpadsResults.test.ts', 'src/lib/services/zillowPriceHistory.test.ts', 'src/lib/services/smsBrand.test.ts', 'src/lib/services/regulationResearchBudget.test.ts', 'src/lib/brands.test.ts', 'src/lib/agentPartnerTemplateSeeds.test.ts', 'src/lib/services/campaignFit.test.ts', 'src/lib/services/aiTaskPlan.test.ts', 'src/lib/strEstimate.test.ts', 'src/lib/dualAnalysis/**/*.test.ts', 'src/app/components/DualPathStrip.test.tsx', 'src/components/KpiReconciliationTable.test.tsx', 'src/app/welcome/preview/**/*.test.tsx', 'src/app/dual-review/**/*.test.tsx', 'src/app/components/RegulationPieChart.test.tsx', 'src/app/campaign-sequences/**/*.test.tsx', 'src/lib/i18n/**/*.test.ts', 'src/app/prospect-finder/components/PricingFaq.test.tsx', 'src/app/api/dual-analysis/**/*.test.ts', 'src/lib/brands.sender.test.ts', 'src/lib/navSearch.test.ts', 'src/lib/forSaleOutreach.test.ts', 'src/lib/registry/**/*.test.ts', 'src/lib/media/**/*.test.ts', 'src/lib/stays/**/*.test.ts', 'src/components/ava/**/*.test.{ts,tsx}'],
    environment: 'node'
  }
});
