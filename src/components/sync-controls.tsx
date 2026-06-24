"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { RefreshCw, Loader2 } from "lucide-react";

type Phase = "idle" | "library" | "achievements" | "done";

export function SyncControls({
  variant = "default",
  label = "Sync Steam library",
}: {
  variant?: "default" | "outline" | "secondary";
  label?: string;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState<{ done: number; total: number }>({
    done: 0,
    total: 0,
  });

  const busy = phase === "library" || phase === "achievements";

  async function run() {
    try {
      setPhase("library");
      const libRes = await fetch("/api/sync/steam", { method: "POST" });
      const lib = await libRes.json();
      if (!libRes.ok) throw new Error(lib.error ?? "Library sync failed");

      toast.success(`Synced ${lib.games} games. Fetching achievements…`);

      // Loop achievement batches until none remain. We deliberately do NOT
      // refresh the router here: on a first sync that would swap the
      // "first sync" screen for the populated dashboard and unmount this
      // component mid-loop, aborting the achievement fetch. We refresh once at
      // the very end instead, so this component stays mounted throughout.
      setPhase("achievements");
      let remaining = Infinity;
      let total = 0;
      let safety = 200; // hard cap on iterations
      while (remaining > 0 && safety-- > 0) {
        const res = await fetch("/api/sync/achievements", { method: "POST" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Achievement sync failed");
        remaining = data.remaining;
        total = Math.max(total, remaining + data.processed);
        setProgress({ done: total - remaining, total });
        if (data.processed === 0) break;
      }

      setPhase("done");
      toast.success("All caught up! Your profile is up to date.");
      router.refresh();
    } catch (err) {
      setPhase("idle");
      toast.error(err instanceof Error ? err.message : "Sync failed");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        onClick={run}
        disabled={busy}
        variant={variant}
        className={variant === "default" ? "bg-brand-gradient text-white" : ""}
      >
        {busy ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw className="mr-2 h-4 w-4" />
        )}
        {phase === "library"
          ? "Syncing library…"
          : phase === "achievements"
            ? "Syncing achievements…"
            : label}
      </Button>

      {phase === "achievements" && progress.total > 0 && (
        <div className="space-y-1">
          <Progress
            value={(progress.done / progress.total) * 100}
            className="h-1.5"
          />
          <p className="text-xs text-muted-foreground">
            Achievements: {progress.done} / {progress.total} games
          </p>
        </div>
      )}
    </div>
  );
}
