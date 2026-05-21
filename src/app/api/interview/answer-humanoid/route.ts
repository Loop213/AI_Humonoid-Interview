import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { generateHumanoidFollowUpWithAI } from "@/lib/openai";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { questionId, answerText } = await req.json();

    if (!questionId || answerText === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: questionId, answerText" },
        { status: 400 }
      );
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        interview: {
          include: {
            resume: true
          }
        },
      },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    if (question.interview.userId !== user.id) {
      return NextResponse.json({ error: "Unauthorized access to this session" }, { status: 403 });
    }

    const interviewId = question.interviewId;

    // Fetch user profile for context in dynamic follow-up formulation
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    });

    // Evaluate answer and generate a conversational follow-up question
    const result = await generateHumanoidFollowUpWithAI(
      question.questionText,
      answerText,
      question.category,
      question.interview.rolePreference,
      question.interview.careerLevel,
      question.interview.resume.textContent,
      question.interview.interviewType || "mixed",
      question.interview.difficultyLevel || "intermediate",
      question.order,
      profile
    );

    const { feedback, followUpQuestionText } = result;

    // Save or update the candidate answer in the database
    const answer = await prisma.answer.upsert({
      where: { questionId },
      update: {
        answerText,
        score: feedback.score || 0.0,
        feedbackData: JSON.stringify(feedback),
      },
      create: {
        questionId,
        answerText,
        score: feedback.score || 0.0,
        feedbackData: JSON.stringify(feedback),
      },
    });

    // Check count of questions to prevent infinite loops of follow-ups
    const totalQuestionsCount = await prisma.question.count({
      where: { interviewId }
    });

    // Inject a dynamic follow-up only if the current question is not a follow-up,
    // and total interview length is under 6 questions.
    let spawnedFollowUp = false;
    let followUpQuestionId = "";

    if (question.category !== "Follow-up" && totalQuestionsCount < 6 && followUpQuestionText) {
      // 1. Shift all subsequent questions in the database by +1 order
      await prisma.question.updateMany({
        where: {
          interviewId,
          order: { gte: question.order + 1 }
        },
        data: {
          order: { increment: 1 }
        }
      });

      // 2. Create the follow-up Question record in the database
      const followUpQuestion = await prisma.question.create({
        data: {
          interviewId,
          category: "Follow-up",
          questionText: followUpQuestionText,
          order: question.order + 1,
        }
      });

      spawnedFollowUp = true;
      followUpQuestionId = followUpQuestion.id;
    }

    // Log the answer submission activity
    await prisma.userActivity.create({
      data: {
        userId: user.id,
        action: "SUBMIT_ANSWER",
        details: `Submitted answer for Q#${question.order} (Score: ${feedback.score})`,
      },
    });

    return NextResponse.json({
      message: "Answer evaluated successfully",
      feedback,
      spawnedFollowUp,
      followUpQuestion: spawnedFollowUp ? {
        id: followUpQuestionId,
        category: "Follow-up",
        questionText: followUpQuestionText,
        order: question.order + 1,
      } : null
    });
  } catch (error: any) {
    console.error("Answer humanoid interview error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
