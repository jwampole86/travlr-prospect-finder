-- Fills in the public business contact details for the STR insurance prospects added in 20261202250000, so each one can be emailed from the Partners
-- tab. Every value below is the general business address or phone published on the insurer's own website (checked Dec 2026); none is a personal
-- address. Only empty fields are filled, so anything entered by hand since is kept. Referral terms are still unconfirmed.
update public.service_partners p set
  contact_email = coalesce(nullif(btrim(p.contact_email), ''), v.email),
  contact_phone = coalesce(nullif(btrim(p.contact_phone), ''), v.phone),
  notes = case when coalesce(p.notes, '') like '%' || v.marker || '%' then p.notes else coalesce(p.notes, '') || E'\n' || v.note end,
  updated_at = now()
from (values
  ('Proper Insurance', 'info@proper.insure', '888-631-6680', 'contacts-2026-12-03',
   'Contacts (Dec 2026, from proper.insure): info@proper.insure, 888-631-6680. No public named contact; no public referral page found, so the reported $50-per-quote program is still unconfirmed. Ask when you write. [contacts-2026-12-03]'),
  ('STR Guard Insurance (Wexford Insurance, LLC)', 'info@strguardinsurance.com', '317-942-0549', 'contacts-2026-12-03',
   'Contacts (Dec 2026, from strguardinsurance.com): info@strguardinsurance.com, 317-942-0549; Nate Jones, CPCU. [contacts-2026-12-03]'),
  ('Uncle Sheldon Insurance', 'help@unclesheldon.com', '720-780-0227', 'contacts-2026-12-03',
   'Contacts (Dec 2026, from unclesheldon.com): help@unclesheldon.com, 720-780-0227 (Denver area code). The site lists no named contact, so address Sheldon Lavis only if confirmed. [contacts-2026-12-03]'),
  ('The DeLuca Agency', 'service@delucaagency.com', '720-484-3732', 'contacts-2026-12-03',
   'Contacts (Dec 2026, from delucaagency.com/contact-us): service@delucaagency.com, Colorado office 720-484-3732 (Mon-Thu 9-5, Fri 9-4). The site describes the agency as DeLuca Agency and Denver Insurance Brokerage Inc., a Trucordia business. Web: delucaagency.com [contacts-2026-12-03]')
) as v(name, email, phone, marker, note)
where lower(p.name) = lower(v.name);
