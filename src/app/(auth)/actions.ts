"use server";

import { redirect } from "next/navigation";

import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase";

export interface AuthActionState {
  message: string | null;
}

async function ensureClient() {
  if (!hasSupabaseEnv()) {
    return null;
  }

  return createSupabaseServerClient();
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const supabase = await ensureClient();

  if (!supabase) {
    return {
      message:
        "Supabase environment variables are missing. Add them to enable authentication.",
    };
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { message: error.message };
  }

  redirect("/");
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const supabase = await ensureClient();

  if (!supabase) {
    return {
      message:
        "Supabase environment variables are missing. Add them to enable authentication.",
    };
  }

  const fullName = String(formData.get("fullName") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    return { message: error.message };
  }

  return {
    message:
      "Registration successful. Check your inbox if email confirmation is enabled.",
  };
}

export async function logoutAction() {
  const supabase = await ensureClient();

  if (supabase) {
    await supabase.auth.signOut();
  }

  redirect("/login");
}
