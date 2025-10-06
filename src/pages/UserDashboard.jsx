


import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaShoppingCart, FaPlusCircle, FaBoxes, FaSignOutAlt } from "react-icons/fa";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext.jsx";
import "../styles/UserDashboard.css";


import NewOrderModal from "../pages/NewOrderModal.jsx";

export default function UserDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [ordersCount, setOrdersCount] = useState(null);
  const [productsCount, setProductsCount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [error, setError] = useState("");


  const [showNewOrderModal, setShowNewOrderModal] = useState(false);

  useEffect(() => {
    fetchCounts();
  }, [user]);

  async function fetchCounts() {
    setLoading(true);
    setError("");
    try {
      const pRes = await api.get("/api/products", { params: { limit: 1 } });
      setProductsCount(Array.isArray(pRes.data) ? pRes.data.length : null);

      const params = {};
      if (user?.id) params.customer_id = user.id;

      const oRes = await api.get("/api/orders", { params });
      let myOrders = oRes.data || [];

      if (params.customer_id == null && Array.isArray(myOrders) && user?.email) {
        myOrders = myOrders.filter((o) => o.customer?.email === user.email);
      }

      setOrdersCount(Array.isArray(myOrders) ? myOrders.length : null);
    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  function goTo(path) {
    navigate(path);
  }

  function handleLogoutClick() {
    setShowLogoutConfirm(true);
  }

  function cancelLogout() {
    setShowLogoutConfirm(false);
  }

  function confirmLogout() {
    logout?.();
    navigate("/login", { replace: true });
  }

  return (
    <div className="udg-page">
      <header className="udg-header">
        <div>
          <h1 className="udg-title">Welcome{user?.full_name ? `, ${user.full_name}` : ""}</h1>
          <p className="udg-sub">User dashboard — quick actions and stats</p>
        </div>

        <div className="udg-header-actions">
          <button className="udg-logout-pill" onClick={handleLogoutClick}>
            <FaSignOutAlt size={16} style={{ marginRight: 8 }} />
            Logout
          </button>
        </div>
      </header>

      {error && <div className="udg-error">{error}</div>}

      <main className="udg-grid">
        <article className="udg-card" onClick={() => goTo("/user/orders")} role="button" tabIndex={0}>
          <div className="udg-card-icon"><FaShoppingCart size={28} /></div>
          <div className="udg-card-body">
            <div className="udg-card-title">My Orders</div>
            <div className="udg-card-sub">View and manage your orders</div>
          </div>
          <div className="udg-card-meta">
            <div className="udg-card-number">{loading ? "…" : (ordersCount ?? "-")}</div>
            <div className="udg-card-label">orders</div>
          </div>
        </article>

       
        <article className="udg-card" onClick={() => setShowNewOrderModal(true)} role="button" tabIndex={0}>
          <div className="udg-card-icon"><FaPlusCircle size={28} /></div>
          <div className="udg-card-body">
            <div className="udg-card-title">New Order</div>
            <div className="udg-card-sub">Select products and checkout</div>
          </div>
          <div className="udg-card-meta">
            <div className="udg-card-number">—</div>
            <div className="udg-card-label">create</div>
          </div>
        </article>

        <article className="udg-card" onClick={() => goTo("/user/products")} role="button" tabIndex={0}>
          <div className="udg-card-icon"><FaBoxes size={28} /></div>
          <div className="udg-card-body">
            <div className="udg-card-title">Products</div>
            <div className="udg-card-sub">Browse available products</div>
          </div>
          <div className="udg-card-meta">
            <div className="udg-card-number">{loading ? "…" : (productsCount ?? "-")}</div>
            <div className="udg-card-label">items</div>
          </div>
        </article>
      </main>

 
      {showNewOrderModal && (
        <NewOrderModal
          isOpen={showNewOrderModal}
          onClose={() => setShowNewOrderModal(false)}
        />
      )}


      {showLogoutConfirm && (
        <div className="udg-modal-backdrop" onMouseDown={cancelLogout}>
          <div className="udg-modal" onMouseDown={(e) => e.stopPropagation()}>
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to logout?</p>
            <div className="udg-modal-actions">
              <button className="udg-btn udg-btn-ghost" onClick={cancelLogout}>Cancel</button>
              <button className="udg-btn udg-btn-danger" onClick={confirmLogout}>Yes, Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
