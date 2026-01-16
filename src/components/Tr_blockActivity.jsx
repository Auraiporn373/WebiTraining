// src/components/training/Tr_blockActivity.jsx
import React, { useEffect, useRef, useState } from "react";
import "../Outsidetraining/RequestTrain.css";
import { saveActivity, deleteActivity, searchCoordinator } from "../services/RequestTrain_api";

export default function Tr_blockActivity({
  currentStep,
  activityForm,
  setActivityForm,
  activityErrors,
  setActivityErrors,
  activities,
  setActivities,
  setCurrentStep,
  docInfo,
}) {
  // -----------------------------
  // Search states (แทน EmployeeSelector)
  // -----------------------------
  const [query, setQuery] = useState("");
  const [searchList, setSearchList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const wrapRef = useRef(null);
  const debounceRef = useRef(null);

  const handleActivityInputChange = (e) => {
    const { name, value } = e.target;
    setActivityForm((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ helper: digits only
  const onlyDigits = (v) => String(v ?? "").replace(/\D/g, "");

  // ✅ ดึงรหัสพนักงาน 6 หลัก
  const getEmployee6Digits = (emp) => {
    const candidates = [
      emp?.EMP_Code,
      emp?.emp_code,
      emp?.employee_id,
      emp?.employeeId,
      emp?.emp_id,
      emp?.EMP_ID,
      emp?.empId,
      emp?.id,
    ];

    for (const c of candidates) {
      const d = onlyDigits(c);
      if (/^\d{6}$/.test(d)) return d;
    }

    // กันเคส id ยาวกว่า 6 แล้วท้าย 6 หลักเป็นรหัสจริง
    for (const c of candidates) {
      const d = onlyDigits(c);
      if (d.length > 6) {
        const last6 = d.slice(-6);
        if (/^\d{6}$/.test(last6)) return last6;
      }
    }
    return "";
  };

  const getEmployeeName = (emp) =>
    emp?.EMP_ThaiName ?? emp?.thaiName ?? emp?.name ?? emp?.fullName ?? "";

  const getEmployeeEmail = (emp) => emp?.EMP_Email ?? emp?.email ?? "";
  const getEmployeeMobile = (emp) => emp?.EMP_Mobile ?? emp?.mobilePhone ?? emp?.mobile ?? "";

  // ✅ click outside ปิด dropdown
  useEffect(() => {
    const onDocClick = (e) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) {
        setShowDropdown(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // ✅ เลือกพนักงานจาก dropdown
  const applyEmployee = (emp) => {
    const id6 = getEmployee6Digits(emp);
    const name = getEmployeeName(emp);

    setActivityForm((prev) => ({
      ...prev,
      responsibleId: id6,
      responsibleName: name,
    }));

    setActivityErrors((prev) => ({
      ...(prev || {}),
      responsibleId: "",
    }));

    // แสดงผลในช่องค้นหา
    setQuery(name || id6 || "");
    setShowDropdown(false);
    setSearchList([]);
    setActiveIndex(-1);
  };

  // ✅ เปลี่ยนค่า query + debounce search
  const handleResponsibleChange = (e) => {
    const value = e.target.value;
    setQuery(value);

    // ถ้าพิมพ์ใหม่เอง ให้เคลียร์ค่าที่เลือกไว้ก่อน (กันส่งผิดคน)
    setActivityForm((prev) => ({
      ...prev,
      responsibleId: "",
      responsibleName: "",
    }));

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value || value.trim().length < 2) {
      setSearchList([]);
      setShowDropdown(false);
      setActiveIndex(-1);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        setIsSearching(true);
        const list = await searchCoordinator(value.trim()); // ✅ คืน array พนักงาน
        setSearchList(Array.isArray(list) ? list : []);
        setShowDropdown(true);
        setActiveIndex(-1);
      } catch (err) {
        console.error("searchCoordinator failed:", err);
        setSearchList([]);
        setShowDropdown(false);
        setActiveIndex(-1);
      } finally {
        setIsSearching(false);
      }
    }, 350);
  };

  // ✅ คีย์บอร์ดเลือก dropdown
  const handleResponsibleKeyDown = (e) => {
    if (!showDropdown || searchList.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, searchList.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && activeIndex < searchList.length) {
        e.preventDefault();
        applyEmployee(searchList[activeIndex]);
      }
    } else if (e.key === "Escape") {
      setShowDropdown(false);
      setActiveIndex(-1);
    }
  };

  const handleSaveActivity = async (e) => {
    e.preventDefault();

    const errors = {};
    const responsibleId = String(activityForm.responsibleId || "").trim();

    if (!docInfo?.rowId) errors.docInfo = "กรุณาบันทึกใบคำร้องก่อน";
    if (!activityForm.activity) errors.activity = "กรุณากรอกกิจกรรม";

    // ✅ ต้องเป็นเลข 6 หลักจริง
    if (!/^\d{6}$/.test(responsibleId)) {
      errors.responsibleId = "กรุณาเลือกผู้รับผิดชอบ (รหัสพนักงาน 6 หลัก)";
    }

    if (!activityForm.activityDateFrom)
      errors.activityDateFrom = "กรุณาเลือกวันที่เริ่มกิจกรรม";

    if (!activityForm.activityDateTo)
      errors.activityDateTo = "กรุณาเลือกวันที่สิ้นสุดกิจกรรม";

    if (
      activityForm.activityDateFrom &&
      activityForm.activityDateTo &&
      activityForm.activityDateTo < activityForm.activityDateFrom
    ) {
      errors.activityDateTo = "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่ม";
    }

    if (!activityForm.expectedOutcome)
      errors.expectedOutcome = "กรุณากรอกผลลัพธ์ที่คาดหวัง";

    if (Object.keys(errors).length > 0) {
      setActivityErrors(errors);
      return;
    }

    const payload = {
      doc_rowId: docInfo.rowId,
      responsible_id: responsibleId,
      activity: activityForm.activity,
      activity_date_from: activityForm.activityDateFrom,
      activity_date_to: activityForm.activityDateTo,
      expected_outcome: activityForm.expectedOutcome,
    };

    try {
      const result = await saveActivity(payload);

      if (!result?.success) {
        alert(result?.message || "❌ บันทึกกิจกรรมไม่สำเร็จ");
        return;
      }

      setActivities((prev) => [
        ...(prev || []),
        {
          ...activityForm,
          responsibleId,
          responsibleName: activityForm.responsibleName || "",
          activityRowId: result.activityRowId ?? result.Activity_RowId ?? null,
        },
      ]);

      // reset form + reset search
      setActivityForm({
        activity: "",
        responsibleId: "",
        responsibleName: "",
        activityDateFrom: "",
        activityDateTo: "",
        expectedOutcome: "",
      });
      setActivityErrors({});
      setQuery("");
      setSearchList([]);
      setShowDropdown(false);
      setActiveIndex(-1);

      setCurrentStep(6);
      alert("✅ บันทึกกิจกรรมสำเร็จ!");
    } catch (err) {
      console.error("❌ handleSaveActivity error:", err);
      alert("เกิดข้อผิดพลาด: " + (err?.message || err));
    }
  };

  const handleDeleteActivity = async (activity, index) => {
    if (!window.confirm("ยืนยันการลบกิจกรรมนี้ ?")) return;

    try {
      if (!activity.activityRowId) {
        setActivities((prev) => (prev || []).filter((_, i) => i !== index));
        return;
      }

      const res = await deleteActivity(activity.activityRowId);
      if (!res?.success) {
        alert(res?.message || "❌ ลบข้อมูลไม่สำเร็จ");
        return;
      }

      setActivities((prev) => (prev || []).filter((_, i) => i !== index));
      alert("✅ ลบกิจกรรมเรียบร้อยแล้ว");
    } catch (err) {
      console.error("❌ delete activity error:", err);
      alert("เกิดข้อผิดพลาดในการลบข้อมูล");
    }
  };

  return (
    <>
      {currentStep >= 5 && (
        <fieldset className="form-block">
          <legend className="form-block-title">แผนงานหลังการอบรม</legend>

          {!!activityErrors?.docInfo && (
            <p className="error-text">{activityErrors.docInfo}</p>
          )}

          <p className="form-block-note">
            คำแนะนำ: เลือกผู้รับผิดชอบ &gt; เลือกวันที่กิจกรรม &gt; กรอกกิจกรรม
            &gt; กรอกผลลัพธ์ที่คาดหวัง &gt; กดปุ่ม "บันทึกข้อมูล"
          </p>

          <div className="activity-grid">
            <div className="activity-row activity-row-3">
              {/* ✅ ผู้รับผิดชอบ (ค้นหาเอง ไม่ใช้ EmployeeSelector) */}
              <div className="form-group" ref={wrapRef} style={{ position: "relative" }}>
                <label className="form-label">ผู้รับผิดชอบ *</label>
                <input
                  type="text"
                  value={query}
                  onChange={handleResponsibleChange}
                  onKeyDown={handleResponsibleKeyDown}
                  className="form-input"
                  placeholder="พิมพ์ชื่อ หรือรหัสพนักงาน (อย่างน้อย 2 ตัว)"
                  autoComplete="off"
                />

                <div style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>
                  {isSearching ? "กำลังค้นหา..." : "พิมพ์เพื่อค้นหา และเลือกจากรายการ"}
                </div>

                {activityErrors.responsibleId && (
                  <p className="error-text">{activityErrors.responsibleId}</p>
                )}

                {!!activityForm.responsibleName && !!activityForm.responsibleId && (
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>
                    เลือกแล้ว: {activityForm.responsibleName} ({activityForm.responsibleId})
                  </div>
                )}

                {/* dropdown */}
                {showDropdown && searchList.length > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      marginTop: 6,
                      background: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: 10,
                      boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                      overflow: "hidden",
                      zIndex: 50,
                    }}
                  >
                    <div style={{ maxHeight: 240, overflowY: "auto" }}>
                      {searchList.map((emp, idx) => {
                        const name = getEmployeeName(emp);
                        const id6 = getEmployee6Digits(emp);
                        const email = getEmployeeEmail(emp);
                        const mobile = getEmployeeMobile(emp);

                        return (
                          <div
                            key={emp.EMP_ID || emp.empId || emp.EMP_RowId || idx}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              applyEmployee(emp);
                            }}
                            style={{
                              padding: "10px 12px",
                              cursor: "pointer",
                              background: idx === activeIndex ? "#f3f4f6" : "#fff",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <div style={{ fontWeight: 600, color: "#111827" }}>
                              {name || "-"}
                            </div>
                            <div style={{ fontSize: 12, color: "#6b7280" }}>
                              {id6 ? `รหัส: ${id6}` : ""}
                              {email ? ` • ${email}` : ""}
                              {mobile ? ` • ${mobile}` : ""}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div
                      style={{
                        padding: "8px 12px",
                        fontSize: 12,
                        color: "#6b7280",
                        background: "#fafafa",
                      }}
                    >
                      ใช้ ↑ ↓ เลือก, Enter ยืนยัน, Esc ปิด
                    </div>
                  </div>
                )}

                {showDropdown && !isSearching && searchList.length === 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      marginTop: 6,
                      background: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: 10,
                      padding: "10px 12px",
                      zIndex: 50,
                      color: "#6b7280",
                      fontSize: 13,
                    }}
                  >
                    ไม่พบข้อมูล
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">วันที่กิจกรรม (ตั้งแต่) *</label>
                <input
                  type="date"
                  name="activityDateFrom"
                  value={activityForm.activityDateFrom || ""}
                  onChange={handleActivityInputChange}
                  className="form-input"
                />
                {activityErrors.activityDateFrom && (
                  <p className="error-text">{activityErrors.activityDateFrom}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">วันที่กิจกรรม (ถึง) *</label>
                <input
                  type="date"
                  name="activityDateTo"
                  value={activityForm.activityDateTo || ""}
                  onChange={handleActivityInputChange}
                  className="form-input"
                  min={activityForm.activityDateFrom || undefined}
                />
                {activityErrors.activityDateTo && (
                  <p className="error-text">{activityErrors.activityDateTo}</p>
                )}
              </div>
            </div>

            <div className="activity-row activity-row-full">
              <div className="form-group">
                <label className="form-label">กิจกรรม *</label>
                <input
                  type="text"
                  name="activity"
                  value={activityForm.activity || ""}
                  onChange={handleActivityInputChange}
                  className="form-input"
                  placeholder="เช่น การอบรมภายใน, การนำเสนอ"
                />
                {activityErrors.activity && (
                  <p className="error-text">{activityErrors.activity}</p>
                )}
              </div>
            </div>

            <div className="activity-row activity-row-full">
              <div className="form-group">
                <label className="form-label">ผลลัพธ์ที่คาดหวัง *</label>
                <textarea
                  name="expectedOutcome"
                  value={activityForm.expectedOutcome || ""}
                  onChange={handleActivityInputChange}
                  className="form-input"
                  rows={4}
                  placeholder="เช่น การปรับปรุงกระบวนการทำงาน"
                />
                {activityErrors.expectedOutcome && (
                  <p className="error-text">{activityErrors.expectedOutcome}</p>
                )}
              </div>
            </div>

            <div className="activity-actions">
              <button
                type="button"
                onClick={handleSaveActivity}
                className="save-trainee-button"
              >
                💾 บันทึกข้อมูล
              </button>
            </div>
          </div>

          {activities?.length > 0 && (
            <>
              <h3 className="budget-title">กิจกรรมที่บันทึกแล้ว</h3>

              <table className="budget-table">
                <thead>
                  <tr>
                    <th>กิจกรรม</th>
                    <th>ผู้รับผิดชอบ</th>
                    <th>วันที่จัดกิจกรรม</th>
                    <th>ผลลัพธ์ที่คาดหวัง</th>
                    <th style={{ width: "90px", textAlign: "center" }}>จัดการ</th>
                  </tr>
                </thead>

                <tbody>
                  {activities.map((a, i) => (
                    <tr key={`act-${i}`}>
                      <td>{a.activity}</td>
                      <td>
                        {a.responsibleName ? (
                          <>
                            <div style={{ fontWeight: 600 }}>{a.responsibleName}</div>
                            <div style={{ fontSize: 12, color: "#6b7280" }}>
                              รหัส: {a.responsibleId}
                            </div>
                          </>
                        ) : (
                          a.responsibleId
                        )}
                      </td>
                      <td>
                        {new Date(a.activityDateFrom).toLocaleDateString("th-TH")}
                        {" - "}
                        {new Date(a.activityDateTo).toLocaleDateString("th-TH")}
                      </td>
                      <td>{a.expectedOutcome}</td>

                      <td style={{ textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteActivity(a, i)}
                          className="btn-delete"
                        >
                          🗑 ลบ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </fieldset>
      )}
    </>
  );
}
