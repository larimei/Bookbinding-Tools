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
  Sparkles,
  X,
} from "lucide-react";
import "./App.css";
import { CoverCalculator } from "./features/cover/CoverCalculator";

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
export default App;
