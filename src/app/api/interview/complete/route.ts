import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { generatePerformanceReportWithAI } from "@/lib/openai";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { interviewId } = await req.json();

    if (!interviewId) {
      return NextResponse.json({ error: "Missing required field: interviewId" }, { status: 400 });
    }

    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        resume: true,
        questions: {
          include: {
            answer: true,
          },
        },
      },
    });

    if (!interview) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    if (interview.userId !== user.id) {
      return NextResponse.json({ error: "Unauthorized access to this interview" }, { status: 403 });
    }

    // Format Q&A for OpenAI
    const qaList = interview.questions.map((q) => {
      let feedback = {};
      try {
        feedback = q.answer?.feedbackData ? JSON.parse(q.answer.feedbackData) : {};
      } catch (e) {}

      return {
        question: q.questionText,
        category: q.category,
        answer: q.answer?.answerText || "",
        score: q.answer?.score || 0.0,
        feedback,
      };
    });

    const parsedResumeData = JSON.parse(interview.resume.parsedData);

    // Call OpenAI to generate overall performance report
    const reportData = await generatePerformanceReportWithAI(parsedResumeData, qaList);

    // Update interview record
    const updatedInterview = await prisma.interview.update({
      where: { id: interviewId },
      data: {
        status: "COMPLETED",
        overallScore: reportData.overallScore || 0.0,
        reportData: JSON.stringify(reportData),
      },
      include: {
        questions: {
          include: {
            answer: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Interview completed successfully",
      interview: updatedInterview,
      report: reportData,
    });
  } catch (error: any) {
    console.error("Complete interview error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
