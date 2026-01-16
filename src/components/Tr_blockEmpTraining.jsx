// src/components/training/Tr_blockEmpTraining.jsx
import React, { useState, useEffect, useRef } from "react";
import { saveTrainee, getTraineeList, searchCoordinator } from "../services/RequestTrain_api";
import "../Outsidetraining/RequestTrain.css";

export default function Tr_blockEmpTraining({
  currentStep,
  traineeForm,
  setTraineeForm,
  traineeErrors,
  handleTraineeInputChange,
  traineeList,
  setTraineeList,
  setCurrentStep,
  docInfo,
  sessionInfo,
}) {
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [costcenterList, setCostcenterList] = useState([]);
  const [travelTypes, setTravelTypes] = useState([]);
  const [mappedCostcenter, setMappedCostcenter] = useState(false);

  // -----------------------------
  // ✅ Employee Search dropdown states (แทน EmployeeSelector)
  // -----------------------------
  const [empQuery, setEmpQuery] = useState("");
  const [searchList, setSearchList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const nameWrapRef = useRef(null);
  const debounceRef = useRef(null);

  // โหลดประเภทการเดินทาง
  useEffect(() => {
    async function fetchTravelTypes() {
      try {
        const res = await fetch("http://localhost:4000/api/request-train/travel-types");
        const data = await res.json();
        if (data.success) setTravelTypes(data.data);
      } catch (err) {
        console.error("โหลดข้อมูลประเภทการเดินทางไม่สำเร็จ:", err);
      }
    }
    fetchTravelTypes();
  }, []);

  // โหลด costcenter
  useEffect(() => {
    async function fetchCostcenters() {
      try {
        const res = await fetch("http://localhost:4000/api/request-train/costcenters");
        const data = await res.json();
        if (data.success) setCostcenterList(data.data);
      } catch (err) {
        console.error("โหลด costcenter ไม่สำเร็จ:", err);
      }
    }
    fetchCostcenters();
  }, []);

  // Auto set costcenter ตาม Dept_Code เมื่อโหลด traineeList ครั้งแรก
  useEffect(() => {
    if (mappedCostcenter) return;
    if (!traineeList || traineeList.length === 0) return;

    const updated = traineeList.map((t) => ({
      ...t,
      costcenter_id: t.Dept_Code || "",
    }));

    setTraineeList(updated);
    setMappedCostcenter(true);
  }, [traineeList, mappedCostcenter, setTraineeList]);

  // เปลี่ยน costcenter ทีละแถว
  const handleChangeCostcenter = (index, value) => {
    const updated = [...traineeList];
    updated[index].costcenter_id = value;
    setTraineeList(updated);
  };

  // -----------------------------
  // ✅ click outside ปิด dropdown
  // -----------------------------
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
  // ✅ เลือกพนักงานจาก dropdown
  // -----------------------------
  const applyEmployee = (emp) => {
    const EMP_RowId = emp?.EMP_RowId ?? emp?.empRowId ?? emp?.rowId ?? null;
    const EMP_ID = emp?.EMP_ID ?? emp?.empId ?? emp?.employeeId ?? emp?.employee_id ?? "";
    const EMP_ThaiName = emp?.EMP_ThaiName ?? emp?.name ?? emp?.fullName ?? "";
  
    // ✅ สำคัญ: setSelectedEmployee ให้มี field มาตรฐานที่ backend ใช้
    setSelectedEmployee({
      ...emp,
      EMP_RowId,
      EMP_ID: String(EMP_ID || "").trim(),
      EMP_ThaiName: EMP_ThaiName || "",
    });
  
    setEmpQuery(EMP_ThaiName || String(EMP_ID || ""));
    setShowDropdown(false);
    setSearchList([]);
    setActiveIndex(-1);
  };
  

  // -----------------------------
  // ✅ onChange: พิมพ์ค้นหา + debounce
  // -----------------------------
  const handleNameChange = (e) => {
    const value = e.target.value;
    setEmpQuery(value);

    // ถ้าพิมพ์ใหม่เอง ให้ clear employee ที่เลือกไว้ก่อน
    setSelectedEmployee(null);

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
        const list = await searchCoordinator(value.trim()); // ✅ ค้นหา employee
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
  // ✅ คีย์บอร์ด ↑ ↓ Enter Esc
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
  // บันทึกข้อมูลผู้เข้าอบรม
  // -----------------------------
  const handleSaveTrainee = async () => {
    try {
      if (!docInfo?.rowId) {
        return alert("❌ กรุณาบันทึกข้อมูลใบคำร้อง (Block 1) ก่อน");
      }

      if (!selectedEmployee) {
        return alert("❌ กรุณาเลือกพนักงานก่อนบันทึก");
      }

      if (!traineeForm.travel_id) {
        return alert("❌ กรุณาเลือกประเภทการเดินทาง");
      }

      if (!traineeForm.registrationFee || Number(traineeForm.registrationFee) <= 0) {
        return alert("❌ กรุณากรอกค่าลงทะเบียนให้ถูกต้อง");
      }

      if (!traineeForm.allowanceOption) {
        return alert("❌ กรุณาเลือกตัวเลือกการรับเบี้ยเลี้ยง");
      }
      const empId = String(selectedEmployee?.EMP_ID || "").trim();
      if (!/^\d{6}$/.test(empId)) {
        return alert("❌ กรุณาเลือกพนักงานจากรายการ (ต้องมีรหัสพนักงาน 6 หลัก)");
      }
      
      const payload = {
        sessionId: docInfo.rowId,
        employee: {
          emp_id: String(selectedEmployee.EMP_RowId || "").trim(),
          emp_name_th: selectedEmployee.EMP_ThaiName,
          position_rowId: selectedEmployee.Position_RowId || "",
          position_name: selectedEmployee.Position_DescEN || "",
          dept_code: selectedEmployee.Dept_Code || "",
          dept_name: selectedEmployee.Dept_DescEN || "",
          travel_type: traineeForm.travel_id,
          register_fee: traineeForm.registrationFee || 0,
          remark: traineeForm.remark || "",
          hiredate: selectedEmployee.Hiredate || "",
          hireYEAR: selectedEmployee.HireYEAR || "",
          hireMONTH: selectedEmployee.HireMONTH || "",
          allowance_option: traineeForm.allowanceOption || "",
          allowance_amount: traineeForm.allowanceAmount || 0,
          PayGroup_RowId: selectedEmployee.PayGroup_RowId || "",
          SITES: selectedEmployee.SITES || "",
          Sites_RowId: selectedEmployee.Sites_RowId || "",
        },
      };
 console.log(selectedEmployee.Dept_Code)
      // const result = await saveTrainee(payload);
      // setCurrentStep(4);

      // if (!result?.success) {
      //   console.error(result);
      //   return alert("❌ บันทึกข้อมูลไม่สำเร็จ");
      // }

      let result;
try {
  result = await saveTrainee(payload);
  console.log("saveTrainee result =", result);
} catch (err) {
  console.error("saveTrainee THROW =", err);
  alert("❌ API error: " + (err?.message || err));
  return;
}

if (!result?.success) {
  console.error("saveTrainee success=false:", result);
  alert("❌ บันทึกไม่สำเร็จ: " + (result?.message || "ไม่ทราบสาเหตุ"));
  return;
}

// ✅ ค่อย set step เมื่อ success จริง
setCurrentStep(4);


      const updatedList = await getTraineeList(docInfo.rowId);
      setMappedCostcenter(false);
      setTraineeList(updatedList);

      // reset form
      setTraineeForm({
        employeeId: "",
        travel: "",
        registrationFee: "",
        receivesAllowance: "",
        remark: "",
        allowanceOption: "",
      });

      // reset search
      setSelectedEmployee(null);
      setEmpQuery("");
      setSearchList([]);
      setShowDropdown(false);
      setActiveIndex(-1);

      alert("✅ บันทึกสำเร็จ!");
    } catch (err) {
      console.error("❌ handleSaveTrainee error:", err);
      alert("เกิดข้อผิดพลาด: " + err.message);
    }
  };

  return (
    <>
      {currentStep >= 3 && (
        <fieldset className="form-block">
          <legend className="form-block-title">รายชื่อผู้เข้าอบรม</legend>

          {/* Block กรอกข้อมูล */}
          <div className="trainee-form-inline">
            {/* ✅ เปลี่ยนจาก EmployeeSelector -> search dropdown */}
            <div className="form-group small" ref={nameWrapRef} style={{ position: "relative" }}>
              <label className="form-label">ชื่อพนักงาน</label>

              <input
                type="text"
                name="empSearch"
                value={empQuery}
                onChange={handleNameChange}
                onKeyDown={handleNameKeyDown}
                className="form-input"
                placeholder="พิมพ์ชื่อ หรือรหัสพนักงาน (อย่างน้อย 2 ตัว)"
                autoComplete="off"
              />

              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>
                {isSearching ? "กำลังค้นหา..." : "พิมพ์เพื่อค้นหา และกดเลือกจากรายการ"}
              </div>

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
                          <div style={{ fontWeight: 600, color: "#111827" }}>{name}</div>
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

              {/* ✅ show chosen */}
              {selectedEmployee && (
                <div style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>
                  เลือกแล้ว: {selectedEmployee.EMP_ThaiName} ({selectedEmployee.EMP_ID})
                </div>
              )}
            </div>

            <div className="form-group small">
              <label className="form-label">การเดินทาง</label>
              <select
                name="travel_id"
                value={traineeForm.travel_id || ""}
                onChange={handleTraineeInputChange}
                className="form-select"
              >
                <option value="">-- เลือก --</option>
                {travelTypes.map((t) => (
                  <option key={t.travel_id} value={t.travel_id}>
                    {t.travel_name_th} {t.travel_name_en ? `(${t.travel_name_en})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group tiny">
              <label className="form-label">ค่าลงทะเบียน</label>
              <input
                type="number"
                name="registrationFee"
                value={traineeForm.registrationFee}
                onChange={handleTraineeInputChange}
                className="form-input"
                min="0"
              />
            </div>

            <div className="form-group small">
              <label className="form-label">การรับเบี้ยเลี้ยง</label>
              <select
                name="allowanceOption"
                value={traineeForm.allowanceOption}
                onChange={handleTraineeInputChange}
                className="form-select"
              >
                <option value="">-- เลือก --</option>
                <option value="receive">รับเบี้ยเลี้ยง</option>
                <option value="not_receive">ไม่รับเบี้ยเลี้ยง</option>
              </select>
            </div>

            <div className="form-group button">
              <button type="button" onClick={handleSaveTrainee} className="save-trainee-button">
                💾 บันทึกข้อมูล
              </button>
            </div>
          </div>

          {/* ตารางข้อมูล */}
          {traineeList.length > 0 && (
            <>
              <h3 className="budget-title">ข้อมูลงบประมาณของแต่ละบุคคล</h3>

              <table className="budget-table">
                <thead>
                  <tr>
                    <th>รหัสพนักงาน</th>
                    <th>ชื่อ-นามสกุล</th>
                    <th>Costcenter</th>
                    <th>ยอดเงินคงเหลือ</th>
                    <th>ใช้ไป</th>
                    <th>รวมยอดใช้ไป</th>
                    <th>คงเหลือหลังใช้</th>
                  </tr>
                </thead>

                <tbody>
                  {traineeList.map((t, i) => {
                    const used = Number(t.total_cost || 0);
                    const remainAfter = Number(t.budget_remain || 0) - used;

                    return (
                      <tr key={`bud-${i}`}>
                        <td>{t.emp_id}</td>
                        <td>{t.emp_name_th}</td>

                        <td>
                          <select
                            value={t.costcenter_id || t.Dept_Code || ""}
                            onChange={(e) => handleChangeCostcenter(i, e.target.value)}
                          >
                            <option value="">-- เลือก --</option>
                            {costcenterList.map((c) => (
                              <option key={c.CC_RowId} value={String(c.Dept_Code)}>
                                {c.Dept_DescEN}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="text-right">
                          {(
                            costcenterList.find(
                              (c) => String(c.Dept_Code) === String(t.Dept_Code)
                            )?.CC_Remain || 0
                          ).toLocaleString()}
                        </td>

                        <td className="text-right">{used.toLocaleString()}</td>
                        <td className="text-right">{Number(t.used_total || 0).toLocaleString()}</td>

                        <td
                          className={`text-right ${
                            remainAfter < 0 ? "budget-negative" : "budget-positive"
                          }`}
                        >
                          {remainAfter.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}
        </fieldset>
      )}
    </>
  );
}
