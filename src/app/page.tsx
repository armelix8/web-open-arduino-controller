import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "boardremote — Control any board from the browser",
  description:
    "Connect over USB, Bluetooth or Wi‑Fi. Send commands, read sensors and build simple automations. Nothing to install.",
};

export default function HomePage() {
  return <LandingPage />;
}
