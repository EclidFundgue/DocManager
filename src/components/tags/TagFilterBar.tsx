import { useDocumentStore } from "../../stores/documentStore";
import TagBadge from "./TagBadge";

export default function TagFilterBar() {
  const { filterTags, removeTagFilter, clearFilters } = useDocumentStore();

  if (filterTags.length === 0) return null;

  return (
    <div className="flex items-center" style={{ gap: "4px" }}>
      <span className="text-[11px] text-gray-400">Filtered by:</span>
      {filterTags.map((tag) => (
        <TagBadge
          key={tag}
          tag={tag}
          active
          onClick={() => removeTagFilter(tag)}
        />
      ))}
      <button
        onClick={clearFilters}
        className="text-[11px] text-gray-400 transition-colors hover:text-gray-200"
        style={{ marginLeft: "4px" }}
      >
        Clear all
      </button>
    </div>
  );
}
