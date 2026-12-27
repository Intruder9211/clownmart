import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";

export const DELETE = adminRoute(async (_req, { params }) => {
  await prisma.review.delete({ where: { id: params.id } });
});
