import React from "react";
import {
  Radar,
  Shield,
  MessageSquare,
  Settings,
  Activity,
  ShieldAlert,
  LogOut,
  X,
} from "lucide-react";
import { logoutUser } from "../utils/jwtAuth";

export default function Sidebar({
  activeTab,
  setActiveTab,
  mobileMenuOpen,
  setMobileMenuOpen,
  setIsAuthenticated,
}) {
  // Direct localStorage se role nikal kar check karo taaki prop mismatch ka koi chance hi na rahe
  const currentRole = localStorage.getItem("mesh_role") || "user";
  const isAdmin = currentRole.toLowerCase().trim() === "admin";

  const allNavItems = [
    { id: "radar", label: "Device Radar", icon: Radar, adminOnly: false },
    { id: "chat", label: "Secure Chat", icon: MessageSquare, adminOnly: false },
    { id: "admin", label: "Node Management", icon: Shield, adminOnly: true },
    {
      id: "governance",
      label: "Safety Governance",
      icon: ShieldAlert,
      adminOnly: true,
    },
    {
      id: "forensics",
      label: "Audit & Forensics",
      icon: Activity,
      adminOnly: true,
    },
    {
      id: "settings",
      label: "System Settings",
      icon: Settings,
      adminOnly: false,
    },
  ];

  // Agar admin nahi hai, toh admin-only items filter out ho jayenge
  const navItems = isAdmin
    ? allNavItems
    : allNavItems.filter((item) => !item.adminOnly);

  const handleLogout = () => {
    localStorage.removeItem("mesh_role");
    localStorage.removeItem("token");
    localStorage.removeItem("mesh_jwt_token");
    localStorage.removeItem("mesh_username");
    localStorage.removeItem("mesh_alias");
    try {
      logoutUser();
    } catch (e) {}
    setIsAuthenticated(false);
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-4 shadow-sm transition-transform duration-300 md:static md:translate-x-0 ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div>
        <div className="flex items-center justify-between px-2 py-4 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-xl shadow-md shadow-blue-500/20">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-wide text-slate-900">
                Aetheris
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                AI-Secure Offline Comm
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-slate-500 hover:text-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-blue-50 text-blue-600 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-500">
              Local AI Engine ({isAdmin ? "Admin Mode" : "Operator"})
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <p className="text-xs text-slate-700 font-medium">
            Loaded & Running (1.35B)
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all border border-rose-100"
        >
          <LogOut className="w-4 h-4" /> Disconnect / Logout
        </button>
      </div>
    </aside>
  );
}
