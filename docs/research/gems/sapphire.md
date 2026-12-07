# Sapphire: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 6 November 2026 (finished after a usage-limit pause). The structured data is `sapphire.json` next to this file (`GUIDE=sapphire npm run guides:import`). Dry run: "DRY RUN: nothing was saved." with no problems; 12 types, 14 localities, 1 price row, 5 treatments, 3 look-alikes, 9 questions, 37 sources; would add Australia (country) and Montana (region) as hidden places.

## Choices made for the guide

- **Pakistan.** Two areas, each with at least two sources:
  - **Hunza Valley / Nagar (Gilgit-Baltistan):** Gübelin 1982 (G&G) describes corundum in marble near Karimabad and Altiabad, pale to deep blue and pink to ruby red, with ruby more common than blue or violet; GIA 2010 table lists sapphire at Hunza Valley: Ganesh; Gemdat lists Upper Hunza and Nagar (Ahmadabad, Aliabad, Jatorkhan). The guide says sapphire is "recorded", not that it is a major source. Astore Valley (Batwash Gah) rests on GIA 2010 only: kept as a table row saying "detail not well documented", no map link.
  - **Batakundi (Kaghan Valley):** naming differs and the guide shows all of it neutrally. GIA 2010 table: "North-West Frontier--Batakundi" (and for ruby "Kaghan Valley, Batakundi"). GIA 2009 (Pardieu et al.): "Batakundi and Basil located in Pakistan controlled Kashmir", in "a border area between Pakistan's controlled Kashmir (Azad Kashmir) and Pakistan's Northern Areas province". GUILD 2023: "between Pakistan-administered Kashmir and northern Pakistan", "Batakundi-Basi area". Mindat (Mansehra, Khyber Pakhtunkhwa) blocked me (403), so it is not cited. Editorial glosses I added: "North-West Frontier Province, now Khyber Pakhtunkhwa" and "Northern Areas, now Gilgit-Baltistan" (renamings, not from the opened sources). The locality row links to `pakistan` (country level), with region "Kaghan Valley (see note on naming)".
  - No Gilgit-Baltistan sapphire beyond Hunza/Nagar/Astore was found. No production figures or elevations for any Pakistani locality.
- **Kashmir (India) row** has no map link (table only), to stay neutral on a disputed region. GIA's reading list gives an elevation (about 4,600 m) for the Padar mines: left out (one source, and the brief avoids elevations).
- **Padparadscha** uses the official LMHC Information Sheet #4, **version 11 (May 2025)**, downloaded from lmhc-gemmology.org. Note the change from version 9 (Nov 2018, seen on a third-party copy): v11 adds the D50–D65 daylight range, CRI ≥ 95 preference, a mandatory color-stability test (Sheet #16), turbidity-induced modifiers, and wording for stones that shift to pink. "Labs differ" is supported by GIA's FAQ ("long been debated") and Gübelin's page (differences can be reduced, not eliminated).
- **"Royal blue" / "cornflower"** presented as laboratory opinions. Royal blue: Gübelin + SSEF harmonized criteria (2015 agreement; National Jeweler March 2016; Gübelin colour-terms page), untreated only. Cornflower: no laboratory definition found; Gemdat uses "cornflower-blue" descriptively for Kashmir. GRS's coinage of both terms appears only in forum/dealer snippets (not opened): left out. GIA's quality page uses neither term. LMHC has no sheet on either.
- **Basalt vs. metamorphic.** Only stated generally (GIA Bemainty 2017 discusses "basalt-related" vs "metamorphic type" blue sapphire). I removed country-by-country basalt claims (Australia, Thailand, Cambodia, Nigeria) because no opened source tied them.
- **Yellow by iron** rests on Gemdat ("small iron content"); IGS names iron among coloring elements generally. Labeled as Gemdat in the text.
- **Parti-colored** rests on GIA Description only: the type section is short and says data is thin.
- **Prices: loose stones only** (coordinator rule). Ring, jewel and record sales are in `priceFactors` as labeled context. Only one row met "loose + two independent auction houses".
- **Not used:** Heritage Auctions results (403); GRS colour-term claims (snippets); Lalous 2014 G&G abstract on Be-diffused pink sapphire (snippet only); Henn 2001 JoG on Ilakaka (snippet only); Mindat (403); GIA Ilakaka news page (timed out twice); any "Kashmir-like" Bemainty claim beyond SSEF's warning.

## Price rows: how each range was set

All USD per carat; auction results include buyer's premium unless stated; per-carat is my arithmetic (price ÷ carats).

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Blue sapphire, loose, good, any size (stones about 2.4–6 ct), either treatment, retail (auction) | $140–1,350 | Bonhams LA lot 225 (2016): 6.04 ct Sri Lanka, GIA "heat treated", US$8,125 → ~$1,345/ct; Bonhams LA lot 4265 (2018): 2.37 ct Sri Lanka "rich blue", AGL no heat, US$1,250 → ~$527/ct; Phillips NY060123 lot 16: 4.61 ct unmounted, AGL report, treatment and date not shown, "Sold For $635" (premium status not stated) → ~$138/ct | Low | Two independent houses but only three stones; quality of the Phillips stone unknown. |

