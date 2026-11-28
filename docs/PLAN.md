# Implementation plan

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
