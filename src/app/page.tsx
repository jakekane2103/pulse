import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Gamepad2,
  Sparkles,
  Trophy,
  Users,
  Bot,
  Compass,
  BookOpen,
  BarChart3,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: Gamepad2,
    title: "Unified Gaming Profile",
    desc: "Link Steam (Epic, Xbox, PlayStation & GOG coming next) into one combined library with playtime, achievements and a gaming history timeline.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Recommendations",
    desc: "Suggestions based on how you actually play — hidden gems, backlog priorities and what to play next.",
  },
  {
    icon: Trophy,
    title: "Achievement & Completion Hub",
    desc: "Track completion %, achievement rarity and roadmaps. Spot missable trophies before it's too late.",
  },
  {
    icon: Users,
    title: "Community & Social",
    desc: "Profiles, friends, reviews, shared lists and game-specific communities. Letterboxd meets Reddit for games.",
  },
  {
    icon: Bot,
    title: "AI Gaming Assistant",
    desc: "Chat with an assistant that knows your library, achievements and history. “Which game can I finish this weekend?”",
  },
  {
    icon: Compass,
    title: "Discovery Platform",
    desc: "Trending titles, upcoming releases and a personalized feed tuned to your taste.",
  },
  {
    icon: BookOpen,
    title: "Guides & Knowledge Base",
    desc: "Community guides plus AI-generated summaries, build recommendations and patch-note digests.",
  },
  {
    icon: BarChart3,
    title: "Gaming Wrapped",
    desc: "Your year in games — genre evolution, milestones and shareable infographics. Like Spotify Wrapped.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-10rem] h-[28rem] w-[60rem] -translate-x-1/2 rounded-full bg-brand-gradient opacity-20 blur-[120px]" />
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 sm:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
              <span className="inline-block h-2 w-2 rounded-full bg-brand-gradient" />
              Now syncing real Steam libraries
            </div>
            <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
              Your gaming life,{" "}
              <span className="text-gradient">unified</span>.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground">
              Pulse brings every game you own, every hour you&apos;ve played and
              every achievement into one beautiful profile — then uses AI to tell
              you what to play next. Spotify for games, with a brain.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                nativeButton={false}
                className="bg-brand-gradient text-white"
                render={<Link href="/login" />}
              >
                Connect your Steam <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<Link href="#features" />}
              >
                Explore features
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Free to start. No game purchases required.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Everything a gamer tracks, in one place
          </h2>
          <p className="mt-2 text-muted-foreground">
            Eight pillars, one profile. Here&apos;s what Pulse is building.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-medium">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="glow-brand relative overflow-hidden rounded-3xl border border-border/60 bg-card p-10 text-center sm:p-16">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            See your gaming life in a new light.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Link your Steam account and watch your library, playtime and
            achievements come together in seconds.
          </p>
          <Button
            size="lg"
            nativeButton={false}
            className="mt-6 bg-brand-gradient text-white"
            render={<Link href="/login" />}
          >
            Get started — it&apos;s free <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        <p>Pulse — built for gamers. Phase 1: Unified Profile + Library.</p>
      </footer>
    </>
  );
}
