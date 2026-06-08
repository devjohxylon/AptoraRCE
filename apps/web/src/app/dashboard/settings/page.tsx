import { AlertTriangle } from "lucide-react";
import { TRADEMARK_DISCLAIMER } from "@rustforge/shared";
import { PageHeader } from "@/components/dashboard/page-header";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { getActiveServer } from "@/lib/server-data";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const server = await getActiveServer();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Server settings" description="Connect RCON, wire up Discord, and set your wipe cadence." />
      <SettingsForm server={server} />

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-200/80">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />
        <p>{TRADEMARK_DISCLAIMER}</p>
      </div>
    </div>
  );
}
