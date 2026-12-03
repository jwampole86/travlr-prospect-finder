import { launchReadiness, type LaunchReadinessInput, type ReadinessItem } from './launchCampaign';

/** The scheduler's settings: its mode, who the messages come from, the links in them, and which launch-checklist items a person has confirmed. */

export type CampaignMode = 'off' | 'approval';

export interface CampaignSettings {
  mode: CampaignMode;
  senderName: string;
  analysisRequestUrl: string;
  bookingUrl: string;
  postalAddress: string;
  smsOptInFormLive: boolean;
  stopHandlingTested: boolean;
  attorneyReviewed: boolean;
  utmLinksChecked: boolean;
}

export const DEFAULT_SETTINGS: CampaignSettings = {
  mode: 'off', senderName: '', analysisRequestUrl: '', bookingUrl: '', postalAddress: '',
  smsOptInFormLive: false, stopHandlingTested: false, attorneyReviewed: false, utmLinksChecked: false,
};

/** The columns each setting is stored in. */
export const SETTING_COLUMNS: Record<keyof CampaignSettings, string> = {
  mode: 'mode', senderName: 'sender_name', analysisRequestUrl: 'analysis_request_url', bookingUrl: 'booking_url', postalAddress: 'postal_address',
  smsOptInFormLive: 'sms_opt_in_form_live', stopHandlingTested: 'stop_handling_tested', attorneyReviewed: 'attorney_reviewed', utmLinksChecked: 'utm_links_checked',
};

const TEXT_KEYS = ['senderName', 'postalAddress'] as const;
const URL_KEYS = ['analysisRequestUrl', 'bookingUrl'] as const;
const FLAG_KEYS = ['smsOptInFormLive', 'stopHandlingTested', 'attorneyReviewed', 'utmLinksChecked'] as const;

const isHttpUrl = (v: string) => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };

/** Reads a settings change from a browser. Only known fields are taken; a bad value rejects the whole change with a message naming it. */
export function parseSettingsPatch(raw: unknown): { ok: true; patch: Partial<CampaignSettings> } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Settings are required.' };
  const o = raw as Record<string, unknown>;
  const patch: Partial<CampaignSettings> = {};
  if ('mode' in o) {
    if (o.mode !== 'off' && o.mode !== 'approval') return { ok: false, error: 'mode must be off or approval.' };
    patch.mode = o.mode;
  }
  for (const key of TEXT_KEYS) {
    if (!(key in o)) continue;
    if (typeof o[key] !== 'string') return { ok: false, error: `${key} must be text.` };
    patch[key] = (o[key] as string).trim().slice(0, 300);
  }
  for (const key of URL_KEYS) {
    if (!(key in o)) continue;
    if (typeof o[key] !== 'string') return { ok: false, error: `${key} must be a link.` };
    const v = (o[key] as string).trim();
    if (v && !isHttpUrl(v)) return { ok: false, error: `${key} must be a valid http or https link.` };
    patch[key] = v;
  }
  for (const key of FLAG_KEYS) {
    if (!(key in o)) continue;
    if (typeof o[key] !== 'boolean') return { ok: false, error: `${key} must be true or false.` };
    patch[key] = o[key] as boolean;
  }
  return { ok: true, patch };
}

/** The checklist input for these settings. The postal address falls back to the COMPANY_POSTAL_ADDRESS the rest of the app uses. */
export function readinessInput(s: CampaignSettings, envPostalAddress?: string | null): LaunchReadinessInput {
  return {
    postalAddress: s.postalAddress || envPostalAddress || null, ctaUrl: s.analysisRequestUrl || null, bookingUrl: s.bookingUrl || null,
    smsOptInFormLive: s.smsOptInFormLive, stopHandlingTested: s.stopHandlingTested, attorneyReviewedSmsFlow: s.attorneyReviewed, utmLinksChecked: s.utmLinksChecked,
  };
}

export function readinessFor(s: CampaignSettings, envPostalAddress?: string | null): ReadinessItem[] {
  return launchReadiness(readinessInput(s, envPostalAddress));
}
