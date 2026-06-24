import Link from "next/link";
import { Trophy, Clock } from "lucide-react";
import type { LibraryEntry } from "@/lib/db/queries";
import { formatPlaytime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function GameCard({ entry }: { entry: LibraryEntry }) {
  const { game } = entry;
  const completion =
    entry.achievements_total > 0
      ? Math.round(
          (entry.achievements_unlocked / entry.achievements_total) * 100
        )
      : null;

  return (
    <Link
      href={`/game/${game.app_id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10"
    >
      <div className="relative aspect-[600/900] w-full overflow-hidden bg-secondary">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={game.capsule_image ?? game.header_image ?? ""}
          alt={game.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {completion === 100 && (
          <span className="absolute right-2 top-2 rounded-full bg-brand-gradient px-2 py-0.5 text-[10px] font-semibold text-white shadow">
            100%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="line-clamp-2 text-sm font-medium leading-tight">
          {game.name}
        </p>
        <div className="mt-auto flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatPlaytime(entry.playtime_minutes)}
          </span>
          {completion !== null && (
            <span
              className={cn(
                "flex items-center gap-1",
                completion === 100 && "text-primary"
              )}
            >
              <Trophy className="h-3 w-3" />
              {completion}%
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
