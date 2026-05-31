import { useState } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { invokeCmd } from "../../lib/invoke";
import Modal from "../common/Modal";

export default function NewDocumentDialog() {
  const { config } = useConfigStore();
  const { fetchDocuments, fetchTree, currentDir } = useDocumentStore();
  const { closeDialog, addToast } = useUIStore();

  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  // Determine parent directory
  const parentDir = currentDir || config.library_path || "";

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
      <div className="flex w-[420px] flex-col gap-4 p-5" onKeyDown={handleKeyDown}>
        <h2 className="text-lg font-semibold text-white">New Document</h2>

        <div>
          <label className="mb-1 block text-xs text-gray-500">
            Parent directory: {parentDir}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="document-name.md"
            autoFocus
            className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-blue-500"
          />
        </div>

        <p className="text-[11px] text-gray-600">
          A new Markdown file will be created with YAML frontmatter template.
          The <code>.md</code> extension will be added automatically if omitted.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={closeDialog}
            className="rounded-lg bg-gray-700 px-4 py-1.5 text-sm text-gray-300 hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={creating || !name.trim()}
            className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
