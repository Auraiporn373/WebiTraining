// src/components/training/Tr_blockExpenses.jsx
import React, { useEffect, useRef, useState } from "react";
import { searchCoordinator, fetchCostcenters ,saveOtherExpenses  } from "../services/RequestTrain_api";
import "../Outsidetraining/RequestTrain.css"; 

export default function Tr_blockExpenses({ 
  currentStep,
  otherExpenses,
  setOtherExpenses,
  expensesErrors,
  setExpensesErrors,
  setCurrentStep,
  docInfo,  
}) { 
  // -----------------------------
  // ✅ Employee Search dropdown states
  // -----------------------------
  const [searchList, setSearchList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const nameWrapRef = useRef(null);
  const debounceRef = useRef(null);

  // -----------------------------
  // ✅ Costcenter dropdown states
  // -----------------------------
  const [costcenterList, setCostcenterList] = useState([]);
  const [isLoadingCC, setIsLoadingCC] = useState(false);

  // ✅ click outside → ปิด employee dropdown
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

  // -----------------------------
  // ✅ input change (ทั่วไป)
  // -----------------------------
  const handleExpensesInputChange = (e) => {
    const { name, value } = e.target;
    setOtherExpenses((prev) => ({
      ...prev,
      [name]: value,
    }));

    // clear error เฉพาะ field
    if (setExpensesErrors && expensesErrors?.[name]) {
      setExpensesErrors((prev) => ({ ...(prev || {}), [name]: "" }));
    }
  };

  const handleNext = () => {
    // ถ้าต้องการไม่ validate ก็ไปเลย
    setExpensesErrors?.({});
    setCurrentStep?.(5);
  };

  
  // -----------------------------
  // ✅ โหลด CostCenter (หลังเลือกพนักงาน)
  // -----------------------------
  const loadCostcentersForEmployee = async (emp) => {
    try {
      setIsLoadingCC(true);
      setCostcenterList([]);

      // reset costCenter ก่อน
      setOtherExpenses((p) => ({ ...p, costCenter: "" }));

      const list = await fetchCostcenters({
        sitesRowId: emp?.Sites_RowId, // ✅ ใช้ Sites ของพนักงานที่เลือก
      });

      const safeList = Array.isArray(list) ? list : [];
      setCostcenterList(safeList);

      // ✅ auto-select ให้ตรง Dept_Code ของพนักงาน ถ้ามีใน list
      const deptCode = String(emp?.Dept_Code || "").trim();
      if (deptCode) {
        const found = safeList.find((c) => String(c.Dept_Code) === deptCode);
        if (found) {
          setOtherExpenses((p) => ({ ...p, costCenter: deptCode }));
          setExpensesErrors?.((prev) => ({ ...(prev || {}), costCenter: "" }));
        }
      }
    } catch (e) {
      console.error("โหลด CostCenter error:", e.message);
      setCostcenterList([]);
    } finally {
      setIsLoadingCC(false);
    }
  };

  // -----------------------------
  // ✅ เลือกพนักงานจากรายการ
  // -----------------------------
  const applyEmployee = (emp) => {
    const empName = emp?.EMP_ThaiName ?? emp?.name ?? emp?.fullName ?? "";
    const empId = emp?.EMP_ID ?? emp?.empId ?? emp?.employeeId ?? "";
    const empRowId = emp?.EMP_RowId ?? emp?.empRowId ?? emp?.rowId ?? null;
    const email = emp?.EMP_Email ?? emp?.email ?? "";

    setOtherExpenses((prev) => ({
      ...prev,
      empName: empName || "",
      empId: String(empId || "").trim(),
      empRowId: empRowId ?? null,
      empEmail: email || "",
      // ❗ไม่ reset costCenter ที่นี่ เพราะ loadCostcenters จะจัดการเอง
    }));

    setShowDropdown(false);
    setSearchList([]);
    setActiveIndex(-1);
    setExpensesErrors?.((prev) => ({ ...(prev || {}), empName: "" }));

    // ✅ โหลด costcenter (ครั้งเดียวพอ)
    loadCostcentersForEmployee(emp);
  };

  // -----------------------------
  // ✅ onChange ชื่อพนักงาน: debounce search
  // -----------------------------
  const handleNameChange = (e) => {
    const value = e.target.value;

    // พอเริ่มพิมพ์ใหม่ → เคลียร์ employee เดิม + เคลียร์ costcenter
    setOtherExpenses((prev) => ({
      ...prev,
      empName: value,
      empId: "",
      empRowId: null,
      empEmail: "",
      costCenter: "",
    }));
    setCostcenterList([]);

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
        const list = await searchCoordinator(value.trim());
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

  // -----------------------------
  // ✅ คีย์บอร์ดเลือกจาก dropdown
  // -----------------------------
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

  // -----------------------------
  // ✅ Save (mock)
  // -----------------------------
const handleSaveExpenses = async () => {
  
  const payload = {
    request_id: docInfo.rowId,

    // 👤 พนักงานที่เลือกในฟอร์ม
    EmpRowId: otherExpenses.empRowId,
    EmpId: otherExpenses.empId,

    // 💰 ค่าใช้จ่าย
    CostCenterDeptCode: otherExpenses.costCenter,
    Description: otherExpenses.description,
    Amount: Number(otherExpenses.amount || 0)
 
  };

  await saveOtherExpenses(payload);
  alert("✅ บันทึกเรียบร้อย");
  setCurrentStep(5);
};

  
  // -----------------------------
  // ✅ UI helpers
  // -----------------------------
  const remain =
    otherExpenses.costCenter
      ? (costcenterList.find((c) => String(c.Dept_Code) === String(otherExpenses.costCenter))?.CC_Remain || 0)
      : 0;

  return (
    <>
      {currentStep >= 4 && (
        <fieldset className="form-block">
          <legend className="form-block-title">ค่าใช้จ่ายอื่น ๆ (ถ้ามี)</legend>

          <table className="form-table">
            <tbody>
              <tr>
                {/* ✅ ชื่อพนักงาน + search dropdown */}
                <td style={{ width: "50%", verticalAlign: "top" }}>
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
                      name="empName"
                      value={otherExpenses.empName || ""}
                      onChange={handleNameChange}
                      onKeyDown={handleNameKeyDown}
                      className="form-input"
                      placeholder="พิมพ์ชื่อ หรือรหัสพนักงาน (อย่างน้อย 2 ตัว)"
                      autoComplete="off"
                    />

                    <div style={{ fontSize: 12, color: "#6b7280" }}>
                      {isSearching ? "กำลังค้นหา..." : "พิมพ์เพื่อค้นหา และกดเลือกจากรายการ"}
                    </div>

                    {!!expensesErrors?.empName && <p className="error-text">{expensesErrors.empName}</p>}

                    {/* Dropdown list */}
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
                          {searchList.map((emp, idx) => {
                            const name = emp?.EMP_ThaiName ?? emp?.name ?? "-";
                            const empId = emp?.EMP_ID ?? emp?.empId ?? "";
                            const email = emp?.EMP_Email ?? emp?.email ?? "";

                            return (
                              <div
                                key={empId || emp?.EMP_RowId || idx}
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
                                <div style={{ fontWeight: 700, color: "#111827" }}>{name}</div>
                                <div style={{ fontSize: 12, color: "#6b7280" }}>
                                  {empId ? `รหัส: ${empId}` : ""} {email ? `• ${email}` : ""}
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
                </td>

                {/* ✅ Cost Center dropdown */}
                <td style={{ width: "50%", verticalAlign: "top" }}>
                  <label className="form-label">Cost Center</label>

                  <select
                    name="costCenter"
                    value={otherExpenses.costCenter || ""}
                    onChange={handleExpensesInputChange}
                    className="form-input"
                    disabled={!otherExpenses.empRowId || isLoadingCC}
                    title={!otherExpenses.empRowId ? "กรุณาเลือกพนักงานก่อน" : ""}
                    style={{
                      opacity: !otherExpenses.empRowId ? 0.85 : 1,
                    }}
                  >
                    <option value="">
                      {!otherExpenses.empRowId
                        ? "-- เลือกพนักงานก่อน --"
                        : isLoadingCC
                          ? "กำลังโหลด Cost Center..."
                          : "-- เลือก Cost Center --"}
                    </option>

                    {!isLoadingCC &&
                      costcenterList.map((cc) => (
                        <option key={cc.CC_RowId} value={String(cc.Dept_Code)}>
                          {cc.Dept_DescEN} ({cc.Dept_Code})
                        </option>
                      ))}
                  </select>

                  {!!expensesErrors?.costCenter && <p className="error-text">{expensesErrors.costCenter}</p>}

                  {!!otherExpenses.costCenter && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: "10px 12px",
                        border: "1px solid #e5e7eb",
                        borderRadius: 10,
                        background: "#fafafa",
                        fontSize: 12,
                        color: "#374151",
                      }}
                    >
                      งบคงเหลือ: <b>{Number(remain || 0).toLocaleString()}</b> บาท
                    </div>
                  )}
                </td>
              </tr>

              <tr>
                <td colSpan="2">
                  <label className="form-label">ระบุรายการค่าใช้จ่าย</label>
                  <input
                    type="text"
                    name="description"
                    value={otherExpenses.description || ""}
                    onChange={handleExpensesInputChange}
                    className="form-input"
                    placeholder="เช่น ค่าเดินทาง, ค่าที่พัก"
                  />
                  {!!expensesErrors?.description && <p className="error-text">{expensesErrors.description}</p>}
                </td>
              </tr>

              <tr>
                <td style={{ width: "50%" }}>
                  <label className="form-label">เป็นเงิน (บาท)</label>
                  <input
                    type="number"
                    name="amount"
                    value={otherExpenses.amount || ""}
                    onChange={handleExpensesInputChange}
                    className="form-input"
                    placeholder="บาท"
                    min="0"
                  />
                  {!!expensesErrors?.amount && <p className="error-text">{expensesErrors.amount}</p>}
                </td>
                <td />
              </tr>
            </tbody>
          </table>

          {/* ✅ ปุ่มชิดขวา */}
          <div
            className="trainee-form-inline"
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 16,
            }}
          >
            <div
              className="trainee-form-inline"
              style={{
                display: "flex",
                justifyContent: "flex-end", // ✅ ชิดขวา
                marginTop: 16,
              }}
            >
              <button
    type="button"
    onClick={handleSaveExpenses}
    className="save-trainee-button"
    disabled={isLoadingCC}
    title={isLoadingCC ? "กำลังโหลด Cost Center..." : ""}
  >
    💾 บันทึกข้อมูล
  </button>
              <button
                type="button"
                onClick={handleNext}
                className="save-trainee-button"
              >
                ➡️ ถัดไป
              </button>
            </div>

          </div>
        </fieldset>
      )}
    </>
  );
}
