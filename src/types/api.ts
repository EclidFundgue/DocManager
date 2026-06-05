export type DialogType =
  | "firstRun"
  | "settings"
  | "newDocument"
  | "rename"
  | "move"
  | "editTags"
  | "confirmDelete"
  | null;

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}
