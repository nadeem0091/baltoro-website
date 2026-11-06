# Emerald: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 6 November 2026.
The guide text is written from these notes, in our own words. The structured data the import script reads is `emerald.json` next to this file (`GUIDE=emerald DRY_RUN=1 npm run guides:import` printed "DRY RUN: nothing was saved." with no problems).

Gem tree slug: `emerald` (Beryl family). No type nodes in the tree, so the guide uses four trade categories with a color hex: Fine green, Light and commercial green, Trapiche emerald, Cat's-eye and star emerald.

## How this was checked

Pages were opened directly (curl to text, or WebFetch) on 6 November 2026. Snippet-only items are marked and are not used in the JSON.

Blocked or broken: **Mindat** (HTTP 403 "Just a moment", not used); **Gemdat emerald page** (gem-1375) loads properties, treatments and synthetics, then stops with a PHP "Fatal error" before its locality list, so Gemdat localities come from Gemdat's separate locality pages; **IGS sub-articles** (emerald enhancements, sources, lab-created emeralds, grading and pricing, emerald value) return only a members wall; **Rapaport** (403); **Heritage Auctions** (403, JS wall); **christies.com** (blocked for the search tool; christies.com.cn lot pages open but show no price); **Sotheby's** results (login required); Gem-A's page would not load by curl but opened through WebFetch.

## Choices made for the guide

- **Localities.** A place is in the table only with two independent sources. Pakistan rows: Swat Valley (Mingora and the other Swat mines), Gujar Killi, Gandao (Mohmand), Barang (Bajaur), Chitral and Khaltaro (Gilgit-Baltistan). Every one has at least two sources (see section 3).
  - **Left out:** Basha Valley, Doko (Gilgit-Baltistan), listed only by GIA's 2010 table. Pala's "new find emerald" entries for the Shigar/Braldu area are one dealer source with no locality detail. The Bucha locality appears only in an IGS property table.
  - **Gujar Killi** gets its own row because GIA (2020) names it the most important Swat source of high-quality stones. Gemdat puts it in Shangla District, while GIA groups it with Swat. The row says "Swat and Shangla".
  - **Mohmand and Bajaur:** the GIA 1989/2010/2020 sources call them tribal agencies (FATA). The guide writes "Khyber Pakhtunkhwa (Mohmand; formerly a tribal agency)". This uses the current province name for the former agencies. It is not linked to a map pin.
  - **Khaltaro** is linked to the existing `haramosh` origin. Laurs et al. (1996) and Hanser et al. (2023) both place it in the Haramosh mountains, and Gemdat places it in Gilgit District. Activity is set to "sporadic": Hanser et al. say its mining "has ceased almost entirely".
  - **No elevations or production figures in the JSON.** Bowersox (1989) gives Gujar Killi at 2,057 m, and Hanser (2023) gives Chitral output of 130 kg (2021) and over 300 kg (2022). These are single sources, so they are kept in the notes only. GIA (2020) cites a reserve estimate of almost 70 million carats for Pakistan (single, secondary). It is not used.
- **Map places.** New: Khyber Pakhtunkhwa (region under Pakistan, 34.0, 71.3 from its Wikipedia article), Colombia (4, −72), Zambia (−15, 30), Zimbabwe (−20, 30) and Russia (60, 100), all from the Wikipedia "Geography of …" infoboxes.
  - **Ethiopia is not added:** the "Geography of Ethiopia" page has no country infobox coordinates (the first coordinate on the page belongs to a feature in the text). It stays a table-only row.
  - **No regions outside Pakistan are added.** The import script stores `country: 'Pakistan'` for every new non-country place, so a Colombian or Zambian region would be mislabeled. This is noted for the lead, and no file outside docs was touched.
- **Emerald vs green beryl.** Sources agree that a boundary exists but do not agree where it sits.
  - GIA uses comparison stones for "dark enough and saturated enough".
  - IGS: the modern definition rests on color and allows vanadium, but some gemologists (Arem) accept chromium only.
  - I found no SSEF, Gübelin or GRS published rule (search snippets only), so the guide says labs differ and does not name a lab's threshold.
- **Treatment wording.** The prevalence is "90 percent or more" (GIA care page, citing estimates) and "standard industry practice" (IGS). The degree scale (none/insignificant, F1 minor, F2 moderate, F3 significant) is taken from the LMHC sheet IS5 and GIA's FAQ. Filler-type naming since Dec 2024 comes from IGR plus GemsWorld 2026. Resin prevalence is set to "unknown": no source gives a share.
- **Disagreements kept visible.**
  - Egypt's first mines: GIA's encyclopedia says they are "believed" to date to 3500 BC, but the GIA lore page says they were active "from at least 330 BC". The guide gives no date.
  - Toughness: GIA says "fair to good", while IGS rates wearability "Poor".
  - Panjshir clarity: a dealer says "exceptional clarity", while Hanser (2023) found samples "quite fractured". Both are given.
  - Swat trapiche arms: GIA (2020) found hematite and graphite, while Gao et al. (2019, cited by GIA) found magnetite. Both are given.
  - Swat ranking: Bowersox (1989, citing Kazmi) puts Mingora first by size, while GIA (2020) puts Gujar Killi first for high quality.
- **Not used:**
  - Cedarwood-oil-evaporates claims from retailer pages.
  - Skyjems "encyclopedia" pages, which contradict each other on lab scales.
  - The Heritage 2.95 ct US$40,000 result (snippet only, the page was blocked).
  - The Christie's 15.67 ct CHF 40,000 result (snippet only; the page I opened shows no price).
  - Sotheby's estimates (no results visible).
  - "US and Japan buy over 75%" (IGS only, undated).
  - The 1963 vanadium redefinition date (IGS only; mentioned below as single-source).
  - The Bactrian emerald and Mughal history.

## Price rows: how each range was set

All USD per carat, researched November 2026. Auction prices include buyer's premium and count as retail. Per-carat figures from auctions are my own arithmetic (price ÷ carats).

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Commercial to good green, clarity enhanced, any size, retail (auction) | $350–550 | Bonhams 2015 lot 1038 (9.04 ct Colombia, GIA F2, US$3,125 = ~$346/ct); Bonhams 2021 lots 4037 (5.30 ct Colombia, clarity enhanced, US$2,295 = ~$433/ct) and 4036 (Zambia pair 1.86 ct, US$1,020 = ~$548/ct) | Low | Three results in two sales six years apart, but **one auction house**. The lead may prefer to drop this row: the brief asks for 2 independent sources, and separate Bonhams sales may not count as independent. |
| Fine green, 1–3 ct (about 2–3 ct), wholesale | $4,000–7,000 | JCK, Aug 2026 (GemGuide July–Aug 2026: upper-fine 2–3 ct Zambian $4,500–6,300, Colombian $5,500–7,000); National Jeweler 2017 (dealer M. Nemeth: Ethiopian 2–3 ct $4,000–5,000) | Low | Two independent publications agree on the low thousands. The 2017 figure is old and for one origin, and GemGuide reaches us second-hand through JCK. |

