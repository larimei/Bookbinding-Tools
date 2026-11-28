import { useState } from "react";
import { calculateCover, type CoverInput } from "../../domain/cover";

const fields: {
  key: keyof CoverInput;
  label: string;
  hint: string;
  initial: string;
}[] = [
  {
    key: "blockWidth",
    label: "Buchblockbreite",
    hint: "Rücken bis Vorderkante",
    initial: "148",
  },
  {
    key: "blockHeight",
    label: "Buchblockhöhe",
    hint: "Kopf bis Fuß",
    initial: "210",
  },
  {
    key: "blockSpine",
    label: "Gemessene Rückenbreite",
    hint: "Fertiger Buchblock, breiteste Stelle",
    initial: "18",
  },
  {
    key: "boardThickness",
    label: "Deckelpappenstärke",
    hint: "Materialstärke",
    initial: "2",
  },
  {
    key: "boardWidth",
    label: "Deckelbreite",
    hint: "Werkstattmaß: nach Anprobe anpassen",
    initial: "151",
  },
  {
    key: "spineWidth",
    label: "Rückeneinlage",
    hint: "Breite der gemessenen Rückeneinlage",
    initial: "18",
  },
  {
    key: "squareTop",
    label: "Überstand oben",
    hint: "Über den Buchblock hinaus",
    initial: "3",
  },
  {
    key: "squareBottom",
    label: "Überstand unten",
    hint: "Über den Buchblock hinaus",
    initial: "3",
  },
  {
    key: "squareFore",
    label: "Gewünschter Überstand vorn",
    hint: "Bei der Anprobe markieren",
    initial: "3",
  },
  {
    key: "hingeLeft",
    label: "Gelenk links",
    hint: "Abstand zwischen Deckel und Rücken",
    initial: "6",
  },
  {
    key: "hingeRight",
    label: "Gelenk rechts",
    hint: "Abstand zwischen Rücken und Deckel",
    initial: "6",
  },
  {
    key: "turnLeft",
    label: "Einschlag links",
    hint: "Bezugszugabe",
    initial: "15",
  },
  {
    key: "turnRight",
    label: "Einschlag rechts",
    hint: "Bezugszugabe",
    initial: "15",
  },
  {
    key: "turnTop",
    label: "Einschlag oben",
    hint: "Bezugszugabe",
    initial: "15",
  },
  {
    key: "turnBottom",
    label: "Einschlag unten",
    hint: "Bezugszugabe",
    initial: "15",
  },
];
const format = (n: number) =>
  new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 }).format(n);

