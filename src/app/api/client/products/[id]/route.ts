import { getProduct } from "@/backend/client/catalog";
import { errorResponse } from "@/backend/shared/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const product = await getProduct((await params).id);
    return product ? Response.json(product) : Response.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    return errorResponse(error);
  }
}
