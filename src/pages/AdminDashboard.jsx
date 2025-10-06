

import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminDashboard.css";
import { AuthContext } from "../context/AuthContext.jsx";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };


  const { logout } = useContext(AuthContext);

const confirmLogout = () => {
  if (window.confirm("Are you sure you want to logout?")) {
    logout(); 
    navigate("/login");
  }
};

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const modules = [
    { title: "Products", description: "Manage all products", link: "/admin/products" },
    { title: "Customers", description: "View and manage customers", link: "/admin/customers" },
    { title: "Orders", description: "Track and update orders", link: "/admin/orders" },
    { title: "Reports", description: "Generate performance reports", link: "/admin/reports" },
  ];

  return (
    <div className="admin-dashboard-container">
      <div className="admin-dashboard-header">
        <h1 className="admin-dashboard-title">Admin Dashboard</h1>
        <button className="admin-dashboard-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="admin-dashboard-grid">
        {modules.map((mod, index) => (
          <div
            key={index}
            className="admin-dashboard-card"
            onClick={() => navigate(mod.link)}
          >
            <h2 className="admin-dashboard-card-title">{mod.title}</h2>
            <p className="admin-dashboard-card-text">{mod.description}</p>
          </div>
        ))}
      </div>

      {showLogoutConfirm && (
        <div className="admin-dashboard-modal">
          <div className="admin-dashboard-modal-content">
            <p>Are you sure you want to logout?</p>
            <div className="admin-dashboard-modal-actions">
              <button className="confirm-btn" onClick={confirmLogout}>Yes, Logout</button>
              <button className="cancel-btn" onClick={cancelLogout}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
