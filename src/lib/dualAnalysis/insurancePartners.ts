import type { DualPath } from './pathRecommendation';

/**
 * Short-term-rental insurance partners for dual-path clients (Colorado mountain focus), the internal rule for which one to suggest, and the
 * wildfire context to share with them. This is internal guidance for the team and for AVA. It is not shown to owners, and none of it is
 * legal, tax or insurance advice.
 *
 * Everything here comes from NAVEO's own research (Dec 2026) and has not been confirmed with the insurers. Referral terms in particular are
 * unconfirmed: check them with each insurer before relying on them. No owner is introduced to an insurer until a referral agreement and a
 * compliance review are in place. Who may be paid for an insurance referral, and how it must be disclosed, is regulated by the state, so a
 * lawyer should review any fee arrangement before it is offered.
 */

export type InsurancePartnerId = 'proper' | 'str_guard' | 'steadily' | 'uncle_sheldon' | 'deluca' | 'velaris';

export interface InsurancePartner {
  id: InsurancePartnerId;
  name: string;
  tier: 'primary' | 'strong_secondary' | 'complementary' | 'independent_broker' | 'other';
  specialty: string;
  coloradoMountain: string;
  quoteSpeed: string;
  /** What is publicly reported about referrals, to be confirmed with the insurer. */
  referralProgram: string;
  bestFor: string;
  website: string;
  /** Always true here: nothing in this list has been confirmed with the insurer. */
  unverified: true;
}

export const INSURANCE_PARTNERS: Record<InsurancePartnerId, InsurancePartner> = {
  proper: {
    id: 'proper', name: 'Proper Insurance', tier: 'primary',
    specialty: 'Purpose-built short-term-rental policies that replace a standard homeowners or landlord policy',
    coloradoMountain: 'Reported active in Breckenridge, Vail, Steamboat, Telluride, Aspen, Frisco and Silverthorne, with risk managers who only do vacation rentals',
    quoteSpeed: 'Personalized, not instant', referralProgram: 'Reported public program of about $50 per qualified quote; confirm before relying on it',
    bestFor: 'Full-time or serious temporary rentals, the default for most mountain dual-path clients', website: 'proper.insure', unverified: true,
  },
  str_guard: {
    id: 'str_guard', name: 'STR Guard Insurance', tier: 'strong_secondary',
    specialty: '100% short-term-rental insurance, independent agency placing with a panel of specialty carriers; reported licensed in 48 states',
    coloradoMountain: 'Explicit mountain experience: ski-season occupancy, wildfire and wildland-urban-interface underwriting, hail and freeze',
    quoteSpeed: 'Reported 1 to 2 hours in business hours', referralProgram: 'No public referral program; any arrangement is custom and relationship-based',
    bestFor: 'Complex or higher-risk mountain properties, and clients who want an independent broker', website: 'strguardinsurance.com', unverified: true,
  },
  steadily: {
    id: 'steadily', name: 'Steadily', tier: 'complementary',
    specialty: 'Online landlord insurance that also covers short-term rentals',
    coloradoMountain: 'Available in Colorado; less specialized for mountain risk than Proper or STR Guard',
    quoteSpeed: 'Minutes, online', referralProgram: 'Reported partner program; terms unconfirmed',
    bestFor: 'Speed, simpler needs, or clients mixing short-term and longer-term rentals', website: 'steadily.com', unverified: true,
  },
  uncle_sheldon: {
    id: 'uncle_sheldon', name: 'Uncle Sheldon Insurance', tier: 'independent_broker',
    specialty: 'Independent agency focused on Airbnb and short-term-rental insurance, shopping several carriers',
    coloradoMountain: 'Works with Colorado hosts; reported to understand wildfire and mountain-weather complications',
    quoteSpeed: 'Not stated', referralProgram: 'Custom', bestFor: 'Clients who want a consultative, multi-carrier independent broker', website: 'unclesheldon.com', unverified: true,
  },
  deluca: {
    id: 'deluca', name: 'The DeLuca Agency', tier: 'independent_broker',
    specialty: 'Independent agents handling Airbnb and Vrbo insurance',
    coloradoMountain: 'Colorado office in Greenwood Village with multi-state capability',
    quoteSpeed: 'Not stated', referralProgram: 'Custom', bestFor: 'Clients who prefer a traditional local agency relationship', website: 'delucaagency.com (Greenwood Village, CO office: 720-484-3732)', unverified: true,
  },
  velaris: {
    id: 'velaris', name: 'Velaris', tier: 'other',
    specialty: 'Property-manager oriented: certificates of insurance and portfolio coverage that meets local licensing requirements',
    coloradoMountain: 'Not assessed', quoteSpeed: 'Not stated', referralProgram: 'Unknown', bestFor: 'Property managers, if NAVEO expands into management partnerships', website: 'not provided', unverified: true,
  },
};

export type WildfireRisk = 'unknown' | 'low' | 'elevated' | 'high';

export interface InsuranceNeed {
  /** Which path the confirmed dual analysis recommends. Only the rental paths create an insurance need. */
  path: DualPath;
  /** Full-time or serious temporary rental on a mountain property. */
  seriousRental?: boolean;
  /** High wildfire exposure, unusual amenities, strict local rules, or the owner wants independent advice. */
  complexProperty?: boolean;
  wantsIndependentBroker?: boolean;
  /** The owner needs a quote quickly, or has a mix of short- and long-term plans. */
  speedOrMixedStrategy?: boolean;
  wildfireRisk?: WildfireRisk;
}

