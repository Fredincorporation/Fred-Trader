"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";

import { registerAction, loginAction, type AuthActionState } from "@/app/(auth)/actions";
import { GlassButton } from "@/components/ui/glass-button";
import { Panel } from "@/components/ui/panel";

interface AuthCardProps {
  mode: "login" | "register";
}

const copy = {
  login: {
    title: "Welcome back to FlowbitX",
    description:
      "Sign in to sync preferences, alerts, watchlists, and future AI history through Supabase Auth.",
    action: "Sign in",
    alternateHref: "/register",
    alternateLabel: "Create an account",
  },
  register: {
    title: "Create your trading workspace",
    description:
      "Register to unlock synced watchlists, preference persistence, alerts, and future multi-device analytics history.",
    action: "Create account",
    alternateHref: "/login",
    alternateLabel: "Already have an account?",
  },
} as const;

const initialState: AuthActionState = {
  message: null,
};

export function AuthCard({ mode }: AuthCardProps) {
  const content = copy[mode];
  const [state, action, pending] = useActionState(
    mode === "login" ? loginAction : registerAction,
    initialState,
  );

  return (
    <Panel elevated className="w-full max-w-xl rounded-[2rem] p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
            Supabase Auth
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-slate-100">
            {content.title}
          </h1>
        </div>
        <div className="rounded-2xl bg-cyan-300/12 p-4 text-cyan-300">
          <LockKeyhole className="size-5" />
        </div>
      </div>

      <p className="mb-6 text-sm leading-7 text-muted">{content.description}</p>

      <form action={action} className="space-y-4">
        {mode === "register" ? (
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-200">Full name</span>
            <input
              name="fullName"
              type="text"
              placeholder="Ada Lovelace"
              className="surface-panel h-12 w-full rounded-2xl px-4 text-sm text-slate-100 outline-none placeholder:text-muted"
              required
            />
          </label>
        ) : null}

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Email</span>
          <input
            name="email"
            type="email"
            placeholder="trader@example.com"
            className="surface-panel h-12 w-full rounded-2xl px-4 text-sm text-slate-100 outline-none placeholder:text-muted"
            required
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Password</span>
          <input
            name="password"
            type="password"
            placeholder="••••••••••••"
            className="surface-panel h-12 w-full rounded-2xl px-4 text-sm text-slate-100 outline-none placeholder:text-muted"
            required
            minLength={8}
          />
        </label>

        {state.message ? (
          <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3 text-sm text-muted-strong">
            {state.message}
          </div>
        ) : null}

        <GlassButton variant="primary" className="mt-2 w-full" disabled={pending}>
          {pending ? "Working..." : content.action}
          <ArrowRight className="size-4" />
        </GlassButton>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm text-muted">
        <span>Credentials are stored and managed through Supabase Auth.</span>
        <Link href={content.alternateHref} className="font-semibold text-cyan-300">
          {content.alternateLabel}
        </Link>
      </div>
    </Panel>
  );
}
