import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const admin = await getCurrentUser();
    if (!admin || !admin.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";
    const role = searchParams.get("role") || "ALL"; // ALL, ADMIN, USER
    const plan = searchParams.get("plan") || "ALL"; // ALL, Free, Basic, Pro, Enterprise
    const showDeleted = searchParams.get("showDeleted") === "true";

    // Build Prisma query clauses
    const whereClause: any = {};

    // Handle soft deletion filter
    if (!showDeleted) {
      whereClause.deletedAt = null;
    }

    // Handle search query
    if (query) {
      whereClause.OR = [
        { name: { contains: query } },
        { email: { contains: query } },
      ];
    }

    // Handle role filtering
    if (role === "ADMIN") {
      whereClause.isAdmin = true;
    } else if (role === "USER") {
      whereClause.isAdmin = false;
    }

    // Handle subscription plan filtering
    if (plan !== "ALL") {
      whereClause.subscriptionPlan = plan;
    }

    // Fetch users
    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        isAdmin: true,
        isPremium: true,
        subscriptionPlan: true,
        subscriptionStatus: true,
        subscriptionStartDate: true,
        subscriptionEndDate: true,
        isBlocked: true,
        blockReason: true,
        deletedAt: true,
        lastLoginAt: true,
        createdAt: true,
        _count: {
          select: {
            resumes: true,
            interviews: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("Admin list users API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
