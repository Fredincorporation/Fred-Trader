import { NextResponse } from "next/server";

import { searchInstruments } from "@/services/market/lookup";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";

  return NextResponse.json(searchInstruments(query).slice(0, 20));
}
