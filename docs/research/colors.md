# BALTORO color system research

Researched and links accessed: 2026-11-05. Data file: `docs/research/colors.json`.

## Short version

- 114 shades in 14 families. 81 have a lab, GIA or Gem-A source. 33 rest only on dealers, forums, trade press or IGS and are marked weak.
- 11 terms are marked lab-only.
- 119 taxonomy nodes have a color entry. 9 are left empty because no source gives a range.
- Key finding: the LMHC defines padparadscha, Paraíba, cobalt spinel, tanzanite, alexandrite and color-change. It does **not** publish a sheet for pigeon's blood, royal blue or cornflower. Those belong to single labs, and the labs disagree.

## Method

1. Read `src/seed/taxonomy-data.json` and used its slugs. Skipped the children of `mineral-specimens`.
2. Read LMHC sheets, then lab pages (SSEF, Gübelin, GRS, GIT, Lotus), then GIA description and quality pages, then Gem-A.
3. Used IGS, dealers, forums and trade press only to fill gaps, and marked those shades `weak: true`.
4. Kept a name only if a source used it for a gem. Names that could not be verified are listed under "Not included".
5. Hex values are display choices by me. They are not claims about any stone. Lab terms in particular cannot be shown accurately on screen; Lotus and LMHC both say so.

**How pages were read.** Web pages went through a tool that summarizes each page. So for most pages I read a summary and not the raw text. The LMHC sheets and the Hong Kong lecture notice are the exception: I read those PDFs directly. Please treat single-word claims from summarized pages accordingly.

## How gem color is described

Color has three parts: **hue** (the color itself), **tone** (how light or dark) and **saturation** (how strong). This is the system attributed to GIA. GIA quality pages use the same tone and saturation words, and Lotus reports use tone and saturation scales.

**Tone, as attributed to GIA** (open textbook, not a GIA chart): a 0 to 10 scale, with 0 colorless and 10 black. Only 2 to 8 are used: very light, light, medium light, medium, medium dark, dark, very dark.

**Saturation, as attributed to GIA** (same source): 1 grayish or brownish, 2 slightly so, 3 very slightly so, 4 moderately strong, 5 strong, 6 vivid. Cool hues read gray and warm hues read brown at the low end.

**Lotus** reports use five tone steps and five saturation steps, from pastel to vivid. The page does not name the steps in text.

**LMHC** requires a color line on every report, for example "blue", possibly with Munsell units. It does not set a tone or saturation scale in the sheets read.

**BALTORO scales** in the JSON are a deliberate simplification, three steps each:

| Tone | Maps to | | Saturation | Maps to |
|---|---|---|---|---|
| Light | very light, light, medium light | | Soft | the three grayish or brownish steps, and pastel |
| Medium | medium | | Moderate | moderately strong |
| Dark | medium dark, dark, very dark | | Vivid | strong, vivid |

"Soft" is a BALTORO word, not a GIA grade.

**Secondary hues:** bluish, greenish, yellowish, orangy, reddish, purplish, violetish, pinkish, brownish, grayish. GIA spells it "orangy"; LMHC and Gübelin spell it "orangey".

**Color distribution.** Even means no visible zones; GIA asks for this in emerald. Zoned means visible areas of different color. Bi-color and tri-color mean two or three colors. Parti-color means two or more colors in zones. Banded fits onyx and agate, per Gem-A.

**Phenomena** (own words, from GIA unless noted):

- Star (asterism): crossing bands of light that form a star, usually 4 to 12 rays.
- Cat's-eye (chatoyancy): one narrow band of light that moves across a cabochon, from parallel inclusions.
- Play-of-color: shifting spectral flashes in precious opal, from diffraction.
- Adularescence: a soft, moving moonlight sheen in moonstone.
- Aventurescence: glitter from flat reflective inclusions, as in Oregon sunstone.
- Labradorescence: strong colored flashes in labradorite.
- Schiller: a sudden flash from oriented platy inclusions or layers. GIA says sunstone enthusiasts use it for sunstone's reflective inclusions.
- Iridescence: rainbow color from light interfering in very fine layers. An umbrella term.
- Opalescence: a milky haze from scattering. Sometimes misused for play-of-color.
- Color change: see the LMHC definition below. GIA's 2025 phenomena review does not treat it as a category.

Not in the JSON: overtone and orient (pearl only; pearls are not in the taxonomy) and peristerescence, diasterism and epiasterism (too specialized for a filter).

## Lab terms

The LMHC gemstones index lists a general report sheet, 16 numbered sheets and one pearl sheet. Its homepage text still says 13 sheets. Those that define color or color-variety terms: #4 padparadscha, #6 Paraíba, #9 color-change and alexandrite, #14 cobalt spinel, #15 tanzanite. No sheet is titled for pigeon's blood, royal blue, cornflower, Kashmir-type, Burma-type or Muzo green. I read sheets 0, 4, 6, 9, 14 and 15 in full; the others only by title. LMHC members named on the sheets: CGL, CISGEM, DSEF, GIA, GIT, Gübelin, SSEF.

