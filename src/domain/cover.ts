import { StudioError } from "./studio-error";
export interface CoverInput {
  blockWidth: number;
  blockHeight: number;
  square: number;
  desiredHinge: number;
  spineWidth: number;
  spineThickness: number;
  coverThickness: number;
}

export function calculateCover({
  blockWidth,
  blockHeight,
  square,
  desiredHinge,
  spineWidth,
  spineThickness,
  coverThickness,
}: CoverInput) {
  if (
    ![
      blockWidth,
      blockHeight,
      square,
      desiredHinge,
      spineWidth,
      spineThickness,
      coverThickness,
    ].every((value) => Number.isFinite(value) && value >= 0 && value <= 10000)
  ) {
    throw new StudioError("coverRange");
  }
  if (Math.min(blockWidth, blockHeight, spineThickness, coverThickness) <= 0) {
    throw new StudioError("coverPositive");
  }
  if (spineWidth <= 0) throw new StudioError("spinePositive");
  // Thomas's case geometry: extra hinge clearance reduces board width one for one.
  const setback = desiredHinge + coverThickness;
  if (
    setback >= blockWidth ||
    Math.max(spineThickness, coverThickness) >=
      Math.min(blockWidth, blockHeight)
  ) {
    throw new StudioError("coverFit");
  }
  return {
    width: blockWidth + square - setback,
    height: blockHeight + 2 * square,
    spineDistance: setback + spineThickness,
    spineWidth,
  };
}
