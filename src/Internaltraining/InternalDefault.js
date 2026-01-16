import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import "../Internaltraining/InternalDefault.css";

export default function InternalDefault({ setAuthenticated }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    console.log("Logged out");
    setAuthenticated(false);
    navigate("/login");
  };

  return (
    <div className="internal-container">
      <Navbar username="สมหญิง" onLogout={handleLogout} isAdmin={true} />
      <main className="main-content">
        <h1>Welcome to Internal Training System</h1>
        <p>กรุณาเลือกเมนูด้านบนเพื่อเริ่มต้นการทำงาน</p>
         
      </main>
    </div>
  );
}