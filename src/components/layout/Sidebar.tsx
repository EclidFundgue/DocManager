import { useState } from "react";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { useConfigStore } from "../../stores/configStore";
import FileTree from "../tree/FileTree";
import TagList from "../tags/TagList";

export default function Sidebar() {
  const { tree, setCurrentDir, fetchTree, fetchDocuments, fetchTags } =
    useDocumentStore();
  const { toggleSidebar } = useUIStore();
  const { config } = useConfigStore();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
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
  }

  return (
    <div className="flex w-[260px] shrink-0 flex-col border-r border-gray-700 bg-gray-800/50">
      {/* Sidebar header */}
      <div
        className="flex items-center justify-between border-b border-gray-700"
        style={{ padding: "8px 12px" }}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-300">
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

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* File Tree */}
        <div style={{ marginBottom: "8px" }}>
          <div
            className="flex items-center justify-between"
            style={{ padding: "6px 12px" }}
          >
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-gray-300">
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
          {tree && (
            <FileTree
              node={tree}
              depth={0}
              onSelect={(path) => setCurrentDir(path)}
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
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-gray-300">
              Tags
            </h3>
          </div>
          <TagList />
        </div>
      </div>
    </div>
  );
}