**Left out of the table:**
- **Origin premium figures.** GemGuide via JCK gives about 14% at 0.5 ct and close to 70% at 15 ct. This is one source, so it is in the text.
- **Dealer trays and the 15.7 ct stone.** One NY dealer showed fine Zambian stones at $4,000/$9,000/$15,000 per ct, and another priced a moderately oiled 15.7 ct Zambian at $1,100/ct wholesale. Both are in the same JCK article, so they appear in the text only.
- **The untreated 2.95 ct Colombian stone.** Bonhams, Mar 2026: $83,050, about $28,150/ct. Single result; in the text.
- **The HK$ results.** Bonhams HK, Nov 2025: a pair of unmounted Colombian stones of 25.10 + 24.22 ct sold for HK$1,210,500. It is not converted to USD and not used.
- **The Panjshir dealer range.** US$1,000–60,000/ct (JNA 2025). One dealer; in the text.
- **Rough prices.** Gemfields Kagem higher-quality rough averaged $146.08/ct (May 2026), and commercial rough $7.46/ct (Nov–Dec 2025) and $9.72/ct (Sept 2026). These are company data; National Jeweler only repeats them, so they are not independent. They are in the text.
- **Record auctions.** The Rockefeller Emerald (about $305,000/ct, 2017; National Jeweler and JCK) and Elizabeth Taylor's pendant ($280,000/ct, 2011; GIA) are in the text, not the table. They are mounted, historic single stones, not a market range.
- **The "minor vs none" premium.** No two sources quantify it, so the text says "not well documented".
- **Pakistan-specific prices.** None found.

---

# Full notes (every claim with its URL)

Compiled 2026-11-06. Every bullet names the page I actually opened, unless it is marked "(snippet only, not opened)". Claims are paraphrased. "[single source]" marks a key fact I could confirm from only one source.

## 1. Properties

- Formula Be3Al2Si6O18; RI 1.577–1.583; birefringence 0.005–0.009; SG 2.72; Mohs 7.5–8; crystals described as flat-topped green hexagonal columns. Source: Emerald, GIA Gem Encyclopedia, https://www.gia.edu/emerald (accessed 2026-11-06).
- IGS gives the formula as "Be3Al2Si6O18 + Cr (+V)", hexagonal, uniaxial negative, and RI 1.569–1.602, birefringence 0.004–0.010 and SG 2.68–2.78, all varying by source. It also lists:
  - Mohs hardness 7.5–8, dispersion 0.014, cleavage indistinct, fracture conchoidal to uneven, vitreous luster.
  - Pleochroism blue-green/yellowish-green, rarely blue/yellowish-green.
  - Heat sensitivity "Yes" and wearability "Poor".
  - Phenomena: chatoyancy (very rare).
  - Source: Emerald Value, Price, and Jewelry Information, IGS, https://www.gemsociety.org/article/emerald-jewelry-and-gemstone-information/ (accessed 2026-11-06; updated November 1, 2022).