**Kept out of the table (in `priceFactors` only):**
- One loose result each: Bonhams LA 2018 lot 4261, 5.45 ct East Africa pink, AGL unheated, slightly brownish pink, US$7,500 (~$1,376/ct); lot 4269, 8.68 ct Sri Lanka yellow, AGL no heat, US$3,125 (~$360/ct); Bonhams LA Oct 2020 lot 1320, 31.63 ct Burma blue star, AIGS no heating, US$8,200 (~$259/ct).
- Bonhams LA 2018 lot 4273, 20.12 ct Sri Lanka padparadscha, GIA no heating: estimate US$75,000–85,000 (~$3,730–4,225/ct); result not shown.
- Record and mounted sales (Lotus, INSTORE, Bonhams press, Rapaport, National Jeweler, NSC, GemsWorld): see section 9 below.
- IGS (single guide): unheated pure blue $2,000–10,000/ct by size; Kashmir sometimes over $200,000/ct.

---

# Full notes (every claim with its URL)

Compiled 2026-11-06. Claims are paraphrased. "(snippet only, not opened)" = seen only in a search result and not used in the JSON. "[single source]" = only one source found.

Pages that blocked or failed: Mindat (403); Heritage Auctions (403); GIA Ilakaka news page and GIA Batakundi HTML page (timeouts; the Batakundi PDF opened at gia.edu/doc/); archive.gia.edu (403); IGS sapphire-enhancements page (no article text served); Rapaport ?p=17193 (404); Phillips/Sotheby's 2026 pages (usage limit hit, Sotheby's not retried).

## 1. Properties

- Mineral corundum, Al2O3; RI 1.762–1.770; birefringence 0.008–0.010; SG 4.00; Mohs 9 — Source: Sapphire, GIA Gem Encyclopedia, https://www.gia.edu/sapphire (accessed 2026-11-06)
- Gemdat: trigonal; doubly pointed, barrel-shaped, hexagonal pyramids, tabular habit; SG 3.95–4.03; RI 1.762–1.788; birefringence 0.008–0.009; uniaxial negative; dispersion 0.018; no cleavage; parting; fracture uneven to conchoidal; brittle; luster subadamantine to vitreous — Source: Sapphire, Gemdat.org, https://www.gemdat.org/gem-3529.html (accessed 2026-11-06)
- IGS: SG 3.99–4.10, "usually near 4.0"; RI 1.757–1.779; birefringence 0.008–0.009; dispersion 0.018; no cleavage, "Frequent parting"; luster vitreous to adamantine; pleochroism "very pronounced" (blue: violet-blue / blue-green) — Source: Sapphire Value, Price, and Jewelry Information, IGS, https://www.gemsociety.org/article/sapphire-jewelry-and-gemstone-information/ (accessed 2026-11-06; updated July 10, 2025)
- Toughness "excellent", no cleavage, suited to rings — Source: Ruby and Sapphire Care and Cleaning, GIA, https://www.gia.edu/sapphire-care-cleaning (accessed 2026-11-06)
- Pleochroism by color (Gemdat): pink strong; orange/brown distinct; yellow weak; violet distinct; blue strong (dark violetish blue to greenish blue); green distinct (yellow-green to blue-green) — Source: Gemdat gem-3529
- Fluorescence (Gemdat): yellow/orange inert to strong orange; pink inert to orangy red; heated blue may show chalky blue-green SW in colorless parts — Source: Gemdat gem-3529. IGS: luminescence varies by color and origin — IGS info
- Hunza corundum optics: nε 1.762, nω 1.770, birefringence 0.008 — Source: Gübelin 1982 (below)
- Phenomena: asterism (six rays; GIA: 12 rays rare), color change, chatoyancy — Sources: IGS info; GIA quality factors; Gemdat
- Silk = fine rutile needles — Sources: GIA /sapphire; GIA quality; Gemdat (needles intersecting at 60°/120°)
- Synthetic: curved striae "found only in synthetic sapphires and rubies" — IGS info

## 2. Basics and color

- Pure corundum is colorless; colorless corundum rare; needs silicon-poor environment, so natural corundum relatively uncommon — Source: Sapphire Description, GIA, https://www.gia.edu/sapphire-description (accessed 2026-11-06)
- Blue from iron and titanium, a few hundredths of a percent; more iron = darker; chromium gives pink (and ruby red) — Sources: GIA description; Gemdat (blue Fe+Ti; pink Cr)
- Gemdat color causes: violet vanadium; yellow and green small iron content; orange iron and vanadium; color change chromium and vanadium — Source: Gemdat gem-3529 [yellow-by-iron: Gemdat specifically; IGS names Fe, Ti, Cr generally; IGS: vanadium may cause color change]
- "Sapphire" alone = blue; other colors named "pink sapphire" etc. — Sources: GIA lore; LMHC Information Sheet #2 footnote 2 and #7 footnote 3
- Fancy colors: violet, green, yellow, orange, pink, purple; parti-colored stones; East Africa and Madagascar discoveries in the 1990s increased supply of yellows, oranges, pinks, purples — Source: GIA description [parti-colored: single source]
- Gray, black, brown sapphire exist — GIA /sapphire. Gemdat lists black among colors
- Color change: most often blue in daylight/fluorescent to purple in incandescent — Sources: GIA /sapphire; GIA description. LMHC IS #9 (v4, Feb 2023): daylight 5500–6500 K vs incandescent 2700–3600 K; report wording "[colour] in daylight, [colour] in incandescent light" — https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_9_V4_2023.pdf (accessed 2026-11-06)
- Star: six-ray star from oriented needle inclusions, any color — GIA description; GIA quality (dome about two-thirds of width; black stars cut flat because of parallel breaks)
- Blue sapphire generally better clarity than ruby; large blue more available than large ruby; often brilliant crown + step-cut pavilion — GIA /sapphire
- Most valued blue: "velvety blue to violetish blue, in medium to medium-dark tones", strong to vivid saturation; grayish, too light, too dark less valuable; for color-change, strength of change most important; most commercial blue under 5 ct; size matters more for fine quality — Source: Sapphire Quality Factors, GIA, https://www.gia.edu/sapphire-quality-factor (accessed 2026-11-06)
- Birthstone September; 5th and 45th anniversaries — GIA /sapphire

