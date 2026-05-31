import { create } from "zustand";
import { DocumentMeta, SortConfig, TagCount, TreeNode } from "../types/document";
import { invokeCmd } from "../lib/invoke";

interface DocumentState {
  documents: DocumentMeta[];
  tree: TreeNode | null;
  tags: TagCount[];
  selectedPath: string | null;
  filterText: string;
  filterTags: string[];
  sortConfig: SortConfig;
  currentDir: string;
  isLoading: boolean;
  error: string | null;

  fetchDocuments: (rootPath: string) => Promise<void>;
  fetchTree: (rootPath: string) => Promise<void>;
  fetchTags: (rootPath: string) => Promise<void>;
  setSelectedPath: (path: string | null) => void;
  setFilterText: (text: string) => void;
  toggleTagFilter: (tag: string) => void;
  removeTagFilter: (tag: string) => void;
  clearFilters: () => void;
  setSortConfig: (config: SortConfig) => void;
  setCurrentDir: (dir: string) => void;
  removeDocument: (path: string) => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  tree: null,
  tags: [],
  selectedPath: null,
  filterText: "",
  filterTags: [],
  sortConfig: { column: "modified", direction: "desc" },
  currentDir: "",
  isLoading: false,
  error: null,

  fetchDocuments: async (rootPath: string) => {
    set({ isLoading: true, error: null });
    try {
      const tagFilter = get().filterTags.length > 0 ? get().filterTags : null;
      const documents = await invokeCmd<DocumentMeta[]>("scan_documents_command", {
        path: rootPath,
        tagFilter: tagFilter || undefined,
      });
      set({ documents, isLoading: false });
    } catch (e) {
      set({ error: String(e), isLoading: false });
    }
  },

  fetchTree: async (rootPath: string) => {
    try {
      const tree = await invokeCmd<TreeNode>("get_directory_tree_command", {
        path: rootPath,
      });
      set({ tree });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  fetchTags: async (rootPath: string) => {
    try {
      const tags = await invokeCmd<TagCount[]>("get_all_tags_command", {
        path: rootPath,
      });
      set({ tags });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  setSelectedPath: (path) => set({ selectedPath: path }),

  setFilterText: (text) => set({ filterText: text }),

  toggleTagFilter: (tag) => {
    const { filterTags } = get();
    if (filterTags.includes(tag)) {
      set({ filterTags: filterTags.filter((t) => t !== tag) });
    } else {
      set({ filterTags: [...filterTags, tag] });
    }
  },

  removeTagFilter: (tag) => {
    set({ filterTags: get().filterTags.filter((t) => t !== tag) });
  },

  clearFilters: () => set({ filterText: "", filterTags: [] }),

  setSortConfig: (config) => set({ sortConfig: config }),

  setCurrentDir: (dir) => set({ currentDir: dir }),

  removeDocument: (path) => {
    set({ documents: get().documents.filter((d) => d.path !== path) });
  },
}));
