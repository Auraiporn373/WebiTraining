import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/Login_api";   // ✅ import function../services/api
import "./Login.css";

export default function Login({ setAuthenticated }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const data = await loginUser(username, password);
      console.log("✅ Login success:", data);

      // เก็บสถานะว่า login แล้ว
      setAuthenticated(true);

      // เก็บ user ลง localStorage
      localStorage.setItem("user", JSON.stringify(data));

      // ไปหน้า main
      navigate("/pageMain");
    } catch (err) {
      console.error("❌ Login error:", err.message);
      setError(err.message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-logo">
          <h1>iTraining System</h1>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="login-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
