"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { InfoHint } from "@/components/ui/info-hint";
import { useControllerSend } from "@/components/controller/use-controller-send";
import { HELP } from "@/lib/help-text";
import { PROTOCOL_COMMANDS } from "@/lib/protocol";

export function RelayPanel() {
  const { connected, fire } = useControllerSend();
  const [relays, setRelays] = useState({
    r1: false,
    r2: false,
    fan: false,
    pump: false,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          Relays &amp; Outputs
          <InfoHint label="Relay" text={HELP.relay} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(
          [
            ["Relay 1", "r1", 1],
            ["Relay 2", "r2", 2],
            ["Fan", "fan", 3],
            ["Pump", "pump", 4],
          ] as const
        ).map(([label, key, n]) => (
          <div key={key} className="flex items-center justify-between">
            <span className="text-sm text-slate-300">{label}</span>
            <Switch
              checked={relays[key]}
              disabled={!connected}
              onCheckedChange={(v) => {
                setRelays((s) => ({ ...s, [key]: v }));
                fire(PROTOCOL_COMMANDS.relay(n, v));
              }}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
