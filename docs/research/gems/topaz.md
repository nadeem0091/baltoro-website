# Topaz: research notes (Gem Guide, Update 02+03 F, Batch 1)

Status: **Draft, waiting for the Owner's review.** Researched 6 November 2026.
The guide text in the admin is written from these notes, in our own words. The structured data the import script reads is `topaz.json` next to this file (`GUIDE=topaz DRY_RUN=1 npm run guides:import` passed: "DRY RUN: nothing was saved.").

## Choices made for the guide

- **Pakistan.** Two kinds of source, both with 2+ independent sources:
  - **Katlang pink (Khyber Pakhtunkhwa, not Gilgit-Baltistan).** Confirmed by GIA G&G 1986 (Gübelin et al.), Mineralogical Magazine 1979 (Jan), Gemdat, GIA's 2010 localities table, GIA's November birthstone page, IGS and PGJDC. The JSON adds a new region place `khyber-pakhtunkhwa` (parent `pakistan`). Katlang itself gets no map point: the guide stays at area level, as Aquamarine did.
  - **Gilgit-Baltistan pegmatites.** Braldu (with Dassu), Shigar, Haramosh, Hunza and other Indus valley and Astore sites. Confirmed by the GIA 2010 table, Gemdat and PGJDC, plus GIA G&G 2018 for Shigar and INP-WealthPK 2023 for Dassu and Shengus.
  - **Not used:** the "70,000 to 9,000,000 carats" reserves and the "20,000 rupees per carat" figures on Wikipedia's Katlang page (that section is tagged "AI-retrieved" and cites an emerald tourism page); INP's "deep red, orange, royal or mystic topaz, cyclamen" color list (one source, unclear); any claim that Katlang is one of the "few chromium sources in the world" (only an unreliable dev-mirror site says so). Imperial topaz is **not** claimed for Pakistan. Some dealer listings say "Imperial topaz, Katlang mine", but no gemological source does.
  - The 1986 figure of more than 70,000 ct of gem pink is stated, labeled "reported by 1986". It is a historical figure from GIA, not a production claim for today.
- **Imperial definition debate kept visible.** The sources disagree, and the guide says so:
  - GIA Description: "medium reddish orange to orange-red"; commercial deposits only at Ouro Preto.
  - GIA Quality Factors: many dealers require a reddish pleochroic color.
  - GIA Buyer's Guide: "no official standard".
  - Sauer et al. 1996: the Ouro Preto trade calls *all* its colors, light yellow to sherry red, "Imperial".
  - Keller 1983: "deep, rich sherry to red".
  - IGS: very saturated reddish orange.
  - Name origin: GIA Lore says nineteenth-century Russia, named for the czar. GIA's November page gives both stories, Russia or an 1881 gift to Pedro II. Hughes (Pala) says it is "said to have originated" in Russia.
- **Birthstone disagreement.** GIA's topaz encyclopedia page says blue topaz is a December birthstone. GIA's own December birthstone page lists only tanzanite, turquoise and zircon. The glance and FAQ say both.
- **Toughness disagreement.** GIA Care rates it "poor" because of cleavage. IGS rates wearability "Very Good". The guide uses GIA's wording, because it describes the cleavage risk.
- **RI/SG.** References differ, so the table gives the widest range (Gemdat, IGS, Webmineral) and names GIA's single values. Keller 1983 and Sauer 1996 give the higher-RI, lower-SG values for Ouro Preto. Webmineral (1.606–1.638) and IGS (1.607–1.649) differ at the top end.
- **Blue treatment routes.** The link between shade and radiation rests on:
  - JCK 2007 (Weldon): reactor neutrons give the most intense colors; linac electrons give yellowish brown that must be heated; gamma gives no residual radioactivity.
  - National Jeweler 2015: London and Swiss take longer to treat and cool.
  - Wikipedia "Gemstone irradiation", citing JCK 1990: London and American Super Blue from neutrons; sky blue often from electrons; Swiss a combination.
  
  The guide says this in general terms only, with no fixed recipe per shade. Retailer encyclopedias (skyjems) contradict each other and were not used.
- **NRC rules.** These rest on the NRC Backgrounder (March 2024, reviewed August 2026) and NRC Generic Letter 88-04 (1988): only the initial U.S. distributor needs a license, under 10 CFR 32.11, with 30.70 limits. The current NRC fact sheet and Information Notice 90-62 returned 403. The guide does not quote numeric Bq/g limits: those appear only in Wikipedia and in snippets.
- **Localities.** A row appears only with two independent sources. Two places are left out of the table:
  - **Ukraine (Volyn)**: GIA /topaz only.
  - **Afghanistan (Nuristan, Paprook)**: GIA 2010 only.
  
  The Mexico row rests on IGS, the Harvard Mineralogical and Geological Museum story, and GIA's November page. The Utah row rests on IGS, Gemdat (Juab County) and Wikipedia (which cites an archived Utah Geological Survey page). Activity is "unknown" for every row, because no source gives current mining status, except Russia "historic" (GIA Lore: the leading source in the nineteenth century). Ouro Preto is "unknown" because the sources conflict: Sauer 1996 describes an active mechanized mine, while GIA 2016 quotes dealers saying there was no large-scale mining at that time.
- **New map places.** Khyber Pakhtunkhwa (region), Russia, Sri Lanka, United States and Mexico, with coordinates from the Wikipedia infoboxes rounded to 0.1° (URLs in `origins`).
- **Not used:**
  - American Golden Topaz (22,892 ct): Wikipedia and blogs only.
  - "Brazilian Princess" (21,327 ct), the 12,555 ct Smithsonian stone and the 79 ct Russian pink: IGS only, so kept out of the guide.
  - Pedro II naming as fact (it is told as one of two stories).
  - Synthetic topaz: no source opened.
  - Gem-A, SSEF and Lotus pages: none found or opened for topaz.

## Price rows: how each range was set

All USD per carat, researched November 2026. Auction prices include buyer's premium. Per-carat figures are my own arithmetic (price ÷ carats).

