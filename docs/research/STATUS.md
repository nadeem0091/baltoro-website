# Research status (Update 02+03)

Any new session: read this first, then `docs/UPDATE_02_03_PLAN.md`.

## Done
- **Taxonomy (Part B):** `taxonomy.json` and `taxonomy.md`: 130 nodes, 71 specimen species, 5 size classes. Turned into `src/seed/taxonomy-data.json`.

- **Colors (Part C):** `colors.json` and `colors.md`: 114 shades in 14 families, 11 lab-only terms, color ranges for 110 gems. Turned into `src/seed/colors-data.json` (111 shades: 3 held back).

- **Gem Guide sample (Part F):** `gems/aquamarine.md` (notes, every claim with its URL and access date, and how each price range was set) and `gems/aquamarine.json` (what the import puts into the admin as a Draft). Researched 6 Nov 2026. **Waiting for the owner's approval** of depth, tone, layout and price format.

## Next
- After the owner approves Aquamarine: Batch 1 (Beryl family: emerald, morganite, heliodor, goshenite, red beryl; Tourmaline, Topaz, Corundum, Spinel, Peridot, Apatite, Garnet; Quartz and chalcedony), one notes file and one JSON file per gem.

## Open questions for the owner
1. **Pakistan claims:** 70 claims wait in `pakistan-review.md`. Mindat blocks automated reading, so these need a person's browser.
2. **Size classes:** the numbers in `src/domain/specimen.ts` are a choice between disagreeing sources. No source gives one for museum.
3. **Ruby and spinel labels:** older papers say Hunza; Mindat now places the Aliabad and Ganish mines in Nagar District.
4. **Batakundi sapphire:** a GIA excerpt says Pakistan-controlled Kashmir; Mindat says Mansehra, Khyber Pakhtunkhwa. Purple sapphire stays unconfirmed, and the wording of any listing is the owner's decision.
5. **Lapis lazuli:** rests only on Mindat records for Mohmand District.

6. **Held-back shades:** Fanta, Chocolate and Grape are possible trademarks. Add them, or leave them out?
7. **Pigeon's blood and royal blue:** labs disagree (SSEF and Gübelin refuse any treatment; GRS and GIT accept some heated stones). Should the stone page name the lab that issued the term? Suggested: yes.
8. **Padparadscha, Paraíba, alexandrite as gem types:** the labs' definitions need tests a seller cannot do by eye. Should listing under these types require a lab report? Business decision.
9. **Seafoam:** one dealer shows it with a registered mark. Kept because your brief names it.

10. **Aquamarine prices:** public price data is thin. The price guide stays Hidden until you choose Public or Trade members only. Three of the five rows are low confidence.
11. **Pakistan aquamarine:** no Geological Survey of Pakistan or PGJDC text was opened, no production figures or mine elevations exist in the sources, and Chitral rests on one source. Papers that could add detail (Agheem 2014 on Shigar gems; the 2021 Chumar Bakhoor paper) sit behind publisher logins.

## Could not be checked here
- The tone and saturation scales come from an open textbook and trade pages, not a GIA chart. Confirm with GIA course materials before any public page names GIA.
- Current IMA names for liddicoatite, opal, lepidolite and the feldspar varieties (Mindat blocked).
- The LMHC padparadscha sheet was not opened. Read it before writing any public definition (Part C).
- Geological Survey of Pakistan "Gems and Gemmology in Pakistan 2010" was too large to read. Reading it by hand could confirm several claims.
- fineartminerals.com categories (6 Nov 2026): the site shows a bot check, so only names visible in search results were read; 17 were added (`docs/research/taxonomy-extra.json`). To finish, open https://fineartminerals.com/all-categories/ in Chrome with the Claude extension connected, and ask Claude to read the full list.
