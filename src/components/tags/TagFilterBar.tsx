import TagBadge from "./TagBadge";

interface TagFilterBarProps {
  filterTags?: string[];
  onRemoveTag?: (tag: string) => void;
  onClearAll?: () => void;
}

export default function TagFilterBar({
  filterTags = [],
  onRemoveTag,
  onClearAll,
}: TagFilterBarProps) {
  if (filterTags.length === 0) return null;

  return (
    <div className="flex items-center" style={{ gap: "4px" }}>
      <span className="text-[11px] text-gray-400">Filtered by:</span>
      {filterTags.map((tag) => (
        <TagBadge
          key={tag}
          tag={tag}
          active
          onClick={() => onRemoveTag?.(tag)}
        />
      ))}
      <button
        onClick={() => onClearAll?.()}
        className="text-[11px] text-gray-400 transition-colors hover:text-gray-200"
        style={{ marginLeft: "4px" }}
      >
        Clear all
      </button>
    </div>
  );
}
