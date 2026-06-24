import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { rarityLabel, relativeDate } from "@/lib/format";
import type { GameDetail } from "@/lib/db/queries";

type Achievement = GameDetail["achievements"][number];

export function AchievementRow({ achievement: a }: { achievement: Achievement }) {
  const rarity = rarityLabel(a.global_percent);
  const icon = a.unlocked ? a.icon : a.icon_gray ?? a.icon;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border/50 p-3 transition-colors",
        a.unlocked ? "bg-card" : "bg-card/40"
      )}
    >
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-secondary">
        {icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={icon}
            alt=""
            className={cn("h-full w-full object-cover", !a.unlocked && "opacity-50")}
          />
        ) : null}
        {!a.unlocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/40">
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-medium",
            !a.unlocked && "text-muted-foreground"
          )}
        >
          {a.display_name ?? a.api_name}
          {a.hidden && !a.unlocked && (
            <span className="ml-2 text-xs text-muted-foreground">(hidden)</span>
          )}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {a.hidden && !a.unlocked
            ? "Hidden achievement"
            : a.description || " "}
        </p>
      </div>

      <div className="shrink-0 text-right">
        {a.global_percent != null && (
          <p className={cn("text-xs font-medium", rarity.className)}>
            {a.global_percent.toFixed(1)}%
          </p>
        )}
        <p className="text-[11px] text-muted-foreground">
          {a.unlocked ? relativeDate(a.unlocked_at) : rarity.label}
        </p>
      </div>
    </div>
  );
}
