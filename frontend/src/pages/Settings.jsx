import React, { useState } from "react";
import {
  Shield,
  Bluetooth,
  Bell,
  Database,
  RefreshCw,
  Check,
  Lock,
  Cpu,
  Globe,
  HardDrive,
} from "lucide-react";

export default function Settings() {
  const [encryptionLevel, setEncryptionLevel] = useState("AES-256");
  const [autoSync, setAutoSync] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto pb-10">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Mesh Node Settings
          </h2>
          <p className="text-xs text-slate-500">
            Configure Bluetooth protocol, security layers, and storage options.
          </p>
        </div>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5"
        >
          {saved ? <Check className="w-3.5 h-3.5" /> : null}
          {saved ? "Saved Settings" : "Save Changes"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Security & Encryption Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Security & Encryption
              </h3>
              <p className="text-xs text-slate-400">
                Manage air-gapped packet protection
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Encryption Protocol
              </label>
              <select
                value={encryptionLevel}
                onChange={(e) => setEncryptionLevel(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
              >
                <option value="AES-256">AES-256 (Military Grade)</option>
                <option value="AES-128">AES-128 (Standard)</option>
                <option value="ChaCha20">ChaCha20 Poly1305</option>
              </select>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <h4 className="text-xs font-semibold text-slate-800">
                  Perfect Forward Secrecy
                </h4>
                <p className="text-[11px] text-slate-400">
                  Change encryption keys per session
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 accent-blue-600 rounded"
              />
            </div>
          </div>
        </div>

        {/* Mesh Network Configuration */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Bluetooth className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Mesh & BLE Settings
              </h3>
              <p className="text-xs text-slate-400">
                Broadcast range and discovery
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-semibold text-slate-800">
                  Auto-Sync Outbox Queue
                </h4>
                <p className="text-[11px] text-slate-400">
                  Deliver offline files instantly on reconnect
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoSync}
                onChange={() => setAutoSync(!autoSync)}
                className="w-4 h-4 accent-blue-600 rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Broadcast Interval (Sec)
              </label>
              <input
                type="number"
                defaultValue={5}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Storage & Local Cache */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 md:col-span-2">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Storage & Offline Cache
              </h3>
              <p className="text-xs text-slate-400">
                Manage browser local storage and queued files
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-semibold text-slate-800">
                Clear Local Outbox & Cache
              </h4>
              <p className="text-[11px] text-slate-400">
                Deletes all pending offline messages and temporary files stored
                locally.
              </p>
            </div>
            <button
              onClick={() => {
                localStorage.clear();
                alert("All local outbox and chat caches cleared!");
              }}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs rounded-xl transition-all border border-rose-200 shrink-0"
            >
              Clear Storage Cache
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
