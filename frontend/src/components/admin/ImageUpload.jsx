import { useRef, useState, useEffect } from "react";
import api from "../../api/client.js";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";

export default function ImageUpload({ value, onChange, label = "Image" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [localPreview, setLocalPreview] = useState(null);

  useEffect(() => {
    if (!value) {
      setLocalPreview(null);
    }
  }, [value]);

  const previewUrl =
    localPreview ||
    (value
      ? value.startsWith("http")
        ? value
        : `${API_BASE}/public/media/${value.replace(/^media\//, "")}`
      : null);

  const handleFile = async (file) => {
    if (!file) return;
    setError(null);

    const ext = file.name.split(".").pop().toLowerCase();
    if (!["png", "jpg", "jpeg", "webp", "svg"].includes(ext)) {
      setError("Only PNG, JPG, JPEG, WEBP, SVG allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Max file size 5MB");
      return;
    }

    try {
      const objUrl = URL.createObjectURL(file);
      setLocalPreview(objUrl);
    } catch {
      // ignore
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post("/admin/media/upload", fd);
      if (typeof r.data === "string" && r.data.includes("<!DOCTYPE")) {
        setError("Upload request was intercepted. Please refresh the page and try again.");
        return;
      }
      const path = r.data?.data?.path || r.data?.path;
      if (path) {
        onChange(path);
        setError(null);
      } else {
        setError(r.data?.message || "Upload failed to return file path");
      }
    } catch (e) {
      setLocalPreview(null);
      setError(e.response?.data?.message || e.message || "Failed to upload image");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    setLocalPreview(null);
    onChange("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div style={{ width: "100%" }}>
      {label && <label className="form-label small fw-semibold">{label}</label>}

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        style={{
          border: "1.5px dashed var(--border)",
          borderRadius: 14,
          padding: "1.25rem 1rem",
          background: "var(--bg-alt)",
          transition: "border-color .2s ease, background .2s ease",
          width: "100%",
        }}
      >
        {previewUrl ? (
          <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center justify-content-sm-start gap-3">
            <div
              style={{
                position: "relative",
                width: 84,
                height: 84,
                borderRadius: 12,
                background: "var(--surface)",
                border: "1px solid var(--border)",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <img
                src={previewUrl}
                alt="Preview"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: uploading ? 0.5 : 1,
                }}
                onError={(e) => {
                  if (localPreview) {
                    e.target.style.display = "none";
                  }
                }}
              />
              {uploading && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(0,0,0,0.3)",
                  }}
                >
                  <span className="spinner-border spinner-border-sm text-light" />
                </div>
              )}
            </div>

            <div className="d-flex align-items-center justify-content-center flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-sm btn-lime"
                style={{ whiteSpace: "nowrap" }}
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
              >
                <i className="bi bi-arrow-repeat me-1" />
                {uploading ? "Uploading..." : "Change"}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-dark-ghost"
                style={{ whiteSpace: "nowrap" }}
                onClick={handleClear}
                disabled={uploading}
              >
                <i className="bi bi-x-lg me-1" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-2">
            <i
              className="bi bi-cloud-arrow-up"
              style={{ fontSize: 28, color: "var(--accent)" }}
            />
            <div className="small mt-2" style={{ color: "var(--muted)" }}>
              Click to upload or drag &amp; drop
            </div>
            <button
              type="button"
              className="btn btn-lime btn-sm mt-3"
              style={{ whiteSpace: "nowrap" }}
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" /> Uploading...
                </>
              ) : (
                <>
                  <i className="bi bi-upload me-1" /> Choose File
                </>
              )}
            </button>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp,.svg"
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {error && (
        <div className="small mt-2" style={{ color: "#DC2626" }}>
          <i className="bi bi-exclamation-circle me-1" /> {error}
        </div>
      )}
    </div>
  );
}