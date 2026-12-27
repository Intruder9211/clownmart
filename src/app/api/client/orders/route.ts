import { customerRoute } from "@/backend/client/auth";
import { orderView, placeOrder } from "@/backend/client/orders";
import { prisma } from "@/backend/shared/db";

export const GET = customerRoute(async (_req, { customer }) =>
  prisma.order.findMany({ where: { customerId: customer.id }, select: orderView, orderBy: { createdAt: "desc" } }),
);
export const POST = customerRoute(async (req, { customer }) => placeOrder(customer, await req.json()));
