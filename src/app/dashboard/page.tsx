import { redirect } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { StatCard } from "@/components/stat-card";
import { GameCard } from "@/components/game-card";
import { LibraryGrid } from "@/components/library-grid";
import { SyncControls } from "@/components/sync-controls";
import { ConnectSteamButton } from "@/components/connect-steam-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUser, getSteamAccount } from "@/lib/auth";
import { getDashboardData } from "@/lib/db/queries";
import { isSupabaseConfigured } from "@/lib/env";
import { hoursOnly, formatPercent, relativeDate } from "@/lib/format";
import {
  Gamepad2,
  Clock,
  Trophy,
  Target,
  Sparkles,
} from "lucide-react";

export default async function DashboardPage() {
  if (!isSupabaseConfigured) return <NotConfigured />;

  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");

  const account = await getSteamAccount(user.id);
  if (!account) return <ConnectPrompt />;

  const { stats, recentlyPlayed, library } = await getDashboardData(user.id);

  if (library.length === 0) return <FirstSync syncedAt={account.last_synced_at} />;

  const achievementsRemaining =
    stats.gamesWithStats - stats.achievementsSyncedGames;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        {/* Profile header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 ring-2 ring-primary/40">
              <AvatarImage src={account.avatar_url ?? undefined} />
              <AvatarFallback className="bg-secondary text-lg">
                {(account.platform_username ?? "P").slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {account.platform_username ?? "Your library"}
              </h1>
              <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary" className="gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                  Steam linked
                </Badge>
                <span>Last synced {relativeDate(account.last_synced_at)}</span>
              </div>
            </div>
          </div>
          <SyncControls variant="outline" label="Re-sync" />
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Games"
            value={stats.totalGames.toLocaleString()}
            sub={`${stats.playedGames} played`}
            icon={Gamepad2}
          />
          <StatCard
            label="Hours played"
            value={hoursOnly(stats.totalPlaytimeMinutes)}
            sub="across your library"
            icon={Clock}
          />
          <StatCard
            label="Completion"
            value={
              stats.achievementsTotal > 0
                ? formatPercent(stats.completionPercent)
                : "—"
            }
            sub={
              stats.achievementsTotal > 0
                ? `${stats.achievementsUnlocked.toLocaleString()} / ${stats.achievementsTotal.toLocaleString()} achievements`
                : "sync achievements to see"
            }
            icon={Target}
          />
          <StatCard
            label="Achievements"
            value={stats.achievementsUnlocked.toLocaleString()}
            sub="unlocked"
            icon={Trophy}
          />
        </div>

        {/* Achievement sync nudge */}
        {achievementsRemaining > 0 && (
          <Card className="mt-4 flex flex-col items-start gap-3 border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">
                  {achievementsRemaining} games still need achievement data
                </p>
                <p className="text-xs text-muted-foreground">
                  Sync to unlock completion %, rarity and roadmaps.
                </p>
              </div>
            </div>
            <SyncControls variant="default" label="Sync achievements" />
          </Card>
        )}

        {/* Recently played */}
        {recentlyPlayed.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-lg font-semibold tracking-tight">
              Recently played
            </h2>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {recentlyPlayed.map((entry) => (
                <GameCard key={entry.game_app_id} entry={entry} />
              ))}
            </div>
          </section>
        )}

        {/* Full library */}
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-semibold tracking-tight">
            Your library
          </h2>
          <LibraryGrid library={library} />
        </section>
      </main>
    </>
  );
}

/* ---------------------------------------------------------------- states */

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        {children}
      </main>
    </>
  );
}

function ConnectPrompt() {
  return (
    <Shell>
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
        <Gamepad2 className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">
        Connect your Steam account
      </h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        Link Steam to import your library, playtime and achievements. We use
        Steam&apos;s official sign-in — Pulse never sees your password.
      </p>
      <div className="mt-6">
        <ConnectSteamButton size="lg" />
      </div>
    </Shell>
  );
}

function FirstSync({ syncedAt }: { syncedAt: string | null }) {
  return (
    <Shell>
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
        <Sparkles className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">
        Let&apos;s import your games
      </h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        Your Steam account is linked
        {syncedAt ? "" : " but we haven't synced yet"}. Run a sync to pull in
        your library and achievements.
      </p>
      <div className="mt-6">
        <SyncControls label="Sync now" />
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        If nothing imports, make sure your Steam{" "}
        <Link
          href="https://steamcommunity.com/my/edit/settings"
          className="underline"
        >
          game details are set to public
        </Link>
        .
      </p>
    </Shell>
  );
}

function NotConfigured() {
  return (
    <Shell>
      <h1 className="text-2xl font-semibold tracking-tight">
        Almost there — add your keys
      </h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        The dashboard needs Supabase and Steam credentials to load real data.
        Copy <code>.env.local.example</code> to <code>.env.local</code>, fill in
        your keys, then restart the dev server. See <code>SETUP.md</code> for a
        step-by-step guide.
      </p>
    </Shell>
  );
}
