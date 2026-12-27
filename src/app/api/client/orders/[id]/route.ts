import { customerRoute } from "@/backend/client/auth";
import { orderView } from "@/backend/client/orders";
import { prisma } from "@/backend/shared/db";

export const GET = customerRoute(async (_req, { customer, params }) =>
  prisma.order.findFirstOrThrow({ where: { id: params.id, customerId: customer.id }, select: orderView }),
);
