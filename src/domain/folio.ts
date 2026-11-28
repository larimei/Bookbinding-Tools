import { StudioError } from "./studio-error";
export type Rotation = 0 | 90 | 180 | 270;
export type LogicalPage =
  | { kind: "source"; index: number; rotation: Rotation }
  | { kind: "blank"; rotation: Rotation };
export type Size = { width: number; height: number };
export type SourceGeometry = Size & { rotation: Rotation };
export const blank: LogicalPage = { kind: "blank", rotation: 0 };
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
    throw new StudioError("signatureRange");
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

function rotatedSize(source: Size, rotation: Rotation): Size {
  return rotation === 90 || rotation === 270
    ? { width: source.height, height: source.width }
    : source;
}

// Both faces and all signatures share one sheet size for duplex printing.
export function sourceSheetSize(
  pages: readonly LogicalPage[],
  sources: readonly SourceGeometry[],
): Size {
  const visible = pages.flatMap((page) => {
    if (page.kind === "blank") return [];
    const source = sources[page.index];
    return [rotatedSize(source, quarterTurn(source.rotation + page.rotation))];
  });
  if (!visible.length)
    visible.push(rotatedSize(sources[0], sources[0].rotation));
  const height = Math.max(...visible.map((page) => page.height));
  const width =
    2 * Math.max(...visible.map((page) => page.width * (height / page.height)));
  if (!Number.isFinite(width) || width <= 0) throw new StudioError("sheetSize");
  return { width, height };
}

// Coordinates are relative to the lower left of the printed sheet face.
export function fitPage(
  source: Size,
  sheet: Size,
  slot: number,
  rotation: Rotation,
) {
  const { width, height } = rotatedSize(source, rotation);
  const scale = sheet.height / height;
  const w = width * scale;
  return {
    x: ((slot + 0.5) * sheet.width) / 2 - w / 2,
    y: 0,
    width: w,
    height: sheet.height,
    scale,
    rotation,
  };
}
