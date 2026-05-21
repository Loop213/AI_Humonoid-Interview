import { cookies } from "next/headers";
import { verifyToken } from "./jwt";
import { prisma } from "./db";

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded) return null;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        isAdmin: true,
        isPremium: true,
        isBlocked: true,
        deletedAt: true,
        createdAt: true,
      },
    });

    if (!user || user.isBlocked || user.deletedAt) {
      return null;
    }

    return user;
  } catch (error) {
    console.error("getCurrentUser error:", error);
    return null;
  }
}

export async function getSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get("auth-token")?.value || null;
}
