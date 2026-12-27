import { adminRoute } from "@/backend/admin/auth";
import { refundOrder } from "@/backend/shared/cancel";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";

export const POST = adminRoute(
  async (_req, { params }) => {
    const order = await prisma.order.findUniqueOrThrow({ where: { id: params.id } });
    if (order.status !== "CANCELLED") throw new AppError("Only cancelled orders can be refunded here", 409);
    await refundOrder(order.id);
  },
  { ownerOnly: true },
);
