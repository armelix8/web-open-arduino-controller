import {
  BaseTransport,
  type DeviceInfo,
  type TransportCapabilities,
} from "./types";

const RECENT_KEY = "oac-wifi-hosts";
const DEFAULT_PORT = 81;
const DEFAULT_PATH = "/ws";

export type WifiConnectOptions = {
  host?: string;
  port?: number;
  path?: string;
  autoReconnect?: boolean;
};

/**
 * Direct WebSocket link to an ESP32 (or similar) on the same LAN.
 * Expects a board sketch serving text frames at ws://{ip}:{port}/ws
 */
export class WifiTransport extends BaseTransport {
  readonly kind = "wifi" as const;
  readonly capabilities: TransportCapabilities = {
    canScan: false,
    canReconnect: true,
    requiresSecureContext: false,
    label: "ESP32 Wi‑Fi (LAN)",
    description:
      "Connect to a board on your Wi‑Fi by IP address. Works best when this app is opened over http:// on the same network.",
  };

  private socket: WebSocket | null = null;
  private url = "";
  private host = "";
  private port = DEFAULT_PORT;
  private path = DEFAULT_PATH;
  private autoReconnect = true;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private intentionalClose = false;
  private everConnected = false;
  private reconnectAttempts = 0;
  private rxBuffer = "";

  static isSupported() {
    return typeof WebSocket !== "undefined";
  }

  static defaultPort() {
    return DEFAULT_PORT;
  }

  static defaultPath() {
    return DEFAULT_PATH;
  }

  static buildUrl(host: string, port = DEFAULT_PORT, path = DEFAULT_PATH) {
    const cleanedHost = host.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
    const cleanedPath = path.startsWith("/") ? path : `/${path}`;
    const portPart = port && port !== 80 ? `:${port}` : "";
    // LAN boards almost always serve plain ws:// (not TLS).
    return `ws://${cleanedHost}${portPart}${cleanedPath}`;
  }

  static normalizeHost(raw: string) {
    return raw
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/^ws:\/\//i, "")
      .replace(/^wss:\/\//i, "")
      .replace(/\/.*$/, "")
      .replace(/:\d+$/, "");
  }

  static loadRecentHosts(): string[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((v): v is string => typeof v === "string" && v.length > 0)
        .slice(0, 8);
    } catch {
      return [];
    }
  }

