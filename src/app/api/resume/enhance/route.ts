import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { enhanceResumeWithAI } from "@/lib/openai";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { analysisId } = await req.json();

    if (!analysisId) {
      return NextResponse.json({ error: "Analysis ID is required" }, { status: 400 });
    }

    // Fetch the analysis record
    const analysis = await prisma.resumeAnalysis.findUnique({
      where: { id: analysisId },
    });

    if (!analysis) {
      return NextResponse.json({ error: "Analysis record not found" }, { status: 404 });
    }

    if (analysis.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Fetch user profile if it exists for AI context injection
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    });

    // Call OpenAI or mock fallback for professional ATS enhancement rewrite
    const enhancement = await enhanceResumeWithAI(
      analysis.originalResumeText,
      analysis.targetJobTitle || "",
      analysis.targetJobDescription || "",
      analysis.industry || "",
      analysis.experienceLevel || "",
      profile
    );

    // Save/update enhanced resume text in the SQLite database record
    const updatedAnalysis = await prisma.resumeAnalysis.update({
      where: { id: analysisId },
      data: {
        enhancedResumeText: enhancement.enhancedText,
      },
    });

    return NextResponse.json({
      message: "Resume enhancement completed successfully",
      analysis: updatedAnalysis,
    });
  } catch (error: any) {
    console.error("Resume enhancement endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
