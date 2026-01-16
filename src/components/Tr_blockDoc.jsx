// src/components/training/Tr_blockDoc.jsx
import React from "react";

export default function Tr_blockDoc({
  block1,
  setBlock1,
  dropdowns,
  docInfo,
  currentStep,
  handleSaveBlock1,
}) {
  return (
    <>
      {currentStep >= 1 && (
        <fieldset className="form-block">
          <legend className="form-block-title">ใบขออนุมัติอบรม/ดูงาน</legend>

          <table className="form-table clean-form">
            <tbody>
              {/* 🔹 หมายเลขคำร้อง */}
              <tr>
                <td>
                  <label className="form-label">หมายเลขคำร้อง</label>
                  <input
                    type="text"
                    className="form-input readonly"
                    value={docInfo?.docNo || ""}
                    readOnly
                  />
                </td>
                <td>
                  <label className="form-label">สถานะคำร้อง</label>
                  <input
                    type="text"
                    className="form-input readonly"
                    value={
                      dropdowns.status?.length > 0
                        ? dropdowns.status[0].status_name_th
                        : "เอกสารใหม่"
                    }
                    readOnly
                  />
                </td>
                <td>
                  <label className="form-label">วันที่ขอคำร้อง</label>
                  <input
                    type="text"
                    className="form-input readonly"
                    value={new Date().toLocaleString("th-TH", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    readOnly
                  />
                </td>
              </tr>

              {/* 🔹 รายละเอียดการอบรม */}
              <tr>
                <td>
                  <label className="form-label">รูปแบบ</label>
                  <select
                    className="form-select required-field"
                    value={block1.format}
                    onChange={(e) =>
                      setBlock1({ ...block1, format: e.target.value })
                    }
                    required
                  >
                    <option value="">-- เลือกรูปแบบ --</option>
                    {dropdowns.format?.map((f, i) => (
                      <option key={i} value={f.format_name_th}>
                        {f.format_name_th}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <label className="form-label">ประเภทการอบรม</label>
                  <select
                    className="form-select required-field"
                    value={block1.type}
                    onChange={(e) =>
                      setBlock1({ ...block1, type: e.target.value })
                    }
                    required
                  >
                    <option value="">-- เลือกประเภทหลักสูตร --</option>
                    {dropdowns.type?.map((t, i) => (
                      <option key={i} value={t.type_id}>
                        {t.type_name_th}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <label className="form-label">ประเภทของหลักสูตร</label>
                  <div className="toggle-group">
                    {["Clinical", "Non Clinical"].map((v) => (
                      <label
                        key={v}
                        className={`toggle-button ${block1.courseType === v ? "active" : ""
                          }`}
                      >
                        <input
                          type="radio"
                          name="courseType"
                          value={v}
                          checked={block1.courseType === v}
                          onChange={(e) =>
                            setBlock1({
                              ...block1,
                              courseType: e.target.value,
                            })
                          }
                        />
                        {v}
                      </label>
                    ))}
                  </div>
                </td>
              </tr>

              {/* 🔹 หัวข้อ/เรื่อง */}
              <tr>
                <td colSpan="2">
                  <label className="form-label">หัวข้อ/เรื่อง</label>
                  <textarea
                    className="form-input pretty-input wide-input required-field"
                    value={block1.topic}
                    onChange={(e) =>
                      setBlock1({ ...block1, topic: e.target.value })
                    }
                    placeholder="เช่น การพัฒนาทักษะการสื่อสารสำหรับหัวหน้างาน"
                    rows="3"
                    required
                  />
                </td>
              </tr>

              {/* 🔹 สถานที่ */}
              <tr>
                <td>
                  <label className="form-label">โดยสถาบัน</label>
                  <input
                    type="text"
                    className="form-input required-field"
                    value={block1.institution}
                    onChange={(e) =>
                      setBlock1({
                        ...block1,
                        institution: e.target.value,
                      })
                    }
                    placeholder="ชื่อสถาบัน"
                    required
                  />
                </td>
                <td>
                  <label className="form-label">สถานที่อบรม</label>
                  <input
                    type="text"
                    className="form-input required-field"
                    value={block1.location}
                    onChange={(e) =>
                      setBlock1({ ...block1, location: e.target.value })
                    }
                    placeholder="สถานที่"
                    required
                  />
                </td>
                <td>
                  <label className="form-label">จังหวัด</label>
                  <select
                    className="form-select required-field"
                    value={block1.province}
                    onChange={(e) =>
                      setBlock1({ ...block1, province: e.target.value })
                    }
                    required
                  >
                    <option value="">-- เลือกจังหวัด --</option>
                    {dropdowns.province?.map((p, i) => (
                      <option key={i} value={p.PT_RowId}>
                        {p.PT_Name}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>

              <tr>
                <td>
                  <label className="form-label">ประเทศ</label>
                  <select
                    className="form-select required-field"
                    value={block1.country}
                    onChange={(e) =>
                      setBlock1({ ...block1, country: e.target.value })
                    }
                    required
                  >
                    <option value="">-- เลือกประเทศ --</option>
                    {dropdowns.country?.map((c, i) => (
                      <option key={i} value={c.Country_Thai}>
                        {c.Country_Thai}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <label className="form-label">
                    วันสุดท้ายของการชำระเงินค่าลงทะเบียน{" "}
                  </label>
                  <input
                    type="date"
                    className="form-input required-field"
                    value={block1.paymentDate}
                    onChange={(e) =>
                      setBlock1({
                        ...block1,
                        paymentDate: e.target.value,
                      })
                    }
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </td>
                <td></td>
              </tr>

              {/* 🔹 รายละเอียดเพิ่มเติมเมื่อเลือกรูปแบบ "ดูงาน" */}
              {block1.format === "ดูงาน" && (
                <tr>
                  <td colSpan="3">
                    <div className="visit-extra-block">
                      <h4 className="visit-section-title">
                        รายละเอียดเพิ่มเติม (เฉพาะดูงาน)
                      </h4>

                      <div className="form-group">
                        <label className="form-label required">
                          หลักการเหตุผล:
                        </label>
                        <textarea
                          className="form-textarea"
                          value={block1.reason || ""}
                          onChange={(e) =>
                            setBlock1({
                              ...block1,
                              reason: e.target.value,
                            })
                          }
                          placeholder="อธิบายหลักการและเหตุผลของการดูงาน"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label required">วัตถุประสงค์:</label>
                        <textarea
                          className="form-textarea"
                          value={block1.objective || ""}
                          onChange={(e) =>
                            setBlock1({
                              ...block1,
                              objective: e.target.value,
                            })
                          }
                          placeholder="ระบุวัตถุประสงค์ของการดูงาน"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label required">กำหนดการ:</label>
                        <textarea
                          className="form-textarea"
                          value={block1.schedule || ""}
                          onChange={(e) =>
                            setBlock1({
                              ...block1,
                              schedule: e.target.value,
                            })
                          }
                          placeholder="ระบุรายละเอียดกำหนดการโดยสังเขป"
                          required
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* 🔹 ปุ่มบันทึก */}
          {currentStep === 1 && (
            <div className="button-right">
              <button
                type="button"
                className="save-button"
                onClick={handleSaveBlock1}
              >
                💾 บันทึกข้อมูล
              </button>
            </div>
          )}
        </fieldset>
      )}
    </>
  );
}
