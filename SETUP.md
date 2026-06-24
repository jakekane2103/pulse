# Pulse — Setup Guide

This gets Pulse running with **real data** locally. Phase 1 covers the Unified
Gaming Profile: sign in, link your Steam account, and see your library,
playtime and achievements.

You need two free accounts: **Supabase** (database + auth) and a **Steam Web API
key**. Takes about 10 minutes.

---

## 1. Install dependencies

```bash
npm install
```

## 2. Create a Supabase project

1. Go to <https://supabase.com> → sign in → **New project**.
2. Pick a name (e.g. `pulse`), a database password (save it), and a region.
3. Wait ~2 minutes for it to provision.

### Get your keys

In the project: **Settings → API**. You need three values:

| Env var | Where |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | "Project URL" |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | "Project API keys" → `anon` / `public` |
| `SUPABASE_SERVICE_ROLE_KEY` | "Project API keys" → `service_role` (keep secret!) |

### Run the database migration

1. In Supabase, open **SQL Editor → New query**.
2. Copy the entire contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
3. Paste and click **Run**. This creates all tables, row-level-security
   policies and the signup trigger.

### Configure auth redirect URLs

In **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** add `http://localhost:3000/auth/callback`

(When you deploy, add your production URL + `/auth/callback` here too.)

## 3. Get a Steam Web API key

1. Go to <https://steamcommunity.com/dev/apikey> (sign in with Steam).
2. Enter a domain — `localhost` is fine for development.
3. Copy the key → that's `STEAM_API_KEY`.

> **Make your Steam profile public.** For Pulse to read your games and
> achievements, set **Steam → Profile → Edit Profile → Privacy Settings → Game
> details = Public**.

## 4. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

```ini
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
STEAM_API_KEY=XXXXXXXXXXXXXXXX
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 5. Run it

```bash
npm run dev
```

Open <http://localhost:3000>:

1. Click **Get started** → enter your email → click the magic link in your inbox.
2. You'll land on the dashboard → click **Connect Steam** → sign in via Steam.
3. Click **Sync now**. Your library imports immediately; achievements sync in
   batches with a progress bar.
4. Explore your library, click any game to see achievements and rarity.

---

## Deploying to Vercel

1. Push this repo to GitHub.
2. In <https://vercel.com> → **New Project** → import the repo.
3. Add the same environment variables (**Settings → Environment Variables**).
   Set `NEXT_PUBLIC_SITE_URL` to your Vercel URL (e.g.
   `https://pulse.vercel.app`).
4. In Supabase **Authentication → URL Configuration**, add your Vercel URL and
   `<vercel-url>/auth/callback` to the redirect list.
5. Update your Steam API key domain if needed.
6. Deploy.

---

## Troubleshooting

- **Dashboard says "add your keys":** `.env.local` is missing/placeholder
  values, or you didn't restart `npm run dev` after editing it.
- **Steam linked but no games import:** your Steam game details are private —
  set them to public (see step 3) and re-sync.
- **Achievements show 0:** some games have no achievements; others need the
  achievement-sync pass to finish (watch the progress bar).
- **Magic link doesn't arrive:** check spam; confirm the redirect URL is added
  in Supabase auth settings.
