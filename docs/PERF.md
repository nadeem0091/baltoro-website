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
