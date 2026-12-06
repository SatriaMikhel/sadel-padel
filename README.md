# SADEL Padel

A responsive company-profile and booking-inquiry prototype for a padel and community brand.

[Live demo](https://sadel-padel.vercel.app) · [Testing checklist](docs/TESTING.md)

## Problem & objective
Help prospective visitors discover court rental, coaching and open play, understand the venue concept, and prepare a structured booking inquiry without navigating several separate pages.

## Design direction
Forest green, lime accents, sports imagery and editorial typography communicate an approachable community-oriented identity. Indonesian is the interface language; English is reserved for the brand slogan. The hero identifies the product, services, and intended audience; unconfirmed facts are explicitly marked. The page leads from discovery to service selection, facilities, practical session information, inquiry and FAQ. The responsive editorial grid uses visible service choices instead of a carousel.

![Court imagery used in the design](assets/sadel-rally.webp)

## Features
- Responsive single-page layout with section navigation and service selection.
- Booking inquiry form with local date/time, duration, contact and required-field validation.
- Read-only message preview, clipboard copy and optional WhatsApp handoff.
- Lazy-loaded WebP photography, reduced-motion support and keyboard focus styles.

## Implementation
HTML5, CSS3 and vanilla JavaScript; no build step or backend. `booking-rules.js` isolates validation from the DOM. The browser constructs the inquiry locally. Configure the business number in `script.js` only when a real number is confirmed. Preparing a summary does not send a message; WhatsApp is a separate explicit action.

## Run locally
Open `index.html`, or run `python -m http.server 8000` and open http://localhost:8000.
Run the validation tests with `node --test tests/booking.test.cjs` (Node.js 18+).

## Scope & limitations
This is a portfolio prototype, not a real-time reservation platform. No availability checks, payments, database, or confirmed reservations. Address, rates, contact number and imagery provenance require confirmation before commercial use. No measured conversion or client outcome is claimed. Times use the visitor's local clock; configure venue timezone before real deployment.

## Evaluation
See [design and content decisions](docs/DESIGN.md), [product scope](docs/PRODUCT.md) and the test checklist for expected behaviors. Browser, assistive technology and performance measurements must be recorded after execution.

## Credits
The active rally, clubhouse, racket and friends photographs are AI-generated concept imagery, not actual facilities or customers. The social preview was created for this project. The original SADEL logo, monogram and favicon are retained as the brand identity; confirm asset rights before commercial reuse.

## Full-page layout regression checks

Optional development tooling: Python, Playwright, Beautiful Soup and Chromium. Run `python tests/browser_layout.py` after installing Playwright and beautifulsoup4 and providing Chromium (`CHROMIUM_PATH` if not `/usr/bin/chromium`). Set `SADEL_SCREENSHOTS=1` to capture layout screenshots. The test inlines local source and image files to avoid external network requests; no runtime dependencies are added. See [recorded limitations](docs/TESTING.md).

### Interaction and motion

`motion.js` is an optional progressive enhancement for one-shot scroll entrances and fine-pointer hero pan. CSS transitions communicate control states. Reduced motion disables decorative transforms and entrances; all information and actions remain available. The form uses the shared `sessionTiming` helper for a live simulated end-time estimate (not availability). No additional runtime libraries.

## Publication candidate

Use the example-data button to explore the booking demo without real personal information. `vercel.json` defines security headers; verify actual response headers after deployment. `python tests/release_headers.py` checks the configured policy in a local routed browser.

## Brand and booking experience

The official tagline is **Sad? Ayo Padel!**. Original logo, mascot, monogram and favicon remain protected; only supporting imagery and UI may change without separate identity approval. The form groups session details and player details, displays inline validation and only offers copy after a valid structured summary. Raw text remains available for manual copy.
