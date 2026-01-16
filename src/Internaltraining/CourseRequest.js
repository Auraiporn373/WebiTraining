import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import "../Internaltraining/CourseRequest.css";

 
export default function CourseRequest({ setAuthenticated }) {
  const navigate = useNavigate();

  
  const handleLogout = () => {
    console.log("Logged out");
    setAuthenticated(false);
    navigate("/login");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted");
    // Add form submission logic here
  };

  const handleCancel = () => {
    console.log("Form cancelled");
    // Add cancel logic here, e.g., navigate back or reset form
  };


  
  return (
    <div className="outside-container">
      <Navbar username="สมหญิง" onLogout={handleLogout} isAdmin={true} />
      <main className="main-content">
        <div className="form-container">
          <h6 className="form-header">ใบขอเปิดรหัสหลักสูตร</h6>
          <form onSubmit={handleSubmit} className="form-body">
            <table className="form-fields-table">
              <tbody>
                <tr>
                  <td>
                    <label htmlFor="department" className="form-label">
                      แผนก{" "}
                    </label>
                  </td>
                  <td>
                    <select id="department" className="form-input" required>
                      <option value="">-- เลือกแผนก --</option>
                      <option value="hr">ทรัพยากรบุคคล</option>
                      <option value="it">ไอที</option>
                      <option value="finance">การเงิน</option>
                      <option value="marketing">การตลาด</option>
                    </select>
                  </td>
                  <td>
                    <label htmlFor="requester" className="form-label">
                      เบอร์ติดต่อ
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="requester"
                      className="form-input"
                      required
                    />
                  </td>
                  <td>
                    <label htmlFor="requester" className="form-label">
                    เบอร์ติดต่อ
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="requester"
                      className="form-input"
                      required
                    />
                  </td>
                </tr>

                <tr>
                  <td>
                    <label htmlFor="courseName" className="form-label">
                      ชื่อหลักสูตร
                    </label>
                  </td>
                  <td>
                    <input
                      type="text"
                      id="courseName"
                      className="form-input"
                      required
                    />
                  </td>
                  <td>
                    <label htmlFor="email" className="form-label">
                      อีเมล
                    </label>
                  </td>
                  <td>
                    <input
                      type="email"
                      id="email"
                      className="form-input"
                      required
                    />
                  </td>

                  <td>
                    <label htmlFor="email" className="form-label">
                    ชื่อวิทยากร
                    </label>
                  </td>
                  <td>
                    <input
                      type="email"
                      id="email"
                      className="form-input"
                      required
                    />
                  </td>
                </tr>

                <tr>
                  <td>
                    <label htmlFor="courseType" className="form-label">
                      ประเภทหลักสูตร
                    </label>
                  </td>
                  <td>
                    <select id="courseType" className="form-input" required>
                      <option value="">-- เลือกประเภท --</option>
                      <option value="technical">เทคนิค</option>
                      <option value="softskill">ทักษะ</option>
                      <option value="management">การจัดการ</option>
                    </select>
                  </td>
                  <td>
                    <label htmlFor="trainingMethod" className="form-label">
                      วิธีการอบรม
                    </label>
                  </td>
                  <td>
                    <select id="trainingMethod" className="form-input" required>
                      <option value="">-- เลือกวิธี --</option>
                      <option value="online">ออนไลน์</option>
                      <option value="onsite">Onsite</option>
                      <option value="hybrid">ผสม</option>
                    </select>
                  </td>
                  <td>
                    <label htmlFor="email" className="form-label">
                    สถานที่
                    </label>
                  </td>
                  <td>
                    <input
                      type="email"
                      id="email"
                      className="form-input"
                      required
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="form-row">
              <label className="form-label">ประเภทของหลักสูตร </label>              
              
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="importance"
                    value="critical"
                    className="mr-2"
                    required
                  />
                  CRITICAL
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="importance"
                    value="non-critical"
                    className="mr-2"
                  />
                  NON-CRITICAL
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="importance"
                    value="semi-critical"
                    className="mr-2"
                  />
                  SEMI-CRITICAL
                </label>
              </div>
            </div>

            <div className="form-row">
              <label htmlFor="content" className="form-label">
                เนื้อหาโดยย่อ
              </label>
              <textarea id="content" className="form-input w-full" rows="3" />
            </div>

            <div className="form-row">
              <label htmlFor="target" className="form-label">
                กลุ่มเป้าหมาย
              </label>
              <textarea id="target" className="form-input w-full" rows="3" />
            </div>

            {/* Training Dates Section */}
            <div className="form-row">
              <label className="form-label training-dates-label">
                วันที่อบรม *
              </label>
              <div className="w-full">
                <table className="training-dates-table">
                  <thead>
                    <tr>
                      <th className="batch-column">รุ่นที่</th>
                      <th className="date-column">วันที่เริ่ม</th>
                      <th className="date-column">วันที่สิ้นสุด</th>
                      <th className="date-column">เวลาเริ่ม</th>
                      <th className="date-column">เวลาที่สิ้นสุด</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...Array(5)].map((_, index) => (
                      <tr key={index}>
                        <td className="batch-column">รุ่นที่ {index + 1}</td>
                        <td className="date-column">
                          <input
                            type="date"
                            name={`start-date-${index + 1}`}
                            className="table-input table-input-date"
                            required
                          />
                        </td>
                        <td className="date-column">
                          <input
                            type="date"
                            name={`end-date-${index + 1}`}
                            className="table-input table-input-date"
                            required
                          />
                        </td>
                        <td className="date-column">
                          <input
                            type="time"
                            name={`start-time-${index + 1}`}
                            className="table-input table-input-date"
                            required
                          />
                        </td>
                        <td className="date-column">
                          <input
                            type="time"
                            name={`end-time-${index + 1}`}
                            className="table-input table-input-date"
                            required
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Buttons */}
            <div className="form-row justify-center">
              <button type="submit" className="save-button">
                SAVE AND SEND
              </button>
              <button
                type="button"
                className="cancel-button"
                onClick={handleCancel}
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
