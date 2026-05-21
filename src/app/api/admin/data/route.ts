import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    // Fetch dashboard stats
    const totalUsers = await prisma.user.count();
    const premiumUsers = await prisma.user.count({ where: { isPremium: true } });
    const totalResumes = await prisma.resume.count();
    const totalInterviews = await prisma.interview.count();
    const completedInterviews = await prisma.interview.count({ where: { status: "COMPLETED" } });

    // Fetch detailed user list with count of their resumes and interviews
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        isAdmin: true,
        isPremium: true,
        createdAt: true,
        _count: {
          select: {
            resumes: true,
            interviews: true,
          },
        },
      },
    });

    // Fetch recent completed interviews
    const recentInterviews = await prisma.interview.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        premiumUsers,
        totalResumes,
        totalInterviews,
        completedInterviews,
      },
      users,
      recentInterviews,
    });
  } catch (error: any) {
    console.error("Admin data error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
