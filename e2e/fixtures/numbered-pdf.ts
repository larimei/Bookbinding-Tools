import { PDFDocument, StandardFonts, degrees } from "pdf-lib";

export async function numberedPdf() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let number = 1; number <= 8; number++) {
    const page = pdf.addPage(number === 1 ? [200, 300] : [180, 260]);
    if (number === 1) {
      page.setCropBox(10, 20, 160, 240);
      page.setRotation(degrees(90));
    }
    page.drawText(`PAGE-${number}`, { x: 38, y: 145, size: 24, font });
  }
  return Buffer.from(await pdf.save());
}
