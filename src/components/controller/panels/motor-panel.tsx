"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useControllerSend } from "@/components/controller/use-controller-send";

export function MotorPanel() {
  const { connected, fire } = useControllerSend();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Motor</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        <Button
          variant="success"
          disabled={!connected}
          onClick={() => fire("MOTOR_START")}
        >
          Motor Start
        </Button>
        <Button
          variant="secondary"
          disabled={!connected}
          onClick={() => fire("MOTOR_STOP")}
        >
          Motor Stop
        </Button>
      </CardContent>
    </Card>
  );
}
