import { v2 as cloudinary } from "cloudinary";

export function cloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

export async function uploadImage(file: File) {
  if (!cloudinaryConfigured()) {
    return {
      ok: false as const,
      error: "Cloudinary is not configured. Paste an image URL instead.",
    };
  }
  if (!file.type.startsWith("image/")) {
    return { ok: false as const, error: "Choose an image file." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false as const, error: "Images need to be under 5 MB." };
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const bytes = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${file.type};base64,${bytes.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, { folder: "janaya" });
  return { ok: true as const, url: result.secure_url };
}
