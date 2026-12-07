# Spinel: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 6 November 2026 (two Wikipedia coordinate checks on 7 December 2026, after a usage-limit pause).
The structured data the import script reads is `spinel.json` next to this file (`GUIDE=spinel DRY_RUN=1 npm run guides:import` passes: "DRY RUN: nothing was saved.").

## Choices made for the guide

- **Pakistan = "yes".** Five independent sources place gem spinel in the Hunza Valley marbles: GIA G&G Fall 1982 (Gübelin), the Geological Survey of Pakistan's Information Release No. 77 (field study October 1972), GIA's 2010 localities table, Gemdat, and GIA's reference-collection record no. 33506. GIA G&G Spring 2015 also lists Pakistan among countries where blue spinel is mined.
- **Hunza vs. Nagar naming.** GIA 2010 lists "Hunza Valley: Ganesh, Hassanabad, Muchara Nala". Gemdat lists "Hunza District: Upper Hunza Valley" and "Nagar District: Ganish marbles" (Gemdat also files Aliabad under Nagar District on its ruby page). GSP and Gübelin speak only of the Hunza Valley around Karimabad (Baltit), Aliabad, Altit, Hassanabad and Muhammadabad. The guide keeps two rows: Hunza Valley (origin `hunza`) and Ganish/Ganesh (origin `nagar`), and states both filings without choosing.
- **No elevations in the guide.** The GSP report gives elevations (about 7,500–10,000 ft) but the scan is OCR-garbled, so they are left out. No production figures exist (GSP: no production record was available).
- **Activity.** Only Luc Yen (GemsWorld 2025: mining still produces) and Mahenge (GemsWorld 2025, JCK 2026) are marked active. Everything else is "unknown": no source I opened states current mining.
- **Treatment wording.** GIA (Spring 2026 Micro-World): most spinels are untreated; oiling is the most common treatment; heated spinels "on rare occasions". GIA Fall 2021: "spinel is rarely treated". Disagreement: IGS ("Is Spinel Expensive?") says spinel is not improved by heating, while GIA (2021, 2026) documents heating of pink to red spinel to darken color and improve clarity (about 950–1150 °C). The guide follows GIA.
- **Cobalt diffusion** rests on one source (GRS 2015) and is labeled "one documented case".
- **Birthstone (August)** is from GIA only; anniversary left empty (GIA has a heading with no content).
- **Prices: loose stones only** (coordinator rule). Ring and record results appear only in `priceFactors`, labeled "price includes the mount" or "record sale".
- **Not used:** Mahenge 2007 crystal weights other than the 52 kg one (Lotus gives two sets in one article); Luc Yen "exhausted" claims (dealer pages, snippet only); farmonaut / dealer price guides; Royal Collection Trust pages (403); Smithsonian Mahenge ring (403); Saeseaw et al. 2009 GIA Research News (timed out: title only, known via the 2026 lab note); flux-grown synthetic spinel named by Gemdat only (mentioned inside the synthetic entry); color-change spinel (no source opened: written as "not well documented").

## Price rows: how each range was set

All USD per carat, loose stones. Auction figures include buyer's premium; per-carat values are my own arithmetic (price ÷ carats).

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Red to purplish red, Myanmar, good, unheated, all sizes (about 2–9 ct), retail (auction) | $250–1,500 | Bonhams LA: 5.42 ct $1,625 = ~$300/ct (2018); 2.18 ct $535.50 = ~$246/ct, 3.48 ct $956.25 = ~$275/ct (2020); 4.79 ct $3,825 = ~$799/ct, 6.76 ct $10,200 = ~$1,509/ct (2021). Bonhams HK: 9.151 ct HK$46,080 ≈ US$5,900 at ~7.8 HKD/USD = ~$645/ct (2025). IGS Spinel Buying Guide uses "$500 per carat" as a lower-market example | Low | One auction house; IGS only supports the order of magnitude. All lots carry no-heat reports. |
| Hot pink to red, Tanzania (Mahenge), fine, 5–10 ct, wholesale | $4,500–20,000 | JCK Aug 2026 (GemGuide: fine 5–9.99 ct pink $4,500/ct, "often sell for much higher"; dealer sold 8.18 ct at about $9,000/ct); GemsWorld 2025 (top pink up to $20,000/ct) | Low | Two publications, but dealer/guide figures, not transactions I can see. |

