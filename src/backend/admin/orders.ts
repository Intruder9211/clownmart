import { OrderStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../shared/db";
import { AppError } from "../shared/http";
import { changeStock } from "../shared/inventory/stock";
import { afterCancel } from "../shared/cancel";

export const manualOrder = z.object({
  channel: z.enum(["WEBSITE", "AMAZON", "FLIPKART", "MEESHO"]),
  externalId: z.string().trim().min(1).optional(),
  paymentMethod: z.enum(["PREPAID", "COD", "MARKETPLACE"]),
  address: z.string().optional(),
  city: z.string().optional(),
  pincode: z.string().optional(),
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().positive(), price: z.number().nonnegative().optional() })).min(1),
});

/** Records a sale from any channel and reduces the one central stock. */
export async function createOrder(body: unknown) {
  const { items, ...order } = manualOrder.parse(body);
  return prisma.$transaction(async (tx) => {
    let total = new Prisma.Decimal(0);
    const lines = [];
    for (const item of items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) throw new AppError("Product not found", 404);
      await changeStock(tx, { productId: product.id, change: -item.quantity, reason: "SALE", channel: order.channel });
      const price = item.price === undefined ? product.price : new Prisma.Decimal(item.price);
      total = total.add(price.mul(item.quantity));
      lines.push({ hsn: product.hsn, gstRate: product.gstRate, productId: product.id, name: product.name, price, costPrice: product.costPrice, quantity: item.quantity });
    }
    return tx.order.create({ data: { ...order, total, items: { create: lines } }, include: { items: true } });
  });
}

const allowed: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURNED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

export const orderUpdate = z.object({
  status: z.enum(OrderStatus).optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "REFUNDED"]).optional(),
});

/** Cancelling puts stock back. Returned goods are restocked from the return flow, after a quality check. */
export async function updateOrder(id: string, body: unknown) {
  const data = orderUpdate.parse(body);
  const updated = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new AppError("Order not found", 404);
    if (data.status) {
      if (!allowed[order.status].includes(data.status)) throw new AppError(`Cannot move ${order.status} to ${data.status}`, 409);
      // guard against two requests changing the same order
      const moved = await tx.order.updateMany({ where: { id, status: order.status }, data: { status: data.status } });
      if (moved.count === 0) throw new AppError("Order already changed, reload", 409);
      if (data.status === "CANCELLED") {
        for (const item of order.items) {
          await changeStock(tx, { productId: item.productId, change: item.quantity, reason: "CANCEL", channel: order.channel });
        }
      }
    }
    return tx.order.update({ where: { id }, data: { paymentStatus: data.paymentStatus }, include: { items: true } });
  });
  if (data.status === "CANCELLED") await afterCancel(id);
  return updated;
}
