import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import FileTree from "../tree/FileTree";
import TagList from "../tags/TagList";

export default function Sidebar() {
  const { tree, setCurrentDir } = useDocumentStore();
  const { toggleSidebar } = useUIStore();

  return (
    <div className="flex w-[260px] shrink-0 flex-col border-r border-gray-800 bg-gray-900/50">
      {/* Sidebar header */}
      <div className="flex items-center justify-between border-b border-gray-800 px-3 py-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Explorer
        </h2>
        <button
          onClick={toggleSidebar}
          className="rounded p-0.5 text-gray-500 transition-colors hover:bg-gray-700 hover:text-gray-300"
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
        <div className="border-b border-gray-800/50">
          <div className="px-3 py-1.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              Folders
            </h3>
          </div>
          {tree && (
            <FileTree
              node={tree}
              depth={0}
              onSelect={(path) => setCurrentDir(path)}
            />
          )}
        </div>

        {/* Tags */}
        <div>
          <div className="px-3 py-1.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              Tags
            </h3>
          </div>
          <TagList />
        </div>
      </div>
    </div>
  );
}
