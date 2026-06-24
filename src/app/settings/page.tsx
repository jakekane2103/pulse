import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SyncControls } from "@/components/sync-controls";
import { ConnectSteamButton } from "@/components/connect-steam-button";
import { getUser, getSteamAccount } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { relativeDate } from "@/lib/format";
import { Gamepad2, Lock } from "lucide-react";

const PLATFORMS = [
  { key: "epic", name: "Epic Games" },
  { key: "xbox", name: "Xbox" },
  { key: "psn", name: "PlayStation" },
  { key: "gog", name: "GOG" },
];

export default async function SettingsPage() {
  if (!isSupabaseConfigured) redirect("/dashboard");

  const user = await getUser();
  if (!user) redirect("/login?next=/settings");

  const steam = await getSteamAccount(user.id);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your linked gaming accounts.
        </p>

        <h2 className="mb-3 mt-8 text-sm font-medium text-muted-foreground">
          Connected accounts
        </h2>

        {/* Steam */}
        <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-11 w-11">
              <AvatarImage src={steam?.avatar_url ?? undefined} />
              <AvatarFallback className="bg-[#1b2838] text-white">
                <Gamepad2 className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">Steam</p>
              {steam ? (
                <p className="text-sm text-muted-foreground">
                  {steam.platform_username ?? steam.platform_user_id} · synced{" "}
                  {relativeDate(steam.last_synced_at)}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">Not connected</p>
              )}
            </div>
          </div>
          {steam ? (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                Linked
              </Badge>
              <SyncControls variant="outline" label="Re-sync" />
            </div>
          ) : (
            <ConnectSteamButton />
          )}
        </Card>

        {/* Coming-soon platforms */}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {PLATFORMS.map((p) => (
            <Card
              key={p.key}
              className="flex items-center justify-between p-4 opacity-70"
            >
              <span className="font-medium">{p.name}</span>
              <Badge variant="outline" className="gap-1 text-muted-foreground">
                <Lock className="h-3 w-3" /> Soon
              </Badge>
            </Card>
          ))}
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Steam offers a complete public API, so it&apos;s first. Other
          platforms have limited or no public APIs and will be added as reliable
          connectors become available.
        </p>
      </main>
    </>
  );
}
