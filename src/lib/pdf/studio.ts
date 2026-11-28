import {
  PDFDocument,
  PDFName,
  PDFNumber,
  degrees,
  type PDFPage,
} from "pdf-lib";
import {
  fitPage,
  quarterTurn,
  type LogicalPage,
  type Rotation,
  type Size,
  type planFolio,
} from "../../domain/folio";

export type SourcePage = Size & {
  left: number;
  bottom: number;
  rotation: Rotation;
};
export type PrintPlan = { size: Size; faces: ReturnType<typeof planFolio> };

function pageInfo(page: PDFPage): SourcePage {
  const media = page.getMediaBox();
  const crop = page.getCropBox();
  const left = Math.max(media.x, crop.x);
  const bottom = Math.max(media.y, crop.y);
  const width = Math.min(media.x + media.width, crop.x + crop.width) - left;
  const height =
    Math.min(media.y + media.height, crop.y + crop.height) - bottom;
  const angle = page.getRotation().angle;
  if (
    ![width, height].every((n) => Number.isFinite(n) && n > 0) ||
    ![left, bottom].every(Number.isFinite) ||
    !Number.isInteger(angle / 90) ||
    (page.node.lookupMaybe(PDFName.of("UserUnit"), PDFNumber)?.asNumber() ??
      1) !== 1
  ) {
    throw new Error("Nicht unterstützte Seitengröße, Seitenbox oder Drehung.");
  }
  return { left, bottom, width, height, rotation: quarterTurn(angle) };
}

export async function openSource(bytes: ArrayBuffer) {
  let document: PDFDocument;
  try {
    document = await PDFDocument.load(bytes, {
      throwOnInvalidObject: true,
      updateMetadata: false,
    });
  } catch {
    throw new Error(
      "Die PDF ist beschädigt, verschlüsselt oder kann nicht gelesen werden.",
    );
  }
  const pages = document.getPages();
  if (!pages.length || pages.length > 500)
    throw new Error("PDFs müssen 1–500 Seiten enthalten.");
  if (
    ["AcroForm", "OCProperties"].some((key) =>
      document.catalog.has(PDFName.of(key)),
    ) ||
    pages.some((page) => (page.node.Annots()?.size() ?? 0) > 0)
  ) {
    throw new Error(
      "PDFs mit Formularen, Ebenen, Links oder anderen Anmerkungen werden nicht unterstützt.",
    );
  }
  return { document, info: pages.map(pageInfo) };
}

export async function exportPdf(
  source: Awaited<ReturnType<typeof openSource>>,
  pages: LogicalPage[],
  print?: PrintPlan,
) {
  const output = await PDFDocument.create();
  const { document, info } = source;
  if (!print) {
    const indices = pages.flatMap((page) =>
      page.kind === "source" ? [page.index] : [],
    );
    const copies = await output.copyPages(document, indices);
    let copyIndex = 0;
    const base = info[indices[0] ?? 0];
    for (const page of pages) {
      if (page.kind === "blank") {
        const sideways = base.rotation === 90 || base.rotation === 270;
        output
          .addPage(
            sideways ? [base.height, base.width] : [base.width, base.height],
          )
          .setRotation(degrees(page.rotation));
      } else {
        output
          .addPage(copies[copyIndex++])
          .setRotation(
            degrees(quarterTurn(info[page.index].rotation + page.rotation)),
          );
      }
    }
  } else {
    const sourcePages = document.getPages();
    const embedded = new Map<
      number,
      Awaited<ReturnType<PDFDocument["embedPage"]>>
    >();
    for (const face of print.faces) {
      const sheet = output.addPage([print.size.width, print.size.height]);
      for (const [slot, page] of face.pages.entries()) {
        if (page.kind === "blank") continue;
        const original = sourcePages[page.index];
        if (!original.node.Contents()) continue;
        if (original.node.has(PDFName.of("Group")))
          throw new Error(
            "Folio-Export dieser PDF mit Seitentransparenzgruppen wird nicht unterstützt. Der Seitenexport bleibt verfügbar.",
          );
        const box = info[page.index];
        const graphic =
          embedded.get(page.index) ??
          (await output.embedPage(original, {
            left: box.left,
            bottom: box.bottom,
            right: box.left + box.width,
            top: box.bottom + box.height,
          }));
        embedded.set(page.index, graphic);
        const fit = fitPage(
          box,
          print.size,
          slot,
          quarterTurn(box.rotation + page.rotation),
        );
        sheet.drawPage(graphic, {
          x:
            fit.x +
            (fit.rotation === 180 || fit.rotation === 270 ? fit.width : 0),
          y:
            fit.y +
            (fit.rotation === 90 || fit.rotation === 180 ? fit.height : 0),
          xScale: fit.scale,
          yScale: fit.scale,
          rotate: degrees(-fit.rotation),
        });
      }
    }
  }
  return output.save();
}
