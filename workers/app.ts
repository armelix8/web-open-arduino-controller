/**
 * Cloudflare Worker entry: Next.js (OpenNext) + WebSocket share bridge.
 * /bridge upgrades are handled by the BridgeHub Durable Object.
 */
// Generated at `opennextjs-cloudflare build` time.
// @ts-expect-error — `.open-next/worker.js` exists after build
import { default as handler } from "../.open-next/worker.js";
import { BridgeHub } from "../bridge/cloudflare/bridge-hub";

export { BridgeHub };

type Env = {
  BRIDGE_HUB: DurableObjectNamespace;
};

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/bridge" || url.pathname === "/bridge/") {
      const id = env.BRIDGE_HUB.idFromName("global");
      return env.BRIDGE_HUB.get(id).fetch(request);
    }
    return handler.fetch(request, env, ctx);
  },
};