export function CoverCalculator() {
  const [values, setValues] = useState(
    () =>
      Object.fromEntries(fields.map((f) => [f.key, f.initial])) as Record<
        keyof CoverInput,
        string
      >,
  );
  let geometry: ReturnType<typeof calculateCover> | undefined;
  let error = "";
  try {
    if (Object.values(values).some((v) => v.trim() === ""))
      throw new Error("Bitte alle Maße ausfüllen.");
    geometry = calculateCover(
      Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, Number(value)]),
      ) as unknown as CoverInput,
    );
  } catch (e) {
    error = e instanceof Error ? e.message : "Ungültige Maße.";
  }
  const g = geometry;
  const rows = g
    ? ([
        ["Vorderdeckel", g.board.width, g.board.height],
        ["Rückdeckel", g.board.width, g.board.height],
        ["Rückeneinlage", g.spine.width, g.spine.height],
        ["Bezugsmaterial", g.cloth.width, g.cloth.height],
      ] as const)
    : [];
  function download() {
    if (!g) return;
    const lines = [
      "Buchdecke – Maße in mm",
      "Deckelbreite nach Anprobe anpassen; Passung vor dem Zuschnitt prüfen.",
      ...rows.map(([name, w, h]) => `${name}: ${format(w)} × ${format(h)} mm`),
      `Gelenke: ${format(g.input.hingeLeft)} / ${format(g.input.hingeRight)} mm`,
      `Einschläge links/rechts/oben/unten: ${[g.input.turnLeft, g.input.turnRight, g.input.turnTop, g.input.turnBottom].map(format).join(" / ")} mm`,
    ];
    const url = URL.createObjectURL(
      new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "buchdecke-zuschnitt.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return (
    <div className="tool-page cover-page">
      <div className="tool-heading">
        <p className="eyebrow">Buchdecke / Gerader Rücken</p>
        <h1>Maße für deine Buchdecke</h1>
        <p>
          Plane eine dreiteilige Buchdecke mit geradem Rücken und vollflächigem
          Bezug.
        </p>
      </div>
      <p className="provisional-notice">
        <span>
          <strong>Passung prüfen:</strong> Die Deckelbreite ist ein
          Werkstattmaß. Eine ungedeckte Probedecke am Buchblock anpassen und den
          gewünschten vorderen Überstand markieren, bevor du endgültig
          zuschneidest. Gelenke und Bezug beeinflussen die Passung.{" "}
          <a
            href="https://www.philobiblon.com/casebd.shtml"
            target="_blank"
            rel="noreferrer"
          >
            Bindeanleitung und Anprobe
          </a>
        </span>
      </p>
      <div className="cover-workspace">
        <section className="input-panel" aria-labelledby="measurements-title">
          <div className="panel-title">
            <span className="step-number">01</span>
            <div>
              <h2 id="measurements-title">Maße eingeben</h2>
              <p>Alle Maße in Millimetern; gemessen am fertigen Buchblock.</p>
            </div>
          </div>
          <fieldset>
            <legend>Buchblock und Konstruktion</legend>
            {fields.map((f) => (
              <label key={f.key} className="measure-field" htmlFor={f.key}>
                <span>{f.label}</span>
                <small id={`${f.key}-hint`}>{f.hint}</small>
                <div>
                  <input
                    id={f.key}
                    type="number"
                    min="0"
                    step="any"
                    value={values[f.key]}
                    aria-describedby={`${f.key}-hint`}
                    onChange={(e) =>
                      setValues({ ...values, [f.key]: e.target.value })
                    }
                  />
                  <b>mm</b>
                </div>
              </label>
            ))}
          </fieldset>
          <div className="method-note">
            <p>
              Der vordere Überstand und die Buchblockbreite dienen der Anprobe;
              sie verändern die eingegebene Deckelbreite nicht. Die
              Rückeneinlage wird separat gemessen.
            </p>
          </div>
        </section>
        <section className="drawing-panel" aria-labelledby="drawing-title">
          <div className="drawing-header">
            <div>
              <p className="panel-label">Konstruktionsskizze</p>
              <h2 id="drawing-title">Flache Buchdecke</h2>
            </div>
            <span className="scale-note">Proportional · mm</span>
          </div>
          {g ? (
            <svg
              className="cover-drawing"
              viewBox={`${-g.cloth.width * 0.12} ${-g.cloth.height * 0.18} ${g.cloth.width * 1.3} ${g.cloth.height * 1.4}`}
              role="img"
              aria-label={`Buchdecke: Bezug ${format(g.cloth.width)} mal ${format(g.cloth.height)} Millimeter`}
            >
              <rect
                className="cloth"
                x="0"
                y="0"
                width={g.cloth.width}
                height={g.cloth.height}
              />
              <rect
                className="board"
                x={g.positions.left}
                y={g.positions.top}
                width={g.board.width}
                height={g.board.height}
              />
              <rect
                className="spine"
                x={g.positions.spine}
                y={g.positions.top}
                width={g.spine.width}
                height={g.spine.height}
              />
              <rect
                className="board"
                x={g.positions.right}
                y={g.positions.top}
                width={g.board.width}
                height={g.board.height}
              />
              <g
                className="dimension"
                strokeWidth={Math.max(g.cloth.width, g.cloth.height) / 500}
              >
                <path
                  d={`M0 ${-g.cloth.height * 0.05} H${g.cloth.width} M0 ${-g.cloth.height * 0.07} v${g.cloth.height * 0.04} M${g.cloth.width} ${-g.cloth.height * 0.07} v${g.cloth.height * 0.04} M${-g.cloth.width * 0.04} 0 V${g.cloth.height} M${-g.cloth.width * 0.06} 0 h${g.cloth.width * 0.04} M${-g.cloth.width * 0.06} ${g.cloth.height} h${g.cloth.width * 0.04}`}
                />
                <text
                  x={g.cloth.width / 2}
                  y={-g.cloth.height * 0.08}
                  style={{ fontSize: g.cloth.width * 0.025 }}
                >
                  {format(g.cloth.width)} mm
                </text>
                <text
                  x={-g.cloth.width * 0.07}
                  y={g.cloth.height / 2}
                  style={{ fontSize: g.cloth.width * 0.025 }}
                  transform={`rotate(-90 ${-g.cloth.width * 0.07} ${g.cloth.height / 2})`}
                >
                  {format(g.cloth.height)} mm
                </text>
              </g>
            </svg>
          ) : (
            <p role="status">Gib gültige Maße ein, um die Skizze zu sehen.</p>
          )}
          <div className="drawing-key">
            <span>
              <i className="key-board" /> Deckelpappe
            </span>
            <span>
              <i className="key-spine" /> Rückeneinlage
            </span>
            <span>
              <i className="key-cloth" /> Bezug
            </span>
          </div>
          {g && (
            <p className="method-note">
              Deckel: {format(g.board.width)} × {format(g.board.height)} mm ·
              Rücken: {format(g.spine.width)} mm · Gelenke:{" "}
              {format(g.input.hingeLeft)} / {format(g.input.hingeRight)} mm
            </p>
          )}
          {error && (
            <p role="alert" className="provisional-notice">
              {error}
            </p>
          )}
        </section>
      </div>
      <section className="cutting-list" aria-labelledby="cutting-list-title">
        <div>
          <p className="panel-label">02 / Ergebnis</p>
          <h2 id="cutting-list-title">Zuschnittliste</h2>
          <small>Breite × Höhe · Deckel vor Zuschnitt anpassen</small>
        </div>
        <div className="cutting-items">
          {rows.length ? (
            rows.map(([name, w, h]) => (
              <p key={name}>
                <b>{name}</b>
                <span>
                  {format(w)} × {format(h)} mm
                </span>
              </p>
            ))
          ) : (
            <p>Keine gültigen Maße.</p>
          )}
        </div>
        <button
          className="secondary-button"
          type="button"
          disabled={!g}
          onClick={download}
        >
          Liste herunterladen
        </button>
      </section>
    </div>
  );
}
