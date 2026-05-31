/**
 * Format a file size in human-readable form
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = (bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1);
  return `${size} ${units[i]}`;
}

/**
 * Format an ISO 8601 date string to a readable format
 */
export function formatDate(isoString: string): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString.replace("T", " "));
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return isoString;
  }
}

/**
 * Truncate a path for display, keeping start and end
 */
export function truncatePath(path: string, maxLen: number = 40): string {
  if (path.length <= maxLen) return path;
  const start = path.substring(0, maxLen / 2 - 2);
  const end = path.substring(path.length - maxLen / 2 + 2);
  return `${start}...${end}`;
}
