import { useEffect, useRef, useState } from "react";
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
  type RenderTask,
} from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ArrowDown, ArrowUp, RotateCw, Trash2 } from "lucide-react";
import {
  blank,
  fitPage,
  planFolio,
  quarterTurn,
  sourceSheetSize,
  type LogicalPage,
} from "../../domain/folio";
import type { PrintPlan, SourcePage } from "../../lib/pdf/studio";
import { maxPdfBytes, maxPdfMiB } from "../../lib/pdf/limits";
import { LocalPdfAssets } from "../../lib/pdf/preview-assets";
import type { StudioRequest, StudioResponse } from "../../workers/pdf-studio";
import {
  StudioError,
  toIssue,
  type StudioIssue,
} from "../../domain/studio-error";
import { interpolate, useLanguage } from "../../i18n/language";
import { Button } from "../../components/ui/button";
import "./studio.css";

GlobalWorkerOptions.workerSrc = workerUrl;
type PdfMessages = ReturnType<typeof useLanguage>["t"]["pdf"];
const pageLabel = (page: LogicalPage, messages: PdfMessages) =>
  page.kind === "blank"
    ? messages.blank
    : interpolate(messages.page, { number: page.index + 1 });

function PageImage({
  document,
  page,
}: {
  document: PDFDocumentProxy;
  page: LogicalPage;
}) {
  const { t } = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (page.kind === "blank") return;
    const host = container.current!;
    let active = true;
    let render: RenderTask | undefined;
    const canvas = window.document.createElement("canvas");
    host.append(canvas);
    void document
      .getPage(page.index + 1)
      .then((source) => {
        if (!active) return;
        const rotation = quarterTurn(source.rotate + page.rotation);
        const natural = source.getViewport({ scale: 1, rotation });
        const viewport = source.getViewport({
          scale: 900 / Math.max(natural.width, natural.height),
          rotation,
        });
        canvas.width = Math.max(1, Math.ceil(viewport.width));
        canvas.height = Math.max(1, Math.ceil(viewport.height));
        render = source.render({ canvas, viewport });
        return render.promise;
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      render?.cancel();
      canvas.remove();
      canvas.width = canvas.height = 0;
    };
  }, [document, page]);
  return (
    <div
      className="pdf-image"
      ref={container}
      role="img"
      aria-label={pageLabel(page, t.pdf)}
    >
      {failed ? (
        <span>{t.pdf.previewFailed}</span>
      ) : page.kind === "blank" ? (
        <span>{t.pdf.blank}</span>
      ) : null}
    </div>
  );
}

