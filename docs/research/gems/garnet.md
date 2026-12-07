# Garnet: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 7 December 2026.
The guide text in the admin is written from these notes, in our own words. The structured data the import script reads is `garnet.json` next to this file (`GUIDE=garnet npm run guides:import`). Dry run on 7 Dec 2026: 11 types, 17 localities, 5 price rows, 3 treatments, 5 look-alikes, 9 questions, 44 sources; 7 new places (Balochistan, Kenya, Iran, Italy, Idaho, Czech Republic, Mali), all added hidden.

## Choices made for the guide

- **Gem and types.** The guide belongs to the `garnet` family node. All 11 tree types are linked: almandine, pyrope, rhodolite, spessartine, grossular, tsavorite, hessonite, andradite, demantoid, uvarovite, color-change-garnet. Mandarin is covered inside the spessartine section (no tree node). Malaia, umbalite, mint grossular, topazolite, melanite and grandite are mentioned in text only.
- **Species vs. trade names.** GIA's main page (gia.edu/garnet) lists rhodolite among "species" with its own formula; GIA's quality-factors page and IGS call it a pyrope-almandine variety. The guide follows the variety reading and says so.
- **Pakistan: `pakistan: "yes"`.** The gem tree marks garnet `foundInPakistan: false`. Research supports a change, which the coordinator/Owner should decide (tree data was not edited):
  - **Spessartine, Braldu valley (Hoh Nala, Byanno, Seydar), Gilgit-Baltistan: kept.** GIA 2010 localities table (Braldu: Byanno, Hoh Nala; Indus: Shengus; Neelum: Donga Nar; Bajaur: Mana) + Gemdat (Seydar, Hoh Nala, Braldu, ref. Blauwet 2008) + Pala overview (spessartine specimen "Northern Areas"; "garnets" at Appu Aligund, Fuljo, Braldu). Caveat: GIA and Gemdat both rest partly on Blauwet.
  - **Demantoid, Balochistan: kept.** GIA 2010 (Baluchistan, ref. Fritz & Laurs 2007b) + G&G Winter 2014 (Khuzdar area, bought in Peshawar) + Crystals 2024 (Saplai Tor Ghar Cr mine, Muslim Bagh). The two papers name different districts; the guide says "sources differ".
  - **Demantoid, Kaghan valley, Khyber Pakhtunkhwa: kept.** GIA 2010 + Gem-A JoG 2022 (Ahadnejad et al.: "Kaghan Valley, Pakistan" listed as a serpentinite demantoid locality).
  - **Left out (one source only):** spessartine at Shengus (Indus valley), Neelum (Donga Nar) and Bajaur (GIA 2010 only; dealer listings for Shengus seen as search snippets, not opened); andradite/demantoid at Nanga Parbat and Bajaur (GIA 2010 only); grossular at Mohmand, Ungade (GIA 2010 only); almandine at Khazana, Lower Dir (Gemdat only, Jackson 1992); tsavorite "small deposits" in Pakistan (IGS only).
  - **Almandine from Gilgit-Baltistan: not found** in GIA 2010 or Gemdat. Not claimed.
