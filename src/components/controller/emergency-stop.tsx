"use client";

import { OctagonX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useControllerSend } from "@/components/controller/use-controller-send";

export function EmergencyStop() {
  const { connected, fire } = useControllerSend();

  return (
    <Button
      variant="danger"
      className="w-full"
      disabled={!connected}
      onClick={() => fire("STOP")}
    >
      <OctagonX size={16} />
      Emergency Stop
    </Button>
  );
}
