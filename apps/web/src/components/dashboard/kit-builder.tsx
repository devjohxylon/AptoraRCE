"use client";

import { useMemo, useState } from "react";
import { Loader2, Plus, Save, Search, Trash2 } from "lucide-react";
import {
  ITEM_CATALOG,
  STARTER_KITS,
  cooldownToSeconds,
  getItem,
  kitGrantCommands,
  type ItemCategory,
  type KitItem,
} from "@rustforge/shared";
import { saveKit } from "@/app/actions/kits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";

const CATEGORIES: { value: ItemCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "weapon", label: "Weapons" },
  { value: "ammo", label: "Ammo" },
  { value: "tool", label: "Tools" },
  { value: "resource", label: "Resources" },
  { value: "component", label: "Components" },
  { value: "medical", label: "Medical" },
  { value: "armor", label: "Armor" },
  { value: "construction", label: "Building" },
];

export function KitBuilder({ serverId }: { serverId: string }) {
  const [cat, setCat] = useState<ItemCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<KitItem[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [cooldown, setCooldown] = useState(24);
  const [cooldownUnit, setCooldownUnit] = useState<"minutes" | "hours" | "days">("hours");
  const [requiredRoleId, setRequiredRoleId] = useState("");
  const [vipTier, setVipTier] = useState(0);
  const [maxUses, setMaxUses] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ITEM_CATALOG.filter(
      (i) =>
        (cat === "all" || i.category === cat) &&
        (q === "" || i.name.toLowerCase().includes(q) || i.shortname.includes(q)),
    );
  }, [cat, query]);

  function addItem(shortname: string) {
    setItems((prev) => {
      const existing = prev.find((i) => i.shortname === shortname);
      if (existing) {
        return prev.map((i) => (i.shortname === shortname ? { ...i, amount: i.amount + 1 } : i));
      }
      const def = getItem(shortname);
      return [...prev, { shortname, amount: def?.category === "resource" ? 100 : 1 }];
    });
  }

  function setAmount(shortname: string, amount: number) {
    setItems((prev) =>
      prev.map((i) => (i.shortname === shortname ? { ...i, amount: Math.max(1, amount) } : i)),
    );
  }

  function removeItem(shortname: string) {
    setItems((prev) => prev.filter((i) => i.shortname !== shortname));
  }

  function loadTemplate(idx: number) {
    const t = STARTER_KITS[idx];
    setName(t.name);
    setDescription(t.description ?? "");
    setItems(t.items);
    setVipTier(t.vipTier);
  }

  async function onSave() {
    setSaving(true);
    setResult(null);
    const res = await saveKit(serverId, {
      name,
      description: description || null,
      items,
      cooldown,
      cooldownUnit,
      requiredRoleId: requiredRoleId || null,
      maxUsesPerWipe: maxUses,
      vipTier,
      enabled,
    });
    setSaving(false);
    setResult(res);
  }

  const grantPreview = items.length
    ? kitGrantCommands({ items }, "STEAM_OR_GAMERTAG").slice(0, 6)
    : [];
  const cdSeconds = cooldownToSeconds({ cooldown, cooldownUnit });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      {/* Catalog */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Item catalog</CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items…"
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => setCat(c.value)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                  cat === c.value
                    ? "border-toxic-500 bg-toxic-500/10 text-toxic-400"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-xs text-muted-foreground">
            Drag items into your kit, or click to add.
          </p>
          <div className="grid max-h-[460px] grid-cols-2 gap-2 overflow-auto pr-1 sm:grid-cols-3">
            {catalog.map((item) => (
              <button
                key={item.shortname}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", item.shortname)}
                onClick={() => addItem(item.shortname)}
                className="group flex flex-col items-start gap-1 rounded-lg border border-border bg-background/40 p-2.5 text-left transition-colors hover:border-toxic-500/40 active:cursor-grabbing"
              >
                <span className="text-xs font-medium leading-tight">{item.name}</span>
                <span className="font-mono text-[10px] text-muted-foreground">{item.shortname}</span>
                <Plus className="size-3 self-end text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Builder */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kit composition</CardTitle>
            <div className="flex flex-wrap gap-1.5">
              {STARTER_KITS.map((t, i) => (
                <button
                  key={t.name}
                  onClick={() => loadTemplate(i)}
                  className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="kit-name">Kit name</Label>
                <Input id="kit-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="VIP Starter" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kit-desc">Description</Label>
                <Input id="kit-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Supporter perk" />
              </div>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const shortname = e.dataTransfer.getData("text/plain");
                if (shortname) addItem(shortname);
              }}
              className={`rounded-lg border-2 border-dashed p-3 transition-colors ${
                dragOver ? "border-toxic-500 bg-toxic-500/5" : "border-border"
              }`}
            >
              {items.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Drop items here to build your kit
                </p>
              ) : (
                <div className="space-y-2">
                  {items.map((it) => {
                    const def = getItem(it.shortname);
                    return (
                      <div key={it.shortname} className="flex items-center gap-2 rounded-md border border-border bg-background/40 p-2">
                        <span className="flex-1 text-sm">{def?.name ?? it.shortname}</span>
                        <input
                          type="number"
                          min={1}
                          value={it.amount}
                          onChange={(e) => setAmount(it.shortname, Number(e.target.value))}
                          className="h-8 w-20 rounded-md border border-input bg-background px-2 text-sm"
                        />
                        <button
                          onClick={() => removeItem(it.shortname)}
                          className="grid size-8 place-items-center rounded-md text-muted-foreground hover:text-red-400"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Cooldown</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    value={cooldown}
                    onChange={(e) => setCooldown(Number(e.target.value))}
                    className="w-20"
                  />
                  <Select value={cooldownUnit} onChange={(e) => setCooldownUnit(e.target.value as typeof cooldownUnit)}>
                    <option value="minutes">minutes</option>
                    <option value="hours">hours</option>
                    <option value="days">days</option>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>VIP tier</Label>
                <Select value={String(vipTier)} onChange={(e) => setVipTier(Number(e.target.value))}>
                  <option value="0">Base (everyone)</option>
                  <option value="1">VIP tier 1</option>
                  <option value="2">VIP tier 2</option>
                  <option value="3">VIP tier 3</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role">Required role ID</Label>
                <Input id="role" value={requiredRoleId} onChange={(e) => setRequiredRoleId(e.target.value)} placeholder="optional" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="uses">Max uses / wipe</Label>
                <Input id="uses" type="number" min={0} value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-md border border-border bg-background/40 p-3">
              <Label htmlFor="enabled" className="text-foreground">Enabled</Label>
              <Switch id="enabled" checked={enabled} onCheckedChange={setEnabled} />
            </div>

            <Button onClick={onSave} className="w-full" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> Save kit</>}
            </Button>
            {result && (
              <p className={`text-sm ${result.ok ? "text-toxic-400" : "text-red-400"}`}>{result.message}</p>
            )}
          </CardContent>
        </Card>

        {grantPreview.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                RCON grant preview
                <Badge variant="secondary">{cdSeconds}s cooldown</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="max-h-40 overflow-auto rounded-lg border border-border bg-background/60 p-3 font-mono text-[11px] leading-relaxed text-foreground/90">
                {grantPreview.join("\n")}
                {items.length > grantPreview.length ? "\n…" : ""}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
