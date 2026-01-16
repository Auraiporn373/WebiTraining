import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../css/TrainApprover.css";
import Navbar from "../Navbar/Navbar";

const SITE_OPTIONS = [
  { value: "", label: "All Sites" },
  { value: "BPK", label: "BPK" },
  { value: "BSI", label: "BSI" },
  { value: "DBK", label: "DBK" },
  { value: "BHH", label: "BHH" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "PENDING", label: "PENDING" },
  { value: "WAITING_HOD", label: "WAITING_HOD" },
  { value: "WAITING_MD", label: "WAITING_MD" },
  { value: "APPROVED", label: "APPROVED" },
  { value: "REJECTED", label: "REJECTED" },
];

function formatDMY(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function daysLeft(dueStr) {
  if (!dueStr) return null;
  const due = new Date(dueStr);
  if (Number.isNaN(due.getTime())) return null;
  const now = new Date();
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getStatusClass(status) {
  const s = String(status || "").toUpperCase();
  if (s === "PENDING") return "ta-pill--pending";
  if (s === "WAITING_HOD") return "ta-pill--waiting-hod";
  if (s === "WAITING_MD") return "ta-pill--waiting-md";
  if (s === "APPROVED") return "ta-pill--approved";
  if (s === "REJECTED") return "ta-pill--rejected";
  return "";
}

// ✅ เปลี่ยนให้ตรงกับโปรเจคคุณ
const API_BASE = process.env.REACT_APP_API_BASE || ""; 
// เช่น "http://localhost:3001" หรือ "" ถ้าใช้ proxy ใน package.json

async function fetchApproverRequests({ requestNo, status, startDate, site, signal }) {
  const qs = new URLSearchParams();

  if (requestNo?.trim()) qs.set("requestNo", requestNo.trim());
  if (status) qs.set("status", status);
  if (site) qs.set("site", site);
  if (startDate) qs.set("startDate", startDate); // yyyy-mm-dd

  const res = await fetch(`${API_BASE}/api/train-approver/requests?${qs.toString()}`, {
    method: "GET",
    credentials: "include", // ✅ ถ้าใช้ session cookie
    signal,
    headers: { "Accept": "application/json" },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API error ${res.status}: ${text || res.statusText}`);
  }

  const json = await res.json();
  // รองรับรูปแบบ { success:true, data:[...] } หรือส่ง array ตรง ๆ
  return Array.isArray(json) ? json : (json.data || []);
}

export default function TrainApprover() {
  const session = null;

  const handleLogout = () => {
    console.log("logout");
  };

  const [filters, setFilters] = useState({
    requestNo: "",
    status: "",
    startDate: "",
    site: "",
  });

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFilters({ requestNo: "", status: "", startDate: "", site: "" });
  };

  // ✅ โหลดข้อมูลจาก API ทุกครั้งที่ filters เปลี่ยน (ใส่ debounce กันยิงถี่)
  useEffect(() => {
    const controller = new AbortController();
    let t = null;

    const load = async () => {
      setError("");
      setLoading(true);

      try {
        const data = await fetchApproverRequests({
          ...filters,
          signal: controller.signal,
        });
        setRows(data);
      } catch (err) {
        if (err?.name !== "AbortError") setError(err?.message || "Load failed");
      } finally {
        setLoading(false);
      }
    };

    // ✅ debounce 300ms (พิมพ์ requestNo จะไม่ยิงทุก keystroke)
    t = setTimeout(load, 300);

    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [filters.requestNo, filters.status, filters.startDate, filters.site]);

  // ✅ ถ้า backend กรองให้แล้ว ตรงนี้ก็แค่ใช้ rows ได้เลย
  const filteredRows = useMemo(() => rows, [rows]);

  return (
    <>
      <Navbar
        username={session ? session.EmplNameTH : "Guest"}
        position={session ? session.PositionNameEN : ""}
        department={session ? session.DepartmentNameEN : ""}
        onLogout={handleLogout}
        isAdmin={true}
      />

      <div className="ta-page">
        <div className="ta-header">
          <div>
            <h1 className="ta-title">เอกสารรอดำเนินการ (Train Approver)</h1>
            <div className="ta-subtitle">ค้นหา/กรองรายการคำขอเพื่อดำเนินการอนุมัติ</div>
          </div>

          <div className="ta-count">
            ทั้งหมด: <b>{filteredRows.length}</b> รายการ
          </div>
        </div>

        {/* Filters */}
        <div className="ta-card">
          <div className="ta-filter-grid">
            <div className="ta-field">
              <label>Filter by RequestNo</label>
              <input
                className="ta-input"
                name="requestNo"
                value={filters.requestNo}
                onChange={handleChange}
                placeholder="เช่น TR-2026-00012"
              />
            </div>

            <div className="ta-field">
              <label>Status</label>
              <select
                className="ta-select"
                name="status"
                value={filters.status}
                onChange={handleChange}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="ta-field">
              <label>วันที่เริ่ม (Start Date)</label>
              <input
                className="ta-input"
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="ta-field">
              <label>Site</label>
              <select
                className="ta-select"
                name="site"
                value={filters.site}
                onChange={handleChange}
              >
                {SITE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ta-actions">
            <button className="ta-btn" type="button" onClick={handleReset}>
              Reset
            </button>
          </div>

          {error && <div className="ta-error">❌ {error}</div>}
        </div>

        {/* Table */}
        <div className="ta-table-wrap">
          <div className="ta-table-scroll">
            <table className="ta-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>SITES</th>
                  <th className="ta-sticky-head">RequestNo.</th>
                  <th>Status</th>
                  <th>ผู้อบรม</th>
                  <th>ผู้อนุมัติ</th>
                  <th>Due</th>
                  <th>วันที่เริ่ม</th>
                  <th>วันที่สิ้นสุด</th>
                  <th>หลักสูตร</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={10} className="ta-empty">
                      Loading...
                    </td>
                  </tr>
                ) : filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="ta-empty">
                      ไม่พบข้อมูล
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((r, idx) => {
                    const left = daysLeft(r.due);
                    const isUrgent = typeof left === "number" && left <= 2;

                    return (
                      <tr key={r.id ?? r.requestNo ?? idx} className={isUrgent ? "ta-row-urgent" : ""}>
                        <td>{idx + 1}</td>
                        <td>{r.site}</td>

                        <td className="ta-sticky-col">
                          <Link
                            className="ta-link"
                            to={`/train-request?requestNo=${encodeURIComponent(r.requestNo)}`}
                            title="เปิดรายละเอียดคำขอ"
                          >
                            {r.requestNo}
                          </Link>
                        </td>

                        <td>
                          <span className={`ta-pill ${getStatusClass(r.status)}`}>
                            {r.status}
                          </span>
                        </td>

                        <td>{r.trainee || "-"}</td>
                        <td>{r.approver || "-"}</td>

                        <td>
                          <div className="ta-due">
                            <span className={isUrgent ? "ta-urgent" : ""}>
                              {formatDMY(r.due)}
                            </span>
                            {typeof left === "number" && (
                              <span className={isUrgent ? "ta-urgent-sub" : "ta-due-sub"}>
                                {left >= 0 ? `เหลือ ${left} วัน` : `เลยกำหนด ${Math.abs(left)} วัน`}
                              </span>
                            )}
                          </div>
                        </td>

                        <td>{formatDMY(r.startDate)}</td>
                        <td>{formatDMY(r.endDate)}</td>
                        <td>{r.course || "-"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
