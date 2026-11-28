export type Rotation = 0 | 90 | 180 | 270;
export type LogicalPage =
  | { kind: "source"; index: number; rotation: Rotation }
  | { kind: "blank"; rotation: Rotation };
export type Size = { width: number; height: number };
export const blank: LogicalPage = { kind: "blank", rotation: 0 };
export const mmToPt = (mm: number) => (mm * 72) / 25.4;
export const quarterTurn = (angle: number) =>
  (((angle % 360) + 360) % 360) as Rotation;

export function planFolio(
  pages: readonly LogicalPage[],
  maximum: number,
  leading: number,
) {
  if (
    !pages.length ||
    !Number.isInteger(maximum) ||
    maximum < 4 ||
    maximum > 128 ||
    maximum % 4 ||
    !Number.isInteger(leading) ||
    leading < 0 ||
    leading > 128
  ) {
    throw new Error(
      "Signaturgröße: 4–128 Seiten in Viererschritten. Leerseiten am Anfang: 0–128.",
    );
  }
  const logical = [...Array<LogicalPage>(leading).fill(blank), ...pages];
  const faces: {
    signature: number;
    sheet: number;
    side: "front" | "back";
    pages: [LogicalPage, LogicalPage];
  }[] = [];
  for (let offset = 0; offset < logical.length; offset += maximum) {
    const signature = logical.slice(offset, offset + maximum);
    while (signature.length % 4) signature.push(blank);
    for (let sheet = 0; sheet < signature.length / 4; sheet++) {
      const first = sheet * 2;
      const last = signature.length - 1 - first;
      const common = { signature: offset / maximum + 1, sheet: sheet + 1 };
      faces.push({
        ...common,
        side: "front",
        pages: [signature[last], signature[first]],
      });
      faces.push({
        ...common,
        side: "back",
        pages: [signature[first + 1], signature[last - 1]],
      });
    }
  }
  return faces;
}

export function sheetSize(width: number, height: number): Size {
  if (
    ![width, height].every((n) => Number.isFinite(n) && n >= 20 && n <= 2000) ||
    width < height
  ) {
    throw new Error(
      "Druckformat im Querformat eingeben: 20–2.000 mm pro Kante, Breite mindestens so groß wie Höhe.",
    );
  }
  return { width: mmToPt(width), height: mmToPt(height) };
}

// Coordinates are relative to the lower left of the printed sheet face.
export function fitPage(
  source: Size,
  sheet: Size,
  slot: number,
  rotation: Rotation,
) {
  const sideways = rotation === 90 || rotation === 270;
  const width = sideways ? source.height : source.width;
  const height = sideways ? source.width : source.height;
  const scale = Math.min(sheet.width / 2 / width, sheet.height / height);
  const w = width * scale;
  const h = height * scale;
  return {
    x: ((slot + 0.5) * sheet.width) / 2 - w / 2,
    y: (sheet.height - h) / 2,
    width: w,
    height: h,
    scale,
    rotation,
  };
}
