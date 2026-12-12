import type { Metadata } from "next";
import { Chakra_Petch, Hanken_Grotesk } from "next/font/google";
import { LandingPage } from "@/components/landing/landing-page";

const landingHead = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-landing-head",
  display: "swap",
});

const landingBody = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-landing-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Open Arduino Controller: control your board from the browser",
  description:
    "Control Arduino boards from your browser over USB, Bluetooth or Wi-Fi. No install needed.",
};

export default function HomePage() {
  return (
    <div className={`${landingHead.variable} ${landingBody.variable}`}>
      <LandingPage />
    </div>
  );
}
