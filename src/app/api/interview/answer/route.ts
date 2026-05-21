import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { analyzeAnswerWithAI } from "@/lib/openai";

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
        interview: true,
      },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    if (question.interview.userId !== user.id) {
      return NextResponse.json({ error: "Unauthorized access to this interview" }, { status: 403 });
    }

    // Evaluate answer with AI
    const feedback = await analyzeAnswerWithAI(
      question.questionText,
      question.category,
      answerText
    );

    // Save/update the answer in database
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

    return NextResponse.json({
      message: "Answer submitted successfully",
      feedback,
    });
  } catch (error: any) {
    console.error("Submit answer error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
