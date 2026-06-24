import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { verifySteamCallback } from "@/lib/steam/openid";
import { getPlayerSummary } from "@/lib/steam";

/**
 * Steam OpenID callback. Verifies the response, then stores the resolved
 * SteamID64 against the signed-in user and kicks off a first sync.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const steamId = await verifySteamCallback(url.searchParams);
  if (!steamId) {
    return NextResponse.redirect(
      new URL("/settings?error=steam_verify", request.url)
    );
  }

  // Pull profile name/avatar for a nicer linked-account display.
  let personaName: string | null = null;
  let avatar: string | null = null;
  try {
    const summary = await getPlayerSummary(steamId);
    personaName = summary?.personaname ?? null;
    avatar = summary?.avatarfull ?? null;
  } catch {
    // Non-fatal — linking still succeeds without the summary.
  }

  const { error } = await supabase.from("platform_accounts").upsert(
    {
      user_id: user.id,
      platform: "steam",
      platform_user_id: steamId,
      platform_username: personaName,
      avatar_url: avatar,
      sync_status: "idle",
    },
    { onConflict: "user_id,platform" }
  );

  if (error) {
    return NextResponse.redirect(
      new URL("/settings?error=link_failed", request.url)
    );
  }

  // Send the user to the dashboard; it will offer to run the first sync.
  return NextResponse.redirect(new URL("/dashboard?linked=steam", request.url));
}
