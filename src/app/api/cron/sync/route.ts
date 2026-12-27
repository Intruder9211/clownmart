import { errorResponse } from "@/backend/shared/http";
import { env } from "@/backend/shared/integrations/http";
import { runSync } from "@/backend/shared/inventory/sync";

// call every 5 minutes from the server's cron, with header: Authorization: Bearer <CRON_SECRET>
export async function POST(req: Request) {
  try {
    if (req.headers.get("authorization") !== `Bearer ${env("CRON_SECRET")}`) return Response.json({ error: "Denied" }, { status: 401 });
    return Response.json(await runSync());
  } catch (error) {
    return errorResponse(error);
  }
}
