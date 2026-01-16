import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import "../Outsidetraining/OutsideDefault.css";
import { getSession, logoutUser } from "../services/Login_api";  // ✅ ใช้ API session

export default function OutsideDefault({ setAuthenticated }) {
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchSession() {
      try {
        const data = await getSession();
        if (data.error) {
          // ถ้า session หมดอายุ → กลับไป login
          setAuthenticated(false);
          navigate("/login");
        } else {
          setSession(data);
        }
      } catch (err) {
        console.error("Session load failed:", err);
        setAuthenticated(false);
        navigate("/login");
      }
    }
    fetchSession();
  }, [navigate, setAuthenticated]);

  const handleLogout = async () => {
    await logoutUser();   // ✅ clear session backend
    setAuthenticated(false);
    navigate("/login");
  };

  return (
    <div className="outside-container">
      <Navbar
        emplCode={session ? session.EmplCode : ""}
        username={session ? session.EmplNameTH : "Loading..."} 
        position={session ? session.PositionNameEN : ""}
        department={session ? session.DepartmentNameEN : ""}
        Dept_Code={session ? session.DepartmentCode : ""}
        empRowId={session ? session.EMP_RowId : ""}
        onLogout={handleLogout}
        isAdmin={true}
      />
      <main className="main-content">
        <img
          src="/images/Flow External Training.png"
          alt="Flow External Training"
          className="flow-image"
        />
      </main>
    </div>
  );
}
