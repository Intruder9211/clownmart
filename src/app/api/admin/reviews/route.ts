import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async () =>
  prisma.review.findMany({
    include: { product: { select: { name: true } }, customer: { select: { email: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  }),
);