| Term | Does a lab define it? | Definition in my words | labOnly |
|---|---|---|---|
| Pigeon's blood | SSEF and Gübelin (harmonized 2015); GRS and GIT differ | Not an LMHC term, and SSEF says no international standard exists. SSEF and Gübelin: a saturated, even red with no modifier beyond a minute purplish tint, strong UV fluorescence from high chromium and low iron, no treatment of any kind, clean and lively. Origin and size do not matter. GRS and GIT accept some heated stones. [source](https://www.ssef.ch/colour-terms/) | yes |
| Crimson red | Gübelin | A ruby matching the ideal pigeon blood color and quality, untreated and even in color, but with little or no short-wave UV fluorescence. [source](https://www.gubelingemlab.com/en/gemstonecolourterms) | yes |
| Royal red | Lotus Gemology | A color type one shade darker than pigeon's blood, with more iron and weaker fluorescence. Added to a report only at the client's request. [source](https://www.lotusgemology.com/reports/color-types) | yes |
| Rabbit's eye red | GIT | A GIT trade name for pinkish red rubies that fall outside its pigeon's blood range. [source](https://infocenter.git.or.th/en/article/article-20230815) | yes |
| Jedi | AIGS (no shared definition) | Per a trade press report on the AIGS program: natural, untreated spinel from Myanmar in an even red, pinkish red, reddish pink or orangey red, medium to high saturation, no dark tone, medium to strong fluorescence. JCK notes no universal definition exists. [source](https://nationaljeweler.com/articles/10231-these-are-the-grading-reports-you-re-looking-for) | yes |
| Padparadscha | LMHC | Corundum of any origin whose overall look is a soft blend of pinkish orange to orangey pink, pastel in tone and low to medium in saturation, judged in standard daylight. A color stability test is required. Heated stones qualify. Other color modifiers, major uneven color, colored fissure material, diffusion, glass filling, irradiation, dye or coating rule the name out. [source](https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_4_V11_2025.pdf) | yes |
| Muzo green | GRS | A GRS appendix for Colombian emerald in a strongly saturated, vivid green range. Any Colombian mine can qualify, so it names a color and not the Muzo mine. Refused for color-modifying treatment, surface cavity filling, moderate or low-quality enhancement, or dominant quality problems. [source](https://www.gemresearch.ch/news/2015/10/23/update-of-grs-type-muzo-green-emerald-report-policy) | yes |
| Paraíba | LMHC | Tourmaline of any origin colored mainly by copper and manganese, in blue, bluish green to greenish blue, green or yellowish green, at medium-light to high saturation and tone. Trace copper with weak color, or an iron-dominated spectrum, does not qualify. [source](https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_6_V8_2023.pdf) | yes |
| Royal blue | SSEF and Gübelin (harmonized 2015); GIT differs | Not an LMHC term. A strong, even blue, pure or with a very slight purplish tint and no green or gray. SSEF and Gübelin require no treatment, clean appearance and lively reflections; SSEF also requires an iron-titanium dominated absorption spectrum. Origin is no longer limited to Burma. GIT allows no noticeable purple or green modifier. [source](https://www.ssef.ch/colour-terms/) | yes |
| Cornflower | GIT (Lotus also lists it) | GIT: vivid blue, a slight violet tint allowed, with a velvety look from light scattering on cloudy inclusions, plus the same basic requirements as its royal blue. Lotus treats it as a color type between pastel blues and the deeper peacock and royal blues. Gübelin says the shared definition is still being worked on. [source](https://infocenter.git.or.th/en/article/article-20230815) | no |
| Santa Maria | AIGS | Per trade press on the AIGS report: a color code, not an origin. Blue hue with medium saturation and no brown or yellow tint. Low saturation, dark tone or low clarity disqualify. Named after a Brazilian mine. [source](https://www.nationaljeweler.com/articles/11018-aigs-launches-grading-report-for-santa-maria-aquamarine) | yes |
| Cobalt spinel | LMHC | Magnesium-aluminum spinel whose blue comes mainly from cobalt absorption bands, shown by spectroscopy. If iron bands dominate, the name does not apply even when cobalt is present. Cobalt added by treatment does not qualify. [source](https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_14_V1_2025.pdf) | yes |
| Color-change | LMHC | The dominant hue seen in daylight (5500 to 6500 K) is not the one seen in incandescent light (2700 to 3600 K), checked at a set viewing distance. Reports give one color for each light. [source](https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_9_V4_2023.pdf) | no |
| Green to red | LMHC | Chrysoberyl containing chromium, whose color moves from a cool hue (greenish, for example) in daylight to a warm one (reddish-purplish, for example) in incandescent light. [source](https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_9_V4_2023.pdf) | no |
| Tanzanite (not a shade; already a taxonomy node) | LMHC | Vanadium-bearing blue to purple zoisite. Other zoisite colors must not be called tanzanite with a color prefix. If other colors clearly show, the name does not apply. [source](https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_15_V1_2025.pdf) | not a shade |
| Kashmir-type, Burma-type | No formal definition found | Used for appearance or as hedged origin wording. Not a color grade. Search results only. | not included |

Definitions here are in my own words, as the brief asks. The linked sheets hold the exact wording. Note for any public page: the LMHC copyright line allows copying a sheet only in its entirety, so link to the sheet and do not paste parts of it.

**Where the labs disagree**

- **Pigeon's blood and heat.** SSEF and Gübelin refuse any treatment, heat included. GRS accepts heated and unheated stones but refuses beryllium, lead-glass and diffusion treatment and heating residues. GIT accepts conventional heat. So one ruby could earn the name from one lab and not another.
- **Pigeon's blood and fluorescence.** SSEF wants strong long-wave fluorescence and medium to medium-weak short-wave. GRS wants medium to strong at 365 nm. Gübelin created crimson red for stones that fail on fluorescence.
- **Pigeon's blood look.** GIA calls it a historical trade term for a soft, glowing red. SSEF compares it to a traffic light. Lotus compares it to a traffic light too.
- **Royal blue.** SSEF and Gübelin allow a very slight purplish tint. GIT says no noticeable purple or green modifier. Lotus describes a vivid blue-violet.
- **Padparadscha.** LMHC, Gübelin and GIT broadly agree. GIT's summary names only beryllium as excluded heat; LMHC is more detailed.
- **Cornflower.** GIT requires a velvety look. Lotus describes a position between other blues. Dealers also claim a GRS type, and the GRS article mentions cornflower blue next to royal blue without criteria.
- **Rubellite.** GIA includes pink. Gem-A generally excludes pink.
- **Jedi.** AIGS has a program limited to Myanmar. JCK says no universal definition exists and that the name has been applied to Tanzanian stones.

**A caution.** A 2025 Hong Kong show notice for a lecture by Richard Hughes, founder of Lotus Gemology, says color types such as pigeon's blood, Paraíba, Santa Maria and cobalt blue cannot be applied consistently, and that labs and dealers both abuse them. I read the notice and not the lecture. Lotus still offers color types on request.

## Shades per family

Counts: Red 11, Pink 9, Orange 6, Yellow 6, Green 17, Blue-green (teal) 6, Blue 23, Violet / purple 8, Brown 5, Black 1, White / colorless 6, Grey 2, Multicolor 10, Color-change 4.

### Red

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Pigeon's blood | #A50F2B / #C4122F | ruby | A saturated, glowing ruby red, shown only when a lab report names it. | Lab-only |
| Crimson red | #9E1030 | ruby | A Gübelin term for fine ruby with low fluorescence. | Lab-only |
| Royal red | #8A0F28 | ruby | A Lotus color type darker than pigeon's blood, which Lotus says the Burmese trade called rabbit's blood. | Lab-only |
| Rabbit's eye red | #C2294A | ruby | A GIT name for pinkish red ruby. | Lab-only |
| Jedi | #F0224F / #FF3D6E | spinel, red-spinel, pink-spinel | A bright, strongly fluorescent pinkish red spinel from Myanmar, with a contested definition. | Lab-only, weak |
| Stoplight red | #C8102E | red-spinel, spinel, ruby | A bright, pure red that GIA names for spinel and that SSEF and Lotus compare to fine ruby. | Good |
| Spinel red | #A3122E | sunstone | A market name for deep red Oregon sunstone. | Good |
| Flame | #D93A1E | red-spinel, spinel | An older dealer term of varying meaning for a bright orangey red spinel. | Weak |
| Blood red | #7E1020 | pyrope, almandine | A dealer description for dark red pyrope and almandine garnet. | Weak |
| Burgundy | #6E1A2C | almandine, garnet | A dealer description for deep purplish red garnet. | Weak |
| Cranberry | #A81E4B | rubellite, tourmaline | A retail name for saturated, slightly purplish pink to red tourmaline. | Weak |

### Pink

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Baby pink | #F4C9D3 | pink-sapphire, morganite, pink-spinel, tourmaline | A dealer name for very pale, low-saturation pink. | Weak |
| Pastel pink | #EDB8C8 | kunzite, rose-quartz, morganite | A light, soft pink, described by GIA for kunzite, rose quartz and morganite. | Good |
| Peach | #F2B79A | morganite, moonstone | A pink with an orange cast, used by GIA for morganite and for an orange-yellow moonstone. | Good |
| Salmon | #EE9B86 | morganite, sapphire | A pink with a strong orange part, used by GIA for untreated morganite and for sapphire. | Good |
| Rose | #D9648A | morganite, pink-topaz | A medium pink used by GIA for morganite and in the name rose topaz. | Good |
| Hot pink | #E8287C | pink-spinel, spinel, pink-sapphire | A vivid, intense pink that GIA ranks highly in spinel. | Good |
| Neon pink | #FF3D8B | pink-spinel, spinel | A dealer term for bright, fluorescent pink spinel, often from Tanzania. | Weak |
| Fuchsia | #C2257A | ruby, pink-sapphire | An intense purplish red to pink, named for the flower. | Good |
| Magenta | #B81E6E | spinel, pink-spinel | A dealer description for spinel that was not found as a sapphire trade term. | Weak |

### Orange

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Padparadscha | #F0A18C / #EE8F86 | padparadscha-sapphire | A pastel blend of pinkish orange and orangey pink in corundum, shown only when a lab report names it. | Lab-only |
| Imperial | #D9662A | imperial-topaz | A rare reddish orange to orange-red topaz, for which some dealers also require a reddish pleochroic color. | Good |
| Mandarin | #EE7B1D | spessartine, orange-sapphire | An intense, clean orange used for spessartine and for orange sapphire. | Good |
| Fanta | #F58220 | spessartine | An informal dealer name for bright orange spessartine, and also a soft-drink brand. | Weak |
| Palmeira | #D98A2B | citrine | A dealer name for deep golden-orange to amber citrine that began as a place name in Brazil. | Weak |
| Madeira | #A84A1E | citrine | A dealer name for deep reddish brown to brick-red citrine. | Weak |

### Yellow

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Golden | #E0A526 | sherry-topaz, yellow-sapphire, heliodor | A warm yellow without red, used by GIA for topaz and sapphire and in the name golden beryl. | Good |
| Sherry | #C07F2A | sherry-topaz, zircon | Yellowish brown to brownish yellow or orange, used by GIA for topaz and zircon. | Good |
| Canary | #F2D02B | tourmaline | Bright yellow tourmaline, listed by Gem-A with savannah. | Good |
| Honey | #C98A2B | cats-eye-chrysoberyl, topaz, sapphire | A warm yellowish to golden brown, best known in cat's-eye chrysoberyl. | Weak |
| Lemon | #E9E13A | citrine | A light greenish yellow quartz that sources say is usually irradiated, so treatment must be disclosed. | Weak |
| Mekong whisky | #C9852A | yellow-sapphire | A yellow sapphire color in demand in Thailand, mainly from Chanthaburi. | Good |

### Green

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Muzo green | #0B7A45 | emerald | A GRS term for vivid Colombian emerald, shown only when a GRS report names it. | Lab-only |
| Imperial green | #0C8A4A | jadeite | The most valued jadeite color, a vivid emerald green, though one dealer treats imperial as a quality term. | Good |
| Kingfisher | #1B8F5C | jadeite | A jadeite green slightly less vivid than imperial. | Good |
| Apple green | #7DB83A | jadeite | An intense yellowish green jadeite. | Good |
| Moss-in-snow | #E6EBE0 / #2F9E5B | jadeite | Translucent white jadeite with bright green veins, patches or spots. | Good |
| Emerald green | #0F7A4F | emerald, jadeite | A pure to slightly bluish green, a phrase GIA uses for fine jadeite. | Good |
| Chrome green | #0E7D3F | chrome-tourmaline | A saturated green from chromium or vanadium, as in chrome tourmaline. | Good |
| Mint | #A8E0C0 | grossular, paraiba-tourmaline | A bright, light green used for pale grossular from Tanzania and for Paraíba colors. | Good |
| Parrot green | #7FBF3F | moonstone | A bright green moonstone found in southern India. | Good |
| Olive | #6B6F2A | tourmaline | A dark, yellowish green, with GIA reporting dealers using olive and oily for dark green tourmaline. | Good |
| Avocado | #6E8B3D | turquoise | A green turquoise color named by GIA. | Good |
| Lime | #A4C639 | turquoise, tsavorite | A bright yellowish green that GIA names for turquoise and hobby forums use for tsavorite. | Good |
| Pastel green | #B5D8B0 | tourmaline | A light, soft green, named by GIA for tourmaline. | Good |
| Forest | #1F5B36 | tsavorite, tourmaline | A dealer name, used loosely, for deep green. | Weak |
| Seafoam | #9FD9C4 | tourmaline | A soft green to blue-green tourmaline, with the name shown by one dealer with a registered-mark symbol. | Weak |
| Spinach | #2F5D3A | nephrite | A dark, muted green nephrite, named by jade dealers. | Weak |
| Asparagus | #A9BE5C | apatite | A light green apatite, per IGS. | Weak |

### Blue-green (teal)

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Paraíba | #19C3C9 / #1FA8E0 | paraiba-tourmaline | A copper and manganese colored tourmaline, shown only when a lab report names it. | Lab-only |
| Teal | #1E7F85 | sapphire | A blue-green sapphire named for the duck, generally from basalt deposits. | Good |
| Zircon blue | #3FB2C4 | zircon | A greenish blue named by GIA, in a color that is almost always the result of heating. | Good |
| Turquoise blue | #2FB7C2 | paraiba-tourmaline | A greenish blue trade color for Paraíba tourmaline. | Good |
| Neon blue-green | #21C7B8 | apatite | A bright blue-green apatite compared to Paraíba tourmaline. | Weak |
| Lagoon | #3FA7A0 | tourmaline | A vendor descriptor for blue-green tourmaline whose meaning varies by seller. | Weak |

### Blue

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Royal blue | #12318F | blue-sapphire, sapphire | A strong, deep, even sapphire blue, shown only when a lab report names it. | Lab-only |
| Cornflower | #6495ED | blue-sapphire, sapphire | A fine, medium blue sapphire, often velvety, that dealers also name loosely. | Good |
| Peacock | #1668B8 | blue-sapphire, sapphire | An electric blue named for peacock feathers, tied to fine Sri Lankan sapphire. | Good |
| Velvet | #1F3F9E | blue-sapphire, sapphire | A deep blue with a soft look, close to what GIA calls velvety blue in sapphire. | Good |
| Indigo | #22306E | blue-sapphire, sapphire, lapis-lazuli | A deep blue slightly lower in saturation, used for basalt sapphire and for lapis. | Good |
| Twilight | #1D2B5C | blue-sapphire, sapphire | A deep blue like the sky just after sunset, mainly from basaltic sources. | Good |
| Midnight | #141E4A | lapis-lazuli, sapphire | A very dark blue that GIA lists for lapis and retail sources use for sapphire, along with navy. | Good |
| Marine blue | #1E4C8F | lapis-lazuli | A shade name GIA lists for lapis lazuli. | Good |
| Ultramarine | #2340A8 | lapis-lazuli | The deep violetish blue of the pigment made from lapis. | Good |
| Denim | #4A6A94 | lapis-lazuli | A paler lapis with some pyrite or calcite that one bead seller says is usually dyed. | Weak |
| Persian blue | #2E9BC7 | turquoise, lapis-lazuli | An intense even turquoise color, traditionally from Nishapur, Iran, though not always mined there. | Good |
| Robin's egg | #66C8D2 | turquoise | A clean light greenish blue turquoise color. | Good |
| Sky blue | #8CC8E8 | turquoise, blue-topaz | A light blue used for turquoise and, as a treated color, for topaz. | Good |
| Swiss blue | #3FA9DC | blue-topaz | A bright medium blue topaz made by irradiation, which must always be disclosed. | Weak |
| London blue | #1F4F7A | blue-topaz | A medium-dark to dark blue topaz made by neutron irradiation, which must always be disclosed. | Weak |
| Santa Maria | #2F86C5 | aquamarine | A medium-saturation blue aquamarine, named for a Brazilian mine and now used regardless of origin. | Lab-only, weak |
| Pastel blue | #BFE0EA | aquamarine | A light, soft blue, as in the light pastel greenish blue GIA gives as usual for aquamarine. | Good |
| Neon blue | #1FB5E8 | paraiba-tourmaline | A glowing blue that LMHC names within the Paraíba range and GIA lists as a Paraíba trade color. | Good |
| Electric blue | #1E7FE0 | paraiba-tourmaline | A vivid, intense blue that LMHC names within the Paraíba range. | Good |
| Sapphire blue | #1F4FA3 | paraiba-tourmaline | A Paraíba trade color named by GIA, after the gem. | Good |
| Tanzanite blue | #3C47A8 | paraiba-tourmaline | A violetish blue Paraíba trade color named by GIA, after the gem. | Good |
| Cobalt blue | #1A3FC4 | spinel, blue-spinel | A strong, pure blue, as GIA describes fine spinel, which vendors use loosely and which does not prove cobalt. | Good |
| Cobalt spinel | #1439C8 | cobalt-blue-spinel | Spinel whose blue is proven to come from cobalt, shown only when a lab report names it. | Lab-only |

### Violet / purple

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Lavender | #B79AD6 | jadeite, purple-spinel, spinel | A light purple to light grayish violet, named by GIA for jadeite and spinel. | Good |
| Lilac | #C5A3D9 | purple-spinel, spinel, purple-sapphire | A pastel lavender to rich violet, named for the flower. | Good |
| Mauve | #A67BA8 | purple-spinel, spinel | A muted pinkish purple, named by GIA for spinel. | Good |
| Raspberry | #8E1E5F | amethyst | A highly saturated reddish purple in African amethyst, per GIA, that dealers also use for rubellite. | Good |
| Rose de France | #CDB3DA | amethyst | A dealer name for pale pinkish lavender amethyst. | Weak |
| Siberian | #4A1F7A | amethyst | A dealer name for deep purple amethyst with red or blue flashes, which implies an origin and needs care. | Weak |
| Grape | #5E2A74 | rhodolite, almandine | A strongly purplish garnet whose name one dealer says is trademarked. | Weak |
| Plum | #6B2858 | rhodolite, garnet | A working dealer term for purplish garnet, with no regulated meaning. | Weak |

### Brown

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Cinnamon | #A85C28 | zircon | A warm earth tone that GIA names for zircon. | Good |
| Smoky | #7A5F4A | smoky-quartz | The brown to grayish color of smoky quartz. | Good |
| Cognac | #8E4A1E | topaz, zircon | A dealer name, applied loosely, for medium to deep reddish brown. | Weak |
| Champagne | #D3B68A | topaz, zircon | A dealer name for a light, warm golden brown that overlaps with honey. | Weak |
| Chocolate | #4F2E1F | smoky-quartz, opal | A dealer name for dark brown smoky quartz and opal. | Weak |

### Black

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Black | #17171A | black-sapphire, schorl, black-spinel, onyx, jadeite, nephrite | Plain black, the word labs and GIA use, as no finer trade name was verified. | Good |

### White / colorless

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Colorless | #EEF0F0 | rock-crystal, goshenite, colorless-topaz, white-sapphire, zircon | No body color, as in rock crystal, goshenite and colorless topaz. | Good |
| White | #F3EEE5 | jadeite, nephrite, white-opal | An opaque or translucent white body, as in jade and white opal. | Good |
| Crystal / water | #E4ECEE | crystal-opal | A clear opal background that shows play-of-color. | Good |
| Ice | #DDE7E8 | jadeite | A jade dealer term for colorless, very translucent jadeite that refers partly to translucency. | Weak |
| Mutton fat | #EFE6CF | nephrite | A creamy white nephrite that one jade seller calls a texture more than a color. | Weak |
| Milky | #EDEDE8 | quartz | A cloudy white quartz, colored by tiny fluid inclusions, that is usually not a gem material. | Weak |

### Grey

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Achromatic gray | #8A8A8E | spinel | A true gray with no stray blue, green or purple, reported in spinel. | Good |
| Silver | #C4C7CC | moonstone | A silvery adularescence in moonstone that describes the sheen and not the body. | Good |

### Multicolor

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Watermelon | #E8558F / #3E9B5A | watermelon-tourmaline, sunstone | A pink core and green skin in tourmaline, a name IGS also applies to green and red sunstone. | Good |
| Bi-color | #E8558F / #4FA36A | bi-color-tourmaline, topaz, sunstone, ametrine | Two distinct colors in one stone. | Good |
| Tri-color | #C9402E / #4FA36A | sunstone | Three colors in one stone, documented by GIA for Oregon sunstone. | Good |
| Parti-color | #3FA9B8 / #E0B23A | parti-colored-sapphire, bi-color-tourmaline | Two or more colors in zones, a term GIA uses for sapphire and tourmaline. | Good |
| Ametrine | #6E3FA3 / #E3A428 | ametrine | Purple and orangy yellow in one quartz, ideally with a sharp dividing line, per GIA. | Good |
| Rainbow | #7FCFD6 / #D9548A | rainbow-moonstone, fluorite | Many colors, used for labradorite with multicolored sheen and for zoned fluorite. | Good |
| Harlequin | #2FAE7A / #D9548A | opal, black-opal, white-opal | An opal play-of-color pattern in a mosaic of color patches. | Good |
| Pinfire | #3F7FC4 / #E0763A | opal, black-opal, white-opal | An opal play-of-color pattern of small pinpoints. | Good |
| Flame pattern | #D9542E / #E3A428 | opal | An opal play-of-color pattern, listed by GIA. | Good |
| Peacock pattern | #1668B8 / #2FAE7A | opal | An opal play-of-color pattern, listed by GIA. | Good |

### Color-change

| Shade | Hex | Used for | Note | Evidence |
|---|---|---|---|---|
| Color-change | #3FA08A / #A23B72 | color-change-sapphire, color-change-garnet, sunstone | A different main hue in daylight and in incandescent light, with both colors stated on reports. | Good |
| Green to red | #2F8F6B / #A02A4A | alexandrite, cats-eye-alexandrite | The alexandrite change, from green or bluish green in daylight to red or purplish red in incandescent light. | Good |
| Blue to purple | #2A55B8 / #7A3FA3 | color-change-sapphire, cobalt-blue-spinel | Blue in daylight and purple in incandescent light, seen in sapphire and rarely in cobalt-bearing spinel. | Good |
| Green to reddish brown | #5C8A4A / #8A4A2E | color-change-sapphire | A rare sapphire change, per GIA. | Good |

Black and grey are short on purpose. Labs simply write black or gray, and I could not verify steel, gunmetal, charcoal or pewter.

## Not included

Names searched and not verified as gem color terms: chartreuse, ice blue, baby blue, bubblegum, caramel (one dealer title only), cherry (only crocoite, a specimen mineral), steel, gunmetal, charcoal, pewter, tobacco, coffee, apricot, pumpkin, bottle green, grass green, inky, Kashmir blue, reverse watermelon, Burma-type, Kashmir-type. Chartreuse, ice blue and baby blue were examples in the brief; they are out because sources did not support them, not because they are wrong. "Mystic" topaz was not researched, as it is a coating and not a natural color.

## Which colors each gem occurs in

Empty means not documented in sources read. Weak notes mean IGS only.

| Gem | Families | Note |
|---|---|---|
| quartz | purple, yellow, orange, colorless, brown, grey, pink, green, multicolor | Built from the child varieties. No GIA page read gives one list for all quartz. |
| amethyst | purple | From pale to very dark purple, with a reddish secondary hue preferred. |
| citrine | yellow, orange | GIA gives yellow to orange to orangy red, with brownish orange the most popular. Search results say most Brazilian citrine is heated amethyst. |
| rock-crystal | colorless |  |
| smoky-quartz | brown, grey | Weak. GIA treats it only as a brown look-alike for topaz. An IGS faceting page says smoky gray with yellow to peach tints. Another IGS result says all shades of brown. Sources differ. |
| rose-quartz | pink | Very light to medium-dark pink. Purple-pink zones also occur. |
| ametrine | multicolor | Purple and orange to orangy yellow in one stone. |
| prasiolite | green | GIA spells it praseolite and gives only the color. Whether a given stone is natural in color was not checked. |
| rutilated-quartz | (empty) | Not well documented. This name describes inclusions or habit and not a color range, and no source read gives one. Left empty. |
| tourmalinated-quartz | (empty) | Not well documented. This name describes inclusions or habit and not a color range, and no source read gives one. Left empty. |
| phantom-quartz | (empty) | Not well documented. This name describes inclusions or habit and not a color range, and no source read gives one. Left empty. |
| chlorite-quartz | (empty) | Not well documented. This name describes inclusions or habit and not a color range, and no source read gives one. Left empty. |
| faden-quartz | (empty) | Not well documented. This name describes inclusions or habit and not a color range, and no source read gives one. Left empty. |
| gwindel-quartz | (empty) | Not well documented. This name describes inclusions or habit and not a color range, and no source read gives one. Left empty. |
| scepter-quartz | (empty) | Not well documented. This name describes inclusions or habit and not a color range, and no source read gives one. Left empty. |
| chalcedony | grey, blue, brown, pink, red, orange, green, black, colorless, multicolor | Built from Gem-A descriptions of its varieties. The GIA chalcedony article timed out twice, so it was not read. |
| agate | grey, blue, brown, pink, red, multicolor | Gem-A says any color, most often gray to blue or brown to pink and red. |
| carnelian | orange, red, brown | Sources differ: Gem-A says brown to orange, IGS says red to orange. |
| onyx | black, multicolor | Banded black and white, now often uniformly black. |
| chrysoprase | green |  |
| bloodstone | green | Dark green with red spots. Sources differ on what the spots are. |
| beryl | blue, blue-green, green, pink, orange, yellow, colorless, red | Built from the child varieties. |
| aquamarine | blue, blue-green | Usually light greenish blue. Heating often makes it bluer. |
| emerald | green, blue-green | Green to bluish green. GIA says a stone too yellowish or too bluish is not emerald. |
| morganite | pink, orange | Pink to orange-pink. GIA also lists purplish pink and salmon. |
| heliodor | yellow | Greenish yellow to yellow. |
| goshenite | colorless |  |
| red-beryl | red |  |
| corundum | red, pink, orange, yellow, green, blue-green, blue, purple, brown, black, colorless, grey, multicolor, color-change | Ruby plus sapphire. |
| ruby | red | Orangy red to purplish red. The ruby and pink sapphire boundary differs between producing and consuming countries. |
| star-ruby | red |  |
| sapphire | pink, orange, yellow, green, blue-green, blue, purple, brown, black, colorless, grey, multicolor, color-change | Every color except red. Colorless is rare. Blue-green rests on Lotus (teal) and GIA greenish blue. |
| blue-sapphire | blue |  |
| pink-sapphire | pink |  |
| yellow-sapphire | yellow |  |
| orange-sapphire | orange |  |
| purple-sapphire | purple |  |
| green-sapphire | green |  |
| white-sapphire | colorless | GIA says colorless corundum is rare. |
| padparadscha-sapphire | orange, pink | Pinkish orange to orangey pink. It sits on the line between two families. |
| star-sapphire | (empty) | Not well documented as a color range in the pages read. Star is a phenomenon and not a color. Left empty. |
| color-change-sapphire | color-change | Most often blue in daylight and purple in incandescent light. |
| parti-colored-sapphire | multicolor |  |
| black-sapphire | black |  |
| tourmaline | red, pink, yellow, green, blue-green, blue, purple, brown, black, colorless, multicolor | One of the widest color ranges of any gem. Violet appears in the GIA quality page. |
| rubellite | pink, red | Sources differ. GIA includes pink. Gem-A says pink stones are generally excluded. |
| indicolite | blue, blue-green |  |
| paraiba-tourmaline | blue, blue-green, green | LMHC range includes yellowish green, mapped here to green. |
| verdelite | green | Sources differ on the cause of color: Gem-A says iron, IGS says only that it lacks chromium and vanadium. |
| chrome-tourmaline | green |  |
| watermelon-tourmaline | multicolor |  |
| bi-color-tourmaline | multicolor |  |
| cats-eye-tourmaline | green, blue, pink, blue-green | GIA says mostly green, blue or pink. Gem-A says usually blue-green or pink. |
| savannah-tourmaline | yellow | Bright yellow in both sources. taxonomy-data.json has colorFamily orange. See open questions. |
| elbaite | green, blue, yellow, pink, red, colorless, multicolor |  |
| liddicoatite | multicolor | Diverse colors, often zoned. |
| schorl | black |  |
| dravite | brown, black, green | Brown to nearly black. Green when colored by chromium. |
| garnet | red, orange, yellow, green, purple, blue, colorless, brown, color-change | GIA says almost every color. Blue was named by GIA as occurring; whether all such stones change color was not checked. |
| almandine | red, purple | Purple to orangy red, with red the center of the range. |
| pyrope | red, purple | Purple to orangy red, with red the center of the range. |
| rhodolite | red, purple | Purplish red. |
| spessartine | orange | Pala also notes deeper red-orange stones. |
| grossular | colorless, yellow, orange, red, green |  |
| tsavorite | green |  |
| hessonite | orange, red, brown | Orange and orangy red to brownish red. |
| andradite | yellow, green |  |
| demantoid | green |  |
| uvarovite | green | GIA says usually too small to cut. |
| color-change-garnet | color-change | GIA confirms the effect but gives no specific colors. |
| topaz | colorless, brown, yellow, orange, red, pink, purple, green, blue, multicolor | Blue is almost always treated. Bicolor is listed by GIA. |
| imperial-topaz | orange, red | Reddish orange to orange-red. |
| sherry-topaz | yellow, brown, orange |  |
| pink-topaz | pink |  |
| blue-topaz | blue | Almost always treated. Natural blue is rare and pale. |
| colorless-topaz | colorless |  |
| feldspar | colorless, grey, brown, yellow, orange, green, blue-green, red, pink, multicolor, color-change | Built from the child gems. |
| moonstone | colorless, grey, brown, yellow, orange, green | Body colors. Blue, silver and white are sheen colors and are not listed here. GIA calls orange-to-yellow moonstone peach. Pink was not found on the GIA pages. |
| sunstone | yellow, orange, brown, red, green, blue-green, pink, colorless, multicolor, color-change | Most are yellow, orange or brown. Oregon material gives the wider range, with rare bi-color, tri-color and color change. |
| labradorite | yellow | Not well documented. IGS says yellow to gold and champagne. GIA says only that flashes usually appear on a dark body, with no hue named. The gray to black seen on the market was not confirmed by a source read. |
| rainbow-moonstone | colorless | A labradorite with multicolored sheen over a light body. Mapped from light to colorless, which is my reading. |
| amazonite | green, blue-green | Weak, IGS only. Pale to dark green and blue-green, often with white mottling. |
| spodumene | pink, purple, green, yellow | Built from the child gems. |
| kunzite | pink, purple |  |
| hiddenite | green |  |
| triphane | yellow |  |
| chrysoberyl | yellow, green, grey, brown, blue-green, red, purple, colorless, color-change | Weak, IGS only for the list. Color-change comes from alexandrite. GIA pages read cover only alexandrite. |
| alexandrite | color-change | Green to bluish green in daylight, red to purplish red in incandescent light. taxonomy-data.json has colorFamily multicolor. See open questions. |
| cats-eye-alexandrite | color-change |  |
| cats-eye-chrysoberyl | yellow, brown, green | Weak, IGS only. Dark yellowish brown to pale yellow, honey yellow or greenish. |
| zoisite | blue, purple, colorless, yellow, green, pink |  |
| tanzanite | blue, purple | LMHC: only when blue or purple clearly dominates. Untreated stones may look brownish; many are heated. |
| spinel | orange, red, pink, purple, blue, blue-green, black, grey, brown, green, colorless, color-change | GIA gives orange, red, pink, purple, violet, blue and bluish green. Black, brown, light green and colorless rest on IGS. Gray on G&G and IGS. Color-change on LMHC for rare cobalt-bearing stones. |
| red-spinel | red |  |
| pink-spinel | pink |  |
| orange-spinel | orange |  |
| cobalt-blue-spinel | blue | Rarely shows a slight to moderate change from blue to purple. |
| blue-spinel | blue | Most are low in saturation and look grayish. |
| purple-spinel | purple |  |
| black-spinel | black | Weak, IGS only. The GIA spinel pages read do not list black. |
| olivine | green, yellow | Only the gem variety peridot was read. taxonomy-data.json uses yellow-green, which is not one of the 14 families. |
| peridot | green, yellow | Pure green through yellowish green to greenish yellow. |
| apatite | colorless, green, blue-green, blue, brown, yellow, purple, grey, pink | Weak, IGS only. No GIA gem page found. Handbook of Mineralogy returned 403. |
| zircon | yellow, green, red, brown, blue, blue-green, colorless, orange, purple, pink, grey | Blue is almost always heated. Gray and pink come from one G&G show report. |
| fluorite | colorless, purple, green, blue-green, blue, yellow, orange, brown, pink, red, black, multicolor | Weak, IGS only. Handbook of Mineralogy returned 403. |
| pink-fluorite | pink | Pink by name. IGS lists pink among fluorite colors. |
| titanite | yellow, orange, brown, green, colorless, red, blue, black | Weak, IGS for the list. Mostly yellow, orange, brown and green. The rest are stated as less common. taxonomy-data.json uses yellow-green. |
| opal | colorless, black, grey, brown, yellow, orange, red, multicolor | Body colors plus multicolor for play-of-color. |
| white-opal | colorless, grey, multicolor | White to light gray body with play-of-color. |
| black-opal | black, multicolor | Black or other dark body with play-of-color. |
| fire-opal | brown, yellow, orange, red | Often without play-of-color. |
| boulder-opal | multicolor | Light to dark background with play-of-color and host rock retained. |
| crystal-opal | colorless, multicolor |  |
| jade | green, yellow, orange, red, colorless, grey, black, brown, purple | Jadeite plus nephrite. |
| jadeite | green, yellow, orange, red, colorless, grey, black, brown, purple | White is mapped to colorless, as in the family label. |
| nephrite | green, yellow, brown, black, grey, colorless | White is mapped to colorless, as in the family label. |
| lapis-lazuli | blue | Greenish blue to violetish blue, with gold pyrite flecks and white calcite. |
| turquoise | blue, blue-green, green |  |
| mineral-specimens | (empty) | A grouping node, not a gem. Its children were skipped as instructed. |

## What is uncertain

- Single-word shade claims come from a summarizing tool, so a few could be misattributed. Lab definitions from the LMHC PDFs were read directly.
- GIA-attributed scales come from an open textbook and trade pages. I could not find a GIA chart in open sources.
- SSEF's and Gübelin's pages are summaries of their criteria; the SSEF criteria PDF was seen only as a search result.
- AIGS criteria (Jedi, Santa Maria) come through trade press, not AIGS itself.
- Apatite, fluorite, titanite, amazonite, chrysoberyl and black spinel color ranges rest on IGS. Mineralogy handbook PDFs returned 403.
- Family mapping is my judgment for color names that sit between families, such as padparadscha, peach, Jedi, raspberry and seafoam.
- `Good` in the shade tables means a lab, GIA or Gem-A source used the name. It does not mean the name has a precise definition. Most do not.
- Some sources support only part of a shade's gem list. Example: lime is GIA for turquoise but forum-only for tsavorite.

## Open questions for the owner

1. Lab-only list: this file marks 11 terms labOnly: pigeon's blood, crimson red, royal red, rabbit's eye red, Jedi, padparadscha, Muzo green, Paraíba, royal blue, Santa Maria and cobalt spinel. Owner to confirm. Jedi and Santa Maria are the least settled: each rests on one lab program (AIGS) read through trade press, and both names are also used freely in the trade.
2. Pigeon's blood and royal blue: labs disagree. SSEF and Gübelin refuse any treatment. GRS and GIT accept some heated stones. Should BALTORO show the term whenever any lab report states it, and show which lab said it? Recommended: yes, and always name the lab.
3. Padparadscha and Paraíba are also taxonomy nodes (padparadscha-sapphire, paraiba-tourmaline). LMHC requires tests sellers cannot do by eye. Should listing under those nodes require a lab report? Business decision for the owner.
4. Cornflower: GIT defines it, Lotus lists it, Gübelin says the definition is still being harmonized, and GIA pages read do not use it. It stays labOnly false as a descriptive shade, with the GIT wording recorded. Owner may prefer labOnly true.
5. Alexandrite and tanzanite are LMHC-defined varieties and already taxonomy nodes, so they are not shade names here. Should alexandrite require a report, since LMHC requires chromium? Business decision.
6. Color-change stones: LMHC reports state two colors, one per light source. Recommended: a color-change listing gets a daylight color and an incandescent color and not a single shade. Needs a design decision.
7. taxonomy-data.json uses colorFamily yellow-green for olivine and titanite. That is not one of the 14 families. Should they map to green or yellow? This research lists both for peridot and did not add a family.
8. taxonomy-data.json puts alexandrite, cats-eye-alexandrite, color-change-sapphire and color-change-garnet in multicolor. The new color-change family fits them better. Not changed here.
9. taxonomy-data.json has savannah-tourmaline as orange. GIA and Gem-A both say bright yellow. Not changed here.
10. taxonomy-data.json has rubellite as red only. GIA includes pink; Gem-A generally excludes it. Labs may differ too. Which rule should BALTORO use?
11. Owner-listed names not verified for gems, so not included: chartreuse, ice blue and baby blue as blue shades, navy as its own shade (kept as a synonym of midnight), bubblegum, caramel, cherry. Also tried and not verified: steel, gunmetal, charcoal, pewter, tobacco, coffee, apricot, pumpkin, bottle green, grass green, inky. Add later only if a source appears.
12. Kashmir-type and Burma-type: no lab definition found. Gübelin wording seen in auction text is about characteristics consistent with an origin, which is an origin opinion and not a color. Recommended: do not offer them as shades. Kashmir-style velvet can use Velvet or Cornflower.
13. Possible trademarks: one dealer page shows Seafoam with a registered-mark symbol; a dealer says Grape Garnet is trademarked; Fanta is a soft-drink brand; GemSelect says Chocolate Diamonds is a Le Vian mark, which is why Chocolate here covers only quartz and opal. A person should check before these appear in public filters. Status not verified here.
14. Origin-implying shades (Persian, Siberian, Santa Maria, Muzo green, Palmeira, Madeira): these can read as origin claims. Recommended: a note in the listing that the shade name is a color and not an origin unless a report states origin.
15. Hue terms such as violetish blue and pinkish orange are not listed as shades. They come from family plus secondary hue. Opal patterns (harlequin, pinfire, flame, peacock) are in multicolor for now, but could be a separate pattern field.
16. Family slug grey with American English text: the slug and label follow the brief; body text says gray. Confirm this is wanted.
17. Labradorite body color, smoky quartz range and morion: sources read do not settle these. Mindat could help but blocks automated reading, so a person would need to check in a browser.
18. The tone and saturation scales attributed to GIA come from an open textbook and trade pages, not a GIA chart. Someone with GIA course materials or a GemSet should confirm them before any public page calls them GIA scales.
19. Treated-color shades (Swiss blue, London blue, sky blue topaz, lemon quartz): should the filter show them only with the treatment disclosed? Recommended: yes.

## Sources

All accessed 2026-11-05.

### Opened and read

Read through the summarizing tool, except the LMHC PDFs and the Hong Kong notice, which I read directly.

- https://columbiagemhouse.com/pages/seafoam-tourmaline
- https://gem-a.com/gem-hub/buying-guide-what-are-the-different-types-of-tourmaline/
- https://gem-a.com/gem-hub/different-types-of-chalcedony/
- https://gem-a.com/gem-hub/gemmology-insights-what-are-the-rarest-colours-in-gemstones/
- https://gemselect.com/other-info/delicious-chocolate-caramel-and-vanilla-gemstone-jewelry.php
- https://geo.libretexts.org/Bookshelves/Geology/Gemology/07%3A_Optical_Properties_of_Gemstones/7.11%3A_Color_Grading
- https://gia.edu/gems-gemology/spring-2019-gemnews-a-variety-of-colored-stones-from-mayer-watt
- https://hkdgp.hktdc.com/pdf/2025/Programme/Describing_Colours_in_Gems.pdf
- https://infocenter.git.or.th/en/article/article-20230815
- https://nationaljeweler.com/articles/10231-these-are-the-grading-reports-you-re-looking-for
- https://palagems.com/spessartite-buying-guide
- https://skyjems.ca/pages/encyclopedia-palmeira-citrine
- https://www.firemountaingems.com/Resources/encyclobeadia/charts/gemstonecolors
- https://www.gemresearch.ch/news/2015/04/30/the-making-of-an-international-color-standard-by-grs-pigeons-blood-and-royal-blue
- https://www.gemresearch.ch/news/2015/10/23/update-of-grs-type-muzo-green-emerald-report-policy
- https://www.gemsociety.org/article/amazonite/
- https://www.gemsociety.org/article/apatite-jewelry-and-gemstone-information/
- https://www.gemsociety.org/article/chrysoberyl-jewelry-gemstone-information/
- https://www.gemsociety.org/article/evaluating-color-hue-tone-and-saturation
- https://www.gemsociety.org/article/fluorite-jewelry-gemstone-information/
- https://www.gemsociety.org/article/labradorite-value-marketing-issues/
- https://www.gemsociety.org/article/smokey-quartz-facet-faceting-information/
- https://www.gemsociety.org/article/sphene-jewelry-and-gemstone-information/
- https://www.gemsociety.org/article/spinel-jewelry-and-gemstone-information/
- https://www.gia.edu/alexandrite-description
- https://www.gia.edu/alexandrite-quality-factor
- https://www.gia.edu/amethyst-quality-factor
- https://www.gia.edu/ametrine
- https://www.gia.edu/ametrine-quality-factors
- https://www.gia.edu/aquamarine-description
- https://www.gia.edu/aquamarine-quality-factor
- https://www.gia.edu/citrine
- https://www.gia.edu/citrine-quality-factors
- https://www.gia.edu/emerald-quality-factor
- https://www.gia.edu/garnet-description
- https://www.gia.edu/garnet-quality-factor
- https://www.gia.edu/gem-encyclopedia
- https://www.gia.edu/gems-gemology-summary-guide-to-phenomenal-gems
- https://www.gia.edu/gems-gemology/spring-2015-gemnews-tsavorite-garnet-mahenge-red-spinel
- https://www.gia.edu/gems-gemology/spring-2020-color-characteristics-blue-to-yellow-beryl
- https://www.gia.edu/gems-gemology/summer-2025-phenomenal-gemstones
- https://www.gia.edu/gems-gemology/winter-2023-inclusions-beryl
- https://www.gia.edu/jade-description
- https://www.gia.edu/jade-quality-factor
- https://www.gia.edu/kunzite
- https://www.gia.edu/kunzite/buyers-guide
- https://www.gia.edu/lapis-lazuli
- https://www.gia.edu/lapis-lazuli-quality-factors
- https://www.gia.edu/moonstone-description
- https://www.gia.edu/moonstone-quality-factor
- https://www.gia.edu/morganite
- https://www.gia.edu/morganite-quality-factors
- https://www.gia.edu/opal-description
- https://www.gia.edu/opal-quality-factor
- https://www.gia.edu/peridot-quality-factor
- https://www.gia.edu/rose-quartz-description
- https://www.gia.edu/rose-quartz-quality-factors
- https://www.gia.edu/ruby-description
- https://www.gia.edu/ruby-quality-factor
- https://www.gia.edu/sapphire-description
- https://www.gia.edu/sapphire-quality-factor
- https://www.gia.edu/spinel-description
- https://www.gia.edu/spinel-quality-factor
- https://www.gia.edu/sunstone-description
- https://www.gia.edu/sunstone-quality-factors
- https://www.gia.edu/tanzanite-quality-factor
- https://www.gia.edu/topaz-description
- https://www.gia.edu/topaz-quality-factor
- https://www.gia.edu/tourmaline-description
- https://www.gia.edu/tourmaline-quality-factor
- https://www.gia.edu/turquoise-quality-factor
- https://www.gia.edu/zircon-description
- https://www.gia.edu/zircon-quality-factor
- https://www.gubelingemlab.com/en/gemstonecolourterms
- https://www.jckonline.com/editorial-article/tanzanian-mahenge-pink-spinel/
- https://www.jewellerybusiness.com/?p=36016
- https://www.lmhc-gemmology.org/gemstones/
- https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_0_V2_2018.pdf
- https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_6_V8_2023.pdf
- https://www.lmhc-gemmology.org/wp-content/uploads/2023/06/LMHC-Information-Sheet_9_V4_2023.pdf
- https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_14_V1_2025.pdf
- https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_15_V1_2025.pdf
- https://www.lmhc-gemmology.org/wp-content/uploads/2025/09/LMHC-Information-Sheet_4_V11_2025.pdf
- https://www.lotusgemology.com/reports/color-types
- https://www.mkjadejewelry.com/pages/jade-colors
- https://www.nationaljeweler.com/articles/11018-aigs-launches-grading-report-for-santa-maria-aquamarine
- https://www.ssef.ch/colour-terms/
- https://www.lmhc-gemmology.org/information-sheets/
- https://www.lmhc-gemmology.org/

### Seen only as search results, not opened

- https://forums.gemsociety.org/t/tsavorite-colors/17846
- https://frontend.gemsociety.org/lesson/jade-color-trade-names
- https://galleries.com/minerals/silicate/milky_qu/milky_qu.htm
- https://kafulin.pages.dev/guide/jade-colours/
- https://minerals.net/variety/lemon-quartz
- https://multicolour.com/garnet/rhodolite-garnet.html
- https://naturalcreations925.com/blogs/gemstone-education/tourmaline-gemstone-guide-the-rainbow-stone-for-wholesale-jewelry-collections
- https://naturalhistory.si.edu/explore/collections/geogallery/10027000
- https://news.jewellerynet.com/en/jnanews/news/24749/062822-AIGS-launches-grading-report-for-Santa-Maria-aquamarines
- https://orchid.ganoksin.com/t/rose-de-france/9069
- https://pricescope.com/community/threads/fanta-%E3%80%81mandarin-and-spessartine.262641
- https://pricescope.com/community/threads/spinel-color-descriptions.235768
- https://pricescope.com/community/threads/tourmaline.234024
- https://rockchasing.com/rarest-and-most-valuable-types-of-amethyst/
- https://skyjems.ca/blogs/the-curators-journal/the-colours-of-garnet-part-2-major-gem-species-pyralspite-garnets
- https://skyjems.ca/pages/encyclopedia-baby-pink
- https://skyjems.ca/pages/encyclopedia-champagne-topaz
- https://skyjems.ca/pages/encyclopedia-cognac-topaz
- https://skyjems.ca/pages/encyclopedia-cornflower-blue
- https://skyjems.ca/pages/encyclopedia-cranberry-tourmaline
- https://skyjems.ca/pages/encyclopedia-flame-spinel
- https://skyjems.ca/pages/encyclopedia-forest-green
- https://skyjems.ca/pages/encyclopedia-honey
- https://skyjems.ca/pages/encyclopedia-lemon-quartz
- https://skyjems.ca/pages/encyclopedia-mutton-fat-jade
- https://skyjems.ca/pages/encyclopedia-plum-garnet
- https://skyjems.ca/pages/encyclopedia-rose-de-france-amethyst
- https://skyjems.ca/pages/encyclopedia-russian-amethyst
- https://www.1stdibs.com/buy/champagne-zircon
- https://www.britannica.com/science/silica-mineral/Chalcedony
- https://www.gemrockauctions.com/learn/did-you-know/gemstone-colors-list-of-gemstones-by-color
- https://www.gemsociety.org/article/chalcedony-jewelry-and-gemstone-information/
- https://www.gemsociety.org/article/what-do-i-look-for-when-buying-chrome-green-tourmaline/
- https://www.gia.edu/dam/migrated-assets/docs/doc1/titanite-sphene-34219.pdf
- https://www.gubelingemlab.com/en/news/detail/switzerlands-ssef-and-guebelin-gem-lab-agree-to-harmonise-pigeon-blood-red-and-royal-blue-standards
- https://www.guildgemlab.com/news/sapphire-origin-unveiled-azad-kashmir/
- https://www.jckonline.com/?p=40287
- https://www.jckonline.com/editorial-article/podcast-jewelry-district-ep-139/
- https://www.ssef.ch/wp-content/uploads/2018/01/SSEF_Pigeonblood_Royalblue_Criteria_2017_HK.pdf

### Tried and could not open

- https://www.rruff.net/doclib/hom/fluorapatite.pdf: 403 Forbidden. Also fluorite.pdf and titanite.pdf at the same site. Not retried or worked around.
- https://www.gia.edu/gia-news-research/gem-cutters-reveal-beauty-chalcedony: Timed out twice. Gem-A used instead for chalcedony.
- https://www.gia.edu/gia-news-research/glory-green-gems: Timed out twice. Seen in search results only.
- https://www.gemselect.com/other-info/amethyst-gemstone.php: 410 Gone.
- https://www.jtv.com/blog/rhodolite-and-grape-garnet: 403 Forbidden.
- https://pricescope.com/community/threads/fanta-%E3%80%81mandarin-and-spessartine.262641: 403 Forbidden. Kept as a search-result-only source.
- https://www.gia.edu/gia-gem-project-various-gems-a-c and https://www.gia.edu/gia-gem-project-quartz: 404. These URLs were my guess.
- mindat.org: Not attempted, per instructions. It blocks automated reading. Sources in taxonomy-data.json that point to Mindat were not re-checked.

The IGS article on hue, tone and saturation opened as a paywalled preview, so only its headings and one line about GIA were read. No bot checks or blocks were worked around.
