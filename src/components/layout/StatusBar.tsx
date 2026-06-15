import { useConfigStore } from "../../stores/configStore";
import { useUIStore } from "../../stores/uiStore";
import { APP_VERSION } from "../../lib/constants";
import type { ViewMode } from "../../types/api";

interface StatusBarProps {
  viewMode?: ViewMode;
  totalDocs?: number;
  filteredDocs?: number;
  projectsCount?: number;
}

export default function StatusBar({
  viewMode = "documents",
  totalDocs = 0,
  filteredDocs = 0,
  projectsCount = 0,
}: StatusBarProps) {
  const { config } = useConfigStore();
  const { openDialog } = useUIStore();

  const isFiltered = filteredDocs !== totalDocs;

  return (
    <div
      className="flex items-center justify-between border-t border-gray-700 bg-gray-800/70 text-[11px] text-gray-400"
      style={{ padding: "8px 20px" }}
    >
      <div className="flex items-center" style={{ gap: "16px" }}>
        {viewMode === "projects" ? (
          <>
            <span>{projectsCount} projects</span>
            {config.project_path && (
              <span className="text-gray-500" title={config.project_path}>
                {config.project_path.length > 50
                  ? config.project_path.substring(0, 50) + "..."
                  : config.project_path}
              </span>
            )}
          </>
        ) : (
          <>
            <span>
              {isFiltered ? (
                <>
                  <span className="text-gray-200">{filteredDocs}</span>
                  {" / "}
                  <span>{totalDocs}</span>
                  {" documents"}
                </>
              ) : (
                <>{totalDocs} documents</>
              )}
            </span>
            {config.library_path && (
              <span className="text-gray-500" title={config.library_path}>
                {config.library_path.length > 50
                  ? config.library_path.substring(0, 50) + "..."
                  : config.library_path}
              </span>
            )}
          </>
        )}
      </div>

      <div className="flex items-center" style={{ gap: "12px" }}>
        <button
          onClick={() => openDialog("settings")}
          className="transition-colors hover:text-gray-200"
          title="Settings (Ctrl+,)"
        >
          Settings
        </button>
        <span className="text-gray-500">v{APP_VERSION}</span>
      </div>
    </div>
  );
}
