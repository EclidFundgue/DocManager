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
    <div className="flex flex-col gap-1 px-2 pb-3">
      {tags.map(({ tag, count }) => {
        const isActive = filterTags.includes(tag);
        return (
          <button
            key={tag}
            onClick={() => toggleTagFilter(tag)}
            className={`flex items-center justify-between rounded-md px-2 py-1 text-[12px] transition-colors hover:bg-gray-800/60 ${
              isActive ? "text-blue-300" : "text-gray-400"
            }`}
          >
            <span className="flex items-center gap-1.5 truncate">
              {/* Checkbox */}
              {isActive ? (
                <svg className="h-3.5 w-3.5 shrink-0 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" fillOpacity="0.2" strokeWidth={2} />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 13l3 3 7-7" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5 shrink-0 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={2} />
                </svg>
              )}
              <span className="truncate">{tag}</span>
            </span>
            <span className="ml-2 shrink-0 text-[10px] tabular-nums text-gray-600">
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
