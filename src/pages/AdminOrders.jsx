import React, { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/AdminOrders.css";

const STATUS_OPTIONS = ["NEW", "PAID", "SHIPPED", "CANCELED"];

function formatCurrency(n) {
  const num = Number(n);
  if (isNaN(num)) return "-";
  return `${num.toFixed(2)} ₼`;
}

function formatDateIso(ts) {
  if (!ts) return "-";
  const d = new Date(ts);
  const YYYY = d.getFullYear();
  const MM = String(d.getMonth() + 1).padStart(2, "0");
  const DD = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${YYYY}-${MM}-${DD} ${hh}:${mm}`;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null); 
  
  const [pendingStatuses, setPendingStatuses] = useState({});

  
  const [viewOrder, setViewOrder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const res = await api.get("/api/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.error(err);
      setMsg({ type: "error", text: "Failed to load orders." });
      clearMsgAfter();
    } finally {
      setLoading(false);
    }
  }

  function handleStatusChange(orderId, newStatus) {
    setPendingStatuses((prev) => ({ ...prev, [orderId]: newStatus }));
  }

  async function saveStatus(order) {
    const newStatus = pendingStatuses[order.id];
    if (!newStatus || newStatus === order.status) {
      setMsg({ type: "error", text: "No status change to save." });
      clearMsgAfter();
      return;
    }
    try {
      await api.put(`/api/orders/${order.id}/status`, null, {
        params: { status: newStatus },
      });
      setMsg({ type: "success", text: "Status updated." });
     
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o)));
      
      setPendingStatuses((prev) => {
        const copy = { ...prev };
        delete copy[order.id];
        return copy;
      });
      clearMsgAfter();
    } catch (err) {
      console.error(err);
      setMsg({ type: "error", text: err.response?.data?.detail || "Failed to update status." });
      clearMsgAfter();
    }
  }

  function openView(order) {
    setViewOrder(order);
  }

  function closeView() {
    setViewOrder(null);
  }

  function askDelete(order) {
    setDeleteTarget(order);
    setIsDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/orders/${deleteTarget.id}`);
      setMsg({ type: "success", text: "Order deleted." });
      setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      setIsDeleteOpen(false);
      setDeleteTarget(null);
      clearMsgAfter();
    } catch (err) {
      console.error(err);
      setMsg({ type: "error", text: "Failed to delete order." });
      clearMsgAfter();
    }
  }

  function clearMsgAfter(timeout = 3000) {
    setTimeout(() => setMsg(null), timeout);
  }

  return (
    <div className="admin-dashboard-orders-wrapper">
      <div className="admin-dashboard-orders-header">
        <div>
          <h2 className="admin-dashboard-orders-heading">Orders</h2>
          <p className="admin-dashboard-orders-sub">Orders overview</p>
        </div>

        <div className="admin-dashboard-orders-actions">
          <button
            className="admin-dashboard-orders-refresh-btn"
            onClick={() => fetchOrders()}
            title="Refresh"
          >
            Refresh
          </button>
        </div>
      </div>

      {msg && <div className={`admin-dashboard-orders-msg ${msg.type}`}>{msg.text}</div>}

      <div className="admin-dashboard-orders-grid">
        {loading ? (
          <div className="admin-dashboard-orders-empty">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="admin-dashboard-orders-empty">No orders</div>
        ) : (
          orders.map((order) => {
            const pending = pendingStatuses[order.id];
            const currentStatus = pending ?? order.status;

            return (
              <div key={order.id} className="admin-dashboard-orders-card">
                <div className="admin-dashboard-orders-card-top">
                  <div className="admin-dashboard-orders-id">#{order.id}</div>

                  <div className="admin-dashboard-orders-top-right">
                    <select
                      className="admin-dashboard-orders-status-select"
                      value={currentStatus}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <button
                      className="admin-dashboard-orders-save-btn"
                      onClick={() => saveStatus(order)}
                      disabled={!pending || pending === order.status}
                      title="Save status"
                    >
                      Save
                    </button>
                  </div>
                </div>

                <div className="admin-dashboard-orders-card-body">
                  <div className="admin-dashboard-orders-customer">{order.customer?.full_name || "-"}</div>
                  <div className="admin-dashboard-orders-total">{formatCurrency(order.total)}</div>
                </div>

                <div className="admin-dashboard-orders-card-meta">
                  <div className="admin-dashboard-orders-created">{formatDateIso(order.created_at)}</div>
                </div>

                <div className="admin-dashboard-orders-card-footer">
                  <button className="admin-dashboard-orders-view-btn" onClick={() => openView(order)}>
                    View
                  </button>
                  <button
                    className="admin-dashboard-orders-delete-btn"
                    onClick={() => askDelete(order)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    
      {viewOrder && (
        <div className="admin-dashboard-orders-modal-backdrop" onMouseDown={closeView}>
          <div className="admin-dashboard-orders-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="admin-dashboard-orders-modal-header">
              <h3>Order #{viewOrder.id}</h3>
              <div className="admin-dashboard-orders-modal-status">{viewOrder.status}</div>
            </div>

            <div className="admin-dashboard-orders-modal-body">
              <div className="admin-dashboard-orders-modal-row">
                <div className="label">Customer</div>
                <div className="value">{viewOrder.customer?.full_name || "-"}</div>
              </div>

              <div className="admin-dashboard-orders-modal-row">
                <div className="label">Total</div>
                <div className="value">{formatCurrency(viewOrder.total)}</div>
              </div>

              <div className="admin-dashboard-orders-modal-row">
                <div className="label">Created At</div>
                <div className="value">{formatDateIso(viewOrder.created_at)}</div>
              </div>

              <div className="admin-dashboard-orders-modal-row">
                <div className="label">Status</div>
                <div className="value">{viewOrder.status}</div>
              </div>

              <p className="admin-dashboard-orders-note">Items are not shown in this view.</p>
            </div>

            <div className="admin-dashboard-orders-modal-actions">
              <button className="admin-dashboard-orders-modal-close" onClick={closeView}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteOpen && (
        <div className="admin-dashboard-orders-modal-backdrop" onMouseDown={() => setIsDeleteOpen(false)}>
          <div className="admin-dashboard-orders-modal" onMouseDown={(e) => e.stopPropagation()}>
            <h3>Delete Order</h3>
            <p>Are you sure you want to delete order <strong>#{deleteTarget?.id}</strong>?</p>
            <div className="admin-dashboard-orders-form-actions">
              <button className="admin-dashboard-orders-cancel-btn" onClick={() => setIsDeleteOpen(false)}>Cancel</button>
              <button className="admin-dashboard-orders-delete-confirm-btn" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
