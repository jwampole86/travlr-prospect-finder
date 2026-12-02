import { DEFAULT_LANG, isLangCode, matchBrowserLang, type LangCode } from './languages';

/** Countries where a visitor most likely reads Spanish, French or Chinese. Everywhere else keeps the browser's own language, then English. */
const SPANISH = 'ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR GQ'.split(' ');
const FRENCH = 'FR BE LU MC SN CI CM CD HT MG ML BF NE TG BJ GA GN RW BI'.split(' ');
const CHINESE = 'CN TW HK MO'.split(' ');

export const GEO_COOKIE = 'avyro_country';

export function langForCountry(country: string | null | undefined): LangCode | null {
  const c = String(country ?? '').trim().toUpperCase();
  if (SPANISH.includes(c)) return 'es';
  if (FRENCH.includes(c)) return 'fr';
  if (CHINESE.includes(c)) return 'zh';
  return null;
}

export function readCountryCookie(cookie: string): string | null {
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${GEO_COOKIE}=([A-Za-z]{2})(?:;|$)`));
  return m ? m[1].toUpperCase() : null;
}

/**
 * The language to open in. A saved choice always wins. Otherwise a browser set to a language we offer (other than English) wins, then the
 * visitor's country, then English. A browser that only says English does not override a non-English country, so a visitor in Mexico with an
 * English-language browser still lands in Spanish and can switch back with one click.
 */
export function detectInitialLang(opts: { saved?: string | null; browserLanguages?: readonly string[]; country?: string | null }): LangCode {
  if (isLangCode(opts.saved)) return opts.saved;
  const browser = (opts.browserLanguages ?? []).map(matchBrowserLang).filter((l): l is LangCode => l !== null);
  const preferred = browser.find((l) => l !== 'en');
  const firstIsEnglish = browser[0] === 'en';
  if (preferred && !firstIsEnglish) return preferred;
  return langForCountry(opts.country) ?? browser[0] ?? DEFAULT_LANG;
}
