export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AppConfig {
  version: string;
  library_path: string | null;
  project_path: string | null;
  typora_path: string | null;
  window_bounds: WindowBounds | null;
  show_hidden_files: boolean;
  recent_files: string[];
  last_active_dir: string | null;
  expanded_dirs: string[];
  theme: string;
}

export const DEFAULT_CONFIG: AppConfig = {
  version: "1",
  library_path: null,
  project_path: null,
  typora_path: null,
  window_bounds: { x: 100, y: 100, width: 1280, height: 860 },
  show_hidden_files: false,
  recent_files: [],
  last_active_dir: null,
  expanded_dirs: [],
  theme: "dark",
};
