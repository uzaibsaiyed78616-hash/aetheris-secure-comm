import React, { useState } from "react";
import {
  CheckCircle,
  ShieldCheck,
  Download,
  Activity,
  FileText,
} from "lucide-react";

export default function Forensics() {
  const [auditLogs, setAuditLogs] = useState([
    {
      timestamp: "14:02:15",
      event: "Handshake Success",
      source: "Field Medic Unit 1",
      hash: "[SHA256: 8f...3x7]",
      status: "Verified",
    },
    {
      timestamp: "14:05:42",
      event: "File Integrity Check",
      source: "Command Post",
      hash: "[SHA256: b4...5c1]",
      status: "Passed",
    },
    {
      timestamp: "14:13:11",
      event: "Risk Warning Override",
      source: "Unknown Node",
      hash: '[Content: "Attack"]',
      status: "Logged",
    },
  ]);

  // Export Audit Logs as JSON
  const exportLogBundle = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "forensic_audit_ledger.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 font-sans max-w-6xl mx-auto pb-10">
      {/* Main Ledger Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header Section */}
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" /> Digital
              Forensics & Audit Ledger
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Tamper-evident non-repudiation event log stored locally in SQLite
            </p>
          </div>

          <button
            onClick={exportLogBundle}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" /> Export Log Bundle
          </button>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6">Event Type</th>
                <th className="py-3 px-6">Source Device</th>
                <th className="py-3 px-6">Cryptographic Hash / Checksum</th>
                <th className="py-3 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {auditLogs.map((log, index) => (
                <tr
                  key={index}
                  className="hover:bg-blue-50/30 transition-colors"
                >
                  <td className="py-4 px-6 font-mono text-xs text-slate-500">
                    {log.timestamp}
                  </td>
                  <td className="py-4 px-6 font-semibold text-slate-900">
                    {log.event}
                  </td>
                  <td className="py-4 px-6 text-slate-600 text-xs font-medium">
                    {log.source}
                  </td>
                  <td className="py-4 px-6 font-mono text-xs text-blue-600 bg-slate-50/50 rounded-lg">
                    {log.hash}
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                      <CheckCircle className="w-3 h-3 text-blue-600" />{" "}
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
