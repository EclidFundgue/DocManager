import { useState } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { invokeCmd } from "../../lib/invoke";
import Modal from "../common/Modal";

export default function NewDocumentDialog() {
  const { config } = useConfigStore();
  const { fetchDocuments, fetchTree, currentDir } = useDocumentStore();
  const { closeDialog, addToast, dialogData } = useUIStore();

  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  // Determine parent directory: prefer context menu path, fall back to currentDir
  const parentDir =
    (dialogData as { parentDir?: string } | null)?.parentDir ||
    currentDir ||
    config.library_path ||
    "";

  async function handleCreate() {
    if (!name.trim()) {
      addToast({ type: "error", message: "Please enter a document name" });
      return;
    }

    setCreating(true);
    try {
      await invokeCmd<string>("create_document_command", {
        parentDir,
        name: name.trim(),
      });
      addToast({ type: "success", message: "Document created" });
      closeDialog();
      // Refresh
      if (config.library_path) {
        fetchDocuments(config.library_path);
        fetchTree(config.library_path);
      }
    } catch (e) {
      addToast({ type: "error", message: `Failed to create document: ${e}` });
    } finally {
      setCreating(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleCreate();
    if (e.key === "Escape") closeDialog();
  }

  return (
    <Modal onClose={closeDialog}>
      <div
        className="flex w-[420px] flex-col"
        style={{ gap: "16px", padding: "20px" }}
        onKeyDown={handleKeyDown}
      >
        <h2 className="text-lg font-semibold text-white">New Document</h2>

        <div>
          <label
            className="block text-xs text-gray-400"
            style={{ marginBottom: "4px" }}
          >
            Parent directory: {parentDir}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="document-name.md"
            autoFocus
            className="w-full rounded-lg border border-gray-500 bg-gray-700 text-sm text-gray-100 placeholder-gray-400 outline-none focus:border-blue-500"
            style={{ padding: "8px 12px" }}
          />
        </div>

        <p className="text-[11px] text-gray-500">
          A new Markdown file will be created with YAML frontmatter template.
          The <code>.md</code> extension will be added automatically if omitted.
        </p>

        <div className="flex justify-end" style={{ gap: "12px" }}>
          <button
            onClick={closeDialog}
            className="rounded-lg bg-gray-600 text-sm text-gray-200 hover:bg-gray-500"
            style={{ padding: "6px 16px" }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={creating || !name.trim()}
            className="rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
            style={{ padding: "6px 16px" }}
          >
            {creating ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
