import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { suggestResumeImprovementsWithAI } from "@/lib/openai";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Access control: must be premium
    if (!user.isPremium) {
      return NextResponse.json(
        {
          error: "Upgrade required. This feature is exclusive to Resume Upgrade Pro users.",
          upgradeRequired: true,
        },
        { status: 403 }
      );
    }

    const { resumeId } = await req.json();

    if (!resumeId) {
      return NextResponse.json({ error: "Missing resumeId parameter" }, { status: 400 });
    }

    const resume = await prisma.resume.findFirst({
      where: {
        id: resumeId,
        userId: user.id,
      },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    // Call AI to get custom improvement suggestions
    const suggestions = await suggestResumeImprovementsWithAI(resume.textContent);

    return NextResponse.json({
      message: "Suggestions generated successfully",
      suggestions,
    });
  } catch (error: any) {
    console.error("Resume suggestions error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
