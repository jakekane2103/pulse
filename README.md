# Pulse 🎮

**Your gaming life, unified.** Pulse is a gaming platform that brings every
game you own, every hour you've played, and every achievement into one
beautiful profile — then layers AI, social features, and analytics on top.
Think *Spotify Wrapped + Letterboxd + Reddit + an achievement tracker + an AI
assistant*, for gamers.

## Vision (8 pillars)

1. **Unified Gaming Profile** — link Steam, Epic, Xbox, PlayStation, GOG; combined library, playtime, achievements, timeline, stats.
2. **AI-Powered Recommendations** — what to play next, hidden gems, backlog prioritization, taste-matched new releases.
3. **Achievement & Completion Hub** — completion %, roadmaps, rarity, missable warnings, completionist leaderboards.
4. **Community & Social** — profiles, friends, follows, reviews, lists, game communities, guilds.
5. **AI Gaming Assistant** — chat that knows your library, achievements and history.
6. **Discovery Platform** — trending, upcoming, personalized feed, comparisons.
7. **Guides & Knowledge Base** — community + AI-generated guides, builds, patch-note summaries.
8. **Annual Reports & Analytics** — Gaming Wrapped, monthly reports, shareable infographics.

## Status

🟢 **Phase 1 — Unified Gaming Profile + Library (Steam)** is built:

- Email magic-link auth (Supabase)
- Steam account linking via Steam OpenID
- Library + playtime sync, batched achievement sync (with progress)
- Dashboard: stats, recently played, searchable/sortable library grid
- Per-game page: achievements with unlock state, rarity and completion %

The other 7 pillars are on the roadmap (see [the plan](#roadmap)).

## Tech stack

- **Next.js 16** (App Router, TypeScript) + **React 19**
- **Tailwind CSS v4** + **shadcn/ui** (Base UI primitives)
- **Supabase** — Postgres, Auth, Row Level Security
- **Steam Web API** — first real data source
- **Anthropic Claude** — AI assistant (later phase)
- Deploys to **Vercel**

## Getting started

See **[SETUP.md](SETUP.md)** for the full walkthrough (Supabase project, Steam
API key, env vars, running the migration). Short version:

```bash
npm install
cp .env.local.example .env.local   # then fill in your keys
npm run dev
```

Open <http://localhost:3000>.

## Project structure

```
src/
  app/                 # routes: landing, login, dashboard, game/[appid], settings
    api/               # auth (steam openid), sync (library + achievements)
    auth/              # supabase magic-link callback + signout
  components/          # UI: site header, game card, stat card, sync controls, …
    ui/                # shadcn/Base UI primitives
  lib/
    supabase/          # server + browser clients, typed schema, session proxy
    steam/             # Steam Web API wrapper, OpenID, sync logic
    db/                # typed query helpers (dashboard, game detail)
supabase/
  migrations/          # SQL schema + RLS (run in Supabase SQL editor)
```

## Roadmap

Phases 2–8 build the AI assistant, achievement hub, social/community layer,
discovery, guides and Gaming Wrapped on top of this foundation, plus additional
platform connectors (GOG, Xbox, PlayStation, Epic) as reliable APIs allow.
