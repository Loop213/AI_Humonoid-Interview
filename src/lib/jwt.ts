import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "super-secret-interview-copilot-key-123456";

export function signToken(payload: { userId: string; email: string; isAdmin: boolean }) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, SECRET) as { userId: string; email: string; isAdmin: boolean };
  } catch (error) {
    return null;
  }
}
