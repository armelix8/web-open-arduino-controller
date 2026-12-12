"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useControllerSend } from "@/components/controller/use-controller-send";

export function DpadPanel() {
  const { connected, fire } = useControllerSend();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Direction Pad</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-3 place-items-center gap-2">
        <div />
        <Button
          size="icon"
          disabled={!connected}
          onClick={() => fire("FORWARD")}
        >
          <ArrowUp size={18} />
        </Button>
        <div />
        <Button size="icon" disabled={!connected} onClick={() => fire("LEFT")}>
          <ArrowLeft size={18} />
        </Button>
        <Button
          size="icon"
          variant="danger"
          disabled={!connected}
          onClick={() => fire("STOP")}
        >
          <Square size={16} />
        </Button>
        <Button
          size="icon"
          disabled={!connected}
          onClick={() => fire("RIGHT")}
        >
          <ArrowRight size={18} />
        </Button>
        <div />
        <Button
          size="icon"
          disabled={!connected}
          onClick={() => fire("BACKWARD")}
        >
          <ArrowDown size={18} />
        </Button>
        <div />
      </CardContent>
    </Card>
  );
}
