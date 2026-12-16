import React, { useState, useEffect } from "react";
import { Menu, Lock } from "lucide-react";

export default function Header({ activeTab, setMobileMenuOpen }) {
  const [userName, setUserName] = useState("User");
  const [userInitials, setUserInitials] = useState("AD");
  const [userRole, setUserRole] = useState("user");

  useEffect(() => {
    // Direct localStorage se username aur role nikal lo jo login ke waqt save hua tha
    const storedUsername =
      localStorage.getItem("mesh_username") || localStorage.getItem("username");
    const storedRole = localStorage.getItem("mesh_role") || "user";

    if (storedUsername) {
      setUserName(storedUsername);
      setUserRole(storedRole);

      // Extract initials from full name (e.g., "Uzaib Saiyad" -> "US")
      const nameParts = storedUsername.trim().split(" ");
      if (nameParts.length > 1 && nameParts[1]) {
        setUserInitials(`${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase());
      } else {
        setUserInitials(nameParts[0].slice(0, 2).toUpperCase());
      }
    }
  }, []);

  const titles = {
    radar: "Dashboard & Device Radar",
    chat: "Secure Chat Workspace",
    admin: "Local Admin & Device Management",
    governance: "Responsible Communication Governance",
    forensics: "Digital Forensics & Audit Log",
    settings: "System Settings & Configuration",
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg md:text-xl font-bold text-slate-900">
          {titles[activeTab] || "Aetheris Client"}
        </h2>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-full text-xs font-semibold border border-sky-100">
          <Lock className="w-3.5 h-3.5" /> AES-256 / SHA-256 Active
        </div>

        <div className="flex items-center gap-2.5">
          <div className="text-right hidden md:block">
            <p className="text-xs font-bold text-slate-800">{userName}</p>
            <p className="text-[10px] text-slate-400 capitalize">
              {userRole} Node
            </p>
          </div>
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-blue-600 text-white border-2 border-white shadow-sm flex items-center justify-center font-bold text-xs md:text-sm">
            {userInitials}
          </div>
        </div>
      </div>
    </header>
  );
}
