import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase";

export async function GET() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({ user: null, enabled: false });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return NextResponse.json({
    enabled: true,
    user: user
      ? {
          id: user.id,
          email: user.email ?? null,
        }
      : null,
  });
}
