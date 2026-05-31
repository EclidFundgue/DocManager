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
      <div className="flex w-[600px] flex-col gap-8 p-10">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">
            Welcome to Document Manager
          </h1>
          <p className="mt-3 text-sm text-gray-400">
            Let's set up a few things before we get started.
          </p>
        </div>

        {/* Typora Path */}
        <div>
          <label className="mb-3 block text-sm font-medium text-gray-300">
            Typora Executable Path
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={typoraPath}
              onChange={(e) => {
                setTyporaPath(e.target.value);
                setTyporaValid(null);
              }}
              placeholder="C:\Program Files\Typora\Typora.exe"
              className={`flex-1 rounded-lg border bg-gray-800 px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 outline-none transition-colors ${
                typoraValid === false
                  ? "border-red-500"
                  : typoraValid === true
                    ? "border-green-500"
                    : "border-gray-600 focus:border-blue-500"
              }`}
            />
            <button
              onClick={handleSelectTypora}
              className="rounded-lg bg-gray-700 px-5 py-2.5 text-sm text-gray-200 transition-colors hover:bg-gray-600"
            >
              Browse
            </button>
          </div>
          {typoraValid === false && (
            <p className="mt-1.5 text-xs text-red-400">Executable not found</p>
          )}
          {typoraValid === true && (
            <p className="mt-1.5 text-xs text-green-400">Valid executable</p>
          )}
        </div>

        {/* Library Path */}
        <div>
          <label className="mb-3 block text-sm font-medium text-gray-300">
            Document Library Folder
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={libraryPath}
              onChange={(e) => setLibraryPath(e.target.value)}
              placeholder="C:\Users\...\Documents\Notes"
              className="flex-1 rounded-lg border border-gray-600 bg-gray-800 px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 outline-none transition-colors focus:border-blue-500"
            />
            <button
              onClick={handleSelectLibrary}
              className="rounded-lg bg-gray-700 px-5 py-2.5 text-sm text-gray-200 transition-colors hover:bg-gray-600"
            >
              Browse
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
          <p className="text-xs text-blue-300">
            You can change these settings later from the Settings dialog (Ctrl+,).
            All configuration is stored locally next to the application.
          </p>
        </div>

        {/* Actions */}
        <button
          onClick={handleSave}
          disabled={!typoraPath || !libraryPath || saving}
          className="w-full rounded-lg bg-blue-600 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Get Started"}
        </button>
      </div>
    </Modal>
  );
}
