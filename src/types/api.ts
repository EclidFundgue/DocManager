export type DialogType =
  | "firstRun"
  | "settings"
  | "newDocument"
  | "rename"
  | "move"
  | null;

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}
