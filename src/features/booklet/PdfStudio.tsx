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
  sheetSize,
  type LogicalPage,
} from "../../domain/folio";
import type { PrintPlan, SourcePage } from "../../lib/pdf/studio";
import { LocalPdfAssets } from "../../lib/pdf/preview-assets";
import type { StudioRequest, StudioResponse } from "../../workers/pdf-studio";
import "./studio.css";

GlobalWorkerOptions.workerSrc = workerUrl;
const label = (page: LogicalPage) =>
  page.kind === "blank" ? "Leerseite" : `Originalseite ${page.index + 1}`;

function PageImage({
  document,
  page,
}: {
  document: PDFDocumentProxy;
  page: LogicalPage;
}) {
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
      aria-label={label(page)}
    >
      {failed ? (
        <span>Vorschau konnte nicht gerendert werden.</span>
      ) : page.kind === "blank" ? (
        <span>Leerseite</span>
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
  const job = useRef<Worker | null>(null);
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [info, setInfo] = useState<SourcePage[]>([]);
  const [pages, setPages] = useState<LogicalPage[]>([]);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [format, setFormat] = useState("A4");
  const [width, setWidth] = useState("297");
  const [height, setHeight] = useState("210");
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
              throw new Error(
                "Die PDF-Leser melden unterschiedliche Seitenzahlen.",
              );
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
            if (active)
              setError("Die PDF-Vorschau konnte nicht geöffnet werden.");
          });
      }
    };
    worker.onerror = () => {
      setError("Die lokale PDF-Verarbeitung wurde unterbrochen.");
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
        ? "bearbeitet"
        : exportType === "split"
          ? "halbiert"
          : "signaturen";
    const request: StudioRequest =
      exportType === "split"
        ? { pages, split: true }
        : { pages, print: exportType === "edit" ? undefined : exportType };
    setError("");
    setBusy(true);
    filename.current = `${file.name.replace(/\.pdf$/i, "")}-${suffix}.pdf`;
    job.current?.postMessage(request);
  }

  let plan: PrintPlan | undefined;
  let settingError = "";
  if (document) {
    try {
      if (!maximum || leading === "")
        throw new Error("Signaturgröße und Startleerseiten eingeben.");
      plan = {
        size:
          format === "A4"
            ? sheetSize(297, 210)
            : format === "A3"
              ? sheetSize(420, 297)
              : sheetSize(Number(width), Number(height)),
        faces: planFolio(pages, Number(maximum), Number(leading)),
      };
    } catch (reason) {
      settingError = (reason as Error).message;
    }
  }
  const visibleIndex = Math.min(faceIndex, (plan?.faces.length ?? 1) - 1);
  const face = plan?.faces[visibleIndex];
  const current = pages[selected];
  return (
    <>
      {error && (
        <p className="provisional-notice" role="alert">
          {error}
        </p>
      )}
      {!document ? (
        !error && <p role="status">PDF wird geöffnet …</p>
      ) : (
        <>
          <section className="pdf-panel" aria-labelledby="page-editor">
            <h2 id="page-editor">Seiten bearbeiten</h2>
            <div className="pdf-editor">
              <div>
                <label htmlFor="pdf-page">Logische Seite</label>
                <select
                  id="pdf-page"
                  size={Math.min(8, Math.max(2, pages.length))}
                  value={selected}
                  onChange={(event) => setSelected(Number(event.target.value))}
                >
                  {pages.map((page, index) => (
                    <option key={index} value={index}>
                      {index + 1}. {label(page)}
                      {page.rotation ? ` · ${page.rotation}°` : ""}
                    </option>
                  ))}
                </select>
                <div className="pdf-actions">
                  <button
                    type="button"
                    disabled={selected === 0}
                    onClick={() => edit("up")}
                  >
                    <ArrowUp /> Nach oben
                  </button>
                  <button
                    type="button"
                    disabled={selected === pages.length - 1}
                    onClick={() => edit("down")}
                  >
                    <ArrowDown /> Nach unten
                  </button>
                  <button type="button" onClick={() => edit("rotate")}>
                    <RotateCw /> 90° drehen
                  </button>
                  <button
                    type="button"
                    disabled={pages.length === 1}
                    onClick={() => edit("delete")}
                  >
                    <Trash2 /> Löschen
                  </button>
                  <button type="button" onClick={() => edit("insert")}>
                    Leerseite danach
                  </button>
                </div>
              </div>
              <div className="pdf-page-preview">
                <PageImage
                  key={`${label(current)}-${current.rotation}`}
                  document={document}
                  page={current}
                />
              </div>
            </div>
            <button
              type="button"
              className="primary-button"
              disabled={busy}
              onClick={() => save("edit")}
            >
              Bearbeitete PDF speichern
            </button>
          </section>
          <section className="pdf-panel" aria-labelledby="split-sheets">
            <h2 id="split-sheets">Druckbogen halbieren</h2>
            <p>
              Jede Seite wird senkrecht in der Mitte geteilt. Die PDF enthält
              zuerst die linke, dann die rechte Hälfte jeder Seite. Die aktuelle
              Reihenfolge und Drehung werden übernommen.
            </p>
            <button
              type="button"
              className="primary-button"
              disabled={busy}
              onClick={() => save("split")}
            >
              Halbierte PDF speichern
            </button>
          </section>
          <section className="pdf-panel" aria-labelledby="print-plan">
            <h2 id="print-plan">Signaturen drucken</h2>
            <div className="pdf-settings">
              <label>
                Max. Seiten je Signatur
                <input
                  type="number"
                  min="4"
                  max="128"
                  step="4"
                  value={maximum}
                  onChange={(event) => setMaximum(event.target.value)}
                />
              </label>
              <label>
                Leerseiten am Anfang
                <input
                  type="number"
                  min="0"
                  max="128"
                  value={leading}
                  onChange={(event) => setLeading(event.target.value)}
                />
              </label>
              <label>
                Druckformat
                <select
                  value={format}
                  onChange={(event) => setFormat(event.target.value)}
                >
                  <option>A4</option>
                  <option>A3</option>
                  <option>Benutzerdefiniert</option>
                </select>
              </label>
              {format === "Benutzerdefiniert" && (
                <>
                  <label>
                    Breite (mm)
                    <input
                      type="number"
                      value={width}
                      onChange={(event) => setWidth(event.target.value)}
                    />
                  </label>
                  <label>
                    Höhe (mm)
                    <input
                      type="number"
                      value={height}
                      onChange={(event) => setHeight(event.target.value)}
                    />
                  </label>
                </>
              )}
            </div>
            {settingError && (
              <p className="provisional-notice" role="alert">
                {settingError}
              </p>
            )}
            {plan && face && (
              <>
                <label className="pdf-face-picker">
                  Druckfläche
                  <select
                    value={visibleIndex}
                    onChange={(event) =>
                      setFaceIndex(Number(event.target.value))
                    }
                  >
                    {plan.faces.map((entry, index) => (
                      <option key={index} value={index}>
                        Signatur {entry.signature} · Bogen {entry.sheet} ·{" "}
                        {entry.side === "front" ? "Vorderseite" : "Rückseite"}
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
                          Leerseite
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
                  Links: {label(face.pages[0])} · Rechts: {label(face.pages[1])}
                </p>
              </>
            )}
            <p>
              Die PDF enthält Vorder- und Rückseiten im Querformat. Im
              Druckdialog 100 % und Duplex an der kurzen Kante als Ausgangspunkt
              wählen. Erst einen nummerierten Bogen drucken, falten und die
              Ausrichtung prüfen.
            </p>
            <button
              type="button"
              className="primary-button"
              disabled={busy || !plan}
              onClick={() => plan && save(plan)}
            >
              Signaturen als PDF speichern
            </button>
          </section>
          {busy && <p role="status">PDF wird erstellt …</p>}
        </>
      )}
    </>
  );
}

export function PdfStudio() {
  const picker = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<{ file: File; version: number }>();
  const [error, setError] = useState("");
  return (
    <div className="tool-page pdf-studio">
      <div className="tool-heading">
        <h1>PDF-Studio</h1>
        <p>
          Seiten bearbeiten und zu druckbaren Folio-Signaturen anordnen. Deine
          PDF bleibt auf deinem Gerät.
        </p>
      </div>
      <div className="pdf-panel">
        <button
          className="secondary-button"
          type="button"
          aria-describedby="pdf-limits"
          onClick={() => picker.current?.click()}
        >
          PDF auswählen
        </button>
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
            if (file.size > 50 * 1024 * 1024) {
              setError("Die PDF darf höchstens 50 MiB groß sein.");
              return;
            }
            setError("");
            setSource((previous) => ({
              file,
              version: (previous?.version ?? 0) + 1,
            }));
          }}
        />
        <p id="pdf-limits">
          Bis 50 MiB und 500 Seiten. Eine neue Datei ersetzt die aktuelle
          Bearbeitung.
        </p>
        <p>
          Exporte enthalten die Seiteninhalte. Lesezeichen, Anhänge und
          Dokument-Tags werden nicht übernommen.
        </p>
        {source && (
          <div className="pdf-actions">
            <span>{source.file.name}</span>
            <button
              type="button"
              onClick={() => {
                setSource(undefined);
                setError("");
              }}
            >
              PDF schließen
            </button>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
      {source && <Workspace key={source.version} file={source.file} />}
    </div>
  );
}
