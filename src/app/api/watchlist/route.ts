import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase";

export async function GET() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({ items: [], enabled: false });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ items: [], enabled: true, authenticated: false });
  }

  const { data: watchlist } = await supabase
    .from("watchlists")
    .select("id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!watchlist) {
    return NextResponse.json({ items: [], enabled: true, authenticated: true });
  }

  const { data: items } = await supabase
    .from("watchlist_items")
    .select("instrument_id")
    .eq("watchlist_id", watchlist.id);

  return NextResponse.json({
    items: (items ?? []).map((item) => item.instrument_id),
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

  const payload = (await request.json()) as { instrumentIds?: string[] };
  const instrumentIds = payload.instrumentIds ?? [];

  const { data: watchlist } = await supabase
    .from("watchlists")
    .upsert(
      {
        user_id: user.id,
        name: "Primary Watchlist",
      },
      {
        onConflict: "user_id,name",
      },
    )
    .select("id")
    .single();

  if (!watchlist) {
    return NextResponse.json({ error: "Failed to create watchlist." }, { status: 500 });
  }

  await supabase.from("watchlist_items").delete().eq("watchlist_id", watchlist.id);

  if (instrumentIds.length > 0) {
    await supabase.from("watchlist_items").insert(
      instrumentIds.map((instrumentId) => ({
        watchlist_id: watchlist.id,
        instrument_id: instrumentId,
      })),
    );
  }

  return NextResponse.json({ success: true, count: instrumentIds.length });
}
