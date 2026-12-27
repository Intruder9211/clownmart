import { alertOwner } from "./alerts";
import { prisma } from "./db";
import { AppError } from "./http";
import { notify } from "./integrations/email";
import { refundPayment } from "./integrations/razorpay";
import { cancelShipment } from "./integrations/shiprocket";

/** Sends back an online payment exactly once. Does nothing for cash or unpaid orders. */
export async function refundOrder(orderId: string) {
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: { customer: true } });
  if (order.paymentMethod !== "PREPAID" || order.paymentStatus !== "PAID" || !order.paymentId) return;
  // claim first, so two clicks cannot refund twice
  const claimed = await prisma.order.updateMany({ where: { id: orderId, refundId: null }, data: { refundId: "processing" } });
  if (!claimed.count) throw new AppError("A refund is already being processed", 409);
  let refundId: string;
  try {
    refundId = (await refundPayment(order.paymentId, Number(order.total))).id;
  } catch (error) {
    await prisma.order.update({ where: { id: orderId }, data: { refundId: null } });
    throw error;
  }
  await prisma.order.update({ where: { id: orderId }, data: { refundId, paymentStatus: "REFUNDED" } });
  await notify(order.customer?.email, "Refund started", `Your refund of Rs ${order.total} for order ${order.id} has been started.`);
}

/** Outside services are undone after our own cancel is saved. A failure never undoes the cancel; the owner is told. */
export async function afterCancel(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return;
  if (order.shiprocketId) {
    await cancelShipment(order.shiprocketId).catch((e) =>
      alertOwner("Shiprocket cancel failed", `Order ${orderId}: cancel it in the Shiprocket panel. ${e.message}`),
    );
  }
  await refundOrder(orderId).catch((e) => alertOwner("Refund failed", `Order ${orderId}: use the Refund button in Orders. ${e.message}`));
}
