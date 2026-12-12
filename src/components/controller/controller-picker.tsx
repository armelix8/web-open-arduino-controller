"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  CONTROLLERS,
  controllersForMode,
  type ControllerCategory,
  type ControllerDef,
} from "@/lib/controller-catalog";
import { useUiMode } from "@/lib/store/ui-mode";
import { cn } from "@/lib/utils";

const CATEGORY_ORDER: ControllerCategory[] = [
  "Lights",
  "Motors & Motion",
  "Outputs",
  "Input & Controls",
];

function groupByCategory(items: ControllerDef[]) {
  const map = new Map<ControllerCategory, ControllerDef[]>();
  for (const cat of CATEGORY_ORDER) map.set(cat, []);
  for (const item of items) {
    map.get(item.category)?.push(item);
  }
  return CATEGORY_ORDER.map((cat) => ({
    category: cat,
    items: map.get(cat) ?? [],
  })).filter((g) => g.items.length > 0);
}

export function ControllerPicker() {
  const mode = useUiMode((s) => s.mode);
  const visible = controllersForMode(mode);
  const groups = groupByCategory(visible);
  const hiddenAdvanced =
    mode === "beginner"
      ? CONTROLLERS.filter((c) => c.advanced).length
      : 0;

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <section key={group.category} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
            {group.category}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {group.items.map((item) => (
              <Link
                key={item.slug}
                href={`/controller/${item.slug}`}
                className={cn(
                  "group flex items-start gap-3 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4 transition",
                  "hover:border-amber-400/30 hover:bg-amber-400/5"
                )}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--background)] text-xl"
                  aria-hidden
                >
                  {item.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-medium text-white">{item.title}</span>
                    <ChevronRight
                      size={16}
                      className="shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-amber-300"
                    />
                  </span>
                  <span className="mt-1 block text-sm text-slate-400">
                    {item.description}
                  </span>
                  {item.advanced && (
                    <span className="mt-2 inline-block text-[11px] uppercase tracking-wide text-amber-300/80">
                      Advanced
                    </span>
                  )}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {hiddenAdvanced > 0 && (
        <p className="text-xs text-slate-500">
          Switch to <span className="text-slate-300">Advanced</span> mode in the
          sidebar to show {hiddenAdvanced} more controller
          {hiddenAdvanced === 1 ? "" : "s"} (Keypad, Voice).
        </p>
      )}
    </div>
  );
}
