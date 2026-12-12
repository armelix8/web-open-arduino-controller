"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { InfoHint } from "@/components/ui/info-hint";
import { useControllerSend } from "@/components/controller/use-controller-send";
import { HELP } from "@/lib/help-text";
import { PROTOCOL_COMMANDS } from "@/lib/protocol";

export function PwmPanel() {
  const { connected, fire } = useControllerSend();
  const [pwm, setPwm] = useState(128);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          PWM / Brightness
          <InfoHint label="PWM" text={HELP.pwm} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between text-sm text-slate-400">
          <span>Level</span>
          <span className="text-amber-300">{pwm}</span>
        </div>
        <Slider
          min={0}
          max={255}
          step={1}
          value={[pwm]}
          disabled={!connected}
          onValueChange={([v]) => setPwm(v)}
          onValueCommit={([v]) => fire(PROTOCOL_COMMANDS.pwm(v))}
        />
      </CardContent>
    </Card>
  );
}
