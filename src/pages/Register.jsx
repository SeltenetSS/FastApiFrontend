import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register as registerReq } from "../services/AuthService";
import "./../styles/Register.css";

export default function Register() {
  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await registerReq({ full_name, email, password, is_admin: isAdmin });
     
      navigate("/login", { replace: true });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || "Register alınmadı");
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Register</h2>
        {error && <div className="auth-error">{error}</div>}
        <label>Full name</label>
        <input value={full_name} onChange={(e) => setFullName(e.target.value)} required />
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <label>
          <input type="checkbox" checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} /> Register as admin
        </label>
        <button type="submit">Register</button>
        <p>
          Hesabın varsa? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