### Royal blue / cornflower
- Gübelin: "royal blue" originally for fine Burmese blue; "an intense, saturated and homogeneous blue", pure or very slight purplish tint; Madagascar and Sri Lanka stones can qualify; any treatment including heating disqualifies; no size criterion; Gübelin and SSEF agreed in 2015 to harmonize; "There are no universally accepted definitions" and harmonization "can reduce, but cannot entirely eliminate, differences between laboratories"; page does not define cornflower — Source: Gemstone Colour Terms, Gübelin Gem Lab, https://gubelingemlab.com/en/gemstonecolourterms (accessed 2026-11-06)
- National Jeweler (B. Branstrator, March 23, 2016): SSEF and Gübelin harmonized "pigeon blood red" and "royal blue"; master stones define ranges; "any type of treatment disqualifies the stones"; size not a factor — https://www.nationaljeweler.com/articles/8784-ssef-gubelin-agree-on-gem-color-standards (accessed 2026-11-06)
- Gemdat Padar page: Kashmir color "mainly pale to dense cornflower-blue" — https://www.gemdat.org/loc-240921.html (accessed 2026-11-06)
- GRS said to have coined "cornflower" (1996) and "royal blue" (snippet only, not opened; PriceScope forum and skyjems.ca). Not used.
- GIA quality-factor page uses neither term (checked).

### Padparadscha
- LMHC IS #4 version 11, May 2025 (official): "a variety of corundum from any geographical origin whose overall colour appearance is a subtle mixture of pinkish orange to orangey pink with pastel tones and low to medium saturation" in standard daylight (D50–D65), CRI ≥ 95 preferred; colour stability test mandatory (IS #16); excluded: any modifier other than pink or orange (even from turbidity), major uneven color table up ±30°, yellow/orange epigenetic material in fissures, treatments of IS #2 (diffusion) and #3 (glass filling), irradiation, failing stability test, dyed/coated/painted/varnished/sputtered; applies to heated and unheated; stone shifting to pink reported as pink or fancy sapphire. Members: CGL, CISGEM, DSEF, GIA, GIT, Gübelin, SSEF — https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_4_V11_2025.pdf (accessed 2026-11-06). Sheet list: https://www.lmhc-gemmology.org/gemstones/
- Earlier v9 (Nov 2018), third-party copy: same core definition without the light standard or mandatory test — https://s3.ap-southeast-2.amazonaws.com/assets1.brilliyond.com.au/publications/LMHC-Information-Sheet_4_V9_2018.pdf (accessed 2026-11-06) (not cited in JSON; superseded)
- GIA: definition "long been debated"; GIA notes on its report when it considers the name applies — https://www.gia.edu/gia-faq-sapphire-real-padparadscha (accessed 2026-11-06)
- GIA lore: from the Sinhalese for "lotus flower"; Sri Lankan stones initially the only ones so called — https://www.gia.edu/sapphire-history-lore (accessed 2026-11-06). GIA description: pinkish orange, "named after the lotus flower"
- GIA quality: "extremely rare and collectible", light to medium pinkish orange to orange-pink
- Gübelin: follows LMHC; sources Sri Lanka, Madagascar, Tanzania, Vietnam; Sinhalese "padmaraga" — Gübelin colour terms
- Bemainty (Madagascar) pinkish orange stones up to about 10 ct seen in Ambatondrazaka and Antananarivo; reports of some over 50 ct — GIA Bemainty 2017 (below)

## 3. Localities

General: GIA 2010 depository PDF lists Corundum–Sapphire rows for many countries — https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf (accessed 2026-11-06). GIA description: Madagascar, Tanzania, Sri Lanka, Myanmar, Australia; Sri Lanka and Madagascar "traditional".

