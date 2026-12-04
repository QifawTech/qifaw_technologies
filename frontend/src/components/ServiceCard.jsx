import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// Icon mapping
const getIcon = (service) => {
  const s = (service.slug || service.name || "").toLowerCase();
  if (s.includes("web") || s.includes("development")) return "bi-code-slash";
  if (s.includes("cloud")) return "bi-cloud-arrow-up";
  if (s.includes("mobile")) return "bi-phone";
  if (s.includes("ui") || s.includes("ux") || s.includes("design")) return "bi-palette";
  if (s.includes("data") || s.includes("ai")) return "bi-graph-up-arrow";
  if (s.includes("devops") || s.includes("automation")) return "bi-gear-wide-connected";
  return "bi-grid-1x2";
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  return `${API_BASE}/public/media/${imagePath.replace(/^media\//, "")}`;
};

export default function ServiceCard({ service, index = 0 }) {
  const icon = getIcon(service);
  const number = String(index + 1).padStart(2, "0");
  const imageUrl = getImageUrl(service.image_path);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  const showImage = Boolean(imageUrl && !imgError);

  return (
    <Link
      to={service.cta_link || "/contact"}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        overflow: "hidden",
        textDecoration: "none",
        color: "inherit",
        transition:
          "transform .25s ease, box-shadow .25s ease, border-color .2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.borderColor = "rgba(37,99,235,.4)";
        e.currentTarget.style.boxShadow = "0 14px 28px rgba(37,99,235,.12)";

        const imgEl = e.currentTarget.querySelector(".svc-img");
        if (imgEl) imgEl.style.transform = "scale(1.05)";

        const iconEl = e.currentTarget.querySelector(".svc-icon-fallback");
        if (iconEl) {
          iconEl.style.background = "linear-gradient(135deg, #2563EB, #3B82F6)";
          iconEl.style.color = "#FFFFFF";
        }

        const arrowEl = e.currentTarget.querySelector(".svc-arrow-circle");
        if (arrowEl) {
          arrowEl.style.background = "#2563EB";
          arrowEl.style.color = "#FFFFFF";
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.boxShadow = "none";

        const imgEl = e.currentTarget.querySelector(".svc-img");
        if (imgEl) imgEl.style.transform = "scale(1)";

        const iconEl = e.currentTarget.querySelector(".svc-icon-fallback");
        if (iconEl) {
          iconEl.style.background = "rgba(37,99,235,.12)";
          iconEl.style.color = "#3B82F6";
        }

        const arrowEl = e.currentTarget.querySelector(".svc-arrow-circle");
        if (arrowEl) {
          arrowEl.style.background = "var(--bg-alt)";
          arrowEl.style.color = "var(--text)";
        }
      }}
    >
      {/* Full-Bleed Compact Media Box */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "148px",
          background: "var(--bg-alt)",
          borderBottom: "1px solid var(--border)",
          overflow: "hidden",
        }}
      >
        {/* Index Pill */}
        <span
          style={{
            position: "absolute",
            top: "8px",
            left: "8px",
            padding: "2px 8px",
            borderRadius: 999,
            fontSize: "0.68rem",
            fontWeight: 800,
            letterSpacing: "0.04em",
            background: "rgba(15, 23, 42, 0.72)",
            color: "#F8FAFC",
            border: "1px solid rgba(255, 255, 255, 0.16)",
            backdropFilter: "blur(6px)",
            zIndex: 2,
          }}
        >
          {number}
        </span>

        {showImage ? (
          <img
            loading="lazy"
            decoding="async"
            src={imageUrl}
            alt={service.name}
            className="svc-img"
            onError={() => setImgError(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 20%",
              display: "block",
              transition: "transform .35s ease",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "radial-gradient(circle at 50% 45%, rgba(37,99,235,.14), transparent 72%)",
            }}
          >
            <div
              className="svc-icon-fallback"
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "rgba(37,99,235,.12)",
                border: "1px solid rgba(37,99,235,.22)",
                color: "#3B82F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.35rem",
                transition: "all .25s ease",
              }}
            >
              <i className={`bi ${icon}`} />
            </div>
          </div>
        )}
      </div>

      {/* Compact Professional Card Body */}
      <div
        style={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          padding: "1rem 1.15rem",
          background: "var(--surface)",
        }}
      >
        <h3
          style={{
            fontSize: "1rem",
            fontWeight: 800,
            color: "var(--text)",
            letterSpacing: "-0.015em",
            lineHeight: 1.3,
            margin: "0 0 .3rem",
          }}
        >
          {service.name}
        </h3>

        <p
          style={{
            fontSize: ".82rem",
            lineHeight: 1.45,
            color: "var(--muted)",
            margin: "0 0 .85rem",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            flexGrow: 1,
          }}
        >
          {service.short_description || "Learn how we can help your business."}
        </p>

        {/* Footer Action */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: ".7rem",
            borderTop: "1px solid var(--border)",
            marginTop: "auto",
          }}
        >
          <span
            style={{
              fontSize: ".8rem",
              fontWeight: 700,
              color: "#3B82F6",
            }}
          >
            {service.cta_text || "Learn more"}
          </span>
          <span
            className="svc-arrow-circle"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "var(--bg-alt)",
              border: "1px solid var(--border)",
              color: "var(--text)",
              fontSize: ".8rem",
              transition: "all .2s ease",
            }}
          >
            <i className="bi bi-arrow-right" />
          </span>
        </div>
      </div>
    </Link>
  );
}