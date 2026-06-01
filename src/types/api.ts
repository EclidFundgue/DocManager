export type DialogType =
  | "firstRun"
  | "settings"
  | "newDocument"
  | "rename"
  | "move"
  | "editTags"
  | null;

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}
