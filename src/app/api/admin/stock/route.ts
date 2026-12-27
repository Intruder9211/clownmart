import { z } from "zod";
import { adminRoute } from "@/backend/admin/auth";
import { prisma } from "@/backend/shared/db";
import { changeStock } from "@/backend/shared/inventory/stock";

const input = z.object({
  productId: z.string(),
  change: z.number().int().refine((n) => n !== 0),
  reason: z.enum(["PURCHASE", "CORRECTION"]),
  note: z.string().max(500).optional(),
});

export const POST = adminRoute(async (req) => {
  const data = input.parse(await req.json());
  await prisma.$transaction((tx) => changeStock(tx, data));
  return prisma.product.findUnique({ where: { id: data.productId }, select: { sku: true, stock: true } });
});
