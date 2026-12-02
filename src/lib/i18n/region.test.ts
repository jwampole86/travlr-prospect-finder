import { describe, expect, it } from 'vitest';
import { detectInitialLang, langForCountry, readCountryCookie } from './region';

describe('langForCountry', () => {
  it('maps Spanish, French and Chinese speaking countries, and nothing else', () => {
    expect(langForCountry('mx')).toBe('es');
    expect(langForCountry('ES')).toBe('es');
    expect(langForCountry('FR')).toBe('fr');
    expect(langForCountry('TW')).toBe('zh');
    for (const c of ['US', 'GB', 'CA', 'AU', '', null, undefined, 'ZZ']) expect(langForCountry(c as string)).toBeNull();
  });
});

describe('readCountryCookie', () => {
  it('reads the country from a cookie string', () => {
    expect(readCountryCookie('a=1; avyro_country=mx; b=2')).toBe('MX');
    expect(readCountryCookie('avyro_country=US')).toBe('US');
    expect(readCountryCookie('a=1')).toBeNull();
    expect(readCountryCookie('avyro_country=USA')).toBeNull();
  });
});

describe('detectInitialLang', () => {
  it('a saved choice always wins', () => {
    expect(detectInitialLang({ saved: 'fr', browserLanguages: ['es'], country: 'MX' })).toBe('fr');
  });
  it('ignores an unsupported saved value', () => {
    expect(detectInitialLang({ saved: 'de', browserLanguages: ['es-MX'] })).toBe('es');
  });
  it('uses a browser language we offer when it is not English first', () => {
    expect(detectInitialLang({ browserLanguages: ['es-US', 'en-US'], country: 'US' })).toBe('es');
    expect(detectInitialLang({ browserLanguages: ['zh-TW'], country: 'US' })).toBe('zh');
  });
  it('lets the country decide when the browser only says English', () => {
    expect(detectInitialLang({ browserLanguages: ['en-US'], country: 'MX' })).toBe('es');
    expect(detectInitialLang({ browserLanguages: ['en-GB', 'fr'], country: 'FR' })).toBe('fr');
  });
  it('falls back to the browser, then English', () => {
    expect(detectInitialLang({ browserLanguages: ['en-US'], country: 'US' })).toBe('en');
    expect(detectInitialLang({ browserLanguages: ['de-DE'], country: 'DE' })).toBe('en');
    expect(detectInitialLang({})).toBe('en');
  });
  it('uses the country when the browser reports nothing we offer', () => {
    expect(detectInitialLang({ browserLanguages: ['pt-BR'], country: 'CO' })).toBe('es');
  });
});
