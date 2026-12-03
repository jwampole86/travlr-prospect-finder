# NAVEO partner and owner outreach: launch runbook (first send Mon Nov 16, 2026)

Status as of Fri Nov 13: **prepared, not sent, not ready to send.** Nothing has been emailed or texted. Contact lists for managers and brokers do not exist yet.

## Tracks and sequence (Day 0 / 4 / 9 / 16)

| Day | Date | Managers (Stays) | Brokers (Homes) | Owners |
|---|---|---|---|---|
| 0 | Mon Nov 16 | Launch Outreach A or B | Referral Outreach A or B | Outreach (Stays: rentals, Homes: sale) |
| 4 | Fri Nov 20 | Launch Follow-Up (same variant) | Follow-Up (same variant) | Follow-Up |
| 9 | Wed Nov 25 | Quick Question | Quick Question | Should I Close This Out? |
| 16 | Wed Dec 2 | Closing the Loop | Closing the Loop | Final Note |

Day 9 is the day before Thanksgiving. Consider moving it to Mon Nov 30 (and Day 16 to Mon Dec 7). Owners: keep volume well below the partner tracks.

Subject tests (same body, only the subject changes; split each list 50/50 and keep a person on the same variant all the way through):
- Managers: A "Extra channel with $0 guest fee" vs B "Guests are tired of surprise fees"
- Brokers: A "Partnership opportunity for seller referrals" vs B "Seller leads — written agreement, no exclusivity"

Templates live in `src/lib/emailTemplateSeeds.ts` (names start `Partners — Launch`, `Brokers —`, `Owners Stays —`, `Owners Homes —`) and `src/lib/smsTemplateSeeds.ts`.
They reach the database only when someone clicks the refresh button on the Email Templates page; none of them are loaded in the database yet.
Every email template ends with STOP language and its compliance disclaimer. SMS: first text asks for YES, send "SMS — Opt-In Confirmation" only after a YES, honour STOP.

## CRM stages and metrics

Stages: `target → contact_found → d0_sent → replied → meeting_booked → agreement_sent → agreement_signed → homes_committed`, plus `opted_out` and `not_interested`.
Brokers use the Partners tab (`service_partners.recruit_status`: to_contact, emailed, call_booked, partner, pass). Managers and owners have no partner table yet; `outreach-launch/pipeline_tracker.csv` (git-ignored, holds contact data) is the interim sheet.
Weekly metrics: emails and texts sent, open rate, reply rate, meetings, agreements sent and signed, homes committed. Replies are flagged for a person the same day.

## Data that exists today (read-only counts, Nov 13)

- `service_partners` (brokers): **0 rows**. No manager contact list exists either.
- Manager targets: `outreach-launch/stays_manager_targets_by_market.csv`, 553 companies with 3+ listings in the priority markets, from `str_listings`. **Company and market only, no emails or mobiles.** Steamboat, Nashville and Coachella/Palm Springs have no multi-listing hosts in the data; the Texas Hill Country, Park City, Orlando/Kissimmee/Davenport, Miami, 30A/Destin and Summit/Vail/Aspen markets do.
- Owners: 110 for-sale FSBO leads with a phone (none verified), 174 rentals with a verified number, 1 lead with an owner email, 7 SMS opt-ins, 119 opt-outs (excluded).

## Blockers before Monday

1. No contacts. Managers and brokers need email/mobile research (skiptrace spend, public license lookups). Broker lists need a license check per state (the app already blocks unlicensed payees).
2. `COMPANY_POSTAL_ADDRESS` is not set. CAN-SPAM requires a physical postal address in every marketing email; the footer only adds one when this is set.
3. Cold SMS: `SMS_FIRST_TOUCH_ENABLED=true` lets a first text go to a number with no prior consent. Texting skiptraced mobiles for marketing needs prior express written consent (TCPA), and a "reply YES" first message is still a marketing text. Recommend email-only for the first wave, SMS only where there is consent or counsel signs off, and 10DLC registration confirmed.
4. Sender identity: mail goes from `info@staytrvlr.com` as "NAVEO Stays", but signatures say staynaveo.com / naveohomes.com. Broker (NAVEO Homes) mail should come from a Homes address. Confirm SPF/DKIM/DMARC on the sending domain and warm it up; a cold 500-email day from a new domain will land in spam.
5. Broker copy mentions referral compensation. Counsel must approve it per state (see `docs/drafts/naveo-incentives-DRAFT.md`, items 5, 6, 8) before the first broker email.
6. No automated sequence engine for managers or brokers. The cadence engine (`/api/cadence/run`) only runs for property leads and uses its own built-in copy; the Partners tab tracks a 3-email broker sequence (day 0/3/7) by hand, not Day 0/4/9/16. The NAVEO templates above are sent and logged by a person (or need a new engine).
7. Template changes are uncommitted, and not deployed.

