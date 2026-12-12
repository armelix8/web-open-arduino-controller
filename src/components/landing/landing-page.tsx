"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/brand/brand-mark";
import styles from "./landing.module.css";

type CompatResult = {
  state: "ok" | "partial" | "bad";
  title: string;
  body: string;
  serial: boolean;
  ble: boolean;
  bridge: boolean;
};

function browserLabel(): string {
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let name = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "your browser";
  if (isIOS) name = `${name} on iOS`;
  return name;
}

function detectCompat(): CompatResult {
  const name = browserLabel();
  const serial = "serial" in navigator;
  const ble = "bluetooth" in navigator;
  const secure = window.isSecureContext !== false;
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (serial && ble && secure) {
    return {
      state: "ok",
      title: "Your browser is ready.",
      body: `You are using ${name}. You can connect by USB or Bluetooth.`,
      serial: true,
      ble: true,
      bridge: true,
    };
  }

  if ((serial || ble) && secure) {
    return {
      state: "partial",
      title: "Your browser supports part of it.",
      body: `You are using ${name}. ${
        serial
          ? "USB works, but Bluetooth does not."
          : "Bluetooth works, but USB does not."
      } For both, open this page in Chrome or Edge on a computer.`,
      serial: serial && secure,
      ble: ble && secure,
      bridge: true,
    };
  }

  return {
    state: "bad",
    title: "This browser can’t connect to boards directly.",
    body: `You are using ${name}. To connect by USB or Bluetooth, open this page in Chrome or Edge on a computer or Android phone.${
      isIOS
        ? " iPhones and iPads don’t support these features in any browser, but you can still use the Wi‑Fi bridge."
        : " You can still use the Wi‑Fi bridge."
    }`,
    serial: false,
    ble: false,
    bridge: true,
  };
}

function noticeStateClass(state: CompatResult["state"] | "check"): string {
  if (state === "ok") return styles.noticeOk;
  if (state === "partial") return styles.noticePartial;
  if (state === "bad") return styles.noticeBad;
  return "";
}

