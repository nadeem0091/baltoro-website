# Amethyst: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 7 December 2026 (work paused by a usage limit and resumed the same day).
The structured data the import script reads is `amethyst.json` next to this file (`GUIDE=amethyst DRY_RUN=1 npm run guides:import` passes: "DRY RUN: nothing was saved." 3 types, 10 localities, 2 price rows, 4 treatments, 4 look-alikes, 7 questions, 21 sources; 6 places would be added: Rio Grande do Sul, Uruguay, Artigas, Bolivia, Arizona, Khaplu).

## Choices made for the guide

- **No type nodes** in the gem tree, so three categories with a swatch hex: Deep purple (#5B2A86), Pale lilac "Rose de France" (#C8A2C8), Geodes and clusters (#6E3FA3, the brand's amethyst swatch).
- **Pakistan = "yes", with a caveat for the Owner.** Three sources opened: PGJDC (government company) and Pala International list amethyst at Khaplu / near Siachen and at Appu Aligund, Fuljo, Braldu, Bashu, Karma (Baltistan); Dawn/APP (8 Feb 2010) lists amethyst among Gilgit-Baltistan gems. **PGJDC and Pala use identical wording**, so they may share one origin; Dawn is general (region only). The gem-tree Mindat record (Seyt village, Kundas Nala, Khaplu) was seen only in search results (Mindat 403). No gemological study, no quality or production data. If the Owner wants a stricter rule (two independent gemological sources), switch `glance.pakistan` to "unconfirmed" and drop the two Pakistan locality rows.
- **Localities are amethyst rows from GIA's 2010 table** (which lists "Amethyst/Citrine/Ametrine" together) plus named sources. Only Artigas is "active" (IUGS: several companies currently producing); Four Peaks "sporadic" (GIA 2004: "on a limited basis"); Urals "historic" (JCK 1998: no longer produced). Everything else "unknown".
- **Color cause** (iron + natural irradiation, color center) rests on Wikipedia (citing Rossman 1994, Lehmann & Moore 1966). GIA's consumer pages do not state it. Flagged as a gap.
- **Fading in light:** GIA Care: "Prolonged exposure to intense light can fade some amethyst." Wikipedia agrees (O'Donoghue 2006). Used.
- **Synthetic amethyst:** prevalence figure ("as much as half") is from JCK **1998** and is labelled with its year. No recent market-share figure found. FTIR (3595/3543 cm⁻¹) detail appears only in search snippets of GIA PDFs that returned 404, so the guide says only "infrared spectra and chemical analysis".
- **Birthstone February, anniversaries 6th and 17th:** GIA.
- **Prices: loose stones only, dealer guides only.** No auction or trade list found. See table.
- **Not used:** IGS amethyst main article (page body did not load); Mindat (403); GIA LA-ICP-MS and IR-update PDFs (404); Greek Geological Society paper (403); GemSelect amethyst page (410); Loralai, Balochistan (Wikipedia citing "UTrade" only); heating temperatures (no reliable source opened).

## Price rows: how each range was set

All USD per carat, loose faceted stones, list/retail prices from dealer guides. Confidence low.

| Row | Range | Sources | Why |
|---|---|---|---|
| Commercial to good, any origin, 1–3 ct | $5–50 | AJLuxe 2026 ("AA" 1–3 ct $10–50/ct); ThePricer Aug 2026 (commercial to good $5–20/ct; GemSelect tiers $1–6, $6–20); FossilEra (better Brazilian $5–10/ct) | Dealer guides agree on order of magnitude; no transactions. |
| Deep purple ("Siberian" color), any origin, 1–3 ct | $20–150 | AJLuxe 2026 ("AAA Deep Siberian" $40–150/ct); ThePricer 2026 (fine $20–80/ct; AfricaGems 7.48 ct $386 ≈ $52/ct, 12.82 ct $772 ≈ $60/ct, my arithmetic) | Wide; the two guides overlap only at $40–80. |

**Left out:** JCK 1998 ($10/ct average natural, up to $40/ct for saturated 5–10 ct; synthetics $4.50/ct): too old for the table, kept as text. FossilEra geodes $10–100+/kg wholesale (single source, specimens). No source separates Zambian from Brazilian prices; GIA says origin alone adds no value.

---

# Full notes (every claim with its URL)

All pages opened 2026-12-07.

## GIA
- Gem Encyclopedia, https://www.gia.edu/amethyst — SiO2; "the most valued quartz variety"; RI 1.544–1.553, birefringence 0.009, SG 2.66, Mohs 7; finest "strong reddish purple to purple with no visible color zoning"; February; 6th and 17th anniversaries; Brazil deposits found 19th century, geodes large enough to stand in, 164 lb crystal; Bolivia ametrine; once as expensive as ruby and emerald; "Even fine amethyst has a modest price tag"; price per carat does not rise dramatically with size; name = "not drunk"; St Valentine ring; Camillo Leonardi.
- Description, https://www.gia.edu/amethyst-description — light lilac to deep royal purple; bluish or reddish ("raspberry"); "angular zones of darker to lighter color"; six-sided columnar crystal with pyramid termination (Namibian specimen).
- Quality Factors, https://www.gia.edu/amethyst-quality-factor — finest strong reddish purple or purple, no zoning; brownish/bronze and zoning lower value dramatically; zoning best seen face-down on white; heat can lighten very dark amethyst; light amethyst and quartz dyed purple; most faceted amethyst eye-clean; Zambian saturated raspberry, more included than Brazilian, accepted; fracture filling rare; shapes and fantasy cuts; all sizes, calibrated common; origin alone does not add value (per search summary of same page).
- Care, https://www.gia.edu/amethyst-care-cleaning — Mohs 7, good toughness; dust can scratch; intense light can fade some; heat and abrupt temperature change; avoid HF, ammonium fluoride, alkaline solutions; soapy water safe; ultrasonic usually safe except dyed/filled; no steam.
- History and Lore, https://www.gia.edu/amethyst-history-lore — necklace c. 2000 BCE with 8th c. BCE South Arabian inscription; Dionysus/Bacchus; clear-headed in battle and business; crown jewels, bishops, British coronation regalia; twelve apostles; February.
- Citrine Description, https://www.gia.edu/citrine-description — heat turns some amethyst yellow (used for "heating to citrine").
- Ametrine Description, https://www.gia.edu/ametrine-description — only commercial natural source eastern Bolivia near Brazil (Anahí); also produces natural amethyst and citrine; conquistador legend 1600s; back on the market 1970s.
- Localities 2000–2010, https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf (text extracted locally with pdftotext) — Quartz–Amethyst/Citrine/Ametrine rows: Brazil (Bahia: Caetité, Brejinho das Ametistas; Minas Gerais several; Pará: Marabá Alto Bonito, Pau d'Arco Villa Esperança; Rio Grande do Sul: Paraná Basin); Uruguay (Artigas); Bolivia (Santa Cruz–Sandoval: Anahí, Ayoreita, Mina Pobre); Zambia (Central–Mumbwa; Southern–Kalomo: Mapatizya); Madagascar (Antananarivo, Antsiranana, Fianarantsoa, Mahajanga, Toamasina, Toliara localities); Russia (Magadan Kedon; Northern Urals Khasavarka; Middle Urals Aduy near Yekaterinburg; Yakutia Obman); USA (Arizona Four Peaks; Georgia Jacksons Crossroads); Canada (Thunder Bay); Mexico (Guerrero Amatitlán); also Congo, Kenya, Mali, Mozambique, Namibia, Nigeria, Zimbabwe, Afghanistan, Korea. **No amethyst row for Pakistan.**
- Lowell & Koivula, G&G Winter 2004 (URL says fall), https://gia.edu/gems-gemology/fall-2004-amethyst-four-peaks-arizona-lowell — Four Peaks, Maricopa County; >100 years; brecciated quartzite cavities; range of purples, uneven zoning, variable transparency; fluid inclusions, hematite flakes, growth zoning, Brazil-law twinning separate from synthetics; recovery continues on a limited basis.
- Koivula & Fritsch, G&G Fall 1989, https://www.gia.edu/gems-gemology/fall-1989-synthetic-quartz-koivula — grew Brazil-twinned synthetic quartz on amethyst seed; casts doubt on long-term usefulness of the twinning test.

## Others
- Wikipedia Amethyst, https://en.wikipedia.org/wiki/Amethyst — color from irradiation + Fe3+ ([FeO4]0 centre); heated → yellow-orange/brown, loses dichroism; partial heating → ametrine; fades if overexposed to light; zoning strongest at terminations; synthetic hydrothermal in autoclaves; localities Pará, Rio Grande do Sul, Sandoval (Bolivia), Artigas ("major producer"), Kalomo Zambia ~1000 t/yr (Anckar 2006), Mursinka (Sverdlovsk), Four Peaks, Thunder Bay; "Deep Siberian", "Rose de France" (Wise 2005); lost value after Brazilian finds.
- IUGS Geoheritage, Los Catalanes, https://iugs-geoheritage.org/geoheritage_sites/deposits-of-amethysts-of-los-catalanes-gemological-district/ — Artigas Dept; Paraná flood basalt, Early Cretaceous; known since 1750; geodes up to 4 m tall, irregular up to 5 m wide and 20 t; several companies producing (read via web-fetch agent).
- IGS "Is Amethyst Expensive?" (updated 2025-09-09), https://gemsociety.org/article/is-amethyst-expensive — color is the main value factor; zoning lowers value; Russia historic; African often best color but small; South American lighter but large; Argentina/Uruguay dramatic zoning; ~75% commercial supply once South American.
- JCK, R. B. Drucker, Jan 1998, https://www.jckonline.com/magazine-article/buying-amethyst-today/ — synthetics first grown in Russia, then Japan and China, since ~1970; "as much as half" synthetic; salting; breadcrumb inclusions; twinning test less reliable; Russian "Siberian" no longer produced; Zambian reddish overtones, others sold as Zambian; prices (see above).
- Gem-A (Lalous, after Schmetzer 2017), https://gem-a.com/gem-hub/how-to-separate-natural-from-synthetic-ametrine-using-conventional-equipment/ — Russian synthetic ametrine since 1994; immersion criteria; EDXRF and IR; Anahí only significant natural source.
- PGJDC, https://pgjdc.org/gnjdata.php?cId=61 — amethyst at Appu Aligund, Fuljo, Braldu, Bashu, Karma; Khappalu and near Siachin (Gaanshai area). No citrine.
- Pala International, https://palagems.com/pakistanoverview — same two lists, same wording; no author or date.
- Dawn/APP, 8 Feb 2010, https://www.dawn.com/news/954815 — GB gem list ends "moonstone and amethyst".
- Prices: AJLuxe (2026) https://ajluxe.com/blogs/jewelry-guide/amethyst-buying-guide ; ThePricer (Aug 2026) https://www.thepricer.org/amethyst-stone-cost/ ; FossilEra https://www.fossilera.com/pages/what-is-amethyst-worth-amethyst-price-valuation .
- Map coordinates (Wikipedia, read 2026-12-07): Rio Grande do Sul −30, −53; Artigas Department −30.6, −56.95; Uruguay −33, −56; Bolivia −17, −65; Arizona 35, −112; Khaplu 35.167, 76.333. Brazil, Zambia, Madagascar, Russia, United States copied from earlier guide files.

## Gaps / could not verify
1. Pakistan rests on two lists with identical wording plus a general news line. Mindat record not opened. No GSP or G&G source.
2. Color-cause physics rests on Wikipedia (secondary).
3. No current synthetic-amethyst market share; FTIR band details not opened (GIA PDFs 404).
4. Prices: dealer guides only, no trade list (GemGuide behind login), no Zambia vs Brazil comparison.
5. Heating temperatures for amethyst → citrine not sourced.
6. "Siberian" / "Rose de France" rest on Wikipedia (citing Wise 2005) plus JCK 1998 for Siberian.

## Lead's check (7 December 2026)

GIA's amethyst pages (description and encyclopedia) do not state the cause of the purple, so the iron-plus-natural-radiation account is now attributed in the text to Wikipedia's summary of the research. Pakistan: the two lists (PGJDC and Pala) use identical wording, so they are not independent; Pakistan is set to "not confirmed", the Khaplu and Braldu table rows and the new Khaplu place were removed, and the text and FAQ say so. A suggested BALTORO policy line in the citrine guide was removed: business rules are the Owner's to decide.
