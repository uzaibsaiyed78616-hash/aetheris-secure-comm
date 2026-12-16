import React, { useState } from "react";
import { Bluetooth } from "lucide-react";
import { registerUser } from "../utils/api";

export default function Register({ setActiveTab }) {
  const [username, setUsername] = useState("");
  const [deviceAlias, setDeviceAlias] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!username || !deviceAlias || !password) return;

    try {
      await registerUser({ username, deviceAlias, password, role });
      setSuccessMsg(true);
      setTimeout(() => {
        setActiveTab("login"); // Redirect to login after 1.5s
      }, 1500);
    } catch (err) {
      setErrorMsg(err.message || "Registration failed. Try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-blue-600 text-white rounded-2xl shadow-md shadow-blue-500/20 mb-2">
            <Bluetooth className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Register New Mesh Node
          </h1>
        </div>

        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-center text-xs text-emerald-700 font-medium">
            Node registered successfully in PostgreSQL! Redirecting...
          </div>
        )}

        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-center text-xs text-rose-600 font-medium">
            {errorMsg}
          </div>
        )}

        {!successMsg && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Name
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Uzaib Saiyad"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Device Alias
              </label>
              <input
                type="text"
                value={deviceAlias}
                onChange={(e) => setDeviceAlias(e.target.value)}
                placeholder="e.g. Alpha-Node-01"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Account Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-slate-800"
              >
                <option value="user">Standard Field Operator (User)</option>
                <option value="admin">Network Administrator (Admin)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Security Passkey
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-slate-800"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              Register Node
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <p className="text-xs text-slate-500">
            Already have an active node identity?{" "}
            <button
              onClick={() => setActiveTab("login")}
              className="text-blue-600 font-bold hover:underline"
            >
              Login Node
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
