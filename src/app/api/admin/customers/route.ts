import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async () =>
  prisma.customer.findMany({ include: { _count: { select: { orders: true } } }, orderBy: { createdAt: "desc" }, take: 100 }),
);
