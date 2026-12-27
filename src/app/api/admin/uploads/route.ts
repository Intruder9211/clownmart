import { adminRoute } from "@/backend/admin/auth";
import { AppError } from "@/backend/shared/http";
import { uploadImage } from "@/backend/shared/integrations/r2";

export const POST = adminRoute(async (req) => {
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) throw new AppError("Send the image in the 'file' field");
  return uploadImage(file);
});
