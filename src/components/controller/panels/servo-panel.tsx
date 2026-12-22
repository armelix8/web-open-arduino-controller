"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { InfoHint } from "@/components/ui/info-hint";
import { useControllerSend } from "@/components/controller/use-controller-send";
import { HELP } from "@/lib/help-text";
import { PROTOCOL_COMMANDS } from "@/lib/protocol";

export function ServoPanel() {
  const { connected, fire } = useControllerSend();
  const [servo, setServo] = useState(90);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          Servo Control
          <InfoHint label="Servo" text={HELP.servo} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between text-sm text-slate-400">
          <span>Position</span>
          <span className="text-amber-300">{servo}°</span>
        </div>
        <Slider
          min={0}
          max={180}
          step={1}
          value={[servo]}
          disabled={!connected}
          onValueChange={([v]) => setServo(v)}
          onValueCommit={([v]) => fire(PROTOCOL_COMMANDS.servo(v))}
        />
        <div className="grid grid-cols-3 gap-2">
          {[0, 90, 180].map((deg) => (
            <Button
              key={deg}
              variant="secondary"
              disabled={!connected}
              onClick={() => {
                setServo(deg);
                fire(PROTOCOL_COMMANDS.servo(deg));
              }}
            >
              {deg}°
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
