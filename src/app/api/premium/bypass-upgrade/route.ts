import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { makePremium } = await req.json();

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        isPremium: makePremium === undefined ? true : !!makePremium,
      },
    });

    return NextResponse.json({
      message: updatedUser.isPremium ? "Account upgraded to Resume Upgrade Pro!" : "Account downgraded to Free tier",
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        isPremium: updatedUser.isPremium,
        isAdmin: updatedUser.isAdmin,
      },
    });
  } catch (error: any) {
    console.error("Bypass upgrade error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