| Row | Range | Sources | Confidence | Why |
|---|---|---|---|---|
| Treated blue (Sky/Swiss/London), commercial, all sizes, retail | $6–50 | GemSelect guide ($6–50); Bonhams 2020 lot 2185 (143.99 ct Swiss blue, $2,550 = about $18/ct); Pala/Hughes (about $25/ct at ring sizes, undated); GIA Quality (wholesale "a few dollars or less") | Low | Asking-price guide plus one auction and one old guide that fall inside the range. Rock Chasing gives the identical $6–50, so it is not counted as independent. |
| Imperial (orange to reddish orange), fine, all sizes, retail, Brazil | $200–1,800 | Katerina Perez 2023 ($200–2,000); GemSelect ($100–1,800; Rock Chasing identical); Pala/Hughes (rich orange over 10 ct: more than $1,000); Bonhams 2010 (21.1 ct cut stone sold with a 26.88 g crystal for $10,370, so at most about $490/ct for the stone); Bonhams 2022 (37.16 ct ring, £21,675, mounted); GIA Buyer's Guide (price rises sharply with size) | Low | Guides and articles, not sales. The two auction lots are mixed or mounted, so they only bound the range. |
| Saturated pink, fine, 5–10 ct, retail (auction), Brazil, treatment unknown | $1,250–1,900 | Bonhams 2015 lot 1047 (pair 11.70 ct, $15,000 = about $1,282/ct); Bonhams 2016 lot 1224 (8.61 ct, $16,250 = about $1,887/ct); Pala/Hughes (rich pink to $3,500/ct retail) | Low | Two sales, one auction house; treatment not stated on either lot. |

**Left out of the table:**
- Wholesale blue at "a few dollars or less": GIA only, so it is in the text.
- Colorless under $8/ct: Pala only, undated.
- Sherry at about $48/ct and a 1.39 ct pink "Imperial" at about $92/ct: one Bonhams sale (2021) each, so in the text.
- Pink $100–700 (GemSelect and Rock Chasing, identical): mentioned here only.
- Rough per gram: not well documented.
- Any Pakistan price, including Katlang pink: no public data found.

---

# Full notes (every claim with its URL)

Compiled 2026-11-06. All pages were accessed 2026-11-06 unless marked "(snippet only, not opened)". Claims are paraphrased.

**Pages that blocked me:**
- Mindat: not tried directly, since only search snippets appeared. Mindat locentry pages appeared only as snippets.
- NRC irradiated-gemstones fact sheet and Information Notice 90-62: 403.
- RRUFF copy of the Jan 1979 paper: refused, then 403. The Cambridge abstract was used instead.
- Smithsonian geogallery: 403.
- Utah online library state-symbol page: 403.
- Two GIA PDFs (the 2011 Zhang PDF link: 404).
- National Jeweler: the first fetch timed out; it was read via curl.

## 1. Properties

- Formula Al2(F,OH)2SiO4. RI 1.619–1.627, birefringence 0.008–0.010, SG 3.53, Mohs 8. Colors: yellow, orange, brown, pink to red to purple red, blue, light green, colorless. Pleochroic — Source: Topaz, GIA Gem Encyclopedia, https://www.gia.edu/topaz
- Formula Al2SiO4(OH,F)2. RI 1.606–1.644, birefringence 0.008–0.011, SG 3.49–3.57, hardness 8, cleavage perfect, dispersion 0.014, luster vitreous:
  - Pleochroism distinct in pink, red, orange/brown and violet stones, weak in yellow, blue and green
  - Fluorescence: colorless and blue mostly inert to yellowish green under long-wave UV; golden, brownish and pink often yellow-orange
  
  — Source: Topaz, Gemdat.org, https://www.gemdat.org/gem-3996.html
- Formula Al2SiO4(F,OH)2 with Cr as a trace element:
  - Crystal system orthorhombic
  - RI 1.607–1.649, biaxial positive, birefringence 0.008–0.011
  - SG: pink 3.50–3.53; yellow 3.51–3.54; colorless and blue 3.56–3.57
  - Cleavage perfect basal, in one direction; fracture conchoidal; vitreous luster; dispersion 0.014; wearability "Very Good"
  - Pleochroism varies by color
  - Fluorescence: blue and colorless weak yellow-green (long-wave); sherry and pink orange-yellow
  
  — Source: Topaz Gem, Price, and Jewelry Information, International Gem Society, https://www.gemsociety.org/article/topaz-jewelry-and-gemstone-information/ (updated June 18, 2024)
- Formula Al2SiO4(F,OH)2; orthorhombic, space group Pbnm; cleavage perfect on {001}; brittle, uneven fracture; SG 3.5–3.6; RI α 1.606–1.629, β 1.609–1.631, γ 1.616–1.638; birefringence 0.009–0.010; biaxial (+); fluorescent — Source: Topaz Mineral Data, Webmineral, http://webmineral.com/data/Topaz.shtml
- Toughness "poor" because of cleavage. Basal cleavage requires care in cutting, polishing and mounting. Cutters orient the cleavage about 15° from the table. A hard blow, strong pressure or abrupt temperature change can break it — Source: Topaz Care and Cleaning Guide, GIA, https://www.gia.edu/topaz-care-cleaning
- Perfect basal cleavage means cutters avoid grinding perpendicular to the plane — Source: GNI "Imperial Flame" topaz sculpture, G&G Spring 2016, https://www.gia.edu/gems-gemology/spring-2016-gemnews-imperial-flame-topaz-sculpture. Hughes says the cleavage is perfect but "not an easy cleavage" — Source: Imperial Topaz from Brazil / buying guide, Pala International, https://palagems.com/topaz-buyers-guide (undated)
- Ouro Preto topaz has a lower SG (3.53 vs 3.56) and a higher RI (1.63–1.64 vs 1.61–1.62) than pegmatite topaz, attributed to higher hydroxyl — Source: Keller, The Capão Topaz Deposit, G&G Spring 1983 (PDF text extracted locally), https://cms.gia.edu/dam/jcr:27ea72a5-0b0f-4630-b1f4-e3fd0ad21daa/The-Capao-Topaz-Deposit-Ouro-Preto-Minas-Gerais-Brazil.pdf. Sauer 1996 measured RI 1.630/1.638, birefringence 0.008 and SG 3.52–3.54 on Capão stones — Source: Sauer, Keller & McClure, An Update on Imperial Topaz from the Capão Mine, G&G Winter 1996 Vol 32 No 4 pp 232–241 (PDF), https://www.gia.edu/doc/An-Update-on-Imperial-Topaz-from-the-Capao-Mine-Minas-Gerais-Brazil.pdf
- Crystals are elongated with grooves along their length, so they are commonly cut as long ovals or pears — Sources: GIA Topaz Description, https://www.gia.edu/topaz-description; GIA Topaz Quality Factors, https://www.gia.edu/topaz-quality-factor
- Phenomena: no source opened documents a typical phenomenon for topaz. The JSON says "Not well documented".

## 2. Basics and color

