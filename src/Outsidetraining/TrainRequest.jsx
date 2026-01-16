import React, { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import { useNavigate } from "react-router-dom";
import "./RequestTrain.css";
import { getSession, logoutUser } from "../services/Login_api";
import { generateDocNo, saveBlock1 } from "../services/RequestTrain_api";

import {
  Tr_blockDoc,
  Tr_blockTrainingdate,
  Tr_blockEmpTraining,
  Tr_blockExpenses,
  Tr_blockActivity,
  Tr_blockCoordinator,
  Tr_blockAttachment,
} from "../components";

export default function RequestTrain({ setAuthenticated }) {
  const navigate = useNavigate();

  // -------------------- STATE หลัก --------------------
  const [session, setSession] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [docInfo, setDocInfo] = useState({});
  // ✅ เพิ่มตรงนี้
  const [traineeList, setTraineeList] = useState([]); // รายชื่อผู้เข้าอบรม
  const [sessionInfo, setSessionInfo] = useState({}); // รายละเอียด session (Block 2)

  const [dropdowns, setDropdowns] = useState({
    status: [],
    format: [],
    type: [],
    country: [],
    province: [],
  });

  // -------------------- Block 1 --------------------
  const [block1, setBlock1] = useState({
    format: "",
    type: "",
    topic: "",
    institution: "",
    location: "",
    province: "",
    country: "ไทย",
    paymentDate: "",
    courseType: "Clinical",
    reason: "",
    objective: "",
    schedule: "",
  });

  // 🔹 ตั้งค่าเริ่มต้นให้ province = "กรุงเทพมหานคร"
  useEffect(() => {
    if (dropdowns.province?.length > 0 && !block1.province) {
      const bangkok = dropdowns.province.find(
        (p) => p.PT_Name === "กรุงเทพมหานคร"
      );
      if (bangkok) {
        setBlock1((prev) => ({
          ...prev,
          province: bangkok.PT_RowId,
        }));
      }
    }
  }, [dropdowns.province]);

  const handleSaveBlock1 = async () => {
    try {
      if (!block1.format || !block1.type || !block1.topic) {
        alert("กรุณากรอกข้อมูลให้ครบก่อนบันทึก");
        return;
      }

      // ✅ สร้าง payload ส่งไป backend
      const payload = {
        prefix: "HRD",
        format: block1.format,
        type: block1.type,
        topic: block1.topic,
        institution: block1.institution,
        location: block1.location,
        province: block1.province,
        country: block1.country,
        paymentDate: block1.paymentDate,
        courseType: block1.courseType,
        reason: block1.reason,
        objective: block1.objective,
        schedule: block1.schedule,
        status: dropdowns.status[0]?.status_id || 1,
        createdBy: session?.emp_id || "system",
      };

      console.log("📤 ส่งข้อมูล block1 ไป RequestTrain_api:", payload);

      // ✅ เรียก API
      const result = await saveBlock1(payload);

      if (!result || result.success === false) {
        throw new Error(result.message || "บันทึกไม่สำเร็จ");
      }

      // ✅ อัปเดต docNo + request_id กลับมา
      setDocInfo({
        docNo: result.docNo,
        rowId: result.request_id,
      });

      alert(`บันทึกข้อมูลสำเร็จ! หมายเลขคำร้อง: ${result.docNo}`);

      // ✅ ไป Block ถัดไป
      setCurrentStep(2);
    } catch (err) {
      console.error("❌ handleSaveBlock1 error:", err);
      alert("เกิดข้อผิดพลาด: " + err.message);
    }
  };




  // -------------------- Block 2 --------------------
  const [dateRanges, setDateRanges] = useState([{ startDate: "", endDate: "" }]);
  const validateBlock2 = () => dateRanges.every((r) => r.startDate && r.endDate);
  // 🔹 คำนวณจำนวนวันทั้งหมด
  const calculateTotalDays = () => {
    let totalDays = 0;
    dateRanges.forEach((range) => {
      if (range.startDate && range.endDate) {
        const start = new Date(range.startDate);
        const end = new Date(range.endDate);
        const diff = (end - start) / (1000 * 60 * 60 * 24) + 1;
        if (diff > 0) totalDays += diff;
      }
    });
    return totalDays;
  };

  // 🔹 เมื่อเปลี่ยนวันที่เริ่ม/สิ้นสุด
  const handleDateChange = (index, field, value) => {
    setDateRanges((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  // 🔹 เพิ่มช่วงวันที่ใหม่
  const handleAddDateRange = () => {
    setDateRanges((prev) => [...prev, { startDate: "", endDate: "" }]);
  };


  // -------------------- Block 3 --------------------
  const [trainees, setTrainees] = useState([]);
  const [traineeForm, setTraineeForm] = useState({
    employeeId: "",
    travel: "",
    registrationFee: "",
    receivesAllowance: "",
  });
  const [traineeErrors, setTraineeErrors] = useState({});

  const handleTraineeInputChange = (e) => {
    const { name, value } = e.target;
    setTraineeForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveTrainee = (e) => {
    e.preventDefault();
    const errors = {};

    if (!/^\d{6}$/.test(traineeForm.employeeId))
      errors.employeeId = "รหัสพนักงานต้องเป็นตัวเลข 6 หลัก";
    if (!traineeForm.travel) errors.travel = "กรุณาเลือกการเดินทาง";
    if (
      traineeForm.registrationFee === "" ||
      isNaN(traineeForm.registrationFee) ||
      Number(traineeForm.registrationFee) < 0
    )
      errors.registrationFee = "กรุณากรอกค่าลงทะเบียนที่ถูกต้อง";
    if (!traineeForm.receivesAllowance)
      errors.receivesAllowance = "กรุณาเลือกสถานะค่าเบี้ยเลี้ยง";

    if (Object.keys(errors).length > 0) {
      setTraineeErrors(errors);
      return;
    }

    setTrainees((prev) => [...prev, { ...traineeForm }]);
    setTraineeForm({
      employeeId: "",
      travel: "",
      registrationFee: "",
      receivesAllowance: "",
    });
    setTraineeErrors({});
  };

  // -------------------- Block 4 --------------------
  const [otherExpenses, setOtherExpenses] = useState({
    description: "",
    costCenter: "",
    amount: "",
  });
  const [expensesErrors, setExpensesErrors] = useState({});

  // -------------------- Block 5 --------------------
  const [activities, setActivities] = useState([]);
  const [activityForm, setActivityForm] = useState({
    activity: "",
    responsibleId: "",
    activityDateFrom: "",
    activityDateTo: "",
    expectedOutcome: "",
  });
  const [activityErrors, setActivityErrors] = useState({});

  // -------------------- Block 6 --------------------
  const [coordinator, setCoordinator] = useState({
    name: "",
    email: "",
    internalPhone: "",
    externalPhone: "",
    mobilePhone: "",
    reason: "",
    additionalDetails: "",
  });
  const [coordinatorErrors, setCoordinatorErrors] = useState({});

  // -------------------- Block 7 --------------------
  const [files, setFiles] = useState([]);

  // -------------------- ฟังก์ชันหลัก --------------------
  const handleSubmit = () => {
    if (!coordinator.email) {
      alert("กรุณากรอกอีเมลผู้ประสานงาน");
      return;
    }

    console.log("✅ Form submitted:", {
      docInfo,
      block1,
      dateRanges,
      trainees,
      otherExpenses,
      activities,
      coordinator,
      files,
    });

    alert("ส่งคำร้องเรียบร้อย!");
  };

  // -------------------- โหลดข้อมูลเริ่มต้น --------------------
  useEffect(() => {
    async function fetchSession() {
      try {
        const data = await getSession();
        if (data.error) {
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

  useEffect(() => {
    async function loadDropdownData() {
      try {
        // ✅ เรียก API เพื่อโหลด master data (ไม่ต้องส่ง prefix)
        const result = await generateDocNo();

        // ✅ โหลดเฉพาะ dropdowns
        setDropdowns({
          status: result.status || [],
          format: result.format || [],
          type: result.type || [],
          country: result.country || [],
          province: result.province || [],
        });
      } catch (error) {
        console.error("Load dropdown data failed:", error);
        alert("โหลดข้อมูล Master ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      }
    }

    loadDropdownData();
  }, []);



  const handleLogout = async () => {
    await logoutUser();
    setAuthenticated(false);
    navigate("/login");
  };

  // -------------------- RENDER --------------------
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        username={session ? session.EmplNameTH : "Loading..."}
        position={session ? session.PositionNameEN : ""}
        department={session ? session.DepartmentNameEN : ""}
        onLogout={handleLogout}
        isAdmin={true}
      />

      <div className="main-wrapper">
        <div className="form-container">
          <form>
            {/* ✅ Block 1 */}
            <Tr_blockDoc
              block1={block1}
              setBlock1={setBlock1}
              dropdowns={dropdowns}
              docInfo={docInfo}
              currentStep={currentStep}
              handleSaveBlock1={handleSaveBlock1}
            />

            {/* ✅ Block 2 */}
            {currentStep >= 2 && (
              <Tr_blockTrainingdate
                currentStep={currentStep}
                dateRanges={dateRanges}
                setDateRanges={setDateRanges}
                calculateTotalDays={calculateTotalDays}
                handleAddDateRange={handleAddDateRange}
                handleDateChange={handleDateChange}
                setCurrentStep={setCurrentStep}
                docInfo={docInfo}  // ✅ เพิ่มบรรทัดนี้
              />



            )}

            {/* ✅ Block 3 */}
            {currentStep >= 3 && (
              <Tr_blockEmpTraining
                currentStep={currentStep}
                traineeForm={traineeForm}
                setTraineeForm={setTraineeForm}
                traineeErrors={traineeErrors}
                handleTraineeInputChange={handleTraineeInputChange}
                traineeList={traineeList}
                setTraineeList={setTraineeList}
                setCurrentStep={setCurrentStep}
                docInfo={docInfo}
              />

            )}

            {/* ✅ Block 4 */}
            {currentStep >= 4 && (
              <Tr_blockExpenses
                currentStep={currentStep}
                otherExpenses={otherExpenses}
                setOtherExpenses={setOtherExpenses}
                setExpensesErrors={setExpensesErrors} 
                expensesErrors={expensesErrors}
                setCurrentStep={setCurrentStep}
                docInfo={docInfo} 
              />
            )}

            {/* ✅ Block 5 */}
            {currentStep >= 5 && (
              <Tr_blockActivity
                currentStep={currentStep}
                activityForm={activityForm}
                setActivityForm={setActivityForm}
                activityErrors={activityErrors}
                setActivityErrors={setActivityErrors}
                activities={activities}
                setActivities={setActivities}
                setCurrentStep={setCurrentStep}
                traineeForm={traineeForm}
                setTraineeForm={setTraineeForm}
                traineeErrors={traineeErrors}
                docInfo={docInfo}
              />
            )}

            {/* ✅ Block 6 */}
            {currentStep >= 6 && (
              <Tr_blockCoordinator
                currentStep={currentStep}
                coordinator={coordinator}
                setCoordinator={setCoordinator}
                coordinatorErrors={coordinatorErrors}
                setCoordinatorErrors={setCoordinatorErrors}
                setCurrentStep={setCurrentStep}
                handleSubmit={handleSubmit}
                docInfo={docInfo}
              />
            )}

            {/* ✅ Block 7 */}
            {currentStep >= 7 && (
            <Tr_blockAttachment
            currentStep={currentStep}
            files={files}
            setFiles={setFiles}
            handleSubmit={handleSubmit}
            setCurrentStep={setCurrentStep}
            docInfo={docInfo}
            coordinatorEmail={coordinator.email}   // ✅ เพิ่ม
          />
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
