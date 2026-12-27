import type { Channel, Prisma, StockReason } from "@prisma/client";
import { AppError } from "../http";

/** The only place stock changes. The conditional update stops stock going below zero. */
export async function changeStock(
  tx: Prisma.TransactionClient,
  input: { productId: string; change: number; reason: StockReason; channel?: Channel; note?: string },
) {
  const { productId, change } = input;
  const result = await tx.product.updateMany({
    where: { id: productId, ...(change < 0 ? { stock: { gte: -change } } : {}) },
    data: { stock: { increment: change } },
  });
  if (result.count === 0) throw new AppError("Not enough stock or product not found", 409);
  await tx.stockMovement.create({ data: input });
}
