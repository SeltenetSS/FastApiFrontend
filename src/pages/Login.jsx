import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login as loginReq } from "../services/AuthService";
import { AuthContext } from "../context/AuthContext";
import "./../styles/Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await loginReq({ email, password });
      
      const access_token = data.access_token || data.token || data.accessToken;
      const user = data.user;
      if (!access_token || !user) {
        setError("Serverdən gözlənilməz cavab gəldi.");
        return;
      }
      login(access_token, user);
     
      if (user.is_admin) navigate("/admin", { replace: true });
      else navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || "Login alınmadı");
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Login</h2>
        {error && <div className="auth-error">{error}</div>}
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
        <p>
          Hesabın yoxdursa? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}
