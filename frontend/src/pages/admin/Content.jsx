import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../../api/client.js";
import Loader from "../../components/Loader.jsx";
import ErrorAlert from "../../components/ErrorAlert.jsx";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";

const getPreviewUrl = (imgPath) => {
  if (!imgPath) return null;
  if (imgPath.startsWith("http") || imgPath.startsWith("data:")) return imgPath;
  return `${API_BASE}/public/media/${imgPath.replace(/^media\//, "")}`;
};

// Compress image in browser so backend 413 payload limit never triggers
const compressImageFile = (file, maxWidth = 1200, quality = 0.82) =>
  new Promise((resolve) => {
    if (!file || !file.type.startsWith("image/")) {
      resolve(file);
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const cleanName = file.name.replace(/\.[^.]+$/, ".jpg");
            resolve(new File([blob], cleanName, { type: "image/jpeg" }));
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = ev.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });

// ─── Section schemas ──────────────────────────────
const SCHEMAS = {
  home: {
    label: "Home Page",
    icon: "bi-house",
    sections: {
      hero: {
        label: "Hero Section",
        fields: [
          { key: "headline", label: "Headline", type: "text" },
          { key: "subheadline", label: "Subheadline", type: "textarea" },
          { key: "cta_primary_text", label: "Primary Button Text", type: "text" },
          { key: "cta_primary_link", label: "Primary Button Link", type: "text" },
          { key: "cta_secondary_text", label: "Secondary Button Text", type: "text" },
          { key: "cta_secondary_link", label: "Secondary Button Link", type: "text" },
        ],
      },
      intro: {
        label: "About Intro",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "body", label: "Description", type: "textarea" },
        ],
      },
      cta: {
        label: "Bottom CTA",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "subtitle", label: "Subtitle", type: "text" },
          { key: "button_text", label: "Button Text", type: "text" },
          { key: "button_link", label: "Button Link", type: "text" },
          { key: "image_path", label: "Banner Image", type: "image" },
        ],
      },
    },
  },
  about: {
    label: "About Page",
    icon: "bi-info-circle",
    sections: {
      story: {
        label: "Company Story",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "body", label: "Story Text", type: "textarea" },
        ],
      },
      mission: {
        label: "Mission",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "body", label: "Mission Statement", type: "textarea" },
        ],
      },
      vision: {
        label: "Vision",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "body", label: "Vision Statement", type: "textarea" },
        ],
      },
    },
  },
  footer: {
    label: "Footer",
    icon: "bi-layout-text-window-reverse",
    sections: {
      about: {
        label: "Footer About Text",
        fields: [{ key: "text", label: "About Text", type: "textarea" }],
      },
    },
  },
};

