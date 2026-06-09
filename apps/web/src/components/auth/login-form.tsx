"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/misc";

export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [status, setStatus] = useState<{ type: "error" | "info"; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setStatus({ type: "error", msg: error.message });
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  async function handleMagic(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setLoading(false);
    setStatus(
      error
        ? { type: "error", msg: error.message }
        : { type: "info", msg: "Check your inbox for a magic link." },
    );
  }

  async function handleDiscord() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
  }

  return (
    <Card className="glow">
      <CardHeader>
        <CardTitle className="text-center text-xl">Welcome back</CardTitle>
        <p className="text-center text-sm text-muted-foreground">
          Sign in to manage your Rust Console servers
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
            Demo mode — Supabase isn&apos;t connected yet. You can still explore the full dashboard.
            <Link href="/dashboard" className="ml-1 font-semibold underline">
              Enter demo →
            </Link>
          </div>
        )}

        <Button onClick={handleDiscord} variant="rust" className="w-full" disabled={!configured}>
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
            <path d="M20.317 4.369A19.79 19.79 0 0016.558 3c-.2.36-.43.84-.59 1.22a18.27 18.27 0 00-5.93 0A12.6 12.6 0 009.44 3 19.79 19.79 0 005.68 4.37C2.6 8.98 1.78 13.47 2.2 17.9a19.9 19.9 0 006.05 3.06c.49-.67.92-1.38 1.29-2.13-.71-.27-1.39-.6-2.03-.99.17-.13.34-.26.5-.4a14.2 14.2 0 0012.18 0c.16.14.33.27.5.4-.64.39-1.32.72-2.03.99.37.75.8 1.46 1.29 2.13a19.9 19.9 0 006.05-3.06c.5-5.18-.84-9.63-3.48-13.53zM9.55 15.33c-1.18 0-2.15-1.08-2.15-2.41 0-1.33.95-2.42 2.15-2.42 1.2 0 2.17 1.09 2.15 2.42 0 1.33-.95 2.41-2.15 2.41zm4.9 0c-1.18 0-2.15-1.08-2.15-2.41 0-1.33.95-2.42 2.15-2.42 1.2 0 2.17 1.09 2.15 2.42 0 1.33-.95 2.41-2.15 2.41z" />
          </svg>
          Continue with Discord
        </Button>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">or</span>
          <Separator className="flex-1" />
        </div>

        <form onSubmit={mode === "password" ? handlePassword : handleMagic} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourserver.gg"
            />
          </div>
          {mode === "password" && (
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          )}

          {status && (
            <p className={status.type === "error" ? "text-sm text-red-400" : "text-sm text-toxic-400"}>
              {status.msg}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={loading || !configured}>
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : mode === "password" ? (
              "Sign in"
            ) : (
              <>
                <Mail className="size-4" /> Email me a magic link
              </>
            )}
          </Button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "password" ? "magic" : "password")}
          className="w-full text-center text-xs text-muted-foreground hover:text-foreground"
        >
          {mode === "password" ? "Use a magic link instead" : "Use a password instead"}
        </button>
      </CardContent>
    </Card>
  );
}