**Left out of the table:** loose Tanzanian stones over 10 ct (Bonhams 25.77 ct $52,500 = ~$2,037/ct, 2018; 23.91 ct GIA unheated $100,075 = ~$4,186/ct, 2020; NGC blog: 18.17 ct Mahenge $630,375 = ~$34,700/ct, 2022, Bonhams page not found): too far apart for a range. Bonhams 2016 Burmese 4.14 ct $22,500 = ~$5,435/ct (single high result). Bonhams 1.79 ct lot 4148 (weight flagged inaccurate by Bonhams). Ring: Bonhams London 2021, 4.37 ct Burmese in a diamond ring £52,750 (mount). Records: Hope Spinel 50.13 ct brooch, ~$30,000/ct (2015); Christie's NY Dec 2024 Harry Winston earrings 22.42 + 21.87 ct, $2.23 million (JCK). Cobalt blue: no reliable public per-carat figure (GemsWorld 2025 gives none; dealer listings snippet only). Pakistan: no price data.

---

# Full notes (every claim with its URL)

All pages opened 2026-11-06 unless marked. "(snippet only, not opened)" = seen only in a search result, never used in the JSON.

Pages that blocked me: Royal Collection Trust (rct.uk, 403), Smithsonian naturalhistory.si.edu (403), doc.rero.ch Widmer 2015 (410), GIA Research News nr32209a and GIA ongoing-research spinel page (timeouts), Mindat (not tried; usually blocks).

## 1. Properties

