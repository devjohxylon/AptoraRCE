import Link from "next/link";
import { Activity, Clock, Server, TrendingUp, Users, Zap } from "lucide-react";
import { timeUntilWipe } from "@rustforge/shared";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { AiSuggest } from "@/components/dashboard/ai-suggest";
import { PopChart } from "@/components/charts/pop-chart";
import { RetentionChart } from "@/components/charts/retention-chart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getActiveServer,
  getPopulationSeries,
  getRetentionSeries,
} from "@/lib/server-data";

export const metadata = { title: "Overview" };

export default async function DashboardPage() {
  const server = await getActiveServer();
  const pop = getPopulationSeries();
  const retention = getRetentionSeries();
  const peak = Math.max(...pop.map((p) => p.players));
  const wipe = server.nextWipeAt
    ? timeUntilWipe(server.nextWipeAt)
    : { days: 0, hours: 0, minutes: 0, isPast: true };

  const statusVariant =
    server.status === "online" ? "success" : server.status === "offline" ? "danger" : "warn";

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={server.name} description={`${server.host ?? "Server"} · ${server.region ?? ""}`}>
        <Badge variant={statusVariant} className="gap-1.5">
          <span className="size-2 animate-pulse-glow rounded-full bg-current" />
          {server.status}
        </Badge>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/settings">Server settings</Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Players online"
          value={`${server.currentPlayers}/${server.maxPlayers}`}
          icon={Users}
          accent="green"
        />
        <StatCard label="Peak (24h)" value={`${peak}`} sub="evening prime time" icon={TrendingUp} accent="rust" />
        <StatCard label="Status" value={server.status} icon={Activity} accent="green" />
        <StatCard
          label="Next wipe"
          value={wipe.isPast ? "due" : `${wipe.days}d ${wipe.hours}h`}
          sub={`${server.wipeSchedule} schedule`}
          icon={Clock}
          accent="amber"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Population — last 24h</CardTitle>
            <Badge variant="secondary">UTC</Badge>
          </CardHeader>
          <CardContent>
            <PopChart data={pop} height={260} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <QuickLink href="/dashboard/presets" icon={Zap} label="Apply a preset" />
            <QuickLink href="/dashboard/kits" icon={Server} label="Build a kit" />
            <QuickLink href="/dashboard/commands" icon={Activity} label="Generate commands" />
            <QuickLink href="/dashboard/players" icon={Users} label="Manage players" />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Player retention — last 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <RetentionChart data={retention} height={260} />
          </CardContent>
        </Card>
        <AiSuggest currentPlayers={server.currentPlayers} peakPlayers={peak} />
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-border bg-background/40 px-3 py-2.5 text-sm font-medium transition-colors hover:border-toxic-500/40 hover:text-toxic-400"
    >
      <Icon className="size-4" />
      {label}
    </Link>
  );
}
