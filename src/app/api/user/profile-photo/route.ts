import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Validate type is image
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Uploaded file is not an image" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to Cloudinary
    let profilePhotoUrl = "";
    try {
      const cloudinaryRes = await uploadToCloudinary(buffer, "profile_photos", "image");
      profilePhotoUrl = cloudinaryRes.url;
    } catch (cErr: any) {
      console.error("Cloudinary profile photo upload failed:", cErr);
      return NextResponse.json(
        { error: cErr.message || "Failed to upload image to Cloudinary" },
        { status: 500 }
      );
    }

    // Update user record in database
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        profilePhoto: profilePhotoUrl,
      },
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        isAdmin: true,
        isPremium: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: "Profile photo updated successfully",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Profile photo upload handler error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        profilePhoto: null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        isAdmin: true,
        isPremium: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: "Profile photo deleted successfully",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Profile photo delete handler error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
