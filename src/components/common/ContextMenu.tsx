import { useEffect, useRef } from "react";
import { useUIStore } from "../../stores/uiStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useProjectStore } from "../../stores/projectStore";
import { invokeCmd } from "../../lib/invoke";
import type { DialogType, ToastMessage } from "../../types/api";

interface MenuItem {
  label: string;
  shortcut?: string;
  action: () => void;
  danger?: boolean;
  separator?: boolean;
}

/** Refresh the document tree after a mutation (e.g. creating a folder) */
async function refreshTree() {
  const { useDocumentStore } = await import("../../stores/documentStore");
  const { useConfigStore } = await import("../../stores/configStore");
  const libPath = useConfigStore.getState().config.library_path!;
  useDocumentStore.getState().fetchTree(libPath);
}

type ToastFn = (t: Omit<ToastMessage, "id">) => void;
type OpenDialogFn = (dialog: DialogType, props?: Record<string, unknown>) => void;

/**
 * Build the async action for creating a new folder.
 * `parentDir` is the folder itself when invoked on a directory,
 * or the parent directory when invoked on a file.
 */
function buildNewFolderAction(parentDir: string, addToast: ToastFn): () => Promise<void> {
  return async () => {
    try {
      await invokeCmd("create_folder", { parentDir, name: "New Folder" });
      addToast({ type: "success", message: "Folder created" });
      await refreshTree();
    } catch (e) {
      addToast({ type: "error", message: `Failed to create folder: ${e}` });
    }
  };
}

/** Context injected into shared item builders */
interface ItemContext {
  path: string;
  isDir: boolean;
  openDialog: OpenDialogFn;
  addToast: ToastFn;
  parentDir: string;
}

type ItemBuilder = (ctx: ItemContext) => MenuItem;

/** Shared menu item definitions — pure builders, context is injected */
const sharedItemBuilders: ItemBuilder[] = [
  (ctx) => ({
    label: ctx.isDir ? "Rename Folder" : "Rename File",
    shortcut: "F2",
    action: () => ctx.openDialog("rename", { path: ctx.path }),
  }),
  (ctx) => ({
    label: "New File",
    shortcut: "Ctrl+N",
    action: () => ctx.openDialog("newDocument", { parentDir: ctx.parentDir }),
  }),
  (ctx) => ({
    label: "New Folder",
    shortcut: ctx.isDir ? undefined : "Ctrl+Shift+N",
    action: buildNewFolderAction(ctx.parentDir, ctx.addToast),
  }),
  () => ({
    label: "",
    action: () => {},
    separator: true,
  }),
  (ctx) => ({
    label: "Copy Path",
    shortcut: "Ctrl+Shift+C",
    action: async () => {
      try {
        await invokeCmd("copy_path_to_clipboard", { path: ctx.path });
        ctx.addToast({ type: "success", message: "Path copied to clipboard" });
      } catch (e) {
        ctx.addToast({ type: "error", message: `Failed to copy: ${e}` });
      }
    },
  }),
  () => ({
    label: "",
    action: () => {},
    separator: true,
  }),
  (ctx) => ({
    label: "Delete (Recycle Bin)",
    shortcut: "Delete",
    danger: true,
    action: () => ctx.openDialog("confirmDelete", { path: ctx.path, isDir: ctx.isDir }),
  }),
];

/** Resolve shared items by injecting context into the builders */
function resolveSharedItems(ctx: ItemContext): MenuItem[] {
  return sharedItemBuilders.map((build) => build(ctx));
}

export default function ContextMenu() {
  const { contextMenu, closeContextMenu, openDialog, addToast } = useUIStore();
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

  const { x, y, path, isDir, contextType, projectName } = contextMenu;

  // Adjust position so menu doesn't go off-screen
  const menuWidth = 240;
  const adjustedX = Math.min(x, window.innerWidth - menuWidth - 8);
  const adjustedY = Math.min(y, window.innerHeight - 400);

  const parentDir = isDir ? path : path.replace(/\\[^\\]+$/, "");
  const sharedItems = resolveSharedItems({
    path,
    isDir,
    openDialog,
    addToast,
    parentDir,
  });

  const fileOnlyItems: MenuItem[] = [
    {
      label: "Open",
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
      label: "Open Folder",
      action: async () => {
        try {
          await invokeCmd("reveal_in_explorer", { path });
        } catch (e) {
          addToast({ type: "error", message: `Failed to open: ${e}` });
        }
      },
    },
    {
      label: "Edit Tags",
      action: () => {
        const doc = useDocumentStore.getState().documents.find(
          (d) => d.path === path,
        );
        openDialog("editTags", { path, tags: doc?.tags || [] });
      },
    },
  ];

  // Project context menu — only project-specific items, no delete
  const projectItems: MenuItem[] = [
    {
      label: "Open in Typora",
      shortcut: "Enter",
      action: async () => {
        try {
          await invokeCmd("open_in_typora", { path: `${path}\\README.md` });
        } catch (e) {
          addToast({ type: "error", message: `Failed to open: ${e}` });
        }
      },
    },
    {
      label: "Rename Project",
      action: () =>
        openDialog("renameProject", { path, name: projectName || "" }),
    },
    {
      label: "Edit Tags",
      action: () => {
        const project = useProjectStore
          .getState()
          .projects.find((p) => p.path === path);
        openDialog("editProjectTags", {
          path,
          name: projectName || "",
          tags: project?.tags || [],
        });
      },
    },
    { label: "", action: () => {}, separator: true },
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
      label: "Open in Explorer",
      action: async () => {
        try {
          await invokeCmd("reveal_in_explorer", { path });
        } catch (e) {
          addToast({ type: "error", message: `Failed to open: ${e}` });
        }
      },
    },
  ];

  const items =
    contextType === "project"
      ? projectItems
      : isDir
        ? sharedItems
        : [
            ...fileOnlyItems,
            { label: "", action: () => {}, separator: true } as MenuItem,
            ...sharedItems,
          ];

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
