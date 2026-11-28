import { expect, it } from "vitest";
import { calculateCover, type CoverInput } from "./cover";

const suit: CoverInput = {
  blockWidth: 148,
  blockHeight: 210,
  square: 3,
  desiredHinge: 3,
  spineWidth: 18,
  spineThickness: 1,
  coverThickness: 2,
};

it("matches Thomas's example relationship when square and hinge clearance agree", () => {
  expect(calculateCover(suit)).toEqual({
    width: 146,
    height: 216,
    spineDistance: 6,
    spineWidth: 18,
  });
});
it("exchanges deck width for additional hinge clearance", () => {
  expect(
    calculateCover({
      ...suit,
      square: 4,
      desiredHinge: 5.5,
      spineThickness: 1.5,
      coverThickness: 3,
    }),
  ).toEqual({ width: 143.5, height: 218, spineDistance: 10, spineWidth: 18 });
});
it("allows zero overhang and zero additional hinge clearance", () => {
  expect(calculateCover({ ...suit, square: 0, desiredHinge: 0 })).toEqual({
    width: 146,
    height: 210,
    spineDistance: 3,
    spineWidth: 18,
  });
});
it.each([NaN, Infinity, -1, 0])(
  "rejects invalid block width %s",
  (blockWidth) => {
    expect(() => calculateCover({ ...suit, blockWidth })).toThrow();
  },
);
it("rejects missing values and impossible geometry", () => {
  expect(() => calculateCover({} as CoverInput)).toThrow();
  expect(() => calculateCover({ ...suit, desiredHinge: 146 })).toThrow();
  expect(() => calculateCover({ ...suit, coverThickness: 0 })).toThrow();
  expect(() => calculateCover({ ...suit, spineThickness: 210 })).toThrow();
  expect(() => calculateCover({ ...suit, spineWidth: 0 })).toThrow();
});
