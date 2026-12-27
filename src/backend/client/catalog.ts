import type { Prisma } from "@prisma/client";
import { prisma } from "../shared/db";

// never send costPrice, safetyStock or exact stock to the public
const fields = {
  id: true, sku: true, name: true, description: true, price: true, mrp: true, images: true, stock: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

const visible = { active: true, category: { active: true } };
// plain numbers, so products can be handed to client components
const publicView = <T extends { stock: number; price: unknown; mrp: unknown }>({ stock, ...p }: T) => ({ ...p, price: Number(p.price), mrp: Number(p.mrp), inStock: stock > 0 });

export async function listProducts(url: URL) {
  const q = url.searchParams.get("q")?.slice(0, 100);
  const category = url.searchParams.get("category");
  const sort = url.searchParams.get("sort");
  const page = Math.min(Math.max(Math.trunc(Number(url.searchParams.get("page"))) || 1, 1), 1000);
  const products = await prisma.product.findMany({
    where: {
      ...visible,
      ...(category ? { category: { active: true, slug: category } } : {}),
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    },
    select: fields,
    orderBy: sort === "price_asc" ? { price: "asc" } : sort === "price_desc" ? { price: "desc" } : { createdAt: "desc" },
    take: 24,
    skip: (page - 1) * 24,
  });
  return products.map(publicView);
}

export async function getProduct(id: string) {
  const product = await prisma.product.findFirst({ where: { id, ...visible }, select: fields });
  if (!product) return null;
  const reviews = await prisma.review.findMany({
    where: { productId: id },
    select: { rating: true, comment: true, createdAt: true, customer: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const stats = await prisma.review.aggregate({ where: { productId: id }, _avg: { rating: true }, _count: true });
  return { ...publicView(product), rating: stats._avg.rating, reviewCount: stats._count, reviews };
}