export interface InsuranceSuggestion {
  partners: InsurancePartnerId[];
  reason: string;
  notes: string[];
}

const MITIGATION_QUESTION = 'Ask the insurer which wildfire mitigation credits apply to this property and what documentation they need, and have the owner gather photos, invoices or an inspection report first.';

/**
 * Which insurance partner to suggest for a dual-path client. At most two choices, so the referral stays simple. Sell only and Investor exit
 * create no insurance need for the owner. Order of rules: complex property or independent broker, then speed, then serious rental, then unsure.
 */
export function suggestInsurancePartners(need: InsuranceNeed): InsuranceSuggestion | null {
  if (need.path === 'sell_only' || need.path === 'investor_exit') return null;
  const notes: string[] = ['Confirm current Colorado licensing and mountain appetite with the insurer before referring.'];
  if (need.wildfireRisk === 'elevated' || need.wildfireRisk === 'high') notes.push(`Wildfire exposure is ${need.wildfireRisk}: it affects both insurability and the temporary rental case. ${MITIGATION_QUESTION}`);

  const complex = need.complexProperty || need.wantsIndependentBroker || need.wildfireRisk === 'high';
  if (complex) return { partners: ['str_guard', 'proper'], reason: 'Complex mountain property or a wish for independent advice: lead with STR Guard, with Proper as the specialized alternative.', notes };
  if (need.speedOrMixedStrategy) return { partners: ['steadily', 'proper'], reason: 'Speed or a mix of rental strategies: Steadily first; Proper or STR Guard may cover full short-term-rental use better if the owner goes ahead with it.', notes };
  if (need.seriousRental) return { partners: ['proper', 'str_guard'], reason: 'Full-time or serious temporary rental on a mountain property: Proper first, with STR Guard if the owner wants multi-carrier shopping.', notes };
  return { partners: ['proper', 'steadily'], reason: 'Owner unsure or wants options: Proper for specialty coverage and Steadily for speed. Add STR Guard only if they ask for an independent broker.', notes };
}

// ─── Wildfire context ────────────────────────────────────────────────────────

export interface WildfireTool {
  name: string;
  provider: string;
  detail: 'community' | 'property';
  coloradoSpecific: boolean;
  addressLookup: boolean;
  cost: string;
  bestFor: string;
}

export const WILDFIRE_TOOLS: WildfireTool[] = [
  { name: 'Colorado Forest Atlas (CO-WRAP)', provider: 'Colorado State Forest Service', detail: 'community', coloradoSpecific: true, addressLookup: false, cost: 'Free', bestFor: 'Official Colorado and wildland-urban-interface context to explain community risk to owners' },
  { name: 'Wildfire Risk to Communities', provider: 'USDA Forest Service', detail: 'community', coloradoSpecific: false, addressLookup: false, cost: 'Free', bestFor: 'Quick regional screening and comparing communities (wildfirerisk.org)' },
  { name: 'Risk Factor wildfire score', provider: 'First Street Foundation', detail: 'property', coloradoSpecific: false, addressLookup: true, cost: 'Free basic lookup', bestFor: 'A property-level score to start a conversation with an owner or an insurer (riskfactor.com)' },
];

/** Typical credits reported for verified wildfire mitigation. Ranges vary by carrier and are rarely automatic; confirm every figure with the quoting agent. */
export const MITIGATION_CREDITS: Array<{ action: string; typicalRange: string; note: string }> = [
  { action: 'Defensible space (cleared vegetation)', typicalRange: '5-15%', note: 'Often the largest single credit; needs documentation or an inspection' },
  { action: 'Class A fire-resistant roof', typicalRange: '5-10%', note: 'Metal, tile or rated composition' },
  { action: 'Non-combustible siding or exterior', typicalRange: '3-8%', note: 'Fiber cement, stucco and similar' },
  { action: 'Ember-resistant vents and enclosed eaves', typicalRange: '2-5%', note: 'Important in wildland-urban-interface areas' },
  { action: 'Fire-resistant decking, or no deck', typicalRange: '2-5%', note: '' },
  { action: 'Dual-pane or tempered windows', typicalRange: '1-3%', note: '' },
  { action: 'Firewise USA or certified community', typicalRange: '5-10%', note: 'Only some carriers recognize it' },
  { action: 'Home hardening package (several items)', typicalRange: '10-25% combined', note: 'Stacking is common but usually capped' },
];

export const MITIGATION_CAVEATS = [
  'Discounts are rarely automatic: most need photos, contractor invoices, an inspection report or a completed checklist.',
  'High-risk properties can still face higher base rates or limited carrier appetite even with mitigation.',
  'Programs change and are often applied case by case, so confirm the current schedule with the quoting agent.',
] as const;

/** The short note to share with an insurance partner so coverage advice lines up with the dual analysis. */
export function wildfireNoteFor(risk: WildfireRisk): string | null {
  if (risk === 'unknown' || risk === 'low') return null;
  return `Wildfire exposure looks ${risk} for this property. It can affect insurability, premium and the temporary rental case. Documenting existing mitigation (defensible space, roof, vents) before quoting can help. The score is a screening signal, not an underwriting decision.`;
}
