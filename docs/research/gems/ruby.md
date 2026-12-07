# Ruby: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 6 November 2026.
The guide text in the admin is written from these notes, in our own words. The structured data the import script reads is `ruby.json` next to this file (`GUIDE=ruby npm run guides:import`).

## Choices made for the guide

- **Gem and types.** The guide belongs to the `ruby` node (under Corundum). The tree's only ruby type is `star-ruby`, which is linked. Two further categories are added with a swatch color because sources support them: **"Pigeon's blood" (a laboratory color term)** and **ruby crystals in marble** (the specimen material Hunza is known for). Swatch hexes: the pigeon's blood hex #A50F2B is the one already chosen in `docs/research/colors.json`; the marble crystal swatch uses the project's ruby gem color #9B1B30. These are our display choices, not source facts.
- **Pigeon's blood is shown as a disagreement, not a definition.** SSEF and Gübelin (harmonized 1 November 2015) accept only untreated stones. GRS accepts heated stones without heating residues. GIT accepts "conventional" heating. SSEF itself says no international standard exists, and the LMHC has no information sheet for the term (its list of sheets was opened). The guide names the lab and says the term means what that lab says it means.
- **Hunza or Nagar.** Gübelin (GIA G&G 1982) places the workings in the Hunza Valley around Aliabad and Karimabad. GIA's 2010 locality table lists Hunza Valley sites (Ahmedabad, Bajouri, Ganesh, Hachindar, Hassanabad). Gemdat files the "Aliabad marbles" under **Nagar District**. The Geological Survey of Pakistan says mining centres are spread over "Hunza and Nagar Valleys". Mindat returned HTTP 403, so its page could not be read. The guide gives both district names and says that the sources file the same marble belt differently. "Ganish" appears as "Ganesh" in GIA's table.
- **Pakistan claims kept:** Hunza marble ruby (4 sources), Aliabad under Nagar District (Gemdat; GSP names Nagar Valley as a mining area), Nangimali in the Neelum Valley of Azad Jammu and Kashmir (GIA 2010, Garnier et al. 2004, Gemdat). **Left out of the table:** Basha Valley (Bisil), named only in GIA's 2010 table; Batakundi (Kaghan Valley), which sits on a page break in that table and may belong to the ruby or the sapphire row. Production (about 0.1 million carats of rough, 1979–1994) and size/grade shares come only from the GSP map sheet, so the guide attributes them to GSP. No elevations or "best source" claims are made. Gübelin's 1982 remark that many Hunza rubies compare favorably with fine Burmese stones is given as his view, with the caveat (also his) that most crystals are fractured and cut as cabochons.
- **Localities with one source are left out:** Tajikistan (Murgab), India, Nepal (Ganesh Himal), Russia, China (all GIA 2010 only).
- **Treatment wording.** Disclosure terms are quoted from the LMHC information sheets (opened, May 2025 and Feb 2023 versions), which GIA, SSEF, Gübelin, GIT, CGL, DSEF and CISGEM all sign. SSEF's own report wording is seen in auction catalogues that quote SSEF reports ("no indications of heating"; "indication of heating and minor residue in healed fissures").
- **Prevalence labels.** Heating "common" (GIA: assume a ruby is heated; IGS the same). Glass filling "common" (GIA lab: glass-filled natural rubies are common in its experience). Flux healing, diffusion and dye are marked "not well documented" for frequency, because no source gives a share for ruby.
- **Origin premium.** No source states a percentage premium for Burmese over Mozambican ruby. The guide says only what the auction results opened here show, and that this is a small sample. "Unheated premium" is stated as a fact (GIA FAQ; Hughes & Vertriest, G&G 2022; Sotheby's 2026) with no percentage: the only percentages found (30% to 300%) come from dealer blogs that disagree, and are not used.
- **Not used:** dealer price guides (all unsourced and contradictory); the Heritage 11.88 ct heated Mozambique result (page returned 403, snippet only); the Rosser Reeves star ruby's Sri Lankan origin (Wikipedia only; a dealer snippet says Burma); the De Long star ruby (IGS only); the "Timur Ruby" (GIA spinel page names it without saying what it is).

## Price rows: how each range was set

**Rebuilt 7 December 2026 at the coordinator's request: loose (unmounted) stones only.** A ring or necklace price includes diamonds, metal and maker, so it cannot give a per-carat figure for the ruby. Ring results and record sales are now context in `priceFactors`, clearly labeled.

All USD per carat, retail (auction results count as retail). Per-carat figures are my own arithmetic (price ÷ weight). Bonhams states "inc. premium"; Phillips pages do not say whether premium is included and do not state the sale date (codes NY060622 and NY060123; the NY060123 auction page gives Tuesday, 13 June 2023).

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Unheated, Burma, fine, 1–3 ct, loose | $5,000–75,000 | Phillips New York NY060622: lot 131, 1.26 ct, SSEF 125625 Burma no heat, $9,450 (≈$7,500/ct); lot 132, 2.03 ct, SSEF 125624 Burma no heat, minor oil in fissures, $10,710 (≈$5,280/ct); lot 133, 2.72 ct, SSEF 125627 Burma no heat, $22,680 (≈$8,340/ct); lot 134, 1.92 ct, SSEF 125623 Burma no heat, "pigeon blood", $42,840 (≈$22,310/ct); lot 135, 2.07 ct, SSEF 125626 Burma no heat, $35,280 (≈$17,040/ct). Phillips New York NY060123 (13 June 2023): lot 17, 1.507 ct, SSEF 126760 Burma no heat, "pigeon blood red", $38,100 (≈$25,280/ct); lot 18, 1.089 ct, SSEF 125790 Burma no heat, "pigeon blood red", $17,780 (≈$16,330/ct). Bonhams New York, 4 Dec 2023, lot 260: 2.22 ct, AGL Burma no heat, US$165,600 inc. premium (≈$74,600/ct) | Medium | Eight loose results from two independent houses. The spread is wide: the SSEF "pigeon blood" stones sit at $16,000–25,000/ct at Phillips; the Bonhams stone is an outlier at the top. |

Phillips lot URLs: https://www.phillips.com/detail/178627 , /178625 , /178549 , /178626 , /178624 (NY060622); https://www.phillips.com/detail/185423 , /185425 (NY060123). All opened 2026-12-07.

**No rows for:** loose heated ruby, loose Mozambican ruby, glass-filled ruby, Pakistani ruby, other sizes. Searches of Bonhams, Phillips, Sotheby's and Christie's found no loose results with a visible realized price for these. Sotheby's lot 962 (1.29 ct unmounted, AGL Burma no heat, Geneva, May 2025, est. CHF 8,500–17,000) hides the result behind login: https://www.sothebys.com/en/buy/auction/2025/fine-jewellery-ge2512/unmounted-ruby-2 . Christie's online lot (3.987 ct unmounted, SSEF 130919 Burma no heat, "Pigeon Blood") shows no result: https://onlineonly.christies.com.cn/s/jewels-online-geneva-edit-including-important-private-collection-gold/unmounted-ruby-251/201871 . Heritage returns 403. A Phillips 2.57 ct heated Thai lot ($4,410, NY060522 lot 214) was sold mounted in a ring, so it is not used. Bonhams online loose rubies at US$217.60 and US$243.20 (lots 33 and 39, sale 29690) had no weight or report in the snippet (snippet only, not opened).

**Moved to priceFactors as context:** the eight ring results (labeled "price includes the mount") and the record sales Sunrise Ruby and the 24.70 ct ring (labeled "record sale, not a market range"), plus Estrela de Fura.

**Earlier ring-based table (superseded):** rows for Burma 1–3 ct and 3–5 ct, Mozambique 3–5 ct, heated 5–10 ct and records were built from rings and are withdrawn. Their figures remain in section 10 below for reference.


---

# Full notes (every claim with its URL)

Compiled 2026-11-06. Every bullet names the page I actually opened, unless it is marked "(snippet only, not opened)". Claims are paraphrased. "[single source]" marks a key fact confirmed by one source only.

Pages that blocked me: Mindat loc-7058 (HTTP 403), Heritage Auctions (403), Gübelin press release on harmonization (404; the same press release is reproduced in the SSEF 2017 slides, which I opened), GIA "case of mistaken identity" article (timed out twice). The GIA 2010 localities PDF, the GIA 1982 Gübelin PDF, the Garnier 2004 PDF, the GSP map sheet, the SSEF 2017 slides and the LMHC sheets were downloaded and read as text with pdftotext.

## 1. Properties

- Ruby is the red variety of corundum, Al2O3; RI 1.762–1.770; birefringence 0.008–0.010; SG 4.00 (±0.05); Mohs 9 — Source: Ruby (Gem Encyclopedia), GIA, https://www.gia.edu/ruby (accessed 2026-11-06)
- Gemdat: Al2O3, trigonal, Mohs 9, RI 1.762–1.778, birefringence 0.008, SG 3.97–4.05, dispersion 0.018; luster subadamantine to vitreous, pearly on parting surfaces; no cleavage; fracture conchoidal, splintery; pleochroism strong, purplish red to orangy red; fluorescence SW inert to strong red, LW moderate to strong red; color from Cr3+ with minor V3+ and Fe3+ — Source: Ruby, Gemdat.org, https://www.gemdat.org/gem-3473.html (accessed 2026-11-06)
- IGS: RI 1.757–1.779 (usually 1.760, 1.768), uniaxial negative; birefringence 0.008–0.009; SG 3.99–4.1, usually near 4; hardness 9; no cleavage; conchoidal fracture; pleochroism strong purplish red/orangey red; dispersion 0.018; luster vitreous to adamantine; phenomenon asterism — Source: Ruby Value, Price, and Jewelry Information, International Gem Society, https://www.gemsociety.org/article/ruby-jewelry-and-gemstone-information/ (accessed 2026-11-06; updated April 7, 2025)
- Hunza ruby measured by Gübelin: nε 1.762, nω 1.770, birefringence 0.008; density of clean material 3.995 ± 0.005; dichroism purplish red (parallel to c) and orange-red (perpendicular) — Source: Gemstones of Pakistan: Emerald, Ruby, and Spinel (E. Gübelin), Gems & Gemology Fall 1982, GIA, https://gia.edu/gems-gemology/fall-1982-gemstones-pakistan-gubelin and PDF https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf (accessed 2026-11-06)
- Toughness excellent; no cleavage; stable under normal wear to heat, light and common chemicals — Source: Ruby Care and Cleaning, GIA, https://www.gia.edu/ruby-care-cleaning (accessed 2026-11-06) [toughness: GIA only]
- Parting: Gübelin describes "parting planes" and polysynthetic twin planes in Hunza ruby (GIA 1982); Gemdat notes pearly luster on parting surfaces (2 sources)
- Pleochroism: GIA quality factors says red to purplish red in one direction and orangy red in another; cutters orient the table to reduce the orangy red — Source: Ruby Quality Factors, GIA, https://www.gia.edu/ruby-quality-factor (accessed 2026-11-06). Same pair in Gemdat and IGS (3 sources)
- Color cause: chromium (GIA /ruby, GIA description, Gemdat). "The more chromium, the stronger the red" — Source: Ruby Description, GIA, https://www.gia.edu/ruby-description (accessed 2026-11-06). Hughes & Vertriest: color "determined nearly exclusively by the Cr3+ chromophore", absorption bands near 400 and 560 nm — Source: A Canary in the Ruby Mine: Low-Temperature Heat Treatment Experiments on Burmese Ruby (E. B. Hughes and W. Vertriest), G&G Winter 2022, GIA, https://gia.edu/gems-gemology/winter-2022-burmese-ruby (accessed 2026-11-06)
- Fluorescence: chromium causes red fluorescence, which intensifies color in daylight (GIA /ruby; GIA description). Marble-hosted rubies are low in iron, often intense red and fluoresce red; basalt-hosted rubies have more iron, can be darker, and the iron can mask fluorescence (GIA description). High iron and magnesium give weak or no fluorescence (Hughes & Vertriest 2022). IGS by origin: Myanmar intense red (LW, SW, X-ray), Thailand weak red LW, weak or none SW; Sri Lanka strong orange-red LW; synthetics strong orange/red (IGS ruby). IGS says fluorescence is not diagnostic of origin
- The first laser (1960) used ruby's red fluorescence — Source: GIA /ruby [single source]
- Typical inclusions: rutile silk (GIA quality factors; Gemdat; Hughes 2022: dense silk a hallmark of Mogok). Intact silk shows the stone was not heated to very high temperatures, though lower-temperature heating may still have happened (GIA quality factors)
- Crystal habit: most often a flat tabular hexagon; some sources yield elongated crystals; ovals and cushions are the commonest cuts (GIA quality factors)

## 2. Basics: ruby and pink sapphire

- Ruby and sapphire are both corundum; pure corundum is colorless and trace elements give the colors (GIA /ruby; GIA description)
- Ruby vs pink sapphire: the boundary is debated. GIA's masterstones use the principle that red must be the dominant hue. Historically "ruby" included some shades that are technically pink; in Sri Lanka pink was always considered ruby, while many consuming countries call it pink sapphire. Pink sapphire sells at more competitive prices. Too light a color may make a stone pink sapphire — Source: GIA quality factors
- IGS: ruby needs a medium to medium-dark red tone; lighter red stones are pink sapphire; gemologists do not agree on the exact line — Source: IGS ruby (2 sources agree there is no fixed line)
- LMHC wording for corundum reports uses "ruby" or "sapphire" (with a color for non-blue sapphire) as the variety — Source: LMHC Information Sheet #7, https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_7_V6_2023.pdf (accessed 2026-11-06; version 6, February 2023)
- Birthstone July; 15th and 40th anniversaries — Source: GIA /ruby. July also in GIA history and lore — Source: Ruby History and Lore, GIA, https://www.gia.edu/ruby-history-lore (accessed 2026-11-06). Anniversaries: GIA only.
- Color value: the finest ruby is "pure, vibrant red to slightly purplish red"; orange or purple overtones are valued less; too dark loses brightness (GIA quality factors; GIA /ruby)
- Value: ruby can command the highest per-carat price of any colored stone; fine rubies over 1 ct are very rare; price per carat rises sharply with size (GIA /ruby; GIA quality factors)

## 3. "Pigeon's blood" and other lab color terms

- SSEF: uses "pigeon blood red" only for untreated rubies with strong, "vivid" red saturation, little or no purplish tint, strong LW fluorescence from high chromium and low iron, absence of zoning face-up, no window, few visible inclusions, vivid internal reflections; assessed against mastersets; stones with orange-filled fissures excluded; "no international standard has been established" — Source: Colour terms, SSEF, https://www.ssef.ch/colour-terms/ (accessed 2026-11-06)
- SSEF and Gübelin Gem Lab issued a joint press release on 1 November 2015 harmonizing "pigeon blood red" and "royal blue"; both use the terms only for stones that are untreated, strongly saturated, chemically and spectroscopically suitable and of fine quality. The slides call these trade terms, not scientifically defined, with "so far no international standard". They quote Gordon (1888) on Mogok pigeon's blood and Hughes (1997) on the Burmese term "ko-twe" — Source: Pigeon blood red & Royal blue: Working towards an international standard (M. S. Krzemnicki), SSEF, GAHK seminar March 2017, https://www.ssef.ch/wp-content/uploads/2018/01/SSEF_Pigeonblood_Royalblue_Criteria_2017_HK.pdf (accessed 2026-11-06)
- Gübelin: pigeon blood red needs intense, saturated, even red with no modifier beyond a minute purplish tint; strong UV fluorescence from high Cr and low Fe; "Any treatment, including heating or fissure filling, disqualifies a ruby"; historically Mogok, now not limited to Mogok (Mong Hsu and others can show it); most non-Burmese rubies are higher in iron and fail; size not a criterion. "Crimson red": same ideal color but little or no SW fluorescence; untreated only — Source: Gemstone colour terms, Gübelin Gem Lab, https://www.gubelingemlab.com/en/gemstonecolourterms (accessed 2026-11-06)
- GRS: pigeon's blood rubies "can either be heat-treated or unheated", but not with heating residues (H(b), H(c), H(d)); vivid red, no brown or orange; medium to strong fluorescence at 365 nm; Cr about 0.3–0.5 wt% or more; Cr/Fe above 1; applied independently of origin; Mozambican stones may fluoresce slightly less than Burmese. GRS dates its use to 1996 and 2001 in the same article — Source: The making of an international color standard by GRS (pigeon's blood and royal blue), GRS, https://www.gemresearch.ch/news/2015/04/30/the-making-of-an-international-color-standard-by-grs-pigeons-blood-and-royal-blue (accessed 2026-11-06; dated 30 April 2015)
- GIT: natural, faceted, at least 0.20 ct, vivid red, homogeneous; "only conventional heat treatment is permitted" — Source: GIT Information Center article, 10 August 2023, https://infocenter.git.or.th/en/article/article-20230815 (accessed 2026-11-06)
- GIA: historically the term described red to slightly purplish or pinkish red rubies with a soft red glow from fluorescence; trade terms can be misinterpreted and may describe only a small, desired share of a source's stones (GIA quality factors). GIA does not define the term as a report grade on the pages opened.
- LMHC: no information sheet on the term. The LMHC sheet list has corundum sheets #1, #2, #3, #4 (padparadscha) and #7 only — Source: Gemstone Information Sheets, LMHC, https://www.lmhc-gemmology.org/gemstones/ (accessed 2026-11-06)
- Lotus Gemology issues a "Royal Red" distinction (seen on a Lotus report quoted in Bonhams lot 575, Hong Kong, Nov 2022, https://www.bonhams.com/auction/27459/lot/575/kat-florence-ruby-and-diamond-ring/, accessed 2026-11-06). Lotus's own page was not opened for this guide.
- Hunza: GSP says some Hunza crystals were of the classical "Pigeon's Blood" color, resembling Burmese ruby (GSP map sheet, below); Gübelin (1982) says even cabochon-grade Hunza crystals may be remarkable for their pigeon-blood hue (2 sources, both describing color in the general sense, not a lab grade)

## 4. Localities

General
- GIA's 2000–2010 table lists Corundum—Ruby for Kenya, Madagascar, Malawi, Mozambique, Tanzania, Zimbabwe, Afghanistan, Cambodia, China, India, Laos, Myanmar, Nepal, Pakistan, Russia, Tajikistan, Thailand, Vietnam, Australia, Brazil and others — Source: G&G Data Depository: diamond and colored stone localities active 2000–2010, GIA, https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf (accessed 2026-11-06)
- Myanmar, the Himalayas and northern Vietnam produce marble-hosted ruby (GIA description)
- For centuries supply came mainly from Sri Lanka and Myanmar (Mogok); Mong Hsu was the major source by volume from the early 1990s until Montepuez — Source: A Decade of Ruby from Mozambique (Pardieu and others), G&G Summer 2019, GIA, https://www.gia.edu/gems-gemology/summer-2019-decade-of-ruby-from-mozambique (accessed 2026-11-06)

Myanmar
- Mogok: "legendary valley of rubies" (GIA /ruby); main source of gem ruby, color in patches and swirls, finest star rubies (IGS ruby); "the most important source in terms of value"; dense rutile silk a hallmark; samples low in iron, very strong red LW fluorescence (Hughes & Vertriest 2022)
- Burma a ruby source since at least 600 AD (GIA history and lore) [single source]
- GIA 2010 table: Kachin (Nanyaseik, Nam Phyu), Mandalay (Mogok, Thabeikkyin), Shan (Mong Hsu)
- Mogok lies in Mandalay Region; coordinates 22.917 N, 96.500 E — Source: Mogok, Wikipedia, https://en.wikipedia.org/wiki/Mogok (accessed 2026-11-06)
- Mong Hsu: marble deposit; on the Bangkok market since 1992; crystals with dark violet to almost black cores and red rims; heating removes the blue and turns cores intense red; artificial fracture fillings noted — Source: Rubies from Mong Hsu (Peretti, Schmetzer, Bernhardt, Mouawad), G&G Spring 1995 (abstract), GIA, https://www.gia.edu/gems-gemology/spring-1995-ruby-mong-hsu-peretti (accessed 2026-11-06). IGS: abundant since the 1990s, dark core, often heated to very high temperatures (IGS ruby). Hughes & Vertriest: "the second major ruby mining area in Myanmar" (3 sources)
- Sotheby's: Mong Hsu entered the market in the 1990s; much historically heat treated; Mogok called the "Valley of Rubies" — Source: Exploring the Burmese Ruby: A Detailed Collector's Guide (L. Dokko), Sotheby's, https://www.sothebys.com/en/articles/exploring-the-burmese-ruby-a-detailed-collectors-guide (accessed 2026-11-06; dated Sep 8, 2026)

Mozambique
- Niassa National Reserve: gem ruby confirmed 2008 (M'sawize). Montepuez, Cabo Delgado: found April 2009, outside a reserve, allowing large-scale mining. Mozambique "has become the world's most productive source for gem-quality ruby" in under a decade. Amphibole-related deposit. Two rough types: Maninge Nice (primary, flatter, strong LW fluorescence, pink to deep red) and Mugloto (secondary, bulkier, weaker fluorescence, slight orange body color, some blue zones, higher iron). Colors purplish red to red, some with orange. Treatments: flux healing (borax) on Maninge Nice type; high-lead glass filling; low-temperature heating (600–900 °C tested) on Mugloto type. Gemfields' first auction June 2014 (Singapore): 2.03 million ct offered, 1.82 million sold; 12 auctions for "over US$500 million" from nearly 10 million carats; balance at trade shows "even shifts toward Mozambique" — Source: GIA G&G Summer 2019 (above)
- GIA 2010 table: Cabo Delgado (Montepuez: Namahaca, Namahumbire), Niassa (Marrupa: Luambeze River; M'Sawize), Tete (Dombe Mountain, Nhaponzo)
- IGS: Montepuez found 2009; colors from Myanmar-like to Thai-like; many sizes; treated and untreated (IGS ruby) (3 sources)
- Cabo Delgado coordinates 12.750 S, 39.500 E; Montepuez is in this province — Source: Cabo Delgado Province, Wikipedia, https://en.wikipedia.org/wiki/Cabo_Delgado_Province (accessed 2026-11-06)
- Gemfields June 2025 mixed-quality rough auction (Bangkok viewings, online sealed bids): 99,830 ct offered, 68,705 sold, 78 of 90 lots, US$31.7 million, average US$461.48/ct, average skewed by an earlier mini-auction and unsold lower-quality lots — Source: Gemfields Group RNS "Auction Results - Mixed-Quality Rubies", 16 June 2025, via ticker.app, https://www.ticker.app/lse/GEM/rns/2025-06-16/auction-results-mixed-quality-rubies/9574M (accessed 2026-11-06) [single source; company figures]. April 2025 mini-auction average US$39.47/ct (snippet only, not opened)

Thailand and Cambodia
- GIA 2010 table, Thailand: East (Bo Rai, Bo Waen, Khao Saming, Welu Klang, Nong Bon, Tok Phrom); Cambodia: Pailin
- IGS: Thai and Cambodian rubies known for clarity but flat crystals give shallow cuts; high iron gives a garnet-like red; no star stones; production now negligible (IGS ruby) [production status: IGS only]
- Basalt-hosted ruby has more iron, can be darker, fluorescence masked (GIA description; does not name countries). Thai ruby weak LW fluorescence (IGS). Gübelin 1982 table compares Thai ruby chemistry

Sri Lanka
- Top grades nearly identical to Mogok, most lean purple or pink, asterism common, often cut too deep (IGS ruby). Historic main source with Myanmar (GIA 2019). Pink traditionally called ruby in Sri Lanka (GIA quality factors). Gübelin 1982 table includes Sri Lankan ruby analyses. Sri Lanka strong orange-red LW fluorescence (IGS). GIA 2010 table lists Sri Lankan sapphire localities but no separate ruby row.

Madagascar
- GIA 2010 table: Antananarivo (Antanifotsy, Antsahanandriana, Faratsiho, Soamiakatra), Antsiranana (Ambondromifehy), Fianarantsoa, Mahajanga (Andriba), Toamasina (Ambatondrazaka, Andilamena, Moramanga, Vatomandry and others)
- IGS: Vatomandry brighter, lighter; Andilamena darker, less clean; most heat treated (IGS ruby) (2 sources)

Tanzania
- Winza, central Tanzania: hand mining from late 2007; corundum tied to amphibolite "dikes" of the Usagaran Belt; top rubies medium red to dark orangy red; long tube- or hair-like inclusions with orange-brown (limonite?) filling; bluish violet zones; relatively high Fe — Source: Rubies and Sapphires from Winza, Central Tanzania (Schwarz and others), G&G Winter 2008 (abstract), GIA, https://gia.edu/gems-gemology/winter-2008-rubies-sapphires-tanzania-schwarz (accessed 2026-11-06)
- GIA 2010 table: Dodoma (Winza); also Arusha, Kilimanjaro (Longido: Mundarara), Morogoro (Mahenge, Matombo, Uluguru Mts.), Rukwa, Ruvuma, Tanga (Umba Valley) (2 sources for Winza)
- IGS: Tanzania and Kenya: facet grade rare, strong fluorescence common, Tanzania main source of anyolite (ruby in zoisite)

Afghanistan
- GIA 2010 table: Badakhshan (Khash), Kabul (Jegdalek: Mirkhalwat, Warmankai)
- IGS: Jegdalek rubies comparable to fine Mogok, facetable material scarce, many with blue areas, strong fluorescence (2 sources)

Vietnam, Kenya, others
- Vietnam: GIA 2010 table: Yen Bai (Luc Yen and others), Nghe An (Qui Chau), Quang Nam, Binh Thuan. IGS: finds in 1983 and 1987, finest color compares with Myanmar, clarity generally lower (2 sources). Garnier 2004 notes Luc Yen ruby fluid inclusions like those at Nangimali
- Kenya: GIA 2010 table: Coast (Kuranze), Rift Valley (Baringo; West Pokot: Alale). IGS (with Tanzania) (2 sources)
- Single-source (left out): Tajikistan (Murgab), India (many districts), Nepal (Ganesh Himal), Russia (Rai-Iz), China (Yunnan), Malawi (Chimwadzulu), Zimbabwe (Somabhula), Laos — all GIA 2010 only

PAKISTAN
- Hunza Valley: corundum and spinel crystals, many of gem quality, in marble along the Karakoram; marble beds 1–5 m (up to 10 m) thick in garnet mica schists and biotite-plagioclase gneisses; outcrops below the Mutschual and Shispar glaciers around the villages of Aliabad (OCR reads "Altiabad") and Karimabad; one exploited outcrop above a talus slope near Aliabad, two near the bridge behind Karimabad; formation at about 600 °C and 7 kb per Okrusch et al. (1976); first described to gemologists by Okrusch et al. (1976); corundum pale to deep blue and pink to fine ruby red; spinel much less abundant than in Burma (1:10 vs 5:1); associates phlogopite, amphibole, chlorite, margarite, muscovite, pyrite; mined with hammers, picks, pneumatic drills and dynamite, some adits; crystals unfit for cutting sold as specimens in matrix; most red crystals opaque to translucent, fractured, with calcite patches, cut as cabochons; Cr2O3 0.15–0.81 %; ruby glows cyclamen-red under SW and red under LW; inclusions calcite, dolomite, phlogopite, margarite, chlorite, pyrite, pyrrhotite, rutile, apatite, spinel; "rutile 'silk' was not found in any of the specimens examined"; Gübelin wrote that many Hunza rubies "compare favorably with the best Burma rubies"; Gemstone Corporation of Pakistan efforts noted — Source: Gübelin, G&G Fall 1982 (above)
- GIA 2010 table: Gilgit-Baltistan—Basha Valley: Bisil; Hunza Valley: Ahmedabad, Bajouri, Ganesh, Hachindar, Hassanabad; Azad Kashmir—Neelum Valley: Nangimali. References include Pêcher et al. (2001, 2002), Garnier et al. (2004c), Pardieu and Soubiraa (2006b). The next page continues "North-West Frontier—Kaghan Valley, Batakundi" (Pardieu et al. 2009f) before the sapphire row; it is not clear whether this belongs to ruby — Source: GIA 2010 PDF
- GSP map sheet "Hunza Ruby, Gilgit-Baltistan": ruby, pink sapphire, spinel and pargasite occur in metamorphosed marble beds of the Karakoram Metamorphic Complex; gem-bearing marbles extend over 100 km from the Hunza Valley west to the Ishkoman Valley; "Currently (as of 2010) most of the mining is confined to about 20 mining centres spread over the length of 15 km in Hunza and Nagar Valleys"; some crystals of classical "Pigeon's Blood" color; PMDC ran the mines 1972–1979, GEMCP 1979–1994; GEMCP data show about 0.1 million carats of rough ruby, 1979–1994; size shares: 2.5 mm up to 1 ct 95 %, 1–4 ct 2–5 %, 4–10 ct 2 %, 10–40 ct 0.5 %; grade shares top 2–5 %, medium 5–30 %, low 65 %; map names Aliabad, Altit, Attaabad, Murtazabad, Nagir and the "Dongat Ruby Mine of Hunza"; about 90 % of Pakistani rough exported at very low prices (GSP remarks) — Source: Ruby potential map of GB, Geological Survey of Pakistan, https://gsp.gov.pk/gb-map/ruby-potential-map-of-gb (accessed 2026-11-06; PDF map sheet) [figures: single source]
- Gemdat "Aliabad marbles, Aliabad, Nagar District, Gilgit-Baltistan": "The best gem-quality ruby crystals were extracted from the Aliabad deposit", lower zone of corundum mineralization; pink, violet and near-colorless sapphire less common; reference Kievlenko, Geology of Gems (2003), p. 55 — Source: Gemdat, https://gemdat.org/loc-7058.html (accessed 2026-11-06)
- Gemdat ruby page lists one Pakistani locality: "Hunza, Pakistan" (Gemdat gem-3473)
- District question: Gübelin and GIA 2010 file the workings under the Hunza Valley; Gemdat files Aliabad under Nagar District; GSP names "Hunza and Nagar Valleys". Mindat loc-7058 returned 403 (not read). The project note in `docs/research/STATUS.md` records the same question.
- Nangimali: ruby in yellow-to-grey marbles of the uppermost unit, in the Neelum Valley, southern/northern part of the Nanga Parbat massif (the English and French versions differ); first rubies found in placers in 1979, in-situ mineralization found in 1994; unit defined by the Azad Kashmir Mineral and Industrial Development Corporation; metamorphism 630–645 °C, about 7 kbar; phlogopite with ruby dated 15.3–17.2 Ma (Himalayan event); evaporites implicated; ruby at Shonter and Kalejander areas of the Neelum Valley (French text) — Source: L'aspidolite fluorée : rôle des évaporites dans la genèse du rubis des marbres de Nangimali (Azad-Kashmir, Pakistan) (V. Garnier, D. Ohnenstetter, G. Giuliani), Comptes Rendus Geoscience 336 (2004) 1245–1253, https://comptes-rendus.academie-sciences.fr/geoscience/item/10.1016/j.crte.2004.06.008.pdf (accessed 2026-11-06)
- Gemdat "Nangimali ruby deposit, Neelum District, Azad Jammu and Kashmir": rubies in marbles; mining with hand tools and explosives; cites GIA 2018 — Source: Gemdat, https://www.gemdat.org/loc-156954.html (accessed 2026-11-06) (3 sources for Nangimali)
- Neelum is one of Azad Kashmir's ten districts; header coordinates 33.84 N, 73.85 E — Source: Azad Kashmir, Wikipedia, https://en.wikipedia.org/wiki/Azad_Kashmir (accessed 2026-11-06)
- Not established: current production, elevations, any Pakistani price data, star ruby from Pakistan (Gübelin found no rutile silk). A Dawn news estimate of rubies "worth up to half a billion dollars" in Azad Kashmir (snippet only, not opened) is not used.

## 5. Treatments and disclosure terms

- Heating: GIA FAQ: "You should assume your ruby is heated"; diffused and glass-filled rubies "are worth less than heated rubies"; rubies with an independent report showing no evidence of heat "command a premium due to their rarity" — Source: Does heat treatment affect the value of ruby?, GIA, https://www.gia.edu/gia-faq-heat-treatment-ruby (accessed 2026-11-06). IGS: heat treatment common; unless sold as unheated, assume heated; acceptable when disclosed (IGS ruby). Sotheby's 2026: unheated Burmese can command "significant premiums" with strong color and transparency, but unheated is not automatically finer (Sotheby's article). Hughes & Vertriest: "there is a premium on untreated ruby and sapphire of high quality", which leads some to heat at lower temperatures hoping to evade detection; heat treatment records go back over a thousand years (G&G 2022)
- GIA treatment page: heating removes purplish color for a purer red, can remove silk, or can recrystallize silk to strengthen a star; considered durable and permanent; intense heat may make stones slightly more brittle at points and edges — Source: Gemstone Treatments, GIA, https://www.gia.edu/gem-treatment (accessed 2026-11-06)
- Low-temperature heating: Mozambique Mugloto-type heated at 600–900 °C; identification needs inclusion study and FTIR (GIA 2019). GIA /ruby research caption: a Mozambique ruby heated at 900 °C for 5 h showed no visible inclusion change but FTIR 3309 cm⁻¹ series. LMHC #7 Note A: if heat-altered inclusions are seen while others are intact, the comment is "indications of (low temperature) heating"
- **LMHC disclosure wording (signed by CGL, CISGEM, DSEF, GIA, GIT, Gübelin, SSEF):**
  - #7 (v6, Feb 2023): "no indications of heating (NH)" or "Indications of heating (to modify the colour or transparency of the stone) (H)" — Source: LMHC IS #7 (URL above)
  - #1 (v6, May 2025): heated corundum with residues in healed fissures: "indications of heating" plus residue quantification FAH 1 (minor), FAH 2 (moderate), FAH 3 (significant); filled cavities FAH C3; figure caption calls it "flux assisted healing" — Source: LMHC Information Sheet #1, https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_1_V6_2025.pdf (accessed 2026-11-06)
  - #2 (v9, May 2025): lattice diffusion of foreign elements other than hydrogen: "(treated) ... ruby", "Indications of heating, (shallow) colour modified/altered by ... (lattice) diffusion of (a) chemical element(s) from an external source"; "shallow" when color is shallow, with an optional caution against re-cutting; trade terms like "surface diffusion" or "heated with the addition of beryllium" are not used by LMHC members — Source: LMHC Information Sheet #2, https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_2_V9_2025.pdf (accessed 2026-11-06)
  - #3 (v10, May 2025): glass filled fissures and cavities: "(treated) ruby", "Indications of heating, (indications of) clarity enhancement/modification by a glass filler in fissures ... and cavities", extent minor (F1), moderate (F2), significant (F3); optional "this treatment usually applies to low quality stones" and "glass filled corundum is unstable to elevated temperatures and to certain chemical agents"; unmounting recommended for repair; "In most cases, the LMHC members have observed corundum with significant amount of glass". Manufactured product: heavily fractured rough infused with glass, or many unrelated pieces bound with glass: "Manufactured product or Corundum with/and glass", "Ruby with/and glass"; "if the glass is altered the stone may fall into pieces"; HF acid figure — Source: LMHC Information Sheet #3, https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_3_V10_2025.pdf (accessed 2026-11-06). Older v9 (Dec 2012) read the same way — https://www.cisgem.com/download/IS3_20121209.pdf (accessed 2026-11-06)
- SSEF report wording seen in catalogues: "no indications of heating" (Bonhams lots 633, 688; Phillips lots 314, 380); "with indication of heating and minor residue in healed fissures" (Bonhams lot 515). GRS wording: "no indication of thermal treatment"; "gemological evidence of heat enhancement" (Phillips lot 619). AGL: "no gemological evidence of heat treatment" (Bonhams lot 260)
- Lead glass: GAAJ (Japan) lab alert early 2004 on rubies with many fractures filled with high-lead glass; material later reached markets in large quantities; not difficult to identify with a microscope (flash effect, gas bubbles); filled cavities hard to see in reflected light; filler "fairly resistant to heat exposure during jewelry repair" but "reacted readily with solvents" — Source: Identification and Durability of Lead Glass–Filled Rubies (S. F. McClure, C. P. Smith, W. Wang, M. Hall), G&G Spring 2006 (abstract), GIA, https://gia.edu/gems-gemology/spring-2006-identification-lead-glass-filled-rubies-mcclure (accessed 2026-11-06)
- GIA 2021 lab note: features of lead-glass filling are very low-relief fractures, flattened and rounded gas bubbles, blue and orange flash; glass-filled natural rubies are common in the lab's experience; the treatment makes otherwise unsalable material usable — Source: Lead Glass–Filled Laboratory-Grown Ruby, G&G Spring 2021 Lab Notes, GIA, https://www.gia.edu/articles/spring-2021-labnotes-lead-glass-filled-laboratory-grown-ruby (accessed 2026-11-06)
- GIA treatment page: surface-reaching fractures filled with glass; can make the stone look more transparent than it is; filler can be significant; avoid heat, sudden pressure changes and chemicals (GIA treatment)
- GIA care: fracture-filled, cavity-filled and dyed rubies can be harmed by mild acids like lemon juice; clean only with a damp cloth; they "require greater care" (GIA care)
- IGS (Bergman, SSEF SGC, updated 1 July 2025): at a 2007 LMHC meeting, members saw myriads of large gas bubbles and glass in wide seams acting "like an adhesive", and agreed to call heavily treated material "ruby-glass composite" on reports — Source: Natural Rubies Clarity Enhanced with Leaded Glass, IGS, https://www.gemsociety.org/article/natural-rubies-clarity-enhanced-with-lead-glass/ (accessed 2026-11-06). Current LMHC sheet uses "Manufactured product / Ruby with/and glass" (above). A CIBJO ruling on "composite" (AGL news, snippet only, not opened)
- Jeweller magazine (Austin, 2015): lead-glass filling deteriorates with weak acids like lemon juice — Source: The gem detective: red gemstones, Jeweller, https://www.jewellermagazine.com/Article/5306/The-gem-detective-red-gemstones (accessed 2026-11-06; posted 1 August 2015)
- Diffusion: GIA: 1980s Ti and Cr diffusion had little success; in 2003 beryllium diffusion appeared, penetrating whole stones; ruby color can be intensified this way; "considered permanent"; detection "extremely difficult" in many cases; "Diffusion treated corundum is widespread in the trade" (GIA treatment). GIA care: with shallow penetration, surface damage or re-cutting can remove color. Gemdat lists diffusion including beryllium lattice diffusion. IGS: diffusion coloring not accepted and reduces value
- Flux healing: LMHC #1 (above); GIA 2019 (borax flux, fingerprints as a sign); GIA /ruby research item (flux-healed fissure in Mong Hsu ruby) (3 sources). No source gives a share for ruby.
- Dye: ruby dyed "since ancient times"; dye can leak or fade; usually detectable by a gemologist (GIA treatment). Gemdat: dyeing especially in cabochons (2 sources)
- Disclosure law: GIA: disclosure "legally required for anyone selling a gem"; FTC guidelines; AGTA, ICA, CIBJO member rules (GIA treatment)

## 6. Synthetics, simulants and look-alikes

- Synthetic methods: flame fusion (Verneuil), flux, Czochralski pulling, hydrothermal (Gemdat ruby; IGS ruby). Verneuil published flame fusion in 1904 (IGS ruby). IGS synthetic corundum page (updated 4 June 2024): flame fusion cheapest; hydrothermal most expensive and closest to natural growth; flux slightly costlier than flame fusion; Chatham rubies flux-grown, crystals to about half an inch; Verneuil and associates grew boules around 1900 — Source: What is the Best Synthetic Corundum?, IGS, https://www.gemsociety.org/article/what-is-the-best-synthetic-corundum/ (accessed 2026-11-06)
- GIA Fall 2014 lab note: curved striae occur in both flame-fusion and flux synthetics; flux overgrowth on a flame-fusion seed shows fingerprint-like flux residue; Mo detected only in flux areas; some flame-fusion synthetics are quench-crackled and flux-healed to look natural — Source: Flame-fusion synthetic ruby boule with flux synthetic ruby overgrowth, G&G Fall 2014 Lab Notes, GIA, https://www.gia.edu/articles/fall-2014-labnotes-flame-fusion-synthetic-ruby-boule-flux-synthetic-ruby-overgrowth (accessed 2026-11-06)
- Jeweller 2015: Verneuil and Czochralski synthetics relatively easy to identify; flux-grown can be difficult to separate; quench-crackling adds natural-looking inclusions (Jeweller)
- Synthetic star ruby: GIA Fall 2019 lab note on large lab-grown star ruby: curved bands of gas bubbles and Plato striations proved lab growth; cottony surface suggests possible diffusion; probably pulled; "Synthetic star corundum is not rare" — Source: Large laboratory-grown star ruby and sapphire, G&G Fall 2019 Lab Notes, GIA, https://www.gia.edu/gems-gemology/fall-2019-labnotes-large-laboratory-grown-star-ruby-and-sapphire (accessed 2026-11-06). GIA phenomenal-gems page: lab-grown star rubies and star sapphires on the rise and differ significantly in value. Linde synthetic stars from the late 1940s (snippet only, not opened: GIA Summer 2015 double-star article)
- Red spinel: singly refractive; RI 1.718; SG 3.60; Mohs 8; rivals ruby's color at much lower cost; "Many of the famous 'rubies' of history were actually spinels"; the Black Prince's Ruby in the British Imperial State Crown is a red spinel — Source: Spinel, GIA, https://www.gia.edu/spinel (accessed 2026-11-06). Jeweller 2015: red spinel often confused with ruby (2 sources)
- Red garnet: RI 1.714–1.888, SG 3.47–4.15, Mohs 6.5–7.5, birefringence none — Source: Garnet, GIA, https://www.gia.edu/garnet (accessed 2026-11-06). Jeweller 2015 lists almandine, rhodolite and pyrope as look-alikes
- Rubellite (red tourmaline): RI 1.624–1.644, birefringence 0.018–0.040, SG 3.06 — Source: Tourmaline, GIA, https://www.gia.edu/tourmaline (accessed 2026-11-06). Jeweller 2015: doubling of back facets under a loupe
- Doublets: garnet-topped doublets (almandine top on red glass) and ruby doublets (corundum top on red glass or synthetic ruby) — Source: Jeweller 2015 [single source]
- GIA (lab note, snippet only, not opened): a 3.37 ct stone submitted as ruby was spinel (RI 1.717)

## 7. Quality and buying

- Color first; pure red highest; avoid too dark or too light (GIA quality factors)
- Clarity: inclusion-free rubies "practically nonexistent"; eye-visible or brightness-reducing inclusions lower value dramatically; surface-reaching fractures can threaten durability (GIA quality factors)
- Cut: ovals and cushions most common; rounds, triangles, emerald cuts, pears and marquises rare in large, fine sizes; shallow cuts can show a window (GIA quality factors)
- Size: fine ruby over 1 ct very rare; per-carat price rises dramatically with size (GIA quality factors; GIA /ruby)
- Market demand 2025 (GemsWorld 2026, JNA): demand for ruby and sapphire stayed strong; vivid color and minimal treatment favored; stones under 3 ct sought for daily wear; buyers want certified stones and traceability; Japanese makers favor 1–2 ct with certificates — Source: Compelling case for corundum, GemsWorld 2026, JNA, https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/32 and /33 (accessed 2026-11-06). No ruby prices in the article.

## 8. Care

- Hardness 9, excellent toughness, no cleavage: suits daily rings, if no treatment-related durability concern (GIA care)
- Warm soapy water always safe; ultrasonic and steam usually safe for untreated, heated and lattice-diffused stones; damp cloth only for fracture-filled, cavity-filled or dyed stones; lemon juice can alter glass; boric acid powder can etch even untreated stones (GIA care)
- Glass-filled: unmount before repair (LMHC #3); filler reacts readily with solvents (McClure 2006); weak acids like lemon juice (Jeweller 2015)
- Heated stones: intense heat may make points and edges slightly more brittle (GIA treatment)

## 9. Folklore and history

- Name from Latin "ruber", red; Sanskrit "ratnaraj", king of precious stones; Pliny on hardness and density; four Bible mentions; Hindu castes ("Brahmin" ruby for safety); offerings to Krishna; Burmese warriors inserting rubies into flesh; inner flame that could boil water; medieval Europe health, wealth, wisdom and love; Harry Winston ruby slippers with 4,600 rubies for the 50th anniversary of The Wizard of Oz (GIA history and lore). Folklore told as legend only.
- Mogok founding legend 1217 (three Shan hunters); British expedition to the mines 1886 (Wikipedia Mogok) [single source; not used]
- Famous: Sunrise Ruby, 25.59 ct unheated Burmese, Cartier mount, Sotheby's Geneva May 2015, CHF 28.2 million (Sotheby's article), US$30.3 million (National Jeweler), GIA gives "$1,266,901 per carat" and a $32.4 million headline. Estrela de Fura 55.22 ct, from Fura Gems' Montepuez mine (rough 101 ct, found July 2022), Sotheby's New York 8 June 2023, US$34.8 million, $630,288/ct, auction record for a colored gemstone — Sources: 55ct. Ruby Fetches World-Record $35M, Rapaport, https://rapaport.com/news/55ct-ruby-fetches-world-record-35m/ (accessed 2026-11-06; 11 June 2023); 'Estrela de Fura' Ruby, Purplish Pink Diamond Sell For $30M+ Each At Sotheby's, National Jeweler, https://nationaljeweler.com/articles/12020-estrela-de-fura-ruby-purplish-pink-diamond-sell-for-30m-each-at-sotheby-s (accessed 2026-11-06) (2 sources; treatment not stated in either)
- Rosser Reeves Star Ruby, 138.7 ct, Smithsonian (IGS ruby; Wikipedia, https://en.wikipedia.org/wiki/Rosser_Reeves_Ruby, accessed 2026-11-06: donated 1965, Sri Lankan [origin single source])
- Other IGS-listed stones (single source, not used): 100 ct De Long Star Ruby (AMNH), 250 ct Prague cathedral stone, 196.1 ct Myanmar crystal (Los Angeles), 43 ct Peace Ruby

## 10. PRICES (auction results; per-carat is my arithmetic)

Bonhams (prices "inc. premium")
- Lot 260, New York Jewels, 4 Dec 2023: loose 2.22 ct cushion, AGL Burmese, no heat: US$165,600 → ~$74,600/ct — https://www.bonhams.com/auction/28464/lot/260/a-loose-burmese-ruby/ (accessed 2026-11-06)
- Lot 1087, Hong Kong, 25 May 2013: Harry Winston ring, 3.61 ct, GRS "pigeon's blood" type, Gübelin, Burma (Mogok), no heat; diamonds ~1.75 ct: HK$1,220,000 → ~$156,400 → ~$43,300/ct — https://www.bonhams.com/auction/20956/lot/1087/a-ruby-and-diamond-ring-by-harry-winston/
- Lot 575, Hong Kong, 26 Nov 2022: Kat Florence ring, 3.00 ct pear, Lotus (Royal Red) and GRS, Mozambique, no heat; diamonds ~3.00 ct: HK$114,750 → ~$14,700 → ~$4,900/ct — URL in section 3
- Lot 515, Hong Kong, 23 Nov 2025: ring, ~6.15 ct cushion, SSEF Thailand, heated, minor residue: HK$179,200 → ~$23,000 → ~$3,700/ct — https://www.bonhams.com/auction/31147/lot/515/ruby-and-diamond-ring/
- Lot 624, Hong Kong, 23 Nov 2025: ring, 6.60 ct triangular sugarloaf, Bellerophon and GRA, Burma, no heat: HK$89,600 → ~$11,500 → ~$1,740/ct — https://www.bonhams.com/auction/31147/lot/624/ruby-and-diamond-ring/
- No result shown: lot 688 (7.07 ct, May 2023, est. HK$6.8–8.8 million), lot 633 (Bulgari 4.03 ct, Nov 2021, est. HK$3.9–5.0 million), lot 531 (3.90 ct, May 2025), lot 76 (2.65 ct, NY Sept 2019, est. US$30,000–50,000) — https://www.bonhams.com/auction/28687/lot/688/important-ruby-and-diamond-ring/ ; https://www.bonhams.com/auction/26993/lot/633/bulgari-an-exceptional-ruby-and-diamond-ring/ ; https://www.bonhams.com/auction/31144/lot/531/ruby-coloured-diamond-and-diamond-ring/ ; https://www.bonhams.com/auction/25498/lot/76/a-ruby-and-diamond-ring-cartier/
- Lot 457, London, 14 June 2017: Boodles ring, Thai, no heat, weight not given: £6,875 (not usable per carat) — https://bonhams.com/auctions/24166/lot/457

Phillips (premium not stated on the pages; sale dates not stated, codes suggest the year)
- HK060122 lot 542: 1.21 ct ring, Gübelin and GRS "pigeon's blood", Burma, no heat; est. HK$120,000–200,000 (US$15,000–25,000): HK$151,200 → ~$18,900 → ~$15,600/ct — https://www.phillips.com/detail/HK060122/542
- CH060424 lot 314: 3.85 ct ring, SSEF Burma, no heat; est. CHF40,000–70,000 ($50,000–80,000): CHF38,100 → ~$43,500–47,600 → ~$11,300–12,400/ct — https://www.phillips.com/detail/206851 (= CH060424/314)
- CH060224 lot 380: 3.02 ct ring, SSEF Mozambique, no heat; est. CHF30,000–45,000 ($35,000–50,000): CHF30,480 → ~$33,900–35,600 → ~$11,200–11,800/ct — https://www.phillips.com/detail/CH060224/380
- HK060421 lot 666: 7.08 ct ring, Gübelin Mozambique, no heat; est. HK$250,000–350,000 ($32,000–45,000): HK$378,000 → ~$48,400–48,600 → ~$6,850/ct — https://www.phillips.com/detail/HK060421/666
- HK060421 lot 619: 5.20 ct ring, GRS Burma, heated, GRS-type "pigeon's blood"; est. HK$120,000–180,000 ($15,000–23,000): HK$252,000 → ~$31,500–32,200 → ~$6,100/ct — https://www.phillips.com/detail/HK060421/619
- HK060219 lot 639: 5.22 ct ring, SSEF and Gübelin Burma (Mogok), no heat; est. HK$5.9–8.0 million ($760,000–1,000,000): HK$6,150,000 → ~$768,800–792,200 → ~$147,000–152,000/ct — https://www.phillips.com/detail/HK060219/639

Sotheby's (from the 2026 article)
- Sunrise Ruby 25.59 ct, CHF 28.2 million (2015); 24.70 ct unheated Burmese "pigeon's blood" ring, HKD 86 million (2018) → ~$446,000/ct at 7.8; Sept 2025: 6.19 ct Burmese ring HKD 2.5 million, 8.80 ct Burmese ring HKD 953,000 (treatment not stated in my reading: not used)

Not used: dealer and blog price guides (gemslore, vividcarat, thesapphirebank, africagems, rubyglint, mayuri-paris and others): unsourced and contradictory (snippet level). Heritage 11.88 ct heated Mozambique, US$109,375 (snippet only, 403).

---

## Sources list

| # | Title | Publisher | URL | Accessed | Page date |
|---|---|---|---|---|---|
| 1 | Ruby (Gem Encyclopedia) | GIA | https://www.gia.edu/ruby | 2026-11-06 | n/a |
| 2 | Ruby Quality Factors | GIA | https://www.gia.edu/ruby-quality-factor | 2026-11-06 | n/a |
| 3 | Ruby Description | GIA | https://www.gia.edu/ruby-description | 2026-11-06 | n/a |
| 4 | Ruby History and Lore | GIA | https://www.gia.edu/ruby-history-lore | 2026-11-06 | n/a |
| 5 | Ruby Care and Cleaning | GIA | https://www.gia.edu/ruby-care-cleaning | 2026-11-06 | n/a |
| 6 | Gemstone Treatments | GIA | https://www.gia.edu/gem-treatment | 2026-11-06 | n/a |
| 7 | Does heat treatment affect the value of ruby? (FAQ) | GIA | https://www.gia.edu/gia-faq-heat-treatment-ruby | 2026-11-06 | n/a |
| 8 | Localities active 2000–2010 (data depository PDF) | GIA, G&G | https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf | 2026-11-06 | Fall 2010 |
| 9 | Gemstones of Pakistan: Emerald, Ruby, and Spinel (Gübelin) | GIA, G&G | https://gia.edu/gems-gemology/fall-1982-gemstones-pakistan-gubelin ; PDF https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf | 2026-11-06 | Fall 1982 |
| 10 | A Decade of Ruby from Mozambique | GIA, G&G | https://www.gia.edu/gems-gemology/summer-2019-decade-of-ruby-from-mozambique | 2026-11-06 | Summer 2019 |
| 11 | Rubies and Sapphires from Winza, Central Tanzania (abstract) | GIA, G&G | https://gia.edu/gems-gemology/winter-2008-rubies-sapphires-tanzania-schwarz | 2026-11-06 | Winter 2008 |
| 12 | Rubies from Mong Hsu (abstract) | GIA, G&G | https://www.gia.edu/gems-gemology/spring-1995-ruby-mong-hsu-peretti | 2026-11-06 | Spring 1995 |
| 13 | A Canary in the Ruby Mine (Hughes & Vertriest) | GIA, G&G | https://gia.edu/gems-gemology/winter-2022-burmese-ruby | 2026-11-06 | Winter 2022 |
| 14 | Identification and Durability of Lead Glass–Filled Rubies (abstract) | GIA, G&G | https://gia.edu/gems-gemology/spring-2006-identification-lead-glass-filled-rubies-mcclure | 2026-11-06 | Spring 2006 |
| 15 | Lead glass–filled laboratory-grown ruby (Lab Notes) | GIA, G&G | https://www.gia.edu/articles/spring-2021-labnotes-lead-glass-filled-laboratory-grown-ruby | 2026-11-06 | Spring 2021 |
| 16 | Flame-fusion boule with flux overgrowth (Lab Notes) | GIA, G&G | https://www.gia.edu/articles/fall-2014-labnotes-flame-fusion-synthetic-ruby-boule-flux-synthetic-ruby-overgrowth | 2026-11-06 | Fall 2014 |
| 17 | Large laboratory-grown star ruby and sapphire (Lab Notes) | GIA, G&G | https://www.gia.edu/gems-gemology/fall-2019-labnotes-large-laboratory-grown-star-ruby-and-sapphire | 2026-11-06 | Fall 2019 |
| 18 | Summary guide to phenomenal gems | GIA | https://www.gia.edu/gems-gemology-summary-guide-to-phenomenal-gems | 2026-11-06 | n/a |
| 19 | Spinel / Garnet / Tourmaline (Gem Encyclopedia) | GIA | https://www.gia.edu/spinel ; https://www.gia.edu/garnet ; https://www.gia.edu/tourmaline | 2026-11-06 | n/a |
| 20 | LMHC Information Sheet #1 (v6) | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_1_V6_2025.pdf | 2026-11-06 | May 2025 |
| 21 | LMHC Information Sheet #2 (v9) | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_2_V9_2025.pdf | 2026-11-06 | May 2025 |
| 22 | LMHC Information Sheet #3 (v10; v9 2012 also read) | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_3_V10_2025.pdf ; https://www.cisgem.com/download/IS3_20121209.pdf | 2026-11-06 | May 2025 (Dec 2012) |
| 23 | LMHC Information Sheet #7 (v6) | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_7_V6_2023.pdf | 2026-11-06 | Feb 2023 |
| 24 | Gemstone Information Sheets (list) | LMHC | https://www.lmhc-gemmology.org/gemstones/ | 2026-11-06 | n/a |
| 25 | Colour terms | SSEF | https://www.ssef.ch/colour-terms/ | 2026-11-06 | n/a |
| 26 | Pigeon blood red & Royal blue (Krzemnicki, slides) | SSEF | https://www.ssef.ch/wp-content/uploads/2018/01/SSEF_Pigeonblood_Royalblue_Criteria_2017_HK.pdf | 2026-11-06 | March 2017 |
| 27 | Gemstone colour terms | Gübelin Gem Lab | https://www.gubelingemlab.com/en/gemstonecolourterms | 2026-11-06 | n/a |
| 28 | The making of an international color standard by GRS | GRS | https://www.gemresearch.ch/news/2015/04/30/the-making-of-an-international-color-standard-by-grs-pigeons-blood-and-royal-blue | 2026-11-06 | 2015-04-30 |
| 29 | Pigeon's Blood Red article | GIT | https://infocenter.git.or.th/en/article/article-20230815 | 2026-11-06 | 2023-08-10 |
| 30 | Ruby Value, Price, and Jewelry Information | IGS | https://www.gemsociety.org/article/ruby-jewelry-and-gemstone-information/ | 2026-11-06 | updated 2025-04-07 |
| 31 | Natural Rubies Clarity Enhanced with Leaded Glass (partial) | IGS | https://www.gemsociety.org/article/natural-rubies-clarity-enhanced-with-lead-glass/ | 2026-11-06 | updated 2025-07-01 |
| 32 | What is the Best Synthetic Corundum? | IGS | https://www.gemsociety.org/article/what-is-the-best-synthetic-corundum/ | 2026-11-06 | updated 2024-06-04 |
| 33 | Ruby | Gemdat.org | https://www.gemdat.org/gem-3473.html | 2026-11-06 | n/a |
| 34 | Aliabad marbles, Nagar District | Gemdat.org | https://gemdat.org/loc-7058.html | 2026-11-06 | n/a |
| 35 | Nangimali ruby deposit, Neelum District | Gemdat.org | https://www.gemdat.org/loc-156954.html | 2026-11-06 | n/a |
| 36 | Fluor-rich aspidolite ... Nangimali (Garnier, Ohnenstetter, Giuliani) | Comptes Rendus Geoscience | https://comptes-rendus.academie-sciences.fr/geoscience/item/10.1016/j.crte.2004.06.008.pdf | 2026-11-06 | 2004 |
| 37 | Hunza Ruby, Gilgit-Baltistan (map sheet) | Geological Survey of Pakistan | https://gsp.gov.pk/gb-map/ruby-potential-map-of-gb | 2026-11-06 | data as of 2010; FBS 2017–18 cited |
| 38 | The gem detective: red gemstones (M. Austin) | Jeweller magazine | https://www.jewellermagazine.com/Article/5306/The-gem-detective-red-gemstones | 2026-11-06 | 2015-08-01 |
| 39 | Exploring the Burmese Ruby (L. Dokko) | Sotheby's | https://www.sothebys.com/en/articles/exploring-the-burmese-ruby-a-detailed-collectors-guide | 2026-11-06 | 2026-09-08 |
| 40 | 55ct. Ruby Fetches World-Record $35M | Rapaport | https://rapaport.com/news/55ct-ruby-fetches-world-record-35m/ | 2026-11-06 | 2023-06-11 |
| 41 | 'Estrela de Fura' Ruby ... Sell For $30M+ Each | National Jeweler | https://nationaljeweler.com/articles/12020-estrela-de-fura-ruby-purplish-pink-diamond-sell-for-30m-each-at-sotheby-s | 2026-11-06 | June 2023 |
| 42 | GemsWorld 2026: Compelling case for corundum (pp. 32–33) | JNA | https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/32 | 2026-11-06 | 2026 |
| 43 | Auction Results – Mixed-Quality Rubies (RNS) | Gemfields Group, via ticker.app | https://www.ticker.app/lse/GEM/rns/2025-06-16/auction-results-mixed-quality-rubies/9574M | 2026-11-06 | 2025-06-16 |
| 44 | Bonhams lot 260, sale 28464 | Bonhams | https://www.bonhams.com/auction/28464/lot/260/a-loose-burmese-ruby/ | 2026-11-06 | 2023-12-04 |
| 45 | Bonhams lot 1087, sale 20956 | Bonhams | https://www.bonhams.com/auction/20956/lot/1087/a-ruby-and-diamond-ring-by-harry-winston/ | 2026-11-06 | 2013-05-25 |
| 46 | Bonhams lot 575, sale 27459 | Bonhams | https://www.bonhams.com/auction/27459/lot/575/kat-florence-ruby-and-diamond-ring/ | 2026-11-06 | 2022-11-26 |
| 47 | Bonhams lots 515 and 624, sale 31147 | Bonhams | https://www.bonhams.com/auction/31147/lot/515/ruby-and-diamond-ring/ ; https://www.bonhams.com/auction/31147/lot/624/ruby-and-diamond-ring/ | 2026-11-06 | 2025-11-23 |
| 48 | Bonhams lots 688, 633, 531, 76, 457 (no usable result) | Bonhams | URLs in section 10 | 2026-11-06 | various |
| 49 | Phillips lot 542 (HK060122) | Phillips | https://www.phillips.com/detail/HK060122/542 | 2026-11-06 | not stated |
| 50 | Phillips lot 314 (CH060424) | Phillips | https://www.phillips.com/detail/206851 | 2026-11-06 | not stated |
| 51 | Phillips lot 380 (CH060224) | Phillips | https://www.phillips.com/detail/CH060224/380 | 2026-11-06 | not stated |
| 52 | Phillips lots 666 and 619 (HK060421) | Phillips | https://www.phillips.com/detail/HK060421/666 ; https://www.phillips.com/detail/HK060421/619 | 2026-11-06 | not stated |
| 53 | Phillips lot 639 (HK060219) | Phillips | https://www.phillips.com/detail/HK060219/639 | 2026-11-06 | not stated |
| 53a | Phillips lots 131–135 (NY060622) and 17–18 (NY060123), Unmounted Ruby | Phillips | https://www.phillips.com/auctions/auction/NY060622 ; https://www.phillips.com/auctions/auction/NY060123 | 2026-12-07 | 2022; 13 June 2023 |
| 54 | Rosser Reeves Ruby | Wikipedia | https://en.wikipedia.org/wiki/Rosser_Reeves_Ruby | 2026-11-06 | n/a |
| 55 | Geography of Myanmar / Thailand / Cambodia / Sri Lanka / Tanzania; Mogok; Cabo Delgado Province; Azad Kashmir (coordinates) | Wikipedia | see `ruby.json` → origins | 2026-11-06 | n/a |

## Gaps / could not verify

1. **Mindat** (loc-7058) returned 403, so the Hunza/Nagar district question rests on Gemdat, GSP, GIA and Gübelin.
2. **Pakistan:** no current production data; the only production figure (0.1 million ct, 1979–1994) and size/grade shares are from one GSP map sheet. No elevations. The Pêcher et al. and Pardieu & Soubiraa papers in GIA's table were not opened. No GIA lab note on Pakistani ruby after 1982 was found in this session.
3. **Nangimali's position** in the Nanga Parbat massif: the paper's English text says "southern part", the French text "partie septentrionale" (northern). The guide gives only "Neelum Valley".
4. **Basha Valley (Bisil)** and **Batakundi**: GIA 2010 table only; Batakundi's row is ambiguous across a page break.
5. **Price data is thin.** Public results come mostly from rings (diamonds and mount included), Phillips pages state neither the sale date nor whether premium is included, and CHF/HK$ conversions use page estimates or 7.8 HK$/US$. No public heated-ruby result under 5 ct, no glass-filled result, no Pakistani result, no commercial-grade result was found.
6. **No lab or trade-press source gives a percentage premium** for unheated over heated ruby, or for Burmese over Mozambican ruby.
7. **Sunrise Ruby figures disagree:** CHF 28.2 million (Sotheby's), US$30.3 million (National Jeweler), US$1,266,901 per carat and a $32.4 million headline (GIA). The guide gives the National Jeweler dollar figure and notes GIA's per-carat figure.
8. **Estrela de Fura treatment** is not stated in the two articles opened.
9. **Gübelin harmonization press release** returned 404; the agreement (1 Nov 2015) is taken from SSEF's 2017 slides, which reproduce it.
10. **Frequency of flux healing, diffusion and dye in ruby**: no source gives a share.
11. **Lotus Gemology's "Royal Red" definition** was not opened; it is mentioned only as a term seen on a report.
12. **Thai/Cambodian activity today:** only IGS says production is negligible.
13. **Linde synthetic star ruby (late 1940s):** snippet only.

## Lead's check (7 December 2026)

Re-opened Phillips NY060622 lot 134 (1.92 ct unmounted, SSEF Burma, no indications of heating, sold $42,840 ≈ $22,310/ct) — confirmed. The Geological Survey of Pakistan ruby map is a PDF that could not be read as text here, so the figures that rested on it alone (about 20 mining centres as of 2010; marbles running more than 100 km west of Hunza) were taken out of the guide. GSP stays cited only beside other sources.
