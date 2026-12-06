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
