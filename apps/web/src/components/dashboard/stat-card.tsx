import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: "green" | "rust" | "amber";
}) {
  const tint =
    accent === "rust"
      ? "bg-rust-500/15 text-rust-300"
      : accent === "amber"
      ? "bg-amber-500/15 text-amber-400"
      : "bg-toxic-500/15 text-toxic-400";
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-6">
        <div className={cn("grid size-11 place-items-center rounded-lg", tint)}>
          <Icon className="size-5" />
        </div>
        <div>
          <div className="text-2xl font-bold leading-none">{value}</div>
          <div className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
          {sub && <div className="mt-0.5 text-xs text-muted-foreground/80">{sub}</div>}
        </div>
      </CardContent>
    </Card>
  );
}
