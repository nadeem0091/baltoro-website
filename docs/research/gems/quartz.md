# Quartz: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 7 December 2026.
The guide text in the admin is written from these notes, in our own words. The structured data the import script reads is `quartz.json` next to this file (`GUIDE=quartz npm run guides:import`).

Dry run (7 Dec 2026): `DRY RUN: nothing was saved.` 21 types, 11 localities (7 on the map now, 4 more once the new places exist), 2 price rows, 6 treatments, 5 look-alikes, 8 questions, 58 sources. Origins before 53, would be 57. Places to add: Waziristan (locality, under Khyber Pakhtunkhwa), Arkansas (region of United States), Switzerland, India. The script reported "refreshed", so a guide record for the quartz gem already exists in the development database. All 21 `gemType` slugs exist in `src/seed/taxonomy-data.json`.

## Choices made for the guide

- **Scope.** The gem tree node `quartz` is a family node. The guide covers every type under it, plus chalcedony and its five children. **Amethyst and citrine** have their own guides, so their sections are short (122 and 106 words) and point there. Minor and specimen types are 75–125 words.
- **Macro vs. crypto.** The guide uses IGS's split (crystalline quartz vs. chalcedony) and Wikipedia's definition of chalcedony (quartz with minor moganite, fibrous, contains a little water). Gemdat agrees (chalcedony is "a mixture of cryptocrystalline quartz and moganite").
- **Color causes.** Smoky: aluminum + radiation color center (Quartz Page, WebExhibits, Gemdat, Wikipedia). Amethyst: Fe + irradiation (Wikipedia, Gemdat); heat removes color at 300–500 °C (WebExhibits). Citrine: GIA says iron; Wikipedia says no scientific consensus on natural citrine. Both are stated. Rose quartz: Goreva, Ma & Rossman 2001 (nanofibers related to dumortierite, Fe–Ti charge transfer), confirmed by the Quartz Page and Wikipedia. Gemdat still attributes the star to rutile needles; the guide notes the difference.
- **Ametrine.** "Only commercial source" from GIA (encyclopedia page and a G&G Gem News page). Natural origin of the bicolor from Vasconcelos, Wenk & Rossman 1994. The 1994 production figures (100+ tons since 1989) and the Gem News production mix were **left out**: the Gem News page at the "spring-2009" URL printed a Summer 2016 Weldon citation, so its date is unclear.
- **Pakistan: "yes", but only for collector crystals.** Rules: 2 sources or leave out.
  - Quartz in Pakistan, general: Gübelin 1982 (G&G: "quartz (including amethyst) ... have also been found") + Pala International overview. Confirmed.
  - **Faden quartz, Waziristan:** Thompson 2006 (New Mexico Mineral Symposium) + the Quartz Page (Akhavan: "Lots of faden quartzes come from the Waziristan province in Pakistan") + Pala International. Confirmed (3 sources).
  - **Quartz crystals incl. smoky quartz, Shigar Valley near Skardu:** Quartz Page (a corroded clear smoky quartz from Shigar Valley, Skardu) + Pala (quartz at several Shigar-area localities). Confirmed.
  - **Left out (one opened source only):** chlorite-included, phantom, diamond and window quartz from Waziristan; faden quartz from Chaman (Balochistan); smoky quartz from Mansehra; rutilated quartz from Chilas, Gilgit, Hunza, Shigar and Khaplu ("fine quality golden rutile quartz"); quartz with astrophyllite/riebeckite from Peshawar and Khyber. All are Pala only. Mindat links in `pakistan-review.md` (chlorite quartz Wana, faden quartz loc-7538, rutilated and smoky Skardu records, rose quartz Dassu) could not be opened (403). The faden row mentions phantom and chlorite quartz as "one source".
  - **No gem rough:** GIA's 2010 locality table has no quartz entry for Pakistan, and Gemdat's quartz page lists 27 countries without Pakistan. The guide says no gem-quality cutting rough from Pakistan is documented.
  - Wikipedia "Gemstones of Pakistan" was read but not used: its quartz claims all cite Pala, so it is not independent.
  - No elevations, production figures or "finest" claims are made for Pakistan.
