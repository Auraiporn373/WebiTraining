// src/components/EmployeeSelector.jsx
import React, { useState, useEffect } from "react";
import { searchEmployee } from "../services/RequestTrain_api";

export default function EmployeeSelector({
  traineeForm,
  setTraineeForm,
  traineeErrors,
  onSelectEmployee,   // ✅ รับ callback มาจาก parent
}) {
  const [employeeList, setEmployeeList] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // 🔍 เรียก API เมื่อพิมพ์ 3 ตัวขึ้นไป
  useEffect(() => {
    if (query.length < 3) {
      setEmployeeList([]);
      return;
    }

    const delay = setTimeout(async () => {
      console.log("🔍 searching:", query);
      const result = await searchEmployee(query);
      console.log("✅ result:", result);
      if (result.length > 0) console.log("🧩 sample record:", result[0]);
      setEmployeeList(result);
    }, 300);

    return () => clearTimeout(delay);
  }, [query]);

  // 🧩 เมื่อเลือกพนักงานจากรายการ
  const handleSelectEmployee = (value) => {
    const selected = employeeList.find((e) => e.EMP_ID === value);
    if (selected) {
      setSelectedEmployee(selected);
      setTraineeForm({
        ...traineeForm,
        employeeId: selected.EMP_ID,
        employeeName: selected.EMP_ThaiName || "",
      });
      onSelectEmployee(selected);  // ✅ ส่งค่าออกไปให้ parent จำพนักงาน
    }
  };

  return (
    <td>
      <label className="form-label">รหัสพนักงาน</label>
      <input
        type="text"
        list="employeeList"
        name="employeeId"
        value={traineeForm.employeeId}
        onChange={(e) => {
          const val = e.target.value;
          setQuery(val);
          setTraineeForm((prev) => ({ ...prev, employeeId: val }));
        }}
        onInput={(e) => handleSelectEmployee(e.target.value)} // ✅ เลือกทันที
        className="form-input"
        placeholder="พิมพ์รหัสหรือชื่อพนักงาน"
        required
      />

      {/* 🔽 รายการ datalist */}
      <datalist id="employeeList">
        {employeeList.map((emp, i) => (
          <option key={i} value={emp.EMP_ID}>
            {emp.EMP_ID} - {emp.EMP_ThaiName}
          </option>
        ))}
      </datalist>

      {/* ❗ error validate */}
      {traineeErrors.employeeId && (
        <p className="error-text">{traineeErrors.employeeId}</p>
      )}

      {/* ✅ แสดงชื่อพนักงานที่เลือก */}
      {selectedEmployee && (
        <p className="text-blue-700 mt-1 text-sm font-medium">
          🙍‍♀️ {selectedEmployee.EMP_ThaiName} ({selectedEmployee.EMP_ID})
        </p>
      )}
    </td>
  );
}
