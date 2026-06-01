import { useState } from "react";
import type { TreeNode as TreeNodeType } from "../../types/document";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import FileTree from "./FileTree";

interface TreeNodeProps {
  node: TreeNodeType;
  depth: number;
  onSelect: (path: string) => void;
}

export default function TreeNode({ node, depth, onSelect }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(depth < 1);
  const { setCurrentDir, selectedPath, setSelectedPath } = useDocumentStore();
  const { openContextMenu } = useUIStore();

  function handleClick() {
    if (node.is_dir) {
      setExpanded(!expanded);
      setCurrentDir(node.path);
      onSelect(node.path);
    } else {
      setSelectedPath(node.path);
    }
  }

  function handleDoubleClick() {
    if (!node.is_dir) {
      // Open in Typora
      import("../../lib/invoke").then(({ invokeCmd }) => {
        invokeCmd("open_in_typora", { path: node.path }).catch(() => {});
      });
    }
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    openContextMenu(e.clientX, e.clientY, node.path, node.is_dir);
  }

  const isSelected = selectedPath === node.path;
  const paddingLeft = 12 + depth * 8;

  return (
    <div>
      <div
        className={`flex cursor-pointer items-center text-[13px] transition-colors hover:bg-gray-700/60 ${
          isSelected ? "bg-blue-900/30 text-blue-300" : "text-gray-200"
        }`}
        style={{
          paddingLeft: `${paddingLeft}px`,
          paddingTop: "6px",
          paddingBottom: "6px",
          paddingRight: "8px",
          gap: "6px",
          userSelect: "none",
        }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
      >
        {/* Expand/collapse icon for directories */}
        {node.is_dir ? (
          <svg
            className={`h-3 w-3 shrink-0 text-gray-400 transition-transform ${
              expanded ? "rotate-90" : ""
            }`}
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
        ) : (
          <span className="w-3 shrink-0" />
        )}

        {/* Icon */}
        {node.is_dir ? (
          <svg
            className={`h-4 w-4 shrink-0 ${
              expanded ? "text-yellow-400" : "text-yellow-500/70"
            }`}
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
          </svg>
        ) : (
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
        )}

        {/* Name */}
        <span className="truncate">{node.name}</span>

        {/* Doc count badge */}
        {node.is_dir && node.doc_count !== null && node.doc_count! > 0 && (
          <span className="ml-auto shrink-0 text-[10px] text-gray-500 tabular-nums">
            {node.doc_count}
          </span>
        )}
      </div>

      {/* Children */}
      {node.is_dir && expanded && node.children.length > 0 && (
        <FileTree node={node} depth={depth + 1} onSelect={onSelect} />
      )}
    </div>
  );
}
