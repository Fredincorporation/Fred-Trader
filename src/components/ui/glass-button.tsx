import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type GlassButtonVariant = "primary" | "secondary" | "ghost";

const variantStyles: Record<GlassButtonVariant, string> = {
  primary:
    "bg-cyan-400/16 text-cyan-100 ring-1 ring-cyan-300/18 hover:bg-cyan-400/22",
  secondary:
    "bg-white/6 text-slate-100 ring-1 ring-white/10 hover:bg-white/10",
  ghost:
    "bg-transparent text-slate-200 ring-1 ring-transparent hover:bg-white/6 hover:ring-white/8",
};

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant;
}

export function GlassButton({
  className,
  variant = "secondary",
  type = "button",
  ...props
}: GlassButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-300/35 disabled:cursor-not-allowed disabled:opacity-60",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
