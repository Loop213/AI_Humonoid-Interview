import { prisma } from "./db";

/**
 * Records a user activity event in the database.
 */
export async function recordUserActivity(
  userId: string,
  action: string,
  details?: string,
  req?: Request
) {
  try {
    let ipAddress: string | null = null;
    let userAgent: string | null = null;

    if (req) {
      const headers = req.headers;
      ipAddress =
        headers.get("x-forwarded-for")?.split(",")[0] ||
        headers.get("x-real-ip") ||
        null;
      userAgent = headers.get("user-agent") || null;
    }

    await prisma.userActivity.create({
      data: {
        userId,
        action,
        details: details || null,
        ipAddress,
        userAgent,
      },
    });

    // Update last active time
    await prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  } catch (error) {
    console.error("Failed to record user activity:", error);
  }
}

/**
 * Records an admin action in the audit log.
 */
export async function recordAuditLog(
  adminId: string,
  action: string,
  targetId: string,
  details?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        targetId,
        details: details || null,
      },
    });
  } catch (error) {
    console.error("Failed to record audit log:", error);
  }
}
