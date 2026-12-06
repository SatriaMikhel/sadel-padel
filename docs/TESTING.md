# Verification checklist

Automated: run `node --test tests/booking.test.cjs`.

Manual browser checks (not yet recorded):
- 320/390/768/1440px: navigation, overflow, CTA, FAQ and readable form.
- Keyboard: skip link, menu Escape, focus and form errors.
- Valid inquiry: preview, copy, no outbound message when business number is empty.
- Invalid data: whitespace-only name, invalid phone, past slot and closing-time boundary.
- Clipboard denial: preview remains selectable.
- Reduced motion: ticker and reveals respect preference.
- Confirm every local asset and anchor; run Lighthouse on deployment and record results.

## Recorded verification — 2026-12-02

Source snapshot: `4a4a51292ea402be778c6c8f4ec2f6c8d1db0d58`.

- 8/8 existing unit-test scenarios passed when the fetched helper module and test source were executed in a JavaScript harness with an assertion adapter. This was not a run of the Node test runner.
- Browser entry script parsed successfully.
- Static scan found no unresolved local asset filenames, duplicate HTML IDs or unresolved internal anchor targets.
- Browser, deployment, visual, accessibility and Lighthouse checks remain pending: the testing environment could not reach the live site or clone the repository.

## V6 engineering audit — 2026-12-06

Baseline: `2ded577d4af42c8110241feea679dfc7685565bb`.

- Node.js 22.16.0: original tests 8/8 passed; expanded suite before the fix 15/16 passed (invalid calendar date reproduced); patched suite 16/16 passed, including Asia/Makassar and America/New_York runs.
- Chromium 144.0.7559.96 with Playwright: local form fixture passed preview, service selection/preview invalidation, extreme date, no-JavaScript and missing-validator cases; clipboard success/denial were stubbed. No real messages were sent.
- These results cover the tested helper and browser entry script with a form fixture, not the full deployed page. Full-page visual regression, responsive layout, keyboard/screen-reader testing, live WhatsApp, performance and deployment security headers remain unverified.
- Changes: validate actual calendar dates; validate before formatting; gate form display on successful initialization; synchronize service CTA selection and preview; clarify inquiry-only copy; correct hero typo. No new runtime dependencies.
- Reproduce unit checks with `node --check script.js` and `node --test tests/booking.test.cjs`.

## Content and design pass — 2026-12-06

Baseline f6a2a9c171b40a4ed76946320ee76bdee711de47. Connector-side source checks passed: unique IDs (24), resolved fragment anchors (41), service CTA values match all four option values, local asset references unchanged, rates before process, demo status visible in early hero, Indonesian document language, decorative ticker disabled, form hidden initially, old English UI labels absent (targeted check). These are static checks, not browser or human testing. Existing unit suite unchanged; rerun with Node. Verify keyboard navigation, responsive widths 320/390/768/1100/1440, long Indonesian labels, no-JS menu, focus, image contrast, and browser preview on the full page before claiming visual or production readiness. Live deployment was inaccessible from this environment.

### Recorded execution — design pass

Node.js 22.16.0: 16/16 existing tests passed; `node --check script.js` passed. Chromium 144.0.7559.96 / Python Playwright with controlled local form/navigation fixture: localized preview, valid preview/demo feedback, service selection and stale-preview invalidation, extreme invalid date, hidden form without JS or validator, clipboard success/denial (stubbed), mobile menu Escape/focus, anchor focus, resize reset, no-JS navigation markup fallback; zero page errors. Browser script blob SHA `6c3b1eee64b6476ca7a75e8e51d52d107399e135` matched GitHub exactly. Fixture does not include the full site CSS/assets; these tests do not prove responsive visual quality or WCAG compliance. No outbound messages sent. Full-page visual, human comprehension, screen-reader and live performance/deployment verification are still open. Local unit-test blob SHA `184e2c35c43162b92817bc54f1652efebb0a687d` unchanged.

## Sport editorial redesign — 2026-12-06

Baseline: de3605f924f45f013d9351174c87a589c3425d1b. Browser tests run with Node.js 22.16.0, Chromium 144.0.7559.96 and Python Playwright. Full-page HTML/CSS and exact previous JavaScript were inlined into a local browser document, using synthetic image placeholders with declared image dimensions (original binary assets could be inspected through GitHub but could not be copied into the local runtime). This is not a screenshot of the deployed website. No real messages or personal data used.

