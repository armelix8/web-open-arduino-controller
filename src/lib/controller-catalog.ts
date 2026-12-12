export type ControllerSlug =
  | "led"
  | "rgb"
  | "motor"
  | "servo"
  | "pwm"
  | "relay"
  | "joystick"
  | "dpad"
  | "keypad"
  | "voice";

export type ControllerCategory =
  | "Lights"
  | "Motors & Motion"
  | "Outputs"
  | "Input & Controls";

export type ControllerDef = {
  slug: ControllerSlug;
  title: string;
  description: string;
  category: ControllerCategory;
  /** Hidden from the picker when Beginner mode is on. */
  advanced?: boolean;
  emoji: string;
};

export const CONTROLLERS: ControllerDef[] = [
  {
    slug: "led",
    title: "LED / Button",
    description: "Turn an LED on or off with simple buttons.",
    category: "Lights",
    emoji: "💡",
  },
  {
    slug: "rgb",
    title: "RGB Color",
    description: "Pick a color and send it to an RGB LED.",
    category: "Lights",
    emoji: "🎨",
  },
  {
    slug: "motor",
    title: "Motor",
    description: "Start or stop a motor.",
    category: "Motors & Motion",
    emoji: "⚙️",
  },
  {
    slug: "servo",
    title: "Servo",
    description: "Move a servo to a specific angle.",
    category: "Motors & Motion",
    emoji: "🦾",
  },
  {
    slug: "pwm",
    title: "PWM / Brightness",
    description: "Slide PWM to change brightness or motor speed.",
    category: "Motors & Motion",
    emoji: "📶",
  },
  {
    slug: "relay",
    title: "Relays & Outputs",
    description: "Toggle relays, fan, and pump outputs.",
    category: "Outputs",
    emoji: "🔌",
  },
  {
    slug: "joystick",
    title: "Joystick",
    description: "Drag to send X/Y joystick values.",
    category: "Input & Controls",
    emoji: "🕹️",
  },
  {
    slug: "dpad",
    title: "Direction Pad",
    description: "Forward, back, left, right, and stop.",
    category: "Input & Controls",
    emoji: "🎮",
  },
  {
    slug: "keypad",
    title: "Keypad",
    description: "Enter digits and send a keypad command.",
    category: "Input & Controls",
    emoji: "🔢",
    advanced: true,
  },
  {
    slug: "voice",
    title: "Voice Command",
    description: "Speak or type phrases that map to commands.",
    category: "Input & Controls",
    emoji: "🎤",
    advanced: true,
  },
];

export const CONTROLLER_BY_SLUG = Object.fromEntries(
  CONTROLLERS.map((c) => [c.slug, c])
) as Record<ControllerSlug, ControllerDef>;

export function isControllerSlug(value: string): value is ControllerSlug {
  return value in CONTROLLER_BY_SLUG;
}

export function controllersForMode(mode: "beginner" | "advanced") {
  return CONTROLLERS.filter((c) => mode === "advanced" || !c.advanced);
}
