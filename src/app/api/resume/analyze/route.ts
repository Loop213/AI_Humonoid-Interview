import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { analyzeResumeATSWithAI } from "@/lib/openai";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { resumeText, jobTitle, jobDescription, industry, experienceLevel } = await req.json();

    if (!resumeText || resumeText.trim().length === 0) {
      return NextResponse.json({ error: "Resume text is required" }, { status: 400 });
    }

    // Fetch user profile if it exists for AI context injection
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    });

    // Call OpenAI or mock fallback for comprehensive ATS analysis
    const analysis = await analyzeResumeATSWithAI(
      resumeText,
      jobTitle,
      jobDescription,
      industry,
      experienceLevel,
      profile
    );

    // Save detailed analysis in SQLite DB
    const savedAnalysis = await prisma.resumeAnalysis.create({
      data: {
        userId: user.id,
        originalResumeText: resumeText,
        targetJobTitle: jobTitle || null,
        targetJobDescription: jobDescription || null,
        industry: industry || null,
        experienceLevel: experienceLevel || null,
        
        overallScore: analysis.overallScore,
        keywordScore: analysis.keywordScore,
        skillsScore: analysis.skillsScore,
        experienceScore: analysis.experienceScore,
        formattingScore: analysis.formattingScore,
        readabilityScore: analysis.readabilityScore,
        grammarScore: analysis.grammarScore,
        
        missingKeywords: JSON.stringify(analysis.missingKeywords || []),
        weakBulletPoints: JSON.stringify(analysis.weakBulletPoints || []),
        repeatedWords: JSON.stringify(analysis.repeatedWords || []),
        measurableSuggestions: JSON.stringify(analysis.measurableSuggestions || []),
        suggestedSkills: JSON.stringify(analysis.suggestedSkills || []),
        feedbackSummary: analysis.feedbackSummary || "",
        sectionCompleteness: JSON.stringify(analysis.sectionCompleteness || []),
        contactInfoChecked: analysis.contactInfoChecked !== undefined ? analysis.contactInfoChecked : true,
      },
    });

    return NextResponse.json({
      message: "ATS analysis complete",
      analysis: savedAnalysis,
    });
  } catch (error: any) {
    console.error("Resume ATS analysis endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
