import { NextResponse } from "next/server";
import { getUser, getSteamAccount } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { syncLibrary } from "@/lib/steam/sync";
import { isSteamConfigured } from "@/lib/env";

// Library sync involves an external API call + DB writes; give it room.
export const maxDuration = 60;

/** POST /api/sync/steam — fast library + playtime sync. */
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

  // Mark as syncing (best-effort).
  const admin = createAdminClient();
  await admin
    .from("platform_accounts")
    .update({ sync_status: "syncing" })
    .eq("id", account.id);

  try {
    const result = await syncLibrary(user.id, account.platform_user_id);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    await admin
      .from("platform_accounts")
      .update({ sync_status: "error" })
      .eq("id", account.id);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sync failed." },
      { status: 500 }
    );
  }
}
