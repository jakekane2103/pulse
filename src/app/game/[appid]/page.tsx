import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { AchievementRow } from "@/components/achievement-row";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { getUser } from "@/lib/auth";
import { getGameDetail } from "@/lib/db/queries";
import { isSupabaseConfigured } from "@/lib/env";
import { formatPlaytime, formatPercent, relativeDate } from "@/lib/format";
import { ArrowLeft, Clock, Trophy, Calendar } from "lucide-react";

export default async function GamePage({
  params,
}: {
  params: Promise<{ appid: string }>;
}) {
  if (!isSupabaseConfigured) redirect("/dashboard");

  const { appid } = await params;
  const appId = Number(appid);
  if (!Number.isFinite(appId)) notFound();

  const user = await getUser();
  if (!user) redirect("/login");

  const { entry, game, achievements } = await getGameDetail(user.id, appId);
  if (!game) notFound();

  const unlocked = achievements.filter((a) => a.unlocked).length;
  const total = achievements.length;
  const completion = total > 0 ? (unlocked / total) * 100 : null;

  return (
    <>
      <SiteHeader />

      {/* Hero banner. Prefer Steam's wide cinematic key art (library_hero),
          falling back to the smaller header image for games that lack it.
          Using stacked CSS backgrounds means a 404 on the first simply reveals
          the second underneath — no broken-image icon. */}
      <div
        className="relative h-64 w-full overflow-hidden bg-secondary sm:h-80"
        style={{
          backgroundImage: `url(https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_hero.jpg), url(${game.header_image ?? ""})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />
      </div>

      <main className="mx-auto -mt-24 w-full max-w-5xl px-4 sm:px-6">
        <Link
          href="/dashboard"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to library
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={game.capsule_image ?? game.header_image ?? ""}
            alt={game.name}
            className="h-48 w-32 shrink-0 rounded-xl border border-border/60 object-cover shadow-xl"
          />
          <div className="pb-1">
            <h1 className="text-3xl font-bold tracking-tight">{game.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {entry && (
                <Badge variant="secondary" className="gap-1">
                  <Clock className="h-3 w-3" />
                  {formatPlaytime(entry.playtime_minutes)} played
                </Badge>
              )}
              {entry?.last_played_at && (
                <Badge variant="secondary" className="gap-1">
                  <Calendar className="h-3 w-3" />
                  Last played {relativeDate(entry.last_played_at)}
                </Badge>
              )}
              {completion !== null && (
                <Badge variant="secondary" className="gap-1">
                  <Trophy className="h-3 w-3" />
                  {formatPercent(completion)} complete
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Completion bar */}
        {completion !== null && (
          <Card className="mt-6 p-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium">Achievement completion</span>
              <span className="text-muted-foreground">
                {unlocked} / {total}
              </span>
            </div>
            <Progress value={completion} className="h-2" />
          </Card>
        )}

        {/* Achievements */}
        <section className="mb-16 mt-8">
          <h2 className="mb-3 text-lg font-semibold tracking-tight">
            Achievements
          </h2>
          {total === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              {entry?.achievements_synced_at
                ? "This game has no achievements."
                : "Achievements haven't been synced for this game yet. Run an achievement sync from your dashboard."}
            </Card>
          ) : (
            <div className="space-y-2">
              {achievements.map((a) => (
                <AchievementRow key={a.api_name} achievement={a} />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
