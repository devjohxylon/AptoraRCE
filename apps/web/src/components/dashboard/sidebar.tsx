"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Boxes,
  Crown,
  LayoutDashboard,
  Menu,
  Settings,
  Terminal,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/site/logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/presets", label: "Presets", icon: Boxes },
  { href: "/dashboard/kits", label: "Kit builder", icon: Crown },
  { href: "/dashboard/players", label: "Players", icon: Users },
  { href: "/dashboard/commands", label: "Commands", icon: Terminal },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border/60 p-4 md:hidden">
        <Link href="/dashboard">
          <Logo />
        </Link>
        <button
          onClick={() => setOpen((v) => !v)}
          className="grid size-9 place-items-center rounded-lg border border-border"
          aria-label="Toggle menu"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {open && (
        <div className="border-b border-border/60 p-4 md:hidden">{links}</div>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border/60 bg-card/40 p-4 md:flex">
        <Link href="/dashboard" className="mb-8 px-2">
          <Logo />
        </Link>
        {links}
        <div className="mt-auto rounded-lg border border-border bg-background/40 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Free plan</p>
          <p className="mt-1">1 server · 7-day analytics</p>
          <Link href="/#pricing" className="mt-2 inline-block font-semibold text-toxic-400 hover:underline">
            Upgrade to Pro →
          </Link>
        </div>
      </aside>
    </>
  );
}
