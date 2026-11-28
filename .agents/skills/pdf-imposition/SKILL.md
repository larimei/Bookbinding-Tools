---
name: pdf-imposition
description: Implement or review PDF creation, page editing, signature planning, folio imposition and print export.
---

# pdf-imposition

Separate pure sheet planning from PDF rendering. Define page IDs, blanks, placements, rotations and sheet faces in typed structures. Test page counts 1, 3, 4, 5, 8, 16, 17 and multi-signature documents; verify each logical page appears exactly once. For eight pages expect face pairs [8,1], [2,7], [6,3], [4,5] for conventional folio before printer transforms. Handle rotations, page boxes, mixed dimensions, invalid ranges, unsupported encryption and cancellation explicitly. Use pdf-lib embedding, not rasterization by default. Preview and export share the placement plan. Reopen exported PDFs and verify dimensions and visible numbered fixtures. Require physical duplex/fold test before claiming print accuracy.
