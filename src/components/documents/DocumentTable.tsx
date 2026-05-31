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

  function handleRowClick(path: string, e: React.MouseEvent) {
    setSelectedPath(path);
    closeContextMenu();
  }

  function handleRowDoubleClick(path: string) {
    // Open in Typora
    import("../../lib/invoke").then(({ invokeCmd }) => {
      invokeCmd("open_in_typora", { path }).catch(() => {});
    });
  }

  function handleRowContextMenu(path: string, e: React.MouseEvent) {
    e.preventDefault();
    setSelectedPath(path);
    openContextMenu(e.clientX, e.clientY, path);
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

  function SortIcon({ column }: { column: SortColumn }) {
    if (sortConfig.column !== column) return null;
    return (
      <span className="ml-1 inline-block w-3 text-blue-400">
        {sortConfig.direction === "asc" ? "↑" : "↓"}
      </span>
    );
  }

  return (
    <div className="h-full overflow-auto" onKeyDown={handleKeyDown} tabIndex={0}>
      <table className="w-full text-sm">
        <thead>
          <tr className="sticky top-0 border-b border-gray-800 bg-gray-900/95 text-left text-xs text-gray-400 backdrop-blur-sm">
            <th className="w-8 px-3 py-2 text-right text-gray-600">#</th>
            <th
              className="cursor-pointer px-3 py-2 hover:text-gray-200"
              onClick={() => handleSort("name")}
            >
              Name<SortIcon column="name" />
            </th>
            <th
              className="hidden cursor-pointer px-3 py-2 hover:text-gray-200 lg:table-cell"
              onClick={() => handleSort("size")}
            >
              Size<SortIcon column="size" />
            </th>
            <th
              className="hidden cursor-pointer px-3 py-2 hover:text-gray-200 sm:table-cell"
              onClick={() => handleSort("modified")}
            >
              Modified<SortIcon column="modified" />
            </th>
            <th className="hidden px-3 py-2 md:table-cell">Path</th>
            <th className="px-3 py-2">Tags</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc, index) => (
            <DocumentRow
              key={doc.path}
              doc={doc}
              index={index}
              isSelected={selectedPath === doc.path}
              onClick={(e) => handleRowClick(doc.path, e)}
              onDoubleClick={() => handleRowDoubleClick(doc.path)}
              onContextMenu={(e) => handleRowContextMenu(doc.path, e)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