- Node unit test: 16/16 passed, syntax check passed; validator, entry script and unit-test files unchanged.
- Static structure: 24 unique IDs, 30 resolved fragment anchors; all four CTA service values match options; image alt/dimensions present.
- Browser widths 320, 390, 720, 768, 1024, 1100, 1101, 1440 and 1920px: no document horizontal overflow; navigation/form visible; mobile menu open/Escape/focus and desktop breakpoint checks passed.
- Browser: menu anchor focus, four service selections and localized preview, demo feedback, stale-preview invalidation, closing boundary rejection, clipboard success and denial (stubbed), native FAQ and no-JS fallback passed; page errors 0.
- Manual layout review of placeholder screenshots found gallery height issue; set explicit auto height and adjust aspect ratios/crop, rerun browser suite passed. Original images individually inspected through GitHub; no actual full-page original-image render or measured Lighthouse/CWV result. Full deployment, asset rights, screen reader, user comprehension, commercial facts/timezone and operational testing still unverified.
- Reproduce: `node --test tests/booking.test.cjs`, `node --check script.js`, `python tests/browser_layout.py` (optional Python dependencies and Chromium; see README). Tests in repository use local asset files, so a real clone can render original images. The browser test is not a full WCAG or security audit.

## Motion and interaction audit — 2026-12-06

Baseline: a786baa04d038b2882a0fa7c0c5a92e14ec58b64. Actual local Node.js 22.16.0: 21/21 unit tests passed (16 prior + 5 timing cases); `node --check script.js` and `node --check motion.js` passed. Chromium 144.0.7559.96 / Playwright full-page HTML/CSS/JS with placeholder images of corresponding dimensions: 29 unique IDs, 30 resolved anchors, all four service values mapped; 9 widths 320–1920 passed no document horizontal overflow and menu/form visibility. All four service previews, invalidation, close-time validation, clipboard stub success/denial, valid and invalid timing estimate, selected card, stale asynchronous clipboard completion, scroll entrance, pointer pan/reset, live reduced-motion change, touch viewport menu/FAQ and no-JS fallback passed. Zero page errors in those scenarios. No messages sent. Earlier browser runs timed out in the test harness because its evaluate expression returned a pending clipboard promise; corrected by using a block callback and reran successfully. This is not real-user testing, physical-device verification, WCAG compliance, frame-time profiling or live deployment testing. Original asset binaries remain unchanged but were not rendered in this environment. Reproduce with `node --test tests/booking.test.cjs` and `python tests/browser_layout.py`.

## Publication candidate — 2026-12-06

The prior local release evaluation reported 21/21 unit tests, nine viewport checks (320–1920 px), 32 resolved fragment links and zero page errors in the tested scenarios. Browser layout testing used the new actual concept images, not placeholders. Example data, session timing, preview, clipboard, motion, reduced motion and no-JS fallback were exercised. A local routed header regression test is included; live Vercel response headers, deployment, real-user comprehension, screen readers and measured Core Web Vitals remain unverified. This entry records prior local results, not a new execution on GitHub.

## Brand identity restoration — 2026-12-06

Scope: restore the original header monogram, footer logo and favicon; no JavaScript or booking-rule changes. Verify original image paths and blob hashes against the pre-release commit. New concept photography and social preview retained. Full browser regression and deployed visual verification not rerun for this correction.

## Playful sport editorial — 2026-12-06

Baseline 218fff67ebf9325a1710719475f29740ce70e0c7. Local Node v22.16.0: existing validator suite 21/21 passed, script syntax passed. Chromium 144.0.7559.96/Playwright: 40 unique IDs, 31 resolved fragment links, nine widths 320–1920 px passed no horizontal overflow and menu/form visibility; official tagline, copy hidden until valid review, per-field validation and focus, example data, structured summary and preview focus, four services, timing and closing boundary, invalidation, clipboard stub success/denial and stale completion, menu, FAQ, scroll/pointer/reset, live reduced motion, touch and no-JS fallback passed, zero page errors. Real new concept photographs rendered; original logo/monogram/favicon represented by placeholders in local environment, not committed. Local routed header test attempted but blocked by browser policy ERR_BLOCKED_BY_ADMINISTRATOR; no change to vercel.json. Live deployment, full original-brand rendering, accessibility compliance, measured CWV and user research remain open. Reproduce with node --test tests/booking.test.cjs and python tests/browser_layout.py. Original brand and photography blobs verified against baseline before main update.
