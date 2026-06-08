import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const config = {
  discordToken: required("DISCORD_TOKEN"),
  discordClientId: required("DISCORD_CLIENT_ID"),
  // Optional: register commands to a single guild for instant updates in dev.
  devGuildId: process.env.DISCORD_DEV_GUILD_ID ?? null,
  supabaseUrl: process.env.SUPABASE_URL ?? null,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? null,
};

export const hasSupabase = Boolean(config.supabaseUrl && config.supabaseServiceKey);