export default function AdminContent() {
  const location = useLocation();

  const [state, setState] = useState({
    loading: true,
    error: null,
    data: {},
  });
  const [active, setActive] = useState({ page: "home", section: "hero" });
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const r = await api.get("/admin/page-content");
      setState({ loading: false, error: null, data: r.data.data || {} });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const secData =
      state.data?.[active.page]?.[active.section]?.content || {};
    setForm({ ...secData });
    setDirty(false);
  }, [active, state.data]);

  useEffect(() => {
    setActive({ page: "home", section: "hero" });
  }, [location.pathname]);

  const currentPageObj = SCHEMAS[active.page];
  const schema = currentPageObj?.sections?.[active.section];

  const updateField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  };

  const handleImageUpload = async (key, file) => {
    if (!file) return;
    setUploadingField(key);
    try {
      const processedFile = await compressImageFile(file);
      const fd = new FormData();
      fd.append("file", processedFile);
      fd.append("image", processedFile);

      const res = await api.post("/admin/media/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedPath =
        res.data?.data?.path ||
        res.data?.data?.image_path ||
        res.data?.path ||
        res.data?.image_path ||
        "";

      if (uploadedPath) {
        updateField(key, uploadedPath);
        showToast("Image uploaded — click Save Changes to publish");
      } else {
        showToast("Upload succeeded but path was empty", "danger");
      }
    } catch (e) {
      const status = e.response?.status;
      if (status === 413) {
        showToast("Image still too large for server limit (413)", "danger");
      } else {
        showToast(e.response?.data?.message || e.message || "Upload failed", "danger");
      }
    } finally {
      setUploadingField(null);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put(
        `/admin/page-content/${active.page}/${active.section}`,
        { content: form }
      );
      showToast("Content saved");
      setDirty(false);
      await load();
    } catch (e) {
      showToast(e.response?.data?.message || e.message, "danger");
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    const secData =
      state.data?.[active.page]?.[active.section]?.content || {};
    setForm({ ...secData });
    setDirty(false);
  };

  if (state.loading) return <Loader />;

  return (
    <div className="admin-content-root">
      <style>{`
        .admin-main,
        .admin-content,
        main {
          padding-top: 1rem !important;
        }
        .content-pill-scroll {
          display: flex;
          gap: 0.45rem;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .content-pill-scroll::-webkit-scrollbar {
          display: none;
        }
        @media (max-width: 576px) {
          .admin-main,
          .admin-content,
          main {
            padding-top: 0.65rem !important;
          }
          .content-header-title {
            font-size: 1.3rem !important;
          }
          .content-top-btn {
            padding: 0.4rem 0.85rem !important;
            font-size: 0.78rem !important;
          }
        }
      `}</style>

      {toast && (
        <div
          className={"alert alert-" + toast.type + " position-fixed"}
          style={{ top: 80, right: 20, zIndex: 2100, minWidth: 240 }}
        >
          {toast.msg}
        </div>
      )}

      {/* ═══ COMPACT SINGLE-ROW HEADER ═══ */}
      <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2
            className="mb-0 content-header-title"
            style={{ fontWeight: 900, letterSpacing: "-0.02em", fontSize: "1.55rem" }}
          >
            Website Content
          </h2>
          <p style={{ color: "var(--muted)" }} className="mb-0 small d-none d-sm-block">
            Edit text content and CTAs shown on the public website
          </p>
        </div>
        <div className="d-flex gap-2 flex-shrink-0">
          {dirty && (
            <button
              className="btn btn-dark-ghost content-top-btn"
              onClick={discard}
              style={{ whiteSpace: "nowrap" }}
            >
              Discard
            </button>
          )}
          <button
            className="btn btn-lime content-top-btn"
            onClick={save}
            disabled={saving || !dirty}
            style={{ whiteSpace: "nowrap" }}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <ErrorAlert message={state.error} />

      {/* ═══ MOBILE COMPACT PAGE & SECTION SWITCHER ═══ */}
      <div className="d-lg-none card-clean p-2 mb-3" style={{ borderRadius: 14 }}>
        <div className="content-pill-scroll pb-2 mb-2" style={{ borderBottom: "1px solid var(--border)" }}>
          {Object.entries(SCHEMAS).map(([pageKey, page]) => {
            const isPageActive = active.page === pageKey;
            return (
              <button
                key={pageKey}
                type="button"
                onClick={() => {
                  const firstSec = Object.keys(page.sections)[0];
                  setActive({ page: pageKey, section: firstSec });
                }}
                style={{
                  border: "none",
                  borderRadius: 10,
                  padding: ".42rem .8rem",
                  fontSize: ".78rem",
                  fontWeight: isPageActive ? 700 : 600,
                  background: isPageActive ? "#2563EB" : "var(--bg-alt)",
                  color: isPageActive ? "#FFFFFF" : "var(--text)",
                  whiteSpace: "nowrap",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: ".35rem",
                  flexShrink: 0,
                }}
              >
                <i className={`bi ${page.icon}`} />
                {page.label}
              </button>
            );
          })}
        </div>

        <div className="content-pill-scroll">
          {Object.entries(currentPageObj?.sections || {}).map(([secKey, sec]) => {
            const isSecActive = active.section === secKey;
            return (
              <button
                key={secKey}
                type="button"
                onClick={() => setActive({ page: active.page, section: secKey })}
                style={{
                  border: isSecActive ? "1px solid rgba(37,99,235,.35)" : "1px solid var(--border)",
                  borderRadius: 999,
                  padding: ".32rem .75rem",
                  fontSize: ".75rem",
                  fontWeight: isSecActive ? 700 : 500,
                  background: isSecActive ? "var(--accent-soft)" : "var(--surface)",
                  color: isSecActive ? "var(--accent-h)" : "var(--muted)",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="row g-3 g-lg-4 align-items-start">
        {/* ═══ DESKTOP SIDEBAR — Page + Section picker ═══ */}
        <div className="col-lg-4 d-none d-lg-block">
          <div className="card-clean p-3" style={{ borderRadius: 18 }}>
            {Object.entries(SCHEMAS).map(([pageKey, page], idx, arr) => (
              <div
                key={pageKey}
                className={idx < arr.length - 1 ? "mb-3 pb-2" : ""}
                style={
                  idx < arr.length - 1
                    ? { borderBottom: "1px solid var(--border)" }
                    : undefined
                }
              >
                <div
                  className="d-flex align-items-center gap-2 fw-bold mb-2 px-2 text-uppercase"
                  style={{
                    color: "var(--muted)",
                    letterSpacing: ".08em",
                    fontSize: ".7rem",
                  }}
                >
                  <i className={`bi ${page.icon}`} />
                  {page.label}
                </div>
                <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                  {Object.entries(page.sections).map(([secKey, sec]) => {
                    const isActive =
                      active.page === pageKey && active.section === secKey;
                    return (
                      <li key={secKey}>
                        <button
                          type="button"
                          className="btn w-100 text-start d-flex align-items-center justify-content-between"
                          style={{
                            background: isActive
                              ? "var(--accent-soft)"
                              : "transparent",
                            color: isActive
                              ? "var(--accent-h)"
                              : "var(--text)",
                            fontWeight: isActive ? 700 : 500,
                            padding: ".55rem .8rem",
                            borderRadius: 10,
                            fontSize: ".86rem",
                            border: 0,
                          }}
                          onClick={() =>
                            setActive({ page: pageKey, section: secKey })
                          }
                        >
                          <span>{sec.label}</span>
                          {isActive && (
                            <i
                              className="bi bi-chevron-right"
                              style={{ fontSize: ".75rem" }}
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ═══ EDITOR PANEL ═══ */}
        <div className="col-12 col-lg-8">
          <div className="card-clean p-3 p-md-4" style={{ borderRadius: 18 }}>
            <div
              className="d-flex align-items-center justify-content-between flex-wrap gap-2 pb-3 mb-3"
              style={{ borderBottom: "1px solid var(--border)" }}
            >
              <div>
                <h5 className="mb-0" style={{ fontWeight: 800, fontSize: "1.08rem" }}>
                  {schema?.label || "Section"}
                </h5>
                <span style={{ color: "var(--muted)", fontSize: ".75rem" }}>
                  Editing {currentPageObj?.label}
                </span>
              </div>
              <span
                style={{
                  fontSize: ".72rem",
                  fontWeight: 700,
                  padding: ".25rem .65rem",
                  borderRadius: 999,
                  background: "var(--bg-alt)",
                  color: "var(--muted)",
                  border: "1px solid var(--border)",
                }}
              >
                {active.page} / {active.section}
              </span>
            </div>

            <div className="row g-3">
              {schema?.fields.map((f) => {
                const previewSrc =
                  f.type === "image" ? getPreviewUrl(form[f.key]) : null;
                return (
                  <div className="col-12" key={f.key}>
                    <label className="form-label small fw-semibold">
                      {f.label}
                    </label>
                    {f.type === "textarea" ? (
                      <textarea
                        className="form-control"
                        rows={4}
                        value={form[f.key] || ""}
                        onChange={(e) => updateField(f.key, e.target.value)}
                      />
                    ) : f.type === "image" ? (
                      <div
                        className="p-3"
                        style={{
                          background: "var(--bg-alt)",
                          border: "1px dashed var(--border)",
                          borderRadius: 14,
                        }}
                      >
                        <div className="d-flex align-items-center gap-3 flex-wrap">
                          {previewSrc && (
                            <img
                              src={previewSrc}
                              alt="Banner preview"
                              style={{
                                width: 96,
                                height: 64,
                                objectFit: "cover",
                                borderRadius: 10,
                                border: "1px solid var(--border)",
                                background: "var(--surface)",
                              }}
                            />
                          )}
                          <div className="flex-grow-1" style={{ minWidth: 200 }}>
                            <input
                              type="file"
                              accept="image/*"
                              className="form-control form-control-sm mb-2"
                              disabled={uploadingField === f.key}
                              onChange={(e) =>
                                handleImageUpload(f.key, e.target.files?.[0])
                              }
                            />
                            <div className="d-flex align-items-center gap-2">
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="media/banner.jpg or https://..."
                                value={form[f.key] || ""}
                                onChange={(e) =>
                                  updateField(f.key, e.target.value)
                                }
                              />
                              {form[f.key] && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => updateField(f.key, "")}
                                  title="Remove image"
                                >
                                  <i className="bi bi-trash" />
                                </button>
                              )}
                            </div>
                            {uploadingField === f.key && (
                              <div className="small mt-1" style={{ color: "#2563EB" }}>
                                Compressing &amp; uploading image...
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <input
                        className="form-control"
                        value={form[f.key] || ""}
                        onChange={(e) => updateField(f.key, e.target.value)}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div
              className="mt-4 pt-3 d-flex align-items-center justify-content-between gap-2"
              style={{ borderTop: "1px solid var(--border)" }}
            >
              <div className="small" style={{ color: "var(--muted)" }}>
                {dirty ? (
                  <span style={{ color: "#D97706", fontWeight: 600 }}>
                    <i className="bi bi-circle-fill me-1" style={{ fontSize: 6 }} />
                    Unsaved changes
                  </span>
                ) : (
                  <span>
                    <i className="bi bi-check-circle-fill text-success me-1" />
                    All changes saved
                  </span>
                )}
              </div>
              <button
                className="btn btn-lime"
                onClick={save}
                disabled={saving || !dirty}
                style={{ whiteSpace: "nowrap" }}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}