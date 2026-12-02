-- STR insurance advisors for NAVEO Homes / Stays dual-path clients (Colorado mountain focus), from the Dec 2026 insurance research.
-- They are vendors, not sale partners: services = str_insurance, so partner matching for a sale never routes a lead to them. All start as
-- prospects to contact with referral terms unknown. Anything about referral programs, fees, licensing or coverage came from public
-- sources and has not been confirmed with the insurer. Verify it before outreach, and have a lawyer review any referral fee before one is
-- offered: who may be paid for an insurance referral is regulated by the state.
-- Safe to run twice: a partner whose name already exists is skipped.
insert into public.service_partners
  (name, contact_name, contact_email, contact_phone, services, states, territories, markets, partner_role, brokerage, niche, relationship_status, recruit_status, accepts_referrals, referral_fee_range, notes)
select v.name, v.contact_name, v.contact_email, v.contact_phone, array['str_insurance']::text[], array['CO']::text[], v.territories, v.markets, 'vendor', v.brokerage, v.niche,
       'prospect', 'to_contact', 'unknown', v.referral_fee_range,
       v.notes || E'\nSource: NAVEO Homes STR insurance research, Dec 2026. Unverified: confirm contact details, licensing, Colorado mountain appetite and referral terms before outreach. No owner is introduced until a referral agreement and compliance review are in place.'
from (values
  ('Proper Insurance', null, null, null, 'Colorado mountain towns', array['Breckenridge','Vail','Steamboat Springs','Telluride','Aspen','Frisco','Silverthorne'], null, 'Priority 1: purpose-built STR policies',
   'Publicly reported program of about $50 per qualified quote (unconfirmed)',
   E'Priority 1 (default for full-time or serious temporary rentals). Purpose-built short-term-rental policies that replace a standard homeowners or landlord policy; reported active in Colorado mountain towns with dedicated vacation-rental risk managers; liability often $1M+. Quotes are personalized, not instant.\nWeb: proper.insure'),
  ('STR Guard Insurance (Wexford Insurance, LLC)', 'Nate Jones, CPCU', 'info@strguardinsurance.com', '317-942-0549', 'Colorado mountain towns', array['Summit County','Breckenridge'], 'Wexford Insurance, LLC', 'Priority 1/2: complex mountain properties, independent agency',
   'No public program; custom arrangement',
   E'Strong secondary or co-primary. 100% short-term-rental insurance; independent agency shopping a panel of specialty carriers; reported licensed in 48 states; explicit mountain experience (ski-season occupancy, wildfire and wildland-urban-interface underwriting, hail, freeze). Quotes reported in 1 to 2 hours in business hours. No formal public referral program: an arrangement would be custom and relationship-based.\nWeb: strguardinsurance.com'),
  ('Steadily', null, null, null, 'Colorado (online, multi-state)', array['Colorado'], null, 'Priority 3: speed and mixed strategies',
   'Partner program reported; terms unconfirmed',
   E'Complementary. Online landlord insurance that also covers short-term rentals; quotes in minutes; less specialized for mountain risk. Best when a client needs speed or mixes short- and long-term rentals. Use their partner form or partnerships team (an address in the research, partners@steadily.com, is unconfirmed).\nWeb: steadily.com'),
  ('Uncle Sheldon Insurance', 'Sheldon Lavis', null, null, 'Colorado', array['Colorado'], null, 'Independent broker: Airbnb / STR',
   'Custom',
   E'Independent broker option. Focused on Airbnb and short-term-rental insurance; shops several carriers; reported to understand Colorado wildfire and mountain-weather complications. Good for clients who want a consultative independent broker.\nWeb: unclesheldon.com'),
  ('The DeLuca Agency', null, null, '720-484-3732', 'Colorado (Greenwood Village office)', array['Denver Metro'], null, 'Independent broker: Airbnb / Vrbo',
   'Custom',
   E'Independent broker option. Independent agents handling Airbnb and Vrbo insurance; local Colorado office in Greenwood Village with multi-state capability. Good for clients who prefer a traditional agency relationship.'),
  ('Velaris', null, null, null, 'Property managers', array['Colorado'], null, 'Property-manager COIs and portfolio coverage',
   null,
   E'Other option. Oriented to property managers who need certificates of insurance and portfolio coverage that meets local licensing requirements. Relevant only if NAVEO expands into management partnerships.')
) as v(name, contact_name, contact_email, contact_phone, territories, markets, brokerage, niche, referral_fee_range, notes)
where not exists (select 1 from public.service_partners p where lower(p.name) = lower(v.name));
