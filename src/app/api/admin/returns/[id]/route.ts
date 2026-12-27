import type { ReturnStatus } from "@prisma/client";
import { z } from "zod";
import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";
import { changeStock } from "@/backend/shared/inventory/stock";
import { refundOrder } from "@/backend/shared/cancel";

const allowed: Record<ReturnStatus, ReturnStatus[]> = {
  REQUESTED: ["APPROVED", "REJECTED"],
  APPROVED: ["RECEIVED", "REJECTED"],
  RECEIVED: ["REFUNDED"],
  REJECTED: [],
  REFUNDED: [],
};

// restock: true only if the received goods passed the quality check
const input = z.object({ status: z.enum(["APPROVED", "REJECTED", "RECEIVED", "REFUNDED"]), restock: z.boolean().default(false) });

export const PATCH = adminRoute(async (req, { params }) => {
  const { status, restock } = input.parse(await req.json());
  if (status === "REFUNDED") {
    // send the money first; the status changes only if that worked
    const current = await prisma.returnRequest.findUniqueOrThrow({ where: { id: params.id } });
    if (current.status !== "RECEIVED") throw new AppError("Receive the goods first", 409);
    await refundOrder(current.orderId);
  }
  return prisma.$transaction(async (tx) => {
    const found = await tx.returnRequest.findUniqueOrThrow({ where: { id: params.id }, include: { order: { include: { items: true } } } });
    if (!allowed[found.status].includes(status)) throw new AppError(`Cannot move ${found.status} to ${status}`, 409);
    const moved = await tx.returnRequest.updateMany({ where: { id: found.id, status: found.status }, data: { status } });
    if (moved.count === 0) throw new AppError("Return already changed, reload", 409);
    if (status === "RECEIVED") {
      await tx.order.update({ where: { id: found.orderId }, data: { status: "RETURNED" } });
      if (restock) {
        for (const item of found.order.items) {
          await changeStock(tx, { productId: item.productId, change: item.quantity, reason: "RETURN", channel: found.order.channel });
        }
      }
    }
    if (status === "REFUNDED") await tx.order.update({ where: { id: found.orderId }, data: { paymentStatus: "REFUNDED" } });
    return tx.returnRequest.findUnique({ where: { id: found.id } });
  });
});
