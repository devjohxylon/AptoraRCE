import { CheckCircle2, Clock } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { LinkPlayerForm } from "@/components/dashboard/link-player-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getActiveServer, getPlayers } from "@/lib/server-data";
import { relativeTime } from "@/lib/utils";

export const metadata = { title: "Players" };

export default async function PlayersPage() {
  const server = await getActiveServer();
  const players = await getPlayers(server.id);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Player linking"
        description="Connect Discord identities to in-game gamertags for kits, roles & moderation."
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Link a player</CardTitle>
        </CardHeader>
        <CardContent>
          <LinkPlayerForm serverId={server.id} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Linked players ({players.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {players.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium">{p.gamertag}</div>
                <div className="text-xs text-muted-foreground">
                  Discord {p.discordId} · linked {relativeTime(p.linkedAt)}
                </div>
              </div>
              {p.verified ? (
                <Badge variant="success" className="gap-1"><CheckCircle2 className="size-3" /> Verified</Badge>
              ) : (
                <Badge variant="warn" className="gap-1"><Clock className="size-3" /> Pending</Badge>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
