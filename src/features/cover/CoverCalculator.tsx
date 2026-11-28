import { useState } from "react";
import { calculateCover, type CoverInput } from "../../domain/cover";
import { toIssue, type StudioIssue } from "../../domain/studio-error";
import { interpolate, useLanguage } from "../../i18n/language";
import { Button } from "../../components/ui/button";
import "./cover.css";

const fields = [
  {
    key: "blockWidth",
    initial: "148",
  },
  {
    key: "blockHeight",
    initial: "210",
  },
  {
    key: "square",
    initial: "3",
  },
  {
    key: "desiredHinge",
    initial: "3",
  },
  {
    key: "spineWidth",
    initial: "18",
  },
  {
    key: "spineThickness",
    initial: "1",
  },
  {
    key: "coverThickness",
    initial: "2",
  },
] as const satisfies ReadonlyArray<{
  key: keyof CoverInput;
  initial: string;
}>;

const results = ["width", "height", "spineDistance"] as const;
type Geometry = ReturnType<typeof calculateCover>;

function BoardDiagram({
  geometry,
  square,
  format,
}: {
  geometry: Geometry;
  square: number;
  format: (value: number) => string;
}) {
  const { t } = useLanguage();
  const { width, height, spineDistance, spineWidth } = geometry;
  const center = 300;
  const scale = Math.min(
    478 / (2 * (width + spineDistance) + spineWidth),
    200 / height,
  );
  const drawnSpineWidth = spineWidth * scale;
  const spineLeft = center - drawnSpineWidth / 2;
  const spineRight = center + drawnSpineWidth / 2;
  const boardWidth = width * scale;
  const boardHeight = height * scale;
  const gap = spineDistance * scale;
  const overhang = square * scale;
  const innerLeft = spineLeft - gap;
  const outerLeft = innerLeft - boardWidth;
  const innerRight = spineRight + gap;
  const outerRight = innerRight + boardWidth;
  const top = 58 + (200 - boardHeight) / 2;
  const bottom = top + boardHeight;
  const midY = (top + bottom) / 2;
  const widthY = top - 15;
  const gapY = bottom + 16;
  const rightGapMid = (spineRight + innerRight) / 2;
  // Project the block edge at the head, tail and fore edge onto each cover.
  const leftBlockEdge = outerLeft + overhang;
  const rightBlockEdge = outerRight - overhang;
  const blockTop = top + overhang;
  const blockBottom = bottom - overhang;
  const overhangLabelY = gapY + 35;
  const diagramLeft = Math.max(0, outerLeft - 72);
  const diagramRight = outerRight + 45;
  return (
    <svg
      className="cover-board-diagram"
      viewBox={`${diagramLeft} 0 ${diagramRight - diagramLeft} 325`}
      role="img"
      aria-label={interpolate(t.cover.diagram, {
        width: format(width),
        height: format(height),
        distance: format(spineDistance),
        square: format(square),
        spine: format(spineWidth),
      })}
    >
      <rect
        className="board"
        x={outerLeft}
        y={top}
        width={boardWidth}
        height={boardHeight}
      />
      <rect
        className="spine"
        x={spineLeft}
        y={top}
        width={drawnSpineWidth}
        height={boardHeight}
      />
      <rect
        className="board"
        x={innerRight}
        y={top}
        width={boardWidth}
        height={boardHeight}
      />
      <path
        className="cover-block-guide"
        d={`M${innerLeft} ${blockTop}H${leftBlockEdge}V${blockBottom}H${innerLeft}
        M${innerRight} ${blockTop}H${rightBlockEdge}V${blockBottom}H${innerRight}`}
      />
      <g className="cover-board-caption">
        {boardWidth >= 85 && boardHeight >= 25 && (
          <>
            <text x={(outerLeft + innerLeft) / 2} y={midY + 4} lang="en">
              {t.cover.backCover}
            </text>
            <text x={(innerRight + outerRight) / 2} y={midY + 4} lang="en">
              {t.cover.frontCover}
            </text>
          </>
        )}
        <text x={center} y={top - 42} lang="en">
          {t.cover.spine}
        </text>
      </g>
      <g className="dimension">
        <path
          d={`M${spineLeft} ${widthY}H${spineRight}m0 -4v8M${spineLeft} ${widthY - 4}v8`}
        />
        <text x={center} y={widthY - 7}>
          {format(spineWidth)}
        </text>
        <path
          d={`M${innerRight} ${widthY}H${outerRight}m0 -4v8M${innerRight} ${widthY - 4}v8`}
        />
        <text x={(innerRight + outerRight) / 2} y={widthY - 7}>
          {format(width)}
        </text>
        <path
          d={`M${outerRight + 12} ${top}V${bottom}m-4 0h8M${outerRight + 8} ${top}h8`}
        />
        <text
          x={outerRight + 24}
          y={midY}
          transform={`rotate(90 ${outerRight + 24} ${midY})`}
        >
          {format(height)}
        </text>
        <path
          d={`M${innerLeft} ${gapY}H${spineLeft}m0 -4v8M${innerLeft} ${gapY - 4}v8
          M${spineRight} ${gapY}H${innerRight}m0 -4v8M${spineRight} ${gapY - 4}v8`}
        />
        <path d={`M${rightGapMid} ${gapY + 5}l16 12`} />
        <text x={rightGapMid + 28} y={gapY + 32}>
          {format(spineDistance)}
        </text>
        <path
          d={`M${outerLeft} ${bottom + 7}H${leftBlockEdge}m0 -4v8M${outerLeft} ${bottom + 3}v8
          M${(outerLeft + leftBlockEdge) / 2} ${bottom + 11}L${Math.max(100, outerLeft)} ${overhangLabelY - 14}`}
        />
        <text x={Math.max(100, outerLeft)} y={overhangLabelY} lang="en">
          {interpolate(t.cover.squareMeasure, { value: format(square) })}
        </text>
      </g>
    </svg>
  );
}

