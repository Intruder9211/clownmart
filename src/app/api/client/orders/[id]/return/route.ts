import { z } from "zod";
import { customerRoute } from "@/backend/client/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";

export const POST = customerRoute(async (req, { customer, params }) => {
  const { reason } = z.object({ reason: z.string().trim().min(3).max(500) }).parse(await req.json());
  const order = await prisma.order.findFirst({ where: { id: params.id, customerId: customer.id }, include: { returns: true } });
  if (!order) throw new AppError("Order not found", 404);
  if (order.status !== "DELIVERED") throw new AppError("Only delivered orders can be returned", 409);
  if (order.returns.some((r) => r.status !== "REJECTED")) throw new AppError("Return already requested", 409);
  await prisma.returnRequest.create({ data: { orderId: order.id, reason } });
});
