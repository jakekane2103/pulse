"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { GameCard } from "@/components/game-card";
import type { LibraryEntry } from "@/lib/db/queries";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type SortKey = "playtime" | "name" | "completion" | "recent";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "playtime", label: "Most played" },
  { key: "recent", label: "Recently played" },
  { key: "completion", label: "Completion" },
  { key: "name", label: "A–Z" },
];

export function LibraryGrid({ library }: { library: LibraryEntry[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("playtime");
  const [onlyPlayed, setOnlyPlayed] = useState(false);

  const games = useMemo(() => {
    let list = library;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((e) => e.game.name.toLowerCase().includes(q));
    }
    if (onlyPlayed) list = list.filter((e) => e.playtime_minutes > 0);

    const completion = (e: LibraryEntry) =>
      e.achievements_total > 0
        ? e.achievements_unlocked / e.achievements_total
        : -1;

    return [...list].sort((a, b) => {
      switch (sort) {
        case "name":
          return a.game.name.localeCompare(b.game.name);
        case "completion":
          return completion(b) - completion(a);
        case "recent":
          return (
            new Date(b.last_played_at ?? 0).getTime() -
            new Date(a.last_played_at ?? 0).getTime()
          );
        default:
          return b.playtime_minutes - a.playtime_minutes;
      }
    });
  }, [library, query, sort, onlyPlayed]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your library…"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setOnlyPlayed((v) => !v)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              onlyPlayed
                ? "border-primary/60 bg-primary/15 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            Played only
          </button>
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                sort === s.key
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {games.length} {games.length === 1 ? "game" : "games"}
      </p>

      {games.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No games match your filters.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {games.map((entry) => (
            <GameCard key={entry.game_app_id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
