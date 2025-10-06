
import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import AdminProduct from "./pages/AdminProduct";   
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthContext } from "./context/AuthContext.jsx";
import AdminCustomer from "./pages/AdminCustomer.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminReports from "./pages/AdminReports.jsx";

import UserProducts from "./pages/UserProducts.jsx";
import UserOrders from "./pages/UserOrders.jsx";

export default function App() {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      

      
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/products"
        element={
          <ProtectedRoute requireAdmin>
            <AdminProduct />
          </ProtectedRoute>
        }
      />
<Route
  path="/admin/customers"
  element={
    <ProtectedRoute requireAdmin>
      <AdminCustomer />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/orders"
  element={
    <ProtectedRoute requireAdmin>
      <AdminOrders />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/reports"
  element={
    <ProtectedRoute requireAdmin>
      <AdminReports />
    </ProtectedRoute>
  }
/>


<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <UserDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/user/orders"
  element={
    <ProtectedRoute>
      <UserOrders />
    </ProtectedRoute>
  }
/>

<Route
  path="/user/products"
  element={
    <ProtectedRoute>
      <UserProducts />
    </ProtectedRoute>
  }
/>


    
      <Route
        path="/"
        element={
          user ? (
            user.is_admin ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

    
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
