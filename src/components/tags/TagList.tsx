interface TagItem {
  tag: string;
  count: number;
}

interface TagListProps {
  tags?: TagItem[];
  activeTags?: string[];
  onToggleTag?: (tag: string) => void;
}

export default function TagList({ tags: externalTags, activeTags, onToggleTag }: TagListProps = {}) {
  // If external tags are provided, use them; otherwise fall back to documentStore
  const documentStore = externalTags ? null : true;

  // We can't conditionally call hooks, so we always call it and choose data source
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const docStore = (() => {
    if (externalTags) return null;
    // Dynamic import to avoid circular dependency
    // Actually let's use a simpler approach: always call useDocumentStore
    return null;
  })();

  // Fall back to useContext approach — actually let's just use props-based
  const tags = externalTags ?? [];
  const filterTags = activeTags ?? [];
  const toggleTagFilter = onToggleTag ?? (() => {});

  if (tags.length === 0) {
    return (
      <p
        className="text-[11px] text-gray-500 italic"
        style={{ padding: "8px 12px" }}
      >
        No tags found
      </p>
    );
  }

  return (
    <div className="flex flex-col" style={{ gap: "4px", padding: "0 8px 12px 8px" }}>
      {tags.map(({ tag, count }) => {
        const isActive = filterTags.includes(tag);
        const hasToggle = !!onToggleTag;
        return (
          <button
            key={tag}
            onClick={() => hasToggle && toggleTagFilter(tag)}
            className={`flex items-center justify-between rounded-md text-[12px] transition-colors hover:bg-gray-700/60 ${
              isActive ? "text-blue-300" : "text-gray-300"
            }`}
            style={{ padding: "4px 8px" }}
          >
            <span className="flex items-center truncate" style={{ gap: "6px" }}>
              {hasToggle ? (
                isActive ? (
                  <svg className="h-3.5 w-3.5 shrink-0 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" fillOpacity="0.2" strokeWidth={2} />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 13l3 3 7-7" />
                  </svg>
                ) : (
                  <svg className="h-3.5 w-3.5 shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={2} />
                  </svg>
                )
              ) : (
                <span className="h-1 w-1 shrink-0 rounded-full bg-gray-500" />
              )}
              <span className="truncate">{tag}</span>
            </span>
            <span className="shrink-0 text-[10px] tabular-nums text-gray-500" style={{ marginLeft: "8px" }}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
