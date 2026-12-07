import { describe, expect, it } from 'vitest';
import { CONSENT_TEXT, STAYS_CONSENT_TEXTS, parseNaveoContact } from './naveoContact';

const valid = {
  brand: 'homes', submission_id: 'faac7e45-52ba-4ecb-a41d-f43103ac731e',
  email: ' Test@Example.test ', name: ' Test ', source: 'Early access', marketing_consent: false,
};

describe('NAVEO contact validation', () => {
  it('normalizes contacts without granting consent', () => {
    expect(parseNaveoContact(valid)).toMatchObject({ brand: 'homes', email: 'test@example.test', name: 'Test', consentText: null });
  });
  it('records only the selected brand consent text', () => {
    for (const text of STAYS_CONSENT_TEXTS) {
      expect(parseNaveoContact({ ...valid, brand: 'stays', marketing_consent: true, consent_text: text })?.consentText).toBe(text);
    }
    expect(parseNaveoContact({ ...valid, brand: 'homes', marketing_consent: true, consent_text: CONSENT_TEXT.homes })?.consentText).toBe(CONSENT_TEXT.homes);
    expect(parseNaveoContact({ ...valid, brand: 'homes', marketing_consent: true, consent_text: CONSENT_TEXT.stays })).toBeNull();
    expect(parseNaveoContact({ ...valid, marketing_consent: true })).toBeNull();
  });
  it('rejects invalid addresses, brands, identifiers and implicit consent', () => {
    for (const patch of [{ email: 'invalid' }, { brand: 'other' }, { submission_id: 'bad' }, { marketing_consent: 'true' }, { marketing_consent: undefined }]) {
      expect(parseNaveoContact({ ...valid, ...patch })).toBeNull();
    }
  });
});
