// src/components/training/Tr_blockCoordinator.jsx
import React, { useEffect, useRef, useState } from "react";
import {
  getCoordinatorFromSession,
  searchCoordinator,
  saveCoordinator,
} from "../services/RequestTrain_api";
import "../Outsidetraining/RequestTrain.css";

export default function Tr_blockCoordinator({
  currentStep,
  coordinator,
  setCoordinator,
  coordinatorErrors,
  setCoordinatorErrors,
  setCurrentStep,
  handleSubmit,
  docInfo, // ต้องส่งมาจาก parent (ใช้ docInfo.rowId เป็น request_id)
}) {
  const loadedRef = useRef(false);

  // --- search states ---
  const [searchList, setSearchList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false); // ✅ บันทึกแล้วซ่อนปุ่ม

  const nameWrapRef = useRef(null);
  const debounceRef = useRef(null);

  // ✅ รีเซ็ตสถานะปุ่มเมื่อกลับมา step 6 (ถ้าต้องการให้กลับมาเห็นปุ่มอีกครั้ง)
  useEffect(() => {
    if (currentStep === 6) setSaved(false);
  }, [currentStep]);

  // ✅ โหลดข้อมูลจาก session (EmpCode)
  useEffect(() => {
    if (currentStep < 6) return;
    if (loadedRef.current) return;

    (async () => {
      try {
        const me = await getCoordinatorFromSession();

        setCoordinator((prev) => ({
          ...prev,
          name: me?.name ?? prev.name ?? "",
          email: me?.email ?? prev.email ?? "",
          internalPhone: me?.internalPhone ?? prev.internalPhone ?? "",
          mobilePhone: me?.mobilePhone ?? prev.mobilePhone ?? "",
          empId: me?.empId ?? prev.empId ?? "",
          empRowId: me?.empRowId ?? prev.empRowId ?? null,
        }));

        loadedRef.current = true;
      } catch (err) {
        console.error("load coordinator from session failed:", err);
      }
    })();
  }, [currentStep, setCoordinator]);

  // ✅ click outside → ปิด dropdown
  useEffect(() => {
    const onDocClick = (e) => {
      if (!nameWrapRef.current) return;
      if (!nameWrapRef.current.contains(e.target)) {
        setShowDropdown(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // ✅ ฟังก์ชันเปลี่ยนค่า input (ทั่วไป)
  const handleCoordinatorInputChange = (e) => {
    const { name, value } = e.target;
    setCoordinator((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ เลือกพนักงานจากรายการค้นหา → auto fill + เก็บ empId/empRowId
  const applyEmployee = (emp) => {
    setCoordinator((prev) => ({
      ...prev,
      name: emp?.name ?? prev.name ?? "",
      email: emp?.email ?? prev.email ?? "",
      mobilePhone: emp?.mobilePhone ?? prev.mobilePhone ?? "",
      empId: emp?.empId ?? prev.empId ?? "",
      empRowId: emp?.empRowId ?? prev.empRowId ?? null,
    }));
    setShowDropdown(false);
    setSearchList([]);
    setActiveIndex(-1);

    setCoordinatorErrors?.((prev) => ({ ...prev, email: "" }));
  };

  // ✅ onChange ชื่อพนักงาน: อัปเดตค่า + debounce search
  const handleNameChange = (e) => {
    const value = e.target.value;

    setCoordinator((prev) => ({
      ...prev,
      name: value,
      // ถ้าพิมพ์ใหม่เอง ให้ clear ตัวผูก employee เพื่อกันส่งผิดคน
      empId: "",
      empRowId: null,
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
        const list = await searchCoordinator(value.trim()); // [{empId, empRowId, name, email, mobilePhone}]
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

  // ✅ คีย์บอร์ดเลือกจาก dropdown
  const handleNameKeyDown = (e) => {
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

  // ✅ validate เดียวกัน ใช้ทั้ง save/submit
  const validateCoordinator = () => {
    if (!coordinator.email) {
      alert("กรุณากรอกอีเมลผู้ประสานงาน");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(coordinator.email)) {
      alert("กรุณากรอกอีเมลให้ถูกต้อง เช่น example@company.com");
      return false;
    }
    if (
      coordinator.mobilePhone &&
      !/^0[0-9]{8,9}$/.test(String(coordinator.mobilePhone).replace(/-/g, ""))
    ) {
      alert("กรุณากรอกเบอร์มือถือให้ถูกต้อง เช่น 0812345678");
      return false;
    }
    return true;
  };

  // ✅ บันทึกผู้ประสานงานลง DB
  const handleSaveCoordinator = async () => {
    if (!validateCoordinator()) return;

    const request_id = docInfo?.rowId; // ✅ ตามที่คุณใช้: docInfo.rowId

    if (!request_id) {
      alert("ไม่พบ request_id (docInfo) สำหรับบันทึก");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        request_id: Number(request_id),

        EMP_RowId: coordinator.empRowId ?? null,
        EMP_ID: coordinator.empId ?? null,

        CoordinatorName: coordinator.name ?? "",
        CoordinatorEmail: coordinator.email ?? "",
        CoordinatorInternalPhone: coordinator.internalPhone ?? null,
        CoordinatorMobilePhone: coordinator.mobilePhone ?? null,

        Reason: coordinator.reason ?? null,
        AdditionalDetails: coordinator.additionalDetails ?? null,
      };

      const result = await saveCoordinator(payload);

      // ถ้าคืน rowId กลับมา เก็บไว้ใช้ update รอบหน้า
      if (result?.rowId) {
        setCoordinator((prev) => ({ ...prev, rowId: result.rowId }));
      }

      // ✅ บันทึกสำเร็จ → ซ่อนปุ่ม + ไป step 7
      setSaved(true);
      setCurrentStep(7);

      alert("บันทึกข้อมูลผู้ประสานงานเรียบร้อยแล้ว");
    } catch (err) {
      console.error(err);
      alert("บันทึกไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setSaving(false);
    }
  };

  // (ถ้าคุณยังใช้ handleSubmit ใน flow เดิม ปล่อยไว้ได้)
  const handleFinalSubmit = () => {
    if (!validateCoordinator()) return;
    handleSubmit?.();
  };

  return (
    <>
      {currentStep >= 6 && (
        <fieldset className="form-block">
          <legend className="form-block-title">ผู้ประสานงาน</legend>

          <table className="form-table">
            <tbody>
              <tr>
                {/* ✅ ชื่อพนักงาน + search dropdown */}
                <td style={{ width: "50%" }}>
                  <label className="form-label">ชื่อพนักงาน</label>

                  <div
                    ref={nameWrapRef}
                    style={{
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    <input
                      type="text"
                      name="name"
                      value={coordinator.name || ""}
                      onChange={handleNameChange}
                      onKeyDown={handleNameKeyDown}
                      className="form-input"
                      placeholder="พิมพ์ชื่อ หรือรหัสพนักงาน (อย่างน้อย 2 ตัว)"
                      autoComplete="off"
                    />

                    <div style={{ fontSize: 12, color: "#6b7280" }}>
                      {isSearching
                        ? "กำลังค้นหา..."
                        : "พิมพ์เพื่อค้นหา และกดเลือกจากรายการ"}
                    </div>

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
                        <div style={{ maxHeight: 220, overflowY: "auto" }}>
                          {searchList.map((emp, idx) => (
                            <div
                              key={emp.empId || emp.empRowId || idx}
                              onMouseEnter={() => setActiveIndex(idx)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                applyEmployee(emp);
                              }}
                              style={{
                                padding: "10px 12px",
                                cursor: "pointer",
                                background:
                                  idx === activeIndex ? "#f3f4f6" : "#fff",
                                borderBottom: "1px solid #f1f5f9",
                              }}
                            >
                              <div
                                style={{ fontWeight: 600, color: "#111827" }}
                              >
                                {emp.name}
                              </div>
                              <div style={{ fontSize: 12, color: "#6b7280" }}>
                                {emp.empId ? `รหัส: ${emp.empId}` : ""}{" "}
                                {emp.email ? `• ${emp.email}` : ""}
                              </div>
                            </div>
                          ))}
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
                </td>

                <td style={{ width: "50%" }}>
                  <label className="form-label">อีเมล</label>
                  <input
                    type="email"
                    name="email"
                    value={coordinator.email || ""}
                    onChange={handleCoordinatorInputChange}
                    className="form-input"
                    placeholder="example@company.com"
                    required
                  />
                  {coordinatorErrors?.email && (
                    <p className="error-text">{coordinatorErrors.email}</p>
                  )}
                </td>
              </tr>

              <tr>
                <td>
                  <label className="form-label">เบอร์โทรภายใน</label>
                  <input
                    type="text"
                    name="internalPhone"
                    value={coordinator.internalPhone || ""}
                    onChange={handleCoordinatorInputChange}
                    className="form-input"
                    placeholder="เช่น 1234"
                  />
                </td>

                <td>
                  <label className="form-label">เบอร์มือถือ</label>
                  <input
                    type="text"
                    name="mobilePhone"
                    value={coordinator.mobilePhone || ""}
                    onChange={handleCoordinatorInputChange}
                    className="form-input"
                    placeholder="เช่น 081-234-5678"
                  />
                </td>
              </tr>

              <tr>
                <td colSpan="2">
                  <label className="form-label">เหตุผลในการไปอบรม</label>
                  <textarea
                    name="reason"
                    value={coordinator.reason || ""}
                    onChange={handleCoordinatorInputChange}
                    className="form-input"
                    placeholder="เช่น เพื่อพัฒนาทักษะการบริหาร"
                    rows={3}
                    style={{ resize: "vertical" }}
                  />
                </td>
              </tr>

              <tr>
                <td colSpan="2">
                  <label className="form-label">แจ้งรายละเอียดเพิ่มเติม</label>
                  <textarea
                    name="additionalDetails"
                    value={coordinator.additionalDetails || ""}
                    onChange={handleCoordinatorInputChange}
                    className="form-input"
                    placeholder="ข้อมูลเพิ่มเติม (ถ้ามี)"
                    rows={3}
                    style={{ resize: "vertical" }}
                  />
                </td>
              </tr>
            </tbody>
          </table>

          {/* actions */}
          <div className="flex justify-end mt-4" style={{ gap: 10 }}>
            {!saved && (
              <button
                type="button"
                className="next-button"
                onClick={handleSaveCoordinator}
                disabled={saving}
                style={{
                  opacity: saving ? 0.7 : 1,
                  cursor: saving ? "not-allowed" : "pointer",
                }}
              >
                {saving ? "กำลังบันทึก..." : "บันทึก"}
              </button>
            )}
          </div>
        </fieldset>
      )}
    </>
  );
}
