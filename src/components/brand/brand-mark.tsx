import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  /** Show the boardremote wordmark next to the mark. */
  withWordmark?: boolean;
  size?: "sm" | "md" | "lg";
};

const markSize = { sm: 28, md: 36, lg: 56 } as const;
const wordClass = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-4xl sm:text-5xl",
} as const;

/** boardremote chip mark + optional two-tone wordmark. */
export function BrandMark({
  className,
  withWordmark = false,
  size = "md",
}: BrandMarkProps) {
  const px = markSize[size];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 text-[var(--foreground)]",
        className
      )}
    >
      <Image
        src="/brand/mark-96.png"
        alt=""
        width={px}
        height={px}
        className="shrink-0"
        priority={size === "lg"}
      />
      {withWordmark ? (
        <span
          className={cn(
            "font-[family-name:var(--font-display)] font-bold tracking-tight leading-none",
            wordClass[size]
          )}
        >
          <span className="text-white">board</span>
          <span className="text-[var(--accent)]">remote</span>
        </span>
      ) : null}
    </span>
  );
}

export function BrandTagline({ className }: { className?: string }) {
  return (
    <p className={cn("text-[var(--muted)]", className)}>
      Control any board from the browser.
    </p>
  );
}
