/**
 * Steam Web API wrapper. SERVER ONLY — uses the secret STEAM_API_KEY.
 * Docs: https://developer.valvesoftware.com/wiki/Steam_Web_API
 */
import "server-only";
import { requireSteamKey } from "@/lib/env";

const BASE = "https://api.steampowered.com";
const CDN = "https://cdn.cloudflare.steamstatic.com/steam/apps";

/** Standard CDN image URLs derived from an appid. */
export function headerImage(appId: number): string {
  return `${CDN}/${appId}/header.jpg`;
}
export function libraryCapsule(appId: number): string {
  return `${CDN}/${appId}/library_600x900.jpg`;
}

async function steamFetch<T>(
  path: string,
  params: Record<string, string | number | undefined>
): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("key", requireSteamKey());
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) url.searchParams.set(k, String(v));
  }

  const res = await fetch(url, {
    // Steam responses change rarely per request; don't cache user data.
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Steam API ${path} failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

const STEAMID64_RE = /^\d{17}$/;

/**
 * Accepts a SteamID64, a full profile URL, or a vanity name and returns a
 * SteamID64. Throws if it can't be resolved.
 */
export async function resolveSteamId(input: string): Promise<string> {
  const trimmed = input.trim();

  // Already a SteamID64.
  if (STEAMID64_RE.test(trimmed)) return trimmed;

  // Extract from a profile URL.
  // .../profiles/<steamid64>  or  .../id/<vanity>
  const profileMatch = trimmed.match(/profiles\/(\d{17})/);
  if (profileMatch) return profileMatch[1];

  const vanityMatch = trimmed.match(/\/id\/([^/?#]+)/);
  const vanity = vanityMatch ? vanityMatch[1] : trimmed;

  return resolveVanityUrl(vanity);
}

export async function resolveVanityUrl(vanity: string): Promise<string> {
  const data = await steamFetch<{
    response: { success: number; steamid?: string; message?: string };
  }>("/ISteamUser/ResolveVanityURL/v1/", { vanityurl: vanity });

  if (data.response.success !== 1 || !data.response.steamid) {
    throw new Error(
      `Could not resolve Steam profile "${vanity}". Make sure the profile exists and is public.`
    );
  }
  return data.response.steamid;
}

export interface SteamPlayerSummary {
  steamid: string;
  personaname: string;
  profileurl: string;
  avatarfull: string;
  communityvisibilitystate: number; // 3 = public
}

export async function getPlayerSummary(
  steamId: string
): Promise<SteamPlayerSummary | null> {
  const data = await steamFetch<{
    response: { players: SteamPlayerSummary[] };
  }>("/ISteamUser/GetPlayerSummaries/v2/", { steamids: steamId });
  return data.response.players[0] ?? null;
}

export interface SteamOwnedGame {
  appid: number;
  name: string;
  playtime_forever: number; // minutes
  playtime_2weeks?: number; // minutes
  rtime_last_played?: number; // unix seconds
  img_icon_url?: string;
  has_community_visible_stats?: boolean;
}

export async function getOwnedGames(
  steamId: string
): Promise<SteamOwnedGame[]> {
  const data = await steamFetch<{
    response: { game_count?: number; games?: SteamOwnedGame[] };
  }>("/IPlayerService/GetOwnedGames/v1/", {
    steamid: steamId,
    include_appinfo: 1,
    include_played_free_games: 1,
  });
  return data.response.games ?? [];
}

export interface SteamSchemaAchievement {
  name: string; // api name
  displayName: string;
  description?: string;
  icon: string;
  icongray: string;
  hidden: number;
}

export async function getSchemaAchievements(
  appId: number
): Promise<SteamSchemaAchievement[]> {
  try {
    const data = await steamFetch<{
      game?: {
        availableGameStats?: { achievements?: SteamSchemaAchievement[] };
      };
    }>("/ISteamUserStats/GetSchemaForGame/v2/", { appid: appId });
    return data.game?.availableGameStats?.achievements ?? [];
  } catch {
    return [];
  }
}

export interface SteamPlayerAchievement {
  apiname: string;
  achieved: number; // 0 | 1
  unlocktime: number; // unix seconds (0 if locked)
}

export async function getPlayerAchievements(
  steamId: string,
  appId: number
): Promise<SteamPlayerAchievement[]> {
  try {
    const data = await steamFetch<{
      playerstats?: {
        success?: boolean;
        achievements?: SteamPlayerAchievement[];
      };
    }>("/ISteamUserStats/GetPlayerAchievements/v1/", {
      steamid: steamId,
      appid: appId,
      l: "english",
    });
    if (!data.playerstats?.success) return [];
    return data.playerstats.achievements ?? [];
  } catch {
    // Profile private, game has no stats, etc.
    return [];
  }
}

export interface GlobalAchievementPercent {
  name: string;
  percent: number;
}

export async function getGlobalAchievementPercentages(
  appId: number
): Promise<Record<string, number>> {
  try {
    const data = await steamFetch<{
      achievementpercentages?: { achievements?: GlobalAchievementPercent[] };
    }>("/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/", {
      gameid: appId,
    });
    const out: Record<string, number> = {};
    for (const a of data.achievementpercentages?.achievements ?? []) {
      out[a.name] = a.percent;
    }
    return out;
  } catch {
    return {};
  }
}
