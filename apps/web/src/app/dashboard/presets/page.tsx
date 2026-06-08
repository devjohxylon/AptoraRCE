import { PageHeader } from "@/components/dashboard/page-header";
import { PresetLibrary } from "@/components/dashboard/preset-library";
import { getActiveServer } from "@/lib/server-data";

export const metadata = { title: "Presets" };

export default async function PresetsPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string }>;
}) {
  const server = await getActiveServer();
  const { focus } = await searchParams;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Preset library"
        description="One-click, community-tuned configs. Apply instantly or copy the commands."
      />
      <PresetLibrary serverId={server.id} focus={focus} />
    </div>
  );
}
