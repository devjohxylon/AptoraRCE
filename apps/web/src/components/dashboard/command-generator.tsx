"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { ITEM_CATALOG } from "@rustforge/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

type Tool = "give" | "time" | "weather" | "teleport" | "broadcast" | "kick";

const TOOLS: { value: Tool; label: string }[] = [
  { value: "give", label: "Give item" },
  { value: "time", label: "Set time" },
  { value: "weather", label: "Weather" },
  { value: "teleport", label: "Teleport" },
  { value: "broadcast", label: "Broadcast" },
  { value: "kick", label: "Kick / ban" },
];

export function CommandGenerator() {
  const [tool, setTool] = useState<Tool>("give");
  const [player, setPlayer] = useState("PlayerName");
  const [item, setItem] = useState(ITEM_CATALOG[0].shortname);
  const [amount, setAmount] = useState(100);
  const [time, setTime] = useState(12);
  const [rain, setRain] = useState(0);
  const [message, setMessage] = useState("Server restart in 5 minutes!");
  const [target, setTarget] = useState("PlayerName");
  const [copied, setCopied] = useState(false);

  const command = useMemo(() => {
    switch (tool) {
      case "give":
        return `inventory.giveto "${player}" ${item} ${amount}`;
      case "time":
        return `env.time ${time}`;
      case "weather":
        return `weather.rain ${rain}`;
      case "teleport":
        return `teleport.toplayer "${player}" "${target}"`;
      case "broadcast":
        return `say "${message}"`;
      case "kick":
        return `kick "${player}" "Violation of server rules"`;
      default:
        return "";
    }
  }, [tool, player, item, amount, time, rain, message, target]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Admin command generator</CardTitle>
        <p className="text-sm text-muted-foreground">
          Build correct RCON / WebRCON commands without memorizing syntax.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {TOOLS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTool(t.value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                tool === t.value
                  ? "border-toxic-500 bg-toxic-500/10 text-toxic-400"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(tool === "give" || tool === "teleport" || tool === "kick") && (
            <div className="space-y-1.5">
              <Label>Player</Label>
              <Input value={player} onChange={(e) => setPlayer(e.target.value)} />
            </div>
          )}
          {tool === "give" && (
            <>
              <div className="space-y-1.5">
                <Label>Item</Label>
                <Select value={item} onChange={(e) => setItem(e.target.value)}>
                  {ITEM_CATALOG.map((i) => (
                    <option key={i.shortname} value={i.shortname}>
                      {i.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Amount</Label>
                <Input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
              </div>
            </>
          )}
          {tool === "time" && (
            <div className="space-y-1.5">
              <Label>Hour (0–24)</Label>
              <Input type="number" min={0} max={24} value={time} onChange={(e) => setTime(Number(e.target.value))} />
            </div>
          )}
          {tool === "weather" && (
            <div className="space-y-1.5">
              <Label>Rain (0–1)</Label>
              <Input type="number" min={0} max={1} step={0.1} value={rain} onChange={(e) => setRain(Number(e.target.value))} />
            </div>
          )}
          {tool === "teleport" && (
            <div className="space-y-1.5">
              <Label>Destination player</Label>
              <Input value={target} onChange={(e) => setTarget(e.target.value)} />
            </div>
          )}
          {tool === "broadcast" && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Message</Label>
              <Input value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
          )}
        </div>

        <div className="relative rounded-lg border border-border bg-background/60 p-3">
          <button
            onClick={copy}
            className="absolute right-2 top-2 rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          </button>
          <code className="block pr-12 font-mono text-sm text-toxic-400">{command}</code>
        </div>
      </CardContent>
    </Card>
  );
}
