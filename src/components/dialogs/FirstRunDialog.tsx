import { useState } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useUIStore } from "../../stores/uiStore";
import { invokeCmd } from "../../lib/invoke";
import Modal from "../common/Modal";

interface FirstRunDialogProps {
  isOpen: boolean;
}

export default function FirstRunDialog({ isOpen }: FirstRunDialogProps) {
  const { config, saveConfig } = useConfigStore();
  const { addToast } = useUIStore();

  const [typoraPath, setTyporaPath] = useState(config.typora_path || "");
  const [libraryPath, setLibraryPath] = useState(config.library_path || "");
  const [projectPath, setProjectPath] = useState(config.project_path || "");
  const [typoraValid, setTyporaValid] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSelectTypora() {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        title: "Select Typora Executable",
        filters: [{ name: "Executable", extensions: ["exe"] }],
        multiple: false,
      });
      if (selected) {
        const path = typeof selected === "string" ? selected : selected;
        setTyporaPath(path as string);
        // Validate
        try {
          const valid = await invokeCmd<boolean>("validate_typora_path", {
            path: path as string,
          });
          setTyporaValid(valid);
        } catch {
          setTyporaValid(false);
        }
      }
    } catch (e) {
      addToast({ type: "error", message: `Failed to open dialog: ${e}` });
    }
  }

  async function handleSelectLibrary() {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        title: "Select Document Library Folder",
        directory: true,
        multiple: false,
      });
      if (selected) {
        setLibraryPath(selected as string);
      }
    } catch (e) {
      addToast({ type: "error", message: `Failed to open dialog: ${e}` });
    }
  }

  async function handleSelectProject() {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        title: "Select Project Directory",
        directory: true,
        multiple: false,
      });
      if (selected) {
        setProjectPath(selected as string);
      }
    } catch (e) {
      addToast({ type: "error", message: `Failed to open dialog: ${e}` });
    }
  }

  async function handleSave() {
    if (!typoraPath || !libraryPath) {
      addToast({ type: "error", message: "Please configure both paths" });
      return;
    }

    setSaving(true);
    try {
      const updated = {
        ...config,
        typora_path: typoraPath,
        library_path: libraryPath,
        project_path: projectPath || null,
      };
      await saveConfig(updated);
      addToast({ type: "success", message: "Configuration saved!" });
    } catch (e) {
      addToast({ type: "error", message: `Failed to save config: ${e}` });
    } finally {
      setSaving(false);
    }
  }

  if (!isOpen) return null;

  return (
    <Modal>
      <div
        className="flex flex-col"
        style={{ width: "720px", padding: "64px", gap: "40px" }}
      >
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">
            Welcome to Document Manager
          </h1>
          <p className="text-sm text-gray-300" style={{ marginTop: "12px" }}>
            Let's set up a few things before we get started.
          </p>
        </div>

        {/* Typora Path */}
        <div>
          <label
            className="block text-sm font-medium text-gray-200"
            style={{ marginBottom: "12px" }}
          >
            Typora Executable Path
          </label>
          <div className="flex" style={{ gap: "8px" }}>
            <input
              type="text"
              value={typoraPath}
              onChange={(e) => {
                setTyporaPath(e.target.value);
                setTyporaValid(null);
              }}
              placeholder="C:\Program Files\Typora\Typora.exe"
              className={`flex-1 rounded-lg border bg-gray-700 text-sm text-gray-100 placeholder-gray-400 outline-none transition-colors ${
                typoraValid === false
                  ? "border-red-500"
                  : typoraValid === true
                    ? "border-green-500"
                    : "border-gray-500 focus:border-blue-500"
              }`}
              style={{ padding: "10px 16px" }}
            />
            <button
              onClick={handleSelectTypora}
              className="rounded-lg bg-gray-600 text-sm text-gray-100 transition-colors hover:bg-gray-500"
              style={{ padding: "10px 20px" }}
            >
              Browse
            </button>
          </div>
          {typoraValid === false && (
            <p className="text-xs text-red-400" style={{ marginTop: "6px" }}>Executable not found</p>
          )}
          {typoraValid === true && (
            <p className="text-xs text-green-400" style={{ marginTop: "6px" }}>Valid executable</p>
          )}
        </div>

        {/* Library Path */}
        <div>
          <label
            className="block text-sm font-medium text-gray-200"
            style={{ marginBottom: "12px" }}
          >
            Document Library Folder
          </label>
          <div className="flex" style={{ gap: "8px" }}>
            <input
              type="text"
              value={libraryPath}
              onChange={(e) => setLibraryPath(e.target.value)}
              placeholder="C:\Users\...\Documents\Notes"
              className="flex-1 rounded-lg border border-gray-500 bg-gray-700 text-sm text-gray-100 placeholder-gray-400 outline-none transition-colors focus:border-blue-500"
              style={{ padding: "10px 16px" }}
            />
            <button
              onClick={handleSelectLibrary}
              className="rounded-lg bg-gray-600 text-sm text-gray-100 transition-colors hover:bg-gray-500"
              style={{ padding: "10px 20px" }}
            >
              Browse
            </button>
          </div>
        </div>

        {/* Project Directory */}
        <div>
          <label
            className="block text-sm font-medium text-gray-200"
            style={{ marginBottom: "12px" }}
          >
            Project Directory (optional)
          </label>
          <div className="flex" style={{ gap: "8px" }}>
            <input
              type="text"
              value={projectPath}
              onChange={(e) => setProjectPath(e.target.value)}
              placeholder="C:\Users\...\Projects"
              className="flex-1 rounded-lg border border-gray-500 bg-gray-700 text-sm text-gray-100 placeholder-gray-400 outline-none transition-colors focus:border-blue-500"
              style={{ padding: "10px 16px" }}
            />
            <button
              onClick={handleSelectProject}
              className="rounded-lg bg-gray-600 text-sm text-gray-100 transition-colors hover:bg-gray-500"
              style={{ padding: "10px 20px" }}
            >
              Browse
            </button>
          </div>
        </div>

        {/* Info */}
        <div
          className="rounded-lg border border-blue-500/20 bg-blue-500/10"
          style={{ padding: "16px" }}
        >
          <p className="text-xs text-blue-300">
            You can change these settings later from the Settings dialog (Ctrl+,).
            All configuration is stored locally next to the application.
          </p>
        </div>

        {/* Actions */}
        <button
          onClick={handleSave}
          disabled={!typoraPath || !libraryPath || saving}
          className="w-full rounded-lg text-lg font-semibold text-white transition-colors disabled:cursor-not-allowed"
          style={{
            paddingTop: "10px",
            paddingBottom: "10px",
            color: "#fff",
            backgroundColor: !typoraPath || !libraryPath ? "#1e40af" : "#3b82f6",
          }}
        >
          {saving ? "Saving..." : "Get Started"}
        </button>
      </div>
    </Modal>
  );
}
