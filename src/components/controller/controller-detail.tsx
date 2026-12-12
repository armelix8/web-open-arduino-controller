"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ControllerPanel } from "@/components/controller/controller-panel";
import { EmergencyStop } from "@/components/controller/emergency-stop";
import {
  CONTROLLER_BY_SLUG,
  type ControllerSlug,
} from "@/lib/controller-catalog";
import { useUiMode } from "@/lib/store/ui-mode";
import { useConnectionStore } from "@/lib/store/connection";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export function ControllerDetail({ slug }: { slug: ControllerSlug }) {
  const mode = useUiMode((s) => s.mode);
  const status = useConnectionStore((s) => s.status);
  const mounted = useMounted();
  const connected = mounted && status === "connected";
  const def = CONTROLLER_BY_SLUG[slug];

  if (def.advanced && mode === "beginner") {
    return (
      <div className="space-y-6">
        <BackLink />
        <div className="rounded-md border border-amber-400/20 bg-amber-400/5 p-5 text-sm text-[var(--muted)]">
          <p className="font-medium text-amber-200">
            {def.title} is Advanced-only.
          </p>
          <p className="mt-2 text-slate-400">
            Switch to Advanced mode in the sidebar, or{" "}
            <Link href="/controller" className="text-amber-300 underline">
              pick another controller
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <BackLink />

      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-amber-400/80">
          {def.category}
        </p>
        <h1 className="page-title mt-2 flex items-center gap-3 text-3xl text-white md:text-4xl">
          <span aria-hidden>{def.emoji}</span>
          {def.title}
        </h1>
        <p className="mt-2 text-slate-400">{def.description}</p>
        <p
          className={cn(
            "mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs",
            connected
              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
              : "border-rose-400/30 bg-rose-400/10 text-rose-300"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              connected ? "bg-emerald-400" : "bg-rose-400"
            )}
          />
          {connected ? "Connected" : "Disconnected — connect a device first"}
        </p>
      </div>

      <EmergencyStop />
      <ControllerPanel slug={slug} />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/controller"
      className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
    >
      <ArrowLeft size={16} />
      All controllers
    </Link>
  );
}
