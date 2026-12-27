import { z } from "zod";
import { login } from "@/backend/admin/auth";
import { errorResponse } from "@/backend/shared/http";

const input = z.object({ email: z.email(), password: z.string().min(1).max(200) });

export async function POST(req: Request) {
  try {
    const { email, password } = input.parse(await req.json());
    await login(email, password);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