- Gemdat lists:
  - RI 1.565–1.602 (Lazzarelli 2010), with typical values by origin: 1.568 Colombia, 1.565 Brazil, 1.580 Zambia/Zimbabwe, 1.578 Afghanistan/Pakistan/India, 1.577 Ural, 1.580 Madagascar.
  - Birefringence 0.004–0.010; SG 2.67–2.78 (2.70 for Afghanistan/Pakistan/India; 2.71 Ural).
  - Mohs 7.5–8; tenacity brittle (O'Donoghue 2006); cleavage indistinct; dispersion 0.014.
  - Strong dichroism, yellow-green to blue-green; fluorescence usually inert.
  - Chelsea filter: pinkish to "wine red" depending on chromium (Afghanistan/Pakistan commonly pinkish to wine red).
  - Source: Emerald, Gemdat.org, https://www.gemdat.org/gem-1375.html (accessed 2026-11-06).
- Toughness "fair to good", so more care is needed than with ruby or sapphire. Source: Emerald Care and Cleaning Guide, GIA, https://www.gia.edu/emerald-care-cleaning (accessed 2026-11-06). Brittle: Gemdat (above). Gem-A also says emerald is brittle (see below).
- Cause of color:
  - GIA says chromium, vanadium and iron cause the color. Source: Emerald Quality Factors, GIA, https://www.gia.edu/emerald-quality-factor (accessed 2026-11-06).
  - Gemdat: green from Cr3+ and/or V3+ in octahedral coordination (Hanneman 2011).
  - IGS: chromium, vanadium or both.
  - Gem-A: "traces of chromium and vanadium". Source: Buying Guide: Which Gemstones Are In The Beryl Family?, Gem-A, https://gem-a.com/gem-hub/gemstones-beryl-family-emerald-aquamarine/ (opened via WebFetch 2026-11-06; dated August 21, 2019).
- Fluorescence:
  - IGS: natural untreated emerald is usually inert or weak orange-red to red. Oil in emeralds glows moderate yellow-green under long-wave UV. Iron quenches fluorescence.
  - Gemdat: usually inert.
  - Bowersox (1989): Gujar Killi stones were inert to long- and short-wave UV, consistent with high iron.
- Zambian emeralds can have an unusual blue tone, with blue-green/yellow-green pleochroism, from high iron (0.73%). Crystals can be strongly color-zoned. Source: IGS info page [iron detail single source].

## 2. Basics: definition, emerald vs green beryl

- GIA: emerald is the "green to bluish green variety of beryl". Experts disagree about how much green separates emerald from green beryl. Some in the trade call any chromium-colored green beryl emerald, while most gemologists, labs and dealers reserve the name for stones that are not "too light". GIA uses lab-graded comparison stones to decide whether a stone is "dark enough and saturated enough". Source: Emerald Description, GIA, https://www.gia.edu/emerald-description (accessed 2026-11-06).
- IGS: emerald is medium or darker green to blue-green beryl colored by Cr, V or both. Before 1963 the definition was limited to chromium. A large Brazilian deposit of vanadium-colored beryl led to the change [single source for 1963]. Some gemologists, including Joel Arem, define emerald strictly as chromium-bearing and call vanadium-colored stones green beryl. Light to medium-light chromium-colored stones are sometimes sold as emerald but could be considered green beryl. Source: IGS info page.
- Not found (snippets only): a published SSEF, Gübelin or GRS threshold. Search results attributed a 0.1% Cr proposal to Wood and Nassau (snippet only, not opened). Not used.
- Jardin: GIA describes mossy, garden-like inclusions called "jardin" (GIA quality). IGS: jardin, French for "garden" (IGS info page).
- Eye-visible inclusions are typical and accepted. Eye-clean emeralds are very rare and especially valuable. Inclusions that reduce transparency sharply lower value. Source: GIA quality.
- Gemdat: "Emeralds without inclusions are rare and should be considered as highly suspicious" (Lazzarelli 2010). Crystals average 2–5 cm long. Flawless faceted stones over 5 ct are rather rare. Source: Gemdat gem-1375.
- Birthstone May; anniversaries 20th and 35th. Sources: GIA /emerald; Emerald History and Lore, GIA, https://www.gia.edu/emerald-history-lore (accessed 2026-11-06). IGS also gives May.

## 3. Localities

General
- GIA's 2000–2010 localities table lists "Beryl–Emerald" in 18 countries: Madagascar, Mozambique, Nigeria, Somalia (Awdal), South Africa, Tanzania, Zambia, Zimbabwe, Afghanistan, China, India, Pakistan, Russia, Australia, Canada, USA, Brazil and Colombia. Source: G&G Data Depository, Diamond and colored stone localities active 2000–2010, GIA, https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf (accessed 2026-11-06). (My count of the emerald entries.)
- IGS: South America (Colombia, Brazil) is the center of mining, and Africa is second (Zambia, Zimbabwe, Madagascar, Nigeria). Ethiopia has produced some high-quality emerald since 2016. Afghanistan and China are other notable sources. Source: IGS info page.
- Gemdat (Schumann 2001): emerald forms by hydrothermal processes associated with magma, and by metamorphism. Hosts include biotite schists, clay shales, limestones and pegmatites. Alluvial deposits are unlikely because emerald's density is close to quartz. Source: Gemdat gem-1375.

Colombia
- Boyacá: Chivor, Coscuez ("Cosquez" in the table), Muzo, Pava; Maripí (La Pita): Polveros; San Pablo de Borbur: Peñas Blancas. Cundinamarca: Gachalá, Yacopí. Source: GIA 2010 PDF.
- IGS table: Chivor (cracks in dark schist, blue-green), Muzo (calcite veins in dark shale, yellow-green; parisite crystals only known from Muzo), Gachalá, Borbur, Coscuez, and trapiche (in biotite). One reference says Muzo is yellowish green and Chivor blue-green, and it can take a trained eye to tell them apart. Source: IGS info page [Muzo/Chivor color: single source].
- GIA's description page shows a rough emerald from the Coscuez mine. Source: GIA /emerald-description.
- Colombian three-phase inclusions (salt, liquid, gas). Sources: GIA /emerald; Gem-A beryl page; Gemdat gem-1375.
- Fura Gems took control of Coscuez in 2018, ran a 240,000 ct rough auction in Bogotá in June 2023, and asked to suspend operations in September 2025 after violent incursions. Fedesmeraldas reported Colombian emerald exports falling from $182 million (2023) to $116 million (2025). Source: As Colombia Stumbles, Zambia Steadies the Emerald Trade, JCK, https://www.jckonline.com/editorial-article/zambian-emerald-trade/ (accessed 2026-11-06; by Sam Cooley, August 26, 2026) [single source].
- Gemdat's significant stones are all Colombian. Source: Gemdat gem-1375.
  - Emerald Unguentarium, 2,860 ct.
  - Mogul Emerald, 217.80 ct.
  - Hooker, 75.47 ct.
  - Chalk Emerald, 37.80 ct (Smithsonian).
  - Duke of Devonshire (Chatsworth).
  - Gachalá (Smithsonian).
  - Patricia crystal.
- The Gachalá emerald, 858 ct, from the Vega de San Juan mine, is shown at the Smithsonian's NMNH. IGS says the largest emerald crystal extant is 16,020 ct, from Muzo. The Banco de la República in Bogotá holds crystals of 220–1,796 ct. Source: IGS info page [16,020 ct: single source; not used].

Zambia
- Copperbelt, Luanshya–Kafubu: Chantete, Grizzly, Kagem, Pirala. Source: GIA 2010 PDF.
- IGS table: Miku, Mufulira and Kitwe (schists), and Kafubu (RI 1.592–1.602, SG 2.77). Inclusions: black biotite specks, tourmaline, magnetite. Source: IGS info page.
- GIA: Zambian emeralds are said to be cooler and more bluish than Colombian, but appearance overlaps. Source: GIA quality.
- JCK 2026 says Kagem "supplies roughly a quarter of the world's emeralds" [single source; not used], and that in 2024 it produced 159,351 ct of premium-quality emerald [single; not used]. A dealer sees much Zambian material with minor oil, "sometimes none at all". Source: JCK 2026.
- Gemfields' Kagem higher-quality auction (4–21 May 2026): US$26.8 million, average US$146.08/ct, 183,385 ct sold. Source: Auction Results – Higher-Quality Emeralds (RNS, 22 May 2026), Gemfields via Ticker, https://www.ticker.app/lse/GEM/rns/2026-05-22/Auction-Results-Higher-Quality-Emeralds/3540F (accessed 2026-11-06).
- Gemfields' commercial-quality auction (24 Aug–10 Sept 2026): US$29.6 million, average US$9.72/ct. Sources: Auction Results – Commercial-Quality Emeralds (RNS, 11 Sept 2026), Gemfields via Investegate, https://www.investegate.co.uk/announcement/rns/gemfields-group-limited--gem/auction-results-commercial-quality-emeralds/9766633 (accessed 2026-11-06); National Jeweler, Sept 14, 2026, https://nationaljeweler.com/articles/15312-gemfields-sells-all-lots-at-first-emerald-auction-in-9-months (accessed 2026-11-06). NJ adds that the previous commercial auction (Nov/Dec 2025) averaged $7.46/ct, and that Kagem paused production from Jan 2025 to May 2025.

Brazil
- Bahia: Anajé, Brumado (Serra das Éguas), Campo Formoso (Socotó), Pilão Arcado (Salininha), Pindobaçu (Carnaíba). Goiás: Pirenópolis, Santa Terezinha (Campos Verdes). Minas Gerais: Conselheiro Pena (Itatiaia, Hematita, Itinga) and Itabira (Belmont, La Rocha, Nova Era, Piteiras). Also Rio Grande do Norte (Lajes) and Tocantins (Monte Santo, Paraíso do Tocantins). Source: GIA 2010 PDF.
- IGS table: Bahia (Carnaíba in mica schist), Goiás (Santa Terezinha in talc and biotite schist, bluish green) and Minas Gerais. Emeralds from Itabira "rival the best Colombian stones" [single]. Source: IGS info page.
- GIA's quality page shows a 5.30 ct Brazilian example. Source: GIA quality.
- Belmont Emeralds (Belmont mine, Minas Gerais) sells rough by tender, and India is its main buyer of rough. Source: GemsWorld 2026, JNA, p. 20–21, https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/20 (accessed 2026-11-06).

Afghanistan
- Badakhshan (Khash), Laghman (Shamya), Nuristan (Gamitha, Korgun, Lamonda, Titin) and Panjshir (Panjshir Valley: Bismal). Source: GIA 2010 PDF.
- IGS shows emeralds on matrix from the Panjshir Valley, Parwan Province. Source: IGS info page.
- Hanser et al. (2023) studied Panjshir and Laghman emeralds. Panjshir samples were mostly saturated green, semi-transparent and quite fractured. Source: Hanser et al. 2023 (below).
- Panjshir Gems (Dubai) describes Panjshir emeralds as deep green with exceptional clarity, priced from US$1,000 to US$60,000/ct, with 8.6 ct no-oil stones. Source: JNA November/December 2025, p. 26, https://news.jewellerynet.com/uploads/ebook/jna/2025/November2025/26 (accessed 2026-11-06) [dealer].

Ethiopia
- A new deposit was found in the villages of Kenticha and Dermi, Seba Boru district, traded at Shakiso, about 160 km north of the Dubuluk deposit. The material is schist-hosted, similar to Brazil and Zambia. SG averages 2.73 and RI is 1.581–1.589. Most is commercial grade, but fine crystals can give stones that need no clarity enhancement. In late 2016 the area was temporarily closed, and buyers now need written permission. Source: A New Discovery of Emeralds from Ethiopia, G&G Spring 2017, GIA, https://www.gia.edu/gems-gemology/spring-2017-gemnews-new-discovery-emeralds-ethiopia (accessed 2026-11-06).
- IGS: Ethiopia has produced high-quality emeralds since 2016, with grass-green to blue-green colors that need no oil. Source: IGS info page.
- National Jeweler: a new deposit started producing around the previous August. It is schist-hosted like Zambia and Brazil. The Ministry reported over 100 kg of rough (about 500,000 ct) by the end of January. A dealer could sell 2–3 ct stones at US$4,000–5,000/ct. Source: 5 things to know about Ethiopian emeralds, National Jeweler, https://nationaljeweler.com/articles/838-5-things-to-know-about-ethiopian-emeralds (accessed 2026-11-06; 2017).

Madagascar, Russia, Zimbabwe and others
- Madagascar:
  - GIA: Fianarantsoa, Mananjary area (Ambodibakoly, Ifanadiana, Irondro, Kianjavato, Morafeno), and Toliara (Ianapera). Source: GIA 2010 PDF.
  - IGS: Ankadilalana mine, in mica schist. Source: IGS info page.
  - Star emeralds come mostly from Brazil and Madagascar. Source: GIA 2024 (below).
- Russia:
  - GIA: Middle Urals (Asbest: Marinskiy; Izumrud: Cheremshansk, Krasnobolotnoe, Malyshevsk, Sverdlovsk). Source: GIA 2010 PDF.
  - IGS: Urals emerald in biotite-chlorite schists, with actinolite "bamboo cane" inclusions. Gemdat also notes actinolite in a "bamboo cane" pattern for Ural stones.
- Zimbabwe:
  - GIA 2010 lists Mashonaland West, Masvingo and Midlands, the last including the Sandawana group of mines (Zeus, Vidan East, Machingwe and others) under Mberengwe.
  - GIA quality: Sandawana stones are tiny but vividly colored, averaging about 0.05–0.25 ct and rarely over 1.50 ct.
  - Gemdat: Zimbabwe stones contain long tremolite needles.
- Tanzania (Lake Manyara, Sumbawanga), South Africa (Gravelotte) and USA (North Carolina, Hiddenite). Sources: GIA 2010 PDF; IGS info page tables. Not used in the JSON, to keep the table short.
- Egypt:
  - GIA /emerald: the first known emerald mines, "believed" to be worked as early as 3500 BC.
  - GIA lore: active from at least 330 BC into the 1700s.
  - **The two GIA pages disagree on dates**, so the guide gives none.
- South Africa holds the oldest emeralds, at 2.97 billion years. Source: GIA /emerald [single; not used].

PAKISTAN (the two-source check for each claim)
- **Swat Valley (Khyber Pakhtunkhwa).**
  - **Discovery, 1958.** In 1958 goatherds found green crystals on a hill north of Mingora. Source: Gemstones of Pakistan: Emerald, Ruby, and Spinel (E. J. Gübelin), G&G Fall 1982, GIA, PDF https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf (accessed 2026-11-06).
    - Second source: GIA 2020 says "Mingora, Pakistan's earliest emerald mine, was discovered in 1958". Source: Inclusion and Trace Element Characteristics of Emeralds from Swat Valley, Pakistan, G&G Fall 2020, GIA, https://www.gia.edu/gems-gemology/fall-2020-trace-element-characteristics-emeralds (accessed 2026-11-06).
    - Third source: Gemdat says the field was discovered in 1958 and systematically mined since 1979. Source: Mingora emerald deposit, Gemdat, https://www.gemdat.org/loc-13756.html (accessed 2026-11-06).
  - **Mines.** GIA (2020) names five Swat mines: Shamozai, Mingora, Gujar Killi, Charbagh and Makhad. Gujar Killi is "the most important source of high-quality emeralds, followed by Mingora". GIA (2010) lists the Swat Valley under NWFP: Charbagh, Gujar Kili, Makad, Mingora.
  - **Early operation.** GIA (2020): the state-owned Gemstone Corporation of Pakistan first ran the mines, and private companies took over from the early 1970s. Swat emeralds first appeared on the world market at Tucson in 1981 (citing Kazmi et al. 1986).
  - **Geology.** The deposits are in the Indus suture zone mélange (Mingora ophiolitic mélange), in carbonate-magnesite-talc-altered ultramafic rocks. Sources: GIA 2020; Bowersox 1989 (below); Gübelin 1982 ("dolomitic talc schists"); Gemdat Mingora (talc-dolomite schists, about 50 m thick, in an ophiolite mélange).
  - **Properties.**
    - GIA 2020: RI 1.580–1.600, birefringence 0.006–0.011, SG 2.70–2.82, with higher RI and SG than Afghan emeralds.
    - Gübelin 1982: mean ne 1.588 and no 1.596 on 70 specimens, birefringence 0.007.
    - Gemdat Pakistan: RI 1.582–1.602, density 2.75–2.78. Source: Pakistan, Gemdat, https://gemdat.org/loc-14323.html (accessed 2026-11-06).
    - IGS table: Mingora 1.588/1.596, SG 2.78; Swat (general) 1.588–1.593 / 1.595–1.600, SG 2.75–2.78.
  - **Size.** GIA 2020: rough typically under 1 ct, some over 15 ct. Gübelin 1982: crystals over one carat are relatively rare. Gemdat Pakistan: cut stones usually do not exceed 1 ct, and good 2–3 ct stones are very rare.
  - **Color.** GIA 2020: polished stones typically dark, slightly bluish green.
  - **Trapiche-type crystals.** GIA 2020 says they were found at the Fizzaghat mine near Mingora (citing Khan 2018).
    - Structure: colorless core, light green zone, green rim and six black arms of hematite and graphite. Gao et al. (2019, cited) found magnetite arms instead.
    - In Colombian trapiche the arms are mainly carbonaceous material and albite (citing Ohnenstetter 1998).
  - **Fillers found.** Some Swat samples showed infrared spectra typical of cedarwood oil and Araldite 6010. No green fillers were seen. Source: GIA 2020.
- **Gujar Killi.**
  - **Location.** About 24 km ENE of Mingora, Swat District. Source: The Gujar Killi Emerald Deposit, Northwest Frontier Province, Pakistan (Bowersox and Anwar), G&G Spring 1989, GIA, PDF https://cms.gia.edu/dam/jcr:b676f440-9e7c-4e84-bd5e-a44696806602/the-gujar-kill-emerald-deposit-northwest-frontier-province-pakistan.pdf (accessed 2026-11-06).
  - **Production and rank.** Thousands of carats since 1981. Kazmi et al. ranked it second in Pakistan after Mingora, "clearly surpassing the deposits identified at Barang and Khaltaro". Rough usually 1–10 ct; crystals up to 197 ct.
  - **The stones.** Medium to dark bluish green, high Fe and Cr. RI 1.589/1.599, birefringence 0.010, SG 2.71–2.72, inert to UV. Cutters should keep small stones shallow ("window") to avoid a blackish tone. Good for 0.10–0.35 ct stones.
  - **Mining.** Snowbound in winter; open-cast workings. The mine elevation is given as 2,057 m [single source; not used].
  - **Gemdat.** Places Gujar Killi in Shangla District, near the Shangla pass, "of economic importance due to the high quality". Source: Gujar Killi Emerald Deposit, Gemdat, https://gemdat.org/loc-11563.html (accessed 2026-11-06).
- **Mohmand (Gandao).**
  - GIA 2010: "Federally Administered Tribal Areas—Bajaur, Mohmand: Gandao".
  - GIA 2020: four deposits, "Swat Valley in Swat District, Gandao in Mohmand Agency, Barang in Bajaur Agency, and Khaltaro in Gilgit-Baltistan (Khan, 2018)". The Swat deposit is the largest.
  - Hanser 2023: emeralds were rediscovered "in the Swat and Mohmand districts" in the late 1950s to mid-1960s (citing Kazmi & Snee 1989).
  - Pala lists "Mohmand Agency – Emerald". Source: Pakistan's Gemstones: An Overview, Pala International, https://palagems.com/pakistanoverview (accessed 2026-11-06).
- **Bajaur (Barang).**
  - GIA 2020: Barang in Bajaur Agency, and "At present, the Barang deposit and the Gujar Killi and Mingora mines … are the main producers of Pakistani emeralds".
  - Bowersox 1989 names the Barang deposit.
  - GIA 2010 lists Bajaur, and Pala lists "Bajaur Agency – Emerald, garnet, and orange-colour scapolite".
  - A gem atlas snippet calls the Barang–Turghao area of "no commercial significance" (snippet only, not opened). This conflicts with GIA 2020; the guide follows GIA.
- **Chitral (Khyber Pakhtunkhwa).**
  - Discovery and production: emeralds were found in the Chitral District in 2021. They occur in veins in quartz- and mica-rich host rocks (Arkari Formation metapelites with leucogranite). Production rose from 130 kg of loose emerald in 2021 to over 300 kg in 2022 [single source; not used in the JSON]. The access road reached the mine site in 2022.
  - Character: Chitral stones lack three-phase inclusions, have a strong Fe2+ absorption near 830 nm, and are elevated in Cs and Li.
  - Source: Comparison of Emeralds from the Chitral District, Pakistan, with other Pakistani and Afghan Emeralds (Hanser, Stephan, Gul, Häger, Botcharnikov), The Journal of Gemmology 38(6), 2023, pp. 582–599, PDF via DGemG, https://blog.dgemg.com/images/Publications/2024_03_15_Emerald-Pakistan/Hanser-et-al_Emerald-Chitral.pdf (accessed 2026-11-06). Abstract page: https://blog.dgemg.com/en/research/155-emerald-chitral.html (accessed 2026-11-06).
  - Second source: GIA studied a Chitral parcel in Nov 2023 that matched Hanser et al.'s data. It included an 11.31 ct cat's-eye and a 4.99 ct star, the first phenomenal emeralds GIA knew of from Chitral. Source: Phenomenal Emeralds from Chitral, Pakistan, G&G Spring 2024, GIA, https://www.gia.edu/gems-gemology/spring-2024-gemnews-phenomenal-emeralds-from-pakistan (accessed 2026-11-06).
- **Khaltaro (Gilgit-Baltistan), Haramosh Mountains.**
  - Geology: emerald in 0.1–1 m hydrothermal veins and granitic pegmatites cutting amphibolite in the Nanga Parbat–Haramosh massif, with quartz, albite, tourmaline, muscovite and beryl. Muscovite from a pegmatite is dated to 9.13 Ma. Source: Laurs, Dilles and Snee, Canadian Mineralogist 34(6):1253–1286 (1996), USGS Publications Warehouse abstract, https://pubs.usgs.gov/publication/70018270 (accessed 2026-11-06).
  - Second source: Hanser et al. 2023 report emeralds found near Khaltaro in 1985 (citing Laurs et al. 1996), "the first Pakistani findings outside the 'emerald belt'". Their two Khaltaro samples came from old stock, "since mining of this locality has ceased almost entirely".
  - Third source: Gemdat lists Khaltaro, Gilgit District, Gilgit-Baltistan, with beryl var. emerald. Source: https://www.gemdat.org/loc-109648.html (accessed 2026-11-06).
  - Also named by GIA 2020 and Bowersox 1989.
  - A 70 km E of Gilgit location, a 4,200 m altitude and "mostly inclusion-rich" all come from IRD PDFs (snippet only, not opened; the downloads failed). Not used.
- **Basha Valley, Doko (Gilgit-Baltistan):** GIA 2010 only [single source; left out].
- **Pala's "emerald (new find)"** entries for Gilgit/Hunza/Shigar and for the Shigar/Braldu area come from one dealer page with no detail [single; left out].
- **Antiquity:** Hanser 2023 cites Giuliani et al. (2000): a Gallo-Roman earring emerald has an oxygen-isotope signature "known only from emeralds of the Swat Valley". It suggests mining since antiquity [one study, cited second-hand; labeled "one isotope study" in the guide].
- Gemdat Pakistan (Kievlenko 2003) says emeralds entered the world market from NWFP in the early 1980s. Typical inclusions are dolomite, calcite, fuchsite, chromite and talc. Source: Gemdat loc-14323.
- Mindat locality pages for Swat were not opened (403).

## 4. Treatments

- **Prevalence.**
  - GIA: estimates suggest 90 percent or more of emeralds have filled fractures (GIA care page).
  - IGS: oiling is "the standard industry practice". Stones are immersed in colorless oil or resin, often in a vacuum. Green oils and hardened epoxy-like resins are "non-standard" (IGS info page).
  - Gem-A: most emeralds have fractures that are often filled with oil (Gem-A beryl page).
- **Fillers.**
  - GIA: surface-reaching fractures are filled with essential oils, other oils, waxes and artificial resins (epoxy prepolymers, other prepolymers including UV-setting adhesives, and polymers). Stability varies, and the amount of filler can range from insignificant to major. Care: avoid heat, changes in air pressure (such as an airline cabin) and chemicals; filled emeralds can be damaged by hot dishwashing water. Source: Gemstone Treatments, GIA, https://www.gia.edu/gem-treatment (accessed 2026-11-06).
  - Gemdat: cedarwood oil fracture filling is common and not permanent; the filler can discolor or become damaged (GIA 2018, as quoted). Canada balsam, cedar resin and kerosene have been used. Gemdat also notes coated beryl (Lazzarelli) [single; not used]. Source: Gemdat gem-1375.
  - Cedarwood oil and Araldite 6010 were detected in Swat samples. Source: GIA 2020.
- **Degree grading.**
  - LMHC Information Sheet 5 (v4, Dec 2012) gives shared wording: "None / No indications of clarity enhancement"; "No / Insignificant"; F1 = minor; F2 = moderate; F3 = significant amount of oil/resin in fissures. Residues of dried filler are noted on reports. Coloured fissure filling and cavity filling are separate categories, and "emerald with/and resin (manufactured product)" is another. Note F: oil/resin fillers may be unstable at elevated temperatures and to chemicals, and unmounting before jewelry repair is recommended. Source: https://www.cisgem.com/download/IS5_20121209.pdf (accessed 2026-11-06).
  - GIA FAQ: F1 minor, F2 moderate, F3 significant. Minor means a slight effect on face-up appearance, and significant an obvious effect. Source: https://www.gia.edu/FAQ/gia-faq-analysis-grading-treated-emerald-f1-f2-f3 (accessed 2026-11-06).
  - GIA quality page: the Emerald Report, offered since early 2000, rates enhancement as minor, moderate or significant. It is not an overall clarity grade.
  - McClure et al. (1999) describe the method:
    - It classifies the size, nature, number and position of filled fissures, tested on more than 500 stones.
    - Other labs offered such reports earlier: SSEF, AGTA and Gübelin.
    - Dealers at the 1998 World Emerald Congress felt the amount of filler mattered more than its identity.
    - Filling is "not permanent" (unlike sapphire heating) and can hide fissures that affect durability, especially at corners.
    - Reports include a photo because filler may deteriorate or be added after the report.
    - Source: Classifying Emerald Clarity Enhancement at the GIA Gem Trade Laboratory, G&G Winter 1999, GIA, https://www.gia.edu/gems-gemology/winter-1999-classifying-emerald-clarity-mcclure (accessed 2026-11-06).
- **Filler identification.**
  - Since December 15, 2024, GIA has offered optional filler identification: Type A (oil, wax or natural resin), Type B (artificial resin), or not identifiable. It was initially free. Source: GIA Introduces Advanced Filler Identification for Emeralds, Italian Gemological Review, https://www.rivistaitalianadigemmologia.com/en/2025/05/16/gia-introduces-advanced-filler-identification-for-emeralds/ (accessed 2026-11-06; May 16, 2025).
  - Second source: GIA reintroduced filler identification at no extra cost in late 2024, saw strong demand in 2025, and will charge for it from 2026. Source: GemsWorld 2026, JNA, p. 25, https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/25 (accessed 2026-11-06).
- Detection aids: UV fluorescence can show filled fractures (McClure 1999); infrared spectroscopy identifies fillers (GIA 2020; IGR 2025).
- Disclosure: GIA says it is "necessary and legally required" for anyone selling a gem, consumer-to-consumer included, to disclose treatment. CIBJO and others require members to disclose. Source: GIA treatment page.
- **Value effect.** Less filler means a higher value, but no published price ratio from two sources was found. GemGuide ranges are "heavily modified" for treatment (JCK 2026). A Bonhams 2026 untreated 2.95 ct stone made about $28,150/ct, against GemGuide's $5,500–7,000 for upper-fine 2–3 ct Colombian; this suggests a large premium but is not a like-for-like comparison. Not well documented.

## 5. Synthetics, simulants and look-alikes

- **Two methods.** IGS: hydrothermal and flux. Both are costly and energy-intensive, with low yields, so synthetic emerald is expensive compared with other synthetics. Source: IGS info page.
- **IGS comparison table.**
  - Synthetics usually have slightly lower RI and birefringence than natural stones.
  - SG: natural 2.68–2.78 (usually over 2.69); flux 2.65–2.67; hydrothermal 2.67–2.71.
  - Flux stones show no water in their infrared spectrum and strong red UV fluorescence.
  - Chlorine is diagnostic of hydrothermal synthetics.
  - Natural stones have more Na, Mg and Fe (over 0.1%).
  - Flux inclusions: flux, platinum crystals, phenakite and a "Venetian blind" effect. Makers named: Chatham, Gilson, Lenix, Seiko and Russian flux synthetics.
  - Lechleitner overgrowths have birefringence 0.005–0.010.
  - Source: IGS info page.
- **Gemdat (Henn & Milisenda 2004).**
  - Flux synthetic: RI 1.553–1.580, SG 2.63–2.69, with flux "feathers" and "veils" and phenakite.
  - Hydrothermal synthetic: RI 1.563–1.585, SG 2.66–2.72, with swirl-like or chevron growth, phenakite crystals and "nails", and iron oxide residues.
  - Overgrowth on colorless beryl: RI 1.565–1.620, a characteristic crack pattern and patchy color zoning between facets.
  - Glass simulants have gas-bubble "fingerprints".
  - Source: Gemdat gem-1375.
- **Biron.** A hydrothermal synthetic from Western Australia, sold as faceted stones. It contains vanadium plus less chromium, has gold inclusions, is inert to UV, and has SG 2.68–2.71 and RI 1.569/1.573. Water in the IR spectrum confirms hydrothermal growth. Source: The Biron Hydrothermal Synthetic Emerald (Kane and Liddicoat), G&G Fall 1985, GIA, https://www.gia.edu/gems-gemology/fall-1985-synthetic-emerald-australia-kane (accessed 2026-11-06).
- **Simulants.** IGS names glass, YAG, green CZ, assembled beryl triplets and synthetic spinel. Source: IGS info page.
- **Not found / not used.** Tairus production details (snippets only); a dedicated GIA overview of all producers.

## 6. Quality factors and buying

- **Color.** The most desirable is "bluish green to pure green", vivid and not too dark, highly transparent and evenly colored. Too yellow or blue means another beryl variety, at a lower value. Source: GIA quality.
- **Clarity.** Eye-visible inclusions are accepted, eye-clean stones are very rare, and inclusions that cut transparency lower value. Source: GIA quality.
- **Cut.**
  - Almost all emeralds have significant fractures. Emerald is more brittle than corundum, and the emerald cut protects the corners. The table is usually perpendicular to the crystal length to show bluish green. Colombian rough can end up lighter after cutting. Source: GIA quality.
  - Gem-A: the emerald cut was developed to make the stone more wearable. Source: Gem-A beryl page.
- **Size.** Price rises "dramatically" with size, quality for quality. Stones of 1–5 ct are popular center stones. Source: GIA quality.
- **Trade names.** "Colombian" is used for vivid slightly bluish green of medium to medium-dark tone, whatever the origin. Less blue, more included stones are called "Russian" or "Siberian", and grayish stones "Zambian". Source: IGS info page.
- **Collector demand.** A Panjshir dealer says collectors favor 5–10 ct and larger solitaires (JNA 2025, dealer). Another dealer says top Colombian stones became harder to source in 2025 and rose by high-single to low-double digits (GemsWorld 2026 p. 22, https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/22, accessed 2026-11-06) [single, dealer; not used].

## 7. Care

- **GIA.** Avoid ultrasonic and steam: vibration weakens fractured stones, and steam can push oil or uncured resin out. Warm soapy water is safest. Heat can extend fractures. Light and chemicals can affect fillers. Source: GIA care page.
- **IGS.** Mechanical cleaning is not recommended. Ultrasonic, steam and boiling can shatter emeralds, or at least mean re-oiling. Use warm water, detergent and a soft brush. Source: IGS info page.
- **LMHC Note F.** Unmount filled stones before jewelry repair. Source: LMHC IS5.
- **GIA treatment page.** Avoid heat, air-pressure changes and chemicals; hot dishwater can damage filled emeralds. Source: GIA treatment page.

## 8. Folklore and history (folklore clearly marked)

- **Name.** From Greek "smaragdus", meaning green. Pliny: "nothing greens greener", and gem cutters rested their eyes on emerald. Source: GIA lore. IGS traces Greek smaragados, then Latin smaragdus, then Middle English esmeralde. Gemdat gives Greek "smaragdos", green stone.
- **Egypt and Cleopatra.** The first known emerald mines were in Egypt, and Cleopatra was known for her love of emerald. Sources: GIA lore; GIA /emerald.
- **Spanish conquest.** Spanish conquerors took emeralds in the 16th century, where the Incas had used them for about 500 years, and traded them for gold and silver. Source: GIA lore.
- **FOLKLORE.**
  - Emerald under the tongue let one foresee the future.
  - It revealed truth and a lover's oath, protected against evil spells, and made the wearer eloquent.
  - GIA's lore page also lists cures for diseases. These are omitted from the guide as health claims.
  - King Solomon legend: also on GIA's page; not used.
  - Source: GIA lore.
- **Hooker Emerald.** 75.47 ct, worn by Ottoman Sultan Abdul Hamid II. Sources: GIA lore; Gemdat (75.47 ct, Colombia).
- **Rockefeller Emerald.** 18.04 ct, octagonal step cut, in a Raymond Yard ring. Harry Winston bought it at Christie's New York on 20 June 2017 for $5.5 million ($305,000/ct), a per-carat auction record for emerald. Sources: Harry Winston Pays $5.5M for the Rockefeller Emerald, National Jeweler, https://www.nationaljeweler.com/fashion/jewelry-auctions/5566-harry-winston-pays-5-5m-for-the-rockefeller-emerald (accessed 2026-11-06); Rockefeller Emerald Sets Auction Record, JCK, https://www.jckonline.com/editorial-article/rockefeller-emerald-sets-auction-record/ (accessed 2026-11-06). The Guinness record page did not load its text (opened; no content). A GIA auction-update page failed to download.
- **Elizabeth Taylor's pendant.** Sold in 2011 for $6,578,500, or $280,000 per carat. Source: GIA /emerald [single for the figure; in the text as "GIA reports"].

## 9. Prices (all data seen)

- **Trade (wholesale).**
  - GemGuide July–Aug 2026 via JCK: upper-fine Colombian 2–3 ct $5,500–7,000/ct, comparable Zambian $4,500–6,300/ct. The Colombian premium is about 14% at 0.5 ct and approaches 70% at 15 ct, and GemGuide ranges are "heavily modified" for treatment.
  - Dealers in the same article: fine Zambian at $4,000, $9,000 and $15,000/ct (Eshed-Gemstar), and a moderately oiled 15.7 ct Zambian at $1,100/ct (Sam Millard).
  - Source: JCK 2026.
  - A dealer's 2–3 ct Ethiopian stones at $4,000–5,000/ct (2017). Source: National Jeweler 2017.
  - Panjshir Gems: US$1,000–60,000/ct (dealer). Source: JNA Nov/Dec 2025.
- **Auctions** (buyer's premium included; per-carat figures are my arithmetic).
  - 9.04 ct Colombia, GIA F2, sold US$3,125 (~$346/ct). Bonhams sale 22730, lot 1038, Los Angeles, 19 May 2015. https://www.bonhams.com/auction/22730/lot/1038/emerald/ (accessed 2026-11-06).
  - 5.30 ct Colombia pear, clarity enhanced (Stone Group report), sold US$2,295 (~$433/ct). Bonhams sale 27119, lot 4037, 30 Jun–9 Jul 2021. https://www.bonhams.com/auction/27119/lot/4037/emerald (accessed 2026-11-06).
  - Pair of Zambian stones, 0.99 + 0.87 = 1.86 ct, sold US$1,020 (~$548/ct). Same sale, lot 4036. https://www.bonhams.com/auction/27119/lot/4036/ (accessed 2026-11-06).
  - Other emerald lots in that sale (beads, carvings, matrix) were not used: lots 4038–4041.
  - 2.95 ct Colombia oval, GIA "no indications of clarity enhancements" (report Oct 31, 2025), sold US$83,050 (~$28,150/ct) against an estimate of US$6,000–8,000. Bonhams sale 31904, lot 90, Fine Jewelry California, 5 March 2026. https://www.bonhams.com/auction/31904/lot/90/an-unmounted-emerald/ and press release https://www.bonhams.com/press_release/41133/ (accessed 2026-11-06).
  - Pair of unmounted Colombian pear shapes, 25.10 + 24.22 ct, "vivid green", sold HK$1,210,500. Bonhams Hong Kong, 23 Nov 2025. https://www.bonhams.com/press_release/40733/ (accessed 2026-11-06). In HK$ and not converted.
  - 9.28 ct drilled bead, GRS Colombia, minor enhancement, sold £19,000. Bonhams 26567 lot 10. https://www.bonhams.com/auction/26567/lot/10/an-unmounted-emerald (accessed 2026-11-06). An antique bead, not comparable.
  - Estimates only, not used:
    - 1.53 ct Colombia, minor modification (Bellerophon), Bonhams HK Aug 2025, estimate HK$15,000–28,000. https://www.bonhams.com/auction/31145/lot/548/unmounted-emerald (accessed 2026-11-06).
    - Sotheby's Geneva 5.40 ct (SSEF Colombia minor oil), estimate CHF 5,000–7,000. https://www.sothebys.com/en/buy/auction/2025/fine-jewellery-ge2512/unmounted-emerald (accessed 2026-11-06).
    - Sotheby's Geneva 4.15 ct (GRS Colombia minor to moderate), estimate CHF 8,000–12,000. https://www.sothebys.com/en/buy/auction/2026/fine-jewelry-ge2612/unmounted-emerald-weighing-4-15-carats (accessed 2026-11-06).
    - Christie's 15.67 ct (SSEF Colombia minor oil): price not on the page. https://christies.com.cn/lot/lot-6068660 (accessed 2026-11-06). CHF 40,000 is snippet only.
  - Heritage: a 2.95 ct untreated Colombian sold for US$40,000 (snippet only, not opened: the page returned 403).
- **Rough** (company data). Gemfields Kagem, higher quality: $146.08/ct (May 2026). Commercial: $7.46/ct (Nov–Dec 2025) and $9.72/ct (Sept 2026). Sources: Gemfields RNS; National Jeweler.
- **Records.** Rockefeller, about $305,000/ct (2017); Taylor, $280,000/ct (2011). See section 8.

---

## Sources list

| # | Title | Publisher | URL | Accessed | Page date |
|---|---|---|---|---|---|
| 1 | Emerald (Gem Encyclopedia) | GIA | https://www.gia.edu/emerald | 2026-11-06 | n/a |
| 2 | Emerald Description | GIA | https://www.gia.edu/emerald-description | 2026-11-06 | n/a |
| 3 | Emerald Quality Factors | GIA | https://www.gia.edu/emerald-quality-factor | 2026-11-06 | n/a |
| 4 | Emerald History and Lore | GIA | https://www.gia.edu/emerald-history-lore | 2026-11-06 | n/a |
| 5 | Emerald Care and Cleaning Guide | GIA | https://www.gia.edu/emerald-care-cleaning | 2026-11-06 | n/a |
| 6 | Gemstone Treatments | GIA | https://www.gia.edu/gem-treatment | 2026-11-06 | n/a |
| 7 | FAQ: F1, F2, F3 on treated emerald reports | GIA | https://www.gia.edu/FAQ/gia-faq-analysis-grading-treated-emerald-f1-f2-f3 | 2026-11-06 | n/a |
| 8 | Classifying Emerald Clarity Enhancement (McClure et al.) | GIA, G&G Winter 1999 | https://www.gia.edu/gems-gemology/winter-1999-classifying-emerald-clarity-mcclure | 2026-11-06 | Winter 1999 |
| 9 | Emeralds from Swat Valley: inclusions and trace elements | GIA, G&G Fall 2020 | https://www.gia.edu/gems-gemology/fall-2020-trace-element-characteristics-emeralds | 2026-11-06 | Fall 2020 |
| 10 | Gemstones of Pakistan: Emerald, Ruby, Spinel (Gübelin), abstract + PDF | GIA, G&G Fall 1982 | https://gia.edu/gems-gemology/fall-1982-gemstones-pakistan-gubelin ; https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf | 2026-11-06 | Fall 1982 |
| 11 | The Gujar Killi Emerald Deposit (Bowersox & Anwar), abstract + PDF | GIA, G&G Spring 1989 | https://gia.edu/gems-gemology/spring-1989-pakistan-emeralds-bowersox ; https://cms.gia.edu/dam/jcr:b676f440-9e7c-4e84-bd5e-a44696806602/the-gujar-kill-emerald-deposit-northwest-frontier-province-pakistan.pdf | 2026-11-06 | Spring 1989 |
| 12 | Localities active 2000–2010 (data depository PDF) | GIA, G&G Fall 2010 | https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf | 2026-11-06 | Fall 2010 |
| 13 | Phenomenal Emeralds from Chitral, Pakistan | GIA, G&G Spring 2024 | https://www.gia.edu/gems-gemology/spring-2024-gemnews-phenomenal-emeralds-from-pakistan | 2026-11-06 | Spring 2024 |
| 14 | A New Discovery of Emeralds from Ethiopia | GIA, G&G Spring 2017 | https://www.gia.edu/gems-gemology/spring-2017-gemnews-new-discovery-emeralds-ethiopia | 2026-11-06 | Spring 2017 |
| 15 | The Biron Hydrothermal Synthetic Emerald (Kane & Liddicoat) | GIA, G&G Fall 1985 | https://www.gia.edu/gems-gemology/fall-1985-synthetic-emerald-australia-kane | 2026-11-06 | Fall 1985 |
| 16 | Emerald Value, Price, and Jewelry Information | IGS | https://www.gemsociety.org/article/emerald-jewelry-and-gemstone-information/ | 2026-11-06 | updated 2022-11-01 |
| 17 | Emerald | Gemdat.org | https://www.gemdat.org/gem-1375.html | 2026-11-06 | n/a (page errors before localities) |
| 18 | Pakistan (locality) | Gemdat.org | https://gemdat.org/loc-14323.html | 2026-11-06 | n/a |
| 19 | Mingora emerald deposit | Gemdat.org | https://www.gemdat.org/loc-13756.html | 2026-11-06 | n/a |
| 20 | Gujar Killi emerald deposit | Gemdat.org | https://gemdat.org/loc-11563.html | 2026-11-06 | n/a |
| 21 | Khaltaro, Gilgit District | Gemdat.org | https://www.gemdat.org/loc-109648.html | 2026-11-06 | n/a |
| 22 | Haramosh Mts. (no emerald detail) | Gemdat.org | https://www.gemdat.org/loc-2534.html | 2026-11-06 | n/a (not cited in JSON) |
| 23 | Buying Guide: Which Gemstones Are In The Beryl Family? | Gem-A | https://gem-a.com/gem-hub/gemstones-beryl-family-emerald-aquamarine/ | 2026-11-06 | 2019-08-21 |
| 24 | LMHC Information Sheet 5, Emerald (v4) | LMHC via CISGEM | https://www.cisgem.com/download/IS5_20121209.pdf | 2026-11-06 | Dec 2012 |
| 25 | GIA Introduces Advanced Filler Identification for Emeralds | Italian Gemological Review | https://www.rivistaitalianadigemmologia.com/en/2025/05/16/gia-introduces-advanced-filler-identification-for-emeralds/ | 2026-11-06 | 2025-05-16 |
| 26 | GemsWorld 2026, pp. 20–22, 25 | JNA | https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/25 (and /20, /22) | 2026-11-06 | 2026 |
| 27 | JNA Nov/Dec 2025, p. 26 (Panjshir Gems) | JNA | https://news.jewellerynet.com/uploads/ebook/jna/2025/November2025/26 | 2026-11-06 | Nov 2025 |
| 28 | Comparison of Emeralds from the Chitral District (Hanser et al.) | J. Gemmology 38(6), via DGemG | https://blog.dgemg.com/images/Publications/2024_03_15_Emerald-Pakistan/Hanser-et-al_Emerald-Chitral.pdf ; https://blog.dgemg.com/en/research/155-emerald-chitral.html | 2026-11-06 | 2023 (blog 2024-03-15) |
| 29 | Emerald mineralization … Khaltaro (Laurs, Dilles, Snee) | USGS Pubs Warehouse (Canadian Mineralogist) | https://pubs.usgs.gov/publication/70018270 | 2026-11-06 | 1996 |
| 30 | Pakistan's Gemstones: An Overview | Pala International | https://palagems.com/pakistanoverview | 2026-11-06 | n/a |
| 31 | As Colombia Stumbles, Zambia Steadies the Emerald Trade | JCK | https://www.jckonline.com/editorial-article/zambian-emerald-trade/ | 2026-11-06 | 2026-08-26 |
| 32 | 5 things to know about Ethiopian emeralds | National Jeweler | https://nationaljeweler.com/articles/838-5-things-to-know-about-ethiopian-emeralds | 2026-11-06 | 2017 |
| 33 | Harry Winston Pays $5.5M for the Rockefeller Emerald | National Jeweler | https://www.nationaljeweler.com/fashion/jewelry-auctions/5566-harry-winston-pays-5-5m-for-the-rockefeller-emerald | 2026-11-06 | June 2017 |
| 34 | Rockefeller Emerald Sets Auction Record | JCK | https://www.jckonline.com/editorial-article/rockefeller-emerald-sets-auction-record/ | 2026-11-06 | June 2017 |
| 35 | Auction Results – Higher-Quality Emeralds (RNS) | Gemfields via Ticker | https://www.ticker.app/lse/GEM/rns/2026-05-22/Auction-Results-Higher-Quality-Emeralds/3540F | 2026-11-06 | 2026-05-22 |
| 36 | Auction Results – Commercial-Quality Emeralds (RNS) | Gemfields via Investegate | https://www.investegate.co.uk/announcement/rns/gemfields-group-limited--gem/auction-results-commercial-quality-emeralds/9766633 | 2026-11-06 | 2026-09-11 |
| 37 | Gemfields sells all lots at first emerald auction in 9 months | National Jeweler | https://nationaljeweler.com/articles/15312-gemfields-sells-all-lots-at-first-emerald-auction-in-9-months | 2026-11-06 | 2026-09-14 (not cited in JSON; repeats Gemfields) |
| 38 | Bonhams lot 1038, sale 22730 | Bonhams | https://www.bonhams.com/auction/22730/lot/1038/emerald/ | 2026-11-06 | 2015-05-19 |
| 39 | Bonhams lots 4036–4041, sale 27119 | Bonhams | https://www.bonhams.com/auction/27119/lot/4037/emerald | 2026-11-06 | 2021 |
| 40 | Bonhams lot 90, sale 31904 + press release 41133 | Bonhams | https://www.bonhams.com/auction/31904/lot/90/an-unmounted-emerald/ ; https://www.bonhams.com/press_release/41133/ | 2026-11-06 | 2026-03-05 |
| 41 | Bonhams HK press releases 40733, 40667, 41300; London 40732 | Bonhams | https://www.bonhams.com/press_release/40733/ (etc.) | 2026-11-06 | 2025–2026 (not cited in JSON) |
| 42 | Bonhams lots 26567/10, 31145/548 | Bonhams | https://www.bonhams.com/auction/26567/lot/10/an-unmounted-emerald ; https://www.bonhams.com/auction/31145/lot/548/unmounted-emerald | 2026-11-06 | 2020; 2025 (not cited in JSON) |
| 43 | Sotheby's lots 856 (2025), 872 (2026) | Sotheby's | URLs in section 9 | 2026-11-06 | estimates only (not cited) |
| 44 | Christie's lot 236 (lot-6068660) | Christie's | https://christies.com.cn/lot/lot-6068660 | 2026-11-06 | no price (not cited) |
| 45 | Geography of Colombia / Zambia / Zimbabwe / Russia; Khyber Pakhtunkhwa | Wikipedia | https://en.wikipedia.org/wiki/Geography_of_Colombia (etc.) | 2026-11-06 | coordinates only |

## Gaps / could not verify

1. **Mindat** blocked (403). No Mindat data used.
2. **Gemdat's emerald page** breaks (PHP fatal error) before its locality list. Gemdat localities come from separate locality pages (Pakistan, Mingora, Gujar Killi, Khaltaro) only.
3. **Lab boundary between emerald and green beryl:** no SSEF, Gübelin or GRS document was opened. Only GIA's description and IGS's editorial note.
4. **Price data is thin.** The IGS price guide, GemGuide and Rapaport are paywalled or blocked. Heritage, Christie's and Sotheby's results are hidden. Only Bonhams gives public results, and the guide has two low-confidence rows. The second row's GemGuide figure reaches us through JCK, not GemGuide itself.
5. **Minor vs none oil premium:** no quantified, two-source figure.
6. **Pakistan:**
   - No GSP/PGJDC data (the GSP 2010 PDF downloaded empty).
   - No Pakistan-specific prices.
   - No production figures with two sources (Chitral 130 kg / 300 kg is Hanser only).
   - The Khaltaro location details (70 km E of Gilgit, 4,200 m) are IRD snippets only.
   - Basha Valley (Doko) is GIA 2010 only.
   - Barang's importance: GIA 2020 (via Khan 2018) calls it a main present producer, but an unopened atlas snippet calls it commercially insignificant.
7. **Egypt mining dates** differ between two GIA pages (3500 BC "believed" vs from at least 330 BC).
8. **IGS sub-articles** (enhancements, sources, synthetics, grading) are members-only; only the main IGS emerald page was used.
9. **Tairus and other hydrothermal producers:** no detailed source opened.
10. **The 1963 vanadium-emerald redefinition** is IGS only.
11. **Ethiopia map pin:** no infobox coordinates on Wikipedia's "Geography of Ethiopia", so it was not added to `origins`.
12. **Import script note for the lead:** `guide-import.ts` sets `country: 'Pakistan'` for every new region. The Khyber Pakhtunkhwa region is correct, but adding regions abroad would be mislabeled, so none were added.

## Lead's check (6 November 2026)

Re-opened: GIA G&G Fall 2020 (Swat largest of four deposits; Barang, Gujar Killi and Mingora the main current producers) — confirmed. The Hanser et al. PDF could not be read as text here, so the claim that Khaltaro mining "has almost entirely stopped" was taken out of the guide; the row now says current activity is not well documented.
