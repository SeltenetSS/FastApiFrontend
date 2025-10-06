// import React, { useEffect, useState } from "react";
// import api from "../services/api";
// import "../styles/AdminProduct.css";

// const emptyProduct = {
//   id: null,
//   name: "",
//   price: "",
//   qty_in_stock: "",
// };

// export default function AdminProduct() {
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");


//   const [q, setQ] = useState("");
//   const [minPrice, setMinPrice] = useState("");
//   const [maxPrice, setMaxPrice] = useState("");

//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [modalMode, setModalMode] = useState("create"); 
//   const [form, setForm] = useState(emptyProduct);


//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [isDeleteOpen, setIsDeleteOpen] = useState(false);


//   const [msg, setMsg] = useState(null);

//   useEffect(() => {
//     fetchProducts();
//   }, []);

//   async function fetchProducts() {
//     setLoading(true);
//     setError("");
//     try {
     
//       const params = {};
//       if (q) params.name = q;
//       if (minPrice) params.min_price = minPrice;
//       if (maxPrice) params.max_price = maxPrice;

//       const res = await api.get("/api/products", { params });
//       setProducts(res.data || []);
//     } catch (err) {
//       console.error(err);
//       setError("Failed to load products.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   function openCreateModal() {
//     setModalMode("create");
//     setForm(emptyProduct);
//     setIsModalOpen(true);
//   }

//   function openEditModal(product) {
//     setModalMode("edit");
//     setForm({
//       id: product.id,
//       name: product.name || "",
     
//       price: product.price ?? "",
//       qty_in_stock: product.qty_in_stock ?? "",
//     });
//     setIsModalOpen(true);
//   }

//   function closeModal() {
//     setIsModalOpen(false);
//     setForm(emptyProduct);
//   }

//   function handleChange(e) {
//     const { name, value } = e.target;
//     setForm((prev) => ({ ...prev, [name]: value }));
//   }

//   async function handleSubmit(e) {
//     e.preventDefault();
   
//     if (!form.name.trim()) return setMsg({ type: "error", text: "Name is required" });
    
//     if (form.price === "" || isNaN(Number(form.price))) return setMsg({ type: "error", text: "Valid price is required" });
//     if (form.qty_in_stock === "" || isNaN(Number(form.qty_in_stock))) return setMsg({ type: "error", text: "Valid quantity is required" });

//     try {
//       if (modalMode === "create") {
//         const payload = {
//           name: form.name,
//           sku: form.sku,
//           price: Number(form.price),
//           qty_in_stock: Number(form.qty_in_stock),
//         };
//         await api.post("/api/products", payload);
//         setMsg({ type: "success", text: "Product created" });
//       } else {
//         const payload = {
//           name: form.name,
       
//           price: Number(form.price),
//           qty_in_stock: Number(form.qty_in_stock),
//         };
//         await api.put(`/api/products/${form.id}`, payload);
//         setMsg({ type: "success", text: "Product updated" });
//       }
//       closeModal();
//       fetchProducts();
//       clearMsgAfter();
//     } catch (err) {
//       console.error(err);
//       setMsg({ type: "error", text: err.response?.data?.detail || "Operation failed" });
//       clearMsgAfter();
//     }
//   }

//   function askDelete(product) {
//     setDeleteTarget(product);
//     setIsDeleteOpen(true);
//   }

//   async function confirmDelete() {
//     if (!deleteTarget) return;
//     try {
//       await api.delete(`/api/products/${deleteTarget.id}`);
//       setMsg({ type: "success", text: "Product deleted" });
//       setIsDeleteOpen(false);
//       setDeleteTarget(null);
//       fetchProducts();
//       clearMsgAfter();
//     } catch (err) {
//       console.error(err);
//       setMsg({ type: "error", text: "Failed to delete" });
//       clearMsgAfter();
//     }
//   }

//   function clearMsgAfter(timeout = 3000) {
//     setTimeout(() => setMsg(null), timeout);
//   }

//   function priceToDisplay(p) {
//     if (p === null || p === undefined || p === "") return "-";
  
//     const n = Number(p);
//     if (isNaN(n)) return "-";
//     return `${n.toFixed(2)} AZN`;
//   }

