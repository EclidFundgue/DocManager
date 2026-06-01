interface TagBadgeProps {
  tag: string;
  small?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export default function TagBadge({
  tag,
  small = false,
  active = false,
  onClick,
}: TagBadgeProps) {
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center rounded-md border transition-colors ${
        active
          ? "border-blue-500 bg-blue-500/20 text-blue-300"
          : "border-gray-700 bg-gray-800/80 text-gray-400 hover:border-gray-600 hover:text-gray-300"
      } ${onClick ? "cursor-pointer" : ""} ${
        small ? "text-[10px]" : "text-[11px]"
      }`}
      style={small ? { padding: "0 6px" } : { padding: "2px 8px" }}
    >
      {tag}
    </span>
  );
}
