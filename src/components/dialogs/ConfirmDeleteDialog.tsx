import { useConfigStore } from "../../stores/configStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { invokeCmd } from "../../lib/invoke";
import Modal from "../common/Modal";

export default function ConfirmDeleteDialog() {
  const { config } = useConfigStore();
  const { fetchDocuments, fetchTree, fetchTags, removeDocument } = useDocumentStore();
  const { closeDialog, dialogData, addToast } = useUIStore();

  const path = (dialogData as { path?: string })?.path || "";
  const isDir = (dialogData as { isDir?: boolean })?.isDir || false;
  const name = path.split("\\").pop() || path;

  async function handleDelete() {
    try {
      await invokeCmd("delete_document", { path });
      if (!isDir) {
        removeDocument(path);
      }
      if (config.library_path) {
        fetchTree(config.library_path);
        fetchTags(config.library_path);
        if (isDir) fetchDocuments(config.library_path);
      }
      addToast({ type: "success", message: "Moved to recycle bin" });
    } catch (e) {
      addToast({ type: "error", message: `Delete failed: ${e}` });
    } finally {
      closeDialog();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") closeDialog();
  }

  return (
    <Modal onClose={closeDialog}>
      <div
        className="flex w-[400px] flex-col"
        style={{ gap: "16px", padding: "20px" }}
        onKeyDown={handleKeyDown}
      >
        <h2 className="text-lg font-semibold text-white">
          Delete {isDir ? "Folder" : "File"}
        </h2>

        <p className="text-sm text-gray-300">
          Are you sure you want to delete{" "}
          <span className="font-medium text-white">{name}</span>?
          {isDir && (
            <span className="block mt-1 text-gray-400">
              All contents inside this folder will also be deleted.
            </span>
          )}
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
            onClick={handleDelete}
            autoFocus
            className="rounded-lg bg-red-600 text-sm text-white hover:bg-red-700"
            style={{ padding: "6px 16px" }}
          >
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}
