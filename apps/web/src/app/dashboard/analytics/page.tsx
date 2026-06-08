import { Download, TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { PopChart } from "@/components/charts/pop-chart";
import { RetentionChart } from "@/components/charts/retention-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPopulationSeries, getRetentionSeries } from "@/lib/server-data";
import { DEMO_RETENTION_RATES } from "@/lib/mock";

export const metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  const pop = getPopulationSeries();
  const retention = getRetentionSeries();
  const peakHour = pop.reduce((a, b) => (b.players > a.players ? b : a), pop[0]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Analytics"
        description="Understand your population, peak hours, and retention to grow on purpose."
      >
        <Button variant="outline" size="sm">
          <Download className="size-4" /> Export CSV
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Population by hour (UTC)</CardTitle>
            <Badge variant="success">Peak {peakHour.players} @ {peakHour.label}</Badge>
          </CardHeader>
          <CardContent>
            <PopChart data={pop} height={280} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingDown className="size-4 text-rust-400" /> Retention funnel
            </CardTitle>
            <p className="text-sm text-muted-foreground">% of new players still active after…</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {DEMO_RETENTION_RATES.map((r) => (
              <div key={r.bucket}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-muted-foreground">{r.bucket}</span>
                  <span className="font-medium">{r.rate}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-toxic-400 to-rust-400"
                    style={{ width: `${r.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">New vs returning — last 14 days</CardTitle>
        </CardHeader>
        <CardContent>
          <RetentionChart data={retention} height={300} />
        </CardContent>
      </Card>
    </div>
  );
}
