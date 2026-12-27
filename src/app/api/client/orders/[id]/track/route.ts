import { customerRoute } from "@/backend/client/auth";
import { prisma } from "@/backend/shared/db";
import { track } from "@/backend/shared/integrations/shiprocket";

export const GET = customerRoute(async (_req, { customer, params }) => {
  const order = await prisma.order.findFirstOrThrow({ where: { id: params.id, customerId: customer.id }, select: { status: true, awb: true } });
  return { ...order, tracking: order.awb ? await track(order.awb) : null };
});
