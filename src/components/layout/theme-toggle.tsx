"use client";

import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";

import { GlassButton } from "@/components/ui/glass-button";
import { useMounted } from "@/hooks";

export function ThemeToggle() {
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();

  if (!mounted) {
    return <GlassButton className="w-11 rounded-full px-0" aria-label="Toggle theme" />;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <GlassButton
      className="w-11 rounded-full px-0"
      aria-label="Toggle theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <SunMedium className="size-4" /> : <MoonStar className="size-4" />}
    </GlassButton>
  );
}
