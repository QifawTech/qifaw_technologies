import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../../api/client.js";
import Loader from "../../components/Loader.jsx";
import ErrorAlert from "../../components/ErrorAlert.jsx";

export default function MissionVision() {
  const location = useLocation();

  const [state, setState] = useState({ loading: true, error: null });
  const [forms, setForms] = useState({
    mission: { title: "", body: "" },
    vision: { title: "", body: "" },
  });
  const [original, setOriginal] = useState({
    mission: { title: "", body: "" },
    vision: { title: "", body: "" },
  });
  const [saving, setSaving] = useState({ mission: false, vision: false });
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let cancelled = false;
    api
      .get("/admin/page-content")
      .then((r) => {
        if (cancelled) return;
        const about = r.data.data?.about || {};
        const missionContent = about.mission?.content || {};
        const visionContent = about.vision?.content || {};

        const mission = {
          title: missionContent.title || "Our Mission",
          body: missionContent.body || "",
        };
        const vision = {
          title: visionContent.title || "Our Vision",
          body: visionContent.body || "",
        };

        setForms({ mission, vision });
        setOriginal({ mission, vision });
        setState({ loading: false, error: null });
      })
      .catch((e) => {
        if (cancelled) return;
        setState({ loading: false, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setForms(original);
  }, [location.pathname, original]);

  const updateField = (section, key, value) => {
    setForms((f) => ({
      ...f,
      [section]: { ...f[section], [key]: value },
    }));
  };

  const isDirty = (section) =>
    JSON.stringify(forms[section]) !== JSON.stringify(original[section]);

  const save = async (section) => {
    if (!forms[section].title.trim()) {
      showToast("Title is required", "danger");
      return;
    }
    if (!forms[section].body.trim()) {
      showToast("Body content is required", "danger");
      return;
    }

    setSaving((s) => ({ ...s, [section]: true }));
    try {
      await api.put(`/admin/page-content/about/${section}`, {
        content: forms[section],
      });
      showToast(
        `${section.charAt(0).toUpperCase() + section.slice(1)} saved successfully`
      );
      setOriginal((o) => ({ ...o, [section]: { ...forms[section] } }));
    } catch (e) {
      showToast(
        e.response?.data?.message || e.message || "Failed to save",
        "danger"
      );
    } finally {
      setSaving((s) => ({ ...s, [section]: false }));
    }
  };

  const discard = (section) => {
    setForms((f) => ({ ...f, [section]: { ...original[section] } }));
  };

  if (state.loading) return <Loader label="Loading..." />;

  const cards = [
    {
      key: "mission",
      label: "Mission",
      icon: "bi-bullseye",
      color: "#2563EB",
      gradient: "linear-gradient(135deg, #2563EB, #3B82F6)",
      desc: "Define your company's purpose and what drives you every day.",
    },
    {
      key: "vision",
      label: "Vision",
      icon: "bi-eye-fill",
      color: "#7C3AED",
      gradient: "linear-gradient(135deg, #7C3AED, #8B5CF6)",
      desc: "Describe the future you want to create with your business.",
    },
  ];

  return (
    <div className="admin-mv-root">
      <style>{`
        .admin-main,
        .admin-content,
        main {
          padding-top: 1rem !important;
        }
        .mv-admin-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 1.65rem;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }
        @media (max-width: 576px) {
          .admin-main,
          .admin-content,
          main {
            padding-top: 0.65rem !important;
          }
          .mv-header-title {
            font-size: 1.3rem !important;
          }
          .mv-header-icon {
            width: 40px !important;
            height: 40px !important;
            border-radius: 12px !important;
            font-size: 1.05rem !important;
          }
          .mv-admin-card {
            padding: 1.2rem;
            border-radius: 16px;
          }
        }
      `}</style>

      {toast && (
        <div
          className={"alert alert-" + toast.type + " position-fixed"}
          style={{ top: 80, right: 20, zIndex: 2100, minWidth: 260 }}
        >
          <i
            className={`bi ${
              toast.type === "success"
                ? "bi-check-circle-fill"
                : "bi-exclamation-triangle-fill"
            } me-2`}
          />
          {toast.msg}
        </div>
      )}

      {/* ═══ COMPACT HEADER ═══ */}
      <div className="mb-3">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: ".75rem",
          }}
        >
          <div
            className="mv-header-icon"
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              background:
                "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.15rem",
              boxShadow: "0 8px 20px rgba(37,99,235,.28)",
              flexShrink: 0,
            }}
          >
            <i className="bi bi-compass" />
          </div>
          <div>
            <h2
              className="mv-header-title"
              style={{
                fontSize: "1.55rem",
                fontWeight: 900,
                letterSpacing: "-0.025em",
                margin: 0,
                color: "var(--text)",
              }}
            >
              Mission &amp; Vision
            </h2>
            <p
              className="d-none d-sm-block"
              style={{
                color: "var(--muted)",
                fontSize: ".85rem",
                margin: 0,
              }}
            >
              Define your company's purpose and future direction
            </p>
          </div>
        </div>
      </div>

      <ErrorAlert message={state.error} />

      {/* ═══ TWO EQUAL-HEIGHT COLUMN LAYOUT ═══ */}
      <div className="row g-3 g-lg-4 align-items-stretch">
        {cards.map((card) => {
          const dirty = isDirty(card.key);
          const savingNow = saving[card.key];

          return (
            <div className="col-lg-6 d-flex" key={card.key}>
              <div className="mv-admin-card">
                {/* Decorative glow */}
                <div
                  style={{
                    position: "absolute",
                    top: "-60px",
                    right: "-60px",
                    width: 180,
                    height: 180,
                    background: `radial-gradient(circle, ${card.color}20, transparent 70%)`,
                    borderRadius: "50%",
                    pointerEvents: "none",
                  }}
                  aria-hidden="true"
                />

                <div style={{ position: "relative", zIndex: 1 }}>
                  {/* Card header */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: ".8rem",
                      marginBottom: "1.25rem",
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: card.gradient,
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.1rem",
                        boxShadow: `0 8px 18px ${card.color}35`,
                        flexShrink: 0,
                      }}
                    >
                      <i className={`bi ${card.icon}`} />
                    </div>
                    <div>
                      <h3
                        style={{
                          fontSize: "1.05rem",
                          fontWeight: 800,
                          color: "var(--text)",
                          letterSpacing: "-0.015em",
                          margin: 0,
                        }}
                      >
                        {card.label}
                      </h3>
                      <p
                        style={{
                          fontSize: ".76rem",
                          color: "var(--muted)",
                          margin: 0,
                          marginTop: 2,
                          lineHeight: 1.4,
                        }}
                      >
                        {card.desc}
                      </p>
                    </div>
                  </div>

                  {/* Title */}
                  <div style={{ marginBottom: "1.1rem" }}>
                    <label
                      style={{
                        fontSize: ".78rem",
                        fontWeight: 700,
                        color: "var(--text)",
                        marginBottom: ".4rem",
                        display: "block",
                      }}
                    >
                      Title <span style={{ color: "#DC2626" }}>*</span>
                    </label>
                    <input
                      className="form-control"
                      style={{
                        padding: ".68rem .95rem",
                        borderRadius: 12,
                        border: "1.5px solid var(--border)",
                        background: "var(--bg-alt)",
                        fontSize: ".88rem",
                        fontWeight: 600,
                        transition: "border-color .2s ease, box-shadow .2s ease",
                      }}
                      value={forms[card.key].title}
                      onChange={(e) =>
                        updateField(card.key, "title", e.target.value)
                      }
                      placeholder={`Our ${card.label}`}
                      onFocus={(e) => {
                        e.target.style.borderColor = card.color;
                        e.target.style.boxShadow = `0 0 0 4px ${card.color}18`;
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "var(--border)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  {/* Body */}
                  <div style={{ marginBottom: "1.25rem" }}>
                    <label
                      style={{
                        fontSize: ".78rem",
                        fontWeight: 700,
                        color: "var(--text)",
                        marginBottom: ".4rem",
                        display: "block",
                      }}
                    >
                      Description <span style={{ color: "#DC2626" }}>*</span>
                    </label>
                    <textarea
                      rows={5}
                      className="form-control"
                      style={{
                        padding: ".7rem .95rem",
                        borderRadius: 12,
                        border: "1.5px solid var(--border)",
                        background: "var(--bg-alt)",
                        fontSize: ".88rem",
                        resize: "vertical",
                        lineHeight: 1.6,
                        transition: "border-color .2s ease, box-shadow .2s ease",
                      }}
                      value={forms[card.key].body}
                      onChange={(e) =>
                        updateField(card.key, "body", e.target.value)
                      }
                      placeholder={`Write your ${card.label.toLowerCase()} statement here...`}
                      onFocus={(e) => {
                        e.target.style.borderColor = card.color;
                        e.target.style.boxShadow = `0 0 0 4px ${card.color}18`;
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "var(--border)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                    <div
                      style={{
                        fontSize: ".72rem",
                        color: "var(--muted)",
                        marginTop: ".35rem",
                        textAlign: "right",
                      }}
                    >
                      {forms[card.key].body.length} characters
                    </div>
                  </div>
                </div>

                {/* Single-line Action row */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: ".65rem",
                    paddingTop: ".9rem",
                    borderTop: "1px solid var(--border)",
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  <div
                    style={{
                      fontSize: ".76rem",
                      color: dirty ? "#D97706" : "#059669",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: ".35rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {dirty ? (
                      <>
                        <i
                          className="bi bi-circle-fill"
                          style={{ fontSize: 6 }}
                        />
                        Unsaved changes
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle-fill" />
                        Saved
                      </>
                    )}
                  </div>

                  <div className="d-flex align-items-center gap-2 flex-nowrap">
                    {dirty && (
                      <button
                        className="btn btn-dark-ghost btn-sm"
                        style={{ whiteSpace: "nowrap" }}
                        onClick={() => discard(card.key)}
                      >
                        Discard
                      </button>
                    )}
                    <button
                      className="btn btn-lime btn-sm"
                      onClick={() => save(card.key)}
                      disabled={savingNow || !dirty}
                      style={{
                        background: dirty ? card.gradient : undefined,
                        opacity: !dirty ? 0.55 : 1,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {savingNow ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-1" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-lg me-1" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ═══ INFO BOX ═══ */}
      <div
        className="mt-3 mt-md-4"
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: ".75rem",
          padding: "1rem 1.2rem",
          background: "var(--bg-alt)",
          border: "1px solid var(--border)",
          borderRadius: 14,
        }}
      >
        <i
          className="bi bi-info-circle-fill"
          style={{ color: "var(--accent)", fontSize: "1.1rem", marginTop: 2 }}
        />
        <div style={{ fontSize: ".83rem", color: "var(--muted)", lineHeight: 1.55 }}>
          <strong style={{ color: "var(--text)" }}>Mission and Vision</strong>{" "}
          are displayed on the <strong>About section</strong> of the home page.
          Changes save immediately and appear on the public site within seconds.
        </div>
      </div>
    </div>
  );
}