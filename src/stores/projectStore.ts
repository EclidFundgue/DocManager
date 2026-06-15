import { create } from "zustand";
import { ProjectMeta } from "../types/project";
import { TreeNode } from "../types/document";
import { invokeCmd } from "../lib/invoke";

export interface ProjectTagCount {
  tag: string;
  count: number;
}

interface ProjectState {
  projects: ProjectMeta[];
  projectTree: TreeNode | null;
  projectTags: ProjectTagCount[];
  filterTags: string[];
  selectedProjectPath: string | null;
  isLoading: boolean;
  error: string | null;

  fetchProjects: (rootPath: string) => Promise<void>;
  fetchProjectTree: (rootPath: string) => Promise<void>;
  fetchProjectTags: (rootPath: string) => Promise<void>;
  createProject: (parentDir: string, name: string) => Promise<string>;
  renameProject: (projectPath: string, newName: string) => Promise<void>;
  setProjectTags: (projectPath: string, tags: string[]) => Promise<void>;
  setSelectedProject: (path: string | null) => void;
  toggleTagFilter: (tag: string) => void;
  removeTagFilter: (tag: string) => void;
  clearFilters: () => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  projectTree: null,
  projectTags: [],
  filterTags: [],
  selectedProjectPath: null,
  isLoading: false,
  error: null,

  fetchProjects: async (rootPath: string) => {
    set({ isLoading: true, error: null });
    try {
      const projects = await invokeCmd<ProjectMeta[]>("scan_projects_command", {
        path: rootPath,
      });
      set({ projects, isLoading: false });
    } catch (e) {
      set({ error: String(e), isLoading: false });
    }
  },

  fetchProjectTree: async (rootPath: string) => {
    try {
      const projectTree = await invokeCmd<TreeNode>(
        "get_directory_tree_command",
        {
          path: rootPath,
          showAllFiles: true,
        },
      );
      set({ projectTree });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  fetchProjectTags: async (rootPath: string) => {
    try {
      const projectTags = await invokeCmd<ProjectTagCount[]>(
        "get_project_tags_command",
        { path: rootPath },
      );
      set({ projectTags });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  createProject: async (parentDir: string, name: string) => {
    const path = await invokeCmd<string>("create_project_command", {
      parentDir,
      name,
    });
    const rootPath = parentDir;
    await Promise.all([
      get().fetchProjects(rootPath),
      get().fetchProjectTree(rootPath),
      get().fetchProjectTags(rootPath),
    ]);
    return path;
  },

  renameProject: async (projectPath: string, newName: string) => {
    await invokeCmd<void>("rename_project_command", {
      projectPath,
      newName,
    });
    const sep = projectPath.includes("\\") ? "\\" : "/";
    const parentDir = projectPath.substring(0, projectPath.lastIndexOf(sep));
    await Promise.all([
      get().fetchProjects(parentDir),
      get().fetchProjectTree(parentDir),
      get().fetchProjectTags(parentDir),
    ]);
  },

  setProjectTags: async (projectPath: string, tags: string[]) => {
    await invokeCmd<void>("set_project_tags_command", {
      projectPath,
      tags,
    });
    // Refresh project list and tags
    const sep = projectPath.includes("\\") ? "\\" : "/";
    const parentDir = projectPath.substring(0, projectPath.lastIndexOf(sep));
    await Promise.all([
      get().fetchProjects(parentDir),
      get().fetchProjectTags(parentDir),
    ]);
  },

  setSelectedProject: (path) => set({ selectedProjectPath: path }),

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

  clearFilters: () => set({ filterTags: [] }),
}));
