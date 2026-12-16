import React, { useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  UserPlus,
  Trash2,
  CheckCircle,
} from "lucide-react";

export default function AdminManagement() {
  const [nodes, setNodes] = useState([
    {
      id: "9D-13-7E-B2",
      alias: "Field Medic Unit 1",
      trust: "Trusted",
      lastConn: "Active Now",
    },
    {
      id: "AA-44-88-12",
      alias: "Command Post",
      trust: "Trusted",
      lastConn: "12m ago",
    },
    {
      id: "FF-11-22-33",
      alias: "Unknown Device",
      trust: "Blocked",
      lastConn: "Blocked 2h ago",
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newAlias, setNewAlias] = useState("");
  const [newId, setNewId] = useState("");

  // Toggle Trust Status (Authorize / Revoke)
  const toggleTrust = (id) => {
    setNodes((prev) =>
      prev.map((node) => {
        if (node.id === id) {
          const nextTrust = node.trust === "Trusted" ? "Blocked" : "Trusted";
          return {
            ...node,
            trust: nextTrust,
            lastConn:
              nextTrust === "Trusted" ? "Just Authorized" : "Blocked by Admin",
          };
        }
        return node;
      }),
    );
  };

  // Delete Node from List
  const deleteNode = (id) => {
    setNodes((prev) => prev.filter((node) => node.id !== id));
  };

  // Add New Node manually
  const handleAddNode = (e) => {
    e.preventDefault();
    if (!newAlias.trim() || !newId.trim()) return;

    const newNode = {
      id: newId.toUpperCase(),
      alias: newAlias,
      trust: "Trusted",
      lastConn: "Newly Added",
    };

    setNodes((prev) => [...prev, newNode]);
    setNewAlias("");
    setNewId("");
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 font-sans max-w-6xl mx-auto pb-10">
      {/* Header Card with Add Action */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" /> Node Trust
            Boundaries & Access Permissions
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage trusted peer whitelists and permanent blacklists for
            Bluetooth socket interlocks.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" /> Register New Node
        </button>
      </div>

      {/* Add Node Popup Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h4 className="font-bold text-slate-900 text-sm">
              Add Authorized Peer Node
            </h4>

            <form onSubmit={handleAddNode} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Device Alias / Name
                </label>
                <input
                  type="text"
                  value={newAlias}
                  onChange={(e) => setNewAlias(e.target.value)}
                  placeholder="e.g., Recon Drone Alpha"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Device MAC / UUID
                </label>
                <input
                  type="text"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  placeholder="e.g., BB-CC-DD-EE"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-sm"
                >
                  Save Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-6">Device ID / MAC</th>
                <th className="py-3 px-6">Custom Alias</th>
                <th className="py-3 px-6">Trust Status</th>
                <th className="py-3 px-6">Last Connection</th>
                <th className="py-3 px-6 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {nodes.map((node, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-mono text-xs text-slate-500">
                    {node.id}
                  </td>
                  <td className="py-4 px-6 font-semibold text-slate-900">
                    {node.alias}
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        node.trust === "Trusted"
                          ? "bg-blue-50 text-blue-700 border border-blue-100"
                          : "bg-red-50 text-red-700 border border-red-100"
                      }`}
                    >
                      {node.trust === "Trusted" ? (
                        <UserCheck className="w-3 h-3 text-blue-600" />
                      ) : (
                        <UserX className="w-3 h-3" />
                      )}
                      {node.trust}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-600 text-xs font-medium">
                    {node.lastConn}
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => toggleTrust(node.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all shadow-xs ${
                        node.trust === "Trusted"
                          ? "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                          : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                      }`}
                    >
                      {node.trust === "Trusted"
                        ? "Revoke Access"
                        : "Authorize Node"}
                    </button>

                    <button
                      onClick={() => deleteNode(node.id)}
                      className="p-1.5 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl transition-all border border-slate-200 inline-flex items-center"
                      title="Delete Node"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
