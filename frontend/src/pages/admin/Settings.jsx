import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../../api/client.js";
import Loader from "../../components/Loader.jsx";
import ErrorAlert from "../../components/ErrorAlert.jsx";

const EMPTY = {
  company_name: "",
  logo_path: "",
  email: "",
  phone: "",
  address: "",
  facebook_url: "",
  twitter_url: "",
  linkedin_url: "",
  instagram_url: "",
  github_url: "",
};

export default function AdminSettings() {
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [state, setState] = useState({
    loading: true,
    error: null,
  });
  const [form, setForm] = useState(EMPTY);
  const [original, setOriginal] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setState({ loading: true, error: null });
    try {
      const r = await api.get("/admin/settings");
      const d = r.data.data || {};
      const clean = { ...EMPTY };
      Object.keys(EMPTY).forEach((k) => {
        clean[k] = d[k] || "";
      });
      setForm(clean);
      setOriginal(clean);
      setState({ loading: false, error: null });
    } catch (e) {
      setState({ loading: false, error: e.message });
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setForm(original);
  }, [location.pathname, original]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post("/admin/media/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const path = r.data.data?.path || r.data.path || "";
      if (path) {
        update("logo_path", path);
        showToast("Logo uploaded! Click Save Changes to apply.");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message, "danger");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const isDirty = JSON.stringify(form) !== JSON.stringify(original);

  const save = async () => {
    if (!form.company_name.trim()) {
      showToast("Company name is required", "danger");
      return;
    }
    setSaving(true);
    try {
      await api.put("/admin/settings", form);
      showToast("Settings saved");
      setOriginal(form);
    } catch (e) {
      showToast(e.response?.data?.message || e.message, "danger");
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setForm(original);
  };

  if (state.loading) return <Loader />;

  const logoSrc = form.logo_path
    ? `${api.defaults.baseURL}/public/media/${form.logo_path.replace(/^media\//, "")}`
    : null;

  return (
    <div>
      {toast && (
        <div
          className={"alert alert-" + toast.type + " position-fixed"}
          style={{ top: 80, right: 20, zIndex: 2100, minWidth: 240 }}
        >
          {toast.msg}
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="mb-1">Settings</h2>
          <p style={{ color: "var(--muted)" }} className="mb-0 small">
            Company information used across the website
          </p>
        </div>
        <div className="d-flex gap-2">
          {isDirty && (
            <button className="btn btn-dark-ghost" onClick={discard}>
              Discard
            </button>
          )}
          <button
            className="btn btn-lime"
            onClick={save}
            disabled={saving || !isDirty}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <ErrorAlert message={state.error} />

      <div className="row g-4">
        {/* Left column — Company Basics */}
        <div className="col-lg-8">
          <div className="card-clean p-4 mb-4">
            <h5 className="mb-3">Company Information</h5>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold">
                  Company Name *
                </label>
                <input
                  className="form-control"
                  value={form.company_name}
                  onChange={(e) => update("company_name", e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="hello@example.com"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <input
                  className="form-control"
                  placeholder="+91 00000 00000"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold">Address</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Street, City, State, Country"
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="card-clean p-4">
            <h5 className="mb-3">Social Links</h5>
            <div className="row g-3">
              {[
                {
                  key: "linkedin_url",
                  label: "LinkedIn",
                  icon: "bi-linkedin",
                  placeholder: "https://linkedin.com/company/...",
                },
                {
                  key: "twitter_url",
                  label: "Twitter / X",
                  icon: "bi-twitter-x",
                  placeholder: "https://twitter.com/...",
                },
                {
                  key: "facebook_url",
                  label: "Facebook",
                  icon: "bi-facebook",
                  placeholder: "https://facebook.com/...",
                },
                {
                  key: "instagram_url",
                  label: "Instagram",
                  icon: "bi-instagram",
                  placeholder: "https://instagram.com/...",
                },
                {
                  key: "github_url",
                  label: "GitHub",
                  icon: "bi-github",
                  placeholder: "https://github.com/...",
                },
              ].map((s) => (
                <div className="col-md-6" key={s.key}>
                  <label className="form-label small fw-semibold">
                    <i className={`bi ${s.icon} me-1`} />
                    {s.label}
                  </label>
                  <input
                    className="form-control"
                    placeholder={s.placeholder}
                    value={form[s.key]}
                    onChange={(e) => update(s.key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column — Clean Company Logo Uploader (No Path Text) */}
        <div className="col-lg-4">
          <div className="card-clean p-3 p-md-4">
            <h5 className="mb-3">Company Logo</h5>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="d-none"
              onChange={handleLogoUpload}
            />

            <div
              style={{
                background: "var(--bg-alt)",
                border: "1.5px dashed var(--border)",
                borderRadius: 16,
                padding: "1.75rem 1.25rem",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "1.25rem",
                width: "100%",
              }}
            >
              {/* Logo Box */}
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 16,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.75rem",
                  boxShadow: "0 4px 14px rgba(15,23,42,.04)",
                }}
              >
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={form.company_name || "Company Logo"}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "contain",
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <i
                    className="bi bi-image"
                    style={{ fontSize: "2rem", color: "var(--muted)" }}
                  />
                )}
              </div>

              {/* Action Buttons (Side-by-side clean pills) */}
              <div className="d-flex align-items-center justify-content-center flex-wrap gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: 999,
                    padding: "0.5rem 1.15rem",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    whiteSpace: "nowrap",
                    boxShadow: "0 6px 16px rgba(37,99,235,.25)",
                  }}
                >
                  <i className="bi bi-arrow-repeat" />
                  {uploading
                    ? "Uploading..."
                    : form.logo_path
                    ? "Change"
                    : "Upload Logo"}
                </button>

                {form.logo_path && (
                  <button
                    type="button"
                    onClick={() => update("logo_path", "")}
                    style={{
                      background: "var(--surface)",
                      color: "var(--text)",
                      border: "1px solid var(--border)",
                      borderRadius: 999,
                      padding: "0.5rem 1.1rem",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <i className="bi bi-x-lg" style={{ fontSize: "0.75rem" }} />
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div
              className="small mt-3"
              style={{
                color: "var(--muted)",
                fontSize: ".75rem",
                textAlign: "center",
              }}
            >
              <i className="bi bi-info-circle me-1" />
              SVG or PNG, 200×50px (Transparent)
            </div>
          </div>

          {/* Preview Card */}
          <div className="card-clean p-3 p-md-4 mt-4">
            <h4 className="mb-3">Preview</h4>
            <div
              style={{
                background: "var(--bg-alt)",
                borderRadius: 12,
                padding: "2rem 1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 100,
                width: "100%",
                overflow: "hidden",
              }}
            >
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt="Logo preview"
                  style={{ maxWidth: "100%", maxHeight: 60, objectFit: "contain" }}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              ) : (
                <div
                  style={{
                    background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                    color: "#FFFFFF",
                    padding: "8px 16px",
                    borderRadius: 8,
                    fontWeight: 800,
                    fontSize: ".9rem",
                    textAlign: "center",
                    wordBreak: "break-word",
                  }}
                >
                  {form.company_name || "YOUR COMPANY"}
                </div>
              )}
            </div>
            <div
              className="small mt-3 text-center fw-semibold"
              style={{ color: "var(--text)" }}
            >
              {form.company_name || "Company Name"}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div
        className="d-flex justify-content-end mt-4"
        style={{ position: "sticky", bottom: 20 }}
      >
        {isDirty && (
          <div
            className="card-clean d-flex align-items-center gap-3 p-3"
            style={{ boxShadow: "0 10px 40px rgba(0,0,0,.15)" }}
          >
            <span
              className="small"
              style={{ color: "#D97706", whiteSpace: "nowrap" }}
            >
              <i className="bi bi-circle-fill me-1" style={{ fontSize: 6 }} />
              Unsaved changes
            </span>
            <button className="btn btn-dark-ghost btn-sm" onClick={discard}>
              Discard
            </button>
            <button
              className="btn btn-lime btn-sm"
              onClick={save}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}