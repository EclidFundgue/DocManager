import { useState, useEffect } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { invokeCmd } from "../../lib/invoke";
import Modal from "../common/Modal";

export default function RenameDialog() {
  const { config } = useConfigStore();
  const { fetchDocuments, fetchTree } = useDocumentStore();
  const { closeDialog, dialogData, addToast } = useUIStore();

  const path = (dialogData as { path?: string })?.path || "";
  const currentName = path.split("\\").pop() || "";

  const [newName, setNewName] = useState(currentName);
  const [renaming, setRenaming] = useState(false);

  useEffect(() => {
    setNewName(currentName);
  }, [currentName]);

  async function handleRename() {
    if (!newName.trim() || newName.trim() === currentName) {
      closeDialog();
      return;
    }

    setRenaming(true);
    try {
      await invokeCmd<string>("rename_document", {
        oldPath: path,
        newName: newName.trim(),
      });
      addToast({ type: "success", message: "Renamed successfully" });
      closeDialog();
      // Refresh
      if (config.library_path) {
        fetchDocuments(config.library_path);
        fetchTree(config.library_path);
      }
    } catch (e) {
      addToast({ type: "error", message: `Rename failed: ${e}` });
    } finally {
      setRenaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleRename();
    if (e.key === "Escape") closeDialog();
  }

  return (
    <Modal onClose={closeDialog}>
      <div
        className="flex w-[400px] flex-col"
        style={{ gap: "16px", padding: "20px" }}
        onKeyDown={handleKeyDown}
      >
        <h2 className="text-lg font-semibold text-white">Rename</h2>

        <div>
          <label
            className="block text-xs text-gray-400"
            style={{ marginBottom: "4px" }}
          >
            Current: {currentName}
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New name"
            autoFocus
            className="w-full rounded-lg border border-gray-500 bg-gray-700 text-sm text-gray-100 outline-none focus:border-blue-500"
            style={{ padding: "8px 12px" }}
            onFocus={(e) => {
              // Select the name without extension
              const dotIdx = newName.lastIndexOf(".");
              if (dotIdx > 0) {
                e.target.setSelectionRange(0, dotIdx);
              } else {
                e.target.select();
              }
            }}
          />
        </div>

        <div className="flex justify-end" style={{ gap: "12px" }}>
          <button
            onClick={closeDialog}
            className="rounded-lg bg-gray-600 text-sm text-gray-200 hover:bg-gray-500"
            style={{ padding: "6px 16px" }}
          >
            Cancel
          </button>
          <button
            onClick={handleRename}
            disabled={renaming || !newName.trim()}
            className="rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
            style={{ padding: "6px 16px" }}
          >
            {renaming ? "Renaming..." : "Rename"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
