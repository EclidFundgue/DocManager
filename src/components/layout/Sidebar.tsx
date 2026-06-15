import { useEffect, useState } from "react";
import { useDocumentStore } from "../../stores/documentStore";
import { useProjectStore } from "../../stores/projectStore";
import { useUIStore } from "../../stores/uiStore";
import { useConfigStore } from "../../stores/configStore";
import FileTree from "../tree/FileTree";
import TagList from "../tags/TagList";

export default function Sidebar() {
  const { tree, tags, fetchTree, fetchDocuments, fetchTags, filterTags, toggleTagFilter } =
    useDocumentStore();
  const {
    projectTree,
    projectTags,
    filterTags: projectFilterTags,
    toggleTagFilter: toggleProjectTagFilter,
    fetchProjects,
    fetchProjectTree,
    fetchProjectTags,
  } = useProjectStore();
  const { viewMode, setViewMode, toggleSidebar } = useUIStore();
  const { config } = useConfigStore();
  const [refreshing, setRefreshing] = useState(false);

  const isDocuments = viewMode === "documents";
  const isProjects = viewMode === "projects";

  // Load project sidebar data when switching to project mode
  useEffect(() => {
    if (viewMode === "projects" && config.project_path) {
      Promise.all([
        fetchProjects(config.project_path),
        fetchProjectTree(config.project_path),
        fetchProjectTags(config.project_path),
      ]).catch(() => {});
    }
  }, [viewMode, config.project_path, fetchProjects, fetchProjectTree, fetchProjectTags]);

  async function handleRefresh() {
    if (isDocuments) {
      const libPath = config.library_path;
      if (!libPath) return;
      setRefreshing(true);
      try {
        await Promise.all([
          fetchTree(libPath),
          fetchDocuments(libPath),
          fetchTags(libPath),
        ]);
      } finally {
        setRefreshing(false);
      }
    } else {
      const projPath = config.project_path;
      if (!projPath) return;
      setRefreshing(true);
      try {
        await Promise.all([
          fetchProjects(projPath),
          fetchProjectTree(projPath),
          fetchProjectTags(projPath),
        ]);
      } finally {
        setRefreshing(false);
      }
    }
  }

  const displayTree = isDocuments ? tree : projectTree;

  return (
    <div className="flex w-[260px] shrink-0 flex-col border-r border-gray-700 bg-gray-800/50">
      {/* Sidebar header */}
      <div
        className="flex items-center justify-between border-b border-gray-700"
        style={{ padding: "8px 12px" }}
      >
        <h2 className="select-none text-xs font-semibold uppercase tracking-wider text-gray-300">
          Explorer
        </h2>
        <button
          onClick={toggleSidebar}
          className="rounded text-gray-400 transition-colors hover:bg-gray-600 hover:text-gray-200"
          style={{ padding: "4px" }}
          title="Close sidebar"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Mode switch tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setViewMode("documents")}
          className={`flex-1 py-3 text-[13px] font-semibold tracking-wide transition-colors ${
            isDocuments
              ? "border-b-2 border-blue-500 text-blue-400"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          文档管理
        </button>
        <button
          onClick={() => setViewMode("projects")}
          className={`flex-1 py-3 text-[13px] font-semibold tracking-wide transition-colors ${
            isProjects
              ? "border-b-2 border-blue-500 text-blue-400"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          项目管理
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* File Tree */}
        <div style={{ marginBottom: "8px" }}>
          <div
            className="flex items-center justify-between"
            style={{ padding: "6px 12px" }}
          >
            <h3 className="select-none text-[11px] font-semibold uppercase tracking-widest text-gray-300">
              Folders
            </h3>
            <button
              onClick={handleRefresh}
              className="rounded text-gray-500 transition-colors hover:bg-gray-600 hover:text-gray-200"
              style={{ padding: "2px" }}
              title="Refresh tree"
            >
              <svg
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          </div>
          {displayTree && (
            <FileTree
              node={displayTree}
              depth={0}
              onSelect={(path) => useDocumentStore.getState().setCurrentDir(path)}
            />
          )}
        </div>

        {/* Separator */}
        <div
          className="border-t border-gray-600"
          style={{ margin: "4px 12px" }}
        />

        {/* Tags */}
        <div>
          <div style={{ padding: "6px 12px" }}>
            <h3 className="select-none text-[11px] font-semibold uppercase tracking-widest text-gray-300">
              Tags
            </h3>
          </div>
          {isDocuments ? (
            <TagList
              tags={tags}
              activeTags={filterTags}
              onToggleTag={toggleTagFilter}
            />
          ) : (
            <TagList
              tags={projectTags}
              activeTags={projectFilterTags}
              onToggleTag={toggleProjectTagFilter}
            />
          )}
        </div>
      </div>
    </div>
  );
}