### PAKISTAN
- Gübelin, "Gemstones of Pakistan: emerald, ruby, and spinel", G&G Fall 1982: in the Hunza Valley "specimen- and gem-quality crystals of corundum and spinel occur in beds of marble enclosed in gneisses and mica schists"; outcrops near Karimabad, Altiabad, Shispar glacier; corundum "ranging from pale to deep blue, and from pink to a fine ruby red"; "Ruby is more common than corundum exhibiting blue or violet hues"; pink, purple, violet sapphire hues; marble metamorphism about 600 °C and 7 kb (citing Okrusch 1976); deposits "very similar to those in Burma"; sapphire listed among other Pakistani finds — https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf (accessed 2026-11-06)
- GIA 2010 table, Pakistan, Corundum–Sapphire: "Gilgit-Baltistan--Astore Valley: Batwash Gah; Hunza Valley: Ganesh"; "North-West Frontier--Batakundi, Kohistan: Sapat" (refs Hammer 2003b/2004d, Henn & Milisenda 2005, Garnier 2008, Quinn & Laurs 2004a, Pardieu 2009f). Ruby row also lists "North-West Frontier--Kaghan Valley, Batakundi" and Azad Kashmir Neelum Valley (Nangimali) — GIA 2010 PDF. [Kohistan: Sapat for sapphire: single source; not used]
- Gemdat, sapphire, Pakistan: Gilgit-Baltistan, Hunza District (Upper Hunza Valley); Nagar District (Ahmadabad; Aliabad, Aliabad marbles; Jatorkhan) — Gemdat gem-3529. Batakundi not listed on Gemdat's sapphire page.
- GIA 2009, Pardieu, Thirangoon, Lomthong, Saeseaw, Thanachakaphad, Du Toit, "Sapphires Reportedly from Batakundi/Basil area": stones "reported to have been mined in Kashmir near the villages of Batakundi and Basil located in Pakistan controlled Kashmir"; figure caption: "border area between Pakistan's controlled Kashmir (Azad Kashmir) and Pakistan's Northern Areas province", not far from Nangimali; two deposits (Batakundi ruby: dark red; Batakundi Basil: purplish pink); Peshawar Namak Mandi traders call them "Kashmir" though "quite different from the famous 'Kashmir' sapphires" of Indian-administered Jammu and Kashmir; study of 9 unheated faceted stones + rough (light pink to purplish pink and pinkish purple, transparent to milky, some strong red banding); medium Fe, V, Ga, Ti; boehmite and calcite IR features indicate no heating; conclusion: cannot confirm on GIA's sampling rules, but Batakundi is "the most probable origin"; "only a very small production" — https://www.gia.edu/doc/batakundi_sapphire.pdf (accessed 2026-11-06; HTML page https://www.gia.edu/ongoing-research/sapphires-reportedly-from-the-batakundi-basil-area timed out; dated May 12, 2009 per search listing)
- GUILD Gem Laboratories, "Sapphire Origin Unveiled — Azad Kashmir" (May 5, 2023): locality "between Pakistan-administered Kashmir and northern Pakistan", "Batakundi-Basi area"; predominantly purple, violet to bluish violet, occasionally purer blue; most faceted 1–3 ct, over 5 ct uncommon [size: single source]; inclusions: fluids with graphite, zircon, graphite, diaspore, hematite (purple only); alternating purple and blue bands; none of tourmaline, uraninite, corroded plagioclase, zoisite seen in Kashmir (Padar) material; host-rock peak above 600 °C (graphite thermometry); GUILD offers origin reports — https://www.guildgemlab.com/news/sapphire-origin-unveiled-azad-kashmir/ (accessed 2026-11-06)
- Mindat (Mansehra, Khyber Pakhtunkhwa): blocked (403). Not cited.
- Dealer pages (folkmarketgems.com) market "Kashmir sapphires from Batakundi" (snippet only, not opened). Not used.

### Kashmir (India)
- GIA reading list: discovered about 1881, apparently after a landslide exposed rock; near Soomjam (Sumjam), Padar district, Jammu and Kashmir; host gneisses and schists; mining until about 1887, then intermittent (Gaines 1944, Brown 1956); "saturated color", "velvety luster", "slightly hazy appearance"; ~4,600 m (single source; not used); lists Atkinson & Kothavala, G&G 1983 — https://www.gia.edu/articles/reading-list-kashmir-sapphires (accessed 2026-11-06)
- Gemdat Padar: found 1881 on southern slope of Zaskar Range near Sumjam; feldspathic veins in dolomitic marbles within gneisses; crystals to 12.5 cm; velvety luster from tiny inclusions; RI 1.760–1.769, SG 3.99–4.03 (Brown 1956) — Gemdat loc-240921
- GIA 2010: "Jammu and Kashmir--Doda, Sunjam"
- IGS: Kashmir sources "now exhausted" — IGS info [not used in JSON beyond Kashmir history]

### Myanmar
- GIA 2010: Kachin–Nanyaseik; Mandalay–Kyauksin, Mogok, Thabeikkyin; Shan–Mong Hkak, Mong Hsu. Gemdat: Mogok (many named mines), Thabeikkyin, Mong Hsu, Namyazeik, Möng Hkak. GIA description names Myanmar.

### Sri Lanka
- GIA 2010: Central (Elahera, Passara, Polonnaruwa...), Sabaragamuwa (Balangoda, Eheliyagoda, Pelmadulla, Ratnapura...), Southern, Uva (Okkampitiya, Wellawaya...), Western. Gemdat similar incl. gem gravels. GIA description: traditional source. Kane 1990: heating of "geuda" stones practiced for decades.

