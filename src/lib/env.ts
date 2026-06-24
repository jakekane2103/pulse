/**
 * Centralised environment access with helpful errors.
 * Use `isSupabaseConfigured` / `isSteamConfigured` to gate features so the
 * app still builds and renders with placeholder values during setup.
 */

const PLACEHOLDER_HINTS = ["placeholder", "your-", "your_"];

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const v = value.toLowerCase();
  return PLACEHOLDER_HINTS.some((h) => v.includes(h));
}

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  steamApiKey: process.env.STEAM_API_KEY ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? "",
};

export const isSupabaseConfigured =
  !isPlaceholder(env.supabaseUrl) && !isPlaceholder(env.supabaseAnonKey);

export const isSteamConfigured = !isPlaceholder(env.steamApiKey);

export function requireSteamKey(): string {
  if (!isSteamConfigured) {
    throw new Error(
      "STEAM_API_KEY is not configured. Add it to .env.local (see SETUP.md)."
    );
  }
  return env.steamApiKey;
}

export function requireServiceRoleKey(): string {
  if (isPlaceholder(env.supabaseServiceRoleKey)) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not configured. Add it to .env.local (see SETUP.md)."
    );
  }
  return env.supabaseServiceRoleKey;
}
