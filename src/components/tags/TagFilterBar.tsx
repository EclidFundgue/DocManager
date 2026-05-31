import { useDocumentStore } from "../../stores/documentStore";
import TagBadge from "./TagBadge";

export default function TagFilterBar() {
  const { filterTags, removeTagFilter, clearFilters } = useDocumentStore();

  if (filterTags.length === 0) return null;

  return (
    <div className="flex items-center gap-1">
      <span className="text-[11px] text-gray-500">Filtered by:</span>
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
        className="ml-1 text-[11px] text-gray-500 transition-colors hover:text-gray-300"
      >
        Clear all
      </button>
    </div>
  );
}
