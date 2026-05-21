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
    const { plan, status, startDate, endDate } = await req.json();

    if (!plan || !status) {
      return NextResponse.json(
        { error: "Plan and status are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const oldPlan = user.subscriptionPlan;
    const oldStatus = user.subscriptionStatus;

    // Convert dates
    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedEndDate = endDate ? new Date(endDate) : null;

    // Backward-compatibility compatibility toggle for existing isPremium
    const isPremium = plan !== "Free";

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        subscriptionPlan: plan,
        subscriptionStatus: status,
        subscriptionStartDate: parsedStartDate,
        subscriptionEndDate: parsedEndDate,
        isPremium,
      },
    });

    // Record admin audit log
    await recordAuditLog(
      admin.id,
      "UPDATE_SUBSCRIPTION",
      id,
      JSON.stringify({
        adminEmail: admin.email,
        old: { plan: oldPlan, status: oldStatus },
        new: { plan, status, startDate, endDate },
      })
    );

    return NextResponse.json({
      message: "Subscription updated successfully",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Admin update subscription API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
