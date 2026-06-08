import { RconClient, type RconOptions } from "./rcon";

/**
 * Keeps one live RconClient per server id and reuses it across commands.
 * In a full deployment the bot loads connection details (host/port/password)
 * from Supabase Vault; here connections are registered on demand.
 */
class RconManager {
  private clients = new Map<string, RconClient>();

  async get(serverId: string, opts: RconOptions): Promise<RconClient> {
    const existing = this.clients.get(serverId);
    if (existing?.connected) return existing;

    const client = new RconClient(opts);
    await client.connect();
    client.once("disconnected", () => this.clients.delete(serverId));
    this.clients.set(serverId, client);
    return client;
  }

  has(serverId: string): boolean {
    return this.clients.get(serverId)?.connected ?? false;
  }

  closeAll(): void {
    for (const c of this.clients.values()) c.close();
    this.clients.clear();
  }
}

export const rconManager = new RconManager();