### Madagascar
- Ilakaka: found summer 1998 in the Ilakaka River near Isalo; paleo-placer; colorless, sky to deep blue, green, purple, yellow, pink; zone about 200 km N–S — Gemdat loc-27802 (https://gemdat.org/loc-27802.html, accessed 2026-11-06; ref extraLapis English No. 1, 2001). GIA 2010: Fianarantsoa–Ilakaka; Toliara–Sakaraha, Andranondambo and many others. "Late 1998" in Henn et al. 2001 JoG (snippet only).
- Bemainty: Pardieu, Vertriest, Weeramonkhonlert, Raynaud, Atikarnsakul, Perkins, GIA Lab Bangkok, February 2017: rush of up to ~50,000 unlicensed miners starting September (introduction) / October (abstract) 2016, about 35 km east of Ambatondrazaka, inside the Ankeniheny-Zahamena Corridor protected area (2015); fine blue stones up to 75 ct and pinkish orange up to 10 ct seen locally; most production included, fine unheated clean stones over 5 ct rare; material ranges from geuda-type to iron-rich, origin determination "very challenging" — https://www.gia.edu/doc/Sapphires-Gem-Rush-Bemainty-area-Ambatondrazaka-Madagascar.pdf (accessed 2026-11-06). [Start month differs within the report.]
- SSEF via Jewellery Business (April 13, 2017): 5–50 ct stones from Bemainty/Ambatondrazaka, incl. fancy and padparadscha; "'Kashmir-like' appearance" from fine milkiness; risk of being "fraudulently marketed as Kashmir provenance" — https://www.jewellerybusiness.com/news/kashmir-like-sapphires-from-madagascar-enter-gem-trade/ (accessed 2026-11-06)

### Tanzania, Australia, Thailand, Cambodia, Nigeria, USA (Montana)
- Tanzania: GIA 2010 Dodoma–Winza; Morogoro–Mahenge etc.; Ruvuma–Songea, Tunduru; Tanga–Umba Valley. Gemdat same areas. GIA description names Tanzania.
- Australia: GIA 2010 NSW (Glen Innes, Inverell, etc.), Queensland (Anakie, Rubyvale), Tasmania, Victoria. Gemdat: Anakie, Rubyvale, Sapphire fossicking area, Inverell, Glen Innes. GIA description names Australia.
- Thailand: GIA 2010 East–Khao Ploi Waen; West–Bo Phloi, Kanchanaburi, and others. Gemdat: Chanthaburi (Bang Kha Cha), Kanchanaburi (Bo Phloi), Trat.
- Cambodia: GIA 2010 Pailin–Pailin. Gemdat Pailin, Battambang (Samlot), Ratanakiri.
- Nigeria: GIA 2010 Bauchi, Borno, Kaduna (Antang, Gidan Waya, Godogodo), Taraba. Gemdat: "Kaduna: Jos" (sic).
- Montana: GIA 2010 Dry Cottonwood Creek, Rock Creek, Yogo Gulch, Missouri River bars (American, Eldorado, Spokane Bar etc.). Gemdat same. GIA /sapphire lists research on the French Bar and Butte–Deer Lodge areas.
- Basalt link: GIA Bemainty 2017 contrasts "basalt-related" (iron-rich) and "metamorphic type" blue sapphire generally. Country-by-country basalt attributions not found in opened sources; left out.

## 4. Treatments

- GIA treatment page: heating can intensify or induce blue, pale stones once discarded heated to blue, can remove or recrystallize silk; "durable and permanent under normal handling"; lattice diffusion: early 1980s Ti/Cr experiments had "little success", beryllium around 2003 diffuses through large stones, permanent, "extremely difficult to detect with certainty in many instances", "Diffusion treated corundum is widespread in the trade"; glass filling of fractures (mainly ruby; some sapphire), filler affected by heat, pressure, chemicals; irradiated orange from pale yellow "is not stable and fades upon exposure to light"; disclosure required — https://www.gia.edu/gem-treatment (accessed 2026-11-06)
- Emmett et al., G&G Summer 2003: beryllium lattice diffusion at "temperatures over 1800°C"; early cases orange to orangy pink "'padparadscha'-like"; later "a full range of corundum colors, including yellow and blue as well as ruby"; many identified by standard testing, some need mass spectrometry — https://www.gia.edu/gems-gemology/summer-2003-beryllium-diffusion-ruby-sapphire-emmett (accessed 2026-11-06)
- Kane et al., G&G Summer 1990: diffusion adds color-causing elements (Fe, Ti, Cr, Ni) at 1700 °C and higher, giving a thin surface layer (measured layers ~0.12–0.42 mm) that can be removed on repolishing or recutting; stable to routine cleaning; identification by immersion (color concentrated at facet junctions and girdle) — https://www.gia.edu/doc/the_identification_of_blue_diffusion_treated_sapphires.pdf (accessed 2026-11-06)
- Gemdat: star (titanium) surface diffusion on cabochons; Be diffusion for orange, yellow, pink, padparadscha; geuda heated at 1600 °C+; signs of heating (discoid fractures, melted inclusions, etc.)
- IGS: heat "common"; diffusion (thin blue coating on colorless) "occasional"; irradiation (colorless to yellow, orange or light blue) "rare"
- LMHC IS #2 v9 (May 2025): wording for diffusion "(lattice) diffusion of (a) chemical element(s) from an external source"; trade terms such as "surface diffusion" or "heated with beryllium" not used by LMHC members — https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_2_V9_2025.pdf
- LMHC IS #7 v6 (Feb 2023): "no indications of heating (NH)" / "Indications of heating (H)"; "low temperature" heating notes; some heating leaves rutile or zircon unaltered — https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_7_V6_2023.pdf
- GIA care: far fewer sapphires than rubies glass-filled; filled/dyed stones damp cloth only; lemon juice can damage; boric acid etches even untreated stones — GIA care
- Glass-filling prevalence in sapphire: "Not well documented" in the JSON (GIA says far less than ruby; no figure).

## 5. Synthetics and imitations

- Verneuil: announced 1902, details 1904; first commercially successful synthetic gem method; ruby, sapphire, padparadscha; curved striae and gas bubbles identify it — Source: Verneuil method, Wikipedia, https://en.wikipedia.org/wiki/Verneuil_method (accessed 2026-11-06). IGS: corundum first synthesized "early 1900s" by flame fusion; also Czochralski, flux, hydrothermal [methods beyond flame fusion: IGS only].
- GIA G&G Fall 2022 (LFG): DiamondView "curved growth lines, characteristic of Verneuil flame-fusion synthetic corundum"; Rose channels and twinning also occur in synthetics — https://www.gia.edu/gems-gemology/fall-2022-gemnews-synthetic-sapphire-with-rose-channels (accessed 2026-11-06)
- Doublets: cobalt glass combinations; garnet or green sapphire crown over synthetic blue sapphire — Gemdat gem-3529 [single source]

## 6. Care
- See GIA care bullets above; GIA treatment (intense heat may make corners slightly more brittle).

## 7. Folklore and history
- Greek "sappheiros", probably lapis lazuli; nobility, truth, sincerity, faithfulness; Greek and Roman royalty and protection from envy and harm; medieval clergy and Heaven; chastity, peace between enemies, oracles (all legend); Star of Asia 330 ct, Smithsonian; Diana's 1981 engagement ring — GIA lore.

## 8. FAQ-worthy facts
- Covered in the JSON FAQ; each answer cites the sources above.

## 9. PRICES (context and data)

Loose stones (used or noted):
- Bonhams LA, 7 Dec 2016, lot 225: 6.04 ct Sri Lanka, GIA "heat treated", US$8,125 inc. premium → ~$1,345/ct — https://www.bonhams.com/auction/23475/lot/225/sapphire
- Bonhams LA, 16 May 2018, lot 4265: 2.37 ct Sri Lanka rich blue, AGL no heat, US$1,250 → ~$527/ct — https://www.bonhams.com/auction/24619/lot/4265/blue-sapphire
- Phillips NY060123 lot 16: 4.61 ct unmounted oval, AGL report, "Sold For $635", estimate $3,000–5,000; origin, treatment and date not shown → ~$138/ct — https://www.phillips.com/detail/187465
- Bonhams LA 2018 lot 4261: 5.45 ct East Africa pink, unheated, US$7,500 → ~$1,376/ct — https://www.bonhams.com/auction/24619/lot/4261/pink-sapphire
- Bonhams LA 2018 lot 4269: 8.68 ct Sri Lanka yellow, unheated, US$3,125 → ~$360/ct — https://www.bonhams.com/auction/24619/lot/4269/fine-yellow-sapphire
- Bonhams LA 27 Oct 2020 lot 1320: 31.63 ct Burma blue star, AIGS no heating, US$8,200 → ~$259/ct — https://www.bonhams.com/auction/26150/lot/1320/star-sapphire
- Bonhams LA 2018 lot 4273: 20.12 ct Sri Lanka padparadscha, GIA no heating, estimate $75,000–85,000, result not shown — https://www.bonhams.com/auction/24619/lot/4273/large-natural-padparadscha-sapphire
- Bonhams LA 2018 lot 4274: 7.44 ct Burma, GIA no heating, estimate $20,000–30,000, result not shown — https://www.bonhams.com/auction/24619/lot/4274/blue-sapphire
- Bonhams Sydney 2025 lot 22: 4.70 ct unmounted, estimate AU$5,500–7,500, result not shown — https://www.bonhams.com/auction/31132/lot/22/unmounted-sapphire
- Heritage 4.81 ct unheated Ceylon US$13,750 (Feb 2026) (snippet only, not opened; 403)

Record / mounted sales (context only; not per-carat market data):
- Lotus Gemology auction records (first published 2012; data as of June 2025): Kashmir 35.09 ct Regent Kashmir, Christie's HK lot 1930, 27 May 2025, $9,557,600, $272,374/ct; Kashmir 25.87 ct sugarloaf, Sotheby's NY 2015, $197,990/ct; Burma 28.08 ct Christie's Geneva 2019, $89,665/ct; Burma 130.50 ct brooch 2011, $54,616/ct; Sri Lanka 39.19 ct brooch 2019, $50,900/ct; Blue Belle of Asia 392.52 ct, 2014, $44,063/ct; padparadscha 8.01 ct Sotheby's HK 2017 $97,478/ct; 28.04 ct Christie's HK 2017 $88,779/ct — https://lotusgemology.com/resources/articles/160-ruby-sapphire-spinel-auction-records-under-the-hammer-lotus-gemology (accessed 2026-11-06). Mount status not stated for each.
- INSTORE (June 10, 2025): Regent Kashmir 35.09 ct, Christie's HK, $9.5 million, $271,515/ct, unheated, SSEF report; prior 2015 records (Jewel of Kashmir 27.6 ct $243,703/ct; Regent at Christie's Geneva 2015 $209,689/ct) — https://instoremag.com/the-regent-kashmir-breaks-sapphire-price-record-at-christies-hong-kong/
- Bonhams press release: 17.43 ct Kashmir sapphire ring, London 30 April 2019, £723,062, "$53,956 price per carat"; 34.59 ct Sri Lankan no-heat necklace (Grassy, c.1935) £287,562 — https://www.bonhams.com/press_release/27942 (cited)
- Rapaport (June 23, 2022): 6.99 ct unheated Kashmir ring, Bonhams HK, HKD 3.3 million ($417,752) — https://rapaport.com/news/kashmir-sapphire-is-top-seller-at-bonhams/ (accessed; not cited in JSON, mounted)
- National Jeweler (Jan 20, 2016, M. Graff): Bonhams NY 7.84 ct Kashmir in Tiffany ring $1.35 million ($172,000/ct) — https://nationaljeweler.com/articles/8039-colored-gemstones-still-setting-records-at-auction (accessed; not cited, mounted)
- The Natural Sapphire Company blog (dealer, Nov 16, 2018): padparadscha 28.04 ct $2,464,470; 30.77 ct Bonhams 2017 $199,500 (~$6,484/ct); 14.67 ct Christie's Geneva 2018 just over $68,000 (~$4,640/ct); 12.94 ct Sotheby's NY 2016 $250,000 (~$19,320/ct; wording ambiguous); 10.27 ct Bonhams HK 2017 $103,800 (~$10,107/ct) — https://www.thenaturalsapphirecompany.com/blog/padparadscha-sapphires-at-auction-are-outperforming-expectations. Mount status not given.
- GemsWorld 2026 (JNA) pp. 32–33: Christie's HK Nov 2025 necklace of 16 Kashmir "Royal Blue" sapphires (104.61 ct) about US$16.19 million; demand for stones under 3 ct; p. 23: pink and padparadscha among 2025 favourites — https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/32 and /33, /23
- IGS info: Kashmir sometimes over "$200,000 a carat"; unheated pure blues "$2,000-$10,000 per carat" depending on size [single source]
- GIA 2009 Batakundi report: "Kashmir" origin raises market value over similar stones from other origins.

