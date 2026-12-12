"use client";

import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InfoHint } from "@/components/ui/info-hint";
import { useControllerSend } from "@/components/controller/use-controller-send";
import { HELP } from "@/lib/help-text";
import { PROTOCOL_COMMANDS } from "@/lib/protocol";

export function JoystickPanel() {
  const { connected, fire, sendRaw } = useControllerSend();
  const joyRef = useRef<HTMLDivElement>(null);
  const [joy, setJoy] = useState({ x: 0, y: 0 });

  function onJoyPointer(e: React.PointerEvent) {
    if (!joyRef.current || !connected) return;
    const rect = joyRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width / 2)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height / 2)));
    const x = Math.round(((dx + 1) / 2) * 255);
    const y = Math.round(((1 - dy) / 2) * 255);
    setJoy({ x, y });
    sendRaw(PROTOCOL_COMMANDS.joystick(x, y));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          Joystick
          <InfoHint label="Joystick" text={HELP.joystick} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          ref={joyRef}
          onPointerDown={onJoyPointer}
          onPointerMove={(e) => e.buttons === 1 && onJoyPointer(e)}
          onPointerUp={() => {
            setJoy({ x: 128, y: 128 });
            if (connected) fire(PROTOCOL_COMMANDS.joystick(128, 128));
          }}
          className="relative mx-auto aspect-square w-48 cursor-crosshair touch-none rounded-full border border-cyan-400/30 bg-gradient-to-br from-slate-900 to-slate-800 shadow-inner"
        >
          <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.6)]" />
        </div>
        <div className="mt-3 text-center font-mono text-xs text-slate-400">
          X={joy.x} · Y={joy.y}
        </div>
      </CardContent>
    </Card>
  );
}