- **Gwindel.** Quartz Page (best from the Aar massif and Mont Blanc) + HyperPhysics (almost always smoky; Uri, Switzerland). No Pakistan source found, and the guide says so.
- **Tourmalinated quartz** is thin: only the Quartz Page (schorl needles with smoky quartz) and Gemdat (tourmaline inclusions can color quartz blue) were opened. The section says details are not well documented.
- **Actinolite quartz:** Quartz Page (actinolite fibers in Nepalese rock crystal; actinolite colors Dalnegorsk prase) + Gemdat (hornblende needles in bloodstone). A 2024 RSC Advances paper on "green rutilated quartz" (ferro-actinolite) was seen as a snippet only (site blocked) and is not cited.
- **Map places.** New: Waziristan (locality under Khyber Pakhtunkhwa; coordinates of Wana, 32.3/69.6, from Wikipedia, because Wikipedia's Waziristan pages have no coordinates), Arkansas, Switzerland, India (Wikipedia coordinates, rounded). Uruguay, Bolivia and Rio Grande do Sul already exist in the development database.

## Price rows: how each range was set

All USD per carat, researched 7 December 2026. Loose stones only; no jewelry or mixed lots. No auction results for loose quartz were found.

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Smoky quartz, faceted, any origin, commercial, any size, retail | $2–7 | Mineral Miners (12 loose stones, 99.57–377.51 ct, asking $1.75–3.95/ct, updated 18 Nov 2026); GemSelect (24 loose Brazilian stones, 0.87–17.43 ct, PKR 453–1,922/ct = about $1.64–6.96/ct at 276.25 PKR/USD, X-Rates 7 Dec 2026) | Low | Asking prices from two dealers, not sales. GemSelect showed prices in PKR (location-based); the conversion is mine. |
| Ametrine, any origin (mostly Bolivia), good, any size, retail | $5–30 | NaturalGemstones.com pricing chart (commercial <5 ct $5–15; good 5–10 ct $15–30; fine 10–20 ct $30–60; extra fine 20+ ct $60–100+; no date, not stated retail or wholesale); Rockchasing amethyst value page (ametrine $5–10/ct, updated 18 Jan 2026) | Low | Two dealer guides, not sales. They agree on the low end only. Fine large stones ($30–100+) rest on one guide and are in the note only. |

**Left out of the table (single source or too thin):**
- Rose quartz: GemSelect listings (search snippets only, about $1.30–6.60/ct); a jewelry blog (marothjewels, $1–35/ct by color) returned 404. One source.
- Prasiolite: Rockchasing only ($5–50/ct).
- Rock crystal, rutilated and other included quartz, chalcedony types, faden and gwindel specimens: no usable per-carat or loose-stone data. Specimens are priced per piece.
- IGS price tables for quartz and chalcedony are behind a membership login.

---

# Full notes (every claim with its URL)

Compiled 2026-12-07. Every bullet names the page I opened (accessed 2026-12-07) unless marked "(snippet only)". "[single source]" marks a fact confirmed by only one source. Wikipedia, Gemdat and the Quartz Page were read with `curl` and converted to text locally when WebFetch was unavailable for part of the session; the GIA 2010 and 1982 PDFs were downloaded and read with `pdftotext`.

Pages that blocked me or failed: Mindat (403), IGS pages via curl (bot page; read via WebFetch instead), RSC Advances and Smithsonian (Cloudflare check), Springer (login redirect), GIA "gem cutters reveal beauty of chalcedony" and GIA "Romancing the source: Pakistan" (timed out), GIA /quartz, /chalcedony and /quartz-description (404), Encyclopedia of Arkansas quartz mining (404), Arkansas Geological Survey quartz pages (no response), Gemselect and Rockchasing ametrine pages (410/404), NaturalGemstones smoky quartz chart (404).

## 1. Properties and structure

- SiO2; trigonal; H 7; RI 1.544–1.553; birefringence 0.009; SG 2.65; dispersion 0.013; vitreous; no cleavage; conchoidal — Gemdat Quartz, https://www.gemdat.org/gem-3337.html; IGS Quartz, https://www.gemsociety.org/article/quartz-jewelry-and-gemstone-information/ (updated July 10, 2025)
- Gemdat: quartz is the most common mineral at the earth's surface — Gemdat gem-3337 [single source; uncontroversial]
- IGS: crystalline quartz in visible crystals; cryptocrystalline quartz is chiefly chalcedony (agate, jasper, carnelian) — IGS Quartz
- Chalcedony: mixture of microcrystalline/cryptocrystalline quartz and moganite; H 7 (Gemdat 6.5–7); SG 2.55–2.91 (Gemdat 2.55–2.70); RI 1.540–1.553 (Gemdat 1.530–1.543); birefringence 0.004–0.009; waxy to dull — IGS Chalcedony, https://www.gemsociety.org/article/Chalcedony/ (updated July 10, 2025); Gemdat Chalcedony, https://www.gemdat.org/gem-960.html; Wikipedia Chalcedony, https://en.wikipedia.org/wiki/Chalcedony (fibrous, contains small amounts of water, color "often enhanced by dyeing or heating")
- IGS: wearability "Very Good", no special care, not heat sensitive — IGS Quartz [single source]
- Pleochroism: dark smoky quartz definite brown/reddish brown (Gemdat Smoky, https://www.gemdat.org/gem-3689.html); rose quartz weak (Gemdat Rose, https://www.gemdat.org/gem-3456.html)

## 2. Color causes

- Smoky: Al replaces ~1 in 10,000 Si; irradiation creates an (AlO4) color center — WebExhibits Causes of Color, https://www.webexhibits.org/causesofcolor/12.html; Quartz Page Smoky Quartz, http://www.quartzpage.de/smoky.html; Gemdat Smoky ("caused by (natural and artificial) gamma rays"; "color center related to the Al3+ impurity"); Wikipedia Smoky quartz, https://en.wikipedia.org/wiki/Smoky_quartz
- Amethyst and smoky color stable to light, lost at 300–500 °C; can be restored by re-irradiation if not overheated — WebExhibits
- Amethyst: Fe3+ plus irradiation — Wikipedia Amethyst, https://en.wikipedia.org/wiki/Amethyst; Gemdat Quartz (charge transfer due to irradiation)
- Citrine: "A trace of iron" (GIA Citrine, https://www.gia.edu/citrine); Wikipedia Quartz table: natural citrine has no scientific consensus (Al color centers or Fe); IGS: ferric iron
- Ametrine: iron in different oxidation states (Wikipedia Ametrine, https://en.wikipedia.org/wiki/Ametrine); cause of zoning unexplained (Vasconcelos et al. 1994)
- Prasiolite: Fe2+ — Wikipedia Prasiolite, https://en.wikipedia.org/wiki/Prasiolite; Gemdat Prasiolite, https://www.gemdat.org/gem-40112.html
- Rose quartz: nanofibers (0.1–0.5 µm) from 29 localities; Fe–Ti intervalence charge transfer, band at 500 nm; best XRD match dumortierite but FTIR/Raman not exact, so "closely related"; fibers absent in euhedral pink quartz — Goreva, Ma & Rossman 2001, Am. Mineral. 86:466–472, https://authors.library.caltech.edu/37902. Confirmed by Quartz Page Rose Quartz, http://www.quartzpage.de/rose.html, and Wikipedia Rose quartz, https://en.wikipedia.org/wiki/Rose_quartz (pink euhedral quartz: Al–P color centers, photosensitive)
- Rose quartz color cause not given on the GIA page — GIA Rose Quartz, https://www.gia.edu/rose-quartz
- Gemdat Rose: star from rutile needles (disagrees with the above; noted in the guide)
- Carnelian: hydrous Fe oxides (Gemdat Carnelian, https://www.gemdat.org/gem-9333.html); iron oxide (Wikipedia Carnelian, https://en.wikipedia.org/wiki/Carnelian)
- Chrysoprase: Ni-bearing silicates (Gemdat Chrysoprase, https://www.gemdat.org/gem-952.html; Wikipedia Chrysoprase, https://en.wikipedia.org/wiki/Chrysoprase; IGS Chalcedony)
- Bloodstone: chlorite or hornblende needles (green), iron oxide (red) — Gemdat Bloodstone, https://www.gemdat.org/gem-7616.html; Wikipedia Heliotrope (bloodstone), https://en.wikipedia.org/wiki/Heliotrope_(bloodstone) (hematite inclusions)
- Prase: chlorite inclusions (Gemdat Prase, https://www.gemdat.org/gem-6703.html); actinolite fibers (Quartz Page Prase, http://www.quartzpage.de/prase.html)

## 3. Types (other facts)

- Rose quartz: usually massive; crystals prized; nearly white to medium-dark pink; best color in larger stones; small stones with good color rare; cloudy from inclusions; asterism; 5th anniversary — GIA Rose Quartz
- Star rose quartz from Vorondolo Mountains near Antsirabé, Madagascar — Quartz Page Rose [single source; used only as a general Madagascar note]
- Amethyst: as expensive as ruby and emerald until Brazil's deposits; geodes; February; 6th and 17th anniversaries — GIA Amethyst, https://www.gia.edu/amethyst. Main producers Brazil, Bolivia, Uruguay (Artigas), Zambia — Wikipedia Amethyst; IGS lists Brazil, Zambia, Namibia, Uruguay
- Citrine: "Most citrine on the market is the result of heat treatment of amethyst"; natural citrine rare; November; 13th anniversary — GIA Citrine. Some is heated smoky quartz — Wikipedia Smoky quartz; Wikipedia Quartz
- Ametrine: only commercial source Anahí mine, Bolivia — GIA Ametrine, https://www.gia.edu/ametrine; GIA G&G Gem News page, https://www.gia.edu/gems-gemology/spring-2009-anahi-ametrine-mine (southeastern Bolivia near the Brazil border); natural, unexplained sector zoning — Vasconcelos, Wenk & Rossman, G&G Spring 1994, https://www.gia.edu/gems-gemology/spring-1994-amethyst-citrine-bolivia-vasconcelos; GIA 2010 table (Santa Cruz–Sandoval: Anahí, Ayoreita, Mina Pobre); Gemdat Ametrine, https://www.gemdat.org/gem-7606.html
- Synthetic ametrine grown in Russia since 1994; identified by twinning, color zoning, EDXRF, IR peak 3543 cm⁻¹ — Balitsky et al., G&G Summer 1999, https://www.gia.edu/gems-gemology/summer-1999-russian-synthetic-ametrine-balitsky. Gemdat: synthetic color boundary may be bent or parallel to optic axis
- Ametrine legend (conquistador, Ayoreo dowry) — Wikipedia Ametrine [single source; labeled as legend]
- Prasiolite: mid-1950s Montezuma mine; heated amethyst 400–500 °C or irradiated yellowish quartz; natural rare (Lower Silesia, Thunder Bay, etc.); "green amethyst" not accepted by the FTC — Wikipedia Prasiolite; Quartz Page Prasiolite, http://www.quartzpage.de/prasiolite.html; Gemdat Prasiolite (color commonly fades in sunlight [single source])
- Rock crystal: name from Greek for ice; many-ton crystals; cuttable material rare; imitates diamond; synthetic rock crystal industrial only — Gemdat Rock Crystal, https://www.gemdat.org/gem-6128.html; Pliny's ice belief — Wikipedia Quartz, https://en.wikipedia.org/wiki/Quartz
- Arkansas: Mount Ida, Montgomery County; the only place with large-scale mines just for rock crystal — Quartz Page Ouachita, http://www.quartzpage.de/ark.html; "some of the world's finest quartz", Mount Ida — Wikipedia Ouachita Mountains, https://en.wikipedia.org/wiki/Ouachita_Mountains; IGS lists Arkansas for rock crystal. Arkansas state mineral is quartz (1967) — Wikipedia list of U.S. state minerals (read, not cited in JSON)
- Smoky: morion, cairngorm (Scotland) — Wikipedia Smoky quartz; Gemdat Smoky. Localities Minas Gerais, Scotland, Madagascar, Switzerland, California — IGS Quartz
- Rutilated: needles golden, silver, copper red or black; "Venus hair stone"; valued for inclusions — Wikipedia Rutilated quartz, https://en.wikipedia.org/wiki/Rutilated_quartz; Gemdat Rutilated Quartz, https://www.gemdat.org/gem-3485.html; rutile forms early, runs through crystals — Quartz Page Inclusions, http://www.quartzpage.de/inc_text.html
- Phantom: Quartz Page Growth Forms, http://www.quartzpage.de/gro_text.html; Wikipedia Phantom quartz, https://en.wikipedia.org/wiki/Phantom_quartz
- Scepter: definition, reverse scepters, hand-shaped Brazilian specimen — Quartz Page Growth Forms; "Sceptered quartz" habit — Wikipedia Quartz
- Faden: formation by repeated fracturing and healing; white because of water and gas inclusions; localities Waziristan, Saline County (Arkansas), Graubünden, Quebec — Thompson, "Unusual quartz crystal growth habits", 27th New Mexico Mineral Symposium (2006), p. 20, https://geoinfo.nmt.edu/museum/nmms/abstracts/view.cfm?aid=307; Quartz Page Growth Forms
- Gwindel: Quartz Page Gwindel, http://www.quartzpage.de/gwindel.html (from German "gewunden"; best from Aar massif and Mont Blanc massif; also Hohe Tauern, Polar Urals, Nepal, Gamsberg Namibia, Brazil; formation not fully understood); HyperPhysics, https://hyperphysics.gsu.edu/hbase/minerals/Gwendel.html (almost always smoky; Tiefengletscher, Furka, Uri)
- Chlorite in quartz: Quartz Page Inclusions (low–moderate temperature, Alpine fissures, icing, phantoms)
- Actinolite in quartz: Quartz Page Inclusions (Tipling Mine, Nepal) and Quartz Page Prase (Dalnegorsk)
- Tourmaline in quartz: Quartz Page Inclusions (smoky quartz with schorl, Erongo, Namibia); Gemdat Quartz (blue color from dumortierite or tourmaline inclusions). Trade definitions seen only as snippets (gemrockauctions, tous.com) — not used
- Chalcedony types: IGS Chalcedony (blue chalcedony localities, Holly Blue most valuable, carnelian/sard, plasma, bloodstone, onyx, chrysoprase; dyeing "should be disclosed"; almost any chalcedony red by heating; black onyx "almost always dyed"; value from saturation and translucence, for agate and carnelian from cutting; Chelsea filter note)
- Agate: Gemdat Agate, https://www.gemdat.org/gem-51.html (banded chalcedony; Achates river, Sicily); Wikipedia Agate, https://en.wikipedia.org/wiki/Agate (Rio Grande do Sul agate usually sold dyed; Idar-Oberstein classic staining from early 19th century; organic dyes can fade; dyed Brazilian agate very common)
- Onyx: Wikipedia Onyx, https://en.wikipedia.org/wiki/Onyx (parallel bands; sardonyx; most black onyx artificially colored; Pliny; sugar + acid; calcite "onyx"); Gemdat Onyx, https://www.gemdat.org/gem-2999.html (name from fingernail; also used for unicolored chalcedony)
- Carnelian: Wikipedia Carnelian (Neolithic beads, Indus etched beads, Roman seals and wax); Gemdat Carnelian (heating turns dull stones carnelian)
- Chrysoprase: sources (Western Australia, Queensland, Tanzania, Poland and others) — Wikipedia Chrysoprase; IGS lists Western Australia, Brazil, California, Russia; fades in sunlight and heat, may recover in damp storage — Gemdat Chrysoprase [single source]
- Bloodstone: Deccan Traps, look-alikes (African bloodstone, Dragon's Blood), legends — Wikipedia Heliotrope; IGS lists Australia, Brazil, India, US

## 4. Treatments and synthetics

- IGS Quartz treatment table: dyeing common; foil/coating occasional; heat occasional, undetectable, stable; irradiation common (smoky), occasional (rose); quench crackling occasional, undetectable, weakens stone
- Synthetic quartz: one of the first gems grown on a large scale (WWII radio crystals); breadcrumbs, seed, 2-phase spicules; cobalt blue, greenish yellow, grayish green not natural; polariscope twinning test "no longer relevant" — IGS Quartz. Industrial-scale hydrothermal synthesis by the 1950s; nearly all electronics quartz synthetic; coatings with metal vapors; carnelian heated since prehistoric times — Wikipedia Quartz. Synthetic amethyst hydrothermal; Brazil-law twinning test — Wikipedia Amethyst. Gemdat Quartz lists "Quartz, Synthetic" with seed-plate residues and breadcrumb planes
- (Snippets only, not used) GIA LA-ICP-MS study (Ti, Cr, Ga separate synthetic amethyst/citrine); G&G 2014 abstract on ametrine color boundary orientation; JCK note that the twinning test lost reliability

## 5. Localities

- GIA 2010 locality table (pdftotext of https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf): quartz rows for Bolivia (Anahí), Brazil (Bahia amethyst; Minas Gerais–Sapucaia rose), Uruguay (Artigas), Madagascar (amethyst/citrine many districts; rose quartz Antsirabe, Betafo, etc.), Zambia, Mexico, Canada (Thunder Bay), USA (Four Peaks), Russia, Afghanistan, Sri Lanka (rose) and others. **No quartz row for Pakistan.**
- Gemdat Quartz localities: 27 countries, Pakistan not among them.
- Pakistan: Gübelin, "Gemstones of Pakistan", G&G Fall 1982, https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf (quartz incl. amethyst "also been found"); Pala International, https://palagems.com/pakistanoverview (no author or date; table of quartz localities; see Choices); Quartz Page Growth Forms (Waziristan faden; Shigar Valley smoky quartz).

## 6. Prices (raw data)

- Mineral Miners, https://mineralminers.com/html/smqgems.stm (updated Nov 18, 2026): 12 loose faceted smoky quartz, 99.57–377.51 ct, $1.75–3.95/ct, labeled "miner's price"/"special offer".
- GemSelect, https://www.gemselect.com/smoky-quartz/smoky-quartz.php: 24 loose stones, 0.87–17.43 ct, PKR 452.82–1,922.14/ct (my arithmetic). Converted at 276.25 PKR/USD (X-Rates, https://www.x-rates.com/calculator/?from=USD&to=PKR&amount=1, 7 Dec 2026, 13:14 UTC).
- NaturalGemstones.com, https://naturalgemstones.com/education/pricing-chart-of-ametrine/ (no date or author): ametrine tiers as in the table above.
- Rockchasing, https://rockchasing.com/how-much-is-amethyst-worth/ (updated Jan 18, 2026): ametrine $5–10/ct; prasiolite $5–50/ct.

## Sources list

See `sources` in `quartz.json` (58 entries, each with URL and access date 2026-12-07).

## Gaps / could not verify

- Mindat could not be opened, so the Pakistan records in `pakistan-review.md` for chlorite, rutilated, smoky and rose quartz remain unconfirmed. A person with a browser could open them; a second independent source would allow rutilated quartz (Gilgit-Baltistan) and chlorite quartz (Waziristan) to be added.
- No GIA encyclopedia page exists for smoky quartz, rock crystal, chalcedony or its types (404).
- Tourmalinated quartz: no gemological source beyond the two above.
- No loose-stone auction results or wholesale price lists for any quartz type.
- Toughness is not given in any opened source.

## Lead's check (7 December 2026)

Re-opened Pala International's Pakistan overview: faden, diamond, phantom, chlorite-included and window quartz from North and South Waziristan; plain "quartz" at several Shigar-area localities; smoky quartz named only for Mansehra — confirmed. "Smoky" for the Shigar crystals rests on The Quartz Page alone, so the guide now says so.