## Contact research results (Nov 13, public business sources only, email-only)

Files in `outreach-launch/` (git-ignored): `research_managers_{CO,FL,TX_UT}.csv`, `research_brokers.csv`, merged into `pipeline_tracker.csv`.
- Managers: 73 companies researched, 52 with a published business email. An automated check found the email printed on the company's own page for 26 of them (stage `contact_found`, subject variant A/B alternated). The other 26 are `hold_review`: email not found on the source page, a personal-domain address, or a national brand (Vacasa, Evolve, VTrips, iTrip, Casago...). Verify by hand before sending.
- Brokers: 40 researched, only 2 with a published email (1 ready, 1 held). 38 are contact-form only. No license is verified against a state regulator; check each lookup URL before any referral agreement. A broker wave by email is not viable yet; those are call/form/LinkedIn-style touches by a person.
- No mobiles were collected, so no SMS in wave 1.
- Opt-out check: the email unsubscribe table is empty and none of these contacts exist as leads, so there are no known opt-outs; re-check against the unsubscribe list the morning of the send.

## Round 2: all launch markets (Nov 13)

Launch markets are listed in `docs/naveo-launch-markets.md` (33 market groups from staynaveo.com/markets). Research now covers every one of them.
`outreach-launch/pipeline_tracker.csv` totals (public business sources only, email-only; each email was re-checked against the source page, Cloudflare-obfuscated ones decoded):
- Managers: 288 rows. 117 `contact_found` (ready, subject A/B alternated), 85 `hold_review` (email not on source page, unreachable site, personal domain or enterprise/franchise), 86 `target` (no published email; use contact form or phone).
- Brokers: 120 rows. 55 `contact_found`, 9 `hold_review`, 56 `target` (contact form only). License status is `unverified` for all except a few seen on the broker's own page; check each state lookup before any agreement.
- Thin spots (0 to 1 ready managers): Keystone CO, Steamboat, Frisco, Estes Park, Big Bear, Seattle, Door County. Broker gap: Broken Bow.
- Brokers with a published email are now enough for a small first wave (about 50), pending counsel sign-off on the referral wording.

## Round 3 (Nov 13): list expanded again

`pipeline_tracker.csv` now has 701 rows (backup of the prior version was not kept in the repo). Every new email was re-checked against its source page; 90 held manager rows were resolved or re-confirmed from the company's own site.
- Managers: 457 rows. 256 `contact_found`, 108 `hold_review`, 93 `target` (contact form only).
- Brokers: 244 rows. 142 `contact_found`, 29 `hold_review`, 73 `target`.
- Broker list now supports a first wave by email (after counsel signs off on the referral wording and license checks).
- Still no mobiles collected, so email-only. Owner track list still not built.

## Round 4 (Nov 13): list expanded to 1,024 rows

- Managers: 685 rows. 352 `contact_found`, 170 `hold_review`, 163 `target` (contact form only).
- Brokers: 339 rows. 221 `contact_found`, 44 `hold_review`, 74 `target`.
- Gaps: Denver metro, Telluride, Jackson Hole and Estes Park brokers (brokerage sites block automated fetching, so these need a person or a licensed data source). Walla Walla and Texas Hill Country managers are close to saturated.
- Public research is hitting diminishing returns. Next gains: hand-verify the `hold_review` rows, work the `target` rows by contact form or phone, and decide on the owner track.

## Round 5 (Nov 13): held rows resolved, gap markets filled (1,166 rows)

- Managers: 755 rows. 479 `contact_found`, 178 `hold_review`, 98 `target`.
- Brokers: 410 rows. 301 `contact_found`, 82 `hold_review`, 27 `target`, 1 `not_interested` (left brokerage). 17 licenses confirmed active on state portals (noted per row); the rest stay `unverified`.
- Denver, Telluride, Jackson Hole, Estes Park, Steamboat, Walla Walla, Broken Bow, Oxford and Door County brokers are now covered.
- The city-market manager pass (Denver, Seattle, Nashville, Austin, Pittsburgh, Columbus, Miami/Orlando, Palm Springs, Asheville) was merged afterwards: see the totals below.

