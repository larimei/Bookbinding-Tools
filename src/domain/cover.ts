export interface CoverInput {
  blockWidth: number;
  blockHeight: number;
  blockSpine: number;
  boardThickness: number;
  boardWidth: number;
  spineWidth: number;
  squareTop: number;
  squareBottom: number;
  squareFore: number;
  hingeLeft: number;
  hingeRight: number;
  turnLeft: number;
  turnRight: number;
  turnTop: number;
  turnBottom: number;
}

export function calculateCover(input: CoverInput) {
  const positive: (keyof CoverInput)[] = [
    "blockWidth",
    "blockHeight",
    "blockSpine",
    "boardThickness",
    "boardWidth",
    "spineWidth",
    "hingeLeft",
    "hingeRight",
  ];
  const required: (keyof CoverInput)[] = [
    ...positive,
    "squareTop",
    "squareBottom",
    "squareFore",
    "turnLeft",
    "turnRight",
    "turnTop",
    "turnBottom",
  ];
  if (required.some((key) => !Number.isFinite(input[key])))
    throw new Error("Bitte alle Maße vollständig eingeben.");
  for (const [key, value] of Object.entries(input)) {
    if (
      !Number.isFinite(value) ||
      value < 0 ||
      (positive.includes(key as keyof CoverInput) && value === 0) ||
      value > 10000
    )
      throw new Error(
        "Alle Maße müssen endlich und innerhalb des zulässigen Bereichs sein.",
      );
  }
  if (
    input.boardThickness >= input.blockWidth ||
    input.hingeLeft < input.boardThickness ||
    input.hingeRight < input.boardThickness
  )
    throw new Error(
      "Die Gelenkabstände müssen mindestens der Pappstärke entsprechen.",
    );
  if (input.spineWidth < input.blockSpine)
    throw new Error(
      "Die Rückeneinlage darf nicht schmaler als der gemessene Rücken sein.",
    );
  if (
    input.turnLeft < input.boardThickness ||
    input.turnRight < input.boardThickness ||
    input.turnTop < input.boardThickness ||
    input.turnBottom < input.boardThickness
  )
    throw new Error(
      "Die Einschläge müssen mindestens der Pappstärke entsprechen.",
    );
  const height = input.blockHeight + input.squareTop + input.squareBottom;
  const width =
    input.turnLeft +
    2 * input.boardWidth +
    input.hingeLeft +
    input.spineWidth +
    input.hingeRight +
    input.turnRight;
  const clothHeight = input.turnTop + height + input.turnBottom;
  if (![height, width, clothHeight].every(Number.isFinite))
    throw new Error("Die Maße sind zu groß.");
  return {
    input,
    board: { width: input.boardWidth, height },
    spine: { width: input.spineWidth, height },
    cloth: { width, height: clothHeight },
    positions: {
      left: input.turnLeft,
      spine: input.turnLeft + input.boardWidth + input.hingeLeft,
      right:
        input.turnLeft +
        input.boardWidth +
        input.hingeLeft +
        input.spineWidth +
        input.hingeRight,
      top: input.turnTop,
    },
  };
}
