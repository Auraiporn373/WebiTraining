// src/components/training/Tr_blockTrainingdate.jsx
import React from "react";
import { saveTrainingSessions } from "../services/RequestTrain_api"; // ✅ เพิ่มบรรทัดนี้
export default function Tr_blockTrainingdate({
  currentStep,
  dateRanges,
  setDateRanges,
  calculateTotalDays,
  handleAddDateRange,
  handleDateChange,
  setCurrentStep,
  docInfo,
}) {
  return (
    <>
      {currentStep >= 2 && (
        <fieldset className="form-block">
          <legend className="form-block-title">
            ช่วงวันที่อบรม <span>(จำนวนทั้งหมด {calculateTotalDays()} วัน)</span>
          </legend>

          <p className="form-block-note">
            (กรณีที่มีการเดินทางไปกลับ ให้กรอกตามลำดับช่วงอบรม)
          </p>

          {/* 🔁 วนแสดงทุกช่วงวันที่อบรม */}
          {dateRanges.map((range, index) => (
            <div key={index} className="date-range-box">
              <div className="date-header">
                <h4 className="date-title">ช่วงที่ {index + 1} วันที่อบรม *</h4>

                {dateRanges.length > 1 && (
                  <button
                    type="button"
                    className="remove-date-button"
                    onClick={() => {
                      const updated = dateRanges.filter((_, i) => i !== index);
                      setDateRanges(updated);
                    }}
                  >
                    ❌ ลบช่วงนี้
                  </button>
                )}
              </div>

              <div className="date-row">
                {/* วันที่เริ่มอบรม */}
                <div className="date-field">
                  <label className="form-label">วันที่เริ่มอบรม *</label>
                  <input
                    type="date"
                    className="form-input date-compact"
                    value={range.startDate}
                    onChange={(e) =>
                      handleDateChange(index, "startDate", e.target.value)
                    }
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>

                <span className="date-separator">ถึง</span>

                {/* วันที่สิ้นสุดอบรม */}
                <div className="date-field">
                  <label className="form-label">วันที่สิ้นสุดอบรม *</label>
                  <input
                    type="date"
                    className="form-input date-compact"
                    value={range.endDate}
                    onChange={(e) =>
                      handleDateChange(index, "endDate", e.target.value)
                    }
                    min={range.startDate || new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
              </div>
            </div>
          ))}

          {/* ➕ ปุ่มเพิ่มช่วงใหม่ (จำกัดสูงสุด 3 ช่วง) */}
          {dateRanges.length < 3 && (
            <button
              type="button"
              onClick={handleAddDateRange}
              className="add-date-range-button"
            >
              ➕ คลิกเพื่อเพิ่มช่วงวันที่อบรม
            </button>
          )}

          {/* ⏭ ปุ่มถัดไป */}
          {currentStep === 2 && (
  <div className="button-right">
   <button
  type="button"
  className="save-button"
  onClick={async () => {
    const isValid = dateRanges.every((r) => r.startDate && r.endDate);
    if (!isValid) {
      alert("กรุณากรอกช่วงวันที่อบรมให้ครบทุกช่อง");
      return;
    }

    // ✅ ตรวจสอบว่า docInfo.rowId มีค่าจริงไหม
    if (!docInfo?.rowId) {
      alert("ไม่พบ request_id จาก Block 1 กรุณาบันทึกข้อมูลใบคำร้องก่อน");
      return;
    }

    const payload = {
      requestId: docInfo.rowId, // ✅ ต้องมีค่านี้
      dateRanges: dateRanges,
    };

    try {
      const res = await saveTrainingSessions(payload);
      if (res.success) {
        alert("✅ บันทึกช่วงวันที่อบรมสำเร็จ!");
        setCurrentStep(3);
      } else {
        alert("❌ บันทึกไม่สำเร็จ: " + res.message);
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  }}
>
  💾 บันทึกช่วงอบรม
</button>

  </div>
)}

        </fieldset>
      )}
    </>
  );
}
