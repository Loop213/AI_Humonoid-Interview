import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recordAuditLog } from "@/lib/activity";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentUser();
    if (!admin || !admin.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        resumes: {
          select: {
            id: true,
            filename: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        interviews: {
          select: {
            id: true,
            rolePreference: true,
            careerLevel: true,
            status: true,
            overallScore: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          take: 50,
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch audit logs related to this user
    const auditLogs = await prisma.auditLog.findMany({
      where: { targetId: id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ user, auditLogs });
  } catch (error: any) {
    console.error("Admin get user details error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// Soft Delete or Restore API
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentUser();
    if (!admin || !admin.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const { action } = await req.json(); // "delete" or "restore"

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let updatedUser;
    if (action === "delete") {
      updatedUser = await prisma.user.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      await recordAuditLog(
        admin.id,
        "SOFT_DELETE",
        id,
        JSON.stringify({ adminEmail: admin.email, email: user.email })
      );
    } else if (action === "restore") {
      updatedUser = await prisma.user.update({
        where: { id },
        data: { deletedAt: null },
      });
      await recordAuditLog(
        admin.id,
        "RESTORE_USER",
        id,
        JSON.stringify({ adminEmail: admin.email, email: user.email })
      );
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    return NextResponse.json({
      message: `User successfully ${action === "delete" ? "soft-deleted" : "restored"}`,
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Admin user delete/restore API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
