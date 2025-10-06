

import React, { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/UserProducts.css";

export default function UserProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/products");
      setProducts(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  }

  function formatPrice(n) {
    return `${Number(n).toFixed(2)} ₼`;
  }

  return (
    <div className="up-page">
      <h2 className="up-title">Available Products</h2>

      {loading ? (
        <div className="up-loading">Loading...</div>
      ) : error ? (
        <div className="up-error">{error}</div>
      ) : (
        <div className="up-grid">
          {products.map((p) => (
            <div key={p.id} className="up-card">
              {p.image_url ? (
                <img
                  src={`${api.defaults.baseURL}${p.image_url}`}
                  alt={p.name}
                  className="up-img"
                />
              ) : (
                <div className="up-noimg">No Image</div>
              )}

              <div className="up-info">
                <div className="up-name">{p.name}</div>
                <div className="up-meta">
                  <span className="up-price">{formatPrice(p.price)}</span>
                  <span
                    className={`up-stock ${p.qty_in_stock === 0 ? "zero" : "ok"}`}
                  >
                    Stock: {p.qty_in_stock}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
