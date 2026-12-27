import { adminRoute } from "@/backend/admin/auth";
import { errorResponse } from "@/backend/shared/http";
import { invoiceHtml } from "@/backend/shared/invoice";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  let html = "";
  const res = await adminRoute(async (_req, ctx) => {
    html = await invoiceHtml(ctx.params.id);
  })(req, context);
  try {
    return res.ok ? new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } }) : res;
  } catch (error) {
    return errorResponse(error);
  }
}
