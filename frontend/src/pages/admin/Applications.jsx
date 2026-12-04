import { useEffect, useState } from "react";
import api from "../../api/client.js";
import Loader from "../../components/Loader.jsx";
import ErrorAlert from "../../components/ErrorAlert.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Modal from "../../components/admin/Modal.jsx";

export default function AdminApplications() {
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
  const [detail, setDetail] = useState({ open: false, item: null });
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [toast, setToast] = useState(null);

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
      const r = await api.get("/admin/applications", {
        params: { page, per_page: 10, status, search },
      });
      const d = r.data.data;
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

  const openDetail = async (id) => {
    try {
      const r = await api.get("/admin/applications/" + id);
      setDetail({ open: true, item: r.data.data });
      setNotes(r.data.data.notes || "");
    } catch (e) {
      showToast(e.message, "danger");
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await api.patch("/admin/applications/" + id + "/status", { status });
      showToast("Status changed to " + status);
      load();
      if (detail.open && detail.item?.id === id) {
        setDetail((d) => ({ ...d, item: { ...d.item, status } }));
      }
    } catch (e) {
      showToast(e.message, "danger");
    }
  };

  const saveNotes = async () => {
    if (!detail.item) return;
    setSavingNotes(true);
    try {
      await api.patch("/admin/applications/" + detail.item.id + "/notes", { notes });
      showToast("Notes saved");
    } catch (e) {
      showToast(e.message, "danger");
    } finally {
      setSavingNotes(false);
    }
  };

  // ✅ SIMPLE: Direct browser navigation — browser handles everything
  const downloadResume = (id) => {
    const baseURL = api.defaults.baseURL; // /api/v1
    const url = `${baseURL}/admin/applications/${id}/resume`;
    window.open(url, "_blank");
  };

  const badgeClass = (s) => {
    const map = {
      New: "badge-draft",
      Reviewing: "badge-on_hold",
      Shortlisted: "badge-published",
      Rejected: "badge-closed",
      Hired: "badge-published",
    };
    return map[s] || "badge-draft";
  };

  return (
    <div className="admin-applications-root">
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
          .apps-header-title {
            font-size: 1.3rem !important;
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
              className="mb-0 apps-header-title"
              style={{ fontWeight: 900, letterSpacing: "-0.02em", fontSize: "1.55rem" }}
            >
              Applications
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
            Review candidates, update hiring stages, and download resumes
          </p>
        </div>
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
                  placeholder="Search by name or email..."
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
              <option value="New">New</option>
              <option value="Reviewing">Reviewing</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Rejected">Rejected</option>
              <option value="Hired">Hired</option>
            </select>
          </div>
        </div>
      </div>

      <ErrorAlert message={state.error} />

      {state.loading ? (
        <Loader />
      ) : state.items.length === 0 ? (
        <EmptyState
          icon="bi-file-earmark-person"
          title="No applications yet"
          message="Applications will appear here when candidates apply."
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
                    <th>Candidate</th>
                    <th>Job</th>
                    <th>Phone</th>
                    <th style={{ width: 130 }}>Status</th>
                    <th style={{ width: 120 }}>Applied</th>
                    <th style={{ width: 250, textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {state.items.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: "50%",
                              background: "rgba(37,99,235,.1)",
                              color: "#2563EB",
                              fontWeight: 800,
                              fontSize: ".84rem",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            {(a.name || "C").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="fw-bold" style={{ fontSize: ".9rem" }}>
                              {a.name}
                            </div>
                            <div
                              style={{
                                color: "var(--muted)",
                                fontSize: ".75rem",
                              }}
                            >
                              {a.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {a.job_title ? (
                          <span
                            style={{
                              fontSize: ".8rem",
                              fontWeight: 600,
                              color: "var(--text)",
                              background: "var(--bg-alt)",
                              padding: ".28rem .65rem",
                              borderRadius: 8,
                              border: "1px solid var(--border)",
                              display: "inline-block",
                            }}
                          >
                            {a.job_title}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td style={{ fontSize: ".85rem" }}>{a.phone || "—"}</td>
                      <td>
                        <span className={"badge-status " + badgeClass(a.status)}>
                          {a.status}
                        </span>
                      </td>
                      <td style={{ fontSize: ".8rem", color: "var(--muted)" }}>
                        {new Date(a.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="d-flex gap-1 justify-content-end align-items-center">
                          <button
                            className="btn btn-sm btn-dark-ghost"
                            style={{ padding: ".32rem .65rem", fontSize: ".76rem" }}
                            onClick={() => openDetail(a.id)}
                          >
                            <i className="bi bi-eye me-1" /> View
                          </button>
                          <button
                            className="btn btn-sm"
                            style={{
                              padding: ".32rem .6rem",
                              fontSize: ".76rem",
                              background: "#DBEAFE",
                              color: "#1E40AF",
                              border: 0,
                            }}
                            onClick={() => downloadResume(a.id)}
                            title="Open / Download resume"
                          >
                            <i className="bi bi-download" />
                          </button>
                          <select
                            className="form-select form-select-sm"
                            style={{
                              width: "auto",
                              fontSize: ".76rem",
                              padding: ".28rem .5rem",
                              borderRadius: 8,
                            }}
                            value={a.status}
                            onChange={(e) => changeStatus(a.id, e.target.value)}
                          >
                            <option value="New">New</option>
                            <option value="Reviewing">Reviewing</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Hired">Hired</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ═══ MOBILE COMPACT CARD VIEW ═══ */}
          <div className="d-md-none d-flex flex-column gap-2">
            {state.items.map((a) => (
              <div
                key={a.id}
                className="card-clean p-3"
                style={{ borderRadius: 14 }}
              >
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <div className="d-flex align-items-center gap-2" style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: "50%",
                        background: "rgba(37,99,235,.1)",
                        color: "#2563EB",
                        fontWeight: 800,
                        fontSize: ".88rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {(a.name || "C").charAt(0).toUpperCase()}
                    </div>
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
                        {a.name}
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
                        {a.email}
                      </div>
                    </div>
                  </div>

                  <span
                    className={"badge-status " + badgeClass(a.status)}
                    style={{ flexShrink: 0, fontSize: ".68rem" }}
                  >
                    {a.status}
                  </span>
                </div>

                {/* Role & Meta */}
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-2">
                  {a.job_title && (
                    <span
                      style={{
                        fontSize: ".7rem",
                        fontWeight: 600,
                        color: "var(--text)",
                        background: "var(--bg-alt)",
                        padding: ".2rem .55rem",
                        borderRadius: 6,
                        border: "1px solid var(--border)",
                      }}
                    >
                      {a.job_title}
                    </span>
                  )}
                  <span style={{ fontSize: ".7rem", color: "var(--muted)" }}>
                    {a.phone ? `${a.phone} • ` : ""}
                    {new Date(a.created_at).toLocaleDateString()}
                  </span>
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
                    onClick={() => openDetail(a.id)}
                  >
                    <i className="bi bi-eye me-1" /> View
                  </button>

                  <button
                    className="btn btn-sm"
                    style={{
                      padding: ".3rem .7rem",
                      fontSize: ".76rem",
                      background: "#DBEAFE",
                      color: "#1E40AF",
                      border: 0,
                      fontWeight: 600,
                    }}
                    onClick={() => downloadResume(a.id)}
                    title="Open / Download resume"
                  >
                    <i className="bi bi-download me-1" /> CV
                  </button>

                  <select
                    className="form-select form-select-sm"
                    style={{
                      width: "auto",
                      fontSize: ".74rem",
                      padding: ".28rem .5rem",
                      borderRadius: 8,
                    }}
                    value={a.status}
                    onChange={(e) => changeStatus(a.id, e.target.value)}
                  >
                    <option value="New">New</option>
                    <option value="Reviewing">Reviewing</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Hired">Hired</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          {state.totalPages > 1 && (
            <nav className="mt-4 d-flex justify-content-center">
              <ul className="pagination">
                {Array.from({ length: state.totalPages }, (_, i) => i + 1).map(
                  (n) => (
                    <li
                      key={n}
                      className={
                        "page-item " + (n === state.page ? "active" : "")
                      }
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

      <Modal
        open={detail.open}
        title="Application Details"
        onClose={() => setDetail({ open: false, item: null })}
        size="lg"
        footer={
          <>
            <button
              className="btn btn-dark-ghost"
              onClick={() => setDetail({ open: false, item: null })}
            >
              Close
            </button>
            <button
              className="btn btn-lime"
              onClick={() => downloadResume(detail.item?.id)}
            >
              <i className="bi bi-download me-1" /> Open / Download Resume
            </button>
          </>
        }
      >
        {detail.item && (
          <div>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Name</label>
                <div>{detail.item.name}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email</label>
                <div>
                  <a href={`mailto:${detail.item.email}`}>{detail.item.email}</a>
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <div>{detail.item.phone}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Applied For</label>
                <div>{detail.item.job_title || "—"}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Applied On</label>
                <div>{new Date(detail.item.created_at).toLocaleString()}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">
                  Current Status
                </label>
                <div>
                  <select
                    className="form-select form-select-sm"
                    value={detail.item.status}
                    onChange={(e) =>
                      changeStatus(detail.item.id, e.target.value)
                    }
                    style={{ maxWidth: 200 }}
                  >
                    <option value="New">New</option>
                    <option value="Reviewing">Reviewing</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Hired">Hired</option>
                  </select>
                </div>
              </div>
            </div>

            <hr />

            <label className="form-label small fw-semibold">Notes</label>
            <textarea
              className="form-control"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add internal notes about this candidate..."
            />
            <div className="mt-2">
              <button
                className="btn btn-lime btn-sm"
                onClick={saveNotes}
                disabled={savingNotes}
              >
                {savingNotes ? "Saving..." : "Save Notes"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}