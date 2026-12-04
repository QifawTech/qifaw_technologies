import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../hooks/useTheme.js";
import { publicApi } from "../api/client.js";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");

  // ⚡ FIX: Immediate logo & settings with LocalStorage cache + reliable defaults
  const [settings, setSettings] = useState(() => {
    try {
      const cached = localStorage.getItem("qifaw_nav_settings");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch {
      // fallback
    }
    return {
      company_name: "Qifaw Technologies",
      logo_path: "media/b6947d1ebe4749b5890a098866b32eb7.png",
    };
  });

  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const links = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "products", label: "Products" },
    { id: "services", label: "Services" },
    { id: "careers", label: "Careers" },
    { id: "contact", label: "Contact" },
  ];

  useEffect(() => {
    publicApi
      .getSettings()
      .then((r) => {
        const data = r.data.data || {};
        setSettings((prev) => ({ ...prev, ...data }));
        localStorage.setItem("qifaw_nav_settings", JSON.stringify(data));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") {
      setActive("");
      return;
    }
    const ids = links.map((l) => l.id);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const scrollTo = (id) => {
    setOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";
  const defaultLogo = "/favicon.png";
  const logoUrl = settings.logo_path
    ? settings.logo_path.startsWith("http")
      ? settings.logo_path
      : `${API_BASE}/public/media/${settings.logo_path.replace(/^media\//, "")}`
    : defaultLogo;

  const fullName = settings.company_name || "Qifaw Technologies";
  const nameParts = fullName.trim().split(" ");
  const firstName = nameParts[0];
  const restName = nameParts.slice(1).join(" ");
  const isDark = theme === "dark";

  return (
    <>
      <style>{`
        .pub-nav-pill-track {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.28rem;
          border-radius: 999px;
          background: ${isDark ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.04)"};
          border: 1px solid var(--border);
          list-style: none;
          margin: 0;
        }
        .pub-nav-pill-btn {
          background: transparent;
          border: none;
          border-radius: 999px;
          padding: 0.42rem 0.9rem;
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--muted);
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .pub-nav-pill-btn:hover {
          color: var(--text);
          background: ${isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.85)"};
        }
        .pub-nav-pill-btn.is-active {
          color: #FFFFFF !important;
          background: linear-gradient(135deg, #2563EB, #3B82F6);
          box-shadow: 0 4px 14px rgba(37, 99, 235, 0.32);
        }
        .pub-logo-badge {
          height: 38px;
          padding: 4px 8px;
          border-radius: 10px;
          background: #FFFFFF;
          border: 1px solid ${isDark ? "rgba(255,255,255,0.16)" : "var(--border)"};
          box-shadow: ${isDark ? "0 2px 10px rgba(0,0,0,0.35)" : "0 2px 6px rgba(15,23,42,0.04)"};
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .pub-theme-btn {
          width: 38px;
          height: 38px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--bg-alt);
          color: var(--text);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.92rem;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        .pub-theme-btn:hover {
          border-color: #2563EB;
          color: #2563EB;
        }
        .pub-cta-pill {
          background: linear-gradient(135deg, #2563EB, #3B82F6);
          color: #FFFFFF !important;
          border: none;
          border-radius: 999px;
          padding: 0.52rem 1.25rem;
          font-size: 0.86rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(37, 99, 235, 0.32);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          white-space: nowrap;
        }
        .pub-cta-pill:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 24px rgba(37, 99, 235, 0.42);
        }
      `}</style>

      <nav className={`nav-shell ${scrolled ? "nav-shell--scrolled" : ""}`}>
        <div className="container nav-inner">
          {/* ═══ LOGO + COMPANY NAME ═══ */}
          <Link
            to="/"
            className="nav-brand d-inline-flex align-items-center gap-2"
            onClick={() => {
              setOpen(false);
              if (location.pathname === "/") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            style={{ textDecoration: "none" }}
          >
            <span className="pub-logo-badge">
              <img
                width="36"
                height="30"
                fetchpriority="high"
                decoding="async"
                src={logoUrl}
                alt={fullName}
                className="nav-brand-logo"
                onError={(e) => {
                  if (e.target.src !== window.location.origin + defaultLogo) {
                    e.target.src = defaultLogo;
                  }
                }}
                style={{ maxHeight: "28px", width: "auto", objectFit: "contain", display: "block" }}
              />
            </span>

            <span
              className="nav-brand-text"
              style={{
                fontSize: "1.12rem",
                fontWeight: 800,
                letterSpacing: "-0.02em",
                color: "var(--text)",
              }}
            >
              {firstName}
              {restName && (
                <>
                  {" "}
                  <span
                    className="nav-brand-accent"
                    style={{ color: isDark ? "#60A5FA" : "#2563EB" }}
                  >
                    {restName}
                  </span>
                </>
              )}
            </span>
          </Link>

          {/* ═══ DESKTOP PILL NAVIGATION ═══ */}
          <ul className="pub-nav-pill-track d-none d-lg-flex">
            {links.map((l) => {
              const isLinkActive = active === l.id && location.pathname === "/";
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    className={`pub-nav-pill-btn ${isLinkActive ? "is-active" : ""}`}
                    onClick={() => scrollTo(l.id)}
                  >
                    {l.label}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* ═══ RIGHT ACTIONS ═══ */}
          <div className="nav-actions" style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              className="pub-theme-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              <i className={`bi ${theme === "light" ? "bi-moon-stars-fill" : "bi-sun-fill"}`} />
            </button>

            <button
              type="button"
              className="d-none d-lg-inline-flex pub-cta-pill"
              onClick={() => scrollTo("contact")}
            >
              Get Started <i className="bi bi-arrow-right" />
            </button>

            <button
              type="button"
              className={`hamburger d-lg-none ${open ? "is-open" : ""}`}
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              style={{
                background: "var(--bg-alt)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                width: "38px",
                height: "38px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                gap: "4.5px",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: "20px",
                  height: "2px",
                  background: "var(--text)",
                  borderRadius: "2px",
                  transition: "all 0.3s ease",
                  transform: open ? "rotate(45deg) translate(4.5px, 4.5px)" : "none",
                }}
              />
              <span
                style={{
                  width: "20px",
                  height: "2px",
                  background: "var(--text)",
                  borderRadius: "2px",
                  transition: "all 0.3s ease",
                  opacity: open ? 0 : 1,
                }}
              />
              <span
                style={{
                  width: "20px",
                  height: "2px",
                  background: "var(--text)",
                  borderRadius: "2px",
                  transition: "all 0.3s ease",
                  transform: open ? "rotate(-45deg) translate(4.5px, -4.5px)" : "none",
                }}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* ═══ MOBILE BACKDROP (Starts UNDER navbar, never blurs top header) ═══ */}
      <div
        className={`mobile-backdrop ${open ? "is-open" : ""}`}
        onClick={() => setOpen(false)}
        style={{
          position: "fixed",
          top: scrolled ? "64px" : "72px",
          right: 0,
          bottom: 0,
          left: 0,
          zIndex: 1040,
          background: "rgba(15, 23, 42, 0.55)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
      />

      {/* ═══ MOBILE MENU (Flush directly below navbar) ═══ */}
      <div
        className={`mobile-menu ${open ? "is-open" : ""}`}
        style={{
          position: "fixed",
          top: scrolled ? "64px" : "72px",
          right: 0,
          width: "min(340px, 86vw)",
          height: scrolled ? "calc(100dvh - 64px)" : "calc(100dvh - 72px)",
          zIndex: 1050,
          padding: "1.25rem 1.25rem 2rem",
          background: "var(--surface)",
          boxShadow: "-10px 10px 40px rgba(0, 0, 0, 0.2)",
          borderLeft: "1px solid var(--border)",
          borderTop: "1px solid var(--border)",
          overflowY: "auto",
        }}
      >
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          {links.map((l, i) => {
            const isMobileActive = active === l.id && location.pathname === "/";
            return (
              <li key={l.id} style={{ transitionDelay: open ? `${i * 35}ms` : "0ms" }}>
                <button
                  type="button"
                  className={`mobile-link ${isMobileActive ? "is-active" : ""}`}
                  onClick={() => scrollTo(l.id)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    background: isMobileActive ? "rgba(37, 99, 235, 0.1)" : "transparent",
                    border: "none",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: isMobileActive ? "#2563EB" : "var(--text)",
                    padding: "0.8rem 1rem",
                    borderRadius: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <span>{l.label}</span>
                  <i className="bi bi-arrow-up-right" style={{ fontSize: "0.85rem", opacity: 0.65 }} />
                </button>
              </li>
            );
          })}
          <li style={{ transitionDelay: open ? `${links.length * 35}ms` : "0ms", marginTop: "0.75rem" }}>
            <button
              type="button"
              className="pub-cta-pill w-100 justify-content-center"
              onClick={() => scrollTo("contact")}
              style={{ padding: "0.8rem 1rem" }}
            >
              Get Started <i className="bi bi-arrow-right ms-1" />
            </button>
          </li>
        </ul>
      </div>
    </>
  );
}