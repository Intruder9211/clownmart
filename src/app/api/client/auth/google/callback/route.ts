import { cookies } from "next/headers";
import { startSession } from "@/backend/client/auth";
import { AppError, errorResponse } from "@/backend/shared/http";
import { call, env } from "@/backend/shared/integrations/http";

export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams;
    const jar = await cookies();
    const state = jar.get("cm_oauth")?.value;
    const code = params.get("code");
    if (!state || state !== params.get("state") || !code) throw new AppError("Login expired, try again", 401);
    jar.delete("cm_oauth");
    // the ID token comes straight from Google over HTTPS, so its claims can be read directly
    const { id_token } = await call<{ id_token: string }>("Google", "https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env("GOOGLE_CLIENT_ID"),
        client_secret: env("GOOGLE_CLIENT_SECRET"),
        redirect_uri: `${env("APP_URL")}/api/client/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    const claims = JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString());
    const issuerOk = ["https://accounts.google.com", "accounts.google.com"].includes(claims.iss);
    if (!issuerOk || claims.aud !== env("GOOGLE_CLIENT_ID") || claims.email_verified !== true) throw new AppError("Google login failed", 401);
    await startSession(String(claims.email).toLowerCase(), claims.name);
    return Response.redirect(`${env("APP_URL")}/account`);
  } catch (error) {
    return errorResponse(error);
  }
}
