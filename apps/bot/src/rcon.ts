import { EventEmitter } from "node:events";
import WebSocket from "ws";

/**
 * Minimal Rust WebRCON client. Rust Console servers (and PC) expose a WebSocket
 * RCON endpoint at ws://host:port/password. Messages are JSON packets with an
 * Identifier used to correlate command responses.
 */

export interface RconPacket {
  Message: string;
  Identifier: number;
  Type: string;
  Stacktrace?: string;
}

export interface RconOptions {
  host: string;
  port: number;
  password: string;
  /** ms before a command await rejects. */
  timeout?: number;
}

type Pending = { resolve: (msg: string) => void; reject: (err: Error) => void; timer: NodeJS.Timeout };

export class RconClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private seq = 1;
  private readonly pending = new Map<number, Pending>();
  private readonly opts: Required<RconOptions>;

  constructor(opts: RconOptions) {
    super();
    this.opts = { timeout: 8000, ...opts };
  }

  get connected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  connect(): Promise<void> {
    const { host, port, password } = this.opts;
    const url = `ws://${host}:${port}/${encodeURIComponent(password)}`;
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      this.ws = ws;

      const onError = (err: Error) => reject(err);
      ws.once("error", onError);
      ws.once("open", () => {
        ws.off("error", onError);
        this.emit("connected");
        resolve();
      });
      ws.on("message", (data) => this.onMessage(data.toString()));
      ws.on("close", () => this.emit("disconnected"));
      ws.on("error", (err) => this.emit("error", err));
    });
  }

  private onMessage(raw: string) {
    let packet: RconPacket;
    try {
      packet = JSON.parse(raw);
    } catch {
      return;
    }

    // Correlated command response.
    const pending = this.pending.get(packet.Identifier);
    if (pending) {
      clearTimeout(pending.timer);
      this.pending.delete(packet.Identifier);
      pending.resolve(packet.Message);
      return;
    }

    // Unsolicited server events (Identifier 0) — chat, kills, joins.
    this.emit("log", packet.Message);
    this.routeServerEvent(packet.Message);
  }

  /** Naive classifier for unsolicited console lines into typed events. */
  private routeServerEvent(message: string) {
    if (/was killed by|died|was suicide|was killed/i.test(message)) {
      this.emit("kill", message);
    }
    if (/\bjoined\b/i.test(message)) this.emit("join", message);
    if (/\bdisconnect/i.test(message)) this.emit("leave", message);
    if (/\[CHAT\]/i.test(message)) this.emit("chat", message.replace(/^.*\[CHAT\]\s*/i, ""));
  }

  /** Send a command and await the textual response. */
  command(cmd: string): Promise<string> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error("RCON not connected"));
    }
    const identifier = this.seq++;
    const payload = JSON.stringify({ Identifier: identifier, Message: cmd, Name: "RustForge" });

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(identifier);
        reject(new Error(`RCON command timed out: ${cmd}`));
      }, this.opts.timeout);
      this.pending.set(identifier, { resolve, reject, timer });
      this.ws!.send(payload);
    });
  }

  /** Fire-and-forget (no response awaited). */
  send(cmd: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ Identifier: 0, Message: cmd, Name: "RustForge" }));
    }
  }

  /** Parse `serverinfo` JSON into player counts. */
  async serverInfo(): Promise<{ players: number; maxPlayers: number; queued: number } | null> {
    try {
      const res = await this.command("serverinfo");
      const info = JSON.parse(res);
      return {
        players: info.Players ?? 0,
        maxPlayers: info.MaxPlayers ?? 0,
        queued: info.Queued ?? 0,
      };
    } catch {
      return null;
    }
  }

  close(): void {
    for (const [, p] of this.pending) {
      clearTimeout(p.timer);
      p.reject(new Error("RCON closed"));
    }
    this.pending.clear();
    this.ws?.close();
    this.ws = null;
  }
}
