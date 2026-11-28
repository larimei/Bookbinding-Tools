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
      <a className="skip-link" href="#main-content">
        {t.app.skip}
      </a>
      <header className="site-header">
        <Link className="brand" to="/" aria-label={t.app.brandHome}>
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>
            {t.app.brandName} <em>{t.app.brandStudio}</em>
          </span>
        </Link>
        <nav
          className={menuOpen ? "main-nav is-open" : "main-nav"}
          aria-label={t.app.nav}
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
              {t.app[label]}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <select
            className="language-select"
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
          <span className="local-badge">
            <span aria-hidden="true">•</span> {t.app.local}
          </span>
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? t.app.closeMenu : t.app.openMenu}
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
      <section className="home-intro">
        <p className="eyebrow">
          <Sparkles size={15} aria-hidden="true" /> {t.home.eyebrow}
        </p>
        <h1>
          {t.home.titleStart}
          <br />
          <i>{t.home.titleEnd}</i>
        </h1>
        <p className="lede">{t.home.intro}</p>
      </section>
      <section className="tool-grid" aria-label={t.home.tools}>
        <Link className="tool-card booklet-card" to="/booklet">
          <span className="tool-icon">
            <BookOpen aria-hidden="true" />
          </span>
          <span className="tool-copy">
            <small>{t.home.bookletKicker}</small>
            <strong>{t.home.bookletTitle}</strong>
            <span>{t.home.bookletDescription}</span>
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
            <small>{t.home.coverKicker}</small>
            <strong>{t.home.coverTitle}</strong>
            <span>{t.home.coverDescription}</span>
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
          <strong>{t.home.privateTitle}</strong> {t.home.privateDescription}
        </p>
      </section>
    </div>
  );
}
export default App;
