import { Prisma, type Customer } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../shared/db";
import { AppError } from "../shared/http";
import { notify } from "../shared/integrations/email";
import { configured } from "../shared/integrations/http";
import { createPaymentOrder } from "../shared/integrations/razorpay";
import { changeStock } from "../shared/inventory/stock";
import { afterCancel } from "../shared/cancel";
import { whatsappOrder } from "../shared/integrations/whatsapp";

export const checkout = z.object({
  addressId: z.string(),
  paymentMethod: z.enum(["COD", "PREPAID"]),
  couponCode: z.string().trim().toUpperCase().max(30).optional(),
  whatsapp: z.boolean().default(false),
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(10) })).min(1).max(20),
});

// what a customer may see of an order (no cost price)
export const orderView = {
  id: true, channel: true, status: true, paymentMethod: true, paymentStatus: true, total: true,
  address: true, city: true, pincode: true, createdAt: true, discount: true, shippingFee: true, awb: true, razorpayOrderId: true,
  items: { select: { productId: true, name: true, price: true, quantity: true } },
  returns: { select: { id: true, status: true, reason: true, createdAt: true } },
} satisfies Prisma.OrderSelect;

/** Prices always come from the database, never from the browser. */
export async function placeOrder(customer: Customer, body: unknown) {
  if (customer.blocked) throw new AppError("Cash on delivery is not available for this account", 403);
  const { items, addressId, paymentMethod, couponCode, whatsapp } = checkout.parse(body);
  if (paymentMethod === "PREPAID" && !configured("RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET")) throw new AppError("Online payment is not available yet", 503);
  // stops one account holding stock with many unpaid orders
  if ((await prisma.order.count({ where: { customerId: customer.id, status: "PENDING" } })) >= 3) throw new AppError("Finish or cancel your unpaid orders first", 409);
  if (new Set(items.map((i) => i.productId)).size !== items.length) throw new AppError("Same product listed twice");

  const order = await prisma.$transaction(
    async (tx) => {
      const address = await tx.address.findFirst({ where: { id: addressId, customerId: customer.id } });
      if (!address) throw new AppError("Address not found", 404);
      const open = await tx.order.count({ where: { customerId: customer.id, paymentMethod: "COD", status: { in: ["PENDING", "CONFIRMED"] } } });
      if (paymentMethod === "COD" && open >= 3) throw new AppError("You already have 3 open cash on delivery orders", 409);

      let total = new Prisma.Decimal(0);
      const lines = [];
      for (const item of [...items].sort((a, b) => a.productId.localeCompare(b.productId))) {
        const product = await tx.product.findFirst({ where: { id: item.productId, active: true, category: { active: true } } });
        if (!product) throw new AppError("A product is no longer available", 409);
        await changeStock(tx, { productId: product.id, change: -item.quantity, reason: "SALE", channel: "WEBSITE" });
        total = total.add(product.price.mul(item.quantity));
        lines.push({ hsn: product.hsn, gstRate: product.gstRate, productId: product.id, name: product.name, price: product.price, costPrice: product.costPrice, quantity: item.quantity });
      }
      let discount = new Prisma.Decimal(0);
      if (couponCode) {
        const c = await tx.coupon.findUnique({ where: { code: couponCode } });
        if (!c || !c.active || (c.expiresAt && c.expiresAt < new Date()) || total.lt(c.minTotal)) throw new AppError("Coupon cannot be used");
        const taken = await tx.coupon.updateMany({ where: { code: c.code, used: { lt: c.usageLimit } }, data: { used: { increment: 1 } } });
        if (!taken.count) throw new AppError("Coupon is used up");
        discount = Prisma.Decimal.min(c.percent ? total.mul(c.percent).div(100).toDecimalPlaces(2) : (c.flat ?? 0), total.sub(1));
      }
      const goods = total.sub(discount);
      const freeAbove = Number(process.env.FREE_SHIPPING_ABOVE || 0);
      const shippingFee = new Prisma.Decimal(freeAbove > 0 && goods.gte(freeAbove) ? 0 : Number(process.env.SHIPPING_FEE || 0));

      return tx.order.create({
        data: {
          channel: "WEBSITE",
          paymentMethod,
          total: goods.add(shippingFee),
          discount,
          shippingFee,
          couponCode,
          whatsappOptIn: whatsapp,
          status: paymentMethod === "PREPAID" ? "PENDING" : "CONFIRMED",
          shipName: address.name,
          shipPhone: address.phone,
          shipState: address.state,
          customerId: customer.id,
          address: `${address.name}, ${address.phone}, ${address.line}, ${address.state}`,
          city: address.city,
          pincode: address.pincode,
          items: { create: lines },
        },
        select: orderView,
      });
    },
    { isolationLevel: "Serializable", timeout: 20_000 },
  );

  if (paymentMethod === "COD") {
    await notify(customer.email, "Order placed", `Your ClownMart order ${order.id} for Rs ${order.total} is placed.`);
    await whatsappOrder(order.id, "is placed");
    return order;
  }
  try {
    const payment = await createPaymentOrder(Number(order.total), order.id);
    await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: payment.id } });
    return { ...order, razorpayOrderId: payment.id, razorpayKeyId: process.env.RAZORPAY_KEY_ID };
  } catch (error) {
    await cancelOrder(customer.id, order.id);
    throw error;
  }
}

/** Called only after a Razorpay signature has been checked. A late payment on a cancelled order stays cancelled for refund. */
export async function markPaid(razorpayOrderId: string, paymentId: string) {
  const order = await prisma.order.findUnique({ where: { razorpayOrderId }, include: { customer: true } });
  if (!order) throw new AppError("Order not found", 404);
  const paid = await prisma.order.updateMany({ where: { id: order.id, paymentStatus: "PENDING" }, data: { paymentStatus: "PAID", paymentId } });
  if (!paid.count) return;
  // money arrived for an order that was already cancelled: send it back
  if (order.status === "CANCELLED") return afterCancel(order.id);
  await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "CONFIRMED" } });
  await notify(order.customer?.email, "Payment received", `We received your payment for order ${order.id}.`);
  await whatsappOrder(order.id, "is confirmed");
}

export async function cancelOrder(customerId: string, id: string) {
  await prisma.$transaction(
    async (tx) => {
      const order = await tx.order.findFirst({ where: { id, customerId }, include: { items: true } });
      if (!order) throw new AppError("Order not found", 404);
      const moved = await tx.order.updateMany({ where: { id, status: { in: ["PENDING", "CONFIRMED"] } }, data: { status: "CANCELLED" } });
      if (moved.count === 0) throw new AppError("This order can no longer be cancelled", 409);
      for (const item of order.items) {
        await changeStock(tx, { productId: item.productId, change: item.quantity, reason: "CANCEL", channel: order.channel });
      }
    },
    { timeout: 20_000 },
  );
  await afterCancel(id);
  return prisma.order.findUnique({ where: { id }, select: orderView });
}
