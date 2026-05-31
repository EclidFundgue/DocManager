import type { TreeNode as TreeNodeType } from "../../types/document";
import TreeNode from "./TreeNode";

interface FileTreeProps {
  node: TreeNodeType;
  depth: number;
  onSelect: (path: string) => void;
}

export default function FileTree({ node, depth, onSelect }: FileTreeProps) {
  return (
    <div>
      {depth === 0 && (
        <TreeNode node={node} depth={0} onSelect={onSelect} />
      )}
      {depth > 0 &&
        node.children.map((child) => (
          <TreeNode
            key={child.path}
            node={child}
            depth={depth + 1}
            onSelect={onSelect}
          />
        ))}
    </div>
  );
}
