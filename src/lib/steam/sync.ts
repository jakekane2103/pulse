/**
 * Steam → Supabase sync logic. SERVER ONLY.
 * Two phases:
 *   1. syncLibrary  — fast: pulls owned games + playtime (1 API call).
 *   2. syncAchievementsBatch — slow: per-game achievement state, done in
 *      batches so it never exceeds serverless time limits.
 */
import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import {
  getOwnedGames,
  getSchemaAchievements,
  getPlayerAchievements,
  getGlobalAchievementPercentages,
  headerImage,
  libraryCapsule,
} from "@/lib/steam";
import type { GameRow } from "@/lib/supabase/types";

function unixToIso(seconds?: number): string | null {
  if (!seconds || seconds <= 0) return null;
  return new Date(seconds * 1000).toISOString();
}

/** Phase 1: library + playtime. Returns the number of games synced. */
export async function syncLibrary(
  userId: string,
  steamId: string
): Promise<{ games: number }> {
  const admin = createAdminClient();
  const owned = await getOwnedGames(steamId);

  if (owned.length === 0) {
    await admin
      .from("platform_accounts")
      .update({ last_synced_at: new Date().toISOString(), sync_status: "idle" })
      .eq("user_id", userId)
      .eq("platform", "steam");
    return { games: 0 };
  }

  // Upsert the shared game catalog.
  const gameRows: Partial<GameRow>[] = owned.map((g) => ({
    app_id: g.appid,
    name: g.name,
    header_image: headerImage(g.appid),
    capsule_image: libraryCapsule(g.appid),
    updated_at: new Date().toISOString(),
  }));
  await admin.from("games").upsert(gameRows, { onConflict: "app_id" });

  // Upsert the user's library rows. Don't clobber achievement-sync columns.
  const userGameRows = owned.map((g) => ({
    user_id: userId,
    game_app_id: g.appid,
    playtime_minutes: g.playtime_forever ?? 0,
    playtime_2weeks: g.playtime_2weeks ?? 0,
    last_played_at: unixToIso(g.rtime_last_played),
    has_stats: Boolean(g.has_community_visible_stats),
    updated_at: new Date().toISOString(),
  }));

  // Upsert in chunks to stay under payload limits.
  for (let i = 0; i < userGameRows.length; i += 500) {
    await admin
      .from("user_games")
      .upsert(userGameRows.slice(i, i + 500), {
        onConflict: "user_id,game_app_id",
      });
  }

  await admin
    .from("platform_accounts")
    .update({ last_synced_at: new Date().toISOString(), sync_status: "idle" })
    .eq("user_id", userId)
    .eq("platform", "steam");

  return { games: owned.length };
}

/**
 * Phase 2: sync achievements for up to `batchSize` games that have stats and
 * haven't been synced yet. Returns how many were processed and how many remain
 * so the client can loop until done.
 */
export async function syncAchievementsBatch(
  userId: string,
  steamId: string,
  batchSize = 12
): Promise<{ processed: number; remaining: number }> {
  const admin = createAdminClient();

  // Candidate games: has stats, not yet achievement-synced. Most-played first.
  const { data: candidates } = await admin
    .from("user_games")
    .select("game_app_id")
    .eq("user_id", userId)
    .eq("has_stats", true)
    .is("achievements_synced_at", null)
    .order("playtime_minutes", { ascending: false })
    .limit(batchSize);

  const batch = candidates ?? [];

  for (const { game_app_id: appId } of batch) {
    await syncGameAchievements(userId, steamId, appId, admin);
  }

  const { count } = await admin
    .from("user_games")
    .select("game_app_id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("has_stats", true)
    .is("achievements_synced_at", null);

  return { processed: batch.length, remaining: count ?? 0 };
}

/** Sync a single game's achievement schema + this user's unlock state. */
export async function syncGameAchievements(
  userId: string,
  steamId: string,
  appId: number,
  admin = createAdminClient()
): Promise<{ total: number; unlocked: number }> {
  const [schema, player, globals] = await Promise.all([
    getSchemaAchievements(appId),
    getPlayerAchievements(steamId, appId),
    getGlobalAchievementPercentages(appId),
  ]);

  const nowIso = new Date().toISOString();

  if (schema.length > 0) {
    await admin.from("achievements").upsert(
      schema.map((a) => ({
        game_app_id: appId,
        api_name: a.name,
        display_name: a.displayName,
        description: a.description ?? null,
        icon: a.icon,
        icon_gray: a.icongray,
        hidden: a.hidden === 1,
        global_percent: globals[a.name] ?? null,
      })),
      { onConflict: "game_app_id,api_name" }
    );
  }

  const unlockedCount = player.filter((p) => p.achieved === 1).length;

  if (player.length > 0) {
    await admin.from("user_achievements").upsert(
      player.map((p) => ({
        user_id: userId,
        game_app_id: appId,
        achievement_api_name: p.apiname,
        unlocked: p.achieved === 1,
        unlocked_at: unixToIso(p.unlocktime),
      })),
      { onConflict: "user_id,game_app_id,achievement_api_name" }
    );
  }

  await admin
    .from("user_games")
    .update({
      achievements_synced_at: nowIso,
      achievements_total: schema.length || player.length,
      achievements_unlocked: unlockedCount,
    })
    .eq("user_id", userId)
    .eq("game_app_id", appId);

  return { total: schema.length || player.length, unlocked: unlockedCount };
}
