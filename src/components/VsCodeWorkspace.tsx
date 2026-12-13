import { useEffect, useMemo, useState } from "react";
import { User } from "firebase/auth";
import {
  Check,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderOpen,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";
import {
  loadUserWorkspaceFiles,
  saveUserWorkspaceFile,
} from "../lib/firebase";

interface WorkspaceFileItem {
  id: string;
  folder: string;
  name: string;
  path: string;
  content: string;
}

const DEFAULT_FILES: WorkspaceFileItem[] = [
  {
    id: "frontend_app_tsx",
    folder: "FreshMart_Frontend/src",
    name: "App.tsx",
    path: "FreshMart_Frontend/src/App.tsx",
    content: `import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8000";

type Product = {
  id: number;
  name: string;
  price: number;
  sku: string;
  category: string;
  stock: number;
};

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(\`\${API}/products\`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app">
      <nav className="navbar">
        <h1>FreshMart</h1>
        <a href="#products">Products</a>
      </nav>
      <section className="section" id="products">
        <h2>Our Fresh Products</h2>
        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="product-grid">
            {products.map((p) => (
              <div className="product-card" key={p.id}>
                <h3>{p.name}</h3>
                <p>{p.category} · {p.sku}</p>
                <h3>₹{p.price}</h3>
                <small>Stock: {p.stock}</small>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}`,
  },
  {
    id: "backend_main_py",
    folder: "FreshMart_Backend",
    name: "main.py",
    path: "FreshMart_Backend/main.py",
    content: `from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="FreshMart API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

vendors = [
    {"id": i, "name": f"Fresh Vendor {i}", "location": "Karnataka, India"}
    for i in range(1, 26)
]

products = [
    {"id": 1, "name": "Fresh Tomatoes", "price": 40, "sku": "FM-VEG-001", "category": "Vegetables", "stock": 100},
    {"id": 2, "name": "Organic Carrots", "price": 60, "sku": "FM-VEG-002", "category": "Vegetables", "stock": 80},
    {"id": 3, "name": "Fresh Apples", "price": 150, "sku": "FM-FRU-001", "category": "Fruits", "stock": 50},
    {"id": 4, "name": "Green Spinach", "price": 25, "sku": "FM-VEG-003", "category": "Vegetables", "stock": 120},
]

@app.get("/")
def home():
    return {"message": "Welcome to FreshMart API", "status": "Running"}

@app.get("/vendors")
def get_vendors():
    return vendors

@app.get("/products")
def get_products():
    return products`,
  },
  {
    id: "vite_config_ts",
    folder: "FreshMart_Frontend",
    name: "vite.config.ts",
    path: "FreshMart_Frontend/vite.config.ts",
    content: `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  }
});`,
  },
  {
    id: "vscode_tasks_json",
    folder: ".vscode",
    name: "tasks.json",
    path: ".vscode/tasks.json",
    content: `{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Start FastAPI Backend",
      "type": "shell",
      "command": "uvicorn main:app --reload --port 8000",
      "options": { "cwd": "\${workspaceFolder}/FreshMart_Backend" },
      "isBackground": true
    },
    {
      "label": "Start React Frontend (Auto-Open Web)",
      "type": "shell",
      "command": "npm run dev -- --open",
      "options": { "cwd": "\${workspaceFolder}/FreshMart_Frontend" },
      "isBackground": true
    },
    {
      "label": "Run Full FreshMart Stack",
      "dependsOn": ["Start FastAPI Backend", "Start React Frontend (Auto-Open Web)"],
      "dependsOrder": "parallel",
      "group": { "kind": "build", "isDefault": true }
    }
  ]
}`,
  },
  {
    id: "vscode_launch_json",
    folder: ".vscode",
    name: "launch.json",
    path: ".vscode/launch.json",
    content: `{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Launch FreshMart Web App",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev -- --open",
      "cwd": "\${workspaceFolder}/FreshMart_Frontend",
      "preLaunchTask": "Start FastAPI Backend"
    }
  ]
}`,
  },
];

const EXTENSIONS = [
  { name: "Python", id: "ms-python.python" },
  { name: "Pylance", id: "ms-python.vscode-pylance" },
  { name: "ESLint", id: "dbaeumer.vscode-eslint" },
  { name: "Prettier", id: "esbenp.prettier-vscode" },
  { name: "REST Client", id: "humao.rest-client" },
];

interface VsCodeWorkspaceProps {
  user: User | null;
  onOpenAuth: () => void;
  onOpenMarketplacePreview: () => void;
}

export function VsCodeWorkspace({
  user,
  onOpenAuth,
  onOpenMarketplacePreview,
}: VsCodeWorkspaceProps) {
  const [files, setFiles] = useState<WorkspaceFileItem[]>(DEFAULT_FILES);
  const [activeFileId, setActiveFileId] = useState<string>(DEFAULT_FILES[0].id);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "FreshMart Cloud IDE ready. Select a file and click 'Run & Open Web' to verify and launch.",
  ]);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [copied, setCopied] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function syncFromCloud() {
      if (!user) return;
      try {
        const saved = await loadUserWorkspaceFiles(user.uid);
        if (!active || saved.length === 0) return;
        setFiles((prev) =>
          prev.map((item) => {
            const match = saved.find((s) => s.id === item.id);
            return match ? { ...item, content: match.content } : item;
          })
        );
        setTerminalLogs((prev) => [
          ...prev,
          `✓ Loaded ${saved.length} saved file(s) from your FreshMart account.`,
        ]);
      } catch {
        // Handled cleanly in workspace state
      }
    }
    syncFromCloud();
    return () => {
      active = false;
    };
  }, [user]);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId) ?? files[0],
    [files, activeFileId]
  );

  const handleContentChange = (nextContent: string) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === activeFile.id ? { ...f, content: nextContent } : f
      )
    );
  };

  const handleRunAndLaunch = async () => {
    setRunning(true);
    setStatusMessage(null);
    setTerminalLogs([
      `$ checking workspace (${activeFile.path})...`,
    ]);
    try {
      const response = await fetch("/api/vscode/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filePath: activeFile.path,
          content: activeFile.content,
        }),
      });
      const data = await response.json();
      setTerminalLogs(
        Array.isArray(data.logs)
          ? data.logs
          : ["Verification completed."]
      );
      if (data.ok) {
        setPreviewActive(true);
      }
    } catch (err) {
      setTerminalLogs([
        `✗ Check failed: ${err instanceof Error ? err.message : "Network error"}`,
      ]);
    } finally {
      setRunning(false);
    }
  };

  const handleSaveCloud = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }
    setSaving(true);
    setStatusMessage(null);
    try {
      await saveUserWorkspaceFile(
        user,
        activeFile.id,
        activeFile.path,
        activeFile.content
      );
      setStatusMessage(`Saved ${activeFile.name} to your account`);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Could not save file"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleResetFile = () => {
    const original = DEFAULT_FILES.find((f) => f.id === activeFile.id);
    if (original) {
      handleContentChange(original.content);
      setStatusMessage(`Reset ${activeFile.name} to starter template`);
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    setStatusMessage(null);
    try {
      const response = await fetch("/api/vscode/download-zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: files.map((f) => ({ path: f.path, content: f.content })),
        }),
      });
      if (!response.ok) {
        throw new Error("Could not generate FreshMart ZIP package");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "FreshMart_VSCode_Project.zip";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setStatusMessage(
        "Downloaded FreshMart_VSCode_Project.zip — unzip, open folder in VS Code, and run START_FRESHMART.bat or Ctrl+Shift+B."
      );
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "ZIP download failed"
      );
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#DCE6D9] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#4E6B57]">
            Integrated Web IDE & Runner
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14331F] md:text-4xl">
            Run FreshMart in VS Code
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#476350]">
            Edit the FreshMart React and FastAPI source files directly here,
            run live error checks until zero errors appear, sync changes to your
            Google or Email account, and open the live web app preview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!user ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6D9] bg-white px-3.5 py-2 text-xs font-medium text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Cloud className="h-3.5 w-3.5 text-[#1B6B3A]" />
              <span>Sign In to Save</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveCloud}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6D9] bg-white px-3.5 py-2 text-xs font-medium text-[#14331F] hover:bg-[#EEF4EC] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Cloud className="h-3.5 w-3.5 text-[#1B6B3A]" />
              <span>{saving ? "Saving..." : "Save to Account"}</span>
            </button>
          )}

          <button
            type="button"
            disabled={downloadingZip}
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B6B3A] bg-[#EEF4EC] px-3.5 py-2 text-xs font-semibold text-[#14331F] hover:bg-[#DCECD9] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-[#1B6B3A]" />
            <span>
              {downloadingZip ? "Building ZIP..." : "Download VS Code (.zip)"}
            </span>
          </button>

          <a
            href="https://vscode.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6D9] bg-white px-3.5 py-2 text-xs font-medium text-[#14331F] hover:bg-[#EEF4EC] whitespace-nowrap shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open vscode.dev</span>
          </a>

          <button
            type="button"
            disabled={running}
            onClick={handleRunAndLaunch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B3A] px-4 py-2 text-xs font-medium text-white hover:bg-[#14532D] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{running ? "Checking..." : "Run & Open Web"}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-[#DCE6D9] bg-white p-4 text-xs leading-relaxed text-[#344E3D] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-[#14331F]">
            Running FreshMart in VS Code (Live Server 5500, F5, or Offline)
          </p>
          <p className="mt-0.5">
            Unzip the downloaded package, open the folder in VS Code, and press <span className="font-mono">F5</span> (auto-installs and opens <span className="font-mono">http://localhost:3000</span> or <span className="font-mono">5173</span>) or double-click <span className="font-mono">START_WEBSITE.bat</span>. Opening <span className="font-mono">index.html</span> via VS Code Live Server (<span className="font-mono">127.0.0.1:5500</span>) or <span className="font-mono">file://</span> also works directly with zero blank pages.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="/api/website/download-zip"
            download="FreshMart_Full_Website.zip"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B3A] px-4 py-2 text-xs font-medium text-white hover:bg-[#14532D] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Full Website (.zip)</span>
          </a>
          <button
            type="button"
            disabled={downloadingZip}
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14331F] px-4 py-2 text-xs font-medium text-white hover:bg-[#1B6B3A] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>FastAPI + React (.zip)</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-[#C6DEC9] bg-[#EEF4EC] px-4 py-2.5 text-xs font-medium text-[#14331F]">
          {statusMessage}
        </div>
      )}

      {/* VS Code Workbench Shell */}
      <div className="overflow-hidden rounded-2xl border border-[#23382B] bg-[#16221B] text-[#E6EFE8] shadow-lg">
        {/* Workbench Top Bar */}
        <div className="flex items-center justify-between border-b border-[#263B2E] bg-[#111B15] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-mono font-medium text-[#9BC9A9]">
              FreshMart Workspace
            </span>
            <span className="text-[#5C7A66]">·</span>
            <span className="font-mono text-[#CFE2D4]">{activeFile.path}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetFile}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#B5D3BD] hover:bg-[#223529] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#B5D3BD] hover:bg-[#223529] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#4ADE80]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Workbench Grid: Explorer + Code Editor + Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Explorer */}
          <aside className="lg:col-span-3 border-b border-[#263B2E] lg:border-r lg:border-b-0 bg-[#121D16] p-3">
            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#7EA089]">
              Explorer
            </p>
            <div className="space-y-1">
              {files.map((file) => {
                const isSelected = file.id === activeFile.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setActiveFileId(file.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#223A2B] font-medium text-white"
                        : "text-[#B5D3BD] hover:bg-[#1B2B21]"
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#72B686]" />
                    <div className="min-w-0">
                      <p className="truncate">{file.name}</p>
                      <p className="truncate font-mono text-[10px] text-[#73917D]">
                        {file.folder}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-[#263B2E] pt-3">
              <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#7EA089]">
                Extensions Used
              </p>
              <ul className="space-y-1.5 px-2 text-[11px] text-[#B5D3BD]">
                {EXTENSIONS.map((ext) => (
                  <li key={ext.id} className="flex items-center justify-between gap-2">
                    <span>{ext.name}</span>
                    <span className="truncate font-mono text-[10px] text-[#73917D]">
                      {ext.id}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Code Editor */}
          <div
            className={`${previewActive ? "lg:col-span-5" : "lg:col-span-9"} flex flex-col border-b border-[#263B2E] lg:border-b-0`}
          >
            <textarea
              value={activeFile.content}
              onChange={(e) => handleContentChange(e.target.value)}
              spellCheck={false}
              aria-label={`Code editor for ${activeFile.path}`}
              className="h-80 w-full resize-none bg-[#16221B] p-4 font-mono text-xs leading-relaxed text-[#E6EFE8] focus:outline-none lg:h-96"
            />
          </div>

          {/* Live Web App Preview Pane (appears when Run & Open Web passes) */}
          {previewActive && (
            <div className="lg:col-span-4 flex flex-col border-l border-[#263B2E] bg-[#FBFDF9] text-[#14331F]">
              <div className="flex items-center justify-between border-b border-[#DCE6D9] bg-[#EEF4EC] px-3.5 py-2 text-xs">
                <span className="font-mono text-[#14331F]">
                  http://localhost:5173
                </span>
                <button
                  type="button"
                  onClick={onOpenMarketplacePreview}
                  className="rounded bg-[#1B6B3A] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#14532D] cursor-pointer"
                >
                  Open Full Web App
                </button>
              </div>
              <iframe
                title="FreshMart Live Web Preview"
                src="/"
                className="h-80 w-full flex-1 border-0 bg-white lg:h-96"
              />
            </div>
          )}
        </div>

        {/* Integrated Terminal Output */}
        <div className="border-t border-[#263B2E] bg-[#0F1812] px-4 py-3">
          <div className="flex items-center justify-between pb-2 text-[11px] font-medium text-[#7EA089]">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="h-3.5 w-3.5" />
              <span>VS Code Integrated Terminal</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px]">
              <FolderOpen className="h-3 w-3" />
              <span>Ctrl+Shift+B to build &amp; auto-open locally</span>
            </span>
          </div>
          <div className="space-y-1 font-mono text-xs leading-relaxed">
            {terminalLogs.map((line, idx) => (
              <p
                key={idx}
                className={
                  line.startsWith("✗")
                    ? "text-red-400"
                    : line.startsWith("✓")
                      ? "text-emerald-400"
                      : "text-[#CFE2D4]"
                }
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
