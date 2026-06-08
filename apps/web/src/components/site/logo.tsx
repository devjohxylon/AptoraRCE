import { cn } from "@/lib/utils";

export function Logo({ className, withText = true }: { className?: string; withText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold", className)}>
      <span className="relative grid size-8 place-items-center rounded-lg bg-gradient-to-br from-toxic-400 to-rust-500 text-black">
        <span className="text-base font-black">R</span>
        <span className="absolute -right-0.5 -top-0.5 size-2 animate-pulse-glow rounded-full bg-toxic-400" />
      </span>
      {withText && (
        <span className="text-lg tracking-tight">
          Rust<span className="text-toxic-400">Forge</span>
        </span>
      )}
    </span>
  );
}
