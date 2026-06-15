import { create } from "zustand";
import { DialogType, ToastMessage, ViewMode } from "../types/api";

export interface ContextMenuState {
  x: number;
  y: number;
  path: string;
  isDir: boolean;
  contextType?: "file" | "project";
  projectName?: string;
}

interface UIState {
  sidebarOpen: boolean;
  activeDialog: DialogType;
  dialogData: unknown;
  toasts: ToastMessage[];
  contextMenu: ContextMenuState | null;
  viewMode: ViewMode;

  toggleSidebar: () => void;
  openDialog: (type: DialogType, data?: unknown) => void;
  closeDialog: () => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
  openContextMenu: (
    x: number,
    y: number,
    path: string,
    isDir: boolean,
    contextType?: "file" | "project",
    projectName?: string,
  ) => void;
  closeContextMenu: () => void;
  setViewMode: (mode: ViewMode) => void;
}

let toastCounter = 0;

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  activeDialog: null,
  dialogData: null,
  toasts: [],
  contextMenu: null,
  viewMode: "documents",

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  openDialog: (type, data) =>
    set({ activeDialog: type, dialogData: data ?? null }),

  closeDialog: () => set({ activeDialog: null, dialogData: null }),

  addToast: (toast) => {
    const id = `toast-${++toastCounter}`;
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    // Auto-remove after 4s
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },

  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  openContextMenu: (x, y, path, isDir, contextType, projectName) =>
    set({ contextMenu: { x, y, path, isDir, contextType, projectName } }),

  closeContextMenu: () => set({ contextMenu: null }),

  setViewMode: (mode) => set({ viewMode: mode }),
}));
