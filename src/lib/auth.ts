import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { PlatformAccountRow } from "@/lib/supabase/types";

/** The signed-in user, or null. */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** The user's linked Steam account row, or null. */
export async function getSteamAccount(
  userId: string
): Promise<PlatformAccountRow | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("platform_accounts")
    .select("*")
    .eq("user_id", userId)
    .eq("platform", "steam")
    .maybeSingle();
  return data;
}
