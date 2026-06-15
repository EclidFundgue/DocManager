import { useState } from "react";
import { useProjectStore } from "../../stores/projectStore";
import { useUIStore } from "../../stores/uiStore";
import Modal from "../common/Modal";

export default function RenameProjectDialog() {
  const { renameProject } = useProjectStore();
  const { closeDialog, dialogData, addToast } = useUIStore();

  const path = (dialogData as { path?: string })?.path || "";
  const currentName = (dialogData as { name?: string })?.name || "";

  const [newName, setNewName] = useState(currentName);
  const [renaming, setRenaming] = useState(false);

  async function handleRename() {
    if (!newName.trim() || newName.trim() === currentName) {
      closeDialog();
      return;
    }

    setRenaming(true);
    try {
      await renameProject(path, newName.trim());
      addToast({ type: "success", message: "Project renamed" });
      closeDialog();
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
        <h2 className="text-lg font-semibold text-white">Rename Project</h2>

        <p className="text-xs text-gray-400">
          This will only update the name in <code>project.json</code>. The
          folder name on disk will not be changed.
        </p>

        <div>
          <label
            className="block text-xs text-gray-400"
            style={{ marginBottom: "4px" }}
          >
            Current name: {currentName}
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New project name"
            autoFocus
            className="w-full rounded-lg border border-gray-500 bg-gray-700 text-sm text-gray-100 outline-none focus:border-blue-500"
            style={{ padding: "8px 12px" }}
            onFocus={(e) => e.target.select()}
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
