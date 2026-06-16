# 🦀 RustForge

**The Discord bot + web dashboard for Rust Console Edition server admins** — built especially for low-pop community servers that want to grow.

RustForge gives non-technical admins one-click presets, a drag-and-drop kit builder, a VIP/battle-pass system, retention analytics, and growth tools — all wired to your server over RCON.

> ⚠️ **Disclaimer.** RustForge is an unofficial community tool. It is **not** affiliated with, endorsed by, or sponsored by Facepunch Studios or Microsoft. "Rust" and "Rust Console Edition" are trademarks of their respective owners. Server settings and convars vary by host and game version — always verify against your host's control panel and the game's Terms of Service before applying. Use at your own risk.

---

## ✨ What's inside

| Surface | Highlights |
| --- | --- |
| **Web dashboard** (Next.js 15) | Server overview, population & retention analytics (Recharts), one-click **preset applicator**, drag-and-drop **kit builder**, command generator, player linking, settings/setup. PWA-ready, mobile-friendly, dark "rusty metal + toxic green" theme. |
| **Discord bot** (discord.js + WebRCON) | `/setup`, `/preset`, `/kit`, `/link`, `/pop`, `/wipe`, `/promo`. Killfeed/chat/raid event routing, growth tips, promo-post generator. |
| **Shared package** | Type-safe domain model, accurate Rust Console presets, gather/smelt/wipe calculations, item catalog, RCON command generation. |
| **Supabase** | PostgreSQL schema with strict per-owner **Row Level Security**, auth, waitlist. |

## 🗂️ Project structure

```
rustforge/
├─ apps/
│  ├─ web/                 # Next.js 15 dashboard + marketing site
│  │  └─ src/
│  │     ├─ app/           # App Router: landing, login, /dashboard/*, actions, auth callback
│  │     ├─ components/    # ui/ (shadcn-style), site/, marketing/, dashboard/, charts/
│  │     └─ lib/           # supabase clients, server-data, mock demo data, utils
│  └─ bot/                 # discord.js bot
│     └─ src/
│        ├─ commands/      # setup, preset, kit, link, pop, wipe, promo
│        ├─ rcon.ts        # WebRCON client
│        └─ index.ts       # bot bootstrap
├─ packages/
│  └─ shared/              # @rustforge/shared — types, presets, rust calcs, kits
└─ supabase/
   └─ migrations/          # 0001_init.sql, 0002_rls.sql
```

## 🚀 Quick start

### One-click (easiest)

You only need **Node.js 20+** ([nodejs.org](https://nodejs.org)). The launcher handles pnpm + install + start, and opens your browser.

- **Windows:** double-click **`run.bat`**
- **macOS / Linux:** run `./run.sh` (first time: `chmod +x run.sh`)

When it prints **"Ready"**, visit **http://localhost:3000**. Runs in demo mode — no keys needed.

### Manual

Prerequisites: **Node 20+** and **pnpm 10+**.

```bash
pnpm install
```

### 1. Web dashboard

```bash
cp apps/web/.env.example apps/web/.env.local   # add Supabase keys (optional for demo)
pnpm dev:web                                    # http://localhost:3000
```

The dashboard runs in **demo mode** with realistic sample data when Supabase isn't configured, so you can explore everything immediately. Add `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` to go live.

### 2. Supabase

Create a project, then run the migrations (via the SQL editor or CLI):

```bash
supabase db push        # or paste supabase/migrations/*.sql into the SQL editor
```

This creates `profiles`, `servers`, `kits`, `player_links`, `population_samples`, `custom_presets`, `activity_log`, and `waitlist`, all protected by per-owner RLS.

### 3. Discord bot

```bash
cp apps/bot/.env.example apps/bot/.env          # add DISCORD_TOKEN + DISCORD_CLIENT_ID
pnpm --filter @rustforge/bot register           # register slash commands
pnpm dev:bot                                     # start the bot
```

Invite the bot with the `applications.commands` and `bot` scopes, then run `/setup` in your server to connect RCON.

## 🧱 Tech stack

- **Web:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn-style UI, Recharts, `@supabase/ssr`.
- **Bot:** discord.js 14, `ws` (WebRCON), Supabase service client.
- **DB/Auth:** Supabase (PostgreSQL + RLS).
- **Tooling:** pnpm workspaces.

## 🧮 Presets & accuracy

Presets live in `packages/shared/src/presets.ts` and are tuned to common Rust Console community configs (gather/craft/smelt/stack multipliers, day/night minutes, decay & upkeep scale). On Rust Console, resource multipliers are **host-side** (G-Portal panel) while runtime convars (day length, decay, max players, etc.) are issued over WebRCON — the command generator outputs the right form for each target (RCON / WebRCON / G-Portal).

The flagship **APOTRA Low-Pop Growth** preset is engineered for retention: 2× rates, short nights, and softened decay so small servers feel alive and casual players keep their bases between sessions.

## 📜 Scripts

```bash
pnpm build           # build shared + web (production)
pnpm dev:web         # web dev server
pnpm dev:bot         # bot in watch mode
pnpm typecheck       # typecheck all packages
pnpm lint            # lint web
```

## 🔒 Compliance & security

- Per-owner RLS isolates every tenant's servers, kits, and players.
- RCON passwords are never stored in plaintext columns — production wires them through Supabase Vault (only the secret id is stored).
- RustForge does not automate anything that violates the game's Terms of Service; it surfaces and relays admin actions you already control.
