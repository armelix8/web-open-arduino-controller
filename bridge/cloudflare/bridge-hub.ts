/**
 * Cloudflare Durable Object that hosts the multi-tenant WebSocket share bridge.
 * Protocol matches bridge/server.mjs so desktop + phone clients keep working.
 */
import { DurableObject } from "cloudflare:workers";

const MAX_REMOTES = 20;
const MAX_ROOMS = 500;

type RoomState = {
  hostId: string | null;
  remotes: string[];
  lastStatus: {
    connected: boolean;
    deviceName?: string;
    deviceId?: string;
  };
};

type SocketMeta = {
  role: "host" | "remote";
  roomId: string;
  name?: string;
};

function normalizeRoom(id: unknown) {
  const raw = String(id || "LOBBY")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 12);
  return raw || "LOBBY";
}

function send(ws: WebSocket, payload: unknown) {
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    /* ignore */
  }
}

export class BridgeHub extends DurableObject {
  private rooms = new Map<string, RoomState>();

  private getRoom(id: unknown): {
    roomId: string;
    room: RoomState | null;
    created: boolean;
  } {
    const roomId = normalizeRoom(id);
    let room = this.rooms.get(roomId);
    if (!room) {
      if (this.rooms.size >= MAX_ROOMS) {
        return { roomId, room: null, created: false };
      }
      room = {
        hostId: null,
        remotes: [],
        lastStatus: { connected: false },
      };
      this.rooms.set(roomId, room);
      return { roomId, room, created: true };
    }
    return { roomId, room, created: false };
  }

  private pruneRoom(roomId: string) {
    const room = this.rooms.get(roomId);
    if (!room) return;
    if (!room.hostId && room.remotes.length === 0) {
      this.rooms.delete(roomId);
    }
  }

  private peersPayload(roomId: string, room: RoomState) {
    return {
      type: "peers",
      room: roomId,
      remotes: room.remotes.length,
      hostOnline: !!room.hostId,
      deviceName: room.lastStatus.deviceName,
    };
  }

  private broadcastPeers(roomId: string, room: RoomState) {
    const payload = this.peersPayload(roomId, room);
    for (const ws of this.ctx.getWebSockets()) {
      const meta = ws.deserializeAttachment() as SocketMeta | null;
      if (!meta || meta.roomId !== roomId) continue;
      send(ws, payload);
    }
  }

  private broadcastRemotes(roomId: string, payload: unknown) {
    for (const ws of this.ctx.getWebSockets()) {
      const meta = ws.deserializeAttachment() as SocketMeta | null;
      if (!meta || meta.roomId !== roomId || meta.role !== "remote") continue;
      send(ws, payload);
    }
  }

  private findSocket(id: string | null) {
    if (!id) return null;
    for (const ws of this.ctx.getWebSockets()) {
      const meta = ws.deserializeAttachment() as (SocketMeta & { tag?: string }) | null;
      if (meta?.tag === id) return ws;
    }
    return null;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.headers.get("Upgrade")?.toLowerCase() === "websocket") {
      const pair = new WebSocketPair();
      const client = pair[0];
      const server = pair[1];
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({
        role: "remote",
        roomId: "LOBBY",
        tag: crypto.randomUUID(),
      } satisfies SocketMeta & { tag: string });
      return new Response(null, { status: 101, webSocket: client });
    }

    if (url.pathname.endsWith("/health") || url.pathname.endsWith("/status") || url.searchParams.get("health") === "1") {
      return Response.json({
        ok: true,
        rooms: this.rooms.size,
        maxRooms: MAX_ROOMS,
        maxRemotesPerRoom: MAX_REMOTES,
        sockets: this.ctx.getWebSockets().length,
      });
    }

