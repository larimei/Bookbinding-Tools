# Bookbinding Tools design system

Status: proposed for review. The application uses the name Bookbinder Studio.
Open [preview.html](preview.html) for the visual specimens. [tokens.json](tokens.json)
is the editable token reference and [tokens.css](tokens.css) is its CSS counterpart.
For later implementation, use this master unless an approved file in `pages/`
specifies a route-level exception.

## Direction and application audit

A light bookbinding atelier with warm paper, muted lavender and editorial
headings. Let the working material carry the visual identity: numbered pages,
fold lines, board outlines and dimensions. Align copy, controls and drawings
to the same left edge. Reserve violet for actions, selection and drafting marks.

The React/Vite app has a shared header with tool links and a language selector.
The home page introduces the two tools. PDF Studio has file import, a page picker,
editing commands, page preview, split export and folio planning. The cover
calculator pairs a measurement form with a live SVG and downloadable dimensions.
The current foundation includes Geist Variable, Georgia, Lucide, native controls
and a shadcn Button primitive. Retain these resources for the proposal.

UI UX Pro Max provided the persisted master structure and a minimal, grid-based
direction. The workshop layouts and palette below adapt that direction to the
actual app. This review proposal is for light mode.

## Color roles

| Token | Value | Use |
| --- | --- | --- |
| `background` | #F8F6F3 | Warm off-white around the work area |
| `surface`, `paper` | #FFFFFF | Panels and document paper |
| `muted` | #F2EDF5 | Preview mat, subtle hover |
| `secondary`, `board` | #E5DCF2 | Selection fill and board drawing |
| `foreground` | #302B37 | Text and labels on light surfaces |
| `muted-foreground` | #665E6D | Hints, captions and metadata |
| `primary` / `primary-foreground` | #76599B / #FFFFFF | Primary actions and links |
| `border` / `input` | #DDD6E5 / #8E819D | Decorative dividers / recognizable control outlines |
| `ring` | #76599B | Keyboard focus outline |
| `spine`, `dimension`, `block-guide` | #D1C0E4, #654B86, #665E6D | Spine fill, measurement lines and dashed book block guide |
| `destructive` / `destructive-surface` | #952D47 / #FBEEF2 | Errors and destructive controls |
| `warning` / `warning-surface` | #744A23 / #FCF3E7 | Fit and print cautions |
| `success` / `success-surface` | #365F48 / #EFF6F0 | Completed operations |
| `disabled` / `disabled-foreground` | #EEEBEF / #625B66 | Unavailable controls |

Use opaque semantic pairs. Use dark ink on pastel selections. Draw meaningful
boundaries with the stronger input or dimension color. Map CSS tokens to the
existing Tailwind and shadcn theme variables at the theme boundary when
implementing. Keep preview mats separate from the white PDF paper.

## Typography

Use Fraunces (Georgia fallback) for editorial headings and Inter (system UI
fallback) for instructions, controls and values. The preview opens with this
pairing, with Source Serif 4 and Source Sans 3 or Georgia and Geist Variable
available for comparison on the same type scale. Fraunces and Inter are local
variable fonts with [Fraunces licensing](fonts/fraunces-OFL.txt) and
[Inter licensing](fonts/inter-OFL.txt). The Source comparison uses local Adobe
release files with [Source Serif 4 licensing](fonts/source-serif-4-OFL.md)
and [Source Sans 3 licensing](fonts/source-sans-3-OFL.md).
Use tabular figures for measurements and page numbers, sentence case for
controls, and a maximum prose measure of 68ch.

| Role | Family | Size | Weight | Line height |
| --- | --- | --- | --- | --- |
| Page title, H1 | Editorial | 32–48px fluid | 400 | 1.12 |
| Section heading, H2 | Editorial | 24px | 400 | 1.25 |
| Subheading, H3 | Body | 16px | 600 | 1.4 |
| Lead | Body | 18px | 400 | 1.55 |
| Body and numeric inputs | Body | 16px | 400 | 1.55 |
| Field and button labels | Body | 14px | 600 | 1.4 |
| Caption or helper | Body | 13px | 400 | 1.4 |
| Measurement | Body | 20px | 600 | 1.25 |

Use −0.03em tracking for the page title only. Allow titles, filenames and
translated controls to wrap.

