import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { generateHumanoidQuestionsWithAI } from "@/lib/openai";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      resumeId,
      rolePreference,
      careerLevel,
      interviewType,
      difficultyLevel,
      interviewerGender,
      interviewerName,
      interviewerPersona,
      jobDescription
    } = await req.json();

    if (!resumeId || !rolePreference || !careerLevel || !interviewType || !difficultyLevel || !interviewerGender) {
      return NextResponse.json(
        { error: "Missing required fields for starting AI Humanoid Interview." },
        { status: 400 }
      );
    }

    // Free tier mock limit check (optional check match standard interviews)
    if (!user.isPremium) {
      const completedInterviewsCount = await prisma.interview.count({
        where: {
          userId: user.id,
          status: "COMPLETED",
        },
      });

      if (completedInterviewsCount >= 3) {
        return NextResponse.json(
          {
            error: "Free limit reached. You can only take 3 mock interviews on the free tier. Please upgrade to Resume Upgrade Pro for unlimited sessions!",
            limitReached: true,
          },
          { status: 403 }
        );
      }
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

    const parsedData = JSON.parse(resume.parsedData);
    const skills = parsedData.skills || [];

    // Fetch user profile context for personalization
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    });

    // Generate questions matching settings
    const generatedQuestions = await generateHumanoidQuestionsWithAI(
      skills,
      rolePreference,
      careerLevel,
      resume.textContent,
      interviewType,
      difficultyLevel,
      jobDescription || "",
      profile
    );

    // Create the Interview session record in the database
    const interview = await prisma.interview.create({
      data: {
        userId: user.id,
        resumeId,
        rolePreference,
        careerLevel,
        status: "STARTED",
        interviewerGender,
        interviewerName: interviewerName || (interviewerGender === "female" ? "Sophia" : "Marcus"),
        interviewerPersona: interviewerPersona || (interviewerGender === "female" ? "Encouraging and Detail-Oriented Recruiter" : "Objective and Analytical Tech Lead"),
        difficultyLevel,
        interviewType,
      },
    });

    // Create target Question records
    const questionsData = generatedQuestions.map((q, idx) => ({
      interviewId: interview.id,
      category: q.category,
      questionText: q.questionText,
      order: idx + 1,
    }));

    await prisma.question.createMany({
      data: questionsData,
    });

    // Fetch created questions
    const createdQuestions = await prisma.question.findMany({
      where: { interviewId: interview.id },
      orderBy: { order: "asc" },
    });

    // Log user activity
    await prisma.userActivity.create({
      data: {
        userId: user.id,
        action: "START_INTERVIEW",
        details: `Started Humanoid Interview (${interviewerName}, ${interviewType}, ${difficultyLevel})`,
      },
    });

    return NextResponse.json({
      message: "Humanoid Interview session created successfully",
      interviewId: interview.id,
      questions: createdQuestions.map((q) => ({
        id: q.id,
        category: q.category,
        questionText: q.questionText,
        order: q.order,
      })),
    });
  } catch (error: any) {
    console.error("Start humanoid interview error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
