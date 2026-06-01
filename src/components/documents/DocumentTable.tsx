import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { type DocumentMeta, type SortColumn } from "../../types/document";
import DocumentRow from "./DocumentRow";

interface DocumentTableProps {
  documents: DocumentMeta[];
}

export default function DocumentTable({ documents }: DocumentTableProps) {
  const { sortConfig, setSortConfig, selectedPath, setSelectedPath } =
    useDocumentStore();
  const { openContextMenu, closeContextMenu } = useUIStore();

  function handleSort(column: SortColumn) {
    if (sortConfig.column === column) {
      setSortConfig({
        column,
        direction: sortConfig.direction === "asc" ? "desc" : "asc",
      });
    } else {
      setSortConfig({ column, direction: "asc" });
    }
  }

  function handleCardClick(path: string, e: React.MouseEvent) {
    setSelectedPath(path);
    closeContextMenu();
  }

  function handleCardDoubleClick(path: string) {
    import("../../lib/invoke").then(({ invokeCmd }) => {
      invokeCmd("open_in_typora", { path }).catch(() => {});
    });
  }

  function handleCardContextMenu(path: string, e: React.MouseEvent) {
    e.preventDefault();
    setSelectedPath(path);
    openContextMenu(e.clientX, e.clientY, path, false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && selectedPath) {
      import("../../lib/invoke").then(({ invokeCmd }) => {
        invokeCmd("open_in_typora", { path: selectedPath }).catch(() => {});
      });
    }
    if (e.key === "F2" && selectedPath) {
      import("../../stores/uiStore").then(({ useUIStore }) => {
        useUIStore.getState().openDialog("rename", { path: selectedPath });
      });
    }
    if (e.key === "Delete" && selectedPath) {
      handleDelete(selectedPath);
    }
    if (e.key === "Escape") {
      setSelectedPath(null);
    }
  }

  async function handleDelete(path: string) {
    const { invokeCmd } = await import("../../lib/invoke");
    const { useUIStore: ui } = await import("../../stores/uiStore");
    try {
      await invokeCmd("delete_document", { path });
      useDocumentStore.getState().removeDocument(path);
      ui.getState().addToast({ type: "success", message: "Moved to recycle bin" });
    } catch (e) {
      ui.getState().addToast({ type: "error", message: `Delete failed: ${e}` });
    }
  }

  return (
    <div className="h-full overflow-auto outline-none" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Sort bar */}
      <div
        className="sticky top-0 z-10 flex items-center border-b border-gray-800 bg-gray-950/95 text-xs text-gray-400 backdrop-blur-sm"
        style={{ padding: "10px 20px" }}
      >
        <button
          onClick={() => handleSort("name")}
          className="flex items-center transition-colors hover:text-gray-200"
          style={{ gap: "4px" }}
        >
          Name
          {sortConfig.column === "name" && (
            <span className="text-blue-400">
              {sortConfig.direction === "asc" ? "↑" : "↓"}
            </span>
          )}
        </button>
        <span className="ml-auto text-gray-600 tabular-nums">
          {documents.length} document{documents.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* 2-column card grid — fills top-to-bottom, then left-to-right */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridAutoFlow: "column",
          gap: "16px",
          padding: "12px 16px",
        }}
      >
        {documents.map((doc, index) => (
          <DocumentRow
            key={doc.path}
            doc={doc}
            index={index}
            isSelected={selectedPath === doc.path}
            onClick={(e) => handleCardClick(doc.path, e)}
            onDoubleClick={() => handleCardDoubleClick(doc.path)}
            onContextMenu={(e) => handleCardContextMenu(doc.path, e)}
          />
        ))}
      </div>
    </div>
  );
}