---

## Sources list

| # | Title | Publisher | URL | Accessed | Page date |
|---|---|---|---|---|---|
| 1 | Sapphire (Gem Encyclopedia) | GIA | https://www.gia.edu/sapphire | 2026-11-06 | n/a |
| 2 | Sapphire Description | GIA | https://www.gia.edu/sapphire-description | 2026-11-06 | n/a |
| 3 | Sapphire Quality Factors | GIA | https://www.gia.edu/sapphire-quality-factor | 2026-11-06 | n/a |
| 4 | Sapphire History and Lore | GIA | https://www.gia.edu/sapphire-history-lore | 2026-11-06 | n/a |
| 5 | Ruby and Sapphire Care and Cleaning | GIA | https://www.gia.edu/sapphire-care-cleaning | 2026-11-06 | n/a |
| 6 | Gemstone Treatments | GIA | https://www.gia.edu/gem-treatment | 2026-11-06 | n/a |
| 7 | FAQ: real padparadscha | GIA | https://www.gia.edu/gia-faq-sapphire-real-padparadscha | 2026-11-06 | n/a |
| 8 | Reading List: Kashmir Sapphires | GIA | https://www.gia.edu/articles/reading-list-kashmir-sapphires | 2026-11-06 | n/a |
| 9 | Sapphires reportedly from Batakundi/Basil area (Pardieu et al.) | GIA Lab Bangkok | https://www.gia.edu/doc/batakundi_sapphire.pdf | 2026-11-06 | May 2009 |
| 10 | Localities 2000–2010 data depository | GIA, G&G | https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf | 2026-11-06 | Fall 2010 |
| 11 | Gemstones of Pakistan (Gübelin) | GIA, G&G | https://www.gia.edu/doc/Fall-1982-Gems-Gemology-Pakistan-Emerald-Ruby-Spinel.pdf | 2026-11-06 | Fall 1982 |
| 12 | Beryllium diffusion of ruby and sapphire (Emmett et al.) | GIA, G&G | https://www.gia.edu/gems-gemology/summer-2003-beryllium-diffusion-ruby-sapphire-emmett | 2026-11-06 | Summer 2003 |
| 13 | Identification of blue diffusion-treated sapphires (Kane et al.) | GIA, G&G | https://www.gia.edu/doc/the_identification_of_blue_diffusion_treated_sapphires.pdf | 2026-11-06 | Summer 1990 |
| 14 | Sapphires from the gem rush Bemainty area (Pardieu et al.) | GIA Lab Bangkok | https://www.gia.edu/doc/Sapphires-Gem-Rush-Bemainty-area-Ambatondrazaka-Madagascar.pdf | 2026-11-06 | Feb 2017 |
| 15 | Synthetic sapphire with Rose channels | GIA, G&G | https://www.gia.edu/gems-gemology/fall-2022-gemnews-synthetic-sapphire-with-rose-channels | 2026-11-06 | Fall 2022 |
| 16 | LMHC Information Sheet #2 v9 | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_2_V9_2025.pdf | 2026-11-06 | May 2025 |
| 17 | LMHC Information Sheet #4 v11 (padparadscha) | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_4_V11_2025.pdf | 2026-11-06 | May 2025 |
| 18 | LMHC Information Sheet #7 v6 | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_7_V6_2023.pdf | 2026-11-06 | Feb 2023 |
| 19 | LMHC Information Sheet #9 v4 | LMHC | https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_9_V4_2023.pdf | 2026-11-06 | Feb 2023 |
| 20 | LMHC Information Sheet #4 v9 (third-party copy, superseded) | LMHC (hosted by brilliyond) | https://s3.ap-southeast-2.amazonaws.com/assets1.brilliyond.com.au/publications/LMHC-Information-Sheet_4_V9_2018.pdf | 2026-11-06 | Nov 2018 |
| 21 | Gemstone Colour Terms | Gübelin Gem Lab | https://gubelingemlab.com/en/gemstonecolourterms | 2026-11-06 | n/a |
| 22 | SSEF, Gübelin agree on gem color standards | National Jeweler | https://www.nationaljeweler.com/articles/8784-ssef-gubelin-agree-on-gem-color-standards | 2026-11-06 | 2016-03-23 |
| 23 | Sapphire Origin Unveiled: Azad Kashmir | GUILD Gem Laboratories | https://www.guildgemlab.com/news/sapphire-origin-unveiled-azad-kashmir/ | 2026-11-06 | 2023-05-05 |
| 24 | Sapphire | Gemdat.org | https://www.gemdat.org/gem-3529.html | 2026-11-06 | n/a |
| 25 | Kashmir sapphire mines, Pádar | Gemdat.org | https://www.gemdat.org/loc-240921.html | 2026-11-06 | n/a |
| 26 | Ilakaka gem deposit | Gemdat.org | https://gemdat.org/loc-27802.html | 2026-11-06 | n/a |
| 27 | Sapphire Value, Price, and Jewelry Information | IGS | https://www.gemsociety.org/article/sapphire-jewelry-and-gemstone-information/ | 2026-11-06 | updated 2025-07-10 |
| 28 | 'Kashmir-like' sapphires from Madagascar enter gem trade | Jewellery Business | https://www.jewellerybusiness.com/news/kashmir-like-sapphires-from-madagascar-enter-gem-trade/ | 2026-11-06 | 2017-04-13 |
| 29 | Verneuil method | Wikipedia | https://en.wikipedia.org/wiki/Verneuil_method | 2026-11-06 | n/a |
| 30 | Ruby, Sapphire & Spinel Auction Records | Lotus Gemology | https://lotusgemology.com/resources/articles/160-ruby-sapphire-spinel-auction-records-under-the-hammer-lotus-gemology | 2026-11-06 | data June 2025 |
| 31 | The Regent Kashmir breaks sapphire price record | INSTORE | https://instoremag.com/the-regent-kashmir-breaks-sapphire-price-record-at-christies-hong-kong/ | 2026-11-06 | 2025-06-10 |
| 32 | 17.43 ct Kashmir sapphire sells for £723,000 | Bonhams (press) | https://www.bonhams.com/press_release/27942 | 2026-11-06 | 2019 |
| 33 | Kashmir Sapphire Is Top Seller at Bonhams | Rapaport | https://rapaport.com/news/kashmir-sapphire-is-top-seller-at-bonhams/ | 2026-11-06 | 2022-06-23 |
| 34 | Colored gemstones still setting records at auction | National Jeweler | https://nationaljeweler.com/articles/8039-colored-gemstones-still-setting-records-at-auction | 2026-11-06 | 2016-01-20 |
| 35 | Padparadscha sapphires at auction (dealer blog) | The Natural Sapphire Company | https://www.thenaturalsapphirecompany.com/blog/padparadscha-sapphires-at-auction-are-outperforming-expectations | 2026-11-06 | 2018-11-16 |
| 36 | GemsWorld 2026 pp. 23, 32–33 | JNA | https://news.jewellerynet.com/uploads/ebook/Supplement/GEMSWORLDS-2026/32 | 2026-11-06 | 2026 |
| 37 | Bonhams lot 225 (sale 23475) | Bonhams | https://www.bonhams.com/auction/23475/lot/225/sapphire | 2026-11-06 | 2016-12-07 |
| 38 | Bonhams lots 4261, 4265, 4269, 4273, 4274 (sale 24619) | Bonhams | https://www.bonhams.com/auction/24619/lot/4265/blue-sapphire (and sibling lot URLs above) | 2026-11-06 | 2018-05-16 |
| 39 | Bonhams lot 1320 (sale 26150) | Bonhams | https://www.bonhams.com/auction/26150/lot/1320/star-sapphire | 2026-11-06 | 2020-10-27 |
| 40 | Bonhams Sydney lot 22 (sale 31132) | Bonhams | https://www.bonhams.com/auction/31132/lot/22/unmounted-sapphire | 2026-11-06 | Aug 2025 |
| 41 | Phillips lot 16, NY060123 | Phillips | https://www.phillips.com/detail/187465 | 2026-11-06 | not shown |
| 42 | LMHC gemstone information sheets index | LMHC | https://www.lmhc-gemmology.org/gemstones/ | 2026-11-06 | n/a |
| 43 | Geography of Sri Lanka / Myanmar / Tanzania / Australia / Thailand / Cambodia / the United States; Montana | Wikipedia | https://en.wikipedia.org/wiki/Geography_of_Sri_Lanka (etc., see JSON origins) | 2026-11-06 | n/a |

