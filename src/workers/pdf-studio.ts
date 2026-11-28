import {
  exportPdf,
  openSource,
  type PrintPlan,
  type SourcePage,
} from "../lib/pdf/studio";
import type { LogicalPage } from "../domain/folio";
import { exportSplitSheets } from "../lib/pdf/split-export";
import { toIssue, type StudioIssue } from "../domain/studio-error";

export type StudioRequest =
  | { file: File }
  | { pages: LogicalPage[]; print?: PrintPlan; split?: never }
  | { pages: LogicalPage[]; split: true; print?: never };
export type StudioResponse =
  | { info: SourcePage[] }
  | { bytes: Uint8Array<ArrayBuffer> }
  | { error: StudioIssue };
let source: Awaited<ReturnType<typeof openSource>> | undefined;
const worker = self as unknown as {
  postMessage(value: StudioResponse, transfer?: Transferable[]): void;
};
self.onmessage = async ({ data }: MessageEvent<StudioRequest>) => {
  try {
    if ("file" in data) {
      source = await openSource(await data.file.arrayBuffer());
      worker.postMessage({ info: source.info });
    } else if (source) {
      const bytes = new Uint8Array(
        data.split
          ? await exportSplitSheets(source, data.pages)
          : await exportPdf(source, data.pages, data.print),
      );
      worker.postMessage({ bytes }, [bytes.buffer]);
    }
  } catch (error) {
    worker.postMessage({ error: toIssue(error, "pdfFailed") });
  }
};
