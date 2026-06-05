import { useEffect, useRef } from "react";
import { useUIStore } from "../../stores/uiStore";
import { useDocumentStore } from "../../stores/documentStore";
import { invokeCmd } from "../../lib/invoke";

interface MenuItem {
  label: string;
  shortcut?: string;
  action: () => void;
  danger?: boolean;
  separator?: boolean;
}

export default function ContextMenu() {
  const { contextMenu, closeContextMenu, openDialog, addToast } = useUIStore();
  const { removeDocument } = useDocumentStore();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeContextMenu();
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") closeContextMenu();
    }
    if (contextMenu) {
      document.addEventListener("mousedown", handleClick);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [contextMenu, closeContextMenu]);

  if (!contextMenu) return null;

  const { x, y, path, isDir } = contextMenu;

  // Adjust position so menu doesn't go off-screen
  const menuWidth = 240;
  const adjustedX = Math.min(x, window.innerWidth - menuWidth - 8);
  const adjustedY = Math.min(y, window.innerHeight - 400);

  const fileItems: MenuItem[] = [
    {
      label: "Open in Typora",
      shortcut: "Enter",
      action: async () => {
        try {
          await invokeCmd("open_in_typora", { path });
        } catch (e) {
          addToast({ type: "error", message: `Failed to open: ${e}` });
        }
      },
    },
    {
      label: "Open Containing Folder",
      action: async () => {
        try {
          await invokeCmd("reveal_in_explorer", { path });
        } catch (e) {
          addToast({ type: "error", message: `Failed to open: ${e}` });
        }
      },
    },
    {
      label: "Copy Path",
      shortcut: "Ctrl+Shift+C",
      action: async () => {
        try {
          await invokeCmd("copy_path_to_clipboard", { path });
          addToast({ type: "success", message: "Path copied to clipboard" });
        } catch (e) {
          addToast({ type: "error", message: `Failed to copy: ${e}` });
        }
      },
    },
    {
      label: "",
      action: () => {},
      separator: true,
    },
    {
      label: "Edit Tags",
      action: () => {
        const doc = useDocumentStore.getState().documents.find(
          (d) => d.path === path,
        );
        openDialog("editTags", {
          path,
          tags: doc?.tags || [],
        });
      },
    },
    {
      label: "Rename",
      shortcut: "F2",
      action: () => {
        openDialog("rename", { path });
      },
    },
    {
      label: "New Document",
      shortcut: "Ctrl+N",
      action: () => {
        openDialog("newDocument");
      },
    },
    {
      label: "New Folder",
      shortcut: "Ctrl+Shift+N",
      action: async () => {
        try {
          const parentDir = path.replace(/\\[^\\]+$/, "");
          await invokeCmd("create_folder", {
            parentDir,
            name: "New Folder",
          });
          addToast({ type: "success", message: "Folder created" });
          const { useDocumentStore } = await import("../../stores/documentStore");
          const { useConfigStore } = await import("../../stores/configStore");
          const libPath = useConfigStore.getState().config.library_path!;
          useDocumentStore.getState().fetchTree(libPath);
        } catch (e) {
          addToast({ type: "error", message: `Failed to create folder: ${e}` });
        }
      },
    },
    {
      label: "",
      action: () => {},
      separator: true,
    },
    {
      label: "Delete (Recycle Bin)",
      shortcut: "Delete",
      danger: true,
      action: async () => {
        try {
          await invokeCmd("delete_document", { path });
          removeDocument(path);
          const { useConfigStore } = await import("../../stores/configStore");
          const libPath = useConfigStore.getState().config.library_path!;
          useDocumentStore.getState().fetchTree(libPath);
          addToast({ type: "success", message: "Moved to recycle bin" });
        } catch (e) {
          addToast({ type: "error", message: `Delete failed: ${e}` });
        }
      },
    },
  ];

  const folderItems: MenuItem[] = [
    {
      label: "Rename Folder",
      shortcut: "F2",
      action: () => {
        openDialog("rename", { path });
      },
    },
    {
      label: "New Folder",
      action: async () => {
        try {
          await invokeCmd("create_folder", {
            parentDir: path,
            name: "New Folder",
          });
          addToast({ type: "success", message: "Folder created" });
          const { useDocumentStore } = await import("../../stores/documentStore");
          const { useConfigStore } = await import("../../stores/configStore");
          const libPath = useConfigStore.getState().config.library_path!;
          useDocumentStore.getState().fetchTree(libPath);
        } catch (e) {
          addToast({ type: "error", message: `Failed to create folder: ${e}` });
        }
      },
    },
    {
      label: "New Document",
      shortcut: "Ctrl+N",
      action: () => {
        openDialog("newDocument");
      },
    },
    {
      label: "",
      action: () => {},
      separator: true,
    },
    {
      label: "Delete (Recycle Bin)",
      shortcut: "Delete",
      danger: true,
      action: async () => {
        try {
          await invokeCmd("delete_document", { path });
          addToast({ type: "success", message: "Moved to recycle bin" });
          const { useDocumentStore } = await import("../../stores/documentStore");
          const { useConfigStore } = await import("../../stores/configStore");
          const libPath = useConfigStore.getState().config.library_path!;
          useDocumentStore.getState().fetchTree(libPath);
          useDocumentStore.getState().fetchDocuments(libPath);
        } catch (e) {
          addToast({ type: "error", message: `Delete failed: ${e}` });
        }
      },
    },
  ];

  const items = isDir ? folderItems : fileItems;

  return (
    <div
      ref={menuRef}
      className="fixed z-[80] min-w-[220px] rounded-lg border border-gray-600 bg-gray-800 shadow-2xl backdrop-blur-sm"
      style={{ left: adjustedX, top: adjustedY, paddingTop: "4px", paddingBottom: "4px" }}
    >
      {items.map((item, i) =>
        item.separator ? (
          <div key={i} className="border-t border-gray-700" style={{ margin: "4px 0" }} />
        ) : (
          <button
            key={i}
            onClick={() => {
              item.action();
              closeContextMenu();
            }}
            className={`flex w-full items-center justify-between text-[13px] transition-colors hover:bg-gray-700 ${
              item.danger ? "text-red-400 hover:text-red-300" : "text-gray-200"
            }`}
            style={{ padding: "8px 16px" }}
          >
            <span>{item.label}</span>
            {item.shortcut && (
              <span className="text-[11px] text-gray-500" style={{ marginLeft: "16px" }}>
                {item.shortcut}
              </span>
            )}
          </button>
        ),
      )}
    </div>
  );
}
