import type { DocumentMeta } from "../../types/document";
import { formatFileSize, formatDate, truncatePath } from "../../lib/formatters";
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
    <tr
      className={`border-b border-gray-800/50 transition-colors hover:bg-gray-800/50 cursor-pointer ${
        isSelected ? "bg-blue-900/30 hover:bg-blue-900/40" : ""
      }`}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    >
      <td className="px-3 py-2 text-right text-[11px] text-gray-600 tabular-nums">
        {index + 1}
      </td>
      <td className="max-w-[300px] px-3 py-2">
        <div className="flex items-center gap-2">
          {/* File icon */}
          <svg
            className="h-4 w-4 shrink-0 text-blue-400"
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
          <div className="min-w-0">
            <p className="truncate font-medium text-gray-200">
              {doc.title || doc.name}
            </p>
            {doc.title && (
              <p className="truncate text-[11px] text-gray-500">{doc.name}</p>
            )}
          </div>
        </div>
      </td>
      <td className="hidden px-3 py-2 text-gray-400 lg:table-cell tabular-nums">
        {formatFileSize(doc.size)}
      </td>
      <td className="hidden px-3 py-2 text-gray-400 sm:table-cell tabular-nums">
        {formatDate(doc.modified)}
      </td>
      <td className="hidden max-w-[200px] px-3 py-2 md:table-cell">
        <span className="truncate text-[11px] text-gray-500" title={doc.relative_path}>
          {truncatePath(doc.relative_path, 35)}
        </span>
      </td>
      <td className="px-3 py-2">
        <div className="flex flex-wrap gap-1">
          {doc.tags.slice(0, 3).map((tag) => (
            <TagBadge key={tag} tag={tag} small />
          ))}
          {doc.tags.length > 3 && (
            <span className="text-[10px] text-gray-600">
              +{doc.tags.length - 3}
            </span>
          )}
        </div>
      </td>
    </tr>
  );
}
