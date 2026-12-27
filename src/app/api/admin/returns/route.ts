import { z } from "zod";
import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";

export const GET = adminRoute(async () =>
  prisma.returnRequest.findMany({ include: { order: { include: { items: true } } }, orderBy: { createdAt: "desc" } }),
);
export const POST = adminRoute(async (req) => {
  const data = z.object({ orderId: z.string(), reason: z.string().min(3) }).parse(await req.json());
  const order = await prisma.order.findUniqueOrThrow({ where: { id: data.orderId }, include: { returns: true } });
  if (!["SHIPPED", "DELIVERED"].includes(order.status)) throw new AppError("Only shipped or delivered orders can be returned", 409);
  if (order.returns.some((r) => r.status !== "REJECTED")) throw new AppError("Return already open", 409);
  return prisma.returnRequest.create({ data });
});
