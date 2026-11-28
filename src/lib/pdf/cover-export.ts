import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { calculateCover } from "../../domain/cover";

type Geometry = ReturnType<typeof calculateCover>;

export async function exportCoverPdf({ geometry, square, title, measurements, inputs, notes, labels }: {
  geometry: Geometry;
  square: number;
  title: string;
  measurements: string[];
  inputs: string[];
  notes: string[];
  labels: [string, string, string];
}) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.19, 0.15, 0.24);
  const accent = rgb(0.47, 0.33, 0.63);
  const text = (value: string, x: number, y: number, size = 10) =>
    page.drawText(value, { x, y, size, font, color: ink });
  page.drawText(title, { x: 40, y: 800, size: 16, font: bold, color: ink });
  measurements.forEach((line, index) => text(line, 40, 766 - index * 18, 11));

  const { width, height, spineDistance, spineWidth } = geometry;
  const scale = Math.min(475 / (2 * (width + spineDistance) + spineWidth), 205 / height);
  const w = width * scale;
  const h = height * scale;
  const s = spineWidth * scale;
  const gap = spineDistance * scale;
  const left = (595.28 - (2 * w + 2 * gap + s)) / 2;
  const bottom = 410 + (205 - h) / 2;
  const positions = [left, left + w + gap, left + w + 2 * gap + s];
  [w, s, w].forEach((partWidth, index) => {
    page.drawRectangle({ x: positions[index], y: bottom, width: partWidth, height: h,
      color: index === 1 ? rgb(0.82, 0.75, 0.88) : rgb(0.92, 0.87, 0.96),
      borderColor: accent, borderWidth: 0.8 });
  });
  const guide = square * scale;
  for (const [outer, inner] of [
    [left + guide, left + w],
    [positions[2] + w - guide, positions[2]],
  ]) {
    for (const [start, end] of [
      [{ x: inner, y: bottom + guide }, { x: outer, y: bottom + guide }],
      [{ x: outer, y: bottom + guide }, { x: outer, y: bottom + h - guide }],
      [{ x: outer, y: bottom + h - guide }, { x: inner, y: bottom + h - guide }],
    ]) page.drawLine({ start, end, thickness: 0.6, color: accent, dashArray: [3, 3] });
  }
  for (const index of [0, 2]) {
    const labelWidth = font.widthOfTextAtSize(labels[index], 9);
    if (labelWidth < w - 4 && h > 15)
      text(labels[index], positions[index] + (w - labelWidth) / 2, bottom + h / 2, 9);
  }
  const spineLabelWidth = font.widthOfTextAtSize(labels[1], 9);
  text(labels[1], positions[1] + (s - spineLabelWidth) / 2, bottom + h + 12, 9);
  inputs.forEach((line, index) => text(line, 40, 320 - index * 16));
  let y = 185;
  for (const note of notes) {
    let line = "";
    for (const word of note.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, 9) > 510 && line) {
        text(line, 40, y, 9);
        y -= 13;
        line = word;
      } else line = next;
    }
    if (line) text(line, 40, y, 9);
    y -= 18;
  }
  return pdf.save();
}
