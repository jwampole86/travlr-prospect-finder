import { describe, expect, it } from 'vitest';
import { parseHotPadsResults } from './rapidApiRealEstateService';

describe('parseHotPadsResults', () => {
  it('keeps real listings and fills a missing city/state from the queried location', () => {
    const r = parseHotPadsResults([{ listing_id: 'a1', street: '12 Oak St', price_min: 2000, price_max: 2000, property_type: 'house' }], 'Austin, TX');
    expect(r.ok).toBe(true);
    expect(r.listings).toHaveLength(1);
    expect(r.listings[0]).toMatchObject({ address: '12 Oak St', city: 'Austin', state: 'TX', price: 2000 });
  });

  it('prefers the listing’s own city and state', () => {
    const r = parseHotPadsResults([{ listing_id: 'a2', street: '3 Elm', city: 'Round Rock', state: 'TX', price_min: 1500 }], 'Austin, TX');
    expect(r.listings[0]).toMatchObject({ city: 'Round Rock', state: 'TX' });
  });

  it('drops error objects and reports a failure when nothing usable came back', () => {
    const r = parseHotPadsResults([{ error: { message: 'No results found' } }], 'Denver, CO');
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/none were listings.*No results found/);
  });

  it('treats an empty array as a successful empty answer', () => {
    expect(parseHotPadsResults([], 'Denver, CO')).toEqual({ ok: true, listings: [] });
  });
});
