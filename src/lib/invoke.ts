import { invoke } from "@tauri-apps/api/core";

/**
 * Type-safe wrapper around Tauri's invoke API.
 * Usage: await api.loadConfig()
 */
export async function invokeCmd<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  return invoke<T>(cmd, args);
}