//   return (
//     <div className="admin-dashboard-products-wrapper">
//       <div className="admin-dashboard-products-header">
//         <div>
//           <h2 className="admin-dashboard-products-heading">Products</h2>
//           <p className="admin-dashboard-products-sub">Manage product catalogue</p>
//         </div>

//         <div className="admin-dashboard-products-actions">
//           <div className="admin-dashboard-products-filters">
//             <input
//               className="admin-dashboard-products-input"
//               placeholder="Search by name..."
//               value={q}
//               onChange={(e) => setQ(e.target.value)}
//             />
//             <input
//               className="admin-dashboard-products-input small"
//               placeholder="Min price (AZN)"
//               value={minPrice}
//               onChange={(e) => setMinPrice(e.target.value)}
//             />
//             <input
//               className="admin-dashboard-products-input small"
//               placeholder="Max price (AZN)"
//               value={maxPrice}
//               onChange={(e) => setMaxPrice(e.target.value)}
//             />
//             <button
//               className="admin-dashboard-products-filter-btn"
//               onClick={() => fetchProducts()}
//             >
//               Filter
//             </button>
//             <button
//               className="admin-dashboard-products-clear-btn"
//               onClick={() => {
//                 setQ("");
//                 setMinPrice("");
//                 setMaxPrice("");
//                 fetchProducts();
//               }}
//             >
//               Clear
//             </button>
//           </div>

//           <button className="admin-dashboard-products-add-btn" onClick={openCreateModal}>
//             + Add Product
//           </button>
//         </div>
//       </div>

//       {msg && (
//         <div
//           className={`admin-dashboard-products-msg ${msg.type === "error" ? "error" : "success"}`}
//         >
//           {msg.text}
//         </div>
//       )}

//       <div className="admin-dashboard-products-grid">
//         {loading ? (
//           <div className="admin-dashboard-products-empty">Loading...</div>
//         ) : products.length === 0 ? (
//           <div className="admin-dashboard-products-empty">No products</div>
//         ) : (
//           products.map((p) => (
//             <div key={p.id} className="admin-dashboard-products-card">
//               <div className="admin-dashboard-products-card-top">
//                 <div className="admin-dashboard-products-card-title">{p.name}</div>
//                 <div className="admin-dashboard-products-card-sku">{p.sku}</div>
//               </div>

//               <div className="admin-dashboard-products-card-body">
//                 <div className="admin-dashboard-products-price">{priceToDisplay(p.price)}</div>
//                 <div className="admin-dashboard-products-stock">Stock: {p.qty_in_stock}</div>
//               </div>

//               <div className="admin-dashboard-products-card-footer">
//                 <button
//                   className="admin-dashboard-products-edit-btn"
//                   onClick={() => openEditModal(p)}
//                 >
//                   Edit
//                 </button>
//                 <button
//                   className="admin-dashboard-products-delete-btn"
//                   onClick={() => askDelete(p)}
//                 >
//                   Delete
//                 </button>
//               </div>
//             </div>
//           ))
//         )}
//       </div>

     
//       {isModalOpen && (
//         <div className="admin-dashboard-products-modal-backdrop" onMouseDown={closeModal}>
//           <div className="admin-dashboard-products-modal" onMouseDown={(e) => e.stopPropagation()}>
//             <h3 className="admin-dashboard-products-modal-title">
//               {modalMode === "create" ? "Add Product" : "Edit Product"}
//             </h3>
//             <form className="admin-dashboard-products-form" onSubmit={handleSubmit}>
//               <label className="admin-dashboard-products-label">Name</label>
//               <input
//                 name="name"
//                 className="admin-dashboard-products-field"
//                 value={form.name}
//                 onChange={handleChange}
//                 required
//               />

//               <label className="admin-dashboard-products-label">Price (AZN)</label>
//               <div className="admin-dashboard-products-price-input-wrap">
//                 <input
//                   name="price"
//                   className="admin-dashboard-products-field"
//                   value={form.price}
//                   onChange={handleChange}
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   required
//                 />
//                 <span className="admin-dashboard-products-price-suffix">AZN</span>
//               </div>

