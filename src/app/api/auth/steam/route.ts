import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  buildSteamLoginUrl,
  steamRealm,
  steamReturnTo,
} from "@/lib/steam/openid";

/**
 * Starts Steam OpenID sign-in. The user must be logged into Pulse first so we
 * know which account to attach the Steam link to.
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login?next=/settings", request.url));
  }

  return NextResponse.redirect(
    buildSteamLoginUrl(steamReturnTo(), steamRealm())
  );
}
