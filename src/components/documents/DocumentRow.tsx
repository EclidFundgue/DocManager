import type { DocumentMeta } from "../../types/document";
import TagBadge from "../tags/TagBadge";

interface DocumentRowProps {
  doc: DocumentMeta;
  index: number;
  isSelected: boolean;
  onClick: (e: React.MouseEvent) => void;
  onDoubleClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export default function DocumentRow({
  doc,
  index,
  isSelected,
  onClick,
  onDoubleClick,
  onContextMenu,
}: DocumentRowProps) {
  return (
    <div
      className={`cursor-pointer rounded-lg border bg-gray-900/30 transition-colors hover:bg-gray-800/40 ${
        isSelected
          ? "border-blue-500/50 bg-blue-900/20 hover:bg-blue-900/30"
          : "border-gray-800/50"
      }`}
      style={{ marginBottom: "12px", padding: "12px 16px", userSelect: "none" }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    >
      <div className="flex items-start" style={{ gap: "10px" }}>
        {/* Index number — fixed width for alignment */}
        <span
          className="w-5 shrink-0 text-right text-[11px] tabular-nums text-gray-600"
          style={{ marginTop: "2px" }}
        >
          {index + 1}
        </span>

        {/* File icon */}
        <svg
          className="h-4 w-4 shrink-0 text-blue-400"
          style={{ marginTop: "2px" }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>

        {/* Name and meta */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-gray-200">
            {doc.title || doc.name}
          </p>
          {doc.title && (
            <p className="truncate text-[11px] text-gray-500">{doc.name}</p>
          )}

          {/* Tags */}
          {doc.tags.length > 0 && (
            <div className="flex flex-wrap" style={{ marginTop: "6px", gap: "4px" }}>
              {doc.tags.slice(0, 4).map((tag) => (
                <TagBadge key={tag} tag={tag} small />
              ))}
              {doc.tags.length > 4 && (
                <span className="text-[10px] text-gray-600">
                  +{doc.tags.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
