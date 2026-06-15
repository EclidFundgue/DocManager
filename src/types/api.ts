export type DialogType =
  | "firstRun"
  | "settings"
  | "newDocument"
  | "rename"
  | "move"
  | "editTags"
  | "confirmDelete"
  | "newProject"
  | "renameProject"
  | "editProjectTags"
  | null;

export type ViewMode = "documents" | "projects";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}
