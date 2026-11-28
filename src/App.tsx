import { useState, type ReactNode } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronRight,
  FileUp,
  Info,
  Menu,
  Ruler,
  Scissors,
  Sparkles,
  X,
} from "lucide-react";
import "./App.css";

const navigation = [
  { to: "/booklet", label: "Broschüre", icon: BookOpen },
  { to: "/cover-calculator", label: "Buchdecke", icon: Calculator },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Zum Inhalt springen
      </a>
      <header className="site-header">
        <Link
          className="brand"
          to="/"
          aria-label="Bookbinder Studio, Startseite"
        >
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>
            Bookbinder <em>Studio</em>
          </span>
        </Link>
        <nav
          className={menuOpen ? "main-nav is-open" : "main-nav"}
          aria-label="Hauptnavigation"
        >
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <span className="local-badge">
            <span aria-hidden="true">•</span> Lokal im Browser
          </span>
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? "Navigation schließen" : "Navigation öffnen"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </header>
      <main id="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/booklet" element={<Booklet />} />
          <Route path="/cover-calculator" element={<CoverCalculator />} />
        </Routes>
      </main>
    </div>
  );
}

function Home() {
  return (
    <div className="home-page">
      <section className="home-intro">
        <p className="eyebrow">
          <Sparkles size={15} aria-hidden="true" /> Werkzeuge für sorgfältige
          Bücher
        </p>
        <h1>
          Vom Bogen bis zur
          <br />
          <i>Buchdecke.</i>
        </h1>
        <p className="lede">
          Eine ruhige Werkbank für die Planung deiner Broschüren und Buchdecken
          – direkt in deinem Browser.
        </p>
      </section>
      <section className="tool-grid" aria-label="Werkzeuge auswählen">
        <Link className="tool-card booklet-card" to="/booklet">
          <span className="tool-icon">
            <BookOpen aria-hidden="true" />
          </span>
          <span className="tool-copy">
            <small>01 / Papier &amp; Falz</small>
            <strong>Broschüre anlegen</strong>
            <span>PDF-Seiten ordnen und als Signaturen vorbereiten.</span>
          </span>
          <ArrowRight className="arrow" aria-hidden="true" />
          <div className="paper-sample" aria-hidden="true">
            <b>1</b>
            <b>8</b>
            <b>2</b>
            <b>7</b>
          </div>
        </Link>
        <Link className="tool-card cover-card" to="/cover-calculator">
          <span className="tool-icon">
            <Ruler aria-hidden="true" />
          </span>
          <span className="tool-copy">
            <small>02 / Pappe &amp; Bezug</small>
            <strong>Buchdecke berechnen</strong>
            <span>Maße erfassen und eine Zuschnittliste vorbereiten.</span>
          </span>
          <ArrowRight className="arrow" aria-hidden="true" />
          <div className="cover-sample" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </Link>
      </section>
      <section className="home-note">
        <Info size={18} aria-hidden="true" />
        <p>
          <strong>Deine Dateien bleiben bei dir.</strong> Bookbinder Studio
          arbeitet lokal und speichert nichts automatisch.
        </p>
      </section>
    </div>
  );
}
function ToolHeading({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="tool-heading">
      <p className="eyebrow">{kicker}</p>
      <h1>{title}</h1>
      <p>{children}</p>
    </div>
  );
}
function Booklet() {
  return (
    <div className="tool-page">
      <ToolHeading
        kicker="Broschüre / Vorbereitung"
        title="Seiten zu Signaturen ordnen"
      >
        Importiere ein PDF, um die Falzbögen für deine Broschüre zu planen.
      </ToolHeading>
      <section className="booklet-workspace">
        <div className="empty-upload">
          <div className="upload-icon">
            <FileUp aria-hidden="true" />
          </div>
          <h2>Noch kein Dokument</h2>
          <p>
            Wähle ein PDF von deinem Gerät. Es wird ausschließlich lokal
            verarbeitet.
          </p>
          <button
            className="primary-button"
            type="button"
            disabled
            title="PDF-Import wird in einem folgenden Arbeitsschritt ergänzt"
          >
            PDF auswählen <ChevronRight aria-hidden="true" />
          </button>
          <small>
            Platzhalter: PDF-Import und Signaturplanung sind noch nicht
            implementiert.
          </small>
        </div>
        <aside className="workflow-panel" aria-label="Geplanter Ablauf">
          <p className="panel-label">Danach möglich</p>
          <ol>
            <li>
              <span>1</span> Seiten prüfen und drehen
            </li>
            <li>
              <span>2</span> Leerseiten ergänzen
            </li>
            <li>
              <span>3</span> Signaturen festlegen
            </li>
            <li>
              <span>4</span> Druckbogen exportieren
            </li>
          </ol>
        </aside>
      </section>
    </div>
  );
}
const Input = ({
  id,
  label,
  hint,
  placeholder,
}: {
  id: string;
  label: string;
  hint: string;
  placeholder: string;
}) => (
  <label className="measure-field" htmlFor={id}>
    <span>{label}</span>
    <small>{hint}</small>
    <div>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        placeholder={placeholder}
        aria-describedby={`${id}-hint`}
      />
      <b>mm</b>
    </div>
    <span className="sr-only" id={`${id}-hint`}>
      {hint}
    </span>
  </label>
);
function CoverDrawing() {
  return (
    <svg
      className="cover-drawing"
      viewBox="0 0 760 440"
      role="img"
      aria-label="Schematische Zeichnung einer dreiteiligen Buchdecke mit Vorderdeckel, Rücken und Rückdeckel"
    >
      <defs>
        <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" />
        </pattern>
        <marker
          id="arrow"
          viewBox="0 0 8 8"
          refX="4"
          refY="4"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L8,4 L0,8 z" />
        </marker>
      </defs>
      <rect
        className="drawing-background"
        x="0"
        y="0"
        width="760"
        height="440"
        rx="12"
      />
      <rect className="cloth" x="91" y="96" width="578" height="250" rx="3" />
      <rect
        className="cloth-dot"
        x="91"
        y="96"
        width="578"
        height="250"
        rx="3"
      />
      <rect className="board" x="145" y="132" width="187" height="178" rx="2" />
      <rect className="spine" x="358" y="132" width="44" height="178" rx="2" />
      <rect className="board" x="428" y="132" width="187" height="178" rx="2" />
      <g className="dimension">
        <path
          d="M145 115H332M145 111V119M332 111V119"
          markerStart="url(#arrow)"
          markerEnd="url(#arrow)"
        />
        <text x="238" y="105">
          Buchbreite
        </text>
        <path
          d="M145 373H615M145 369V377M615 369V377"
          markerStart="url(#arrow)"
          markerEnd="url(#arrow)"
        />
        <text x="380" y="397">
          Bezugbreite
        </text>
        <path
          d="M635 132V310M631 132H639M631 310H639"
          markerStart="url(#arrow)"
          markerEnd="url(#arrow)"
        />
        <text x="664" y="225" transform="rotate(90 664 225)">
          Buchhöhe
        </text>
      </g>
      <g className="drawing-label">
        <text x="238" y="226">
          Vorderdeckel
        </text>
        <text x="380" y="226">
          Rücken
        </text>
        <text x="520" y="226">
          Rückdeckel
        </text>
        <text x="345" y="326">
          Gelenk
        </text>
        <text x="415" y="326">
          Gelenk
        </text>
      </g>
    </svg>
  );
}
function CoverCalculator() {
  return (
    <div className="tool-page cover-page">
      <ToolHeading
        kicker="Buchdecke / Gerade Rücken"
        title="Maße für deine Buchdecke"
      >
        Erfasse zuerst den gemessenen Buchblock. Die Berechnung wird nach
        Prüfung der Konstruktion ergänzt.
      </ToolHeading>
      <p className="provisional-notice">
        <Info size={17} aria-hidden="true" />
        <span>
          <strong>Planungsansicht.</strong> Diese Skizze zeigt die Bauteile,
          noch keine berechneten Zuschnittmaße oder exportierbare Werte.
        </span>
      </p>
      <div className="cover-workspace">
        <section className="input-panel" aria-labelledby="measurements-title">
          <div className="panel-title">
            <span className="step-number">01</span>
            <div>
              <h2 id="measurements-title">Buchblock messen</h2>
              <p>Miss am fertigen Buchblock, nicht am offenen Papier.</p>
            </div>
          </div>
          <fieldset>
            <legend>Grundmaße</legend>
            <Input
              id="block-width"
              label="Buchbreite"
              hint="Vorderkante bis Rücken"
              placeholder="z. B. 148"
            />
            <Input
              id="block-height"
              label="Buchhöhe"
              hint="Kopf bis Fuß"
              placeholder="z. B. 210"
            />
            <Input
              id="spine-width"
              label="Gemessene Rückenbreite"
              hint="komprimierter Buchblock"
              placeholder="z. B. 18"
            />
          </fieldset>
          <fieldset>
            <legend>Zugaben</legend>
            <Input
              id="board-square"
              label="Überstand"
              hint="oben, unten, außen"
              placeholder="z. B. 3"
            />
            <Input
              id="hinge-gap"
              label="Gelenkabstand"
              hint="zwischen Pappe und Rücken"
              placeholder="z. B. 6"
            />
            <Input
              id="turn-in"
              label="Einschlag"
              hint="Bezugszugabe rundum"
              placeholder="z. B. 15"
            />
          </fieldset>
          <div className="method-note">
            <Scissors size={17} aria-hidden="true" />
            <p>
              <strong>Geplante Bauweise:</strong> dreiteilige Buchdecke mit zwei
              Deckelpappen und geradem Rücken. Formeln und Materialstärke folgen
              nach Quellenprüfung.
            </p>
          </div>
        </section>
        <section className="drawing-panel" aria-labelledby="drawing-title">
          <div className="drawing-header">
            <div>
              <p className="panel-label">Konstruktionsskizze</p>
              <h2 id="drawing-title">Bauteile im Überblick</h2>
            </div>
            <span className="scale-note">Nicht maßstabsgetreu</span>
          </div>
          <CoverDrawing />
          <div className="drawing-key">
            <span>
              <i className="key-board" /> Deckelpappe
            </span>
            <span>
              <i className="key-spine" /> Rückenpappe
            </span>
            <span>
              <i className="key-cloth" /> Bezugsmaterial
            </span>
          </div>
        </section>
      </div>
      <section className="cutting-list" aria-labelledby="cutting-list-title">
        <div>
          <p className="panel-label">02 / Nach Berechnung</p>
          <h2 id="cutting-list-title">Zuschnittliste</h2>
        </div>
        <div className="cutting-items">
          <p>
            <b>Vorderdeckel</b>
            <span>Maße folgen</span>
          </p>
          <p>
            <b>Rückenpappe</b>
            <span>Maße folgen</span>
          </p>
          <p>
            <b>Rückdeckel</b>
            <span>Maße folgen</span>
          </p>
          <p>
            <b>Bezugsmaterial</b>
            <span>Maße folgen</span>
          </p>
        </div>
        <button className="secondary-button" type="button" disabled>
          Zuschnittliste kopieren
        </button>
      </section>
    </div>
  );
}
export default App;
