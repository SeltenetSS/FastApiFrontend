

import React, { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext.jsx";

export default function NewOrderModal({ isOpen, onClose }) {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]); 
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
    }
  }, [isOpen]);

  async function fetchProducts() {
    try {
      const res = await api.get("/api/products");
      setProducts(res.data || []);
    } catch (err) {
      console.error("Failed to load products", err);
    }
  }

  function updateQty(productId, delta) {
    setSelectedItems((prev) => {
      const exist = prev.find((i) => i.product_id === productId);
      if (!exist && delta > 0) {
        return [...prev, { product_id: productId, qty: 1 }];
      }
      if (exist) {
        const newQty = exist.qty + delta;
        if (newQty <= 0) {
          return prev.filter((i) => i.product_id !== productId);
        }
        return prev.map((i) =>
          i.product_id === productId ? { ...i, qty: newQty } : i
        );
      }
      return prev;
    });
  }

  async function handleCreateOrder() {
    if (!user?.id) {
      alert("You must be logged in as a customer");
      return;
    }

    if (selectedItems.length === 0) {
      alert("No products selected");
      return;
    }

    try {
      setLoading(true);
      await api.post("/api/orders", {
        customer_id: user.id,
        items: selectedItems,
      });
      alert("✅ Order Created!");
      onClose();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to create order");
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <h2>Create New Order</h2>

        <div className="product-list">
          {products.map((p) => {
            const item = selectedItems.find((i) => i.product_id === p.id);
            const qty = item?.qty || 0;
            return (
              <div key={p.id} className="product-row">
                <span>{p.name}</span>
                <div className="qty-controls">
                  <button onClick={() => updateQty(p.id, -1)}>-</button>
                  <span>{qty}</span>
                  <button onClick={() => updateQty(p.id, 1)}>+</button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-actions">
          <button onClick={onClose} className="btn cancel">Cancel</button>
          <button
            onClick={handleCreateOrder}
            className="btn primary"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
