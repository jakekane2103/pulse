/** Display helpers shared across the UI. */

/** Minutes → "1,234 h" / "45 min" style playtime. */
export function formatPlaytime(minutes: number): string {
  if (!minutes || minutes <= 0) return "0h";
  if (minutes < 60) return `${minutes}m`;
  const hours = minutes / 60;
  if (hours < 10) return `${hours.toFixed(1)}h`;
  return `${Math.round(hours).toLocaleString()}h`;
}

/** Compact hours number (no unit) for big stat displays. */
export function hoursOnly(minutes: number): string {
  return Math.round((minutes ?? 0) / 60).toLocaleString();
}

export function formatPercent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

/** "3 days ago" / "last played in Mar 2024" style relative date. */
export function relativeDate(iso: string | null): string {
  if (!iso) return "Never";
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const day = 86_400_000;
  const days = Math.floor(diffMs / day);

  if (days < 0) return "Just now";
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
}

/** Rarity label from a Steam global-unlock percentage. */
export function rarityLabel(percent: number | null): {
  label: string;
  className: string;
} {
  if (percent == null) return { label: "—", className: "text-muted-foreground" };
  if (percent < 5) return { label: "Ultra Rare", className: "text-fuchsia-400" };
  if (percent < 15) return { label: "Rare", className: "text-violet-400" };
  if (percent < 40) return { label: "Uncommon", className: "text-sky-400" };
  return { label: "Common", className: "text-muted-foreground" };
}
