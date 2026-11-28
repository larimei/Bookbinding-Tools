import { expect, it } from "vitest";
import { splitSheet } from "./split-sheet";

it.each([
  {
    rotation: 0,
    size: { width: 100, height: 120 },
    offsets: [
      { x: 0, y: 0 },
      { x: -100, y: 0 },
    ],
  },
  {
    rotation: 90,
    size: { width: 60, height: 200 },
    offsets: [
      { x: 0, y: 200 },
      { x: -60, y: 200 },
    ],
  },
  {
    rotation: 180,
    size: { width: 100, height: 120 },
    offsets: [
      { x: 200, y: 120 },
      { x: 100, y: 120 },
    ],
  },
  {
    rotation: 270,
    size: { width: 60, height: 200 },
    offsets: [
      { x: 120, y: 0 },
      { x: 60, y: 0 },
    ],
  },
] as const)(
  "splits the displayed page vertically at $rotation°",
  ({ rotation, size, offsets }) => {
    expect(splitSheet({ width: 200, height: 120 }, rotation)).toEqual({
      size,
      offsets,
    });
  },
);

it("splits an odd width without rounding the seam", () => {
  expect(splitSheet({ width: 201, height: 121 }, 0).size.width).toBe(100.5);
});
