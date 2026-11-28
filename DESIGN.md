# Bookbinder Studio design system

Read the [approved design system](design-system/bookbinding-tools/MASTER.md)
before making UI changes. The [HTML preview](design-system/bookbinding-tools/preview.html)
shows the typography and work surfaces.

The app imports the [approved CSS tokens](design-system/bookbinding-tools/tokens.css)
directly. Map Tailwind and shadcn roles to those tokens in `src/index.css`.
Keep the matching JSON export in sync and use local font assets.
Reuse existing components and preserve tool behavior during UI changes.

Verify visual changes with Playwright on desktop, tablet and mobile.
