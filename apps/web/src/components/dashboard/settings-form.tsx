"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { RustServer } from "@rustforge/shared";
import { saveServerConnection } from "@/app/actions/settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export function SettingsForm({ server }: { server: RustServer }) {
  const [pending, setPending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setMsg(null);
    const res = await saveServerConnection(server.id, formData);
    setPending(false);
    setMsg({ ok: res.ok, text: res.message });
  }

  return (
    <form action={onSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">RCON connection</CardTitle>
          <p className="text-sm text-muted-foreground">
            From your G-Portal panel (WebRCON). Your password is encrypted and never shown again.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="name">Server name</Label>
            <Input id="name" name="name" defaultValue={server.name} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rcon_host">RCON host / IP</Label>
            <Input id="rcon_host" name="rcon_host" defaultValue={server.rconHost} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rcon_port">RCON port</Label>
            <Input id="rcon_port" name="rcon_port" type="number" defaultValue={server.rconPort} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="rcon_password">RCON password</Label>
            <Input id="rcon_password" name="rcon_password" type="password" placeholder="••••••••" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Discord channels</CardTitle>
          <p className="text-sm text-muted-foreground">Channel IDs for relays and alerts.</p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="killfeed_channel">Killfeed</Label>
            <Input id="killfeed_channel" name="killfeed_channel" defaultValue={server.killfeedChannelId ?? ""} placeholder="123…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="chat_relay_channel">Chat relay</Label>
            <Input id="chat_relay_channel" name="chat_relay_channel" defaultValue={server.chatRelayChannelId ?? ""} placeholder="123…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="alerts_channel">Alerts</Label>
            <Input id="alerts_channel" name="alerts_channel" defaultValue={server.alertsChannelId ?? ""} placeholder="123…" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Wipe schedule</CardTitle>
        </CardHeader>
        <CardContent className="sm:max-w-xs">
          <Select name="wipe_schedule" defaultValue={server.wipeSchedule}>
            <option value="weekly">Weekly (Thursdays)</option>
            <option value="biweekly">Bi-weekly</option>
            <option value="monthly">Monthly</option>
            <option value="forced">Force wipe only</option>
            <option value="custom">Custom</option>
          </Select>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> Save settings</>}
        </Button>
        {msg && <p className={`text-sm ${msg.ok ? "text-toxic-400" : "text-red-400"}`}>{msg.text}</p>}
      </div>
    </form>
  );
}