## Spacing, shape and responsive layout

- Use a 4px base grid at the default font size. Use 4/8px within controls,
  12/16px within field groups, 20/24px within panels, and 32/40/48/64px for
  larger separations. Tokens use rem so spacing follows user text preferences.
- Use square paper and SVG drawing frames, 4px control corners and 8px work panel
  corners. Use a single 1px rule. Work surfaces are flat. A floating menu can
  use the one soft popover shadow.
- Below 768px, use one column with 16px page gutters. Keep tool links reachable
  by a labeled disclosure when the header cannot fit. Stack controls, previews
  and exports in workflow order.
- From 768px, use 24px gutters and allow two tool links per row. Settings and
  previews stay stacked where controls or drawing labels would crowd.
- From 1024px, use paired input and output columns with a 24px gap. The input
  column can use a 352px measure and the output column takes remaining space.
  Cap the overall workspace at 1180px. At any width, wrap action groups and
  allow grid children to shrink. Use the 48rem and 64rem breakpoints as literal
  CSS media queries because custom properties do not resolve there.

## Component recipes

| Component | Specification |
| --- | --- |
| Header and navigation | One ruled row, clear tool names, active underline and `aria-current="page"`. Preserve a visible language label or accessible name. |
| Home tool links | Two ruled rows or columns with descriptive labels and small technical specimens. Keep the whole link operable and use an obvious keyboard outline. |
| Buttons and links | Violet fill for the main action in each task section, outlined surface for secondary commands, underlined inline links for references. Use text labels for export and destructive actions. Use Lucide line icons for supporting cues. |
| Field, select and units | White surface with a strong border, visible label, persistent unit and concise hint. Associate hints and errors with the control. Use a decimal keyboard where appropriate. |
| PDF import and page editor | Put “Choose PDF” in the empty state with a local processing note. After import show the filename and close action. Make reorder, rotate, insert and delete reachable by keyboard and pointer. |
| Folio and split output | Keep split separate from folio settings and exports. Label signature, sheet and face. Use a dashed fold line, white paper and a nearby text summary. Preserve explicit blank-page labels. |
| Cover calculator | Group measurements in entry order, then show the result list and the labeled drafting diagram. Align numbers and include mm. At narrow widths, retain the readable text equivalent when SVG labels shrink. |
| Status and errors | Use inline messages near the affected area. Pair semantic color with explicit wording and recovery steps. Preserve entered values. Reserve space for previews while loading. |

## Interaction and accessibility

- Default control height and icon-button hit area are 44 CSS px. Leave
  8px between neighboring controls. Preserve visible labels and native button,
  field, link and selection semantics.
- Hover deepens primary fill or adds a muted fill on secondary controls.
  Pressed uses the darker primary color or stronger secondary fill. Selected
  uses lavender with a border, underline or other persistent cue.
- Focus uses a 3px opaque violet outline with a 2px offset. Use a light gap
  when the ring would touch a dark fill. Keep the entire focused control visible.
- Disabled controls use a semantic disabled state and muted treatment. Busy
  controls prevent repeat submissions, keep their footprint and expose a
  readable status. Announce completion or failure once in the relevant region.
- Use a 120ms hover and 160ms state transition when useful, limited to colors
  and borders. Respect reduced motion and keep feedback immediate.
- Target WCAG 2.2 AA in implementation. Normal text requires 4.5:1, large
  text 3:1, and meaningful graphical and control boundaries 3:1. Verify
  keyboard order, skip link, semantic headings and screen reader labels.
  Use `aria-invalid` and linked inline messages for invalid fields.
- Check 320px reflow, 200% text enlargement and both languages. Use 375, 768,
  1024 and 1440px for visual review. Keep dimensions and units readable outside
  the diagrams and preserve consistent precision with export.

## Anti-patterns

- Marketing heroes, decorative statistics, gradients, glow and glass effects.
- Floating cards, nested cards, pill controls and shadowed drawing surfaces.
- All-caps labels, excessive tracking and monospace for general prose.
- Color-only states, faint outlines on functional controls, hover-only help,
  unexplained disabled exports and pointer-only editing.
- Placeholder labels, clipped units, and changing preview scale or geometry
  through decorative styling.
