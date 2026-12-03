-- Individual Summit County / Breckenridge agents with short-term-rental expertise (NAVEO Homes outreach list, Dec 2026), with the business contact
-- details published on their own or their brokerage's pages (checked Dec 2026). They start as prospects: license unverified, referral terms
-- unknown, so partner matching will not route a lead to any of them until a person verifies the license and signs them up.
-- Part 1 fills empty contact fields on teams already in the shortlist (20261202210000) rather than adding a second row for the same person.
-- Part 2 adds the agents not yet listed. Safe to run twice.
update public.service_partners p set
  contact_email = coalesce(nullif(btrim(p.contact_email), ''), v.email),
  contact_phone = coalesce(nullif(btrim(p.contact_phone), ''), v.phone),
  notes = case when coalesce(p.notes, '') like '%[contacts-2026-12-03]%' then p.notes else coalesce(p.notes, '') || E'\n' || v.note end,
  updated_at = now()
from (values
  ('The Skinner Team', 'Anne@COMtnRealty.com', '970-389-6987',
   'Contacts (Dec 2026): Anne Skinner, Lead Broker, Keller Williams Top of the Rockies: Anne@COMtnRealty.com, mobile 970-389-6987; team line 970.368.2713 and Team@CoMtnRealty.com. [contacts-2026-12-03]'),
  ('Breck Life Group', 'pete@brecklifegroup.com', '970-409-4787',
   'Contacts (Dec 2026): Pete Deininger, Team Lead: pete@brecklifegroup.com, 970-409-4787 (a second mobile, 970-289-0375, is also listed). Sources disagree on his brokerage (eXp Realty on the Altitude REALTORS profile, Real Broker in other material): confirm it. [contacts-2026-12-03]'),
  ('BuyBreck Team', 'info@buybreck.com', '970-343-4642',
   'Contacts (Dec 2026, from buybreck.com): team inbox info@buybreck.com, 970-343-4642. The site now shows milehimodern in Breckenridge; older pages show RE/MAX Properties of the Summit, so confirm the brokerage. Brady and Anna also have their own rows. Contact one of them, not all three. [contacts-2026-12-03]'),
  ('High Rockies Homes', null, '970-333-0567',
   'Contacts (Dec 2026): Aleks Matthews, Co-Founder and Team Lead, 970-333-0567 (highrockieshomes.com). No public email found; the site was not readable by script, so check it for a contact form. [contacts-2026-12-03]')
) as v(name, email, phone, note)
where lower(p.name) = lower(v.name);

insert into public.service_partners
  (name, contact_name, contact_email, contact_phone, services, states, territories, markets, partner_role, brokerage, niche, relationship_status, recruit_status, notes)
select v.name, v.name, v.contact_email, v.contact_phone, array['sale_partner']::text[], array['CO']::text[], v.territories, v.markets, 'agent', v.brokerage, v.niche, 'prospect', 'to_contact',
       v.notes || E'\nSource: NAVEO Homes STR agent list, Dec 2026; contacts from public pages. Verify the license, brokerage and current focus before outreach. [contacts-2026-12-03]'
from (values
  ('Brady Stout', 'brady@buybreck.com', '970-343-4642', 'Summit & Park County', array['Summit County','Park County','Breckenridge'], 'milehimodern (BuyBreck Team)', 'Priority 1: Summit County STR rules and investors',
   E'Priority 1. Breckenridge broker who specializes in short-term-rental investments and regulations across Summit and Park Counties, invests personally, and supports out-of-state buyers. Brokerage differs between pages (milehimodern now; RE/MAX Properties of the Summit on older ones).\nWeb: buybreck.com'),
  ('Anna Stout', 'anna@buybreck.com', '970-977-7963', 'Summit & Park County', array['Summit County','Park County','Breckenridge'], 'milehimodern (BuyBreck Team)', 'STR investments and out-of-state investors',
   E'Works with Brady Stout on STR-focused deals; also an investor who has flipped homes. Contact Brady first and Anna only if he suggests it.\nWeb: buybreck.com'),
  ('Karen Seitz', 'karen@mysummitcollective.com', '406-570-3823', 'Silverthorne / Summit County', array['Summit County','Silverthorne','Breckenridge','Frisco'], 'Compass', 'Priority 3: luxury mountain and STR owner-operator, #1 Silverthorne agent',
   E'Leads the Summit Collective team at Compass; reported #1 agent in Silverthorne for six years running and an owner-operator of her own short-term rentals. An older listing shows karen@summitmtngroup.com and a different mobile, so if the Compass address bounces try that.\nWeb: compass.com/agents/karen-seitz'),
  ('Brenda Hugo', 'bhugo@slifersummit.com', '970-547-8240', 'Summit County', array['Summit County','Breckenridge','Keystone','Frisco','Silverthorne'], 'Slifer Smith & Frampton', 'Vacation rentals and out-of-state second-home buyers',
   E'Broker Associate at Slifer Smith & Frampton (Breckenridge office 970-547-8240) handling luxury mountain, second-home, vacation-rental and investment properties. Two mobiles are published (970-485-4486 and 952-220-6940), so confirm before calling or texting.\nWeb: realtybreck.com')
) as v(name, contact_email, contact_phone, territories, markets, brokerage, niche, notes)
where not exists (select 1 from public.service_partners p where lower(p.name) = lower(v.name));
