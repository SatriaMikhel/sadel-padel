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
