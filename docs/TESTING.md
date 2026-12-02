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
