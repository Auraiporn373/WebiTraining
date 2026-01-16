import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css"; // ใช้ไฟล์ CSS เดิม
import "./Modal.css"; // เพิ่มไฟล์ CSS สำหรับ Modal

export default function Navbar({
  emplCode = "",
  username = "Guest",
  position = "",
  department = "",
  Dept_Code ="",
  onLogout,
  
  isAdmin = false,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleConfirm = () => {
    setIsModalOpen(false);
    navigate("/request-train"); 
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    navigate("/outside");
  };

  const outsideMenu = [
    { path: "/pageMain", label: "⌂ Home" },
    { path: "/request-train", label: "✍ Train Request" },
    { path: "/approver-train", label: "👤 Train Approver" },
    { path: "/document-tracking", label: "🔎 Document Tracking" },
    { path: "/clear-document", label: "✔ Clear Document" },
  ];
  
   
 
   
  const renderMenuItems = () => {
    if (location.pathname.startsWith("/pageMain")) {
      return (
        <li>
          <Link
            to="/pageMain"
            className={location.pathname === "/pageMain" ? "active" : ""}
          >
            🏠 Home
          </Link>
        </li>
      );
    }

    if (
      location.pathname.startsWith("/outside") ||
      location.pathname.startsWith("/request-train")
    ) {
      return outsideMenu.map((item) => {
        if (item.path === "/request-train") {
          return (
            <li key={item.path}>
              <button
                onClick={() => setIsModalOpen(true)}
                className={location.pathname === item.path ? "active" : ""}
              >
                {item.label}
              </button>
            </li>
          );
        }
        return (
          <li key={item.path}>
            <Link
              to={item.path}
              className={location.pathname === item.path ? "active" : ""}
            >
              {item.label}
            </Link>
          </li>
        );
      });
    }

    return (
      <li>
        <Link to="/pageMain">🏠 Home</Link>
      </li>
    );
  };

  return (
    <>
      <nav className="navbar">
        <ul className="navbar-links">{renderMenuItems()}</ul>
        <div className="navbar-user">
          <span className="navbar-username">
            สวัสดี, {emplCode} {username} {Dept_Code}   {position && `(${position} - ${department})`}
          </span>
          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* ✅ Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>📢 กฎระเบียบเกี่ยวกับการฝึกอบรม</h2>
            <div className="modal-body">
              {`ผู้เข้าอบรมต้องเคลียร์ค่าใช้จ่ายภายใน 7 วันทำการ หลังจากอบรมเสร็จสิ้น หากไม่ดำเนินการ บริษัทขอสงวนสิทธิ์หักเงินเดือนในรอบถัดไป

1. กรณี Advance เงินไปใช้
   - ใช้ไม่หมด คืนเงินสด
   - ใช้มากกว่าที่ Advance ทางบัญชีจะโอนเงินเข้าบัญชี วันที่ 10 หรือ 25 ของทุกเดือน

2. กรณี สำรองเงินจ่ายก่อน
   - หลังจากกลับมาเคลียร์เอกสาร ทางบัญชีจะโอนเงินเข้าบัญชี วันที่ 10 หรือ 25 ของทุกเดือน`}
            </div>
            <div className="modal-actions">
              <button onClick={handleCancel} className="btn-cancel">
                ยกเลิก
              </button>
              <button onClick={handleConfirm} className="btn-confirm">
                ตกลง
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
