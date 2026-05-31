import { useDocumentStore } from "../../stores/documentStore";
import TagBadge from "./TagBadge";

export default function TagList() {
  const { tags, filterTags, toggleTagFilter } = useDocumentStore();

  if (tags.length === 0) {
    return (
      <p className="px-3 py-2 text-[11px] text-gray-600 italic">
        No tags found
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-0.5 px-2 pb-3">
      {tags.map(({ tag, count }) => (
        <button
          key={tag}
          onClick={() => toggleTagFilter(tag)}
          className={`flex items-center justify-between rounded-md px-2 py-1 text-[12px] transition-colors hover:bg-gray-800/60 ${
            filterTags.includes(tag)
              ? "bg-blue-900/30 text-blue-300"
              : "text-gray-400"
          }`}
        >
          <span className="truncate">{tag}</span>
          <span className="ml-2 shrink-0 text-[10px] tabular-nums text-gray-600">
            {count}
          </span>
        </button>
      ))}
    </div>
  );
}
