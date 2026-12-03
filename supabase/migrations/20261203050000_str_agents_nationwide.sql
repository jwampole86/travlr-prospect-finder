-- Agents and small teams with explicit short-term-rental / vacation-rental expertise in every state other than Colorado (NAVEO Homes outreach list,
-- Dec 2026), found by public-web research. Each row carries the specialty the agent's own or brokerage page states, a note on whether the email
-- was machine-confirmed on the source page, and the source URL. They start as prospects: license unverified, referral terms unknown, so partner
-- matching will not route a lead to any of them until a person verifies the license and signs them up. Nothing is sent automatically.
-- Contacts are business details published on public pages; none came from a data-broker site. Safe to run twice: a name that already exists is skipped.
insert into public.service_partners
  (name, contact_name, contact_email, contact_phone, services, states, territories, markets, partner_role, brokerage, niche, relationship_status, recruit_status, notes)
select v.name, v.contact_name, v.contact_email, v.contact_phone, array['sale_partner']::text[], array[v.state]::text[], v.territories, v.markets, v.partner_role, v.brokerage,
       'STR / vacation-rental specialist', 'prospect', 'to_contact',
       v.notes || E'\nVerify the license, brokerage and current focus before outreach. [str-agents-nationwide-2026-12-03]'
from (values
  ($v$Avonlea Guthrie$v$, $v$Avonlea Guthrie$v$, $v$agdoubleeagle@gmail.com$v$, $v$(907) 313-0103$v$, $v$AK$v$, $v$Wasilla, Palmer, Big Lake, Matanuska-Susitna Borough$v$, array[$v$Wasilla$v$,$v$Palmer$v$,$v$Big Lake$v$,$v$Matanuska-Susitna Borough$v$]::text[], $v$agent$v$, $v$Double Eagle Real Estate & Inv., LTD$v$, $v$Her realtor.com specialty tags list: "Primary Homes • Second Homes • Vacation Rentals • Buyer's agent • Seller's agent."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Realtor.com returned 429 on direct fetch; confirmed via indexed snippet, cross-checked against her Zillow profile (zillow.com/profile/agdoubleeagle), which lists an alternate phone (970) 769-5075. Address 900 N Hyer Spur Rd, Wasilla, AK.
Source: https://www.realtor.com/realestateagents/5d65b364f0be410013aa3e5d$v$),
  ($v$Eric Dye$v$, $v$Eric Dye$v$, $v$dyeman@gci.net$v$, $v$(907) 244-1970$v$, $v$AK$v$, $v$Anchorage, Eagle River, Kenai Peninsula, Mat-Su Valley$v$, array[$v$Anchorage$v$,$v$Eagle River$v$,$v$Kenai Peninsula$v$,$v$Mat-Su Valley$v$]::text[], $v$agent$v$, $v$Globe Real Estate, LLC$v$, $v$His Zillow profile specialty tags include "Vacation / Short-term Rentals, Investment Properties" and his bio states he offers "expertise in buyer and seller representation, property management, and real estate investment."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Confirmed via indexed search snippets of his Zillow profile and realtor.com page (https://www.realtor.com/realestateagents/5c50d872a5a01300133fe734); both domains returned 403/429 on direct fetch. He is an individual licensed agent at Globe Real Estate, LLC who personally offers property management as one of several services, not a dedicated STR management company. Address: 3300 C St, Suite 111, Anchorage, AK 99503.
Source: https://www.zillow.com/profile/Eric%20Dye$v$),
  ($v$Kylee Lambert$v$, $v$Kylee Lambert$v$, $v$Kylee@SewardProperties.com$v$, $v$(620) 344-0200$v$, $v$AK$v$, $v$Seward, Kenai Peninsula Borough$v$, array[$v$Seward$v$,$v$Kenai Peninsula Borough$v$]::text[], $v$agent$v$, $v$Seward Properties$v$, $v$Her agent profile's specialty tags list: "Buyer's Agent, Listing Agent, Vacation / Short-term Rentals, Investment Properties, Rentals."
Email was found on the source page when checked (Dec 2026).
Caveat: Bio page content verified via direct fetch of the brokerage site; specialty tags cross-verified via an indexed snippet of her Zillow profile (zillow.com/profile/kylee2466), which returned 403 on direct fetch. She is a licensed sales agent at Seward Properties, a real estate brokerage, with prior vacation-rental management background.
Web: https://sewardproperties.com
Source: https://sewardproperties.com/seward-alaska-realtors-real-estate-agents-and-property-managers/$v$),
  ($v$Nic Williams$v$, $v$Nic Williams$v$, $v$nicwilliams@alaskanrealtors.com$v$, $v$(907) 799-6181$v$, $v$AK$v$, $v$Fairbanks, North Pole, Interior Alaska$v$, array[$v$Fairbanks$v$,$v$North Pole$v$,$v$Interior Alaska$v$]::text[], $v$agent$v$, $v$The Real Estate Collective (Alaskan Realtors)$v$, $v$His own site states: "I don't just sell real estate—I live it. I'm an active investor, landlord, and short-term rental (STR) host and manager, giving me a 360-degree understanding of what makes properties profitable."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Site is behind a Cloudflare bot-check that blocked direct fetch rendering; specialty quote confirmed via an indexed search-engine snippet of the exact URL. Broker/owner, license #148585 per site footer snippet. Contact info cross-checked against his Zillow profile (zillow.com/profile/NicWilliamsAK).
Web: https://nicwilliamsrealtor.com
Source: https://nicwilliamsrealtor.com/local-resources/your-trusted-agent/$v$),
  ($v$Teal Sky Heller$v$, $v$Teal Sky Heller$v$, $v$tealsky907@gmail.com$v$, $v$(907) 632-3301$v$, $v$AK$v$, $v$Anchorage, Eagle River, Chugiak$v$, array[$v$Anchorage$v$,$v$Eagle River$v$,$v$Chugiak$v$]::text[], $v$agent$v$, $v$Real Broker, LLC (branded "Real Broker Alaska")$v$, $v$Her Zillow profile's specialty tags list: "Buyer's Agent, Listing Agent, Vacation / Short-term Rentals, Investment Properties."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Both Zillow and realtor.com (https://www.realtor.com/realestateagents/5bb8172e06ed4100122519bc) returned 403/429 on direct fetch; confirmed via indexed search snippets of both exact URLs. License #137230; brokerage address 420 W Tudor Rd #A-440, Anchorage, AK 99503 per realtor.com snippet.
Source: https://www.zillow.com/profile/tealsky907$v$),
  ($v$Connie Carlisle$v$, $v$Connie Carlisle$v$, null, $v$(251) 223-7155$v$, $v$AL$v$, $v$Orange Beach, Gulf Shores$v$, array[$v$Orange Beach$v$,$v$Gulf Shores$v$]::text[], $v$agent$v$, $v$RE/MAX Paradise$v$, $v$Her realtor.com specialties list "Vacation Rental Investment Properties," and her RE/MAX bio notes she spent "30 years as a professional leader in vacation rental management in Gulf Shores and Orange Beach" before becoming a Realtor.
No public email found: use the phone or the brokerage contact form.
Caveat: No published email found on realtor.com or remax.com profiles.
Web: https://connie-carlisle.alabamaparadise.com
Source: https://www.realtor.com/realestateagents/5e751efc4bb1af00115f1854$v$),
  ($v$Jonathan Lazzarino$v$, $v$Jonathan Lazzarino$v$, null, $v$(832) 281-4593$v$, $v$AL$v$, $v$Gulf Shores, Orange Beach, Fort Morgan$v$, array[$v$Gulf Shores$v$,$v$Orange Beach$v$,$v$Fort Morgan$v$]::text[], $v$agent$v$, $v$The Short Term Shop, brokered by eXp Realty, LLC$v$, $v$His Short Term Shop agent page titles him "Gulf Shores Realtor | Short-Term Rental & Investment Property Expert," noting he "relocated to the Gulf Coast to focus exclusively on vacation rental investing" and personally owns several STRs there.
No public email found: use the phone or the brokerage contact form.
Caveat: Phone varies by source: homes.com (eXp Realty Birmingham, AL office, license 135458) lists (832) 281-4593, used here; a Houston eXp directory (har.exprealty.com) lists a different cell, 832-914-5012. No email publicly listed on either profile.
Web: https://theshorttermshop.com/agents/jonathan-lazzarino/
Source: https://www.homes.com/real-estate-agents/jonathan-lazzarino/sn56zs7/$v$),
  ($v$Dylan Driggers$v$, $v$Dylan Driggers$v$, $v$dylan@esqbrokers.com$v$, $v$501-620-9249$v$, $v$AR$v$, $v$Hot Springs, Little Rock, Central Arkansas$v$, array[$v$Hot Springs$v$,$v$Little Rock$v$,$v$Central Arkansas$v$]::text[], $v$agent$v$, $v$ESQ. Realty Group$v$, $v$His site states he "has extensive experience with short-term rental properties, including Airbnb and VRBO investments" and is "a trusted advisor for investors seeking to acquire, sell, or optimize vacation rental properties."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Title/phone also independently confirmed on his own site, dylandriggersrealestate.com.
Web: https://www.dylandriggersrealestate.com
Source: https://www.esqbrokers.com/our-team$v$),
  ($v$Katie Hendrickson$v$, $v$Katie Hendrickson$v$, $v$KTSellsNWA@kw.com$v$, $v$(479) 244-1228$v$, $v$AR$v$, $v$Eureka Springs, Bentonville, Northwest Arkansas$v$, array[$v$Eureka Springs$v$,$v$Bentonville$v$,$v$Northwest Arkansas$v$]::text[], $v$agent$v$, $v$Keller Williams Market Pro$v$, $v$Her brokerage bio says she "specializes in the purchase, establishment, and interior design of short-term vacation rentals, helping investors capitalize on the booming NW Arkansas and Ozarks markets," with listed specialty "Vacation & Short-Term Rentals."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Arkansas REALTOR® license #SA00080043 published on the same page.
Web: https://sellingarkansas.kw.com
Source: https://sellingarkansas.kw.com/about$v$),
  ($v$Chris Trefry$v$, $v$Chris Trefry$v$, $v$ctpropertyrental@gmail.com$v$, $v$(623) 263-7091$v$, $v$AZ$v$, $v$Scottsdale, Maricopa County, Phoenix, Maricopa County$v$, array[$v$Scottsdale, Maricopa County$v$,$v$Phoenix, Maricopa County$v$]::text[], $v$agent$v$, $v$The CT Brothers$v$, $v$The team's own site states: 'Chris Trefry is an Arizona Airbnb Realtor and short-term rental manager with 10+ years of experience. He helps investors buy, launch, and manage profitable vacation rentals,' titled 'AZ Vacation Rental Property Management & Sales.'
Email was found on the source page when checked (Dec 2026).
Caveat: Email/phone are the shared team contact (Chris Trefry & Cameron Tingey); no individual brokerage name or license number published for Chris Trefry specifically.
Web: https://www.thectbrothers.com/
Source: https://www.thectbrothers.com/$v$),
  ($v$Damian Bruno$v$, $v$Damian Bruno$v$, null, $v$(928) 202-0038$v$, $v$AZ$v$, $v$Sedona, Yavapai County, Village of Oak Creek, Yavapai County$v$, array[$v$Sedona, Yavapai County$v$,$v$Village of Oak Creek, Yavapai County$v$]::text[], $v$agent$v$, $v$Coldwell Banker Realty (Damian & Danielle's Sedona Village Real Estate Group)$v$, $v$His Coldwell Banker bio states the team's 'extensive firsthand knowledge of its neighborhoods, property values, homeowners associations, vacation-rental regulations, and evolving market conditions gives clients a distinct advantage,' and that Damian holds the NAR 'Resort & Second-Home Property Specialist (RSPS)' designation.
No public email found: use the phone or the brokerage contact form.
Caveat: No published email found. Realtor.com lists his brokerage as 'NRT-Arizona - Broker' (parent company of Coldwell Banker Realty) — minor naming variance across sources.
Web: https://www.coldwellbankerhomes.com/az/sedona/agent/damian-bruno/aid_147340/
Source: https://www.coldwellbankerhomes.com/az/sedona/agent/damian-bruno/aid_147340/$v$),
  ($v$Eric Ravenscroft$v$, $v$Eric Ravenscroft$v$, $v$eric@theravenscroftgroup.com$v$, $v$+1 (480) 269-5858$v$, $v$AZ$v$, $v$Phoenix, Maricopa County, Scottsdale, Maricopa County$v$, array[$v$Phoenix, Maricopa County$v$,$v$Scottsdale, Maricopa County$v$]::text[], $v$agent$v$, $v$The Ravenscroft Group, Real Broker$v$, $v$His own agent page states he is 'one of Arizona's most trusted advisors for new construction, relocations, STR investments, and active-adult communities,' and his site's dedicated page is titled 'Arizona STR Investment | Eric Ravenscroft | Phoenix & Scottsdale,' describing helping investors 'acquire, optimize, and tax-position short-term rentals across the Phoenix Metro.'
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: License #SA691304000 per his agent page. Live site enforces bot-verification for automated fetches; content confirmed via search-engine cache of the same URL.
Web: https://theravenscroftgroup.com/
Source: https://theravenscroftgroup.com/agents/Eric-Ravenscroft/8646101$v$),
  ($v$Jared Folsom$v$, $v$Jared Folsom$v$, null, $v$(928) 295-6409$v$, $v$AZ$v$, $v$Sedona, Yavapai County$v$, array[$v$Sedona, Yavapai County$v$]::text[], $v$agent$v$, $v$Berkshire Hathaway HomeServices (per Homes.com); personal site brands as 'Folsom Management / Stay Folsom'$v$, $v$His own site states: 'In 2021, Jared founded Folsom Management, applying his hospitality expertise to Sedona's vacation rental market,' and that he is 'Specializing in luxury vacation homes and investment properties.'
No public email found: use the phone or the brokerage contact form.
Caveat: Specialty quote from his own site, which does not publish phone/email; phone sourced from Homes.com, which lists brokerage as Berkshire Hathaway HomeServices — brokerage-naming gap between sources.
Web: https://www.stayfolsom.com/real-estate
Source: https://www.homes.com/real-estate-agents/jared-folsom/qm818ey/$v$),
  ($v$Kimberly (Kim) Foti$v$, $v$Kimberly (Kim) Foti$v$, $v$kim@az-escapes.com$v$, $v$(928) 923-4282$v$, $v$AZ$v$, $v$Lake Havasu City, Mohave County$v$, array[$v$Lake Havasu City, Mohave County$v$]::text[], $v$agent$v$, $v$AZ-Escapes; Coldwell Banker Realty (same license #SA627649000 per AZRE lookup)$v$, $v$Her AZ-Escapes bio states: 'Kim is Lake Havasu City's trusted luxury real estate advisor with 15+ years of local expertise... Specializing in lakefront estates, vacation rentals & off-market properties.'
Email was found on the source page when checked (Dec 2026).
Caveat: AZ-Escapes site does not name a brokerage; her CB Realty bio focuses on foreclosures/short sales rather than STR — explicit vacation-rental language is specifically on her AZ-Escapes site/brand.
Web: https://az-escapes.com/
Source: https://az-escapes.com/contact$v$),
  ($v$Laurie Mayton$v$, $v$Laurie Mayton$v$, $v$lauriemayton@yahoo.com$v$, $v$928-607-6453$v$, $v$AZ$v$, $v$Flagstaff, Coconino County$v$, array[$v$Flagstaff, Coconino County$v$]::text[], $v$agent$v$, $v$Century 21 Flagstaff Realty$v$, $v$Her own site states: 'Flagstaff Realtor for 36 years, Airbnb Flagstaff Management, VRBO Flagstaff, Short term rental management,' and describes 'specialized vacation rental expertise... Airbnb | VRBO | Long & Short term rentals.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License #SA035837000 per MLS directory, which lists email lauriemayton@gmail.com — conflicts with yahoo.com address on her own site; yahoo used per primary website.
Web: https://www.lauriemayton.com/
Source: https://www.lauriemayton.com/$v$),
  ($v$Leslie Carbajal$v$, $v$Leslie Carbajal$v$, null, $v$(623) 326-3425$v$, $v$AZ$v$, $v$Scottsdale, Maricopa County, Sedona, Yavapai County, Flagstaff, Coconino County$v$, array[$v$Scottsdale, Maricopa County$v$,$v$Sedona, Yavapai County$v$,$v$Flagstaff, Coconino County$v$]::text[], $v$agent$v$, $v$The Short Term Shop at eXp Realty (listed on Realtor.com as 'eXp Realty in Arizona')$v$, $v$Her own first-person agent profile states: 'I help investors build long term and generational wealth through short term rental real estate. As both a licensed agent and active investor, I offer real world guidance backed by experience. Proudly serving Arizona with The Short Term Shop at eXp Realty.'
No public email found: use the phone or the brokerage contact form.
Caveat: Realtor.com lists her office as 'eXp Realty in Arizona' (Peoria, AZ), license #SA691358000. No published email found on any legitimate source.
Web: https://theshorttermshop.com/
Source: https://www.realtor.com/realestateagents/5f22d729c52ba4001114c683$v$),
  ($v$Mike Stone$v$, $v$Mike Stone$v$, $v$mikestonegroup@gmail.com$v$, $v$(602) 488-0223$v$, $v$AZ$v$, $v$Scottsdale, Maricopa County, Sedona, Yavapai County$v$, array[$v$Scottsdale, Maricopa County$v$,$v$Sedona, Yavapai County$v$]::text[], $v$agent$v$, $v$Mike Stone Group, eXp Realty$v$, $v$His own site and Realtor.com profile state: 'Mike Stone is Arizona's leading Airbnb investment realtor, specializing in luxury short term rental acquisitions in Sedona and Scottsdale, Arizona,' and 'Mike Stone Group specializes exclusively in short term rental investment properties (Airbnb).'
Email was found on the source page when checked (Dec 2026).
Caveat: Phone/address/brokerage (eXp Realty) also confirmed on Realtor.com profile: https://www.realtor.com/realestateagents/6743083c86bf6267fcc0aae3
Web: https://mikestonegroup.com/
Source: https://mikestonegroup.com/contact$v$),
  ($v$Patrick Allen$v$, $v$Patrick Allen$v$, $v$Patrick@TeamIntegrityTucson.com$v$, $v$(520) 275-7368$v$, $v$AZ$v$, $v$Tucson, Pima County$v$, array[$v$Tucson, Pima County$v$]::text[], $v$agent$v$, $v$Team Integrity - Tucson$v$, $v$His Rabbu (STR-agent matching platform) profile states: 'Patrick Allen is a licensed real estate agent at Team Integrity - Tucson who specializes in short-term rental (STR) and Airbnb investment properties... helps clients evaluate properties based on real Airbnb performance potential,' with specialties 'Short-term Rental (STR) Acquisitions, Local Market Expert, STR Investor.'
Email was found on the source page when checked (Dec 2026).
Caveat: CAVEAT: contact details and license #SA669704000 are on his own Team Integrity bio page, but that page's text itself focuses on general investor coaching rather than STR; explicit STR/Airbnb quote comes from his Rabbu.com profile.
Web: https://www.teamintegrityhomes.com/teampage-tucson/patrick-allen
Source: https://www.teamintegrityhomes.com/teampage-tucson/patrick-allen$v$),
  ($v$Brian Zuckerman$v$, $v$Brian Zuckerman$v$, null, $v$(760) 699-1258$v$, $v$CA$v$, $v$Sonoma County Wine Country (Healdsburg/Dry Creek Valley), Joshua Tree/Morongo Basin, San Bernardino County$v$, array[$v$Sonoma County Wine Country (Healdsburg/Dry Creek Valley)$v$,$v$Joshua Tree/Morongo Basin, San Bernardino County$v$]::text[], $v$agent$v$, $v$W Real Estate$v$, $v$Own site: "Short-Term Rental Specialist — Sonoma County Wine Country & Joshua Tree... REALTOR® and active vacation-rental operator with W Real Estate, specializing in short-term-rental and investment properties."
No public email found: use the phone or the brokerage contact form.
Caveat: Covers two CA markets (Wine Country and Joshua Tree). CA DRE #02086186. No email published on the page; buyers directed to call.
Web: https://brianzuckermanrealtor.com/
Source: https://brianzuckermanrealtor.com/specialties/str-investment$v$),
  ($v$Cody Hancock$v$, $v$Cody Hancock$v$, $v$Cody@codyhancockrealty.com$v$, $v$(760) 574-2390$v$, $v$CA$v$, $v$Indian Wells, Palm Springs, Joshua Tree, Riverside County$v$, array[$v$Indian Wells$v$,$v$Palm Springs$v$,$v$Joshua Tree$v$,$v$Riverside County$v$]::text[], $v$agent$v$, $v$Cody Hancock Realty$v$, $v$Realtor.com bio: "knowledgeable in all aspects of the real estate market... everything from residential, vacant land, commercial, new construction, short term rentals, seasonal rentals, to fix & flip properties."
Email was found on the source page when checked (Dec 2026).
Caveat: Office line (760) 797-8000 also listed on realtor.com profile. A separate Zillow bio additionally lists "Vacation / Short-term Rentals" as a specialty category.
Web: https://codyhancockrealty.com/
Source: https://codyhancockrealty.com/contact$v$),
  ($v$Evan Fellman$v$, $v$Evan Fellman$v$, $v$evfellrealestate@gmail.com$v$, $v$(909) 831-6279$v$, $v$CA$v$, $v$Big Bear Lake, San Bernardino County$v$, array[$v$Big Bear Lake$v$,$v$San Bernardino County$v$]::text[], $v$agent$v$, $v$Easterby & Associates, Keller Williams Realty Big Bear Lake Arrowhead$v$, $v$Realtor.com bio: specialties include "Vacation homes" and "Investment properties"; bio states he specializes in "mountain homes, cabins, vacation properties... and dock sales"; a client review on the same page notes he helped them buy specifically "as a short-term rental."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: His own bio emphasizes vacation/investment properties rather than using the words "short-term rental" himself; the explicit STR framing comes from a client testimonial on the same page. CA DRE #02140840. KW agent page (kw.com) could not be fetched directly (403) but contact info matches realtor.com listing.
Web: https://evfellrealestate.kw.com/agent/evan-fellman/2000122609
Source: https://www.realtor.com/realestateagents/6283efe79fe22c8712027f38$v$),
  ($v$Hargo Khalsa$v$, $v$Hargo Khalsa$v$, $v$hargo@jtmodern.com$v$, $v$505-927-1025$v$, $v$CA$v$, $v$Joshua Tree, San Bernardino County$v$, array[$v$Joshua Tree$v$,$v$San Bernardino County$v$]::text[], $v$agent$v$, $v$Joshua Tree Modern, Inc.$v$, $v$Realtor.com bio: "specializing in: Luxury listings, Short-term Vacation Rental Acquisition as well as working with First-time Home Buyers... in Southern California!"
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: CA DRE #02058377. Serves Joshua Tree, Palm Springs, Yucca Valley, Indian Wells, Rancho Mirage, Pioneertown, Landers.
Web: https://khalsarealtor.com/
Source: https://www.realtor.com/realestateagents/5ae7dc925381a30010539a43$v$),
  ($v$Holly Smith$v$, $v$Holly Smith$v$, null, $v$(805) 400-2115$v$, $v$CA$v$, $v$Paso Robles, San Luis Obispo County (Central Coast)$v$, array[$v$Paso Robles$v$,$v$San Luis Obispo County (Central Coast)$v$]::text[], $v$agent$v$, $v$VPRE (Vineyard Professional Real Estate)$v$, $v$Realtor.com bio: specialties explicitly list "Vineyard • Investment • Winery • Short Term Rental • Agriculture • Farm • Ranch • Land."
No public email found: use the phone or the brokerage contact form.
Caveat: Team referenced as "VPRE" in client reviews on the same page; no email published on profile.
Source: https://www.realtor.com/realestateagents/6319c5c0382f1cf63dab1ca6$v$),
  ($v$Jamie Kelly$v$, $v$Jamie Kelly$v$, $v$jamie@mammothlakesproperties.com$v$, $v$(760) 914-0625$v$, $v$CA$v$, $v$Mammoth Lakes, Mono County$v$, array[$v$Mammoth Lakes$v$,$v$Mono County$v$]::text[], $v$agent$v$, $v$Pinnacle Real Estate (Ready 4 Rentals)$v$, $v$Own brokerage site: "Jamie Kelly, Realtor in Mammoth since 2005... also operates Ready 4 Rentals, managing 90+ Mammoth properties since 2013," providing short-term/vacation rental investment consulting and income projections for buyers.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: CA DRE #01452346. Works alongside partner Cynthia Fleming (also Pinnacle Real Estate, (760) 914-4444) on the same STR consulting service.
Web: https://www.mammothlakesproperties.com/
Source: https://www.mammothlakesproperties.com/about/$v$),
  ($v$Jenny Kim$v$, $v$Jenny Kim$v$, $v$jenny@jennykimrealty.com$v$, $v$(818) 433-1028$v$, $v$CA$v$, $v$Los Angeles, Los Angeles County$v$, array[$v$Los Angeles$v$,$v$Los Angeles County$v$]::text[], $v$agent$v$, $v$Keller Williams Larchmont$v$, $v$Own site/realtor.com bio: "I started renovating homes and managing AirBnbs—what began as a side project quickly lit a new fire in me... successfully owning and managing premium Airbnb properties."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: CA DRE #02231444.
Web: https://jennykimrealty.com/
Source: https://jennykimrealty.com/$v$),
  ($v$Josh Taylor$v$, $v$Josh Taylor$v$, $v$joshtaylor@compass.com$v$, $v$760-704-3820$v$, $v$CA$v$, $v$San Diego, Pacific Beach/Point Loma area, San Diego County$v$, array[$v$San Diego$v$,$v$Pacific Beach/Point Loma area$v$,$v$San Diego County$v$]::text[], $v$agent$v$, $v$NEIGHBORHOOD Team, Compass$v$, $v$Own Compass agent page: "I own and operate multiple short-term rentals and co-own The Carmine Collection, a boutique STR portfolio, so I understand San Diego's STRO rules and Airbnb numbers from the owner's side."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: A homes.com listing shows a different number, (760) 274-8970, for the same agent/office; used the number published on his own Compass page.
Web: https://www.compass.com/agents/josh-taylor1/
Source: https://www.compass.com/agents/josh-taylor1/$v$),
  ($v$Ryan Holland$v$, $v$Ryan Holland$v$, null, $v$(650) 804-8917$v$, $v$CA$v$, $v$South Lake Tahoe, El Dorado County$v$, array[$v$South Lake Tahoe$v$,$v$El Dorado County$v$]::text[], $v$agent$v$, $v$Real Estate Experts ERA Powered$v$, $v$Rabbu profile: "Real Estate Agent & Short-Term Rental Specialist in South Lake Tahoe... STR Investor, Top Rated Agent, and Airbnb Superhost" who helps clients find and manage STR investment properties.
No public email found: use the phone or the brokerage contact form.
Caveat: STR specialty quote is from his Rabbu agent profile (rabbu.com/agents/ryan-holland-ufkssq), MLS #01993089. Office contact found is his ERA brokerage office in Campbell, CA, though he is described as serving South Lake Tahoe; could not find a Tahoe-local direct line or email.
Source: https://www.era.com/agent/detail/ca/campbell/agents/ryan-selby-holland-holland/aid-P00200000000030gjWkIrwfTRfva2RAwofiMsiIg$v$),
  ($v$Shirley Russell$v$, $v$Shirley Russell$v$, $v$srussell@chaseinternational.com$v$, $v$530-318-5927$v$, $v$CA$v$, $v$South Lake Tahoe, El Dorado County$v$, array[$v$South Lake Tahoe$v$,$v$El Dorado County$v$]::text[], $v$agent$v$, $v$Chase International$v$, $v$Agent Pronto profile: "Specializing in short-term rental investments like Airbnb, Shirley helps clients optimize their real estate potential in this dynamic market."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: STR/Airbnb specialty quote sourced from agentpronto.com/agents/shirley-russell-77486; contact details confirmed on her Chase International brokerage bio page. Licensed CA 02057675 / NV S0188101.
Web: http://shirleyrussell.chaseinternational.com
Source: https://www.chaseinternational.com/agent-bio/shirleyrussell$v$),
  ($v$Yvonne L. Fisher$v$, $v$Yvonne L. Fisher$v$, null, $v$(760) 687-8599$v$, $v$CA$v$, $v$Pismo Beach, Grover Beach, San Luis Obispo County (Central Coast)$v$, array[$v$Pismo Beach$v$,$v$Grover Beach$v$,$v$San Luis Obispo County (Central Coast)$v$]::text[], $v$agent$v$, $v$Fisher Real Estate$v$, $v$Realtor.com bio: Specialty listed as "Vacation Rental Investments"; she offers "full service property management services for residential and vacation rental properties."
No public email found: use the phone or the brokerage contact form.
Caveat: No email published on the realtor.com profile; phone is listed as mobile contact.
Source: https://www.realtor.com/realestateagents/56d6e029b5cc660100bdc11c$v$),
  ($v$Claudia Donovan$v$, $v$Claudia Donovan$v$, $v$claudia@iconnteam.com$v$, $v$(860) 510-3100$v$, $v$CT$v$, $v$Guilford, Stonington, Essex, Chester, CT Shoreline$v$, array[$v$Guilford$v$,$v$Stonington$v$,$v$Essex$v$,$v$Chester$v$,$v$CT Shoreline$v$]::text[], $v$agent$v$, $v$ICONN Team at LPT Realty$v$, $v$Her bio states she "is a 5-star Airbnb Superhost, giving her a unique understanding of short-term rental income, investment opportunities, and the lifestyle that makes the CT shoreline such an attractive place to live."
Email was found on the source page when checked (Dec 2026).
Web: https://www.iconnteam.com/team/claudia-donovan
Source: https://www.iconnteam.com/team/claudia-donovan$v$),
  ($v$Geoff Gordon$v$, $v$Geoff Gordon$v$, $v$Geoff@randallrealtors.com$v$, $v$(401) 316-1423$v$, $v$CT$v$, $v$Mystic, New London County$v$, array[$v$Mystic$v$,$v$New London County$v$]::text[], $v$agent$v$, $v$Randall Realtors$v$, $v$His Zillow profile Specialties field lists "Vacation / Short-term Rentals" and "Investment Properties" among his specialties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Office at 22 Holmes Street, Mystic, CT; phone/email confirmed via a search-engine crawl snapshot of this same live Zillow URL after the contact block failed to render on direct fetch.
Web: https://randallrealtors.com
Source: https://www.zillow.com/profile/geoffgordon88$v$),
  ($v$Katherine "Kat" Bergeron$v$, $v$Katherine "Kat" Bergeron$v$, null, $v$(860) 786-8808$v$, $v$CT$v$, $v$Stonington, Old Saybrook, Essex, Guilford, CT Shoreline$v$, array[$v$Stonington$v$,$v$Old Saybrook$v$,$v$Essex$v$,$v$Guilford$v$,$v$CT Shoreline$v$]::text[], $v$agent$v$, $v$Drawbridge Realty$v$, $v$Her realtor.com specialties include "Vacation homes," "Investment properties," and "Property management," and her bio states "With a background in vacation rentals and corporate housing, I have an eye for hidden potential."
No public email found: use the phone or the brokerage contact form.
Caveat: License #RES.0829861 published on page; phone confirmed via a Drawbridge Realty Facebook-mirrored post rather than realtor.com's dynamic contact reveal; no published email found.
Web: https://www.drawbridgerealtyllc.com
Source: https://www.realtor.com/realestateagents/67eed4c975908b4a6422a18b$v$),
  ($v$Marie Tyler Wiley$v$, $v$Marie Tyler Wiley$v$, $v$Marie.Wiley@Raveis.com$v$, $v$860.941.9519$v$, $v$CT$v$, $v$Mystic, Stonington, Groton, Southeastern CT$v$, array[$v$Mystic$v$,$v$Stonington$v$,$v$Groton$v$,$v$Southeastern CT$v$]::text[], $v$agent$v$, $v$William Raveis Real Estate$v$, $v$Her Zillow profile Specialties field lists "Vacation / Short-term Rentals" among her specialties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Zillow page returned a CAPTCHA wall on direct fetch; specialty quote sourced from a search-engine crawl snapshot of that same live URL rather than independently re-fetched; office phone 860.536.2600 also published on raveis.com, which was fetched directly.
Web: https://www.raveis.com/mariewiley/
Source: https://www.zillow.com/profile/Marie%20TylerWiley$v$),
  ($v$Matthew J. Diamond$v$, $v$Matthew J. Diamond$v$, $v$nectarrealty@gmail.com$v$, $v$860-391-9461$v$, $v$CT$v$, $v$Old Saybrook, Westbrook, CT Shoreline$v$, array[$v$Old Saybrook$v$,$v$Westbrook$v$,$v$CT Shoreline$v$]::text[], $v$agent$v$, $v$Houlihan Lawrence Wareck D'Ostilio$v$, $v$His Zillow profile Specialties field lists "Vacation / Short-term Rentals" among his specialties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Brokerage's own site (wareck.com) confirms contact/brokerage but doesn't itself mention short-term rentals; specialty claim sourced from his Zillow profile.
Web: http://www.nectarrealty.com/
Source: https://www.zillow.com/profile/NectarRealty$v$),
  ($v$Trish McFadden$v$, $v$Trish McFadden$v$, null, $v$(203) 470-8783$v$, $v$CT$v$, $v$New Fairfield, Sherman, New Milford, Candlewood Lake, Fairfield County, Litchfield County$v$, array[$v$New Fairfield$v$,$v$Sherman$v$,$v$New Milford$v$,$v$Candlewood Lake$v$,$v$Fairfield County$v$,$v$Litchfield County$v$]::text[], $v$agent$v$, $v$Houlihan Lawrence$v$, $v$Her Zillow profile Specialties field lists "Vacation / Short-term Rentals," and her bio states she "has sold many homes on and around Candlewood Lake."
No public email found: use the phone or the brokerage contact form.
Caveat: Office phone (203) 746-6565 also published; office address 72 Route 37, New Fairfield, CT.
Web: http://www.trishmcfadden.com/
Source: https://www.zillow.com/profile/TrishMcFadden2$v$),
  ($v$Carol Materniak$v$, $v$Carol Materniak$v$, $v$carol.materniak@longandfoster.com$v$, $v$Cell 302-542-0228 / Office 302-227-2541$v$, $v$DE$v$, $v$Rehoboth Beach, Lewes, Sussex County$v$, array[$v$Rehoboth Beach$v$,$v$Lewes$v$,$v$Sussex County$v$]::text[], $v$agent$v$, $v$Long & Foster Real Estate (Rehoboth Beach, DE)$v$, $v$Her Long & Foster profile lists specialties including Investment Property and Vacation Properties, and her bio notes she 'expanded her responsibilities to manage the Long & Foster Vacation Rental office in Rehoboth Beach, servicing short- and long-term properties from the Indian River Inlet to Broadkill Beach.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Direct fetch of longandfoster.com returned 403 (bot protection); verified via cached crawl of the live bio page. Specialty evidence centers on her oversight of the brokerage's vacation/short-term rental office plus listed specialty tags, rather than a first-person investor-focused statement.
Web: https://www.longandfoster.com/bio/carolmaterniak
Source: https://www.longandfoster.com/bio/carolmaterniak$v$),
  ($v$Gordon Levine$v$, $v$Gordon Levine$v$, $v$gordon.levine@longandfoster.com$v$, $v$Cell 301-310-4025 / Office 302-227-2541$v$, $v$DE$v$, $v$Rehoboth Beach, Sussex County$v$, array[$v$Rehoboth Beach$v$,$v$Sussex County$v$]::text[], $v$agent$v$, $v$Long & Foster Real Estate (Rehoboth Beach, DE)$v$, $v$His Long & Foster bio states: 'I have hands-on experience owning and managing two short-term rental properties in the Rehoboth area... I'm always ready to guide my clients through the nuances of short-term rental investments.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Direct fetch of longandfoster.com returned 403 (bot protection); specialty text and contact block verified via a search-engine cached crawl of the live bio page.
Web: https://www.longandfoster.com/bio/gordonlevine
Source: https://www.longandfoster.com/bio/gordonlevine$v$),
  ($v$Jason Wilson$v$, $v$Jason Wilson$v$, $v$Jason@deweyvacationrentals.com$v$, $v$760-458-7546 / 302-227-6202$v$, $v$DE$v$, $v$Dewey Beach, Sussex County$v$, array[$v$Dewey Beach$v$,$v$Sussex County$v$]::text[], $v$agent$v$, $v$360 Property Solutions / Dewey Vacation Rentals$v$, $v$Agent page states: 'He specializes in vacation/seasonal rentals and has recently begun to offer his services as a sales agent... Jason Wilson is Realtor® and vacation rental agent in Dewey Beach Delaware. He also lists and sells real estate at the Delaware Beaches.'
Email was found on the source page when checked (Dec 2026).
Caveat: Page fetched and loaded live successfully; phone/email confirmed from page markup.
Web: http://deweyvacationrentals.com
Source: https://www.360.realtor/agent/jason-wilson/$v$),
  ($v$Robert Marsh$v$, $v$Robert Marsh$v$, $v$robert.marsh@longandfoster.com$v$, $v$Cell 302-685-8845 / Office 302-645-6100$v$, $v$DE$v$, $v$Lewes, Sussex County, New Castle County$v$, array[$v$Lewes$v$,$v$Sussex County$v$,$v$New Castle County$v$]::text[], $v$agent$v$, $v$Long & Foster Real Estate (Lewes, DE)$v$, $v$Bio states he and his wife 'have had a property management company serving the long-term and short-term rental markets in New Castle and Sussex counties for the last 28 years,' with listed specialties including Investment Property and Vacation Properties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Direct fetch of longandfoster.com returned 403 (bot protection); verified via cached crawl of the live bio page.
Web: https://www.longandfoster.com/bio/robmarsh
Source: https://www.longandfoster.com/bio/robmarsh$v$),
  ($v$Steve Gilbert$v$, $v$Steve Gilbert$v$, $v$steve.gilbert@kw.com$v$, $v$(484) 885-5470 / (302) 360-0300$v$, $v$DE$v$, $v$Bethany Beach, Rehoboth Beach, Lewes, Sussex County$v$, array[$v$Bethany Beach$v$,$v$Rehoboth Beach$v$,$v$Lewes$v$,$v$Sussex County$v$]::text[], $v$agent$v$, $v$Keller Williams Realty - Delaware Beaches$v$, $v$Zillow agent profile lists his specialties as 'Vacation / Short-term Rentals' and 'Investment Properties'; his kw.com bio adds: 'Seventeen (17) years of experience buying, selling, managing and marketing vacation homes, 2nd homes and investment homes in Coastal Delaware resort communities,' via his company BethanyBeachHomeRentals.com.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Zillow and kw.com both blocked direct fetch (403); verified via crawled snippets of both live pages. Office location differs slightly between sources (kw.com lists Rehoboth Beach, Zillow lists a Bethany Beach office address) — both appear to be KW Delaware Beaches offices. DE license #RS-0024373 published on his kw.com bio.
Web: http://www.BethanyBeachHomeRentals.com
Source: https://www.zillow.com/profile/steve%20gilbert8$v$),
  ($v$Alexandra Matias$v$, $v$Alexandra Matias$v$, $v$info@theguesthousemiami.com$v$, $v$(833) 889-0619$v$, $v$FL$v$, $v$Miami Beach, Miami, South Florida$v$, array[$v$Miami Beach$v$,$v$Miami$v$,$v$South Florida$v$]::text[], $v$agent$v$, $v$Kleros Realty / The Guest House Miami$v$, $v$Her professional LinkedIn profile identifies her as "Co-Founder of Guest House Miami... Property Management & Short-Term Rental Specialist," a company "helping investors acquire, design, and operate high-performing Airbnb properties across South Florida."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Brokerage affiliation varies by source: homes.com lists Kleros Realty; sfpropertysearch.com lists SF Property Search at the same Lincoln Rd, Miami Beach address. Email given is the shared inbox for her STR company (The Guest House Miami), not a personal address; phone is the number published on her homes.com profile.
Web: https://theguesthousemiami.com
Source: https://www.homes.com/real-estate-agents/alexandra-matias/36ht2pd/$v$),
  ($v$Beatriz Junco$v$, $v$Beatriz Junco$v$, $v$beatrizjunco@keyes.com$v$, $v$786.422.2259$v$, $v$FL$v$, $v$Homestead, Miami-Dade County$v$, array[$v$Homestead$v$,$v$Miami-Dade County$v$]::text[], $v$agent$v$, $v$The Keyes Company$v$, $v$Her Keyes Company bio calls her "a Florida real estate professional, Airbnb investment specialist, and experienced property manager" who "brings firsthand knowledge of short-term rental performance, market trends, and local regulations."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Web: http://beatrizjunco.keyes.com
Source: https://www.keyes.com/agent-bio/beatrizjunco$v$),
  ($v$Courtney Sowle$v$, $v$Courtney Sowle$v$, $v$courtney@somedayhomes.com$v$, $v$(904) 239-9223$v$, $v$FL$v$, $v$Jacksonville Beach, Ponte Vedra Beach$v$, array[$v$Jacksonville Beach$v$,$v$Ponte Vedra Beach$v$]::text[], $v$agent$v$, $v$Someday Homes Realty$v$, $v$Her business page states she is "a Florida-licensed REALTOR® (SL3651929) with Someday Homes Realty and an active short-term rental owner-operator since 2017" who "works specifically with short-term rental buyers and sellers" on the First Coast.
Email was found on the source page when checked (Dec 2026).
Web: https://placetoberentals.com
Source: https://placetoberentals.com/buysell/$v$),
  ($v$Daimi Beltran$v$, $v$Daimi Beltran$v$, null, $v$(352) 445-4917$v$, $v$FL$v$, $v$Fort Myers, Cape Coral$v$, array[$v$Fort Myers$v$,$v$Cape Coral$v$]::text[], $v$agent$v$, $v$Starlink Realty, Inc$v$, $v$Her realtor.com profile states she "combines traditional real estate expertise with professional Airbnb property management to help investors scale short-term rental portfolios" in SWFL.
No public email found: use the phone or the brokerage contact form.
Caveat: homes.com lists a different phone ((352) 897-8591) for the same agent/brokerage; no published email found on either profile.
Source: https://www.realtor.com/realestateagents/584b9ae114eaa1000135c954$v$),
  ($v$Danny Margagliano$v$, $v$Danny Margagliano$v$, null, $v$(850) 830-4747$v$, $v$FL$v$, $v$Destin, Miramar Beach, 30A$v$, array[$v$Destin$v$,$v$Miramar Beach$v$,$v$30A$v$]::text[], $v$agent$v$, $v$World Impact Real Estate$v$, $v$His agent bio states he "specializes in condos, investment properties, luxury homes, and Airbnb vacation rentals across Destin, Miramar Beach, and 30A" and that he owns/operates StayTime Vacations, a short-term rental management company.
No public email found: use the phone or the brokerage contact form.
Caveat: No published email found; phone confirmed on both destinpropertyexpert.com and destincondosearch.com/contact/.
Web: https://www.destincondosearch.com
Source: https://www.destinpropertyexpert.com/agents/danny-margagliano/$v$),
  ($v$January Johnson$v$, $v$January Johnson$v$, $v$january@theshorttermshop.com$v$, $v$(850) 691-9851$v$, $v$FL$v$, $v$Panama City Beach, Bay County$v$, array[$v$Panama City Beach$v$,$v$Bay County$v$]::text[], $v$agent$v$, $v$The Short Term Shop, brokered by EXP Realty LLC$v$, $v$Her Short Term Shop profile describes her as having "been hosting short term rentals since 2015" and being "the longest-running Airbnb host in the Panama City area," specializing in PCB short-term rental sales.
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Web: https://januaryjohnson.realtor/
Source: https://www.cpar.us/agents/user/january-johnson/$v$),
  ($v$Jess Foy$v$, $v$Jess Foy$v$, $v$Jess@theshorttermshop.com$v$, $v$(757) 675-9333$v$, $v$FL$v$, $v$Destin, 30A$v$, array[$v$Destin$v$,$v$30A$v$]::text[], $v$agent$v$, $v$The Short Term Shop, brokered by EXP Realty LLC$v$, $v$Her Short Term Shop bio says she "made Destin her home 11 years ago" and "helps clients build wealth through vacation rental properties along Florida's Gulf Coast," specializing in Destin/30A STR transactions.
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Contact details from the Central Panhandle Association of REALTORS directory; specialty quote from theshorttermshop.com.
Web: https://theshorttermshop.com/agents/jess-foy/
Source: https://www.cpar.us/agents/user/jessica-foy/$v$),
  ($v$Michelle Laade$v$, $v$Michelle Laade$v$, $v$michelle@teamduncan.com$v$, $v$(941) 779-0304$v$, $v$FL$v$, $v$Anna Maria Island, Holmes Beach, Bradenton$v$, array[$v$Anna Maria Island$v$,$v$Holmes Beach$v$,$v$Bradenton$v$]::text[], $v$agent$v$, $v$Duncan Real Estate, Inc.$v$, $v$Her brokerage bio notes her background in "owning, managing, investing in, remodeling... short-term vacation rental management" and that she "owned and operated two highly sought-after vacation rental villas" on Anna Maria Island.
Email was found on the source page when checked (Dec 2026).
Web: https://www.teamduncan.com
Source: https://www.teamduncan.com/sales-agents/michelle-laade/$v$),
  ($v$Mike Zecchino$v$, $v$Mike Zecchino$v$, $v$mikezrealty@gmail.com$v$, $v$(239) 227-8772$v$, $v$FL$v$, $v$Naples, Bonita Springs, Lee County, Collier County$v$, array[$v$Naples$v$,$v$Bonita Springs$v$,$v$Lee County$v$,$v$Collier County$v$]::text[], $v$agent$v$, $v$Mike Z Team, The Agency$v$, $v$His team bio states that by 2016 he "established Mike Z Rentals" and "presently... expertly manages an extensive portfolio of nearly 100 short-term rental properties within the thriving Lee and Collier Counties."
Email was found on the source page when checked (Dec 2026).
Caveat: Team contact page (mikezteam.com/contact.php) lists a general office line/email (239-227-8772 / mikez@mikezteam.com) in addition to Mike's personal cell/email used here.
Web: https://www.mikezteam.com
Source: https://www.mikezteam.com/staff.php$v$),
  ($v$Pete Appezzato$v$, $v$Pete Appezzato$v$, null, $v$(850) 880-3935$v$, $v$FL$v$, $v$Panama City Beach, Destin, 30A$v$, array[$v$Panama City Beach$v$,$v$Destin$v$,$v$30A$v$]::text[], $v$agent$v$, $v$The Short Term Shop, brokered by EXP Realty LLC$v$, $v$His realtor.com specialties list "Short Term Rentals • investors • vacation rentals • investment properties • airbnb • vrbo," describing him as a "seasoned investor agent and short term rental expert" on the Emerald Coast.
No public email found: use the phone or the brokerage contact form.
Caveat: A flexmls.com MLS profile lists a different phone (212-300-5102) and email (pete@theshorttermshop.com) for the same agent; realtor.com's mobile number used here as the primary published contact.
Web: http://www.peteappezzato.com
Source: https://www.realtor.com/realestateagents/5b02e41c96b8a600101cd4db$v$),
  ($v$Susan Benante$v$, $v$Susan Benante$v$, null, $v$(407) 259-6211$v$, $v$FL$v$, $v$Kissimmee, Davenport, ChampionsGate, Orlando$v$, array[$v$Kissimmee$v$,$v$Davenport$v$,$v$ChampionsGate$v$,$v$Orlando$v$]::text[], $v$agent$v$, $v$Fathom Realty FL LLC$v$, $v$Her realtor.com profile describes her as a "REALTOR® and Disney-area short-term rental real estate specialist" who advises buyers/sellers on "short-term rental zoning, HOA and master association regulations, owner usage restrictions" across Orlando's resort communities.
No public email found: use the phone or the brokerage contact form.
Caveat: An email (susanbenanterealtor@gmail.com) appears on a third-party business-listing aggregator (findglocal.com) tied to Fathom Realty, but was excluded here since it wasn't found on her agent/brokerage page or an MLS/association directory.
Source: https://www.realtor.com/realestateagents/5a755377261cea00101098ae$v$),
  ($v$Troy Nowak$v$, $v$Troy Nowak$v$, $v$troynowakrealty@gmail.com$v$, $v$(727) 404-5530$v$, $v$FL$v$, $v$St. Petersburg, Clearwater, Pinellas County, Tampa Bay$v$, array[$v$St. Petersburg$v$,$v$Clearwater$v$,$v$Pinellas County$v$,$v$Tampa Bay$v$]::text[], $v$agent$v$, $v$Mangrove Bay Realty$v$, $v$His brokerage site states he is "broker of Mangrove Bay Realty... an Airbnb Superhost, and a short-term rental specialist realtor in Tampa Bay and Pinellas County" who owns and manages his own STRs.
Email was found on the source page when checked (Dec 2026).
Caveat: FL broker license BK3436609 published on same page, verifiable via Florida DBPR.
Web: https://mangrovebayrealty.com
Source: https://mangrovebayrealty.com/agents/troy-nowak$v$),
  ($v$Chrissy (Christina) Tighe$v$, $v$Chrissy (Christina) Tighe$v$, null, $v$(706) 632-5596$v$, $v$GA$v$, $v$Blue Ridge, Fannin County$v$, array[$v$Blue Ridge$v$,$v$Fannin County$v$]::text[], $v$agent$v$, $v$Blue Ridge Realty, Inc.$v$, $v$Her realtor.com profile states she is "specializing in luxury cabins, vacation homes, and short-term rental (STR) investment properties in North Georgia," providing "expert guidance on identifying high-performing vacation rentals, maximizing rental income."
No public email found: use the phone or the brokerage contact form.
Caveat: Office phone from her own contact page; realtor.com lists a different mobile number, (239) 292-5473, which it also notes as licensed in both GA and TN. No plain-text email published on either page.
Web: https://chrissyblueridgerealty.com
Source: https://chrissyblueridgerealty.com/contact/$v$),
  ($v$Heather Murphy$v$, $v$Heather Murphy$v$, $v$Heather@HeatherMurphyGroup.com$v$, $v$(912) 335-3956$v$, $v$GA$v$, $v$Savannah, Tybee Island, Coastal Georgia$v$, array[$v$Savannah$v$,$v$Tybee Island$v$,$v$Coastal Georgia$v$]::text[], $v$agent$v$, $v$Keller Williams Coastal Area Partners (Heather Murphy Real Estate Group)$v$, $v$Her group's site describes her as "an experienced investment property REALTOR® providing strategic representation for short-term vacation rental buyers, investment-focused buyers, vacation property buyers" throughout "Savannah, Tybee Island, Richmond Hill... and Coastal Georgia."
Email was found on the source page when checked (Dec 2026).
Caveat: License #277893 per her team page. The STVR-specialty page content was found on heathermurphygroup.com, which redirects/relates to the same group's hmgsavannah.com site; that specific URL was bot-protected on direct fetch so specialty confirmed via indexed snippet.
Web: https://www.hmgsavannah.com
Source: https://www.hmgsavannah.com/team/heather-murphy$v$),
  ($v$Sara Bacon$v$, $v$Sara Bacon$v$, $v$sarabacon@kw.com$v$, $v$(912) 272-3778$v$, $v$GA$v$, $v$Savannah, Tybee Island$v$, array[$v$Savannah$v$,$v$Tybee Island$v$]::text[], $v$agent$v$, $v$Keller Williams$v$, $v$Her realtor.com specialties list includes "Investment properties" and "short term vacation rentals," with coverage of "downtown Savannah" and "Tybee Island."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License #377507 per her KW page.
Web: https://sarabacon.kw.com
Source: https://sarabacon.kw.com/$v$),
  ($v$Yok Re$v$, $v$Yok Re$v$, $v$yok@theshorttermshop.com$v$, $v$(662) 312-5528$v$, $v$GA$v$, $v$Blue Ridge, Ellijay, Cherry Log$v$, array[$v$Blue Ridge$v$,$v$Ellijay$v$,$v$Cherry Log$v$]::text[], $v$agent$v$, $v$The Short Term Shop (eXp Realty)$v$, $v$His Zillow profile states plainly, "STR specialist," and his team bio describes him as a "North Georgia Mountains Real Estate Agent | Cabin & Short-Term Rental Investment Expert" who has "helped 103 investors purchase more than $60 million in short-term rental properties."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: theshorttermshop.com agent page is behind a bot-verification wall that blocked direct fetch; specialty/contact confirmed via Zillow profile instead. An older LinkedIn listing shows a prior/possibly differently-updated brokerage (Berkshire Hathaway HomeServices) for a same-named Atlanta-area agent; current Zillow and team-site pages show The Short Term Shop/eXp Realty affiliation.
Web: https://theshorttermshop.com
Source: https://www.zillow.com/profile/Yok%20Re$v$),
  ($v$Chris Finateri$v$, $v$Chris Finateri$v$, $v$chris@pineapplehi.com$v$, $v$(808) 450-0234$v$, $v$HI$v$, $v$Waikiki/Honolulu, Oahu$v$, array[$v$Waikiki/Honolulu$v$,$v$Oahu$v$]::text[], $v$agent$v$, $v$Talk Realty LLC (Pineapple Homes Hawaii)$v$, $v$His brokerage bio states: "Chris specializes in VA home loans, military PCS relocations, first-time home purchases, and investment properties, including short-term rental condos in Waikiki."
Email was found on the source page when checked (Dec 2026).
Caveat: License RS-84267 per Honolulu Board of REALTORS directory (hicentral.com/directory/member/51399/Chris-Finateri). Bio page directly fetched and confirmed on talkrealty.co.
Web: https://chrishawaiirealtor.com/
Source: https://www.talkrealty.co/team/chris-finateri$v$),
  ($v$Dan Schuenke$v$, $v$Dan Schuenke$v$, $v$dan.schuenke@compass.com$v$, $v$(808) 342-6191$v$, $v$HI$v$, $v$Honolulu, Oahu$v$, array[$v$Honolulu$v$,$v$Oahu$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$His Compass bio states he "works with local sellers, buyers, investors, and those relocating to Hawaii, with experience in Honolulu condos, residential properties, and short term vacation rental properties throughout Oahu."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License RS-73992. Bio text directly fetched/confirmed on compass.com; cross-checked against Honolulu Board of REALTORS directory (hicentral.com/directory/member/43141/Dan-Schuenke).
Web: https://www.compass.com/agents/dan-schuenke/
Source: https://www.compass.com/agents/dan-schuenke/$v$),
  ($v$Danny Brendike$v$, $v$Danny Brendike$v$, $v$danny.brendike@corcoranpacific.com$v$, $v$(808) 895-7337$v$, $v$HI$v$, $v$Hilo, Kailua-Kona, Big Island (Hawaii Island)$v$, array[$v$Hilo, Kailua-Kona$v$,$v$Big Island (Hawaii Island)$v$]::text[], $v$agent$v$, $v$Corcoran Pacific Properties$v$, $v$His realtor.com profile lists specialties: "Relocation • short term vacation rentals • GREEN • Buyer's agent • Seller's agent."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License HI RS-81844. Realtor.com returned 429 on direct fetch, used indexed snippet; contact/license confirmed via the indexed snippet of his Corcoran bio page (direct fetch returned only a form-submission confirmation, not bio text).
Web: https://www.corcoran.com/real-estate-agents/detail/agent/danny-brendike/10909
Source: https://www.realtor.com/realestateagents/647a60fab05a1a34dd68f824$v$),
  ($v$Diana Ricciuti$v$, $v$Diana Ricciuti$v$, $v$diananovoselic@hawaiilife.com$v$, $v$(808) 386-2126$v$, $v$HI$v$, $v$North Shore/Honolulu, Oahu, Maui$v$, array[$v$North Shore/Honolulu, Oahu$v$,$v$Maui$v$]::text[], $v$agent$v$, $v$Hawaii Life$v$, $v$Her own Hawaii Life profile reads: "REALTOR BROKER | LUXURY & INVESTMENT SPECIALIST | O'AHU | MAUI... I also manage a curated portfolio of Hawai'i vacation homes and long-term rental properties across the islands... For investor clients, I offer full-scope support—from acquisition guidance to asset management and long-term oversight."
Email was found on the source page when checked (Dec 2026).
Caveat: Directly fetched and confirmed; she covers both Oahu (North Shore, where based) and Maui.
Web: https://www.hawaiilife.com/dianaricciuti
Source: https://www.hawaiilife.com/dianaricciuti$v$),
  ($v$Erica Haleakala$v$, $v$Erica Haleakala$v$, $v$ericahaleakala@hawaiilife.com$v$, $v$(808) 281-4107$v$, $v$HI$v$, $v$Kihei/Wailea, South Maui, Maui$v$, array[$v$Kihei/Wailea, South Maui$v$,$v$Maui$v$]::text[], $v$agent$v$, $v$Hawaii Life (Haleakala Homes)$v$, $v$Her site features a section titled "Short-Term Vacation Condos — Verified short-term rental eligible properties spanning Kihei and Wailea's premier resort beachfronts."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License RB-23571 per realtor.com profile. Direct fetch of haleakalahomes.com failed with a transport error during research (site likely temporarily unreachable from the tool); content/contact verified via indexed search snippet — recommend reconfirming live before outreach.
Web: https://haleakalahomes.com/
Source: https://haleakalahomes.com/contact/$v$),
  ($v$Jeremy Stice$v$, $v$Jeremy Stice$v$, $v$jeremy.stice@compass.com$v$, $v$(808) 281-2178$v$, $v$HI$v$, $v$Lahaina/Kaanapali, Maui$v$, array[$v$Lahaina/Kaanapali$v$,$v$Maui$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$His own site states: "Since 2013, Jeremy has also been the Director of the Stice Team Gather Vacations team, which currently represents 30+ assets in Maui... Whether you need representation to acquire or sell a Maui asset or are looking to optimize your vacation rental property;" he also serves as "Board President of the Maui Vacation Rental Association."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Directly fetched and confirmed on his own site; his Compass agent page lists identical contact info but returned 429 on fetch. Office: 325 Keawe St. Suite #210, Lahaina, HI 96761.
Web: https://jeremystice.com/
Source: https://jeremystice.com/meet-jeremy/$v$),
  ($v$Kyle Nishiyama$v$, $v$Kyle Nishiyama$v$, $v$kyle@kylenishiyama.net$v$, $v$Office (808) 329-1010 / Mobile (808) 725-1574$v$, $v$HI$v$, $v$Kailua-Kona, Big Island (Hawaii Island)$v$, array[$v$Kailua-Kona$v$,$v$Big Island (Hawaii Island)$v$]::text[], $v$agent$v$, $v$Knutson & Associates$v$, $v$His realtor.com profile lists specialties: "Relocation • Second Home • Resort • Investment • Vacation Rental • First Time Home Buyers • Buyer's agent • Seller's agent."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License RB-23962 (Broker In Charge). Realtor.com returned 429 on direct fetch, used indexed snippet; contact confirmed at https://www.konahawaiisales.com/about-knutson-associates/about-kyle/ (direct fetch failed with a transport error, but page content was independently indexed and matched).
Web: http://www.kylenishiyama.com/
Source: https://www.realtor.com/realestateagents/5c628c7133b31a0012ba697d$v$),
  ($v$Lee Wheeler$v$, $v$Lee Wheeler$v$, $v$Lee@LivingMauiStyle.com$v$, $v$(808) 298-3416$v$, $v$HI$v$, $v$Kihei, Maui$v$, array[$v$Kihei$v$,$v$Maui$v$]::text[], $v$agent$v$, $v$Keller Williams Realty Maui$v$, $v$Her realtor.com profile lists specialties including "investment • short term vacation rental • vacation rentals • Buyer's agent" (license RS-61656).
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Contact details and brokerage directly fetched/confirmed on livingmauistyle.com; realtor.com page itself returned 429 on direct fetch, so the STR specialty wording is verified via an indexed search snippet of that exact URL.
Web: https://www.livingmauistyle.com/
Source: https://www.realtor.com/realestateagents/6163cecb8e0d300012caa75d$v$),
  ($v$Robin Savage-Thompson$v$, $v$Robin Savage-Thompson$v$, $v$robin.savagethompson@sothebysrealty.com$v$, $v$+1 (808) 639-9640$v$, $v$HI$v$, $v$Princeville, Poipu, Kauai$v$, array[$v$Princeville, Poipu$v$,$v$Kauai$v$]::text[], $v$agent$v$, $v$Oceanfront Sotheby's International Realty$v$, $v$Her realtor.com specialties list includes "Vacation Rental Property"; her Sotheby's bio adds she specializes in investment property and "enjoys working within the residential and vacation markets."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: License RS-78815. Direct fetch of sothebysrealty.com returned HTTP 405; contact/bio text confirmed via indexed search snippet of the same URL, cross-checked against her Zillow profile which lists the identical phone number.
Web: https://www.sothebysrealty.com/eng/associate/180-a-82446-401975464/
Source: https://www.sothebysrealty.com/eng/associate/180-a-82446-401975464/$v$),
  ($v$Susan Higgins$v$, $v$Susan Higgins$v$, $v$susan.higgins@compass.com$v$, $v$(808) 346-7900$v$, $v$HI$v$, $v$Princeville, Kapaa, Poipu, Kauai$v$, array[$v$Princeville, Kapaa, Poipu$v$,$v$Kauai$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$Her Compass and realtor.com specialty lists both include "Kauai Vacation Rentals" among her listed specialties, alongside Kauai Investment Properties and Kauai Luxury Properties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License RB-22852. Direct fetch rendered only client reviews (JS-heavy page); contact block and specialty list confirmed via the indexed search snippet of the same URL plus a corroborating Compass office-roster page.
Web: https://www.compass.com/agents/susan-higgins/
Source: https://www.compass.com/agents/susan-higgins/$v$),
  ($v$Susana McIntosh$v$, $v$Susana McIntosh$v$, $v$susanamcintosh@hawaiilife.com$v$, $v$(808) 436-2324$v$, $v$HI$v$, $v$Wailea, Maui$v$, array[$v$Wailea$v$,$v$Maui$v$]::text[], $v$agent$v$, $v$Hawaii Life$v$, $v$Her Hawaii Life bio states: "Susana McIntosh — your trusted Hawaii real estate agent and vacation rental management specialist... Susana is a Maui Realtor specializing in Maui Real Estate, luxury homes, vacation rentals, and investment properties."
Email was found on the source page when checked (Dec 2026).
Caveat: Directly fetched and confirmed. Works out of Hawai'i Life Shops at Wailea office.
Source: https://www.hawaiilife.com/susanamcintosh$v$),
  ($v$Travis Lee Scott$v$, $v$Travis Lee Scott$v$, $v$aloha@travisleescott.com$v$, $v$(808) 333-1616$v$, $v$HI$v$, $v$Kona, Waikoloa, Kohala Coast, Kamuela, Big Island (Hawaii Island)$v$, array[$v$Kona, Waikoloa, Kohala Coast, Kamuela$v$,$v$Big Island (Hawaii Island)$v$]::text[], $v$agent$v$, $v$ALG Luxury | Real Broker, LLC$v$, $v$His realtor.com profile lists specialties: "Listing Specialist • Buyer • Luxury • Investment • 1031 Exchange • Short Term Rentals • Buyer's agent • Seller's agent."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License RS-83053 (also active on Kauai per his bio). Realtor.com returned 429 on direct fetch; specialty confirmed via indexed search snippet, while email/license were confirmed live at https://www.travisleescott.com/agents/Travis-Scott/8554441.
Web: https://www.travisleescott.com
Source: https://www.realtor.com/realestateagents/5f68f66455a30d0011eb4d57$v$),
  ($v$Kirk Stauss$v$, $v$Kirk Stauss$v$, $v$info@okobojihomes.com$v$, $v$(712) 332-2470$v$, $v$IA$v$, $v$Okoboji, Spirit Lake, Arnolds Park, Milford, Iowa Great Lakes$v$, array[$v$Okoboji$v$,$v$Spirit Lake$v$,$v$Arnolds Park$v$,$v$Milford$v$,$v$Iowa Great Lakes$v$]::text[], $v$agent$v$, $v$Stauss Realty$v$, $v$His brokerage's own site has a dedicated investment-property page stating they handle 'the financing lane, what Iowa asks of you as a landlord, the short-term rental rules' and explicitly addresses 'checking whether a short-term rental plan is actually permitted at that address' for clients across the Iowa Great Lakes.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Live web_fetch of okobojihomes.com returned HTTP 403 on every attempted page. Specialty language, email, and office phone cross-verified identically across two independently-crawled pages of his own site; his individual realtor.com profile separately lists a personal mobile of (712) 320-0123, differing from the office line above — noting this conflict.
Web: https://okobojihomes.com/
Source: https://okobojihomes.com/seller-agent-services/$v$),
  ($v$Peggy Bergh-Kuker$v$, $v$Peggy Bergh-Kuker$v$, $v$1Realtor.Peggy@gmail.com$v$, $v$(712) 330-1569$v$, $v$IA$v$, $v$Arnolds Park, Okoboji, Iowa Great Lakes$v$, array[$v$Arnolds Park$v$,$v$Okoboji$v$,$v$Iowa Great Lakes$v$]::text[], $v$agent$v$, $v$Keller Williams Okoboji$v$, $v$Her Zillow agent profile explicitly tags her specialties as 'Buyer's Agent, Listing Agent, Relocation, Vacation / Short-term Rentals, Luxury Homes.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Live web_fetch of both her Zillow profile and her Keller Williams team site returned HTTP 403 bot-blocks on every attempt. Specialty tag, license number (S64429000-IA), and contact info cross-verified identically across both independently-crawled pages.
Web: https://iowagreatlakeshomes.kw.com/
Source: https://www.zillow.com/profile/IowaGreatLakesPeggy$v$),
  ($v$Teresa Olson$v$, $v$Teresa Olson$v$, $v$teresasellsiowa@gmail.com$v$, $v$(712) 260-0402$v$, $v$IA$v$, $v$Okoboji, Arnolds Park, Bridges Bay Resort, Dickinson County$v$, array[$v$Okoboji$v$,$v$Arnolds Park$v$,$v$Bridges Bay Resort$v$,$v$Dickinson County$v$]::text[], $v$agent$v$, $v$Anchor Realty Group$v$, $v$Her bio states she is a 'real estate and property management professional with nine years of expertise in the Bridges Bay Resort and Arnolds Park market, specializing in both short-term vacation rentals and residential real estate sales,' and that she has 'built a strong reputation for optimizing the performance of vacation rental homes.'
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Fully verified via direct page load.
Web: https://anchor-realtygroup.com/
Source: https://anchor-realtygroup.com/realtors$v$),
  ($v$Colin Burke$v$, $v$Colin Burke$v$, $v$colin@rixonandcronin.com$v$, $v$(406) 224-2205$v$, $v$ID$v$, $v$Ketchum, Sun Valley, Hailey, Blaine County$v$, array[$v$Ketchum$v$,$v$Sun Valley$v$,$v$Hailey$v$,$v$Blaine County$v$]::text[], $v$agent$v$, $v$Rixon + Cronin, Keller Williams Sun Valley & Southern Idaho$v$, $v$Own site: "Before real estate, I spent years as an enterprise technology consultant, and I built my own portfolio of short-term rental investment properties... Analyze deals, understand the numbers, and evaluate short-term rental opportunities with confidence."
Email was found on the source page when checked (Dec 2026).
Caveat: Idaho license #7671190.
Web: https://www.colinburkerealestate.com/
Source: https://www.colinburkerealestate.com/$v$),
  ($v$Mandy Kapton$v$, $v$Mandy Kapton$v$, null, $v$208-660-8581$v$, $v$ID$v$, $v$Coeur d'Alene, Kootenai County$v$, array[$v$Coeur d'Alene$v$,$v$Kootenai County$v$]::text[], $v$agent$v$, $v$M&D Collective, eXp Realty$v$, $v$Own brokerage profile: "certified Resort and Second-Home Property Specialist (RSPS)... Mandy owns and manages short-term rental properties in the area. Her firsthand experience in vacation rental ownership and management makes her an exceptional resource for buyers interested in second homes or income-generating investments."
No public email found: use the phone or the brokerage contact form.
Caveat: Office/business phone from manddcollective.com contact page (Coeur d'Alene, ID 83814); a personal cell (808-426-6957) is also listed on her eXp agent page. No email address found published.
Web: https://www.manddcollective.com/
Source: https://mandy.exprealty.com/agents.php$v$),
  ($v$Ragan Erickson$v$, $v$Ragan Erickson$v$, null, $v$208-315-6244$v$, $v$ID$v$, $v$McCall, Donnelly, Cascade, New Meadows, Valley County$v$, array[$v$McCall$v$,$v$Donnelly$v$,$v$Cascade$v$,$v$New Meadows$v$,$v$Valley County$v$]::text[], $v$agent$v$, $v$eXp Realty$v$, $v$LinkedIn/professional bio: "McCall Vacation Homes + Short-Term Rental Advisor... I specialize in vacation homes and investment properties... I bring a unique perspective as an Airbnb Superhost who has personally managed high-performing short-term rentals."
No public email found: use the phone or the brokerage contact form.
Caveat: License #3471747. Office line 208-258-7425 (eXp Realty Idaho, Boise). No direct email address published (contact form only).
Web: https://id.exprealty.com/agent.php?agentid=1979109
Source: https://id.exprealty.com/agent.php?agentid=1979109$v$),
  ($v$Tyler Dunn$v$, $v$Tyler Dunn$v$, null, $v$(208) 620-8779$v$, $v$ID$v$, $v$Coeur d'Alene, Kootenai County$v$, array[$v$Coeur d'Alene$v$,$v$Kootenai County$v$]::text[], $v$agent$v$, $v$(brokerage not specified on profile)$v$, $v$Realtor.com bio: "I specialize in residential real estate, investments, and short-term rental opportunities, and I work with buyers, sellers, investors, and flippers."
No public email found: use the phone or the brokerage contact form.
Caveat: Specialty tag on profile: "Residential Investment." Brokerage name not shown in the retrieved snippet; office address listed as 1080 E Lakeshore Dr, Coeur d'Alene, ID.
Source: https://www.realtor.com/realestateagents/6444f10bd619516f080cae26$v$),
  ($v$Colin Campbell$v$, $v$Colin Campbell$v$, $v$colin.campbell1@sothebysrealty.com$v$, $v$+1 872.257.4500$v$, $v$IL$v$, $v$Chicago (Printers Row, Gold Coast, Old Town, Magnificent Mile)$v$, array[$v$Chicago (Printers Row, Gold Coast, Old Town, Magnificent Mile)$v$]::text[], $v$agent$v$, $v$Jameson Sotheby's International Realty$v$, $v$His own Sotheby's bio states: 'I am actively sourcing and selling income generating real estate, with a focus over the last eight years on Single Family and Condo Short Term Rentals (Airbnb etc.) I personally own and operate turnkey Airbnb properties in the Chicagoland area and beyond.'
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Direct web_fetch returned HTTP 405 (bot check); verified via search engine crawl of his own bio page (crawled 2023-11-14), office 'Jameson Sotheby's International Realty – Lincoln Park'. A separate homes.com listing shows a different phone (872) 204-0843 and office address — used his own bio page as authoritative source.
Web: https://www.sothebysrealty.com/eng/associate/180-a-df220413143010825151/colin-campbell
Source: https://www.sothebysrealty.com/eng/associate/180-a-df220413143010825151/colin-campbell$v$),
  ($v$Danielle Cline$v$, $v$Danielle Cline$v$, $v$dcline@dcrisere.com$v$, $v$608-630-4215$v$, $v$IL$v$, $v$Galena, Jo Daviess County$v$, array[$v$Galena$v$,$v$Jo Daviess County$v$]::text[], $v$agent$v$, $v$DC Rise Real Estate$v$, $v$Realtor.com lists her specialty as 'vacation homes and short term rentals,' and her own site states she 'co-own[s] A&D Rise Getaways, managing short-term rentals in Apple Canyon Lake & Galena,' serving vacation-home owners and investors.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Direct web_fetch of thedanielleclinegroup.com, dcriserealestate.com, and realtor.com was blocked by bot-protection (403/429); specialty text and contact details confirmed via search engine crawl of these exact live pages (crawled 2026-11-28/12-01).
Web: https://www.thedanielleclinegroup.com/
Source: https://www.thedanielleclinegroup.com/$v$),
  ($v$David Rigney$v$, $v$David Rigney$v$, $v$support@davidrigneyrealestatesolutions.com$v$, $v$847-780-7430$v$, $v$IL$v$, $v$Glenview, Chicago, Lake Geneva area$v$, array[$v$Glenview$v$,$v$Chicago$v$,$v$Lake Geneva area$v$]::text[], $v$agent$v$, $v$Master Partners Realty (David Rigney Real Estate Solutions)$v$, $v$His own site's contact page states: 'As an experienced vacation rental property manager, I specialize in maximizing your rental income... comprehensive Airbnb and VRBO property management expertise... in Lake Geneva Wisconsin, Palm Harbor Florida, Chicago, Addison, and Bloomingdale,' and he is described as 'a licensed agent with Master Partners Realty Brokerage.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Fetched directly and confirmed explicit STR/Airbnb specialty language and email live. Phone cross-confirmed via independent business directory listings showing same Glenview, IL office. Lake Geneva itself is just across the IL/WI line; agent is Illinois-licensed/based (Glenview) serving that adjacent vacation-rental market plus Chicago.
Web: https://davidrigneyrealestatesolutions.com/
Source: https://davidrigneyrealestatesolutions.com/contact-us/$v$),
  ($v$Heather Heinlein$v$, $v$Heather Heinlein$v$, null, $v$(773) 968-0636$v$, $v$IL$v$, $v$Chicago, Arlington Heights, Palatine, Lincoln Park$v$, array[$v$Chicago$v$,$v$Arlington Heights$v$,$v$Palatine$v$,$v$Lincoln Park$v$]::text[], $v$agent$v$, $v$Baird & Warner (Northwest Suburban office)$v$, $v$Her own Baird & Warner bio states she is 'also an AirBnB proprietor for several years' and that 'Heather's knowledge on the advantages and disadvantages of short and long term rentals is extensive,' having run successful short-term rentals herself.
No public email found: use the phone or the brokerage contact form.
Caveat: bairdwarner.com blocked direct web_fetch with a bot check; bio text and phone confirmed via search engine crawl of this exact live page (crawled 2026-10-25). No email published on the page.
Web: https://heatherheinlein.bairdwarner.com/
Source: https://heatherheinlein.bairdwarner.com/$v$),
  ($v$Mitir A Patel$v$, $v$Mitir A Patel$v$, null, $v$(773) 209-4785$v$, $v$IL$v$, $v$Chicago (North/West Sides)$v$, array[$v$Chicago (North/West Sides)$v$]::text[], $v$agent$v$, $v$Essex Realty Group (Essex 312)$v$, $v$His realtor.com bio states he co-owns 'Awayo Group, the Airbnb management company I co-own, which runs furnished rentals in Chicago and on the Michigan lakeshore,' alongside brokering multifamily/investment property sales; separately licensed with the City of Chicago (BACP) as a 'Shared Housing Unit Operator' doing business as Awayo Group.
No public email found: use the phone or the brokerage contact form.
Caveat: realtor.com returned 429 on direct web_fetch; bio and phone verified via crawl of this exact page (crawled 2026-11-16). Brokerage confirmed via LinkedIn as of Nov 2025; realtor.com snippet did not display brokerage name directly.
Source: https://www.realtor.com/realestateagents/56823fed7e54f701001fd43d$v$),
  ($v$Amanda Richardson$v$, $v$Amanda Richardson$v$, $v$amanda.richardson@talktotucker.com$v$, $v$812-345-3042$v$, $v$IN$v$, $v$Bloomington, Lake Monroe, Monroe County$v$, array[$v$Bloomington$v$,$v$Lake Monroe$v$,$v$Monroe County$v$]::text[], $v$agent$v$, $v$F.C. Tucker/Bloomington REALTORS$v$, $v$Her own F.C. Tucker bio states: 'Amanda specializes in lakefront homes, vacation properties, short-term rentals and investment real estate in south-central Indiana,' including 'around Lake Monroe.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Direct web_fetch/curl returned HTTP 403; bio and contact verified via search-engine crawl (2026-12-01) and cross-confirmed via Indiana Regional MLS public agent directory (reindiana.com).
Web: https://www.talktotucker.com/amanda.richardson
Source: https://www.talktotucker.com/amanda.richardson$v$),
  ($v$Lisa Cochran$v$, $v$Lisa Cochran$v$, $v$mtmpremier@gmail.com$v$, $v$(219) 246-2642$v$, $v$IN$v$, $v$Long Beach, LaPorte, Michigan City, Indiana Dunes$v$, array[$v$Long Beach$v$,$v$LaPorte$v$,$v$Michigan City$v$,$v$Indiana Dunes$v$]::text[], $v$agent$v$, $v$MTM Realty Group / MTM Premier Property Management$v$, $v$Her company's own 'About' page states: 'Lisa Cochran is the Broker/Owner of MTM Premier Property Management... She has years of experience selling, flipping properties, long-term rentals, short-term rentals and office management. Lisa owns several short term rental properties in Indiana...'
Email was found on the source page when checked (Dec 2026).
Caveat: Page fetched directly; phone/email confirmed via the page's own structured (schema.org) business data; specific bio paragraph confirmed via search-engine crawl of same live URL (crawled 2026-12-01).
Web: https://mtmpremier.com/
Source: https://mtmpremier.com/about/$v$),
  ($v$Marg DeGlandon & Sterling Minor$v$, $v$Marg DeGlandon & Sterling Minor$v$, null, $v$(812) 360-4083$v$, $v$IN$v$, $v$Nashville, Brown County, Lake Monroe area$v$, array[$v$Nashville$v$,$v$Brown County$v$,$v$Lake Monroe area$v$]::text[], $v$agent$v$, $v$RE/MAX Team$v$, $v$The brokerage's own office page states: 'Marg DeGlandon, Managing Broker/Co-Owner and Sterling Minor, Broker/Co-Owner, have been serving the Brown County real estate market and surrounding areas for 30+ years, specializing in residential, land, commercial and vacation rental sales,' a statement also repeated on the team's own site 2liveinbrowncounty.com.
No public email found: use the phone or the brokerage contact form.
Caveat: Both remax.com and 2liveinbrowncounty.com blocked live re-fetch (403); specialization language independently confirmed via search-engine crawls of two separate pages. Marg DeGlandon's mobile cross-confirmed via realtor.com/Experience.com profiles (license RB14012175); no published email found for either agent.
Web: https://www.2liveinbrowncounty.com/
Source: https://www.remax.com/real-estate-offices/remax-team-nashville-in/100430181$v$),
  ($v$Natalie Utnage$v$, $v$Natalie Utnage$v$, $v$natalie@redchairbloomington.com$v$, $v$(812) 325-9813$v$, $v$IN$v$, $v$Bloomington, Monroe County, Lake Monroe$v$, array[$v$Bloomington$v$,$v$Monroe County$v$,$v$Lake Monroe$v$]::text[], $v$agent$v$, $v$Red Chair Real Estate$v$, $v$Her realtor.com bio states she and her husband 'continue to build their own real estate investment portfolio' and 'have owned, managed, and sold investment, rental, and Airbnb properties since 2015,' serving the Bloomington/Monroe County market.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: realtor.com returned 429 on direct web_fetch; bio/contact verified via search-engine crawl (2026-11-08) and cross-confirmed via Indiana Regional MLS directory (reindiana.com).
Web: https://www.redchairbloomington.com/
Source: https://www.realtor.com/realestateagents/582d5b014fcb7500010137c4$v$),
  ($v$Clay White$v$, $v$Clay White$v$, $v$clayw@foundationks.com$v$, $v$(785) 643-6845$v$, $v$KS$v$, $v$Manhattan, Junction City, Wamego, near Milford Lake/Tuttle Creek Reservoir$v$, array[$v$Manhattan$v$,$v$Junction City$v$,$v$Wamego$v$,$v$near Milford Lake/Tuttle Creek Reservoir$v$]::text[], $v$agent$v$, $v$Foundation Realty$v$, $v$His BiggerPockets investor-agent profile states 'He has personally invested, operated and sold many flips, BRRRR's, AirBnB's, and commercial properties within his local market,' explicitly citing AirBnB/short-term-rental experience.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Explicit AirBnB quote is from his BiggerPockets profile (Manhattan KS investor-agent listing); his Zillow/realtor.com specialties tags do not list vacation rentals, only 'Investment Properties.' Phone/email verified live on his Zillow profile.
Source: https://www.zillow.com/profile/clayw8$v$),
  ($v$Damon Snyder$v$, $v$Damon Snyder$v$, $v$damon.snyder@cox.net$v$, $v$(316) 706-0456$v$, $v$KS$v$, $v$Wichita, Sedgwick County$v$, array[$v$Wichita$v$,$v$Sedgwick County$v$]::text[], $v$agent$v$, $v$The Wichita Realty Group LLC$v$, $v$Broker/owner who describes himself as 'an active real estate investor that has been buying investment rental properties for over 17 years,' explicitly marketing investment-rental expertise to Wichita buyers and investors.
Email was found on the source page when checked (Dec 2026).
Caveat: Specialty quote confirmed on his own About page; contact details confirmed on his live Contact page. Zillow separately tags him with a 'Vacation / Short-term Rentals' specialty checkbox.
Web: https://www.wichitarealtygroup.com
Source: https://www.wichitarealtygroup.com/contact$v$),
  ($v$Ryan Sajdera$v$, $v$Ryan Sajdera$v$, $v$ryansajdera@kw.com$v$, $v$(715) 558-3245$v$, $v$KS$v$, $v$Junction City, Manhattan, Milford Lake / Tuttle Creek Reservoir area$v$, array[$v$Junction City$v$,$v$Manhattan$v$,$v$Milford Lake / Tuttle Creek Reservoir area$v$]::text[], $v$agent$v$, $v$Victory Home Team, Keller Williams One Legacy Partners$v$, $v$His BiggerPockets investor-agent profile states he 'has personally invested in single-family homes, AirBnB, raw land, student rentals, mobile home parks, and residential multifamily buildings,' and is tagged for 'short-term rental' strategy work in the Manhattan/Junction City market near Milford Lake.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Explicit AirBnB/STR specialty quote is on his BiggerPockets profile (Manhattan KS listing), not his brokerage site; contact info and brokerage name independently verified live on his Keller Williams team page.
Web: https://victoryhometeam.kw.com
Source: https://victoryhometeam.kw.com/about$v$),
  ($v$Jeff Sims$v$, $v$Jeff Sims$v$, $v$jeffsimsrealtor@gmail.com$v$, $v$606-875-7574$v$, $v$KY$v$, $v$Lake Cumberland, Somerset$v$, array[$v$Lake Cumberland$v$,$v$Somerset$v$]::text[], $v$agent$v$, $v$Keller Williams Commonwealth - Somerset$v$, $v$His profile states, "My experience includes everything from Airbnb and VRBO properties to vacation homes and residential real estate," and he notes, "I also manage a couple of Airbnbs and VRBOs on Lake Cumberland, which allows me to understand the unique processes and terminology involved in short-term rentals (STRs)."
Email was found on the source page when checked (Dec 2026).
Caveat: Brokerage name conflict: his lakehouse.com/mountainhomes.com listings show "Prosperity Real Estate," while the MLS (flexmls) directory and realtor.com list his office as "Keller Williams Commonwealth - Somerset"; both may be concurrently accurate (affiliate office arrangement) but could not be fully reconciled.
Web: https://jeffsimsrealtor.com
Source: https://my.flexmls.com/JeffSims2$v$),
  ($v$Marcos Gil$v$, $v$Marcos Gil$v$, null, $v$(859) 310-1209$v$, $v$KY$v$, $v$Red River Gorge, Beattyville, Wolfe County$v$, array[$v$Red River Gorge$v$,$v$Beattyville$v$,$v$Wolfe County$v$]::text[], $v$agent$v$, $v$Keller Williams Commonwealth$v$, $v$His own site's "Cabins & Short-Term Rental Investment" page states, "The Red River Gorge draws visitors year-round — owning the cabin or short-term rental they book is a business," and describes sourcing "on-market and off-market cabin opportunities across the Gorge counties."
No public email found: use the phone or the brokerage contact form.
Caveat: KY License No. 296259 per his contact page. No email address published; call/text only.
Web: https://marcosgilrealty.com
Source: https://marcosgilrealty.com/cabins-str-investment/$v$),
  ($v$Michelle Rush$v$, $v$Michelle Rush$v$, null, $v$(513) 604-6868$v$, $v$KY$v$, $v$Red River Gorge, Slade, Stanton$v$, array[$v$Red River Gorge$v$,$v$Slade$v$,$v$Stanton$v$]::text[], $v$agent$v$, $v$RE/MAX Creative Realty (Red River Gorge Realty)$v$, $v$Her bio lists among her "RRG credentials": "10 years running one of the first property management companies in the Gorge" and "10 years living right in the heart of Red River Gorge"; her team's contact page offers "Rental income analysis for investment properties" and "Guidance on property management options."
No public email found: use the phone or the brokerage contact form.
Caveat: Her individual RE/MAX Creative Realty agent page (creativerealtyky.remax.com) corroborates the same phone number. No plain-text email published; contact via phone/mailto link only.
Web: https://redrivergorgerealty.com
Source: https://redrivergorgerealty.com/contact/$v$),
  ($v$Candice Menard$v$, $v$Candice Menard$v$, null, $v$(337) 305-8040$v$, $v$LA$v$, $v$Lake Charles, Southwest Louisiana$v$, array[$v$Lake Charles$v$,$v$Southwest Louisiana$v$]::text[], $v$agent$v$, $v$Sell It Like A Saint (real estate) / Rent It Like A Saint (property management)$v$, $v$Her company's About page describes her as a "long-term property manager, host, and Realtor," an Airbnb "Superhost" with over 1,466 hosted nights and a member of "The Short-Term Rental Society."
No public email found: use the phone or the brokerage contact form.
Caveat: Business operates under two linked brand names (Rent It Like A Saint / Sell It Like A Saint, aka Who Dat Sales and Rentals LLC per BBB); Louisiana Real Estate Commission broker license numbers are listed on the BBB profile. No personal email found on an approved source.
Web: https://rentitlikeasaint.com
Source: https://www.bbb.org/us/la/lake-charles/profile/real-estate/rent-it-like-a-saint-0925-90013249$v$),
  ($v$Jes Menes$v$, $v$Jes Menes$v$, null, $v$(504) 605-8800$v$, $v$LA$v$, $v$New Orleans, Metairie$v$, array[$v$New Orleans$v$,$v$Metairie$v$]::text[], $v$agent$v$, $v$Rêve, Realtors$v$, $v$Her realtor.com specialties explicitly list "Short Term Rentals and Investment Properties" alongside historic homes and resort/second-home properties in the NOLA metro.
No public email found: use the phone or the brokerage contact form.
Caveat: Same phone also published on homes.nola.com's agent page, which stylizes the brokerage as "REVE, REALTORS."
Source: https://www.realtor.com/realestateagents/58b47e848fb14500105753ef$v$),
  ($v$Bernadette Meyer$v$, $v$Bernadette Meyer$v$, $v$bernadette@maurypeople.com$v$, $v$508-680-4748$v$, $v$MA$v$, $v$Nantucket, Madaket, Monomoy, Siasconset, Surfside$v$, array[$v$Nantucket$v$,$v$Madaket$v$,$v$Monomoy$v$,$v$Siasconset$v$,$v$Surfside$v$]::text[], $v$agent$v$, $v$Maury People Sotheby's International Realty$v$, $v$Her site states she is "specializing in luxury residential real estate and vacation rentals on Nantucket, Massachusetts... Vacation rentals are an important part of Bernadette's business."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: License number not published on the page.
Web: https://bernadettemeyer.com/
Source: https://bernadettemeyer.com/$v$),
  ($v$Elaine Lomenzo$v$, $v$Elaine Lomenzo$v$, $v$Elaine.Lomenzo@raveis.com$v$, $v$508.737.8272$v$, $v$MA$v$, $v$Dennis, Brewster, Yarmouth, Harwich, Chatham, Orleans, Barnstable County$v$, array[$v$Dennis$v$,$v$Brewster$v$,$v$Yarmouth$v$,$v$Harwich$v$,$v$Chatham$v$,$v$Orleans$v$,$v$Barnstable County$v$]::text[], $v$agent$v$, $v$William Raveis Real Estate$v$, $v$Titled "Cape Cod Second Home & Retirement Property Specialist," her bio addresses "how do short-term rental rules vary by town?" and references clients' "short-term rental potential."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License number not numerically published; page states 'Licensed Real Estate Broker Associate - Massachusetts.'
Web: https://www.raveis.com/ElaineLomenzo
Source: https://www.raveis.com/Agent/ElaineLomenzo$v$),
  ($v$Jane Booth$v$, $v$Jane Booth$v$, $v$jane.booth@compass.com$v$, $v$508-349-9000$v$, $v$MA$v$, $v$Wellfleet, Truro, Provincetown, Outer Cape, Barnstable County$v$, array[$v$Wellfleet$v$,$v$Truro$v$,$v$Provincetown$v$,$v$Outer Cape$v$,$v$Barnstable County$v$]::text[], $v$agent$v$, $v$Compass (formerly Kinlin Grover Vacation Rentals)$v$, $v$Her Compass page title is "Jane Booth - Outer Cape Rental Manager," and a brokerage staff bio describes her as "the rental manager for the Outer Cape towns of Wellfleet, Truro and Provincetown."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Phone is the Wellfleet rentals office line; license number not numerically published on page.
Web: https://www.compass.com/agents/jane-booth/
Source: https://www.compass.com/agents/jane-booth/$v$),
  ($v$Jen O'Hanlon$v$, $v$Jen O'Hanlon$v$, $v$jen.ohanlon@compass.com$v$, $v$508-212-8278$v$, $v$MA$v$, $v$Martha's Vineyard, Edgartown, Oak Bluffs, Dukes County$v$, array[$v$Martha's Vineyard$v$,$v$Edgartown$v$,$v$Oak Bluffs$v$,$v$Dukes County$v$]::text[], $v$agent$v$, $v$Compass (The O'Hanlon Group)$v$, $v$Her bio states she "navigates the complexities of investment acquisitions, strategic property marketing, luxury vacation rentals, and beyond," and she holds the "Resort and Second-Home Property Specialist Certification."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Team site ohanlongroup.com; rental arm edgartownvacationproperties.com; License #9567729 (MA).
Web: https://www.compass.com/agents/jen-ohanlon/
Source: https://www.compass.com/agents/jen-ohanlon/$v$),
  ($v$Jennifer Jansen$v$, $v$Jennifer Jansen$v$, $v$jennifer.jansen@compass.com$v$, $v$774-238-8148$v$, $v$MA$v$, $v$Town of Barnstable, Osterville, Hyannis, Harwich Port, Mashpee, Barnstable County$v$, array[$v$Town of Barnstable$v$,$v$Osterville$v$,$v$Hyannis$v$,$v$Harwich Port$v$,$v$Mashpee$v$,$v$Barnstable County$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$Her page header reads "Vacation Rental Specialist | Realtor®," and her bio states "I specialize in vacation rentals throughout the Town of Barnstable... helping clients maximize their property's rental potential."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License #9573112 (MA).
Web: https://www.compass.com/agents/jennifer-jansen/
Source: https://www.compass.com/agents/jennifer-jansen/$v$),
  ($v$Molly Gillon$v$, $v$Molly Gillon$v$, $v$molly.gillon@compass.com$v$, null, $v$MA$v$, $v$Great Barrington, Lenox, Stockbridge, West Stockbridge, Berkshire County$v$, array[$v$Great Barrington$v$,$v$Lenox$v$,$v$Stockbridge$v$,$v$West Stockbridge$v$,$v$Berkshire County$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$Her bio states "I specialize in a range of real estate services, including representing sellers and buyers, assisting with relocations, and helping clients navigate vacation and short-term rental properties."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Specialty quote confirmed via a recent search-engine crawl of this live URL rather than directly extracted bio text (page's dynamic rendering limited direct fetch); phone not confirmed on a fetched page so left blank.
Web: https://www.compass.com/agents/molly-gillon/
Source: https://www.compass.com/agents/molly-gillon/$v$),
  ($v$Grace Masten$v$, $v$Grace Masten$v$, null, $v$(443) 614-3901 (mobile) / (410) 250-4433 (office)$v$, $v$MD$v$, $v$Ocean City, Berlin, Fenwick Island$v$, array[$v$Ocean City$v$,$v$Berlin$v$,$v$Fenwick Island$v$]::text[], $v$agent$v$, $v$Sea Grace at N Beach Realtors$v$, $v$Realtor.com specialties: 'Property Management • Single Family • Vacation Rentals • Resort second home • investors ... vacation management'; she holds the NAR 'Resort & Second Home Property Specialist (RSPS)' designation.
No public email found: use the phone or the brokerage contact form.
Caveat: Phone numbers cross-confirmed on the Coastal Association of REALTORS® member directory. No published email found on either page.
Web: http://www.northbeachrealtors.com
Source: https://www.realtor.com/realestateagents/56c4970f7e54f701002229af$v$),
  ($v$Jon Bell$v$, $v$Jon Bell$v$, $v$JBell@Railey.com$v$, $v$(301) 501-0735 (cell) / (301) 387-2000 (office)$v$, $v$MD$v$, $v$Deep Creek Lake, McHenry, Garrett County$v$, array[$v$Deep Creek Lake$v$,$v$McHenry$v$,$v$Garrett County$v$]::text[], $v$agent$v$, $v$Railey Realty (Bell | Fenton Luxury Real Estate Sales Team)$v$, $v$His own Railey Realty bio page lists 'Vacation rental homes' among his specialties and includes a section titled 'Vacation Rental and Property Management Experience,' noting he is President of Railey Vacations and helps owners 'considering professional rental management' or 'purchasing a property that you may eventually rent.'
Email was found on the source page when checked (Dec 2026).
Caveat: Verified via direct live fetch of his brokerage bio page; email and phone published directly on that page.
Web: https://www.railey.com/realestate/agent/jon-bell/
Source: https://www.railey.com/realestate/agent/jon-bell/$v$),
  ($v$Kellyann Green, MBA$v$, $v$Kellyann Green, MBA$v$, null, $v$(301) 501-4122 (mobile) / (301) 387-2000 (office)$v$, $v$MD$v$, $v$McHenry, Oakland, Deep Creek Lake, Garrett County$v$, array[$v$McHenry$v$,$v$Oakland$v$,$v$Deep Creek Lake$v$,$v$Garrett County$v$]::text[], $v$agent$v$, $v$Railey Realty Inc.$v$, $v$Realtor.com specialties list 'Deep Creek Lake area homes and lots • Investment properties • Vacation homes • Specializing in Deep Creek Lake area real estate'; bio states 'Twenty plus years of experience in Real Estate sales, vacation rentals, and property management.'
No public email found: use the phone or the brokerage contact form.
Caveat: Verified live via full page fetch, including contact block at 2 Vacation Way, McHenry, MD 21541. No email published on the profile.
Web: http://www.kellyanngreen.com/
Source: https://www.realtor.com/realestateagents/56cdc9620fa417010077a7ef$v$),
  ($v$Matthew Shawn$v$, $v$Matthew Shawn$v$, null, $v$(410) 430-9283 (mobile) / (410) 524-1203 (office)$v$, $v$MD$v$, $v$Ocean City, Ocean Pines, Berlin, Snow Hill$v$, array[$v$Ocean City$v$,$v$Ocean Pines$v$,$v$Berlin$v$,$v$Snow Hill$v$]::text[], $v$agent$v$, $v$Coldwell Banker Realty$v$, $v$Realtor.com lists his top specialty as 'Vacation Rental Investment'; his Coldwell Banker brokerage bio states his 'prior career in property management, specifically focusing on short-term resort rentals, gives him a competitive edge in understanding investment opportunities and maximizing property value.'
No public email found: use the phone or the brokerage contact form.
Caveat: License #17976 (NMLS); broker office license RA-0031140. No published email found.
Web: https://www.coldwellbanker.com/md/ocean-city/agents/matthew-shawn/aid-P00200000FeHBwyoWCefBAap0tQjzVEt6STRooox
Source: https://www.coldwellbanker.com/md/ocean-city/agents/matthew-shawn/aid-P00200000FeHBwyoWCefBAap0tQjzVEt6STRooox$v$),
  ($v$Michael Maykrantz$v$, $v$Michael Maykrantz$v$, null, $v$(443) 497-0107$v$, $v$MD$v$, $v$Ocean City, Berlin, Worcester County$v$, array[$v$Ocean City$v$,$v$Berlin$v$,$v$Worcester County$v$]::text[], $v$agent$v$, $v$Seaside Vacations and Sales, LLC (also branded Seaside Resort Group)$v$, $v$Realtor.com profile lists his specialties as 'Resort Properties • Vacation Homes • Investment Properties • Vacation Rentals.'
No public email found: use the phone or the brokerage contact form.
Caveat: Live-fetched to confirm specialty list, license #513925, and address (10900 Coastal Hwy, Ocean City, MD 21842). Brokerage name given as 'Seaside Vacations and Sales, LLC' on realtor.com but 'Seaside Resort Group' on his own site; LoopNet listing could not be independently verified (403).
Web: https://seasideresortgroup.com/
Source: https://www.realtor.com/realestateagents/57dd996dd43c64010087a354$v$),
  ($v$Shelia McCracken$v$, $v$Shelia McCracken$v$, null, $v$240-321-2920 (mobile) / 301-387-4700 (office)$v$, $v$MD$v$, $v$Deep Creek Lake, McHenry, Garrett County$v$, array[$v$Deep Creek Lake$v$,$v$McHenry$v$,$v$Garrett County$v$]::text[], $v$agent$v$, $v$Taylor-Made Real Estate (Taylor-Made Deep Creek Vacations & Sales)$v$, $v$Bio headline on her brokerage page reads 'Realtor | Vacation Rental Specialist | Community Advocate'; she describes directing property management/vacation rentals at Long & Foster and overseeing 'more than 550 vacation rentals' as General Manager at Taylor-Made Deep Creek Vacations before becoming an agent.
No public email found: use the phone or the brokerage contact form.
Caveat: Verified via direct live fetch of her bio page. Only a general brokerage email (Sales@TMSales.com) is published site-wide, not a personal email, so email left null.
Web: https://www.tmsales.com/
Source: https://www.tmsales.com/real-estate-agents/shelia-mccracken/$v$),
  ($v$Anthony DeIulio$v$, $v$Anthony DeIulio$v$, $v$anthonydeiulio@gmail.com$v$, $v$(207) 824-0024$v$, $v$ME$v$, $v$Bethel, Sunday River, Oxford County$v$, array[$v$Bethel$v$,$v$Sunday River$v$,$v$Oxford County$v$]::text[], $v$agent$v$, $v$Deiulio Realty Group Inc.$v$, $v$His brokerage site states "My background includes vacation rentals, property management, and appraisals... figuring out if a ski place makes sense as a rental," and his Zillow profile lists "Vacation / Short-term Rentals."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Web: https://deiuliorealtygroup.com/
Source: https://deiuliorealtygroup.com/about-us/$v$),
  ($v$Candice House$v$, $v$Candice House$v$, null, $v$(207) 608-9611$v$, $v$ME$v$, $v$Kennebunkport, Kennebunk, Ogunquit, York County$v$, array[$v$Kennebunkport$v$,$v$Kennebunk$v$,$v$Ogunquit$v$,$v$York County$v$]::text[], $v$agent$v$, $v$Pack Maynard & Associates Real Estate LLC$v$, $v$Realtor.com lists her specialties including "Rental Income Properties" and her bio states she worked "first with vacation rentals" before moving into buying/selling.
No public email found: use the phone or the brokerage contact form.
Caveat: License #921030 published on a separate brokerage profile page (pmrealestate.com) which has a more generic bio lacking the STR quote.
Web: http://www.pmrealestate.com/
Source: https://www.realtor.com/realestateagents/5680eb7a0fa417010072fa97$v$),
  ($v$Scott Crockett$v$, $v$Scott Crockett$v$, $v$scrockett@jaretcohn.com$v$, $v$(207) 542-1504$v$, $v$ME$v$, $v$Camden, Rockport, Knox County$v$, array[$v$Camden$v$,$v$Rockport$v$,$v$Knox County$v$]::text[], $v$agent$v$, $v$RE/MAX Jaret & Cohn$v$, $v$His Zillow profile Specialties field lists "Vacation / Short-term Rentals" among his specialties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Office phone (207) 236-9626 also published; his personal brokerage page could not be independently fetched to cross-verify, so Zillow is the sole verified source.
Web: https://scrockett.jaretcohn.com/
Source: https://www.zillow.com/profile/Scott%20Crockett2$v$),
  ($v$Shawn Russell$v$, $v$Shawn Russell$v$, $v$shawn@morton-furbish.com$v$, $v$(207) 778-1060$v$, $v$ME$v$, $v$Rangeley, Franklin County$v$, array[$v$Rangeley$v$,$v$Franklin County$v$]::text[], $v$agent$v$, $v$Morton & Furbish Real Estate$v$, $v$His Zillow profile Specialties field lists "Vacation / Short-term Rentals" among his specialties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: His brokerage bio page does not itself repeat the STR specialty language — only Zillow does; weaker sourcing than other ME entries.
Web: https://www.morton-furbish.com/realestate/agent/shawn-russell/
Source: https://www.zillow.com/profile/shawn9977$v$),
  ($v$Tyler Tibbetts$v$, $v$Tyler Tibbetts$v$, $v$tyler.tibbetts@evrealestate.com$v$, $v$(207) 331-6255$v$, $v$ME$v$, $v$Boothbay Harbor, Boothbay, Newcastle, Lincoln County$v$, array[$v$Boothbay Harbor$v$,$v$Boothbay$v$,$v$Newcastle$v$,$v$Lincoln County$v$]::text[], $v$agent$v$, $v$Engel & Völkers Casco Bay$v$, $v$His Zillow agent profile Specialties field explicitly lists "Vacation / Short-term Rentals" among his specialties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Office phone (207) 833-0500 also published; office at 1 Oak St, Boothbay Harbor, ME.
Web: https://cascobay.evrealestate.com/en
Source: https://www.zillow.com/profile/TylerTibbettsRealtor$v$),
  ($v$Veena Gaines$v$, $v$Veena Gaines$v$, null, $v$(207) 266-0832$v$, $v$ME$v$, $v$Bar Harbor, Mount Desert Island, Hancock County$v$, array[$v$Bar Harbor$v$,$v$Mount Desert Island$v$,$v$Hancock County$v$]::text[], $v$agent$v$, $v$Acadia Cornerstone Real Estate, LLC$v$, $v$Realtor.com lists her specialties as including "Vacation Rentals" and "Lodging," and her brokerage's own site offers "full service help with Bar Harbor Vacation Rentals."
No public email found: use the phone or the brokerage contact form.
Caveat: Office phone (207) 288-3773 also published on brokerage site; no license number published.
Web: https://acadiacornerstonerealestate.com/
Source: https://www.realtor.com/realestateagents/56bca3dc0fa41701007590b7$v$),
  ($v$Amy Couturier$v$, $v$Amy Couturier$v$, null, $v$(510) 676-9075$v$, $v$MI$v$, $v$Traverse City, Old Mission Peninsula, Leelanau County$v$, array[$v$Traverse City$v$,$v$Old Mission Peninsula$v$,$v$Leelanau County$v$]::text[], $v$agent$v$, $v$Re/Max Bayshore Properties$v$, $v$Realtor.com bio: 'I specialize in luxury and waterfront properties, custom home builds, vacant land, and investment properties... and have deep expertise in the short-term rental market' across Traverse City and Old Mission Peninsula.
No public email found: use the phone or the brokerage contact form.
Caveat: License #6501469175. Phone number sourced from a separate REMAX agent profile (bot-blocked on direct fetch, confirmed via crawled search snippet only).
Web: https://www.traverselifestyle.com
Source: https://www.realtor.com/realestateagents/69a92808a85c13bafc5c1cc9$v$),
  ($v$Jacqueline Kimball$v$, $v$Jacqueline Kimball$v$, $v$jackiekimballsells@gmail.com$v$, $v$(989) 278-9052$v$, $v$MI$v$, $v$Petoskey, Cheboygan, Mackinaw City, Emmet County$v$, array[$v$Petoskey$v$,$v$Cheboygan$v$,$v$Mackinaw City$v$,$v$Emmet County$v$]::text[], $v$agent$v$, $v$Real Broker LLC - Northern Michigan$v$, $v$Profile states: 'As a short-term rental owner, Jacqueline provides strategic guidance beyond the purchase, helping clients evaluate income potential, location advantages, and long-term value' for Northern Michigan second-home and STR buyers.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Verified via direct page load and a corroborating profile.
Source: https://www.realtor.com/realestateagents/5d2b0fb6f468a20013bf9384$v$),
  ($v$Laura Durham$v$, $v$Laura Durham$v$, null, $v$269-857-1477$v$, $v$MI$v$, $v$Saugatuck, Douglas, West Allegan County, South Haven area$v$, array[$v$Saugatuck$v$,$v$Douglas$v$,$v$West Allegan County$v$,$v$South Haven area$v$]::text[], $v$agent$v$, $v$Mill Pond Realty$v$, $v$Company bio: Laura 'prides herself and her company on offering award-winning real estate, vacation rental, and property management services since 1991' and holds the 'Resort and Second-Home Property Specialist (RSPS)' and 'Certified Investor Agent Specialist (CIAS)' designations.
No public email found: use the phone or the brokerage contact form.
Caveat: Phone is the main published office line on the brokerage's contact page; no direct personal email is published. Verified via direct page load.
Web: https://www.millpondrealty.com/
Source: https://www.millpondrealty.com/about/$v$),
  ($v$LuAnn Robertson$v$, $v$LuAnn Robertson$v$, $v$luann@homelakeshore.com$v$, $v$(616) 843-1724$v$, $v$MI$v$, $v$Grand Haven, Spring Lake, Holland, West Michigan Lakeshore$v$, array[$v$Grand Haven$v$,$v$Spring Lake$v$,$v$Holland$v$,$v$West Michigan Lakeshore$v$]::text[], $v$agent$v$, $v$Richardson Realty Group$v$, $v$Team bio: 'Investment & Rental Consulting: With deep expertise in local seasonal rental management, she assists clients in evaluating property ROI, managing tenant relations, and navigating the complexities of short-term leases and maintenance.'
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Verified via direct page load.
Web: https://richardsonrealtygroup.co/
Source: https://richardsonrealtygroup.co/team$v$),
  ($v$Melinda Strand-Savola$v$, $v$Melinda Strand-Savola$v$, null, $v$906-387-5904$v$, $v$MI$v$, $v$Munising, Pictured Rocks National Lakeshore area, Alger County, Upper Peninsula$v$, array[$v$Munising$v$,$v$Pictured Rocks National Lakeshore area$v$,$v$Alger County$v$,$v$Upper Peninsula$v$]::text[], $v$agent$v$, $v$Pictured Rocks Real Estate$v$, $v$LinkedIn profile describes her as Owner/Broker of 'Pictured Rocks Real Estate - Home Sales, Golf Simulator & Vacation Rentals,' 'Providing Property Management services to home owners including Vacation Rentals'; her company's own site includes an owner testimonial stating 'Melinda was the realtor that sold us our current rental... we were considering putting our house on the market as a VRBO.'
No public email found: use the phone or the brokerage contact form.
Caveat: Verified via direct page load of her own company's About/testimonials and contact page; individual homes.com/LinkedIn profiles were bot-blocked on re-verification so specialty characterization partly relies on crawled snippets plus directly-loaded testimonial evidence.
Web: https://www.picturedrocksvacationrentals.com/
Source: https://www.picturedrocksvacationrentals.com/about-us$v$),
  ($v$Rick Devereux$v$, $v$Rick Devereux$v$, $v$rickdevereux@bhhsmi.com$v$, $v$(231) 620-9387$v$, $v$MI$v$, $v$Traverse City, Antrim County, Benzie County, Grand Traverse County, Leelanau County$v$, array[$v$Traverse City$v$,$v$Antrim County$v$,$v$Benzie County$v$,$v$Grand Traverse County$v$,$v$Leelanau County$v$]::text[], $v$agent$v$, $v$Berkshire Hathaway HomeServices Michigan Real Estate - Traverse City$v$, $v$Realtor.com bio: 'Traverse City Realtor® specializing in waterfront, lifestyle properties, and STR investments across Northern Michigan.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Agent license #6501413135 shown on profile; verified via direct page load.
Web: http://rickdevereux.bhhsmichiganrealestate.com/
Source: https://www.realtor.com/realestateagents/64aece787bba0e869e117eda$v$),
  ($v$Brandon Hedlund$v$, $v$Brandon Hedlund$v$, $v$brandon@navnorthreal.com$v$, $v$+1 (218) 839-7568$v$, $v$MN$v$, $v$Nisswa, Brainerd, Pequot Lakes, Crosslake$v$, array[$v$Nisswa$v$,$v$Brainerd$v$,$v$Pequot Lakes$v$,$v$Crosslake$v$]::text[], $v$agent$v$, $v$Navigate North Group (Real Broker, LLC)$v$, $v$Team's LinkedIn page states: 'We specialize in lakefront homes, short-term rental investment properties, luxury retreats... we work with investors who need an advisor who understands the short-term rental landscape in this market specifically.'
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Team's own site (navigatethelakes.com) returned a bot-verification block on live re-fetch; contact details corroborated via recent search-engine cache of that team roster page. LinkedIn company page with the explicit STR quote was independently loaded live.
Web: https://navigatethelakes.com/myteam
Source: https://www.linkedin.com/company/navnorthgroup$v$),
  ($v$Brian Rud$v$, $v$Brian Rud$v$, null, $v$218-340-5412 (cell) / 218-728-4436 (office)$v$, $v$MN$v$, $v$Duluth, Park Point, Two Harbors$v$, array[$v$Duluth$v$,$v$Park Point$v$,$v$Two Harbors$v$]::text[], $v$agent$v$, $v$Messina & Associates Real Estate$v$, $v$Bio states 'Having built my own home twice, being a landlord for 15 years and owning a VRBO/AirBnB personally I have experience in many of the current demands of the market,' with specialty listings including 'Lake Properties' and 'Park Point.'
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage's own roster page (mzr.com) returned a bot-verification block on live re-fetch; phone numbers corroborated via recent search-engine cache of that mzr.com agent page. No published email found.
Web: https://www.mzr.com/agents/1131815/Brian+Rud
Source: https://www.realtor.com/realestateagents/56d61883b5cc660100bce412$v$),
  ($v$Colton Maher$v$, $v$Colton Maher$v$, null, $v$(612) 500-2007 (mobile) / (218) 961-1005 (office)$v$, $v$MN$v$, $v$Nisswa, Brainerd Lakes Area, Crosslake, Breezy Point$v$, array[$v$Nisswa$v$,$v$Brainerd Lakes Area$v$,$v$Crosslake$v$,$v$Breezy Point$v$]::text[], $v$agent$v$, $v$Woods to Water Real Estate$v$, $v$Founder/Broker of a brokerage whose site is tagged 'BUY/SELL REAL ESTATE • PROPERTY MANAGEMENT • VACATION RENTALS,' and whose bio notes the company serves the area 'with expansive options in real estate, land management, property management, and vacation homes'; he also owns/operates Woods to Water Vacation Homes.
No public email found: use the phone or the brokerage contact form.
Caveat: Phone numbers from live-loaded realtor.com profile. No published email found.
Web: https://www.woodstowatermn.com/
Source: https://www.woodstowatermn.com/about.php$v$),
  ($v$David Liedl$v$, $v$David Liedl$v$, $v$david@woodstowatermn.com$v$, $v$218-961-1005 (office) / 218-760-9176 (cell)$v$, $v$MN$v$, $v$Nisswa, Breezy Point, Crosslake, Brainerd$v$, array[$v$Nisswa$v$,$v$Breezy Point$v$,$v$Crosslake$v$,$v$Brainerd$v$]::text[], $v$agent$v$, $v$Woods to Water Real Estate$v$, $v$His agent bio states he was 'Formerly the Managing Director of Woods to Water Vacation Homes' and has 'spent the majority of his life in the Hospitality industry'; the Brainerd Lakes Chamber of Commerce directory lists his role at the firm as 'Realtor + Vacation Rental Consultant.'
Email was found on the source page when checked (Dec 2026).
Web: https://www.woodstowatermn.com/agent/david-liedl/
Source: https://www.woodstowatermn.com/agent/david-liedl/$v$),
  ($v$Linda Garrity$v$, $v$Linda Garrity$v$, $v$songbirdrealtymn@gmail.com$v$, $v$218-370-8313$v$, $v$MN$v$, $v$Grand Marais, North Shore, Cook County$v$, array[$v$Grand Marais$v$,$v$North Shore$v$,$v$Cook County$v$]::text[], $v$agent$v$, $v$Songbird Realty MN$v$, $v$Broker/owner whose site states the firm has '30 years of expertise in the real estate industry, including real estate sales and vacation rental property management' and that 'we manage a selection of exceptional short-term vacation rentals,' assisting clients in 'buying, selling, and managing vacation rentals.'
Email was found on the source page when checked (Dec 2026).
Web: https://www.songbirdrealtymn.com/
Source: https://www.songbirdrealtymn.com/contact$v$),
  ($v$Neal Jacobi$v$, $v$Neal Jacobi$v$, null, $v$(715) 892-6325$v$, $v$MN$v$, $v$Duluth, North Shore$v$, array[$v$Duluth$v$,$v$North Shore$v$]::text[], $v$agent$v$, $v$Heirloom Realty, LLC$v$, $v$Realtor.com specialties list 'Short Term Rental' and 'Vacation Rental'; bio: 'an investor-turned-agent specializing in income-producing properties, vacation rentals, and high-end luxury homes.'
No public email found: use the phone or the brokerage contact form.
Caveat: No published email found on verified pages.
Source: https://www.realtor.com/realestateagents/62a2827365e6fd438971469e$v$),
  ($v$Abbie and Jon Follis$v$, $v$Abbie and Jon Follis$v$, $v$abbiefollishomes@gmail.com$v$, $v$(806) 777-5064$v$, $v$MO$v$, $v$Branson, Table Rock Lake, Ozarks$v$, array[$v$Branson$v$,$v$Table Rock Lake$v$,$v$Ozarks$v$]::text[], $v$agent$v$, $v$The Short Term Shop (eXp Realty, LLC)$v$, $v$Listed on The Short Term Shop's Branson agent page as 'Branson Realtors | Short-Term Rental & Investment Property Expert,' with the bio noting 'experience in the short-term rental space for a number of years, managing and developing their own investment properties.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Live web_fetch of theshorttermshop.com returned a Cloudflare challenge page, so the specialty quote is taken from cached search-engine text, independently corroborated by a Nextdoor business page and a realtor.com profile for Jon Follis (matching mobile). A separate directory (findglocal.com) lists a different number, 417-631-3208, for Abbie Follis individually — noting this conflict.
Web: https://theshorttermshop.com/agents/abbie-and-jon-follis/
Source: https://nextdoor.com/pages/jon-and-abbie-follis-real-estate-agents-worley-and-associates-duffy-homes-branson-mo/$v$),
  ($v$Judy Frost$v$, $v$Judy Frost$v$, $v$417judy@gmail.com$v$, $v$(417) 527-5353$v$, $v$MO$v$, $v$Branson, Table Rock Lake, Tri-Lakes area$v$, array[$v$Branson$v$,$v$Table Rock Lake$v$,$v$Tri-Lakes area$v$]::text[], $v$agent$v$, $v$PB Realty Ozarks$v$, $v$Her agent bio states she is 'one of the Branson area's leading specialists in Airbnb and vacation rental properties for sale' and that she has 'a specialization in the dynamic nightly rental market.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Live web_fetch of pbrealtyozarks.com failed with a transport/DNS error on every attempt, and her realtor.com profile returned HTTP 429. Contact details and specialty wording cross-verified identically between the pbrealtyozarks.com agent page and her realtor.com profile, which independently lists the same mobile number.
Web: https://www.pbrealtyozarks.com/
Source: https://www.pbrealtyozarks.com/agents/judy-frost/$v$),
  ($v$Kayla Shore$v$, $v$Kayla Shore$v$, $v$hillk858@gmail.com$v$, null, $v$MO$v$, $v$Lake of the Ozarks, Camden County$v$, array[$v$Lake of the Ozarks$v$,$v$Camden County$v$]::text[], $v$agent$v$, $v$Shore to Shore LOZ Team, eXp Realty$v$, $v$Her own partner bio has a dedicated 'Short-Term Rentals' section stating she gives 'support for owners and investors thinking through rental appeal, guest experience, operations, and how a property may fit a short-term rental strategy,' and confirms she works with 'short-term rental owners and property owners.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Fully verified via live web_fetch of both goldenhour-realestate.com and 360-mortgage.com partner-bio pages (identical text); email obtained directly from a mailto link. A phone number (816-500-5656) appears in cached text of the same page but was not visible in the rendered fetch, so left null rather than guessed.
Web: https://goldenhour-realestate.com/partners/kayla-shore/
Source: https://www.360-mortgage.com/partners/kayla-shore/$v$),
  ($v$Lynda Brown$v$, $v$Lynda Brown$v$, $v$lyndasellsthelake@gmail.com$v$, $v$(573) 434-0928$v$, $v$MO$v$, $v$Lake Ozark, Osage Beach, Camdenton, Sunrise Beach, Camden/Miller County$v$, array[$v$Lake Ozark$v$,$v$Osage Beach$v$,$v$Camdenton$v$,$v$Sunrise Beach$v$,$v$Camden/Miller County$v$]::text[], $v$agent$v$, $v$Lake Ozark Realty & Rentals$v$, $v$Her own company bio states she 'opened her new LLC, Lake Ozarks Realty & Rentals, specializing in Real Estate and Nightly Rentals in the beautiful Lake of the Ozarks' and that she previously ran an LLC called 'Vacation Rentals in Lake of the Ozarks.'
Email was found on the source page when checked (Dec 2026).
Caveat: Bio/specialty text verified via direct live web_fetch of vrloz.com/contact/. Phone/email not visible in markdown-rendered fetch but appear identically across multiple independent search-engine crawls and match the mobile number on her realtor.com profile, which also lists an office line of (573) 693-1400.
Web: https://vrloz.com/
Source: https://vrloz.com/contact/$v$),
  ($v$Tracey Lightfoot$v$, $v$Tracey Lightfoot$v$, $v$bransonhomefinder@gmail.com$v$, $v$(417) 213-5516$v$, $v$MO$v$, $v$Branson, Table Rock Lake, Taney County$v$, array[$v$Branson$v$,$v$Table Rock Lake$v$,$v$Taney County$v$]::text[], $v$agent$v$, $v$Ozark Mountain Realty Group, LLC$v$, $v$Realtor.com lists 'Vacation Rentals' as a specialty, and her brokerage's own site states the team's 'expertise spans high-performing Short-Term Rental (STR) properties' and that they 'specialize in what drives Branson's real estate market—Nightly Rental (STR) investments.'
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Could not complete a live web_fetch of bransonhomefinder.com, her realtor.com profile (429), or the Table Rock Lake chamber listing (403) despite repeated attempts. Phone/email/specialty language cross-verified identically across three independent crawled sources, including realtor.com (cell (417) 251-1946) and the Table Rock Lake Chamber business directory.
Web: https://bransonhomefinder.com/
Source: https://bransonhomefinder.com/$v$),
  ($v$Whitney Hatheway (Whitcher)$v$, $v$Whitney Hatheway (Whitcher)$v$, null, $v$(951) 433-9739$v$, $v$MO$v$, $v$Camdenton, Osage Beach, Lake of the Ozarks$v$, array[$v$Camdenton$v$,$v$Osage Beach$v$,$v$Lake of the Ozarks$v$]::text[], $v$agent$v$, $v$Shores Vacation Rentals & Realty$v$, $v$Realtor.com profile for 'Broker/Owner of Shores Vacation Rentals & Realty' lists 'Investment properties' and 'Vacation homes' as specialties; her own site states she has 'years of experience managing hundreds of luxury vacation rentals' and helps clients 'earn more from their properties.'
No public email found: use the phone or the brokerage contact form.
Caveat: Her own site verified live via web_fetch. Realtor.com contact page blocked (429) on direct fetch; phone taken from cached content. A separate directory (homes.com) lists a different mobile number (951) 720-1580 — noting this conflict. Her own site also now says she offers services in the Kansas City area, suggesting her primary market may have shifted away from Lake of the Ozarks.
Web: https://www.shoresrealestategroup.com/
Source: https://www.realtor.com/realestateagents/63e4e154100eee86a53aabee$v$),
  ($v$Sarah Sheriff$v$, $v$Sarah Sheriff$v$, $v$vacation@br-gulfcoast.com$v$, $v$228-224-3976$v$, $v$MS$v$, $v$Gulfport, Mississippi Gulf Coast$v$, array[$v$Gulfport$v$,$v$Mississippi Gulf Coast$v$]::text[], $v$agent$v$, $v$Busch Realty Group$v$, $v$Listed on her brokerage's team page with the title "Vacation Rental Specialist," based in the Gulfport office.
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Team/contact page is hosted on the Busch Realty Group's property-management-branded domain (br-gulfcoast.com / pmdofbrg-leases.com).
Source: https://www.pmdofbrg-leases.com/meet-the-team/$v$),
  ($v$Tanya V. Darrow$v$, $v$Tanya V. Darrow$v$, $v$tanya@soldinsouthms.com$v$, $v$(228) 229-2275$v$, $v$MS$v$, $v$Ocean Springs, Biloxi, Gulfport, Harrison County, Hancock County$v$, array[$v$Ocean Springs$v$,$v$Biloxi$v$,$v$Gulfport$v$,$v$Harrison County$v$,$v$Hancock County$v$]::text[], $v$agent$v$, $v$eAgent Nexus$v$, $v$Her realtor.com profile states "Specializing in vacation rental sales and management" with full setup, cleaning, and maintenance handled for owners renting out property across the Mississippi Gulf Coast.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Same contact details (plus office line (228) 400-2555) also published on her Zillow profile (zillow.com/profile/Soldinsouthms).
Source: https://www.realtor.com/realestateagents/56d526d7de071e0100624b0d$v$),
  ($v$Cassandra (Cassie) Farr$v$, $v$Cassandra (Cassie) Farr$v$, null, $v$(406) 794-9375$v$, $v$MT$v$, $v$Big Sky, Bozeman, Gallatin County$v$, array[$v$Big Sky$v$,$v$Bozeman$v$,$v$Gallatin County$v$]::text[], $v$agent$v$, $v$The Agency (Big Sky office)$v$, $v$Realtor.com bio: specialties explicitly list "Short Term Rentals • Long Term Rentals"; bio notes her "background in data & analytics consulting... and property management right here in Big Sky."
No public email found: use the phone or the brokerage contact form.
Caveat: Big Sky office address (245 Town Center Ave Unit 1E, Big Sky, MT) listed on farrcobigsky.com; email on that site is obfuscated/not retrievable as plain text.
Web: https://farrcobigsky.com/
Source: https://www.realtor.com/realestateagents/67e5e7e754b06fa375151ae7$v$),
  ($v$John Hayes$v$, $v$John Hayes$v$, $v$john@purewestmt.com$v$, $v$850-375-4113$v$, $v$MT$v$, $v$Whitefish, Flathead Valley$v$, array[$v$Whitefish$v$,$v$Flathead Valley$v$]::text[], $v$agent$v$, $v$PureWest Christie's International Real Estate$v$, $v$Own site: "Montana Short Term Rental & Airbnb Specialist... My primary specialty is guiding clients through buying and selling short-term rentals in Whitefish and the Flathead Valley."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Web: https://johnhayes.purewestrealestate.com/
Source: https://johnhayes.purewestrealestate.com/$v$),
  ($v$Khrysta Turk$v$, $v$Khrysta Turk$v$, $v$kturk@your406dream.com$v$, $v$(406) 871-3032$v$, $v$MT$v$, $v$Kalispell, Whitefish, Columbia Falls, Bigfork, Flathead Valley$v$, array[$v$Kalispell$v$,$v$Whitefish$v$,$v$Columbia Falls$v$,$v$Bigfork$v$,$v$Flathead Valley$v$]::text[], $v$agent$v$, $v$Your 406 Dream Team, LLC$v$, $v$Own site: "Can you help me buy an investment property or short-term rental? Yes. I help investors find and analyze rentals, vacation homes, and second homes. Through my partnership with True North Management, you can also get professional long- and short-term rental management."
Email was found on the source page when checked (Dec 2026).
Web: https://your406dream.com/khrysta-turk/
Source: https://your406dream.com/khrysta-turk/$v$),
  ($v$Tory Baughan$v$, $v$Tory Baughan$v$, null, $v$(406) 210-2425$v$, $v$MT$v$, $v$Bigfork, Whitefish, Kalispell, Flathead Valley$v$, array[$v$Bigfork$v$,$v$Whitefish$v$,$v$Kalispell$v$,$v$Flathead Valley$v$]::text[], $v$agent$v$, $v$(brokerage not specified on profile)$v$, $v$Realtor.com bio: specialties explicitly include "Investment Property" and "Nightly-Weekly Rentals."
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage name not shown in retrieved snippet; office address listed as 439 Electric Ave, Bigfork, MT.
Source: https://www.realtor.com/realestateagents/5ac26e8a57adb4001108a5ab$v$),
  ($v$Andrew Plyler$v$, $v$Andrew Plyler$v$, $v$aplyler@brri.net$v$, $v$770-639-1233 / 828-295-7777$v$, $v$NC$v$, $v$Boone, Banner Elk, Blowing Rock, Watauga County$v$, array[$v$Boone$v$,$v$Banner Elk$v$,$v$Blowing Rock$v$,$v$Watauga County$v$]::text[], $v$agent$v$, $v$Blue Ridge Realty & Investments LLC$v$, $v$His own site states, "Short-Term Rental / Airbnb — The High Country is one of the Southeast's premier STR markets... I help investors evaluate real rental potential," and references helping buyers find "an Airbnb investment in Banner Elk."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Specialty quote drawn from his personal site plyler.realtor; contact details from his brokerage (Blue Ridge Realty) agent page.
Web: https://plyler.realtor
Source: https://www.blueridgerealty.net/agent/andrew-plyler/$v$),
  ($v$Erik Tillman$v$, $v$Erik Tillman$v$, $v$erik@redtreeproperty.com$v$, $v$(828) 676-9196$v$, $v$NC$v$, $v$Asheville, Western North Carolina$v$, array[$v$Asheville$v$,$v$Western North Carolina$v$]::text[], $v$agent$v$, $v$Redtree Property Advisors$v$, $v$Bio states he "specializes in residential sales, investment properties, and short-term rental optimization" and advises "investors on high-performing Airbnb and STR opportunities"; realtor.com lists his specialties including "Vrbo" and "Vacation/ Short Term Property Managment."
Email was found on the source page when checked (Dec 2026).
Caveat: One third-party review (Agent Pronto) describes a negative landlord experience with Erik as a rental property owner; included here because his brokerage specialty (STR) is independently and explicitly published.
Web: https://www.redtreeproperty.com
Source: https://www.redtreeproperty.com/about-us$v$),
  ($v$Trisha Midgett$v$, $v$Trisha Midgett$v$, null, $v$(252) 996-0124 office / (252) 588-5722 mobile$v$, $v$NC$v$, $v$Outer Banks, Rodanthe, Hatteras Island$v$, array[$v$Outer Banks$v$,$v$Rodanthe$v$,$v$Hatteras Island$v$]::text[], $v$agent$v$, $v$Midgett Realty$v$, $v$Her agent page states, "We specialize in second homes, vacation homes, short-term rental properties, investment real estate, and seller strategy—helping clients understand pricing, rental income potential, and long-term property value."
No public email found: use the phone or the brokerage contact form.
Caveat: No email address was published on her brokerage page or indexed realtor.com profile; phone only.
Web: https://www.midgettrealtysales.com
Source: https://www.midgettrealtysales.com/agents/65010-Trisha-Midgett/$v$),
  ($v$Tyler Coon$v$, $v$Tyler Coon$v$, $v$tyler@savvy.realty$v$, $v$(828) 620-2541$v$, $v$NC$v$, $v$Asheville, Western North Carolina$v$, array[$v$Asheville$v$,$v$Western North Carolina$v$]::text[], $v$agent$v$, $v$Savvy Realty ("Savvy STR Agents")$v$, $v$His team bio states, "Tyler has been focused exclusively on short term rental investment real estate since 2019... Savvy STR Agents is a dynamic real estate team... devoted to aiding investors in acquiring lucrative STR properties."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Savvy Realty (License ID 313885 per site) is a multi-state STR-focused brokerage headquartered in Asheville, NC, with expansion agents covering FL, SC, KY, TN and other markets; listed here under NC for his home base.
Web: https://www.savvy.realty
Source: https://www.savvy.realty/meet-the-team$v$),
  ($v$Abby Runck$v$, $v$Abby Runck$v$, $v$abby.runck@gmail.com$v$, $v$(701) 793-4214$v$, $v$ND$v$, $v$Fargo, West Fargo, Moorhead area$v$, array[$v$Fargo$v$,$v$West Fargo$v$,$v$Moorhead area$v$]::text[], $v$agent$v$, $v$Beyond Realty$v$, $v$Her own site bio states she spent years in Arizona 'helping first time home buyers, investors looking to get into the short-term rental market, snowbirds, and more,' and her Zillow profile explicitly lists 'Vacation / Short-term Rentals' as a specialty.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Not in a classic ND vacation-lake market (Fargo metro investment-property focus) — included since ND has very limited classic vacation rental markets. Her own site is behind a bot-check wall that blocked direct live verification; the quote/contact were independently confirmed via her live Zillow profile and corroborated by recent (Dec 2026) search-engine crawls of her own site showing an identical quote and phone number.
Web: http://realtywithabby.com
Source: https://www.zillow.com/profile/abby%20runck$v$),
  ($v$Brandon Steckler$v$, $v$Brandon Steckler$v$, $v$brandonstecklerrealty@gmail.com$v$, $v$(701) 425-7190$v$, $v$ND$v$, $v$Bismarck, Mandan, Morton & Burleigh Counties$v$, array[$v$Bismarck$v$,$v$Mandan$v$,$v$Morton & Burleigh Counties$v$]::text[], $v$agent$v$, $v$Realty One Group Encore$v$, $v$His Zillow profile ("Local Realtor® in Bismarck/Mandan, North Dakota") explicitly lists specialties including 'Vacation / Short-term Rentals' alongside Investment Properties and Rentals.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Not in a classic ND vacation-lake market (Bismarck/Mandan investment-property focus) — included given ND's very limited classic vacation-rental markets. His own site is Cloudflare-protected and blocked direct live verification; phone/email/specialty confirmed live on his Zillow profile instead (a different published email, brandon@rogencore.com, appears on cached search snippets of his own site — minor conflict, Zillow's directly-verified address used here).
Source: https://www.zillow.com/profile/Brandon%20R%20Steckler$v$),
  ($v$Dan Mardis$v$, $v$Dan Mardis$v$, $v$daniel.mardis@verani.com$v$, $v$603-253-7766$v$, $v$NH$v$, $v$Moultonborough, Meredith, Lake Winnipesaukee, Squam Lake$v$, array[$v$Moultonborough$v$,$v$Meredith$v$,$v$Lake Winnipesaukee$v$,$v$Squam Lake$v$]::text[], $v$agent$v$, $v$Berkshire Hathaway HomeServices Verani Realty (Lakes Region Realty Group)$v$, $v$His bio states "As a co-owner of At The Lake Vacation Rentals in Moultonborough, the Lakes Region's leading waterfront vacation rental management firm, I also bring firsthand knowledge of the vacation rental and investment markets."
Email was found on the source page when checked (Dec 2026).
Caveat: Direct line also published: 617-510-4783.
Web: https://www.verani.com/realtors/dan-mardis
Source: https://www.verani.com/realtors/dan-mardis$v$),
  ($v$David Grant$v$, $v$David Grant$v$, $v$info@northconwayrealty.com$v$, $v$603-494-8485$v$, $v$NH$v$, $v$North Conway, Conway, Bartlett, Jackson, Carroll County$v$, array[$v$North Conway$v$,$v$Conway$v$,$v$Bartlett$v$,$v$Jackson$v$,$v$Carroll County$v$]::text[], $v$agent$v$, $v$North Conway Realty$v$, $v$His brokerage bio states "Over 17 years of vacation rental experience" and that he is "STRSI certified - The Short-Term Rental Safety Inspector" and holds the RSPS designation for specialists in "resort, recreational, and/or vacation destinations."
Email was found on the source page when checked (Dec 2026).
Caveat: Broker/Owner; previously founded Blue Moose Vacations (vacation rental company) later sold to Vacasa.
Web: https://northconwayrealty.com/
Source: https://northconwayrealty.com/realestate/agent/david-grant/$v$),
  ($v$Elizabeth "Lizzy" Hare$v$, $v$Elizabeth "Lizzy" Hare$v$, $v$LizzyH@BadgerPeabodySmith.com$v$, $v$(603) 631-4910$v$, $v$NH$v$, $v$Franconia, North Country, White Mountains$v$, array[$v$Franconia$v$,$v$North Country$v$,$v$White Mountains$v$]::text[], $v$agent$v$, $v$Badger Peabody & Smith Realty$v$, $v$Her bio states "I'm especially drawn to vacation homes and short-term rental investments."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Primary brokerage bio page was blocked by a bot-check on direct fetch; specialty quote verified via a mirrored Facebook business-page copy, with contact info corroborated by a search-engine crawl snapshot of the live bio page.
Web: https://lhare.badgerpeabodysmith.com/
Source: https://www.findglocal.com/US/Franconia/1327274943810381/Elizabeth-Hare%2C-Real-Estate---Badger-Peabody-%26-Smith-Realty$v$),
  ($v$Sean Bakhtiari$v$, $v$Sean Bakhtiari$v$, $v$sean.bakhtiari@compass.com$v$, $v$603.560.5357$v$, $v$NH$v$, $v$White Mountains, NH Seacoast, NH Lakes & Mountains region$v$, array[$v$White Mountains$v$,$v$NH Seacoast$v$,$v$NH Lakes & Mountains region$v$]::text[], $v$agent$v$, $v$The Bakhtiari Group (Compass)$v$, $v$His team site states he "is a real estate agent, listing agent specialist, investor and vacation rental expert," founder of "Seacoast Vacation Rentals, a premier short-term rental manager," and references "a vacation rental investment in the White Mountains."
Email was found on the source page when checked (Dec 2026).
Caveat: Based in Newburyport, MA, but explicitly dual-licensed MA/NH and names NH Seacoast/Lakes & Mountains as service areas.
Web: https://thebakhtiarigroup.com/
Source: https://thebakhtiarigroup.com/about$v$),
  ($v$Tom DeMatteo$v$, $v$Tom DeMatteo$v$, $v$TomDeMatteo.ONR@gmail.com$v$, $v$401-648-5308$v$, $v$NH$v$, $v$Campton, Plymouth, Waterville Valley, White Mountains & Lakes Region$v$, array[$v$Campton$v$,$v$Plymouth$v$,$v$Waterville Valley$v$,$v$White Mountains & Lakes Region$v$]::text[], $v$agent$v$, $v$Owl's Nest Real Estate$v$, $v$His own site states he is "specializing in luxury homes, vacation properties, short-term rental investments, land development, and resort communities" and that "as an active short-term rental owner and manager, Tom understands the financial side of vacation home ownership."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Web: https://owlsnestrealestate.com/
Source: https://owlsnestrealestate.com/team/tom-dematteo$v$),
  ($v$Anne Barry$v$, $v$Anne Barry$v$, $v$AnneBarry@CoastlineRealty.com$v$, $v$(609) 602-3402 (cell); (609) 884-5005 x102 (office)$v$, $v$NJ$v$, $v$Cape May, Cape May County$v$, array[$v$Cape May$v$,$v$Cape May County$v$]::text[], $v$agent$v$, $v$Coastline Realty, LLC$v$, $v$Brokerage bio states her 'experience includes residential sales, vacation rentals, property management, investment properties, and property maintenance.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: coastlinerealty.com blocked direct automated fetch (Cloudflare bot protection); specialty text and contact details were confirmed via a search-engine cached crawl of that exact URL, and independently corroborated via a live fetch of her realtor.com profile (https://www.realtor.com/realestateagents/56ba5e1d0fa4170100752973).
Web: https://www.coastlinerealty.com
Source: https://www.coastlinerealty.com/our-agents/Anne-Barry$v$),
  ($v$James Ward$v$, $v$James Ward$v$, null, $v$(732) 995-2441 (mobile); (732) 892-0123 (office)$v$, $v$NJ$v$, $v$Point Pleasant Beach/Point Pleasant Boro, Ocean County$v$, array[$v$Point Pleasant Beach/Point Pleasant Boro$v$,$v$Ocean County$v$]::text[], $v$agent$v$, $v$Keller Williams Realty Ocean Living (Shore Points Vacations & Sales Team)$v$, $v$Leads the 'Shore Points Vacations & Sales Team'; bio states the team offers 'experienced service in all areas of New Jersey Shore Real Estate: Buying, Selling, Renting including Vacation Rentals, Luxury Homes, Waterfront, New Construction, Condo, Investment...' across Point Pleasant, Belmar, Seaside Heights/Park, and other shore towns.
No public email found: use the phone or the brokerage contact form.
Caveat: Realtor.com profile directly fetched and confirmed live, listing brokerage as 'Keller Williams Realty Ocean Living,' Point Pleasant Boro, NJ. No published personal email found; personal site returned a Cloudflare security page.
Web: http://www.shorepointsnj.com/
Source: https://www.realtor.com/realtors/56ba1193bb954c01006b3de8$v$),
  ($v$Kathleen Chiolo$v$, $v$Kathleen Chiolo$v$, $v$kathleen.chiolo@longandfoster.com$v$, $v$(609) 780-5078 (cell); (609) 729-8840 (office)$v$, $v$NJ$v$, $v$North Wildwood, Wildwood/Wildwood Crest, Cape May County$v$, array[$v$North Wildwood$v$,$v$Wildwood/Wildwood Crest$v$,$v$Cape May County$v$]::text[], $v$agent$v$, $v$Long & Foster Real Estate (North Wildwood, NJ office)$v$, $v$Bio states she has 'deep expertise in the vacation and investment property market' and highlights knowledge of 'rental income potential' for Jersey Shore buyers and sellers; also listed as specializing in 'Investment Property' and 'Vacation Properties.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: longandfoster.com blocked direct automated fetch (Cloudflare); quote and contact details confirmed via a search-engine cached crawl of that exact URL, independently corroborated via her realtor.com profile (license #0564196, https://www.realtor.com/realestateagents/56ba765f7e54f70100217893).
Web: http://www.kathleenchiolo.com/
Source: https://www.longandfoster.com/bio/kathleenchiolo$v$),
  ($v$Linda Walsh$v$, $v$Linda Walsh$v$, null, $v$(609) 335-0809 (mobile)$v$, $v$NJ$v$, $v$Ocean City, Cape May County$v$, array[$v$Ocean City$v$,$v$Cape May County$v$]::text[], $v$agent$v$, $v$Keller Williams Realty Jersey Shore (Ocean City, NJ)$v$, $v$Realtor.com profile lists her specialties as 'Residential • Vacation and Investment Properties • Sellers • Buyers' and her bio states she 'specialize[s] in helping clients buy and sell residential, vacation, and investment properties along the ... Jersey Shore.'
No public email found: use the phone or the brokerage contact form.
Caveat: Realtor.com profile directly fetched and confirmed live (license #0571011). No published individual email found; her personal kw.com site returned a bot-verification page.
Web: http://lindawalsh.kw.com
Source: https://www.realtor.com/realestateagents/628656d1d67a2dfccf307b0d$v$),
  ($v$Robert (Bob) Farnsworth$v$, $v$Robert (Bob) Farnsworth$v$, null, $v$(609) 703-2714 (mobile)$v$, $v$NJ$v$, $v$Ocean City, Cape May County$v$, array[$v$Ocean City$v$,$v$Cape May County$v$]::text[], $v$agent$v$, $v$Long & Foster Real Estate (Ocean City, NJ office)$v$, $v$Bio states 'In addition to sales, Bob is also a Long & Foster Vacation Rental Specialist which, in addition to helping vacationing families rent the perfect shore property, provides a database of potential buyers and sellers for Ocean City properties.' Also holds the 'REBAC Resort and Second Home Property Specialist' designation.
No public email found: use the phone or the brokerage contact form.
Caveat: longandfoster.com blocked direct automated fetch (Cloudflare); quote confirmed via cached crawl of exact URL, independently corroborated via realtor.com profile (https://www.realtor.com/realestateagents/5673ab0d7e54f701001e032b). A shared vacation-rental-division email (OCNJ@lfvacations.com) also appears on his bio but is not his personal email, so not used.
Web: https://www.longandfoster.com
Source: https://www.longandfoster.com/bio/robertfarnsworth$v$),
  ($v$Robin Sinor$v$, $v$Robin Sinor$v$, null, $v$(609) 494-0700 (office)$v$, $v$NJ$v$, $v$Long Beach Island (Ship Bottom), Ocean County$v$, array[$v$Long Beach Island (Ship Bottom)$v$,$v$Ocean County$v$]::text[], $v$agent$v$, $v$Mary Allen Realty$v$, $v$Listed on her own agent page and the brokerage staff directory with the title 'BROKER * Vacation Rental Consultant' (page meta description: 'Robin Sinor BROKER * Vacation Rental Consultant').
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage listed in page schema as 'Mary Allen Realty Inc.' Direct rendered view was blocked by a registration overlay/Cloudflare; verified via raw HTML fetch of page title/meta tags and the staff directory page (https://maryallen.com/long-beach-island-nj-real-estate-agents/), both confirming the 'Vacation Rental Consultant' title. No individual email published; only the shared office line appears next to her name.
Web: https://maryallen.com
Source: https://maryallen.com/agent/robin-sinor/$v$),
  ($v$Jeffery West$v$, $v$Jeffery West$v$, null, $v$(575) 936-3131$v$, $v$NM$v$, $v$Ruidoso, Ruidoso Downs, Alto, Lincoln County$v$, array[$v$Ruidoso$v$,$v$Ruidoso Downs$v$,$v$Alto$v$,$v$Lincoln County$v$]::text[], $v$agent$v$, $v$West Assured Rentals$v$, $v$His realtor.com specialties explicitly list 'Vacation Rentals' (Staging•Vacation Rentals•Buyer's agent•Seller's agent), and his Zillow profile describes him as 'founder of West Assured Rentals and a licensed real estate broker with over a decade of experience in property management and real estate' in the Ruidoso area.
No public email found: use the phone or the brokerage contact form.
Caveat: Phone conflicts across sources: realtor.com lists (575) 936-3131 mobile / (575) 415-4039 office; Zillow lists (575) 222-8989. Using realtor.com mobile number. No published email found.
Source: https://www.realtor.com/realestateagents/56b040017e54f7010020620b$v$),
  ($v$Kristi (Kristina) Tjernlund$v$, $v$Kristi (Kristina) Tjernlund$v$, $v$ktjernlund@gmail.com$v$, $v$575-741-1101$v$, $v$NM$v$, $v$Red River, Angel Fire, Taos County$v$, array[$v$Red River$v$,$v$Angel Fire$v$,$v$Taos County$v$]::text[], $v$agent$v$, $v$Swan Realty (Swan Realty, LLC)$v$, $v$Her brokerage bio states: 'Kristi is not only an experienced and qualified broker, she also heads up the vacation rental division of Swan Realty... this unique skill set affords her the knowledge to not only help you find the perfect vacation home but to also assess the investment potential if you as a buyer wish to become involved in the vacation rental business.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License NMREC #REC-2023-0351. Email and alternate phone (575-613-4243) sourced from her Zillow profile. Direct fetch of swanrealtyinc.com was blocked by bot-protection; content confirmed via search-engine snippet of that exact URL.
Web: https://www.swanrealtyinc.com
Source: https://www.swanrealtyinc.com/kristi-tjernlund/$v$),
  ($v$Leland Titus$v$, $v$Leland Titus$v$, $v$Nmrealtorleland@gmail.com$v$, $v$(505) 388-0310$v$, $v$NM$v$, $v$Santa Fe, Santa Fe County$v$, array[$v$Santa Fe$v$,$v$Santa Fe County$v$]::text[], $v$agent$v$, $v$Santa Fe Realty Unlimited$v$, $v$His own site states: 'Leland Titus combines deep Santa Fe market knowledge with hands-on experience in vacation rental operations, helping investors identify properties with strong revenue potential while avoiding common regulatory and financial pitfalls' and offers 'expert guidance on STR regulations, revenue projections, and Airbnb property acquisitions in Northern New Mexico.'
Email was found on the source page when checked (Dec 2026).
Caveat: Brokerage name shown inconsistently across the site: 'Santa Fe Realty LLC' on some pages, 'Santa Fe Realty Unlimited' on contact/team pages — using the more frequently used name. Team page lists license #19177 (SFRU) and #20499 (Albuquerque Realty).
Web: https://lelandtitus.com
Source: https://lelandtitus.com/contact-us$v$),
  ($v$Noel Olsen$v$, $v$Noel Olsen$v$, $v$noel.olsen@cbmp.com$v$, $v$512-790-1062$v$, $v$NM$v$, $v$Taos, Angel Fire, Taos County$v$, array[$v$Taos$v$,$v$Angel Fire$v$,$v$Taos County$v$]::text[], $v$agent$v$, $v$The Walking Rain Group, Coldwell Banker Mountain Properties | Taos$v$, $v$Her brokerage bio states: 'With experience in long- and short-term rentals, new construction, and remodeling across Texas, New Mexico, and Mexico, I bring a well-rounded perspective to real estate.'
Email was found on the source page when checked (Dec 2026).
Caveat: License #REC-2025-0171 per team page. Office number also listed as 575-758-8673 on her individual contact page; team-shared line is 813-732-5819.
Web: https://www.cbmp.com/agents/Noel-Olsen
Source: https://www.cbmp.com/Real-Estate-Agent/noel-olsen/83731$v$),
  ($v$Sergio Castillo$v$, $v$Sergio Castillo$v$, null, $v$(505) 557-3514$v$, $v$NM$v$, $v$Santa Fe, Rio Rancho, Albuquerque, White Rock$v$, array[$v$Santa Fe$v$,$v$Rio Rancho$v$,$v$Albuquerque$v$,$v$White Rock$v$]::text[], $v$agent$v$, $v$Weichert Realtors - Zia Group (per LinkedIn) / Allen Sigmon Real Estate Group (per homes.com)$v$, $v$His professional profile states: 'Commercial Real Estate Broker and Short-Term Rental Operator with a focus on helping clients build wealth through strategic real estate investments... In addition to brokerage, I run Zia Hosts, a short-term rental management company that offers cohosting, Airbnb setup, and revenue optimization for property owners. I personally operate and manage a portfolio of STRs.'
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage affiliation conflicts: LinkedIn says Weichert Realtors - Zia Group (White Rock, NM); homes.com says Allen Sigmon Real Estate Group (Albuquerque). License NM #52567. Primarily Albuquerque/White Rock based; Santa Fe is a secondary market. No published email found.
Source: https://www.homes.com/real-estate-agents/sergio-castillo/7vyw4ez/$v$),
  ($v$Tara Chisum$v$, $v$Tara Chisum$v$, $v$tara@chisumgroup.com$v$, $v$575-377-2321$v$, $v$NM$v$, $v$Taos, Angel Fire, Red River, Taos County$v$, array[$v$Taos$v$,$v$Angel Fire$v$,$v$Red River$v$,$v$Taos County$v$]::text[], $v$agent$v$, $v$Chisum Realty Group / Berkshire Hathaway HomeServices$v$, $v$Her team's realtor.com profile ('Chisum Group | Berkshire Hathaway HomeServices') explicitly lists 'Vacation Rental' among its specialties, and Tara Chisum individually holds the 'Resort & Second Home Property Specialist' designation per realtor.com.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: The explicit 'Vacation Rental' tag appears on the team-level realtor.com page; her individual page lists Residential•Investment•Second Home•1031•Ranch•Commercial plus the RSPS designation. Individual page also lists mobile (505) 603-6305.
Web: https://welcome.chisumgroup.com
Source: https://www.realtor.com/realestateagents/56d56989de071e0100628895$v$),
  ($v$Valerie J. Ortiz$v$, $v$Valerie J. Ortiz$v$, null, $v$(575) 315-5336$v$, $v$NM$v$, $v$Ruidoso, Lincoln County$v$, array[$v$Ruidoso$v$,$v$Lincoln County$v$]::text[], $v$agent$v$, $v$RE/MAX Sierra Blanca Realty$v$, $v$Her realtor.com bio states: 'Within the past 5 years I've had the pleasure of assisting numerous families obtain secondary vacation home ownership & investment property opportunities such as (VRBO & Airbnb's).' Also lists the 'RSPS - Resort & Second-Home Property Specialist' designation.
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage per her agent profile shown as 'RE/MAX Sierra Blanca Realty' but disclaimer on same page references 'RE/MAX First Place Realtors, Inc' — likely same franchise office under two names. No published email found, only a contact-form link.
Source: https://www.realtor.com/realestateagents/5c0c153d9a6d470019d13ce0$v$),
  ($v$Andrew Wulf$v$, $v$Andrew Wulf$v$, $v$awulf@dicksonrealty.com$v$, $v$775-232-2663$v$, $v$NV$v$, $v$Reno, Sparks, Carson City$v$, array[$v$Reno$v$,$v$Sparks$v$,$v$Carson City$v$]::text[], $v$agent$v$, $v$Dickson Realty$v$, $v$His Dickson Realty bio page states: 'Alongside managing his own investment properties and short-term rentals, Andrew has built a proven track record in real estate sales,' and that he is 'a dedicated full-time Realtor® and Property Manager.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Licenses S.0178694 / PM.0166979 per Dickson Realty contact page. Direct bio page returned 403 on live fetch; content confirmed via cached search snippet and corroborated by his own Wulf Property Management contact page listing same phone/email.
Web: https://www.wulfpropertymanagement.com
Source: https://www.dicksonrealty.com/bio/AndrewWulf$v$),
  ($v$Brad Buxton$v$, $v$Brad Buxton$v$, $v$brad.buxton@compass.com$v$, $v$805-305-1591$v$, $v$NV$v$, $v$Reno, Incline Village, Lake Tahoe$v$, array[$v$Reno$v$,$v$Incline Village$v$,$v$Lake Tahoe$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$His Compass agent bio states he has 'expertise in short-term rentals (STRs), multifamily properties, and high-performing residential real estate' and that his 'investment expertise includes 1031 exchanges, DSCR financing, short-term rental (STR) regulations, and portfolio growth strategies.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Realtor.com profile confirms same mobile number and lists office at 100 W Liberty St #670, Reno, NV 89501, with service area including Incline Village, Stateline, Zephyr Cove and Reno.
Web: https://www.compass.com/agents/brad-buxton/
Source: https://www.compass.com/agents/brad-buxton/$v$),
  ($v$Hayden Haffey$v$, $v$Hayden Haffey$v$, $v$hayden@haydenhaffey.com$v$, $v$775-558-9540$v$, $v$NV$v$, $v$Incline Village, Crystal Bay, North Lake Tahoe$v$, array[$v$Incline Village$v$,$v$Crystal Bay$v$,$v$North Lake Tahoe$v$]::text[], $v$agent$v$, $v$Sierra Sotheby's International Realty$v$, $v$His Zillow professional profile explicitly tags his practice areas as: 'Buyer's Agent Listing Agent Vacation / Short-term Rentals Investment Properties Luxury Homes.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: CONFLICT: a Coldwell Banker Select Real Estate agent page lists him there with email hayden.haffey@cbselectre.com; his own site (updated Nov 2026) now shows Sierra Sotheby's International Realty with NV license S.0190150 — used the more current own-site info.
Web: https://haydenhaffey.com
Source: https://www.zillow.com/profile/haydenhaffey$v$),
  ($v$Jason Griggs$v$, $v$Jason Griggs$v$, $v$Jgriggs1010@gmail.com$v$, $v$702-600-8027$v$, $v$NV$v$, $v$Henderson, Las Vegas, Clark County$v$, array[$v$Henderson$v$,$v$Las Vegas$v$,$v$Clark County$v$]::text[], $v$agent$v$, $v$The Griggs Team at Simply Vegas$v$, $v$His own site states: 'Jason Griggs has also become the biggest Short Term Rental investor in the Las Vegas / Henderson Nevada area and currently runs 11+ successful Airbnb and vacation homes.' Also described as a 'Licensed Realtor and Property Manager' and founder of 'Win With Airbnb.'
Email was found on the source page when checked (Dec 2026).
Caveat: CAVEAT: Las Vegas/Clark County has restrictive STR rules (City of Las Vegas requires owner-occupancy; unincorporated Clark County has had no new STR permit applications accepted since Aug 2023, intake planned to resume Jan 2027 under Ordinance 5427). Mobile 516-427-2576 also published on same page.
Web: https://sellorbuynvhomes.com
Source: https://sellorbuynvhomes.com/about-me/$v$),
  ($v$Matthew Schorr$v$, $v$Matthew Schorr$v$, $v$matt.schorr@compass.com$v$, $v$775-901-1465$v$, $v$NV$v$, $v$Incline Village, Zephyr Cove, Stateline, Glenbrook$v$, array[$v$Incline Village$v$,$v$Zephyr Cove$v$,$v$Stateline$v$,$v$Glenbrook$v$]::text[], $v$agent$v$, $v$Team Blair Tahoe at Compass$v$, $v$Per his Compass bio (quoted via homes.com): 'Matt isn't just an agent—he's a homeowner and active investor in the market he serves. He actively invests in the Tahoe-area and currently operates a successful vacation rental, giving him firsthand insight into ownership, cash-flow analysis, and the ever-changing short-term rental regulations around the lake.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: NV license S.0187857. Specialty language is framed around personal STR ownership/experience rather than a formal marketed designation — flagged as borderline but explicitly discusses STR expertise. Also licensed/active on CA-side Lake Tahoe (DRE 01993109).
Web: https://www.compass.com/agents/matthew-schorr/
Source: https://www.compass.com/agents/offices/165-river-road-suite-2-tahoe-city-ca-96145/a0e4100000TtqtCAAR/$v$),
  ($v$Murat Gocmen$v$, $v$Murat Gocmen$v$, $v$murat@realestatetahoe.com$v$, $v$(530) 317-0373$v$, $v$NV$v$, $v$Incline Village, Lake Tahoe (NV side)$v$, array[$v$Incline Village$v$,$v$Lake Tahoe (NV side)$v$]::text[], $v$agent$v$, $v$Real Estate Tahoe$v$, $v$His realtor.com profile states: 'Before becoming a Realtor, Murat built MG Vacation Rentals into one of Lake Tahoe's most successful short-term rental companies. This experience gives him a unique ability to evaluate investment properties, analyze revenue potential...' Brokerage's own site adds it matches 'every home to its short-term rental permit status, TRPA land coverage and real insurance cost.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Office address 917 Tahoe Blvd #100, Unit A, Incline Village, NV 89451. Real Estate Tahoe is a boutique brokerage co-run with broker Kristina Mattson, licensed in both CA and NV.
Web: https://realestatetahoe.com
Source: https://www.realtor.com/realestateagents/65f182f5b937d5b360db32f9$v$),
  ($v$Natalie White$v$, $v$Natalie White$v$, $v$natwhite85@gmail.com$v$, $v$(702) 461-8757$v$, $v$NV$v$, $v$Las Vegas, Henderson$v$, array[$v$Las Vegas$v$,$v$Henderson$v$]::text[], $v$agent$v$, $v$Realty ONE Group$v$, $v$Her own site states: 'alongside being a full-time Realtor, I'm also an Airbnb Superhost, renovation enthusiast, and real estate investor,' and her brokerage profile describes her as a 'full-time realtor, Airbnb manager, renovation expert, and real estate investor' with 'vast experience...navigating the Airbnb market.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License #S.0193749.LLC per brokerage profile. CAVEAT: operates in Las Vegas/Henderson where STR is heavily regulated; her STR activity is personal investment experience she brings to clients rather than a resale-of-STR-licenses service.
Web: https://www.nataliewhiterealtor.com
Source: https://lasvegas.myrealtyonegroup.com/real-estate-agent/24409/natalie-white$v$),
  ($v$Jack Newberry$v$, $v$Jack Newberry$v$, $v$jack@whitbeckassociates.com$v$, $v$(518) 380-1423$v$, $v$NY$v$, $v$Lake Placid, Saranac Lake, Adirondacks (Essex/Franklin County)$v$, array[$v$Lake Placid$v$,$v$Saranac Lake$v$,$v$Adirondacks (Essex/Franklin County)$v$]::text[], $v$agent$v$, $v$Coldwell Banker Whitbeck$v$, $v$Page states Jack 'is able to continue to share his passion for the region through also managing Coldwell Banker Whitbeck's Vacation Rental division,' with 'intricate knowledge of the investment arena' across the High Peaks/Adirondack region.
Email was found on the source page when checked (Dec 2026).
Caveat: License #10401378136 published on page. He manages the brokerage's dedicated 'Vacation Rental division' rather than being titled an individual STR specialist.
Web: https://www.coldwellbanker.com/ny/saranac-lake/agents/jack-newberry/aid-P00200000GIZDMNX8f8OWsOldBnWS3uzx9LiAtaH
Source: https://www.coldwellbanker.com/ny/saranac-lake/agents/jack-newberry/aid-P00200000GIZDMNX8f8OWsOldBnWS3uzx9LiAtaH$v$),
  ($v$Karen Stanbrook$v$, $v$Karen Stanbrook$v$, $v$karen.stanbrook@villagegreenrealty.com$v$, $v$(917) 566-9021$v$, $v$NY$v$, $v$Hunter, Windham, Greene County (Catskills)$v$, array[$v$Hunter$v$,$v$Windham$v$,$v$Greene County (Catskills)$v$]::text[], $v$agent$v$, $v$Coldwell Banker Village Green Realty$v$, $v$Page states she was 'the very first real estate agent to bring Airbnb to Hunter, New York' and has 'personally guided clients through over 50 successful short-term rental conversions, turning standard residential homes into high-performing investment powerhouses.'
Email was found on the source page when checked (Dec 2026).
Caveat: License #40ST0816147 (NY Real Estate Salesperson) is published on this page.
Web: https://www.coldwellbanker.com/ny/woodstock/agents/karen-stanbrook/aid-P00200000GDjLc3D1iYto1nRouvwhn6vuu3TkT57
Source: https://www.coldwellbanker.com/ny/woodstock/agents/karen-stanbrook/aid-P00200000GDjLc3D1iYto1nRouvwhn6vuu3TkT57$v$),
  ($v$Keri Kenny$v$, $v$Keri Kenny$v$, $v$keri.kenny@cbrealty.com$v$, $v$(203) 524-8120$v$, $v$NY$v$, $v$Westchester County, Putnam County, Dutchess County (Hudson Valley)$v$, array[$v$Westchester County$v$,$v$Putnam County$v$,$v$Dutchess County (Hudson Valley)$v$]::text[], $v$agent$v$, $v$Coldwell Banker Realty$v$, $v$Page states: 'I am a current AirBnb Super Host with over 37 Five-Star reviews who excels in short-term and long-term rentals,' and that she provides clients 'Property Management within their own personal portfolios' as a Certified Rental Agent.
Email was found on the source page when checked (Dec 2026).
Caveat: NY license #10401337125 (also holds CT license #0819121) published on page. Serves Hudson Valley counties (Putnam/Dutchess) as well as Westchester and Fairfield CT.
Web: https://www.coldwellbanker.com/ny/somers/agents/keri-kenny/aid-P00200000GD8wOpOwErxF2WyNZxgSK5zAlTHwAe6
Source: https://www.coldwellbanker.com/ny/somers/agents/keri-kenny/aid-P00200000GD8wOpOwErxF2WyNZxgSK5zAlTHwAe6$v$),
  ($v$Kevin Chadrjian$v$, $v$Kevin Chadrjian$v$, $v$kchadrjian@cbamhomes.com$v$, $v$(917) 344-9456$v$, $v$NY$v$, $v$Huntington, Northport, Woodbury, Suffolk/Nassau County (Long Island)$v$, array[$v$Huntington$v$,$v$Northport$v$,$v$Woodbury$v$,$v$Suffolk/Nassau County (Long Island)$v$]::text[], $v$agent$v$, $v$Coldwell Banker American Homes$v$, $v$Page lists his expertise area as 'Investment & Rentals: Specializing in vacation and short-term rentals, helping clients maximize the potential of their real estate portfolios.'
Email was found on the source page when checked (Dec 2026).
Caveat: License #10301214869 published on page; office email huntington@cbamhomes.com also listed. Covers Huntington/Northport/Woodbury area of Long Island's North Shore.
Web: https://www.coldwellbanker.com/ny/huntington/agents/kevin-chadrjian/aid-P00200000000039ZKBpXJU43mG7PYEbJ22IkzndR
Source: https://www.coldwellbanker.com/ny/huntington/agents/kevin-chadrjian/aid-P00200000000039ZKBpXJU43mG7PYEbJ22IkzndR$v$),
  ($v$Matthew Horton$v$, $v$Matthew Horton$v$, $v$matt.horton@villagegreenrealty.com$v$, $v$(773) 682-6256$v$, $v$NY$v$, $v$Catskill, Coxsackie, Greene County / Hudson Valley$v$, array[$v$Catskill$v$,$v$Coxsackie$v$,$v$Greene County / Hudson Valley$v$]::text[], $v$agent$v$, $v$Coldwell Banker Village Green Realty$v$, $v$Bio states his personal real estate journey included 'running a successful Airbnb in the Hudson Valley' giving him 'firsthand knowledge of property investment, renovation, and management' which he applies for clients as part of The Angela Lanuto Team.
Email was found on the source page when checked (Dec 2026).
Caveat: License #10401392640 published on page. Specialty described as personal Airbnb hosting experience he brings to his investment-property clients, rather than a formal 'STR specialist' title.
Web: https://www.coldwellbanker.com/ny/catskill/agents/matthew-horton/aid-P00200000Gmb4mqsvbAQpEw0eVbVdqa8yIAUSWoD
Source: https://www.coldwellbanker.com/ny/catskill/agents/matthew-horton/aid-P00200000Gmb4mqsvbAQpEw0eVbVdqa8yIAUSWoD$v$),
  ($v$Erin Greene$v$, $v$Erin Greene$v$, null, $v$(614) 288-5274 (mobile)$v$, $v$OH$v$, $v$Logan, Hocking Hills, Nelsonville, Hocking County$v$, array[$v$Logan$v$,$v$Hocking Hills$v$,$v$Nelsonville$v$,$v$Hocking County$v$]::text[], $v$agent$v$, $v$Otto A. Shaw & Co., Inc. (Shaw Real Estate)$v$, $v$Realtor.com profile lists 'Short Term Rentals' as an explicit specialty, and her bio states she 'especially enjoys helping clients buy and sell homes, cabins, land, and short-term rental investment properties' in the Hocking Hills area.
No public email found: use the phone or the brokerage contact form.
Caveat: Agent license #2015002363 shown on profile; verified via direct page load.
Web: https://www.shaw-realestate.com/
Source: https://www.realtor.com/realestateagents/61fa9a0bd4edddf61c7b7df7$v$),
  ($v$Jake Ryan$v$, $v$Jake Ryan$v$, $v$jake@bookhocking.com$v$, $v$740.746.5430$v$, $v$OH$v$, $v$Logan, Hocking Hills, New Plymouth$v$, array[$v$Logan$v$,$v$Hocking Hills$v$,$v$New Plymouth$v$]::text[], $v$agent$v$, $v$Rock House Realty$v$, $v$Zillow profile: 'Through Book Hocking, Jake oversees the management of hundreds of short-term rental properties across the Hocking Hills region, generating millions in annual revenue,' combining STR investment and sales expertise.
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Specialty quote verified on zillow.com/profile/jake2927; contact details verified on brokerage roster page rockhouserealty.com/agents/.
Web: http://jakeryanrealty.com/
Source: https://rockhouserealty.com/agents/$v$),
  ($v$Jason Smith$v$, $v$Jason Smith$v$, $v$jasononki@gmail.com$v$, $v$419-503-0604$v$, $v$OH$v$, $v$Kelleys Island, Huron, Port Clinton, Lake Erie Western Basin$v$, array[$v$Kelleys Island$v$,$v$Huron$v$,$v$Port Clinton$v$,$v$Lake Erie Western Basin$v$]::text[], $v$agent$v$, $v$Simply Better Realty, LLC$v$, $v$Multiple directory profiles identify him as a 'Kelleys Island Real Estate and Vacation Rental Specialist' with 20+ years 'servicing Kelleys Island and the Region Known as Vacationland'; his own site invites buyers 'Looking for that Special Property to Buy or Rent in Lake Erie's Western Basin.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Phone corroborated by a Kelleys Island Chamber of Commerce directory listing and a separate RE/MAX agent bio page (both bot-blocked on direct fetch; confirmed via two independent matching crawled search snippets).
Web: https://ohio.simplybetterrealty.com/jason-smith/
Source: https://ohio.simplybetterrealty.com/jason-smith/$v$),
  ($v$Jennifer Kitchen$v$, $v$Jennifer Kitchen$v$, $v$jenn@jennshouses.com$v$, $v$740.243.9536$v$, $v$OH$v$, $v$Hocking Hills, Logan, Hocking County$v$, array[$v$Hocking Hills$v$,$v$Logan$v$,$v$Hocking County$v$]::text[], $v$agent$v$, $v$Rise Realty (per homes.com agent profile); not stated on her own site$v$, $v$Her site states she 'specializes in Hocking Hills cabins, vacation homes, short-term rental properties, and investment real estate' with '14+ years of local expertise' helping investors in 'one of Ohio's top short term rental markets.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Brokerage not named on her own site; a homes.com agent profile (search-engine cached snippet, could not be directly loaded due to bot-blocking) lists brokerage as 'Rise Realty' in Lancaster, OH with a different phone (740-205-8310) — likely an office line vs. her direct/personal line.
Web: https://www.investhockinghills.com/
Source: https://www.investhockinghills.com/$v$),
  ($v$Megan Koblitz (The Koblitz Group)$v$, null, $v$Megan.L.Koblitz@gmail.com$v$, $v$614.843.0014$v$, $v$OH$v$, $v$Hocking Hills, Buckeye Lake, Central Ohio$v$, array[$v$Hocking Hills$v$,$v$Buckeye Lake$v$,$v$Central Ohio$v$]::text[], $v$team_lead$v$, $v$Haven Home Realty$v$, $v$Team bio: 'Our expertise in short-term rental properties provides unique insights into this niche market... our hands-on experience as successful short-term rental owners in Hocking Hills sets us apart.' Current live bio adds: 'Investment properties are my specialty, especially in Hocking Hills and Buckeye Lake.'
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: That original per-agent URL now redirects to a team page (https://haven-hr.com/koblitz-group); the email/phone were captured from the indexed/crawled version of the page. The current live team page does not render contact details as static text (JS-driven buttons).
Web: https://haven-hr.com/koblitz-group
Source: https://haven-hr.com/team-realtor/megan-koblitz/$v$),
  ($v$Rudy Cooks$v$, $v$Rudy Cooks$v$, null, $v$(419) 341-6376 (direct); office (877) 734-5751$v$, $v$OH$v$, $v$Put-in-Bay, Catawba Island, Middle Bass Island, Port Clinton, Ottawa County$v$, array[$v$Put-in-Bay$v$,$v$Catawba Island$v$,$v$Middle Bass Island$v$,$v$Port Clinton$v$,$v$Ottawa County$v$]::text[], $v$agent$v$, $v$Howard Hanna Real Estate Services$v$, $v$Agent bio notes that 'waterfront property, seasonal homes, condominiums, docks, flood zones, septic systems, short-term rental considerations, and vacation-home financing can all play a role in a Lake Erie purchase,' and that he specializes in Put-In-Bay, Middle Bass Island, Catawba Island, Port Clinton vacation home or investment property.
No public email found: use the phone or the brokerage contact form.
Caveat: Howard Hanna's site returned 403 on direct and proxied fetch attempts, so this page could not be loaded live; contact details and specialty quotes are taken from search-engine crawled snippets of the live page (crawled Sep–Oct 2026).
Web: https://www.howardhanna.com/Agent/Detail/Rudy-Cooks/62189
Source: https://www.howardhanna.com/Agent/Content/62189/Port-Clinton-Real-Estate$v$),
  ($v$Cathy Craig$v$, $v$Cathy Craig$v$, null, $v$(918) 404-7467$v$, $v$OK$v$, $v$Broken Bow, McCurtain County, Tulsa, Tulsa County$v$, array[$v$Broken Bow$v$,$v$McCurtain County$v$,$v$Tulsa$v$,$v$Tulsa County$v$]::text[], $v$agent$v$, $v$Chinowth & Cohen Realtors$v$, $v$Realtor.com lists specialties as 'Short term Rentals • New construction • Cabins • Buyer's agent' with bio: 'Short term rental Broken Bow local experienced agent with hundreds of successful clients!' Also profiled on theshorttermshop.com as a 'Broken Bow Short-Term Rental & Investment Property Expert.'
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage conflict: realtor.com lists 'Chinowth & Cohen Realtors' while theshorttermshop.com profiles her as part of 'The Short Term Shop' (eXp-affiliated team). No published email found on either page.
Web: https://www.realtor.com/realestateagents/5f2c6cca2fb8b4001106bf2a
Source: https://www.realtor.com/realestateagents/5f2c6cca2fb8b4001106bf2a$v$),
  ($v$Chelsea Meek$v$, $v$Chelsea Meek$v$, $v$chelseameek@kw.com$v$, $v$(918) 640-5018$v$, $v$OK$v$, $v$Tulsa, Tulsa County$v$, array[$v$Tulsa$v$,$v$Tulsa County$v$]::text[], $v$agent$v$, $v$Keller Williams Realty Advantage$v$, $v$Her homes.com profile states: 'Chelsea has extensive experience with investment properties and short-term rental opportunities, giving her unique insight into the Tulsa real estate market from both a homeowner and investor perspective,' with specialty tag 'Short-Term Rentals.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License #152877 per homes.com profile. Her KW site also lists office number (918) 712-2252.
Web: https://chelseameek.kw.com/
Source: https://chelseameek.kw.com/$v$),
  ($v$Heather Collins$v$, $v$Heather Collins$v$, $v$heather.collins@exprealty.com$v$, $v$918-801-3543$v$, $v$OK$v$, $v$Grand Lake, Grove, Delaware County$v$, array[$v$Grand Lake$v$,$v$Grove$v$,$v$Delaware County$v$]::text[], $v$agent$v$, $v$eXp Realty$v$, $v$Her Zillow profile states: 'For 10 years I've helped buyers and sellers across Northeast Oklahoma with lake homes, waterfront property, cabins, land and acreage, hunting ground, investment and short-term rental properties...' and lists 'Vacation / Short-term Rentals' as a specialty.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Contact details confirmed via her own site (grandlakeheather.com).
Web: https://www.grandlakeheather.com/
Source: https://www.zillow.com/profile/Grandlakeheather$v$),
  ($v$Jaz Sale (Jazton Sale)$v$, $v$Jaz Sale (Jazton Sale)$v$, null, $v$(405) 886-9441$v$, $v$OK$v$, $v$Oklahoma City, Broken Bow, Hochatown, Grand Lake$v$, array[$v$Oklahoma City$v$,$v$Broken Bow$v$,$v$Hochatown$v$,$v$Grand Lake$v$]::text[], $v$agent$v$, $v$Copper Creek Real Estate$v$, $v$His own site states: 'Whether you're buying your first home in OKC, selling, building a rental portfolio, or looking for someone to manage your STR, you landed in the right place,' describing himself as 'owner of Sale Signature Homes and Sale Away Stays serving buyers, sellers, investors, and property owners across Oklahoma City, Broken Bow/Hochatown, and Grand Lake.'
No public email found: use the phone or the brokerage contact form.
Caveat: Agent license Oklahoma #211954 per homes.com directory (different phone, (572) 231-4719, published there). No published email found on his own site or directory profiles.
Web: https://salesignaturehomes.com/
Source: https://salesignaturehomes.com/about-us$v$),
  ($v$Kelli Haus$v$, $v$Kelli Haus$v$, $v$kelliscabins@gmail.com$v$, $v$817-658-6454$v$, $v$OK$v$, $v$Broken Bow, McCurtain County$v$, array[$v$Broken Bow$v$,$v$McCurtain County$v$]::text[], $v$agent$v$, $v$eXp Realty$v$, $v$Her own site states she is 'exclusively helping STR investors across the country purchase their luxury cabin rental and second home vacation cabins' and has 'helped investors buy and sell over 400 short-term luxury income cabins.'
Email was found on the source page when checked (Dec 2026).
Web: https://www.hauscabins.com/
Source: https://www.hauscabins.com/contact$v$),
  ($v$Paula Beauchamp$v$, $v$Paula Beauchamp$v$, $v$PBeauchampsells@gmail.com$v$, $v$512-201-3875$v$, $v$OK$v$, $v$Broken Bow, Hochatown, McCurtain County$v$, array[$v$Broken Bow$v$,$v$Hochatown$v$,$v$McCurtain County$v$]::text[], $v$agent$v$, $v$Salt Real Estate$v$, $v$Per the Broken Bow Area Chamber of Commerce directory: 'As a local realtor, she specializes in the short-term rental (STR) market for the Broken Bow/Hochatown area,' and she 'currently owns two cabins on the rental market.'
Email was found on the source page when checked (Dec 2026).
Caveat: Phone/email also confirmed matching on her own site, brokenbowrealestate.com.
Web: https://www.brokenbowrealestate.com/
Source: https://brokenbowareachamber.com/business/salt-real-estate-paula-beauchamp/$v$),
  ($v$Scott Lindblom$v$, $v$Scott Lindblom$v$, $v$scottlindblom@ebby.com$v$, $v$(970) 485-4065$v$, $v$OK$v$, $v$Broken Bow, Hochatown, McCurtain County$v$, array[$v$Broken Bow$v$,$v$Hochatown$v$,$v$McCurtain County$v$]::text[], $v$agent$v$, $v$Ebby Halliday REALTORS$v$, $v$His Ebby Halliday bio states he is 'a Broker Associate with Ebby Halliday REALTORS® specializing in luxury cabins, new construction vacation homes, and short-term rental investment properties in Broken Bow and Hochatown, Oklahoma.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: The 'Ebby Halliday | Oklahoma Office' address listed is actually in Sherman, TX, and his phone has a Colorado (970) area code — appears to serve Broken Bow as an out-of-area specialist.
Web: https://www.ebby.com/bio/scottlindblom
Source: https://www.ebby.com/bio/scottlindblom$v$),
  ($v$Alisha Nightingale$v$, $v$Alisha Nightingale$v$, $v$Alisha.nightingale@windermere.com$v$, $v$Office (541) 386-3444$v$, $v$OR$v$, $v$Hood River, Columbia River Gorge$v$, array[$v$Hood River$v$,$v$Columbia River Gorge$v$]::text[], $v$agent$v$, $v$Windermere Real Estate Columbia River Gorge, Inc.$v$, $v$Her Windermere agent bio states she "firmly believes that to best serve her clients, she must walk the path herself—actively investing in short-term rentals, long-term rentals, and development projects to provide real-world insight and expertise."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Licensed in both OR & WA per this page; content is mirrored at https://thegorge.withwre.com/directory/agents/alisha-nightingale with identical contact info.
Web: https://www.windermere.com
Source: https://www.windermere.com/directory/agents/alisha-nightingale$v$),
  ($v$Andrea Palle$v$, $v$Andrea Palle$v$, null, $v$(541) 293-0762$v$, $v$OR$v$, $v$Bend, Sunriver, Redmond, Deschutes County$v$, array[$v$Bend$v$,$v$Sunriver$v$,$v$Redmond$v$,$v$Deschutes County$v$]::text[], $v$agent$v$, $v$Keller Williams Realty Central Oregon$v$, $v$Realtor.com specialty tags: "Vacation Rentals • Investment Properties"; her bio states she is "a top producing Real Estate Broker with over seven years of experience in the vacation rental industry."
No public email found: use the phone or the brokerage contact form.
Caveat: Realtor.com direct fetch returned 429; confirmed via its own indexed snippet (crawled 2026-11-16). Brokerage confirmed as Keller Williams Realty Central Oregon (team-branded 'Red Chair Real Estate') at the same office address as redchairrealestate.com. An email appearing only on a third-party listing syndicator was not used since that isn't an allowed source type.
Web: https://redchairrealestate.com
Source: https://www.realtor.com/realestateagents/5a55ae65c54a4600103a062b$v$),
  ($v$Anthony AJ Wong$v$, $v$Anthony AJ Wong$v$, null, $v$(541) 800-0455$v$, $v$OR$v$, $v$Oregon Coast (Lincoln City, Newport, Rockaway Beach), Lincoln County$v$, array[$v$Oregon Coast (Lincoln City, Newport, Rockaway Beach)$v$,$v$Lincoln County$v$]::text[], $v$agent$v$, $v$Fathom Realty Oregon LLC$v$, $v$Realtor.com specialty tags list "STR • Vacation Rentals • Investment Property • Oregon Coast STR's" and his bio calls him the "#1 Oregon Coast Short-Term Rental (STR) Buyer's Broker," with a client testimonial: "he's the person you want if you're buying on the Oregon coast, especially for a short-term rental. He knows the coast and STRs inside and out."
No public email found: use the phone or the brokerage contact form.
Caveat: Realtor.com direct fetch returned HTTP 429 repeatedly; phone and specialty text confirmed via realtor.com's own indexed search snippet (crawled 2026-10-04). Brokerage name and an alternate phone (541) 800-2170 corroborated at homes.com (same Clackamas, OR office). No published email found on any allowed source.
Source: https://www.realtor.com/realestateagents/631365bddbf633f0755e8e34$v$),
  ($v$Jessica McNeill-Schum$v$, $v$Jessica McNeill-Schum$v$, null, $v$Cell (541) 668-5988 / Office (541) 508-7532$v$, $v$OR$v$, $v$Bend, Deschutes County$v$, array[$v$Bend$v$,$v$Deschutes County$v$]::text[], $v$agent$v$, $v$Invest In Bend Real Estate$v$, $v$Her brokerage bio page states she is "A partner in the Bend Vacation Rental Collective" and "a leading resource for investment properties and short-term rental strategy."
No public email found: use the phone or the brokerage contact form.
Caveat: Oregon license #201217396 is published on this page. Only an 'E-mail Me' contact-form link is published (not a literal address), so email is left null. Brokerage name and cell number corroborated on her realtor.com profile (https://www.realtor.com/realestateagents/584b26b32023f80001936334).
Web: https://www.investinbend.com
Source: https://www.investinbend.com/agent.php?agentid=1816918$v$),
  ($v$Jeremiah Noll$v$, $v$Jeremiah Noll$v$, null, $v$(570) 971-2509$v$, $v$PA$v$, $v$Lake Harmony, Carbon County, Monroe County$v$, array[$v$Lake Harmony$v$,$v$Carbon County$v$,$v$Monroe County$v$]::text[], $v$agent$v$, $v$Investment Real Estate of the Poconos (iREPoconos)$v$, $v$Firm's own site states: 'Buy or sell a Poconos Airbnb or long-term rental with a broker who actually runs properties here, so your decisions are based on operations, not listing photos'; bio notes he runs 'Galvanized Management ... overseeing 175+ long-term and Airbnb rentals across the region.'
No public email found: use the phone or the brokerage contact form.
Caveat: Business address per site schema: 3856 PA-903 Suite 100, Lake Harmony, PA 18624. No published email address found on the site.
Web: https://www.irepoconos.com/
Source: https://www.irepoconos.com/about/jeremiah-noll-bio$v$),
  ($v$Kara Sincavage$v$, $v$Kara Sincavage$v$, $v$pocprop@gmail.com$v$, $v$(570) 606-4111$v$, $v$PA$v$, $v$Blakeslee, Lake Harmony, Pocono Pines, Monroe County, Carbon County$v$, array[$v$Blakeslee$v$,$v$Lake Harmony$v$,$v$Pocono Pines$v$,$v$Monroe County$v$,$v$Carbon County$v$]::text[], $v$agent$v$, $v$Pocono Properties Rentals & Sales$v$, $v$Brokerage site markets 'Poconos short-term rental properties for sale' and 'Premium short-term rental homes and investment properties across the Poconos — stay, invest, or both,' serving investors throughout the Pocono Mountains.
Email was found on the source page when checked (Dec 2026).
Caveat: Her personal/founder site (same brand) lists a different phone number, 570-807-4451, for the same email address.
Web: https://www.investinpoconos.com/
Source: https://www.investinpoconos.com/$v$),
  ($v$Mark Shay$v$, $v$Mark Shay$v$, $v$mark.shay@kw.com$v$, $v$(610) 357-4648$v$, $v$PA$v$, $v$Albrightsville, Pocono Lake, Jim Thorpe, Monroe County, Carbon County$v$, array[$v$Albrightsville$v$,$v$Pocono Lake$v$,$v$Jim Thorpe$v$,$v$Monroe County$v$,$v$Carbon County$v$]::text[], $v$agent$v$, $v$Keller Williams Real Estate - Pocono (Mark Shay Team / PoconoVacationHomeSales)$v$, $v$Team's own site states: 'Pocono Short Term Rental Investments are the focus of our team,' built from his own experience self-managing an Airbnb; describes himself as 'a subject matter expert on all things STR in the Poconos' and a co-founder of the Poconos Association of Vacation Rental Owners.
Email was found on the source page when checked (Dec 2026).
Caveat: License #RS354974 and brokerage name corroborated via a KW office profile that returned 403 on direct fetch (bot-blocked) but is consistent with the verified email and STR-specialty text on his own site.
Web: https://poconovacationhomesales.com/
Source: https://poconovacationhomesales.com/about/$v$),
  ($v$Mike Eichler$v$, $v$Mike Eichler$v$, $v$mikeeichler50@gmail.com$v$, $v$(215) 776-0588$v$, $v$PA$v$, $v$Tobyhanna, Albrightsville, Pocono Pines, Long Pond, Blakeslee, Monroe County, Carbon County$v$, array[$v$Tobyhanna$v$,$v$Albrightsville$v$,$v$Pocono Pines$v$,$v$Long Pond$v$,$v$Blakeslee$v$,$v$Monroe County$v$,$v$Carbon County$v$]::text[], $v$agent$v$, $v$Home Smart Realty Advisors$v$, $v$His own site describes him as a 'Pennsylvania-licensed Realtor and STR owner-operator in the Poconos' who helps 'investors buy short-term rentals in the Poconos that actually cash flow — then manage them once you close,' noting he owns multiple STR properties and manages 70+ rentals for others.
Email was found on the source page when checked (Dec 2026).
Caveat: Site footer discloses: 'Brokered by Home Smart Realty Advisors (Lic. #RM422615) ... Office (215) 604-1191 · Mike Eichler, Lic. #RS364066.'
Web: https://mikeeichlerstr.com/
Source: https://mikeeichlerstr.com/$v$),
  ($v$Kate (Kathryn) Rooney$v$, $v$Kate (Kathryn) Rooney$v$, $v$krooney@gustavewhite.com$v$, $v$(401) 849-3000$v$, $v$RI$v$, $v$Newport$v$, array[$v$Newport$v$]::text[], $v$agent$v$, $v$Gustave White Sotheby's International Realty$v$, $v$Her bio states she began with "an initial focus on rentals" and "transitioned to become a coastal and investment property specialist working with buyers and sellers while serving investors."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Contact/bio verified via RI Association of REALTORS member directory page; her own brokerage bio page returned no content on fetch.
Web: https://www.gustavewhite.com
Source: https://www.rirealtors.org/member-directory/detail/r/kathryn-rooney/$v$),
  ($v$Kyle J. Costa$v$, $v$Kyle J. Costa$v$, $v$kcostarealty@gmail.com$v$, $v$(508) 971-0620$v$, $v$RI$v$, $v$Newport$v$, array[$v$Newport$v$]::text[], $v$agent$v$, $v$Bay Shores Real Estate$v$, $v$His bio states he is "the broker/owner of Bay Shores Real Estate... creating multiple income streams with long-term and short-term rentals through sites like Airbnb."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Office: 547 Thames Street, Unit A, Newport, RI; also serves Massachusetts per bio.
Web: https://www.bayshoresliving.com
Source: https://www.rirealtors.org/member-directory/detail/dr/kyle-costa/$v$),
  ($v$Lauren Nigrelli$v$, $v$Lauren Nigrelli$v$, $v$lnigrelli@residentialproperties.com$v$, $v$401-742-5570$v$, $v$RI$v$, $v$Westerly, Watch Hill, Weekapaug, Charlestown$v$, array[$v$Westerly$v$,$v$Watch Hill$v$,$v$Weekapaug$v$,$v$Charlestown$v$]::text[], $v$agent$v$, $v$Residential Properties, Ltd.$v$, $v$Her bio states "She is also talented in rental management, currently with 15 vacation rental properties under her supervision."
Email was found on the source page when checked (Dec 2026).
Caveat: Office phone 401-535-9955, Watch Hill office, 124 Bay Street, Watch Hill, RI.
Web: https://www.residentialproperties.com
Source: https://www.residentialproperties.com/realestate/agent/lauren-nigrelli/$v$),
  ($v$Meredith Goncalves$v$, $v$Meredith Goncalves$v$, $v$meredithhomerealtor@gmail.com$v$, $v$(845) 656-4541$v$, $v$RI$v$, $v$Westerly, Washington County$v$, array[$v$Westerly$v$,$v$Washington County$v$]::text[], $v$agent$v$, $v$Malek Real Estate, Inc.$v$, $v$Her own site has section headers "Vacation Rentals / Airbnb" and "Buy-and-Hold Rentals," offering "Rental income estimates for both long-term and short-term use."
Email was found on the source page when checked (Dec 2026).
Caveat: Office phone (860) 639-9112 also published; brokerage's own bio page is more generalist, explicit STR/Airbnb language is on her personal site.
Web: https://merediththerealtor.com
Source: https://merediththerealtor.com/real-estate-investing-westerly-ri/$v$),
  ($v$Nick Hayes$v$, $v$Nick Hayes$v$, $v$nick@loyalcompanionspm.com$v$, $v$(401) 345-6161$v$, $v$RI$v$, $v$Narragansett, South Kingstown, Matunuck$v$, array[$v$Narragansett$v$,$v$South Kingstown$v$,$v$Matunuck$v$]::text[], $v$agent$v$, $v$Loyal Companions Property Management$v$, $v$His site states "I work with investors hunting for rental properties that actually perform... Guests can book directly with us... or through Airbnb and VRBO."
Email was found on the source page when checked (Dec 2026).
Caveat: Hybrid real-estate-agent/property-management business; no separate traditional brokerage name or license number published on the page.
Web: https://www.loyalcompanionspm.com
Source: https://www.loyalcompanionspm.com/about/$v$),
  ($v$Rosemary Tobin$v$, $v$Rosemary Tobin$v$, $v$Rosemary.Tobin@compass.com$v$, $v$401.741.1825$v$, $v$RI$v$, $v$Block Island$v$, array[$v$Block Island$v$]::text[], $v$agent$v$, $v$Lila Delman Compass$v$, $v$Her bio states "she specializes in Block Island real estate, including luxury waterfront homes, vacation rentals, land sales, and commercial properties."
Email was found on the source page when checked (Dec 2026).
Caveat: Office phone 401.466.8777 also published.
Web: https://liladelman.com
Source: https://liladelman.com/agent/rosemary-tobin/$v$),
  ($v$Kathy L. Schroder, CRS$v$, $v$Kathy L. Schroder, CRS$v$, null, $v$Office (843) 842-1111 / Mobile (843) 290-0380$v$, $v$SC$v$, $v$Hilton Head Island, Bluffton$v$, array[$v$Hilton Head Island$v$,$v$Bluffton$v$]::text[], $v$agent$v$, $v$Dunes Real Estate$v$, $v$Her realtor.com specialties list includes "vacation rental properties"; bio notes she "specializes in resort communities, luxury villas, golf communities, second homes, investment properties."
No public email found: use the phone or the brokerage contact form.
Caveat: No plain-text email address was published (only a mailto link label), so left blank.
Web: https://kathys.dunesrealestate.com
Source: https://kathys.dunesrealestate.com/$v$),
  ($v$Renee Pannell$v$, $v$Renee Pannell$v$, null, $v$(843) 780-2649$v$, $v$SC$v$, $v$Myrtle Beach, North Myrtle Beach, Horry County$v$, array[$v$Myrtle Beach$v$,$v$North Myrtle Beach$v$,$v$Horry County$v$]::text[], $v$agent$v$, $v$eXp Realty LLC$v$, $v$Her realtor.com profile notes she "served as a Director of Operations helping spearhead several market leading property management companies" in resort destinations, "bringing unique expertise that can benefit any vacation rental investor or home buyer."
No public email found: use the phone or the brokerage contact form.
Caveat: Direct fetch of the realtor.com page was blocked (429); confirmed via indexed search snippet. A homes.com listing shows a different mobile number, (843) 865-2444, for the same agent — flagging this discrepancy.
Source: https://www.realtor.com/realestateagents/61f0c8c2478170d95b9a566a$v$),
  ($v$Robin Keefover$v$, $v$Robin Keefover$v$, $v$robinkeefover@gmail.com$v$, $v$Mobile (843) 902-8411 / Office (843) 492-4030$v$, $v$SC$v$, $v$Myrtle Beach, Horry County$v$, array[$v$Myrtle Beach$v$,$v$Horry County$v$]::text[], $v$agent$v$, $v$Realty ONE Group Dockside$v$, $v$Her page describes her as a "Myrtle Beach Resort Condo Sales Specialist...Vacation Rental Specialist" with experience "selling Myrtle Beach Resort condos...short term rentals, beach condos, vacation homes, and investment properties."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Web: https://dockside.myrealtyonegroup.com
Source: https://dockside.myrealtyonegroup.com/real-estate-agent/29101/robin-keefover$v$),
  ($v$Steven Ellis$v$, $v$Steven Ellis$v$, $v$steven.ellis@akersellis.com$v$, $v$843.814.1462 (mobile) / 843.768.9844 (office)$v$, $v$SC$v$, $v$Kiawah Island, Seabrook Island, Johns Island$v$, array[$v$Kiawah Island$v$,$v$Seabrook Island$v$,$v$Johns Island$v$]::text[], $v$agent$v$, $v$Akers Ellis Real Estate$v$, $v$Bio states he "co-founded Akers Ellis Rentals with Jeff Akers, helping grow the company into one of Kiawah Island's leading vacation rental management firms," after rising through rental-operations leadership at Kiawah Island Golf Resort.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Direct page fetch returned 403; content and contact details confirmed via indexed search snippet (crawled 2026-11-26) and corroborating realtor.com listing.
Web: https://www.akersellis.com
Source: https://www.akersellis.com/agents/steven-ellis$v$),
  ($v$Alison Maltese$v$, $v$Alison Maltese$v$, $v$alison@aspenandpinerealty.com$v$, $v$605-307-0014$v$, $v$SD$v$, $v$Custer, Black Hills$v$, array[$v$Custer$v$,$v$Black Hills$v$]::text[], $v$agent$v$, $v$Aspen+Pine Realty$v$, $v$Her bio on the brokerage team page states: 'I specialize in buying/selling homes, land and vacation rental properties,' and notes she and her husband personally 'were also building and renting cabins in the area.'
Email was found on the source page when checked (Dec 2026).
Web: https://www.aspenandpine.realestate
Source: https://www.aspenandpine.realestate/our-team$v$),
  ($v$Michaela Anderson$v$, $v$Michaela Anderson$v$, $v$michaela.realty@gmail.com$v$, $v$(605) 645-1820$v$, $v$SD$v$, $v$Spearfish, Black Hills$v$, array[$v$Spearfish$v$,$v$Black Hills$v$]::text[], $v$agent$v$, $v$Keller Williams Realty Black Hills$v$, $v$Zillow professional profile lists her specialties as 'Buyer's Agent, Listing Agent, Property Management, Vacation / Short-term Rentals,' an explicit published short-term-rental specialty.
Email was found on the source page when checked (Dec 2026).
Caveat: Vacation/Short-term Rentals specialty tag verified live on her Zillow profile; her own site does not use the term explicitly but links to that Zillow profile. Phone/license(#16163)/email sourced from her own site's About/contact page.
Web: https://michaelarealestate.com
Source: https://michaelarealestate.com/about$v$),
  ($v$Scott Bauer$v$, $v$Scott Bauer$v$, $v$scott@valenterealty.net$v$, $v$(605) 381-4469$v$, $v$SD$v$, $v$Sturgis, Belle Fourche, Black Hills$v$, array[$v$Sturgis$v$,$v$Belle Fourche$v$,$v$Black Hills$v$]::text[], $v$agent$v$, $v$Valente Realty$v$, $v$His realtor.com professional profile lists specialties including 'Vacation / Short-term Rentals' among his listed specialties for Black Hills real estate.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Realtor.com page lists brokerage as 'Valente Realty' (license #20521); an older LinkedIn/LoopNet listing referred to 'Keller Williams Realty Black Hills' for the same office — likely a prior brokerage affiliation. Email decoded from his live Valente Realty agent page.
Web: https://valenterealty.net
Source: https://www.realtor.com/realestateagents/62e88f22a11bf9adc476c1bf$v$),
  ($v$Jack Costigan$v$, $v$Jack Costigan$v$, null, $v$919-889-8195$v$, $v$TN$v$, $v$Nashville, Davidson County$v$, array[$v$Nashville$v$,$v$Davidson County$v$]::text[], $v$agent$v$, $v$Compass (The Costigan Group)$v$, $v$His Compass bio states he is "specializing in short-term rental, investment, luxury advisory, and residential real estate across Greater Nashville," and is "particularly known for his expertise in short-term rental (STR) and investment real estate, helping clients evaluate Airbnb-eligible properties" and Nashville's "STR zoning and permitting requirements."
No public email found: use the phone or the brokerage contact form.
Caveat: Direct fetch of compass.com returned 429 (bot-blocked); specialty and mobile number confirmed via indexed search snippet (crawled 2026-11-21). No email published on the page.
Web: https://www.compass.com/agents/jack-costigan/
Source: https://www.compass.com/agents/jack-costigan/$v$),
  ($v$Jeana Maddux$v$, $v$Jeana Maddux$v$, $v$jeana@theshorttermshop.com$v$, $v$(423) 584-9466$v$, $v$TN$v$, $v$Gatlinburg, Pigeon Forge, Sevierville$v$, array[$v$Gatlinburg$v$,$v$Pigeon Forge$v$,$v$Sevierville$v$]::text[], $v$agent$v$, $v$The Short Term Shop, Powered by eXp Realty$v$, $v$Her Zillow profile states, "I specialize exclusively in vacation rental and Airbnb investment properties in Gatlinburg, Pigeon Forge, Sevierville, and the surrounding Smoky Mountain areas."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: theshorttermshop.com team roster page was bot-protected on direct fetch; specialty confirmed via Zillow profile and her own eXp Realty agent site, which lists the same phone and a personal email (jeanamaddux@gmail.com) alongside the theshorttermshop.com address.
Web: https://jeanamaddux.exprealty.com
Source: https://www.zillow.com/profile/Jeana%20Maddux$v$),
  ($v$Ralph and Rasa Baldino$v$, $v$Ralph and Rasa Baldino$v$, null, $v$(865) 386-1692$v$, $v$TN$v$, $v$Sevierville, Pigeon Forge, Gatlinburg$v$, array[$v$Sevierville$v$,$v$Pigeon Forge$v$,$v$Gatlinburg$v$]::text[], $v$agent$v$, $v$Century 21 MVP (The Baldino Team)$v$, $v$Their team site states: "Great Smoky Mountains real estate team specializing in luxury short-term rental and investment property in Sevierville, Pigeon Forge and Gatlinburg," noting Ralph's "firsthand experience in real estate investing, development, cabin construction, and the short-term rental business."
No public email found: use the phone or the brokerage contact form.
Caveat: No plain-text email published (contact form / "Email Me" link only); phone corroborated on Century21mvp.com and Century21.com agent directory pages.
Web: https://ralphandrasa.com
Source: https://ralphandrasa.com/$v$),
  ($v$Taylor King$v$, $v$Taylor King$v$, $v$taylor.king@compass.com$v$, $v$M: 901-336-3723 / O: 615-475-5616$v$, $v$TN$v$, $v$Nashville$v$, array[$v$Nashville$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$Her Compass bio states, "Taylor is a seasoned short-term rental expert, having designed and managed a portfolio of high-performing Airbnbs throughout the Nashville area... she now offers STR coaching to help others scale their own vacation rental businesses."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Direct fetch of compass.com returned 429 (bot-blocked); contact details and specialty confirmed via indexed search snippet (crawled 2026-10-25). A secondary homes.com listing shows a different number (901-519-2847), which is noted as a discrepancy.
Web: https://www.compass.com/agents/taylor-king/
Source: https://www.compass.com/agents/taylor-king/$v$),
  ($v$Ashley Moffett$v$, $v$Ashley Moffett$v$, $v$overnighthospitalitytx@gmail.com$v$, $v$+1 (210) 980-3101$v$, $v$TX$v$, $v$San Antonio, Bexar County$v$, array[$v$San Antonio$v$,$v$Bexar County$v$]::text[], $v$agent$v$, $v$Wealth Partners Realty Group$v$, $v$Her site's header identifies her as 'Texas Realtor & Short-Term Rental Specialist' / 'Texas Realtor & STR Advisor,' and states her 'real estate journey began in the short-term rental space, where she scaled from one property to three in just a year and a half.'
Email was found on the source page when checked (Dec 2026).
Caveat: License ID 816351-SA published on the site.
Web: https://overnighthospitality.com/
Source: https://overnighthospitality.com/$v$),
  ($v$Erika Rae Albert$v$, $v$Erika Rae Albert$v$, $v$info@atxstrs.com$v$, $v$(512) 779-7597$v$, $v$TX$v$, $v$Austin, Travis County$v$, array[$v$Austin$v$,$v$Travis County$v$]::text[], $v$agent$v$, $v$ATX STRs (Broker/Owner)$v$, $v$Her agent bio states she is 'a seasoned real estate broker with an unparalleled pulse on the short term rental space' who is 'the go-to resource for those looking to enter the greater Austin area STR market.'
Email was found on the source page when checked (Dec 2026).
Caveat: Email listed on her agent page appears to be a general brokerage contact address rather than a personal one.
Web: https://www.atxstrs.com/
Source: https://www.atxstrs.com/agent/erika-albert-1/$v$),
  ($v$Julie Hutchison$v$, $v$Julie Hutchison$v$, $v$julie@hutchisonpropertygroup.com$v$, $v$(512) 309-1991$v$, $v$TX$v$, $v$Austin, Travis County$v$, array[$v$Austin$v$,$v$Travis County$v$]::text[], $v$agent$v$, $v$Hutchison Property Group, brokered by eXp Realty$v$, $v$Her own site states she 'specializes in short-term rental investment, relocation, and complicated sales' and that she 'owns and self-manages short-term rentals in East Austin.'
Email was found on the source page when checked (Dec 2026).
Web: https://juliehutchisonrealtor.com/
Source: https://juliehutchisonrealtor.com/$v$),
  ($v$Kelsey Ardoin$v$, $v$Kelsey Ardoin$v$, null, $v$(713) 501-6060$v$, $v$TX$v$, $v$Galveston, Crystal Beach, Houston, Harris County$v$, array[$v$Galveston$v$,$v$Crystal Beach$v$,$v$Houston$v$,$v$Harris County$v$]::text[], $v$agent$v$, $v$eXp Realty LLC$v$, $v$Her HAR.com and realtor.com profiles state: 'I help buyers, sellers, and short-term rental investors smoothly navigate the purchase and sale of properties... I bring a wealth of experience as a short-term rental investor and agent who has helped more than 120 buyers, sellers, and investors close on the purchase or sale of single-family homes in the last 4 years in Crystal Beach/Galveston as well as the Greater Houston area.'
No public email found: use the phone or the brokerage contact form.
Caveat: Conflict: Third-party marketing pages (theshorttermshop.com) describe her as affiliated with 'The Short Term Shop' brokerage, but her HAR.com and realtor.com profiles list her office as 'eXp Realty LLC, One Riverway Ste. 1700, Houston, TX 77056.' Used the HAR/realtor.com-published brokerage and phone number.
Source: https://www.har.com/kelsey-ardoin/agent_kelseya$v$),
  ($v$Linda Lee Rodriguez$v$, $v$Linda Lee Rodriguez$v$, null, $v$Cell: (956) 433-2218 / Office: (956) 502-0238$v$, $v$TX$v$, $v$South Padre Island, Cameron County$v$, array[$v$South Padre Island$v$,$v$Cameron County$v$]::text[], $v$agent$v$, $v$Effective Real Estate$v$, $v$Her brokerage bio states she specializes 'in resort properties, beachfront homes, condos, STR, investments, and land coastal lifestyle real estate' and offers 'Airbnb / STR Investment Acquisition' guidance and 'STR-friendly areas, HOA rules, and rental projections.'
No public email found: use the phone or the brokerage contact form.
Caveat: Same two phone numbers also confirmed on her realtor.com profile (https://www.realtor.com/realestateagents/57c719ebd6cd240100f9a497). No published email found on either page.
Source: https://www.effective.realestate/agents/linda-lee-rodriguez/$v$),
  ($v$Liza Smith$v$, $v$Liza Smith$v$, $v$liza@absolutecharm.com$v$, $v$830-998-5853$v$, $v$TX$v$, $v$Fredericksburg, Gillespie County$v$, array[$v$Fredericksburg$v$,$v$Gillespie County$v$]::text[], $v$agent$v$, $v$Absolute Charm Real Estate Group, Brokered by eXp Realty, LLC$v$, $v$Her realtor.com profile lists specialties including 'Short Term Rentals' and describes her as 'STR Investment Specialist' with expertise in 'short-term rental investments'; her own site lists a current listing as 'The Wine Down House | A Turnkey Fredericksburg STR Dream.'
Email was found on the source page when checked (Dec 2026).
Caveat: STR specialty quote drawn from her realtor.com profile (https://www.realtor.com/realestateagents/6032cd30a750330012bf47dd); contact details drawn from her own site.
Web: https://hillcountryqueenbee.com/
Source: https://hillcountryqueenbee.com/$v$),
  ($v$Melinda Tannous$v$, $v$Melinda Tannous$v$, null, $v$(832) 830-1476$v$, $v$TX$v$, $v$Houston, Harris County$v$, array[$v$Houston$v$,$v$Harris County$v$]::text[], $v$agent$v$, $v$Texas Signature Realty$v$, $v$Her HAR.com profile states: 'Guided by native Houston insight and backed by 20+ years of real estate, renovation, and short-term rental expertise, I turn properties into high-performing assets' and 'As a 5-star Airbnb Superhost, Melinda also specializes in building profitable short-term rental portfolios.'
No public email found: use the phone or the brokerage contact form.
Caveat: Office address published as 2323 S. Voss Rd Ste 315-C, Houston, TX 77057.
Source: https://www.har.com/melinda-tannous/agent_mjtannous$v$),
  ($v$Melissa Hladyniuk$v$, $v$Melissa Hladyniuk$v$, null, $v$(361) 742-9860$v$, $v$TX$v$, $v$Port Aransas, North Padre Island, Nueces County$v$, array[$v$Port Aransas$v$,$v$North Padre Island$v$,$v$Nueces County$v$]::text[], $v$agent$v$, $v$eXp Realty LLC$v$, $v$Her realtor.com profile lists specialties 'Luxury Vacation Homes • Investment Properties • Short Term Rental'; her own site (Mel Sells Island Life) states she helps clients with properties featuring 'short-term rental opportunities' across North Padre Island, Port Aransas, and Corpus Christi.
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage name taken from realtor.com profile; her personal site does not separately name the brokerage.
Web: https://melsellsislandlife.com/
Source: https://www.realtor.com/realestateagents/5c416e0d7ef725001210f397$v$),
  ($v$Michael Gonzales$v$, $v$Michael Gonzales$v$, null, $v$(210) 693-9903$v$, $v$TX$v$, $v$San Antonio, New Braunfels, Schertz, Seguin, Bexar County$v$, array[$v$San Antonio$v$,$v$New Braunfels$v$,$v$Schertz$v$,$v$Seguin$v$,$v$Bexar County$v$]::text[], $v$agent$v$, $v$eXp Realty$v$, $v$His own site lists 'Specialties: BRRRR, fix & flip, buy & hold, house hacking, short-term rentals, long-term rentals' and states he 'invests in rentals himself and helps clients buy short-term rentals,' checking 'STR permit eligibility' before offers.
No public email found: use the phone or the brokerage contact form.
Caveat: TREC License #808113 (published on his site's About page).
Web: https://buildwealthtx.com/
Source: https://buildwealthtx.com/$v$),
  ($v$Cody Roberts$v$, $v$Cody Roberts$v$, null, $v$702-497-5754$v$, $v$UT$v$, $v$Saint George, Hurricane, Washington County$v$, array[$v$Saint George$v$,$v$Hurricane$v$,$v$Washington County$v$]::text[], $v$agent$v$, $v$EXP Realty, LLC (Southern Utah) / "The Short Term Shop"$v$, $v$Rabbu profile: "Cody Roberts is a licensed real estate agent at The Short Term Shop brokered by eXp Realty who specializes in short-term rental (STR) and Airbnb investment properties" in Saint George, Hurricane, and Washington, UT.
No public email found: use the phone or the brokerage contact form.
Caveat: Brokerage name shown differently across sources: UtahRealEstate.com roster lists "EXP Realty, LLC (Southern Utah)," St. George, UT office; Rabbu lists his team brand as "The Short Term Shop."
Source: https://www.utahrealestate.com/roster/agent.listings.report.public/agentid/4027374$v$),
  ($v$Kim Kirks$v$, $v$Kim Kirks$v$, $v$kkirks@bhhsutah.com$v$, $v$801-369-9184$v$, $v$UT$v$, $v$Moab, Green River, Grand County$v$, array[$v$Moab$v$,$v$Green River$v$,$v$Grand County$v$]::text[], $v$agent$v$, $v$Berkshire Hathaway HomeServices Utah Properties$v$, $v$Own site/brokerage bio: "Resort & Second-Home Property Specialist (RSPS), specializing in... vacation and second homes, short-term rental properties, land, investment properties, and commercial real estate."
Email was found on the source page when checked (Dec 2026).
Caveat: Utah license 6279904-SA00.
Web: https://www.kimkirks.com/
Source: https://www.kimkirks.com/contact$v$),
  ($v$Lara Valdes$v$, $v$Lara Valdes$v$, $v$lara.valdes@cbrealty.com$v$, $v$(435) 400-0550$v$, $v$UT$v$, $v$Park City, Pinebrook, Summit County$v$, array[$v$Park City$v$,$v$Pinebrook$v$,$v$Summit County$v$]::text[], $v$agent$v$, $v$Coldwell Banker Realty$v$, $v$Realtor.com/brokerage bio: "a trusted Park City real estate agent with Coldwell Banker Global Luxury, specializing in luxury homes, vacation rentals, and investment properties."
Email was found on the source page when checked (Dec 2026).
Caveat: Utah license 9158511-SA00. Office line (435) 602-4800.
Web: https://www.coldwellbankerhomes.com/ut/park-city/agent/lara-valdes/aid_298978/
Source: https://www.coldwellbanker.com/ut/park-city/agents/lara-valdes/aid-P00200000000035bMMWZ4DCxxVUL7vcjQYO1uV0J$v$),
  ($v$Rachel Kirkham$v$, $v$Rachel Kirkham$v$, null, $v$208-252-0229$v$, $v$UT$v$, $v$Park City, Salt Lake City, Saint George$v$, array[$v$Park City$v$,$v$Salt Lake City$v$,$v$Saint George$v$]::text[], $v$agent$v$, $v$EXP Realty, LLC$v$, $v$Rabbu STR-agent profile: "Rachel Kirkham is a real estate agent who specializes in short-term rental (STR) and Airbnb investment properties... helps investors buy and sell profitable STR homes in Utah" across Park City, Salt Lake City, and Saint George.
No public email found: use the phone or the brokerage contact form.
Caveat: STR-specialist framing comes from her Rabbu directory profile (rabbu.com/agents/rachel-kirkham-hazfly) rather than her own UtahRealEstate.com bio, which does not use the words STR/Airbnb itself. Based in Kanab, UT; brokered through EXP Realty, LLC, Farmington, UT office.
Source: https://trib.utahrealestate.com/roster/agent.listings.report/agentid/1318975$v$),
  ($v$Benjamin (Ben) Knight$v$, $v$Benjamin (Ben) Knight$v$, null, $v$(540) 534-4153$v$, $v$VA$v$, $v$Luray, McGaheysville, Basye$v$, array[$v$Luray$v$,$v$McGaheysville$v$,$v$Basye$v$]::text[], $v$agent$v$, $v$Massanutten Realty$v$, $v$Page states "Ben Knight is a licensed real estate agent at Massanutten Realty who specializes in short-term rental (STR) and Airbnb investment properties," and he is quoted: "A STR owner myself... I know exactly what properties check the STR boxes."
No public email found: use the phone or the brokerage contact form.
Caveat: Specialty quote is from his Rabbu STR-agent profile (direct fetch returned 403, so content verified via indexed search snippet, crawled 2026-08-05). Phone number corroborated via homes.com Massanutten Realty agent listing since Rabbu does not display a phone directly.
Source: https://rabbu.com/agents/ben-knight-s5blxs$v$),
  ($v$Erin Kavanagh$v$, $v$Erin Kavanagh$v$, $v$erin@thecazagroup.com$v$, $v$(703) 431-8310$v$, $v$VA$v$, $v$Shenandoah Valley$v$, array[$v$Shenandoah Valley$v$]::text[], $v$agent$v$, $v$CAZA® Real Estate & Investment Services (The CAZA Group)$v$, $v$Her bio states she has "developed a deep passion for real estate investing, particularly in the world of Short-Term Rentals (STRs)" and has "successfully guided multiple clients in acquiring their first STRs" in the Shenandoah Valley.
Email was found on the source page when checked (Dec 2026).
Web: https://www.cazahomes.com
Source: https://www.cazahomes.com/agent-profile/erin-kavanagh-9973924$v$),
  ($v$Pat Bailey$v$, $v$Pat Bailey$v$, $v$PBailey@SmithMountain.com$v$, $v$(540) 874-5249$v$, $v$VA$v$, $v$Smith Mountain Lake, Moneta$v$, array[$v$Smith Mountain Lake$v$,$v$Moneta$v$]::text[], $v$agent$v$, $v$CB Sales & Rentals, Inc. (CB Rentals)$v$, $v$Realtor.com specialties list "Vacation Rental Management and Sales at Smith Mountain Lake" and "Investment Properties at Smith Mountain Lake"; her company page states the firm specializes "in Properties on and around the Smith Mtn Lake area for Sale as well as vacation rentals" with "full management services for our property owners."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Specialty phrasing on Smith Mountain Lake vacation/investment focus also appears on her realtor.com profile (id 56d009e02cfde10100008253), which could not be directly fetched (429) but was confirmed via indexed snippet.
Web: https://cbrentals.com
Source: https://business.visitsmithmountainlake.com/list/member/cb-sales-rentals-inc-244$v$),
  ($v$Timothy (Tim) Basham$v$, $v$Timothy (Tim) Basham$v$, $v$tim@smlrealestate.com$v$, $v$540-721-3555$v$, $v$VA$v$, $v$Smith Mountain Lake, Moneta$v$, array[$v$Smith Mountain Lake$v$,$v$Moneta$v$]::text[], $v$agent$v$, $v$RE/MAX LakeFront Realty, Inc.$v$, $v$Bio states he is "currently the Broker/Owner of RE/MAX Lakefront Realty, Inc. and Smith Mountain Lake Vacation Rentals," indicating a dedicated vacation-rental sales/management specialty at Smith Mountain Lake.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Specialty quote is from his realtor.com profile (id 56cd0f347e54f7010023d1df), which returned 429 on direct fetch but was confirmed via indexed search snippet; contact details pulled from his own brokerage site.
Web: https://www.smlrealestate.com
Source: https://www.smlrealestate.com/contact/$v$),
  ($v$Deborah Hanst$v$, $v$Deborah Hanst$v$, $v$deb@thehavenvt.com$v$, $v$(802) 855-1972$v$, $v$VT$v$, $v$Manchester, Dorset, Stratton, Bromley$v$, array[$v$Manchester$v$,$v$Dorset$v$,$v$Stratton$v$,$v$Bromley$v$]::text[], $v$agent$v$, $v$The Haven Group$v$, $v$Per her Zillow profile bio, "I've also spent 11 years in the short-term rental market," with specialties listed including "Vacation / Short-term Rentals."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License #082.0134693 confirmed on primemls.com/agents/deborah-hanst/18897569; office at 59 VT Route 30, Bondville, VT.
Source: https://www.zillow.com/profile/deb97730$v$),
  ($v$Elizabeth Romano$v$, $v$Elizabeth Romano$v$, $v$elizabeth@josiahallen.com$v$, $v$(802) 379-4210$v$, $v$VT$v$, $v$Manchester, Dorset, Southern Vermont$v$, array[$v$Manchester$v$,$v$Dorset$v$,$v$Southern Vermont$v$]::text[], $v$agent$v$, $v$Josiah Allen Real Estate$v$, $v$Her Zillow profile Specialties field lists "Vacation / Short-term Rentals" among her specialties.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Office address 3115 Route 30, Dorset, VT; office phone (802) 867-5555 also published; no license number shown as plain text on page.
Source: https://www.zillow.com/profile/elizabethromano321$v$),
  ($v$Grant Wieler$v$, $v$Grant Wieler$v$, $v$grant.wieler@kw.com$v$, $v$(802) 521-2351$v$, $v$VT$v$, $v$Stowe, Lamoille County, Northern Vermont$v$, array[$v$Stowe$v$,$v$Lamoille County$v$,$v$Northern Vermont$v$]::text[], $v$agent$v$, $v$Green Peak Properties, PLLC$v$, $v$His site states he "is the owner of Green Peak Properties, PLLC specializing in real estate brokerage services and short term rental management in Stowe, Vermont."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: License #081.0134270 published on stowehomefinder.com/about; email domain (kw.com) suggests a Keller Williams affiliation not named alongside the Green Peak Properties specialty claim.
Web: https://stowehomefinder.com
Source: https://www.stayinstowe.com$v$),
  ($v$Jenn Brayden$v$, $v$Jenn Brayden$v$, $v$JBrayden@Hickokandboardman.com$v$, $v$(802) 846-9582$v$, $v$VT$v$, $v$Mad River Valley, Waitsfield, Warren, Fayston, Greater Burlington$v$, array[$v$Mad River Valley$v$,$v$Waitsfield$v$,$v$Warren$v$,$v$Fayston$v$,$v$Greater Burlington$v$]::text[], $v$agent$v$, $v$Coldwell Banker Hickok & Boardman$v$, $v$Her bio states she "has built and managed a diverse portfolio across the Mad River Valley and Greater Burlington area, including short-term rentals and multi-family properties."
Email was found on the source page when checked (Dec 2026).
Caveat: Identical bio text cross-verified on hickokandboardman.com/agent/jenn-brayden/.
Web: https://jennbrayden.com
Source: https://jennbrayden.com/my-story$v$),
  ($v$Megan McMahon$v$, $v$Megan McMahon$v$, $v$megan.mcmahon@fourseasonssir.com$v$, $v$+1 802.272.2839$v$, $v$VT$v$, $v$Stratton Mountain, Bondville, Winhall, Bennington County$v$, array[$v$Stratton Mountain$v$,$v$Bondville$v$,$v$Winhall$v$,$v$Bennington County$v$]::text[], $v$agent$v$, $v$Four Seasons Sotheby's International Realty (Stratton Sales & Rentals team)$v$, $v$Her bio states "I became co-owner of Stratton Rentals... I'm experienced in rentals, property management," and her team page cites "vacation rental ownership in the Stratton market."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Office phone +1 802.297.8000 also published.
Web: http://www.vermontcountryproperties.com/
Source: https://www.sothebysrealty.com/eng/associate/180-a-4405-4002429/megan-mcmahon/rentals$v$),
  ($v$Robin Apps$v$, $v$Robin Apps$v$, $v$robin.apps@fourseasonssir.com$v$, $v$+1 802.272.2838$v$, $v$VT$v$, $v$Stratton Mountain, Bondville, Winhall$v$, array[$v$Stratton Mountain$v$,$v$Bondville$v$,$v$Winhall$v$]::text[], $v$agent$v$, $v$Four Seasons Sotheby's International Realty (Stratton Sales & Rentals team)$v$, $v$His bio states "As co-owner of Stratton Rentals, I'm experienced in rentals, property management and all aspects of the real estate process."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Office: Route 30, P.O. Box 8, Bondville, VT 05340.
Web: https://www.sothebysrealty.com/eng/associate/180-a-4405-4002428/robin-apps
Source: https://www.sothebysrealty.com/eng/associate/180-a-4405-4002428/robin-apps$v$),
  ($v$Teresa (Terry) DiNapoli$v$, $v$Teresa (Terry) DiNapoli$v$, $v$teresa.dinapoli@fourseasonssir.com$v$, $v$+1 802.236.3375$v$, $v$VT$v$, $v$Okemo Valley, Ludlow, Windsor County$v$, array[$v$Okemo Valley$v$,$v$Ludlow$v$,$v$Windsor County$v$]::text[], $v$agent$v$, $v$Four Seasons Sotheby's International Realty$v$, $v$Her bio states she "owned and operated a successful property management and rental business in the Okemo area, giving her in-depth knowledge of vacation rentals, second homes, and investment properties."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Office: 57 Pond Street, Okemo Marketplace, Ludlow, VT.
Web: https://www.sothebysrealty.com/fourseasonssir/eng/associate/851-a-4407-4001828/teresa-dinapoli
Source: https://www.sothebysrealty.com/fourseasonssir/eng/associate/851-a-4407-4001828/teresa-dinapoli$v$),
  ($v$Adriano Tori$v$, $v$Adriano Tori$v$, $v$adriano@rexmontwa.com$v$, $v$(425) 217-5630$v$, $v$WA$v$, $v$Seattle, Bellevue/Eastside, King County$v$, array[$v$Seattle$v$,$v$Bellevue/Eastside$v$,$v$King County$v$]::text[], $v$agent$v$, $v$RexMont Real Estate$v$, $v$His professional profile is titled "Airbnb Investor Realtor Seattle," and RexMont's STR page states the brokerage "represents Seattle investors who are buying or selling income property where the STR thesis matters: homes with ADUs or DADUs, furnished single-family rentals, condo units with permissive documents."
The email was NOT found on the source page when checked by script (pages often hide emails), so confirm it before sending.
Caveat: Founder & Designated Broker, WA Lic #27660. Also confirmed at https://rexmont.com/seattle-real-estate-agent and https://rexmont.com/short-term-rental-investor-broker-seattle.
Web: https://rexmont.com
Source: https://www.commercialmls.com/People/AgentProfile/33514$v$),
  ($v$Eric Russell$v$, $v$Eric Russell$v$, null, $v$(509) 741-0516$v$, $v$WA$v$, $v$Leavenworth, Lake Wenatchee, Wenatchee, Chelan County$v$, array[$v$Leavenworth$v$,$v$Lake Wenatchee$v$,$v$Wenatchee$v$,$v$Chelan County$v$]::text[], $v$agent$v$, $v$John L Scott Real Estate (Wenatchee & Leavenworth offices)$v$, $v$His own bio page's specialties list states: "Specialities: Listing Agent, Selling Agent, Commercial, Development, Investment/Income Properties, Vacation/Short Term Rentals, Corporate Relocation, Leasing..."
No public email found: use the phone or the brokerage contact form.
Caveat: This JS-rendered page's specialty text was confirmed via the search engine's indexed crawl of the exact URL (crawled 2026-11-29) since direct fetch rendered an empty shell. Phone confirmed live via his brokerage contact widget at https://ericrussell.johnlscott.com/contact. No published email found on an allowed source page (an email appears only on LinkedIn, which is excluded).
Web: https://ericrussell.johnlscott.com
Source: https://ericrussell.johnlscott.com/about-me$v$),
  ($v$Justin Horvath$v$, $v$Justin Horvath$v$, $v$hello@justinhorvath.com$v$, $v$(509) 652-2023$v$, $v$WA$v$, $v$Leavenworth, Plain, Lake Wenatchee, Chelan County$v$, array[$v$Leavenworth$v$,$v$Plain$v$,$v$Lake Wenatchee$v$,$v$Chelan County$v$]::text[], $v$agent$v$, $v$Real Broker, LLC$v$, $v$His own site states, "In addition to sales, I manage local vacation rentals, giving me firsthand insight into what today's buyers...value most in this market," and a client testimonial on the same page notes, "He guided us through local STR permits."
Email was found on the source page when checked (Dec 2026).
Caveat: WA Managing Broker license #25019563 per his /about page. Specialty quote drawn from https://justinhorvath.com/about.
Web: https://justinhorvath.com
Source: https://justinhorvath.com/contact$v$),
  ($v$Kim Skaar$v$, $v$Kim Skaar$v$, $v$kim@cbchelan.com$v$, $v$(800) 572-9531$v$, $v$WA$v$, $v$Chelan, Manson, East Wenatchee, Lake Chelan$v$, array[$v$Chelan$v$,$v$Manson$v$,$v$East Wenatchee$v$,$v$Lake Chelan$v$]::text[], $v$agent$v$, $v$Coldwell Banker Cascade Real Estate$v$, $v$Realtor.com specialty tags list: "Resort properties • Real Estate 401K's • Vacation Rental Properties • Housing Plat Development."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Realtor.com direct fetch returned 429; specialty tags confirmed via its own indexed snippet (crawled 2026-11-26). Email/phone sourced from her brokerage's own agent profile at coldwellbanker.com, office address 101 E Woodin Avenue, Chelan, WA 98816.
Source: https://www.realtor.com/realestateagents/5837000f06737d00017723b0$v$),
  ($v$Rebecca Hughes$v$, $v$Rebecca Hughes$v$, $v$rebeccash@windermere.com$v$, $v$Cell (360) 298-1923 / Office (360) 378-3600$v$, $v$WA$v$, $v$Friday Harbor, San Juan Island, San Juan County$v$, array[$v$Friday Harbor$v$,$v$San Juan Island$v$,$v$San Juan County$v$]::text[], $v$agent$v$, $v$Windermere Real Estate – San Juan Island$v$, $v$Her Windermere bio states: "Owner of SJI Dream Vacation Rentals 2005-2013, managed and owned vacation rentals. Experienced in 2nd home sales/listings, investment properties, and the vacation rental markets on San Juan Island."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Also listed on realtor.com (https://www.realtor.com/realestateagents/568d5c62bb954c010069faa4) with the same cell number but an alternate office number (360) 472-7019 — minor discrepancy between the two pages; cell number is consistent across both.
Web: http://www.sanjuanlifestyle.com
Source: https://www.windermere.com/directory/agents/rebecca-hughes-1$v$),
  ($v$Shawna Hiatt$v$, $v$Shawna Hiatt$v$, null, $v$Office (509) 888-8262 / Cell (509) 387-1234$v$, $v$WA$v$, $v$Lake Chelan, Manson, Chelan County$v$, array[$v$Lake Chelan$v$,$v$Manson$v$,$v$Chelan County$v$]::text[], $v$agent$v$, $v$RE/MAX Advantage (Chelan, WA office)$v$, $v$Her own site states, "Shawna focuses on lakefront homes, vacation properties, and the short-term rental math that makes them work," with dedicated site sections titled "Short-term rental & STR permit strategy" and "Vacation & STR Investment: Short-term rental potential, permitting, and realistic income projections before you buy."
No public email found: use the phone or the brokerage contact form.
Caveat: WA Broker Lic. #26016070; also licensed in HI #RS81591. Phone/license sourced from her brokerage's roster page since her own site has no published phone/email page.
Web: https://shawnahiatt.com
Source: https://www.advantagermxchelan.com/agents.php$v$),
  ($v$Amy Nowak$v$, $v$Amy Nowak$v$, $v$anowak@shorewest.com$v$, $v$715-891-1333$v$, $v$WI$v$, $v$Eagle River, Minocqua, Vilas County$v$, array[$v$Eagle River$v$,$v$Minocqua$v$,$v$Vilas County$v$]::text[], $v$agent$v$, $v$Shorewest Realtors - Eagle River$v$, $v$Realtor.com specialties list includes 'VRBO/Short Term Rentals'; bio notes she 'partner[ed] with property management and preservation companies, honing her skills in preparing properties for short-term rentals. Specializing in this niche market, Amy is adept at maximizing the potential of investment properties.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Shorewest's own agent pages returned bot-protection errors on live re-fetch; phone/email corroborated via recent (Nov 2026) search-engine cache of those same Shorewest pages.
Web: https://aimupnorth.shorewest.com/
Source: https://www.realtor.com/realestateagents/65b00b6f06515c40029f3dec$v$),
  ($v$Bonita Smrz$v$, $v$Bonita Smrz$v$, null, $v$(920) 839-5309$v$, $v$WI$v$, $v$Sister Bay, Door County$v$, array[$v$Sister Bay$v$,$v$Door County$v$]::text[], $v$agent$v$, $v$Dwell Door County$v$, $v$Bio states she 'has also managed short-term vacation rental property for the past 14 years, giving her unique insight into the second home/vacation market.'
No public email found: use the phone or the brokerage contact form.
Caveat: A Door County Pulse directory listing tags her as '(Coldwell Banker)', but her own bio page (dwelldoorco.com) and realtor.com profile both currently show her brokerage as Dwell Door County Real Estate — flagging this conflict. No email was published on any verified page.
Web: https://www.dwelldoorco.com/bonita-smrz/
Source: https://www.realtor.com/realestateagents/56817042bb954c01006966a4$v$),
  ($v$Jade Goodhue$v$, $v$Jade Goodhue$v$, $v$Jade@legendaryrealestateservices.com$v$, $v$(262) 204-5534$v$, $v$WI$v$, $v$Lake Geneva, Fontana, Walworth County$v$, array[$v$Lake Geneva$v$,$v$Fontana$v$,$v$Walworth County$v$]::text[], $v$agent$v$, $v$Legendary Real Estate Services$v$, $v$Broker at a firm whose page states 'Legendary Real Estate Services is Lake Geneva's go-to team for short-term rental owners and investors,' offering 'STR Investment Acquisition' and 'STR Compliance Audit' services for Airbnb/VRBO owners.
Email was found on the source page when checked (Dec 2026).
Caveat: STR specialty quote verified on the firm's dedicated page legendaryrealestateservices.com/short-term-rentals-lake-geneva; contact phone is the firm's published STR-consultation line; email is Jade's personal agent-page address.
Web: https://legendaryrealestateservices.com/
Source: https://legendaryrealestateservices.com/agents/jade$v$),
  ($v$Sean Sweeney$v$, $v$Sean Sweeney$v$, $v$Sean.sweeney@firstweber.com$v$, $v$(608) 448-9127$v$, $v$WI$v$, $v$Wisconsin Dells, Lake Delton$v$, array[$v$Wisconsin Dells$v$,$v$Lake Delton$v$]::text[], $v$agent$v$, $v$First Weber (Tommy Van Ess Realty Group)$v$, $v$Zillow profile lists specialty 'Vacation / Short-term Rentals'; his First Weber bio states he 'owns a couple of Airbnb properties himself' and 'helps buyers and sellers with river homes, Lake Delton homes, cabins, Airbnb and investment property.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: firstweber.com and zillow.com both returned bot-protection 403 on live re-fetch; identity/licensure independently confirmed on a live-loaded realtor.com profile; explicit Airbnb/STR quotes come from recent (Nov 2026) search-engine-cached text of the Zillow/First Weber pages themselves.
Web: https://seansweeney.firstweber.com/
Source: https://www.zillow.com/profile/Sean%20Sweeney7$v$),
  ($v$Thomas Reynolds$v$, $v$Thomas Reynolds$v$, $v$thomas.reynolds1@coldwellbanker.com$v$, $v$(414) 460-8899$v$, $v$WI$v$, $v$Fish Creek, Door County$v$, array[$v$Fish Creek$v$,$v$Door County$v$]::text[], $v$agent$v$, $v$Coldwell Banker Real Estate Group$v$, $v$Page states he 'most recently served as Operations Manager for a short-term rental company, where he successfully managed more than 45 properties across the county,' making him 'a trusted advisor for clients interested in vacation homes and income-producing properties.'
Email was found on the source page when checked (Dec 2026).
Web: https://www.coldwellbanker.com/wi/fish-creek/agents/thomas-reynolds/aid-P00200000000036pgGcZKcsxylxgdOTNb3F95pNa
Source: https://www.coldwellbanker.com/wi/fish-creek/agents/thomas-reynolds/aid-P00200000000036pgGcZKcsxylxgdOTNb3F95pNa$v$),
  ($v$Tom Keefe$v$, $v$Tom Keefe$v$, $v$tomkeefe@compass.com$v$, $v$262-649-8675$v$, $v$WI$v$, $v$Lake Geneva, Williams Bay, Walworth County$v$, array[$v$Lake Geneva$v$,$v$Williams Bay$v$,$v$Walworth County$v$]::text[], $v$agent$v$, $v$Compass$v$, $v$Bio states he is 'co-owner of Geneva Lakes Vacations, the region's leading vacation rental management company' and helps clients 'navigate the vacation rental investment market,' 'evaluating the revenue potential of a short-term rental.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Web: https://www.compass.com/agents/thomas-keefe-wi/
Source: https://www.compass.com/agents/thomas-keefe-wi/$v$),
  ($v$Amy Barb$v$, $v$Amy Barb$v$, $v$amy@bestofcanaan.com$v$, $v$(304) 642-3379$v$, $v$WV$v$, $v$Canaan Valley, Davis, Tucker County$v$, array[$v$Canaan Valley$v$,$v$Davis$v$,$v$Tucker County$v$]::text[], $v$agent$v$, $v$Best of Canaan, LLC$v$, $v$Zillow profile specialties include 'Property Management,' 'Investment Properties,' and 'Rentals'; bio states she is 'a licensed Real Estate Broker and a member of the National Association of Realtors and the Vacation Rental Managers Association.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Realtor.com listing corroborates brokerage name as 'BEST OF CANAAN, LLC' vs. 'Best of Canaan' on Zillow — same entity, minor naming variation between platforms.
Web: http://www.bestofcanaanrealestate.com/
Source: https://www.zillow.com/profile/Amy%20Barb$v$),
  ($v$Chris Dunavent$v$, $v$Chris Dunavent$v$, $v$chris@snowshoerealtor.com$v$, $v$(301) 501-7231$v$, $v$WV$v$, $v$Snowshoe Mountain, Pocahontas County, Randolph County$v$, array[$v$Snowshoe Mountain$v$,$v$Pocahontas County$v$,$v$Randolph County$v$]::text[], $v$agent$v$, $v$Snowshoe Premier Realty, LLC$v$, $v$Zillow agent profile lists 'Vacation / Short-term Rentals' and 'Rentals' among his specialties; his brokerage bio adds he 'owns Mountaintop Condos, which manages more than 100 short-term rental properties at Snowshoe Mountain.'
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Brokerage site returns a Cloudflare 403 block to direct fetch; Zillow profile (showing the explicit specialty tag) was live-fetched and verified. Phone/email confirmed via crawled snippets.
Web: https://snowshoemtnhomes.com/
Source: https://www.zillow.com/profile/chrisdunavent$v$),
  ($v$Christel Plymale$v$, $v$Christel Plymale$v$, $v$christel@snowshoemtnhomes.com$v$, $v$(304) 704-7726$v$, $v$WV$v$, $v$Snowshoe Mountain, Pocahontas County, Randolph County$v$, array[$v$Snowshoe Mountain$v$,$v$Pocahontas County$v$,$v$Randolph County$v$]::text[], $v$agent$v$, $v$Snowshoe Premier Realty LLC$v$, $v$Brokerage bio states she 'serves as General Manager of Mountaintop Condos, where she is closely involved with the day-to-day operations of more than 100 vacation-rental properties at Snowshoe Mountain,' in addition to being a licensed WV real estate agent.
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: Her Zillow specialty tag field shows generic Buyer's/Listing Agent; the explicit vacation-rental-operations claim comes from bio text verified via matching crawled snippets of the brokerage site and her Zillow profile.
Web: https://snowshoemtnhomes.com/
Source: https://www.zillow.com/profile/christel93$v$),
  ($v$Jim Chittock$v$, $v$Jim Chittock$v$, null, $v$(202) 400-0522$v$, $v$WV$v$, $v$Berkeley Springs, Morgan County$v$, array[$v$Berkeley Springs$v$,$v$Morgan County$v$]::text[], $v$agent$v$, $v$Kesecker Realty, Inc.$v$, $v$His own site's page title and meta description explicitly brand him 'Berkeley Springs WV Realtor & Short-Term Rental Expert' and describe him as 'a 10-year Airbnb host who knows what it earns,' offering to help buy/sell 'a home, cabin or rental.'
No public email found: use the phone or the brokerage contact form.
Caveat: No email address published anywhere on his site (checked page source for mailto links — none present). Brokerage office number also in footer: Kesecker Realty, Inc., (304) 258-1492.
Web: https://jimchittock.com/
Source: https://jimchittock.com/$v$),
  ($v$Lauren Seaton$v$, $v$Lauren Seaton$v$, $v$lauren@laurenseatonhomes.com$v$, $v$(301) 955-6109$v$, $v$WV$v$, $v$Harpers Ferry, Jefferson County$v$, array[$v$Harpers Ferry$v$,$v$Jefferson County$v$]::text[], $v$agent$v$, $v$Charis Realty Group$v$, $v$Her own site states she offers 'a unique perspective as both a realtor and investor,' explaining her success with clients' 'investment properties stems from my own experience owning and managing long and short term rentals,' and directly references her own STR, 'The Blarney Estate,' in Harpers Ferry, WV.
Email was found on the source page when checked (Dec 2026).
Caveat: Site also lists a second contact number, (304) 239-0443. She markets herself as serving WV, VA, MD, so her practice spans the tri-state area around Harpers Ferry/Jefferson County rather than being exclusively WV-based.
Web: https://laurenseatonhomes.com/
Source: https://laurenseatonhomes.com/about/$v$),
  ($v$Sabrena Funk$v$, $v$Sabrena Funk$v$, null, $v$(304) 261-6020$v$, $v$WV$v$, $v$Berkeley Springs, Morgan County$v$, array[$v$Berkeley Springs$v$,$v$Morgan County$v$]::text[], $v$agent$v$, $v$Kesecker Realty, Inc.$v$, $v$Realtor.com profile lists her specialties as 'RESIDENTIAL • COMMERCIAL • LOTS & ACREAGE • WATERFRONT • VACATION HOMES • Buyer's agent • Seller's agent' — an explicit vacation-home specialty tag on her professional profile.
No public email found: use the phone or the brokerage contact form.
Caveat: Realtor.com does not publish an email address, only phone numbers (mobile and Kesecker Realty office (304) 258-1492). Third-party review site text describing her STR-specific client help was not used as the basis for inclusion since it is not from her own/brokerage/MLS/Realtor/Zillow page.
Web: http://www.keseckerrealtyinc.com/
Source: https://www.realtor.com/realestateagents/56c721d00fa4170100765e1f$v$),
  ($v$Andrew Ellett$v$, $v$Andrew Ellett$v$, $v$andrew.ellett@evrealestate.com$v$, $v$(307) 690-6155$v$, $v$WY$v$, $v$Jackson Hole, Teton County$v$, array[$v$Jackson Hole$v$,$v$Teton County$v$]::text[], $v$agent$v$, $v$Engel & Völkers Jackson Hole$v$, $v$Own brokerage profile: "His extensive experience in property management, short-term rental management, and income-producing property gives him a unique and powerful insight that few Realtors possess."
The source page could not be read by script, so the email is not machine-checked: confirm it before sending.
Caveat: License ID 11597. His own site (andrewellett.evrealestate.com/contact) lists a slightly different email, andrew.ellett@engelvoelkers.com; used the address shown on the evrealestate.com corporate advisor page.
Web: https://andrewellett.evrealestate.com/
Source: https://www.evrealestate.com/en/our-advisors/andrew-ellett/87554cfa-c873-4d11-bf10-5a78550333f0/87554cfa-c873-4d11-bf10-5a78550333f0$v$),
  ($v$John Parsons$v$, $v$John Parsons$v$, null, $v$(307) 272-9755$v$, $v$WY$v$, $v$Cody, Park County$v$, array[$v$Cody$v$,$v$Park County$v$]::text[], $v$agent$v$, $v$Rev Real Estate$v$, $v$Realtor.com bio: "With over two decades of comprehensive experience in the dynamic realm of real estate, I bring a wealth of expertise ranging from ground-up development to the strategic management of vacation rental and commercial properties."
No public email found: use the phone or the brokerage contact form.
Caveat: Office line (307) 586-2950 also listed on profile; no email published.
Source: https://www.realtor.com/realestateagents/673e76c2636e5165e3edc0b3$v$),
  ($v$Ronald (Ron) Miller$v$, $v$Ronald (Ron) Miller$v$, $v$ron@jacksonhole.net$v$, $v$307-733-4969$v$, $v$WY$v$, $v$Jackson Hole, Teton County$v$, array[$v$Jackson Hole$v$,$v$Teton County$v$]::text[], $v$agent$v$, $v$Jackson Hole Real Estate Company, LLC$v$, $v$Own brokerage site: "Ron has more than 20 years of experience in property management and Jackson Hole Real Estate Company, LLC has a dedicated team to manage vacation rental properties... Ron understands the investment opportunities in the Jackson Hole condominium markets well... [and] the benefits of owning vacation rental properties" for the short-term vacation rental market.
Email was found on the source page when checked (Dec 2026).
Caveat: Broker/owner; also owns Jackson Hole Reservations, LLC, a vacation lodging reservation company.
Web: https://www.jacksonholerr.com/
Source: https://www.jacksonholerr.com/about-us/Ronald-Miller$v$)
) as v(name, contact_name, contact_email, contact_phone, state, territories, markets, partner_role, brokerage, notes)
where not exists (select 1 from public.service_partners p where lower(p.name) = lower(v.name));
