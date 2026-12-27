import { z } from "zod";
import { customerRoute } from "@/backend/client/auth";
import { prisma } from "@/backend/shared/db";
import { AppError } from "@/backend/shared/http";

const input = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().trim().max(1000).default("") });

export const POST = customerRoute(async (req, { customer, params }) => {
  const data = input.parse(await req.json());
  const bought = await prisma.orderItem.findFirst({ where: { productId: params.id, order: { customerId: customer.id, status: "DELIVERED" } } });
  if (!bought) throw new AppError("You can review only after delivery", 403);
  const key = { productId: params.id, customerId: customer.id };
  await prisma.review.upsert({ where: { productId_customerId: key }, create: { ...key, ...data }, update: data });
});
