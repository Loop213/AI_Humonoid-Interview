import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text, filename, format } = await req.json();

    if (!text) {
      return NextResponse.json({ error: "Text content is required" }, { status: 400 });
    }

    const downloadName = filename || "enhanced_resume.txt";

    if (format === "text" || format === "markdown") {
      return new Response(text, {
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": `attachment; filename="${downloadName}"`,
        },
      });
    }

    return NextResponse.json({ success: true, text });
  } catch (error: any) {
    console.error("Resume export API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
