import Link from "next/link";
import {
  Activity,
  BarChart3,
  Boxes,
  Bot,
  Crown,
  Gauge,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Swords,
  Timer,
  Users,
  Wand2,
  Zap,
} from "lucide-react";
import { PRESETS, diffFromVanilla } from "@rustforge/shared";
import { SiteNav } from "@/components/site/nav";
import { Logo } from "@/components/site/logo";
import { WaitlistForm } from "@/components/marketing/waitlist-form";
import { PopChart } from "@/components/charts/pop-chart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { demoPopulation } from "@/lib/mock";

const BOT_FEATURES = [
  { icon: Swords, title: "Killfeed & raid alerts", body: "Live kills, raid pings, and join/leave notifications relayed straight to Discord." },
  { icon: Crown, title: "Kits & VIP system", body: "Role-linked kits, timed boosts, and battle-pass tiers that reward your supporters." },
  { icon: Boxes, title: "Shops & economy", body: "Custom shop and economy commands so players can grind, trade, and spend." },
  { icon: Timer, title: "Presets & scheduler", body: "Boot command presets and scheduled events — fast night, recycler rates, raid hours." },
  { icon: Users, title: "Player linking", body: "Connect Discord identities to in-game gamertags for kits, roles, and moderation." },
  { icon: ShieldCheck, title: "Moderation & clans", body: "Auto-rules, bans, and clan tools to keep your community healthy." },
];

const DASH_FEATURES = [
  { icon: Activity, title: "Live server overview", body: "Pop, status, and uptime at a glance across every server you run." },
  { icon: BarChart3, title: "Retention analytics", body: "Peak-hour heatmaps and new-vs-returning graphs so you grow on purpose." },
  { icon: Wand2, title: "Visual config panels", body: "Drag-and-drop kit builder, rule presets, and an event scheduler — no console required." },
  { icon: Zap, title: "One-click presets", body: "Apply curated configs like APOTRA Low-Pop Growth in a single click." },
  { icon: Gauge, title: "Command generator", body: "Copy-paste correct RCON / G-Portal commands for any setting." },
  { icon: Sparkles, title: "AI suggestions", body: "“Suggest settings for low pop this wipe” — tuned recommendations from your data." },
];

