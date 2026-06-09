"use client";

import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { linkPlayer } from "@/app/actions/players";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LinkPlayerForm({ serverId }: { serverId: string }) {
  const [pending, setPending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setMsg(null);
    const res = await linkPlayer(serverId, formData);
    setPending(false);
    setMsg({ ok: res.ok, text: res.message });
  }

  return (
    <form action={onSubmit} className="flex flex-col gap-2 sm:flex-row">
      <Input name="gamertag" placeholder="In-game gamertag" className="sm:flex-1" required />
      <Input name="discord_id" placeholder="Discord ID" className="sm:flex-1" required />
      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : <><UserPlus className="size-4" /> Link</>}
      </Button>
      {msg && (
        <p className={`self-center text-sm ${msg.ok ? "text-toxic-400" : "text-red-400"}`}>{msg.text}</p>
      )}
    </form>
  );
}
