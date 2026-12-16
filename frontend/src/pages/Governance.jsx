import React, { useState } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Lock,
  AlertTriangle,
} from "lucide-react";

export default function Governance() {
  const [safetyMode, setSafetyMode] = useState("Strict Mode");
  const [isResetting, setIsResetting] = useState(false);

  const [rules, setRules] = useState([
    {
      rule: "High-Risk Keywords (Violence, Harm, Threats)",
      status: "Active (Strict Mode)",
      count: "14 Overrides",
      type: "critical",
    },
    {
      rule: "Harmful Intent Classification (Social Engineering)",
      status: "Active (Local AI Classifier)",
      count: "3 Interceptions",
      type: "warning",
    },
    {
      rule: "Data Exfiltration Pattern Scanner",
      status: "Active",
      count: "0 Triggers",
      type: "secure",
    },
  ]);

  const handleResetCounters = () => {
    setIsResetting(true);
    setTimeout(() => {
      setRules((prev) => prev.map((r) => ({ ...r, count: "0 Triggers" })));
      setIsResetting(false);
    }, 800);
  };

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto pb-10">
      {/* Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" /> Responsible
            Communication Governance
          </h2>
          <p className="text-xs text-slate-500">
            Configured safety classifiers governing unmonitored offline mesh
            transmissions.
          </p>
        </div>

        <button
          onClick={handleResetCounters}
          disabled={isResetting}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all flex items-center gap-1.5 shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isResetting ? "animate-spin" : ""}`}
          />
          Reset Audit Counters
        </button>
      </div>

      {/* Main Governance Rules List */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Active Safety Protocols
            </h3>
            <p className="text-xs text-slate-400">
              Real-time heuristics inspecting outgoing mesh payload
            </p>
          </div>
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-lg border border-emerald-100 flex items-center gap-1">
            <Lock className="w-3 h-3" /> Air-Gapped Firewall Active
          </span>
        </div>

        <div className="space-y-3">
          {rules.map((r, i) => (
            <div
              key={i}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-50/60 rounded-xl border border-slate-200/60 hover:border-blue-200 transition-all gap-3"
            >
              <div className="space-y-1">
                <p className="font-bold text-sm text-slate-800">{r.rule}</p>
                <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {r.status}
                </p>
              </div>
              <span className="px-3 py-1.5 bg-white text-slate-700 text-xs font-bold rounded-lg border border-slate-200 shadow-xs shrink-0 font-mono">
                {r.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info Box */}
      <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-2xl flex items-center gap-3 text-xs text-blue-900">
        <AlertTriangle className="w-5 h-5 text-blue-600 shrink-0" />
        <p className="leading-relaxed">
          Governance rules are locally enforced on each mesh node via embedded
          heuristics. Edits require master node authorization token.
        </p>
      </div>
    </div>
  );
}
