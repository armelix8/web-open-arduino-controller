import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Open Arduino Controller: control your board from the browser",
  description:
    "Control Arduino boards from your browser over USB, Bluetooth or Wi-Fi. No install needed.",
};

export default function HomePage() {
  return <LandingPage />;
}