//               <label className="admin-dashboard-products-label">Quantity in stock</label>
//               <input
//                 name="qty_in_stock"
//                 className="admin-dashboard-products-field"
//                 value={form.qty_in_stock}
//                 onChange={handleChange}
//                 type="number"
//                 min="0"
//                 required
//               />

//               <div className="admin-dashboard-products-form-actions">
//                 <button type="button" className="admin-dashboard-products-cancel-btn" onClick={closeModal}>
//                   Cancel
//                 </button>
//                 <button type="submit" className="admin-dashboard-products-save-btn">
//                   {modalMode === "create" ? "Create" : "Save"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

     
//       {isDeleteOpen && (
//         <div className="admin-dashboard-products-modal-backdrop" onMouseDown={() => setIsDeleteOpen(false)}>
//           <div className="admin-dashboard-products-modal" onMouseDown={(e) => e.stopPropagation()}>
//             <h3 className="admin-dashboard-products-modal-title">Delete Product</h3>
//             <p>Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?</p>
//             <div className="admin-dashboard-products-form-actions">
//               <button className="admin-dashboard-products-cancel-btn" onClick={() => setIsDeleteOpen(false)}>Cancel</button>
//               <button className="admin-dashboard-products-delete-confirm-btn" onClick={confirmDelete}>Delete</button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


