import { Crown, Users } from "lucide-react";
import { cooldownToSeconds, getItem } from "@rustforge/shared";
import { PageHeader } from "@/components/dashboard/page-header";
import { KitBuilder } from "@/components/dashboard/kit-builder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getActiveServer, getKits } from "@/lib/server-data";

export const metadata = { title: "Kit builder" };

export default async function KitsPage() {
  const server = await getActiveServer();
  const kits = await getKits(server.id);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Kit builder"
        description="Drag-and-drop loadouts with cooldowns, VIP tiers, and role gating."
      />

      {kits.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kits.map((k) => (
            <Card key={k.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{k.name}</CardTitle>
                  {k.vipTier > 0 ? (
                    <Badge variant="warn" className="gap-1"><Crown className="size-3" /> VIP {k.vipTier}</Badge>
                  ) : (
                    <Badge variant="success" className="gap-1"><Users className="size-3" /> Public</Badge>
                  )}
                </div>
                {k.description && <p className="text-sm text-muted-foreground">{k.description}</p>}
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {k.items.slice(0, 5).map((it) => (
                    <Badge key={it.shortname} variant="secondary" className="text-[11px]">
                      {(getItem(it.shortname)?.name ?? it.shortname)} ×{it.amount}
                    </Badge>
                  ))}
                  {k.items.length > 5 && (
                    <Badge variant="outline" className="text-[11px]">+{k.items.length - 5}</Badge>
                  )}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Cooldown {cooldownToSeconds(k)}s · {k.enabled ? "enabled" : "disabled"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <KitBuilder serverId={server.id} />
    </div>
  );
}
