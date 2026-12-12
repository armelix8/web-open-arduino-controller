"use client";

import type { ComponentType } from "react";
import type { ControllerSlug } from "@/lib/controller-catalog";
import { LedPanel } from "@/components/controller/panels/led-panel";
import { RgbPanel } from "@/components/controller/panels/rgb-panel";
import { MotorPanel } from "@/components/controller/panels/motor-panel";
import { ServoPanel } from "@/components/controller/panels/servo-panel";
import { PwmPanel } from "@/components/controller/panels/pwm-panel";
import { RelayPanel } from "@/components/controller/panels/relay-panel";
import { JoystickPanel } from "@/components/controller/panels/joystick-panel";
import { DpadPanel } from "@/components/controller/panels/dpad-panel";
import { KeypadPanel } from "@/components/controller/panels/keypad-panel";
import { VoicePanel } from "@/components/controller/panels/voice-panel";

const PANELS: Record<ControllerSlug, ComponentType> = {
  led: LedPanel,
  rgb: RgbPanel,
  motor: MotorPanel,
  servo: ServoPanel,
  pwm: PwmPanel,
  relay: RelayPanel,
  joystick: JoystickPanel,
  dpad: DpadPanel,
  keypad: KeypadPanel,
  voice: VoicePanel,
};

export function ControllerPanel({ slug }: { slug: ControllerSlug }) {
  const Panel = PANELS[slug];
  return <Panel />;
}
