import { useConfigStore } from "../../stores/configStore";
import { useUIStore } from "../../stores/uiStore";

interface StatusBarProps {
  totalDocs: number;
  filteredDocs: number;
}

export default function StatusBar({ totalDocs, filteredDocs }: StatusBarProps) {
  const { config } = useConfigStore();
  const { openDialog } = useUIStore();

  const isFiltered = filteredDocs !== totalDocs;

  return (
    <div
      className="flex items-center justify-between border-t border-gray-800 bg-gray-900/70 text-[11px] text-gray-500"
      style={{ padding: "8px 20px" }}
    >
      <div className="flex items-center" style={{ gap: "16px" }}>
        <span>
          {isFiltered ? (
            <>
              <span className="text-gray-300">{filteredDocs}</span>
              {" / "}
              <span>{totalDocs}</span>
              {" documents"}
            </>
          ) : (
            <>{totalDocs} documents</>
          )}
        </span>
        {config.library_path && (
          <span className="text-gray-600" title={config.library_path}>
            {config.library_path.length > 50
              ? config.library_path.substring(0, 50) + "..."
              : config.library_path}
          </span>
        )}
      </div>

      <div className="flex items-center" style={{ gap: "12px" }}>
        <button
          onClick={() => openDialog("settings")}
          className="transition-colors hover:text-gray-300"
          title="Settings (Ctrl+,)"
        >
          Settings
        </button>
        <span className="text-gray-600">v0.1.0</span>
      </div>
    </div>
  );
}
