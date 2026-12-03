/**
 * How many city rules the regulation-research cron may create in total. Each one is a Claude call with web search, so this is the spending ceiling.
 * REGULATION_RESEARCH_MAX_CITIES overrides it. A missing, empty or invalid value falls back to the default (an empty value used to count as 0,
 * which silently stopped all research).
 */
export const DEFAULT_RESEARCH_CAP = 2500;

export function researchCap(raw: string | undefined | null): number {
  const text = String(raw ?? '').trim();
  if (!text) return DEFAULT_RESEARCH_CAP;
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_RESEARCH_CAP;
}
