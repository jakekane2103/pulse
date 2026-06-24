import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { GameRow, UserGameRow } from "@/lib/supabase/types";

export type LibraryEntry = UserGameRow & { game: GameRow };

export interface DashboardData {
  library: LibraryEntry[];
  stats: {
    totalGames: number;
    playedGames: number;
    totalPlaytimeMinutes: number;
    achievementsUnlocked: number;
    achievementsTotal: number;
    completionPercent: number;
    gamesWithStats: number;
    achievementsSyncedGames: number;
  };
  recentlyPlayed: LibraryEntry[];
  topPlayed: LibraryEntry[];
}

/** Fetch the full library (user_games joined with the games catalog). */
export async function getLibrary(userId: string): Promise<LibraryEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_games")
    .select("*, game:games(*)")
    .eq("user_id", userId)
    .order("playtime_minutes", { ascending: false });

  if (error || !data) return [];
  // Drop rows where the joined game is missing (shouldn't happen via FK).
  return data.filter((r) => r.game) as unknown as LibraryEntry[];
}

export async function getDashboardData(
  userId: string
): Promise<DashboardData> {
  const library = await getLibrary(userId);

  const totalPlaytimeMinutes = library.reduce(
    (sum, e) => sum + e.playtime_minutes,
    0
  );
  const playedGames = library.filter((e) => e.playtime_minutes > 0).length;
  const gamesWithStats = library.filter((e) => e.has_stats).length;
  const achievementsSyncedGames = library.filter(
    (e) => e.achievements_synced_at
  ).length;
  const achievementsUnlocked = library.reduce(
    (s, e) => s + e.achievements_unlocked,
    0
  );
  const achievementsTotal = library.reduce(
    (s, e) => s + e.achievements_total,
    0
  );
  const completionPercent =
    achievementsTotal > 0
      ? (achievementsUnlocked / achievementsTotal) * 100
      : 0;

  const recentlyPlayed = [...library]
    .filter((e) => e.last_played_at)
    .sort(
      (a, b) =>
        new Date(b.last_played_at!).getTime() -
        new Date(a.last_played_at!).getTime()
    )
    .slice(0, 8);

  return {
    library,
    stats: {
      totalGames: library.length,
      playedGames,
      totalPlaytimeMinutes,
      achievementsUnlocked,
      achievementsTotal,
      completionPercent,
      gamesWithStats,
      achievementsSyncedGames,
    },
    recentlyPlayed,
    topPlayed: library.slice(0, 8),
  };
}

export interface GameDetail {
  entry: LibraryEntry | null;
  game: GameRow | null;
  achievements: {
    api_name: string;
    display_name: string | null;
    description: string | null;
    icon: string | null;
    icon_gray: string | null;
    hidden: boolean;
    global_percent: number | null;
    unlocked: boolean;
    unlocked_at: string | null;
  }[];
}

export async function getGameDetail(
  userId: string,
  appId: number
): Promise<GameDetail> {
  const supabase = await createClient();

  const [{ data: entry }, { data: game }, { data: achRows }] =
    await Promise.all([
      supabase
        .from("user_games")
        .select("*")
        .eq("user_id", userId)
        .eq("game_app_id", appId)
        .maybeSingle(),
      supabase.from("games").select("*").eq("app_id", appId).maybeSingle(),
      supabase
        .from("achievements")
        .select("*")
        .eq("game_app_id", appId),
    ]);

  const { data: userAch } = await supabase
    .from("user_achievements")
    .select("achievement_api_name, unlocked, unlocked_at")
    .eq("user_id", userId)
    .eq("game_app_id", appId);

  const unlockedMap = new Map(
    (userAch ?? []).map((u) => [
      u.achievement_api_name,
      { unlocked: u.unlocked, unlocked_at: u.unlocked_at },
    ])
  );

  const achievements = (achRows ?? [])
    .map((a) => ({
      api_name: a.api_name,
      display_name: a.display_name,
      description: a.description,
      icon: a.icon,
      icon_gray: a.icon_gray,
      hidden: a.hidden,
      global_percent: a.global_percent,
      unlocked: unlockedMap.get(a.api_name)?.unlocked ?? false,
      unlocked_at: unlockedMap.get(a.api_name)?.unlocked_at ?? null,
    }))
    .sort((a, b) => {
      // Unlocked first, then by rarity (rarest first).
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      return (a.global_percent ?? 100) - (b.global_percent ?? 100);
    });

  return {
    entry: game && entry ? ({ ...entry, game } as LibraryEntry) : null,
    game: game ?? null,
    achievements,
  };
}
