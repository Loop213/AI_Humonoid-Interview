import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateInterviewQuestionsWithAI } from "@/lib/openai";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { resumeId, rolePreference, careerLevel } = await req.json();

    if (!resumeId || !rolePreference || !careerLevel) {
      return NextResponse.json(
        { error: "Missing required fields: resumeId, rolePreference, careerLevel" },
        { status: 400 }
      );
    }

    // Free tier access check
    if (!user.isPremium) {
      const completedInterviewsCount = await prisma.interview.count({
        where: {
          userId: user.id,
          status: "COMPLETED",
        },
      });

      if (completedInterviewsCount >= 1) {
        return NextResponse.json(
          {
            error: "Free limit reached. You can only take 1 mock interview on the free tier. Please upgrade to Resume Upgrade Pro for unlimited interviews!",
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

    // Fetch user profile if it exists for AI context injection
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    });

    // Generate questions using AI
    const aiQuestions = await generateInterviewQuestionsWithAI(
      skills,
      rolePreference,
      careerLevel,
      resume.textContent,
      profile
    );

    // Create the Interview record
    const interview = await prisma.interview.create({
      data: {
        userId: user.id,
        resumeId,
        rolePreference,
        careerLevel,
        status: "STARTED",
      },
    });

    // Create the Question records
    const questionsData = aiQuestions.map((q, idx) => ({
      interviewId: interview.id,
      category: q.category,
      questionText: q.questionText,
      order: idx + 1,
    }));

    await prisma.question.createMany({
      data: questionsData,
    });

    // Fetch the created questions to return to the client
    const createdQuestions = await prisma.question.findMany({
      where: { interviewId: interview.id },
      orderBy: { order: "asc" },
    });

    return NextResponse.json({
      message: "Interview started successfully",
      interviewId: interview.id,
      questions: createdQuestions.map((q) => ({
        id: q.id,
        category: q.category,
        questionText: q.questionText,
        order: q.order,
      })),
    });
  } catch (error: any) {
    console.error("Start interview error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
