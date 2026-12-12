"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useControllerSend } from "@/components/controller/use-controller-send";

export function KeypadPanel() {
  const { connected, fire } = useControllerSend();
  const [keypad, setKeypad] = useState("");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Keypad</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input value={keypad} readOnly placeholder="Entry" />
        <div className="grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(
            (k) => (
              <Button
                key={k}
                variant="secondary"
                disabled={!connected}
                onClick={() => setKeypad((v) => v + k)}
              >
                {k}
              </Button>
            )
          )}
          <Button
            variant="outline"
            disabled={!connected}
            onClick={() => setKeypad("")}
          >
            Cancel
          </Button>
          <Button
            className="col-span-2"
            disabled={!connected || !keypad}
            onClick={() => {
              fire(`KEYPAD:${keypad}`);
              setKeypad("");
            }}
          >
            OK
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
