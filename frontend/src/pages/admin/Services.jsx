import { useEffect, useRef, useState } from "react";
import api from "../../api/client.js";
import Loader from "../../components/Loader.jsx";
import ErrorAlert from "../../components/ErrorAlert.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Modal from "../../components/admin/Modal.jsx";

const EMPTY = {
  id: null,
  name: "",
  slug: "",
  short_description: "",
  description: "",
  image_path: "",
  cta_text: "",
  cta_link: "",
  status: "draft",
};

export default function AdminServices() {
  const fileInputRef = useRef(null);

  const [state, setState] = useState({
    loading: true,
    error: null,
    items: [],
    page: 1,
    totalPages: 1,
    total: 0,
    status: "",
    search: "",
  });
  const [modal, setModal] = useState({ open: false, mode: "create", form: EMPTY });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, id: null, name: "" });
  const [toast, setToast] = useState(null);
  const [failedImgs, setFailedImgs] = useState({});

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async (overrides = {}) => {
    const page = overrides.page ?? state.page;
    const status = overrides.status ?? state.status;
    const search = overrides.search ?? state.search;
    setState((s) => ({ ...s, loading: true, error: null, page, status, search }));
    try {
      const r = await api.get("/admin/services", {
        params: { page, per_page: 10, status, search },
      });
      const d = r.data.data;
      setFailedImgs({});
      setState((s) => ({
        ...s,
        loading: false,
        items: d.items,
        total: d.total,
        totalPages: d.total_pages,
      }));
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  };

  useEffect(() => {
    load({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setModalError(null);
    setModal({ open: true, mode: "create", form: { ...EMPTY } });
  };

  const openEdit = async (id) => {
    setModalError(null);
    try {
      const r = await api.get("/admin/services/" + id);
      const s = r.data.data;
      setModal({
        open: true,
        mode: "edit",
        form: {
          id: s.id,
          name: s.name || "",
          slug: s.slug || "",
          short_description: s.short_description || "",
          description: s.description || "",
          image_path: s.image_path || "",
          cta_text: s.cta_text || "",
          cta_link: s.cta_link || "",
          status: s.status || "draft",
        },
      });
    } catch (e) {
      showToast(e.message, "danger");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setModalError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post("/admin/media/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const path = r.data.data?.path || r.data.path || "";
      if (path) {
        setModal((m) => ({
          ...m,
          form: { ...m.form, image_path: path },
        }));
      }
    } catch (err) {
      setModalError(err.response?.data?.message || err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const save = async () => {
    setModalError(null);
    const f = modal.form;
    if (!f.name.trim()) {
      setModalError("Name is required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: f.name.trim(),
        slug: (f.slug || "").trim() || undefined,
        short_description: (f.short_description || "").trim(),
        description: (f.description || "").trim(),
        image_path: (f.image_path || "").trim(),
        cta_text: (f.cta_text || "").trim(),
        cta_link: (f.cta_link || "").trim(),
        status: f.status,
      };
      if (modal.mode === "create") {
        await api.post("/admin/services", payload);
        showToast("Service created");
      } else {
        await api.put("/admin/services/" + f.id, payload);
        showToast("Service updated");
      }
      setModal({ open: false, mode: "create", form: EMPTY });
      load();
    } catch (e) {
      setModalError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await api.patch("/admin/services/" + id + "/status", { status });
      showToast("Status changed to " + status);
      load();
    } catch (e) {
      showToast(e.message, "danger");
    }
  };

  const doDelete = async () => {
    try {
      await api.delete("/admin/services/" + confirm.id);
      showToast("Service deleted");
      setConfirm({ open: false, id: null, name: "" });
      load();
    } catch (e) {
      showToast(e.message, "danger");
    }
  };

  const badgeClass = (s) =>
    s === "published" ? "badge-published" :
    s === "on_hold" ? "badge-on_hold" :
    "badge-draft";

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";
  const previewImage = (path) =>
    path ? `${API_BASE}/public/media/${path.replace(/^media\//, "")}` : null;

  return (
    <div className="admin-services-root">
      <style>{`
        .admin-main,
        .admin-content,
        main {
          padding-top: 1rem !important;
        }
        @media (max-width: 576px) {
          .admin-main,
          .admin-content,
          main {
            padding-top: 0.65rem !important;
          }
          .srv-header-title {
            font-size: 1.3rem !important;
          }
          .srv-add-btn {
            padding: 0.45rem 0.9rem !important;
            font-size: 0.8rem !important;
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
          <div className="d-flex align-items-center gap-2">
            <h2
              className="mb-0 srv-header-title"
              style={{ fontWeight: 900, letterSpacing: "-0.02em", fontSize: "1.55rem" }}
            >
              Services
            </h2>
            <span
              style={{
                fontSize: ".72rem",
                fontWeight: 700,
                padding: ".2rem .6rem",
                borderRadius: 999,
                background: "rgba(37,99,235,.1)",
                color: "#2563EB",
              }}
            >
              {state.total}
            </span>
          </div>
          <p style={{ color: "var(--muted)" }} className="mb-0 small d-none d-sm-block">
            Manage your IT consulting, development services, and call-to-actions
          </p>
        </div>

        <button
          className="btn btn-lime srv-add-btn"
          onClick={openCreate}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: ".4rem",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <i className="bi bi-plus-lg" /> Add Service
        </button>
      </div>

      {/* ═══ SEARCH & FILTER BAR ═══ */}
      <div className="card-clean p-2 p-md-3 mb-3" style={{ borderRadius: 14 }}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-7 col-lg-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                load({ page: 1 });
              }}
              className="d-flex gap-2"
            >
              <div className="position-relative flex-grow-1">
                <i
                  className="bi bi-search"
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--muted)",
                    fontSize: ".85rem",
                  }}
                />
                <input
                  className="form-control form-control-sm"
                  style={{ paddingLeft: "2.15rem", height: 38 }}
                  placeholder="Search services..."
                  value={state.search}
                  onChange={(e) =>
                    setState((s) => ({ ...s, search: e.target.value }))
                  }
                />
              </div>
              <button
                className="btn btn-dark-ghost btn-sm px-3"
                type="submit"
                style={{ height: 38, whiteSpace: "nowrap" }}
              >
                Search
              </button>
            </form>
          </div>
          <div className="col-12 col-md-5 col-lg-4">
            <select
              className="form-select form-select-sm"
              style={{ height: 38 }}
              value={state.status}
              onChange={(e) => load({ page: 1, status: e.target.value })}
            >
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="on_hold">On Hold</option>
            </select>
          </div>
        </div>
      </div>

      <ErrorAlert message={state.error} />

      {state.loading ? (
        <Loader />
      ) : state.items.length === 0 ? (
        <EmptyState
          icon="bi-gear"
          title="No services"
          message="Click Add Service to create one."
        />
      ) : (
        <>
          {/* ═══ DESKTOP TABLE VIEW ═══ */}
          <div
            className="card-clean d-none d-md-block"
            style={{ overflow: "hidden", borderRadius: 18 }}
          >
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: 76 }}>Image</th>
                    <th>Service</th>
                    <th>CTA</th>
                    <th style={{ width: 130 }}>Status</th>
                    <th style={{ width: 210, textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {state.items.map((s) => {
                    const hasValidImg = s.image_path && !failedImgs[s.id];
                    return (
                      <tr key={s.id}>
                        <td>
                          {hasValidImg ? (
                            <img
                              src={previewImage(s.image_path)}
                              alt={s.name}
                              style={{
                                width: 50,
                                height: 50,
                                objectFit: "cover",
                                borderRadius: 12,
                                border: "1px solid var(--border)",
                                display: "block",
                              }}
                              onError={() =>
                                setFailedImgs((prev) => ({ ...prev, [s.id]: true }))
                              }
                            />
                          ) : (
                            <div
                              style={{
                                width: 50,
                                height: 50,
                                borderRadius: 12,
                                background: "var(--accent-soft)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <i
                                className="bi bi-gear"
                                style={{ color: "var(--accent)", fontSize: "1.1rem" }}
                              />
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="fw-bold" style={{ fontSize: ".92rem" }}>
                            {s.name}
                          </div>
                          <div
                            style={{
                              color: "var(--muted)",
                              fontSize: ".75rem",
                              marginTop: 2,
                            }}
                          >
                            /{s.slug}
                          </div>
                        </td>
                        <td>
                          {s.cta_text ? (
                            <span
                              style={{
                                fontSize: ".8rem",
                                fontWeight: 600,
                                color: "var(--text)",
                                background: "var(--bg-alt)",
                                padding: ".3rem .7rem",
                                borderRadius: 8,
                                border: "1px solid var(--border)",
                                display: "inline-block",
                              }}
                            >
                              {s.cta_text}
                            </span>
                          ) : (
                            <span style={{ color: "var(--muted)" }}>—</span>
                          )}
                        </td>
                        <td>
                          <span className={"badge-status " + badgeClass(s.status)}>
                            {s.status.replace("_", " ")}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-1 justify-content-end">
                            <button
                              className="btn btn-sm btn-dark-ghost"
                              style={{ padding: ".32rem .65rem", fontSize: ".76rem" }}
                              onClick={() => openEdit(s.id)}
                            >
                              <i className="bi bi-pencil me-1" /> Edit
                            </button>

                            {s.status !== "on_hold" && (
                              <button
                                className="btn btn-sm"
                                style={{
                                  padding: ".32rem .6rem",
                                  fontSize: ".76rem",
                                  background: "#FEF3C7",
                                  color: "#92400E",
                                  border: 0,
                                }}
                                onClick={() => changeStatus(s.id, "on_hold")}
                                title="Put on Hold"
                              >
                                <i className="bi bi-pause-fill" />
                              </button>
                            )}

                            {s.status === "on_hold" && (
                              <button
                                className="btn btn-sm"
                                style={{
                                  padding: ".32rem .6rem",
                                  fontSize: ".76rem",
                                  background: "#DCFCE7",
                                  color: "#166534",
                                  border: 0,
                                }}
                                onClick={() => changeStatus(s.id, "published")}
                                title="Remove Hold"
                              >
                                <i className="bi bi-play-fill" />
                              </button>
                            )}

                            <button
                              className="btn btn-sm"
                              style={{
                                padding: ".32rem .6rem",
                                fontSize: ".76rem",
                                background: "#FEE2E2",
                                color: "#991B1B",
                                border: 0,
                              }}
                              onClick={() =>
                                setConfirm({ open: true, id: s.id, name: s.name })
                              }
                              title="Delete"
                            >
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ═══ MOBILE COMPACT CARD VIEW ═══ */}
          <div className="d-md-none d-flex flex-column gap-2">
            {state.items.map((s) => {
              const hasValidImg = s.image_path && !failedImgs[s.id];
              return (
                <div
                  key={s.id}
                  className="card-clean p-3"
                  style={{ borderRadius: 14 }}
                >
                  <div className="d-flex align-items-center gap-2">
                    {hasValidImg ? (
                      <img
                        src={previewImage(s.image_path)}
                        alt={s.name}
                        style={{
                          width: 44,
                          height: 44,
                          objectFit: "cover",
                          borderRadius: 10,
                          border: "1px solid var(--border)",
                          flexShrink: 0,
                        }}
                        onError={() =>
                          setFailedImgs((prev) => ({ ...prev, [s.id]: true }))
                        }
                      />
                    ) : (
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 10,
                          background: "var(--accent-soft)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <i
                          className="bi bi-gear"
                          style={{ color: "var(--accent)", fontSize: "1.05rem" }}
                        />
                      </div>
                    )}

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="d-flex align-items-center justify-content-between gap-2">
                        <div
                          className="fw-bold"
                          style={{
                            fontSize: ".9rem",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {s.name}
                        </div>
                        <span
                          className={"badge-status " + badgeClass(s.status)}
                          style={{ flexShrink: 0, fontSize: ".68rem" }}
                        >
                          {s.status.replace("_", " ")}
                        </span>
                      </div>

                      <div
                        style={{
                          color: "var(--muted)",
                          fontSize: ".72rem",
                          marginTop: 2,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {s.cta_text ? `CTA: ${s.cta_text}` : `/${s.slug}`}
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div
                    className="d-flex align-items-center gap-2 mt-2 pt-2"
                    style={{ borderTop: "1px solid var(--border)" }}
                  >
                    <button
                      className="btn btn-sm btn-dark-ghost flex-grow-1"
                      style={{
                        fontSize: ".76rem",
                        fontWeight: 600,
                        padding: ".3rem .6rem",
                      }}
                      onClick={() => openEdit(s.id)}
                    >
                      <i className="bi bi-pencil me-1" /> Edit
                    </button>

                    {s.status !== "on_hold" ? (
                      <button
                        className="btn btn-sm"
                        style={{
                          padding: ".3rem .7rem",
                          fontSize: ".76rem",
                          background: "#FEF3C7",
                          color: "#92400E",
                          border: 0,
                          fontWeight: 600,
                        }}
                        onClick={() => changeStatus(s.id, "on_hold")}
                      >
                        <i className="bi bi-pause-fill me-1" /> Hold
                      </button>
                    ) : (
                      <button
                        className="btn btn-sm"
                        style={{
                          padding: ".3rem .7rem",
                          fontSize: ".76rem",
                          background: "#DCFCE7",
                          color: "#166534",
                          border: 0,
                          fontWeight: 600,
                        }}
                        onClick={() => changeStatus(s.id, "published")}
                      >
                        <i className="bi bi-play-fill me-1" /> Publish
                      </button>
                    )}

                    <button
                      className="btn btn-sm"
                      style={{
                        padding: ".3rem .65rem",
                        fontSize: ".76rem",
                        background: "#FEE2E2",
                        color: "#991B1B",
                        border: 0,
                      }}
                      onClick={() =>
                        setConfirm({ open: true, id: s.id, name: s.name })
                      }
                      title="Delete"
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {state.totalPages > 1 && (
            <nav className="mt-4 d-flex justify-content-center">
              <ul className="pagination">
                {Array.from({ length: state.totalPages }, (_, i) => i + 1).map(
                  (n) => (
                    <li
                      key={n}
                      className={"page-item " + (n === state.page ? "active" : "")}
                    >
                      <button
                        className="page-link"
                        onClick={() => load({ page: n })}
                      >
                        {n}
                      </button>
                    </li>
                  )
                )}
              </ul>
            </nav>
          )}
        </>
      )}

      {/* ⚡ MUKKIYAM: Inga `closeOnClickOutside={false}` add pannirukken */}
      <Modal
        open={modal.open}
        title={modal.mode === "create" ? "Add Service" : "Edit Service"}
        onClose={() => setModal({ open: false, mode: "create", form: EMPTY })}
        closeOnClickOutside={false}
        size="lg"
        footer={
          <>
            <button
              className="btn btn-dark-ghost"
              onClick={() =>
                setModal({ open: false, mode: "create", form: EMPTY })
              }
            >
              Cancel
            </button>
            <button className="btn btn-lime" onClick={save} disabled={saving}>
              {saving
                ? "Saving..."
                : modal.mode === "create"
                ? "Create"
                : "Save Changes"}
            </button>
          </>
        }
      >
        {modalError && <div className="alert alert-danger">{modalError}</div>}
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold">Name *</label>
            <input
              className="form-control"
              value={modal.form.name}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, name: e.target.value },
                }))
              }
            />
          </div>

          {/* ═══ CLEAN SERVICE IMAGE UPLOADER (NO FILE PATH TEXT) ═══ */}
          <div className="col-12">
            <label className="form-label small fw-semibold">Service Image</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="d-none"
              onChange={handleImageUpload}
            />

            <div
              style={{
                background: "var(--bg-alt)",
                border: "1.5px dashed var(--border)",
                borderRadius: 14,
                padding: "1.15rem",
                display: "flex",
                alignItems: "center",
                justifyContent: modal.form.image_path ? "flex-start" : "center",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              {modal.form.image_path ? (
                <>
                  <div
                    style={{
                      width: 78,
                      height: 78,
                      borderRadius: 12,
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={previewImage(modal.form.image_path)}
                      alt={modal.form.name || "Service preview"}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>

                  <div className="d-flex align-items-center flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: 999,
                        padding: "0.48rem 1.15rem",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        whiteSpace: "nowrap",
                        boxShadow: "0 6px 16px rgba(37,99,235,.25)",
                      }}
                    >
                      <i className="bi bi-arrow-repeat" />
                      {uploading ? "Uploading..." : "Change"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setModal((m) => ({
                          ...m,
                          form: { ...m.form, image_path: "" },
                        }))
                      }
                      style={{
                        background: "var(--surface)",
                        color: "var(--text)",
                        border: "1px solid var(--border)",
                        borderRadius: 999,
                        padding: "0.48rem 1.1rem",
                        fontSize: "0.84rem",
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
                  </div>
                </>
              ) : (
                <div className="text-center py-2">
                  <div className="mb-2" style={{ color: "var(--muted)" }}>
                    <i
                      className="bi bi-cloud-arrow-up"
                      style={{ fontSize: "1.6rem" }}
                    />
                    <div className="small mt-1">Click to upload service image</div>
                  </div>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      background: "linear-gradient(135deg, #2563EB, #3B82F6)",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: 999,
                      padding: "0.5rem 1.25rem",
                      fontSize: "0.84rem",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <i className="bi bi-upload" />
                    {uploading ? "Uploading..." : "Choose File"}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">
              Short description
            </label>
            <input
              className="form-control"
              placeholder="One line summary"
              value={modal.form.short_description}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, short_description: e.target.value },
                }))
              }
            />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">
              Full description
            </label>
            <textarea
              className="form-control"
              rows={4}
              value={modal.form.description}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, description: e.target.value },
                }))
              }
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold">CTA Text</label>
            <input
              className="form-control"
              placeholder="e.g. Get a Quote"
              value={modal.form.cta_text}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, cta_text: e.target.value },
                }))
              }
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">CTA Link</label>
            <input
              className="form-control"
              placeholder="/contact"
              value={modal.form.cta_link}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, cta_link: e.target.value },
                }))
              }
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select"
              value={modal.form.status}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, status: e.target.value },
                }))
              }
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="on_hold">On Hold</option>
            </select>
          </div>
        </div>
      </Modal>

      <Modal
        open={confirm.open}
        title="Delete service?"
        onClose={() => setConfirm({ open: false, id: null, name: "" })}
        size="sm"
        footer={
          <>
            <button
              className="btn btn-dark-ghost"
              onClick={() => setConfirm({ open: false, id: null, name: "" })}
            >
              Cancel
            </button>
            <button
              className="btn btn-lime"
              style={{ background: "#DC2626", borderColor: "#DC2626" }}
              onClick={doDelete}
            >
              Delete
            </button>
          </>
        }
      >
        <p className="mb-0">
          Are you sure you want to delete <strong>{confirm.name}</strong>? This
          cannot be undone.
        </p>
      </Modal>
    </div>
  );
}