export default function LandingPage() {
  const pop = demoPopulation().map((p) => ({
    label: `${new Date(p.timestamp).getUTCHours()}:00`,
    players: p.players,
  }));
  const featured = PRESETS.slice(0, 3);

  return (
    <div className="min-h-screen">
      <SiteNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 rusty-grid opacity-40" />
        <div className="container relative grid gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div className="flex flex-col justify-center">
            <Badge variant="success" className="mb-5 w-fit gap-1">
              <Sparkles className="size-3" /> Built for Rust Console Edition
            </Badge>
            <h1 className="text-balance text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Run a <span className="text-gradient">thriving</span> low-pop Rust server.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              RustForge is the Discord bot + web dashboard that makes small community servers feel
              alive. One-click presets, drag-and-drop kits, VIP systems, and retention analytics —
              all tuned for Rust Console admins who aren&apos;t coders.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/dashboard">
                  <Gauge /> Explore the dashboard
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#demo">
                  <Bot /> See it in action
                </a>
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Zap className="size-4 text-toxic-400" /> Setup in minutes</span>
              <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-toxic-400" /> RCON secured</span>
            </div>
          </div>

          <div className="relative">
            <Card className="glow overflow-hidden">
              <CardHeader className="flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">APOTRA | 2x | Low-Pop Friendly</CardTitle>
                  <p className="text-xs text-muted-foreground">G-Portal EU · Live</p>
                </div>
                <Badge variant="success" className="gap-1">
                  <span className="size-2 animate-pulse-glow rounded-full bg-toxic-400" /> 14 / 50 online
                </Badge>
              </CardHeader>
              <CardContent>
                <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
                  Population — last 24h
                </p>
                <PopChart data={pop} height={200} />
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <Stat label="Peak today" value="31" />
                  <Stat label="D1 retention" value="42%" />
                  <Stat label="Next wipe" value="3d" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Bot features */}
      <section id="features" className="border-t border-border/60 py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Discord bot"
            title="Everything your community runs on, in one bot"
            subtitle="Connect via RCON and let RustForge handle the busywork so you can focus on the players."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BOT_FEATURES.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard features */}
      <section className="border-t border-border/60 bg-card/30 py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Web dashboard"
            title="Manage every server without touching a console"
            subtitle="A clean, mobile-friendly control panel designed for non-technical admins."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DASH_FEATURES.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* Presets */}
      <section id="presets" className="border-t border-border/60 py-20">
        <div className="container">
          <SectionHeading
            eyebrow="Preset library"
            title="One-click configs, tuned by the community"
            subtitle="Apply battle-tested settings instantly — or fork them into your own."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {featured.map((p) => (
              <Card key={p.slug} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="rust" className="capitalize">{p.category.replace("-", " ")}</Badge>
                    {p.proOnly && <Badge variant="warn">Pro</Badge>}
                  </div>
                  <CardTitle className="mt-3">{p.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{p.tagline}</p>
                </CardHeader>
                <CardContent className="mt-auto">
                  <div className="flex flex-wrap gap-1.5">
                    {diffFromVanilla(p.settings).slice(0, 4).map((d) => (
                      <Badge key={d} variant="secondary" className="text-[11px]">{d}</Badge>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Best for {p.recommendedPop.min}–{p.recommendedPop.max} players
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button asChild variant="outline">
              <Link href="/dashboard/presets">Browse all {PRESETS.length} presets</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className="border-t border-border/60 bg-card/30 py-20">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Live demo"
              title="See your server the way RustForge does"
              subtitle="Pop trends, retention, and a green-light status board — updated in real time once you connect RCON."
            />
            <ul className="mt-8 space-y-3 text-sm">
              {[
                "Spot your real peak hours and schedule events around them",
                "Catch churn early with D1/D7/D30 retention",
                "Apply a growth preset before the next wipe in one click",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-toxic-500/15 text-toxic-400">
                    <Megaphone className="size-3" />
                  </span>
                  <span className="text-muted-foreground">{t}</span>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8">
              <Link href="/dashboard">Open the demo dashboard</Link>
            </Button>
          </div>
          <Card className="glow">
            <CardHeader>
              <CardTitle className="text-base">Population — last 24h</CardTitle>
            </CardHeader>
            <CardContent>
              <PopChart data={pop} height={260} />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Pricing */}
      <Pricing />

      {/* Waitlist */}
      <section className="border-t border-border/60 py-20">
        <div className="container max-w-3xl text-center">
          <SectionHeading
            eyebrow="Early access"
            title="Get RustForge before your next wipe"
            subtitle="Low-pop community servers get invited first. Drop your email and we'll bring you in."
          />
          <div className="mx-auto mt-8 max-w-2xl text-left">
            <WaitlistForm />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/40 p-3">
      <div className="text-xl font-bold text-foreground">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <p className="text-sm font-semibold uppercase tracking-widest text-toxic-400">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <Card className="transition-colors hover:border-toxic-500/40">
      <CardContent className="pt-6">
        <div className="mb-4 grid size-10 place-items-center rounded-lg bg-toxic-500/10 text-toxic-400">
          <Icon className="size-5" />
        </div>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      </CardContent>
    </Card>
  );
}

const TIERS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    blurb: "Everything a single low-pop server needs to get started.",
    features: ["1 server", "Killfeed & alerts", "Core kits & presets", "7-day analytics"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/mo",
    blurb: "For admins running serious communities.",
    features: [
      "Up to 5 servers",
      "VIP & battle-pass system",
      "Advanced analytics & exports",
      "All presets incl. Pro",
      "AI setting suggestions",
    ],
    cta: "Go Pro",
    highlight: true,
  },
  {
    name: "Elite",
    price: "$29",
    period: "/mo",
    blurb: "Unlimited scale + priority support.",
    features: [
      "Unlimited servers",
      "Priority support",
      "Custom branding",
      "Promo post generators",
      "Early features",
    ],
    cta: "Get Elite",
    highlight: false,
  },
];

function Pricing() {
  return (
    <section id="pricing" className="border-t border-border/60 bg-card/30 py-20">
      <div className="container">
        <SectionHeading
          eyebrow="Pricing"
          title="Free to start. Scale when you grow."
          subtitle="Freemium with no surprises — upgrade only when your community does."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TIERS.map((t) => (
            <Card
              key={t.name}
              className={
                t.highlight ? "relative border-toxic-500/50 glow" : "relative"
              }
            >
              {t.highlight && (
                <Badge variant="success" className="absolute -top-3 left-6">Most popular</Badge>
              )}
              <CardHeader>
                <CardTitle>{t.name}</CardTitle>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">{t.price}</span>
                  <span className="text-muted-foreground">{t.period}</span>
                </div>
                <p className="text-sm text-muted-foreground">{t.blurb}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-sm">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <span className="grid size-4 place-items-center rounded-full bg-toxic-500/15 text-toxic-400">
                        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild className="w-full" variant={t.highlight ? "default" : "outline"}>
                  <Link href="/dashboard">{t.cta}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60 py-12">
      <div className="container flex flex-col gap-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <Logo />
          <nav className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#presets" className="hover:text-foreground">Presets</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
          </nav>
        </div>
        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground/80">
          RustForge is an unofficial community tool. It is not affiliated with, endorsed by, or
          sponsored by Facepunch Studios or Microsoft. &quot;Rust&quot; and &quot;Rust Console
          Edition&quot; are trademarks of their respective owners. Server settings and convars vary
          by host and game version — always verify against your host&apos;s control panel and the
          game&apos;s Terms of Service before applying. Use at your own risk.
        </p>
        <p className="text-xs text-muted-foreground/60">
          © {new Date().getFullYear()} RustForge. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
