import { adminRoute } from "@/backend/admin/auth";
import { categoryInput } from "@/backend/admin/catalog";
import { prisma } from "@/backend/shared/db";

export const PATCH = adminRoute(async (req, { params }) =>
  prisma.category.update({ where: { id: params.id }, data: categoryInput.partial().parse(await req.json()) }),
);
export const DELETE = adminRoute(async (_req, { params }) => {
  await prisma.category.delete({ where: { id: params.id } });
});
