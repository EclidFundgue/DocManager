import { useEffect } from "react";
import { useConfigStore } from "./stores/configStore";
import { useUIStore } from "./stores/uiStore";
import AppShell from "./components/layout/AppShell";
import FirstRunDialog from "./components/dialogs/FirstRunDialog";
import ToastContainer from "./components/common/ToastContainer";

function LoadingScreen() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gray-900">
      <div className="flex flex-col items-center" style={{ gap: "16px" }}>
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <p className="text-sm text-gray-300">Loading Document Manager...</p>
      </div>
    </div>
  );
}

export default function App() {
  const { config, isLoaded, isLoading, loadConfig } = useConfigStore();
  const { activeDialog } = useUIStore();

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  if (!isLoaded || isLoading) {
    return <LoadingScreen />;
  }

  // First run — no library or Typora path configured
  if (!config.library_path || !config.typora_path) {
    return (
      <>
        <FirstRunDialog isOpen={true} />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <AppShell />
      {/* Dialogs rendered as needed — shown by uiStore.activeDialog */}
      <ToastContainer />
    </>
  );
}
