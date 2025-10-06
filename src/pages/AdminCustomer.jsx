import React, { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/AdminCustomer.css";

const emptyCustomer = {
  id: null,
  full_name: "",
  email: "",
  phone: "",
};

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

 
  const [qName, setQName] = useState("");
  const [qEmail, setQEmail] = useState("");


  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); 
  const [form, setForm] = useState(emptyCustomer);


  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [msg, setMsg] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (qName) params.full_name = qName;
      if (qEmail) params.email = qEmail;

      const res = await api.get("/api/customers", { params });
      setCustomers(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load customers.");
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setModalMode("create");
    setForm(emptyCustomer);
    setIsModalOpen(true);
  }

  function openEditModal(customer) {
    setModalMode("edit");
    setForm({
      id: customer.id,
      full_name: customer.full_name || "",
      email: customer.email || "",
      phone: customer.phone || "",
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setForm(emptyCustomer);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
  
    if (!form.full_name.trim()) return setMsg({ type: "error", text: "Full name is required" });
    if (!form.email.trim()) return setMsg({ type: "error", text: "Email is required" });

    try {
      if (modalMode === "create") {
        const payload = {
          full_name: form.full_name,
          email: form.email,
          phone: form.phone || "",
        };
        await api.post("/api/customers", payload);
        setMsg({ type: "success", text: "Customer created" });
      } else {
        const payload = {
          full_name: form.full_name,
          email: form.email,
          phone: form.phone || "",
        };
        await api.put(`/api/customers/${form.id}`, payload);
        setMsg({ type: "success", text: "Customer updated" });
      }
      closeModal();
      fetchCustomers();
      clearMsgAfter();
    } catch (err) {
      console.error(err);
      setMsg({ type: "error", text: err.response?.data?.detail || "Operation failed" });
      clearMsgAfter();
    }
  }

  function askDelete(customer) {
    setDeleteTarget(customer);
    setIsDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/customers/${deleteTarget.id}`);
      setMsg({ type: "success", text: "Customer deleted" });
      setIsDeleteOpen(false);
      setDeleteTarget(null);
      fetchCustomers();
      clearMsgAfter();
    } catch (err) {
      console.error(err);
      setMsg({ type: "error", text: "Failed to delete" });
      clearMsgAfter();
    }
  }

  function clearMsgAfter(timeout = 3000) {
    setTimeout(() => setMsg(null), timeout);
  }

  return (
    <div className="admin-dashboard-customers-wrapper">
      <div className="admin-dashboard-customers-header">
        <div>
          <h2 className="admin-dashboard-customers-heading">Customers</h2>
          <p className="admin-dashboard-customers-sub">Manage your customers</p>
        </div>

        <div className="admin-dashboard-customers-actions">
          <div className="admin-dashboard-customers-filters">
            <input
              className="admin-dashboard-customers-input"
              placeholder="Search by name..."
              value={qName}
              onChange={(e) => setQName(e.target.value)}
            />
            <input
              className="admin-dashboard-customers-input"
              placeholder="Search by email..."
              value={qEmail}
              onChange={(e) => setQEmail(e.target.value)}
            />
            <button
              className="admin-dashboard-customers-filter-btn"
              onClick={() => fetchCustomers()}
            >
              Filter
            </button>
            <button
              className="admin-dashboard-customers-clear-btn"
              onClick={() => {
                setQName("");
                setQEmail("");
                fetchCustomers();
              }}
            >
              Clear
            </button>
          </div>

          <button className="admin-dashboard-customers-add-btn" onClick={openCreateModal}>
            + Add Customer
          </button>
        </div>
      </div>

      {msg && (
        <div className={`admin-dashboard-customers-msg ${msg.type === "error" ? "error" : "success"}`}>
          {msg.text}
        </div>
      )}

      <div className="admin-dashboard-customers-grid">
        {loading ? (
          <div className="admin-dashboard-customers-empty">Loading...</div>
        ) : customers.length === 0 ? (
          <div className="admin-dashboard-customers-empty">No customers</div>
        ) : (
          customers.map((c) => (
            <div key={c.id} className="admin-dashboard-customers-card">
              <div className="admin-dashboard-customers-card-top">
                <div className="admin-dashboard-customers-card-title">{c.full_name}</div>
                <div className="admin-dashboard-customers-card-id">#{c.id}</div>
              </div>

              <div className="admin-dashboard-customers-card-body">
                <div className="admin-dashboard-customers-email">{c.email}</div>
                <div className="admin-dashboard-customers-phone">{c.phone || "-"}</div>
              </div>

              <div className="admin-dashboard-customers-card-footer">
                <button
                  className="admin-dashboard-customers-edit-btn"
                  onClick={() => openEditModal(c)}
                >
                  Edit
                </button>
                <button
                  className="admin-dashboard-customers-delete-btn"
                  onClick={() => askDelete(c)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

     
      {isModalOpen && (
        <div className="admin-dashboard-customers-modal-backdrop" onMouseDown={closeModal}>
          <div className="admin-dashboard-customers-modal" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="admin-dashboard-customers-modal-title">
              {modalMode === "create" ? "Add Customer" : "Edit Customer"}
            </h3>
            <form className="admin-dashboard-customers-form" onSubmit={handleSubmit}>
              <label className="admin-dashboard-customers-label">Full name</label>
              <input
                name="full_name"
                className="admin-dashboard-customers-field"
                value={form.full_name}
                onChange={handleChange}
                required
              />

              <label className="admin-dashboard-customers-label">Email</label>
              <input
                name="email"
                className="admin-dashboard-customers-field"
                value={form.email}
                onChange={handleChange}
                type="email"
                required
              />

              <label className="admin-dashboard-customers-label">Phone</label>
              <input
                name="phone"
                className="admin-dashboard-customers-field"
                value={form.phone}
                onChange={handleChange}
                placeholder="+994501234567"
              />

              <div className="admin-dashboard-customers-form-actions">
                <button type="button" className="admin-dashboard-customers-cancel-btn" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-dashboard-customers-save-btn">
                  {modalMode === "create" ? "Create" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {isDeleteOpen && (
        <div className="admin-dashboard-customers-modal-backdrop" onMouseDown={() => setIsDeleteOpen(false)}>
          <div className="admin-dashboard-customers-modal" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="admin-dashboard-customers-modal-title">Delete Customer</h3>
            <p>Are you sure you want to delete <strong>{deleteTarget?.full_name}</strong>?</p>
            <div className="admin-dashboard-customers-form-actions">
              <button className="admin-dashboard-customers-cancel-btn" onClick={() => setIsDeleteOpen(false)}>Cancel</button>
              <button className="admin-dashboard-customers-delete-confirm-btn" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
