import { describe, expect, it } from 'vitest';
import { DEFAULT_RESEARCH_CAP, researchCap } from './regulationResearchBudget';

describe('researchCap', () => {
  it('uses the default when the variable is missing, empty or not a number', () => {
    for (const v of [undefined, null, '', '   ', 'lots', 'NaN', '-5']) expect(researchCap(v as string | undefined)).toBe(DEFAULT_RESEARCH_CAP);
  });
  it('honors a number set on purpose, including 0 to switch research off', () => {
    expect(researchCap('800')).toBe(800);
    expect(researchCap(' 1200 ')).toBe(1200);
    expect(researchCap('0')).toBe(0);
    expect(researchCap('99.9')).toBe(99);
  });
  it('leaves room beyond the rules already researched, so the cron can make progress', () => {
    expect(DEFAULT_RESEARCH_CAP).toBeGreaterThan(700 + 1485);
  });
});