- Topaz is allochromatic. Chromium causes natural pink, red and violet to purple; structural imperfections cause yellow, brown and blue. Colorless is plentiful; brown is common. Pinks and purples can rival fine fancy sapphires — Source: GIA Description
- Causes of color: imperial (orange) = yellow color center plus Cr3+; pink = Cr3+; blue = color centers of unknown structure — Source: Gemdat
- Sauer 1996: a 682 nm line related to chromium appears in heated pink and in pinkish purple stones. Keller 1983 (citing Webster 1975): a chromium band is usually visible only after "pinking" — Sources: Sauer 1996; Keller 1983
- Value order: red is the most sought after and under 0.5% of facet-grade material. Pink is next. Sherry ("precious topaz") is distinguished from citrine and smoky quartz. Golden and yellow topaz is more abundant and less valuable; brown is less valuable. Natural topaz is most often colorless; natural strong blue is "extremely rare" — Source: GIA Quality Factors
- Pink and red are most valuable, then orange and yellow; colorless is low value; blue is very inexpensive — Source: IGS info
- Rarest color: "vivid purplish pink". Color matters more than origin — Source: Topaz Buyer's Guide, GIA, https://gia.edu/topaz/buyers-guide
- Imperial topaz is medium reddish orange to orange-red, one of the most expensive colors, with commercial deposits only at Ouro Prêto. Sherry is yellowish brown or brownish yellow to orange — Source: GIA Description
- Many dealers require a reddish pleochroic color for "Imperial" — Sources: GIA Quality Factors; GIA Buyer's Guide; Collectible Gemstones: Imperial Topaz, Katerina Perez (L. Primo Lack, Nov 24, 2023), https://www.katerinaperez.com/articles/imperial-topaz
- There is "no official standard" for Imperial; some dealers use orange through red to purple, others only certain saturated shades — Source: GIA Buyer's Guide
- All Ouro Preto colors are traded as "Imperial": light yellow, orange-yellow, brownish orange, "salmon"/"peach", pink, reddish orange, orange-red, "sherry" red. The rarest is pinkish purple to purple. "Sherry" red is the most sought after and under 0.5% of cuttable material — Source: Sauer 1996
- Keller 1983: the most sought-after variety is "the deep, rich sherry to red topaz" known as imperial; for more than 200 years the only known source was a small district near Ouro Preto
- IGS: Imperial is "highly saturated medium, reddish orange" (info page). The IGS Buying Guide (updated June 19, 2025; paywalled, visible part only) says the term usually means very saturated reddish orange. "Precious topaz" now means rich yellow to medium peachy orange — Source: https://www.gemsociety.org/article/topaz-buying-guide/
- Blue trade names (all enhanced): Sky Blue = aqua blue; Swiss Blue = medium blue; London Blue = dark blue — Source: IGS info. Bonhams uses "Swiss" blue as a trade term (lot 2185)
- "Smoky topaz" (brown quartz) and "topaz quartz" (citrine) are misnomers — Source: GIA Buyer's Guide. Citrine was confused with topaz before modern gemology; citrine RI 1.544–1.553, SG 2.66, Mohs 7 — Source: Citrine, GIA, https://www.gia.edu/citrine
- Birthstone: GIA /topaz says precious topaz for November and blue topaz for December. GIA's December page (https://www.gia.edu/birthstones/december-birthstones) lists only tanzanite, turquoise and zircon. **Disagreement inside GIA.** GIA's November page (https://www.gia.edu/birthstones/november-birthstones) lists topaz and citrine. GIA Lore also says topaz is one of the US November birthstones
- Anniversary: blue topaz 4th, Imperial 23rd — Source: GIA /topaz. IGS Buying Guide also says blue topaz is the 4th anniversary gem (23rd: GIA only)

## 3. Localities

General
- GIA's 2000–2010 table lists topaz in Madagascar, Mozambique, Namibia, Nigeria, Afghanistan, China, India, Myanmar, Pakistan, Russia, Sri Lanka, Vietnam, Canada, the USA and Brazil, among others — Source: G&G Data Depository, Fall 2010 (PDF text extracted locally), https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf
- GIA's November page: Minas Gerais is "one of the most important sources"; northwestern Pakistan is known for pink topaz, especially from Ghundao Hill near Katlang. It also lists Namibia, Nigeria, Madagascar, Mexico, Myanmar, Sri Lanka, the USA and historic Russian localities
- IGS: Brazil is the main source

PAKISTAN: Khyber Pakhtunkhwa (Katlang)
- "Pink Topaz from Pakistan" by E. Gübelin, G. Graziani and A. H. Kazmi, G&G Fall 1986 Vol 22 No 3 (abstract page):
  - Pakistan "has begun producing fine gem-quality pink topaz"
  - The crystals, up to 3 cm long, lie in narrow calcite veins in a small hillock of recrystallized limestone north of Katlang
  - More than 70,000 ct of gem pink had been reported, with larger amounts of reddish brown, tan and colorless topaz
  - The color comes from trace elements, principally Cr3+
  - The RI, 2V, unit cell and density are influenced by OH replacing F
  - Brown, tan and colorless material may be improved by irradiation and heat
  
  — Source: https://www.gia.edu/gems-gemology/fall-1986-pink-topaz-gubelin. The full PDF was not found.
- M. Qasim Jan (University of Peshawar), "Topaz occurrence in Mardan, north-west Pakistan", *Mineralogical Magazine* 43(325):175–176, March 1979:
  - Topaz occurs near Katlang (34°24′N, 72°6′E) in Mardan district
  - It lies in calcite veins, sometimes with milky quartz, cutting calcareous rocks
  - The topaz is colorless, purple or pink; most crystals are broken
  - The topaz has high OH; the author proposes formation in place by hydrothermal activity
  
  — Source: Cambridge Core abstract, https://www.cambridge.org/core/journals/mineralogical-magazine/article/topaz-occurrence-in-mardan-northwest-pakistan/2F9AD556201E885BD91F063EE3E6331D
- GIA 2010 table, Pakistan: "North-West Frontier--Katlang: Ghundao Hill" — Source: GIA 2010 PDF
- Gemdat: Khyber Pakhtunkhwa, Mardan District, Katlang (Ghundao hill) — Source: Gemdat
- IGS: Mardan produces pink crystals at Ghundao Hill near Katlang; Pakistani pink gems over 5 ct are rare — Source: IGS info
- PGJDC lists the "rare pink Topaz of Katlang" (Mardan division, Khyber Pakhtunkhwa) — Source: Gemstone of Pakistan, Pakistan Gems and Jewellery Development Company, https://pgjdc.org/gnjdata.php?cId=61
- INP-WealthPK (Faiza Tehseen, June 3, 2023), quoting GSP and PMDC geologists and a miner, https://inp.net.pk/news-detail/inp-wealthpk/unique-topaz-of-pakistan-awaits-a-business-strategy:
  - Katlang topaz is mined near Katlang village from a hill called "Ghundao", in "sizeable quantities"
  - The pink is attributed to chromium
  - The mines are "still not fully explored and quantified"
- Hughes (Pala): fine pink topaz also comes from the Katlang area — Source: Pala buying guide
- Wikipedia "Katlang": the topaz section is tagged "AI-retrieved source" — NOT USED, https://en.wikipedia.org/wiki/Katlang
- Sauer 1996 cites Hoover (1992) and Webster (1994) for the 682 nm chromium line in natural-color pink topaz from Pakistan

PAKISTAN: Gilgit-Baltistan
- GIA 2010 table, Gilgit-Baltistan:
  - Basha Valley: Sibiri
  - Braldu Valley: Apo Ali Gun, Baha, Chhappu, Dassu, Goiyngo, Foljo, Gone, Nyet, Nyet Bruk, Teston
  - Hunza Valley: Hassanabad
  - Indus Valley: Baluchi, Chhamachhu, Drot, Ishkapul, Kaotoonery, Khargulook, Sabsar, Saischais, Sassi, Shengus
  - Shigar Valley: Haiderabad, Mungo, Yuno
  
  References: Blauwet 2004; Hammer & Muhammad 2004; Blauwet & Muhammad 2004; Einfalt 2002; Hammer 2004c; Morteani & Voropaev 2007 — Source: GIA 2010 PDF
- Gemdat, Gilgit-Baltistan:
  - Astore District: Drot Valley, Bulochi
  - Gilgit District: Gilgit, Ishkapal, Sassi
  - Roundu District, Haramosh Mts.: Chamachhu, Chamachhu Pegmatites, Sabsar, Shengus
  - Shigar District, Braldu Valley: Apo Ali Gun, Baha, Chhappu, Foljo, Goyungo, Nyet, Nyet Bruk
  - Shigar Valley: Mungo and Yuno high mines
  
  — Source: Gemdat
- PGJDC:
  - "topaz (golden and white)" from Gilgit, Hunza and Shigar
  - Topaz from Shengus, Stak Nala and Tormiq Nala on the Skardu road
  - Topaz from Childee, Kashmal and Yuno
  - "Golden Topaz" from Hyderabad, Testun, Dassu, Net Tahirabad and Goyungo
  - Topaz from Appu Aligund, Fuljo, Braldu, Bashu and Karma
  
  — Source: PGJDC
- Shigar Valley: very light brown topaz crystals up to about 2 cm with orange microlite octahedra up to about 1.5 mm (Raman-confirmed); an 8.69 ct faceted stone; sold in Tucson in 2018; microlite is typical of highly developed lithium pegmatites — Source: J. Hyršl, Micro-World, G&G Summer 2018, https://www.gia.edu/gems-gemology/summer-2018-microworld-microlite-crystals-in-topaz-from-pakistan
- INP 2023 (quoting Yasir Shaheen Khalil, GSP): topaz-bearing pegmatites at Bulechi, Gone and Shingus near Dassu in Skardu; Pakistani colors range from colorless to slightly yellow and deep sherry
- Not established: mine elevations, production figures, a "best source" claim, or any Pakistan price.

Brazil
- Ouro Preto:
  - Topaz has been known there for more than 200 years; discovery announced publicly in 1768
  - About 120 km² of deposits; main sites Capão (formerly Capão do Lana) and Vermelhão (Saramenha)
  - Topaz lies in kaolinite veins in weathered "brown terrain"
  - Only 1–2% of recovered material is facet quality; about 66,000 ct of cut Imperial topaz was estimated for 1995
  - Capão produced up to 50% of Ouro Preto Imperial at the time
  
  — Source: Sauer 1996. (Not used in the guide: the Capão elevation of about 1,200 m and the 1995 production estimate.)
- Keller 1983: earliest reference 1751 ("Brazilian rubies"); official discovery 1768, celebrated by the court in Lisbon
- Keller 1983: Capão do Lana was recognized as the first producer of imperial topaz; LA County Museum holds a 27 cm crystal, reputedly the largest imperial crystal
- GIA 2016: the Imperial Flame rough was "old production"; the Kreis family said there was currently no large-scale mining in the area, though mining was extensive in the mid-1990s
- GIA 2010 Brazil: Minas Gerais (Caraí, Itinga, Medina, Nova Era; Ouro Preto: Antônio Pereira, Boa Vista, Capão, Dom Bosco, Vermelhão; Padre Paraíso-Catuji: Marambaia; Pedra Azul, Virgem da Lapa); Rondônia (Massangana River) — Source: GIA 2010 PDF
- Gemdat Brazil: Bahia, Espírito Santo, Minas Gerais (Caraí/Ponto do Marambaia, Ouro Preto, Antônio Pereira, Rodrigo Silva, Capão do Lana, Saramenha/Vermelhão, Pedra Azul/Medina, Virgem da Lapa/Xanda), Rondônia (Massangana)
- IGS: Minas Gerais produces yellow to orange, colorless and pale yellow crystals, and pale blue material. Ouro Preto orange crystals contain Cr
- GIA /topaz: a transparent Minas Gerais crystal of about 271 kg (596 lb)

Russia
- The Urals were topaz's leading source in the nineteenth century; the name "imperial topaz" originated there to honor the czar; ownership was restricted to the royal family — Source: GIA Lore, https://www.gia.edu/topaz-history-lore
- GIA 2010: Middle Urals (Alabashka), Southern Urals (Plast: Kamenka and Sanarka Rivers), Transbaikalia (Sherlova Gora)
- Gemdat: Chelyabinsk (Plast, Sanarka River), Sverdlovsk (Murzinka, Alabashka, Mokrusha), Zabaykalsky (Malkhan, Sherlova Gora)
- IGS: Urals produce blue crystals and some green and magenta; Sanarka produces pink

Sri Lanka
- GIA 2010: Central (Elahera, Nawalapitiya, Polonnaruwa, Rattota), Sabaragamuwa (Balangoda, Ratnapura)
- Gemdat: Matale (Rattota), Ratnapura District (Balangoda, Ratnapura, gem gravels)
- IGS: colorless, yellow and blue gemmy masses from gem gravels

Nigeria
- GIA 2010: Bauchi (Magama), Plateau (Bomo), Nassarawa (Shabu). IGS: Jos, blue crystals and some white

United States
- Texas, from "Topaz from Mason County, Texas" (Bassoo et al.), G&G Winter 2023, https://www.gia.edu/gems-gemology/winter-2023-texas-topaz:
  - NYF pegmatites tied to granites of the Llano Uplift; mostly recovered from alluvial drainages
  - Of 83 samples, 47% were colorless, 50% blue and 3% yellowish brown
  - The legislature adopted Mason County blue topaz as the state gem in 1969
  - Stones up to about 6,800 ct have been found
  - About 10% of the material is facet grade
  
  GIA /topaz: blue Texas topaz adopted as state gem in 1969; a 925 ct crystal sat on the governor's desk and is now at UT Austin (B0344). Texas Highways, statesymbolsusa and netstate add House Concurrent Resolution No. 12, March 26, 1969 (snippet only, not opened)
- Utah:
  - IGS: Thomas Range, Utah, sherry terminated crystals in rhyolite
  - Gemdat: Utah, Juab County, Detroit Mining District
  - Wikipedia Topaz Mountain: Thomas Range, Juab County; rhyolite cavities; naturally amber; fades in sun; cites an archived Utah Geological Survey page; https://en.wikipedia.org/wiki/Topaz_Mountain
  - A GSA abstract on rapid fading (snippet only, not opened)
- California and Colorado: GIA 2010 lists California (San Diego, Ramona: Little Three) and Colorado (Park, Topaz Mountain). Gemdat lists Little Three Mine, Ramona; Park County, Topaz Mountain Gem Mine; and also Maine and Montana
- IGS: Texas colorless and blue; Pike's Peak, Colorado blue in granitic rocks

Mexico
- IGS: San Luis Potosí produces brownish to sherry crystals and some colorless and yellowish
- "The Topazes of San Luis Potosí", Mineralogical and Geological Museum, Harvard University (via Google Arts & Culture), https://artsandculture.google.com/story/TAWBfni-c5c6JQ:
  - Topaz grows in fluorine-rich rhyolites similar to Utah's
  - Three areas: Cerro El Gato, Cerro Silva and Cerro El Lobo
  - Colors golden yellow, orange, red, pink to brown
  - Rare crystals up to 15 cm
  - Colorless forms above 500 °C; amber below
- GIA November page lists Mexico among sources

Others (GIA 2010 + GIA November page)
- Madagascar: Antananarivo (Faratsiho), Antsiranana (Andapa), Fianarantsoa (Ambositra, Ilakaka, Isahara)
- Namibia: Erongo, Klein Spitzkoppe
- Myanmar: Mandalay (Kume, Mogok: Sakhangyi)
- Mozambique, China, India, Vietnam and Canada also appear in GIA 2010, but are not in the table
- Ukraine (Volyn: heliodor and bicolor topaz): GIA /topaz only — left out
- Afghanistan (Nuristan, Paprook): GIA 2010 only — left out

## 4. Treatments

- Irradiation (gamma, high-energy electrons or neutrons) turns colorless topaz yellow to brown; heating usually follows to give blue, which is "stable to light". No routine gemological test can definitively tell natural from treated color — Source: K. Nassau, "Altering the Color of Topaz", G&G Spring 1985 (abstract), https://www.gia.edu/articles/spring-1985-topaz-color-nassau
- Strong blue topaz is common because of radiation plus heat; it became a mass-market gem in the 1970s; it first sold at $20–40/ct, then fell to a few dollars or less at wholesale — Source: GIA Quality Factors
- Blue is "hardly ever natural" and almost always caused by treatment — Source: GIA Description
- The two-step method (irradiate to brown, then heat to stable blue) was discovered in the 1960s; it gives a stable blue that cannot be told from natural blue — Source: IGS info (and IGS search snippet)
- Most blue colors come from irradiation followed by heating; irradiation can also make yellow, orange, red, brown, pink and green, which may fade in sunlight; coatings are used; some surface treatments come off only with acids — Source: Gemdat
- Methods, from JCK, "GIA presents paper on blue topaz issue" (Robert Weldon, Aug 22, 2007), https://www.jckonline.com/editorial-article/gia-presents-paper-on-blue-topaz-issue/:
  - Linac electrons turn colorless topaz yellowish brown, and it must be heated to blue; electrons can leave residual radioactivity
  - Reactor neutrons give the most intense colors, with no heating needed, but can leave substantial residual radioactivity
  - Gamma (Co-60/Cs-137) leaves no residual radioactivity but gives less intense color
  - Linac stones may cool in about two weeks; reactor stones in rare cases stay radioactive for years
  - Geiger counters cannot identify radioisotopes; gamma spectroscopy can
  - Irradiated topaz was an estimated 8% of the U.S. colored-stone wholesale business (2007) — not used
- Neutron-treated samples contained 134Cs, 182Ta, 46Sc and/or 160Tb; most were safe at the first measurement, 95 days after irradiation; some need quarantine for several years — Source: Zhang, Lu, Chen et al., G&G Winter 2011 (abstract), https://www.gia.edu/gems-gemology/winter-2011-topaz-radioactive-zhang
- Gemstone irradiation (Wikipedia), https://en.wikipedia.org/wiki/Gemstone_irradiation:
  - Dark blue, including London Blue and American Super Blue, from neutrons; lighter sky blue often from electrons; Swiss from a combination (citing JCK 1990)
  - Limits from 37 to 100 Bq/g depending on country — not used
  - About 30 million carats irradiated yearly as of 1988, citing Ashbaugh — not used
- NRC Backgrounder on Irradiated Gemstones (fact sheet dated March 2024, page reviewed Aug 27, 2026), https://www.nrc.gov/regulations-legislation/fact-sheets-brochures/backgrounder-on-irradiated-gemstones:
  - Treatment uses a reactor (neutrons), an accelerator (electrons) or gamma
  - Topaz is the most commonly treated stone
  - Reactor and accelerator treatment can make stones slightly radioactive; gamma does not
  - The initial distribution needs a license; stones are typically set aside a couple of months, then surveyed
  - Once exempt, later sellers and consumers need no license
  - NRC has "no reason to believe that wearing irradiated gemstones can be harmful"
  - A six-carat blue topaz at the maximum level gave about 0.03 millirem in the first year
- NRC Generic Letter 88-04 (Feb 23, 1988), https://www.nrc.gov/reading-rm/doc-collections/gen-comm/gen-letters/1988/gl88004.html:
  - 10 CFR 30.14 bars byproduct material in products for unlicensed persons unless the distributor holds a 32.11 license
  - Interim 32.11 licenses are available for neutron-irradiated gems, especially topaz, with 30.70 limits
  - "Only the initial distributor in the United States must be licensed"
  - Licenses cover cut, finished gems only
- National Jeweler, "Rocks On: With blue hues hot, topaz stays popular" (Brecken Branstrator, May 21, 2015), https://www.nationaljeweler.com/articles/8782-rocks-on-with-blue-hues-hot-topaz-stays-popular:
  - London and Swiss blue are the most expensive blues because their treatment takes much longer; sky blue may take only a few weeks; sky blue costs less, and white costs less still
  - NRC rules reduced the ease of importing blue topaz
  - White topaz rough rose more than fivefold in 3–5 years (dealer quote)
- Heating pink (Ouro Preto):
  - Sauer 1996: heating at about 565 °C (1050 °F) removes the yellow color center to give "peach" or pink; pink is stable to light and further heat
  - Sauer 1996: heated pink showed stronger short-wave fluorescence (preliminary); most topaz is unsuitable for heating because liquid inclusions can crack it
  - Keller 1983: "pinking" at 450–500 °C; reddish stones "commonly produced artificially"; GIA's Manson found the stability may vary
  - IGS: heating yellow, orange or brown to pink or red is "common, stable, and undetectable"
- Gamma "imperial color" fades: Nassau (1974) gave 17 of 31 yellow topazes a brownish "imperial color" by gamma irradiation, which faded with gentle heat (about 200 °C) or one to two days of daylight; dealers in Rio expose a sample from each parcel in a window for a day or two before buying — Source: Keller 1983
- Coatings:
  - Mystic topaz uses a vapor-deposited multicolor coating that "can easily be scratched" and can be detected by immersion — Source: IGS info
  - The coating process works by vacuum evaporation of metals (gold, copper and aluminum named), up to about 1–2 µm thick — Source: How Does Vapor Deposition Create Mystic Topaz and Aqua Aura Quartz?, IGS (updated Dec 4, 2023), https://www.gemsociety.org/article/how-does-vapor-deposition-create-mystic-topaz-and-aqua-aura-quartz/
  - Surface-treated topaz is a viable alternative to irradiated topaz; coating and diffusion are two different mechanisms limited to the near-surface — Source: G&G Summer 2008 (abstract), https://www.gia.edu/articles/summer-2008-coloring-topaz-coating-diffusion-gabasch
  - Coated topaz handles daily wear, but abrasive cleaners and buffing wheels remove the coating; use mild soap — Sources: GIA Care; GIA November
  - Azotic: retailer pages only (snippet only, not opened) — not used
- IGS: some Mexican material darkens with irradiation but fades in sunlight — single source, not used in the JSON

## 5. Imitations and look-alikes

- Citrine and smoky quartz: GIA Description; GIA Quality; GIA Buyer's Guide; GIA Citrine (RI and SG above)
- Aquamarine: RI 1.577–1.583, SG 2.72 — Source: GIA Aquamarine, https://www.gia.edu/aquamarine. Aquamarine "competes with treated blue topaz", but fine aquamarine "sells for far more" — Source: GIA Aquamarine Quality Factors, https://www.gia.edu/aquamarine-quality-factor
- Coated colorless topaz: IGS info; GIA 2008; GIA November
- Synthetic topaz: no source opened. Glass imitations: no topaz-specific source opened.

## 6. Quality and buying

- GIA Quality:
  - Faceted topaz is often free of visible inclusions, especially blue, colorless and yellow
  - Emerald cuts suit strongly colored rough
  - Small topaz is inexpensive, and prices rise above 10×8 mm
  - Blue topaz price is driven by price-led buying
- GIA Buyer's Guide:
  - Imperial price per carat "rises dramatically" with size; blue "rises very little"
  - Imperial and pink may show inclusions and still be valuable
  - GIA identifies but does not grade topaz
- Hughes (Pala): fine pinks and reds over 5 ct are scarce; fine oranges over 20 ct are rare
- IGS: color has the greatest impact; prong pressure on the cleavage plane is a risk; protective settings help

## 7. Care

- GIA Care:
  - Warm soapy water works best; avoid steam and ultrasonic cleaning
  - High heat or sudden temperature changes can cause breaks
  - Topaz is "affected only very slightly by chemicals"
  - Prolonged heat or sunlight may fade yellow-to-brown, reddish brown or dark brown topaz
  - Valuable stones belong in protective settings, or in pendants and pins
- GIA November: the same points, plus "poor toughness"
- IGS: avoid ultrasonic and steam; clean with a soft brush, mild detergent and warm water
- Hughes (Pala): avoid ultrasonic, steamers, heat, acids and rapid temperature change

## 8. Folklore and history

- GIA Lore:
  - The name most likely comes from Topazios, the Greek name for Zabargad island in the Red Sea, which yielded peridot, not topaz; some trace it to the Sanskrit "topas"/"tapaz" (fire)
  - FOLKLORE: the Greeks believed it gave strength; Renaissance Europeans believed it broke spells and dispelled anger; in India, worn above the heart, it was believed to assure long life, beauty and intelligence
  - The 97.45 ct "Blaze" Imperial topaz is at the Field Museum
- GIA November: two name stories for "Imperial", Russian royal reservation or an 1881 gift to Pedro II
- Keller 1983: a 129 ct Imperial at the Smithsonian; a 71 ct red Imperial at AMNH; a 57.35 ct stone seen at Tucson in 1983
- GIA 2016: the Imperial Flame, 332.24 ct, carved by Alexander Kreis from a 615 ct crystal, 54% yield
- GIA /topaz: the 271 kg crystal; the 925 ct Texas crystal
- IGS only, NOT used in the JSON:
  - Brazilian Princess, 21,327 ct (said to be the largest faceted gem)
  - A 12,555 ct topaz at the Smithsonian
  - A roughly 79 ct Russian pink, said to be the largest known pink
- American Golden Topaz 22,892.5 ct: Wikipedia, blogs and HyperPhysics only (snippet only, not opened) — NOT used

## 9. Prices (all opened unless marked)

- GIA Quality: treated blue started at $20–40/ct; oversupply dropped wholesale to "a few dollars or less per carat"
- GemSelect (dealer; no date), https://www.gemselect.com/other-info/how-much-is-topaz-worth-today.php: everyday blue $6–50/ct; Imperial $100–1,800/ct "in outstanding pieces"; pink/rose $100–700/ct (retail or wholesale not stated)
- Rock Chasing (blog, updated Jan 18, 2026; no price source cited), https://rockchasing.com/how-much-is-topaz-worth/: Imperial $100–1,800; pink $100–700; mystic $10–600; yellow $8–150; sherry $6–60; blue $6–50; colorless $5–30. **The figures match GemSelect, so they are not independent.**
- Katerina Perez, Nov 24, 2023: Imperial "two hundred to two thousand dollars per carat", no source named
- Pala/Hughes (undated): rich orange over 10 ct more than $1,000/ct; rich pink or red up to $3,500/ct retail; blue about $25/ct at ring sizes; colorless under $8/ct
- Bonhams (prices include buyer's premium):
  - Lot 1047, sale 22730 (Los Angeles, May 19, 2015): pair of Brazilian pink topaz, 5.80 + 5.91 = 11.70 ct, $15,000 (about $1,282/ct). Treatment not stated
  - Lot 1224, sale 23397 (May 17, 2016): 8.61 ct Brazilian "precious pink", $16,250 (about $1,887/ct). Treatment not stated
  - Lot 156, sale 26735 (March 2021): 12.8 ct Brazilian "whiskey or reddish sherry", $612 (about $48/ct)
  - Lot 1204, sale 26879 (Sept–Oct 2021): 1.39 ct "Pink Imperial Topaz", $127.50 (about $92/ct), origin not stated
  - Lot 2185, sale 26151 (Nov 2020): 143.99 ct Brazilian "Swiss" blue pear, $2,550 (about $17.70/ct)
  - Lot 1209, sale 18252 (New York, May 27, 2010): Ouro Preto Imperial, a 26.88 g crystal plus a 21.1 ct cut stone, $10,370 together
  - Lot 64, sale 27689 (London, Sept 21, 2022): ring with a 37.16 ct natural Imperial topaz (Gem & Pearl Laboratory report), £21,675. Mounted, so not converted to a per-carat figure
  - Lot 76, sale 22512 (Nov 2015): H. Stern ring, 9.23 ct imperial, estimate $7,000–9,000, result not shown
- AltGems, Farmonaut, eBay, 1stdibs and mineralauctions: snippet only, not opened — not used
- No Pakistan price data found. INP 2023 gives none. PGJDC gives none.

---

## Sources list

| # | Title | Publisher | URL | Accessed | Page date |
|---|---|---|---|---|---|
| 1 | Topaz (Gem Encyclopedia) | GIA | https://www.gia.edu/topaz | 2026-11-06 | n/a |
| 2 | Topaz Description | GIA | https://www.gia.edu/topaz-description | 2026-11-06 | n/a |
| 3 | Topaz Quality Factors | GIA | https://www.gia.edu/topaz-quality-factor | 2026-11-06 | n/a |
| 4 | Topaz History and Lore | GIA | https://www.gia.edu/topaz-history-lore | 2026-11-06 | n/a |
| 5 | Topaz Care and Cleaning Guide | GIA | https://www.gia.edu/topaz-care-cleaning | 2026-11-06 | n/a |
| 6 | Topaz Buyer's Guide | GIA | https://gia.edu/topaz/buyers-guide | 2026-11-06 | n/a |
| 7 | November Birthstones | GIA | https://www.gia.edu/birthstones/november-birthstones | 2026-11-06 | n/a |
| 8 | December Birthstones | GIA | https://www.gia.edu/birthstones/december-birthstones | 2026-11-06 | n/a |
| 9 | Aquamarine; Aquamarine Quality Factors | GIA | https://www.gia.edu/aquamarine ; https://www.gia.edu/aquamarine-quality-factor | 2026-11-06 | n/a |
| 10 | Citrine | GIA | https://www.gia.edu/citrine | 2026-11-06 | n/a |
| 11 | Pink Topaz from Pakistan (Gübelin, Graziani, Kazmi), abstract | GIA, G&G | https://www.gia.edu/gems-gemology/fall-1986-pink-topaz-gubelin | 2026-11-06 | Fall 1986 |
| 12 | Topaz occurrence in Mardan, north-west Pakistan (M. Q. Jan), abstract | Mineralogical Magazine / Cambridge Core | https://www.cambridge.org/core/journals/mineralogical-magazine/article/topaz-occurrence-in-mardan-northwest-pakistan/2F9AD556201E885BD91F063EE3E6331D | 2026-11-06 | March 1979 |
| 13 | The Capão Topaz Deposit (Keller), PDF | GIA, G&G | https://cms.gia.edu/dam/jcr:27ea72a5-0b0f-4630-b1f4-e3fd0ad21daa/The-Capao-Topaz-Deposit-Ouro-Preto-Minas-Gerais-Brazil.pdf | 2026-11-06 | Spring 1983 |
| 14 | An Update on Imperial Topaz from the Capão Mine (Sauer, Keller, McClure), PDF | GIA, G&G | https://www.gia.edu/doc/An-Update-on-Imperial-Topaz-from-the-Capao-Mine-Minas-Gerais-Brazil.pdf | 2026-11-06 | Winter 1996 |
| 15 | GNI: "Imperial Flame" topaz sculpture | GIA, G&G | https://www.gia.edu/gems-gemology/spring-2016-gemnews-imperial-flame-topaz-sculpture | 2026-11-06 | Spring 2016 |
| 16 | Altering the Color of Topaz (Nassau), abstract | GIA, G&G | https://www.gia.edu/articles/spring-1985-topaz-color-nassau | 2026-11-06 | Spring 1985 |
| 17 | Radioactive decay pattern of neutron-irradiated blue topaz (Zhang et al.), abstract | GIA, G&G | https://www.gia.edu/gems-gemology/winter-2011-topaz-radioactive-zhang | 2026-11-06 | Winter 2011 |
| 18 | Coloring of topaz by coating and diffusion processes, abstract | GIA, G&G | https://www.gia.edu/articles/summer-2008-coloring-topaz-coating-diffusion-gabasch | 2026-11-06 | Summer 2008 |
| 19 | Topaz from Mason County, Texas (Bassoo et al.) | GIA, G&G | https://www.gia.edu/gems-gemology/winter-2023-texas-topaz | 2026-11-06 | Winter 2023 |
| 20 | Micro-World: microlite in topaz from Pakistan (Hyršl) | GIA, G&G | https://www.gia.edu/gems-gemology/summer-2018-microworld-microlite-crystals-in-topaz-from-pakistan | 2026-11-06 | Summer 2018 |
| 21 | Diamond and colored stone localities 2000–2010 (PDF) | GIA, G&G | https://www.gia.edu/doc/Fall-2010-Gems-Gemology-Diamond-Colored-Stone-Localities.pdf | 2026-11-06 | Fall 2010 |
| 22 | Topaz | Gemdat.org | https://www.gemdat.org/gem-3996.html | 2026-11-06 | n/a |
| 23 | Topaz Mineral Data | Webmineral | http://webmineral.com/data/Topaz.shtml | 2026-11-06 | n/a |
| 24 | Topaz Gem, Price, and Jewelry Information | IGS | https://www.gemsociety.org/article/topaz-jewelry-and-gemstone-information/ | 2026-11-06 | updated 2024-06-18 |
| 25 | Topaz Buying Guide (paywalled, partial) | IGS | https://www.gemsociety.org/article/topaz-buying-guide/ | 2026-11-06 | updated 2025-06-19 |
| 26 | How Does Vapor Deposition Create Mystic Topaz… | IGS | https://www.gemsociety.org/article/how-does-vapor-deposition-create-mystic-topaz-and-aqua-aura-quartz/ | 2026-11-06 | updated 2023-12-04 |
| 27 | Gemstone of Pakistan | PGJDC (Ministry of Industries and Production) | https://pgjdc.org/gnjdata.php?cId=61 | 2026-11-06 | n/a |
| 28 | Unique topaz of Pakistan awaits a business strategy | INP-WealthPK | https://inp.net.pk/news-detail/inp-wealthpk/unique-topaz-of-pakistan-awaits-a-business-strategy | 2026-11-06 | 2023-06-03 |
| 29 | Backgrounder on Irradiated Gemstones | U.S. NRC | https://www.nrc.gov/regulations-legislation/fact-sheets-brochures/backgrounder-on-irradiated-gemstones | 2026-11-06 | March 2024; reviewed 2026-08-27 |
| 30 | Generic Letter 88-04 | U.S. NRC | https://www.nrc.gov/reading-rm/doc-collections/gen-comm/gen-letters/1988/gl88004.html | 2026-11-06 | 1988-02-23 |
| 31 | GIA presents paper on blue topaz issue | JCK | https://www.jckonline.com/editorial-article/gia-presents-paper-on-blue-topaz-issue/ | 2026-11-06 | 2007-08-22 |
| 32 | Rocks On: With blue hues hot, topaz stays popular | National Jeweler | https://www.nationaljeweler.com/articles/8782-rocks-on-with-blue-hues-hot-topaz-stays-popular | 2026-11-06 | 2015-05-21 |
| 33 | Gemstone irradiation | Wikipedia | https://en.wikipedia.org/wiki/Gemstone_irradiation | 2026-11-06 | n/a |
| 34 | Topaz Mountain | Wikipedia | https://en.wikipedia.org/wiki/Topaz_Mountain | 2026-11-06 | n/a |
| 35 | The Topazes of San Luis Potosí | Harvard MGMH via Google Arts & Culture | https://artsandculture.google.com/story/TAWBfni-c5c6JQ | 2026-11-06 | text 2021 |
| 36 | Imperial Topaz from Brazil + buying guide (Bancroft; Hughes) | Pala International | https://palagems.com/topaz-buyers-guide | 2026-11-06 | undated (1984 excerpt) |
| 37 | Collectible Gemstones: Imperial Topaz | Katerina Perez | https://www.katerinaperez.com/articles/imperial-topaz | 2026-11-06 | 2023-11-24 |
| 38 | How Much Is Topaz Worth Today? | GemSelect (dealer) | https://www.gemselect.com/other-info/how-much-is-topaz-worth-today.php | 2026-11-06 | n/a |
| 39 | The Value of Topaz in 2026 by Color | Rock Chasing (blog) | https://rockchasing.com/how-much-is-topaz-worth/ | 2026-11-06 | updated 2026-01-18 |
| 40 | Bonhams lot 1209, sale 18252 | Bonhams | https://www.bonhams.com/auction/18252/lot/1209/imperial-topaz-rough-and-cut | 2026-11-06 | 2010-05-27 |
| 41 | Bonhams lot 1047, sale 22730 | Bonhams | https://www.bonhams.com/auction/22730/lot/1047/pair-of-precious-pink-topaz/ | 2026-11-06 | 2015-05-19 |
| 42 | Bonhams lot 1224, sale 23397 | Bonhams | https://www.bonhams.com/auction/23397/lot/1224/precious-pink-topaz/ | 2026-11-06 | 2016-05-17 |
| 43 | Bonhams lot 2185, sale 26151 | Bonhams | https://www.bonhams.com/auction/26151/lot/2185/blue-topaz-a-member-of-the-100-carats-club/ | 2026-11-06 | Nov 2020 |
| 44 | Bonhams lots 156 (26735) and 1204 (26879) | Bonhams | https://www.bonhams.com/auction/26735/lot/156/sherry-topaz/ ; https://www.bonhams.com/auction/26879/lot/1204/pink-imperial-topaz/ | 2026-11-06 | 2021 |
| 45 | Bonhams lot 64, sale 27689; lot 76, sale 22512 | Bonhams | https://www.bonhams.com/auction/27689/lot/64/imperial-topaz-ring-first-half-of-the-20th-century/ ; https://www.bonhams.com/auction/22512/lot/76/an-imperial-topaz-and-diamond-ring-h-stern/ | 2026-11-06 | 2022; 2015 |
| 46 | Katlang (checked, not used) | Wikipedia | https://en.wikipedia.org/wiki/Katlang | 2026-11-06 | n/a |
| 47 | Wikipedia geography infoboxes (map coordinates) | Wikipedia | Khyber_Pakhtunkhwa; Geography_of_Russia; Geography_of_Sri_Lanka; Geography_of_the_United_States; Geography_of_Mexico | 2026-11-06 | n/a |

## Gaps / could not verify

1. **Full text of Gübelin et al. 1986**: only the abstract was opened, and no PDF was found. Numerical properties of Katlang pink, its inclusions, and whether it is ever heated are not documented here. Spengler 1985 (*J. Gemmology*) on the Katlang mine appears in a snippet only.
2. **Current Katlang activity and output**: INP 2023 says the mines are not fully explored. No GSP or PGJDC production data was found.
3. **Gilgit-Baltistan topaz colors and quality**: the sources list localities, but say little about color, beyond PGJDC's "golden and white", GIA 2018's light brown Shigar crystals, and GSP (via INP) on colorless to sherry. No famous Pakistani topaz specimen or auction result was found.
4. **NRC**: the current fact sheet and IN 90-62 were blocked. The text of 10 CFR 30.15, 32.11 and 30.70 was not opened, so no numeric limits are given.
5. **Treatment shade recipes** (Sky, Swiss, London): no laboratory primary text was opened. The JCK 2007 report, National Jeweler 2015 and Wikipedia (citing JCK 1990) support only general statements.
6. **Prices**: no free trade price guide exists (GemGuide and the IGS price table are paywalled). There is no wholesale Imperial or pink data. Auction data comes from one house (Bonhams), and treatment is not stated on its pink lots.
7. **Imperial definition**: there is no industry standard (GIA says so). CIBJO and AGTA wording was not opened.
8. **Synthetic topaz and glass imitations**: no source opened.
9. **Gem-A, SSEF, Gübelin Gem Lab, GRS, Lotus**: no topaz pages found or opened.
10. **Utah Geological Survey and Smithsonian pages**: blocked (403). Utah rests on IGS, Gemdat and Wikipedia.
11. **December birthstone**: GIA's two pages disagree, and there is no third authoritative source.

## Lead's check (6 November 2026)

Re-opened GIA G&G Fall 1986 (Gübelin, Graziani, Kazmi: Katlang pink topaz, chromium, crystals to 3 cm, more than 70,000 ct reported), Katerina Perez 2023 (US$200–2,000/ct by color), Pala/Hughes (prices from a 1984 book, undated) and Bonhams lot 1224 (8.61 ct pink, US$16,250 with premium, May 2016) — confirmed. The Imperial row no longer cites the 2022 ring lot or the 2010 mixed rough-and-cut lot: jewelry and mixed lots cannot give a per-carat price.
