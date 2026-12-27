import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { errorResponse } from "@/backend/shared/http";
import { env } from "@/backend/shared/integrations/http";

export async function GET() {
  try {
    const state = randomBytes(16).toString("hex");
    const query = new URLSearchParams({
      client_id: env("GOOGLE_CLIENT_ID"),
      redirect_uri: `${env("APP_URL")}/api/client/auth/google/callback`,
      response_type: "code",
      scope: "openid email profile",
      state,
    });
    (await cookies()).set("cm_oauth", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
    return Response.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${query}`);
  } catch (error) {
    return errorResponse(error);
  }
}
