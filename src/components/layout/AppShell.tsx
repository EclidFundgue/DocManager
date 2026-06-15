import { useEffect, useState, useMemo } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useProjectStore } from "../../stores/projectStore";
import { useUIStore } from "../../stores/uiStore";
import { useGlobalKeyboard } from "../../hooks/useKeyboard";
import Sidebar from "./Sidebar";
import StatusBar from "./StatusBar";
import DocumentTable from "../documents/DocumentTable";
import ProjectGrid from "../projects/ProjectGrid";
import TagFilterBar from "../tags/TagFilterBar";
import ContextMenu from "../common/ContextMenu";
import SettingsDialog from "../dialogs/SettingsDialog";
import NewDocumentDialog from "../dialogs/NewDocumentDialog";
import NewProjectDialog from "../projects/NewProjectDialog";
import RenameDialog from "../dialogs/RenameDialog";
import RenameProjectDialog from "../projects/RenameProjectDialog";
import ProjectEditTagsDialog from "../projects/ProjectEditTagsDialog";
import EditTagsDialog from "../dialogs/EditTagsDialog";
import ConfirmDeleteDialog from "../dialogs/ConfirmDeleteDialog";
import SearchBar from "../common/SearchBar";
import EmptyState from "../common/EmptyState";

export default function AppShell() {
  const { config } = useConfigStore();
  const {
    documents,
    filterText,
    filterTags,
    sortConfig,
    isLoading: docsLoading,
    fetchDocuments,
    fetchTree,
    fetchTags,
    setFilterText,
    removeTagFilter: removeDocTagFilter,
    clearFilters: clearDocFilters,
  } = useDocumentStore();
  const {
    projects,
    filterTags: projectFilterTags,
    removeTagFilter: removeProjectTagFilter,
    clearFilters: clearProjectFilters,
    isLoading: projectsLoading,
    fetchProjects,
    fetchProjectTree,
    fetchProjectTags,
  } = useProjectStore();
  const {
    sidebarOpen,
    activeDialog,
    viewMode,
    toggleSidebar,
  } = useUIStore();

  // Register global keyboard shortcuts
  useGlobalKeyboard();

  // Disable browser default context menu globally
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      e.preventDefault();
    };
    window.addEventListener("contextmenu", handler);
    return () => window.removeEventListener("contextmenu", handler);
  }, []);

  const libraryPath = config.library_path!;

  // Initial data load (documents)
  useEffect(() => {
    fetchDocuments(libraryPath);
    fetchTree(libraryPath);
    fetchTags(libraryPath);
  }, [libraryPath, fetchDocuments, fetchTree, fetchTags]);

  // Reload when filters change
  useEffect(() => {
    fetchDocuments(libraryPath);
  }, [filterTags, fetchDocuments, libraryPath]);

  // Load projects + tree + tags when switching to project mode
  useEffect(() => {
    if (viewMode === "projects" && config.project_path) {
      fetchProjects(config.project_path);
      fetchProjectTree(config.project_path);
      fetchProjectTags(config.project_path);
    }
  }, [viewMode, config.project_path, fetchProjects, fetchProjectTree, fetchProjectTags]);

  // Filtered documents (client-side text filter)
  const filteredDocs = documents.filter((doc) => {
    if (!filterText) return true;
    const q = filterText.toLowerCase();
    return (
      doc.name.toLowerCase().includes(q) ||
      doc.relative_path.toLowerCase().includes(q) ||
      doc.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  // Sorted documents
  const sortedDocs = [...filteredDocs].sort((a, b) => {
    const dir = sortConfig.direction === "asc" ? 1 : -1;
    return a.name.localeCompare(b.name) * dir;
  });

  // Project search state
  const [projectFilterText, setProjectFilterText] = useState("");

  const filteredProjects = useMemo(() => {
    let result = projects;

    // Text filter
    if (projectFilterText) {
      const q = projectFilterText.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.folder_name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    // Tag filter (AND logic — project must have ALL selected tags)
    if (projectFilterTags.length > 0) {
      result = result.filter((p) =>
        projectFilterTags.every((ft) =>
          p.tags.some((t) => t.toLowerCase() === ft.toLowerCase()),
        ),
      );
    }

    return result;
  }, [projects, projectFilterText, projectFilterTags]);

  return (
    <div className="flex h-screen w-screen flex-col bg-gray-900">
      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && <Sidebar />}

        {/* Sidebar toggle strip when collapsed */}
        {!sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="flex w-4 shrink-0 items-center justify-center border-r border-gray-700 bg-gray-800/50 text-gray-500 transition-colors hover:bg-gray-700 hover:text-gray-300"
            title="Open sidebar"
          >
            <svg
              className="h-3 w-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        )}

        {/* Main panel */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Document view */}
          {viewMode === "documents" && (
            <>
              {/* Search bar + filter bar */}
              <div
                className="flex items-center border-b border-gray-700"
                style={{ gap: "16px", padding: "16px 24px" }}
              >
                <SearchBar value={filterText} onChange={setFilterText} />
                <TagFilterBar
                  filterTags={filterTags}
                  onRemoveTag={removeDocTagFilter}
                  onClearAll={clearDocFilters}
                />
              </div>

              {/* Document table */}
              <div className="flex-1 overflow-auto">
                {docsLoading ? (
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
                viewMode="documents"
                totalDocs={documents.length}
                filteredDocs={sortedDocs.length}
              />
            </>
          )}

          {/* Project view */}
          {viewMode === "projects" && (
            <>
              {/* Project toolbar */}
              <div
                className="flex items-center border-b border-gray-700"
                style={{ gap: "16px", padding: "16px 24px" }}
              >
                <SearchBar
                  value={projectFilterText}
                  onChange={setProjectFilterText}
                />
                <TagFilterBar
                  filterTags={projectFilterTags}
                  onRemoveTag={removeProjectTagFilter}
                  onClearAll={clearProjectFilters}
                />
                <button
                  onClick={() =>
                    useUIStore.getState().openDialog("newProject")
                  }
                  className="rounded-lg bg-blue-600 text-sm text-white transition-colors hover:bg-blue-700"
                  style={{ padding: "10px 20px", whiteSpace: "nowrap" }}
                >
                  + New Project
                </button>
              </div>

              {/* Project grid */}
              <div className="flex-1 overflow-auto">
                {!config.project_path ? (
                  <EmptyState
                    title="Project directory not configured"
                    description="Set the project directory in Settings (Ctrl+,) to get started"
                  />
                ) : projectsLoading ? (
                  <div className="flex h-full items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <EmptyState
                    title={
                      projectFilterText
                        ? "No projects match your search"
                        : "No projects found"
                    }
                    description={
                      projectFilterText
                        ? "Try adjusting your search"
                        : 'Create your first project with the "+ New Project" button'
                    }
                  />
                ) : (
                  <ProjectGrid projects={filteredProjects} />
                )}
              </div>

              {/* Status bar */}
              <StatusBar
                viewMode="projects"
                projectsCount={projects.length}
              />
            </>
          )}
        </div>
      </div>

      {/* Context menu */}
      <ContextMenu />

      {/* Dialogs */}
      {activeDialog === "settings" && <SettingsDialog />}
      {activeDialog === "newDocument" && <NewDocumentDialog />}
      {activeDialog === "newProject" && <NewProjectDialog />}
      {activeDialog === "rename" && <RenameDialog />}
      {activeDialog === "renameProject" && <RenameProjectDialog />}
      {activeDialog === "editProjectTags" && <ProjectEditTagsDialog />}
      {activeDialog === "editTags" && <EditTagsDialog />}
      {activeDialog === "confirmDelete" && <ConfirmDeleteDialog />}
    </div>
  );
}
