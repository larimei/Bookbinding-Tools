import { expect, it } from "vitest";
import {
  blank,
  fitPage,
  planFolio,
  sourceSheetSize,
  type LogicalPage,
} from "./folio";

const numbered = (n: number): LogicalPage[] =>
  Array.from({ length: n }, (_, index) => ({
    kind: "source",
    index,
    rotation: 0,
  }));
const number = (page: LogicalPage) =>
  page.kind === "source" ? page.index + 1 : 0;

it("imposes the independently known eight-page folio order", () => {
  expect(
    planFolio(numbered(8), 8, 0).map((face) => face.pages.map(number)),
  ).toEqual([
    [8, 1],
    [2, 7],
    [6, 3],
    [4, 5],
  ]);
});
it.each([1, 3, 4, 5, 8, 16, 17])(
  "preserves all %i pages and minimizes final padding",
  (n) => {
    const faces = planFolio(numbered(n), 8, 0);
    const pages = faces.flatMap((face) => face.pages.map(number));
    expect(pages.filter(Boolean).sort((a, b) => a - b)).toEqual(
      numbered(n).map(number),
    );
    expect(pages).toHaveLength(Math.ceil(n / 4) * 4);
  },
);
it("places initial and final blanks across signatures", () => {
  expect(
    planFolio(numbered(4), 4, 1).map((face) => face.pages.map(number)),
  ).toEqual([
    [3, 0],
    [1, 2],
    [0, 4],
    [0, 0],
  ]);
});
it("rejects invalid signature settings", () => {
  expect(() => planFolio(numbered(1), 6, 0)).toThrow();
  expect(() => planFolio(numbered(1), 8, -1)).toThrow();
});

it("keeps uniform pages at 100% without margins", () => {
  const source = { width: 148, height: 210, rotation: 0 } as const;
  const size = sourceSheetSize(numbered(2), [source, source]);
  expect(size).toEqual({ width: 296, height: 210 });
  expect(fitPage(source, size, 0, 0)).toEqual({
    x: 0,
    y: 0,
    width: 148,
    height: 210,
    scale: 1,
    rotation: 0,
  });
  expect(fitPage(source, size, 1, 0).x).toBe(148);
});

it("uses rotated proportions and fills the full height of a mixed-size sheet", () => {
  const portrait = { width: 100, height: 200, rotation: 0 } as const;
  const rotated = { width: 50, height: 100, rotation: 90 } as const;
  const size = sourceSheetSize(numbered(2), [portrait, rotated]);
  expect(size).toEqual({ width: 800, height: 200 });
  expect(fitPage(rotated, size, 1, 90)).toEqual({
    x: 400,
    y: 0,
    width: 400,
    height: 200,
    scale: 4,
    rotation: 90,
  });
  expect(fitPage(portrait, size, 0, 0)).toMatchObject({
    x: 150,
    y: 0,
    height: 200,
    scale: 1,
  });
  expect(sourceSheetSize([blank], [rotated])).toEqual({
    width: 200,
    height: 50,
  });
});