import React, { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/AdminProduct.css";

const emptyProduct = {
  id: null,
  name: "",
  price: "",
  qty_in_stock: "",
  image_url: "",
  image_file: null,
};

export default function AdminProduct() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [form, setForm] = useState(emptyProduct);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (q) params.name = q;
      if (minPrice) params.min_price = minPrice;
      if (maxPrice) params.max_price = maxPrice;

      const res = await api.get("/api/products", { params });
      setProducts(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setModalMode("create");
    setForm(emptyProduct);
    setIsModalOpen(true);
  }

  function openEditModal(product) {
    setModalMode("edit");
    setForm({
      id: product.id,
      name: product.name || "",
      price: product.price ?? "",
      qty_in_stock: product.qty_in_stock ?? "",
      image_url: product.image_url || "",
      image_file: null,
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setForm(emptyProduct);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    setForm((prev) => ({ ...prev, image_file: file }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) return setMsg({ type: "error", text: "Name is required" });
    if (form.price === "" || isNaN(Number(form.price))) return setMsg({ type: "error", text: "Valid price is required" });
    if (form.qty_in_stock === "" || isNaN(Number(form.qty_in_stock))) return setMsg({ type: "error", text: "Valid quantity is required" });

    try {
      const data = new FormData();
      data.append("name", form.name);
      data.append("price", form.price);
      data.append("qty_in_stock", form.qty_in_stock);
      if (form.image_file) data.append("image", form.image_file);

      if (modalMode === "create") {
        await api.post("/api/products", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMsg({ type: "success", text: "Product created" });
      } else {
        await api.put(`/api/products/${form.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMsg({ type: "success", text: "Product updated" });
      }

      closeModal();
      fetchProducts();
      clearMsgAfter();
    } catch (err) {
      console.error(err);
      setMsg({ type: "error", text: err.response?.data?.detail || "Operation failed" });
      clearMsgAfter();
    }
  }

  function askDelete(product) {
    setDeleteTarget(product);
    setIsDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/products/${deleteTarget.id}`);
      setMsg({ type: "success", text: "Product deleted" });
      setIsDeleteOpen(false);
      setDeleteTarget(null);
      fetchProducts();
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

  function priceToDisplay(p) {
    if (p === null || p === undefined || p === "") return "-";
    const n = Number(p);
    if (isNaN(n)) return "-";
    return `${n.toFixed(2)} AZN`;
  }

  return (
    <div className="admin-dashboard-products-wrapper">
      <div className="admin-dashboard-products-header">
        <div>
          <h2 className="admin-dashboard-products-heading">Products</h2>
          <p className="admin-dashboard-products-sub">Manage product catalogue</p>
        </div>

        <div className="admin-dashboard-products-actions">
          <div className="admin-dashboard-products-filters">
            <input
              className="admin-dashboard-products-input"
              placeholder="Search by name..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <input
              className="admin-dashboard-products-input small"
              placeholder="Min price (AZN)"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <input
              className="admin-dashboard-products-input small"
              placeholder="Max price (AZN)"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
            <button className="admin-dashboard-products-filter-btn" onClick={() => fetchProducts()}>
              Filter
            </button>
            <button
              className="admin-dashboard-products-clear-btn"
              onClick={() => {
                setQ("");
                setMinPrice("");
                setMaxPrice("");
                fetchProducts();
              }}
            >
              Clear
            </button>
          </div>

          <button className="admin-dashboard-products-add-btn" onClick={openCreateModal}>
            + Add Product
          </button>
        </div>
      </div>

      {msg && (
        <div className={`admin-dashboard-products-msg ${msg.type === "error" ? "error" : "success"}`}>
          {msg.text}
        </div>
      )}

      <div className="admin-dashboard-products-grid">
        {loading ? (
          <div className="admin-dashboard-products-empty">Loading...</div>
        ) : products.length === 0 ? (
          <div className="admin-dashboard-products-empty">No products</div>
        ) : (
          products.map((p) => (
            <div key={p.id} className="admin-dashboard-products-card">
              {p.image_url ? (
                <img
                  src={`${api.defaults.baseURL}${p.image_url}`}
                  alt={p.name}
                  className="admin-dashboard-products-card-img"
                />
              ) : (
                <div className="admin-dashboard-products-card-noimg">No Image</div>
              )}

              <div className="admin-dashboard-products-card-title">{p.name}</div>
              <div className="admin-dashboard-products-card-body">
                <div className="admin-dashboard-products-price">{priceToDisplay(p.price)}</div>
                <div className="admin-dashboard-products-stock">Stock: {p.qty_in_stock}</div>
              </div>

              <div className="admin-dashboard-products-card-footer">
                <button className="admin-dashboard-products-edit-btn" onClick={() => openEditModal(p)}>
                  Edit
                </button>
                <button className="admin-dashboard-products-delete-btn" onClick={() => askDelete(p)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="admin-dashboard-products-modal-backdrop" onMouseDown={closeModal}>
          <div className="admin-dashboard-products-modal" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="admin-dashboard-products-modal-title">
              {modalMode === "create" ? "Add Product" : "Edit Product"}
            </h3>
            <form className="admin-dashboard-products-form" onSubmit={handleSubmit}>
              <label className="admin-dashboard-products-label">Name</label>
              <input
                name="name"
                className="admin-dashboard-products-field"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label className="admin-dashboard-products-label">Price (AZN)</label>
              <div className="admin-dashboard-products-price-input-wrap">
                <input
                  name="price"
                  className="admin-dashboard-products-field"
                  value={form.price}
                  onChange={handleChange}
                  type="number"
                  step="0.01"
                  min="0"
                  required
                />
                <span className="admin-dashboard-products-price-suffix">AZN</span>
              </div>

              <label className="admin-dashboard-products-label">Quantity in stock</label>
              <input
                name="qty_in_stock"
                className="admin-dashboard-products-field"
                value={form.qty_in_stock}
                onChange={handleChange}
                type="number"
                min="0"
                required
              />

              <label className="admin-dashboard-products-label">Image</label>
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {form.image_url && (
                <img
                  src={`${api.defaults.baseURL}${form.image_url}`}
                  alt="Preview"
                  className="admin-dashboard-products-preview"
                />
              )}

              <div className="admin-dashboard-products-form-actions">
                <button type="button" className="admin-dashboard-products-cancel-btn" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-dashboard-products-save-btn">
                  {modalMode === "create" ? "Create" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteOpen && (
        <div className="admin-dashboard-products-modal-backdrop" onMouseDown={() => setIsDeleteOpen(false)}>
          <div className="admin-dashboard-products-modal" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="admin-dashboard-products-modal-title">Delete Product</h3>
            <p>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
            </p>
            <div className="admin-dashboard-products-form-actions">
              <button className="admin-dashboard-products-cancel-btn" onClick={() => setIsDeleteOpen(false)}>
                Cancel
              </button>
              <button className="admin-dashboard-products-delete-confirm-btn" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
