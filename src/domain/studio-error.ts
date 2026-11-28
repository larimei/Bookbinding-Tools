export type ErrorCode =
  | "invalidCover"
  | "coverRange"
  | "coverPositive"
  | "spinePositive"
  | "coverFit"
  | "signatureRange"
  | "signatureRequired"
  | "sheetSize"
  | "pdfGeometry"
  | "pdfUnreadable"
  | "pdfEmpty"
  | "pdfPages"
  | "pdfFeatures"
  | "pdfFolioTransparency"
  | "pdfSplitTransparency"
  | "pdfFailed"
  | "pdfPreview"
  | "pdfInterrupted"
  | "pdfSize";

export interface StudioIssue {
  code: ErrorCode;
  values?: Record<string, string | number>;
}

export class StudioError extends Error {
  readonly issue: StudioIssue;

  constructor(code: ErrorCode, values?: StudioIssue["values"]) {
    super(code);
    this.issue = { code, values };
  }
}

export function toIssue(error: unknown, fallback: ErrorCode): StudioIssue {
  return error instanceof StudioError ? error.issue : { code: fallback };
}
