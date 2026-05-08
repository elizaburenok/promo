# Visual QA: leasing-promo-page

## Target
- Feature: `leasing-promo-page`
- Design baseline: https://www.figma.com/design/mYDzE1kDXmEnGfxzscELo6/%D0%A2-%D0%9B%D0%B8%D0%B7%D0%B8%D0%BD%D0%B3?node-id=718-22764&t=Df0BrSJFZ9mjDn6f-11

## Status
- Visual QA execution: **PARTIAL**
- Reason: automated Figma screenshot retrieval is currently blocked in this environment (tool call path rejects required node/file arguments), so pixel-level diff could not be completed in this run.

## Verified in implemented UI
- Narrative section order exists end-to-end (hero -> pains -> use-cases -> advantages -> calculator -> social proof -> FAQ -> application).
- Conversion path is present (primary CTA + repeated CTA + final form submit + success state).
- Calculator UX is progressive and includes required dimensions (type, amount, term, tax mode, scenarios, savings surfaces).
- Responsive behavior is present via component-level CSS Module breakpoints.

## Pending for full visual fidelity sign-off
- Exact typography match to Figma (font families, scale rhythm, line-height parity).
- Exact spacing rhythm and section paddings/margins.
- Color token parity against approved design tokens in Figma variables.
- CTA/button sizes, states, and hierarchy fidelity.
- Card/list/faq border radii and shadow intensity parity.
- Social-proof block logo treatment and partner brand visuals.

## Fix plan after baseline capture is available
1. Capture target frame screenshot from Figma node `718:22764`.
2. Capture current app viewport(s): desktop/tablet/mobile.
3. Compare by section and log deviations (type, spacing, color, component geometry).
4. Apply token/component adjustments only (no hardcoded values).
5. Re-run `npm run type-check` and `npm run build`.
6. Update this report to PASS/FAIL with concrete diffs resolved.

## Result
- Visual QA final verdict: **PENDING_BASELINE_CAPTURE**
