import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api/client.js";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [settings, setSettings] = useState({});
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/public/settings`)
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.data || {});
        setLogoError(false);
      })
      .catch(() => {});
  }, []);

  const logoUrl =
    settings.logo_path && !logoError
      ? `${API_BASE}/public/media/${settings.logo_path.replace(/^media\//, "")}`
      : null;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.email.trim() || !form.password) {
      setError("Email and password required");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/admin/login", {
        email: form.email.trim(),
        password: form.password,
      });
      const csrf = res.data?.data?.csrf_token;
      if (csrf) sessionStorage.setItem("csrf_token", csrf);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-shell">
      <style>{`
        .admin-login-shell {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at 15% 20%, #1E3A8A 0%, #0F172A 55%, #020617 100%);
          padding: 1.25rem;
          position: relative;
          overflow: hidden;
        }
        .admin-login-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 36px 36px;
          pointer-events: none;
        }
        .admin-login-card {
          width: 100%;
          max-width: 430px;
          position: relative;
          z-index: 2;
          background: #FFFFFF;
          border-radius: 24px;
          padding: 2.25rem 2rem 1.85rem;
          box-shadow: 0 28px 70px rgba(2, 6, 23, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.08);
          overflow: hidden;
        }
        .admin-login-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #2563EB, #3B82F6, #06B6D4);
        }
        .login-logo-box {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.55rem 1.1rem;
          border-radius: 14px;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
          margin-bottom: 1rem;
        }
        .login-input-wrap {
          display: flex;
          align-items: center;
          border: 1.5px solid #E2E8F0;
          border-radius: 12px;
          background: #F8FAFC;
          transition: border-color .2s ease, box-shadow .2s ease, background .2s ease;
          overflow: hidden;
        }
        .login-input-wrap:focus-within {
          border-color: #2563EB;
          background: #FFFFFF;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        }
        .login-input-wrap input {
          border: none !important;
          background: transparent !important;
          box-shadow: none !important;
          padding: 0.72rem 0.75rem;
          font-size: 0.92rem;
          color: #0F172A !important;
          width: 100%;
          outline: none;
        }
        .login-input-icon {
          padding-left: 0.9rem;
          color: #64748B;
          font-size: 1rem;
          display: inline-flex;
          align-items: center;
        }
        .login-eye-btn {
          border: none;
          background: transparent;
          padding: 0 0.9rem;
          color: #64748B;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          transition: color .15s ease;
        }
        .login-eye-btn:hover {
          color: #2563EB;
        }
        .login-submit-btn {
          width: 100%;
          padding: 0.78rem 1.25rem;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
          color: #FFFFFF;
          font-weight: 700;
          font-size: 0.94rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          box-shadow: 0 10px 24px rgba(37, 99, 235, 0.35);
          cursor: pointer;
          transition: transform .18s ease, box-shadow .18s ease, opacity .18s ease;
        }
        .login-submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 14px 30px rgba(37, 99, 235, 0.45);
        }
        .login-submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        @media (max-width: 480px) {
          .admin-login-card {
            padding: 1.75rem 1.35rem 1.5rem;
            border-radius: 20px;
          }
        }
      `}</style>

      {/* Grid & Ambient Glow */}
      <div className="admin-login-grid" />
      <div
        style={{
          position: "absolute",
          width: 460,
          height: 460,
          top: -180,
          left: -140,
          background: "radial-gradient(circle, rgba(59,130,246,.28), transparent 70%)",
          filter: "blur(55px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 380,
          height: 380,
          bottom: -140,
          right: -100,
          background: "radial-gradient(circle, rgba(14,165,233,.22), transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />

      <div className="admin-login-card">
        {/* Uploaded Company Logo & Title */}
        <div className="text-center mb-4">
          {logoUrl ? (
            <div className="login-logo-box">
              <img
                src={logoUrl}
                alt={settings.company_name || "Company Logo"}
                style={{
                  height: 38,
                  maxWidth: 165,
                  objectFit: "contain",
                  display: "block",
                }}
                onError={() => setLogoError(true)}
              />
            </div>
          ) : (
            <div className="d-inline-flex align-items-center gap-2 mb-3">
              <span
                style={{
                  background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                  color: "#FFFFFF",
                  padding: "6px 13px",
                  borderRadius: 10,
                  fontWeight: 800,
                  fontSize: ".85rem",
                  letterSpacing: ".04em",
                }}
              >
                {(settings.company_name || "ADMIN").slice(0, 6).toUpperCase()}
              </span>
            </div>
          )}

          {settings.company_name && (
            <div
              style={{
                fontSize: ".75rem",
                fontWeight: 700,
                letterSpacing: ".08em",
                textTransform: "uppercase",
                color: "#2563EB",
                marginBottom: ".25rem",
              }}
            >
              {settings.company_name}
            </div>
          )}

          <h3
            className="mb-1"
            style={{
              fontWeight: 900,
              color: "#0F172A",
              fontSize: "1.5rem",
              letterSpacing: "-0.02em",
            }}
          >
            Admin Portal
          </h3>
          <p style={{ color: "#64748B", fontSize: ".86rem", margin: 0 }}>
            Sign in with your administrator credentials
          </p>
        </div>

        {error && (
          <div
            className="d-flex align-items-center gap-2 mb-3"
            role="alert"
            style={{
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              color: "#B91C1C",
              padding: ".65rem .85rem",
              borderRadius: 12,
              fontSize: ".84rem",
              fontWeight: 600,
            }}
          >
            <i className="bi bi-exclamation-circle-fill flex-shrink-0" />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div className="mb-3">
            <label
              className="form-label small fw-bold"
              style={{ color: "#1E293B" }}
            >
              Email Address
            </label>
            <div className="login-input-wrap">
              <span className="login-input-icon">
                <i className="bi bi-envelope" />
              </span>
              <input
                type="email"
                placeholder="admin@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="username"
                autoFocus
              />
            </div>
          </div>

          <div className="mb-4">
            <label
              className="form-label small fw-bold"
              style={{ color: "#1E293B" }}
            >
              Password
            </label>
            <div className="login-input-wrap">
              <span className="login-input-icon">
                <i className="bi bi-lock" />
              </span>
              <input
                type={showPwd ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login-eye-btn"
                onClick={() => setShowPwd((v) => !v)}
                tabIndex={-1}
                aria-label={showPwd ? "Hide password" : "Show password"}
              >
                <i className={`bi ${showPwd ? "bi-eye-slash" : "bi-eye"}`} />
              </button>
            </div>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" />
                Signing in...
              </>
            ) : (
              <>
                Sign In to Dashboard <i className="bi bi-arrow-right" />
              </>
            )}
          </button>
        </form>

        <div
          className="text-center mt-4 pt-3"
          style={{ borderTop: "1px solid #F1F5F9" }}
        >
          <Link
            to="/"
            style={{
              color: "#64748B",
              textDecoration: "none",
              fontSize: ".82rem",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: ".35rem",
            }}
          >
            <i className="bi bi-arrow-left" /> Back to public website
          </Link>
        </div>
      </div>
    </div>
  );
}