export function CoverCalculator() {
  const { t, locale, errorText } = useLanguage();
  const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const format = (value: number) =>
    interpolate(t.cover.millimetres, { value: formatter.format(value) });
  const [values, setValues] = useState(
    () =>
      Object.fromEntries(
        fields.map(({ key, initial }) => [key, initial]),
      ) as Record<keyof CoverInput, string>,
  );
  const [downloadError, setDownloadError] = useState(false);
  let geometry: Geometry | undefined;
  let error: StudioIssue | undefined;
  try {
    const read = (key: keyof CoverInput) =>
      values[key].trim() === "" ? NaN : Number(values[key]);
    geometry = calculateCover({
      blockWidth: read("blockWidth"),
      blockHeight: read("blockHeight"),
      square: read("square"),
      desiredHinge: read("desiredHinge"),
      spineWidth: read("spineWidth"),
      spineThickness: read("spineThickness"),
      coverThickness: read("coverThickness"),
    });
  } catch (reason) {
    error = toIssue(reason, "invalidCover");
  }

  async function download(geometry: Geometry) {
    setDownloadError(false);
    try {
    const lines = results.map((key) =>
      interpolate(t.cover.downloadMeasure, {
        label: t.cover[key],
        value: format(geometry[key]),
      }),
    );
    const { exportCoverPdf } = await import("../../lib/pdf/cover-export");
    const bytes = await exportCoverPdf({
      geometry,
      square: Number(values.square),
      title: t.cover.downloadTitle,
      measurements: lines,
      inputs: fields.map(({ key }) => `${t.cover[key]}: ${format(Number(values[key]))}`),
      notes: [t.cover.downloadGap, t.cover.downloadFit],
      labels: [t.cover.backCover, t.cover.spine, t.cover.frontCover],
    });
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = t.cover.filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDownloadError(true);
    }
  }

  return (
    <div className="tool-page cover-page">
      <div className="tool-heading">
        <p className="cover-method">{t.cover.kicker}</p>
        <h1>{t.cover.title}</h1>
        <p>{t.cover.intro}</p>
      </div>
      <div className="cover-workspace">
        <section
          className="work-panel input-panel"
          aria-labelledby="measurements-title"
        >
          <div className="panel-title">
            <div>
              <h2 id="measurements-title">{t.cover.inputTitle}</h2>
              <p>{t.cover.inputUnit}</p>
            </div>
          </div>
          <fieldset
            aria-describedby={error ? "cover-measurements-error" : undefined}
          >
            <legend className="sr-only">{t.cover.inputs}</legend>
            {fields.map(({ key }) => (
              <div className="measure-field" key={key}>
                <label htmlFor={key} lang="en">
                  {t.cover[key]}
                </label>
                <small id={`${key}-hint`}>{t.cover[`${key}Hint`]}</small>
                <div>
                  <input
                    id={key}
                    className="field-control"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={values[key]}
                    aria-describedby={`${key}-hint`}
                    onChange={(event) =>
                      setValues((previous) => ({
                        ...previous,
                        [key]: event.target.value,
                      }))
                    }
                  />
                  <b aria-hidden="true">{t.cover.millimetresShort}</b>
                </div>
              </div>
            ))}
          </fieldset>
          {error && (
            <p id="cover-measurements-error" role="alert" className="notice">
              {errorText(error)}
            </p>
          )}
        </section>
        <section
          className="work-panel drawing-panel"
          aria-labelledby="result-title"
        >
          <h2 id="result-title">{t.cover.resultTitle}</h2>
          {geometry ? (
            <>
              <dl className="cover-results">
                {results.map((key) => (
                  <div key={key}>
                    <dt lang="en">{t.cover[key]}</dt>
                    <dd>{format(geometry[key])}</dd>
                  </div>
                ))}
              </dl>
              <BoardDiagram
                geometry={geometry}
                square={Number(values.square)}
                format={format}
              />
              <p className="cover-note">{t.cover.diagramNote}</p>
            </>
          ) : (
            <p className="cover-note">{t.cover.empty}</p>
          )}
          <p className="cover-note">
            {t.cover.fit}{" "}
            <a href="https://guildofbookworkers.org/sites/default/files/newsletter/gbw-newsletter-june-2021.pdf#page=17">
              {t.cover.reference}
            </a>
          </p>
          <Button
            type="button"
            disabled={!geometry}
            onClick={() => geometry && void download(geometry)}
          >
            {t.cover.download}
          </Button>
          {downloadError && <p role="alert" className="notice">{t.errors.pdfFailed}</p>}
        </section>
      </div>
    </div>
  );
}
