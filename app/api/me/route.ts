import { NextRequest, NextResponse } from "next/server";
import { portfolioRepo } from "@/lib/repositories";

export async function GET(req: NextRequest) {
  const profile = await portfolioRepo.getProfile();
  const format = req.nextUrl.searchParams.get("format");

  // Optional plain-text view for `curl .../api/me?format=text`
  if (format === "text") {
    const text = `
${profile.name} — ${profile.role} @ ${profile.company}
${profile.education.degree}, ${profile.education.institution}
${profile.location}

Focus: ${profile.tagline}
`.trim();

    return new NextResponse(text + "\n", {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  }

  // Default: standard JSON API
  return NextResponse.json(profile, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}