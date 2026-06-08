import { PageHeader } from "@/components/dashboard/page-header";
import { CommandGenerator } from "@/components/dashboard/command-generator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Commands" };

export default function CommandsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Command generator"
        description="Generate correct RCON / G-Portal commands for everyday admin tasks."
      />
      <div className="space-y-6">
        <CommandGenerator />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Connecting via RCON</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              Rust Console servers hosted on G-Portal expose a WebRCON endpoint. RustForge connects
              over <code className="font-mono text-foreground">ws://host:port/password</code> and
              issues the commands above.
            </p>
            <p>
              Multiplier settings (gather, stack, smelt) are host-side on Rust Console — set those in
              the G-Portal control panel using the values from the Presets page.
            </p>
            <p className="text-xs text-muted-foreground/70">
              Always verify command availability against your host and the current game version.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
