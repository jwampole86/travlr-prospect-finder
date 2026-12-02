-- Colorado partner shortlist (NAVEO Homes Colorado Partners and Outreach, Dec 2026): agents and teams strong on Summit County / Breckenridge
-- short-term-rental rules, plus Colorado vacation-rental managers. All start as prospects to contact: license unverified, referrals and
-- reporting unknown, so partner matching will not route a lead to any of them until a person verifies the license and signs them up.
-- Contact details come from public sources and must be checked before outreach. Safe to run twice: a partner whose name already exists is skipped.
insert into public.service_partners
  (name, contact_name, contact_email, services, states, territories, markets, partner_role, brokerage, niche, relationship_status, recruit_status, notes)
select v.name, v.contact_name, v.contact_email, v.services, array['CO']::text[], v.territories, v.markets, v.partner_role, v.brokerage, v.niche, 'prospect', 'to_contact',
       v.notes || E'\nSource: NAVEO Homes Colorado partner shortlist, Dec 2026. Verify contact details, license and current focus before outreach.'
from (values
  ('The Skinner Team', 'Anne Skinner', null, array['sale_partner'], 'Summit County', array['Summit County','Frisco'], 'team_lead', 'Keller Williams Top of the Rockies', 'Tier 1: STR regulations, investor sessions',
   E'Tier 1 (YouTube + referral). High volume (hundreds of sides, $300M+). Regular market updates and STR regulation content (basin caps, waitlists, zoning); already publishes YouTube videos on Summit County rules. Ideal guest for NAVEO Sessions on regulations and investment math.\nWeb: comtnrealty.com'),
  ('Anthony Sole', 'Anthony Sole', 'antsole7@gmail.com', array['sale_partner'], 'Summit County', array['Summit County'], 'agent', 'LIV Sotheby''s International Realty', 'Tier 1: lifestyle + investment content',
   E'Tier 1 (YouTube + referral). Runs the "Living in the Colorado Mountains" YouTube channel. Engineering background, RSPS. Strong on-camera presence; fit for lifestyle plus dual-path analysis content.\nWeb: RockyMountainRealEstate.info'),
  ('Kristi Cotton', 'Kristi Cotton', null, array['sale_partner'], 'Breckenridge', array['Breckenridge','Summit County'], 'agent', 'LIV Sotheby''s International Realty', 'Tier 1: property tours, STR rule explainers',
   E'Tier 1 (YouTube + referral). Runs the "Colorado Mtn Real Estate TV" channel with property tours and STR rule explainers. Hawaii license. Experienced in investment and visitor-market properties.\nWeb: coloradomtnrealestate.com'),
  ('Candice De (Amy Nakos Group area)', 'Candice De', null, array['sale_partner'], 'Summit County', array['Summit County','Frisco'], 'agent', null, 'Tier 1: data-driven STR regulation content',
   E'Tier 1 (YouTube + referral). Hosts the "Mountain Real Estate" podcast and YouTube channel: data-driven STR regulation videos, market updates and ROI analysis. Strong candidate for longer Sessions on data, regulations and underwriting.\nYouTube: @candicederealestate7679'),
  ('Breck Life Group', 'Pete Deininger', null, array['sale_partner'], 'Breckenridge', array['Breckenridge'], 'team_lead', null, 'Tier 1: Breckenridge zoning and STR investors',
   E'Tier 1 (YouTube + referral). Resident since 1994, heavy STR investor focus with hundreds of deals. Content on Breckenridge zones and the investment case. Good for deep dives on investor outcomes and zoning realities.\nWeb: public presence through team channels'),
  ('BuyBreck Team', 'Brady & Anna Stout', null, array['sale_partner'], 'Summit & Park County', array['Summit County','Park County','Breckenridge'], 'team_lead', 'RE/MAX Properties of the Summit', 'Tier 1: STR buyers, out-of-state investors',
   E'Tier 1 (YouTube + referral). Husband-and-wife team with personal STR experience. Strong on regulations, investment properties and out-of-state buyers. Approachable on camera; good for practical dual-path content.\nWeb: buybreck.com'),
  ('Good Neighbor Realty', 'Chantal Duame, Miriam Nichols, Garrett Newell', null, array['sale_partner'], 'Denver with mountain coverage', array['Denver','Summit County'], 'team_lead', null, 'Tier 2: STR acquisition specialists',
   E'Tier 2. Explicit STR acquisition specialists with strong Colorado regulation knowledge and investor tax-strategy awareness. Miriam Nichols is listed as an Airbnb/STR agent. Fit for underwriting and acquisition-process sessions.\nWeb: thegoodneighbors.com'),
  ('Pushkar Upadhyay', 'Pushkar Upadhyay', null, array['sale_partner'], 'Colorado', array['Colorado'], 'agent', 'Keller Williams', 'Tier 2: STR launch case studies and tax strategy',
   E'Tier 2. Active on social with STR launch case studies, tax strategy and investor content; helps high-net-worth buyers acquire and launch STRs. Good for short-form and case-study content.\nWeb: investwithpushkar.com'),
  ('High Rockies Homes', 'Aleks Matthews, Christian Vales', null, array['sale_partner'], 'Breckenridge / Summit & Park County', array['Breckenridge','Summit County','Park County'], 'team_lead', 'LIV Sotheby''s International Realty', 'Tier 2: STR investment, ski-in/ski-out',
   E'Tier 2. Specializes in STR investment properties, ski-in/ski-out and second homes, and verifies STR eligibility before closing. Strong sales volume. Good for "what only a local knows" zoning and HOA content.\nWeb: highrockieshomes.com'),
  ('Susie Cortright', 'Susie Cortright', null, array['sale_partner'], 'Breckenridge', array['Breckenridge'], 'agent', 'RE/MAX Properties of the Summit', 'Tier 2: luxury resort, data-driven strategy',
   E'Tier 2. Luxury resort specialist with STR-informed guidance and a data-driven market strategy; Lifetime Achievement and Hall of Fame recognition. Existing video presence.\nWeb: SusieCortright.com'),
  ('AirSimplicity', null, null, array['str_management'], 'Denver, multi-market including mountains', array['Denver'], 'vendor', null, 'Property manager: full-service STR',
   E'Property manager. Full-service STR management, revenue optimization, onboarding and investor education. Operational partner or content source on management realities. Focus on operational partnership or guest content rather than pure referral.'),
  ('SkyRun Vacation Rentals', null, null, array['str_management'], 'Colorado (multiple locations)', array['Summit County'], 'vendor', null, 'Property manager: franchise, mountain presence',
   E'Property manager. Founded in Keystone; franchise model with multiple Colorado locations and an established mountain presence. Focus on operational partnership.'),
  ('Tailored Stays', 'Anson Roberts', null, array['str_management'], 'Summit County, Denver metro and nearby', array['Summit County','Denver'], 'vendor', null, 'Property manager: boutique, data-driven pricing',
   E'Property manager. Boutique, design-forward, data-driven pricing across Summit, the Denver metro and nearby.'),
  ('Atomic Vacation Rentals / Atomic Stays', null, null, array['str_management'], 'Colorado', array[]::text[], 'vendor', null, 'Property manager: larger portfolio, full-service',
   E'Property manager. Larger Colorado portfolio, full-service.'),
  ('Summit BnB', null, null, array['str_management'], 'Summit County', array['Summit County'], 'vendor', null, 'Summit-specific manager',
   E'Summit-specific manager. Useful for localized referrals or white-label operational support.'),
  ('Stay Colorado', null, null, array['str_management'], 'Summit County', array['Summit County'], 'vendor', null, 'Summit-specific manager',
   E'Summit-specific manager. Useful for localized referrals or white-label operational support.'),
  ('LocalVR', null, null, array['str_management'], 'Summit County', array['Summit County'], 'vendor', null, 'Summit-specific manager',
   E'Summit-specific manager. Useful for localized referrals or white-label operational support.'),
  ('Renjoy', null, null, array['str_management'], 'Summit County', array['Summit County'], 'vendor', null, 'Summit-specific manager',
   E'Summit-specific manager. Useful for localized referrals or white-label operational support.'),
  ('Great Western Lodging', null, null, array['str_management'], 'Summit County', array['Summit County'], 'vendor', null, 'Summit-specific manager',
   E'Summit-specific manager. Useful for localized referrals or white-label operational support.')
) as v(name, contact_name, contact_email, services, territories, markets, partner_role, brokerage, niche, notes)
where not exists (select 1 from public.service_partners p where lower(p.name) = lower(v.name));
