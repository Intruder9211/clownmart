import { z } from "zod";
import { verifyCode } from "@/backend/client/auth";
import { errorResponse } from "@/backend/shared/http";

const input = z.object({ email: z.email().max(200).toLowerCase(), code: z.string().regex(/^\d{6}$/), name: z.string().trim().min(2).max(80).optional() });

export async function POST(req: Request) {
  try {
    const { email, code, name } = input.parse(await req.json());
    await verifyCode(email, code, name);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
