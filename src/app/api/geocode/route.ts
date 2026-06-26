import { NextRequest, NextResponse } from "next/server";

import { searchCities } from "@/lib/weather";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json([]);
  }

  try {
    const cities = await searchCities(query);
    return NextResponse.json(cities);
  } catch (error) {
    console.error("Geocode API error:", error);
    return NextResponse.json([], { status: 200 });
  }
}
