"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { env, isSupabaseConfigured } from "@/lib/env";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Mail, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      toast.error(
        "Supabase isn't configured yet. Add your keys to .env.local (see SETUP.md)."
      );
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${env.siteUrl}/auth/callback`,
        },
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send link");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-gradient opacity-15 blur-[120px]" />

      <Link
        href="/"
        className="absolute left-4 top-4 flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground sm:left-6 sm:top-6"
      >
        <ArrowLeft className="h-4 w-4" /> Home
      </Link>

      <div className="mb-8">
        <Logo href={null} className="scale-125" />
      </div>

      <Card className="w-full max-w-sm p-6">
        {sent ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-primary" />
            <h1 className="text-lg font-semibold">Check your inbox</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              We sent a magic sign-in link to{" "}
              <span className="font-medium text-foreground">{email}</span>.
            </p>
            <Button
              variant="ghost"
              className="mt-4"
              onClick={() => setSent(false)}
            >
              Use a different email
            </Button>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-semibold tracking-tight">
              Sign in to Pulse
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              We&apos;ll email you a magic link — no password needed.
            </p>

            {!isSupabaseConfigured && (
              <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                Supabase isn&apos;t configured. Add your keys to{" "}
                <code>.env.local</code> (see <code>SETUP.md</code>) to enable
                sign-in.
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <Input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-gradient text-white"
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="mr-2 h-4 w-4" />
                )}
                Send magic link
              </Button>
            </form>
          </>
        )}
      </Card>

      <p className="mt-6 max-w-sm text-center text-xs text-muted-foreground">
        After signing in, you&apos;ll link your Steam account to import your
        library.
      </p>
    </div>
  );
}
