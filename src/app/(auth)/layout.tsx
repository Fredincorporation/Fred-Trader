import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(98,210,255,0.16),_transparent_35%),radial-gradient(circle_at_80%_20%,_rgba(75,225,178,0.1),_transparent_18%)]" />
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}
