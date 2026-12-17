import { NextRequest, NextResponse } from "next/server";
import { portfolioRepo } from "@/lib/repositories";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category")?.trim();
  const stack = await portfolioRepo.getStack(category || undefined);

  return NextResponse.json(stack, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}