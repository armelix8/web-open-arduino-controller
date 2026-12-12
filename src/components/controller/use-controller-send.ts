"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useConnectionStore } from "@/lib/store/connection";
import { useMounted } from "@/lib/use-mounted";

async function safeSend(send: (m: string) => Promise<void>, cmd: string) {
  try {
    await send(cmd);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "Send failed");
  }
}

/** Shared connect-gated command sender for controller panels. */
export function useControllerSend() {
  const send = useConnectionStore((s) => s.send);
  const status = useConnectionStore((s) => s.status);
  const mounted = useMounted();
  const connected = mounted && status === "connected";

  const fire = useCallback(
    (cmd: string) => {
      if (!connected) {
        toast.error("Connect a device first");
        return;
      }
      void safeSend(send, cmd);
    },
    [connected, send]
  );

  const sendRaw = useCallback(
    (cmd: string) => {
      if (!connected) return;
      void safeSend(send, cmd);
    },
    [connected, send]
  );

  return { connected, fire, sendRaw };
}
