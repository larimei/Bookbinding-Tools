import { lazy, Suspense, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Info,
  Menu,
  Ruler,
  Sparkles,
  X,
} from "lucide-react";
import "./App.css";
const PdfStudio = lazy(() =>
  import("./features/booklet/PdfStudio").then(({ PdfStudio }) => ({
    default: PdfStudio,
  })),
);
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
          <Route
            path="/booklet"
            element={
              <Suspense
                fallback={
                  <p className="tool-page" role="status">
                    PDF-Studio wird geladen …
                  </p>
                }
              >
                <PdfStudio />
              </Suspense>
            }
          />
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
export default App;
