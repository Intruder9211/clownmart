import { z } from "zod";
import { customerRoute } from "@/backend/client/auth";
import { prisma } from "@/backend/shared/db";

const input = z.object({ productId: z.string() });

export const GET = customerRoute(async (_req, { customer }) =>
  prisma.wishlistItem.findMany({
    where: { customerId: customer.id, product: { active: true } },
    select: { product: { select: { id: true, name: true, price: true, mrp: true, images: true } } },
  }),
);
export const POST = customerRoute(async (req, { customer }) => {
  const key = { customerId: customer.id, productId: input.parse(await req.json()).productId };
  await prisma.wishlistItem.upsert({ where: { customerId_productId: key }, create: key, update: {} });
});
export const DELETE = customerRoute(async (req, { customer }) => {
  const { productId } = input.parse(await req.json());
  await prisma.wishlistItem.deleteMany({ where: { customerId: customer.id, productId } });
});
