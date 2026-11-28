import { PDFDocument, PDFName, degrees } from "pdf-lib";
import { quarterTurn, type LogicalPage } from "../../domain/folio";
import { splitSheet } from "../../domain/split-sheet";
import type { openSource } from "./studio";

export async function exportSplitSheets(
  { document, info }: Awaited<ReturnType<typeof openSource>>,
  pages: readonly LogicalPage[],
) {
  const output = await PDFDocument.create();
  const originals = document.getPages();
  const first = pages.find((page) => page.kind === "source");
  const blankBase = info[first?.index ?? 0];
  const blankSideways = blankBase.rotation === 90 || blankBase.rotation === 270;
  const blankSize = blankSideways
    ? { width: blankBase.height, height: blankBase.width }
    : blankBase;
  for (const page of pages) {
    const box = page.kind === "source" ? info[page.index] : blankSize;
    const rotation = quarterTurn(
      page.rotation + (page.kind === "source" ? info[page.index].rotation : 0),
    );
    const { size, offsets } = splitSheet(box, rotation);
    let image: Awaited<ReturnType<PDFDocument["embedPage"]>> | undefined;
    if (page.kind === "source") {
      const original = originals[page.index];
      const { left, bottom, width, height } = info[page.index];
      if (original.node.has(PDFName.of("Group"))) {
        throw new Error(
          `Originalseite ${page.index + 1} enthält eine Transparenzgruppe und kann nicht halbiert werden.`,
        );
      }
      if (original.node.Contents()) {
        image = await output.embedPage(original, {
          left,
          bottom,
          right: left + width,
          top: bottom + height,
        });
      }
    }
    for (const offset of offsets) {
      const half = output.addPage([size.width, size.height]);
      if (image)
        half.drawPage(image, { ...offset, rotate: degrees(-rotation) });
    }
  }
  return output.save();
}
