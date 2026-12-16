import React, { useState, useEffect } from "react";
import {
  Wifi,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Bluetooth,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Activity,
  Lock,
  Power,
  Search,
  Signal,
  Download,
  Send,
  Inbox,
} from "lucide-react";

export default function Radar({
  setActiveTab,
  setTargetDevice,
  devices,
  setDevices,
  syncOutboxQueue,
}) {
  const [isScanning, setIsScanning] = useState(true);
  const [manualMac, setManualMac] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [pingingId, setPingingId] = useState(null);

  // Outbox Count State for UI indicator
  const [outboxCounts, setOutboxCounts] = useState({});

  useEffect(() => {
    // Load pending outbox counts for all devices
    const counts = {};
    devices.forEach((dev) => {
      const queue = JSON.parse(
        localStorage.getItem(`outbox_${dev.id}`) || "[]",
      );
      counts[dev.id] = queue.length;
    });
    setOutboxCounts(counts);
  }, [devices]);

  // Handle Manual Connection with Store & Forward Sync Check
  const handleDirectConnect = (e) => {
    e.preventDefault();
    if (!manualMac.trim()) return;
    const formattedMac = manualMac.toUpperCase();

    let target = devices.find(
      (d) =>
        d.id === formattedMac ||
        d.alias?.toLowerCase() === manualMac.toLowerCase(),
    );
    if (!target) {
      target = {
        id: formattedMac,
        alias: `Node [${formattedMac}]`,
        rssi: -50,
        latency: 18,
        status: "Trusted",
        isOnline: true,
      };
      setDevices((prev) => [target, ...prev]);
    }

    // Check Outbox Sync on Connect
    if (syncOutboxQueue) {
      syncOutboxQueue(target.id);
    }

    setTargetDevice(target);
    setActiveTab("chat");
  };

  // Pair / Trust Unknown Node
  const handlePairDevice = (index) => {
    const updated = [...devices];
    updated[index].status = "Trusted";
    setDevices(updated);
  };

  // Simulate Live Ping Test
  const handlePingTest = (id) => {
    setPingingId(id);
    setTimeout(() => {
      setDevices((prev) =>
        prev.map((dev) => {
          if (dev.id === id) {
            return { ...dev, latency: Math.floor(10 + Math.random() * 40) };
          }
          return dev;
        }),
      );
      setPingingId(null);
    }, 1000);
  };

  // Export Node Log
  const exportNodeLogs = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(devices, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "mesh_nodes_backup.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const filteredDevices = devices.filter(
    (d) =>
      d.alias.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.id.includes(searchQuery.toUpperCase()),
  );

  return (
    <div className="space-y-6 font-sans">
      {/* Direct Mesh Connect Box */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 rounded-2xl text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Bluetooth className="w-5 h-5 animate-pulse" /> Direct Mesh Connect
            (Store & Forward)
          </h3>
          <p className="text-xs text-blue-100">
            Enter MAC/UUID or Username. Offline messages will auto-queue & sync
            on connection.
          </p>
        </div>
        <form
          onSubmit={handleDirectConnect}
          className="flex gap-2 w-full md:w-auto"
        >
          <input
            type="text"
            value={manualMac}
            onChange={(e) => setManualMac(e.target.value)}
            placeholder="e.g. NodeName or MAC"
            className="px-4 py-2 bg-white/10 border border-blue-300/30 rounded-xl text-xs w-full md:w-56 font-mono focus:outline-none focus:bg-white/20 text-white placeholder-blue-200"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-white text-blue-600 font-bold text-xs rounded-xl hover:bg-blue-50 transition-all flex items-center gap-1 shrink-0 shadow-sm"
          >
            Connect <ArrowRight className="w-3 h-3" />
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Central Radar Animation Box */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span
              className={`relative flex h-3 w-3 ${isScanning ? "animate-pulse" : ""}`}
            >
              <span
                className={`absolute inline-flex h-full w-full rounded-full ${isScanning ? "bg-blue-400" : "bg-slate-300"}`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${isScanning ? "bg-blue-600" : "bg-slate-400"}`}
              ></span>
            </span>
            <span className="text-xs font-bold text-slate-700">
              {isScanning ? "Scanning Airwaves..." : "Scan Paused"}
            </span>
          </div>

          <button
            onClick={() => setIsScanning(!isScanning)}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-blue-600 transition-colors"
          >
            <RefreshCw
              className={`w-5 h-5 ${isScanning ? "animate-spin" : ""}`}
            />
          </button>

          <div className="relative w-48 h-48 md:w-60 md:h-60 flex items-center justify-center my-4">
            <div
              className={`absolute w-full h-full border border-blue-200 rounded-full ${isScanning ? "animate-ping duration-1000" : ""}`}
            ></div>
            <div className="absolute w-36 h-36 border border-blue-200/60 rounded-full"></div>
            <div className="absolute w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center animate-pulse">
              <Wifi className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            Zero-Config Air-Gapped Mesh Protocol with Live Status Sync
          </p>
        </div>

        {/* Diagnostic & Utility Panel */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Power className="w-4 h-4 text-emerald-400" /> System
                Diagnostics
              </h3>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono">
                ONLINE
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="flex justify-between text-xs border-b border-slate-800 pb-2 text-slate-400">
                <span>Encryption Protocol</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> AES-256
                </span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-800 pb-2 text-slate-400">
                <span>Offline Queue Mode</span>
                <span className="text-blue-400 font-bold">
                  Active (Store & Forward)
                </span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-800 pb-2 text-slate-400">
                <span>Total Nodes Visible</span>
                <span className="text-white font-bold">
                  {devices.length} Active
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            <button
              onClick={exportNodeLogs}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 border border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" /> Export Node
              Logs (JSON)
            </button>
            <button
              onClick={() =>
                alert("Broadcast signal sent to all surrounding nodes!")
              }
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-xs font-bold rounded-xl transition-all shadow-sm"
            >
              Broadcast Identity
            </button>
          </div>
        </div>
      </div>

      {/* Peer Nodes Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3 bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Discovered Peer Nodes
            </h3>
            <p className="text-xs text-slate-400">
              Live online/offline tracking & automatic outbox message syncing
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by alias or MAC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent focus:outline-none w-full text-slate-700"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/30">
                <th className="py-3 px-6">Device Alias</th>
                <th className="py-3 px-6">Identifier / MAC</th>
                <th className="py-3 px-6">Live Status</th>
                <th className="py-3 px-6">Offline Queue</th>
                <th className="py-3 px-6">Trust Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredDevices.length > 0 ? (
                filteredDevices.map((dev, i) => {
                  const pendingCount = outboxCounts[dev.id] || 0;
                  const isOnline = dev.isOnline !== false; // Default true if not specified
                  return (
                    <tr
                      key={i}
                      className="hover:bg-blue-50/30 transition-colors group"
                    >
                      <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${isOnline ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`}
                        ></span>
                        {dev.alias}
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-slate-500">
                        {dev.id}
                      </td>
                      <td className="py-4 px-6 text-xs font-medium">
                        {isOnline ? (
                          <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            Online
                          </span>
                        ) : (
                          <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                            Offline
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        {pendingCount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
                            <Inbox className="w-3 h-3" /> {pendingCount} Queued
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium">
                            Synced (0)
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        {dev.status === "Trusted" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                            <CheckCircle className="w-3 h-3 text-blue-600" />{" "}
                            Trusted
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              handlePairDevice(
                                devices.findIndex((d) => d.id === dev.id),
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
                          >
                            <AlertTriangle className="w-3 h-3" /> Pair Node
                          </button>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          onClick={() => handlePingTest(dev.id)}
                          disabled={pingingId === dev.id}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all"
                          title="Test Latency"
                        >
                          {pingingId === dev.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin inline" />
                          ) : (
                            "Ping"
                          )}
                        </button>
                        <button
                          onClick={() => {
                            if (syncOutboxQueue) syncOutboxQueue(dev.id);
                            if (setTargetDevice) setTargetDevice(dev);
                            setActiveTab("chat");
                          }}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-all shadow-xs inline-flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Chat & Sync
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="py-8 text-center text-slate-400 text-xs"
                  >
                    No matching devices found in range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