function download(bytes: Uint8Array<ArrayBuffer>, name: string) {
  const url = URL.createObjectURL(
    new Blob([bytes], { type: "application/pdf" }),
  );
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Workspace({ file }: { file: File }) {
  const { t, errorText } = useLanguage();
  const job = useRef<Worker | null>(null);
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [info, setInfo] = useState<SourcePage[]>([]);
  const [pages, setPages] = useState<LogicalPage[]>([]);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState<StudioIssue>();
  const [busy, setBusy] = useState(false);
  const [maximum, setMaximum] = useState("8");
  const [leading, setLeading] = useState("0");
  const [faceIndex, setFaceIndex] = useState(0);
  const filename = useRef("");

  useEffect(() => {
    const worker = new Worker(
      new URL("../../workers/pdf-studio.ts", import.meta.url),
      { type: "module" },
    );
    job.current = worker;
    let active = true;
    let loading: ReturnType<typeof getDocument> | undefined;
    worker.onmessage = ({ data }: MessageEvent<StudioResponse>) => {
      if ("error" in data) {
        setError(data.error);
        setBusy(false);
      } else if ("bytes" in data) {
        download(data.bytes, filename.current);
        setBusy(false);
      } else {
        void file
          .arrayBuffer()
          .then((bytes) => {
            if (!active) return;
            loading = getDocument({
              data: bytes,
              enableXfa: false,
              stopAtErrors: true,
              cMapUrl: "./",
              standardFontDataUrl: "./",
              wasmUrl: "./",
              useWorkerFetch: false,
              BinaryDataFactory: LocalPdfAssets,
            });
            return loading.promise;
          })
          .then((pdf) => {
            if (!active || !pdf) return;
            if (pdf.numPages !== data.info.length)
              throw new StudioError("pdfPreview");
            setInfo(data.info);
            setPages(
              data.info.map((_, index) => ({
                kind: "source",
                index,
                rotation: 0,
              })),
            );
            setDocument(pdf);
          })
          .catch(() => {
            if (active) setError({ code: "pdfPreview" });
          });
      }
    };
    worker.onerror = () => {
      setError({ code: "pdfInterrupted" });
      setBusy(false);
    };
    worker.postMessage({ file } satisfies StudioRequest);
    return () => {
      active = false;
      job.current = null;
      worker.terminate();
      void loading?.destroy().catch(() => {});
    };
  }, [file]);

  function edit(action: "up" | "down" | "rotate" | "delete" | "insert") {
    const updated = [...pages];
    let index = selected;
    if (action === "insert") updated.splice(++index, 0, blank);
    if (action === "rotate")
      updated[index] = {
        ...updated[index],
        rotation: quarterTurn(updated[index].rotation + 90),
      };
    if (action === "delete") {
      updated.splice(index, 1);
      index = Math.min(index, updated.length - 1);
    }
    if (action === "up" || action === "down") {
      const next = index + (action === "up" ? -1 : 1);
      [updated[next], updated[index]] = [updated[index], updated[next]];
      index = next;
    }
    setPages(updated);
    setSelected(index);
  }

  function save(exportType: "edit" | "split" | PrintPlan) {
    const suffix =
      exportType === "edit"
        ? t.pdf.editSuffix
        : exportType === "split"
          ? t.pdf.splitSuffix
          : t.pdf.printSuffix;
    const request: StudioRequest =
      exportType === "split"
        ? { pages, split: true }
        : { pages, print: exportType === "edit" ? undefined : exportType };
    setError(undefined);
    setBusy(true);
    filename.current = `${file.name.replace(/\.pdf$/i, "")}-${suffix}.pdf`;
    job.current?.postMessage(request);
  }

  let plan: PrintPlan | undefined;
  let settingError: StudioIssue | undefined;
  if (document) {
    try {
      if (!maximum || leading === "")
        throw new StudioError("signatureRequired");
      plan = {
        size: sourceSheetSize(pages, info),
        faces: planFolio(pages, Number(maximum), Number(leading)),
      };
    } catch (reason) {
      settingError = toIssue(reason, "pdfFailed");
    }
  }
  const visibleIndex = Math.min(faceIndex, (plan?.faces.length ?? 1) - 1);
  const face = plan?.faces[visibleIndex];
  const current = pages[selected];
  return (
    <>
      {error && (
        <p className="notice" role="alert">
          {errorText(error)}
        </p>
      )}
      {!document ? (
        !error && <p role="status">{t.pdf.opening}</p>
      ) : (
        <>
          <section
            className="work-panel pdf-panel"
            aria-labelledby="page-editor"
          >
            <h2 id="page-editor">{t.pdf.edit}</h2>
            <div className="pdf-editor">
              <div>
                <label htmlFor="pdf-page">{t.pdf.logical}</label>
                <select
                  className="field-control"
                  id="pdf-page"
                  size={Math.min(8, Math.max(2, pages.length))}
                  value={selected}
                  onChange={(event) => setSelected(Number(event.target.value))}
                >
                  {pages.map((page, index) => (
                    <option key={index} value={index}>
                      {interpolate(t.pdf.pageOption, {
                        position: index + 1,
                        page: pageLabel(page, t.pdf),
                      })}
                      {page.rotation
                        ? interpolate(t.pdf.rotation, { angle: page.rotation })
                        : ""}
                    </option>
                  ))}
                </select>
                <div className="pdf-actions">
                  <Button
                    variant="outline"
                    type="button"
                    disabled={selected === 0}
                    onClick={() => edit("up")}
                  >
                    <ArrowUp data-icon="inline-start" aria-hidden="true" />{" "}
                    {t.pdf.up}
                  </Button>
                  <Button
                    variant="outline"
                    type="button"
                    disabled={selected === pages.length - 1}
                    onClick={() => edit("down")}
                  >
                    <ArrowDown data-icon="inline-start" aria-hidden="true" />{" "}
                    {t.pdf.down}
                  </Button>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => edit("rotate")}
                  >
                    <RotateCw data-icon="inline-start" aria-hidden="true" />{" "}
                    {t.pdf.rotate}
                  </Button>
                  <Button
                    variant="destructive"
                    type="button"
                    disabled={pages.length === 1}
                    onClick={() => edit("delete")}
                  >
                    <Trash2 data-icon="inline-start" aria-hidden="true" />{" "}
                    {t.pdf.delete}
                  </Button>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => edit("insert")}
                  >
                    {t.pdf.insert}
                  </Button>
                </div>
              </div>
              <div className="pdf-page-preview">
                <PageImage
                  key={`${current.kind === "source" ? current.index : "blank"}-${current.rotation}`}
                  document={document}
                  page={current}
                />
              </div>
            </div>
            <Button type="button" disabled={busy} onClick={() => save("edit")}>
              {t.pdf.exportEdit}
            </Button>
          </section>
          <section
            className="work-panel pdf-panel"
            aria-labelledby="split-sheets"
          >
            <h2 id="split-sheets">{t.pdf.split}</h2>
            <p>{t.pdf.splitDescription}</p>
            <Button type="button" disabled={busy} onClick={() => save("split")}>
              {t.pdf.exportSplit}
            </Button>
          </section>
          <section
            className="work-panel pdf-panel"
            aria-labelledby="print-plan"
          >
            <h2 id="print-plan">{t.pdf.print}</h2>
            <div
              className="pdf-settings"
              role="group"
              aria-labelledby="print-plan"
              aria-describedby={settingError ? "print-plan-error" : undefined}
            >
              <label>
                {t.pdf.maxSignature}
                <input
                  className="field-control"
                  type="number"
                  min="4"
                  max="128"
                  step="4"
                  value={maximum}
                  onChange={(event) => setMaximum(event.target.value)}
                />
              </label>
              <label>
                {t.pdf.leading}
                <input
                  className="field-control"
                  type="number"
                  min="0"
                  max="128"
                  value={leading}
                  onChange={(event) => setLeading(event.target.value)}
                />
              </label>
            </div>
            {settingError && (
              <p id="print-plan-error" className="notice" role="alert">
                {errorText(settingError)}
              </p>
            )}
            {plan && face && (
              <>
                <label className="pdf-face-picker">
                  {t.pdf.face}
                  <select
                    className="field-control"
                    value={visibleIndex}
                    onChange={(event) =>
                      setFaceIndex(Number(event.target.value))
                    }
                  >
                    {plan.faces.map((entry, index) => (
                      <option key={index} value={index}>
                        {interpolate(t.pdf.faceOption, {
                          signature: entry.signature,
                          sheet: entry.sheet,
                          side: t.pdf[entry.side],
                        })}
                      </option>
                    ))}
                  </select>
                </label>
                <div
                  className="pdf-sheet"
                  style={{
                    aspectRatio: `${plan.size.width} / ${plan.size.height}`,
                  }}
                >
                  {face.pages.map((page, slot) => {
                    if (page.kind === "blank")
                      return (
                        <span
                          key={slot}
                          className="pdf-blank"
                          style={{ left: `${slot * 50}%` }}
                        >
                          {t.pdf.blank}
                        </span>
                      );
                    const source = info[page.index];
                    const fit = fitPage(
                      source,
                      plan.size,
                      slot,
                      quarterTurn(source.rotation + page.rotation),
                    );
                    return (
                      <div
                        key={slot}
                        className="pdf-placement"
                        style={{
                          left: `${(fit.x / plan.size.width) * 100}%`,
                          bottom: `${(fit.y / plan.size.height) * 100}%`,
                          width: `${(fit.width / plan.size.width) * 100}%`,
                          height: `${(fit.height / plan.size.height) * 100}%`,
                        }}
                      >
                        <PageImage
                          key={`${page.index}-${page.rotation}`}
                          document={document}
                          page={page}
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="pdf-face-label">
                  {interpolate(t.pdf.faceSummary, {
                    left: pageLabel(face.pages[0], t.pdf),
                    right: pageLabel(face.pages[1], t.pdf),
                  })}
                </p>
              </>
            )}
            <p>{t.pdf.printDescription}</p>
            <Button
              type="button"
              disabled={busy || !plan}
              onClick={() => plan && save(plan)}
            >
              {t.pdf.exportPrint}
            </Button>
          </section>
          {busy && <p role="status">{t.pdf.saving}</p>}
        </>
      )}
    </>
  );
}

export function PdfStudio() {
  const { t, errorText } = useLanguage();
  const picker = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<{ file: File; version: number }>();
  const [error, setError] = useState<StudioIssue>();
  return (
    <div className="tool-page pdf-studio">
      <div className="tool-heading">
        <h1>{t.pdf.title}</h1>
        <p>{t.pdf.intro}</p>
      </div>
      <div className="work-panel pdf-panel">
        <Button
          variant={source ? "outline" : "default"}
          type="button"
          aria-describedby="pdf-import-description"
          onClick={() => picker.current?.click()}
        >
          {t.pdf.choose}
        </Button>
        <input
          ref={picker}
          id="pdf-file"
          type="file"
          hidden
          accept=".pdf,application/pdf"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            if (file.size > maxPdfBytes) {
              setError({ code: "pdfSize", values: { limit: maxPdfMiB } });
              return;
            }
            setError(undefined);
            setSource((previous) => ({
              file,
              version: (previous?.version ?? 0) + 1,
            }));
          }}
        />
        <p id="pdf-import-description">{t.pdf.replace}</p>
        <p>{t.pdf.exportContents}</p>
        {source && (
          <div className="pdf-actions">
            <span>{source.file.name}</span>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setSource(undefined);
                setError(undefined);
              }}
            >
              {t.pdf.close}
            </Button>
          </div>
        )}
        {error && (
          <p className="notice" role="alert">
            {errorText(error)}
          </p>
        )}
      </div>
      {source && <Workspace key={source.version} file={source.file} />}
    </div>
  );
}
