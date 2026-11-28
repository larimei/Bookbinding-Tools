# Bookbinder Studio — Agent Instructions

## Product
Build a local-first, accessible web app for bookbinding. Two primary routes: `/booklet` (PDF page editing and imposition) and `/cover-calculator` (case geometry and cutting lists). Default to German UI, with translation-ready strings. Use the reference sites for functional research, not visual copying.

## Stack and boundaries
- React, strict TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router.
- pdf-lib for PDF mutations/export; PDF.js for preview; Web Workers for expensive processing.
- Zod for untrusted settings; Zustand only for shared state; SVG for cover diagrams.
- Keep pure domain algorithms in `src/domain/`; no React, DOM or storage dependencies there. Put PDF adapters in `src/lib/pdf/`, workers in `src/workers/`, feature UI in `src/features/`.
- Do not add a backend, analytics, accounts, remote font requests or new dependencies without a documented need. Never upload user PDFs or persist them by default. Revoke object URLs and release rendering resources.

## Design
Use warm lavender surfaces (#F8F5FC, #E9DDF7), primary accent #7954A1, text #30263D and white panels. Use semantic CSS tokens, locally hosted Inter/Fraunces if available, restrained shadows, accessible contrast, visible focus, keyboard controls, responsive layouts. Avoid excessive gradients, decorative cards and hidden controls. Preview and export must use the same domain plan.

## Domain correctness
- Use mm for cover geometry and PDF points for PDF geometry; centralize conversion (`pt = mm * 72 / 25.4`). Round only for display. Reject non-finite, invalid and impossible inputs.
- Distinguish logical pages, physical sheets, sheet faces, signatures, source rotation and printer duplex orientation. Use explicit blank-page sentinels. Do not lose or duplicate pages unless requested.
- Implement folio first. For eight logical pages the conventional left-to-right face pairs are [8,1], [2,7], [6,3], [4,5]; verify rotation and duplex separately with physical test prints.
- Preserve vector content where practical. Define behavior for CropBox, MediaBox, page rotation, mixed sizes, encrypted/corrupt PDFs and unsupported annotations. Never silently flatten or discard content.
- Cover geometry must identify the binding method, cite verified formulas or document assumptions, separate measured spine width from derived width, and reject impossible dimensions. Do not label unverified formulas as production-ready. SVG and cutting list must consume the same result.
- Research upstream Bookbinder JS MPL-2.0 obligations before copying or adapting code; record provenance and notices. Do not copy proprietary reference code or assets without permission.

## Agent workflow
1. Inspect repository, existing tests and relevant skills before edits.
2. For multi-file or risky tasks, update `docs/PLAN.md` with scope, assumptions, tests and milestones.
3. Implement the smallest complete change. Add or update tests, including negative cases. Do not modify unrelated files or revert user changes.
4. Run relevant checks and inspect real browser screenshots for UI changes. Do not claim tests ran unless they did.
5. Review the diff for correctness, security, accessibility and licensing. Report files changed, checks with results, limitations and next steps. Never weaken tests to pass.

## Quality gates
Once scaffolded, define and maintain scripts: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e`, `npm run build`. Unit tests must cover domain boundaries; browser tests must cover import, settings, preview, export and invalid inputs. Use synthetic numbered PDFs, never private user documents, as fixtures. CI runs all checks. No feature is complete with broken checks or unacknowledged limitations.

## Skills
Use the matching project skills in `.agents/skills/`: `frontend-design`, `pdf-imposition`, `cover-geometry`, `browser-qa`, `code-review`. Read only the relevant skill. Ask for clarification when a physical binding convention or destructive operation cannot safely be inferred; otherwise document reasonable assumptions.
