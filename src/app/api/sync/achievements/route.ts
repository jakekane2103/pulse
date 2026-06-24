import { NextResponse } from "next/server";
import { getUser, getSteamAccount } from "@/lib/auth";
import { syncAchievementsBatch } from "@/lib/steam/sync";
import { isSteamConfigured } from "@/lib/env";

export const maxDuration = 60;

/**
 * POST /api/sync/achievements — processes one batch of games and reports how
 * many remain. The client calls this in a loop until `remaining` is 0,
 * showing a progress bar.
 */
export async function POST() {
  if (!isSteamConfigured) {
    return NextResponse.json(
      { error: "Steam API key not configured on the server." },
      { status: 503 }
    );
  }

  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const account = await getSteamAccount(user.id);
  if (!account) {
    return NextResponse.json(
      { error: "No Steam account linked." },
      { status: 400 }
    );
  }

  try {
    const result = await syncAchievementsBatch(
      user.id,
      account.platform_user_id
    );
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sync failed." },
      { status: 500 }
    );
  }
}
