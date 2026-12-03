import type { AudiencePolicy } from './campaignAudience';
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
  /** Which traced emails may be used. See campaignAudience.ts. */
  audiencePolicy: AudiencePolicy;
  /** Most emails and texts that may be sent in any rolling 24 hours. Raise it slowly: a new sending domain needs warming up. */
  dailyEmailCap: number;
  dailySmsCap: number;
}

export const DEFAULT_SETTINGS: CampaignSettings = {
  mode: 'off', senderName: '', analysisRequestUrl: '', bookingUrl: '', postalAddress: '',
  smsOptInFormLive: false, stopHandlingTested: false, attorneyReviewed: false, utmLinksChecked: false,
  audiencePolicy: 'verified_owners', dailyEmailCap: 100, dailySmsCap: 50,
};

/** The columns each setting is stored in. */
export const SETTING_COLUMNS: Record<keyof CampaignSettings, string> = {
  mode: 'mode', senderName: 'sender_name', analysisRequestUrl: 'analysis_request_url', bookingUrl: 'booking_url', postalAddress: 'postal_address',
  smsOptInFormLive: 'sms_opt_in_form_live', stopHandlingTested: 'stop_handling_tested', attorneyReviewed: 'attorney_reviewed', utmLinksChecked: 'utm_links_checked',
  audiencePolicy: 'audience_policy', dailyEmailCap: 'daily_email_cap', dailySmsCap: 'daily_sms_cap',
};

const TEXT_KEYS = ['senderName', 'postalAddress'] as const;
const URL_KEYS = ['analysisRequestUrl', 'bookingUrl'] as const;
const CAP_KEYS = ['dailyEmailCap', 'dailySmsCap'] as const;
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
  if ('audiencePolicy' in o) {
    if (o.audiencePolicy !== 'verified_owners' && o.audiencePolicy !== 'current_residents') return { ok: false, error: 'audiencePolicy must be verified_owners or current_residents.' };
    patch.audiencePolicy = o.audiencePolicy;
  }
  for (const key of CAP_KEYS) {
    if (!(key in o)) continue;
    const n = o[key];
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 10_000) return { ok: false, error: `${key} must be a whole number from 0 to 10,000.` };
    patch[key] = n;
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
