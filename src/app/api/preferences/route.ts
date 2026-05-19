import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase";

export async function GET() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({ preferences: null, enabled: false });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ preferences: null, enabled: true, authenticated: false });
  }

  const { data } = await supabase
    .from("user_preferences")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({
    preferences: data,
    enabled: true,
    authenticated: true,
  });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 400 },
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const payload = (await request.json()) as {
    defaultSymbol: string;
    defaultTimeframe: string;
    defaultLayout: string;
    providerMode: string;
    theme: string;
  };

  const { error } = await supabase.from("user_preferences").upsert(
    {
      user_id: user.id,
      default_symbol: payload.defaultSymbol,
      default_timeframe: payload.defaultTimeframe,
      default_layout: payload.defaultLayout,
      provider_mode: payload.providerMode,
      theme: payload.theme,
    },
    {
      onConflict: "user_id",
    },
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
