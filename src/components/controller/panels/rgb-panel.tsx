"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InfoHint } from "@/components/ui/info-hint";
import { useControllerSend } from "@/components/controller/use-controller-send";
import { HELP } from "@/lib/help-text";
import { PROTOCOL_COMMANDS } from "@/lib/protocol";

export function RgbPanel() {
  const { connected, fire } = useControllerSend();
  const [rgb, setRgb] = useState({ r: 255, g: 120, b: 50 });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          RGB Color
          <InfoHint label="RGB" text={HELP.rgb} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <input
          type="color"
          className="h-12 w-full cursor-pointer rounded-xl border border-white/10 bg-transparent"
          value={`#${[rgb.r, rgb.g, rgb.b]
            .map((v) => v.toString(16).padStart(2, "0"))
            .join("")}`}
          disabled={!connected}
          onChange={(e) => {
            const hex = e.target.value;
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            setRgb({ r, g, b });
            fire(PROTOCOL_COMMANDS.rgb(r, g, b));
          }}
        />
        <div className="font-mono text-xs text-slate-400">
          {rgb.r},{rgb.g},{rgb.b}
        </div>
      </CardContent>
    </Card>
  );
}
