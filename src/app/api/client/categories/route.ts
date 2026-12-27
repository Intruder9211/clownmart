import { prisma } from "@/backend/shared/db";
import { errorResponse } from "@/backend/shared/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await prisma.category.findMany({ where: { active: true }, select: { name: true, slug: true }, orderBy: { name: "asc" } }));
  } catch (error) {
    return errorResponse(error);
  }
}
