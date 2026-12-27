import { z } from "zod";
import { prisma } from "../shared/db";
import { changeStock } from "../shared/inventory/stock";

const money = z.number().nonnegative().max(1_000_000);

export const categoryInput = z.object({
  name: z.string().trim().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  active: z.boolean().optional(),
});

const productFields = z.object({
  sku: z.string().trim().min(2),
  name: z.string().trim().min(2),
  description: z.string(),
  price: money,
  mrp: money,
  costPrice: money,
  safetyStock: z.number().int().nonnegative(),
  images: z.array(z.union([z.url(), z.string().regex(/^\/images\/products\/[a-z0-9-]+\.(svg|jpg|webp|png)$/)])),
  active: z.boolean(),
  categoryId: z.string(),
  hsn: z.string().max(10),
  gstRate: z.union([z.literal(0), z.literal(5), z.literal(12), z.literal(18), z.literal(40)]),
  flipkartFsn: z.string().max(20).nullable(),
});

export const productCreate = productFields
  .partial({ description: true, costPrice: true, safetyStock: true, images: true, active: true, hsn: true, gstRate: true, flipkartFsn: true })
  .extend({ openingStock: z.number().int().nonnegative().default(0) });

// stock is not editable here; it changes only through changeStock
export const productUpdate = productFields.partial();

export async function createProduct(body: unknown) {
  const { openingStock, ...data } = productCreate.parse(body);
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({ data });
    if (openingStock > 0) await changeStock(tx, { productId: product.id, change: openingStock, reason: "OPENING" });
    return tx.product.findUniqueOrThrow({ where: { id: product.id } });
  });
}
