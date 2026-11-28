import { lazy, Suspense, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { Book, BookOpen, Calculator, Info, Menu, X } from "lucide-react";
import "./App.css";
import { Button } from "./components/ui/button";
import { cn } from "./lib/utils";
import { useLanguage } from "./i18n/language";
const PdfStudio = lazy(() =>
  import("./features/booklet/PdfStudio").then(({ PdfStudio }) => ({
    default: PdfStudio,
  })),
);
import { CoverCalculator } from "./features/cover/CoverCalculator";

const navigation = [
  { to: "/booklet", label: "booklet", icon: BookOpen },
  { to: "/cover-calculator", label: "cover", icon: Calculator },
] as const;

function App() {
  const { t, language, setLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        document.getElementById("main-content")?.focus();
      }}>
        {t.app.skip}
      </a>
      <header className="site-header">
        <Link className="brand" to="/" aria-label={t.app.brandHome}>
          <Book aria-hidden="true" />
          <span>
            {t.app.brandName} {t.app.brandStudio}
          </span>
        </Link>
        <nav
          id="main-navigation"
          className={cn("main-nav", menuOpen && "is-open")}
          aria-label={t.app.nav}
        >
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              <Icon aria-hidden="true" />
              {t.app[label]}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <select
            className="field-control language-select"
            aria-label={t.app.language}
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value === "en" ? "en" : "de")
            }
          >
            <option value="de" lang="de">
              {t.app.german}
            </option>
            <option value="en" lang="en">
              {t.app.english}
            </option>
          </select>
          <Button
            className="menu-button"
            variant="outline"
            size="icon"
            type="button"
            aria-label={menuOpen ? t.app.closeMenu : t.app.openMenu}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/booklet"
            element={
              <Suspense
                fallback={
                  <p className="tool-page" role="status">
                    {t.app.loading}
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
  const { t } = useLanguage();
  return (
    <div className="home-page">
      <h1 className="home-title" id="tools-title">
        {t.home.tools}
      </h1>
      <section className="tool-grid" aria-labelledby="tools-title">
        <svg className="open-book" viewBox="0 0 1000 480" preserveAspectRatio="none" aria-hidden="true">
          <path d="M16 45 Q260 4 500 75 Q740 4 984 45 L984 436 Q740 401 500 467 Q260 401 16 436 Z" fill="#7954A1" />
          <path className="book-page-left" d="M28 30 Q265 -8 500 64 L500 449 Q265 383 28 421 Z" fill="#fff" stroke="#cbb8dd" strokeWidth="3" />
          <path className="book-page-right" d="M500 64 Q735 -8 972 30 L972 421 Q735 383 500 449 Z" fill="#fff" stroke="#cbb8dd" strokeWidth="3" />
          <path d="M500 64 Q488 250 500 449 M500 64 Q512 250 500 449" fill="none" stroke="#d6c6e4" strokeWidth="3" />
          <path d="M28 421 Q265 383 500 449 Q735 383 972 421" fill="none" stroke="#e9ddf7" strokeWidth="7" />
        </svg>
        <Link className="tool-link" to="/booklet">
          <div>
            <h2>{t.pdf.title}</h2>
            <p>{t.home.bookletDescription}</p>
          </div>
          <svg className="tool-specimen" viewBox="0 0 64 44" aria-hidden="true">
            <rect
              className="specimen-paper"
              x="1"
              y="1"
              width="62"
              height="42"
              stroke="currentColor"
            />
            <path d="M32 1v42" stroke="currentColor" strokeDasharray="3 3" />
            <text x="16" y="27" textAnchor="middle">
              8
            </text>
            <text x="48" y="27" textAnchor="middle">
              1
            </text>
          </svg>
        </Link>
        <Link className="tool-link" to="/cover-calculator">
          <div>
            <h2>{t.home.coverTitle}</h2>
            <p>{t.home.coverDescription}</p>
          </div>
          <svg className="tool-specimen" viewBox="0 0 64 44" aria-hidden="true">
            <g stroke="currentColor">
              <rect
                className="specimen-board"
                x="1"
                y="8"
                width="24"
                height="35"
              />
              <rect
                className="specimen-spine"
                x="29"
                y="8"
                width="6"
                height="35"
              />
              <rect
                className="specimen-board"
                x="39"
                y="8"
                width="24"
                height="35"
              />
              <path d="M39 0v5m0-2.5h24M63 0v5" />
            </g>
          </svg>
        </Link>
      </section>
      <section className="home-note">
        <Info aria-hidden="true" />
        <p>
          <strong>{t.home.privateTitle}</strong> {t.home.privateDescription}
        </p>
      </section>
    </div>
  );
}
export default App;
