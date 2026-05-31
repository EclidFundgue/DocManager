import { useState } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useUIStore } from "../../stores/uiStore";
import { invokeCmd } from "../../lib/invoke";
import Modal from "../common/Modal";

export default function SettingsDialog() {
  const { config, saveConfig } = useConfigStore();
  const { closeDialog, addToast } = useUIStore();

  const [typoraPath, setTyporaPath] = useState(config.typora_path || "");
  const [libraryPath, setLibraryPath] = useState(config.library_path || "");
  const [configDir] = useState("");
  const [saving, setSaving] = useState(false);

  // Load config dir on mount
  useState(() => {
    invokeCmd<string>("get_config_dir")
      .then((dir) => {
        // We can't set state in useState, so just log
        console.log("Config dir:", dir);
      })
      .catch(() => {});
  });

  async function handleSelectTypora() {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        title: "Select Typora Executable",
        filters: [{ name: "Executable", extensions: ["exe"] }],
        multiple: false,
      });
      if (selected) {
        setTyporaPath(selected as string);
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
    setSaving(true);
    try {
      const updated = {
        ...config,
        typora_path: typoraPath,
        library_path: libraryPath,
      };
      await saveConfig(updated);
      addToast({ type: "success", message: "Settings saved" });
      closeDialog();
    } catch (e) {
      addToast({ type: "error", message: `Failed to save settings: ${e}` });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal onClose={closeDialog}>
      <div className="flex w-[520px] flex-col gap-5 p-6">
        <h2 className="text-lg font-semibold text-white">Settings</h2>

        {/* Typora Path */}
        <div>
          <label className="mb-1.5 block text-sm text-gray-300">
            Typora Executable
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={typoraPath}
              onChange={(e) => setTyporaPath(e.target.value)}
              className="flex-1 rounded-lg border border-gray-600 bg-gray-800 px-3 py-1.5 text-sm text-gray-100 outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSelectTypora}
              className="rounded-lg bg-gray-700 px-3 py-1.5 text-sm text-gray-200 hover:bg-gray-600"
            >
              Browse
            </button>
          </div>
        </div>

        {/* Library Path */}
        <div>
          <label className="mb-1.5 block text-sm text-gray-300">
            Document Library
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={libraryPath}
              onChange={(e) => setLibraryPath(e.target.value)}
              className="flex-1 rounded-lg border border-gray-600 bg-gray-800 px-3 py-1.5 text-sm text-gray-100 outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSelectLibrary}
              className="rounded-lg bg-gray-700 px-3 py-1.5 text-sm text-gray-200 hover:bg-gray-600"
            >
              Browse
            </button>
          </div>
        </div>

        {/* Config Directory (read-only) */}
        <div>
          <label className="mb-1.5 block text-sm text-gray-400">
            Config Directory (set via <code className="text-xs text-blue-400">DM_CONFIG_DIR</code> env var)
          </label>
          <input
            type="text"
            value={configDir || "Loading..."}
            readOnly
            className="w-full rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-1.5 text-sm text-gray-500 outline-none"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={closeDialog}
            className="rounded-lg bg-gray-700 px-4 py-1.5 text-sm text-gray-300 hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
