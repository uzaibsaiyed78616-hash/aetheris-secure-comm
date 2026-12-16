import { app, BrowserWindow } from "electron";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow = null;
let backendProcess = null;

function getBackendExePath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "backend", "aetheris-backend.exe");
  }
  return path.resolve(__dirname, "../../backend/dist/aetheris-backend.exe");
}

function startBackend() {
  const exePath = getBackendExePath();
  backendProcess = spawn(exePath, [], {
    windowsHide: true,
    stdio: "ignore",
  });

  backendProcess.on("error", (err) => {
    console.error("Failed to start Aetheris backend:", err);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const isDev = !app.isPackaged && process.env.VITE_DEV_SERVER === "true";

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(path.resolve(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  startBackend();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("will-quit", () => {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }
});
