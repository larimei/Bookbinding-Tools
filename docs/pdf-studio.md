# PDF Studio

The editor opens one local PDF (up to 50 MiB and 500 source pages). Page editing uses pdf-lib in a dedicated worker. PDF.js renders the selected logical page and the visible sheet face. Closing or replacing the document terminates the export worker, destroys the PDF.js task and cancels active rendering. PDF.js fonts, character maps and WASM assets are served with the app.

Edited export copies source pages with their page boxes and combines source rotation with the editing rotation. Manual blank pages in this export use the visible size and source orientation of the first retained source page, or the first imported page if only blanks remain. Folio export embeds the intersection of CropBox and MediaBox as a PDF form and fits it proportionally into its half of each sheet. It accepts mixed sizes and keeps vector text and artwork. Each export creates a new document, with page content as its scope. Document metadata, bookmarks, attachments and the document tag tree are outside this scope.

Encrypted and unreadable inputs, invalid page boxes or rotations, non-unit UserUnit values, forms, optional-content layers and page annotations (including links) are rejected. Pages with PDF transparency groups can be exported as edited pages, but cannot be imposed. Other malformed or unsupported PDF internals can fail during preview or export.

A signature is a maximum-sized group of logical pages, with the final group padded to a multiple of four. Start blanks count toward the signature limit. Each exported PDF page is one sheet face. The export pairs the front and back of each landscape sheet in order and does not add printer-specific rotation or bleed. Use the selected paper size, 100% scaling and duplex short-edge flipping as the initial setup. Check one synthetic numbered sheet on the intended printer before a run, then fold it and confirm the order and orientation. Printer duplex controls are driver-dependent, as described in [Adobe Reader's printing instructions](https://helpx.adobe.com/reader/desktop/print-pdfs.html).

The automated checks reopen synthetic edited and imposed PDFs and verify page boxes, dimensions, ordering and visible text placement. Physical duplex and folding require a printer.

## Split sheets

The split export uses the edited page order and the combined source and editor rotations. For each page, it exports the left half followed by the right half, split at the center of the visible CropBox and MediaBox intersection. Blank pages also yield two halves. The output retains vector graphics at their original size. It clips the artwork to each half and is unsuitable for redaction. Pages with transparency groups are rejected with the original page number.
