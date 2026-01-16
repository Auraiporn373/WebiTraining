import React from "react";
import { useNavigate } from "react-router-dom";
import "../Outsidetraining/RequestTrainConfirm.css";

export default function RequestTrainConfirm() {
  const navigate = useNavigate();

  const handleConfirm = () => {
    navigate("/request-train");
  };

  return ( 
    <div className="confirm-overlay">
          
      <div className="confirm-popup">
        <h2>ยืนยันการดำเนินการ</h2>
        <p>
          <strong>กฎระเบียบเกี่ยวกับการฝึกอบรม:</strong><br /><br />
          ผู้เข้าอบรมต้องเคลียร์ค่าใช้จ่ายในการไปอบรมภายใน 7 วันทำการหลังจากอบรมเสร็จสิ้น
          หากไม่ดำเนินการในเวลาที่กำหนด บริษัทขอสงวนสิทธิ์หักเงินเดือนในรอบถัดไป
        </p>

        <div style={{ textAlign: "left", fontSize: "14px", marginTop: "10px" }}>
          <p><strong>1. กรณี Advance เงินไปใช้</strong></p>
          <ul>
            <li>ใช้ไม่หมด คืนเงินสด</li>
            <li>ใช้มากกว่าที่ Advance ไป ทางบัญชีจะโอนเงินเข้าบัญชี วันที่ 10 หรือ 25 ของทุกเดือน</li>
          </ul>

          <p><strong>2. กรณีสำรองเงินจ่ายก่อน</strong></p>
          <ul>
            <li>หลังจากกลับมาเคลียร์เอกสาร ทางบัญชีจะโอนเงินเข้าบัญชี วันที่ 10 หรือ 25 ของทุกเดือน</li>
          </ul>
        </div>

        <div className="confirm-buttons">
          <button className="btn btn-confirm" onClick={handleConfirm}>ตกลง</button>
          <button className="btn btn-cancel" onClick={() => navigate(-1)}>ยกเลิก</button>
        </div>
      </div>
    </div>
  );
}
