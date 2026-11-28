import { expect, it } from "vitest";
import { fitPage, planFolio, sheetSize, type LogicalPage } from "./folio";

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
it("rejects invalid settings and fits a rotated page proportionally", () => {
  expect(() => planFolio(numbered(1), 6, 0)).toThrow();
  expect(() => planFolio(numbered(1), 8, -1)).toThrow();
  expect(() => sheetSize(210, 297)).toThrow();
  expect(
    fitPage({ width: 50, height: 100 }, { width: 400, height: 200 }, 1, 90),
  ).toEqual({ x: 200, y: 50, width: 200, height: 100, scale: 2, rotation: 90 });
});
