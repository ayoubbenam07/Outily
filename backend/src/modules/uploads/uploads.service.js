import { v2 as cloudinary } from "cloudinary";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

function ensureCloudinaryConfigured() {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new AppError(
      503,
      "CLOUDINARY_NOT_CONFIGURED",
      "Cloudinary n'est pas configuré (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)."
    );
  }

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function generateUploadSignature({ folder } = {}) {
  ensureCloudinaryConfigured();

  const targetFolder = folder || env.CLOUDINARY_FOLDER;
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder: targetFolder },
    env.CLOUDINARY_API_SECRET
  );

  return {
    signature,
    timestamp,
    folder: targetFolder,
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
  };
}

export function uploadImageBuffer(buffer, { folder } = {}) {
  ensureCloudinaryConfigured();

  const targetFolder = folder || env.CLOUDINARY_FOLDER;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: targetFolder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(
            new AppError(502, "CLOUDINARY_UPLOAD_FAILED", error.message || "Échec d'upload Cloudinary.")
          );
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteImage(publicId) {
  ensureCloudinaryConfigured();
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  return { publicId, result: result.result };
}
