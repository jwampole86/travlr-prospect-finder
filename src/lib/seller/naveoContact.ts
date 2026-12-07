export const CONSENT_TEXT = {
  homes: 'I would like marketing emails from NAVEO Homes. I can unsubscribe at any time.',
  stays: 'I would like marketing emails from NAVEO Stays. I can unsubscribe at any time.',
} as const;

export const STAYS_CONSENT_TEXTS = [
  CONSENT_TEXT.stays,
  'Quiero recibir correos promocionales de NAVEO Stays. Puedo darme de baja en cualquier momento.',
  '我希望收到 NAVEO Stays 的营销邮件。我可以随时退订。',
  'Je souhaite recevoir des courriels promotionnels de NAVEO Stays. Je peux me désabonner à tout moment.',
] as const;

export type ContactInput = {
  brand: 'homes' | 'stays';
  submissionId: string;
  email: string;
  name: string | null;
  source: string;
  interest: string | null;
  consentText: string | null;
};

export function parseNaveoContact(input: unknown): ContactInput | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const b = input as Record<string, unknown>;
  if (b.brand !== 'homes' && b.brand !== 'stays') return null;
  if (typeof b.submission_id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(b.submission_id)) return null;
  if (typeof b.email !== 'string') return null;
  const email = b.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (typeof b.source !== 'string' || !b.source.trim() || b.source.length > 100) return null;
  if (b.marketing_consent !== true && b.marketing_consent !== false) return null;
  const allowedTexts: readonly string[] = b.brand === 'homes' ? [CONSENT_TEXT.homes] : STAYS_CONSENT_TEXTS;
  if (b.marketing_consent && (typeof b.consent_text !== 'string' || !allowedTexts.includes(b.consent_text))) return null;
  if (b.name != null && (typeof b.name !== 'string' || b.name.length > 120)) return null;
  if (b.interest != null && (typeof b.interest !== 'string' || b.interest.length > 500)) return null;
  return {
    brand: b.brand, submissionId: b.submission_id, email,
    name: typeof b.name === 'string' ? b.name.trim() || null : null,
    source: b.source.trim(), interest: typeof b.interest === 'string' ? b.interest.trim() || null : null,
    consentText: b.marketing_consent && typeof b.consent_text === 'string' ? b.consent_text : null,
  };
}
