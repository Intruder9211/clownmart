import { z } from "zod";
import { customerRoute } from "@/backend/client/auth";
import { markPaid } from "@/backend/client/orders";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";
import { env } from "@/backend/shared/integrations/http";
import { validSignature } from "@/backend/shared/integrations/razorpay";

const input = z.object({ razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string() });

export const POST = customerRoute(async (req, { customer }) => {
  const d = input.parse(await req.json());
  if (!validSignature(`${d.razorpay_order_id}|${d.razorpay_payment_id}`, d.razorpay_signature, env("RAZORPAY_KEY_SECRET")))
    throw new AppError("Payment could not be verified", 400);
  if (!(await prisma.order.findFirst({ where: { razorpayOrderId: d.razorpay_order_id, customerId: customer.id } }))) throw new AppError("Order not found", 404);
  await markPaid(d.razorpay_order_id, d.razorpay_payment_id);
});
