-- More Colorado mountain agents and one brokerage with explicit short-term-rental expertise (NAVEO Homes outreach list, Dec 2026, second round),
-- with the business contact details published on their own or their brokerage's pages. They start as prospects: license unverified, referral
-- terms unknown, so partner matching will not route a lead to any of them until a person verifies the license and signs them up.
-- Safe to run twice: a partner whose name already exists is skipped.
insert into public.service_partners
  (name, contact_name, contact_email, contact_phone, services, states, territories, markets, partner_role, brokerage, niche, relationship_status, recruit_status, notes)
select v.name, v.contact_name, v.contact_email, v.contact_phone, array['sale_partner']::text[], array['CO']::text[], v.territories, v.markets, v.partner_role, v.brokerage, v.niche, 'prospect', 'to_contact',
       v.notes || E'\nSource: NAVEO Homes STR agent list (second round), Dec 2026; contacts from public pages. Verify the license, brokerage and current focus before outreach. [agents-2026-12-03b]'
from (values
  ('Justin Black', 'Justin Black', 'jblack@livsir.com', '719-684-3329', 'Summit County (Breckenridge, Silverthorne, Keystone)', array['Summit County','Breckenridge','Silverthorne','Keystone'], 'agent', 'LIV Sotheby''s International Realty', 'Publishes the Summit County STR rules guide',
   E'Luxury advisor in Breckenridge (also Colorado Springs / Front Range) who publishes a regularly updated Summit County short-term-rental rules guide (justinblackre.com).'),
  ('Scott Bousson', 'Scott Bousson', 'scottbvail@gmail.com', '619-302-0205', 'Vail, Breckenridge, Summit, Eagle, Lake and Park Counties', array['Vail','Breckenridge','Summit County','Eagle County','Lake County','Park County'], 'agent', 'Bousson Group, Powered by Real', 'Second homes and STR investment property',
   E'Names short-term-rental investment property and ski condos among his specialties across Eagle, Summit, Lake and Park Counties (LinkedIn). An older Coldwell Banker Mountain Properties listing shows scott.bousson@cbmp.com, so use that only if the Gmail address bounces. Web: scottbvail.com'),
  ('Teddy Errico', 'Teddy Errico', 'teddy@teddyerrico.com', '970-708-5959', 'Telluride / Mountain Village', array['Telluride','Mountain Village'], 'agent', 'Telluride (brokerage to confirm)', 'Owner and manager of short-term rentals',
   E'Lives in the town of Telluride and has owned and managed short-term rentals himself; sells in Telluride and Mountain Village. Brokerage is not clear on his page (Sotheby''s is mentioned), so confirm it.\nWeb: teddyerrico.com'),
  ('Kara Mullane', 'Kara Mullane', 'kara@karamullane.com', '970-909-5380', 'Winter Park / Grand County', array['Winter Park','Grand County','Granby'], 'agent', null, 'Second homes, STRs and investment in Grand County',
   E'Specializes in Winter Park and Grand County real estate including second homes and short-term rentals. Brokerage not shown in the listing I found; office line 888-440-2724.\nWeb: karamullane.com'),
  ('Nazreen Kashani', 'Nazreen Kashani', null, '719-728-9506', 'Winter Park / Grand County', array['Winter Park','Grand County'], 'agent', null, 'Airbnb / STR investment analysis with AirDNA',
   E'Lists Airbnb and short-term rentals as specialties and uses AirDNA data to find investments; Master''s in data analytics. Mobile 719-728-9506, office 970-509-1740 (Winter Park). No public email found, so call or use the brokerage contact form. Brokerage not confirmed.'),
  ('Seth Smith', 'Seth Smith', 'seth@talktoseth.com', '970-310-9778', 'Estes Park / Northern Colorado', array['Estes Park'], 'agent', 'Estes Park (brokerage to confirm)', 'Commercial, income and vacation-rental properties',
   E'Estes Park broker licensed since 2005 for income property, vacation rentals and business sales; previously owned property-management and vacation-rental companies.\nWeb: talktoseth.com'),
  ('Abbey Rock Realty', null, 'info@stayabbeyrock.com', null, 'Steamboat Springs', array['Steamboat Springs','Routt County'], 'team_lead', 'Abbey Rock Realty', 'Steamboat STR purchases and licensing',
   E'Brokerage that focuses on Steamboat Springs homes that can legally operate as short-term rentals and is affiliated with Abbey Rock Vacation Homes (turnkey rental setup). No individual agent named on the page; ask who handles referrals.\nWeb: stayabbeyrock.com')
) as v(name, contact_name, contact_email, contact_phone, territories, markets, partner_role, brokerage, niche, notes)
where not exists (select 1 from public.service_partners p where lower(p.name) = lower(v.name));
