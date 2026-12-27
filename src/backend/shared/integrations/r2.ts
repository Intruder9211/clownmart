import { randomUUID } from "node:crypto";
import { AwsClient } from "aws4fetch";
import { AppError } from "../http";
import { env } from "./http";

// the type is decided from the file's first bytes, not from what the browser claims
function detect(b: Uint8Array) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  if (Buffer.from(b.slice(8, 12)).toString() === "WEBP") return { ext: "webp", type: "image/webp" };
  throw new AppError("Only JPG, PNG or WEBP images");
}

export async function uploadImage(file: File) {
  if (file.size > 5 * 1024 * 1024) throw new AppError("Image must be under 5 MB");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { ext, type } = detect(bytes);
  const client = new AwsClient({ accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY"), service: "s3", region: "auto" });
  const key = `products/${randomUUID()}.${ext}`;
  const publicUrl = env("R2_PUBLIC_URL").replace(/\/$/, "");
  const res = await client.fetch(`https://${env("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com/${env("R2_BUCKET_NAME")}/${key}`, {
    method: "PUT",
    body: bytes,
    headers: { "content-type": type },
  });
  if (!res.ok) throw new AppError("Image upload failed", 502);
  return { url: `${publicUrl}/${key}` };
}
