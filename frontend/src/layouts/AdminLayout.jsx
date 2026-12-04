import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import api from "../api/client.js";
import { useTheme } from "../hooks/useTheme.js";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "/api/v1";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [settings, setSettings] = useState({});
  const [logoError, setLogoError] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    api
      .get("/admin/me")
      .then((res) => {
        setAdmin(res.data.data.admin);
        const csrf = res.data?.data?.csrf_token;
        if (csrf) sessionStorage.setItem("csrf_token", csrf);
      })
      .catch(() => navigate("/admin/login", { replace: true }));
  }, [navigate]);

  useEffect(() => {
    fetch(`${API_BASE}/public/settings`)
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.data || {});
        setLogoError(false);
      })
      .catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const logout = async () => {
    try {
      await api.post("/admin/logout");
    } catch (_) {}
    sessionStorage.removeItem("csrf_token");
    navigate("/admin/login", { replace: true });
  };

  const menu = [
    { to: "/admin", label: "Overview", icon: "bi-grid-1x2", end: true },
    { to: "/admin/products", label: "Products", icon: "bi-box-seam" },
    { to: "/admin/services", label: "Services", icon: "bi-gear" },
    { to: "/admin/jobs", label: "Careers", icon: "bi-briefcase" },
    { to: "/admin/applications", label: "Applications", icon: "bi-file-earmark-person" },
    { to: "/admin/enquiries", label: "Enquiries", icon: "bi-envelope" },
    { to: "/admin/testimonials", label: "Testimonials", icon: "bi-chat-quote" },
    { to: "/admin/content", label: "Content", icon: "bi-file-text" },
    { to: "/admin/mission-vision", label: "Mission & Vision", icon: "bi-compass" },
    { to: "/admin/settings", label: "Settings", icon: "bi-sliders" },
    { to: "/admin/change-password", label: "Security", icon: "bi-shield-lock" },
  ];

  const logoUrl =
    settings.logo_path && !logoError
      ? `${API_BASE}/public/media/${settings.logo_path.replace(/^media\//, "")}`
      : null;

  const activeItem =
    menu.find((m) =>
      m.end
        ? location.pathname === m.to
        : location.pathname.startsWith(m.to)
    ) || menu[0];

  const isDark = theme === "dark";

  return (
    <div className={`admin-shell ${collapsed ? "is-collapsed" : ""}`}>
      <style>{`
        .admin-sidebar {
          transition: width 0.25s ease, transform 0.25s ease !important;
        }
        .admin-main {
          transition: margin-left 0.25s ease, width 0.25s ease !important;
        }
        .admin-sidebar-header {
          padding: 1.05rem 1.15rem 0.85rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,.07);
          margin-bottom: 0.5rem;
          min-height: 54px;
        }
        .sidebar-collapse-btn {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,.1);
          background: rgba(255,255,255,.05);
          color: #CBD5E1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all .2s ease;
          flex-shrink: 0;
        }
        .sidebar-collapse-btn:hover {
          background: rgba(59,130,246,.2);
          border-color: #3B82F6;
          color: #FFFFFF;
        }
        /* Desktop Minimized Sidebar State */
        @media (min-width: 992px) {
          .admin-shell.is-collapsed .admin-sidebar {
            width: 76px !important;
          }
          .admin-shell.is-collapsed .admin-main {
            margin-left: 76px !important;
            width: calc(100% - 76px) !important;
          }
          .admin-shell.is-collapsed .admin-sidebar-header {
            justify-content: center !important;
            padding: 1.05rem 0.5rem 0.85rem !important;
          }
          .admin-shell.is-collapsed .sidebar-nav-title,
          .admin-shell.is-collapsed .admin-nav-link span {
            display: none !important;
          }
          .admin-shell.is-collapsed .admin-nav-link {
            justify-content: center !important;
            padding: 0.72rem 0 !important;
            gap: 0 !important;
          }
          .admin-shell.is-collapsed .admin-nav-link i {
            font-size: 1.15rem !important;
            margin: 0 !important;
          }
        }
        .admin-main-header {
          margin: 0.75rem 1.25rem 0;
          padding: 0.55rem 0.9rem;
          border-radius: 16px;
          background: var(--surface);
          border: 1px solid var(--border);
          box-shadow: 0 4px 20px rgba(15,23,42,.04);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          position: sticky;
          top: 0.75rem;
          z-index: 1020;
        }
        .admin-content {
          padding-top: 1rem !important;
          margin-top: 0 !important;
        }
        .main-brand-box {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          text-decoration: none;
          min-width: 0;
        }
        .main-logo-tile {
          height: 38px;
          padding: 4px 10px;
          border-radius: 11px;
          background: ${isDark ? "#FFFFFF" : "var(--bg-alt)"};
          border: 1px solid ${isDark ? "rgba(255,255,255,.18)" : "var(--border)"};
          box-shadow: ${isDark ? "0 2px 10px rgba(0,0,0,.28)" : "none"};
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .main-crumb-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.25rem 0.65rem;
          border-radius: 999px;
          background: rgba(37,99,235,.12);
          color: ${isDark ? "#60A5FA" : "#2563EB"};
          font-size: 0.74rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .main-icon-btn {
          width: 36px;
          height: 36px;
          border-radius: 11px;
          border: 1px solid var(--border);
          background: var(--bg-alt);
          color: var(--text);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.92rem;
          cursor: pointer;
          transition: all .2s ease;
          flex-shrink: 0;
        }
        .main-icon-btn:hover {
          border-color: #2563EB;
          color: #2563EB;
        }
        .main-profile-trigger {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.25rem 0.65rem 0.25rem 0.3rem;
          border-radius: 999px;
          background: var(--bg-alt);
          border: 1px solid var(--border);
          cursor: pointer;
          transition: all .2s ease;
        }
        .main-profile-trigger:hover {
          border-color: #2563EB;
        }
        .main-profile-menu {
          position: absolute;
          right: 0;
          top: calc(100% + 8px);
          width: 225px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          box-shadow: 0 16px 38px rgba(15,23,42,.22);
          padding: 0.45rem;
          z-index: 1050;
        }
        .main-profile-item {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: var(--text);
          font-size: 0.82rem;
          font-weight: 600;
          text-decoration: none;
          text-align: left;
          cursor: pointer;
          transition: background .15s ease;
        }
        .main-profile-item:hover {
          background: var(--bg-alt);
          color: #3B82F6;
        }
        @media (max-width: 576px) {
          .admin-main-header {
            margin: 0.5rem 0.75rem 0;
            padding: 0.45rem 0.65rem;
            border-radius: 14px;
            top: 0.5rem;
          }
          .admin-content {
            padding-top: 0.7rem !important;
          }
          .main-profile-trigger {
            padding: 0.2rem;
          }
        }
      `}</style>

      {/* ═══ COLLAPSIBLE NAVIGATION SIDEBAR ═══ */}
      <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="admin-sidebar-header">
          <div className="d-flex align-items-center gap-2 sidebar-nav-title">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#3B82F6",
                boxShadow: "0 0 10px #3B82F6",
              }}
            />
            <span
              style={{
                fontSize: ".75rem",
                fontWeight: 800,
                letterSpacing: ".12em",
                textTransform: "uppercase",
                color: "#94A3B8",
              }}
            >
              Navigation
            </span>
          </div>

          {/* Desktop Minimize / Expand Toggle */}
          <button
            type="button"
            className="sidebar-collapse-btn d-none d-lg-inline-flex"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? "Expand sidebar" : "Minimize sidebar"}
            aria-label="Toggle sidebar width"
          >
            <i
              className={`bi ${
                collapsed ? "bi-chevron-double-right" : "bi-chevron-double-left"
              }`}
              style={{ fontSize: ".8rem" }}
            />
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            className="d-lg-none"
            onClick={() => setSidebarOpen(false)}
            style={{
              background: "rgba(255,255,255,.08)",
              border: "none",
              color: "#E2E8F0",
              width: 28,
              height: 28,
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <i className="bi bi-x-lg" style={{ fontSize: ".75rem" }} />
          </button>
        </div>

        <nav className="admin-nav">
          {menu.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              title={collapsed ? m.label : undefined}
              className={({ isActive }) =>
                `admin-nav-link ${isActive ? "is-active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <i className={`bi ${m.icon}`} />
              <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link
            to="/"
            className="admin-nav-link"
            title={collapsed ? "View Website" : undefined}
          >
            <i className="bi bi-globe" />
            <span>View Website</span>
          </Link>
          <button
            className="admin-nav-link"
            onClick={logout}
            title={collapsed ? "Logout" : undefined}
          >
            <i className="bi bi-box-arrow-right" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Backdrop (mobile) */}
      <div
        className={`admin-backdrop ${sidebarOpen ? "is-open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* ═══ MAIN CONTENT AREA ═══ */}
      <div className="admin-main">
        <header className="admin-main-header">
          {/* Left: Mobile Burger + Uploaded Logo + Company Name + Active Page Pill */}
          <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
            <button
              type="button"
              className="main-icon-btn d-lg-none"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              <i className="bi bi-list" />
            </button>

            <Link
              to="/admin/settings"
              className="main-brand-box"
              title="Update Logo & Company Info"
            >
              {logoUrl ? (
                <div className="main-logo-tile">
                  <img
                    src={logoUrl}
                    alt={settings.company_name || "Company Logo"}
                    style={{
                      height: 26,
                      maxWidth: 115,
                      objectFit: "contain",
                      display: "block",
                    }}
                    onError={() => setLogoError(true)}
                  />
                </div>
              ) : (
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 11,
                    background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    fontSize: ".9rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {(settings.company_name || "Q").charAt(0).toUpperCase()}
                </div>
              )}

              <div className="d-none d-sm-block" style={{ minWidth: 0 }}>
                <div
                  className="fw-bold"
                  style={{
                    fontSize: ".9rem",
                    color: "var(--text)",
                    lineHeight: 1.2,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    maxWidth: 185,
                  }}
                >
                  {settings.company_name || "Admin Workspace"}
                </div>
              </div>
            </Link>

            <span className="main-crumb-pill d-none d-md-inline-flex ms-1">
              <i className={`bi ${activeItem.icon}`} />
              {activeItem.label}
            </span>
          </div>

          {/* Right: Theme Switcher + Admin Profile Dropdown */}
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <button
              type="button"
              className="main-icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              <i
                className={`bi ${
                  theme === "light" ? "bi-moon-stars-fill" : "bi-sun-fill"
                }`}
              />
            </button>

            <div className="position-relative" ref={dropdownRef}>
              <button
                type="button"
                className="main-profile-trigger"
                onClick={() => setProfileOpen((v) => !v)}
              >
                {logoUrl ? (
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      background: isDark ? "#FFFFFF" : "var(--surface)",
                      border: isDark
                        ? "1px solid rgba(255,255,255,.25)"
                        : "1px solid var(--border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 4,
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={logoUrl}
                      alt={admin?.name || "Admin"}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        display: "block",
                      }}
                      onError={() => setLogoError(true)}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                      color: "#FFFFFF",
                      fontWeight: 800,
                      fontSize: ".8rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {admin?.name?.charAt(0)?.toUpperCase() || "A"}
                  </div>
                )}

                <div className="d-none d-md-block text-start" style={{ lineHeight: 1.15 }}>
                  <div
                    className="fw-bold"
                    style={{ fontSize: ".8rem", color: "var(--text)" }}
                  >
                    {admin?.name || "Admin"}
                  </div>
                  <div style={{ fontSize: ".68rem", color: "var(--muted)" }}>
                    {admin?.email}
                  </div>
                </div>
                <i
                  className={`bi bi-chevron-${profileOpen ? "up" : "down"} d-none d-md-inline`}
                  style={{ fontSize: ".7rem", color: "var(--muted)" }}
                />
              </button>

              {profileOpen && (
                <div className="main-profile-menu">
                  <div
                    className="px-2 py-2 mb-1"
                    style={{ borderBottom: "1px solid var(--border)" }}
                  >
                    <div className="fw-bold small" style={{ color: "var(--text)" }}>
                      {admin?.name || "Admin"}
                    </div>
                    <div
                      style={{
                        fontSize: ".72rem",
                        color: "var(--muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {admin?.email}
                    </div>
                  </div>

                  <Link
                    to="/admin/settings"
                    className="main-profile-item"
                    onClick={() => setProfileOpen(false)}
                  >
                    <i className="bi bi-sliders" /> Site Settings
                  </Link>
                  <Link
                    to="/admin/change-password"
                    className="main-profile-item"
                    onClick={() => setProfileOpen(false)}
                  >
                    <i className="bi bi-shield-lock" /> Security &amp; Password
                  </Link>
                  <Link
                    to="/"
                    target="_blank"
                    className="main-profile-item"
                    onClick={() => setProfileOpen(false)}
                  >
                    <i className="bi bi-globe" /> View Public Site
                  </Link>

                  <div
                    className="my-1"
                    style={{ borderTop: "1px solid var(--border)" }}
                  />

                  <button
                    type="button"
                    className="main-profile-item"
                    style={{ color: "#DC2626" }}
                    onClick={logout}
                  >
                    <i className="bi bi-box-arrow-right" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}