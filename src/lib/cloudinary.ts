import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const isConfigured = !!(cloudName && apiKey && apiSecret);

if (isConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
} else {
  console.warn(
    "⚠️ CLOUDINARY credentials are not fully defined in .env. The app will run in MOCK CLOUDINARY MODE."
  );
}

interface UploadResponse {
  url: string;
  publicId: string;
}

/**
 * Uploads a file buffer directly to Cloudinary.
 * Supported resourceTypes: "image" for profile photos, "raw" or "auto" for resumes/documents.
 */
export async function uploadToCloudinary(
  fileBuffer: Buffer,
  folder: string,
  resourceType: "auto" | "image" | "raw" = "auto"
): Promise<UploadResponse> {
  if (!isConfigured) {
    // Mock Mode Fallback
    console.log(`[Cloudinary Mock] Uploading file to folder "${folder}" with type "${resourceType}"...`);
    await new Promise((resolve) => setTimeout(resolve, 800)); // simulate network lag

    const randomId = Math.random().toString(36).substring(7);
    if (resourceType === "image") {
      return {
        url: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80`,
        publicId: `mock_photo_${randomId}`,
      };
    } else {
      return {
        url: `https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf`,
        publicId: `mock_resume_${randomId}`,
      };
    }
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload stream error:", error);
          reject(error);
        } else if (result) {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        } else {
          reject(new Error("Unknown error occurred during Cloudinary upload"));
        }
      }
    );

    // Write file buffer to stream and end it
    uploadStream.end(fileBuffer);
  });
}
