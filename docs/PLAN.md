# Implementation plan

- PDF Studio: import and edit one local PDF, render only visible previews, and export edited pages in a worker.
- Plan folio faces from logical pages and derive a common sheet size from the visible source pages. Preview and export use the same placements, with no added vertical padding.
- Verify with synthetic numbered pages, edge counts, unsupported inputs, and reopened exports. Physical duplex and folding remain a separate check.

- [ ] Implement square-backed case layout using measured board width, explicit allowances and verified flat-layout arithmetic; keep final fit subject to physical trial.
- [ ] Validate millimetre inputs, share geometry between SVG, cutting list and text export, and test independent examples and invalid inputs.
- [ ] Run unit, browser, type, lint and build checks; inspect responsive screenshots and review the change.

- [ ] Deliver the application shell, responsive navigation, homepage and clearly-labelled UI foundations for `/booklet` and `/cover-calculator`.
- [ ] Keep the cover calculator in planning-preview state: no unverified geometry formula, export, or simulated calculation result will be shipped in this change.
- [ ] Check the new shell with TypeScript, lint/build and Playwright screenshots at 1440, 768 and 375 px, then review and commit the diff.
- [ ] Scaffold React/Vite/TypeScript, routing, design tokens and CI checks.
- [ ] Build synthetic PDF fixtures and pure unit conversion / folio planner with tests.
- [ ] Add PDF import, page editing, preview, worker-based export and browser tests.
- [ ] Verify physical duplex printing and folded numbered samples.
- [ ] Document a cover construction method, verify formulas with measurements, then implement calculator and SVG.
- [ ] Add accessibility, responsive QA, error handling and licensing notices.
- [ ] Deploy static build only after checks pass.

Open decisions: supported binding methods, formula provenance, PDF size limits, advanced layout scope, hosting and project license.

## UI refinement — 2026-11-28

- Design review follow-up: persist a standalone atelier design system, a local
  HTML specimen and matching JSON/CSS tokens. Assume light mode and existing
  local font resources. Verify token parity, contrast and responsive rendering
  before review. Application implementation is outside this milestone.

- Scope: visual and interaction presentation only for the shell, home, PDF
  studio and cover calculator. Preserve routes, domain logic, exports and data
  shapes.
- Assumption: existing Geist and system serif assets remain sufficient; no
  external fonts or packages are needed.
- Milestones: document the atelier design system; centralize semantic tokens;
  align shared controls and tool panels; inspect desktop/tablet/mobile
  screenshots; run lint, types, unit tests, browser tests and production build.

- Split the current PDF by the midpoint of each visible page, in left-then-right order. Verify all quarter turns in the geometry tests and render the reopened export with cropped, rotated and blank synthetic sheets.
- Simplify the cover calculator to six inputs and three shared planning measurements. Verify the straight-back model with manual examples, invalid inputs, an exported list, and responsive screenshots.
- Localize both tools and the app shell via German and English JSON dictionaries. Keep language choice local, and verify live switching, localized errors, and the cover download.
