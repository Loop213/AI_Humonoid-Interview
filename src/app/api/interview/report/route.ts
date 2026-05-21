import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing interview ID parameter" }, { status: 400 });
    }

    const interview = await prisma.interview.findUnique({
      where: { id },
      include: {
        resume: true,
        questions: {
          include: {
            answer: true,
          },
          orderBy: {
            order: "asc",
          },
        },
      },
    });

    if (!interview) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    if (interview.userId !== user.id && !user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized access to this interview" }, { status: 403 });
    }

    return NextResponse.json({ interview });
  } catch (error: any) {
    console.error("Fetch report error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
