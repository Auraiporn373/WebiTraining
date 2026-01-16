import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../Navbar/Navbar";
import "../PagesDefault/PageMain.css";
import { getSession, logoutUser } from "../services/Login_api";

// 🔹 ปุ่มต่างสี + แนวนอน
const buttons = [
  {
    label: "อบรมภายนอก",
    subtitle: "หลักสูตรจากสถาบันภายนอก",
    icon: "🌐",
    path: "/outside", 
    animateType: "rotate",
    iconSize: "text-[17rem]", // 🔹 ขนาดไอคอนใหญ่พิเศษ
    color: "from-sky-400 to-blue-600", // 💙 ฟ้า
  },
  {
    label: "อบรมภายใน",
    subtitle: "หลักสูตรที่จัดโดยองค์กร",
    icon: "🏢",
    path: "/internal",
    color: "from-pink-500 to-rose-600", // 💖 ชมพู
    animateType: "float",
    iconSize: "text-[16rem]", // 🔹 เล็กลงนิด
  },
  {
    label: "อบรมออนไลน์",
    subtitle: "คอร์สเรียนผ่านระบบ e-Learning",
    icon: "💻",
    path: "/online",
    color: "from-emerald-400 to-green-600", // 💚 เขียว
  },
];


function ButtonCard({ label, subtitle, icon, color, onClick, delay, animateType }) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      onClick={onClick}
      className={`button-card relative bg-gradient-to-br ${color} text-white p-10 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col items-center justify-center overflow-hidden`}
    >
      {/* เอฟเฟกต์แสงเบา ๆ */}
      <motion.div
        className="absolute inset-0 opacity-20 bg-white blur-2xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.25, 0.1] }}
        transition={{ repeat: Infinity, duration: 5 }}
      />

      {/* ✅ ไอคอน: หมุน / ลอย */}
      <motion.div
        className="z-10 text-9xl mb-6 drop-shadow-xl filter brightness-125"
        animate={
          animateType === "float"
            ? { y: [0, -10, 0] }
            : { rotate: [0, 360] }
        }
        transition={{
          repeat: Infinity,
          repeatType: "loop",
          duration: animateType === "float" ? 2.5 : 6,
          ease: "easeInOut",
        }}
      >
        {icon}
      </motion.div>

      {/* ข้อความ */}
      <h2 className="z-10 text-2xl font-bold mb-1">{label}</h2>
      <p className="z-10 text-base opacity-90">{subtitle}</p>
    </motion.button>
  );
}

export default function PageMain({ setAuthenticated }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);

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

  const handleButtonClick = (path) => {
    if (path) navigate(path);
  };

  const handleLogout = async () => {
    await logoutUser();
    setAuthenticated(false);
    navigate("/login");
  };

  return (
    <div className="app-container">
      <Navbar
        username={session ? session.EmplNameTH : "Loading..."}
        onLogout={handleLogout}
        isAdmin={true}
      />
  
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="button-grid"
      >
        {buttons.map((button, index) => (
          <ButtonCard
            key={index}
            label={button.label}
            subtitle={button.subtitle}
            icon={button.icon}
            color={button.color}
            onClick={() => handleButtonClick(button.path)}
            delay={index * 0.2}
            animateType={button.animateType}
          />
        ))}
      </motion.div>
    </div>
  );
  
}
