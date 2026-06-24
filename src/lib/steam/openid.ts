/**
 * Minimal Steam OpenID 2.0 helper.
 * Steam doesn't support OAuth — it uses OpenID 2.0 with identifier_select.
 * Flow: redirect the user to Steam, Steam redirects back with openid.* params,
 * we verify them by asking Steam (mode=check_authentication).
 */
import "server-only";
import { env } from "@/lib/env";

const STEAM_OPENID = "https://steamcommunity.com/openid/login";

/** Build the URL to send the user to Steam for sign-in. */
export function buildSteamLoginUrl(returnTo: string, realm: string): string {
  const params = new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "checkid_setup",
    "openid.return_to": returnTo,
    "openid.realm": realm,
    "openid.identity":
      "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id":
      "http://specs.openid.net/auth/2.0/identifier_select",
  });
  return `${STEAM_OPENID}?${params.toString()}`;
}

const CLAIMED_ID_RE =
  /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/;

/**
 * Verify the OpenID response Steam sent back to our callback. Returns the
 * SteamID64 on success, or null if verification fails.
 */
export async function verifySteamCallback(
  query: URLSearchParams
): Promise<string | null> {
  const claimedId = query.get("openid.claimed_id");
  if (!claimedId) return null;

  const match = claimedId.match(CLAIMED_ID_RE);
  if (!match) return null;
  const steamId = match[1];

  // Echo every openid.* param back to Steam, switching mode to verify.
  const verifyParams = new URLSearchParams();
  for (const [key, value] of query.entries()) {
    if (key.startsWith("openid.")) verifyParams.set(key, value);
  }
  verifyParams.set("openid.mode", "check_authentication");

  const res = await fetch(STEAM_OPENID, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: verifyParams.toString(),
    cache: "no-store",
  });
  const text = await res.text();

  return /is_valid\s*:\s*true/.test(text) ? steamId : null;
}

export const steamReturnTo = () => `${env.siteUrl}/api/auth/steam/callback`;
export const steamRealm = () => env.siteUrl;
