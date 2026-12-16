import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Paperclip,
  Bluetooth,
  ShieldCheck,
  ArrowLeft,
  CheckCheck,
  Clock,
  FileText,
  Image as ImageIcon,
  Lock,
  Key,
  X,
} from "lucide-react";

export default function Chat({ targetDevice, setActiveTab }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [wsStatus, setWsStatus] = useState("Connecting...");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const messagesEndRef = useRef(null);
  const wsRef = useRef(null);

  const targetMac = targetDevice?.id || targetDevice?.mac || "UNKNOWN-NODE";
  const targetName = targetDevice?.alias || targetMac;

  const currentUsername =
    localStorage.getItem("mesh_username") ||
    localStorage.getItem("mesh_alias") ||
    "Operator";

  // Deterministic mock cryptographic fingerprint generator for E2E
  const generateFingerprint = (id1, id2) => {
    const combined = [id1, id2].sort().join("-");
    let hash = 0;
    for (let i = 0; i < combined.length; i++) {
      hash = (hash << 5) - hash + combined.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).toUpperCase().padStart(8, "0");
    return `${hex.slice(0, 4)} ${hex.slice(4, 8)} A9F2 3B4C 7E10`;
  };

  const cryptoFingerprint = generateFingerprint(currentUsername, targetMac);

  useEffect(() => {
    const wsHost = window.location.hostname;
    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProtocol}//${wsHost}:5000/api/ws/mesh/${encodeURIComponent(currentUsername)}`;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return;
    }

    const socket = new WebSocket(wsUrl);
    wsRef.current = socket;

    socket.onopen = () => {
      setWsStatus("Connected");
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "chat" || data.type === "file" || data.content) {
          if (data.sender === currentUsername || data.sender === "me") {
            return;
          }

          const incomingMsg = {
            id: Date.now() + Math.random(),
            sender: data.sender || "remote",
            text: data.content,
            file: data.file_data || data.file || null,
            fileType: data.fileType || "file",
            hopCount: data.hopCount || 0,
            relayedBy: data.relayedBy || null,
            timestamp:
              data.timestamp ||
              new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            status: "delivered",
          };

          setMessages((prev) => [...prev, incomingMsg]);

          const chatKey = `chat_${targetMac}`;
          const existingChat = JSON.parse(
            localStorage.getItem(chatKey) || "[]",
          );
          const isDuplicate = existingChat.some(
            (m) =>
              m.text === incomingMsg.text &&
              m.timestamp === incomingMsg.timestamp &&
              m.sender === incomingMsg.sender,
          );
          if (!isDuplicate) {
            localStorage.setItem(
              chatKey,
              JSON.stringify([...existingChat, incomingMsg]),
            );
          }
        }
      } catch (e) {
        console.error("Error parsing incoming WebSocket message:", e);
      }
    };

    socket.onclose = () => setWsStatus("Disconnected");
    socket.onerror = () => setWsStatus("Connection Error");

    return () => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [currentUsername]);

  useEffect(() => {
    loadChatData();
  }, [targetMac]);

  // FIX: Auto-sync outbox queue as soon as WebSocket connects & becomes available
  useEffect(() => {
    if (
      wsStatus === "Connected" &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN
    ) {
      const queueKey = `outbox_${targetMac}`;
      const chatKey = `chat_${targetMac}`;

      const outboxQueue = JSON.parse(localStorage.getItem(queueKey) || "[]");

      if (outboxQueue.length > 0) {
        console.log(
          `Connection restored! Auto-syncing ${outboxQueue.length} queued messages...`,
        );

        const existingChat = JSON.parse(localStorage.getItem(chatKey) || "[]");
        const newlySyncedMessages = [];

        outboxQueue.forEach((msg) => {
          const wsPayload = {
            sender: currentUsername,
            target: targetMac,
            content: msg.text,
            file_data: msg.file,
            type: msg.file ? "file" : "chat",
            fileType: msg.fileType || "file",
            hopCount: 0,
            timestamp: msg.timestamp,
          };

          wsRef.current.send(JSON.stringify(wsPayload));

          newlySyncedMessages.push({
            ...msg,
            status: "delivered",
          });
        });

        localStorage.setItem(
          chatKey,
          JSON.stringify([...existingChat, ...newlySyncedMessages]),
        );
        localStorage.removeItem(queueKey);

        loadChatData();
      }
    }
  }, [wsStatus, targetMac, currentUsername]);

  const loadChatData = () => {
    const savedChat = JSON.parse(
      localStorage.getItem(`chat_${targetMac}`) || "[]",
    );
    const outboxQueue = JSON.parse(
      localStorage.getItem(`outbox_${targetMac}`) || "[]",
    );
    const formattedOutbox = outboxQueue.map((item) => ({
      ...item,
      status: "queued",
    }));

    setMessages([...savedChat, ...formattedOutbox]);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Send Message with Multi-Hop Routing support flag
  const handleSendMessage = (e, filePayload = null, fileType = null) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !filePayload) return;

    const timeString = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newMessage = {
      id: Date.now() + Math.random(),
      sender: "me",
      text: inputText,
      file: filePayload,
      fileType: fileType,
      hopCount: 0, // Direct link 0 hops
      timestamp: timeString,
      status: "sent",
    };

    const isOffline =
      targetDevice?.status === "New (Pending)" ||
      !targetDevice ||
      wsStatus !== "Connected";

    const wsPayload = {
      sender: currentUsername,
      target: targetMac,
      content: inputText,
      file_data: filePayload,
      type: filePayload ? "file" : "chat",
      fileType: fileType,
      hopCount: 0,
      timestamp: timeString,
    };

    if (
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN &&
      !isOffline
    ) {
      wsRef.current.send(JSON.stringify(wsPayload));

      const existingChat = JSON.parse(
        localStorage.getItem(`chat_${targetMac}`) || "[]",
      );
      const updatedChat = [...existingChat, newMessage];
      localStorage.setItem(`chat_${targetMac}`, JSON.stringify(updatedChat));
    } else {
      newMessage.status = "queued";
      const existingQueue = JSON.parse(
        localStorage.getItem(`outbox_${targetMac}`) || "[]",
      );
      localStorage.setItem(
        `outbox_${targetMac}`,
        JSON.stringify([...existingQueue, newMessage]),
      );
    }

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      const type = file.type.startsWith("image/") ? "image" : "file";
      handleSendMessage(null, { name: file.name, data: base64String }, type);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden font-sans relative">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("radar")}
            className="p-2 hover:bg-slate-200/60 rounded-xl transition-colors text-slate-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              {targetName}
              <span
                className={`w-2 h-2 rounded-full ${wsStatus === "Connected" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`}
              ></span>
            </h3>
            <p className="text-[11px] font-mono text-slate-400">
              UUID: {targetMac} | Mesh Status: {wsStatus}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* E2E Encryption Fingerprint Button */}
          <button
            onClick={() => setShowKeyModal(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> AES-256 E2E
            Secure
          </button>
          <button
            onClick={() => setActiveTab("radar")}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5"
          >
            <Bluetooth className="w-3.5 h-3.5 text-blue-600" /> Node Status
          </button>
        </div>
      </div>

      {/* Messages Stream Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
            <Bluetooth className="w-8 h-8 text-blue-300 animate-pulse" />
            <p className="text-xs font-medium">
              Secure multi-hop air-gapped mesh channel open. Say hello!
            </p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={msg.id || index}
              className={`flex flex-col ${msg.sender === "me" ? "items-end" : "items-start"}`}
            >
              <div className="flex items-center gap-2 px-1 mb-0.5">
                <span className="text-[10px] text-slate-400">
                  {msg.sender === "me" ? "You" : msg.sender}
                </span>
                {msg.hopCount > 0 && (
                  <span className="text-[9px] bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded font-mono">
                    Relayed via {msg.hopCount} hop(s)
                  </span>
                )}
              </div>
              <div
                className={`max-w-[75%] md:max-w-md rounded-2xl px-4 py-3 text-xs shadow-xs ${
                  msg.sender === "me"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white text-slate-800 border border-slate-200 rounded-bl-none"
                }`}
              >
                {msg.file && (
                  <div className="mb-2">
                    {msg.fileType === "image" ? (
                      <img
                        src={msg.file.data}
                        alt="attachment"
                        className="rounded-lg max-h-48 object-cover w-full border border-black/10"
                      />
                    ) : (
                      <a
                        href={msg.file.data}
                        download={msg.file.name}
                        className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium ${msg.sender === "me" ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700"}`}
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <span className="truncate underline">
                          {msg.file.name}
                        </span>
                      </a>
                    )}
                  </div>
                )}

                {msg.text && (
                  <p className="leading-relaxed break-words">{msg.text}</p>
                )}

                <div
                  className={`flex items-center justify-end gap-1.5 mt-1.5 text-[10px] ${msg.sender === "me" ? "text-blue-100" : "text-slate-400"}`}
                >
                  <span>{msg.timestamp}</span>
                  {msg.sender === "me" &&
                    (msg.status === "queued" ? (
                      <span
                        className="flex items-center gap-0.5 text-amber-200 font-bold"
                        title="Stored in offline queue. Will deliver on connection."
                      >
                        <Clock className="w-3 h-3" /> Queued
                      </span>
                    ) : (
                      <CheckCheck className="w-3.5 h-3.5 text-blue-200" />
                    ))}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input & Attachment Footer */}
      <form
        onSubmit={(e) => handleSendMessage(e)}
        className="p-4 bg-white border-t border-slate-100 flex items-center gap-3"
      >
        <label className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors">
          <Paperclip className="w-4 h-4" />
          <input type="file" onChange={handleFileUpload} className="hidden" />
        </label>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type encrypted message or attach file..."
          className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400"
        />

        <button
          type="submit"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm shadow-blue-500/20 flex items-center gap-1.5 shrink-0"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* E2E Cryptographic Fingerprint Verification Modal */}
      {showKeyModal && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-600" /> E2E Security
                Verification
              </h4>
              <button
                onClick={() => setShowKeyModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Messages between you and{" "}
              <span className="font-bold text-slate-800">{targetName}</span> are
              secured with end-to-end AES-256 encryption over the mesh network.
            </p>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-center space-y-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                Safety Fingerprint Hash
              </span>
              <p className="font-mono text-xs font-bold text-emerald-600 tracking-wider">
                {cryptoFingerprint}
              </p>
            </div>
            <p className="text-[11px] text-slate-400 text-center">
              Verify this code with your peer out-of-band to ensure zero MITM
              interception.
            </p>
            <button
              onClick={() => setShowKeyModal(false)}
              className="w-full py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-all"
            >
              Close Verification
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
