"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useControllerSend } from "@/components/controller/use-controller-send";

export function LedPanel() {
  const { connected, fire } = useControllerSend();

  return (
    <Card>
      <CardHeader>
        <CardTitle>LED</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        <Button disabled={!connected} onClick={() => fire("LED_ON")}>
          LED ON
        </Button>
        <Button
          variant="secondary"
          disabled={!connected}
          onClick={() => fire("LED_OFF")}
        >
          LED OFF
        </Button>
      </CardContent>
    </Card>
  );
}
