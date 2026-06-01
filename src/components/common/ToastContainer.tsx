import { useUIStore } from "../../stores/uiStore";

export default function ToastContainer() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed z-[100] flex flex-col-reverse"
      style={{ bottom: "16px", right: "16px", gap: "8px" }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className={`cursor-pointer rounded-lg text-sm shadow-lg backdrop-blur-sm transition-all animate-in ${
            toast.type === "success"
              ? "bg-green-900/90 text-green-100 border border-green-700/50"
              : toast.type === "error"
                ? "bg-red-900/90 text-red-100 border border-red-700/50"
                : "bg-blue-900/90 text-blue-100 border border-blue-700/50"
          }`}
          style={{ padding: "12px 16px" }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
