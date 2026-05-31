import { useEffect } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { useGlobalKeyboard } from "../../hooks/useKeyboard";
import Sidebar from "./Sidebar";
import StatusBar from "./StatusBar";
import DocumentTable from "../documents/DocumentTable";
import TagFilterBar from "../tags/TagFilterBar";
import ContextMenu from "../common/ContextMenu";
import SettingsDialog from "../dialogs/SettingsDialog";
import NewDocumentDialog from "../dialogs/NewDocumentDialog";
import RenameDialog from "../dialogs/RenameDialog";
import SearchBar from "../common/SearchBar";
import EmptyState from "../common/EmptyState";

export default function AppShell() {
  const { config } = useConfigStore();
  const {
    documents,
    filterText,
    filterTags,
    sortConfig,
    isLoading,
    fetchDocuments,
    fetchTree,
    fetchTags,
    setFilterText,
  } = useDocumentStore();
  const { sidebarOpen, activeDialog } = useUIStore();

  // Register global keyboard shortcuts
  useGlobalKeyboard();

  const libraryPath = config.library_path!;

  // Initial data load
  useEffect(() => {
    fetchDocuments(libraryPath);
    fetchTree(libraryPath);
    fetchTags(libraryPath);
  }, [libraryPath, fetchDocuments, fetchTree, fetchTags]);

  // Reload when filters change
  useEffect(() => {
    fetchDocuments(libraryPath);
  }, [filterTags, fetchDocuments, libraryPath]);

  // Filtered documents (client-side text filter)
  const filteredDocs = documents.filter((doc) => {
    if (!filterText) return true;
    const q = filterText.toLowerCase();
    return (
      doc.name.toLowerCase().includes(q) ||
      doc.relative_path.toLowerCase().includes(q) ||
      (doc.title && doc.title.toLowerCase().includes(q)) ||
      doc.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  // Sorted documents
  const sortedDocs = [...filteredDocs].sort((a, b) => {
    const dir = sortConfig.direction === "asc" ? 1 : -1;
    switch (sortConfig.column) {
      case "name":
        return a.name.localeCompare(b.name) * dir;
      case "modified":
        return a.modified.localeCompare(b.modified) * dir;
      case "size":
        return (a.size - b.size) * dir;
      default:
        return 0;
    }
  });

  return (
    <div className="flex h-screen w-screen flex-col bg-gray-950">
      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && <Sidebar />}

        {/* Main panel */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Search bar + filter bar */}
          <div className="flex items-center gap-2 border-b border-gray-800 px-4 py-2">
            <SearchBar value={filterText} onChange={setFilterText} />
            <TagFilterBar />
          </div>

          {/* Document table */}
          <div className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              </div>
            ) : sortedDocs.length === 0 ? (
              <EmptyState
                title={
                  filterText || filterTags.length > 0
                    ? "No documents match your filters"
                    : "No documents found"
                }
                description={
                  filterText || filterTags.length > 0
                    ? "Try adjusting your search or tag filters"
                    : "Create your first document to get started (Ctrl+N)"
                }
              />
            ) : (
              <DocumentTable documents={sortedDocs} />
            )}
          </div>

          {/* Status bar */}
          <StatusBar
            totalDocs={documents.length}
            filteredDocs={sortedDocs.length}
          />
        </div>
      </div>

      {/* Context menu */}
      <ContextMenu />

      {/* Dialogs */}
      {activeDialog === "settings" && <SettingsDialog />}
      {activeDialog === "newDocument" && <NewDocumentDialog />}
      {activeDialog === "rename" && <RenameDialog />}
    </div>
  );
}
