import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-amber-400 text-[var(--accent-ink)] hover:brightness-110 border-2 border-amber-400",
        secondary:
          "bg-transparent text-white hover:bg-white/5 border-2 border-[var(--line)]",
        outline:
          "border-2 border-[var(--line)] bg-transparent hover:bg-white/5 text-white",
        ghost: "hover:bg-white/10 text-white",
        danger:
          "bg-[var(--danger)] text-white hover:brightness-110 border-2 border-[var(--danger)]",
        success:
          "bg-[var(--success)] text-[var(--accent-ink)] hover:brightness-110 border-2 border-[var(--success)]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-md px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, disabled = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
        disabled={disabled}
        // Browser extensions / SSR boolean attr quirks can trip hydration on <button>
        suppressHydrationWarning
      />
    );
  }
);
Button.displayName = "Button";
