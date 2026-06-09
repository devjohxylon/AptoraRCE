"use client";

import { useActionState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CheckCircle2, Loader2 } from "lucide-react";

const initial: WaitlistState = { ok: false, message: "" };

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, initial);

  if (state.ok) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-toxic-500/30 bg-toxic-500/10 p-4 text-sm text-toxic-400">
        <CheckCircle2 className="size-5" />
        <span>{state.message}</span>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          name="email"
          type="email"
          required
          placeholder="admin@yourserver.gg"
          aria-label="Email"
          className="sm:flex-1"
        />
        <Select name="server_pop" aria-label="Server population" className="sm:w-44">
          <option value="">Server size…</option>
          <option value="0-10">0–10 players</option>
          <option value="10-30">10–30 players</option>
          <option value="30-80">30–80 players</option>
          <option value="80+">80+ players</option>
        </Select>
        <Button type="submit" size="lg" disabled={pending} className="sm:w-auto">
          {pending ? <Loader2 className="size-4 animate-spin" /> : "Join waitlist"}
        </Button>
      </div>
      {state.message && !state.ok && (
        <p className="text-sm text-red-400">{state.message}</p>
      )}
      <p className="text-xs text-muted-foreground">
        No spam. Early-access invites for low-pop community servers go out first.
      </p>
    </form>
  );
}
