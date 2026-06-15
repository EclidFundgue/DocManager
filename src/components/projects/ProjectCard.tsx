import { ProjectMeta } from "../../types/project";
import TagBadge from "../tags/TagBadge";

interface ProjectCardProps {
  project: ProjectMeta;
  isSelected: boolean;
  onClick: (e: React.MouseEvent) => void;
  onDoubleClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export default function ProjectCard({
  project,
  isSelected,
  onClick,
  onDoubleClick,
  onContextMenu,
}: ProjectCardProps) {
  const createdDate = project.created ? project.created.split("T")[0] : "-";
  const modifiedDate = project.modified
    ? project.modified.split("T")[0]
    : "-";

  return (
    <div
      className={`cursor-pointer rounded-lg border bg-gray-800/30 transition-all hover:bg-gray-700/40 hover:shadow-md ${
        isSelected
          ? "border-blue-500/50 bg-blue-900/20 hover:bg-blue-900/30 ring-1 ring-blue-500/30"
          : "border-gray-700/50"
      }`}
      style={{ padding: "16px", userSelect: "none", minHeight: "120px" }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    >
      {/* Project icon + name */}
      <div
        className="flex items-center"
        style={{ gap: "12px", marginBottom: "12px" }}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20">
          <svg
            className="h-5 w-5 text-blue-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"
            />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-100">
            {project.name}
          </p>
          <p className="truncate text-[11px] text-gray-500">
            {project.folder_name}
          </p>
        </div>
      </div>

      {/* Tags */}
      {project.tags.length > 0 && (
        <div
          className="flex flex-wrap"
          style={{ gap: "4px", marginBottom: "8px" }}
        >
          {project.tags.slice(0, 6).map((tag) => (
            <TagBadge key={tag} tag={tag} small />
          ))}
          {project.tags.length > 6 && (
            <span className="text-[10px] text-gray-500">
              +{project.tags.length - 6}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div
        className="flex items-center justify-between text-[10px] text-gray-500"
        style={{ marginTop: "auto" }}
      >
        <span>Created: {createdDate}</span>
        <span>Modified: {modifiedDate}</span>
      </div>
    </div>
  );
}