- **Tsavorite discovery date.** GIA G&G Winter 2017 (Bruce Bridges): first crystals near Komolo, Tanzania, 1967; Kenya (Taita, GG3) 1970; Tiffany ads 1974. IGS agrees on Tanzania 1967. Rapaport 2014 says discovered "in Kenya in 1967". The guide follows GIA and notes the disagreement.
- **Demantoid first description, 1853:** Gem-A JoG 2022 only [single source]; stated as Gem-A's date.
- **Mandarin "mid-1990s Namibia":** IGS only for the date; Marienfluss locality has GIA 2010 + Gemdat.
- **Price rows: loose stones and trade data only.** Ring prices (Christie's 30 ct Harry Winston ring) are context only. All rows are low confidence.
- **No rows for:** rhodolite, almandine, pyrope, hessonite, color-change, Pakistani garnet (only one numeric source each, or none). Namibian demantoid is context in priceFactors.

## Price rows: how each range was set

All USD per carat. Auction results include buyer's premium and count as retail. Per-carat figures are my arithmetic. HK$ converted at about 7.8 per US$ (the HK dollar is pegged near this rate; my assumption).

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Demantoid, Russia, fine, 5–10 ct, retail | $1,400–3,600 | Bonhams LA 16 Jun 2021 lot 3026: 9.27 ct, Moscow State Univ. report, Urals, US$12,750 (≈$1,375/ct). Bonhams HK 28 Nov 2024 lot 578: 5.03 ct unmounted, AGL Russia, no clarity enhancement, HK$140,800 (≈US$18,050, ≈$3,590/ct). Pala buying guide: top retail "as much as US$10,000 per carat" | Low | Two loose results, same house. Pala gives a ceiling only. |
| Tsavorite, Kenya/East Africa, fine, 1–3 ct, retail | $840–2,250 | Bonhams LA Jun–Jul 2021 lot 4049: loose Kenyan pair 2.21 + ~2.03 ct, US$3,570 (≈$842/ct). Rare Gemstone Co. (dealer, A. Zagoritis) quoting the GemGuide wholesale index, finest grade, 2026: $1,550/ct (1–1.99 ct), $2,250/ct (2–2.99 ct) | Low | Mixes an auction result and a wholesale index quoted second-hand. |
| Tsavorite, fine, 5–10 ct, wholesale | $8,500–10,000 | GemGuide index via Rare Gemstone Co.: $8,500/ct (5–9.99 ct, 2026). Rapaport Oct 2014, Adam J. Gil (Jerry Gil & Co.): "5 carats-plus and fine quality … $9,000 to $10,000 per carat" | Low | Two independent trade figures; the dealer quote is 12 years old. |
| Spessartine, Nigeria, good, 1–3 ct, retail, untreated | $190–480 | Bonhams LA Jun–Jul 2021 lot 4045: 2.51 ct, GFCO Nigeria no treatment, US$1,211.25 (≈$483/ct); lot 4046: 2.53 ct, GFCO no treatment, US$484.50 (≈$192/ct). Multicolour index Dec 2026: spessartite asking prices avg $98, high $360/ct | Low | Same sale for both results; Multicolour is asking prices. |
| Spessartine, orange, Nigeria, fine, 10+ ct, retail | $500–650 | Bonhams LA 11 Aug 2020 lot 254: ~12.5 ct, US$6,325 (≈$506/ct). Bonhams LA 2 May 2023 lot 37: ~58.36 ct, US$38,175 (≈$654/ct). GemGuide Aug 2026: mandarin can be over 2× other spessartine (no figures) | Low | Two separate sales, same house. |

Context in priceFactors (not table rows): Bonhams demantoid pair 2.68 + 2.43 ct Urals, Dec 2016, US$33,750 (≈$6,600/ct); pair ~42.73 ct Urals, Oct 2020, US$65,075 (≈$1,520/ct); 17 demantoids 15.64 ct, HK Nov 2024, HK$166,400 (≈$1,360/ct, not used in text); Namibia 3.41 ct (Gem Lab SA report), Aug 2020, US$3,187.50 (≈$935/ct); two brownish Namibian 3.85 + 1.94 ct, Dec 2021, US$382.50 (≈$66/ct); tsavorite 14.91 ct East Africa, AGL no enhancement, Aug 2020, US$20,075 (≈$1,346/ct); Merelani mint grossular 12.64 ct, May 2023, US$88,575 (≈$7,000/ct); Christie's Sept 2024 Harry Winston ring with 30 ct spessartine, $151,200 (reported by GemGuide; includes the ring). Multicolour index (asking prices, Dec 2026): tsavorite avg $301/high $4,000; demantoid avg $948/high $3,769; rhodolite avg $31/high $270; hessonite avg $11; color-change avg $493/high $1,800.

**Not used:** Heritage Auctions (pages return 403; snippets: 2.14 ct tsavorite $1,375 Apr 2026, 3.66 ct $6,871 Jun 2011, not opened); Sotheby's 8.02 ct unmounted tsavorite (no result shown); Bonhams lots with estimate only (tsavorite 8.93 ct and 6.34 ct, demantoid 12.09 ct, 2.84 ct, 9.05 ct, mandarin 17.71 ct); SEO price pages (farmonaut, altgems, naturalgemstones, withclarity); gem forum quotes; GemSelect asking prices (PKR); IGS price tables (members only).

---

# Full notes (every claim with its URL)

Accessed 2026-12-07 unless stated. "[single source]" marks a key fact with one source.

## 1. Group, chemistry, names

- More than twenty species; five commercially important: pyrope, almandine, spessartine, grossular, andradite. Uvarovite usually too small to cut, set as clusters. Many garnets are mixtures. Red garnet in metamorphic rocks on every continent; tsavorite needs unusual rock chemistry — Garnet Description, GIA, https://www.gia.edu/garnet-description
- Formulas: almandine Fe3Al2(SiO4)3, andradite Ca3Fe2(SiO4)3, grossular Ca3Al2(SiO4)3, pyrope Mg3Al2(SiO4)3, rhodolite (Mg,Fe)3Al2(SiO4)3, spessartine Mn3Al2(SiO4)3; RI 1.714–1.888; no birefringence; SG 3.47–4.15; Mohs 6.5–7.5; January birthstone; 2nd anniversary; tsavorite near Tsavo NP Kenya; demantoid rough northern Madagascar; red garnet beads Egypt ~3800 BC — Garnet, GIA, https://www.gia.edu/garnet
- Six common garnet minerals incl. uvarovite; varieties demantoid, tsavorite, hessonite, rhodolite; asterism, chatoyancy, color change; Gübelin collection 44.28 ct pyrope-spessartine, Madagascar — GIA Gem Project: Garnet, https://www.gia.edu/gia-gem-project-garnet
- Group X3Z2(SiO4)3; Mohs 6.5–7.5; SG 3.55–4.33; RI 1.730–1.895; dispersion 0.022–0.057; isotropic; isometric; no cleavage; conchoidal; luster subadamantine–vitreous; iron causes red, yellowish green, yellow and brown; chromium the green of uvarovite; Pakistan: Seydar (Braldu, Hoh Nala) spessartine (Blauwet 2008), Khazana (Lower Dir) almandine (Jackson 1992); care heat "none" — Garnet Group, Gemdat, https://www.gemdat.org/gem-10272.html
- IGS (updated 5 May 2025, Arem & Clark): hardness 6.5–7.5; SG 3.40–4.30; RI 1.72–1.95; dispersion 0.014–0.057; isotropic, some anomalous birefringence; luster vitreous to resinous; most inert, grossulars can fluoresce; some heat sensitivity; name from Latin granatus "grain"; formulas incl. uvarovite Ca3Cr2Si3O12; pyralspite (Al) vs ugrandite (Ca); rhodolite pyrope-almandine; malaia pyrope-spessartite; color change pyrope-spessartite (Madagascar, late 1990s) and almandine-pyrope (Idaho); purest pyrope ~83%, andradite and spessartite up to 95%; Arizona Garnet Ridge chrome pyrope; Mali grandites; YAG and GGG (dispersion .038) as simulants; Proteus garnets: metallic surface layer on some US almandine-pyrope, the only regularly treated garnet — https://www.gemsociety.org/article/garnet-jewelry-and-gemstone-information/

## 2. Quality, value, care

- Colors by type; rhodolite = purplish red pyrope-almandine; almandine/pyrope/rhodolite usually no eye-visible inclusions; spessartine and hessonite often included; hessonite "roiled"; demantoid horsetails can raise value; tsavorite cut to save weight; demantoid and tsavorite mostly small so value rises with size; almandine common in large sizes — Garnet Quality Factors, GIA, https://www.gia.edu/garnet-quality-factor
- No standard grading (AAA labels are company-specific); treatments not typically a durability concern; horsetails seen in demantoid from Russia, Iran, Italy, not Namibia or Madagascar, and do not guarantee Russian origin; demantoid softer than tsavorite with higher RI and dispersion — Garnet Buyer's Guide, GIA, https://www.gia.edu/garnet/buyers-guide
- Hardness 6.5–7.5; demantoid softer; toughness fair to good; stable to light and chemicals, attacked by HF; warm soapy water safe; ultrasonic usually safe except fractured stones; steam not recommended; fracture filling rare — Garnet Care and Cleaning, GIA, https://www.gia.edu/garnet-care-cleaning
- Relative values: tsavorite values rise quickly with size; demantoid rarely over 3 ct, value balloons with bold horsetails; spessartine mostly under 5 ct, fine large ones among most expensive garnets; rhodolite relatively inexpensive (many sources); color-change usually under 2 ct, high per-carat; hessonite affordable; malaia over 10 ct very rare — Is Garnet Expensive?, IGS, https://www.gemsociety.org/article/is-garnet-expensive/ (updated 15 Dec 2025)

## 3. Types

- Tsavorite: vanadium (principally) and chromium; first found Tanzania 1967; Tiffany promotion 1970s; Tanzania, Kenya, Madagascar; small deposits Pakistan [single source, not used] and Antarctica; clean over 1 ct rare; 2006 Tanzanian crystal gave ~325 ct gem; not synthesized; simulants green glass and YAG; normally untreated — IGS tsavorite, https://www.gemsociety.org/article/tsavorite/ (updated 10 Jan 2023)
- Tsavorite history: Komolo, Tanzania 1967; Kenya GG3 Taita 1970; 1971 thumbnail; Tiffany ads 1974; Scorpion mine "most prolific producer of fine tsavorite"; 58.52 ct "Golden Jubilee" — B. Bridges, G&G Winter 2017, https://gia.edu/gems-gemology/winter-2017-gemnews-celebrating-years-tsavorite
- Tsavorite discovered "in Kenya in 1967" (conflicts with GIA); Campbell Bridges killed 2009; Kenyan mines mostly shut (2014); Tanzanian production sporadic; dealer price quote (see table) — Rapaport, True Green, 1 Oct 2014, https://rapaport.com/magazine-article/true-green/
- Mandarin: vivid orange spessartite; mid-1990s only Namibian garnets fit; Marienfluss, Kunene; Nigeria from 1998 (95 mol.%); Tanzania 2007; high Mn; over 10 ct extremely rare — IGS, https://www.gemsociety.org/article/mandarin-garnet/ (updated 15 Jan 2021)
- Spessartine market: mandarin premium can exceed double; mandarin up more than category; supply of fine >2 ct down; Namibia, Tanzania, Nigeria; Nigeria has produced some of the largest and finest — GemGuide, Aug 2026, https://www.gemguide.com/gem-focus-august-2026-spessartine-garnet/
- Market 2026: mandarin strongest price increase; Nigeria and Tanzania dominant spessartite sources; tsavorite prices and demand up since 2020, fine >1 ct extremely scarce; rhodolite relatively affordable, Mozambique purple rhodolite ran out; malaya sporadic (Tanzania), rising (Madagascar); umbalite (Umba) — Rapaport, 28 Jan 2026, https://rapaport.com/magazine-article/from-mandarin-to-tsavorite-why-garnets-are-trading-high/
- "Fanta" orange; only truly orange stones merit "Mandarin" — Bonhams lot 75, Dec 2016, https://www.bonhams.com/auction/23475/lot/75/garnet-var-spessartite-mandarin-garnet
- Spessartine data: Mn2+3Al2(SiO4)3; RI 1.789–1.820; SG 4.12–4.18; H 7–7.5; inert; heat treatment none; localities incl. Seydar (Pakistan), Marienfluss (Namibia), Iseyin (Nigeria), Nani Hill (Tanzania), Little Three (California) — Gemdat, https://www.gemdat.org/gem-3725.html
- Almandine data: RI 1.770–1.820; SG 3.95–4.30; H 7–7.5; Fe2+ color; rare star 4/6; Khazana, Lower Dir, Pakistan (Jackson 1992); Emerald Creek Idaho; Ratnapura — Gemdat, https://www.gemdat.org/gem-452.html
- Andradite: RI 1.88–1.94; SG 3.70–4.10; H 6.5–7; dispersion 0.057; demantoid, melanite, topazolite; Mali (Kayes); no Pakistan entry — Gemdat, https://www.gemdat.org/gem-223.html
- Demantoid: H 6.5; RI 1.880–1.890; dispersion 0.057; Cr3+; horsetail chrysotile; heating common, very stable, generally undetectable (discoid fissures around horsetails in some); localities Russia (Korkodin, Poldnevaya), Namibia (Green Dragon), Madagascar (Antetezambato), Iran (Soghan), Italy (Malenco); no Pakistan entry — Gemdat, https://www.gemdat.org/gem-1258.html
- Russian demantoid: Korkodin and Poldnevaya ~7 km apart; Korkodin darker, brownish, heated; Poldnevaya naturally pure green; Nizhny Tagil original, inactive; Poldnevaya 300–1,000 ct/month; few stones >3 ct a year; prices up — W. Vertriest, G&G Spring 2018, https://www.gia.edu/gems-gemology/spring-2018-gemnews-update-on-russian-demantoid-production
- Demantoid 1853 Nordenskiöld, Nizhniy Tagil [single source]; serpentinite (Iran, Italy, Kaghan Pakistan, Urals) vs skarn (Madagascar, Namibia); horsetails = chrysotile radiating from chromite; Pakistan in serpentinite group — Ahadnejad, Krzemnicki & Hirt, JoG 2022, https://gem-a.com/wp-content/uploads/2024/01/2.-Ahadnejad_JoG2022_38_4-Vol-38-4.pdf
- Demantoid never synthesized; most under 1 ct, rare above 2 ct; some heated, stable; top retail up to US$10,000/ct — R. W. Hughes, Pala, https://palagems.com/demantoid-buying-guide
- Baluchistan demantoid: Khuzdar area, bought in Peshawar; serpentinite; horsetail chrysotile near rims; magnetite cores; Cr ≤ ~10 ppm — Palke & Pardieu, G&G Winter 2014, https://www.gia.edu/gems-gemology/winter-2014-gemnews-demantoid-baluchistan-province-pakistan
- Baluchistan demantoid: Saplai Tor Ghar Cr mine, Muslim Bagh; iron main colorant; bought in Peshawar; untreated — Zhang et al., Crystals 2024, https://mdpi.com/2073-4352/14/1/84
- Color-change: Bekily, Madagascar; pyrope-spessartine; blue-green (day) to purple (incandescent); ~1 wt% V2O3; "first commercially available blue garnets" — Schmetzer & Bernhardt, G&G Winter 1999, https://gia.edu/gems-gemology/winter-1999-color-change-garnets-madagascar-schmetzer

## 4. Localities (GIA 2000–2010 table)

Source: https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf (downloaded, read with pdftotext)
- Kenya: almandine/rhodolite and grossular/tsavorite at Coast (Chawia, Kamtonga, Kisoli, Kuranze, Mangare, Manoa, Mgama-Mindi, Mukongonyi, Mwachango) and Kajiado; spessartine Kamtonga
- Tanzania: rhodolite (Komolo, Merelani, Umba Valley and others); tsavorite (Komolo/Lemeshuko, Merelani, Lelatema, Namalulu, Tunduru, Umba); pyrope (Namtamba, Umba); spessartine (Loliondo: Nani, Umba Valley and others)
- Madagascar: rhodolite (Ilakaka, Bekily, Tranoroa and others); demantoid Antetezambato; grossular, pyrope, spessartine
- Namibia: demantoid near Erongo, Tubussis; spessartine Marienfluss (Hartmann Mountains, Kunene)
- Nigeria: grossular; spessartine Oyo (Komu, Ogbomosho, Iseyin)
- Mozambique: almandine/rhodolite Niassa, Cuamba
- Mali: grossular Kayes (Sandaré)
- Russia: almandine Karelia; demantoid Middle Urals (Nizhniy Tagil, Korkodino); pyrope Yakutia; uvarovite Saranovskoye (Perm)
- Sri Lanka: almandine/rhodolite (Elahera, Ratnapura etc.); grossular/hessonite (Ratnapura, Kataragama, Okkampitiya etc.)
- USA: almandine Alaska (Wrangell), Idaho (Emerald Creek); spessartine California (Little Three, Ramona)
- Czech Republic: pyrope; Italy: andradite/demantoid, pyrope; Iran: andradite (Kerman entries garbled in text)
- Pakistan: andradite/demantoid — Baluchistan; Bajaur (Mana); Gilgit-Baltistan (Nanga Parbat); NWFP (Kaghan Valley). Grossular — Mohmand (Ungade). Spessartine — Azad Kashmir (Neelum: Donga Nar); Bajaur (Mana); Gilgit-Baltistan (Braldu: Byanno, Hoh Nala; Indus: Shengus). No almandine, pyrope or rhodolite rows for Pakistan.

Pala overview (no date): spessartine "Northern Areas"; garnet at Bajaur; garnets at Appu Aligund, Fuljo, Braldu, Bashu, Karma — http://www.palagems.com/pakistanoverview

## 5. History and lore

- Egyptian pharaohs; Roman signet rings; "carbuncle"; Pliny: red garnets widely traded; Middle Ages clergy and nobility; Bohemian deposits ~1500, industry peaked late 1800s — Garnet History and Lore, GIA, https://www.gia.edu/garnet-history-lore

## 6. Pages that failed

Mindat locentry-863002 (403), Heritage Auctions (403), Gem Rock Auctions mandarin page (403), Smithsonian tsavorite note (403). Gübelin/LMHC have no garnet information sheet consulted. A Bash check of Heritage with a browser user agent was blocked by the permission system and not retried.

## Lead's check (7 December 2026)

Re-opened Gemdat spessartine (Pakistan: Gilgit-Baltistan, Shigar District, Braldu Valley, Hoh Nala, Seydar), GIA G&G Winter 2014 (Palke and Pardieu: demantoid reportedly from the Khuzdar area of Baluchistan; also names the Kaghan Valley, Hazara) and Crystals 2024 (Zhang et al.: demantoid from Saplai Tor Ghar mine, Muslim Bagh, Baluchistan) — confirmed; the guide states that the Baluchistan sources name different places.