    return new Response(
      `Web Open Arduino Controller Cloudflare bridge\nRooms: ${this.rooms.size}/${MAX_ROOMS}\n`,
      { headers: { "Content-Type": "text/plain" } }
    );
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(typeof message === "string" ? message : new TextDecoder().decode(message));
    } catch {
      return;
    }

    if (msg.type === "hello") {
      const role = msg.role === "host" ? "host" : "remote";
      const name = typeof msg.deviceName === "string" ? msg.deviceName : undefined;
      const { roomId, room, created } = this.getRoom(msg.room);
      if (!room) {
        send(ws, {
          type: "error",
          message: "Bridge is at capacity. Try again later.",
        });
        ws.close(1013, "capacity");
        return;
      }

      const prev = (ws.deserializeAttachment() || {}) as SocketMeta & { tag?: string };
      const tag = prev.tag || crypto.randomUUID();
      const meta: SocketMeta & { tag: string } = { role, roomId, name, tag };
      ws.serializeAttachment(meta);

      if (role === "host") {
        if (room.hostId && room.hostId !== tag) {
          const old = this.findSocket(room.hostId);
          if (old) {
            send(old, {
              type: "error",
              message: "Another host took over this room",
            });
            try {
              old.close(1000, "replaced");
            } catch {
              /* ignore */
            }
          }
        }
        room.hostId = tag;
        room.remotes = room.remotes.filter((id) => id !== tag);
        send(ws, {
          type: "welcome",
          room: roomId,
          hostOnline: true,
          remotes: room.remotes.length,
          multiDevice: true,
          maxRemotes: MAX_REMOTES,
        });
        room.lastStatus = {
          connected: true,
          deviceName: name || room.lastStatus.deviceName || "Arduino",
          deviceId: room.lastStatus.deviceId,
        };
        this.broadcastRemotes(roomId, {
          type: "status",
          connected: true,
          deviceName: room.lastStatus.deviceName,
          deviceId: room.lastStatus.deviceId,
        });
        this.broadcastPeers(roomId, room);
        void created;
        return;
      }

      if (room.remotes.length >= MAX_REMOTES && !room.remotes.includes(tag)) {
        send(ws, {
          type: "error",
          message: `Room ${roomId} is full (${MAX_REMOTES} remotes).`,
        });
        ws.close(1013, "full");
        return;
      }

      if (!room.remotes.includes(tag)) room.remotes.push(tag);
      send(ws, {
        type: "welcome",
        room: roomId,
        hostOnline: !!room.hostId,
        remotes: room.remotes.length,
        multiDevice: true,
        maxRemotes: MAX_REMOTES,
      });
      if (room.lastStatus.connected) {
        send(ws, {
          type: "status",
          connected: true,
          deviceName: room.lastStatus.deviceName || "Arduino",
          deviceId: room.lastStatus.deviceId,
        });
      }
      this.broadcastPeers(roomId, room);
      return;
    }

    const info = ws.deserializeAttachment() as (SocketMeta & { tag?: string }) | null;
    if (!info) return;
    const room = this.rooms.get(info.roomId);
    if (!room) return;

    if (msg.type === "tx") {
      const host = this.findSocket(room.hostId);
      if (host) {
        send(host, { ...msg, from: info.name || "remote" });
      } else {
        send(ws, { type: "error", message: "No host is sharing in this room" });
      }
      return;
    }

    if (msg.type === "rx" || msg.type === "status") {
      if (msg.type === "status") {
        room.lastStatus = {
          connected: !!msg.connected,
          deviceName: typeof msg.deviceName === "string" ? msg.deviceName : undefined,
          deviceId: typeof msg.deviceId === "string" ? msg.deviceId : undefined,
        };
      }
      this.broadcastRemotes(info.roomId, msg);
      return;
    }

    if (msg.type === "ping") {
      send(ws, {
        type: "pong",
        room: info.roomId,
        remotes: room.remotes.length,
      });
    }
  }

  async webSocketClose(ws: WebSocket) {
    const info = ws.deserializeAttachment() as (SocketMeta & { tag?: string }) | null;
    if (!info?.tag) return;
    const room = this.rooms.get(info.roomId);
    if (!room) return;

    if (info.role === "host" && room.hostId === info.tag) {
      room.hostId = null;
      room.lastStatus = {
        connected: false,
        deviceName: room.lastStatus.deviceName,
      };
      this.broadcastRemotes(info.roomId, { type: "host_offline" });
      this.broadcastRemotes(info.roomId, { type: "status", connected: false });
      this.broadcastPeers(info.roomId, room);
    }

    if (info.role === "remote") {
      room.remotes = room.remotes.filter((id) => id !== info.tag);
      this.broadcastPeers(info.roomId, room);
    }

    this.pruneRoom(info.roomId);
  }

  async webSocketError(ws: WebSocket) {
    await this.webSocketClose(ws);
  }
}
