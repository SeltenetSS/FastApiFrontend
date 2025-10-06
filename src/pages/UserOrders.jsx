import React, { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "../styles/UserOrders.css";

export default function UserOrders() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const res = await api.get("/api/orders", {
        params: { customer_id: user?.id },
      });
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

 async function cancelOrder(id) {
  if (!window.confirm("Bu order'i ləğv etmək istəyirsiniz?")) return;
  try {
    await api.put(`/api/orders/${id}/status`, { status: "CANCELED" });
    fetchOrders();
  } catch (err) {
    console.error(err);
    alert("Ləğv etmək alınmadı.");
  }
}


  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getStatusColor(status) {
    switch (status) {
      case "NEW":
        return "blue";
      case "PAID":
        return "green";
      case "SHIPPED":
        return "orange";
      case "CANCELED":
        return "gray";
      default:
        return "black";
    }
  }

  return (
    <div className="user-orders-page">
      <h2>My Orders</h2>
      {loading && <p>Loading...</p>}

      <div className="orders-list">
        {orders.map((order) => (
          <div className="order-card" key={order.id}>
            <div className="order-info">
              <div><strong>Order ID:</strong> #{order.id}</div>
              <div><strong>Total:</strong> {order.total} ₼</div>
              <div><strong>Date:</strong> {formatDate(order.created_at)}</div>
              <div>
                <strong>Status: </strong>
                <span style={{ color: getStatusColor(order.status) }}>
                  {order.status}
                </span>
              </div>
            </div>

            <div className="order-actions">
              {order.status !== "CANCELED" && order.status !== "SHIPPED" && (
                <button onClick={() => cancelOrder(order.id)} className="cancel-btn">
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}

        {orders.length === 0 && !loading && <p>No orders found.</p>}
      </div>
    </div>
  );
}
