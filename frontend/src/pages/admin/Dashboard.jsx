import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client.js";
import Loader from "../../components/Loader.jsx";

export default function Dashboard() {
  const [state, setState] = useState({ loading: true, error: null, stats: null });

  useEffect(() => {
    let cancelled = false;
    api
      .get("/admin/stats")
      .then(
        (r) =>
          !cancelled &&
          setState({ loading: false, error: null, stats: r.data.data })
      )
      .catch(
        (e) =>
          !cancelled &&
          setState({ loading: false, error: e.message, stats: null })
      );
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.loading) return <Loader label="Loading dashboard..." />;

  const s = state.stats || {
    products: { total: 0, published: 0 },
    services: { total: 0, published: 0 },
    jobs: { total: 0, published: 0, closed: 0 },
    applications: { total: 0, new: 0, shortlisted: 0, hired: 0 },
    enquiries: { total: 0, unread: 0 },
    testimonials: { total: 0, published: 0 },
    recent_applications: [],
  };

  const kpis = [
    {
      label: "Total Products",
      value: s.products.total,
      sub: `${s.products.published} live`,
      icon: "bi-box-seam-fill",
      color: "#2563EB",
      gradient: "linear-gradient(135deg, #2563EB, #3B82F6)",
      link: "/admin/products",
    },
    {
      label: "Active Jobs",
      value: s.jobs.published,
      sub: `${s.jobs.total} total`,
      icon: "bi-briefcase-fill",
      color: "#7C3AED",
      gradient: "linear-gradient(135deg, #7C3AED, #8B5CF6)",
      link: "/admin/jobs",
    },
    {
      label: "Applications",
      value: s.applications.total,
      sub: `${s.applications.new} new`,
      icon: "bi-file-earmark-person-fill",
      color: "#059669",
      gradient: "linear-gradient(135deg, #059669, #10B981)",
      link: "/admin/applications",
    },
    {
      label: "Enquiries",
      value: s.enquiries.total,
      sub: `${s.enquiries.unread} unread`,
      icon: "bi-envelope-fill",
      color: "#D97706",
      gradient: "linear-gradient(135deg, #D97706, #F59E0B)",
      link: "/admin/enquiries",
    },
  ];

  const quickActions = [
    {
      title: "Add New Product",
      desc: "Publish a SaaS or software product",
      icon: "bi-plus-square-fill",
      color: "#2563EB",
      link: "/admin/products",
    },
    {
      title: "Manage Services",
      desc: `${s.services?.published || 0} of ${s.services?.total || 0} active`,
      icon: "bi-gear-wide-connected",
      color: "#0891B2",
      link: "/admin/services",
    },
    {
      title: "Post Job Opening",
      desc: "Hire developers & interns",
      icon: "bi-person-plus-fill",
      color: "#7C3AED",
      link: "/admin/jobs",
    },
    {
      title: "Client Testimonials",
      desc: `${s.testimonials?.published || 0} reviews live`,
      icon: "bi-chat-quote-fill",
      color: "#059669",
      link: "/admin/testimonials",
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "Hired":
        return { bg: "rgba(16,185,129,.14)", color: "#059669", border: "rgba(16,185,129,.28)" };
      case "Shortlisted":
        return { bg: "rgba(37,99,235,.12)", color: "#2563EB", border: "rgba(37,99,235,.25)" };
      case "Rejected":
        return { bg: "rgba(220,38,38,.12)", color: "#DC2626", border: "rgba(220,38,38,.25)" };
      case "Reviewing":
        return { bg: "rgba(217,119,6,.12)", color: "#D97706", border: "rgba(217,119,6,.25)" };
      default:
        return { bg: "rgba(37,99,235,.1)", color: "#2563EB", border: "rgba(37,99,235,.22)" };
    }
  };

  return (
    <div>
      <style>{`
        .admin-main,
        .admin-content,
        main {
          padding-top: 1rem !important;
        }
        .dash-banner {
          background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
          border-radius: 20px;
          padding: 1.75rem 2rem;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 14px 34px rgba(15,23,42,.12);
        }
        .dash-kpi-card {
          display: block;
          text-decoration: none;
          position: relative;
          padding: 1.35rem;
          background: var(--admin-surface, var(--surface));
          border: 1px solid var(--admin-border-strong, var(--border));
          border-radius: 18px;
          overflow: hidden;
          height: 100%;
          transition: transform .3s ease, box-shadow .3s ease, border-color .3s ease;
        }
        .dash-kpi-val {
          font-size: 2rem;
          font-weight: 900;
          color: var(--text);
          line-height: 1;
          letter-spacing: -0.03em;
          margin-bottom: .35rem;
        }
        @media (max-width: 576px) {
          .admin-main,
          .admin-content,
          main {
            padding-top: 0.65rem !important;
          }
          .dash-banner {
            padding: 1.25rem;
            border-radius: 16px;
            margin-bottom: 1rem;
          }
          .dash-banner-actions {
            width: 100%;
            display: grid !important;
            grid-template-columns: 1fr 1fr;
            gap: 0.5rem !important;
          }
          .dash-banner-actions a {
            justify-content: center !important;
            padding: 0.55rem 0.65rem !important;
            font-size: 0.78rem !important;
          }
          .dash-kpi-card {
            padding: 1rem;
            border-radius: 14px;
          }
          .dash-kpi-icon {
            width: 36px !important;
            height: 36px !important;
            border-radius: 10px !important;
            font-size: 1rem !important;
          }
          .dash-kpi-badge {
            font-size: 0.65rem !important;
            padding: 0.2rem 0.5rem !important;
          }
          .dash-kpi-val {
            font-size: 1.55rem;
            margin-bottom: 0.25rem;
          }
          .dash-kpi-label {
            font-size: 0.78rem !important;
          }
        }
      `}</style>

      {/* ═══ TOP BANNER HEADER ═══ */}
      <div className="dash-banner">
        <div
          style={{
            position: "absolute",
            top: "-60px",
            right: "-40px",
            width: 220,
            height: 220,
            background: "radial-gradient(circle, rgba(59,130,246,.32), transparent 70%)",
            borderRadius: "50%",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: ".45rem",
              fontSize: ".7rem",
              fontWeight: 700,
              letterSpacing: ".1em",
              textTransform: "uppercase",
              color: "#93C5FD",
              marginBottom: ".35rem",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#10B981",
                boxShadow: "0 0 10px #10B981",
              }}
            />
            Control Center
          </div>
          <h2
            style={{
              fontSize: "1.45rem",
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.025em",
              margin: "0 0 .25rem",
            }}
          >
            Welcome back, {s.admin_name || "Admin"}
          </h2>
          <p style={{ color: "#94A3B8", fontSize: ".82rem", margin: 0 }}>
            Snapshot of your products, hiring pipeline, and enquiries.
          </p>
        </div>

        <div
          className="dash-banner-actions"
          style={{ display: "flex", gap: ".65rem", position: "relative", zIndex: 1 }}
        >
          <Link
            to="/admin/enquiries"
            style={{
              background: "rgba(255,255,255,.08)",
              border: "1px solid rgba(255,255,255,.14)",
              color: "#FFFFFF",
              padding: ".6rem 1.1rem",
              borderRadius: 12,
              fontSize: ".82rem",
              fontWeight: 700,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: ".45rem",
            }}
          >
            <i className="bi bi-envelope" />
            Enquiries ({s.enquiries.unread})
          </Link>
          <Link
            to="/admin/settings"
            style={{
              background: "linear-gradient(135deg, #2563EB, #3B82F6)",
              color: "#FFFFFF",
              padding: ".6rem 1.15rem",
              borderRadius: 12,
              fontSize: ".82rem",
              fontWeight: 700,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: ".45rem",
              boxShadow: "0 8px 20px rgba(37,99,235,.4)",
            }}
          >
            <i className="bi bi-sliders" />
            Site Settings
          </Link>
        </div>
      </div>

      {/* ═══ KPI CARDS (2x2 Grid on Mobile, 4 Cols on Desktop) ═══ */}
      <div className="row g-2 g-md-3 mb-4">
        {kpis.map((k, i) => (
          <div className="col-6 col-xl-3" key={i}>
            <Link
              to={k.link}
              className="dash-kpi-card"
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.borderColor = k.color;
                e.currentTarget.style.boxShadow = `0 16px 36px ${k.color}22`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor =
                  "var(--admin-border-strong, var(--border))";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: ".85rem",
                }}
              >
                <div
                  className="dash-kpi-icon"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: k.gradient,
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.2rem",
                    boxShadow: `0 8px 18px ${k.color}38`,
                    flexShrink: 0,
                  }}
                >
                  <i className={`bi ${k.icon}`} />
                </div>
                <span
                  className="dash-kpi-badge"
                  style={{
                    fontSize: ".72rem",
                    fontWeight: 700,
                    color: k.color,
                    background: `${k.color}14`,
                    padding: ".28rem .65rem",
                    borderRadius: 999,
                    whiteSpace: "nowrap",
                  }}
                >
                  {k.sub}
                </span>
              </div>

              <div className="dash-kpi-val">{k.value}</div>

              <div
                className="dash-kpi-label"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: ".84rem",
                  fontWeight: 700,
                  color: "var(--muted)",
                }}
              >
                <span>{k.label}</span>
                <i className="bi bi-arrow-right" style={{ fontSize: ".85rem" }} />
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* ═══ MAIN CONTENT: APPLICATIONS + QUICK ACTIONS ═══ */}
      <div className="row g-3 g-md-4 align-items-stretch">
        {/* LEFT: Recent Applications */}
        <div className="col-lg-8 d-flex">
          <div
            className="admin-panel"
            style={{
              background: "var(--admin-surface, var(--surface))",
              border: "1px solid var(--admin-border-strong, var(--border))",
              borderRadius: 20,
              overflow: "hidden",
              width: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: ".75rem",
                padding: "1.15rem 1.25rem",
                borderBottom: "1px solid var(--admin-border, var(--border))",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: ".7rem" }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: ".95rem",
                    boxShadow: "0 6px 16px rgba(37,99,235,.3)",
                    flexShrink: 0,
                  }}
                >
                  <i className="bi bi-file-earmark-person-fill" />
                </div>
                <div>
                  <h5
                    style={{
                      margin: 0,
                      fontSize: ".98rem",
                      fontWeight: 800,
                      color: "var(--text)",
                    }}
                  >
                    Recent Applications
                  </h5>
                  <span style={{ fontSize: ".72rem", color: "var(--muted)" }}>
                    Latest candidates for open roles
                  </span>
                </div>
              </div>
              <Link
                to="/admin/applications"
                style={{
                  fontSize: ".78rem",
                  fontWeight: 700,
                  color: "#2563EB",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: ".3rem",
                  padding: ".38rem .8rem",
                  borderRadius: 999,
                  background: "rgba(37,99,235,.08)",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                View all <i className="bi bi-arrow-right" />
              </Link>
            </div>

            {s.recent_applications?.length === 0 ? (
              <div
                style={{
                  padding: "3rem 1.25rem",
                  textAlign: "center",
                  color: "var(--muted)",
                  fontSize: ".88rem",
                  margin: "auto",
                }}
              >
                <i
                  className="bi bi-inbox"
                  style={{ fontSize: "2rem", display: "block", marginBottom: ".75rem", opacity: 0.4 }}
                />
                No applications received yet.
              </div>
            ) : (
              <div className="table-responsive">
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "separate",
                    borderSpacing: 0,
                  }}
                >
                  <thead>
                    <tr>
                      {["Candidate", "Applied Role", "Status"].map((h, i) => (
                        <th
                          key={i}
                          style={{
                            fontSize: ".68rem",
                            fontWeight: 800,
                            letterSpacing: ".08em",
                            textTransform: "uppercase",
                            color: "var(--muted)",
                            padding: ".8rem 1.25rem",
                            background: "var(--admin-surface-2, var(--bg-alt))",
                            textAlign: "left",
                            borderBottom: "1px solid var(--admin-border, var(--border))",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.recent_applications.map((a) => {
                      const sc = getStatusColor(a.status);
                      return (
                        <tr
                          key={a.id}
                          style={{ transition: "background .2s ease" }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background =
                              "var(--admin-surface-2, var(--bg-alt))";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                          }}
                        >
                          <td
                            style={{
                              padding: ".9rem 1.25rem",
                              borderBottom: "1px solid var(--admin-border, var(--border))",
                              verticalAlign: "middle",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: ".65rem" }}>
                              <div
                                style={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: "50%",
                                  background: "rgba(37,99,235,.12)",
                                  color: "#2563EB",
                                  fontWeight: 800,
                                  fontSize: ".82rem",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  flexShrink: 0,
                                }}
                              >
                                {(a.name || "A").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div
                                  style={{
                                    fontWeight: 700,
                                    color: "var(--text)",
                                    fontSize: ".88rem",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {a.name}
                                </div>
                                <div
                                  style={{
                                    fontSize: ".72rem",
                                    color: "var(--muted)",
                                    marginTop: 1,
                                  }}
                                >
                                  {a.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td
                            style={{
                              padding: ".9rem 1.25rem",
                              borderBottom: "1px solid var(--admin-border, var(--border))",
                              verticalAlign: "middle",
                              fontSize: ".84rem",
                              fontWeight: 600,
                              color: "var(--text)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {a.job_title || "—"}
                          </td>
                          <td
                            style={{
                              padding: ".9rem 1.25rem",
                              borderBottom: "1px solid var(--admin-border, var(--border))",
                              verticalAlign: "middle",
                            }}
                          >
                            <span
                              style={{
                                display: "inline-block",
                                padding: ".28rem .7rem",
                                background: sc.bg,
                                color: sc.color,
                                border: `1px solid ${sc.border}`,
                                borderRadius: 999,
                                fontSize: ".7rem",
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                              }}
                            >
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Quick Actions */}
        <div className="col-lg-4 d-flex">
          <div
            className="admin-panel"
            style={{
              background: "var(--admin-surface, var(--surface))",
              border: "1px solid var(--admin-border-strong, var(--border))",
              borderRadius: 20,
              padding: "1.25rem",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: ".7rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: "linear-gradient(135deg, #059669, #10B981)",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: ".95rem",
                    boxShadow: "0 6px 16px rgba(16,185,129,.3)",
                    flexShrink: 0,
                  }}
                >
                  <i className="bi bi-lightning-charge-fill" />
                </div>
                <div>
                  <h5
                    style={{
                      margin: 0,
                      fontSize: ".98rem",
                      fontWeight: 800,
                      color: "var(--text)",
                    }}
                  >
                    Quick Actions
                  </h5>
                  <span style={{ fontSize: ".72rem", color: "var(--muted)" }}>
                    Jump straight to content modules
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}>
                {quickActions.map((item, idx) => (
                  <Link
                    key={idx}
                    to={item.link}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: ".8rem .95rem",
                      borderRadius: 14,
                      background: "var(--admin-surface-2, var(--bg-alt))",
                      border: "1px solid var(--admin-border, var(--border))",
                      textDecoration: "none",
                      transition: "all .25s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = item.color;
                      e.currentTarget.style.transform = "translateX(4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor =
                        "var(--admin-border, var(--border))";
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          background: `${item.color}16`,
                          color: item.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: ".95rem",
                          flexShrink: 0,
                        }}
                      >
                        <i className={`bi ${item.icon}`} />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: ".84rem",
                            fontWeight: 700,
                            color: "var(--text)",
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    <i
                      className="bi bi-chevron-right"
                      style={{ color: "var(--muted)", fontSize: ".8rem" }}
                    />
                  </Link>
                ))}
              </div>
            </div>

            {/* Hiring Pipeline Summary */}
            <div
              style={{
                marginTop: "1rem",
                padding: ".85rem 1rem",
                borderRadius: 14,
                background: "rgba(37,99,235,.06)",
                border: "1px solid rgba(37,99,235,.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: ".76rem",
              }}
            >
              <span style={{ color: "var(--text)", fontWeight: 700 }}>
                Hiring Pipeline
              </span>
              <span style={{ color: "#2563EB", fontWeight: 700 }}>
                {s.applications.shortlisted || 0} Shortlisted • {s.applications.hired || 0} Hired
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}