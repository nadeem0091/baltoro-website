# Performance log

Targets (Update 02+03, Part A): Lighthouse mobile Performance ≥ 90, Total Blocking Time < 200 ms, LCP < 2.5 s, CLS < 0.1, INP < 200 ms, no "loaded too slowly" warning; Accessibility, Best Practices and SEO stay at 100; listing pages under 100 KB of HTML.

**How it is measured:** Lighthouse 13.5.0 on this computer (headless Chrome, simulated mobile throttling, or the desktop preset). Each number is the median of 3 runs. Pages:
- home `/`
- collection `/collection`
- a stone `/gems/aquamarine/4-21-ct-oval-aquamarine-bal-aq-00024`

This computer is slower than Google's PageSpeed servers, so its scores are lower than PageSpeed Insights for the same page. Compare rows measured the same way.

## 31 Oct 2026, owner's review (PageSpeed Insights, live site)

Performance 64 (mobile and desktop); TBT 22,370 ms mobile / 25,410 ms desktop; FCP 1.2 s / 0.3 s; "The page loaded too slowly to finish within the time limit". Accessibility, Best Practices, SEO 100.

## 1 Nov 2026, before Part A (live site, this computer)

| Page | Device | Perf | FCP | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|---|---|
| Home | mobile | 26 | 5.0 s | 11.7 s | 13,528 ms | 0 | 938 KB |
| Home | desktop | 39 | 1.7 s | 2.9 s | 1,991 ms | 0 | 970 KB |
| Collection | mobile | 39 | 2.8 s | 6.4 s | 1,256 ms | 0 | 566 KB |
| Collection | desktop | 82 | 1.2 s | 1.8 s | 96 ms | 0 | 637 KB |
| Stone | mobile | 56 | 2.2 s | 6.2 s | 626 ms | 0 | 521 KB |
| Stone | desktop | 77 | 1.2 s | 2.5 s | 114 ms | 0 | 642 KB |

Accessibility 100 (collection 98), Best Practices 100, SEO 100.

**Biggest cause:** the 3D library took 29.7 s of processor time on the home page, because Lighthouse draws WebGL in software.

**HTML size (raw):**

| Page | Size |
|---|---|
| Home | 464 KB |
| Collection | 615 KB |
| Gem page `/gems/aquamarine` | 311 KB |
| Stone | 240 KB |

## 1 Nov 2026, after Part A (local production build, this computer)

| Page | Device | Perf | FCP | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|---|---|
| Home | mobile | 64 | 1.8 s | 5.2 s | 553 ms | 0 | 662 KB |
| Home | desktop | 95 | 0.5 s | 1.2 s | 93 ms | 0 | 698 KB |
| Collection | mobile | 64 | 1.6 s | 4.7 s | 773 ms | 0 | 539 KB |
| Collection | desktop | 97 | 0.3 s | 1.1 s | 101 ms | 0 | 642 KB |
| Stone | mobile | 72 | 1.1 s | 4.6 s | 360 ms | 0 | 486 KB |
| Stone | desktop | 98 | 0.3 s | 1.1 s | 74 ms | 0 | 597 KB |

No "loaded too slowly" warning. Accessibility 100 (collection 98 → fixed afterwards: a hidden "Stones" H2 now sits between the H1 and the cards' H3s), Best Practices 100, SEO 100.

Every mobile run carried Lighthouse's warning "The tested device appears to have a slower CPU than Lighthouse expects", so the mobile numbers above are pessimistic. The real check is PageSpeed Insights on the live site after deploy.

**HTML size (raw / gzip):**

| Page | Before | After (raw) | After (gzip) | HTML markup only |
|---|---|---|---|---|
| Home | 464 KB | 176 KB | 26 KB | 72 KB |
| Collection | 615 KB | 169 KB | 21 KB | 83 KB |
| Gem page | 311 KB | 107 KB | 17 KB | 57 KB |
| Stone | 240 KB | 106 KB | 20 KB | 42 KB |

"HTML markup only" leaves out React's own copy of the page data, which Next.js always sends alongside.

**What is left on mobile:**
- React and Next.js start-up (one 228 KB script, about 1 s on a throttled phone). It can't be removed.
- The home headline is the largest paint. It waits for the display font and for the intro "rise" animation (spec 4.6). Shortening or dropping that animation would bring LCP down; that is a design decision for the owner.

## 1 Nov 2026, after Part A (live site, this computer, same method as "before")

| Page | Device | Perf (before → after) | LCP | TBT (before → after) | CLS |
|---|---|---|---|---|---|
| Home | mobile | 26 → 56 | 6.2 s | 13,528 → 682 ms | 0 |
| Home | desktop | 39 → 74 | 3.5 s | 1,991 → 77 ms | 0 |
| Collection | mobile | 39 → 58 | 5.8 s | 1,256 → 646 ms | 0 |
| Collection | desktop | 82 → 71 | 3.5 s | 96 → 91 ms | 0 |
| Stone | mobile | 56 → 45 | 6.7 s | 626 → 1,352 ms | 0 |
| Stone | desktop | 77 → 82 | 2.4 s | 114 → 60 ms | 0 |

Accessibility 100 on all three (collection was 98), Best Practices 100, SEO 100, no "loaded too slowly" warning. The live runs vary a lot between runs (stone mobile 45–48, desktop 68–83), more than the local ones.

**Why live is slower than the local build:** server response time.
- The servers (Vercel `iad1`) and the database (Neon `us-east-1`) are in the US. From this computer in Pakistan, requests go through Vercel's Singapore edge.
- The home page is cached at the edge: about 0.5 s to the first byte.
- The collection and stone pages are built on every visit (cache MISS): about 0.8 s.
- PageSpeed Insights tests from Google's servers, much closer to the US, so its numbers should be better than these. Its free API had used up its daily limit, so it couldn't be run here.

**Next step for speed (done below):** let the edge cache the collection and stone pages too.

## 1 Nov 2026, PageSpeed Insights (live site, after edge caching and image priority)

These are Google's own numbers, the same tool as the owner's review, run at pagespeed.web.dev.

| Page | Device | Perf | FCP | LCP | TBT | CLS | A11y | BP | SEO |
|---|---|---|---|---|---|---|---|---|---|
| Home | mobile | **98** | 1.1 s | 1.1 s | 30 ms | 0 | 100 | 100 | 100 |
| Home | desktop | **100** | 0.3 s | 0.3 s | 40 ms | 0 | 100 | 100 | 100 |
| Collection | mobile | **90** | 0.9 s | 3.4 s | 40 ms | 0 | 100 | 100 | 100 |
| Collection | desktop | **100** | 0.3 s | 0.6 s | 0 ms | 0 | 100 | 100 | 100 |
| Stone | mobile | **96** | 0.9 s | 2.7 s | 10 ms | 0 | 100 | 100 | 100 |

The stone page was `/gems/aquamarine/7-86-ct-emerald-aquamarine-bal-aq-00023`. No "loaded too slowly" warning.

**Before** (owner's review, 31 Oct): Performance 64, TBT 22,370 ms on mobile and 25,410 ms on desktop.

**Still open: mobile LCP on listing and stone pages (3.4 s and 2.7 s, target 2.5 s).** On the collection, the largest paint is the first card's gem drawing:
- 340 ms load delay;
- 950 ms download, measured right after a deploy, when the drawing file was not yet in the edge cache;
- 1,200 ms render delay, which is likely the phone drawing an SVG with hundreds of facets.

Possible fixes:
- serve the drawings above the fold as small WebP pictures instead of SVG;
- real stone photos (Cloudinary, already optimized) will replace the drawings for most stones anyway.
