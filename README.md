# JANWOL · 잔월 — Korean saju reading, English storefront

[![Live](https://img.shields.io/badge/live-janwol.pages.dev%2Fen-0b0b0c)](https://janwol.pages.dev/en/)

![JANWOL — 39-page Korean saju reading](en/assets/og.jpg)

A static storefront for a paid digital product: a 39-page English reading of a
Korean four-pillars (saju) birth chart, computed per chart and delivered by email.
No framework, no build step, no backend of its own — the whole funnel is a few
HTML pages that load in one request each.

- **English storefront** — https://janwol.pages.dev/en/
- **Korean storefront** — https://janwol.pages.dev/
- **Free 3-page preview** — https://janwol.pages.dev/preview/
- **Mini tool** (2027 zodiac year + birth-year compatibility, computed in the browser) — https://janwol.pages.dev/minitool/

## What is in here

| Path | What it is |
| --- | --- |
| `index.html`, `app.js`, `style.css` | Korean storefront: product cards, FAQ, the order form and the payment step that appears after an order is submitted |
| `en/` | English storefront, own copy and assets; same funnel shape, written separately rather than translated line by line |
| `preview/` | The free-preview widget: the first three pages render in place, the rest stay locked, and an order can be placed inside the preview without leaving to another page |
| `minitool/` | Standalone tool that reads a birth year against the 2027 zodiac year and two birth years for compatibility. Everything is calculated in the browser; no input leaves the page |
| `config.js` | Single point of runtime configuration — products, prices, checkout copy, intake endpoints |
| `tracking.js` | Small event wrapper used by every page (page view → preview open → sample click → order submit), so the funnel can be read without a third-party analytics script |
| `assets/`, `sample/` | Hero and Open Graph images, preview crops, and the public 3-page sample PDF |
| `zodiac_cards/` | Card-news decks published for social channels, grouped by deck so a single card can be replaced without touching the rest |
| `robots.txt`, `sitemap.xml` | Indexing hints for two languages |

## How the funnel works

1. **Landing page** explains the product, shows three real pages from the sample, and states the numbers that back the reading (solar terms checked, day pillars checked against calendar tables, classical citations).
2. **Preview** opens the sample in place — the reader sees the same type and length they will receive before paying.
3. **Order** asks for four things (name, email, birth date, birth time) and submits to a small serverless endpoint that records the order and returns the payment step.
4. **Delivery** is a PDF sent to the address given at checkout, within 24 hours (48 for the version with a written question).

The report itself is produced outside this repository; the site only takes the order and shows the sample.

## Stack

- Vanilla HTML, CSS and JavaScript — no bundler, no runtime dependencies
- Cloudflare Pages for hosting; GitHub Pages serves a redirect only
- Google Apps Script as the one serverless endpoint (order intake, event log)
- Python for the report render and for the card decks checked into `zodiac_cards/`

## Running it locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080/ (Korean) or /en/ (English)
```

Any static file server works. The pages have no build step, so editing a file and
reloading is the whole loop.

## Notes

- Copy, prices and product structure live in `config.js` and in the two landing pages; there is no CMS in the loop on purpose.
- Both languages are written separately, not machine-translated: the Korean page sells the yearly reading, the English page explains what saju is before it sells anything.

## License

The code is published for reference. The JANWOL name, the copy, the card decks and the report content are © JANWOL — please do not reuse them as your own product.
