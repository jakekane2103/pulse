import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env, requireServiceRoleKey } from "@/lib/env";
import type { Database } from "@/lib/supabase/types";

/**
 * Supabase client for Server Components, Route Handlers and Server Actions.
 * Reads/writes the session cookie so auth persists across requests.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where cookies can't be set.
          // The middleware refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}

/**
 * Admin client using the service role key. Bypasses Row Level Security.
 * SERVER ONLY — never import into Client Components. Use for trusted
 * server-side writes (e.g. syncing a user's Steam library).
 */
export function createAdminClient() {
  return createServerClient<Database>(
    env.supabaseUrl,
    requireServiceRoleKey(),
    {
      cookies: { getAll: () => [], setAll: () => {} },
      auth: { persistSession: false, autoRefreshToken: false },
    }
  );
}
