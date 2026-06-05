import { useEffect } from "react";
import { useUIStore } from "../stores/uiStore";
import { useDocumentStore } from "../stores/documentStore";
import { useConfigStore } from "../stores/configStore";
import { invokeCmd } from "../lib/invoke";

/**
 * Global keyboard shortcut handler.
 * Attached once in AppShell.
 */
export function useGlobalKeyboard() {
  const { openDialog, activeDialog, closeDialog, addToast } = useUIStore();
  const { selectedPath, fetchDocuments, fetchTree } = useDocumentStore();
  const { config } = useConfigStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Skip if we're in an input/textarea
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // Ctrl+N: New document
      if (e.ctrlKey && !e.shiftKey && e.key === "n") {
        e.preventDefault();
        openDialog("newDocument");
        return;
      }

      // Ctrl+Shift+N: New folder
      if (e.ctrlKey && e.shiftKey && e.key === "N") {
        e.preventDefault();
        // Use current selected path's parent as target
        const parentDir = selectedPath
          ? selectedPath.replace(/\\[^\\]+$/, "")
          : config.library_path || "";
        invokeCmd("create_folder", { parentDir, name: "New Folder" })
          .then(() => {
            addToast({ type: "success", message: "Folder created" });
            if (config.library_path) fetchTree(config.library_path);
          })
          .catch((e) =>
            addToast({ type: "error", message: `Failed to create folder: ${e}` })
          );
        return;
      }

      // Ctrl+,: Settings
      if (e.ctrlKey && e.key === ",") {
        e.preventDefault();
        openDialog("settings");
        return;
      }

      // Escape: Close dialog or deselect
      if (e.key === "Escape") {
        if (activeDialog) {
          closeDialog();
          return;
        }
        return; // handled by component
      }

      // Skip other shortcuts if in input
      if (isInput) return;

      // Enter: Open in Typora
      if (e.key === "Enter" && selectedPath) {
        e.preventDefault();
        invokeCmd("open_in_typora", { path: selectedPath }).catch(() => {});
        return;
      }

      // F2: Rename
      if (e.key === "F2" && selectedPath) {
        e.preventDefault();
        openDialog("rename", { path: selectedPath });
        return;
      }

      // Delete: Move to recycle bin
      if (e.key === "Delete" && selectedPath) {
        e.preventDefault();
        invokeCmd("delete_document", { path: selectedPath })
          .then(() => {
            const docStore = useDocumentStore.getState();
            docStore.removeDocument(selectedPath);
            if (config.library_path) docStore.fetchTree(config.library_path);
            addToast({ type: "success", message: "Moved to recycle bin" });
          })
          .catch((e) =>
            addToast({ type: "error", message: `Delete failed: ${e}` })
          );
        return;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    selectedPath,
    config.library_path,
    openDialog,
    activeDialog,
    closeDialog,
    addToast,
    fetchDocuments,
    fetchTree,
  ]);
}
