import { z } from "zod";
import { requestCode } from "@/backend/client/auth";
import { errorResponse } from "@/backend/shared/http";

export async function POST(req: Request) {
  try {
    const { email } = z.object({ email: z.email().max(200).toLowerCase() }).parse(await req.json());
    await requestCode(email);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