  static rememberHost(host: string) {
    if (typeof window === "undefined") return;
    const normalized = WifiTransport.normalizeHost(host);
    if (!normalized) return;
    const next = [
      normalized,
      ...WifiTransport.loadRecentHosts().filter((h) => h !== normalized),
    ].slice(0, 8);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota */
    }
  }

  static mixedContentBlocked() {
    if (typeof window === "undefined") return false;
    return window.location.protocol === "https:";
  }

  async connect(options?: WifiConnectOptions): Promise<DeviceInfo> {
    if (!WifiTransport.isSupported()) {
      throw new Error("WebSocket is not available in this browser.");
    }

    const host = WifiTransport.normalizeHost(options?.host || "");
    if (!host) {
      throw new Error("Enter the ESP32 IP address on your Wi‑Fi network.");
    }

    if (WifiTransport.mixedContentBlocked()) {
      throw new Error(
        "This page is HTTPS, so the browser blocks ws:// to a local IP. Open the app over http:// on your LAN (or localhost) to use ESP32 Wi‑Fi, or use USB / BLE / Remote share from a desktop host."
      );
    }

    this.host = host;
    this.port = options?.port || DEFAULT_PORT;
    this.path = options?.path || DEFAULT_PATH;
    this.url = WifiTransport.buildUrl(this.host, this.port, this.path);
    this.autoReconnect = options?.autoReconnect ?? true;
    this.intentionalClose = false;
    this.everConnected = false;
    this.reconnectAttempts = 0;
    this.rxBuffer = "";
    this.setStatus("connecting");

    try {
      await this.openSocket();
    } catch (err) {
      this.autoReconnect = false;
      this.setStatus("error");
      throw err;
    }

    WifiTransport.rememberHost(this.host);
    this.everConnected = true;
    const info: DeviceInfo = {
      id: `wifi-${this.host}:${this.port}`,
      name: `ESP32 ${this.host}`,
      transport: "wifi",
      connectedAt: Date.now(),
    };
    this.device = info;
    this.setStatus("connected");
    this.emit("device", info);
    return info;
  }

  private openSocket() {
    return new Promise<void>((resolve, reject) => {
      let settled = false;
      const finish = (err?: Error) => {
        if (settled) return;
        settled = true;
        if (err) reject(err);
        else resolve();
      };

      let socket: WebSocket;
      try {
        socket = new WebSocket(this.url);
      } catch (err) {
        finish(err instanceof Error ? err : new Error("Invalid Wi‑Fi URL"));
        return;
      }
      this.socket = socket;

      const timeout = setTimeout(() => {
        socket.close();
        finish(
          new Error(
            `Cannot reach ${this.url}. Check the ESP32 is on the same Wi‑Fi, the sketch is running, and the IP/port are correct.`
          )
        );
      }, 8000);

      socket.onopen = () => {
        clearTimeout(timeout);
        finish();
      };

      socket.onerror = () => {
        /* settled by timeout / onclose */
      };

      socket.onmessage = (event) => {
        const raw = String(event.data);
        this.ingest(raw);
      };

      socket.onclose = () => {
        clearTimeout(timeout);
        this.socket = null;
        if (!settled) {
          finish(
            new Error(
              `Cannot reach ${this.url}. Check the ESP32 is on the same Wi‑Fi, the sketch is running, and the IP/port are correct.`
            )
          );
          return;
        }
        if (this.intentionalClose) {
          this.setStatus("disconnected");
          this.device = null;
          this.emit("device", null);
          return;
        }
        this.scheduleReconnect();
      };
    });
  }

  private ingest(chunk: string) {
    this.rxBuffer += chunk;
    let idx = this.rxBuffer.indexOf("\n");
    while (idx >= 0) {
      const line = this.rxBuffer.slice(0, idx).replace(/\r$/, "");
      this.rxBuffer = this.rxBuffer.slice(idx + 1);
      if (line.length > 0) {
        this.emit("message", { data: line, timestamp: Date.now() });
      }
      idx = this.rxBuffer.indexOf("\n");
    }
  }

  private scheduleReconnect() {
    if (!this.autoReconnect || this.intentionalClose || !this.everConnected) {
      if (!this.intentionalClose && this.status !== "disconnected") {
        this.setStatus("disconnected");
        this.device = null;
        this.emit("device", null);
      }
      return;
    }

    if (this.reconnectAttempts >= 8) {
      this.autoReconnect = false;
      this.setStatus("error");
      this.emit("error", `Stopped retrying ${this.url}. Is the ESP32 still online?`);
      this.setStatus("disconnected");
      this.device = null;
      this.emit("device", null);
      return;
    }

    this.reconnectAttempts += 1;
    this.setStatus("reconnecting");
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      void this.openSocket()
        .then(() => {
          this.reconnectAttempts = 0;
          this.setStatus("connected");
          if (this.device) {
            this.device = { ...this.device, connectedAt: Date.now() };
            this.emit("device", this.device);
          }
        })
        .catch(() => {
          this.scheduleReconnect();
        });
    }, Math.min(8000, 800 * this.reconnectAttempts));
  }

  async send(data: string): Promise<void> {
    if (this.status !== "connected" || !this.socket) {
      throw new Error("Not connected to ESP32 Wi‑Fi");
    }
    const payload = data.endsWith("\n") ? data : `${data}\n`;
    this.socket.send(payload);
  }

  async disconnect(): Promise<void> {
    this.intentionalClose = true;
    this.autoReconnect = false;
    this.everConnected = false;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    try {
      this.socket?.close();
    } catch {
      /* ignore */
    }
    this.socket = null;
    this.device = null;
    this.setStatus("disconnected");
    this.emit("device", null);
  }
}