## Gaps / could not verify

1. **Batakundi administrative placement**: GIA 2010 (North-West Frontier), GIA 2009 and GUILD 2023 (border of Azad Kashmir and northern Pakistan) differ; Mindat (Mansehra, KP) was blocked. The guide shows the disagreement. Renaming glosses (NWFP → KP; Northern Areas → GB) are mine.
2. **Pakistani sapphire quality, production and prices**: none published in opened sources. Hunza sapphire is documented mainly as crystals/specimens; Astore (Batwash Gah) and Kohistan (Sapat) rest on GIA 2010 only.
3. **Royal blue / cornflower**: no GRS or Lotus definition opened; "cornflower" has no lab definition in opened sources.
4. **Loose-stone prices** are very thin: one table row from three stones; pink, yellow, padparadscha, star have one loose result each. No wholesale data; no rough prices. Heritage (many loose results) was blocked.
5. **Mount status** of Lotus record sales (Regent Kashmir, padparadscha records) is not stated on the pages opened; treated as record context only.
6. **Bemainty start date**: GIA's own report says September (introduction) and October (abstract) 2016.
7. **Glass filling and Be-diffusion prevalence in sapphire**: only qualitative statements ("widespread" for diffused corundum; "far fewer than rubies" for glass filling).
8. **Synthetic growth methods** other than flame fusion rest on IGS only.
9. **Basalt-related deposits by country**: not tied to specific countries in opened sources; left out.
10. **Color causes for yellow (iron) and orange (iron + vanadium)**: Gemdat only.
11. **Kashmir mine elevation** (about 4,600 m) appears only on GIA's reading list; left out.
12. **Gem-type slugs**: the dry run does not report whether each `gemType` slug resolved; it printed no problems.

## Lead's check (7 December 2026)

Re-opened Gübelin "Gemstone trade colour terms" ("royal blue" only for stones whose colour and clarity are unmodified; any treatment disqualifies; no universal definitions; "cornflower" not defined) — confirmed. GIA's sapphire pages give iron and titanium for blue and chromium for pink, but no cause for yellow or orange, so the iron and vanadium statements are now attributed to Gemdat. The GIA 2009 Batakundi PDF could not be read as text here; the guide keeps each source's own wording for the region and no longer adds "now Khyber Pakhtunkhwa / now Gilgit-Baltistan".
