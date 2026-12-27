import { z } from "zod";
import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";

export const GET = adminRoute(async (_req, { params }) =>
  prisma.customer.findUniqueOrThrow({ where: { id: params.id }, include: { orders: { include: { items: true } } } }),
);
export const PATCH = adminRoute(async (req, { params }) =>
  prisma.customer.update({ where: { id: params.id }, data: z.object({ blocked: z.boolean() }).parse(await req.json()) }),
);
