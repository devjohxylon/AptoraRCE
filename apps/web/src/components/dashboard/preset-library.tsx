"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Loader2, Zap } from "lucide-react";
import {
  PRESETS,
  diffFromVanilla,
  generateCommands,
  type Preset,
  type RconCommandTarget,
} from "@rustforge/shared";
import { applyPreset } from "@/app/actions/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "growth", label: "Growth" },
  { value: "vanilla-plus", label: "Vanilla+" },
  { value: "boosted", label: "Boosted" },
  { value: "hardcore", label: "Hardcore" },
  { value: "event", label: "Event" },
] as const;

export function PresetLibrary({
  serverId,
  focus,
}: {
  serverId: string;
  focus?: string;
}) {
  const [cat, setCat] = useState<string>("all");
  const [selected, setSelected] = useState<Preset>(
    PRESETS.find((p) => p.slug === focus) ?? PRESETS[0],
  );

  const filtered = useMemo(
    () => (cat === "all" ? PRESETS : PRESETS.filter((p) => p.category === cat)),
    [cat],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div>
        <div className="mb-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setCat(c.value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                cat === c.value
                  ? "border-toxic-500 bg-toxic-500/10 text-toxic-400"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((p) => (
            <button key={p.slug} className="text-left" onClick={() => setSelected(p)}>
              <Card
                className={`h-full transition-colors ${
                  selected.slug === p.slug
                    ? "border-toxic-500/60 glow"
                    : "hover:border-toxic-500/30"
                }`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="rust" className="capitalize">
                      {p.category.replace("-", " ")}
                    </Badge>
                    {p.proOnly && <Badge variant="warn">Pro</Badge>}
                  </div>
                  <CardTitle className="mt-2 text-base">{p.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{p.tagline}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {diffFromVanilla(p.settings).slice(0, 5).map((d) => (
                      <Badge key={d} variant="secondary" className="text-[11px]">
                        {d}
                      </Badge>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Best for {p.recommendedPop.min}–{p.recommendedPop.max} players
                  </p>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      </div>

      <PresetDetail serverId={serverId} preset={selected} />
    </div>
  );
}

function PresetDetail({ serverId, preset }: { serverId: string; preset: Preset }) {
  const [target, setTarget] = useState<RconCommandTarget>("rcon");
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const commands = useMemo(() => generateCommands(preset, target), [preset, target]);
  const copyText = commands
    .filter((c) => !c.command.startsWith("#"))
    .map((c) => c.command)
    .join("\n");

  async function onApply() {
    setApplying(true);
    setApplied(null);
    const res = await applyPreset(serverId, preset.slug);
    setApplying(false);
    setApplied(res.message);
  }

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="lg:sticky lg:top-6 lg:h-fit">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{preset.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{preset.description}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <SettingRow label="Gather" value={`${preset.settings.gatherRate}x`} />
            <SettingRow label="Craft" value={`${preset.settings.craftingSpeed}x`} />
            <SettingRow label="Smelt" value={`${preset.settings.smeltingSpeed}x`} />
            <SettingRow label="Stacks" value={`${preset.settings.stackSize}x`} />
            <SettingRow label="Scrap" value={`${preset.settings.scrapRate}x`} />
            <SettingRow label="Recycler" value={`${preset.settings.recyclerSpeed}x`} />
            <SettingRow label="Day/Night" value={`${preset.settings.dayTimeMinutes}/${preset.settings.nightTimeMinutes}m`} />
            <SettingRow label="Decay" value={`${preset.settings.decayScale}x`} />
          </div>

          <Button onClick={onApply} className="w-full" disabled={applying}>
            {applying ? <Loader2 className="size-4 animate-spin" /> : <><Zap className="size-4" /> Apply to server</>}
          </Button>
          {applied && (
            <p className="rounded-md border border-toxic-500/30 bg-toxic-500/10 p-2 text-xs text-toxic-400">
              {applied}
            </p>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Commands
              </span>
              <div className="flex gap-1">
                {(["rcon", "webrcon", "gportal"] as RconCommandTarget[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTarget(t)}
                    className={`rounded px-2 py-0.5 text-[11px] uppercase ${
                      target === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {t === "gportal" ? "G-Portal" : t}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative rounded-lg border border-border bg-background/60 p-3">
              <button
                onClick={onCopy}
                className="absolute right-2 top-2 rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
              >
                {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
              </button>
              <pre className="max-h-64 overflow-auto pr-12 font-mono text-[11px] leading-relaxed text-foreground/90">
                {commands.map((c, i) => (
                  <div key={i} className={c.command.startsWith("#") ? "text-muted-foreground/60" : ""}>
                    {c.command}
                  </div>
                ))}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border bg-background/40 px-2.5 py-1.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
