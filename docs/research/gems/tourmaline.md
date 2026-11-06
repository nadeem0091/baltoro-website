# Tourmaline: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 6 November 2026.
The guide text in the admin is written from these notes, in our own words. The structured data the import script reads is `tourmaline.json` next to this file (`GUIDE=tourmaline npm run guides:import`).

Dry run (6 Nov 2026): `DRY RUN: nothing was saved.` 15 types, 15 localities (8 on the map now, 4 more once the new places exist), 3 price rows, 5 treatments, 6 look-alikes, 10 questions, 54 sources. Places to add: Paraíba (region of Brazil), Namibia, United States, Maine, California. The script reported "refreshed", so a guide record for the tourmaline gem already exists in the database.

## Choices made for the guide

- **Group, not species.** The guide treats tourmaline as a mineral group. Species count differs by date: 33 described (GIA, Sun et al. 2019), 34 recognized by IMA-CNMNC (GIA, Katsurada & Sun 2017), "more than 40" (GIA chart, Renfro et al. 2024). The guide uses the newest GIA figure ("more than 40").
- **Paraíba naming.** The LMHC definition (Information Sheet #6, v8, Feb 2023) is used: copper and manganese, any origin, with an optional origin field (Brazil / Nigeria / Mozambique / other / undetermined). GIA accepts it (Katsurada et al. 2019). GemGuide (2026) still keeps "Paraíba" for Brazil only and calls the rest "cuprian". The guide states both.
- **Paraíba dates disagree.** GIA's Shigley et al. (2001): tourmaline found on Morro Alto in 1981, mining from 1982, stones in the trade from 1989. GemGuide (2019): "discovered in 1982". IGS: "found in 1989". GIA lore: "late 1980s". The guide gives 1981/1982/1989 from Shigley and says when each happened.
- **Treatment prevalence disagrees.** GIA's 2024 chart calls tourmaline treatments "rare" overall, yet says many blue and green stones are heated and pink stones can be irradiated. IGS calls heating and irradiation "common"; GemGuide (2019) says most cuprian, green, blue-green and pink tourmalines are heated and rubellites mostly irradiated. The guide marks heating and irradiation "common" and names the disagreement in the intro.
- **Liddicoatite.** IMA status is stated with two opened sources: GIA (Sun et al. 2019: "the type specimen is fluor-liddicoatite") and Wikipedia ("currently a non-approved mineral name", citing Henry et al. 2011). A Mindat snippet says "liddicoatite" was re-approved in 2025 with a neotype; Mindat was not opened, so this is left out and listed under Gaps.
- **Savannah.** Only GIA describes it (dealer term, bright yellow dravite-uvite colored by iron). Dealer pages disagree and were not opened. The guide says "not well documented" and gives GIA's description as one source.
- **Pakistan.** "yes": GIA 2010 localities table and Gemdat both list Gilgit-Baltistan tourmaline; Bowersox (G&G 1985) notes tourmaline finds in the Gilgit area. Rows are kept only where both GIA and Gemdat name the place: Stak Nala/Shengus (Haramosh–Indus area), Braldu (Hoh Nala; GIA adds Dassu, Tosho), Astore/Drot (Bulochi/Baluchi, Baralooma), Neelum valley (Azad Kashmir). **Nagar is left out of the table**: only GIA lists it for tourmaline. **Shigar is not a tourmaline row**: neither source lists a Shigar Valley tourmaline site (Gemdat puts Hoh Nala under "Shigar District, Braldu Valley", so it is covered by the Braldu row). No elevations, production figures or "best source" claims: none found in opened sources. Dealer pages calling Stak Nala "the most famous tourmaline locality in Pakistan" were snippets only and are not used.
- **Map places.** New places (Paraíba state, Namibia, United States, Maine, California) use Wikipedia infobox coordinates, rounded to 0.1°. Tanzania and Sri Lanka rows stay table-only.
- **Not used:** the "ash puller" story of Dutch traders (only a snippet of a 1991 Journal of Gemmology article; the guide mentions only that a charged stone attracts dust, per IGS); Laurs et al. 1998 (Stak Nala pegmatite geology, snippet only); claims that Stak Nala yields pink-tipped "watermelon" crystals (dealer snippets); copper diffusion of tourmaline (one GIA research note from 2009 that only described the experiment set-up, with no results); color-change chrome tourmaline (Gemdat only).

## Price rows: how each range was set

All USD per carat, researched November 2026. Auction prices include buyer's premium. Per-carat figures from auctions are my own arithmetic (price ÷ carats).

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Paraíba (copper-bearing), Brazil, fine, 1–3 ct, retail (auction) | $7,000–18,000 | Bonhams 2015 lot 1139 (2.43 ct Batalha, GIA report: $17,500 = ~$7,202/ct); Bonhams 2020 lot 1350 (2.07 ct, heated per GRS: $37,575 = ~$18,152/ct); GemGuide 2019 ("thousands of dollars per carat") | Low | Two results from one auction house, years apart; GemGuide only confirms the order of magnitude. |
| Paraíba (copper-bearing), top color, any origin, 3–5 ct, wholesale | $10,000–20,000 | GIA Quality Factors (top 3–5 ct "over $10,000 per carat"); JNA May/June 2025 (dealer: better Mozambican ~US$20,000/ct, unheated >US$30,000); Shigley et al. 2001 (3+ ct fine Brazilian $20,000/ct in Japan, 2001) | Low | GIA does not say retail or wholesale, or the date; the 2001 figure is old; the 2025 figure is one dealer. All three agree on "five figures per carat". |
| Rubellite, fine, 10 ct and over, retail (auction) | $340–360 | Bonhams 2017 lot 2377 (103.45 ct: $37,500 = ~$362/ct); Bonhams 2023 lot 100 (28.16 ct, GRS no heat: $9,562.50 = ~$340/ct); IGS (prices pass a few hundred dollars per carat only for large sizes or rare colors); JNA 2026 (prices up since 2022) | Low | Two results, one auction house, both before the 2022–2026 rise reported by dealers. |

**Left out of the table (single source or too thin):**
- Paraíba US$1,000 to over US$100,000/ct, exceptional Brazilian US$150,000–200,000/ct (one dealer, Yago De Sa, JNA 2026). In text only.
- Rubellite US$200–250 → US$600–800/ct in four years, finer to US$2,000/ct (one dealer, Shrenik Lunawat, JNA 2026). In text only.
- "Windex blue" Paraíba wholesale asking prices above US$70,000/ct (Stuart Robertson, via National Jeweler 2025; actual paid prices unknown). In text only.
- Mozambican Paraíba-type auction results: 30.61 ct, US$1,452,000 (~$47,436/ct, June 2026); 181.61 ct unheated, HK$3,814,000 (~HK$21,000/ct, May 2025); 65.08 ct, US$17,500 (~$269/ct, 2018). Too scattered for a row; in text and FAQ.
- Chrome tourmaline: one result, 45.84 ct Tanzania, US$27,500 (~$600/ct, 2017). Not a row; mentioned in the type section as one result.
- Green tourmaline, indicolite, bicolor, Pakistani tourmaline, rough: not well documented. A 47.91 ct DRC bicolor (Bonhams 2021) showed only an estimate (US$15,000–18,000), no result.
- Retailer price pages (OneStep Gems, AltGems, naturalgemstones.com, Starlanka, folkmarketgems) were seen as snippets only and are not used.

---

# Full notes (every claim with its URL)

Compiled 2026-11-06. Every bullet names the page I actually opened (accessed 2026-11-06), unless it is marked "(snippet only, not opened)". Claims are paraphrased. "[single source]" marks a key fact confirmed by only one source. PDFs that WebFetch could not read were text-extracted locally with `pdftotext` from the copy WebFetch saved; the URL given is the one fetched.

Pages that blocked me: Mindat (not tried after search snippets; usually 403), USGS publication pages for Laurs et al. 1998 (403), the UniBo journal index (403), rruff.info/rruff.net PDF of the billwiseite paper (403), Maine Geological Survey state-mineral page (403), the IGS "tourmaline enhancements" URL (returned only site navigation), Wikipedia "Chromium-dravite" (404).

## 1. Properties

- Tourmaline species on the GIA encyclopedia: elbaite Na(Li1.5,Al1.5)Al6Si6O18(BO3)3(OH)4, dravite NaMg3Al6Si6O18(BO3)3(OH)4, liddicoatite Ca(Li2Al)Al6Si6O18(BO3)3(OH)3F, chromedravite NaMg3Cr6Si6O18(BO3)3(OH)4 — Source: Tourmaline, GIA, https://www.gia.edu/tourmaline (accessed 2026-11-06)
- Crystal system trigonal; GIA: no other common mineral has three-sided prisms — Sources: GIA /tourmaline; Tourmaline, Gemdat, https://www.gemdat.org/gem-4003.html (accessed 2026-11-06); Elbaite Mineral Data, Webmineral, http://webmineral.com/data/Elbaite.shtml (accessed 2026-11-06)
- General formula XY3Z6T6O18(BO3)3V3W; 33 species described; elbaite the most common gem species with the largest color range — Source: A new method for determining gem tourmaline species by LA-ICP-MS (Sun, Palke, Breeding, Dutrow), G&G Spring 2019, GIA PDF, https://www.gia.edu/dam/migrated-assets/docs/doc1/GG-SP19-Sun.pdf (accessed 2026-11-06)
- 34 species recognized by IMA-CNMNC — Source: Cuprian liddicoatite tourmaline (Katsurada & Sun), G&G Spring 2017, https://www.gia.edu/gems-gemology/spring-2017-cuprian-liddicoatite-tourmaline (accessed 2026-11-06)
- "More than 40 tourmaline mineral species are now recognized"; tourmaline is a borosilicate supergroup — Source: Micro-features of tourmaline (Renfro, Smith, Koivula, McClure, Shigley), G&G Summer 2024 vol. 60 no. 2 pp. 208–210, GIA PDF, https://www.gia.edu/dam/migrated-assets/docs/doc1/summer-2024-micro-features-tourmaline.pdf (accessed 2026-11-06)
- Mohs hardness 7–7.5 — Sources: GIA /tourmaline; Gemdat gem-4003; Tourmaline Gem, Price, and Jewelry Information, IGS, https://www.gemsociety.org/article/tourmaline-jewelry-and-gemstone-information/ (accessed 2026-11-06; updated July 10, 2025); Tourmaline Care and Cleaning Guide, GIA, https://www.gia.edu/tourmaline-care-cleaning (accessed 2026-11-06)
- Toughness "Fair" — Source: GIA care page [single source]
- Refractive index, sources differ: GIA 1.624–1.644; Gemdat 1.614–1.666; IGS 1.603–1.820 (varies by species); IGS Paraíba page 1.603–1.655; Gemdat Paraíba 1.618–1.643; Webmineral chromdravite ω 1.778–1.78, ε 1.722–1.724 — Sources: GIA /tourmaline; Gemdat gem-4003; IGS info; Paraíba Tourmaline, IGS, https://www.gemsociety.org/article/paraiba-tourmaline/ (accessed 2026-11-06; updated January 18, 2024); Paraíba Tourmaline, Gemdat, https://www.gemdat.org/gem-29238.html (accessed 2026-11-06); Chromdravite Mineral Data, Webmineral, http://webmineral.com/data/Chromdravite.shtml (accessed 2026-11-06)
- Birefringence: GIA 0.018–0.040; Gemdat 0.014–0.040; IGS 0.006–0.080, usually about 0.020 — Sources: above
- Specific gravity: GIA 3.06 (+0.20/−0.06); Gemdat 2.85–3.35; IGS 2.82–3.9; IGS Paraíba 2.84–3.10 (avg 3.05) — Sources: above
- Dispersion 0.017 — Sources: Gemdat gem-4003; IGS info
- Luster vitreous; tenacity brittle — Sources: Gemdat gem-4003; Webmineral Schorl, http://webmineral.com/data/Schorl.shtml (accessed 2026-11-06)
- Cleavage: Gemdat poor to very poor; IGS none — Sources: Gemdat gem-4003; IGS info
- Fracture: Gemdat sub-conchoidal; IGS conchoidal, uneven — Sources: above
- Pleochroism: Gemdat pronounced in darker stones, distinct to strong in all color varieties; IGS moderate to strong, single colors strongest down the c-axis; GIA quality page: stones with attractive colors in two directions most valuable; table perpendicular to the crystal length darkens pale rough, parallel lightens dark rough — Sources: Gemdat gem-4003; IGS info; Tourmaline Quality Factors, GIA, https://www.gia.edu/tourmaline-quality-factor (accessed 2026-11-06)
- Fluorescence: Gemdat mostly inert; IGS usually weak to inert, some Newry (Maine) stones chalky blue to strong blue SW, Tanzanian gold/brown/green strong yellow SW — Sources: Gemdat gem-4003; IGS info
- Pyroelectric (charged when heated) and piezoelectric (charged when squeezed) — Sources: GIA /tourmaline; Gemdat gem-4003 (charged when heated, cooled or pressed). IGS: conductivity makes it attract dust — IGS info
- Cat's-eye from thin tube-like inclusions; softer, more diffused eye than chrysoberyl; most often green, blue or pink; cabochons — Source: Tourmaline Description, GIA, https://www.gia.edu/tourmaline-description (accessed 2026-11-06). Gemdat: cat's-eyes only in green and pink varieties (DISAGREEMENT on blue). IGS: chatoyant stones from parallel hollow tubes
- Growth tubes from localized interruption of growth ("growth blockages"); trichites; pegmatite elbaite may contain lepidolite, feldspar, zircon, pyrochlore; metamorphic tourmaline may contain graphite or apatite — Source: GIA chart 2024
- Color zoning results from changes in the nutrient solution — Source: GIA chart 2024
- Gem tourmaline in granite pegmatites; crystals up to about 1 m; different pockets can hold different colors — Source: GIA description

## 2. Color causes and trade names

- Green and blue: iron, possibly titanium. Pink and red: manganese, possibly yellows. Some pink and yellow from radiation-induced color centers (natural or laboratory) — Sources: GIA /tourmaline; GIA description
- Vanadium and chromium in dravite-uvite give rich green; copper gives Paraíba color — Source: GIA description
- Gemdat elbaite: green Fe2+ and Ti4+; pink to red Mn3+, sometimes from irradiation; brown Fe2+→Ti4+ charge transfer — Source: Elbaite, Gemdat, https://www.gemdat.org/gem-1364.html (accessed 2026-11-06)
- Indicolite blue from Fe2+ — Source: Indicolite, Gemdat, https://www.gemdat.org/gem-2027.html (accessed 2026-11-06)
- Dravite yellow to brown from Fe2+–O–Ti4+ charge transfer; red from Fe3+ pairs — Source: Dravite, Gemdat, https://www.gemdat.org/gem-1318.html (accessed 2026-11-06) [single source]
- Paraíba is the only tourmaline in which copper is a coloring agent; color from manganese and copper — Source: GIA quality page. Shigley et al. 2001: Paraíba was the first recorded copper coloring in tourmaline; blue-to-green from Cu2+, reddish violet from Mn3+ — Source: An update on "Paraíba" tourmaline from Brazil (Shigley, Cook, Laurs, Bernardes), G&G Winter 2001 vol. 37 no. 4 pp. 260–276, GIA PDF, https://www.gia.edu/doc/An-Update-on-Paraiba-Tourmaline-from-Brazil.pdf (accessed 2026-11-06)
- Rubellite: GIA — pink, red, purplish red, orangy red or brownish red; some in the trade dispute the name for pink. IGS — saturated dark pink to red, raspberry to ruby-like. Gemdat — pink to red, sometimes violet; ruby-colored most valuable; most but not all is elbaite — Sources: GIA description; IGS info; Rubellite, Gemdat, https://www.gemdat.org/gem-3472.html (accessed 2026-11-06)
- Indicolite: GIA — dark violetish blue, blue or greenish blue. IGS — blue not caused by copper. Gemdat — blue in all shades; most but not all is elbaite — Sources: GIA description; IGS info; Gemdat gem-2027
- Verdelite: Gemdat — usually dark green, among the most common gems on the market, most but not all elbaite. IGS — green without chromium or vanadium — Sources: Verdelite, Gemdat, https://www.gemdat.org/gem-4169.html (accessed 2026-11-06); IGS info
- Chrome tourmaline: GIA — intense green, mostly vanadium; dravite-uvite mixtures sold under the name; more saturated than most greens; lower-priced alternative to tsavorite or emerald; 11.47 ct example from Tanzania. Gemdat — colored by chromium and vanadium; main sources Tanzania (Landanai) and Kenya; reddish Chelsea filter reaction. IGS — deep green from chromium or vanadium — Sources: GIA description; GIA quality; Chrome-Tourmaline, Gemdat, https://www.gemdat.org/gem-9904.html (accessed 2026-11-06); IGS info
- A green tourmaline can be dravite, uvite, chromium-dravite, vanadium-dravite, vanadio-oxy-chromium-dravite or another species; color is not species-specific — Source: Sun et al. 2019
- Watermelon: GIA — pink center, green outer zone, typically sliced; IGS — pink or red core, green rind, sometimes a colorless ring; Gemdat — pink core, green edges — Sources: GIA description; IGS info; Gemdat gem-4003
- Parti-colored/bicolor: GIA "parti-colored" (green and pink common); IGS "bi-color / parti-colored"; GIA quality uses "watermelon, bicolor and parti-colored" and says they are prized with intense colors and a clean junction — Sources: GIA description; IGS info; GIA quality
- Savannah: GIA — dealer term for bright yellow dravite-uvite mixtures colored by iron — Source: GIA description [single source]. Dealer/retailer pages (Sky Jems, Lakpura, AQ Gems, GemSelect) tie it to yellow/golden East African tourmaline but disagree on species (snippet only, not opened). Treat as "not well documented".
- Achroite: colorless, "quite rare", most but not all elbaite; Greek "without colour" — Sources: Achroite, Gemdat, https://www.gemdat.org/gem-454.html (accessed 2026-11-06); IGS info (colorless tourmaline)
- Schorl: typically black, iron-rich, rarely faceted, used in mourning jewelry — Sources: GIA description; IGS info. Gemdat: most common species, name from an old mining expression for "false ore" — Schorl, Gemdat, https://www.gemdat.org/gem-3578.html (accessed 2026-11-06). Webmineral: name "old name of unknown origin"; photos from Shengus, Gilgit, Pakistan — Webmineral Schorl (DISAGREEMENT on name origin; the guide quotes Gemdat as Gemdat's view)
- Dravite: sodium-magnesium-aluminum; forms in marble — GIA description. Named for the Drava River area, Austria — Webmineral Dravite, http://webmineral.com/data/Dravite.shtml (accessed 2026-11-06); Gemdat gem-1318 (deposit near the Drave, Carinthia). IGS: dealers sometimes apply the name to yellow and brown stones of other species — IGS info
- Uvite: calcium-magnesium-aluminum; same marble setting as dravite — GIA description
- Elbaite: named for Elba, Italy — Webmineral Elbaite; Gemdat gem-1364. Forms series with dravite, liddicoatite, schorl — Gemdat gem-1364
- Value of colors: GIA quality — rubellite among most sought-after, top stones approach ruby and pink sapphire; best greens transparent, brilliant, clean, bluish green; dark "oily"/"olive" green sells for much less; strong vivid blues over grayish; Paraíba neon blues and greens, blue and violet most appeal — Source: GIA quality

## 3. Liddicoatite and nomenclature

- Liddicoatite recognized as a species in 1977, named for Richard T. Liddicoat; most of the polychrome material produced in the 20th century from the Anjanabonoina pegmatite, central Madagascar; sold as polished slices or carvings; quantitative chemistry needed to separate it from elbaite, both can occur in one crystal — Source: Liddicoatite tourmaline from Anjanabonoina, Madagascar (Dirlam, Laurs, Pezzotta, Simmons), G&G Spring 2002, https://www.gia.edu/gems-gemology/spring-2002-liddicoatite-tourmaline-madagascar (accessed 2026-11-06)
- "Liddicoatite ... is another important species of gem-quality tourmaline (although the type specimen is fluor-liddicoatite)" (paraphrase) — Source: Sun et al. 2019
- Wikipedia: liddicoatite "is currently a non-approved mineral name", citing Henry et al. (2011), American Mineralogist 96:895–913; triangular zoning and trigonal stars in slices perpendicular to c; type locality Anjanabonoina; first described 1977 (Am. Mineral. 62:1121) — Source: Liddicoatite, Wikipedia, https://en.wikipedia.org/wiki/Liddicoatite (accessed 2026-11-06; last edited January 2024)
- Mindat says "liddicoatite" was approved in 2025 with a neotype (snippet only, not opened). NOT used.
- Gemdat: calcium-lithium tourmaline named after R. T. Liddicoat; zoned parallel to pyramid faces — Source: Liddicoatite, Gemdat, https://www.gemdat.org/gem-2395.html (accessed 2026-11-06)
- Copper-bearing liddicoatite exists (13 GIA Tokyo samples, origin unknown; may have entered the Paraíba market) — Source: Katsurada & Sun 2017. Copper-bearing liddicoatite traced to Maraca, Mozambique (Milisenda & Müller 2017, as cited) — Source: Geographic origin determination of Paraíba tourmaline (Katsurada, Sun, Breeding, Dutrow), G&G Winter 2019, https://www.gia.edu/gems-gemology/winter-2019-paraiba-tourmaline-geographic-origin-determination (accessed 2026-11-06)
- Chromium-dravite (chromdravite): NaMg3(Cr,Fe3+)6(BO3)3Si6O18(OH)4; greenish black to dark green; approved IMA 1983; locality Onezhkii depression, central Karelia, Russia; density 3.4; RI ε 1.722–1.724, ω 1.778–1.78 — Source: Webmineral Chromdravite. IGS lists chromdravite from Central Karelia — IGS info. Sun 2019 lists chromium-dravite among gem species.

## 4. Paraíba tourmaline: history, naming, treatment

- Tourmaline found in a manganotantalite prospect on Morro Alto by the Brazilian Geological Survey (CPRM) in 1981; Heitor Barbosa organized mining in 1982; bright blue fragments found at about 30 m depth in August 1987; neon stones first appeared in the trade in 1989; prices rose from a few hundred to over $2,000/ct in four days at Tucson 1990; 3+ ct fine stones sold for $20,000/ct in Japan (2001 pers. comm.); most production 1989–1991; Mulungu and Alto dos Quintos mines in Rio Grande do Norte produced limited amounts; copper source unknown; copper tourmaline also near Ilorin, western Nigeria — Source: Shigley et al. 2001
- Heating: "at least 80%" of transparent blue to greenish-blue Batalha material heated (pers. comm.); almost all Mulungu heated; 480–620 °C in simple furnaces; purplish red to "emerald" green at 480–500 °C; neon blue at 550–620 °C; no reliable means to distinguish most heated from unheated stones — Source: Shigley et al. 2001
- Fracture filling: six Mulungu stones were oiled; some Paraíba is fracture-filled, reportedly lower-quality material — Source: Shigley et al. 2001
- "Heitorita" is Barbosa's trade name for intense stones that need no heating — Source: Shigley et al. 2001 [single source]
- GIA lore: Paraíba area known from the late 1980s — Source: Tourmaline History and Lore, GIA, https://www.gia.edu/tourmaline-history-lore (accessed 2026-11-06)
- IGS Paraíba page: found 1989; CIBJO allowed "paraíba" as a trade name in 1999; LMHC accepted "paraíba tourmaline" as a variety name regardless of origin in 2006; Nigeria copper tourmaline found 2000, usually less vivid; Mozambique "a few years later"; heating lightens dark tones and shifts violet/purple to blue; lasers and fillers occasionally used; treated stones worth less — Source: IGS Paraíba page (updated January 18, 2024)
- LMHC Information Sheet #6 (v8, Feb 2023): definition (blue, bluish green to greenish blue, green or yellowish green; medium-light to high saturation and tone; "mainly due to the presence of copper (Cu) and manganese (Mn) of whatever geographical origin"); stones with only traces of Cu and low saturation excluded; iron-rich Cu-bearing tourmaline with a 700 nm band stronger than the 900 nm band excluded; origin field "not determined / undetermined / Brazil / Nigeria / Mozambique / other"; "Paraiba tourmaline is commonly heated", sometimes not determinable; rights held jointly by CGL, CISGEM, DSEF, GIA, GIT, Gübelin, SSEF — Source: LMHC, https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_6_V8_2023.pdf (accessed 2026-11-06; read via pdftotext). Sheet list: https://www.lmhc-gemmology.org/gemstones/ (accessed 2026-11-06)
- GIA accepts the LMHC definition (2012 wording); origin determined by LA-ICP-MS (Cu, Zn, Ga, Sr, Sn, Pb) against 300+ reference samples, otherwise "inconclusive"; heating converts Mn3+ to Mn2+, removing purple/pink; heat not always detectable; "pink sleeves" can survive heating, so treat any Paraíba color as potentially heated; Brazilian stones typically valued more than African — Source: Katsurada et al. 2019
- Mozambique: alluvial deposits of about 3 km² near Mavuco, eastern Alto Ligonha district; first recovered 2001, Cu recognized 2003, widely sold as Mozambique from 2005; artisanal mining; colors pink to purple, violet to blue, blue to green; heating all but green to yellowish green stones gives Paraíba-like blue to green by reducing Mn3+ absorption at ~520 nm; low Cu, very low Fe and Ti — Source: Copper-bearing (Paraíba-type) tourmaline from Mozambique (Laurs et al.), G&G Spring 2008, https://www.gia.edu/gems-gemology/spring-2008-copper-bearing-tourmaline-mozambique-laurs (accessed 2026-11-06)
- GIA chart 2024: copper-bearing tourmaline now also from Mozambique and Nigeria; usually elbaite, liddicoatite documented — Source: GIA chart 2024
- GemGuide 2019: Paraíba discovered 1982 at Batalha; still "thousands of dollars per carat"; fine Windex blue can exceed Mozambique material of the same category by ten times or more; Mozambique (found 2001) mined in larger amounts at distinctly lower prices; most cuprian, green, blue-green and pink tourmalines heat treated; rubellites mostly irradiated; rubellite prices returned to typical levels after an early-2010s Chinese-demand peak; mint and seafoam greens "demand the same price as rubellite" — Source: Gem Focus October 2019: Tourmaline, Gemworld International, https://www.gemguide.com/gem-focus-october-2019/ (accessed 2026-11-06; published Oct 3, 2019)
- GemGuide 2026: Brazilian material carries a significant premium, sometimes multiple times higher; GemGuide uses "Paraíba" for Brazil only and "cuprian" elsewhere; cuprian tourmaline of any origin increasingly fracture filled; a Tiffany & Co. necklace with a 13.54 ct triangular Paraíba sold at Christie's in December for $4.2 million (world auction record) — Source: Gem Focus June 2026: Paraíba Tourmaline, Gemworld International, https://www.gemguide.com/gem-focus-june-2026-paraiba-tourmaline/ (accessed 2026-11-06; published June 17, 2026)
- Coated Paraíba: first coated Paraíba seen by GIA's lab; submetallic coating with Pt, W, Mo; purpose unknown — Source: Paraíba tourmaline with unusual coating (Saruwatari & York), G&G Spring 2017 Lab Notes, https://www.gia.edu/gems-gemology/spring-2017-labnotes-paraiba-tourmaline-unusual-coating (accessed 2026-11-06)
- Copper diffusion: GIA Bangkok researchers (2009) had not observed signs of Cu diffusion in market stones; experiments under way — Source: The potential for diffusing copper into tourmaline (Saeseaw, Scarratt, Emmett, updated July 27, 2009), GIA PDF, https://www.gia.edu/dam/migrated-assets/docs/doc1/copper-diffusion-tourmaline-update.pdf (accessed 2026-11-06) [single source; NOT used in the guide]
- Gemdat Paraíba: heat commonly used; simulants: hydrothermal synthetic beryl, apatite, assembled gems — Source: Gemdat gem-29238 [single source for the simulant list]

## 5. Treatments (general)

- GIA chart 2024: enhancement of fractures, low-temperature heating and irradiation are "rare"; fracture filling generally the only one that leaves visible evidence; pink tourmaline can be irradiated to increase saturation; many blue and green stones heated at low temperature; such treatments often undetectable; heating ruptures fluid inclusions, leaving fractures that can be hidden with oils or resins; no synthetic gem tourmaline exists — Source: GIA chart 2024
- GIA care: heating and irradiation are the two most important treatments; heat changes stable and undetectable; irradiation color can fade with heat or bright light; stones with many liquid inclusions cannot withstand heating — Source: GIA care page
- IGS: heating lightens blue and green, common, stable, undetectable; irradiation produces red, deep pink, yellow, orange and parti-colors, common, undetectable, may fade with heat or bright light; acid bleaching (cat's-eyes), occasional, undetectable; plastic or epoxy fillers in hollow tubes, occasional, stable, detectable with hot point and magnification; dyes and coatings usually unstable — Source: IGS info
- Gemdat: heating 450–650 °C can change color (e.g., some green to emerald green) or lighten; gamma irradiation can cause color to fade; coatings shallow and easily damaged — Source: Gemdat gem-4003 [single source for the temperature range]
- Gemdat: indicolite and verdelite "routinely heat-treated to lighten"; rubellite irradiation to purple-red undetectable, natural and treated color can fade; dravite may be irradiated, undetectable — Sources: Gemdat gem-2027, gem-4169, gem-3472, gem-1318
- GIA Gem News 2016: Clarity Enhancement Laboratories (New York) announced tourmaline fracture filling in August 2015, not for rough; Arthur Groom: most filled tourmaline he had seen was filled with oils and resins, often undisclosed; CEL received mostly Paraíba, rubellite and bicolor — Source: Afghan emerald, Tajik ruby, and clarity-enhanced tourmaline (Hsu & Lucas), G&G Spring 2016, https://www.gia.edu/gems-gemology/spring-2016-gemnews-afghan-emerald-tajik-ruby-clarity-enhanced-tourmaline (accessed 2026-11-06)
- GIA Gemstone Treatments: resins and glasses can potentially be used on tourmaline; filled gems: avoid heat, air-pressure changes and chemicals, which can alter or remove fillers; heating can lighten overly dark green tourmaline; disclosure required in any sale, including consumer to consumer; FTC, AGTA, ICA, CIBJO rules — Source: Gemstone Treatments, GIA, https://www.gia.edu/gem-treatment (accessed 2026-11-06)
- GIA quality page: a 14.53 ct gem described as "heated", a 45.31 ct stone as having "natural, untreated color" (no general statement) — Source: GIA quality

## 6. Localities

General
- GIA lore: Brazil yielded large deposits in the early 1900s; from the 1950s finds in Madagascar and Afghanistan (fine red tourmaline); 1980s–1990s Brazilian finds brought intense new hues — Source: GIA lore
- GIA chart 2024: notable sources Brazil, the United States, Madagascar, Nigeria, Mozambique — Source: GIA chart 2024
- GIA 2010 localities table lists tourmaline in about 20 countries: DR Congo, Kenya, Madagascar, Mozambique, Namibia, Nigeria, Tanzania, Zambia, Zimbabwe, Afghanistan, China, India, Myanmar, Pakistan, Russia, Sri Lanka, Vietnam, Canada, USA, Brazil — Source: G&G Data Depository: Diamond and colored stone localities active 2000–2010, GIA, https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf (accessed 2026-11-06; read via pdftotext; my count from the extracted table, so "about")

PAKISTAN
- GIA 2010 table, Pakistan tourmaline: Azad Kashmir — Neelum Valley: Dongar Nar; Gilgit-Baltistan — Astore Valley: Harchoo Nirai, Mir Malik, Nanga Parbat; Braldu Valley: Dassu, Hoh Nala, Tosho; Hunza Valley: Nagar; Indus Valley: Baluchi, Baralooma, Gochalay, Kaotoonery, Khargulook, Shengus, Stak Nala (references Obodda 2003; Hammer & Muhammad 2004; Blauwet 2004; Blauwet & Muhammad 2004; Beesley 2004; D. Blauwet pers. comm. 2009) — Source: GIA 2010 PDF. Note: the extracted text shifts the country column; the row sits within the Pakistan block (between Pakistani topaz and Gilgit-Baltistan zoisite), and its place names are all Pakistani.
- Gemdat gem-4003, Pakistan: Azad Jammu and Kashmir, Neelum District: Donga Nur; Gilgit-Baltistan: Astore District, Drot Valley: Bulochi; Gilgit District: Gilgit; Haramosh Mts.: Stak Nala; Roundu District: Baralooma valley; Shigar District, Braldu Valley: Hoh Nala — Source: Gemdat gem-4003
- Gemdat gem-2027 (indicolite): Pakistan, Gilgit-Baltistan, Roundu District, Haramosh Mts. (Stak Nala) — Source: Gemdat gem-2027 [single source for blue at Stak Nala]
- GIA 1985: "important discoveries of tourmaline, beryl, corundum, and other gemstones" in the Gilgit area (citing Kazmi, Peters & Obodda 1985, "Gem pegmatites of the Shingus-Dusso area, Gilgit, Pakistan", Mineralogical Record 16(5):393–411) — Source: A status report on gemstones from Afghanistan (G. W. Bowersox), G&G Winter 1985, GIA PDF, https://www.gia.edu/doc/A-Status-Report-on-Gemstones-from-Afghanistan.pdf (accessed 2026-11-06; read via pdftotext)
- Peshawar's Namak Mandi has dealers specializing in tourmaline; traders from Kunar exported tourmaline there; figure of a Nuristan tourmaline; no Pakistani-origin tourmaline named — Source: Namak Mandi: a pioneering gemstone market in Pakistan (Rehman, Bilal, Owais, Rahman, Shen), G&G Summer 2021, https://www.gia.edu/gems-gemology/summer-2021-namak-mandi-a-pioneering-gemstone-market-in-pakistan (accessed 2026-11-06)
- Webmineral Schorl page shows specimen photos from Shengus, Gilgit, Pakistan — Source: Webmineral Schorl
- Stak Nala pegmatites: Laurs et al. 1998 (Canadian Mineralogist) describe symmetrically zoned miarolitic pegmatites with elbaite zoned green–colorless–light pink, pink pockets economically important, Himalayan leucogranite magma emplaced before 5 Ma (snippet only, not opened; USGS pages 403). NOT used.
- Dealer listings call Stak Nala the most famous tourmaline locality in Pakistan, with finds in the late 1980s (snippet only, not opened). NOT used.
- Not found in any opened source: production figures, mine elevations, Pakistani price data, any GSP/PGJDC statement on tourmaline.

Afghanistan
- Nuristan pegmatites: large amounts of green, blue and pink tourmaline and kunzite; organized mining from the early 1970s; "hundreds of thousands of carats" of gem tourmaline and kunzite from the Kolum district; pencil crystals up to 20 cm; colorless achroites studied by Dunn (1974); much smuggled into Pakistan for trade — Source: Bowersox 1985
- GIA 2010: Nuristan (Chatrus, Diwaneh Baba, Gamitha, Golmata, Kalaigal, Kanalook, Kantiwa, Kurgal, Konquwa, Masey, Mawi, Nilaw-Kolum, Nishai, Papra, Paprook, Rhodisht, Wama); Kunar (Gur-Salak, Kala, Khana Khana, Paroon Valley) — Source: GIA 2010 PDF
- Gemdat: Nuristan (Paprok, Nilaw-Kolum, Mawi, Korgal, Kantiwa, Parun); Kunar (Dara-e-Pech) — Source: Gemdat gem-4003

Brazil
- GIA 2010: Minas Gerais (Araçuaí–Itinga–Santa Clara; Coronel Murta; Salinas; Virgem da Lapa; Conselheiro Pena–Governador Valadares–Galiléia; São José da Safira and others); Paraíba (Frei Martinho; Pedra Lavrada; Salgadinho: Mina da Batalha); Rio Grande do Norte (Parelhas: Alto da Cabeça, Bulandeira, Mulungu, Quintos de Baixo); Ceará — Source: GIA 2010 PDF
- Gemdat: many Minas Gerais localities incl. Cruzeiro mine (São José da Safira), Itatiaia, Santa Rosa, Urubu, Pederneira; Paraíba (Batalha mine); Rio Grande do Norte (Mulungu/Capoeira 2) — Sources: Gemdat gem-4003, gem-3472, gem-29238
- GIA main page: 1554 expedition of Francisco Spinoza found "Brazilian emerald", the first recorded green tourmaline crystal; Mulungu mine noted — Source: GIA /tourmaline. GIA lore: a Spanish conquistador in the 1500s mistook green tourmaline for emerald — GIA lore
- JNA 2026: Cruzeiro mine rubellite often preferred — Source: JNA 2026 (below) [single source]

Mozambique — see section 4 (Laurs 2008). GIA 2010: Nampula (Mogovolas, Moma: Mavuco), Zambézia (Muiane, Naipa, Mocuba and others), Manica, Tete, Cabo Delgado. Gemdat: Mavuco; Muiâne, Naipa, Nanro — Sources: GIA 2010 PDF; Gemdat gem-4003

Nigeria
- GIA 2010: Ekiti, Jigawa, Kaduna, Kwara, Nassarawa, Niger, Oyo (incl. Ilorin: Edeko), Zamfara — Source: GIA 2010 PDF. Gemdat: Oyo, Atisbo (Komu pegmatites) — Gemdat gem-4003
- Copper-bearing tourmaline near Ilorin (Shigley 2001); found in 2000, less vivid (IGS Paraíba page); "early 21st century" (Katsurada 2019)
- Nigerian rubellite gaining ground; a 5 kg rubellite rough from Nigeria (dealer) — Source: JNA 2026 [single source]

Madagascar
- GIA 2010: Antananarivo (Anjanabonoina, Antandrokomby, Mount Bity, Betafo and others), Fianarantsoa, Toamasina, Toliara — Source: GIA 2010 PDF
- Gemdat: many localities incl. Anjanabonoina, Antsongombato, Ilakaka — Source: Gemdat gem-4003
- IGS: liddicoatite in many colors; fine rubellite — Source: IGS info. Dirlam 2002 (section 3)

Namibia
- GIA 2010: Erongo — Eausiro, Kubas, Neu Schwaben, Omapyo, Otjua, Uis, Usakos — Source: GIA 2010 PDF
- Gemdat: Uis, Neuschwaben, Otjua mine, Usakos; indicolite (Neuschwaben, Otjua, Usakos); rubellite (Otjua) — Sources: Gemdat gem-4003, gem-2027, gem-3472
- IGS lists Usakos as a chrome source — IGS info [single source; not used]

USA
- Maine: GIA 2010 — Auburn (Mount Apatite), Newry, Paris (Mount Mica); Gemdat — Dunton Gem Quarry (Newry), Mount Mica Quarry (Paris); Mt. Mica mined since the 1820s, most production late 1800s–1910s, new venture since May 2004, faceted stones typically yellowish green to greenish blue, also pink and bi-/tricolor — Sources: GIA 2010 PDF; Gemdat gem-4003; Mt. Mica: a renaissance in Maine's gem tourmaline production (Simmons et al.), G&G Summer 2005, https://www.gia.edu/gems-gemology/summer-2005-maine-tourmaline-production-simmons (accessed 2026-11-06)
- Maine official mineral: "Tourmaline shall be designated as the official mineral for the State of Maine", PL 1971, c. 50 — Source: Maine Revised Statutes Title 1 §213, https://legislature.maine.gov/statutes/1/title1sec213.html (accessed 2026-11-06). The 1820 Hamlin and Holmes discovery story appeared only in snippets (Maine Geological Survey page 403): NOT used; the guide says "since the 1820s"
- California: GIA lore — San Diego County mines Tourmaline Queen, Tourmaline King, Stewart, Pala Chief, Himalaya; one of the earliest reports 1892; Himalaya stopped large volumes; Stewart still yields sporadic gem tourmaline; much pink and red shipped to China for snuff bottles and carvings; Dowager Empress Tz'u Hsi (Cixi) fond of pink and red; 1912 collapse of the Chinese government collapsed the US trade; Kunz promoted Maine and California tourmaline — Source: GIA lore. GIA 2010 — Pala (Pala Chief, Stewart), Ramona (Little Three), Warner Springs (Cryo-Genie). Gemdat — Himalaya, Pala Chief, Stewart, Tourmaline Queen, Little Three, Cryo-Genie
- National Jeweler 2025: San Diego County tourmaline has reverted to mainly local markets due to limited supply (Robertson) [single source; not used]

Tanzania
- Chrome tourmaline from Landanai (GIA 2010: Arusha–Landenai; Gemdat: Manyara, Simanjiro, Landanai); GIA shows an 11.47 ct chrome tourmaline from Tanzania — Sources: GIA 2010 PDF; Gemdat gem-9904; GIA description

Sri Lanka
- Name from Sinhalese toramalli, "mixed gems"; Dutch merchants applied it to multicolored water-worn pebbles from Ceylon's gem gravels — Source: GIA lore. Dutch imported tourmaline to Europe from Sri Lanka in 1703 — Source: Gemdat gem-4003
- GIA 2010: Central, Sabaragamuwa (Ratnapura and others), Uva, Western; Gemdat: Ratnapura gem gravels — Sources: GIA 2010 PDF; Gemdat gem-4003

Other (not in the table): DR Congo (a 47.91 ct bicolor offered at Bonhams 2021), Zambia, Kenya, Vietnam, Russia, China, India, Myanmar — Sources: GIA 2010 PDF; Gemdat gem-4003; Very fine bi-color tourmaline, Bonhams lot 3078 sale 26600, https://www.bonhams.com/auction/26600/lot/3078/very-fine-bi-color-tourmaline/ (accessed 2026-11-06; estimate US$15,000–18,000, no result shown)

## 7. Synthetics and imitations

- No synthetic gem tourmaline exists — Source: GIA chart 2024. IGS: no commercially available lab-created gem tourmaline; a 1993 hydrothermal experiment made minuscule amounts; a 2008 claim of synthetics was reclassified as natural liddicoatite; "simulated" usually means fake — Source: IGS info. Gemdat: synthetic tourmaline only for research; stones sold as synthetic tourmaline are rarely tourmaline, more often synthetic spinel — Source: Gemdat gem-4003
- Paraíba simulants: hydrothermal synthetic beryl, apatite, assembled stones — Source: Gemdat gem-29238 [single source]
- Rubellite approaches ruby and pink sapphire; chrome tourmaline an alternative to tsavorite and emerald — Sources: GIA quality; GIA description; Gemdat gem-9904

## 8. Quality

- Clarity: thread-like cavities with liquid or gas; red tolerated with some eye-visible inclusions if color strong; whitish inclusions undesirable; green expected eye-clean; inclusions more noticeable in light, low-saturation stones — Source: GIA quality. GIA main page: pink to red often more included than green to blue — GIA /tourmaline
- Cut: elongated crystals give narrow non-standard sizes; long rectangles parallel to crystal length; Paraíba almost always custom cut, usually brilliant pears and ovals; watermelon sometimes set as slices — Source: GIA quality
- Carat: per-carat price rises considerably for larger sizes, generally past 5 ct; Paraíba rarely above 1 ct; color over size — Source: GIA quality
- IGS: under 5 ct easy to obtain at modest cost; prices exceed a few hundred dollars per carat only for large sizes or rare colors; pure blue, red, orange, yellow and purple command premiums; clean stones over 10 ct carry added value — Source: IGS info

## 9. Care

- Warm soapy water best; avoid ultrasonic and steam; high heat can alter color; thermal shock can fracture; stable to light, but irradiation color can fade with heat or bright light; not affected by chemicals — Source: GIA care page
- IGS: soft brush, mild detergent, warm water; avoid ultrasonic and steam, since vibration and heat can shatter stones with liquid inclusions; attracts dust — Source: IGS info
- Filled stones: heat, air-pressure changes and chemicals can alter or remove fillers — Source: GIA gem-treatment page

## 10. Prices (raw data)

Trade press and dealer quotes
- JNA, "Tourmaline's tour de force" (Olivia Quiniquini, Feb 23, 2026; first appeared in GemsWorld 2026): Paraíba about US$1,000 to over US$100,000/ct, exceptional Brazilian US$150,000–200,000/ct (Yago De Sa, Picapau); robust demand for 3–7 ct Paraíba, cushions; Picapau sources rough from Mozambique, Brazil and to a lesser extent Nigeria, cuts and treats in Bangkok; rubellite US$200–250/ct four years ago now US$600–800/ct, finer up to US$2,000/ct, rising since 2022 on rough shortage (Shrenik Lunawat, Lunawat Gems); Chinese customers resisting prices at least 40% above pre-pandemic (Vishal Bardiya, RMC Gems) — Source: https://news.jewellerynet.com/tk/jnanews/features/26935/022326- (accessed 2026-11-06). The same article appears in the GemsWorld 2026 e-book, pp. 36–37: https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/36 and /37 (accessed 2026-11-06). Counted as ONE source.
- JNA May/June 2025, Focus section p. 20: Mozambique Paraíba about US$20,000/ct, unheated upwards of US$30,000/ct, better material can "easily double year on year" (Saenfoo) — Source: https://news.jewellerynet.com/uploads/ebook/jna/2025/May-2025/20 (accessed 2026-11-06)
- National Jeweler, Feb 24, 2025 (Lauren McLemore): wholesale asking prices for "Windex blue" Paraíba above US$70,000/ct, negotiated prices unknown (Stuart Robertson, Gemworld); high-end Paraíba firm even in 1 ct; lower and middle Mozambican/cuprian dipped; designers turning to green tourmaline for neon look at lower price (Brecken Branstrator) — Source: https://nationaljeweler.com/articles/13676-colored-stone-market-update-tracking-industry-trends-in-tucson (accessed 2026-11-06)
- GIA quality: top-quality Paraíba of 3–5 ct rose "over $10,000 per carat" (undated) — Source: GIA quality
- Shigley et al. 2001: Tucson 1990, few hundred to over $2,000/ct in four days; 3+ ct fine $20,000/ct in Japan (2001) — Source: Shigley 2001
- IGS Paraíba: prices "soon exceeded $20K per carat" after discovery; price table members-only (placeholders) — Source: IGS Paraíba page

Auction results (Bonhams; all include buyer's premium; per-carat my arithmetic)
- 2.43 ct Paraíba, Mina da Batalha, "Windex blue", GIA report 2161985557: US$17,500 = ~$7,202/ct. Lot 1139, sale 22730, May 19, 2015 — https://www.bonhams.com/auctions/22730/lot/1139/ (accessed 2026-11-06)
- 2.07 ct Paraíba, neon blue-green, Paraíba or Rio Grande do Norte, heated (GRS2019-097086): US$37,575 = ~$18,152/ct. Lot 1350, sale 26150, Oct 27, 2020 — https://www.bonhams.com/auction/26150/lot/1350/paraiba-tourmaline/ (accessed 2026-11-06)
- ~65.08 ct Paraíba-type, Mozambique, "swimming pool blue": US$17,500 = ~$269/ct. Lot 4348, sale 24619, May 16, 2018 — https://www.bonhams.com/auction/24619/lot/4348/large-paraiba-type-tourmaline/ (accessed 2026-11-06)
- 181.61 ct Paraíba-type, Mozambique, unheated (AGL, Bellerophon, GRS, Gübelin reports): HK$3,814,000 = ~HK$21,001/ct. Lot 620, sale 31144, Hong Kong, May 22, 2025 — https://www.bonhams.com/auction/31144/lot/620/the-kat-florence-lumina-an-impressive-paraiba-type-tourmaline/ (accessed 2026-11-06)
- 30.61 ct Paraíba-type, Mozambique, unmounted: US$1,452,000 (~$47,436/ct), estimate US$150,000–250,000, New York, June 8, 2026. Press release does not say whether the figure includes premium — https://www.bonhams.com/press_release/41437/ (accessed 2026-11-06)
- 103.45 ct rubellite, deep "hot magenta red": US$37,500 = ~$362/ct. Lot 2377, sale 24039, May 24, 2017 — https://www.bonhams.com/auction/24039/lot/2377/very-fine-rubellite-tourmaline-a-member-of-the-100-carats-club/ (accessed 2026-11-06)
- 28.16 ct rubellite, hot pink, GRS2006-110253T no thermal treatment: US$9,562.50 = ~$340/ct. Lot 100, sale 28233, May 2, 2023 — https://www.bonhams.com/auction/28233/lot/100/hot-pink-rubellite-tourmaline/ (accessed 2026-11-06)
- 7.32 ct rubellite, dark pinkish red, slightly to moderately included: US$537.60 = ~$73/ct. Lot 13, sale 30494, June 25–July 3, 2024 — https://www.bonhams.com/auction/30494/lot/13/a-loose-rubellite-tourmaline/ (accessed 2026-11-06)
- 45.84 ct chrome tourmaline, Tanzania, GIA report 233691259: US$27,500 = ~$600/ct. Lot 2369, sale 24039, May 24, 2017 — https://www.bonhams.com/auction/24039/lot/2369/very-fine-chrome-tourmaline/ (accessed 2026-11-06)
- Mounted Paraíba rings at Bonhams (1.64 ct, 10.02 ct, 10.15 ct) were seen only in search snippets and include settings, so per-carat is not meaningful. NOT used.

## 11. History and folklore

- Name, Dutch merchants, Ceylon, emerald/ruby/sapphire confusion until the 1800s, Kunz, California and China, Cixi, 1912, Brazil early 1900s, Madagascar and Afghanistan from the 1950s — Source: GIA lore (see section 6)
- October birthstone (with opal); 8th anniversary — Source: GIA /tourmaline; October also GIA lore. [GIA only, two GIA pages; a trade convention]
- No legends found on the GIA lore page or other opened sources. The Dutch "ash puller" story was seen only as a snippet of Journal of Gemmology vol. 22 no. 8 (1991), https://gem-a.com/images/Documents/JoG/Archive/1956-97/JoG1991_22_8.pdf (snippet only, not opened). NOT used.

---

## Sources list

| # | Title | Publisher | URL | Accessed | Page date |
|---|---|---|---|---|---|
| 1 | Tourmaline (Gem Encyclopedia) | GIA | https://www.gia.edu/tourmaline | 2026-11-06 | n/a |
| 2 | Tourmaline Description | GIA | https://www.gia.edu/tourmaline-description | 2026-11-06 | n/a |
| 3 | Tourmaline Quality Factors | GIA | https://www.gia.edu/tourmaline-quality-factor | 2026-11-06 | n/a |
| 4 | Tourmaline History and Lore | GIA | https://www.gia.edu/tourmaline-history-lore | 2026-11-06 | n/a |
| 5 | Tourmaline Care and Cleaning Guide | GIA | https://www.gia.edu/tourmaline-care-cleaning | 2026-11-06 | n/a |
| 6 | Gemstone Treatments | GIA | https://www.gia.edu/gem-treatment | 2026-11-06 | n/a |
| 7 | Colored stone localities 2000–2010 (data depository PDF) | GIA, G&G | https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf | 2026-11-06 | Fall 2010 |
| 8 | Micro-features of tourmaline (Renfro et al.) PDF | GIA, G&G | https://www.gia.edu/dam/migrated-assets/docs/doc1/summer-2024-micro-features-tourmaline.pdf | 2026-11-06 | Summer 2024 |
| 9 | Afghan emerald, Tajik ruby, clarity-enhanced tourmaline (Hsu & Lucas) | GIA, G&G | https://www.gia.edu/gems-gemology/spring-2016-gemnews-afghan-emerald-tajik-ruby-clarity-enhanced-tourmaline | 2026-11-06 | Spring 2016 |
| 10 | An update on "Paraíba" tourmaline from Brazil (Shigley et al.) PDF | GIA, G&G | https://www.gia.edu/doc/An-Update-on-Paraiba-Tourmaline-from-Brazil.pdf | 2026-11-06 | Winter 2001 |
| 11 | Copper-bearing (Paraíba-type) tourmaline from Mozambique (Laurs et al.) | GIA, G&G | https://www.gia.edu/gems-gemology/spring-2008-copper-bearing-tourmaline-mozambique-laurs | 2026-11-06 | Spring 2008 |
| 12 | Geographic origin determination of Paraíba tourmaline (Katsurada et al.) | GIA, G&G | https://www.gia.edu/gems-gemology/winter-2019-paraiba-tourmaline-geographic-origin-determination | 2026-11-06 | Winter 2019 |
| 13 | Cuprian liddicoatite tourmaline (Katsurada & Sun) | GIA, G&G | https://www.gia.edu/gems-gemology/spring-2017-cuprian-liddicoatite-tourmaline | 2026-11-06 | Spring 2017 |
| 14 | A new method for determining gem tourmaline species by LA-ICP-MS (Sun et al.) PDF | GIA, G&G | https://www.gia.edu/dam/migrated-assets/docs/doc1/GG-SP19-Sun.pdf | 2026-11-06 | Spring 2019 |
| 15 | Liddicoatite tourmaline from Anjanabonoina, Madagascar (Dirlam et al.) | GIA, G&G | https://www.gia.edu/gems-gemology/spring-2002-liddicoatite-tourmaline-madagascar | 2026-11-06 | Spring 2002 |
| 16 | Mt. Mica: a renaissance in Maine's gem tourmaline production (Simmons et al.) | GIA, G&G | https://www.gia.edu/gems-gemology/summer-2005-maine-tourmaline-production-simmons | 2026-11-06 | Summer 2005 |
| 17 | A status report on gemstones from Afghanistan (Bowersox) PDF | GIA, G&G | https://www.gia.edu/doc/A-Status-Report-on-Gemstones-from-Afghanistan.pdf | 2026-11-06 | Winter 1985 |
| 18 | Namak Mandi: a pioneering gemstone market in Pakistan | GIA, G&G | https://www.gia.edu/gems-gemology/summer-2021-namak-mandi-a-pioneering-gemstone-market-in-pakistan | 2026-11-06 | Summer 2021 |
| 19 | Paraíba tourmaline with unusual coating (Lab Notes) | GIA, G&G | https://www.gia.edu/gems-gemology/spring-2017-labnotes-paraiba-tourmaline-unusual-coating | 2026-11-06 | Spring 2017 |
| 20 | The potential for diffusing copper into tourmaline (notes only, not in JSON) | GIA | https://www.gia.edu/dam/migrated-assets/docs/doc1/copper-diffusion-tourmaline-update.pdf | 2026-11-06 | updated 2009-07-27 |
| 21 | LMHC Information Sheet #6, Paraíba tourmaline, v8 | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_6_V8_2023.pdf (list: https://www.lmhc-gemmology.org/gemstones/) | 2026-11-06 | Feb 2023 |
| 22 | Tourmaline Gem, Price, and Jewelry Information | IGS | https://www.gemsociety.org/article/tourmaline-jewelry-and-gemstone-information/ | 2026-11-06 | updated 2025-07-10 |
| 23 | Paraíba Tourmaline | IGS | https://www.gemsociety.org/article/paraiba-tourmaline/ | 2026-11-06 | updated 2024-01-18 |
| 24 | Tourmaline | Gemdat.org | https://www.gemdat.org/gem-4003.html | 2026-11-06 | n/a |
| 25 | Elbaite | Gemdat.org | https://www.gemdat.org/gem-1364.html | 2026-11-06 | n/a |
| 26 | Rubellite | Gemdat.org | https://www.gemdat.org/gem-3472.html | 2026-11-06 | n/a |
| 27 | Indicolite | Gemdat.org | https://www.gemdat.org/gem-2027.html | 2026-11-06 | n/a |
| 28 | Verdelite | Gemdat.org | https://www.gemdat.org/gem-4169.html | 2026-11-06 | n/a |
| 29 | Achroite | Gemdat.org | https://www.gemdat.org/gem-454.html | 2026-11-06 | n/a |
| 30 | Chrome-Tourmaline | Gemdat.org | https://www.gemdat.org/gem-9904.html | 2026-11-06 | n/a |
| 31 | Paraíba Tourmaline | Gemdat.org | https://www.gemdat.org/gem-29238.html | 2026-11-06 | n/a |
| 32 | Dravite | Gemdat.org | https://www.gemdat.org/gem-1318.html | 2026-11-06 | n/a |
| 33 | Schorl | Gemdat.org | https://www.gemdat.org/gem-3578.html | 2026-11-06 | n/a |
| 34 | Liddicoatite | Gemdat.org | https://www.gemdat.org/gem-2395.html | 2026-11-06 | n/a |
| 35 | Elbaite / Schorl / Dravite / Chromdravite Mineral Data | Webmineral | http://webmineral.com/data/Elbaite.shtml ; .../Schorl.shtml ; .../Dravite.shtml ; .../Chromdravite.shtml | 2026-11-06 | n/a |
| 36 | Liddicoatite | Wikipedia | https://en.wikipedia.org/wiki/Liddicoatite | 2026-11-06 | edited 2024-01 |
| 37 | Maine Revised Statutes 1 §213, Official mineral | Maine Legislature | https://legislature.maine.gov/statutes/1/title1sec213.html | 2026-11-06 | PL 1971 c. 50 |
| 38 | Gem Focus October 2019: Tourmaline | Gemworld International | https://www.gemguide.com/gem-focus-october-2019/ | 2026-11-06 | 2019-10-03 |
| 39 | Gem Focus June 2026: Paraíba Tourmaline | Gemworld International | https://www.gemguide.com/gem-focus-june-2026-paraiba-tourmaline/ | 2026-11-06 | 2026-06-17 |
| 40 | Colored Stone Market Update: Tucson | National Jeweler | https://nationaljeweler.com/articles/13676-colored-stone-market-update-tracking-industry-trends-in-tucson | 2026-11-06 | 2025-02-24 |
| 41 | Tourmaline's tour de force (and GemsWorld 2026 pp. 36–37) | JNA | https://news.jewellerynet.com/tk/jnanews/features/26935/022326- | 2026-11-06 | 2026-02-23 |
| 42 | JNA May/June 2025, p. 20 | JNA | https://news.jewellerynet.com/uploads/ebook/jna/2025/May-2025/20 | 2026-11-06 | May 2025 |
| 43 | Bonhams Paraíba lots: 1139 (2015), 1350 (2020), 4348 (2018), 620 (2025); press release 41437 (2026) | Bonhams | URLs in section 10 | 2026-11-06 | see section 10 |
| 44 | Bonhams rubellite lots 2377 (2017), 100 (2023), 13 (2024); chrome lot 2369 (2017); bicolor lot 3078 (2021) | Bonhams | URLs in sections 6 and 10 | 2026-11-06 | see sections |
| 45 | Wikipedia geography pages for map coordinates (Paraíba, Namibia, United States, Maine, California) | Wikipedia | https://en.wikipedia.org/wiki/Para%C3%ADba ; https://en.wikipedia.org/wiki/Geography_of_Namibia ; https://en.wikipedia.org/wiki/Geography_of_the_United_States ; https://en.wikipedia.org/wiki/Maine ; https://en.wikipedia.org/wiki/California | 2026-11-06 | n/a |

## Gaps / could not verify

1. **Pakistan detail.** No production figures, elevations, mine history, colors by site, or prices. Stak Nala geology (Laurs et al. 1998) and the Kazmi et al. 1985 Mineralogical Record paper were not opened. Blue tourmaline at Stak Nala rests on Gemdat alone. Nagar rests on GIA alone and is left out of the table. Mindat not used.
2. **Liddicoatite IMA status.** A Mindat snippet says "liddicoatite" was approved in 2025 with a neotype; not opened. If true, the guide's "not currently an approved mineral name" (from Wikipedia, edited January 2024) is out of date. Re-check before publishing.
3. **Savannah.** Only GIA describes it; "not well documented".
4. **Prices.** IGS and GemGuide price tables are members-only. Only Bonhams gave public realized prices; Christie's and Sotheby's results were not opened. No reliable price data for green, blue, bicolor, watermelon or Pakistani tourmaline, or for rough.
5. **Treatment prevalence.** GIA's 2024 chart ("rare") and IGS/GemGuide ("common") disagree. Heating temperatures: Gemdat 450–650 °C for tourmaline in general; Shigley 480–620 °C for Paraíba. No SSEF/Gübelin/GRS statement opened.
6. **Paraíba discovery dates.** 1981/1982 (Shigley; GemGuide) versus 1989 (IGS: first in the trade) versus "late 1980s" (GIA lore).
7. **Birthstone and 8th anniversary.** GIA pages only.
8. **Cat's-eye colors.** GIA includes blue; Gemdat says green and pink only.
9. **Mt. Mica 1820 discovery story.** Snippets only (Maine Geological Survey 403); the guide says "since the 1820s" per GIA.
10. **Ash-attracting folklore of Dutch traders.** Snippet only; not used.
11. **Gem tree slugs.** The dry run does not check `gemType` links. All 15 type slugs appear in `src/seed/taxonomy-data.json`; I did not check the live database.
12. **Existing guide.** The dry run says "refreshed": a tourmaline guide record already exists; a real import would overwrite it unless it is Published.
