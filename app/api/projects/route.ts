import { NextRequest, NextResponse } from "next/server";
import { portfolioRepo } from "@/lib/repositories";

export async function GET(req: NextRequest) {
  const tech = req.nextUrl.searchParams.get("tech")?.trim();

  const projects = await portfolioRepo.getProjects(
    tech ? { tech } : undefined
  );

  return NextResponse.json(projects, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}