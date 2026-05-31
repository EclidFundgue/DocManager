export interface DocumentMeta {
  name: string;
  path: string;
  relative_path: string;
  extension: string;
  is_directory: boolean;
  size: number;
  created: string;
  modified: string;
  tags: string[];
  title: string | null;
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface TreeNode {
  name: string;
  path: string;
  is_dir: boolean;
  children: TreeNode[];
  doc_count: number | null;
}

export type SortColumn = "name" | "modified" | "size";
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  column: SortColumn;
  direction: SortDirection;
}
