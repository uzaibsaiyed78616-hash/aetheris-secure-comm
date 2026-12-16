import React, { useState, useEffect, useRef } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Radar from "./pages/Radar";
import Chat from "./pages/Chat";
import AdminManagement from "./pages/AdminManagement";
import Governance from "./pages/Governance";
import Forensics from "./pages/Forensics";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { verifyJwtToken } from "./utils/jwtAuth";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");
const WS_BASE = API_BASE.replace(/^http(s?):\/\//i, (_, s) =>
  s ? "wss://" : "ws://",
);

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("radar");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [targetDevice, setTargetDevice] = useState(null);
  const [userRole, setUserRole] = useState("user");

  const [devices, setDevices] = useState([
    {
      id: "9D-13-7E-B2",
      alias: "Field Medic Unit 1",
      rssi: -45,
      latency: 12,
      status: "Trusted",
      isOnline: true,
    },
    {
      id: "AA-44-88-12",
      alias: "Command Post",
      rssi: -62,
      latency: 45,
      status: "Trusted",
      isOnline: true,
    },
    {
      id: "FF-11-22-33",
      alias: "Scout Drone Alpha",
      rssi: -78,
      latency: 90,
      status: "New (Pending)",
      isOnline: false,
    },
  ]);

  const wsRef = useRef(null);

  useEffect(() => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("mesh_jwt_token");
    if (token) {
      setIsAuthenticated(true);
      const decoded = verifyJwtToken();
      const currentRole = localStorage.getItem("mesh_role");

      if (decoded && decoded.role) {
        setUserRole(decoded.role);
      } else if (currentRole) {
        setUserRole(currentRole);
      }
    }
  }, []);

  // Global WebSocket Connection for Live Status, Sync & Multi-Hop Relay
  useEffect(() => {
    if (!isAuthenticated) return;

    const currentUsername =
      localStorage.getItem("mesh_username") ||
      "Operator_" + Math.floor(Math.random() * 1000);
    const wsUrl = `${WS_BASE}/api/ws/mesh/${encodeURIComponent(currentUsername)}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("Global Mesh WebSocket Connected");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // Handle Live Node Status Broadcasts
        if (data.type === "NODE_STATUS") {
          const { username, status } = data;
          setDevices((prevDevices) => {
            const index = prevDevices.findIndex(
              (d) => d.alias === username || d.id === username,
            );
            if (index !== -1) {
              const updated = [...prevDevices];
              updated[index] = {
                ...updated[index],
                isOnline: status === "online",
              };
              return updated;
            } else {
              return [
                {
                  id: username,
                  alias: username,
                  rssi: -55,
                  latency: 20,
                  status: "Trusted",
                  isOnline: status === "online",
                },
                ...prevDevices,
              ];
            }
          });
        }

        // Handle Multi-Hop Relay Packet Broadcasts
        if (data.type === "MESH_RELAY" || data.target) {
          const senderKey = data.sender || "remote";
          const chatKey = `chat_${senderKey}`;
          const existingChat = JSON.parse(
            localStorage.getItem(chatKey) || "[]",
          );

          const relayedMsg = {
            id: Date.now() + Math.random(),
            sender: senderKey,
            text: data.content,
            file: data.file_data || null,
            fileType: data.fileType || "file",
            hopCount: (data.hopCount || 0) + 1,
            timestamp:
              data.timestamp ||
              new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            status: "delivered",
          };

          localStorage.setItem(
            chatKey,
            JSON.stringify([...existingChat, relayedMsg]),
          );
        }
      } catch (err) {
        console.error("Error parsing global WS message:", err);
      }
    };

    ws.onclose = () => {
      console.log("Global Mesh WebSocket Disconnected");
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [isAuthenticated]);

  const syncOutboxQueue = (targetMac) => {
    const queue = JSON.parse(
      localStorage.getItem(`outbox_${targetMac}`) || "[]",
    );
    if (queue.length > 0) {
      console.log(`Syncing ${queue.length} offline items to ${targetMac}...`);

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        queue.forEach((msg) => {
          wsRef.current.send(
            JSON.stringify({
              target: targetMac,
              content: msg.text || msg.content,
              file_data: msg.file,
              type: msg.file ? "file" : "chat",
              hopCount: 0,
              timestamp: msg.timestamp || new Date().toISOString(),
            }),
          );
        });
      }

      localStorage.removeItem(`outbox_${targetMac}`);
      alert(
        `Success! ${queue.length} offline messages/files synced to node ${targetMac}`,
      );
    }
  };

  useEffect(() => {
    const currentRole = localStorage.getItem("mesh_role");
    if (currentRole) {
      setUserRole(currentRole);
    }
  }, [isAuthenticated, activeTab]);

  if (!isAuthenticated) {
    return activeTab === "register" ? (
      <Register
        setIsAuthenticated={setIsAuthenticated}
        setActiveTab={setActiveTab}
      />
    ) : (
      <Login
        setIsAuthenticated={setIsAuthenticated}
        setActiveTab={setActiveTab}
      />
    );
  }

  const adminOnlyTabs = ["admin", "governance", "forensics"];
  if (userRole !== "admin" && adminOnlyTabs.includes(activeTab)) {
    setActiveTab("radar");
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 overflow-hidden font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        setIsAuthenticated={setIsAuthenticated}
        userRole={userRole}
      />

      <main className="flex-1 flex flex-col overflow-hidden w-full relative">
        <Header activeTab={activeTab} setMobileMenuOpen={setMobileMenuOpen} />

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {activeTab === "radar" && (
            <Radar
              setActiveTab={setActiveTab}
              setTargetDevice={setTargetDevice}
              devices={devices}
              setDevices={setDevices}
              syncOutboxQueue={syncOutboxQueue}
            />
          )}
          {activeTab === "chat" && (
            <Chat targetDevice={targetDevice} setActiveTab={setActiveTab} />
          )}
          {activeTab === "admin" && userRole === "admin" && <AdminManagement />}
          {activeTab === "governance" && userRole === "admin" && <Governance />}
          {activeTab === "forensics" && userRole === "admin" && <Forensics />}
          {activeTab === "settings" && <Settings />}
        </div>
      </main>
    </div>
  );
}
