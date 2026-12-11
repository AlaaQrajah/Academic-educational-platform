import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v2 as cloudinary } from "cloudinary";
import { nanoid } from "nanoid";
import sharp from "sharp";
import { env } from "@/config/env";
import { AppError } from "@/utils/api-error";

export async function optimizeImageBuffer(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .resize(800, 800, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

export async function uploadAndOptimizeImage(params: {
  buffer: Buffer;
  folder?: string;
}) {
  const folder = params.folder ?? "cloudsoft";
  const optimized = await optimizeImageBuffer(params.buffer);

  if (
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    });

    const uploaded = await new Promise<{ secure_url: string; bytes: number }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder, resource_type: "image", format: "webp" },
          (error, result) => {
            if (error || !result) {
              reject(error ?? new Error("Cloudinary upload failed"));
              return;
            }
            resolve({ secure_url: result.secure_url, bytes: result.bytes });
          }
        );
        stream.end(optimized);
      }
    );

    return {
      provider: "cloudinary" as const,
      url: uploaded.secure_url,
      mimeType: "image/webp",
      size: uploaded.bytes,
    };
  }

  const dataUrl = `data:image/webp;base64,${optimized.toString("base64")}`;
  return {
    provider: "optimized-inline" as const,
    url: dataUrl,
    mimeType: "image/webp",
    size: optimized.length,
  };
}

export async function createPresignedUpload(params: {
  filename: string;
  contentType: string;
  folder?: string;
}) {
  const folder = params.folder ?? "cloudsoft";

  if (
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    });
    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      env.CLOUDINARY_API_SECRET
    );
    return {
      provider: "cloudinary" as const,
      uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      fields: {
        api_key: env.CLOUDINARY_API_KEY,
        timestamp: String(timestamp),
        signature,
        folder,
      },
    };
  }

  if (
    env.S3_BUCKET &&
    env.S3_REGION &&
    env.S3_ACCESS_KEY_ID &&
    env.S3_SECRET_ACCESS_KEY
  ) {
    const client = new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT,
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      },
    });
    const key = `${folder}/${nanoid(12)}-${params.filename}`;
    const command = new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      ContentType: params.contentType,
    });
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
    return {
      provider: "s3" as const,
      uploadUrl,
      key,
    };
  }

  throw AppError.badRequest(
    "يرجى ضبط مفاتيح التخزين السحابي (Cloudinary أو S3) في ملف .env"
  );
}
