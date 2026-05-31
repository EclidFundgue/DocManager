import { create } from "zustand";
import { AppConfig, DEFAULT_CONFIG } from "../types/config";
import { invokeCmd } from "../lib/invoke";

interface ConfigState {
  config: AppConfig;
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  loadConfig: () => Promise<void>;
  saveConfig: (config: AppConfig) => Promise<void>;
}

export const useConfigStore = create<ConfigState>((set) => ({
  config: DEFAULT_CONFIG,
  isLoaded: false,
  isLoading: false,
  error: null,

  loadConfig: async () => {
    set({ isLoading: true, error: null });
    try {
      const config = await invokeCmd<AppConfig>("load_config_command");
      set({ config, isLoaded: true, isLoading: false });
    } catch (e) {
      // If config doesn't exist yet, use defaults
      set({
        config: DEFAULT_CONFIG,
        isLoaded: true,
        isLoading: false,
        error: String(e),
      });
    }
  },

  saveConfig: async (config: AppConfig) => {
    set({ isLoading: true, error: null });
    try {
      await invokeCmd<void>("save_config_command", { config });
      set({ config, isLoading: false });
    } catch (e) {
      set({ error: String(e), isLoading: false });
      throw e;
    }
  },
}));
