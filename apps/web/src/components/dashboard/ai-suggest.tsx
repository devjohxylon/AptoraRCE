"use client";

import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";
import { suggestPreset } from "@rustforge/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function AiSuggest({
  currentPlayers,
  peakPlayers,
}: {
  currentPlayers: number;
  peakPlayers: number;
}) {
  const [daysSinceWipe, setDays] = useState(1);
  const [result, setResult] = useState<ReturnType<typeof suggestPreset> | null>(null);

  function run() {
    setResult(suggestPreset({ currentPlayers, peakPlayers, daysSinceWipe }));
  }

  return (
    <Card className="border-toxic-500/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-toxic-400" /> AI wipe assistant
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          “Suggest settings for low pop this wipe” — tuned from your live numbers.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted-foreground">Days since wipe</span>
          <div className="flex gap-1">
            {[0, 1, 3, 5].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`rounded-md border px-3 py-1 text-xs ${
                  daysSinceWipe === d
                    ? "border-toxic-500 bg-toxic-500/10 text-toxic-400"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {d === 0 ? "Fresh" : `${d}d`}
              </button>
            ))}
          </div>
          <Button size="sm" onClick={run} className="ml-auto">
            <Wand2 className="size-4" /> Suggest
          </Button>
        </div>

        {result && (
          <div className="rounded-lg border border-toxic-500/30 bg-toxic-500/5 p-4">
            <div className="flex items-center gap-2">
              <Badge variant="success">Recommended</Badge>
              <span className="font-semibold">{result.preset.name}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{result.rationale}</p>
            <Button asChild size="sm" variant="outline" className="mt-3">
              <a href={`/dashboard/presets?focus=${result.preset.slug}`}>Review &amp; apply →</a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
