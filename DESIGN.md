# Bookbinder Studio design system

## Intent

Bookbinder Studio is a working surface for an atelier: measured, quiet and
purposeful. The interface favours drawing-board cues—fine rules, dimensional
linework and carefully grouped controls—over promotional decoration. It stays
clear while a maker is handling a document or checking a physical measurement.

## Visual plan

- **Colour:** `#F8F7FA` canvas, `#FFFFFF` work surface, `#E5DCF2` quiet
  selection/secondary surface, `#76599B` operational accent, `#DDD6E5`
  rules, and `#302B37` text. CSS semantic variables are the only source for
  these core values.
- **Type:** Geist Variable provides the interface voice; Georgia is reserved
  for the small number of tool and brand headings. Body copy is compact and
  highly legible, with deliberate sentence-case labels.
- **Layout:** an 1180px measured workbench, a ruled header and page headings
  which introduce the job without dominating it. Tool panels use one quiet
  border, 8px corners and a 20–24px internal rhythm. Desktop workspaces have
  a clear input/output split; narrow screens stack in task order.
- **Technical character:** diagrams remain the visual focus. Violet is used
  for meaningful states, dimensions, focus and primary action—not as ambient
  decoration. Buttons are rectangular controls, not floating calls to action.

## Deliberate restraint

The previous atmospheric wash, large display treatment, lift-on-hover cards
and mixed paper colours read more like a marketing entry point than a workshop
tool. This system removes those generic signals. It avoids gradients, glow,
non-essential motion, pill badges and deep card stacks. The memorable detail is
the consistent fine-rule, drafting-table language rather than an ornamental
hero treatment.

## Tokens and accessibility

`src/index.css` owns the semantic colour, spacing, radius, type and focus
tokens. Components consume semantic variables such as `--surface`, `--border`,
`--primary` and `--foreground`; component CSS must not introduce a competing
palette. Interactive controls retain a visible 3px focus ring, supplied
labels, a minimum 36px target where practical, and responsive layouts that do
not create horizontal scrolling.

## Design System

- Read design-system/bookbing-tools/MASTER.md before UI work.
- Use the approved design tokens as the single source of truth.
- Do not introduce arbitrary colors, fonts or spacing values.
- Reuse existing UI components.
- Keep the implementation consistent with the design system.
- Do not modify the design system without explicit approval.
- Verify visual changes using Playwright.
- Preserve business logic during UI-only refactoring.
