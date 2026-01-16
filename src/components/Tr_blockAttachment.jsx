// src/components/training/Tr_blockAttachment.jsx
import React, { useMemo, useRef, useState } from "react";
import { uploadAttachments, submitRequestSendEmail } from "../services/RequestTrain_api";
import "../Outsidetraining/RequestTrain.css";

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v = v / 1024;
    i++;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export default function Tr_blockAttachment({
  currentStep,
  files,
  setFiles,
  docInfo, // ต้องมี rowId, docNo หลัง saveBlock1
  coordinatorEmail, // ✅ รับจาก Block 6 (coordinator.email)
}) {
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false); // ✅ ต้องอัปโหลดสำเร็จก่อนถึงส่งคำร้องได้
  const [submitting, setSubmitting] = useState(false);

  // ✅ เพิ่มไฟล์ (กันซ้ำด้วยชื่อ+size+lastModified) + reset uploaded เมื่อมีการเปลี่ยนไฟล์
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    setFiles((prev) => {
      const exists = new Set(prev.map((f) => `${f.name}_${f.size}_${f.lastModified}`));
      const merged = [...prev];
      for (const f of selectedFiles) {
        const key = `${f.name}_${f.size}_${f.lastModified}`;
        if (!exists.has(key)) merged.push(f);
      }
      return merged;
    });

    setUploaded(false); // ✅ เลือกไฟล์ใหม่ = ต้องอัปโหลดใหม่

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ✅ ลบไฟล์ + reset uploaded
  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setUploaded(false);
  };

  // ✅ ล้างไฟล์ทั้งหมด + reset uploaded
  const clearAll = () => {
    if (files.length === 0) return;
    const ok = window.confirm("ต้องการลบไฟล์ทั้งหมดที่เลือกไว้หรือไม่?");
    if (!ok) return;
    setFiles([]);
    setUploaded(false);
  };

  // ✅ Upload จริง + Insert DB (ผ่าน API Node)
  const handleFileUpload = async () => {
    if (files.length === 0) {
      alert("กรุณาเลือกไฟล์ก่อนอัปโหลด");
      return;
    }

    const requestId = docInfo?.rowId; // ✅ ใช้ rowId
    if (!requestId) {
      alert("ยังไม่มี rowId (กรุณาบันทึก Block1 ก่อน แล้วค่อยอัปโหลดไฟล์)");
      return;
    }

    // ✅ ค่าที่ต้อง insert (ปรับเป็นค่าจริงจาก session/docInfo ได้ภายหลัง)
    const proRowId = "2";
    const docType = "2";
    const userId = "585611";
    const sites = "BPK";

    try {
      setUploading(true);

      const fd = new FormData();
      fd.append("request_id", String(requestId));
      fd.append("proRowId", String(proRowId));
      fd.append("docType", String(docType));
      fd.append("userId", String(userId));
      fd.append("sites", String(sites));

      for (const f of files) fd.append("files", f);

      const res = await uploadAttachments(fd);

      setUploaded(true); // ✅ อัปโหลดสำเร็จแล้วเท่านั้นถึงส่งคำร้องได้
      alert("อัปโหลดสำเร็จ");
      console.log("upload result:", res);
    } catch (err) {
      console.error(err);
      setUploaded(false);
      alert(err?.message || "อัปโหลดไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  };

  // ✅ ส่งคำร้อง + ส่ง Email (ต้องอัปโหลดสำเร็จก่อน)
  const submitRequest = async () => {
    try {
      if (!docInfo?.rowId  ) {
        alert("กรุณาบันทึก Block1 ก่อนส่งคำร้อง");
        return;
      }
 

      setSubmitting(true);

      await submitRequestSendEmail(docInfo.rowId);

      alert("ส่งคำร้องและส่งอีเมลเรียบร้อยแล้ว");
    } catch (err) {
      console.error(err);
      alert(err?.message || "ส่งคำร้องไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ ปุ่มกดส่ง: ต้องอัปโหลดสำเร็จก่อนเท่านั้น
  const handleFinalSubmit = () => {
    if (!uploaded) {
      alert("กรุณากดอัปโหลดไฟล์ให้เรียบร้อยก่อนส่งคำร้อง");
      return;
    }

    if (submitting) return;

    const confirmSubmit = window.confirm("คุณต้องการส่งคำขออบรมนี้ใช่หรือไม่?");
    if (confirmSubmit) submitRequest();
  };

  const totalSize = useMemo(
    () => files.reduce((sum, f) => sum + (f?.size || 0), 0),
    [files]
  );

  // ✅ ปุ่มอัปโหลดกดได้เมื่อมี rowId และมีไฟล์
  const canUpload = Boolean(docInfo?.rowId) && files.length > 0;

  return (
    <>
      {currentStep >= 7 && (
        <fieldset className="form-block">
          <legend className="form-block-title">แนบไฟล์รายละเอียดการอบรม</legend>

          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <div style={{ color: "#374151", fontSize: 14, lineHeight: 1.5 }}>
              แนบไฟล์ เช่น กำหนดการอบรม
              <div style={{ color: "#6b7280", fontSize: 12, marginTop: 4 }}>
                รองรับเลือกหลายไฟล์ • สามารถลบไฟล์ที่เลือกได้ก่อนส่งคำร้อง
              </div>

              {!docInfo?.rowId && (
                <div style={{ color: "#b91c1c", fontSize: 12, marginTop: 6 }}>
                  * ต้องบันทึก Block1 ให้ได้ rowId ก่อน จึงอัปโหลดไฟล์ได้
                </div>
              )}

              {/* ✅ แสดงสถานะอัปโหลด */}
              {docInfo?.rowId && files.length > 0 && (
                <div style={{ fontSize: 12, marginTop: 6, color: uploaded ? "#15803d" : "#b45309" }}>
                  {uploaded ? "✅ อัปโหลดไฟล์แล้ว" : "⚠️ ยังไม่ได้อัปโหลด (ต้องกดอัปโหลดก่อนส่งคำร้อง)"}
                </div>
              )}

              {/* ✅ แสดงเตือน email ผู้ประสานงาน */}
              {!coordinatorEmail && (
                <div style={{ color: "#b91c1c", fontSize: 12, marginTop: 6 }}>
                  * กรุณากรอกอีเมลผู้ประสานงาน (Block 6) ก่อนส่งคำร้อง
                </div>
              )}
            </div>

            <div
              style={{
                background: "#f9fafb",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: "10px 12px",
                minWidth: 220,
                textAlign: "right",
              }}
            >
              <div style={{ fontSize: 12, color: "#6b7280" }}>สรุปไฟล์ที่เลือก</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>
                {files.length} ไฟล์
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>รวม {formatBytes(totalSize)}</div>
            </div>
          </div>

          <div
            className="file-upload"
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              padding: 12,
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="form-input"
              multiple
              style={{ flex: 1 }}
              disabled={uploading || submitting}
            />

            <button
              type="button"
              onClick={handleFileUpload}
              disabled={uploading || submitting || !canUpload}
              className="upload-button"
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid #2563eb",
                background: uploading || submitting || !canUpload ? "#93c5fd" : "#2563eb",
                color: "#fff",
                fontWeight: 700,
                cursor: uploading || submitting || !canUpload ? "not-allowed" : "pointer",
              }}
              title={!docInfo?.rowId ? "ต้องบันทึก Block1 ก่อน" : "อัปโหลดไฟล์"}
            >
              {uploading ? "กำลังอัปโหลด..." : "📤 อัปโหลด"}
            </button>

            <button
              type="button"
              onClick={clearAll}
              disabled={files.length === 0 || uploading || submitting}
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                background: files.length === 0 ? "#f3f4f6" : "#fff",
                color: "#111827",
                fontWeight: 600,
                cursor: files.length === 0 || uploading || submitting ? "not-allowed" : "pointer",
              }}
              title="ล้างไฟล์ทั้งหมด"
            >
              ล้าง
            </button>
          </div>

          <div style={{ marginTop: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <h4 className="trainee-list-title" style={{ margin: 0 }}>
                ไฟล์ที่เลือก
              </h4>
              {files.length === 0 && (
                <span style={{ fontSize: 13, color: "#6b7280" }}>ยังไม่มีไฟล์ที่เลือก</span>
              )}
            </div>

            {files.length > 0 && (
              <div
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 14,
                  overflow: "hidden",
                  background: "#fff",
                }}
              >
                {files.map((file, index) => (
                  <div
                    key={`${file.name}_${file.size}_${file.lastModified}_${index}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "10px 12px",
                      borderBottom: index === files.length - 1 ? "none" : "1px solid #f1f5f9",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          color: "#111827",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxWidth: 520,
                        }}
                        title={file.name}
                      >
                        {file.name}
                      </div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>
                        {formatBytes(file.size)} {file.type ? `• ${file.type}` : ""}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      disabled={uploading || submitting}
                      style={{
                        padding: "8px 10px",
                        borderRadius: 10,
                        border: "1px solid #fecaca",
                        background: "#fff",
                        color: "#b91c1c",
                        fontWeight: 700,
                        cursor: uploading || submitting ? "not-allowed" : "pointer",
                        whiteSpace: "nowrap",
                      }}
                      title="ลบไฟล์นี้"
                    >
                      ลบ
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ✅ ปุ่มส่งคำร้องกึ่งกลาง + ต้องอัปโหลดก่อน */}
          <div className="submit-wrapper">
            <button
              type="button"
              className="btn-submit"
              onClick={handleFinalSubmit}
              disabled={!uploaded || uploading || submitting || !coordinatorEmail}
              title={!uploaded ? "กรุณาอัปโหลดไฟล์ก่อนส่งคำร้อง" : ""}
            >
              {submitting ? "กำลังส่ง..." : "ส่งคำร้อง"}
            </button>
          </div>
        </fieldset>
      )}
    </>
  );
}
