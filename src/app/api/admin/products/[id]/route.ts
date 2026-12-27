import { adminRoute } from "@/backend/admin/auth";
import { productUpdate } from "@/backend/admin/catalog";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async (_req, { params }) =>
  prisma.product.findUniqueOrThrow({
    where: { id: params.id },
    include: { category: true, movements: { orderBy: { createdAt: "desc" }, take: 50 } },
  }),
);
export const PATCH = adminRoute(async (req, { params }) =>
  prisma.product.update({ where: { id: params.id }, data: productUpdate.parse(await req.json()) }),
);
// products are hidden, not erased, so old orders stay correct
export const DELETE = adminRoute(async (_req, { params }) => {
  await prisma.product.update({ where: { id: params.id }, data: { active: false } });
});
