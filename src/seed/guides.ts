/**
 * Gem Guide drafts (spec 6: "write drafts from reliable sources, keep facts
 * conservative, save them as drafts for my review"). General gemology only,
 * in line with standard references such as GIA's Gem Encyclopedia. Claims
 * about Gilgit-Baltistan use only the origin facts in spec section 2.
 * Each guide is created with status "draft"; the Owner publishes it.
 */

export type GuideDraft = {
  species: string
  overview: string
  colors: string
  origins: string
  treatments: string
  care: string
  buying: string
}

export const GUIDE_SOURCES = 'Drafted from standard gemological references (for example GIA’s Gem Encyclopedia). To be checked by BALTORO before publishing.'

export const GUIDES: Record<string, GuideDraft> = {
  Aquamarine: {
    species: 'Beryl',
    overview:
      'Aquamarine is the blue to greenish blue variety of beryl, the same mineral family as emerald and morganite. It forms large, clean crystals, so eye-clean stones of several carats are common. Aquamarine is often called the jewel of Gilgit-Baltistan.',
    colors: 'Pale sky blue to deeper, slightly greenish blue. The most valued stones show a saturated, pure blue. Color is even in fine stones and usually looks best in larger sizes.',
    origins: 'Found in granite pegmatites worldwide, including Brazil, Madagascar, Nigeria and Pakistan. In Gilgit-Baltistan, the pegmatites of the Shigar Valley and around Skardu, Haramosh, Braldu and Nagar produce aquamarine and fine crystal specimens.',
    treatments: 'Heating is common: it removes greenish or yellowish tones and leaves a purer blue. The result is stable. BALTORO discloses whether each stone is heated, untreated, or unknown.',
    care: 'Hardness 7.5–8: good for everyday rings with sensible care. Clean with warm soapy water and a soft brush. Avoid sudden temperature changes and hard knocks.',
    buying: 'Look for even color and good saturation, then clarity: most aquamarine is eye-clean. A well-cut stone shows life across the whole face, without a dark or washed-out center.',
  },
  Tourmaline: {
    species: 'Tourmaline group',
    overview:
      'Tourmaline is a group of related minerals with the widest color range of any gem. One crystal can hold two or three colors along its length. It is a classic pegmatite gem.',
    colors: 'Pink and red (rubellite), green (verdelite), blue (indicolite), bicolor and watermelon, and many shades between. Color often looks different along and across the crystal, which the cutter must orient.',
    origins: 'Brazil, Afghanistan, Nigeria, Mozambique, Madagascar, the United States and Pakistan, among others. The pegmatites of Gilgit-Baltistan produce tourmaline.',
    treatments: 'Some tourmaline is heated to lighten or change color; some is irradiated (pink and red). Fracture filling occurs in included material. Each stone’s treatment is stated on its page.',
    care: 'Hardness 7–7.5. Warm soapy water and a soft brush. Avoid ultrasonic cleaners for stones with inclusions or fillings.',
    buying: 'Color decides value. Pink and green stones are often eye-clean; rubellite is usually more included, which is normal. Check that the color looks good face-up, not only from the side.',
  },
  Topaz: {
    species: 'Topaz',
    overview:
      'Topaz is a hard, bright gem found in many colors. Natural colorless and pale stones are common; golden, pink and orange colors are rarer. Topaz grows in pegmatites, often as large, clean crystals.',
    colors: 'Colorless, pale blue, golden yellow, sherry brown, orange, pink and, rarely, red. Golden-orange to pinkish-orange stones are often called imperial topaz.',
    origins: 'Brazil, Sri Lanka, Nigeria, Russia, the United States and Pakistan, among others. Gilgit-Baltistan’s pegmatites produce topaz crystals.',
    treatments: 'Most strong blue topaz on the market is irradiated and heated colorless topaz. Some pink topaz is heated or coated. Natural colors are stated as untreated when known.',
    care: 'Hardness 8, but topaz can split along one direction (cleavage). Avoid hard knocks, steam and ultrasonic cleaners. Warm soapy water is safe.',
    buying: 'Ask whether the color is natural. Look for a lively cut and even color; most topaz is eye-clean, so clarity should be high.',
  },
  Morganite: {
    species: 'Beryl',
    overview:
      'Morganite is the pink to peach variety of beryl, the same mineral as aquamarine and emerald. It is valued for soft, warm color and good clarity.',
    colors: 'Pale pink, peach and salmon. Color is often delicate and shows best in larger stones.',
    origins: 'Brazil, Madagascar, Afghanistan, Mozambique, the United States and Pakistan, among others. It is a pegmatite gem, and the pegmatites of Gilgit-Baltistan produce morganite.',
    treatments: 'Heating is common to remove a yellowish or orange tone and leave a cleaner pink. The result is stable.',
    care: 'Hardness 7.5–8. Warm soapy water and a soft brush. Avoid hard knocks.',
    buying: 'Look for clean, saturated pink with little brown. Most morganite is eye-clean. Larger stones show the color best.',
  },
  Apatite: {
    species: 'Apatite',
    overview:
      'Apatite is a phosphate mineral that gives bright blue, green and yellow gems. It is softer than most gems and is prized by collectors for its vivid color.',
    colors: 'Neon blue to greenish blue, green, yellow, violet and colorless.',
    origins: 'Brazil, Madagascar, Mexico, Myanmar and Pakistan, among others. The pegmatites of Gilgit-Baltistan produce apatite and well-formed crystals.',
    treatments: 'Some apatite is heated to improve color. Many stones are untreated; each listing says which.',
    care: 'Hardness 5: best for earrings, pendants or collections rather than everyday rings. Clean with a soft damp cloth. Avoid heat, acids and ultrasonic cleaners.',
    buying: 'Choose for color and setting. For rings, ask for a protective setting. Crystal specimens are valued for form and sharpness.',
  },
  Ruby: {
    species: 'Corundum',
    overview:
      'Ruby is the red variety of corundum. It is among the hardest and most durable gems. Fine, untreated rubies of good size are rare. Hunza is known for ruby found in marble.',
    colors: 'Red from pinkish to purplish to slightly orangy. The most valued stones show a strong, pure red with good brightness.',
    origins: 'Myanmar, Mozambique, Thailand, Sri Lanka, Madagascar, Tanzania, Afghanistan and Pakistan, among others. Hunza is known for ruby in marble.',
    treatments: 'Heating is very common and widely accepted. Some rubies are glass-filled (lead-glass) or diffusion treated; these are worth much less and need special care. Every treatment is disclosed.',
    care: 'Hardness 9: excellent for everyday wear. Untreated and heated rubies clean safely with warm soapy water. Glass-filled stones must avoid heat, acids and ultrasonic cleaners.',
    buying: 'Color first, then clarity, cut and size. Ask about treatment, and for important stones ask for a laboratory report.',
  },
  Spinel: {
    species: 'Spinel',
    overview:
      'Spinel was long mistaken for ruby, and some famous "rubies" in royal collections are spinels. It is hard, bright and often untreated. Hunza is known for spinel found in marble.',
    colors: 'Red, pink, orange-pink, purple, lavender, blue and grey.',
    origins: 'Myanmar, Sri Lanka, Tanzania, Vietnam, Tajikistan and Pakistan, among others. Hunza is known for spinel in marble.',
    treatments: 'Spinel is usually untreated. Heating is uncommon. Synthetic spinel exists, so laboratory reports help for important stones.',
    care: 'Hardness 8: good for everyday jewelry. Warm soapy water and a soft brush.',
    buying: 'Look for saturated, bright color. Spinel has no cleavage and is single-refractive, so a good cut shows strong, even sparkle.',
  },
  Sapphire: {
    species: 'Corundum',
    overview:
      'Sapphire is corundum in every color except red. Blue is the best known, but pink, yellow, orange, green, purple and color-change sapphires are also prized. It is one of the most durable gems.',
    colors: 'Blue from light to deep, plus pink, yellow, orange, green, purple, white and the pink-orange padparadscha.',
    origins: 'Sri Lanka, Myanmar, Madagascar, Thailand, Australia, Montana (USA), Kashmir and East Africa, among others.',
    treatments: 'Heating is very common. Some sapphires are diffusion treated (beryllium or titanium), which must always be disclosed. Untreated stones are rarer and usually cost more.',
    care: 'Hardness 9: excellent for everyday wear. Warm soapy water and a soft brush.',
    buying: 'Color, then clarity and cut. Ask whether the stone is heated or untreated; for important stones ask for a laboratory report.',
  },
  Emerald: {
    species: 'Beryl',
    overview:
      'Emerald is the green variety of beryl. Inclusions are normal and expected; gemologists call them the jardin (garden). Fine, clean emeralds are rare.',
    colors: 'Bluish green to pure green to slightly yellowish green. The most valued stones show strong, even green.',
    origins: 'Colombia, Zambia, Brazil, Ethiopia and Afghanistan, among others.',
    treatments: 'Most emeralds are treated with oil or resin to make fractures less visible. The amount varies from none to significant, and should always be stated.',
    care: 'Hardness 7.5–8, but inclusions make emerald less tough. Avoid ultrasonic and steam cleaners, heat and solvents. Wipe with a soft damp cloth.',
    buying: 'Color matters most. Ask about the degree of clarity enhancement; for important stones ask for a laboratory report. A protective setting is wise for rings.',
  },
  Garnet: {
    species: 'Garnet group',
    overview:
      'Garnet is a group of related minerals. Most people know deep red garnet, but the group also includes green (tsavorite, demantoid), orange (spessartine) and color-change garnets.',
    colors: 'Red, purplish red (rhodolite), orange (spessartine), green (tsavorite, demantoid), and color-change.',
    origins: 'Found worldwide, including India, Sri Lanka, East Africa, Madagascar, Brazil and Namibia.',
    treatments: 'Garnet is almost always untreated.',
    care: 'Hardness 6.5–7.5 depending on the type. Warm soapy water and a soft brush. Avoid sudden temperature changes.',
    buying: 'Pick for color and brightness. Dark red garnets can look black in small sizes; lighter cuts show more color.',
  },
  Peridot: {
    species: 'Olivine (forsterite)',
    overview:
      'Peridot is the gem variety of olivine. It is one of the few gems that comes in only one color: green, from yellowish to olive.',
    colors: 'Yellowish green to pure green. Stones with little brown or yellow are most valued.',
    origins: 'Arizona (USA), China, Myanmar, Vietnam and Tanzania, among others.',
    treatments: 'Peridot is usually untreated.',
    care: 'Hardness 6.5–7: fine for earrings and pendants, and rings with care. Clean with warm soapy water. Avoid acids, heat and ultrasonic cleaners.',
    buying: 'Look for a lively, pure green and good clarity. Small black inclusions and "lily pad" inclusions are typical.',
  },
  Amethyst: {
    species: 'Quartz',
    overview:
      'Amethyst is purple quartz. It is durable, widely available, and comes in sizes from small calibrated stones to large centerpieces.',
    colors: 'Light lilac to deep purple, sometimes with red or blue flashes. Deep, even purple is most valued.',
    origins: 'Brazil, Uruguay, Zambia, Madagascar and others.',
    treatments: 'Some amethyst is heated to lighten dark stones. Heating amethyst further turns it yellow to orange (sold as citrine). Synthetic amethyst exists.',
    care: 'Hardness 7. Warm soapy water. Long exposure to strong light can fade some stones.',
    buying: 'Look for even, saturated purple without color zoning visible face-up, and good clarity.',
  },
  Citrine: {
    species: 'Quartz',
    overview:
      'Citrine is yellow to orange quartz. Natural citrine is rare; much citrine on the market is heated amethyst or smoky quartz.',
    colors: 'Pale yellow to golden to reddish orange.',
    origins: 'Brazil, Bolivia, Madagascar and others.',
    treatments: 'Most citrine is heat-treated amethyst or smoky quartz. Natural, untreated citrine is stated when known.',
    care: 'Hardness 7. Warm soapy water and a soft brush. Avoid long exposure to strong light and heat.',
    buying: 'Look for even color without brownish tones, and good clarity. Ask whether the color is natural.',
  },
  Quartz: {
    species: 'Quartz',
    overview:
      'Quartz is one of the most common minerals, and its clear and colored varieties make durable, affordable gems and striking crystal specimens.',
    colors: 'Colorless (rock crystal), smoky brown, rose pink, and quartz with inclusions such as rutile or tourmaline needles.',
    origins: 'Found worldwide, including Brazil, Madagascar and the United States.',
    treatments: 'Smoky quartz may be irradiated. Many quartz varieties are untreated.',
    care: 'Hardness 7. Warm soapy water. Rose quartz may fade in strong light.',
    buying: 'For cut stones, clarity and cut matter most. For specimens, look at crystal form, sharp terminations and luster.',
  },
}
