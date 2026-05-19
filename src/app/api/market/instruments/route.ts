import { NextResponse } from "next/server";

import { instrumentRegistry } from "@/services/market/instrument-registry";

export async function GET() {
  return NextResponse.json(instrumentRegistry);
}