- Formula MgAl2O4; RI 1.718; SG 3.60; Mohs 8; colors red, orange, pink, purple, blue, black; most valued bright red, cobalt blue, vivid pink and orange; August birthstone (with peridot and sardonyx); fine color rare above 5 ct; red spinel costs much less than ruby; 1783 separation from ruby (Romé de l'Isle); Black Prince's Ruby is a red spinel — GIA Spinel, https://www.gia.edu/spinel
- Singly refractive; cubic; octahedral crystals, fairly common; flattened twins give shallow gems; Cr gives red and pink (more Cr, stronger red); Fe + Cr gives orange and purple; Fe gives violet to blue; Co gives vibrant blue; shown stones from Sri Lanka and Myanmar — GIA Spinel Description, https://www.gia.edu/spinel-description
- Formula MgAl2O4; isometric, usually octahedra; Mohs 8; RI 1.710–1.735+ with anomalous double refraction noted; SG 3.54–3.70; dispersion 0.020; vitreous; cleavage indistinct; fracture conchoidal; fluorescence: red strong red, blue weak reddish or green; cobalt blue LW weak to moderate red; causes: Cr3+ pink to red, Co2+ + Fe2+ cobalt blue, Fe3+/Fe2+ bluish green, Cr3+ + Fe2+ violet to purple — Gemdat Spinel, https://www.gemdat.org/gem-3729.html
- RI ranges by origin: Mogok 1.715–1.719, Luc Yen 1.714–1.719, Kuh-i-Lal 1.712–1.713; SG 3.58–3.61; LW fluorescence inert to strong red — Malsy & Klemm, CHIMIA 2010, https://chimia.ch/chimia/article/download/2010_741/4201/14886
- Hunza plum-red: RI 1.715–1.720 (mean 1.716); SG 3.585–3.614 (mean 3.599); pale red glowed pink under SW and LW; plum-red inert SW, dull red LW — Gübelin, G&G Fall 1982, https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf (abstract page https://www.gia.edu/gems-gemology/fall-1982-gemstones-pakistan-gubelin)
- Hunza 3.43 ct vivid red-orange: isotropic, RI 1.717, SG 3.59, pleochroism none, vitreous, LW moderate red, SW very weak red — GIA collection 33506, https://www.gia.edu/doc/spinel-33506.pdf
- Toughness good; hardness 8 — GIA Spinel Care, https://www.gia.edu/spinel-care-cleaning [toughness: GIA only]
- Star: well-placed inclusions can produce a star — GIA Spinel Quality Factors, https://www.gia.edu/spinel-quality-factor [single source]
- Parting in larger crystals, fractures common in Hunza grains — GSP 1972 report (below) [single source]
- Cobalt absorbs about 20× more efficiently than Fe2+; more Fe/Co gives grayer blue — Chauviré et al., G&G Spring 2015, https://www.gia.edu/gems-gemology/spring-2015-blue-spinel-luc-yen-district-vietnam

## 2. Quality and color

- Red most desirable, then fine cobalt blue, then hot pink and vivid orange; violet, bluish purple, purple, lavender less in demand; finest red pure to slightly purplish red, medium to medium-dark; fine blue intense violet-blue to pure blue; eye-clean worth more; ovals and cushions; odd sizes to save weight; standard 6×4 and 7×5 mm in commercial goods; price rises steeply above 5 ct; matched sets rare; top 5 ct red ~ a tenth of equivalent ruby; pink often less than pink sapphire; Tajikistan 123.14 ct cut from 532 ct Pamir rough; Tanzania intense pink — GIA Quality Factors (above)
- Fine red is "a fraction" of ruby price; gray spinel prices risen steadily; spinel not improved by heating (conflicts with GIA); fracture filling rarely performed — IGS, Is Spinel Expensive? (updated 2025-10-22), https://www.gemsociety.org/article/is-spinel-expensive/
- Myanmar top stones over $20,000/ct; "$500 per carat stone" vs "$15,000 per carat specimen"; Tanzania a newer source of neon colors; "Synthetic spinels flood the market" — IGS Spinel Buying Guide (updated 2025-06-17), https://www.gemsociety.org/article/spinel-buying-guide/

## 3. Localities

General
- GIA 2010 table (spinel rows): Kenya (Coast: Rukanga); Madagascar (Fianarantsoa: Ilakaka); Tanzania (Arusha: Komolo; Morogoro: Mahenge, Chipa, Epanko, Kituti, Matombo, Mbarabanga, Mvuha, Uluguru Mts; Mtwara: Lumesule River; Ruvuma: Tunduru, Mtetesi, Muhuwesi rivers — row layout in the text extraction is uneven); Afghanistan (no locality given, Hammer 2003b); China (Yunnan: Ailaoshan, Jinping, Yuanjiang, Yuxi); India (Orissa; Tamil Nadu: Kangayam, Karur); Laos (Bokeo: Ban Huayxai); Myanmar (Kachin: Nanyaseik; Kayah: Hsataw; Mandalay: Mogok); **Pakistan (Gilgit-Baltistan, Hunza Valley: Ganesh, Hassanabad, Muchara Nala; Blauwet pers. comm. 2009, Hammer 2004a)**; Sri Lanka (Central: Elahera; Sabaragamuwa: Balangoda, Eheliyagoda, Embilipitiya, Kuruwita, Rakwana, Ratnapura; Southern: Kataragama; Uva: Okkampitiya; Western: Kiriella, Horana); Tajikistan (Kuhistoni-Badakhshon, Pamir: Kuh-i-Lal); Vietnam (Nghe An: Qui Chau; Yen Bai: An Phu, Luc Yen, Tan Huong, Thac Ba, Truc Loc); Mexico (Nayarit: Acaponeta) — https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf
- Gemdat significant localities: Pakistan (Hunza District: Upper Hunza Valley; Nagar District: Ganish marbles); Myanmar (Namyazeik; long Mogok list; Kyaukpazat); Tajikistan (Kukh-i-Lal; Lyangar); Sri Lanka (Elahera; Balangoda, Rakwana, Ratnapura; Badulla); Vietnam (Luc Yen, An Phu); Tanzania (Mahenge: Chipa, Ipanko, Ketuti, Mbarabanga; Tunduru); Madagascar (Betroka pleonaste; Ilakaka); others incl. Afghanistan (Jegdalek), Cambodia (Pailin), Thailand, Russia, China, USA — Gemdat (above)
- Most important findings: Sri Lanka, Myanmar, Afghanistan, Vietnam, Tajikistan, Madagascar, Tanzania, China; Mogok, Luc Yen, Kuh-i-Lal formed with the Himalayan belt; Luc Yen ruby found 1983, mining from 1988, spinel reported since; Vietnamese pure red rare; Kuh-i-Lal source of "balas rubies", pale rose; origin separable by trace elements — Malsy & Klemm 2010
- Blue spinel mined in Sri Lanka, Tanzania, Myanmar, Pakistan, Vietnam; Luc Yen and Quy Chau found end of 1980s; Luc Yen vivid blue since 2000s; marble layer >500 m; Co-bearing fluids; Bai Gou crystals often to 10 ct; many deposits rarely >1 ct — Chauviré et al. 2015
- Luc Yen still produces red and pink; Vietnamese cobalt extremely scarce; Mahenge cobalt-bearing blue discovered 2022, more iron, darker; Tanzanian supply of bright pink consistent; prices stabilized — GemsWorld 2025 p.46, https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2025/46
- Mahenge: summer (August) 2007 giant red crystals at Ipanko ("Joel Box"), largest 52 kg (other weights differ within the article); marble with apatite and clinohumite; clean faceted reds 10–nearly 50 ct; fine goods >US$10,000/ct — Hughes & Pardieu, Lotus Gemology (Oct 2007), https://www.lotusgemology.com/resources/articles/147-downtown-gem-hunting-in-tanzania
- August 2007 Ipanko find, ~54 kg pocket recalled by a dealer; Mahenge known for spinel and ruby since the mid-1970s (C. Smith); colors pastel to hot pink and reddish orange — JCK, S. Cooley, Aug 2026, https://www.jckonline.com/editorial-article/tanzanian-mahenge-pink-spinel/

PAKISTAN
- Hunza Valley spinel and corundum in marble beds within gneiss and mica schist; outcrops near Altiabad and Karimabad (formerly Hunza and Baltit); spinel:corundum about 1:10 (Burma 5:1); Hunza spinels surpass corundum in size, some 5 cm or more, often euhedral; colors red, brownish red, plum-red, lilac, violet, blue; Cr/Fe for reds, Fe mainly for blue (analysis table includes "cornflower blue"); inclusions amphibole, rutile, dolomite, apatite; deposits geologically very similar to Burma; mined by hand, drills and blasting; Gemstone Corporation of Pakistan involved — Gübelin 1982
- GSP Information Release No. 77 (G. S. Alam and M. R. Cheema, per OCR; field study October 1972; date on scan reads like March 1974): gem-quality spinel in the Baltit (Hunza) area; 12-mile arcuate belt between Hassanabad Nala and Muhammadabad, right bank of the Hunza River; five showings: Saeed Kutsbull, Bajoring, Aliabad, Murang & Dagan Das (Altit), Muhammadabad; red and blue shades (pink, purple, dark red, bluish red, bluish grey); WPIDC (1971) had called the blue ones "sapphire", GSP says all are spinel; octahedra 1 mm to rarely 5 cm; host coarse crystalline limestone/marble of the Darkot group with phlogopite, pyrite, haematite, actinolite; discovered in the 1960s near Muhammadabad by locals; leased to Hunza Mining Corporation; no production record; elevations stated about 7,500–10,000 ft (OCR-garbled, not used) — https://gsp.gov.pk/wp-content/uploads/2026/02/Hunza-Spinal-Ruby-Spinal-deposits-Hunza-state-Gilgit-Agency-Pakistan.pdf
- Upper Hunza Valley (Hunza District): ruby- and spinel-bearing marbles in 1–10 m layers with schists and gneisses near Karimabad and Altiabad; pink, red, violet and blue transparent spinel (citing Kievlenko 2003) — Gemdat, https://www.gemdat.org/loc-8339.html
- Aliabad marbles filed under Nagar District (ruby only listed) — Gemdat, https://gemdat.org/loc-7058.html (naming note only; not cited in JSON)
- GIA collection 3.43 ct red-orange, Hunza Valley, Gilgit-Baltistan — GIA 33506
- Not found: any recent G&G article dedicated to Hunza spinel; GSP potential map (snippet only, not opened: https://gsp.gov.pk/gb-map/ruby-potential-map-of-gb); Pakistani newspapers (not searched, out of time).

## 4. Treatments

- Most spinels at labs untreated; oiling most common; heated on rare occasions; heated Tanzanian red with glassy healed fissures and melted channels — E. B. Hughes, G&G Spring 2026, https://www.gia.edu/gems-gemology/spring-2026-microworld-evidence-of-heat-treatment-in-spinel
- 3.37 ct purplish red submitted as ruby, natural heated spinel: PL peak 687.5 nm, FWHM 4.10 nm vs unheated reference 685.5 nm / 0.88 nm; glass filler in cavities (Raman); heating less common than in ruby; microscope alone insufficient for clean stones; cites Saeseaw et al. 2009 — Lai & Cooper, G&G Summer 2026, https://www.gia.edu/gems-gemology/summer-2026-lab-notes-heat-treated-spinel
- "spinel is rarely treated"; pink-red heated ~950–1150 °C to darken and improve clarity; blue/violet heated 600–1000 °C: violet little change, Fe-blue grayer at 800–900 °C; Cr PL peak broadens — Soonthorntantikul et al., G&G Fall 2021, https://www.gia.edu/gems-gemology/fall-2021-gemnews-spectroscopic-low-temp-heated-spinel
- Cobalt diffusion + heat on light grayish-blue spinel; blue rim ~300 µm; PL shows heating above 700 °C (normal-to-inverse structure) — GRS, May 2015, https://www.gemresearch.ch/news/2015/05/22/grs-alert-new-spinel-treatment-discovered-involving-heat-and-cobalt-diffusion [single source]
- Heat treatment stable under normal wear; fracture filling rare, fillers can alter; high heat can fade some colors — GIA Care
- Gemdat: early heating experiments (colors change above ~900–1000 °C); red can be heated to remove brown; triplets imitate emerald, ruby, tanzanite — Gemdat

## 5. Synthetics and look-alikes

- Synthetic spinel produced commercially by flame fusion since 1908; used to imitate many gems — Malsy & Klemm 2010
- Verneuil (flame fusion) and flux synthetics described with identifying inclusions and fluorescence — Gemdat [flux: Gemdat only]
- Synthetic spinel widely used as an imitation; spinel long confused with ruby and sapphire — GIA History and Lore, https://www.gia.edu/spinel-history-lore

## 6. Care

- Warm soapy water always safe; ultrasonic and steam usually safe except with fractures or inclusions; stable to light and chemicals; high heat can fade some colors; filled stones soapy water or damp cloth only — GIA Care

## 7. History (folklore and famous stones)

- Black Prince's Ruby: crimson-red, in the Imperial State Crown, probably mined in the mountains of Afghanistan; Spanish records 14th century; Edward, Prince of Wales received it 1367; Timur Ruby over 350 ct with Persian inscriptions; "balas rubies" from central/SE Asian mines, spoils of war; Noor Jahan spinel at the Field Museum ("light of the universe") — GIA History and Lore
- Black Prince's Ruby: about 170 ct cabochon, above Cullinan II; 1521 "great balas ruby"; Victoria 1838 crown; remade 1937 (some details flagged on the page) — Wikipedia, https://en.wikipedia.org/wiki/Black_Prince%27s_Ruby
- Timur Ruby: 352.54 ct polished red spinel; inscriptions of Jahangir, Shah Jahan, Farrukhsiyar, Nader Shah, Ahmad Shah Durrani; taken 1849; Great Exhibition and reclassified 1851; Garrard necklace 1853; 1996 research: never owned by Timur — Wikipedia, https://en.wikipedia.org/wiki/Timur_Ruby
- RCT says the Black Prince's Ruby is "in fact a large spinel" and the Timur Ruby necklace came from Lahore in 1849 (snippet only, not opened: rct.uk 403)
- Names: balagius/balassi linked to Badakhshan; spinel from Latin spinella or Greek "spark" (possibly) — Malsy & Klemm 2010
- Hope Spinel: 50.13 ct in a 19th-century brooch, $1.5 million (~$30,000/ct) Sept 2015, record per carat; previous record $16,000/ct (2013); SSEF: ancient mines — National Jeweler, M. Graff, 2016, https://www.nationaljeweler.com/articles/8058-the-hope-raises-the-auction-bar-for-spinel

## 8. Prices (raw)

- Bonhams lots (all opened 2026-11-06): 24619/4298 5.42 ct Burma purplish red AGL no treatment $1,625; 24619/4306 25.77 ct Tanzania deep red rose $52,500; 24619/4304 4.26 ct Mogok, est. $28,000–32,000, result not shown; 23475/243 4.14 ct Burma AGL $22,500 (2016); 26150/1335 2.18 ct Mogok Lotus no heat $535.50; 26150/1337 3.48 ct Burma GFCO no heat $956.25 (Oct 2020); 26081/380 23.91 ct Tanzania GIA no heat $100,075 (Aug 2020); 27119/4163 4.79 ct Mogok AGGL $3,825; 27119/4148 1.79 ct (weight flagged inaccurate) $3,187.50; 26880/2092 6.76 ct Burma GIA no heat $10,200 (Dec 2021); 26880/2089 4.05 ct Mahenge hot pink, est. $9,000–11,000, no result shown; 26788/119 4.37 ct Burma ring £52,750 (London Sept 2021); 31143/532 9.151 ct Burma untreated (Bellerophon) HK$46,080 (Hong Kong 2025)
- NGC blog (R. Genis, May 18, 2022): 18.17 ct Mahenge red sold at Bonhams May 17, 2022, $630,375 (~$35,000/ct), AGL origin report — https://preciousgemstones.com/blog/1817-mahenge-tanzania-red-spinel-sold-630375-or-almost-35000-carat
- GemsWorld 2025: top pink up to $20,000/ct; a cutter: red bought ~35 years ago ~$100/ct, now ~$15,000–20,000/ct; large cobalt "exceptionally high", no figure
- JCK 2026: GemGuide fine 5–9.99 ct pink $4,500/ct; dealer 8.18 ct ~$9,000/ct; Christie's Dec 2024 earrings 22.42 + 21.87 ct $2.23 million
- Dealer cobalt listings $600–15,101/ct and a JNA note "Mahenge cobalt from US$3,000" (snippet only, not opened; JNA page hit a tool limit)

## Sources list

| # | Title | Publisher | URL | Accessed | Page date |
|---|---|---|---|---|---|
| 1 | Spinel (Gem Encyclopedia) | GIA | https://www.gia.edu/spinel | 2026-11-06 | n/a |
| 2 | Spinel Description | GIA | https://www.gia.edu/spinel-description | 2026-11-06 | n/a |
| 3 | Spinel Quality Factors | GIA | https://www.gia.edu/spinel-quality-factor | 2026-11-06 | n/a |
| 4 | Spinel History and Lore | GIA | https://www.gia.edu/spinel-history-lore | 2026-11-06 | n/a |
| 5 | Spinel Care and Cleaning | GIA | https://www.gia.edu/spinel-care-cleaning | 2026-11-06 | n/a |
| 6 | Localities 2000–2010 data depository | GIA G&G | https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf | 2026-11-06 | Fall 2010 |
| 7 | Gemstones of Pakistan (Gübelin), PDF | GIA G&G | https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf | 2026-11-06 | Fall 1982 |
| 8 | Gübelin collection 33506 | GIA | https://www.gia.edu/doc/spinel-33506.pdf | 2026-11-06 | 2010 |
| 9 | Blue spinel from Luc Yen | GIA G&G | https://www.gia.edu/gems-gemology/spring-2015-blue-spinel-luc-yen-district-vietnam | 2026-11-06 | Spring 2015 |
| 10 | Low-temperature heated blue to violet spinel | GIA G&G | https://www.gia.edu/gems-gemology/fall-2021-gemnews-spectroscopic-low-temp-heated-spinel | 2026-11-06 | Fall 2021 |
| 11 | Heat-treated red spinel | GIA G&G | https://www.gia.edu/gems-gemology/summer-2026-lab-notes-heat-treated-spinel | 2026-11-06 | Summer 2026 |
| 12 | Evidence of heat treatment in spinel | GIA G&G | https://www.gia.edu/gems-gemology/spring-2026-microworld-evidence-of-heat-treatment-in-spinel | 2026-11-06 | Spring 2026 |
| 13 | Hunza spinel deposits, Info Release 77 | Geological Survey of Pakistan | https://gsp.gov.pk/wp-content/uploads/2026/02/Hunza-Spinal-Ruby-Spinal-deposits-Hunza-state-Gilgit-Agency-Pakistan.pdf | 2026-11-06 | study Oct 1972 |
| 14 | Spinel | Gemdat | https://www.gemdat.org/gem-3729.html | 2026-11-06 | n/a |
| 15 | Upper Hunza Valley | Gemdat | https://www.gemdat.org/loc-8339.html | 2026-11-06 | n/a |
| 16 | Aliabad marbles | Gemdat | https://gemdat.org/loc-7058.html | 2026-11-06 | n/a |
| 17 | Distinction of gem spinels (Malsy & Klemm) | CHIMIA | https://chimia.ch/chimia/article/download/2010_741/4201/14886 | 2026-11-06 | 2010 |
| 18 | GRS Alert: cobalt diffusion | GRS | https://www.gemresearch.ch/news/2015/05/22/grs-alert-new-spinel-treatment-discovered-involving-heat-and-cobalt-diffusion | 2026-11-06 | 2015-05-22 |
| 19 | Downtown: gem hunting in Tanzania | Lotus Gemology | https://www.lotusgemology.com/resources/articles/147-downtown-gem-hunting-in-tanzania | 2026-11-06 | 2007-10-01 |
| 20 | Is Spinel Expensive? | IGS | https://www.gemsociety.org/article/is-spinel-expensive/ | 2026-11-06 | updated 2025-10-22 |
| 21 | Spinel Buying Guide | IGS | https://www.gemsociety.org/article/spinel-buying-guide/ | 2026-11-06 | updated 2025-06-17 |
| 22 | Mahenge pink spinels (Cooley) | JCK | https://www.jckonline.com/editorial-article/tanzanian-mahenge-pink-spinel/ | 2026-11-06 | 2026-08-19 |
| 23 | GemsWorld 2025 p.46 | JNA | https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2025/46 | 2026-11-06 | 2025 |
| 24 | The Hope raises the auction bar for spinel | National Jeweler | https://www.nationaljeweler.com/articles/8058-the-hope-raises-the-auction-bar-for-spinel | 2026-11-06 | 2016-03-30 |
| 25 | 18.17 Mahenge red spinel sold | NGC / preciousgemstones.com | https://preciousgemstones.com/blog/1817-mahenge-tanzania-red-spinel-sold-630375-or-almost-35000-carat | 2026-11-06 | 2022-05-18 |
| 26 | Bonhams lots (see section 8) | Bonhams | https://www.bonhams.com/auction/24619/lot/4298/purplish-red-spinel and others in section 8 | 2026-11-06 | 2016–2025 |
| 27 | Black Prince's Ruby | Wikipedia | https://en.wikipedia.org/wiki/Black_Prince%27s_Ruby | 2026-11-06 | n/a |
| 28 | Timur Ruby | Wikipedia | https://en.wikipedia.org/wiki/Timur_Ruby | 2026-11-06 | n/a |
| 29 | Geography of Tajikistan (39°N 71°E) | Wikipedia | https://en.wikipedia.org/wiki/Geography_of_Tajikistan | 2026-12-07 | n/a |
| 30 | Geography of Vietnam (16°N 108°E) | Wikipedia | https://en.wikipedia.org/wiki/Geography_of_Vietnam | 2026-12-07 | n/a |

Map coordinates for Myanmar, Mogok, Sri Lanka, Tanzania, Madagascar and Afghanistan are copied from the ruby and aquamarine files (same Wikipedia sources).

## Gaps / could not verify

1. No recent Gems & Gemology study of Hunza spinel; Pakistani newspapers and the GSP ruby-potential map not checked. GSP report date and authors read from an OCR scan.
2. Hunza vs. Nagar district filing for Ganish and Aliabad: sources differ (see Choices).
3. Cobalt-blue prices: no reliable public per-carat data. Sri Lankan cobalt spinel rests on GRS only.
4. Saeseaw et al. 2009 (GIA heated-spinel criteria): not opened (timeout). SSEF statement on heated spinel not found.
5. Royal Collection Trust pages (403): crown and Timur facts rest on GIA plus Wikipedia.
6. Mahenge crystal weights differ inside the Lotus article; only "about 52 kg" used.
7. Black spinel and color-change spinel: thin sourcing.
8. Burmese red price row rests on one auction house plus an IGS example figure.

## Lead's check (7 December 2026)

Re-opened JCK (Aug 2026: GemGuide $4,500/ct for fine 5–9.99 ct pink spinel, not origin-specific; Vissot's 8.18 ct vivid pink Mahenge at about $9,000/ct), GemsWorld 2025 p. 46 (Leong: top pink up to $20,000/ct, not origin-specific), GIA G&G Spring 2026 Micro-World ("Oiling is the most common treatment, but heated spinels are observed on rare occasions"; most lab spinels untreated) and the GRS 2015 alert (cobalt-diffused blue spinel from a Beruwala, Sri Lanka market) — confirmed. The second price row was relabeled "Fine pink, any origin (incl. Mahenge)", because two of its three figures are not Mahenge-specific.
