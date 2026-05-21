import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recordAuditLog } from "@/lib/activity";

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
    const { block, reason } = await req.json();

    if (block === undefined) {
      return NextResponse.json(
        { error: "Block parameter is required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        isBlocked: block,
        blockReason: block ? (reason || "No reason provided") : null,
      },
    });

    // Record admin audit log
    await recordAuditLog(
      admin.id,
      block ? "BLOCK_USER" : "UNBLOCK_USER",
      id,
      JSON.stringify({
        adminEmail: admin.email,
        reason: block ? reason : undefined,
      })
    );

    return NextResponse.json({
      message: `User successfully ${block ? "blocked" : "unblocked"}`,
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Admin block/unblock user API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
