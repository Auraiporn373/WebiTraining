 
const API_BASE_URL = "http://localhost:4000/api/auth";

 
export async function loginUser(username, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // ✅ cookie session
      body: JSON.stringify({ username, password }),
    });

    // 🔹 ตรวจสอบสถานะการตอบกลับ
    if (!response.ok) {
      if (response.status === 401) {
        alert("❌ ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      } else if (response.status >= 500) {
        alert("⚠️ เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ กรุณาลองใหม่ภายหลัง");
      } else {
        alert(`⚠️ ไม่สามารถเข้าสู่ระบบได้ (${response.status})`);
      }
      return null; // หยุดทำงานต่อ
    }

    const data = await response.json();

    // ✅ ตรวจสอบว่ามี error message จาก backend หรือไม่
    if (data.error) {
      alert(`❌ ${data.error}`);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Login error:", error);
    alert(
      "❗ ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต"
    );
    return null;
  }
}
 

export async function getSession() {
  try {
    const response = await fetch(`${API_BASE_URL}/session`, {
      method: "GET",
      credentials: "include",
    });
    return await response.json();
  } catch (error) {
    console.error("Session error:", error);
    return null;
  }
}

 

export async function logoutUser() {
  try {
    const response = await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
    return await response.json();
  } catch (error) {
    console.error("Logout error:", error);
    return null;
  }
}