# PDF Studio

The editor opens one local PDF (up to 500 MiB and 2,000 source pages). The import screen shows a limit only if the selected file exceeds it. Successful processing of large files depends on available browser memory and on the complexity of the PDF. Page editing uses pdf-lib in a dedicated worker. PDF.js renders the selected logical page and the visible sheet face. Closing or replacing the document terminates the export worker, destroys the PDF.js task and cancels active rendering. PDF.js fonts, character maps and WASM assets are served with the app.

Edited export copies source pages with their page boxes and combines source rotation with the editing rotation. Manual blank pages in this export use the visible size and source orientation of the first retained source page, or the first imported page if only blanks remain. Folio export embeds the intersection of CropBox and MediaBox as a PDF form and fits it proportionally into its half of each sheet. It accepts mixed sizes and keeps vector text and artwork. Each export creates a new document, with page content as its scope. Document metadata, bookmarks, attachments and the document tag tree are outside this scope.

Encrypted and unreadable inputs, invalid page boxes or rotations, non-unit UserUnit values, forms, optional-content layers and page annotations (including links) are rejected. Pages with PDF transparency groups can be exported as edited pages, but cannot be imposed. Other malformed or unsupported PDF internals can fail during preview or export.

A signature is a maximum-sized group of logical pages, with the final group padded to a multiple of four. Start blanks count toward the signature limit. Both sides of every sheet share the same dimensions, calculated from the visible, rotated source pages. Uniform pages retain their original visible size, with a sheet twice as wide as one page. Mixed sizes scale proportionally to the largest visible page height. Each half is as wide as the widest scaled page, so mixed aspect ratios can leave space at the sides. The layout adds no space above or below a placed page. If all retained pages are blank, the first source page determines the sheet size.

Each exported PDF page is one sheet face. Fronts and backs are paired in order. Print at 100% using paper that fits the exported sheet and flip along the edge parallel to the fold. Print and fold a test sheet to check the order and orientation. Printer duplex controls are driver-dependent, as described in [Adobe Reader's printing instructions](https://helpx.adobe.com/reader/desktop/print-pdfs.html).

The automated checks reopen synthetic edited and imposed PDFs and verify page boxes, dimensions, ordering and visible text placement. Physical duplex and folding require a printer.

## Split sheets

The split export uses the edited page order and the combined source and editor rotations. For each page, it exports the left half followed by the right half, split at the center of the visible CropBox and MediaBox intersection. Blank pages also yield two halves. The output retains vector graphics at their original size. It clips the artwork to each half and is unsuitable for redaction. Pages with transparency groups are rejected with the original page number.