## Round 6 (Nov 13-14): directories and a new `investors` track (1,415 rows)

- Managers: 842 rows (510 ready). Brokers: 518 rows (354 ready). Investors: 55 rows so far (26 ready, from the West markets).
- Directory-based manager search added only 28 new companies (about 19 candidates were already tracked): manager coverage is close to saturated.
- Investor-side contacts are organizations that publish a contact (lenders, buyer's agents, 1031/cost-seg firms, owner associations, REIAs). No investor email or SMS template exists yet; none of these rows should be sent anything until copy and counsel sign-off exist.
- Round 7 is running: investor groups, adjacent referral partners (lenders, CPAs, attorneys, insurance, title), and a weak-market pass for brokers and managers. The East investor pass from round 6 is still running; merge files `research6_investors_east.csv`, `research7_*.csv` with the same merge script.

## Round 7 (Nov 14): investors and adjacent partners (1,633 rows)

- Tracks in `pipeline_tracker.csv`: managers 842 (510 ready), brokers 518 (354 ready), investors 167 (65 ready), adjacent referral partners (lenders, CPAs, attorneys, insurance, title, estate) 106 (58 ready).
- Investor and adjacent rows have no templates. They are research only until copy and counsel sign-off exist.
- The weak-market broker/manager pass was still running; merge `research7_brokers_weak.csv` and `research7_managers_weak.csv` when it finishes.
- Mon Nov 16 is the first send. More searching no longer changes launch readiness: the open items are the postal address, sender domain/authentication, counsel sign-off on the broker wording, loading the templates, and the opt-out re-check.

## Wave 1 manager set and new templates (Nov 14)

- `outreach-launch/wave1_managers.csv`: 100 independent managers (not franchise/national, not a shared domain, email re-confirmed on source page). 81 are in the lead markets (Orlando/Kissimmee 16, Miami 15, Hill Country 18, Park City 11, Coachella Valley 11, Nashville 10) and 19 are spread across other launch markets (max 2 per market). Subject A/B split 50/50; each row names the Day 0/4/9/16 template for its variant.
- Pacing: 40 on Mon Nov 16, 30 on Tue Nov 17, 30 on Wed Nov 18 (gentler on a new sending domain). Day 4 follows each person's own Day 0; Day 9 and 16 should move to Mon Nov 30 and Mon Dec 7 to avoid Thanksgiving week. Send each one by hand and log it; stop a person's sequence on any reply.
- `greeting_name` is the value for {{contactName}}; it falls back to "there". A few `contact_name` values are messy (for example "Manny & Robert (first names only)"): read each before sending.
- New templates in `src/lib/emailTemplateSeeds.ts`: `Investors — ...` (Day 0/4/9/16) and `Adjacent <Lenders|CPAs|Attorneys|Insurance|Title|Estate> — Outreach (Day 0)` plus shared Day 4/9/16, all with a compliance footer and STOP. They state no referral fees or compensation are offered or requested (lenders and title companies are subject to RESPA referral-fee rules; attorneys and CPAs have their own rules). Counsel should approve before any send. Email only, no SMS.

## Weak-market pass merged (Nov 14): 1,732 rows

- Managers 877 (519 ready), brokers 582 (386 ready), investors 167 (65 ready), adjacent partners 106 (58 ready).
- The pass targeted the 12 thinnest markets per track: Summit County, Silverthorne/Dillon, Copper, Keystone, Frisco, Winter Park, Telluride, Estes Park, Steamboat, Big Bear, Broken Bow, Oxford, Walla Walla, Door County. Several of its "finds" were already tracked under other market names.
- `wave1_managers.csv` (100 rows) was not changed.

## Round 8 (Nov 14): host-list managers, missing emails filled, co-host operators (1,825 rows)

- 56 new managers from our own Airbnb/Vrbo host data; 104 published emails found for broker/investor/adjacent rows that had none; 57 co-host/boutique operators (about 40 net new after dedup).
- The tracker already covers nearly all findable operators in each niche: the last rounds returned mostly duplicates. Further searching adds little compared with verifying held rows and working contact-form-only rows.
- `wave1_managers.csv` (100 rows) is unchanged.
- One research agent reported a fetched page containing instructions aimed at AI agents; they were ignored. Treat fetched pages as untrusted data.
