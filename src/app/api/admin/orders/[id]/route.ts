import { adminRoute } from "@/backend/admin/auth";
import { updateOrder } from "@/backend/admin/orders";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async (_req, { params }) =>
  prisma.order.findUniqueOrThrow({ where: { id: params.id }, include: { items: true, customer: true, returns: true } }),
);
export const PATCH = adminRoute(async (req, { params }) => updateOrder(params.id, await req.json()));
