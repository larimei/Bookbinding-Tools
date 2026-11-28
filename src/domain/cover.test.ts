import { describe, expect, it } from "vitest";
import { calculateCover, type CoverInput } from "./cover";

const sample: CoverInput = {
  blockWidth: 148,
  blockHeight: 210,
  blockSpine: 18,
  boardThickness: 2,
  boardWidth: 150,
  spineWidth: 18,
  squareTop: 3,
  squareBottom: 4,
  squareFore: 3,
  hingeLeft: 6,
  hingeRight: 7,
  turnLeft: 15,
  turnRight: 20,
  turnTop: 16,
  turnBottom: 18,
};
describe("cover geometry", () => {
  it("calculates an independently summed asymmetric case", () => {
    const result = calculateCover(sample);
    expect(result.board).toEqual({ width: 150, height: 217 });
    expect(result.cloth).toEqual({ width: 366, height: 251 });
    expect(result.positions).toEqual({
      left: 15,
      spine: 171,
      right: 196,
      top: 16,
    });
  });
  it.each([NaN, Infinity, -1, 0])("rejects invalid block width %s", (value) =>
    expect(() => calculateCover({ ...sample, blockWidth: value })).toThrow(),
  );
  it("rejects too-small hinges and turn-ins", () => {
    expect(() => calculateCover({ ...sample, hingeLeft: 1 })).toThrow();
    expect(() => calculateCover({ ...sample, turnTop: 1 })).toThrow();
  });
  it("rejects missing values and a spine narrower than the block", () => {
    expect(() => calculateCover({} as CoverInput)).toThrow();
    expect(() => calculateCover({ ...sample, spineWidth: 17 })).toThrow();
  });
});
