import { useState } from "react";
import { useConfigStore } from "../../stores/configStore";
import { useDocumentStore } from "../../stores/documentStore";
import { useUIStore } from "../../stores/uiStore";
import { invokeCmd } from "../../lib/invoke";
import Modal from "../common/Modal";

export default function EditTagsDialog() {
  const { config } = useConfigStore();
  const { fetchDocuments, fetchTags } = useDocumentStore();
  const { closeDialog, dialogData, addToast } = useUIStore();

  const path = (dialogData as { path?: string })?.path || "";
  const initialTags: string[] = (dialogData as { tags?: string[] })?.tags || [];
  const fileName = path.split("\\").pop() || "";

  const [tags, setTags] = useState<string[]>(initialTags);
  const [newTagInput, setNewTagInput] = useState("");
  const [saving, setSaving] = useState(false);

  function handleAddTag() {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    // Case-insensitive dedup
    if (tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      addToast({ type: "info", message: `Tag "${trimmed}" already exists` });
      return;
    }
    setTags([...tags, trimmed]);
    setNewTagInput("");
  }

  function handleRemoveTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await invokeCmd("set_tags_command", { path, tags });
      addToast({ type: "success", message: "Tags updated" });
      closeDialog();
      // Refresh document list and tag sidebar
      if (config.library_path) {
        fetchDocuments(config.library_path);
        fetchTags(config.library_path);
      }
    } catch (e) {
      addToast({ type: "error", message: `Failed to save tags: ${e}` });
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
      handleAddTag();
    }
    if (e.key === "Escape") closeDialog();
  }

  return (
    <Modal onClose={closeDialog}>
      <div
        className="flex w-[480px] flex-col"
        style={{ gap: "20px", padding: "24px" }}
        onKeyDown={handleKeyDown}
      >
        <div>
          <h2 className="text-lg font-semibold text-white">Edit Tags</h2>
          <p className="text-xs text-gray-400" style={{ marginTop: "4px" }}>
            {fileName}
          </p>
        </div>

        {/* Current tags */}
        <div>
          <label className="block text-xs font-medium text-gray-300" style={{ marginBottom: "8px" }}>
            Current Tags ({tags.length})
          </label>
          <div
            className="flex flex-wrap"
            style={{ gap: "6px", minHeight: tags.length > 0 ? "auto" : "36px" }}
          >
            {tags.length === 0 ? (
              <span className="text-xs italic text-gray-500">No tags</span>
            ) : (
              tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-md border border-gray-600 bg-gray-700/80 text-gray-200 transition-colors"
                  style={{ padding: "4px 8px", gap: "6px", fontSize: "12px" }}
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="text-gray-400 transition-colors hover:text-red-400"
                    style={{ marginLeft: "2px" }}
                    title={`Remove "${tag}"`}
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Add new tag */}
        <div>
          <label className="block text-xs font-medium text-gray-300" style={{ marginBottom: "8px" }}>
            Add Tag
          </label>
          <div className="flex" style={{ gap: "8px" }}>
            <input
              type="text"
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Enter tag name..."
              autoFocus
              className="flex-1 rounded-lg border border-gray-500 bg-gray-700 text-sm text-gray-100 placeholder-gray-400 outline-none focus:border-blue-500"
              style={{ padding: "8px 12px" }}
            />
            <button
              onClick={handleAddTag}
              disabled={!newTagInput.trim()}
              className="rounded-lg bg-gray-600 text-sm text-gray-200 transition-colors hover:bg-gray-500 disabled:opacity-50"
              style={{ padding: "8px 16px" }}
            >
              Add
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end" style={{ gap: "12px" }}>
          <button
            onClick={closeDialog}
            className="rounded-lg bg-gray-600 text-sm text-gray-200 hover:bg-gray-500"
            style={{ padding: "6px 16px" }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-blue-600 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
            style={{ padding: "6px 16px" }}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
