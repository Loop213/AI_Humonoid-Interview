import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const history = await prisma.resumeAnalysis.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        targetJobTitle: true,
        industry: true,
        experienceLevel: true,
        overallScore: true,
        createdAt: true,
        enhancedResumeText: true,
      },
    });

    return NextResponse.json({ history });
  } catch (error: any) {
    console.error("Resume analyses history fetch error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
