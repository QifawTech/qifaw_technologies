import { useEffect, useState } from "react";
import api from "../../api/client.js";
import Loader from "../../components/Loader.jsx";
import ErrorAlert from "../../components/ErrorAlert.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Modal from "../../components/admin/Modal.jsx";
import ImageUpload from "../../components/admin/ImageUpload.jsx";

const EMPTY = {
  id: null,
  client_name: "",
  client_role: "",
  company: "",
  message: "",
  avatar_path: "",
  rating: 5,
  status: "draft",
};

export default function AdminTestimonials() {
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
  const [modalError, setModalError] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, id: null, name: "" });
  const [toast, setToast] = useState(null);
  const [failedAvatars, setFailedAvatars] = useState({});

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
      const r = await api.get("/admin/testimonials", {
        params: { page, per_page: 10, status, search },
      });
      const d = r.data.data;
      setFailedAvatars({});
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
      const r = await api.get("/admin/testimonials/" + id);
      const t = r.data.data;
      setModal({
        open: true,
        mode: "edit",
        form: {
          id: t.id,
          client_name: t.client_name || "",
          client_role: t.client_role || "",
          company: t.company || "",
          message: t.message || "",
          avatar_path: t.avatar_path || "",
          rating: t.rating || 5,
          status: t.status || "draft",
        },
      });
    } catch (e) {
      showToast(e.message, "danger");
    }
  };

  const save = async () => {
    setModalError(null);
    const f = modal.form;
    if (!f.client_name.trim()) {
      setModalError("Client name is required");
      return;
    }
    if (!f.message.trim()) {
      setModalError("Message is required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        client_name: f.client_name.trim(),
        client_role: (f.client_role || "").trim(),
        company: (f.company || "").trim(),
        message: f.message.trim(),
        avatar_path: (f.avatar_path || "").trim(),
        rating: Number(f.rating) || 5,
        status: f.status,
      };
      if (modal.mode === "create") {
        await api.post("/admin/testimonials", payload);
        showToast("Testimonial created");
      } else {
        await api.put("/admin/testimonials/" + f.id, payload);
        showToast("Testimonial updated");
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
      await api.patch("/admin/testimonials/" + id + "/status", { status });
      showToast("Status changed to " + status);
      load();
    } catch (e) {
      showToast(e.message, "danger");
    }
  };

  const doDelete = async () => {
    try {
      await api.delete("/admin/testimonials/" + confirm.id);
      showToast("Testimonial deleted");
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
    <div className="admin-testimonials-root">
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
          .testi-header-title {
            font-size: 1.3rem !important;
          }
          .testi-add-btn {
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
              className="mb-0 testi-header-title"
              style={{ fontWeight: 900, letterSpacing: "-0.02em", fontSize: "1.55rem" }}
            >
              Testimonials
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
            Manage client reviews, star ratings, and featured feedback
          </p>
        </div>

        <button
          className="btn btn-lime testi-add-btn"
          onClick={openCreate}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: ".4rem",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <i className="bi bi-plus-lg" /> Add Testimonial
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
                  placeholder="Search testimonials..."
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
          icon="bi-chat-quote"
          title="No testimonials"
          message="Click Add Testimonial to create one."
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
                    <th style={{ width: 68 }}>Avatar</th>
                    <th>Client</th>
                    <th>Company</th>
                    <th>Message</th>
                    <th style={{ width: 95 }}>Rating</th>
                    <th style={{ width: 120 }}>Status</th>
                    <th style={{ width: 195, textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {state.items.map((t) => {
                    const hasValidAvatar = t.avatar_path && !failedAvatars[t.id];
                    return (
                      <tr key={t.id}>
                        <td>
                          {hasValidAvatar ? (
                            <img
                              src={previewImage(t.avatar_path)}
                              alt={t.client_name}
                              style={{
                                width: 42,
                                height: 42,
                                objectFit: "cover",
                                borderRadius: "50%",
                                border: "1px solid var(--border)",
                                display: "block",
                              }}
                              onError={() =>
                                setFailedAvatars((prev) => ({ ...prev, [t.id]: true }))
                              }
                            />
                          ) : (
                            <div
                              style={{
                                width: 42,
                                height: 42,
                                borderRadius: "50%",
                                background: "rgba(37,99,235,.1)",
                                color: "#2563EB",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 800,
                                fontSize: ".9rem",
                              }}
                            >
                              {(t.client_name || "C").charAt(0).toUpperCase()}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="fw-bold" style={{ fontSize: ".9rem" }}>
                            {t.client_name}
                          </div>
                          <div style={{ color: "var(--muted)", fontSize: ".75rem" }}>
                            {t.client_role || "—"}
                          </div>
                        </td>
                        <td style={{ fontSize: ".85rem" }}>
                          {t.company ? (
                            <span
                              style={{
                                fontSize: ".78rem",
                                fontWeight: 600,
                                color: "var(--text)",
                                background: "var(--bg-alt)",
                                padding: ".26rem .6rem",
                                borderRadius: 8,
                                border: "1px solid var(--border)",
                                display: "inline-block",
                              }}
                            >
                              {t.company}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ fontSize: ".82rem", maxWidth: 260 }}>
                          <div
                            style={{
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {t.message}
                          </div>
                        </td>
                        <td>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: ".25rem",
                              padding: ".25rem .6rem",
                              borderRadius: 999,
                              background: "#FEF3C7",
                              color: "#92400E",
                              fontWeight: 700,
                              fontSize: ".75rem",
                            }}
                          >
                            {t.rating || 5}{" "}
                            <i
                              className="bi bi-star-fill"
                              style={{ fontSize: ".68rem", color: "#F59E0B" }}
                            />
                          </span>
                        </td>
                        <td>
                          <span className={"badge-status " + badgeClass(t.status)}>
                            {t.status.replace("_", " ")}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-1 justify-content-end align-items-center flex-nowrap">
                            <button
                              className="btn btn-sm btn-dark-ghost"
                              style={{
                                padding: ".32rem .6rem",
                                fontSize: ".75rem",
                                whiteSpace: "nowrap",
                              }}
                              onClick={() => openEdit(t.id)}
                            >
                              <i className="bi bi-pencil me-1" /> Edit
                            </button>

                            {t.status !== "on_hold" && (
                              <button
                                className="btn btn-sm"
                                style={{
                                  padding: ".32rem .55rem",
                                  fontSize: ".75rem",
                                  background: "#FEF3C7",
                                  color: "#92400E",
                                  border: 0,
                                  flexShrink: 0,
                                }}
                                onClick={() => changeStatus(t.id, "on_hold")}
                                title="Put on Hold"
                              >
                                <i className="bi bi-pause-fill" />
                              </button>
                            )}

                            {t.status === "on_hold" && (
                              <button
                                className="btn btn-sm"
                                style={{
                                  padding: ".32rem .55rem",
                                  fontSize: ".75rem",
                                  background: "#DCFCE7",
                                  color: "#166534",
                                  border: 0,
                                  flexShrink: 0,
                                }}
                                onClick={() => changeStatus(t.id, "published")}
                                title="Remove Hold"
                              >
                                <i className="bi bi-play-fill" />
                              </button>
                            )}

                            <button
                              className="btn btn-sm"
                              style={{
                                padding: ".32rem .55rem",
                                fontSize: ".75rem",
                                background: "#FEE2E2",
                                color: "#991B1B",
                                border: 0,
                                flexShrink: 0,
                              }}
                              onClick={() =>
                                setConfirm({
                                  open: true,
                                  id: t.id,
                                  name: t.client_name,
                                })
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
            {state.items.map((t) => {
              const hasValidAvatar = t.avatar_path && !failedAvatars[t.id];
              return (
                <div
                  key={t.id}
                  className="card-clean p-3"
                  style={{ borderRadius: 14 }}
                >
                  <div className="d-flex align-items-start justify-content-between gap-2">
                    <div
                      className="d-flex align-items-center gap-2"
                      style={{ minWidth: 0, flex: 1 }}
                    >
                      {hasValidAvatar ? (
                        <img
                          src={previewImage(t.avatar_path)}
                          alt={t.client_name}
                          style={{
                            width: 40,
                            height: 40,
                            objectFit: "cover",
                            borderRadius: "50%",
                            border: "1px solid var(--border)",
                            flexShrink: 0,
                          }}
                          onError={() =>
                            setFailedAvatars((prev) => ({ ...prev, [t.id]: true }))
                          }
                        />
                      ) : (
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            background: "rgba(37,99,235,.1)",
                            color: "#2563EB",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 800,
                            fontSize: ".88rem",
                            flexShrink: 0,
                          }}
                        >
                          {(t.client_name || "C").charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          className="fw-bold"
                          style={{
                            fontSize: ".9rem",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {t.client_name}
                        </div>
                        <div
                          style={{
                            color: "var(--muted)",
                            fontSize: ".72rem",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {[t.client_role, t.company].filter(Boolean).join(" • ") ||
                            "—"}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-1 flex-shrink-0">
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: ".2rem",
                          padding: ".2rem .5rem",
                          borderRadius: 999,
                          background: "#FEF3C7",
                          color: "#92400E",
                          fontWeight: 700,
                          fontSize: ".68rem",
                        }}
                      >
                        {t.rating || 5}{" "}
                        <i
                          className="bi bi-star-fill"
                          style={{ fontSize: ".62rem", color: "#F59E0B" }}
                        />
                      </span>
                      <span
                        className={"badge-status " + badgeClass(t.status)}
                        style={{ fontSize: ".68rem" }}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* Quote Preview */}
                  <div
                    className="mt-2"
                    style={{
                      fontSize: ".78rem",
                      color: "var(--muted)",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    “{t.message}”
                  </div>

                  {/* Single-line Action Footer */}
                  <div
                    className="d-flex align-items-center gap-2 mt-2 pt-2 flex-nowrap"
                    style={{ borderTop: "1px solid var(--border)" }}
                  >
                    <button
                      className="btn btn-sm btn-dark-ghost flex-grow-1"
                      style={{
                        fontSize: ".75rem",
                        fontWeight: 600,
                        padding: ".28rem .55rem",
                        whiteSpace: "nowrap",
                      }}
                      onClick={() => openEdit(t.id)}
                    >
                      <i className="bi bi-pencil me-1" /> Edit
                    </button>

                    {t.status !== "on_hold" ? (
                      <button
                        className="btn btn-sm"
                        style={{
                          padding: ".28rem .65rem",
                          fontSize: ".75rem",
                          background: "#FEF3C7",
                          color: "#92400E",
                          border: 0,
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                        }}
                        onClick={() => changeStatus(t.id, "on_hold")}
                      >
                        <i className="bi bi-pause-fill me-1" /> Hold
                      </button>
                    ) : (
                      <button
                        className="btn btn-sm"
                        style={{
                          padding: ".28rem .65rem",
                          fontSize: ".75rem",
                          background: "#DCFCE7",
                          color: "#166534",
                          border: 0,
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                        }}
                        onClick={() => changeStatus(t.id, "published")}
                      >
                        <i className="bi bi-play-fill me-1" /> Publish
                      </button>
                    )}

                    <button
                      className="btn btn-sm"
                      style={{
                        padding: ".28rem .6rem",
                        fontSize: ".75rem",
                        background: "#FEE2E2",
                        color: "#991B1B",
                        border: 0,
                        flexShrink: 0,
                      }}
                      onClick={() =>
                        setConfirm({
                          open: true,
                          id: t.id,
                          name: t.client_name,
                        })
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
        title={modal.mode === "create" ? "Add Testimonial" : "Edit Testimonial"}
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
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Client Name *</label>
            <input
              className="form-control"
              value={modal.form.client_name}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, client_name: e.target.value },
                }))
              }
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Role / Title</label>
            <input
              className="form-control"
              placeholder="e.g. CTO"
              value={modal.form.client_role}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, client_role: e.target.value },
                }))
              }
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold">Company</label>
            <input
              className="form-control"
              placeholder="e.g. Finlytics"
              value={modal.form.company}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, company: e.target.value },
                }))
              }
            />
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-semibold">Star Rating</label>
            <select
              className="form-select"
              value={modal.form.rating}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, rating: Number(e.target.value) },
                }))
              }
            >
              <option value={5}>5 Stars</option>
              <option value={4}>4 Stars</option>
              <option value={3}>3 Stars</option>
              <option value={2}>2 Stars</option>
              <option value={1}>1 Star</option>
            </select>
          </div>

          <div className="col-md-3">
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

          <div className="col-12">
            <ImageUpload
              label="Client Avatar (optional)"
              value={modal.form.avatar_path}
              onChange={(path) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, avatar_path: path },
                }))
              }
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Message *</label>
            <textarea
              className="form-control"
              rows={5}
              placeholder="What the client said about your company..."
              value={modal.form.message}
              onChange={(e) =>
                setModal((m) => ({
                  ...m,
                  form: { ...m.form, message: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={confirm.open}
        title="Delete testimonial?"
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
          Are you sure you want to delete testimonial from{" "}
          <strong>{confirm.name}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}