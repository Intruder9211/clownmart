import { listProducts } from "@/backend/client/catalog";
import { errorResponse } from "@/backend/shared/http";

export async function GET(req: Request) {
  try {
    return Response.json(await listProducts(new URL(req.url)));
  } catch (error) {
    return errorResponse(error);
  }
}
