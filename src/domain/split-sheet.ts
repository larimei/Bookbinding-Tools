import type { Rotation, Size } from "./folio";

// The source is normalized to its visible box. Coordinates use the PDF
// convention (origin at the lower left) and rotations are clockwise.
export function splitSheet(source: Size, rotation: Rotation) {
  const sideways = rotation === 90 || rotation === 270;
  const size = {
    width: (sideways ? source.height : source.width) / 2,
    height: sideways ? source.width : source.height,
  };
  const x = rotation === 180 || rotation === 270 ? size.width * 2 : 0;
  const y = rotation === 90 || rotation === 180 ? size.height : 0;
  return {
    size,
    offsets: [
      { x, y },
      { x: x - size.width, y },
    ],
  };
}
