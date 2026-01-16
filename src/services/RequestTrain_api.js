// src/api/RequestTrain_api.js
const API_BASE_URL = "http://localhost:4000/api/request-train";

const API_BASE_URLL = "http://localhost:4000/api/auth";

const API_BASE_URL_train = "http://localhost:4000/api/request-train";

export async function generateDocNo() {
  try {
    const response = await fetch(`${API_BASE_URLL}/generate-docno`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error calling generateDocNo API:", error);
    throw new Error(error.message || "Internal Server Error");
  }
}


/**
 * 🔹 Search Employee (Auto Suggest)
 * @param {string} query - ข้อความที่ใช้ค้นหา (รหัสพนักงานหรือชื่อ)
 */
 export async function searchEmployee(query) {
  try {
    if (!query || query.trim().length < 2) {
      return [];
    }

    const response = await fetch(
      `http://localhost:4000/api/auth/employee/search?q=${encodeURIComponent(query)}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    console.log("✅ Employee search result:", data);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error calling searchEmployee API:", error);
    return [];
  }
}


/**
 * 🔹 Get Dropdown Data (Format, Type, Status, Province, Country)
 */
export async function getDropdowns() {
  try {
    const response = await fetch(`${API_BASE_URL}/dropdowns`, {
      method: "GET",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error calling getDropdowns API:", error);
    return {};
  }
}

/**
 * 🔹 Save Training Request (Block 1)
 * @param {object} payload - ข้อมูลฟอร์ม block1
 */
 export async function saveBlock1(payload) {
  try {
    const response = await fetch(`${API_BASE_URL_train}/save-block1`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error calling saveBlock1 API:", error);
    throw new Error(error.message || "Internal Server Error");
  }
}

/**
 * 🔹 Save Trainee List (หลังจากมี docNo แล้ว)
 */
 // ✅ บันทึกผู้เข้าอบรม
export async function saveTrainee(payload) {
  try {
    const response = await fetch(`${API_BASE_URL}/trainee/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    return await response.json();
  } catch (error) {
    console.error("Error saveTrainee:", error);
    return { success: false };
  }
}

// ✅ โหลดรายการผู้เข้าอบรมตาม session_id
export async function getTraineeList(sessionId) {
  try {
    const response = await fetch(`${API_BASE_URL}/trainee/list?sessionId=${sessionId}`);
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error("Error getTraineeList:", error);
    return [];
  }
}

/**
 * 🔹 Save Date Ranges (ช่วงวันอบรม)
 */
 export async function saveTrainingSessions(payload) {
  try {
    const response = await fetch(`${API_BASE_URL}/save-sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error saving training sessions:", error);
    return { success: false, message: error.message };
  }
}

// ===============================
// Activity (แผนงานหลังการอบรม)
// ===============================
export async function saveActivity(payload) {
  console.log(111111)
  try {
    const res = await fetch(
      `${API_BASE_URL_train}/activities`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("❌ saveActivity error:", err);
    throw err;
  }
}

export async function deleteActivity(activityRowId) {
  try {
    const res = await fetch(
      `${API_BASE_URL_train}/activities/${activityRowId}`,
      {
        method: "DELETE",
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || "Delete failed");
    }

    return data;
  } catch (err) {
    console.error("❌ deleteActivity error:", err);
    throw err;
  }
}

export async function getCoordinatorFromSession() {
  console.log('getCoordinatorFromSession')
  const res = await fetch(
    `${API_BASE_URL_train}/coordinator/me`,
    {
      method: "GET",
      credentials: "include", // ✅ สำคัญมาก (ส่ง session cookie)
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to load coordinator");
  }

  return await res.json(); // ✅ fetch ต้องแปลงเอง
}

export async function searchCoordinator(keyword) {
  const res = await fetch(
    `${API_BASE_URL_train}/coordinator/search?q=${encodeURIComponent(keyword)}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (!res.ok) throw new Error("Search coordinator failed");
  return await res.json();
}

// src/services/RequestTrain_api.js
export async function saveCoordinator(payload) {
  const res = await fetch(`${API_BASE_URL_train}/coordinator/save`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new Error(msg || "Save coordinator failed");
  }

  return await res.json(); // { success, action, rowId }
}
 
  

// RequestTrain_api.js
export const fetchCostcenters = async ({ sitesRowId } = {}) => {
  const qs = new URLSearchParams();
  if (sitesRowId) qs.set("sitesRowId", String(sitesRowId));

  const res = await fetch(`${API_BASE_URL_train}/costcenters?${qs.toString()}`, {
    credentials: "include",
  });

  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || data.error || "โหลด CostCenter ไม่สำเร็จ");
  return Array.isArray(data.data) ? data.data : [];
};

export const saveOtherExpenses = async (payload) => {
  const res = await fetch(`${API_BASE_URL_train}/other-expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || data.error || `HTTP ${res.status}`);
  }
  return data;
};

export const updateOtherExpenses = async (id, payload) => {
  const res = await fetch(`${API_BASE_URL_train}/other-expenses/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || data.error || `HTTP ${res.status}`);
  }
  return data;
};

// RequestTrain_api.js
export async function uploadAttachments(formData, requestId) {
  const res = await fetch(`${API_BASE_URL_train}/upload-attachments/${requestId}`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || `Upload failed (${res.status})`);
  }
  return data;
}


export async function submitRequestSendEmail(rowId) {
  const res = await fetch(`${API_BASE_URL_train}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rowId }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || `Submit failed (${res.status})`);
  }
  return data;
}