export function LandingPage() {
  const [compat, setCompat] = useState<CompatResult | null>(null);

  useEffect(() => {
    setCompat(detectCompat());
  }, []);

  const state = compat?.state ?? "check";

  return (
    <div className={styles.root}>
      <div className={styles.wrap}>
        <nav className={styles.nav} aria-label="Primary">
          <a className={styles.brand} href="#top" aria-label="boardremote home">
            <BrandMark withWordmark size="sm" />
          </a>
          <Link className={styles.btnGhost} href="/connect">
            Open the app
          </Link>
        </nav>

        <header className={styles.hero} id="top">
          <ul className={styles.pins} aria-hidden="true">
            <li className={styles.pinOn} />
            <li />
            <li className={styles.pinOn} />
            <li />
            <li />
            <li className={styles.pinOn} />
            <li />
            <li />
          </ul>

          <div className={styles.heroBrand}>
            <BrandMark withWordmark size="lg" />
          </div>
          <h1 className={styles.title}>
            Control any board from the browser.
          </h1>
          <p className={`${styles.lead} ${styles.muted}`}>
            Connect over USB, Bluetooth or Wi‑Fi. Send commands, read sensors and
            build simple automations. There is nothing to install.
          </p>

          <div className={styles.cta}>
            <Link className={styles.btn} href="/connect">
              Connect a board
            </Link>
            <a className={styles.btnGhost} href="#start">
              How it works
            </a>
          </div>

          <div
            className={`${styles.notice} ${noticeStateClass(state)}`}
            id="compat"
            role="status"
            aria-live="polite"
          >
            <h2 className={styles.noticeTitle}>
              {compat?.title ?? "Checking your browser…"}
            </h2>
            <p className={`${styles.paragraph} ${styles.muted}`}>
              {compat?.body ?? "One moment."}
            </p>
            {compat ? (
              <ul className={styles.noticeList}>
                <li>
                  <span
                    className={`${styles.tick} ${
                      compat.serial ? styles.tickY : styles.tickN
                    }`}
                  >
                    {compat.serial ? "Yes" : "No"}
                  </span>
                  USB Serial
                </li>
                <li>
                  <span
                    className={`${styles.tick} ${
                      compat.ble ? styles.tickY : styles.tickN
                    }`}
                  >
                    {compat.ble ? "Yes" : "No"}
                  </span>
                  Bluetooth (BLE)
                </li>
                <li>
                  <span className={`${styles.tick} ${styles.tickY}`}>Yes</span>
                  Wi‑Fi bridge
                </li>
              </ul>
            ) : null}
          </div>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>What you can do</h2>
          <div className={styles.feat}>
            <div>
              <h3 className={styles.cardTitle}>Connect your way</h3>
              <p>
                USB cable, Bluetooth Low Energy, HC‑05 and HC‑06 modules, or a
                Wi‑Fi bridge for remote access.
              </p>
            </div>
            <div>
              <h3 className={styles.cardTitle}>Send commands</h3>
              <p>
                Use the on‑screen controller or the serial terminal to talk to
                your board in real time.
              </p>
            </div>
            <div>
              <h3 className={styles.cardTitle}>Watch sensors</h3>
              <p>See live readings and keep a history you can look back on.</p>
            </div>
            <div>
              <h3 className={styles.cardTitle}>Automate</h3>
              <p>
                Set rules that run on their own, such as turning a relay on when
                a reading crosses a limit.
              </p>
            </div>
            <div>
              <h3 className={styles.cardTitle}>Generate code</h3>
              <p>
                Get a starter sketch that matches the commands the controller
                sends.
              </p>
            </div>
            <div>
              <h3 className={styles.cardTitle}>Beginner and Advanced modes</h3>
              <p>
                Start with a simple view, then switch to full controls when you
                are ready.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section} id="start">
          <h2 className={styles.sectionTitle}>Connect in three steps</h2>
          <ol className={styles.steps}>
            <li>
              <h3 className={styles.cardTitle}>Upload the starter sketch</h3>
              <p className={`${styles.paragraph} ${styles.muted}`}>
                Open Code Gen in the app, copy the sketch, and upload it to your
                board with the Arduino IDE.
              </p>
            </li>
            <li>
              <h3 className={styles.cardTitle}>Plug in or pair</h3>
              <p className={`${styles.paragraph} ${styles.muted}`}>
                For USB, plug in the cable. For Bluetooth, power the board and
                keep it close. HC‑05 and HC‑06 modules must be paired in your
                system settings first.
              </p>
            </li>
            <li>
              <h3 className={styles.cardTitle}>Press Connect</h3>
              <p className={`${styles.paragraph} ${styles.muted}`}>
                Choose your connection type, pick your board in the browser
                prompt, and the terminal will start showing data.
              </p>
            </li>
          </ol>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Which browsers work</h2>
          <p className={`${styles.paragraph} ${styles.muted}`}>
            USB and Bluetooth use browser features that only some browsers offer.
            The Wi‑Fi bridge works in any browser.
          </p>
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Browser</th>
                  <th scope="col">USB Serial</th>
                  <th scope="col">Bluetooth (BLE)</th>
                  <th scope="col">Wi‑Fi bridge</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Chrome or Edge on Windows, macOS, Linux, ChromeOS</td>
                  <td className={styles.yes}>Yes</td>
                  <td className={styles.yes}>Yes</td>
                  <td className={styles.yes}>Yes</td>
                </tr>
                <tr>
                  <td>Chrome on Android</td>
                  <td className={styles.partial}>Limited</td>
                  <td className={styles.yes}>Yes</td>
                  <td className={styles.yes}>Yes</td>
                </tr>
                <tr>
                  <td>Safari, Firefox, and any browser on iPhone or iPad</td>
                  <td className={styles.no}>No</td>
                  <td className={styles.no}>No</td>
                  <td className={styles.yes}>Yes</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className={`${styles.paragraph} ${styles.muted}`}>
            Support changes over time, so the check at the top of this page is
            the most reliable answer for your device.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Questions</h2>
          <details className={styles.faq}>
            <summary>Which boards are supported?</summary>
            <p className={`${styles.paragraph} ${styles.muted}`}>
              Any board that talks serial works, including Uno, Nano and Mega over
              USB, ESP32 over USB or BLE, and boards with HC‑05, HC‑06 or BLE
              modules.
            </p>
          </details>
          <details className={styles.faq}>
            <summary>Is it free?</summary>
            <p className={`${styles.paragraph} ${styles.muted}`}>
              Yes. It runs in your browser and does not need an account to connect
              to a board.
            </p>
          </details>
          <details className={styles.faq}>
            <summary>Is my board safe to control remotely?</summary>
            <p className={`${styles.paragraph} ${styles.muted}`}>
              Only share the remote link with people you trust, and do not connect
              anything that could cause harm if switched unexpectedly, such as
              heaters or motors, without a physical safety cutoff.
            </p>
          </details>
          <details className={styles.faq}>
            <summary>Nothing happens after I connect. What now?</summary>
            <p className={`${styles.paragraph} ${styles.muted}`}>
              Check that the starter sketch is uploaded, the baud rate matches,
              and no other program, such as the Arduino IDE serial monitor, is
              using the port.
            </p>
          </details>
        </section>

        <footer className={styles.footer}>
          <p>
            boardremote is an independent project. Arduino is a trademark of
            Arduino AG and is not affiliated with this site.
          </p>
        </footer>
      </div>
    </div>
  );
}
